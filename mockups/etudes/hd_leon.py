# -*- coding: utf-8 -*-
# LEON S. KENNEDY en 64x80 — trois propositions de chara-design.
#
# Demandé le 29/09/2026 : « appuie-toi pour tous les persos humains sur le
# chara-design de Naruto qu'on a validé ». On repart donc de SON Naruto validé
# (hd_valides : naruto:64x80:jingle) — même corps, même pose de garde, même
# modelé — et on l'habille en Leon RE2 remake, d'après ses images :
#   - frange châtain qui tombe sur l'œil proche, raie côté lointain ;
#   - chemise marine à manches courtes, sous-manches grises, écusson doré ;
#   - gilet pare-balles noir (R.P.D.) à sangles, ceinturon à menottes ;
#   - mitaines et coudières noires, étui de cuisse, genouillères, rangers.
# Les trois propositions diffèrent par la main de garde : poing levé (comme
# Naruto), pistolet levé canon en l'air, ou lampe torche braquée devant.
#
# Beaucoup de lettres gardent leur rôle d'un perso à l'autre (le pantalon
# orange de Naruto devient le pantalon marine de Leon en changeant juste la
# palette) ; le reste est repeint zone par zone.
import math
import hd_valides

L, H = 64, 80

PAL = {
    # cheveux châtains (lumière -> trait)
    'E': '#b08a62', 'F': '#8a6644', 'G': '#6a4b30', 'H': '#4a3220', 'I': '#2a1b10',
    # peau (plus pâle que Naruto)
    'J': '#dba27a', 'K': '#b57a58', 'L': '#6b3a26', 'M': '#fce4cc', 'N': '#f3caa4',
    '2': '#2a1c14', '4': '#a8645a',
    # yeux gris-bleu
    'O': '#ffffff', 'z': '#5f7ea3', 'y': '#9ab6d4', '1': '#1c2636', '0': '#3a5070',
    # chemise et pantalon marine (reprennent les lettres du orange de Naruto)
    'X': '#5a6ca8', 'Y': '#37467c', 'Z': '#28345e', 'a': '#1c2546', 'b': '#0f1428',
    # le gilet noir (reprend les lettres de la veste de Naruto)
    'W': '#5a5e6a', 'S': '#3a3d46', 'T': '#2b2d35', 'U': '#1f2127', 'V': '#0c0d10',
    # sous-manches grises
    'P': '#dcdee2', 'Q': '#b2b6be', 'R': '#8a8f99', 'k': '#5b5f69',
    # cuir noir (mitaines, coudières, genouillères, étui, rangers)
    'q': '#55555e', 'r': '#34343b', 's': '#232328', 't': '#151518', 'u': '#0b0b0d', 'v': '#050506',
    # écusson doré, métal (menottes, boucle, lampe)
    'c': '#f5d77e', 'd': '#c99e3a', 'e': '#86661e',
    'h': '#eceef2', 'i': '#a8acb4', 'j': '#6c707a',
    # halo de la lampe
    'g': '#fff6c8',
}


def charger_naruto():
    d = hd_valides.charger()['naruto:64x80:jingle']
    cq = {}
    for c in d['calques']:
        g = [['.'] * L for _ in range(H)]
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': g[int(y)][x] = ch
        cq[c['nom']] = g
    return cq


def peindre(g, x0, y0, rows, sur=None):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch in ' ': continue
            x, y = x0 + i, y0 + j
            if not (0 <= x < L and 0 <= y < H): continue
            if sur is not None and g[y][x] not in sur: continue
            g[y][x] = '.' if ch == '_' else ch


def remap(g, table, zone=lambda x, y: True):
    for y in range(H):
        for x in range(L):
            if g[y][x] in table and zone(x, y): g[y][x] = table[g[y][x]]


VERS_MARINE = {'W': 'X', 'S': 'Y', 'T': 'Z', 'U': 'a', 'V': 'b', 'w': 'Z'}
VERS_GRIS = {'W': 'P', 'S': 'Q', 'T': 'R', 'U': 'k', 'V': 'k'}
VERS_CUIR = {'W': 'q', 'S': 'r', 'T': 's', 'U': 't', 'V': 'u', 'P': 'q', 'Q': 'r', 'R': 's', 'k': 't'}
PEAU_VERS_CUIR = {'M': 'q', 'N': 'r', 'J': 's', 'K': 't', 'L': 'u'}


# ---------------------------------------------------------------------------
# LA TÊTE : son visage de Naruto (construction, yeux, menton), sans
# moustaches, et une coiffure neuve — dessinée en silhouette (plages de
# pixels), puis modelée : trait autour, lumière en haut à gauche, mèches.
# ---------------------------------------------------------------------------
CHEVEUX = {   # ligne : plages (x0, x1) incluses
    3: [(28, 33)], 4: [(25, 36)], 5: [(23, 38)], 6: [(22, 39)], 7: [(21, 40)], 8: [(21, 41)],
    9: [(20, 42)], 10: [(20, 42)], 11: [(19, 42)], 12: [(19, 42)], 13: [(19, 42)], 14: [(19, 42)],
    15: [(19, 42)], 16: [(19, 42)], 17: [(19, 41)],
    # la frange tombe sur l'œil proche ; le côté lointain dégage le front ;
    # l'arrière du crâne s'arrondit jusqu'à la nuque
    18: [(19, 35), (40, 41)], 19: [(20, 33), (40, 41)],
    20: [(20, 24), (26, 30), (40, 41)], 21: [(20, 24), (27, 29), (40, 40)],
    22: [(21, 24)], 23: [(21, 23)], 24: [(22, 23)],
}
RAIE = [(35, 5), (35, 6), (34, 7), (34, 8), (34, 9), (33, 10)]


def tete():
    cq = charger_naruto()
    g = [r[:] for r in cq['Tête']]
    # 1. tout ce qui est cheveux ou bandeau part ; le visage reste
    for y in range(H):
        for x in range(L):
            if g[y][x] in 'EFGHIABCDOPQk56' and y <= 19: g[y][x] = '.'
            if g[y][x] in 'ABCD' and x <= 21: g[y][x] = '.'   # les pans du bandeau
            if g[y][x] in 'FGHI' and y <= 23 and (x <= 23 or x >= 40): g[y][x] = '.'   # favoris de Naruto
    # 2. sans moustaches
    for y in range(H):
        for x in range(L):
            if g[y][x] == '3': g[y][x] = 'J' if x >= 36 else 'N'
    # 3. le front, sous la frange (l'ombre du bandeau de Naruto redevient peau)
    for y in range(12, 20):
        for x in range(24, 40):
            if g[y][x] in '.K': g[y][x] = 'N'
    # 4. la coiffure
    est = set()
    for y, plages in CHEVEUX.items():
        for x0, x1 in plages:
            for x in range(x0, x1 + 1): est.add((x, y))
    for (x, y) in est:
        u, v = (x - 19) / 23, (y - 3) / 21
        l = 1 - (.55 * u + .45 * v)
        ton = 'F' if l > .7 else 'G' if l > .42 else 'H'
        # un reflet en arc sur le haut du crâne
        dcr = math.hypot(x - 31.5, (y - 14) * 1.15)
        if 9.2 <= dcr <= 10.4 and y <= 9 and x <= 36: ton = 'E'
        # les mèches de la frange, qui retombent vers l'œil proche
        if y >= 12 and (x + int(y * .7)) % 5 == 0: ton = 'H' if ton != 'H' else 'I'
        g[y][x] = ton
    for (x, y) in RAIE: g[y][x] = 'I'
    # 5. le trait : sombre contre le vide, plus doux contre la peau
    for (x, y) in est:
        voisins = [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
        if any(v not in est and (not (0 <= v[0] < L and 0 <= v[1] < H) or g[v[1]][v[0]] == '.') for v in voisins):
            g[y][x] = 'I'
        elif any(v not in est for v in voisins):
            g[y][x] = 'H'
    # 6. l'ombre portée de la frange sur la peau
    for y in range(13, 26):
        for x in range(L):
            if g[y][x] in 'NMJ' and (x, y - 1) in est: g[y][x] = 'K'
    return g


# ---------------------------------------------------------------------------
# LE TORSE : col de chemise marine, gilet noir à sangles, R.P.D., ceinturon.
# ---------------------------------------------------------------------------
LETTRES_RPD = {
    32: (24, "OO .OO .OO  "),
    33: (24, "O O.O O.O O "),
    34: (24, "OO .OO .O O "),
    35: (24, "O OOO  OOO O"),
}


def torse(lettres=True):
    cq = charger_naruto()
    g = [r[:] for r in cq['Torse']]
    # le col : chemise marine, un ton plus clair que le gilet (et le bord de
    # l'écusson de Naruto, égaré ici)
    # (d'abord le bas de la veste orange, qui devient le gilet : ses lettres
    # sont celles de la chemise marine, il faut les convertir avant)
    remap(g, {'X': 'W', 'Y': 'S', 'Z': 'T', 'a': 'U', 'b': 'V'}, lambda x, y: y >= 31)
    remap(g, {'w': 'T'}, lambda x, y: y >= 31)
    remap(g, {'W': 'X', 'S': 'X', 'T': 'Y', 'U': 'Z', 'V': 'b', 'w': 'Y'}, lambda x, y: y <= 30)
    remap(g, {'5': 'a', '6': 'Y'})
    # les épaules de la chemise dépassent du gilet
    remap(g, VERS_MARINE, lambda x, y: 31 <= y <= 37 and (x <= 22 or x >= 38))
    # deux sangles de velcro sur le ventre
    for y, ton in ((38, 'W'), (39, 'U'), (41, 'W'), (42, 'U')):
        for x in range(L):
            if g[y][x] in 'STUW' and 22 <= x <= 39: g[y][x] = ton
    if lettres:
        for y, (x0, motif) in LETTRES_RPD.items():
            for i, ch in enumerate(motif):
                if ch == 'O' and g[y][x0 + i] != '.': g[y][x0 + i] = 'O'
    # le ceinturon : boucle d'argent, étui à menottes
    peindre(g, 30, 46, ["jhij"], sur=set('STUVW'))
    peindre(g, 25, 45, ["sis", "ihi", "sjs"], sur=set('STUVW.'))
    return g


# ---------------------------------------------------------------------------
# LES BRAS : manche marine courte, sous-manche grise, coudière et mitaine.
# ---------------------------------------------------------------------------
def bras(main='garde'):
    cq = charger_naruto()
    g = [r[:] for r in cq['Bras']]
    proche = lambda x, y: x < 40
    # bras proche (sur la hanche) : manche marine en haut, gris ensuite
    remap(g, VERS_MARINE, lambda x, y: proche(x, y) and y <= 34)
    remap(g, VERS_GRIS, lambda x, y: proche(x, y) and y >= 35)
    # sa coudière, sur la pointe du coude
    for y in range(37, 43):
        for x in range(12, 19):
            if g[y][x] != '.' and math.hypot((x - 14.5) / 2.6, (y - 39.8) / 2.4) <= 1:
                g[y][x] = 'r' if (x + y) % 3 else 's'
                if math.hypot((x - 14) / 2.6, (y - 39) / 2.4) <= .45: g[y][x] = 'q'
    # sa mitaine : la main sur la hanche, le bout des doigts reste nu
    remap(g, PEAU_VERS_CUIR, lambda x, y: proche(x, y) and y >= 40 and x <= 24)
    # bras de garde : épaule marine avec l'écusson doré, gris au-dessous
    loin = lambda x, y: x >= 40
    remap(g, {'5': 'a', '6': 'Y', 'P': 'X', 'i': 'Z', 'W': 'X', 'S': 'Y', 'T': 'Z', 'U': 'a', 'V': 'b'},
          lambda x, y: loin(x, y) and y <= 37 and x <= 47)
    peindre(g, 42, 32, ["edde", "dccd", "dcce", " de "], sur=set('XYZab'))
    remap(g, VERS_GRIS, lambda x, y: loin(x, y) and (y >= 38 or x >= 48))
    for y in range(38, 43):
        for x in range(42, 50):
            if g[y][x] != '.' and math.hypot((x - 45.5) / 2.8, (y - 40.5) / 2.2) <= 1:
                g[y][x] = 'r' if (x + y) % 3 else 's'
                if math.hypot((x - 45) / 2.8, (y - 40) / 2.2) <= .45: g[y][x] = 'q'
    # la mitaine du poing levé : les doigts repliés dépassent en haut
    remap(g, PEAU_VERS_CUIR, lambda x, y: loin(x, y) and y >= 33)
    if main == 'pistolet':
        # le pistolet, canon en l'air, tenu dans le poing
        peindre(g, 48, 19, [
            " vu ",
            "vqsu",
            "vqsu",
            "vqsu",
            "vqsu",
            "vqtu",
            "vqsu",
            "vqsu",
            "vqsu",
            "vrtu",
            "vrtu",
        ])
    elif main == 'torche':
        # la lampe torche braquée devant, et son halo
        peindre(g, 50, 31, [
            "  jjjhh ",
            "tsjiihhg",
            "tsjiihhg",
            "  jjjhh ",
        ])
        peindre(g, 58, 30, ["g", "g", "g", "g", "g", "g"], sur={'.'})
    return g


# ---------------------------------------------------------------------------
# LES JAMBES ET LES PIEDS : pantalon marine (simple changement de palette),
# étui de cuisse, genouillères, rangers.
# ---------------------------------------------------------------------------
def jambes():
    cq = charger_naruto()
    g = [r[:] for r in cq['Jambes']]
    # la sacoche bleue de Naruto devient l'étui noir, ses bandes les sangles
    remap(g, {'l': 'q', 'm': 'r', 'n': 's', 'o': 't', 'p': 'u', 'h': 'i', 'i': 'j', 'j': 'r', 'k': 't'})
    # les genouillères
    for cx, cy in ((23.5, 60.5), (40.0, 58.0)):
        for y in range(int(cy) - 3, int(cy) + 4):
            for x in range(int(cx) - 4, int(cx) + 5):
                if g[y][x] in 'XYZab' and math.hypot((x - cx) / 3.6, (y - cy) / 2.6) <= 1:
                    d = math.hypot((x - cx + 1) / 3.6, (y - cy + 1) / 2.6)
                    g[y][x] = 'q' if d < .45 else 'r' if d < .85 else 't'
    return g


def pieds():
    cq = charger_naruto()
    g = [r[:] for r in cq['Pieds']]
    remap(g, PEAU_VERS_CUIR)          # les orteils des sandales disparaissent dans la ranger
    return g


PROPOSITIONS = {
    'garde': 'poing de garde levé, R.P.D. sur le gilet',
    'pistolet': 'pistolet levé canon en l\'air, R.P.D. sur le gilet',
    'torche': 'lampe torche braquée devant, gilet à sangles sans lettres',
}


def dessin(prop):
    calques = [
        ('Jambes', jambes()), ('Pieds', pieds()), ('Torse', torse(lettres=prop != 'torche')),
        ('Bras', bras(prop)), ('Tête', tete()),
    ]
    img = [['.'] * L for _ in range(H)]
    for _, g in calques:
        for y in range(H):
            for x in range(L):
                if g[y][x] != '.': img[y][x] = g[y][x]
    rows = [''.join(r) for r in img]
    utilisees = set(''.join(rows)) - {'.'}
    manque = utilisees - set(PAL)
    assert not manque, ('lettres sans couleur', prop, manque)
    return {
        'rows': rows,
        'pal': {k: v for k, v in PAL.items() if k in utilisees},
        'calques': [{'nom': n, 'dossier': '', 'lignes': {str(y): ''.join(r) for y, r in enumerate(g) if ''.join(r).strip('.')}}
                    for n, g in calques],
        'valide': False,
    }


def tous():
    """Ce que l'éditeur montre pour Leon. Après sa retouche de A (29/09) : sa
    version telle quelle, et la version debout qui en repart (hd_leon_debout).
    Les trois premières propositions (dessin(p)) restent recalculables."""
    import hd_leon_debout as D, hd_leon_poses as P
    return {'leon:64x80:garde': D.sa_version(), 'leon:64x80:debout': D.debout(),
            # « trop raide » : deux poses qui lui ressemblent (hd_leon_poses)
            # (la F, choisie, vit désormais dans hd_valides : leon-64x80-ceinture.json)
            'leon:64x80:radio': P.dessin('radio')}


if __name__ == '__main__':
    for cle, d in tous().items():
        print(cle, len(d['pal']), 'couleurs')
