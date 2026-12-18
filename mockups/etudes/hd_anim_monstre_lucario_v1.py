# -*- coding: utf-8 -*-
# LE DEUXIÈME MONSTRE DE KAIBAGRID (18/12/2026) — chapitre 9. Création
# originale en parodie, fusion de quatre (taille de Léon, rapide, corps à
# corps) :
#   - LUCARIO : le chacal debout, le masque noir et les yeux rouges, les
#     oreilles pointues, les deux mèches d'aura qui pendent derrière la tête,
#     la pointe blanche sur la poitrine et sur le dos des poignets ;
#   - TIGREX : le pelage sable rayé de bleu, la grosse mâchoire à crocs ;
#   - le GUERRIER CELTIQUE : l'épaulière et la ceinture de cuir vert, la
#     lame d'elfe ;
#   - l'HIPPOGRIFFE : les ailes de plumes grises dans le dos, les pattes
#     d'aigle jaunes à serres.
# Deux visages : « normale » (les crocs serrés) et « rugit ».
# Ses gestes :
#   - à l'attente il SAUTILLE en garde comme un boxeur, la lame devant, les
#     ailes qui frémissent ;
#   - le lancer : une POUSSÉE DE PAUME, le bras lointain jeté en avant ;
#   - la charge : il se ramasse très bas, les ailes ouvertes ;
#   - le dash : il fonce à quatre pattes presque, tout penché.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MONSTRE_LUCARIO_HD', 'monstre_lucario-hd-anim.donnees.js', 'monstre_lucario:64x80:normale'

BLEU = ('#a8c8ff', '#3a6ad8', '#2a50b0', '#1c3680', '#081430')
SABLE = ('#fff0c0', '#ecc870', '#cca048', '#987028', '#3a2a0c')
NOIR = ('#5c5868', '#2c2836', '#221e2a', '#17141e', '#07060c')
VERT = ('#c0e8a0', '#4e9a40', '#3a7a30', '#285620', '#0c2008')
PLUME = ('#ffffff', '#d8dce4', '#b0b6c4', '#828a9c', '#2c3040')
JAUNE = ('#fff4a4', '#f2c43a', '#cc9a1c', '#8e620c', '#3a2404')
ROUGE = ('#ff9a9a', '#e8283c', '#b81830', '#7a0c20', '#2e040c')
ACIER = ('#ffffff', '#dfe8f0', '#b4c0d0', '#8494a8', '#2c3040')

MAT = {
    'aile': ton(*PLUME, seuils=(.28, .58, .86), groupe='aile'),
    'brasB': ton(*BLEU, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*BLEU, seuils=(.3, .6, .86), groupe='jambeB'),
    'serreB': ton(*JAUNE, seuils=(.3, .6, .86), groupe='serreB'),
    'jambeA': ton(*BLEU, seuils=(.28, .58, .86), groupe='jambeA'),
    'serreA': ton(*JAUNE, seuils=(.28, .58, .86), groupe='serreA'),
    'sable': ton(*SABLE, seuils=(.24, .56, .84), groupe='corps'),
    'raie': ton(*BLEU, seuils=(.24, .56, .84), groupe='corps'),
    'cuir': ton(*VERT, seuils=(.28, .6, .86), groupe='cuir'),
    'pointe': ton(*ACIER, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*BLEU, seuils=(.22, .56, .84), groupe='tete'),
    'masque': ton(*NOIR, seuils=(.3, .6, .86), groupe='tete'),
    'museau': ton(*SABLE, seuils=(.3, .6, .86), groupe='tete'),
    'meche': ton(*NOIR, seuils=(.3, .6, .86), groupe='meche'),
    'oeil': ton('#ff8a8a', '#e01828', '#e01828', '#e01828', '#2a0006', separe=False),
    'blanc': ton('#ffffff', '#ffffff', ACIER[1], ACIER[2], ACIER[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'brasA': ton(*BLEU, seuils=(.28, .58, .86), groupe='brasA'),
    'patte': ton(*NOIR, seuils=(.3, .6, .86), groupe='patte'),
    'lame': ton(*ACIER, seuils=(.3, .6, .86), groupe='lame'),
    'garde': ton(*VERT, separe=False),
}
POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

BRAS = {'B': [(29.6, 24.6), (33.0, 30.4), (34.6, 35.8)],
        'A': [(20.2, 25.0), (17.6, 31.0), (19.6, 36.2)]}
JAMBE = {'B': [(27.2, 39.6), (30.0, 46.0), (28.0, 54.0)],
         'A': [(21.2, 39.6), (23.4, 46.2), (20.8, 54.2)]}
TETE = (27.0, 14.6)


def serre(D, x, y, m):
    """La patte d'aigle : trois serres devant, une derrière."""
    D.trait([(x, y - 3.0), (x, y)], 1.6, m)
    for dx in (1.6, 3.2):
        D.trait([(x, y), (x + dx, y + 1.0), (x + dx + .6, y + 1.8)], .9, m)
    D.trait([(x, y), (x - 1.8, y + 1.6)], .9, m)
    for dx in (2.2, 3.8):
        D.rect(x + dx, y + 1.6, x + dx + .5, y + 2.2, 'patte')


def jambe(D, pts, m, s):
    """La jambe d'aigle à l'envers : la cuisse bleue, le jarret, la patte jaune."""
    membre(D, pts[:2], (4.2,), m)
    membre(D, pts[1:], (2.4,), s)
    serre(D, pts[2][0], pts[2][1] + 3.6, s)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # les ailes de plumes, repliées dans le dos
    D.calque('Ailes', 'Ailes')
    D.poly([(21.6, 24.0), (16.0, 20.0), (10.0, 19.4), (6.6, 21.4), (10.4, 23.4), (16.6, 25.4), (21.0, 29.0)],
           'aile')                                                                          # le bras de l'aile
    for i, (x, y, L_) in enumerate(((19.6, 26.6, 9.0), (17.4, 25.4, 10.4), (15.0, 24.4, 11.0), (12.4, 23.2, 10.6),
                                    (9.8, 22.2, 9.0))):
        a_ = math.radians(112 + i * 7)                                                     # les grandes plumes
        bx, by = x + L_ * math.cos(a_), y + L_ * math.sin(a_)
        D.trait([(x, y), (bx, by)], 2.4, 'aile')
        D.trait([(x - .4, y + .6), (bx + .2, by - .8)], .4, 'aile:shade')
    D.poly(ellipse_pts(12.4, 20.8, 3.0, 1.0), 'aile:hi')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.0, 2.8), 'brasB')
    D.poly(ellipse_pts(34.8, 37.0, 1.9, 1.8), 'patte')
    D.poly([(32.0, 32.6), (29.6, 30.6), (31.6, 34.0)], 'pointe')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe(D, JAMBE['B'], 'jambeB', 'serreB')
    D.calque('Jambe proche', 'Jambe proche')
    jambe(D, JAMBE['A'], 'jambeA', 'serreA')

    # le torse sable rayé de bleu, la pointe blanche, l'épaulière et la ceinture vertes
    D.calque('Corps', 'Corps')
    rayures = lambda u, w: 'raie' if (w + u * .5) % 4.2 < 1.0 and (u < 23.4 or u > 29.4) else 'sable'
    D.poly([(23.6, 17.6), (28.0, 18.2), (28.6, 23.0), (23.4, 23.4)], 'brasA')                # le cou bleu
    D.poly([(20.4, 22.4), (29.6, 22.0), (31.0, 30.0), (29.0, 40.4), (20.6, 40.8), (19.0, 30.0)], rayures)
    D.poly(ellipse_pts(26.6, 28.6, 3.4, 4.4), 'sable')                                       # le poitrail clair
    D.poly([(27.8, 26.0), (31.6, 27.8), (27.8, 29.6)], 'pointe')                            # la pointe de Lucario
    D.poly([(19.2, 37.6), (29.8, 37.2), (30.0, 40.2), (19.2, 40.6)], 'cuir')
    D.poly([(22.6, 40.0), (27.0, 40.0), (26.0, 45.0), (23.4, 45.0)], 'cuir')                # le pan
    D.rect(23.6, 37.6, 25.8, 40.0, 'garde')
    D.poly([(17.6, 23.6), (23.4, 22.2), (24.0, 27.0), (18.4, 28.6)], 'cuir')                # l'épaulière
    D.trait([(18.0, 24.0), (23.2, 22.6)], .5, 'cuir:hi')

    # la tête de chacal, le masque noir, la mâchoire de Tigrex, les mèches d'aura
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.trait([(cx - 4.0, cy + 1.4), (cx - 7.6, cy + 5.4), (cx - 8.0, cy + 9.6)], 1.3, 'meche')
    D.trait([(cx - 3.4, cy + 3.0), (cx - 5.6, cy + 7.0), (cx - 5.4, cy + 11.0)], 1.3, 'meche')
    D.poly(ellipse_pts(cx - 7.8, cy + 10.2, .9, 1.0, 8), 'meche')
    D.poly(ellipse_pts(cx - 5.2, cy + 11.6, .9, 1.0, 8), 'meche')
    D.poly([(cx - 3.0, cy - 2.6), (cx - 5.6, cy - 10.0), (cx - .6, cy - 4.6)], 'tete')     # les oreilles
    D.poly([(cx + .6, cy - 3.6), (cx + .4, cy - 10.6), (cx + 3.6, cy - 3.6)], 'tete')
    D.poly([(cx - 4.2, cy - 4.4), (cx - 4.8, cy - 8.0), (cx - 2.0, cy - 4.4)], 'masque')
    D.poly(ellipse_pts(cx, cy, 4.8, 4.6), 'tete')
    D.poly([(cx + 2.0, cy - 2.2), (cx + 9.4, cy + .4), (cx + 9.0, cy + 2.6), (cx + 2.4, cy + 3.0)], 'tete')  # le museau
    D.poly([(cx - 1.6, cy - 1.6), (cx + 5.0, cy - 1.4), (cx + 3.8, cy + 1.0), (cx - 1.0, cy + .8)], 'masque')
    if v == 'rugit':
        D.poly([(cx + 1.4, cy + 2.0), (cx + 9.6, cy + 2.6), (cx + 8.0, cy + 7.2), (cx + 1.6, cy + 5.6)], 'gueule')
        D.poly([(cx + 1.4, cy + 5.2), (cx + 8.2, cy + 6.6), (cx + 7.6, cy + 8.4), (cx + 1.8, cy + 7.0)], 'museau')
    else:
        D.poly([(cx + 1.6, cy + 2.4), (cx + 9.0, cy + 2.6), (cx + 8.4, cy + 4.6), (cx + 2.0, cy + 4.8)], 'museau')
    D.poly(ellipse_pts(cx + 9.4, cy + .8, .7, .6, 8), 'masque')                             # la truffe
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'masque'}
    D.motif(64, 37, 18, ["kk", "kk"], k)
    D.motif(64, 39, 22 if v == 'rugit' else 21, ["w w w w"], k)                             # les crocs de Tigrex

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.2, 3.0), 'brasA')
    D.poly([(18.6, 32.4), (16.0, 30.2), (17.4, 34.0)], 'pointe')
    D.poly(ellipse_pts(19.8, 37.2, 1.9, 1.8), 'patte')
    # la lame d'elfe, garde verte, pointée en avant et vers le bas
    D.poly([(19.0, 38.4), (20.6, 38.8), (16.6, 46.8), (14.4, 49.8), (14.8, 46.6)], 'lame')  # la lame tenue à revers
    D.trait([(19.4, 39.4), (16.0, 46.4)], .35, 'lame:hi')
    D.trait([(17.6, 38.4), (22.0, 38.8)], .9, 'garde')
    return D


K.monter(MOI, parties=['Ailes', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche'],
         visages=('rugit',), bras=BRAS, jambes=JAMBE, genou=46.2, racine=(24.6, 40.0), tete=(25.6, 21.4),
         fond=[('ailes', 'torse', (20.0, 27.0), 'Ailes')],
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')))
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#3a6ad8', 'force': .8, 'opacite': .4}


def vivant(nom, t):
    if nom.startswith('course'): return {'ailes': 8 + 6 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'ailes': 16}
    return {}


def garde(i):
    """Image i (sur 8) : il sautille sur ses pattes d'aigle comme un boxeur,
    la lame qui pointe en avant, les ailes qui frémissent."""
    t = i / 8
    saut = abs(math.sin(2 * math.pi * t * 2))
    s = math.sin(2 * math.pi * t)
    return P({'torse': 6 + 2 * s, 'tete': -4, 'ailes': 6 * math.sin(4 * math.pi * t),
              'cuisse_p': -10 + 6 * saut, 'tibia_p': 14 - 8 * saut, 'cuisse_l': 12 - 4 * saut, 'tibia_l': 10},
             bras('p', RP[0] - 50, RP[1] - 70 + 6 * s, 6), bras('l', 40 + 8 * s, -10 + 8 * s, 6),
             y=1.6 - 2.2 * saut, rot=3)


ATTENTE = [(i / 8, garde(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': -12, 'tete': -6, 'ailes': -10, 'cuisse_p': 12, 'cuisse_l': -14, 'tibia_l': 16},
          bras('l', 170, 120, -12), bras('p', 60, 20, -12), rot=-6, x=-2)),
    (.3, P({'torse': 18, 'tete': 6, 'ailes': 14, 'cuisse_p': -30, 'tibia_p': 14, 'cuisse_l': 26, 'tibia_l': 10},
           bras('l', -4, -6, 18), bras('p', 150, 120, 18), rot=10, x=4)),
    (.62, P({'torse': 14, 'tete': 4, 'ailes': 8, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 20, 'tibia_l': 8},
            bras('l', 6, 4, 14), bras('p', 140, 110, 14), rot=8, x=3)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 16, 'tete': -12, 'ailes': -30, 'cuisse_p': -30, 'tibia_p': 50, 'cuisse_l': 30, 'tibia_l': 40},
          bras('l', 130, 100, 16), bras('p', 10, -10, 16), rot=6, y=6)),
]
DASH = [
    (0, P({'torse': 10, 'cuisse_p': -16, 'tibia_p': 30, 'cuisse_l': 10, 'tibia_l': 20},
          bras('l', 120, 90, 10), bras('p', 60, 30, 10), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 26, 'tete': -20, 'ailes': 20, 'cuisse_p': -60, 'tibia_p': 40, 'cuisse_l': 44, 'tibia_l': 20},
            bras('l', 160, 170, 26), bras('p', 10, 10, 26), rot=18, x=6, y=4)),
    (.6, P({'torse': 22, 'tete': -16, 'ailes': 16, 'cuisse_p': -50, 'tibia_p': 36, 'cuisse_l': 38, 'tibia_l': 18},
           bras('l', 156, 166, 22), bras('p', 14, 14, 22), rot=16, x=6, y=4)),
    (1, P({'torse': 6}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 30, -20), jambes=1.15, vivant=vivant, tete_course=-4,
        course_rot=12, tetes={'attente': [(0, 'normale')], 'lancer': [(.2, 'rugit'), (.7, 'normale')],
                              'charge': [(.4, 'rugit')], 'dash': [(0, 'rugit')]})
