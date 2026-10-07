# -*- coding: utf-8 -*-
# 2HOLLIS en 64x80 (29/09/2026), d'après ses images : torse nu pâle, longs
# cheveux PLATINE mouillés (raie au milieu), LA BANDE NOIRE peinte en travers
# des yeux et de l'arête du nez, chaînes fines à pendentifs, pantalon de CUIR
# noir, longue ceinture jaune pâle dont le bout pend, bottes noires, bracelet,
# micro.
#
# Son retour sur le premier jet (dessiné de zéro, filiforme) : « ses cheveux
# sont trop épais pour la forme du visage ; inspire-toi de Naruto, Leon, le
# Gardien pour qu'on reste cohérent à la D.A. ; travaille bien son corps,
# athlétique ». Donc, comme le Gardien :
#   - le corps de Leon « debout » (hd_leon_debout) : les proportions du
#     roster, épaules larges, grosse tête ;
#   - la tête de Naruto (ses grands yeux d'anime), sans ses cheveux ;
#   - un torse NU peint au pixel : pectoraux, tablette, obliques, V ;
#   - des cheveux qui épousent le crâne, puis tombent en mèches fines et
#     mouillées devant les épaules (pas une masse) ;
#   - la bande noire SOUS les sourcils, les yeux dedans.
# Ses poses (hd_2hollis_poses) se posent ensuite sur son squelette.
#
# Puis (29/09) : il a préféré un moment la v1 filiforme, puis tranché : « la
# corpulence du Gardien, de Naruto et de Leon » ; la tête « inspire-toi
# d'eux, mais SURTOUT de ses images ». D'où, sur ce corps :
#   - les cheveux d'après sa photo : les racines mouillées, plaquées et plus
#     foncées sur le crâne, puis de longues mèches FINES qui ondulent chacune
#     à leur rythme, séparées par des jours, aux longueurs inégales ;
#   - LA bande pleine en travers des yeux et de l'arête du nez, effilochée,
#     qui coule ; ses yeux clairs dedans.
import math
import hd_leon_debout as LD, hd_leon

L, H = 64, 80

PAL = {
    # la peau, pâle (les lettres de la tête de Naruto)
    'M': '#fff3ea', 'N': '#f6dccb', 'J': '#e2b8a2', 'K': '#c08c78', 'L': '#6e4034', '4': '#d98f8a',
    # les yeux : blanc, gris clair, pupille ; paupières et sourcils
    'O': '#ffffff', 'y': '#d4dde4', 'z': '#8d9eac', '0': '#3c4a58', '1': '#1c2630', '2': '#3a3026',
    # LA bande noire
    'n': '#141418',
    # les cheveux platine : reflet, base, ombre, creux, trait
    'A': '#fffbe8', 'B': '#f2e6b8', 'C': '#d9c68e', 'D': '#ae9860', 'E': '#6c5a34',
    # le cuir noir du pantalon
    'X': '#5c5c68', 'Y': '#2b2b33', 'Z': '#202027', 'a': '#16161b', 'b': '#060608',
    # les bottes noires
    'q': '#3a3a44', 'r': '#1c1c22', 's': '#141418', 't': '#0d0d11', 'u': '#08080a', 'v': '#030304',
    # la ceinture jaune pâle
    '5': '#fbf4c4', '6': '#e6d690', '7': '#bfa95e', '8': '#6c5e2c',
    # l'argent : chaînes, pendentifs, boucle, bracelet
    'h': '#eceef2', 'i': '#a8acb4', 'j': '#6c707a',
}


def plage(g, y, x0, motif):
    for i, ch in enumerate(motif):
        if ch != ' ': g[y][x0 + i] = ch


def vide():
    return [['.'] * L for _ in range(H)]


# ---------------------------------------------------------------------------
# LA TÊTE : celle de Naruto, sans ses cheveux ni son bandeau (comme le Gardien)
# ---------------------------------------------------------------------------
def visage():
    cq = hd_leon.charger_naruto()
    g = [r[:] for r in cq['Tête']]
    for y in range(H):
        for x in range(L):
            if g[y][x] in 'EFGHIABCDOPQk56' and y <= 19: g[y][x] = '.'
            if g[y][x] in 'ABCD' and x <= 21: g[y][x] = '.'
            if g[y][x] in 'FGHI' and y <= 23 and (x <= 23 or x >= 40): g[y][x] = '.'
            if g[y][x] == '3': g[y][x] = 'J' if x >= 36 else 'N'
    for y in range(11, 20):
        for x in range(24, 40):
            if g[y][x] in '.K': g[y][x] = 'N'
    return g


# La bande noire, au pixel, comme sur ses photos : PLEINE en travers des
# yeux, des tempes et de l'arête du nez, le bord effiloché, qui coule
# dessous ; ses yeux clairs restent dedans (les espaces gardent le dessin).
SOURCILS = {18: (27, "2222   222")}
BANDE = {
    20: (24, "n nn2222n n2222n"),
    21: (24, "nnnn    nnn    n"),
    22: (24, "nnnn    nnn    n"),
    23: (24, "nnnnnnnnnnnnnnnn"),
    24: (25, " nn  n  n nn "),
    25: (26, "n       n"),
}


# Les cheveux, au pixel. La calotte épouse le crâne, raie au milieu, les
# racines mouillées plus foncées ; puis des MÈCHES fines, chacune son
# ondulation, avec des jours entre elles.
CALOTTE = {
    7: [(28, 35)], 8: [(26, 37)], 9: [(24, 39)], 10: [(23, 40)], 11: [(22, 41)], 12: [(21, 42)],
    13: [(20, 29), (33, 42)], 14: [(20, 28), (35, 43)], 15: [(20, 27), (37, 43)], 16: [(20, 26), (38, 43)],
    17: [(20, 25), (39, 43)], 18: [(20, 24), (39, 43)], 19: [(20, 24), (40, 43)],
}
# une mèche : (x de départ, première rangée, dernière rangée, phase de
# l'ondulation, dérive par rangée, largeur)
MECHES = [
    # côté proche : elles passent devant l'épaule et tombent sur la poitrine
    (20, 16, 37, 0.0, -.04, 2), (22, 18, 41, 2.1, .03, 1), (23, 18, 38, 4.0, .08, 2), (19, 19, 32, 1.2, -.08, 1),
    (24, 21, 42, 3.0, .1, 1), (21, 20, 35, 5.1, -.02, 1),
    # côté lointain : derrière la mâchoire, sur l'épaule
    (40, 18, 35, .6, .04, 2), (42, 17, 37, 2.6, .02, 1), (41, 20, 31, 4.4, .08, 1), (43, 18, 33, 1.6, .05, 1),
]


def cheveux(g):
    est = set()
    for y, plages in CALOTTE.items():
        for x0, x1 in plages:
            for x in range(x0, x1 + 1): est.add((x, y))
    raie = {(31, 8), (31, 9), (31, 10), (31, 11), (32, 11), (31, 12)}
    for (x, y) in est:
        # mouillées : plus foncées aux racines (le sommet), plus claires en
        # descendant ; des sillons qui partent de la raie
        u = (x - 20) / 23
        ton = 'D' if y <= 9 else 'C' if y <= 11 else ('B' if u < .55 else 'C')
        if y >= 13 and u < .25: ton = 'A'
        if y >= 9 and ((x < 31 and (x + y) % 3 == 0) or (x > 32 and (y - x) % 3 == 0)): ton = {'A': 'B', 'B': 'C', 'C': 'D', 'D': 'D'}[ton]
        g[y][x] = ton
    for (x, y) in raie: g[y][x] = 'J'
    # les mèches : chacune ondule, la crête de la vague prend la lumière
    for x0, y0, y1, phase, derive, larg in MECHES:
        for y in range(y0, y1 + 1):
            o = math.sin((y - y0) / 2.7 + phase)
            x = int(round(x0 + derive * (y - y0) + .55 * o))
            for k in range(larg):
                ton = 'A' if o > .55 else 'B' if o > -.35 else 'C'
                if k == 1: ton = {'A': 'B', 'B': 'C', 'C': 'D'}[ton]
                if y >= y1 - 1: ton = 'C' if y == y1 - 1 else 'D'          # la pointe
                est.add((x + k, y)); g[y][x + k] = ton
    # le trait seulement côté ombre (à droite et dessous), adouci : pas de
    # contour autour de chaque mèche (ça faisait des dreadlocks)
    for (x, y) in est:
        if (x, y) in raie or y < 7: continue
        if ((x + 1, y) not in est and g[y][x + 1] == '.') or ((x, y + 1) not in est and g[y + 1][x] == '.'):
            if y <= 12: g[y][x] = 'E'
            elif g[y][x] in 'AB': g[y][x] = 'C'
    return g


def tete():
    g = visage()
    g = cheveux(g)
    for bloc in (SOURCILS, BANDE):
        for y, (x0, motif) in bloc.items(): plage(g, y, x0, motif)
    return g


# ---------------------------------------------------------------------------
# LE TORSE NU, athlétique, peint au pixel (la lumière en haut à gauche)
# ---------------------------------------------------------------------------
TORSE = {  # y : (x0, x1)
    27: (28, 34), 28: (28, 34), 29: (27, 35), 30: (23, 39), 31: (21, 41), 32: (21, 41), 33: (21, 40),
    34: (21, 40), 35: (21, 41), 36: (22, 40), 37: (22, 40), 38: (22, 40), 39: (23, 39), 40: (23, 39),
    41: (23, 39), 42: (23, 39), 43: (23, 39), 44: (23, 40), 45: (23, 40), 46: (23, 40), 47: (24, 40),
}
CX = 31      # la ligne blanche, au milieu du buste


def torse():
    g = vide()
    for y, (x0, x1) in TORSE.items():
        for x in range(x0, x1 + 1):
            c = 'N'
            if x >= x1 - 2: c = 'J'                                   # le flanc à l'ombre
            if y <= 29 and x >= 32: c = 'J'                           # l'ombre du menton sur le cou
            if 31 <= y <= 35 and 23 <= x <= 28: c = 'M'               # le pectoral proche, dans la lumière
            if x == x0: c = 'K'
            if x == x1: c = 'L'
            g[y][x] = c
    # les clavicules et le creux entre les pectoraux
    for x in range(24, 30): g[31][x] = 'J'
    for x in range(33, 38): g[31][x] = 'J'
    for y in range(32, 36): g[y][CX] = 'J'
    # le bas des pectoraux, qui remonte vers les aisselles
    plage(g, 35, 23, "J    J")
    plage(g, 36, 24, "JKKKJ")
    plage(g, 35, 33, "J    J")
    plage(g, 36, 34, "JKKKJ")
    plage(g, 34, 25, "4"); plage(g, 34, 36, "4")                     # les tétons, discrets
    # la tablette, sèche mais discrète (un corps fin, pas un culturiste) :
    # des carreaux éclairés, des creux à peine plus sombres, la ligne
    # blanche, les obliques ; ça faisait une grille de briques en trait foncé
    for y0 in (37, 40, 43):
        plage(g, y0, 27, "MN   NN")
        plage(g, y0 + 1, 27, "NN   NJ")
        if y0 < 43: plage(g, y0 + 2, 27, " JJ JJ ")
    for y in range(37, 45): g[y][CX] = 'J'
    for y in range(38, 45): g[y][25] = 'J'; g[y][36] = 'J'
    # le nombril, et le V qui file sous la ceinture
    g[44][CX] = 'K'
    plage(g, 44, 26, "J"); plage(g, 44, 35, "J")
    plage(g, 45, 27, "K"); plage(g, 45, 34, "K")
    # les chaînes : deux, fines, un petit pendentif chacune
    for x, y in ((27, 29), (28, 30), (29, 31), (30, 32), (32, 32), (33, 31), (34, 30), (35, 29)): g[y][x] = 'i'
    plage(g, 33, 31, "h"); plage(g, 34, 31, "i")
    for x, y in ((26, 30), (27, 31), (27, 32), (28, 33), (29, 34), (30, 35), (32, 35), (33, 34), (34, 33),
                 (35, 32), (35, 31), (36, 30)): g[y][x] = 'j'
    plage(g, 36, 31, "h"); plage(g, 37, 30, "hih"); plage(g, 38, 31, "i")
    # la ceinture jaune, taille basse, sa boucle d'argent
    plage(g, 46, 23, "56666666666666667")
    plage(g, 47, 24, "7777777777777777")
    plage(g, 46, 28, "hhi"); plage(g, 47, 28, "hij")
    return g


def ceinture_qui_pend(g):
    """Le bout de la ceinture, passé dans la boucle, qui tombe devant la cuisse
    proche, percé de trous (sa 6e image)."""
    for y in range(48, 60):
        plage(g, y, 29, "67" if y % 3 else "86")
    plage(g, 60, 29, "7")


# ---------------------------------------------------------------------------
# LES BRAS NUS : ceux de Leon, la peau à la place des manches
# ---------------------------------------------------------------------------
PEAU_DES_MANCHES = {'X': 'M', 'Y': 'N', 'Z': 'J', 'a': 'K', 'b': 'L', 'P': 'M', 'Q': 'N', 'R': 'J', 'k': 'K',
                    'q': 'N', 'r': 'N', 's': 'J', 't': 'K', 'u': 'L', 'c': 'N', 'd': 'J', 'e': 'K'}


def bras(sien):
    g = [r[:] for r in sien]
    for y in range(H):
        for x in range(L):
            if g[y][x] in PEAU_DES_MANCHES: g[y][x] = PEAU_DES_MANCHES[g[y][x]]
    # la bosse du coude de Leon (une coudière) : effacée, le bras reste net
    for y in range(39, 43):
        for x in range(14, 16): g[y][x] = '.'
        if g[y][16] != '.': g[y][16] = 'K'
    for y in range(40, 43):
        for x in range(46, 48): g[y][x] = '.'
        if g[y][45] != '.': g[y][45] = 'L'
    # le bracelet d'argent au poignet proche
    plage(g, 49, 15, " hhij")
    return g


# ---------------------------------------------------------------------------
# LE BAS : le pantalon de Leon en cuir noir, sans étui ni genouillères ; les
# rangers en bottes noires
# ---------------------------------------------------------------------------
def jambes():
    g = LD.jambes()
    for y in range(49, 63):
        for x in range(18, 23): g[y][x] = '.'
    for y in (53, 56):
        for x in range(23, 31): g[y][x] = 'X' if x == 24 else 'Y'
        g[y][23] = 'Z'; g[y][29] = 'a'; g[y][30] = 'b'
    for y in range(H):
        for x in range(L):
            if g[y][x] in 'qrstu': g[y][x] = {'q': 'X', 'r': 'Y', 's': 'Z', 't': 'Z', 'u': 'a'}[g[y][x]]
    # le cuir ample : il s'évase et casse sur les bottes
    for y in range(63, 71):
        for x0 in (23, 33):
            if g[y][x0] == '.': g[y][x0] = 'Z'
        for x1 in (31, 40):
            if g[y][x1] == '.': g[y][x1] = 'b'
    ceinture_qui_pend(g)
    return g


def pieds():
    return LD.pieds()


def debout():
    d = LD.debout()
    calq = {c['nom']: [['.'] * L for _ in range(H)] for c in d['calques']}
    for c in d['calques']:
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': calq[c['nom']][int(y)][x] = ch
    calques = [('Jambes', jambes()), ('Pieds', pieds()), ('Torse', torse()), ('Bras', bras(calq['Bras'])),
               ('Tête', tete())]
    return LD.assembler(calques, PAL)


if __name__ == '__main__':
    d = debout()
    print(len(d['pal']), 'couleurs')
