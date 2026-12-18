# -*- coding: utf-8 -*-
# DR MARIEGGBOULER HD — PROPOSITION C « l'œuf-mobile Maboul » (18/12/2026).
# Chapitre 9, le médecin de l'Hydre d'Umbra (salle : l'infirmerie). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale en parodie, aucun sprite recopié :
#   - le DR EGGMAN : il ne marche pas, il PILOTE sa capsule volante en forme
#     d'œuf coupé (gris acier, liseré noir et violet d'Umbra), la tuyère qui
#     crache sous lui, les deux longs bras mécaniques ;
#   - le « DOCTEUR MABOUL » : l'avant de la capsule est PEINT comme le plateau
#     du jeu, le patient chauve allongé avec ses trous (os, cœur) et son gros
#     nez rouge ; les bras mécaniques finissent en PINCES à épiler ;
#   - TONY TONY CHOPPER, fidèle (retouche du 18/12, choix du joueur) : le
#     pilote est le petit renne, petite bouille de fourrure brune, grands
#     yeux ronds, NEZ BLEU, petites oreilles, le GRAND chapeau haut rose à
#     croix blanche en X, les bois bruns qui sortent du chapeau, les sabots ;
#   - DR MARIO : la blouse blanche, le MIROIR FRONTAL accroché au chapeau, le
#     stéthoscope ; trois voyants-gélules (rouge, jaune, bleu) sur la coque.
# RETENUE le 18/12 par le joueur, sans la moustache (retirée).
# Parti pris : une silhouette LARGE et FLOTTANTE, toute la masse en bas
# (l'engin), le petit renne en haut, deux longs bras-pinces ; palette acier
# froid + jaune du plateau, le rose du chapeau en haut.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages (le pilote) : « normale » (sourire de Chopper), « ricane »
# (yeux en accents, « ehehe ») et « buzz » (yeux exorbités, bouche ouverte,
# des étincelles : ça grésille).
# Ses gestes :
#   - à l'attente la capsule FLOTTE (elle monte et descend), la flamme
#     vacille, les pinces s'ouvrent et se referment, le pilote dodeline ;
#   - le lancer : le bras-pince lointain fait la CATAPULTE par-dessus la
#     capsule, l'engin qui pique du nez ;
#   - la charge : la capsule se cabre en arrière, les pinces repliées, le
#     pilote affolé (« buzz » : on a touché le bord du plateau) ;
#   - le dash : l'engin PIQUE en avant, la flamme couchée derrière lui.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

ACIER = ('#ffffff', '#cfd4e0', '#a2a8bc', '#6c7290', '#262a40')
ACIER_LOIN = ('#e8ecf4', '#b4bacc', '#8a90a8', '#5a6080', '#1e2236')
JAUNE = ('#fff8c4', '#ffd84a', '#e8b020', '#a87410', '#442c04')
PEAU = ('#ffe4e8', '#ffb4bc', '#e88a96', '#b45a6a', '#4a1a24')
FOURRURE = ('#e8b884', '#a8693a', '#84502a', '#5a3418', '#22120a')
CREME = ('#fff4e0', '#f2d2a6', '#d8ae7c', '#a8784c', '#46280e')
BLOUSE = ('#ffffff', '#eef2fa', '#c9d2e4', '#8e98b4', '#363c58')
ROSE = ('#ffd6ea', '#ff8ec4', '#e8609e', '#b03a74', '#4a0e2c')
ROUGE = ('#ff9a8a', '#e8323a', '#b81e2e', '#78101e', '#2c040c')
ROUX = ('#ffd08a', '#f08a2a', '#c8601a', '#8a3a0e', '#341204')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
BLEU = ('#e6f6ff', '#8ed0ff', '#4c9ae0', '#2a5ea8', '#0c1e44')
FEU = ('#ffffff', '#fff27a', '#ffb02a', '#ff5a1a', '#7a1a04')

MAT = {
    'flamme': ton(*FEU, seuils=(.3, .6, .86), separe=False),
    'tuyere': ton(*NOIR, seuils=(.3, .6, .86), groupe='tuyere'),
    'brasB': ton(*ACIER, seuils=(.3, .6, .86), groupe='brasB'),
    'jointB': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasB'),
    'pinceB': ton(*ACIER, seuils=(.3, .6, .86), groupe='pinceB'),
    'coque': ton(*ACIER, seuils=(.2, .54, .84), groupe='coque'),
    'bord': ton(*NOIR, seuils=(.3, .6, .86), groupe='bord'),
    'violet': ton(*VIOLET, separe=False),
    'plateau': ton(*JAUNE, seuils=(.24, .56, .84), groupe='plateau'),
    'patient': ton(*ROSE, seuils=(.26, .58, .86), groupe='patient'),
    'trou': ton(*NOIR, separe=False),
    'os': ton(*BLOUSE, separe=False),
    'pilR': ton(*ROUGE, separe=False),
    'pilJ': ton(*JAUNE, separe=False),
    'pilB': ton(*BLEU, separe=False),
    'blouse': ton(*BLOUSE, seuils=(.24, .56, .84), groupe='blouse'),
    'argent': ton(*ACIER, separe=False),
    'bois': ton('#f4dcb0', '#c89a62', '#a0763e', '#6e4c22', '#2a1a08', seuils=(.3, .6, .86), groupe='bois'),
    'tete': ton(*FOURRURE, seuils=(.2, .56, .84), groupe='tete'),
    'museau': ton(*CREME, seuils=(.26, .58, .86), groupe='tete'),
    'chapeau': ton(*ROSE, seuils=(.24, .56, .84), groupe='chapeau'),
    'croix': ton(*BLOUSE, separe=False),
    'miroir': ton(*ACIER, seuils=(.3, .6, .86), groupe='miroir'),
    'nez': ton(*ROUGE, seuils=(.3, .6, .86), groupe='nez'),
    'nezlum': ton('#ffffff', '#fff27a', '#ff6a4a', '#ff2a2a', '#7a0a0a', separe=False),
    'nezbleu': ton(*BLEU, seuils=(.3, .6, .86), groupe='nezbleu'),
    'sabot': ton(*NOIR, seuils=(.3, .6, .86), groupe='sabot'),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLOUSE[1], BLOUSE[2], BLOUSE[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'manette': ton(*NOIR, separe=False),
    'brasA': ton(*ACIER, seuils=(.28, .6, .86), groupe='brasA'),
    'jointA': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasA'),
    'pinceA': ton(*ACIER, seuils=(.3, .6, .86), groupe='pinceA'),
}

POSES = {'normale': dict(visage='normale'), 'ricane': dict(visage='ricane'), 'buzz': dict(visage='buzz')}

BRAS = {'B': [(37.4, 37.0), (41.0, 42.4), (40.2, 48.2)],
        'A': [(12.0, 37.6), (8.0, 43.6), (9.4, 49.6)]}
TETE = (24.8, 22.4)
CAPSULE = (25.0, 40.6, 14.4, 11.6)


def oeuf(cx, cy, rx, ry, n=48):
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        s = math.sin(a)
        pts.append((cx + rx * (1 + .12 * s) * math.cos(a), cy + ry * s))
    return pts


def bras_meca(D, pts, m, j, pince, k=1.0):
    """Un bras mécanique : deux tiges, des rotules noires, la pince au bout."""
    D.trait(pts[:2], 2.0 * k, m)
    D.trait(pts[1:], 1.8 * k, m)
    D.trait([pts[0], pts[1]], .5, m + ':hi')
    for p in pts[:2]:
        D.poly(ellipse_pts(p[0], p[1], 1.7 * k, 1.7 * k, 14), j)
        D.poly(ellipse_pts(p[0] - .5, p[1] - .5, .5, .5, 6), j + ':hi')
    x, y = pts[2]
    D.poly(ellipse_pts(x, y, 1.6 * k, 1.4 * k, 12), j)
    # la pince à épiler du docteur Maboul : deux branches qui s'écartent
    D.trait([(x - .4, y + .8), (x - 1.6, y + 5.6)], .9, pince)
    D.trait([(x + .6, y + .8), (x + 1.8, y + 5.4)], .9, pince + ':shade')
    D.trait([(x - 1.6, y + 5.6), (x - 1.2, y + 6.4)], .5, pince + ':deep')
    D.trait([(x + 1.8, y + 5.4), (x + 1.4, y + 6.2)], .5, pince + ':deep')


def visage(D, v):
    """Le visage de Chopper, de trois quarts vers la droite, en pixels."""
    cx, cy = TETE
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'gueule', 't': 'blanc', 'n': 'nezlum:hi', 'N': 'nezlum:base'}
    ex, ey = int((cx + .6) * 2), int((cy - 1.0) * 2)
    fx, fy = int((cx + 4.4) * 2), int((cy - 1.2) * 2)
    if v == 'normale':
        # les grands yeux ronds noirs, le reflet blanc en haut
        D.motif(96, ex - 2, ey - 3, [" kkk ", "kkwwk", "kkwkk", "kkkkk", "kkkkk", " kkk "], k)
        D.motif(96, fx - 1, fy - 3, [" kk ", "kwwk", "kkkk", "kkkk", "kkkk", " kk "], k)
    elif v == 'ricane':
        D.motif(96, ex - 2, ey - 1, ["  k  ", " k k ", "k   k"], k)
        D.motif(96, fx - 1, fy - 1, [" kk ", "k  k"], k)
    else:
        D.motif(96, ex - 3, ey - 4, [" www ", "wwwww", "wwkww", "wwkww", "wwwww", " www "], k)
        D.motif(96, fx - 1, fy - 4, [" ww ", "wwww", "wkkw", "wwww", " ww "], k)
        # les étincelles : ça grésille
        D.motif(96, int((cx + 7.6) * 2), int((cy - 4.0) * 2), ["  n ", " nN ", "n   ", "    ", "  N "], k)
        D.motif(96, int((cx - 6.4) * 2), int((cy - 3.0) * 2), [" n", "N ", "  ", "n "], k)
    # le petit nez BLEU de Chopper, au bout du museau
    D.poly(ellipse_pts(cx + 6.0, cy + 1.6, 1.5, 1.2, 14), 'nezbleu')
    D.poly(ellipse_pts(cx + 5.6, cy + 1.2, .5, .4, 6), 'nezbleu:hi')
    bx, by = int((cx + 3.0) * 2), int((cy + 3.4) * 2)
    if v == 'normale':
        D.motif(96, bx, by, ["r   r", " rrr "], k)
    elif v == 'ricane':
        D.motif(96, bx - 1, by, ["rrrrrr", "rtrrtr", " rrrr "], k)
    else:
        D.motif(96, bx, by - 1, [" rrr ", "rrrrr", "rrrrr", " rrr "], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- la tuyère et sa flamme, sous la capsule
    D.calque('Flamme', 'Flamme')
    D.poly([(21.0, 51.0), (27.6, 51.0), (27.0, 53.2), (21.6, 53.2)], 'tuyere')
    D.poly([(21.4, 53.0), (27.2, 53.0), (26.4, 56.4), (24.4, 59.4), (22.4, 56.4)], 'flamme')
    D.poly([(22.6, 53.0), (26.0, 53.0), (25.4, 55.6), (24.4, 57.2), (23.4, 55.6)], 'flamme:base')
    D.poly([(23.4, 53.0), (25.2, 53.0), (24.8, 54.6), (24.0, 54.6)], 'flamme:hi')

    D.calque('Bras lointain', 'Bras lointain')
    bras_meca(D, BRAS['B'], 'brasB', 'jointB', 'pinceB', .9)

    # ---- la capsule en œuf coupé, l'avant peint en plateau de Maboul
    D.calque('Corps', 'Corps')
    cx, cy, rx, ry = CAPSULE
    haut = cy - ry + 3.0                         # le bord de l'habitacle
    coque = [(p[0], max(p[1], haut)) for p in oeuf(cx, cy, rx, ry)]
    D.poly(coque, 'coque')
    D.trait([(cx - rx + .8, haut), (cx + rx - .6, haut)], 1.6, 'bord')                 # le rebord noir
    D.trait([(cx - rx + 1.0, haut + 1.3), (cx + rx - 1.0, haut + 1.3)], .6, 'violet')  # le liseré d'Umbra
    D.poly(ellipse_pts(cx - 8.6, cy - 1.0, 2.0, 4.6), 'coque:hi')
    # le plateau du docteur Maboul, à l'avant
    pl = [(19.6, 35.4), (37.8, 35.0), (37.4, 46.0), (33.6, 49.0), (21.6, 49.2), (19.0, 45.4)]
    D.poly(pl, 'plateau')
    D.trait(pl + [pl[0]], .5, 'plateau:deep')
    # le patient chauve, allongé sur le dos, la tête à droite (bras en croix)
    D.trait([(22.4, 39.6), (19.8, 37.4)], 1.1, 'patient')                               # les jambes écartées
    D.trait([(22.4, 43.0), (19.8, 45.6)], 1.1, 'patient')
    D.trait([(27.6, 39.0), (28.4, 36.0)], 1.0, 'patient')                               # les bras en croix
    D.trait([(27.6, 43.4), (28.4, 46.6)], 1.0, 'patient')
    D.poly([(21.6, 39.0), (29.4, 38.8), (29.6, 43.8), (21.8, 44.0)], 'patient')        # le torse
    D.rect(29.2, 40.4, 30.6, 42.2, 'patient')                                           # le cou
    D.poly(ellipse_pts(33.0, 41.2, 3.2, 3.2, 22), 'patient')                            # la tête
    D.poly(ellipse_pts(32.2, 39.6, .9, .6, 8), 'patient:hi')
    D.motif(96, 64, 78, ["k k", "   ", "   ", "k  ", " kk"], {'k': 'trou'})          # les yeux, le sourire
    D.trait([(34.6, 38.2), (35.4, 37.2)], .3, 'trou')                                   # trois cheveux
    D.trait([(33.4, 38.0), (33.6, 36.8)], .3, 'trou')
    # les trous de l'opération : l'os, le cœur, la pomme d'Adam
    D.poly(ellipse_pts(24.0, 41.4, 1.4, 1.0, 12), 'trou')
    D.trait([(23.4, 41.4), (24.6, 41.4)], .5, 'os')
    D.poly(ellipse_pts(27.4, 41.4, 1.1, 1.0, 12), 'trou')
    D.poly(ellipse_pts(27.4, 41.4, .6, .5, 8), 'pilR')
    # son gros nez rouge (celui du plateau ne s'allume pas : c'est le pilote qui buzze)
    D.poly(ellipse_pts(36.2, 41.4, 1.4, 1.3, 14), 'nez')
    D.poly(ellipse_pts(35.8, 41.0, .5, .4, 6), 'nez:hi')
    # les trois voyants-gélules de Dr Mario, sur le flanc
    for x, m in ((13.0, 'pilR'), (15.4, 'pilJ'), (17.6, 'pilB')):
        D.poly(ellipse_pts(x, 41.4, .9, 1.5, 12), m)
        D.poly(ellipse_pts(x - .2, 40.8, .4, .5, 6), m + ':hi')
    D.trait([(13.0, 47.8), (33.0, 49.8)], .5, 'coque:deep')

    # ---- le pilote : Chopper en blouse de Dr Mario, dans l'habitacle
    D.calque('Tête', 'Tête')
    tx, ty = TETE
    # le buste : la blouse ouverte, le poitrail de fourrure, le stéthoscope,
    # les sabots sur les manettes
    D.poly([(15.6, 31.8), (17.4, 28.4), (20.6, 27.0), (29.0, 27.0), (32.2, 28.4), (33.6, 31.8)], 'blouse')
    D.poly([(22.0, 27.0), (27.6, 27.0), (26.6, 31.8), (23.0, 31.8)], 'tete')
    D.trait([(22.0, 27.2), (22.8, 31.6)], .7, 'violet')
    D.trait([(27.6, 27.2), (26.8, 31.6)], .7, 'violet')
    D.trait([(21.6, 27.4), (21.4, 29.6), (23.6, 31.0)], .6, 'argent:shade')
    D.trait([(28.0, 27.4), (28.2, 29.6), (26.0, 31.0)], .6, 'argent:shade')
    D.poly(ellipse_pts(24.8, 31.0, .9, .8, 10), 'argent')
    D.trait([(19.6, 31.8), (19.2, 29.2)], .8, 'manette')
    D.trait([(30.4, 31.8), (30.6, 29.2)], .8, 'manette')
    D.poly(ellipse_pts(19.2, 28.8, 1.0, 1.0, 10), 'pilR')
    D.poly(ellipse_pts(30.6, 28.8, 1.0, 1.0, 10), 'pilB')
    D.poly(ellipse_pts(18.4, 30.4, 1.6, 1.3, 12), 'sabot')                             # les sabots-mains
    D.poly(ellipse_pts(31.4, 30.4, 1.6, 1.3, 12), 'sabot')
    D.trait([(18.4, 29.4), (18.4, 31.6)], .4, 'sabot:out')
    D.trait([(31.4, 29.4), (31.4, 31.6)], .4, 'sabot:out')
    # la petite bouille ronde de fourrure brune, les petites oreilles
    D.poly(ellipse_pts(tx, ty, 6.6, 5.8, 32), 'tete')
    D.poly([(tx - 5.4, ty - 2.6), (tx - 9.6, ty - 2.0), (tx - 10.2, ty - .8), (tx - 5.6, ty + .2)], 'tete')   # l'oreille
    D.poly([(tx - 6.0, ty - 1.8), (tx - 9.0, ty - 1.4), (tx - 6.2, ty - .4)], 'museau:shade')
    D.poly(ellipse_pts(tx + 2.0, ty + 1.2, 5.0, 4.6, 28), 'museau')                       # la face claire
    D.poly(ellipse_pts(tx + 4.4, ty + 2.6, 2.6, 1.8), 'museau:hi')
    D.poly(ellipse_pts(tx - 2.6, ty - 2.0, 1.8, 1.0), 'tete:hi')
    # les bois bruns, qui sortent des deux côtés du chapeau
    for sg, bx in ((-1, tx - 6.4), (1, tx + 6.4)):
        D.trait([(bx, 12.6), (bx + sg * 2.6, 11.0), (bx + sg * 5.2, 10.4), (bx + sg * 6.6, 8.2)], 1.5, 'bois')
        D.trait([(bx + sg * 2.4, 11.0), (bx + sg * 2.8, 8.0)], 1.2, 'bois')
        D.trait([(bx + sg * 5.2, 10.4), (bx + sg * 7.2, 12.0)], 1.1, 'bois')
    # le GRAND chapeau haut rose, la croix blanche en X, le bandeau
    D.poly([(tx - 6.6, 16.8), (tx - 7.2, 8.6), (tx - 6.4, 5.4), (tx - 3.4, 4.2), (tx + 3.4, 4.2), (tx + 6.4, 5.4),
            (tx + 7.2, 8.6), (tx + 6.6, 16.8)], 'chapeau')
    D.poly(ellipse_pts(tx, 16.8, 9.2, 1.9, 26), 'chapeau')
    D.trait([(tx - 8.8, 17.4), (tx + 8.8, 17.4)], .6, 'chapeau:deep')
    D.trait([(tx - 6.6, 14.6), (tx + 6.6, 14.6)], 1.2, 'chapeau:shade')               # le bandeau
    D.trait([(tx - 2.2, 7.4), (tx + 3.0, 12.4)], 1.4, 'croix')                           # la croix en X
    D.trait([(tx + 3.0, 7.4), (tx - 2.2, 12.4)], 1.4, 'croix')
    D.poly(ellipse_pts(tx - 4.6, 8.0, 1.0, 2.2, 10), 'chapeau:hi')
    # le miroir frontal de Dr Mario, accroché au bandeau du chapeau
    D.poly(ellipse_pts(tx + 5.2, 14.4, 2.2, 2.1, 16), 'miroir')
    D.poly(ellipse_pts(tx + 5.2, 14.4, .6, .6, 8), 'oeil')
    D.poly(ellipse_pts(tx + 4.5, 13.7, .6, .5, 6), 'miroir:hi')
    visage(D, v)

    D.calque('Bras proche', 'Bras proche')
    bras_meca(D, BRAS['A'], 'brasA', 'jointA', 'pinceA')
    return D


PARTIES = ['Flamme', 'Bras lointain', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)
BASE = (96, 120)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION — la capsule est le « torse », le pilote la « tête » ;
# il n'a pas de jambes (les angles de jambes des poses communes sont ignorés).
# ---------------------------------------------------------------------------
CLE = 'dr_marieggbouler_c:96x120:normale'
NOM_JS = 'DR_MARIEGGBOULER_C_HD'
SORTIE = 'dr_marieggbouler_c-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'ricane': 'ricane', 'buzz': 'buzz'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
_al = lambda x, y: avant_l(x, y) or y > 2 * 45.0               # la pince suit l'avant-bras
_ap = lambda x, y: avant_p(x, y) or y > 2 * 46.0
TOUT = lambda x, y: True

PIECES = [
    ('flamme',        'torse',        U((24.4, 52.0)), 'Flamme',        TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not _al(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   _al),
    ('torse',         'bassin',       U((25.0, 44.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((24.6, 32.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not _ap(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     _ap),
]
RACINE = ('bassin', U((25.0, 44.0)))
# sa traînée : l'acier de la capsule
FANTOME = {'couleur': '#cfd4e0', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith('bras_p'): return False
    return True


def vivant(nom, t):
    """La flamme qui vacille, couchée en arrière quand il file."""
    if nom.startswith('attente'): return {'flamme': 8 * math.sin(6 * math.pi * t)}
    if nom.startswith('course'): return {'flamme': 30 + 6 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'flamme': 50}
    if nom == 'etourdi': return {'flamme': 20 * math.sin(2 * math.pi * t)}
    return {'flamme': 4}


def P(*morceaux, **champs):
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def flotte(i):
    """L'image i (sur 8) : la capsule flotte, les pinces s'ouvrent et se
    referment (les avant-bras qui battent), le pilote dodeline."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    c = math.cos(2 * math.pi * t)
    return P({'tete': 5 * c, 'flamme': 8 * math.sin(6 * math.pi * t)},
             bras('p', RP[0] + 10 * s, RP[1] - 22 * s), bras('l', RL[0] - 10 * s, RL[1] + 22 * s),
             y=-1.6 * s - 1, rot=2 * c)


ATTENTE = [(i / 8, flotte(i)) for i in range(8)]

# Le lancer : le bras-pince lointain fait la catapulte par-dessus la capsule.
LANCER = [
    (0, P({'tete': -8}, bras('l', -150, -110), bras('p', 60, 120), rot=-8, x=-2, y=-1)),
    (.3, P({'tete': 10, 'flamme': 30}, bras('l', 10, 20), bras('p', 140, 120), rot=12, x=4, y=-2,
           decal={'tete': (1, 0)})),
    (.65, P({'tete': 6, 'flamme': 20}, bras('l', 30, 50), bras('p', 130, 110), rot=7, x=3, y=-2)),
    (1, P({}, *REPOS, y=-1)),
]

# La charge : la capsule se cabre en arrière, les pinces repliées.
CHARGE = [
    (0, P({}, *REPOS, y=-1)),
    (1, P({'tete': 10, 'flamme': -20}, bras('l', -80, -150), bras('p', -100, -30), rot=-12, y=-3, x=-1)),
]

# Le dash : l'engin pique en avant, la flamme couchée derrière.
DASH = [
    (0, P({'tete': -6}, bras('l', 140, 160), bras('p', 150, 170), rot=6, y=-1)),
    (.25, P({'tete': -14}, bras('l', 170, 175), bras('p', 175, 178), rot=24, x=5, y=-2)),
    (.6, P({'tete': -10}, bras('l', 165, 170), bras('p', 170, 175), rot=18, x=6, y=-2)),
    (1, P({}, *REPOS, rot=4, x=2, y=-1)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.5, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=10)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale'), (.5, 'ricane'), (.75, 'normale')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale'), (.5, 'ricane'), (.75, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'ricane')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.35, 'buzz')]
ANIMS['etourdi']['tete'] = [(0, 'buzz')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
