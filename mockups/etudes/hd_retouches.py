# -*- coding: utf-8 -*-
# SES RETOUCHES DU 08/10/2026 (hd_sources/retouches-2026-10-08.json), et ce
# qu'il m'a demandé d'y faire. Son dessin reste la base : chaque correction
# est une fonction appliquée à ses calques, qu'on relit et qu'on règle.
#   - Flowser-Two : « rempli bien le ventre, je lui ai retiré du bras » ;
#   - Chopper : « refais bien les ombres du truc dans son dos et affiche mieux
#     le pneu sur son épaule, de ma version » ;
#   - Yoshi : « j'ai un peu adapté sa taille, reprends les ombres à la Naruto,
#     les ombres seulement, même si je l'ai un peu fait déjà ».
# (2Hollis, Sora, Isaac et Cyberleek sont validés : hd_valides/.)
import io, json, math, os

L_, H_ = 64, 80
ICI = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.join(ICI, 'hd_sources', 'retouches-2026-10-08.json')


def grille(calque):
    return [list(calque['lignes'].get(str(y), '.' * L_)) for y in range(H_)]


def replier(g):
    return {str(y): ''.join(r) for y, r in enumerate(g) if any(ch != '.' for ch in r)}


def composer(d):
    img = [['.'] * L_ for _ in range(H_)]
    for c in d['calques']:
        if not c.get('visible', True): continue
        for y, r in c['lignes'].items():
            for x, l in enumerate(r):
                if l != '.': img[int(y)][x] = l
    return [''.join(r) for r in img]


def ouvrir(d):
    return {c['nom']: grille(c) for c in d['calques']}


def refermer(d, g):
    for c in d['calques']:
        c['lignes'] = replier(g[c['nom']])
    d['lignes'] = composer(d)
    return d


def dans(x, y):
    return 0 <= x < L_ and 0 <= y < H_


# ---------------------------------------------------------------------------
# FLOWSER-TWO — le ventre. Il a aminci le bras proche, qui traverse le torse
# en diagonale ; derrière, rien n'était peint : on voyait la carapace et le
# fond. Le ventre rose de Mewtwo remplit la place, de la ligne sombre du flanc
# (son H, qui continue plus bas en bord du ventre) jusqu'au bras.
# Ombres : lumière en haut à gauche — un trait C collé sous le bras (ombre
# portée), B juste en dessous et sous l'aisselle, Q le long du flanc éclairé,
# A ailleurs. Le C qui marquait l'ancien bras, sous le ventre, s'éclaire.
# ---------------------------------------------------------------------------
# L'ovale du ventre, calé sur ce qu'il en montre (bord gauche en x 33-34 aux
# lignes 56-59, bas en ligne 61) ; hors de l'ovale, c'est le torse mauve,
# dans l'ombre du bras.
VENTRE = (39.5, 53.5, 6.8, 8.0)


def corriger_flowser(d):
    g = ouvrir(d)
    corps, bras = g['Corps'], g['Bras']
    zone = set()
    for y in range(44, 58):
        bord = [x for x in range(18, 36) if corps[y][x] == 'H']
        if not bord: continue
        x = max(bord) + 1
        while x < L_ and bras[y][x] == '.' and corps[y][x] in '.QABC':
            if corps[y][x] == '.': zone.add((x, y))
            x += 1
    # les roses déjà là, sous l'ancien bras : l'ombre qu'il y jetait s'en va
    for y in range(54, 59):
        for x in range(30, 38):
            if corps[y][x] in 'QABC' and bras[y][x] == '.': zone.add((x, y))
    cx, cy, rx, ry = VENTRE
    ventre = lambda x, y: ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1
    sous_bras = lambda x, y, n: any(dans(x, y - k) and bras[y - k][x] != '.' for k in range(1, n + 1))
    for x, y in sorted(zone):
        if ventre(x, y):
            if sous_bras(x, y, 1): l = 'C'                       # l'ombre portée du bras, collée dessous
            elif sous_bras(x, y, 2) or bras[y - 1][x - 1] != '.': l = 'B'
            elif not ventre(x - 1, y): l = 'Q'                   # le bord éclairé du ventre
            else: l = 'A'
        else:
            l = 'H' if sous_bras(x, y, 1) else 'G'               # le torse, à l'ombre du bras
        corps[y][x] = l
    return refermer(d, g)


# ---------------------------------------------------------------------------
# CHOPPER — 1. le rouleau beige dans son dos (son ajout, à la place de la
# bonbonne) : sa silhouette telle quelle, les ombres refaites comme un
# cylindre couché en diagonale, éclairé d'en haut à gauche — une bande de
# lumière sur le dessus, l'ombre franche dessous, les tours de bande qui
# l'enroulent, et le bouchon sombre au bout.
# 2. le pneu : il n'en restait qu'une lisière à gauche du bras. Il passe
# maintenant SUR l'épaule proche, comme sur le sprite du jeu (« WmWm » en
# haut à gauche du corps) : le boudin de caoutchouc qui dépasse au-dessus de
# l'épaule, son trou, ses rainures et ses pointes d'acier ; il redescend
# derrière le bras.
# ---------------------------------------------------------------------------
CHOPPER_COULEURS = {
    '4': '#9c9478',   # le beige du rouleau, à l'ombre
    '5': '#706852',   # le beige au plus sombre (dessous, creux des tours)
}


def rouleau(dos):
    tube = {(x, y) for y in range(16, 32) for x in range(40, L_) if dos[y][x] in '3q'}
    bout = {(x, y) for y in range(16, 32) for x in range(40, L_) if dos[y][x] in 'zgAB'}
    ax, ay, bx, by = 44.5, 28.5, 56.5, 20.5
    n = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / n, (by - ay) / n
    nx, ny = -uy, ux                                     # vers le bas à droite
    t_ = lambda x, y: (x + .5 - ax) * ux + (y + .5 - ay) * uy
    s_ = lambda x, y: (x + .5 - ax) * nx + (y + .5 - ay) * ny
    # colonne par colonne : la lisière du haut prend la lumière, la moitié
    # haute reste claire, la moitié basse passe à l'ombre, la lisière du bas
    # au plus sombre
    for x in {a for a, _ in tube}:
        ys = sorted(b for a, b in tube if a == x)
        haut, bas = ys[0], ys[-1]
        for y in ys:
            v = (y - haut) / max(1, bas - haut)
            k = 0 if y == haut else 3 if y == bas and bas - haut >= 2 else 1 if v < .5 else 2
            # un tour de bande tous les trois pixels le long du rouleau : un
            # cran plus sombre, seulement côté lumière (dans l'ombre il se perd)
            if (t_(x, y) % 3.2) < 1.0 and k < 2: k += 1
            dos[y][x] = 'pq45'[k]
    for x, y in bout:
        s = s_(x, y)
        voisins = [s_(a, b) for a, b in bout]
        v = (s - min(voisins)) / (max(voisins) - min(voisins))
        dos[y][x] = 'x' if v < .22 else 'z' if v < .55 else 'g' if v < .85 else 'C'


def pneu(dos, bras, corps):
    # on efface l'ancienne lisière (à gauche, et la bande entre le bras et le ventre)
    for y in range(24, 60):
        for x in range(0, 24):
            if dos[y][x] != '.': dos[y][x] = '.'
    cx, cy, rx, ry, rot = 13.2, 38.0, 9.0, 14.2, math.radians(14)
    ix, iy = 4.4, 8.6
    co, si = math.cos(rot), math.sin(rot)
    lumiere = (-.6, -.8)

    def local(x, y):
        dx, dy = x + .5 - cx, y + .5 - cy
        return dx * co + dy * si, -dx * si + dy * co

    anneau = {}
    for y in range(H_):
        for x in range(L_):
            a, b = local(x, y)
            ext = (a / rx) ** 2 + (b / ry) ** 2
            inn = (a / ix) ** 2 + (b / iy) ** 2
            if ext <= 1 and inn > 1:
                # r : 0 au bord du trou, 1 au bord extérieur
                re = math.sqrt(ext); ri = math.sqrt(inn)
                ra = (ri - 1) / max(.01, (ri - 1) + (1 - re) * ri / max(re, .01))
                ang = math.atan2(b / ry, a / rx)
                nxl, nyl = math.cos(ang), math.sin(ang)
                # la normale, revenue à l'écran
                nx_, ny_ = nxl * co - nyl * si, nxl * si + nyl * co
                anneau[(x, y)] = (ra, ang, nx_ * lumiere[0] + ny_ * lumiere[1])
    for (x, y), (ra, ang, lum) in anneau.items():
        ext_bord = any((x + dx, y + dy) not in anneau and not (local(x + dx, y + dy)[0] ** 2 / ix ** 2 + local(x + dx, y + dy)[1] ** 2 / iy ** 2 <= 1)
                       for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        int_bord = any(local(x + dx, y + dy)[0] ** 2 / ix ** 2 + local(x + dx, y + dy)[1] ** 2 / iy ** 2 <= 1
                       for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if ext_bord:
            l = 'C' if lum > .25 else 'D'
        elif int_bord:
            l = 'C'                                                  # le dedans du trou
        elif ra > .5:                                                # la bande de roulement
            l = 'x' if lum > .45 else 'A' if lum > -.2 else 'B'
            if (math.degrees(ang) % 24) < 7: l = 'B' if l != 'B' else 'C'   # ses rainures
        else:                                                        # le flanc
            l = 'A' if lum > .3 else 'B'
        dos[y][x] = l
    # ses pointes d'acier, sur le dessus et le côté qu'on voit : une base de
    # deux pixels dans le caoutchouc, la pointe qui sort, claire côté lumière
    for deg in (-140, -104, -68, 176, 146):
        a = math.radians(deg)
        ex, ey = rx * math.cos(a), ry * math.sin(a)
        nl = math.hypot(ex / rx ** 2, ey / ry ** 2)
        nlx, nly = (ex / rx ** 2) / nl, (ey / ry ** 2) / nl
        px_ = cx + ex * co - ey * si; py_ = cy + ex * si + ey * co
        nx_, ny_ = nlx * co - nly * si, nlx * si + nly * co
        avant_ = None
        for k, l in ((-.6, 'm'), (.5, 'l'), (1.5, 'k')):
            X, Y = int(px_ + nx_ * k), int(py_ + ny_ * k)
            if avant_ and X != avant_[0] and Y != avant_[1] and dans(X, avant_[1]):
                dos[avant_[1]][X] = 'l'                          # pas de pointe qui ne tient qu'en diagonale
            if dans(X, Y): dos[Y][X] = l
            avant_ = (X, Y)
        for sgn in (1, -1):                                   # la base, en travers
            X, Y = int(px_ - nx_ * .3 + sgn * ny_ * -.9), int(py_ - ny_ * .3 + sgn * nx_ * .9)
            if dans(X, Y) and dos[Y][X] in 'xABCD.': dos[Y][X] = 'm'


def pointes_epauliere(bras):
    """Les pointes de l'épaulière, devant le pneu : en acier clair, sinon
    elles se perdent dans le caoutchouc sombre."""
    for x in range(10, 28):
        ys = [y for y in range(22, 30) if bras[y][x] == 'n']
        for i, y in enumerate(ys):
            bras[y][x] = 'k' if i == 0 else 'l' if i < len(ys) - 1 else 'm'


def corriger_chopper(d):
    d['couleurs'].update(CHOPPER_COULEURS)
    g = ouvrir(d)
    rouleau(g['Dos'])
    pneu(g['Dos'], g['Bras'], g['Corps'])
    pointes_epauliere(g['Bras'])
    return refermer(d, g)


# ---------------------------------------------------------------------------
# YOSHI — les ombres seulement, à la Naruto. Ses formes, ses contours (D, F,
# N), ses reflets (O sur le museau et les bords, P, J) et ses détails (yeux,
# bouche, pics rouges, semelles) ne bougent pas ; seules les ombres sont
# refaites, comme sur le Naruto validé :
#   - lumière en haut à gauche ;
#   - chaque volume (tête, torse, bras, jambes, chaussures) garde son ton de
#     base côté lumière et prend UN ton d'ombre franc, en aplat, sur le côté
#     qui s'en détourne (à droite et dessous) — sur environ un tiers de sa
#     largeur, sans dégradé ni rayures ;
#   - le ton le plus sombre ne sert qu'aux ombres portées, collées sous ce qui
#     passe devant (la tête sur le cou, le bras sur le flanc, le ventre sur
#     les cuisses), et aux traits qu'il avait mis (bord du ventre, contours).
# ---------------------------------------------------------------------------
YOSHI_TONS = {
    # matière : (lumière, ombre, ombre portée), les lettres recalculées, les
    # lettres gardées telles quelles (reflets)
    'vert': ('A', 'B', 'C', set('ABC'), set('O')),
    'blanc': (None, 'E', 'R', set('PQER'), set()),
    'chaussure': ('K', 'L', 'M', set('KL'), set('J')),
}
MATIERE = {l: m for m, (_, _, _, refaites, gardees) in YOSHI_TONS.items() for l in refaites | gardees}
MATIERE.update({'M': 'chaussure'})
DEHORS = set('.defgWXYZabc')            # la bouche et les yeux comptent comme du vide pour l'ombre


def corriger_yoshi(d):
    g = ouvrir(d)
    noms = [c['nom'] for c in d['calques']]          # de l'arrière vers l'avant
    rang = {}                                         # quel calque se voit, pixel par pixel
    for i, n in enumerate(noms):
        for y in range(H_):
            for x in range(L_):
                if g[n][y][x] != '.': rang[(x, y)] = i
    comp = composer(d)
    for i, n in enumerate(noms):
        G = g[n]
        dedans = lambda x, y: dans(x, y) and G[y][x] not in DEHORS
        avant = [r[:] for r in G]
        for y in range(H_):
            for x in range(L_):
                c = avant[y][x]
                m = MATIERE.get(c)
                if not m or rang.get((x, y)) != i: continue
                lum, omb, portee, refaites, gardees = YOSHI_TONS[m]
                if c in gardees or c not in refaites: continue
                if m == 'blanc' and n == 'Tête' and y < 22: continue       # le blanc des yeux
                # un trait (contour, bord du ventre) reste : le ton sombre qui
                # touche le vide ou une autre matière
                if c in (portee, 'C', 'R', 'M') and any(
                        not dans(x + a, y + b) or MATIERE.get(comp[y + b][x + a]) != m
                        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    continue
                # l'ombre portée : quelque chose d'un calque de devant juste au-dessus
                dessus = lambda a, b: dans(x + a, y + b) and rang.get((x + a, y + b), -1) > i
                if dessus(0, -1) or dessus(-1, -1):
                    G[y][x] = portee; continue
                if dessus(0, -2) or dessus(-1, -2) or dessus(-2, -2):
                    G[y][x] = omb; continue
                # sous le museau qui avance, la mâchoire est à l'ombre
                if m == 'blanc' and n == 'Tête' and x >= 32 and any(
                        dans(x - a, y - b) and MATIERE.get(avant[y - b][x - a]) == 'vert' for a, b in ((0, 1), (1, 1), (0, 2))):
                    G[y][x] = omb; continue
                # l'ombre propre : un tiers de la largeur du volume, du côté
                # opposé à la lumière
                x0 = x
                while dedans(x0 - 1, y): x0 -= 1
                x1 = x
                while dedans(x1 + 1, y): x1 += 1
                w = max(1, min(5, round((x1 - x0 + 1) * .3)))
                ombre = any(not dedans(x + t, y + round(t * .7)) for t in range(1, w + 1))
                if ombre: G[y][x] = omb
                elif lum: G[y][x] = lum
                elif c in 'ER': G[y][x] = 'Q'
    return refermer(d, g)


CORRECTIONS = {
    'flowser:64x80:boss': corriger_flowser,
    'chopper:64x80:crochet': corriger_chopper,
    'yoshi:64x80:content': corriger_yoshi,
}


def tous():
    o = json.load(io.open(SOURCE, encoding='utf-8'))['dessins']
    sortie = {}
    for cle, f in CORRECTIONS.items():
        d = json.loads(json.dumps(o[cle]))
        assert composer(d) == d['lignes'], cle
        d = f(d)
        sortie[cle] = {'rows': d['lignes'], 'pal': d['couleurs'], 'valide': False,
                       'calques': [{'nom': c['nom'], 'dossier': c.get('dossier', ''), 'lignes': c['lignes']}
                                   for c in d['calques']]}
    return sortie


if __name__ == '__main__':
    for k, v in tous().items():
        print(k, len(v['pal']), 'couleurs')
