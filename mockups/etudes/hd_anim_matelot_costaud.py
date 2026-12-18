# -*- coding: utf-8 -*-
# LE MATELOT-FUSION COSTAUD (18/12/2026) — chapitre 9, ennemi de base de
# l'Hydre d'Umbra : le gros pirate « recousu » qui encaisse. Dessin ET fiche
# d'animation (lue par hd_anim.py). Taille d'un perso normal : 64 x 80.
#   - la petite tête chauve enfoncée entre les épaules, le crâne recousu
#     (couture violette, agrafes), l'oreille en chou-fleur, l'anneau d'or,
#     les crocs du bas qui dépassent ;
#   - le torse en tonneau, la marinière rayée rouge sombre, le gros ceinturon ;
#   - DEUX BRAS DIFFÉRENTS : le proche ÉNORME, gris-vert, gros poing et
#     bracelet de fer à bout de chaîne ; le lointain tout MAIGRE, rose pâle,
#     recousu à l'épaule (c'est lui qui tient le disque) ;
#   - les jambes courtes, les grosses bottes.
# Silhouette : un tonneau large à petite tête, déséquilibré par le gros bras.
# Deux visages : « normale » (la mâchoire en avant) et « crie ».
# Ses gestes :
#   - à l'attente il souffle comme un bœuf et FAIT ROULER son gros bras
#     (il gonfle le biceps) ;
#   - le lancer : tout le tonneau qui pivote, le petit bras qui fouette ;
#   - la charge : il se met en GARDE derrière le gros bras levé, il encaisse ;
#   - le dash : il fonce ÉPAULE EN AVANT.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MATELOT_COSTAUD_HD', 'matelot_costaud-hd-anim.donnees.js', 'matelot_costaud:64x80:normale'

TANNE = ('#f4d0a0', '#cc9662', '#a87448', '#7a4e2c', '#301a0a')       # la tête
OGRE = ('#c8dcd0', '#86a69a', '#66867c', '#48605a', '#18241f')        # le gros bras
ROSE = ('#ffe4dc', '#f2b4a8', '#d48e84', '#a8665e', '#42201c')        # le petit bras
NOIR = ('#5c5868', '#2c2836', '#221e2a', '#17141e', '#07060c')
ROUGE = ('#d86a6a', '#9a2632', '#7a1a26', '#56101a', '#220408')
CREME = ('#fffaf0', '#ece2cc', '#cfc2a4', '#a4967a', '#3e3628')
OR = ('#fff2a0', '#f2c43a', '#cc9a1c', '#8e620c', '#3a2404')
FER = ('#b8bccc', '#70768a', '#555a6c', '#3c404e', '#14161c')
LILAS = ('#ead2ff', '#b47ef0', '#9058d0', '#6a38a4', '#2a1048')

MAT = {
    'brasB': ton(*ROSE, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'botte': ton(*FER, seuils=(.3, .62, .88), groupe='botte'),
    'mariniere': ton(*CREME, seuils=(.24, .56, .84), groupe='corps'),
    'raie': ton(*ROUGE, seuils=(.24, .56, .84), groupe='corps'),
    'ceinture': ton(*NOIR, seuils=(.3, .6, .86), groupe='ceinture'),
    'or': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*TANNE, seuils=(.22, .56, .84), groupe='tete'),
    'couture': ton(*LILAS, separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', CREME[1], CREME[2], CREME[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'brasA': ton(*OGRE, seuils=(.26, .58, .86), groupe='brasA'),
    'fer': ton(*FER, seuils=(.3, .6, .86), groupe='fer'),
}
POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

BRAS = {'B': [(33.4, 27.4), (36.6, 33.2), (37.6, 38.6)],
        'A': [(14.6, 28.0), (10.2, 36.0), (11.2, 43.0)]}
JAMBE = {'B': [(28.0, 44.6), (29.0, 51.0), (29.4, 56.0)],
         'A': [(20.0, 44.6), (19.4, 51.0), (19.0, 56.0)]}
TETE = (27.2, 19.6)


def raye(u, v):
    """La marinière : des raies rouge sombre."""
    return 'raie' if int(v / 2.2) % 2 else 'mariniere'


def botte(D, x, m):
    D.poly([(x - 3.0, 52.6), (x + 3.0, 52.6), (x + 3.2, 56.6), (x + 6.0, 57.4), (x + 6.0, 60.0), (x - 3.4, 60.0)], m)
    D.rect(x - 3.4, 59.0, x + 6.0, 60.0, m + ':deep')
    D.poly(ellipse_pts(x + 3.6, 57.6, 1.6, .7, 8), m + ':hi')


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (2.2, 2.0), 'brasB')
    D.poly(ellipse_pts(37.8, 39.6, 1.5, 1.5), 'brasB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.4, 4.0), 'jambeB')
    botte(D, 29.4, 'botte')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.6, 4.2), 'jambeA')
    botte(D, 19.0, 'botte')

    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(24.2, 35.4, 11.8, 11.2), raye)
    D.poly(ellipse_pts(24.6, 28.6, 10.4, 5.6), raye)                                        # la bosse des épaules
    D.rect(13.0, 42.0, 35.6, 45.0, 'ceinture')
    D.rect(25.6, 41.6, 29.4, 45.4, 'or')
    D.rect(26.6, 42.6, 28.4, 44.4, 'ceinture')
    D.motif(64, 42, 36, ["x", " x", "x", " x"], {'x': 'couture'})                            # l'épaule maigre recousue

    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 5.2, 5.4), 'tete')
    D.poly(ellipse_pts(cx + 2.4, cy + 3.6, 4.0, 2.4), 'tete')                               # la mâchoire en avant
    D.poly(ellipse_pts(cx - 1.6, cy - 3.0, 1.8, 1.2), 'tete:hi')
    D.poly(ellipse_pts(cx - 3.6, cy + .8, 1.6, 2.0), 'tete:shade')                          # l'oreille en chou-fleur
    D.poly(ellipse_pts(cx - 3.8, cy + 3.2, .7, .7, 8), 'or')                                # l'anneau d'or
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'tete:deep', 'r': 'gueule', 'x': 'couture', 'X': 'couture:shade',
         's': 'tete:shade', 'f': 'blanc'}
    D.motif(64, 31, 20, ["xXxXxXx"], k)                                                      # le crâne recousu
    D.motif(64, 31, 21, [" X X X"], k)
    D.motif(64, 36, 23, ["bbbbbb", " k  wk"], k)                                              # le front bas, les petits yeux
    if v == 'crie':
        D.motif(64, 37, 28, ["rrrrr", "frrrf", " rrr "], k)
    else:
        D.motif(64, 37, 29, ["f   f", "bbbbb"], k)                                            # les crocs du bas

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.6, 6.0), 'brasA')
    D.poly(ellipse_pts(13.6, 31.4, 2.6, 2.0), 'brasA:hi')                                   # le biceps
    D.trait([(9.4, 37.4), (9.6, 41.6)], .6, 'brasA:hi')
    D.rect(8.0, 40.4, 14.4, 42.2, 'fer')                                                    # le bracelet de fer
    D.trait([(8.4, 42.0), (7.0, 44.4), (7.8, 46.4)], .8, 'fer:shade')                       # le bout de chaîne
    D.poly(ellipse_pts(11.6, 45.0, 3.8, 3.4), 'brasA')                                      # le gros poing
    D.trait([(12.4, 43.2), (14.6, 46.2)], .4, 'brasA:deep')
    D.trait([(10.0, 44.0), (12.0, 47.0)], .4, 'brasA:deep')
    return D


K.monter(MOI, parties=['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche'],
         visages=('crie',), bras=BRAS, jambes=JAMBE, genou=51.0, racine=(24.2, 44.6), tete=(26.4, 25.6),
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')))
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#86a69a', 'force': .7, 'opacite': .36}


def souffle(i):
    """Image i (sur 8) : il souffle comme un bœuf (le tonneau qui gonfle) et
    fait rouler le gros bras, le biceps gonflé au milieu de la boucle."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    gonfle = max(0, math.sin(math.pi * t)) ** 2              # le biceps : 0 -> 1 -> 0
    return P({'torse': -2 * gonfle, 'tete': 3 * s},
             bras('p', RP[0] - 50 * gonfle, RP[1] - 150 * gonfle), bras('l', RL[0] + 4 * s, RL[1] + 6 * s),
             sx=1 + .03 * (s + 1) / 2, sy=1 - .02 * (s + 1) / 2, y=.4 * (s + 1) / 2)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': -12, 'tete': -4, 'cuisse_p': 12, 'cuisse_l': -10, 'tibia_l': 16},
          bras('l', 170, 150, -12), bras('p', 60, 120, -12), rot=-5, x=-2)),
    (.3, P({'torse': 14, 'tete': 6, 'cuisse_p': -20, 'cuisse_l': 18},
           bras('l', -10, 0, 14), bras('p', 140, 100, 14), rot=6, x=3)),
    (.62, P({'torse': 10, 'tete': 4, 'cuisse_p': -16, 'cuisse_l': 14},
            bras('l', 20, 30, 10), bras('p', 130, 100, 10), rot=4, x=2)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 6, 'tete': 8, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': 16, 'tibia_l': 18},
          bras('l', 120, 100, 6), bras('p', 10, -80, 6), y=3, sx=1.04, sy=.96)),
]
DASH = [
    (0, P({'torse': 8, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': 8, 'tibia_l': 18},
          bras('l', 110, 90), bras('p', 60, 30), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 18, 'tete': -10, 'cuisse_p': -40, 'tibia_p': 30, 'cuisse_l': 36, 'tibia_l': 20},
            bras('l', 150, 160, 18), bras('p', 40, 50, 18), rot=12, x=5, y=2)),
    (.6, P({'torse': 16, 'tete': -8, 'cuisse_p': -34, 'tibia_p': 28, 'cuisse_l': 30, 'tibia_l': 18},
           bras('l', 146, 156, 16), bras('p', 44, 54, 16), rot=10, x=5, y=2)),
    (1, P({'torse': 4}, *REPOS, x=1)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 30, -10), jambes=.75, tete_course=-3,
        tetes={'attente': [(0, 'normale'), (.35, 'crie'), (.65, 'normale')], 'lancer': [(.2, 'crie'), (.7, 'normale')],
               'charge': [(.4, 'crie')], 'dash': [(0, 'crie')]})
