# -*- coding: utf-8 -*-
# DR MARIEGGBOULER HD — PROPOSITION B « le renne colosse » (18/12/2026).
# Chapitre 9, le médecin de l'Hydre d'Umbra (salle : l'infirmerie). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale en parodie, aucun sprite recopié :
#   - TONY TONY CHOPPER d'abord, dans sa forme de colosse : un renne énorme,
#     tout en fourrure brune, épaules en armoire, les grands bois en couronne,
#     le chapeau haut rose à croix blanche, les grands yeux ronds, les sabots ;
#   - le DR EGGMAN : les lunettes de soudeur relevées sur le chapeau, la
#     moustache rousse en guidon ;
#   - DR MARIO : la blouse blanche trop petite, craquée aux manches, le
#     stéthoscope, le miroir frontal ;
#   - le CHIRURGIEN DU « DOCTEUR MABOUL » : le gros nez rouge en bulbe qui
#     s'allume, la pince géante tenue comme une lance.
# Couleurs d'Umbra : le short violet, la sangle noire des lunettes.
# Parti pris : un TRIANGLE À L'ENVERS, des épaules énormes sur de petites
# jambes, la tête petite sous une couronne de bois ; palette brun chaud,
# blanc, rose, un éclat rouge au nez.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale » (les grands yeux de renne, sourcils froncés),
# « ricane » (yeux plissés, bouche ouverte) et « buzz » (le nez allumé, les
# yeux exorbités).
# Ses gestes :
#   - à l'attente il SOUFFLE comme une bête, les épaules qui montent et
#     descendent, la pince qu'il soulève comme un haltère ;
#   - le lancer : un grand CROCHET de côté, tout le buste qui tourne ;
#   - la charge : il se CABRE, les deux bras levés, le nez allumé ;
#   - le dash : il FONCE tête baissée, les bois en avant, comme un renne qui
#     charge.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

FOURRURE = ('#e8b884', '#a8693a', '#84502a', '#5a3418', '#22120a')
FOURRURE_LOIN = ('#d0a070', '#925a30', '#704222', '#4c2c12', '#1c0e06')
CREME = ('#fff4e0', '#f2d2a6', '#d8ae7c', '#a8784c', '#46280e')
BLOUSE = ('#ffffff', '#eef2fa', '#c9d2e4', '#8e98b4', '#363c58')
ROSE = ('#ffd6ea', '#ff8ec4', '#e8609e', '#b03a74', '#4a0e2c')
ROUGE = ('#ff9a8a', '#e8323a', '#b81e2e', '#78101e', '#2c040c')
ROUX = ('#ffd08a', '#f08a2a', '#c8601a', '#8a3a0e', '#341204')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
ARGENT = ('#ffffff', '#c8ccd8', '#9aa0b4', '#666c84', '#22263a')
BOIS = ('#f4dcb0', '#c89a62', '#a0763e', '#6e4c22', '#2a1a08')
VERRE = ('#fff0c0', '#ffb84a', '#e07a1a', '#9a4a0a', '#3a1404')

MAT = {
    'brasB': ton(*FOURRURE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'manB': ton(*BLOUSE, seuils=(.3, .6, .86), groupe='manB'),
    'sabotMB': ton(*NOIR, seuils=(.3, .62, .88), groupe='sabotMB'),
    'jambeB': ton(*FOURRURE_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'sabotB': ton(*NOIR, seuils=(.3, .62, .88), groupe='sabotB'),
    'jambeA': ton(*FOURRURE, seuils=(.28, .58, .86), groupe='jambeA'),
    'sabotA': ton(*NOIR, seuils=(.3, .62, .88), groupe='sabotA'),
    'corps': ton(*FOURRURE, seuils=(.22, .56, .84), groupe='corps'),
    'poitrail': ton(*CREME, seuils=(.26, .58, .86), groupe='corps'),
    'short': ton(*VIOLET, seuils=(.24, .56, .84), groupe='short'),
    'blouse': ton(*BLOUSE, seuils=(.24, .56, .84), groupe='blouse'),
    'argent': ton(*ARGENT, separe=False),
    'bois': ton(*BOIS, seuils=(.3, .6, .86), groupe='bois'),
    'tete': ton(*FOURRURE, seuils=(.2, .56, .84), groupe='tete'),
    'museau': ton(*CREME, seuils=(.26, .58, .86), groupe='tete'),
    'chapeau': ton(*ROSE, seuils=(.24, .56, .84), groupe='chapeau'),
    'croix': ton(*BLOUSE, separe=False),
    'sangle': ton(*NOIR, separe=False),
    'verre': ton(*VERRE, separe=False),
    'miroir': ton(*ARGENT, seuils=(.3, .6, .86), groupe='miroir'),
    'nez': ton(*ROUGE, seuils=(.3, .6, .86), groupe='nez'),
    'nezlum': ton('#ffffff', '#fff27a', '#ff6a4a', '#ff2a2a', '#7a0a0a', separe=False),
    'moustache': ton(*ROUX, seuils=(.26, .6, .86), groupe='moustache'),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLOUSE[1], BLOUSE[2], BLOUSE[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'brasA': ton(*FOURRURE, seuils=(.28, .6, .86), groupe='brasA'),
    'manA': ton(*BLOUSE, seuils=(.28, .6, .86), groupe='manA'),
    'sabotMA': ton(*NOIR, seuils=(.3, .62, .88), groupe='sabotMA'),
    'pince': ton(*ARGENT, seuils=(.3, .6, .86), groupe='pince'),
}

POSES = {'normale': dict(visage='normale'), 'ricane': dict(visage='ricane'), 'buzz': dict(visage='buzz')}

BRAS = {'B': [(35.6, 24.6), (38.8, 31.6), (39.4, 38.0)],
        'A': [(13.2, 25.4), (10.2, 32.8), (10.0, 39.4)]}
JAMBE = {'B': [(29.6, 46.0), (30.4, 51.6), (30.8, 55.8)],
         'A': [(19.4, 46.2), (18.4, 51.8), (17.8, 56.0)]}
TETE = (26.8, 15.6)


def sabot(D, x, y, m, k=1.0):
    D.poly([(x - 3.0 * k, y - 2.6 * k), (x + 3.0 * k, y - 2.6 * k), (x + 3.8 * k, y + 2.6 * k),
            (x - 3.4 * k, y + 2.6 * k)], m)
    D.trait([(x + .6, y - 1.0 * k), (x + .8, y + 2.6 * k)], .5, m + ':out')
    D.rect(x - 3.4 * k, y + 2.0 * k, x + 3.8 * k, y + 2.8 * k, m + ':deep')
    D.poly(ellipse_pts(x - 1.4, y - 1.2, 1.0, .6, 8), m + ':hi')


def main_sabot(D, x, y, m, k=1.0):
    """La main de renne colosse : un gros sabot fendu, en moufle."""
    D.poly(ellipse_pts(x, y, 2.8 * k, 3.0 * k), m)
    D.trait([(x + .2, y - .4), (x + .4, y + 2.8 * k)], .5, m + ':out')
    D.poly(ellipse_pts(x - 1.0, y - 1.2, .9, .7, 8), m + ':hi')


def visage(D, v):
    cx, cy = TETE
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'gueule', 't': 'blanc', 'n': 'nezlum:hi', 'N': 'nezlum:base'}
    # les grands yeux ronds de Chopper, posés sur la fourrure
    ex, ey = int((cx + 1.6) * 2), int((cy - 1.6) * 2)
    fx, fy = int((cx + 5.4) * 2), int((cy - 1.8) * 2)
    if v == 'normale':
        D.motif(96, ex - 3, ey - 5, ["kkk     ", "  kkkk  ", "        ", "  kkkk  ", " kwwkkk ", " kwwkkk ",
                                     " kkkkkk ", " kkkkkk ", "  kkkk  "], k)
        D.motif(96, fx - 2, fy - 5, ["   kkk", "  kk  ", "      ", "  kkk ", " kwkkk", " kkkkk", " kkkkk",
                                     "  kkk "], k)
    elif v == 'ricane':
        D.motif(96, ex - 2, ey - 1, ["kk   ", "  kk ", "kk  k", "     "], k)
        D.motif(96, fx - 1, fy - 1, ["  kk", "kk  ", "    "], k)
    else:
        D.motif(96, ex - 3, ey - 3, [" www  ", "wwwww ", "wwkww ", "wwwww ", " www  "], k)
        D.motif(96, fx - 1, fy - 3, [" ww ", "wwww", "wkww", "wwww", " ww "], k)
    # le museau clair, le nez rouge du docteur Maboul (allumé quand il buzze)
    nx, ny = cx + 7.4, cy + 1.6
    if v == 'buzz':
        D.poly(ellipse_pts(nx, ny, 2.8, 2.5, 20), 'nezlum:shade')
        D.poly(ellipse_pts(nx - .3, ny - .2, 2.0, 1.7, 16), 'nezlum:base')
        D.poly(ellipse_pts(nx - .8, ny - .8, .9, .7, 10), 'nezlum:hi')
        D.motif(96, int(nx * 2) + 5, int(ny * 2) - 7, ["  n ", " nN ", "n   ", "    ", "  N "], k)
    else:
        D.poly(ellipse_pts(nx, ny, 2.4, 2.2, 20), 'nez')
        D.poly(ellipse_pts(nx - .8, ny - .8, .8, .6, 8), 'nez:hi')
    bx, by = int((cx + 3.2) * 2), int((cy + 5.2) * 2)
    if v == 'normale':
        D.motif(96, bx, by, ["rtttttr", " rrrrr "], k)
    elif v == 'ricane':
        D.motif(96, bx - 1, by - 1, ["rttttttr", "rrrrrrrr", " rrrrrr ", "  rrr   "], k)
    else:
        D.motif(96, bx + 1, by, [" rrr ", "rrrrr", " rrr "], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.4, 4.8), 'brasB')
    D.poly([(33.6, 22.6), (38.6, 23.0), (41.2, 28.6), (38.0, 30.6), (34.8, 28.0)], 'manB')     # la manche craquée
    D.trait([(37.4, 30.4), (39.4, 29.0)], .5, 'manB:deep')
    main_sabot(D, 39.6, 40.0, 'sabotMB', .95)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.0, 4.4), 'jambeB')
    sabot(D, 31.0, 57.2, 'sabotB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.4, 4.6), 'jambeA')
    sabot(D, 17.8, 57.4, 'sabotA')

    # ---- le buste de colosse : fourrure, poitrail clair, blouse trop petite
    D.calque('Corps', 'Corps')
    D.poly([(12.0, 22.6), (24.0, 19.6), (37.6, 21.4), (40.0, 26.6), (34.0, 42.6), (16.0, 42.6), (9.6, 27.6)],
           'corps')
    D.poly(ellipse_pts(25.6, 31.0, 7.6, 8.4), 'poitrail')
    for (x, y) in ((22.0, 27.0), (27.4, 25.4), (24.4, 33.6), (29.6, 32.0), (21.6, 38.0), (27.0, 38.8)):
        D.trait([(x, y), (x + .8, y + 1.2)], .5, 'poitrail:shade')                    # les mèches du poitrail
    # la blouse blanche de Dr Mario, ouverte, trop petite pour le colosse
    D.poly([(10.8, 22.8), (19.0, 21.2), (18.6, 31.0), (17.4, 41.4), (13.4, 42.0), (11.0, 33.0), (9.4, 27.4)],
           'blouse')
    D.poly([(31.6, 20.8), (37.4, 21.4), (39.8, 26.6), (36.0, 38.0), (33.0, 39.0), (33.2, 30.0)], 'blouse')
    D.trait([(19.0, 21.4), (18.4, 31.0), (17.4, 41.0)], .6, 'blouse:deep')
    D.trait([(31.6, 21.0), (33.2, 30.0), (33.0, 38.6)], .6, 'blouse:deep')
    D.trait([(13.4, 36.0), (16.6, 35.8)], .4, 'blouse:shade')                             # la poche
    D.rect(14.2, 34.4, 14.8, 36.0, 'nez')                                                  # un stylo rouge
    # le stéthoscope
    D.trait([(20.6, 21.0), (20.0, 25.4), (21.8, 29.0), (24.4, 30.6)], .8, 'argent:shade')
    D.trait([(30.0, 20.8), (30.8, 25.0), (29.4, 28.8), (26.4, 30.6)], .8, 'argent:shade')
    D.trait([(25.4, 30.6), (25.6, 33.0)], .7, 'argent:shade')
    D.poly(ellipse_pts(25.6, 34.2, 1.5, 1.3, 14), 'argent')
    D.poly(ellipse_pts(25.2, 33.8, .6, .4, 8), 'argent:hi')
    # le short violet (Umbra), la ceinture noire
    D.poly([(15.4, 40.6), (34.6, 40.6), (35.8, 47.4), (26.6, 48.0), (25.0, 45.2), (23.4, 48.0), (14.0, 47.4)],
           'short')
    D.trait([(15.4, 41.0), (34.6, 41.0)], 1.0, 'sangle')
    D.trait([(15.8, 42.4), (24.0, 42.2)], .4, 'short:hi')

    # ---- la tête de renne, le chapeau, les bois en couronne
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    for sg in (-1, 1):
        bx = cx + sg * 4.0
        D.trait([(bx, 7.0), (bx + sg * 4.0, 4.4), (bx + sg * 8.2, 3.8), (bx + sg * 11.6, 1.6)], 1.8, 'bois')
        D.trait([(bx + sg * 4.4, 4.4), (bx + sg * 5.4, 1.0)], 1.4, 'bois')
        D.trait([(bx + sg * 8.4, 3.8), (bx + sg * 9.0, .8)], 1.3, 'bois')
        D.trait([(bx + sg * 8.4, 3.8), (bx + sg * 10.6, 6.2)], 1.2, 'bois')
    D.poly(ellipse_pts(cx, cy, 7.0, 6.6, 32), 'tete')
    D.poly(ellipse_pts(cx - 6.6, cy - 1.0, 2.6, 1.4, 14), 'tete')                         # l'oreille de renne
    D.poly(ellipse_pts(cx - 6.6, cy - 1.0, 1.4, .6, 8), 'museau:shade')
    D.poly(ellipse_pts(cx + 4.6, cy + 2.8, 4.4, 3.2), 'museau')                          # le museau clair
    D.poly(ellipse_pts(cx - 3.0, cy - 3.0, 1.8, 1.1), 'tete:hi')
    # le miroir frontal
    D.poly(ellipse_pts(cx - .8, cy - 4.4, 2.0, 1.9, 16), 'miroir')
    D.poly(ellipse_pts(cx - .8, cy - 4.4, .6, .6, 8), 'oeil')
    # le chapeau haut rose, la croix, les lunettes de soudeur d'Eggman relevées
    D.poly([(cx - 5.0, 9.6), (cx - 5.6, 3.4), (cx - 3.8, 1.6), (cx + 3.8, 1.6), (cx + 5.6, 3.4), (cx + 5.0, 9.6)],
           'chapeau')
    D.poly(ellipse_pts(cx, 9.6, 7.8, 1.7, 24), 'chapeau')
    D.trait([(cx - 7.4, 10.0), (cx + 7.4, 10.0)], .5, 'chapeau:deep')
    D.trait([(cx - 1.8, 2.6), (cx + 2.2, 5.6)], .9, 'croix')
    D.trait([(cx + 2.0, 2.6), (cx - 1.6, 5.6)], .9, 'croix')
    D.trait([(cx - 5.4, 7.6), (cx + 5.4, 7.4)], 1.2, 'sangle')
    for x in (cx + .6, cx + 4.6):
        D.poly(ellipse_pts(x, 7.4, 2.0, 1.9, 14), 'sangle')
        D.poly(ellipse_pts(x, 7.4, 1.4, 1.3, 12), 'verre')
        D.poly(ellipse_pts(x - .4, 7.0, .4, .3, 6), 'verre:hi')
    D.poly(ellipse_pts(cx - 3.4, 3.6, .8, 1.4, 8), 'chapeau:hi')
    # la moustache d'Eggman en guidon, sous le nez
    D.trait([(cx + 7.0, cy + 3.6), (cx + 4.0, cy + 4.2), (cx + 1.4, cy + 3.6), (cx - .6, cy + 2.0)], 2.0,
            'moustache')
    D.trait([(cx + 8.4, cy + 3.6), (cx + 11.0, cy + 3.8), (cx + 12.8, cy + 2.4), (cx + 13.2, cy + .8)], 1.8,
            'moustache')
    D.trait([(cx + 3.4, cy + 3.4), (cx + 1.0, cy + 2.8)], .5, 'moustache:hi')
    visage(D, v)

    # ---- le bras proche, la pince géante tenue comme une lance
    D.calque('Bras proche', 'Bras proche')
    D.trait([(9.6, 30.4), (9.0, 52.4)], 1.0, 'pince')
    D.trait([(10.6, 30.4), (10.4, 52.0)], 1.0, 'pince:shade')
    D.trait([(9.0, 52.4), (8.8, 54.4)], .6, 'pince:deep')
    D.trait([(10.4, 52.0), (10.6, 54.0)], .6, 'pince:deep')
    D.poly(ellipse_pts(10.0, 29.6, 1.4, 1.0, 10), 'pince')
    membre(D, BRAS['A'], (5.8, 5.0), 'brasA')
    D.poly([(10.2, 22.4), (16.4, 22.0), (17.0, 27.6), (12.6, 31.4), (8.2, 28.6)], 'manA')     # la manche craquée
    D.trait([(8.6, 28.6), (12.4, 31.0)], .5, 'manA:deep')
    D.trait([(11.4, 33.2), (10.4, 36.4)], .6, 'brasA:hi')
    main_sabot(D, 10.0, 40.0, 'sabotMA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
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
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'dr_marieggbouler_b:96x120:normale'
NOM_JS = 'DR_MARIEGGBOULER_B_HD'
SORTIE = 'dr_marieggbouler_b-hd-anim.donnees.js'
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
_avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
avant_p = lambda x, y: _avant_p(x, y) or y > 2 * 41.0           # la pince suit la main
GENOU = 103
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 44.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((26.8, 21.6)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 44.0)))
# sa traînée : le brun de sa fourrure
FANTOME = {'couleur': '#a8693a', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def souffle(i):
    """L'image i (sur 8) : il souffle comme une bête, les épaules qui montent
    et redescendent, la pince soulevée comme un haltère (le coude qui plie)."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    haut = max(0, s)
    return P({'torse': -2 * s, 'tete': 3 * s, 'cuisse_p': -3 * haut, 'tibia_p': 4 * haut, 'cuisse_l': -2 * haut,
              'tibia_l': 3 * haut},
             bras('p', RP[0] + 6 * s, RP[1] - 70 * haut), bras('l', RL[0] - 6 * s, RL[1] + 10 * s),
             y=-.8 * haut, sx=1 + .03 * haut, sy=1 + .02 * haut, decal={'tete': (0, -.6 * haut)})


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]

# Le lancer : un grand crochet de côté, le buste qui tourne tout entier.
LANCER = [
    (0, P({'torse': -12, 'tete': -6, 'cuisse_p': -6, 'tibia_p': 8, 'cuisse_l': 12},
          bras('l', 175, 120, -12), bras('p', 70, 40, -12), rot=-4, x=-3, sx=.95, sy=1.03)),
    (.3, P({'torse': 12, 'tete': 6, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 10},
           bras('l', 0, -10, 12), bras('p', 130, 110, 12), rot=6, x=4, sx=1.04, decal={'tete': (1, 0)})),
    (.65, P({'torse': 9, 'tete': 4, 'cuisse_p': -18, 'tibia_p': 10, 'cuisse_l': 14, 'tibia_l': 8},
            bras('l', 30, 40, 9), bras('p', 120, 100, 9), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : il se cabre, les deux bras levés, le nez allumé.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -10, 'tete': -6, 'cuisse_p': -10, 'tibia_p': 14, 'cuisse_l': 14, 'tibia_l': 10},
          bras('l', -60, -90, -10), bras('p', -110, -90, -10), rot=-6, y=-1, sx=1.04, sy=1.06)),
]

# Le dash : il fonce tête baissée, les bois en avant.
DASH = [
    (0, P({'torse': 8, 'tete': 10, 'cuisse_p': -12, 'tibia_p': 18, 'cuisse_l': -4, 'tibia_l': 12},
          bras('l', 120, 90, 8), bras('p', 120, 90, 8), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 18, 'tete': 22, 'cuisse_p': -40, 'tibia_p': 30, 'cuisse_l': 32, 'tibia_l': 30},
            bras('l', 150, 120, 26), bras('p', 140, 110, 26), rot=14, x=4, y=1, decal={'tete': (2, 1)})),
    (.6, P({'torse': 16, 'tete': 20, 'cuisse_p': -34, 'tibia_p': 26, 'cuisse_l': 28, 'tibia_l': 26},
           bras('l', 150, 120, 24), bras('p', 140, 110, 24), rot=12, x=5, decal={'tete': (2, 1)})),
    (1, P({'torse': 3}, *REPOS, rot=3, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.75, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=4)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'ricane')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.35, 'buzz')]
ANIMS['etourdi']['tete'] = [(0, 'buzz')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
