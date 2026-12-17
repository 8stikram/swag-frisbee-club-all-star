# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE YUKI HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : yuki:64x80:fighter, le 29/09/2026) : le loup
# blanc en garde de boxe, le poing proche devant la poitrine (griffes en
# avant), le poing lointain levé (griffes en l'air), doudoune ouverte, short
# noir, gueule qui gronde.
#
# Ses gestes, choisis le 29/09 :
#   - la course : une course de BÊTE, penché en avant, les bras qui pendent
#     et balancent, de grandes foulées ;
#   - le dash : un BOND DE LOUP, ramassé puis lancé bas vers l'avant, les
#     deux pattes tendues griffes devant, les jambes qui filent derrière ;
#   - le lancer : classique (revers), comme les autres ;
#   - en plus : la QUEUE qui remue toute seule, les OREILLES qui se couchent
#     pendant le dash et se redressent après.
# Ses retours sur le premier jet (29/09) :
#   - « quand il se déplace, il n'y a qu'une main qui bouge, l'autre reste
#     statique » : le bras lointain n'avait pas d'épaule (cachée derrière le
#     buste sur son dessin) et ne bougeait que du coude. Il a maintenant un
#     haut de bras peint derrière le buste (invisible au repos) et balance
#     de l'épaule, comme l'autre ;
#   - « son épaule se déplace trop » : l'épaule proche est une pièce à part,
#     fixée au buste ; seul le bras en dessous balance ;
#   - « les jambes pas assez naturelles » : une vraie foulée en poses clés
#     (contact, amorti, poussée, jambe qui remonte derrière, passage, allonge)
#     au lieu de deux sinusoïdes ;
#   - « la main gauche reste collée au téton en courant » : le poing proche
#     tournait autour du poignet, au milieu du bras replié, donc restait à
#     hauteur de poitrine. Il tourne maintenant autour du COUDE (l'avant-bras
#     qui le relie au coude est peint, caché sous le haut du bras) : en
#     courant, il pend et balance au bout du bras ;
#   - « le dash comme l'ulti de Warwick » : ramassé, il BONDIT à
#     l'horizontale toutes griffes devant, retombe en levant une patte et
#     finit par un grand coup de griffe, dans une traînée rouge sang.
import math, json

CLE = 'yuki:64x80:fighter'
NOM_JS = 'YUKI_HD'
SORTIE = 'yuki-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
# la tête reste droite quand il se penche (course de bête, bond) : la gueule
# et l'œil se rééchantillonneraient mal
REDRESSER = {'tete': 25}
CONTOURS = set('EJgb')

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE (il regarde vers la droite, de trois quarts). Bras gauche de
# l'image = le PROCHE (épaule, coude en bas, poing devant la poitrine) ; bras
# droit = le LOINTAIN (l'épaule cachée derrière le buste, le coude en bas,
# l'avant-bras qui remonte jusqu'au poing levé). Les jambes sont digitigrades :
# cuisse, puis le tibia qui repart en arrière jusqu'au jarret, puis la patte.
# ---------------------------------------------------------------------------
def jambe_loin(x, y): return x >= 36
def oreille(x, y): return y <= 16
def poing_p(x, y): return 26 <= x < 40 and y >= 35

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('queue',         'bassin',       (29.5, 53.5),  'Queue',  lambda x, y: True),
    ('cuisse_l',      'bassin',       (39.0, 56.0),  'Jambes', lambda x, y: jambe_loin(x, y) and y <= 62),
    ('tibia_l',       'cuisse_l',     (45.0, 62.5),  'Jambes', lambda x, y: jambe_loin(x, y) and 63 <= y <= 75),
    ('pied_l',        'tibia_l',      (41.0, 75.5),  'Jambes', lambda x, y: jambe_loin(x, y) and y >= 76),
    ('cuisse_p',      'bassin',       (29.5, 55.5),  'Jambes', lambda x, y: not jambe_loin(x, y) and y <= 63),
    ('tibia_p',       'cuisse_p',     (28.5, 63.5),  'Jambes', lambda x, y: not jambe_loin(x, y) and 64 <= y <= 75),
    ('pied_p',        'tibia_p',      (24.5, 75.5),  'Jambes', lambda x, y: not jambe_loin(x, y) and y >= 76),
    # le haut du bras lointain, derrière le buste : personne ne l'a dessiné,
    # il est peint par completer() là où le buste le cache au repos
    ('bras_l_dos',    'torse',        (44.0, 36.0),  'Bras',   lambda x, y: False),
    ('torse',         'bassin',       (34.0, 54.0),  'Torse',  lambda x, y: True),
    ('bras_l_haut',   'torse',        (44.0, 36.0),  'Bras',   lambda x, y: x >= 40 and y >= 42),
    ('bras_l_avant',  'bras_l_haut',  (49.5, 43.0),  'Bras',   lambda x, y: x >= 40 and y <= 41),
    # l'avant-bras proche passe SOUS le haut du bras : au repos ils ne se
    # touchent pas (même image), et son bout caché, du coude au poignet, peut
    # être peint dessous
    ('bras_p_avant',  'bras_p_haut',  (22.0, 44.0),  'Bras',   lambda x, y: poing_p(x, y)),
    ('epaule_p',      'torse',        (24.0, 33.0),  'Bras',   lambda x, y: x < 40 and y <= 34 and not poing_p(x, y)),
    ('bras_p_haut',   'torse',        (23.5, 35.0),  'Bras',   lambda x, y: x < 40 and y >= 35 and not poing_p(x, y)),
    ('oreille_l',     'tete',         (40.5, 16.5),  'Tete',   lambda x, y: oreille(x, y) and x >= 38),
    ('oreille_p',     'tete',         (36.0, 16.5),  'Tete',   lambda x, y: oreille(x, y) and x < 38),
    ('tete',          'torse',        (37.0, 31.0),  'Tete',   lambda x, y: True),
]
RACINE = ('bassin', (34.0, 54.0))
# Sa traînée de dash, rouge sang : l'ulti de Warwick (demandé le 29/09).
FANTOME = {'couleur': '#ff2a3a', 'force': .72, 'opacite': .4}


def completer(pieces, devant):
    """Peint le haut du bras lointain, de l'épaule (cachée) au coude : un
    boudin de fourrure, seulement là où le buste et le bras le couvrent au
    repos (son dessin ne change pas d'un pixel)."""
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    boudin(pieces, devant, rang['bras_l_dos'], (44.5, 36.0), (50.0, 44.0), 3.8)
    # l'avant-bras proche, du coude au poignet, sous le haut du bras
    boudin(pieces, devant, rang['bras_p_avant'], (22.5, 44.0), (28.0, 40.0), 3.0)


def boudin(pieces, devant, i, a, b, r):
    """Un membre de fourrure de a à b, peint dans la pièce i, seulement là où
    une pièce posée devant le cache au repos."""
    px = pieces[i]['px']
    (ax, ay), (bx, by) = a, b
    for y in range(int(min(ay, by) - r) - 1, int(max(ay, by) + r) + 2):
        for x in range(int(min(ax, bx) - r) - 1, int(max(ax, bx) + r) + 2):
            if (x, y) in px or devant.get((x, y), -1) <= i: continue
            cx, cy = x + .5, y + .5
            dx, dy = bx - ax, by - ay
            t = max(0, min(1, ((cx - ax) * dx + (cy - ay) * dy) / (dx * dx + dy * dy)))
            d = math.hypot(cx - ax - t * dx, cy - ay - t * dy)
            if d > r: continue
            px[(x, y)] = 'B' if d <= r * .37 else 'C' if d <= r * .63 else 'D' if d <= r * .82 else 'E'


def cache_permis(nom, devant):
    """Le dessous caché ne passe pas d'une jambe sous un bras, ni d'une oreille
    sous l'autre, ni sous l'avant-bras lointain."""
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom.startswith('oreille') and devant.startswith('oreille'): return False
    # ni le coude lointain ni le buste ne se prolongent sous l'avant-bras
    # lointain : quand il pend, ce dessous formait un carré gris à côté du buste
    if nom in ('bras_l_haut', 'bras_l_dos', 'torse') and devant == 'bras_l_avant': return False
    # l'épaule proche ne déborde pas sous son poing
    if nom == 'epaule_p' and devant == 'bras_p_avant': return False
    return not (jambe(nom) and devant.startswith('bras'))


# ---------------------------------------------------------------------------
# LES POSES. Les bras se règlent en angles À L'ÉCRAN (0° = devant, 90° = en
# bas) ; bras() en tire les angles des pièces. Au repos : proche 105° (le haut
# du bras qui descend au coude) puis -33° (l'avant-bras qui remonte du coude
# au poing, devant la poitrine) ; lointain 55° puis -76° (l'avant-bras qui
# remonte au poing levé).
# ---------------------------------------------------------------------------
REPOS_BRAS = {'p': (105, -33), 'l': (55, -76)}


def bras(cote, haut, avant, corps=0):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    q = {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}
    if cote == 'l': q['bras_l_dos'] = a_h        # le haut peint suit le coude
    return q


def loin(avant, corps=0, dh=0):
    """Le bras lointain, l'épaule presque immobile (dh) : l'avant-bras fait le geste."""
    return bras('l', REPOS_BRAS['l'][0] + corps + dh, avant, corps)


def pose(*morceaux, **champs):
    q = {'angles': {}}
    for m in morceaux: q['angles'].update(m)
    q.update(champs)
    return q


# Le disque tenu : dans le poing proche, déjà devant la poitrine au repos —
# la prise du revers. Tenir ne change donc rien à ce bras.
TENIR = {}
OREILLES_COUCHEES = {'oreille_p': -38, 'oreille_l': -34}


# LA FOULÉE, jambe par jambe, en poses clés : (instant, cuisse, tibia, pointe
# du pied). La jambe proche touche le sol à 0 ; la lointaine à 0,5.
FOULEE = [
    (0.00, -30, 10, -10),     # contact : la patte se pose loin devant
    (0.12, -14, 30, 0),       # amorti : le genou plie sous le poids
    (0.30, 8, 20, 0),         # le corps passe au-dessus
    (0.45, 26, 20, 32),       # poussée : la jambe s'allonge derrière, sur les griffes
    (0.60, 14, 46, 24),       # la patte remonte derrière
    (0.78, -26, 52, 10),      # passage : le genou revient devant, la patte repliée
    (0.90, -40, 32, 0),       # allonge : la jambe se déplie vers l'avant
]


def foulee(u):
    """La pose d'une jambe à l'instant u, en Catmull-Rom (une courbe douce qui
    passe par chaque pose clé, sans arrêt à chacune)."""
    u %= 1
    n = len(FOULEE)
    for k in range(n):
        u0, u1 = FOULEE[k][0], FOULEE[(k + 1) % n][0] + (1 if k == n - 1 else 0)
        if u0 <= u < u1: break
    t = (u - u0) / (u1 - u0)
    P0, P1, P2, P3 = (FOULEE[(k + d) % n][1:] for d in (-1, 0, 1, 2))
    return [.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
            for a, b, c, d in zip(P0, P1, P2, P3)]


def course(phi, tenir=False):
    """La course de bête : penché en avant, grandes foulées, les deux bras qui
    pendent et balancent de l'épaule, la queue qui fouette."""
    rot, torse = 10, 5 + 2 * math.cos(4 * math.pi * (phi - .12))
    q = {'torse': torse, 'oreille_p': -10, 'oreille_l': -8,
         'queue': -8 + 12 * math.sin(2 * math.pi * phi)}
    for cote, dec in (('p', 0), ('l', .5)):
        cu, ti, po = foulee(phi + dec)
        q.update({'cuisse_' + cote: cu, 'tibia_' + cote: ti, 'pied_' + cote: -(rot + cu + ti) + po})
    corps = rot + torse
    # les bras à l'opposé des jambes : le proche part en arrière quand la
    # jambe proche avance ; le poing suit avec un temps de retard
    bal = math.cos(2 * math.pi * (phi + .05))
    lag = math.cos(2 * math.pi * (phi + .05) - .6)
    if tenir:   # le disque porté devant lui, à hauteur de ventre
        bp = bras('p', 98 + 6 * bal, 8 + 8 * lag, corps)
    else:       # le bras pend, le poing au bout, et balance
        bp = bras('p', 100 + 18 * bal, 96 + 34 * lag, corps)
    bl = bras('l', 86 - 22 * bal, 94 - 38 * lag, corps)
    # le corps descend à l'amorti et remonte à la poussée
    y = .9 * math.cos(4 * math.pi * (phi - .12)) + .3
    return pose(q, bp, bl, rot=rot, y=y)


# L'attente : il rebondit sur ses appuis, la queue remue, une oreille frémit.
# L'attente : il ABOIE deux fois (museau levé, puis jeté en avant, tout le
# corps qui suit), puis SE SECOUE comme un chien mouillé, oreilles au vent.
def _secoue(k):
    return pose({'torse': 6 * k, 'tete': -10 * k, 'queue': 14 * k, 'oreille_p': -24 * k}, rot=3 * k, x=k)


ATTENTE = [
    (0, pose({'queue': -7})),
    (.1, pose({'tete': -8, 'queue': 8}, y=-1, sy=1.03)),
    (.18, pose({'tete': 6, 'torse': 3, 'queue': 12, 'oreille_p': -14}, x=1, sx=1.05, sy=.95)),
    (.27, pose({'tete': -8, 'queue': 6}, y=-1, sy=1.03)),
    (.35, pose({'tete': 6, 'torse': 3, 'queue': 12, 'oreille_p': -14}, x=1, sx=1.05, sy=.95)),
    (.5, _secoue(1)), (.58, _secoue(-1)), (.66, _secoue(1)), (.74, _secoue(-.6)),
    (.86, pose({'queue': -2}, decal={'torse': (0, 1)})),
]


def avec_tenir(cles):
    out = []
    for t, q in cles:
        q = json.loads(json.dumps(q)); q['angles'].update(TENIR)
        out.append((t, q))
    return out


ANIMS = {
    'attente': {'type': 'boucle', 'duree': 2.4, 'cles': ATTENTE, 'images': 8},
    'attente_tenir': {'type': 'boucle', 'duree': 2.4, 'cles': avec_tenir(ATTENTE), 'images': 8},
    'course': {'type': 'foulee', 'cles': [(i / 24, course(i / 24)) for i in range(24)], 'images': 12},
    'course_tenir': {'type': 'foulee', 'cles': [(i / 24, course(i / 24, True)) for i in range(24)], 'images': 12},
    # la charge : le revers — le poing proche part en arrière, le buste tourne
    'charge': {'type': 'progres', 'cles': [
        (0, pose(TENIR)),
        (1, pose({'torse': -8, 'cuisse_p': -12, 'tibia_p': 16, 'pied_p': -4, 'cuisse_l': 10, 'tibia_l': 14, 'pied_l': -22,
                  'queue': 8}, bras('p', 150, 185, -10), rot=-3, y=2)),
    ], 'images': [0, .35, .7]},
    # le lancer : le bras repart devant, tendu, puis revient en garde
    'lancer': {'type': 'progres', 'cles': [
        (0, pose({'torse': 12, 'cuisse_p': -22, 'tibia_p': 8, 'pied_p': 14, 'cuisse_l': 18, 'tibia_l': 20, 'pied_l': -30,
                  'queue': -10}, bras('p', 20, 0, 18), rot=6, x=2)),
        (.4, pose({'torse': 16, 'cuisse_p': -18, 'tibia_p': 10, 'pied_p': 10, 'cuisse_l': 14, 'tibia_l': 18, 'pied_l': -24,
                   'queue': -6}, bras('p', -8, -20, 20), rot=5, x=2)),
        (1, pose({})),
    ], 'images': [0, .2, .45, .75]},
    # le dash, façon ULTI DE WARWICK : ramassé, les griffes armées derrière
    # lui ; il bondit à l'horizontale, les deux pattes tendues ; retombe en
    # levant une patte ; et finit par un grand coup de griffe, accroupi sur
    # sa proie (la dernière image reste un instant après le dash)
    'dash': {'type': 'progres', 'cles': [
        (0, pose({'torse': 12, 'cuisse_p': -30, 'tibia_p': 50, 'pied_p': -20, 'cuisse_l': -24, 'tibia_l': 46, 'pied_l': -22,
                  'queue': 18, 'tete': -8}, OREILLES_COUCHEES, bras('p', 150, 178, 12), bras('l', 138, 168, 12),
                 y=6, sx=1.08, sy=.9)),
        (.12, pose({'torse': 6, 'cuisse_p': 30, 'tibia_p': 6, 'pied_p': 30, 'cuisse_l': 12, 'tibia_l': 22, 'pied_l': 22,
                    'queue': -30, 'tete': -30}, OREILLES_COUCHEES, bras('p', 40, 12, 34), bras('l', 30, 2, 34),
                   rot=28, x=3, y=-1)),
        (.35, pose({'torse': 0, 'cuisse_p': 40, 'tibia_p': 4, 'pied_p': 36, 'cuisse_l': 56, 'tibia_l': 8, 'pied_l': 36,
                    'queue': -80, 'tete': -48}, OREILLES_COUCHEES, bras('p', -8, -14, 55), bras('l', -2, -8, 55),
                   rot=55, x=6, y=-6)),
        (.7, pose({'torse': 4, 'cuisse_p': -40, 'tibia_p': 40, 'pied_p': 0, 'cuisse_l': -18, 'tibia_l': 50, 'pied_l': -10,
                   'queue': -40, 'tete': -30}, OREILLES_COUCHEES, bras('p', -72, -96, 34), bras('l', 22, 40, 34),
                  rot=30, x=6, y=-2)),
        (1, pose({'torse': 10, 'cuisse_p': -44, 'tibia_p': 58, 'pied_p': -16, 'cuisse_l': -22, 'tibia_l': 52, 'pied_l': -20,
                  'queue': 10, 'tete': -22}, OREILLES_COUCHEES, bras('p', 22, 70, 34), bras('l', 12, 40, 34),
                 rot=24, x=4, y=5)),
    ], 'images': [0, .12, .35, .7, 1]},
    'dash_arriere': {'type': 'progres', 'cles': [
        (0, pose({}, y=2, sx=1.05, sy=.95)),
        (.3, pose({'torse': -6, 'cuisse_p': -24, 'tibia_p': 8, 'pied_p': 20, 'cuisse_l': 10, 'tibia_l': 24, 'pied_l': -20,
                   'queue': 14, 'oreille_p': -20, 'oreille_l': -18}, rot=-8, x=-2)),
        (1, pose({'torse': -5, 'cuisse_p': -20, 'tibia_p': 8, 'pied_p': 16, 'cuisse_l': 8, 'tibia_l': 20, 'pied_l': -16,
                  'queue': 10, 'oreille_p': -16, 'oreille_l': -14}, rot=-6, x=-2)),
    ], 'images': [0, .15, .3]},
    # le plongeon : il s'étale de tout son long, les pattes devant
    'plongeon': {'type': 'progres', 'cles': [
        (0, pose({'torse': 6, 'cuisse_p': 10, 'tibia_p': 30, 'cuisse_l': 28, 'tibia_l': 20, 'queue': -20},
                 OREILLES_COUCHEES, bras('p', 20, 10, 34), loin(0, 34), rot=28, y=-3, x=2)),
        (.5, pose({'torse': 3, 'cuisse_p': -4, 'tibia_p': 12, 'pied_p': 20, 'cuisse_l': 10, 'tibia_l': 10, 'pied_l': 20,
                   'queue': -50}, OREILLES_COUCHEES, bras('p', 8, 0, 75), loin(-5, 75), rot=72, y=4, x=8)),
        (1, pose({'torse': 2, 'cuisse_p': -6, 'tibia_p': 22, 'pied_p': 20, 'cuisse_l': 6, 'tibia_l': 18, 'pied_l': 20,
                  'queue': -70}, OREILLES_COUCHEES, bras('p', 8, 0, 88), loin(-5, 88), rot=86, y=18, x=8)),
    ], 'images': [0, .25, .5, .8]},
    'a_terre': {'type': 'progres', 'cles': [
        (0, pose({'cuisse_p': -8, 'tibia_p': 18, 'pied_p': 20, 'cuisse_l': 4, 'tibia_l': 16, 'pied_l': 20, 'queue': -70},
                 OREILLES_COUCHEES, bras('p', 8, 0, 90), loin(-5, 90), rot=90, y=20, x=8)),
        (.7, pose({'cuisse_p': -2, 'tibia_p': 40, 'pied_p': 10, 'cuisse_l': 10, 'tibia_l': 36, 'pied_l': 10, 'queue': -40},
                  bras('p', 40, 20, 86), loin(10, 86), rot=86, y=19, x=8)),
        (1, pose({'torse': 8, 'cuisse_p': -18, 'tibia_p': 48, 'cuisse_l': 18, 'tibia_l': 56, 'queue': -10},
                 bras('p', 90, 70, 46), loin(60, 46), rot=38, y=8, x=4)),
    ], 'images': [0, .4, .75]},
    # sonné : il tangue, les oreilles basses, la queue qui pend
    'etourdi': {'type': 'boucle', 'duree': 1.0, 'cles': [
        (0, pose({'torse': -6, 'tibia_p': 8, 'tibia_l': 4, 'queue': 16, 'oreille_p': -24, 'oreille_l': 20},
                 bras('p', 110, 90, -6), loin(80, -6, 8), x=-1, decal={'tete': (-1, 0)})),
        (.5, pose({'torse': 6, 'tibia_p': 4, 'tibia_l': 10, 'queue': 22, 'oreille_p': 18, 'oreille_l': -22},
                  bras('p', 100, 84, 6), loin(74, 6, 8), x=1, decal={'tete': (1, 1)})),
    ], 'images': 6},
}

# Le disque : dans le poing proche, devant la poitrine.
POING = (30.5, 38.5)


def disque_dans(nom):
    return 'bras_p_avant', POING, 3
