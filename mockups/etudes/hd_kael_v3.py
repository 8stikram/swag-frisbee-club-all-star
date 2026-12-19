# -*- coding: utf-8 -*-
# KAEL UMBRA v3 (19/12/2026, chapitre 10) : le mélange A + C qu'il a demandé.
#   « il devrait avoir la tenue du C avec le haut du A et quand il passe torse
#     nu il devient C complètement ; même la position de l'arme : C mieux » ;
#   « pas fan du visage, il est pas assez beau ».
# Deux formes, grille 96 x 120 (sol en y = 120) comme le capitaine :
#   - BASE : tout le bas du C (jupe fendue, pantalon de cuir, sabots, sangles),
#     le haut du A (tunique drapée gris tourterelle, pan en travers, col
#     cheminée, harnais), les épaulettes en cornes, la couronne d'argent fondue ;
#   - TORSE NU (avant la transformation) : le C complet (corset lacé sur le
#     torse nu, couronne fondue en deux cornes).
# Dans les deux : le sabre très long brandi droit (flammes noires au cœur pâle),
# le bouclier-disque et la griffe d'argent à l'autre bras.
# LE VISAGE est repeint en vrai « beau gosse » ténébreux : mâchoire fine en V,
# pommettes hautes, nez fin (2 reflets), yeux en amande étroits (iris violet
# lumineux, pupille fendue), longs cils, sourcils fins tirés, lèvres fines au
# léger rictus, peau pâle en dégradé doux (tramé fin, sans aplats), mèches
# d'argent qui tombent devant le visage et ombre sous la frange. Deux visages
# au choix : V1 « le prince froid », V2 « le roi qui sourit ».
import math
from hd_kael_outils import (fleuron_fondu, Toile, rampe, sabre, bouclier, griffe, cheveux_g, cheveux_tete_g, couture)

BASE = (96, 120)
TOILE = (192, 220, 48, 100)        # le 96 x 120 centré (48 de marge de chaque côté), sol en bas ; le sabre tient en haut


def _debut(T):
    return len(T.formes), len(T.retouches)


def _cq(T, n0, nom):
    """Range les formes (et les retouches) posées depuis n0 dans le calque `nom`
    (le découpage en pièces du jeu suit les calques ; le rendu n'en dépend pas)."""
    nf, nr = n0
    for f in T.formes[nf:]: f.calque = nom
    if not hasattr(T, '_rc'): T._rc = {}
    for i in range(nr, len(T.retouches)): T._rc.setdefault(i, nom)

RAMPES = {
    'peau': rampe('#1e1220', '#4e3448', '#8e7084', '#c4aab4', '#e6d4d8', '#f6ecee', '#fffafa'),
    'cheveux': rampe('#232640', '#4e5678', '#8e96b6', '#c8cee4', '#f4f6ff', '#ffffff'),
    'yeux': rampe('#24043e', '#6a14c0', '#b45cff', '#e8c4ff', '#ffffff', n=6),
    'cuir': rampe('#030305', '#0a0a10', '#15151e', '#23232e', '#3a3c52', '#8286aa'),
    'drape': rampe('#18171c', '#302e36', '#4c4a52', '#6c6a72', '#8e8c92', '#b8b6ba'),
    'argent': rampe('#0a0a12', '#2a2c3a', '#5a5e74', '#9aa0b8', '#d8dcec', '#ffffff'),
    'lame': rampe('#05050a', '#16161f', '#30303f', '#6a6a86', '#c8ccea', n=6),
    'garde': rampe('#0a0a12', '#2a2c3a', '#5a5e74', '#9aa0b8', '#d8dcec', n=5),
    'flamme': rampe('#000000', '#0a0712', '#1a1228', '#34264e', '#6e5aa8', '#c8bcff', '#ffffff', n=7),
    'nuit': ['#05030a'],
    'aura_m': rampe('#5a20b0', '#a050ff', '#e0b8ff', n=4),
}
AURA = ('#9a4cff', '#5a22b4')

BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


# ============================================================================
# Les mèches devant le visage (elles servent aussi à l'ombre de la frange)
# ============================================================================
def meches_v(variante):
    if variante in (1, 3):     # V1 : la raie au milieu, deux longues mèches qui encadrent le visage (façon Sephiroth)
        return [
            ('frange_p', [(43.0, 5.4, 3.2), (39.4, 10.4, 3.4), (37.0, 17.0, 3.0), (36.4, 26, 2.6), (36.2, 38, 1.9),
                          (37.0, 47, .5)]),
            ('frange_l', [(49.8, 5.4, 3.2), (54.0, 10.6, 3.2), (56.2, 18.0, 3.0), (57.2, 30, 2.8), (57.4, 43, 2.0),
                          (56.4, 53, .5)]),
            ('frange_c1', [(46.2, 5.6, 2.6), (44.4, 9.8, 2.2), (43.4, 13.2, 1.4), (43.8, 15.4, .4)]),
            ('frange_c2', [(47.6, 5.6, 2.2), (49.4, 9.6, 1.6), (50.2, 12.4, .4)]),
        ]
    # V2 : rejeté sur le côté (façon Ansem), une longue mèche qui passe entre les yeux
    return [
        ('frange_p', [(48.6, 4.8, 3.6), (42.6, 8.6, 3.8), (38.6, 12.6, 3.2), (36.6, 19.4, 2.8), (36.0, 30, 2.2),
                      (36.6, 42, .5)]),
        ('frange_l', [(51.0, 5.6, 3.0), (55.0, 11.6, 3.0), (56.8, 20.0, 2.8), (57.4, 32, 2.4), (57.0, 44, 1.6),
                      (55.8, 52, .5)]),
        ('frange_c1', [(47.6, 6.0, 2.2), (46.0, 11.0, 1.8), (45.4, 16.0, 1.3), (45.8, 20.6, .4)]),
    ]


def _dist_poly(x, y, pts):
    best = 1e9
    for (ax, ay, _), (bx, by, _) in zip(pts, pts[1:]):
        dx, dy = bx - ax, by - ay
        L = dx * dx + dy * dy
        t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / L)) if L else 0
        best = min(best, math.hypot(x - ax - t * dx, y - ay - t * dy))
    return best


# ============================================================================
# Le visage peint : un dégradé doux calculé (tramé fin), puis les traits à la main
# ============================================================================
X0, Y0, X1, Y1 = 33, 6, 60, 34


def grille_visage_beau(variante=1):
    # le contour : mâchoire fine en V, menton pointu (il regarde un peu vers la droite)
    rng = {7: (42, 50), 8: (40, 52), 9: (39, 53), 10: (38, 54)}
    for y in range(11, 24): rng[y] = (37, 55)
    rng.update({24: (38, 55), 25: (38, 54), 26: (39, 54), 27: (40, 53), 28: (41, 52), 29: (42, 51), 30: (43, 50),
                31: (45, 49), 32: (46, 48)})
    if variante == 2:
        rng.update({30: (43, 50), 31: (44, 49), 32: (45, 48), 33: (46, 47)})
    if variante == 3:
        # V1 corrigé (sa demande : « menton trop en pic, trop féminin ») : la
        # mâchoire descend large puis tourne d'un ANGLE net, menton large et
        # carré au bout (7 pixels de plat), sans pointe
        rng.update({24: (37, 55), 25: (37, 55), 26: (38, 55), 27: (38, 54), 28: (39, 54), 29: (41, 53), 30: (42, 52),
                    31: (43, 51), 32: (44, 50)})
    G = lambda x, y, cx, cy, rx, ry: math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
    meches = meches_v(variante)
    t = {}
    for y, (x0, x1) in rng.items():
        for x in range(x0, x1 + 1):
            px, py = x + .5, y + .5
            u, v = (px - 46.5) / 9.5, (py - 19) / 12
            s = 5.55 - 1.25 * u - .55 * v
            dr, dl = x1 - x, x - x0
            if dr < 3: s -= (3 - dr) * .6                 # le côté lointain tourne dans l'ombre
            if dl < 1: s -= .35
            if y >= 25 and (dl < 1 or dr < 1): s -= .7    # le dessous de la mâchoire
            s -= 1.0 * G(px, py, 41.2, 18.6, 3.6, 2.2)    # les orbites
            s -= 1.2 * G(px, py, 51.6, 18.6, 3.0, 2.2)
            s -= 1.0 * G(px, py, 52.8, 24.4, 2.0, 2.6)    # le creux sous la pommette lointaine
            s -= .45 * G(px, py, 40.4, 25.4, 2.0, 1.8)
            s += .55 * G(px, py, 40.4, 21.6, 2.2, 1.2)    # la pommette haute, qui prend la lumière
            s += .35 * G(px, py, 47.0, 30.2, 1.6, 1.2)    # le menton
            s -= .9 * G(px, py, 47.4, 25.8, 1.4, .8)      # sous le nez
            s -= .6 * G(px, py, 47.0, 28.8, 1.8, .7)      # sous la lèvre
            if y <= 12: s -= .25 * (13 - y)                # l'ombre sous la frange
            for _, pts in meches:                          # l'ombre que les mèches posent (vers le bas à droite)
                d = _dist_poly(px - .9, py - 1.2, pts)
                w = max(p[2] for p in pts) * .5
                if d < w + 1.6: s -= 1.1 * (1 - max(0, d - w) / 1.6)
            if variante == 3:
                s -= .8 * G(px, py, 52.6, 25.0, 1.8, 2.8)     # la joue creuse, plus marquée
                s -= .5 * G(px, py, 39.8, 26.0, 1.6, 2.0)
                if y >= 26 and dr < 2: s -= .7                   # l'angle de la mâchoire, net
                if y >= 29 and (dl < 1 or dr < 1): s -= .5       # l'ombre sous la mâchoire
                if y == 32: s -= 1.2                              # le dessous du menton carré
                s += .3 * G(px, py, 46.6, 30.6, 2.6, 1.0)        # le plat du menton qui prend la lumière
            t[(x, y)] = s
    g = {}
    for (x, y), s in t.items():
        b = (BAYER[y % 4][x % 4] + .5) / 16 - .5
        g[(x, y)] = str(int(max(1, min(7, math.floor(s + b * .38 + .5)))))
    P = lambda pts, k: [g.__setitem__(p, k) for p in pts]
    # le nez fin : deux reflets sur l'arête, l'ombre à droite, le bout, la narine
    P([(46, 21), (46, 22)], '7')
    P([(47, 20), (47, 21), (47, 22), (47, 23)], '3')
    P([(46, 24)], '6'); P([(47, 24)], '4'); P([(48, 24)], '3'); P([(46, 25)], '4'); P([(47, 25)], '2')
    if variante == 1:
        # les sourcils fins, tirés, le bout intérieur un peu bas
        P([(38, 13), (37, 14)], 'b'); P([(39, 14), (40, 14), (41, 14), (42, 15), (43, 15)], 'B'); P([(44, 16)], 'b')
        P([(48, 16)], 'b'); P([(49, 15), (50, 15), (51, 15), (52, 14), (53, 14)], 'B'); P([(54, 13), (55, 13)], 'b')
        # l'œil proche, en amande : longs cils qui filent vers l'extérieur
        P([(35, 15), (36, 16)], 'l'); P([(37, 16), (37, 17), (38, 17), (39, 17), (40, 17), (41, 17), (42, 17), (43, 17)], 'L')
        g.update({(38, 18): 'L', (39, 18): 'W', (40, 18): 'g', (41, 18): 'p', (42, 18): 'v', (43, 18): 'W', (44, 18): 'l',
                  (39, 19): 'l', (40, 19): 'V', (41, 19): 'p', (42, 19): 'V', (43, 19): 'l'})
        P([(40, 20), (41, 20), (42, 20)], '3')
        # l'œil lointain, plus étroit
        P([(49, 17), (50, 17), (51, 17), (52, 17), (53, 17), (54, 16)], 'L'); P([(55, 15)], 'l')
        g.update({(48, 18): 'l', (49, 18): 'W', (50, 18): 'g', (51, 18): 'p', (52, 18): 'v', (53, 18): 'L',
                  (50, 19): 'V', (51, 19): 'p', (52, 19): 'V', (53, 19): 'l'})
        P([(50, 20), (51, 20), (52, 20)], '3')
        # les lèvres fines, le coin lointain qui remonte à peine (le rictus)
        P([(46, 26), (47, 26)], '4')
        P([(44, 27)], '3'); P([(45, 27)], '2'); P([(46, 27), (47, 27), (48, 27)], '1'); P([(49, 26)], '2'); P([(50, 26)], '3')
        P([(46, 28), (47, 28)], '6')
    elif variante == 3:
        # sourcils ÉPAIS et DROITS (deux rangs), le bout intérieur à peine plus bas
        P([(37, 14), (38, 14), (39, 14), (40, 14), (41, 14), (42, 14), (43, 14)], 'B')
        P([(38, 15), (39, 15), (40, 15), (41, 15), (42, 15), (43, 15), (44, 15)], 'B'); P([(36, 14)], 'b')
        P([(49, 14), (50, 14), (51, 14), (52, 14), (53, 14), (54, 14)], 'B')
        P([(48, 15), (49, 15), (50, 15), (51, 15), (52, 15), (53, 15)], 'B'); P([(55, 14)], 'b')
        # les yeux en amande, calmes, SANS les longs cils qui filent
        P([(38, 17), (39, 17), (40, 17), (41, 17), (42, 17), (43, 17)], 'L')
        g.update({(38, 18): 'l', (39, 18): 'W', (40, 18): 'g', (41, 18): 'p', (42, 18): 'v', (43, 18): 'W', (44, 18): 'l',
                  (40, 19): 'V', (41, 19): 'p', (42, 19): 'V'})
        P([(40, 20), (41, 20), (42, 20)], '3')
        P([(49, 17), (50, 17), (51, 17), (52, 17), (53, 17)], 'L')
        g.update({(48, 18): 'l', (49, 18): 'W', (50, 18): 'g', (51, 18): 'p', (52, 18): 'v', (53, 18): 'l',
                  (50, 19): 'V', (51, 19): 'p', (52, 19): 'V'})
        P([(50, 20), (51, 20), (52, 20)], '3')
        # la bouche : lèvres fines, le coin lointain qui remonte à peine
        P([(46, 26), (47, 26)], '4')
        P([(44, 27)], '3'); P([(45, 27)], '2'); P([(46, 27), (47, 27), (48, 27)], '1'); P([(49, 26)], '2'); P([(50, 26)], '3')
        P([(46, 28), (47, 28)], '6')
        # le creux sous la lèvre, la fossette du menton carré
        P([(46, 29), (47, 29)], '4'); P([(47, 31)], '4')
    else:
        # V2 : sourcils plus obliques, paupières lourdes, cernes, vrai sourire en coin
        P([(37, 13)], 'b'); P([(38, 13), (39, 14), (40, 14), (41, 15), (42, 15), (43, 16)], 'B'); P([(44, 16)], 'b')
        P([(48, 17)], 'b'); P([(49, 16), (50, 16), (51, 15), (52, 15), (53, 14)], 'B'); P([(54, 13), (55, 12)], 'b')
        P([(35, 16), (36, 17)], 'l'); P([(37, 17), (38, 17), (39, 17), (40, 17), (41, 17), (42, 17), (43, 17)], 'L')
        g.update({(38, 18): 'L', (39, 18): 'L', (40, 18): 'v', (41, 18): 'p', (42, 18): 'v', (43, 18): 'L', (44, 18): 'l',
                  (39, 19): 'W', (40, 19): 'g', (41, 19): 'p', (42, 19): 'V', (43, 19): 'W'})
        P([(40, 20), (41, 20), (42, 20)], '2'); P([(39, 21), (40, 21), (41, 21)], '3')
        P([(49, 17), (50, 17), (51, 17), (52, 17), (53, 17)], 'L'); P([(54, 16)], 'L'); P([(55, 16)], 'l')
        g.update({(48, 18): 'l', (49, 18): 'L', (50, 18): 'v', (51, 18): 'p', (52, 18): 'v', (53, 18): 'L',
                  (49, 19): 'W', (50, 19): 'g', (51, 19): 'p', (52, 19): 'V', (53, 19): 'l'})
        P([(50, 20), (51, 20), (52, 20)], '2'); P([(51, 21), (52, 21)], '3')
        P([(46, 26), (47, 26)], '4')
        P([(45, 27)], '3'); P([(46, 27), (47, 27), (48, 27)], '1'); P([(49, 26)], '1'); P([(50, 25)], '2'); P([(50, 26)], '3')
        P([(46, 28), (47, 28)], '6'); P([(48, 28)], '5')
    lignes = []
    for y in range(Y0, Y1):
        lignes.append(''.join(g.get((x, y), '.') for x in range(X0, X1)))
    return lignes


def visage_beau(T, variante=1):
    if variante == 3:     # un cou plus épais, des tendons, la pomme d'Adam
        T.poly('Tete', 'peau', [(41.0, 26), (53.0, 26), (54.6, 37.4), (39.6, 37.4)], R=3.4, amb=.3, dif=.6, groupe='cou',
               decal=.04)
        T.px(48, 33, 'peau', 5); T.px(48, 34, 'peau', 3); T.px(43, 34, 'peau', 3); T.px(44, 35, 'peau', 3)
        T.px(52, 33, 'peau', 2); T.px(52, 34, 'peau', 2)
    else:
        T.poly('Tete', 'peau', [(42.6, 26), (51.4, 26), (52.6, 37), (41.4, 37)], R=3, amb=.3, dif=.6, groupe='cou', decal=.04)
        T.px(48, 33, 'peau', 4); T.px(48, 34, 'peau', 3)
    cles = {'B': ('cheveux', 1), 'b': ('cheveux', 2), 'L': ('cheveux', 0), 'l': ('cheveux', 1), 'W': ('peau', -1),
            'V': ('yeux', 3), 'v': ('yeux', 2), 'p': ('yeux', 0), 'g': ('yeux', -1)}
    T.pixels('Tete', 'peau', X0, Y0, grille_visage_beau(variante), cles, groupe='visage')
    T.ellipse('Tete', 'peau', 35.8, 21.6, 1.4, 2.8, R=1.2, groupe='oreille', decal=-.04)


def frange(T, variante=1, mat='cheveux'):
    """Les mèches d'argent qui tombent devant le visage, avec leurs reflets."""
    for nom, pts in meches_v(variante):
        T.trait('Tete', mat, pts, 2, lisse=True, R=1.4, amb=.26, dif=.85, groupe=nom)
        if len(pts) > 4:
            T.ligne([(p[0] - p[2] * .25, p[1] + .6) for p in pts[1:4]], mat, -1, lisse=True)


def tete(T, variante=1, couronne=None):
    n0 = _debut(T)
    visage_beau(T, variante)
    cheveux_tete_g(T, fines=False)
    if couronne: couronne(T)
    frange(T, variante)
    _cq(T, n0, 'Tete')


# ============================================================================
# Les couronnes d'argent fondues
# ============================================================================
def couronne_base(T):
    """Forme de base : le cercle d'argent affaissé, des fleurons mous, des
    gouttes figées dans les cheveux, une gemme violette."""
    m = 'argent'
    T.poly('Couronne', m, [(37.4, 4.8), (42.0, 2.6), (47.0, 1.8), (52.0, 2.2), (56.6, 4.4), (56.6, 7.6), (52.0, 5.8),
                           (47.0, 5.2), (42.0, 6.0), (37.6, 8.4)], R=1.8, spec=.6, bande=(80, 3.6, 1.2, .3),
           plis=[{'pts': [(38, 7), (47, 3.6), (56, 6)], 'fort': .18}])
    for (base, haut, penche, l) in (((39.0, 4.6), 4.4, -2.6, 2.6), ((43.4, 2.8), 6.2, -3.2, 2.8), ((50.8, 2.2), 6.0, 2.6, 2.8),
                                    ((55.0, 3.6), 4.2, 3.0, 2.4)):
        fleuron_fondu(T, m, base, haut, penche, larg=l)
    for (x, y0, y1) in ((41.0, 6.2, 11.6), (53.4, 6.0, 12.6), (38.0, 8.0, 14.6)):
        T.trait('Couronne', m, [(x, y0, 1.5), (x + .2, y1 - 1.2, 1.0)], 1, R=.7, spec=.5)
        T.ellipse('Couronne', m, x + .3, y1 - .4, 1.0, 1.1, R=.7, spec=.7)
    T.ellipse('Couronne', 'aura_m', 47.2, 3.8, 1.3, 1.4, lum=lambda x, y: .9, groupe='gemme')
    T.px(46, 3, 'aura_m', 3)


def couronne_cornes(T):
    """Torse nu : la couronne a coulé en deux cornes recourbées (le C)."""
    m = 'argent'
    T.poly('Couronne', m, [(37.6, 5.2), (42.2, 3.0), (47.0, 2.2), (52.0, 2.6), (56.4, 4.8), (56.4, 8.0), (52.0, 6.2),
                           (47.0, 5.6), (42.2, 6.4), (37.8, 8.6)], R=1.8, spec=.6, bande=(80, 4.0, 1.2, .3))
    T.trait('Couronne', m, [(40.2, 4.6, 4.2), (37.6, -1.6, 3.4), (33.0, -5.6, 2.6), (28.6, -5.6, 1.8), (25.6, -3.0, .7)],
            2, lisse=True, R=1.6, spec=.65, groupe='corne_p', plis=[[(39.4, 2), (34, -3.6), (29, -4.2)]])
    T.trait('Couronne', m, [(54.4, 4.0, 4.2), (56.6, -2.4, 3.4), (60.4, -6.8, 2.6), (64.4, -7.4, 1.8), (67.0, -5.0, .7)],
            2, lisse=True, R=1.6, spec=.65, groupe='corne_l', plis=[[(55.6, 1), (59.4, -4.6), (64, -6)]])
    fleuron_fondu(T, m, (47.2, 2.6), 4.4, 1.6, larg=2.6)
    for (x, y0, y1) in ((42.6, 6.4, 12.2), (51.6, 6.0, 11.4), (38.0, 8.2, 14.6)):
        T.trait('Couronne', m, [(x, y0, 1.6), (x + .2, y1 - 1.2, 1.1)], 1, R=.7, spec=.5)
        T.ellipse('Couronne', m, x + .3, y1 - .4, 1.1, 1.2, R=.7, spec=.7)
    T.ellipse('Couronne', 'aura_m', 47.2, 4.2, 1.2, 1.2, lum=lambda x, y: .9, groupe='gemme')
    T.px(46, 3, 'aura_m', 3)


# ============================================================================
# Les pièces communes (le bas du C, le bras lointain, le sabre brandi)
# ============================================================================
def bas_c(T):
    # le long pan de jupe, derrière les jambes (plus long côté proche)
    n0 = _debut(T)
    T.poly('Corps', 'cuir', [(38.6, 60), (55.4, 60), (59.4, 78), (61.6, 96), (55.0, 102.4), (44, 106.6), (34.0, 112.4),
                             (29.6, 111.4), (31.6, 92), (35.0, 76)], R=4, spec=.45, groupe='jupe_dos',
           plis=[[(37.6, 70), (33.4, 108)], [(57.6, 72), (60, 94)], [(46, 90), (45.4, 104)]])
    couture(T, [(30.6, 110.0), (34.4, 110.6), (44, 104.8), (55, 100.6), (60.4, 95.4)], 'cuir', 4, lisse=True)
    _cq(T, n0, 'Pan')
    # les jambes de cuir collant, les sabots à plateforme
    n0 = _debut(T)
    T.trait('Jambes', 'cuir', [(51.4, 64, 7.6), (52.2, 78, 6.2), (52.6, 90, 5.2), (53.2, 104, 4.4)], 5, lisse=True, R=2.5,
            spec=.6, groupe='jambe_l')
    _cq(T, n0, 'Jambe lointaine')
    n0 = _debut(T)
    T.trait('Jambes', 'cuir', [(42.4, 64, 8.4), (41.4, 78, 6.8), (40.8, 90, 5.6), (40.4, 104, 4.8)], 5, lisse=True, R=2.5,
            spec=.6, groupe='jambe_p', plis=[{'pts': [(38.6, 89.6), (42.8, 90.4)], 'fort': .25}])
    _cq(T, n0, 'Jambe proche')
    for (x0, g) in ((49.6, 'sabot_l'), (36.4, 'sabot_p')):
        n0 = _debut(T)
        T.poly('Pieds', 'cuir', [(x0 + .4, 102.0), (x0 + 8.2, 102.0), (x0 + 10.4, 107.6), (x0 + 12.0, 113.6), (x0 + 12.2, 120),
                                 (x0 - 1.4, 120), (x0 - 1.4, 113.4), (x0 - .4, 107.4)], R=3.2, spec=.75, groupe=g,
               plis=[{'pts': [(x0 + 6.4, 114), (x0 + 6.4, 119.6)], 'fort': .3}])
        T.ligne([(x0 - .8, 113.8), (x0 + 11.6, 113.8)], 'cuir', 3)
        T.ligne([(x0 + .6, 104), (x0 + 1.4, 111)], 'cuir', -1)
        T.trait('Pieds', 'cuir', [(x0 - .4, 104.6), (x0 + 8.8, 103.6)], 1.6, R=.8, spec=.5, groupe=g + 'sg')
        T.px(x0 + 4, 104, 'argent', 4)
        _cq(T, n0, 'Jambe lointaine' if g == 'sabot_l' else 'Jambe proche')
    # le pan de devant, fendu (il s'ouvre sur la jambe proche)
    T.poly('Corps', 'cuir', [(46.4, 61), (56.0, 61), (58.4, 74), (58.6, 88), (52.6, 90.4), (48.4, 78.0)], R=3.5,
           spec=.5, groupe='pan_devant', plis=[[(52, 64), (55, 86)]])
    couture(T, [(48.4, 77.4), (52.8, 89.4), (58.0, 87.6)], 'cuir', 4)


def epaulettes(T):
    T.poly('Corps', 'cuir', [(30.0, 45.4), (27.6, 38.6), (21.0, 25.0), (32.0, 34.0), (38.4, 36.8), (37.0, 44.6)],
           lisse=True, R=2.5, spec=.85, groupe='corne_epaule_p', plis=[{'pts': [(26.4, 31.4), (33.6, 40.4)], 'fort': -.2}])
    T.poly('Corps', 'cuir', [(56.6, 44.6), (55.2, 36.8), (61.6, 34.0), (73.0, 25.0), (66.6, 38.6), (64.0, 45.4)],
           lisse=True, R=2.5, spec=.85, groupe='corne_epaule_l', plis=[{'pts': [(68.4, 31.0), (61.6, 39.6)], 'fort': -.2}])


def bras_lointain(T):
    n0 = _debut(T)
    T.trait('Bras', 'argent', [(61.6, 42.0, 6.6), (64.0, 54.0, 5.6), (65.2, 66.0, 5.0)], 5, R=2.5, spec=.65,
            groupe='bras_l', plis=[{'pts': [(59, 47), (65.4, 46.4)], 'fort': .22}, {'pts': [(59.8, 50.6), (66, 50)], 'fort': .22},
                                    {'pts': [(60.8, 54.2), (66.8, 53.8)], 'fort': .22}, {'pts': [(61.6, 57.8), (67.4, 57.4)], 'fort': .22}])
    _cq(T, n0, 'Bras lointain')
    n0 = _debut(T)
    bouclier(T, c=(67.6, 62.0), rx=10.6, ry=14.8, mat='argent', mat_creux='cuir', k=1.45)
    griffe(T, poignet=(66.6, 72.0), mat='argent', long=12.6, k=1.45)
    _cq(T, n0, 'Bouclier')


def bras_proche_sabre(T, haut='peau'):
    """Le bras proche nu, le long gant noir ; il brandit le sabre DROIT (le C)."""
    n0 = _debut(T)
    T.trait('Bras', haut, [(33.4, 40.6, 6.4), (30.2, 49.4, 5.8), (28.4, 54.4, 5.4)], 5, lisse=True, R=2.6, amb=.32,
            groupe='bras_p_haut')
    _cq(T, n0, 'Bras proche')
    n0 = _debut(T)
    sabre(T, main=(28.6, 63.0), u=(-0.1, -1.0), long=142, graine=11, courbe_=1.8, k=1.4, nf=28)
    _cq(T, n0, 'Sabre')
    n0 = _debut(T)
    T.trait('Bras', 'cuir', [(28.4, 53.6, 5.8), (28.4, 58.6, 5.4), (28.6, 61.6, 5.0)], 5, R=2.5, spec=.65, groupe='avant_p',
            plis=[[(26, 56.4), (30.8, 56.6)]])
    T.ellipse('Bras', 'cuir', 28.6, 63.0, 3.4, 3.2, R=2, spec=.6, groupe='main_p')
    T.ligne([(27.0, 62.0), (30.4, 62.0)], 'cuir', 1); T.px(28, 61, 'cuir', -2); T.px(29, 61, 'cuir', -3)
    _cq(T, n0, 'Bras proche')


# ============================================================================
# FORME DE BASE : le bas du C, le haut du A
# ============================================================================
def dessin_base(variante=1, sans=()):
    W, H, ox, oy = TOILE
    T = Toile(W, H, ox, oy, RAMPES, aura=AURA)
    cheveux_g(T, dos_bas=98, large=.85)
    bas_c(T)
    # la tunique gris tourterelle drapée (le haut du A), taille fine, ourlet en biais
    T.poly('Corps', 'drape', [(34.0, 37.6), (38.6, 34.8), (44, 34.2), (50, 34.2), (54.8, 35.0), (59.4, 38.0), (57.6, 47),
                              (54.4, 55.4), (55.2, 62), (57.4, 66.6), (53.6, 68.8), (47, 70.4), (41, 73.6),
                              (36.0, 76.4), (34.2, 74.8), (36.4, 66), (38.6, 60), (38.4, 55), (35.4, 47)], R=5, amb=.24,
           dif=.8, groupe='tunique',
           plis=[[(39.8, 62), (38.4, 68), (36.8, 74)], [(43.4, 62), (42.6, 67), (41.6, 72)],
                 [(47.4, 62), (47.4, 66), (46.8, 69.6)], [(51.4, 61), (52.6, 64.6), (53.0, 68)],
                 {'pts': [(38, 40), (44, 44), (51, 43), (57, 39)], 'fort': .16}])
    couture(T, [(35.0, 74.4), (41, 72.0), (47, 69.0), (53.4, 67.6), (56.6, 66)], 'drape', 2, lisse=True)
    # le pan drapé en travers, de l'épaule lointaine à la hanche proche
    T.poly('Corps', 'drape', [(54.6, 34.6), (59.8, 37.6), (57.0, 46), (50.4, 54.6), (43.0, 61.6), (37.6, 64.6),
                              (35.8, 61.8), (38.6, 57.0), (44.6, 49.4), (51.0, 41.0)], R=4, amb=.32, dif=.8,
           groupe='drape_pan', plis=[[(57.4, 39), (49, 50), (40.2, 60)], {'pts': [(59, 42), (52, 51.6), (44, 59.4)], 'fort': .16},
                                     {'pts': [(55.6, 37), (47.6, 46.4), (38.8, 59)], 'fort': .14}])
    # la ceinture (du C) : cuir, boucle d'argent, et le harnais (du A)
    T.poly('Corps', 'cuir', [(37.8, 56.0), (55.0, 56.0), (54.8, 60.8), (38.2, 60.8)], R=2, spec=.6, groupe='ceinture')
    couture(T, [(38.6, 57.0), (54.2, 57.0)], 'argent', 2, pas=2.5)
    T.poly('Corps', 'argent', [(45.0, 56.4), (48.8, 56.4), (48.8, 60.4), (45.0, 60.4)], R=1, spec=.8, groupe='boucle')
    T.px(46, 58, 'cuir', 0); T.px(47, 58, 'cuir', 0)
    T.trait('Corps', 'cuir', [(54.4, 60.4), (55.4, 68.4)], 1.6, R=.8, spec=.5, groupe='bout_ceinture')
    T.trait('Corps', 'cuir', [(35.4, 42.0), (45, 49.0), (55.6, 55.6)], 2.2, R=1, spec=.5, groupe='sangle1')
    T.poly('Corps', 'argent', [(43.6, 46.8), (46.6, 46.8), (46.6, 49.8), (43.6, 49.8)], R=1, spec=.7, groupe='boucle_h')
    T.px(45, 48, 'cuir', 0)
    # le col cheminée de cuir, jusqu'au menton
    T.poly('Corps', 'cuir', [(39.0, 28.8), (43.6, 31.8), (49.6, 32.8), (53.6, 29.4), (55.2, 38.4), (46.6, 40.6),
                             (37.6, 38.8)], R=3, spec=.5, groupe='col',
           plis=[[(41.0, 32.4), (41.4, 38)], [(46, 34.2), (46.2, 39.6)], [(51.4, 32.8), (52.4, 38.4)]])
    epaulettes(T)
    bras_lointain(T)
    tete(T, variante, couronne_base)
    bras_proche_sabre(T)
    n0 = _debut(T)
    T.trait('Bras', 'cuir', [(29.0, 46.2), (34.0, 47.4)], 1.8, R=.8, spec=.55, groupe='bracelet')
    _cq(T, n0, 'Bras proche')
    return _finir(T, sans)


# ============================================================================
# FORME TORSE NU (avant la transformation) : le C complet
# ============================================================================
def dessin_torse(variante=1, sans=()):
    W, H, ox, oy = TOILE
    T = Toile(W, H, ox, oy, RAMPES, aura=AURA)
    cheveux_g(T, dos_bas=98, large=.85)
    bas_c(T)
    # le buste nu : clavicules, pectoraux, sternum
    T.poly('Corps', 'peau', [(34.6, 37.0), (42, 35.0), (51.6, 35.0), (58.6, 37.0), (57.0, 54), (36.4, 54)], R=6,
           amb=.32, groupe='buste')
    T.ligne([(37.4, 38.2), (42.6, 39.4), (45.6, 39.0)], 'peau', 3); T.ligne([(48.4, 39.0), (51.6, 39.4), (56.6, 38.2)], 'peau', 3)
    T.ligne([(37.2, 47.0), (41.4, 48.6), (45.6, 47.8)], 'peau', 3); T.ligne([(48.2, 47.8), (52.4, 48.6), (56.4, 47.0)], 'peau', 3)
    T.ligne([(47.0, 41.0), (47.0, 49.4)], 'peau', 3)
    T.ligne([(38.0, 41.6), (40.4, 44.6)], 'peau', 6); T.ligne([(36.4, 39.6), (36.4, 46)], 'peau', 5)
    # le corset lacé d'argent, taille de guêpe
    T.poly('Corps', 'cuir', [(36.0, 50.4), (41.4, 51.4), (47.0, 53.2), (52.6, 51.4), (58.0, 50.4), (55.4, 57.0),
                             (54.2, 64.4), (39.8, 64.4), (38.6, 57.0)], R=3.5, spec=.7, groupe='corset',
           plis=[[(41.2, 53), (41.8, 63.4)], [(52.6, 53), (52.0, 63.4)], [(38.8, 56), (39.6, 63)], [(55.6, 56), (54.4, 63)]])
    for k in range(5):
        y = 54.4 + k * 1.9
        T.ligne([(45.0, y), (49.0, y + 1.2)], 'argent', 4)
        T.ligne([(49.0, y), (45.0, y + 1.2)], 'argent', 3)
    for y in (54, 56, 58, 60, 62):
        T.px(44, y, 'argent', 5); T.px(50, y, 'argent', 5)
    couture(T, [(36.8, 51.2), (41.4, 52.2), (47, 54.0), (52.6, 52.2), (57.2, 51.2)], 'argent', 2)
    epaulettes(T)
    bras_lointain(T)
    tete(T, variante, couronne_cornes)
    bras_proche_sabre(T)
    return _finir(T, sans)


def _finir(T, sans=()):
    """Les calques du jeu : ce qui reste (tunique, buste, ceinture, épaulettes,
    pan de devant) est le Corps ; les cheveux du dos, le Sabre gardent le leur."""
    connus = ('Pan', 'Jambe lointaine', 'Jambe proche', 'Bras lointain', 'Bouclier', 'Bras proche', 'Tete', 'Sabre',
              'Cheveux dos')
    for f in T.formes:
        if f.calque not in connus: f.calque = 'Corps'
    # sans : le dessin privé de calques (ce qu'un bras cache au repos, pour le jeu)
    if sans:
        T.formes = [f for f in T.formes if f.calque not in sans]
        rc = getattr(T, '_rc', {})
        T.retouches = [r for i, r in enumerate(T.retouches) if rc.get(i) not in sans]
    return T.dessin()
