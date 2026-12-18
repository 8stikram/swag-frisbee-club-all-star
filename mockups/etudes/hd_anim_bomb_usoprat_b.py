# -*- coding: utf-8 -*-
# BOMB-USOPRAT HD — PROPOSITION B « le ferrailleur efflanqué » (18/12/2026).
# Chapitre 9, le canonnier de l'Hydre d'Umbra (l'arsenal). APERÇU SEULEMENT :
# pas enregistré dans persos-hd.js, pas exporté. Création originale en
# parodie :
#   - JUNKRAT d'abord : grand, maigre, voûté, torse nu noirci de suie, les
#     CHEVEUX EN FLAMMES, le SOURIRE FOU d'une oreille à l'autre, le BRAS
#     MÉCANIQUE, la JAMBE-TUYAU à ressort, la cartouchière de grenades, le
#     gros LANCE-GRENADES à barillet, le PNEU sanglé dans le dos ;
#   - USOPP : le nez long au BOUT ROND, la SALOPETTE (teinte au violet-noir
#     d'Umbra), une bretelle tombée ;
#   - BOMBERMAN : la VISIÈRE noire sur les yeux, avec ses deux yeux ovales
#     blancs, et les gants roses ;
#   - BOB-OMB : la CLÉ dorée qui remonte le pneu (plantée dans son moyeu), un
#     petit Bob-omb assis sur le pneu, deux autres accrochés dessous.
# RETENU le 18/12 par le joueur, retouché le même jour : « il ressemble trop à
# Pinocchio » -> le nez raccourci au bout rond, la peau rosée et salie, plus
# de bois (bras et jambe en métal), plus de bombes et de ferraille, la
# visière cerclée de blanc, les flammes et le sourire fou agrandis.
# Parti pris : la silhouette la plus HAUTE et la plus maigre des trois, tout
# en angles, penchée en avant ; palette suie, orange flamme, violet-noir.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale » (le sourire en dents de scie), « rire » (le
# fou rire, les yeux plissés sous la visière) et « hurle » (la bouche grande
# ouverte, le cri de guerre).
# Ses gestes :
#   - à l'attente il RICANE en sautillant sur sa jambe de bois, les épaules
#     qui tressautent, la tête renversée, le pneu qui rebondit ;
#   - le lancer : le lance-grenades RECULE en l'air, l'autre bras jette ;
#   - la charge : il se TASSE, accroupi, le lance-grenades serré contre lui ;
#   - le dash : un grand BOND en avant sur la jambe de bois, les flammes
#     couchées derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

PEAU = ('#ffe4d0', '#f4bc9c', '#d89474', '#aa6850', '#3a1a10')
SALOP = ('#9a7ac8', '#4a3a66', '#3a2c52', '#281e3a', '#0c0814')
FEU = ('#fffbd0', '#ffd23a', '#ff8a1e', '#e0401a', '#5a0e04')
NOIR = ('#6a6878', '#2c2934', '#211e28', '#16141c', '#06050a')
GRIS = ('#e8e8f0', '#a8a8bc', '#82829a', '#5a5a72', '#1e1e2c')
KAKI = ('#c8c890', '#7e8040', '#626430', '#44461e', '#16160a')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
BOIS = ('#f0c890', '#c8884a', '#a0662e', '#6e4218', '#2a1606')
ROSE = ('#ffd6ea', '#ff7cb8', '#e8589c', '#b03a78', '#4a0a2c')
CUIR = ('#c8946a', '#7a5230', '#5e3e22', '#402814', '#160c04')

MAT = {
    'pneu': ton(*NOIR, seuils=(.24, .56, .84), groupe='pneu'),
    'moyeu': ton(*GRIS, seuils=(.3, .62, .88), groupe='pneu'),
    'cle': ton(*OR, separe=False),
    'brasB': ton(*GRIS, seuils=(.3, .6, .86), groupe='brasB'),                 # le bras mécanique
    'gantB': ton(*ROSE, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*SALOP, seuils=(.3, .62, .88), groupe='jambeB'),
    'tige': ton(*GRIS, seuils=(.3, .62, .88), groupe='jambeB'),                # la jambe-tuyau
    'sangle': ton(*CUIR, seuils=(.3, .62, .88), groupe='sangle'),
    'bandage': ton('#ffffff', '#f2eee4', '#d8d0bc', '#a89c84', '#3c3628', separe=False),
    'ferrure': ton(*GRIS, separe=False),
    'jambeA': ton(*SALOP, seuils=(.26, .58, .86), groupe='jambeA'),
    'botte': ton(*CUIR, seuils=(.3, .62, .88), groupe='jambeA'),
    'peau': ton(*PEAU, seuils=(.24, .56, .84), groupe='corps'),
    'suie': ton(*NOIR, separe=False),
    'salopette': ton(*SALOP, seuils=(.26, .58, .86), groupe='salopette'),
    'bouton': ton(*OR, separe=False),
    'bombe': ton(*NOIR, seuils=(.3, .62, .88), groupe='bombe'),
    'tete': ton(*PEAU, seuils=(.22, .56, .84), groupe='tete'),
    'visiere': ton('#5a5a7a', '#1c1a2a', '#14121e', '#0c0a14', '#000000', seuils=(.3, .62, .88), groupe='visiere'),
    'nez': ton(*PEAU, seuils=(.3, .62, .88), groupe='nez'),
    'feu': ton(*FEU, seuils=(.3, .6, .86), separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#ecebf4', GRIS[1], GRIS[4], separe=False),
    'gueule': ton('#ff8a8a', '#6a1420', '#4a0a14', '#2a0408', '#000000', separe=False),
    'dent': ton('#ffffff', '#fff6d8', '#e8d8a8', '#b8a470', '#4a3a18', separe=False),
    'lanceur': ton(*KAKI, seuils=(.28, .6, .86), groupe='lanceur'),
    'canon': ton(*GRIS, seuils=(.3, .62, .88), groupe='lanceur'),
    'brasA': ton(*PEAU, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*ROSE, seuils=(.28, .6, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'rire': dict(visage='rire'), 'hurle': dict(visage='hurle')}

BRAS = {'B': [(32.8, 24.0), (36.6, 29.6), (38.2, 35.0)],
        'A': [(25.4, 24.4), (22.4, 31.0), (23.8, 37.0)]}
JAMBE = {'B': [(31.2, 39.6), (32.4, 48.0), (33.0, 58.8)],
         'A': [(26.4, 39.8), (25.0, 48.6), (25.4, 56.4)]}
TETE = (30.6, 15.4)
PNEU = (16.6, 28.6)


def gant(D, x, y, m, k=1.0):
    """Le gant rose de Bomberman, les doigts coupés."""
    D.poly(ellipse_pts(x, y, 2.0 * k, 1.9 * k), m)
    D.trait([(x - 1.8 * k, y - 1.2 * k), (x + 1.6 * k, y - 1.4 * k)], .5, m + ':shade')
    D.poly(ellipse_pts(x + 1.4 * k, y + 1.4 * k, 1.0 * k, .8 * k, 8), 'peau')            # les doigts nus
    D.poly(ellipse_pts(x - .6, y - .4, .7, .5, 8), m + ':hi')


def petite_bombe(D, x, y):
    """Une petite bombe à pieds de Bob-omb, pendue à la ceinture."""
    D.trait([(x, y - 3.0), (x, y - 1.8)], .4, 'ferrure')
    D.poly(ellipse_pts(x, y, 1.9, 1.9, 14), 'bombe')
    D.poly(ellipse_pts(x - .7, y - .7, .6, .5, 8), 'bombe:hi')
    D.motif(96, int(x * 2), int(y * 2) - 1, ["w w", "w w"], {'w': 'blanc'})
    D.poly(ellipse_pts(x - .8, y + 2.0, .8, .5, 8), 'gantA')
    D.poly(ellipse_pts(x + .9, y + 2.0, .8, .5, 8), 'gantA')


def visage(D, v):
    """Le visage, en pixels du 96 x 120, tourné vers la droite (3/4)."""
    k = {'w': 'blanc', 'W': 'blanc:shade', 'r': 'gueule', 't': 'dent', 'T': 'dent:shade', 'k': 'oeil',
         's': 'tete:shade', 'n': 'tete:deep', 'l': 'gueule:hi'}
    # les deux yeux ovales de Bomberman, grands, dans la visière
    if v == 'rire':
        D.motif(96, 55, 26, ["  www     www ",
                             " w   w   w   w",
                             "w     w w     "], k)
    else:
        D.motif(96, 55, 22, ["  ww      ww  ",
                             " wwww    wwww ",
                             " wwww    wwww ",
                             " wwww    wwww ",
                             " wwww    wwww ",
                             " WwwW    WwwW ",
                             "  WW      WW  "], k)
    if v == 'normale':
        # le sourire fou de Junkrat, d'une oreille à l'autre, une dent qui manque
        D.motif(96, 51, 34, ["n                 n",
                             "nn               nn",
                             " rrtTtTtT tTtTtTrr ",
                             "  rrrrrrrrrrrrrrr  ",
                             "   rtTtTtTtTtTtr   ",
                             "    nnnnnnnnnnn    "], k)
    elif v == 'rire':
        D.motif(96, 51, 33, ["n                 n",
                             "nrrrrrrrrrrrrrrrrrn",
                             " rtTtTtTt tTtTtTtr ",
                             " rrrrrrrrrrrrrrrrr ",
                             "  rrrlllllllllrrr  ",
                             "   rtTtTtTtTtTtr   ",
                             "    nnnnnnnnnnn    "], k)
    else:
        D.motif(96, 53, 33, ["  rrrrrrrrrrr  ",
                             " rtTtTt tTtTtr ",
                             "rrrrrrrrrrrrrrr",
                             "rrrrlllllllrrrr",
                             "rrrrlllllllrrrr",
                             " rtTtTtTtTtTtr ",
                             "  rrrrrrrrrrr  "], k)
    D.motif(96, 50, 41, ["s s s", " s s "], {'s': 'suie'})                                 # la barbe de suie


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- le pneu sanglé dans le dos, la clé de Bob-omb dans le moyeu
    D.calque('Pneu', 'Pneu')
    px_, py_ = PNEU
    D.poly(ellipse_pts(px_, py_, 6.6, 7.4, 36), 'pneu')
    D.poly(ellipse_pts(px_, py_, 3.2, 3.6, 24), 'moyeu')
    D.poly(ellipse_pts(px_, py_, 1.4, 1.6, 12), 'pneu:deep')
    for a in range(0, 360, 30):                                                          # les crans
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        D.trait([(px_ + c * 5.0, py_ + s * 5.6), (px_ + c * 6.4, py_ + s * 7.2)], .5, 'pneu:hi')
    D.rect(9.4, 27.8, 15.6, 29.4, 'cle')
    D.poly(ellipse_pts(7.8, 25.4, 2.0, 2.4), 'cle')
    D.poly(ellipse_pts(7.8, 31.8, 2.0, 2.4), 'cle')
    D.rect(6.8, 26.2, 8.8, 31.0, 'cle')
    D.poly(ellipse_pts(7.8, 25.4, .8, 1.0, 8), 'cle:deep')
    D.poly(ellipse_pts(7.8, 31.8, .8, 1.0, 8), 'cle:deep')
    petite_bombe(D, 15.0, 19.8)                                                          # un Bob-omb assis sur le pneu
    D.trait([(15.0, 17.0), (16.4, 15.4)], .4, 'tige')
    D.poly(ellipse_pts(16.8, 15.0, .7, .7, 8), 'feu')
    petite_bombe(D, 12.4, 38.0)                                                          # accrochées au pneu
    petite_bombe(D, 18.6, 38.8)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (2.8, 2.6), 'brasB')                                             # le bras mécanique
    D.poly(ellipse_pts(*BRAS['B'][1], 1.8, 1.8, 14), 'brasB:deep')                       # le coude à rotule
    D.poly(ellipse_pts(*BRAS['B'][1], .8, .8, 8), 'brasB:hi')
    for (rx, ry) in ((34.0, 25.6), (37.6, 32.0)):
        D.poly(ellipse_pts(rx, ry, .5, .5, 6), 'brasB:deep')                             # les rivets
    D.poly(ellipse_pts(38.4, 36.2, 2.0, 1.8), 'brasB')                                   # la pince
    D.trait([(38.6, 37.4), (40.4, 38.6)], .8, 'brasB:shade')
    D.trait([(39.2, 36.0), (41.2, 36.8)], .8, 'brasB:shade')

    # ---- la jambe lointaine : la cuisse en salopette, puis la jambe de bois
    D.calque('Jambe lointaine', 'Jambe lointaine')
    D.trait([JAMBE['B'][0], JAMBE['B'][1]], 4.0, 'jambeB')
    D.rect(30.4, 46.6, 34.4, 48.8, 'ferrure')                                             # le manchon
    D.trait([JAMBE['B'][1], JAMBE['B'][2]], 1.6, 'tige')                                 # la jambe-tuyau
    for yy in (50.4, 51.8, 53.2):                                                        # le ressort
        D.trait([(31.2, yy), (34.4, yy + .7)], .7, 'tige:deep')
    D.trait([(32.2, 55.0), (32.6, 57.6)], .4, 'tige:hi')
    D.poly([(31.0, 57.8), (35.0, 57.8), (35.6, 60.0), (30.4, 60.0)], 'tige:shade')          # le pied en ventouse
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.4, 3.8), 'jambeA')
    D.trait([(24.6, 42.0), (23.6, 47.6)], .5, 'jambeA:hi')
    D.poly([(22.6, 54.6), (27.6, 54.4), (29.8, 56.8), (30.4, 59.4), (22.4, 59.6)], 'botte')
    D.rect(22.2, 58.6, 30.6, 60.0, 'botte:deep')

    # ---- le corps : maigre, torse nu sali de suie, salopette violet-noir
    D.calque('Corps', 'Corps')
    D.rect(28.6, 19.2, 31.6, 23.4, 'peau')                                                # le cou
    D.poly([(24.6, 22.6), (33.4, 22.2), (33.8, 29.4), (32.0, 34.0), (26.0, 34.4), (24.4, 29.4)], 'peau')
    D.trait([(26.6, 26.6), (29.0, 27.6)], .5, 'peau:shade')                               # les côtes
    D.trait([(26.6, 28.6), (29.2, 29.4)], .5, 'peau:shade')
    D.poly(ellipse_pts(31.4, 26.0, 1.2, .9, 8), 'suie')
    D.poly([(25.0, 31.6), (33.0, 31.2), (33.6, 40.6), (29.4, 41.2), (28.8, 39.4), (28.2, 41.2), (24.4, 40.8)],
           'salopette')
    D.poly([(26.6, 28.4), (31.8, 28.0), (32.2, 32.0), (26.4, 32.2)], 'salopette')         # la bavette
    D.trait([(31.4, 28.4), (33.0, 22.6)], .9, 'salopette')                                # la bretelle
    D.trait([(26.8, 28.8), (25.2, 33.6), (25.6, 37.0)], .7, 'salopette:shade')            # la bretelle tombée
    D.poly(ellipse_pts(31.2, 28.8, .6, .6, 8), 'bouton')
    D.trait([(24.8, 36.0), (33.4, 35.6)], .9, 'salopette:deep')                           # la ceinture
    D.trait([(32.8, 22.6), (25.0, 34.0)], 1.4, 'sangle')                                  # la cartouchière
    for (gx, gy) in ((31.4, 24.8), (29.4, 27.8), (27.4, 30.8)):
        D.poly(ellipse_pts(gx, gy, 1.4, 1.5, 12), 'lanceur')                              # les grenades
        D.poly(ellipse_pts(gx - .4, gy - .5, .5, .4, 8), 'lanceur:hi')
        D.rect(gx - .4, gy - 2.2, gx + .4, gy - 1.4, 'ferrure')
        D.trait([(gx + .4, gy - 2.0), (gx + 1.2, gy - 2.4)], .3, 'ferrure:deep')          # la goupille

    # ---- la tête : visière de Bomberman, long nez d'Usopp, grand sourire
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 5.4, 5.6), 'tete')
    D.poly([(26.6, 17.0), (35.6, 16.4), (35.2, 19.8), (31.6, 21.6), (27.4, 20.6)], 'tete')   # la mâchoire
    # la visière de Bomberman : un écran noir arrondi cerclé de blanc, la sangle autour de la tête
    D.trait([(25.4, 13.6), (26.4, 12.4)], 1.6, 'canon')
    D.poly([(26.0, 11.8), (28.0, 9.8), (34.6, 9.4), (37.2, 11.0), (37.6, 14.0), (36.6, 16.8), (27.4, 17.2),
            (25.8, 15.2)], 'canon:hi')
    D.poly([(26.8, 12.2), (28.4, 10.6), (34.2, 10.2), (36.4, 11.6), (36.8, 14.0), (36.0, 16.0), (27.8, 16.4),
            (26.6, 14.8)], 'visiere')
    D.trait([(28.4, 11.2), (33.4, 10.8)], .5, 'visiere:hi')
    visage(D, v)
    D.poly(ellipse_pts(26.4, 15.4, 1.2, 1.6), 'tete:shade')                               # l'oreille
    # le nez d'Usopp : long, mais le bout tout rond (pas une branche)
    D.poly([(35.0, 16.2), (37.6, 16.4), (38.0, 18.8), (35.2, 19.2)], 'nez')
    D.poly(ellipse_pts(38.8, 17.2, 2.1, 1.9, 16), 'nez')                                 # le bout en patate, retroussé
    D.poly(ellipse_pts(38.4, 16.4, .7, .5, 8), 'nez:hi')
    D.poly(ellipse_pts(38.0, 18.4, .5, .4, 8), 'nez:deep')                               # la narine
    D.poly(ellipse_pts(33.6, 19.0, .9, .6, 8), 'suie')                                    # une trace de suie
    # les cheveux en flammes
    D.calque('Flammes', 'Flammes')
    D.poly([(24.6, 12.6), (21.6, 7.4), (24.6, 8.8), (23.0, 2.4), (27.2, 6.2), (27.4, -.4), (30.4, 5.0),
            (32.6, -1.0), (33.6, 5.2), (37.4, .6), (36.4, 6.6), (40.2, 4.4), (37.8, 10.0), (36.6, 12.0)], 'feu:shade')
    D.poly([(25.6, 11.6), (24.4, 7.8), (26.4, 8.8), (25.8, 4.2), (28.4, 7.0), (29.2, 2.2), (31.0, 6.4),
            (33.0, 1.6), (33.8, 6.4), (36.6, 3.6), (35.6, 8.4), (37.8, 7.2), (36.0, 11.4)], 'feu')
    D.poly([(27.0, 11.0), (27.2, 8.6), (28.8, 9.6), (30.2, 5.6), (31.6, 8.8), (33.6, 6.2), (33.8, 9.6),
            (35.0, 10.8)], 'feu:hi')
    D.motif(96, 42, 4, ["f", " ", " ", "  f"], {'f': 'feu:hi'})                           # les étincelles
    D.motif(96, 80, 2, ["f  ", "   ", " f "], {'f': 'feu:hi'})

    # ---- le lance-grenades, dans la main proche
    D.calque('Lanceur', 'Lanceur')
    D.trait([(17.4, 41.8), (22.4, 39.4)], 1.6, 'lanceur:shade')                           # la crosse
    D.trait([(24.0, 37.8), (36.4, 34.4)], 2.4, 'canon')                                   # le canon
    D.trait([(24.4, 37.0), (35.6, 33.8)], .5, 'canon:hi')
    D.rect(35.4, 33.0, 37.2, 36.2, 'canon:deep')                                          # la bouche
    D.poly(ellipse_pts(22.6, 39.4, 3.6, 3.8, 24), 'lanceur')                              # le barillet
    for a in range(0, 360, 60):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        D.poly(ellipse_pts(22.6 + c * 2.1, 39.4 + s * 2.2, .7, .7, 8), 'lanceur:deep')
    D.poly(ellipse_pts(21.4, 38.0, 1.0, .7, 8), 'lanceur:hi')

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (2.6, 2.4), 'brasA')
    D.trait([(24.6, 25.6), (22.8, 30.2)], .5, 'brasA:hi')
    D.poly(ellipse_pts(23.6, 27.6, .9, .7, 8), 'suie')
    D.trait([(22.0, 32.6), (24.6, 31.4)], .9, 'bandage')                                 # le bandage
    D.trait([(22.2, 33.8), (24.8, 32.6)], .7, 'bandage:shade')
    gant(D, 24.0, 37.4, 'gantA')
    return D


PARTIES = ['Pneu', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Flammes', 'Lanceur',
           'Bras proche']
DEVANT = ('Bras proche', 'Lanceur')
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
CLE = 'bomb_usoprat_b:96x120:normale'
NOM_JS = 'BOMB_USOPRAT_B_HD'
SORTIE = 'bomb_usoprat_b-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rire': 'rire', 'hurle': 'hurle'})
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
GENOU = 96
TOUT = lambda x, y: True

PIECES = [
    ('pneu',          'torse',        U((22.0, 28.0)), 'Pneu',            TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((29.0, 38.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((30.0, 21.4)), 'Tete',            TOUT),
    ('flammes',       'tete',         U((30.6, 11.0)), 'Flammes',         TOUT),
    ('lanceur',       'bras_p_avant', MA_P,           'Lanceur',         TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((29.0, 38.0)))
# sa traînée : l'orange de ses flammes
FANTOME = {'couleur': '#ff8a1e', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete'), ('Pneu', 'pneu')),
                      lambda n: n.startswith('bras_p') or n == 'lanceur')


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'pneu') and (devant.startswith('bras_p') or devant == 'lanceur'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut', 'lanceur'):
        return False
    return True


def vivant(nom, t):
    """Les flammes qui dansent, couchées quand il court."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('course'): return {'flammes': -14 + 6 * math.sin(4 * math.pi * t), 'pneu': 6 * s}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'flammes': -30}
    if nom == 'etourdi': return {'flammes': 14 * s, 'pneu': 8 * s}
    return {}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def ricane(i):
    """L'image i (sur 8) du ricanement : il sautille deux fois sur sa jambe
    de bois, les épaules qui tressautent, la tête renversée en arrière quand
    il rit, le pneu qui rebondit, les flammes qui battent."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    h = abs(math.sin(2 * math.pi * t * 2))                  # deux petits sauts par boucle
    q = {'tete': -8 * h + 2, 'torse': -3 * h, 'pneu': 8 * h, 'flammes': 10 * math.sin(6 * math.pi * t),
         'cuisse_p': -14 * h, 'tibia_p': 22 * h, 'cuisse_l': 4 * h}
    return P(q, bras('p', RP[0] - 10 * h, RP[1] - 20 * h), bras('l', RL[0] - 30 * h, RL[1] - 50 * h),
             y=-1.6 * h, rot=-2 * h + 1.5 * s, decal={'pneu': (0, -.8 * h)})


ATTENTE = [(i / 8, ricane(i)) for i in range(8)]

# Le lancer : le lance-grenades recule en l'air, l'autre bras jette.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'pneu': 8, 'cuisse_p': -10, 'tibia_p': 10, 'cuisse_l': 14, 'lanceur': 10},
          bras('l', -150, -170, -10), bras('p', 100, 70, -10), rot=-5, x=-2)),
    (.3, P({'torse': 16, 'tete': 6, 'pneu': -10, 'cuisse_p': -30, 'tibia_p': 14, 'cuisse_l': 26, 'tibia_l': 10,
            'lanceur': -40}, bras('l', 10, 0, 18), bras('p', 80, -10, 18), rot=6, x=3, y=-1)),
    (.62, P({'torse': 10, 'tete': 4, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 20, 'tibia_l': 8,
             'lanceur': -20}, bras('l', 40, 50, 12), bras('p', 100, 40, 12), rot=4, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : il se tasse, accroupi, le lance-grenades serré contre lui.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 12, 'tete': -12, 'pneu': -6, 'cuisse_p': -40, 'tibia_p': 70, 'cuisse_l': -20, 'tibia_l': 50,
           'lanceur': 10}, bras('l', 70, 160, 12), bras('p', 100, 20, 12), rot=4, y=6, sx=1.04, sy=.96)),
]

# Le dash : un grand bond en avant sur la jambe de bois, les flammes couchées.
DASH = [
    (0, P({'torse': 8, 'cuisse_p': -30, 'tibia_p': 50, 'cuisse_l': 10, 'tibia_l': 10}, bras('l', 120, 100, 8),
          bras('p', 110, 60, 8), y=3, sx=1.04, sy=.95)),
    (.25, P({'torse': 18, 'tete': -10, 'pneu': 14, 'cuisse_p': -70, 'tibia_p': 80, 'cuisse_l': 50, 'tibia_l': 10},
            bras('l', 160, 170, 24), bras('p', 110, 40, 24), rot=18, x=5, y=-4)),
    (.6, P({'torse': 14, 'tete': -8, 'pneu': 10, 'cuisse_p': -50, 'tibia_p': 60, 'cuisse_l': 40, 'tibia_l': 6},
           bras('l', 150, 160, 18), bras('p', 105, 35, 18), rot=14, x=6, y=-2)),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1.1, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=10, tete_course=-6)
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
ANIMS['attente']['tete'] = [(0, 'normale'), (.125, 'rire'), (.375, 'normale'), (.625, 'rire'), (.875, 'normale')]
ANIMS['attente_tenir']['tete'] = list(ANIMS['attente']['tete'])
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'hurle')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rire')]
ANIMS['dash']['tete'] = [(0, 'hurle')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
