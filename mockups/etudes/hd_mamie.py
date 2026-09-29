# -*- coding: utf-8 -*-
# MAMIE TRAYETTE en 64x80 (29/09/2026), d'après son image de référence (une
# mamie soldat en pixel art : bonnet vert en laine, boucles blanches, lunettes,
# treillis camouflé, rangers olive, Thompson à chargeur camembert) et ses choix :
#   - silhouette VOÛTÉE, un peu petite et trapue ;
#   - tommy gun dans le dos, bonnet militaire ;
#   - trois poses proposées (hd_mamie_poses.py).
# Plus le bandana rouge de son sprite (le reste du Petit Chaperon Rouge).
#
# Le corps repart de Leon « debout » (membres droits, faciles à poser), RAC-
# COURCI de 6 lignes (jambes et buste), puis réhabillé ; la voûte vient de
# son squelette (hd_anim_mamie.py). Sa tête est neuve, sur la construction du
# visage de Naruto (comme Leon).
import math
import hd_leon_debout as LD, hd_leon

L, H = 64, 80

PAL = {
    # treillis olive (lettres de la chemise/pantalon de Leon) et camouflage
    'X': '#8c9a5c', 'Y': '#63713c', 'Z': '#4a552b', 'a': '#343c1e', 'b': '#1e2311',
    'e': '#7c5c36', 'f': '#553b20', '9': '#1b1c14',
    # peau (âgée : un peu plus rosée), rides, lèvres
    'J': '#dba27a', 'K': '#b57a58', 'L': '#6b3a26', 'M': '#fce4cc', 'N': '#f3caa4', '2': '#8a5a44', '4': '#a8645a',
    # yeux gris-bleu derrière les lunettes
    'O': '#ffffff', 'z': '#6a7f96', 'y': '#a9bccf', '1': '#1f2630', '0': '#40506a',
    # cheveux blancs bouclés
    'P': '#ffffff', 'Q': '#e3e5ea', 'R': '#b8bcc6', 'k': '#7d828e',
    # bonnet de laine vert
    'W': '#7b9862', 'S': '#5d7a4a', 'T': '#46603a', 'U': '#33482a', 'V': '#1d2a17',
    # lunettes, bandana
    'I': '#1a1614', 'c': '#c23a3a', 'd': '#8a2226', 'G': '#4a4440',   # G : la monture fine des lunettes
    # rangers olive
    'q': '#a09560', 'r': '#7c7349', 's': '#5d5636', 't': '#423d27', 'u': '#2a2718', 'v': '#16140c',
    # ceinturon
    'm': '#2a2c24', 'n': '#15160f', 'i': '#9a9ea6', 'j': '#5a5e66',
    # le tommy gun : bois, acier
    'g': '#6e4222', 'h': '#a06a3a', 'A': '#3a3d44', 'B': '#23252b', 'C': '#8a8f99', 'D': '#0f1013',
}

# ---------------------------------------------------------------------------
# Les lignes : le corps de Leon raccourci — 3 lignes de cuisse (52-54) et 3 de
# tibia (64-66) disparaissent ; tout ce qui est au-dessus descend d'autant.
# ---------------------------------------------------------------------------
def nouvelle_ligne(y):
    if y <= 51: return y + 6
    if 52 <= y <= 54: return None
    if 55 <= y <= 63: return y + 3
    if 64 <= y <= 66: return None
    return y


def raccourcir(g):
    out = [['.'] * L for _ in range(H)]
    for y in range(H):
        ny = nouvelle_ligne(y)
        if ny is None: continue
        for x in range(L):
            if g[y][x] != '.': out[ny][x] = g[y][x]
    return out


def remap(g, table, zone=lambda x, y: True):
    for y in range(H):
        for x in range(L):
            if g[y][x] in table and zone(x, y): g[y][x] = table[g[y][x]]


def peindre(g, x0, y0, rows, sur=None):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch in ' ': continue
            x, y = x0 + i, y0 + j
            if 0 <= x < L and 0 <= y < H and (sur is None or g[y][x] in sur): g[y][x] = ch


# Le camouflage : des taches irrégulières (brun, brun sombre, noir, olive
# clair), placées une fois pour toutes — un tirage FIXE, pour que le dessin
# ne change pas d'une fabrication à l'autre.
def taches():
    out, s = [], 7
    for _ in range(64):
        s = (s * 1103515245 + 12345) & 0x7fffffff; x = 12 + s % 40
        s = (s * 1103515245 + 12345) & 0x7fffffff; y = 30 + s % 44
        s = (s * 1103515245 + 12345) & 0x7fffffff; r = 1.0 + (s % 100) / 70
        # le vert domine (comme sur son image) : olive clair, brun, noir
        s = (s * 1103515245 + 12345) & 0x7fffffff; t = 'XXXeef99'[s % 8]
        s = (s * 1103515245 + 12345) & 0x7fffffff; inc = (s % 100) / 100 * math.pi
        out.append((x, y, r, t, inc))
    return out
TACHES = taches()


def camoufler(g):
    for y in range(H):
        for x in range(L):
            if g[y][x] not in 'XYZ': continue
            for (cx, cy, r, t, inc) in TACHES:
                dx, dy = x + .5 - cx, y + .5 - cy
                u = dx * math.cos(inc) + dy * math.sin(inc)
                v = -dx * math.sin(inc) + dy * math.cos(inc)
                if (u / (r * 1.6)) ** 2 + (v / r) ** 2 <= 1:
                    # la tache suit le modelé : plus sombre dans l'ombre
                    g[y][x] = {'e': 'f', 'f': 'f', '9': '9', 'X': 'Y'}[t] if g[y][x] == 'Z' else t
                    break


# ---------------------------------------------------------------------------
# LA TÊTE : bonnet de laine côtelé à revers, boucles blanches qui dépassent,
# lunettes, sourcils blancs, rides. Dessinée aux coordonnées de Naruto, puis
# descendue de 6 lignes avec le reste.
# ---------------------------------------------------------------------------
BONNET = {7: (27, 35), 8: (25, 37), 9: (23, 39), 10: (22, 40), 11: (21, 41), 12: (21, 41), 13: (20, 42), 14: (20, 42),
          15: (20, 42), 16: (20, 42)}
BOUCLES = {15: [(18, 20), (42, 44)], 16: [(17, 20), (42, 44)], 17: [(17, 24), (39, 44)], 18: [(17, 23), (40, 44)],
           19: [(17, 23), (40, 43)], 20: [(18, 23), (40, 42)], 21: [(18, 23), (40, 41)], 22: [(19, 22)], 23: [(20, 22)]}


def tete():
    cq = hd_leon.charger_naruto()
    g = [r[:] for r in cq['Tête']]
    for y in range(H):
        for x in range(L):
            if g[y][x] in 'EFGHIABCDOPQk56' and y <= 19: g[y][x] = '.'
            if g[y][x] in 'ABCD' and x <= 21: g[y][x] = '.'
            if g[y][x] in 'FGHI' and y <= 23 and (x <= 23 or x >= 40): g[y][x] = '.'
            if g[y][x] == '3': g[y][x] = 'J' if x >= 36 else 'N'
    for y in range(14, 20):
        for x in range(24, 40):
            if g[y][x] in '.K': g[y][x] = 'N'
    # le bonnet : côtes verticales, revers en bas
    for y, (x0, x1) in BONNET.items():
        for x in range(x0, x1 + 1):
            if y >= 15: g[y][x] = 'W' if y == 15 else 'T'
            else:
                l = 1 - ((x - 20) / 22 * .6 + (y - 7) / 9 * .4)
                g[y][x] = ('S' if l > .55 else 'T' if l > .3 else 'U')
                if x % 2 == 0: g[y][x] = {'S': 'T', 'T': 'U', 'U': 'V'}[g[y][x]]
        g[y][x0] = g[y][x1] = 'V'
    for x in range(26, 37): g[6][x] = 'V' if x in (26, 36) else 'U'   # le haut arrondi
    # les boucles blanches, bosselées
    for y, plages in BOUCLES.items():
        for x0, x1 in plages:
            for x in range(x0, x1 + 1):
                bord = x in (x0, x1) or y in (15, 23)
                g[y][x] = 'R' if bord else ('P' if (x + y) % 3 == 0 else 'Q')
                if (x * 3 + y * 5) % 7 == 0: g[y][x] = 'k'
    # les sourcils blancs (à la place des cils sombres du haut) et les lunettes
    for x in list(range(28, 32)) + list(range(35, 39)):
        if g[20][x] == '2': g[19][x] = 'Q'
    # des lunettes fines : la monture en haut et sur les côtés, le verre
    # laisse voir les yeux
    for (x0, x1) in ((27, 32), (34, 39)):
        for x in range(x0, x1 + 1): g[19][x] = 'G'
        for y in range(19, 23): g[y][x0] = g[y][x1] = 'G'
    g[20][33] = 'G'                                                     # le pont
    # quelques rides : pattes d'oie, sillons, bouche pincée
    for (x, y) in ((26, 21), (26, 22), (40, 21), (30, 24), (29, 25), (36, 25), (37, 24)):
        if g[y][x] in 'NJM': g[y][x] = 'K'
    for x in range(32, 36):
        if g[26][x] == '4': g[26][x] = '2'
    return g


# ---------------------------------------------------------------------------
# Le tommy gun (Thompson à chargeur camembert), dessiné à plat, canon à
# droite. Il sert dans le dos (tourné) et en main (pose C, et son ultime).
# ---------------------------------------------------------------------------
TOMMY = [
    "..........DAAAAAAAAAAAAAAAD.",
    "hhhg....DBACCBCBCBCBCBCBAAD.",
    "hggggggDBAAAAAAAAgggghgD....",
    "hggg...DD.BCCB..DghhgD......",
    "gg......D.BCCCB..DggD.......",
    "..........BCCCCB............",
    "..........BBCCBB............",
    "...........BBBB.............",
]


def tourner(motif, angle, miroir=False):
    """Le motif tourné (RotSprite léger : Scale2x x2, puis au plus proche)."""
    import hd_anim as A
    h, w = len(motif), len(motif[0])
    g = [list(r[::-1] if miroir else r) for r in motif]
    g4 = A.scale2x(A.scale2x(g, w, h), 2 * w, 2 * h)
    co, si = math.cos(angle), math.sin(angle)
    cx, cy = w / 2, h / 2
    R = int(math.hypot(w, h) / 2) + 2
    out = {}
    for v in range(-R, R + 1):
        for u in range(-R, R + 1):
            x = co * (u + .5) + si * (v + .5) + cx
            y = -si * (u + .5) + co * (v + .5) + cy
            gx, gy = int(math.floor(x * 4)), int(math.floor(y * 4))
            if 0 <= gx < 4 * w and 0 <= gy < 4 * h and g4[gy][gx] != '.':
                out[(u, v)] = g4[gy][gx]
    return out


def arme_dans_le_dos():
    g = [['.'] * L for _ in range(H)]
    # en bandoulière : canon vers le haut, au-dessus de l'épaule proche
    for (u, v), ch in tourner(TOMMY, math.radians(58), miroir=True).items():
        x, y = 19 + u, 43 + v
        if 0 <= x < L and 0 <= y < H: g[y][x] = ch
    return g


# ---------------------------------------------------------------------------
# LE CORPS, réhabillé.
# ---------------------------------------------------------------------------
def torse(leon):
    g = raccourcir(leon)
    # le gilet de Leon devient la veste de treillis ; ses lettres R.P.D. aussi
    remap(g, {'W': 'X', 'S': 'Y', 'T': 'Z', 'U': 'a', 'V': 'b', 'O': 'Y'})
    # ceinturon sombre, boucle d'acier
    for y in (52, 53):
        for x in range(L):
            if g[y][x] != '.': g[y][x] = 'm' if y == 52 else 'n'
    remap(g, {'h': 'i', 's': 'n'})
    camoufler(g)
    # deux poches de poitrine, rabats sombres
    for x in list(range(24, 29)) + list(range(33, 38)):
        if g[38][x] != '.': g[38][x] = 'b'
    # le bandana rouge noué au cou
    peindre(g, 28, 36, ["dccccd", " dccd ", "  dd  "])
    return g


def bras(leon):
    g = raccourcir(leon)
    remap(g, {'P': 'X', 'Q': 'Y', 'R': 'Z', 'k': 'a'})
    # l'écusson de Leon devient celui du treillis (galons sombres)
    remap(g, {'c': 'q', 'd': 'a', 'e': 'b'})
    # mitaines et coudières : les mains nues, le reste en treillis
    remap(g, {'q': 'M', 'r': 'N', 's': 'J', 't': 'K', 'u': 'L'}, lambda x, y: y >= 53)
    remap(g, {'q': 'X', 'r': 'Y', 's': 'Z', 't': 'a', 'u': 'b'}, lambda x, y: y < 53)
    camoufler(g)
    return g


def jambes(leon):
    g = raccourcir(leon)
    # ni étui, ni sangles, ni genouillères : le pantalon de treillis
    for y in range(H):
        for x in range(17, 23):
            if g[y][x] != '.' and x <= 22 and 55 <= y <= 64: g[y][x] = '.'
    remap(g, {'q': 'X', 'r': 'Y', 's': 'Y', 't': 'Z', 'u': 'a', 'i': 'Y', 'j': 'Z'})
    camoufler(g)
    return g


def pieds(leon):
    return raccourcir(leon)          # les rangers de Leon, repeintes olive par la palette


def debout():
    d = LD.debout()
    calq = {c['nom']: [['.'] * L for _ in range(H)] for c in d['calques']}
    for c in d['calques']:
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': calq[c['nom']][int(y)][x] = ch
    t = raccourcir(tete())
    calques = [('Arme', arme_dans_le_dos()), ('Jambes', jambes(calq['Jambes'])), ('Pieds', pieds(calq['Pieds'])),
               ('Torse', torse(calq['Torse'])), ('Bras', bras(calq['Bras'])), ('Tête', t)]
    return LD.assembler(calques, PAL)


if __name__ == '__main__':
    print(len(debout()['pal']), 'couleurs')
