# -*- coding: utf-8 -*-
# RYLO ZORGETA HD — PROPOSITION C « le sabreur aux trois lames » (18/12/2026).
# Chapitre 9, le SECOND de l'Hydre d'Umbra, le bras droit du capitaine
# (salle : juste avant lui). APERÇU SEULEMENT : pas enregistré dans
# persos-hd.js, pas exporté. Création originale en parodie (aucun logo). Ici
# le SABREUR AUX TROIS LAMES passe devant :
#   - le SABREUR : la garde BASSE, jambes très écartées, une lame devant
#     pointée vers le sol, une lame derrière tenue à l'envers, la troisième
#     DANS LA BOUCHE ; le BANDEAU VERT noué sur la tête (ses deux queues au
#     vent), la grande CICATRICE en travers du torse nu, celle qui ferme
#     l'œil, les trois anneaux d'or, le HARAMAKI vert ;
#   - le GARÇON DES TÉNÈBRES : les cheveux ARGENTÉS mi-longs sous le bandeau,
#     le long MANTEAU NOIR ouvert à capuche rabattue, ses tirettes d'argent ;
#   - le PRINCE GUERRIER : les GANTS et les BOTTES blancs à bout doré, la
#     combinaison sombre aux jambes, l'orgueil (le menton haut, le rictus) ;
#   - le CHEVALIER DÉCHU : les SABRES LASER ROUGES INSTABLES à garde en croix,
#     et son CASQUE noir à visière d'argent pendu à la ceinture, en trophée.
# Parti pris : silhouette BASSE et LARGE en A, les deux lames et les jambes
# qui font le triangle, le manteau qui flotte derrière ; palette noire,
# violet d'Umbra, peau, le vert du bandeau et du haramaki en premier accent.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le rictus, l'œil balafré fermé) et « rage »
# (l'œil qui flamboie, le démon derrière : les dents serrées sur la lame).
# Ses gestes (à lui) :
#   - à l'attente il GUETTE, en garde basse, le souffle lent, les lames qui
#     tremblent, les queues du bandeau et le manteau au vent ;
#   - le lancer : l'ONI GIRI, les deux bras croisés devant lui puis ouverts
#     d'un coup en avançant, les lames en ciseaux ;
#   - la charge : il croise les DEUX LAMES DEVANT SON VISAGE, accroupi ;
#   - le dash : la FENTE, la lame de devant tendue droit devant, l'autre
#     traînée derrière, tout le corps couché.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
MANTEAU = ('#5e5872', '#1e1a28', '#16121e', '#0e0b14', '#040306')
COMBI = ('#6a6a9a', '#262844', '#1c1d34', '#131426', '#05050c')
COMBI_LOIN = ('#5c5c88', '#20223a', '#18192d', '#101120', '#04040a')
BLANC = ('#ffffff', '#eef0f6', '#c6cad8', '#8a8ea4', '#2e3044')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
ARGENT = ('#ffffff', '#d8dce8', '#a8aec4', '#70768e', '#262a3a')
VERT = ('#d0ffa0', '#5ec040', '#3e9a2a', '#24661a', '#0a2406')
OR = ('#fff2a8', '#e8b830', '#b88418', '#7a5408', '#2e1e02')
PEAU = ('#ffd8b8', '#e8a880', '#c68060', '#945a40', '#3a1e10')
SABRE = ('#ffffff', '#ffd0d8', '#ff3a4a', '#d0101e', '#7a0010')
ACIER = ('#ffffff', '#c8ccd8', '#9098aa', '#5a6072', '#1c1e28')

MAT = {
    'manteau': ton(*MANTEAU, seuils=(.24, .56, .86), groupe='manteau'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='manteau'),
    'brasB': ton(*MANTEAU, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*BLANC, seuils=(.3, .6, .86), groupe='gantB'),
    'jambeB': ton(*COMBI_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*BLANC, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*COMBI, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*BLANC, seuils=(.3, .62, .88), groupe='botteA'),
    'torse': ton(*PEAU, seuils=(.22, .56, .84), groupe='torse'),
    'pan': ton(*MANTEAU, seuils=(.24, .56, .84), groupe='pan'),
    'haramaki': ton(*VERT, seuils=(.26, .58, .86), groupe='haramaki'),
    'ceinture': ton(*MANTEAU, seuils=(.3, .6, .86), groupe='ceinture'),
    'casque': ton(*MANTEAU, seuils=(.2, .5, .8), groupe='casque'),
    'argentM': ton(*ARGENT, separe=False),
    'or': ton(*OR, separe=False),
    'umbra': ton(*VIOLET, separe=False),
    'argent': ton(*ARGENT, seuils=(.28, .6, .86), groupe='argent'),
    'bandana': ton(*VERT, seuils=(.24, .56, .86), groupe='bandana'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'oeil': ton('#ffffff', '#0a0a10', '#ff3a4a', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'poignee': ton(*ACIER, seuils=(.3, .6, .86), groupe='poignee'),
    'sabre': ton(*SABRE, separe=False),
    'brasA': ton(*MANTEAU, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*BLANC, seuils=(.28, .6, .86), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(31.8, 24.4), (36.4, 30.4), (39.8, 34.6)],
        'A': [(18.6, 24.6), (14.4, 31.0), (11.2, 35.2)]}
JAMBE = {'B': [(28.6, 41.8), (34.4, 47.6), (34.8, 55.4)],
         'A': [(21.2, 42.0), (15.8, 49.0), (12.6, 55.6)]}
TETE = (26.6, 14.4)
LAME_L = [(39.4, 33.0), (40.6, 37.4), (44.6, 54.6)]       # devant, pointe vers le sol
LAME_P = [(11.8, 33.6), (10.6, 37.6), (1.0, 51.4)]        # derrière, tenue à l'envers
LAME_B = [(29.8, 19.0), (34.6, 19.2), (44.6, 20.6)]       # dans la bouche


def sabre(D, pommeau, emetteur, pointe):
    """Le sabre laser rouge INSTABLE à garde en croix : la poignée d'acier,
    les deux petites lames de la garde, la lame dentelée qui crépite."""
    (x0, y0), (x1, y1), (x2, y2) = pommeau, emetteur, pointe
    L = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    nx, ny = -uy, ux
    D.trait([emetteur, pointe], 2.2, 'sabre:shade')
    n = int(L / 1.6)
    for i in range(1, n):
        t = i / n
        s = 1 if i % 2 else -1
        cx, cy = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
        h = 1.6 + .7 * ((i * 7) % 3)
        D.poly([(cx - ux * .6, cy - uy * .6), (cx + nx * s * h + ux * .3, cy + ny * s * h + uy * .3),
                (cx + ux * .7, cy + uy * .7)], 'sabre:shade' if i % 3 else 'sabre:deep')
    D.trait([emetteur, (x2 - ux * .6, y2 - uy * .6)], .9, 'sabre:hi')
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
    D.poly([(x - 3.0, y - 8.0), (x + 2.8, y - 8.2), (x + 3.0, y - 2.6), (x + 6.0, y - 1.2), (x + 6.2, y + 1.8),
            (x - 3.2, y + 1.8)], m)
    D.poly([(x - 3.4, y - 8.8), (x + 3.2, y - 9.0), (x + 3.0, y - 7.4), (x - 3.2, y - 7.2)], 'or:shade')
    D.trait([(x - 2.4, y - 6.6), (x - 2.2, y - 1.0)], .6, m + ':hi')
    D.poly([(x + 3.6, y - 1.0), (x + 6.2, y - .6), (x + 6.2, y + 1.8), (x + 3.4, y + 1.8)], 'or:base')
    D.rect(x - 3.2, y + 1.0, x + 6.2, y + 1.8, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- le long manteau noir ouvert, au vent derrière, doublé de violet,
    #      la capuche rabattue sur la nuque
    D.calque('Manteau', 'Manteau')
    D.poly([(19.6, 21.6), (15.6, 23.0), (11.6, 31.0), (7.6, 40.0), (3.4, 48.0), (1.6, 53.6), (5.4, 52.0),
            (5.6, 57.0), (9.0, 53.4), (11.4, 56.4), (13.4, 51.0), (16.8, 40.0), (19.4, 32.0)], 'manteau')
    D.poly([(7.6, 40.0), (3.4, 48.0), (1.6, 53.6), (5.4, 52.0), (5.6, 57.0), (7.4, 54.6), (8.8, 46.0),
            (11.0, 39.0)], 'doublure')
    D.trait([(13.4, 30.0), (9.4, 48.0)], .5, 'manteau:hi')
    D.trait([(16.4, 32.0), (12.6, 50.0)], .45, 'manteau:deep')
    D.poly([(18.4, 22.6), (17.0, 17.6), (19.6, 16.0), (23.0, 18.4), (23.6, 22.4)], 'manteau')   # la capuche rabattue
    D.trait([(18.0, 20.0), (19.8, 17.0), (22.4, 18.6)], .5, 'doublure:base')

    # ---- le bras lointain tendu devant, le gant blanc, la lame vers le sol
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.4, 4.6), 'brasB')
    D.poly(ellipse_pts(39.8, 34.8, 2.4, 2.2), 'gantB')
    D.trait([(37.0, 32.4), (38.8, 31.0)], 1.0, 'gantB:shade')
    D.calque('Sabre lointain', 'Sabre lointain')
    sabre(D, *LAME_L)
    D.poly(ellipse_pts(40.0, 35.4, 1.5, 1.2, 10), 'gantB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (6.0, 5.2), 'jambeB')
    botte(D, 34.8, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.4, 5.6), 'jambeA')
    D.trait([(19.4, 43.4), (16.4, 47.4)], .5, 'jambeA:hi')
    botte(D, 12.6, 58.0, 'botteA')

    # ---- le corps : le torse nu balafré, le haramaki vert, la ceinture et
    #      le casque noir pendu en trophée, les pans du manteau ouvert
    D.calque('Corps', 'Corps')
    D.poly([(19.0, 22.0), (32.4, 21.8), (34.0, 28.0), (32.4, 36.0), (33.2, 42.6), (19.2, 42.8), (19.8, 36.0),
            (18.0, 28.0)], 'torse')
    D.trait([(21.0, 28.4), (25.4, 29.4), (31.0, 27.6)], .45, 'torse:shade')                  # les pectoraux
    D.trait([(25.6, 30.4), (25.8, 35.4)], .4, 'torse:shade')
    D.trait([(23.4, 32.6), (28.6, 32.4)], .35, 'torse:shade')
    D.trait([(20.4, 23.2), (31.2, 35.6)], .6, 'peau:deep')                                   # la grande cicatrice
    for t in (.2, .4, .6, .8):
        x, y = 20.4 + 10.8 * t, 23.2 + 12.4 * t
        D.trait([(x - .8, y + .7), (x + .8, y - .7)], .3, 'peau:deep')
    D.poly([(19.0, 35.6), (33.0, 35.4), (33.6, 41.0), (19.2, 41.4)], 'haramaki')
    for y in (37.4, 39.2):
        D.trait([(19.2, y), (33.2, y - .2)], .4, 'haramaki:shade')
    D.trait([(19.2, 36.0), (33.0, 35.8)], .4, 'haramaki:hi')
    D.poly([(18.8, 41.0), (33.6, 40.8), (33.6, 43.2), (19.0, 43.4)], 'ceinture')
    D.rect(24.2, 40.8, 26.8, 43.6, 'umbra:base')
    D.rect(24.8, 41.4, 26.2, 43.0, 'or:base')
    # le casque noir à visière d'argent, pendu à la hanche
    D.poly([(28.0, 43.0), (33.0, 42.8), (33.6, 46.4), (32.4, 49.4), (28.6, 49.6), (27.6, 46.6)], 'casque')
    D.trait([(28.4, 45.6), (33.0, 45.4)], .6, 'argentM:base')
    D.trait([(30.8, 45.6), (30.8, 48.8)], .5, 'argentM:shade')
    D.trait([(28.4, 43.6), (31.0, 43.4)], .4, 'casque:hi')
    # les pans du manteau ouvert, leurs tirettes d'argent
    D.poly([(17.4, 22.0), (20.0, 22.4), (19.8, 32.0), (18.4, 44.0), (16.8, 53.0), (13.6, 52.0), (15.0, 42.0),
            (16.0, 30.0)], 'pan')
    D.trait([(19.6, 23.0), (19.4, 32.0), (18.0, 44.0), (16.6, 52.4)], .6, 'doublure:base')
    D.poly([(32.0, 21.8), (34.4, 22.6), (36.0, 30.0), (36.6, 40.0), (37.6, 50.0), (34.4, 50.6), (33.6, 42.0),
            (33.6, 32.0)], 'pan')
    D.trait([(32.4, 22.6), (33.8, 32.0), (34.0, 42.0), (34.6, 50.0)], .6, 'doublure:base')
    for y in (25.0, 29.0, 33.0):
        D.rect(34.0, y, 34.8, y + 1.2, 'argentM:base')
        D.rect(18.6, y, 19.4, y + 1.2, 'argentM:base')
    D.poly([(20.0, 21.6), (24.6, 21.4), (23.4, 23.2), (20.6, 23.4)], 'pan')                    # le col

    # ---- la tête : les cheveux d'argent, le bandeau vert noué, le visage
    #      balafré, la lame dans la bouche
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly([(cx - 4.6, cy - 3.4), (cx - 6.6, cy + 1.0), (cx - 7.8, cy + 7.4), (cx - 5.8, cy + 6.4),
            (cx - 6.0, cy + 9.6), (cx - 4.0, cy + 7.6), (cx - 3.0, cy + 9.0), (cx - 2.2, cy + 3.0),
            (cx - 1.4, cy - 2.0)], 'argent')                                                 # la crinière d'argent
    D.trait([(cx - 5.0, cy), (cx - 6.0, cy + 6.4)], .4, 'argent:shade')
    D.poly(ellipse_pts(cx + 1.2, cy + 1.0, 4.6, 5.4), 'peau')
    D.poly([(cx + 4.0, cy + .2), (cx + 6.6, cy + 2.6), (cx + 4.6, cy + 3.2)], 'peau')
    D.poly(ellipse_pts(cx - 2.2, cy + 1.6, 1.2, 1.7, 10), 'peau:shade')
    for k in range(3):
        D.poly(ellipse_pts(cx - 2.4, cy + 3.0 + k * .9, .5, .45, 8), 'or:base')
    D.poly([(cx - 2.0, cy - 2.6), (cx + 5.4, cy - 2.8), (cx + 4.8, cy - 1.6), (cx + 3.4, cy - 2.2),
            (cx + 2.6, cy - .9), (cx + 1.6, cy - 2.0), (cx + .4, cy - .8), (cx - 1.0, cy - 1.8)], 'argent')  # la frange
    # le bandeau vert noué sur la tête, ses deux queues au vent
    D.poly([(cx - 5.0, cy - 2.4), (cx - 4.4, cy - 6.4), (cx - .6, cy - 8.6), (cx + 4.0, cy - 7.8),
            (cx + 6.2, cy - 4.4), (cx + 6.2, cy - 2.4), (cx - 1.0, cy - 2.2)], 'bandana')
    D.trait([(cx - 4.4, cy - 2.8), (cx + 6.0, cy - 3.0)], .6, 'bandana:deep')
    D.trait([(cx - 3.0, cy - 6.4), (cx + 1.0, cy - 7.8)], .6, 'bandana:hi')
    D.poly(ellipse_pts(cx - 5.4, cy - 3.6, 1.4, 1.2, 10), 'bandana')                         # le nœud
    D.poly([(cx - 5.6, cy - 4.4), (cx - 9.6, cy - 6.4), (cx - 12.4, cy - 5.4), (cx - 9.4, cy - 4.0),
            (cx - 6.0, cy - 3.0)], 'bandana')
    D.poly([(cx - 5.8, cy - 3.2), (cx - 9.6, cy - 1.4), (cx - 12.0, cy + 1.0), (cx - 8.6, cy + .2),
            (cx - 5.4, cy - 2.4)], 'bandana')
    ex, ey = round(cx * 2), round(cy * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'oeil:shade', 's': 'peau:shade', 'S': 'peau:deep', 'c': 'peau:deep',
         'g': 'argent:out', 't': 'blanc', 'T': 'blanc:shade'}
    if P['visage'] == 'rage':
        D.motif(96, ex + 2, ey, ["  c      ",
                                 "gg c  ggg",
                                 " gggc gg ",
                                 " SSS cwrw",
                                 "  sss rrr",
                                 "     c s "], k)
    else:
        D.motif(96, ex + 2, ey, ["  c      ",
                                 "g  c  ggg",
                                 " gggc gg ",
                                 " SSS c kw",
                                 "  sss  kk",
                                 "     c s "], k)
    D.motif(96, ex + 5, ey + 8, ["TtTtTt", "SSSSSS"], k)
    sabre(D, *LAME_B)

    # ---- le bras proche, en arrière : la manche du manteau, le gant blanc,
    #      la lame tenue à l'envers, pointe vers le sol derrière lui
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.6, 4.8), 'brasA')
    D.trait([(17.8, 26.0), (15.0, 30.0)], .45, 'brasA:hi')
    D.poly(ellipse_pts(11.4, 35.4, 2.5, 2.3), 'gantA')
    D.trait([(12.2, 32.0), (14.8, 33.6)], 1.0, 'gantA:shade')
    D.calque('Sabre proche', 'Sabre proche')
    sabre(D, *LAME_P)
    D.poly(ellipse_pts(11.2, 35.8, 1.6, 1.3, 10), 'gantA')
    return D


PARTIES = ['Manteau', 'Bras lointain', 'Sabre lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
           'Bras proche', 'Sabre proche']
DEVANT = ('Bras proche', 'Sabre proche')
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
CLE = 'rylo_zorgeta_c:96x120:normale'
NOM_JS = 'RYLO_ZORGETA_C_HD'
SORTIE = 'rylo_zorgeta_c-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rage': 'rage'})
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
GENOU = 97
TOUT = lambda x, y: True

PIECES = [
    ('manteau',       'torse',        U((19.0, 22.0)), 'Manteau',         TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre_l',       'bras_l_avant', MA_L,          'Sabre lointain',  TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 42.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((26.6, 21.6)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('sabre_p',       'bras_p_avant', MA_P,          'Sabre proche',    TOUT),
]
RACINE = ('bassin', U((25.6, 42.0)))
# sa traînée : le vert du bandeau
FANTOME = {'couleur': '#5ec040', 'force': .7, 'opacite': .34}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = {'p': C.angle(LAME_P[1], LAME_P[2]), 'l': C.angle(LAME_L[1], LAME_L[2])}


def lame(cote, avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise` (à
    l'écran) quand l'avant-bras pointe vers `avant_ecran`."""
    return {'sabre_' + cote: vise - LAME0[cote] - (avant_ecran - REPOS_BRAS[cote][1])}


DEVANT_OK = ('bras_p', 'sabre_p')


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Tête', 'tete'), ('Manteau', 'manteau'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p')),
                      lambda n: n.startswith(DEVANT_OK))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'manteau') and devant.startswith(DEVANT_OK): return False
    if nom.startswith(('cuisse', 'tibia')) and devant.startswith(('torse',) + DEVANT_OK): return False
    if nom.startswith(('bras', 'sabre')) and devant.startswith('sabre'): return False
    if nom in ('manteau', 'sabre_l', 'bras_l_avant') and devant.startswith(('cuisse', 'tibia', 'torse')):
        return False
    return True


def vivant(nom, t):
    """Le manteau qui flotte derrière."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'manteau': 3 * math.sin(4 * math.pi * t)}
    if nom.startswith('course'): return {'manteau': 14 + 4 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'dash_arriere'): return {'manteau': 28}
    if nom == 'plongeon': return {'manteau': -6}
    if nom == 'etourdi': return {'manteau': 6 * s}
    return {'manteau': 5}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def guette(i):
    """L'image i (sur 8) de l'attente : en garde basse, le souffle lent (il
    s'enfonce un peu dans ses jambes), les lames qui tremblent à contretemps."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2
    tremble = 2.5 if i % 2 else -2.5
    return P({'torse': 1.5 * c, 'tete': -2 * c, 'cuisse_p': 3 * c, 'tibia_p': -2 * c, 'cuisse_l': -3 * c,
              'tibia_l': 4 * c, 'sabre_p': tremble, 'sabre_l': -tremble},
             bras('p', RP[0] + 3 * c, RP[1] + 4 * c), bras('l', RL[0] - 3 * c, RL[1] - 5 * c),
             y=.5 * c, sx=1 + .01 * c, sy=1 - .015 * c)


ATTENTE = [(i / 8, guette(i)) for i in range(8)]

# Le lancer : l'ONI GIRI, les deux bras croisés devant lui, puis ouverts d'un
# coup en avançant, les lames en ciseaux.
LANCER = [
    (0, P({'torse': -6, 'tete': -2, 'manteau': -4},
          bras('p', 20, -60, -6), bras('l', 70, 170, -6), lame('p', -60, -140), lame('l', 170, -110),
          rot=-3, x=-2, y=1)),
    (.3, P({'torse': 12, 'tete': 6, 'cuisse_p': 10, 'tibia_p': -6, 'cuisse_l': -10, 'tibia_l': 8, 'manteau': 18},
           bras('p', 175, 185, 14), bras('l', -5, 0, 14), lame('p', 185, 170), lame('l', 0, 10), rot=6, x=5)),
    (.65, P({'torse': 10, 'tete': 5, 'cuisse_p': 8, 'tibia_p': -4, 'cuisse_l': -8, 'tibia_l': 6, 'manteau': 14},
            bras('p', 170, 180, 12), bras('l', 2, 10, 12), lame('p', 180, 168), lame('l', 10, 24), rot=5, x=5)),
    (1, P({}, *REPOS)),
]

# La charge : il croise les DEUX LAMES DEVANT SON VISAGE, accroupi.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -2, 'tete': 4, 'cuisse_p': 10, 'tibia_p': 6, 'cuisse_l': -12, 'tibia_l': 18, 'manteau': 8},
          bras('p', 10, -70, -2), bras('l', 40, -110, -2), lame('p', -70, -130), lame('l', -110, -50),
          rot=0, y=3, sx=1.03, sy=.96)),
]

# Le dash : la FENTE, la lame de devant tendue droit devant, l'autre traînée
# derrière, tout le corps couché.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': 4, 'tibia_p': 4, 'cuisse_l': -6, 'tibia_l': 10}, *REPOS, y=2, sx=1.04, sy=.96)),
    (.25, P({'torse': 14, 'tete': -10, 'cuisse_p': 30, 'tibia_p': -10, 'cuisse_l': -30, 'tibia_l': 20, 'manteau': 34},
            bras('l', 6, 2, 22), bras('p', 175, 180, 22), lame('l', 2, 0), lame('p', 180, 175), rot=8, x=7, y=2)),
    (.6, P({'torse': 12, 'tete': -9, 'cuisse_p': 28, 'tibia_p': -8, 'cuisse_l': -28, 'tibia_l': 18, 'manteau': 30},
           bras('l', 8, 4, 20), bras('p', 172, 178, 20), lame('l', 4, 2), lame('p', 178, 172), rot=7, x=8, y=2)),
    (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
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
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.4
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rage')]
ANIMS['dash']['tete'] = [(0, 'rage')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
