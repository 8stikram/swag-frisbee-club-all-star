# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE BULLDOZER HD — lue par le moteur hd_anim.py.
# Son dessin : hd_bulldozer.py, pose « boule » ; il cligne des yeux (pose
# « cligne ») de temps en temps. Animal de compagnie, tout petit en jeu (~0,55×).
# Ses gestes (16/12/2026) :
#   - à l'attente il RESPIRE en boule et GRIGNOTE : la boule qui gonfle et
#     dégonfle, la tête qui picore, les pattes qui frottent le museau, un
#     clignement des yeux ;
#   - il TROTTINE : les petits pieds qui moulinent, la boule qui sautille ;
#   - le dash : il se met en BOULE et ROULE (un tour complet).
import math
import hd_anim_commun as C
import hd_bestiaire as B

CLE = 'bulldozer:64x80:boule'
NOM_JS = 'BULLDOZER_HD'
SORTIE = 'bulldozer-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        import hd_bulldozer
        d, vis = B.charger(hd_bulldozer, 'boule', {'cligne': 'cligne'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']


def _contours():
    import hd_bulldozer
    return B.contours(hd_bulldozer, 'boule')


CONTOURS = _contours()

EP_P, MA_P = (36.0, 53.6), (40.8, 56.8)
EP_L, MA_L = (47.2, 53.3), (48.8, 57.3)
TOUT = lambda x, y: True
PIECES = [
    # nom,            parent,     pivot,          calque,             règle
    ('cuisse_l',      'bassin',  (44.8, 76.0),  'Jambe lointaine', TOUT),
    ('cuisse_p',      'bassin',  (30.0, 76.0),  'Jambe proche',    TOUT),
    ('torse',         'bassin',  (35.0, 77.0),  'Corps',           TOUT),
    ('bras_l_haut',   'torse',   EP_L,          'Bras lointain',   TOUT),
    ('tete',          'torse',   (40.0, 48.0),  'Tete',            TOUT),
    ('bras_p_haut',   'torse',   EP_P,          'Bras proche',     TOUT),
]
RACINE = ('bassin', (35.0, 77.0))
# sa traînée : le vert fluo de son pelage
FANTOME = {'couleur': '#9cf53a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': (C.angle(EP_P, MA_P),) * 2, 'l': (C.angle(EP_L, MA_L),) * 2}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'][0], REPOS_BRAS['l'][0]


def completer(pieces, devant):
    import hd_bulldozer
    B.peindre_dessous(pieces, devant, dessin(), hd_bulldozer.sans_devant('boule'),
                      (('Corps', 'torse'), ('Tête', 'tete')), lambda n: n.startswith('bras'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith('bras'): return False
    return not (nom.startswith('cuisse') and devant.startswith('bras'))


P = C.pose

# L'attente : il respire et grignote. Les pattes montent au museau, la tête picore.
ATTENTE = [
    (0, P({}, bras('p', RP), bras('l', RL))),
    (.2, P({'tete': 6}, bras('p', RP - 40), bras('l', RL - 50), sy=1.03, decal={'tete': (0, 1)})),
    (.35, P({'tete': 2}, bras('p', RP - 30), bras('l', RL - 40), sy=1.02)),
    (.5, P({'tete': 6}, bras('p', RP - 40), bras('l', RL - 50), sy=1.03, decal={'tete': (0, 1)})),
    (.7, P({}, bras('p', RP), bras('l', RL), sx=1.04, sy=.97)),
    (.85, P({'tete': -3}, bras('p', RP), bras('l', RL), sx=1.02, sy=.99)),
]


def bras_course(s, corps):
    return bras('p', RP + 30 * s, corps=corps), bras('l', RL - 30 * s, corps=corps)


# Le dash : en boule, il roule. Le tour complet autour de son centre (le
# bassin est en bas : on le recale pour que la boule tourne sur elle-même).
R = 19.0


def roule(k):
    a = 360 * k
    r = math.radians(a)
    return P({'tete': 20, 'cuisse_p': -60, 'cuisse_l': -60}, bras('p', RP - 60, corps=a), bras('l', RL - 60, corps=a),
             rot=a, x=-R * math.sin(r) + 6 * k, y=-R * (1 - math.cos(r)) - 2)


DASH = [(0, P({'tete': 14}, bras('p', RP - 40), bras('l', RL - 40), y=2, sx=1.08, sy=.92))] + \
       [(.1 + .8 * i / 4, roule(i / 4)) for i in range(5)] + \
       [(1, P({'tete': -4}, rot=4, x=4, sx=1.04, sy=.97))]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 10), jambes=1.3, dash=DASH, attente=ATTENTE, course_rot=8,
                          tete_course=-4, bras_course=bras_course)
ANIMS['dash']['images'] = [0, .15, .3, .45, .6, .75, .95]
ANIMS['attente']['tete'] = [(0, 'normale'), (.85, 'cligne'), (.95, 'normale')]


def disque_dans(nom):
    return 'bras_l_haut', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
