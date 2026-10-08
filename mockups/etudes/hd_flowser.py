# -*- coding: utf-8 -*-
# FLOWSER-TWO en 64x80 (08/10/2026), refait d'après SON design (mockups/
# flowser.html et son sprite du jeu) : BOWSER × MEWTWO, et comme Yoshi il est
# vu DE PROFIL — sa carapace et sa queue sont des éléments de dos. Il regarde
# à droite.
#   - de Mewtwo : le corps mauve (quatre valeurs), le crâne et le museau
#     court, l'OREILLE qui part en arrière, le ventre et la longue QUEUE roses,
#     les grosses cuisses, la main à trois doigts ronds ;
#   - de Bowser : la CRÊTE rouge en trois épis hauts (et sa crinière sur la
#     nuque), la CARAPACE prune cerclée d'os à trois pointes crème, le cuir
#     clouté (collier et bracelet), les griffes d'os ;
#   - à lui : les LUNETTES rondes — la monture noire cerclée, le verre
#     d'argent, l'œil orange au milieu, et la BRANCHE qui file vers l'oreille.
# (Une première version de trois quarts, en lunettes de soleil, n'était pas
# son design.)
# Trois poses du même design :
#   A · le boss : les bras croisés, la tête haute ;
#   B · la télékinésie : le bras tendu, la paume ouverte, l'orbe psychique ;
#   C · il lévite : les pieds décollés, les bras ouverts, l'aura sous lui.
import math
from hd_formes import Dessin, ton, rotation, ellipse_pts, direction, rendre

MAUVE = ('#e8d6f8', '#b795d8', '#8f6bb0', '#6b4a87', '#2e1a40')
CLAIR = ('#f8f0fd', '#dcc6f0', '#bca0d8', '#9476b8', '#3e2a54')
ROSE = ('#f6c4ee', '#d68ace', '#b064aa', '#7d3f78', '#3a1238')
PRUNE = ('#c878c0', '#a05a9c', '#7d3f78', '#5a2a56', '#2a0e28')
OS = ('#fffaf0', '#f0e0bc', '#c9b283', '#9a8458', '#4a3e22')
MAT = {
    'queue':  ton(*ROSE, seuils=(.28, .6, .86), groupe='queue'),
    'jambeB': ton(*MAUVE, groupe='jambeB'),
    'brasB':  ton(*MAUVE, groupe='brasB'),
    'corps':  ton(*MAUVE, seuils=(.26, .6, .86), groupe='corps'),
    'ventre': ton(*ROSE, seuils=(.3, .62, .86), groupe='ventre'),
    'rebord': ton(*OS, groupe='carapace'),
    'carap':  ton(*PRUNE, seuils=(.26, .58, .84), groupe='carapace'),
    'pointe': ton(*OS, seuils=(.3, .6, .86), groupe='pointe'),
    'jambeA': ton(*MAUVE, groupe='jambeA'),
    'cuir':   ton('#4a4456', '#1a1620', '#120f18', '#0a080e', '#030204', groupe='cuir'),
    'clou':   ton(*OS, separe=False),
    'crete':  ton('#ff7a6a', '#e8392f', '#a81f18', '#6e1008', '#300402', seuils=(.26, .58, .84), groupe='crete'),
    'oreille': ton(*MAUVE, seuils=(.26, .6, .86), groupe='oreille'),
    'tete':   ton(*MAUVE, seuils=(.24, .56, .84), groupe='tete'),
    'museau': ton(*CLAIR, seuils=(.3, .64, .88), groupe='tete'),
    'monture': ton('#3a3644', '#1a1620', '#120f18', '#0a080e', '#030204', separe=False),
    'verre':  ton('#ffffff', '#e8edf6', '#c4ccd8', '#8a92a2', '#3a404c', separe=False),
    'oeil':   ton('#ffc070', '#f07a1e', '#c05a10', '#803a08', '#3a1802', separe=False),
    'os':     ton(*OS, separe=False),
    'brasA':  ton(*MAUVE, groupe='brasA'),
    'psy':    ton('#fbeaff', '#d690ff', '#a656ea', '#6e24b4', '#30104e', separe=False),
}

POSES = {
    # bras croisés (de profil : l'avant-bras proche passe devant la poitrine)
    'boss': dict(dy=0, tete=-3,
                 brasA=[(26.4, 25.6), (26.6, 32.8), (33.4, 31.2)], brasB=[(22.4, 25.4), (24.4, 31.2), (31.4, 29.2)],
                 jambeA=[(25.0, 41.6), (26.8, 48.6), (25.4, 55.6)], jambeB=[(21.0, 41.6), (21.4, 48.8), (19.8, 55.6)],
                 orbe=None, aura=False, ouverte=False),
    # le bras tendu, la paume ouverte, l'orbe devant elle
    'psy': dict(dy=0, tete=2,
                brasA=[(26.4, 25.6), (31.2, 27.4), (36.4, 26.0)], brasB=[(22.4, 25.4), (21.8, 32.6), (23.2, 38.4)],
                jambeA=[(25.0, 41.6), (27.8, 48.4), (27.4, 55.6)], jambeB=[(21.0, 41.6), (20.2, 48.8), (18.4, 55.6)],
                orbe=(41.2, 25.0), aura=False, ouverte=True),
    # il lévite : les bras ouverts, les jambes qui pendent
    'levite': dict(dy=-3.4, tete=-4,
                   brasA=[(26.4, 25.6), (31.0, 30.6), (35.4, 32.6)], brasB=[(22.4, 25.4), (18.8, 30.6), (15.4, 32.8)],
                   jambeA=[(25.0, 41.6), (26.6, 48.4), (25.0, 54.6)], jambeB=[(21.0, 41.6), (21.0, 48.4), (19.0, 54.6)],
                   orbe=None, aura=True, ouverte=True),
}


def dessin(nom='boss'):
    P = POSES[nom]
    dy = P['dy']
    D = Dessin(MAT)
    Q = lambda p: (p[0], p[1] + dy)
    Ql = lambda pts: [Q(p) for p in pts]
    Qe = lambda x, y, rx, ry: Ql(ellipse_pts(x, y, rx, ry))
    Hr = rotation((25.0, 21.0), P['tete'], 0, dy)                                  # la tête bascule autour du cou
    Hl = lambda pts: [Hr(p) for p in pts]
    He = lambda x, y, rx, ry: Hl(ellipse_pts(x, y, rx, ry))

    def main(hx, hy, a, m, ouverte):
        """La main de Mewtwo : une paume ronde, trois doigts aux bouts ronds."""
        D.poly(ellipse_pts(hx, hy, 2.2, 2.0), m)
        for k in (-.55, 0, .55):
            b = a + k * (1.0 if ouverte else .5)
            l = 2.4 if ouverte else 1.4
            x1, y1 = hx + math.cos(b) * l, hy + math.sin(b) * l
            D.trait([(hx + math.cos(b) * .8, hy + math.sin(b) * .8), (x1, y1)], .9, m)
            D.ellipse(x1, y1, .6, .6, m)

    def bras(cote, m):
        pts = Ql(P['bras' + cote])
        D.trait(pts[:2], 4.8, m)
        D.trait(pts[1:], 4.0, m)
        (ex, ey), (hx, hy) = pts[1], pts[2]
        a = direction(pts[1], pts[2])
        # le bracelet de cuir clouté, sur l'avant-bras
        D.trait([(ex + (hx - ex) * .5, ey + (hy - ey) * .5), (ex + (hx - ex) * .78, ey + (hy - ey) * .78)], 4.4, 'cuir')
        D.ellipse(ex + (hx - ex) * .64, ey + (hy - ey) * .64, .5, .5, 'clou')
        main(hx + math.cos(a) * .9, hy + math.sin(a) * .9, a, m, P['ouverte'])
        return hx + math.cos(a) * .9, hy + math.sin(a) * .9

    def jambe(cote, m):
        pts = Ql(P['jambe' + cote])
        D.trait(pts[:2], 7.2, m)                                                  # la grosse cuisse
        D.trait(pts[1:], 4.6, m)
        x, y = pts[-1]
        D.poly(ellipse_pts(x + 1.8, y + 2.0, 3.8, 2.0), m)                        # le pied
        for cx_ in (x + 4.4, x + 5.4, x + 6.2):                                    # les griffes d'os
            D.poly([(cx_ - .6, y + 1.2), (cx_ + 1.0, y + 2.4), (cx_ - .6, y + 3.0)], 'os')

    # ---- l'aura (la lévitation)
    if P['aura']:
        D.calque('Aura', 'Psy')
        D.poly(ellipse_pts(23.6, 58.8, 11.0, 1.2), 'psy:shade')
        D.poly(ellipse_pts(23.6, 58.8, 7.6, .6), 'psy:hi')
    # ---- la longue queue rose de Mewtwo, qui part derrière et remonte en S
    D.calque('Queue', 'Corps')
    q = Ql([(17.6, 40.6), (13.2, 44.6), (8.2, 45.4), (4.4, 42.4), (3.8, 37.6), (5.6, 34.4)])
    for i in range(len(q) - 1):
        D.trait(q[i:i + 2], 4.0 - i * .45, 'queue')
    D.poly(ellipse_pts(q[-1][0], q[-1][1], 1.6, 1.5), 'queue')
    # ---- la jambe et le bras lointains
    D.calque('Jambe lointaine', 'Jambes')
    jambe('B', 'jambeB')
    D.calque('Bras lointain', 'Bras')
    bras('B', 'brasB')
    # ---- le corps mauve, le ventre rose
    D.calque('Corps', 'Corps')
    D.poly(Qe(24.4, 31.0, 6.6, 9.4), 'corps')
    D.poly(Qe(24.6, 20.6, 4.2, 3.6), 'corps')                                     # le cou, jusqu'à la mâchoire
    D.calque('Ventre', 'Corps')
    D.poly(Qe(27.4, 35.4, 3.8, 6.2), 'ventre')
    # ---- la carapace, posée SUR le dos : cerclée d'os, trois pointes crème
    D.calque('Carapace', 'Carapace')
    D.poly(Qe(16.4, 31.2, 6.0, 9.8), 'rebord')
    D.poly(Qe(16.0, 31.2, 5.0, 8.8), 'carap')
    for (ax, ay), (bx, by) in (((11.4, 26.6), (15.6, 28.4)), ((15.6, 28.4), (19.4, 26.6)), ((15.6, 28.4), (15.6, 33.4)),
                               ((11.2, 35.2), (15.6, 33.4)), ((15.6, 33.4), (19.8, 35.2)), ((15.6, 33.4), (15.4, 38.4))):
        D.trait(Ql([(ax, ay), (bx, by)]), .45, 'carap:deep')                        # les écailles en plaques
    for sx, sy in ((11.4, 24.6), (9.6, 31.2), (11.4, 37.8)):                         # les trois pointes crème
        D.poly(Ql([(sx + 2.2, sy - 2.2), (sx - 4.2, sy), (sx + 2.2, sy + 2.2)]), 'pointe')
    # ---- la jambe proche
    D.calque('Jambe proche', 'Jambes')
    jambe('A', 'jambeA')
    # ---- le collier de cuir clouté : il sépare la tête du corps
    D.calque('Collier', 'Corps')
    D.poly(Ql([(20.4, 21.2), (28.4, 21.2), (28.2, 23.4), (20.6, 23.6)]), 'cuir')
    for sx in (22.2, 24.6, 27.0):
        D.ellipse(*Q((sx, 22.3)), .55, .55, 'clou')
    # ---- la tête : la crinière et l'oreille derrière, le crâne, la crête,
    #      le museau, les lunettes
    D.calque('Crête', 'Tête')
    D.poly(Hl([(21.4, 6.4), (18.6, 10.8), (18.8, 15.6), (17.6, 19.4), (20.6, 18.0), (21.8, 20.4), (23.2, 14.0)]), 'crete')   # la crinière
    D.calque('Oreille', 'Tête')
    D.poly(Hl([(21.2, 10.6), (13.6, 8.4), (20.2, 14.6)]), 'oreille')               # l'oreille de Mewtwo, vers l'arrière
    D.calque('Tête', 'Tête')
    D.poly(He(25.8, 13.0, 6.2, 6.0), 'tete')
    D.calque('Crête', 'Tête')
    for bx, tx, ty in ((22.0, 21.4, .8), (25.4, 25.8, -.6), (28.8, 30.2, 1.4)):     # trois épis, hauts et séparés
        D.poly(Hl([(bx - 2.6, 9.4), (tx - .5, ty + 1.2), (tx, ty), (tx + .6, ty + 1.4), (bx + 2.6, 8.8)]), 'crete')
    D.poly(He(25.2, 8.2, 5.4, 2.0), 'crete')
    D.calque('Museau', 'Tête')
    D.poly(He(32.2, 15.6, 4.6, 3.2), 'museau')
    D.poly(He(30.8, 18.4, 4.4, 1.8), 'museau')                                     # la mâchoire
    D.trait(Hl([(28.6, 17.8), (35.4, 17.0)]), .4, 'tete:out')                      # la bouche
    D.poly(Hl([(33.4, 17.4), (34.0, 19.0), (34.6, 17.2)]), 'os')                   # un croc
    D.ellipse(*Hr((36.2, 14.6)), .45, .5, 'tete:out')                             # la narine
    D.calque('Lunettes', 'Tête')
    D.trait(Hl([(27.4, 12.4), (21.2, 12.0)]), .6, 'monture')                       # la branche, vers l'oreille
    D.poly(He(29.8, 12.6, 2.9, 2.9), 'monture')                                    # la monture ronde
    D.poly(He(29.8, 12.6, 2.1, 2.1), 'verre')                                      # le verre d'argent
    D.poly(He(30.2, 12.8, .9, .9), 'oeil')                                         # l'œil orange
    D.ellipse(*Hr((30.3, 12.9)), .35, .35, 'monture')
    D.ellipse(*Hr((29.0, 11.8)), .4, .4, 'verre:hi')                              # le reflet
    # ---- le bras proche
    D.calque('Bras proche', 'Bras')
    mainA = bras('A', 'brasA')
    # ---- la télékinésie
    D.calque('Psy', 'Psy')
    if P['orbe']:
        ox, oy = Q(P['orbe'])
        D.poly(ellipse_pts(ox, oy, 3.4, 3.4), 'psy:shade')
        D.poly(ellipse_pts(ox, oy, 2.3, 2.3), 'psy')
        D.poly(ellipse_pts(ox - .7, oy - .7, 1.0, 1.0), 'psy:hi')
        for sx, sy in ((ox - 4.8, oy + 3.0), (ox + 3.6, oy - 4.0), (ox - 2.6, oy - 4.8), (ox + 4.4, oy + 2.4)):
            D.ellipse(sx, sy, .5, .5, 'psy:hi')
    elif P['aura']:
        D.poly(ellipse_pts(mainA[0] + 1.6, mainA[1] - 2.6, 1.4, 1.4), 'psy')
        D.ellipse(mainA[0] + 3.8, mainA[1] - 5.0, .45, .45, 'psy:hi')
    else:
        D.ellipse(36.0, 9.6 + dy, .45, .45, 'psy:hi')                              # une étincelle, toujours
    return D


PARTIES = ['Carapace', 'Jambes', 'Corps', 'Tête', 'Bras', 'Psy']


def rendu(nom='boss'):
    return rendre(dessin(nom), PARTIES)


def tous():
    return {'flowser:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
