# -*- coding: utf-8 -*-
# Lancer : py mockups/etudes/hd_persos.py
# Génère mockups/persos-hd.dessins.js pour le test de résolution :
#   - 24x30 et 32x40 : Naruto et Jingle Bells redessinés à la main à partir de
#     leur sprite 16x20 du jeu (hd_dessins.py) ;
#   - 48x60 et 64x80 : chara-designs refaits de zéro (hd_naruto.py,
#     hd_jingle.py, moteur hd_design.py), chacun avec et sans contour.
import json, io, os, sys

# Le dépôt : ce fichier vit dans mockups/etudes/.
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

NARUTO = dict(
  rows=["...hH.HH.Hh.....", "..HHHHHHHHHH....", ".hHHHHHHHHHHh...", "..hHHHHHHHHh....",
        "..KKKKKKKKKK....", "..KKMMMMMMKK....", "..SSSSSSSSSS....", "..SSSESSSSES....",
        "..swSSSSSSws....", "...SSSSSSSS.....",
        "....KKKKKK......", "..KKKKKKKKKK....", ".SKKKKKKKKKKS...", ".SOOOOKKOOOOS...",
        "..OOOOKKOOOO....", "..KKKKKKKKKK....", "...PP....PP.....", "...WW....PP.....",
        "..PPP....PPP....", "..KKK....KKK...."],
  pal={'H': '#ffd23e', 'h': '#e2a71c', 'M': '#d9dfe8', 'S': '#f8c890', 's': '#d99a63', 'w': '#c08050',
       'E': '#173e8f', 'O': '#ff8c1a', 'o': '#d96b08', 'W': '#f2f2f5', 'K': '#131315', 'P': '#e5730f'})

JINGLE = dict(
  rows=["......WG........", ".....WgGg.......", ".....WGGg.......", "....WGGGgg......",
        "....WGGGgd......", "...WGGGGggd.....", "...WGGGGggd.....", "..gWGGGGgggd....",
        "..dgGGGgggdg....", "..RVRVRVRVRV....",
        "....rvrvrv......", "..SVvVVVVvVS....", ".SSVvVVVVvVSS...", ".SSlvVVVVvlSS...",
        ".SrrlSssSlrrS...", "..rRRlsSlRRr....", "...RRRllRRR.....", "...SS....SS.....",
        "...SS....SS.....", "..GSS....SSG...."],
  pal={'G': '#f5c542', 'g': '#c9992a', 'W': '#ffe9a0', 'd': '#8a6a15', 'R': '#a8232f', 'r': '#7a1620',
       'V': '#1f5c3a', 'v': '#143f28', 'l': '#3fae70', 'S': '#b9c0cb', 's': '#7e8794', 'K': '#241318'})


def grille(rows):
    return [list(r) for r in rows]


def scale2x(g):
    h, w = len(g), len(g[0])
    px = lambda x, y: g[y][x] if 0 <= x < w and 0 <= y < h else '.'
    o = [['.'] * (w * 2) for _ in range(h * 2)]
    for y in range(h):
        for x in range(w):
            P = g[y][x]; A = px(x, y - 1); B = px(x + 1, y); C = px(x - 1, y); D = px(x, y + 1)
            e0 = A if (C == A and C != D and A != B) else P
            e1 = B if (A == B and A != C and B != D) else P
            e2 = C if (D == C and D != B and C != A) else P
            e3 = D if (B == D and B != A and D != C) else P
            o[2 * y][2 * x] = e0; o[2 * y][2 * x + 1] = e1
            o[2 * y + 1][2 * x] = e2; o[2 * y + 1][2 * x + 1] = e3
    return o


def scale3x(g):
    h, w = len(g), len(g[0])
    px = lambda x, y: g[y][x] if 0 <= x < w and 0 <= y < h else '.'
    o = [['.'] * (w * 3) for _ in range(h * 3)]
    for y in range(h):
        for x in range(w):
            A, B, C = px(x - 1, y - 1), px(x, y - 1), px(x + 1, y - 1)
            D, E, F = px(x - 1, y), px(x, y), px(x + 1, y)
            G, H, I = px(x - 1, y + 1), px(x, y + 1), px(x + 1, y + 1)
            e = [E] * 9
            if D == B and B != F and D != H: e[0] = D
            if (D == B and B != F and D != H and E != C) or (B == F and B != D and F != H and E != A): e[1] = B
            if B == F and B != D and F != H: e[2] = F
            if (D == B and B != F and D != H and E != G) or (D == H and D != B and H != F and E != A): e[3] = D
            if (B == F and B != D and F != H and E != I) or (H == F and D != H and B != F and E != C): e[5] = F
            if D == H and D != B and H != F: e[6] = D
            if (D == H and D != B and H != F and E != I) or (H == F and D != H and B != F and E != G): e[7] = H
            if H == F and D != H and B != F: e[8] = F
            for j in range(3):
                for i in range(3):
                    o[3 * y + j][3 * x + i] = e[3 * j + i]
    return o


def nearest(g, W, H):
    h, w = len(g), len(g[0])
    return [[g[min(h - 1, int((y + .5) * h / H))][min(w - 1, int((x + .5) * w / W))] for x in range(W)] for y in range(H)]


def agrandir(rows, k):
    g = grille(rows)
    if k == 2: return scale2x(g)
    if k == 3: return scale3x(g)
    if k == 1.5:
        # 1,5 : Scale3x puis on garde un pixel sur deux, en choisissant dans
        # chaque bloc 2x2 la lettre majoritaire (à égalité, celle du coin haut
        # gauche) — le lissage des diagonales survit, les blocs restent nets.
        g3 = scale3x(g)
        o = []
        for y in range(len(g3) // 2):
            r = []
            for x in range(len(g3[0]) // 2):
                b = [g3[2 * y][2 * x], g3[2 * y][2 * x + 1], g3[2 * y + 1][2 * x], g3[2 * y + 1][2 * x + 1]]
                best = max(b, key=lambda l: (b.count(l), -b.index(l)))
                r.append(best)
            o.append(r)
        return o
    raise ValueError(k)


def texte(g):
    return [''.join(r) for r in g]


def ecrire(sortie):
    lignes = ['// ---------------------------------------------------------------------------',
              '// PERSOS HD — mes dessins de départ pour mockups/persos-hd.html.',
              '// Généré par mockups/etudes/hd_persos.py — ne pas retoucher à la main.',
              '// 24x30 et 32x40 : redessinés à partir du sprite 16x20 du jeu ; 48x60 et',
              '// 64x80 : chara-designs refaits de zéro, avec et sans contour. Ce que tu',
              '// retouches dans le mockup vit dans ton navigateur, pas ici.',
              '// ---------------------------------------------------------------------------',
              'export const DESSINS = {']
    for cle, d in sortie.items():
        L = len(d['rows'][0])
        for r in d['rows']:
            assert len(r) == L, (cle, r)
        utilisees = set(''.join(d['rows'])) - {'.'}
        manque = utilisees - set(d['pal'])
        assert not manque, (cle, manque)
        pal = {k: v for k, v in d['pal'].items() if k in utilisees}
        lignes.append(f'  {json.dumps(cle)}: {{')
        lignes.append('    pal: ' + json.dumps(pal, ensure_ascii=False) + ',')
        lignes.append('    rows: [')
        lignes += ['      ' + json.dumps(r) + ',' for r in d['rows']]
        lignes.append('    ],')
        if d.get('calques') and d.get('carte'):
            # une partie du corps = un calque ; la carte dit, lettre par lettre,
            # à quelle partie va chaque pixel
            lignes.append('    calques: [')
            lignes += ['      ' + json.dumps(c, ensure_ascii=False) + ',' for c in d['calques']]
            lignes.append('    ],')
            lignes.append('    carte: [')
            lignes += ['      ' + json.dumps(r) + ',' for r in d['carte']]
            lignes.append('    ],')
        elif d.get('calques'):
            # un dessin validé : ses calques tels qu'il les a faits, lignes non
            # vides seulement (ils peuvent se chevaucher) ; une proposition
            # (Leon) arrive sous la même forme, sans la marque « validé »
            if d.get('valide', True): lignes.append('    valide: true,')
            lignes.append('    calques: [')
            lignes += ['      ' + json.dumps(c, ensure_ascii=False) + ',' for c in d['calques']]
            lignes.append('    ],')
        lignes.append('  },')
    lignes.append('};')
    io.open(os.path.join(REPO, 'mockups', 'persos-hd.dessins.js'), 'w', encoding='utf-8', newline='\n').write('\n'.join(lignes) + '\n')


# Ce que chaque chara-design de zéro donne : taille et style de contour.
# Jingle : l'utilisateur garde le 64x80 avec contour comme référence.
# Naruto v2 : 64x80 et 80x100 (le plus fin que le canvas du jeu affiche
# encore à peu près pixel pour pixel), dans les trois styles de contour.
# Le format retenu (« on garde un seul format ») : lui seul a ses calques par
# pièce, rangés en dossiers par partie du corps.
FORMAT = 64
# Un calque par partie du corps (« pas aussi précis : tête, bras, pieds… »),
# de l'arrière vers l'avant : c'est l'ordre d'empilement du mockup.
PARTIES = {
    'naruto': ['Jambes', 'Pieds', 'Torse', 'Bras', 'Tête'],
    'jingle': ['Cape', 'Jambes', 'Pieds', 'Torse', 'Bras', 'Écharpe', 'Cloche'],
}
RENDUS = {
    'jingle': [(48, 60, True), (48, 60, False), (64, 80, True), (64, 80, False)],
    'naruto': [(64, 80, 'anime'), (64, 80, 'silhouette'), (64, 80, 'jingle'),
               (80, 100, 'anime'), (80, 100, 'silhouette'), (80, 100, 'jingle')],
}


if __name__ == '__main__':
    import hd_dessins, importlib
    sortie = {}
    for ck, base in (('naruto', NARUTO), ('jingle', JINGLE)):
        # 24x30 et 32x40 : redessinés à partir du sprite du jeu
        for k in (1.5, 2):
            L, H = int(16 * k), int(20 * k)
            cle = f'{ck}:{L}x{H}'
            main = hd_dessins.DESSINS.get(cle)
            if main:
                sortie[cle] = {'rows': main['rows'], 'pal': main['pal']}
            else:
                sortie[cle] = {'rows': texte(agrandir(base['rows'], k)), 'pal': dict(base['pal'])}
        # 48x60 et 64x80 : chara-design refait de zéro, avec et sans contour
        try:
            mod = importlib.import_module('hd_' + ck)
        except ModuleNotFoundError:
            continue
        D = mod.dessin()
        for L, H, style in RENDUS[ck]:
            G = D.rendre(L, H, contour=style, interdites=L // 16)
            rows, pal = D.lignes(G)
            nom = {True: 'contour', False: 'sans'}.get(style, style)
            sortie[f'{ck}:{L}x{H}:{nom}'] = {'rows': rows, 'pal': pal}
            if L == FORMAT:
                calques, carte = D.calques(G, PARTIES[ck])
                sortie[f'{ck}:{L}x{H}:{nom}'].update(calques=calques, carte=carte)
    # Ses dessins validés remplacent les dessins générés de la même clé.
    import hd_valides
    for cle, d in hd_valides.charger().items():
        sortie[cle] = d
        print('validé :', cle)
    # Leon : trois propositions sur la base de son Naruto validé (hd_leon.py)
    import hd_leon
    for cle, d in hd_leon.tous().items():
        sortie[cle] = d
        print('proposition :', cle)
    # Le Gardien Éternel : trois poses de héros (hd_gardien_poses.py)
    import hd_gardien_poses
    for cle, d in hd_gardien_poses.tous().items():
        sortie[cle] = d
        print('proposition :', cle)
    # Mamie Trayette, v2 dessinée à partir de zéro (hd_mamie2.py) : voûtée sur
    # sa canne. (La v1 tirée du corps de Leon, hd_mamie*.py, a été refusée.)
    # (sa retouche de la v2 est retenue depuis : hd_valides/mamie-64x80.json)
    # 2Hollis d'après ses images : le corps de Leon « debout » et la tête de
    # Naruto, comme le Gardien (hd_2hollis.py), posé trois fois (hd_2hollis_poses.py)
    import hd_2hollis_poses
    for k, v in hd_2hollis_poses.tous().items():
        sortie[k] = v; print('proposition :', k)
    # Sora d'après ses images (Kingdom Hearts 1) : même base, trois poses à la Keyblade
    import hd_sora_poses
    for k, v in hd_sora_poses.tous().items():
        sortie[k] = v; print('proposition :', k)
    # « Fais tous les personnages d'un coup » (07/10) : Cyberleek sur la base
    # du roster ; Isaac, Chopper, Yoshi, Flowser-Two dessinés en formes
    import hd_cyberleek_poses, hd_isaac, hd_chopper, hd_yoshi, hd_flowser
    for mod in (hd_isaac, hd_cyberleek_poses, hd_chopper, hd_yoshi, hd_flowser):
        for k, v in mod.tous().items():
            sortie[k] = v; print('proposition :', k)
    # Yuki, dessiné de zéro d'après ses images (hd_yuki_v1.py, puis trois poses
    # dans hd_yuki.py) : sa retouche de la pose « fighter » est retenue depuis
    # (hd_valides/yuki-64x80.json).
    ecrire(sortie)
    print(json.dumps({k: (len(v['rows'][0]), len(v['rows']), len(v['pal'])) for k, v in sortie.items()}))
