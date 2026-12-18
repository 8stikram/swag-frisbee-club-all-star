# -*- coding: utf-8 -*-
# KAIBAGRID ROCKETMONSTER HD — PROPOSITION D « le duelliste et son petit »
# (18/12/2026). Chapitre 9, le DRESSEUR de monstres de l'Hydre d'Umbra
# (salle : la ménagerie). APERÇU SEULEMENT : pas enregistré dans persos-hd.js,
# pas exporté. Le mélange voulu de A et de B, sur la CARRURE DU DUELLISTE :
#   - le DUELLISTE ARROGANT : grand, MINCE, élancé, les épaules droites, le
#     long manteau BLANC à col haut qui flotte jusqu'aux chevilles, doublé de
#     violet, les agrafes d'or ; le DISQUE DE DUEL sur l'avant-bras ; le
#     regard hautain, le rictus en coin ;
#   - l'ÉQUIPE DE VOYOUS : l'uniforme blanc au logo d'Umbra (le parapluie à
#     l'œil, au manche en hélice) en grand sur la poitrine, les GANTS et les
#     BOTTES noirs, sa devise (la charge, poing levé) ;
#   - le GARDE-CHASSE GÉANT : la tignasse et la BARBE brunes hirsutes (courtes,
#     pour laisser voir le visage), le BÉBÉ MONSTRE orange perché sur son
#     épaule, qu'il emmène partout ; le côté PEAU DE BÊTE : la fourrure brune
#     qui borde le col et le bas du manteau ;
#   - le CHASSEUR DE MONSTRES : l'épaulière taillée dans un crâne de bête et
#     la longue ÉPÉE D'OS en travers du dos.
#   Il tient une CAGE-BALLE (moitié violette, moitié blanche, deux yeux qui
#   luisent dedans) ; une autre pend à sa ceinture.
# Parti pris : silhouette en LAME, haute et étroite, le manteau qui fait la
# forme ; palette blanc, noir, violet d'Umbra, or ; le brun (barbe, fourrure)
# et l'orange du petit en seuls tons chauds.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le rictus hautain) et « rire » (le grand rire de
# duelliste, les yeux plissés, la bouche ouverte dans la barbe).
# Ses gestes (à lui) :
#   - à l'attente il TOISE : le menton qui monte, le disque levé d'un cran, et
#     le petit qui gigote sur son épaule ;
#   - le lancer : il DÉGAINE comme on pioche une carte, d'un revers à plat ;
#   - la charge : la DEVISE, le poing levé au ciel, la tête renversée, le
#     petit qui lève les bras avec lui ;
#   - le dash : il GLISSE droit comme un roi, le manteau à l'horizontale, le
#     petit cramponné à son col.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
MANTEAU = ('#ffffff', '#eceff8', '#c4c8dc', '#8a8ea8', '#34364c')
MANTEAU_LOIN = ('#f4f6fc', '#d8dcea', '#b0b4ca', '#7a7e98', '#2a2c40')
UNIF = ('#ffffff', '#f6f4f2', '#d6d2d4', '#9e98a6', '#3a3646')
NOIR = ('#6a6478', '#2a2632', '#1e1b24', '#141218', '#050407')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
OR = ('#fff2a8', '#e8b830', '#b88418', '#7a5408', '#2e1e02')
PEAU = ('#fce4cc', '#f3caa4', '#dba27a', '#b57a58', '#4a3220')
CRIN = ('#b08a62', '#6a4b30', '#4a3220', '#2a1b10', '#120a04')
OS = ('#fffbe8', '#e6dcc0', '#c2b496', '#8a7c60', '#2e2618')
FOURRURE = ('#c8a07a', '#7a5634', '#5e4026', '#432c18', '#160c04')
CHITINE = ('#a888cc', '#4c3072', '#3a245a', '#28163e', '#0c0614')

MAT = {
    'manteau': ton(*MANTEAU, seuils=(.24, .56, .84), groupe='manteau'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='manteau'),
    'fourrure': ton(*FOURRURE, seuils=(.3, .6, .86), groupe='fourrure'),
    'lame': ton(*CHITINE, seuils=(.3, .6, .86), groupe='lame'),
    'osl': ton(*OS, seuils=(.3, .6, .86), groupe='lame'),
    'poignee': ton(*NOIR, seuils=(.3, .6, .86), groupe='poignee'),
    'brasB': ton(*MANTEAU, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*NOIR, seuils=(.3, .6, .86), groupe='gantB'),
    'disque': ton('#e8eaf2', '#a4a8b8', '#7a7e90', '#4e5060', '#16161e', seuils=(.3, .6, .86), groupe='disque'),
    'ecran': ton('#d8ffe0', '#5aff8a', '#2ac060', '#0e6a2e', '#04200c', separe=False),
    'jambeB': ton(*UNIF, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*UNIF, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'pan': ton(*MANTEAU, seuils=(.24, .56, .84), groupe='pan'),
    'unif': ton(*UNIF, seuils=(.24, .56, .84), groupe='unif'),
    'maillot': ton(*NOIR, seuils=(.3, .6, .86), groupe='unif'),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'or': ton(*OR, separe=False),
    'umbra': ton(*VIOLET, separe=False),
    'cage': ton(*VIOLET, seuils=(.2, .5, .8), groupe='cage'),
    'cageb': ton(*UNIF, seuils=(.3, .6, .86), groupe='cage'),
    'lueur': ton('#ffffd0', '#d8ff40', '#90e020', '#3a7a0a', '#102a02', separe=False),
    'crin': ton(*CRIN, seuils=(.26, .58, .86), groupe='crin'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'oeil': ton('#5a5a6a', '#0a0a10', '#0a0a10', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'iris': ton('#8cc8ff', '#2f7fe0', '#1a3a78', '#0a0a10', '#000000', separe=False),
    'levre': ton('#c47a6a', '#a8645a', '#7a3a30', '#4a1410', '#000000', separe=False),
    'bouche': ton('#c04a4a', '#5a1414', '#3a0a0a', '#220404', '#000000', separe=False),
    'col': ton(*MANTEAU, seuils=(.24, .56, .84), groupe='col'),
    'bebe': ton('#ffe0a0', '#ffb84a', '#e08a24', '#a85a10', '#3a1a04', seuils=(.26, .58, .86), groupe='bebe'),
    'ventre': ton(*OS, separe=False),
    'brasA': ton(*MANTEAU, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*NOIR, seuils=(.28, .6, .86), groupe='gantA'),
    'crane': ton(*OS, seuils=(.26, .58, .86), groupe='crane'),
}

POSES = {'normale': dict(visage='normale'), 'rire': dict(visage='rire')}

BRAS = {'B': [(33.6, 20.0), (36.2, 26.6), (40.6, 27.8)],
        'A': [(19.2, 20.0), (17.6, 27.4), (21.0, 31.4)]}
JAMBE = {'B': [(28.4, 35.6), (29.0, 46.4), (29.4, 55.4)],
         'A': [(22.6, 35.8), (22.2, 46.6), (21.8, 55.6)]}
TETE = (27.2, 10.8)
BEBE = (37.2, 15.8)

# La tête, pixel par pixel (coin haut-gauche en x 44, y 2 du 96x120).
# I G H E : cheveux (sombre, base, ombre, reflet) ; b B : la barbe ;
# M N J K L : la peau (lumière, base, ombre, ombre forte, contour) ;
# O y z 0 1 : le blanc et l'iris bleu (reflet, base, ombre, pupille) ;
# r : la bouche ; d t : l'intérieur de la bouche et les dents (le rire).
CLES_TETE = {'I': 'crin:deep', 'G': 'crin:base', 'H': 'crin:shade', 'E': 'crin:hi', 'b': 'crin:shade',
             'B': 'crin:deep', 'M': 'peau:hi', 'N': 'peau:base', 'J': 'peau:shade', 'K': 'peau:deep',
             'L': 'peau:out', 'O': 'blanc:base', 'y': 'iris:hi', 'z': 'iris:base', '0': 'iris:deep',
             '1': 'iris:deep', 'r': 'levre:base', '4': 'levre:base', 'R': 'levre:base', 'd': 'bouche:base',
             't': 'blanc:base'}
_TETE = [
    "        I    I          ",
    "        II IIGI         ",
    "       IGGIGHGGII       ",
    "      IGGGGHGGGGGI      ",
    "     IGGGEEHGEEGGGII    ",
    "    IGGEEGGHHGEEEGGGI   ",
    "   GGGEGEGGGGGGGGEHGGI  ",
    "   GGHGGGGGGGGGGGGGGGI  ",
    "   GGGGGGGHGGGHGGGHGGGI ",
    "   GGGGHGGHGGGHGGGHGGGI ",
    "   GGGGHGHGGGGGHGGGHGGGI",
    "   GGGHGGHGGGGGHGGGHGGGI",
    "   GGGHGGHGGGGGHGGGHGGGI",
    "   GGGHGHGGGGGGHGGGGHGGI",
    "   GGGHGHGHHGGGHHHGGHGI ",
    "   GGGHHKHKKHGHKKKHGHGI ",
    "   GGHIIIIJJKGKJIIIIKI  ",
    "   GGHGJIIINJIJIIJJKL   ",
    "   GGHGNNNNNNKNJJJJJL   ",
    "   GGGIIIIIINJNIIIIIL   ",
    "   GbGKNOz10NMKOz10JJL  ",
    "   GbJJNOyzzNMKOyzzJJK  ",
    "   GbKMMNNNNNNKJJJJJK   ",
    "   GbbNMMNNNNNK4JJJJL   ",
    "   GbbbNNNNNNNrJJJJL    ",
    "   GHBbbbNNrrrNJJJB     ",
    "   G  BBbbNNJNNJbbB     ",
    "   G    BBbbNbbbbB      ",
    "   G      BbbbbbB       ",
    "           BbbbB        ",
    "            BBB         ",
    "                        ",
]


def _retouche(lignes, x0, y0, pixels):
    g = [list(r) for r in lignes]
    for (x, y), v in pixels.items(): g[y - y0][x - x0] = v
    return [''.join(r) for r in g]


# le grand rire du duelliste : les yeux plissés en arcs, la bouche grande
# ouverte dans la barbe, les dents
_RIRE = {}
for x in range(49, 65):
    for y in (20, 21, 22, 23):
        if _TETE[y - 2][x - 44] in 'IOyz01': _RIRE[x, y] = 'N' if x < 58 else 'J'
for p in ((51, 21), (52, 20), (53, 20), (54, 20), (55, 21),                  # les yeux plissés en arcs
          (59, 21), (60, 20), (61, 20), (62, 20), (63, 21)):
    _RIRE[p] = 'I'
for p in ((51, 17), (52, 17), (53, 17), (60, 17), (61, 17), (62, 17)): _RIRE[p] = 'I'   # sourcils levés
for p in ((50, 18), (51, 18), (52, 18), (53, 18), (54, 19), (53, 19), (52, 19), (59, 19), (60, 19), (60, 18), (61, 18), (62, 18), (63, 18)):
    _RIRE[p] = 'K' if p[0] < 59 else 'J'
for x in range(55, 61):                                                      # la bouche grande ouverte
    _RIRE[x, 27] = 't' if 55 < x < 60 else 'r'
    _RIRE[x, 28] = 'd' if 55 < x < 60 else 'r'
for x in range(56, 60): _RIRE[x, 29] = 'r'
_RIRE[58, 26] = 'K'
TETE_PX = {'normale': _TETE, 'rire': _retouche(_TETE, 44, 2, _RIRE)}


def logo_umbra(D, x, y, k=1.0):
    """Le logo d'Umbra (pas un vrai logo) : le parapluie violet à bord
    festonné, l'œil au centre de la toile, le manche en double hélice."""
    pts = [(x - 3.8 * k, y)] + [(x - 3.8 * k * math.cos(math.radians(a)), y - 2.8 * k * math.sin(math.radians(a)))
                                for a in range(0, 181, 15)]
    D.poly(pts, 'umbra:base')
    D.poly([(x - 3.4 * k, y - .4 * k), (x - 1.0 * k, y - 2.6 * k), (x - .2 * k, y - 2.4 * k), (x - 2.4 * k, y - .4 * k)],
           'umbra:shade')
    for i in range(4):
        cx = x - 2.85 * k + 1.9 * k * i
        D.poly(ellipse_pts(cx, y + .05, .55 * k, .45 * k, 8), 'umbra:deep')
    D.poly(ellipse_pts(x, y - 1.3 * k, 1.5 * k, .8 * k, 12), 'blanc:base')
    D.poly(ellipse_pts(x + .1 * k, y - 1.3 * k, .55 * k, .6 * k, 8), 'oeil:base')
    for j in range(6):
        yy = y + .3 * k + j * .6 * k
        o = .5 * k * math.sin(j * 1.3)
        D.rect(x + o - .25, yy, x + o + .25, yy + .45, 'umbra:hi')
        D.rect(x - o - .25, yy, x - o + .25, yy + .45, 'umbra:deep')
    D.trait([(x, y + 3.8 * k), (x - .9 * k, y + 4.0 * k), (x - 1.1 * k, y + 3.2 * k)], .5, 'umbra:deep')


def cage_balle(D, x, y, r, lueur=True):
    """La cage-balle : le haut violet où luisent deux yeux de monstre, le bas
    blanc, la bande noire et son bouton, les barreaux."""
    D.poly(ellipse_pts(x, y, r, r, 24), 'cageb')
    D.poly([(x - r * math.cos(math.radians(a)), y - r * math.sin(math.radians(a))) for a in range(0, 181, 12)],
           'cage')
    if lueur:
        D.rect(x - .5 * r - .2, y - .55 * r, x - .5 * r + .4, y - .3 * r, 'lueur:hi')
        D.rect(x + .1 * r, y - .55 * r, x + .1 * r + .6, y - .3 * r, 'lueur:hi')
    for dx in (-.55, 0, .55):
        D.trait([(x + dx * r, y - r * math.cos(math.asin(min(.99, abs(dx)))) + .2), (x + dx * r, y - .1)], .3,
                'cage:deep')
    D.trait([(x - r, y), (x + r, y)], .7, 'ceinture:base')
    D.poly(ellipse_pts(x, y, .75, .75, 10), 'cageb:hi')
    D.rect(x - r * .7, y - r * .78, x - r * .45, y - r * .55, 'cage:hi')


def bebe(D, x, y, v):
    """Le bébé monstre fusionné, perché sur l'épaule : une boule orange de
    petit dragon, le ventre crème, les oreilles à bout noir, l'ailette violette,
    les grands yeux ; il tient le col de son maître."""
    D.poly([(x - 1.8, y - 1.6), (x - 2.8, y - 5.0), (x - .6, y - 2.4)], 'bebe')               # les oreilles
    D.poly([(x - 2.8, y - 5.0), (x - 2.3, y - 3.8), (x - 1.6, y - 4.3)], 'oeil')
    D.poly([(x + 1.0, y - 2.4), (x + 2.4, y - 5.4), (x + 2.2, y - 1.8)], 'bebe')
    D.poly([(x + 2.4, y - 5.4), (x + 2.0, y - 4.2), (x + 2.6, y - 4.2)], 'oeil')
    D.poly([(x + 2.6, y - .2), (x + 5.0, y - 2.2), (x + 4.4, y + .4), (x + 5.0, y + 1.4), (x + 2.8, y + 1.0)],
           'umbra:base')                                                                   # l'ailette
    D.poly(ellipse_pts(x, y, 2.8, 2.5, 20), 'bebe')
    D.poly(ellipse_pts(x + .5, y + .9, 1.6, 1.3, 14), 'ventre')
    D.trait([(x + 1.8, y + 1.8), (x + 3.8, y + 2.8), (x + 4.4, y + 1.8)], .6, 'bebe')        # la queue
    D.poly(ellipse_pts(x - 2.4, y + .8, .9, .8, 10), 'bebe')                                 # la patte au col
    ex, ey = round(x * 2), round(y * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'bouche'}
    if v == 'rire':
        D.motif(96, ex - 2, ey - 2, ["k   k ", " k   k", "  rr  "], k)
    else:
        D.motif(96, ex - 2, ey - 3, ["kk  kk", "wk  wk", "kk  kk", "  r   "], k)


def botte(D, x, y, m):
    """La botte noire haute de l'équipe, à revers."""
    D.poly([(x - 3.0, y - 8.2), (x + 2.8, y - 8.4), (x + 3.0, y - 2.6), (x + 6.0, y - 1.2), (x + 6.2, y + 1.8),
            (x - 3.2, y + 1.8)], m)
    D.poly([(x - 3.4, y - 9.2), (x + 3.2, y - 9.4), (x + 3.0, y - 7.6), (x - 3.2, y - 7.4)], m)
    D.trait([(x - 3.2, y - 9.0), (x + 3.0, y - 9.2)], .4, m + ':hi')
    D.trait([(x - 2.2, y - 6.6), (x - 2.0, y - 1.0)], .6, m + ':hi')
    D.rect(x - 3.2, y + 1.0, x + 6.2, y + 1.8, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- les longs pans du manteau blanc, au vent derrière lui, doublés de
    #      violet et bordés de fourrure, et le haut col dressé derrière la nuque
    #      En deux pièces pour qu'il ondule : le bas (sa traîne) suit le haut
    #      avec un temps de retard ; le haut recouvre la jointure.
    D.calque('Manteau bas', 'Manteau bas')
    D.poly([(20.4, 18.0), (16.4, 19.0), (12.6, 26.0), (8.4, 36.0), (4.6, 46.0), (2.4, 54.0), (5.8, 52.4),
            (5.6, 57.6), (9.0, 54.2), (10.6, 58.4), (13.6, 55.0), (16.2, 57.8), (18.0, 50.0), (19.0, 36.0)], 'manteau')
    D.poly([(8.4, 36.0), (4.6, 46.0), (2.4, 54.0), (5.8, 52.4), (5.6, 57.6), (7.6, 54.6), (9.0, 44.0),
            (11.6, 35.0)], 'doublure')
    D.trait([(2.6, 53.6), (5.8, 52.0), (5.8, 57.0), (9.0, 53.8), (10.6, 57.8), (13.6, 54.4), (16.0, 57.2)],
            1.1, 'fourrure')
    for (a, b) in (((14.0, 28.0), (9.6, 52.4)), ((16.4, 32.0), (13.4, 54.0))):
        D.trait([a, b], .45, 'manteau:shade')
    D.calque('Manteau', 'Manteau')
    D.poly([(20.4, 18.0), (16.4, 19.0), (12.6, 26.0), (8.4, 36.0), (6.9, 40.0), (24.0, 40.0), (24.0, 18.6)],
           'manteau')
    D.poly([(8.4, 36.0), (6.9, 40.0), (10.2, 40.0), (11.6, 35.0)], 'doublure')
    for (a, b) in (((14.0, 28.0), (11.8, 40.0)), ((16.4, 32.0), (15.4, 40.0))):
        D.trait([a, b], .45, 'manteau:shade')
    D.trait([(16.4, 20.6), (11.4, 31.0)], .6, 'manteau:hi')
    # le haut col, raide, derrière la tête (il suit le buste, pas le vent)
    D.calque('Col', 'Col')
    D.poly([(18.6, 19.0), (17.0, 9.6), (18.0, 3.4), (21.4, 6.2), (23.0, 13.0), (23.4, 18.6)], 'manteau')
    D.poly([(19.4, 18.4), (18.4, 10.0), (18.8, 6.0), (20.6, 7.6), (22.0, 13.2), (22.2, 18.2)], 'doublure')
    D.trait([(17.0, 9.8), (18.0, 3.6), (21.4, 6.4)], 1.1, 'fourrure')

    # ---- la longue épée d'os en travers du dos
    D.calque('Arme', 'Arme')
    D.poly([(12.6, 7.6), (15.8, 6.4), (41.4, 43.6), (41.0, 48.6), (37.8, 45.8)], 'lame')
    D.poly([(15.8, 6.4), (17.0, 7.2), (42.0, 43.8), (41.4, 43.6)], 'osl')
    for k in range(8):
        t = .12 + k * .1
        px_, py_ = 16.6 + (41.6 - 16.6) * t, 7.0 + (43.8 - 7.0) * t
        D.poly([(px_, py_), (px_ + 1.8, py_ + .2), (px_ + .5, py_ + 1.5)], 'osl')
    D.trait([(14.4, 8.4), (39.0, 45.6)], .45, 'lame:hi')
    D.trait([(9.0, 1.0), (12.4, 6.8)], 1.6, 'poignee')
    for k in range(3):
        D.trait([(9.8 + 1.0 * k, 2.2 + 1.6 * k), (11.0 + 1.0 * k, 1.6 + 1.6 * k)], .35, 'poignee:hi')
    D.poly([(10.0, 8.0), (12.6, 5.4), (16.8, 5.6), (18.6, 4.0), (18.2, 7.4), (14.2, 9.2)], 'osl')
    D.poly(ellipse_pts(8.6, .9, 1.0, 1.0, 10), 'osl')

    # ---- le bras lointain levé devant lui : la manche blanche, le gant noir,
    #      le DISQUE DE DUEL couché sur l'avant-bras
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.6, 4.6), 'brasB')
    D.trait(BRAS['B'][1:], 4.2, 'gantB')
    D.poly(ellipse_pts(40.6, 28.2, 2.1, 2.1), 'gantB')
    D.poly([(33.2, 23.4), (36.2, 22.4), (43.6, 25.2), (43.4, 27.4), (36.4, 26.6), (33.4, 26.8)], 'disque')
    for k in range(4):
        x0 = 36.8 + 1.6 * k
        D.poly([(x0, 23.4 + .45 * k), (x0 + 1.2, 23.8 + .45 * k), (x0 + 1.2, 25.6 + .3 * k), (x0, 25.2 + .3 * k)],
               'disque:hi')
    D.trait([(36.2, 22.4), (43.6, 25.2), (43.4, 27.4)], .5, 'or:base')
    D.trait([(36.4, 26.6), (43.4, 27.4)], .4, 'disque:deep')
    D.poly([(39.4, 23.6), (41.2, 24.4), (41.0, 21.6), (39.4, 21.0)], 'cageb')               # la carte posée
    D.trait([(39.6, 21.2), (40.8, 21.8)], .4, 'umbra:base')
    D.poly(ellipse_pts(34.8, 25.2, 2.4, 2.4, 20), 'or:shade')                              # le compteur rond
    D.poly(ellipse_pts(34.8, 25.2, 1.8, 1.8, 16), 'disque')
    D.rect(33.8, 24.6, 35.8, 25.8, 'ecran')
    D.rect(34.2, 24.8, 34.6, 25.2, 'ecran:hi')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.6, 5.0), 'jambeB')
    botte(D, 29.4, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.0, 5.2), 'jambeA')
    botte(D, 21.8, 58.0, 'botteA')

    # ---- le corps mince : l'uniforme blanc, le logo d'Umbra, la ceinture,
    #      les pans de devant du manteau ouvert
    D.calque('Corps', 'Corps')
    # le cou, qui sort du col haut (dans l'ombre de la mâchoire et de la barbe)
    D.poly([(23.0, 12.6), (29.6, 12.6), (31.4, 15.4), (31.0, 18.4), (23.4, 18.4)], 'peau:shade')
    D.poly([(23.0, 12.6), (24.4, 12.6), (24.6, 18.4), (23.4, 18.4)], 'peau:deep')       # la nuque, dans l'ombre
    D.trait([(29.8, 15.6), (31.2, 15.6)], .5, 'peau:deep')                              # sous le menton
    D.poly([(18.6, 18.4), (34.0, 18.2), (35.0, 24.0), (34.2, 30.0), (33.6, 35.4), (19.4, 35.6), (18.6, 30.0),
            (18.0, 24.0)], 'unif')
    D.poly([(23.0, 18.2), (31.4, 18.0), (28.8, 21.6), (26.0, 22.2)], 'maillot')            # le col noir en V
    D.poly([(23.6, 16.6), (30.8, 16.4), (31.6, 18.6), (22.8, 18.8)], 'maillot')            # le col roulé haut
    D.trait([(23.8, 16.8), (30.6, 16.6)], .45, 'maillot:hi')
    D.poly([(32.2, 19.0), (34.0, 18.6), (35.0, 24.0), (34.2, 30.0), (33.6, 35.0), (32.0, 35.0)], 'unif:shade')
    logo_umbra(D, 27.2, 26.0, .95)
    D.poly([(18.4, 29.8), (34.4, 29.6), (34.0, 32.4), (18.8, 32.6)], 'maillot')            # le maillot du ventre
    D.trait([(18.4, 29.8), (34.4, 29.6)], .6, 'unif:deep')
    D.poly([(18.8, 32.4), (34.0, 32.2), (33.6, 35.4), (19.2, 35.6)], 'ceinture')
    D.trait([(19.0, 32.8), (33.8, 32.6)], .4, 'ceinture:hi')
    D.rect(25.4, 32.2, 28.8, 35.6, 'or:base')                                              # la boucle
    D.rect(26.2, 33.0, 28.0, 34.8, 'ceinture:deep')
    D.rect(26.6, 33.4, 27.6, 34.4, 'umbra:base')
    cage_balle(D, 31.0, 36.6, 1.7, lueur=False)
    # les pans de devant, ouverts, doublés de violet, bordés de fourrure
    D.poly([(18.4, 18.6), (21.0, 18.6), (22.0, 27.0), (21.4, 40.0), (20.2, 52.4), (16.0, 51.6), (16.8, 40.0),
            (17.4, 26.0)], 'pan')
    D.trait([(20.8, 19.2), (21.6, 27.0), (21.0, 40.0), (19.8, 52.0)], .6, 'doublure:base')
    D.trait([(16.0, 51.6), (20.2, 52.4)], 1.1, 'fourrure')
    D.poly([(33.6, 18.2), (36.2, 21.4), (37.6, 32.0), (38.4, 44.0), (39.4, 52.6), (34.4, 52.0), (33.8, 44.0),
            (34.4, 32.0), (33.8, 24.0)], 'pan')
    D.trait([(33.8, 19.0), (34.2, 24.0), (34.4, 32.0), (34.0, 44.0), (34.6, 51.6)], .6, 'doublure:base')
    D.trait([(34.4, 52.0), (39.4, 52.6)], 1.1, 'fourrure')
    for y in (23.0, 27.0):
        D.rect(20.6, y, 21.8, y + .8, 'or:base')
        D.rect(33.8, y, 35.0, y + .8, 'or:base')
    # la pointe avant du col haut, bordée de fourrure, contre la joue
    D.poly([(32.2, 18.8), (33.2, 11.8), (35.0, 12.8), (35.0, 19.0)], 'col')
    D.trait([(33.2, 12.0), (35.0, 13.0)], 1.0, 'fourrure')
    D.trait([(32.8, 18.2), (33.6, 13.6)], .5, 'doublure:base')

    # ---- le bébé monstre perché sur l'épaule lointaine
    D.calque('Bebe', 'Bebe')
    bebe(D, BEBE[0], BEBE[1], 'normale')

    # ---- la tête : la tignasse de géant en arrière (formes), et devant, le
    #      visage dessiné au pixel près dans le style des têtes validées du jeu
    #      (Léon, Sora, le Gardien) : frange de duelliste en pointes, yeux
    #      bleus en amande au regard hautain, nez fin, barbe courte et taillée
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly([(cx - 4.6, cy - 6.6), (cx - 2.0, cy - 7.6), (cx + .0, cy - 6.6), (cx - 1.0, cy - 2.8),
            (cx - 3.8, cy + 1.8), (cx - 6.2, cy + 7.0),
            (cx - 7.6, cy + 4.6), (cx - 9.0, cy + 6.0), (cx - 8.6, cy + 1.4), (cx - 9.8, cy + 2.0),
            (cx - 8.4, cy - 2.8), (cx - 10.6, cy - 2.8), (cx - 8.8, cy - 5.4), (cx - 10.0, cy - 7.8),
            (cx - 7.0, cy - 7.6), (cx - 6.4, cy - 10.0), (cx - 3.8, cy - 8.0)], 'crin:base')   # la tignasse
    for (a, b) in (((cx - 5.4, cy - 5.0), (cx - 8.4, cy + 3.4)), ((cx - 3.0, cy - 6.0), (cx - 6.0, cy + 1.6)),
                   ((cx - 7.4, cy - 7.0), (cx - 9.2, cy - 1.0))):
        D.trait([a, b], .45, 'crin:shade')
    D.trait([(cx - 6.2, cy - 8.4), (cx - 7.6, cy - 4.0)], .45, 'crin:hi')
    D.motif(96, 44, 4, TETE_PX[P['visage']], CLES_TETE)

    # ---- le bras proche : l'épaulière-crâne, la manche, le gant, la cage-balle
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.8, 4.8), 'brasA')
    D.trait(BRAS['A'][1:], 4.4, 'gantA')
    D.poly([(15.0, 25.6), (20.4, 26.4), (20.0, 28.4), (15.2, 27.8)], 'doublure')          # le revers violet
    D.trait([(15.2, 25.8), (20.2, 26.6)], .45, 'or:base')
    D.trait([(18.8, 28.8), (21.6, 30.6)], .45, 'gantA:hi')
    # l'épaulière taillée dans un crâne de bête, sa corne recourbée vers l'arrière
    D.poly([(14.2, 18.4), (18.0, 16.6), (22.6, 17.2), (23.8, 20.0), (22.8, 23.8), (18.8, 25.0), (14.6, 24.0),
            (13.4, 21.4)], 'crane')
    D.poly([(14.6, 18.6), (11.4, 17.4), (8.8, 18.2), (10.4, 16.0), (13.8, 15.8), (16.6, 17.2)], 'crane')
    D.trait([(10.2, 17.2), (12.8, 16.6)], .45, 'crane:deep')
    D.poly(ellipse_pts(18.4, 20.4, 1.4, 1.1, 12), 'crane:out')
    D.poly(ellipse_pts(18.4, 20.6, .7, .5, 8), 'umbra:hi')
    for x in (16.0, 18.0, 20.0, 21.8):
        D.poly([(x - .6, 23.4), (x + .6, 23.2), (x, 25.2)], 'crane:hi')
    D.trait([(14.8, 18.8), (21.0, 17.4)], .5, 'crane:hi')
    D.poly(ellipse_pts(21.0, 31.6, 2.1, 2.0), 'gantA')                                     # le poing
    cage_balle(D, 23.4, 32.2, 3.2)
    D.poly(ellipse_pts(20.8, 31.2, 1.4, 1.1, 10), 'gantA')
    D.poly(ellipse_pts(21.0, 33.8, 1.2, .9, 10), 'gantA')
    return D


PARTIES = ['Manteau bas', 'Manteau', 'Col', 'Arme', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Bebe', 'Tête',
           'Bras proche']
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
CLE = 'kaibagrid_rocketmonster_d:96x120:normale'
NOM_JS = 'KAIBAGRID_ROCKETMONSTER_D_HD'
SORTIE = 'kaibagrid_rocketmonster_d-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 30}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rire': 'rire'})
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
GENOU = 93
TOUT = lambda x, y: True

PIECES = [
    ('manteau_bas',   'manteau',      U((13.2, 37.6)), 'Manteau bas',     TOUT),
    ('manteau',       'torse',        U((20.0, 18.4)), 'Manteau',         TOUT),
    ('col',           'torse',        U((21.0, 18.6)), 'Col',             TOUT),
    ('arme',          'torse',        U((24.0, 22.0)), 'Arme',            TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 35.4)), 'Corps',           TOUT),
    ('bebe',          'torse',        U((36.4, 18.4)), 'Bebe',            TOUT),
    ('tete',          'torse',        U((27.2, 18.4)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 35.4)))
# sa traînée : le violet de la doublure
FANTOME = {'couleur': '#9a4ad8', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Manteau', 'manteau'), ('Manteau bas', 'manteau_bas'), ('Col', 'col'),
                       ('Arme', 'arme'), ('Tête', 'tete'),
                       ('Jambe proche', 'cuisse_p')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'manteau', 'manteau_bas', 'col', 'arme', 'bebe') and devant.startswith('bras_p'):
        return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom in ('manteau', 'manteau_bas', 'col', 'arme') and devant.startswith(('cuisse', 'tibia', 'torse', 'bras_l')):
        return False
    return True


def vivant(nom, t):
    """Le long manteau qui claque au vent : le haut suit le buste, le bas (la
    traîne) suit le haut avec un temps de retard, sans à-coup ; le petit qui
    gigote sur l'épaule."""
    s = math.sin(2 * math.pi * t)
    def vent(base, amp, retard=0.0, f=2):
        return base + amp * math.sin(2 * math.pi * f * t - retard)
    if nom.startswith('attente'):
        return {'manteau': vent(1, 2), 'manteau_bas': vent(1, 3, 1.1), 'bebe': 8 * math.sin(4 * math.pi * t)}
    if nom.startswith('course'):
        return {'manteau': vent(9, 3), 'manteau_bas': vent(7, 4, 1.3), 'bebe': -8 + 4 * s}
    if nom == 'dash':
        return {'manteau': 6, 'manteau_bas': 4, 'bebe': -16}
    if nom == 'dash_arriere': return {'manteau': -5, 'manteau_bas': -6, 'bebe': -8}
    if nom == 'plongeon': return {'manteau': -6, 'manteau_bas': -4, 'bebe': -10}
    if nom == 'etourdi': return {'manteau': 4 * s, 'manteau_bas': 5 * math.sin(2 * math.pi * t - 1), 'bebe': 14 * s}
    if nom == 'charge': return {'manteau': 2, 'manteau_bas': 1, 'bebe': -10}
    return {'manteau': 2, 'manteau_bas': 2}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def toise(i):
    """L'image i (sur 8) de l'attente : il toise, le menton qui monte, le
    disque de duel levé d'un cran puis reposé."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2
    return P({'torse': -1.5 * c, 'tete': -6 * c, 'cuisse_p': -1, 'tibia_p': 1},
             bras('l', RL[0] - 10 * c, RL[1] - 22 * c), bras('p', RP[0] + 3 * c, RP[1] + 4 * c),
             y=-.5 * c, sx=1 + .01 * c, sy=1 + .02 * c)


ATTENTE = [(i / 8, toise(i)) for i in range(8)]

# Le lancer : il DÉGAINE comme on pioche une carte : la main part de derrière
# la hanche et jette la cage-balle à plat, bras tendu.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 10, 'manteau': -3, 'manteau_bas': 1},
          bras('p', 165, 150, -8), bras('l', 60, 10, -8), rot=-3, x=-2)),
    (.3, P({'torse': 10, 'tete': 4, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8, 'manteau': 9,
            'manteau_bas': 3},
           bras('p', 0, -6, 12), bras('l', 120, 100, 12), rot=5, x=3)),
    (.65, P({'torse': 8, 'tete': 2, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 16, 'tibia_l': 6, 'manteau': 8,
             'manteau_bas': 9},
            bras('p', 14, 18, 10), bras('l', 110, 100, 10), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : la DEVISE, le poing levé au ciel, la tête renversée de rire.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -14, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 12, 'tibia_l': 4, 'manteau': 6,
           'manteau_bas': 7},
          bras('p', -142, -118, -6), bras('l', 30, -40, -6), rot=-3, y=-1, sx=.98, sy=1.03)),
]

# Le dash : il GLISSE droit comme un roi, le manteau à l'horizontale.
DASH = [
    (0, P({'torse': 3, 'cuisse_p': -4, 'tibia_p': 6, 'cuisse_l': 4},
          bras('l', 100, 110, 3), bras('p', 120, 100, 3), y=1, sx=1.04, sy=.96)),
    (.25, P({'torse': 6, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6, 'manteau': 16,
             'manteau_bas': 7},
            bras('l', 70, 40, 12), bras('p', 150, 160, 12), rot=10, x=6, y=-1)),
    (.6, P({'torse': 5, 'tete': -5, 'cuisse_p': -8, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6, 'manteau': 18,
            'manteau_bas': 10},
           bras('l', 74, 44, 11), bras('p', 146, 156, 11), rot=9, x=7)),
    (1, P({'torse': 2, 'manteau': 8, 'manteau_bas': 9}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.85, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.6
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rire')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
