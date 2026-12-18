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

# palette accordée (18/12) : brun chaud dominant, jaune chaud en second, le
# rouge des joues en accent ; toutes les ombres tirent vers le brun-orangé
BRUN = ('#f4c890', '#b0743c', '#8a5428', '#5e3418', '#22100a')
JAUNE = ('#fff6b8', '#ffd040', '#eaa420', '#b0701a', '#4a2406')
OCRE = ('#ffe0a0', '#e0a048', '#b87830', '#7c4c1c', '#2a1406')
NOIR = ('#6a5048', '#33221c', '#281812', '#1c100c', '#0a0402')
ROUGE = ('#ffa890', '#ee3a34', '#c42228', '#88121a', '#300406')

MAT = {
    'queue': ton(*JAUNE, seuils=(.26, .56, .86), groupe='queue'),
    'queueB': ton(*BRUN, seuils=(.3, .6, .86), groupe='queue'),
    'piedB': ton(*OCRE, seuils=(.26, .56, .86), groupe='piedB'),
    'piedA': ton(*OCRE, seuils=(.24, .54, .86), groupe='piedA'),
    'brasB': ton(*OCRE, seuils=(.28, .58, .86), groupe='brasB'),
    'carapace': ton(*OCRE, seuils=(.22, .5, .8), groupe='carapace', poids=(.5, .5)),
    'poil': ton(*BRUN, seuils=(.22, .55, .84), groupe='poil'),
    'ventre': ton(*BRUN, seuils=(.1, .4, .86), groupe='poil'),
    'oreille': ton(*JAUNE, seuils=(.24, .54, .84), groupe='oreille'),
    'oreilleL': ton(*JAUNE, seuils=(.3, .6, .86), groupe='oreilleL'),
    'bout': ton(*NOIR, seuils=(.3, .6, .86), separe=False),
    'bec': ton(*NOIR, seuils=(.26, .56, .86), groupe='bec'),
    'poche': ton(*BRUN, seuils=(.3, .6, .86), groupe='poche'),
    'or': ton(*JAUNE, seuils=(.3, .6, .86), separe=False),
    'joue': ton(*ROUGE, separe=False),
    'oeil': ton('#6a4426', '#2a1608', '#2a1608', '#2a1608', '#000000', separe=False),
    'blanc': ton('#ffffff', '#fffaf0', '#f0e2cc', '#c8b090', '#3a2410', separe=False),
    'brasA': ton(*OCRE, seuils=(.26, .56, .86), groupe='brasA'),
}
POSES = {'normale': dict(visage='normale'), 'crepite': dict(visage='crepite'), 'vole': dict(visage='vole')}

BOULE = (24.0, 47.6, 8.6)
BRAS = {'B': [(30.6, 50.8), (32.6, 53.0)], 'A': [(17.2, 50.6), (15.2, 53.0)]}
JAMBE = {'B': [(27.4, 54.6), (28.4, 57.8)], 'A': [(20.2, 54.8), (19.6, 58.0)]}


def patte(D, pts, m, sens=1, pied=True):
    """Une patte courte et dodue qui sort de la boule : la cuisse ronde, le
    pied (ou la main) en coussinet, trois griffes."""
    (ax, ay), (bx, by) = pts
    K.fuseau(D, [(ax, ay, 4.0 if pied else 3.0), (bx, by - .6, 3.4 if pied else 2.6)], m)
    if pied:
        D.poly(K.ovale(bx + 1.0 * sens, by + .6, 3.0, 1.6), m)
        for dx in (-.4, 1.2, 2.8):
            D.poly([(bx + dx * sens - .5, by + 1.4), (bx + dx * sens + .5, by + 1.4), (bx + (dx + .9) * sens, by + 2.2)],
                   m + ':deep')
    else:
        D.poly(K.ovale(bx, by + .4, 1.9, 1.6), m)
        for dx in (-.9, 0, .9):
            D.trait([(bx + dx, by + 1.4), (bx + dx + .4 * sens, by + 2.2)], .5, m + ':deep')


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)
    cx, cy, R = BOULE

    # la queue en éclair, épaisse, la racine brune
    D.calque('Queue', 'Queue')
    D.poly([(18.6, 53.0), (11.4, 51.6), (13.0, 48.8), (6.0, 47.4), (8.0, 44.4), (1.6, 39.0), (14.0, 43.0),
            (11.6, 45.4), (18.4, 46.6), (16.2, 48.8), (20.4, 49.6)], 'queue')
    D.trait([(11.8, 50.6), (7.2, 47.8)], .5, 'queue:hi')
    D.trait([(9.4, 44.0), (3.4, 40.0)], .5, 'queue:hi')
    D.poly([(18.6, 53.0), (15.8, 52.0), (17.2, 49.0), (20.4, 49.6)], 'queueB')

    D.calque('Bras lointain', 'Bras lointain')
    patte(D, BRAS['B'], 'brasB', 1, False)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    patte(D, JAMBE['B'], 'piedB', 1)
    D.calque('Jambe proche', 'Jambe proche')
    patte(D, JAMBE['A'], 'piedA', 1)

    # la boule de poils, la carapace bombée sur le dos, la poche à pièces, le visage
    D.calque('Tête', 'Tête')
    pts = []
    for i in range(40):
        a = 2 * math.pi * i / 40
        r = R + (.9 if i % 2 else 0) - (.5 if 8 < i < 13 else 0)                     # le poil hérissé
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    D.poly(pts, 'poil')
    # la carapace de Scutter : un petit dôme segmenté sur le haut du dos
    D.poly(K.ovale(cx - 6.2, cy - 1.6, 3.8, 3.4, -40), 'carapace')
    D.trait([(cx - 9.2, cy - .4), (cx - 5.6, cy - 4.8)], .45, 'carapace:deep')
    D.trait([(cx - 8.0, cy + 1.2), (cx - 3.8, cy - 3.6)], .45, 'carapace:deep')
    D.poly(K.ovale(cx - 7.0, cy - 3.0, 1.4, .7, -40), 'carapace:hi')
    D.poly([(22.6, 51.6), (28.6, 51.2), (28.8, 55.0), (25.6, 56.2), (22.4, 55.0)], 'poche')
    D.trait([(22.6, 51.8), (28.6, 51.4)], .6, 'poche:deep')
    for (x, y) in ((24.0, 51.0), (26.2, 50.6), (27.8, 51.2)):
        D.poly(ellipse_pts(x, y, 1.0, .8, 10), 'or')                         # les pièces volées
        D.rect(x - .5, y - .5, x - .1, y - .1, 'or:hi')
    # le bec plat du niffleur, épais, la mâchoire dessous
    D.poly([(29.4, 46.6), (34.6, 46.0), (37.8, 46.8), (38.4, 48.6), (36.6, 50.2), (30.0, 50.6)], 'bec')
    D.poly([(30.0, 50.0), (36.0, 49.8), (34.6, 51.6), (30.4, 51.8)], 'bec:deep')
    D.poly(ellipse_pts(36.8, 47.2, .5, .35, 8), 'bec:deep')                              # les narines
    D.poly(K.ovale(33.0, 47.2, 2.4, .5, -6), 'bec:hi')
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

    # les grandes oreilles jaunes, épaisses à la base, le bout noir
    D.calque('Oreilles', 'Oreilles')
    K.fuseau(D, [(20.4, 41.2, 3.8), (18.6, 35.8, 3.6), (17.0, 31.6, 2.6), (16.0, 28.8, .5)], 'oreilleL')
    K.fuseau(D, [(17.4, 32.8, 2.6), (16.8, 31.0, 2.2), (16.0, 28.8, .5)], 'bout', bout_rond=False)
    K.fuseau(D, [(24.6, 40.6, 4.0), (25.4, 35.2, 3.8), (26.2, 30.6, 2.6), (26.6, 27.6, .5)], 'oreille')
    K.fuseau(D, [(26.0, 31.8, 2.8), (26.2, 30.0, 2.2), (26.6, 27.6, .5)], 'bout', bout_rond=False)
    D.trait([(24.4, 39.0), (25.4, 33.0)], .5, 'oreille:hi')

    D.calque('Bras proche', 'Bras proche')
    patte(D, BRAS['A'], 'brasA', -1, False)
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
