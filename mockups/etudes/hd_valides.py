# -*- coding: utf-8 -*-
# LES DESSINS VALIDÉS PAR L'UTILISATEUR (hd_valides/*.json), collés tels
# qu'il les a exportés du mockup — ses retouches font foi. Ils remplacent les
# dessins générés de la même clé, calque par calque.
#
# Quand il demande une correction sur SON dessin, elle s'écrit ici, comme une
# fonction appliquée à ses calques : son dessin reste la base, la correction
# se relit et se règle.
import io, json, os, glob

L_, H_ = 64, 80
DOSSIER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_valides')


def grille(calque, L, H):
    return [list(calque['lignes'].get(str(y), '.' * L)) for y in range(H)]


def replier(g):
    return {str(y): ''.join(r) for y, r in enumerate(g) if any(ch != '.' for ch in r)}


def composer(d, L, H):
    img = [['.'] * L for _ in range(H)]
    for c in d['calques']:
        if not c.get('visible', True): continue
        for y, r in c['lignes'].items():
            for x, l in enumerate(r):
                if l != '.': img[int(y)][x] = l
    return [''.join(r) for r in img]


# ---------------------------------------------------------------------------
# JINGLE BELLS 64x80, contour — demandé le 28/09/2026 sur sa version :
# « qu'on voie plus les bras, là ils se confondent avec le torse de l'armure,
#   et bien faire la ceinture à la taille ».
# ---------------------------------------------------------------------------
# La ceinture, lignes 42 à 46, colonnes 19 à 37 (le calque Torse) : un drapé
# rouge en haut avec ses plis, la ceinture verte dessous, et le nœud d'où
# pend le pan (le pan existant, colonnes 26 à 31, part de la ligne 47).
CEINTURE = {
    42: (19, "YYYYYYZYYYYYYZYYYZa"),
    43: (19, "ZZaZZZZZaZZZZZaZZab"),
    44: (19, "ccccccgcccccccccdef"),
    45: (19, "dddddgcdddddddddeef"),
    46: (19, "eeeeegddeeeeeeeeeff"),
}
NOEUD = {  # posé par-dessus : le nœud, un peu en relief, au-dessus du pan
    43: (25, "gccdg"),
    44: (24, "gccddeg"),
    45: (24, "gcdddeg"),
    46: (25, "gddeg"),
}
# Un ton plus sombre, pour l'armure juste à côté d'un bras (ombre portée).
ASSOMBRIR = {'F': 'G', 'G': 'H', 'H': 'I'}


def corriger_jingle(d):
    L, H = L_, H_
    cq = {c['nom']: c for c in d['calques']}
    torse, bras = grille(cq['Torse'], L, H), grille(cq['Bras'], L, H)
    # 1. la ceinture à la taille, propre
    for y, (x0, motif) in list(CEINTURE.items()) + list(NOEUD.items()):
        for i, ch in enumerate(motif):
            if ch != ' ' and bras[y][x0 + i] == '.':
                torse[y][x0 + i] = ch
    # 2. les bras se détachent de l'armure : là où un bras passe devant, le
    #    bord de l'armure prend le trait sombre de l'acier (J), et le pixel
    #    d'après un ton plus sombre — le bras semble posé DEVANT.
    def pres(y, x, n):
        for dy in range(-n, n + 1):
            for dx in range(-n, n + 1):
                if abs(dx) + abs(dy) != n: continue
                Y, X = y + dy, x + dx
                if 0 <= Y < H and 0 <= X < L and bras[Y][X] != '.': return True
        return False
    avant = [r[:] for r in torse]
    for y in range(H):
        for x in range(L):
            l = avant[y][x]
            if l == '.' or bras[y][x] != '.': continue
            if pres(y, x, 1): torse[y][x] = 'J'
            elif pres(y, x, 2) and l in ASSOMBRIR: torse[y][x] = ASSOMBRIR[l]
    cq['Torse']['lignes'] = replier(torse)
    d['lignes'] = composer(d, L, H)
    return d


CORRECTIONS = {
    'jingle:64x80:contour': corriger_jingle,
}


def charger():
    """Les dessins validés : clé -> {'rows', 'pal', 'calques': [{'nom', 'dossier', 'lignes'}]}."""
    sortie = {}
    for f in sorted(glob.glob(os.path.join(DOSSIER, '*.json'))):
        o = json.load(io.open(f, encoding='utf-8'))
        for cle, d in o.get('dessins', o).items():
            assert composer(d, L_, H_) == d['lignes'], (f, 'ses calques ne donnent pas son image')
            if cle in CORRECTIONS:
                d = CORRECTIONS[cle](d)
            sortie[cle] = {'rows': d['lignes'], 'pal': d['couleurs'],
                           'calques': [{'nom': c['nom'], 'dossier': c.get('dossier', ''), 'lignes': c['lignes']}
                                       for c in d['calques']]}
    return sortie


if __name__ == '__main__':
    for cle, d in charger().items():
        print(cle, len(d['calques']), 'calques')
