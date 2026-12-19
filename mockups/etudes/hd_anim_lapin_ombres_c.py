# -*- coding: utf-8 -*-
# TEST D'OMBRES (19/12/2026) · LE LAPIN CRÉTIN, version C « améliorée » : le
# même lapin (silhouette en quille, oreilles en V, yeux sur les côtés, museau,
# tache du ventre, poings sur les hanches), les mêmes repères et animations
# (hd_anim_lapin.py), redessiné en formes avec la lumière de la forme ultime :
#   - TOUT BLANC mais le volume se lit : 7 tons froids (lavande -> gris-bleu
#     -> blanc chaud), la lumière en haut à gauche, un liseré de rebond sur le
#     bord à l'ombre, l'ombre portée de la tête sur le cou et des bras sur le
#     ventre ;
#   - des détails : touffes de poils sur le crâne et la joue, yeux globuleux à
#     reflet et petites veines, paupières lourdes qui jettent leur ombre,
#     dents à volume, doigts aux poings, orteils, l'intérieur des oreilles en
#     dégradé jusqu'à la base.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import math
from hd_anim_lapin import *            # pièces, poses, animations : les siennes
import hd_anim_lapin as O
import hd_lapin as HL
import hd_ombres_outils as OO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, ovale, fuseau, reflet
from hd_formes import Dessin, rendre, ellipse_pts, membre, direction

CLE = 'lapin_ombres_c:64x80:debout'
NOM_JS, SORTIE = 'LAPIN_OMBRES_C_HD', 'lapin_ombres_c-hd-anim.donnees.js'
S = 64 / 48

RAMPES = {
    'blanc': ['#4c4f78', '#6d73a0', '#9198c0', '#b7bdda', '#d8dcef', '#f0f2fa', '#ffffff'],
    'beige': ['#7c4a5c', '#a87080', '#cc979a', '#e6bcb2', '#f6d9cc', '#fff0e6'],
    'globe': ['#7c84a8', '#b4bad4', '#e2e5f0', '#ffffff'],
    'iris': ['#0c1634', '#1a3070', '#2a4ca8', '#3c6cd8', '#9cc0ff'],
    'pupille': ['#08060e', '#141020'],
    'veine': ['#e88a9a', '#f4b4bc'],
    'bouche': ['#1e0610', '#40101a', '#6a1c2c'],
    'langue': ['#9a3450', '#cc5670', '#f07a8e', '#ffb4c0'],
    'dent': ['#6a6050', '#c0b8a4', '#e8e2d2', '#fffdf4'],
}
FAM, RAMPES_DE = {}, {}
for nom, base, sep in (('corps', 'blanc', True), ('tete', 'blanc', True), ('oreilleA', 'blanc', True),
                       ('oreilleB', 'blanc', True), ('brasA', 'blanc', True), ('brasB', 'blanc', True),
                       ('piedA', 'blanc', True), ('piedB', 'blanc', True), ('paupiere', 'blanc', True),
                       ('poil', 'blanc', False), ('tache', 'beige', False), ('creux', 'beige', False),
                       ('museau', 'beige', True), ('oeilA', 'globe', True), ('oeilB', 'globe', True),
                       ('iris', 'iris', False), ('pupille', 'pupille', False), ('veine', 'veine', False),
                       ('bouche', 'bouche', False), ('langue', 'langue', False), ('dents', 'dent', True)):
    FAM[nom] = (RAMPES[base], 'tete' if nom == 'poil' else nom, sep)
    RAMPES_DE[nom] = base
KIT = OO.Kit(S, FAM)
MAT, c = KIT.MAT, KIT.c


def peint(nom, lum, **k):
    """Un lapin BLANC : la lumière est relevée (l'ombre reste froide mais le
    blanc domine), et la trame ne tient qu'une bande étroite."""
    k.setdefault('trame', 5.0)
    hausse = .2 if RAMPES_DE[nom] in ('blanc', 'beige') else 0
    return KIT.peint(nom, lambda u, v: lum(u, v) + hausse, **k)


def blanc(nom, lum, **k):
    return peint(nom, lum, **k)


def feuille(D, base, bout, large, mb, cote):
    """Une grande oreille : une feuille éclairée en volume (cylindre le long
    de son axe), l'intérieur beige qui s'assombrit vers la base, une nervure."""
    (bx, by), (tx, ty) = base, bout
    L = math.hypot(tx - bx, ty - by); a = math.degrees(math.atan2(ty - by, tx - bx))
    cx, cy = (bx + tx) / 2, (by + ty) / 2
    P = ovale(cx, cy, L / 2, large / 2, a)
    D.poly(P, peint(mb, plus(cylindre(base, bout, large / 2, .18, .78, .3, 8), lin(0, -.01, cote, cx, cy))))
    Pi = ovale(cx + (tx - bx) * .06, cy + (ty - by) * .06, L / 2 * .74, large / 2 * .58, a)
    D.poly(Pi, peint('creux', plus(cylindre(base, bout, large * .3, .3, .5), lin((tx - bx) / L * .03, (ty - by) / L * .03,
                                                                                  -.05, cx, cy))))


def oeil(D, cx, cy, r, regard, mo, lourde=.36):
    """Un globe qui sort de la tête : blanc éclairé, reflet, petites veines,
    l'iris en dégradé, la pupille, l'éclat ; la lourde paupière jette son ombre."""
    D.poly(ellipse_pts(cx, cy, r, r), peint(mo, sphere(cx - .2, cy - .2, r, r, .3, .7, .4, 10)))
    for a in (200, 330):
        t = math.radians(a)
        D.trait([(cx + r * .9 * math.cos(t), cy + r * .9 * math.sin(t)),
                 (cx + r * .55 * math.cos(t + .3), cy + r * .55 * math.sin(t + .3))], .35, c('veine', 0))
    ix, iy = cx + regard[0] * r * .4, cy + regard[1] * r * .3
    D.poly(ellipse_pts(ix, iy, r * .5, r * .55), peint('iris', lin(0, .25, .2, ix, iy - r * .5)))
    D.poly(ellipse_pts(ix, iy, r * .22, r * .24), c('pupille', 0))
    D.rect(ix - r * .3, iy - r * .35, ix - r * .1, iy - r * .15, c(mo, 3))
    ligne = cy - r + 2 * r * lourde
    haut = [p for p in ellipse_pts(cx, cy, r + .3, r + .3, 40) if p[1] <= ligne]
    Pp = haut + [(cx + r + .3, ligne + .2), (cx - r - .3, ligne - .1)]
    D.poly(Pp, peint('paupiere', plus(sphere(cx - .6, cy - r * .6, r + .3, r * .8, .2, .8), relief(Pp, .5, 0, .2))))
    # l'ombre de la paupière sur le globe
    D.trait([(cx - r * .8, ligne + .45), (cx + r * .8, ligne + .55)], .5, c(mo, 1))


def bouche_calme(D, cx, cy, l):
    D.trait([(cx - l / 2, cy - .1), (cx, cy + .35), (cx + l / 2, cy - .2)], .7, c('bouche', 1))
    for x0 in (cx - 1.0, cx + .1):
        P = [(x0, cy + .3), (x0 + .95, cy + .3), (x0 + .95, cy + 1.5), (x0, cy + 1.5)]
        D.poly(P, peint('dents', relief(P, .5, .6, .4)))


def bouche_cri(D, cx, haut, l, h):
    P = [(cx - l / 2, haut), (cx + l / 2, haut - .3), (cx + l * .44, haut + h * .55), (cx + l * .2, haut + h),
         (cx - l * .22, haut + h), (cx - l * .46, haut + h * .55)]
    D.poly(P, peint('bouche', lin(0, .08, 0, cx, haut)))
    D.poly(ellipse_pts(cx, haut + h * .8, l * .3, h * .2), peint('langue', sphere(cx - .5, haut + h * .75, l * .3, h * .2, .3, .7)))
    for x0, x1, y1 in ((cx - 2.4, cx - .2, haut + 3.0), (cx + .3, cx + 2.5, haut + 2.9)):
        P = [(x0, haut + .1), (x1, haut), (x1, y1), (x0, y1)]
        D.poly(P, peint('dents', relief(P, .7, .6, .4)))


def touffes(D):
    """Le poil du crâne : deux épis courts DANS la tête (une mèche claire, son
    ombre dessous), pas de pointes qui dépassent (elles devenaient des traits)."""
    for (x, y) in ((22.0, 20.2), (25.6, 19.6)):
        D.trait([(x - 1.2, y + 1.0), (x, y), (x + 1.4, y + .4)], .6, c('tete', 6))
        D.trait([(x - 1.0, y + 1.8), (x + .2, y + 1.0), (x + 1.4, y + 1.2)], .5, c('tete', 3))


def poing(D, x, y, nom):
    D.poly(ellipse_pts(x, y, 2.2, 2.0), peint(nom, sphere(x - .4, y - .4, 2.2, 2.0, .3, .74, .2)))
    for k in (-.6, .3):
        D.trait([(x + k, y - 1.2), (x + k + .2, y + .2)], .4, c(nom, 3))


def pied(D, x, y, rx, ry, nom):
    D.poly(ellipse_pts(x, y, rx, ry), peint(nom, sphere(x - .6, y - .8, rx, ry * 1.4, .26, .7)))
    for k in (.35, .7):
        D.trait([(x + rx * k, y - ry * .3), (x + rx * k + .2, y + ry * .6)], .4, c(nom, 3))


def dessin_c(nom='debout', bras_visibles=True):
    P = HL.POSES[nom]
    D = Dessin(MAT)

    def bras(cote, m):
        pts = [HL.EPAULE[cote]] + P['bras' + cote]
        if not bras_visibles: return
        (ex, ey), (cx_, cy_), (mx, my) = pts
        for a, b in (((ex, ey), (cx_, cy_)), ((cx_, cy_), (mx, my))):
            Pm = fuseau([(a[0], a[1], 3.8), (b[0], b[1], 3.4)])
            D.poly(Pm, peint(m, plus(cylindre(a, b, 1.9, .3, .72), lin(0, -.006, 0, ex, ey))))
        a = direction(pts[-2], pts[-1])
        poing(D, mx + math.cos(a) * .4, my + math.sin(a) * .4, m)

    D.calque('Oreille lointaine', 'Oreille lointaine')
    feuille(D, (29.2, 21.0), (34.6, 4.6), 6.0, 'oreilleB', -.06)
    D.calque('Oreille proche', 'Oreille proche')
    feuille(D, (21.4, 21.4), (15.0, 3.6), 6.8, 'oreilleA', .02)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    pied(D, 30.4, 58.2, 3.2, 1.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    pied(D, 22.0, 58.4, 3.5, 1.9, 'piedA')
    D.calque('Corps', 'Corps')

    def lum_corps(u, v):
        I = sphere(23.6, 44.0, 11.4, 12.4, .3, .74, .12, 16)(u, v)
        I -= .3 * math.exp(-((v - 37.6) / 1.8) ** 2) * (abs(u - 26) < 9)      # l'ombre de la tête sur le cou
        I -= .18 * math.exp(-((u - 17.4) / 1.4) ** 2) * (42 < v < 50)        # l'ombre du bras proche
        return I
    D.poly(ellipse_pts(25.6, 47.2, 10.2, 10.2), peint('corps', lum_corps))
    D.poly([(18.8, 33.0), (32.4, 33.0), (31.8, 37.2), (35.2, 42.4), (16.0, 42.4), (19.4, 37.2)], peint('corps', lum_corps))
    D.poly(ellipse_pts(27.2, 49.4, 4.8, 5.6), peint('tache', plus(lum_corps, d=-.02)))
    D.calque('Bras lointain', 'Bras lointain')
    bras('B', 'brasB')
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.6, 27.6, 8.4, 9.2), peint('tete', sphere(23.4, 25.2, 9.6, 10.4, .3, .74, .14, 16)))
    touffes(D)
    oeil(D, 31.6, 24.6, 2.5, (-.6, .2), 'oeilB')
    oeil(D, 18.4, 25.0, 3.0, (.7, .3), 'oeilA')
    Mz = ovale(27.0, 31.6, 4.7, 3.9, -4)
    D.poly(Mz, peint('museau', plus(sphere(26.2, 30.6, 4.9, 4.2, .26, .74, .15), relief(Mz, .6, 0, .15))))
    if P['visage'] == 'calme':
        bouche_calme(D, 27.2, 32.2, 4.4)
    else:
        bouche_cri(D, 27.2, 30.2, 10.4, 8.6)
    D.calque('Bras proche', 'Bras proche')
    bras('A', 'brasA')
    return D


def rendu(nom='debout'):
    return rendre(dessin_c(nom), HL.PARTIES)


def sans_bras(nom='debout'):
    return rendre(dessin_c(nom, False), [p for p in HL.PARTIES if not p.startswith('Bras')])


_D = {}


def dessin():
    if not _D:
        d = O.calques_de(rendu('debout'))
        d['pal'], vis = O.visage_de(d, rendu('cri'))
        _D.update(d, visage=vis)
    return {k: v for k, v in _D.items() if k != 'visage'}


VISAGES = {'cri': (dessin(), _D['visage'])[1]}
_OUTS = {m['out'].lower() for m in MAT.values() if m.get('separe', True)}
CONTOURS = {l for l, h in dessin()['pal'].items() if h.lower() in _OUTS}


def completer(pieces, devant):
    O.peindre_sous_les_bras(pieces, devant, dessin(), sans_bras('debout'))
