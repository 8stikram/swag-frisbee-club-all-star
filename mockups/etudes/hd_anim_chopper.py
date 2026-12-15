# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE CHOPPER HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : chopper:64x80:crochet, le 08/10/2026), sans
# le crochet (« il ne l'a que pendant son ulti ») : le colosse au masque à
# gaz, le pneu sur l'épaule proche, le rouleau beige dans le dos, les bras
# énormes qui pendent, le ventre tatoué.
# Ses gestes (« fais-les tous », 08/10) — c'est la MASSE qui le distingue :
#   - il respire fort à l'attente (le ventre qui se soulève) ;
#   - il court lourdement, en se dandinant, le pneu qui ballotte ;
#   - le dash : la CHARGE DU SANGLIER — épaule basse, il fonce comme un
#     bulldozer, traînée orange de son tatouage.
import math
import hd_anim_commun as C

CLE = 'chopper:64x80:crochet'
NOM_JS = 'CHOPPER_HD'
SORTIE = 'chopper-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
# le masque (verres, filtres, groin) se rééchantillonnerait : il reste droit
REDRESSER = {'tete': 12, 'torse': 8}
CONTOURS = set('DjeVIQLs')

def loin(x, y): return x >= 33

PIECES = [
    # nom,            parent,       pivot,          calque,   règle
    ('pneu',          'torse',     (16.0, 31.0),  'Dos',    lambda x, y: x < 30),
    ('rouleau',       'torse',     (46.0, 28.0),  'Dos',    lambda x, y: x >= 30),
    ('cuisse_l',      'bassin',    (41.5, 61.0),  'Jambes', lambda x, y: loin(x, y) and y <= 67),
    ('tibia_l',       'cuisse_l',  (41.5, 67.5),  'Jambes', lambda x, y: loin(x, y) and 68 <= y <= 73),
    ('pied_l',        'tibia_l',   (41.5, 73.5),  'Jambes', lambda x, y: loin(x, y) and y >= 74),
    ('cuisse_p',      'bassin',    (24.5, 61.0),  'Jambes', lambda x, y: not loin(x, y) and y <= 67),
    ('tibia_p',       'cuisse_p',  (24.5, 67.5),  'Jambes', lambda x, y: not loin(x, y) and 68 <= y <= 73),
    ('pied_p',        'tibia_p',   (24.0, 73.5),  'Jambes', lambda x, y: not loin(x, y) and y >= 74),
    ('torse',         'bassin',    (33.0, 58.0),  'Corps',  lambda x, y: True),
    ('tete',          'torse',     (36.0, 29.0),  'Tete',   lambda x, y: True),
    ('bras_l_haut',   'torse',     (50.0, 31.0),  'Bras',   lambda x, y: x >= 40 and y <= 42),
    ('bras_l_avant',  'bras_l_haut', (54.0, 43.0), 'Bras',  lambda x, y: x >= 40 and y >= 43),
    ('bras_p_haut',   'torse',     (19.0, 32.0),  'Bras',   lambda x, y: x < 40 and y <= 42),
    ('bras_p_avant',  'bras_p_haut', (12.5, 43.0), 'Bras',  lambda x, y: x < 40 and y >= 43),
]
RACINE = ('bassin', (33.0, 60.0))
# sa traînée de dash : l'orange de son tatouage
FANTOME = {'couleur': '#e8962a', 'force': .72, 'opacite': .38}

MAIN = {'p': (12.0, 58.0), 'l': (54.5, 57.0)}
REPOS_BRAS = {'p': C.repos_bras((19.0, 32.0), (12.5, 43.0), MAIN['p']),
              'l': C.repos_bras((50.0, 31.0), (54.0, 43.0), MAIN['l'])}
bras = C.outil_bras(REPOS_BRAS)


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom in ('pneu', 'rouleau'): return False
    return not (jambe(nom) and devant.startswith('bras'))


def vivant(nom, t):
    """Le pneu ballotte sur son épaule en courant."""
    if nom.startswith('course'): return {'pneu': 5 * math.sin(4 * math.pi * t)}
    return {}


P = C.pose
# Il respire : le corps se tasse et remonte, la tête suit.
ATTENTE = [
    (0, P({})),
    (.3, P({'tete': 1}, decal={'torse': (0, 1)}, sy=.985, sx=1.01)),
    (.55, P({'tete': 2}, decal={'torse': (0, 1)}, sy=.985, sx=1.015)),
    (.8, P({'tete': 1})),
]
# la charge du sanglier : épaule proche en avant, bras lointain en arrière,
# foulées lourdes
def charge(signe, rot, y):
    return P({'torse': 10, 'tete': 4, 'cuisse_p': -30 * signe, 'tibia_p': 30 if signe > 0 else 10, 'pied_p': 8 * signe,
              'cuisse_l': 26 * signe, 'tibia_l': 10 if signe > 0 else 30, 'pied_l': -8 * signe},
             bras('p', 70, 95, corps=rot + 10), bras('l', 150, 120, corps=rot + 10), rot=rot, x=3, y=y)


DASH = [
    (0, P({'torse': 6, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': 8, 'tibia_l': 16}, bras('p', 100), bras('l', 120),
          y=3, sx=1.08, sy=.92)),
    (.2, charge(1, 16, 1)),
    (.45, charge(-1, 18, 2)),
    (.7, charge(1, 18, 1)),
    (1, charge(-1, 14, 1)),
]

def bras_course(s, corps):
    # de gros bras qui balancent peu, comme des poids
    return bras('p', 105 + 20 * s, 95 + 26 * s, corps), bras('l', 85 - 20 * s, 90 - 26 * s, corps)


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 45, 15), jambes=.7, vivant=vivant, dash=DASH, attente=ATTENTE,
                          course_rot=4, bras_course=bras_course)


def disque_dans(nom):
    return 'bras_l_avant', (54.5, 56.5), 4


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
