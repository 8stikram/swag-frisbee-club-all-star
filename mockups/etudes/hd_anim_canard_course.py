# -*- coding: utf-8 -*-
# LE CANARD DE COURSE HD (17/12/2026) — chapitre 7, « le casino du
# gratte-ciel », le mini-jeu de la course de canards. Dessin ET fiche
# d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/canard_course.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) — PETIT, posé en
# bas du gabarit :
#   - un canard de bain en caoutchouc jaune, bien rond, le bec orange
#     plat, l'œil noir brillant, la queue relevée ;
#   - le DOSSARD de jockey blanc liseré rouge, son numéro 7 ; la petite
#     BOMBE de jockey rouge et blanche sur la tête ;
#   - deux pattes palmées orange.
# Deux visages : « normale » et « coin » (le bec ouvert).
# Ses gestes :
#   - à l'attente il DODELINE comme un canard qui flotte, la tête qui
#     regarde à droite à gauche, un « coin » de temps en temps ;
#   - la course : il se DANDINE d'une patte sur l'autre, tout le corps qui
#     bascule, les ailerons qui battent ;
#   - le lancer : un coup de tête bec en avant ;
#   - la charge : il se gonfle, ailerons levés ; le dash : un plongeon de
#     canard, à plat.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

JAUNE = ('#fffad0', '#ffd83a', '#f0b818', '#c88a0c', '#5a3a04')
JAUNE_LOIN = ('#f4e8b0', '#ecc430', '#d8a414', '#aa760a', '#4a3004')
ORANGE = ('#ffd0a0', '#ff8a24', '#e46a10', '#ae4a08', '#4a1a02')
BLANC = ('#ffffff', '#f4f4f8', '#d4d6e0', '#a0a4b4', '#40445a')
ROUGE = ('#ff9a9a', '#e0283a', '#b01a2c', '#7a101e', '#2e0408')

MAT = {
    'aileB': ton(*JAUNE_LOIN, seuils=(.3, .6, .86), groupe='aileB'),
    'patteB': ton(*ORANGE, seuils=(.3, .62, .88), groupe='patteB'),
    'patteA': ton(*ORANGE, seuils=(.3, .62, .88), groupe='patteA'),
    'corps': ton(*JAUNE, seuils=(.22, .54, .84), groupe='corps'),
    'dossard': ton(*BLANC, seuils=(.28, .6, .88), groupe='dossard'),
    'rouge': ton(*ROUGE, seuils=(.3, .6, .86), groupe='rouge'),
    'tete': ton(*JAUNE, seuils=(.22, .54, .84), groupe='tete'),
    'bec': ton(*ORANGE, seuils=(.3, .6, .86), groupe='bec'),
    'bombe': ton(*ROUGE, seuils=(.26, .56, .84), groupe='bombe'),
    'oeil': ton('#5a5a70', '#14141c', '#14141c', '#14141c', '#06060a', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'aileA': ton(*JAUNE, seuils=(.3, .6, .86), groupe='aileA'),
}

POSES = {'normale': dict(visage='normale'), 'coin': dict(visage='coin')}


def patte(D, x, y, m):
    """Une patte courte et sa palme à trois doigts."""
    D.trait([(x, y - 4.0), (x + .4, y - .6)], 1.0, m)
    D.poly([(x - 1.6, y - .4), (x + 1.4, y - .8), (x + 3.8, y + .4), (x + 3.4, y + 1.4), (x - 1.8, y + 1.4)], m)
    D.trait([(x + .4, y + .2), (x + 2.8, y + .8)], .3, m + ':shade')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- l'aileron lointain, qui dépasse au-dessus du dos
    D.calque('Bras lointain', 'Bras lointain')
    D.poly([(27.6, 45.4), (24.0, 41.8), (20.6, 41.6), (22.4, 44.0), (24.6, 46.8)], 'aileB')
    D.trait([(22.4, 42.6), (25.2, 44.6)], .3, 'aileB:shade')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    patte(D, 26.6, 58.4, 'patteB')
    D.calque('Jambe proche', 'Jambe proche')
    patte(D, 21.0, 58.6, 'patteA')

    # ---- le corps rond de caoutchouc, la queue relevée, le dossard
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(24.0, 50.0, 9.4, 6.6), 'corps')
    D.poly([(16.2, 47.2), (11.8, 41.8), (13.6, 41.6), (18.6, 45.6)], 'corps')           # la queue relevée
    D.trait([(13.0, 42.4), (16.4, 45.6)], .4, 'corps:hi')
    D.trait([(17.2, 46.2), (24.0, 44.2)], .6, 'corps:hi')                                # le reflet du caoutchouc
    D.poly(ellipse_pts(20.0, 46.6, 1.2, .7), 'blanc')
    # le dossard de jockey, sanglé sur le flanc, son numéro 7
    D.poly([(23.0, 46.4), (31.6, 45.8), (32.4, 53.2), (23.6, 54.2)], 'dossard')
    D.trait([(23.2, 46.4), (31.6, 45.8)], .5, 'rouge')
    D.trait([(23.6, 54.0), (32.4, 53.0)], .5, 'rouge')
    D.trait([(31.4, 46.0), (32.6, 44.6)], .35, 'rouge:deep')                            # les cordons
    D.trait([(23.0, 46.6), (21.0, 45.6)], .35, 'rouge:deep')
    cles = {'r': 'rouge', 'R': 'rouge:deep', 'k': 'oeil', 'w': 'blanc', 'o': 'bec:deep', 'b': 'bec:shade'}
    D.motif(64, 36, 63, ["rrrrr",
                         "    r",
                         "   r",
                         "   r",
                         "  r",
                         "  r"], cles)

    # ---- la tête : bombe de jockey, œil brillant, bec plat
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(30.4, 39.4, 5.4, 5.2), 'tete')
    D.poly(ellipse_pts(29.6, 44.0, 3.6, 2.0), 'tete')                                   # le cou
    D.poly([(25.0, 38.4), (25.6, 35.0), (28.6, 33.2), (32.4, 33.4), (35.0, 35.6), (35.4, 37.2), (31.4, 36.6),
            (27.0, 37.6)], 'bombe')
    D.poly([(33.8, 36.0), (37.6, 36.4), (37.4, 37.2), (34.2, 37.4)], 'bombe:deep')     # la visière
    D.trait([(30.4, 33.4), (30.0, 37.0)], .7, 'blanc')                                  # la bande blanche
    D.trait([(26.6, 35.6), (29.0, 34.0)], .4, 'bombe:hi')
    if P['visage'] == 'coin':
        D.poly([(34.4, 39.8), (40.0, 38.6), (39.8, 39.8), (35.4, 41.0)], 'bec')
        D.poly([(34.4, 41.4), (39.4, 42.0), (39.0, 43.0), (34.8, 42.8)], 'bec')
        D.rect(35.4, 41.0, 38.6, 41.6, 'rouge:deep')
    else:
        D.poly([(34.4, 39.6), (39.0, 39.4), (40.2, 40.6), (39.2, 42.0), (34.8, 42.4)], 'bec')
        D.trait([(35.0, 41.0), (39.6, 40.8)], .3, 'bec:deep')
    D.motif(64, 42, 50, ["kkk", "kwk", "kkk"], cles)                                   # l'œil rond, brillant
    D.motif(64, 41, 49, [" kk"], cles)

    # ---- l'aileron proche
    D.calque('Bras proche', 'Bras proche')
    D.poly([(24.0, 47.0), (19.6, 47.6), (16.8, 50.6), (19.2, 51.4), (22.4, 51.0), (24.8, 49.4)], 'aileA')
    D.trait([(18.4, 50.0), (22.6, 48.6)], .3, 'aileA:shade')
    D.trait([(19.2, 49.0), (23.0, 47.8)], .3, 'aileA:hi')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'canard_course:64x80:normale'
NOM_JS = 'CANARD_COURSE_HD'
SORTIE = 'canard_course-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'coin': 'coin'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_P, MA_P = U((24.0, 48.0)), U((17.0, 50.8))
EP_L, MA_L = U((27.0, 45.6)), U((21.0, 41.8))
TOUT = lambda x, y: True
PIECES = [
    ('bras_l_haut',   'torse',   EP_L,            'Bras lointain',   TOUT),
    ('cuisse_l',      'bassin',  U((26.6, 55.0)), 'Jambe lointaine', TOUT),
    ('cuisse_p',      'bassin',  U((21.0, 55.0)), 'Jambe proche',    TOUT),
    ('torse',         'bassin',  U((24.0, 55.0)), 'Corps',           TOUT),
    ('tete',          'torse',   U((29.6, 45.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',   EP_P,            'Bras proche',     TOUT),
]
RACINE = ('bassin', U((24.0, 55.0)))
# sa traînée : le jaune du caoutchouc
FANTOME = {'couleur': '#ffd83a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': (C.angle(EP_P, MA_P),) * 2, 'l': (C.angle(EP_L, MA_L),) * 2}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'][0], REPOS_BRAS['l'][0]


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    return not (nom.startswith('cuisse') and devant.startswith('bras'))


P = C.pose


def ailes(levee, corps=0):
    """Les deux ailerons écartés de `levee` degrés (vers le haut)."""
    return bras('p', RP + levee, corps=corps), bras('l', RL - levee * .6, corps=corps)


# L'attente : il dodeline comme sur l'eau, la tête qui regarde partout.
ATTENTE = [
    (0, P({'tete': 0}, *ailes(0))),
    (.25, P({'tete': -10}, *ailes(6), rot=-5, y=-1)),
    (.5, P({'tete': 4}, *ailes(0), decal={'tete': (1, 0)})),
    (.75, P({'tete': 12}, *ailes(10), rot=5, y=-1, decal={'tete': (1, 1)})),
]


def bras_course(s, corps):
    """Les ailerons qui battent en courant."""
    return ailes(30 + 30 * s, corps)


# L'attaque : le coup de tête, bec en avant.
LANCER = [
    (0, P({'tete': -18, 'torse': -6, 'cuisse_p': -10, 'cuisse_l': 10}, *ailes(40, -10), rot=-8, x=-2)),
    (.3, P({'tete': 24, 'torse': 10, 'cuisse_p': -24, 'cuisse_l': 18}, *ailes(70, 20), rot=16, x=5,
           decal={'tete': (3, 1)})),
    (.6, P({'tete': 18, 'torse': 8, 'cuisse_p': -20, 'cuisse_l': 16}, *ailes(50, 18), rot=13, x=5,
           decal={'tete': (2, 1)})),
    (1, P({})),
]

# La charge : il se gonfle, ailerons levés.
CHARGE = [
    (0, P({})),
    (1, P({'tete': -8, 'cuisse_p': -8, 'cuisse_l': 8}, *ailes(80, -4), rot=-4, sx=1.1, sy=1.06)),
]

# Le dash : le plongeon de canard, à plat, les ailerons en arrière.
DASH = [
    (0, P({'tete': 8, 'cuisse_p': -16, 'cuisse_l': -10}, *ailes(20), y=3, sx=1.1, sy=.9)),
    (.25, P({'tete': 14, 'torse': 6, 'cuisse_p': 50, 'cuisse_l': 40}, *ailes(90, 10), rot=14, x=5, y=-5)),
    (.6, P({'tete': 10, 'torse': 4, 'cuisse_p': 44, 'cuisse_l': 36}, *ailes(70, 8), rot=10, x=6, y=-2)),
    (1, P({'tete': 4, 'cuisse_p': -14, 'cuisse_l': 10}, *ailes(30), rot=6, x=3, y=1)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', RL - 40), jambes=1.1, dash=DASH, attente=ATTENTE, course_rot=0,
                          tete_course=6, bras_course=bras_course, lancer=LANCER, charge=CHARGE)
# la course : il se DANDINE, tout le corps qui bascule d'une patte sur l'autre
for _n in ('course', 'course_tenir'):
    for _phi, _q in ANIMS[_n]['cles']:
        _q['rot'] = 12 * math.sin(2 * math.pi * _phi)
        _q['y'] = -2 * abs(math.sin(2 * math.pi * _phi))
ANIMS['lancer']['images'] = [0, .15, .32, .65]
ANIMS['attente']['tete'] = [(0, 'normale'), (.7, 'coin'), (.86, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'coin')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'coin')]


def disque_dans(nom):
    return 'bras_l_haut', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('course', 'pas_dessous'), ('course_tenir', 'pas_dessous'),
          ('attente', 'pas_dessous')]
