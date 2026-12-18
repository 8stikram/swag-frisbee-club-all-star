# -*- coding: utf-8 -*-
# RYLO ZORGETA HD — PROPOSITION F « le démon aux trois lames » (18/12/2026).
# Chapitre 9, le SECOND de l'Hydre d'Umbra, le bras droit du capitaine
# (salle : juste avant lui). APERÇU SEULEMENT : pas enregistré dans
# persos-hd.js, pas exporté. Création originale en parodie (aucun logo).
# Deuxième série (D, E, F) : plus LISIBLE, MOINS COLORÉE, plus BADASS ; peu
# de grandes masses, palette resserrée (noir, gris acier, l'argent des
# cheveux, le rouge des lames), une pointe de violet d'Umbra.
# Ici le SABREUR passe devant, bas et large, prêt à frapper :
#   - le SABREUR : le BANDEAU NOIR noué sur la tête (ses deux queues au
#     vent), TROIS lames dont une DANS LA BOUCHE, la ceinture d'étoffe nouée
#     (gris acier) ; la garde basse, jambes écartées ; la cicatrice sur l'œil ;
#   - le GARÇON DES TÉNÈBRES : les cheveux d'ARGENT mi-longs, le long MANTEAU
#     NOIR ouvert de l'ombre ;
#   - le PRINCE GUERRIER : les cheveux d'argent dressés en FLAMME rabattue
#     derrière le bandeau, le menton haut, les gants et bottes d'acier ;
#   - le CHEVALIER DÉCHU : les SABRES LASER ROUGES INSTABLES à garde en croix.
# Parti pris : silhouette en TOIT, une lame tenue haut au-dessus de la tête,
# pointée devant ; l'autre basse devant lui ; le manteau qui s'ouvre derrière.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le rictus, l'œil balafré fermé) et « rage »
# (les deux yeux ouverts, l'iris rouge, les dents serrées sur la lame).
# Ses gestes (à lui) :
#   - à l'attente il GUETTE, en garde, le souffle lent, la lame haute qui
#     frémit, les queues du bandeau et le manteau au vent ;
#   - le lancer : la lame haute S'ABAT en arc devant lui (un grand coup du
#     haut vers le bas), l'autre file en arrière ;
#   - la charge : les DEUX LAMES CROISÉES AU-DESSUS DE SA TÊTE, accroupi ;
#   - le dash : la FENTE, les deux lames traînées derrière lui.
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
ARGENT = ('#ffffff', '#d8dce8', '#a8aec4', '#70768e', '#262a3a')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
PEAU = ('#ffe4d0', '#f0bca0', '#cc927a', '#9a6450', '#3c2018')
SABRE = ('#ffffff', '#ffd0d8', '#ff3a4a', '#d0101e', '#7a0010')

MAT = {
    'manteau': ton(*NOIR, seuils=(.22, .54, .84), groupe='manteau'),
    'brasB': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*ACIER, seuils=(.3, .6, .86), groupe='gantB'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*ACIER, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*ACIER, seuils=(.3, .62, .88), groupe='botteA'),
    'combi': ton(*NOIR, seuils=(.24, .56, .84), groupe='combi'),
    'pan': ton(*NOIR, seuils=(.24, .56, .84), groupe='pan'),
    'sash': ton(*ACIER, seuils=(.26, .58, .86), groupe='sash'),
    'umbra': ton(*VIOLET, separe=False),
    'bandana': ton(*NOIR, seuils=(.3, .6, .86), groupe='bandana'),
    'argent': ton(*ARGENT, seuils=(.26, .58, .86), groupe='argent'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'oeil': ton('#ffffff', '#0a0a10', '#ff3a4a', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'poignee': ton(*ACIER, seuils=(.3, .6, .86), groupe='poignee'),
    'sabre': ton(*SABRE, separe=False),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*ACIER, seuils=(.28, .6, .86), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(33.4, 25.8), (37.4, 32.0), (40.4, 35.8)],
        'A': [(19.4, 25.6), (16.0, 18.8), (13.0, 12.4)]}
JAMBE = {'B': [(29.0, 42.2), (35.0, 47.6), (35.4, 55.4)],
         'A': [(21.4, 42.4), (15.6, 48.8), (12.0, 55.6)]}
TETE = (27.4, 16.2)
LAME_P = [(12.4, 14.0), (14.0, 10.8), (40.4, 3.6)]        # tenue haut, au-dessus de la tête
LAME_L = [(39.6, 34.4), (41.2, 37.8), (44.4, 56.8)]       # basse, devant
LAME_B = [(30.2, 20.0), (35.0, 20.2), (44.6, 21.8)]       # dans la bouche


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
    """La botte d'acier, au bout plus sombre."""
    D.poly([(x - 3.0, y - 8.0), (x + 2.8, y - 8.2), (x + 3.0, y - 2.6), (x + 6.0, y - 1.2), (x + 6.2, y + 1.8),
            (x - 3.2, y + 1.8)], m)
    D.trait([(x - 3.2, y - 7.8), (x + 2.8, y - 8.0)], .7, m + ':deep')
    D.trait([(x - 2.4, y - 6.6), (x - 2.2, y - 1.0)], .6, m + ':hi')
    D.poly([(x + 3.6, y - 1.0), (x + 6.2, y - .6), (x + 6.2, y + 1.8), (x + 3.4, y + 1.8)], m + ':shade')
    D.rect(x - 3.2, y + 1.0, x + 6.2, y + 1.8, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- le long manteau noir ouvert, au vent derrière lui
    D.calque('Manteau', 'Manteau')
    D.poly([(20.4, 24.0), (15.6, 26.0), (11.6, 33.0), (7.4, 42.0), (3.6, 50.0), (2.0, 55.4), (5.6, 54.0),
            (6.6, 57.6), (9.6, 54.4), (11.8, 57.0), (13.6, 50.6), (17.6, 40.0), (20.0, 32.0)], 'manteau')
    D.trait([(14.4, 30.0), (7.4, 50.0)], .5, 'manteau:hi')
    D.trait([(17.4, 34.0), (11.6, 53.0)], .45, 'manteau:deep')
    D.poly([(19.6, 25.0), (18.6, 21.0), (21.2, 19.6), (24.4, 21.4), (24.6, 24.6)], 'manteau')    # le col rabattu

    # ---- le bras lointain, devant, bas : la manche noire, le gant d'acier,
    #      la lame basse
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.4, 4.6), 'brasB')
    D.trait([(37.6, 32.4), (39.8, 34.4)], 3.4, 'gantB:shade')                              # le brassard
    D.poly(ellipse_pts(40.4, 36.0, 2.3, 2.2), 'gantB')
    D.calque('Sabre lointain', 'Sabre lointain')
    sabre(D, *LAME_L)
    D.poly(ellipse_pts(40.8, 36.4, 1.5, 1.3, 10), 'gantB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.8, 5.0), 'jambeB')
    botte(D, 35.4, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.2, 5.4), 'jambeA')
    D.trait([(19.4, 43.6), (16.0, 47.6)], .5, 'jambeA:hi')
    botte(D, 12.0, 58.0, 'botteA')

    # ---- le corps : la tunique noire à col haut, la ceinture d'étoffe nouée,
    #      les pans du manteau ouvert
    D.calque('Corps', 'Corps')
    D.poly([(19.2, 24.0), (32.8, 23.8), (34.4, 30.0), (33.2, 36.4), (33.8, 43.0), (19.4, 43.2), (20.0, 36.4),
            (18.2, 30.0)], 'combi')
    D.trait([(25.6, 24.4), (25.8, 36.0)], .45, 'combi:deep')                                 # la fente de la tunique
    D.trait([(21.0, 28.6), (24.6, 29.6), (30.0, 28.0)], .4, 'combi:hi')
    D.poly([(19.6, 36.4), (33.4, 36.2), (33.8, 40.8), (19.8, 41.2)], 'sash')                # la ceinture d'étoffe
    D.trait([(19.8, 38.6), (33.6, 38.4)], .4, 'sash:shade')
    D.poly([(20.4, 37.8), (18.4, 44.4), (20.4, 45.0), (21.6, 40.4)], 'sash')                # le nœud qui pend
    D.poly([(21.6, 38.4), (22.2, 45.6), (24.0, 45.2), (23.2, 39.0)], 'sash:shade')
    D.poly(ellipse_pts(21.6, 38.6, 1.4, 1.2, 12), 'sash')
    D.poly([(18.0, 24.2), (20.6, 24.4), (21.0, 32.0), (20.0, 43.0), (18.4, 50.4), (15.6, 49.6), (16.8, 42.0),
            (17.2, 32.0)], 'pan')
    D.trait([(20.4, 25.0), (20.6, 32.0), (19.6, 43.0), (18.2, 50.0)], .5, 'pan:hi')
    D.poly([(32.4, 23.8), (34.8, 24.8), (36.2, 32.0), (36.4, 40.0), (37.0, 47.6), (34.2, 48.2), (33.8, 40.0),
            (33.8, 32.0)], 'pan')
    D.trait([(32.8, 24.6), (34.0, 32.0), (34.2, 40.0), (34.6, 47.6)], .5, 'pan:hi')
    D.poly([(21.6, 23.4), (31.6, 23.2), (30.6, 25.4), (22.2, 25.6)], 'combi')               # le col haut
    D.poly(ellipse_pts(26.4, 24.6, .9, .7, 10), 'umbra:base')                               # l'agrafe d'Umbra

    # ---- la tête : les cheveux d'argent, le bandeau noir noué, le visage,
    #      la lame dans la bouche
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    # la crinière d'argent dressée en flamme rabattue vers l'arrière
    D.poly([(cx - 2.0, cy - 4.4), (cx - 6.0, cy - 7.4), (cx - 5.0, cy - 5.2), (cx - 9.4, cy - 7.4),
            (cx - 7.6, cy - 4.4), (cx - 11.6, cy - 4.6), (cx - 8.6, cy - 1.6), (cx - 11.4, cy + .6),
            (cx - 8.0, cy + 1.6), (cx - 9.6, cy + 5.0), (cx - 6.2, cy + 4.0), (cx - 6.4, cy + 8.0),
            (cx - 4.2, cy + 5.6), (cx - 3.2, cy + 8.4), (cx - 2.0, cy + 3.0)], 'argent')
    for (a, b) in (((cx - 4.6, cy - 4.2), (cx - 8.6, cy - 6.0)), ((cx - 5.0, cy - 1.6), (cx - 9.6, cy - 3.6)),
                   ((cx - 5.0, cy + 1.6), (cx - 8.0, cy + 3.6))):
        D.trait([a, b], .4, 'argent:shade')
    D.poly(ellipse_pts(cx + .8, cy + 1.0, 4.6, 5.4), 'peau')
    D.poly([(cx + 3.8, cy + .2), (cx + 6.6, cy + 2.6), (cx + 4.4, cy + 3.2)], 'peau')          # le nez pointu
    D.poly(ellipse_pts(cx - 2.2, cy + 1.6, 1.2, 1.7, 10), 'peau:shade')                   # l'oreille
    # les mèches d'argent qui tombent sur le front, sous le bandeau
    D.poly([(cx - 1.6, cy - 3.2), (cx + 5.4, cy - 3.4), (cx + 5.0, cy - 1.6), (cx + 3.6, cy - 2.4),
            (cx + 2.8, cy - .6), (cx + 1.6, cy - 2.2), (cx + .4, cy - .4), (cx - .6, cy - 2.0),
            (cx - 1.8, cy + .2)], 'argent')
    D.poly([(cx - 2.8, cy - 1.0), (cx - 1.8, cy - 1.0), (cx - 1.6, cy + 4.6), (cx - 2.2, cy + 6.8),
            (cx - 3.2, cy + 3.6)], 'argent')
    # le bandeau noir noué sur la tête, ses deux queues au vent
    D.poly([(cx - 4.2, cy - 2.6), (cx - 3.8, cy - 5.6), (cx - .6, cy - 7.4), (cx + 3.4, cy - 6.8),
            (cx + 5.8, cy - 4.6), (cx + 6.0, cy - 2.8), (cx - 1.0, cy - 2.6)], 'bandana')
    D.trait([(cx - 3.6, cy - 3.0), (cx + 5.8, cy - 3.2)], .6, 'bandana:deep')
    D.trait([(cx - 2.4, cy - 5.8), (cx + 1.6, cy - 6.8)], .6, 'bandana:hi')
    D.poly(ellipse_pts(cx - 4.6, cy - 4.0, 1.3, 1.1, 10), 'bandana')                         # le nœud
    D.poly([(cx - 4.6, cy - 5.0), (cx - 7.4, cy - 9.6), (cx - 10.4, cy - 11.2), (cx - 8.6, cy - 8.2),
            (cx - 5.6, cy - 3.6)], 'bandana')
    D.poly([(cx - 5.2, cy - 4.0), (cx - 9.6, cy - 7.0), (cx - 13.6, cy - 7.6), (cx - 10.0, cy - 5.2),
            (cx - 5.4, cy - 3.0)], 'bandana')
    D.trait([(cx - 6.2, cy - 6.4), (cx - 8.8, cy - 9.6)], .4, 'bandana:hi')
    D.trait([(cx - 7.0, cy - 5.4), (cx - 11.4, cy - 7.0)], .4, 'bandana:hi')
    ex, ey = round(cx * 2), round(cy * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'oeil:shade', 's': 'peau:shade', 'S': 'peau:deep', 'c': 'peau:deep',
         'g': 'argent:out', 't': 'blanc', 'T': 'blanc:shade'}
    if P['visage'] == 'rage':
        D.motif(96, ex + 1, ey, ["g        g",
                                 " ggg   ggg",
                                 "   gg gg  ",
                                 "  wrkS wrk",
                                 "  wrkS wrk",
                                 "   S    S "], k)
    else:
        D.motif(96, ex + 1, ey - 1, ["    c     ",
                                     "g    c   g",
                                     " gggg c gg",
                                     "    gc gg ",
                                     "  SSS c kw",
                                     "   ss c kk",
                                     "        s "], k)
    D.motif(96, ex + 5, ey + 7, ["TtTtTt", "SSSSSS"], k)
    sabre(D, *LAME_B)

    # ---- le bras proche levé haut derrière la tête, la lame au-dessus
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.4, 4.6), 'brasA')
    D.trait([(18.0, 24.4), (15.4, 19.6)], .45, 'brasA:hi')
    D.trait([(15.6, 18.0), (13.8, 14.6)], 3.4, 'gantA:shade')                              # le brassard
    D.poly(ellipse_pts(13.0, 12.2, 2.3, 2.2), 'gantA')
    D.calque('Sabre proche', 'Sabre proche')
    sabre(D, *LAME_P)
    D.poly(ellipse_pts(13.4, 12.4, 1.5, 1.3, 10), 'gantA')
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
CLE = 'rylo_zorgeta_f:96x120:normale'
NOM_JS = 'RYLO_ZORGETA_F_HD'
SORTIE = 'rylo_zorgeta_f-hd-anim.donnees.js'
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
    ('manteau',       'torse',        U((20.0, 24.4)), 'Manteau',         TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre_l',       'bras_l_avant', MA_L,          'Sabre lointain',  TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 42.4)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.2, 23.4)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('sabre_p',       'bras_p_avant', MA_P,          'Sabre proche',    TOUT),
]
RACINE = ('bassin', U((25.6, 42.4)))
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
    s'enfonce un peu dans ses jambes), la lame haute qui frémit."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2
    tremble = 2 if i % 2 else -2
    return P({'torse': 1.5 * c, 'tete': -2 * c, 'cuisse_p': 3 * c, 'tibia_p': -2 * c, 'cuisse_l': -3 * c,
              'tibia_l': 4 * c, 'sabre_p': tremble, 'sabre_l': -tremble},
             bras('p', RP[0] - 3 * c, RP[1] - 4 * c), bras('l', RL[0] + 3 * c, RL[1] + 4 * c),
             y=.5 * c, sx=1 + .01 * c, sy=1 - .015 * c)


ATTENTE = [(i / 8, guette(i)) for i in range(8)]

# Le lancer : la lame haute S'ABAT en arc devant lui, l'autre file en arrière.
LANCER = [
    (0, P({'torse': -8, 'tete': -3, 'manteau': -4},
          bras('p', -100, -130, -8), bras('l', 120, 140, -8), lame('p', -130, -150), lame('l', 140, 120),
          rot=-3, x=-2, y=1)),
    (.3, P({'torse': 14, 'tete': 6, 'cuisse_p': 10, 'tibia_p': -6, 'cuisse_l': -10, 'tibia_l': 8, 'manteau': 18},
           bras('p', 20, 40, 14), bras('l', 110, 140, 14), lame('p', 40, 70), lame('l', 140, 168), rot=6, x=5)),
    (.65, P({'torse': 12, 'tete': 5, 'cuisse_p': 8, 'tibia_p': -4, 'cuisse_l': -8, 'tibia_l': 6, 'manteau': 14},
            bras('p', 30, 50, 12), bras('l', 104, 132, 12), lame('p', 50, 76), lame('l', 132, 160), rot=5, x=5)),
    (1, P({}, *REPOS)),
]

# La charge : les DEUX LAMES CROISÉES AU-DESSUS DE SA TÊTE, accroupi.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -2, 'tete': 4, 'cuisse_p': 10, 'tibia_p': 6, 'cuisse_l': -12, 'tibia_l': 18, 'manteau': 8},
          bras('p', -80, -88, -2), bras('l', -60, -90, -2), lame('p', -88, -45), lame('l', -90, -132),
          rot=0, y=3, sx=1.03, sy=.96)),
]

# Le dash : la FENTE, les deux lames traînées derrière lui.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': 4, 'tibia_p': 4, 'cuisse_l': -6, 'tibia_l': 10}, *REPOS, y=2, sx=1.04, sy=.96)),
    (.25, P({'torse': 14, 'tete': -10, 'cuisse_p': 30, 'tibia_p': -10, 'cuisse_l': -30, 'tibia_l': 20, 'manteau': 34},
            bras('l', 150, 170, 22), bras('p', 160, 175, 22), lame('l', 170, 178), lame('p', 175, 186),
            rot=8, x=7, y=2)),
    (.6, P({'torse': 12, 'tete': -9, 'cuisse_p': 28, 'tibia_p': -8, 'cuisse_l': -28, 'tibia_l': 18, 'manteau': 30},
           bras('l', 148, 168, 20), bras('p', 158, 172, 20), lame('l', 168, 176), lame('p', 172, 184),
           rot=7, x=8, y=2)),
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
