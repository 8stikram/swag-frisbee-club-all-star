# -*- coding: utf-8 -*-
# DUCOE BUE, version C « améliorée » — VRAI REDESSIN (19/12/2026, paquet 1 des
# boss, v2) : le même chimpanzé savant, pompeux (blouse blanche, nœud
# papillon rouge, lunettes rondes, touffe folle, l'index levé, le poing sur la
# hanche), redessiné en formes avec la lumière de la forme ultime du
# capitaine ; mêmes repères, mêmes pièces, mêmes animations
# (hd_anim_ducoebue.py) :
#   - la BLOUSE : un vrai tissu, le buste bombé, les revers à col cranté qui
#     se soulèvent, les plis tirés du ventre vers la hanche, la couture de
#     côté, la poche plaquée, des boutons nacrés, les pans qui s'ouvrent ;
#   - les manches en cylindres, le coude plissé, le poignet retourné ;
#   - le nœud papillon de soie (deux ailes bombées, le pli du nœud) ;
#   - la TÊTE redessinée : le crâne brun en volume, l'arcade lourde de singe,
#     les petites lunettes cerclées où brille la lumière, des yeux vifs, le
#     museau rond et avancé, les plis des babines, le sourire en coin ; la
#     touffe grise en mèches qui s'envolent ; la grande oreille décollée ;
#   - les jambes en mèches de poil, les pieds nus aux orteils marqués.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_ducoebue import *          # pièces, poses, animations : les siennes
import hd_anim_ducoebue as O
import hd_ducoebue as HD
import hd_bestiaire as B
import hd_boss_c as BC
import hd_ombres_outils as OO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, ovale, fuseau, reflet, clamp
from hd_formes import Dessin, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'ducoebue_c:64x80:sermon'
NOM_JS, SORTIE = 'DUCOEBUE_C_HD', 'ducoebue_c-hd-anim.donnees.js'
S = 64 / 48

RAMPES = {
    'blouse': ['#40445e', '#6a7090', '#9298b4', '#bcc2d8', '#e0e4f0', '#f6f8fc', '#ffffff'],
    'manche': ['#363a58', '#5e6488', '#868cac', '#b0b6d0', '#d8dcec', '#f2f4fc'],
    'poil': ['#140a06', '#2c1a10', '#46291a', '#603a26', '#7e5034', '#a06c48', '#c08c64'],
    'peau': ['#3a2016', '#6e4632', '#9e6c50', '#c8946e', '#e6b892', '#f8dcc0', '#fff2e2'],
    'gris': ['#3c3c50', '#6c6c84', '#9a9ab0', '#c4c4d4', '#e6e6f0', '#ffffff'],
    'chemise': ['#34445a', '#6a88a8', '#a0c0dc', '#cfe6f6', '#f4fbff'],
    'rouge': ['#30040c', '#6a0a1c', '#a8142a', '#dc2a3c', '#ff6a6a', '#ffb0a8'],
    'monture': ['#0e0e16', '#24242e', '#4a4a5e', '#8a8aa0'],
    'verre': ['#5a88b0', '#a4d2ee', '#e0f4ff', '#ffffff'],
    'oeil': ['#100804', '#2a160c', '#ffffff'],
    'bouche': ['#1e0610', '#4a1420', '#8a3040'],
    'dent': ['#8a8270', '#d8d0bc', '#fffcf0'],
    'langue': ['#8a2e46', '#d0607a', '#ffa0b2'],
    'stylo': ['#0c1c48', '#1e48a8', '#4a86f0', '#b0d0ff'],
    'stylo2': ['#4a1406', '#a8301a', '#f0603a', '#ffc0a8'],
    'nacre': ['#6e7488', '#b4bacb', '#ffffff'],
}
FAM = {}
for nom, base, sep in (('blouse', 'blouse', True), ('pan', 'blouse', True), ('col', 'blouse', True),
                       ('brasA', 'manche', True), ('brasB', 'manche', True), ('jambeA', 'poil', True),
                       ('jambeB', 'poil', True), ('crane', 'poil', True), ('cou', 'poil', True),
                       ('mainA', 'peau', True), ('mainB', 'peau', True), ('piedA', 'peau', True), ('piedB', 'peau', True),
                       ('visage', 'peau', True), ('museau', 'peau', True), ('oreille', 'peau', True),
                       ('cheveux', 'gris', True), ('chemise', 'chemise', True), ('noeud', 'rouge', True),
                       ('monture', 'monture', False), ('verre', 'verre', False), ('oeil', 'oeil', False),
                       ('bouche', 'bouche', False), ('dents', 'dent', False), ('langue', 'langue', False),
                       ('stylo', 'stylo', False), ('stylo2', 'stylo2', False), ('bouton', 'nacre', False)):
    grp = {'pan': 'blouse', 'museau': 'visage'}.get(nom, nom)
    FAM[nom] = (RAMPES[base], grp, sep)
KIT = OO.Kit(S, FAM)
MAT, c = KIT.MAT, KIT.c
HAUSSE = {'blouse': .3, 'pan': .3, 'col': .34, 'brasA': .24, 'brasB': .16, 'cheveux': .26, 'chemise': .15,
          'visage': .22, 'museau': .22, 'jambeA': .14, 'jambeB': .1, 'crane': .12, 'mainA': .22, 'mainB': .2,
          'piedA': .18, 'piedB': .14, 'oreille': .18, 'noeud': .16}


def peint(nom, lum, **k):
    k.setdefault('trame', 5.0)
    h = HAUSSE.get(nom, 0)
    return KIT.peint(nom, (lambda u, v: lum(u, v) + h) if h else lum, **k)


def membre(D, pts, w, nom, k=1.0):
    for (a, b), (w0, w1) in zip(zip(pts, pts[1:]), zip(w, w[1:])):
        P = fuseau([(a[0], a[1], w0), (b[0], b[1], w1)])
        f = cylindre(a, b, (w0 + w1) / 4, .22, .74, .15, 10)
        D.poly(P, peint(nom, lambda u, v, f=f: k * f(u, v)))


def poils(D, liste, nom, kb=1, kh=5):
    for (x, y, dx, dy) in liste:
        D.trait([(x, y), (x + dx, y + dy)], .4, c(nom, kb))
        D.trait([(x - .4, y - .2), (x + dx * .7 - .4, y + dy * .7 - .2)], .35, c(nom, kh))


def pied(D, x, y, rx, nom, k=1.0):
    f = sphere(x - 1.0, y - 1.0, rx * 1.1, 2.4, .22, .74, .2)
    D.poly(ellipse_pts(x, y, rx, 1.7), peint(nom, lambda u, v: k * f(u, v)))
    D.poly(ellipse_pts(x + rx * .9, y + .3, 1.2, .9), peint(nom, lambda u, v: k * f(u, v)))
    for d in (.2, .5):
        D.trait([(x + rx * d, y - .6), (x + rx * d + .2, y + 1.0)], .35, c(nom, 2))


# ---------------------------------------------------------------------------
def corps(D):
    TORSE = sphere(20.0, 32.0, 19.0, 22.0, .32, .66, .1, 14)
    D.poly(ellipse_pts(26.0, 27.6, 4.2, 2.4), peint('cou', sphere(25.0, 26.6, 4.4, 2.8, .2, .7)))
    Bl = [(19.4, 28.6), (31.2, 28.4), (34.6, 31.8), (35.4, 38.0), (35.6, 44.0), (36.0, 47.0), (15.0, 47.0),
          (15.6, 42.0), (16.4, 34.0)]
    D.poly(Bl, peint('blouse', TORSE, trame=6.0))
    # les pans (en bas), qui s'écartent : la pièce « pans » des animations
    Pg = [(15.0, 46.6), (28.2, 46.6), (28.6, 50.2), (14.4, 50.2)]
    D.poly(Pg, peint('pan', plus(lin(-.03, -.04, .62, 20, 48), relief(Pg, .5, 0, .15))))
    Pd = [(28.6, 46.6), (36.0, 46.6), (36.6, 50.2), (29.0, 50.2)]
    D.poly(Pd, peint('pan', plus(lin(-.03, -.04, .5, 32, 48), relief(Pd, .5, 0, .15))))
    D.trait([(28.4, 44.0), (28.8, 50.0)], .6, c('blouse', 1))                          # la fente
    D.trait([(14.6, 49.8), (36.4, 49.8)], .45, c('blouse', 2))                         # l'ourlet
    # les plis tirés du ventre vers la hanche du poing
    for pts in ([(26.0, 41.0), (21.6, 43.2), (18.4, 43.6)], [(27.4, 37.6), (23.4, 39.4)], [(33.4, 40.4), (34.2, 45.6)]):
        D.trait(pts, .5, c('blouse', 3))
        D.trait([(x - .3, y - .5) for (x, y) in pts], .35, c('blouse', 6))
    # la chemise et le col cranté
    D.poly([(24.2, 28.6), (30.6, 28.6), (28.4, 37.0)], peint('chemise', lin(-.03, .03, .7, 27, 31)))
    Rg = [(23.4, 28.4), (25.2, 28.6), (28.2, 37.4), (26.4, 36.6), (24.8, 32.8), (22.2, 31.4)]
    D.poly(Rg, peint('col', plus(lin(-.04, -.02, .66, 24, 31), relief(Rg, .5, 0, .2))))
    Rd = [(30.0, 28.4), (31.6, 28.6), (33.2, 31.2), (30.6, 32.6), (28.6, 37.4)]
    D.poly(Rd, peint('col', plus(lin(-.04, -.02, .48, 31, 31), relief(Rd, .5, 0, .2))))
    for y in (39.4, 43.0):
        D.poly(ellipse_pts(29.6, y, .7, .7), c('bouton', 1))
        D.rect(29.2, y - .5, 29.6, y - .1, c('bouton', 2))
    # la poche plaquée et ses deux stylos
    Po = [(20.4, 33.8), (24.4, 33.8), (24.2, 37.4), (20.6, 37.4)]
    D.rect(21.2, 31.6, 21.9, 34.0, c('stylo', 1)); D.rect(21.2, 31.6, 21.5, 33.2, c('stylo', 3))
    D.rect(22.6, 32.2, 23.3, 34.0, c('stylo2', 1)); D.rect(22.6, 32.2, 22.9, 33.4, c('stylo2', 3))
    D.poly(Po, peint('blouse', plus(TORSE, relief(Po, .4, 0, .15), d=.04)))
    D.trait([(20.4, 34.0), (24.4, 34.0)], .5, c('blouse', 2))
    # le nœud papillon en soie
    for s in (-1, 1):
        A = [(27.4, 29.6), (27.4 + s * 2.6, 27.8), (27.4 + s * 2.9, 29.6), (27.4 + s * 2.6, 31.4)]
        D.poly(A, peint('noeud', plus(sphere(27.4 + s * 1.4 - .6, 29.0, 2.2, 2.0, .2, .76, .5), relief(A, .4, 0, .15))))
    D.poly(ellipse_pts(27.4, 29.6, .9, 1.0), peint('noeud', sphere(27.1, 29.3, 1.0, 1.1, .1, .6)))


def tete(D, rire):
    # la touffe folle : des mèches qui s'envolent en arrière
    for sp in ([(26.4, 14.8, 4.4), (24.4, 9.6, 3.0), (25.0, 5.4, .3)],
               [(23.0, 15.4, 4.4), (20.6, 10.6, 3.0), (20.0, 7.0, .3)],
               [(29.2, 14.4, 4.0), (29.8, 10.2, 2.6), (30.2, 6.6, .3)],
               [(21.0, 16.4, 4.0), (17.8, 13.0, 2.6), (16.2, 10.6, .3)],
               [(31.0, 15.0, 3.4), (32.6, 12.4, 2.2), (33.6, 10.8, .3)],
               [(20.2, 17.8, 3.2), (17.0, 16.0, 2.0), (15.4, 15.0, .3)]):
        P = fuseau(sp, False)
        D.poly(P, peint('cheveux', plus(lin(-.03, -.04, .58, sp[0][0], sp[0][1]), relief(P, .6, 0, .25)), trame=4.0))
    D.poly(ellipse_pts(25.0, 19.6, 7.0, 6.6), peint('crane', sphere(23.0, 17.6, 7.6, 7.2, .2, .76, .15, 12)))
    poils(D, [(20.2, 21.4, .4, 1.4), (22.4, 23.6, .6, 1.2), (21.0, 17.6, .8, 1.2)], 'crane', 1, 5)
    # la grande oreille décollée
    D.poly(ellipse_pts(18.6, 20.8, 2.5, 3.1), peint('oreille', sphere(18.0, 20.0, 2.8, 3.4, .2, .74, .1)))
    D.poly(ellipse_pts(18.9, 21.0, 1.2, 1.8), peint('oreille', lin(.05, .02, .3, 18.9, 21.0)))
    # le masque du visage, puis le museau rond qui avance
    Vi = ellipse_pts(29.0, 19.6, 4.4, 4.2)
    D.poly(Vi, peint('visage', sphere(27.8, 18.2, 5.0, 4.8, .22, .74, .12)))
    Mu = ellipse_pts(31.4, 24.0, 4.6, 3.4)
    D.poly(Mu, peint('museau', plus(sphere(30.4, 22.6, 5.0, 3.8, .24, .74, .2), relief(Mu, .5, 0, .12))))
    D.trait([(27.6, 22.6), (29.6, 23.4)], .4, c('museau', 2))                    # le pli de la babine
    # l'arcade lourde, ombre portée sur les yeux
    D.trait([(25.6, 17.0), (29.4, 16.2), (33.6, 16.8)], 1.4, c('visage', 3))
    D.trait([(25.8, 17.8), (29.4, 17.2), (33.4, 17.6)], .5, c('visage', 1))
    # les lunettes rondes cerclées, des yeux vifs
    for (x, y, r) in ((29.0, 19.8, 1.9), (33.0, 19.6, 1.5)):
        D.poly(ellipse_pts(x, y, r, r), c('monture', 1))
        D.poly(ellipse_pts(x, y, r - .6, r - .6), peint('verre', lin(-.1, -.12, .55, x, y), trame=40.0))
    D.rect(28.7, 19.4, 29.6, 20.6, c('oeil', 0)); D.rect(29.2, 19.4, 29.6, 19.8, c('oeil', 2))
    D.rect(32.8, 19.3, 33.6, 20.4, c('oeil', 0)); D.rect(33.2, 19.3, 33.6, 19.7, c('oeil', 2))
    D.rect(28.0, 18.6, 28.5, 19.1, c('verre', 3)); D.rect(32.1, 18.6, 32.5, 19.0, c('verre', 3))
    D.trait([(28.2, 18.0), (29.8, 17.9)], .35, c('monture', 3))
    D.trait([(30.8, 19.6), (31.6, 19.6)], .6, c('monture', 1))                     # le pont
    D.trait([(27.2, 19.4), (21.0, 19.8)], .6, c('monture', 1))                     # la branche
    D.rect(33.6, 22.4, 34.2, 23.0, c('museau', 0)); D.rect(34.8, 22.2, 35.4, 22.8, c('museau', 0))   # narines
    D.rect(33.8, 21.6, 35.2, 22.0, c('museau', 6))                                  # le luisant du nez
    if not rire:
        D.trait([(29.4, 25.8), (32.6, 26.3), (35.2, 25.0)], .7, c('bouche', 1))     # le sourire en coin
        D.trait([(35.0, 25.0), (35.6, 24.2)], .45, c('bouche', 1))
        D.trait([(30.4, 26.8), (33.0, 27.2)], .4, c('museau', 2))                   # la lèvre du bas
    else:
        D.poly([(29.2, 24.8), (35.8, 24.2), (35.2, 27.6), (31.8, 29.0), (29.6, 27.2)], c('bouche', 0))
        D.rect(30.2, 24.8, 35.2, 25.8, c('dents', 2)); D.rect(30.2, 25.5, 35.2, 25.8, c('dents', 1))
        D.poly(ellipse_pts(32.4, 27.6, 1.8, .8), peint('langue', sphere(32.0, 27.2, 1.8, 1.0, .2, .7)))


def dessin_c(nom='sermon'):
    rire = HD.POSES[nom]['visage'] == 'rire'
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, HD.BRAS['B'], (4.4, 4.0, 3.8), 'brasB', .86)
    D.trait([(35.0, 36.4), (36.4, 37.2)], .4, c('brasB', 1))
    f = sphere(37.8, 31.2, 2.4, 2.4, .2, .72)
    D.poly(ellipse_pts(38.4, 31.8, 2.1, 2.0), peint('mainB', f))
    D.trait([(38.9, 30.6), (39.2, 26.6)], 1.6, peint('mainB', lambda u, v: f(u, v) + .1))           # l'index levé
    D.trait([(38.6, 30.6), (38.8, 27.0)], .4, c('mainB', 5))
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, HD.JAMBE['B'], (4.4, 4.0, 3.6), 'jambeB', .88)
    poils(D, [(28.4, 50.6, .4, 1.4), (29.6, 53.4, .2, 1.4)], 'jambeB', 1, 4)
    pied(D, 31.8, 58.4, 3.4, 'piedB', .9)
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, HD.JAMBE['A'], (4.8, 4.4, 4.0), 'jambeA')
    poils(D, [(21.2, 50.4, .4, 1.4), (22.2, 53.2, .2, 1.4), (24.4, 51.4, .2, 1.2)], 'jambeA', 1, 5)
    pied(D, 23.0, 58.5, 3.7, 'piedA')
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête'); tete(D, rire)
    D.calque('Bras proche', 'Bras proche')
    membre(D, HD.BRAS['A'], (4.8, 4.4, 4.2), 'brasA')
    D.trait([(12.4, 36.6), (14.0, 38.6)], .45, c('brasA', 1))                        # le pli du coude
    D.trait([(13.2, 35.4), (14.6, 37.4)], .35, c('brasA', 5))
    D.trait([(15.6, 42.2), (17.8, 41.4)], .9, c('brasA', 2))                         # le poignet retourné
    D.poly(ellipse_pts(17.8, 44.8, 2.3, 2.1), peint('mainA', sphere(17.2, 44.0, 2.6, 2.4, .2, .74, .15)))
    D.trait([(17.0, 44.2), (18.8, 44.4)], .35, c('mainA', 2))
    return D


POSES = HD.POSES
_R = {}


def rendu(nom='sermon'):
    if nom not in _R: _R[nom] = BC.rendre_kit(dessin_c(nom), HD.PARTIES, KIT)
    return _R[nom]


def sans_devant(nom='sermon'):
    return BC.rendre_kit(dessin_c(nom), HD.PARTIES, KIT, cacher=HD.DEVANT)


_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'sermon', {'rire': 'rire'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'sermon')
ANIMS = copy.deepcopy(O.ANIMS)


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('sermon'),
                      (('Corps', 'torse', lambda x, y: y < 58), ('Corps', 'pans', lambda x, y: y >= 58)),
                      lambda n: n.startswith('bras_p'))
