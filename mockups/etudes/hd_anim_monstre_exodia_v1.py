# -*- coding: utf-8 -*-
# LE CINQUIÈME ET DERNIER MONSTRE DE KAIBAGRID (18/12/2026) — chapitre 9.
# Création originale en parodie, le titan, fusion de quatre :
#   - EXODIA : le corps de géant musclé, la grande coiffe d'or en éventail,
#     les bracelets d'or aux poignets et aux chevilles, les CHAÎNES brisées
#     qui pendent ;
#   - le DRAGON BLANC AUX YEUX BLEUS ULTIME : TROIS têtes de dragon blanches
#     aux yeux bleus, sur trois longs cous (celle du milieu porte la coiffe) ;
#   - RATHALOS : les grandes ailes rouges à bouts noirs, griffe au coude ;
#   - ARCEUS : l'anneau d'or à joyaux qui tourne autour de la taille, le
#     ventre gris-blanc.
# ÉNORME : dessiné en 128 x 160 (repère 48 x 60), deux fois Léon, pixels de
# même taille que tout le monde.
# Deux visages (tête du milieu) : « normale » et « rugit ».
# Ses gestes :
#   - à l'attente les TROIS TÊTES se balancent chacune à son rythme, les
#     ailes battent lentement, les chaînes se balancent ;
#   - le lancer : un grand ABATTAGE du bras, les trois têtes qui plongent ;
#   - la charge : il ouvre les ailes, croise les bras chargés de chaînes, les
#     trois têtes dressées ;
#   - le dash : un bond lourd, porté par un battement d'ailes.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MONSTRE_EXODIA_HD', 'monstre_exodia-hd-anim.donnees.js', 'monstre_exodia:128x160:normale'

BLANC = ('#ffffff', '#e6ecf4', '#c4ccdc', '#949eb4', '#363c50')
OR = ('#fff4b0', '#f2c43a', '#cc9a1c', '#8e620c', '#3a2404')
ROUGE = ('#ff9a7a', '#d23a2a', '#a8261e', '#741614', '#2a0604')
NOIR = ('#5c5868', '#2c2836', '#221e2a', '#17141e', '#07060c')
BLEU = ('#e0f8ff', '#3ab4ff', '#1a84e0', '#0e56a8', '#041a40')
FER = ('#eef0f8', '#a8aec2', '#82889c', '#585e72', '#16181e')
PEAU = ('#ffd8a0', '#d48c4c', '#ae6a34', '#7a4620', '#2e1608')    # la peau ocre d'Exodia
GEMME = ('#c0ffd8', '#2ad48a', '#14a868', '#0a7444', '#022a16')

MAT = {
    'aile': ton(*ROUGE, seuils=(.24, .56, .84), groupe='aile'),
    'bout': ton(*NOIR, seuils=(.3, .6, .86), groupe='aile'),
    'os': ton(*ROUGE, seuils=(.3, .6, .86), groupe='os'),
    'couL': ton(*BLANC, seuils=(.26, .58, .86), groupe='couL'),
    'brasB': ton(*PEAU, seuils=(.28, .58, .86), groupe='brasB'),
    'jambeB': ton(*PEAU, seuils=(.28, .58, .86), groupe='jambeB'),
    'jambeA': ton(*PEAU, seuils=(.26, .56, .86), groupe='jambeA'),
    'corps': ton(*PEAU, seuils=(.22, .54, .84), groupe='corps'),
    'ventre': ton(*BLANC, seuils=(.3, .6, .86), groupe='ventre'),
    'couM': ton(*BLANC, seuils=(.24, .56, .86), groupe='couM'),
    'or': ton(*OR, seuils=(.26, .58, .86), groupe='or'),
    'orL': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'gemme': ton(*GEMME, separe=False),
    'fer': ton(*FER, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*BLANC, seuils=(.22, .56, .84), groupe='tete'),
    'couP': ton(*BLANC, seuils=(.24, .56, .84), groupe='couP'),
    'oeil': ton(*BLEU, separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'brasA': ton(*PEAU, seuils=(.26, .56, .86), groupe='brasA'),
}
POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

BRAS = {'B': [(27.6, 25.0), (31.6, 31.4), (32.6, 37.6)],
        'A': [(17.0, 25.4), (13.0, 32.0), (14.0, 38.4)]}
JAMBE = {'B': [(25.0, 41.0), (27.0, 49.6), (27.0, 56.6)],
         'A': [(19.0, 41.0), (18.0, 49.6), (17.4, 56.6)]}


def tete_dragon(D, cx, cy, m, v='normale', k=None, oeil=None):
    """Une tête de dragon blanc : le crâne, le long museau, les cornes en
    arrière, l'œil bleu (bloc en pixels du 128)."""
    D.poly([(cx - 1.4, cy - 1.8), (cx - 6.0, cy - 4.4), (cx - 2.4, cy - 1.0)], m)            # les cornes
    D.poly([(cx - 2.0, cy - .6), (cx - 6.4, cy - 1.0), (cx - 2.4, cy + .8)], m)
    D.poly(ellipse_pts(cx, cy, 3.2, 2.6), m)
    if v == 'rugit':
        D.poly([(cx + 1.0, cy - 2.0), (cx + 7.0, cy - 1.2), (cx + 7.2, cy + .2), (cx + 1.4, cy + .6)], m)
        D.poly([(cx + 1.4, cy + .6), (cx + 7.0, cy + .4), (cx + 6.4, cy + 3.6), (cx + 1.4, cy + 2.6)], 'gueule')
        D.poly([(cx + 1.0, cy + 2.2), (cx + 6.4, cy + 3.4), (cx + 5.8, cy + 4.6), (cx + .8, cy + 3.4)], m)
    else:
        D.poly([(cx + 1.0, cy - 2.0), (cx + 7.0, cy - 1.0), (cx + 7.2, cy + .8), (cx + 1.2, cy + 2.2)], m)
        D.trait([(cx + 2.0, cy + 1.0), (cx + 6.8, cy + .4)], .3, m + ':deep')
    D.poly(ellipse_pts(cx - .8, cy - 1.2, 1.4, .7), m + ':hi')
    if oeil:
        D.motif(128, oeil[0], oeil[1], ["kkkk", " ooO", " ooo"], {'k': m + ':deep', 'o': 'oeil', 'O': 'oeil:hi'})


def chaine(D, pts):
    """Une chaîne brisée : des maillons alternés."""
    D.trait(list(pts), .5, 'fer:shade')
    for i, (x, y) in enumerate(pts):
        if i % 2: D.trait([(x - .7, y), (x + .7, y)], .9, 'fer')
        else: D.poly(ellipse_pts(x, y, .8, 1.0, 10), 'fer')
        D.px(128, [(round(x * 128 / 48) - 1, round(y * 128 / 48) - 1, 'fer:hi')])


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # les ailes de Rathalos : rouges, les bouts noirs, les os rouge sombre
    D.calque('Ailes', 'Ailes')
    D.poly([(17.4, 23.0), (9.0, 10.0), (1.4, 3.6), (2.6, 12.0), (1.0, 20.0), (4.0, 27.0), (9.6, 31.0), (15.0, 31.6)],
           'aile')
    D.poly([(29.0, 22.4), (35.0, 9.0), (44.4, 2.4), (44.6, 12.0), (43.4, 19.6), (39.0, 25.0), (31.0, 28.0)], 'aile')
    for pts in (((1.4, 3.6), (2.6, 12.0), (5.2, 8.0)), ((1.0, 20.0), (4.0, 27.0), (5.0, 21.6)),
                ((44.4, 2.4), (44.6, 12.0), (41.6, 7.0)), ((43.4, 19.6), (39.0, 25.0), (40.4, 19.4))):
        D.poly(list(pts), 'bout')
    D.trait([(17.4, 23.0), (9.0, 10.0), (1.4, 3.6)], 1.2, 'os')
    D.trait([(9.0, 10.0), (2.4, 20.0)], .6, 'os')
    D.trait([(9.0, 10.0), (7.4, 29.0)], .6, 'os')
    D.trait([(29.0, 22.4), (35.0, 9.0), (44.4, 2.4)], 1.2, 'os')
    D.trait([(35.0, 9.0), (43.6, 16.0)], .6, 'os')
    D.trait([(35.0, 9.0), (36.0, 26.0)], .6, 'os')
    D.poly([(9.0, 10.0), (8.0, 7.0), (10.4, 9.4)], 'orL')                                   # la griffe du coude
    D.poly([(35.0, 9.0), (35.0, 5.6), (36.6, 8.6)], 'orL')

    # la tête de derrière, haut à gauche
    D.calque('Cou loin', 'Cou loin')
    D.trait([(19.0, 23.0), (15.0, 16.0), (13.6, 9.6)], 3.0, 'couL')
    tete_dragon(D, 14.4, 7.4, 'couL', oeil=(38, 15))

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.0, 3.6), 'brasB')
    D.rect(30.0, 33.0, 35.0, 35.6, 'orL')                                                   # le bracelet d'or
    chaine(D, [(33.6, 36.4), (34.4, 38.2), (35.0, 40.0), (35.4, 41.8)])
    D.poly(ellipse_pts(32.8, 38.4, 2.4, 2.2), 'brasB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.4, 4.6), 'jambeB')
    D.rect(24.4, 52.0, 29.6, 54.0, 'orL')
    D.poly([(24.0, 56.0), (31.0, 56.0), (33.0, 60.0), (23.4, 60.0)], 'jambeB')
    for x in (31.0, 33.0):
        D.poly([(x - .6, 59.6), (x + 1.2, 58.6), (x + .6, 60.0)], 'orL')                    # les griffes
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.6, 4.8), 'jambeA')
    D.rect(14.8, 52.0, 20.2, 54.0, 'orL')
    D.poly([(14.4, 56.0), (21.6, 56.0), (23.6, 60.0), (13.6, 60.0)], 'jambeA')
    chaine(D, [(14.4, 54.8), (13.0, 56.0), (12.0, 57.4), (11.4, 59.0)])
    for x in (21.0, 23.0):
        D.poly([(x - .6, 59.6), (x + 1.2, 58.6), (x + .6, 60.0)], 'orL')                    # les griffes

    # le torse de titan, l'emblème d'or, l'anneau d'Arceus autour de la taille
    D.calque('Corps', 'Corps')
    anneau = ellipse_pts(23.0, 37.6, 13.4, 3.4, 40)
    D.trait([p for p in anneau if p[1] <= 37.6], 1.8, 'or')                                  # l'arc de derrière
    D.poly([(14.6, 23.0), (31.4, 22.6), (30.4, 33.0), (28.4, 42.0), (17.0, 42.0), (15.2, 33.0)], 'corps')
    D.poly([(18.6, 32.0), (26.6, 32.0), (26.0, 41.6), (19.4, 41.6)], 'ventre')              # le ventre gris d'Arceus
    for y in (34.6, 37.2, 39.6):
        D.trait([(19.4, y), (25.8, y)], .35, 'ventre:shade')
    D.poly([(19.0, 24.6), (27.0, 24.6), (23.0, 30.6)], 'or')                                # l'emblème
    D.poly(ellipse_pts(23.0, 26.6, 1.3, 1.3, 12), 'gemme')
    D.trait([(15.4, 26.0), (22.0, 29.6)], .4, 'corps:shade')
    D.trait([(30.6, 26.0), (24.0, 29.6)], .4, 'corps:shade')
    D.trait([p for p in anneau if p[1] >= 37.6], 1.8, 'or')                                  # l'arc de devant
    for (x, y) in ((10.0, 38.6), (17.0, 40.6), (29.0, 40.6), (36.0, 38.6)):
        D.poly(ellipse_pts(x, y, 1.2, 1.0, 12), 'gemme')
    D.poly([(9.8, 37.2), (7.0, 36.0), (9.4, 39.2)], 'or')                                   # les pointes de l'anneau
    D.poly([(36.2, 37.2), (39.0, 36.0), (36.6, 39.2)], 'or')
    # le cou du milieu
    D.trait([(22.6, 23.0), (24.0, 17.0), (26.4, 13.0)], 3.4, 'couM')

    # la tête du milieu, coiffée de l'éventail d'or d'Exodia
    D.calque('Tête', 'Tête')
    cx, cy = 28.0, 10.6
    for i in range(6):
        a = math.radians(-175 + i * 26)
        D.poly([(cx - 1.2, cy - .6), (cx - 1.2 + 8.0 * math.cos(a - .12), cy - .6 + 8.0 * math.sin(a - .12)),
                (cx - 1.2 + 8.6 * math.cos(a + .1), cy - .6 + 8.6 * math.sin(a + .1))], 'or')
    D.poly(ellipse_pts(cx - 1.2, cy - .6, 4.6, 3.6), 'or')
    tete_dragon(D, cx, cy, 'tete', v)
    D.trait([(cx - 3.0, cy - 2.6), (cx + 1.6, cy - 2.6)], .8, 'orL')                         # le bandeau
    D.poly(ellipse_pts(cx - .6, cy - 2.6, .6, .6, 10), 'gemme')
    k = {'k': 'tete:deep', 'o': 'oeil', 'O': 'oeil:hi', 'w': 'blanc'}
    D.motif(128, 76, 27, ["kkkkk", " oooO", " oooo", "  oo"], k)
    if v == 'rugit':
        D.motif(128, 79, 30, ["        ", " o o o o"], {'o': 'oeil:hi'})

    # la tête de devant, plus bas à droite
    D.calque('Cou pres', 'Cou pres')
    D.trait([(27.0, 26.0), (32.0, 23.6), (35.0, 20.4)], 3.2, 'couP')
    tete_dragon(D, 36.4, 18.4, 'couP', oeil=(100, 44))

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.4, 3.8), 'brasA')
    D.poly(ellipse_pts(15.4, 27.6, 2.4, 1.6), 'brasA:hi')
    D.rect(11.0, 34.4, 16.4, 37.0, 'orL')
    D.poly(ellipse_pts(14.2, 39.2, 2.6, 2.4), 'brasA')
    D.trait([(14.0, 41.0), (14.4, 42.4)], .6, 'orL')
    chaine(D, [(11.2, 37.6), (10.4, 39.4), (9.8, 41.2), (9.6, 43.0), (9.8, 44.8)])
    return D


K.monter(MOI, base=(128, 160),
         parties=['Ailes', 'Cou loin', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
                  'Cou pres', 'Bras proche'],
         visages=('rugit',), bras=BRAS, jambes=JAMBE, genou=49.6, racine=(22.6, 41.0), tete=(23.6, 20.0),
         fond=[('ailes', 'torse', (23.0, 23.0), 'Ailes'), ('cou_l', 'torse', (19.0, 23.0), 'Cou loin')],
         milieu=[('cou_p', 'torse', (27.0, 26.0), 'Cou pres')],
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')), redresser=0)
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#f2c43a', 'force': .8, 'opacite': .4}


def cache_permis(nom, dev):
    if nom in ('ailes', 'cou_l', 'cou_p'): return False
    if nom in ('torse', 'tete') and dev.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    if nom.startswith('course'): return {'ailes': 6 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'ailes': -10}
    return {}


def trois_tetes(i):
    """Image i (sur 8) : les trois têtes se balancent chacune à son rythme,
    les ailes battent lentement, le titan respire."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'cou_l': 6 * math.sin(2 * math.pi * (t + .33)), 'tete': -4 * s, 'cou_p': 6 * math.sin(2 * math.pi * (t + .66)),
              'ailes': -4 + 5 * math.sin(2 * math.pi * (t - .15)), 'torse': 1.5 * s},
             bras('l', RL[0] + 4 * s, RL[1] + 6 * s), bras('p', RP[0] - 4 * s, RP[1] - 6 * s),
             sy=1 + .012 * s, y=-.3 * s)


ATTENTE = [(i / 8, trois_tetes(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': -10, 'tete': -10, 'cou_l': -12, 'cou_p': -8, 'ailes': -12, 'cuisse_p': 10, 'cuisse_l': -8},
          bras('l', 170, 100, -10), bras('p', -110, -150, -10), rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 14, 'cou_l': 16, 'cou_p': 18, 'ailes': 8, 'cuisse_p': -16, 'cuisse_l': 14},
           bras('l', 150, 130, 12), bras('p', 0, -6, 12), rot=5, x=3)),
    (.62, P({'torse': 8, 'tete': 10, 'cou_l': 10, 'cou_p': 12, 'ailes': 4, 'cuisse_p': -12, 'cuisse_l': 10},
            bras('l', 140, 120, 8), bras('p', 10, 4, 8), rot=3, x=2)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -12, 'cou_l': -14, 'cou_p': -10, 'ailes': -18, 'cuisse_p': -8, 'tibia_p': 14,
           'cuisse_l': 10, 'tibia_l': 10},
          bras('l', -20, 160, -4), bras('p', 20, 200, -4), y=2, sx=1.03, sy=.97)),
]
DASH = [
    (0, P({'torse': 6, 'ailes': -16, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': 8, 'tibia_l': 16},
          bras('l', 100, 80), bras('p', 80, 60), y=2, sx=1.04, sy=.96)),
    (.25, P({'torse': 14, 'tete': 8, 'cou_l': 8, 'cou_p': 10, 'ailes': 16, 'cuisse_p': -30, 'tibia_p': 30,
             'cuisse_l': 24, 'tibia_l': 20}, bras('l', 140, 140, 14), bras('p', 40, 40, 14), rot=8, x=5, y=-3)),
    (.6, P({'torse': 12, 'tete': 6, 'cou_l': 6, 'cou_p': 8, 'ailes': -10, 'cuisse_p': -24, 'tibia_p': 26,
            'cuisse_l': 20, 'tibia_l': 18}, bras('l', 136, 136, 12), bras('p', 44, 44, 12), rot=7, x=5, y=-1)),
    (1, P({'torse': 3}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 40, 0), jambes=.7, vivant=vivant, course_rot=5,
        tetes={'attente': [(0, 'normale')], 'lancer': [(0, 'rugit'), (.7, 'normale')], 'charge': [(.3, 'rugit')],
               'dash': [(0, 'rugit')]})
