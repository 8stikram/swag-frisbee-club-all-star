# -*- coding: utf-8 -*-
# KAD PANÉ HD (17/12/2026) — chapitre 6, « Laser Game ». Gag / mini-boss :
# un acteur parodique (nom inventé) tombé dans la friteuse : il est
# entièrement PANÉ, croûte dorée de la tête aux pieds. Dessin ET fiche
# d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/kad_pane.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - tout le corps en CROÛTE DORÉE, mouchetée de chapelure, un peu
#     bedonnant (le pané, ça gonfle) ;
#   - la TOQUE de friteur blanche, tachée de gras ;
#   - le grand sourire d'acteur, les sourcils en accent circonflexe ;
#   - le CORNET DE MOULES-FRITES en papier dans la main proche : les
#     coquilles noires, les frites qui dépassent.
# Deux visages : « normale » et « croque » (la bouche ouverte, il mâche).
# Ses gestes :
#   - à l'attente il GRIGNOTE : il pioche une frite dans le cornet et la
#     croque, satisfait ;
#   - le lancer : un grand geste de théâtre, le bras qui décoche comme on
#     salue le public ;
#   - la charge : la main sur le cœur, le cornet brandi, la tirade ;
#   - le dash : une course dandinante, le cornet serré contre lui.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

CROUTE = ('#ffe7a0', '#e8a83a', '#c88420', '#965a10', '#40220a')
CROUTE_LOIN = ('#f6d890', '#d89a32', '#b4741a', '#82500e', '#381e08')
TOQUE = ('#ffffff', '#f4f2ea', '#dcd8c8', '#aaa48e', '#4c4838')
PAPIER = ('#fffbe8', '#f0e6c4', '#d4c49a', '#a49468', '#463c22')

MAT = {
    'brasB': ton(*CROUTE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*CROUTE_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*CROUTE, seuils=(.28, .58, .86), groupe='jambeA'),
    'corps': ton(*CROUTE, seuils=(.22, .56, .86), groupe='corps'),
    'mie': ton('#fff6d0', '#ffe9a6', '#f0cc70', '#c89a40', '#5a3a10', separe=False),
    'grain': ton('#a86a1a', '#7a4410', '#7a4410', '#7a4410', '#3a1e06', separe=False),
    'visage': ton(*CROUTE, seuils=(.24, .6, .88), groupe='visage'),
    'toque': ton(*TOQUE, seuils=(.26, .58, .86), groupe='toque'),
    'gras': ton('#f8ecb0', '#e8d47a', '#d0b856', '#a08a36', '#4a3c12', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#f0f0e8', '#c8c8c0', '#6a6a64', separe=False),
    'pupille': ton('#3a2a1a', '#160c04', '#160c04', '#160c04', '#080402', separe=False),
    'trait': ton('#7a4410', '#4a2606', '#4a2606', '#4a2606', '#200e02', separe=False),
    'bouche': ton('#c04a3a', '#7a1a1a', '#5a1010', '#400a0a', '#200404', separe=False),
    'dent': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#6a6050', separe=False),
    'brasA': ton(*CROUTE, seuils=(.28, .58, .86), groupe='brasA'),
    'cornet': ton(*PAPIER, seuils=(.3, .6, .86), groupe='cornet'),
    'sauce': ton('#fff0d0', '#ffc070', '#f09a40', '#c06a20', '#502806', separe=False),
    'frite': ton('#fff6b0', '#ffd84a', '#e8b22a', '#b07e14', '#4a3204', separe=False),
    'moule': ton('#6a6a8a', '#22223a', '#1a1a2c', '#12121e', '#06060c', separe=False),
    'chair': ton('#ffd0a0', '#f09a4a', '#d07a2a', '#a0561a', '#402008', separe=False),
}

POSES = {'normale': dict(visage='normale'), 'croque': dict(visage='croque')}

# Les proportions (refonte du 17/12) : tête plus grosse, épaules larges,
# bedonnant, membres épais ; la croûte en grumeaux (bords bosselés,
# éclats clairs et creux sombres), les miettes qui tombent.
BRAS = {'B': [(33.0, 24.8), (36.0, 31.6), (35.6, 38.2)],
        'A': [(17.2, 25.0), (14.8, 32.2), (21.8, 33.8)]}       # le cornet tenu devant le ventre
JAMBE = {'B': [(28.8, 41.0), (30.0, 49.0), (30.4, 56.4)],
         'A': [(21.4, 41.2), (20.6, 49.2), (20.0, 56.6)]}


def chapelure(D, x0, y0, x1, y1, pas=2.0, dans=None):
    """La croûte : des grumeaux clairs (éclats) et des creux sombres en
    quinconce, et quelques grains de mie."""
    j = 0
    y = y0
    while y < y1:
        x = x0 + (pas / 2 if j % 2 else 0)
        while x < x1:
            if dans is None or dans(x, y):
                k = int(x * 7 + y * 13) % 4
                if k == 0: D.poly(ellipse_pts(x, y, .7, .55), 'corps:hi')
                elif k == 1: D.rect(x, y, x + .55, y + .55, 'grain')
                elif k == 2: D.rect(x, y, x + .6, y + .5, 'mie')
            x += pas
        y += pas * .8
        j += 1


def bosses(D, pts, m, r=.9):
    """Les bords bosselés : de petits grumeaux le long d'un contour."""
    for (x, y) in pts:
        D.poly(ellipse_pts(x, y, r, r * .9), m)


def pied(D, x, y, m):
    D.poly([(x - 3.0, y - 2.8), (x + 1.8, y - 3.0), (x + 4.6, y - 1.6), (x + 5.8, y - .2), (x + 6.0, y + 1.6),
            (x - 3.2, y + 1.6)], m)
    D.rect(x - 3.2, y + .8, x + 6.0, y + 1.6, m + ':deep')
    bosses(D, [(x - 1.6, y - 2.8), (x + 1.2, y - 3.0), (x + 4.0, y - 1.8)], m, .7)


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.8, 4.2), 'brasB')
    D.poly(ellipse_pts(35.6, 38.8, 2.4, 2.3), 'brasB')
    bosses(D, [(37.6, 28.0), (38.4, 32.4), (37.8, 36.0)], 'brasB', .7)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.6, 4.8), 'jambeB')
    pied(D, 30.6, 58.0, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.0, 5.2), 'jambeA')
    bosses(D, [(17.6, 44.0), (17.4, 48.6), (17.6, 53.0)], 'jambeA', .8)
    pied(D, 20.0, 58.2, 'jambeA')
    chapelure(D, 18.6, 42.0, 23.4, 56.0)

    D.calque('Corps', 'Corps')
    D.poly([(17.0, 22.8), (33.6, 22.6), (35.8, 25.0), (36.4, 31.0), (35.4, 41.6), (18.0, 41.8), (16.0, 31.0),
            (15.0, 25.2)], 'corps')
    D.poly(ellipse_pts(28.0, 35.0, 7.6, 6.8), 'corps')                                 # la bedaine panée
    bosses(D, [(15.4, 27.0), (15.2, 31.0), (16.0, 35.0), (35.6, 29.0), (36.2, 33.4), (35.4, 38.4),
               (22.0, 42.0), (26.4, 42.2), (31.0, 41.8)], 'corps')
    D.poly(ellipse_pts(30.0, 32.6, 2.6, 2.8), 'corps:hi')                               # le reflet du gras
    D.rect(30.6, 31.0, 31.4, 31.8, 'gras')
    D.trait([(22.0, 38.6), (25.6, 40.6), (31.4, 40.4)], .5, 'corps:deep')              # le pli du ventre
    chapelure(D, 17.0, 24.0, 35.6, 41.4)
    # le nœud papillon noir de la cérémonie, sous la croûte
    D.poly([(23.6, 22.4), (26.0, 23.6), (28.4, 22.4), (28.4, 25.0), (26.0, 24.0), (23.6, 25.0)], 'moule')

    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.4, 14.4, 7.4, 7.4), 'visage')
    D.poly(ellipse_pts(27.8, 18.2, 5.8, 4.4), 'visage')
    bosses(D, [(19.4, 12.6), (19.0, 16.6), (20.4, 20.0), (23.8, 22.2), (33.6, 20.2), (34.2, 16.6)], 'visage', .8)
    chapelure(D, 20.0, 11.6, 33.6, 22.4, 2.2)
    # la TOQUE de chef, haute et bouffante, tachée de gras
    D.poly([(19.6, 12.2), (20.0, 7.6), (32.4, 7.2), (33.0, 11.8)], 'toque')            # le bandeau
    for (x, y, r) in ((21.0, 4.8, 3.2), (25.0, 2.6, 3.6), (29.6, 3.2, 3.4), (32.2, 5.6, 2.6)):
        D.poly(ellipse_pts(x, y, r, r * .9), 'toque')                                    # les bouffants
    D.trait([(23.2, 3.4), (23.0, 7.4)], .45, 'toque:shade')
    D.trait([(27.6, 2.4), (27.4, 7.2)], .45, 'toque:shade')
    D.trait([(31.0, 4.4), (31.2, 7.2)], .45, 'toque:shade')
    D.rect(19.8, 10.4, 33.0, 12.0, 'toque:shade')
    D.trait([(20.4, 8.4), (32.4, 8.0)], .45, 'toque:hi')
    D.poly(ellipse_pts(24.4, 9.6, 1.1, .8), 'gras')
    D.poly(ellipse_pts(30.2, 4.0, .9, .7), 'gras')
    D.poly(ellipse_pts(21.6, 16.4, 1.6, 2.2), 'visage:shade')
    cles = {'W': 'blanc', 'p': 'pupille', 'k': 'trait', 'b': 'bouche', 'd': 'dent', 'h': 'visage:hi'}
    D.motif(64, 35, 18, [" kk    kk", "k  k  k  k"], cles)                                # les sourcils en accent
    D.motif(64, 35, 20, ["WWWp  WWp", "WWpp  Wpp", " WW    W"], cles)
    if P['visage'] == 'croque':
        D.motif(64, 37, 25, [" kbbbbk", " bdbdbb", "  bbbb", "   bb"], cles)
    else:
        D.motif(64, 36, 25, ["k       k", " kdddddk", "  bbbbb", "   bbb"], cles)              # le sourire d'acteur
    D.motif(64, 44, 23, [" h", "hh"], cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.2, 4.6), 'brasA')
    bosses(D, [(14.2, 27.6), (13.2, 31.6)], 'brasA', .7)
    # le cornet de moules-frites
    for (x0, y0, x1, y1) in ((21.6, 21.6, 22.6, 28.0), (23.4, 20.4, 24.4, 27.6), (25.2, 22.0, 26.2, 28.0),
                             (27.0, 21.0, 28.0, 27.6)):
        D.rect(x0, y0, x1, y1, 'frite')
        D.rect(x0, y0, x0 + .4, y1, 'frite:hi')
    for (x, y) in ((22.2, 27.6), (27.0, 27.4)):
        D.poly(ellipse_pts(x, y, 1.8, 1.1), 'moule')
        D.poly(ellipse_pts(x + .3, y - .2, .9, .5), 'chair')
    D.poly([(20.0, 27.6), (29.4, 27.2), (25.6, 37.4), (24.2, 37.6)], 'cornet')
    D.trait([(21.0, 29.4), (28.4, 29.0)], .5, 'cornet:deep')
    D.trait([(22.4, 31.4), (27.2, 31.0)], .4, 'sauce')                                  # la sauce qui coule
    D.poly(ellipse_pts(22.0, 33.8, 2.4, 2.2), 'brasA')
    chapelure(D, 13.0, 26.0, 18.0, 33.0)
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'kad_pane:64x80:normale'
NOM_JS = 'KAD_PANE_HD'
SORTIE = 'kad_pane-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'croque': 'croque'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
# le cornet suit l'avant-bras
avant_p = lambda x, y: x >= 26.5 or B.plus_pres((CO_P, MA_P), (EP_P, CO_P))(x, y)
GENOU = 66

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 41.2)), 'Corps',           lambda x, y: True),
    ('tete',          'torse',        U((26.4, 22.4)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 41.2)))
# sa traînée : le doré de la friture
FANTOME = {'couleur': '#ffc84a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


_SANS_CORPS = []


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))
    # le bras lointain, caché par la bedaine au repos : sa vraie croûte
    if not _SANS_CORPS:
        _SANS_CORPS.append(rendre_sans(formes('normale'), PARTIES, ('Corps', 'Tête', 'Bras proche')))
    B.peindre_dessous(pieces, devant, dessin(), _SANS_CORPS[0],
                      (('Bras lointain', 'bras_l_haut'), ('Bras lointain', 'bras_l_avant')),
                      lambda n: n in ('torse', 'tete') or n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


P = C.pose
CORNET = bras('p', RP[0], RP[1])
REPOS = (bras('l', RL[0], RL[1]), CORNET)
MANGE = bras('p', 25, -15)                         # le cornet porté à la bouche
MANGE2 = bras('p', 32, -6)

# L'attente : il croque dans son cornet de frites, satisfait.
# en appui sur une jambe, la bedaine en avant, l'acteur qui prend la pose
POSE_ACT = {'torse': -4, 'tete': -3, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 4}
ATTENTE = [
    (0, P(POSE_ACT, *REPOS)),
    (.2, P({'tete': 6}, bras('l', RL[0], RL[1]), MANGE)),
    (.32, P({'tete': 10}, bras('l', RL[0], RL[1]), MANGE, decal={'tete': (0, 1)})),
    (.42, P({'tete': 4}, bras('l', RL[0], RL[1]), MANGE2)),
    (.52, P({'tete': 10}, bras('l', RL[0], RL[1]), MANGE, decal={'tete': (0, 1)})),
    (.75, P(dict(POSE_ACT, tete=-6), *REPOS)),
    (.9, P(dict(POSE_ACT, torse=-5), *REPOS, decal={'torse': (0, 1)})),
]

# Le lancer : le grand geste de théâtre.
LANCER = [
    (0, P({'torse': -10, 'tete': -10, 'cuisse_p': -14, 'tibia_p': 20, 'cuisse_l': 10},
          bras('l', -100, -130, -10), CORNET, rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 8, 'cuisse_p': -4, 'cuisse_l': 30, 'tibia_l': 16},
           bras('l', 20, 10, 14), CORNET, rot=6, x=3)),
    (.65, P({'torse': 16, 'tete': 12, 'cuisse_p': -4, 'cuisse_l': 32, 'tibia_l': 18},
            bras('l', 60, 80, 18), CORNET, rot=8, x=3)),            # la révérence
    (1, P({}, *REPOS)),
]

# La charge : la main sur le cœur, le cornet brandi, la tirade.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -8, 'tete': -12, 'cuisse_p': -10, 'cuisse_l': 8},
          bras('l', 130, -140, -8), bras('p', -40, -70, -8), rot=-2)),
]

# Le dash : la course dandinante, le cornet serré.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18}, *REPOS, y=2, sx=1.06,
          sy=.93)),
    (.25, P({'torse': 10, 'tete': 4, 'cuisse_p': -36, 'tibia_p': 40, 'cuisse_l': 30, 'tibia_l': 26},
            bras('l', -20, -40, 10), CORNET, rot=10, x=4, y=-3)),
    (.6, P({'torse': 8, 'tete': 4, 'cuisse_p': -30, 'tibia_p': 36, 'cuisse_l': 26, 'tibia_l': 22},
           bras('l', -10, -30, 8), CORNET, rot=8, x=5, y=-1)),
    (1, P({}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.8, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=6,
                          bras_course=lambda s, corps: (bras('p', RP[0], RP[1], corps),
                                                        bras('l', RL[0] - 40 * s, RL[1] - 50 * s, corps)))
ANIMS['attente']['duree'] = 2.2
ANIMS['attente']['tete'] = [(0, 'normale'), (.28, 'croque'), (.38, 'normale'), (.48, 'croque'), (.6, 'normale')]
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'croque')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
