# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE CYBERLEEK HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : cyberleek:64x80:tactique, validé le
# 08/10/2026 tel que proposé) : le poireau cyborg, armure bleue, lunettes
# noires, en garde tactique, les grandes feuilles courbées vers l'avant.
# Ses gestes (« fais-les tous », 08/10) :
#   - ses FEUILLES vivent : elles ondulent à l'attente, battent en courant et
#     se couchent en arrière au dash ;
#   - le dash : le BOOST CYBER — buste couché, bras plaqués en arrière, dans
#     une traînée cyan électrique ;
#   - course militaire, bras en garde qui pompent.
import math
import hd_anim_commun as C

CLE = 'cyberleek:64x80:tactique'
NOM_JS = 'CYBERLEEK_HD'
SORTIE = 'cyberleek-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
REDRESSER = {'tete': 8}
CONTOURS = set('d01Dj')

def pied_loin(x, y): return x >= 32 + max(0, y - 73)

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('cuisse_l',      'bassin',       (36.5, 48.0),  'Jambes', lambda x, y: x >= 33 and y <= 59),
    ('tibia_l',       'cuisse_l',     (35.0, 60.0),  'Jambes', lambda x, y: x >= 33 and y >= 60),
    ('pied_l',        'tibia_l',      (34.0, 70.5),  'Pieds',  lambda x, y: pied_loin(x, y)),
    ('cuisse_p',      'bassin',       (28.0, 48.0),  'Jambes', lambda x, y: x < 33 and y <= 59),
    ('tibia_p',       'cuisse_p',     (28.5, 60.0),  'Jambes', lambda x, y: x < 33 and y >= 60),
    ('pied_p',        'tibia_p',      (28.0, 70.5),  'Pieds',  lambda x, y: not pied_loin(x, y)),
    ('torse',         'bassin',       (32.0, 46.0),  'Torse',  lambda x, y: True),
    ('bras_l_haut',   'torse',        (46.0, 32.0),  'Bras',   lambda x, y: x >= 33 and y <= 35),
    ('bras_l_avant',  'bras_l_haut',  (45.0, 36.5),  'Bras',   lambda x, y: x >= 33 and y >= 36),
    ('bras_p_haut',   'torse',        (23.0, 31.5),  'Bras',   lambda x, y: x < 33 and y <= 35),
    ('bras_p_avant',  'bras_p_haut',  (21.0, 36.5),  'Bras',   lambda x, y: x < 33 and y >= 36),
    ('tete',          'torse',        (33.0, 28.5),  'Tete',   lambda x, y: y >= 11),
    ('feuilles',      'tete',         (33.0, 11.5),  'Tete',   lambda x, y: y <= 10),
]
RACINE = ('bassin', (32.0, 48.0))
# sa traînée de dash : le cyan électrique de son armure
FANTOME = {'couleur': '#3ae0ff', 'force': .8, 'opacite': .45}

MAIN = {'p': (24.0, 42.0), 'l': (47.0, 42.0)}
REPOS_BRAS = {'p': C.repos_bras((23.0, 31.5), (21.0, 36.5), MAIN['p']),
              'l': C.repos_bras((46.0, 32.0), (45.0, 36.5), MAIN['l'])}
bras = C.outil_bras(REPOS_BRAS)


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom.startswith('pied') and devant.startswith(('tibia', 'cuisse')): return False
    if nom == 'feuilles' or devant == 'feuilles': return False
    return not (jambe(nom) and devant.startswith('bras'))


def vivant(nom, t):
    """Les feuilles ondulent, battent en courant, se couchent au dash."""
    if nom.startswith('attente'): return {'feuilles': 4 * math.sin(2 * math.pi * t)}
    if nom.startswith('course'): return {'feuilles': -8 + 5 * math.sin(4 * math.pi * t)}
    if nom == 'dash': return {'feuilles': -26}
    if nom == 'plongeon': return {'feuilles': -18}
    if nom == 'etourdi': return {'feuilles': 10 * math.sin(2 * math.pi * t)}
    return {}


P = C.pose
def boost(signe, y):
    return P({'torse': 12, 'tete': 6, 'cuisse_p': -40 * signe, 'tibia_p': 50 if signe > 0 else 14, 'pied_p': -10,
              'cuisse_l': 34 * signe, 'tibia_l': 14 if signe > 0 else 50, 'pied_l': -14},
             bras('p', 165, 175, corps=32), bras('l', 160, 170, corps=32), rot=20, x=4, y=y)


DASH = [
    (0, P({'torse': 6, 'cuisse_p': -12, 'tibia_p': 24, 'cuisse_l': -6, 'tibia_l': 20}, bras('p', 100, 70),
          bras('l', 90, 60), y=3, sx=1.07, sy=.93)),
    (.2, boost(1, 0)),
    (.5, boost(-1, 1)),
    (.8, boost(1, 0)),
    (1, boost(-1, 1)),
]

def bras_course(s, corps):
    # en garde : avant-bras relevés qui pompent
    return bras('p', 100 + 28 * s, 40 + 30 * s, corps), bras('l', 90 - 28 * s, 30 - 30 * s, corps)


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 60, 10), vivant=vivant, dash=DASH, bras_course=bras_course)


def disque_dans(nom):
    return 'bras_l_avant', (47.0, 42.0), 3


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
