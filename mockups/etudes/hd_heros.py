# -*- coding: utf-8 -*-
# LE HÉROS DU MODE HISTOIRE, EN PIÈCES (15/12/2026).
#
# Le prompt du mode histoire : « un seul gabarit, celui de base du jeu, comme
# Léon/Naruto », trente coiffures, des lunettes, des masques, des bandeaux,
# des chapeaux, des hauts (superposables) et des bas, chacun en deux couleurs
# au choix. Tout est dessiné ici en 64×80, sur le corps du roster (celui de
# Leon « debout », la tête de Naruto sans cheveux), et exporté pour le jeu
# (js/histoire/donnees/pieces-heros.js) : le jeu compose le héros à la volée,
# le découpe en pièces comme Leon et l'anime avec ses poses.
#
# Une pièce ne porte pas de couleurs, mais des TONS d'emplacements :
#   a b c d e : l'emplacement 1 (la couleur principale), du reflet au trait ;
#   f g h i j : l'emplacement 2 (la couleur secondaire) ;
#   majuscules : des couleurs fixes, propres à la pièce (métal, verre…).
# La peau du corps : M (reflet) N (base) J (ombre) K (creux) L (trait), 4 (les
# joues) ; les yeux : O (blanc) y z 0 (l'iris : clair, base, sombre) 1 (pupille)
# 2 (sourcils, de la couleur des cheveux).
#
# Lancer : py mockups/etudes/hd_heros.py [--png dossier]
import io, os, sys, json, math

ICI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(ICI))
L, H = 64, 80
# de l'arrière vers l'avant ; « Dos » passe derrière tout (cheveux longs, capuche)
CALQUES = ['Dos', 'Jambes', 'Pieds', 'Torse', 'Bras', 'Tete']


def vide():
    return {}


def plage(g, y, x0, motif):
    for i, ch in enumerate(motif):
        if ch != ' ': g[(x0 + i, y)] = ch


# ---------------------------------------------------------------------------
# L'OMBRE AUTOMATIQUE, à la Naruto : lumière en haut à gauche, un ton franc
# d'ombre sur le côté qui s'en détourne, un liseré de reflet côté lumière, le
# trait (le ton le plus sombre de la matière) sur le pourtour.
# ---------------------------------------------------------------------------
TONS = 'abcde'


def ombrer(masque, t=TONS, largeur=.3, reflet=1, trait=True, sur=None, pas_de_trait=(), lisere=True, dessous=1):
    """masque : ensemble de (x, y). Renvoie {(x, y): ton}. `sur` : ce qui est
    dessous (un bord posé sur le corps prend le creux au lieu du trait).
    Mise à niveau HD (16/12) : l'ombre propre est plus large (un tiers du
    volume, comme les manches de Leon), un liseré de reflet court le long du
    bord éclairé (gauche et haut) dès que le volume est assez large, et le
    dessous du volume (la rangée au-dessus du bord bas) passe à l'ombre."""
    out = {}
    dedans = lambda x, y: (x, y) in masque
    for (x, y) in masque:
        x0 = x
        while dedans(x0 - 1, y): x0 -= 1
        x1 = x
        while dedans(x1 + 1, y): x1 += 1
        larg = x1 - x0 + 1
        w = max(1, min(6, round(larg * largeur * 1.25)))
        bord = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if not dedans(x + dx, y + dy)]
        if trait and bord:
            # le trait est sombre dehors ; contre le corps, un creux plus doux ;
            # en haut à gauche (côté lumière), le creux aussi
            dehors = [b for b in bord if not (sur and b in sur)]
            if dehors and not any(b in pas_de_trait for b in bord):
                haut_gauche = all(b[0] < x or b[1] < y for b in dehors)
                out[(x, y)] = t[3] if haut_gauche else t[4]
                continue
            out[(x, y)] = t[3]
            continue
        ombre = any(not dedans(x + k, y + round(k * .7)) for k in range(1, w + 1)) \
            or any(not dedans(x, y + k + 1) and dedans(x, y + k) for k in range(1, dessous + 1))
        lumiere = any(not dedans(x - k, y - round(k * .7)) for k in range(1, reflet + 1)) \
            or (lisere and reflet and larg >= 6 and not dedans(x - 2, y)) \
            or (lisere and reflet and not dedans(x, y - 2) and larg >= 4)
        out[(x, y)] = t[2] if ombre else t[0] if lumiere else t[1]
    return out


def dilater(masque, n=1, garder=None):
    m = set(masque)
    for _ in range(n):
        neuf = set()
        for (x, y) in m:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in m and (garder is None or garder(*q)): neuf.add(q)
        m |= neuf
    return m


def ellipse(cx, cy, rx, ry):
    return {(x, y) for y in range(int(cy - ry) - 1, int(cy + ry) + 2) for x in range(int(cx - rx) - 1, int(cx + rx) + 2)
            if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}


def poly(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    out = set()
    for y in range(int(min(ys)), int(max(ys)) + 1):
        for x in range(int(min(xs)), int(max(xs)) + 1):
            cx, cy = x + .5, y + .5
            dedans = False
            j = len(pts) - 1
            for i in range(len(pts)):
                xi, yi = pts[i]; xj, yj = pts[j]
                if (yi > cy) != (yj > cy) and cx < (xj - xi) * (cy - yi) / (yj - yi) + xi: dedans = not dedans
                j = i
            if dedans: out.add((x, y))
    return out


def rect(x0, y0, x1, y1):
    return {(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)}


def trait_epais(pts, r):
    """Un boudin le long d'une ligne brisée."""
    out = set()
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        for y in range(int(min(ay, by) - r) - 1, int(max(ay, by) + r) + 2):
            for x in range(int(min(ax, bx) - r) - 1, int(max(ax, bx) + r) + 2):
                cx, cy = x + .5, y + .5
                dx, dy = bx - ax, by - ay
                k = max(0, min(1, ((cx - ax) * dx + (cy - ay) * dy) / (dx * dx + dy * dy or 1)))
                if math.hypot(cx - ax - k * dx, cy - ay - k * dy) <= r: out.add((x, y))
    return out


# ---------------------------------------------------------------------------
# LE CORPS DE BASE : la tête de Naruto sans cheveux (le crâne dessiné), le
# torse et les bras nus de 2Hollis, des jambes nues sur le gabarit de Leon.
# ---------------------------------------------------------------------------
def _naruto_visage():
    sys.path.insert(0, ICI)
    import hd_2hollis
    g = hd_2hollis.visage()
    return {(x, y): g[y][x] for y in range(H) for x in range(L) if g[y][x] != '.'}


# le crâne : un ovale un peu plus large derrière (à gauche, il regarde à droite)
CRANE = ellipse(31.3, 15.2, 10.6, 9.3) | ellipse(29.5, 17.5, 9.6, 7.5)


def tete_nue():
    v = _naruto_visage()
    # le pavé de peau laissé par les cheveux de Naruto s'en va : le crâne le remplace
    for (x, y) in list(v):
        if y <= 19 and v[(x, y)] in 'NM': del v[(x, y)]
    # la bande d'ombre des cheveux de Naruto sur le front s'en va aussi : chaque
    # coiffure pose désormais SA propre ombre portée sous sa frange
    for (x, y) in list(v):
        if y in (18, 19) and v[(x, y)] == 'J' and x <= 33: del v[(x, y)]
    crane = {p for p in CRANE if p[1] <= 21}
    peau = ombrer(crane, 'MNJKL', largeur=.28, reflet=2, pas_de_trait=set(v), lisere=False)
    out = dict(peau)
    out.update(v)
    # LE VISAGE, plus expressif (16/12) : des sourcils à part, épais et
    # inclinés vers le nez (l'air décidé), la paupière qui déborde en petit
    # trait au coin de l'œil, un reflet dans l'iris, l'arête et le bout du nez
    # ombrés, une bouche en coin (le sourire en biais), le menton marqué.
    for x in range(24, 40):
        for y in (18, 19):
            if out.get((x, y)) in ('J',) and x <= 33: out[(x, y)] = 'N'
    for q in ((27, 18), (28, 18), (29, 18), (30, 18), (31, 19)): out[q] = '2'      # sourcil proche
    for q in ((35, 18), (36, 18), (37, 18), (38, 18)): out[q] = '2'                # sourcil lointain
    out[(39, 20)] = '2'                                                          # le trait de paupière qui déborde
    out[(29, 21)] = 'y'; out[(36, 21)] = 'y'                                    # l'iris s'éclaire en haut
    for q in ((28, 23), (29, 23), (30, 23)): out[q] = 'J'                        # la paupière basse, une ombre douce
    out[(33, 24)] = 'K'; out[(32, 23)] = 'M'                                     # le bout du nez et son reflet
    # la bouche : un trait sombre qui remonte au coin (le sourire en biais)
    for q in ((32, 26), (33, 26), (34, 26)): out[q] = 'N'
    out[(32, 26)] = 'K'; out[(33, 26)] = 'L'; out[(34, 26)] = 'L'; out[(35, 25)] = 'K'
    out[(33, 27)] = 'J'
    return out


def torse_nu():
    sys.path.insert(0, ICI)
    import hd_2hollis
    g = hd_2hollis.torse()
    out = {}
    for y in range(H):
        for x in range(L):
            ch = g[y][x]
            if ch == '.': continue
            if ch in 'hij': ch = 'N'                 # les chaînes s'en vont
            if ch in '5678': ch = 'N' if y == 46 else 'J'   # la ceinture aussi
            out[(x, y)] = ch
    # l'ombre portée du menton sur le cou (16/12)
    for x in range(29, 35):
        if (x, 29) in out: out[(x, 29)] = 'K'
    for x in range(29, 34):
        if (x, 30) in out: out[(x, 30)] = 'J'
    return out


def bras_nus():
    sys.path.insert(0, ICI)
    import hd_2hollis, hd_leon_debout as LD
    d = LD.debout()
    sien = [['.'] * L for _ in range(H)]
    for c in d['calques']:
        if c['nom'] != 'Bras': continue
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': sien[int(y)][x] = ch
    g = hd_2hollis.bras(sien)
    out = {}
    for y in range(H):
        for x in range(L):
            ch = g[y][x]
            if ch == '.': continue
            if ch in 'hij': ch = 'N' if x < 18 else 'J'
            out[(x, y)] = ch
    return out


def jambes_nues():
    out = {}
    def rangee(y, x0, x1):
        w = x1 - x0 + 1
        for i in range(w):
            c = 'L' if i == w - 1 else 'K' if i == w - 2 else 'J' if i == w - 3 else 'K' if i == 0 else 'M' if i == 1 else 'N'
            out[(x0 + i, y)] = c
    for y in range(46, 71):
        if y <= 58: rangee(y, 23, 31); rangee(y, 33, 40)
        else: rangee(y, 24, 30); rangee(y, 34, 39)
    for y in range(46, 50): out[(32, y)] = 'K'
    # les genoux, une rotule claire
    for x, y in ((26, 59), (27, 59), (36, 59)): out[(x, y)] = 'M'
    for x, y in ((26, 60), (27, 60), (28, 60), (36, 60), (37, 60)): out[(x, y)] = 'J'
    return out


BASE = None


def base():
    global BASE
    if BASE is None:
        BASE = {'Tete': tete_nue(), 'Torse': torse_nu(), 'Bras': bras_nus(), 'Jambes': jambes_nues()}
    return BASE


def masque(calque, regle=lambda x, y: True):
    return {p for p in base()[calque] if regle(*p)}


# Les membres, séparés (comme les découpe le squelette de Leon)
def bras_proche(x, y): return x < 30
def jambe_proche(x, y): return x <= 32


# ---------------------------------------------------------------------------
# LES COULEURS : cinq tons tirés d'une couleur choisie (le jeu fait le même
# calcul, js/histoire/heros-hd.js : garder les deux identiques).
# ---------------------------------------------------------------------------
def _hsl(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    mx, mn = max(r, g, b), min(r, g, b)
    l = (mx + mn) / 2
    if mx == mn: return 0.0, 0.0, l
    d = mx - mn
    s = d / (2 - mx - mn) if l > .5 else d / (mx + mn)
    hh = ((g - b) / d + (6 if g < b else 0)) if mx == r else ((b - r) / d + 2) if mx == g else ((r - g) / d + 4)
    return hh * 60, s, l


def _hex(h, s, l):
    h = (h % 360) / 360
    l = max(0, min(1, l)); s = max(0, min(1, s))
    def f(p, q, t):
        t %= 1
        if t < 1 / 6: return p + (q - p) * 6 * t
        if t < .5: return q
        if t < 2 / 3: return p + (q - p) * (2 / 3 - t) * 6
        return p
    if s == 0: v = (l, l, l)
    else:
        q = l * (1 + s) if l < .5 else l + s - l * s
        p = 2 * l - q
        v = (f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3))
    return '#' + ''.join('%02x' % round(c * 255) for c in v)


def tons(base_hex, peau=False):
    """reflet, base, ombre, creux, trait — les rapports de clarté sont ceux des
    palettes validées du roster (la peau de 2Hollis, le cuir de Leon…)"""
    h, s, l = _hsl(base_hex)
    if peau:
        return [_hex(h - 3, s * .9, l + (1 - l) * .45), base_hex, _hex(h + 2, s * .92, l * .88),
                _hex(h + 4, s * .78, l * .72), _hex(h + 6, s * .6, l * .40)]
    return [_hex(h - 4, s * .94, l + (1 - l) * .30), base_hex, _hex(h + 4, min(1, s * 1.03), l * .78),
            _hex(h + 8, s * .97, l * .60), _hex(h + 10, s * .88, l * .36)]


PEAUX = {'pale': '#f6dccb', 'claire': '#f3caa4', 'mate': '#d9a17c', 'olive': '#c49464', 'brune': '#9a6440',
         'foncee': '#6b4128', 'or': '#e8b830'}


def palette_corps(peau='#f3caa4', yeux='#2f7fe0', cheveux='#5a3a22'):
    t = tons(peau, peau=True)
    h, s, l = _hsl(peau)
    pal = {'M': t[0], 'N': t[1], 'J': t[2], 'K': t[3], 'L': t[4], '4': _hex(h - 8, min(1, s + .25), l * .82)}
    y = tons(yeux)
    pal.update({'O': '#ffffff', 'y': y[0], 'z': y[1], '0': y[3], '1': '#0a1830', '2': tons(cheveux)[3]})
    return pal


# ---------------------------------------------------------------------------
# LES PIÈCES. Une pièce = des calques {calque: {(x, y): ton}}, des couleurs
# fixes, l'emplacement où elle se range, et ce qu'elle cache (un chapeau
# rabat les cheveux sous lui).
# ---------------------------------------------------------------------------
class Piece:
    def __init__(self, cat, id, nom, couleurs=('#3a6fd0', '#e8e8e8'), fixes=None, cache=None, depart=True, note=''):
        self.cat, self.id, self.nom = cat, id, nom
        self.couleurs = list(couleurs)          # les couleurs par défaut des emplacements 1 et 2
        self.fixes = dict(fixes or {})
        self.calques = {c: {} for c in CALQUES}
        self.cache = cache                      # (x, y) -> True : les cheveux disparaissent là
        self.depart = depart                    # disponible dès la création (sinon : à débloquer)
        self.note = note

    def poser(self, calque, pixels):
        self.calques[calque].update(pixels)
        return self

    def motif(self, calque, y, x0, motif):
        for i, ch in enumerate(motif):
            if ch != ' ': self.calques[calque][(x0 + i, y)] = ch
        return self


PIECES = {}


def piece(*a, **k):
    p = Piece(*a, **k)
    PIECES.setdefault(p.cat, {})[p.id] = p
    return p


def secondaire(pixels):
    """Les mêmes tons, dans l'emplacement 2."""
    return {p: 'fghij'['abcde'.index(t)] if t in 'abcde' else t for p, t in pixels.items()}


def ton(pixels, t):
    return {p: t for p in pixels}


# ---------------------------------------------------------------------------
# LES FINITIONS HD (16/12) : « il manque d'ombre, il manque de trucs stylés ».
# Des outils pour poser, SUR une pièce déjà ombrée, ce qui fait le niveau des
# persos HD (Leon, les Gardiens) : plis avec leur reflet, coutures, bandes
# ombrées, ombres portées sur la peau, rivets. Ils ne peignent que la matière
# de la pièce (jamais ses bords, sauf demande) : le gabarit ne bouge pas.
# ---------------------------------------------------------------------------
SEC = 'fghij'


def ligne(a, b):
    (x0, y0), (x1, y1) = [(int(round(v[0])), int(round(v[1]))) for v in (a, b)]
    out = []
    dx, dy = abs(x1 - x0), -abs(y1 - y0)
    sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
    err = dx + dy
    while True:
        out.append((x0, y0))
        if (x0, y0) == (x1, y1): break
        e2 = 2 * err
        if e2 >= dy: err += dy; x0 += sx
        if e2 <= dx: err += dx; y0 += sy
    return out


def chemin(pts):
    if len(pts) == 1: return [(int(round(pts[0][0])), int(round(pts[0][1])))]
    out = []
    for a, b in zip(pts, pts[1:]):
        for q in ligne(a, b):
            if q not in out: out.append(q)
    return out


def tracer(px, pts, ton_, t=TONS, pas=1, decal=0, bords=False):
    """Un trait (couture, liseré, fermeture…) sur la matière `t` de la pièce."""
    for i, q in enumerate(chemin(pts)):
        if (i + decal) % pas: continue
        if q in px and (px[q] in t[:3] or (bords and px[q] in t)): px[q] = ton_


def pli(px, pts, t=TONS, cote=(-1, 0), fort=False):
    """Un pli de tissu : le sillon (l'ombre ; le creux s'il tombe déjà dans
    l'ombre, ou si fort) et, juste à côté, côté lumière, son reflet."""
    for q in chemin(pts):
        if q not in px or px[q] not in t[:3]: continue
        px[q] = t[3] if (fort or px[q] == t[2]) else t[2]
        r = (q[0] + cote[0], q[1] + cote[1])
        if r in px and px[r] == t[1]: px[r] = t[0]


def couture(px, pts, t=TONS, pas=2, decal=0):
    """Une couture piquée : des points de creux tous les `pas` pixels."""
    tracer(px, pts, t[3], t, pas=pas, decal=decal)


def bande(masque, t=SEC, largeur=.3):
    """Une bande (bord-côte, galon, poignet) ombrée comme un volume, sans trait :
    éclairée à gauche, à l'ombre à droite."""
    return ombrer(masque, t=t, trait=False, largeur=largeur, lisere=False)


def ombre_peau(p, calque, pixels, t='J', dur='K'):
    """L'ombre portée d'un vêtement sur la peau du corps juste dessous (le bas
    d'une manche sur le bras, le col sur le cou) : la première rangée au creux,
    la suivante à l'ombre. `pixels` : liste ordonnée de rangées de pixels."""
    peau = base()[calque]
    for i, rangee in enumerate(pixels):
        for q in rangee:
            if peau.get(q) in ('M', 'N', 'J', 'K') and q not in p.calques[calque]:
                p.calques[calque][q] = dur if i == 0 else t


def sous_manche(p, y, x_max=64):
    """L'ombre d'une manche qui s'arrête à la rangée y, sur le bras nu."""
    ombre_peau(p, 'Bras', [[q for q in M_BRAS() if q[1] == y + 1 and q[0] <= x_max],
                           [q for q in M_BRAS() if q[1] == y + 2 and q[0] <= x_max]])


def logo_disque(p, calque, cx, cy, t='f', dedans=None):
    """Le logo inventé du club : un petit disque volant de profil (3 × 2) et
    sa traînée — jamais un vrai logo de marque."""
    for (dx, dy), tt in (((0, 0), t), ((1, 0), t), ((2, 0), t), ((1, -1), 'A'), ((-1, 1), t), ((-2, 1), t)):
        q = (cx + dx, cy + dy)
        if dedans is None or q in dedans: p.calques[calque][q] = tt


def rivet(px, q, clair='A', sombre='e'):
    px[q] = clair
    b = (q[0], q[1] + 1)
    if b in px: px[b] = sombre


# --- les masques du corps ----------------------------------------------------
def M_TORSE(): return masque('Torse')
def M_BRAS(): return masque('Bras')
def M_JAMBES(): return masque('Jambes')
def M_TETE(): return masque('Tete')


# ===========================================================================
# LES CHAUSSURES (calque Pieds) — la proche passe devant la pointe de l'autre
# ===========================================================================
def _chaussure(y0, bout, semelle=2, talon=0):
    """Une paire : la tige à partir de la rangée y0, l'avant qui s'allonge
    (bout = longueur de la pointe), la semelle épaisse de `semelle` rangées.
    Renvoie (dessus, semelle) pour chaque pied."""
    res = []
    for x0, x1 in ((34, 39), (24, 30)):           # la lointaine d'abord
        dessus, sem = set(), set()
        for y in range(y0, 79):
            ext = 0
            if y >= 74: ext = min(bout, (y - 73) * 2 + 1)
            a, b = x0 - (1 if y >= 74 else 0), x1 + ext
            for x in range(a, b + 1):
                (sem if y >= 79 - semelle else dessus).add((x, y))
        res.append((dessus, sem))
    return res


def chaussures():
    # Mise à niveau HD (16/12) : chaque chaussure a sa tige ombrée, son col
    # (l'ouverture sombre), ses lacets en croix sur le cou-de-pied, son bout
    # éclairé, une semelle marquée (le liseré clair, le flanc, les crans) et un
    # logo INVENTÉ (deux chevrons « vitesse », jamais une vraie marque).
    def lacets(px, x1, y_haut, y_bas, clair='A', sombre='C'):
        for i, y in enumerate(range(y_haut, y_bas + 1)):
            x = x1 - 1 + (y - y_haut) // 2 + (1 if y >= 74 else 0)
            for q, t in (((x, y), clair if i % 2 == 0 else sombre), ((x + 1, y), sombre if i % 2 == 0 else clair)):
                if q in px: px[q] = t

    def semelle(px, sem, haut='A', flanc='B', crans='C'):
        y_h = min(y for _, y in sem)
        for q in sem:
            if q[1] == y_h: px[q] = haut
            else: px[q] = crans if q[0] % 3 == 0 else flanc

    def chevrons(px, x0, y, t1='g', t2='h'):
        for (dx, dy) in ((1, -1), (0, 0), (1, 1)):
            q = (x0 + dx, y + dy)
            if q in px: px[q] = t1
        for (dx, dy) in ((3, -1), (2, 0), (3, 1)):
            q = (x0 + dx, y + dy)
            if q in px: px[q] = t2

    # BASKETS : basses, semelle blanche, le talon et l'éclair de la couleur 2
    p = piece('chaussures', 'baskets', 'Baskets', ('#e8e8ec', '#d63a3a'), fixes={'A': '#fbfbfd', 'B': '#c9ccd4', 'C': '#8a8e99', 'D': '#3a3a44'})
    for dessus, sem in _chaussure(71, 5):
        px = ombrer(dessus | sem, largeur=.25)
        x0 = min(x for x, y in dessus if y == 71); x1 = max(x for x, y in dessus if y == 71)
        bout = max(x for x, y in dessus)
        # le col : l'ouverture sombre, la languette claire devant
        for x in range(x0 + 1, x1 - 1): px[(x, 71)] = 'D'
        px[(x1 - 1, 71)] = 'a'
        # le contrefort du talon, en couleur 2 ombrée
        for q in dessus:
            if q[0] <= x0 and q[1] >= 72: px[q] = 'g' if q[1] < 75 else 'h'
            if q[0] == x0 + 1 and 73 <= q[1] <= 75: px[q] = 'h'
        # les lacets en croix sur le cou-de-pied
        for (x, y), t in (((x1 - 1, 72), 'A'), ((x1, 72), 'C'), ((x1, 73), 'A'), ((x1 + 1, 73), 'C'), ((x1 + 1, 74), 'A'), ((x1 + 2, 74), 'C')):
            if (x, y) in px: px[(x, y)] = t
        # l'éclair du flanc (logo inventé)
        for (x, y) in ((x0 + 4, 73), (x0 + 5, 73), (x0 + 3, 74), (x0 + 4, 74), (x0 + 2, 75), (x0 + 3, 75)):
            if (x, y) in px: px[(x, y)] = 'g' if y < 75 else 'h'
        # le bout éclairé, la couture de la pièce de bout
        px[(bout - 1, 75)] = 'a'; px[(bout - 2, 75)] = 'a'
        for y in (75, 76): px[(bout - 3, y)] = 'c'
        # la semelle : le liseré blanc, le flanc gris, les crans
        for q in sem:
            px[q] = ('A' if q[0] < bout - 1 else 'B') if q[1] == 77 else ('C' if q[0] % 3 == 0 else 'B')
        p.poser('Pieds', px)
    # RANGERS : montantes, cuir sombre ciré, lacets dans des œillets de métal,
    # le col rembourré, le bout qui brille, la semelle crantée
    p = piece('chaussures', 'rangers', 'Rangers', ('#3a2d24', '#1c1714'), fixes={'A': '#141418', 'B': '#0a0a0c', 'R': '#9aa0aa', 'W': '#e8e4dc'})
    for dessus, sem in _chaussure(69, 4, semelle=2):
        px = ombrer(dessus, largeur=.3, reflet=2)
        xs = lambda y: sorted(x for x, yy in dessus if yy == y)
        x0, x1 = xs(69)[0], xs(69)[-1]
        for x in range(x0, x1 + 1): px[(x, 69)] = 'h' if x < x1 else 'i'          # le col rembourré
        for x in range(x0 + 1, x1): px[(x, 70)] = 'j' if x == x0 + 1 else px[(x, 70)]
        # les œillets et les lacets le long du devant
        for y in range(70, 75):
            xf = xs(y)[-1] - (1 if y < 74 else 3)
            px[(xf, y)] = 'R' if y % 2 == 0 else 'e'
            if y % 2 == 1 and (xf - 1, y) in px: px[(xf - 1, y)] = 'd'
        # le pli de cheville, le bout ciré qui brille, la trépointe piquée
        pli(px, [(x0 + 1, 73), (x1 - 2, 72)])
        bout = max(x for x, y in dessus)
        px[(bout - 2, 75)] = 'W'; px[(bout - 3, 75)] = 'a'; px[(bout - 1, 76)] = 'a'
        for x in range(x0, bout + 1):
            if (x, 76) in px and x % 2 == 0 and px[(x, 76)] in 'bc': px[(x, 76)] = 'd'
        for q in sem: px[q] = 'A' if q[1] == 77 or (q[0] // 2) % 2 else 'B'
        p.poser('Pieds', px)
    # MONTANTES : des baskets hautes, le col rembourré de la couleur 2, la pointe
    # en caoutchouc, le rond de cheville avec le petit disque du club
    p = piece('chaussures', 'montantes', 'Montantes', ('#2a2f3a', '#e8e8ec'), fixes={'A': '#fbfbfd', 'B': '#c9ccd4', 'C': '#8a8e99'})
    for dessus, sem in _chaussure(69, 5):
        px = ombrer(dessus, largeur=.25)
        x0 = min(x for x, y in dessus if y == 69); x1 = max(x for x, y in dessus if y == 69)
        for q in dessus:
            if q[1] in (69, 70): px[q] = 'g' if q[1] == 69 else ('h' if q[0] < x1 else 'i')
        lacets(px, x1, 71, 75)
        # le rond de cheville : un disque de la couleur 2
        for q, t in (((x0 + 1, 72), 'g'), ((x0 + 2, 72), 'f'), ((x0 + 1, 73), 'h'), ((x0 + 2, 73), 'g')): px[q] = t
        # la pointe en caoutchouc et la bande de semelle qui remonte
        bout = max(x for x, y in dessus)
        for q in dessus:
            if q[1] == 76: px[q] = 'A' if q[0] < bout - 1 else 'B'
            if q[1] == 75 and q[0] >= bout - 2: px[q] = 'A'
        semelle(px, sem)
        p.poser('Pieds', px)
    # DERBIES : chaussures de ville, cuir ciré, fines, bout golf piqué
    p = piece('chaussures', 'derbies', 'Derbies', ('#4a2a18', '#2a1a10'), fixes={'A': '#1a1210', 'W': '#ffffff'}, depart=False)
    for dessus, sem in _chaussure(71, 4, semelle=1):
        px = ombrer(dessus, largeur=.3, reflet=2)
        top = min(y for _, y in dessus)
        x0 = min(x for x, y in dessus if y == top); x1 = max(x for x, y in dessus if y == top)
        for x in range(x0 + 1, x1): px[(x, top)] = 'e'                         # l'ouverture
        px[(x1, top + 1)] = 'j'; px[(x1 + 1, top + 2)] = 'j'                    # les lacets
        bout = max(x for x, y in dessus)
        px[(bout - 2, 75)] = 'W'; px[(bout - 1, 75)] = 'a'; px[(bout - 3, 76)] = 'a'
        for y in (75, 76, 77): px[(bout - 4, y)] = 'd' if (bout - 4, y) in px else None
        px = {q: t for q, t in px.items() if t}
        for q in dessus:
            if q[0] <= x0 and q[1] >= 76: px[q] = 'A'                            # le talon
        for q in sem: px[q] = 'A'
        p.poser('Pieds', px)


# ===========================================================================
# LES BAS (calque Jambes) — taille à la rangée 46
# ===========================================================================
def _jambes(bas=70, ampleur=1, haut=46):
    m = {q for q in M_JAMBES() if haut <= q[1] <= bas}
    m |= {(x, y) for y in range(haut, min(bas, 50) + 1) for x in range(23, 41)}
    if ampleur:
        m = dilater(m, ampleur, garder=lambda x, y: haut <= y <= bas and x != 32 or (x == 32 and y <= 50))
    return m


def ceinture(p, couleur_boucle='B'):
    for x in range(22, 42):
        if (x, 46) in p.calques['Jambes']: p.calques['Jambes'][(x, 46)] = 'C' if x % 7 else 'D'
        if (x, 47) in p.calques['Jambes']: p.calques['Jambes'][(x, 47)] = 'D'
    for x, y in ((30, 46), (31, 46), (30, 47), (31, 47)): p.calques['Jambes'][(x, y)] = couleur_boucle


def bas():
    F = {'B': '#c9ccd4', 'C': '#4a3424', 'D': '#2a1c12', 'E': '#e0b040'}
    # JEAN : la toile bleue, les coutures plus claires
    p = piece('bas', 'jean', 'Jean', ('#3a5a9c', '#e0b040'), fixes=F)
    m = _jambes()
    p.poser('Jambes', ombrer(m, largeur=.3))
    for y in range(50, 69):                         # la couture de côté
        if (25, y) in m: p.calques['Jambes'][(25, y)] = 'c'
    ceinture(p)
    # SHORT : au-dessus du genou
    p = piece('bas', 'short', 'Short', ('#d8c39a', '#7a5a3a'), fixes=F)
    m = _jambes(bas=57)
    p.poser('Jambes', ombrer(m, largeur=.3))
    for x in range(20, 44):
        for y in (56, 57):
            if (x, y) in m and p.calques['Jambes'][(x, y)] in 'ab': p.calques['Jambes'][(x, y)] = 'c'
    ceinture(p)
    # JOGGING : ample, chevilles serrées, une bande sur le côté
    p = piece('bas', 'jogging', 'Jogging', ('#3a3a46', '#e8e8ec'), fixes=F)
    m = _jambes(ampleur=2) - {(x, y) for y in range(66, 71) for x in range(20, 44) if not (23 <= x <= 31 or 33 <= x <= 40)}
    p.poser('Jambes', ombrer(m, largeur=.3))
    for q in m:
        if q[1] >= 68: p.calques['Jambes'][q] = 'h' if q[1] == 68 else 'i'
    for y in range(48, 68):
        for x in (24, 25):
            if (x, y) in m: p.calques['Jambes'][(x, y)] = 'f' if x == 24 else 'g'
    for x in range(21, 43):
        if (x, 46) in m: p.calques['Jambes'][(x, 46)] = 'h'          # l'élastique
    # CARGO : des poches sur les cuisses
    p = piece('bas', 'cargo', 'Cargo', ('#6b6a45', '#4a4a30'), fixes=F)
    m = _jambes(ampleur=1)
    p.poser('Jambes', ombrer(m, largeur=.3))
    for x0 in (21, 37):
        poche = {q for q in rect(x0, 53, x0 + 4, 58) if q in m}
        p.poser('Jambes', secondaire(ombrer(poche, largeur=.4)))
        for x in range(x0, x0 + 5):
            if (x, 53) in m: p.calques['Jambes'][(x, 53)] = 'i'
    ceinture(p)
    # COSTUME : droit, le pli marqué
    p = piece('bas', 'costume', 'Pantalon de costume', ('#2a3048', '#1a1e2e'), fixes=F, depart=False)
    m = _jambes(ampleur=0)
    p.poser('Jambes', ombrer(m, largeur=.25))
    for y in range(49, 70):
        for x in (27, 36):
            if (x, y) in m: p.calques['Jambes'][(x, y)] = 'a'
    ceinture(p)
    # TREILLIS : ample, genoux renforcés
    p = piece('bas', 'treillis', 'Treillis', ('#4a5a3a', '#2e3a24'), fixes=F, depart=False)
    m = _jambes(ampleur=1)
    p.poser('Jambes', ombrer(m, largeur=.3))
    for cx in (27, 36):
        p.poser('Jambes', secondaire(ombrer({q for q in ellipse(cx + .5, 60, 3.4, 2.6) if q in m}, largeur=.4)))
    for q in m:
        if q[1] >= 69: p.calques['Jambes'][q] = 'd'
    ceinture(p)
    # JUPE : évasée jusqu'au genou
    p = piece('bas', 'jupe', 'Jupe', ('#b03a5a', '#2a2a30'), fixes=F, depart=False)
    m = set()
    for y in range(46, 59):
        k = (y - 46) / 12
        m |= {(x, y) for x in range(int(22 - 3 * k), int(42 + 3 * k))}
    p.poser('Jambes', ombrer(m, largeur=.3))
    for x in range(18, 46, 4):
        for y in range(50, 59):
            if (x, y) in m and p.calques['Jambes'][(x, y)] in 'ab': p.calques['Jambes'][(x, y)] = 'c'   # les plis
    for x in range(20, 44):
        if (x, 46) in m: p.calques['Jambes'][(x, 46)] = 'g'




# ===========================================================================
# LA COMPOSITION (le même ordre que le jeu) — pour les aperçus
# ===========================================================================
# dans un calque, l'ordre des catégories de pièces
ORDRE = ['bas', 'chaussures', 'haut', 'veste', 'accessoire', 'armure', 'arme', 'pilosite', 'cheveux', 'bandeau', 'lunettes', 'masque', 'chapeau']
DEFAUT = {'peau': '#f3caa4', 'yeux': '#2f7fe0',
          'cheveux': ('court', '#5a3a22', None), 'pilosite': None,
          'haut': ('tshirt', None, None), 'veste': None, 'bas': ('jean', None, None),
          'chaussures': ('baskets', None, None), 'lunettes': None, 'masque': None, 'bandeau': None, 'chapeau': None,
          'armure': [], 'accessoire': None}


def couleur_de(p, i, choix):
    c = choix[i + 1] if choix and len(choix) > i + 1 and choix[i + 1] else None
    return c or p.couleurs[i]


def composer(app):
    app = dict(DEFAUT, **app)
    tout()
    ch_ = app['cheveux']
    coul_ch = (ch_[1] if ch_ and len(ch_) > 1 and ch_[1] else (PIECES['cheveux'][ch_[0]].couleurs[0] if ch_ else '#5a3a22'))
    pal = palette_corps(app['peau'], app['yeux'], coul_ch)
    out = {c: {} for c in CALQUES}
    for c, px in base().items():
        for q, t in px.items(): out[c][q] = pal[t]
    choix = []
    for cat in ORDRE:
        v = app.get(cat)
        if not v: continue
        for ch in (v if cat == 'armure' else [v]):
            choix.append((cat, ch))
    tout()
    pieces = [(PIECES[cat][ch[0]], ch) for cat, ch in choix if ch and ch[0] in PIECES.get(cat, {})]
    caches = [p.cache for p, _ in pieces if p.cache]
    for p, ch in pieces:
        t1, t2 = tons(couleur_de(p, 0, ch)), tons(couleur_de(p, 1, ch))
        degrade = ch[2] if p.cat == 'cheveux' and len(ch) > 2 else None
        for c, px in p.calques.items():
            for (x, y), t in px.items():
                if p.cat == 'cheveux' and any(k(x, y) for k in caches): continue
                if t in 'abcde':
                    if degrade:
                        k = max(0, min(1, (y - 8) / 30))
                        tt = tons(_mix(couleur_de(p, 0, ch), degrade, k))
                        out[c][(x, y)] = tt['abcde'.index(t)]
                    else: out[c][(x, y)] = t1['abcde'.index(t)]
                elif t in 'fghij': out[c][(x, y)] = t2['fghij'.index(t)]
                elif t in p.fixes: out[c][(x, y)] = p.fixes[t]
                elif t in pal: out[c][(x, y)] = pal[t]
    return out


def _mix(a, b, k):
    ra, ga, ba = (int(a[i:i + 2], 16) for i in (1, 3, 5))
    rb, gb, bb = (int(b[i:i + 2], 16) for i in (1, 3, 5))
    return '#%02x%02x%02x' % (round(ra + (rb - ra) * k), round(ga + (gb - ga) * k), round(ba + (bb - ba) * k))


def image(app):
    out = composer(app)
    img = [['.'] * L for _ in range(H)]
    cols = {}
    for c in CALQUES:
        for (x, y), h in out[c].items():
            if 0 <= x < L and 0 <= y < H: img[y][x] = h
    return img


def planche(chemin, apps, k=4, par_rangee=8):
    import zlib, struct
    ims = [image(a) for a in apps]
    n = len(ims); cols = min(par_rangee, n); rows = (n + cols - 1) // cols
    W_, H_ = cols * (L + 4) * k + 4 * k, rows * (H + 4) * k + 4 * k
    pix = [[(58, 66, 58)] * W_ for _ in range(H_)]
    for i, im in enumerate(ims):
        ox, oy = (i % cols) * (L + 4) * k + 4 * k, (i // cols) * (H + 4) * k + 4 * k
        for y in range(H):
            for x in range(L):
                h = im[y][x]
                if h == '.': continue
                c = tuple(int(h[j:j + 2], 16) for j in (1, 3, 5))
                for dy in range(k):
                    row = pix[oy + y * k + dy]
                    for dx in range(k): row[ox + x * k + dx] = c
    brut = b''.join(b'\x00' + bytes(v for px in r for v in px) for r in pix)
    def bloc(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    with open(chemin, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + bloc(b'IHDR', struct.pack('>IIBBBBB', W_, H_, 8, 2, 0, 0, 0))
                + bloc(b'IDAT', zlib.compress(brut, 9)) + bloc(b'IEND', b''))


# ===========================================================================
# LES HAUTS (calques Torse et Bras). Le « haut » se porte dessous, la « veste »
# par-dessus (« superposition possible : t-shirt + veste, chemise + gilet »).
# ===========================================================================
def _buste(haut=30, bas=47, ampleur=1, col=None):
    m = {q for q in M_TORSE() if haut <= q[1] <= bas}
    m |= {(x, y) for y in range(max(haut, 44), bas + 1) for x in range(23, 41)}
    if ampleur: m = dilater(m, ampleur, garder=lambda x, y: haut <= y <= bas + 1)
    if col: m -= col
    return m


def _manches(jusque=48, ampleur=1, depuis=30):
    m = {q for q in M_BRAS() if depuis <= q[1] <= jusque}
    if ampleur: m = dilater(m, ampleur, garder=lambda x, y: depuis <= y <= jusque and not (25 <= x <= 39))
    return m


def _poser_haut(p, buste, manches, largeur=.3):
    p.poser('Torse', ombrer(buste, largeur=largeur, sur=M_TETE()))
    p.poser('Bras', ombrer(manches, largeur=largeur, sur=M_BRAS()))


def _plis_buste(px, t=TONS, bas=47, ventre=True):
    """Le drapé d'un haut : deux plis qui partent des aisselles vers le
    ventre, deux petits plis au-dessus de l'ourlet, l'ombre portée sous les
    pectoraux (une ligne douce), l'ourlet qui retombe à l'ombre."""
    pli(px, [(24, 34), (26, 37), (27, 40)], t)
    pli(px, [(39, 34), (37, 37), (36, 39)], t)
    if ventre:
        pli(px, [(27, bas - 3), (28, bas - 1)], t)
        pli(px, [(35, bas - 4), (34, bas - 1)], t)
    for x in range(25, 39):
        q = (x, 38)
        if q in px and px[q] == t[1] and x % 3 != 0: px[q] = t[2] if x > 31 else px[q]


def _plis_manches(px, jusque, t=TONS, longues=True):
    """Les manches : un pli vertical sur le haut du bras, et pour les longues,
    le pli du coude (le sillon et son reflet au-dessus) et deux plis en
    accordéon au-dessus du poignet."""
    for x0, sens in ((17, 1), (43, 1)):
        pli(px, [(x0, 33), (x0, 35)], t)
    if longues and jusque >= 44:
        for xa, xb in ((15, 20), (41, 46)):
            pli(px, [(xa, 42), (xa + 2, 41), (xb - 1, 42)], t, cote=(0, -1))
            pli(px, [(xa + 1, jusque - 3), (xb - 2, jusque - 2)], t, cote=(0, -1))


# l'encolure ronde : la peau du cou reste visible au-dessus
ENCOLURE = {(x, y) for y in range(30, 33) for x in range(27, 36) if (x - 31) ** 2 / 16 + (y - 29.5) ** 2 / 6 <= 1}


def _col_rond(p, b, t=SEC, ton_corps=TONS):
    """Le col côtelé autour de l'encolure, ombré comme un boudin, et l'ombre
    qu'il pose sur la poitrine juste dessous."""
    anneau = {q for q in b if any((q[0] + dx, q[1] + dy) in ENCOLURE for dx, dy in ((0, -1), (1, 0), (-1, 0), (1, -1), (-1, -1)))}
    p.poser('Torse', bande(anneau, t))
    px = p.calques['Torse']
    for q in b:
        if q not in anneau and (q[0], q[1] - 1) in anneau and 28 <= q[0] <= 35 and px.get(q) in ton_corps[:2]:
            px[q] = ton_corps[2]
    return anneau


def _ourlet_manches(p, m, y0, y1, t=SEC):
    """Le bord des manches (une bande ombrée) et son ombre sur le bras nu."""
    bord = {q for q in m if y0 <= q[1] <= y1}
    p.poser('Bras', bande(bord, t))
    for q in bord:
        if (q[0] + 1, q[1]) not in bord: p.calques['Bras'][q] = t[4]
    sous_manche(p, y1)


def _ourlet_buste(p, b, t=TONS):
    """L'ourlet du bas : la dernière rangée au creux, retournée."""
    px = p.calques['Torse']
    for q in b:
        if (q[0], q[1] + 1) not in b and px.get(q) in t[:3]: px[q] = t[3]


def hauts():
    F = {'A': '#f4f4f6', 'B': '#c9ccd4', 'C': '#3a3a40'}
    # T-SHIRT : manches courtes, l'encolure et l'ourlet des manches en couleur 2
    p = piece('haut', 'tshirt', 'T-shirt', ('#e8e8ec', '#d63a3a'), fixes=F)
    b, m = _buste(col=ENCOLURE), _manches(jusque=38)
    _poser_haut(p, b, m)
    _col_rond(p, b)
    _plis_buste(p.calques['Torse'])
    _plis_manches(p.calques['Bras'], 38, longues=False)
    _ourlet_manches(p, m, 37, 38)
    _ourlet_buste(p, b)
    logo_disque(p, 'Torse', 35, 36, dedans=b)
    # DÉBARDEUR : les épaules nues
    p = piece('haut', 'debardeur', 'Débardeur', ('#f0f0f2', '#3a3a40'), fixes=F)
    b = _buste(ampleur=0) - {(x, y) for y in range(30, 36) for x in range(20, 44) if x <= 24 or x >= 38} - ENCOLURE
    b -= {(x, y) for y in range(30, 33) for x in range(25, 38) if abs(x - 31) <= 4 + (32 - y)}
    p.poser('Torse', ombrer(b, largeur=.3, sur=M_TETE()))
    # CHEMISE : manches longues, col, boutonnière, poignets en couleur 2
    p = piece('haut', 'chemise', 'Chemise', ('#f2f2f4', '#3a6fd0'), fixes=F)
    b, m = _buste(haut=29), _manches()
    _poser_haut(p, b, m, largeur=.28)
    for y in range(30, 47):
        p.calques['Torse'][(31, y)] = 'c'
        if y % 3 == 1: p.calques['Torse'][(32, y)] = 'B'
    p.motif('Torse', 29, 27, "ab   ba").motif('Torse', 30, 27, "bba bbc").motif('Torse', 31, 28, "cc cc")
    for q in m:
        if q[1] >= 46: p.calques['Bras'][q] = 'g' if q[1] == 46 else 'h'
    # POLO : le col et la patte, manches courtes
    p = piece('haut', 'polo', 'Polo', ('#2f8a5a', '#f2f2f4'), fixes=F)
    b, m = _buste(haut=29), _manches(jusque=38)
    _poser_haut(p, b, m)
    p.motif('Torse', 29, 27, "fg   gf").motif('Torse', 30, 27, "ggh hhi")
    for y in range(31, 36): p.calques['Torse'][(31, y)] = 'c'
    p.calques['Torse'][(32, 32)] = 'A'; p.calques['Torse'][(32, 34)] = 'A'
    for q in m:
        if q[1] >= 37: p.calques['Bras'][q] = 'g' if q[1] == 37 else 'h'
    # PULL : col rond, poignets et bas côtelés en couleur 2
    p = piece('haut', 'pull', 'Pull', ('#b8402e', '#8a2e20'), fixes=F, depart=False)
    b, m = _buste(col=ENCOLURE, bas=48), _manches()
    _poser_haut(p, b, m)
    for q in b:
        if q[1] >= 47: p.calques['Torse'][q] = 'h' if q[0] % 2 else 'i'
        if any((q[0] + dx, q[1] + dy) in ENCOLURE for dx, dy in ((0, -1), (1, 0), (-1, 0))): p.calques['Torse'][q] = 'g'
    for q in m:
        if q[1] >= 46: p.calques['Bras'][q] = 'h' if q[0] % 2 else 'i'
    # SWEAT À CAPUCHE : la capuche tombe dans le dos, la poche ventrale, les cordons
    p = piece('haut', 'sweat', 'Sweat à capuche', ('#5a5f6e', '#e8e8ec'), fixes=F)
    b, m = _buste(col=ENCOLURE, bas=48), _manches()
    _poser_haut(p, b, m)
    capuche = {q for q in ellipse(31.5, 29.5, 9.5, 3.6) if q[1] <= 31} - ENCOLURE - {q for q in M_TETE()}
    p.poser('Torse', ombrer(capuche, largeur=.35))
    poche = {(x, y) for y in range(40, 46) for x in range(26 - (y - 40) // 3, 38 + (y - 40) // 3)}
    for q, t in ombrer(poche, largeur=.3).items():
        if q in b: p.calques['Torse'][q] = t
    for x in range(26, 38): p.calques['Torse'][(x, 40)] = 'd'
    for y in range(31, 37): p.calques['Torse'][(29, y)] = 'A' if y < 36 else 'B'; p.calques['Torse'][(33, y)] = 'A' if y < 36 else 'B'
    for q in m:
        if q[1] >= 47: p.calques['Bras'][q] = 'h'
    for q in b:
        if q[1] == 48: p.calques['Torse'][q] = 'h'
    # COMBINAISON TACTIQUE (les hommes de main) : manches longues, coutures
    p = piece('haut', 'tactique', 'Haut tactique', ('#24262e', '#4a5060'), fixes=F, depart=False)
    b, m = _buste(haut=29), _manches()
    _poser_haut(p, b, m)
    for y in range(31, 47): p.calques['Torse'][(31, y)] = 'g'
    for x in range(23, 41):
        if (x, 38) in b: p.calques['Torse'][(x, 38)] = 'g'
    for q in m:
        if q[1] in (38, 39): p.calques['Bras'][q] = 'g'


def vestes():
    F = {'A': '#f4f4f6', 'B': '#c9ccd4', 'C': '#8a8e99', 'D': '#2a2a30', 'E': '#e0b040'}
    ouverture = lambda haut=29: {(x, y) for y in range(haut, 49) for x in range(28, 36) if abs(x - 31.5) <= 1.5 + (y - haut) * .12}
    # VESTE (ouverte) : revers, la doublure en couleur 2
    p = piece('veste', 'veste', 'Veste', ('#3a3f52', '#b8402e'), fixes=F)
    b = _buste(haut=29, bas=49, ampleur=1) - ouverture()
    m = _manches(ampleur=1)
    _poser_haut(p, b, m)
    for q in b:
        if any((q[0] + dx, q[1]) in ouverture() for dx in (-1, 1)): p.calques['Torse'][q] = 'g'
    p.motif('Torse', 29, 26, "ab").motif('Torse', 30, 26, "bbc").motif('Torse', 31, 27, "bc")
    p.motif('Torse', 29, 36, "ba").motif('Torse', 30, 35, "cbb").motif('Torse', 31, 35, "cb")
    # BLOUSON (bombers) : fermé, col, poignets et taille côtelés en couleur 2, la fermeture
    p = piece('veste', 'blouson', 'Blouson', ('#3f5a3a', '#e07a2a'), fixes=F)
    b = _buste(haut=29, bas=49, ampleur=1) - ENCOLURE
    m = _manches(ampleur=1)
    _poser_haut(p, b, m)
    for q in b:
        if q[1] >= 48: p.calques['Torse'][q] = 'h' if q[0] % 2 else 'i'
        if q[1] <= 30: p.calques['Torse'][q] = 'g'
    for y in range(31, 48): p.calques['Torse'][(31, y)] = 'C'
    for q in m:
        if q[1] >= 46: p.calques['Bras'][q] = 'h' if q[1] % 2 else 'i'
    # MANTEAU : long, ouvert, les pans tombent sur les cuisses
    p = piece('veste', 'manteau', 'Manteau', ('#6a4a32', '#2a2a30'), fixes=F, depart=False)
    b = _buste(haut=29, bas=49, ampleur=1) - ouverture()
    pans = {(x, y) for y in range(48, 63) for x in range(20 - (y - 48) // 6, 30)} | \
           {(x, y) for y in range(48, 63) for x in range(34, 43 + (y - 48) // 6)}
    m = _manches(ampleur=1)
    p.poser('Torse', ombrer(b | pans, largeur=.3, sur=M_TETE()))
    p.poser('Bras', ombrer(m, largeur=.3))
    p.motif('Torse', 29, 25, "abb").motif('Torse', 30, 25, "bbbc").motif('Torse', 31, 26, "bc")
    p.motif('Torse', 29, 36, "bba").motif('Torse', 30, 35, "cbbb").motif('Torse', 31, 36, "cb")
    for y in (38, 42): p.calques['Torse'][(28, y)] = 'B'
    for x in range(20, 44):
        if (x, 47) in p.calques['Torse'] and x not in range(29, 35): p.calques['Torse'][(x, 47)] = 'g'
    # PERFECTO : cuir, fermeture en biais, clous
    p = piece('veste', 'perfecto', 'Perfecto', ('#1e1e24', '#8a8e99'), fixes=F, depart=False)
    b = _buste(haut=29, bas=48, ampleur=1) - ENCOLURE
    m = _manches(ampleur=1)
    _poser_haut(p, b, m, largeur=.25)
    for y in range(31, 48):
        x = int(27 + (y - 31) * .35)
        p.calques['Torse'][(x, y)] = 'B'
    p.motif('Torse', 29, 25, "aab").motif('Torse', 30, 25, "abbc").motif('Torse', 29, 36, "baa").motif('Torse', 30, 35, "cbba")
    for x, y in ((25, 31), (37, 31), (24, 44), (39, 44)): p.calques['Torse'][(x, y)] = 'A'
    # SURVÊTEMENT : zippé, deux bandes sur les manches
    p = piece('veste', 'survetement', 'Veste de survêtement', ('#2a4ab0', '#f2f2f4'), fixes=F, depart=False)
    b = _buste(haut=29, bas=48, ampleur=1) - ENCOLURE
    m = _manches(ampleur=1)
    _poser_haut(p, b, m)
    for y in range(30, 48): p.calques['Torse'][(31, y)] = 'B'
    for q in m:
        x0 = min(x for x, y in m if y == q[1] and (x < 30) == (q[0] < 30))
        if q[0] in (x0 + 1, x0 + 3) and q[1] >= 32: p.calques['Bras'][q] = 'f'
    for q in b:
        if q[1] <= 30: p.calques['Torse'][q] = 'g'
    # GILET (sans manches) : sur une chemise, boutonné
    p = piece('veste', 'gilet', 'Gilet', ('#4a3a5a', '#d8c39a'), fixes=F)
    b = _buste(haut=30, bas=48, ampleur=1) - {(x, y) for y in range(29, 40) for x in range(27, 36) if abs(x - 31.5) <= (39 - y) * .45}
    b -= {(x, y) for y in range(29, 36) for x in range(19, 45) if x <= 23 or x >= 40}
    p.poser('Torse', ombrer(b, largeur=.3))
    for y in (40, 43, 46): p.calques['Torse'][(31, y)] = 'E'
    # KIMONO : croisé, la bordure en couleur 2, ceinture
    p = piece('veste', 'kimono', 'Kimono', ('#f2f2f4', '#2a2a30'), fixes=F, depart=False)
    b = _buste(haut=29, bas=49, ampleur=1)
    m = _manches(jusque=44, ampleur=2)
    _poser_haut(p, b, m)
    for y in range(29, 44):
        x = int(26 + (y - 29) * .55)
        for k in (0, 1): p.calques['Torse'][(x + k, y)] = 'g' if k else 'f'
    for q in b:
        if 45 <= q[1] <= 47: p.calques['Torse'][q] = 'h' if q[1] == 46 else 'i'
    for q in m:
        if q[1] >= 43: p.calques['Bras'][q] = 'g'




# ===========================================================================
# LES COIFFURES (calque Tete ; ce qui tombe dans le dos va dans « Dos »).
# Trente, de la boule à zéro au Super Saiyan. Le crâne : un ovale qui regarde
# à droite ; le front à droite (x 33-41), la nuque à gauche, l'oreille en
# x 21-23, les yeux en y 20-22.
# ===========================================================================
OREILLE = rect(20, 19, 23, 24)


def _ligne_front(x, front, nuque):
    if x <= 24: return nuque
    if x >= 34: return front
    return nuque + (front - nuque) * (x - 24) / 10


def calotte(front=15, nuque=22, epais=1, oreille=True):
    m = dilater(CRANE, epais) if epais else set(CRANE)
    m = {q for q in m if q[1] <= _ligne_front(q[0], front, nuque) and q[1] >= 2}
    if oreille: m -= OREILLE
    return m


def pics(bases, long=7, larg=3.2):
    """Des mèches en pointe : (x, y, angle en degrés) de leur base, vers l'extérieur."""
    out = set()
    for x, y, a in bases:
        r = math.radians(a)
        tx, ty = x + math.cos(r) * long, y + math.sin(r) * long
        nx, ny = -math.sin(r) * larg / 2, math.cos(r) * larg / 2
        out |= poly([(x + nx, y + ny), (tx, ty), (x - nx, y - ny)])
    return out


def meche(pts, r):
    return trait_epais(pts, r)


def _texture(px, masque, sens='bas', pas=3, decal=0):
    """Des sillons (le ton d'ombre) qui suivent le sens des cheveux."""
    for (x, y) in masque:
        if px.get((x, y)) not in ('a', 'b'): continue
        if sens == 'bas' and (x + decal) % (pas + 1) == 0 and y % 4 != 0: px[(x, y)] = 'c'
        elif sens == 'arriere' and (x + y + decal) % (pas + 2) == 0 and (x - y) % 3 != 0: px[(x, y)] = 'c'
        elif sens == 'boucles':
            # de petites boucles : un creux, un reflet, en damier de 2 × 2
            if (x // 2 + y // 2) % 2 == 0 and (x + y) % 2 == 0: px[(x, y)] = 'c'
            elif (x // 2 + y // 2) % 2 == 1 and x % 2 == 0 and y % 2 == 0: px[(x, y)] = 'a'
    return px


def _meches(px, masque, sens='bas', pas=3, decal=0):
    """Mise à niveau HD (16/12) : des MÈCHES au lieu de pointillés. Des sillons
    continus (le ton d'ombre) qui suivent le sens des cheveux, coupés tous les
    quelques pixels pour que les mèches se chevauchent ; le creux au bout des
    sillons, là où deux mèches se séparent."""
    for (x, y) in masque:
        if px.get((x, y)) not in ('a', 'b'): continue
        if sens == 'bas':
            if (x + decal) % (pas + 1) == 0 and (y + x * 2) % 7 not in (0, 1): px[(x, y)] = 'c'
        elif sens == 'arriere':
            if (x + y + decal) % (pas + 2) == 0 and ((x - y) // 3) % 3 != 0: px[(x, y)] = 'c'
    # le creux au bout de chaque sillon
    for (x, y) in masque:
        if px.get((x, y)) == 'c' and px.get((x, y + 1)) in ('a', 'b') and (x + y) % 2 == 0 and sens in ('bas', 'arriere'):
            nb = (x - 1, y + 1) if sens == 'arriere' else (x, y + 1)
            if px.get(nb) in ('a', 'b'): px[nb] = 'd'
    return px


def _halo(px, masque, x_max=35, decal=0):
    """Le reflet des cheveux à la façon des persos HD : un anneau clair sous
    le haut du crâne, côté lumière (en haut à gauche), coupé en mèches."""
    for (x, y) in masque:
        if x > x_max or px.get((x, y)) not in ('b', 'c'): continue
        haut = [(x, y - k) in masque for k in (1, 2, 3, 4)]
        if haut[0] and haut[1] and not haut[3] and (x + decal) % 4 != 3:
            px[(x, y)] = 'a'
    return px


def ombre_frange(p, tete, profondeur=2, x_min=24):
    """L'ombre portée de la frange sur le visage : le creux de la peau juste
    sous la mèche, l'ombre douce en dessous. Seulement sur la peau nue (ni les
    yeux, ni les sourcils)."""
    peau = base()['Tete']
    for (x, y) in list(tete):
        if x < x_min: continue
        for k in range(1, profondeur + 1):
            q = (x, y + k)
            if q in tete or peau.get(q) not in ('M', 'N', 'J'): break
            if all((x, y + j) not in tete for j in range(1, k)):
                deja = p.calques['Tete'].get(q)
                t = 'K' if k == 1 else 'J'
                if deja != 'K': p.calques['Tete'][q] = t


def coiffure(id, nom, couleur, tete=(), dos=(), sens='bas', pas=3, depart=True, rase=(), largeur=.3):
    p = piece('cheveux', id, nom, (couleur, '#e8392f'), depart=depart)
    tete, dos = set(tete) - set(), set(dos)
    if tete: ombre_frange(p, tete)
    if rase:
        # les côtés rasés : un duvet de la couleur des cheveux, foncé et piqué
        for q in rase:
            if q in CRANE: p.calques['Tete'][q] = 'd' if (q[0] + q[1]) % 2 else 'c'
    px = ombrer(tete, largeur=largeur, reflet=2, sur=CRANE, lisere=False)
    if sens in ('bas', 'arriere'): _meches(px, tete, sens, pas)
    elif sens: _texture(px, tete, sens, pas)
    if sens != 'boucles': _halo(px, tete)
    p.poser('Tete', px)
    if dos:
        pd = ombrer(dos, largeur=.35, reflet=1, lisere=False)
        if sens: _meches(pd, dos, 'bas', pas)
        _halo(pd, dos, x_max=64)
        p.poser('Dos', pd)
    return p


def coiffures():
    coiffure('chauve', 'Boule à zéro', '#5a3a22', sens=None)
    p = piece('cheveux', 'rase', 'Rasé', ('#2a1c12', '#e8392f'))
    for q in calotte(front=13, nuque=21, epais=0):
        p.calques['Tete'][q] = 'c' if (q[0] + 2 * q[1]) % 3 else 'd'
    # COURT (la coupe par défaut) : des épis sur le dessus, une frange en mèches
    # pointues qui tombent vers l'avant, la patte devant l'oreille
    court = calotte(13, 21) | pics([(x, 7 + abs(x - 30) // 4, -90 + (x - 30) * 6) for x in range(24, 39, 3)], 2, 2.4) \
        | pics([(29, 12, 60), (32, 12, 70), (35, 12, 62), (38, 13, 75), (40.5, 13, 95)], 4.2, 3.2) | rect(24, 17, 25, 20)
    coiffure('court', 'Court', '#5a3a22', tete=court - OREILLE, sens='arriere')
    raie = calotte(15, 22) | poly([(30, 9), (42, 11), (42, 17), (38, 15), (33, 14), (30, 13)])
    coiffure('raie', 'Raie sur le côté', '#3a2414', tete=raie, sens='arriere')
    rideaux = calotte(13, 22) | poly([(31, 7), (36, 9), (41, 14), (41, 21), (39, 20), (37, 16), (33, 13)]) \
        | poly([(26, 10), (24, 15), (23, 21), (25, 20), (27, 14)])
    coiffure('rideaux', 'Rideaux (Leon)', '#7a5230', tete=rideaux)
    pk = calotte(14, 22) | pics([(23, 12, -160), (24, 8, -135), (27, 6, -110), (31, 5, -85), (35, 6, -60), (39, 8, -35),
                                  (41, 12, -10), (40, 15, 20)], 8, 4)
    coiffure('pics', 'Pics (Naruto)', '#f6c81e', tete=pk, sens='arriere', pas=4)
    sk = calotte(14, 22) | pics([(21, 14, -175), (22, 10, -155), (25, 7, -130), (29, 5, -105), (34, 6, -75), (38, 8, -50),
                                  (41, 12, -25)], 11, 4.4) | pics([(36, 14, 70), (39, 14, 85), (33, 14, 95)], 5, 3)
    coiffure('sora', 'En bataille (Sora)', '#7e5028', tete=sk, sens='arriere', pas=4)
    bande = {q for q in calotte(14, 22, epais=1) if 26 <= q[0] <= 37}
    crete = bande | pics([(28, 6, -100), (31, 5, -90), (34, 6, -80), (36, 8, -70)], 7, 3.6)
    cotes = {q for q in calotte(15, 21, epais=0) if q[0] < 26 or q[0] > 37}
    coiffure('crete', 'Crête', '#d8263a', tete=crete, rase=cotes, sens=None)
    banane = calotte(14, 22) | ellipse(34.5, 7.5, 7.5, 4.6) | poly([(28, 6), (40, 4), (43, 8), (38, 11)])
    coiffure('banane', 'Banane', '#2a1c12', tete=banane, sens='arriere', pas=4)
    plaque = calotte(13, 23) | poly([(19, 17), (17, 22), (21, 23)])
    coiffure('plaque', 'Plaqué en arrière', '#1e1a18', tete=plaque, sens='arriere', pas=3, largeur=.25)
    dessus = {q for q in dilater(CRANE, 2) if q[1] <= 12} | poly([(36, 6), (43, 9), (42, 14), (37, 12)])
    cotes = {q for q in calotte(15, 21, epais=0) if q[1] > 12}
    coiffure('undercut', 'Undercut', '#8a5a2a', tete=dessus, rase=cotes, sens='arriere')
    bol = {q for q in dilater(CRANE, 1) if q[1] <= 18} | rect(20, 17, 23, 22)
    bol -= OREILLE
    coiffure('bol', 'Coupe au bol', '#3a2a1e', tete=bol, sens='bas', pas=2)
    afro = ellipse(30.5, 9.5, 14.2, 10.5) | calotte(15, 23)
    afro = {q for q in afro if q[1] <= _ligne_front(q[0], 16, 25)} - OREILLE
    coiffure('afro', 'Afro', '#1e1410', tete=afro, sens='boucles')
    afroc = ellipse(30.5, 12, 12.4, 8.6) | calotte(14, 23)
    afroc = {q for q in afroc if q[1] <= _ligne_front(q[0], 15, 24)} - OREILLE
    coiffure('afro_court', 'Afro court', '#2a1c12', tete=afroc, sens='boucles')
    # dreadlocks : des cordes qui tombent sur les épaules
    dr_t, dr_d = calotte(14, 22), set()
    for i, x in enumerate(range(17, 43, 3)):
        long = 34 + (i * 7) % 8
        corde = meche([(x, 14 if x > 26 else 16), (x - (1 if x < 30 else -1), long)], 1.2)
        (dr_t if 33 <= x <= 41 else dr_d).update(corde)
    coiffure('dreads', 'Dreadlocks', '#3a2414', tete=dr_t, dos=dr_d, sens='bas', pas=2)
    # tresses : des rangs plaqués, deux longues tresses dans le dos
    tr = calotte(14, 22)
    tr_d = meche([(20, 18), (17, 30), (16, 44)], 2.1) | meche([(42, 18), (45, 30), (46, 42)], 2.1)
    p = coiffure('tresses', 'Tresses', '#2a1c12', tete=tr, dos=tr_d, sens='arriere', pas=2)
    for (x, y) in tr_d:
        if y % 3 == 0: p.calques['Dos'][(x, y)] = 'd'
    # couettes : deux queues sur les côtés, attachées en couleur 2
    cq = calotte(14, 22)
    cq_d = meche([(19, 12), (14, 18), (13, 28), (15, 33)], 2.4) | meche([(43, 10), (48, 16), (48, 26), (46, 30)], 2.4)
    p = coiffure('couettes', 'Couettes', '#e85fa5', tete=cq, dos=cq_d)
    for q in rect(17, 11, 20, 13) | rect(42, 9, 45, 11): p.calques['Dos'][q] = 'g'
    qq = calotte(14, 22)
    qq_d = meche([(20, 16), (15, 22), (13, 30), (14, 37)], 2.6)
    p = coiffure('queue', 'Queue de cheval', '#3a2414', tete=qq, dos=qq_d)
    for q in rect(18, 15, 21, 17): p.calques['Dos'][q] = 'g'
    qh = calotte(14, 22)
    qh_d = meche([(23, 5), (16, 6), (12, 13), (11, 22), (13, 29)], 2.6)
    p = coiffure('queue_haute', 'Queue haute', '#c8302a', tete=qh, dos=qh_d)
    for q in rect(21, 3, 24, 6): p.calques['Dos'][q] = 'g'
    ch = calotte(14, 22) | ellipse(22.5, 7, 4.4, 4.2)
    p = coiffure('chignon', 'Chignon', '#6a3a1e', tete=ch, sens='arriere')
    sm = calotte(13, 22) | ellipse(29.5, 3.5, 3.2, 2.8)
    p = coiffure('samourai', 'Chignon samouraï', '#141210', tete=sm, sens='arriere')
    for q in rect(28, 5, 31, 6): p.calques['Tete'][q] = 'g'
    # longs : la masse tombe dans le dos, une mèche devant l'épaule lointaine
    ll = calotte(14, 22) | poly([(33, 12), (41, 14), (42, 30), (39, 31), (37, 20)])
    ll_d = poly([(20, 12), (16, 20), (15, 40), (24, 41), (27, 30), (27, 20)])
    coiffure('long_lisse', 'Longs lisses', '#e8d8a8', tete=ll, dos=ll_d, sens='bas', pas=3)
    lo = calotte(14, 22) | {q for q in meche([(37, 13), (42, 20), (39, 26), (43, 33)], 2.4)}
    lo_d = set()
    for k in range(6):
        x0 = 16 + k * 2
        lo_d |= meche([(x0 + 4, 14), (x0, 22), (x0 + 2, 30), (x0 - 1, 38 + k % 3)], 1.8)
    coiffure('long_ondule', 'Longs ondulés', '#7a3a1e', tete=lo, dos=lo_d, sens='bas', pas=3)
    carre = {q for q in dilater(CRANE, 1) if q[1] <= 18} | rect(19, 14, 25, 27) | poly([(37, 13), (42, 14), (42, 27), (39, 27), (39, 18)])
    carre -= OREILLE
    carre -= {(x, y) for y in range(19, 28) for x in range(26, 39)}
    coiffure('carre', 'Carré', '#1e1a24', tete=carre, sens='bas', pas=3)
    px_ = calotte(14, 21) | poly([(30, 9), (43, 11), (41, 17), (36, 14)]) | pics([(41, 15, 60)], 4, 2.4)
    coiffure('pixie', 'Pixie', '#e8b0d8', tete=px_, sens='arriere')
    mu = calotte(14, 21)
    mu_d = poly([(19, 15), (16, 22), (16, 33), (22, 34), (25, 26), (24, 18)])
    coiffure('mulet', 'Mulet', '#9a6a2a', tete=mu, dos=mu_d, sens='bas')
    emo = calotte(14, 22) | poly([(33, 8), (42, 11), (41, 16), (33, 22), (29, 24), (27, 20), (30, 15)])
    coiffure('emo', 'Frange emo', '#141216', tete=emo, sens='bas', pas=2)
    bo = ellipse(30.5, 11, 12, 7.6) | calotte(14, 22)
    bo = {q for q in bo if q[1] <= _ligne_front(q[0], 15, 23)} - OREILLE
    coiffure('boucles', 'Boucles', '#7a4a1e', tete=bo, sens='boucles')
    re = calotte(14, 22) | pics([(22, 13, -170), (24, 9, -140), (28, 6, -115), (33, 6, -70), (37, 7, -40), (40, 10, -20),
                                  (41, 14, 15), (30, 6, -95)], 4, 2.6)
    coiffure('rebelle', 'Mèches rebelles', '#6a4a2a', tete=re, sens='arriere')
    ss = calotte(14, 22) | pics([(22, 12, -150), (24, 8, -125), (27, 6, -105), (31, 5, -90), (35, 6, -72), (38, 8, -55),
                                  (41, 11, -35)], 14, 5) | pics([(39, 14, 30)], 5, 3)
    coiffure('super', 'Super Saiyan', '#ffd83a', tete=ss, sens='arriere', pas=4)
    lu = calotte(14, 22) | poly([(35, 11), (42, 13), (42, 22), (39, 24), (38, 16)])
    lu_d = poly([(19, 13), (16, 22), (17, 30), (24, 30), (25, 18)])
    coiffure('mi_long', 'Mi-longs', '#4a2e1a', tete=lu, dos=lu_d, sens='bas')
    hm = calotte(13, 22) | poly([(27, 7), (39, 6), (44, 10), (40, 13), (30, 11)])
    coiffure('meche_haute', 'Mèche relevée', '#1e1e28', tete=hm, sens='arriere', pas=4)
    hi = calotte(14, 22) | poly([(30, 10), (42, 12), (43, 19), (40, 17), (34, 15)])
    hi_d = meche([(20, 17), (18, 26), (19, 30)], 2)
    coiffure('hime', 'Coupe princesse', '#2a1830', tete=hi | poly([(37, 15), (41, 15), (41, 27), (38, 27)]), dos=hi_d, sens='bas', pas=2)
    tc = calotte(14, 22) | ellipse(20, 12, 3.6, 3.4) | ellipse(41, 9, 3.6, 3.4)
    coiffure('macarons', 'Macarons', '#d8a0e8', tete=tc, sens='boucles')
    vb = calotte(14, 22) | pics([(25, 7, -120), (30, 5, -90), (35, 6, -60)], 6, 6) | poly([(36, 12), (43, 15), (40, 19)])
    coiffure('vague', 'Vague', '#35a0e8', tete=vb, sens='arriere', pas=4)



def tout():
    if PIECES: return PIECES
    chaussures(); bas(); hauts(); vestes(); coiffures(); lunettes(); masques(); bandeaux(); pilosite(); chapeaux()
    tout_le_reste()
    return PIECES


# ===========================================================================
# LE VISAGE : lunettes, masques, bandeaux, pilosité ; LA TÊTE : chapeaux.
# Les yeux : le proche en x 28-31, le lointain en x 35-38, rangées 20-22.
# ===========================================================================
def _bord(m, q):
    return any((q[0] + dx, q[1] + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))


def lunettes():
    F = {'V': '#cfe6f6', 'W': '#ffffff', 'N': '#14161c', 'O': '#2a3048', 'C': '#35e0ff', 'D': '#1a8aa8'}
    def verre(cx, rx, ry=1.8, cy=21.2):
        return ellipse(cx, cy, rx, ry)
    def monture(p, l1, l2, couleur='e', branche=True):
        for m in (l1, l2):
            for q in m:
                if _bord(m, q): p.calques['Tete'][q] = couleur if q[1] >= 21 else 'd'
        for x in range(max(x for x, _ in l1) + 1, min(x for x, _ in l2)): p.calques['Tete'][(x, 20)] = couleur
        if branche:
            for x in range(22, min(x for x, _ in l1)): p.calques['Tete'][(x, 20)] = couleur
    p = piece('lunettes', 'rondes', 'Rondes', ('#2a2a30', '#cfe6f6'), fixes=F)
    l1, l2 = verre(29.6, 2.7, 2.4), verre(36.5, 2.0, 2.3)
    monture(p, l1, l2); p.calques['Tete'][(28, 20)] = 'W'
    p = piece('lunettes', 'carrees', 'Carrées', ('#1e1e24', '#cfe6f6'), fixes=F)
    l1, l2 = rect(27, 19, 32, 23), rect(35, 19, 38, 23)
    monture(p, l1, l2); p.calques['Tete'][(28, 20)] = 'W'
    p = piece('lunettes', 'aviateur', 'Aviateur', ('#c9a14a', '#3a5a7a'), fixes=F)
    l1 = poly([(27, 19), (33, 19), (32.5, 23), (30, 24.4), (27.4, 22.6)])
    l2 = poly([(35, 19), (39.2, 19), (39, 22.6), (37, 24), (35.2, 22)])
    for q in l1 | l2: p.calques['Tete'][q] = 'g' if q[1] <= 21 else 'h'
    monture(p, l1, l2); p.calques['Tete'][(28, 20)] = 'W'
    p = piece('lunettes', 'wayfarer', 'Wayfarer', ('#16161a', '#2a2a30'), fixes=F)
    l1, l2 = poly([(26.5, 19), (33, 19), (32.4, 23.4), (27.2, 23.4)]), poly([(35, 19), (39.6, 19), (39.2, 23.2), (35.3, 23.2)])
    for q in l1 | l2: p.calques['Tete'][q] = 'N' if q[1] >= 21 else 'b'
    monture(p, l1, l2); p.calques['Tete'][(28, 21)] = 'O'
    p = piece('lunettes', 'solaires', 'Solaires rondes', ('#d8b040', '#16161a'), fixes=F)
    l1, l2 = verre(29.6, 2.7, 2.4), verre(36.5, 2.0, 2.3)
    for q in l1 | l2: p.calques['Tete'][q] = 'N'
    monture(p, l1, l2); p.calques['Tete'][(29, 20)] = 'O'
    p = piece('lunettes', 'visiere', 'Visière cyborg', ('#2a2f3a', '#35e0ff'), fixes=F)
    v = poly([(23, 19.2), (41, 18.6), (41, 22.8), (23, 23.4)])
    for q in v:
        p.calques['Tete'][q] = 'e' if q[1] in (19, 23) or q[0] in (23, 41) else ('f' if q[0] % 5 == 0 else 'g')
    for x in range(24, 41): p.calques['Tete'][(x, 21)] = 'f' if (x // 2) % 2 else 'g'
    p = piece('lunettes', 'monocle', 'Monocle', ('#d8b040', '#cfe6f6'), fixes=F, depart=False)
    l1 = verre(29.6, 2.9, 2.6)
    for q in l1:
        if _bord(l1, q): p.calques['Tete'][q] = 'c'
    for y in range(24, 30): p.calques['Tete'][(27, y)] = 'b'
    p = piece('lunettes', 'ski', 'Lunettes de ski', ('#e8e8ec', '#e07a2a'), fixes=F, depart=False)
    v = poly([(25, 18), (40.5, 17.6), (40.5, 23.6), (34, 24.2), (32, 22.6), (29.5, 24.2), (25, 23.6)])
    for q in v:
        p.calques['Tete'][q] = 'c' if _bord(v, q) else ('f' if q[1] <= 19 else 'g' if q[1] <= 21 else 'h')
    for x in range(18, 25): p.calques['Tete'][(x, 19)] = 'd'; p.calques['Tete'][(x, 20)] = 'e'


def masques():
    F = {'W': '#f4f2ec', 'N': '#141418', 'O': '#2a2a30'}
    visage = {q for q in M_TETE() if q[1] >= 17 and 23 <= q[0] <= 41}
    p = piece('masque', 'anbu', 'Masque ANBU (Konoha)', ('#f4f2ec', '#c8302a'), fixes=F)
    m = {q for q in dilater(visage, 1) if q[1] >= 15} | poly([(24, 15), (40, 14), (41, 18), (24, 18)])
    m = {q for q in m if q[0] >= 23}
    p.poser('Tete', ombrer(m, largeur=.25))
    for q in ellipse(29.5, 21, 2, 1.2) | ellipse(36.5, 21, 1.5, 1.2): p.calques['Tete'][q] = 'N'
    for y in range(16, 26): p.calques['Tete'][(31 + (y > 21), y)] = 'g'
    for x in range(25, 28): p.calques['Tete'][(x, 18)] = 'g'; p.calques['Tete'][(x + 11, 18)] = 'g'
    for x in range(30, 35): p.calques['Tete'][(x, 26)] = 'h'
    p = piece('masque', 'hockey', 'Masque de hockey', ('#ecebe4', '#c8302a'), fixes=F)
    m = {q for q in dilater(visage, 1) if q[1] >= 13 and q[0] >= 23} | poly([(25, 12), (39, 12), (41, 16), (24, 16)])
    p.poser('Tete', ombrer(m, largeur=.25))
    for q in ellipse(29.5, 21, 2, 1.1) | ellipse(36.5, 21, 1.5, 1.1): p.calques['Tete'][q] = 'N'
    for x, y in ((27, 25), (30, 26), (33, 26), (36, 25), (29, 16), (33, 15), (36, 17), (26, 17)): p.calques['Tete'][(x, y)] = 'O'
    for x, y in ((28, 13), (29, 14), (30, 13), (34, 13), (35, 14), (36, 13), (31, 23), (32, 24), (33, 23)): p.calques['Tete'][(x, y)] = 'g'
    p = piece('masque', 'cagoule', 'Cagoule', ('#1e1e24', '#3a3a44'), fixes=F,
              cache=lambda x, y: (x, y) in dilater(CRANE, 3) and y <= 19)
    m = (dilater(CRANE, 1) | {q for q in M_TETE()}) - rect(26, 20, 39, 22)
    p.poser('Tete', ombrer(m, largeur=.3, reflet=1))
    for q in m:
        if (q[0] + q[1]) % 4 == 0 and p.calques['Tete'].get(q) == 'b': p.calques['Tete'][q] = 'c'
    p = piece('masque', 'kakashi', 'Masque de Kakashi', ('#2a3048', '#1a1e2e'), fixes=F)
    m = {q for q in M_TETE() if q[1] >= 23 and q[0] >= 24} | rect(24, 22, 40, 23)
    p.poser('Tete', ombrer(dilater(m, 1, garder=lambda x, y: y >= 22 and x >= 23), largeur=.3))


def bandeaux():
    F = {'A': '#e4e8ee', 'B': '#a8b0bc', 'C': '#6a7280', 'N': '#14161c'}
    tour = {q for q in dilater(CRANE, 1) if 13 <= q[1] <= 15}
    p = piece('bandeau', 'konoha', 'Bandeau de Konoha', ('#2a3a6a', '#1a2448'), fixes=F)
    p.poser('Tete', ombrer(tour, largeur=.25))
    for q in rect(30, 12, 40, 16):
        bord = q[0] in (30, 40) or q[1] in (12, 16)
        p.calques['Tete'][q] = 'C' if bord else ('A' if q[1] <= 13 else 'B')
    for x, y in ((34, 13), (35, 13), (36, 14), (35, 15), (34, 14), (33, 14)): p.calques['Tete'][(x, y)] = 'N'
    p.poser('Dos', ombrer(meche([(20, 14), (15, 18), (14, 24)], 1.1) | meche([(20, 15), (17, 21), (17, 27)], 1.1), largeur=.4))
    p = piece('bandeau', 'serre_tete', 'Serre-tête', ('#d63a3a', '#f2f2f4'), fixes=F)
    p.poser('Tete', ombrer({q for q in tour if q[1] in (13, 14)}, largeur=.25))
    for x in range(20, 44):
        if (x, 13) in tour: p.calques['Tete'][(x, 13)] = 'f'
    p = piece('bandeau', 'bandana', 'Bandana', ('#c8302a', '#f2f2f4'), fixes=F,
              cache=lambda x, y: (x, y) in dilater(CRANE, 2) and y <= 12)
    m = {q for q in dilater(CRANE, 1) if q[1] <= 15}
    p.poser('Tete', ombrer(m, largeur=.3))
    for q in m:
        if q[0] % 4 == 0 and q[1] % 3 == 0: p.calques['Tete'][q] = 'g'
    p.poser('Dos', ombrer(poly([(21, 12), (14, 15), (16, 19), (21, 16)]) | poly([(21, 14), (17, 22), (20, 23), (22, 16)]), largeur=.4))


def pilosite():
    p = piece('pilosite', 'moustache', 'Moustache', ('#5a3a22', '#000000'))
    p.poser('Tete', ombrer(poly([(30, 24), (38, 23.6), (38.6, 25.2), (34, 25), (30.4, 25.6)]), largeur=.3, reflet=0))
    p = piece('pilosite', 'barbe', 'Barbe courte', ('#5a3a22', '#000000'))
    for q in {q for q in M_TETE() if q[1] >= 23 and 24 <= q[0] <= 40} - rect(31, 25, 35, 26):
        p.calques['Tete'][q] = 'c' if (q[0] + q[1]) % 2 else 'd'
    p = piece('pilosite', 'barbe_longue', 'Grande barbe', ('#6a6a6a', '#000000'), depart=False)
    m = ({q for q in M_TETE() if q[1] >= 23 and 23 <= q[0] <= 40} | poly([(27, 26), (38, 25), (37, 33), (32, 36), (28, 32)])) - rect(31, 25, 35, 26)
    p.poser('Tete', ombrer(m, largeur=.35))
    _texture(p.calques['Tete'], m, 'bas', 2)
    p = piece('pilosite', 'bouc', 'Bouc', ('#3a2414', '#000000'))
    p.poser('Tete', ombrer(poly([(31, 26), (35, 26), (34.6, 29.6), (32, 30)]), largeur=.4, reflet=0))


def chapeaux():
    F = {'A': '#f4f4f6', 'B': '#c9ccd4', 'N': '#14161c', 'E': '#e0b040', 'R': '#c8302a'}
    def sous(y_bas):
        zone = dilater(CRANE, 4)
        return lambda x, y: (x, y) in zone and y <= y_bas
    calotte_haute = lambda b: {q for q in dilater(CRANE, 1) if q[1] <= b}
    p = piece('chapeau', 'casquette', 'Casquette', ('#d63a3a', '#f2f2f4'), fixes=F, cache=sous(13))
    p.poser('Tete', ombrer(calotte_haute(13), largeur=.3))
    p.poser('Tete', secondaire(ombrer(poly([(34, 12), (48, 13), (47, 15.4), (34, 15)]), largeur=.35, reflet=1)))
    p.calques['Tete'][(31, 4)] = 'A'
    p = piece('chapeau', 'casquette_envers', "Casquette à l'envers", ('#2a4ab0', '#f2f2f4'), fixes=F, cache=sous(13))
    p.poser('Tete', ombrer(calotte_haute(13), largeur=.3))
    p.poser('Tete', secondaire(ombrer(poly([(14, 13), (25, 11), (25, 14), (15, 15.4)]), largeur=.35)))
    for q in rect(35, 11, 39, 13): p.calques['Tete'][q] = 'e'
    p = piece('chapeau', 'baseball', 'Casquette de baseball', ('#1e2a48', '#f2f2f4'), fixes=F, cache=sous(13))
    p.poser('Tete', ombrer(calotte_haute(13), largeur=.3))
    p.poser('Tete', ombrer(poly([(34, 12), (44, 12.5), (46, 14.5), (41, 16), (34, 15)]), largeur=.35))
    for q in ellipse(33, 8, 2, 2): p.calques['Tete'][q] = 'g'
    p = piece('chapeau', 'bob', 'Bob', ('#d8c39a', '#7a5a3a'), fixes=F, cache=sous(14))
    m = calotte_haute(12) | {q for q in ellipse(31.5, 14, 14.5, 3.4) if q[1] >= 12}
    p.poser('Tete', ombrer(m, largeur=.3))
    for x in range(18, 46):
        if (x, 12) in m: p.calques['Tete'][(x, 12)] = 'h'
    p = piece('chapeau', 'bonnet', 'Bonnet', ('#2f8a5a', '#e8e8ec'), fixes=F, cache=sous(15))
    m = calotte_haute(15) | ellipse(30.5, 3.6, 3, 2.4)
    p.poser('Tete', ombrer(m, largeur=.3))
    for q in m:
        if q[1] >= 13: p.calques['Tete'][q] = 'g' if q[1] == 13 else 'h'
        elif q[0] % 2 == 0 and p.calques['Tete'][q] == 'b': p.calques['Tete'][q] = 'c'
    p = piece('chapeau', 'cowboy', 'Chapeau de cowboy', ('#8a5a2a', '#2a1c12'), fixes=F, cache=sous(13))
    couronne = poly([(23, 12), (24, 3), (30, 5), (32, 2), (38, 4), (39, 12)])
    bord = ellipse(31.5, 12.5, 17, 2.6) | poly([(14, 10), (20, 12), (14, 13)]) | poly([(49, 10), (43, 12), (49, 13)])
    p.poser('Tete', ombrer(couronne | bord, largeur=.3))
    for x in range(23, 40):
        for y in (10, 11):
            if (x, y) in couronne: p.calques['Tete'][(x, y)] = 'g' if y == 10 else 'h'
    p = piece('chapeau', 'paille', 'Chapeau de paille', ('#e8c870', '#c8302a'), fixes=F, cache=sous(13), depart=False)
    m = calotte_haute(11) | ellipse(31.5, 12.6, 15.5, 2.4)
    p.poser('Tete', ombrer(m, largeur=.3))
    for x in range(21, 42):
        if (x, 10) in m: p.calques['Tete'][(x, 10)] = 'g'
        if (x, 11) in m: p.calques['Tete'][(x, 11)] = 'h'
    p = piece('chapeau', 'police', 'Casquette de police', ('#1e2a48', '#14161c'), fixes=F, cache=sous(14), depart=False)
    m = poly([(20, 13), (21, 6), (31, 3), (41, 6), (43, 13)])
    p.poser('Tete', ombrer(m, largeur=.3))
    p.poser('Tete', secondaire(ombrer(poly([(33, 13), (45, 13), (44, 15.4), (33, 15)]), largeur=.4)))
    for q in rect(29, 8, 33, 10): p.calques['Tete'][q] = 'E'


# ===========================================================================
# LES ARMURES (« visibles sur le personnage ») et LES ARMES des PNJ
# ===========================================================================
def armures():
    F = {'A': '#c9ccd4', 'B': '#8a8e99', 'C': '#4a4e58', 'N': '#14161c', 'E': '#e0b040'}
    # GILET RENFORCÉ : plaques et poches, sur le haut
    p = piece('armure', 'gilet', 'Gilet renforcé', ('#4a5238', '#2a2e22'), fixes=F)
    b = _buste(haut=31, bas=46, ampleur=1) - {(x, y) for y in range(29, 34) for x in range(27, 36)}
    b -= {(x, y) for y in range(29, 36) for x in range(18, 46) if x <= 23 or x >= 40}
    p.poser('Torse', ombrer(b, largeur=.3))
    for x0 in (24, 29, 34):
        poche = {q for q in rect(x0, 40, x0 + 3, 44) if q in b}
        p.poser('Torse', secondaire(ombrer(poche, largeur=.4)))
    for x in range(23, 41):
        if (x, 39) in b: p.calques['Torse'][(x, 39)] = 'N'
    # ÉPAULIÈRES : deux coques sur les épaules
    p = piece('armure', 'epaulieres', 'Épaulières', ('#8a8e99', '#4a4e58'), fixes=F)
    for cx in (18.5, 44):
        p.poser('Bras', ombrer(ellipse(cx, 32.6, 4.4, 3), largeur=.3, reflet=2))
    # GANTS TACTIQUES
    p = piece('armure', 'gants', 'Gants tactiques', ('#24262e', '#4a4e58'), fixes=F)
    p.poser('Bras', ombrer({q for q in M_BRAS() if q[1] >= 47}, largeur=.3))
    # GENOUILLÈRES
    p = piece('armure', 'genouilleres', 'Genouillères', ('#2a2e36', '#6a7080'), fixes=F)
    for cx in (27, 36.5):
        p.poser('Jambes', ombrer(ellipse(cx, 60, 3.6, 2.8), largeur=.35, reflet=2))
    # CASQUE TACTIQUE (rabat les cheveux)
    p = piece('armure', 'casque', 'Casque tactique', ('#4a5238', '#2a2e22'), fixes=F,
              cache=lambda x, y: (x, y) in dilater(CRANE, 4) and y <= 15)
    m = {q for q in dilater(CRANE, 2) if q[1] <= 15} | rect(19, 14, 24, 19)
    p.poser('Tete', ombrer(m, largeur=.3, reflet=2))
    for x in range(20, 44):
        if (x, 15) in m: p.calques['Tete'][(x, 15)] = 'N'
    for q in rect(34, 7, 38, 10): p.calques['Tete'][q] = 'g'
    # BOTTES RENFORCÉES : des coques sur les tibias
    p = piece('armure', 'bottes', 'Bottes renforcées', ('#3a3e48', '#8a8e99'), fixes=F)
    for dessus, sem in _chaussure(66, 4):
        p.poser('Pieds', ombrer(dessus, largeur=.3))
        p.poser('Pieds', {q: 'N' for q in sem})
        for q in dessus:
            if q[1] in (68, 72): p.calques['Pieds'][q] = 'h'


def armes():
    F = {'A': '#e8f4ff', 'C': '#35e0ff', 'D': '#1a8aa8', 'N': '#14161c', 'B': '#4a4e58', 'E': '#ffd83a'}
    # LA BATTE FUTURISTE des hommes de main : dans la main proche, qui pend
    p = piece('arme', 'batte', 'Batte futuriste', ('#2a2e36', '#35e0ff'), fixes=F)
    manche = trait_epais([(18, 51), (21, 58), (25, 69)], 1.2)
    tete_ = trait_epais([(21.6, 60), (26, 72)], 2.3)
    p.poser('Bras', ombrer(manche | tete_, largeur=.3))
    for t in range(6):
        x, y = 22.4 + t * .7, 62 + t * 1.6
        p.calques['Bras'][(int(x), int(y))] = 'f' if t % 2 else 'g'
    # LE FUSIL du caïd (tenu le long du corps, dans la main lointaine)
    p = piece('arme', 'fusil', 'Fusil', ('#2a2a30', '#6a4a2a'), fixes=F, depart=False)
    # un fusil à pompe posé sur l'épaule : canon épais qui dépasse derrière la tête,
    # pompe en bois, boîtier sombre dans la main, crosse qui descend le long de la jambe
    canon = trait_epais([(46.2, 52), (53.2, 22)], 1.5)
    pompe = trait_epais([(49.3, 39), (50.6, 33.5)], 2.1)
    boitier = trait_epais([(45.4, 57), (46.6, 50)], 2.3)
    crosse = poly([(43.4, 57), (47.6, 57.5), (46.8, 65), (43.2, 66.5), (42.4, 64.5)])
    p.poser('Dos', ombrer(canon, largeur=.35, reflet=1))
    p.poser('Dos', secondaire(ombrer(pompe, largeur=.4, reflet=1)))
    for y in (34, 36, 38): p.calques['Dos'][(int(50.4 - (y - 34) * .24), y)] = 'i'
    p.poser('Dos', ombrer(boitier, largeur=.4))
    p.poser('Bras', secondaire(ombrer(crosse, largeur=.45, reflet=1)))


def costumes():
    """Des pièces pour les PNJ : costume, chemise-cravate, uniforme, combinaison."""
    F = {'A': '#f4f4f6', 'B': '#c9ccd4', 'N': '#14161c', 'E': '#e0b040', 'C': '#35e0ff', 'D': '#1a8aa8', 'R': '#c8302a'}
    # CHEMISE ET CRAVATE
    p = piece('haut', 'chemise_cravate', 'Chemise et cravate', ('#f2f2f4', '#c8302a'), fixes=F, depart=False)
    b, m = _buste(haut=29), _manches()
    _poser_haut(p, b, m, largeur=.28)
    p.motif('Torse', 29, 27, "ab   ba").motif('Torse', 30, 27, "bba bbc")
    cravate = poly([(30.5, 30), (33, 30), (33.4, 41), (31.8, 43.2), (30.2, 41)])
    p.poser('Torse', secondaire(ombrer(cravate, largeur=.4, reflet=1)))
    # CHEMISE D'UNIFORME : galons, écusson, badge doré
    p = piece('haut', 'uniforme', "Chemise d'uniforme", ('#2a3a6a', '#e0b040'), fixes=F, depart=False)
    b, m = _buste(haut=29), _manches()
    _poser_haut(p, b, m, largeur=.28)
    for y in range(30, 47): p.calques['Torse'][(31, y)] = 'c'
    for q in rect(35, 34, 37, 36): p.calques['Torse'][q] = 'E'
    for q in m:
        if q[1] in (33, 34): p.calques['Bras'][q] = 'g'
    # COMBINAISON NÉON (le style d'Aeropolis) : des lignes qui brillent
    p = piece('haut', 'neon', 'Combinaison néon', ('#1a1a24', '#35e0ff'), fixes=F, depart=False)
    b, m = _buste(haut=29), _manches()
    _poser_haut(p, b, m, largeur=.3)
    for y in range(30, 47):
        p.calques['Torse'][(27, y)] = 'f' if y % 4 else 'g'
        p.calques['Torse'][(36, y)] = 'g'
    for q in m:
        x0 = min(x for x, y in m if y == q[1] and (x < 30) == (q[0] < 30))
        if q[0] == x0 + 1: p.calques['Bras'][q] = 'f'
    # VESTE DE COSTUME (le caïd en costard bleu)
    p = piece('veste', 'costume', 'Veste de costume', ('#2a4ab0', '#1a2a6a'), fixes=F, depart=False)
    ouv = {(x, y) for y in range(29, 49) for x in range(28, 36) if abs(x - 31.5) <= 1.5 + max(0, 40 - y) * .3}
    b = _buste(haut=29, bas=49, ampleur=1) - ouv
    m = _manches(ampleur=1)
    _poser_haut(p, b, m, largeur=.28)
    for q in b:
        if any((q[0] + dx, q[1]) in ouv for dx in (-1, 1)): p.calques['Torse'][q] = 'h'
    for y in (41, 44): p.calques['Torse'][(28, y)] = 'N'
    p.calques['Torse'][(26, 33)] = 'A'; p.calques['Torse'][(26, 34)] = 'B'          # la pochette


def neegy():
    """NEEGY (d'après sa statuette dorée) : chauve à une mèche, une grande
    oreille, un long nez en trompe qui file à droite, deux dents de lapin. Tout
    se peint aux tons de l'emplacement 1 : il est doré de la tête aux pieds."""
    F = {'W': '#fff6c8', 'N': '#3a2406'}
    p = piece('masque', 'neegy', 'Visage de Neegy', ('#e8b830', '#c8901c'), fixes=F, depart=False)
    t = p.calques['Tete']
    # le nez : une trompe épaisse qui part entre les yeux et finit en boule
    nez = trait_epais([(35, 21), (39, 22.2), (43, 22.6)], 2.2) | ellipse(45.6, 23, 3.8, 3)
    for q in dilater(nez, 1):
        if q not in nez and q[1] >= 20 and q[0] >= 38: t[q] = 'e'          # son contour, pour qu'il se détache
    t.update(ombrer(nez, largeur=.4, reflet=1))
    for q in ((43, 25), (44, 25), (45, 25)): t[q] = 'd'               # la narine, dessous
    # la bouche boudeuse sous le nez, et les deux dents de lapin qui pendent
    for x in range(34, 42): t[(x, 26)] = 'e' if x < 41 else 'd'
    for q in rect(37, 27, 38, 30) | rect(39, 27, 40, 30): t[q] = 'W'
    for y in range(27, 31): t[(38, y)] = 'N' if y >= 28 else 'W'
    t[(37, 30)] = 'N'; t[(40, 30)] = 'N'
    # la grande oreille décollée, à l'arrière du crâne
    oreille = ellipse(20.2, 20.5, 3.4, 4.6) - ellipse(20.9, 20.6, 1.4, 2.6)
    t.update(ombrer(oreille, largeur=.3, reflet=1))
    for q in ellipse(20.9, 20.6, 1.4, 2.6): t[q] = 'c' if q[1] < 21 else 'd'
    # la petite mèche sur le haut du crâne
    for q in trait_epais([(30, 6.5), (29.4, 4), (27.6, 2.6)], .6) | trait_epais([(30, 6), (31.5, 3.2)], .5): t[q] = 'b'
    # les sourcils lourds et les rides au front (relief de statuette)
    for x in range(27, 32): t[(x, 18)] = 'd'
    for x in range(35, 39): t[(x, 18)] = 'd'
    for x in range(28, 37, 2): t[(x, 13)] = 'c'
    for x in range(29, 36, 2): t[(x, 15)] = 'c'
    # les chaussettes côtelées au-dessus de ses grosses chaussures
    p = piece('chaussures', 'neegy', 'Godillots de Neegy', ('#e8b830', '#c8901c'), fixes=F, depart=False)
    for x0, x1 in ((24, 30), (34, 39)):
        for y in (66, 67, 68):
            for x in range(x0, x1 + 1): p.calques['Jambes'][(x, y)] = 'b' if x % 2 else 'c'
        semelle = ellipse((x0 + x1) / 2 + 2, 72.6, (x1 - x0) / 2 + 3, 3.4)
        p.calques['Pieds'].update(ombrer({q for q in semelle if q[1] >= 69}, largeur=.3, reflet=1))
        for x in range(x0 - 1, x1 + 6): p.calques['Pieds'][(x, 75)] = 'd'



# ===========================================================================
# LES TENUES STYLÉES (mise à jour « méga stylé ») : streetwear, techwear,
# sport. Mêmes règles : couleur 1 en a-e, couleur 2 en f-j, fixes en capitales.
# ===========================================================================
CHIFFRES = {'7': ["AAA", "..A", ".A.", ".A.", ".A."], '1': [".A.", "AA.", ".A.", ".A.", "AAA"],
            '9': ["AAA", "A.A", "AAA", "..A", "AAA"], 'A': [".A.", "A.A", "AAA", "A.A", "A.A"], 'S': ["AAA", "A..", "AAA", "..A", "AAA"]}


def _chiffre(p, calque, x0, y0, c, t='A', dedans=None):
    for j, rang in enumerate(CHIFFRES[c]):
        for i, ch in enumerate(rang):
            if ch == 'A' and (dedans is None or (x0 + i, y0 + j) in dedans): p.calques[calque][(x0 + i, y0 + j)] = t


def tenues_plus():
    F = {'A': '#f4f4f6', 'B': '#c9ccd4', 'C': '#1e6a3a', 'D': '#1a1a20', 'E': '#ffe04a'}
    # MAILLOT DE FRISBEE : numéroté, panneaux de côté et épaules en couleur 2
    p = piece('haut', 'maillot', 'Maillot du club', ('#2a6ad0', '#ffd83a'), fixes=F)
    b, m = _buste(col=ENCOLURE), _manches(jusque=38)
    _poser_haut(p, b, m)
    for q in b:
        if q[0] <= 24 or q[0] >= 40: p.calques['Torse'][q] = 'g'
        if any((q[0] + dx, q[1] + dy) in ENCOLURE for dx, dy in ((0, -1), (1, 0), (-1, 0))): p.calques['Torse'][q] = 'h'
        if q[1] >= 47: p.calques['Torse'][q] = 'h'
    for q in m:
        if q[1] <= 32: p.calques['Bras'][q] = 'g'
        if q[1] >= 37: p.calques['Bras'][q] = 'h'
    _chiffre(p, 'Torse', 33, 36, '7', dedans=b)
    # CHEMISE HAWAÏENNE : col ouvert, fleurs en couleur 2, manches courtes
    p = piece('haut', 'hawai', 'Chemise hawaïenne', ('#1aa89a', '#ff7a8a'), fixes=F)
    b, m = _buste(haut=29), _manches(jusque=38)
    b -= {(x, y) for y in range(29, 35) for x in range(29, 35) if abs(x - 31.5) <= (34 - y) * .6}
    _poser_haut(p, b, m)
    # des fleurs nettes en quinconce : cœur jaune, quatre pétales, une feuille
    for k, cy in enumerate(range(30, 50, 5)):
        for cx in range(16 + (k % 2) * 3, 48, 6):
            for (dx, dy), t in (((0, 0), 'E'), ((1, 0), 'f'), ((-1, 0), 'f'), ((0, 1), 'f'), ((0, -1), 'g'), ((2, 2), 'C')):
                q = (cx + dx, cy + dy)
                if q in b: p.calques['Torse'][q] = t
                elif q in m: p.calques['Bras'][q] = t
    for y in range(35, 48): p.calques['Torse'][(31, y)] = 'c'
    # HAUT TECHWEAR : manches longues, harnais croisé, boucle
    p = piece('haut', 'techwear', 'Haut techwear', ('#1e2028', '#c8ff3a'), fixes=F)
    b, m = _buste(haut=29), _manches()
    _poser_haut(p, b, m, largeur=.25)
    for y in range(30, 47):
        for x in (int(25 + (y - 30) * .7), int(38 - (y - 30) * .7)):
            for k in (0, 1):
                if (x + k, y) in b: p.calques['Torse'][(x + k, y)] = 'g' if k else 'h'
    for q in ((31, 41), (32, 41), (31, 42), (32, 42)): p.calques['Torse'][q] = 'B'
    for q in m:
        if q[1] in (42, 43): p.calques['Bras'][q] = 'g'
    # DOUDOUNE : gonflée, les boudins horizontaux, col montant
    p = piece('veste', 'doudoune', 'Doudoune', ('#e8622a', '#1e1e24'), fixes=F)
    b = _buste(haut=28, bas=50, ampleur=2) - {q for q in M_TETE() if q[1] < 29}
    m = _manches(ampleur=2)
    _poser_haut(p, b, m, largeur=.32)
    for q in list(b):
        if q[1] in (33, 37, 41, 45): p.calques['Torse'][q] = 'c'
        if q[1] <= 29: p.calques['Torse'][q] = 'b'
    for q in m:
        if q[1] in (35, 39, 43): p.calques['Bras'][q] = 'c'
        if q[1] >= 47: p.calques['Bras'][q] = 'h'
    for y in range(29, 50): p.calques['Torse'][(31, y)] = 'D'
    # TEDDY (veste de club) : corps couleur 1, manches couleur 2, bords rayés, la lettre
    p = piece('veste', 'teddy', 'Teddy du club', ('#7a1a2a', '#f2ead8'), fixes=F)
    b = _buste(haut=29, bas=49, ampleur=1) - ENCOLURE
    m = _manches(ampleur=1)
    p.poser('Torse', ombrer(b, largeur=.3, sur=M_TETE()))
    p.poser('Bras', secondaire(ombrer(m, largeur=.3, sur=M_BRAS())))
    for q in b:
        if q[1] >= 48: p.calques['Torse'][q] = 'A' if q[1] == 48 else 'd'
        if q[1] <= 30: p.calques['Torse'][q] = 'A' if q[1] == 30 else 'd'
    for q in m:
        if q[1] >= 46: p.calques['Bras'][q] = 'A' if q[1] == 46 else 'd'
    for y in range(31, 48):
        if y % 3 == 0: p.calques['Torse'][(31, y)] = 'E'
    _chiffre(p, 'Torse', 34, 34, 'A', t='f', dedans=b)
    # TRENCH : long, ceinturé, double boutonnage
    p = piece('veste', 'trench', 'Trench', ('#c8a46a', '#5a4024'), fixes=F, depart=False)
    b = _buste(haut=29, bas=49, ampleur=1) - ENCOLURE
    pans = {(x, y) for y in range(48, 62) for x in range(21 - (y - 48) // 7, 43 + (y - 48) // 7) if not (31 <= x <= 32 and y >= 52)}
    m = _manches(ampleur=1)
    p.poser('Torse', ombrer(b | pans, largeur=.3, sur=M_TETE()))
    p.poser('Bras', ombrer(m, largeur=.3))
    for x in range(19, 46):
        for y in (44, 45):
            if (x, y) in p.calques['Torse']: p.calques['Torse'][(x, y)] = 'g' if y == 44 else 'h'
    for x, y in ((31, 44), (32, 44), (31, 45), (32, 45)): p.calques['Torse'][(x, y)] = 'E'
    for y in (34, 38, 41): p.calques['Torse'][(29, y)] = 'h'; p.calques['Torse'][(34, y)] = 'h'
    p.motif('Torse', 29, 26, "abb").motif('Torse', 30, 26, "bbbc").motif('Torse', 29, 35, "bba").motif('Torse', 30, 34, "cbbb")
    # BAGGY : très ample, l'ourlet qui s'empile sur les chaussures
    p = piece('bas', 'baggy', 'Baggy', ('#4a6aa8', '#e0b040'), fixes={'B': '#c9ccd4', 'C': '#4a3424', 'D': '#2a1c12', 'E': '#e0b040'})
    m = _jambes(ampleur=2) | {(x, y) for y in range(66, 71) for x in range(19, 45) if not 31 <= x <= 33}
    p.poser('Jambes', ombrer(m, largeur=.3))
    for q in m:
        if q[1] in (65, 68) and p.calques['Jambes'][q] in 'ab': p.calques['Jambes'][q] = 'c'
    for y in range(50, 64):
        if (26, y) in m: p.calques['Jambes'][(26, y)] = 'c'
    ceinture(p)
    # PANTALON TECHWEAR : sangles sur les cuisses, boucles, chevilles serrées
    p = piece('bas', 'techpant', 'Pantalon techwear', ('#24262e', '#c8ff3a'), fixes={'B': '#c9ccd4', 'C': '#3a3a40', 'D': '#1a1a20', 'E': '#e0b040'})
    m = _jambes(ampleur=1)
    p.poser('Jambes', ombrer(m, largeur=.25))
    for y in (54, 60):
        for x in range(19, 46):
            if (x, y) in m: p.calques['Jambes'][(x, y)] = 'g'
        for x in (24, 38):
            if (x, y) in m: p.calques['Jambes'][(x, y)] = 'B'
    for q in m:
        if q[1] >= 68: p.calques['Jambes'][q] = 'd'
    ceinture(p)



def tenues_nord():
    F = {'A': '#f4f4f6', 'B': '#c9ccd4', 'C': '#1a1a20', 'D': '#14161c', 'E': '#fff2a0', 'N': '#14161c'}
    # MAILLOT RAYÉ du stade : bandes verticales couleur 1 / couleur 2, col et poignets en couleur 2
    p = piece('haut', 'raye', 'Maillot rayé du stade', ('#e8283a', '#f4f4f6'), fixes=F, depart=False)
    b, m = _buste(col=ENCOLURE), _manches(jusque=38)
    _poser_haut(p, b, m)
    for q in b:
        if (q[0] // 3) % 2 == 1 and p.calques['Torse'][q] in 'abc': p.calques['Torse'][q] = 'fgh'['abc'.index(p.calques['Torse'][q])]
        if any((q[0] + dx, q[1] + dy) in ENCOLURE for dx, dy in ((0, -1), (1, 0), (-1, 0))): p.calques['Torse'][q] = 'h'
    for q in m:
        if q[1] >= 37: p.calques['Bras'][q] = 'g'
    # CIRÉ DU PORT : long, jaune, boutons-pression, col relevé, ourlet raide
    p = piece('veste', 'cire', 'Ciré du port', ('#f0c020', '#a88010'), fixes=F, depart=False)
    b = _buste(haut=29, bas=49, ampleur=2) - ENCOLURE
    pans = {(x, y) for y in range(48, 60) for x in range(20 - (y - 48) // 6, 44 + (y - 48) // 6)}
    col = {(x, y) for y in range(26, 31) for x in range(25, 39) if not 29 <= x <= 34}
    m = _manches(ampleur=2)
    p.poser('Torse', ombrer(b | pans | col, largeur=.3, sur=M_TETE()))
    p.poser('Bras', ombrer(m, largeur=.3))
    for y in range(33, 58, 4): p.calques['Torse'][(32, y)] = 'D'
    for y in range(30, 60):
        if (31, y) in p.calques['Torse']: p.calques['Torse'][(31, y)] = 'h'
    for q in m:
        if q[1] >= 47: p.calques['Bras'][q] = 'h'
    # CASQUE DE MINEUR : calotte, bord, et la lampe frontale allumée
    def sous(y_bas):
        zone = dilater(CRANE, 4)
        return lambda x, y: (x, y) in zone and y <= y_bas
    p = piece('chapeau', 'mineur', 'Casque de mineur', ('#e8c020', '#3a3a40'), fixes=F, cache=sous(13), depart=False)
    m = {q for q in dilater(CRANE, 1) if q[1] <= 12} | {q for q in ellipse(31.5, 13, 15, 2.2) if q[1] >= 12}
    p.poser('Tete', ombrer(m, largeur=.3))
    for x in range(17, 47):
        if (x, 13) in m: p.calques['Tete'][(x, 13)] = 'h'
    for q in rect(38, 6, 42, 10): p.calques['Tete'][q] = 'g'
    for q in rect(39, 7, 41, 9): p.calques['Tete'][q] = 'E'
    p.calques['Tete'][(40, 8)] = 'A'
    for y in range(3, 12):
        if (31, y) in m: p.calques['Tete'][(31, y)] = 'c'


def tout_le_reste():
    armures(); armes(); costumes(); neegy(); tenues_plus(); tenues_nord()
    retouches_hd(); pop_culture()


# ===========================================================================
# LE NIVEAU DES GARDIENS (16/12, soir). Son verdict : « ça manque d'ombre, ça
# manque de trucs stylés, c'est pas du même niveau que les skins des
# gardiens ». Ce qui fait Leon et le Gardien : de l'équipement (sangles,
# poches, boucles, coutures, renforts), des matières qui tranchent (une sangle
# noire sur un gilet bleu, une boucle de métal qui brille), des ombres
# portées (sous le col, sous les bras, sous la ceinture, à l'entrejambe).
#
# Des matières FIXES communes, en lettres minuscules libres (k à x : aucune
# pièce ni le corps ne s'en servent ; a-j restent les deux emplacements) :
# ===========================================================================
FX = {
    # métal : l'éclat, le clair, le moyen, le sombre
    'k': '#f6f8fc', 'l': '#c3c8d2', 'm': '#868c99', 'n': '#4a4f5a',
    # or (boutons, boucles, galons)
    'o': '#fff2a8', 'p': '#e8b830', 'q': '#a8741a', 'r': '#5a3a0a',
    # sangle noire (nylon) : le reflet, la base, le creux
    's': '#5a5c66', 't': '#30323a', 'u': '#17181d',
    # cuir brun : clair, base, sombre
    'v': '#b07a48', 'w': '#7a4e2a', 'x': '#3e2410',
}


def fx(p, **en_plus):
    p.fixes.update(FX)
    p.fixes.update(en_plus)
    return p


def poser_si(px, q, t, dans=None):
    if dans is None or q in dans: px[q] = t


def sangle(px, pts, ramp='stu', larg=2, dans=None):
    """Une sangle de nylon le long d'une ligne brisée, `larg` pixels d'épais :
    le bord du haut éclairé, le bas dans le creux."""
    for (x, y) in chemin(pts):
        for k in range(larg):
            q = (x, y + k)
            if dans is not None and q not in dans: continue
            px[q] = ramp[0] if k == 0 else ramp[2] if k == larg - 1 and larg > 2 else ramp[1]


def sangle_v(px, pts, ramp='stu', larg=2, dans=None):
    """La même, verticale ou en biais : éclairée à gauche."""
    for (x, y) in chemin(pts):
        for k in range(larg):
            q = (x + k, y)
            if dans is not None and q not in dans: continue
            px[q] = ramp[0] if k == 0 else ramp[2] if k == larg - 1 else ramp[1]


def boucle(px, x, y, w=3, h=3, ramp='klmn', dans=None):
    """Une boucle de métal : le cadre, l'éclat en haut à gauche, le creux au milieu."""
    for j in range(h):
        for i in range(w):
            bord = i in (0, w - 1) or j in (0, h - 1)
            t = (ramp[1] if (i == 0 or j == 0) else ramp[2]) if bord else ramp[3]
            poser_si(px, (x + i, y + j), t, dans)
    poser_si(px, (x, y), ramp[0], dans)


def bouton(px, q, ramp='opq', dans=None):
    """Un bouton rond de 2 px : l'éclat dessus, l'ombre dessous."""
    poser_si(px, q, ramp[0], dans)
    poser_si(px, (q[0], q[1] + 1), ramp[2], dans)


def fermeture(px, x, y0, y1, dans=None, ramp='klmn'):
    """Une fermeture éclair : les dents qui alternent, le curseur en haut."""
    for y in range(y0, y1 + 1):
        poser_si(px, (x, y), ramp[1] if y % 2 else ramp[3], dans)
    poser_si(px, (x, y0 + 1), ramp[0], dans); poser_si(px, (x + 1, y0 + 1), ramp[2], dans)
    poser_si(px, (x + 1, y0 + 2), ramp[2], dans)


def poche(px, x0, y0, x1, y1, t=TONS, rabat=2, bouton_=None, dans=None):
    """Une poche plaquée : sa matière modelée (bord éclairé à gauche, ombre à
    droite et en bas), le rabat qui déborde et l'ombre qu'il pose dessous."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            q = (x, y)
            if dans is not None and q not in dans: continue
            if y < y0 + rabat:
                v = t[0] if y == y0 else t[1] if y < y0 + rabat - 1 else t[3]
                if x == x1: v = t[3]
            else:
                v = t[3] if (x == x1 or y == y1) else t[0] if x == x0 else t[2] if y == y0 + rabat else t[1]
            px[q] = v
    if bouton_:
        bouton(px, ((x0 + x1) // 2, y0 + rabat - 1), bouton_, dans)


def cotes(px, masque, t=TONS, sens='v'):
    """Un bord-côte tricoté : des côtes en relief (une claire, une sombre)."""
    for (x, y) in masque:
        if (x, y) not in px: continue
        k = x if sens == 'v' else y
        bas_ = (x, y + 1) not in masque
        px[(x, y)] = t[3] if bas_ else (t[1] if k % 2 else t[2])


POLICE5 = {   # des lettres serrées de 5 rangées (inventées pour tenir sur un torse)
    'P': ["XX", "XX", "X.", "X.", "X."], 'O': [".X.", "X.X", "X.X", "X.X", ".X."],
    'L': ["X.", "X.", "X.", "X.", "XX"], 'I': ["X", "X", "X", "X", "X"], 'C': [".X", "X.", "X.", "X.", ".X"],
    'E': ["XX", "X.", "XX", "X.", "XX"], '3': ["XX.", "..X", ".X.", "..X", "XX."], '1': [".X", "XX", ".X", ".X", ".X"],
    '7': ["XXX", "..X", ".X.", ".X.", ".X."], '0': [".X.", "X.X", "X.X", "X.X", ".X."],
}


def ecrire(px, x, y, mot, ton_, ombre=None, dans=None):
    """Un mot en lettres de 5 rangées ; `ombre` : le ton de son ombre portée
    (un pixel en bas à droite), pour qu'il se détache comme celui de Leon."""
    for c in mot:
        if c == ' ': x += 2; continue
        g = POLICE5[c]
        for j, rang in enumerate(g):
            for i, ch in enumerate(rang):
                if ch != 'X': continue
                q = (x + i, y + j)
                if ombre:
                    o = (q[0] + 1, q[1] + 1)
                    if (dans is None or o in dans) and px.get(o) != ton_: px[o] = ombre
                poser_si(px, q, ton_, dans)
        x += len(g[0]) + 1
    return x


def ao_torse(p, t=TONS, profondeur=2):
    """L'ombre portée des bras sur le torse : le bras proche cache la lumière
    du flanc (deux colonnes, l'aisselle au creux), le bras lointain plonge
    l'autre flanc dans le creux."""
    T = p.calques['Torse']
    for y in range(31, 50):
        for x in range(21, 21 + profondeur + 1):
            q = (x, y)
            if T.get(q, '.') in t[:2]: T[q] = t[3] if (y <= 34 and x <= 22) else t[2]
        for x in (39, 40):
            q = (x, y)
            if T.get(q, '.') in t[:3] and y >= 33: T[q] = t[3] if x == 40 else t[2]


def epaules_claires(p, t=TONS, x0=23, x1=31):
    """Le dessus des épaules prend la lumière (le plan tourné vers le haut)."""
    T = p.calques['Torse']
    for x in range(x0, x1 + 1):
        ys = [y for (xx, y) in T if xx == x]
        if not ys: continue
        y = min(ys)
        for k in (1, 2):
            q = (x, y + k)
            if T.get(q) == t[1]: T[q] = t[0]


def plis_ventre(p, t=TONS, bas=47):
    """Le tissu qui se tasse à la taille : de petits plis en V au-dessus de
    l'ourlet, et le bas du ventre qui tourne à l'ombre."""
    T = p.calques['Torse']
    for (a, b) in (((26, bas - 4), (28, bas - 1)), ((30, bas - 5), (31, bas - 2)), ((36, bas - 4), (34, bas - 1))):
        pli(T, [a, b], t)
    for x in range(24, 40):
        q = (x, bas - 1)
        if T.get(q) == t[1] and x > 28: T[q] = t[2]


def manches_hd(p, jusque=48, t=TONS, longues=True):
    """Les manches : la couture d'épaule, le pli du coude et les plis en
    accordéon au poignet (pour les longues), l'ombre de la manche sur la main."""
    B = p.calques['Bras']
    for (x, y) in list(B):
        if y == 34 and B.get((x, y), '.') in t[:3] and (x + y) % 2 == 0: B[(x, y)] = t[2]
    _plis_manches(B, jusque, t, longues)
    if longues and jusque >= 46:
        for (x, y) in list(B):
            if y == jusque and B[(x, y)] in t[:3]: B[(x, y)] = t[3]
        sous_manche(p, jusque)


def ombre_col(p, ys=(31, 32), t=TONS, x0=27, x1=36):
    T = p.calques['Torse']
    for i, y in enumerate(ys):
        for x in range(x0 + i, x1 + 1 - i):
            q = (x, y)
            if T.get(q, '.') in t[:2]: T[q] = t[2] if i else t[3]


def relief_haut(p, t=TONS, jusque=48, longues=True, bas=47, col=True):
    ao_torse(p, t)
    epaules_claires(p, t)
    plis_ventre(p, t, bas)
    _plis_buste(p.calques['Torse'], t, bas, ventre=False)
    manches_hd(p, jusque, t, longues)


def relief_bas(p, t=TONS, court=False, braguette=True, poches=True, bas_=70):
    """Un pantalon modelé : l'entrejambe dans le creux, la braguette piquée,
    les poches en biais, les plis de l'aine et des genoux, l'ourlet qui se
    tasse sur la chaussure."""
    J = p.calques['Jambes']
    for y in range(48, 54):
        for x in (31, 32, 33):
            q = (x, y)
            if q in J and J[q] in t[:3]: J[q] = t[3] if x == 32 or y >= 51 else t[2]
    if braguette:
        for y in range(48, 52): poser_si(J, (30, y), t[3] if y % 2 else t[2], J)
        poser_si(J, (31, 52), t[3], J)
    if poches:
        couture(J, [(24, 48), (26, 51)], t, pas=1)
        couture(J, [(39, 48), (38, 51)], t, pas=1)
    # les plis de l'aine, en éventail vers l'entrejambe
    pli(J, [(27, 52), (30, 50)], t, cote=(0, -1))
    pli(J, [(35, 51), (32, 50)], t, cote=(0, -1))
    if not court:
        # les genoux : un pli en Z sur chaque jambe
        pli(J, [(25, 58), (27, 57), (29, 59)], t, cote=(0, -1))
        pli(J, [(35, 58), (37, 57), (38, 59)], t, cote=(0, -1))
        # le bas qui se tasse : deux plis en biais au-dessus de l'ourlet
        pli(J, [(25, bas_ - 4), (28, bas_ - 3)], t, cote=(0, -1))
        pli(J, [(35, bas_ - 5), (37, bas_ - 4)], t, cote=(0, -1))


def denim(px, masque, t=TONS):
    """Le sergé du jean : de fines diagonales plus sombres dans la lumière et
    la base (jamais sur le trait), une sur trois."""
    for (x, y) in masque:
        if px.get((x, y)) == t[1] and (x - y) % 3 == 0 and (x + y) % 2 == 0: px[(x, y)] = t[2]
        elif px.get((x, y)) == t[0] and (x - y) % 3 == 0: px[(x, y)] = t[1]


def retouches_hd():
    H_, V_, B_ = PIECES['haut'], PIECES['veste'], PIECES['bas']
    # --- LES HAUTS -----------------------------------------------------------
    p = fx(H_['tshirt'])
    ao_torse(p); epaules_claires(p); plis_ventre(p)
    p = fx(H_['debardeur'])
    T = p.calques['Torse']
    ao_torse(p); plis_ventre(p)
    _plis_buste(T, ventre=True)
    for (x, y) in list(T):
        if T[(x, y)] in TONS[:3] and _bord(T, (x, y)) and y < 40: T[(x, y)] = 'd'
    ombre_peau(p, 'Torse', [[(x, 34) for x in (24, 25, 38, 39)]])
    # CHEMISE : le col pointu, la patte boutonnée (boutons nacrés), la poche
    # de poitrine à rabat, les poignets boutonnés, le pli du dos
    p = fx(H_['chemise'])
    T = p.calques['Torse']
    relief_haut(p)
    for y in range(31, 47):
        poser_si(T, (30, y), 'c', T); poser_si(T, (31, y), 'b', T); poser_si(T, (32, y), 'd', T)
        if y % 3 == 1: bouton(T, (31, y), 'kll'[:1] + 'lm', T)
    poche(T, 34, 35, 37, 39, rabat=2, dans=T)
    p.motif('Torse', 29, 26, "aab   baa").motif('Torse', 30, 26, "abbc cbbd").motif('Torse', 31, 27, "dd   dd")
    for q in list(p.calques['Bras']):
        if q[1] == 45: p.calques['Bras'][q] = 'f'
        if q[1] == 47 and q[0] in (17, 43): p.calques['Bras'][q] = 'k'
    # POLO : le col côtelé, la patte et ses deux boutons, le petit disque brodé
    p = fx(H_['polo'])
    T = p.calques['Torse']
    relief_haut(p, jusque=38, longues=False)
    for y in range(31, 37): poser_si(T, (30, y), 'd', T); poser_si(T, (31, y), 'b', T); poser_si(T, (32, y), 'c', T)
    bouton(T, (31, 32), 'kln', T); bouton(T, (31, 34), 'kln', T)
    p.motif('Torse', 29, 26, "ffg   gff").motif('Torse', 30, 26, "fgghi ihhg").motif('Torse', 31, 27, "hi   ii")
    logo_disque(p, 'Torse', 35, 35, dedans=T)
    _ourlet_manches(p, {q for q in p.calques['Bras'] if q[1] <= 38}, 37, 38)
    # PULL : la torsade au milieu, la maille, les côtes au col, poignets, taille
    p = fx(H_['pull'])
    T = p.calques['Torse']
    relief_haut(p, bas=46)
    for y in range(33, 46):
        for x, ph in ((29, 0), (33, 2)):
            k = (y + ph) % 4
            poser_si(T, (x, y), 'a' if k == 0 else 'd' if k == 2 else 'b', T)
            poser_si(T, (x + 1, y), 'c' if k in (1, 2) else 'b', T)
    for (x, y) in list(T):
        if T[(x, y)] == 'b' and (x + 2 * y) % 5 == 0: T[(x, y)] = 'c'
    cotes(T, {q for q in T if q[1] >= 47})
    cotes(p.calques['Bras'], {q for q in p.calques['Bras'] if q[1] >= 46}, t=SEC)
    # SWEAT : la capuche bordée, les cordons à embouts, la poche kangourou
    # piquée, les côtes en bas et aux poignets
    p = fx(H_['sweat'])
    T = p.calques['Torse']
    relief_haut(p, bas=46)
    for y in (31, 32, 33, 34, 35, 36):
        for x in (29, 33): poser_si(T, (x, y), 'A' if y < 35 else 'B', T)
    for x in (29, 33): poser_si(T, (x, 37), 'm', T); poser_si(T, (x, 38), 'n', T)
    for y in range(40, 46):
        poser_si(T, (26 - (y - 40) // 3, y), 'd', T); poser_si(T, (37 + (y - 40) // 3, y), 'd', T)
    for x in range(26, 38): poser_si(T, (x, 41), 'c', T)
    for y in (42, 43, 44): poser_si(T, (26 - (y - 40) // 3 + 1, y), 'd', T); poser_si(T, (37 + (y - 40) // 3 - 1, y), 'd', T)
    cotes(T, {q for q in T if q[1] >= 47})
    cotes(p.calques['Bras'], {q for q in p.calques['Bras'] if q[1] >= 46})
    # HAUT TACTIQUE : les empiècements renforcés, la poche de bras zippée, la
    # bande velcro de poitrine, le col montant
    p = fx(H_['tactique'])
    T, B = p.calques['Torse'], p.calques['Bras']
    relief_haut(p)
    for y in range(30, 47): poser_si(T, (31, y), 'h' if y % 2 else 'i', T)
    for (x, y) in list(T):
        if y in (37, 38) and T[(x, y)] in 'gabc': T[(x, y)] = 'g' if y == 37 else 'i'
    for x in range(34, 39): poser_si(T, (x, 33), 'f', T); poser_si(T, (x, 34), 'h', T)
    poche(B, 16, 35, 19, 39, t=SEC, rabat=1, dans=B)
    poche(B, 42, 35, 45, 38, t=SEC, rabat=1, dans=B)
    for (x, y) in list(B):
        if y in (38, 39) and (x, y) not in rect(16, 35, 19, 39) and (x, y) not in rect(42, 35, 45, 38): B[(x, y)] = 'h'
    p.motif('Torse', 29, 28, "fffgg").motif('Torse', 30, 27, "hhh hhh")
    # CHEMISE ET CRAVATE : la cravate nouée, rayée en biais, la pince
    p = fx(H_['chemise_cravate'])
    T = p.calques['Torse']
    relief_haut(p)
    for (x, y) in list(T):
        if T[(x, y)] in 'fgh' and (x + y) % 4 == 0: T[(x, y)] = 'j' if T[(x, y)] != 'f' else 'h'
    p.motif('Torse', 30, 30, "fgh").motif('Torse', 31, 30, "ghi")
    for x in (30, 31, 32): poser_si(T, (x, 38), 'l' if x < 32 else 'm', T)
    # CHEMISE D'UNIFORME : les pattes d'épaule, deux poches à rabat, le
    # badge doré qui brille, la patte boutonnée
    p = fx(H_['uniforme'])
    T, B = p.calques['Torse'], p.calques['Bras']
    relief_haut(p)
    poche(T, 24, 35, 28, 39, rabat=2, bouton_='opq', dans=T)
    poche(T, 34, 37, 37, 41, rabat=2, bouton_='opq', dans=T)
    for q, v in (((35, 33), 'o'), ((36, 33), 'p'), ((35, 34), 'p'), ((36, 34), 'q'), ((37, 34), 'p'), ((36, 35), 'q'), ((37, 33), 'q')): T[q] = v
    for y in range(32, 47, 3): bouton(T, (32, y), 'lmn', T)
    for (x, y) in list(B):
        if y in (31, 32) and B[(x, y)] in 'abcg': B[(x, y)] = 'f' if y == 31 else 'h'
    # COMBINAISON NÉON : les lignes lumineuses ont leur halo
    p = fx(H_['neon'])
    T = p.calques['Torse']
    relief_haut(p)
    for (x, y) in list(T):
        if T[(x, y)] in 'fg':
            for dx in (-1, 1):
                q = (x + dx, y)
                if T.get(q, '.') in ('b', 'c', 'd'): T[q] = 'j'
    # MAILLOT DU CLUB : le numéro ombré, les panneaux de côté piqués, le col en V
    p = fx(H_['maillot'])
    T, B = p.calques['Torse'], p.calques['Bras']
    ao_torse(p); epaules_claires(p); plis_ventre(p); _plis_buste(T, ventre=False)
    for y in range(31, 47):
        for x in (24, 39):
            if T.get((x + 1, y), '.') in TONS[:3]: poser_si(T, (x + 1, y), 'd' if y % 2 else 'c', T)
    for (x, y) in list(T):
        if T[(x, y)] == 'A':
            o = (x + 1, y + 1)
            if T.get(o, '.') in TONS[:3]: T[o] = 'd'
    _ourlet_manches(p, {q for q in B if q[1] <= 38}, 37, 38)
    # CHEMISE HAWAÏENNE : le col cranté, les boutons, les plis
    p = fx(H_['hawai'])
    T = p.calques['Torse']
    relief_haut(p, jusque=38, longues=False)
    for y in (36, 40, 44): bouton(T, (32, y), 'kl' + 'm', T)
    p.motif('Torse', 29, 27, "dc").motif('Torse', 30, 27, "cbd").motif('Torse', 29, 35, "cd").motif('Torse', 30, 34, "dbc")
    sous_manche(p, 38)
    # HAUT TECHWEAR : le harnais en vraie sangle, sa boucle centrale, les
    # poches de manche, la fermeture en biais
    p = fx(H_['techwear'])
    T, B = p.calques['Torse'], p.calques['Bras']
    relief_haut(p)
    for y in range(30, 47):
        for x in (int(25 + (y - 30) * .7), int(38 - (y - 30) * .7)):
            poser_si(T, (x, y), 'f', T); poser_si(T, (x + 1, y), 'g', T); poser_si(T, (x + 2, y), 'u', T)
    boucle(T, 30, 40, 4, 3, dans=T)
    fermeture(T, 35, 30, 37, dans=T)
    for (x, y) in list(B):
        if y in (42, 43): B[(x, y)] = 'g' if y == 42 else 'i'
    poche(B, 16, 35, 19, 38, rabat=1, dans=B)
    # MAILLOT RAYÉ : les rayures suivent le modelé, col et poignets côtelés
    p = fx(H_['raye'])
    ao_torse(p, t=TONS); ao_torse(p, t=SEC); plis_ventre(p); plis_ventre(p, SEC)
    _ourlet_manches(p, {q for q in p.calques['Bras'] if q[1] <= 38}, 37, 38, t=SEC)

    # --- LES VESTES ---------------------------------------------------------
    # VESTE : les revers à cran, la poche de poitrine, les poches à rabat,
    # deux boutons, la doublure dans l'ombre
    p = fx(V_['veste'])
    T = p.calques['Torse']
    relief_haut(p, bas=48)
    for (x, y) in list(T):
        if T[(x, y)] == 'g': T[(x, y)] = 'h' if x < 31 else 'i'
    for y in range(31, 40):
        for x in (27 + (y - 31) // 3, 35 - (y - 31) // 3):
            poser_si(T, (x, y), 'a' if x < 31 else 'c', T); poser_si(T, (x + (1 if x < 31 else -1), y), 'd', T)
    poche(T, 23, 42, 27, 44, rabat=1, dans=T); poche(T, 35, 42, 39, 44, rabat=1, dans=T)
    for x in (35, 36, 37): poser_si(T, (x, 34), 'd', T)
    bouton(T, (29, 41), 'cde', T); bouton(T, (29, 45), 'cde', T)
    # BLOUSON (bombers) : la fermeture, la poche de manche zippée, les côtes,
    # les plis bouffants
    p = fx(V_['blouson'])
    T, B = p.calques['Torse'], p.calques['Bras']
    relief_haut(p, bas=47)
    fermeture(T, 31, 31, 47, dans=T)
    for (a, b) in (((23, 36), (27, 38)), ((37, 36), (40, 39)), ((24, 42), (28, 43)), ((35, 42), (39, 43))): pli(T, [a, b])
    for x in range(16, 20): poser_si(B, (x, 36), 'd', B)
    for q, v in (((17, 37), 'l'), ((18, 37), 'm'), ((17, 38), 'n')): poser_si(B, q, v, B)
    cotes(T, {q for q in T if q[1] >= 48}, t=SEC); cotes(B, {q for q in B if q[1] >= 46}, t=SEC)
    # MANTEAU : les grands revers, la ceinture nouée, les boutons de corne
    p = fx(V_['manteau'])
    T = p.calques['Torse']
    relief_haut(p, bas=48)
    for y in range(31, 42):
        for x in (27 + (y - 31) // 3,):
            poser_si(T, (x, y), 'a', T); poser_si(T, (x + 1, y), 'd', T)
        x = 35 - (y - 31) // 3
        poser_si(T, (x, y), 'c', T); poser_si(T, (x - 1, y), 'd', T)
    for (x, y) in list(T):
        if y >= 50 and T[(x, y)] in 'ab' and (x in (24, 25, 38, 39) or (x + y) % 9 == 0): T[(x, y)] = 'c'
    for y in range(50, 63): poser_si(T, (29, y), 'd', T); poser_si(T, (34, y), 'd', T)
    for (x, y) in ((28, 38), (28, 42)): bouton(T, (x, y), 'vwx', T)
    # PERFECTO : la fermeture en biais en vrai métal, les revers cloutés, la
    # ceinture à boucle, les poches zippées, le cuir qui brille
    p = fx(V_['perfecto'])
    T, B = p.calques['Torse'], p.calques['Bras']
    relief_haut(p, bas=47)
    for y in range(31, 48):
        x = int(27 + (y - 31) * .35)
        poser_si(T, (x, y), 'l' if y % 2 else 'n', T)
    for q in ((24, 34), (25, 36), (37, 34), (38, 36)): rivet(T, q, 'k', 'n')
    for (x, y) in list(T):
        if y in (45, 46): T[(x, y)] = 'b' if y == 45 else 'd'
    boucle(T, 37, 44, 3, 3, dans=T)
    sangle(T, [(24, 40), (28, 39)], 'lln', 1, dans=T)
    for (x, y) in list(B):
        if y in (46, 47) and B[(x, y)] in 'abc': B[(x, y)] = 'm' if (x + y) % 2 else 'n'
    # SURVÊTEMENT : la fermeture, les bandes ombrées sur les manches et le col
    p = fx(V_['survetement'])
    T, B = p.calques['Torse'], p.calques['Bras']
    relief_haut(p, bas=47)
    fermeture(T, 31, 30, 47, dans=T)
    for (x, y) in list(B):
        if B[(x, y)] == 'f':
            B[(x, y)] = 'f' if x < 30 and y < 42 else 'g'
    cotes(T, {q for q in T if q[1] >= 47}, t=SEC)
    # GILET : la patte boutonnée, deux poches passepoilées, la ceinture du dos
    p = fx(V_['gilet'])
    T = p.calques['Torse']
    ao_torse(p); plis_ventre(p)
    for y in range(36, 49): poser_si(T, (30, y), 'd', T)
    for y in (40, 43, 46): bouton(T, (31, y), 'opq', T)
    for x in range(24, 28): poser_si(T, (x, 43), 'd', T)
    for x in range(35, 39): poser_si(T, (x, 43), 'd', T)
    for (x, y) in list(T):
        if _bord(T, (x, y)) and T[(x, y)] in 'abc' and 33 <= y <= 39: T[(x, y)] = 'g'
    # KIMONO : le croisé bordé, la ceinture large nouée, les manches qui pendent
    p = fx(V_['kimono'])
    T, B = p.calques['Torse'], p.calques['Bras']
    relief_haut(p, jusque=44, longues=False, bas=48)
    for (x, y) in list(B):
        if y >= 42 and B[(x, y)] in 'abc' and (x + y) % 3 == 0: B[(x, y)] = 'c'
    for q, v in (((37, 45), 'f'), ((38, 46), 'g'), ((38, 47), 'h'), ((37, 48), 'i')): T[q] = v
    # DOUDOUNE : de vrais boudins (le reflet en haut, l'ombre sous la couture),
    # la fermeture, le col montant matelassé
    p = fx(V_['doudoune'])
    T, B = p.calques['Torse'], p.calques['Bras']
    ao_torse(p)
    for px, seams in ((T, (29, 33, 37, 41, 45)), (B, (35, 39, 43))):
        for (x, y) in list(px):
            if px[(x, y)] not in 'abc': continue
            if y in seams: px[(x, y)] = 'd'
            elif y - 1 in seams or y == 30:
                px[(x, y)] = 'a' if px[(x, y)] in 'ab' else 'b'
            elif y + 1 in seams: px[(x, y)] = 'c'
    fermeture(T, 31, 29, 49, dans=T)
    sous_manche(p, 48)
    # TEDDY : les pressions dorées, la grosse lettre en feutre ombrée, les
    # bords rayés, la poche passepoilée en cuir
    p = fx(V_['teddy'])
    T, B = p.calques['Torse'], p.calques['Bras']
    ao_torse(p); plis_ventre(p); manches_hd(p, t=SEC)
    for y in range(32, 48, 3): bouton(T, (31, y), 'opq', T)
    for (x, y) in list(T):
        if T[(x, y)] == 'f':
            o = (x + 1, y + 1)
            if T.get(o, '.') in 'abc': T[o] = 'e'
    for y in range(41, 46): poser_si(T, (25 + (y - 41) // 2, y), 'v' if y == 41 else 'w', T)
    for (x, y) in list(T):
        if y == 47 and T[(x, y)] in 'abcd': T[(x, y)] = 'f'
    for (x, y) in list(B):
        if y == 45 and B[(x, y)] in 'fghi': B[(x, y)] = 'a'
    # TRENCH : les épaulettes boutonnées, le rabat de poitrine, la double
    # rangée de boutons, la ceinture à boucle, les pans qui s'ouvrent
    p = fx(V_['trench'])
    T, B = p.calques['Torse'], p.calques['Bras']
    relief_haut(p, bas=49)
    for (x, y) in list(B):
        if y in (31, 32) and B[(x, y)] in 'abc': B[(x, y)] = 'a' if y == 31 else 'd'
    for x in range(34, 39): poser_si(T, (x, 33), 'c', T); poser_si(T, (x, 34), 'd', T)
    for y in (36, 40): bouton(T, (28, y), 'vwx', T); bouton(T, (34, y), 'vwx', T)
    boucle(T, 30, 43, 4, 3, ramp='vwxx', dans=T)
    for y in range(49, 62): poser_si(T, (31, y), 'e', T); poser_si(T, (30, y), 'c', T)
    for (x, y) in list(B):
        if y in (44, 45) and B[(x, y)] in 'abc': B[(x, y)] = 'g' if y == 44 else 'h'
    # CIRÉ : les pressions en métal, le col relevé dans l'ombre, la matière qui brille
    p = fx(V_['cire'])
    T = p.calques['Torse']
    relief_haut(p, bas=48)
    for (x, y) in list(T):
        if T[(x, y)] == 'D': T[(x, y)] = 'l'
        elif T[(x, y)] == 'a' and (x + y) % 4 == 0: T[(x, y)] = 'k'
    # VESTE DE COSTUME : les revers en pointe, la boutonnière, les poches
    p = fx(V_['costume'])
    T = p.calques['Torse']
    relief_haut(p, bas=48)
    poche(T, 23, 43, 27, 44, rabat=1, dans=T); poche(T, 35, 43, 39, 44, rabat=1, dans=T)
    bouton(T, (29, 42), 'hij', T)

    # --- LES BAS ------------------------------------------------------------
    p = fx(B_['jean'])
    J = p.calques['Jambes']
    m = set(J)
    relief_bas(p)
    denim(J, m)
    for (x, y) in m:   # les surpiqûres dorées (le fil du jean)
        if (x == 26 and 50 <= y <= 68 and y % 2) or (y == 69 and x % 2): J[(x, y)] = 'q' if J[(x, y)] != 'e' else 'e'
    couture(J, [(24, 49), (27, 51)], pas=1)
    for q in ((25, 49), (38, 49)): rivet(J, q, 'k', 'm')
    for x in range(22, 42):
        if (x, 47) in J and x in (24, 29, 35, 40): J[(x, 46)] = 'b'; J[(x, 47)] = 'c'
    p = fx(B_['short'])
    J = p.calques['Jambes']
    relief_bas(p, court=True)
    for (x, y) in list(J):
        if y == 55 and J[(x, y)] in 'abc': J[(x, y)] = 'a'
        if y == 57: J[(x, y)] = 'd'
    ombre_peau(p, 'Jambes', [[q for q in M_JAMBES() if q[1] == 58], [q for q in M_JAMBES() if q[1] == 59]])
    p = fx(B_['jogging'])
    J = p.calques['Jambes']
    relief_bas(p, braguette=False)
    for (x, y) in ((30, 47), (31, 48), (32, 49), (33, 47), (33, 48), (32, 50)): poser_si(J, (x, y), 'k' if y == 47 else 'l', J)
    for (x, y) in list(J):
        if J[(x, y)] == 'f' and y > 52: J[(x, y)] = 'f' if y < 62 else 'g'
        if y in (64, 65) and J[(x, y)] in 'abc' and (x + y) % 2: J[(x, y)] = 'c'
    p = fx(B_['cargo'])
    J = p.calques['Jambes']
    relief_bas(p)
    poche(J, 21, 53, 25, 58, rabat=2, bouton_='lmn', dans=J)
    poche(J, 37, 53, 41, 58, rabat=2, bouton_='lmn', dans=J)
    for (x, y) in list(J):
        if y in (66, 67) and J[(x, y)] in 'abc': J[(x, y)] = 'c' if (x + y) % 2 else 'd'
    for x in (24, 29, 35, 40): poser_si(J, (x, 46), 'b', J); poser_si(J, (x, 47), 'c', J)
    p = fx(B_['costume'])
    J = p.calques['Jambes']
    relief_bas(p, poches=True)
    for (x, y) in list(J):
        if J[(x, y)] == 'a' and x in (27, 36): J[(x, y)] = 'a'
        elif x in (28, 37) and y >= 49 and J[(x, y)] in 'bc': J[(x, y)] = 'c'
    p = fx(B_['treillis'])
    J = p.calques['Jambes']
    relief_bas(p)
    for (x, y) in list(J):   # le camouflage, en taches de couleur 2
        if J[(x, y)] in 'abc' and math.sin(x * .9 + y * .45) + math.cos(y * .7 - x * .3) > 1.05:
            J[(x, y)] = 'fgh'['abc'.index(J[(x, y)])]
    poche(J, 21, 52, 25, 56, rabat=2, dans=J)
    sangle(J, [(24, 66), (30, 66)], larg=2, dans=J); sangle(J, [(34, 66), (39, 66)], larg=2, dans=J)
    p = fx(B_['jupe'])
    J = p.calques['Jambes']
    for (x, y) in list(J):
        if J[(x, y)] in 'ab' and y >= 49:
            k = (x - 18) % 4
            J[(x, y)] = 'a' if k == 1 else 'b' if k == 2 else J[(x, y)]
    for (x, y) in list(J):
        if y == 58: J[(x, y)] = 'd' if x % 4 == 2 else 'c'
    ombre_peau(p, 'Jambes', [[q for q in M_JAMBES() if q[1] == 59], [q for q in M_JAMBES() if q[1] == 60]])
    p = fx(B_['baggy'])
    J = p.calques['Jambes']
    m = set(J)
    relief_bas(p)
    denim(J, m)
    for (x, y) in list(J):
        if y in (62, 63) and J[(x, y)] in 'ab' and x % 3: J[(x, y)] = 'c' if y == 63 else 'a'
    p = fx(B_['techpant'])
    J = p.calques['Jambes']
    relief_bas(p)
    for (x, y) in list(J):
        if y in (54, 60) and J[(x, y)] == 'g': J[(x, y)] = 'f'
        if y in (55, 61) and J[(x, y)] in 'abcd' and (x, y - 1) in J and J[(x, y - 1)] in 'fg': J[(x, y)] = 'i'
    for y in (53, 59): boucle(J, 23, y, 3, 3, dans=J); boucle(J, 37, y, 3, 3, dans=J)
    poche(J, 36, 62, 39, 66, rabat=1, dans=J)
    for p in (B_['jean'], B_['cargo'], B_['costume'], B_['treillis'], B_['baggy'], B_['techpant'], B_['short']):
        J = p.calques['Jambes']
        boucle(J, 30, 46, 3, 2, dans=J)


# ===========================================================================
# LES TENUES DE PERSONNAGES (16/12, soir) : « fais des outfits, même des
# personnages qu'on a déjà ». Chaque ensemble est UN personnage, reconnaissable
# d'un coup d'œil (silhouette, couleurs, accessoires) : ceux du roster d'abord,
# puis des héros d'animé, de science-fiction et de jeu vidéo. Jamais de logo ni
# d'emblème recopié : une plaque nue sur le bandeau, un badge lisse…
# Tout est disponible dès la création.
# ===========================================================================
def nouveau(cat, id, nom, couleurs, **k):
    return fx(piece(cat, id, nom, couleurs, **k))


def visage_zone():
    return {q for q in M_TETE() if q[1] >= 17 and q[0] >= 24}


def tete_pleine(marge=1):
    """Le volume d'un casque intégral : le crâne élargi et tout le visage."""
    return dilater(CRANE, marge) | dilater({q for q in M_TETE() if q[1] <= 28}, marge - 1 if marge > 1 else 0)


def sous_casque(x, y):
    return (x, y) in dilater(CRANE, 5) and y <= 26


def capuche_base(p, oreilles=None, dos_x=19):
    """Une capuche de peluche : le crâne couvert, le visage dans l'ouverture
    bordée, la capuche qui tombe sur la nuque."""
    m = {q for q in dilater(CRANE, 2) if q[1] <= 27} | rect(dos_x, 18, 25, 28)
    ouverture = {q for q in M_TETE() if q[1] >= 15 and q[0] >= 25}
    m -= ouverture
    m -= {q for q in m if q[0] >= 41 and q[1] >= 15}
    p.poser('Tete', ombrer(m, largeur=.32, reflet=2))
    T = p.calques['Tete']
    for q in list(T):   # la bordure de l'ouverture, en couleur 2, bombée
        if any((q[0] + dx, q[1] + dy) in ouverture for dx, dy in ((1, 0), (0, 1), (1, 1))) and q[1] >= 13:
            T[q] = 'g' if q[1] < 20 else 'h'
    ombre_frange(p, {q for q in m if q[1] <= 16}, profondeur=2, x_min=25)
    return m


def bottes(id, nom, couleurs, y0=63, revers=False, lacets=False, bande=None, bout=4, **k):
    """Des bottes : la tige jusqu'au genou (y0), le revers ou la bande de
    couleur 2 en haut, le pli de cheville, le bout ciré, le talon."""
    p = nouveau('chaussures', id, nom, couleurs, fixes={'A': '#16161a', 'B': '#2c2c32'}, **k)
    for dessus, sem in _chaussure(y0, bout, semelle=2):
        px = ombrer(dessus, largeur=.3, reflet=2)
        ys = lambda y: sorted(x for x, yy in dessus if yy == y)
        x0, x1 = ys(y0)[0], ys(y0)[-1]
        if revers:
            for q in dessus:
                if q[1] <= y0 + 2: px[q] = 'f' if q[1] == y0 else 'g' if q[0] < x1 - 1 else 'h'
            for x in range(x0, x1 + 1): px[(x, y0 + 3)] = 'i'
        if bande:
            for q in dessus:
                if q[1] in bande: px[q] = 'g' if q[0] < x1 - 1 else 'h'
        pli(px, [(x0 + 1, 71), (x1 - 1, 70)])
        pli(px, [(x0 + 1, 73), (x1, 72)])
        if lacets:
            for y in range(y0 + 1, 74, 2):
                xf = ys(y)[-1] - 1 if ys(y) else None
                if xf: px[(xf, y)] = 'l'
        bt = max(x for x, y in dessus)
        px[(bt - 2, 75)] = 'k'; px[(bt - 1, 75)] = 'a'
        for q in sem: px[q] = 'A' if q[1] == 77 else 'B' if q[0] % 3 else 'A'
        p.poser('Pieds', px)
    return p


def combinaison(p, haut=29, ampleur_j=1, pieds=False, largeur=.3):
    """Une combinaison d'une pièce : le buste, les manches, les jambes."""
    b, m = _buste(haut=haut, bas=47), _manches()
    _poser_haut(p, b, m, largeur)
    j = _jambes(ampleur=ampleur_j)
    p.poser('Jambes', ombrer(j, largeur=largeur))
    relief_haut(p)
    relief_bas(p, poches=False, braguette=False)
    if pieds:
        for dessus, sem in _chaussure(70, 4, semelle=1):
            p.poser('Pieds', ombrer(dessus | sem, largeur=.3))
    return b, m, j


def tenues_personnages():
    TEN = {'A': '#ffffff', 'B': '#dfe2e8', 'C': '#a9aebb', 'D': '#6a6f7c'}

    # ---------------------------------------------------------------------
    # COIFFURES qui manquaient
    # ---------------------------------------------------------------------
    # LE POIREAU (Cyberleek) : le fût blanc plaqué, les feuilles vertes en éventail
    fut = calotte(14, 22)
    feuilles = pics([(24, 9, -125), (28, 6, -100), (32, 6, -80), (36, 8, -60)], 13, 5.2) | pics([(30, 7, -92)], 16, 4)
    p = coiffure('poireau', 'Poireau', '#4ab83a', tete=feuilles | fut, sens='arriere', pas=4)
    p.fixes.update({'A': '#f8faee', 'B': '#dfe6cf', 'C': '#aab597', 'D': '#6e7a5c'})
    T = p.calques['Tete']
    for q in fut:
        if q in T and q not in feuilles or (q in T and q[1] >= 10):
            T[q] = {'a': 'A', 'b': 'A', 'c': 'B', 'd': 'C', 'e': 'D'}.get(T[q], T[q])
    for q in list(T):
        if T[q] in 'AB' and (q[0] + q[1]) % 4 == 0 and q[1] < 14: T[q] = 'B'
    # LES PICS DE COMBATTANT (Goku) : de grandes mèches noires en étoile, la frange en pointes
    gk = calotte(14, 22) | pics([(20, 15, -175), (21, 11, -150), (24, 7, -125), (28, 5, -100), (33, 5, -75), (37, 7, -50),
                                  (40, 11, -25), (19, 19, 160)], 12, 5.4) \
        | pics([(31, 12, 75), (35, 12, 60), (38, 13, 85), (28, 12, 100)], 6, 3.4)
    coiffure('combattant', 'Pics de combattant', '#16141a', tete=gk - OREILLE, sens='arriere', pas=4)
    # LES COUETTES INTERMINABLES (la chanteuse virtuelle) : deux longues queues
    # jusqu'aux mollets, une frange droite, les attaches
    cl = calotte(14, 22) | poly([(31, 9), (42, 12), (42, 19), (39, 18), (36, 15), (33, 16), (31, 13)])
    cl_d = meche([(20, 9), (13, 16), (10, 30), (11, 46), (14, 62)], 2.8) | meche([(42, 8), (49, 15), (52, 30), (51, 46), (48, 60)], 2.8)
    p = coiffure('couettes_longues', 'Couettes interminables', '#35c8c0', tete=cl, dos=cl_d, sens='bas', pas=3)
    p.couleurs[1] = '#e8392f'
    for q in rect(18, 8, 22, 11) | rect(41, 7, 45, 10): p.calques['Dos'][q] = 'h' if q[1] > 8 else 'g'

    # LA MOUSTACHE DE PLOMBIER : épaisse, en deux boudins
    p = nouveau('pilosite', 'moustache_plombier', 'Moustache de plombier', ('#2a1c12', '#000000'))
    p.poser('Tete', ombrer(ellipse(32.5, 25, 3.2, 1.8) | ellipse(37.5, 25, 3.2, 1.8) | rect(31, 24, 39, 25), largeur=.3, reflet=1))

    # ---------------------------------------------------------------------
    # BANDEAUX
    # ---------------------------------------------------------------------
    tour = {q for q in dilater(CRANE, 1) if 13 <= q[1] <= 15}
    p = nouveau('bandeau', 'plaque', 'Bandeau à plaque', ('#1e1e28', '#2a2a36'))
    p.poser('Tete', ombrer(tour, largeur=.25))
    for q in rect(30, 12, 40, 16):     # la plaque de métal, nue (aucun symbole)
        bord = q[0] in (30, 40) or q[1] in (12, 16)
        p.calques['Tete'][q] = 'n' if bord else ('k' if q[1] == 13 and q[0] < 34 else 'l' if q[1] <= 14 else 'm')
    for x in (31, 39): p.calques['Tete'][(x, 13)] = 'm'; p.calques['Tete'][(x, 15)] = 'm'
    p.poser('Dos', ombrer(meche([(20, 14), (13, 17), (9, 21)], 1.1) | meche([(20, 15), (15, 21), (13, 27)], 1.1), largeur=.4))
    p = nouveau('bandeau', 'bandeau_yeux', 'Bandeau sur les yeux', ('#16161c', '#2a2a36'))
    band = {q for q in dilater(CRANE, 1) if 18 <= q[1] <= 22} | rect(25, 18, 42, 22)
    p.poser('Tete', ombrer(band, largeur=.3))
    for x in range(26, 42): p.calques['Tete'][(x, 19)] = 'a' if x % 5 else 'b'

    # ---------------------------------------------------------------------
    # CHAPEAUX : les capuches de peluche, le bonnet du héros en vert
    # ---------------------------------------------------------------------
    p = nouveau('chapeau', 'capuche_loup', 'Capuche de loup', ('#e8eaee', '#c8302a'), cache=sous_casque)
    capuche_base(p)
    for o in (poly([(23, 8), (28, 6), (24, 0)]), poly([(31, 6), (36, 7), (34, 0)])):
        p.poser('Tete', ombrer(o, largeur=.3, reflet=1))
        for q in o:
            if q[1] >= 3 and (q[0] - 1, q[1]) in o and (q[0] + 1, q[1]) in o: p.calques['Tete'][q] = 'i'
    museau = ellipse(41.5, 14.5, 4.5, 2.6)
    p.poser('Tete', ombrer(museau, largeur=.35, reflet=1))
    for q in ((45, 13), (46, 13), (45, 14)): p.calques['Tete'][q] = 'u'
    for x in range(36, 46): p.calques['Tete'][(x, 16)] = 'e' if x % 2 else 'A'
    p.fixes.update(TEN)
    p = nouveau('chapeau', 'capuche_dino', 'Capuche de dino', ('#4ac03a', '#e03a2a'), cache=sous_casque)
    capuche_base(p)
    museau = ellipse(41, 12.5, 6, 4.2)
    p.poser('Tete', ombrer(museau, largeur=.3, reflet=2))
    for q in ((45, 12), (46, 12)): p.calques['Tete'][q] = 'd'       # les narines
    for cx in (33.5, 38.5):                                       # les gros yeux sur le dessus
        oe = ellipse(cx, 6, 2.6, 3.2)
        for q in oe: p.calques['Tete'][q] = 'A' if not _bord(oe, q) else 'C'
        p.calques['Tete'][(int(cx) + 1, 6)] = 'u'; p.calques['Tete'][(int(cx) + 1, 7)] = 'u'
    for y0 in (11, 15, 19):                                        # les piquants rouges dans le dos
        p.poser('Tete', secondaire(ombrer(poly([(19, y0), (15, y0 + 2), (19, y0 + 4)]), largeur=.4)))
    p.fixes.update(TEN)
    p = nouveau('chapeau', 'bonnet_pointu', 'Bonnet pointu', ('#3a9a3a', '#2a6a2a'), cache=lambda x, y: (x, y) in dilater(CRANE, 4) and y <= 13)
    m = {q for q in dilater(CRANE, 1) if q[1] <= 13} | poly([(22, 6), (25, 12), (16, 24), (11, 30), (12, 27)])
    p.poser('Tete', ombrer(m, largeur=.3, reflet=2))
    for x in range(20, 44):
        if (x, 13) in m: p.calques['Tete'][(x, 13)] = 'd'
    pli(p.calques['Tete'], [(23, 9), (18, 18)], fort=True)
    pli(p.calques['Tete'], [(30, 5), (24, 11)])

    # ---------------------------------------------------------------------
    # MASQUES ET CASQUES
    # ---------------------------------------------------------------------
    p = nouveau('masque', 'larmes', 'Larmes de bébé', ('#8fd8e8', '#ffffff'))
    for x, y0, y1 in ((29, 23, 29), (30, 23, 27), (37, 23, 28)):
        for y in range(y0, y1 + 1): p.calques['Tete'][(x, y)] = 'a' if y == y0 else 'b' if y < y1 else 'c'
    for q in ((28, 18), (29, 17), (37, 17), (38, 18)): p.calques['Tete'][q] = 'L'
    p = nouveau('masque', 'groin', 'Masque à groin', ('#34343c', '#e88a2a'), cache=sous_casque)
    tp = tete_pleine(1)
    p.poser('Tete', ombrer(tp, largeur=.3, reflet=1))
    T = p.calques['Tete']
    for (x, y) in tp:
        if y <= 14 and (x + y) % 5 == 0 and T.get((x, y)) == 'b': T[(x, y)] = 'c'
    for cx in (29.5, 36.8):
        verre = ellipse(cx, 20.5, 2.6, 2.4)
        for q in dilater(verre, 1): T[q] = 'l' if q[1] < 20 else 'm'
        for q in verre: T[q] = 'f' if q[1] <= 19 else 'g' if q[1] <= 21 else 'h'
        T[(int(cx) - 1, 19)] = 'k'
    groin = ellipse(37.5, 26, 4.6, 3.2)
    for q, t in ombrer(groin, t='vwwxx', largeur=.3).items(): T[q] = t
    for q in ((36, 26), (39, 26)): T[q] = 'u'
    for q in trait_epais([(31, 27), (25, 29)], 1.1): T[q] = 'n' if q[1] % 2 else 'm'
    p = nouveau('masque', 'casque_spartiate', 'Casque de super-soldat', ('#5a7a3a', '#e8a82a'), cache=sous_casque)
    tp = tete_pleine(2)
    p.poser('Tete', ombrer(tp, largeur=.3, reflet=2))
    T = p.calques['Tete']
    visiere = poly([(28, 17), (43, 17), (43, 22), (40, 24), (29, 23)])
    for q in visiere: T[q] = 'f' if q[1] <= 18 else 'g' if q[1] <= 21 else 'h'
    for q in ((30, 18), (31, 18), (32, 18), (30, 19), (35, 18)): T[q] = 'o'
    for q in visiere:
        if _bord(visiere, q) and q[1] >= 22: T[q] = 'j'
    for x in range(26, 34): T[(x, 26)] = 'd'
    for q in rect(36, 25, 41, 28): T[q] = 'c' if q[1] < 27 else 'd'
    for q in ((22, 18), (22, 19), (23, 18)): T[q] = 'l'
    p = nouveau('masque', 'casque_t', 'Casque à visière en T', ('#b8bec8', '#141418'), cache=sous_casque)
    tp = tete_pleine(2)
    p.poser('Tete', ombrer(tp, largeur=.3, reflet=2))
    T = p.calques['Tete']
    fente = rect(28, 19, 42, 21) | rect(35, 21, 37, 27)
    for q in fente: T[q] = 'f' if q[1] == 19 else 'g'
    oreille = ellipse(23, 21, 2.6, 3.2)
    for q, t in ombrer(oreille, largeur=.3).items(): T[q] = t
    for y in range(9, 19): T[(22, y)] = 'm' if y > 9 else 'k'
    for q in ((26, 10), (30, 8), (35, 9)): T[q] = 'a'
    for x in range(26, 34): T[(x, 13)] = 'c'
    p = nouveau('masque', 'casque_sombre', 'Casque du seigneur noir', ('#1a1a20', '#3a0a10'), cache=sous_casque)
    tp = tete_pleine(2) | poly([(18, 22), (45, 22), (46, 31), (17, 31)])
    p.poser('Tete', ombrer(tp, largeur=.3, reflet=1))
    T = p.calques['Tete']
    for (x, y) in tp:      # le dôme qui brille
        if y <= 12 and 25 <= x <= 33 and T.get((x, y)) == 'b' and (x - y) % 3 == 0: T[(x, y)] = 'a'
    for cx in (30, 37):
        for q in poly([(cx - 3, 18), (cx + 3, 18), (cx + 2, 22), (cx - 2, 22)]): T[q] = 'g' if q[1] <= 19 else 'h'
        T[(cx - 2, 18)] = 'm'
    grille = poly([(30, 23), (38, 23), (36, 29), (32, 29)])
    for q in grille: T[q] = 'l' if q[0] % 2 else 'n'
    for x in range(19, 46): T[(x, 30)] = 'e'
    p = nouveau('masque', 'masque_araignee', 'Masque tissé', ('#d8263a', '#1a1a22'), cache=sous_casque)
    tp = tete_pleine(1)
    p.poser('Tete', ombrer(tp, largeur=.3, reflet=2))
    T = p.calques['Tete']
    for (x, y) in tp:      # la toile : des fils sombres en rayons et en anneaux
        if T.get((x, y), '.') in ('a', 'b', 'c') and ((x - 34) % 5 == 0 or (y - 21) % 5 == 0): T[(x, y)] = 'd'
    for cx, rx in ((29.5, 2.8), (37.3, 2.2)):
        oe = poly([(cx - rx, 18), (cx + rx, 19.5), (cx + rx * .4, 23), (cx - rx, 22)])
        for q in dilater(oe, 1): T[q] = 'u'
        for q in oe: T[q] = 'A' if q[1] < 21 else 'B'
    p.fixes.update(TEN)
    p = nouveau('masque', 'peinture_guerre', 'Peinture de guerre', ('#c8302a', '#ffffff'))
    for y in range(6, 29):
        for x in (29 + (y > 16), 30 + (y > 16)):
            if (x, y) in M_TETE() or (x, y) in CRANE:
                if not (20 <= y <= 22 and 28 <= x <= 31): p.calques['Tete'][(x, y)] = 'b' if x % 2 else 'c'

    # ---------------------------------------------------------------------
    # LES ACCESSOIRES (nouvel emplacement : gants, cape, jetpack, chaîne)
    # ---------------------------------------------------------------------
    p = nouveau('accessoire', 'gants_blancs', 'Gants de cartoon', ('#f8f8fa', '#e8e8ec'))
    mains = {q for q in M_BRAS() if q[1] >= 47}
    gm = dilater(mains, 1, garder=lambda x, y: y >= 46) | {q for q in dilater(M_BRAS(), 1) if q[1] in (45, 46)}
    p.poser('Bras', ombrer(gm, largeur=.3, reflet=1))
    for q in gm:
        if q[1] == 45: p.calques['Bras'][q] = 'g'
        if q[1] == 46: p.calques['Bras'][q] = 'h'
    for x0 in (15, 41):
        for y in (49, 51): p.calques['Bras'][(x0 + 3, y)] = 'c'
    p = nouveau('accessoire', 'cape', 'Cape', ('#16161c', '#8a1a20'))
    cape = poly([(20, 28), (42, 28), (48, 50), (50, 74), (11, 74), (14, 50)])
    p.poser('Dos', ombrer(cape, largeur=.35, reflet=1))
    for x0 in (16, 23, 30, 37, 44):
        pli(p.calques['Dos'], [(x0 - 1, 40), (x0, 73)], fort=True)
    for x in range(18, 45): poser_si(p.calques['Dos'], (x, 29), 'g', p.calques['Dos'])
    p = nouveau('accessoire', 'jetpack', 'Jetpack et cape courte', ('#b8bec8', '#6a5640'))
    cape = poly([(20, 29), (30, 29), (26, 52), (12, 54), (14, 40)])
    p.poser('Dos', secondaire(ombrer(cape, largeur=.35)))
    for x0 in (16, 21): pli(p.calques['Dos'], [(x0, 36), (x0 - 2, 53)], SEC, fort=True)
    for cx in (14.5, 19.5):
        tank = ellipse(cx, 30, 2.6, 2.6) | rect(int(cx) - 2, 30, int(cx) + 2, 44)
        p.poser('Dos', ombrer(tank, largeur=.3, reflet=1))
        for q in ellipse(cx, 46, 1.8, 1.6): p.calques['Dos'][q] = 'n'
        for x in range(int(cx) - 2, int(cx) + 3): p.calques['Dos'][(x, 36)] = 'd'
    for q in rect(13, 31, 14, 34): p.calques['Dos'][q] = 'R'
    p.fixes['R'] = '#d8302a'
    p = nouveau('accessoire', 'chaine', 'Chaîne qui pend', ('#c3c8d2', '#4a4f5a'))
    for i, q in enumerate(chemin([(25, 48), (24, 52), (26, 55), (29, 54), (30, 49)])):
        p.calques['Jambes'][q] = 'k' if i % 2 == 0 else 'm'

    # ---------------------------------------------------------------------
    # CHAUSSURES
    # ---------------------------------------------------------------------
    bottes('bottes_hautes', 'Bottes hautes', ('#eef0f4', '#c9ccd4'), y0=62)
    bottes('bottes_cuir', 'Bottes de cuir', ('#6a4024', '#4a2c14'), y0=63, revers=True)
    bottes('bottes_combat', 'Bottes de combattant', ('#2a4ab0', '#d8302a'), y0=64, bande=(64, 65))
    bottes('cuissardes', 'Cuissardes', ('#1e1e24', '#35c8c0'), y0=58, bande=(58,))
    # SANDALES : les orteils à l'air, la bride, la semelle épaisse
    p = nouveau('chaussures', 'sandales', 'Sandales', ('#1e2a48', '#2a2a30'))
    for dessus, sem in _chaussure(70, 4, semelle=1):
        peau = {q for q in dessus if q[1] >= 73}
        px = ombrer(peau, t='MNJKL', largeur=.3, reflet=1)
        bt = max(x for x, y in peau)
        for y in (75, 76): px[(bt, y)] = 'K'; px[(bt - 2, y)] = 'J'
        haut_ = {q for q in dessus if q[1] <= 72}
        px.update(ombrer(haut_, largeur=.3))
        x0 = min(x for x, y in dessus if y == 74)
        for q in chemin([(x0, 74), (x0 + 4, 74), (bt - 2, 73)]): px[q] = 'c'
        for q in chemin([(x0 + 1, 75), (x0 + 3, 75)]): px[q] = 'd'
        for q in sem: px[q] = 'g' if q[0] % 3 else 'h'
        for q in {(x, 78) for x in range(min(x for x, y in sem) - 1, bt + 2)}: px[q] = 'i'
        p.poser('Pieds', px)
    # GÉANTES : de grosses chaussures de cartoon, rondes, la bride de couleur 2
    p = nouveau('chaussures', 'geantes', 'Chaussures géantes', ('#f2c81a', '#1e1e24'), fixes={'A': '#ffffff', 'B': '#d6d8de', 'C': '#8a8e99'})
    for x0, x1 in ((33, 40), (23, 31)):
        cx = (x0 + x1) / 2 + 2.5
        forme = ellipse(cx, 74.5, (x1 - x0) / 2 + 3.6, 4.2) | rect(x0 + 1, 70, x1 - 1, 73)
        forme = {q for q in forme if q[1] <= 77}
        px = ombrer(forme, largeur=.3, reflet=2)
        for q in forme:
            if q[1] in (72, 73) and q[0] <= x1 + 1: px[q] = 'g' if q[1] == 72 else 'h'
        boucle(px, x1 - 2, 72, 3, 2, ramp='opqr')
        bt = max(x for x, y in forme)
        px[(bt - 3, 74)] = 'A'; px[(bt - 2, 74)] = 'a'; px[(bt - 4, 75)] = 'a'
        for x in range(min(x for x, y in forme) - 1, bt + 2):
            px[(x, 78)] = 'B' if x % 3 else 'C'
            if (x, 77) in px or x <= bt: px[(x, 77)] = 'A'
        p.poser('Pieds', px)

    # ---------------------------------------------------------------------
    # LE ROSTER
    # ---------------------------------------------------------------------
    # NARUTO : la veste orange au haut noir, le col montant, la fermeture,
    # le bas noir à la taille
    p = nouveau('haut', 'ninja', 'Veste de ninja', ('#ff8c1a', '#1e1e24'))
    b, m = _buste(haut=28), _manches()
    b |= {q for q in rect(26, 27, 37, 29) if q not in ENCOLURE}
    _poser_haut(p, b, m)
    T, B = p.calques['Torse'], p.calques['Bras']
    for q in b:
        if q[1] <= 33 or q[1] >= 45:
            T[q] = 'fghij'['abcde'.index(T[q])] if T[q] in 'abcde' else T[q]
    for q in m:
        if q[1] <= 39: B[q] = 'fghij'['abcde'.index(B[q])] if B[q] in 'abcde' else B[q]
    relief_haut(p); relief_haut(p, t=SEC)
    for x in range(26, 38):
        if (x, 28) in T: T[(x, 28)] = 'a' if x < 31 else 'b'
        if (x, 27) in T: T[(x, 27)] = 'c'
    fermeture(T, 31, 28, 46, dans=T)
    for y in range(34, 45): poser_si(T, (30, y), 'c', T)
    for q in ((43, 36), (44, 36), (43, 37), (44, 37)): B[q] = 'l'                # l'anneau d'épaule, nu
    B[(43, 36)] = 'k'
    p = nouveau('bas', 'ninja', 'Pantalon de ninja', ('#ff8c1a', '#2a3a6a'))
    m = _jambes(ampleur=1)
    p.poser('Jambes', ombrer(m, largeur=.3))
    J = p.calques['Jambes']
    relief_bas(p)
    for q in m:
        if q[1] >= 66: J[q] = 'u' if q[1] == 66 else ('s' if q[0] % 2 else 't')
    poche(J, 20, 52, 24, 57, t=SEC, rabat=1, dans=J)
    sangle(J, [(20, 55), (27, 55)], larg=1, dans=J)
    for y in (60, 62, 64): sangle(J, [(24, y), (30, y)], 'klm', 1, dans=J)

    # SORA : la veste noire à manches courtes bordée de blanc, le haut rouge
    # zippé, la chaîne à couronne ; le short rouge bouffant et ses ceintures
    p = nouveau('veste', 'sora', 'Veste de Sora', ('#1e1e24', '#d8263a'), fixes=TEN)
    b, m = _buste(haut=29, bas=46), _manches(jusque=40)
    _poser_haut(p, b, m)
    T, B = p.calques['Torse'], p.calques['Bras']
    rouge = {q for q in b if 27 <= q[0] <= 36 and q[1] >= 31}
    for q, t in ombrer(rouge, t=SEC, largeur=.35).items(): T[q] = t
    relief_haut(p, jusque=40, longues=False)
    for q in b:
        if q in rouge and any((q[0] + dx, q[1]) not in rouge and (q[0] + dx, q[1]) in b for dx in (-1, 1)): T[q] = 'A' if q[0] < 31 else 'B'
    fermeture(T, 32, 31, 45, dans=rouge, ramp='ABCD')
    for q in m:
        if q[1] in (39, 40): B[q] = 'A' if q[1] == 39 else 'C'
    for x in range(26, 38):
        poser_si(T, (x, 29), 'A', T); poser_si(T, (x, 30), 'B', T)
    for q, t in (((31, 32), 'l'), ((31, 33), 'l'), ((30, 34), 'k'), ((31, 34), 'l'), ((32, 34), 'm'), ((31, 35), 'm')): T[q] = t
    sous_manche(p, 40)
    p = nouveau('bas', 'sora', 'Short bouffant', ('#d8263a', '#2a5ad0'))
    m = _jambes(bas=60, ampleur=2)
    p.poser('Jambes', ombrer(m, largeur=.3))
    J = p.calques['Jambes']
    relief_bas(p, court=True)
    for (x, y) in list(J):
        if y == 60: J[(x, y)] = 'd'
        if y in (46, 47, 48): J[(x, y)] = 'f' if y == 46 else 'g' if y == 47 else 'i'
    boucle(J, 30, 46, 4, 3, ramp='opqr', dans=J)
    poche(J, 20, 50, 23, 55, t=SEC, rabat=1, dans=J)
    poche(J, 39, 50, 42, 55, t=SEC, rabat=1, dans=J)
    for x in range(20, 44, 5): pli(J, [(x, 52), (x + 1, 59)])
    ombre_peau(p, 'Jambes', [[q for q in M_JAMBES() if q[1] == 61], [q for q in M_JAMBES() if q[1] == 62]])

    # LÉON : le gilet pare-balles et son marquage, les sangles claires, les
    # poches de ceinture, l'insigne doré
    p = nouveau('veste', 'gilet_police', 'Gilet de police', ('#2b2d35', '#5a5e6a'), fixes=TEN)
    g = _buste(haut=30, bas=47) - {(x, y) for y in range(29, 33) for x in range(27, 36)}
    p.poser('Torse', ombrer(g, largeur=.3))
    T = p.calques['Torse']
    ao_torse(p)
    for y in (38, 41):
        for x in range(21, 42):
            if (x, y) in T: T[(x, y)] = 'f' if x < 36 else 'g'
    ecrire(T, 23, 32, 'POLICE', 'A', ombre='e', dans=g | {(x, y) for x in range(22, 42) for y in range(32, 38)})
    for x0 in (23, 27, 33):
        poche(T, x0, 43, x0 + 3, 46, t=SEC, rabat=1, dans=T)
    for x in range(21, 42):
        poser_si(T, (x, 47), 'u', T)
    for y in range(31, 47): poser_si(T, (24, y), 'd' if y % 2 else T.get((24, y), 'b'), T)

    # CHOPPER : le harnais de cuir croisé sur le ventre nu, l'énorme épaulière,
    # les brassards ; le masque à groin
    p = nouveau('veste', 'harnais', 'Harnais de casseur', ('#5a3a22', '#8a8e99'))
    T, B = p.calques['Torse'], p.calques['Bras']
    sangle_v(T, [(24, 30), (36, 46)], 'vwx', 3, dans=M_TORSE())
    sangle_v(T, [(38, 30), (26, 46)], 'vwx', 3, dans=M_TORSE())
    boucle(T, 30, 37, 4, 4, dans=None)
    for y in (45, 46, 47):
        for x in range(22, 42):
            if (x, y) in M_TORSE() or y == 47: T[(x, y)] = 'v' if y == 45 else 'w' if y == 46 else 'x'
    boucle(T, 30, 45, 3, 3)
    ep = ellipse(44, 33, 5, 3.6)
    p.poser('Bras', secondaire(ombrer(ep, largeur=.3, reflet=2)))
    for q in ((42, 31), (45, 31), (47, 33)): rivet(B, q, 'k', 'n')
    for q in M_BRAS():
        if 42 <= q[1] <= 46: B[q] = 'v' if q[1] == 42 else ('w' if (q[0] < 30 and q[0] < 19) or (q[0] >= 30 and q[0] < 45) else 'x')
    ombre_peau(p, 'Bras', [[q for q in M_BRAS() if q[1] == 47]])

    # LA PELUCHE (Yoshi, les lapins, Yuki, le hérisson) : une combinaison
    # duveteuse, le ventre de couleur 2, les poignets bouffants
    p = nouveau('haut', 'peluche', 'Combinaison peluche', ('#4ac03a', '#f4f2e8'))
    b, m, j = combinaison(p, ampleur_j=1, largeur=.32)
    T, B, J = p.calques['Torse'], p.calques['Bras'], p.calques['Jambes']
    ventre = {q for q in ellipse(32.5, 42, 6.6, 9) if q in b or q in j}
    for q, t in secondaire(ombrer(ventre, largeur=.3, trait=False)).items():
        (T if q in b else J)[q] = t
    for (x, y) in list(T) + list(J):
        px = T if (x, y) in T else J
        if px[(x, y)] in 'bg' and (x * 3 + y * 5) % 11 == 0: px[(x, y)] = 'a' if px[(x, y)] == 'b' else 'f'
    for q in m:
        if q[1] >= 46: B[q] = 'a' if q[1] == 46 else 'c'
    for q in j:
        if q[1] >= 68: J[q] = 'a' if q[1] == 68 else 'c'

    # CYBERLEEK : l'armure bleue (plastron, abdominaux, rotules noires, ceinture)
    p = nouveau('haut', 'combi_cyber', 'Armure de Cyberleek', ('#2a5ad0', '#1a1a22'))
    b, m, j = combinaison(p, largeur=.28)
    T, B, J = p.calques['Torse'], p.calques['Bras'], p.calques['Jambes']
    plastron = poly([(23, 31), (40, 31), (39, 38), (32, 40), (24, 38)])
    for q, t in ombrer(plastron, largeur=.3, reflet=2).items(): T[q] = t
    for y in (41, 43):
        for x in range(26, 38): poser_si(T, (x, y), 'd', T)
    for x in (31, 32):
        for y in range(40, 46): poser_si(T, (x, y), 'd' if x == 32 else 'c', T)
    for x in range(21, 42):
        for y in (46, 47): poser_si(T, (x, y), 'f' if y == 46 else 'h', T)
    boucle(T, 30, 45, 4, 3, ramp='klmn', dans=T)
    for q in list(B):
        if q[1] in (41, 42): B[q] = 'g' if q[1] == 41 else 'i'
    for cx in (27, 36.5):
        for q, t in secondaire(ombrer(ellipse(cx, 59.5, 3.4, 2.2), largeur=.3)).items(): J[q] = t
    for q in list(J):
        if q[1] >= 66: J[q] = 'b' if q[0] % 4 else 'c'
    for q in ((26, 33), (27, 33), (36, 33)): T[q] = 'a'

    # MAMIE TRAYETTE : la veste de treillis camouflée, ses poches, le col
    p = nouveau('veste', 'camo', 'Veste de treillis', ('#5a6a3a', '#3a4426'))
    b, m = _buste(haut=29, bas=49), _manches(ampleur=1)
    _poser_haut(p, b, m)
    T, B = p.calques['Torse'], p.calques['Bras']
    for px in (T, B):
        for (x, y) in list(px):
            if px[(x, y)] in 'abc' and math.sin(x * .8 + y * .5) + math.cos(y * .75 - x * .35) > 1.0:
                px[(x, y)] = 'fgh'['abc'.index(px[(x, y)])]
            elif px[(x, y)] in 'abc' and math.sin(x * .5 - y * .9) > .93: px[(x, y)] = 'x'
    relief_haut(p, bas=48)
    for x0 in (23, 34): poche(T, x0, 34, x0 + 4, 39, rabat=2, bouton_='mnn', dans=T)
    for y in range(31, 49): poser_si(T, (31, y), 'd', T)
    for y in range(32, 49, 4): bouton(T, (30, y), 'lmn', T)
    p.motif('Torse', 29, 26, "abbc").motif('Torse', 30, 26, "bbcd").motif('Torse', 29, 34, "cbba").motif('Torse', 30, 34, "dcbb")
    for q in m:
        if q[1] in (44, 45): B[q] = 'a' if q[1] == 44 else 'd'

    # LE GARDIEN DE LA FRICADELLE : la combinaison blanche, le plastron et son
    # emblème doré (la couleur 2), les dents noires sous le col, les épaulières
    p = nouveau('haut', 'gardien', 'Armure de Gardien', ('#f2f4f8', '#e8a94a'))
    b, m = _buste(haut=29), _manches()
    _poser_haut(p, b, m)
    relief_haut(p)
    T, B = p.calques['Torse'], p.calques['Bras']
    plastron = poly([(23, 31), (40, 31), (39, 41), (32, 43), (24, 41)])
    for q, t in ombrer(plastron, largeur=.3, reflet=2).items(): T[q] = t
    for x in range(23, 41):           # les dents noires en zigzag sous le col
        y = 31 + (x % 3 == 1)
        poser_si(T, (x, y), 'u', T); poser_si(T, (x, y + 1), 't' if x % 3 == 1 else T.get((x, y + 1)), T)
    embleme = ellipse(31.5, 37, 6, 1.9)
    for q in dilater(embleme, 1): T[q] = 'j'
    for q, t in secondaire(ombrer(embleme, largeur=.3, trait=False)).items(): T[q] = t
    for q in ((29, 37), (33, 38), (35, 36)): T[q] = 'i'
    for x in range(21, 42):
        for y in (45, 46): poser_si(T, (x, y), 'c' if y == 45 else 'd', T)
    for q in rect(29, 44, 34, 46): T[q] = 'g' if q[1] == 44 else 'h'
    for cx in (18.5, 44):
        ep = ellipse(cx, 32.5, 4.6, 3)
        p.poser('Bras', ombrer(ep, largeur=.3, reflet=2))
        for q in ellipse(cx, 32, 2, 1): B[q] = 'g'
    p = nouveau('bas', 'gardien', 'Jambières de Gardien', ('#f2f4f8', '#e8a94a'))
    m = _jambes(ampleur=1)
    p.poser('Jambes', ombrer(m, largeur=.3))
    J = p.calques['Jambes']
    relief_bas(p, braguette=False)
    for cx in (27, 36.5):
        g_ = ellipse(cx, 59.5, 3.6, 2.4)
        for q in dilater(g_, 1):
            if q in J: J[q] = 'j'
        for q, t in secondaire(ombrer(g_, largeur=.3, trait=False)).items(): J[q] = t
    for x in range(21, 43):
        poser_si(J, (x, 46), 't', J); poser_si(J, (x, 47), 'u', J)
    boucle(J, 30, 46, 4, 2, ramp='fghi', dans=J)

    # ---------------------------------------------------------------------
    # ANIMÉ
    # ---------------------------------------------------------------------
    # LE GI DU COMBATTANT : orange, le col croisé sur le maillot bleu, la
    # ceinture nouée qui pend, les manches courtes, les poignets lestés
    p = nouveau('haut', 'gi', 'Gi de combattant', ('#ff8a1a', '#2a4ab0'))
    b, m = _buste(haut=29), _manches(jusque=37, ampleur=1)
    _poser_haut(p, b, m)
    relief_haut(p, jusque=37, longues=False)
    T, B = p.calques['Torse'], p.calques['Bras']
    v = {(x, y) for y in range(29, 38) for x in range(27, 37) if abs(x - 31.5) <= (37 - y) * .55}
    for q, t in secondaire(ombrer(v & b, largeur=.3, trait=False)).items(): T[q] = t
    for y in range(29, 38):
        x = int(31.5 - (37 - y) * .55) - 1
        poser_si(T, (x, y), 'a', T); poser_si(T, (x - 1, y), 'b', T)
        x = int(31.5 + (37 - y) * .55) + 1
        poser_si(T, (x, y), 'c', T)
    for x in range(21, 42):
        for y in (44, 45, 46): poser_si(T, (x, y), 'f' if y == 44 else 'g' if y == 45 else 'i', T)
    for q, t in secondaire(ombrer(poly([(24, 45), (27, 45), (26, 54), (23, 53)]), largeur=.3)).items(): T[q] = t
    for q in M_BRAS():                      # les poignets lestés, bleus
        if 44 <= q[1] <= 47: B[q] = 'f' if q[1] == 44 else 'g' if (q[0] < 30 and q[0] <= 18) or (q[0] >= 30 and q[0] <= 44) else 'h'
        if q[1] == 47: B[q] = 'i'
    for q in ellipse(36, 34, 2.4, 2.4):     # la pastille blanche, nue
        if q in T and q not in v: T[q] = 'A' if q[1] <= 34 else 'B'
    p.fixes.update(TEN)
    sous_manche(p, 37)
    p = nouveau('bas', 'gi', 'Pantalon de gi', ('#ff8a1a', '#2a4ab0'))
    m = _jambes(ampleur=2) - {(x, y) for y in range(64, 71) for x in range(18, 46) if not (22 <= x <= 32 or 33 <= x <= 41)}
    p.poser('Jambes', ombrer(m, largeur=.3))
    relief_bas(p, braguette=False, poches=False)
    J = p.calques['Jambes']
    for x in range(19, 46, 4): pli(J, [(x, 56), (x + 1, 63)])

    # LE GILET DE PIRATE : rouge, ouvert sur le torse nu (la cicatrice en X),
    # quatre boutons d'or
    p = nouveau('veste', 'gilet_pirate', 'Gilet de pirate', ('#d8263a', '#e8b830'))
    gauche = {q for q in _buste(haut=29, bas=44, ampleur=1) if q[0] <= 27 - (1 if q[1] > 38 else 0)}
    droite = {q for q in _buste(haut=29, bas=44, ampleur=1) if q[0] >= 36 + (1 if q[1] > 38 else 0)}
    p.poser('Torse', ombrer(gauche | droite, largeur=.32))
    T = p.calques['Torse']
    for y in (34, 37, 40, 43): bouton(T, (36 + (y > 38), y), 'opq', T)
    for q in chemin([(29, 35), (33, 39)]) + chemin([(33, 35), (29, 39)]):
        T[q] = 'K'
    p = nouveau('bas', 'bermuda', 'Bermuda à écharpe', ('#3a6ad0', '#f2c81a'))
    m = _jambes(bas=60, ampleur=1)
    p.poser('Jambes', ombrer(m, largeur=.3))
    J = p.calques['Jambes']
    relief_bas(p, court=True)
    for q in m:
        if q[1] in (58, 59, 60): J[q] = 'a' if q[1] == 58 else 'b' if q[1] == 59 else 'd'
        if q[1] in (46, 47, 48): J[q] = 'f' if q[1] == 46 else 'g' if q[1] == 47 else 'h'
    for q, t in secondaire(ombrer(poly([(21, 47), (25, 47), (23, 56), (20, 55)]), largeur=.3)).items(): J[q] = t
    ombre_peau(p, 'Jambes', [[q for q in M_JAMBES() if q[1] == 61], [q for q in M_JAMBES() if q[1] == 62]])

    # LE GAKURAN : l'uniforme noir à col montant, les boutons d'or
    p = nouveau('haut', 'gakuran', 'Uniforme à col montant', ('#1e2238', '#e8b830'))
    b, m = _buste(haut=27), _manches()
    b |= {q for q in rect(27, 27, 36, 29)}
    _poser_haut(p, b, m, largeur=.28)
    relief_haut(p)
    T, B = p.calques['Torse'], p.calques['Bras']
    for x in range(27, 37):
        T[(x, 27)] = 'c'; T[(x, 28)] = 'a' if x < 31 else 'b'; T[(x, 29)] = 'd'
    for y in range(30, 47): poser_si(T, (31, y), 'd', T)
    for y in (31, 34, 37, 40, 43): bouton(T, (32, y), 'opq', T)
    for q in list(B):
        if q[1] == 45: B[q] = 'f'

    # LE GILET DE NINJA (le ninja masqué) : vert, col montant, les poches à
    # rouleaux sur la poitrine
    p = nouveau('veste', 'gilet_ninja', 'Gilet de ninja', ('#5a7a3a', '#3a4a2a'))
    g = _buste(haut=28, bas=47, ampleur=1) - {(x, y) for y in range(29, 36) for x in range(18, 46) if x <= 22 or x >= 41}
    g |= rect(26, 27, 37, 29)
    g -= ENCOLURE
    p.poser('Torse', ombrer(g, largeur=.3))
    T = p.calques['Torse']
    ao_torse(p)
    for x in range(26, 38): T[(x, 27)] = 'c'; T[(x, 28)] = 'a'
    for x0 in (23, 26, 33, 36):
        for q, t in ombrer(rect(x0, 34, x0 + 2, 40), largeur=.4).items(): T[q] = t
        T[(x0, 34)] = 'a'
    for y in range(31, 47): poser_si(T, (31, y), 'd', T)
    for x in range(22, 42):
        poser_si(T, (x, 46), 'g', T); poser_si(T, (x, 47), 'i', T)

    # LA VESTE DE CHASSEUR (le petit chasseur) : verte, gros col, manches courtes
    p = nouveau('haut', 'chasseur', 'Veste de chasseur', ('#2a8a4a', '#1e5a30'))
    b, m = _buste(haut=29), _manches(jusque=38)
    _poser_haut(p, b, m)
    relief_haut(p, jusque=38, longues=False)
    T = p.calques['Torse']
    p.motif('Torse', 29, 25, "aabb").motif('Torse', 30, 24, "abbbcd").motif('Torse', 31, 25, "dd")
    p.motif('Torse', 29, 35, "bbcc").motif('Torse', 30, 34, "dcbccd").motif('Torse', 31, 37, "dd")
    fermeture(T, 31, 31, 47, dans=T)
    for q in ((26, 33), (27, 33), (28, 33)): T[q] = 'd'
    _ourlet_manches(p, m, 37, 38)

    # ---------------------------------------------------------------------
    # SCIENCE-FICTION
    # ---------------------------------------------------------------------
    # LA SOUS-COMBINAISON : noire, matelassée aux articulations
    p = nouveau('haut', 'combi_noire', 'Sous-combinaison', ('#2a2c34', '#4a4e58'))
    b, m, j = combinaison(p, largeur=.28)
    T, B, J = p.calques['Torse'], p.calques['Bras'], p.calques['Jambes']
    for px in (T, B, J):
        for (x, y) in list(px):
            if px[(x, y)] in 'ab' and y % 3 == 0 and (x + y) % 2: px[(x, y)] = 'c'
    for q in list(B):
        if q[1] in (41, 42): B[q] = 'g' if q[1] == 41 else 'i'
    for q in list(J):
        if q[1] in (58, 59): J[q] = 'g' if q[1] == 58 else 'i'
    # LA CUIRASSE : plastron, abdominaux, épaulières, gantelets, cuissards,
    # genouillères, jambières — le super-soldat vert, le chasseur argenté…
    p = nouveau('veste', 'cuirasse', 'Cuirasse', ('#5a7a3a', '#2a2c34'))
    T, B, J = p.calques['Torse'], p.calques['Bras'], p.calques['Jambes']
    pl = poly([(22, 30), (41, 30), (41, 39), (36, 42), (27, 42), (22, 39)])
    for q, t in ombrer(pl, largeur=.3, reflet=2).items(): T[q] = t
    for y in (35,):
        for x in range(24, 40): poser_si(T, (x, y), 'c' if x > 31 else 'b', T)
    pli(T, [(31, 31), (31, 41)], fort=True)
    for y0 in (43, 45):
        for q, t in ombrer(rect(26, y0, 37, y0 + 1), largeur=.3, trait=False).items(): T[q] = t
    for q in ((25, 32), (38, 32), (25, 38), (38, 38)): rivet(T, q, 'k', 'n')
    for cx in (17.5, 44.5):
        ep = ellipse(cx, 33, 5.2, 3.6)
        for q, t in ombrer(ep, largeur=.3, reflet=2).items(): B[q] = t
        for x in range(int(cx) - 4, int(cx) + 5): poser_si(B, (x, 34), 'd', B)
    for q in M_BRAS():
        if 42 <= q[1] <= 46:
            B[q] = 'a' if q[1] == 42 else 'd' if q[1] == 46 else ('b' if (q[0] < 30 and q[0] <= 18) or (q[0] >= 30 and q[0] <= 44) else 'c')
    for x0, x1, y0, y1 in ((23, 31, 49, 55), (33, 40, 49, 55), (24, 30, 61, 68), (34, 39, 61, 68)):
        for q, t in ombrer(rect(x0, y0, x1, y1), largeur=.3, reflet=2).items(): J[q] = t
    for cx in (27, 36.5):
        for q, t in ombrer(ellipse(cx, 58.5, 4, 2.6), largeur=.3, reflet=2).items(): J[q] = t
    # LA VESTE D'EDGERUNNER : jaune, courte, les manches noires, les liserés cyan
    p = nouveau('veste', 'edgerunner', 'Veste d\'edgerunner', ('#f2d21a', '#1e1e24'), fixes={'R': '#35e0ff', 'S': '#1a8aa8'})
    b, m = _buste(haut=29, bas=45, ampleur=1) - ouverture_veste(), _manches(ampleur=1)
    _poser_haut(p, b, m)
    T, B = p.calques['Torse'], p.calques['Bras']
    for q in m:
        if q[1] >= 39 and B[q] in 'abcde': B[q] = 'fghij'['abcde'.index(B[q])]
        if q[1] == 39: B[q] = 'R'
    relief_haut(p, bas=45)
    for q in list(T):
        if any((q[0] + dx, q[1]) in ouverture_veste() for dx in (-1, 1)): T[q] = 'R' if q[0] < 31 else 'S'
        if q[1] == 45: T[q] = 'h'
    for q in list(B):
        if q[1] in (33, 34) and B[q] in 'abc': B[q] = 'h'
    # L'UNIFORME DE CAPITAINE : le haut doré, le col noir, les galons d'or
    p = nouveau('haut', 'capitaine', 'Uniforme de capitaine', ('#e0b030', '#1e1e24'))
    b, m = _buste(col=ENCOLURE), _manches()
    _poser_haut(p, b, m)
    relief_haut(p)
    T, B = p.calques['Torse'], p.calques['Bras']
    anneau = {q for q in b if any((q[0] + dx, q[1] + dy) in ENCOLURE for dx, dy in ((0, -1), (1, 0), (-1, 0), (1, -1), (-1, -1)))}
    for q, t in bande(anneau).items(): T[q] = t
    for q in list(B):
        if q[1] in (43, 45): B[q] = 'p' if q[1] == 43 else 'q'
    for q in ((36, 35), (37, 35), (36, 36), (37, 36)): T[q] = 'p' if q[1] == 35 else 'q'

    # ---------------------------------------------------------------------
    # JEU VIDÉO
    # ---------------------------------------------------------------------
    # LA SALOPETTE (le plombier) : la bavette, les bretelles et leurs gros
    # boutons d'or, les jambes larges
    p = nouveau('veste', 'salopette', 'Salopette', ('#2a4ad0', '#e8b830'))
    T, J = p.calques['Torse'], p.calques['Jambes']
    bav = poly([(25, 36), (39, 36), (39, 48), (24, 48)])
    br = trait_epais([(24.5, 30), (25.5, 37)], 1.2) | trait_epais([(38.5, 30), (37.5, 37)], 1.2)
    for q, t in ombrer((bav | br) & dilater(M_TORSE(), 1), largeur=.3).items(): T[q] = t
    for q in ((26, 37), (37, 37)): bouton(T, q, 'opq'); T[(q[0] + 1, q[1])] = 'p'
    poche(T, 29, 40, 34, 44, rabat=1, dans=T)
    m = _jambes(ampleur=2)
    p.poser('Jambes', ombrer(m, largeur=.3))
    relief_bas(p, braguette=False)
    for x in range(19, 46, 4): pli(J, [(x, 60), (x + 1, 66)])
    # LA TUNIQUE DU HÉROS : verte, ceinturée, qui tombe sur les cuisses ; les
    # manches longues claires, le baudrier en biais
    p = nouveau('haut', 'tunique', 'Tunique du héros', ('#3a9a3a', '#f0ead8'))
    b = _buste(haut=29, bas=47) | {(x, y) for y in range(47, 57) for x in range(int(21 - (y - 47) * .3), int(43 + (y - 47) * .3))}
    b -= ENCOLURE
    m = _manches()
    p.poser('Torse', ombrer(b, largeur=.3, sur=M_TETE()))
    p.poser('Bras', secondaire(ombrer(m, largeur=.3, sur=M_BRAS())))
    T, B = p.calques['Torse'], p.calques['Bras']
    for q in m:
        if q[1] <= 36: B[q] = 'abcde'['fghij'.index(B[q])] if B[q] in 'fghij' else B[q]
    relief_haut(p); manches_hd(p, t=SEC)
    for x in range(20, 45):
        for y in (45, 46): poser_si(T, (x, y), 'v' if y == 45 else 'x', T)
    boucle(T, 30, 44, 4, 4, ramp='opqr', dans=T)
    sangle_v(T, [(25, 30), (38, 44)], 'vwx', 2, dans=T)
    for x in range(19, 46, 4): pli(T, [(x, 49), (x - 1, 56)])
    for (x, y) in list(T):
        if y == 56: T[(x, y)] = 'd'
    # LE COLLANT
    p = nouveau('bas', 'collant', 'Collant', ('#f0ead8', '#c9ccd4'))
    m = _jambes(ampleur=0)
    p.poser('Jambes', ombrer(m, largeur=.3))
    relief_bas(p, braguette=False, poches=False)
    # LE SOLDAT D'ÉLITE (l'épée géante) : le pull sans manches à col roulé, les
    # deux ceintures croisées, l'épaulière de métal, le gant et le brassard
    p = nouveau('haut', 'soldat', 'Tenue de soldat d\'élite', ('#2a2e4a', '#6a4024'))
    b = _buste(haut=28, ampleur=0) | rect(27, 27, 36, 30)
    p.poser('Torse', ombrer(b - {q for q in b if q[1] < 30 and not 27 <= q[0] <= 36}, largeur=.3, sur=M_TETE()))
    T, B = p.calques['Torse'], p.calques['Bras']
    ao_torse(p); plis_ventre(p)
    for x in range(27, 37):
        T[(x, 27)] = 'c'; T[(x, 28)] = 'a' if x < 31 else 'c'; T[(x, 29)] = 'b' if x < 31 else 'd'
    for y in range(31, 46): poser_si(T, (31, y), 'c', T)
    sangle(T, [(21, 43), (42, 46)], 'vwx', 2, dans=T); sangle(T, [(21, 46), (42, 43)], 'vwx', 2, dans=T)
    boucle(T, 30, 43, 4, 3)
    ep = ellipse(18, 32.5, 5, 3.6) | ellipse(18, 35.5, 4.2, 2.2)
    for q, t in ombrer(ep, t='klmnn', largeur=.3, reflet=2).items(): B[q] = t
    for x in range(14, 23): poser_si(B, (x, 34), 'n', B)
    for q in M_BRAS():
        if q[1] >= 42 and q[0] < 30: B[q] = 'f' if q[1] in (42, 43) else 'g' if q[0] <= 18 else 'i'
        if q[1] >= 45 and q[0] >= 30: B[q] = 'f' if q[1] == 45 else 'g' if q[0] <= 44 else 'i'
    # LE SPARTIATE FANTÔME (le dieu de la guerre) : torse nu, la grande bande
    # rouge peinte, le baudrier, les brassards de cuir à galon d'or
    p = nouveau('haut', 'spartiate', 'Torse du dieu de la guerre', ('#c8302a', '#6a4024'))
    T, B = p.calques['Torse'], p.calques['Bras']
    for y in range(30, 48):
        for x in (25 + (y - 30) // 6, 26 + (y - 30) // 6):
            if (x, y) in M_TORSE(): T[(x, y)] = 'b' if x % 2 else 'c'
    for y in range(31, 46):
        for x in (17, 18):
            if (x, y) in M_BRAS(): B[(x, y)] = 'b' if x == 17 else 'c'
    sangle_v(T, [(38, 30), (26, 46)], 'vwx', 2, dans=M_TORSE())
    for q in M_BRAS():
        if 41 <= q[1] <= 47: B[q] = 'p' if q[1] in (41, 47) else 'v' if (q[0] <= 17 or 41 <= q[0] <= 43) else 'w' if q[1] % 2 else 'x'
    p = nouveau('bas', 'pagne', 'Pagne de guerre', ('#8a2a20', '#6a4024'))
    m = set()
    for y in range(46, 59):
        k = (y - 46) / 12
        m |= {(x, y) for x in range(int(22 - 2 * k), int(42 + 2 * k))}
    p.poser('Jambes', ombrer(m, largeur=.3))
    J = p.calques['Jambes']
    for x in range(20, 45, 3):
        for y in range(49, 59):
            if (x, y) in J and J[(x, y)] in 'ab': J[(x, y)] = 'd'
    for x in range(20, 44):
        for y in (46, 47, 48): poser_si(J, (x, y), 'f' if y == 46 else 'g' if y == 47 else 'i', J)
    boucle(J, 30, 46, 4, 3, ramp='opqr', dans=J)
    ombre_peau(p, 'Jambes', [[q for q in M_JAMBES() if q[1] == 59], [q for q in M_JAMBES() if q[1] == 60]])
    # LE CHASSEUR DE MONSTRES : l'armure de cuir noir cloutée, le baudrier de
    # l'épée en biais, le médaillon rond, les brassards lacés
    p = nouveau('veste', 'sorceleur', 'Armure de chasseur de monstres', ('#2a2622', '#6a5a48'))
    b, m = _buste(haut=29, bas=48) - ENCOLURE, _manches(ampleur=1)
    _poser_haut(p, b, m, largeur=.28)
    relief_haut(p, bas=48)
    T, B = p.calques['Torse'], p.calques['Bras']
    for (x, y) in list(T):
        if (x - 22) % 4 == 0 and (y - 31) % 4 == 0 and T[(x, y)] in 'abc': rivet(T, (x, y), 'l', 'n')
    sangle_v(T, [(24, 30), (39, 47)], 'fgi', 2, dans=T)
    boucle(T, 31, 38, 3, 3)
    for q in ellipse(29, 36, 1.8, 1.8): T[q] = 'l'
    T[(28, 35)] = 'k'; T[(30, 37)] = 'n'
    for q in list(B):
        if q[1] >= 42 and B[q] in 'abcd': B[q] = 'g' if q[1] % 2 else 'h'
    # LA CHANTEUSE VIRTUELLE : le haut gris sans manches, la cravate et le col
    # turquoise, les manches détachées noires bordées de turquoise
    p = nouveau('haut', 'chanteuse', 'Tenue de chanteuse virtuelle', ('#b8bec8', '#35c8c0'))
    b = _buste(haut=29, ampleur=0) - ENCOLURE
    b -= {(x, y) for y in range(29, 36) for x in range(18, 46) if x <= 23 or x >= 40}
    p.poser('Torse', ombrer(b, largeur=.3, sur=M_TETE()))
    T, B = p.calques['Torse'], p.calques['Bras']
    ao_torse(p); plis_ventre(p)
    for q, t in secondaire(ombrer(poly([(30.5, 31), (33, 31), (33.4, 41), (31.8, 43.2), (30.2, 41)]), largeur=.4)).items(): T[q] = t
    for x in range(26, 38):
        for y in (30, 31): poser_si(T, (x, y), 'g' if y == 30 else 'h', T)
    mm = {q for q in dilater(M_BRAS(), 1) if 39 <= q[1] <= 47}
    for q, t in ombrer(mm, t='stuuu', largeur=.3).items(): B[q] = t
    for q in mm:
        if q[1] in (39, 47): B[q] = 'f' if q[1] == 39 else 'g'
    # LA COMBINAISON TISSÉE (l'homme-araignée) : rouge et bleue, la toile en
    # fils sombres sur le rouge, les gros yeux sur le masque à part
    p = nouveau('haut', 'araignee', 'Combinaison tissée', ('#d8263a', '#2a4ad0'))
    b, m, j = combinaison(p, ampleur_j=0, pieds=True, largeur=.3)
    T, B, J, P = p.calques['Torse'], p.calques['Bras'], p.calques['Jambes'], p.calques['Pieds']
    for px, zone in ((T, lambda x, y: x <= 24 or x >= 38), (B, lambda x, y: False), (J, lambda x, y: y <= 64)):
        for (x, y) in list(px):
            if zone(x, y) and px[(x, y)] in 'abcde': px[(x, y)] = 'fghij'['abcde'.index(px[(x, y)])]
    for px in (T, B, J, P):
        for (x, y) in list(px):
            if px[(x, y)] in 'abc' and ((x - 31) % 5 == 0 or (y - 30) % 5 == 0): px[(x, y)] = 'd' if px[(x, y)] != 'a' else 'c'
    # LA COMBINAISON D'ABRI : bleue, la bande jaune, le numéro
    p = nouveau('haut', 'abri', 'Combinaison d\'abri', ('#2a5ad0', '#f2c81a'))
    b, m, j = combinaison(p, largeur=.3)
    T, B, J = p.calques['Torse'], p.calques['Bras'], p.calques['Jambes']
    for y in range(29, 47):
        for x in (31, 32): poser_si(T, (x, y), 'f' if x == 31 else 'h', T)
    for q, t in bande({q for q in b if any((q[0] + dx, q[1] + dy) in ENCOLURE for dx, dy in ((0, -1), (1, 0), (-1, 0), (1, -1), (-1, -1)))}).items(): T[q] = t
    for q in list(B):
        if q[1] in (45, 46): B[q] = 'f' if q[1] == 45 else 'h'
    ecrire(T, 34, 34, '33', 'f', ombre='e', dans=b)
    for x in range(21, 43):
        poser_si(J, (x, 46), 't', J); poser_si(J, (x, 47), 'u', J)
    boucle(J, 30, 46, 3, 2, dans=J)


def ouverture_veste(haut=29):
    return {(x, y) for y in range(haut, 49) for x in range(28, 36) if abs(x - 31.5) <= 1.5 + (y - haut) * .12}


def pop_culture():
    tenues_personnages()
    # des pièces de récompense deviennent disponibles dès la création : les
    # tenues de personnages s'en servent (le tueur en costume, le mercenaire
    # masqué, la chanteuse, le pirate)
    for cat, id in (('veste', 'costume'), ('bas', 'costume'), ('haut', 'chemise_cravate'), ('chaussures', 'derbies'),
                    ('bas', 'treillis'), ('haut', 'tactique'), ('bas', 'jupe'), ('chapeau', 'paille')):
        PIECES[cat][id].depart = True


# ---------------------------------------------------------------------------
# LES ENSEMBLES (le même contenu que la liste ENSEMBLES de js/histoire/creation.js :
# `py hd_heros.py --ensembles` l'imprime en JS). Chaque ensemble = un personnage.
# ---------------------------------------------------------------------------
NOIR, BLANC_ = '#1e1e24', '#f2f2f4'
ENSEMBLES = [
    # --- LE ROSTER ---
    ('LE ROSTER', 'NARUTO', dict(cheveux=('pics', '#f6c81e'), bandeau=('plaque', '#1e1e28', None), haut=('ninja', '#ff8c1a', NOIR), bas=('ninja', '#ff8c1a', '#2a3a6a'), chaussures=('sandales', '#1e2a48', None))),
    ('LE ROSTER', 'SORA', dict(cheveux=('sora', '#7e5028'), haut=None, veste=('sora', NOIR, '#d8263a'), bas=('sora', '#d8263a', '#2a5ad0'), chaussures=('geantes', '#f2c81a', NOIR), accessoire=None)),
    ('LE ROSTER', 'LÉON', dict(cheveux=('rideaux', '#7a5230'), haut=('chemise', '#b3bac6', '#42537d'), veste=('gilet_police', '#2b2d35', '#5a5e6a'), bas=('cargo', '#37467c', '#28345e'), chaussures=('rangers', '#1b1f2a', None))),
    ('LE ROSTER', 'ISAAC', dict(cheveux=('chauve', None), masque=('larmes', None, None), haut=None, bas=('short', '#e2b8b4', None), chaussures=None)),
    ('LE ROSTER', 'CHOPPER', dict(cheveux=('chauve', None), masque=('groin', None, None), haut=None, veste=('harnais', None, None), bas=('cargo', '#4a4e58', '#2a2e36'), chaussures=('rangers', None, None))),
    ('LE ROSTER', 'YOSHI', dict(chapeau=('capuche_dino', None, None), haut=('peluche', '#4ac03a', '#f4f2e8'), bas=None, chaussures=('geantes', '#e8702a', '#e8702a'))),
    ('LE ROSTER', '2HOLLIS', dict(cheveux=('long_lisse', '#e8d8a8'), lunettes=('wayfarer', None, None), haut=None, bas=('jean', '#1e1e24', None), accessoire=('chaine', None, None), chaussures=('rangers', '#16161a', None))),
    ('LE ROSTER', 'CYBERLEEK', dict(cheveux=('poireau', '#4ab83a'), lunettes=('visiere', '#1a1a22', '#35e0ff'), haut=('combi_cyber', '#2a5ad0', '#1a1a22'), bas=None, chaussures=('bottes_hautes', '#2a5ad0', '#1a1a22'))),
    ('LE ROSTER', 'MAMIE TRAYETTE', dict(cheveux=('chignon', '#c8c8cc'), lunettes=('rondes', None, None), haut=('tshirt', '#5a6a3a', '#3a4426'), veste=('camo', None, None), bas=('treillis', None, None), chaussures=('rangers', None, None))),
    ('LE ROSTER', 'YUKI', dict(chapeau=('capuche_loup', '#e8eaee', '#c8302a'), haut=('peluche', '#e8eaee', '#ffffff'), bas=None, chaussures=('geantes', '#e8eaee', '#c8302a'))),
    ('LE ROSTER', 'JINGLE BELLS', dict(masque=('casque_spartiate', '#c8302a', '#5df08a'), haut=('combi_noire', '#2a2c34', None), veste=('cuirasse', '#c8302a', '#2a8a4a'), bas=None, chaussures=('bottes_hautes', '#2a8a4a', None))),
    ('LE ROSTER', 'GARDIEN DE LA FRICADELLE', dict(cheveux=('plaque', '#1e1a18'), haut=('gardien', '#f2f4f8', '#e8a94a'), bas=('gardien', '#f2f4f8', '#e8a94a'), chaussures=('bottes_hautes', '#f2f4f8', None))),
    # --- ANIMÉ ---
    ('ANIMÉ', 'GOKU', dict(cheveux=('combattant', '#16141a'), haut=('gi', '#ff8a1a', '#2a4ab0'), bas=('gi', '#ff8a1a', None), chaussures=('bottes_combat', '#2a4ab0', '#d8302a'))),
    ('ANIMÉ', 'SUPER GUERRIER DORÉ', dict(cheveux=('super', '#ffd83a'), haut=('gi', '#ff8a1a', '#2a4ab0'), bas=('gi', '#ff8a1a', None), chaussures=('bottes_combat', '#2a4ab0', '#d8302a'))),
    ('ANIMÉ', 'LUFFY', dict(cheveux=('rebelle', '#16141a'), chapeau=('paille', '#e8c870', '#c8302a'), haut=None, veste=('gilet_pirate', '#d8263a', None), bas=('bermuda', '#3a6ad0', '#f2c81a'), chaussures=('sandales', '#6a4024', None))),
    ('ANIMÉ', 'GOJO', dict(cheveux=('rebelle', '#eef2f8'), bandeau=('bandeau_yeux', None, None), haut=('gakuran', '#1e2238', '#e8b830'), bas=('costume', '#1e2238', None), chaussures=('derbies', '#16161a', None))),
    ('ANIMÉ', 'KAKASHI', dict(cheveux=('pics', '#d8dce4'), masque=('kakashi', '#2a3048', None), bandeau=('plaque', '#1e2a48', None), haut=('tactique', '#2a3048', '#3a4258'), veste=('gilet_ninja', None, None), bas=('ninja', '#2a3048', '#2a3048'), chaussures=('sandales', '#1e2a48', None))),
    ('ANIMÉ', 'GON', dict(cheveux=('pics', '#16141a'), haut=('chasseur', None, None), bas=('short', '#2a8a4a', None), chaussures=('montantes', '#2a8a4a', '#f2f2f4'))),
    # --- SCIENCE-FICTION ---
    ('SCIENCE-FICTION', 'SUPER-SOLDAT', dict(masque=('casque_spartiate', None, None), haut=('combi_noire', None, None), veste=('cuirasse', '#5a7a3a', '#2a2c34'), bas=None, chaussures=('bottes_hautes', '#5a7a3a', None))),
    ('SCIENCE-FICTION', 'CHASSEUR DE PRIMES', dict(masque=('casque_t', None, None), haut=('combi_noire', '#4a4038', '#6a5a48'), veste=('cuirasse', '#b8bec8', '#4a4038'), accessoire=('jetpack', None, None), bas=None, chaussures=('bottes_hautes', '#6a5a48', None))),
    ('SCIENCE-FICTION', 'SEIGNEUR NOIR', dict(masque=('casque_sombre', None, None), haut=('combi_noire', '#16161c', '#3a3a44'), veste=None, accessoire=('cape', '#16161c', '#2a2a30'), bas=None, chaussures=('bottes_hautes', '#16161c', None))),
    ('SCIENCE-FICTION', 'EDGERUNNER', dict(cheveux=('undercut', '#2a2a30'), lunettes=('visiere', '#2a2f3a', '#35e0ff'), haut=('tshirt', NOIR, '#35e0ff'), veste=('edgerunner', None, None), bas=('techpant', '#24262e', '#35e0ff'), chaussures=('montantes', NOIR, '#35e0ff'))),
    ('SCIENCE-FICTION', 'CAPITAINE', dict(cheveux=('raie', '#3a2414'), haut=('capitaine', None, None), bas=('costume', NOIR, None), chaussures=('bottes_hautes', NOIR, None))),
    ('SCIENCE-FICTION', 'HABITANT DE L\'ABRI', dict(haut=('abri', None, None), bas=None, chaussures=('rangers', '#3a2d24', None))),
    # --- JEU VIDÉO ---
    ('JEU VIDÉO', 'MARIO', dict(cheveux=('court', '#3a2414'), chapeau=('casquette', '#d8263a', '#d8263a'), pilosite=('moustache_plombier', '#2a1c12', None), haut=('chemise', '#d8263a', '#d8263a'), veste=('salopette', '#2a4ad0', None), accessoire=('gants_blancs', None, None), chaussures=('geantes', '#6a4024', '#6a4024'))),
    ('JEU VIDÉO', 'LUIGI', dict(cheveux=('court', '#3a2414'), chapeau=('casquette', '#2a9a3a', '#2a9a3a'), pilosite=('moustache_plombier', '#2a1c12', None), haut=('chemise', '#2a9a3a', '#2a9a3a'), veste=('salopette', '#2a3aa0', None), accessoire=('gants_blancs', None, None), chaussures=('geantes', '#6a4024', '#6a4024'))),
    ('JEU VIDÉO', 'LINK', dict(cheveux=('mi_long', '#e8c860'), chapeau=('bonnet_pointu', None, None), haut=('tunique', None, None), bas=('collant', None, None), chaussures=('bottes_cuir', None, None))),
    ('JEU VIDÉO', 'CLOUD', dict(cheveux=('pics', '#f0d870'), haut=('soldat', None, None), bas=('baggy', '#2a2e4a', None), chaussures=('rangers', '#4a2c14', None))),
    ('JEU VIDÉO', 'KRATOS', dict(cheveux=('chauve', None), pilosite=('bouc', '#16141a', None), masque=('peinture_guerre', None, None), haut=('spartiate', None, None), bas=('pagne', None, None), chaussures=('sandales', '#6a4024', None))),
    ('JEU VIDÉO', 'GERALT', dict(cheveux=('queue', '#e8eaee'), haut=('tactique', '#2a2622', '#3a342e'), veste=('sorceleur', None, None), bas=('jean', '#2a2622', None), chaussures=('bottes_cuir', '#2a2622', '#3a342e'))),
    ('JEU VIDÉO', 'MIKU', dict(cheveux=('couettes_longues', '#35c8c0'), haut=('chanteuse', None, None), bas=('jupe', '#2a2a30', '#35c8c0'), chaussures=('cuissardes', None, None))),
    ('JEU VIDÉO', 'HOMME-ARAIGNÉE', dict(masque=('masque_araignee', None, None), haut=('araignee', None, None), bas=None, chaussures=None)),
    ('JEU VIDÉO', 'HÉRISSON BLEU', dict(cheveux=('pics', '#2a5ae0'), haut=('peluche', '#2a5ae0', '#f2c890'), accessoire=('gants_blancs', None, None), bas=None, chaussures=('geantes', '#d8263a', '#f4f4f6'))),
    ('JEU VIDÉO', 'TUEUR EN COSTUME', dict(cheveux=('chauve', None), haut=('chemise_cravate', '#f2f2f4', '#c8302a'), veste=('costume', '#16161c', '#16161c'), bas=('costume', '#16161c', None), chaussures=('derbies', '#16161a', None))),
    ('JEU VIDÉO', 'MERCENAIRE MASQUÉ', dict(masque=('hockey', None, None), haut=('tactique', '#3a3a32', '#4a4a40'), bas=('treillis', None, None), chaussures=('rangers', None, None))),
]


# ===========================================================================
# L'EXPORT POUR LE JEU : js/histoire/donnees/pieces-heros.js
# Chaque calque en rangées creuses : [y, x0, "lettres"] ('.' = rien).
# ===========================================================================
def _rangees(px):
    lignes = {}
    for (x, y), t in px.items():
        if 0 <= x < L and 0 <= y < H: lignes.setdefault(y, {})[x] = t
    out = []
    for y in sorted(lignes):
        xs = lignes[y]
        x0, x1 = min(xs), max(xs)
        out.append([y, x0, ''.join(xs.get(x, '.') for x in range(x0, x1 + 1))])
    return out


def exporter():
    tout()
    donnees = {
        'calques': CALQUES, 'ordre': ORDRE, 'peaux': PEAUX,
        'base': {c: _rangees(px) for c, px in base().items()},
        'pieces': {},
    }
    for cat, lot in PIECES.items():
        donnees['pieces'][cat] = {}
        for id, p in lot.items():
            e = {'nom': p.nom, 'c': p.couleurs, 'd': p.depart,
                 'q': {c: _rangees(px) for c, px in p.calques.items() if px}}
            if p.fixes: e['f'] = p.fixes
            if p.cache:
                e['k'] = _rangees({(x, y): '1' for y in range(H) for x in range(L) if p.cache(x, y)})
            donnees['pieces'][cat][id] = e
    js = ('// FICHIER FABRIQUÉ par mockups/etudes/hd_heros.py — ne pas retoucher à la main.\n'
          '// Le héros du mode histoire en pièces 64×80 : le corps de base (peau, yeux) et\n'
          '// toutes les pièces (coiffures, hauts, bas, chaussures, accessoires, armures),\n'
          '// en tons d\'emplacements (a-e : couleur 1, f-j : couleur 2, majuscules : fixes).\n'
          'export const HEROS = ' + json.dumps(donnees, ensure_ascii=False, separators=(',', ':')) + ';\n')
    sortie = os.path.join(REPO, 'js', 'histoire', 'donnees', 'pieces-heros.js')
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    io.open(sortie, 'w', encoding='utf-8', newline='\n').write(js)
    return sortie, len(js)


def ensembles_js():
    """La liste ENSEMBLES de js/histoire/creation.js, en JS, à recoller."""
    def v(x):
        if x is None: return 'null'
        if isinstance(x, (tuple, list)): return '[' + ', '.join(v(i) for i in x) + ']'
        return "'" + str(x).replace("'", "\\'") + "'"
    lignes = []
    for g, nom, en in ENSEMBLES:
        champs = ["groupe: %s" % v(g), "nom: %s" % v(nom)] + ['%s: %s' % (k, v(x)) for k, x in en.items()]
        lignes.append('  { ' + ', '.join(champs) + ' },')
    return '\n'.join(lignes)


if __name__ == '__main__':
    if '--ensembles' in sys.argv:
        print(ensembles_js()); sys.exit()
    print('écrit : %s (%d caractères)' % exporter())
    print({cat: len(lot) for cat, lot in PIECES.items()})
