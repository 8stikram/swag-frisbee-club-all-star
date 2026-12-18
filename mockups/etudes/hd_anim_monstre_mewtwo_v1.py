# -*- coding: utf-8 -*-
# LE TROISIÈME MONSTRE DE KAIBAGRID (18/12/2026) — chapitre 9. Création
# originale en parodie, fusion de quatre (1,3 fois Léon, télékinésie, ombre) :
#   - MEWTWO : le visage lilas, l'arête du front, les petites cornes, les
#     yeux violets, le tube qui part de la nuque, la grosse queue lilas au
#     bout violet, les mains à trois doigts en boule ;
#   - NARGACUGA : le bras-aile noir bordé de lames, les yeux qui laissent une
#     traînée rouge ;
#   - le MAGICIEN SOMBRE : le grand chapeau pointu violet recourbé, les
#     épaulières, le sceptre ;
#   - le DÉTRAQUEUR : la cape noire en lambeaux, il FLOTTE sans jambes.
# Dessiné plus grand (84 x 105, repère 48 x 60), pixels de même taille.
# Deux visages : « normale » (le regard froid) et « psy » (les yeux qui
# brillent, la traînée rouge).
# Ses gestes :
#   - à l'attente il FLOTTE en ondulant, la queue qui se balance, le
#     bras-aile qui se replie et s'ouvre lentement ;
#   - le lancer : un geste de TÉLÉKINÉSIE, le bras-aile balayé en avant ;
#   - la charge : il monte, les deux bras levés, il concentre ;
#   - le dash : il GLISSE en avant, couché, la cape qui traîne.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MONSTRE_MEWTWO_HD', 'monstre_mewtwo-hd-anim.donnees.js', 'monstre_mewtwo:84x105:normale'

LILAS = ('#f6eefa', '#d8c6e4', '#b8a2c8', '#8c74a0', '#36284a')
VIOLET = ('#d2a2ff', '#8a46d8', '#6a2eb4', '#4a1c84', '#1c0838')
NOIR = ('#5a5466', '#26222e', '#1c1924', '#121018', '#050408')
ROUGE = ('#ffa0a0', '#ff2a3a', '#d01428', '#8a0818', '#300408')
VERT = ('#c8ffd8', '#3ad48a', '#22a868', '#147444', '#062a16')
OR = ('#fff2a0', '#f2c43a', '#cc9a1c', '#8e620c', '#3a2404')

MAT = {
    'queue': ton(*LILAS, seuils=(.28, .58, .86), groupe='queue'),
    'bout': ton(*VIOLET, seuils=(.3, .6, .86), groupe='queue'),
    'aile': ton(*NOIR, seuils=(.3, .6, .86), groupe='aile'),
    'lameN': ton(*ROUGE, seuils=(.3, .6, .86), separe=False),
    'cape': ton(*NOIR, seuils=(.22, .54, .84), groupe='cape'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='cape'),
    'epaule': ton(*VIOLET, seuils=(.26, .58, .86), groupe='epaule'),
    'or': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*LILAS, seuils=(.22, .56, .84), groupe='tete'),
    'chapeau': ton(*VIOLET, seuils=(.24, .56, .84), groupe='chapeau'),
    'tube': ton(*LILAS, seuils=(.3, .6, .86), groupe='tube'),
    'oeil': ton('#e2b0ff', '#8a2ad0', '#8a2ad0', '#8a2ad0', '#200040', separe=False),
    'rouge': ton(*ROUGE, separe=False),
    'blanc': ton('#ffffff', '#ffffff', LILAS[1], LILAS[2], LILAS[4], separe=False),
    'mainA': ton(*LILAS, seuils=(.28, .6, .86), groupe='mainA'),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'baton': ton('#8a7a9a', '#4a3c5a', '#382c46', '#281e34', '#0c0812', seuils=(.3, .6, .86), groupe='baton'),
    'gemme': ton(*VERT, separe=False),
}
POSES = {'normale': dict(visage='normale'), 'psy': dict(visage='psy')}

BRAS = {'B': [(30.2, 25.6), (39.6, 31.8)],
        'A': [(19.4, 26.0), (15.8, 32.2), (18.8, 37.2)]}
TETE = (25.6, 17.6)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # la grosse queue de Mewtwo qui sort de la cape et s'enroule
    D.calque('Queue', 'Queue')
    D.trait([(19.0, 44.0), (13.0, 49.0), (8.6, 50.4), (5.6, 47.4), (6.0, 42.6)], 3.0, 'queue')
    D.trait([(13.4, 48.0), (8.6, 49.4)], .5, 'queue:hi')
    D.poly(ellipse_pts(6.2, 41.4, 2.4, 2.8), 'bout')

    # le bras-aile de Nargacuga, bordé de lames rouges
    D.calque('Bras lointain', 'Bras lointain')
    D.poly([(29.4, 24.0), (34.0, 25.0), (40.4, 30.6), (41.4, 33.2), (38.0, 32.8), (33.4, 30.8), (29.4, 28.4)], 'aile')
    for i in range(4):
        x, y = 32.0 + i * 2.4, 25.0 + i * 1.8
        D.poly([(x, y), (x + 2.4, y - 2.8), (x + 1.6, y + .6)], 'lameN')
    D.poly(ellipse_pts(40.4, 33.6, 1.6, 1.4), 'mainA')                                     # la main en boule

    # la cape de Détraqueur en lambeaux, la doublure violette, les épaulières
    D.calque('Corps', 'Corps')
    bas = []
    for i in range(12):
        x = 12.0 + i * 2.1
        bas.append((x, 53.0 + (3.4 if i % 2 else 0) + (1.0 if i % 3 == 0 else 0)))
    D.poly([(20.4, 22.0), (30.4, 22.4), (33.4, 34.0), (35.6, 46.0), (36.2, 53.6)] + bas[::-1] + [(14.0, 44.0),
           (17.4, 32.0)], 'cape')
    D.poly([(24.4, 24.0), (28.0, 24.0), (29.4, 36.0), (28.4, 50.4), (25.0, 50.8), (23.6, 36.0)], 'doublure')
    D.trait([(25.8, 26.0), (26.2, 48.0)], .5, 'doublure:shade')
    D.poly([(17.6, 22.8), (24.4, 21.4), (24.6, 26.6), (17.0, 28.4)], 'epaule')               # les épaulières
    D.poly([(27.6, 21.6), (32.6, 22.6), (33.0, 27.4), (27.6, 26.6)], 'epaule')
    D.trait([(17.6, 23.0), (24.2, 21.6)], .6, 'or')
    D.trait([(27.8, 21.8), (32.4, 22.8)], .6, 'or')
    D.trait([(14.6, 44.0), (13.0, 53.0)], .6, 'cape:hi')
    D.trait([(19.0, 30.0), (16.4, 50.0)], .5, 'cape:shade')
    # le tube de Mewtwo, de la nuque au dos
    D.trait([(21.4, 19.6), (18.6, 21.6), (19.6, 24.6)], 1.4, 'tube')

    # la tête de Mewtwo sous le chapeau du Magicien Sombre
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 4.4, 4.2), 'tete')
    D.poly([(cx + 1.6, cy - .6), (cx + 6.2, cy + 1.4), (cx + 4.8, cy + 3.6), (cx + 1.0, cy + 3.4)], 'tete')  # le museau
    D.poly([(cx - 2.6, cy - 2.6), (cx - 4.4, cy - 6.6), (cx - .6, cy - 3.6)], 'tete')       # les petites cornes
    D.poly(ellipse_pts(cx - 1.4, cy - 1.6, 1.2, .8), 'tete:hi')
    # le grand chapeau pointu violet, la pointe qui recourbe vers l'arrière
    D.poly([(cx - 6.4, cy - 3.8), (cx - 4.0, cy - 8.8), (cx - 3.8, cy - 13.8), (cx - 8.0, cy - 17.4),
            (cx - 2.0, cy - 15.4), (cx + 2.4, cy - 9.4), (cx + 5.4, cy - 5.0), (cx + 6.4, cy - 3.0)], 'chapeau')
    D.trait([(cx - 6.4, cy - 3.6), (cx + 6.4, cy - 2.8)], .9, 'or')                         # le bord
    D.trait([(cx - 4.4, cy - 8.6), (cx + 2.0, cy - 9.0)], .6, 'chapeau:deep')
    D.poly(ellipse_pts(cx - 3.0, cy - 11.8, .8, 2.0), 'chapeau:hi')
    k = {'k': 'oeil', 'K': 'oeil:hi', 'r': 'rouge', 'b': 'tete:deep', 'w': 'blanc'}
    if v == 'psy':
        D.motif(84, 45, 29, ["  bbbbbb", "rrrrrkkKk", "   rrkkkk", "     kkk"], k)                               # la traînée rouge
    else:
        D.motif(84, 49, 29, ["bbbbbb", " kkKk", " kkkk", "  kk"], k)
    D.motif(84, 52, 35, ["bbbb"], k)                                                          # la bouche fine

    # le bras proche, noir, la main lilas, le sceptre
    D.calque('Bras proche', 'Bras proche')
    D.trait([(18.2, 23.0), (20.4, 53.6)], 1.0, 'baton')                                     # le sceptre
    D.poly([(17.0, 23.4), (16.8, 20.4), (18.2, 18.6), (20.4, 19.0), (20.6, 21.6), (19.4, 20.4), (18.4, 21.2),
            (19.2, 23.4)], 'baton')                                                         # la crosse recourbée
    D.poly(ellipse_pts(18.4, 21.6, .9, .9, 10), 'gemme')
    membre(D, BRAS['A'], (3.0, 2.6), 'brasA')
    D.poly(ellipse_pts(18.8, 37.8, 1.6, 1.4), 'mainA')
    return D


K.monter(MOI, base=(84, 105), parties=['Queue', 'Bras lointain', 'Corps', 'Tête', 'Bras proche'],
         visages=('psy',), bras=BRAS, racine=(25.0, 40.0), tete=(25.6, 22.0),
         fond=[('queue', 'torse', (19.0, 44.0), 'Queue')], peindre=(('Corps', 'torse'),))
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#8a46d8', 'force': .8, 'opacite': .42}


def cache_permis(nom, dev):
    return nom not in ('queue',) and not (nom in ('torse', 'tete') and dev.startswith('bras_p'))


def vivant(nom, t):
    if nom.startswith('course'): return {'queue': 10 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'queue': -20}
    return {'queue': 6 * math.sin(2 * math.pi * t)}


def flotte(i):
    """Image i (sur 8) : il flotte en ondulant, la queue qui se balance, le
    bras-aile qui se replie puis s'ouvre."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'queue': 12 * math.sin(2 * math.pi * (t - .2)), 'torse': 2 * s, 'tete': -3 * s},
             bras('l', RL[0] - 14 - 14 * s), bras('p', RP[0] + 6 * s, RP[1] + 6 * s),
             y=-1.6 + 1.6 * s, sy=1 + .015 * s)


ATTENTE = [(i / 8, flotte(i)) for i in range(8)]
LANCER = [
    (0, P({'queue': 20, 'torse': -10, 'tete': -6}, bras('l', -110), bras('p', 140, 120, -10), rot=-6, x=-2, y=-1)),
    (.3, P({'queue': -20, 'torse': 14, 'tete': 8}, bras('l', 0), bras('p', 110, 70, 14), rot=8, x=3, y=-1)),
    (.62, P({'queue': -10, 'torse': 10, 'tete': 6}, bras('l', 10), bras('p', 110, 70, 10), rot=6, x=2, y=-1)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'queue': 24, 'torse': -8, 'tete': -12}, bras('l', -70), bras('p', -100, -60, -8), y=-5, sx=1.04,
          sy=1.04)),
]
DASH = [
    (0, P({'queue': -10}, bras('l', 60), bras('p', 110, 60), y=-1, sx=1.04, sy=.96)),
    (.25, P({'queue': -30, 'torse': 10, 'tete': -16}, bras('l', 160), bras('p', 150, 140, 10), rot=24, x=6, y=-2,
            sx=1.1, sy=.92)),
    (.6, P({'queue': -24, 'torse': 8, 'tete': -12}, bras('l', 156), bras('p', 146, 136, 8), rot=20, x=6, y=-2)),
    (1, P({}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', -10), vivant=vivant, course_rot=14,
        tetes={'attente': [(0, 'normale')], 'lancer': [(0, 'psy')], 'charge': [(.3, 'psy')], 'dash': [(0, 'psy')]})
