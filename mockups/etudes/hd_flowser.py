# -*- coding: utf-8 -*-
# FLOWSER-TWO en 64x80 (07/10/2026), d'après son sprite : le boss mauve de
# l'Umbra Corporation, télékinésiste. Une tortue-dragon massive : la CRÊTE
# rouge en pointes, les LUNETTES noires aux verres d'argent, le museau clair,
# le COLLIER de cuir clouté ; la CARAPACE prune cerclée d'os, ses pointes ;
# le ventre clair en plaques ; les bras aux bracelets cloutés, griffes d'os ;
# les grosses pattes, la queue.
# Trois poses du même design :
#   A · le boss : les bras croisés, la tête haute ;
#   B · la télékinésie : une paume levée, l'orbe psychique au-dessus ;
#   C · il lévite : les pieds décollés, les bras ouverts, l'aura sous lui.
import math
from hd_formes import Dessin, ton, rotation, ellipse_pts, direction, rendre

MAUVE = ('#e6d2f6', '#b795d8', '#8f6bb0', '#6b4a87', '#2e1a40')
CLAIR = ('#f6eefc', '#d9c2ee', '#b89ad4', '#8f6bb0', '#3e2a54')
OS = ('#fffaf0', '#f0e0bc', '#c9b283', '#9a8458', '#4a3e22')
MAT = {
    'queue':  ton(*MAUVE, groupe='queue'),
    'osQ':    ton(*OS, separe=False),
    'brasB':  ton(*MAUVE, groupe='brasB'),
    'jambeB': ton(*MAUVE, groupe='jambeB'),
    'jambeA': ton(*MAUVE, groupe='jambeA'),
    'rebord': ton(*OS, groupe='carapace'),
    'carap':  ton('#c878c0', '#a05a9c', '#7d3f78', '#5a2a56', '#2a0e28', seuils=(.26, .58, .84), groupe='carapace'),
    'corps':  ton(*MAUVE, seuils=(.26, .6, .86), groupe='corps'),
    'ventre': ton(*CLAIR, seuils=(.3, .64, .88), groupe='ventre'),
    'cuir':   ton('#4a4456', '#1a1620', '#120f18', '#0a080e', '#030204', groupe='cuir'),
    'argent': ton('#ffffff', '#e8edf6', '#b8c0cc', '#7c8494', '#3a404c', separe=False),
    'tete':   ton(*MAUVE, seuils=(.24, .56, .84), groupe='tete'),
    'museau': ton(*CLAIR, seuils=(.3, .64, .88), groupe='tete'),
    'crete':  ton('#ff7a6a', '#e8392f', '#a81f18', '#6e1008', '#300402', seuils=(.26, .58, .84), groupe='crete'),
    'os':     ton(*OS, separe=False),
    'pointe': ton(*OS, seuils=(.3, .6, .86), groupe='pointe'),
    'brasA':  ton(*MAUVE, groupe='brasA'),
    'psy':    ton('#fbeaff', '#d690ff', '#a656ea', '#6e24b4', '#30104e', separe=False),
}

# Ses proportions, d'un boss façon Bowser : le haut du corps descend (BAS),
# les pattes sont donc courtes et massives ; la carapace et le corps plus
# gros ; la tête plus forte (K_TETE), posée sans cou.
BAS, K_TETE = 2.6, 1.12

POSES = {
    'boss': dict(dy=0, trot=-3, brasA=[(19.4, 29.6), (25.6, 37.6), (32.6, 34.8)], brasB=[(33.0, 29.4), (35.6, 36.4), (27.8, 33.4)],
                 jambeA=[(21.6, 45.0), (20.6, 49.8), (20.6, 54.4)], jambeB=[(29.8, 45.0), (31.2, 49.8), (31.8, 54.4)],
                 devantB=True, orbe=None, aura=False),
    'psy': dict(dy=0, trot=2, brasA=[(19.4, 29.6), (17.2, 37.4), (18.2, 44.6)], brasB=[(33.0, 29.4), (37.6, 24.4), (40.4, 17.8)],
                jambeA=[(21.6, 45.0), (19.8, 49.8), (19.4, 54.4)], jambeB=[(29.8, 45.0), (32.0, 49.8), (33.0, 54.4)],
                devantB=True, orbe=(40.8, 11.6), aura=False),
    'levite': dict(dy=-3.6, trot=-4, brasA=[(19.4, 29.6), (13.4, 35.0), (10.4, 40.8)], brasB=[(33.0, 29.4), (39.0, 34.4), (42.2, 40.0)],
                   jambeA=[(21.6, 45.0), (21.8, 49.6), (20.2, 54.0)], jambeB=[(29.8, 45.0), (31.0, 49.4), (30.0, 54.0)],
                   devantB=True, orbe=None, aura=True),
}


def dessin(nom='boss'):
    P = POSES[nom]
    dy = P['dy']
    D = Dessin(MAT)
    Q = lambda p: (p[0], p[1] + dy + BAS)
    Ql = lambda pts: [Q(p) for p in pts]
    Hr0 = rotation((26.4, 25.0), P['trot'], 0, dy + BAS)
    Hr = lambda p: Hr0((27.6 + (p[0] - 27.6) * K_TETE, 20.0 + (p[1] - 20.0) * K_TETE))   # une tête plus forte
    Hl = lambda pts: [Hr(p) for p in pts]
    el = lambda cx, cy, rx, ry, m, H=False: D.poly((Hl if H else Ql)(ellipse_pts(cx, cy, rx, ry)), m)

    def membre(pts, eps, m):
        pts = Ql(pts)
        for i in range(len(pts) - 1): D.trait([pts[i], pts[i + 1]], eps[min(i, len(eps) - 1)], m)
        return pts

    def bras(cote, m):
        pts = membre(P['bras' + cote], (5.6, 5.0), m)
        (ex, ey), (hx, hy) = pts[1], pts[2]
        a = direction(pts[1], pts[2])
        # le bracelet de cuir clouté
        bx, by = ex + (hx - ex) * .72, ey + (hy - ey) * .72
        D.trait([(ex + (hx - ex) * .62, ey + (hy - ey) * .62), (ex + (hx - ex) * .84, ey + (hy - ey) * .84)], 5.3, 'cuir')
        D.ellipse(bx, by, .55, .55, 'argent')                                            # le bracelet clouté, au poignet
        D.ellipse(hx + math.cos(a) * 1.2, hy + math.sin(a) * 1.2, 2.4, 2.2, m)          # la main
        for k in (-1, 0, 1):                                                              # les griffes d'os
            b = a + k * .45
            x0, y0 = hx + math.cos(b) * 3.0, hy + math.sin(b) * 3.0
            D.trait([(x0, y0), (x0 + math.cos(b) * 1.1, y0 + math.sin(b) * 1.1)], .7, 'os')
        return hx + math.cos(a) * 1.2, hy + math.sin(a) * 1.2

    def jambe(cote, m):
        pts = membre(P['jambe' + cote], (8.0, 7.4), m)
        x, y = pts[-1]
        D.poly(ellipse_pts(x + 1.6, y + 1.6, 4.8, 2.4), m)                                # le pied
        for cx_ in (x + 3.6, x + 4.8, x + 5.8):
            D.poly([(cx_ - .5, y + 2.4), (cx_ + 1.0, y + 2.9), (cx_ - .5, y + 3.4)], 'os')

    # ---- l'aura sous lui (la lévitation)
    if P['aura']:
        D.calque('Aura', 'Psy')
        D.poly(ellipse_pts(26.0, 58.8, 11.0, 1.2), 'psy:shade')
        D.poly(ellipse_pts(26.0, 58.8, 8.0, .7), 'psy:hi')
    # ---- la queue, la jambe et (si besoin) le bras lointains
    D.calque('Queue', 'Carapace')
    D.poly(Ql([(15.0, 43.0), (17.0, 48.0), (10.4, 52.6), (3.6, 54.6), (8.4, 50.6), (11.4, 46.4)]), 'queue')
    for qx, qy in ((9.6, 49.6), (6.4, 51.8)):
        D.poly(Ql([(qx - .8, qy + .4), (qx - .2, qy - 1.6), (qx + .8, qy + .2)]), 'osQ')
    D.calque('Jambe lointaine', 'Jambes')
    jambe('B', 'jambeB')
    if not P['devantB']:
        D.calque('Bras lointain', 'Bras')
        bras('B', 'brasB')
    # ---- la carapace prune, cerclée d'os, ses pointes
    D.calque('Carapace', 'Carapace')
    el(14.6, 35.6, 10.0, 13.0, 'rebord')
    el(14.2, 35.4, 8.8, 11.8, 'carap')
    for sx, sy in ((9.4, 24.2), (6.0, 30.8), (5.4, 38.4), (7.8, 45.4)):              # les grosses pointes d'os
        D.poly(Ql([(sx + 2.4, sy - 2.4), (sx - 4.6, sy - .2), (sx + 2.4, sy + 2.2)]), 'pointe')
    for (ax, ay), (bx, by) in (((10.6, 28.4), (14.6, 30.6)), ((14.6, 30.6), (18.2, 28.6)), ((14.6, 30.6), (14.6, 35.6)),
                               ((10.0, 37.6), (14.6, 35.6)), ((14.6, 35.6), (18.6, 37.4)), ((14.6, 35.6), (14.4, 41.0)),
                               ((10.6, 42.6), (14.4, 41.0)), ((14.4, 41.0), (18.0, 42.8))):
        D.trait(Ql([(ax, ay), (bx, by)]), .45, 'carap:deep')                            # les écailles en plaques
    # ---- le corps, le ventre clair en plaques
    D.calque('Corps', 'Corps')
    el(25.6, 37.4, 10.0, 10.8, 'corps')
    D.calque('Ventre', 'Corps')
    el(29.0, 39.0, 5.8, 8.2, 'ventre')
    for y in (33.4, 36.6, 39.8, 43.0):
        D.trait(Ql([(24.2, y), (32.6, y + .2)]), .4, 'ventre:shade')
    # ---- la jambe proche
    D.calque('Jambe proche', 'Jambes')
    jambe('A', 'jambeA')
    # ---- le collier de cuir clouté
    D.calque('Collier', 'Corps')
    D.poly(Ql([(19.8, 24.8), (32.8, 24.6), (32.2, 27.8), (20.2, 28.0)]), 'cuir')
    for sx in (21.6, 24.2, 26.8, 29.4, 31.6):
        D.ellipse(*Q((sx, 26.3)), .55, .55, 'argent')
    # ---- la tête : le crâne mauve, le museau clair, la mâchoire, les crocs
    D.calque('Crête', 'Tête')
    D.poly(Hl([(19.6, 19.6), (18.0, 13.6), (20.6, 14.0), (19.6, 8.4), (23.0, 10.8), (23.6, 4.4), (26.4, 9.0),
               (28.8, 3.2), (30.4, 8.6), (33.4, 5.0), (33.0, 10.6), (28.0, 12.4), (23.6, 14.4), (22.4, 20.2)]), 'crete')
    D.calque('Tête', 'Tête')
    el(27.6, 15.6, 7.0, 7.0, 'tete', True)
    D.calque('Museau', 'Tête')
    el(34.8, 17.6, 5.4, 4.0, 'museau', True)
    el(31.2, 21.4, 5.8, 2.4, 'museau', True)
    for fx in (32.0, 34.4):
        D.poly(Hl([(fx - .6, 22.6), (fx, 24.4), (fx + .6, 22.6)]), 'os')            # les crocs
    D.ellipse(*Hr((38.6, 16.2)), .45, .55, 'tete:out')                            # la narine
    D.trait(Hl([(29.6, 21.8), (36.8, 21.0)]), .45, 'tete:out')                     # la bouche
    D.calque('Lunettes', 'Tête')
    D.poly(Hl([(23.8, 12.2), (37.2, 12.6), (37.0, 14.6), (24.0, 14.6)]), 'cuir')
    for lx in (28.8, 33.6):
        el(lx, 14.8, 2.3, 1.8, 'cuir', True)                                     # des verres NOIRS
        D.trait(Hl([(lx - 1.4, 14.2), (lx - .2, 13.6)]), .45, 'argent')         # leur reflet d'argent
    # ---- le bras proche (et le lointain s'il passe devant)
    if P['devantB']:
        D.calque('Bras lointain', 'Bras')
        mainB = bras('B', 'brasB')
    D.calque('Bras proche', 'Bras')
    mainA = bras('A', 'brasA')
    # ---- la télékinésie : l'orbe au-dessus de la paume, des étincelles
    D.calque('Psy', 'Psy')
    if P['orbe']:
        ox, oy = Q(P['orbe'])
        D.poly(ellipse_pts(ox, oy, 3.4, 3.4), 'psy:shade')
        D.poly(ellipse_pts(ox, oy, 2.2, 2.2), 'psy')
        D.poly(ellipse_pts(ox - .6, oy - .6, .9, .9), 'psy:hi')
        for sx, sy in ((ox - 4.6, oy + 3.2), (ox + 3.8, oy - 3.6), (ox - 3.0, oy - 4.4)):
            D.ellipse(sx, sy, .5, .5, 'psy:hi')
    else:
        for (mx, my) in ((mainA, mainB) if P['aura'] else (mainA,)):
            if P['aura']:
                D.poly(ellipse_pts(mx, my - 3.0, 1.2, 1.2), 'psy')
            else:
                D.ellipse(mx + 3.0, my - 6.0, .45, .45, 'psy:hi')
    return D


PARTIES = ['Carapace', 'Jambes', 'Corps', 'Tête', 'Bras', 'Psy']


def rendu(nom='boss'):
    return rendre(dessin(nom), PARTIES)


def tous():
    return {'flowser:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
