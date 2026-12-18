# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE — LA FORME ULTIME, PROPOSITION A « le Colosse » (18/12/2026).
# Chapitre 9, la phase finale du capitaine de l'Hydre d'Umbra : quand sa vie
# tombe à zéro, il revient avec toute sa vie sous cette forme. Ses cinq
# méchants passent à leur ÉVOLUTION (parodie originale, aucun logo) :
#   - le ninja légendaire -> le SUSANO parfait : un géant spectral violet en
#     armure, aux grandes épaulières en écailles, qui porte le capitaine dans
#     sa poitrine ;
#   - le roi du désert -> la BÊTE : le casque du géant est un crâne de
#     sanglier-démon, groin, orbite rouge et grandes DÉFENSES d'ivoire ;
#   - le seigneur noir -> le SABRE géant : la main du Susano tient un sabre
#     laser rouge à sa mesure ;
#   - le pirate des ténèbres -> le TOURBILLON : un trou noir qui tourne au
#     ventre du géant (et toujours la barbe noire, les dents qui manquent) ;
#   - le capitaine au crochet -> le CROCHET GÉANT dans la gueule du CROCODILE,
#     son horloge d'or sur le museau (tic-tac).
# On reconnaît le capitaine, assis dans la poitrine du géant, entre ses côtes :
# tricorne à plume, visage vert, barbe noire, dents qui manquent, œil rouge.
# LA SILHOUETTE : un TRAPÈZE massif, larges épaules, courtes jambes à sabots.
# Trois masses : VIOLET (le Susano), NOIR (le capitaine), VERT (visage, croco) ;
# le rouge (sabre, orbite, yeux) et l'ivoire (défenses) en accents.
# GÉANT : dessiné en 192 x 240 (repère 48 x 60, sol en y = 60), soit deux fois
# la grille des grands persos (96 x 120, comme sa forme normale) — sa demande
# du 18/12, « un bon x2 en pixels » —, pixels de même taille que les autres :
# trois fois la hauteur de Léon.
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté.
# Deux visages : « normale » et « rage » (la bouche grande ouverte, les yeux
# qui flambent).
# Ses gestes (à lui) :
#   - à l'attente le SUSANO RESPIRE : le géant gonfle et se tasse, le crâne de
#     sanglier hoche, le tourbillon TOURNE au ventre, le capitaine regarde
#     autour de lui, impassible ;
#   - le lancer : le CROCHET GÉANT FAUCHE, de l'arrière vers l'avant, comme une
#     grue (le disque part de la gueule du crocodile) ;
#   - la charge : le géant LÈVE LE SABRE au ciel et rugit ;
#   - le dash : la CHARGE DU SANGLIER, tête baissée, défenses et sabre en avant.
# Les pièces communes aux trois propositions (palette, tête du capitaine,
# tricorne, sabre, crochet-crocodile, tourbillon, bulle) sont ici : les
# fiches B et C les importent.
import sys, math
import hd_ch9_commun as K
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre
from hd_anim_dark_ganondara import ruban, NOIR, CRIN, OR, ACIER, SABRE
from hd_anim_dark_ganondara_f import VERT

MOI = sys.modules[__name__]
NOM_JS, SORTIE = 'DARK_GANONDARA_ULTIME_A_HD', 'dark_ganondara_ultime_a-hd-anim.donnees.js'
CLE = 'dark_ganondara_ultime_a:192x240:normale'

# ---------------------------------------------------------------------------
# LA PALETTE COMMUNE (une dominante, une seconde, des accents)
# ---------------------------------------------------------------------------
BASE_ULTIME = (192, 240)                                                   # 18/12 : « un bon x2 » des grands
LB = BASE_ULTIME[0]
S = LB / 48                                                                # pixels du 192 par unité
SUSANO = ('#f4dcff', '#b878f4', '#9050dc', '#6430b0', '#2a0c5c')            # le géant spectral
SUSANO_LOIN = ('#dcb8fa', '#9c5ee0', '#7842c4', '#52249a', '#1e0848')       # ses membres de derrière
IVOIRE = ('#ffffff', '#f2eee0', '#cfc8b0', '#8a8270', '#2a2620')            # défenses, dents
SOMBRE = ('#d0605c', '#8c1c24', '#6c121a', '#4c0a12', '#1e0306')            # le rouge sombre
ROUX = ('#ffd890', '#ff8a2a', '#e0582a', '#b83e18', '#2e0e04')              # sourcils, flammes
CROCO = ('#a8c878', '#5e8a3a', '#46702a', '#2e4e1c', '#0e1a08')             # le crocodile

MAT_COMMUN = {
    'visage': ton(*VERT, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'dent': ton(*IVOIRE, separe=False),
    'gueule': ton(SOMBRE[2], SOMBRE[3], SOMBRE[4], SOMBRE[4], SOMBRE[4], separe=False),
    'roux': ton(*ROUX[1:], ROUX[4], separe=False),
    'oeil': ton(SABRE[0], SABRE[2], SABRE[4], CRIN[4], CRIN[4], separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'plume': ton(*SUSANO, seuils=(.26, .58, .86), groupe='plume'),
    'or': ton(*OR, separe=False),
    'sabre': ton(*SABRE, separe=False),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
    'croco': ton(*CROCO, seuils=(.26, .58, .86), groupe='croco'),
    'cadran': ton(IVOIRE[0], IVOIRE[1], IVOIRE[2], IVOIRE[3], IVOIRE[4], separe=False),
    'tenebre': ton(SUSANO[1], NOIR[2], NOIR[3], NOIR[4], NOIR[4], separe=False),
    'tourbi': ton(SUSANO[0], SUSANO[1], SUSANO[2], SUSANO[3], SUSANO[4], separe=False),
    'bulle': ton(ACIER[0], ACIER[1], ACIER[2], ACIER[3], ACIER[4], separe=False),
}


def px(u): return round(u * S)


def agrandir(lignes, f):
    """Un motif au pixel agrandi f fois (plus proche voisin) : les yeux et la
    bouche dessinés pour la tête du 96 x 120 suivent la tête du géant."""
    if f < 1.2: return lignes
    h, w = len(lignes), max(len(r) for r in lignes)
    rows = [r.ljust(w) for r in lignes]
    return [''.join(rows[min(h - 1, int(j / f))][min(w - 1, int(i / f))] for i in range(round(w * f)))
            for j in range(round(h * f))]


# ---------------------------------------------------------------------------
# LES PIÈCES COMMUNES
# ---------------------------------------------------------------------------
def tete_capitaine(D, cx, cy, k, rage, plume=True, defenses=False, chapeau=True):
    """La tête du capitaine (celle de la forme normale, proposition H), centrée
    en (cx, cy), à l'échelle k : visage vert, nez busqué, grosse barbe noire,
    bouche aux dents qui manquent, sourcils roux, œil rouge, tricorne à plume.
    defenses : deux défenses de sanglier qui sortent de la barbe (la bête)."""
    R = B.Repere(D, lambda p: (cx + p[0] * k, cy + p[1] * k), k)
    if plume and chapeau:
        ruban(R, [(-5.0, -10.2), (-9.2, -12.8), (-14.4, -13.2), (-18.6, -11.2), (-21.2, -7.6)],
              (1.6, 3.4, 3.8, 3.0, 1.2), 'plume')
    R.poly(ellipse_pts(0, 0, 6.2, 6.6), 'visage')
    R.poly(ellipse_pts(-5.4, .6, 1.4, 2.2), 'visage:shade')                              # l'oreille
    R.poly(ellipse_pts(-2.4, -2.0, 2.0, 1.4), 'visage:hi')
    R.poly([(-5.4, 1.0), (6.2, .6), (5.8, 6.2), (2.0, 8.0), (-4.4, 6.2)], 'visage')         # la mâchoire carrée
    R.poly([(4.0, -1.2), (7.6, 2.2), (7.2, 3.4), (4.6, 3.2)], 'visage')                    # le nez busqué
    R.trait([(5.2, .2), (7.2, 2.4)], .5, 'visage:hi')
    # la grosse barbe noire, des tempes jusque sur la poitrine, et la moustache
    R.poly([(-5.6, 2.4), (-4.8, 6.2), (-5.8, 10.4), (-3.4, 14.6), (.4, 15.6), (4.0, 14.0), (6.4, 9.4), (7.0, 4.6),
            (5.0, 5.4), (3.4, 4.2), (.6, 4.4), (-2.2, 4.0), (-4.0, 2.4)], 'barbe')
    R.trait([(-4.4, 6.0), (-4.8, 10.6)], .5, 'barbe:hi')
    for i in range(3):
        R.trait([(-2.6 + 2.8 * i, 9.0), (-3.0 + 3.0 * i, 13.4)], .4, 'barbe:shade')
    R.poly([(-1.4, 4.6), (2.2, 3.8), (6.2, 4.6), (7.6, 6.6), (5.4, 5.8), (2.0, 5.8), (-.4, 6.2)], 'barbe:deep')
    if defenses:                                                                         # les défenses de la bête
        ruban(R, [(5.4, 8.2), (8.0, 8.0), (9.8, 5.6), (10.2, 2.2)], (2.0, 1.8, 1.3, .5), 'dent', hi=False)
        ruban(R, [(-1.6, 8.6), (-3.8, 8.8), (-5.8, 6.8), (-6.6, 3.6)], (1.8, 1.6, 1.1, .4), 'dent', hi=False)
    if chapeau:
        tricorne(R, 0, 0)
    # les détails au pixel (les motifs de la forme normale, agrandis à la tête)
    f = k * S / 2
    CX, CY = cx * S, cy * S
    cles = {'R': 'oeil:base', 'h': 'oeil:hi', 'n': 'oeil:deep', 'f': 'roux', 'F': 'roux:shade',
            'S': 'visage:deep', 'k': 'gueule', 'd': 'dent', 'D': 'dent:shade', 'G': 'gueule:hi'}
    m = lambda X, Y, dx, dy, lignes: D.motif(LB, round(X + dx * f), round(Y + dy * f), agrandir(lignes, f), cles)
    bx, by = CX + .4 * f, CY + 12.8 * f
    if rage:
        m(bx, by, -1, -1, ["  kkkkkkkk",
                           " kddkdkddDk",
                           " kGGGGGGGk",
                           " kGGGGGGGk",
                           " kkddkdDkk",
                           "   kkkkkk"])
    else:
        m(bx, by, -1, 0, ["kk        k",
                          "kkkkkkkkkkk",
                          " kddkdkdDk",
                          "  kkkkkkk"])
    ex, ey = CX + .8 * f, CY - 2.8 * f
    m(ex, ey, -3, -3, ["ffFF        FFf",
                       " fffFFF  FFFff",
                       "     FFFFF"])
    m(ex, ey, -2, 0, ["SnnnnS   nnS",
                      "SnRhRn  nhRn",
                      "SnRnRn  nRnS",
                      " SnnS    nS"] if not rage else
                     ["SRRRRS   RRS",
                      "RhhRhR  RhhR",
                      "SRhhRR  hRRS",
                      " SRRS    RS"])


def tricorne(R, dx=0.0, dy=0.0):
    """Le tricorne noir galonné d'or et son triangle à l'œil (repère : le
    centre de la tête)."""
    T = lambda pts: [(x + dx, y + dy) for x, y in pts]
    R.poly(T([(-8.8, -5.2), (-7.6, -10.0), (-3.4, -12.0), (3.2, -11.8), (7.2, -9.8), (8.6, -5.4)]), 'chapeau')
    R.poly(T([(-13.4, -6.6), (-10.6, -5.8), (-5.4, -5.2), (.6, -5.0), (6.6, -5.8), (11.2, -8.8), (12.6, -7.6),
              (10.2, -3.8), (3.6, -2.8), (-3.4, -2.8), (-10.4, -3.8)]), 'chapeau')
    R.trait(T([(-13.2, -6.4), (-10.4, -5.6), (-5.4, -5.0), (.6, -4.8), (6.6, -5.6), (11.4, -8.6)]), .55, 'or:base')
    R.trait(T([(-7.0, -9.8), (-3.4, -11.6), (2.6, -11.4)]), .6, 'chapeau:hi')
    x, y = 1.8 + dx, -9.2 + dy
    R.poly([(x, y - 2.0), (x + 2.6, y + 2.2), (x - 2.6, y + 2.2)], 'or:base')
    R.trait([(x, y - 1.6), (x - 2.0, y + 1.8)], .4, 'or:hi')
    R.poly(ellipse_pts(x, y + .9, 1.1, .7, 10), 'plume:base')


def sabre(D, garde, lame, ep=2.6, mg='garde', ml='sabre'):
    """Un sabre laser à la mesure du géant : la lame rouge au cœur blanc, la
    poignée d'argent cannelée."""
    D.trait(lame, ep, ml + ':shade')
    D.trait(lame, ep * .45, ml + ':base')
    D.trait(lame[:1] + lame[:1], ep * .2, ml + ':hi')
    D.trait(garde, ep * .8, mg)
    (x0, y0), (x1, y1) = garde
    for t in (.3, .5, .7):
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        nx, ny = -(y1 - y0), (x1 - x0)
        n = math.hypot(nx, ny) or 1
        nx, ny = nx / n * ep * .4, ny / n * ep * .4
        D.trait([(x - nx, y - ny), (x + nx, y + ny)], .4, mg + ':deep')


def crochet_croco(D, x, y, k=1.0):
    """Le crochet géant dans la gueule du CROCODILE : sa tête (de profil,
    museau vers le bas), la gueule ouverte en V et ses dents, l'œil rouge,
    l'horloge d'or avalée sur le crâne (tic-tac), et le crochet d'acier qui
    sort de la gorge. (x, y) : le poignet ; rend le bas du crochet."""
    R = B.Repere(D, lambda p: (x + p[0] * k, y + p[1] * k), k)
    R.poly([(-3.8, -1.2), (3.8, -1.2), (4.4, 2.6), (3.2, 5.2), (-3.2, 5.2), (-4.2, 2.6)], 'croco')   # le crâne
    R.poly([(-.6, 4.4), (-3.8, 3.8), (-4.8, 8.0), (-5.8, 11.6), (-4.6, 12.2), (-2.2, 8.4)], 'croco')  # la mâchoire
    R.poly([(.4, 3.8), (-.6, 4.4), (-2.2, 8.4), (-4.6, 12.0), (2.2, 12.8), (1.2, 8.0)], 'gueule')
    R.poly([(.4, 3.8), (3.8, 3.4), (4.2, 8.0), (3.6, 12.8), (2.2, 13.0), (1.2, 8.0)], 'croco')        # le museau
    R.poly(ellipse_pts(3.0, 12.6, 1.1, .8, 10), 'croco:shade')                                       # le nez
    for j in range(3):                                                                               # les dents
        R.poly([(1.3 + .25 * j, 6.0 + 2.2 * j), (.2 + .25 * j, 6.8 + 2.2 * j), (1.5 + .25 * j, 7.4 + 2.2 * j)], 'dent')
        R.poly([(-2.0 - .8 * j, 6.4 + 1.8 * j), (-.9 - .8 * j, 7.0 + 1.8 * j), (-2.2 - .8 * j, 7.6 + 1.8 * j)], 'dent')
    for j in range(3):                                                                               # les écailles
        R.trait([(2.2, 5.6 + 2.2 * j), (3.6, 5.4 + 2.2 * j)], .35, 'croco:deep')
    R.trait([(-3.2, -.6), (-3.4, 3.4)], .5, 'croco:hi')
    R.poly(ellipse_pts(3.8, 1.4, 1.3, 1.1, 12), 'croco')                                             # l'œil
    R.poly(ellipse_pts(4.0, 1.4, .6, .5, 8), 'oeil:base')
    R.poly(ellipse_pts(-.6, 1.6, 2.1, 2.1, 16), 'or:base')                                           # l'horloge
    R.poly(ellipse_pts(-.6, 1.6, 1.4, 1.4, 14), 'cadran')
    R.trait([(-.6, 1.6), (-.6, .6)], .3, 'gueule')
    R.trait([(-.6, 1.6), (.2, 2.0)], .3, 'gueule')
    # le crochet qui sort de la gorge
    R.trait([(-.8, 5.6), (-.8, 16.0)], 1.8, 'crochet')
    R.trait([(-.8, 15.4), (-.4, 18.0), (1.6, 19.6), (3.8, 18.8), (4.6, 16.6), (3.8, 14.8)], 1.4, 'crochet')
    R.trait([(-1.1, 9.0), (-1.1, 16.4), (-.2, 18.2)], .45, 'crochet:hi')
    R.poly(ellipse_pts(3.8, 14.7, .7, .7, 8), 'crochet:hi')
    return (x + 1.6 * k, y + 19.6 * k)


def tourbillon(D, x, y, r, bras=4):
    """Le tourbillon de ténèbres : un disque noir où tournent des bras de
    spirale violets, bordé d'un liseré clair."""
    D.poly(ellipse_pts(x, y, r, r, 28), 'tenebre:base')
    for b in range(bras):
        a0 = 2 * math.pi * b / bras
        pts = [(x + r * (1 - t) * math.cos(a0 + 3.2 * t), y + r * (1 - t) * math.sin(a0 + 3.2 * t))
               for t in (i / 8 for i in range(8))]
        D.trait(pts, r * .16, 'tourbi:shade' if b % 2 else 'tourbi:base')
    D.poly(ellipse_pts(x, y, r * .22, r * .22, 10), 'tenebre:out')


def bulle(D, x, y, r):
    """La bulle de séisme : une sphère blanche fissurée de part en part."""
    D.poly(ellipse_pts(x, y, r, r, 28), 'bulle:base')
    D.poly(ellipse_pts(x - r * .35, y - r * .35, r * .32, r * .24, 12), 'bulle:hi')
    D.trait([(x + r * .2, y - r), (x, y - r * .4), (x + r * .3, y), (x - r * .1, y + r * .5), (x + r * .1, y + r)],
            .4, 'bulle:deep')
    D.trait([(x, y - r * .4), (x - r * .6, y - r * .2), (x - r, y - r * .3)], .35, 'bulle:deep')
    D.trait([(x + r * .3, y), (x + r * .8, y + r * .3), (x + r, y + r * .2)], .35, 'bulle:deep')
    D.trait([(x - r * .1, y + r * .5), (x - r * .6, y + r * .6)], .35, 'bulle:shade')


# ---------------------------------------------------------------------------
# LE DESSIN DE A
# ---------------------------------------------------------------------------
MAT = dict(MAT_COMMUN, **{
    'brasB': ton(*SUSANO_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*SUSANO_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'sabotB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*SUSANO, seuils=(.28, .58, .86), groupe='jambeA'),
    'sabotA': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeA'),
    'armure': ton(*SUSANO, seuils=(.24, .56, .84), groupe='armure'),
    'jupe': ton(*SUSANO_LOIN, seuils=(.24, .56, .84), groupe='jupe'),
    'lueur': ton(SUSANO[0], SUSANO[0], SUSANO[1], SUSANO[2], SUSANO[3], seuils=(.3, .62, .9), separe=False),
    'cape': ton(*NOIR, seuils=(.26, .58, .86), groupe='cape'),
    'cadre': ton(*SUSANO, seuils=(.3, .6, .86), groupe='cadre'),
    'crane': ton(*SUSANO, seuils=(.22, .54, .84), groupe='crane'),
    'soies': ton(*SUSANO_LOIN, seuils=(.3, .6, .86), groupe='soies'),
    'trou': ton(NOIR[2], NOIR[3], NOIR[4], NOIR[4], NOIR[4], separe=False),
    'defense': ton(*IVOIRE, seuils=(.3, .6, .86), groupe='defense'),
    'brasA': ton(*SUSANO, seuils=(.26, .56, .86), groupe='brasA'),
    'epaule': ton(*SUSANO, seuils=(.22, .52, .84), groupe='epaule'),
})

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(37.6, 21.4), (41.0, 29.8), (41.0, 36.4)],
        'A': [(10.4, 21.4), (6.6, 30.0), (7.4, 36.4)]}
JAMBE = {'B': [(29.6, 44.0), (30.4, 51.0), (30.8, 56.4)],
         'A': [(19.0, 44.2), (18.2, 51.2), (17.6, 56.6)]}
TETE = (25.0, 29.4)                    # le capitaine, assis dans la poitrine
CREUX = (25.0, 29.8, 11.2, 12.2)       # la poitrine ouverte : centre et rayons
COU = (25.0, 16.0)                     # le pivot du crâne de sanglier
SABRE_A = {'garde': [(41.0, 34.2), (41.6, 40.0)], 'lame': [(41.7, 40.4), (43.8, 59.4)]}


def sabot(D, x, m):
    """Le sabot fendu de la bête, noir, au sol."""
    D.poly([(x - 4.0, 55.4), (x + 4.0, 55.2), (x + 5.0, 58.6), (x + 5.2, 60.0), (x - 4.6, 60.0), (x - 4.4, 58.4)], m)
    D.trait([(x + .8, 57.4), (x + 1.0, 60.0)], .55, m + ':out')
    D.trait([(x - 3.8, 55.8), (x + 3.6, 55.6)], .5, m + ':hi')


def jambe(D, pts, m, sab):
    (hx, hy), (gx, gy), (cx_, cy_) = pts
    K.fuseau(D, [(hx, hy - 1.0, 10.0), (gx, gy, 7.6)], m)
    K.fuseau(D, [(gx, gy, 7.4), (cx_, cy_ - .6, 6.4)], m)
    D.poly(K.ovale(gx + .3, gy, 4.2, 2.8), m)                                            # la genouillère
    D.trait([(gx - 3.4, gy + .6), (gx + 3.6, gy + .4)], .45, m + ':deep')
    D.poly(K.ovale(gx - 1.0, gy - .9, 1.6, .8), m + ':hi')
    sabot(D, cx_, sab)


def bras_susano(D, pts, m, ep=(7.6, 6.6, 7.4)):
    """Un bras du géant : le gros biceps, l'avant-bras qui s'évase en gantelet."""
    (ex, ey), (cx_, cy_), (mx, my) = pts
    K.fuseau(D, [(ex, ey, ep[0]), (cx_, cy_, ep[1])], m)
    K.fuseau(D, [(cx_, cy_, ep[1] - .4), (cx_ + (mx - cx_) * .6, cy_ + (my - cy_) * .6, ep[2]), (mx, my, ep[2] - .6)], m)
    bx, by = cx_ + (mx - cx_) * .45, cy_ + (my - cy_) * .45
    D.trait([(bx - ep[2] * .5, by), (bx + ep[2] * .5, by - .2)], .5, m + ':deep')        # le bord du gantelet
    D.poly(K.ovale((ex + cx_) / 2 - 1.2, (ey + cy_) / 2 - .6, 1.2, 2.4, -20), m + ':hi')


def formes(nom='normale'):
    rage = POSES[nom]['visage'] == 'rage'
    D = Dessin(MAT)

    # ---- le sabre géant, tenu pointe basse (derrière la main lointaine)
    D.calque('Sabre', 'Sabre')
    sabre(D, SABRE_A['garde'], SABRE_A['lame'], 3.0)

    # ---- le bras lointain du Susano, le poing serré sur le sabre
    D.calque('Bras lointain', 'Bras lointain')
    bras_susano(D, BRAS['B'], 'brasB', (7.0, 6.0, 6.8))
    D.poly(K.ovale(41.2, 37.0, 3.2, 3.0), 'brasB')                                       # le poing
    D.trait([(39.8, 36.0), (42.6, 36.2)], .4, 'brasB:deep')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe(D, JAMBE['B'], 'jambeB', 'sabotB')
    D.calque('Jambe proche', 'Jambe proche')
    jambe(D, JAMBE['A'], 'jambeA', 'sabotA')

    # ---- le torse du Susano : la cuirasse en tonneau, les tassettes, la
    #      poitrine ouverte où brille la lueur, le buste noir du capitaine
    D.calque('Corps', 'Corps')
    D.poly([(13.4, 40.0), (36.0, 40.0), (37.4, 47.4), (32.0, 49.0), (24.8, 47.8), (17.6, 49.0), (12.2, 47.4)], 'jupe')
    D.trait([(24.8, 41.0), (24.8, 47.6)], .5, 'jupe:deep')
    D.poly([(8.0, 19.4), (14.0, 16.8), (36.0, 16.6), (41.4, 19.0), (40.0, 30.0), (36.0, 41.6), (13.8, 41.8),
            (9.4, 30.0)], 'armure')
    D.trait([(10.0, 21.0), (11.0, 30.0), (14.4, 40.6)], .6, 'armure:hi')
    D.trait([(14.0, 41.4), (35.8, 41.2)], .6, 'armure:deep')                            # la ceinture
    for y in (37.4, 39.4):                                                               # les plaques du ventre
        D.trait([(12.8, y), (16.6, y + .4)], .45, 'armure:deep')
        D.trait([(33.4, y + .4), (37.2, y)], .45, 'armure:deep')
    # l'épaulière de derrière
    D.poly([(32.6, 17.6), (36.8, 14.6), (41.6, 14.8), (44.4, 18.4), (44.2, 23.6), (40.0, 24.6), (35.4, 21.4)], 'armure')
    D.trait([(36.0, 20.6), (40.4, 22.0), (44.0, 21.0)], .5, 'armure:deep')
    D.trait([(37.2, 15.8), (41.2, 15.8)], .5, 'armure:hi')
    cx, cy, rx, ry = CREUX
    D.poly(ellipse_pts(cx, cy, rx, ry, 36), 'lueur')
    D.poly([(15.4, 35.8), (34.6, 35.6), (34.0, 39.2), (29.0, 41.8), (21.0, 41.8), (16.0, 39.2)], 'cape')
    D.trait([(16.4, 36.4), (24.8, 37.8), (33.6, 36.2)], .5, 'cape:hi')

    # ---- le capitaine
    D.calque('Tête', 'Tête')
    tete_capitaine(D, TETE[0], TETE[1], .76, rage, plume=False)

    # ---- le cadre épais de la poitrine ouverte, par-dessus ses bords
    D.calque('Cadre', 'Cadre')
    D.trait(ellipse_pts(cx, cy, rx, ry, 40) + ellipse_pts(cx, cy, rx, ry, 40)[:1], 2.0, 'cadre')
    for a in (200, 250, 290, 340):                                                       # les rivets
        x_, y_ = cx + rx * math.cos(math.radians(a)), cy + ry * math.sin(math.radians(a))
        D.poly(ellipse_pts(x_, y_, .6, .6, 8), 'cadre:hi')

    # ---- le tourbillon de ténèbres au ventre
    D.calque('Vortex', 'Vortex')
    tourbillon(D, 24.8, 45.2, 3.2)

    # ---- le casque du géant : la tête de sanglier-démon
    D.calque('Casque', 'Casque')
    D0, D = D, B.Repere(D, lambda p: (p[0], p[1] - 1.4))                                # la hure, un cran plus haut
    # la crête de soies hérissées sur la nuque
    D.poly([(14.6, 13.4), (11.6, 8.6), (15.6, 9.6), (14.4, 4.4), (18.6, 7.0), (19.0, 2.6), (22.4, 5.4), (24.6, 2.6),
            (26.4, 5.8), (22.0, 9.4), (17.0, 14.6)], 'soies')
    # la hure : le front bas, le groin court et haut, la grosse bajoue
    D.poly([(15.0, 13.4), (17.6, 6.4), (23.0, 3.8), (29.0, 4.4), (33.4, 6.8), (38.0, 9.4), (41.6, 10.2), (42.8, 12.6),
            (42.4, 16.6), (39.6, 17.6), (35.4, 19.8), (29.4, 21.4), (22.4, 20.8), (17.2, 18.4)], 'crane')
    D.poly([(21.6, 6.8), (17.2, 3.6), (16.8, 9.6)], 'crane:shade')                       # l'oreille couchée
    D.poly(K.ovale(42.4, 13.6, 1.3, 3.0), 'crane:shade')                                 # le groin
    D.poly(K.ovale(42.6, 12.6, .4, .6), 'trou')
    D.poly(K.ovale(42.6, 14.8, .4, .6), 'trou')
    D.trait([(18.4, 9.0), (23.6, 5.8), (29.6, 6.2)], .7, 'crane:hi')
    D.trait([(20.0, 16.4), (25.0, 18.6), (29.4, 18.8)], .6, 'crane:hi')                  # la bajoue
    D.trait([(28.0, 8.4), (32.0, 8.0), (35.6, 10.0)], 1.3, 'crane:deep')                  # l'arcade froncée
    D.poly(K.ovale(32.2, 10.2, 1.7, 1.0, 14), 'trou')                                    # le petit œil mauvais
    D.poly(K.ovale(32.6, 10.3, .8, .55), 'oeil:base')
    D.trait([(32.4, 10.1), (32.9, 10.1)], .3, 'oeil:hi')
    D.trait([(30.0, 19.4), (35.6, 18.4), (40.0, 16.8)], .5, 'crane:deep')                 # la gueule fermée
    # les défenses : la petite derrière, la grande devant le groin
    ruban(D, [(31.6, 19.2), (34.2, 21.2), (36.6, 20.8), (37.8, 18.2)], (1.8, 1.6, 1.2, .4), 'defense', hi=False)
    ruban(D, [(35.2, 18.4), (39.6, 20.8), (43.2, 19.6), (44.6, 15.6), (44.0, 11.4)], (3.0, 2.8, 2.2, 1.4, .5),
          'defense', hi=False)
    D.trait([(36.4, 18.6), (39.8, 19.8), (42.8, 18.8)], .5, 'defense:hi')
    D = D0

    # ---- le bras proche du Susano et le crochet-crocodile
    D.calque('Bras proche', 'Bras proche')
    bras_susano(D, BRAS['A'], 'brasA')
    crochet_croco(D, 7.4, 36.6, 1.05)

    # ---- la grande épaulière par-dessus l'épaule proche
    D.calque('Epaule', 'Epaule')
    D.poly([(2.4, 24.6), (3.4, 18.4), (7.0, 15.2), (12.0, 14.6), (16.4, 17.0), (17.6, 21.6), (15.6, 24.2),
            (9.0, 25.6)], 'epaule')
    D.trait([(3.4, 21.4), (8.4, 22.8), (16.4, 21.0)], .5, 'epaule:deep')
    D.trait([(3.0, 24.4), (9.0, 25.4), (15.4, 24.0)], .5, 'epaule:deep')
    D.trait([(4.8, 18.4), (8.0, 16.0), (12.0, 15.6)], .6, 'epaule:hi')
    D.poly([(7.0, 15.4), (5.4, 10.8), (10.4, 14.8)], 'epaule')                           # la corne d'épaule
    return D


K.monter(MOI, base=BASE_ULTIME,
         parties=['Sabre', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Cadre', 'Vortex',
                  'Casque', 'Bras proche', 'Epaule'],
         visages=('rage',), bras=BRAS, jambes=JAMBE, genou=50.4, racine=(24.8, 44.0), tete=(25.0, 36.0),
         fond=[('sabre', 'bras_l_avant', BRAS['B'][2], 'Sabre')],
         milieu=[('cadre', 'torse', (25.0, 29.8), 'Cadre'), ('vortex', 'torse', (24.8, 45.2), 'Vortex'),
                 ('casque', 'torse', COU, 'Casque')],
         avant=[('epaule', 'torse', (10.4, 21.0), 'Epaule')],
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Casque', 'casque')), redresser=0)
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#9050dc', 'force': .75, 'opacite': .4}


def cache_permis(nom, dev):
    if nom in ('sabre', 'vortex', 'cadre', 'epaule'): return False
    if nom in ('torse', 'tete', 'casque') and dev.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """Le crâne qui hoche, le tourbillon qui tourne même en courant."""
    if nom.startswith('course'): return {'casque': 4 + 3 * math.sin(4 * math.pi * t), 'vortex': -360 * t}
    if nom in ('dash', 'dash_arriere', 'plongeon'): return {'casque': 10}
    if nom == 'etourdi': return {'casque': 8 * math.sin(2 * math.pi * t)}
    return {}


def respire(i):
    """L'image i (sur 8) de l'attente : le Susano RESPIRE, il gonfle et se
    tasse, le crâne de sanglier hoche à contretemps, le tourbillon tourne d'un
    huitième de tour, le capitaine tourne la tête, impassible."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'torse': .6 * s, 'casque': -3 * math.sin(2 * math.pi * (t - .15)), 'tete': 3 * math.sin(2 * math.pi * (t + .25)),
              'vortex': -45 * i, 'epaule': -2 * s, 'sabre': 3 * s},
             bras('p', RP[0] + 3 * s, RP[1] + 6 * s), bras('l', RL[0] - 2 * s, RL[1] - 5 * s),
             sy=1 + .018 * s, sx=1 - .01 * s, y=-.5 * s)


ATTENTE = [(i / 8, respire(i)) for i in range(8)]
# Le lancer : le crochet géant FAUCHE de l'arrière vers l'avant, comme une grue.
LANCER = [
    (0, P({'torse': -6, 'casque': -8, 'tete': -4, 'cuisse_p': 8, 'cuisse_l': -6, 'epaule': -6},
          bras('p', 205, 235, -6), bras('l', RL[0] + 10, RL[1] + 12, -6), rot=-3, x=-2)),
    (.3, P({'torse': 10, 'casque': 10, 'tete': 4, 'cuisse_p': -18, 'tibia_p': 8, 'cuisse_l': 14, 'tibia_l': 6,
            'epaule': 6}, bras('p', 14, -16, 10), bras('l', 118, 108, 10), rot=4, x=3)),
    (.65, P({'torse': 8, 'casque': 8, 'cuisse_p': -14, 'tibia_p': 6, 'cuisse_l': 10, 'epaule': 4},
            bras('p', 34, 12, 8), bras('l', 112, 104, 8), rot=3, x=3)),
    (1, P({}, *REPOS)),
]
# La charge : le géant LÈVE LE SABRE au ciel et rugit, campé sur ses sabots.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -5, 'casque': -14, 'tete': -6, 'cuisse_p': -12, 'tibia_p': 12, 'cuisse_l': 12, 'tibia_l': 8,
           'epaule': -4}, bras('l', -64, -92, -5), bras('p', 150, 118, -5), rot=-3, y=1, sx=1.02, sy=.98)),
]
# Le dash : la CHARGE DU SANGLIER, tête baissée, défenses ET sabre pointés en avant.
DASH = [
    (0, P({'torse': 6, 'casque': 6, 'cuisse_p': -8, 'tibia_p': 14, 'cuisse_l': 8, 'tibia_l': 10},
          bras('l', 110, 100, 6), bras('p', 112, 100, 6), y=1, sx=1.04, sy=.96)),
    (.25, P({'torse': 16, 'casque': 18, 'tete': -6, 'cuisse_p': -34, 'tibia_p': 22, 'cuisse_l': 30, 'tibia_l': 16,
             'epaule': 6}, bras('l', 40, 30, 16), bras('p', 150, 166, 16), rot=10, x=6, y=2)),
    (.6, P({'torse': 14, 'casque': 16, 'tete': -5, 'cuisse_p': -30, 'tibia_p': 20, 'cuisse_l': 26, 'tibia_l': 14,
            'epaule': 5}, bras('l', 44, 34, 14), bras('p', 146, 162, 14), rot=9, x=7, y=2)),
    (1, P({'torse': 3}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('p', 100, 70), jambes=.7, vivant=vivant, course_rot=4,
        tete_course=-3,
        tetes={'attente': [(0, 'normale')], 'lancer': [(.1, 'rage'), (.8, 'normale')], 'charge': [(.5, 'rage')],
               'dash': [(0, 'rage')]})
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 3.0          # la respiration est lente


def disque_dans(nom):
    """Le disque pend au crochet, dans la gueule du crocodile."""
    return 'bras_p_avant', MOI.U((9.1, 57.2)), 0
