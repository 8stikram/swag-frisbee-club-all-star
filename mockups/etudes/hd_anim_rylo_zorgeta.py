# -*- coding: utf-8 -*-
# RYLO ZORGETA HD — PROPOSITION A « le prince orgueilleux » (18/12/2026).
# Chapitre 9, le SECOND de l'Hydre d'Umbra, le bras droit du capitaine
# (salle : juste avant lui). APERÇU SEULEMENT : pas enregistré dans
# persos-hd.js, pas exporté. Création originale en parodie (aucun logo) :
#   - le PRINCE GUERRIER d'abord : la crinière noire dressée en FLAMME, la
#     pointe sur le front, les sourcils froncés, l'ARMURE de plastron blanc
#     aux épaulières en ailes sur la combinaison sombre, les gants et les
#     bottes blancs ; les BRAS CROISÉS, toujours ; le Final Flash (les deux
#     paumes jetées en avant) ;
#   - le GARÇON DES TÉNÈBRES : les pointes de la crinière ARGENTÉES, le
#     BANDEAU noir des yeux remonté sur le front, ses deux longues queues au
#     vent ;
#   - le SABREUR AUX TROIS LAMES : un sabre DANS LA BOUCHE, la CICATRICE qui
#     ferme un œil, les trois anneaux d'or à l'oreille, la ceinture de
#     ventre (HARAMAKI) verte ;
#   - le CHEVALIER DÉCHU : les lames sont des SABRES LASER ROUGES INSTABLES à
#     garde en croix (crépitants, dentelés), la courte cape noire en lambeaux.
#   Bras croisés, il tient deux lames : l'une pointe vers le sol devant lui,
#   l'autre monte derrière son épaule ; la troisième dans les dents : un X.
# Parti pris : silhouette VERTICALE et compacte, la flamme de cheveux en
# haut, les trois lames en éventail ; palette noir et blanc, violet d'Umbra,
# le rouge des lames et le vert du haramaki en accents.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le mépris, un œil fermé par la cicatrice) et
# « cri » (l'œil blanc qui flamboie, les veines, les dents serrées sur la lame).
# Ses gestes (à lui) :
#   - à l'attente il S'IMPATIENTE, bras croisés, le pied qui tape, le menton
#     qui se détourne, les lames qui crépitent ;
#   - le lancer : le FINAL FLASH, les deux bras jetés droit devant, les deux
#     lames pointées comme un rayon ;
#   - la charge : il ÉCARTE LES BRAS, un devant, un derrière, et crie ;
#   - le dash : il VOLE, couché en avant, les bras toujours croisés.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
COMBI = ('#7a6a9a', '#2e2640', '#221c32', '#181424', '#06040c')
COMBI_LOIN = ('#6a5c88', '#282136', '#1c1729', '#14101e', '#050309')
BLANC = ('#ffffff', '#eef0f6', '#c6cad8', '#8a8ea4', '#2e3044')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
NOIR = ('#5a5466', '#22202a', '#18161e', '#100e14', '#040306')
CHEVEU = ('#4a4a5e', '#16161e', '#101016', '#0a0a0e', '#020204')
ARGENT = ('#ffffff', '#d8dce8', '#a8aec4', '#70768e', '#262a3a')
VERT = ('#d0ffa0', '#5ec040', '#3e9a2a', '#24661a', '#0a2406')
OR = ('#fff2a8', '#e8b830', '#b88418', '#7a5408', '#2e1e02')
PEAU = ('#ffe0c4', '#f0b48e', '#cc8c6a', '#9a6248', '#3c2014')
SABRE = ('#ffffff', '#ffd0d8', '#ff3a4a', '#d0101e', '#7a0010')
ACIER = ('#ffffff', '#c8ccd8', '#9098aa', '#5a6072', '#1c1e28')

MAT = {
    'cape': ton(*NOIR, seuils=(.26, .58, .86), groupe='cape'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='cape'),
    'brasB': ton(*COMBI_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'epauleB': ton(*BLANC, seuils=(.3, .6, .86), groupe='epauleB'),
    'jambeB': ton(*COMBI_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*BLANC, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*COMBI, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*BLANC, seuils=(.3, .62, .88), groupe='botteA'),
    'combi': ton(*COMBI, seuils=(.24, .56, .84), groupe='combi'),
    'plastron': ton(*BLANC, seuils=(.22, .54, .84), groupe='plastron'),
    'haramaki': ton(*VERT, seuils=(.26, .58, .86), groupe='haramaki'),
    'or': ton(*OR, separe=False),
    'umbra': ton(*VIOLET, separe=False),
    'cheveu': ton(*CHEVEU, seuils=(.26, .58, .86), groupe='cheveu'),
    'argent': ton(*ARGENT, seuils=(.3, .6, .86), groupe='cheveu'),
    'bandeau': ton(*NOIR, seuils=(.3, .6, .86), groupe='bandeau'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'oeil': ton('#ffffff', '#0a0a10', '#0a0a10', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'bouche': ton('#c04a4a', '#5a1414', '#3a0a0a', '#220404', '#000000', separe=False),
    'brasL': ton(*COMBI_LOIN, seuils=(.3, .6, .86), groupe='brasL'),
    'gantL': ton(*BLANC, seuils=(.3, .6, .86), groupe='gantL'),
    'poignee': ton(*ACIER, seuils=(.3, .6, .86), groupe='poignee'),
    'sabre': ton(*SABRE, separe=False),
    'brasA': ton(*COMBI, seuils=(.28, .6, .86), groupe='brasA'),
    'epauleA': ton(*BLANC, seuils=(.26, .58, .86), groupe='epauleA'),
    'gantA': ton(*BLANC, seuils=(.28, .6, .86), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'cri': dict(visage='cri')}

BRAS = {'B': [(33.4, 23.0), (34.6, 30.6), (20.6, 28.4)],
        'A': [(17.0, 23.4), (16.4, 32.0), (30.4, 31.0)]}
JAMBE = {'B': [(28.4, 40.6), (29.6, 48.8), (30.4, 55.4)],
         'A': [(21.6, 40.8), (20.6, 49.0), (19.8, 55.6)]}
TETE = (27.4, 13.6)
# les lames : poignée (pommeau -> émetteur) puis pointe
LAME_P = [(30.6, 29.6), (32.4, 34.2), (43.2, 53.4)]
LAME_L = [(20.8, 29.8), (18.0, 25.2), (5.2, 3.6)]
LAME_B = [(30.4, 18.0), (35.2, 18.2), (44.6, 19.8)]


def sabre(D, pommeau, emetteur, pointe):
    """Le sabre laser rouge INSTABLE à garde en croix : la poignée d'acier,
    les deux petites lames de la garde, la lame dentelée qui crépite."""
    (x0, y0), (x1, y1), (x2, y2) = pommeau, emetteur, pointe
    L = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    nx, ny = -uy, ux
    D.trait([emetteur, pointe], 2.2, 'sabre:shade')
    n = int(L / 1.6)
    for i in range(1, n):                                                               # les éclats qui crépitent
        t = i / n
        s = 1 if i % 2 else -1
        cx, cy = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
        h = 1.6 + .7 * ((i * 7) % 3)
        D.poly([(cx - ux * .6, cy - uy * .6), (cx + nx * s * h + ux * .3, cy + ny * s * h + uy * .3),
                (cx + ux * .7, cy + uy * .7)], 'sabre:shade' if i % 3 else 'sabre:deep')
    D.trait([emetteur, (x2 - ux * .6, y2 - uy * .6)], .9, 'sabre:hi')
    # la garde en croix : deux petites lames de part et d'autre de l'émetteur
    gx, gy = x1 - ux * .9, y1 - uy * .9
    D.trait([(gx - nx * 2.4, gy - ny * 2.4), (gx + nx * 2.4, gy + ny * 2.4)], 1.4, 'sabre:shade')
    D.trait([(gx - nx * 2.0, gy - ny * 2.0), (gx + nx * 2.0, gy + ny * 2.0)], .5, 'sabre:hi')
    D.trait([pommeau, (gx, gy)], 1.7, 'poignee')
    D.trait([(gx - nx * .9, gy - ny * .9), (gx + nx * .9, gy + ny * .9)], .8, 'poignee:deep')
    for k in (.35, .6):
        x, y = x0 + (gx - x0) * k, y0 + (gy - y0) * k
        D.trait([(x - nx * .8, y - ny * .8), (x + nx * .8, y + ny * .8)], .35, 'poignee:deep')


def botte(D, x, y, m):
    """La botte blanche du prince, au bout doré."""
    D.poly([(x - 3.0, y - 9.0), (x + 2.8, y - 9.2), (x + 3.0, y - 2.6), (x + 6.0, y - 1.2), (x + 6.2, y + 1.8),
            (x - 3.2, y + 1.8)], m)
    D.poly([(x - 3.4, y - 9.8), (x + 3.2, y - 10.0), (x + 3.0, y - 8.4), (x - 3.2, y - 8.2)], 'or:shade')
    D.trait([(x - 2.4, y - 7.6), (x - 2.2, y - 1.0)], .6, m + ':hi')
    D.poly([(x + 3.6, y - 1.0), (x + 6.2, y - .6), (x + 6.2, y + 1.8), (x + 3.4, y + 1.8)], 'or:base')
    D.rect(x - 3.2, y + 1.0, x + 6.2, y + 1.8, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la courte cape noire en lambeaux, doublée de violet
    D.calque('Cape', 'Cape')
    D.poly([(19.6, 20.6), (31.6, 20.4), (31.0, 30.0), (26.0, 40.0), (21.0, 48.0), (16.6, 46.6), (14.4, 50.6),
            (11.6, 47.0), (8.4, 49.6), (8.6, 44.0), (11.0, 34.0), (15.4, 24.6)], 'cape')
    D.poly([(11.0, 34.0), (8.6, 44.0), (8.4, 49.6), (11.6, 47.0), (12.4, 40.0), (13.6, 33.0)], 'doublure')
    D.trait([(14.6, 30.0), (12.6, 44.0)], .45, 'cape:hi')
    D.trait([(18.6, 30.0), (16.4, 45.0)], .45, 'cape:deep')

    # ---- le haut du bras lointain : l'épaulière en aile, la combinaison
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'][:2], (5.0,), 'brasB')
    D.poly([(30.4, 20.4), (36.0, 19.6), (38.6, 22.6), (37.0, 25.6), (32.0, 25.4)], 'epauleB')
    D.trait([(31.0, 20.8), (36.4, 20.2)], .4, 'epauleB:hi')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.8, 5.0), 'jambeB')
    botte(D, 30.4, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.2, 5.4), 'jambeA')
    D.trait([(20.6, 42.0), (20.0, 47.6)], .5, 'jambeA:hi')
    botte(D, 19.8, 58.0, 'botteA')

    # ---- le corps : la combinaison, le plastron blanc, le haramaki vert
    D.calque('Corps', 'Corps')
    D.poly([(18.0, 20.6), (33.0, 20.4), (34.4, 27.0), (32.6, 36.0), (33.6, 41.2), (18.4, 41.4), (19.0, 36.0),
            (17.0, 27.0)], 'combi')
    D.poly([(18.6, 21.4), (32.4, 21.2), (33.8, 27.2), (31.6, 33.8), (20.0, 34.0), (17.8, 27.4)], 'plastron')
    D.poly([(20.4, 21.0), (24.6, 20.8), (24.6, 26.0), (21.6, 26.4)], 'combi')                # les bretelles
    D.poly([(28.0, 20.8), (32.2, 20.6), (31.0, 26.0), (28.4, 26.2)], 'combi')
    D.trait([(18.6, 21.6), (17.8, 27.2)], .5, 'plastron:hi')
    D.trait([(20.0, 33.8), (31.6, 33.6)], .6, 'plastron:deep')
    D.poly(ellipse_pts(26.6, 29.4, 1.6, 1.2, 12), 'umbra:base')                             # la gemme d'Umbra
    D.rect(26.0, 28.8, 26.6, 29.2, 'umbra:hi')
    D.poly([(18.8, 34.6), (33.0, 34.4), (33.6, 40.0), (18.8, 40.4)], 'haramaki')            # le haramaki vert
    for y in (36.6, 38.4):
        D.trait([(19.0, y), (33.2, y - .2)], .4, 'haramaki:shade')
    D.trait([(19.0, 34.4), (33.0, 34.2)], .4, 'haramaki:hi')

    # ---- la tête : la flamme de cheveux, le bandeau, le visage, la lame
    #      dans la bouche
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    # le bandeau noir des yeux, descendu autour du cou, ses queues au vent
    D.poly([(cx - 3.8, cy + 5.4), (cx + 3.6, cy + 6.2), (cx + 3.2, cy + 7.6), (cx - 4.0, cy + 7.0)], 'bandeau')
    D.poly([(cx - 3.6, cy + 5.8), (cx - 8.6, cy + 6.4), (cx - 12.2, cy + 5.0), (cx - 9.6, cy + 7.6),
            (cx - 3.6, cy + 7.2)], 'bandeau')
    D.poly([(cx - 3.6, cy + 6.4), (cx - 7.4, cy + 9.4), (cx - 10.2, cy + 11.0), (cx - 7.0, cy + 10.8),
            (cx - 3.0, cy + 7.6)], 'bandeau')
    D.trait([(cx - 3.4, cy + 5.8), (cx + 3.2, cy + 6.4)], .35, 'bandeau:hi')
    D.poly(ellipse_pts(cx + .8, cy + 1.0, 4.6, 5.6), 'peau')
    D.poly([(cx + 3.8, cy + .2), (cx + 6.6, cy + 2.6), (cx + 4.4, cy + 3.2)], 'peau')          # le nez pointu
    D.poly(ellipse_pts(cx - 2.4, cy + 1.6, 1.2, 1.7, 10), 'peau:shade')                   # l'oreille
    for k in range(3):                                                                    # les trois anneaux d'or
        D.poly(ellipse_pts(cx - 2.6, cy + 3.0 + k * .9, .5, .45, 8), 'or:base')
    # la flamme noire dressée, très haute, les pointes argentées ; la pointe
    # sur le front, les tempes dégarnies
    flamme = [(cx - 4.0, cy + 3.0), (cx - 5.4, cy - 1.0), (cx - 9.6, cy - 4.0), (cx - 6.8, cy - 5.0),
              (cx - 10.2, cy - 9.0), (cx - 6.6, cy - 8.6), (cx - 8.4, cy - 12.8), (cx - 4.6, cy - 10.6),
              (cx - 4.4, cy - 13.6), (cx - 1.6, cy - 10.8), (cx + .6, cy - 13.6), (cx + 1.8, cy - 9.8),
              (cx + 4.6, cy - 12.2), (cx + 4.4, cy - 8.0), (cx + 7.0, cy - 8.4), (cx + 5.4, cy - 4.8),
              (cx + 3.4, cy - 3.6), (cx + 2.0, cy - 4.2), (cx + 1.0, cy - 2.4), (cx - .4, cy - 3.8),
              (cx - 2.0, cy - 2.6), (cx - 2.6, cy + 1.0)]
    D.poly(flamme, 'cheveu')
    for (a, b, c) in (((cx - 10.2, cy - 9.0), (cx - 7.6, cy - 7.4), (cx - 8.8, cy - 7.2)),
                      ((cx - 8.4, cy - 12.8), (cx - 6.4, cy - 10.0), (cx - 7.6, cy - 10.0)),
                      ((cx - 4.4, cy - 13.6), (cx - 3.4, cy - 11.0), (cx - 4.6, cy - 11.2)),
                      ((cx + .6, cy - 13.6), (cx + 1.2, cy - 11.0), (cx - .2, cy - 11.4)),
                      ((cx + 4.6, cy - 12.2), (cx + 4.4, cy - 9.6), (cx + 3.4, cy - 10.2)),
                      ((cx + 7.0, cy - 8.4), (cx + 5.8, cy - 6.6), (cx + 5.4, cy - 7.8)),
                      ((cx - 9.6, cy - 4.0), (cx - 7.4, cy - 3.6), (cx - 7.8, cy - 4.6))):
        D.poly([a, b, c], 'argent')
    D.trait([(cx - 4.4, cy - 3.0), (cx - 6.0, cy - 9.4)], .5, 'cheveu:hi')
    D.trait([(cx - .6, cy - 5.0), (cx - 1.0, cy - 10.6)], .5, 'cheveu:hi')
    D.trait([(cx + 3.0, cy - 5.6), (cx + 3.6, cy - 9.0)], .4, 'cheveu:hi')
    # le sabre dans la bouche
    ex, ey = round(cx * 2), round(cy * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'cheveu:base', 'B': 'cheveu:hi', 's': 'peau:shade', 'S': 'peau:deep',
         'r': 'bouche', 't': 'blanc', 'T': 'blanc:shade', 'c': 'peau:deep', 'v': 'umbra:hi'}
    if P['visage'] == 'cri':
        D.motif(96, ex + 1, ey - 2, ["b         b",
                                     " bbbb  bbbb",
                                     "   bb  bb  ",
                                     " vwwwS  ww ",
                                     "  wwwS  ww ",
                                     " S  S   S  "], k)
    else:
        # l'œil proche fermé, barré par la cicatrice ; l'autre plissé de mépris
        D.motif(96, ex + 1, ey - 3, ["   c       ",
                                     "b   c     b",
                                     " bbbbc  bbb",
                                     "   bbc bb  ",
                                     " SSSS c kkw",
                                     "  sss c kk ",
                                     "       ss  "], k)
    D.motif(96, ex + 5, ey + 7, ["TtTtTt", "SSSSSS"], k)
    sabre(D, *LAME_B)

    # ---- l'avant-bras lointain, croisé sous l'autre, son gant blanc
    D.calque('Avant-bras lointain', 'Avant-bras lointain')
    D.trait(BRAS['B'][1:], 4.4, 'brasL')
    D.trait([(33.6, 28.6), (24.0, 26.8)], .4, 'brasL:hi')
    D.poly(ellipse_pts(21.0, 28.6, 2.4, 2.2), 'gantL')
    D.trait([(23.6, 26.4), (23.8, 30.8)], 1.0, 'gantL:shade')                               # le revers du gant
    D.calque('Sabre lointain', 'Sabre lointain')
    sabre(D, *LAME_L)

    # ---- le bras proche : l'épaulière en aile, la combinaison, le gant
    #      blanc croisé par-dessus
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.4, 4.8), 'brasA')
    D.trait([(19.0, 30.0), (27.0, 29.6)], .45, 'brasA:hi')
    D.poly([(12.0, 22.4), (17.4, 19.4), (22.4, 20.4), (21.6, 24.4), (17.0, 26.6), (12.6, 26.2)], 'epauleA')
    D.trait([(12.6, 22.4), (17.4, 19.8), (21.6, 20.6)], .45, 'epauleA:hi')
    D.trait([(13.0, 25.6), (21.0, 24.0)], .5, 'umbra:base')
    D.poly(ellipse_pts(30.4, 30.8, 2.6, 2.4), 'gantA')                                    # le poing
    D.trait([(27.6, 28.6), (27.8, 33.0)], 1.0, 'gantA:shade')                               # le revers du gant
    D.calque('Sabre proche', 'Sabre proche')
    sabre(D, *LAME_P)
    D.poly(ellipse_pts(31.0, 31.4, 1.6, 1.3, 10), 'gantA')                                # les doigts serrés
    return D


PARTIES = ['Cape', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Avant-bras lointain',
           'Sabre lointain', 'Bras proche', 'Sabre proche']
DEVANT = ('Avant-bras lointain', 'Sabre lointain', 'Bras proche', 'Sabre proche')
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
CLE = 'rylo_zorgeta:96x120:normale'
NOM_JS = 'RYLO_ZORGETA_HD'
SORTIE = 'rylo_zorgeta-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'cri': 'cri'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('cape',          'torse',        U((25.6, 21.0)), 'Cape',            TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 40.6)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.2, 21.0)), 'Tete',            TOUT),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Avant-bras lointain', TOUT),
    ('sabre_l',       'bras_l_avant', MA_L,          'Sabre lointain',  TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('sabre_p',       'bras_p_avant', MA_P,          'Sabre proche',    TOUT),
]
RACINE = ('bassin', U((25.6, 40.6)))
# sa traînée : le rouge des lames
FANTOME = {'couleur': '#ff3a4a', 'force': .7, 'opacite': .34}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = {'p': C.angle(LAME_P[1], LAME_P[2]), 'l': C.angle(LAME_L[1], LAME_L[2])}


def lame(cote, avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise` (à
    l'écran) quand l'avant-bras pointe vers `avant_ecran`."""
    return {'sabre_' + cote: vise - LAME0[cote] - (avant_ecran - REPOS_BRAS[cote][1])}


DEVANT_OK = ('bras_p', 'bras_l_avant', 'sabre')


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Tête', 'tete'), ('Cape', 'cape'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Jambe lointaine', 'tibia_l')),
                      lambda n: n.startswith(DEVANT_OK))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'cape') and devant.startswith(DEVANT_OK): return False
    if nom.startswith(('cuisse', 'tibia')) and devant.startswith(('torse',) + DEVANT_OK): return False
    if nom.startswith(('bras', 'sabre')) and devant.startswith(DEVANT_OK): return False
    if nom == 'cape' and devant.startswith(('cuisse', 'tibia', 'torse', 'bras_l')): return False
    return True


def vivant(nom, t):
    """La cape en lambeaux qui flotte."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cape': 3 * s}
    if nom.startswith('course'): return {'cape': 16 + 4 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'dash_arriere'): return {'cape': 30}
    if nom == 'plongeon': return {'cape': -6}
    if nom == 'etourdi': return {'cape': 8 * s}
    return {'cape': 6}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def impatient(i):
    """L'image i (sur 8) de l'attente : bras croisés, le pied proche qui
    tape (deux fois par tour), le menton qui se détourne puis revient, les
    lames qui crépitent d'un cran."""
    t = i / 8
    tape = 1 if i in (1, 5) else 0
    d = (1 - math.cos(2 * math.pi * t)) / 2
    return P({'tete': -7 * d, 'torse': -1 * d, 'cuisse_p': -6 * tape, 'tibia_p': 10 * tape,
              'sabre_p': 3 * (1 if i % 2 else -1), 'sabre_l': 3 * (-1 if i % 2 else 1)}, *REPOS,
             y=-.3 * d, sy=1 + .015 * d)


ATTENTE = [(i / 8, impatient(i)) for i in range(8)]

# Le lancer : le FINAL FLASH, les deux bras jetés droit devant, les lames
# pointées devant comme un rayon.
LANCER = [
    (0, P({'torse': -10, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 12, 'tibia_l': 4, 'cape': -4},
          bras('p', 170, 150, -10), bras('l', 160, 140, -10), lame('p', 150, -60), lame('l', 140, -120),
          rot=-4, x=-2)),
    (.3, P({'torse': 8, 'tete': 4, 'cuisse_p': -26, 'tibia_p': 14, 'cuisse_l': 20, 'tibia_l': 10, 'cape': 16},
           bras('p', -4, -4, 10), bras('l', -10, -8, 10), lame('p', -4, -2), lame('l', -8, -8), rot=5, x=3)),
    (.65, P({'torse': 6, 'tete': 3, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8, 'cape': 12},
            bras('p', 4, 4, 8), bras('l', -2, 0, 8), lame('p', 4, 6), lame('l', 0, 0), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : il ÉCARTE LES BRAS, l'un devant, l'autre derrière, et crie.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -8, 'cuisse_p': -14, 'tibia_p': 12, 'cuisse_l': 16, 'tibia_l': 6, 'cape': 10},
          bras('p', 190, 180, -4), bras('l', 8, -4, -4), lame('p', 180, 190), lame('l', -4, -14),
          rot=-2, y=1, sx=1.02, sy=.98)),
]

# Le dash : il VOLE, couché en avant, les bras toujours croisés.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': 8, 'tibia_l': 10}, *REPOS, y=2, sx=1.04, sy=.96)),
    (.25, P({'torse': 8, 'tete': -16, 'cuisse_p': 20, 'tibia_p': 20, 'cuisse_l': 34, 'tibia_l': 30, 'cape': 40},
            *REPOS, rot=34, x=6, y=-4)),
    (.6, P({'torse': 8, 'tete': -14, 'cuisse_p': 18, 'tibia_p': 18, 'cuisse_l': 32, 'tibia_l': 28, 'cape': 36},
           *REPOS, rot=30, x=7, y=-4)),
    (1, P({'torse': 2}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.95, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-4,
                          bras_course=lambda s, corps: (bras('p', RP[0] + 4 * s, RP[1] + 4 * s, corps),
                                                        bras('l', RL[0] - 4 * s, RL[1] - 4 * s, corps)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.0
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'cri'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'cri')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
