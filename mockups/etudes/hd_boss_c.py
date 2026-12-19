# -*- coding: utf-8 -*-
# LES BOSS EN VERSION C « AMÉLIORÉE » (19/12/2026, paquet 1 : Gardien,
# Lapin-Roi, Mordicus, Ducoe Bue, Père Noël) — l'outil commun.
#
# Le principe : on rejoue LE MÊME DESSIN (les mêmes formes, aux mêmes places,
# dans les mêmes calques : la silhouette et le découpage en pièces ne bougent
# pas), mais chaque matière du corps est repeinte avec la lumière de la forme
# ultime du capitaine (hd_ombres_outils.Kit) :
#   - rampes à glissement de teinte, lumière en haut à gauche, trame seulement
#     dans une bande étroite entre deux tons (dégradés, jamais de boules) ;
#   - un volume par forme (sphère, cylindre le long d'un membre, relief tiré du
#     contour), ou un volume d'ensemble donné par la fiche (un ventre, une cape) ;
#   - des DÉTAILS en plus, posés par la fiche dans le calque voulu (coutures,
#     rivets, mèches de fourrure, plis), juste après les formes de ce calque ;
#   - l'ombre portée de ce qui est devant (tête, bras) sur ce qui est derrière,
#     en dégradé sur 2 pixels.
# LA RÈGLE DE PROTECTION (hd_ombres_outils) : les calques protégés (la tête)
# gardent leurs pixels d'origine À L'IDENTIQUE (on les recopie du dessin
# d'origine), sauf les matières que la fiche nomme (le bonnet, la couronne…) :
# le visage n'est jamais recalculé.
import math
import hd_ombres_outils as OO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, L2, clamp, hx, hexa
from hd_design import Dessin, TONS
from hd_formes import ellipse_pts

LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
CAL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'


def capsule(pts, r, amb=.14, dif=.8, spec=0.0, dur=10):
    """Le volume d'un membre (une ligne brisée épaisse) : un cylindre autour du
    segment le plus proche."""
    segs = list(zip(pts, pts[1:])) or [(pts[0], pts[0])]

    def f(u, v):
        best = None
        for (ax, ay), (bx, by) in segs:
            dx, dy = bx - ax, by - ay
            m2 = dx * dx + dy * dy or 1e-9
            t = clamp(((u - ax) * dx + (v - ay) * dy) / m2)
            px, py = ax + t * dx, ay + t * dy
            d = math.hypot(u - px, v - py)
            if best is None or d < best[0]: best = (d, u - px, v - py)
        d, ox, oy = best
        k = min(1.0, d / r)
        if d > 1e-6: nx, ny = ox / d * k, oy / d * k
        else: nx, ny = 0.0, 0.0
        nz = math.sqrt(max(0.0, 1 - nx * nx - ny * ny))
        dl = nx * OO.LX + ny * OO.LY + nz * OO.LZ
        return amb + dif * max(0, dl) + (spec * max(0, dl) ** dur if spec else 0)
    return f


class Recette:
    """Ce que la fiche d'un boss donne :
    fam : {matière d'origine: dict(rampe=[hex sombre -> clair], spec, amb, dif,
           vol=lum(u, v) (le volume d'ensemble), rel=force du relief par forme,
           trame, hausse)} — les matières repeintes ; les autres gardent leur
           ombrage d'origine ;
    extra : {nom: rampe} — les familles des détails ajoutés ;
    proteges : les calques gardés à l'identique (le visage) ; tete_ok : les
           matières qu'on repeint quand même dans ces calques ;
    apres : {(calque, n): f(D)} — des détails posés quand on QUITTE ce calque
           pour la n-ième fois (juste après ses formes, avant ce qui est devant) ;
    avant : {calque: f(D)} — posés en ENTRANT dans le calque (sous ses formes)."""

    def __init__(self, MAT0, fam, extra=None, proteges=('Tête',), tete_ok=(), apres=None, avant=None,
                 S=64 / 48, sol=(30.0, 60.0), portee=True, pas_portee=(), trame=5.0):
        self.MAT0, self.fam, self.extra = MAT0, fam, extra or {}
        self.proteges, self.tete_ok = set(proteges), set(tete_ok)
        self.apres, self.avant = apres or {}, avant or {}
        self.sol, self.portee, self.pas_portee, self.trame = sol, portee, set(pas_portee), trame
        familles = {}
        for m, o in fam.items():
            m0 = MAT0[m]
            familles['C_' + m] = (o['rampe'], o.get('groupe', m0.get('groupe', m)), o.get('separe', m0.get('separe', True)))
        for nom, r in self.extra.items():
            if isinstance(r, dict):
                familles['X_' + nom] = (r['rampe'], r.get('groupe', 'X_' + nom), r.get('separe', True))
            else:
                familles['X_' + nom] = (r, 'X_' + nom, False)
        self.KIT = OO.Kit(S, familles)
        self.MAT = dict(MAT0)
        self.MAT.update(self.KIT.MAT)
        # les tons plus sombres d'un ton (pour l'ombre portée)
        self.plus_sombre = {}
        for nom, (cols, _, _) in familles.items():
            for i, h in enumerate(cols):
                if i: self.plus_sombre.setdefault(h.lower(), cols[i - 1].lower())

    # -- les outils des détails
    def c(self, nom, k):
        return self.KIT.c(nom if nom.startswith(('C_', 'X_')) else ('X_' + nom if 'X_' + nom in self.KIT.N else 'C_' + nom), k)

    def n(self, nom):
        return self.KIT.N[nom if nom.startswith(('C_', 'X_')) else ('X_' + nom if 'X_' + nom in self.KIT.N else 'C_' + nom)]

    def peint(self, nom, lum, lo=0, hi=None, trame=None):
        nom = nom if nom.startswith(('C_', 'X_')) else ('X_' + nom if 'X_' + nom in self.KIT.N else 'C_' + nom)
        return self.KIT.peint(nom, lum, lo=lo, hi=hi, trame=trame or self.trame)


IDX = {'hi': 1.0, 'base': .62, 'shade': .36, 'deep': .14, 'out': 0.0}


class DessinC(Dessin):
    """Un Dessin qui repeint, au vol, les matières de la recette."""

    def __init__(self, R):
        super().__init__(R.MAT)
        self.R = R
        self._sorties = {}
        self._entre = set()

    # -- les détails, posés en quittant / en entrant dans un calque
    def calque(self, nom, dossier=''):
        self._quitter()
        super().calque(nom, dossier)
        f = self.R.avant.get(nom)
        if f and nom not in self._entre:
            self._entre.add(nom); f(self)

    def _quitter(self):
        cur = self.courant[0]
        if cur == 'Dessin': return
        k = self._sorties.get(cur, 0) + 1
        self._sorties[cur] = k
        f = self.R.apres.get((cur, k))
        if f: f(self)

    def finir(self):
        if not getattr(self, '_fini', False):
            self._quitter(); self._fini = True

    def rendre(self, L, H, contour=True, interdites=None):
        self.finir()
        return super().rendre(L, H, contour, interdites)

    # -- la matière d'une forme
    def _m(self, mat, kind, geom):
        if callable(mat) or mat == '.': return mat
        nom, _, ton = mat.partition(':')
        R = self.R
        if nom not in R.fam: return mat
        if self.courant[0] in R.proteges and nom not in R.tete_ok: return mat
        o = R.fam[nom]
        fam = 'C_' + nom
        n = R.KIT.N[fam]
        if ton:
            return R.KIT.c(fam, int(round(IDX[ton] * (n - 1))))
        amb, dif, spec = o.get('amb', .14), o.get('dif', .8), o.get('spec', 0.0)
        if kind == 'trait':
            pts, e = geom
            f = capsule(pts, e / 2, amb, dif, spec)
            rel = None
        elif kind == 'ellipse':
            cx, cy, rx, ry = geom
            f = sphere(cx, cy, rx * 1.1, ry * 1.1, amb, dif, spec)
            rel = None
        else:
            pts = geom
            xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
            cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
            rx, ry = max(.6, (max(xs) - min(xs)) / 2), max(.6, (max(ys) - min(ys)) / 2)
            f = sphere(cx, cy, rx * 1.15, ry * 1.15, amb, dif, spec)
            rel = pts
        if 'vol' in o:
            v = o['vol']
            g = v(kind, geom) if o.get('fabrique') else v
            k = o.get('melange', 1.0)
            f0 = f
            f = (lambda a, b, g=g, f0=f0, k=k: k * g(a, b) + (1 - k) * f0(a, b))
        if rel and o.get('rel', .22):
            f = plus(f, relief(rel, o.get('larg', .8), 0, o.get('rel', .22)))
        y0, y1 = R.sol
        hausse = o.get('hausse', 0.0)
        bas = o.get('bas', .1)
        lum = (lambda a, b, f=f: f(a, b) + hausse - bas * clamp((b - y0) / (y1 - y0)))
        return R.KIT.peint(fam, lum, lo=o.get('lo', 0), hi=o.get('hi'), trame=o.get('trame', R.trame))

    def poly(self, pts, mat, res=None):
        super().poly(pts, self._m(mat, 'poly', pts), res)

    def ellipse(self, cx, cy, rx, ry, mat, res=None):
        super().ellipse(cx, cy, rx, ry, self._m(mat, 'ellipse', (cx, cy, rx, ry)), res)

    def rect(self, x0, y0, x1, y1, mat, res=None):
        super().rect(x0, y0, x1, y1, self._m(mat, 'poly', [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]), res)

    def trait(self, pts, e, mat, res=None):
        super().trait(pts, e, self._m(mat, 'trait', (pts, e)), res)

    def px(self, L, liste, sur=None):
        out = []
        for x, y, v in liste:
            nom, _, ton = v.partition(':')
            if v != '.' and nom in self.R.fam and not (self.courant[0] in self.R.proteges and nom not in self.R.tete_ok):
                fam = 'C_' + nom
                v = self.R.KIT.c(fam, int(round(IDX[ton or 'base'] * (self.R.KIT.N[fam] - 1))))
            out.append((x, y, v))
        super().px(L, out, sur)


# ---------------------------------------------------------------------------
# LE RENDU : le dessin C, le visage d'origine recopié, l'ombre portée.
# ---------------------------------------------------------------------------
def _grille(D, parties, L=64, H=80):
    G = D.rendre(L, H, contour='jingle', interdites=L // 16)
    col = [[(D.mat[c[0]][c[1]].lower(), c[0]) if c else None for c in r] for r in G]
    calques, carte = D.calques(G, parties)
    return col, carte, [c['nom'] for c in calques]


def rendre_c(R, fabrique0, fabriqueC, parties, cacher=(), L=64, H=80, budget=62):
    """fabrique0() / fabriqueC() : le dessin d'origine / le dessin C (des Dessin
    remplis). cacher : les calques à laisser de côté (le dessous d'un bras)."""
    parties = [p for p in parties if p not in cacher]

    def sans(D):
        if cacher:
            D.finir() if hasattr(D, 'finir') else None
            D.formes = [f for f in D.formes if f[4][0] not in cacher]
            for L_ in D.retouches:
                D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
        return D
    col0, carte0, noms0 = _grille(sans(fabrique0()), parties, L, H)
    colC, carteC, nomsC = _grille(sans(fabriqueC()), parties, L, H)
    assert noms0 == nomsC
    prot = {CAL[i] for i, n in enumerate(nomsC) if n in R.proteges}
    rang = {CAL[i]: i for i in range(len(nomsC))}
    img = [[c[0] if c else None for c in r] for r in colC]
    # 1. le visage : les pixels d'origine, à l'identique (sauf les matières
    #    que la fiche repeint aussi dans la tête)
    for y in range(H):
        for x in range(L):
            k = carteC[y][x]
            if k in prot and carte0[y][x] == k and col0[y][x] and colC[y][x][1] in R.MAT0:
                img[y][x] = col0[y][x][0]
    # 2. l'ombre portée de ce qui est devant, en dégradé sur 2 pixels
    if R.portee:
        img = portee(img, carteC, nomsC, prot, R.plus_sombre, R.pas_portee)
    return _vers_lignes(img, carteC, nomsC, prot, budget)


def portee(img, carte, noms, prot, plus_sombre, pas_portee=(), trame=True):
    """L'ombre portée de ce qui est devant (un calque plus en avant, vers la
    lumière) : un ton plus sombre au pixel qui touche, un sur deux au suivant."""
    H, L = len(img), len(img[0])
    rang = {CAL[i]: i for i in range(len(noms))}
    neuf = [r[:] for r in img]
    for y in range(H):
        for x in range(L):
            k = carte[y][x]
            if k == '.' or k in prot or noms[rang[k]] in pas_portee: continue
            h = img[y][x]
            if h not in plus_sombre: continue
            for d, dit in (((1, False), (2, True)) if trame else ((1, False),)):
                qx, qy = int(round(x + L2[0] * d)), int(round(y + L2[1] * d))
                if not (0 <= qx < L and 0 <= qy < H): break
                kq = carte[qy][qx]
                if kq != '.' and rang[kq] > rang[k] and noms[rang[kq]] not in pas_portee:
                    if not dit or (x + y) % 2 == 0: neuf[y][x] = plus_sombre[h]
                    break
    return neuf


def _vers_lignes(img, carte, noms, prot, budget):
    H, L = len(img), len(img[0])
    compte = {}
    for r in img:
        for h in r:
            if h: compte[h] = compte.get(h, 0) + 1
    cols = sorted(compte, key=lambda h: -compte[h])
    if len(cols) > budget:
        # on fond les tons les plus proches (jamais deux tons du visage entre eux)
        sacres = {img[y][x] for y in range(H) for x in range(L) if carte[y][x] in prot and img[y][x]}
        vivantes = list(cols)
        remp = {}
        while len(vivantes) > budget:
            best = None
            for i, a in enumerate(vivantes):
                for b in vivantes[i + 1:]:
                    d = sum((u - v) ** 2 for u, v in zip(hx(a), hx(b)))
                    if a in sacres and b in sacres: d = d * 1000 + 1e9
                    if best is None or d < best[0]: best = (d, a, b)
            _, a, b = best
            if b in sacres and a not in sacres: a, b = b, a
            vivantes.remove(b); remp[b] = a
        def fin(h):
            while h in remp: h = remp[h]
            return h
        img = [[fin(h) if h else None for h in r] for r in img]
        cols = vivantes
    let = {h: LETTRES[i] for i, h in enumerate(cols)}
    rows = [''.join(let[h] if h else '.' for h in r) for r in img]
    return {'rows': rows, 'pal': {let[h]: h for h in cols}, 'calques': [{'nom': n, 'dossier': ''} for n in noms],
            'carte': carte}


def contours(R, d):
    """Les lettres de trait : les tons « out » de ses matières séparées."""
    outs = {m['out'].lower() for m in R.MAT.values() if m.get('separe', True)}
    return {l for l, h in d['pal'].items() if h.lower() in outs}


def jouer(module, fonction, fabrique, *a, **k):
    """Fait tourner la fonction de dessin d'un module d'origine avec notre
    Dessin à la place du sien (le fichier d'origine n'est pas touché)."""
    ancien = module.Dessin
    module.Dessin = fabrique
    try:
        return fonction(*a, **k)
    finally:
        module.Dessin = ancien


def compte_couleurs(d):
    return len(d['pal'])


# ---------------------------------------------------------------------------
# LE VRAI REDESSIN (v2, 19/12) : un perso dessiné en formes avec le Kit, rendu
# en calques, puis l'ombre portée de ce qui est devant.
# ---------------------------------------------------------------------------
def sombres_du_kit(KIT):
    out = {}
    for nom, n in KIT.N.items():
        cols = [KIT.MAT['%s%d' % (nom, i)]['hi'].lower() for i in range(n)]
        for i, h in enumerate(cols):
            if i: out.setdefault(h, cols[i - 1])
    return out


def rendre_kit(D, parties, KIT, cacher=(), portee_ok=True, pas_portee=(), L=64, H=80, trame=True):
    if cacher:
        D.formes = [f for f in D.formes if f[4][0] not in cacher]
        for L_ in D.retouches:
            D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    parties = [p for p in parties if p not in cacher]
    G = D.rendre(L, H, contour='jingle', interdites=L // 16)
    calques, carte = D.calques(G, parties)
    noms = [c['nom'] for c in calques]
    img = [[D.mat[g[0]][g[1]].lower() if g else None for g in r] for r in G]
    if portee_ok:
        img = portee(img, carte, noms, set(), sombres_du_kit(KIT), pas_portee, trame)
    return _vers_lignes(img, carte, noms, set(), 62)


# ---------------------------------------------------------------------------
# L'ATELIER (paquet 3, 19/12) : le Kit et les gestes de base d'un redessin.
# ---------------------------------------------------------------------------
class Atelier:
    def __init__(self, rampes, familles, hausse=None, S=64 / 48, trame=5.0):
        """familles : {nom: (rampe, groupe, separe)} ; hausse : {nom: lumière en plus}."""
        import hd_ombres_outils as _OO
        fam = {n: (rampes[r], g or n, s) for n, (r, g, s) in familles.items()}
        self.KIT = _OO.Kit(S, fam)
        self.MAT = self.KIT.MAT
        self.H = hausse or {}
        self.trame = trame

    def c(self, nom, k):
        return self.KIT.c(nom, k)

    def peint(self, nom, lum, k=1.0, **kw):
        kw.setdefault('trame', self.trame)
        h = self.H.get(nom, 0)
        return self.KIT.peint(nom, lambda u, v: k * lum(u, v) + h, **kw)

    def vol(self, D, P, nom, lum, k=1.0, **kw):
        D.poly(P, self.peint(nom, lum, k, **kw))

    def membre(self, D, pts, ws, nom, k=1.0, amb=.22, dif=.74, spec=.2, **kw):
        from hd_ombres_outils import cylindre, fuseau
        for (a, b), (w0, w1) in zip(zip(pts, pts[1:]), zip(ws, ws[1:])):
            P = fuseau([(a[0], a[1], w0), (b[0], b[1], w1)])
            D.poly(P, self.peint(nom, cylindre(a, b, (w0 + w1) / 4, amb, dif, spec, 10), k, **kw))

    def boule(self, D, cx, cy, rx, ry, nom, k=1.0, amb=.24, dif=.72, spec=.15, ang=0, **kw):
        from hd_ombres_outils import sphere, ovale
        P = ovale(cx, cy, rx, ry, ang) if ang else [(cx + rx * math.cos(2 * math.pi * i / 40),
                                                     cy + ry * math.sin(2 * math.pi * i / 40)) for i in range(40)]
        D.poly(P, self.peint(nom, sphere(cx - rx * .3, cy - ry * .35, rx * 1.25, ry * 1.25, amb, dif, spec, 12), k,
                             **kw))

    def plaque(self, D, P, nom, base=.6, gx=-.03, gy=-.05, larg=.7, amp=.2, k=1.0, **kw):
        from hd_ombres_outils import lin, relief, plus
        cx = sum(p[0] for p in P) / len(P); cy = sum(p[1] for p in P) / len(P)
        D.poly(P, self.peint(nom, plus(lin(gx, gy, base, cx, cy), relief(P, larg, 0, amp)), k, **kw))
