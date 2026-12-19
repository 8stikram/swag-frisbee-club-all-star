# -*- coding: utf-8 -*-
# KAEL UMBRA, LE DESIGN (19/12/2026, chapitre 10) — l'outil commun des trois
# propositions (hd_kael_a.py, hd_kael_b.py, hd_kael_c.py).
#
# Ce n'est pas encore une fiche d'animation : c'est le DESSIN, pour choisir.
# Le perso est dessiné en pixels du 64 x 80 (sol en y = 80, même taille de
# pixel que tout le monde) ; la TOILE est plus grande pour le sabre très long
# qui dépasse (comme le Susano du capitaine) : Toile(W, H, ox, oy) pose le coin
# du 64 x 80 en (ox, oy) dans la toile, et toutes les coordonnées des formes
# restent en pixels du perso (elles peuvent sortir du 64 x 80).
#
# La lumière C (hd_ombres_outils : en haut à gauche, vers l'écran) :
#   - chaque forme a son volume en DÉGRADÉ, calculé sur sa propre silhouette
#     (une hauteur tirée de la distance au bord, profil arrondi de rayon R) ;
#     jamais de « boule » sombre : un plancher d'ombre, un rebond sur le bord ;
#   - rampes de 8 tons par matière (de l'ombre à la lumière, la teinte glisse),
#     trame seulement dans une bande étroite entre deux tons ;
#   - plis (lignes de pli : creux sombre + arête claire), reflets de métal ;
#   - ombre portée en dégradé (ce qui est devant assombrit ce qui est derrière,
#     vers le bas à droite) ; trait de séparation sur la forme de derrière ;
#   - contour extérieur au ton le plus sombre de la matière (plus clair côté
#     lumière), puis l'AURA : un 2e contour coloré collé au corps.
import math
from hd_ombres_outils import LX, LY, LZ, OMBRE_DIR, quant, clamp

LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def hexa(c): return '#%02x%02x%02x' % tuple(int(round(clamp(v, 0, 255))) for v in c)


def rampe(*ancres, n=8):
    """n tons de l'ombre à la lumière, entre des couleurs d'ancrage (la teinte
    glisse d'une ancre à l'autre)."""
    A = [hx(a) for a in ancres]
    out = []
    for i in range(n):
        t = i / (n - 1) * (len(A) - 1)
        k = min(int(t), len(A) - 2)
        f = t - k
        out.append(hexa([A[k][j] + (A[k + 1][j] - A[k][j]) * f for j in range(3)]))
    return out


def dans_poly(x, y, P):
    c = False
    j = len(P) - 1
    for i in range(len(P)):
        (xi, yi), (xj, yj) = P[i], P[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            c = not c
        j = i
    return c


def dist_seg(px, py, a, b):
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy or 1e-9
    t = clamp(((px - ax) * dx + (py - ay) * dy) / L2)
    return math.hypot(px - ax - t * dx, py - ay - t * dy), t


def courbe(pts, n=6):
    """Une ligne lissée (Catmull-Rom) passant par pts."""
    if len(pts) < 3: return list(pts)
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                                   + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    out.append(pts[-1])
    return out


class Forme:
    def __init__(self, calque, mat, test, bbox, R=3.0, amb=.2, dif=.85, grad=(0, 0), spec=0.0, dur=12,
                 plis=(), lum=None, contour=True, groupe=None, coupe=None, ombre=True, decal=0.0, bande=None,
                 fixe=None):
        self.calque, self.mat, self.test, self.bbox = calque, mat, test, bbox
        self.R, self.amb, self.dif, self.grad, self.spec, self.dur = R, amb, dif, grad, spec, dur
        self.plis, self.lum, self.contour = plis, lum, contour
        self.groupe = groupe or mat
        self.coupe = coupe              # un test (x, y) : ce qui en sort n'est pas peint (un pan qui passe derrière)
        self.ombre = ombre              # reçoit les ombres portées
        self.decal = decal              # décalage de lumière (+ plus clair)
        self.bande = bande              # reflet de métal : (angle en degrés, position, largeur, force)
        self.fixe = fixe                # {(x, y): (matière, ton)} : peint à la main (le visage), pas éclairé


class Toile:
    def __init__(self, W, H, ox, oy, rampes, aura=None, trame=3.6):
        self.W, self.H, self.ox, self.oy = W, H, ox, oy
        self.rampes = rampes            # {matière: [hex de l'ombre à la lumière]}
        self.aura = aura                # (hex fort, hex doux) : le 2e contour
        self.trame = trame
        self.formes = []
        self.retouches = []             # (x, y, matière, ton | hex) posés à la main, après la lumière
        self.effaces = []

    # ---- les formes (coordonnées en pixels du perso) ------------------------
    def _bbox(self, xs, ys, m=1):
        return (min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m)

    def poly(self, calque, mat, P, lisse=False, **o):
        P = courbe(P) if lisse else list(P)
        f = Forme(calque, mat, lambda x, y, P=P: dans_poly(x, y, P), self._bbox([p[0] for p in P], [p[1] for p in P]), **o)
        self.formes.append(f)
        return f

    def ellipse(self, calque, mat, cx, cy, rx, ry, ang=0.0, **o):
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))

        def t(x, y):
            dx, dy = x - cx, y - cy
            u, v = dx * ca + dy * sa, -dx * sa + dy * ca
            return (u / rx) ** 2 + (v / ry) ** 2 <= 1
        r = max(rx, ry)
        f = Forme(calque, mat, t, (cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1), **o)
        self.formes.append(f)
        return f

    def trait(self, calque, mat, pts, e, lisse=False, **o):
        """Une ligne épaisse ; pts : (x, y) ou (x, y, épaisseur) ; e : l'épaisseur par défaut."""
        pts = [p if len(p) == 3 else (p[0], p[1], e) for p in pts]
        if lisse and len(pts) > 2:
            c = courbe([(p[0], p[1]) for p in pts])
            ws = courbe([(p[2], 0) for p in pts])
            pts = [(c[i][0], c[i][1], ws[i][0]) for i in range(len(c))]

        def t(x, y, pts=pts):
            for a, b in zip(pts, pts[1:]):
                d, s = dist_seg(x, y, a[:2], b[:2])
                if d <= (a[2] + (b[2] - a[2]) * s) / 2: return True
            return len(pts) == 1 and math.hypot(x - pts[0][0], y - pts[0][1]) <= pts[0][2] / 2
        m = max(p[2] for p in pts)
        f = Forme(calque, mat, t, self._bbox([p[0] for p in pts], [p[1] for p in pts], m), **o)
        self.formes.append(f)
        return f

    def pixels(self, calque, mat, x0, y0, lignes, cles, **o):
        """Une forme peinte à la main, pixel par pixel (le visage) : elle a sa
        place dans l'ordre des formes (les cheveux passent devant), ses tons sont
        ceux qu'on donne. lignes : chiffres = tons de `mat`, lettres = cles."""
        fx = {}
        for j, r in enumerate(lignes):
            for i, ch in enumerate(r):
                if ch in ' .': continue
                fx[(x0 + i, y0 + j)] = (mat, int(ch)) if ch.isdigit() else cles[ch]
        xs = [p[0] for p in fx]; ys = [p[1] for p in fx]
        f = Forme(calque, mat, lambda x, y: (int(math.floor(x)), int(math.floor(y))) in fx,
                  (min(xs) - 1, min(ys) - 1, max(xs) + 2, max(ys) + 2), fixe=fx, **o)
        self.formes.append(f)
        return f

    def masque(self, calque, mat, test, bbox, **o):
        f = Forme(calque, mat, test, bbox, **o)
        self.formes.append(f)
        return f

    def px(self, x, y, mat, k):
        """Un pixel posé à la main (en pixels du perso) : matière et ton (0 =
        le plus sombre ; négatif depuis le plus clair), ou mat=None et k=hex."""
        self.retouches.append((int(math.floor(x)), int(math.floor(y)), mat, k))

    def motif(self, x0, y0, lignes, cles):
        """Un bloc de pixels : cles {lettre: (matière, ton)} ; ' ' = rien ; '.' = effacer."""
        for j, r in enumerate(lignes):
            for i, ch in enumerate(r):
                if ch == ' ': continue
                if ch == '.': self.effaces.append((x0 + i, y0 + j)); continue
                m, k = cles[ch]
                self.px(x0 + i, y0 + j, m, k)

    def ligne(self, pts, mat, k, lisse=False):
        """Une ligne d'un pixel (en pixels du perso)."""
        pts = courbe(pts) if lisse else pts
        vu = []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
            for i in range(n + 1):
                t = i / n
                p = (int(math.floor(x0 + (x1 - x0) * t)), int(math.floor(y0 + (y1 - y0) * t)))
                if p not in vu: vu.append(p)
        for (x, y) in vu: self.px(x, y, mat, k)

    # ---- le rendu --------------------------------------------------------
    def rendre(self):
        W, H, ox, oy = self.W, self.H, self.ox, self.oy
        own = [[-1] * W for _ in range(H)]
        masques = []
        for i, f in enumerate(self.formes):
            x0, y0, x1, y1 = f.bbox
            m = set()
            for Y in range(max(0, int(y0 + oy) - 1), min(H, int(y1 + oy) + 2)):
                for X in range(max(0, int(x0 + ox) - 1), min(W, int(x1 + ox) + 2)):
                    x, y = X - ox + .5, Y - oy + .5
                    if f.test(x, y): m.add((X, Y))
            masques.append(m)
            for (X, Y) in m:
                x, y = X - ox + .5, Y - oy + .5
                if f.coupe and f.coupe(x, y): continue
                own[Y][X] = i
        for (x, y) in self.effaces:
            X, Y = x + ox, y + oy
            if 0 <= X < W and 0 <= Y < H: own[Y][X] = -1
        # la lumière de chaque forme, sur SA silhouette entière
        I = [[0.0] * W for _ in range(H)]
        for i, f in enumerate(self.formes):
            m = masques[i]
            vis = [(X, Y) for (X, Y) in m if own[Y][X] == i]
            if not vis: continue
            if f.lum:
                for (X, Y) in vis: I[Y][X] = f.lum(X - ox + .5, Y - oy + .5)
                continue
            if f.fixe: continue
            d = self._distance(m, f.R)
            R = max(f.R, .5)

            def h(p):
                v = min(d.get(p, 0), R) / R
                return math.sqrt(max(0, 1 - (1 - v) ** 2)) * R
            for (X, Y) in vis:
                nx = -(h((X + 1, Y)) - h((X - 1, Y))) / 2
                ny = -(h((X, Y + 1)) - h((X, Y - 1))) / 2
                nz = 1.0
                n = math.sqrt(nx * nx + ny * ny + nz * nz)
                nx, ny, nz = nx / n, ny / n, nz / n
                dl = nx * LX + ny * LY + nz * LZ
                v = f.amb + f.dif * max(0, dl)
                # rebond : le bord à l'ombre ne tombe jamais au noir
                if dl < .2: v += .06 * (1 - min(d.get((X, Y), 0), R) / R)
                if f.spec:
                    hh = nx * LX * .5 + ny * LY * .5 + nz * (LZ * .5 + .5)
                    v += f.spec * max(0, hh) ** f.dur
                x, y = X - ox + .5, Y - oy + .5
                v += f.grad[0] * x + f.grad[1] * y + f.decal
                if f.bande:
                    a, pos, larg, fort = f.bande
                    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
                    u = x * ca + y * sa
                    v += fort * max(0, 1 - abs(u - pos) / larg)
                I[Y][X] = v
            # les plis : creux sombre, arête claire juste au-dessus à gauche
            for pli in f.plis:
                pts, fort = (pli, .22) if not isinstance(pli, dict) else (pli['pts'], pli.get('fort', .22))
                pts = courbe(pts)
                if len(pts) < 2: continue
                for (X, Y) in vis:
                    x, y = X - ox + .5, Y - oy + .5
                    dm = min(dist_seg(x, y, a, b)[0] for a, b in zip(pts, pts[1:]))
                    if dm < .7: I[Y][X] -= fort
                    else:
                        dc = min(dist_seg(x - .9, y - .6, a, b)[0] for a, b in zip(pts, pts[1:]))
                        if dc < .6: I[Y][X] += fort * .55
        # les ombres portées (ce qui est devant, vers le bas à droite)
        odx, ody = OMBRE_DIR
        for Y in range(H):
            for X in range(W):
                i = own[Y][X]
                if i < 0 or not self.formes[i].ombre or self.formes[i].lum: continue
                if self.formes[i].fixe: I[Y][X] = 0.0
                for k in (1, 2, 3):
                    qx, qy = int(round(X - odx * k)), int(round(Y - ody * k))
                    if not (0 <= qx < W and 0 <= qy < H): continue
                    j = own[qy][qx]
                    if j > i and self.formes[j].groupe != self.formes[i].groupe and self.formes[j].contour:
                        I[Y][X] -= .2 * (4 - k) / 3
                        if self.formes[i].fixe and k <= 2: I[Y][X] = -1.0
                        break
        # les tons
        ton = [[None] * W for _ in range(H)]
        for Y in range(H):
            for X in range(W):
                i = own[Y][X]
                if i < 0: continue
                f = self.formes[i]
                if f.fixe:
                    m, k = f.fixe[(X - ox, Y - oy)]
                    n = len(self.rampes[m])
                    k = k if k >= 0 else n + k
                    if I[Y][X] < 0 and m == f.mat: k = max(1, k - 2)
                    ton[Y][X] = (m, k)
                    continue
                n = len(self.rampes[f.mat])
                ton[Y][X] = quant(I[Y][X], n, X, Y, self.trame)
        # le trait de séparation, sur la forme de derrière
        for Y in range(H):
            for X in range(W):
                i = own[Y][X]
                if i < 0: continue
                f = self.formes[i]
                if not f.contour: continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    qx, qy = X + dx, Y + dy
                    if not (0 <= qx < W and 0 <= qy < H): continue
                    j = own[qy][qx]
                    if j > i and self.formes[j].groupe != f.groupe and self.formes[j].contour:
                        if f.fixe:
                            m, k = ton[Y][X]
                            if m == f.mat: ton[Y][X] = (m, min(k, 2))
                        else:
                            ton[Y][X] = min(ton[Y][X], 1 if len(self.rampes[f.mat]) > 5 else 0)
                        break
        col = [[None] * W for _ in range(H)]
        for Y in range(H):
            for X in range(W):
                i = own[Y][X]
                if i < 0: continue
                t = ton[Y][X]
                col[Y][X] = self.rampes[t[0]][t[1]] if isinstance(t, tuple) else self.rampes[self.formes[i].mat][t]
        cal = [[self.formes[own[Y][X]].calque if own[Y][X] >= 0 else None for X in range(W)] for Y in range(H)]
        # les retouches à la main
        for (x, y, mat, k) in self.retouches:
            X, Y = x + ox, y + oy
            if not (0 <= X < W and 0 <= Y < H): continue
            col[Y][X] = k if mat is None else self.rampes[mat][k]
            if cal[Y][X] is None:
                cal[Y][X] = self._calque_proche(cal, X, Y)
        # le contour extérieur
        plein = [[col[Y][X] is not None for X in range(W)] for Y in range(H)]
        for Y in range(H):
            for X in range(W):
                if plein[Y][X]: continue
                best = None
                for dx, dy in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                    qx, qy = X + dx, Y + dy
                    if 0 <= qx < W and 0 <= qy < H and plein[qy][qx]:
                        i = own[qy][qx]
                        if i >= 0 and not self.formes[i].contour: continue
                        if best is None or i > best[0]: best = (i, dx, dy, cal[qy][qx])
                if best is None: continue
                i, dx, dy, c = best
                r = self.rampes[self.formes[i].mat] if i >= 0 else self.rampes[list(self.rampes)[0]]
                # côté lumière (la forme est en bas / à droite du trait) : un ton plus clair
                clair = (dx > 0 or dy > 0) and (dx * LX + dy * LY) < 0
                col[Y][X] = r[1] if clair and len(r) > 5 else r[0]
                cal[Y][X] = c
        # l'aura : un 2e contour coloré collé au corps
        if self.aura:
            fort, doux = self.aura
            plein = [[col[Y][X] is not None for X in range(W)] for Y in range(H)]
            for Y in range(H):
                for X in range(W):
                    if plein[Y][X]: continue
                    n4 = any(0 <= X + dx < W and 0 <= Y + dy < H and plein[Y + dy][X + dx]
                             and own[Y + dy][X + dx] >= 0 and self.formes[own[Y + dy][X + dx]].contour
                             or (0 <= X + dx < W and 0 <= Y + dy < H and plein[Y + dy][X + dx] and own[Y + dy][X + dx] < 0
                                 and cal[Y + dy][X + dx] not in ('Sabre', 'Aura'))
                             for dx, dy in ((0, 1), (1, 0), (0, -1), (-1, 0)))
                    if n4:
                        col[Y][X] = fort
                        cal[Y][X] = 'Aura'
            plein2 = [[col[Y][X] is not None for X in range(W)] for Y in range(H)]
            for Y in range(H):
                for X in range(W):
                    if plein2[Y][X]: continue
                    if any(0 <= X + dx < W and 0 <= Y + dy < H and cal[Y + dy][X + dx] == 'Aura'
                           for dx, dy in ((0, 1), (1, 0), (0, -1), (-1, 0))) and (X * 3 + Y * 5) % 4 == 0:
                        col[Y][X] = doux
                        cal[Y][X] = 'Aura'
        self.col, self.cal = col, cal
        return col

    def _calque_proche(self, cal, X, Y):
        for r in range(1, 4):
            for dy in range(-r, r + 1):
                for dx in range(-r, r + 1):
                    qx, qy = X + dx, Y + dy
                    if 0 <= qx < self.W and 0 <= qy < self.H and cal[qy][qx]: return cal[qy][qx]
        return 'Détails'

    def _distance(self, m, R):
        """Distance au bord (chanfrein 3-4) de la silhouette m, plafonnée à R+1."""
        INF = 10 ** 6
        d = {p: INF for p in m}
        bord = [p for p in m if any((p[0] + dx, p[1] + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for p in bord: d[p] = 1.0
        # deux passes de chanfrein
        ps = sorted(m, key=lambda p: (p[1], p[0]))
        for p in ps:
            for dx, dy, w in ((-1, 0, 1), (0, -1, 1), (-1, -1, 1.414), (1, -1, 1.414)):
                q = (p[0] + dx, p[1] + dy)
                if q in d and d[q] + w < d[p]: d[p] = d[q] + w
        for p in reversed(ps):
            for dx, dy, w in ((1, 0, 1), (0, 1, 1), (1, 1, 1.414), (-1, 1, 1.414)):
                q = (p[0] + dx, p[1] + dy)
                if q in d and d[q] + w < d[p]: d[p] = d[q] + w
        return d

    # ---- la sortie : rows + pal + calques (palette sous la limite) ----------
    def dessin(self, plafond=60):
        if not hasattr(self, 'col'): self.rendre()
        col, cal = self.col, self.cal
        cpt = {}
        for row in col:
            for c in row:
                if c: cpt[c] = cpt.get(c, 0) + 1
        fusion = {c: c for c in cpt}
        cols = dict(cpt)
        while len(cols) > plafond:
            # on fond les deux couleurs les plus proches (la moins utilisée dans l'autre)
            ks = list(cols)
            best = None
            for a in range(len(ks)):
                for b in range(a + 1, len(ks)):
                    d = sum((p - q) ** 2 for p, q in zip(hx(ks[a]), hx(ks[b])))
                    if best is None or d < best[0]: best = (d, ks[a], ks[b])
            _, a, b = best
            keep, drop = (a, b) if cols[a] >= cols[b] else (b, a)
            cols[keep] += cols.pop(drop)
            for k, v in fusion.items():
                if v == drop: fusion[k] = keep
        pal, lettre = {}, {}
        for i, c in enumerate(sorted(cols)):
            lettre[c] = LETTRES[i]
            pal[LETTRES[i]] = c
        rows = [''.join(lettre[fusion[c]] if c else '.' for c in row) for row in col]
        noms = []
        for row in cal:
            for c in row:
                if c and c not in noms: noms.append(c)
        calques = []
        for nom in noms:
            lignes = {}
            for y, row in enumerate(col):
                r = ''.join(lettre[fusion[c]] if c and cal[y][x] == nom else '.' for x, c in enumerate(row))
                if r.strip('.'): lignes[str(y)] = r
            calques.append({'nom': nom, 'dossier': '', 'lignes': lignes})
        return {'rows': rows, 'pal': pal, 'calques': calques, 'toile': (self.W, self.H), 'origine': (self.ox, self.oy)}


# =============================================================================
# LES PIÈCES DE KAEL (communes aux trois propositions, réglées par chacune)
# Le gabarit : tête un peu plus haute que le roster (il est grand) — crâne en
# y 3-27, épaules à y 30, bassin à 47, genoux à 59, chevilles à 72, sol à 80 ;
# il regarde vers la droite (3/4) : le bras PROCHE à gauche de l'écran tient le
# sabre posé sur l'épaule, le bras LOINTAIN à droite porte le bouclier-disque
# et la griffe.
# =============================================================================
U_SABRE = (-0.56, -0.83)                    # la direction de la lame (vers le haut à gauche, posée sur l'épaule)


def sabre(T, main=(24.0, 37.0), long=86, mat_lame='lame', mat_garde='garde', mat_poignee='cuir',
          mat_flamme='flamme', flammes=True, graine=3, courbe_=2.2, u=None, k=1.0, nf=20):
    """Le sabre TRÈS long (façon Yami) posé sur l'épaule proche, qui BRÛLE :
    des langues de feu qui montent de la lame (lumière propre, sans contour)."""
    ux, uy = u or U_SABRE
    m_ = math.hypot(ux, uy); ux, uy = ux / m_, uy / m_
    nx, ny = (-uy, ux) if ux < 0 else (uy, -ux)   # la normale, vers le haut (le tranchant)
    hx_, hy_ = main
    garde = (hx_ + 3.2 * k * ux, hy_ + 3.2 * k * uy)
    pommeau = (hx_ - 5.5 * k * ux, hy_ - 5.5 * k * uy)

    def pt(t):                               # un point de la lame (t de 0 à 1), un peu courbée
        b = courbe_ * math.sin(math.pi * t * .9) * t
        return (garde[0] + ux * long * t + nx * b, garde[1] + uy * long * t + ny * b)
    lame = [pt(i / 12) for i in range(13)]
    if flammes:
        import random
        rnd = random.Random(graine)
        for i in range(nf):
            t = .1 + .86 * i / (nf - 1) + rnd.uniform(-.02, .02)
            bx, by = pt(t)
            hauteur = (9 + 9 * rnd.random()) * (1 - .3 * t) * k
            lar = (2.6 + 1.6 * rnd.random()) * (1 + .5 * abs(uy)) * k
            # la langue monte (un peu vers le tranchant), dans son repère : le long de d, en travers de q
            # lame couchée : les langues montent ; lame dressée : elles partent des deux côtés
            cote = 1 if abs(uy) < .8 else (1 if i % 2 else -1)
            kk = .45 + 1.6 * max(0, abs(uy) - .5)
            dx_, dy_ = nx * kk * cote, ny * kk * cote - 1
            m2 = math.hypot(dx_, dy_); dx_, dy_ = dx_ / m2, dy_ / m2
            qx, qy = -dy_, dx_
            onde = rnd.uniform(-1.6, 1.6) * k
            sway = rnd.uniform(-2.5, 2.5) * k
            F = lambda s_, w_: (bx + dx_ * s_ + qx * w_, by + dy_ * s_ + qy * w_)
            P = courbe([F(-1.2, -lar), F(hauteur * .5, -lar * .6 + onde), F(hauteur * .8, sway * .5 - onde * .4),
                        F(hauteur, sway), F(hauteur * .5 + 1, lar * .5 + onde), F(-1.2, lar)], n=4)
            bx, by = F(-1.2, 0)
            # trois couches : la langue sombre, le corps, le cœur clair (feu en aplats)
            for sc, lv in ((1.0, .26), (.7, .55), (.4, .88)):
                Q = [(bx + (q[0] - bx) * sc, by + 1.4 + (q[1] - by - 1.4) * sc) for q in P]
                T.poly('Sabre', mat_flamme, Q, lum=lambda x, y, lv=lv: lv, contour=False, groupe='flamme')
        # des braises qui s'envolent
        for i in range(14):
            t = rnd.uniform(.1, .95)
            bx, by = pt(t)
            T.pixels('Sabre', mat_flamme, int(bx + rnd.uniform(-5, 3) * k), int(by - rnd.uniform(12, 22) * k),
                     [str(rnd.choice((3, 4, 5)))], {}, contour=False, groupe='flamme')
        # le cœur du feu, collé à la lame
        T.trait('Sabre', mat_flamme, [(p[0], p[1] - .6) for p in lame[1:]], 3.6 * k, lum=lambda x, y: .9,
                contour=False, groupe='flamme')
    # la lame : dos sombre, tranchant clair, un fil de lumière
    T.trait('Sabre', mat_lame, [p + (2.4 * k,) for p in lame[:-1]] + [lame[-1] + (.6,)], 2.4, R=1.2 * k, amb=.15, dif=.55,
            spec=.3, groupe='lame')
    T.ligne([(p[0] + nx * .7 * k, p[1] + ny * .7 * k) for p in lame[1:-1]], mat_lame, -2)
    if k > 1.2:
        # la ligne de trempe (le hamon), un ton plus clair, au milieu de la lame
        T.ligne([(p[0] + nx * .1, p[1] + ny * .1) for p in lame[1:-1]], mat_lame, 3)
    # la garde ronde, la poignée tressée, le pommeau
    T.ellipse('Sabre', mat_garde, garde[0], garde[1], 1.0 * k, 2.6 * k, ang=math.degrees(math.atan2(uy, ux)), R=1 * k, spec=.4)
    T.trait('Sabre', mat_poignee, [garde, pommeau], 2.2 * k, R=1, groupe='poignee')
    for j in range(1, int(6 * k)):
        x, y = garde[0] - ux * j * 1.4, garde[1] - uy * j * 1.4
        T.px(x + nx * .4, y + ny * .4, mat_poignee, -2)
    T.ellipse('Sabre', mat_garde, pommeau[0], pommeau[1], 1.2 * k, 1.2 * k, R=1 * k, spec=.4)
    return garde, pommeau


def bouclier(T, c=(49.5, 47.0), rx=7.2, ry=10.2, ang=10, mat='acier', mat_creux='cuir', mat_embleme='aura_m',
             embleme='eclipse', k=1.0):
    """Le bouclier-disque (frisbee d'ombre) sangle sur l'avant-bras lointain,
    vu de 3/4 : un ovale, la jante polie, le creux, l'emblème au centre."""
    cx, cy = c
    T.ellipse('Bouclier', mat, cx, cy, rx, ry, ang=ang, R=3, amb=.22, dif=.8, spec=.5,
              bande=(35, cx * .82 + cy * .57 - 2.5, 1.6, .3))
    T.ellipse('Bouclier', mat_creux, cx + .4, cy + .3, rx - 2.0 * k, ry - 2.6 * k, ang=ang, R=4 * k, amb=.15, dif=.6,
              groupe='bouclier_creux')
    T.ellipse('Bouclier', mat, cx + .5, cy + .4, rx - 3.6 * k, ry - 5.0 * k, ang=ang, R=2 * k, amb=.2, dif=.75, spec=.4,
              groupe='bouclier_moyeu')
    if embleme == 'eclipse':
        T.ellipse('Bouclier', 'nuit', cx + .5, cy + .4, 1.8 * k, 2.8 * k, ang=ang, lum=lambda x, y: 0, groupe='embleme')
        for a in range(0, 360, 12 if k > 1.2 else 20):
            r = math.radians(a)
            x = cx + .5 + 2.5 * k * math.cos(r) * .92
            y = cy + .4 + 3.6 * k * math.sin(r)
            if 200 <= a <= 340 or a <= 20: T.px(x, y, mat_embleme, -1)
            else: T.px(x, y, mat_embleme, 1)
    # les rivets de la jante
    for a in range(0, 360, 45 if k < 1.2 else 30):
        r = math.radians(a + 20)
        T.px(cx + (rx - 1.0) * math.cos(r) * .95, cy + (ry - 1.0) * math.sin(r), mat, -1)
        if k >= 1.2: T.px(cx + (rx - 1.0) * math.cos(r) * .95 + 1, cy + (ry - 1.0) * math.sin(r) + 1, mat, 1)


def griffe(T, poignet=(49.0, 55.5), mat='acier', long=7.0, ecart=1.6, pointe=(-.25, 1.0), k=1.0):
    """La griffe articulée (souvenir de Vincent, à lui) : le dos de main en
    plaques, quatre doigts longs en segments, pointes acérées."""
    wx, wy = poignet
    T.ellipse('Griffe', mat, wx, wy + 1.3 * k, 2.6 * k, 2.2 * k, R=1.5 * k, spec=.5,
              plis=[{'pts': [(wx - 2.2 * k, wy + 1.2 * k), (wx + 2.2 * k, wy + 1.6 * k)], 'fort': .25}] if k > 1.2 else ())
    for i in range(4):
        bx = wx - 2.0 * k + i * ecart * k
        by = wy + 2.6 * k
        dx = pointe[0] + (i - 1.5) * .16
        pts = [(bx, by, 1.5 * k), (bx + dx * long * .45, by + long * .45, 1.25 * k), (bx + dx * long * .8, by + long * .8, .9 * k),
               (bx + dx * long * 1.05 + .3, by + long, .3)]
        T.trait('Griffe', mat, pts, 1.2, R=.8 * k, spec=.6, groupe='griffe%d' % i)
        # les jointures des segments
        for f in (.3, .62):
            T.px(bx + dx * long * f, by + long * f, mat, 1 if k > 1.2 else -1)
        T.px(bx + dx * long * .45 - .5, by + long * .45 - .5, mat, -1)
    # le pouce
    T.trait('Griffe', mat, [(wx + 2.2 * k, wy + 1.0 * k, 1.4 * k), (wx + 3.6 * k, wy + 3.4 * k, 1.0 * k),
                            (wx + 3.8 * k, wy + 5.0 * k, .3)], 1.0, R=.8 * k, spec=.5, groupe='griffe_pouce')


def grille_visage(menton=0, cernes=True, sourcils='fronces'):
    """Le visage peint à la main, en pixels du perso (x 24..42, y 6..27) :
    chiffres = tons de peau (0 sombre .. 7 clair), lettres = yeux et sourcils.
    Construit comme les visages du roster (Léon, Luminae) : peau nette en
    aplats, lumière à gauche, joue lointaine et mâchoire à l'ombre ; yeux
    étroits mais nets (trait de cils épais, iris violet 2x2 avec son reflet),
    sourcils froncés, nez droit, bouche fine, mâchoire carrée."""
    rng = {6: (27, 36), 7: (26, 38), 8: (26, 39), 9: (25, 40), 10: (25, 41), 11: (25, 41), 12: (25, 41),
           13: (25, 41), 14: (25, 41), 15: (25, 41), 16: (25, 41), 17: (25, 41), 18: (25, 40), 19: (25, 40),
           20: (25, 40), 21: (25, 40), 22: (25, 40), 23: (25, 40), 24: (26, 40), 25: (27 - menton, 39),
           26: (29 - menton, 38), 27: (31 - menton, 37)}
    g = {}
    for y, (x0, x1) in rng.items():
        for x in range(x0, x1 + 1):
            t = 5
            if x <= 31 and y <= 20 and x + y <= 46: t = 6
            if x >= x1 - 1: t = 4
            if x == x1 and y >= 17: t = 3
            if y >= 25 and (x == x0 or x == x1): t = 3
            if y == 27: t = 4 if x0 < x < x1 else 3
            if x == x0 and y >= 21: t = 4
            g[(x, y)] = str(t)
    P = lambda pts, k: [g.__setitem__(p, k) for p in pts]
    # le haut du front sous la frange : un peu d'ombre
    P([(x, 6) for x in range(27, 37)], '5')
    # les sourcils (froncés : le bout intérieur plus bas, vers le nez)
    if sourcils == 'fronces':
        P([(26, 12), (27, 12), (28, 12), (29, 12), (28, 13), (29, 13), (30, 13), (31, 14), (30, 14)], 'B')
        P([(35, 14), (36, 14), (36, 13), (37, 13), (38, 13), (37, 12), (38, 12), (39, 12), (40, 12)], 'B')
    else:
        P([(27, 12), (28, 12), (29, 12), (30, 13), (31, 13)], 'B')
        P([(35, 13), (36, 13), (37, 12), (38, 12), (39, 12)], 'B')
    # le creux de l'orbite, sous le sourcil
    P([(27, 14), (28, 14), (29, 14), (37, 14), (38, 14)], '4')
    # les yeux : cils épais (le bout relevé dehors), iris 2x2, reflet
    P([(26, 15), (27, 15), (28, 15), (29, 15), (30, 15), (31, 15)], '0')
    P([(35, 15), (36, 15), (37, 15), (38, 15), (39, 14)], '0'); g[(39, 15)] = '1'
    g.update({(27, 16): 'w', (28, 16): 'V', (29, 16): 'v', (30, 16): 'w', (31, 16): '1',
              (27, 17): '3', (28, 17): 'v', (29, 17): 'p', (30, 17): '3',
              (35, 16): 'w', (36, 16): 'V', (37, 16): 'v', (38, 16): '1',
              (35, 17): '3', (36, 17): 'v', (37, 17): 'p', (38, 17): '3'})
    if cernes: P([(28, 18), (29, 18), (30, 18), (36, 18), (37, 18)], '4')
    # le nez : l'arête claire, l'ombre à droite, la narine
    P([(33, 15), (33, 16), (33, 17), (33, 18), (34, 19)], '6')
    P([(34, 16), (34, 17), (35, 18), (35, 19), (36, 20)], '4')
    P([(35, 20)], '2'); P([(34, 20)], '4'); P([(33, 20)], '5')
    # la pommette haute, la joue lointaine creusée
    P([(28, 20), (29, 21), (30, 21)], '4')
    P([(39, 18), (39, 19), (39, 20)], '3')
    # la bouche fine et droite (calme, froid) ; la lèvre du bas, l'ombre dessous
    P([(32, 23), (33, 23), (34, 23), (35, 23), (36, 23), (37, 23)], '1'); P([(31, 23), (38, 23)], '3')
    P([(34, 24), (35, 24)], '6'); P([(33, 25), (34, 25), (35, 25)], '4')
    # le pli amer, la mâchoire carrée (son ombre côté proche), le menton fendu
    P([(31, 21), (31, 22)], '4')
    P([(26, 22), (26, 23), (27, 24), (28, 25)], '4')
    P([(34, 26)], '4')
    xs = [p[0] for p in g]; ys = [p[1] for p in g]
    lignes = []
    for y in range(6, 28):
        lignes.append(''.join(g.get((x, y), '.') for x in range(24, 43)))
    return lignes


VISAGE = grille_visage()


def visage(T, yeux='yeux', peau='peau', poil='cheveux', grille=None, cou=True):
    """Le visage, peint à la main (3/4 vers la droite) : beau et inquiétant.
    Sourcils fins froncés, paupières lourdes, yeux étroits violets qui
    brillent, cernes, nez droit, pommettes hautes, bouche fine qui tombe."""
    if cou:
        T.poly('Tete', peau, [(29.5, 20), (36.5, 20), (36.8, 31), (28.6, 31)], R=2, amb=.22, dif=.6, groupe='cou',
               decal=-.06)
    cles = {'B': (poil, 1), 'b': (poil, 2), 'w': (poil, 6), 'V': (yeux, -1), 'v': (yeux, 2), 'p': (yeux, 0)}
    T.pixels('Tete', peau, 24, 6, grille or VISAGE, cles, groupe='visage')


def cheveux(T, mat='cheveux', dos_bas=54, large=1.0):
    """Les longs cheveux d'argent dans le dos (façon Ansem/Xemnas, à lui) :
    des mèches séparées, serrées contre la tête, qui tombent derrière les
    épaules et s'écartent en pointes en bas ; chacune a son volume, son
    sillon sombre et son fil de lumière."""
    k = large
    meches = [
        [(32, 12, 12), (32, 30, 15), (32, dos_bas, 1)],                                      # le fond, derrière le dos
        [(25.2, 9, 4.2), (22.0, 19, 5.2), (19.4, 30, 5.6), (17.0 - 2 * (k - 1), 41, 4.4),
         (14.6 - 4 * (k - 1), dos_bas - 7, .4)],
        [(25.6, 16, 3.6), (23.4, 28, 4.6), (21.8, 40, 4.2), (20.4, 49, 2.6), (19.6, dos_bas - 1, .4)],
        [(40.4, 8, 4.4), (43.0, 18, 5.0), (45.0, 29, 4.8), (46.6 + 2 * (k - 1), 39, 3.4),
         (48.6 + 4 * (k - 1), dos_bas - 11, .4)],
        [(41.4, 15, 3.6), (43.2, 27, 4.2), (43.8, 38, 3.8), (43.4, 47, 2.4), (42.6, dos_bas - 4, .4)],
    ]
    for i, m in enumerate(meches):
        sillon = [(p[0] + .4, p[1]) for p in m[1:-1]] if len(m) > 3 else [m[0][:2], m[1][:2]]
        T.trait('Cheveux dos', mat, m, 4, lisse=True, R=2.0 if i else 4, amb=.22, dif=.85, groupe='dos%d' % i,
                decal=-.1 if i == 0 else .04, plis=[{'pts': sillon, 'fort': .16}])
        if i:
            # le fil de lumière, en haut de la mèche
            T.ligne([(m[0][0] - .6, m[0][1] + 1), (m[1][0] - .9, m[1][1]), (m[2][0] - .9, m[2][1] - 3)], mat, -1)


def cheveux_tete(T, mat='cheveux', fines=True, haut=2.8):
    """Le dessus : rejetés en arrière (front haut dégagé), tombant sur la
    tempe et l'oreille proches ; reflet en anneau, sillons ; les deux fines
    mèches du front."""
    h = haut
    T.poly('Tete', mat, [(23.2, 24), (22.2, 14), (23.4, 7.4), (26.6, h + 1.6), (32, h), (38, h + .8), (42.0, h + 3.6),
                         (43.8, 10), (43.6, 16), (42.4, 13.6), (40.8, 9.8), (37.4, 7.6), (32.6, 7.2), (28.2, 8.0),
                         (26.0, 10.2), (25.4, 14.6), (25.6, 19), (25.0, 23)], R=3.5, amb=.26, dif=.8, lisse=True,
           groupe='cheveux_tete', bande=(90, h + 3.2, 1.3, .3),
           plis=[[(27, h + 2.6), (23.6, 9.5), (22.8, 18)], [(31, h + 1.4), (28, 6.2)], [(36, h + 1.4), (40.5, 6.5), (42.8, 11)],
                 [(40, h + 1.6), (43.6, 9)], [(23.8, 12), (23.6, 21)]])
    if fines:
        T.trait('Tete', mat, [(31.0, 6.6, 1.7), (28.8, 9.4, 1.4), (27.8, 12.4, 1.0), (28.6, 15.0, .4)], 1.2, lisse=True,
                R=.8, groupe='meche_front')
        T.trait('Tete', mat, [(35.2, 6.6, 1.6), (38.2, 9.0, 1.3), (39.4, 12.0, .9), (39.0, 14.2, .4)], 1.2, lisse=True,
                R=.8, groupe='meche_front2')


def meche_devant(T, mat='cheveux', bas=40):
    """La longue mèche qui tombe devant l'épaule lointaine (sur la poitrine)."""
    T.trait('Mèche', mat, [(42.4, 12, 3.6), (43.8, 19, 3.4), (44.6, 27, 3.0), (44.0, 34, 2.3), (43.0, bas, .6)], 3,
            lisse=True, R=1.6, amb=.24, groupe='meche_devant', plis=[[(43.2, 14), (44.2, 26), (43.6, 36)]])


def fleuron_fondu(T, mat, base, haut, penche, larg=2.2, calque='Couronne', **o):
    """Une pointe de couronne qui a FONDU : elle monte, se courbe comme une
    bougie molle et retombe en goutte."""
    bx, by = base
    pts = [(bx, by + .6, larg), (bx + penche * .25, by - haut * .7, larg * .8), (bx + penche * .7, by - haut, larg * .62),
           (bx + penche * 1.15, by - haut + 1.4, larg * .46), (bx + penche * 1.3, by - haut + 3.0, larg * .36)]
    T.trait(calque, mat, pts, larg, lisse=True, R=1, spec=.5, **o)
    T.ellipse(calque, mat, bx + penche * 1.32, by - haut + 3.4, .85, .95, R=.6, spec=.7, **o)


# =============================================================================
# LE GRAND GABARIT (19/12, sa demande : « de la taille du capitaine ») : 96 x 120,
# sol en y = 120, pixels de même taille que tout le monde. Une silhouette
# longue et fine : tête en y 7-31 (crâne x 36-56), cou 27-35, épaules à 35
# (x 31-61), taille fine à 58 (x 38-54), hanches 66, genoux 90, chevilles 110.
# =============================================================================
def grille_visage_g(menton=0):
    """Le visage du grand gabarit (x 34..58, y 7..32), peint à la main :
    chiffres = tons de peau, lettres = yeux et sourcils. Beau et inquiétant :
    sourcils épais froncés, paupières lourdes, yeux étroits violets qui
    brillent (iris 2x2, reflet, pupille fendue), cernes, nez droit et fin,
    pommettes hautes, joues creusées, bouche fine et droite, mâchoire carrée."""
    rng = {7: (42, 50), 8: (40, 52), 9: (39, 53), 10: (38, 54), 11: (37, 55), 12: (37, 55)}
    for y in range(13, 22): rng[y] = (36, 56)
    rng.update({22: (36, 56), 23: (36, 55), 24: (36, 55), 25: (37, 55), 26: (37, 55), 27: (38, 54), 28: (39 - menton, 54),
                29: (40 - menton, 53), 30: (42 - menton, 52), 31: (44 - menton, 51)})
    g = {}
    for y, (x0, x1) in rng.items():
        for x in range(x0, x1 + 1):
            t = 5
            if x <= 45 and y <= 25 and x + y <= 64: t = 6
            if x <= 41 and 12 <= y <= 20: t = 6
            if x >= x1 - 1: t = 4
            if x == x1 and y >= 19: t = 3
            if y >= 28 and (x == x0 or x == x1): t = 3
            if y == 31: t = 4 if x0 < x < x1 else 3
            if x == x0 and y >= 24: t = 4
            g[(x, y)] = str(t)
    P = lambda pts, k: [g.__setitem__(p, k) for p in pts]
    # le front, ses deux reflets ; le creux de la tempe lointaine
    P([(40, 10), (41, 10), (42, 9)], '7'); P([(55, 13), (55, 14), (55, 15)], '4')
    # les sourcils, épais, froncés (bout intérieur bas, vers le nez)
    P([(37, 15), (38, 15), (39, 15), (40, 15), (41, 16), (42, 16), (43, 17), (44, 17),
       (38, 16), (39, 16), (40, 16), (42, 17)], 'B')
    P([(48, 17), (49, 17), (50, 16), (51, 16), (52, 15), (53, 15), (54, 15), (55, 14),
       (49, 16), (50, 15), (51, 15)], 'B')
    P([(39, 14), (53, 14)], 'b')
    # l'orbite sous le sourcil
    P([(38, 17), (39, 17), (40, 17), (41, 17), (51, 17), (52, 17), (53, 16)], '4')
    # les paupières lourdes (cils épais, le bout relevé dehors)
    P([(37, 17), (38, 18), (39, 18), (40, 18), (41, 18), (42, 18), (43, 18), (44, 19)], '0')
    P([(49, 18), (50, 18), (51, 18), (52, 18), (53, 18), (54, 17), (55, 17)], '0')
    # les yeux
    g.update({(39, 19): 'w', (40, 19): 'V', (41, 19): 'v', (42, 19): 'w', (43, 19): '1',
              (39, 20): '3', (40, 20): 'v', (41, 20): 'p', (42, 20): 'w', (43, 20): '3',
              (49, 19): 'w', (50, 19): 'V', (51, 19): 'v', (52, 19): 'w', (53, 19): '1',
              (50, 20): 'v', (51, 20): 'p', (52, 20): '3', (49, 20): '3'})
    # les paupières du bas, les cernes
    P([(40, 21), (41, 21), (42, 21), (50, 21), (51, 21), (52, 21)], '3')
    P([(39, 22), (40, 22), (41, 22), (42, 22), (51, 22), (52, 22)], '4')
    # le nez : arête claire, ombre à droite, bout, narine
    P([(46, 18), (46, 19), (46, 20), (46, 21), (47, 22), (47, 23)], '6'); P([(46, 22)], '7')
    P([(47, 19), (47, 20), (47, 21), (48, 22), (48, 23), (49, 24)], '4')
    P([(47, 24), (46, 24)], '6'); P([(48, 24)], '5'); P([(49, 25)], '2'); P([(46, 25), (47, 25), (48, 25)], '4')
    P([(45, 25)], '4')
    # les pommettes hautes, les joues creusées
    P([(38, 23), (39, 24), (40, 25), (41, 25)], '4')
    P([(54, 22), (54, 23), (54, 24), (53, 25)], '3')
    # la bouche fine et droite
    P([(45, 27), (46, 27), (47, 27), (48, 27), (49, 27), (50, 27)], '1'); P([(44, 27), (51, 27)], '2')
    P([(46, 26), (47, 26), (48, 26), (49, 26)], '4')
    P([(46, 28), (47, 28), (48, 28)], '6'); P([(45, 29), (46, 29), (47, 29), (48, 29)], '4')
    # les plis amers, la mâchoire carrée, le menton fendu
    P([(43, 25), (43, 26)], '4')
    P([(37, 25), (37, 26), (38, 27), (39, 28), (40, 29)], '4')
    P([(48, 30)], '4')
    lignes = []
    for y in range(7, 33):
        lignes.append(''.join(g.get((x, y), '.') for x in range(34, 59)))
    return lignes


def visage_g(T, yeux='yeux', peau='peau', poil='cheveux', menton=0):
    T.poly('Tete', peau, [(42, 26), (51.4, 26), (52.4, 37), (41.0, 37)], R=3, amb=.3, dif=.6, groupe='cou', decal=.04)
    # la pomme d'Adam, l'ombre sous la mâchoire
    T.px(48, 33, peau, 5); T.px(48, 34, peau, 3)
    cles = {'B': (poil, 1), 'b': (poil, 2), 'w': (poil, 6), 'V': (yeux, -1), 'v': (yeux, 2), 'p': (yeux, 0)}
    T.pixels('Tete', peau, 34, 7, grille_visage_g(menton), cles, groupe='visage')
    # l'oreille proche, à moitié sous les cheveux
    T.ellipse('Tete', peau, 35.6, 21.6, 1.6, 3.0, R=1.2, groupe='oreille', decal=-.04)


def cheveux_g(T, mat='cheveux', dos_bas=84, large=1.0):
    """Les longs cheveux d'argent dans le dos (grand gabarit) : sept mèches
    séparées, serrées contre la tête, qui tombent derrière les épaules
    jusqu'aux reins et s'écartent en pointes (façon Xemnas, à lui)."""
    k = large
    meches = [
        [(46, 14, 17), (46, 44, 20), (46, dos_bas, 1)],
        [(37.6, 11, 6), (33.4, 26, 7.4), (29.6, 42, 7.6), (26.4 - 3 * (k - 1), 58, 6), (22.6 - 6 * (k - 1), dos_bas - 10, .5)],
        [(38.6, 20, 5), (35.4, 36, 6.4), (33.4, 52, 6), (31.6, 66, 4), (30.2, dos_bas - 2, .5)],
        [(40, 28, 4), (38.2, 46, 5.4), (36.8, 62, 4.6), (35.6, dos_bas + 3, .5)],
        [(55.4, 10, 6), (59.4, 25, 7), (62.4, 40, 6.6), (64.6 + 3 * (k - 1), 55, 4.8), (67.4 + 6 * (k - 1), dos_bas - 16, .5)],
        [(56.6, 20, 5), (59.6, 36, 6), (60.6, 52, 5.4), (60.2, 64, 3.4), (59.2, dos_bas - 6, .5)],
        [(54, 30, 4), (56.4, 48, 5), (56.6, 64, 4), (56.0, dos_bas, .5)],
    ]
    for i, m in enumerate(meches):
        sillon = [(p[0] + .5, p[1]) for p in m[1:-1]] if len(m) > 3 else [m[0][:2], m[1][:2]]
        T.trait('Cheveux dos', mat, m, 5, lisse=True, R=2.6 if i else 5, amb=.22, dif=.85, groupe='dos%d' % i,
                decal=-.1 if i == 0 else .04, plis=[{'pts': sillon, 'fort': .15}])
        if i:
            T.ligne([(m[0][0] - .8, m[0][1] + 1.5), (m[1][0] - 1.2, m[1][1]), (m[2][0] - 1.2, m[2][1] - 4)], mat, -1)
            T.ligne([(m[1][0] + 1.6, m[1][1] + 4), (m[2][0] + 1.4, m[2][1] + 2)], mat, 2)


def cheveux_tete_g(T, mat='cheveux', haut=3.0, fines=True):
    """Le dessus (grand gabarit) : rejetés en arrière, front haut dégagé, la
    tempe proche couverte ; reflet en anneau, sillons ; deux fines mèches
    qui retombent en crochet sur le front (le souvenir d'Ansem, à lui)."""
    h = haut
    T.poly('Tete', mat, [(34.6, 32), (32.8, 20), (34.4, 10), (38.8, h + 2.4), (46, h), (53.6, h + 1.2), (58.6, h + 5.2),
                         (60.6, 13), (60.2, 22), (57.6, 17), (55.6, 11.6), (51.4, 8.6), (46.2, 8.0), (41.4, 9.0),
                         (38.0, 12.0), (36.6, 17.6), (36.8, 23.6), (36.2, 30.6)], R=5, amb=.26, dif=.8, lisse=True,
           groupe='cheveux_tete', bande=(90, h + 4.6, 1.8, .3),
           plis=[[(39.6, h + 3.6), (35.4, 12), (34.4, 24)], [(44.6, h + 1.4), (40.4, 8.2)], [(49.6, h + 1.4), (55.4, 8.0), (58.6, 14)],
                 [(54.6, h + 2.0), (59.6, 11)], [(35.4, 16), (35.2, 29)], [(42, h + 1.8), (38.4, 9)]])
    for pts in ([(41.4, h + 2.2), (37.2, 9.4), (35.6, 16)], [(47.4, h + .6), (43.6, 7.4)], [(52, h + 1.4), (57, 7)]):
        T.ligne(pts, mat, -1, lisse=True)
    if fines:
        T.trait('Tete', mat, [(44.6, 7.8, 2.2), (41.8, 11.6, 1.8), (40.6, 15.6, 1.3), (41.4, 18.8, .5)], 1.6, lisse=True,
                R=1, groupe='meche_front')
        T.trait('Tete', mat, [(49.6, 7.8, 2.2), (53.0, 11.0, 1.7), (54.4, 15.0, 1.1), (53.8, 17.8, .5)], 1.6, lisse=True,
                R=1, groupe='meche_front2')


def meche_devant_g(T, mat='cheveux', bas=58):
    T.trait('Mèche', mat, [(56.6, 16, 5), (58.6, 26, 4.8), (59.6, 38, 4.2), (59.0, 48, 3.2), (57.6, bas, .7)], 4,
            lisse=True, R=2, amb=.24, groupe='meche_devant', plis=[[(57.8, 18), (59.2, 34), (58.6, 50)]])
    T.ligne([(55.8, 18), (57.6, 28), (58.4, 40)], mat, -1, lisse=True)


def couture(T, pts, mat, k, pas=2.0, lisse=False):
    """Une couture : un point tous les `pas` pixels le long de la ligne."""
    pts = courbe(pts) if lisse else pts
    reste = 0.0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0)
        t = reste
        while t <= L:
            f = t / L if L else 0
            T.px(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, mat, k)
            t += pas
        reste = t - L
