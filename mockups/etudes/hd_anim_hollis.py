# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE 2HOLLIS HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : hollis:64x80:micro, le 08/10/2026) : cheveux
# platine mouillés, bande noire en travers des yeux, torse nu, cuir noir, le
# micro dans la main proche. Il a peint le bras proche DANS le calque Torse :
# il est découpé ici par sa place (à gauche de la colonne 22).
# Ses gestes (« fais-les tous », 08/10) — une rock star hyperpop :
#   - à l'attente il « vibe » : la tête qui hoche en rythme, le micro qui bat ;
#   - le dash : la GLISSADE À GENOUX de fin de concert, buste renversé en
#     arrière, micro levé vers le ciel, traînée or pâle de ses cheveux ;
#   - il tient le disque de la main libre ; le micro ne le quitte jamais.
import math
import hd_anim_commun as C

CLE = 'hollis:64x80:micro'
NOM_JS = 'HOLLIS_HD'
SORTIE = 'hollis-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
REDRESSER = {'tete': 8}
CONTOURS = set('bLEuvtsaGg')

def pied_loin(x, y): return x >= 32 + max(0, y - 74)
def bras_p(x, y): return x <= 21 or (y >= 47 and x <= 22) or y >= 48

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('cuisse_l',      'bassin',       (36.5, 48.0),  'Jambes', lambda x, y: x >= 33 and y <= 59),
    ('tibia_l',       'cuisse_l',     (36.0, 60.0),  'Jambes', lambda x, y: x >= 33 and y >= 60),
    ('pied_l',        'tibia_l',      (36.0, 68.5),  'Pieds',  lambda x, y: pied_loin(x, y)),
    ('cuisse_p',      'bassin',       (27.5, 48.0),  'Jambes', lambda x, y: x < 33 and y <= 59),
    ('tibia_p',       'cuisse_p',     (27.5, 60.0),  'Jambes', lambda x, y: x < 33 and y >= 60),
    ('pied_p',        'tibia_p',      (27.0, 68.5),  'Pieds',  lambda x, y: not pied_loin(x, y)),
    ('torse',         'bassin',       (32.0, 47.0),  'Torse',  lambda x, y: not bras_p(x, y)),
    ('bras_p_haut',   'torse',        (20.0, 32.0),  'Torse',  lambda x, y: bras_p(x, y) and y <= 40),
    ('bras_p_avant',  'bras_p_haut',  (19.5, 41.0),  'Torse',  lambda x, y: bras_p(x, y) and y >= 41),
    ('tete',          'torse',        (31.0, 28.0),  'Tete',   lambda x, y: True),
    ('bras_l_haut',   'torse',        (40.5, 31.0),  'Bras',   lambda x, y: y <= 41),
    ('bras_l_avant',  'bras_l_haut',  (42.0, 42.0),  'Bras',   lambda x, y: y >= 42),
]
RACINE = ('bassin', (32.0, 48.0))
# sa traînée de dash : l'or pâle de ses cheveux
FANTOME = {'couleur': '#f2e6b8', 'force': .7, 'opacite': .4}

MAIN = {'p': (19.0, 51.0), 'l': (40.0, 50.0)}
REPOS_BRAS = {'p': C.repos_bras((20.0, 32.0), (19.5, 41.0), MAIN['p']),
              'l': C.repos_bras((40.5, 31.0), (42.0, 42.0), MAIN['l'])}
bras = C.outil_bras(REPOS_BRAS)


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom.startswith('pied') and devant.startswith(('tibia', 'cuisse')): return False
    # le buste ne se prolonge pas sous les cheveux qui tombent devant
    if nom == 'torse' and devant == 'tete': return False
    return not (jambe(nom) and (devant.startswith('bras') or devant == 'torse'))


def vivant(nom, t):
    """Il vibe : la tête hoche, le micro bat la mesure."""
    if nom.startswith('attente'):
        b = math.sin(4 * math.pi * t)
        return {'tete': 3 * b, 'bras_p_avant': -5 * max(0, b)}
    return {}


P = C.pose
# La glissade à genoux : genoux au sol, tibias couchés derrière, buste
# renversé, micro levé.
def glisse(x, ar):
    return P({'cuisse_p': -40, 'tibia_p': 125, 'pied_p': -30, 'cuisse_l': -30, 'tibia_l': 120, 'pied_l': -30,
              'torse': -14 - ar, 'tete': -14},
             bras('p', -95, -100, corps=-20 - ar), bras('l', 150, 175, corps=-20 - ar), rot=-6, x=x, y=13)


DASH = [
    (0, P({'cuisse_p': -14, 'tibia_p': 30, 'cuisse_l': -8, 'tibia_l': 26}, bras('p', 100), bras('l', 110),
          y=3, sx=1.06, sy=.94)),
    (.2, glisse(2, 0)),
    (.55, glisse(4, 4)),
    (1, glisse(5, 6)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 70, 15), vivant=vivant, dash=DASH)


def disque_dans(nom):
    return 'bras_l_avant', (40.0, 50.0), 4


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
