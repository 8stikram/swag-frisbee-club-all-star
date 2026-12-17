# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE MORDICUS HD — lue par le moteur hd_anim.py.
# Son dessin : hd_mordicus.py, pose « garde » ; son visage d'attaque (la
# gueule ouverte, pose « rage ») est posé sur la tête quand il frappe, charge
# ou bondit. En jeu il est grossi ~2,4× (boss de quatre mètres).
# Ses gestes (16/12/2026) :
#   - à l'attente il SOUFFLE comme une bête : le dos qui se soulève, la tête
#     qui pique, les bras qui pendent et balancent un peu ;
#   - il court voûté, les bras qui raclent presque le sol ;
#   - l'attaque (le lancer) : le COUP DE GRIFFE, le bras lointain armé
#     au-dessus de la tête puis abattu devant lui, tout le poids derrière ;
#   - la charge : il se dresse, les deux bras levés, et rugit ;
#   - le dash : le BOND, ramassé puis jeté en avant, les deux mains griffes
#     devant, qui retombe en fauchant.
import math
import hd_anim_commun as C
import hd_bestiaire as B

CLE = 'mordicus:64x80:garde'
NOM_JS = 'MORDICUS_HD'
SORTIE = 'mordicus-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
# les yeux en fente et les crocs se rééchantillonneraient : la tête reste droite
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        import hd_mordicus
        d, vis = B.charger(hd_mordicus, 'garde', {'rage': 'rage'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']


def _contours():
    import hd_mordicus
    return B.contours(hd_mordicus, 'garde')


CONTOURS = _contours()

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE (pixels du 64x80) : les bras et les jambes en deux, coupés au
# coude et au genou.
# ---------------------------------------------------------------------------
PIECES = [
    # nom,            parent,          pivot,          calque,             règle
    ('bras_l_haut',   'torse',        (41.0, 36.5),  'Bras lointain',   lambda x, y: y <= 46),
    ('bras_l_avant',  'bras_l_haut',  (48.5, 47.5),  'Bras lointain',   lambda x, y: y > 46),
    ('cuisse_l',      'bassin',       (36.5, 58.0),  'Jambe lointaine', lambda x, y: y <= 66),
    ('tibia_l',       'cuisse_l',     (41.5, 66.5),  'Jambe lointaine', lambda x, y: y > 66),
    ('torse',         'bassin',       (30.0, 58.0),  'Corps',           lambda x, y: True),
    ('cuisse_p',      'bassin',       (24.0, 59.5),  'Jambe proche',    lambda x, y: y <= 67),
    ('tibia_p',       'cuisse_p',     (28.5, 67.5),  'Jambe proche',    lambda x, y: y > 67),
    ('tete',          'torse',        (41.0, 31.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        (20.5, 36.0),  'Bras proche',     lambda x, y: y <= 46),
    ('bras_p_avant',  'bras_p_haut',  (17.0, 47.0),  'Bras proche',     lambda x, y: y > 46),
]
RACINE = ('bassin', (30.0, 58.0))
# sa traînée : le violet du Shimmer
FANTOME = {'couleur': '#c45cff', 'force': .75, 'opacite': .4}

MAIN = {'p': (21.9, 61.0), 'l': (50.1, 60.3)}
REPOS_BRAS = {'p': C.repos_bras((20.5, 36.0), (17.0, 47.0), MAIN['p']),
              'l': C.repos_bras((41.0, 36.5), (48.5, 47.5), MAIN['l'])}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    """Le corps et la tête que cachent le bras et la jambe proches, repris du
    dessin rendu sans eux."""
    import hd_mordicus
    B.peindre_dessous(pieces, devant, dessin(), hd_mordicus.sans_devant('garde'),
                      (('Corps', 'torse'), ('Tête', 'tete')),
                      lambda n: n.startswith(('bras_p', 'cuisse_p', 'tibia_p')))


def cache_permis(nom, devant):
    # le corps sous le bras et la jambe proches est peint d'après le vrai dessin
    if nom in ('torse', 'tete') and devant.startswith(('bras_p', 'cuisse_p', 'tibia_p')): return False
    if nom.startswith('bras_l') and devant == 'tete': return False
    return True


P = C.pose


def griffe_levee(corps):
    """Le bras lointain armé au-dessus de la tête, les griffes en arrière."""
    return bras('l', -112, -150, corps)


# L'attente : il GRATTE LE SOL comme un taureau. La patte proche racle deux
# fois vers l'arrière, la tête basse, puis il relève le museau et souffle.
def gratte(k, cuisse, tibia, tete, **c):
    return P({'torse': 4 + k, 'tete': tete, 'cuisse_p': cuisse, 'tibia_p': tibia},
             bras('p', RP[0] + 4, RP[1] + 6, 4 + k), bras('l', RL[0] + 3, RL[1] + 4, 4 + k), **c)


ATTENTE = [
    (0, P({'tete': 0}, bras('p', RP[0], RP[1]), bras('l', RL[0], RL[1]))),
    (.12, gratte(0, -28, 30, 5, y=-1)),
    (.24, gratte(2, 26, 4, 7, sx=1.04, sy=.96, y=1)),
    (.36, gratte(0, -26, 28, 5, y=-1)),
    (.48, gratte(2, 24, 4, 7, sx=1.04, sy=.96, y=1)),
    (.62, P({'torse': -3, 'tete': -6}, bras('p', RP[0] - 4, RP[1] - 6, -3), bras('l', RL[0] - 3, RL[1] - 6, -3),
            sy=1.04, decal={'torse': (0, -1)})),
    (.8, P({'torse': -1, 'tete': -2}, bras('p', RP[0] - 1, RP[1] - 2, -1), bras('l', RL[0] - 1, RL[1] - 2, -1))),
]


def bras_course(s, corps):
    """Les bras qui pendent et raclent, en balancier ample."""
    return bras('p', RP[0] + 22 * s, RP[1] + 30 * s, corps), bras('l', RL[0] - 22 * s, RL[1] - 30 * s, corps)


# L'attaque : le coup de griffe abattu.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': -18, 'tibia_p': 16, 'cuisse_l': 14, 'tibia_l': 10},
          griffe_levee(-12), bras('p', 40, 20, -12), rot=-4, x=-1, y=-1)),
    (.35, P({'torse': 16, 'tete': 8, 'cuisse_p': -28, 'tibia_p': 22, 'cuisse_l': 20, 'tibia_l': 16},
            bras('l', 28, 64, 22), bras('p', 140, 100, 22), rot=8, x=4, y=1)),
    (.6, P({'torse': 14, 'tete': 6, 'cuisse_p': -24, 'tibia_p': 20, 'cuisse_l': 18, 'tibia_l': 14},
           bras('l', 66, 92, 20), bras('p', 136, 96, 20), rot=6, x=4, y=1)),
    (1, P({})),
]

# La charge : TÊTE BAISSÉE. Il rentre la tête dans les épaules, se ramasse
# très bas, les bras rejetés en arrière, prêt à foncer.
CHARGE = [
    (0, P({})),
    (1, P({'torse': 16, 'tete': 18, 'cuisse_p': -30, 'tibia_p': 40, 'cuisse_l': -14, 'tibia_l': 34},
          bras('p', 150, 120, 20), bras('l', 140, 110, 20), rot=6, x=-2, y=1, sx=1.08, sy=.92)),
]


# Le dash : le COUP DE BOUTOIR, tête la première : ramassé, il se jette en
# avant, la tête en bélier, les bras rejetés derrière ; il percute et s'écrase.
def boutoir(rot, x, y, cp, tp, cl, tl, **c):
    return P({'torse': 22, 'tete': 20, 'cuisse_p': cp, 'tibia_p': tp, 'cuisse_l': cl, 'tibia_l': tl},
             bras('p', 160, 140, rot + 22), bras('l', 150, 130, rot + 22), rot=rot, x=x, y=y, **c)


DASH = [
    (0, P({'torse': 10, 'tete': 12, 'cuisse_p': -30, 'tibia_p': 46, 'cuisse_l': -20, 'tibia_l': 40},
          bras('p', 140, 110, 10), bras('l', 130, 100, 10), y=4, sx=1.1, sy=.9)),
    (.2, boutoir(16, 6, -2, -40, 20, 40, 30, sx=1.06, sy=.95)),
    (.45, boutoir(18, 8, -1, 30, 40, -30, 20)),
    (.7, boutoir(12, 7, 1, -20, 30, 20, 20, sx=1.1, sy=.92)),
    (1, P({'torse': 12, 'tete': 8, 'cuisse_p': -24, 'tibia_p': 24, 'cuisse_l': 16, 'tibia_l': 16},
          bras('p', 110, 90, 14), bras('l', 90, 90, 14), rot=8, x=4, y=1)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 20, 0), jambes=.8, dash=DASH, attente=ATTENTE, course_rot=12,
                          tete_course=4, bras_course=bras_course, lancer=LANCER, charge=CHARGE)
ANIMS['lancer']['images'] = [0, .2, .38, .65]


def disque_dans(nom):
    return 'bras_l_avant', MAIN['l'], 3


# la gueule ouverte quand il attaque
for nom in ('lancer', 'dash', 'course', 'course_tenir'):
    ANIMS[nom]['tete'] = [(0, 'rage')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'rage')]
ANIMS['etourdi']['tete'] = [(0, 'rage')]

AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
