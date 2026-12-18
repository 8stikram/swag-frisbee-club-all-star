# -*- coding: utf-8 -*-
# LE PIKURIFFLEUR (18/12/2026) — chapitre 9, le premier et le plus petit des
# cinq monstres de Kaibagrid (il sera capturé et vivra au vaisseau). Création
# originale en parodie, fusion de quatre :
#   - KURIBOH : la boule de poils brune, les grands yeux, les pattes-griffes
#     vertes ;
#   - PIKACHU : les longues oreilles jaunes au bout noir, les joues rouges
#     qui crépitent, la queue en éclair ;
#   - le NIFFLEUR : le bec plat de canard, la poche du ventre qui déborde de
#     pièces d'or (il vole les pièces) ;
#   - SCUTTER : la petite carapace d'insecte sur le dos, les pattes qui
#     trottinent.
# Dessiné dans le 64 x 80 de tout le monde, mais tout petit (~ 40 px de haut).
# Trois visages : « normale », « crepite » (les joues en étincelles, les
# yeux plissés) et « vole » (les yeux en pièces d'or).
# Ses gestes :
#   - à l'attente il SAUTILLE en reniflant, les oreilles qui battent ;
#   - le lancer : il TOURNE sur lui-même et envoie d'un coup de queue ;
#   - la charge : il se met en boule, les oreilles plaquées, et crépite ;
#   - le dash : il file comme un éclair, tout étiré.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'PIKURIFFLEUR_HD', 'pikuriffleur-hd-anim.donnees.js', 'pikuriffleur:64x80:normale'

BRUN = ('#e8b880', '#a8703e', '#86542a', '#5e381a', '#241408')
JAUNE = ('#fff6b0', '#ffd83a', '#f0b018', '#b47c0c', '#4a3004')
VERT = ('#d0f0a0', '#7cc04a', '#5a9a32', '#3c6c20', '#142a0a')
NOIR = ('#5c5868', '#2c2836', '#221e2a', '#17141e', '#07060c')
ROUGE = ('#ffa0a0', '#ee3a40', '#c42232', '#88121e', '#300408')
OR = ('#fff2a0', '#f2c43a', '#cc9a1c', '#8e620c', '#3a2404')
CARAPACE = ('#c8e8f0', '#4aa0b8', '#347e96', '#225a6c', '#0a2028')

MAT = {
    'queue': ton(*JAUNE, seuils=(.3, .6, .86), groupe='queue'),
    'carapace': ton(*CARAPACE, seuils=(.26, .58, .86), groupe='carapace'),
    'piedB': ton(*VERT, seuils=(.3, .6, .86), groupe='piedB'),
    'piedA': ton(*VERT, seuils=(.28, .58, .86), groupe='piedA'),
    'brasB': ton(*VERT, seuils=(.3, .6, .86), groupe='brasB'),
    'poil': ton(*BRUN, seuils=(.22, .56, .84), groupe='poil'),
    'oreille': ton(*JAUNE, seuils=(.26, .58, .86), groupe='oreille'),
    'bout': ton(*NOIR, seuils=(.3, .6, .86), groupe='oreille'),
    'bec': ton(*NOIR, seuils=(.3, .6, .86), groupe='bec'),
    'poche': ton(*BRUN, seuils=(.3, .6, .86), groupe='poche'),
    'or': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'joue': ton(*ROUGE, separe=False),
    'oeil': ton('#6a4426', '#2a1608', '#2a1608', '#2a1608', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#ece6da', '#c8bca8', '#3a3020', separe=False),
    'brasA': ton(*VERT, seuils=(.28, .58, .86), groupe='brasA'),
}
POSES = {'normale': dict(visage='normale'), 'crepite': dict(visage='crepite'), 'vole': dict(visage='vole')}

BOULE = (24.0, 47.6, 8.6)
BRAS = {'B': [(30.6, 50.8), (32.6, 53.0)], 'A': [(17.2, 50.6), (15.2, 53.0)]}
JAMBE = {'B': [(27.4, 54.6), (28.4, 57.8)], 'A': [(20.2, 54.8), (19.6, 58.0)]}


def griffe(D, x, y, m, sens=1):
    D.poly(ellipse_pts(x, y, 2.4, 1.8), m)
    for dx in (-1.2, 0, 1.2):
        D.trait([(x + dx, y + .8), (x + dx + .5 * sens, y + 2.0)], .55, m + ':deep')


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)
    cx, cy, R = BOULE

    # la queue en éclair, derrière
    D.calque('Queue', 'Queue')
    D.poly([(18.0, 50.6), (11.6, 46.8), (14.6, 44.8), (8.0, 40.6), (11.6, 39.0), (5.6, 32.6), (16.4, 37.6),
            (13.6, 39.4), (20.0, 43.0), (17.0, 44.8), (21.0, 48.0)], 'queue')
    D.trait([(12.0, 45.8), (9.4, 41.4)], .5, 'queue:hi')
    D.poly([(17.4, 50.0), (15.6, 49.0), (18.6, 47.6)], 'poil')

    D.calque('Bras lointain', 'Bras lointain')
    griffe(D, 32.6, 53.0, 'brasB')
    D.calque('Jambe lointaine', 'Jambe lointaine')
    griffe(D, 28.4, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    griffe(D, 19.6, 58.0, 'piedA', -1)

    # la boule de poils, la carapace sur le dos, la poche à pièces, le visage
    D.calque('Tête', 'Tête')
    pts = []
    for i in range(36):
        a = 2 * math.pi * i / 36
        r = R + (.8 if i % 2 else 0)                                        # le poil hérissé
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    D.poly(pts, 'poil')
    D.poly([(15.0, 44.0), (18.6, 39.4), (22.0, 39.0), (17.6, 46.0), (15.4, 49.6)], 'carapace')  # la carapace
    D.trait([(17.6, 41.2), (16.0, 47.0)], .45, 'carapace:hi')
    D.poly(ellipse_pts(cx - 3.0, cy - 4.4, 2.0, 1.2), 'poil:hi')
    D.poly([(22.6, 51.4), (28.4, 51.0), (28.6, 55.2), (25.4, 56.4), (22.4, 55.2)], 'poche')
    D.trait([(22.6, 51.6), (28.4, 51.2)], .6, 'poche:deep')
    for (x, y) in ((24.0, 50.8), (26.2, 50.4), (27.6, 51.0)):
        D.poly(ellipse_pts(x, y, 1.0, .8, 10), 'or')                         # les pièces volées
    # le bec plat du niffleur
    D.poly([(29.6, 47.2), (34.6, 46.6), (37.6, 47.4), (38.0, 49.6), (35.0, 51.2), (30.0, 51.0)], 'bec')
    D.trait([(30.4, 49.4), (37.4, 49.0)], .35, 'bec:deep')
    D.poly(ellipse_pts(36.4, 47.6, .5, .35, 8), 'bec:shade')                              # les narines
    D.poly(ellipse_pts(33.0, 47.6, 1.6, .5, 8), 'bec:hi')
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'poil:deep', 'c': 'joue', 'C': 'joue:hi', 'o': 'or', 'O': 'or:deep'}
    if v == 'crepite':
        D.motif(64, 28, 57, ["kk     kk", "  kk kk  ", " k     k "], k)
        D.motif(64, 24, 63, ["CcC", "cCc"], k)
    else:
        eyes = ([" bbb   bbb ", " www   www ", "wwwww wwwww", "wwwkk wwwkk", "wwwkk wwwkk", "wwwww wwwww",
                 " www   www "] if v == 'normale' else
                [" bbb   bbb ", " ooo   ooo ", "ooooo ooooo", "ooOOo ooOOo", "ooOOo ooOOo", "ooooo ooooo",
                 " ooo   ooo "])
        D.motif(64, 27, 55, eyes, k)
        D.motif(64, 24, 63, [" cc", "ccc"], k)

    # les grandes oreilles jaunes au bout noir
    D.calque('Oreilles', 'Oreilles')
    D.poly([(18.8, 41.6), (13.0, 33.4), (11.8, 30.4), (14.8, 32.0), (21.6, 40.0)], 'oreille')
    D.poly([(13.0, 33.4), (11.8, 30.4), (14.8, 32.0), (14.2, 33.6)], 'bout')
    D.poly([(24.2, 40.0), (25.2, 31.8), (26.4, 28.6), (27.8, 31.8), (27.2, 40.4)], 'oreille')
    D.poly([(25.2, 31.8), (26.4, 28.6), (27.8, 31.8), (26.6, 32.4)], 'bout')
    D.trait([(19.4, 39.4), (15.0, 34.0)], .5, 'oreille:hi')

    D.calque('Bras proche', 'Bras proche')
    griffe(D, 15.2, 53.0, 'brasA', -1)
    return D


K.monter(MOI, parties=['Queue', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Tête', 'Oreilles',
                       'Bras proche'],
         visages=('crepite', 'vole'), bras=BRAS, jambes=JAMBE, racine=(24.0, 55.0), torse='Tete',
         fond=[('queue', 'torse', (18.6, 48.6), 'Queue')], milieu=[('oreilles', 'torse', (23.0, 40.4), 'Oreilles')],
         variante='torse', peindre=(('Tête', 'torse'),))
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#ffd83a', 'force': .8, 'opacite': .4}


def cache_permis(nom, dev):
    return nom not in ('queue', 'oreilles')


def vivant(nom, t):
    """La queue en éclair qui frétille."""
    if nom.startswith('course'): return {'queue': 10 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'queue': 30}
    return {'queue': 6 * math.sin(2 * math.pi * t)}


def sautille(i):
    """Image i (sur 8) : deux petits sauts par boucle, il s'écrase à
    l'atterrissage, les oreilles qui battent en retard, le bec qui renifle."""
    t = i / 8
    saut = abs(math.sin(2 * math.pi * t * 2))
    ecrase = 1 - saut
    return P({'oreilles': -12 * saut + 6 * ecrase, 'queue': 14 * math.sin(2 * math.pi * t), 'torse': 3 * math.sin(4 * math.pi * t)},
             bras('l', RL[0] - 40 * saut), bras('p', RP[0] + 40 * saut),
             y=-3 * saut, sx=1 + .08 * ecrase - .04 * saut, sy=1 - .08 * ecrase + .06 * saut)


ATTENTE = [(i / 8, sautille(i)) for i in range(8)]
LANCER = [
    (0, P({'oreilles': 10, 'queue': -30}, bras('l', -120), bras('p', 200), rot=-20, x=-1, sx=1.05, sy=.95)),
    (.3, P({'oreilles': -20, 'queue': 50}, bras('l', -10), bras('p', 160), rot=30, x=2, y=-2)),
    (.62, P({'oreilles': -10, 'queue': 30}, bras('l', 10), bras('p', 150), rot=12, x=1)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'oreilles': -40, 'queue': 40}, bras('l', 140), bras('p', 40), y=2, sx=1.12, sy=.86)),
]
DASH = [
    (0, P({'oreilles': -20}, bras('l', 150), bras('p', 170), y=1, sx=1.1, sy=.9)),
    (.25, P({'oreilles': -50, 'queue': 40, 'cuisse_p': -50, 'cuisse_l': 40}, bras('l', 170), bras('p', 180),
            rot=14, x=5, y=-2, sx=1.25, sy=.82)),
    (.6, P({'oreilles': -40, 'queue': 30, 'cuisse_p': -30, 'cuisse_l': 30}, bras('l', 160), bras('p', 170),
           rot=10, x=5, sx=1.15, sy=.88)),
    (1, P({}, *REPOS, x=1)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', -20), jambes=.5, vivant=vivant, course_rot=10,
        bras_course=lambda s, corps: (bras('p', 140 + 40 * s, None, corps), bras('l', 40 - 40 * s, None, corps)),
        tetes={'attente': [(0, 'normale')], 'lancer': [(0, 'crepite'), (.6, 'normale')],
               'charge': [(.3, 'crepite')], 'dash': [(0, 'vole')]})
