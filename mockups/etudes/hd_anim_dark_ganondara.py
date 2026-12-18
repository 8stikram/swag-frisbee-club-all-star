# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE HD — PROPOSITION A « le Capitaine Tricorne » (18/12/2026).
# Chapitre 9 : le capitaine de « l'Hydre d'Umbra », l'équipage pirate des
# méchants fusionnés. Le plus loyal à Kael Umbra… qui rêve de prendre sa place.
# APERÇU : pas encore enregistré dans persos-hd.js. Dessin ET fiche d'animation
# dans ce même fichier (lu par hd_anim.py, qui sortirait
# js/render/hd/donnees/dark_ganondara.js).
# Un grand : DESSINÉ en 96 x 120 (repère 48 x 60, sol en y = 60), pixels de
# même taille que les autres.
# Parodie (aucun logo, aucun sprite recopié) de cinq méchants ; ici le
# CAPITAINE PIRATE passe d'abord, silhouette haute en triangle :
#   - le grand TRICORNE noir galonné d'or, la plume violette (le capitaine au
#     crochet), le long MANTEAU ROUGE de capitaine à boutons d'or, le CROCHET
#     d'argent à la main lointaine ;
#   - la grosse BARBE noire et le sourire troué de dents manquantes (le pirate
#     des ténèbres), la carrure énorme ;
#   - le visage brun-olive, le gros nez busqué, les sourcils roux et les yeux
#     d'or (le roi du désert), le triangle d'or au tricorne ;
#   - la longue CRINIÈRE noire en pétard qui tombe dans le dos et les basques
#     du manteau en PLAQUES laquées (le ninja légendaire) ;
#   - le plastron noir au petit BOÎTIER de voyants, le SABRE LASER rouge
#     (le seigneur noir).
# Deux visages : « normale » (le sourire troué) et « crie » (la bouche grande
# ouverte, les dents qui manquent bien visibles).
# Ses gestes (à lui) :
#   - à l'attente il se LISSE LA BARBE du crochet, le torse qui gonfle, le
#     sabre qui balance au bout du bras ;
#   - le lancer : le crochet FAUCHE vers l'avant et décroche le disque ;
#   - la charge : EN GARDE d'escrimeur, sabre levé haut, crochet pointé ;
#   - le dash : la BOTTE de pirate, une grande fente, le sabre en avant.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
NOIR = ('#6a6478', '#2a2632', '#1e1a26', '#141019', '#06040a')
CRIN = ('#4a5070', '#1c1e2e', '#141624', '#0c0e18', '#030408')     # la barbe et la crinière
ROUGE = ('#ec7070', '#a8202c', '#80141f', '#5a0c16', '#240408')
ROUGE_LOIN = ('#c85454', '#8a1824', '#6a1018', '#4a0a12', '#1e0306')
OR = ('#fff2a8', '#e8b830', '#b88418', '#7a5408', '#2e1e02')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
PEAU = ('#d4a87a', '#a8784e', '#86583a', '#5e3c26', '#24140a')
ACIER = ('#ffffff', '#c8ccd8', '#9098aa', '#5a6072', '#1c1e28')
SABRE = ('#ffffff', '#ffe0e4', '#ff4050', '#e8202e', '#b80a1a')
VIOLET_NOIR = ('#8a6aa8', '#3e2a56', '#2e1e42', '#20142e', '#0a0612')

MAT = {
    'cheveux': ton(*CRIN, seuils=(.26, .58, .86), groupe='cheveux'),
    'plume': ton(*VIOLET, seuils=(.26, .58, .86), groupe='plume'),
    'brasB': ton(*ROUGE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'revB': ton(*OR, seuils=(.3, .6, .86), groupe='revB'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'basque': ton(*ROUGE, seuils=(.24, .56, .84), groupe='basque'),
    'manteau': ton(*ROUGE, seuils=(.24, .56, .84), groupe='manteau'),
    'plastron': ton(*VIOLET_NOIR, seuils=(.24, .56, .84), groupe='plastron'),
    'or': ton(*OR, separe=False),
    'boitier': ton(ACIER[1], ACIER[3], ACIER[3], ACIER[4], ACIER[4], separe=False),
    'voyant': ton(SABRE[2], '#40e070', '#4aa0ff', SABRE[3], '#ffd040', separe=False),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'visage': ton(*PEAU, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'roux': ton('#ffb070', '#e0582a', '#b83e18', '#7e2a10', '#2e0e04', separe=False),
    'oeil': ton('#fff6b0', '#ffd040', '#d09a10', '#0a0808', '#0a0808', separe=False),
    'dent': ton('#ffffff', '#f2eee0', '#cfc8b0', '#8a8270', '#2a2620', separe=False),
    'gueule': ton('#6a2020', '#3a0c10', '#240608', '#140204', '#060000', separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'brasA': ton(*ROUGE, seuils=(.28, .6, .86), groupe='brasA'),
    'revA': ton(*OR, seuils=(.3, .6, .86), groupe='revA'),
    'gant': ton(*NOIR, seuils=(.3, .62, .88), groupe='gant'),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'sabre': ton(*SABRE, separe=False),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

BRAS = {'B': [(34.6, 24.4), (37.6, 31.4), (37.6, 37.6)],
        'A': [(15.0, 24.6), (12.6, 31.6), (13.6, 37.8)]}
JAMBE = {'B': [(28.8, 41.4), (29.8, 49.2), (30.4, 55.4)],
         'A': [(21.4, 41.6), (20.6, 49.4), (20.0, 55.6)]}
TETE = (27.6, 14.4)
CROCHET = [(13.6, 39.0), (13.6, 42.0), (14.0, 44.2), (16.0, 45.6), (18.2, 44.6), (18.8, 42.4), (17.8, 40.8)]
SABRE_PTS = {'garde': [(37.0, 36.2), (38.8, 41.0)], 'lame': [(39.0, 41.6), (43.2, 53.6)]}


def ruban(D, pts, ws, m, hi=True):
    """Un ruban (une plume, une mèche) le long de pts, de largeur ws[i] à chaque point."""
    g, d = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1
        nx, ny = -dy / n, dx / n
        g.append((x + nx * ws[i] / 2, y + ny * ws[i] / 2))
        d.append((x - nx * ws[i] / 2, y - ny * ws[i] / 2))
    D.poly(g + d[::-1], m)
    mil = [((x0 + x1) / 2, (y0 + y1) / 2) for (x0, y0), (x1, y1) in zip(g, d)]
    D.trait(mil[1:-1], .45, m + ':shade')
    if hi:
        D.trait([((2 * x0 + x1) / 3, (2 * y0 + y1) / 3) for (x0, y0), (x1, y1) in zip(g, d)][1:-2], .5, m + ':hi')


def botte_pirate(D, x, y, m):
    """La botte haute à revers évasé (le pirate) : du genou au sol."""
    D.poly([(x - 3.4, y - 6.8), (x + 2.8, y - 7.0), (x + 3.0, y - 2.6), (x + 6.4, y - 1.2), (x + 6.8, y + 1.8),
            (x - 3.6, y + 1.8)], m)
    D.poly([(x - 4.4, y - 9.6), (x + 3.8, y - 10.0), (x + 3.2, y - 6.6), (x - 3.6, y - 6.4)], m)   # le revers
    D.trait([(x - 4.0, y - 9.4), (x + 3.4, y - 9.8)], .45, m + ':hi')
    D.trait([(x - 3.4, y - 6.4), (x + 3.0, y - 6.6)], .45, m + ':deep')
    D.rect(x - 3.6, y + 1.0, x + 6.8, y + 1.8, m + ':deep')
    D.rect(x + 3.8, y - .8, x + 6.0, y - .1, m + ':hi')


def crochet(D, pts, m, poignet):
    """Le crochet d'argent qui sort d'une manchette."""
    D.poly(ellipse_pts(pts[0][0], pts[0][1] - .2, 2.4, 1.6), poignet)               # la cloche du poignet
    D.trait(pts[:2], 1.7, m)
    D.trait(pts[1:], 1.3, m)
    D.trait(pts[1:4], .4, m + ':hi')
    D.poly(ellipse_pts(pts[-1][0], pts[-1][1], .6, .6, 8), m + ':hi')               # la pointe qui brille


def sabre_laser(D, garde, lame, mg, ml):
    """La poignée d'argent (cannelée de noir) et la lame rouge au cœur blanc."""
    D.trait(lame, 2.0, ml + ':shade')
    D.trait(lame, .8, ml + ':base')
    D.trait(garde, 1.5, mg)
    (x0, y0), (x1, y1) = garde
    for k in (.3, .5, .7):
        x, y = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k
        D.trait([(x - .8, y), (x + .8, y)], .35, mg + ':deep')
    D.trait([(x1 - .9, y1), (x1 + .9, y1)], .5, mg + ':deep')                         # l'émetteur


def boitier(D, x, y):
    """Le petit boîtier de voyants sur le plastron (le seigneur noir)."""
    D.rect(x, y, x + 4.6, y + 3.0, 'boitier')
    D.trait([(x, y), (x + 4.6, y)], .4, 'boitier:hi')
    D.motif(96, round(x * 2) + 1, round(y * 2) + 2, ["abc d", "dd ee", "a b c"],
            {'a': 'voyant:hi', 'b': 'voyant:base', 'c': 'voyant:shade', 'd': 'boitier:deep', 'e': 'voyant:out'})


def tri_or(D, x, y, m='or', oeil='plume'):
    """L'insigne : un triangle d'or frappé d'un œil violet (le clin d'œil au
    roi du désert ET à Umbra, pas un logo)."""
    D.poly([(x, y - 2.0), (x + 2.6, y + 2.2), (x - 2.6, y + 2.2)], m + ':base')
    D.trait([(x, y - 1.6), (x - 2.0, y + 1.8)], .4, m + ':hi')
    D.poly(ellipse_pts(x, y + .9, 1.1, .7, 10), oeil + ':base')
    D.rect(x - .25, y + .6, x + .25, y + 1.2, oeil + ':out')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la crinière noire en pétard, du dessous du tricorne jusqu'aux reins
    D.calque('Cheveux', 'Cheveux')
    D.poly([(22.4, 7.6), (16.0, 9.0), (11.8, 9.4), (14.2, 11.6), (8.0, 14.0), (12.2, 15.6), (6.4, 20.0),
            (11.4, 21.0), (6.8, 26.6), (11.6, 26.4), (8.8, 32.2), (13.4, 30.0), (13.2, 35.6), (16.6, 30.6),
            (18.6, 34.0), (19.4, 27.0), (22.4, 21.0), (23.4, 13.0)], 'cheveux')
    for (a, b) in (((18.6, 11.0), (11.0, 17.6)), ((19.4, 14.6), (10.0, 24.6)), ((20.0, 19.0), (12.0, 29.4)),
                   ((20.6, 23.0), (15.6, 32.0))):
        D.trait([a, b], .45, 'cheveux:shade')
    D.trait([(18.4, 9.6), (12.6, 13.0)], .5, 'cheveux:hi')
    D.trait([(17.6, 15.6), (11.2, 20.6)], .5, 'cheveux:hi')

    # ---- la plume violette, plantée derrière le tricorne
    D.calque('Plume', 'Plume')
    ruban(D, [(22.4, 4.4), (18.2, 1.8), (13.0, 1.4), (8.8, 3.4), (6.2, 7.0)], (1.6, 3.4, 3.8, 3.0, 1.2), 'plume')
    for (x, y) in ((16.0, 1.0), (12.0, 1.2), (9.4, 2.6)):
        D.trait([(x, y + 1.2), (x - 1.4, y - .2)], .4, 'plume:deep')

    # ---- le bras lointain : la manche rouge, le revers d'or, le gant noir
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.4, 5.8), 'brasB')
    D.trait([(35.6, 26.2), (37.0, 29.8)], .5, 'brasB:hi')
    D.poly([(34.6, 33.8), (40.6, 33.6), (40.4, 37.4), (34.8, 37.8)], 'revB')              # le revers galonné
    D.trait([(35.0, 35.6), (40.2, 35.4)], .4, 'revB:deep')
    D.poly(ellipse_pts(37.8, 38.8, 2.4, 2.2), 'gant')
    # ---- le sabre laser, tenu pointe en bas devant lui
    D.calque('Sabre', 'Sabre')
    sabre_laser(D, SABRE_PTS['garde'], SABRE_PTS['lame'], 'garde', 'sabre')
    D.poly(ellipse_pts(38.0, 39.0, 1.8, 1.4), 'gant')                                          # les doigts serrés

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (6.6, 5.4), 'jambeB')
    botte_pirate(D, 30.4, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.0, 5.8), 'jambeA')
    botte_pirate(D, 20.0, 58.0, 'botteA')

    # ---- les basques du manteau : des plaques laquées rouges rivetées d'or
    D.calque('Basques', 'Basques')
    D.poly([(15.2, 40.2), (24.4, 40.4), (23.8, 49.6), (19.8, 49.8), (16.0, 52.6), (12.4, 54.6), (13.2, 46.0)],
           'basque')
    D.poly([(30.8, 40.2), (36.6, 40.0), (37.4, 46.6), (36.2, 49.6), (32.6, 48.6), (31.2, 45.0)], 'basque')
    for y in (43.2, 46.2):
        D.trait([(14.4, y), (24.0, y + .2)], .45, 'basque:deep')
        D.trait([(31.0, y + .2), (36.8, y)], .45, 'basque:deep')
        for x in (16.4, 19.6, 22.6, 33.0, 35.6):
            D.rect(x - .3, y - 1.4, x + .3, y - .9, 'or:hi')
    D.trait([(15.0, 41.0), (23.8, 41.2)], .5, 'basque:hi')
    D.trait([(12.8, 54.2), (16.0, 52.2), (19.8, 49.6), (23.6, 49.2)], .55, 'or:base')
    D.trait([(13.4, 49.4), (19.0, 46.8)], .45, 'basque:deep')      # le galon du bas
    D.trait([(32.6, 48.4), (36.2, 49.2)], .55, 'or:base')

    # ---- le corps : le manteau rouge ouvert sur le plastron noir
    D.calque('Corps', 'Corps')
    D.poly([(13.4, 23.2), (19.0, 21.0), (32.0, 20.8), (37.2, 22.8), (37.0, 30.0), (36.2, 41.0), (15.2, 41.2),
            (14.4, 32.0)], 'manteau')
    D.poly([(21.6, 21.4), (31.6, 21.2), (32.8, 30.0), (31.8, 40.8), (22.0, 41.0), (21.0, 30.0)], 'plastron')
    D.poly([(22.0, 22.4), (27.4, 21.8), (27.6, 26.4), (22.6, 27.4)], 'plastron:hi')
    D.trait([(21.2, 21.6), (20.8, 30.0), (21.8, 40.8)], .6, 'or:base')                    # les revers galonnés
    D.trait([(31.8, 21.4), (32.8, 30.0), (31.8, 40.6)], .6, 'or:shade')
    for y in (25.4, 29.6, 33.8):                                                           # les boutons d'or
        D.poly(ellipse_pts(19.2, y, .75, .75, 10), 'or:base')
        D.rect(18.9, y - .5, 19.3, y - .2, 'or:hi')
    D.poly([(14.6, 25.0), (17.6, 23.0), (18.4, 33.0), (16.0, 38.0)], 'manteau:hi')
    D.poly([(34.4, 24.0), (37.0, 23.4), (36.2, 40.6), (33.8, 40.8)], 'manteau:shade')
    boitier(D, 24.2, 30.4)
    # la ceinture large, la boucle d'or
    D.poly([(15.0, 38.6), (36.4, 38.2), (36.6, 41.6), (15.0, 42.0)], 'ceinture')
    D.trait([(15.2, 39.0), (36.2, 38.6)], .4, 'ceinture:hi')
    D.rect(25.0, 38.4, 29.2, 41.8, 'or:base')
    D.rect(25.8, 39.2, 28.4, 41.0, 'ceinture:deep')
    D.rect(25.0, 38.4, 29.2, 38.9, 'or:hi')

    # ---- la tête : visage brun-olive, barbe noire, tricorne
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.rect(24.6, 18.6, 30.2, 22.4, 'visage:shade')                                          # le cou
    D.poly(ellipse_pts(cx, cy, 6.6, 7.2), 'visage')
    D.poly(ellipse_pts(cx + 1.0, cy + 3.6, 5.8, 4.4), 'visage')                             # la mâchoire
    D.poly(ellipse_pts(cx - 5.8, cy + 1.0, 1.4, 2.2), 'visage:shade')                       # l'oreille
    D.rect(cx - 6.0, cy + .4, cx - 5.4, cy + 1.8, 'visage:deep')
    D.poly([(cx + 4.0, cy - .6), (cx + 7.4, cy + 2.6), (cx + 7.0, cy + 3.8), (cx + 4.6, cy + 3.6)], 'visage')   # le nez busqué
    D.trait([(cx + 5.2, cy + .8), (cx + 7.0, cy + 2.8)], .5, 'visage:hi')
    D.poly(ellipse_pts(cx - 2.4, cy - 2.0, 2.0, 1.4), 'visage:hi')                          # la pommette
    # la grosse barbe noire, des tempes jusque sur la poitrine, et la moustache
    D.poly([(cx - 5.6, cy + 2.4), (cx - 4.8, cy + 6.2), (cx - 5.8, cy + 10.2), (cx - 3.4, cy + 14.2),
            (cx + .4, cy + 15.2), (cx + 4.0, cy + 13.6), (cx + 6.4, cy + 9.4), (cx + 7.0, cy + 4.6),
            (cx + 5.0, cy + 5.4), (cx + 3.4, cy + 4.2), (cx + .6, cy + 4.4), (cx - 2.2, cy + 4.0), (cx - 4.0, cy + 2.4)],
           'barbe')
    for k in range(4):
        D.trait([(cx - 3.0 + 2.2 * k, cy + 7.6), (cx - 3.4 + 2.4 * k, cy + 13.2)], .4, 'barbe:shade')
    D.trait([(cx - 4.4, cy + 6.0), (cx - 4.8, cy + 10.6)], .5, 'barbe:hi')
    D.poly([(cx - 1.4, cy + 4.6), (cx + 2.2, cy + 3.8), (cx + 6.2, cy + 4.6), (cx + 7.6, cy + 6.6),
            (cx + 5.4, cy + 5.8), (cx + 2.0, cy + 5.8), (cx - .4, cy + 6.2)], 'barbe:deep')      # la moustache
    # la bouche dans la barbe : le sourire troué (en pixels du 96x120)
    bx, by = round((cx + 0.2) * 2), round((cy + 6.4) * 2)
    cles = {'k': 'gueule', 'd': 'dent', 'D': 'dent:shade', 'g': 'gueule:hi', 'y': 'oeil', 'p': 'oeil:deep',
            'w': 'dent:hi', 'r': 'roux', 'R': 'roux:shade', 's': 'visage:shade', 'S': 'visage:deep'}
    if P['visage'] == 'crie':
        D.motif(96, bx - 1, by - 1, ["  kkkkkkkk",
                                     " kddkdkddDk",
                                     " kgggggggk",
                                     " kgggggggk",
                                     " kkddkdDkk",
                                     "   kkkkkk"], cles)
    else:
        D.motif(96, bx, by, ["k        k",
                             " kddkdkddk",
                             "  kkkkkkk"], cles)
    # les yeux d'or, les sourcils roux froncés
    ex, ey = round((cx + .4) * 2), round((cy - 1.4) * 2)
    D.motif(96, ex - 3, ey - 3, ["rrRR        RRr",
                                 " rrrRRR  RRRrr",
                                 "     RRRRR"], cles)
    D.motif(96, ex - 2, ey, ["SwwyppS  wypS",
                             "SwwyppS  wypS",
                             " SSSSS    SS"], cles)
    # le TRICORNE noir galonné d'or
    D.poly([(18.6, 8.6), (19.8, 3.8), (24.0, 1.8), (30.6, 2.0), (34.6, 4.0), (36.0, 8.4)], 'chapeau')
    D.poly([(14.0, 7.2), (16.8, 8.0), (22.0, 8.6), (28.0, 8.8), (34.0, 8.0), (38.6, 5.0), (40.0, 6.2),
            (37.6, 10.0), (31.0, 11.0), (24.0, 11.0), (17.0, 10.0)], 'chapeau')
    D.trait([(14.2, 7.4), (17.0, 8.2), (22.0, 8.8), (28.0, 9.0), (34.0, 8.2), (38.8, 5.2)], .55, 'or:base')
    D.trait([(20.4, 4.0), (24.0, 2.2), (30.0, 2.4)], .6, 'chapeau:hi')
    D.trait([(18.0, 10.2), (24.0, 11.0), (31.0, 11.0), (37.4, 10.0)], .5, 'chapeau:deep')
    tri_or(D, 29.2, 4.6)

    # ---- le bras proche : la manche rouge, l'épaulette d'or, le gant noir
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.6, 6.0), 'brasA')
    D.trait([(14.2, 27.0), (12.8, 30.4)], .5, 'brasA:hi')
    D.poly([(10.0, 33.8), (16.2, 33.6), (16.2, 37.4), (10.2, 37.6)], 'revA')                 # le revers galonné
    D.trait([(10.4, 35.6), (15.8, 35.4)], .4, 'revA:deep')
    D.poly([(11.2, 22.6), (17.6, 21.0), (19.4, 23.0), (17.8, 25.0), (12.2, 25.6)], 'revA')    # l'épaulette
    for x in (12.4, 14.0, 15.6, 17.2):                                                          # ses franges
        D.trait([(x, 25.0), (x - .2, 27.0)], .5, 'revA:shade')
    crochet(D, CROCHET, 'crochet', 'revA')
    return D


PARTIES = ['Cheveux', 'Plume', 'Bras lointain', 'Sabre', 'Jambe lointaine', 'Jambe proche', 'Basques', 'Corps',
           'Tête', 'Bras proche']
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
CLE = 'dark_ganondara:96x120:normale'
NOM_JS = 'DARK_GANONDARA_HD'
SORTIE = 'dark_ganondara-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'crie': 'crie'})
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
    ('cheveux',       'tete',         U((22.0, 10.0)), 'Cheveux',        TOUT),
    ('plume',         'tete',         U((22.4, 4.4)), 'Plume',           TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre',         'bras_l_avant', MA_L,          'Sabre',           TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('basques',       'torse',        U((25.0, 40.6)), 'Basques',         TOUT),
    ('torse',         'bassin',       U((25.6, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.4, 21.6)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 41.0)))
# sa traînée : le rouge du sabre
FANTOME = {'couleur': '#ff4050', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
# l'angle à l'écran de la lame au repos (pour la pointer où l'on veut)
LAME0 = C.angle(*SABRE_PTS['lame'])


def lame(avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise` (à
    l'écran) quand l'avant-bras lointain pointe vers `avant_ecran`, corps droit."""
    return vise - LAME0 - (avant_ecran - RL[1])


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Basques', 'basques'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Cheveux', 'cheveux'), ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'basques', 'cheveux') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'basques', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom == 'sabre' and devant.startswith(('cuisse', 'tibia', 'torse', 'basques')): return False
    return True


def vivant(nom, t):
    """La crinière et la plume qui traînent, les basques qui battent."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cheveux': 3 * s, 'plume': 5 * math.sin(2 * math.pi * t + 1)}
    if nom.startswith('course'): return {'cheveux': 14 + 5 * math.sin(4 * math.pi * t), 'plume': 14, 'basques': 4 * s}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'cheveux': 22, 'plume': 20, 'basques': -6}
    if nom == 'etourdi': return {'cheveux': 8 * s, 'plume': 12 * s}
    return {'cheveux': 6, 'plume': 6}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def barbe(i):
    """L'image i (sur 8) de l'attente : le crochet monté devant lui LISSE LA
    BARBE de haut en bas, le torse gonfle à chaque grande respiration
    (sifflante, comme sous un masque), le sabre pend et balance."""
    t = i / 8
    s, c = math.sin(2 * math.pi * t), math.cos(2 * math.pi * t)
    return P({'torse': -2 + 1.5 * c, 'tete': -5 - 3 * c, 'sabre': 5 * s,
              'cuisse_p': -2, 'tibia_p': 3, 'cuisse_l': 3, 'tibia_l': 1},
             bras('p', 66 + 6 * c, -34 + 14 * c), bras('l', RL[0] + 3 * s, RL[1] + 4 * s),
             y=-.4 + .4 * c, sx=1 + .015 * (1 - c), sy=1 - .015 * (1 - c), decal={'tete': (0, .4 * (1 + c))})


ATTENTE = [(i / 8, barbe(i)) for i in range(8)]

# Le lancer : le crochet armé loin derrière, puis la fauche qui décroche le disque.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 14, 'sabre': 10},
          bras('p', -150, -175, -10), bras('l', 60, 40, -10), rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 6, 'cuisse_p': -26, 'tibia_p': 14, 'cuisse_l': 22, 'tibia_l': 10,
            'sabre': lame(150, 150)}, bras('p', 64, 40, 14), bras('l', 140, 150, 14), rot=6, x=3)),
    (.65, P({'torse': 10, 'tete': 4, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 20, 'tibia_l': 8,
             'sabre': lame(146, 140)}, bras('p', 76, 56, 12), bras('l', 136, 146, 12), rot=5, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : EN GARDE d'escrimeur, le sabre levé haut, le crochet pointé devant.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -4, 'cuisse_p': -16, 'tibia_p': 24, 'cuisse_l': 18, 'tibia_l': 14,
           'sabre': lame(-80, -60)}, bras('l', -40, -80, -4), bras('p', 16, -6, -4), rot=-2, y=3, sx=1.03, sy=.96)),
]

# Le dash : la BOTTE de pirate, une grande fente, le sabre pointé droit devant.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': -4, 'tibia_l': 16, 'sabre': lame(40, 20)},
          bras('l', 50, 40, 4), bras('p', 130, 110, 4), y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 8, 'tete': -6, 'cuisse_p': 40, 'tibia_p': 6, 'cuisse_l': -50, 'tibia_l': 48,
             'sabre': lame(0, 2)}, bras('l', 2, 0, 10), bras('p', 170, 160, 10), rot=6, x=5, y=4)),
    (.6, P({'torse': 6, 'tete': -6, 'cuisse_p': 36, 'tibia_p': 6, 'cuisse_l': -46, 'tibia_l': 44,
            'sabre': lame(2, 4)}, bras('l', 4, 2, 8), bras('p', 166, 156, 8), rot=5, x=6, y=3)),
    (1, P({'torse': 3}, *REPOS, rot=3, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('p', 30, -30), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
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
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'crie'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'crie')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    """Le disque pend au CROCHET : il le décroche en fauchant."""
    return 'bras_p_avant', U((16.0, 45.4)), 0


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
