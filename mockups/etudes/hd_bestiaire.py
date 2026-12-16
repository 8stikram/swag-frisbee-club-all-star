# -*- coding: utf-8 -*-
# LE BESTIAIRE HD DU MODE HISTOIRE (16/12/2026) — les outils communs aux
# créatures dessinées pour l'histoire : Mordicus (le ratel mutant), Ducoe Bue
# (le singe savant), Winston (le gorille qui danse), Bulldozer (le hamster) et
# le poulet-bot. Même chaîne que le lapin crétin :
#   hd_<créature>.py       le dessin en formes (hd_formes / hd_design) ;
#   hd_anim_<créature>.py  la fiche d'animation, lue par hd_anim.py, qui sort
#                          js/render/hd/donnees/<créature>.js.
# Ici : le dessin rendu « sans » certaines parties (ce qu'un bras ou une jambe
# cache, pour le peindre dessous), les visages de rechange, les lettres de
# contour, et l'aperçu PNG grossi du dessin fixe.
import os, sys
from hd_formes import rendre

ICI = os.path.dirname(os.path.abspath(__file__))
LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'


def rendre_sans(D, parties, cacher=()):
    """Le dessin D rendu sans les formes des calques `cacher` (les formes de
    dessous sont entières : on retrouve le vrai ventre derrière le bras)."""
    if cacher:
        D.formes = [f for f in D.formes if f[4][0] not in cacher]
        for L_ in D.retouches:
            D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in parties if p not in cacher])


class Repere:
    """Dessine dans D à travers une transformation f(p) -> p (k : son échelle,
    pour les épaisseurs) : une tête un peu plus grosse, un bras reposé…"""
    def __init__(self, D, f, k=1.0):
        self.D, self.f, self.k = D, f, k

    def poly(self, pts, m): self.D.poly([self.f(p) for p in pts], m)

    def trait(self, pts, e, m): self.D.trait([self.f(p) for p in pts], e * self.k, m)

    def rect(self, x0, y0, x1, y1, m): self.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], m)


def echelle(cx, cy, k, dx=0, dy=0):
    return lambda p: (cx + (p[0] - cx) * k + dx, cy + (p[1] - cy) * k + dy)


def _dist_seg(px, py, a, b):
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy or 1e-9)))
    return (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2


def plus_pres(segment, autre):
    """Règle de découpage : le pixel (centre) est plus près du segment
    `segment` que du segment `autre` (en pixels du 64x80) — l'avant-bras
    levé d'un bras plié, qu'une coupe en y ne séparerait pas."""
    return lambda x, y: _dist_seg(x + .5, y + .5, *segment) < _dist_seg(x + .5, y + .5, *autre)


def calques_de(d):
    """Le rendu (rows + carte) au format des dessins validés : un calque par partie."""
    calques = []
    for i, c in enumerate(d['calques']):
        lignes = {}
        for y, (r, k) in enumerate(zip(d['rows'], d['carte'])):
            ligne = ''.join(ch if kk == LETTRES[i] else '.' for ch, kk in zip(r, k))
            if ligne.strip('.'): lignes[str(y)] = ligne
        calques.append({'nom': c['nom'], 'dossier': '', 'lignes': lignes})
    return {'rows': d['rows'], 'pal': d['pal'], 'calques': calques}


def visage_de(base, autre, calque='Tête'):
    """La tête de `autre` (même pose, autre visage) en motif à poser sur la tête
    de base : {y: (x0, motif)}, ' ' = inchangé ; ses couleurs absentes de la
    palette prennent une lettre de plus."""
    pal = dict(base['pal'])
    lettre = {h.lower(): l for l, h in pal.items()}
    libres = [c for c in '9876543210zyxwvutsrqponmlkjihgfedcba' if c not in pal]
    i = [c['nom'] for c in autre['calques']].index(calque)
    let = LETTRES[i]
    motif = {}
    for y, (r, k) in enumerate(zip(autre['rows'], autre['carte'])):
        for x, (ch, kk) in enumerate(zip(r, k)):
            if kk != let: continue
            h = autre['pal'][ch].lower()
            if h not in lettre:
                lettre[h] = libres.pop(0); pal[lettre[h]] = h
            l = lettre[h]
            if base['rows'][y][x] != l: motif.setdefault(y, {})[x] = l
    vis = {}
    for y, xs in motif.items():
        x0, x1 = min(xs), max(xs)
        vis[y] = (x0, ''.join(xs.get(x, ' ') for x in range(x0, x1 + 1)))
    return pal, vis


def charger(mod, pose, visages=None):
    """Son dessin (calques) et ses visages de rechange {nom: pose du dessin}."""
    d = calques_de(mod.rendu(pose))
    vis = {}
    for nom, autre in (visages or {}).items():
        d['pal'], vis[nom] = visage_de(d, mod.rendu(autre))
    return d, vis


def contours(mod, pose):
    """Les lettres de trait : les tons « out » de ses matières séparées."""
    d = mod.rendu(pose)
    outs = {m['out'].lower() for m in mod.MAT.values() if m.get('separe', True)}
    return {l for l, h in d['pal'].items() if h.lower() in outs}


def peindre_dessous(pieces, devant, d, sans, paires, devant_ok):
    """Les pixels de chaque calque de `paires` [(calque, pièce)] que cache au
    repos une pièce `devant_ok(nom)`, repris du dessin rendu SANS elle (couleurs
    ramenées à sa palette) : un bras qui bouge découvre le vrai ventre."""
    lettre = {h.lower(): l for l, h in d['pal'].items()}
    rgb = lambda x: [int(x[i:i + 2], 16) for i in (1, 3, 5)]

    def proche(h):
        if h.lower() in lettre: return lettre[h.lower()]
        a = rgb(h)
        return min(d['pal'], key=lambda l: sum((u - v) ** 2 for u, v in zip(a, rgb(d['pal'][l]))))
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    noms = [c['nom'] for c in sans['calques']]
    for calque, piece, *regle in paires:        # (calque, pièce[, règle(x, y)])
        if calque not in noms: continue
        regle = regle[0] if regle else (lambda x, y: True)
        let = LETTRES[noms.index(calque)]
        px = pieces[rang[piece]]['px']
        for y, (r, k) in enumerate(zip(sans['rows'], sans['carte'])):
            for x, (ch, kk) in enumerate(zip(r, k)):
                if kk != let or (x, y) in px or not regle(x, y): continue
                q = devant.get((x, y))
                if q is not None and q > rang[piece] and devant_ok(pieces[q]['nom']):
                    px[(x, y)] = proche(sans['pal'][ch])


# ---------------------------------------------------------------------------
# L'aperçu du dessin fixe, grossi : py hd_bestiaire.py <créature> <dossier>
# ---------------------------------------------------------------------------
def apercu(mod, chemin, k=8, fond=(58, 66, 58)):
    import hd_anim
    images = [mod.rendu(n) for n in mod.POSES]
    W, H = 64 * k * len(images), 80 * k
    out = [[fond] * W for _ in range(H)]
    for i, d in enumerate(images):
        rgb = {ch: tuple(int(h[j:j + 2], 16) for j in (1, 3, 5)) for ch, h in d['pal'].items()}
        for y, r in enumerate(d['rows']):
            for x, ch in enumerate(r):
                if ch == '.': continue
                for dy in range(k):
                    o = out[y * k + dy]
                    for dx in range(k): o[(i * 64 + x) * k + dx] = rgb[ch]
    hd_anim.png(chemin, out, W, H)


def zoom(nom, dossier, anims=None, k=4):
    """Quelques animations, grossies (k = 4) : py hd_bestiaire.py zoom <créature> <dossier> [anims…]"""
    import hd_anim
    hd_anim.utiliser(nom)
    P = hd_anim.P
    _, pal, _ = hd_anim.rig()
    noms = anims or list(P.ANIMS)
    rangees = [[hd_anim.image_b(n, P.ANIMS[n], t) for t, _ in hd_anim.instants_b(P.ANIMS[n])] for n in noms]
    # chaque image recadrée autour du perso (la boîte de sortie est très large)
    x0, x1 = 8, 104
    n = max(len(r) for r in rangees)
    W, H = n * (x1 - x0) * k, len(rangees) * hd_anim.BH * k
    fond, sol = (58, 66, 58), (40, 46, 40)
    out = [[fond] * W for _ in range(H)]
    rgb = {ch: tuple(int(h[j:j + 2], 16) for j in (1, 3, 5)) for ch, h in pal.items()}
    for j, rang in enumerate(rangees):
        for i, img in enumerate(rang):
            for y, r in enumerate(img):
                for x in range(x0, x1):
                    ch = r[x]
                    c = sol if ch == '.' and y == hd_anim.OY + 80 else (rgb[ch] if ch != '.' else None)
                    if c is None: continue
                    for dy in range(k):
                        o = out[(j * hd_anim.BH + y) * k + dy]
                        for dx in range(k): o[(i * (x1 - x0) + x - x0) * k + dx] = c
    c = os.path.join(dossier, 'zoom-' + nom + '-' + '-'.join(noms)[:60] + '.png')
    hd_anim.png(c, out, W, H)
    return c


if __name__ == '__main__':
    import importlib
    sys.path.insert(0, ICI)
    if sys.argv[1] == 'zoom':
        print('aperçu :', zoom(sys.argv[2], sys.argv[3], sys.argv[4:] or None))
        sys.exit()
    nom, dossier = sys.argv[1], sys.argv[2]
    m = importlib.import_module('hd_' + nom)
    c = os.path.join(dossier, 'dessin-' + nom + '.png')
    apercu(m, c)
    print('aperçu :', c)
