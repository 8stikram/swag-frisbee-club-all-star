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

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('queue',         'bassin',       (29.5, 53.5),  'Queue',  lambda x, y: True),
    ('cuisse_l',      'bassin',       (39.0, 56.0),  'Jambes', lambda x, y: jambe_loin(x, y) and y <= 62),
    ('tibia_l',       'cuisse_l',     (45.0, 62.5),  'Jambes', lambda x, y: jambe_loin(x, y) and 63 <= y <= 75),
    ('pied_l',        'tibia_l',      (41.0, 75.5),  'Jambes', lambda x, y: jambe_loin(x, y) and y >= 76),
    ('cuisse_p',      'bassin',       (29.5, 55.5),  'Jambes', lambda x, y: not jambe_loin(x, y) and y <= 63),
    ('tibia_p',       'cuisse_p',     (28.5, 63.5),  'Jambes', lambda x, y: not jambe_loin(x, y) and 64 <= y <= 75),
    ('pied_p',        'tibia_p',      (24.5, 75.5),  'Jambes', lambda x, y: not jambe_loin(x, y) and y >= 76),
    ('torse',         'bassin',       (34.0, 54.0),  'Torse',  lambda x, y: True),
    ('bras_l_haut',   'torse',        (44.0, 36.0),  'Bras',   lambda x, y: x >= 40 and y >= 42),
    ('bras_l_avant',  'bras_l_haut',  (49.5, 43.0),  'Bras',   lambda x, y: x >= 40 and y <= 41),
    ('bras_p_haut',   'torse',        (24.5, 32.0),  'Bras',   lambda x, y: x < 40 and not (x >= 26 and y >= 35)),
    ('bras_p_avant',  'bras_p_haut',  (25.5, 41.5),  'Bras',   lambda x, y: x < 40 and x >= 26 and y >= 35),
    ('oreille_l',     'tete',         (40.5, 16.5),  'Tete',   lambda x, y: oreille(x, y) and x >= 38),
    ('oreille_p',     'tete',         (36.0, 16.5),  'Tete',   lambda x, y: oreille(x, y) and x < 38),
    ('tete',          'torse',        (37.0, 31.0),  'Tete',   lambda x, y: True),
]
RACINE = ('bassin', (34.0, 54.0))


def cache_permis(nom, devant):
    """Le dessous caché ne passe pas d'une jambe sous un bras, ni d'une oreille
    sous l'autre, ni sous l'avant-bras lointain."""
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom.startswith('oreille') and devant.startswith('oreille'): return False
    # ni le coude lointain ni le buste ne se prolongent sous l'avant-bras
    # lointain : quand il pend, ce dessous formait un carré gris à côté du buste
    if nom in ('bras_l_haut', 'torse') and devant == 'bras_l_avant': return False
    return not (jambe(nom) and devant.startswith('bras'))


# ---------------------------------------------------------------------------
# LES POSES. Les bras se règlent en angles À L'ÉCRAN (0° = devant, 90° = en
# bas) ; bras() en tire les angles des pièces. Au repos : proche 106° (le haut
# du bras qui descend au coude) puis -25° (le poing qui pointe devant, un peu
# vers le haut) ; lointain 55° puis -76° (l'avant-bras qui remonte au poing).
# ---------------------------------------------------------------------------
REPOS_BRAS = {'p': (106, -25), 'l': (55, -76)}


def bras(cote, haut, avant, corps=0):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    return {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}


def loin(avant, corps=0, dh=0):
    """Le bras lointain : son épaule est cachée derrière le buste (rien n'y est
    dessiné), donc le haut du bras bouge à peine (dh) et c'est l'avant-bras,
    depuis le coude, qui fait le geste."""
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


def course(phi, tenir=False):
    """La course de bête : penché en avant, grandes foulées, les bras qui
    pendent et balancent, la queue qui fouette."""
    s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
    rot, torse = 12, 6 + 2 * math.cos(4 * math.pi * phi)
    a_p, a_l = -26 * s, 26 * s
    t_p, t_l = 10 + 42 * max(0, c), 10 + 42 * max(0, -c)
    jambes = {'cuisse_p': a_p, 'tibia_p': t_p, 'pied_p': -.8 * (rot + a_p + t_p),
              'cuisse_l': a_l, 'tibia_l': t_l, 'pied_l': -.8 * (rot + a_l + t_l), 'torse': torse,
              'queue': -8 + 12 * s, 'oreille_p': -10, 'oreille_l': -8}
    corps = rot + torse
    # les bras pendent, le poing vers le sol, et balancent à l'opposé des jambes
    bp = TENIR if tenir else bras('p', 96 + 34 * s, 100 + 44 * s, corps)
    bl = loin(100 - 40 * s, corps, -10 * s)
    return pose(jambes, bp, bl, rot=rot, y=3 * abs(s) - 1.5)


# L'attente : il rebondit sur ses appuis, la queue remue, une oreille frémit.
ATTENTE = [
    (0, pose({'queue': -7})),
    (.4, pose({'queue': 6, 'tete': 2}, decal={'torse': (0, 1)})),
    (.65, pose({'queue': 3, 'tete': 1, 'oreille_p': -16}, decal={'torse': (0, 1)})),
    (.8, pose({'queue': -2})),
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
    'course': {'type': 'foulee', 'cles': [(i / 16, course(i / 16)) for i in range(16)], 'images': 8},
    'course_tenir': {'type': 'foulee', 'cles': [(i / 16, course(i / 16, True)) for i in range(16)], 'images': 8},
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
    # le dash : le BOND DE LOUP — ramassé, oreilles couchées, puis lancé bas
    # vers l'avant, les deux pattes tendues griffes devant, la queue à
    # l'horizontale derrière lui
    'dash': {'type': 'progres', 'cles': [
        (0, pose({'torse': 10, 'cuisse_p': -24, 'tibia_p': 42, 'pied_p': -14, 'cuisse_l': -18, 'tibia_l': 38, 'pied_l': -16,
                  'queue': 12, 'tete': -6}, OREILLES_COUCHEES, bras('p', 128, 150, 10), loin(140, 10),
                 y=4, sx=1.06, sy=.92)),
        (.3, pose({'torse': 4, 'cuisse_p': 34, 'tibia_p': 14, 'pied_p': 20, 'cuisse_l': 52, 'tibia_l': 22, 'pied_l': 24,
                   'queue': -58, 'tete': -38}, OREILLES_COUCHEES, bras('p', 8, 2, 44), loin(-8, 44),
                  rot=40, x=5, y=-3)),
        (1, pose({'torse': 4, 'cuisse_p': 30, 'tibia_p': 12, 'pied_p': 18, 'cuisse_l': 48, 'tibia_l': 20, 'pied_l': 22,
                  'queue': -54, 'tete': -34}, OREILLES_COUCHEES, bras('p', 10, 4, 40), loin(-6, 40),
                 rot=36, x=5, y=-2)),
    ], 'images': [0, .15, .3]},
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
