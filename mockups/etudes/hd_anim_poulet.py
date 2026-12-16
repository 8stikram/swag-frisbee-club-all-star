# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DU POULET-BOT HD — lue par le moteur hd_anim.py.
# Son dessin : hd_poulet.py, pose « allume » ; la diode s'éteint un instant
# (pose « eteint ») : son clignement.
# Ses gestes (16/12/2026) :
#   - à l'attente, la tête de poule qui PICORE l'air d'avant en arrière, la
#     panure qui tressaute, les ailes qui frémissent, la diode qui clignote ;
#   - il court en battant des ailes, les pilons qui moulinent ;
#   - l'attaque (le lancer) : le COUP DE BEC, armé en arrière puis jeté
#     devant, tout le corps derrière ;
#   - la charge : il se gonfle, les ailes levées ;
#   - le dash : un bond en battant des ailes, comme une poule qui s'envole mal.
import math
import hd_anim_commun as C
import hd_bestiaire as B

CLE = 'poulet:64x80:allume'
NOM_JS = 'POULET_HD'
SORTIE = 'poulet-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        import hd_poulet
        d, vis = B.charger(hd_poulet, 'allume', {'eteint': 'eteint'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']


def _contours():
    import hd_poulet
    return B.contours(hd_poulet, 'allume')


CONTOURS = _contours()

EP_P, MA_P = (24.5, 47.0), (20.5, 61.5)
EP_L, MA_L = (45.3, 44.0), (45.3, 56.0)
TOUT = lambda x, y: True
PIECES = [
    # nom,            parent,     pivot,          calque,             règle
    ('bras_l_haut',   'torse',   EP_L,          'Bras lointain',   TOUT),
    ('cuisse_l',      'bassin',  (38.0, 62.0),  'Jambe lointaine', TOUT),
    ('cuisse_p',      'bassin',  (27.0, 62.0),  'Jambe proche',    TOUT),
    ('torse',         'bassin',  (32.0, 62.0),  'Corps',           TOUT),
    ('tete',          'torse',   (41.0, 40.0),  'Tete',            TOUT),
    ('bras_p_haut',   'torse',   EP_P,          'Bras proche',     TOUT),
]
RACINE = ('bassin', (32.0, 62.0))
# sa traînée : le doré de la panure
FANTOME = {'couleur': '#eaa640', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': (C.angle(EP_P, MA_P),) * 2, 'l': (C.angle(EP_L, MA_L),) * 2}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'][0], REPOS_BRAS['l'][0]


def completer(pieces, devant):
    import hd_poulet
    B.peindre_dessous(pieces, devant, dessin(), hd_poulet.sans_devant('allume'),
                      (('Corps', 'torse'),), lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    return not (nom.startswith('cuisse') and devant.startswith('bras'))


P = C.pose


def ailes(levee, corps=0):
    """Les deux ailes écartées de `levee` degrés (vers le haut)."""
    return bras('p', RP + levee, corps=corps), bras('l', RL - levee, corps=corps)


# L'attente : la tête picore l'air, les ailes frémissent.
ATTENTE = [
    (0, P({}, *ailes(0))),
    (.2, P({'tete': 6}, *ailes(8), decal={'tete': (2, 0)})),
    (.4, P({'tete': -2}, *ailes(0), decal={'tete': (-1, 0)}, y=-1)),
    (.6, P({'tete': 6}, *ailes(10), decal={'tete': (2, 0)})),
    (.8, P({'tete': 0}, *ailes(0), sx=1.03, sy=.97)),
]


def bras_course(s, corps):
    """Il bat des ailes en courant."""
    return ailes(25 + 25 * s, corps)


# L'attaque : le coup de bec.
LANCER = [
    (0, P({'tete': -16, 'torse': -6, 'cuisse_p': -10, 'cuisse_l': 10}, *ailes(40, -10), rot=-8, x=-2)),
    (.3, P({'tete': 26, 'torse': 10, 'cuisse_p': -26, 'cuisse_l': 18}, *ailes(70, 26), rot=18, x=5, decal={'tete': (3, 1)})),
    (.6, P({'tete': 20, 'torse': 8, 'cuisse_p': -22, 'cuisse_l': 16}, *ailes(50, 22), rot=15, x=5, decal={'tete': (2, 1)})),
    (1, P({})),
]

# La charge : il se gonfle, ailes levées.
CHARGE = [
    (0, P({})),
    (1, P({'tete': -8, 'torse': -4, 'cuisse_p': -8, 'cuisse_l': 8}, *ailes(80, -6), rot=-4, sx=1.07, sy=1.03)),
]


# Le dash : il s'envole mal, en battant des ailes.
def battement(haut, y):
    return P({'tete': 10, 'torse': 4, 'cuisse_p': 30, 'cuisse_l': 44}, *ailes(110 if haut else 10, 14), rot=12, x=4, y=y)


DASH = [
    (0, P({'tete': 8, 'torse': 4, 'cuisse_p': -16, 'cuisse_l': -10}, *ailes(20), y=3, sx=1.08, sy=.92)),
    (.2, battement(True, -9)),
    (.4, battement(False, -11)),
    (.6, battement(True, -10)),
    (.8, battement(False, -6)),
    (1, P({'tete': 4, 'cuisse_p': -14, 'cuisse_l': 10}, *ailes(30), rot=6, x=3, y=1)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 10), jambes=.9, dash=DASH, attente=ATTENTE, course_rot=10,
                          tete_course=8, bras_course=bras_course, lancer=LANCER, charge=CHARGE)
ANIMS['lancer']['images'] = [0, .15, .32, .65]
ANIMS['attente']['tete'] = [(0, 'normale'), (.86, 'eteint'), (.98, 'normale')]


def disque_dans(nom):
    return 'bras_l_haut', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
