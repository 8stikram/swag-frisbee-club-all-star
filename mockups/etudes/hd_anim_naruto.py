# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE NARUTO HD — lue par le moteur hd_anim.py.
# Son dessin validé (hd_valides : naruto:64x80:jingle), découpé en pièces,
# ses expressions, ses poses clés, et la main qui tient le disque.
import math, json

CLE = 'naruto:64x80:jingle'
NOM_JS = 'NARUTO_HD'
SORTIE = 'naruto-hd-anim.donnees.js'
FLOTTANT = None                 # aucune pièce qui flotte à part
VARIANTE_PIECE = 'tete'         # la pièce qui porte les expressions

CONTOURS = set('DCVUTbavutsp')   # les tons de trait : on ne les étire pas vers l'intérieur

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




POING = (50.5, 33.5)   # le milieu du poing de garde, au repos (pièce bras_l_avant)
MAIN_P = (23.5, 43.0)  # la main posée sur la hanche, au repos (pièce bras_p_avant)


def disque_dans(nom):
    """La main qui tient le disque et le décalage du disque (vers l'avant, en
    pixels) : le poing de garde, disque un peu devant ; mais au dash, bras
    tendus derrière façon Naruto run, c'est la main proche, disque derrière."""
    if nom.startswith('dash'): return 'bras_p_avant', MAIN_P, -4
    return 'bras_l_avant', POING, 5
