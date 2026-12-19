# -*- coding: utf-8 -*-
# LES BOSS EN VERSION C (19/12/2026, paquet 2 : Yuki, Jingle Bells, le Lion
# mécanique, Kyubi-Smasher, Duolinguo) — l'outil commun.
#
# Ici on REDESSINE (méthode C, comme la forme ultime du capitaine) : de
# nouvelles formes, peintes avec la lumière de hd_ombres_outils (rampes à
# glissement de teinte, lumière en haut à gauche, trame seulement dans une
# bande étroite entre deux tons : des dégradés, jamais de boules d'ombre).
# Chaque fiche _c garde les noms de pièces, les pivots et les animations de
# l'ancienne fiche ; seul le dessin change.
#
# Ce fichier donne :
#   - Atelier : les matières (une famille par rampe et par groupe), peint(), c() ;
#   - les gestes de dessin des matières : plaque de métal biseautée, rivet,
#     fourrure en mèches, bord de fourrure en pointes, plumes en écailles,
#     plis de tissu ;
#   - la fabrique du dessin d'une fiche (rendu, rendu sans certaines parties,
#     visages de rechange) et le dessous caché (ce que cache un bras au repos).
import math
import hd_ombres_outils as OO
from hd_ombres_outils import (sphere, cylindre, metal, relief, reflet, plus, lin, lame_pts, ovale, fuseau, clamp,
                              L2, Kit)
from hd_formes import Dessin, rendre
import hd_bestiaire as B
from hd_ch9_commun import lisse

__all__ = ['Atelier', 'sphere', 'cylindre', 'metal', 'relief', 'reflet', 'plus', 'lin', 'lame_pts', 'ovale',
           'fuseau', 'clamp', 'L2', 'Dessin', 'rendre', 'B', 'lisse', 'math', 'Fiche', 'ruban']


class Atelier:
    """rampes : {nom: [hex sombre -> clair]} ; familles : {matière: (rampe,
    groupe, séparée)} — deux matières de groupes différents se détachent d'un
    trait ; une matière non séparée (un détail) ne fait pas de trait."""

    def __init__(self, S, rampes, familles, trame=2.6):
        self.S, self.trame = S, trame
        fam = {}
        for nom, v in familles.items():
            v = v if isinstance(v, tuple) else (v,)
            r, g, sep = v[0], (v[1] if len(v) > 1 else None), (v[2] if len(v) > 2 else True)
            fam[nom] = (rampes[r], g or nom, sep)
        self.K = Kit(S, fam)
        self.MAT, self.N = self.K.MAT, self.K.N

    def peint(self, nom, lum, lo=0, hi=None, trame=None):
        return self.K.peint(nom, lum, lo=lo, hi=hi, trame=trame or self.trame)

    def c(self, nom, k):
        return self.K.c(nom, k)

    def motif(self, D, x0, y0, lignes, cles, L=None):
        """Un petit bloc posé au pixel (x0, y0 en pixels du rendu) : cles = {lettre:
        (matière, ton)} ; ' ' = rien."""
        L = L or int(round(48 * self.S))
        D.motif(L, x0, y0, lignes, {k: (self.c(*v) if isinstance(v, tuple) else v) for k, v in cles.items()})

    # ---- les matières ------------------------------------------------------
    def plaque(self, D, P, nom, base=.42, pente=(-.02, -.02), amp=.5, larg=.8, spec=.25, bande=.3, lo=0, hi=None,
               ang=-30):
        """Une plaque de métal biseautée : dégradé du coin éclairé au coin
        d'ombre, biseau clair en haut à gauche, sombre en bas à droite, une
        bande de reflet en biais (le métal poli)."""
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
        w = max(xs) - min(xs)
        D.poly(P, self.peint(nom, plus(lin(pente[0], pente[1], base, cx, cy), relief(P, larg, 0, amp, spec),
                                       reflet(ang, -w * .18, max(.5, w * .09), bande, cx, cy)), lo=lo, hi=hi))

    def rivet(self, D, x, y, nom, r=.5, k=None):
        n = self.N[nom]
        D.rect(x - r, y - r, x + r, y + r, self.c(nom, 1))
        D.rect(x - r, y - r, x, y, self.c(nom, n - 1 if k is None else k))

    def membre_metal(self, D, a, b, wa, wb, nom, k=1.0, amb=.1, dif=.5, bande=.45, lo=0, hi=None):
        P = fuseau([(a[0], a[1], wa), (b[0], b[1], wb)])
        D.poly(P, self.peint(nom, plus(metal(a, b, max(wa, wb) / 2, amb, dif, bande), k=k), lo=lo, hi=hi))
        return P

    def membre_doux(self, D, pts, nom, k=1.0, amb=.14, dif=.8, lo=0, hi=None, rel=.15):
        """Un membre de chair ou de fourrure : (x, y, largeur) le long, un
        cylindre autour de chaque segment."""
        P = fuseau(pts)
        segs = [((x1, y1), (x2, y2), max(w1, w2) / 2) for (x1, y1, w1), (x2, y2, w2) in zip(pts, pts[1:])]

        def lum(u, v):
            best = None
            for a, b, r in segs:
                dx, dy = b[0] - a[0], b[1] - a[1]
                m2 = dx * dx + dy * dy or 1e-9
                t = clamp(((u - a[0]) * dx + (v - a[1]) * dy) / m2)
                d = math.hypot(u - a[0] - t * dx, v - a[1] - t * dy)
                if best is None or d < best[0]: best = (d, a, b, r)
            _, a, b, r = best
            return cylindre(a, b, r * 1.05, amb, dif)(u, v)
        D.poly(P, self.peint(nom, plus(lum, relief(P, .7, 0, rel), k=k), lo=lo, hi=hi))
        return P

    def meches(self, D, nom, brins, k_sombre=1, k_clair=None, e=.4):
        """Des mèches de fourrure : chaque brin [(x, y)…] tracé en ton sombre,
        doublé d'un liseré clair au-dessus (côté lumière)."""
        n = self.N[nom]
        kc = n - 1 if k_clair is None else k_clair
        for pts in brins:
            D.trait(pts, e, self.c(nom, k_sombre))
            if kc is not False:
                D.trait([(x - .35, y - .35) for x, y in pts[:max(2, len(pts) - 1)]], e * .8, self.c(nom, kc))

    def pointes(self, D, base, nom, lum, long=2.0, pas=1.6, dehors=1, jitter=.35, lo=0, hi=None):
        """Un bord de fourrure en pointes le long d'une ligne `base` : des
        mèches triangulaires tournées vers l'extérieur (dehors = 1 : à gauche
        du sens de la ligne)."""
        L_ = lisse([(x, y, 0) for x, y in base], 6)
        tot = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(L_, L_[1:]))
        n = max(2, int(tot / pas))
        pts = []
        acc, j = 0.0, 0
        cible = [tot * (i + .5) / n for i in range(n)]
        out = []
        for a, b in zip(L_, L_[1:]):
            m = math.hypot(b[0] - a[0], b[1] - a[1])
            while j < n and acc + m >= cible[j]:
                t = (cible[j] - acc) / (m or 1)
                x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
                tx, ty = (b[0] - a[0]) / (m or 1), (b[1] - a[1]) / (m or 1)
                nx, ny = ty * dehors, -tx * dehors
                ll = long * (1 + jitter * math.sin(7.3 * j + 1.1))
                w = pas * .62
                out.append([(x - tx * w, y - ty * w), (x + nx * ll + tx * w * .5, y + ny * ll + ty * w * .5),
                            (x + tx * w, y + ty * w)])
                j += 1
            acc += m
        for P in out: D.poly(P, self.peint(nom, lum, lo=lo, hi=hi))
        return out

    def ecailles(self, D, nom, centres, rx, ry, lum=None, lo=0, hi=None, bord=1, trame=None):
        """Des plumes en écailles (rangées de demi-ovales qui se chevauchent,
        celles du bas devant) : chaque plume éclairée en haut, son bord bas
        sombre qui la détache de la suivante."""
        for (x, y) in sorted(centres, key=lambda p: -p[1]):
            P = [(x - rx * math.cos(math.pi * i / 10), y - ry * .35 + ry * math.sin(math.pi * i / 10)) for i in range(11)]
            P = [(x + rx, y - ry * 1.2), (x - rx, y - ry * 1.2)] + P
            f = lum or (lambda u, v: .5)
            D.poly(P, self.peint(nom, plus(f, sphere(x - rx * .3, y - ry * .5, rx * 1.3, ry * 1.2, -.25, .35)),
                                 lo=lo, hi=hi, trame=trame))
            D.trait([(x - rx * .85, y + ry * .25), (x, y + ry * .62), (x + rx * .85, y + ry * .25)], .35,
                    self.c(nom, lo + bord))

    def pli(self, D, pts, nom, k_sombre=1, k_clair=None, e=.45):
        """Un pli de tissu : un creux sombre et, juste au-dessus à gauche, son
        arête éclairée."""
        n = self.N[nom]
        D.trait(pts, e, self.c(nom, k_sombre))
        D.trait([(x - .45, y - .3) for x, y in pts], e * .8, self.c(nom, n - 2 if k_clair is None else k_clair))


def ruban(pts):
    return fuseau(pts, False)


class DessinPx(Dessin):
    """Un Dessin où l'on écrit EN PIXELS du rendu (0..L) au lieu des unités
    48 x 60 : pratique pour les persos du gabarit 64 x 80, dont les pivots sont
    en pixels. Les fonctions de lumière reçoivent elles aussi des pixels (une
    Atelier à S = 1 : la trame tombe pile sur la grille)."""

    def __init__(self, materiaux, L=64):
        super().__init__(materiaux)
        self.k = L / 48.0

    def _w(self, mat):
        if not callable(mat): return mat
        k = self.k
        return lambda u, v: mat(u * k, v * k)

    def poly(self, pts, mat, res=None):
        super().poly([(x / self.k, y / self.k) for x, y in pts], self._w(mat), res)

    def rect(self, x0, y0, x1, y1, mat, res=None):
        super().rect(x0 / self.k, y0 / self.k, x1 / self.k, y1 / self.k, self._w(mat), res)

    def ellipse(self, cx, cy, rx, ry, mat, res=None):
        super().ellipse(cx / self.k, cy / self.k, rx / self.k, ry / self.k, self._w(mat), res)

    def trait(self, pts, e, mat, res=None):
        super().trait([(x / self.k, y / self.k) for x, y in pts], e / self.k, self._w(mat), res)


def completer_par_calque(pieces, devant, d, F, paires, ok=lambda n: True):
    """Le dessous caché de chaque pièce : là où, au repos, une pièce posée
    devant la couvre, on peint ce que son calque a dessous (rendu seul)."""
    for calque, piece, *regle in paires:
        B.peindre_dessous(pieces, devant, d, F.seul([calque]), ((calque, piece) + tuple(regle),), ok)


# ---------------------------------------------------------------------------
# LA FABRIQUE D'UNE FICHE : formes(pose) -> Dessin ; les parties (dossiers,
# de l'arrière vers l'avant) ; la taille de base.
# ---------------------------------------------------------------------------
class Fiche:
    def __init__(self, formes, parties, base=(64, 80)):
        self.formes, self.parties, self.base = formes, parties, base
        self._d = {}

    def rendu(self, pose='normale'):
        return rendre(self.formes(pose), self.parties, L=self.base[0], H=self.base[1])

    def sans(self, cacher, pose='normale'):
        D = self.formes(pose)
        D.formes = [f for f in D.formes if f[4][1] not in cacher]
        for L_ in D.retouches:
            D.retouches[L_] = [r for r in D.retouches[L_] if r[3][1] not in cacher]
        return rendre(D, [p for p in self.parties if p not in cacher], L=self.base[0], H=self.base[1])

    def seul(self, garder, pose='normale'):
        """Le dessin des seules parties `garder` (pour peindre ce qu'une
        partie cache d'une autre, sans rien devant)."""
        return self.sans([p for p in self.parties if p not in garder], pose)

    def charger(self, mod, visages=None):
        if 'd' not in self._d:
            class _M: pass
            m = _M(); m.rendu = self.rendu
            d, vis = B.charger(m, 'normale', visages or {})
            self._d.update(d=d, vis=vis)
        return self._d['d'], self._d['vis']

    def contours(self, MAT):
        d = self.rendu('normale')
        outs = {m['out'].lower() for m in MAT.values() if m.get('separe', True)}
        return {l for l, h in d['pal'].items() if h.lower() in outs}


def dessous(pieces, devant, d, sans, paires, devant_ok):
    """hd_bestiaire.peindre_dessous, en acceptant n'importe quel rendu `sans`."""
    B.peindre_dessous(pieces, devant, d, sans, paires, devant_ok)


# ---------------------------------------------------------------------------
# REPARTIR DE L'ANCIEN DESSIN (Yuki, Jingle : « c'est plus le même ») : on
# garde chaque pixel de l'ancien dessin (silhouette, visage, détails), et on
# le REPEINT : son ton d'origine (qui porte les muscles, les plis, les rayures)
# est mêlé à un vrai volume tiré de la forme de son calque (lumière en haut à
# gauche, dégradé sans boules), puis posé sur une rampe plus riche. Chaque
# famille de couleur (fourrure, doudoune, métal…) a sa règle ; les couleurs
# qu'on ne veut pas toucher (œil, gueule, balafres) sont gardées telles quelles.
# ---------------------------------------------------------------------------
def _flou(mask, W, H, r):
    """Le masque flouté (boîte de rayon r), deux passes : 0 dehors, 1 au cœur."""
    a = [[1.0 if (x, y) in mask else 0.0 for x in range(W)] for y in range(H)]
    for _ in range(2):
        b = [[0.0] * W for _ in range(H)]
        for y in range(H):
            s = 0.0; row = a[y]
            acc = [0.0]
            for x in range(W): acc.append(acc[-1] + row[x])
            for x in range(W):
                x0, x1 = max(0, x - r), min(W, x + r + 1)
                b[y][x] = (acc[x1] - acc[x0]) / (2 * r + 1)
        c = [[0.0] * W for _ in range(H)]
        for x in range(W):
            acc = [0.0]
            for y in range(H): acc.append(acc[-1] + b[y][x])
            for y in range(H):
                y0, y1 = max(0, y - r), min(H, y + r + 1)
                c[y][x] = (acc[y1] - acc[y0]) / (2 * r + 1)
        a = c
    return a


def volume(mask, W, H, r=3, force=1.0):
    """Pour chaque pixel du masque : la lumière (0..1) de sa forme, comme un
    coussin bombé éclairé d'en haut à gauche."""
    f = _flou(mask, W, H, r)
    out = {}
    for (x, y) in mask:
        gx = (f[y][min(W - 1, x + 1)] - f[y][max(0, x - 1)]) / 2
        gy = (f[min(H - 1, y + 1)][x] - f[max(0, y - 1)][x]) / 2
        # la normale sort de la forme (contre le gradient) ; éclairée si elle
        # regarde vers la lumière
        d = -(gx * L2[0] + gy * L2[1]) * 4.0 * force
        out[(x, y)] = clamp(.5 + d)
    return out


class Repeinte:
    """familles : {nom: [hex sombre .. clair]} ; lettres : {nom: 'lettres'} ;
    sens : {ancienne lettre: (famille, niveau 0..1)} ; gardees : lettres
    reprises telles quelles ; regle(fam, x, y, niveau, vol, calque) -> lumière."""

    def __init__(self, d, familles, lettres, sens, gardees, regle, r=3):
        self.src = d
        W, H = len(d['rows'][0]), len(d['rows'])
        pal = {}
        for f, hx in familles.items():
            assert len(lettres[f]) == len(hx), f
            for l, h in zip(lettres[f], hx): pal[l] = h
        for l in gardees:
            assert l not in pal, l
            pal[l] = d['pal'][l]
        assert len(pal) <= 62, len(pal)
        self.pal = pal
        calques = []
        for cq in d['calques']:
            px = {}
            for y, row in cq['lignes'].items():
                for x, ch in enumerate(row):
                    if ch != '.': px[(x, int(y))] = ch
            vol = volume(set(px), W, H, r)
            neuf = {}
            for (x, y), ch in px.items():
                if ch in gardees: neuf[(x, y)] = ch; continue
                fam, niv = sens[ch]
                I = regle(fam, x, y, niv, vol[(x, y)], cq['nom'])
                n = len(lettres[fam])
                k = max(0, min(n - 1, int(round(clamp(I) * (n - 1)))))
                neuf[(x, y)] = lettres[fam][k]
            lignes = {}
            for y in range(H):
                row = ''.join(neuf.get((x, y), '.') for x in range(W))
                if row.strip('.'): lignes[str(y)] = row
            calques.append({'nom': cq['nom'], 'lignes': lignes, 'px': neuf})
        rows = []
        for y in range(H):
            r_ = ['.'] * W
            for cq in calques:
                for (x, yy), ch in cq['px'].items():
                    if yy == y: r_[x] = ch
            rows.append(''.join(r_))
        for cq in calques: del cq['px']
        self.d = {'calques': calques, 'pal': pal, 'rows': rows}


# ---------------------------------------------------------------------------
# LE RENDU RICHE (paquet 4, 19/12) : pour les boss au design VALIDÉ dessinés
# en formes (hd_formes), on garde les mêmes formes, les mêmes matières et les
# mêmes visages, et on change seulement le MODELÉ : au lieu de trois bandes
# tirées de la boîte de chaque forme, chaque pixel mêle son ton d'origine au
# vrai volume de sa matière (lumière en haut à gauche), sur une rampe
# enrichie de tons intermédiaires (autant que la palette de 62 le permet).
# Les traits (contour, séparations, ton « deep ») et les tons posés à la main
# restent à leur place. Les métaux gagnent un reflet vif, les poils des mèches.
# ---------------------------------------------------------------------------
import copy as _copy
from hd_design import TONS as _TONS
import hd_formes as _HF

_NIV = {'hi': 1.0, 'base': .66, 'shade': .34}


def _hx(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def _mix(a, b, t):
    A_, B_ = _hx(a), _hx(b)
    return '#%02x%02x%02x' % tuple(round(u + (v - u) * t) for u, v in zip(A_, B_))


def _rampe(cle):
    """La rampe riche d'une matière (hi, base, shade, deep) : 8 tons, les
    ombres qui glissent vers le bleu-violet, les lumières vers le jaune."""
    hi, base, shade, deep = cle
    froid = lambda h, k: _mix(h, '#2a1850', k)
    chaud = lambda h, k: _mix(h, '#fff4c8', k)
    return [froid(deep, .1), froid(_mix(deep, shade, .5), .12), froid(shade, .08), _mix(shade, base, .5), base,
            _mix(base, hi, .45), chaud(_mix(base, hi, .8), .06), chaud(hi, .1)]


class Riche:
    """cfg d'une fiche : metal / poil / doux = noms de matières ; tete =
    calques dont on garde mieux le ton d'origine (le visage) ; budget = tons
    ajoutés au plus (la palette finale reste sous 62)."""

    def __init__(self, V, budget=0, metal=(), poil=(), tete=('Tête', 'Tete'), poids=.5, poids_tete=.7, r=None,
                 details=None, contraste=1.35, ombre=.04, plafond=56, doux=(), ombre_mat=None):
        self.V, self.budget = V, budget
        self.metal, self.poil, self.tete = set(metal), set(poil), set(tete)
        self.poids, self.poids_tete, self.r = poids, poids_tete, r
        self.rampes = None
        self.details = details
        self.contraste, self.ombre, self.plafond, self.garde = contraste, ombre, plafond, None
        self.doux, self.ombre_mat = doux, ombre_mat or {}
        self._formes = V.formes
        self._rendre = V.rendre

    # les rampes à enrichir : par aire, tant que le budget le permet
    def choisir(self, D, G):
        if self.rampes is not None: return
        aire = {}
        for row in G:
            for c in row:
                if c and c[1] in _NIV:
                    m = D.mat[c[0]]
                    cle = (m['hi'].lower(), m['base'].lower(), m['shade'].lower(), m['deep'].lower())
                    aire[cle] = aire.get(cle, 0) + 1
        reste = self.budget
        self.rampes = {}
        for cle, n in sorted(aire.items(), key=lambda kv: -kv[1]):
            if n < 25: break
            if reste >= 3: self.rampes[cle] = 3; reste -= 3
            elif reste >= 1: self.rampes[cle] = 1; reste -= 1

    def rendre(self, D, parties, L=64, H=80, contour='jingle'):
        G = D.rendre(L, H, contour=contour, interdites=L // 16)
        self.choisir(D, G)
        # les pixels posés à la main (visages, coutures, reflets) : gardés tels quels
        main = {(x_, y_) for (x_, y_, *_r) in D.retouches.get(L, [])}
        calques, carte = D.calques(G, parties)
        r = self.r or max(2, L // 24)
        # le volume : par matière (son groupe) et par calque
        masques = {}
        for y in range(H):
            for x in range(L):
                c = G[y][x]
                if not c: continue
                g = D.mat[c[0]].get('groupe', c[0]) if c[0] in D.mat else c[0]
                masques.setdefault((g, carte[y][x]), set()).add((x, y))
        vol = {}
        for k, m in masques.items():
            if len(m) >= 6: vol.update(volume(m, L, H, r))
        nomsq = {chr(65 + i): q['nom'] for i, q in enumerate(calques)}
        couleur = [[None] * L for _ in range(H)]
        rang = {}
        for y in range(H):
            for x in range(L):
                c = G[y][x]
                if not c: continue
                nom, ton = c
                if nom == 'encre' or nom not in D.mat: m = None
                else: m = D.mat[nom]
                if m is not None and ton == 'deep' and all(
                        0 <= x + dx < L and 0 <= y + dy < H and G[y + dy][x + dx] and G[y + dy][x + dx][0] == nom
                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    ton = 'shade_'          # un « deep » de modelé (pas un trait) : repeint
                if (x, y) in main and m is not None and ton == 'shade_': ton = 'deep'
                if m is None or (ton not in _NIV and ton != 'shade_') or (x, y) in main:
                    h = (m[ton] if m else '#000000').lower()
                    cle_r = (list(D.mat).index(nom) if m else 0, _TONS.index(ton) * 4 if ton in _TONS else 0)
                else:
                    cle = (m['hi'].lower(), m['base'].lower(), m['shade'].lower(), m['deep'].lower())
                    n_aj = self.rampes.get(cle, 0)
                    v = vol.get((x, y), .5)
                    w = self.poids_tete if nomsq.get(carte[y][x]) in self.tete else self.poids
                    niv = _NIV.get(ton, .08)
                    I = w * niv + (1 - w) * v
                    # plus d'ombre, jamais moins : le contraste est poussé, et un
                    # ton d'ombre d'origine ne s'éclaircit pas
                    I = (I - .5) * self.contraste + .5 - self.ombre - self.ombre_mat.get(nom, 0)
                    if niv <= .34: I = min(I, niv + .06)
                    if v > .78 and nom not in self.doux: I += .1      # le bord éclairé
                    if nom in self.metal:
                        if v > .72: I += .25
                        if v < .32: I -= .12
                    if nom in self.poil:
                        if (x + (y // 3)) % 3 == 0: I -= .12
                    tons = _rampe(cle)
                    k = int(round(clamp(I) * (len(tons) - 1)))
                    if nom in self.doux: k = min(k, len(tons) - 3)     # rampe douce : pas de tache blanche
                    h = tons[k]
                    cle_r = (list(D.mat).index(nom), 1 + k)
                couleur[y][x] = h
                rang[h] = min(rang.get(h, cle_r), cle_r)
        # la palette : on fusionne les teintes trop proches pour rester sous le
        # plafond (calculé une fois, au premier rendu : le dessin de repos)
        if self.garde is None:
            n_px = {}
            for row in couleur:
                for h in row:
                    if h: n_px[h] = n_px.get(h, 0) + 1
            garde = dict(n_px)
            while len(garde) > self.plafond:
                hs = list(garde)
                best = None
                for i, a_ in enumerate(hs):
                    A_ = _hx(a_)
                    for b_ in hs[i + 1:]:
                        d_ = sum((p - q) ** 2 for p, q in zip(A_, _hx(b_)))
                        if best is None or d_ < best[0]: best = (d_, a_, b_)
                _, a_, b_ = best
                pet, gros = (a_, b_) if garde[a_] < garde[b_] else (b_, a_)
                garde[gros] += garde.pop(pet)
            self.garde = set(garde)
        proche = {}
        for y in range(H):
            for x in range(L):
                h = couleur[y][x]
                if not h or h in self.garde: continue
                if h not in proche:
                    A_ = _hx(h)
                    proche[h] = min(self.garde, key=lambda g: sum((p - q) ** 2 for p, q in zip(A_, _hx(g))))
                couleur[y][x] = proche[h]
        rang = {h: r_ for h, r_ in rang.items() if h in self.garde}
        for h, g in proche.items(): rang.setdefault(g, (99, 0))
        lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
        ordre = sorted(rang, key=lambda k: rang[k])
        assert len(ordre) <= len(lettres), len(ordre)
        let = {k: lettres[i] for i, k in enumerate(ordre)}
        rows = [''.join(let[couleur[y][x]] if couleur[y][x] else '.' for x in range(L)) for y in range(H)]
        return {'rows': rows, 'pal': {let[k]: k for k in ordre}, 'calques': calques, 'carte': carte}

    def brancher(self):
        """Branche le rendu riche (et les détails) dans la fiche d'origine V :
        son dessin, ses visages, son dessous caché suivent."""
        V, moi = self.V, self
        _rendre_sans_orig = getattr(V, 'rendre_sans', None)
        V.rendre = lambda D, parties, L=64, H=80, contour='jingle': moi.rendre(D, parties, L, H, contour)
        if _rendre_sans_orig is not None:
            def rendre_sans(D, parties, cacher=()):
                if cacher:
                    D.formes = [f for f in D.formes if f[4][0] not in cacher]
                    for L_ in D.retouches:
                        D.retouches[L_] = [r_ for r_ in D.retouches[L_] if r_[3][0] not in cacher]
                return moi.rendre(D, [p for p in parties if p not in cacher])
            V.rendre_sans = rendre_sans
        if self.details:
            V.formes = lambda nom='normale': moi.details(moi._formes(nom), nom)
        if hasattr(V, '_D'): V._D.clear()
        return V


def copie_de(nom):
    """Une COPIE à part du module hd_anim_<nom> (la fiche d'origine reste
    intacte dans le même programme : la planche montre l'avant et l'après)."""
    import importlib.util, os, sys as _sys
    ici = os.path.dirname(os.path.abspath(__file__))
    spec = importlib.util.spec_from_file_location('hd_anim_%s__riche' % nom, os.path.join(ici, 'hd_anim_%s.py' % nom))
    m = importlib.util.module_from_spec(spec)
    _sys.modules[spec.name] = m
    spec.loader.exec_module(m)
    return m


def reprendre(moi, V, cle):
    """La fiche `moi` reprend tout de la copie V branchée sur le rendu riche :
    pièces, pivots, animations, dessous caché ; seuls la clé et le dessin
    changent."""
    for n in dir(V):
        if n.startswith('__') or n in ('MOI',): continue
        setattr(moi, n, getattr(V, n))
    moi.CLE = cle
    moi.SORTIE = cle.split(':')[0] + '-hd-anim.donnees.js'
    d = V._charger()
    moi.VISAGES = d['visages']
    moi.dessin = V.dessin
    moi.CONTOURS = B.contours(V, 'normale')
    assert len(d['dessin']['pal']) <= 62, len(d['dessin']['pal'])


# ---- les gestes de détail du paquet 4 (dessinés dans les formes d'origine) ----
def effacer_motifs(D, L, x0, y0, x1, y1, dossier=None):
    """Retire les pixels posés à la main dans une boîte (l'ancien visage), pour
    en dessiner un nouveau."""
    D.retouches[L] = [r for r in D.retouches.get(L, [])
                      if not (x0 <= r[0] <= x1 and y0 <= r[1] <= y1 and (dossier is None or r[3][1] == dossier))]


def trait_px(D, L, pts, e, mat, sur=None):
    """Un trait (unités, épaisseur e) posé EN PIXELS à la main : le modelé ne
    le touche pas (une couture, un sillon, un fil de lumière restent nets)."""
    s = L / 48.0
    r = max(.5, e * s / 2)
    out = set()
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        ax, ay, bx, by = ax * s, ay * s, bx * s, by * s
        for y in range(int(min(ay, by) - r) - 1, int(max(ay, by) + r) + 2):
            for x in range(int(min(ax, bx) - r) - 1, int(max(ax, bx) + r) + 2):
                cx, cy = x + .5, y + .5
                dx, dy = bx - ax, by - ay
                l2 = dx * dx + dy * dy or 1e-9
                u = max(0, min(1, ((cx - ax) * dx + (cy - ay) * dy) / l2))
                if (cx - ax - u * dx) ** 2 + (cy - ay - u * dy) ** 2 <= r * r: out.add((x, y))
    D.px(L, [(x, y, mat) for x, y in sorted(out)], sur)


def poly_px(D, L, pts, mat, sur=None):
    """Une petite forme posée en pixels à la main (reflet, bouton, rivet)."""
    s = L / 48.0
    P = [(x * s, y * s) for x, y in pts]
    xs = [p[0] for p in P]; ys = [p[1] for p in P]
    out = []
    for y in range(int(min(ys)), int(max(ys)) + 1):
        for x in range(int(min(xs)), int(max(xs)) + 1):
            cx, cy = x + .5, y + .5
            ded = False
            for i in range(len(P)):
                (x1, y1), (x2, y2) = P[i], P[(i + 1) % len(P)]
                if (y1 > cy) != (y2 > cy) and cx < x1 + (cy - y1) * (x2 - x1) / (y2 - y1): ded = not ded
            if ded: out.append((x, y, mat))
    D.px(L, out, sur)


def meche_pointe(D, L, b1, tip, b2, mat, e=.45, sur=None):
    """Un piquant / une mèche en triangle : un sillon sombre du milieu de la
    base vers la pointe, un fil clair le long du bord éclairé (celui d'en haut)."""
    mx, my = (b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2
    trait_px(D, L, [(mx, my), (mx + (tip[0] - mx) * .78, my + (tip[1] - my) * .78)], e, mat + ':deep', sur)
    haut = b1 if b1[1] < b2[1] else b2
    trait_px(D, L, [(haut[0] + (mx - haut[0]) * .35, haut[1] + (my - haut[1]) * .35),
                    (haut[0] + (tip[0] - haut[0]) * .7, haut[1] + (tip[1] - haut[1]) * .7)], e * .8, mat + ':hi', sur)


def couture(D, L, pts, mat, pas=2):
    """Une couture en points (pixels du gabarit L) le long d'une ligne en unités."""
    s = L / 48.0
    out = []
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(bx - ax, by - ay) * s))
        for i in range(n):
            if i % pas: continue
            u = i / n
            out.append((int((ax + (bx - ax) * u) * s), int((ay + (by - ay) * u) * s), mat))
    D.px(L, out)
