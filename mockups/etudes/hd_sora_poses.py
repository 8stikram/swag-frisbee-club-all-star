# -*- coding: utf-8 -*-
# SORA : TROIS POSES DU MÊME DESIGN (07/10/2026), celles de ses images,
# posées sur son squelette (hd_anim_sora.py, le corps de Leon « debout ») :
#   A · appuyé sur la Keyblade : la pointe au sol à côté de lui, la main
#       proche posée sur la garde, l'autre poing sur la hanche ;
#   B · la Keyblade sur l'épaule : tenue par la garde, la lame qui part
#       derrière lui, la main libre sur la hanche ;
#   C · en garde : jambes écartées, la Keyblade tendue devant lui dans la
#       main lointaine, lame dressée, l'autre bras rejeté en arrière.
# La Keyblade (la « Kingdom Key ») est peinte au pixel dans la main, à
# l'angle de la pose : garde dorée carrée, poignée noire, anneau bleu, lame
# d'argent, les dents en couronne au bout, la chaînette et le jeton Mickey.
import math
import hd_anim as A
import hd_leon_poses as P
import hd_anim_sora_debout as F

# la Keyblade : l'or de la garde (le reste prend l'argent et le bleu de Sora)
KEYBLADE = {'g': '#ffe066', 'm': '#e8b018', 'n': '#a87400', 'o': '#4a3200'}


def pose(*morceaux, **champs):
    q = {'angles': {}}
    for m in morceaux: q['angles'].update(m)
    q.update(champs)
    return q


POSES = {
    'appui': pose({'torse': -2, 'cuisse_p': -5, 'tibia_p': 2, 'pied_p': 3, 'cuisse_l': 6, 'tibia_l': 6, 'pied_l': -12},
                  F.bras('p', 118, 104), {'bras_l_haut': -31, 'bras_l_avant': 90}),
    'epaule': pose({'torse': -1, 'tete': -3, 'cuisse_p': 5, 'pied_p': -5, 'cuisse_l': -5, 'pied_l': 5},
                   F.bras('p', 82, -100), {'bras_l_haut': -31, 'bras_l_avant': 90}),
    'keyblade': pose({'torse': 3, 'cuisse_p': 14, 'tibia_p': 4, 'pied_p': -16, 'cuisse_l': -14, 'tibia_l': 12, 'pied_l': 2},
                     F.bras('p', 150, 130, 3), F.bras('l', 52, -46, 3), y=1),
}
# la Keyblade de chaque pose : (main, angle de la lame à l'écran, devant ou
# derrière le corps, décalage de la garde sous la main)
CLES = {'appui': ('p', 96, 'devant', (0, 3)), 'epaule': ('p', -122, 'derriere', (0, 0)),
        'keyblade': ('l', -84, 'devant', (0, 0))}


def sprite_keyblade():
    """La Kingdom Key dans son repère : u le long de la lame (la garde en 0),
    v en travers. Renvoie {(u, v): lettre}."""
    sp = {}
    for u in range(-4, 4):
        for v in range(-4, 5):
            bord = u in (-4, 3) or v in (-4, 4)
            if bord: sp[(u, v)] = 'g' if (u == -4 or v == -4) else 'n' if (u == 3 or v == 4) else 'm'
    for u in range(-3, 3): sp[(u, 0)] = 'k'                 # la poignée noire
    for v in (-1, 0, 1): sp[(4, v)] = 'q'                   # l'anneau bleu
    for u in range(5, 26):                                  # la lame d'argent
        sp[(u, 0)] = 'h'; sp[(u, 1)] = 'j'
    for u, vs in ((21, range(2, 6)), (22, (2, 5)), (23, range(2, 5)), (24, (2,)), (25, range(2, 6))):
        for v in vs: sp[(u, v)] = 'i'                       # les dents, en couronne
    sp[(26, 0)] = 'i'; sp[(26, 1)] = 'j'
    return sp


def peindre_keyblade(g, hx, hy, ang, sous=True):
    """Pose la Keyblade (garde en hx, hy ; lame vers `ang`) dans la grille g,
    seulement là où il n'y a rien (sous=True : la main reste par-dessus)."""
    sp = sprite_keyblade()
    a = math.radians(ang)
    c, s = math.cos(a), math.sin(a)
    for y in range(A.H):
        for x in range(A.L):
            dx, dy = x + .5 - hx, y + .5 - hy
            if dx * dx + dy * dy > 30 * 30: continue
            u, v = int(round(dx * c + dy * s)), int(round(-dx * s + dy * c))
            ch = sp.get((u, v))
            if ch and (not sous or g[y][x] == '.'): g[y][x] = ch
    # la chaînette et le jeton Mickey, qui pendent sous la garde
    bx, by = hx - c * 4 + s * 0, hy - s * 4 + 4
    for k in range(3):
        x, y = int(bx), int(by + k)
        if 0 <= x < A.L and 0 <= y < A.H and g[y][x] == '.': g[y][x] = 'i' if k % 2 else 'j'
    for dx, dy in ((0, 3), (-1, 4), (0, 4), (1, 4), (-1, 2), (1, 2)):
        x, y = int(bx + dx), int(by + dy)
        if 0 <= x < A.L and 0 <= y < A.H and g[y][x] == '.': g[y][x] = 'h' if dy == 4 else 'i'


def main_de(nom, cote):
    pieces, _, _ = A.rig()
    q = A.en_radians(POSES[nom])
    x, y = A.point_monde(pieces, q, 'bras_%s_avant' % cote, *F.MAIN[cote])
    return x - A.OX, y - A.OY


def retouche(nom, calques):
    cote, ang, ou, (ox, oy) = CLES[nom]
    hx, hy = main_de(nom, cote)
    if ou == 'devant':
        g = [list(r) for r in calques['Bras']]
        peindre_keyblade(g, hx + ox, hy + oy, ang, sous=True)
        calques['Bras'] = [''.join(r) for r in g]
    else:
        # derrière tout le reste : un calque « Arme » composé en premier
        g = [['.'] * A.L for _ in range(A.H)]
        peindre_keyblade(g, hx + ox, hy + oy, ang, sous=False)
        avant = dict(calques)
        calques.clear()
        calques['Arme'] = [''.join(r) for r in g]
        calques.update(avant)


def dessin(nom):
    d = P.dessin(nom, perso='sora_debout', poses=POSES, retouche=retouche)
    import hd_sora
    tout = dict(hd_sora.PAL, **KEYBLADE)
    utilisees = set(''.join(d['rows'])) - {'.'}
    d['pal'] = {k: tout[k] for k in utilisees}
    return d


def tous():
    return {'sora:64x80:' + n: dessin(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
