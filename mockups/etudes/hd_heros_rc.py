# -*- coding: utf-8 -*-
# LE HÉROS DU MODE HISTOIRE, PIÈCES EN VERSION C (19/12/2026).
#
# Les pièces de hd_heros.py (pas touché), mêmes ids, mêmes calques, mêmes
# emplacements, mêmes pixels de détail : on n'y RAJOUTE que des tons. La rampe
# d'un emplacement passe de 5 à 8 tons :
#   a b c d e (inchangés : reflet, base, ombre, creux, trait)
#   â : l'éclat (plus clair que le reflet : le brillant des cheveux, du métal)
#   á : la base claire (entre le reflet et la base : le côté éclairé)
#   à : la demi-ombre (entre la base et l'ombre : le passage vers l'ombre)
# et pour l'emplacement 2 : ê é è (même chose sur f g h i j).
#
# Où vont les nouveaux tons (un passage automatique, pièce par pièce) :
#   - le DÉGRADÉ DE VOLUME : sur chaque grande zone d'une couleur, la base du
#     côté de la lumière (en haut à gauche) passe en base claire, celle du côté
#     opposé en demi-ombre ; les bords des grandes ombres aussi : l'ombre
#     arrive en dégradé, plus en marche d'escalier ;
#   - les PLIS : chaque pli (un trait d'ombre fin) gagne sa demi-ombre du côté
#     creux et sa base claire du côté qui remonte vers la lumière ;
#   - les MÈCHES : entre deux sillons, chaque mèche devient un petit cylindre
#     (côté éclairé, cœur, côté sombre) ; le reflet du haut du crâne gagne son
#     éclat ; le métal des armures et des armes aussi ;
#   - les petites zones (moins de 14 pixels), les masques, les lunettes et le
#     visage ne sont JAMAIS recalculés (règle de hd_ombres_outils.py).
#
# La sortie pour le jeu : mockups/etudes/pieces-heros-rc.js (même format que
# js/histoire/donnees/pieces-heros.js), à brancher AVEC heros-hd-rc.js (le
# calcul des tons étendu : sans lui, les nouveaux tons seraient des trous).
#
# Lancer : py hd_heros_rc.py            -> écrit pieces-heros-rc.js à côté
#          py hd_heros_rc.py --png x.png -> une planche des ensembles
import io, os, sys, json, importlib.util

ICI = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('hd_heros__rc', os.path.join(ICI, 'hd_heros.py'))
B = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(B)

S1, S2 = 'abcde', 'fghij'
X1, X2 = 'âáà', 'êéè'            # éclat, base claire, demi-ombre
EMPL = {S1: X1, S2: X2}
# le rang « ancien » d'un ton (pour le découpage : 4 = le trait)
RANG = {'â': 0, 'á': 1, 'à': 2, 'ê': 0, 'é': 1, 'è': 2}


def tons8(base_hex, peau=False):
    if est_dore(base_hex): return tons8_metal(base_hex)
    """Les 5 tons de hd_heros.tons(), puis l'éclat, la base claire, la
    demi-ombre (le jeu fait le même calcul : heros-hd-rc.js, tons8)."""
    t = B.tons(base_hex, peau)
    h, s, l = B._hsl(base_hex)
    return t + [B._hex(h - 6, s * .82, l + (1 - l) * .56),
                B._hex(h - 2, s * .97, l + (1 - l) * .14),
                B._hex(h + 2, min(1, s * 1.02), l * .89)]


def couleur8(t8, lettre):
    """La couleur d'une lettre d'emplacement dans la rampe de 8."""
    for s, x in ((S1, X1), (S2, X2)):
        if lettre in s: return t8[s.index(lettre)]
        if lettre in x: return t8[5 + x.index(lettre)]
    return None


# ---------------------------------------------------------------------------
# LE PASSAGE C
# ---------------------------------------------------------------------------
PAS_TOUCHE = ('masque', 'lunettes')          # des visages et des verres : jamais recalculés
BRILLANT = ('cheveux', 'pilosite', 'armure', 'arme')
V4 = ((1, 0), (-1, 0), (0, 1), (0, -1))


def _zones(px, lettres):
    """Les zones d'un emplacement (4-connexes) dans un calque."""
    reste = {q for q, t in px.items() if t in lettres}
    zones = []
    while reste:
        q = reste.pop(); z = {q}; pile = [q]
        while pile:
            x, y = pile.pop()
            for dx, dy in V4:
                n = (x + dx, y + dy)
                if n in reste: reste.discard(n); z.add(n); pile.append(n)
        zones.append(z)
    return zones


def _fin(px, q, c, clairs=None):
    """Un trait d'ombre FIN (pli, sillon, point de texture) : à garder."""
    x, y = q
    t = px.get
    return (t((x - 1, y)) != c and t((x + 1, y)) != c) or (t((x, y - 1)) != c and t((x, y + 1)) != c)


def _niveau(L, s, brillant):
    a, b, c, d, e = s
    eclat, clair, demi = EMPL[s]
    if brillant and L > .84: return eclat
    if L > .7: return a
    if L > .54: return clair
    if L > .36: return b
    if L > .19: return demi
    if L > -.12: return c
    return d


def _spans(occupe):
    """Pour chaque pixel, sa rangée et sa colonne continues dans `occupe`."""
    rang, col = {}, {}
    for (x, y) in occupe:
        if (x - 1, y) not in occupe:
            x1 = x
            while (x1 + 1, y) in occupe: x1 += 1
            for k in range(x, x1 + 1): rang[(k, y)] = (x, x1)
        if (x, y - 1) not in occupe:
            y1 = y
            while (x, y1 + 1) in occupe: y1 += 1
            for k in range(y, y1 + 1): col[(x, k)] = (y, y1)
    return rang, col


def _passer(px, cat, s, calque):
    """Le dégradé de volume d'une pièce de vêtement (ou d'armure) : chaque
    rangée est un cylindre éclairé à gauche, chaque colonne s'assombrit vers
    le bas ; les plis, coutures, points de texture, creux et traits restent."""
    a, b, c, d, e = s
    eclat, clair, demi = EMPL[s]
    brillant = cat in BRILLANT
    t = px.get
    occupe = set(px) | set(B.base().get(calque, {}))
    rang, col = _spans(occupe)
    neuf = {}
    for z in _zones(px, s):
        if len(z) < 14: continue
        ys = [q[1] for q in z]
        y0, y1 = min(ys), max(ys)
        for q in z:
            x, y = q
            tq = t(q)
            if tq in (d, e): continue
            v4 = ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
            if tq == c and all(t(n) not in (c, d, e) for n in v4):
                neuf[q] = demi                                          # un point de texture : adouci
                continue
            if tq == c and _fin(px, q, c): continue
            if tq == a and any(t(n) == c and _fin(px, n, c) for n in v4):
                continue                                                # le reflet qui borde un pli
            if any(n not in px for n in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                continue                                                # le bord de la pièce
            x0, x1 = rang[q]; w = x1 - x0
            u = (x - x0) / w if w >= 3 else .45
            k0, k1 = col[q]; hh = k1 - k0
            v = (y - k0) / hh if hh >= 4 else .5
            vg = (y - y0) / max(1, y1 - y0)
            L = .98 - 1.45 * abs(u - .3) - .26 * vg - (.2 if v > .85 else 0) + (.1 if v < .1 else 0)
            n = _niveau(L, s, brillant)
            if n != tq: neuf[q] = n
    px.update(neuf); neuf.clear()
    # les ombres PORTÉES : le bras proche sur le flanc, le menton sur le col,
    # le bas du haut sur la ceinture (un ton plus bas, en dégradé sur 2 pixels)
    bras = B.base().get('Bras', {}); tete = B.base().get('Tete', {})
    plus_bas = {eclat: a, a: clair, clair: b, b: demi, demi: c}
    for q, tq in list(px.items()):
        if tq not in plus_bas: continue
        x, y = q
        porte = False
        if calque == 'Torse':
            porte = (((x - 1, y) in bras or (x - 2, y) in bras) and x < 31) or (x, y - 1) in tete or (x, y - 2) in tete
        elif calque == 'Jambes':
            porte = cat != 'haut' and y <= 48
        if porte: neuf[q] = plus_bas[tq]
    px.update(neuf); neuf.clear()
    # les plis en relief : la demi-ombre au creux de chaque pli
    for q, tq in list(px.items()):
        if tq != c or not _fin(px, q, c): continue
        x, y = q
        mi = (b, clair)
        if t((x - 1, y)) in mi + (a, demi) and t((x + 1, y)) in mi: neuf[(x + 1, y)] = demi
        elif t((x, y - 1)) in mi + (a, demi) and t((x, y + 1)) in mi: neuf[(x, y + 1)] = demi
    px.update(neuf)
    return len(neuf)


# ---- les cheveux : de vraies mèches -----------------------------------------
SENS = {}                    # id de coiffure -> son sens (« bas », « arriere », « boucles »)
_coiffure0 = B.coiffure


def _coiffure(id, nom, couleur, tete=(), dos=(), sens='bas', *a, **k):
    SENS[id] = sens
    return _coiffure0(id, nom, couleur, tete, dos, sens, *a, **k)


B.coiffure = _coiffure
# la couronne d'où partent les mèches, selon le sens de la coiffure
COURONNE = {'bas': (30.5, 5.0), 'arriere': (37.0, 7.0)}


def _meches_c(px, sens, calque):
    """Repeint l'intérieur d'une chevelure en MÈCHES : chacune part de la
    couronne, éclairée sur un bord, sombre sur l'autre, un sillon entre deux ;
    l'anneau de reflet côté lumière avec son éclat ; le tout en dégradé (clair
    en haut à gauche, sombre vers la nuque). Le pourtour, les traits, les
    creux et le duvet des côtés rasés ne bougent pas."""
    import math
    s = S1
    a, b, c, d, e = s
    eclat, clair, demi = EMPL[s]
    masque = {q for q, tq in px.items() if tq in s}
    if len(masque) < 14: return 0
    cx, cy = COURONNE.get(sens, COURONNE['bas'])
    neuf = {}
    for q in masque:
        x, y = q
        tq = px[q]
        if tq in (d, e): continue
        if any(n not in masque for n in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))): continue
        if tq == c and sum(px.get(n) == d for n in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))) >= 2: continue
        dx, dy = x - cx, y - cy
        r = math.hypot(dx, dy)
        th = math.atan2(dy, dx)
        Lg = .56 - .028 * (x - 30) - .03 * (y - 12)
        if calque == 'Dos': Lg -= .14
        # l'anneau de reflet, côté lumière
        if abs(r - 7.5) < 1.3 and x < 35 and y < 16: Lg += .28
        f = (th * 15 / (2 * math.pi) + .06 * r) % 1
        if f > .84: n = d if Lg < .2 else c                              # le sillon
        else:
            if f < .3: Lg += .17                                         # le bord éclairé de la mèche
            elif f > .62: Lg -= .15                                      # son bord sombre
            n = _niveau(Lg, s, True)
        if n != tq: neuf[q] = n
    px.update(neuf)
    return len(neuf)


# ===========================================================================
# LES REDESSINS À LA MAIN (19/12, deuxième passe) : les pièces les plus
# portées sont REPEINTES (même empreinte, mêmes ids, mêmes emplacements) : le
# volume en cylindre net sur 8 tons, puis, posés à la main, les plis, les
# coutures, les ourlets, les côtes, les poches, les lacets, les mèches.
# ===========================================================================
import math
REDESSINS = {}


def redessin(cat, *ids):
    def deco(fn):
        for i in ids: REDESSINS[(cat, i)] = fn
        return fn
    return deco


def _zone(px, s=S1):
    return {q for q, t in px.items() if t in s or t in EMPL[s]}


def habiller(px, calque, s=S1, spec=False, cyl=.3, force=1.45, pente=.3, decal=0.0, garder=()):
    """Repeint l'intérieur de l'emplacement `s` : chaque rangée est un
    cylindre éclairé à gauche, plus sombre vers le bas ; le pourtour (trait,
    creux) reste. `garder` : des lettres à ne pas repeindre."""
    a, b, c, d, e = s
    z = _zone(px, s)
    occupe = set(px) | set(B.base().get(calque, {}))
    rang, col = _spans(occupe)
    if not z: return z
    y0, y1 = min(q[1] for q in z), max(q[1] for q in z)
    neuf = {}
    for q in z:
        x, y = q
        if px[q] in garder: continue
        if px[q] in (d, e) and any(n not in px for n in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))): continue
        x0, x1 = rang[q]; w = x1 - x0
        u = (x - x0) / w if w >= 3 else .45
        k0, k1 = col[q]; hh = k1 - k0
        v = (y - k0) / hh if hh >= 4 else .5
        vg = (y - y0) / max(1, y1 - y0)
        L = .98 + decal - force * abs(u - cyl) - pente * vg - (.22 if v > .88 else 0) + (.12 if v < .1 else 0)
        neuf[q] = _niveau(L, s, spec)
    px.update(neuf)
    return z


def plus_sombre(t, s=S1, n=1):
    r = [EMPL[s][0], s[0], EMPL[s][1], s[1], EMPL[s][2], s[2], s[3], s[4]]
    return r[min(7, r.index(t) + n)] if t in r else t


def plus_clair(t, s=S1, n=1):
    r = [EMPL[s][0], s[0], EMPL[s][1], s[1], EMPL[s][2], s[2], s[3], s[4]]
    return r[max(0, r.index(t) - n)] if t in r else t


def pli(px, z, pts, s=S1, fort=False):
    """Un pli : le creux (ombre, ou creux si `fort`), le relief éclairé au-dessus
    à gauche, la demi-ombre dessous à droite."""
    a, b, c, d, e = s
    ch = B.chemin(pts)
    for (x, y) in ch:
        if (x, y) in z: px[(x, y)] = d if fort else c
    for (x, y) in ch:
        for q, f in (((x, y - 1), plus_clair), ((x - 1, y), plus_clair), ((x, y + 1), plus_sombre), ((x + 1, y), plus_sombre)):
            if q in z and q not in ch and px[q] not in (c, d, e): px[q] = f(px[q], s)


def couture(px, z, pts, s=S1, pas=2):
    for i, q in enumerate(B.chemin(pts)):
        if q in z and i % pas == 0: px[q] = plus_sombre(px[q], s, 2)


def ourlet(px, z, y, s=S1, x0=0, x1=64):
    """L'ourlet : la rangée en creux, la rangée au-dessus en relief."""
    for x in range(x0, x1 + 1):
        if (x, y) in z: px[(x, y)] = s[2] if px[(x, y)] not in (s[3], s[4]) else px[(x, y)]
        if (x, y - 1) in z and px[(x, y - 1)] not in (s[3], s[4]): px[(x, y - 1)] = plus_clair(px[(x, y - 1)], s, 2)


def cotes_v(px, z, y0, y1, s=S1, x0=0, x1=64):
    """Des côtes verticales (bord-côte d'un poignet, d'une ceinture)."""
    for (x, y) in list(z):
        if y0 <= y <= y1 and x0 <= x <= x1 and px[(x, y)] not in (s[3], s[4]):
            px[(x, y)] = plus_sombre(px[(x, y)], s, 2) if x % 2 else plus_clair(px[(x, y)], s, 1)


def ombres_portees(px, calque, cat, s=S1, force=1):
    bras = B.base().get('Bras', {}); tete = B.base().get('Tete', {})
    for q, t in list(px.items()):
        if t not in s[:3] + EMPL[s]: continue
        x, y = q
        n = 0
        if calque == 'Torse':
            if ((x - 1, y) in bras or (x - 2, y) in bras) and x < 31: n = 1
            if (x, y - 1) in tete: n = 2
            elif (x, y - 2) in tete: n = 1
        elif calque == 'Jambes' and cat == 'bas':
            n = 2 if y <= 47 else 1 if y <= 49 else 0
        if n: px[q] = plus_sombre(t, s, n * force)


def bouton(px, q, clair='o', sombre='q'):
    x, y = q
    px[(x, y)] = clair; px[(x + 1, y)] = sombre; px[(x, y + 1)] = sombre


# ---- LES HAUTS --------------------------------------------------------------
PLIS_TORSE = [[(23, 36), (26, 40)], [(24, 38), (28, 42)], [(39, 35), (37, 39)], [(27, 44), (31, 45)], [(34, 44), (38, 43)]]
PLIS_MANCHES = [[(15, 34), (19, 35)], [(16, 41), (20, 42)], [(42, 34), (46, 35)], [(42, 41), (46, 42)]]


def _haut_commun(p, cat, plis_torse=PLIS_TORSE, plis_manches=PLIS_MANCHES, ourlet_y=46, spec=False):
    T, Br = p.calques['Torse'], p.calques['Bras']
    zt = habiller(T, 'Torse', spec=spec)
    zb = habiller(Br, 'Bras', cyl=.28, force=1.6, spec=spec)
    ombres_portees(T, 'Torse', cat)
    for pts in plis_torse: pli(T, zt, pts)
    for pts in plis_manches:
        if all(q in zb for q in B.chemin(pts)[:1]): pli(Br, zb, pts)
    if ourlet_y: ourlet(T, zt, ourlet_y)
    couture(T, zt, [(22, 33), (22, 46)], pas=2)                 # la couture de côté
    return T, Br, zt, zb


def _secondaire_sans_bruit(p):
    for px in p.calques.values():
        for q, t in list(px.items()):
            x, y = q
            if t == 'h' and all(px.get(n) in ('f', 'g', 'ê', 'é') for n in ((x - 1, y), (x + 1, y))): px[q] = 'è'


@redessin('haut', 'tshirt', 'raye', 'maillot')
def _tshirt(p, id):
    T, Br, zt, zb = _haut_commun(p, 'haut')
    # l'ourlet des manches : la rangée en relief juste au-dessus du liseré
    for (x, y) in list(zb):
        if (x, y + 1) in Br and Br[(x, y + 1)] in 'fghijêéè' and Br[(x, y)] in S1 + X1: Br[(x, y)] = plus_sombre(Br[(x, y)], S1, 1)


@redessin('haut', 'sweat')
def _sweat(p, id):
    T, Br, zt, zb = _haut_commun(p, 'haut', ourlet_y=0)
    # la poche kangourou : le bord en relief, le creux dessous, les ouvertures
    pli(T, zt, [(25, 40), (38, 40)], fort=True)
    pli(T, zt, [(25, 41), (24, 45)]); pli(T, zt, [(38, 41), (39, 45)])
    # le bord-côte du bas et des poignets
    cotes_v(T, zt, 45, 48)
    ys = [q[1] for q in zb]
    if ys: cotes_v(Br, zb, max(ys) - 2, max(ys))


@redessin('haut', 'debardeur')
def _debardeur(p, id):
    T, Br, zt, zb = _haut_commun(p, 'haut', plis_torse=PLIS_TORSE[3:], ourlet_y=46)
    # le côtelé fin du débardeur : une côte sur trois, en demi-ombre
    for (x, y) in list(zt):
        if x % 3 == 0 and 34 <= y <= 45 and T[(x, y)] in (S1[1], X1[1], S1[0]): T[(x, y)] = X1[2]


@redessin('haut', 'polo', 'chemise')
def _polo(p, id):
    T, Br, zt, zb = _haut_commun(p, 'haut')
    couture(T, zt, [(31, 33), (31, 40)], pas=1)                 # la patte de boutonnage
    for y in (35, 38):
        if (32, y) in zt: T[(32, y)] = 'â'


@redessin('haut', 'pull')
def _pull(p, id):
    """Le pull TORSADÉ : trois torsades verticales (des chevrons en relief),
    des côtes au bas et aux poignets."""
    T, Br, zt, zb = _haut_commun(p, 'haut', plis_torse=[], ourlet_y=0, spec=True)
    for cx in (26, 31, 36):
        for (x, y) in list(zt):
            if not (32 <= y <= 44): continue
            dx = x - cx
            if abs(dx) > 2: continue
            k = (y - abs(dx)) % 4
            t = T[(x, y)]
            if t in (S1[3], S1[4]): continue
            if k == 0: T[(x, y)] = plus_clair(t, S1, 2)
            elif k == 2: T[(x, y)] = plus_sombre(t, S1, 2)
        for y in range(32, 45):                                  # les sillons entre torsades
            for x in (cx - 3, cx + 3):
                if (x, y) in zt and T[(x, y)] not in (S1[3], S1[4]): T[(x, y)] = plus_sombre(T[(x, y)], S1, 2)
    cotes_v(T, zt, 45, 48)
    for (x, y) in list(zb):
        if (x + y) % 2 == 0 and Br[(x, y)] not in (S1[3], S1[4]): Br[(x, y)] = plus_clair(Br[(x, y)], S1, 1)


@redessin('veste', 'costume', 'blouson', 'perfecto', 'teddy', 'survetement', 'veste')
def _costume(p, id):
    T, Br = p.calques['Torse'], p.calques['Bras']
    zt = habiller(T, 'Torse', cyl=.26, force=1.6)
    zb = habiller(Br, 'Bras', cyl=.28, force=1.7)
    ombres_portees(T, 'Torse', 'veste')
    # les revers en relief, le creux sous chaque revers, les poches à rabat
    for pts in ([(23, 37), (26, 41)], [(40, 36), (38, 40)], [(24, 44), (28, 44)], [(35, 44), (39, 44)]):
        pli(T, zt, pts)
    for pts in ([(16, 38), (20, 39)], [(16, 44), (19, 45)], [(42, 38), (46, 39)], [(42, 44), (46, 45)]):
        pli(Br, zb, pts)                                          # les plis du coude et du poignet


# ---- LES BAS ----------------------------------------------------------------
JAMBES_X = ((23, 31), (33, 41))


def _bas_commun(p, plis=True, genoux=57, chevilles=67):
    J = p.calques['Jambes']
    z = habiller(J, 'Jambes', cyl=.32, force=1.5, pente=.18)
    ombres_portees(J, 'Jambes', 'bas')
    if plis:
        for x0, x1 in JAMBES_X:
            m = (x0 + x1) // 2
            pli(J, z, [(m - 2, genoux), (m + 1, genoux + 1)])     # le genou
            pli(J, z, [(m - 1, genoux - 2), (m + 2, genoux - 1)])
            pli(J, z, [(x0 + 1, chevilles), (x1 - 2, chevilles + 1)])   # l'accordéon de la cheville
            pli(J, z, [(x0 + 2, chevilles - 2), (x1 - 3, chevilles - 1)])
            pli(J, z, [(x0 + 1, 51), (m, 54)])                    # le pli de l'aine
    habiller(J, 'Jambes', s=S2, force=1.2)
    return J, z


@redessin('bas', 'jean', 'baggy', 'cargo', 'treillis')
def _jean(p, id):
    J, z = _bas_commun(p)
    # le sergé : une diagonale claire sur quatre, une sombre décalée
    for (x, y) in list(z):
        t = J[(x, y)]
        if t in (S1[3], S1[4], S1[2]): continue
        if (x + y) % 4 == 0 and t in (S1[1], X1[2]): J[(x, y)] = plus_clair(t, S1, 1)
    for x0, x1 in JAMBES_X:                                       # les poches avant
        pli(J, z, [(x0 + 1, 48), (x0 + 4, 51)])


@redessin('bas', 'jogging', 'techpant')
def _jogging(p, id):
    J, z = _bas_commun(p, chevilles=65)
    cotes_v(J, z, 67, 69)                                         # les chevilles resserrées


@redessin('bas', 'costume')
def _pantalon(p, id):
    J, z = _bas_commun(p, plis=False)
    # le pli de repassage, net, du haut en bas de chaque jambe
    for x0, x1 in JAMBES_X:
        m = (x0 + x1) // 2 - 1
        for y in range(49, 69):
            if (m, y) in z and J[(m, y)] not in (S1[3], S1[4]): J[(m, y)] = 'á' if y < 60 else 'a'
            if (m + 1, y) in z and J[(m + 1, y)] not in (S1[3], S1[4]): J[(m + 1, y)] = plus_sombre(J[(m + 1, y)], S1, 1)
        pli(J, z, [(x0 + 2, 67), (x1 - 2, 68)])                   # la cassure sur la chaussure


# ---- LES BASKETS ------------------------------------------------------------
@redessin('chaussures', 'baskets', 'montantes')
def _baskets(p, id):
    P_ = p.calques['Pieds']
    z = habiller(P_, 'Pieds', cyl=.25, force=1.2, pente=.5, spec=True)
    habiller(P_, 'Pieds', s=S2, force=1.0)
    # les lacets : des croisillons clairs sur la languette, les œillets sombres
    for x0 in (24, 35):
        for i, (dx, dy) in enumerate(((1, 72), (3, 72), (2, 73), (1, 74), (3, 74))):
            q = (x0 + dx, dy)
            if q in P_ and P_[q] in S1 + X1: P_[q] = 'â' if i in (2,) else 'a'
        for q in ((x0, 73), (x0 + 4, 73)):
            if q in P_ and P_[q] in S1 + X1: P_[q] = 'd'
    # le reflet sur le bout
    for q in ((27, 75), (28, 75), (38, 75)):
        if q in P_ and P_[q] in S1 + X1: P_[q] = 'â'


# ---- LES COIFFURES ----------------------------------------------------------
MECHES_ID = {'plaque': ((44.0, 10.0), 13),
             'rebelle': ((33.0, 6.0), 10), 'banane': ((40.0, 8.0), 11)}


def meches_main(px, calque, couronne, n):
    """Des MÈCHES en grappes : chacune part de la couronne, s'élargit, se
    termine en pointe ; un bord éclairé, un cœur, un bord sombre, un sillon
    franc ; l'anneau brillant côté lumière avec son éclat."""
    s = S1
    a, b, c, d, e = s
    z = _zone(px)
    if len(z) < 14: return
    cx, cy = couronne
    for q in z:
        x, y = q
        if px[q] in (d, e) and any(nq not in z for nq in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))): continue
        if px[q] == c and sum(px.get(nq) == d for nq in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))) >= 2: continue
        r = math.hypot(x - cx, y - cy)
        th = math.atan2(y - cy, x - cx)
        f = (th * n / (2 * math.pi) + .045 * r) % 1
        L = .62 - .03 * (x - 30) - .035 * (y - 11)
        if calque == 'Dos': L -= .16
        if abs(r - 7.0) < 1.6 and x < 36 and y < 15: L += .34 * (1 - abs(r - 7.0) / 1.6)
        if f > .8: px[q] = d if L < .32 else c; continue
        if f < .28: L += .2
        elif f > .58: L -= .2
        px[q] = _niveau(L, s, True)


def boucles_main(px, calque, r=2.4):
    """Des BOUCLES serrées : des petites spirales en quinconce, chacune
    éclairée en haut à gauche, sombre en bas à droite, un creux autour."""
    s = S1
    a, b, c, d, e = s
    z = _zone(px)
    for q in z:
        x, y = q
        if px[q] in (d, e) and any(nq not in z for nq in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))): continue
        rang = round(y / (r * 1.6))
        cyy = rang * r * 1.6
        cxx = round((x - (rang % 2) * r) / (r * 2)) * r * 2 + (rang % 2) * r
        dx, dy = x - cxx, y - cyy
        dist = math.hypot(dx, dy)
        L = .55 - .025 * (x - 30) - .03 * (y - 11) + (.12 if calque == 'Tete' else -.1)
        if dist > r * .95: px[q] = d if L < .4 else c; continue
        L += -.22 * (dx + dy) / r
        if dx + dy < -1.2 and L > .55: L += .15
        px[q] = _niveau(L, s, True)


for _id, (_cour, _n) in MECHES_ID.items():
    redessin('cheveux', _id)(lambda p, id, c=_cour, n=_n: [meches_main(px, cq, c, n) for cq, px in p.calques.items()])
@redessin('cheveux', 'raie')
def _raie(p, id):
    """La RAIE sur le côté, courte et propre : la raie franche à gauche du
    crâne, le dessus peigné vers l'avant en longues mèches nettes, le côté
    peigné vers le bas, l'anneau brillant au-dessus."""
    s = S1
    a, b, c, d, e = s
    for cq, px in p.calques.items():
        z = _zone(px)
        if len(z) < 14: continue
        xr = 27
        for q in z:
            x, y = q
            if px[q] in (d, e) and any(nq not in z for nq in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))): continue
            L = .6 - .028 * (x - 30) - .04 * (y - 10)
            if x >= xr:      # le dessus, vers l'avant : des bandes presque horizontales
                f = ((y - 4) - .22 * (x - xr)) / 2.6
                if 5 <= y <= 9 and 28 <= x <= 36: L += .3
            else:            # le côté, vers le bas
                f = (x + .35 * y) / 2.6
            f %= 1
            if f > .86: px[q] = c if L > .3 else d; continue
            if f < .3: L += .14
            elif f > .62: L -= .14
            px[q] = _niveau(L, s, True)
        for y in range(3, 11):                                    # la raie
            if (xr, y) in z and (xr - 1, y) in z and (xr + 1, y) in z: px[(xr, y)] = d


@redessin('cheveux', 'court')
def _court(p, id):
    """La coupe TRÈS COURTE (la photo du joueur) : côtés et nuque ras (un
    duvet sombre), le dessus un peu plus long en petites mèches, une petite
    frange courte balayée sur le côté au-dessus du front, sans gel (mat :
    pas d'éclat, juste un reflet doux)."""
    s = S1
    a, b, c, d, e = s
    for cq, px in p.calques.items():
        z = _zone(px)
        if len(z) < 14: continue
        for q in z:
            x, y = q
            if px[q] in (d, e) and any(nq not in z for nq in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))): continue
            L = .5 - .025 * (x - 30) - .035 * (y - 9)
            if x <= 25 and y >= 12:                               # les côtés, la nuque : ras
                px[q] = c if (x + y) % 2 else X1[2]
                if (x + 2 * y) % 5 == 0: px[q] = d
                continue
            if y >= 11 and x >= 27:                               # la frange, balayée vers l'avant
                f = ((x - 1.3 * y) / 2.4) % 1
            else:                                                 # le dessus, en petites touffes
                f = ((x * .7 + y * 1.4) / 2.3) % 1
            if 5 <= y <= 8 and x <= 34: L += .2                   # le reflet doux, mat
            if f > .82: px[q] = c if L > .3 else d; continue
            if f < .3: L += .14
            elif f > .6: L -= .14
            px[q] = _niveau(L, s, False)


redessin('cheveux', 'afro', 'afro_court', 'boucles', 'macarons')(
    lambda p, id: [boucles_main(px, cq) for cq, px in p.calques.items()])


# ---- LES ARMURES DORÉES (le Majordome) --------------------------------------
@redessin('armure', 'casque', 'gilet', 'epaulieres', 'gants', 'genouilleres', 'bottes')
def _armure(p, id):
    """Des PLAQUES : chaque zone éclairée en dôme, un biseau clair en haut à
    gauche et sombre en bas à droite le long du bord, des rivets."""
    for cq, px in p.calques.items():
        z = habiller(px, cq, cyl=.3, force=1.3, pente=.35, spec=True)
        for (x, y) in list(z):
            t = px[(x, y)]
            if t in (S1[3], S1[4]): continue
            dehors = [(dx, dy) for dx, dy in V4 if (x + dx, y + dy) not in z]
            if not dehors: continue
            if any(dx < 0 or dy < 0 for dx, dy in dehors): px[(x, y)] = plus_clair(t, S1, 3)
            else: px[(x, y)] = plus_sombre(t, S1, 2)
        # le biseau intérieur : la 2e rangée, plus doux
        for (x, y) in list(z):
            if px[(x, y)] in (S1[3], S1[4]): continue
            if all((x + dx, y + dy) in z for dx, dy in V4):
                if (x - 2, y) not in z or (x, y - 2) not in z: px[(x, y)] = plus_clair(px[(x, y)], S1, 1)
        # les rivets aux coins de chaque plaque
        for (x, y) in sorted(z):
            if all((x + dx, y + dy) in z for dx in (-2, -1, 0, 1) for dy in (-2, -1, 0, 1)) and \
               ((x - 3, y) not in z or (x + 3, y) not in z) and ((x, y - 3) not in z or (x, y + 3) not in z) and (x + y) % 2 == 0:
                px[(x, y)] = 'â'; px[(x + 1, y + 1)] = S1[3]
        habiller(px, cq, s=S2, force=1.2, spec=True)


# ---- LE DORÉ (Neegy, la fusion, les robots) : un VRAI MÉTAL -----------------
def est_dore(hexa):
    h, s, l = B._hsl(hexa)
    return 36 <= h <= 54 and s >= .55 and .42 <= l <= .64


def tons8_metal(hexa):
    h, s, l = B._hsl(hexa)
    return [B._hex(h + 4, s, l + (1 - l) * .5), hexa, B._hex(h - 7, min(1, s * 1.05), l * .74),
            B._hex(h - 12, s * .95, l * .5), B._hex(h - 16, s * .85, l * .26),
            B._hex(h + 8, .9, .95), B._hex(h + 2, s, l + (1 - l) * .24), B._hex(h - 4, s, l * .87)]


def palette_corps_rc(peau, yeux, cheveux):
    pal = B.palette_corps(peau, yeux, cheveux)
    if est_dore(peau):
        h, s, l = B._hsl(peau)
        pal.update({'M': B._hex(h + 6, .92, .9), 'N': peau, 'J': B._hex(h - 7, s, l * .74),
                    'K': B._hex(h - 12, s * .95, l * .5), 'L': B._hex(h - 16, s * .85, l * .26),
                    '4': B._hex(h - 4, s, l * .86)})
    return pal


# Neegy : sa tête (le masque doré) prend l'éclat du métal sur ses reflets
@redessin('masque', 'neegy')
def _neegy(p, id):
    for cq, px in p.calques.items():
        for (x, y), t in list(px.items()):
            if t == 'a' and px.get((x - 1, y)) == 'a' and px.get((x, y - 1)) in ('a', None) and x < 34: px[(x, y)] = 'â'


@redessin('bas', 'short')
def _short(p, id):
    J, z = _bas_commun(p, plis=False)
    for x0, x1 in JAMBES_X:
        pli(J, z, [(x0 + 1, 51), (x0 + 5, 54)])


@redessin('chaussures', 'neegy')
def _chaussures_neegy(p, id):
    P_ = p.calques['Pieds']
    habiller(P_, 'Pieds', cyl=.25, force=1.1, pente=.5, spec=True)
    habiller(P_, 'Pieds', s=S2, force=1.0, spec=True)



_FAIT = []


def relever():
    """Le passage C sur toutes les pièces (une seule fois)."""
    B.tout()
    if _FAIT: return B.PIECES
    n = 0
    for cat, lot in B.PIECES.items():
        for id, p in lot.items():
            if (cat, id) in REDESSINS:
                REDESSINS[(cat, id)](p, id); n += 1
                continue
            if cat in PAS_TOUCHE: continue
            for calque, px in p.calques.items():
                if cat == 'cheveux' and SENS.get(id) in COURONNE:
                    n += _meches_c(px, SENS[id], calque)
                    n += _passer(px, cat, S2, calque)
                    continue
                for s in (S1, S2):
                    n += _passer(px, cat, s, calque)
    _FAIT.append(n)
    return B.PIECES


# ---------------------------------------------------------------------------
# LA COMPOSITION (aperçus), avec la rampe de 8
# ---------------------------------------------------------------------------
def composer(app):
    relever()
    app = dict(B.DEFAUT, **app)
    ch_ = app['cheveux']
    coul_ch = (ch_[1] if ch_ and len(ch_) > 1 and ch_[1] else (B.PIECES['cheveux'][ch_[0]].couleurs[0] if ch_ else '#5a3a22'))
    pal = palette_corps_rc(app['peau'], app['yeux'], coul_ch)
    out = {c: {} for c in B.CALQUES}
    for c, px in B.base().items():
        for q, t in px.items(): out[c][q] = pal[t]
    choix = []
    for cat in B.ORDRE:
        v = app.get(cat)
        if not v: continue
        for ch in (v if cat == 'armure' else [v]):
            choix.append((cat, ch))
    pieces = [(B.PIECES[cat][ch[0]], ch) for cat, ch in choix if ch and ch[0] in B.PIECES.get(cat, {})]
    caches = [p.cache for p, _ in pieces if p.cache]
    for p, ch in pieces:
        c1 = coul_ch if p.cat == 'pilosite' and not (len(ch) > 1 and ch[1]) else B.couleur_de(p, 0, ch)
        t1, t2 = tons8(c1), tons8(B.couleur_de(p, 1, ch))
        degrade = ch[2] if p.cat == 'cheveux' and len(ch) > 2 else None
        for c, px in p.calques.items():
            for (x, y), t in px.items():
                if p.cat == 'cheveux' and any(k(x, y) for k in caches): continue
                if t in S1 or t in X1:
                    tt = tons8(B._mix(c1, degrade, max(0, min(1, (y - 6) / 32)))) if degrade else t1
                    out[c][(x, y)] = couleur8(tt, t)
                elif t in S2 or t in X2: out[c][(x, y)] = couleur8(t2, t)
                elif t in p.fixes: out[c][(x, y)] = p.fixes[t]
                elif t in pal: out[c][(x, y)] = pal[t]
    return out


B.composer = composer
image, planche = B.image, B.planche
PIECES = B.PIECES


# ---------------------------------------------------------------------------
# L'EXPORT : à côté, jamais dans js/
# ---------------------------------------------------------------------------
def exporter(sortie=os.path.join(ICI, 'pieces-heros-rc.js')):
    relever()
    donnees = {
        'calques': B.CALQUES, 'ordre': B.ORDRE, 'peaux': B.PEAUX,
        'base': {c: B._rangees(px) for c, px in B.base().items()},
        'pieces': {},
    }
    for cat, lot in B.PIECES.items():
        donnees['pieces'][cat] = {}
        for id, p in lot.items():
            e = {'nom': p.nom, 'c': p.couleurs, 'd': p.depart,
                 'q': {c: B._rangees(px) for c, px in p.calques.items() if px}}
            if p.fixes: e['f'] = p.fixes
            if p.cache:
                e['k'] = B._rangees({(x, y): '1' for y in range(B.H) for x in range(B.L) if p.cache(x, y)})
            donnees['pieces'][cat][id] = e
    js = ('// FICHIER FABRIQUÉ par mockups/etudes/hd_heros_rc.py — ne pas retoucher à la main.\n'
          '// Les pièces du héros en VERSION C : rampe de 8 tons par emplacement\n'
          '// (a-e + â á à : couleur 1, f-j + ê é è : couleur 2, majuscules : fixes).\n'
          '// À brancher avec heros-hd-rc.js (tons8).\n'
          'export const HEROS = ' + json.dumps(donnees, ensure_ascii=False, separators=(',', ':')) + ';\n')
    io.open(sortie, 'w', encoding='utf-8', newline='\n').write(js)
    return sortie, len(js)


if __name__ == '__main__':
    if '--png' in sys.argv:
        apps = [dict(en) for _, _, en in B.ENSEMBLES]
        planche(sys.argv[sys.argv.index('--png') + 1], apps, k=3)
        sys.exit()
    print('écrit : %s (%d caractères)' % exporter())
    print('tons ajoutés :', _FAIT[0])
