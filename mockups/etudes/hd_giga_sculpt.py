# -*- coding: utf-8 -*-
# LE SCULPTEUR des grands monstres (Giga-Flowser, ch. 10).
# Refus du 19/12 (« un truc horrible ») : boudins plats, trame en damier, pas
# de muscles, bras et jambes en tubes, tout violet uni. D'où ce moteur :
#  - chaque muscle, plaque, corne… est un VOLUME (ellipsoïde, tube, plaque
#    biseautée) avec sa normale et sa profondeur : là où deux muscles se
#    rencontrent, le pli se dessine tout seul (z-buffer) ;
#  - UNE lumière en haut à gauche ; ombres PORTÉES (un bras sur le torse, la
#    tête sur le cou) et occlusion dans les creux (entre deux muscles) ;
#  - rampes de 8 tons avec glissement de teinte (ombres vers le violet,
#    lumières vers le jaune-vert) ; le tramage seulement en bande très étroite
#    entre deux tons voisins, jamais en aplat ;
#  - contour sombre SÉLECTIF : la silhouette (plus claire côté lumière), et un
#    trait là où une forme passe devant une autre ;
#  - la matière par relief : écailles en plaques (carapace), bandes du ventre,
#    anneaux des cornes, reflets vifs sur les cornes et les griffes.
# Repère : le perso (sol en y = SOL) est posé dans une toile plus grande.
import math

_L = (-.55, -.66, .51)
_n = math.sqrt(sum(c * c for c in _L))
LX, LY, LZ = (c / _n for c in _L)
_l2 = math.hypot(LX, LY)
L2 = (LX / _l2, LY / _l2)
BAYER = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))
SYMB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+=?@'


def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x


def _norm(x, y, z):
    m = math.sqrt(x * x + y * y + z * z) or 1
    return x / m, y / m, z / m


def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Sculpt:
    def __init__(self, W, H, ox, oy, rampes):
        self.W, self.H, self.ox, self.oy = W, H, ox, oy
        self.R = {k: [hexc(c) for c in v] for k, v in rampes.items()}
        n = W * H
        self.Z = [-1e9] * n
        self.N = [None] * n          # (nx, ny, nz)
        self.M = [None] * n          # matière
        self.G = [0] * n             # groupe (pour les traits entre formes)
        self.E = [None] * n          # lumière propre (flammes, yeux) 0..1
        self.T = [0.0] * n           # décalage de ton (rainures, anneaux)
        self.C = [''] * n            # calque
        self.opt = [None] * n        # options de matière (spec, amb)
        self.g = 0
        self.calque = 'Corps'
        self.sans = set()            # calques à NE PAS peindre (rendu « sans le bras » pour les dessous cachés)
        self.brillant = {}           # un lustre minimum par matière (la peau de Giga Bowser luit)
        self.tf = None               # (cx, cy, k, dx, dy) : agrandir/déplacer un groupe de formes

    def _f(self, x, y):
        if not self.tf: return x, y
        cx, cy, k, dx, dy = self.tf
        return cx + (x - cx) * k + dx, cy + (y - cy) * k + dy

    def _g(self, u, v):
        if not self.tf: return u, v
        cx, cy, k, dx, dy = self.tf
        return (u - dx - cx) / k + cx, (v - dy - cy) / k + cy

    # ------------------------------------------------------------------ dépôt
    def _put(self, X, Y, z, nrm, mat, e=None, dt=0.0, o=None):
        if not (0 <= X < self.W and 0 <= Y < self.H): return
        if self.calque in self.sans: return
        i = Y * self.W + X
        if z <= self.Z[i]: return
        self.Z[i], self.N[i], self.M[i], self.G[i], self.E[i], self.T[i] = z, nrm, mat, self.g, e, dt
        self.C[i], self.opt[i] = self.calque, o

    def _box(self, x0, y0, x1, y1):
        (x0, y0), (x1, y1) = self._f(x0, y0), self._f(x1, y1)
        X0, Y0 = max(0, int(math.floor(x0 + self.ox))), max(0, int(math.floor(y0 + self.oy)))
        X1, Y1 = min(self.W - 1, int(math.ceil(x1 + self.ox))), min(self.H - 1, int(math.ceil(y1 + self.oy)))
        for Y in range(Y0, Y1 + 1):
            for X in range(X0, X1 + 1):
                u, v = self._g(X - self.ox + .5, Y - self.oy + .5)
                yield X, Y, u, v

    def nouveau(self):
        self.g += 1
        return self

    # ------------------------------------------------------------------ volumes
    def boule(self, cx, cy, rx, ry, z, mat, ang=0.0, dz=None, plat=.72, relief=None, spec=0.0, amb=None,
              coupe=None, dt=None):
        """Un ellipsoïde (un muscle, un crâne, une carapace). plat < 1 : plus
        bombé ; relief(u, v) -> (dnx, dny, dton) : la matière (écailles…).
        coupe(u, v) -> False : pixel retiré (pour tailler une forme)."""
        self.nouveau()
        dz = (min(rx, ry) * .9) if dz is None else dz
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        R = max(rx, ry)
        o = (spec, amb)
        for X, Y, u, v in self._box(cx - R, cy - R, cx + R, cy + R):
            a = ((u - cx) * ca + (v - cy) * sa) / rx
            b = (-(u - cx) * sa + (v - cy) * ca) / ry
            r2 = a * a + b * b
            if r2 > 1: continue
            if coupe and not coupe(u, v): continue
            nz = math.sqrt(1 - r2)
            nx, ny = (a * ca - b * sa) * plat, (a * sa + b * ca) * plat
            d = 0.0
            if relief:
                dx_, dy_, d = relief(u, v)
                nx, ny = nx + dx_, ny + dy_
            if dt: d += dt(u, v)
            self._put(X, Y, z + dz * nz, _norm(nx, ny, nz), mat, None, d, o)

    def tube(self, pts, z, mat, dz=None, relief=None, spec=0.0, amb=None, anneaux=0, bout=True, dt=None):
        """Un tube qui s'effile le long de pts [(x, y, r)] : cornes, queue,
        doigts, griffes. anneaux : rainures régulières (cornes)."""
        self.nouveau()
        P = _lisse(pts) if len(pts) > 2 else list(pts)
        L = [0.0]
        for i in range(1, len(P)):
            L.append(L[-1] + math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
        tot = L[-1] or 1
        xs = [p[0] for p in P]; ys = [p[1] for p in P]; rm = max(p[2] for p in P)
        o = (spec, amb)
        for X, Y, u, v in self._box(min(xs) - rm, min(ys) - rm, max(xs) + rm, max(ys) + rm):
            best = None
            for i in range(len(P) - 1):
                (x1, y1, r1), (x2, y2, r2) = P[i], P[i + 1]
                dx, dy = x2 - x1, y2 - y1
                l2 = dx * dx + dy * dy or 1e-9
                t = (u - x1) * dx + (v - y1) * dy
                t /= l2
                if not bout: t = clamp(t, 0 if i else -.0, 1)
                t = clamp(t)
                qx, qy = x1 + dx * t, y1 + dy * t
                r = r1 + (r2 - r1) * t
                d = math.hypot(u - qx, v - qy)
                if d <= r and (best is None or d / max(r, .01) < best[0]):
                    best = (d / max(r, .01), u - qx, v - qy, r, (L[i] + (L[i + 1] - L[i]) * t) / tot)
            if not best: continue
            q, ex, ey, r, s = best
            nz = math.sqrt(max(0, 1 - q * q))
            m = math.hypot(ex, ey) or 1
            nx, ny = ex / m * q, ey / m * q
            d = 0.0
            if anneaux:
                w = (s * anneaux) % 1.0
                if w < .16: d -= 2.2; nx, ny = nx * .6, ny * .6
                elif w < .3: d += .8
            if relief:
                dx_, dy_, dd = relief(u, v)
                nx, ny, d = nx + dx_, ny + dy_, d + dd
            if dt: d += dt(u, v)
            self._put(X, Y, z + (dz if dz is not None else r) * nz, _norm(nx, ny, nz), mat, None, d, o)

    def plaque(self, P, z, mat, biseau=2.5, bombe=(0, 0), relief=None, spec=0.0, amb=None, dt=None, pente=0.0):
        """Une plaque (bande du ventre, écaille, rebord, pointe aplatie) : un
        biseau qui se tourne vers chaque bord ; bombe = la pente générale."""
        self.nouveau()
        E = _aretes(P)
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        o = (spec, amb)
        for X, Y, u, v in self._box(min(xs), min(ys), max(xs), max(ys)):
            if not _dedans(P, u, v): continue
            d, ex, ey = _bord(E, u, v)
            w = 1 - min(1, d / biseau)
            nx, ny = ex * w * .9 + bombe[0], ey * w * .9 + bombe[1]
            dd = 0.0
            if relief:
                dx_, dy_, dd = relief(u, v)
                nx, ny = nx + dx_, ny + dy_
            if dt: dd += dt(u, v)
            self._put(X, Y, z + min(d, biseau) * .8 + pente * v, _norm(nx, ny, 1), mat, None, dd, o)

    def pointe(self, b1, b2, tip, z, mat, spec=.5, dz=3.0, sombre=0.0):
        """Une pointe conique (carapace, bracelets, épaules) : arrondie en
        travers, l'arête claire côté lumière, le bout plus haut."""
        self.nouveau()
        mx, my = (b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2
        ax, ay = tip[0] - mx, tip[1] - my
        La = math.hypot(ax, ay) or 1
        ux, uy = ax / La, ay / La
        qx, qy = -uy, ux
        w0 = math.hypot(b2[0] - b1[0], b2[1] - b1[1]) / 2
        P = [b1, tip, b2]
        o = (spec, None)
        for X, Y, u, v in self._box(min(b1[0], b2[0], tip[0]), min(b1[1], b2[1], tip[1]),
                                    max(b1[0], b2[0], tip[0]), max(b1[1], b2[1], tip[1])):
            s = (u - mx) * ux + (v - my) * uy
            t = (u - mx) * qx + (v - my) * qy
            if s < -1: continue
            w = w0 * (1 - clamp(s / La)) * (1 + .25 * math.sin(math.pi * clamp(s / La)))
            if w <= 0 or abs(t) > w or s > La: continue
            q = t / w
            nz = math.sqrt(max(0, 1 - q * q))
            nx, ny = qx * q - ux * .25, qy * q - uy * .25
            dt = -sombre * clamp((s / La - .62) / .38) ** 1.5 if sombre else 0.0
            self._put(X, Y, z + dz * nz + s * .15, _norm(nx, ny, nz), mat, None, dt, o)

    def flamme(self, P, z, mat, niveau, contour=False):
        """Une forme à lumière propre (flamme, œil, lueur) : niveau 0..1."""
        self.nouveau()
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        for X, Y, u, v in self._box(min(xs), min(ys), max(xs), max(ys)):
            if _dedans(P, u, v):
                lv = niveau(u, v) if callable(niveau) else niveau
                self._put(X, Y, z, (0, 0, 1), mat, lv, 0.0, ('f', contour))

    def disque_lum(self, cx, cy, rx, ry, z, mat, niveau, ang=0.0):
        self.nouveau()
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        R = max(rx, ry)
        for X, Y, u, v in self._box(cx - R, cy - R, cx + R, cy + R):
            a = ((u - cx) * ca + (v - cy) * sa) / rx
            b = (-(u - cx) * sa + (v - cy) * ca) / ry
            if a * a + b * b <= 1:
                lv = niveau(u, v) if callable(niveau) else niveau
                self._put(X, Y, z, (0, 0, 1), mat, lv, 0.0, ('f', True))

    def px(self, x, y, mat, niveau, z=500):
        self.nouveau()
        x, y = self._f(x, y)
        X, Y = int(math.floor(x + self.ox)), int(math.floor(y + self.oy))
        self._put(X, Y, z, (0, 0, 1), mat, niveau, 0.0, ('f', False))

    def ligne(self, pts, mat, niveau, z=None, ep=.7):
        """Un trait fin à lumière fixe (fêlure, veine, liseré) posé SUR ce qui est dessous."""
        if self.calque in self.sans: return
        P = _lisse([(p[0], p[1], ep) for p in pts]) if len(pts) > 2 else [(p[0], p[1], ep) for p in pts]
        for i in range(len(P) - 1):
            (x1, y1, _), (x2, y2, _) = P[i], P[i + 1]
            n = int(max(abs(x2 - x1), abs(y2 - y1)) * 2) + 1
            for k in range(n + 1):
                x, y = self._f(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n)
                X, Y = int(math.floor(x + self.ox)), int(math.floor(y + self.oy))
                if 0 <= X < self.W and 0 <= Y < self.H:
                    j = Y * self.W + X
                    if z is None and (self.M[j] is None or self.C[j] in self.sans): continue
                    if z is None:
                        self.M[j], self.E[j], self.opt[j] = mat, niveau, ('f', False)
                    else:
                        self._put(X, Y, z, (0, 0, 1), mat, niveau, 0.0, ('f', False))

    def ton(self, pts, dt, ep=.7):
        """Creuse (dt < 0) ou éclaire (dt > 0) la matière déjà posée le long d'un trait."""
        if self.calque in self.sans: return
        P = _lisse([(p[0], p[1], ep) for p in pts]) if len(pts) > 2 else [(p[0], p[1], ep) for p in pts]
        vus = set()
        for i in range(len(P) - 1):
            (x1, y1, _), (x2, y2, _) = P[i], P[i + 1]
            n = int(max(abs(x2 - x1), abs(y2 - y1)) * 2) + 1
            for k in range(n + 1):
                x, y = self._f(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n)
                X, Y = int(math.floor(x + self.ox)), int(math.floor(y + self.oy))
                if (X, Y) in vus or not (0 <= X < self.W and 0 <= Y < self.H): continue
                vus.add((X, Y))
                j = Y * self.W + X
                if self.M[j] is not None: self.T[j] += dt

    def ombre_ellipse(self, cx, cy, rx, ry, ang, dx, dy, dt, calques):
        """L'ombre portée d'un grand volume (la carapace) : l'ellipse décalée
        vers le bas à droite (à l'opposé de la lumière), hors de l'ellipse
        elle-même, assombrit les pièces nommées qui sont dessous."""
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))

        def dedans(u, v, ox_, oy_):
            a = ((u - cx - ox_) * ca + (v - cy - oy_) * sa) / rx
            b = (-(u - cx - ox_) * sa + (v - cy - oy_) * ca) / ry
            return a * a + b * b <= 1
        R = max(rx, ry)
        for X, Y, u, v in self._box(cx - R, cy - R, cx + R + dx, cy + R + dy):
            i = Y * self.W + X
            if self.M[i] is None or self.E[i] is not None or self.C[i] not in calques: continue
            if dedans(u, v, dx, dy) and not dedans(u, v, 0, 0):
                self.T[i] -= dt

    # ------------------------------------------------------------------ rendu
    def adoucir(self, r=3, part=.6, mats=None):
        """Lisse les normales d'une même pièce (même calque, profondeur
        voisine) : la forme générale du membre domine, les muscles restent
        en relief doux au lieu de faire des « boules »."""
        W, H, Z, N, M = self.W, self.H, self.Z, self.N, self.M
        out = list(N)
        offs = [(dx, dy) for dy in range(-r, r + 1, 1) for dx in range(-r, r + 1, 1) if dx * dx + dy * dy <= r * r]
        for Y in range(H):
            for X in range(W):
                i = Y * W + X
                if M[i] is None or self.E[i] is not None: continue
                if mats and M[i] not in mats: continue
                c, z0 = self.C[i], Z[i]
                sx = sy = sz = 0.0
                for dx, dy in offs:
                    qx, qy = X + dx, Y + dy
                    if 0 <= qx < W and 0 <= qy < H:
                        j = qy * W + qx
                        if M[j] is not None and self.E[j] is None and self.C[j] == c and abs(Z[j] - z0) < 5:
                            n = N[j]; sx += n[0]; sy += n[1]; sz += n[2]
                n = N[i]
                out[i] = _norm(part * sx / max(1e-6, math.sqrt(sx * sx + sy * sy + sz * sz)) + (1 - part) * n[0],
                               part * sy / max(1e-6, math.sqrt(sx * sx + sy * sy + sz * sz)) + (1 - part) * n[1],
                               part * sz / max(1e-6, math.sqrt(sx * sx + sy * sy + sz * sz)) + (1 - part) * n[2])
        self.N = out

    def rendu(self, plafond=62, ombre=True, doux=None):
        if doux: self.adoucir(*doux)
        W, H, Z, N, M = self.W, self.H, self.Z, self.N, self.M
        # volants : les calques qui bougent devant les autres. Ni ombre ni trait laissés sur ce qui est
        # dessous (sinon la trace reste quand ils bougent) ; ils portent eux-mêmes leur contour.
        vol, C = getattr(self, 'volants', ()), self.C
        tons = [None] * (W * H)
        for Y in range(H):
            for X in range(W):
                i = Y * W + X
                m = M[i]
                if m is None: continue
                n = len(self.R[m])
                o = self.opt[i]
                if self.E[i] is not None:
                    I = self.E[i]
                else:
                    nx, ny, nz = N[i]
                    spec, amb = o if o else (0, None)
                    spec = max(spec, self.brillant.get(m, 0))
                    d = nx * LX + ny * LY + nz * LZ
                    I = (.07 if amb is None else amb) + .98 * max(0, d) + .05 * nz
                    # le liseré de contre-jour, côté ombre (le volume tourne)
                    I += .16 * max(0, -(nx * LX + ny * LY)) * (1 - nz) ** 2
                    if spec:
                        h = _norm(LX, LY, LZ + 1)
                        I += spec * max(0, nx * h[0] + ny * h[1] + nz * h[2]) ** 18
                    if ombre:
                        z0 = Z[i]
                        # l'ombre portée : quelque chose de plus haut vers la lumière
                        sh = 0
                        for k in range(2, 14, 2):
                            qx, qy = int(round(X + L2[0] * k)), int(round(Y + L2[1] * k))
                            if 0 <= qx < W and 0 <= qy < H:
                                j = qy * W + qx
                                if M[j] is not None and self.E[j] is None and Z[j] > z0 + 3 + k * .55 and not (vol and C[j] in vol and C[i] != C[j]):
                                    sh = 1; break
                        if sh: I = I * .52 + .02
                        # l'occlusion dans les creux (entre deux muscles)
                        acc, cnt = 0.0, 0
                        for dx, dy in ((-3, 0), (3, 0), (0, -3), (0, 3), (-2, -2), (2, 2), (-2, 2), (2, -2)):
                            qx, qy = X + dx, Y + dy
                            if 0 <= qx < W and 0 <= qy < H and M[qy * W + qx] is not None:
                                j = qy * W + qx
                                acc += z0 if vol and C[j] in vol and C[i] != C[j] else Z[j]; cnt += 1
                        if cnt:
                            cr = acc / cnt - z0
                            if cr > .8: I -= min(.22, (cr - .8) * .06)
                l = clamp(I) * (n - 1) + self.T[i]
                b = int(math.floor(l))
                if self.E[i] is not None: k = int(clamp(round(l), 0, n - 1))   # lumière propre : jamais tramée
                elif b >= n - 1: k = n - 1
                elif b < 0: k = 0
                else:
                    f = clamp((l - b - .5) * 3.2 + .5)
                    k = b + 1 if f > (BAYER[Y & 3][X & 3] + .5) / 16 else b
                tons[i] = k
        # les traits : silhouette, et une forme qui passe devant une autre
        out = list(tons)
        for Y in range(H):
            for X in range(W):
                i = Y * W + X
                m = M[i]
                if m is None: continue
                o = self.opt[i]
                fl = o and o[0] == 'f'
                if fl and not o[1]: continue
                vide = []
                dev = False
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    qx, qy = X + dx, Y + dy
                    if not (0 <= qx < W and 0 <= qy < H) or M[qy * W + qx] is None:
                        vide.append((dx, dy)); continue
                    j = qy * W + qx
                    if self.opt[j] and self.opt[j][0] == 'f' and not self.opt[j][1]:
                        vide.append((dx, dy)); continue
                    if vol and C[i] != C[j] and (C[i] in vol or C[j] in vol):
                        if C[i] in vol and Z[i] > Z[j]: dev = True
                        continue
                    if self.G[j] != self.G[i] and Z[j] > Z[i] + 2.5 and not fl: dev = True
                if vide:
                    lum = any(d in ((-1, 0), (0, -1)) for d in vide)
                    out[i] = 1 if lum and not fl else 0
                elif dev:
                    out[i] = max(0, min(tons[i] - 2, 1 if tons[i] > 3 else 0))
        self.tons = out
        return self._palette(out, plafond)

    def _palette(self, tons, plafond):
        W, H = self.W, self.H
        cols = {}
        for i, k in enumerate(tons):
            if k is None: continue
            c = self.R[self.M[i]][k]
            cols[c] = cols.get(c, 0) + 1
        # fusionne les couleurs les plus proches jusqu'au plafond
        rep = {c: c for c in cols}
        act = dict(cols)
        while len(act) > plafond:
            L = list(act)
            best = None
            for a in range(len(L)):
                for b in range(a + 1, len(L)):
                    ca, cb = L[a], L[b]
                    d = sum((ca[t] - cb[t]) ** 2 for t in range(3))
                    if best is None or d < best[0]: best = (d, ca, cb)
            _, ca, cb = best
            garde, part = (ca, cb) if act[ca] >= act[cb] else (cb, ca)
            act[garde] += act.pop(part)
            for k_, v in rep.items():
                if v == part: rep[k_] = garde
        sym = {c: SYMB[i] for i, c in enumerate(act)}
        rows = []
        cal = {}
        for Y in range(H):
            r = []
            for X in range(W):
                i = Y * W + X
                k = tons[i]
                if k is None: r.append('.'); continue
                s = sym[rep[self.R[self.M[i]][k]]]
                r.append(s)
                cal.setdefault(self.C[i], {}).setdefault(Y, ['.'] * W)[X] = s
            rows.append(''.join(r))
        pal = {s: '#%02x%02x%02x' % c for c, s in sym.items()}
        calques = [{'nom': n, 'dossier': '', 'lignes': {str(y): ''.join(l) for y, l in d.items()}} for n, d in cal.items()]
        return {'rows': rows, 'pal': pal, 'calques': calques, 'origine': (self.ox, self.oy), 'toile': (W, H)}


# ---------------------------------------------------------------------- outils
def _lisse(pts, n=6):
    """Catmull-Rom sur (x, y, r)."""
    if len(pts) < 3: return list(pts)
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                   + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(3)))
    out.append(pts[-1])
    return out


def _aretes(P):
    A = sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))
    sg = 1 if A > 0 else -1
    E = []
    for i in range(len(P)):
        (x1, y1), (x2, y2) = P[i][:2], P[(i + 1) % len(P)][:2]
        dx, dy = x2 - x1, y2 - y1
        m = math.hypot(dx, dy) or 1e-9
        E.append((x1, y1, dx, dy, m * m, sg * dy / m, -sg * dx / m))
    return E


def _bord(E, u, v):
    best = (1e9, 0, 0)
    for x1, y1, dx, dy, l2, nx, ny in E:
        t = clamp(((u - x1) * dx + (v - y1) * dy) / l2)
        d = math.hypot(u - x1 - t * dx, v - y1 - t * dy)
        if d < best[0]: best = (d, nx, ny)
    return best


def _dedans(P, u, v):
    ded = False
    for i in range(len(P)):
        (x1, y1), (x2, y2) = P[i][:2], P[(i + 1) % len(P)][:2]
        if (y1 > v) != (y2 > v) and u < x1 + (v - y1) * (x2 - x1) / (y2 - y1): ded = not ded
    return ded


def courbe(pts, n=6):
    return [(p[0], p[1]) for p in _lisse([(p[0], p[1], 0) for p in pts], n)]


def ecailles(cx, cy, pas, fort=.55, rainure=1.6, ang=0.0):
    """Le relief en écailles hexagonales (carapace, avant-bras) : chaque
    écaille bombée, une rainure sombre entre elles."""
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))

    def f(u, v):
        a = ((u - cx) * ca + (v - cy) * sa) / pas
        b = (-(u - cx) * sa + (v - cy) * ca) / pas
        best = d2 = 9e9; bc = None
        rj = int(math.floor(b / .866))
        for j in (rj - 1, rj, rj + 1, rj + 2):
            off = .5 * (j & 1)
            ri = int(math.floor(a - off))
            for i in (ri - 1, ri, ri + 1, ri + 2):
                px_, py_ = i + off, j * .866
                d = (a - px_) ** 2 + (b - py_) ** 2
                if d < best: d2, best, bc = best, d, (px_, py_)
                elif d < d2: d2 = d
        ex, ey = a - bc[0], b - bc[1]
        edge = math.sqrt(d2) - math.sqrt(best)          # 0 sur la rainure
        dx_, dy_ = ex * ca - ey * sa, ex * sa + ey * ca
        dt = -rainure if edge < .12 else 0.0
        return dx_ * fort, dy_ * fort, dt
    return f


def bandes(y0, pas, ang=0.0, rainure=1.4, fort=.5):
    """Des bandes (le ventre de Bowser) : chaque bande bombée, une rainure."""
    sa, ca = math.sin(math.radians(ang)), math.cos(math.radians(ang))

    def f(u, v):
        s = ((v - y0) * ca - u * sa) / pas
        w = s - math.floor(s)
        dt = -rainure if w < .14 else (.6 if w < .3 else 0.0)
        return -sa * (w - .5) * fort, ca * (w - .5) * fort * 1.2, dt
    return f


def stries(axe_ang, pas, fort=.25):
    """Des fibres fines (muscles d'avant-bras, cou) : petites ondulations."""
    a = math.radians(axe_ang)
    qx, qy = -math.sin(a), math.cos(a)

    def f(u, v):
        s = (u * qx + v * qy) / pas
        return qx * math.sin(s * math.pi * 2) * fort * .3, qy * math.sin(s * math.pi * 2) * fort * .3, 0.0
    return f


def rampe(*cols):
    return list(cols)


def plaques_irreg(cx, cy, rx, ry, ang, n, graine, rainure=2.4, biseau=2.6, fort=.85, lisere=1.2):
    """Des GROSSES plaques irrégulières sur un dôme (carapace) : des cellules
    tirées au hasard dans l'ellipse, serrées vers le bord (le dôme fuit) ;
    chaque plaque bombée avec un rebord biseauté, une rainure sombre entre
    deux plaques et un liseré clair sur le bord tourné vers la lumière."""
    import random
    rnd = random.Random(graine)
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    sites = []
    tries = 0
    while len(sites) < n and tries < 5000:
        tries += 1
        a, b = rnd.uniform(-1, 1), rnd.uniform(-1, 1)
        r = math.hypot(a, b)
        if r > 1: continue
        k = math.sin(r * math.pi / 2) / (r or 1)          # serré vers le bord
        a, b = a * k, b * k
        x, y = cx + (a * rx) * ca - (b * ry) * sa, cy + (a * rx) * sa + (b * ry) * ca
        if all(math.hypot(x - p[0], y - p[1]) > min(rx, ry) * (.34 - .16 * r) for p in sites):
            sites.append((x, y))

    def f(u, v):
        d1 = d2 = 9e9; s1 = s2 = None
        for p in sites:
            d = (u - p[0]) ** 2 + (v - p[1]) ** 2
            if d < d1: d2, s2, d1, s1 = d1, s1, d, p
            elif d < d2: d2, s2 = d, p
        # distance au bord commun (médiatrice des deux plus proches)
        ex, ey = s2[0] - s1[0], s2[1] - s1[1]
        L = math.hypot(ex, ey) or 1
        e = ((u - (s1[0] + s2[0]) / 2) * -ex + (v - (s1[1] + s2[1]) / 2) * -ey) / L
        if e < rainure * .5:
            return 0.0, 0.0, -3.0
        R_ = L * .5
        cx_, cy_ = (u - s1[0]) / R_, (v - s1[1]) / R_                   # la plaque bombée (écaille)
        w = 1 - clamp((e - rainure * .5) / biseau)
        nx, ny = ex / L * w * fort + cx_ * .32, ey / L * w * fort + cy_ * .32
        dt = 0.0
        if w > 0 and (ex * L2[0] + ey * L2[1]) / L > .2: dt += lisere * w      # bord tourné vers la lumière
        if w > 0 and (ex * L2[0] + ey * L2[1]) / L < -.3: dt -= .8 * w         # bord à l'ombre
        # les stries de croissance, parallèles au bord (comme une écaille de tortue)
        for r_ in (rainure * .5 + biseau + 2.2, rainure * .5 + biseau + 6.0):
            if abs(e - r_) < .5: dt -= .9
        return nx, ny, dt
    f.sites = sites
    return f
