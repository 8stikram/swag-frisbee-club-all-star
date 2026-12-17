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
    'frite': ton('#fff6b0', '#ffd84a', '#e8b22a', '#b07e14', '#4a3204', separe=False),
    'moule': ton('#6a6a8a', '#22223a', '#1a1a2c', '#12121e', '#06060c', separe=False),
    'chair': ton('#ffd0a0', '#f09a4a', '#d07a2a', '#a0561a', '#402008', separe=False),
}

POSES = {'normale': dict(visage='normale'), 'croque': dict(visage='croque')}

BRAS = {'B': [(31.0, 24.6), (34.0, 31.0), (33.8, 37.0)],
        'A': [(18.6, 24.8), (16.6, 31.6), (21.8, 33.6)]}       # le cornet tenu devant le ventre
JAMBE = {'B': [(27.6, 40.4), (28.0, 48.6), (27.8, 56.4)],
         'A': [(21.6, 40.4), (22.0, 48.6), (21.4, 56.6)]}


def chapelure(D, x0, y0, x1, y1, pas=2.2):
    """La chapelure : des grains clairs et foncés en quinconce."""
    j = 0
    y = y0
    while y < y1:
        x = x0 + (pas / 2 if j % 2 else 0)
        while x < x1:
            k = int(x * 7 + y * 13) % 3
            if k == 0: D.rect(x, y, x + .6, y + .6, 'mie')
            elif k == 1: D.rect(x, y, x + .5, y + .5, 'grain')
            x += pas
        y += pas * .8
        j += 1


def pied(D, x, y, m):
    D.poly([(x - 2.4, y - 2.4), (x + 2.0, y - 2.6), (x + 4.8, y - .6), (x + 5.0, y + 1.4), (x - 2.6, y + 1.4)], m)
    D.rect(x - 2.6, y + .7, x + 5.0, y + 1.4, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.2, 3.6), 'brasB')
    D.poly(ellipse_pts(33.8, 37.4, 2.0, 2.0), 'brasB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.4, 4.0), 'jambeB')
    pied(D, 28.0, 58.4, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.8, 4.2), 'jambeA')
    pied(D, 21.6, 58.6, 'jambeA')
    chapelure(D, 19.6, 41.0, 24.0, 55.0)

    D.calque('Corps', 'Corps')
    D.poly([(17.6, 23.4), (31.8, 23.2), (34.0, 31.0), (33.4, 41.0), (18.0, 41.2), (16.4, 31.0)], 'corps')
    D.poly(ellipse_pts(27.4, 35.0, 6.4, 6.0), 'corps')                                 # la bedaine panée
    D.poly(ellipse_pts(29.2, 33.6, 2.4, 2.6), 'corps:hi')
    chapelure(D, 18.0, 24.0, 33.4, 41.0)

    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.0, 15.6, 6.6, 6.8), 'visage')
    chapelure(D, 20.0, 10.0, 32.0, 21.0, 2.4)
    # la toque de friteur, tachée de gras
    D.poly([(19.4, 11.4), (20.6, 2.6), (24.6, .8), (29.6, 1.6), (32.4, 4.0), (32.0, 11.0)], 'toque')
    D.rect(19.2, 9.6, 32.4, 11.8, 'toque:shade')
    D.poly(ellipse_pts(23.0, 5.4, 1.1, .8), 'gras')
    D.poly(ellipse_pts(28.6, 7.4, .9, .7), 'gras')
    D.poly(ellipse_pts(20.8, 16.4, 1.4, 1.9), 'visage:shade')
    cles = {'W': 'blanc', 'p': 'pupille', 'k': 'trait', 'b': 'bouche', 'd': 'dent'}
    D.motif(64, 33, 17, [" kk   kk", "k  k k  k"], cles)                               # les sourcils en accent
    D.motif(64, 34, 19, ["WWp  Wp", "WWp  Wp"], cles)
    if P['visage'] == 'croque':
        D.motif(64, 34, 24, [" kbbbbk", " bdbdbb", "  bbbb", "   bb"], cles)
    else:
        D.motif(64, 33, 24, ["k      k", " kddddk", "  bbbb"], cles)                    # le sourire d'acteur

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.4, 3.8), 'brasA')
    # le cornet de moules-frites
    for (x0, y0, x1, y1) in ((22.0, 22.0, 22.8, 28.0), (23.6, 21.0, 24.4, 27.6), (25.2, 22.4, 26.0, 28.0),
                             (26.6, 21.6, 27.4, 27.6)):
        D.rect(x0, y0, x1, y1, 'frite')
    for (x, y) in ((22.4, 27.6), (26.6, 27.4)):
        D.poly(ellipse_pts(x, y, 1.6, 1.0), 'moule')
        D.poly(ellipse_pts(x + .3, y - .2, .8, .5), 'chair')
    D.poly([(20.6, 27.6), (28.6, 27.2), (25.4, 36.6), (24.2, 36.8)], 'cornet')
    D.trait([(21.6, 29.4), (27.6, 29.0)], .5, 'cornet:deep')
    D.poly(ellipse_pts(22.4, 33.4, 2.2, 2.0), 'brasA')
    chapelure(D, 15.0, 26.0, 19.0, 32.0)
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
avant_p = lambda x, y: x >= 26 or B.plus_pres((CO_P, MA_P), (EP_P, CO_P))(x, y)
GENOU = 65

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 54.0),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (34.0, 29.4),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 54.0))
# sa traînée : le doré de la friture
FANTOME = {'couleur': '#ffc84a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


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
ATTENTE = [
    (0, P({}, *REPOS)),
    (.2, P({'tete': 6}, bras('l', RL[0], RL[1]), MANGE)),
    (.32, P({'tete': 10}, bras('l', RL[0], RL[1]), MANGE, decal={'tete': (0, 1)})),
    (.42, P({'tete': 4}, bras('l', RL[0], RL[1]), MANGE2)),
    (.52, P({'tete': 10}, bras('l', RL[0], RL[1]), MANGE, decal={'tete': (0, 1)})),
    (.75, P({'tete': -4}, *REPOS)),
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
