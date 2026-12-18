# -*- coding: utf-8 -*-
# LE MATELOT-FUSION AU SABRE (18/12/2026) — chapitre 9, ennemi de base de
# l'Hydre d'Umbra : un pirate « recousu » (la tête de l'un, le bras de
# l'autre, les coutures violettes). Corps à corps. Dessin ET fiche
# d'animation (lue par hd_anim.py). Taille d'un perso normal : 64 x 80.
#   - la tête blafarde recousue (couture violette en travers du front et au
#     cou), le bandana rouge sombre noué derrière, le bandeau sur l'œil, le
#     sourire à dent en or ;
#   - le gilet noir ouvert sur la chemise rouge sombre, l'écharpe violette ;
#   - le BRAS PROCHE d'un autre (peau brune, couture à l'épaule), qui tient
#     le SABRE d'abordage, garde dorée ;
#   - la JAMBE DE BOIS à droite… à gauche, la botte.
# Silhouette : maigre, haute, voûtée vers l'avant, le sabre qui pend.
# Deux visages : « normale » (le sourire) et « crie ».
# Ses gestes :
#   - à l'attente il fait TOURNER son sabre du poignet, en sautillant sur la
#     jambe de bois ;
#   - le lancer : de taille, le bras lointain qui fauche par-dessus ;
#   - la charge : en garde basse, le sabre pointé ;
#   - le dash : une FENTE d'escrimeur, le sabre devant.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MATELOT_SABRE_HD', 'matelot_sabre-hd-anim.donnees.js', 'matelot_sabre:64x80:normale'

VERT = ('#eef0f6', '#b8c0cc', '#949eae', '#6c7688', '#262c38')       # la peau de la tête (blafarde)
BRUN = ('#e8b48a', '#b8784c', '#965a34', '#6a3c20', '#2a1408')       # la peau du bras d'un autre
NOIR = ('#5c5868', '#2c2836', '#221e2a', '#17141e', '#07060c')
ROUGE = ('#d86a6a', '#9a2632', '#7a1a26', '#56101a', '#220408')
VIOLET = ('#d2a2ff', '#9a5ae0', '#7638bc', '#4e2288', '#1e0a3c')
OR = ('#fff2a0', '#f2c43a', '#cc9a1c', '#8e620c', '#3a2404')
ACIER = ('#ffffff', '#d4dae4', '#a8b0c0', '#788094', '#2c3040')
BOIS = ('#e0b076', '#a8743c', '#865628', '#5c3a16', '#241606')

MAT = {
    'brasB': ton(*ROUGE, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*VERT, seuils=(.3, .6, .86), groupe='mainB'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'bois': ton(*BOIS, seuils=(.3, .6, .86), groupe='bois'),
    'chemise': ton(*ROUGE, seuils=(.24, .56, .84), groupe='chemise'),
    'gilet': ton(*NOIR, seuils=(.26, .58, .86), groupe='gilet'),
    'echarpe': ton(*VIOLET, seuils=(.3, .6, .86), groupe='echarpe'),
    'tete': ton(*VERT, seuils=(.22, .56, .84), groupe='tete'),
    'bandana': ton(*ROUGE, seuils=(.26, .58, .86), groupe='bandana'),
    'couture': ton(*VIOLET, separe=False),
    'or': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', ACIER[1], ACIER[2], ACIER[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'brasA': ton(*BRUN, seuils=(.28, .6, .86), groupe='brasA'),
    'lame': ton(*ACIER, seuils=(.3, .6, .86), groupe='lame'),
}
POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

BRAS = {'B': [(28.6, 24.4), (32.2, 30.6), (33.8, 36.2)],
        'A': [(19.8, 24.6), (17.0, 31.0), (17.6, 36.8)]}
JAMBE = {'B': [(27.0, 39.6), (28.2, 48.6), (28.8, 56.0)],
         'A': [(21.4, 39.6), (20.6, 48.6), (20.2, 56.0)]}
TETE = (25.2, 15.2)


def coutures(D, pts, L=64):
    """Une couture violette : des points de croix le long d'une ligne (pixels du 64)."""
    D.motif(L, pts[0][0], pts[0][1], pts[1], {'x': 'couture', '-': 'couture:shade'})


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.0, 2.6), 'brasB')
    D.poly(ellipse_pts(34.0, 37.4, 1.9, 1.9), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.4, 3.0), 'jambeB')
    D.poly([(26.0, 53.0), (31.0, 53.0), (31.4, 57.4), (34.4, 58.0), (34.4, 60.0), (25.8, 60.0)], 'botteB')
    D.trait([(26.0, 53.4), (31.2, 53.4)], .8, 'botteB:hi')

    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'][:2], (3.6,), 'jambeA')
    D.poly(ellipse_pts(20.6, 49.4, 2.6, 1.6), 'jambeA')                                     # le bout du pantalon
    D.trait([(20.6, 50.2), (20.2, 59.4)], 1.7, 'bois')                                       # la jambe de bois
    D.trait([(19.4, 59.4), (21.2, 59.4)], 1.2, 'bois:deep')
    D.trait([(19.8, 51.6), (21.4, 51.6)], .6, 'bois:deep')

    D.calque('Corps', 'Corps')
    D.poly([(20.2, 22.4), (29.4, 22.0), (30.4, 31.0), (29.4, 41.0), (20.0, 41.4), (19.0, 31.0)], 'chemise')
    D.trait([(24.0, 23.0), (25.4, 29.6)], .6, 'chemise:shade')                              # l'ouverture
    D.poly([(19.6, 22.8), (23.4, 22.4), (24.2, 30.0), (23.0, 40.8), (19.4, 41.0), (18.6, 31.0)], 'gilet')
    D.poly([(27.6, 22.2), (29.6, 22.6), (30.6, 31.0), (29.6, 40.6), (27.0, 40.6), (26.8, 30.0)], 'gilet')
    D.trait([(23.4, 22.6), (24.0, 30.0)], .5, 'gilet:hi')
    D.poly([(18.8, 37.0), (30.0, 36.6), (30.2, 40.0), (18.6, 40.4)], 'echarpe')             # l'écharpe
    D.poly([(19.6, 38.4), (17.0, 44.6), (19.6, 44.2), (21.0, 39.6)], 'echarpe')             # le pan noué
    D.rect(22.2, 22.0, 27.6, 23.4, 'tete:shade')                                            # le cou
    coutures(D, ((29, 29), [" x x x x "]))                                                  # la couture du cou

    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 6.2, 6.4), 'tete')
    D.poly([(cx + 4.4, cy - .6), (cx + 8.0, cy + 2.6), (cx + 5.0, cy + 3.0)], 'tete')       # le nez crochu
    D.poly(ellipse_pts(cx - 2.8, cy - 1.6, 1.4, 1.0), 'tete:hi')
    D.poly(ellipse_pts(cx + .8, cy + 4.6, 4.0, 1.4), 'tete:shade')                          # la barbe de trois jours
    D.poly(ellipse_pts(cx - 3.4, cy + 1.8, 1.4, 1.6), 'tete:shade')                         # l'oreille
    # le bandana rouge sombre sur le crâne, noué derrière, les deux pans qui volent
    D.poly([(cx - 6.4, cy - 1.8), (cx - 5.4, cy - 5.6), (cx - .6, cy - 7.6), (cx + 4.6, cy - 6.6),
            (cx + 6.6, cy - 3.6), (cx + 1.0, cy - 4.4), (cx - 4.6, cy - 2.6)], 'bandana')
    D.poly([(cx - 5.8, cy - 3.4), (cx - 10.8, cy - 5.4), (cx - 10.0, cy - 2.0), (cx - 6.0, cy - 1.8)], 'bandana')
    D.poly([(cx - 6.0, cy - 2.2), (cx - 9.6, cy + 1.2), (cx - 7.2, cy + 2.0), (cx - 5.2, cy - 1.2)], 'bandana')
    for (x, y) in ((cx - 2.4, cy - 6.0), (cx + 1.8, cy - 5.8), (cx - .4, cy - 4.6), (cx + 4.0, cy - 4.6)):
        D.poly(ellipse_pts(x, y, .5, .5, 8), 'bandana:hi')                                  # les pois
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'tete:deep', 'r': 'gueule', 'o': 'or', 's': 'tete:shade',
         'x': 'couture'}
    D.motif(64, 26, 17, ["x", " x", "x", " x"], k)                                         # la couture derrière l'oreille
    D.motif(64, 30, 15, ["k     ", " kkkkk", "  kkkk", "  kkk "], k)                      # le cache-œil
    D.motif(64, 38, 16, ["bb", "ww", "wk"], k)                                               # l'œil ouvert
    if v == 'crie':
        D.motif(64, 33, 23, ["rrrrrr", "rorrrr", " rrrr ", "  bb  "], k)
    else:
        D.motif(64, 32, 23, ["b     b", " wowwb ", "  bbb  "], k)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.4, 3.0), 'brasA')
    D.trait([(19.0, 25.4), (17.0, 30.0)], .5, 'brasA:hi')
    coutures(D, ((23, 32), ["x", " x", "x "]))                                               # l'épaule recousue
    # le sabre d'abordage, la garde en coquille dorée
    D.poly(ellipse_pts(17.6, 37.8, 1.8, 1.7), 'brasA')
    D.poly([(18.2, 38.6), (21.6, 43.0), (25.6, 48.6), (27.2, 52.4), (26.8, 53.6), (23.8, 49.2), (19.6, 43.6),
            (17.2, 39.4)], 'lame')
    D.trait([(19.0, 39.6), (25.4, 49.6)], .4, 'lame:hi')
    D.poly(ellipse_pts(16.8, 38.8, 2.2, 1.4), 'or')
    D.trait([(15.8, 36.4), (17.4, 38.0)], .7, 'or:deep')
    return D


K.monter(MOI, parties=['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche'],
         visages=('crie',), bras=BRAS, jambes=JAMBE, genou=48.8, racine=(24.6, 40.0), tete=(25.0, 21.4),
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')))
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#9a2632', 'force': .7, 'opacite': .36}


def moulinet(i):
    """Image i (sur 8) : le sabre qui tourne du poignet, le sautillement sur
    la jambe de bois."""
    t = i / 8
    s, c = math.sin(2 * math.pi * t), math.cos(2 * math.pi * t)
    saut = abs(math.sin(2 * math.pi * t * 2))
    return P({'torse': 4 + 2 * s, 'tete': -2 * s, 'cuisse_p': -4 * saut, 'cuisse_l': 3 * saut, 'tibia_l': 4 * saut},
             bras('p', RP[0] - 14 - 6 * s, RP[1] - 60 - 40 * c), bras('l', RL[0] + 6 * s, RL[1] + 10 * s),
             y=-1.2 * saut, rot=2)


ATTENTE = [(i / 8, moulinet(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': 10, 'cuisse_l': -10, 'tibia_l': 14},
          bras('l', -110, -150, -10), bras('p', 150, 100, -10), rot=-4, x=-1)),
    (.3, P({'torse': 16, 'tete': 8, 'cuisse_p': -26, 'cuisse_l': 22, 'tibia_l': 10},
           bras('l', 20, 40, 16), bras('p', 140, 170, 16), rot=8, x=3)),
    (.62, P({'torse': 12, 'tete': 6, 'cuisse_p': -20, 'cuisse_l': 18, 'tibia_l': 8},
            bras('l', 40, 60, 12), bras('p', 130, 160, 12), rot=6, x=2)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 10, 'tete': -6, 'cuisse_p': -14, 'cuisse_l': 20, 'tibia_l': 30},
          bras('l', -30, -60, 10), bras('p', 10, -20, 10), rot=4, y=3)),
]
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -6, 'cuisse_l': 10, 'tibia_l': 16}, bras('l', 100, 80), bras('p', 60, 30), y=2)),
    (.25, P({'torse': 14, 'tete': -8, 'cuisse_p': -50, 'cuisse_l': 40, 'tibia_l': 10},
            bras('l', 160, 170, 14), bras('p', -4, -4, 14), rot=10, x=4, y=3)),
    (.6, P({'torse': 12, 'tete': -6, 'cuisse_p': -46, 'cuisse_l': 36, 'tibia_l': 8},
           bras('l', 156, 166, 12), bras('p', 0, 0, 12), rot=8, x=4, y=3)),
    (1, P({'torse': 4}, *REPOS, x=1)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 30, -20), jambes=1.0,
        tetes={'attente': [(0, 'normale')], 'lancer': [(0, 'crie'), (.6, 'normale')], 'charge': [(.3, 'crie')],
               'dash': [(0, 'crie')]})
