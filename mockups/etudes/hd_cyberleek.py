# -*- coding: utf-8 -*-
# CYBERLEEK en 64x80 (07/10/2026), d'après son sprite : un POIREAU en armure
# tactique. Sa tête EST un poireau : un fût pâle qui s'évase jusqu'aux
# lunettes (la visière cyan sur monture navy), le sourire cyan, et le
# feuillage vert qui part vers le haut et sur la droite. Tout le bas est une
# armure bleue : épaulières et genouillères navy, plastron sombre au cœur
# cyan, liserés cyan, et les MAINS qui luisent.
# D'après son image (07/10) : de GRANDES feuilles qui montent et se
# courbent vers la droite, des LUNETTES DE SOLEIL noires sous des sourcils
# froncés, une petite bouche en « w », le col bleu montant de l'armure.
# Comme le Gardien, 2Hollis et Sora : le corps de Leon « debout »
# (hd_leon_debout), réhabillé ; la tête est dessinée ici, au pixel.
import math
import hd_leon_debout as LD

L, H = 64, 80

PAL = {
    # le navy des plaques et de la monture
    'a': '#34467a', 'b': '#1c2850', 'c': '#121a38', 'd': '#070b18',
    # le bleu vif de l'armure
    'B': '#5a98ff', 'C': '#2a6ef0', 'D': '#1a4cb8', 'E': '#143a92',
    # le cyan lumineux : verres, liserés, cœur, mains, sourire
    'h': '#e8fdff', 'i': '#4fe8ff', 'j': '#1fa8d0',
    # le fût du poireau (vert pâle, comme dans le jeu : en crème il se
    # confondait avec le reste du visage)
    'W': '#f6fbe0', 'X': '#dfeaa6', 'Y': '#bccf82', 'Z': '#8fa25c', '0': '#4a5a2a',
    # les feuilles
    'L': '#b6f07a', 'M': '#8fe04a', 'N': '#5cb836', 'O': '#3f9b2e', '1': '#1e5a14',
}


def plage(g, y, x0, motif):
    for i, ch in enumerate(motif):
        if ch != ' ': g[y][x0 + i] = ch


def vide():
    return [['.'] * L for _ in range(H)]


def grilles_de_leon():
    d = LD.debout()
    calq = {c['nom']: vide() for c in d['calques']}
    for c in d['calques']:
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': calq[c['nom']][int(y)][x] = ch
    return calq


# ---------------------------------------------------------------------------
# LA TÊTE : le fût du poireau, ses lunettes, son sourire, son feuillage
# ---------------------------------------------------------------------------
# le fût, rangée par rangée : (x0, x1) — étroit en haut, il s'évase jusqu'aux
# lunettes puis se resserre en cou
FUT = {y: (26, 37) for y in range(11, 16)}     # un fût DROIT : un poireau, pas un oignon
FUT.update({16: (25, 38), 17: (25, 38), 18: (25, 38), 19: (25, 38), 20: (25, 38), 21: (25, 38), 22: (25, 38),
            23: (26, 37), 24: (26, 37), 25: (26, 37), 26: (27, 36), 27: (27, 36), 28: (28, 35), 29: (28, 35)})
# les feuilles : une nervure (ligne brisée) et une largeur qui s'affine
FEUILLES = [
    ([(29.0, 13.0), (28.6, 7.0), (30.6, 2.6), (34.6, 0.4)], 5.0),                  # celle de derrière
    ([(31.6, 13.0), (32.0, 6.4), (36.0, 2.0), (42.0, .6), (48.0, 2.2), (51.6, 5.6)], 6.6),   # la grande, courbée à droite
    ([(34.6, 13.0), (37.4, 8.0), (43.0, 5.6), (49.0, 7.0), (52.6, 10.4)], 5.4),     # la seconde, qui retombe
]


def dist_seg(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy), t


def feuille(g, pts, larg):
    """Une feuille de poireau : un ruban qui s'affine, plus clair côté lumière."""
    segs = list(zip(pts, pts[1:]))
    n = len(segs)
    est = set()
    for y in range(0, 16):
        for x in range(14, 58):
            cx, cy = x + .5, y + .5
            for i, ((ax, ay), (bx, by)) in enumerate(segs):
                d, t = dist_seg(cx, cy, ax, ay, bx, by)
                k = (i + t) / n                      # 0 à la base, 1 au bout
                r = larg / 2 * (1 - .55 * k)
                if d <= r:
                    # côté lumière (haut-gauche de la nervure) : clair
                    vx, vy = bx - ax, by - ay
                    cote = (cx - ax) * vy - (cy - ay) * vx
                    g[y][x] = 'L' if cote < -.3 else 'M' if cote < .4 else 'N'
                    est.add((x, y)); break
    for (ax, ay), (bx, by) in segs:
        for k in range(12):
            t = k / 11
            x, y = int(ax + (bx - ax) * t), int(ay + (by - ay) * t)
            if (x, y) in est: g[y][x] = 'O'
    for (x, y) in est:
        if (x + 1, y) not in est and g[y][x + 1] == '.' or (x, y + 1) not in est and g[y + 1][x] == '.':
            g[y][x] = '1' if g[y][x] != 'L' else 'O'
    return est


def tete():
    g = vide()
    for f, larg in FEUILLES: feuille(g, f, larg)
    for y, (x0, x1) in FUT.items():
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0)
            c = 'W' if u < .3 else 'X' if u < .72 else 'Y'
            if y <= 13: c = 'M' if u < .5 else 'N'                                # le vert gagne le haut du fût
            if x == x0: c = 'Y' if y > 13 else 'N'
            if x == x1: c = '0' if y > 13 else '1'
            g[y][x] = c
    for x in range(FUT[29][0], FUT[29][1] + 1): g[29][x] = 'Z'                 # l'ombre sous le menton
    # les sourcils froncés, qui descendent vers le milieu
    plage(g, 15, 27, "cc      cc")
    plage(g, 16, 28, " cc  cc ")
    # les lunettes de soleil noires, au pixel, un reflet sur chaque verre
    plage(g, 17, 25, "dddddddddddddd")
    plage(g, 18, 26, "dadddddddadd")
    plage(g, 19, 27, "ddddd ddddd")
    plage(g, 20, 28, "ddd   ddd")
    # la petite bouche en « w »
    plage(g, 23, 30, "c  c  c")
    plage(g, 24, 31, "cc cc")
    return g


# ---------------------------------------------------------------------------
# L'ARMURE : le gilet de Leon devient le plastron (navy au milieu, au cœur
# cyan ; bleu vif sur les flancs), ses manches les épaulières et les
# brassards, son pantalon l'armure des jambes
# ---------------------------------------------------------------------------
NAVY = {'W': 'a', 'S': 'b', 'T': 'b', 'U': 'c', 'V': 'd', 'O': 'b', 'h': 'b', 'i': 'c', 'j': 'c'}
BLEU = {'W': 'B', 'S': 'C', 'T': 'D', 'U': 'E', 'V': 'd', 'O': 'C', 'h': 'C', 'i': 'D', 'j': 'D'}
COL = {'X': 'a', 'Y': 'b', 'Z': 'c', 'a': 'd', 'b': 'd'}


def torse(leon):
    g = vide()
    for y in range(H):
        for x in range(L):
            ch = leon[y][x]
            if ch == '.': continue
            if y <= 30: g[y][x] = {'X': 'B', 'Y': 'C', 'Z': 'D', 'a': 'E', 'b': 'd'}.get(ch, 'C')
            else:
                g[y][x] = (NAVY if 26 <= x <= 36 else BLEU).get(ch, 'C')
                if y in (38, 41) and not (26 <= x <= 36): g[y][x] = 'C'
    # les liserés cyan au bord du plastron
    for y in range(31, 47):
        if g[y][25] != '.': g[y][25] = 'j'
        if g[y][37] != '.': g[y][37] = 'j'
    # le cœur cyan, au milieu du plastron
    plage(g, 33, 30, " ij ")
    plage(g, 34, 30, "ihhj")
    plage(g, 35, 30, "ihhj")
    plage(g, 36, 30, " jj ")
    # la ceinture navy, sa boucle cyan
    for x in range(L):
        for y in (45, 46):
            if g[y][x] != '.': g[y][x] = 'c' if y == 45 else 'd'
    plage(g, 45, 30, "ii"); plage(g, 46, 30, "jj")
    return g


def bras(leon):
    g = [r[:] for r in leon]
    for y in range(39, 43):                     # la coudière de Leon : effacée
        for x in range(14, 16): g[y][x] = '.'
        if g[y][16] != '.': g[y][16] = 'E'
    for y in range(40, 43):
        for x in range(46, 48): g[y][x] = '.'
        if g[y][45] != '.': g[y][45] = 'd'
    for y in range(H):
        for x in range(L):
            ch = g[y][x]
            if ch == '.': continue
            if y <= 36:                                                  # l'épaulière navy
                g[y][x] = {'X': 'a', 'Y': 'b', 'Z': 'c', 'a': 'd', 'b': 'd', 'c': 'a', 'd': 'b', 'e': 'c'}.get(ch, 'b')
            elif y <= 46:                                                # le brassard bleu
                g[y][x] = {'P': 'B', 'Q': 'C', 'R': 'D', 'k': 'E', 'q': 'C', 'r': 'C', 's': 'D', 't': 'E'}.get(ch, 'C')
            elif y <= 49:                                                # le poignet navy, son liseré
                g[y][x] = 'i' if y == 47 else {'q': 'a', 'r': 'b', 's': 'c', 't': 'd', 'u': 'd'}.get(ch, 'b')
            else:                                                        # les mains, vert pâle comme le fût (son image)
                g[y][x] = {'N': 'X', 'J': 'Y', 'K': 'Z', 'L': '0', 'M': 'W'}.get(ch, 'X')
    return g


def jambes():
    g = LD.jambes()
    for y in range(49, 63):                     # l'étui de Leon : effacé
        for x in range(18, 23): g[y][x] = '.'
    for y in (53, 56):
        for x in range(23, 31): g[y][x] = 'X' if x == 24 else 'Y'
        g[y][23] = 'Z'; g[y][29] = 'a'; g[y][30] = 'b'
    for y in range(H):
        for x in range(L):
            ch = g[y][x]
            if ch == '.': continue
            if ch in 'qrstu': g[y][x] = {'q': 'a', 'r': 'b', 's': 'c', 't': 'c', 'u': 'd'}[ch]     # genouillères navy
            else: g[y][x] = {'X': 'B', 'Y': 'C', 'Z': 'D', 'a': 'E', 'b': 'd'}.get(ch, 'C')
    # les liserés cyan le long des jambes
    for y in range(49, 70):
        for x0 in range(L):
            if g[y][x0] != '.': g[y][x0 + 1] = 'j' if 48 < y < 56 or 63 < y else g[y][x0 + 1]; break
    return g


def pieds():
    g = LD.pieds()
    for y in range(H):
        for x in range(L):
            if g[y][x] != '.': g[y][x] = {'q': 'a', 'r': 'b', 's': 'c', 't': 'd', 'u': 'd', 'v': 'd'}.get(g[y][x], 'b')
    for y in range(H):                          # le liseré cyan de la semelle
        for x in range(L):
            if g[y][x] == 'd' and y == 77: g[y][x] = 'j'
    return g


def debout():
    calq = grilles_de_leon()
    t, br = torse(calq['Torse']), bras(calq['Bras'])
    for y in range(H):
        for x in range(38, L):
            if y <= 42 and br[y][x] != '.' and t[y][x] != '.': t[y][x] = '.'
    # le col montant de l'armure, évasé autour du pied du poireau
    col = {25: (24, "BC          CD"), 26: (24, "BCC        CCD"), 27: (24, "BCCD      DCCD"), 28: (25, "CD        DC")}
    for y, (x0, motif) in col.items():
        for i, ch in enumerate(motif):
            if ch != ' ': t[y][x0 + i] = ch
    te = tete()
    for y in col:
        for x in range(L):
            if t[y][x] != '.' and te[y][x] != '.' and x in (24, 25, 26, 36, 37, 38): te[y][x] = '.'
    calques = [('Jambes', jambes()), ('Pieds', pieds()), ('Torse', t), ('Bras', br), ('Tête', te)]
    return LD.assembler(calques, PAL)


if __name__ == '__main__':
    d = debout()
    print(len(d['pal']), 'couleurs')
