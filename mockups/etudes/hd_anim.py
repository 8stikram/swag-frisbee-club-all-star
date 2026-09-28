# -*- coding: utf-8 -*-
# LES ANIMATIONS HD DE NARUTO — le squelette et les images dessinées.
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
# Lancer : py mockups/etudes/hd_anim.py [--png dossier]
import io, os, sys, json, math

ICI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(ICI))
L, H = 64, 80
# La boîte de sortie déborde du dessin : un bras tendu, un plongeon, un pan
# du bandeau qui vole sortent du 64x80. Le coin (0,0) du dessin y tombe en
# (OX, OY) ; le sol (bas du dessin) en OY + 80.
BL, BH, OX, OY = 128, 104, 24, 16


def charger():
    o = json.load(io.open(os.path.join(ICI, 'hd_valides', 'naruto-64x80-jingle.json'), encoding='utf-8'))
    d = list(o.get('dessins', o).values())[0]
    cq = {}
    for c in d['calques']:
        g = {}
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': g[(x, int(y))] = ch
        cq[c['nom'].replace('ê', 'e')] = g   # « Tête » -> « Tete »
    return cq, d['couleurs'], d['lignes']


# ---------------------------------------------------------------------------
# LE DÉCOUPAGE. Naruto regarde vers la droite, de trois quarts : le côté
# gauche de l'image est son côté PROCHE (bras sur la hanche, jambe à la
# sacoche), le côté droit son côté LOINTAIN (poing de garde, jambe arrière).
# Chaque pièce : son parent, son pivot (en pixels du dessin, coins de pixel),
# et la règle qui lui attribue les pixels de ses calques.
# ---------------------------------------------------------------------------
def jambe_loin(x, y): return x >= 33 or (x == 32 and y <= 49)
def bras_loin_avant(x, y): return (y <= 36 and x >= 47) or (y >= 36 and x >= 46)
def sacoche(x, y): return x <= 20 and 54 <= y <= 61

# Ordre = ordre de dessin, du fond vers l'avant.
PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('bras_l_avant',  'bras_l_haut',  (46.5, 41.0),  'Bras',   lambda x, y: x >= 40 and bras_loin_avant(x, y)),
    ('bras_l_haut',   'torse',        (43.5, 33.0),  'Bras',   lambda x, y: x >= 40 and not bras_loin_avant(x, y)),
    ('pied_l',        'tibia_l',      (43.0, 74.0),  'Pieds',  lambda x, y: x >= 32 and y >= 74),
    ('tibia_l',       'cuisse_l',     (40.5, 58.0),  'Jambes+Pieds', lambda x, y: jambe_loin(x, y) and 58 <= y <= 73),
    ('cuisse_l',      'bassin',       (37.0, 49.0),  'Jambes', lambda x, y: jambe_loin(x, y) and y <= 57),
    ('pied_p',        'tibia_p',      (22.5, 74.0),  'Pieds',  lambda x, y: x < 32 and y >= 74),
    ('tibia_p',       'cuisse_p',     (24.5, 58.0),  'Jambes+Pieds', lambda x, y: not jambe_loin(x, y) and 58 <= y <= 73 and not sacoche(x, y)),
    ('cuisse_p',      'bassin',       (28.0, 49.0),  'Jambes', lambda x, y: not jambe_loin(x, y) and (y <= 57 or sacoche(x, y))),
    ('pan_bas',       'tete',         (19.5, 18.5),  'Tete',   lambda x, y: x <= 18 and 18 <= y <= 22),
    ('pan_haut',      'tete',         (19.5, 15.5),  'Tete',   lambda x, y: x <= 18 and 13 <= y <= 17),
    ('tete',          'torse',        (31.5, 27.5),  'Tete',   lambda x, y: not (x <= 18 and 13 <= y <= 22)),
    ('torse',         'bassin',       (32.0, 47.5),  'Torse',  lambda x, y: True),
    ('bras_p_haut',   'torse',        (21.0, 32.0),  'Bras',   lambda x, y: x < 40 and y <= 39),
    ('bras_p_avant',  'bras_p_haut',  (15.5, 39.5),  'Bras',   lambda x, y: x < 40 and y >= 40),
]
# Le bassin n'a pas de pixels : c'est la racine, entre le torse et les jambes.
RACINE = ('bassin', (32.0, 48.0))
# La tête reste DROITE tant qu'elle ne penche que de quelques degrés : une
# petite rotation rééchantillonne le visage et un œil « saute » d'un pixel (il
# l'a vu en course, le 29/09). Au-delà de ce seuil (lancer, plongeon…), la
# bascule est franche et se lit comme voulue.
REDRESSER = {'tete': 12}


def decouper():
    cq, pal, image = charger()
    pris = {}
    pieces = []
    for nom, parent, pivot, calques, regle in PIECES:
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
CONTOURS = set('DCVUTbavutsp')   # les tons de trait : on ne les étire pas vers l'intérieur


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
                    # la couleur : celle d'un pixel plein de la pièce, un cran
                    # vers l'intérieur si le voisin direct est un trait
                    src = (x, y)
                    c = px.get(src) or cache.get(src)
                    ins = (x - dx, y - dy)
                    if c in CONTOURS and (px.get(ins) or cache.get(ins)) and (px.get(ins) or cache.get(ins)) not in CONTOURS:
                        c = px.get(ins) or cache.get(ins)
                    neuf[q] = c
            cache.update(neuf)
        p['cache'] = cache
    return pieces


# ---------------------------------------------------------------------------
# LE RENDU SUR LA GRILLE. Une pièce tournée est rééchantillonnée pixel par
# pixel, au plus proche, dans une version agrandie 4x (Scale2x deux fois) :
# c'est le principe de RotSprite, qui garde des traits propres là où une
# rotation brute laisse des marches doubles. Le résultat reste du pixel art,
# aligné sur la grille du 64x80 — aucun sous-pixel.
# Le même algorithme tourne dans mockups/naruto-hd-anim.js.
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
    rx, ry = RACINE[1]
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
        if nom in REDRESSER:
            haut = math.atan2(par[1], par[0])            # la bascule de ce qui la porte
            if abs(haut + a) < math.radians(REDRESSER[nom]): a = -haut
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


def poser(pieces, pose, ordre=None):
    M = matrices(pieces, pose)
    out = [['.'] * BL for _ in range(BH)]
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    suite = pieces if ordre is None else sorted(pieces, key=lambda p: ordre.get(p['nom'], rang[p['nom']]))
    for p in suite:
        a, b, c, d, e, f = M[p['nom']]
        det = a * d - b * c
        ia, ib, ic, idd = d / det, -b / det, -c / det, a / det
        x0, y0, w, h = p['boite']
        coins = [(x0, y0), (x0 + w, y0), (x0, y0 + h), (x0 + w, y0 + h)]
        X = [a * x + c * y + e for x, y in coins]; Y = [b * x + d * y + f for x, y in coins]
        g4 = p['g4']
        for v in range(max(0, int(math.floor(min(Y)))), min(BH, int(math.ceil(max(Y))) + 1)):
            for u in range(max(0, int(math.floor(min(X)))), min(BL, int(math.ceil(max(X))) + 1)):
                cx, cy = u + .5 - e, v + .5 - f
                sx, sy = ia * cx + ic * cy, ib * cx + idd * cy
                gx, gy = int(math.floor((sx - x0) * 4)), int(math.floor((sy - y0) * 4))
                if 0 <= gx < 4 * w and 0 <= gy < 4 * h:
                    ch = g4[gy][gx]
                    if ch != '.': out[v][u] = ch
    return [''.join(r) for r in out]


def rig(tete='normale'):
    pieces, pal, image = decouper()
    remplir_caches(pieces)
    if tete != 'normale':
        t = next(p for p in pieces if p['nom'] == 'tete')
        for y, (x0, motif) in VISAGES[tete].items():
            for i, ch in enumerate(motif):
                if ch != ' ': t['px'][(x0 + i, y)] = ch
    for p in pieces: preparer(p)
    return pieces, pal, image


# ---------------------------------------------------------------------------
# LES EXPRESSIONS. Retouches du visage (lignes 20 à 26 de SON dessin), posées
# sur la pièce « tete » : elles tournent avec elle. Yeux : x 28-31 et 35-38.
# ---------------------------------------------------------------------------
VISAGES = {
    # l'effort : paupières serrées, mâchoire crispée (dash, charge)
    'effort': {
        20: (28, "NNNN   NNNN"),
        21: (28, "2222   2222"),
        22: (28, "NNNN   NNNN"),
        25: (32, "NN4N"),
        26: (32, "N44N"),
    },
    # le cri du lancer : sourcils froncés, pupilles fixes, bouche grande ouverte
    'cri': {
        20: (28, "N222   222N"),
        21: (28, "2z10   Oz12"),
        22: (28, "NyzN   NyzN"),
        24: (32, "N22N"),
        25: (32, "2442"),
        26: (32, "N22N"),
    },
    # sonné : les yeux en croix, la bouche de travers
    'etourdi': {
        20: (28, "2NN2   2NN2"),
        21: (28, "N22N   N22N"),
        22: (28, "2NN2   2NN2"),
        25: (32, "N4NN"),
        26: (32, "NN44"),
    },
}


# ---------------------------------------------------------------------------
# LES ANIMATIONS. Une pose = des angles (en degrés, sens horaire à l'écran,
# autour du pivot de chaque pièce, par rapport à SON dessin), plus pour la
# racine : décalage x/y, bascule `rot`, écrasement sx/sy ; et `decal`, un
# glissement en pixels d'une pièce (et de ce qu'elle porte).
#
# Repères (il regarde vers la droite) :
#   torse +    = penché en avant        tete +     = menton qui descend
#   cuisse +   = jambe vers l'arrière    tibia +    = genou qui plie
#   bras_p_haut - = bras proche vers l'avant ; bras_l_haut - = bras de garde vers l'avant
#   pan +      = le pan du bandeau se soulève
# Les DEUX techniques lisent ces mêmes poses clés :
#   - pièces articulées : interpolées en continu, 60 fois par seconde ;
#   - images dessinées : chaque clé posée une fois, retouchée, puis jouée
#     image par image avec ses temps de pose.
# ---------------------------------------------------------------------------
def course(phi, tenir=False):
    s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
    a_p, a_l = -14 - 30 * s, 14 + 30 * s                 # cuisses, depuis sa garde écartée
    t_p, t_l = 10 + 55 * max(0, c), 10 + 55 * max(0, -c)  # le genou plie quand la jambe revient
    rot = 6
    pose = {
        'y': 3 * abs(s) - 1, 'rot': rot,
        # SON dessin a les pieds ouverts vers l'extérieur (sa garde) ; en
        # courant, les deux pointent vers l'avant : le pied proche se retourne.
        'miroir': ['pied_p'],
        'angles': {
            'cuisse_p': a_p, 'tibia_p': t_p, 'pied_p': -.8 * (rot + a_p + t_p),
            'cuisse_l': a_l, 'tibia_l': t_l, 'pied_l': -.8 * (rot + a_l + t_l),
            'torse': 7 + 2 * math.cos(4 * math.pi * phi), 'tete': -9,
            # bras en balancier : l'avant-bras pend vers l'arrière quand le coude
            # recule, et remonte devant quand le bras vient en avant
            'bras_p_haut': -36 + 38 * s, 'bras_p_avant': 59 + 27 * s,
            'bras_l_haut': 21 - 38 * s, 'bras_l_avant': 80 - 27 * s,
            'pan_haut': 8 + 9 * math.sin(4 * math.pi * phi), 'pan_bas': 12 + 9 * math.sin(4 * math.pi * phi + 1.3),
        }}
    if tenir: pose['angles'].update(TENIR)
    return pose


# Le disque tenu : bras le long du corps, avant-bras à l'horizontale, le
# poing devant la hanche. Le mockup dessine le disque AU POING (voir `mains`
# dans l'export) : il suit la main, quelle que soit la pose.
TENIR = {'bras_l_haut': 11, 'bras_l_avant': 51}

ATTENTE = [
    (0, {}),
    (.5, {'decal': {'torse': (0, 1)},
          'angles': {'tete': 3, 'bras_l_haut': -4, 'bras_l_avant': -5, 'bras_p_haut': 3,
                     'pan_haut': 7, 'pan_bas': -6}}),
]


def avec_tenir(cles):
    out = []
    for t, pose in cles:
        q = json.loads(json.dumps(pose)); q.setdefault('angles', {})
        for k, v in TENIR.items(): q['angles'][k] = q['angles'].get(k, 0) * .3 + v
        out.append((t, q))
    return out


ANIMS = {
    # boucle en temps : 2 s par respiration
    'attente': {'type': 'boucle', 'duree': 2.0, 'cles': ATTENTE, 'images': 4},
    'attente_tenir': {'type': 'boucle', 'duree': 2.0, 'cles': avec_tenir(ATTENTE), 'images': 4},
    # boucle en foulée : la phase avance avec la distance parcourue
    'course': {'type': 'foulee', 'cles': [(i / 12, course(i / 12)) for i in range(12)], 'images': 6},
    'course_tenir': {'type': 'foulee', 'cles': [(i / 12, course(i / 12, True)) for i in range(12)], 'images': 6},
    # la charge : 0 -> 1 avec la jauge
    'charge': {'type': 'progres', 'tete': [(0, 'normale'), (.45, 'effort')], 'cles': [
        (0, {'angles': dict(TENIR)}),
        (1, {'y': 2, 'rot': -4, 'x': -1,
             'angles': {'torse': -9, 'tete': 13, 'bras_l_haut': -52, 'bras_l_avant': 112,
                        'bras_p_haut': 42, 'bras_p_avant': -48,
                        'cuisse_p': 8, 'tibia_p': 16, 'pied_p': -12, 'cuisse_l': -10, 'tibia_l': 20, 'pied_l': -8,
                        'pan_haut': 6, 'pan_bas': 4}}),
    ], 'images': [0, .5]},
    # le lancer : 0 -> 1 sur la pose de tir du jeu (0,28 s)
    'lancer': {'type': 'progres', 'tete': [(0, 'cri'), (.7, 'normale')], 'cles': [
        (0, {'rot': 8, 'x': 3,
             'angles': {'torse': 16, 'tete': 4, 'bras_l_haut': -100, 'bras_l_avant': 150,
                        'bras_p_haut': 55, 'bras_p_avant': -30,
                        'cuisse_p': 18, 'tibia_p': 22, 'pied_p': -18, 'cuisse_l': -24, 'tibia_l': 8, 'pied_l': 10,
                        'pan_haut': 18, 'pan_bas': 14}}),
        (.4, {'rot': 6, 'x': 3,
              'angles': {'torse': 22, 'tete': 2, 'bras_l_haut': -28, 'bras_l_avant': 118,
                         'bras_p_haut': 38, 'bras_p_avant': -20,
                         'cuisse_p': 14, 'tibia_p': 18, 'pied_p': -14, 'cuisse_l': -20, 'tibia_l': 10, 'pied_l': 8,
                         'pan_haut': 10, 'pan_bas': 8}}),
        (1, {}),
    ], 'images': [0, .3, .65]},
    # le dash vers l'avant, façon « Naruto run » (demandé le 29/09) : le buste
    # couché vers l'avant, les deux bras tendus droit derrière lui.
    # Bras : monde = repos + bascule + torse + angle ; repos 126° (proche) et
    # 69° (garde) pour le haut, 22° et -66° pour l'avant-bras. Le proche vise
    # 175° (droit derrière), le lointain 158°, juste dessous. De trois quarts,
    # l'épaule lointaine est à l'AVANT du buste : on la glisse vers le dos
    # (decal) pour que ce bras-là dépasse aussi derrière lui.
    'dash': {'type': 'progres', 'tete': [(0, 'effort')], 'cles': [
        (0, {'y': 2, 'sx': 1.08, 'sy': .92, 'miroir': ['pied_p'],
             'angles': {'torse': 12, 'tete': -6, 'bras_p_haut': 10, 'bras_p_avant': 60, 'bras_l_haut': 50, 'bras_l_avant': 110}}),
        (.3, {'rot': 18, 'x': 2, 'miroir': ['pied_p'], 'decal': {'bras_l_haut': (-15, 1)},
              'angles': {'torse': 17, 'tete': -22, 'cuisse_p': 26, 'tibia_p': 22, 'pied_p': -24,
                         'cuisse_l': -40, 'tibia_l': 48, 'pied_l': -22,
                         'bras_p_haut': 14, 'bras_p_avant': 104, 'bras_l_haut': 54, 'bras_l_avant': 135,
                         'pan_haut': 24, 'pan_bas': 28}}),
        (1, {'rot': 16, 'x': 2, 'miroir': ['pied_p'], 'decal': {'bras_l_haut': (-15, 1)},
             'angles': {'torse': 16, 'tete': -20, 'cuisse_p': 24, 'tibia_p': 18, 'pied_p': -20,
                        'cuisse_l': -36, 'tibia_l': 42, 'pied_l': -18,
                        'bras_p_haut': 17, 'bras_p_avant': 104, 'bras_l_haut': 57, 'bras_l_avant': 135,
                        'pan_haut': 20, 'pan_bas': 24}}),
    ], 'images': [0, .3]},
    # le dash vers l'arrière : il recule en se protégeant
    'dash_arriere': {'type': 'progres', 'tete': [(0, 'effort')], 'cles': [
        (0, {'y': 2, 'sx': 1.06, 'sy': .94}),
        (.3, {'rot': -10, 'x': -2,
              'angles': {'torse': -8, 'tete': 6, 'cuisse_p': 10, 'tibia_p': 30, 'cuisse_l': -34, 'tibia_l': 12, 'pied_l': 14,
                         'bras_p_haut': -60, 'bras_p_avant': -20, 'bras_l_haut': -40, 'bras_l_avant': 10,
                         'pan_haut': -6, 'pan_bas': -4}}),
        (1, {'rot': -8, 'x': -2,
             'angles': {'torse': -6, 'tete': 5, 'cuisse_p': 8, 'tibia_p': 26, 'cuisse_l': -30, 'tibia_l': 12, 'pied_l': 12,
                        'bras_p_haut': -50, 'bras_p_avant': -20, 'bras_l_haut': -34, 'bras_l_avant': 10}}),
    ], 'images': [0, .3]},
    # le plongeon : 0 -> 1 sur sa durée ; bras tendus vers le disque
    'plongeon': {'type': 'progres', 'tete': [(0, 'effort')], 'cles': [
        (0, {'rot': 28, 'y': -3, 'x': 2,
             'angles': {'torse': 8, 'tete': -14, 'bras_l_haut': -125, 'bras_l_avant': 135,
                        'bras_p_haut': -190, 'bras_p_avant': 70,
                        'cuisse_p': 30, 'tibia_p': 30, 'cuisse_l': 10, 'tibia_l': 40, 'pan_haut': 20, 'pan_bas': 26}}),
        (.5, {'rot': 72, 'y': 4, 'x': 8,
              'angles': {'torse': 4, 'tete': -24, 'bras_l_haut': -150, 'bras_l_avant': 150,
                         'bras_p_haut': -205, 'bras_p_avant': 90,
                         'cuisse_p': 12, 'tibia_p': 10, 'pied_p': 20, 'cuisse_l': -4, 'tibia_l': 14, 'pied_l': 20,
                         'pan_haut': 30, 'pan_bas': 34}}),
        (1, {'rot': 88, 'y': 20, 'x': 8,
             'angles': {'torse': 2, 'tete': -28, 'bras_l_haut': -150, 'bras_l_avant': 150,
                        'bras_p_haut': -205, 'bras_p_avant': 90,
                        'cuisse_p': 6, 'tibia_p': 20, 'pied_p': 20, 'cuisse_l': -6, 'tibia_l': 24, 'pied_l': 20,
                        'pan_haut': 10, 'pan_bas': 14}}),
    ], 'images': [0, .35, .8]},
    # à plat au sol après un plongeon raté, le temps de se relever
    'a_terre': {'type': 'progres', 'tete': [(0, 'etourdi')], 'cles': [
        (0, {'rot': 90, 'y': 22, 'x': 8,
             'angles': {'torse': 0, 'tete': -24, 'bras_l_haut': -150, 'bras_l_avant': 150,
                        'bras_p_haut': -205, 'bras_p_avant': 90,
                        'cuisse_p': 4, 'tibia_p': 16, 'pied_p': 20, 'cuisse_l': -8, 'tibia_l': 20, 'pied_l': 20,
                        'pan_haut': -10, 'pan_bas': -16}}),
        (.7, {'rot': 86, 'y': 21, 'x': 8,
              'angles': {'torse': 0, 'tete': -16, 'bras_l_haut': -120, 'bras_l_avant': 120,
                         'bras_p_haut': -170, 'bras_p_avant': 70,
                         'cuisse_p': 10, 'tibia_p': 40, 'pied_p': 10, 'cuisse_l': -2, 'tibia_l': 44, 'pied_l': 10,
                         'pan_haut': -12, 'pan_bas': -18}}),
        (1, {'rot': 40, 'y': 8, 'x': 4,
             'angles': {'torse': 10, 'tete': -6, 'cuisse_p': 20, 'tibia_p': 60, 'cuisse_l': -20, 'tibia_l': 50,
                        'bras_p_haut': -60, 'bras_l_haut': -20}}),
    ], 'images': [0, .7]},
    # sonné : il tangue, la tête roule, les bras pendent
    'etourdi': {'type': 'boucle', 'duree': .9, 'tete': [(0, 'etourdi')], 'cles': [
        (0, {'x': -1, 'decal': {'tete': (-1, 0)},
             'angles': {'torse': -6, 'tete': -9, 'bras_p_haut': -30, 'bras_p_avant': 40, 'bras_l_haut': 30, 'bras_l_avant': 70,
                        'tibia_p': 8, 'tibia_l': 4, 'pan_haut': -8, 'pan_bas': -10}}),
        (.5, {'x': 1, 'decal': {'tete': (1, 1)},
              'angles': {'torse': 6, 'tete': 9, 'bras_p_haut': -40, 'bras_p_avant': 30, 'bras_l_haut': 14, 'bras_l_avant': 60,
                         'tibia_p': 4, 'tibia_l': 10, 'pan_haut': 4, 'pan_bas': 2}}),
    ], 'images': 4},
}


# ---------------------------------------------------------------------------
# L'INTERPOLATION — la même qu'en JavaScript (naruto-hd-anim.js).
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


RIGS = {}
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
                    g[y][x] = max(set(v), key=v.count)
            elif all(at(x + dx, y + dy) == '.' for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy):
                g[y][x] = '.'                          # pixel orphelin
    return [''.join(r) for r in g]


def point_monde(pieces, pose, nom, x, y):
    m = matrices(pieces, pose)[nom]
    return m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]


POING = (50.5, 33.5)   # le milieu du poing de garde, au repos (pièce bras_l_avant)
MAIN_P = (23.5, 43.0)  # la main posée sur la hanche, au repos (pièce bras_p_avant)


def disque_dans(nom):
    """La main qui tient le disque et le décalage du disque (vers l'avant, en
    pixels) : le poing de garde, disque un peu devant ; mais au dash, bras
    tendus derrière façon Naruto run, c'est la main proche, disque derrière."""
    if nom.startswith('dash'): return 'bras_p_avant', MAIN_P, -4
    return 'bras_l_avant', POING, 5


def image_b(nom, anim, t):
    pose = en_radians(pose_a(anim, t))
    pieces = rig_pour(tete_a(anim, t))
    return nettoyer(poser(pieces, pose))


def main_b(nom, anim, t):
    """Où dessiner le disque tenu, dans la boîte de sortie."""
    pose = en_radians(pose_a(anim, t))
    piece, pt, dx = disque_dans(nom)
    x, y = point_monde(rig_pour(tete_a(anim, t)), pose, piece, *pt)
    return [round(x + dx, 1), round(y, 1)]


def rogner(g):
    ys = [y for y, r in enumerate(g) if r.strip('.')]
    xs = [x for r in g for x, ch in enumerate(r) if ch != '.']
    x0, x1, y0, y1 = min(xs), max(xs) + 1, min(ys), max(ys) + 1
    return {'x': x0, 'y': y0, 'l': [r[x0:x1] for r in g[y0:y1]]}


def exporter():
    """mockups/naruto-hd-anim.donnees.js : le squelette, les poses, les images."""
    pieces, pal, _ = rig()
    variantes = {}
    for v in ['normale'] + list(VISAGES):
        t = next(p for p in rig_pour(v) if p['nom'] == 'tete')
        variantes[v] = {'boite': t['boite'], 'g': t['g']}
    donnees = {
        'boite': {'l': BL, 'h': BH, 'ox': OX, 'oy': OY},
        'racine': {'nom': RACINE[0], 'pivot': RACINE[1]},
        'pieces': [{'nom': p['nom'], 'parent': p['parent'], 'pivot': p['pivot'], 'boite': p['boite'], 'g': p['g']}
                   for p in pieces],
        'tetes': variantes,
        'pal': pal,
        'anims': {n: {'type': a['type'], 'duree': a.get('duree'), 'cles': a['cles'], 'tete': a.get('tete', []),
                      'images': [t for t, _ in instants_b(a)]}
                  for n, a in ANIMS.items()},
        'images': {n: [dict(rogner(image_b(n, a, t)), main=main_b(n, a, t)) for t, _ in instants_b(a)]
                   for n, a in ANIMS.items()},
        'mains': {'bras_l_avant': POING, 'bras_p_avant': MAIN_P},
    }
    js = ('// FICHIER FABRIQUÉ par mockups/etudes/hd_anim.py — ne pas retoucher à la main.\n'
          '// Naruto HD découpé en pièces (d\'après SON dessin validé), ses poses clés,\n'
          '// et les images dessinées tirées de ces poses.\n'
          'export const NARUTO_HD = ' + json.dumps(donnees, ensure_ascii=False, separators=(',', ':')) + ';\n')
    sortie = os.path.join(REPO, 'mockups', 'naruto-hd-anim.donnees.js')
    io.open(sortie, 'w', encoding='utf-8', newline='\n').write(js)
    return sortie, len(js)


if __name__ == '__main__' and '--png' in sys.argv:
    dossier = sys.argv[sys.argv.index('--png') + 1]
    _, pal, _ = rig()
    rangees = []
    for nom, anim in ANIMS.items():
        rangees.append([image_b(nom, anim, t) for t, _ in instants_b(anim)])
    planche(os.path.join(dossier, 'anims.png'), rangees, pal, k=2)
    print('aperçu :', os.path.join(dossier, 'anims.png'))
    sys.exit(0)

if __name__ == '__main__':
    pieces, pal, image = rig()
    repos = poser(pieces, {})
    # Au repos, la pose recompose son dessin à l'identique.
    for y in range(H):
        assert repos[OY + y][OX:OX + L] == image[y], ('écart au repos, ligne', y, repos[OY + y][OX:OX + L], image[y])
    print('repos identique au dessin :', len(pieces), 'pièces')
    print('écrit : %s (%d caractères)' % exporter())
