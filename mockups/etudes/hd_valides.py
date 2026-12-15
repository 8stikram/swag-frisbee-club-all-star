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


# corriger_jingle visait sa version du 28/09 (drapé rouge Y/Z/a/b). Sa
# version suivante redessine la taille en acier : cette correction ne
# s'applique plus, elle reste ici pour mémoire.


# ---------------------------------------------------------------------------
# JINGLE BELLS 64x80, version 2 — demandé le 29/09/2026 sur sa version
# redessinée : « améliore la ceinture verte et l'armure pour qu'elle soit
# plus accurate à une vraie armure et qu'elle se détache plus des mains ».
# Ses choix : plates lisses classiques ; ceinturon de cuir + écharpe nouée ;
# gantelets en acier sombre.
# ---------------------------------------------------------------------------
NOUVELLES_COULEURS = {
    # l'acier bleui des gantelets, du reflet au trait
    '1': '#8a98c4', '2': '#515e8c', '3': '#363f66', '4': '#232a45', '5': '#10142a',
    # le cuir du ceinturon
    '6': '#8a5a32', '7': '#6a4222', '8': '#3e2512',
}
# Le plastron, peint en ENTIER dans le calque Torse, même derrière les bras :
# quand les bras bougeront, il faut qu'il soit là. Bombé, arête centrale
# (colonne 30) éclairée à gauche, puis deux lames de ventre articulées qui
# s'évasent sur les hanches.
PLASTRON = {
    29: (23, "JIIIIIIIIIIIIIIIJ"),
    30: (23, "JGGFFFGFHHHHHHIIJ"),
    31: (23, "JGGFFFGFHHHHHHIIJ"),
    32: (23, "JGFFFGGFHHHHHIIIJ"),
    33: (23, "JGFFGGGFHHHHHIIIJ"),
    34: (24, "JGFFGGFHHHHIIIJ"),
    35: (24, "JGGFGGFHHHHIIIJ"),
    36: (24, "JGGGGGFHHHIIIIJ"),
    37: (25, "JGGGGFHHHIIIJ"),
    38: (25, "JIIIIIIIIIIIJ"),
    39: (20, "JGGGGGGGGGGGHHHHIIJ"),
    40: (20, "JIIIIIIIIIIIIIIIIIJ"),
    41: (20, "JGGGGGGGGGGGHHHHIIJ"),
    42: (20, "JIIIIIIIIIIIIIIIIIJ"),
    # le ceinturon de cuir et sa boucle d'or
    43: (20, "88866666utsu66666778"),
    44: (20, "88877777uvvu77777888"),
    # l'écharpe verte serrée dessous
    45: (20, "ccccdddddddddddddef"),
    46: (20, "ddddeeeeeeeeeeeeffg"),
}
# Le nœud de l'écharpe, un peu à gauche, et le pan court qui tombe sur la
# cuisse ; le long pan qu'il avait dessiné (au centre, jusqu'aux genoux) reste.
NOEUD_V2 = {
    45: (22, "gccdcg"),
    46: (22, "gcdcdg"),
    47: (22, "gdddeg"),
    48: (23, "gdeg"),
    49: (22, "gcdg"),
    50: (22, "gddg"),
    51: (22, "gdeg"),
    52: (23, "gdg"),
    53: (24, "g"),
}
ACIER_SOMBRE = {'F': '1', 'G': '2', 'H': '3', 'I': '4', 'J': '5'}


def corriger_jingle_v2(d):
    L, H = L_, H_
    d['couleurs'].update(NOUVELLES_COULEURS)
    cq = {c['nom']: c for c in d['calques']}
    g = {n: grille(c, L, H) for n, c in cq.items()}
    # 0. chaque morceau dans son calque, pour les animations
    for y in (20, 21):                       # le battant, sous la cloche
        for x in range(L):
            if g['Pieds'][y][x] != '.': g['Cloche'][y][x] = g['Pieds'][y][x]; g['Pieds'][y][x] = '.'
    for y in range(H):                       # l'acier égaré dans l'écharpe
        for x in range(L):
            if g['Écharpe'][y][x] == 'G': g['Écharpe'][y][x] = '.'
    # 1. le plastron, les lames, le ceinturon, l'écharpe, le nœud
    T = g['Torse']
    for y in range(29, 47):
        for x in range(18, 43): T[y][x] = '.'
    for bloc in (PLASTRON, NOEUD_V2):
        for y, (x0, motif) in bloc.items():
            for i, ch in enumerate(motif):
                if ch != ' ': T[y][x0 + i] = ch
    # 2. les gantelets en acier sombre : l'avant-bras et la main de chaque bras
    B = g['Bras']
    gant = lambda x, y: B[y][x] != '.' and ((y >= 42 and x >= 34) or (x < 34 and (y >= 36 or x >= 20)))
    avant = [r[:] for r in B]
    for y in range(H):
        for x in range(L):
            if gant(x, y) and avant[y][x] in ACIER_SOMBRE:
                B[y][x] = ACIER_SOMBRE[avant[y][x]]
    # le liseré d'or au poignet du gantelet, là où il rejoint le bras clair
    for y in range(H):
        for x in range(L):
            if not gant(x, y) or B[y][x] == '5': continue
            if any(0 <= y + dy < H and 0 <= x + dx < L and avant[y + dy][x + dx] != '.' and not gant(x + dx, y + dy)
                   for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                B[y][x] = 'u'
    # 3. l'épaulière avant en lames : une ligne d'articulation
    for x in range(36, 48):
        if B[28][x] in ('F', 'G', 'H'): B[28][x] = 'I'
    for n, c in cq.items():
        c['lignes'] = replier(g[n])
    d['lignes'] = composer(d, L, H)
    return d


# ---------------------------------------------------------------------------
# JINGLE BELLS, version 3 — le 29/09/2026 : « retire la cape tout court, elle
# sert à rien en vrai ». Le calque Cape disparaît (avec les quelques pixels
# égarés qu'il cachait sous le plastron).
# ---------------------------------------------------------------------------
def corriger_jingle_v3(d):
    d = corriger_jingle_v2(d)
    d['calques'] = [c for c in d['calques'] if c['nom'] != 'Cape']
    d['lignes'] = composer(d, L_, H_)
    return d


# ---------------------------------------------------------------------------
# 2HOLLIS, SORA, ISAAC — validés le 08/10/2026 : « ptet vérifier si pixel en
# trop ou en moins, sinon c'est bon ». Ce que la relecture a trouvé, pixel par
# pixel (calque, x, y, lettre) — rien d'autre ne bouge :
#   - 2Hollis : un liseré de fond, en escalier, entre le bras lointain et la
#     mèche qui tombe derrière (lignes 30 à 36), dont un trou fermé de tous
#     côtés en (44,35) : bouché dans l'or le plus sombre des cheveux (E), la
#     mèche passe dans l'ombre du bras ;
#   - Sora : un trou dans le short sous la ceinture (32,49), et une encoche
#     sur le dessus de l'épaulière proche (16,31) ;
#   - Isaac : rien à l'œil. Mais sous ses larmes (leur propre calque), la
#     tête était vide : sans les larmes, deux trous. La joue est peinte
#     dessous (et son contour, là où la larme le portait), invisible tant
#     qu'elles sont là.
# ---------------------------------------------------------------------------
# Puis Flowser-Two et Yoshi, validés le même jour (« le Yoshi, garde celui que
# j'ai fait ») : des trous de fond enfermés de tous côtés —
#   - Flowser : un, entre le bout de la queue et une pointe de carapace ;
#   - Yoshi : deux sous la mâchoire, à la naissance du bras lointain, et un
#     entre la queue et la cuisse ; bouchés au contour sombre (D).
PIXELS = {
    'hollis:64x80:micro': [('Tête', x, y, 'E') for x, y in
                           ((41, 30), (42, 31), (42, 32), (43, 32), (43, 33), (44, 35), (45, 36))],
    'sora:64x80:appui': [('Jambes', 32, 49, 'U'), ('Bras', 16, 31, 'Y')],
    'flowser:64x80:boss': [('Carapace', 13, 64, 'D')],
    'yoshi:64x80:content': [('Corps', 38, 39, 'D'), ('Corps', 37, 40, 'D'), ('Corps', 21, 59, 'D')],
}


def corriger_pixels(d, cle):
    cq = {c['nom']: c for c in d['calques']}
    g = {n: grille(c, L_, H_) for n, c in cq.items()}
    for n, x, y, l in PIXELS[cle]:
        assert all(gg[y][x] == '.' for gg in g.values()), (cle, x, y, 'pas un trou')
        g[n][y][x] = l
    for n, c in cq.items():
        c['lignes'] = replier(g[n])
    d['lignes'] = composer(d, L_, H_)
    return d


def corriger_isaac(d):
    cq = {c['nom']: c for c in d['calques']}
    tete, larmes = grille(cq['Tête'], L_, H_), grille(cq['Larmes'], L_, H_)
    for y in range(H_):
        for x in range(L_):
            l = larmes[y][x]
            if l == '.' or tete[y][x] != '.': continue
            # le contour reste un contour ; la joue gauche est claire, la
            # droite dans l'ombre, comme autour
            tete[y][x] = 'L' if l == 'L' else ('A' if x < 32 else 'B')
    cq['Tête']['lignes'] = replier(tete)
    d['lignes'] = composer(d, L_, H_)
    return d


# ---------------------------------------------------------------------------
# CHOPPER — validé le 08/10/2026 : « juste le hook est cassé, retire-le, il ne
# l'a que quand il ult ». Le calque Crochet (chaîne + crochet) s'en va ; le
# poing proche, qui se refermait AUTOUR de la chaîne, avait un trou : il est
# refermé, en poing serré qui pend (lumière à gauche, ombre à droite).
# ---------------------------------------------------------------------------
POING_CHOPPER = {
    57: (9, "JIIIJJL"),
    58: (9, "LIIJJKL"),
    59: (9, ".LJJKL."),
    60: (9, "..LLL.."),
}


def corriger_chopper(d):
    d['calques'] = [c for c in d['calques'] if c['nom'] != 'Crochet']
    cq = {c['nom']: c for c in d['calques']}
    bras = grille(cq['Bras'], L_, H_)
    for y in range(57, 61):
        for x in range(8, 17): bras[y][x] = '.'
    for y, (x0, motif) in POING_CHOPPER.items():
        for i, ch in enumerate(motif):
            if ch != '.': bras[y][x0 + i] = ch
    cq['Bras']['lignes'] = replier(bras)
    d['lignes'] = composer(d, L_, H_)
    return d


CORRECTIONS = {
    'jingle:64x80:contour': corriger_jingle_v3,
    'chopper:64x80:crochet': corriger_chopper,
    'hollis:64x80:micro': lambda d: corriger_pixels(d, 'hollis:64x80:micro'),
    'sora:64x80:appui': lambda d: corriger_pixels(d, 'sora:64x80:appui'),
    'isaac:64x80:pleure': corriger_isaac,
    'flowser:64x80:boss': lambda d: corriger_pixels(d, 'flowser:64x80:boss'),
    'yoshi:64x80:content': lambda d: corriger_pixels(d, 'yoshi:64x80:content'),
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
