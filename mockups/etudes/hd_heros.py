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
ORDRE = ['bas', 'chaussures', 'haut', 'veste', 'armure', 'arme', 'pilosite', 'cheveux', 'bandeau', 'lunettes', 'masque', 'chapeau']
DEFAUT = {'peau': '#f3caa4', 'yeux': '#2f7fe0',
          'cheveux': ('court', '#5a3a22', None), 'pilosite': None,
          'haut': ('tshirt', None, None), 'veste': None, 'bas': ('jean', None, None),
          'chaussures': ('baskets', None, None), 'lunettes': None, 'masque': None, 'bandeau': None, 'chapeau': None,
          'armure': []}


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


if __name__ == '__main__':
    print('écrit : %s (%d caractères)' % exporter())
    print({cat: len(lot) for cat, lot in PIECES.items()})
