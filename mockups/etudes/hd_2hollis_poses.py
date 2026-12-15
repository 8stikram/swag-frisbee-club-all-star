# -*- coding: utf-8 -*-
# 2HOLLIS : TROIS POSES DU MÊME DESIGN (29/09/2026), posées sur son squelette
# (hd_anim_hollis.py, le corps de Leon « debout ») :
#   A · micro le long du corps : appuyé sur la jambe lointaine, le genou
#       proche relâché, le micro qui pend dans la main (sa 6e image) ;
#   B · il chante : le micro à la bouche dans la main lointaine, l'autre
#       main levée, ouverte vers le public ;
#   C · le menton levé, la main lointaine qui repousse ses cheveux mouillés,
#       le micro qui pend de l'autre.
import math
import hd_anim as A
import hd_leon_poses as P
import hd_anim_hollis_debout as F

# le micro : corps noir, grille d'argent
MICRO = {'f': '#3a3a42', 'g': '#1a1a1f'}


def pose(*morceaux, **champs):
    q = {'angles': {}}
    for m in morceaux: q['angles'].update(m)
    q.update(champs)
    return q


POSES = {
    'micro': pose({'torse': -2, 'cuisse_p': -6, 'tibia_p': 10, 'pied_p': -4, 'cuisse_l': 3, 'pied_l': -3},
                  F.bras('p', 93, 80), F.bras('l', 80, 88)),
    'chante': pose({'torse': 3, 'tete': 4, 'cuisse_p': -8, 'tibia_p': 4, 'pied_p': 4, 'cuisse_l': 7, 'pied_l': -7},
                   F.bras('p', 150, 240, 3), F.bras('l', -69, 137, 3)),
    'menton': pose({'torse': -2, 'tete': -9, 'cuisse_p': 4, 'pied_p': -4, 'cuisse_l': -4, 'pied_l': 4},
                   F.bras('p', 97, 90), F.bras('l', -60, -135)),
}
# le micro de chaque pose : (main, direction en degrés à l'écran)
MICROS = {'micro': ('p', 100), 'chante': ('l', 196), 'menton': ('p', 96)}


def main_de(nom, cote):
    pieces, _, _ = A.rig()
    q = A.en_radians(POSES[nom])
    x, y = A.point_monde(pieces, q, 'bras_%s_avant' % cote, *F.MAIN[cote])
    return x - A.OX, y - A.OY


def retouche(nom, calques):
    # 1. l'avant-bras lointain passe DEVANT les cheveux (le calque Tête est
    #    composé par-dessus les bras : on y fait un trou à sa place)
    pieces, _, _ = A.rig()
    q = A.en_radians(POSES[nom])
    seul = A.poser(pieces, q, sans=tuple(p['nom'] for p in pieces if p['nom'] != 'bras_l_avant'))
    t = [list(r) for r in calques['Tête']]
    for y in range(A.H):
        for x in range(A.L):
            if seul[A.OY + y][A.OX + x] != '.': t[y][x] = '.'
    calques['Tête'] = [''.join(r) for r in t]
    # 2. le micro : un corps noir qui sort de la main, la grille au bout
    cote, ang = MICROS[nom]
    hx, hy = main_de(nom, cote)
    a = math.radians(ang)
    ux, uy = math.cos(a), math.sin(a)
    calque = 'Bras'
    g = [list(r) for r in calques[calque]]
    def mettre(x, y, ch):
        if 0 <= int(y) < A.H and 0 <= int(x) < A.L: g[int(y)][int(x)] = ch
    for k in range(0, 6):
        cx, cy = hx + ux * k, hy + uy * k
        mettre(cx, cy, 'g')
        mettre(cx - uy * .9, cy + ux * .9, 'f' if k % 2 else 'g')
    bx, by = hx + ux * 7, hy + uy * 7
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if abs(dx) + abs(dy) == 2: continue
            mettre(bx + dx, by + dy, 'h' if (dx, dy) in ((-1, 0), (0, -1)) else 'i' if (dx, dy) == (0, 0) else 'j')
    calques[calque] = [''.join(r) for r in g]


def dessin(nom):
    d = P.dessin(nom, perso='hollis_debout', poses=POSES, retouche=retouche)
    import hd_2hollis
    tout = dict(hd_2hollis.PAL, **MICRO)
    utilisees = set(''.join(d['rows'])) - {'.'}
    d['pal'] = {k: tout[k] for k in utilisees}
    return d


def tous():
    return {'hollis:64x80:' + n: dessin(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
