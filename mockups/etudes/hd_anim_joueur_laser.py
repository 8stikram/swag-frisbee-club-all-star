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

PEAU = ('#e4ead8', '#b6bea6', '#94a088', '#6a7660', '#2a3024')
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
    'oeil': ton('#ffffff', '#ff3a2a', '#d01010', '#8a0606', '#3a0202', separe=False),
    'lueur': ton('#ff9a9a', '#ff7a7a', '#ff6a6a', '#e05050', '#6a1010', separe=False),
    'veine': ton('#a08ab8', '#7a6a9a', '#6a5a8a', '#4a3c6a', '#20182e', separe=False),
    'dents': ton('#ffffff', '#e8e4cc', '#c8c2a4', '#a09878', '#4a4430', separe=False),
    'cerne': ton('#b48ac8', '#7a4a8e', '#5e3870', '#42264e', '#1c0a24', separe=False),
    'bouche': ton('#7a6a6a', '#4a3a3a', '#3a2c2c', '#2a1e1e', '#120a0a', separe=False),
    'brasA': ton(*TSHIRT, seuils=(.28, .6, .86), groupe='brasA'),
    'peauA': ton(*PEAU, seuils=(.3, .62, .88), groupe='peauA'),
    'pisto': ton(*PISTO, seuils=(.3, .6, .86), groupe='pisto'),
    'pistoF': ton(*GILET, seuils=(.3, .6, .86), groupe='pistoF'),
}

POSES = {'normale': dict(visage='normale'), 'clignote': dict(visage='clignote')}

# Les proportions (refonte du 17/12) : tête plus grosse, épaules larges et
# tombantes, membres épais ; POSSÉDÉ : les yeux rouges qui brillent, les
# capteurs du gilet qui irradient.
BRAS = {'B': [(33.0, 25.4), (35.4, 32.4), (35.2, 39.0)],
        'A': [(17.4, 25.6), (15.4, 32.6), (16.6, 39.2)]}
JAMBE = {'B': [(28.8, 40.4), (30.2, 48.6), (30.6, 56.2)],
         'A': [(21.4, 40.6), (20.6, 48.8), (19.8, 56.4)]}


def basket(D, x, y, m):
    D.poly([(x - 3.0, y - 2.6), (x + 1.6, y - 2.8), (x + 3.8, y - 1.6), (x + 5.8, y - .6), (x + 6.0, y + 1.6),
            (x - 3.2, y + 1.6)], m)
    D.rect(x - 3.2, y + .8, x + 6.0, y + 1.6, m + ':deep')
    D.trait([(x - .4, y - 2.2), (x + 2.6, y - 1.0)], .5, m + ':shade')
    D.trait([(x + 1.0, y - 2.6), (x + 2.0, y - .4)], .4, 'cerne')                         # le lacet défait


def capteur(D, x, y, r=1.4):
    """Un capteur qui irradie : le halo, la lentille, le point blanc."""
    D.poly(ellipse_pts(x, y, r + .9, r + .9), 'lueur')
    D.poly(ellipse_pts(x, y, r, r), 'capteur:deep')
    D.poly(ellipse_pts(x, y, r - .5, r - .5), 'capteur')
    D.rect(x - .5, y - .5, x, y, 'capteur:hi')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'][:2], (4.6,), 'brasB')
    membre(D, BRAS['B'][1:], (3.6,), 'peauB')
    D.poly(ellipse_pts(35.2, 39.4, 2.2, 2.2), 'peauB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.4, 4.6), 'jambeB')
    basket(D, 30.6, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.8, 5.0), 'jambeA')
    D.poly([(18.2, 47.0), (21.6, 46.4), (22.2, 49.0), (19.4, 50.4)], 'jambeA:hi')     # le genou râpé
    D.trait([(19.0, 51.4), (19.6, 54.6)], .45, 'jambeA:shade')
    basket(D, 19.8, 58.0, 'piedA')

    D.calque('Corps', 'Corps')
    D.rect(23.8, 19.0, 28.6, 23.6, 'cou')
    D.trait([(25.0, 20.0), (26.4, 23.0)], .4, 'veine')                                   # les veines
    D.poly([(17.0, 23.2), (33.6, 23.0), (35.8, 25.4), (35.0, 31.0), (33.6, 41.2), (18.0, 41.4), (16.4, 31.0),
            (15.0, 25.6)], 'tshirt')
    D.poly([(16.4, 23.8), (34.4, 23.6), (35.0, 31.0), (34.0, 38.0), (17.6, 38.2), (16.2, 31.0)], 'gilet')
    D.poly([(22.4, 23.4), (29.4, 23.4), (27.0, 28.0), (24.8, 28.0)], 'tshirt')          # l'encolure
    D.trait([(17.0, 31.6), (34.6, 31.4)], .7, 'gilet:hi')                               # la sangle
    D.trait([(17.4, 36.6), (33.8, 36.4)], .5, 'gilet:hi')
    D.trait([(20.0, 38.2), (21.0, 41.0)], .45, 'tshirt:shade')                          # le t-shirt froissé
    D.trait([(30.0, 38.4), (29.2, 41.0)], .45, 'tshirt:shade')
    for (x, y) in ((20.2, 27.4), (31.0, 27.2)):
        capteur(D, x, y)
    capteur(D, 25.8, 33.8, 1.7)                                                          # le gros capteur du cœur

    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.4, 13.8, 7.4, 7.6), 'visage')
    D.poly(ellipse_pts(27.8, 17.8, 5.6, 4.6), 'visage')
    # les cheveux en bataille, ternes
    D.poly([(20.6, 17.6), (18.0, 13.6), (15.6, 12.4), (18.2, 10.4), (16.4, 6.6), (20.6, 7.0), (21.0, 3.4),
            (24.8, 5.6), (26.8, 2.0), (28.8, 5.2), (32.6, 3.6), (32.2, 7.0), (35.4, 8.2), (32.6, 9.6),
            (28.0, 9.0), (24.4, 10.4), (22.4, 13.6), (22.0, 17.6)], 'cheveux')
    D.trait([(19.4, 8.0), (23.0, 6.2)], .6, 'cheveux:hi')
    D.trait([(27.0, 3.6), (28.2, 6.4)], .5, 'cheveux:hi')
    D.poly([(18.6, 9.8), (34.4, 9.2), (34.6, 11.4), (18.8, 12.0)], 'bandeau')          # le bandeau
    D.rect(19.0, 9.9, 34.2, 10.3, 'bandeau:hi')
    if P['visage'] == 'clignote':
        D.poly(ellipse_pts(31.8, 10.6, 1.4, 1.2), 'eteint')
    else:
        capteur(D, 31.8, 10.6, 1.3)
    D.poly(ellipse_pts(21.6, 15.8, 1.6, 2.2), 'visage:shade')
    D.trait([(30.6, 18.4), (31.6, 21.2)], .4, 'veine')
    cles = {'W': 'blanc', 'c': 'cerne', 's': 'visage:shade', 'b': 'bouche', 'R': 'oeil', 'r': 'oeil:deep',
            'H': 'oeil:hi', 'v': 'veine', 'd': 'dents'}
    # les sourcils absents, les cernes violettes, les YEUX ROUGES qui brillent
    D.motif(64, 35, 17, ["cccc  cccc", "cRHRr cRHR", "crRRr crRR", " ccc   cc"], cles)
    D.motif(64, 38, 25, ["bbbbb", "bdbdb", " bbb"], cles)                                 # la bouche béante
    D.motif(64, 44, 22, [" s", "ss"], cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'][:2], (5.0,), 'brasA')
    membre(D, BRAS['A'][1:], (3.8,), 'peauA')
    D.trait([(15.6, 34.0), (16.2, 37.6)], .4, 'veine')
    # le pistolet laser, tenu mollement, canon vers le bas-avant, l'émetteur allumé
    D.poly([(15.4, 38.2), (20.6, 40.6), (23.8, 45.6), (21.6, 46.8), (18.6, 42.6), (15.0, 41.4)], 'pisto')
    D.trait([(16.4, 38.8), (20.6, 41.0)], .5, 'pisto:hi')
    D.poly([(21.8, 44.4), (24.4, 45.0), (24.6, 46.8), (22.0, 47.0)], 'pistoF')
    D.poly(ellipse_pts(24.0, 47.2, 1.4, 1.2), 'lueur')
    D.poly(ellipse_pts(24.0, 47.0, .9, .8), 'capteur')
    D.poly(ellipse_pts(16.6, 39.6, 2.2, 2.2), 'peauA')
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
avant_p = lambda x, y: y >= 50 or B.plus_pres((CO_P, MA_P), (EP_P, CO_P))(x, y)
GENOU = 65

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 40.6)), 'Corps',           lambda x, y: True),
    ('tete',          'torse',        U((26.2, 22.0)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 40.6)))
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
# voûté, une jambe traînante, la tête qui roule et se redresse d'un coup sec
ATTENTE = [
    (0, P({'torse': 8, 'tete': 18, 'cuisse_p': 6, 'tibia_p': 4}, *PEND, rot=-2, decal={'tete': (1, 1)})),
    (.25, P({'torse': 10, 'tete': 8, 'cuisse_l': 8, 'tibia_l': 4}, *PEND, rot=1, x=1, decal={'tete': (1, 2)})),
    (.5, P({'torse': 6, 'tete': -14, 'cuisse_p': 4}, bras('l', RL[0] - 6, RL[1] - 10), bras('p', RP[0] + 2, RP[1] - 6),
           rot=3)),
    (.56, P({'torse': 6, 'tete': -8, 'cuisse_p': 4}, *PEND, rot=3)),
    (.75, P({'torse': 10, 'tete': 8, 'cuisse_p': -6}, *PEND, rot=1, x=-1, decal={'tete': (1, 2)})),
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
