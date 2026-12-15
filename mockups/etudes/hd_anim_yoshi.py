# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE YOSHI HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : yoshi:64x80:content, le 08/10/2026, « garde
# celui que j'ai fait ») : de trois quarts, le bras proche levé (content), le
# bras lointain le long du flanc, la queue derrière, les gros souliers.
# Ses choix (08/10) : « fais-les tous » ; le dash « comme tu le sens » ; la
# QUEUE QUI REMUE.
#   - le dash : le SAUT FLOTTÉ de Yoshi's Island — il s'élance, et ses pattes
#     moulinent dans le vide pendant qu'il plane, les bras en l'air ;
#   - la queue remue à l'attente et fouette en courant.
import math
import hd_anim_commun as C

CLE = 'yoshi:64x80:content'
NOM_JS = 'YOSHI_HD'
SORTIE = 'yoshi-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
# l'énorme nez et les yeux se rééchantillonneraient : la tête reste droite
REDRESSER = {'tete': 14}
CONTOURS = set('DNFWIcLMe')

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE (il regarde vers la droite). Gauche de l'image = côté PROCHE :
# le bras levé, la jambe de devant ; droite = LOINTAIN. Les jambes, courtes :
# cuisse (58-63), tibia (64-68), soulier (69-78). Les bras d'un seul tenant.
# ---------------------------------------------------------------------------
def loin(x, y): return x >= 32
def queue(x, y): return x <= 22 and y >= 57

PIECES = [
    # nom,            parent,       pivot,          calque,   règle
    ('cuisse_l',      'bassin',    (38.0, 61.0),  'Jambes', lambda x, y: loin(x, y) and y <= 63),
    ('tibia_l',       'cuisse_l',  (38.0, 64.5),  'Jambes', lambda x, y: loin(x, y) and 64 <= y <= 68),
    ('pied_l',        'tibia_l',   (37.5, 69.0),  'Jambes', lambda x, y: loin(x, y) and y >= 69),
    ('cuisse_p',      'bassin',    (27.0, 59.5),  'Jambes', lambda x, y: not loin(x, y) and y <= 63),
    ('tibia_p',       'cuisse_p',  (26.5, 64.0),  'Jambes', lambda x, y: not loin(x, y) and 64 <= y <= 68),
    ('pied_p',        'tibia_p',   (26.0, 69.0),  'Jambes', lambda x, y: not loin(x, y) and y >= 69),
    ('queue',         'torse',     (22.5, 59.5),  'Corps',  lambda x, y: queue(x, y)),
    ('torse',         'bassin',    (32.0, 59.0),  'Corps',  lambda x, y: True),
    ('bras_l_haut',   'torse',     (40.5, 40.0),  'Bras',   lambda x, y: x >= 30),
    ('bras_p_haut',   'torse',     (24.0, 44.5),  'Bras',   lambda x, y: x < 30),
    ('tete',          'torse',     (33.0, 38.5),  'Tete',   lambda x, y: True),
]
RACINE = ('bassin', (32.0, 59.0))
# sa traînée de dash : le vert de sa peau
FANTOME = {'couleur': '#7bea4a', 'force': .7, 'opacite': .36}

# les bras au repos, en angles à l'écran : épaule -> main
MAIN = {'p': (19.5, 37.5), 'l': (45.5, 53.5)}
REPOS_BRAS = {'p': (C.angle((24.0, 44.5), MAIN['p']),) * 2, 'l': (C.angle((40.5, 40.0), MAIN['l']),) * 2}
bras = C.outil_bras(REPOS_BRAS)


def completer(pieces, devant):
    """Le dos, entre les pics rouges et le flanc, que cache le bras levé :
    peint en vert, pour que le bras puisse bouger sans laisser un trou."""
    C.peindre_dessous(pieces, devant, 'torse', lambda x, y: 18 <= x <= 26 and 38 <= y <= 50,
                      lambda x, y: 'B' if x <= 19 else 'A')


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom == 'queue' and devant.startswith(('cuisse', 'tibia', 'pied')): return False
    return not (jambe(nom) and devant.startswith('bras'))


def vivant(nom, t):
    """La queue qui remue : doucement à l'attente, en fouet à la course."""
    if nom.startswith('attente'): return {'queue': 9 * math.sin(2 * math.pi * t)}
    if nom.startswith('course'): return {'queue': -14 * math.sin(4 * math.pi * t)}
    if nom == 'dash': return {'queue': 26}
    return {}


P = C.pose
# Le saut flotté : ramassé, il s'élance, les pattes moulinent en l'air (quatre
# battements), les bras levés, puis il se pose.
def battement(signe, y):
    return P({'cuisse_p': 34 * signe, 'tibia_p': 40 if signe > 0 else 16, 'pied_p': -20,
              'cuisse_l': -34 * signe, 'tibia_l': 16 if signe > 0 else 40, 'pied_l': -20, 'torse': -4, 'tete': -4},
             bras('p', -100, corps=-6), bras('l', -30, corps=-6), rot=-6, x=4, y=y)


DASH = [
    (0, P({'cuisse_p': -16, 'tibia_p': 34, 'pied_p': -14, 'cuisse_l': -12, 'tibia_l': 30, 'pied_l': -14, 'torse': 6},
          bras('p', 160), bras('l', 120), y=3, sx=1.07, sy=.93)),
    (.14, P({'cuisse_p': -40, 'tibia_p': 20, 'pied_p': 10, 'cuisse_l': 30, 'tibia_l': 24, 'pied_l': -10, 'torse': -2},
            bras('p', -80, corps=-4), bras('l', -20, corps=-4), rot=-4, x=3, y=-8)),
    (.3, battement(1, -12)),
    (.45, battement(-1, -13)),
    (.6, battement(1, -12)),
    (.75, battement(-1, -10)),
    (1, P({'cuisse_p': -10, 'tibia_p': 24, 'pied_p': -10, 'cuisse_l': -6, 'tibia_l': 20, 'pied_l': -10, 'torse': 4},
          bras('p', -60), bras('l', 40), y=2, sx=1.04, sy=.96)),
]

# en courant : le bras levé « pompe » (content), le lointain balance sur le flanc
def bras_course(s, corps):
    return bras('p', REPOS_BRAS['p'][0] + 26 * s, corps=corps), bras('l', 72 - 22 * s, corps=corps)


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 30), jambes=.8, vivant=vivant, dash=DASH, bras_course=bras_course)
# le bras levé reste en l'air (rabattu, il faisait une tache sur les pics du
# dos) ; le lointain, dessiné devant le ventre, ne repasse jamais dessus
C.borner(ANIMS, REPOS_BRAS, 'p', -175, -40)
C.borner(ANIMS, REPOS_BRAS, 'l', -70, 98)


def disque_dans(nom):
    return 'bras_l_haut', (45.5, 52.5), 3


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
