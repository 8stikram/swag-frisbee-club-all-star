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
# Ensuite, le même jour : Flowser-Two validé sur SA retouche de ma correction
# du ventre, et Yoshi validé tel qu'il l'avait fait (« garde celui que j'ai
# fait ») — ma passe d'ombres à la Naruto est abandonnée. Les deux sont dans
# hd_valides/ ; il ne reste ici que Chopper.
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


CORRECTIONS = {
    'chopper:64x80:crochet': corriger_chopper,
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
