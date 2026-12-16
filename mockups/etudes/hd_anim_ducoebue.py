# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE DUCOE BUE HD — lue par le moteur hd_anim.py.
# Son dessin : hd_ducoebue.py, pose « sermon » ; son rire de savant fou
# (pose « rire ») est posé sur la tête quand il lance son rayon ou charge.
# En jeu il est grossi ~1,4× (boss final).
# Ses gestes (16/12/2026) :
#   - à l'attente il FAIT LA LEÇON : l'index levé qui s'agite, le menton qui
#     monte, le torse qui se gonfle ;
#   - en courant, les pans de la blouse battent derrière lui ;
#   - le lancer : le RAYON, la main lointaine jetée devant, paume ouverte, le
#     corps cambré, le rire ;
#   - la charge : les deux mains levées, « MOUAHAHA » ;
#   - le dash : un bond pressé, ramassé, la blouse qui claque derrière.
import hd_anim_commun as C
import hd_bestiaire as B

CLE = 'ducoebue:64x80:sermon'
NOM_JS = 'DUCOEBUE_HD'
SORTIE = 'ducoebue-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
# les lunettes et la touffe se rééchantillonneraient : la tête reste droite
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        import hd_ducoebue
        d, vis = B.charger(hd_ducoebue, 'sermon', {'rire': 'rire'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']


def _contours():
    import hd_ducoebue
    return B.contours(hd_ducoebue, 'sermon')


CONTOURS = _contours()

# les articulations, en pixels du 64x80
EP_L, CO_L, MA_L = (41.6, 41.6), (47.7, 50.1), (51.2, 42.4)
EP_P, CO_P, MA_P = (24.8, 41.9), (17.1, 50.7), (23.7, 59.7)
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))

PIECES = [
    # nom,            parent,          pivot,          calque,             règle
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       (38.5, 61.5),  'Jambe lointaine', lambda x, y: y <= 69),
    ('tibia_l',       'cuisse_l',     (41.0, 69.5),  'Jambe lointaine', lambda x, y: y > 69),
    ('cuisse_p',      'bassin',       (29.5, 61.5),  'Jambe proche',    lambda x, y: y <= 69),
    ('tibia_p',       'cuisse_p',     (31.0, 69.5),  'Jambe proche',    lambda x, y: y > 69),
    # les pans de la blouse, qui battent
    ('pans',          'torse',        (34.0, 57.0),  'Corps',           lambda x, y: y >= 58),
    ('torse',         'bassin',       (34.0, 61.0),  'Corps',           lambda x, y: y < 58),
    ('tete',          'torse',        (34.5, 37.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (34.0, 61.0))
# sa traînée : le bleu de ses rayons
FANTOME = {'couleur': '#7ad8ff', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    """La blouse que cache le bras proche, reprise du dessin rendu sans lui."""
    import hd_ducoebue
    B.peindre_dessous(pieces, devant, dessin(), hd_ducoebue.sans_devant('sermon'),
                      (('Corps', 'torse', lambda x, y: y < 58), ('Corps', 'pans', lambda x, y: y >= 58)), lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'pans') and devant.startswith('bras_p'): return False
    # les jambes ne s'étendent pas sous la blouse (elles en sortiraient en marche)
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'pans'): return False
    return True


def vivant(nom, t):
    """Les pans de la blouse suivent le mouvement."""
    import math
    if nom.startswith('attente'): return {'pans': 2 * math.sin(2 * math.pi * t)}
    if nom.startswith('course'): return {'pans': 14 + 6 * math.sin(4 * math.pi * t)}
    if nom == 'lancer': return {'pans': 12 if t < .5 else 4}
    if nom == 'dash_arriere': return {'pans': -14}
    if nom in ('plongeon', 'a_terre'): return {'pans': 18}
    if nom == 'etourdi': return {'pans': 6 * math.sin(2 * math.pi * t)}
    return {}


P = C.pose

# L'attente : la leçon. L'index s'agite, le menton monte, le torse se gonfle.
ATTENTE = [
    (0, P({}, bras('l', RL[0], RL[1]))),
    (.25, P({'torse': -2, 'tete': -4}, bras('l', RL[0] - 4, RL[1] - 14, -2), decal={'torse': (0, -1)})),
    (.5, P({'torse': -1, 'tete': -2}, bras('l', RL[0], RL[1] + 10, -1))),
    (.75, P({'torse': -3, 'tete': -5}, bras('l', RL[0] - 4, RL[1] - 14, -3), sx=1.02, decal={'torse': (0, -1)})),
]


def bras_course(s, corps):
    """L'index toujours levé, l'autre bras qui balance."""
    return bras('p', RP[0] + 30 * s, RP[1] + 40 * s, corps), bras('l', RL[0] - 10 * s, RL[1] - 6 * s, corps)


# Le rayon : la main jetée devant, paume ouverte.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 8},
          bras('l', 150, 100, -10), bras('p', 60, -20, -10), rot=-4, x=-1)),
    (.3, P({'torse': 10, 'tete': -2, 'cuisse_p': -24, 'tibia_p': 16, 'cuisse_l': 18, 'tibia_l': 10},
           bras('l', -4, -4, 12), bras('p', 130, 150, 12), rot=6, x=3)),
    (.7, P({'torse': 8, 'tete': -4, 'cuisse_p': -22, 'tibia_p': 14, 'cuisse_l': 16, 'tibia_l': 10},
           bras('l', -2, -2, 10), bras('p', 128, 150, 10), rot=5, x=3)),
    (1, P({})),
]

# La charge : les deux mains levées, le rire.
CHARGE = [
    (0, P({})),
    (1, P({'torse': -8, 'tete': -8, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 6},
          bras('p', -150, -120, -8), bras('l', -50, -84, -8), rot=-3, y=-1)),
]

# Le dash : un bond pressé, la blouse qui claque.
DASH = [
    (0, P({'torse': 8, 'tete': 4, 'pans': 6, 'cuisse_p': -20, 'tibia_p': 30, 'cuisse_l': -10, 'tibia_l': 26},
          bras('p', 130, 100, 8), bras('l', 50, 0, 8), y=3, sx=1.06, sy=.92)),
    (.2, P({'torse': 6, 'tete': -6, 'pans': 40, 'cuisse_p': -40, 'tibia_p': 60, 'cuisse_l': 30, 'tibia_l': 40},
           bras('p', 160, 170, 18), bras('l', 150, 160, 18), rot=16, x=4, y=-8)),
    (.5, P({'torse': 6, 'tete': -6, 'pans': 46, 'cuisse_p': -30, 'tibia_p': 50, 'cuisse_l': 36, 'tibia_l': 30},
           bras('p', 166, 176, 18), bras('l', 156, 166, 18), rot=18, x=5, y=-7)),
    (.8, P({'torse': 4, 'tete': 0, 'pans': 24, 'cuisse_p': -26, 'tibia_p': 20, 'cuisse_l': 20, 'tibia_l': 18},
           bras('p', 130, 120, 10), bras('l', 60, 10, 10), rot=8, x=3, y=1)),
    (1, P({'torse': 2, 'pans': 10}, bras('l', RL[0], RL[1]), rot=3, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 20, -10), jambes=.7, vivant=vivant, dash=DASH, attente=ATTENTE,
                          tete_course=-3, bras_course=bras_course, lancer=LANCER, charge=CHARGE)
ANIMS['lancer']['images'] = [0, .15, .32, .7]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


for nom in ('lancer',):
    ANIMS[nom]['tete'] = [(.15, 'rire')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rire')]

AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
