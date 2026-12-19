# -*- coding: utf-8 -*-
# TEST D'OMBRES (19/12/2026) · LE CAPITAINE (forme normale), version C
# « améliorée » : le même perso, la même silhouette en colonne et les mêmes
# repères (bras, jambes, tête : les animations de hd_anim_dark_ganondara_h.py
# servent telles quelles), redessiné en formes au niveau de sa forme ultime :
#   - ombres en rampes à glissement de teinte, tramage en bande étroite,
#     métal à bande de reflet, ombre portée, lumière en haut à gauche ;
#   - armure à plaques (épaulières en lames, pectoraux, ventrière), tassettes
#     rouges à liseré d'or et rivets, cuissardes de pirate à revers d'or ;
#   - visage de bête comme l'ultime (front lourd, gros nez, défenses), barbe
#     à mèches, crinière à pointes éclairées une à une ;
#   - LE CHAPEAU enfoncé jusqu'aux sourcils, penché vers l'avant (mal posé
#     avant) ; le crochet finit en pic ; le sabre a sa poignée cannelée.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math
from hd_anim_dark_ganondara_h import *     # pièces, poses, animations : les siennes
import hd_anim_dark_ganondara_h as H
import hd_bestiaire as B
import hd_ombres_outils as OO
from hd_ombres_outils import (sphere, cylindre, metal, relief, reflet, plus, lin, lame_pts, ovale, fuseau,
                              L2)
from hd_formes import Dessin, rendre, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'dark_ganondara_h_ombres_c:96x120:normale'
NOM_JS, SORTIE = 'DARK_GANONDARA_H_OMBRES_C_HD', 'dark_ganondara_h_ombres_c-hd-anim.donnees.js'
S = 2.0

RAMPES = {
    'arm': ['#07060c', '#110f1a', '#1c1a28', '#2a2838', '#3c3a4e', '#565470', '#8a88a6'],
    'tissu': ['#06050a', '#110d19', '#1e182a', '#2e263e', '#443a5c'],
    'violet': ['#1a0630', '#38105e', '#5a1e90', '#8238c2', '#ac66e2', '#d8a8ff'],
    'crin': ['#07080f', '#121627', '#202842', '#334064', '#4c5c88', '#7286b0'],
    'vert': ['#16281e', '#2a4630', '#426442', '#5e8450', '#84a466', '#b6cc8c'],
    'rouge': ['#1a0308', '#3c0810', '#681220', '#96242a', '#c4463a', '#e47a5c'],
    'acier': ['#1a1c26', '#3a3e4e', '#666c80', '#9ca2b6', '#d4d8e4', '#ffffff'],
    'or': ['#3a2004', '#7a4c0a', '#c08a20', '#f0c850', '#fff0a0'],
    'sabre': ['#841a26', '#e8202e', '#ff6070', '#ffffff'],
    'ivoire': ['#4a3e2c', '#8a7c60', '#c4b896', '#f4ecd4'],
    'roux': ['#4a1406', '#a8360e', '#ff7a2e', '#ffc070'],
    'oeil': ['#3a0006', '#a00c18', '#ff3a3a', '#ffd0c0'],
    'gueule': ['#120204', '#2c060a', '#4e0e14'],
}
FAM = {}
for nom, base, sep in (('arm', 'arm', True), ('jl', 'arm', True), ('jp', 'arm', True), ('bl', 'arm', True),
                       ('bp', 'arm', True), ('chap', 'arm', True), ('epp', 'arm', True), ('epl', 'arm', True),
                       ('cape', 'tissu', True), ('violet', 'violet', True), ('plume', 'violet', True),
                       ('doub', 'violet', True), ('plas', 'violet', True), ('gant', 'violet', True),
                       ('chev', 'crin', True), ('barbe', 'crin', True), ('vert', 'vert', True), ('nez', 'vert', True),
                       ('crane', 'vert', True), ('rouge', 'rouge', True), ('acier', 'acier', True),
                       ('or', 'or', False), ('sabre', 'sabre', False), ('ivoire', 'ivoire', True),
                       ('roux', 'roux', False), ('oeil', 'oeil', False), ('gueule', 'gueule', False)):
    FAM[nom] = (RAMPES[base], nom, sep)
KIT = OO.Kit(S, FAM)
MAT, peint, c = KIT.MAT, KIT.peint, KIT.c
N = KIT.N


def rivet(D, x, y, nom='or'):
    D.rect(x - .5, y - .5, x + .5, y + .5, c(nom, 2))
    D.rect(x - .5, y - .5, x, y, c(nom, -1))


def plaque(D, P, nom, base=.42, pente=(-.03, -.05), larg=.8, amp=.5, bande=.35, ang=-38):
    x0 = sum(p[0] for p in P) / len(P); y0 = sum(p[1] for p in P) / len(P)
    D.poly(P, peint(nom, plus(lin(pente[0], pente[1], base, x0, y0), relief(P, larg, 0, amp),
                              reflet(ang, -.4, .7, bande, x0, y0))))


# ---------------------------------------------------------------------------
# LES PIÈCES DU DESSIN
# ---------------------------------------------------------------------------
def cape(D):
    P = [(14.6, 19.6), (36.4, 19.4), (38.6, 30.0), (39.6, 46.0), (40.4, 59.4), (35.0, 58.6), (29.6, 59.6),
         (24.4, 58.6), (19.2, 59.6), (14.2, 58.8), (11.8, 59.4), (12.4, 46.0), (13.2, 30.0)]

    def lum(u, v):
        t = (v - 19) / 41
        pl = math.sin((u - 26) / (1.0 + 1.6 * t) * 1.3)          # les plis qui s'ouvrent vers le bas
        return cylindre((26, 19), (26, 60), 14.5, .1, .62)(u, v) + .16 * pl * t - .1 * t
    D.poly(P, peint('cape', lum))
    # la doublure violette au bord droit, qui se retourne
    Dd = [(36.6, 30.0), (38.6, 30.0), (39.6, 46.0), (40.4, 59.4), (37.8, 58.8), (37.4, 46.0)]
    D.poly(Dd, peint('doub', plus(lin(-.01, -.006, .42, 38, 44), relief(Dd, .6, 0, .3)), hi=5))
    # (le col dressé de la cape, doublé de violet, est retiré : seul son côté
    # droit dépassait, une baguette violette à côté du visage qu'on ne lisait pas)


# LA CRINIÈRE (refaite) : peu de GROSSES mèches qui se chevauchent, chacune
# éclairée sur son bord haut, sombre sur son bord bas (c'est ce qui sépare
# les mèches), un reflet bleu en bande près de la racine (le lustre des
# cheveux), et la pointe qui s'assombrit. Échine : (x, y, largeur).
# LA CRINIÈRE v5 (d'après le dessin de l'utilisateur) : une LONGUE crinière en
# dents de scie qui TOMBE derrière lui, façon Madara. Elle sort de sous le bord
# arrière du chapeau (rien au-dessus), descend le long du dos jusqu'à la taille,
# six pointes vers l'arrière. Six mèches qui se chevauchent (la plus haute
# devant), une par pointe ; échine : (x, y, largeur).
MECHES = [
    [(18.6, 33.6, 6.0), (14.6, 38.0, 4.6), (11.0, 42.2, .3)],
    [(19.0, 28.6, 6.6), (13.0, 32.8, 5.0), (7.6, 36.8, .3)],
    [(19.4, 23.4, 6.8), (12.4, 27.6, 5.2), (6.4, 31.4, .3)],
    [(19.6, 18.2, 6.8), (12.4, 22.0, 5.2), (6.2, 25.8, .3)],
    [(20.0, 13.4, 6.4), (13.2, 16.6, 5.0), (7.0, 20.0, .3)],
    [(20.8, 10.2, 5.2), (14.6, 11.6, 4.2), (9.0, 14.4, .3)],
]
# la masse : la silhouette en dents de scie, qui bouche tout entre les mèches
# et passe sous la tête (pas de fente entre la crinière et le visage)
CRIN = [(23.4, 8.6), (18.6, 9.2), (15.6, 9.8),
        (9.0, 14.4), (14.2, 15.6), (7.0, 20.0), (13.4, 21.0), (6.2, 25.8), (12.8, 26.6),
        (6.4, 31.4), (12.8, 32.2), (7.6, 36.8), (13.6, 37.6), (11.0, 42.2),
        (16.8, 39.0), (19.6, 30.0), (22.8, 22.0), (23.6, 11.0)]


def _meche(sp, vers_lumiere=False):
    """La lumière d'une mèche courbe : position le long (t) et en travers (s,
    -1 = bord haut, côté lumière) prises sur l'échine la plus proche."""
    segs, tot = [], 0.0
    for (x1, y1, w1), (x2, y2, w2) in zip(sp, sp[1:]):
        m = math.hypot(x2 - x1, y2 - y1); segs.append((x1, y1, x2 - x1, y2 - y1, m, w1, w2, tot)); tot += m

    def f(u, v):
        best = None
        for x1, y1, dx, dy, m, w1, w2, t0 in segs:
            k = max(0.0, min(1.0, ((u - x1) * dx + (v - y1) * dy) / (m * m)))
            px, py = x1 + k * dx, y1 + k * dy
            d = math.hypot(u - px, v - py)
            if best is None or d < best[0]:
                nx, ny = dy / m, -dx / m                                   # normale « en haut »
                if (nx * L2[0] + ny * L2[1] < 0) if vers_lumiere else ny > 0: nx, ny = -nx, -ny
                cote = (u - px) * nx + (v - py) * ny
                w = max(.5, (w1 + (w2 - w1) * k) / 2)
                best = (d, (t0 + k * m) / tot, max(-1, min(1, -cote / w)))
        _, t, s = best
        I = .44 - .34 * s                                                  # haut clair, bas sombre
        I -= .5 * max(0, s - .55) ** 1.5 * 2                               # le creux sous la mèche
        I += .3 * math.exp(-((t - .3) / .14) ** 2) * math.exp(-((s + .35) / .4) ** 2)   # le lustre
        I -= .28 * max(0, t - .65)                                         # la pointe s'éteint
        I -= .18 * max(0, .12 - t) / .12                                   # la racine sous le chapeau
        return I
    return f


def cheveux(D):
    """La crinière hérissée (Madara) : de grosses mèches lisibles, du bleu nuit
    au bleu acier, qui se chevauchent de bas en haut."""
    D.poly(CRIN, peint('chev', plus(relief(CRIN, 1.2, .2, .3), lin(.01, .004, 0, 16, 26)), hi=3))
    for sp in MECHES:
        P = fuseau(sp, False)
        D.poly(P, peint('chev', _meche(sp), trame=2.5))
        # une fente sombre vers la pointe : la mèche se fend en deux
        (x0, y0, _), (x1, y1, _), (x2, y2, _) = sp
        D.trait([((x0 + x1) / 2 + .4, (y0 + y1) / 2 + .5), (x1 + .3, y1 + .6), ((x1 + x2) / 2 + .6, (y1 + y2) / 2 + .2)],
                .45, c('chev', 1))


def plume(D):
    pts = [(23.6, 4.6, 1.6), (19.4, 1.8, 3.4), (14.2, 1.4, 3.8), (9.8, 3.4, 3.0), (7.0, 7.0, 1.0)]
    P = fuseau(pts, False)
    D.poly(P, peint('plume', plus(relief(P, 1.4, .5, .4), lin(.012, -.01, 0, 15, 3)), lo=1))
    D.trait([(23.0, 4.4), (19.0, 2.0), (14.0, 1.8), (9.8, 3.8)], .5, c('plume', 5))
    for i in range(4):
        x = 20.4 - 3.0 * i
        D.trait([(x, 2.8 + .5 * (i > 2)), (x - 1.2, 4.2 + .6 * (i > 2))], .45, c('plume', 3))


def sabre(D, garde, lame, ep=1.8):
    D.trait(lame, ep, c('sabre', 1))
    D.trait(lame, ep * .62, c('sabre', 2))
    D.trait(lame, ep * .34, c('sabre', 3))
    (x0, y0), (x1, y1) = garde
    m = math.hypot(x1 - x0, y1 - y0) or 1
    nx, ny = -(y1 - y0) / m, (x1 - x0) / m
    w = .9
    P = [(x0 + nx * w, y0 + ny * w), (x1 + nx * w, y1 + ny * w), (x1 - nx * w, y1 - ny * w), (x0 - nx * w, y0 - ny * w)]
    D.poly(P, peint('acier', relief(P, 1.2, .45, .55, .3)))
    for t in (.3, .55):
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        D.trait([(x - nx * w, y - ny * w), (x + nx * w, y + ny * w)], .5, c('acier', 1))
    D.trait([(x1 - nx * 1.3, y1 - ny * 1.3), (x1 + nx * 1.3, y1 + ny * 1.3)], .8, c('acier', 4))


def bras_metal(D, pts, nom, ws, k=1.0):
    (ex, ey), (cx_, cy_), (mx, my) = pts
    for a, b, w0, w1 in (((ex, ey), (cx_, cy_), ws[0], ws[1]), ((cx_, cy_), (mx, my), ws[1], ws[1] * .94)):
        P = fuseau([(a[0], a[1], w0), (b[0], b[1], w1)])
        D.poly(P, peint(nom, plus(metal(a, b, w0 / 2, .08, .48, .42, .26, .2), k=k)))
    # le coude : une cubitière à pointe
    D.poly(ovale(cx_, cy_, 1.6, 1.4), peint(nom, sphere(cx_ - .2, cy_ - .2, 1.6, 1.4, .1, .7, .5, 8)))


def jambe(D, pts, nom, ws, x_botte):
    (hx, hy), (gx, gy), (cx_, cy_) = pts
    for a, b, w0, w1 in (((hx, hy), (gx, gy), ws[0], ws[1]), ((gx, gy), (cx_, cy_), ws[1], ws[1] * .9)):
        P = fuseau([(a[0], a[1], w0), (b[0], b[1], w1)])
        D.poly(P, peint(nom, metal(a, b, w0 / 2, .08, .45, .38, .26, .2)))
    # la genouillère et son liseré d'or
    D.poly(ovale(gx, gy, 2.2, 1.8), peint(nom, sphere(gx - .3, gy - .3, 2.2, 1.8, .1, .72, .5, 8)))
    D.trait([(gx - 2.0, gy + 1.0), (gx, gy + 1.6), (gx + 2.0, gy + 1.0)], .5, c('or', 2))
    # la cuissarde de pirate : tige, pointe vers l'avant, semelle, revers d'or
    x = x_botte
    Bt = [(x - 3.0, 51.4), (x + 3.0, 51.2), (x + 2.8, 55.6), (x + 5.2, 57.0), (x + 5.8, 59.2), (x - 3.0, 59.4)]
    D.poly(Bt, peint(nom, plus(cylindre((x, 51), (x, 59), 3.2, .08, .6, .5, 8), relief(Bt, .8, 0, .25))))
    D.rect(x - 3.0, 58.6, x + 5.8, 59.6, c(nom, 0))
    D.trait([(x + 1.0, 57.2), (x + 4.8, 57.6)], .5, c(nom, 5))
    Rv = [(x - 3.6, 49.6), (x + 3.6, 49.4), (x + 3.4, 52.0), (x - 3.4, 52.2)]
    D.poly(Rv, peint(nom, plus(lin(-.03, -.12, .5, x, 50.8), relief(Rv, .6, 0, .35)), lo=1))
    D.trait([(x - 3.4, 52.0), (x + 3.2, 51.8)], .55, c('or', 3))


def tassettes(D):
    for x0, x1, pente in ((17.0, 24.8, .2), (28.8, 35.0, -.2)):
        for j in range(3):
            y = 40.6 + 2.2 * j
            P = lame_pts(x0 - .3 * j, x1 + .1 * j, y, 2.6, .4, pente)
            plaque(D, P, 'rouge', .48 - .05 * j, bande=.3)
            D.trait([(p[0], p[1] - .3) for p in P[len(P) // 2:]], .5, c('or', 3))
            for t in (.2, .8):
                p = P[int(t * (len(P) // 2 - 1))]
                rivet(D, p[0], p[1] + 1.0)


def epauliere(D, cx, cy, nom, k=1.0):
    for j in (1, 0):
        P = lame_pts(cx - 3.4 - .4 * j, cx + 3.2 + .3 * j, cy - .4 + 1.8 * j, 2.4, .9, .3)
        plaque(D, P, nom, (.44 - .06 * j) * k, larg=.8, bande=.35 * k)
        D.trait([(p[0], p[1] - .3) for p in P[len(P) // 2:]], .5, c('or', 3 if k == 1 else 2))
    cap = [(cx - 3.0, cy), (cx - 2.0, cy - 2.4), (cx + .2, cy - 3.0), (cx + 2.4, cy - 2.2), (cx + 3.0, cy), (cx, cy + .6)]
    plaque(D, cap, nom, .5 * k, larg=.8, bande=.4 * k)


def corps(D):
    T = [(16.2, 21.2), (35.0, 21.0), (34.4, 31.0), (34.6, 41.2), (17.0, 41.4), (17.2, 31.0)]
    D.poly(T, peint('arm', plus(cylindre((25.6, 20), (25.6, 42), 9.8, .08, .5, .3, 10), lin(0, -.004, 0, 25, 30))))
    # les pectoraux (deux plaques) et la ventrière (trois lames)
    for P in ([(17.6, 22.4), (25.6, 22.6), (25.4, 29.6), (21.0, 30.6), (17.8, 29.2)],
              [(25.8, 22.6), (34.0, 22.2), (33.6, 29.0), (30.4, 30.4), (26.0, 29.6)]):
        plaque(D, P, 'arm', .4, larg=1.0, bande=.4)
    for j in range(3):
        P = lame_pts(17.6, 34.0, 31.0 + 2.4 * j, 2.4, .5, -.2)
        plaque(D, P, 'arm', .36 - .04 * j, larg=.7, bande=.3)
    # le plastron violet : un foulard en V, plis du tissu
    V = [(20.4, 21.8), (32.6, 21.6), (32.0, 30.0), (26.6, 35.6), (21.0, 30.0)]
    D.poly(V, peint('plas', plus(lin(-.02, -.03, .5, 26, 26), relief(V, .8, 0, .35)), hi=5))
    for a, b in (((22.6, 23.0), (25.8, 31.6)), ((29.8, 23.0), (27.2, 31.8)), ((26.2, 23.0), (26.4, 33.2))):
        D.trait([a, b], .5, c('plas', 1))
        D.trait([(a[0] - .6, a[1]), (b[0] - .6, b[1])], .45, c('plas', 5))
    # le ceinturon, sa boucle d'or et sa gemme
    Ce = [(16.8, 38.6), (34.8, 38.4), (34.8, 41.4), (16.8, 41.6)]
    D.poly(Ce, peint('arm', plus(lin(0, -.08, .3, 25, 40), relief(Ce, .5, 0, .3)), hi=5))
    Bo = [(24.0, 38.2), (28.2, 38.2), (28.2, 41.8), (24.0, 41.8)]
    D.poly(Bo, peint('or', relief(Bo, .8, .5, .5, .3)))
    D.rect(25.0, 39.2, 27.2, 40.8, c('arm', 1))
    D.rect(25.6, 39.6, 26.6, 40.4, c('rouge', 5))
    epauliere(D, 33.8, 22.4, 'epl', .82)


def tete(D, rage):
    cx, cy = TETE
    # l'oreille pointue et son anneau d'or
    P = [(cx - 4.6, cy + .6), (cx - 7.0, cy - 2.6), (cx - 6.0, cy + 1.2), (cx - 4.8, cy + 3.0)]
    D.poly(P, peint('crane', relief(P, .8, .4, .45)))
    D.poly(ovale(cx - 5.2, cy + 2.8, .8, .8, 0, 10), c('or', 3))
    # le crâne et la mâchoire carrée
    F = [(cx - 5.8, cy - 4.2), (cx - 1.6, cy - 5.8), (cx + 3.4, cy - 5.4), (cx + 5.6, cy - 3.2), (cx + 6.0, cy + .4),
         (cx + 5.6, cy + 4.6), (cx + 2.6, cy + 7.4), (cx - 2.4, cy + 7.4), (cx - 5.4, cy + 4.4), (cx - 6.0, cy)]
    D.poly(F, peint('vert', plus(sphere(cx - .4, cy - .2, 6.4, 7.0, .08, .78, .2, 10), relief(F, .8, 0, .2))))
    # le front lourd qui avance, et l'ombre qu'il jette sur les yeux
    D.poly([(cx - 4.0, cy - .8), (cx + 5.6, cy - .8), (cx + 5.4, cy + 1.0), (cx - 3.8, cy + .8)],
           peint('vert', lin(-.02, .1, .3, cx, cy - .8), hi=4))
    Br = [(cx - 4.6, cy - 2.6), (cx + .4, cy - 1.6), (cx + 5.8, cy - 2.6), (cx + 6.0, cy - 1.0), (cx + .6, cy - .2),
          (cx - 4.4, cy - 1.0)]
    D.poly(Br, peint('crane', plus(relief(Br, .8, .5, .4), lin(-.015, 0, 0, cx, cy)), lo=1))
    # les yeux de bête
    for x, w in ((cx - 2.4, 2.4), (cx + 2.8, 2.0)):
        if rage:
            D.poly(ovale(x + w / 2, cy + .1, w / 2 + .3, .9), c('oeil', 2))
            D.rect(x + w / 2 - .5, cy - .3, x + w / 2 + .5, cy + .5, c('oeil', 3))
        else:
            D.poly([(x - .2, cy + .9), (x + w * .4, cy - .5), (x + w + .2, cy - .4), (x + w, cy + .9),
                    (x + w * .3, cy + 1.3)], c('or', 3))
            D.rect(x + w * .5 - .5, cy - .5, x + w * .5 + .5, cy + 1.1, c('oeil', 1))
            D.rect(x - .1, cy - .5, x + .5, cy, c('or', 4))
    # les sourcils roux en flammes
    for pts in ([(cx - 4.8, cy - 2.2), (cx - 2.4, cy - 3.2), (cx + .2, cy - 2.2)],
                [(cx + 1.8, cy - 2.2), (cx + 4.2, cy - 3.2), (cx + 6.2, cy - 2.6)]):
        D.trait(pts, .9, c('roux', 2))
        D.trait(pts[:2], .5, c('roux', 3))
    # le gros nez busqué, ses narines
    Nz = [(cx + 2.0, cy + .2), (cx + 5.4, cy + .4), (cx + 8.0, cy + 2.6), (cx + 7.6, cy + 3.8), (cx + 5.0, cy + 4.0),
          (cx + 2.8, cy + 3.2)]
    D.poly(Nz, peint('nez', plus(relief(Nz, 1.0, .5, .45, .25), lin(.0, -.04, 0, cx + 5, cy + 2))))
    D.rect(cx + 6.0, cy + 3.0, cx + 7.0, cy + 3.8, c('vert', 0))
    # la barbe noire à mèches, des tempes à la poitrine, et la moustache
    Bb = [(cx - 5.6, cy + 2.4), (cx - 4.8, cy + 6.2), (cx - 5.8, cy + 10.4), (cx - 3.4, cy + 14.6), (cx + .4, cy + 15.6),
          (cx + 4.0, cy + 14.0), (cx + 6.4, cy + 9.4), (cx + 7.0, cy + 4.8), (cx + 5.0, cy + 5.4), (cx + 3.4, cy + 4.6),
          (cx + .6, cy + 4.8), (cx - 2.2, cy + 4.4), (cx - 4.0, cy + 2.4)]
    D.poly(Bb, peint('barbe', plus(cylindre((cx, cy + 3), (cx + .4, cy + 16), 6.4, .1, .6, .3, 8),
                                   lin(0, -.01, 0, cx, cy + 9))))
    for k in range(5):
        x0 = cx - 4.0 + 2.2 * k
        D.trait([(x0, cy + 7.6), (x0 - .4, cy + 10.8), (x0 + .2, cy + 13.6)], .5, c('barbe', 1))
        D.trait([(x0 - .8, cy + 7.8), (x0 - 1.2, cy + 10.6)], .45, c('barbe', 4 if k < 3 else 3))
    Mo = [(cx - 1.6, cy + 4.6), (cx + 2.2, cy + 4.0), (cx + 6.2, cy + 4.8), (cx + 7.8, cy + 7.0), (cx + 5.4, cy + 6.0),
          (cx + 2.0, cy + 6.0), (cx - .6, cy + 6.4)]
    D.poly(Mo, peint('barbe', relief(Mo, .8, .3, .45), hi=4))
    # la bouche aux dents qui manquent (rage : grande ouverte)
    if rage:
        D.poly([(cx - .8, cy + 6.2), (cx + 5.2, cy + 6.0), (cx + 4.6, cy + 9.4), (cx - .2, cy + 9.6)], c('gueule', 2))
        for x in (cx - .2, cx + 1.4, cx + 3.6):
            D.rect(x, cy + 6.2, x + 1.0, cy + 7.4, c('ivoire', 3))
    else:
        D.poly([(cx - .4, cy + 6.4), (cx + 4.8, cy + 6.2), (cx + 4.6, cy + 7.8), (cx - .2, cy + 8.0)], c('gueule', 1))
        for x in (cx + .2, cx + 1.6, cx + 3.4):
            D.rect(x, cy + 6.4, x + 1.0, cy + 7.4, c('ivoire', 3))
    # les défenses qui sortent de la barbe
    for pts in ([(cx + 4.8, cy + 7.6, 1.2), (cx + 5.6, cy + 6.0, .9), (cx + 5.8, cy + 4.6, .1)],
                [(cx - .8, cy + 7.8, 1.0), (cx - 1.4, cy + 6.4, .7), (cx - 1.4, cy + 5.2, .1)]):
        P = fuseau(pts, False)
        D.poly(P, peint('ivoire', relief(P, .6, .55, .45)))
    meches_devant(D)
    tricorne(D)


# LES MÈCHES DEVANT (façon anime) : elles sortent de SOUS le bord du chapeau
# (leur racine est cachée par lui), pointues, sur le front, entre les yeux, à
# la tempe droite et le long de la joue gauche ; jamais sur les yeux. Même
# rampe et même lustre que la crinière ; elles sont dans la tête : elles la
# suivent dans toutes les poses.
# v4 : deux seulement, courtes, plaquées sous le bord et dans son ombre (tons
# sombres) : le regard rouge reste dégagé ; celle du front s'enroule vers le
# chapeau (courbe inverse), celle de la joue longe le visage.
MECHES_DEVANT = [
    [(21.6, 10.4, 3.2), (20.8, 13.8, 2.2), (21.4, 17.6, .2)],      # le long de la joue, devant l'oreille
    [(24.8, 10.8, 3.4), (24.4, 12.8, 2.0), (23.4, 14.2, .2)],      # le front, pointe repliée vers la tempe
]


def meches_devant(D):
    for sp in MECHES_DEVANT:
        P = fuseau(sp, False)
        D.poly(P, peint('chev', plus(_meche(sp, True), lin(0, .1, -.02, 0, 11)), hi=4, trame=2.5))


PENCHE, CHAP = 7.0, (.9, 1.3)


def tricorne(D):
    """Le tricorne enfoncé jusqu'aux sourcils, penché vers l'avant."""
    a = math.radians(PENCHE)
    ca, sa = math.cos(a), math.sin(a)

    def T(pts):
        return [(27.0 + (x - 27.0) * ca - (y - 7.0) * sa + CHAP[0], 7.0 + (x - 27.0) * sa + (y - 7.0) * ca + CHAP[1])
                for x, y in pts]
    Cl = T([(18.4, 8.8), (19.6, 3.8), (24.0, 1.6), (30.6, 1.8), (34.8, 3.8), (36.4, 8.6)])
    D.poly(Cl, peint('chap', plus(sphere(26.0, 4.4, 9.0, 5.6, .06, .62, .45, 12), relief(Cl, .8, 0, .25))))
    Bd = T([(14.0, 7.2), (16.8, 8.0), (22.0, 8.6), (28.0, 8.8), (34.0, 8.0), (38.6, 5.0), (40.0, 6.2),
            (37.6, 10.0), (31.0, 11.0), (24.0, 11.0), (17.0, 10.0)])
    D.poly(Bd, peint('chap', plus(lin(-.012, -.06, .36, 27, 9), relief(Bd, .7, 0, .35)), hi=6))
    D.trait(T([(14.2, 7.4), (17.0, 8.2), (22.0, 8.8), (28.0, 9.0), (34.0, 8.2), (38.8, 5.2)]), .7, c('or', 3))
    D.trait(T([(14.4, 7.3), (17.0, 8.0), (22.0, 8.6)]), .4, c('or', 4))
    (x, y), = T([(29.2, 4.4)])
    Tr = [(x, y - 2.0), (x + 2.4, y + 2.0), (x - 2.4, y + 2.0)]
    D.poly(Tr, peint('or', relief(Tr, .8, .5, .5, .3)))
    D.poly(ovale(x, y + .9, 1.0, .6, 0, 10), c('violet', 4))
    D.rect(x - .4, y + .6, x + .4, y + 1.3, c('violet', 0))


def bras_proche(D):
    bras_metal(D, BRAS['A'], 'bp', (5.8, 5.2))
    # le poignet violet (la manchette) et son liseré d'or
    Mn = [(13.2, 33.4), (18.8, 33.2), (18.8, 37.0), (13.4, 37.2)]
    D.poly(Mn, peint('gant', plus(cylindre((16, 33), (16, 37.4), 2.8, .1, .65), relief(Mn, .6, 0, .3))))
    D.trait([(13.4, 33.6), (18.6, 33.4)], .6, c('or', 3))
    # le crochet : une lame d'acier qui s'affine en courbe, finie en PIC
    P = fuseau([(16.0, 37.6, 1.8), (16.0, 40.4, 1.5), (16.6, 43.2, 1.3), (18.4, 44.8, 1.1), (20.6, 44.0, .8),
                (21.4, 41.8, .5), (20.8, 39.6, .05)], False)
    D.poly(P, peint('acier', relief(P, .7, .5, .55, .4)))
    D.trait([(16.4, 40.0), (16.8, 42.8), (18.4, 44.2)], .45, c('acier', 5))
    D.rect(16.0, 37.0, 17.0, 38.0, c('or', 4))
    epauliere(D, 17.2, 23.0, 'epp', 1.0)


def formes(nom='normale'):
    rage = POSES[nom]['visage'] == 'rage'
    D = Dessin(MAT)
    D.calque('Cape', 'Cape'); cape(D)
    D.calque('Cheveux', 'Cheveux'); cheveux(D)
    D.calque('Plume', 'Plume'); plume(D)
    D.calque('Bras lointain', 'Bras lointain')
    bras_metal(D, BRAS['B'], 'bl', (5.6, 5.0), .85)
    D.poly(ovale(35.8, 38.0, 2.2, 2.0), peint('bl', sphere(35.4, 37.6, 2.2, 2.0, .1, .7, .4)))
    D.calque('Sabre', 'Sabre')
    sabre(D, SABRE_PTS['garde'], SABRE_PTS['lame'])
    D.poly(ovale(36.2, 38.2, 1.7, 1.3), peint('bl', sphere(35.8, 37.8, 1.7, 1.3, .1, .7, .4)))
    D.calque('Jambe lointaine', 'Jambe lointaine'); jambe(D, JAMBE['B'], 'jl', (5.8, 5.0), 29.8)
    D.calque('Jambe proche', 'Jambe proche'); jambe(D, JAMBE['A'], 'jp', (6.2, 5.4), 20.8)
    D.calque('Basques', 'Basques'); tassettes(D)
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête'); tete(D, rage)
    D.calque('Bras proche', 'Bras proche'); bras_proche(D)
    return D


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


# LE HAUT DE LA CRINIÈRE RESTE SOUS LE CHAPEAU (v4) : la crinière balance
# autour du point où elle sort de sous le bord du chapeau (côté nuque) et non
# plus autour du milieu du crâne ; son haut ne remonte donc jamais au-dessus
# du bord, en marche comme en dash. Le reste des pièces est celui de H.
PIECES = [(n, p, (U((16.0, 9.8)) if n == 'cheveux' else pv), c_, r_) for n, p, pv, c_, r_ in H.PIECES]


# et la crinière balance moins fort en course et en dash (les animations de H
# sont déjà calculées : on en prend une copie, l'angle de la crinière divisé par 2)
import copy
ANIMS = copy.deepcopy(H.ANIMS)
for _n, _a in ANIMS.items():
    if _n.startswith('course') or _n in ('dash', 'dash_arriere', 'plongeon'):
        for _t, _q in _a.get('cles', []):
            if 'cheveux' in _q.get('angles', {}): _q['angles']['cheveux'] *= .5

CAPES = ('cape', 'manteau', 'manteau_bas', 'pans', 'pan', 'cheveux')   # la crinière, pleine derrière lui

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rage': 'rage'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Basques', 'basques'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Cheveux', 'cheveux'), ('Cape', 'cape'), ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))
