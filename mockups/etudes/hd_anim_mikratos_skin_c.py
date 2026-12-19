# -*- coding: utf-8 -*-
# MIKRATOS, PHASE 2, version C, v2 (19/12/2026, paquet 3 des boss) : le design
# AMÉLIORÉ, d'après le skin de l'ami du joueur (ref_mikratos_skin*.png,
# ref_mikratos_tenue.png), en 96 x 120, sur les repères et les animations de
# hd_anim_mikratos_skin.py, avec DEUX PIÈCES EN PLUS (les couettes) :
#   - PAS de casque audio : les deux attaches ROUGE SOMBRE dressées sur le
#     haut du crâne sont celles des couettes de l'idole, et de là partent ses
#     LONGUES COUETTES turquoise jusqu'aux mollets (pièces natte_l, natte_p,
#     dans CAPES : elles ondulent en mouvement, comme en phase 1) ;
#   - le visage de KRATOS du skin : pâle, sourcils lourds froncés, l'œil dur,
#     la bande rouge sombre du front à la joue par l'œil, les cicatrices, la
#     bouche dure ; la frange turquoise en mèches pointues par-dessus ;
#   - le col de fourrure hérissé, la chaîne et la croix d'argent, la cravate
#     turquoise sur la chemise, la doudoune noire sans manches matelassée ;
#   - les bras pâles et les manchettes noires de l'idole, bord turquoise ;
#   - la ceinture jaune à étoiles et sa boucle-éponge, le jean noir déchiré,
#     les baskets ; les lames à chaînes.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_mikratos_skin import *      # poses, animations : les siennes
import hd_anim_mikratos_skin as O
import hd_anim_mikratos as K1            # les couettes de la phase 1 (leur balancement)
import hd_bestiaire as B
import hd_boss_c as BC
import hd_mikratos_outils as MO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, fuseau, clamp, L2
from hd_formes import Dessin, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'mikratos_skin_c:96x120:normale'
NOM_JS, SORTIE = 'MIKRATOS_SKIN_C_HD', 'mikratos_skin_c-hd-anim.donnees.js'
POSES, BRAS, JAMBE, DEVANT, BASE = O.POSES, O.BRAS, O.JAMBE, O.DEVANT, O.BASE
PARTIES = ['Natte lointaine', 'Bras lointain', 'Lame lointaine', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
           'Natte proche', 'Bras proche', 'Lame proche']
CAPES = ('natte_l', 'natte_p')
U = O.U
ATT_L, ATT_P = (29.6, 2.6), (21.0, 4.2)          # les attaches des couettes
PIECES = [('natte_l', 'tete', U((29.0, 4.0)), 'Natte lointaine', O.TOUT)] + O.PIECES[:9] + \
         [('natte_p', 'tete', U((20.8, 6.0)), 'Natte proche', O.TOUT)] + O.PIECES[9:]

RAMPES = {
    'peau': ['#3a2c34', '#8a7c80', '#b8acac', '#dcd4d2', '#f6f2ee', '#ffffff'],
    'cyan': ['#06363a', '#0f5e64', '#178a8e', '#26b4b0', '#46d8cc', '#9af2e6'],
    'rouge': ['#240208', '#5a0a16', '#8a1224', '#c02a40', '#f06478'],
    'noir': ['#060608', '#121218', '#1e1e26', '#2e2e3a', '#4a4a5c', '#7c7e92'],
    'fourrure': ['#18161e', '#38363e', '#5c5a64', '#8a8892', '#c0bec8'],
    'blanc': ['#565a6c', '#9094a6', '#c8ccd8', '#eceef4', '#ffffff'],
    'argent': ['#1e2028', '#5e6474', '#8e96a6', '#c4ccd8', '#ffffff'],
    'jaune': ['#3e2802', '#a87006', '#e8aa10', '#ffd828', '#fffac0'],
    'braise': ['#741808', '#d84410', '#ff8a20', '#fff0a0'],
    'cuir': ['#140a04', '#462c1c', '#7a5638'],
}
_F = (('natteB', 'cyan'), ('brasB', 'peau'), ('mancheB', 'noir'), ('mainB', 'peau'), ('lameB', 'argent'),
      ('jambeB', 'noir'), ('piedB', 'noir'), ('jambeA', 'noir'), ('piedA', 'noir'), ('cou', 'peau'),
      ('chemise', 'blanc'), ('cravate', 'cyan'), ('doudoune', 'noir'), ('fourrure', 'fourrure'),
      ('ceinture', 'jaune'), ('visage', 'peau'), ('cheveux', 'cyan'), ('attB', 'rouge'), ('attA', 'rouge'),
      ('natteA', 'cyan'), ('brasA', 'peau'), ('mancheA', 'noir'), ('mainA', 'peau'), ('lameA', 'argent'))
FAM = {n: (r, None, True) for n, r in _F}
FAM.update({n: (r, None, False) for n, r in (
    ('chaine', 'argent'), ('argent', 'argent'), ('braise', 'braise'), ('manche', 'cuir'), ('semelle', 'blanc'),
    ('motif', 'fourrure'), ('eponge', 'jaune'), ('blanc', 'blanc'), ('larme', 'rouge'), ('oeil', 'noir'),
    ('sourcil', 'noir'), ('bouche', 'rouge'), ('liseré', 'cyan'))})
A = BC.Atelier(RAMPES, FAM, {'visage': .3, 'cou': .16, 'mainA': .26, 'mainB': .18, 'brasA': .22, 'brasB': .14,
                             'chemise': .24, 'cheveux': .42, 'natteA': .26, 'natteB': .2, 'doudoune': .1,
                             'mancheA': .1, 'jambeA': .08, 'fourrure': .3, 'ceinture': .12},
               S=2.0, trame=2.5)
MAT, c, peint = A.MAT, A.c, A.peint


def basket(D, x, y, nom, k=1.0):
    P = [(x - 3.4, y - 3.2), (x + 1.6, y - 3.4), (x + 4.0, y - 2.0), (x + 6.2, y - .8), (x + 6.4, y + 1.6),
         (x - 3.6, y + 1.6)]
    D.poly(P, peint(nom, plus(sphere(x, y - 3.6, 7.0, 4.6, .2, .74, .4), relief(P, .5, 0, .15)), k))
    D.rect(x - 3.6, y + .6, x + 6.4, y + 1.8, peint('semelle', lin(-.04, -.2, .6, x, y + 1.2)))
    D.trait([(x - 3.4, y + .6), (x + 6.2, y + .6)], .25, c('semelle', 1))
    D.trait([(x - .4, y - 2.6), (x + 2.6, y - 1.4)], .45, c(nom, -1))
    for i in range(3):
        D.trait([(x - 1.2 + 1.1 * i, y - 3.1 + .5 * i), (x - .4 + 1.1 * i, y - 2.5 + .5 * i)], .3, c('blanc', 3))
    D.rect(x - 3.4, y - 1.0, x - 2.4, y + .4, c('liseré', 3))


def jambe_jean(D, pts, ws, nom, k=1.0):
    (x0, y0), (x1, y1), (x2, y2) = pts
    MO.membre_doux(D, A, [(x0, y0, ws[0]), ((x0 + x1) / 2, (y0 + y1) / 2, ws[0] - .3), (x1, y1, ws[1]),
                          (x2, y2, ws[2])], nom, k, amb=.26, dif=.66, spec=.08)
    for t, dx in ((.3, -1.0), (.6, 1.2)):                                              # les motifs gris délavés
        x, y = x0 + (x1 - x0) * t + dx, y0 + (y1 - y0) * t
        D.poly([(x - 1.0, y - .6), (x + .8, y - 1.0), (x + 1.2, y + .4), (x - .6, y + .8)], c('motif', 2))
        D.rect(x - .4, y - .2, x + .2, y + .2, c(nom, 1))
    D.trait([(x1 - 1.8, y1 - .2), (x1 + 1.6, y1 + .2)], .7, c('cou', 2))               # l'accroc au genou
    D.trait([(x1 - 1.8, y1 - .6), (x1 + 1.6, y1 - .3)], .3, c('motif', 4))
    D.trait([(x1 - 1.6, y1 + .6), (x1 + 1.4, y1 + .8)], .3, c('motif', 3))
    D.poly([(x1 + .6, y1 + 2.4), (x1 + 2.0, y1 + 2.0), (x2 + 1.4, y2 - 2.0), (x2 + .2, y2 - 1.6)], c('motif', 1))
    D.trait([(x0 + 2.2, y0 + .6), (x1 + 2.0, y1), (x2 + 1.8, y2 - 1.0)], .25, c(nom, 1))


def bras(D, cote, k=1.0):
    S, E, W = BRAS[cote]
    nom, main, manche = ('brasA', 'mainA', 'mancheA') if cote == 'A' else ('brasB', 'mainB', 'mancheB')
    sgn = 1 if cote == 'B' else -1
    mid = ((S[0] + E[0]) / 2 + sgn * .3, (S[1] + E[1]) / 2)
    MO.membre_doux(D, A, [(S[0], S[1] - .5, 6.0), (mid[0], mid[1], 5.6), (E[0], E[1], 4.6)], nom, k)
    # la manchette noire de l'idole, évasée, son bord turquoise
    m0 = (S[0] * .2 + E[0] * .8, S[1] * .2 + E[1] * .8)
    MO.membre_doux(D, A, [(m0[0], m0[1], 5.4), (E[0], E[1], 5.6), ((E[0] + W[0]) / 2, (E[1] + W[1]) / 2, 6.0),
                          (W[0], W[1] - .2, 6.2)], manche, k, spec=.35)
    for t in (.0, .55):
        x, y = m0[0] + (W[0] - m0[0]) * t, m0[1] + (W[1] - m0[1]) * t
        D.trait([(x - 2.6, y - .1), (x + 2.6, y + .1)], .25 if t else .7, c('liseré', 3 if not t else 1))
    D.trait([(W[0] - 3.0, W[1] - .2), (W[0] + 3.0, W[1] - .2)], .7, c('liseré', 3))      # le bord du bas
    D.trait([(W[0] - 2.8, W[1] - .5), (W[0], W[1] - .5)], .25, c('liseré', 5))
    MO.poing(D, A, W[0] + (.4 if cote == 'B' else .2), W[1] + 1.2, main, k)
    if cote == 'A':                                     # le col de fourrure qui retombe sur l'épaule
        x, y = S
        pics = [(x - 4.0, y + 1.6), (x - 3.6, y - 1.6), (x - 2.0, y - .6), (x - 1.4, y - 3.4), (x + .2, y - 1.2),
                (x + 1.4, y - 3.2), (x + 2.6, y - .8), (x + 4.2, y - 1.6), (x + 3.4, y + 1.2), (x + 1.6, y + 3.0),
                (x + .4, y + 1.6), (x - 1.0, y + 3.4), (x - 2.0, y + 1.6), (x - 3.2, y + 3.0)]
        FO = lambda u, v: sphere(x - 2.0, y - 3.0, 7.0, 6.0, .36, .62, .1)(u, v) + .12 * math.sin(u * 2.3 + v * .9)
        D.poly(pics, peint('fourrure', FO, trame=40.0))
        for (px_, py_) in pics[1:8:2]:
            D.trait([(px_, py_ + .5), (px_ + .2, py_ + 2.2)], .35, c('fourrure', 4))


def doudoune(u, v):
    t = ((v - 22.8) % 4.4) / 4.4
    gon = math.sin(math.pi * t)
    base = sphere(20.0, 22.0, 18.0, 22.0, .2, .7, .1)(u, v)
    return base + .42 * gon - .3 * t + (.4 if .14 < t < .3 else 0) * (1 if u < 30 else .55)


def corps(D):
    D.rect(23.4, 18.4, 29.6, 23.4, peint('cou', cylindre((23.4, 21), (29.6, 21), 3.4, .24, .7)))
    Ch = [(15.4, 23.0), (21.6, 21.4), (30.4, 21.2), (35.8, 22.8), (37.0, 26.4), (35.6, 31.4), (33.6, 35.6),
          (33.4, 41.0), (18.6, 41.2), (18.0, 35.6), (16.2, 31.0), (14.6, 26.8)]
    D.poly(Ch, peint('chemise', sphere(22.0, 24.0, 16.0, 20.0, .3, .66)))
    D.trait([(24.2, 30.0), (25.0, 38.0)], .3, c('chemise', 2))
    Cv = [(25.4, 22.6), (27.6, 22.6), (27.0, 24.4), (28.2, 28.6), (26.4, 30.6), (24.6, 28.6), (25.8, 24.4)]
    D.poly(Cv, peint('cravate', plus(lin(-.1, .01, .55, 26.4, 27), relief(Cv, .4, 0, .2))))
    D.poly([(25.4, 22.6), (27.6, 22.6), (27.0, 24.4), (25.8, 24.4)], peint('cravate', lin(-.1, -.1, .72, 26.4, 23.4)))
    D.trait([(26.2, 25.0), (25.8, 28.4)], .4, c('cravate', 5))
    for Pd in ([(14.6, 23.6), (22.6, 21.8), (23.4, 26.0), (22.4, 41.4), (18.2, 41.6), (17.6, 35.6), (15.8, 31.0),
                (14.2, 27.0)],
               [(30.2, 21.8), (36.0, 23.2), (37.2, 26.6), (35.6, 31.4), (33.8, 35.6), (33.6, 41.2), (30.2, 41.4),
                (29.4, 26.0)]):
        D.poly(Pd, peint('doudoune', plus(doudoune, relief(Pd, .7, 0, .18)), trame=40.0))
    for y in (27.2, 31.6, 36.0):
        D.trait([(15.0, y), (22.8, y - .4)], .35, c('doudoune', 0))
        D.trait([(29.8, y - .4), (36.4, y)], .35, c('doudoune', 0))
    D.trait([(22.8, 22.4), (22.6, 41.0)], .35, c('argent', 2))
    D.trait([(29.8, 22.4), (30.0, 41.0)], .35, c('argent', 2))
    D.trait([(23.0, 22.6), (22.8, 26.0)], .25, c('argent', 4))
    D.trait([(22.6, 22.6), (23.6, 28.6), (25.4, 31.4), (26.6, 31.8), (28.4, 30.6), (29.6, 26.0), (30.0, 22.6)],
            .45, c('argent', 2))
    Cr = [(26.0, 31.4), (27.4, 31.4), (27.4, 32.6), (29.0, 32.6), (29.0, 34.0), (27.4, 34.0), (27.4, 37.6),
          (26.0, 37.6), (26.0, 34.0), (24.4, 34.0), (24.4, 32.6), (26.0, 32.6)]
    D.poly(Cr, peint('argent', plus(lin(-.08, -.06, .5, 26.7, 34), relief(Cr, .5, .1, .4, .3)), trame=40.0))
    D.rect(26.2, 32.0, 26.6, 36.6, c('argent', 4))
    D.rect(26.4, 33.0, 26.9, 33.5, c('argent', 1))
    Ce = [(17.8, 39.2), (34.0, 38.8), (34.2, 41.8), (17.6, 42.2)]
    D.poly(Ce, peint('ceinture', plus(lin(-.04, -.15, .62, 26, 40.5), relief(Ce, .5, 0, .2))))
    D.trait([(18.0, 39.5), (33.8, 39.1)], .3, c('ceinture', 4))
    for x in (19.4, 22.0, 31.0, 33.0):
        D.poly([(x, 39.6), (x + .5, 40.4), (x + 1.2, 40.5), (x + .6, 41.0), (x + .8, 41.8), (x, 41.3),
                (x - .8, 41.8), (x - .6, 41.0), (x - 1.2, 40.5), (x - .5, 40.4)], c('ceinture', 4))
        D.rect(x - .2, 41.0, x + .4, 41.5, c('ceinture', 1))
    Ep = [(23.4, 37.8), (29.0, 37.6), (29.2, 43.0), (23.6, 43.2)]
    D.poly(Ep, peint('eponge', plus(sphere(24.6, 38.4, 7.0, 6.0, .25, .7), relief(Ep, .5, 0, .25))))
    cles = {'k': c('oeil', 0), 'W': c('blanc', 4), 'p': c('eponge', 1), 'o': c('eponge', 2)}
    D.motif(96, 47, 76, ["o   o  o",
                         " WW  WW ",
                         " Wk  kW o",
                         "  o     ",
                         "pppppppp",
                         " pWWWWp",
                         "  WppW  ",
                         "o      o"], cles)
    D.trait([(31.6, 42.0), (32.8, 45.4), (31.0, 47.6), (29.6, 44.6)], .45, c('argent', 3))
    D.trait([(31.8, 42.6), (32.6, 45.0)], .3, c('argent', 1))
    Je = [(17.8, 42.0), (34.0, 41.6), (34.6, 45.0), (17.2, 45.4)]
    D.poly(Je, peint('jambeA', plus(lin(-.04, -.08, .45, 26, 43.5), relief(Je, .5, 0, .15))))
    D.trait([(26.2, 42.0), (26.0, 45.0)], .4, c('jambeA', 0))
    # le col de fourrure en touffes
    pics = [(13.0, 24.6), (14.4, 21.6), (16.2, 23.0), (17.4, 19.6), (19.4, 22.0), (21.0, 18.8), (23.0, 21.6),
            (25.4, 19.6), (27.2, 22.0), (29.6, 19.2), (31.0, 22.0), (33.4, 19.8), (34.4, 22.8), (37.0, 21.4),
            (37.2, 24.4), (38.6, 25.4), (35.4, 26.4), (31.0, 24.4), (26.4, 25.4), (21.6, 24.2), (17.0, 26.4)]
    FO = lambda u, v: sphere(22.0, 17.0, 20.0, 14.0, .36, .62, .1)(u, v) + .12 * math.sin(u * 2.3 + v * .9)
    D.poly(pics, peint('fourrure', FO, trame=40.0))
    for (x, y) in pics[1:15:2]:
        D.trait([(x, y + .5), (x + .2, y + 2.6)], .35, c('fourrure', 4 if x < 28 else 3))
    for (x, y) in pics[2:15:2]:
        D.trait([(x - .4, y - .2), (x - .2, y + 1.6)], .3, c('fourrure', 1))
    D.trait([(15.0, 25.4), (21.6, 23.6), (26.4, 24.6), (31.0, 23.6), (36.8, 25.2)], .45, c('fourrure', 0))


def tete(D, rugit):
    CH = lambda u, v: sphere(24.0, 1.0, 14.0, 12.0, .22, .8, .2)(u, v) + .1 * math.sin(u * 1.6 - v * .7)
    # la masse des cheveux derrière la nuque
    Ma = [(18.6, 8.0), (25.0, 2.6), (32.0, 3.2), (35.0, 8.6), (33.2, 9.6), (28.2, 8.6), (24.6, 13.0), (24.0, 20.8),
          (21.6, 23.2), (18.2, 22.4), (17.6, 15.0)]
    D.poly(Ma, peint('cheveux', lambda u, v: CH(u, v) - .12))
    for pts in ([(19.6, 12.0), (19.0, 18.0), (19.8, 22.0)], [(22.4, 14.0), (22.0, 19.6), (22.6, 22.4)]):
        D.trait(pts, .35, c('cheveux', 1))
    # le visage de Kratos (pâle, sans barbe : celui du skin)
    MO.tete_kratos(D, A, 'visage', 'sourcil', 'larme', 'blanc', 'oeil', 'bouche', rugit, barbe_pleine=False,
                   crane=False)
    D.trait([(34.6, 14.2), (34.4, 16.8)], .25, c('larme', 2))                          # les cicatrices
    D.trait([(30.6, 14.4), (30.2, 17.2), (30.6, 19.0)], .25, c('larme', 2))
    # la frange turquoise en mèches pointues
    Fr = [(19.6, 10.6), (21.0, 4.8), (25.0, 2.2), (30.6, 2.2), (34.6, 5.4), (35.8, 9.4), (34.2, 8.6), (33.8, 10.4),
          (32.0, 8.4), (30.4, 10.6), (28.8, 8.8), (27.2, 11.8), (25.8, 9.4), (24.4, 12.4), (23.4, 9.8), (21.6, 14.0)]
    D.poly(Fr, peint('cheveux', plus(CH, relief(Fr, .5, 0, .15))))
    for pts in ([(26.0, 3.8), (26.6, 8.6)], [(30.0, 4.0), (30.2, 8.2)], [(23.2, 5.4), (23.8, 9.2)],
                [(33.0, 5.4), (33.4, 8.0)]):
        D.trait(pts, .35, c('cheveux', 2))
    D.trait([(21.8, 7.4), (23.0, 4.8), (26.4, 3.4)], .8, c('cheveux', 5))
    D.trait([(28.4, 3.8), (31.8, 4.8)], .5, c('cheveux', 5))
    # la mèche qui tombe devant l'oreille
    D.poly([(20.6, 10.8), (22.6, 11.2), (21.8, 16.4), (20.8, 17.6)], peint('cheveux', lambda u, v: CH(u, v) - .05))
    D.trait([(21.6, 11.6), (21.2, 16.2)], .3, c('cheveux', 1))
    # l'oreille qui dépasse des mèches : la tête est de profil, comme en phase 1
    D.poly(ellipse_pts(23.6, 15.4, 1.3, 1.9), peint('visage', sphere(23.0, 14.6, 1.7, 2.4, .3, .66), trame=40.0))
    D.trait([(23.8, 14.6), (23.6, 16.2)], .45, c('visage', 1))
    D.trait([(22.4, 14.0), (22.4, 16.4)], .3, c('visage', 2))


def dessin_c(nom='normale'):
    rugit = POSES[nom]['visage'] == 'rugit'
    D = Dessin(MAT)
    D.calque('Natte lointaine', 'Natte lointaine')
    MO.ruban(D, A, [(29.4, 3.6), (25.2, 3.0), (19.0, 5.4), (13.6, 12.6), (10.2, 23.4), (8.4, 34.4), (8.6, 44.2),
                    (10.2, 51.6)], (2.6, 4.2, 5.0, 5.2, 5.0, 4.6, 3.8, 1.6), 'natteB', .84)
    MO.attache(D, A, ATT_L[0], ATT_L[1], 'attB', ang=14, k=.92, h=4.4, w=2.4)
    D.calque('Bras lointain', 'Bras lointain'); bras(D, 'B', .86)
    D.calque('Lame lointaine', 'Lame lointaine')
    MO.manche(D, A, 35.4, 40.2, 37.6, 42.4, 'manche')
    MO.lame(D, A, [(37.6, 41.0), (40.2, 42.4), (42.4, 45.6), (43.2, 50.2), (41.0, 46.8), (38.6, 44.8), (36.2, 42.6)],
            'lameB', 'braise', .86)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe_jean(D, JAMBE['B'], (6.2, 5.2, 4.8), 'jambeB', .84)
    basket(D, 30.8, 57.8, 'piedB', .86)
    D.calque('Jambe proche', 'Jambe proche')
    jambe_jean(D, JAMBE['A'], (6.6, 5.6, 5.0), 'jambeA')
    basket(D, 19.6, 58.0, 'piedA')
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête'); tete(D, rugit)
    D.calque('Natte proche', 'Natte proche')
    MO.ruban(D, A, [(20.8, 6.0), (17.2, 9.6), (14.4, 16.0), (12.6, 24.6), (11.6, 33.6), (11.6, 42.6), (13.2, 49.6),
                    (15.6, 54.4)], (3.0, 5.2, 5.8, 5.8, 5.4, 4.8, 3.8, 1.6), 'natteA')
    MO.attache(D, A, ATT_P[0], ATT_P[1], 'attA', ang=-12, h=5.0, w=2.8)
    D.calque('Bras proche', 'Bras proche'); bras(D, 'A')
    D.calque('Lame proche', 'Lame proche')
    MO.maillons(D, A, (14.6, 41.4), (14.2, 45.0), 'chaine')
    MO.manche(D, A, 13.2, 45.2, 15.2, 47.2, 'manche')
    MO.lame(D, A, [(15.4, 47.2), (16.0, 49.6), (15.2, 52.6), (12.8, 55.4), (13.2, 52.4), (13.0, 49.6), (13.0, 47.2)],
            'lameA', 'braise')
    return D


_R = {}
_PT = dict(L=96, H=120, trame=False)


def rendu(nom='normale'):
    if nom not in _R: _R[nom] = BC.rendre_kit(dessin_c(nom), PARTIES, A.KIT, **_PT)
    return _R[nom]


def sans_devant(nom='normale', cacher=DEVANT + ('Natte proche',)):
    return BC.rendre_kit(dessin_c(nom), PARTIES, A.KIT, cacher=cacher, **_PT)


_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rugit': 'rugit'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

# les animations : les siennes, plus le balancement des couettes de la phase 1
ANIMS = copy.deepcopy(O.ANIMS)
for _nom, _a in ANIMS.items():
    for _t, _q in _a['cles']:
        for _k, _v in K1.vivant(_nom, _t).items():
            if _k.startswith('natte') and _k not in _q['angles']: _q['angles'][_k] = _v


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith(('bras_p', 'lame_p', 'natte_p')))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith(('bras_p', 'lame_p', 'natte_p')): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut', 'lame_p'):
        return False
    return True
