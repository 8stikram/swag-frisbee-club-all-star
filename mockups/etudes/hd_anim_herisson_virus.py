# -*- coding: utf-8 -*-
# HÉRISSON-VIRUS HD (17/12/2026) — chapitre 6, « Laser Game ». Ennemi : un
# hérisson bleu de jeu vidéo POSSÉDÉ par un virus informatique (parodie,
# aucun logo). Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py, qui sort js/render/hd/donnees/herisson_virus.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - la grosse tête bleue aux piquants rejetés en arrière, l'oreille, le
#     museau beige, le nez noir ;
#   - les YEUX ROUGES du virus, sur fond noir, et un sourire en dents de scie ;
#   - le petit corps bleu, le ventre beige, les bras fins aux gants blancs ;
#   - les grosses baskets rouges à bande blanche ;
#   - des GLITCHS MAGENTA et cyan qui le zèbrent (bandes décalées).
# Deux visages : « normale » et « boule » (la tête devient une boule de
# piquants, pour la roulade).
# Ses gestes :
#   - à l'attente il BUGUE : des à-coups, la tête qui saute de côté, le pied
#     qui tape d'impatience ;
#   - le lancer : un revers sec, le bras qui fouette ;
#   - la charge : il se ramasse, prêt à bondir ;
#   - le dash : il FONCE EN BOULE, la boule de piquants qui tourne.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

BLEU = ('#8ac0ff', '#2a62e0', '#1c48b4', '#123284', '#04103a')
BLEU_LOIN = ('#7ab0f0', '#2456cc', '#183ea0', '#0e2a74', '#040e34')
BEIGE = ('#fff2dc', '#f6cfa0', '#dcaa78', '#ae7c52', '#4a2c16')
ROUGE = ('#ff9a8a', '#e8261e', '#b81414', '#800c0c', '#300404')
GANT = ('#ffffff', '#f4f6fc', '#d2d6e4', '#a2a8bc', '#4a4e62')

MAT = {
    'brasB': ton(*BLEU_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*GANT, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*BLEU_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'chausB': ton(*ROUGE, seuils=(.3, .62, .88), groupe='chausB'),
    'jambeA': ton(*BLEU, seuils=(.28, .58, .86), groupe='jambeA'),
    'chausA': ton(*ROUGE, seuils=(.3, .62, .88), groupe='chausA'),
    'bande': ton(*GANT, separe=False),
    'semelle': ton('#c8ccd8', '#8a8ea0', '#6a6e80', '#4a4e60', '#1a1c26', separe=False),
    'corps': ton(*BLEU, seuils=(.24, .58, .86), groupe='corps'),
    'ventre': ton(*BEIGE, seuils=(.3, .62, .88), groupe='ventre'),
    'piquant': ton(*BLEU, seuils=(.26, .56, .84), groupe='piquant'),
    'tete': ton(*BLEU, seuils=(.22, .56, .86), groupe='tete'),
    'museau': ton(*BEIGE, seuils=(.28, .6, .88), groupe='museau'),
    'oreille': ton(*BEIGE, separe=False),
    'nez': ton('#5a5a6a', '#16161e', '#16161e', '#16161e', '#08080c', separe=False),
    'noir': ton('#3a2a3a', '#120812', '#120812', '#120812', '#060206', separe=False),
    'rouge': ton('#ffffff', '#ff3a3a', '#d01010', '#8a0606', '#300202', separe=False),
    'dent': ton('#ffffff', '#ffffff', '#e8e8f0', '#c4c4d0', '#6a6a78', separe=False),
    'glitch': ton('#ffd0f8', '#ff2ad4', '#d010b0', '#900a7a', '#3a0230', separe=False),
    'glitchC': ton('#d0ffff', '#2af4ff', '#10c4d8', '#0a8a98', '#023a40', separe=False),
    'brasA': ton(*BLEU, seuils=(.28, .58, .86), groupe='brasA'),
    'gantA': ton(*GANT, seuils=(.3, .62, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'boule': dict(visage='boule')}

BRAS = {'B': [(29.0, 29.6), (31.6, 34.0), (33.0, 38.2)],
        'A': [(21.4, 29.8), (19.6, 34.4), (21.6, 38.6)]}
JAMBE = {'B': [(26.6, 39.4), (27.0, 45.8), (27.2, 52.4)],
         'A': [(22.2, 39.4), (22.4, 45.8), (22.0, 52.6)]}
TETE = (25.6, 18.0)


def basket(D, x, y, m):
    D.poly([(x - 2.4, y), (x + 2.4, y - .6), (x + 5.8, y + 2.2), (x + 6.4, y + 5.0), (x - 2.8, y + 5.0),
            (x - 3.2, y + 2.4)], m)
    D.trait([(x - .6, y + .4), (x + 1.4, y + 4.0)], 1.0, 'bande')
    D.rect(x - 3.0, y + 4.4, x + 6.4, y + 5.2, 'semelle')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (1.8, 1.6), 'brasB')
    D.poly(ellipse_pts(33.0, 38.8, 1.9, 1.8), 'gantB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (2.0, 1.8), 'jambeB')
    basket(D, 27.4, 54.6, 'chausB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (2.2, 2.0), 'jambeA')
    basket(D, 22.0, 54.8, 'chausA')

    D.calque('Corps', 'Corps')
    D.poly([(20.0, 30.0), (12.6, 34.8), (20.4, 36.0)], 'piquant')                       # le piquant du dos
    D.poly(ellipse_pts(24.8, 33.6, 5.6, 7.2), 'corps')
    D.poly(ellipse_pts(25.6, 27.2, 3.0, 2.4), 'corps')                                 # le cou
    D.poly(ellipse_pts(26.8, 35.2, 3.2, 4.4), 'ventre')
    D.rect(19.6, 32.6, 25.0, 33.4, 'glitch')                                            # le glitch
    D.rect(26.0, 37.0, 30.6, 37.6, 'glitchC')

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (2.0, 1.8), 'brasA')
    D.poly(ellipse_pts(21.8, 39.2, 2.1, 2.0), 'gantA')

    D.calque('Tête', 'Tête')
    x, y = TETE
    if P['visage'] == 'boule':
        # la boule de piquants : le disque bleu, les piquants en spirale, le glitch
        for k in range(10):
            a = math.radians(36 * k)
            D.poly([(x + 9.0 * math.cos(a - .3), y + 9.0 * math.sin(a - .3)),
                    (x + 12.4 * math.cos(a + .1), y + 12.4 * math.sin(a + .1)),
                    (x + 9.0 * math.cos(a + .35), y + 9.0 * math.sin(a + .35))], 'piquant')
        D.poly(ellipse_pts(x, y, 10.0, 10.0), 'tete')
        for k in range(5):
            a = math.radians(72 * k)
            D.trait([(x + 2.0 * math.cos(a), y + 2.0 * math.sin(a)),
                     (x + 8.6 * math.cos(a + .7), y + 8.6 * math.sin(a + .7))], .8, 'tete:deep')
        D.rect(x - 8.0, y - 2.4, x + 2.0, y - 1.6, 'glitch')
        D.rect(x - 1.0, y + 3.0, x + 7.4, y + 3.8, 'glitchC')
        D.poly(ellipse_pts(x + 4.0, y - 4.0, 1.0, .8), 'rouge')
        return D
    # les piquants rejetés en arrière
    D.poly([(21.0, 11.0), (8.4, 7.0), (18.4, 16.0)], 'piquant')
    D.poly([(18.6, 14.6), (5.6, 17.4), (18.6, 21.0)], 'piquant')
    D.poly([(19.4, 20.0), (8.6, 27.4), (22.0, 24.0)], 'piquant')
    D.poly([(24.6, 10.0), (19.0, 3.2), (29.0, 9.8)], 'piquant')
    D.poly(ellipse_pts(x, y, 8.2, 7.8), 'tete')
    D.poly([(26.0, 11.0), (27.6, 5.0), (31.0, 11.6)], 'tete')                           # l'oreille
    D.poly([(27.2, 10.4), (28.0, 7.0), (29.8, 10.8)], 'oreille')
    D.poly(ellipse_pts(31.0, 22.0, 4.6, 3.4), 'museau')
    D.poly(ellipse_pts(35.8, 20.4, 1.2, 1.0), 'nez')
    cles = {'K': 'noir', 'R': 'rouge', 'W': 'dent', 'g': 'glitch', 'n': 'noir'}
    # les yeux rouges sur fond noir, froncés
    D.motif(64, 32, 18, ["KK     KK", "KKRRKKKRR", "KKRRK KRR", " KKK   KK"], cles)
    D.motif(64, 38, 31, ["nWnWnWn", " nnnnn"], cles)                                   # le sourire en scie
    D.rect(17.6, 15.0, 24.4, 15.8, 'glitch')                                            # les glitchs
    D.rect(23.0, 22.0, 27.2, 22.6, 'glitchC')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Bras proche', 'Tête']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'herisson_virus:64x80:normale'
NOM_JS = 'HERISSON_VIRUS_HD'
SORTIE = 'herisson_virus-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'boule': 'boule'})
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
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 61

# la tête tourne autour de son centre : la boule de la roulade tourne sur elle-même
PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 52.0),  'Corps',           lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('tete',          'torse',        U(TETE),       'Tete',            lambda x, y: True),
]
RACINE = ('bassin', (32.0, 52.0))
# sa traînée : le magenta du virus
FANTOME = {'couleur': '#ff2ad4', 'force': .75, 'opacite': .4}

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
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
POINGS = (bras('l', 120, 60), bras('p', 110, 50))

# L'attente : il bugue (à-coups, la tête qui saute), le pied qui tape.
ATTENTE = [
    (0, P({}, *POINGS)),
    (.2, P({'cuisse_p': -10, 'tibia_p': 16}, *POINGS)),
    (.3, P({}, *POINGS)),
    (.45, P({'cuisse_p': -10, 'tibia_p': 16}, *POINGS)),
    (.55, P({'tete': 14}, *POINGS, decal={'tete': (-2, 0)}, x=1)),
    (.6, P({'tete': -10}, *POINGS, decal={'tete': (2, -1)}, x=-1)),
    (.65, P({}, *POINGS)),
    (.85, P({'cuisse_p': -10, 'tibia_p': 16}, *POINGS)),
]

# Le lancer : un revers sec, le bras qui fouette.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': -16, 'tibia_p': 20, 'cuisse_l': 10},
          bras('l', 190, 150, -8), bras('p', 120, 80, -8), rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 6, 'cuisse_p': -6, 'cuisse_l': 30, 'tibia_l': 20},
           bras('l', 0, -6, 14), bras('p', 150, 120, 14), rot=8, x=4)),
    (.65, P({'torse': 10, 'tete': 6, 'cuisse_p': -6, 'cuisse_l': 26, 'tibia_l': 18},
            bras('l', 4, 0, 12), bras('p', 150, 120, 12), rot=6, x=4)),
    (1, P({}, *POINGS)),
]

# La charge : il se ramasse, prêt à bondir.
CHARGE = [
    (0, P({}, *POINGS)),
    (1, P({'torse': 16, 'tete': -10, 'cuisse_p': -40, 'tibia_p': 60, 'cuisse_l': -30, 'tibia_l': 56},
          bras('l', 160, 130, 16), bras('p', 150, 120, 16), y=5, x=-1, sx=1.04, sy=.95)),
]

# Le dash : en boule. La tête devient la boule de piquants, tombe sur le
# corps ramassé et tourne sur elle-même en filant.
TASSE = {'torse': 20, 'cuisse_p': -130, 'tibia_p': 160, 'cuisse_l': -126, 'tibia_l': 160}
BRAS_RENTRES = (bras('l', 60, -40, 20), bras('p', 60, -40, 20))


def roule(k):
    return P(dict(TASSE, tete=360 * k), *BRAS_RENTRES, decal={'tete': (-1, 24)}, x=4 + 8 * k, y=10)


DASH = [(0, P({'torse': 16, 'tete': -10, 'cuisse_p': -40, 'tibia_p': 60, 'cuisse_l': -30, 'tibia_l': 56},
              bras('l', 160, 130, 16), bras('p', 150, 120, 16), y=5, sx=1.04, sy=.95))] + \
       [(.12 + .76 * i / 4, roule(i / 4)) for i in range(5)] + \
       [(1, P({'tete': 356}, *POINGS, rot=4, x=4))]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1.2, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=12, tete_course=-4,
                          bras_course=lambda s, corps: (bras('p', 150, 170, corps), bras('l', 160, 180, corps)))
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['dash']['images'] = [0, .15, .3, .45, .6, .75, .95]
ANIMS['dash']['tete'] = [(.1, 'boule'), (.9, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('charge', 'toutes')]
