# -*- coding: utf-8 -*-
# DR MARIEGGBOULER HD — PROPOSITION A « l'œuf en blouse » (18/12/2026).
# Chapitre 9, le médecin de l'Hydre d'Umbra (salle : l'infirmerie). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale en parodie, aucun sprite recopié :
#   - le DR EGGMAN d'abord : le corps en ŒUF dans la veste rouge, les jambes
#     maigres en pantalon noir, le crâne chauve, les lunettes rondes teintées
#     de bleu, l'ÉNORME moustache rousse qui déborde des deux côtés ;
#   - DR MARIO : la blouse blanche ouverte, le miroir frontal sur son bandeau,
#     le stéthoscope au cou, trois gélules dans la poche de poitrine ;
#   - le CHIRURGIEN DU « DOCTEUR MABOUL » : le gros NEZ ROUGE en bulbe, qui
#     s'allume et grésille quand on le touche ; la grande pince à épiler ;
#   - TONY TONY CHOPPER : le chapeau haut rose à croix blanche, les bois de
#     renne qui le traversent, les sabots au bout des jambes.
# Couleurs d'Umbra : la doublure violette de la blouse, le pantalon noir.
# Parti pris : une silhouette d'ŒUF large en bas, sur deux pattes de héron ;
# palette rouge Eggman + blanc de blouse, le rose du chapeau en haut.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale » (sourire en dents sous la moustache), « ricane »
# (yeux plissés, bouche grande ouverte) et « buzz » (le nez allumé qui
# grésille, les yeux en spirale : on a raté l'opération).
# Ses gestes :
#   - à l'attente il se FROTTE LES MAINS en ricanant, le ventre-œuf qui
#     sautille, la pince qui claque ;
#   - le lancer : le bras lointain monte au-dessus de la tête et JETTE la
#     gélule par en haut, façon docteur qui distribue les pilules ;
#   - la charge : le nez S'ALLUME, il se recroqueville et tremble, la pince
#     levée ;
#   - le dash : il TROTTINE penché en avant sur ses sabots, les mains dans le
#     dos, la moustache au vent.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

BLOUSE = ('#ffffff', '#eef2fa', '#c9d2e4', '#8e98b4', '#363c58')
ROUGE = ('#ff9a8a', '#e8323a', '#b81e2e', '#78101e', '#2c040c')
ROSE = ('#ffd6ea', '#ff8ec4', '#e8609e', '#b03a74', '#4a0e2c')
PEAU = ('#fff0dc', '#ffc9a0', '#e89e74', '#b46a48', '#4a2214')
ROUX = ('#ffd08a', '#f08a2a', '#c8601a', '#8a3a0e', '#341204')
BLEU = ('#e6f6ff', '#8ed0ff', '#4c9ae0', '#2a5ea8', '#0c1e44')
BRUN = ('#d8a878', '#9a6236', '#76461e', '#4e2c10', '#1e0e04')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
ARGENT = ('#ffffff', '#c8ccd8', '#9aa0b4', '#666c84', '#22263a')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')

MAT = {
    'brasB': ton(*ROUGE, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*ARGENT[:1] + BLOUSE[1:], seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'sabotB': ton(*BRUN, seuils=(.3, .62, .88), groupe='sabotB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'sabotA': ton(*BRUN, seuils=(.3, .62, .88), groupe='sabotA'),
    'blouse': ton(*BLOUSE, seuils=(.22, .56, .84), groupe='blouse'),
    'veste': ton(*ROUGE, seuils=(.22, .56, .84), groupe='veste'),
    'pantalon': ton(*NOIR, seuils=(.26, .58, .86), groupe='pantalon'),
    'doublure': ton(*VIOLET, separe=False),
    'or': ton(*OR, separe=False),
    'argent': ton(*ARGENT, separe=False),
    'pilR': ton(*ROUGE, separe=False),
    'pilJ': ton(*OR, separe=False),
    'pilB': ton(*BLEU, separe=False),
    'bois': ton(*BRUN, seuils=(.3, .6, .86), groupe='bois'),
    'peau': ton(*PEAU, seuils=(.2, .56, .84), groupe='peau'),
    'chapeau': ton(*ROSE, seuils=(.24, .56, .84), groupe='chapeau'),
    'croix': ton(*BLOUSE, separe=False),
    'miroir': ton(*ARGENT, seuils=(.3, .6, .86), groupe='miroir'),
    'verre': ton(*BLEU, separe=False),
    'nez': ton(*ROUGE, seuils=(.3, .6, .86), groupe='nez'),
    'nezlum': ton('#ffffff', '#fff27a', '#ff6a4a', '#ff2a2a', '#7a0a0a', separe=False),
    'moustache': ton(*ROUX, seuils=(.26, .6, .86), groupe='moustache'),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLOUSE[1], BLOUSE[2], BLOUSE[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'brasA': ton(*ROUGE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*ARGENT[:1] + BLOUSE[1:], seuils=(.28, .6, .88), groupe='gantA'),
    'pince': ton(*ARGENT, seuils=(.3, .6, .86), groupe='pince'),
}

POSES = {'normale': dict(visage='normale'), 'ricane': dict(visage='ricane'), 'buzz': dict(visage='buzz')}

BRAS = {'B': [(32.4, 27.6), (35.6, 33.4), (36.4, 39.2)],
        'A': [(15.8, 28.0), (13.0, 34.0), (12.6, 40.0)]}
JAMBE = {'B': [(27.4, 46.6), (28.0, 51.8), (28.4, 56.2)],
         'A': [(20.8, 46.8), (20.2, 52.0), (19.8, 56.4)]}
TETE = (26.0, 16.6)


def oeuf(cx, cy, rx, ry, n=44):
    """Un œuf : plus large en bas qu'en haut."""
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        s = math.sin(a)
        pts.append((cx + rx * (1 + .16 * s) * math.cos(a), cy + ry * s))
    return pts


def sabot(D, x, y, m):
    D.poly([(x - 2.6, y - 2.4), (x + 2.8, y - 2.4), (x + 3.6, y + 2.6), (x - 3.0, y + 2.6)], m)
    D.trait([(x + .6, y - 1.0), (x + .8, y + 2.6)], .5, m + ':out')
    D.rect(x - 3.0, y + 2.0, x + 3.6, y + 2.8, m + ':deep')
    D.poly(ellipse_pts(x - 1.2, y - 1.2, .9, .6, 8), m + ':hi')


def gant(D, x, y, m, k=1.0):
    D.poly(ellipse_pts(x, y, 2.6 * k, 2.4 * k), m)
    D.rect(x - 2.6 * k, y - 3.4 * k, x + 2.6 * k, y - 1.8 * k, m)
    D.trait([(x - 2.6 * k, y - 1.8 * k), (x + 2.6 * k, y - 1.8 * k)], .35, m + ':shade')
    D.poly(ellipse_pts(x - .8, y - .6, .9, .6, 8), m + ':hi')


def visage(D, v):
    """Le visage : lunettes, nez, bouche, en unités (sur la tête)."""
    cx, cy = TETE
    # les lunettes rondes d'Eggman, teintées de bleu (le verre lointain plus petit)
    for (x, y, r) in ((cx + 2.8, cy - .4, 2.1), (cx + 7.0, cy - .6, 1.5)):
        D.poly(ellipse_pts(x, y, r + .45, r + .45, 16), 'argent:deep')
        D.poly(ellipse_pts(x, y, r, r, 16), 'verre:hi' if v == 'buzz' else 'verre:base')
        D.poly(ellipse_pts(x - r * .35, y - r * .4, r * .35, r * .25, 8), 'blanc')
    D.trait([(cx + 4.9, cy - .6), (cx + 5.5, cy - .7)], .5, 'argent:deep')
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'gueule', 't': 'blanc', 'n': 'nezlum:hi', 'N': 'nezlum:base',
         'o': 'nezlum:shade', 'R': 'nezlum:deep'}
    # les yeux derrière les verres
    ex, ey = int((cx + 2.8) * 2), int((cy - .4) * 2)
    fx, fy = int((cx + 7.0) * 2), int((cy - .6) * 2)
    if v == 'normale':
        D.motif(96, ex - 1, ey - 1, ["kk", "kk", " k"], k)
        D.motif(96, fx - 1, fy - 1, ["kk", "k "], k)
        D.motif(96, ex - 3, ey - 6, ["kkk   ", "   kkk"], k)                            # les sourcils froncés
        D.motif(96, fx - 2, fy - 5, ["kkk", "   "], k)
    elif v == 'ricane':
        D.motif(96, ex - 2, ey, ["k   k", " kkk "], k)
        D.motif(96, fx - 1, fy, ["k  k", " kk "], k)
    else:
        D.motif(96, ex - 2, ey - 2, ["kkkk", "k  k", "k kk", "k   "], k)                 # la spirale
        D.motif(96, fx - 1, fy - 1, ["kkk", "k k", "kk "], k)
    # le gros NEZ ROUGE du docteur Maboul, en bulbe ; allumé quand il « buzze »
    nx, ny = cx + 7.6, cy + 2.8
    if v == 'buzz':
        D.poly(ellipse_pts(nx, ny, 3.0, 2.7, 20), 'nezlum:shade')
        D.poly(ellipse_pts(nx - .3, ny - .2, 2.2, 1.9, 16), 'nezlum:base')
        D.poly(ellipse_pts(nx - .9, ny - .9, 1.0, .8, 10), 'nezlum:hi')
        # les étincelles qui grésillent autour
        D.motif(96, int(nx * 2) + 6, int(ny * 2) - 7, ["  n ", " nN ", "n   ", "    ", "  N "], k)
        D.motif(96, int(nx * 2) - 2, int(ny * 2) - 10, ["N n"], k)
    else:
        D.poly(ellipse_pts(nx, ny, 2.6, 2.4, 20), 'nez')
        D.poly(ellipse_pts(nx - .9, ny - .9, .8, .6, 8), 'nez:hi')
    # la bouche, sous la moustache
    bx, by = int((cx + 3.4) * 2), int((cy + 6.4) * 2)
    if v == 'normale':
        D.motif(96, bx, by, ["rtktktktr", " rrrrrrr "], k)
    elif v == 'ricane':
        D.motif(96, bx - 1, by - 1, ["rttttttttr", "rrrrrrrrrr", " rrrrrrrr ", "  rrrrr   "], k)
    else:
        D.motif(96, bx + 1, by, [" rrrrr ", "rtrtrtr", " rrrrr "], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.4, 3.0), 'brasB')
    D.trait([(35.9, 37.6), (36.6, 39.0)], 2.6, 'gantB:shade')
    gant(D, 36.6, 41.2, 'gantB', .9)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (2.4, 2.0), 'jambeB')
    sabot(D, 28.6, 57.4, 'sabotB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (2.6, 2.2), 'jambeA')
    sabot(D, 19.8, 57.6, 'sabotA')

    # ---- le corps en œuf : la veste rouge d'Eggman, la blouse ouverte devant
    D.calque('Corps', 'Corps')
    # les pans de la blouse, derrière, qui tombent jusqu'aux cuisses
    D.poly(oeuf(24.4, 38.0, 13.0, 13.4), 'blouse')
    D.poly(oeuf(24.4, 37.6, 11.2, 12.4), 'veste')
    # le bas de l'œuf : le pantalon noir
    D.poly([(p[0], max(p[1], 45.2)) for p in oeuf(24.4, 37.6, 11.2, 12.4)], 'pantalon')
    D.trait([(13.4, 45.2), (35.4, 45.2)], 1.4, 'pantalon:deep')                          # la ceinture
    D.rect(23.6, 44.6, 25.8, 46.0, 'or')
    # la veste : les boutons dorés, le col
    for y in (31.4, 35.4, 39.4):
        D.poly(ellipse_pts(28.0, y, .8, .8, 10), 'or')
    D.trait([(26.6, 26.6), (28.4, 43.6)], .4, 'veste:deep')
    # la blouse blanche ouverte : un pan proche (à gauche), un pan lointain
    def bord(v, pts):
        for (u0, v0), (u1, v1) in zip(pts, pts[1:]):
            if v0 <= v <= v1: return u0 + (u1 - u0) * (v - v0) / (v1 - v0 or 1)
        return pts[-1][0] if v > pts[-1][1] else pts[0][0]
    PROCHE = [(21.8, 24.6), (20.8, 32.0), (20.4, 40.0), (21.0, 51.6)]
    LOIN = [(31.2, 24.6), (32.4, 32.0), (33.2, 40.0), (33.0, 51.6)]
    def blouse(u, v):
        if u < bord(v, PROCHE) or u > bord(v, LOIN): return 'blouse'
        return None
    D.poly(oeuf(24.4, 38.0, 13.0, 13.4), blouse)
    D.trait(PROCHE[:3] + [(20.6, 46.0)], .9, 'doublure')                               # la doublure d'Umbra
    D.trait(LOIN[:3] + [(33.2, 45.0)], .8, 'doublure')
    D.poly(ellipse_pts(13.6, 33.0, 1.2, 3.6), 'blouse:hi')
    # la poche de poitrine et ses trois gélules (rouge, jaune, bleue)
    D.rect(31.6 + 2.4, 36.0, 36.0, 39.6, 'blouse:shade')
    D.trait([(34.0, 36.0), (36.0, 36.0)], .4, 'blouse:deep')
    for x, m in ((34.4, 'pilR'), (35.6, 'pilJ')):
        D.rect(x - .4, 34.0, x + .4, 36.0, m)
        D.rect(x - .4, 33.8, x + .4, 34.8, m + ':hi')
    # le col de la veste, sous le menton
    D.poly([(20.2, 24.6), (32.0, 24.6), (30.2, 27.6), (22.0, 27.6)], 'veste:shade')
    # le stéthoscope de Dr Mario, autour du cou, l'embout qui pend sur la veste
    D.trait([(21.4, 24.4), (20.4, 28.6), (22.2, 33.0), (25.0, 34.6)], .8, 'argent:shade')
    D.trait([(30.6, 24.2), (31.4, 28.4), (29.8, 32.6), (26.6, 34.6)], .8, 'argent:shade')
    D.trait([(25.8, 34.6), (26.0, 37.4)], .7, 'argent:shade')
    D.poly(ellipse_pts(26.0, 38.6, 1.5, 1.3, 14), 'argent')
    D.poly(ellipse_pts(25.6, 38.2, .6, .4, 8), 'argent:hi')

    # ---- la tête chauve, le chapeau de renne, le miroir frontal
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    h = cy - 14.8                                   # le chapeau suit la tête
    # les bois de renne, derrière, qui sortent du chapeau
    for sg in (-1, 1):
        bx = cx + sg * 4.4
        D.trait([(bx, 6.6 + h), (bx + sg * 3.0, 3.6 + h), (bx + sg * 4.6, 1.0 + h)], 1.5, 'bois')
        D.trait([(bx + sg * 2.6, 4.0 + h), (bx + sg * 5.8, 4.6 + h)], 1.2, 'bois')
        D.trait([(bx + sg * 3.6, 2.4 + h), (bx + sg * 2.4, .8 + h)], 1.0, 'bois')
    D.poly(ellipse_pts(cx, cy, 8.0, 8.6, 36), 'peau')                                   # le crâne d'œuf
    D.poly(ellipse_pts(cx - 7.4, cy + 1.6, 1.4, 2.2, 12), 'peau')                       # l'oreille
    D.poly(ellipse_pts(cx - 7.4, cy + 1.6, .6, 1.2, 8), 'peau:shade')
    D.poly(ellipse_pts(cx - 3.4, cy - 3.8, 2.0, 1.2), 'peau:hi')
    # le bandeau du miroir frontal (Dr Mario), le miroir rond au milieu
    D.trait([(cx - 7.6, cy - 3.2), (cx + 7.4, cy - 4.6)], .9, 'argent:shade')
    D.poly(ellipse_pts(cx + 4.6, cy - 5.2, 2.5, 2.4, 18), 'miroir')
    D.poly(ellipse_pts(cx + 4.6, cy - 5.2, .7, .7, 8), 'oeil')
    D.poly(ellipse_pts(cx + 3.8, cy - 6.0, .7, .5, 8), 'miroir:hi')
    # le chapeau haut rose de Chopper, la croix blanche
    D.poly([(cx - 5.0, 9.4 + h), (cx - 5.4, 3.6 + h), (cx - 3.6, 2.0 + h), (cx + 3.6, 2.0 + h), (cx + 5.4, 3.6 + h),
            (cx + 5.0, 9.4 + h)], 'chapeau')
    D.poly(ellipse_pts(cx, 9.4 + h, 8.0, 1.7, 24), 'chapeau')
    D.trait([(cx - 7.6, 9.8 + h), (cx + 7.6, 9.8 + h)], .5, 'chapeau:deep')
    D.trait([(cx - 5.0, 8.2 + h), (cx + 5.0, 8.2 + h)], .9, 'chapeau:shade')
    D.trait([(cx - .4, 3.6 + h), (cx + 3.6, 7.2 + h)], .9, 'croix')
    D.trait([(cx + 3.4, 3.6 + h), (cx - .2, 7.2 + h)], .9, 'croix')
    D.poly(ellipse_pts(cx - 3.4, 4.0 + h, .9, 1.6, 8), 'chapeau:hi')
    # la moustache rousse d'Eggman, énorme, qui déborde des deux côtés
    D.trait([(cx + 6.6, cy + 4.6), (cx + 2.0, cy + 5.6), (cx - 2.6, cy + 5.0), (cx - 6.6, cy + 3.4),
             (cx - 8.8, cy + 1.0)], 2.6, 'moustache')
    D.trait([(cx + 8.0, cy + 4.6), (cx + 11.4, cy + 4.6), (cx + 13.8, cy + 3.0), (cx + 14.4, cy + 1.0)], 2.2,
            'moustache')
    D.trait([(cx - 2.0, cy + 4.4), (cx - 6.2, cy + 2.8)], .5, 'moustache:hi')
    D.trait([(cx + 9.4, cy + 3.8), (cx + 12.4, cy + 3.4)], .5, 'moustache:hi')
    visage(D, v)

    # ---- le bras proche, la grande pince à épiler du docteur Maboul
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.6, 3.2), 'brasA')
    D.trait([(15.2, 29.2), (13.0, 33.0)], .5, 'brasA:hi')
    D.trait([(13.2, 41.0), (8.4, 47.6)], .9, 'pince')
    D.trait([(13.8, 41.6), (10.0, 48.4)], .9, 'pince:shade')
    D.trait([(8.4, 47.6), (7.8, 48.8)], .5, 'pince:deep')
    D.trait([(12.8, 37.6), (12.6, 39.0)], 2.8, 'gantA:shade')
    gant(D, 12.6, 41.2, 'gantA')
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
CLE = 'dr_marieggbouler:96x120:normale'
NOM_JS = 'DR_MARIEGGBOULER_HD'
SORTIE = 'dr_marieggbouler-hd-anim.donnees.js'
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
GENOU = 104
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((24.4, 46.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((26.0, 25.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((24.4, 46.0)))
# sa traînée : le rouge de sa veste
FANTOME = {'couleur': '#e8323a', 'force': .7, 'opacite': .38}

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


def frotte(i):
    """L'image i (sur 8) : il se frotte les mains devant le ventre en
    ricanant ; l'œuf sautille, la tête dodeline, les mains vont et viennent."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    f = math.sin(4 * math.pi * t)                  # les mains qui frottent, deux fois plus vite
    sau = abs(math.sin(2 * math.pi * t))
    return P({'torse': 3 * s, 'tete': -4 * s + 2, 'cuisse_p': -4 * sau, 'tibia_p': 6 * sau,
              'cuisse_l': -3 * sau, 'tibia_l': 5 * sau},
             bras('p', 60 + 8 * f, -10 - 12 * f), bras('l', 112 - 8 * f, 190 + 12 * f),
             y=-.8 * sau, sx=1 + .02 * sau, sy=1 - .02 * sau)


ATTENTE = [(i / 8, frotte(i)) for i in range(8)]

# Le lancer : le bras lointain monte au-dessus de la tête et jette la gélule
# par en haut, le corps qui bascule derrière.
LANCER = [
    (0, P({'torse': -10, 'tete': -8, 'cuisse_p': -6, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', -120, -80, -10), bras('p', 40, 70, -10), rot=-5, x=-2, sx=.97, sy=1.03)),
    (.3, P({'torse': 14, 'tete': 6, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 10},
           bras('l', 10, 20, 14), bras('p', 140, 120, 14), rot=7, x=3, decal={'tete': (1, 0)})),
    (.65, P({'torse': 10, 'tete': 4, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 14, 'tibia_l': 8},
            bras('l', 40, 60, 10), bras('p', 130, 110, 10), rot=5, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : le nez s'allume, il se recroqueville et tremble, la pince levée.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': 8, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': 10, 'tibia_l': 16},
          bras('l', 150, 100, -6), bras('p', -70, -100, -6), rot=-3, y=3, sx=1.06, sy=.92)),
]

# Le dash : il trottine penché en avant sur ses sabots, les mains dans le dos.
DASH = [
    (0, P({'torse': 8, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': -4, 'tibia_l': 12},
          bras('l', 140, 60, 8), bras('p', 150, 70, 8), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 16, 'tete': -10, 'cuisse_p': -40, 'tibia_p': 30, 'cuisse_l': 30, 'tibia_l': 34},
            bras('l', 160, 70, 22), bras('p', 165, 75, 22), rot=12, x=3, y=-3)),
    (.6, P({'torse': 14, 'tete': -8, 'cuisse_p': 20, 'tibia_p': 30, 'cuisse_l': -30, 'tibia_l': 20},
           bras('l', 158, 68, 20), bras('p', 162, 72, 20), rot=10, x=4, y=-1)),
    (1, P({'torse': 3}, *REPOS, rot=3, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.8, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-4)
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
ANIMS['attente']['tete'] = [(0, 'normale'), (.375, 'ricane'), (.625, 'normale')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale'), (.375, 'ricane'), (.625, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'ricane')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.35, 'buzz')]
ANIMS['etourdi']['tete'] = [(0, 'buzz')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
