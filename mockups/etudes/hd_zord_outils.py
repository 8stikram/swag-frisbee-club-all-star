# -*- coding: utf-8 -*-
# SWAG FRISBEE ZORD (ch. 10) : l'atelier commun aux trois propositions.
# Un robot est fait de PLAQUES : chaque pièce a ses vrais plans (chanfreins, biseaux),
# posés dans l'espace, puis peints au pixel, à la taille native :
#   1. un ton par plan, plus un dégradé doux dans la plaque (lumière principale) ;
#   2. l'ombre portée d'une pièce sur l'autre, et le creux entre deux plaques ;
#   3. les arêtes éclairées et les traits de panneau, larges d'un pixel ;
#   4. le contre-jour bleu clair à droite, le trait de contour foncé ;
#   5. des rampes de 4 à 8 tons, 90 couleurs au plus, sans tramage.
import math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

W, H, SOL = 760, 560, 526
RAMPES = {
    'nuit':  '06071a 0e1230 182048 263264 384a88 5268b0 7e96d6 bccdf6',
    'blanc': '1c2146 414b7c 6f7bab a0add0 cad5ea e6edf8 f7faff ffffff',
    'joint': '07070f 12131e 20232f 353a4a 545b6e 808899 b8c0ce',
    'rose':  '3a0830 7c1254 c02478 f04898 ff8cc0 ffd0e6',
    'or':    '2a120c 5e3212 9c661a d69c2c f8cc50 fff0a0',
    'cyan':  '06203e 0c4c72 168cb0 34cce4 98f4fc',
    'lum':   'c0741c f0a82c ffd454 fff0a0 fffef0',
    'bleu':  '0e1c50 1c3c8c 3266c4 5c98ec a8d2ff',
    'brique': '30181e 643430 9c5e44 c89264 ecc890',
    'vert':  '0c2c20 1c6038 40a848 98ea6c',
    'rouge': '3c0818 901428 e03038 ff8c78',
    'orange': '7c2c14 dc681c ffb048',
    'violet': '2c1050 6a30b0 b07cf0',
}
NOMS = list(RAMPES)
COUL = {k: np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()]) for k, v in RAMPES.items()}
IDX = {k: i for i, k in enumerate(NOMS)}
NT = np.array([len(COUL[k]) for k in NOMS])


# ------------------------------------------------------------------ matrices
def rot(rx=0, ry=0, rz=0):
    a, b, c = (math.radians(q) for q in (rx, ry, rz))
    X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
    Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
    Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]])
    return Y @ X @ Z


def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1.0):
    M = np.eye(4); M[:3, :3] = rot(rx, ry, rz) * (np.array(s) if np.isscalar(s) else np.array(s)[None, :]); M[:3, 3] = (x, y, z); return M


def seg(P, Q, front=(0, 0, 1)):
    """Repère d'un membre : origine en P, le membre descend en -Y vers Q, +Z devant."""
    P, Q, f = (np.array(q, float) for q in (P, Q, front))
    y = P - Q; y /= np.linalg.norm(y); z = f - y * (f @ y); z /= np.linalg.norm(z)
    M = np.eye(4); M[:3, 0] = np.cross(y, z); M[:3, 1] = y; M[:3, 2] = z; M[:3, 3] = P; return M


def dist(P, Q): return float(np.linalg.norm(np.array(P, float) - np.array(Q, float)))
def pt(M, p): return (M @ np.array([*p, 1.0]))[:3]


# Faces d'une pièce : tourner une plaque (dessinée face à +Z) vers un autre côté.
FACE = {'av': np.eye(4), 'dr': T(ry=-90), 'ga': T(ry=90), 'ar': T(ry=180), 'ht': T(rx=-90), 'bs': T(rx=90)}


# ------------------------------------------------------------------- formes
class Forme:
    def __init__(s, V, F, lisse=40):
        s.V = np.array(V, float); s.F = [tuple(f) for f in F]; s.lisse = lisse
        vol = 0
        for f in s.F:
            a = s.V[f[0]]
            for i in range(1, len(f) - 1): vol += a @ np.cross(s.V[f[i]], s.V[f[i + 1]])
        if vol < 0: s.F = [f[::-1] for f in s.F]


def inset(P, d):
    P = np.array(P, float); n = len(P)
    if (P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]).sum() < 0: P = P[::-1]
    out = []
    for i in range(n):
        a, b, c = P[i - 1], P[i], P[(i + 1) % n]
        u = b - a; u /= np.linalg.norm(u) + 1e-9; v = c - b; v /= np.linalg.norm(v) + 1e-9
        n1, n2 = np.array([-u[1], u[0]]), np.array([-v[1], v[0]])
        m = n1 + n2; q = max(m @ n1, .35); out.append(b + m * d / q)
    return P, np.array(out)


def plaque(poly, z0, z1, b=2):
    """Plaque découpée dans le plan XY, bords biseautés vers +Z."""
    P, I = inset(poly, b); n = len(P); zb = z1 - min(b, abs(z1 - z0) * .8)
    V = [(*p, z0) for p in P] + [(*p, zb) for p in P] + [(*p, z1) for p in I]
    F = [tuple(range(n))[::-1], tuple(range(2 * n, 3 * n))]
    for i in range(n):
        j = (i + 1) % n; F += [(i, j, n + j, n + i), (n + i, n + j, 2 * n + j, 2 * n + i)]
    return Forme(V, F, 10)


def coque(secs, n=8, e=3.0, lisse=10):
    """Blindage en tronçons le long de Y : (y, demi-larg X, demi-prof Z, chanfrein, cx, cz)."""
    V = []; m = 8 if n == 8 else n
    for s in secs:
        y, hx, hz, ch = s[:4]; cx, cz = (list(s[4:]) + [0, 0])[:2]
        if n == 8:
            c = min(ch, hx * .9, hz * .9)
            R = [(hx, -hz + c), (hx, hz - c), (hx - c, hz), (-hx + c, hz), (-hx, hz - c), (-hx, -hz + c), (-hx + c, -hz), (hx - c, -hz)]
        else:
            R = []
            for k in range(n):
                a = 2 * math.pi * k / n; ca, sa = math.cos(a), math.sin(a)
                R.append((hx * math.copysign(abs(ca) ** (2 / e), ca), hz * math.copysign(abs(sa) ** (2 / e), sa)))
        V += [(cx + x, y, cz + z) for x, z in R]
    F = [tuple(range(m)), tuple(range((len(secs) - 1) * m, len(secs) * m))[::-1]]
    for i in range(len(secs) - 1):
        for k in range(m):
            q = (k + 1) % m; F.append((i * m + k, (i + 1) * m + k, (i + 1) * m + q, i * m + q))
    return Forme(V, F, lisse if n == 8 else 48)


def tour(prof, n=24, axe='y', lisse=40, angle0=0, an=False):
    """Pièce tournée : profil (rayon, hauteur) autour d'un axe."""
    V = []; F = []; m = len(prof)
    for r, y in prof:
        for k in range(n):
            a = 2 * math.pi * k / n + angle0; V.append((max(r, .01) * math.cos(a), y, max(r, .01) * math.sin(a)))
    for i in range(m - 1):
        for k in range(n):
            q = (k + 1) % n; F.append((i * n + k, (i + 1) * n + k, (i + 1) * n + q, i * n + q))
    if an:                                             # anneau : le profil se referme sur lui-même
        for k in range(n): q = (k + 1) % n; F.append(((m - 1) * n + k, k, q, (m - 1) * n + q))
    else: F += [tuple(range(n)), tuple(range((m - 1) * n, m * n))[::-1]]
    V = np.array(V)
    if axe == 'x': V = V[:, [1, 0, 2]]
    if axe == 'z': V = V[:, [0, 2, 1]]
    return Forme(V, F, lisse)


def courbe(pts, n=8):
    P = [np.array(p, float) for p in pts]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n):
            t = k / n; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [P[-2]])


def cable(pts, rayons, n=10, pas=8, plat=1.0, lisse=60, ref=(0, 0, 1)):
    """Câble, ou faisceau de muscle si le rayon varie. plat : épaisseur / largeur."""
    C = courbe(pts, pas); m = len(C); s = np.linspace(0, 1, m)
    R = np.interp(s, np.linspace(0, 1, len(rayons)), rayons) if not np.isscalar(rayons) else np.full(m, rayons)
    Tg = np.gradient(C, axis=0); Tg /= np.linalg.norm(Tg, axis=1)[:, None]; V = []; ref = np.array(ref, float)
    for c, t, r in zip(C, Tg, R):
        u = ref - t * (ref @ t); u /= np.linalg.norm(u) + 1e-9; w = np.cross(t, u)
        for k in range(n):
            a = 2 * math.pi * k / n; V.append(c + max(r, .05) * (math.cos(a) * u * plat + math.sin(a) * w))
    F = [tuple(range(n)), tuple(range((m - 1) * n, m * n))[::-1]]
    for i in range(m - 1):
        for k in range(n):
            q = (k + 1) % n; F.append((i * n + k, (i + 1) * n + k, (i + 1) * n + q, i * n + q))
    return Forme(V, F, lisse)


def bloc(x0, x1, y0, y1, z0, z1, b=2):
    return coque([(y0, (x1 - x0) / 2 - b * .5, (z1 - z0) / 2 - b * .5, b, (x0 + x1) / 2, (z0 + z1) / 2),
                  (y0 + b * .7, (x1 - x0) / 2, (z1 - z0) / 2, b, (x0 + x1) / 2, (z0 + z1) / 2),
                  (y1 - b * .7, (x1 - x0) / 2, (z1 - z0) / 2, b, (x0 + x1) / 2, (z0 + z1) / 2),
                  (y1, (x1 - x0) / 2 - b * .5, (z1 - z0) / 2 - b * .5, b, (x0 + x1) / 2, (z0 + z1) / 2)])


def oreilles_tri(P):
    """Découpe d'un polygone (peut être creux) en triangles."""
    P = np.asarray(P); idx = list(range(len(P))); out = []
    ar = (P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]).sum()
    if ar < 0: idx = idx[::-1]
    def cr(a, b, c): return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    g = 0
    while len(idx) > 3 and g < 500:
        g += 1; ok = False
        for i in range(len(idx)):
            a, b, c = idx[i - 1], idx[i], idx[(i + 1) % len(idx)]
            if cr(P[a], P[b], P[c]) <= 1e-9: continue
            if any(cr(P[a], P[b], P[q]) >= 0 and cr(P[b], P[c], P[q]) >= 0 and cr(P[c], P[a], P[q]) >= 0 for q in idx if q not in (a, b, c)): continue
            out.append((a, b, c)); idx.pop(i); ok = True; break
        if not ok: idx.pop(0)
    if len(idx) == 3: out.append(tuple(idx))
    return out


# -------------------------------------------------------------------- scène
class C:                                              # ce que reçoit un motif peint
    pass


class Scene:
    def __init__(s, yaw=42, pitch=7, cx=350, lum=(-.24, .66, .70), large=1.0):
        s.R = np.diag([large, 1, 1]) @ rot(pitch, 0, 0) @ rot(0, yaw, 0); s.Ri = np.linalg.inv(s.R); s.cx = cx; s.P = []
        s.L = np.array(lum, float) / np.linalg.norm(lum); s.jour = 0.0; s.traits = []; s.points = []; s.textes = []; s.yaw = yaw

    def ecran(s, p): q = s.R @ np.asarray(p, float); return s.cx + q[0], SOL - q[1], q[2]

    def vue(s, p, rz=0, dz=0):
        """Repère aligné sur l'écran, posé au point p du robot (pour l'aile, l'épée)."""
        M = np.eye(4); M[:3, :3] = s.Ri @ rot(0, 0, rz); M[:3, 3] = np.asarray(p, float) + s.Ri @ np.array([0, 0, dz]); return M

    def plan(s, x, y, z=0, rz=0, ry=0):
        """Repère face à nous : x depuis l'axe du robot, y au-dessus du sol, z vers nous (en pixels d'écran)."""
        M = np.eye(4); M[:3, :3] = s.Ri @ rot(0, ry, 0) @ rot(0, 0, rz); M[:3, 3] = s.Ri @ np.array([x, y, z], float); return M

    def aj(s, f, M=None, r='nuit', b=0.0, env=0.0, k=1.0, motif=None, lum=None, qui='', ar=1.0, ombre=True, l=(), riv=(), grad=.10, fil=True):
        """Pose une pièce. r rampe, b ton de base, env reflet de métal, lum : lumière propre (ton fixe)."""
        M = np.eye(4) if M is None else M; i = len(s.P)
        s.P.append(dict(f=f, M=M, r=r, b=b, env=env, k=k, motif=motif, lum=lum, qui=qui, ar=ar, ombre=ombre, grad=grad, fil=fil, jour=s.jour))
        for q in l: s.trait([pt(M, p) for p in q], i)
        for p in riv: s.points.append((pt(M, p), i))
        return M

    def trait(s, pts, i=None, dv=-.24, r=None, v=None, relief=True, libre=False):
        s.traits.append((np.array(pts, float), len(s.P) - 1 if i is None else i, dv, r, v, relief, libre))

    def texte(s, p, txt, vers, r='blanc', v=.9, libre=False):
        """Texte au pixel, posé au point p ; « vers » : direction du robot à suivre, ou pente à l'écran."""
        s.textes.append((np.array(p, float), txt, vers, r, v, len(s.P) - 1))

    # ---------------------------------------------------------------- rendu
    def _tri(s):
        TV, TN, TL, TP, AR = [], [], [], [], []
        for i, p in enumerate(s.P):
            f, M = p['f'], p['M']; Vl = f.V; Vw = Vl @ M[:3, :3].T + M[:3, 3]; Vv = Vw @ s.R.T
            Fa = f.F if np.linalg.det(M[:3, :3]) > 0 else [q[::-1] for q in f.F]
            nf = []
            for q in Fa:
                P = Vv[list(q)]; n = np.cross(P - P[0], np.roll(P, -1, 0) - P[0]).sum(0); l = np.linalg.norm(n); nf.append(n / l if l > 1e-9 else np.array([0, 0, 1.]))
            nf = np.array(nf); par = {}
            for j, q in enumerate(Fa):
                for v in q: par.setdefault(v, []).append(j)
            cs = math.cos(math.radians(f.lisse)); ar = {}
            for j, q in enumerate(Fa):
                nn = {}
                for v in q:
                    m = sum(nf[t] for t in par[v] if nf[t] @ nf[j] > cs); nn[v] = m / (np.linalg.norm(m) + 1e-9)
                if len(q) <= 4: tr = [(q[0], q[a], q[a + 1]) for a in range(1, len(q) - 1)]
                else:
                    n = nf[j]; e1 = np.cross(n, [0, 1, 0] if abs(n[1]) < .9 else [1, 0, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(n, e1)
                    P = Vv[list(q)]; tr = [tuple(q[a] for a in t) for t in oreilles_tri(np.c_[P @ e1, P @ e2])]
                for t in tr:
                    TV.append(Vv[list(t)]); TL.append(Vl[list(t)]); TN.append([nn[v] for v in t]); TP.append(i)
                for a in range(len(q)):
                    e = (q[a], q[(a + 1) % len(q)]); ar.setdefault((min(e), max(e)), []).append(j)
            if p['ar']:
                lim = math.cos(math.radians(max(f.lisse, 18)))
                for (a, b), js in ar.items():
                    if len(js) == 2 and nf[js[0]] @ nf[js[1]] < lim:
                        n1, n2 = nf[js[0]], nf[js[1]]
                        if max(n1[2], n2[2]) <= .02: continue
                        c1 = Vv[list(Fa[js[0]])].mean(0); conv = (c1 - Vv[a]) @ n2 < 0
                        AR.append((Vv[a], Vv[b], n1, n2, conv, i))
        return np.array(TV), np.array(TN), np.array(TL), np.array(TP), AR

    @staticmethod
    def _raster(X, Y, Z, w, h):
        zb = np.full((h, w), -1e9); ti = np.full((h, w), -1); b1 = np.zeros((h, w)); b2 = np.zeros((h, w))
        x0 = np.clip(np.ceil(X.min(1)), 0, w).astype(int); x1 = np.clip(np.floor(X.max(1)) + 1, 0, w).astype(int)
        y0 = np.clip(np.ceil(Y.min(1)), 0, h).astype(int); y1 = np.clip(np.floor(Y.max(1)) + 1, 0, h).astype(int)
        D = (X[:, 1] - X[:, 0]) * (Y[:, 2] - Y[:, 0]) - (X[:, 2] - X[:, 0]) * (Y[:, 1] - Y[:, 0])
        for t in np.nonzero((x1 > x0) & (y1 > y0) & (np.abs(D) > 1e-7))[0]:
            sl = (slice(y0[t], y1[t]), slice(x0[t], x1[t])); gx = np.arange(x0[t], x1[t])[None] - X[t, 0]; gy = np.arange(y0[t], y1[t])[:, None] - Y[t, 0]
            u = (gx * (Y[t, 2] - Y[t, 0]) - (X[t, 2] - X[t, 0]) * gy) / D[t]; v = ((X[t, 1] - X[t, 0]) * gy - gx * (Y[t, 1] - Y[t, 0])) / D[t]
            z = Z[t, 0] + u * (Z[t, 1] - Z[t, 0]) + v * (Z[t, 2] - Z[t, 0])
            m = (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (z > zb[sl])
            if m.any(): zb[sl][m] = z[m]; ti[sl][m] = t; b1[sl][m] = u[m]; b2[sl][m] = v[m]
        return zb, ti, b1, b2

    def peindre(s, plafond=90, silhouette=False):
        TV, TN, TL, TP, AR = s._tri()
        X, Y, Z = s.cx + TV[..., 0], SOL - TV[..., 1], TV[..., 2]
        zb, ti, b1, b2 = s._raster(X, Y, Z, W, H); a = ti >= 0; yy, xx = np.nonzero(a); t = ti[a]
        s.a = a; bas = yy.max(); s.cale = SOL - bas
        if silhouette:
            o = np.zeros((H, W, 4), np.uint8); o[a] = (20, 24, 40, 255); return Image.fromarray(np.roll(o, s.cale, 0))
        u, v = b1[a][:, None], b2[a][:, None]
        def itp(Q): return Q[t, 0] * (1 - u - v) + Q[t, 1] * u + Q[t, 2] * v
        N = itp(TN); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; Lo = itp(TL); Vw = itp(TV); pid = TP[t]
        s.pid = np.full((H, W), -1); s.pid[a] = pid
        # plaques à peine bombées : un dégradé doux au lieu d'un aplat
        nb = len(s.P); gr = np.array([p['grad'] for p in s.P]); c0 = np.zeros((nb, 2)); sz = np.ones(nb)
        for i in range(nb):
            q = pid == i
            if q.any(): c0[i] = Vw[q][:, :2].mean(0); sz[i] = max(np.ptp(Vw[q][:, 0]), np.ptp(Vw[q][:, 1]), 6) / 2
        rel = (Vw[:, :2] - c0[pid]) / sz[pid][:, None]
        N2 = N.copy(); N2[:, 0] += rel[:, 0] * gr[pid]; N2[:, 1] += rel[:, 1] * gr[pid] * 1.7; N2 /= np.linalg.norm(N2, axis=1)[:, None]
        # ombre portée : la scène vue depuis la lumière
        L = s.L; e1 = np.cross([0, 1, 0], L); e1 /= np.linalg.norm(e1); e2 = np.cross(L, e1)
        om = np.array([p['ombre'] and p['lum'] is None for p in s.P])[TP]; Q = TV[om]; sw = 1200
        lx, ly, lz = (Q @ e1) + sw / 2, (Q @ e2) + sw / 2 - 150, Q @ L
        zl = s._raster(lx, ly, lz, sw, sw)[0]
        Pn = Vw + N * 1.2; px, py, pz = (Pn @ e1) + sw / 2, (Pn @ e2) + sw / 2 - 150, Pn @ L; sh = np.zeros(len(t))
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                sh += zl[np.clip(np.round(py + dy).astype(int), 0, sw - 1), np.clip(np.round(px + dx).astype(int), 0, sw - 1)] < pz + 2.2
        sh = np.maximum(sh / 9, np.array([p['jour'] for p in s.P])[pid])          # jour : part de lumière gardée même à l'ombre
        d = N2 @ L; nl = np.clip(d, 0, 1) * np.clip((N @ L) * 6, 0, 1) * sh
        val = .20 + .07 * N2[:, 1] + .66 * nl + .06 * np.clip(d, -1, 0)
        val += .30 * np.clip(N2[:, 0] - .62, 0, 1) * (N2[:, 1] > -.5)          # contre-jour sur les plans tournés à droite
        env = np.array([p['env'] for p in s.P])[pid]
        ry = 2 * N2[:, 2] * N2[:, 1]; rx = 2 * N2[:, 2] * N2[:, 0]                # ciel clair, horizon sombre, sol
        ciel = np.interp(ry + .25 * rx * -1, [-1, -.45, -.12, .05, .3, .62, .8, 1], [.10, .34, .12, .05, .42, .95, .70, .55])
        val = val * (1 - env * .55) + env * .62 * ciel * (.45 + .55 * sh)
        # creux : ce qui est derrière un bord plus proche s'assombrit
        zz = np.where(a, zb, zb[a].min() - 0); oc = np.zeros((H, W))
        for sg, fo in ((2.2, .5), (7, .5)):
            m = ndi.gaussian_filter(zz * a, sg) / np.maximum(ndi.gaussian_filter(a.astype(float), sg), .05)
            oc += np.clip((m - zz) / (4 * sg), 0, 1) * fo
        val -= .24 * oc[a]
        zmax, zmin = getattr(s, 'prof', None) or (zb[a].max(), zb[a].min()); val -= .10 * np.clip((zmax * .35 - zb[a]) / (zmax - zmin), 0, 1)   # le fond recule
        tole = np.array([p['r'] in ('nuit', 'blanc', 'bleu') and p['lum'] is None and p['ar'] > 0 for p in s.P])[pid] & (sz[pid] > 9) & (sh > .55)
        bi = rel[:, 0] * .9 + rel[:, 1] * .75
        val += .07 * tole * (((bi > .12) & (bi < .42)) | ((bi > .52) & (bi < .62)))       # reflet : une bande large, une fine
        val = np.array([p['b'] for p in s.P])[pid] + .5 + (val - .5) * np.array([p['k'] for p in s.P])[pid]
        ra = np.array([IDX[p['r']] for p in s.P])[pid]; fixe = np.zeros(len(t), bool)
        for i, p in enumerate(s.P):
            q = pid == i
            if not q.any(): continue
            if p['lum'] is not None: val[q] = p['lum']; fixe[q] = True
            if p['motif']:
                c = C(); c.x, c.y, c.z = Lo[q].T; c.v = val[q].copy(); c.r = ra[q].copy(); c.f = fixe[q].copy(); c.u, c.w = rel[q].T; c.sx, c.sy = xx[q], yy[q]
                c.n = (N[q] @ s.R) @ np.linalg.inv(p['M'][:3, :3]).T
                p['motif'](c); val[q] = c.v; ra[q] = c.r; fixe[q] = c.f
        if getattr(s, 'fin', None): val, ra = s.fin(Vw, N, pid, val, ra, fixe, sh)      # lueurs et grandes masses (v2)
        VAL = np.zeros((H, W)); RA = np.full((H, W), -1); FX = np.zeros((H, W), bool); VAL[a] = val; RA[a] = ra; FX[a] = fixe
        SH = np.zeros((H, W)); SH[a] = sh
        # arêtes : un pixel clair sur l'angle qui prend la lumière, sombre dans un angle rentrant
        AE = np.zeros((H, W)); sil = np.array([p['ar'] for p in s.P])
        for A_, B_, n1, n2, conv, i in AR:
            nm = n1 + n2; nm /= np.linalg.norm(nm) + 1e-9
            dv = (.05 + .24 * max(nm @ L, 0) + .10 * max(nm[0] - .5, 0)) if conv else -.16
            for x, y, z in s._ligne(A_, B_):
                if 0 <= x < W and 0 <= y < H and s.pid[y, x] == i and zb[y, x] < z + 2.5 and not FX[y, x]:
                    e = dv * sil[i] * ((.35 + .65 * SH[y, x]) if conv else 1)
                    if abs(e) > abs(AE[y, x]): AE[y, x] = e
        if getattr(s, 'aretes_v2', False): AE = np.where(AE > 0, AE * np.clip((VAL - .24) * 2.6, .10, 1), AE)      # l'ombre garde ses arêtes éteintes
        VAL += AE
        for pts, i, dv, r, v0, relief, libre in s.traits:
            q = pts @ s.R.T
            for A_, B_ in zip(q[:-1], q[1:]):
                for x, y, z in s._ligne(A_, B_):
                    if not (0 <= x < W and 0 <= y < H): continue
                    if libre:
                        if zb[y, x] < z + 4: VAL[y, x] = v0; RA[y, x] = IDX[r]; FX[y, x] = True; a[y, x] = True
                    elif s.pid[y, x] == i and zb[y, x] < z + 3.5:
                        if r: VAL[y, x] = v0; RA[y, x] = IDX[r]; FX[y, x] = True
                        else:
                            VAL[y, x] = min(VAL[y, x] + dv, VAL[y, x] - .1) if AE[y, x] >= 0 else VAL[y, x]
                            if relief and y + 1 < H and s.pid[y + 1, x] == i and AE[y + 1, x] == 0: AE[y + 1, x] = .08; VAL[y + 1, x] += .08
        for p, i in s.points:
            x, y, z = s.ecran(p); x, y = int(round(x)), int(round(y))
            if 1 <= x < W - 1 and 1 <= y < H - 1 and s.pid[y, x] == i and zb[y, x] < z + 3:
                VAL[y, x] += .26
                if s.pid[y + 1, x] == i: VAL[y + 1, x] -= .22
        # jonction entre deux pièces : un trait d'ombre sur celle de derrière
        fil = np.array([(2.2 if p['fil'] is True else p['fil']) if p['fil'] else 1e6 for p in s.P] + [1e6])[s.pid]; J = np.zeros((H, W), bool)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            zv = np.roll(zb, (dy, dx), (0, 1)); pv = np.roll(s.pid, (dy, dx), (0, 1)); av = np.roll(a, (dy, dx), (0, 1))
            J |= a & av & (pv != s.pid) & (zv > zb + fil)
        VAL = np.where(J & ~FX, VAL - .20, VAL)
        for p, txt, vers, r, v0, i in s.textes: s._texte(p, txt, vers, r, v0, VAL, RA, FX)
        s.zb = zb
        # tons, puis nettoyage des pixels isolés
        n = NT[np.clip(RA, 0, None)]; TO = np.clip(np.floor(VAL * n), 0, n - 1).astype(int); cle = RA * 16 + TO
        for _ in range(2):
            vo = sum((np.roll(cle, q, ax) == cle).astype(int) for q in (1, -1) for ax in (0, 1))
            seul = a & (vo == 0) & ~FX & (AE == 0) & ~J; md = ndi.median_filter(TO, 3)
            meme = ndi.minimum_filter(RA, 3) == ndi.maximum_filter(RA, 3); TO = np.where(seul & meme, md, TO); cle = RA * 16 + TO
        bord = a & ~ndi.binary_erosion(a)
        lum_p = np.array([p['lum'] is not None for p in s.P] + [False])[s.pid]
        TO = np.where(bord & ~FX & ~lum_p, np.minimum(TO, 1), TO)
        dr = np.zeros_like(a); dr[:, :-2] = bord[:, 1:-1] & ~a[:, 2:]; dr &= a & ~bord & ~FX           # contre-jour
        TO = np.where(dr, np.where(n > 5, np.minimum(np.maximum(TO + 2, 3), n - 1), np.minimum(TO + 1, n - 1)), TO)
        out = np.zeros((H, W, 4), np.uint8)
        for i, k in enumerate(NOMS): q = a & (RA == i); out[q, :3] = COUL[k][np.clip(TO[q], 0, NT[i] - 1)]
        out[a, 3] = 255
        return palette(Image.fromarray(np.roll(out, s.cale, 0), 'RGBA'), plafond)      # le point le plus bas touche le sol

    def _ligne(s, A_, B_):
        xa, ya, xb, yb = s.cx + A_[0], SOL - A_[1], s.cx + B_[0], SOL - B_[1]; n = int(max(abs(round(xb) - round(xa)), abs(round(yb) - round(ya))))
        if n == 0: return [(int(round(xa)), int(round(ya)), A_[2])]
        return [(int(round(xa + (xb - xa) * k / n)), int(round(ya + (yb - ya) * k / n)), A_[2] + (B_[2] - A_[2]) * k / n) for k in range(n + 1)]

    def _texte(s, p, txt, vers, r, v0, VAL, RA, FX):
        x0, y0, z = s.ecran(p); d = None if np.isscalar(vers) else s.R @ np.array(vers, float); pente = vers if d is None else -d[1] / max(d[0], .01)
        x = 0; i0 = s.pid[int(round(y0)), int(round(x0))]
        for ch in txt:
            g = POLICE.get(ch, ['.'])
            for gx in range(len(g[0])):
                for gy in range(len(g)):
                    if g[gy][gx] == '#':
                        X = int(round(x0)) + x + gx; Y = int(round(y0 + pente * (x + gx))) + gy
                        if 0 <= X < W and 0 <= Y < H and s.pid[Y, X] >= 0: VAL[Y, X] = v0; RA[Y, X] = IDX[r]; FX[Y, X] = True
            x += len(g[0]) + 1


POLICE = {
    'A': ['.##.', '#..#', '####', '#..#', '#..#'], 'E': ['###', '#..', '##.', '#..', '###'], 'R': ['###.', '#..#', '###.', '#.#.', '#..#'],
    'O': ['.##.', '#..#', '#..#', '#..#', '.##.'], 'W': ['#...#', '#...#', '#.#.#', '##.##', '#...#'], 'L': ['#..', '#..', '#..', '#..', '###'],
    'D': ['###.', '#..#', '#..#', '#..#', '###.'], ' ': ['..'],
}


def palette(im, n):
    """Pas plus de n couleurs : les plus proches et les plus rares fusionnent."""
    A = np.asarray(im).copy(); a = A[..., 3] > 0
    c, inv, nb = np.unique(A[a][:, :3], axis=0, return_inverse=True, return_counts=True)
    inv = inv.ravel(); c = c.astype(float); nb = nb.astype(float); lien = np.arange(len(c)); viv = np.ones(len(c), bool)
    while viv.sum() > n:
        D = ((c[:, None] - c[None]) ** 2).sum(2) * (1 + np.minimum(nb[:, None], nb[None]) / 60)
        D[~viv] = 1e9; D[:, ~viv] = 1e9; np.fill_diagonal(D, 1e9); i, j = np.unravel_index(D.argmin(), D.shape)
        if nb[i] < nb[j]: i, j = j, i
        lien[lien == j] = i; nb[i] += nb[j]; viv[j] = False
    f = A[a]; f[:, :3] = c[lien[inv]]; A[a] = f
    return Image.fromarray(A, 'RGBA')


# ================================================================ motifs peints
def bande(axe, y0, y1, r='rose', dv=0.0, lisere=True):
    def m(c):
        q = getattr(c, axe); k = (q > y0) & (q < y1); c.r[k] = IDX[r]; c.v[k] += dv
        if lisere:
            e = ((q > y0 - 1.1) & (q <= y0)) | ((q >= y1) & (q < y1 + 1.1)); c.v[e] -= .18
    return m


def suite(*ms):
    def m(c):
        for q in ms: q(c)
    return m


def verriere(c):
    """Verrière cyan : sombre en bas, ciel en haut, deux reflets en biais nets."""
    q = c.w + .35 * c.u; c.r[:] = IDX['cyan']; c.v[:] = np.interp(q, [-1.1, -.3, .3, .9], [.22, .42, .62, .78])
    b = (c.sx + c.sy) % 1000; m = np.median(b); k = ((b > m - 9) & (b < m - 4)) | ((b > m - 2) & (b < m)); c.v[k] = .92; c.f[:] = True


def briques(pas=6, dv=-.13):
    def m(c):
        r = np.floor(c.y / pas); h = np.where(np.abs(c.n[:, 0]) > np.abs(c.n[:, 2]), c.z, c.x)
        k = (c.y - r * pas < 1.0) | (np.mod(h + (r % 2) * pas, pas * 2) < 1.0); c.v[k] += dv
    return m


# ========================================================= pièces des alliés
# Toutes se posent dans le repère d'un membre (seg) : -Y descend, +Z devant,
# sg = -1 pour le côté droit du robot (proche de nous), +1 pour le gauche.
def boulon(S, M, r=3, ep=2, ramp='or', qui='', b=0): S.aj(tour([(r, 0), (r, ep * .6), (r * .6, ep), (r * .6, ep * .5)], 12, 'z'), M, ramp, b=b, qui=qui, env=.3, grad=0)


def rotule(S, M, r, L, ramp='joint', qui=''):
    """Articulation : axe cranté entre deux flasques."""
    S.aj(tour([(r * .8, -L), (r, -L + 1.5), (r, -L * .55), (r * .86, -L * .5), (r * .86, L * .5), (r, L * .55), (r, L - 1.5), (r * .8, L)], 20, 'x'), M, ramp, env=.35, qui=qui)
    for sg in (-1, 1): S.aj(tour([(r * .52, 0), (r * .52, 1.5), (r * .3, 2.2), (r * .3, .8)], 14, 'x'), M @ T(sg * L) @ (np.eye(4) if sg > 0 else T(ry=180)), 'or', env=.4, qui=qui)


def piston(S, P, Q, r=3, qui=''):
    M = seg(P, Q); L = dist(P, Q)
    S.aj(tour([(r, 0), (r, -L * .5), (r * .7, -L * .54)], 12), M, 'joint', env=.3, b=.05, qui=qui); S.aj(tour([(r * .55, -L * .5), (r * .55, -L)], 10), M, 'blanc', env=.8, b=.05, qui=qui)


def main(S, M, s, sg, ramp='or', pose='poing', env=.55, qui='Neegy', joint='joint', b=0.0, plaq=None):
    """Main articulée de taille s (largeur du poing). Origine au poignet."""
    kw = dict(env=env, qui=qui, b=b)
    S.aj(coque([(.04 * s, .26 * s, .30 * s, .08 * s), (-.10 * s, .32 * s, .42 * s, .09 * s), (-.50 * s, .30 * s, .52 * s, .10 * s), (-.58 * s, .24 * s, .50 * s, .08 * s)]), M, ramp, **kw)
    F = M @ T(sg * .28 * s) @ FACE['ga' if sg > 0 else 'dr']
    S.aj(plaque([(-.34 * s, -.04 * s), (.34 * s, -.04 * s), (.46 * s, -.30 * s), (.40 * s, -.52 * s), (-.40 * s, -.52 * s), (-.46 * s, -.30 * s)], 0, .10 * s, .05 * s), F, plaq or ramp, **dict(kw, env=env * .8, b=b + .04))
    boulon(S, F @ T(0, -.27 * s, .10 * s), .11 * s, .05 * s, ramp, qui, b + .06)
    larg = .124 * s
    def phal(A, B, w, q): S.aj(coque([(0, w * .92, w * .92, w * .3), (-dist(A, B) * .25, w, w, w * .35), (-dist(A, B) * .9, w * .94, w * .94, w * .35), (-dist(A, B), w * .7, w * .7, w * .25)]), M @ seg(A, B, (sg, 0, .01) if abs(B[1] - A[1]) > abs(B[0] - A[0]) else (0, 1, 0)), ramp, **dict(kw, b=b + q))
    for i in range(4):
        z = (.385 - .257 * i) * s; K = (sg * .17 * s, -.54 * s, z)
        S.aj(tour([(.12 * s, -larg), (.14 * s, -larg * .6), (.14 * s, larg * .6), (.12 * s, larg)], 12, 'z'), M @ T(*K), joint, env=.3, qui=qui)
        q = .03 * (i % 2)
        if pose == 'poing':
            A = K; B = (sg * .22 * s, -.86 * s, z); D = (-sg * .20 * s, -.90 * s, z * .98); E = (-sg * .28 * s, -.56 * s, z * .97)
            phal(A, B, larg, q); phal(B, D, larg * .98, q); phal(D, E, larg * .92, q)
        elif pose == 'griffe':
            A = K; o = (i - 1.5) * .05 * s; B = (sg * .34 * s, -1.02 * s, z * 1.12 - o); D = (sg * .16 * s, -1.48 * s, z * 1.2 - o); E = (-sg * .16 * s, -1.86 * s, z * 1.16 - o)
            phal(A, B, larg * .95, q); phal(B, D, larg * .86, q)
            S.aj(coque([(0, larg * .8, larg * .8, larg * .3), (-dist(D, E) * .4, larg * .7, larg * .7, larg * .3), (-dist(D, E), .4, .4, .2)]), M @ seg(D, E, (sg, 0, .01)), ramp, **dict(kw, b=b + .06))
            for J in (B, D): S.aj(tour([(larg * .8, -larg * .8), (larg * 1.02, -larg * .5), (larg * 1.02, larg * .5), (larg * .8, larg * .8)], 10, 'z'), M @ T(*J), joint, env=.3, qui=qui)
        else:
            A = K; o = (1.5 - i) * .06 * s; B = (sg * .26 * s, -.94 * s, z * 1.08 + o); D = (sg * .14 * s, -1.26 * s, z * 1.12 + o); E = (-sg * .06 * s, -1.50 * s, z * 1.10 + o)
            phal(A, B, larg, q); phal(B, D, larg * .94, q); phal(D, E, larg * .86, q)
    A, B, D = (-sg * .04 * s, -.14 * s, .46 * s), (-sg * .02 * s, -.48 * s, .70 * s), (-sg * .20 * s, -.84 * s, .56 * s)
    if pose != 'poing': D = (-sg * .10 * s, -.96 * s, .80 * s)
    phal(A, B, larg * 1.25, .04); phal(B, D, larg * 1.1, .02)


def cloche(S, M, R, Ht, qui='Jingle', collier=True):
    """La cloche d'or de Jingle : la jupe s'ouvre vers le bas, le bras sort comme un battant."""
    def gr(c):
        k = (c.y > -Ht * .80) & (c.y < -Ht * .70) | (c.y > -Ht * .30) & (c.y < -Ht * .25); c.v[k] -= .16
        k = (c.y > -Ht * .70) & (c.y < -Ht * .67); c.v[k] += .14
    P = [(R * .16, 0), (R * .40, -Ht * .03), (R * .58, -Ht * .12), (R * .68, -Ht * .28), (R * .74, -Ht * .50), (R * .82, -Ht * .68), (R * .96, -Ht * .84), (R * 1.06, -Ht * .93), (R * 1.06, -Ht), (R * .92, -Ht), (R * .80, -Ht * .84), (R * .3, -Ht * .7)]
    S.aj(tour(P, 32, lisse=50), M, 'or', env=.62, motif=gr, qui=qui, b=.02)
    if collier:
        def ray(c):
            k = np.mod(np.arctan2(c.z, c.x) * 14 / (2 * np.pi), 2) < 1; c.r[k] = IDX['vert']
        S.aj(tour([(R * .44, -Ht * .06), (R * .52, -Ht * .02), (R * .52, Ht * .06), (R * .40, Ht * .10)], 28), M, 'rouge', motif=ray, qui=qui, b=.05)
    S.aj(tour([(R * .30, Ht * .06), (R * .30, Ht * .14), (R * .20, Ht * .20)], 16), M, 'joint', env=.4, qui=qui)
    a = [(R * .20 * math.cos(t), Ht * .20 + R * .30 * math.sin(t), 0) for t in np.linspace(0, math.pi, 7)]
    S.aj(cable(a, R * .075, 8, 4), M, 'or', env=.5, qui=qui)


def beffroi(S, M, L, w, sg, qui='Gardiens du Nord', horloge=True, drapeau=True):
    """L'avant-bras-beffroi : tour de brique, créneaux au coude, quatre échauguettes, horloge."""
    br = briques(7)
    def mur(c):
        br(c); h = np.where(np.abs(c.n[:, 0]) > np.abs(c.n[:, 2]), c.z, c.x)
        for y0 in (-L * .72,):
            for x0 in (-w * .48, w * .48):
                q = (np.abs(h - x0) < w * .17) & (c.y < y0 + L * .10) & (c.y > y0 - L * .10) | ((h - x0) ** 2 + (c.y - y0 - L * .10) ** 2 < (w * .17) ** 2)
                c.r[q] = IDX['nuit']; c.v[q] = .18; c.v[q & (h - x0 > w * .08)] = .34
    S.aj(coque([(-L * .10, w, w, 3), (-L * .86, w * .92, w * .92, 3)]), M, 'brique', motif=mur, qui=qui, b=.06)
    for y, e, h in ((-L * .50, 1.5, 3), (-L * .90, 2.5, 6)):
        S.aj(coque([(y + h, w + e - 1, w + e - 1, 3), (y + h - 1, w + e, w + e, 3), (y, w + e, w + e, 3), (y - 1, w + e - 1, w + e - 1, 3)]), M, 'blanc' if h < 5 else 'nuit', qui=qui, b=-.04)
    S.aj(coque([(-L * .14, w, w, 3), (-L * .07, w + 4, w + 4, 3), (L * .02, w + 4, w + 4, 3)]), M, 'brique', motif=br, qui=qui, b=.10)
    n = 3; cr = (w + 4) * 2 / (2 * n - 1)
    for k in range(n):
        for ax in range(4):
            u = -(w + 4) + cr * (2 * k + .5); m = M @ T(ry=90 * ax) @ T(u, L * .02, w + 2.4)
            if 0 < k < n - 1: S.aj(bloc(-cr * .5, cr * .5, 0, 5, -1.8, 1.8, 1), m, 'brique', qui=qui, b=.12)
    for a in (-1, 1):
        for b in (-1, 1):
            m = M @ T(a * (w + 2.5), 0, b * (w + 2.5)); r = w * .30
            S.aj(tour([(r * .3, -L * .20), (r, -L * .10), (r, L * .09), (r * 1.2, L * .10)], 14), m, 'brique', qui=qui, b=.10)
            S.aj(tour([(r * 1.32, L * .10), (r * .9, L * .10 + r * 1.0), (r * .28, L * .10 + r * 2.8), (.2, L * .10 + r * 3.8)], 12, lisse=35), m, 'nuit', b=.10, env=.2, qui=qui)
            S.aj(tour([(.9, 0), (.9, 4), (.1, 5)], 6), m @ T(0, L * .10 + r * 3.5), 'or', b=.2, qui=qui)
    if horloge:
        for f in ('dr' if sg < 0 else 'ga', 'av'):
            m = M @ FACE[f] @ T(0, -L * .30, w); R = w * .66
            S.aj(tour([(R, 0), (R, 2.5), (R * .86, 3.4), (R * .80, 2.4)], 24, 'z'), m, 'or', env=.35, qui=qui, b=.08)
            def cad(c, R=R):
                c.v[:] = .80; c.r[:] = IDX['blanc']; c.f[:] = True; d = np.hypot(c.x, c.y); a = np.degrees(np.arctan2(c.y, c.x)); k = (d > R * .58) & (np.abs(np.mod(a + 15, 30) - 15) * d < 40); c.v[k] = .22
                q = (np.abs(c.x) < .8) & (c.y > -1) & (c.y < R * .56) | (np.abs(c.y - c.x * .45) < .8) & (c.x > -1) & (c.x < R * .46); c.r[q] = IDX['nuit']; c.v[q] = .1
            S.aj(tour([(R * .82, 0), (R * .82, 2.6)], 24, 'z'), m, 'blanc', motif=cad, qui=qui)
    m = M @ T(sg * w * .1, -L * .28, -w - w * .34); r = w * .27                                # la bouteille, en vérin arrière
    def etiq(c): k = (c.y < -L * .16) & (c.y > -L * .36); c.r[k] = IDX['blanc']; c.v[k] += .10; k = (c.y < -L * .22) & (c.y > -L * .29); c.r[k] = IDX['rouge']
    S.aj(tour([(r * .36, L * .20), (r * .36, L * .10), (r, -L * .02), (r, -L * .46), (r * .7, -L * .48)], 14), m, 'vert', env=.5, motif=etiq, b=.06, qui=qui)
    S.aj(tour([(r * .5, L * .19), (r * .5, L * .23)], 10), m, 'or', qui=qui)
    for y in (-L * .08, -L * .42): S.aj(tour([(r * 1.2, y), (r * 1.2, y - 3)], 14), m, 'joint', env=.4, qui=qui)
    # le maroilles : carré orangé, entamé d'une part, serti sur le poignet
    f = M @ FACE['dr' if sg < 0 else 'ga'] @ T(0, -L * .74, w * .92); q = w * .42
    if drapeau:
        a = M @ T(-(w + 2.5), L * .40, -(w + 2.5)); S.aj(tour([(.9, 0), (.9, L * .42)], 6), a, 'joint', b=.2, qui=qui)
        def lion(c): k = (np.abs(c.x + L * .16) < L * .05) & (np.abs(c.y - L * .31) < L * .045) | (np.abs(c.x + L * .11) < 1.5) & (np.abs(c.y - L * .35) < 2); c.r[k] = IDX['or']; c.v[k] = .8
        S.aj(plaque([(0, L * .42), (-L * .30, L * .39), (-L * .24, L * .31), (-L * .31, L * .21), (0, L * .22)], -1, 1, .5), a @ T(ry=-S.yaw), 'rouge', b=.06, motif=lion, qui=qui)
    S.aj(plaque([(-q, -q), (q, -q), (q, q * .1), (q * .2, q * .2), (q * .1, q), (-q, q)], 0, 4, 1), f, 'orange', b=.10, qui=qui)


def bras_tesla(S, M, L, w, sg, qui='Winston', cote=-1):
    """L'avant-bras de Winston : gros blindage bleu, hublots cyan, bobine tesla à l'arrière."""
    def mo(c): bande('y', -L * .30, -L * .24, 'cyan', .1)(c); k = (c.y > -L * .92) & (c.y < -L * .84); c.r[k] = IDX['blanc']
    S.aj(coque([(2, w * .62, w * .62, w * .25), (-L * .12, w * .95, w * .92, w * .32), (-L * .45, w * 1.12, w * 1.08, w * .36), (-L * .82, w * 1.16, w * 1.10, w * .36), (-L * .98, w * .96, w * .92, w * .3), (-L, w * .7, w * .7, w * .2)]), M, 'bleu', b=.02, env=.12, motif=mo, qui=qui)
    for f, d in (('av', w * 1.02), ('dr' if sg > 0 else 'ga', w * 1.06), ('ga' if sg > 0 else 'dr', w * 1.06)):
        m = M @ FACE[f] @ T(0, 0, d)
        S.aj(plaque([(-w * .5, -L * .38), (w * .5, -L * .38), (w * .62, -L * .60), (w * .42, -L * .80), (-w * .42, -L * .80), (-w * .62, -L * .60)], -2, 4, 2), m, 'blanc', qui=qui, b=-.02, riv=[(-w * .40, -L * .44, 4), (w * .40, -L * .44, 4)])
        S.aj(plaque([(-w * .26, -L * .50), (w * .26, -L * .50), (w * .18, -L * .68), (-w * .18, -L * .68)], 3, 5, .8), m, 'cyan', motif=verriere, qui=qui)
    b = M @ T(0, -L * .10, 0)                                                             # la bobine, au coude
    m = M @ seg((0, -L * .22, cote * w * 1.0), (0, -L * .52, cote * w * .5), (0, 0, 1)) if cote < 0 else M @ T(0, -L * .52, w * .9, rx=66)
    S.aj(tour([(w * .30, -L * .1), (w * .30, L * .34)], 14), m, 'joint', env=.4, qui=qui)
    for k in range(4): S.aj(tour([(w * .34, 0), (w * .50, 1.4), (w * .50, 3), (w * .34, 4.4)], 18), m @ T(0, L * .02 + k * L * .085), 'or', env=.4, qui=qui)
    S.aj(tour([(.1, L * .50), (w * .22, L * .47), (w * .34, L * .40), (w * .22, L * .34), (w * .1, L * .32)], 14, lisse=60), m, 'cyan', b=.22, qui=qui)
    return pt(m, (0, L * .46, 0))


def eclair(S, P, d, n=5, amp=5, r='cyan', seed=1):
    g = np.random.default_rng(seed); P = np.array(P, float); d = np.array(d, float); q = [P + d * k / n + (g.normal(size=3) * amp if 0 < k < n else 0) for k in range(n + 1)]
    S.trait(q, r=r, v=.95, libre=True)


PROFIL = np.array([[0, 0, -1, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1.]])       # profil dessiné dans le plan (Z, Y)


def requin(S, M, L, R, qui='Jinx'):
    """Le lance-roquettes de Jinx : canon bleu, gueule de requin en tôle blanche, tourné vers +Z."""
    S.aj(coque([(-L * .52, R * .8, R * .8, R * .3), (-L * .48, R, R, R * .35), (L * .10, R, R, R * .35), (L * .22, R * 1.1, R * 1.1, R * .4)]), M @ T(rx=90), 'bleu', env=.15, qui=qui, b=.03)
    for y in (-L * .34, -L * .12): S.aj(coque([(y - 3, R * 1.14, R * 1.14, R * .4), (y + 3, R * 1.14, R * 1.14, R * .4)]), M @ T(rx=90), 'joint', env=.35, qui=qui)
    S.aj(tour([(R * .92, L * .20), (R * .92, L * .34), (R * .6, L * .34)], 16, 'z'), M, 'rouge', b=-.08, qui=qui)
    e = R * .92; D = M @ PROFIL
    sup = [(L * .12, -R * .1), (L * .12, R * 1.15), (L * .34, R * 1.35), (L * .62, R * .95), (L * .80, R * .35), (L * .80, R * .12), (L * .55, R * .12), (L * .30, -R * .15)]
    inf = [(L * .12, -R * .2), (L * .30, -R * .55), (L * .52, -R * .72), (L * .68, -R * .75), (L * .66, -R * 1.02), (L * .40, -R * 1.25), (L * .12, -R * 1.1)]
    def oeil(c):
        c.r[c.y > R * .98] = IDX['bleu']; k = (c.x - L * .42) ** 2 + (c.y - R * .60) ** 2
        for f, r, v in ((.32, 'joint', .1), (.23, 'rose', .75), (.09, 'joint', .02)): q = k < (R * f) ** 2; c.r[q] = IDX[r]; c.v[q] = v
        q = (np.abs(c.y - R * .60 - R * .30 + (c.x - L * .42) * .35) < R * .09) & (np.abs(c.x - L * .42) < R * .5); c.r[q] = IDX['joint']; c.v[q] = .1
    S.aj(plaque(sup, -e, e, 3), D, 'blanc', motif=oeil, qui=qui); S.aj(plaque(inf, -e, e, 3), D, 'blanc', qui=qui, b=-.05)
    for z in (-e * .84, e * .84):
        for k in range(5): x = L * (.36 + .09 * k); y = R * (-.10 + .055 * k); S.aj(plaque([(x - L * .04, y + 2), (x + L * .04, y + 2), (x + L * .005, y - R * .42)], -1.4, 1.4, .8), D @ T(0, 0, z), 'blanc', b=.22, qui=qui)
        for k in range(4): x = L * (.34 + .09 * k); y = -R * (.56 + .055 * k); S.aj(plaque([(x - L * .035, y - 2), (x + L * .035, y - 2), (x + L * .01, y + R * .36)], -1.4, 1.4, .8), D @ T(0, 0, z), 'blanc', b=.22, qui=qui)
    S.aj(plaque([(L * .02, R * .9), (L * .30, R * 1.2), (L * .02, R * 2.05), (-L * .04, R * 1.9)], -2, 2, 1.2), D, 'bleu', b=.05, qui=qui)


def targon(S, M, R, qui='Triade de Targon'):
    """Le soleil d'or et la lune d'argent de Targon, en roue sur l'épaule (face +Z)."""
    ray = []
    for k in range(20): a = math.pi * 2 * k / 20; ray.append(((R if k % 2 == 0 else R * .74) * math.cos(a), (R if k % 2 == 0 else R * .74) * math.sin(a)))
    S.aj(plaque(ray, 0, 3, 1.2), M, 'or', env=.35, b=.05, qui=qui)
    S.aj(tour([(R * .62, 2), (R * .62, 5), (R * .5, 6), (R * .46, 4)], 24, 'z'), M, 'or', env=.4, b=.08, qui=qui)
    def lune(c):
        d = np.hypot(c.x, c.y); k = np.hypot(c.x - R * .16, c.y - R * .12) > R * .33; c.r[:] = IDX['violet']; c.v[:] = .30; q = k & (d < R * .42); c.r[q] = IDX['blanc']; c.v[q] = .86; c.f[:] = True
    S.aj(tour([(R * .47, 0), (R * .47, 4.4)], 24, 'z'), M, 'violet', motif=lune, qui=qui)


def casino(S, M, lg, ht, ep=8, qui='Casino'):
    """La ceinture-machine à sous : cadre d'or, trois rouleaux bombés, 777."""
    S.aj(plaque([(-lg / 2, -ht / 2 + 3), (-lg / 2 + 3, -ht / 2), (lg / 2 - 3, -ht / 2), (lg / 2, -ht / 2 + 3), (lg / 2, ht / 2 - 3), (lg / 2 - 3, ht / 2), (-lg / 2 + 3, ht / 2), (-lg / 2, ht / 2 - 3)], -ep, ep * .4, 2.5), M, 'or', env=.35, qui=qui, b=.04)
    a = (lg - 8) / 3; h = ht - 9
    for k in (-1, 0, 1):
        x = k * a; S.aj(plaque([(x - a / 2 + 1, -h / 2), (x + a / 2 - 1, -h / 2), (x + a / 2 - 1, h / 2), (x - a / 2 + 1, h / 2)], 0, ep * .4 + 1, .4), M, 'blanc', qui=qui, fil=False, motif=sept(x, a, h))
    S.aj(tour([(2, 0), (2, ht * .5)], 8), M @ T(lg / 2 + 4, 0, -2), 'joint', env=.5, b=.15, qui=qui); S.aj(tour([(.1, -4), (3.4, -2), (4, 0), (3.4, 2), (.1, 4)], 12, lisse=80), M @ T(lg / 2 + 4, ht * .5 + 3, -2), 'rouge', b=.08, qui=qui)


def sept(x0, a, h):
    def m(c):
        x = (c.x - x0) / (a / 2); y = c.y / (h / 2); c.r[:] = IDX['blanc']; c.v[:] = .88 - .60 * np.abs(y) ** 2.4; c.f[:] = True
        q = (np.abs(x) < .62) & (y < .66) & (y > .30) | (np.abs(x - (.40 + (y - .30) * .62)) < .30) & (y <= .34) & (y > -.72); c.r[q] = IDX['rouge']; c.v[q] = .62
        q = q & (y > .52); c.v[q] = .85
    return m


def basse(S, M, R, qui='Massine', neon='rose'):
    """Un haut-parleur de caisson : saladier, suspension, membrane, dôme."""
    S.aj(tour([(R, -1), (R, 2.4), (R * .92, 3.6), (R * .84, 2.6), (R * .84, -1)], 28, 'z', an=True), M, 'joint', env=.35, b=.14, qui=qui)
    S.aj(tour([(R * .85, -1), (R * .85, 1.6), (R * .72, 1.6), (R * .72, -1)], 28, 'z', an=True), M, neon, lum=.68, qui=qui)
    S.aj(tour([(R * .73, -1), (R * .73, .8), (R * .64, 2.2), (R * .56, .8), (R * .20, -3), (R * .20, -5), (R * .73, -5)], 28, 'z', an=True), M, 'joint', b=.05, env=.2, qui=qui)
    S.aj(tour([(R * .30, -5), (R * .30, -.4), (R * .20, 1.4), (.1, 2)], 20, 'z', lisse=60), M, 'blanc', env=.35, qui=qui)


def roue(S, M, R, ep, neon, qui='Flo, Noé, Mata'):
    """Roue de roller : gomme, jante néon, moyeu d'or."""
    S.aj(tour([(R * .82, -ep), (R, -ep * .55), (R, ep * .55), (R * .82, ep)], 24, 'x'), M, 'joint', b=.06, env=.15, qui=qui)
    for sg in (-1,):                                                                         # seule la face visible
        m = M @ T(sg * ep) @ (np.eye(4) if sg > 0 else T(ry=180))
        S.aj(tour([(R * .80, -.5), (R * .80, .9), (R * .52, .9), (R * .52, -.5)], 24, 'x', an=True), m, neon, lum=.70, qui=qui); S.aj(tour([(R * .53, 0), (R * .53, 1.4), (R * .20, 2.4), (R * .14, 1.2)], 16, 'x'), m, 'or', env=.4, qui=qui)


NEONS = ('orange', 'rose', 'cyan')


def patin(S, M, L, w, ht, R=11, ramp='blanc', ramp2='nuit', qui='Flo, Noé, Mata', talon=.36, pointe=0.0, sangles=(.24, .46), bout=.70):
    """Le pied-roller : coque basse, sangles, platine d'acier, trois roues néon. Origine à la cheville, sol à -ht."""
    a, b = -L * talon, L * (1 - talon); z = lambda q: a + (b - a) * q
    y0 = -ht + R * 1.25; m = M @ PROFIL
    S.aj(plaque([(z(0), y0 + 4), (z(.06), y0), (z(.92), y0), (z(1), y0 + 5 + pointe), (z(.93), y0 + (0 - y0) * .42 + pointe), (z(.66), -ht * .18), (z(.52), ht * .05), (z(.10), ht * .05), (z(0), -ht * .3)], -w, w, w * .34), m, ramp, qui=qui,
         motif=suite(bande('y', y0 + 5, y0 + 8.5, 'rose', .05)))
    S.aj(plaque([(z(bout), y0 + 9), (z(1.01), y0 + 5 + pointe), (z(.955), y0 + (0 - y0) * .46 + pointe), (z(bout + .04), -ht * .24 - (bout - .70) * ht * .7)], -w - 1.5, w + 1.5, w * .34), m, ramp2, b=.05, qui=qui)
    for q in sangles: S.aj(coque([(-3, w + 2, 2.6, 1), (3, w + 2, 2.6, 1)]), M @ T(0, -ht * .22 + (q - .24) * -6, z(q)), 'joint', b=.08, qui=qui); S.aj(bloc(-3, 3, -2.6, 2.6, 0, 2, .8), M @ T(-w - 2, -ht * .22 + (q - .24) * -6, z(q)) @ FACE['dr'], 'or', env=.3, qui=qui)
    S.aj(plaque([(z(.02), y0 + 1), (z(.98), y0 + 1), (z(.90), -ht + R * .8), (z(.10), -ht + R * .8)], -w * .55, w * .55, 1.5), m, 'joint', env=.4, b=.08, qui=qui)
    for q, ne in zip((.13, .50, .87), NEONS): roue(S, M @ T(0, -ht + R, z(q)), R, w * .42, ne, qui)


def frisbee(S, M, R, qui='Swag Frisbee Club', texte=False):
    """Le disque géant du club : jante d'acier blanc, sillon néon, lames d'or, œil cyan (face +Z)."""
    S.aj(tour([(R * .93, -4), (R, -1), (R, 3), (R * .95, 6), (R * .80, 8), (R * .78, 6)], 48, 'z', lisse=30), M, 'blanc', env=.18, qui=qui, b=-.02)
    S.aj(tour([(R * .79, 0), (R * .79, 6.4), (R * .73, 6.4), (R * .72, 4)], 48, 'z'), M, 'rose', lum=.62, qui=qui)
    def sil(c): d = np.hypot(c.x, c.y); k = np.abs(d - R * .56) < .8; c.v[k] -= .16
    S.aj(tour([(R * .73, 0), (R * .73, 6), (R * .58, 9), (R * .40, 11), (R * .36, 9)], 48, 'z', lisse=30), M, 'nuit', env=.12, motif=sil, b=.06, qui=qui)
    for k in range(6): S.aj(plaque([(-R * .055, R * .42), (R * .055, R * .42), (R * .10, R * .70), (0, R * .92), (-R * .10, R * .70)], 3, 12, 1.6), M @ T(rz=60 * k + 12), 'or', env=.35, b=.04, qui=qui)
    S.aj(tour([(R * .36, 4), (R * .36, 12), (R * .28, 14), (R * .26, 11)], 28, 'z'), M, 'or', env=.4, b=.05, qui=qui)
    S.aj(tour([(R * .27, 8), (R * .27, 11), (R * .15, 14.5), (.1, 15.5)], 24, 'z', lisse=60), M, 'cyan', motif=verriere, qui=qui)


def cle(S, M, L, qui='Sora'):
    """La clé-épée géante, rangée dans le dos : garde d'or, lame d'acier, panneton en dents. Lame vers -Y."""
    g, h = 19, 50
    S.aj(tour([(5.5, 2), (5.5, h)], 12), M, 'nuit', b=.14, qui=qui, motif=lambda c: c.v.__iadd__(-.16 * (np.mod(c.y, 6) < 1.6)))
    for x in (-g, g): S.aj(coque([(-2, 5, 5, 2.5), (h * .5, 7, 5.5, 2.5), (h + 4, 5, 5, 2.5)]), M @ T(x), 'or', env=.4, b=.05, qui=qui)
    for y in (-7, h): S.aj(bloc(-g - 6, g + 6, y, y + 11, -6, 6, 3), M, 'or', env=.4, b=.08, qui=qui, riv=[(-g, y + 5, 6), (g, y + 5, 6)])
    S.aj(coque([(-7, 11, 7, 3), (-16, 14, 7, 3), (-22, 8, 6, 3)]), M, 'nuit', b=.12, qui=qui); boulon(S, M @ T(0, -13, 7), 5, 3, 'cyan', qui, .1)
    def ra(c): c.v[np.abs(c.x) < 1.2] -= .22
    S.aj(coque([(-20, 7.5, 5, 3), (-L * .90, 7.5, 5, 3), (-L * .99, 1, 1, .3)]), M, 'blanc', env=.4, b=.05, motif=ra, qui=qui)
    x0, x1 = 5, 46; t = L * .90
    S.aj(plaque([(x0, -t + 62), (x1 - 8, -t + 62), (x1, -t + 54), (x1, -t + 46), (x0 + 16, -t + 44), (x0 + 16, -t + 38), (x1 - 8, -t + 36), (x1 - 8, -t + 25), (x0 + 16, -t + 23), (x0 + 16, -t + 17), (x1, -t + 15), (x1, -t + 6), (x1 - 8, -t), (x0, -t)], -4.5, 4.5, 2), M, 'blanc', env=.3, b=.08, qui=qui)


def couronne(S, M, R, ht, qui='Lapin-Roi'):
    P = []; n = 5
    for k in range(n): x = -R + 2 * R * k / (n - 1); P += [(x, ht * (1.0 if k == 2 else .82))] + ([(x + R / (n - 1), ht * .42)] if k < n - 1 else [])
    S.aj(plaque([(R * .86, 0), *P[::-1], (-R * .86, 0)], 0, 3, 1), M, 'or', env=.35, b=.12, qui=qui); S.aj(plaque([(0, 1), (2.4, ht * .30), (0, ht * .56), (-2.4, ht * .30)], 2, 5, .8), M, 'rouge', b=.18, qui=qui)


def oreille(S, M, L, w, qui='Lapins crétins', plie=0.0, arriere=0.0):
    """Une antenne en V qui est une oreille de lapin : lame blanche, pavillon rose, charnière."""
    P = [(-w * .36, 0), (-w * .55, L * .22), (-w * .62, L * .55), (-w * .46, L * .82), (-w * .10, L), (w * .28, L * .86), (w * .50, L * .58), (w * .46, L * .24), (w * .34, 0)]
    I = [(-w * .18, L * .14), (-w * .36, L * .32), (-w * .40, L * .56), (-w * .28, L * .76), (-w * .08, L * .88), (w * .12, L * .76), (w * .26, L * .56), (w * .24, L * .30), (w * .14, L * .14)]
    S.aj(plaque(P, -w * .16, w * .20, w * .15), M, 'blanc', b=.02, qui=qui)
    def pav(c): k = np.mod(c.y, L * .17) < 1.1; c.v[k] -= .18
    S.aj(plaque(I, 0, w * .26, .8), M, 'rose', b=.22, k=.6, motif=pav, qui=qui)
    S.aj(tour([(w * .34, -w * .5), (w * .42, -w * .4), (w * .42, w * .4), (w * .34, w * .5)], 14, 'x'), M @ T(0, -1), 'joint', env=.35, qui=qui)


def casque_chantier(S, M, R, qui='Bulldozer'):
    """Genouillère : casque de chantier jaune à trois nervures, large bord, mousse verte (face +Z)."""
    S.aj(tour([(R * .98, -R * .46), (R * 1.06, -R * .2), (R * 1.0, -R * .06)], 24, 'z'), M, 'vert', b=.02, qui=qui)
    S.aj(tour([(R * .90, -R * .10), (R * 1.26, -R * .04), (R * 1.30, R * .06), (R * 1.22, R * .14), (R * .90, R * .16)], 28, 'z', lisse=30), M @ T(0, -R * .06), 'or', b=.10, qui=qui)
    S.aj(tour([(R * .96, 0), (R * .94, R * .30), (R * .78, R * .60), (R * .48, R * .80), (.1, R * .88)], 24, 'z', lisse=60), M, 'or', b=.16, env=.08, qui=qui)
    for x in (-.46, 0, .46):                                                                # nervures moulées de haut en bas
        h = math.sqrt(1 - x * x); q = [(x * R, R * .94 * h * math.sin(t), R * .90 * h * math.cos(t) + R * .02) for t in np.linspace(-1.25, 1.25, 9)]
        S.aj(cable(q, R * (.12 if x == 0 else .08), 6, 3), M, 'or', b=.24, qui=qui, ar=0)


def trefle(S, M, R, qui='Alberto'):
    """Trèfle d'or serti dans une plaque."""
    for a in (90, 210, 330): S.aj(tour([(R * .50, 0), (R * .50, 1.6), (R * .3, 2.2)], 14, 'z'), M @ T(R * .46 * math.cos(math.radians(a)), R * .46 * math.sin(math.radians(a))), 'or', env=.3, b=.10, qui=qui, fil=False)
    S.aj(plaque([(-1.2, 0), (1.2, 0), (R * .3, -R * 1.05), (-R * .3, -R * 1.05)], 0, 1.8, .5), M, 'or', b=.08, qui=qui, fil=False)


def fusee(S, M, L, R, qui='Bâtisseur'):
    """Fusée d'appoint du Bâtisseur : corps blanc, ogive rouge, hublot, tuyère. Nez vers +Y."""
    S.aj(tour([(R * .66, -L * .55), (R, -L * .45), (R, L * .16), (R * .84, L * .30), (R * .5, L * .43), (.1, L * .52)], 18, lisse=35), M, 'blanc', qui=qui, motif=lambda c: (c.r.__setitem__(c.y > L * .16, IDX['rouge']), c.r.__setitem__((c.y < -L * .30) & (c.y > -L * .38), IDX['rose'])))
    S.aj(tour([(R * .5, -L * .52), (R * .86, -L * .70), (R * .72, -L * .70), (R * .4, -L * .56)], 16), M, 'joint', env=.4, b=.06, qui=qui)
    for k in range(4): S.aj(plaque([(R * .9, -L * .15), (R * 2.0, -L * .50), (R * 1.9, -L * .66), (R * .9, -L * .45)], -1.4, 1.4, .8), M @ T(ry=90 * k + 30), 'rouge', qui=qui)


def coffre(S, M, R, qui='Mr Feast'):
    """La porte de coffre-fort de Mr Feast : volant à branches (face +Z)."""
    S.aj(tour([(R, 0), (R, 4), (R * .9, 5.5), (R * .78, 5.5), (R * .76, 4)], 28, 'z'), M, 'joint', env=.4, b=.12, qui=qui); S.aj(tour([(R * .77, 0), (R * .77, 4.6)], 24, 'z'), M, 'bleu', env=.15, b=.02, qui=qui)
    for k in range(3): S.aj(bloc(-R * .56, R * .56, -1.3, 1.3, 5, 7.5, .8), M @ T(rz=60 * k), 'or', env=.4, b=.08, qui=qui)
    S.aj(tour([(R * .20, 4), (R * .20, 9), (R * .1, 10)], 12, 'z'), M, 'or', env=.4, b=.1, qui=qui)


def antenne_eclair(S, M, L, qui='Pikuriffleur'):
    S.aj(plaque([(0, 0), (L * .16, L * .02), (L * .10, L * .30), (L * .34, L * .30), (L * .22, L * .62), (L * .46, L * .62), (L * .30, L), (L * .04, L * .52), (L * .16, L * .50), (-L * .08, L * .22), (L * .04, L * .22)], -1.4, 1.4, .7), M, 'or', b=.22, qui=qui)


def plume(S, M, L, w, ton=0.0, galbe=.12, qui='Luminae'):
    """Une rémige de lumière : arête blanche, tranchant d'or, base sertie."""
    n = 9; g = lambda q: galbe * L * q * q
    haut = [(w * .5 * math.sin(math.pi * min(q * 1.25 + .12, 1) * .5 if q < .7 else math.pi * .5) * (1 if q < .72 else max(1 - ((q - .72) / .28) ** 1.4, 0)) + g(q), L * q) for q in np.linspace(0, 1, n)]
    bas = [(-w * .5 * (1 if q < .55 else max(1 - ((q - .55) / .45) ** 1.6, 0)) + g(q), L * q) for q in np.linspace(0, 1, n)]
    def m(c):
        q = c.y / L; x = (c.x - g(q)) / (w * .5); c.v[:] = .78 - .40 * np.abs(x) ** 1.7 + .10 * q + ton; c.v = np.where(x > .66, .26 + ton * .5 + .1 * q, c.v)
        c.v[(np.abs(x + .06) < 1.1 / (w * .5)) & (q < .86)] = .95; c.v = np.where(x < -.70, .10 + ton * .3 + .12 * q, c.v)
        k = (np.abs(np.abs(x) - (.38 + .1 * np.sin(q * 9))) < .07) & (q > .3) & (q < .8); c.v[k] += .12
    S.aj(plaque(haut + bas[::-1][1:], 0, 2, .4), M, 'lum', lum=.5, motif=m, qui=qui, ar=0, ombre=False)


def coeur(S, M, R, qui='Luminae'):
    """Le cœur de Luminae : cristal blanc taillé dans un puits sombre, cerclé d'or."""
    hx = lambda r: [(r * math.cos(math.radians(60 * k + 30)), r * 1.12 * math.sin(math.radians(60 * k + 30))) for k in range(6)]
    S.aj(plaque(hx(R * 1.50), -4, 3, 2), M, 'or', env=.3, b=.02, qui=qui); S.aj(plaque(hx(R * 1.26), 0, 3.6, .3), M, 'nuit', b=-.3, qui=qui, ar=0)
    def m(c):
        a = np.degrees(np.arctan2(c.y, c.x * 1.1)) % 360; d = np.maximum(np.abs(c.x) / .87, np.abs(c.x) * .5 + np.abs(c.y) / 1.12 * .87) / R
        c.v[:] = np.array([.50, .70, .84, .62, .35, .16])[(a // 60 % 6).astype(int)]; c.v[d < .55] = .95; c.f[:] = True
    S.aj(plaque(hx(R * 1.06), 3, 6, 1), M, 'lum', motif=m, qui=qui, ar=0)


def epee_susano(S, M, L, w, qui='Gardiens du Nord'):
    """L'épée de Susano rose : garde d'acier, lame d'énergie à cœur blanc. Lame vers -Y."""
    S.aj(tour([(3.4, w * 3.2), (3.4, 0)], 10), M, 'joint', b=.1, qui=qui, motif=lambda c: c.v.__iadd__(-.14 * (np.mod(c.y, 5) < 1.4))); S.aj(tour([(.1, w * 3.2 + 6), (4.6, w * 3.2 + 3), (4.6, w * 3.2), (3, w * 3.2 - 2)], 10), M, 'or', env=.4, qui=qui)
    S.aj(plaque([(-w * 1.9, 3), (-w * 1.4, -5), (0, -8), (w * 1.4, -5), (w * 1.9, 3), (w * .8, 5), (-w * .8, 5)], -4, 4, 1.6), M, 'or', env=.35, b=.06, qui=qui)
    def m(c):
        lw = w * np.interp(-c.y / L, [0, .8, 1], [1, .92, .05]) + .4; x = np.abs(c.x) / lw; c.v[:] = np.where(x < .34, .95, np.where(x < .62, .75, np.where(x < .84, .58, .38)))
        c.r[x < .34] = IDX['blanc']; c.v[x < .34] = .99
    S.aj(plaque([(-w, -4), (-w * .92, -L * .8), (0, -L), (w * .92, -L * .8), (w, -4)], -1.5, 1.5, .3), M, 'rose', lum=.6, motif=m, qui=qui, ar=0, ombre=False)


def enregistrer(S, nom, x2=True):
    im = S.peindre(); im.save(nom + '.png')
    if x2: b = Image.new('RGBA', im.size, (60, 66, 60, 255)); b.alpha_composite(im); bb = im.getbbox(); b.crop((max(bb[0] - 8, 0), max(bb[1] - 8, 0), bb[2] + 8, bb[3] + 4)).resize(((min(bb[2] + 8, W) - max(bb[0] - 8, 0)) * 2, (bb[3] + 4 - max(bb[1] - 8, 0)) * 2), Image.NEAREST).save(nom + '_x2.png')
    a = np.asarray(im); print(nom, im.getbbox(), len(np.unique(a[a[..., 3] > 0][:, :3], axis=0)), 'couleurs'); return im


def grille(S, M, lg, ht, n, ramp='joint', b=-.12, qui=''):
    """Ouïes d'aération : un creux sombre et des lames inclinées (face +Z)."""
    S.aj(plaque([(-lg / 2 - 1.5, -ht / 2 - 1.5), (lg / 2 + 1.5, -ht / 2 - 1.5), (lg / 2 + 1.5, ht / 2 + 1.5), (-lg / 2 - 1.5, ht / 2 + 1.5)], -2, .6, .4), M, 'joint', b=-.14, qui=qui, ar=0)
    for k in range(n): y = -ht / 2 + ht * (k + .5) / n; S.aj(bloc(-lg / 2, lg / 2, -ht / n * .28, ht / n * .28, 0, 2, .5), M @ T(0, y, .6, rx=-24), ramp, b=.12, env=.2, qui=qui)


def tuyere(S, M, R, L, qui='Le vaisseau', feu=True):
    """Tuyère du vaisseau, bouche vers -Y : cloche d'acier, anneau néon, cœur blanc."""
    S.aj(tour([(R * .50, L * .5), (R * .62, L * .3), (R * .56, 0), (R * .82, -L * .35), (R, -L), (R * .88, -L), (R * .5, -L * .2)], 22), M, 'joint', env=.45, b=.10, qui=qui)
    S.aj(tour([(R * .66, -L * .02), (R * .74, -L * .1), (R * .74, -L * .18), (R * .66, -L * .24)], 22), M, 'or', env=.4, qui=qui)
    if feu: S.aj(tour([(R * .84, -L * .97), (R * .84, -L * 1.02)], 22), M, 'cyan', lum=.7, motif=lambda c: c.v.__setitem__(np.hypot(c.x, c.z) < R * .5, .95), qui=qui)


def panneaux(ys=(), xs=(), zs=(), trappes=(), dv=-.17):
    """Joints de tôle gravés : hauteurs ys, montants xs (face avant) et zs (flanc), trappes (x, y, l, h) sur l'avant ou le flanc."""
    def m(c):
        av = np.abs(c.n[:, 2]) > .6; fl = np.abs(c.n[:, 0]) > .6; k = np.zeros(len(c.v), bool)
        for y in ys: k |= np.abs(c.y - y) < .55
        for x in xs: k |= av & (np.abs(c.x - x) < .55)
        for z in zs: k |= fl & (np.abs(c.z - z) < .55)
        c.v[k] += dv
        for q, x, y, l, h in trappes:
            u = c.x if q == 'av' else c.z; f = av if q == 'av' else fl; d = np.maximum(np.abs(u - x) - l / 2, np.abs(c.y - y) - h / 2)
            c.v[f & (np.abs(d) < .6)] += dv; c.v[f & (d < -.6)] += .05
    return m


def blindage_fuite(S, poly, z0, z1, bis, M, r='blanc', halo=2.0, qui='', **k):
    """Plaque de blindage d'où la lumière de Luminae s'échappe tout autour."""
    P, I = inset(poly, -halo); S.aj(plaque(I, z0 - 1.5, z0 + 1.2, .4), M, 'lum', lum=.62, qui='Luminae', ar=0, ombre=False, fil=False)
    S.aj(plaque(poly, z0, z1, bis), M, r, qui=qui, **k)
