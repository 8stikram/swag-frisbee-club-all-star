# -*- coding: utf-8 -*-
# NAVIRAZE HD — PROPOSITION A « la tempête qui recalcule » (18/12/2026).
# Chapitre 9, la navigatrice de l'Hydre d'Umbra (sa salle : la salle des
# cartes). C'est elle qui s'était déguisée en Ch'ti pour mentir aux Gardiens
# au chapitre 2 : elle parle comme un GPS. APERÇU SEULEMENT : pas enregistrée
# dans persos-hd.js, pas exportée. Création originale en parodie :
#   - NAMI d'abord : grande et mince, la longue chevelure ORANGE ondulée,
#     le haut rayé bleu et blanc, le jean taille basse, les sandales à
#     talon, le bâton CLIMAT-TACT bleu à trois segments (une étincelle au
#     bout), le petit TATOUAGE moulin-mandarine sur l'épaule ;
#   - DORA : le SAC À DOS violet (le violet d'Umbra) qui a une tête, les
#     grands yeux et le sourire, une bretelle sur l'épaule ;
#   - WAZE : la petite bulle bleue souriante sur roulettes qui flotte à côté
#     d'elle comme une deuxième fée (c'est elle qui « recalcule
#     l'itinéraire »), et l'oreillette bleu ciel avec son micro ;
#   - NAVI : la petite fée bleue lumineuse, ailes de libellule, qui flotte
#     au-dessus de son épaule (« Hey ! Listen ! »).
# Parti pris : la silhouette la plus haute et la plus fine des trois ; Nami
# porte tout, les trois autres sont des accessoires. Palette orange, bleu
# marine et blanc, le violet du sac.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale » (le sourire en coin), « gps » (la bouche en O,
# les yeux mi-clos : « recalcul de l'itinéraire ») et « eclair » (les
# sourcils froncés, les dents serrées).
# RETENUE le 18/12 par le joueur (« le drip » et le sac de Dora gardés) ;
# retouche du même jour : la barrette Waze devient une bulle Waze lumineuse
# qui l'accompagne en flottant, comme Navi.
# Ses gestes :
#   - à l'attente elle BALANCE le Climat-Tact comme un métronome, appuyée sur
#     une hanche, en dictant l'itinéraire ; la fée tourne autour de sa tête ;
#   - le lancer : le bâton pointe la cible, l'autre bras fouette le disque ;
#   - la charge : le Climat-Tact levé au-dessus de la tête, l'orage qui monte ;
#   - le dash : elle file en glissant, cheveux et bâton couchés derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

PEAU = ('#ffe6d0', '#f7c6a0', '#e2a27a', '#b87656', '#4a2418')
PEAU_LOIN = ('#f2d2b8', '#e6ae88', '#cc8c66', '#a0634a', '#3e1e14')
ORANGE = ('#ffd590', '#ff9c30', '#ea761a', '#b2500c', '#4a1c04')
MARINE = ('#8cb0ff', '#3a5cc8', '#2c46a2', '#1c2e74', '#0a1030')
BLANC = ('#ffffff', '#f2f2f8', '#d4d4e2', '#a2a2bc', '#3c3c56')
JEAN = ('#a8c4ec', '#5a84c4', '#44689e', '#2e4a76', '#0e1a30')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
CIEL = ('#e4f8ff', '#8ad8ff', '#4ab4ec', '#2a80c0', '#0a2e50')
CUIR = ('#f0b878', '#c47a3a', '#9e5a24', '#6c3a14', '#2a1404')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')

MAT = {
    'sac': ton(*VIOLET, seuils=(.26, .58, .86), groupe='sac'),
    'cheveuxB': ton(*ORANGE, seuils=(.28, .6, .86), groupe='cheveuxB'),
    'brasB': ton(*PEAU, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*JEAN, seuils=(.3, .62, .88), groupe='jambeB'),
    'sandaleB': ton(*CUIR, seuils=(.3, .62, .88), groupe='sandaleB'),
    'jambeA': ton(*JEAN, seuils=(.26, .58, .86), groupe='jambeA'),
    'sandaleA': ton(*CUIR, seuils=(.3, .62, .88), groupe='sandaleA'),
    'peau': ton(*PEAU, seuils=(.24, .56, .84), groupe='corps'),
    'haut': ton(*BLANC, seuils=(.26, .58, .86), groupe='haut'),
    'rayure': ton(*MARINE, separe=False),
    'jean': ton(*JEAN, seuils=(.26, .56, .84), groupe='jean'),
    'ceinture': ton(*VIOLET, seuils=(.3, .6, .86), groupe='ceinture'),
    'or': ton(*OR, separe=False),
    'tete': ton(*PEAU, seuils=(.22, .56, .84), groupe='tete'),
    'cheveux': ton(*ORANGE, seuils=(.24, .56, .84), groupe='cheveux'),
    'waze': ton('#ffffff', CIEL[0], CIEL[1], CIEL[2], CIEL[4], seuils=(.22, .6, .9), groupe='waze'),
    'roue': ton(*NOIR, separe=False),
    'ciel': ton(*CIEL, seuils=(.3, .62, .88), groupe='ciel'),
    'fee': ton('#ffffff', CIEL[1], CIEL[2], CIEL[3], CIEL[4], separe=False),
    'aile': ton('#ffffff', BLANC[1], CIEL[0], CIEL[1], CIEL[3], separe=False),
    'baton': ton(*CIEL, seuils=(.3, .62, .88), groupe='baton'),
    'bague': ton(*MARINE, separe=False),
    'eclair': ton('#ffffff', OR[0], OR[1], OR[2], OR[4], separe=False),
    'tatouage': ton(*MARINE, separe=False),
    'mandarine': ton(*ORANGE, separe=False),
    'oeil': ton('#4a4458', '#1a1020', '#1a1020', '#1a1020', '#000000', separe=False),
    'iris': ton('#e0a060', '#9a5420', '#7a3c12', '#52260a', '#1a0a02', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'bouche': ton('#ff9a8a', '#c83a44', '#9a2430', '#6a1420', '#2a0408', separe=False),
    'joue': ton(PEAU[0], '#ff9c94', PEAU[2], PEAU[3], PEAU[4], separe=False),
    'brasA': ton(*PEAU, seuils=(.28, .6, .86), groupe='brasA'),
}

POSES = {'normale': dict(visage='normale'), 'gps': dict(visage='gps'), 'eclair': dict(visage='eclair')}

BRAS = {'B': [(30.6, 25.0), (33.4, 31.0), (34.0, 36.6)],
        'A': [(21.4, 25.0), (18.4, 31.0), (16.8, 36.6)]}
JAMBE = {'B': [(28.2, 40.6), (29.0, 49.2), (29.4, 56.2)],
         'A': [(22.8, 40.8), (21.8, 49.4), (21.2, 56.4)]}
TETE = (26.4, 14.2)
FEE = (38.0, 7.4)
WAZE = (40.4, 17.2)
# le Climat-Tact, tenu dans la main proche : du haut (l'étincelle) au bas
BATON = [(9.8, 8.6), (17.4, 41.0)]


def sandale(D, x, y, m):
    """La sandale à talon de Nami, lanières croisées sur le pied nu."""
    D.poly([(x - 2.0, y - 2.4), (x + 1.4, y - 2.0), (x + 4.6, y - .4), (x + 4.8, y + 1.0), (x - 1.2, y + 1.0)], 'peau')
    D.poly([(x - 2.4, y + .6), (x + 5.0, y + .6), (x + 5.0, y + 1.6), (x - 2.4, y + 1.6)], m)
    D.rect(x - 2.4, y + 1.6, x - .8, y + 3.4, m + ':deep')                                # le talon
    D.trait([(x - 1.6, y - 1.8), (x + 2.6, y - .2)], .7, m)                               # les lanières
    D.trait([(x - 1.4, y - .2), (x + 1.4, y - 2.0)], .7, m)


def visage(D, v):
    """Le visage, en pixels du 96 x 120, tourné vers la droite (3/4)."""
    k = {'k': 'oeil', 'w': 'blanc', 'i': 'iris', 'I': 'iris:hi', 'j': 'iris:deep', 's': 'tete:shade',
         'n': 'tete:deep', 'm': 'bouche', 'M': 'bouche:deep', 'l': 'bouche:hi', 'c': 'joue', 'b': 'cheveux:deep',
         't': 'blanc', 'h': 'tete:hi'}
    if v == 'eclair':
        sourcils = ["bb          ",
                    " bbb     bbb",
                    "   bb   bb  "]
    else:
        sourcils = [" bbbb    bbb",
                    "            ",
                    "            "]
    D.motif(96, 50, 25, sourcils, k)
    if v == 'gps':
        # les yeux mi-clos de la voix de synthèse
        D.motif(96, 50, 29, [" kkkkk   kkkk",
                             "kkiiijk  kijk",
                             " wiijjw  wjjw",
                             "  ssss    sss"], k)
    else:
        D.motif(96, 50, 28, [" kkkkk   kkkk",
                             "kkwIijk  kwIk",
                             " wwiijk  wijk",
                             " wwjjjk  wjjk",
                             "  kkkk    kk "], k)
    D.motif(96, 63, 33, [" s", "ss", " n"], k)                                            # le nez
    D.motif(96, 52, 34, ["ccc"], k)                                                       # la joue
    if v == 'normale':
        D.motif(96, 56, 38, ["     M", "MMmmM ", "      "], k)                               # le sourire en coin
    elif v == 'gps':
        D.motif(96, 57, 37, [" MM ", "MmmM", "MllM", " MM "], k)                           # la bouche en O
    else:
        D.motif(96, 55, 37, ["MMMMMM", "MttttM", " MMMM "], k)                             # les dents serrées


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- le sac à dos de Dora, violet d'Umbra, qui a une tête
    D.calque('Sac', 'Sac')
    D.poly([(13.4, 24.4), (19.8, 23.4), (21.4, 26.0), (21.4, 37.6), (19.6, 39.0), (13.6, 39.2), (12.2, 37.2),
            (12.0, 26.6)], 'sac')
    D.poly([(12.2, 24.8), (19.6, 23.6), (20.0, 27.4), (12.2, 28.4)], 'sac:hi')           # le rabat
    D.trait([(12.2, 28.4), (20.0, 27.4)], .5, 'sac:deep')
    D.poly(ellipse_pts(16.2, 22.8, 2.4, 1.2), 'sac:shade')                                # la poignée
    # la tête du sac : deux grands yeux, le sourire
    k = {'w': 'blanc', 'k': 'oeil', 'm': 'sac:deep', 'r': 'bouche'}
    D.motif(96, 26, 62, ["ww  ww", "wk  wk", "kk  kk"], k)
    D.motif(96, 25, 68, ["m      m", " mrrrrm ", "  mmmm  "], k)

    # ---- la longue chevelure orange de Nami, derrière
    D.calque('Cheveux', 'Cheveux')
    D.poly([(20.0, 9.2), (25.6, 8.0), (24.4, 14.2), (22.8, 20.4), (24.2, 25.6), (23.0, 31.0), (20.6, 34.6),
            (17.6, 35.4), (15.0, 33.0), (16.2, 29.4), (14.6, 25.2), (15.6, 20.2), (15.0, 15.4), (17.2, 11.0)],
           'cheveuxB')
    for pts in ([(18.4, 14.4), (17.4, 20.4), (18.6, 26.6), (17.6, 31.6)],
                [(21.2, 16.4), (20.6, 22.6), (21.4, 28.8), (19.8, 33.4)]):
        D.trait(pts, .5, 'cheveuxB:deep')
    D.trait([(17.0, 13.6), (16.4, 19.0)], .7, 'cheveuxB:hi')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.0, 2.6), 'brasB')
    D.poly(ellipse_pts(34.2, 37.6, 1.7, 1.9), 'brasB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.4, 3.6), 'jambeB')
    sandale(D, 29.6, 57.4, 'sandaleB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.8, 3.8), 'jambeA')
    D.trait([(21.0, 43.0), (20.2, 50.0)], .5, 'jambeA:hi')
    sandale(D, 21.2, 57.6, 'sandaleA')

    # ---- le corps : haut rayé de Nami, ventre nu, jean taille basse
    D.calque('Corps', 'Corps')
    D.rect(24.4, 19.4, 27.6, 24.2, 'peau')                                                # le cou
    D.poly([(21.0, 31.0), (30.6, 30.8), (29.8, 36.4), (21.8, 36.6)], 'peau')              # le ventre nu
    D.poly(ellipse_pts(26.8, 34.2, .4, .5, 8), 'peau:shade')                              # le nombril
    rayures = lambda u, w: 'rayure' if int((w - 23.0) / 1.5) % 2 else 'haut'
    D.poly([(20.0, 23.6), (24.0, 22.8), (28.6, 22.8), (31.6, 23.6), (32.4, 26.6), (31.6, 31.6),
            (20.6, 31.8), (19.6, 27.0)], rayures)
    D.trait([(24.2, 23.0), (26.0, 24.6), (28.2, 23.0)], .6, 'peau')                      # l'encolure
    D.trait([(20.4, 24.2), (22.0, 31.0)], .9, 'sac:deep')                                 # la bretelle du sac
    D.poly([(20.8, 36.0), (30.4, 35.6), (31.4, 41.8), (25.6, 42.4), (25.2, 40.6), (24.6, 42.4), (20.0, 42.0)],
           'jean')
    D.trait([(25.4, 36.4), (25.2, 40.2)], .4, 'jean:shade')                              # la braguette
    D.trait([(20.6, 36.4), (30.6, 36.0)], 1.5, 'ceinture')                               # l'écharpe d'Umbra
    D.trait([(21.0, 36.4), (19.4, 39.8), (20.2, 41.4)], .9, 'ceinture')                  # le nœud qui pend
    D.trait([(21.2, 35.8), (27.0, 35.6)], .4, 'ceinture:hi')
    D.poly(ellipse_pts(21.0, 36.6, .9, .8, 8), 'or')

    # ---- la tête : visage, frange de côté, barrette Waze, oreillette
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 6.6, 6.8), 'tete')
    D.poly([(26.0, 18.4), (32.6, 17.0), (31.0, 20.0), (28.4, 21.6), (25.0, 21.0)], 'tete')   # le menton
    visage(D, v)
    # la chevelure de devant : le dessus, la frange balayée sur le côté
    D.poly([(19.4, 19.6), (19.0, 13.0), (20.8, 9.0), (25.0, 6.6), (30.0, 7.0), (33.4, 9.6), (34.0, 13.4),
            (32.8, 12.2), (31.2, 11.0), (29.2, 12.2), (27.6, 11.0), (25.8, 13.2), (24.6, 12.4), (23.6, 16.0),
            (22.8, 18.6), (21.6, 21.6)], 'cheveux')
    D.trait([(22.0, 9.4), (26.8, 8.0)], .9, 'cheveux:hi')
    D.trait([(30.4, 8.6), (32.2, 10.6)], .5, 'cheveux:shade')
    D.trait([(25.6, 9.4), (24.8, 12.0)], .5, 'cheveux:shade')
    # l'oreillette bleu ciel et son micro
    D.poly(ellipse_pts(23.8, 16.8, 1.4, 1.6), 'ciel')
    D.trait([(24.6, 17.8), (27.4, 20.6), (29.6, 20.8)], .5, 'ciel:deep')
    D.poly(ellipse_pts(29.8, 20.8, .6, .6, 8), 'ciel')
    D.poly(ellipse_pts(21.6, 9.6, 1.0, .8, 8), 'ciel')                                    # une perle ciel

    # ---- la bulle Waze : elle flotte à côté d'elle, sourit, roule dans le vide
    D.calque('Waze', 'Waze')
    wx, wy = WAZE
    D.poly([(wx - 2.2, wy + 1.2), (wx - 3.6, wy + 3.4), (wx - .8, wy + 2.2)], 'waze')         # la queue de la bulle
    D.poly(ellipse_pts(wx, wy, 3.4, 2.8, 24), 'waze')
    D.poly(ellipse_pts(wx - .9, wy - 1.0, 1.6, 1.0, 12), 'waze:hi')
    D.poly(ellipse_pts(wx - 1.4, wy + 3.0, .9, .9, 10), 'roue')                            # les roulettes
    D.poly(ellipse_pts(wx + 1.8, wy + 3.0, .9, .9, 10), 'roue')
    D.motif(96, int(wx * 2) - 2, int(wy * 2) - 2, [" k  k ",
                                                    " k  k ",
                                                    "      ",
                                                    "k    k",
                                                    " kkkk "], {'k': 'oeil'})
    D.motif(96, int(wx * 2) - 9, int(wy * 2) - 8, ["         w        ",
                                                    "                  ",
                                                    "                 w",
                                                    "                  ",
                                                    "                  ",
                                                    "w                 "], {'w': 'fee:shade'})

    # ---- Navi, la fée bleue
    D.calque('Fée', 'Fée')
    fx, fy = FEE
    for (ax, ay, rx, ry) in ((-1.8, -2.2, 1.2, .7), (1.8, -2.2, 1.2, .7)):
        D.poly(ellipse_pts(fx + ax, fy + ay, rx, ry, 14), 'aile')
    D.poly(ellipse_pts(fx, fy, 2.3, 2.3, 16), 'fee')
    D.poly(ellipse_pts(fx + .4, fy + .5, 1.6, 1.5, 12), 'fee:shade')
    D.poly(ellipse_pts(fx - .4, fy - .4, 1.2, 1.2, 10), 'fee:hi')
    # le halo : des points de lumière autour
    D.motif(96, int(fx * 2) - 7, int(fy * 2) - 7, ["       w      ",
                                                    "              ",
                                                    "w             ",
                                                    "             w",
                                                    "              ",
                                                    "              ",
                                                    "              ",
                                                    "              ",
                                                    "              ",
                                                    " w            ",
                                                    "              ",
                                                    "            w ",
                                                    "              ",
                                                    "      w       "], {'w': 'fee:shade'})

    # ---- le Climat-Tact, tenu dans la main proche
    D.calque('Bâton', 'Bâton')
    D.trait(BATON, 1.6, 'baton')
    D.trait([(10.0, 10.0), (12.4, 20.6)], .5, 'baton:hi')
    for f in (.0, .33, .66, 1.0):                                                          # les bagues des segments
        x = BATON[0][0] + (BATON[1][0] - BATON[0][0]) * f
        y = BATON[0][1] + (BATON[1][1] - BATON[0][1]) * f
        D.poly(ellipse_pts(x, y, 1.2, .9, 10), 'bague')
    D.trait([(9.4, 7.6), (7.8, 5.6), (9.6, 4.4), (8.0, 1.6)], .8, 'eclair')                # l'étincelle
    D.trait([(10.4, 7.4), (11.8, 4.8)], .6, 'eclair')

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.2, 2.8), 'brasA')
    D.trait([(20.6, 26.2), (19.0, 30.0)], .5, 'brasA:hi')
    # le tatouage de Nami : le moulin et la mandarine
    D.motif(96, 38, 52, [" t ", "tmt", " t "], {'t': 'tatouage', 'm': 'mandarine'})
    D.poly(ellipse_pts(16.8, 37.4, 1.9, 2.0), 'brasA')                                     # le poing
    D.trait([(15.4, 36.8), (18.2, 36.6)], .4, 'brasA:shade')
    return D


PARTIES = ['Sac', 'Cheveux', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Waze', 'Fée', 'Bâton',
           'Bras proche']
DEVANT = ('Bras proche', 'Bâton')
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
CLE = 'naviraze:96x120:normale'
NOM_JS = 'NAVIRAZE_HD'
SORTIE = 'naviraze-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'gps': 'gps', 'eclair': 'eclair'})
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
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('sac',           'torse',        U((20.0, 26.0)), 'Sac',             TOUT),
    ('cheveux',       'tete',         U((22.0, 14.0)), 'Cheveux',         TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 38.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((26.0, 21.0)), 'Tete',            TOUT),
    ('fee',           'tete',         U(FEE),          'Fee',             TOUT),
    ('waze',          'torse',        U(WAZE),         'Waze',            TOUT),
    ('baton',         'bras_p_avant', MA_P,           'Baton',           TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 38.0)))
# sa traînée : l'orange de ses cheveux
FANTOME = {'couleur': '#ff9c30', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete'), ('Cheveux', 'cheveux'), ('Sac', 'sac')),
                      lambda n: n.startswith('bras_p') or n == 'baton')


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'sac', 'cheveux') and (devant.startswith('bras_p') or devant == 'baton'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut', 'baton'):
        return False
    return True


def vivant(nom, t):
    """Les cheveux qui flottent, la fée qui tourne, la bulle Waze qui se dandine."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('course'): return {'cheveux': 10 + 4 * math.sin(4 * math.pi * t), 'fee': 8 * s, 'waze': -8 * s}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'cheveux': 16, 'fee': -10, 'waze': -14}
    if nom == 'etourdi': return {'cheveux': 6 * s, 'fee': 30 * s, 'waze': -24 * s}
    return {}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def metronome(i):
    """L'image i (sur 8) : appuyée sur une hanche, elle balance le
    Climat-Tact comme un métronome en dictant l'itinéraire ; la fée fait le
    tour de sa tête, les cheveux suivent la hanche."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    c = math.cos(2 * math.pi * t)
    q = {'torse': -2 + 2 * s, 'tete': 3 * s, 'cheveux': -3 * s, 'baton': 22 * s,
         'cuisse_p': -4 - 3 * s, 'tibia_p': 6 + 3 * s, 'cuisse_l': 3, 'tibia_l': 2}
    return P(q, bras('p', RP[0] - 6 * s, RP[1] - 30 * s), bras('l', 70, 150),        # la main sur la hanche
             rot=1.5 * s, x=.4 * s, decal={'fee': (2.4 * c, 1.6 * s - .6), 'waze': (-.8 * s, 1.4 * c)})


ATTENTE = [(i / 8, metronome(i)) for i in range(8)]

# Le lancer : le Climat-Tact pointe la cible, l'autre bras fouette le disque.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cheveux': 10, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 14, 'baton': -131},
          bras('l', -150, -170, -10), bras('p', -130, -120, -10), rot=-5, x=-2)),
    (.3, P({'torse': 14, 'tete': 8, 'cheveux': 18, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 22, 'tibia_l': 14,
            'baton': -140}, bras('l', 10, 0, 18), bras('p', 20, -10, 18), rot=6, x=3, decal={'fee': (-4, 2), 'waze': (3, -10)})),
    (.62, P({'torse': 10, 'tete': 4, 'cheveux': 12, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 18, 'tibia_l': 10,
             'baton': -150}, bras('l', 40, 50, 12), bras('p', 30, 10, 12), rot=4, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : le Climat-Tact levé au-dessus de la tête, l'orage qui monte.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -8, 'tete': -10, 'cheveux': 8, 'cuisse_p': -14, 'tibia_p': 18, 'cuisse_l': 10, 'tibia_l': 10,
           'baton': -131}, bras('l', 60, 120, -8), bras('p', -120, -110, -8), rot=-3, y=1,
          decal={'fee': (-2, -3), 'waze': (-1, -2)})),
]

# Le dash : elle file en glissant, cheveux et bâton couchés derrière.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -10, 'tibia_p': 16}, bras('l', 120, 100, 6), bras('p', 120, 110, 6), y=2,
          sx=1.05, sy=.95)),
    (.25, P({'torse': 16, 'tete': -10, 'cheveux': 26, 'cuisse_p': -40, 'tibia_p': 30, 'cuisse_l': 40, 'tibia_l': 30,
             'baton': 40}, bras('l', 160, 170, 22), bras('p', 165, 175, 22), rot=14, x=4, y=-1,
            decal={'fee': (-6, 2), 'waze': (0, -14)})),
    (.6, P({'torse': 14, 'tete': -8, 'cheveux': 22, 'cuisse_p': -34, 'tibia_p': 26, 'cuisse_l': 34, 'tibia_l': 26,
            'baton': 36}, bras('l', 158, 168, 20), bras('p', 160, 172, 20), rot=12, x=5,
           decal={'fee': (-5, 2), 'waze': (0, -13)})),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1.0, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE)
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
ANIMS['attente']['tete'] = [(0, 'normale'), (.5, 'gps')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale'), (.5, 'gps')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'eclair')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'eclair')]
ANIMS['dash']['tete'] = [(0, 'gps')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
