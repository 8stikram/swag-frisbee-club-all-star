# -*- coding: utf-8 -*-
# MIKRATOS, PHASE 1, version C, v2 (19/12/2026, paquet 3 des boss) : le design
# AMÉLIORÉ, au niveau du capitaine C. La fusion (parodie, aucun logo) d'un dieu
# de la guerre spartiate et d'une idole pop virtuelle, en 96 x 120, sur les
# repères, les pièces et les animations de hd_anim_mikratos.py :
#   - une vraie tête de KRATOS de profil : crâne rasé gris de cendre, grosse
#     arcade, l'œil enfoncé au regard dur, le nez droit, la mâchoire carrée,
#     la barbe noire taillée, la bande rouge du crâne à la joue par l'œil ;
#   - la fusion avec l'IDOLE : les longues couettes turquoise attachées par
#     ses barrettes rouge sombre (elles ondulent : pièces de CAPES), sa
#     cravate turquoise nouée sur le torse nu, ses manchettes noires à bord
#     turquoise sur les avant-bras (les chaînes par-dessus), sa jupe plissée
#     grise à ourlet turquoise sous le tablier de cuir clouté du spartiate,
#     ses bottes noires à semelle turquoise ;
#   - un corps naturel : torse en V (épaules larges, taille prise), pectoraux,
#     abdos et dentelés en volume, deltoïdes ronds, biceps et avant-bras
#     galbés, poings serrés, cuisses et mollets ;
#   - l'épaulière de bronze martelé, la sangle et sa boucle, les lames à
#     chaînes au fil rougi.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_mikratos import *           # pièces, poses, animations : les siennes
import hd_anim_mikratos as O
import hd_bestiaire as B
import hd_boss_c as BC
import hd_mikratos_outils as MO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, fuseau, clamp
from hd_formes import Dessin, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'mikratos_c:96x120:normale'
NOM_JS, SORTIE = 'MIKRATOS_C_HD', 'mikratos_c-hd-anim.donnees.js'
POSES, BRAS, JAMBE, PARTIES, DEVANT, BASE = O.POSES, O.BRAS, O.JAMBE, O.PARTIES, O.DEVANT, O.BASE
CAPES = ('natte_l', 'natte_p')          # les couettes ondulent en mouvement

RAMPES = {
    'cendre': ['#1c1a22', '#3a3742', '#5e5a68', '#86828e', '#aeabb0', '#d4d1cf', '#f4f2ee'],
    'barbe': ['#0a0808', '#1e1816', '#36302c', '#5e544e'],
    'tatou': ['#2c0404', '#741010', '#b01c18', '#d8302a', '#ff8a70'],
    'cyan': ['#06363a', '#0f5e64', '#178a8e', '#26b4b0', '#46d8cc', '#9af2e6'],
    'bordeaux': ['#2a0408', '#6a0c1c', '#a01c30', '#d8405a'],
    'bronze': ['#2a1806', '#5e3810', '#8e5c22', '#c08436', '#e8b860', '#ffe4a4'],
    'acier': ['#1c1e26', '#4a4e5c', '#7c8494', '#b8c0cc', '#f6f8fc'],
    'braise': ['#741808', '#d84410', '#ff8a20', '#fff0a0'],
    'cuir': ['#140a04', '#3a2414', '#644430', '#a07a56'],
    'noir': ['#08080c', '#16161e', '#262630', '#3c3c4a', '#62627a'],
}
_F = (('natteB', 'cyan'), ('brasB', 'cendre'), ('mainB', 'cendre'), ('lameB', 'acier'), ('jambeB', 'cendre'),
      ('botteB', 'noir'), ('jambeA', 'cendre'), ('botteA', 'noir'), ('cou', 'cendre'), ('torse', 'cendre'),
      ('sangle', 'cuir'), ('bronze', 'bronze'), ('jupe', 'noir'), ('tablier', 'cuir'), ('echarpe', 'cyan'),
      ('visage', 'cendre'), ('attB', 'bordeaux'), ('attA', 'bordeaux'), ('natteA', 'cyan'), ('brasA', 'cendre'),
      ('mainA', 'cendre'), ('lameA', 'acier'), ('mancheA', 'noir'), ('mancheB', 'noir'), ('cravate', 'cyan'))
FAM = {n: (r, None, True) for n, r in _F}
FAM.update({n: (r, None, False) for n, r in (
    ('chaine', 'acier'), ('braise', 'braise'), ('manche', 'cuir'), ('tatou', 'tatou'), ('barbe', 'barbe'),
    ('blanc', 'cendre'), ('oeil', 'barbe'), ('bouche', 'tatou'), ('clou', 'bronze'), ('liseré', 'cyan'))})
A = BC.Atelier(RAMPES, FAM, {'torse': .3, 'visage': .4, 'brasA': .24, 'brasB': .18, 'jambeA': .24, 'jambeB': .18,
                             'natteA': .2, 'natteB': .16, 'cou': .2, 'mainA': .34, 'mainB': .24, 'echarpe': .1,
                             'cravate': .14, 'jupe': .12, 'mancheA': .12, 'botteA': .12, 'tablier': .08},
               S=2.0, trame=2.5)
MAT, c, peint = A.MAT, A.c, A.peint


def botte(D, x, y, nom, k=1.0):
    """La botte noire de l'idole, lacée à la spartiate, la semelle turquoise."""
    P = [(x - 3.2, y - 9.0), (x + 2.6, y - 9.2), (x + 2.8, y - 3.0), (x + 6.0, y - 1.4), (x + 6.4, y + 1.2),
         (x - 3.4, y + 1.2)]
    D.poly(P, peint(nom, plus(cylindre((x - .3, y - 9.6), (x, y), 3.2, .2, .7, .45), relief(P, .5, 0, .15)), k))
    D.rect(x - 3.4, y + .6, x + 6.4, y + 1.6, peint('liseré', lin(-.04, -.2, .5, x, y + 1.1), k))
    for i in range(2):                                                                 # les lanières croisées
        yy = y - 7.4 + 2.8 * i
        D.trait([(x - 3.2, yy), (x + 2.6, yy + 1.4)], .35, c(nom, 3))
        D.trait([(x - 3.2, yy + 1.4), (x + 2.6, yy)], .3, c(nom, 0))
    D.trait([(x - 3.2, y - 9.0), (x + 2.6, y - 9.2)], .5, c('liseré', 4))              # le bord turquoise
    D.trait([(x + 3.4, y - 1.0), (x + 5.6, y - .3)], .35, c(nom, -1))                  # le bout qui luit


def bras(D, cote, k=1.0):
    S, E, W = BRAS[cote]
    nom, main, manche = ('brasA', 'mainA', 'mancheA') if cote == 'A' else ('brasB', 'mainB', 'mancheB')
    sgn = 1 if cote == 'B' else -1
    mid = ((S[0] + E[0]) / 2 + sgn * .4, (S[1] + E[1]) / 2)
    MO.membre_doux(D, A, [(S[0], S[1] - .6, 6.6), (mid[0], mid[1], 6.2), (E[0], E[1], 4.9),
                          ((E[0] * .6 + W[0] * .4), (E[1] * .6 + W[1] * .4), 5.4), (W[0], W[1], 4.2)], nom, k)
    # la manchette noire de l'idole, son bord turquoise ; la chaîne par-dessus
    m0 = (E[0] * .78 + W[0] * .22, E[1] * .78 + W[1] * .22)
    MO.membre_doux(D, A, [(m0[0], m0[1], 5.6), ((m0[0] + W[0]) / 2, (m0[1] + W[1]) / 2, 5.8), (W[0], W[1] - .3, 4.8)],
                   manche, k, spec=.3)
    D.trait([(m0[0] - 2.8, m0[1] - .2), (m0[0] + 2.8, m0[1] + .2)], .6, c('liseré', 3))
    D.trait([(m0[0] - 2.6, m0[1] - .5), (m0[0] + .6, m0[1] - .4)], .25, c('liseré', 5))
    MO.chaine_bras(D, A, E, W, 'chaine', n=2, d0=.45)
    MO.poing(D, A, W[0] + (.4 if cote == 'B' else .2), W[1] + 1.0, main, k)


def corps(D):
    T = sphere(21.0, 24.0, 18.0, 21.0, .26, .7, .1, 12)
    # le cou de taureau, les trapèzes
    Co = [(21.2, 17.4), (30.6, 17.4), (31.6, 20.4), (35.2, 22.6), (16.8, 22.8), (20.4, 20.2)]   # nuque de taureau
    D.poly(Co, peint('cou', plus(T, relief(Co, .8, 0, .1))))
    D.trait([(27.8, 18.6), (28.8, 22.0)], .45, c('cou', 2))                              # le tendon
    Tp = [(14.6, 23.8), (18.8, 22.0), (25.6, 21.6), (32.6, 21.8), (36.4, 23.4), (37.4, 26.6), (36.0, 31.0),
          (34.0, 35.4), (33.4, 40.8), (19.0, 41.0), (18.2, 35.6), (16.2, 31.0), (14.2, 27.0)]
    D.poly(Tp, peint('torse', plus(T, relief(Tp, 1.6, 0, .16))))
    # les pectoraux, leur ombre dessous
    for (cx, cy, rx, ry, kk) in ((22.4, 27.4, 4.7, 3.1, 1.0), (30.6, 27.6, 4.3, 2.9, .92)):
        D.poly(ellipse_pts(cx, cy, rx, ry), peint('torse', plus(T, sphere(cx - 1.6, cy - 1.8, rx * 1.5, ry * 1.7,
                                                                         -.1, .32, .16, 10)), kk))
        D.trait([(cx - rx * .9, cy + ry * .55), (cx, cy + ry * .98), (cx + rx * .85, cy + ry * .4)], .5, c('torse', 1))
    # les abdominaux, la ligne blanche, les obliques, les dentelés
    for y in (32.6, 35.2, 37.8):
        for x in (24.4, 28.8):
            D.poly(ellipse_pts(x, y, 1.9, 1.15), peint('torse', plus(T, sphere(x - .8, y - .7, 2.5, 1.6, -.06, .26, .1)),
                                                       .96 if x > 26 else 1.0))
            D.trait([(x - 1.6, y + 1.1), (x + 1.6, y + 1.0)], .3, c('torse', 2))
    D.trait([(26.6, 30.8), (26.6, 39.8)], .4, c('torse', 2))
    D.trait([(20.0, 33.4), (21.6, 39.6)], .4, c('torse', 2))                             # l'oblique proche
    D.trait([(32.6, 33.2), (31.4, 39.6)], .45, c('torse', 1))
    for i, y in enumerate((30.6, 32.6, 34.6)):
        D.trait([(33.8 - .3 * i, y), (35.2 - .3 * i, y + .9)], .35, c('torse', 2))
    # la bande rouge le long du flanc proche
    D.trait([(17.4, 23.8), (18.6, 28.4), (17.8, 33.4), (19.4, 40.4)], 1.2, c('tatou', 2))
    D.trait([(17.2, 24.0), (18.2, 28.2)], .35, c('tatou', -1))
    for (x, y) in ((18.4, 26.0), (18.6, 30.6), (18.4, 35.6)):
        D.poly([(x, y - .8), (x + 2.4, y + .3), (x, y + .8)], c('tatou', 2))
    # la cravate turquoise de l'idole, nouée sur le cou nu
    D.trait([(22.0, 21.8), (25.4, 22.8), (27.4, 22.8), (30.6, 21.6)], .45, c('mancheA', 1))   # le lacet du col
    Cv = [(25.6, 23.4), (27.4, 23.4), (27.0, 24.6), (28.0, 29.8), (26.4, 31.6), (24.8, 29.8), (25.9, 24.6)]
    D.poly(Cv, peint('cravate', plus(lin(-.1, .01, .55, 26.4, 27), relief(Cv, .4, 0, .2))))
    D.poly([(25.2, 22.4), (27.8, 22.4), (27.4, 24.0), (25.6, 24.0)], peint('cravate', lin(-.1, -.1, .72, 26.4, 23)))
    D.trait([(26.2, 25.0), (25.8, 29.4)], .35, c('cravate', -1))
    # la sangle de cuir en travers, sa boucle de bronze
    D.trait([(17.6, 25.6), (33.6, 38.6)], 1.4, c('sangle', 2))
    D.trait([(17.8, 25.1), (33.8, 38.1)], .3, c('sangle', 3))
    D.trait([(17.4, 26.2), (33.2, 39.0)], .3, c('sangle', 0))
    D.poly(ellipse_pts(25.4, 32.0, 1.1, 1.1), peint('clou', sphere(25.0, 31.6, 1.3, 1.3, .2, .8, .7)))
    D.rect(25.0, 31.6, 25.5, 32.1, c('clou', 5))
    # l'écharpe turquoise nouée à la taille, son pan
    E = [(18.4, 38.4), (33.6, 38.0), (34.0, 41.4), (18.0, 41.8)]
    D.poly(E, peint('echarpe', plus(lin(-.05, -.12, .58, 25, 40), relief(E, .6, 0, .15))))
    for x in (21.0, 24.4, 27.8):
        D.trait([(x, 38.6), (x + 1.2, 41.6)], .35, c('echarpe', 1))
    Pa = [(29.0, 41.0), (33.2, 40.6), (34.8, 47.6), (32.6, 46.8), (30.8, 48.4), (28.8, 45.8)]
    D.poly(Pa, peint('echarpe', plus(lin(-.06, .02, .56, 31.5, 44), relief(Pa, .6, 0, .2))))
    D.trait([(30.8, 41.6), (31.6, 46.8)], .4, c('echarpe', 1))
    D.poly(ellipse_pts(31.2, 40.4, 1.6, 1.4), peint('echarpe', sphere(30.6, 39.8, 1.9, 1.7, .3, .7, .3)))
    # la jupe plissée grise de l'idole, son ourlet turquoise…
    J = [(17.8, 41.2), (29.0, 41.0), (30.0, 48.0), (16.2, 48.2)]
    D.poly(J, peint('jupe', plus(lin(-.05, -.06, .5, 23, 44), relief(J, .6, 0, .15))))
    for i, x in enumerate((18.6, 20.8, 23.0, 25.2, 27.4)):
        D.trait([(x + .4, 41.4), (x - .2 + .1 * i, 47.8)], .35, c('jupe', 0))
        D.trait([(x + 1.0, 41.4), (x + .5 + .1 * i, 47.6)], .25, c('jupe', 4))
    D.trait([(16.4, 47.8), (29.8, 47.6)], .55, c('liseré', 3))
    # … sous le tablier de cuir clouté du spartiate
    for (xa, xb) in ((19.8, 22.6), (23.0, 25.8)):
        Pk = [(xa, 41.4), (xb, 41.3), (xb - .2, 46.6), (xa + .2, 46.8)]
        D.poly(Pk, peint('tablier', plus(lin(-.04, -.08, .55, (xa + xb) / 2, 43), relief(Pk, .5, 0, .25))))
        D.rect(xa + .9, 42.0, xa + 1.6, 42.7, c('clou', 4))
        D.rect(xa + .9, 42.0, xa + 1.25, 42.35, c('clou', 5))
        D.rect(xa + .9, 44.6, xa + 1.6, 45.3, c('clou', 3))


def dessin_c(nom='normale'):
    rugit = POSES[nom]['visage'] == 'rugit'
    D = Dessin(MAT)
    D.calque('Natte lointaine', 'Natte lointaine')
    MO.ruban(D, A, [(30.0, 4.0), (25.0, 1.6), (18.0, 3.0), (11.6, 11.0), (8.2, 23.0), (6.4, 34.6), (6.6, 44.6),
                    (8.4, 51.6)], (2.2, 3.6, 4.8, 5.4, 5.2, 4.8, 4.0, 1.6), 'natteB', .84)
    D.calque('Bras lointain', 'Bras lointain'); bras(D, 'B', .86)
    D.calque('Lame lointaine', 'Lame lointaine')
    MO.manche(D, A, 35.4, 40.2, 37.6, 42.4, 'manche')
    MO.lame(D, A, [(37.6, 41.0), (40.2, 42.4), (42.4, 45.6), (43.2, 50.2), (41.0, 46.8), (38.6, 44.8), (36.2, 42.6)],
            'lameB', 'braise', .86)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    H, Kn, An = JAMBE['B']
    MO.membre_doux(D, A, [(H[0], H[1], 6.6), ((H[0] + Kn[0]) / 2, (H[1] + Kn[1]) / 2, 6.0), (Kn[0], Kn[1], 4.9),
                          (An[0], An[1], 4.2)], 'jambeB', .86)
    botte(D, 30.8, 57.8, 'botteB', .86)
    D.calque('Jambe proche', 'Jambe proche')
    H, Kn, An = JAMBE['A']
    MO.membre_doux(D, A, [(H[0], H[1], 7.0), ((H[0] + Kn[0]) / 2, (H[1] + Kn[1]) / 2, 6.4), (Kn[0], Kn[1], 5.2),
                          (An[0], An[1], 4.4)], 'jambeA')
    D.trait([(19.4, 47.8), (21.6, 48.6)], .45, c('jambeA', 2))                            # le genou
    botte(D, 19.6, 58.0, 'botteA')
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête')
    MO.attache(D, A, 30.2, 4.4, 'attB', ang=16, k=.92, h=4.4, w=2.4)
    MO.tete_kratos(D, A, 'visage', 'barbe', 'tatou', 'blanc', 'oeil', 'bouche', rugit)
    D.calque('Natte proche', 'Natte proche')
    MO.ruban(D, A, [(20.6, 5.4), (17.0, 5.6), (13.8, 9.6), (11.8, 18.0), (10.8, 28.4), (10.6, 39.4), (12.2, 48.0),
                    (15.0, 54.0)], (2.4, 3.6, 4.8, 5.6, 5.6, 5.0, 4.0, 1.6), 'natteA')
    MO.attache(D, A, 21.6, 5.4, 'attA', ang=-28, h=5.0, w=2.8)
    D.calque('Bras proche', 'Bras proche')
    bras(D, 'A')
    Ep = [(12.0, 22.6), (17.8, 20.8), (20.2, 22.8), (19.0, 26.8), (13.0, 27.4), (11.4, 25.0)]
    D.poly(Ep, peint('bronze', plus(sphere(14.0, 20.6, 7.4, 6.4, .16, .76, .5, 16), relief(Ep, .5, 0, .2)),
                     trame=6.0))
    D.trait([(12.2, 24.9), (19.4, 24.0)], .45, c('bronze', 1))                          # les lames d'épaulière
    D.trait([(12.4, 25.3), (19.4, 24.4)], .25, c('bronze', 4))
    D.trait([(12.8, 23.0), (17.6, 21.6)], .45, c('bronze', 5))
    for x in (14.0, 16.2, 18.2):
        D.rect(x - .35, 25.7, x + .35, 26.4, c('bronze', 1))
        D.rect(x - .35, 25.7, x, 26.05, c('bronze', 5))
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
ANIMS = copy.deepcopy(O.ANIMS)


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith(('bras_p', 'lame_p', 'natte_p')))
