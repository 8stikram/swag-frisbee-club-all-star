# -*- coding: utf-8 -*-
# LE GARDIEN ÉTERNEL DE LA FRICADELLE en 64x80 (29/09/2026).
# « Pars de son sprite » (pas d'images) ; « même les vêtements, pas obligé de
# les suivre à la lettre ». Ce qu'on garde de son sprite 16x20 : super-héros
# saucisse, combinaison noire, armure blanche, fricadelles DORÉES posées comme
# des plaques d'armure (la seule couleur chaude : ce qu'on voit de loin),
# cheveux noirs avec l'accroche-cœur sur le front, yeux roses du dieu.
#
# Précisé ensuite par lui : la tenue s'inspire de la fricadelle ET du RANGER
# BLANC de Dino Tonnerre (combinaison blanche, dents de dino noires en
# zigzag). Il a demandé les DEUX tenues dans l'éditeur : « noire » (le premier
# jet : combinaison noire, plastron et ceinture blancs) et « ranger ». Pour les
# cheveux, une coupe à la Noctis a été essayée, puis « au final garde la coupe
# de la v1 » : plaquée en arrière, avec l'accroche-cœur.
#
# Le corps repart de Leon « debout » (hd_leon_debout) : les proportions de
# Naruto, des membres droits faciles à poser — et on le réhabille :
#   - plastron blanc, une fricadelle dorée en emblème au centre ;
#   - épaulières blanches, fricadelle dessus ; ceinture blanche à boucle-
#     fricadelle ; genouillères-fricadelles ; bottes blanches montantes ;
#   - coiffure plaquée en arrière, accroche-cœur de super-héros.
# Ses poses (hd_gardien_poses) se posent ensuite sur son squelette.
import math
import hd_leon_debout as LD, hd_leon

L, H = 64, 80

PAL = {
    # cheveux noirs (reflet bleuté)
    'E': '#6a6680', 'F': '#45414f', 'G': '#2d2a36', 'H': '#1b1922', 'I': '#0a090d',
    # peau
    'J': '#dba27a', 'K': '#b57a58', 'L': '#6b3a26', 'M': '#fce4cc', 'N': '#f3caa4', '2': '#1b1922', '4': '#a8645a',
    # yeux roses du dieu
    'O': '#ffffff', 'z': '#d05aa8', 'y': '#f4a6d8', '1': '#3a0f2c', '0': '#8a2a6a',
    # la combinaison (lettres de la chemise/pantalon de Leon) : voir COMBINAISON
    # les dents de dino, noires
    'n': '#101116', 'm': '#2c2e38',
    # l'armure blanche (lettres du gilet de Leon)
    'W': '#ffffff', 'S': '#e8ecf2', 'T': '#c4cbd6', 'U': '#9aa3b2', 'V': '#5c6474',
    # les fricadelles dorées
    # les fricadelles : dorées et frites, reflet clair, taches de cuisson
    'c': '#ffd98a', 'd': '#e9a04a', 'e': '#b8661f', 'f': '#7c3a0c', 'g': '#3f1c05',
    # la combinaison noire des jambes et des manches (tenue « mix ») : des
    # lettres à elle, la blanche du haut gardant X..b
    '5': '#4a4d5c', '6': '#2a2c36', '7': '#1d1f27', '8': '#13141a', '9': '#08080b',
    # la ceinture et les bottes, blanches aussi (lettres des rangers/mitaines)
    'q': '#ffffff', 'r': '#e8ecf2', 's': '#c4cbd6', 't': '#9aa3b2', 'u': '#6c7484', 'v': '#3a404c',
    'P': '#ffffff', 'Q': '#e8ecf2', 'R': '#c4cbd6', 'k': '#8a92a2',
    'h': '#ffe08a', 'i': '#f2b650', 'j': '#c9832a',
}

# une fricadelle vue de face : une saucisse dorée, bien modelée
# La combinaison selon la tenue : noire (v1) ou blanche (Ranger blanc).
COMBINAISON = {
    'noire': {'X': '#4a4d5c', 'Y': '#2a2c36', 'Z': '#1d1f27', 'a': '#13141a', 'b': '#08080b'},
    'ranger': {'X': '#ffffff', 'Y': '#e4e8ef', 'Z': '#c0c7d2', 'a': '#939daf', 'b': '#566072'},
}

# De vraies fricadelles (« refais-les bien », 29/09) : une saucisse longue et
# ronde aux deux bouts, dorée, reflet sur le dessus, taches de cuisson.
FRICADELLE = [          # l'emblème, au milieu du plastron (14 x 6)
    "  gggggggggg  ",
    " gccccdcdddeg ",
    "gcdddeddddedfg",
    "gddedddddeddfg",
    " gffeeeeeeeffg",
    "  gggggggggg  ",
]
FRICADELLE_MIX = [      # la même, un peu plus courte, entre les griffes (12 x 6)
    "  gggggggg  ",
    " gccccdddeg ",
    "gcddeddeddfg",
    "gdddddeddefg",
    " gffeeeeeffg",
    "  gggggggg  ",
]
FRIC_EPAULE = [" ggggg ", "gccdcdg", "gddeddg", " ggfgg "]      # sur chaque épaulière (7 x 4)
FRIC_BOUCLE = [" gggggg ", "gccddedg", "gdeddefg", " gggggg "]   # la boucle de ceinture (8 x 4)


def peindre(g, x0, y0, rows):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == ' ': continue
            g[y0 + j][x0 + i] = ch


def remap(g, table, zone=lambda x, y: True):
    for y in range(H):
        for x in range(L):
            if g[y][x] in table and zone(x, y): g[y][x] = table[g[y][x]]


# La coiffure retenue (« garde la coupe de la v1 ») : plaquée en arrière,
# volume au sommet, et l'accroche-cœur qui retombe sur le front (sa signature
# dans le sprite). (Une coupe à la Noctis a été essayée entre-temps.)
CHEVEUX = {
    6: [(26, 35)], 7: [(24, 37)], 8: [(22, 39)], 9: [(21, 40)], 10: [(20, 41)], 11: [(20, 41)],
    12: [(19, 42)], 13: [(19, 42)], 14: [(19, 41)], 15: [(19, 25), (38, 41)], 16: [(19, 24), (39, 41)],
    17: [(19, 24), (40, 41)], 18: [(19, 23), (40, 41)], 19: [(19, 23)], 20: [(20, 23)], 21: [(20, 23)],
    22: [(21, 23)],
}
ACCROCHE = {15: (31, "IG"), 16: (31, "IGI"), 17: (32, "IG"), 18: (31, "IH"), 19: (31, "I")}


def tete():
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
    est = set()
    for y, plages in CHEVEUX.items():
        for x0, x1 in plages:
            for x in range(x0, x1 + 1): est.add((x, y))
    for (x, y) in est:
        u, v = (x - 19) / 23, (y - 6) / 16
        l = 1 - (.6 * u + .4 * v)
        ton = 'F' if l > .68 else 'G' if l > .4 else 'H'
        # plaqués en arrière : des mèches qui filent vers la nuque
        if (y - int(x * .45)) % 4 == 0 and y >= 8: ton = 'H' if ton != 'H' else 'I'
        if math.hypot(x - 29, (y - 12) * 1.3) < 3.2 and y <= 10: ton = 'E'
        g[y][x] = ton
    for (x, y) in est:
        vs = [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
        if any(v not in est and g[v[1]][v[0]] == '.' for v in vs): g[y][x] = 'I'
        elif any(v not in est for v in vs): g[y][x] = 'H'
    for y, (x0, motif) in ACCROCHE.items():
        for i, ch in enumerate(motif): g[y][x0 + i] = ch
    # sourcils noirs, plus droits : le regard du héros
    for x in range(35, 39):
        if g[20][x] == '2': g[19][x] = '2' if g[19][x] in 'NJK' else g[19][x]
    return g


# Les griffes du flanc gauche (x0, y0) -> (x1, y1) ; le flanc droit est le
# miroir, recalé sur le plastron (qui n'est pas centré sur l'image).
GRIFFES = [(22, 31, 25, 34), (22, 36, 25, 39), (23, 41, 26, 44)]
DECALAGE_D = -2


def dist_segment(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)


def torse(leon, tenue):
    g = [r[:] for r in leon]
    # le col et les épaules de la chemise : la combinaison noire (déjà les bonnes lettres)
    # les lettres R.P.D. disparaissent dans l'armure
    remap(g, {'O': 'S'})
    # sangles du gilet -> jointures des plaques
    remap(g, {'W': 'T'}, lambda x, y: y in (38, 41))
    # les dents de dino du Ranger blanc : une bande noire d'épaule à épaule,
    # dentelée vers le bas
    for x in (range(L) if tenue == 'ranger' else ()):
        for y in (29, 30):
            if g[y][x] != '.' and x >= 20: g[y][x] = 'n' if y == 29 else 'm'
        if g[31][x] != '.' and x % 4 in (0, 1, 2) and x >= 20: g[31][x] = 'n'
        if g[32][x] != '.' and x % 4 == 1 and x >= 20: g[32][x] = 'n'
    # tenue « mix » : pas de dents de dino, mais sur chaque flanc du plastron
    # trois « moitiés de saucisse » noires, comme des griffes épaisses aux
    # bouts arrondis (demandé le 29/09) ; le col passe en noir
    if tenue == 'mix':
        remap(g, {'X': '5', 'Y': '6', 'Z': '7', 'a': '8', 'b': '9'}, lambda x, y: y <= 30)
        for (x0, y0, x1, y1) in GRIFFES:
            for gx, gy, cote in ((x0, y0, 1), (L - 1 - x0 + DECALAGE_D, y0, -1)):
                gx1 = gx + (x1 - x0) * cote
                for y in range(y0 - 2, y1 + 3):
                    for x in range(min(gx, gx1) - 2, max(gx, gx1) + 3):
                        if not (0 <= x < L) or g[y][x] == '.': continue
                        if dist_segment(x + .5, y + .5, gx + .5, gy + .5, gx1 + .5, y1 + .5) <= 1.1:
                            g[y][x] = 'n'
                            if dist_segment(x + .5, y - .5, gx + .5, gy + .5, gx1 + .5, y1 + .5) > 1.1: g[y][x] = 'm'
    # l'emblème : la fricadelle dorée au milieu du plastron
    if tenue == 'mix': peindre(g, 26, 33, FRICADELLE_MIX)
    else: peindre(g, 25, 33 if tenue == 'ranger' else 31, FRICADELLE)
    # l'étui à menottes de Leon disparaît dans l'armure
    remap(g, {'h': 'T', 'i': 'U', 'j': 'U'})
    # la ceinture blanche et sa boucle-fricadelle
    for y in (46, 47):
        for x in range(L):
            if g[y][x] != '.': g[y][x] = ('m' if y == 46 else 'n') if tenue in ('ranger', 'mix') else ('T' if y == 46 else 'U')
    peindre(g, 28, 45, FRIC_BOUCLE)
    return g


def bras(leon, tenue):
    g = [r[:] for r in leon]
    # sous-manches grises et mitaines : la combinaison noire ; coudières : rien
    remap(g, {'P': 'X', 'Q': 'Y', 'R': 'Z', 'k': 'a'})
    remap(g, {'q': 'Y', 'r': 'Z', 's': 'a', 't': 'b', 'u': 'b'}, lambda x, y: y <= 46)
    # les avant-bras : des brassards blancs
    remap(g, {'X': 'W', 'Y': 'S', 'Z': 'T', 'a': 'U', 'b': 'V', 'q': 'W', 'r': 'S', 's': 'T', 't': 'U', 'u': 'V'},
          lambda x, y: 44 <= y <= 49)
    # le zigzag noir le long du bras, côté extérieur (tenue Ranger)
    for y in (range(36, 47) if tenue == 'ranger' else ()):
        xs = [x for x in range(L) if g[y][x] != '.' and x < 32]
        if xs:
            g[y][xs[0]] = 'n'
            if y % 3 == 0 and len(xs) > 2: g[y][xs[1]] = 'n'
        xs = [x for x in range(L) if g[y][x] != '.' and x >= 40]
        if xs:
            g[y][xs[-1]] = 'n'
            if y % 3 == 0 and len(xs) > 2: g[y][xs[-2]] = 'n'
    # tenue « mix » : le haut du bras noir jusqu'au coude, bordé de dents de
    # dino blanches ; l'avant-bras reste blanc (« un peu plus de noir sur les
    # manches »)
    if tenue == 'mix':
        noir = {'X': '5', 'Y': '6', 'Z': '7', 'a': '8', 'b': '9', 'n': '9'}
        for y in range(34, 44):
            for x in range(L):
                if g[y][x] in noir:
                    dent = y == 43 and (x % 3 == 1)
                    g[y][x] = 'S' if dent else noir[g[y][x]]
    # les épaulières : blanches, avec une fricadelle dessus
    for (x0, y0) in ((15, 31), (41, 31)):
        for y in range(y0, y0 + 4):
            for x in range(x0, x0 + 7):
                if g[y][x] != '.': g[y][x] = 'S' if y > y0 else 'W'
    remap(g, {'c': 'S', 'd': 'T', 'e': 'U'})
    peindre(g, 15, 30, FRIC_EPAULE)
    peindre(g, 41, 30, FRIC_EPAULE)
    return g


def jambes(leon, tenue):
    g = [r[:] for r in leon]
    # l'étui et ses sangles de Leon : effacés, la cuisse reprend la combinaison
    for y in range(49, 63):
        for x in range(18, 23):
            g[y][x] = '.'
    for y in (53, 56):
        for x in range(23, 31):
            g[y][x] = 'X' if x == 24 else 'Y'
        g[y][23] = 'Z'; g[y][29] = 'a'; g[y][30] = 'b'
    # les genouillères : des fricadelles
    remap(g, {'q': 'c', 'r': 'd', 't': 'e', 'u': 'g', 's': 'f'})
    # le zigzag noir le long des cuisses, côté extérieur (tenue Ranger)
    for y in (range(50, 57) if tenue == 'ranger' else ()):
        xs = [x for x in range(L) if g[y][x] != '.' and x < 32]
        if xs:
            g[y][xs[0]] = 'n'
            if y % 3 == 0: g[y][xs[0] + 1] = 'n'
        xs = [x for x in range(L) if g[y][x] != '.' and x > 32]
        if xs:
            g[y][xs[-1]] = 'n'
            if y % 3 == 0: g[y][xs[-1] - 1] = 'n'
    # les bottes blanches montent jusqu'au genou
    remap(g, {'X': 'W', 'Y': 'S', 'Z': 'T', 'a': 'U', 'b': 'V'}, lambda x, y: y >= 63)
    return g


def pieds(leon):
    g = [r[:] for r in leon]
    # (les rangers de Leon, repeintes en blanc par la palette : q..v = blanc)
    return g


def jambes_mix(leon):
    """Les jambes de la v1 : combinaison noire, genouillères-fricadelles, bottes
    blanches — le noir passe sur les lettres 5..9 pour ne pas toucher le haut blanc."""
    g = jambes(leon, 'noire')
    remap(g, {'X': '5', 'Y': '6', 'Z': '7', 'a': '8', 'b': '9'}, lambda x, y: y < 63)
    return g


def debout(tenue='ranger'):
    cq, _ = LD.sa_retouche()
    d = LD.debout()
    calq = {c['nom']: [['.'] * L for _ in range(H)] for c in d['calques']}
    for c in d['calques']:
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': calq[c['nom']][int(y)][x] = ch
    calques = [('Jambes', jambes_mix(calq['Jambes']) if tenue == 'mix' else jambes(calq['Jambes'], tenue)),
               ('Pieds', pieds(calq['Pieds'])),
               ('Torse', torse(calq['Torse'], tenue)), ('Bras', bras(calq['Bras'], tenue)), ('Tête', tete())]
    return LD.assembler(calques, dict(PAL, **COMBINAISON['ranger' if tenue == 'mix' else tenue]))


if __name__ == '__main__':
    d = debout()
    print(len(d['pal']), 'couleurs')
