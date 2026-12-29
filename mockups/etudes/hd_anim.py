# -*- coding: utf-8 -*-
# LE MOTEUR DES ANIMATIONS HD — le squelette et les images dessinées.
# Chaque perso a sa fiche : hd_anim_<perso>.py (découpage, poses clés, main
# du disque…). Lancer : py mockups/etudes/hd_anim.py <perso|tous> [--png dossier]
#
# Demandé le 29/09/2026 : avant d'enchaîner les chara-designs, voir comment le
# 64x80 rend EN JEU une fois animé. Ses choix : Naruto seul, un faux match
# dans un mockup, les deux techniques côte à côte (pièces articulées ET images
# dessinées), un premier jet de toutes les animations.
#
# Point de départ : SON dessin validé (hd_valides/naruto-64x80-jingle.json),
# qu'il a peint sans trop regarder les calques. On le découpe ici en pièces
# (tête, pans du bandeau, torse, bras en deux, jambes en trois), chacune avec
# son pivot. Au repos, les pièces recomposent EXACTEMENT son dessin.
#
# Ce fichier sort mockups/naruto-hd-anim.donnees.js :
#   - les pièces (pour la technique « pièces articulées », posées en direct
#     par mockups/naruto-hd-anim.js, 60 fois par seconde) ;
#   - les images de la technique « images dessinées », posées ici une fois
#     pour toutes puis retouchées au pixel.
import io, os, sys, json, math, importlib, unicodedata

ICI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(ICI))
L, H = 64, 80
# La boîte de sortie déborde du dessin : un bras tendu, un plongeon, un pan
# du bandeau qui vole sortent du 64x80. Le coin (0,0) du dessin y tombe en
# (OX, OY) ; le sol (bas du dessin) en OY + 80.
BL, BH, OX, OY = 128, 104, 24, 16


def gabarit(base=(64, 80)):
    """La taille de base du dessin. 64x80 pour tous ; un grand (Kyubi, le
    lion, le hibou) peut être DESSINÉ plus grand (BASE = (96, 120) dans sa
    fiche) : plus de pixels, chacun de la même taille à l'écran. La boîte de
    sortie et ses marges grandissent d'autant."""
    global L, H, BL, BH, OX, OY
    L, H = base
    f = L / 64
    BL, BH, OX, OY = round(128 * f), round(104 * f), round(24 * f), round(16 * f)


# Le perso en cours : sa fiche (module hd_anim_<nom>), choisie par utiliser().
P = None
RIGS = {}


def utiliser(nom, caler=True):
    global P, RIGS
    sys.path.insert(0, ICI)
    P = importlib.import_module('hd_anim_' + nom)
    RIGS = {}
    gabarit(getattr(P, 'BASE', (64, 80)))
    if caler and getattr(P, 'AU_SOL', None) and not getattr(P, '_au_sol_fait', False):
        caler_au_sol()
        P._au_sol_fait = True
    return P


def caler_au_sol():
    """Couché par terre (a_terre, la fin du plongeon), le perso repose SUR le
    sol : les poses communes supposaient le bassin de Leon, à 32 px du sol ;
    un perso petit (Isaac) s'enfonçait, un grand flottait. On mesure l'image
    de chaque pose couchée et on la recale pour que son pixel le plus bas
    touche la ligne du sol (dessin compris : l'ombre et le disque suivent)."""
    pieces = rig()[0]
    for nom, quelles in P.AU_SOL:
        anim = P.ANIMS[nom]
        cles = anim['cles']
        lever = quelles == 'pas_dessous'        # seulement remonter ce qui s'enfonce
        if quelles in ('toutes', 'pas_dessous'):
            # les images dessinées tombent aussi ENTRE deux poses clés : on y
            # pose une clé de plus (la pose interpolée), recalée elle aussi
            for t, _ in instants_b(anim):
                if all(abs(t - t0) > 1e-6 for t0, _ in cles):
                    q = pose_a(anim, t)
                    q['decal'] = {k: list(v) for k, v in q['decal'].items()}
                    cles.append((t, q))
            cles.sort(key=lambda c: c[0])
        for i in (range(len(cles)) if quelles in ('toutes', 'pas_dessous') else quelles):
            q = cles[i][1]
            # la boîte de sortie rogne ce qui la dépasse : on recommence
            # jusqu'à ce que le bas mesuré soit le vrai bas
            for _ in range(8):
                img = poser(pieces, en_radians(q))
                bas = max(y for y, r in enumerate(img) if r.strip('.'))
                if bas == OY + H - 1 or (lever and bas < OY + H - 1): break
                q['y'] = q.get('y', 0) + (OY + H - 1 - bas)


def sans_accent(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')


def charger():
    """SON dessin validé, corrections comprises (hd_valides.py), calque par calque."""
    import hd_valides
    # un perso pas encore validé (Leon en cours de design) donne son dessin lui-même
    d = P.dessin() if hasattr(P, 'dessin') else hd_valides.charger()[P.CLE]
    cq = {}
    for c in d['calques']:
        g = {}
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': g[(x, int(y))] = ch
        cq[sans_accent(c['nom'])] = g   # « Tête » -> « Tete », « Écharpe » -> « Echarpe »
    return cq, d['pal'], d['rows']




def decouper():
    cq, pal, image = charger()
    pris = {}
    pieces = []
    for nom, parent, pivot, calques, regle in P.PIECES:
        px = {}
        for c in calques.split('+'):
            for (x, y), ch in cq[c].items():
                if regle(x, y) and (c, x, y) not in pris:
                    px[(x, y)] = ch; pris[(c, x, y)] = nom
        pieces.append({'nom': nom, 'parent': parent, 'pivot': pivot, 'px': px})
    # Rien d'oublié, rien en double.
    for c, g in cq.items():
        for (x, y) in g:
            assert (c, x, y) in pris, ('pixel sans pièce', c, x, y)
    # Des pixels que personne n'a dessinés parce qu'ils sont cachés au repos
    # (le dos de la cape de Jingle, derrière lui) : la fiche peut les ajouter.
    if hasattr(P, 'completer'):
        devant = {}
        for i, p in enumerate(pieces):
            for xy in p['px']: devant[xy] = i
        P.completer(pieces, devant)
    # Au repos, les pièces recomposent son image, pixel pour pixel.
    assert [''.join(r) for r in composer(pieces)] == image, 'le découpage ne redonne pas son dessin'
    return pieces, pal, image


def composer(pieces):
    img = [['.'] * L for _ in range(H)]
    for p in pieces:
        for (x, y), ch in p['px'].items(): img[y][x] = ch
    return img


# ---------------------------------------------------------------------------
# LE DESSOUS CACHÉ. Quand un bras pivote, il découvre le torse qu'il couvrait,
# et que personne n'a jamais dessiné. Chaque pièce s'étend donc, sur 3 pixels,
# DANS les zones que couvre au repos une pièce posée devant elle : l'image au
# repos ne change pas d'un pixel, mais les articulations n'ont plus de trou.
# ---------------------------------------------------------------------------


def remplir_caches(pieces, pas=3):
    ordre = {p['nom']: i for i, p in enumerate(pieces)}
    # qui couvre quoi au repos : pixel -> rang de la pièce la plus en avant
    devant = {}
    for i, p in enumerate(pieces):
        for xy in p['px']: devant[xy] = i
    for i, p in enumerate(pieces):
        px = p['px']
        cache = {}
        for _ in range(pas):
            neuf = {}
            for (x, y) in list(px) + list(cache):
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (x + dx, y + dy)
                    if q in px or q in cache or q in neuf: continue
                    if devant.get(q, -1) <= i: continue          # visible au repos : on n'y touche pas
                    # la fiche peut interdire qu'une pièce s'étende sous une autre
                    # qui n'a rien à voir (une cuisse sous une main qui pend)
                    if hasattr(P, 'cache_permis') and not P.cache_permis(p['nom'], pieces[devant[q]]['nom']): continue
                    # la couleur : celle d'un pixel plein de la pièce, un cran
                    # vers l'intérieur si le voisin direct est un trait
                    src = (x, y)
                    c = px.get(src) or cache.get(src)
                    ins = (x - dx, y - dy)
                    if c in P.CONTOURS and (px.get(ins) or cache.get(ins)) and (px.get(ins) or cache.get(ins)) not in P.CONTOURS:
                        c = px.get(ins) or cache.get(ins)
                    neuf[q] = c
            cache.update(neuf)
        p['cache'] = cache
        if p['nom'] in getattr(P, 'CAPES_VIDES', getattr(P, 'CAPES', CAPES)): remplir_cape(p, i, devant)
    return pieces


# LES CAPES (19/12/2026) : une cape est un tissu DERRIÈRE le perso, plein. Au
# repos on n'en voit que les bords (le corps et les jambes la couvrent) ; la
# pièce découpée n'avait donc que ces bords, et dès qu'une jambe bougeait on
# voyait le fond à travers. On la remplit partout où le corps la cache, entre
# ses bords, ligne par ligne et colonne par colonne, de la couleur de son bord
# le plus proche (un cran vers l'intérieur si ce bord est un trait).
CAPES = ('cape', 'manteau', 'manteau_bas', 'pans', 'pan')


def remplir_cape(p, i, devant):
    px, cache = p['px'], p['cache']
    tout = dict(px); tout.update(cache)
    plein = lambda c: c and c not in P.CONTOURS
    neuf = {}
    for axe in (0, 1):
        lignes = {}
        for (x, y) in tout:
            k, v = (y, x) if axe == 0 else (x, y)
            lignes.setdefault(k, []).append(v)
        for k, vs in lignes.items():
            vs.sort()
            for a, b in zip(vs, vs[1:]):
                if b - a < 2: continue
                for v in range(a + 1, b):
                    q = (v, k) if axe == 0 else (k, v)
                    if q in tout or q in neuf or devant.get(q, -1) <= i: continue
                    # la couleur : le bord le plus proche, pris un cran à l'intérieur
                    src = a if v - a <= b - v else b
                    pas = 1 if src == a else -1
                    c = None
                    for d in range(0, 4):
                        s = src - pas * d
                        qq = (s, k) if axe == 0 else (k, s)
                        if plein(tout.get(qq)): c = tout[qq]; break
                    if c is None:
                        for d in range(1, 4):
                            s = src + pas * d
                            qq = (s, k) if axe == 0 else (k, s)
                            if plein(tout.get(qq)): c = tout[qq]; break
                    if c is None: c = tout[(src, k) if axe == 0 else (k, src)]
                    neuf[q] = c
    cache.update(neuf)


# ---------------------------------------------------------------------------
# LE RENDU SUR LA GRILLE. Une pièce tournée est rééchantillonnée pixel par
# pixel, au plus proche, dans une version agrandie 4x (Scale2x deux fois) :
# c'est le principe de RotSprite, qui garde des traits propres là où une
# rotation brute laisse des marches doubles. Le résultat reste du pixel art,
# aligné sur la grille du 64x80 — aucun sous-pixel.
# Le même algorithme tourne dans mockups/persos-hd-anim.js.
# ---------------------------------------------------------------------------
def scale2x(g, w, h):
    o = [['.'] * (2 * w) for _ in range(2 * h)]
    for y in range(h):
        for x in range(w):
            P = g[y][x]
            A = g[y - 1][x] if y > 0 else P
            B = g[y][x + 1] if x < w - 1 else P
            C = g[y][x - 1] if x > 0 else P
            D = g[y + 1][x] if y < h - 1 else P
            e1 = e2 = e3 = e4 = P
            if C == A and C != D and A != B: e1 = A
            if A == B and A != C and B != D: e2 = B
            if D == C and D != B and C != A: e3 = C
            if B == D and B != A and D != C: e4 = D
            o[2 * y][2 * x], o[2 * y][2 * x + 1], o[2 * y + 1][2 * x], o[2 * y + 1][2 * x + 1] = e1, e2, e3, e4
    return o


def preparer(p):
    tout = dict(p['cache']); tout.update(p['px'])
    xs = [x for x, _ in tout]; ys = [y for _, y in tout]
    x0, y0, x1, y1 = min(xs), min(ys), max(xs) + 1, max(ys) + 1
    w, h = x1 - x0, y1 - y0
    g = [['.'] * w for _ in range(h)]
    for (x, y), ch in tout.items(): g[y - y0][x - x0] = ch
    g4 = scale2x(scale2x(g, w, h), 2 * w, 2 * h)
    # Le cœur de chaque pixel (les 2x2 du milieu de son bloc 4x4) garde sa
    # couleur d'origine : Scale2x n'arrondit que les coins. Sans tourner, la
    # pièce retombe ainsi exactement sur son dessin.
    for y in range(h):
        for x in range(w):
            for dy in (1, 2):
                for dx in (1, 2): g4[4 * y + dy][4 * x + dx] = g[y][x]
    p['boite'] = (x0, y0, w, h)
    p['g'] = [''.join(r) for r in g]
    p['g4'] = [''.join(r) for r in g4]
    return p


def matrices(pieces, pose):
    """Transformation de chaque pièce : repos (pixels du dessin) -> boîte de sortie.
    Une matrice [a, b, c, d, e, f] : X = a x + c y + e ; Y = b x + d y + f."""
    def mul(m, n):
        a, b, c, d, e, f = m; A, B, C, D, E, F = n
        return [a * A + c * B, b * A + d * B, a * C + c * D, b * C + d * D, a * E + c * F + e, b * E + d * F + f]
    def autour(px, py, ang, sx=1, sy=1):
        co, si = math.cos(ang), math.sin(ang)
        # T(p) R S T(-p)
        return mul(mul([1, 0, 0, 1, px, py], [co * sx, si * sx, -si * sy, co * sy, 0, 0]), [1, 0, 0, 1, -px, -py])
    ang = pose.get('angles', {})
    rx, ry = P.RACINE[1]
    M = {}
    # la racine : décalage, bascule et écrasement autour du bassin (puis la
    # boîte de sortie, où le dessin commence en OX, OY)
    M['bassin'] = mul([1, 0, 0, 1, OX + pose.get('x', 0), OY + pose.get('y', 0)],
                      autour(rx, ry, pose.get('rot', 0), pose.get('sx', 1), pose.get('sy', 1)))
    parents = {p['nom']: p['parent'] for p in pieces}
    pivots = {p['nom']: p['pivot'] for p in pieces}
    decal = pose.get('decal', {})
    miroir = pose.get('miroir', ())
    def de(nom):
        if nom in M: return M[nom]
        par = de(parents[nom])
        px, py = pivots[nom]
        dx, dy = decal.get(nom, (0, 0))
        sx = -1 if nom in miroir else 1
        a = ang.get(nom, 0)
        # une cape ne pivote presque plus d'un bloc (sinon son haut se décolle
        # des épaules) : c'est la vague de poser() qui la fait voler
        if VAGUE is not None and nom in getattr(P, 'CAPES', CAPES): a *= .3
        if nom in P.REDRESSER:
            haut = math.atan2(par[1], par[0])            # la bascule de ce qui la porte
            if abs(haut + a) < math.radians(P.REDRESSER[nom]): a = -haut
        M[nom] = mul(mul(par, [1, 0, 0, 1, dx, dy]), autour(px, py, a, sx))
        return M[nom]
    for p in pieces: de(p['nom'])
    # Chaque pièce est recalée au pixel entier : son pivot ne se déplace, par
    # rapport au repos, que d'un nombre entier de pixels. Sans ça, une pièce
    # qui ne tourne pas « grouillerait » en glissant d'un demi-pixel.
    for p in pieces:
        m = M[p['nom']]; px, py = p['pivot']
        dX = m[0] * px + m[2] * py + m[4] - (px + OX)
        dY = m[1] * px + m[3] * py + m[5] - (py + OY)
        m[4] += math.floor(dX + .5) - dX; m[5] += math.floor(dY + .5) - dY
    return M


# LES CAPES ONDULENT (19/12) : en mouvement, chaque cape (les pièces de CAPES)
# se plie en vague le long de sa hauteur. Le haut reste attaché, le bas bouge
# le plus ; en course et en dash elle traîne en plus vers l'arrière (-x, les
# persos regardent à droite). image_b règle VAGUE pour chaque image ; le repos
# (VAGUE = None) reste identique au dessin.
VAGUE = None
def vague_de(nom, t):
    n = nom.lower()
    if n.startswith('attente') or n.startswith('idle'): amp, biais = .8, 0
    elif n.startswith('course') or n.startswith('run'): amp, biais = 2.2, 3.5
    elif n.startswith('dash'): amp, biais = 2.4, 6
    elif n.startswith('plongeon') or n.startswith('dive'): amp, biais = 2, 4
    else: amp, biais = 1.2, .5
    return (amp, 2 * math.pi * t, biais)
def decalage_vague(p, sy):
    amp, phase, biais = VAGUE
    x0, y0, w, h = p['boite']
    k = min(2, max(.7, h / 30))
    s = min(1, max(0, (sy - y0) / max(1, h)))
    return k * (amp * s ** 1.6 * math.sin(phase - 2 * math.pi * 1.1 * s) - biais * s * s)


# LES GROS DESSINS : le même calcul que poser(), pixel pour pixel, mais ligne par
# ligne avec numpy (un boss de 520 px passe de 5 s à une fraction de seconde par image).
def poser_vite(pieces, pose, sans=()):
    import numpy as np
    M = matrices(pieces, pose); capes = getattr(P, 'CAPES', CAPES)
    out = np.full((BH, BL), ord('.'), dtype=np.uint32)
    for p in pieces:
        if p['nom'] in sans: continue
        ondule = VAGUE is not None and p['nom'] in capes
        a, b, c, d, e, f = M[p['nom']]; det = a * d - b * c
        ia, ib, ic, idd = d / det, -b / det, -c / det, a / det
        x0, y0, w, h = p['boite']; coins = [(x0, y0), (x0 + w, y0), (x0, y0 + h), (x0 + w, y0 + h)]
        X = [a * x + c * y + e for x, y in coins]; Y = [b * x + d * y + f for x, y in coins]
        marge = int(math.ceil(2 * (VAGUE[0] + VAGUE[2]))) + 2 if ondule else 0
        v0, v1 = max(0, int(math.floor(min(Y))) - marge), min(BH, int(math.ceil(max(Y))) + 1 + marge)
        u0, u1 = max(0, int(math.floor(min(X))) - marge), min(BL, int(math.ceil(max(X))) + 1 + marge)
        if v1 <= v0 or u1 <= u0: continue
        if 'np' not in p: p['np'] = np.array([[ord(q) for q in r] for r in p['g4']], dtype=np.uint32)
        cx = (np.arange(u0, u1) + .5 - e)[None, :]; cy = (np.arange(v0, v1) + .5 - f)[:, None]
        sx, sy = ia * cx + ic * cy, ib * cx + idd * cy
        if ondule:
            amp, phase, biais = VAGUE; k = min(2, max(.7, h / 30)); s = np.clip((sy - y0) / max(1, h), 0, 1)
            sx = sx - k * (amp * s ** 1.6 * np.sin(phase - 2 * math.pi * 1.1 * s) - biais * s * s)
        gx, gy = np.floor((sx - x0) * 4).astype(np.int64), np.floor((sy - y0) * 4).astype(np.int64)
        ok = (gx >= 0) & (gx < 4 * w) & (gy >= 0) & (gy < 4 * h)
        ch = np.where(ok, p['np'][np.clip(gy, 0, 4 * h - 1), np.clip(gx, 0, 4 * w - 1)], ord('.'))
        z = out[v0:v1, u0:u1]; m = ch != ord('.'); z[m] = ch[m]
    return [''.join(map(chr, r)) for r in out.tolist()]


def poser(pieces, pose, sans=(), lent=False):
    """sans : des pièces à laisser de côté (celle qui flotte, dessinée à part en jeu)."""
    if L >= 200 and not lent: return poser_vite(pieces, pose, sans)
    M = matrices(pieces, pose)
    out = [['.'] * BL for _ in range(BH)]
    capes = getattr(P, 'CAPES', CAPES)
    for p in pieces:
        if p['nom'] in sans: continue
        ondule = VAGUE is not None and p['nom'] in capes
        a, b, c, d, e, f = M[p['nom']]
        det = a * d - b * c
        ia, ib, ic, idd = d / det, -b / det, -c / det, a / det
        x0, y0, w, h = p['boite']
        coins = [(x0, y0), (x0 + w, y0), (x0, y0 + h), (x0 + w, y0 + h)]
        X = [a * x + c * y + e for x, y in coins]; Y = [b * x + d * y + f for x, y in coins]
        marge = int(math.ceil(2 * (VAGUE[0] + VAGUE[2]))) + 2 if ondule else 0
        g4 = p['g4']
        for v in range(max(0, int(math.floor(min(Y))) - marge), min(BH, int(math.ceil(max(Y))) + 1 + marge)):
            for u in range(max(0, int(math.floor(min(X))) - marge), min(BL, int(math.ceil(max(X))) + 1 + marge)):
                cx, cy = u + .5 - e, v + .5 - f
                sx, sy = ia * cx + ic * cy, ib * cx + idd * cy
                if ondule: sx -= decalage_vague(p, sy)
                gx, gy = int(math.floor((sx - x0) * 4)), int(math.floor((sy - y0) * 4))
                if 0 <= gx < 4 * w and 0 <= gy < 4 * h:
                    ch = g4[gy][gx]
                    if ch != '.': out[v][u] = ch
    return [''.join(r) for r in out]


_NORMAL = {}     # le squelette de tête normale, gardé : le refaire coûte une minute aux gros boss
def rig(tete='normale'):
    if tete == 'normale' and P.__name__ in _NORMAL: return _NORMAL[P.__name__]
    pieces, pal, image = decouper()
    remplir_caches(pieces)
    if tete != 'normale':
        t = next(p for p in pieces if p['nom'] == P.VARIANTE_PIECE)
        for y, (x0, motif) in P.VISAGES[tete].items():
            for i, ch in enumerate(motif):
                if ch != ' ': t['px'][(x0 + i, y)] = ch
    for p in pieces: preparer(p)
    if tete == 'normale': _NORMAL[P.__name__] = (pieces, pal, image)
    return pieces, pal, image


# ---------------------------------------------------------------------------
# L'INTERPOLATION — la même qu'en JavaScript (persos-hd-anim.js).
# ---------------------------------------------------------------------------
def adoucir(k): return k * k * (3 - 2 * k)


def melanger(a, b, k):
    out = {}
    for champ, defaut in (('x', 0), ('y', 0), ('rot', 0), ('sx', 1), ('sy', 1)):
        va, vb = a.get(champ, defaut), b.get(champ, defaut)
        out[champ] = va + (vb - va) * k
    noms = set(a.get('angles', {})) | set(b.get('angles', {}))
    out['angles'] = {n: a.get('angles', {}).get(n, 0) + (b.get('angles', {}).get(n, 0) - a.get('angles', {}).get(n, 0)) * k for n in noms}
    noms = set(a.get('decal', {})) | set(b.get('decal', {}))
    out['decal'] = {}
    for n in noms:
        (ax, ay), (bx, by) = a.get('decal', {}).get(n, (0, 0)), b.get('decal', {}).get(n, (0, 0))
        out['decal'][n] = (ax + (bx - ax) * k, ay + (by - ay) * k)
    out['miroir'] = list((b if k >= .5 else a).get('miroir', ()))
    return out


def pose_a(anim, t):
    """La pose de l'animation au temps t (0..1)."""
    cles = anim['cles']
    boucle = anim['type'] in ('boucle', 'foulee')
    if boucle:
        t = t % 1
        suite = cles + [(1, cles[0][1])]
    else:
        t = min(1, max(0, t)); suite = cles
    for i in range(len(suite) - 1):
        (t0, a), (t1, b) = suite[i], suite[i + 1]
        if t0 <= t <= t1:
            k = (t - t0) / (t1 - t0) if t1 > t0 else 0
            # la foulée est déjà échantillonnée finement : interpolation droite
            return melanger(a, b, k if anim['type'] == 'foulee' else adoucir(k))
    return melanger(suite[-1][1], suite[-1][1], 0)


def tete_a(anim, t):
    v = 'normale'
    for t0, nom in anim.get('tete', []):
        if (t % 1 if anim['type'] in ('boucle', 'foulee') else t) >= t0: v = nom
    return v


def en_radians(pose):
    q = dict(pose)
    q['rot'] = math.radians(pose.get('rot', 0))
    q['angles'] = {k: math.radians(v) for k, v in pose.get('angles', {}).items()}
    return q


# ---------------------------------------------------------------------------
# Aperçus en PNG (sans bibliothèque) : une ligne par animation.
# ---------------------------------------------------------------------------
def png(chemin, lignes_rgb, W, H):
    import zlib, struct
    brut = b''.join(b'\x00' + bytes(c for px in ligne for c in px) for ligne in lignes_rgb)
    def bloc(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    with open(chemin, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + bloc(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 2, 0, 0, 0))
                + bloc(b'IDAT', zlib.compress(brut, 9)) + bloc(b'IEND', b''))


def planche(chemin, rangees, pal, k=3, fond=(58, 66, 58)):
    """rangees : liste de listes d'images (grilles BL x BH)."""
    n = max(len(r) for r in rangees)
    W, H_ = n * BL * k, len(rangees) * BH * k
    out = [[fond] * W for _ in range(H_)]
    rgb = {ch: tuple(int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) for ch, h in pal.items()}
    for j, rang in enumerate(rangees):
        for i, img in enumerate(rang):
            for y, r in enumerate(img):
                # le sol, en repère
                if y == OY + H:
                    for x in range(BL * k): out[(j * BH + y) * k][i * BL * k + x] = (40, 46, 40)
                for x, ch in enumerate(r):
                    if ch == '.': continue
                    for dy in range(k):
                        for dx in range(k): out[(j * BH + y) * k + dy][(i * BL + x) * k + dx] = rgb[ch]
    png(chemin, out, W, H_)


def rig_pour(tete):
    if tete not in RIGS: RIGS[tete] = rig(tete)[0]
    return RIGS[tete]


def instants_b(anim):
    """Les instants des images dessinées : (t de pose, t à partir duquel on la montre)."""
    im = anim['images']
    if isinstance(im, int): return [(i / im, i / im) for i in range(im)]
    return [(t, t) for t in im]


# ---------------------------------------------------------------------------
# LES IMAGES DESSINÉES : ce qu'un dessinateur ferait après avoir posé son
# pantin — nettoyer les pixels orphelins et les trous d'un pixel que laisse la
# rotation. (Les traînées et filets de vitesse blancs du premier jet ont été
# retirés à sa demande, le 29/09.)
# ---------------------------------------------------------------------------
def nettoyer(g):
    g = [list(r) for r in g]
    h, w = len(g), len(g[0])
    def at(x, y): return g[y][x] if 0 <= x < w and 0 <= y < h else '.'
    for y in range(h):
        for x in range(w):
            if g[y][x] == '.':
                v = [at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)]
                if '.' not in v:                       # trou d'un pixel : la couleur la plus présente autour
                    g[y][x] = max(sorted(set(v)), key=v.count)
            elif all(at(x + dx, y + dy) == '.' for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy):
                g[y][x] = '.'                          # pixel orphelin
    return [''.join(r) for r in g]


def point_monde(pieces, pose, nom, x, y):
    m = matrices(pieces, pose)[nom]
    return m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]




def image_b(nom, anim, t):
    global VAGUE
    pose = en_radians(pose_a(anim, t))
    pieces = rig_pour(tete_a(anim, t))
    VAGUE = vague_de(nom, t)
    try: return nettoyer(poser(pieces, pose, sans=(P.FLOTTANT,) if P.FLOTTANT else ()))
    finally: VAGUE = None


def main_b(nom, anim, t):
    """Où dessiner le disque tenu, dans la boîte de sortie."""
    pose = en_radians(pose_a(anim, t))
    piece, pt, dx = P.disque_dans(nom)
    x, y = point_monde(rig_pour(tete_a(anim, t)), pose, piece, *pt)
    return [round(x + dx, 1), round(y, 1)]


def flotte_b(nom, anim, t):
    """Où tombe le pivot de la pièce qui flotte (la cloche de Jingle) : le jeu
    la dessine à part, là, plus son retard et son flottement."""
    if not P.FLOTTANT: return None
    pose = en_radians(pose_a(anim, t))
    piece = next(q for q in rig_pour(tete_a(anim, t)) if q['nom'] == P.FLOTTANT)
    x, y = point_monde(rig_pour(tete_a(anim, t)), pose, P.FLOTTANT, *piece['pivot'])
    return [round(x, 1), round(y, 1)]


def rogner(g):
    ys = [y for y, r in enumerate(g) if r.strip('.')]
    xs = [x for r in g for x, ch in enumerate(r) if ch != '.']
    x0, x1, y0, y1 = min(xs), max(xs) + 1, min(ys), max(ys) + 1
    return {'x': x0, 'y': y0, 'l': [r[x0:x1] for r in g[y0:y1]]}


# LES GROS BOSS (plus de 200 px de large) : une image par processeur libre. Le
# squelette est préparé une seule fois et donné tel quel aux ouvriers.
def _ouvrier(nom, rigs, anims):
    # les poses arrivent déjà calées au sol : surtout ne pas refaire le squelette ici
    utiliser(nom, caler=False); RIGS.update(rigs); P.ANIMS.clear(); P.ANIMS.update(anims)


def _une_image(q):
    n, t = q; a = P.ANIMS[n]
    return dict(rogner(image_b(n, a, t)), main=main_b(n, a, t), flotte=flotte_b(n, a, t))


def toutes_images():
    liste = [(n, t) for n, a in P.ANIMS.items() for t, _ in instants_b(a)]
    if L < 200: R = [_une_image(q) for q in liste]
    else:
        from concurrent.futures import ProcessPoolExecutor
        for n, t in liste: rig_pour(tete_a(P.ANIMS[n], t))
        k = max(1, min(12, (os.cpu_count() or 2) - 4))
        with ProcessPoolExecutor(k, initializer=_ouvrier, initargs=(P.__name__[8:], RIGS, P.ANIMS)) as ex: R = list(ex.map(_une_image, liste))
    out = {n: [] for n in P.ANIMS}
    for (n, _), im in zip(liste, R): out[n].append(im)
    return out


def exporter():
    """mockups/<perso>-hd-anim.donnees.js : le squelette, les poses, les images."""
    pieces, pal, _ = rig()
    variantes = {}
    for v in ['normale'] + list(P.VISAGES):
        t = next(p for p in rig_pour(v) if p['nom'] == P.VARIANTE_PIECE)
        variantes[v] = {'boite': t['boite'], 'g': t['g']}
    donnees = {
        'boite': {'l': BL, 'h': BH, 'ox': OX, 'oy': OY},
        # un grand dessiné plus grand que 64x80 (absent : 64x80)
        **({'base': {'l': L, 'h': H}} if (L, H) != (64, 80) else {}),
        'racine': {'nom': P.RACINE[0], 'pivot': P.RACINE[1]},
        'redresser': P.REDRESSER,
        'variante': P.VARIANTE_PIECE,
        'flottant': P.FLOTTANT,
        'disque': {'defaut': P.disque_dans('attente'), 'dash': P.disque_dans('dash')},
        'fantome': getattr(P, 'FANTOME', None),
        'echelle': getattr(P, 'ECHELLE', 1),
        'pieces': [{'nom': p['nom'], 'parent': p['parent'], 'pivot': p['pivot'], 'boite': p['boite'], 'g': p['g']}
                   for p in pieces],
        'tetes': variantes,
        'pal': pal,
        'anims': {n: {'type': a['type'], 'duree': a.get('duree'), 'cles': a['cles'], 'tete': a.get('tete', []),
                      'images': [t for t, _ in instants_b(a)]}
                  for n, a in P.ANIMS.items()},
        'images': toutes_images(),
    }
    js = ('// FICHIER FABRIQUÉ par mockups/etudes/hd_anim.py (fiche hd_anim_' + P.__name__[8:] + '.py)\n'
          '// — ne pas retoucher à la main. Le perso HD découpé en pièces (d\'après SON\n'
          '// dessin validé), ses poses clés, et les images dessinées tirées de ces poses.\n'
          'export const ' + P.NOM_JS + ' = ' + json.dumps(donnees, ensure_ascii=False, separators=(',', ':')) + ';\n')
    # les données vivent dans le jeu (js/render/hd/donnees/<id du perso>.js)
    nom_fiche = P.__name__[8:]
    CK = {'gardien': 'fricadelle',
          # ch. 9 : la version validée prend le nom du perso
          'majin_remingo_b': 'majin_remingo', 'dr_marieggbouler_c': 'dr_marieggbouler', 'bomb_usoprat_b': 'bomb_usoprat',
          'dark_ganondara_h': 'dark_ganondara', 'kaibagrid_rocketmonster_d': 'kaibagrid_rocketmonster', 'rylo_zorgeta_d': 'rylo_zorgeta',
          # la refonte du 19/12 (ombres repeintes / version améliorée) remplace l'ancien dessin
          'leon_ombres_c': 'leon', 'lapin_ombres_b': 'lapin', 'dark_ganondara_h_ombres_c': 'dark_ganondara',
          'pac_mickelix_ombres_c': 'pac_mickelix', 'pac_mickelix_c': 'pac_mickelix_c', 'kaibagrid_rocketmonster_rc_b': 'kaibagrid_rocketmonster', 'monstre_exodia_div': 'monstre_exodia',
          }
    # le rework « C » (19/12) : hd_anim_<perso>_c.py remplace le dessin du perso
    base = nom_fiche[:-2] if nom_fiche.endswith('_c') and nom_fiche not in CK and os.path.exists(os.path.join(ICI, 'hd_anim_' + nom_fiche[:-2] + '.py')) else nom_fiche
    if nom_fiche.endswith('_rc'): base = nom_fiche[:-3]   # rework C d'un perso dont le nom finit déjà en _c / _b / _d
    ck = CK.get(nom_fiche, CK.get(base, base))
    # le jeu importe ce fichier sous un nom : si ce n'est pas NOM_JS, on l'ajoute
    import re as _re
    for f in ('js/render/hd/persos-hd.js', 'js/histoire/heros-hd.js'):
        try: src = io.open(os.path.join(REPO, f), encoding='utf-8').read()
        except OSError: continue
        for nom in _re.findall(r"import \{ (\w+)(?: as \w+)? \} from '[./]*(?:render/hd/)?donnees/" + ck + r"\.js'", src):
            if nom != P.NOM_JS and ('export const ' + nom + ' ') not in js: js += 'export const ' + nom + ' = ' + P.NOM_JS + ';\n'
    sortie = os.path.join(REPO, 'js', 'render', 'hd', 'donnees', ck + '.js')
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    io.open(sortie, 'w', encoding='utf-8', newline='\n').write(js)
    return sortie, len(js)


PERSOS = ['naruto', 'jingle', 'leon', 'gardien', 'mamie', 'yuki', 'isaac', 'cyberleek', 'chopper', 'yoshi', 'hollis', 'flowser', 'sora']

if __name__ == '__main__':
    args = sys.argv[1:]
    dossier = None
    if '--png' in args:
        i = args.index('--png'); dossier = args[i + 1]; del args[i:i + 2]
    noms = args
    if not noms or noms == ['tous']: noms = PERSOS
    for nom in noms:
        utiliser(nom)
        if dossier:
            _, pal, _ = rig()
            rangees = [[image_b(n, a, t) for t, _ in instants_b(a)] for n, a in P.ANIMS.items()]
            planche(os.path.join(dossier, 'anims-' + nom + '.png'), rangees, pal, k=2)
            print('aperçu :', os.path.join(dossier, 'anims-' + nom + '.png'))
            continue
        pieces, pal, image = rig()
        repos = poser(pieces, {})
        # Au repos, la pose recompose son dessin à l'identique.
        for y in range(H):
            assert repos[OY + y][OX:OX + L] == image[y], (nom, 'écart au repos, ligne', y)
        print(nom, ': repos identique au dessin,', len(pieces), 'pièces')
        print('  écrit : %s (%d caractères)' % exporter())
