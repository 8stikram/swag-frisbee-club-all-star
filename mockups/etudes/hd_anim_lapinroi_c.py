# -*- coding: utf-8 -*-
# LE LAPIN-ROI, version C « améliorée » — VRAI REDESSIN (19/12/2026, paquet 1
# des boss, v2) : le même roi des lapins crétins (silhouette en quille, gros
# ventre, oreilles en V, couronne-rouleau de travers, cape rouge, sceptre-
# ventouse, l'air suffisant), redessiné en formes avec la lumière de la forme
# ultime du capitaine ; mêmes repères, mêmes pièces, mêmes animations
# (hd_anim_lapinroi.py) :
#   - le pelage blanc en volume (7 tons froids), des touffes qui cassent le
#     contour du ventre et des joues, la tache du ventre en dégradé ;
#   - le MANTEAU ROYAL : velours rouge à plis qui s'ouvrent vers le bas, bordé
#     d'hermine (fourrure blanche, queues noires) à l'ourlet et au devant ;
#     le col d'hermine en gros rouleau, l'agrafe d'or ;
#   - la couronne : un rouleau de carton peint en or, en cylindre, dents en
#     zigzag, la spirale du carton, le rubis taillé qui brille ;
#   - le sceptre : la tige d'or à bagues, la ventouse luisante, son creux ;
#   - le VISAGE redessiné : yeux globuleux à reflet sous de lourdes paupières
#     (l'air suffisant), le museau en volume, le sourire en coin, deux dents.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_lapinroi import *          # pièces, poses, animations : les siennes
import hd_anim_lapinroi as O
import hd_lapinroi as HL
import hd_bestiaire as B
import hd_boss_c as BC
import hd_ombres_outils as OO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, ovale, fuseau, reflet, metal, clamp
from hd_formes import Dessin, ellipse_pts, direction
from hd_anim_lapin import peindre_sous_les_bras

MOI = sys.modules[__name__]
CLE = 'lapinroi_c:64x80:trone'
NOM_JS, SORTIE = 'LAPINROI_C_HD', 'lapinroi_c-hd-anim.donnees.js'
S = 64 / 48

RAMPES = {
    'blanc': ['#6a6283', '#9a9cc0', '#b2b8d4', '#ccd0e6', '#e2e5f2', '#f3f5fa', '#ffffff'],
    'beige': ['#7c4a5c', '#a87080', '#cc979a', '#e6bcb2', '#f6d9cc', '#fff0e6'],
    'rouge': ['#2a030c', '#56091a', '#82122a', '#ac1c30', '#d6303a', '#f45a54'],
    'or': ['#4a2a06', '#8a560e', '#c48a1a', '#f0bc34', '#ffe27a', '#fffbe0'],
    'globe': ['#7c84a8', '#b4bad4', '#e2e5f0', '#ffffff'],
    'iris': ['#0c1634', '#1a3070', '#2a4ca8', '#3c6cd8', '#9cc0ff'],
    'noir': ['#0e0a14', '#1e1828', '#3a3248'],
    'rubis': ['#40040e', '#900c26', '#e0203e', '#ff8ca0'],
    'bouche': ['#1e0610', '#40101a', '#6a1c2c'],
    'dent': ['#6a6050', '#c0b8a4', '#e8e2d2', '#fffdf4'],
}
FAM = {}
for nom, base, sep in (('corps', 'blanc', True), ('tete', 'blanc', True), ('oreilleA', 'blanc', True),
                       ('oreilleB', 'blanc', True), ('brasA', 'blanc', True), ('brasB', 'blanc', True),
                       ('piedA', 'blanc', True), ('piedB', 'blanc', True), ('paupiere', 'blanc', True),
                       ('hermine', 'blanc', True), ('ourlet', 'blanc', True), ('poil', 'blanc', False),
                       ('tache', 'beige', False), ('creux', 'beige', False), ('museau', 'beige', True),
                       ('cape', 'rouge', True), ('couronne', 'or', True), ('sceptre', 'or', True), ('agrafe', 'or', True),
                       ('oeilA', 'globe', True), ('oeilB', 'globe', True), ('iris', 'iris', False),
                       ('noir', 'noir', False), ('rubis', 'rubis', False), ('bouche', 'bouche', False),
                       ('dents', 'dent', True)):
    FAM[nom] = (RAMPES[base], 'tete' if nom == 'poil' else nom, sep)
KIT = OO.Kit(S, FAM)
MAT, c = KIT.MAT, KIT.c
BLANCS = ('corps', 'tete', 'oreilleA', 'oreilleB', 'brasA', 'brasB', 'piedA', 'piedB', 'paupiere', 'hermine',
          'ourlet', 'poil', 'tache', 'creux', 'museau')


def peint(nom, lum, **k):
    k.setdefault('trame', 5.0)
    hausse = .3 if nom in BLANCS else 0
    return KIT.peint(nom, lambda u, v: lum(u, v) + hausse, **k)


# ---------------------------------------------------------------------------
def feuille(D, base, bout, large, mb, cote):
    (bx, by), (tx, ty) = base, bout
    L = math.hypot(tx - bx, ty - by); a = math.degrees(math.atan2(ty - by, tx - bx))
    cx, cy = (bx + tx) / 2, (by + ty) / 2
    P = ovale(cx, cy, L / 2, large / 2, a)
    D.poly(P, peint(mb, plus(cylindre(base, bout, large / 2, .18, .78, .3, 8), lin(0, -.01, cote, cx, cy))))
    Pi = ovale(cx + (tx - bx) * .07, cy + (ty - by) * .07, L / 2 * .72, large / 2 * .54, a)
    D.poly(Pi, peint('creux', plus(cylindre(base, bout, large * .3, .3, .5),
                                   lin((tx - bx) / L * .03, (ty - by) / L * .03, -.05, cx, cy))))


def oeil(D, cx, cy, r, regard, mo, lourde=.46):
    D.poly(ellipse_pts(cx, cy, r, r), peint(mo, sphere(cx - .2, cy - .2, r, r, .55, .6, .4, 10)))
    ix, iy = cx + regard[0] * r * .4, cy + regard[1] * r * .42
    D.poly(ellipse_pts(ix, iy, r * .56, r * .6), peint('iris', lin(0, .3, .3, ix, iy - r * .3)))
    D.poly(ellipse_pts(ix, iy + r * .05, r * .24, r * .26), c('noir', 0))
    D.rect(ix - r * .42, iy - r * .05, ix - r * .14, iy + r * .22, c(mo, 3))
    ligne = cy - r + 2 * r * lourde
    haut = [p for p in ellipse_pts(cx, cy, r + .35, r + .35, 40) if p[1] <= ligne]
    Pp = haut + [(cx + r + .35, ligne + .3), (cx - r - .35, ligne - .1)]
    D.poly(Pp, peint('paupiere', plus(sphere(cx - .6, cy - r * .6, r + .3, r * .8, .14, .8), relief(Pp, .5, 0, .2))))
    D.trait([(cx - r * .95, ligne + .1), (cx + r * .95, ligne + .3)], .55, c('paupiere', 1))      # le bord lourd
    D.trait([(cx - r * .8, ligne + .65), (cx + r * .8, ligne + .75)], .45, c(mo, 0))           # son ombre


def poing(D, x, y, nom, k=1.0):
    D.poly(ellipse_pts(x, y, 2.4, 2.2), peint(nom, lambda u, v: k * sphere(x - .5, y - .5, 2.4, 2.2, .3, .74, .2)(u, v)))
    for d in (-.7, .3):
        D.trait([(x + d, y - 1.3), (x + d + .2, y + .3)], .4, c(nom, 2))


def pied(D, x, y, rx, ry, nom):
    D.poly(ellipse_pts(x, y, rx, ry), peint(nom, sphere(x - .6, y - .8, rx, ry * 1.4, .24, .7)))
    for k in (.3, .65):
        D.trait([(x + rx * k, y - ry * .3), (x + rx * k + .2, y + ry * .6)], .4, c(nom, 2))


def queue_hermine(D, x, y):
    """Une queue d'hermine : une petite larme noire, la pointe vers le bas."""
    D.poly([(x - .45, y - .5), (x + .45, y - .5), (x + .3, y + .5), (x, y + 1.1), (x - .3, y + .5)], c('noir', 1))
    D.rect(x - .4, y - .5, x - .05, y, c('noir', 2))


def cape(D):
    P = [(16.0, 36.4), (32.0, 36.4), (29.0, 44.0), (21.0, 53.0), (14.6, 59.9), (5.0, 59.9), (7.4, 51.0),
         (10.4, 43.0), (13.0, 38.6)]

    def lum(u, v):
        t = clamp((v - 38) / 22)
        pl = math.sin((u + .45 * (v - 38)) * 1.05)
        return .92 - .03 * (u - 6) + .16 * pl * t - .06 * t
    D.poly(P, peint('cape', lum, trame=6.0))
    for pts in ([(12.6, 42.0), (10.8, 50.0), (9.6, 58.6)], [(17.0, 46.6), (14.6, 53.0), (13.4, 58.8)]):
        D.trait(pts, .5, c('cape', 1))
    # l'hermine : l'ourlet et le devant du manteau
    Ou = [(4.8, 57.6), (15.4, 57.8), (14.6, 60.0), (5.0, 60.0)]
    D.trait([(13.0, 38.6), (10.4, 43.0), (7.4, 51.0), (5.6, 57.6)], .9, c('agrafe', 3))       # le galon d'or du devant
    D.trait([(12.6, 38.8), (10.0, 43.2), (7.0, 51.2)], .4, c('agrafe', 5))
    D.poly(Ou, peint('ourlet', plus(lin(-.01, -.08, .62, 10, 58), relief(Ou, .6, 0, .25))))
    for (x, y) in ((7.0, 58.4), (10.4, 58.6), (13.6, 58.4)):
        queue_hermine(D, x, y)


def corps(D):
    def lum(u, v):
        I = sphere(22.4, 42.0, 15.0, 15.6, .34, .7, .12, 16)(u, v)
        I -= .32 * math.exp(-((v - 41.2) / 1.4) ** 2) * (abs(u - 25.6) < 10.5)       # l'ombre du col
        return I
    D.poly(ellipse_pts(25.6, 47.0, 12.4, 11.0), peint('corps', lum))
    D.poly([(17.8, 31.6), (33.0, 31.6), (32.4, 36.4), (37.4, 42.4), (13.8, 42.4), (18.6, 36.4)], peint('corps', lum))
    # les touffes qui cassent le contour (flancs, bas du ventre)
    for (x, y, a) in ((13.6, 46.0, 200), (13.4, 50.4, 170), (37.6, 46.6, -20), (37.2, 51.0, 10), (20.0, 57.6, 100),
                      (31.0, 57.8, 80)):
        t = math.radians(a)
        P = [(x - math.sin(t) * .9, y + math.cos(t) * .9), (x + math.cos(t) * 1.4, y + math.sin(t) * 1.4),
             (x + math.sin(t) * .9, y - math.cos(t) * .9)]
        D.poly(P, peint('corps', lum))
    D.poly(ellipse_pts(27.8, 49.6, 6.0, 6.4), peint('tache', plus(sphere(26.4, 47.8, 6.6, 7.0, .26, .74), d=-.04)))
    for (x, y) in ((24.6, 46.4), (30.6, 52.4)):
        D.trait([(x, y), (x + .6, y + .8)], .4, c('tache', 2))


def col(D):
    """Le col d'hermine en gros rouleau, ses queues noires, l'agrafe d'or."""
    Cl = ellipse_pts(25.6, 37.8, 10.8, 3.0)
    D.poly(Cl, peint('hermine', plus(sphere(23.6, 36.6, 11.6, 3.6, .26, .76), relief(Cl, .6, 0, .2))))
    for i, x in enumerate((15.8, 19.2, 22.6, 26.0, 29.4, 32.8, 35.6)):
        y = 40.2 - .55 * abs(x - 25.6) / 6
        D.poly(ellipse_pts(x, y, 1.7, .9), peint('hermine', sphere(x - .4, y - .4, 1.8, 1.1, .3, .7), lo=1))
    for (x, y) in ((17.8, 37.6), (22.2, 38.4), (26.6, 38.6), (31.0, 38.2), (34.4, 37.2)):
        queue_hermine(D, x, y)
    D.poly(ellipse_pts(16.0, 36.4, 1.4, 1.4), peint('agrafe', sphere(15.6, 36.0, 1.4, 1.4, .3, .6, .6)))
    D.rect(15.6, 35.9, 16.1, 36.4, c('agrafe', 5))


def tete(D):
    T = sphere(22.6, 23.0, 11.0, 11.6, .4, .66, .12, 16)
    D.poly(ellipse_pts(25.4, 26.0, 9.0, 9.6), peint('tete', T))
    # les joues en touffes
    for (x, y, s) in ((16.8, 29.4, -1),):
        D.poly([(x, y - 1.4), (x + s * 1.6, y), (x, y + 1.0)], peint('tete', T))
    oeil(D, 32.6, 23.4, 2.7, (-.3, .5), 'oeilB')
    oeil(D, 17.4, 24.0, 3.2, (.6, .5), 'oeilA')
    Mz = ovale(27.0, 30.6, 5.0, 4.1, -4)
    D.poly(Mz, peint('museau', plus(sphere(26.0, 29.4, 5.2, 4.4, .26, .74, .15), relief(Mz, .6, 0, .15))))
    D.poly(ellipse_pts(26.6, 28.0, .9, .6), c('museau', 1))                                   # le nez
    D.rect(26.0, 27.6, 26.6, 28.0, c('museau', 4))
    # le sourire en coin (relevé à droite), deux petites dents
    D.trait([(23.8, 31.0), (27.0, 31.8), (30.4, 31.0), (32.2, 29.2)], .7, c('bouche', 1))
    D.trait([(31.4, 29.0), (32.6, 28.8)], .45, c('bouche', 1))                                 # la fossette
    for x0 in (26.0, 27.3):
        P = [(x0, 31.9), (x0 + 1.05, 31.9), (x0 + 1.05, 33.0), (x0, 33.0)]
        D.poly(P, peint('dents', relief(P, .5, .6, .4)))
    couronne(D)


def couronne(D):
    R = HL.rotation((25.8, 17.4), 13)
    dents = [(21.6, 17.6), (21.6, 12.4), (22.6, 9.6), (23.6, 12.4), (25.0, 9.0), (26.2, 12.4), (27.4, 9.0),
             (28.6, 12.4), (29.8, 9.6), (30.2, 12.4), (30.2, 17.6), (25.8, 18.6)]
    P = [R(p) for p in dents]
    a, b = R((21.6, 14)), R((30.2, 14))
    x0, y0 = R((25.9, 14.0))
    D.poly(P, peint('couronne', plus(lin(-.05, .008, .6, x0, y0), reflet(100, -2.2, .8, .35, x0, y0), relief(P, .5, 0, .2))))
    D.trait([R((21.8, 16.4)), R((30.0, 16.6))], .9, c('couronne', 4))                       # le bord du carton
    D.trait([R((21.8, 17.3)), R((30.0, 17.5))], .5, c('couronne', 1))
    D.trait([R((22.4, 12.8)), R((29.6, 14.6))], .45, c('couronne', 2))                      # la spirale du carton
    G = [R(p) for p in ellipse_pts(26.0, 14.6, 1.4, 1.5)]
    D.poly(G, peint('rubis', sphere(R((25.6, 14.2))[0], R((25.6, 14.2))[1], 1.4, 1.5, .2, .8, .6)))
    x, y = R((25.5, 14.0))
    D.rect(x - .3, y - .3, x + .2, y + .2, c('rubis', 3))


def sceptre(D):
    (mx, my), (hx, hy) = HL.POSES['trone']['sceptre']
    a = math.atan2(hy - my, hx - mx); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux
    bas = (mx - ux * 10.4, my - uy * 10.4)
    P = fuseau([(bas[0], bas[1], 1.5), (hx, hy, 1.4)], False)
    D.poly(P, peint('sceptre', metal(bas, (hx, hy), .75, .16, .5, .5, .3, .2)))
    for t in (.2, .5, .8):
        x, y = bas[0] + (hx - bas[0]) * t, bas[1] + (hy - bas[1]) * t
        D.poly(ellipse_pts(x, y, 1.1, .5), peint('sceptre', sphere(x - .3, y - .2, 1.1, .6, .2, .7, .5)))
    D.poly(ellipse_pts(bas[0], bas[1], 1.2, 1.2), peint('sceptre', sphere(bas[0] - .4, bas[1] - .4, 1.2, 1.2, .2, .7, .6)))
    cx, cy = hx + ux * 3.4, hy + uy * 3.4
    Cp = [(cx + nx * 4.6 * math.cos(t) - ux * 3.6 * math.sin(t), cy + ny * 4.6 * math.cos(t) - uy * 3.6 * math.sin(t))
          for t in [math.pi * k / 16 for k in range(17)]]
    D.poly(Cp, peint('sceptre', plus(sphere(cx - 1.6, cy + 1.0, 4.8, 3.8, .16, .7, .5), relief(Cp, .6, 0, .2))))
    D.poly(ellipse_pts(cx, cy, 4.6, 1.3), peint('sceptre', plus(lin(-.03, 0, .62, cx, cy), relief(ellipse_pts(cx, cy, 4.6, 1.3), .5, 0, .2))))
    D.poly(ellipse_pts(cx, cy - .1, 3.6, .8), c('sceptre', 1))
    D.rect(cx - 3.8, cy - .7, cx - 2.0, cy - .2, c('sceptre', 5))


def dessin_c(nom='trone', bras_visibles=True):
    P = HL.POSES[nom]
    D = Dessin(MAT)

    def bras(cote, m, k):
        if not bras_visibles: return
        pts = [HL.EPAULE[cote]] + P['bras' + cote]
        (ex, ey), (cx_, cy_), (mx, my) = pts
        for a, b in (((ex, ey), (cx_, cy_)), ((cx_, cy_), (mx, my))):
            Pm = fuseau([(a[0], a[1], 4.2), (b[0], b[1], 3.8)])
            D.poly(Pm, peint(m, lambda u, v, a=a, b=b: k * cylindre(a, b, 2.1, .3, .72)(u, v)))
        D.trait([(cx_ - .8, cy_ - .2), (cx_ + .4, cy_ + .8)], .4, c(m, 3))            # le pli du coude
        an = direction(pts[-2], pts[-1])
        poing(D, mx + math.cos(an) * .4, my + math.sin(an) * .4, m, k)

    D.calque('Cape', 'Cape'); cape(D)
    D.calque('Oreille lointaine', 'Oreille lointaine'); feuille(D, (30.0, 19.4), (36.4, 3.8), 6.4, 'oreilleB', -.06)
    D.calque('Oreille proche', 'Oreille proche'); feuille(D, (20.6, 19.8), (13.6, 2.6), 7.2, 'oreilleA', .02)
    D.calque('Jambe lointaine', 'Jambe lointaine'); pied(D, 31.4, 58.2, 3.8, 1.9, 'piedB')
    D.calque('Jambe proche', 'Jambe proche'); pied(D, 21.0, 58.4, 4.0, 2.0, 'piedA')
    D.calque('Corps', 'Corps'); corps(D)
    if bras_visibles: D.calque('Bras lointain', 'Bras lointain')
    bras('B', 'brasB', .88)
    D.calque('Tête', 'Tête'); tete(D)
    D.calque('Corps', 'Corps'); col(D)
    if bras_visibles:
        D.calque('Sceptre', 'Bras proche'); sceptre(D)
        D.calque('Bras proche', 'Bras proche')
    bras('A', 'brasA', 1.0)
    return D


def rendu(nom='trone'):
    return BC.rendre_kit(dessin_c(nom), HL.PARTIES, KIT)


def sans_bras(nom='trone'):
    return BC.rendre_kit(dessin_c(nom, False), [p for p in HL.PARTIES if not p.startswith('Bras')], KIT)


_D = {}


def dessin():
    if not _D: _D['d'] = B.calques_de(rendu('trone'))
    return _D['d']


_OUTS = {m['out'].lower() for m in MAT.values() if m.get('separe', True)}
CONTOURS = {l for l, h in dessin()['pal'].items() if h.lower() in _OUTS}
ANIMS = copy.deepcopy(O.ANIMS)


def completer(pieces, devant):
    peindre_sous_les_bras(pieces, devant, dessin(), sans_bras('trone'),
                          (('Corps', 'torse'), ('Tête', 'tete'), ('Cape', 'cape')))
