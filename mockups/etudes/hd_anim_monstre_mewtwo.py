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

# palette accordée (18/12) : noir violacé dominant (la cape), lilas en second
# (la peau), le rouge en accent (lames, traînée de l'œil, gemme) ; le chapeau
# fait le pont entre les deux ; toutes les ombres tirent vers le violet nuit
LILAS = ('#f4ecfa', '#d6c4e6', '#b2a0cc', '#7c6c9c', '#2a2040')
VIOLET = ('#c8a8f0', '#7a52b8', '#5c3a98', '#3e2470', '#160a30')
NOIR = ('#5c5274', '#2a2238', '#201a2e', '#161222', '#07050e')
ROUGE = ('#ffa0b0', '#f02a48', '#c01438', '#820a2a', '#2c0410')

MAT = {
    'queue': ton(*LILAS, seuils=(.24, .54, .84), groupe='queue'),
    'bout': ton(*VIOLET, seuils=(.26, .56, .86), groupe='queue'),
    'aile': ton(*NOIR, seuils=(.26, .56, .86), groupe='aile'),
    'lame1': ton(*VIOLET, seuils=(.26, .56, .86), groupe='lame1'),
    'lame2': ton(*VIOLET, seuils=(.26, .56, .86), groupe='lame2'),
    'lameN': ton(*ROUGE, seuils=(.3, .6, .86), separe=False),
    'mainB': ton(*LILAS, seuils=(.28, .6, .86), groupe='mainB'),
    'capuche': ton(*NOIR, seuils=(.22, .54, .84), groupe='capuche'),
    'cape': ton(*NOIR, seuils=(.2, .5, .82), groupe='cape'),
    'pan': ton(*NOIR, seuils=(.2, .5, .82), groupe='cape'),
    'doublure': ton(*VIOLET, seuils=(.26, .56, .86), groupe='cape'),
    'epaule': ton(*VIOLET, seuils=(.22, .54, .84), groupe='epaule'),
    'or': ton(*LILAS, seuils=(.3, .6, .86), separe=False),
    'cou': ton(*LILAS, seuils=(.24, .56, .86), groupe='cou'),
    'tete': ton(*LILAS, seuils=(.22, .56, .84), groupe='tete'),
    'chapeau': ton(*VIOLET, seuils=(.22, .54, .84), groupe='chapeau'),
    'tube': ton(*LILAS, seuils=(.26, .58, .86), groupe='tube'),
    'oeil': ton('#ffb0c0', '#c01438', '#c01438', '#c01438', '#2c0410', separe=False),
    'rouge': ton(*ROUGE, separe=False),
    'blanc': ton('#ffffff', '#ffffff', LILAS[1], LILAS[2], LILAS[4], separe=False),
    'manche': ton(*VIOLET, seuils=(.22, .54, .84), groupe='manche'),
    'mancheV': ton(*VIOLET, seuils=(.22, .54, .84), groupe='manche'),
    'mainA': ton(*LILAS, seuils=(.28, .6, .86), groupe='mainA'),
    'baton': ton('#e6d8f0', '#a08cc0', '#7c6c9c', '#5a4c78', '#1c1430', seuils=(.3, .6, .86), groupe='baton'),
    'gemme': ton(*ROUGE, separe=False),
}
POSES = {'normale': dict(visage='normale'), 'psy': dict(visage='psy')}

BRAS = {'B': [(30.2, 25.6), (39.6, 31.8)],
        'A': [(19.4, 26.0), (15.8, 32.2), (18.8, 37.2)]}
TETE = (25.6, 17.6)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # la grosse queue de Mewtwo : épaisse à la sortie de la cape, qui
    # s'affine puis finit en bulbe violet
    D.calque('Queue', 'Queue')
    K.fuseau(D, [(20.0, 44.0, 5.0), (14.6, 48.6, 3.8), (9.4, 49.6, 3.0), (6.0, 46.6, 2.6), (5.6, 42.8, 2.8)], 'queue')
    D.poly(K.ovale(6.0, 41.0, 2.6, 3.0, -10), 'bout')
    D.poly(K.ovale(5.2, 40.0, .9, 1.2, -10), 'bout:hi')

    # le bras lointain : la manche noire, la main lilas qui tient le sceptre
    # du Magicien debout devant lui
    D.calque('Bras lointain', 'Bras lointain')
    D.poly(K.ovale(30.6, 26.0, 2.8, 2.6), 'aile')
    K.fuseau(D, [(30.4, 25.6, 4.2), (35.0, 28.6, 3.6), (39.4, 31.6, 3.0)], 'aile')
    D.trait([(31.0, 24.6), (38.6, 29.8)], .45, 'aile:hi')
    D.trait([(40.6, 21.0), (40.2, 47.0)], 1.2, 'baton')                                     # le sceptre
    D.poly([(39.8, 21.4), (39.4, 18.2), (40.8, 16.4), (43.0, 16.8), (43.4, 19.4), (42.0, 18.2), (41.0, 19.0),
            (41.6, 21.4)], 'baton')                                                         # la crosse recourbée
    D.poly(ellipse_pts(41.2, 19.4, 1.0, 1.0, 10), 'gemme')
    D.poly(K.ovale(40.4, 32.8, 1.9, 1.7), 'mainB')                                        # la main serrée
    D.trait([(39.4, 31.6), (41.6, 31.8)], .5, 'mainB:shade')

    # la cape de Détraqueur : capuche dans le dos, les épaulières rondes du
    # Magicien, les plis, le bas en lambeaux qui flotte
    D.calque('Corps', 'Corps')
    D.poly([(17.4, 24.4), (15.6, 17.6), (18.4, 11.6), (21.0, 13.0), (19.4, 18.6), (22.4, 23.0)], 'capuche')
    bas = []
    for i in range(13):
        x = 11.4 + i * 2.0
        bas.append((x, 52.6 + (3.6 if i % 2 else 0) + (1.0 if i % 3 == 0 else 0)))
    D.poly([(19.6, 22.4), (31.0, 22.6), (33.6, 33.0), (35.6, 44.0), (36.4, 53.0)] + bas[::-1] + [(12.0, 46.0),
           (15.0, 36.0), (16.8, 28.0)], 'cape')
    D.trait([(29.6, 31.0), (31.4, 44.0), (31.0, 54.0)], .5, 'cape:hi')                    # le pan de devant
    D.poly([(24.6, 24.0), (28.2, 24.0), (29.4, 36.0), (28.4, 50.4), (25.2, 50.8), (23.8, 36.0)], 'doublure')
    for (a_, b_) in (((19.0, 30.0), (15.4, 50.0)), ((22.0, 34.0), (20.6, 54.0)), ((31.4, 36.0), (33.6, 52.0))):
        D.trait([a_, b_], .5, 'cape:deep')                                                  # les plis
    D.trait([(16.8, 30.0), (13.6, 46.0)], .5, 'cape:hi')
    D.poly(K.ovale(19.8, 24.0, 3.6, 2.8, -8), 'epaule')                                     # les épaulières
    D.poly(K.ovale(30.2, 23.8, 3.0, 2.4, 8), 'epaule')
    D.trait([(16.6, 25.6), (23.2, 24.6)], .5, 'or')
    D.trait([(27.6, 25.0), (33.0, 25.4)], .5, 'or')
    # le cou lilas qui sort du col, le tube de Mewtwo de la nuque au dos
    K.fuseau(D, [(25.6, 24.0, 4.6), (25.6, 21.0, 3.8), (25.4, 19.0, 3.4)], 'cou')
    K.fuseau(D, [(22.0, 18.6, 2.0), (19.6, 20.6, 1.9), (20.0, 23.6, 1.8)], 'tube')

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

    # le bras proche : l'épaule dans la manche du Magicien, puis l'avant-bras
    # de Nargacuga, noir, et sa rangée de lames qui pendent en arrière
    D.calque('Bras proche', 'Bras proche')
    D.poly(K.ovale(19.2, 26.4, 3.2, 3.0), 'manche')
    K.fuseau(D, [(19.4, 26.0, 4.6), (17.2, 29.6, 4.2), (15.8, 32.2, 4.0)], 'manche')
    for i in range(4):
        t = i / 3
        x, y = 16.0 + 2.6 * t, 32.6 + 4.2 * t
        L_ = 6.4 - 1.4 * t
        r = math.radians(150 - 18 * t)
        bx, by = x + L_ * math.cos(r), y + L_ * math.sin(r)
        K.fuseau(D, [(x, y, 2.8), ((x + bx) / 2, (y + by) / 2, 2.0), (bx, by, .3)], 'lame1' if i % 2 else 'lame2')
        D.poly([(bx - .9 * math.sin(r), by + .9 * math.cos(r)), (bx, by), (bx - 1.8 * math.cos(r), by - 1.8 * math.sin(r))],
               'lameN')
    K.fuseau(D, [(15.8, 32.0, 3.8), (17.4, 34.8, 3.4), (18.6, 37.0, 2.8)], 'aile')
    D.trait([(16.8, 31.6), (19.0, 35.6)], .45, 'aile:hi')
    D.trait([(14.4, 31.6), (20.0, 31.4)], .7, 'or')                                         # le bord de la manche
    D.poly(K.ovale(19.0, 38.2, 1.8, 1.6), 'mainA')
    for d in (-.9, 0, .9):
        D.trait([(19.4, 38.8 + d * .5), (20.8, 39.0 + d * .9)], .65, 'mainA')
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
