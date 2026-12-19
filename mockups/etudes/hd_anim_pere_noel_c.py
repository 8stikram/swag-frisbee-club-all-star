# -*- coding: utf-8 -*-
# LE PÈRE NOËL, PATRON CRUEL, version C « améliorée » — VRAI REDESSIN
# (19/12/2026, paquet 1 des boss, v2) : le même contremaître du Pôle Nord
# (bonnet, grande barbe, regard mauvais, cigare éteint, gros ventre,
# ceinturon, cravate de patron, montre en or, sifflet, bottes noires),
# redessiné en formes avec la lumière de la forme ultime du capitaine ;
# mêmes repères, mêmes pièces, mêmes animations (hd_anim_pere_noel.py) :
#   - le costume en VELOURS rouge : le gros ventre en boule, les plis tirés
#     sous le ceinturon et aux coudes, la fourrure en touffes qui débordent ;
#   - le ceinturon de cuir (couture, passant), la boucle d'or polie, la
#     cravate de soie et sa pince, la chaîne de montre en maillons ;
#   - la montre à gousset en or bombé, le cadran, le sifflet d'argent ;
#   - des bottes de cuir ciré, le reflet sur la pointe, la semelle ;
#   - la TÊTE redessinée : le bonnet qui retombe en plis, le pompon en
#     touffes, le visage en volume, les sourcils broussailleux en V, les
#     petits yeux méchants, le nez rouge qui brille, la barbe en GROSSES
#     MÈCHES bouclées, la moustache en guidon, le cigare roulé.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_pere_noel import *         # pièces, poses, animations : les siennes
import hd_anim_pere_noel as O
import hd_bestiaire as B
import hd_boss_c as BC
import hd_ombres_outils as OO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, ovale, fuseau, reflet, clamp, L2
from hd_formes import Dessin, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'pere_noel_c:64x80:mauvais'
NOM_JS, SORTIE = 'PERE_NOEL_C_HD', 'pere_noel_c-hd-anim.donnees.js'
S = 64 / 48
POSES = O.POSES
BRAS, JAMBE = O.BRAS, O.JAMBE

RAMPES = {
    'rouge': ['#2a030a', '#5a0814', '#8c1020', '#bc1a2a', '#e2303a', '#ff6a62', '#ffb0a4'],
    'four': ['#4e4842', '#8a827c', '#bab2ac', '#ddd8d4', '#f4f2f0', '#ffffff'],
    'barbe': ['#3e4258', '#6e7490', '#9ca2b8', '#c8ccdc', '#e8eaf2', '#ffffff'],
    'peau': ['#4a2218', '#8a4a3a', '#c07060', '#e0987c', '#f6c0a2', '#ffe2cc'],
    'nez': ['#5a1018', '#a43040', '#e05a64', '#ff9a96', '#ffe0d8'],
    'noir': ['#06070c', '#12141e', '#202332', '#343a52', '#5a6280', '#9aa2c0'],
    'or': ['#3e2402', '#8a5806', '#d09a10', '#ffd23a', '#fff2a0', '#ffffff'],
    'cravate': ['#080c22', '#141e4c', '#24357c', '#3a54b8', '#8aa0ff'],
    'argent': ['#2c3442', '#5e6a80', '#9aa6ba', '#d4dcea', '#ffffff'],
    'cigare': ['#1e1008', '#422612', '#6a4020', '#9a6436', '#c8905a'],
    'cendre': ['#3a3a42', '#7a7a84', '#b4b4bc', '#e4e4e8'],
    'oeil': ['#0a0608', '#2a1a1c', '#fff4e8'],
    'bouche': ['#1e0610', '#4a1420', '#8a3040'],
    'chemise': ['#444c5e', '#8a94aa', '#c8d0de', '#eef2f8', '#ffffff'],
}
FAM = {}
for nom, base, grp in (('brasB', 'rouge', 'brasB'), ('gantB', 'four', 'gantB'), ('montre', 'or', 'montre'),
                       ('cadran', 'four', 'cadran'), ('jambeB', 'rouge', 'jambeB'), ('botteB', 'noir', 'botteB'),
                       ('jambeA', 'rouge', 'jambeA'), ('botteA', 'noir', 'botteA'), ('revers', 'four', 'revers'),
                       ('costume', 'rouge', 'costume'), ('fourrure', 'four', 'fourrure'),
                       ('chemise', 'chemise', 'chemise'), ('cravate', 'cravate', 'cravate'),
                       ('ceinture', 'noir', 'ceinture'), ('boucle', 'or', 'boucle'), ('bonnet', 'rouge', 'bonnet'),
                       ('rebord', 'four', 'rebord'), ('pompon', 'four', 'pompon'), ('visage', 'peau', 'visage'),
                       ('nez', 'nez', 'visage'), ('barbe', 'barbe', 'barbe'), ('sourcil', 'barbe', 'sourcil'),
                       ('moust', 'barbe', 'moust'), ('cigare', 'cigare', 'cigare'), ('brasA', 'rouge', 'brasA'),
                       ('manchette', 'four', 'manchette'), ('gantA', 'four', 'gantA'), ('sifflet', 'argent', 'sifflet')):
    FAM[nom] = (RAMPES[base], grp, True)
for nom, base in (('or', 'or'), ('cendre', 'cendre'), ('oeil', 'oeil'), ('bouche', 'bouche'), ('joue', 'nez'),
                  ('aiguille', 'noir')):
    FAM[nom] = (RAMPES[base], nom, False)
KIT = OO.Kit(S, FAM)
MAT, c = KIT.MAT, KIT.c
HAUSSE = {'costume': .1, 'brasA': .08, 'jambeA': .06, 'bonnet': .06, 'fourrure': .36, 'rebord': .36,
          'pompon': .3, 'revers': .32, 'manchette': .34, 'gantA': .3, 'gantB': .22, 'barbe': .38, 'sourcil': .36,
          'moust': .36, 'visage': .2, 'chemise': .2, 'cadran': .3, 'botteA': .14, 'botteB': .1}


def peint(nom, lum, **k):
    k.setdefault('trame', 5.0)
    h = HAUSSE.get(nom, 0)
    return KIT.peint(nom, (lambda u, v: lum(u, v) + h) if h else lum, **k)


def membre(D, pts, w, nom, k=1.0):
    for (a, b), (w0, w1) in zip(zip(pts, pts[1:]), zip(w, w[1:])):
        P = fuseau([(a[0], a[1], w0), (b[0], b[1], w1)])
        f = cylindre(a, b, (w0 + w1) / 4, .2, .76, .2, 10)
        D.poly(P, peint(nom, lambda u, v, f=f: k * f(u, v), trame=2.5))


def touffes(D, P, nom, n_pts=None, r=.9):
    """Une bande de fourrure : le volume, puis des touffes rondes qui débordent du bord."""
    D.poly(P, peint(nom, plus(lin(-.02, -.04, .62, P[0][0], P[0][1]), relief(P, .7, 0, .15)), trame=2.0))
    for (x, y) in (n_pts or []):
        D.poly(ellipse_pts(x, y, r, r * .9), peint(nom, sphere(x - .3, y - .3, r * 1.1, r, .3, .7), lo=1))


def boucle_poils(D, sp, nom, base=.6):
    P = fuseau(sp, False)
    D.poly(P, peint(nom, plus(lin(-.02, -.02, base, sp[0][0], sp[0][1]), relief(P, .6, 0, .22)), trame=40.0))


def botte(D, x, y, nom, k=1.0):
    P = [(x - 2.8, y - 3.6), (x + 2.6, y - 3.6), (x + 2.8, y - 1.6), (x + 5.4, y - 1.0), (x + 5.8, y + 1.0),
         (x - 3.0, y + 1.0)]
    f = plus(sphere(x - .8, y - 3.0, 5.4, 4.4, .26, .7, .7, 16), relief(P, .5, 0, .2))
    D.poly(P, peint(nom, lambda u, v: k * f(u, v)))
    D.rect(x - 3.0, y + .6, x + 5.8, y + 1.4, c(nom, 0))                          # la semelle
    D.rect(x + 3.4, y - 1.0, x + 4.6, y - .5, c(nom, 5))                          # le reflet de la pointe


# ---------------------------------------------------------------------------
def bras_lointain(D):
    membre(D, BRAS['B'], (5.0, 4.6, 4.4), 'brasB', .86)
    D.trait([(34.4, 33.0), (35.8, 33.8)], .4, c('brasB', 1))
    D.poly(ellipse_pts(37.4, 29.6, 2.2, 2.0), peint('gantB', sphere(36.8, 29.0, 2.4, 2.2, .3, .7)))
    D.poly(ellipse_pts(39.4, 27.4, 2.4, 2.4), peint('montre', sphere(38.7, 26.6, 2.6, 2.6, .2, .7, .7, 12)))
    D.poly(ellipse_pts(39.6, 27.5, 1.5, 1.5), peint('cadran', lin(-.06, -.06, .6, 39.6, 27.5)))
    D.trait([(39.6, 27.5), (39.6, 26.4)], .35, c('aiguille', 1))
    D.trait([(39.6, 27.5), (40.4, 27.8)], .35, c('aiguille', 1))
    D.rect(39.0, 24.6, 39.8, 25.3, c('montre', 2))
    D.rect(38.4, 25.8, 38.9, 26.3, c('montre', 5))


def jambes(D, cote):
    if cote == 'B':
        membre(D, JAMBE['B'], (4.8, 4.6, 4.4), 'jambeB', .86)
        botte(D, 27.6, 58.4, 'botteB', .85)
    else:
        membre(D, JAMBE['A'], (5.2, 5.0, 4.8), 'jambeA')
        D.trait([(19.4, 49.6), (21.6, 50.2)], .4, c('jambeA', 2))
        botte(D, 20.8, 58.6, 'botteA')
        Rv = [(17.8, 52.6), (23.8, 52.6), (23.8, 54.4), (17.8, 54.4)]
        touffes(D, Rv, 'revers', [(18.4, 54.4), (20.2, 54.6), (22.0, 54.5), (23.6, 54.2)], .7)


def corps(D):
    VENTRE = sphere(22.0, 32.6, 15.6, 14.6, .28, .72, .18, 14)
    D.poly(ellipse_pts(25.8, 38.2, 12.0, 10.0, 48), peint('costume', VENTRE, trame=2.5))
    D.poly([(16.0, 27.6), (31.6, 27.2), (34.0, 32.0), (15.0, 33.0)], peint('costume', VENTRE, trame=2.5))
    for pts in ([(16.4, 34.0), (19.6, 36.6)], [(33.0, 42.0), (35.6, 43.0)], [(17.0, 42.2), (21.0, 42.8)]):
        D.trait(pts, .4, c('costume', 3))                                           # les plis du velours
    # la chemise et la cravate de patron
    D.poly([(24.4, 27.0), (31.4, 26.8), (31.0, 34.0), (26.0, 34.0)], peint('chemise', lin(-.03, .02, .6, 27, 30)))
    Cr = [(27.0, 27.8), (30.0, 27.8), (29.6, 29.4), (31.2, 36.2), (29.0, 38.0), (27.4, 36.0), (27.6, 29.4)]
    D.poly(Cr, peint('cravate', plus(lin(-.06, -.02, .58, 28.6, 32), relief(Cr, .5, 0, .2))))
    D.trait([(28.4, 30.4), (29.4, 35.6)], .35, c('cravate', 4))
    D.rect(27.6, 33.2, 30.6, 34.0, c('or', 3)); D.rect(27.6, 33.2, 28.6, 33.5, c('or', 4))
    # les bordures de fourrure, en touffes
    Fb = [(14.0, 44.0), (36.6, 43.4), (35.4, 47.6), (14.6, 48.0)]
    touffes(D, Fb, 'fourrure', [(14.4, 45.8), (36.4, 45.2), (19.0, 47.9), (26.4, 47.8), (32.6, 47.6)], .9)
    Fd = [(31.6, 28.0), (34.4, 30.6), (36.8, 36.4), (36.4, 44.0), (34.2, 44.0), (34.4, 36.6), (30.2, 29.6)]
    touffes(D, Fd, 'fourrure', [(37.0, 33.0), (37.4, 38.0), (37.2, 42.0)], .8)
    # le ceinturon de cuir, la boucle d'or
    Ce = [(13.8, 38.6), (37.4, 37.6), (37.6, 40.8), (14.0, 41.8)]
    D.poly(Ce, peint('ceinture', plus(lin(-.02, -.12, .55, 25, 39.6), relief(Ce, .5, 0, .25))))
    D.trait([(14.4, 39.2), (28.6, 38.6)], .3, c('ceinture', 4))                     # la couture
    D.rect(20.2, 38.6, 21.2, 41.6, c('ceinture', 3))                                # le passant
    Bo = [(29.0, 37.0), (33.4, 36.8), (33.6, 40.8), (29.2, 41.0)]
    D.poly(Bo, peint('boucle', plus(lin(-.08, -.08, .7, 31, 38.8), relief(Bo, .5, .5, .4))))
    D.poly([(30.0, 38.0), (32.4, 37.8), (32.6, 39.8), (30.2, 40.0)], c('ceinture', 1))
    # la chaîne de montre en maillons
    pts = [(21.6, 35.4), (24.0, 36.8), (26.6, 37.0), (32.6, 35.2), (35.4, 33.2)]
    D.trait(pts, .65, c('or', 3))


def tete(D, vis):
    # le bonnet qui retombe, ses plis, le pompon en touffes
    Bn = [(17.8, 15.0), (16.2, 10.6), (13.2, 9.8), (10.6, 12.0), (11.0, 16.0), (9.0, 15.4), (9.2, 10.6),
          (13.6, 6.6), (20.4, 5.6), (27.0, 7.0), (31.6, 10.6), (32.4, 14.0)]
    D.poly(Bn, peint('bonnet', plus(sphere(21.0, 7.6, 11.0, 6.4, .22, .76, .15), relief(Bn, .6, 0, .2))))
    for pts in ([(14.0, 8.6), (17.4, 11.6)], [(20.6, 7.4), (23.0, 11.2)], [(11.4, 11.0), (12.6, 14.6)]):
        D.trait(pts, .45, c('bonnet', 2))
    D.trait([(16.0, 7.0), (21.0, 6.2), (26.0, 7.4)], .4, c('bonnet', 5))
    D.poly(ellipse_pts(10.2, 17.2, 2.4, 2.3), peint('pompon', sphere(9.4, 16.4, 2.6, 2.6, .3, .7)))
    for (x, y) in ((8.2, 17.0), (9.4, 19.2), (11.6, 19.0), (12.4, 16.8)):
        D.poly(ellipse_pts(x, y, .8, .8), peint('pompon', sphere(x - .3, y - .3, .9, .9, .3, .7), lo=1))
    # le visage en volume
    D.poly(ellipse_pts(25.4, 18.6, 7.0, 6.4), peint('visage', sphere(24.4, 16.2, 9.0, 8.4, .34, .66, .12)))
    # le rebord de fourrure
    Rb = [(17.4, 12.6), (32.6, 11.4), (33.4, 14.6), (17.8, 15.8)]
    touffes(D, Rb, 'rebord', [(17.4, 14.2), (33.4, 13.0)], .8)
    # la grande barbe en grosses mèches bouclées
    Bb = [(19.0, 18.6), (21.4, 21.8), (24.6, 22.6), (30.4, 22.4), (33.6, 21.4), (34.6, 24.6), (33.6, 28.4),
          (31.8, 31.0), (29.6, 30.0), (27.6, 32.4), (25.0, 30.6), (22.4, 31.6), (20.4, 28.6), (18.4, 26.4),
          (17.6, 22.0)]
    D.poly(Bb, peint('barbe', plus(sphere(23.0, 20.0, 13.0, 12.0, .3, .7), relief(Bb, .7, 0, .15)), trame=40.0))
    for pts in ([(20.4, 22.6), (21.0, 26.4), (22.6, 29.6)], [(24.8, 24.4), (25.4, 28.6)], [(29.0, 24.6), (28.6, 29.4)],
                [(32.6, 24.4), (31.6, 28.4)]):
        D.trait(pts, .4, c('barbe', 2))                                              # les mèches de la barbe
        D.trait([(x - .5, y) for (x, y) in pts], .35, c('barbe', 5))
    # les joues, les petits yeux méchants, les sourcils broussailleux en V
    if vis == 'siffle':
        D.poly(ellipse_pts(26.4, 21.0, 2.0, 1.4), peint('joue', sphere(25.8, 20.4, 2.2, 1.6, .2, .7)))
        D.poly(ellipse_pts(32.4, 20.8, 1.6, 1.3), peint('joue', sphere(31.8, 20.2, 1.8, 1.5, .2, .7)))
    else:
        D.poly(ellipse_pts(26.0, 20.6, 1.4, 1.0), peint('joue', sphere(25.6, 20.2, 1.5, 1.2, .1, .6)))
    for (x, y) in ((27.4, 18.0), (31.2, 17.8)):
        D.poly([(x - 1.0, y - .3), (x + 1.0, y - .7), (x + .9, y + .6), (x - .9, y + .6)], c('oeil', 1))
        D.rect(x + .1, y - .2, x + .5, y + .2, c('oeil', 2))
    for P in ([(24.6, 15.6), (29.0, 16.8), (28.8, 17.6), (24.4, 17.0)],
              [(29.8, 16.8), (33.4, 15.4), (33.6, 16.6), (30.0, 17.6)]):
        D.poly(P, peint('sourcil', plus(lin(-.03, -.12, .7, P[0][0], P[0][1]), relief(P, .4, 0, .2)), trame=40.0))
    # le nez rouge qui brille
    D.poly(ellipse_pts(33.6, 19.6, 1.9, 1.7), peint('nez', sphere(33.0, 19.0, 2.0, 1.8, .2, .74, .7, 10)))
    if vis == 'hurle':
        D.poly([(26.6, 22.6), (32.6, 22.6), (31.8, 26.4), (28.4, 26.6)], c('bouche', 0))
        D.rect(27.2, 22.6, 32.0, 23.2, c('barbe', 5))
        D.poly(ellipse_pts(30.0, 25.6, 1.4, .6), c('bouche', 2))
    elif vis == 'siffle':
        D.poly(ellipse_pts(31.6, 23.4, .9, .9), c('bouche', 0))
    # la moustache en guidon
    Mo = [(24.6, 21.6), (28.0, 20.4), (31.0, 21.0), (33.8, 20.4), (36.0, 21.8), (36.8, 20.8), (37.0, 22.6),
          (33.4, 23.0), (30.4, 22.4), (27.6, 23.2)]
    D.poly(Mo, peint('moust', plus(lin(-.03, -.1, .66, 30, 21.6), relief(Mo, .5, 0, .2)), trame=40.0))
    D.trait([(26.0, 22.2), (29.4, 21.4)], .3, c('moust', 2))
    D.trait([(32.0, 21.8), (35.0, 21.6)], .3, c('moust', 2))
    # le cigare roulé
    if vis != 'siffle':
        Cg = [(31.4, 22.6), (37.2, 21.4), (37.6, 22.8), (31.8, 23.8)]
        D.poly(Cg, peint('cigare', plus(lin(-.02, -.16, .6, 34.4, 22.6), relief(Cg, .4, 0, .2))))
        D.trait([(33.0, 22.6), (36.4, 21.9)], .3, c('cigare', 1))
        D.poly([(37.0, 21.4), (38.4, 21.2), (38.6, 22.6), (37.4, 22.8)], peint('cendre', lin(0, -.15, .6, 37.8, 22)))
        D.rect(34.0, 21.8, 34.6, 23.2, c('or', 3))


def bras_proche(D):
    membre(D, BRAS['A'], (5.2, 4.8, 4.6), 'brasA')
    D.trait([(12.8, 33.6), (14.6, 35.2)], .45, c('brasA', 2))                        # le pli du coude
    D.trait([(13.2, 32.6), (14.8, 34.0)], .35, c('brasA', 5))
    Ma = [(11.4, 36.6), (16.4, 37.0), (16.8, 39.0), (11.6, 38.8)]
    touffes(D, Ma, 'manchette', [(11.4, 37.8), (12.8, 39.0), (14.6, 39.2), (16.6, 38.8)], .7)
    Si = [(16.4, 41.0), (19.6, 40.6), (20.0, 42.2), (16.8, 42.6)]
    D.poly(Si, peint('sifflet', plus(lin(-.04, -.2, .7, 18, 41.6), relief(Si, .4, .5, .4))))
    D.poly(ellipse_pts(16.4, 41.4, 2.3, 2.1), peint('gantA', sphere(15.8, 40.6, 2.6, 2.4, .3, .7)))
    D.trait([(15.4, 41.0), (17.4, 41.2)], .3, c('gantA', 2))


def dessin_c(nom='mauvais'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain'); bras_lointain(D)
    D.calque('Jambe lointaine', 'Jambe lointaine'); jambes(D, 'B')
    D.calque('Jambe proche', 'Jambe proche'); jambes(D, 'A')
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête'); tete(D, vis)
    D.calque('Bras proche', 'Bras proche'); bras_proche(D)
    return D


_R = {}


def rendu(nom='mauvais'):
    if nom not in _R: _R[nom] = BC.rendre_kit(dessin_c(nom), O.PARTIES, KIT, trame=False)
    return _R[nom]


def sans_devant(nom='mauvais'):
    return BC.rendre_kit(dessin_c(nom), O.PARTIES, KIT, cacher=O.DEVANT, trame=False)


_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'mauvais', {'hurle': 'hurle', 'siffle': 'siffle'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'mauvais')
ANIMS = copy.deepcopy(O.ANIMS)


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('mauvais'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))
