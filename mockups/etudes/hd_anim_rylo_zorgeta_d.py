# -*- coding: utf-8 -*-
# RYLO ZORGETA HD — PROPOSITION D « le prince noir » (18/12/2026).
# Chapitre 9, le SECOND de l'Hydre d'Umbra, le bras droit du capitaine
# (salle : juste avant lui). APERÇU SEULEMENT : pas enregistré dans
# persos-hd.js, pas exporté. Création originale en parodie (aucun logo).
# Deuxième série (D, E, F) : plus LISIBLE, MOINS COLORÉE, plus BADASS ; peu
# de grandes masses, palette resserrée (noir, gris acier, l'argent des
# cheveux, le rouge des lames), une pointe de violet d'Umbra.
# Ici le PRINCE passe devant, droit comme un I, avec le froid du DÉSERTEUR
# (version 3, retour du joueur : « plus Vegeta, Sasuke ») :
#   - le PRINCE GUERRIER : la FLAMME de cheveux noirs dressée bien droite vers
#     le haut, la pointe en V sur le front, les tempes dégarnies ; les
#     sourcils froncés, le regard dur et orgueilleux ; les BRAS CROISÉS ;
#     l'armure d'acier à grandes épaulières relevées et ventre à bandes ;
#   - le DÉSERTEUR AU REGARD FROID : l'œil ROUGE à virgule noire, une mèche
#     qui tombe sur la tempe, le col ouvert en V, la grosse CORDE VIOLETTE
#     nouée à la taille (le seul violet, celui d'Umbra), l'air nonchalant ;
#   - le GARÇON DES TÉNÈBRES : les MÈCHES D'ARGENT (la mèche de la tempe, la
#     nuque), la combinaison noire de l'ombre ;
#   - le SABREUR : TROIS lames, une dans chaque poing, la troisième DANS LA
#     BOUCHE ; la cicatrice sur l'œil ;
#   - le CHEVALIER DÉCHU : les SABRES LASER ROUGES INSTABLES à garde en croix,
#     la longue CAPE noire à capuche rabattue.
# Parti pris : silhouette en FLÈCHE, la flamme droite en haut, les deux lames
# qui tombent en Λ des bras croisés jusqu'au sol, la cape derrière.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le regard dur, l'œil rouge, la cicatrice) et
# « cri » (les yeux grands ouverts, les dents serrées sur la lame).
# Ses gestes (à lui) :
#   - à l'attente il S'IMPATIENTE : bras croisés, le pied qui tape, le menton
#     qui se détourne, les lames qui crépitent ;
#   - le lancer : le FLASH FINAL, les deux bras jetés droit devant ;
#   - la charge : il ÉCARTE LES BRAS, une lame devant, l'autre derrière, et crie ;
#   - le dash : il VOLE, couché en avant, les bras toujours croisés.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
NOIR = ('#5c5a6a', '#1e1d25', '#16151c', '#0e0d13', '#040305')
ACIER = ('#eef0f6', '#9aa0b0', '#747a8a', '#4c5160', '#14161c')
CHEVEU = ('#565a72', '#202029', '#15151c', '#0b0b10', '#020203')
ARGENT = ('#ffffff', '#d8dce8', '#a8aec4', '#70768e', '#262a3a')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
PEAU = ('#fce4cc', '#f3caa4', '#dba27a', '#b57a58', '#6b3a26')
SABRE = ('#ffffff', '#ffd0d8', '#ff3a4a', '#d0101e', '#7a0010')

MAT = {
    'cape': ton(*NOIR, seuils=(.26, .58, .86), groupe='cape'),
    'brasB': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasB'),
    'epauleB': ton(*ACIER, seuils=(.3, .6, .86), groupe='epauleB'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*ACIER, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*ACIER, seuils=(.3, .62, .88), groupe='botteA'),
    'combi': ton(*NOIR, seuils=(.24, .56, .84), groupe='combi'),
    'plastron': ton(*ACIER, seuils=(.22, .54, .84), groupe='plastron'),
    'umbra': ton(*VIOLET, separe=False),
    'corde': ton(*VIOLET, seuils=(.26, .58, .86), groupe='corde'),
    'cheveu': ton(*CHEVEU, seuils=(.26, .58, .86), groupe='cheveu'),
    'argent': ton(*ARGENT, seuils=(.3, .6, .86), groupe='argent'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'oeil': ton('#ffffff', '#0a0a10', '#0a0a10', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'iris': ton('#a8aec4', '#3a3c4e', '#22232e', '#08080b', '#000000', separe=False),
    'levre': ton('#c47a6a', '#a8645a', '#7a3a30', '#4a1410', '#000000', separe=False),
    'bouche': ton('#c04a4a', '#5a1414', '#3a0a0a', '#220404', '#000000', separe=False),
    'brasL': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasL'),
    'gantL': ton(*ACIER, seuils=(.3, .6, .86), groupe='gantL'),
    'poignee': ton(*ACIER, seuils=(.3, .6, .86), groupe='poignee'),
    'sabre': ton(*SABRE, separe=False),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'epauleA': ton(*ACIER, seuils=(.26, .58, .86), groupe='epauleA'),
    'gantA': ton(*ACIER, seuils=(.28, .6, .86), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'cri': dict(visage='cri')}

BRAS = {'B': [(33.4, 23.0), (34.6, 30.6), (20.6, 28.4)],
        'A': [(17.0, 23.4), (16.4, 32.0), (30.4, 31.0)]}
JAMBE = {'B': [(28.4, 40.6), (29.8, 48.8), (30.6, 55.4)],
         'A': [(21.8, 40.8), (20.8, 49.0), (20.2, 55.6)]}
TETE = (27.4, 13.6)

# Le visage, pixel par pixel (coin haut-gauche en x 44, y 19 du 96x120) ;
# ' ' laisse voir les formes (la flamme, l'argent, la poignée dans la bouche).
# G I : cheveux (base, sombre : sourcils et cils) ; M N J K L : la peau ;
# O a 1 y : l'œil noir (blanc, iris, pupille, reflet) ; v R k : l'œil rouge
# (iris, reflet, virgules) ; U V W X : la mèche d'argent ; t r 4 : les dents,
# les lèvres, la pointe du nez.
CLES_VISAGE = {'G': 'cheveu:base', 'I': 'cheveu:deep', 'M': 'peau:hi', 'N': 'peau:base', 'J': 'peau:shade',
               'K': 'peau:deep', 'L': 'peau:out', 'O': 'blanc:base', 'a': 'iris:base', '1': 'iris:deep',
               'y': 'iris:hi', 'v': 'sabre:deep', 'R': 'sabre:shade', 'k': 'oeil:base', 'U': 'argent:hi',
               'V': 'argent:base', 'W': 'argent:shade', 'X': 'argent:deep', 't': 'blanc:base', 'r': 'levre:base',
               '4': 'levre:base'}
_VISAGE = [
    "GGGGGGGGGGGGGGGGGGGGGGG ",
    "GGGGGGGGGGGGGGGGGGGGG   ",
    "GGGGGUGKKGGGGGGGGKKK    ",
    "GGGGGVKJJKGGGGGGKJJL    ",
    "GGGGGVJNNJKGGGGKJJJL    ",
    " GGGGWNNNNJKGGKJJJJJL   ",
    " GGGGWIINNNJKKJJJIIJL   ",
    "  GGGWNNIINNJJJIIJJJL   ",
    "  GGGXNNNIIIKKIIJJJL    ",
    "  GGGXIIIIINNNIIIIIL    ",
    "   GJNNOa1aNNKOvkvJJL   ",
    "   GJJNOyaaNMKORvkJJL   ",
    "   GJKNMJJNNMKJJJJJJJK  ",
    "   GKNNNNNNNNKJJJJJJJL  ",
    "   G NJNNNNNNK4JJJJJK   ",
    "      NJNNNNNNKJJJJL    ",
    "      KNJNNNNrttttrL    ",
    "    JJJKNJNNNNJ         ",
    "    JJJJKNJNNNJ         ",
    "    JJJJJKLLNNJJLL      ",
    "    JJJJJJKKLLLL        ",
    "    JJJJJJJJKKK         ",
]


def _retouche(lignes, x0, y0, pixels):
    g = [list(r) for r in lignes]
    for (x, y), v in pixels.items(): g[y - y0][x - x0] = v
    return [''.join(r) for r in g]


# le cri : les sourcils plus froncés encore, les dents découvertes autour de la poignée
_CRI = {}
for p in ((51, 25), (52, 25), (62, 25), (61, 25)): _CRI[p] = 'K'
for p in ((51, 26), (52, 26), (53, 26), (53, 27), (54, 27), (55, 27), (55, 28),
          (58, 28), (58, 27), (59, 27), (60, 26), (61, 26), (62, 26)):
    _CRI[p] = 'I'
for p in ((54, 26), (56, 27), (57, 27)): _CRI[p] = 'K'
for x in range(57, 63): _CRI[x, 34] = 't' if 57 < x < 62 else 'r'
for x in range(58, 62): _CRI[x, 38] = 't' if 58 < x < 61 else 'r'
VISAGE_PX = {'normale': _VISAGE, 'cri': _retouche(_VISAGE, 44, 19, _CRI)}
# les lames : poignée (pommeau -> émetteur) puis pointe ; elles tombent en Λ
LAME_P = [(29.6, 29.2), (31.6, 32.8), (43.8, 53.0)]
LAME_L = [(21.4, 26.6), (19.6, 30.2), (5.0, 49.0)]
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
    """La botte d'acier du prince, au bout plus sombre."""
    D.poly([(x - 3.0, y - 9.0), (x + 2.8, y - 9.2), (x + 3.0, y - 2.6), (x + 6.0, y - 1.2), (x + 6.2, y + 1.8),
            (x - 3.2, y + 1.8)], m)
    D.trait([(x - 3.2, y - 8.8), (x + 2.8, y - 9.0)], .7, m + ':deep')
    D.trait([(x - 2.4, y - 7.6), (x - 2.2, y - 1.0)], .6, m + ':hi')
    D.poly([(x + 3.6, y - 1.0), (x + 6.2, y - .6), (x + 6.2, y + 1.8), (x + 3.4, y + 1.8)], m + ':shade')
    D.rect(x - 3.2, y + 1.0, x + 6.2, y + 1.8, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la longue cape noire, la capuche rabattue dans la nuque
    D.calque('Cape', 'Cape')
    D.poly([(19.0, 20.6), (32.6, 20.4), (33.6, 30.0), (35.0, 44.0), (36.4, 56.4), (32.4, 55.0), (28.6, 57.8),
            (24.4, 55.2), (19.6, 58.0), (15.4, 54.8), (10.8, 57.4), (7.8, 52.4), (9.4, 40.0), (12.6, 28.0),
            (15.4, 22.6)], 'cape')
    D.trait([(13.6, 28.0), (10.6, 50.0)], .5, 'cape:hi')
    for (a, b) in (((16.6, 30.0), (14.6, 54.0)), ((20.0, 44.0), (19.4, 57.0)), ((33.0, 34.0), (34.6, 54.0))):
        D.trait([a, b], .45, 'cape:deep')
    D.poly([(19.4, 22.0), (18.4, 17.6), (21.0, 16.0), (24.6, 18.0), (24.8, 21.6)], 'cape')      # la capuche
    D.trait([(18.8, 18.6), (21.0, 16.6), (24.0, 18.2)], .5, 'cape:hi')

    # ---- le haut du bras lointain : l'épaulière d'acier en aile
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'][:2], (5.0,), 'brasB')
    D.poly([(30.4, 20.2), (35.0, 18.6), (39.6, 17.8), (39.0, 22.4), (37.2, 25.6), (32.0, 25.4)], 'epauleB')
    D.trait([(31.0, 20.6), (35.0, 19.2), (39.0, 18.4)], .4, 'epauleB:hi')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.8, 5.0), 'jambeB')
    botte(D, 30.6, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.2, 5.4), 'jambeA')
    D.trait([(20.8, 42.0), (20.2, 47.6)], .5, 'jambeA:hi')
    botte(D, 20.2, 58.0, 'botteA')

    # ---- le corps : la combinaison noire, le plastron d'acier
    D.calque('Corps', 'Corps')
    D.poly([(18.0, 20.6), (33.0, 20.4), (34.4, 27.0), (32.6, 36.0), (33.6, 41.2), (18.4, 41.4), (19.0, 36.0),
            (17.0, 27.0)], 'combi')
    D.poly([(18.6, 21.4), (32.4, 21.2), (33.8, 27.2), (31.6, 34.6), (20.0, 34.8), (17.8, 27.4)], 'plastron')
    D.poly([(20.4, 21.0), (24.6, 20.8), (24.6, 25.4), (21.6, 25.8)], 'combi')                # les bretelles
    D.poly([(28.0, 20.8), (32.2, 20.6), (31.0, 25.4), (28.4, 25.6)], 'combi')
    D.trait([(18.6, 21.6), (17.8, 27.2)], .5, 'plastron:hi')
    D.trait([(20.0, 34.6), (31.6, 34.4)], .7, 'plastron:deep')
    for y in (30.4, 32.6):                                                                  # le ventre à bandes
        D.trait([(19.2, y), (32.6, y - .2)], .5, 'plastron:shade')
    # le col ouvert en V, la peau du cou
    D.poly([(23.0, 20.4), (30.0, 20.2), (26.8, 24.8)], 'peau')
    D.trait([(24.4, 20.8), (28.8, 20.6)], .5, 'peau:shade')
    D.trait([(23.0, 20.4), (26.8, 24.8), (30.0, 20.2)], .5, 'combi:base')
    # la grosse corde violette nouée à la taille, ses deux bouts qui pendent
    D.trait([(18.6, 36.0), (33.8, 35.6)], 2.2, 'corde')
    for k in range(8):
        x = 19.4 + k * 1.9
        D.trait([(x, 37.0), (x + 1.0, 34.8)], .45, 'corde:shade')
    D.trait([(18.8, 35.2), (33.6, 34.8)], .4, 'corde:hi')
    D.trait([(20.6, 36.6), (19.0, 41.6), (18.2, 45.8)], 1.3, 'corde')
    D.trait([(21.4, 36.8), (22.2, 42.0), (21.8, 46.4)], 1.3, 'corde:shade')
    D.poly(ellipse_pts(18.2, 46.4, 1.1, 1.0, 10), 'corde:deep')
    D.poly(ellipse_pts(21.8, 47.0, 1.1, 1.0, 10), 'corde:deep')
    D.poly(ellipse_pts(20.8, 36.4, 1.9, 1.6, 14), 'corde')                                  # le nœud
    D.trait([(19.6, 35.6), (21.8, 37.2)], .45, 'corde:shade')
    for y in (38.8, 40.4):                                                                  # les plis
        D.trait([(23.4, y), (32.8, y - .2)], .35, 'combi:hi')

    # ---- la tête : la flamme noire de Vegeta (formes, tons posés à plat),
    #      les longues mèches d'argent dans la nuque ; devant, le visage
    #      dessiné au pixel près dans le style des têtes validées du jeu :
    #      tempes dégarnies et pointe en V, sourcils froncés, l'œil proche
    #      noir, l'autre rouge à virgules, nez fin, mâchoire nette, les dents
    #      serrées sur la poignée
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    # les longues mèches d'argent qui tombent dans la nuque
    D.poly([(cx - 3.6, cy - 2.0), (cx - 6.8, cy + 2.0), (cx - 8.0, cy + 7.6), (cx - 6.6, cy + 6.6),
            (cx - 6.8, cy + 10.2), (cx - 4.8, cy + 8.2), (cx - 3.6, cy + 9.6), (cx - 2.6, cy + 4.0)], 'argent')
    D.trait([(cx - 5.4, cy + 1.0), (cx - 6.4, cy + 7.0)], .4, 'argent:shade')
    # la flamme noire dressée, très haute
    flamme = [(cx - 4.2, cy + 2.6), (cx - 5.4, cy - 1.4), (cx - 7.8, cy - 3.6), (cx - 6.2, cy - 5.0),
              (cx - 8.0, cy - 9.0), (cx - 5.4, cy - 8.4), (cx - 6.0, cy - 12.6), (cx - 3.6, cy - 10.6),
              (cx - 2.6, cy - 13.4), (cx - 1.0, cy - 10.8), (cx + .8, cy - 13.4), (cx + 2.0, cy - 10.4),
              (cx + 4.2, cy - 12.4), (cx + 4.2, cy - 8.6), (cx + 6.6, cy - 9.4), (cx + 5.6, cy - 5.6),
              (cx + 5.0, cy - 3.0), (cx + 4.0, cy - 2.0), (cx - 2.8, cy - 2.0)]
    D.poly(flamme, 'cheveu:base')
    for (a, b) in (((cx - 3.8, cy - 3.0), (cx - 5.0, cy - 9.6)), ((cx - 1.0, cy - 3.4), (cx - 2.2, cy - 11.4)),
                   ((cx + 2.0, cy - 3.4), (cx + 1.0, cy - 11.0)), ((cx + 4.0, cy - 3.6), (cx + 4.0, cy - 10.2))):
        D.trait([a, b], .45, 'cheveu:shade')
    for (a, b) in (((cx - 4.6, cy - 4.6), (cx - 5.6, cy - 8.0)), ((cx - 1.8, cy - 6.4), (cx - 2.4, cy - 10.4)),
                   ((cx + 1.2, cy - 6.2), (cx + .8, cy - 9.6)), ((cx + 3.4, cy - 6.4), (cx + 3.6, cy - 9.4))):
        D.trait([a, b], .45, 'cheveu:hi')
    D.motif(96, 44, 19, VISAGE_PX[P['visage']], CLES_VISAGE)
    sabre(D, *LAME_B)

    # ---- l'avant-bras lointain, croisé sous l'autre, son gant d'acier
    D.calque('Avant-bras lointain', 'Avant-bras lointain')
    D.trait(BRAS['B'][1:], 4.4, 'brasL')
    D.trait([(33.6, 28.6), (24.0, 26.8)], .4, 'brasL:hi')
    D.poly(ellipse_pts(21.0, 28.6, 2.4, 2.2), 'gantL')
    D.trait([(23.6, 26.4), (23.8, 30.8)], 1.0, 'gantL:shade')
    D.calque('Sabre lointain', 'Sabre lointain')
    sabre(D, *LAME_L)
    D.poly(ellipse_pts(20.6, 28.8, 1.6, 1.3, 10), 'gantL')

    # ---- le bras proche : l'épaulière d'acier en aile, la manche noire, le
    #      gant d'acier croisé par-dessus
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.4, 4.8), 'brasA')
    D.trait([(19.0, 30.0), (27.0, 29.6)], .45, 'brasA:hi')
    D.poly([(10.4, 19.6), (14.6, 18.4), (19.6, 18.8), (22.6, 20.6), (21.6, 24.6), (17.0, 26.6), (12.4, 26.0)],
           'epauleA')
    D.trait([(11.0, 20.0), (14.6, 18.8), (19.6, 19.2), (22.0, 20.8)], .45, 'epauleA:hi')
    D.trait([(13.0, 25.6), (21.0, 24.0)], .5, 'epauleA:deep')
    D.poly(ellipse_pts(30.4, 30.8, 2.6, 2.4), 'gantA')                                    # le poing
    D.trait([(27.6, 28.6), (27.8, 33.0)], 1.0, 'gantA:shade')
    D.calque('Sabre proche', 'Sabre proche')
    sabre(D, *LAME_P)
    D.poly(ellipse_pts(30.8, 31.6, 1.6, 1.3, 10), 'gantA')                                # les doigts serrés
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
CLE = 'rylo_zorgeta_d:96x120:normale'
NOM_JS = 'RYLO_ZORGETA_D_HD'
SORTIE = 'rylo_zorgeta_d-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 30}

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
    # la lame et l'avant-bras lointains, cachés au repos sous le bras proche :
    # repris du dessin rendu sans lui (sinon la lame paraît coupée quand le
    # bras s'ouvre)
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale', ('Bras proche', 'Sabre proche')),
                      (('Avant-bras lointain', 'bras_l_avant'), ('Sabre lointain', 'sabre_l')),
                      lambda n: n.startswith(('bras_p', 'sabre_p')))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'cape') and devant.startswith(DEVANT_OK): return False
    if nom.startswith(('cuisse', 'tibia')) and devant.startswith(('torse',) + DEVANT_OK): return False
    if nom.startswith(('bras', 'sabre')) and devant.startswith(DEVANT_OK): return False
    if nom == 'cape' and devant.startswith(('cuisse', 'tibia', 'torse', 'bras_l')): return False
    return True


def vivant(nom, t):
    """La longue cape qui flotte."""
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
