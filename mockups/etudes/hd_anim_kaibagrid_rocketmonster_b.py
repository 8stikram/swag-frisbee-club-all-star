# -*- coding: utf-8 -*-
# KAIBAGRID ROCKETMONSTER HD — PROPOSITION B « le garde-chasse colosse » (18/12/2026).
# Chapitre 9, le DRESSEUR de monstres de l'Hydre d'Umbra (salle : la
# ménagerie). APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas
# exporté. Création originale en parodie (aucun vrai logo). Ici le GÉANT
# GARDE-CHASSE passe devant :
#   - le GARDE-CHASSE : une MONTAGNE voûtée, la crinière et la BARBE noires
#     immenses qui lui mangent tout le devant, les petits yeux noirs
#     brillants, les joues rouges ; le manteau en PEAU DE TAUPE brun à poches,
#     bordé de fourrure ; il berce un BÉBÉ MONSTRE dans sa main énorme (il est
#     gentil avec les bêtes), un autre passe la tête par sa poche ;
#   - le DUELLISTE : le manteau coupé comme le sien, COL HAUT dressé et pans
#     qui s'envolent derrière, le DISQUE DE DUEL sur l'avant-bras lointain ;
#   - l'ÉQUIPE DE VOYOUS : sous le manteau, l'uniforme blanc frappé du logo
#     d'Umbra (le parapluie violet à l'œil), les GANTS et les BOTTES noirs,
#     les cage-balles à la ceinture ;
#   - le CHASSEUR DE MONSTRES : l'énorme MARTEAU taillé dans un crâne de bête
#     sur le dos (la tête qui dépasse de l'épaule), et l'épaulière d'écailles.
# Parti pris : silhouette en MONTAGNE, large et basse, tout en rondeur ; la
# barbe et le manteau font la masse ; palette chaude (brun de taupe,
# fourrure, noir de la barbe), le blanc et le violet d'Umbra au milieu.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le sourire tendre sous la barbe) et « rugit »
# (la bouche grande ouverte, les sourcils froncés : on touche à ses bêtes).
# Ses gestes (à lui) :
#   - à l'attente il BERCE le bébé monstre : tout le corps qui tangue d'un
#     pied sur l'autre, la main qui balance, la tête penchée vers la bête ;
#   - le lancer : il fait ROULER la cage-balle comme une boule de bowling, le
#     bras qui part de derrière, au ras du sol, le dos qui se plie ;
#   - la charge : il se dresse comme un OURS, les deux bras écartés, et rugit ;
#   - le dash : le COUP D'ÉPAULE, tête baissée, comme un taureau.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
TAUPE = ('#c8a07a', '#7a5634', '#5e4026', '#432c18', '#160c04')
TAUPE_LOIN = ('#b08a66', '#684830', '#503620', '#382414', '#120a03')
FOURRURE = ('#f0dcb8', '#c09a68', '#9a7848', '#6a5030', '#20160a')
UNIF = ('#ffffff', '#f6f4f2', '#d6d2d4', '#9e98a6', '#3a3646')
NOIR = ('#6a6478', '#2a2632', '#1e1b24', '#141218', '#050407')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
OR = ('#fff2a8', '#e8b830', '#b88418', '#7a5408', '#2e1e02')
PEAU = ('#ffd0b0', '#e09a78', '#c07a5c', '#8e523a', '#38180c')
BARBE = ('#5a5670', '#22202c', '#1a1822', '#121018', '#040306')
OS = ('#fffbe8', '#e6dcc0', '#c2b496', '#8a7c60', '#2e2618')
CHITINE = ('#a888cc', '#4c3072', '#3a245a', '#28163e', '#0c0614')

MAT = {
    'manteau': ton(*TAUPE, seuils=(.24, .56, .84), groupe='manteau'),
    'fourrure': ton(*FOURRURE, seuils=(.3, .6, .86), groupe='manteau'),
    'manche': ton(*NOIR, seuils=(.3, .6, .86), groupe='manche'),
    'marteau': ton(*OS, seuils=(.26, .58, .86), groupe='marteau'),
    'ecaille': ton(*CHITINE, seuils=(.3, .6, .86), groupe='marteau'),
    'brasB': ton(*TAUPE, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*NOIR, seuils=(.3, .6, .86), groupe='gantB'),
    'disque': ton(*OS, seuils=(.3, .6, .86), groupe='disque'),
    'ecran': ton('#d8ffe0', '#5aff8a', '#2ac060', '#0e6a2e', '#04200c', separe=False),
    'jambeB': ton(*UNIF, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*UNIF, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'unif': ton(*UNIF, seuils=(.24, .56, .84), groupe='unif'),
    'pan': ton(*TAUPE, seuils=(.24, .56, .84), groupe='pan'),
    'poche': ton(*TAUPE, seuils=(.3, .6, .86), groupe='poche'),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'or': ton(*OR, separe=False),
    'umbra': ton(*VIOLET, separe=False),
    'cage': ton(*VIOLET, seuils=(.2, .5, .8), groupe='cage'),
    'cageb': ton(*UNIF, seuils=(.3, .6, .86), groupe='cage'),
    'bebe': ton('#ffe0a0', '#ffb84a', '#e08a24', '#a85a10', '#3a1a04', seuils=(.26, .58, .86), groupe='bebe'),
    'ventre': ton(*FOURRURE, separe=False),
    'crin': ton(*BARBE, seuils=(.26, .58, .86), groupe='crin'),
    'barbe': ton(*BARBE, seuils=(.3, .6, .86), groupe='barbe'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'joue': ton('#ffb0a0', '#f07a70', '#d05a54', '#a03a3a', '#3a0a0a', separe=False),
    'oeil': ton('#5a5a6a', '#0a0a10', '#0a0a10', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'bouche': ton('#c04a4a', '#5a1414', '#3a0a0a', '#220404', '#000000', separe=False),
    'col': ton(*TAUPE, seuils=(.24, .56, .84), groupe='col'),
    'brasA': ton(*TAUPE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*NOIR, seuils=(.28, .6, .86), groupe='gantA'),
    'epaule': ton(*OS, seuils=(.26, .58, .86), groupe='epaule'),
}

POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

BRAS = {'B': [(37.0, 21.6), (40.8, 29.4), (41.6, 36.4)],
        'A': [(13.6, 22.4), (10.2, 31.2), (17.0, 34.2)]}
JAMBE = {'B': [(30.4, 44.0), (31.0, 50.8), (31.2, 55.6)],
         'A': [(19.6, 44.2), (19.0, 51.0), (18.6, 55.8)]}
TETE = (28.4, 10.8)
BEBE = (19.8, 30.0)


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


def cage_balle(D, x, y, r):
    """Une cage-balle pendue à la ceinture : haut violet, bas blanc, barreaux."""
    D.poly(ellipse_pts(x, y, r, r, 20), 'cageb')
    D.poly([(x - r * math.cos(math.radians(a)), y - r * math.sin(math.radians(a))) for a in range(0, 181, 15)], 'cage')
    for dx in (-.5, .5):
        D.trait([(x + dx * r, y - r * .8), (x + dx * r, y - .1)], .3, 'cage:deep')
    D.trait([(x - r, y), (x + r, y)], .6, 'ceinture:base')
    D.poly(ellipse_pts(x, y, .6, .6, 8), 'cageb:hi')


def botte(D, x, y, m):
    """La grosse botte noire, ronde du bout."""
    D.poly([(x - 4.0, y - 6.6), (x + 3.4, y - 6.8), (x + 3.6, y - 2.8), (x + 7.2, y - 1.4), (x + 7.4, y + 1.8),
            (x - 4.2, y + 1.8)], m)
    D.trait([(x - 3.2, y - 6.0), (x - 3.0, y - 1.0)], .6, m + ':hi')
    D.rect(x - 4.2, y + 1.0, x + 7.4, y + 1.8, m + ':deep')
    D.poly(ellipse_pts(x + 4.6, y - 1.0, 1.4, .7, 8), m + ':hi')


def bebe(D, x, y, v):
    """Le bébé monstre fusionné : une boule orange de petit dragon, le ventre
    crème, les oreilles pointues à bout noir, l'ailette, les grands yeux."""
    D.poly([(x - 2.4, y - 1.6), (x - 3.4, y - 5.4), (x - 1.0, y - 2.6)], 'bebe')            # l'oreille
    D.poly([(x - 3.4, y - 5.4), (x - 2.8, y - 4.0), (x - 2.0, y - 4.6)], 'oeil')
    D.poly([(x + 1.0, y - 2.6), (x + 2.6, y - 6.0), (x + 2.4, y - 2.0)], 'bebe')
    D.poly([(x + 2.6, y - 6.0), (x + 2.2, y - 4.6), (x + 2.8, y - 4.6)], 'oeil')
    D.poly([(x - 4.4, y - .4), (x - 6.4, y - 2.6), (x - 5.6, y + .4), (x - 6.2, y + 1.6), (x - 3.6, y + 1.0)],
           'umbra:base')                                                                   # l'ailette
    D.poly(ellipse_pts(x, y, 3.2, 2.8, 20), 'bebe')
    D.poly(ellipse_pts(x + .6, y + 1.0, 1.9, 1.5, 14), 'ventre')
    D.trait([(x - 2.2, y + 2.2), (x - 4.6, y + 3.4), (x - 5.4, y + 2.2)], .7, 'bebe')       # la queue
    ex, ey = round(x * 2), round(y * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'c': 'joue:hi', 'r': 'bouche'}
    D.motif(96, ex - 1, ey - 3, ["kk  kk", "wk  wk", "kk  kk", "c  r c"], k)


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- les pans du manteau de taupe, au vent derrière lui, bordés de
    #      fourrure, et le haut col dressé derrière la nuque
    D.calque('Manteau', 'Manteau')
    D.poly([(20.0, 17.6), (12.0, 19.6), (7.6, 28.0), (4.0, 38.0), (1.4, 47.0), (1.0, 54.4), (4.4, 52.6),
            (5.0, 57.4), (8.4, 54.6), (10.4, 58.0), (13.4, 54.6), (15.0, 50.0), (13.0, 38.0)], 'manteau')
    D.trait([(1.4, 53.6), (4.6, 52.2), (5.2, 56.6), (8.4, 54.0), (10.4, 57.2), (13.0, 54.0)], 1.4, 'fourrure')
    for (a, b) in (((9.4, 30.0), (5.0, 50.0)), ((12.2, 34.0), (10.0, 52.0))):
        D.trait([a, b], .45, 'manteau:shade')
    D.trait([(11.6, 21.0), (6.4, 32.0)], .6, 'manteau:hi')
    D.poly([(15.6, 21.0), (13.6, 11.4), (15.4, 4.4), (18.6, 8.0), (21.0, 15.0), (21.4, 20.6)], 'manteau')
    D.trait([(15.0, 10.6), (15.6, 5.0), (18.4, 8.4)], 1.2, 'fourrure')
    # le pan de devant, côté lointain, à grosse poche (un bébé y épie)
    D.poly([(34.0, 18.0), (38.6, 19.6), (42.0, 28.0), (43.2, 40.0), (44.0, 54.0), (36.0, 54.6), (35.4, 44.0),
            (36.0, 32.0)], 'manteau')
    D.trait([(36.0, 54.0), (44.0, 53.4)], 1.3, 'fourrure')
    D.poly([(38.0, 43.6), (43.4, 43.2), (43.6, 49.6), (38.2, 50.0)], 'manteau:shade')       # la grosse poche
    D.trait([(38.0, 43.8), (43.4, 43.4)], .6, 'manteau:deep')
    D.motif(96, 79, 85, ["kk kk", "wk wk"], {'k': 'oeil', 'w': 'blanc'})                   # deux yeux qui épient

    # ---- l'énorme marteau-crâne sur le dos : le manche en travers, la tête
    #      (un crâne de bête cerclé d'écailles) qui dépasse de l'épaule
    D.calque('Arme', 'Arme')
    D.trait([(10.6, 8.6), (34.0, 40.0)], 2.2, 'manche')
    D.trait([(11.0, 8.4), (33.6, 39.0)], .5, 'manche:hi')
    T = rotation((8.6, 7.0), -36)
    tp = lambda pts: [T(p) for p in pts]
    D.poly(tp([(1.6, 3.2), (15.6, 3.0), (16.0, 11.4), (1.4, 11.6)]), 'marteau')
    D.poly(tp([(6.4, 2.6), (10.6, 2.6), (10.8, 12.0), (6.2, 12.0)]), 'ecaille')           # le cerclage
    D.poly(tp([(15.6, 4.0), (19.4, 1.0), (18.0, 5.6), (16.0, 6.2)]), 'marteau')           # la corne
    D.poly(tp([(15.6, 9.0), (19.6, 12.4), (17.2, 12.6), (15.8, 11.0)]), 'marteau')
    D.poly(tp(ellipse_pts(4.2, 6.6, 1.4, 1.2, 10)), 'marteau:out')                         # l'orbite
    for xx in (2.4, 4.0, 5.6):
        D.poly(tp([(xx - .6, 11.0), (xx + .6, 11.0), (xx, 13.0)]), 'marteau:hi')            # les crocs
    D.trait(tp([(2.0, 3.8), (6.0, 3.6)]), .5, 'marteau:hi')

    # ---- le bras lointain : la manche de taupe, le gant, le disque de duel
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (7.4, 6.4), 'brasB')
    D.trait(BRAS['B'][1:], 5.4, 'gantB')
    D.poly(ellipse_pts(41.8, 37.6, 2.8, 2.6), 'gantB')
    D.poly([(39.2, 28.2), (42.4, 27.2), (44.6, 31.2), (44.6, 41.6), (42.8, 42.2), (41.0, 34.0)], 'disque')
    for k in range(4):
        y0 = 30.6 + 2.6 * k
        D.rect(42.6, y0, 44.0, y0 + 1.8, 'disque:hi')
    D.trait([(42.4, 27.2), (44.6, 31.2), (44.6, 41.6)], .5, 'or:base')
    D.poly(ellipse_pts(40.6, 31.0, 2.5, 2.5, 18), 'or:shade')
    D.poly(ellipse_pts(40.6, 31.0, 1.8, 1.8, 16), 'disque')
    D.rect(39.6, 30.4, 41.6, 31.6, 'ecran')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (8.4, 7.4), 'jambeB')
    botte(D, 31.2, 58.0, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (8.8, 7.8), 'jambeA')
    botte(D, 18.6, 58.0, 'botteA')

    # ---- le corps : l'énorme buste, l'uniforme blanc au logo d'Umbra, la
    #      ceinture aux cage-balles, le manteau de taupe ouvert, ses poches
    D.calque('Corps', 'Corps')
    D.poly([(11.0, 19.0), (36.0, 18.0), (38.6, 27.0), (38.8, 37.0), (37.4, 46.0), (11.0, 46.4), (8.0, 37.0),
            (8.6, 26.0)], 'unif')
    logo_umbra(D, 28.2, 37.0, .95)
    D.poly([(9.0, 40.6), (38.8, 40.0), (38.2, 44.6), (9.6, 45.0)], 'ceinture')
    D.trait([(9.2, 41.0), (38.6, 40.4)], .4, 'ceinture:hi')
    D.rect(24.6, 40.0, 28.6, 45.0, 'or:base')
    D.rect(25.6, 41.0, 27.6, 44.0, 'umbra:base')
    for cx in (31.0, 35.0):
        cage_balle(D, cx, 45.4, 1.9)
    # le manteau ouvert : le pan de derrière, le pan de devant à poches
    D.poly([(10.6, 18.8), (17.4, 18.6), (18.6, 30.0), (17.2, 44.0), (16.4, 54.6), (8.6, 53.6), (8.0, 40.0),
            (8.2, 26.0)], 'pan')
    D.trait([(8.8, 53.2), (16.4, 54.0)], 1.3, 'fourrure')
    D.poly([(13.0, 33.0), (17.0, 32.8), (17.0, 37.6), (13.2, 37.8)], 'poche')
    D.trait([(13.0, 33.2), (17.0, 33.0)], .5, 'poche:deep')
    # la pointe avant du col haut, dressée contre la barbe
    D.poly([(35.4, 19.4), (37.4, 9.6), (39.6, 11.4), (38.8, 19.8)], 'col')
    D.trait([(36.0, 18.6), (37.6, 11.0)], .5, 'col:hi')

    # ---- la tête : la crinière immense, le petit visage, la barbe-montagne
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly([(cx - 6.0, cy - 6.6), (cx - 3.0, cy - 10.4), (cx + 1.0, cy - 9.0), (cx + 3.6, cy - 10.6),
            (cx + 6.4, cy - 7.6), (cx + 8.6, cy - 7.8), (cx + 7.6, cy - 4.0), (cx + 4.0, cy - 3.6),
            (cx - 1.0, cy - 2.0), (cx - 4.0, cy + 4.0), (cx - 8.6, cy + 9.6), (cx - 10.6, cy + 6.0),
            (cx - 13.0, cy + 6.8), (cx - 12.0, cy + 2.0), (cx - 14.2, cy + .4), (cx - 11.6, cy - 3.0),
            (cx - 12.6, cy - 6.4), (cx - 8.8, cy - 6.6), (cx - 9.0, cy - 9.6)], 'crin')
    for (a, b) in (((cx - 4.0, cy - 7.6), (cx - 10.0, cy + 4.0)), ((cx - 8.0, cy - 4.0), (cx - 11.4, cy + 4.6)),
                   ((cx + 1.0, cy - 7.6), (cx + 5.6, cy - 5.6))):
        D.trait([a, b], .45, 'crin:shade')
    D.trait([(cx - 6.0, cy - 7.6), (cx - 1.0, cy - 8.4)], .6, 'crin:hi')
    D.poly(ellipse_pts(cx + 1.4, cy + .6, 4.6, 4.8), 'peau')
    D.poly(ellipse_pts(cx - 1.8, cy + 1.0, 1.3, 1.7, 10), 'peau:shade')                   # l'oreille
    D.poly([(cx - 2.6, cy - 3.6), (cx + 6.4, cy - 4.0), (cx + 6.8, cy - 2.0), (cx + 4.4, cy - 2.8),
            (cx + 2.4, cy - 1.4), (cx + .4, cy - 2.8), (cx - 1.6, cy - .8)], 'crin')         # la frange
    # la barbe-montagne, du menton jusqu'au ventre
    D.poly([(cx - 2.6, cy + 1.6), (cx - .4, cy + 3.4), (cx + 2.4, cy + 3.8), (cx + 4.4, cy + 2.6),
            (cx + 7.6, cy + 3.0), (cx + 9.4, cy + 8.0), (cx + 9.6, cy + 13.0), (cx + 8.0, cy + 17.6),
            (cx + 6.0, cy + 16.0), (cx + 4.0, cy + 20.4), (cx + 1.6, cy + 17.4), (cx - .6, cy + 20.8),
            (cx - 2.6, cy + 16.8), (cx - 5.0, cy + 19.0), (cx - 6.0, cy + 14.0), (cx - 8.4, cy + 14.8),
            (cx - 7.0, cy + 9.0), (cx - 5.4, cy + 5.4)], 'barbe')
    for k in range(5):
        D.trait([(cx - 5.0 + 2.6 * k, cy + 8.0), (cx - 4.4 + 2.2 * k, cy + 16.0)], .45, 'barbe:shade')
    D.trait([(cx - 5.4, cy + 7.0), (cx - 6.0, cy + 12.6)], .6, 'barbe:hi')
    D.trait([(cx + 2.0, cy + 6.0), (cx + 5.0, cy + 5.6)], .5, 'barbe:hi')
    D.poly(ellipse_pts(cx + 6.2, cy + 1.6, 1.8, 1.6, 14), 'peau')                         # le gros nez
    D.poly(ellipse_pts(cx + 5.8, cy + 1.0, .7, .5, 8), 'peau:hi')
    D.poly(ellipse_pts(cx + 3.4, cy + 2.4, 1.0, .6, 8), 'joue')
    ex, ey = round(cx * 2), round(cy * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'crin:base', 'B': 'crin:hi', 's': 'peau:shade', 'S': 'peau:deep',
         'r': 'bouche', 'R': 'bouche:hi', 't': 'blanc', 'T': 'blanc:shade'}
    if P['visage'] == 'rugit':
        D.motif(96, ex + 3, ey - 5, ["bb      bb",
                                     " bbbb bbb ",
                                     "    b b   ",
                                     "  wkk  wk ",
                                     "  kkk  kk "], k)
        D.motif(96, ex + 4, ey + 6, ["SSSSSSSS",
                                     "STtTtTtS",
                                     "SrrrrrrS",
                                     "SrrRRrrS",
                                     " rrrrrr ",
                                     " TtTtTt ",
                                     "  SSSS  "], k)
    else:
        D.motif(96, ex + 3, ey - 5, ["   bb   bb",
                                     " bbb   bbb",
                                     "          ",
                                     "  kw   kw ",
                                     "  kk   kk ",
                                     "   s    s "], k)
        D.motif(96, ex + 5, ey + 7, ["S     S",
                                     " rrrrr ",
                                     "  SSS  "], k)

    # ---- le bras proche : l'épaulière d'écailles, la manche de taupe, la
    #      main énorme qui berce le bébé monstre
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (7.8, 6.6), 'brasA')
    D.trait(BRAS['A'][1:], 5.6, 'gantA')
    D.poly([(7.0, 29.0), (14.0, 29.6), (13.8, 32.6), (7.2, 32.0)], 'fourrure')            # le revers de fourrure
    D.trait([(12.4, 33.0), (16.0, 34.0)], .5, 'gantA:hi')
    D.poly([(8.0, 20.4), (12.0, 18.6), (18.0, 18.6), (19.8, 21.8), (18.0, 25.6), (10.4, 26.0), (7.4, 23.4)],
           'epaule')                                                                       # l'épaulière d'écailles
    for (x, h) in ((9.6, 4.0), (13.4, 5.0), (17.0, 3.6)):                                    # ses piquants
        D.poly([(x - 1.4, 19.6), (x - .6, 19.4 - h), (x + 1.4, 19.2)], 'epaule')
    for x in (9.0, 11.4, 13.8, 16.2):
        D.poly([(x, 22.2), (x + 2.2, 22.2), (x + 1.1, 24.4)], 'epaule:hi')
    D.poly(ellipse_pts(17.8, 34.6, 3.2, 2.0), 'gantA')                                      # la paume en berceau
    bebe(D, BEBE[0], BEBE[1], P['visage'])
    D.poly(ellipse_pts(21.0, 33.0, 1.4, 1.6, 10), 'gantA')                                  # le pouce qui tient
    return D


PARTIES = ['Manteau', 'Arme', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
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
CLE = 'kaibagrid_rocketmonster_b:96x120:normale'
NOM_JS = 'KAIBAGRID_ROCKETMONSTER_B_HD'
SORTIE = 'kaibagrid_rocketmonster_b-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rugit': 'rugit'})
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
GENOU = 101
TOUT = lambda x, y: True

PIECES = [
    ('manteau',       'torse',        U((17.0, 19.0)), 'Manteau',         TOUT),
    ('arme',          'torse',        U((24.0, 24.0)), 'Arme',            TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 44.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((28.4, 19.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 44.0)))
# sa traînée : le brun de la taupe
FANTOME = {'couleur': '#7a5634', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Manteau', 'manteau'), ('Arme', 'arme'), ('Tête', 'tete'),
                       ('Jambe proche', 'cuisse_p')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'manteau', 'arme') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom in ('manteau', 'arme') and devant.startswith(('cuisse', 'tibia', 'torse', 'bras_l')): return False
    return True


def vivant(nom, t):
    """Les pans du manteau qui suivent, lourds."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'manteau': 2 * s}
    if nom.startswith('course'): return {'manteau': 10 + 3 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'dash_arriere'): return {'manteau': 18}
    if nom == 'plongeon': return {'manteau': -6}
    if nom == 'etourdi': return {'manteau': 5 * s}
    return {'manteau': 4}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def berce(i):
    """L'image i (sur 8) de l'attente : il berce la bête, tout le corps qui
    tangue d'un pied sur l'autre, la main qui balance, la tête penchée."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'torse': 2 * s, 'tete': 8 + 4 * s, 'cuisse_p': -3 * s, 'tibia_p': 3 * max(0, s),
              'cuisse_l': 3 * s, 'tibia_l': 3 * max(0, -s)},
             bras('p', RP[0] + 6 * s, RP[1] - 12 * s), bras('l', RL[0] - 4 * s, RL[1] - 4 * s),
             rot=2.5 * s, x=.5 * s, y=.4 * abs(s))


ATTENTE = [(i / 8, berce(i)) for i in range(8)]

# Le lancer : il fait ROULER la cage-balle comme une boule de bowling, le bras
# qui part de derrière, au ras du sol, le dos qui se plie.
LANCER = [
    (0, P({'torse': -6, 'tete': 0, 'cuisse_p': 8, 'tibia_p': 10, 'cuisse_l': -14, 'tibia_l': 12, 'manteau': -4},
          bras('p', 150, 140, -6), bras('l', 40, 20, -6), rot=-2, x=-2)),
    (.3, P({'torse': 16, 'tete': -12, 'cuisse_p': -30, 'tibia_p': 30, 'cuisse_l': 22, 'tibia_l': 14, 'manteau': 10},
           bras('p', 60, 30, 24), bras('l', 130, 120, 24), rot=8, x=3, y=3)),
    (.65, P({'torse': 12, 'tete': -10, 'cuisse_p': -26, 'tibia_p': 26, 'cuisse_l': 20, 'tibia_l': 12, 'manteau': 8},
            bras('p', 30, 0, 20), bras('l', 120, 110, 20), rot=6, x=3, y=2)),
    (1, P({}, *REPOS)),
]

# La charge : il se dresse comme un OURS, les deux bras écartés, et rugit.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -8, 'tete': -10, 'cuisse_p': -6, 'tibia_p': 4, 'cuisse_l': 8, 'manteau': 6},
          bras('p', -150, -110, -8), bras('l', -40, -80, -8), rot=-3, y=-2, sx=1.04, sy=1.04)),
]

# Le dash : le COUP D'ÉPAULE, tête baissée, comme un taureau.
DASH = [
    (0, P({'torse': 6, 'tete': 6, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': 8, 'tibia_l': 10},
          bras('l', 100, 70, 6), bras('p', 100, 60, 6), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 14, 'tete': 12, 'cuisse_p': -36, 'tibia_p': 30, 'cuisse_l': 30, 'tibia_l': 20, 'manteau': 22},
            bras('l', 60, 20, 22), bras('p', 80, 20, 22), rot=12, x=6, y=1)),
    (.6, P({'torse': 12, 'tete': 10, 'cuisse_p': -30, 'tibia_p': 26, 'cuisse_l': 26, 'tibia_l': 18, 'manteau': 20},
           bras('l', 64, 24, 20), bras('p', 84, 24, 20), rot=11, x=7)),
    (1, P({'torse': 3}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.75, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-2)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.8
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rugit')]
ANIMS['dash']['tete'] = [(0, 'rugit')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
