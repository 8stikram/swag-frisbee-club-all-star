# -*- coding: utf-8 -*-
# SORA en 64x80 (07/10/2026), d'après ses images (Kingdom Hearts 1) : cheveux
# bruns en grosses pointes, yeux bleus ; combinaison ROUGE zippée sous une
# veste NOIRE à capuche doublée de bleu, manches blanches courtes ; chaîne et
# pendentif COURONNE ; deux ceintures bleues, une chaîne d'argent à la
# hanche ; mitaines noires à revers blanc ; short rouge BOUFFANT au genou,
# mollets nus ; les énormes chaussures JAUNES à sangles noires ; la Keyblade
# (posée dans ses poses, hd_sora_poses).
#
# Comme le Gardien et 2Hollis, pour rester dans la D.A. du roster :
#   - le corps de Leon « debout » (hd_leon_debout) ;
#   - la tête de Naruto : ses mèches en pointes passent en BRUN, son bandeau
#     devient la frange de Sora, ses pans de tissu deviennent les grosses
#     pointes qui partent derrière.
import math
import hd_leon_debout as LD, hd_leon

L, H = 64, 80

PAL = {
    # cheveux bruns (les lettres des cheveux de Naruto)
    'E': '#d6a066', 'F': '#a8703c', 'G': '#7e5028', 'H': '#58361a', 'I': '#2e1c0c',
    # la peau et le visage (lettres de Naruto), ses yeux bleus
    'M': '#fce4cc', 'N': '#f3caa4', 'J': '#dba27a', 'K': '#b57a58', 'L': '#6b3a26', '4': '#c47a6a',
    'O': '#ffffff', 'z': '#2f7fe0', 'y': '#8cc8ff', '0': '#1a3a78', '1': '#0a1830', '2': '#2a1c14',
    # la combinaison rouge
    'R': '#ee5446', 'S': '#cc2a26', 'T': '#94181c', 'U': '#5c0a10',
    # la veste noire
    'a': '#4c4c5a', 'b': '#2c2c36', 'c': '#1c1c24', 'd': '#0a0a10',
    # les manches et revers blancs
    'W': '#ffffff', 'X': '#e4e6ec', 'Y': '#b8bcc8', 'Z': '#7c8090',
    # le bleu : doublure de la capuche, ceintures, sangle des mitaines
    'p': '#6a9aec', 'q': '#2f5cc0', 'r': '#1c3a86', 's': '#0e1e4c',
    # l'argent : glissière, chaîne, couronne, boucle
    'h': '#f0f2f6', 'i': '#b0b4bc', 'j': '#6c707a',
    # les chaussures jaunes, leurs sangles, leurs semelles
    'A': '#ffe680', 'B': '#f5c518', 'C': '#c99a0a', 'D': '#7a5a04',
    'k': '#1c1c22', 'l': '#44444e', 'e': '#a4a6ae', 'f': '#5c5e66',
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
# LA TÊTE : celle de Naruto, les cheveux en brun, le bandeau -> la frange
# ---------------------------------------------------------------------------
# la frange : des mèches en pointes qui tombent sur le front (x à partir de 22)
FRANGE = {
    13: (22, "GFFFFFFFFFFFFFFFFGGH"),
    14: (22, "GFEEFFFFEEFFFFEEFGGH"),
    15: (22, "HGFEFFFGFEFFFGFEFGHI"),
    16: (22, " HGFFGHNHGFFGHNHGFGI"),
    17: (22, "  HGFHNNNHGFHNNNHGI "),
    18: (22, "   HGNNNNNHGNNNNNHI "),
    19: (22, "    H      H      I "),
}
# les grosses pointes qui partent derrière la tête : (base haute, base basse, pointe)
POINTES = [((22, 9), (22, 15), (12, 11)), ((22, 13), (22, 20), (11, 19)), ((22, 18), (23, 23), (15, 25))]


def dans_triangle(px, py, a, b, c):
    def s(p1, p2, p3): return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
    d1, d2, d3 = s((px, py), a, b), s((px, py), b, c), s((px, py), c, a)
    return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))


def tete():
    cq = hd_leon.charger_naruto()
    g = [r[:] for r in cq['Tête']]
    for y in range(H):
        for x in range(L):
            # le bandeau (plaque, tissu) et ses pans : partis
            if g[y][x] in 'OPQk56' and y <= 19: g[y][x] = '.'
            if g[y][x] in 'ABCD': g[y][x] = '.'
            if g[y][x] == '3': g[y][x] = 'J' if x >= 36 else 'N'          # les moustaches de Naruto
    for y in range(13, 20):
        for x in range(24, 40):
            if g[y][x] in '.K': g[y][x] = 'N'
    for y, (x0, motif) in FRANGE.items(): plage(g, y, x0, motif)
    # les pointes de derrière
    for a, b, c in POINTES:
        for y in range(min(a[1], b[1], c[1]) - 1, max(a[1], b[1], c[1]) + 2):
            for x in range(min(a[0], b[0], c[0]) - 1, max(a[0], b[0], c[0]) + 2):
                if g[y][x] == '.' and dans_triangle(x + .5, y + .5, a, b, c):
                    g[y][x] = 'F' if y < (a[1] + b[1]) / 2 else 'G'
    for a, b, c in POINTES:
        for y in range(min(a[1], b[1], c[1]) - 1, max(a[1], b[1], c[1]) + 2):
            for x in range(min(a[0], b[0], c[0]) - 1, max(a[0], b[0], c[0]) + 2):
                if g[y][x] in 'FG' and x < 21 and (g[y + 1][x] == '.' or g[y][x - 1] == '.'):
                    g[y][x] = 'I' if g[y + 1][x] == '.' else 'H'
    # (les yeux de Naruto restent : la palette les fait bleu vif)
    # le petit sourire en coin de Sora : la bouche remonte aux deux bouts
    g[25][31] = '4'; g[25][35] = '4'
    return g


# ---------------------------------------------------------------------------
# LE TORSE : le gilet de Leon devient la veste noire ouverte sur la combinaison
# rouge ; son col bleu, la capuche doublée de bleu
# ---------------------------------------------------------------------------
ROUGE = {'W': 'R', 'S': 'S', 'T': 'T', 'U': 'U', 'V': 'U', 'O': 'S', 'h': 'S', 'i': 'T', 'j': 'T'}
NOIR = {'W': 'a', 'S': 'b', 'T': 'c', 'U': 'c', 'V': 'd', 'O': 'b', 'h': 'b', 'i': 'c', 'j': 'c'}
COL_ROUGE = {'X': 'R', 'Y': 'S', 'Z': 'T', 'a': 'U', 'b': 'U'}
COL_BLEU = {'X': 'p', 'Y': 'q', 'Z': 'r', 'a': 's', 'b': 's'}


def torse(leon):
    g = vide()
    for y in range(H):
        for x in range(L):
            ch = leon[y][x]
            if ch == '.': continue
            if y <= 30:
                g[y][x] = (COL_ROUGE if 28 <= x <= 34 else COL_BLEU).get(ch, ch)
            else:
                rouge = 27 <= x <= 35
                g[y][x] = (ROUGE if rouge else NOIR).get(ch, 'b')
                # les sangles du gilet de Leon : effacées
                if y in (38, 41): g[y][x] = 'S' if rouge else 'b'
    # le bord de la veste, de chaque côté de la combinaison
    for y in range(31, 44):
        g[y][26] = 'd'; g[y][36] = 'd'
        g[y][25] = 'a' if g[y][25] != '.' else '.'
    # la glissière, du col à la ceinture
    for y in range(29, 44): g[y][31] = 'h' if y % 2 else 'i'
    # la chaîne autour du cou et la couronne
    for x, y in ((28, 29), (29, 30), (30, 31), (32, 31), (33, 30), (34, 29)): g[y][x] = 'i'
    plage(g, 32, 30, "hih"); plage(g, 33, 30, "iii"); plage(g, 34, 31, "j")
    # les deux ceintures bleues, la boucle d'argent
    for x in range(22, 41):
        if g[44][x] != '.': g[44][x] = 'p'
        if g[45][x] != '.': g[45][x] = 'q'
        if g[46][x] != '.': g[46][x] = 'r'
    plage(g, 44, 27, "hhi"); plage(g, 45, 27, "hji"); plage(g, 46, 27, "iij")
    return g


# ---------------------------------------------------------------------------
# LES BRAS : manches blanches courtes (revers noir), avant-bras nus, mitaines
# noires à revers blanc et sangle bleue
# ---------------------------------------------------------------------------
def bras(leon):
    g = [r[:] for r in leon]
    for y in range(39, 43):                     # la coudière de Leon : effacée
        for x in range(14, 16): g[y][x] = '.'
        if g[y][16] != '.': g[y][16] = 'K'
    for y in range(40, 43):
        for x in range(46, 48): g[y][x] = '.'
        if g[y][45] != '.': g[y][45] = 'L'
    for y in range(H):
        for x in range(L):
            ch = g[y][x]
            if ch == '.': continue
            if y <= 34 or (x >= 40 and y <= 35):       # la manche blanche
                g[y][x] = {'X': 'W', 'Y': 'X', 'Z': 'Y', 'a': 'Z', 'b': 'Z', 'c': 'X', 'd': 'Y', 'e': 'Z'}.get(ch, 'X')
            elif y <= 37 and (x < 40 and y == 35 or x >= 40):   # son revers noir
                g[y][x] = 'c' if ch not in 'ab' else 'd'
            elif y <= 46:                                       # l'avant-bras nu
                g[y][x] = {'P': 'M', 'Q': 'N', 'R': 'J', 'k': 'K', 'q': 'N', 'r': 'N', 's': 'J', 't': 'K'}.get(ch, ch)
            elif y == 47:                                       # le revers blanc de la mitaine
                g[y][x] = {'q': 'W', 'r': 'X', 's': 'Y', 't': 'Z', 'u': 'Z'}.get(ch, 'X')
            elif y <= 49:                                       # la mitaine noire
                g[y][x] = {'q': 'a', 'r': 'b', 's': 'c', 't': 'd', 'u': 'd'}.get(ch, 'b')
    plage(g, 48, 16, "qq"); plage(g, 48, 42, "qq")              # la sangle bleue
    return g


# ---------------------------------------------------------------------------
# LE BAS : short rouge bouffant au genou, mollets nus, chaînette à la hanche
# ---------------------------------------------------------------------------
def rangee(g, y, x0, x1, proche):
    for x in range(x0, x1 + 1):
        if x == x1: c = 'U'
        elif x == x0: c = 'T'
        elif proche and x <= x0 + 2: c = 'R'
        elif x >= x1 - 2 or not proche: c = 'T' if (x >= x1 - 2) else 'S'
        else: c = 'S'
        g[y][x] = c


def jambes():
    g = vide()
    for y in range(47, 60):
        if y <= 52: rangee(g, y, 22, 32, True); rangee(g, y, 33, 41, False)
        else: rangee(g, y, 21, 32, True); rangee(g, y, 33, 42, False)
        g[y][32] = 'U'
        if y >= 55: g[y][32] = '.'
    # les plis du short, et son revers
    for y in range(50, 57):
        g[y][26] = 'T'; g[y][29] = 'T' if y % 3 else 'S'; g[y][37] = 'T'
    for x in range(21, 43):
        if g[58][x] != '.': g[58][x] = 'T'
        if g[59][x] != '.': g[59][x] = 'U'
    # la ceinture qui tombe en travers de la hanche, et la chaînette
    for i, x in enumerate(range(24, 41)):
        y = 47 + i // 6
        g[y][x] = 'q'; g[y + 1][x] = 'r'
    for y in range(47, 58): g[y][40] = 'i' if y % 2 else 'j'
    # les mollets nus
    for y in range(60, 66):
        plage(g, y, 25, "KNNJL"); plage(g, y, 35, "KNJL")
    return g


def chaussure(g, s0, s1):
    """Une énorme chaussure jaune : une tige montante autour de la cheville
    (col noir), un gros bout ROND devant, une sangle noire en biais sur le
    cou-de-pied, la semelle grise."""
    cx, cy, rx, ry = s1 + 4.5, 74.6, 6.6, 3.8
    x0, x1 = s0 - 2, int(cx + rx) + 1
    for y in range(66, 80):
        for x in range(x0, x1 + 1):
            tige = s0 - 1 <= x <= s1 + 2 and 66 <= y <= 77
            bout = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1
            talon = s0 - 2 <= x <= s0 and 73 <= y <= 77
            semelle = y >= 78 and s0 - 2 <= x <= x1
            if not (tige or bout or talon or semelle): continue
            if semelle: c = 'e' if y == 78 else 'f'
            elif y == 66 and tige: c = 'k'
            elif y == 67 and tige: c = 'l'
            else:
                u, v = (x - x0) / (x1 - x0), (y - 68) / 10
                c = 'A' if u * .6 + v * .4 < .3 else 'B' if u * .6 + v * .4 < .62 else 'C'
            g[y][x] = c
    # le contour, plus sombre côté ombre et dessous
    for y in range(66, 78):
        for x in range(x0, x1 + 1):
            if g[y][x] in 'ABC' and (g[y][x + 1] == '.' or g[y - 1][x] == '.' or g[y + 1][x] == '.' or g[y][x - 1] == '.'):
                g[y][x] = 'D' if (g[y][x + 1] == '.' or g[y + 1][x] == '.') else 'C'
    # la sangle noire en biais sur le cou-de-pied, sa boucle d'argent
    for i in range(5):
        x = s1 + i; y = 70 + i // 2
        g[y][x] = 'k'; g[y + 1][x] = 'k'
    g[71][s1 + 2] = 'i'


def pied_proche():
    g = vide()
    chaussure(g, 25, 29)
    return g


def pied_loin():
    g = vide()
    chaussure(g, 35, 38)
    return g


def debout():
    calq = grilles_de_leon()
    t, br = torse(calq['Torse']), bras(calq['Bras'])
    # sous le haut du bras lointain (qui passe DERRIÈRE le buste quand il
    # bouge), le buste ne garde pas de pixel caché d'une autre couleur
    for y in range(H):
        for x in range(38, L):
            if y <= 42 and br[y][x] != '.' and t[y][x] != '.': t[y][x] = '.'
    calques = [('Jambes', jambes()), ('Pied lointain', pied_loin()), ('Pieds', pied_proche()),
               ('Torse', t), ('Bras', br), ('Tête', tete())]
    return LD.assembler(calques, PAL)


if __name__ == '__main__':
    d = debout()
    print(len(d['pal']), 'couleurs')
