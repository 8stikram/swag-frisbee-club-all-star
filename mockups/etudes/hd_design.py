# -*- coding: utf-8 -*-
# Petit atelier de dessin pour les chara-designs HD (48x60 et 64x80).
#
# On décrit un perso en FORMES dans un repère de 48 x 60 unités (x vers la
# droite, y vers le bas), de l'arrière vers l'avant. Chaque forme porte une
# matière (or, acier, cape…). Le moteur :
#   1. pixelise les formes à la résolution voulue (centre des pixels) ;
#   2. ombre chaque matière, lumière en haut à gauche : la position d'un pixel
#      dans sa zone (gauche/droite, haut/bas) donne sa teinte sur 4 tons ;
#   3. trace les séparations entre FAMILLES de pièces (ce qui est derrière
#      s'assombrit au contact de ce qui est devant ; deux pièces d'une même
#      famille, comme les pans d'une veste, ne sont jamais séparées) puis le
#      contour extérieur, selon le style :
#        'jingle'     liseré de la teinte la plus sombre de chaque matière, plus
#                     clair côté lumière (sel-out), séparations sombres ;
#        'anime'      trait d'encre uniforme autour et entre les familles ;
#        'silhouette' trait d'encre autour du perso seulement ;
#        'sans'       aucun trait, juste les ombres portées ;
#   4. applique les retouches à la main, pixel par pixel, par résolution.
# Chaque forme et chaque retouche appartient à une PIÈCE (un calque), rangée
# dans un dossier par partie du corps : D.calque('Cheveux', 'Tête') vaut pour
# tout ce qu'on dessine ensuite. Le rendu dit, pour chaque pixel, de quelle
# pièce il vient : c'est ce qui donne les calques du mockup.
import math

TONS = ('hi', 'base', 'shade', 'deep', 'out')


class Dessin:
    def __init__(self, materiaux):
        self.mat = materiaux          # nom -> {hi, base, shade, deep, out, [seuils], [poids]}
        self.formes = []              # (test(x, y) -> bool, matiere ou fonction, tonForce, calque)
        self.retouches = {}           # L -> [(x, y, 'mat:ton' ou '.', calque)]
        self.courant = ('Dessin', '')  # la pièce en cours : (nom, dossier)

    def calque(self, nom, dossier=''):
        self.courant = (nom, dossier)

    # ---- les formes (unités de dessin) ------------------------------------
    def _ajoute(self, test, mat, bbox, res=None):
        # res : les largeurs (48, 64, 80…) où la forme existe ; None = partout
        self.formes.append((test, mat, bbox, res, self.courant))

    def poly(self, pts, mat, res=None):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        def test(x, y, pts=pts):
            dedans = False
            n = len(pts)
            for i in range(n):
                x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % n]
                if (y1 > y) != (y2 > y):
                    xi = x1 + (y - y1) * (x2 - x1) / (y2 - y1)
                    if x < xi: dedans = not dedans
            return dedans
        self._ajoute(test, mat, (min(xs), min(ys), max(xs), max(ys)), res)

    def ellipse(self, cx, cy, rx, ry, mat, res=None):
        self._ajoute(lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, mat, (cx - rx, cy - ry, cx + rx, cy + ry), res)

    def rect(self, x0, y0, x1, y1, mat, res=None):
        self._ajoute(lambda x, y: x0 <= x <= x1 and y0 <= y <= y1, mat, (x0, y0, x1, y1), res)

    def trait(self, pts, e, mat, res=None):
        # une ligne brisée d'épaisseur e (capsules)
        r = e / 2
        segs = list(zip(pts, pts[1:]))
        def test(x, y):
            for (ax, ay), (bx, by) in segs:
                dx, dy = bx - ax, by - ay
                L2 = dx * dx + dy * dy or 1e-9
                t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / L2))
                if (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= r * r: return True
            return False
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        self._ajoute(test, mat, (min(xs) - r, min(ys) - r, max(xs) + r, max(ys) + r), res)

    def px(self, L, liste, sur=None):
        # retouches à la main pour une résolution : [(x, y, 'mat:ton')]. `sur` :
        # les matières où elles ont le droit de tomber (un trait de moustache ne
        # déborde jamais du visage si sa forme change).
        self.retouches.setdefault(L, []).extend((x, y, v, self.courant, sur) for x, y, v in liste)

    def motif(self, L, x0, y0, lignes, cles, sur=None):
        # un petit bloc dessiné en lettres : cles = {'a': 'or:hi', ...}, ' ' = rien
        for j, r in enumerate(lignes):
            for i, ch in enumerate(r):
                if ch != ' ': self.px(L, [(x0 + i, y0 + j, cles.get(ch, ch))], sur)

    # ---- le rendu -----------------------------------------------------------
    def rendre(self, L, H, contour=True, interdites=None):
        style = {True: 'jingle', False: 'sans'}.get(contour, contour)
        assert style in ('jingle', 'anime', 'silhouette', 'sans'), style
        encre = style in ('anime', 'silhouette')
        s = L / 48.0
        M = [[None] * L for _ in range(H)]     # (matiere, tonForce ou None, calque)
        self.pieces = [[None] * L for _ in range(H)]   # la pièce de chaque pixel
        for k, (test, mat, (bx0, by0, bx1, by1), res, piece) in enumerate(self.formes):
            if res and L not in res: continue
            x0 = max(0, int(bx0 * s) - 1); x1 = min(L - 1, int(bx1 * s) + 1)
            y0 = max(0, int(by0 * s) - 1); y1 = min(H - 1, int(by1 * s) + 1)
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    u, v = (x + .5) / s, (y + .5) / s
                    if test(u, v):
                        m = mat(u, v) if callable(mat) else mat
                        if m is None: continue
                        if m == '.': M[y][x] = None; self.pieces[y][x] = None; continue
                        nom, _, ton = m.partition(':')
                        M[y][x] = (nom, ton or None, k)
                        self.pieces[y][x] = piece
        nomDe = lambda x, y: (M[y][x][0] if 0 <= x < L and 0 <= y < H and M[y][x] else None)
        calqueDe = lambda x, y: (M[y][x][2] if 0 <= x < L and 0 <= y < H and M[y][x] else -1)
        T = [[None] * L for _ in range(H)]
        # 2. le modelé
        for y in range(H):
            for x in range(L):
                c = M[y][x]
                if not c: continue
                nom, force, _ = c
                if force: T[y][x] = force; continue
                P = self.mat[nom]
                g = x
                while nomDe(g - 1, y) == nom: g -= 1
                d = x
                while nomDe(d + 1, y) == nom: d += 1
                h = y
                while nomDe(x, h - 1) == nom: h -= 1
                b = y
                while nomDe(x, b + 1) == nom: b += 1
                tx = (x - g + .5) / (d - g + 1)
                ty = (y - h + .5) / (b - h + 1)
                wx, wy = P.get('poids', (.62, .38))
                t = wx * tx + wy * ty
                seuils = P.get('seuils', (.2, .62, .86))
                if t < seuils[0] and (d - g + 1) >= 4 * s: ton = 'hi'
                elif t < seuils[1]: ton = 'base'
                elif t < seuils[2]: ton = 'shade'
                else: ton = 'deep'
                T[y][x] = ton
        # 3a. nettoyage : un pixel isolé prend le ton de ses voisins
        for _ in range(2):
            for y in range(H):
                for x in range(L):
                    c = M[y][x]
                    if not c or c[1]: continue
                    vois = [T[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                            if 0 <= x + dx < L and 0 <= y + dy < H and M[y + dy][x + dx] and M[y + dy][x + dx][0] == c[0] and not M[y + dy][x + dx][1]]
                    if len(vois) >= 3 and T[y][x] not in vois:
                        T[y][x] = max(set(vois), key=vois.count)
        # 3b. séparations entre familles : ce qui est derrière s'assombrit au
        # contact de ce qui est devant
        famille = lambda n: self.mat[n].get('groupe', n)
        T2 = [r[:] for r in T]
        for y in range(H):
            for x in range(L):
                c = M[y][x]
                if not c or c[1] == 'out': continue
                nom, _, k = c
                devant = []
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n = nomDe(x + dx, y + dy)
                    if n and famille(n) != famille(nom) and calqueDe(x + dx, y + dy) > k and self.mat[nom].get('separe', True) and self.mat[n].get('separe', True):
                        devant.append((dx, dy))
                if not devant: continue
                if style == 'jingle':
                    T2[y][x] = 'deep'
                elif style == 'anime':
                    T2[y][x] = 'encre'
                elif any(d in ((-1, 0), (0, -1)) for d in devant):
                    # sans contour : seulement l'ombre portée (lumière en haut à gauche)
                    T2[y][x] = 'deep' if T[y][x] in ('shade', 'deep') else 'shade'
        T = T2
        # 3c. le contour extérieur
        if style != 'sans':
            T2 = [r[:] for r in T]
            for y in range(H):
                for x in range(L):
                    if not M[y][x]: continue
                    vide = [(dx, dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if not nomDe(x + dx, y + dy)]
                    if not vide: continue
                    if encre:
                        T2[y][x] = 'encre'; continue
                    cote_ombre = any(d in ((1, 0), (0, 1)) for d in vide)
                    T2[y][x] = 'out' if cote_ombre else ('deep' if T[y][x] in ('shade', 'deep') else 'shade')
            T = T2
        # 4. les retouches
        G = [[(('encre', 'base') if T[y][x] == 'encre' else (M[y][x][0], T[y][x])) if M[y][x] else None
              for x in range(L)] for y in range(H)]
        for (x, y, v, piece, sur) in self.retouches.get(L, []):
            if not (0 <= x < L and 0 <= y < H): continue
            if sur and not (G[y][x] and G[y][x][0] in sur): continue
            if v == '.': G[y][x] = None; self.pieces[y][x] = None; continue
            self.pieces[y][x] = piece
            nom, _, ton = v.partition(':')
            if ton == 'out' and style != 'jingle':
                # un pixel de contour posé à la main suit le style
                nom, ton = ('encre', 'base') if encre else (nom, 'deep')
            G[y][x] = (nom, ton or 'base')
        if interdites:
            for y in range(H):
                for x in range(L - interdites, L): G[y][x] = None; self.pieces[y][x] = None
        return G

    def calques(self, G, parties=None):
        # Les pièces dans l'ordre où on les dessine (de l'arrière vers l'avant),
        # et la carte qui dit, lettre par lettre, à quelle pièce va chaque pixel.
        # Avec `parties` (des noms de dossiers, de l'arrière vers l'avant), un
        # calque par PARTIE DU CORPS : toutes les pièces d'un dossier ensemble.
        if parties:
            lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
            idx = {d: lettres[i] for i, d in enumerate(parties)}
            carte = []
            for y in range(len(G)):
                r = ''
                for x in range(len(G[0])):
                    if not G[y][x]: r += '.'; continue
                    d = self.pieces[y][x][1]
                    assert d in idx, ('pièce hors des parties', self.pieces[y][x])
                    r += idx[d]
                carte.append(r)
            presentes = set(''.join(carte)) - {'.'}
            assert presentes == set(idx.values()), ('partie vide', set(idx.values()) - presentes)
            return [{'nom': d, 'dossier': ''} for d in parties], carte
        ordre = []
        for (_, _, _, _, piece) in self.formes:
            if piece not in ordre: ordre.append(piece)
        for L_, liste in self.retouches.items():
            for (_, _, _, piece, _) in liste:
                if piece not in ordre: ordre.append(piece)
        presentes = {self.pieces[y][x] for y in range(len(G)) for x in range(len(G[0])) if G[y][x]}
        ordre = [p for p in ordre if p in presentes]
        lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
        assert len(ordre) <= len(lettres), len(ordre)
        idx = {p: lettres[i] for i, p in enumerate(ordre)}
        carte = [''.join(idx[self.pieces[y][x]] if G[y][x] else '.' for x in range(len(G[0]))) for y in range(len(G))]
        return [{'nom': n, 'dossier': d} for n, d in ordre], carte

    # ---- vers les lignes du mockup -----------------------------------------
    def lignes(self, G):
        lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
        # Une lettre par COULEUR : des matières qui partagent leurs teintes
        # (les pièces d'acier) partagent aussi leurs lettres.
        couleur = lambda c: self.mat[c[0]][c[1]].lower()
        rang = {}
        for r in G:
            for c in r:
                if c:
                    k = couleur(c)
                    cle = (list(self.mat).index(c[0]), TONS.index(c[1]))
                    rang[k] = min(rang.get(k, cle), cle)
        ordre = sorted(rang, key=lambda k: rang[k])
        assert len(ordre) <= len(lettres), len(ordre)
        let = {k: lettres[i] for i, k in enumerate(ordre)}
        pal = {let[k]: k for k in ordre}
        rows = [''.join(let[couleur(c)] if c else '.' for c in r) for r in G]
        return rows, pal
