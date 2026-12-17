# -*- coding: utf-8 -*-
# JOUEUR DE LASER GAME POSSÉDÉ HD (17/12/2026) — chapitre 6, « Laser
# Game ». Ennemi de base : un client du laser game avalé par le jeu. Dessin
# ET fiche d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/joueur_laser.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - le teint gris, les cheveux en bataille, les YEUX VIDES (blancs, sans
#     pupille, cernés de violet) ;
#   - le bandeau à capteur sur le front, le GILET noir à capteurs ROUGES
#     par-dessus le t-shirt ;
#   - le PISTOLET LASER en plastique tenu mollement, l'émetteur rouge ;
#   - le jean, les baskets.
# Deux visages : « normale » et « clignote » (les capteurs du bandeau
# éteints) : en alternant, ses capteurs CLIGNOTENT.
# Ses gestes :
#   - à l'attente il TITUBE comme un zombie, la tête qui roule, le pistolet
#     qui pend, les capteurs qui clignotent ;
#   - le lancer : il VISE raide, bras tendu, et tire deux coups ;
#   - la charge : le pistolet levé contre la joue, façon affiche de film ;
#   - le dash : une ruée raide, le bras tendu devant.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

PEAU = ('#eef0e4', '#c4c8b6', '#a2a690', '#767a66', '#30322a')
CHEVEUX = ('#c8a870', '#8a6a3a', '#6e5028', '#4c3618', '#1e1408')
TSHIRT = ('#d0d4e0', '#8a90a4', '#6c7286', '#4c5062', '#1c1e28')
TSHIRT_LOIN = ('#c0c4d0', '#7e8498', '#62687a', '#444858', '#181a24')
GILET = ('#6a6e7e', '#26283a', '#1c1e2c', '#141520', '#06060c')
CAPTEUR = ('#ffffff', '#ff5a5a', '#e01e1e', '#901010', '#3a0404')
JEAN = ('#8a98b8', '#3e4a6a', '#2e3854', '#20283c', '#0a0e1a')
BASKET = ('#ffffff', '#dfe2ea', '#b6bac8', '#868a9c', '#383a48')
PISTO = ('#ffe08a', '#f0b020', '#c88a10', '#8e5e08', '#3a2602')

MAT = {
    'brasB': ton(*TSHIRT_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'peauB': ton(*PEAU, seuils=(.3, .62, .88), groupe='peauB'),
    'jambeB': ton(*JEAN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*BASKET, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*JEAN, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*BASKET, seuils=(.3, .62, .88), groupe='piedA'),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'tshirt': ton(*TSHIRT, seuils=(.26, .6, .88), groupe='tshirt'),
    'gilet': ton(*GILET, seuils=(.26, .6, .88), groupe='gilet'),
    'capteur': ton(*CAPTEUR, separe=False),
    'eteint': ton('#8a5a5a', '#5a2a2a', '#4a2020', '#3a1818', '#1a0808', separe=False),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'cheveux': ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'bandeau': ton(*GILET, separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#f0f2f8', '#c8ccd8', '#6a6e80', separe=False),
    'cerne': ton('#b48ac8', '#7a4a8e', '#5e3870', '#42264e', '#1c0a24', separe=False),
    'bouche': ton('#7a6a6a', '#4a3a3a', '#3a2c2c', '#2a1e1e', '#120a0a', separe=False),
    'brasA': ton(*TSHIRT, seuils=(.28, .6, .86), groupe='brasA'),
    'peauA': ton(*PEAU, seuils=(.3, .62, .88), groupe='peauA'),
    'pisto': ton(*PISTO, seuils=(.3, .6, .86), groupe='pisto'),
    'pistoF': ton(*GILET, seuils=(.3, .6, .86), groupe='pistoF'),
}

POSES = {'normale': dict(visage='normale'), 'clignote': dict(visage='clignote')}

BRAS = {'B': [(30.6, 24.4), (33.2, 31.0), (33.0, 37.2)],
        'A': [(19.0, 24.6), (17.2, 31.4), (18.4, 37.8)]}
JAMBE = {'B': [(27.4, 39.6), (27.8, 48.4), (27.6, 56.6)],
         'A': [(21.8, 39.6), (22.2, 48.4), (21.6, 56.8)]}


def basket(D, x, y, m):
    D.poly([(x - 2.4, y - 2.2), (x + 1.8, y - 2.4), (x + 4.6, y - .6), (x + 4.8, y + 1.4), (x - 2.6, y + 1.4)], m)
    D.rect(x - 2.6, y + .7, x + 4.8, y + 1.4, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'][:2], (3.8,), 'brasB')
    membre(D, BRAS['B'][1:], (2.8,), 'peauB')
    D.poly(ellipse_pts(33.0, 37.6, 1.8, 1.8), 'peauB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.0, 3.6), 'jambeB')
    basket(D, 27.8, 58.4, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.4, 3.8), 'jambeA')
    basket(D, 21.8, 58.6, 'piedA')

    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.2, 22.0, 2.4, 1.8), 'cou')
    D.poly([(17.8, 23.0), (31.6, 22.8), (32.2, 30.0), (31.0, 40.4), (19.0, 40.6), (17.6, 30.0)], 'tshirt')
    D.poly([(17.6, 23.6), (32.0, 23.4), (32.6, 30.0), (31.4, 37.4), (18.4, 37.6), (17.4, 30.0)], 'gilet')
    D.poly([(22.4, 23.4), (28.2, 23.4), (26.2, 27.6), (24.4, 27.6)], 'tshirt')          # l'encolure
    for (x, y) in ((20.6, 27.4), (29.8, 27.2), (25.2, 32.6)):
        D.poly(ellipse_pts(x, y, 1.3, 1.3), 'capteur:deep')
        D.poly(ellipse_pts(x, y, .8, .8), 'capteur')
    D.trait([(18.0, 35.0), (32.0, 34.8)], .5, 'gilet:hi')                               # la sangle

    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.6, 15.0, 6.0, 6.4), 'visage')
    D.poly([(19.2, 17.0), (17.2, 12.6), (18.0, 8.4), (20.6, 6.0), (23.0, 4.0), (25.0, 6.2), (27.4, 3.6),
            (29.4, 6.0), (32.6, 5.6), (33.0, 9.0), (31.0, 9.8), (28.0, 9.0), (24.4, 10.4), (22.2, 13.4),
            (21.2, 17.2)], 'cheveux')
    D.poly([(19.0, 10.0), (32.6, 9.4), (32.8, 11.2), (19.2, 11.8)], 'bandeau')          # le bandeau
    D.poly(ellipse_pts(30.6, 10.4, 1.4, 1.2), 'eteint' if P['visage'] == 'clignote' else 'capteur')
    D.poly(ellipse_pts(20.6, 15.8, 1.4, 1.9), 'visage:shade')
    cles = {'W': 'blanc', 'c': 'cerne', 's': 'visage:shade', 'b': 'bouche'}
    D.motif(64, 33, 17, ["cccc ccc", "cWWW cWW", "cWWW cWW", " ccc  cc"], cles)       # les yeux vides
    D.motif(64, 35, 26, ["bbbb", " bb"], cles)                                          # la bouche bée
    D.motif(64, 40, 23, ["s"], cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'][:2], (4.0,), 'brasA')
    membre(D, BRAS['A'][1:], (3.0,), 'peauA')
    # le pistolet laser, tenu mollement, canon vers le bas-avant
    D.poly([(17.0, 37.0), (21.4, 39.6), (24.0, 44.4), (22.0, 45.4), (19.6, 41.6), (16.6, 40.2)], 'pisto')
    D.poly([(22.2, 43.4), (24.4, 44.0), (24.6, 45.6), (22.4, 45.6)], 'pistoF')
    D.poly(ellipse_pts(23.8, 45.6, .9, .8), 'capteur')
    D.poly(ellipse_pts(18.4, 38.2, 2.0, 2.0), 'peauA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'joueur_laser:64x80:normale'
NOM_JS = 'JOUEUR_LASER_HD'
SORTIE = 'joueur_laser-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'clignote': 'clignote'})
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
# le pistolet suit l'avant-bras
avant_p = lambda x, y: y >= 48 or B.plus_pres((CO_P, MA_P), (EP_P, CO_P))(x, y)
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
# sa traînée : le rouge des capteurs
FANTOME = {'couleur': '#ff3a3a', 'force': .7, 'opacite': .36}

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
PEND = (bras('l', RL[0] + 4, RL[1] + 4), bras('p', RP[0] + 6, RP[1] + 6))
VISE = bras('p', 4, 0, 0)

# L'attente : il titube comme un zombie, la tête qui roule.
ATTENTE = [
    (0, P({'torse': 4, 'tete': 16}, *PEND, rot=-2)),
    (.25, P({'torse': 6, 'tete': 6, 'cuisse_l': 6}, *PEND, rot=1, x=1, decal={'tete': (0, 1)})),
    (.5, P({'torse': 4, 'tete': -10}, *PEND, rot=3)),
    (.75, P({'torse': 6, 'tete': 6, 'cuisse_p': -6}, *PEND, rot=1, x=-1, decal={'tete': (0, 1)})),
]

# Le lancer : il vise raide, bras tendu, et tire deux coups.
LANCER = [
    (0, P({'torse': -2, 'tete': -2, 'cuisse_p': -8, 'cuisse_l': 8}, bras('l', 110, 80, -2), VISE)),
    (.2, P({'torse': -6, 'tete': -6, 'cuisse_p': -8, 'cuisse_l': 8}, bras('l', 110, 80, -6), bras('p', -6, -14, -6),
           x=-1)),
    (.4, P({'torse': -2, 'tete': -2, 'cuisse_p': -8, 'cuisse_l': 8}, bras('l', 110, 80, -2), VISE)),
    (.6, P({'torse': -6, 'tete': -6, 'cuisse_p': -8, 'cuisse_l': 8}, bras('l', 110, 80, -6), bras('p', -6, -14, -6),
           x=-1)),
    (1, P({'torse': 4, 'tete': 10}, *PEND)),
]

# La charge : le pistolet contre la joue, canon en l'air.
CHARGE = [
    (0, P({'torse': 4, 'tete': 10}, *PEND)),
    (1, P({'torse': -4, 'tete': 4, 'cuisse_p': -6, 'cuisse_l': 6}, bras('l', 110, 70, -4), bras('p', 60, -100, -4))),
]

# Le dash : une ruée raide, le bras tendu devant.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18}, *PEND, y=2, sx=1.05,
          sy=.94)),
    (.25, P({'torse': 16, 'tete': -10, 'cuisse_p': -40, 'tibia_p': 30, 'cuisse_l': 36, 'tibia_l': 10},
            bras('l', 150, 140, 18), bras('p', 10, 6, 18), rot=14, x=4, y=-2)),
    (.6, P({'torse': 14, 'tete': -10, 'cuisse_p': -34, 'tibia_p': 28, 'cuisse_l': 30, 'tibia_l': 10},
           bras('l', 150, 140, 16), bras('p', 12, 8, 16), rot=12, x=5, y=-1)),
    (1, P({'torse': 4, 'tete': 10}, *PEND, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.8, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=10, tete_course=10,
                          bras_course=lambda s, corps: (bras('p', 20, 10, corps),
                                                        bras('l', RL[0] - 30 * s, RL[1] - 30 * s, corps)))
ANIMS['attente']['duree'] = 2.0
ANIMS['attente']['tete'] = [(0, 'normale'), (.2, 'clignote'), (.3, 'normale'), (.55, 'clignote'), (.65, 'normale')]
ANIMS['lancer']['images'] = [0, .2, .4, .6, .85]
ANIMS['course']['tete'] = [(0, 'normale'), (.5, 'clignote')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous'), ('attente_tenir', 'pas_dessous')]
