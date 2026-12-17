# -*- coding: utf-8 -*-
# MATA HD (17/12/2026) — chapitre 6, « Laser Game ». Allié. Le futur dieu de
# l'algorithme, l'entité tech. Style Final Fantasy / Kingdom Hearts.
# Un peu plus petit que les autres (ECHELLE .92). Dessin ET fiche
# d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/mata.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - les cheveux bruns en mèche balayée (façon KH), imberbe, grands yeux ;
#   - le sweat noir à capuche sous le GILET de laser game à capteurs verts ;
#   - L'IPHONE DUO dans la main proche : deux téléphones dos à dos, un
#     écran cyan et un écran magenta qui brillent ;
#   - le jean, les baskets.
# Deux visages : « normale » et « divin » (les yeux tout blancs, illuminés).
# Ses gestes :
#   - à l'attente il TAPE sur ses deux téléphones, la tête penchée sur
#     l'écran, et relève les yeux de temps en temps ;
#   - le lancer : il LÈVE LES TÉLÉPHONES AU CIEL, les yeux illuminés ;
#   - la charge : il brandit l'iPhone Duo, l'autre main ouverte ;
#   - le dash : il file le téléphone tendu devant, comme un GPS.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

PEAU = ('#ffe2c8', '#f0bc94', '#d49270', '#a6664c', '#4a2416')
CHEVEUX = ('#9a6a4c', '#5a3622', '#422616', '#2e1a0c', '#140a04')
SWEAT = ('#7a7a96', '#2e2e40', '#242434', '#1a1a26', '#0a0a10')
SWEAT_LOIN = ('#6e6e8a', '#2a2a3a', '#20202e', '#161622', '#08080e')
GILET = ('#a0a8bc', '#4c5266', '#3a3f52', '#2a2d3c', '#10111a')
CAPTEUR = ('#ffffff', '#8aff6a', '#3ccc3a', '#1e8a26', '#06380c')
JEAN = ('#9ab0dc', '#4a64a4', '#384e86', '#28385e', '#0e162c')
BASKET = ('#ffffff', '#eceef4', '#c4c8d6', '#8e94a8', '#3c4052')

MAT = {
    'brasB': ton(*SWEAT_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'jambeB': ton(*JEAN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*BASKET, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*JEAN, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*BASKET, seuils=(.3, .62, .88), groupe='piedA'),
    'semelle': ton('#e05a8a', '#b02a5a', '#8a1e46', '#641430', '#2a0614', separe=False),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'capuche': ton(*SWEAT, seuils=(.3, .6, .86), groupe='capuche'),
    'sweat': ton(*SWEAT, seuils=(.26, .6, .88), groupe='sweat'),
    'gilet': ton(*GILET, seuils=(.26, .6, .88), groupe='gilet'),
    'capteur': ton(*CAPTEUR, separe=False),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'cheveux': ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'blanc': ton('#ffffff', '#ffffff', '#e4e6f0', '#c0c4d4', '#6a6e80', separe=False),
    'iris': ton('#c89a6a', '#7a4a22', '#5a3618', '#3e240e', '#1c0e04', separe=False),
    'divin': ton('#ffffff', '#f4ffff', '#c8f6ff', '#8ae6ff', '#2a8aa8', separe=False),
    'trait': ton('#6a4028', '#3a2010', '#3a2010', '#3a2010', '#1a0c04', separe=False),
    'bouche': ton('#a8645a', '#7a3a30', '#5e2a22', '#421c16', '#200a06', separe=False),
    'brasA': ton(*SWEAT, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
    'duo': ton('#8a90a8', '#3a3e50', '#2c2f3e', '#1e202c', '#0c0d14', seuils=(.3, .6, .86), groupe='duo'),
    'ecranA': ton('#ffffff', '#7af4ff', '#2cc4ec', '#1488b0', '#04384a', separe=False),
    'ecranB': ton('#ffffff', '#ff8af4', '#e04ad0', '#a02a96', '#40083c', separe=False),
}

POSES = {'normale': dict(visage='normale'), 'divin': dict(visage='divin')}

BRAS = {'B': [(30.6, 24.4), (33.0, 31.0), (32.6, 37.2)],
        'A': [(19.0, 24.6), (17.6, 31.2), (23.0, 31.8)]}      # l'iPhone Duo tenu devant la poitrine
JAMBE = {'B': [(27.4, 39.6), (27.8, 48.4), (27.6, 56.6)],
         'A': [(21.8, 39.6), (22.2, 48.4), (21.6, 56.8)]}


def basket(D, x, y, m):
    D.poly([(x - 2.4, y - 2.2), (x + 1.8, y - 2.4), (x + 4.6, y - .6), (x + 4.8, y + 1.4), (x - 2.6, y + 1.4)], m)
    D.rect(x - 2.6, y + .7, x + 4.8, y + 1.4, 'semelle')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.8, 3.4), 'brasB')
    D.poly(ellipse_pts(32.6, 37.6, 1.8, 1.8), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.0, 3.6), 'jambeB')
    basket(D, 27.8, 58.4, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.4, 3.8), 'jambeA')
    basket(D, 21.8, 58.6, 'piedA')

    D.calque('Corps', 'Corps')
    D.poly([(15.6, 19.6), (21.0, 18.0), (22.4, 23.0), (17.6, 25.0)], 'capuche')        # la capuche dans le dos
    D.poly(ellipse_pts(25.2, 22.0, 2.4, 1.8), 'cou')
    D.poly([(17.6, 23.0), (31.8, 22.8), (32.4, 30.0), (31.0, 40.6), (19.0, 40.8), (17.4, 30.0)], 'sweat')
    D.poly([(18.0, 23.6), (23.4, 23.4), (23.8, 38.0), (18.8, 38.2), (17.8, 30.0)], 'gilet')
    D.poly([(27.6, 23.4), (31.6, 23.4), (32.2, 30.0), (31.0, 38.0), (27.2, 38.2)], 'gilet')
    for (x, y) in ((20.6, 26.8), (29.6, 26.6), (21.0, 34.6), (29.2, 34.4)):
        D.poly(ellipse_pts(x, y, .9, .9), 'capteur')
    D.trait([(24.6, 23.6), (24.8, 27.6)], .5, 'capteur:deep')                          # les cordons
    D.trait([(26.2, 23.6), (26.0, 27.4)], .5, 'capteur:deep')

    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.6, 15.0, 6.0, 6.4), 'visage')
    # la mèche balayée vers l'avant
    D.poly([(19.2, 17.0), (17.0, 13.6), (17.6, 9.6), (20.2, 6.6), (24.6, 5.0), (29.0, 5.6), (32.4, 8.0),
            (34.6, 11.6), (31.6, 10.8), (32.2, 13.4), (29.0, 11.4), (27.6, 12.4), (26.4, 10.6), (23.4, 12.4),
            (22.2, 14.0), (21.2, 17.2)], 'cheveux')
    D.poly(ellipse_pts(20.6, 15.8, 1.4, 1.9), 'visage:shade')
    D.trait([(21.0, 8.4), (26.4, 6.6)], .7, 'cheveux:hi')
    cles = {'W': 'blanc', 'i': 'iris', 'k': 'trait', 's': 'visage:shade', 'b': 'bouche', 'D': 'divin'}
    D.motif(64, 33, 17, ["kkk  kk"], cles)
    if P['visage'] == 'divin':
        D.motif(64, 33, 18, ["kkkk kkk", "DDDD DDD", "DDDD DDD", " DD   D"], cles)
        D.motif(64, 36, 26, ["bb"], cles)
    else:
        D.motif(64, 33, 18, ["kkkk kkk", "WWii Wii", "Wiik Wik", " WW   W"], cles)
        D.motif(64, 36, 26, ["bbb"], cles)
    D.motif(64, 40, 23, ["s"], cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.0, 3.6), 'brasA')
    # l'iPhone Duo : deux téléphones dos à dos, les deux écrans qui brillent
    D.poly([(22.8, 26.4), (25.6, 26.2), (25.8, 34.0), (23.0, 34.2)], 'duo')
    D.rect(22.6, 27.0, 23.3, 33.6, 'ecranB')
    D.rect(25.1, 26.8, 25.9, 33.4, 'ecranA')
    D.poly(ellipse_pts(23.2, 32.0, 1.9, 1.8), 'mainA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'mata:64x80:normale'
NOM_JS = 'MATA_HD'
SORTIE = 'mata-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}
ECHELLE = .92

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'divin': 'divin'})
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
# le téléphone suit l'avant-bras
avant_p = lambda x, y: x >= 29 or B.plus_pres((CO_P, MA_P), (EP_P, CO_P))(x, y)
GENOU = 65

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 53.0),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (33.6, 29.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 53.0))
# sa traînée : le cyan de l'écran
FANTOME = {'couleur': '#7af4ff', 'force': .7, 'opacite': .36}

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
TEL = bras('p', RP[0], RP[1])
TAPE = bras('p', RP[0], RP[1] - 8)
REPOS = (bras('l', RL[0], RL[1]), TEL)

# L'attente : il tape sur ses téléphones, tête penchée, relève les yeux.
ATTENTE = [
    (0, P({'tete': 8}, *REPOS, decal={'tete': (0, 1)})),
    (.1, P({'tete': 8}, bras('l', RL[0], RL[1]), TAPE, decal={'tete': (0, 1)})),
    (.2, P({'tete': 8}, *REPOS, decal={'tete': (0, 1)})),
    (.3, P({'tete': 8}, bras('l', RL[0], RL[1]), TAPE, decal={'tete': (0, 1)})),
    (.4, P({'tete': 8}, *REPOS, decal={'tete': (0, 1)})),
    (.6, P({'tete': -2}, *REPOS)),
    (.8, P({'tete': -2}, *REPOS)),
    (.9, P({'tete': 8}, *REPOS, decal={'tete': (0, 1)})),
]

# Le lancer : il lève les téléphones au ciel.
LANCER = [
    (0, P({'torse': 4, 'tete': 6, 'cuisse_p': -6, 'cuisse_l': 6}, bras('l', 100, 60, 4), bras('p', 100, 30, 4), y=1)),
    (.3, P({'torse': -10, 'tete': -14, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
           bras('l', 20, -10, -10), bras('p', -62, -76, -10), rot=-3, y=-2)),
    (.65, P({'torse': -10, 'tete': -14, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
            bras('l', 16, -14, -10), bras('p', -66, -80, -10), rot=-3, y=-2)),
    (1, P({'tete': 8}, *REPOS)),
]

# La charge : l'iPhone Duo brandi, l'autre main ouverte.
CHARGE = [
    (0, P({'tete': 8}, *REPOS)),
    (1, P({'torse': -6, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', 30, -30, -6), bras('p', -30, -60, -6), rot=-2)),
]

# Le dash : le téléphone tendu devant, comme un GPS.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 6), TEL, y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 12, 'tete': 2, 'cuisse_p': -40, 'tibia_p': 46, 'cuisse_l': 32, 'tibia_l': 28},
            bras('l', 160, 150, 18), bras('p', 0, -6, 18), rot=14, x=4, y=-2)),
    (.6, P({'torse': 10, 'tete': 2, 'cuisse_p': -34, 'tibia_p': 40, 'cuisse_l': 28, 'tibia_l': 24},
           bras('l', 158, 150, 16), bras('p', 2, -4, 16), rot=12, x=5, y=-1)),
    (1, P({'tete': 6}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.85, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=2,
                          bras_course=lambda s, corps: (bras('p', RP[0] + 6 * s, RP[1], corps),
                                                        bras('l', RL[0] - 36 * s, RL[1] - 40 * s, corps)))
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'divin')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'divin')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
