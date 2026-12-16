# -*- coding: utf-8 -*-
# LE LAPIN CRÉTIN en 64x80 (16/12/2026) — les méchants du chapitre 3 du mode
# histoire, jouables plus tard en versus. De trois quarts, tourné vers la
# droite comme tout le roster. Refait le même jour sur SES deux images de
# référence (les Lapins Crétins d'Ubisoft) :
#   - une silhouette en QUILLE : le haut arrondi, un léger rétrécissement au
#     « cou » sans vraie séparation, le corps plus large en bas (au moins la
#     moitié de la hauteur) ; tout blanc lisse, ombres gris-bleu douces,
#     contour gris-mauve « façon Jingle » (jamais noir) ;
#   - deux grandes OREILLES larges en feuille, dressées en V, l'intérieur
#     beige-rose ;
#   - les YEUX : deux globes ronds posés sur les CÔTÉS de la tête, presque sur
#     les bords, l'iris bleu, de lourdes paupières : le regard un peu bête ;
#   - le MUSEAU ovale beige-rose au milieu du visage, une petite bouche fine
#     et deux petites dents (au calme) ; en action, la grande bouche ouverte
#     vers le bas, BWAAAH, deux grosses dents carrées et la langue rose ;
#   - la grande TACHE ovale beige-rose sur le ventre ;
#   - des bras courts, boudinés, les poings sur les hanches ; de petits pieds
#     ronds.
# Trois poses du même design :
#   A · debout : les poings sur les hanches, le museau calme (celle qu'anime
#       hd_anim_lapin.py) ;
#   B · cri : la même, la bouche grande ouverte (son visage d'action, que la
#       fiche d'animation pose sur la tête) ;
#   C · panique : les bras en l'air, BWAAAH.
import math
from hd_formes import Dessin, ton, ellipse_pts, membre, direction, rendre

BLANC = ('#ffffff', '#f3f5fa', '#d8dceb', '#b2b8cf', '#6a6283')
BEIGE = ('#fcebe2', '#f0d2c4', '#ddb4a6', '#c09486', '#6c5058')
BLEU = ('#9cc0ff', '#3c6cd8', '#2a4ca8', '#1a3070', '#0c1634')
OEIL = ('#ffffff', '#ffffff', '#eceef6', '#c8ccdc', '#6a6283')


def materiaux(**plus):
    M = {
        'oreilleB': ton(*BLANC, seuils=(.26, .6, .86), groupe='oreilleB'),
        'creuxB':   ton(*BEIGE, seuils=(.3, .66, .9), groupe='oreilleB'),
        'oreilleA': ton(*BLANC, seuils=(.26, .6, .86), groupe='oreilleA'),
        'creuxA':   ton(*BEIGE, seuils=(.3, .66, .9), groupe='oreilleA'),
        'brasB':    ton(*BLANC, groupe='brasB'),
        'piedB':    ton(*BLANC, seuils=(.3, .62, .86), groupe='piedB'),
        'piedA':    ton(*BLANC, seuils=(.3, .62, .86), groupe='piedA'),
        # la tête et le corps : UNE seule matière, un seul bloc modelé d'un coup
        'corps':    ton(*BLANC, seuils=(.3, .64, .88), groupe='corps'),
        'tache':    ton(*BEIGE, seuils=(.3, .66, .9), separe=False),
        'oeilB':    ton(*OEIL, seuils=(.4, .74, .92), groupe='oeilB'),
        'oeilA':    ton(*OEIL, seuils=(.4, .74, .92), groupe='oeilA'),
        'iris':     ton(*BLEU, seuils=(.3, .62, .9), separe=False),
        'pupille':  ton('#ffffff', '#141020', '#141020', '#141020', '#141020', separe=False),
        'paupiere': ton(*BLANC, seuils=(.3, .62, .9), groupe='paupiere'),
        'museau':   ton(*BEIGE, seuils=(.3, .66, .9), groupe='museau'),
        'bouche':   ton('#8a2a36', '#561622', '#40101a', '#2c0a12', '#1e0610', separe=False),
        'langue':   ton('#ffb4c0', '#f07a8e', '#cc5670', '#9a3450', '#4a1022', separe=False),
        'dents':    ton('#ffffff', '#fffdf4', '#e8e2d2', '#c0b8a4', '#6a6050', seuils=(.5, .8, .95), groupe='dents'),
        'brasA':    ton(*BLANC, groupe='brasA'),
    }
    M.update(plus)
    return M


MAT = materiaux()


def ovale(cx, cy, rx, ry, ang, n=28):
    """Une ellipse tournée de ang degrés."""
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    return [(cx + x * c - y * s, cy + x * s + y * c) for x, y in ellipse_pts(0, 0, rx, ry, n)]


def feuille(D, base, bout, large, mb, mc):
    """Une grande oreille en feuille, de sa base à son bout, l'intérieur creusé."""
    (bx, by), (tx, ty) = base, bout
    L = math.hypot(tx - bx, ty - by); a = math.degrees(math.atan2(ty - by, tx - bx))
    cx, cy = (bx + tx) / 2, (by + ty) / 2
    D.poly(ovale(cx, cy, L / 2, large / 2, a), mb)
    k = .58
    D.poly(ovale(cx + (tx - bx) * .06, cy + (ty - by) * .06, L / 2 * .74, large / 2 * k, a), mc)


def oeil(D, cx, cy, r, regard, mo, lourde=.36):
    """Un globe rond, l'iris bleu, la pupille, et la lourde paupière par-dessus."""
    D.poly(ellipse_pts(cx, cy, r, r), mo)
    ix, iy = cx + regard[0] * r * .4, cy + regard[1] * r * .3
    D.poly(ellipse_pts(ix, iy, r * .5, r * .55), 'iris')
    D.poly(ellipse_pts(ix, iy, r * .22, r * .24), 'pupille')
    D.poly(ellipse_pts(ix - r * .16, iy - r * .2, r * .1, r * .1), 'pupille:hi')
    # la paupière : le haut du globe, sous une ligne à peine tombante
    ligne = cy - r + 2 * r * lourde
    haut = [p for p in ellipse_pts(cx, cy, r + .25, r + .25, 40) if p[1] <= ligne]
    D.poly(haut + [(cx + r + .25, ligne + .2), (cx - r - .25, ligne - .1)], 'paupiere')


def bouche_calme(D, cx, cy, l):
    """La petite bouche fine sur le museau, deux petites dents dessous."""
    D.trait([(cx - l / 2, cy - .1), (cx, cy + .35), (cx + l / 2, cy - .2)], .7, 'bouche')
    D.rect(cx - .9, cy + .4, cx - .05, cy + 1.3, 'dents')
    D.rect(cx + .15, cy + .35, cx + 1.0, cy + 1.25, 'dents')


def bouche_cri(D, cx, haut, l, h):
    """La grande bouche ouverte vers le bas, BWAAAH : deux grosses dents carrées, la langue."""
    D.poly([(cx - l / 2, haut), (cx + l / 2, haut - .3), (cx + l * .44, haut + h * .55), (cx + l * .2, haut + h),
            (cx - l * .22, haut + h), (cx - l * .46, haut + h * .55)], 'bouche')
    D.poly(ellipse_pts(cx, haut + h * .8, l * .3, h * .2), 'langue')
    D.rect(cx - 2.3, haut + .1, cx - .2, haut + 2.9, 'dents')
    D.rect(cx + .3, haut, cx + 2.4, haut + 2.8, 'dents')


# A = proche (à gauche de l'image), B = lointain (à droite), comme le roster
EPAULE = {'A': (17.8, 40.4), 'B': (33.2, 40.0)}
# coude, main : les poings sur les hanches
POSES = {
    'debout': dict(brasA=[(14.2, 44.4), (16.8, 47.8)], brasB=[(36.6, 44.0), (34.6, 47.6)], visage='calme'),
    'cri':    dict(brasA=[(14.2, 44.4), (16.8, 47.8)], brasB=[(36.6, 44.0), (34.6, 47.6)], visage='cri'),
    'panique': dict(brasA=[(14.4, 36.2), (13.0, 32.0)], brasB=[(36.6, 36.0), (38.0, 31.8)], visage='cri'),
}


def dessin(nom='debout', bras_visibles=True):
    """bras_visibles=False : le corps entier, sans les bras (ce qu'ils cachent,
    pour que la fiche d'animation le peigne dessous)."""
    P = POSES[nom]
    D = Dessin(MAT)

    def bras(cote, m):
        pts = [EPAULE[cote]] + P['bras' + cote]
        if not bras_visibles: return
        x, y = membre(D, pts, (3.8, 3.4), m)                      # court et boudiné
        a = direction(pts[-2], pts[-1])
        D.poly(ellipse_pts(x + math.cos(a) * .4, y + math.sin(a) * .4, 2.2, 2.0), m)   # le poing rond, sans doigts

    # ---- derrière : les oreilles, le bras et le pied lointains
    D.calque('Oreille lointaine', 'Oreille lointaine')
    feuille(D, (29.2, 21.0), (34.6, 4.6), 6.0, 'oreilleB', 'creuxB')
    D.calque('Oreille proche', 'Oreille proche')
    feuille(D, (21.4, 21.4), (15.0, 3.6), 6.8, 'oreilleA', 'creuxA')
    D.calque('Jambe lointaine', 'Jambe lointaine')
    D.poly(ellipse_pts(30.4, 58.2, 3.2, 1.8), 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    D.poly(ellipse_pts(22.0, 58.4, 3.5, 1.9), 'piedA')
    # ---- le corps, large en bas, et la tache du ventre
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.6, 47.2, 10.2, 10.2), 'corps')
    D.poly([(18.8, 33.0), (32.4, 33.0), (31.8, 37.2), (35.2, 42.4), (16.0, 42.4), (19.4, 37.2)], 'corps')   # le « cou », à peine serré
    D.poly(ellipse_pts(27.2, 49.4, 4.8, 5.6), 'tache')
    # le bras lointain passe devant le flanc : levé, il garde toute sa forme
    D.calque('Bras lointain', 'Bras lointain')
    bras('B', 'brasB')
    # ---- la tête, le haut arrondi de la quille
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.6, 27.6, 8.4, 9.2), 'corps')
    # les yeux sur les côtés, presque sur les bords
    oeil(D, 31.6, 24.6, 2.5, (-.6, .2), 'oeilB')
    oeil(D, 18.4, 25.0, 3.0, (.7, .3), 'oeilA')
    # le museau au milieu du visage
    D.poly(ovale(27.0, 31.6, 4.7, 3.9, -4), 'museau')
    if P['visage'] == 'calme':
        bouche_calme(D, 27.2, 32.2, 4.4)
    else:
        bouche_cri(D, 27.2, 30.2, 10.4, 8.6)
    # ---- le bras proche, devant
    D.calque('Bras proche', 'Bras proche')
    bras('A', 'brasA')
    return D


# une partie par pièce du squelette (hd_anim_lapin.py les découpe telles quelles)
PARTIES = ['Oreille lointaine', 'Oreille proche', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']


def rendu(nom='debout'):
    return rendre(dessin(nom), PARTIES)


def sans_bras(nom='debout'):
    return rendre(dessin(nom, False), [p for p in PARTIES if not p.startswith('Bras')])


def tous():
    return {'lapin:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
