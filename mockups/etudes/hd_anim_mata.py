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
SWEAT = ('#8a8cae', '#3a3c56', '#2a2c42', '#1c1d2e', '#0a0a12')
SWEAT_LOIN = ('#7c7ea0', '#33354e', '#26283c', '#1a1b2a', '#08080e')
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

# Les proportions (refonte du 17/12) : tête plus grosse, épaules larges,
# membres épais. UN téléphone dans chaque main : le cyan dans la proche,
# devant la poitrine, le magenta dans la lointaine, levé à côté de lui.
BRAS = {'B': [(33.0, 24.8), (36.0, 32.0), (38.6, 29.2)],
        'A': [(17.4, 25.0), (16.2, 32.0), (23.2, 32.4)]}
JAMBE = {'B': [(28.8, 40.4), (29.6, 48.6), (30.0, 56.2)],
         'A': [(21.4, 40.6), (20.8, 48.8), (20.2, 56.4)]}


def basket(D, x, y, m):
    D.poly([(x - 3.0, y - 2.6), (x + 1.6, y - 2.8), (x + 3.8, y - 1.6), (x + 5.8, y - .6), (x + 6.0, y + 1.6),
            (x - 3.2, y + 1.6)], m)
    D.rect(x - 3.2, y + .8, x + 6.0, y + 1.6, 'semelle')
    D.trait([(x - .4, y - 2.2), (x + 2.6, y - 1.0)], .5, m + ':shade')
    D.rect(x - 2.4, y - 1.4, x - .6, y - .4, 'semelle')                                  # la virgule rose


def telephone(D, x0, y0, ecran):
    D.poly([(x0, y0), (x0 + 3.2, y0 - .2), (x0 + 3.4, y0 + 7.0), (x0 + .2, y0 + 7.2)], 'duo')
    D.rect(x0 + .5, y0 + .6, x0 + 2.8, y0 + 6.4, ecran)
    D.rect(x0 + .6, y0 + .7, x0 + 1.3, y0 + 1.4, ecran + ':hi')                        # le reflet
    D.rect(x0 + .9, y0 + 2.6, x0 + 2.4, y0 + 3.0, ecran + ':deep')                     # une notif


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.6, 4.0), 'brasB')
    telephone(D, 37.4, 23.4, 'ecranB')                                                  # le téléphone magenta
    D.poly(ellipse_pts(38.6, 29.6, 2.2, 2.0), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.4, 4.6), 'jambeB')
    basket(D, 30.2, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.8, 5.0), 'jambeA')
    D.trait([(20.0, 43.0), (20.6, 47.6)], .45, 'jambeA:hi')                             # l'usure du jean
    D.trait([(20.4, 50.2), (19.8, 54.0)], .45, 'jambeA:shade')
    D.rect(18.0, 54.6, 23.0, 55.6, 'jambeA:deep')                                       # le revers
    basket(D, 20.2, 58.0, 'piedA')

    D.calque('Corps', 'Corps')
    D.poly([(14.6, 20.4), (19.4, 17.0), (23.4, 19.6), (22.8, 24.2), (16.6, 26.0)], 'capuche')  # la capuche
    D.trait([(16.0, 21.4), (20.4, 18.6)], .5, 'capuche:hi')
    D.rect(23.8, 19.0, 28.6, 23.4, 'cou')
    D.poly([(17.0, 22.6), (33.6, 22.4), (35.8, 24.8), (35.0, 31.0), (33.6, 41.2), (18.0, 41.4), (16.4, 31.0),
            (15.0, 25.0)], 'sweat')
    D.rect(18.0, 39.2, 33.6, 41.4, 'sweat:deep')                                        # le bas côtelé
    D.poly([(16.4, 23.2), (23.4, 23.0), (24.0, 38.4), (17.8, 38.6), (16.2, 31.0)], 'gilet')
    D.poly([(28.8, 23.0), (34.4, 23.4), (34.6, 31.0), (33.4, 38.4), (28.4, 38.6)], 'gilet')
    D.trait([(23.2, 23.4), (23.6, 38.0)], .5, 'gilet:hi')
    D.trait([(29.0, 23.4), (28.6, 38.0)], .5, 'gilet:hi')
    for (x, y) in ((20.0, 27.2), (31.4, 27.0), (20.4, 34.4), (31.0, 34.2)):
        D.poly(ellipse_pts(x, y, 1.4, 1.4), 'capteur:deep')
        D.poly(ellipse_pts(x, y, .9, .9), 'capteur')
        D.rect(x - .5, y - .5, x, y, 'capteur:hi')
    D.trait([(25.0, 23.6), (25.2, 28.4)], .5, 'gilet:hi')                               # les cordons
    D.trait([(27.2, 23.6), (27.0, 28.0)], .5, 'gilet:hi')

    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.4, 13.4, 7.4, 7.6), 'visage')
    D.poly(ellipse_pts(27.8, 17.4, 5.6, 4.6), 'visage')                               # la mâchoire, le menton
    # la mèche balayée vers l'avant, en dégradé, la nuque courte
    D.poly([(20.8, 17.6), (18.4, 14.6), (18.6, 9.6), (21.4, 6.0), (25.6, 4.0), (30.4, 4.4), (34.2, 6.8),
            (36.4, 10.8), (34.6, 10.2), (35.4, 13.0), (32.2, 10.8), (30.6, 12.6), (29.6, 10.4), (26.6, 12.2),
            (25.0, 10.6), (23.0, 13.4), (22.4, 17.4)], 'cheveux')
    D.trait([(20.4, 9.4), (25.8, 5.6)], .8, 'cheveux:hi')
    D.trait([(27.0, 5.4), (32.8, 7.4)], .6, 'cheveux:hi')
    D.trait([(29.0, 7.8), (34.6, 10.6)], .45, 'cheveux:deep')
    D.poly(ellipse_pts(21.6, 15.4, 1.6, 2.2), 'visage:shade')
    D.rect(21.2, 15.0, 21.8, 16.2, 'visage:deep')
    cles = {'W': 'blanc', 'i': 'iris', 'k': 'trait', 's': 'visage:shade', 'b': 'bouche', 'D': 'divin',
            'p': 'visage:deep'}
    # l'air SUFFISANT : un sourcil haussé, les paupières mi-closes, le sourire en coin
    D.motif(64, 35, 15, ["        kk", "kkkk   k  k"], cles)
    if P['visage'] == 'divin':
        D.motif(64, 35, 18, ["kkkk  kkkk", "DDDD  DDDD", "DDDD  DDDD", " DD    DD"], cles)
        D.motif(64, 39, 25, ["     b", " bbbb", "  bb"], cles)
    else:
        D.motif(64, 35, 18, ["kkkk  kkkk", "pWii  Wiip", " Wii   ii"], cles)
        D.motif(64, 39, 26, ["     b", " bbbb"], cles)
    D.motif(64, 44, 22, [" s", "ss"], cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.0, 4.4), 'brasA')
    D.trait([(16.8, 27.0), (16.0, 30.6)], .45, 'brasA:hi')
    telephone(D, 22.2, 26.0, 'ecranA')                                                  # le téléphone cyan
    D.poly(ellipse_pts(23.4, 32.6, 2.3, 2.1), 'mainA')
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
avant_l = lambda x, y: x >= 49.5 or B.plus_pres((CO_L, MA_L), (EP_L, CO_L))(x, y)
# le téléphone suit l'avant-bras
avant_p = lambda x, y: x >= 29.5 or B.plus_pres((CO_P, MA_P), (EP_P, CO_P))(x, y)
GENOU = 65

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 40.6)), 'Corps',           lambda x, y: True),
    ('tete',          'torse',        U((26.2, 21.6)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 40.6)))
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
TEL2 = bras('l', RL[0], RL[1])
SCROLL = bras('l', RL[0] - 4, RL[1] + 10)
REPOS = (TEL2, TEL)
# déhanché, une épaule plus basse : il ne lève même pas les yeux de ses écrans
CAMPE = {'cuisse_p': 4, 'tibia_p': -2, 'cuisse_l': -6, 'tibia_l': 5, 'torse': 3, 'tete': 8}


def _c(**k):
    d = dict(CAMPE); d.update(k); return d


# L'attente : il tape sur un téléphone, fait défiler l'autre, puis relève la
# tête, l'air suffisant, avant d'y replonger.
ATTENTE = [
    (0, P(_c(), *REPOS, decal={'tete': (0, 1)})),
    (.1, P(_c(), SCROLL, TAPE, decal={'tete': (0, 1)})),
    (.2, P(_c(), TEL2, TEL, decal={'tete': (0, 1)})),
    (.3, P(_c(), SCROLL, TAPE, decal={'tete': (0, 1)})),
    (.4, P(_c(), *REPOS, decal={'tete': (0, 1)})),
    (.55, P(_c(tete=-6, torse=1), *REPOS)),
    (.8, P(_c(tete=-6, torse=1), *REPOS)),
    (.92, P(_c(), *REPOS, decal={'tete': (0, 1)})),
]

# Le lancer : il lève les DEUX téléphones au ciel, les yeux illuminés.
LANCER = [
    (0, P({'torse': 6, 'tete': 8, 'cuisse_p': -6, 'cuisse_l': 6}, bras('l', 100, 20, 4), bras('p', 100, 30, 4), y=1)),
    (.3, P({'torse': -14, 'tete': -18, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
           bras('l', -44, -66, -14), bras('p', 30, -20, -14), rot=-3, y=-2)),
    (.65, P({'torse': -14, 'tete': -18, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
            bras('l', -48, -70, -14), bras('p', 26, -24, -14), rot=-3, y=-2)),
    (1, P(_c(), *REPOS)),
]

# La charge : les deux écrans brandis vers l'adversaire.
CHARGE = [
    (0, P(_c(), *REPOS)),
    (1, P({'torse': -6, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', 10, -40, -6), bras('p', -30, -60, -6), rot=-2)),
]

# Le dash : les téléphones tendus devant, comme un GPS.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 6), TEL, y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 12, 'tete': 2, 'cuisse_p': -40, 'tibia_p': 46, 'cuisse_l': 32, 'tibia_l': 28},
            bras('l', 160, 150, 18), bras('p', 0, -6, 18), rot=14, x=4, y=-2)),
    (.6, P({'torse': 10, 'tete': 2, 'cuisse_p': -34, 'tibia_p': 40, 'cuisse_l': 28, 'tibia_l': 24},
           bras('l', 158, 150, 16), bras('p', 2, -4, 16), rot=12, x=5, y=-1)),
    (1, P(_c(), *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.85, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=4,
                          bras_course=lambda s, corps: (bras('p', RP[0] + 6 * s, RP[1], corps),
                                                        bras('l', RL[0] - 20 * s, RL[1] - 10 * s, corps)))
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'divin')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'divin')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
