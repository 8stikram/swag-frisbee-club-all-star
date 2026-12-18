# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE HD — PROPOSITION C « le Gros Barbe-Ténèbres » (18/12/2026).
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js. Dessin ET fiche
# d'animation complètes (lu par hd_anim.py), son squelette à lui.
# Création originale en parodie (aucun logo). Ici le PIRATE DES TÉNÈBRES
# passe devant ; silhouette en TONNEAU, large et trapue, un grand rond dans
# le dos :
#   - l'énorme ventre poilu sous la chemise ouverte, la ceinture-écharpe
#     rouge, l'immense BARBE noire bouclée, le rire aux DENTS MANQUANTES, les
#     volutes de TÉNÈBRES violettes qui lui collent aux bottes ;
#   - le petit TRICORNE de capitaine posé de travers, sa plume, la longue
#     redingote VIOLETTE à boutons d'or (le capitaine au crochet, aux couleurs
#     d'Umbra), le CROCHET ;
#   - la crinière ROUSSE en flammes et les yeux d'or (le roi du désert) ;
#   - le grand ÉVENTAIL DE GUERRE rond sanglé dans le dos (le ninja
#     légendaire) ;
#   - le SABRE LASER rouge et le boîtier de voyants en boucle de ceinture
#     (le seigneur noir).
# Palette chaude : violet, crème, brun, roux, avec le rouge du sabre.
# Deux visages : « normale » (le sourire troué) et « rit » (la tête renversée,
# la bouche grande ouverte : ZÉHAHAHA).
# Ses gestes (à lui) :
#   - à l'attente il RIT À GORGE DÉPLOYÉE, le ventre qui rebondit, et se
#     gratte la panse du crochet ;
#   - le lancer : PAR EN DESSOUS, comme une boule de bowling, le ventre jeté
#     en avant ;
#   - la charge : il ouvre grand les bras et AVALE les ténèbres, accroupi ;
#   - le dash : il fonce VENTRE EN AVANT, le dos cambré, les bras derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_anim_dark_ganondara import crochet, sabre_laser, boitier, ruban, ACIER, SABRE, OR, VIOLET, CRIN, NOIR
from hd_anim_dark_ganondara_b import ROUX

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
CREME = ('#fffaf0', '#ece2c8', '#cbbd9c', '#9a8a6a', '#3a3020')
BRUN = ('#e0a070', '#b0703e', '#8c5430', '#643820', '#28140a')
OMBRE = ('#8a6aa8', '#3e2a56', '#2e1e42', '#20142e', '#0a0612')     # les ténèbres
ECHARPE = ('#ff6a70', SABRE[3], SABRE[4], '#6a0410', CRIN[4])

MAT = {
    'eventail': ton(*CREME, seuils=(.28, .58, .86), groupe='eventail'),
    'cerclage': ton(*NOIR, separe=False),
    'criniere': ton(*ROUX, seuils=(.26, .58, .86), groupe='criniere'),
    'basqueB': ton(*VIOLET, seuils=(.3, .6, .86), groupe='basqueB'),
    'brasB': ton(*VIOLET, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*BRUN, seuils=(.3, .62, .88), groupe='mainB'),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'sabre': ton(*SABRE, separe=False),
    'ombre': ton(*OMBRE, seuils=(.3, .6, .86), groupe='ombre'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'manteau': ton(*VIOLET, seuils=(.24, .56, .84), groupe='manteau'),
    'chemise': ton(*CREME, seuils=(.26, .58, .86), groupe='chemise'),
    'ventre': ton(*BRUN, seuils=(.24, .58, .86), groupe='ventre'),
    'echarpe': ton(*ECHARPE, seuils=(.26, .58, .86), groupe='echarpe'),
    'or': ton(*OR, separe=False),
    'boitier': ton(ACIER[1], ACIER[3], ACIER[3], ACIER[4], ACIER[4], separe=False),
    'voyant': ton(SABRE[2], '#40e070', '#4aa0ff', SABRE[3], OR[1], separe=False),
    'visage': ton(*BRUN, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'oeil': ton('#fff6b0', '#ffd040', '#d09a10', '#0a0808', '#0a0808', separe=False),
    'dent': ton('#ffffff', CREME[1], CREME[2], CREME[3], CREME[4], separe=False),
    'gueule': ton('#6a2020', '#3a0c10', '#240608', '#140204', '#060000', separe=False),
    'langue': ton('#ff9aa0', '#e05a6a', '#b83a4a', '#7a2030', '#2a0610', separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'plume': ton(*VIOLET, seuils=(.26, .58, .86), groupe='plume'),
    'brasA': ton(*VIOLET, seuils=(.28, .6, .86), groupe='brasA'),
    'revA': ton(*OR, seuils=(.3, .6, .86), groupe='revA'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
}

POSES = {'normale': dict(visage='normale'), 'rit': dict(visage='rit')}

BRAS = {'B': [(36.6, 28.2), (40.0, 34.6), (39.4, 40.4)],
        'A': [(14.4, 28.4), (11.2, 35.2), (12.6, 40.8)]}
JAMBE = {'B': [(29.6, 46.4), (30.4, 51.6), (30.8, 55.8)],
         'A': [(21.4, 46.6), (20.8, 51.8), (20.4, 56.0)]}
TETE = (28.4, 16.4)
CROCHET = [(12.6, 42.2), (12.6, 45.0), (13.0, 47.0), (15.0, 48.4), (17.2, 47.4), (17.8, 45.2), (16.8, 43.6)]
SABRE_PTS = {'garde': [(38.8, 38.4), (40.6, 43.4)], 'lame': [(40.8, 44.0), (43.6, 57.0)]}


def botte_courte(D, x, y, m):
    """La grosse botte courte à bout rond, le revers roulé."""
    D.poly(ellipse_pts(x + 2.0, y - .4, 5.0, 2.6), m)
    D.poly([(x - 3.0, y - 5.4), (x + 3.0, y - 5.6), (x + 3.0, y - .6), (x - 3.0, y - .4)], m)
    D.rect(x - 3.6, y - 6.4, x + 3.6, y - 4.8, m + ':shade')
    D.trait([(x - 3.4, y - 6.2), (x + 3.4, y - 6.4)], .4, m + ':hi')
    D.rect(x - 3.0, y + 1.4, x + 7.0, y + 2.2, m + ':deep')
    D.poly(ellipse_pts(x + 4.0, y - 1.6, 1.4, .8, 10), m + ':hi')


def volute(D, x, y, r, m):
    """Une volute de ténèbres : une boule fumeuse, son reflet violet."""
    D.poly(ellipse_pts(x, y, r, r * .8, 16), m)
    D.poly(ellipse_pts(x - r * .3, y - r * .3, r * .35, r * .25, 10), m + ':hi')


def fumee(D, pts, w, m):
    """Une fumée de ténèbres qui monte en ondulant et s'effile."""
    n = len(pts)
    ruban(D, pts, [w * (1 - .8 * k / (n - 1)) for k in range(n)], m)


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- le grand éventail de guerre rond, sanglé dans le dos
    D.calque('Éventail', 'Éventail')
    D.trait([(16.0, 24.0), (21.6, 40.0)], 1.4, 'cerclage')                                     # le manche
    D.poly(ellipse_pts(13.6, 18.2, 9.4, 9.0), 'cerclage')
    D.poly(ellipse_pts(13.6, 18.2, 8.2, 7.8), 'eventail')
    for a in range(0, 360, 45):                                                                 # les nervures
        r = math.radians(a)
        D.trait([(13.6, 18.2), (13.6 + 7.6 * math.cos(r), 18.2 + 7.2 * math.sin(r))], .45, 'eventail:shade')
    D.poly(ellipse_pts(13.6, 18.2, 4.0, 3.8), 'plume:base')                                   # le disque violet
    D.poly(ellipse_pts(13.6, 18.2, 1.6, 1.5), 'or:base')
    D.trait([(7.6, 13.4), (11.4, 10.8)], .6, 'eventail:hi')

    # ---- la crinière rousse en flammes, derrière la tête
    D.calque('Crinière', 'Crinière')
    D.poly([(26.0, 9.0), (20.0, 7.8), (22.0, 10.4), (16.6, 11.2), (20.4, 13.2), (15.4, 16.4), (20.6, 17.0),
            (17.2, 21.6), (22.4, 20.4), (21.6, 25.0), (25.0, 21.0), (24.4, 13.0)], 'criniere')
    D.trait([(23.8, 10.4), (19.0, 12.6)], .5, 'criniere:hi')
    D.trait([(23.0, 14.6), (18.4, 17.6)], .45, 'criniere:shade')

    # ---- le bras lointain : la manche violette, la grosse main, le sabre
    D.calque('Bras lointain', 'Bras lointain')
    D.poly([(33.0, 40.0), (40.6, 39.0), (41.6, 48.0), (38.4, 53.4), (34.0, 50.0)], 'basqueB')   # la basque lointaine
    D.trait([(39.4, 41.0), (40.0, 50.6)], .45, 'basqueB:shade')
    membre(D, BRAS['B'], (7.4, 6.6), 'brasB')
    D.trait([(37.6, 30.2), (39.4, 33.6)], .5, 'brasB:hi')
    D.poly([(36.4, 36.2), (42.8, 35.6), (42.6, 39.0), (36.6, 39.6)], 'or:shade')               # le revers d'or
    D.poly(ellipse_pts(39.6, 40.8, 2.6, 2.4), 'mainB')
    D.calque('Sabre', 'Sabre')
    sabre_laser(D, SABRE_PTS['garde'], SABRE_PTS['lame'], 'garde', 'sabre')
    D.poly(ellipse_pts(39.8, 41.0, 2.0, 1.6), 'mainB')                                          # les doigts serrés

    # ---- les ténèbres qui lui collent aux bottes
    D.calque('Ténèbres', 'Ténèbres')
    D.poly([(5.0, 59.6), (9.0, 57.4), (14.0, 58.0), (20.0, 57.2), (30.0, 57.0), (37.0, 57.6), (42.4, 58.8),
            (43.0, 59.8), (4.4, 59.8)], 'ombre')                                                 # la nappe au sol
    fumee(D, [(8.6, 58.6), (7.0, 55.6), (8.8, 52.6), (7.2, 49.4), (8.4, 47.0)], 2.8, 'ombre')
    fumee(D, [(13.6, 58.4), (14.8, 56.2), (13.4, 54.4), (14.2, 52.6)], 2.0, 'ombre')
    fumee(D, [(39.6, 58.6), (41.4, 55.6), (39.8, 52.6), (41.6, 49.6)], 2.4, 'ombre')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (7.0, 6.0), 'jambeB')
    botte_courte(D, 30.8, 57.6, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.4, 6.4), 'jambeA')
    botte_courte(D, 20.4, 57.8, 'botteA')

    # ---- le corps en tonneau : la redingote violette, la chemise ouverte, le ventre
    D.calque('Corps', 'Corps')
    D.poly([(12.4, 44.0), (19.0, 44.6), (18.0, 53.6), (14.0, 55.8), (10.4, 54.6), (11.0, 48.0)], 'manteau')  # la basque
    D.trait([(12.6, 46.0), (11.6, 53.6)], .45, 'manteau:hi')
    D.poly(ellipse_pts(25.6, 36.4, 12.8, 11.2), 'manteau')
    D.poly([(18.4, 27.0), (31.4, 26.6), (35.6, 34.0), (35.0, 44.8), (17.0, 45.4), (15.4, 34.0)], 'chemise')
    D.poly(ellipse_pts(26.6, 39.4, 7.6, 7.0), 'ventre')                                          # la panse
    D.poly(ellipse_pts(24.0, 36.6, 2.8, 2.0), 'ventre:hi')
    for (x, y) in ((24.0, 40.6), (27.4, 41.6), (25.6, 43.6), (29.6, 39.0), (22.6, 43.0), (28.6, 44.4)):  # les poils
        D.trait([(x, y), (x + .7, y - .9)], .4, 'ventre:deep')
    D.poly(ellipse_pts(27.4, 41.2, .6, .7, 8), 'ventre:deep')                                    # le nombril
    D.trait([(18.6, 27.4), (19.2, 34.4), (18.8, 44.6)], .7, 'chemise:shade')                    # les pans de chemise
    D.trait([(31.0, 27.0), (34.4, 33.6), (34.6, 44.2)], .7, 'chemise:deep')
    D.poly([(13.4, 33.0), (15.8, 30.0), (16.6, 40.0), (14.4, 42.4)], 'manteau:hi')
    D.poly([(35.4, 30.6), (38.2, 32.6), (38.0, 42.0), (35.6, 45.0)], 'manteau:shade')
    for y in (31.0, 35.0, 39.0):                                                                  # les boutons d'or
        D.poly(ellipse_pts(16.8, y, .8, .8, 10), 'or:base')
    # la ceinture-écharpe rouge et sa boucle-boîtier
    D.poly([(14.4, 44.2), (37.0, 43.4), (37.2, 47.4), (14.0, 48.2)], 'echarpe')
    D.trait([(14.6, 45.6), (36.8, 44.8)], .4, 'echarpe:shade')
    D.trait([(14.6, 44.4), (36.8, 43.6)], .4, 'echarpe:hi')
    D.poly([(33.0, 46.6), (35.8, 46.0), (37.4, 52.6), (35.4, 51.6), (33.6, 52.8)], 'echarpe')    # le pan noué
    boitier(D, 23.4, 44.2)

    # ---- la tête : ronde et brune, la grosse barbe bouclée, le petit tricorne
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    rit = P['visage'] == 'rit'
    D.poly(ellipse_pts(cx, cy, 6.8, 6.6), 'visage')
    D.poly(ellipse_pts(cx + .8, cy + 3.0, 6.2, 4.6), 'visage')                                   # les bajoues
    D.poly(ellipse_pts(cx - 5.8, cy + .8, 1.4, 2.0), 'visage:shade')                             # l'oreille
    D.poly(ellipse_pts(cx - 5.6, cy + 2.6, .6, .6, 8), 'or:base')                                 # l'anneau d'or
    D.poly(ellipse_pts(cx - 2.4, cy - 1.8, 2.2, 1.4), 'visage:hi')
    # la grosse barbe bouclée, en boules
    for (dx, dy, r) in ((-4.6, 5.2, 2.6), (-2.6, 8.8, 3.0), (1.2, 10.4, 3.2), (4.8, 8.6, 2.8), (6.4, 5.0, 2.2),
                        (-.6, 13.2, 2.4), (3.4, 12.8, 2.2), (-4.0, 11.6, 2.0)):
        D.poly(ellipse_pts(cx + dx, cy + dy, r, r * .9, 16), 'barbe')
    for (dx, dy) in ((-2.6, 8.0), (1.2, 9.6), (4.8, 7.8), (-.6, 12.6), (3.4, 12.2)):
        D.trait([(cx + dx - 1.0, cy + dy - .6), (cx + dx + .4, cy + dy - 1.0)], .45, 'barbe:hi')
    D.poly([(cx - 1.0, cy + 2.4), (cx + 2.6, cy + 1.8), (cx + 6.6, cy + 2.6), (cx + 7.4, cy + 4.6),
            (cx + 5.0, cy + 3.8), (cx + 1.6, cy + 3.8), (cx - 1.4, cy + 4.6)], 'barbe:deep')     # la moustache
    D.poly(ellipse_pts(cx + 5.4, cy + .6, 2.2, 1.8), 'visage')                                   # le gros nez rond
    D.poly(ellipse_pts(cx + 5.0, cy, .9, .6, 8), 'visage:hi')
    cles = {'k': 'gueule', 'd': 'dent', 'D': 'dent:shade', 'l': 'langue', 'L': 'langue:hi', 'y': 'oeil',
            'p': 'oeil:deep', 'w': 'dent:hi', 'r': 'criniere:base', 'R': 'criniere:shade', 's': 'visage:shade',
            'S': 'visage:deep'}
    bx, by = round((cx + .6) * 2), round((cy + 4.6) * 2)
    if rit:
        D.motif(96, bx - 1, by, [" kkkkkkkkkk",
                                 "kdkddkdkkddk",
                                 "kkkkkkkkkkkk",
                                 "kkklllLLlkkk",
                                 " kkllllllkk",
                                 "  kdkkdkdk",
                                 "   kkkkkk"], cles)
    else:
        D.motif(96, bx, by, ["k          k",
                             " kdkddkddkdk",
                             "  kkkkkkkkk"], cles)
    ex, ey = round((cx + .8) * 2), round((cy - 2.0) * 2)
    if rit:                                                         # les yeux plissés de rire
        D.motif(96, ex - 3, ey - 3, ["rRRR       RRr", "    RR   RR"], cles)
        D.motif(96, ex - 2, ey, ["SppppS  pppS", " S  S    S"], cles)
    else:
        D.motif(96, ex - 3, ey - 3, ["RRRrr     rrRR", "  RRRr   rRRR"], cles)
        D.motif(96, ex - 2, ey, ["SwyypS  wypS", " SSSS    SS"], cles)
    # le petit tricorne posé de travers, sa plume
    D.poly([(20.4, 9.2), (21.6, 6.0), (24.8, 4.4), (29.6, 4.4), (32.4, 6.2), (33.0, 8.6)], 'chapeau')
    D.poly([(17.4, 7.8), (20.4, 8.6), (26.0, 9.2), (32.0, 8.8), (36.4, 6.6), (37.2, 8.0), (35.0, 11.0),
            (28.0, 11.6), (21.0, 11.0)], 'chapeau')
    D.trait([(17.6, 8.0), (20.4, 8.8), (26.0, 9.4), (32.0, 9.0), (36.6, 6.8)], .5, 'or:base')
    D.trait([(22.4, 6.2), (25.4, 4.8), (29.4, 4.8)], .55, 'chapeau:hi')
    ruban(D, [(23.0, 6.0), (19.6, 3.6), (15.6, 3.4), (12.8, 5.4)], (1.4, 2.6, 2.4, 1.0), 'plume')
    D.poly([(28.4, 5.6), (30.6, 8.6), (26.2, 8.6)], 'or:base')                                   # le triangle d'or
    D.poly(ellipse_pts(28.4, 7.6, .8, .5, 8), 'plume:base')

    # ---- le bras proche : la grosse manche violette, le revers d'or, le crochet
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (7.6, 6.8), 'brasA')
    D.trait([(13.4, 30.6), (11.2, 34.4)], .55, 'brasA:hi')
    D.poly([(8.4, 37.2), (15.6, 36.8), (15.8, 41.0), (8.8, 41.6)], 'revA')
    D.trait([(8.8, 39.2), (15.4, 38.8)], .4, 'revA:deep')
    crochet(D, CROCHET, 'crochet', 'revA')
    # des ténèbres qui fument au crochet
    volute(D, 11.2, 49.6, 1.3, 'ombre')
    volute(D, 18.8, 49.2, 1.0, 'ombre')
    return D


PARTIES = ['Éventail', 'Crinière', 'Bras lointain', 'Sabre', 'Ténèbres', 'Jambe lointaine', 'Jambe proche', 'Corps',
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
CLE = 'dark_ganondara_c:96x120:normale'
NOM_JS = 'DARK_GANONDARA_C_HD'
SORTIE = 'dark_ganondara_c-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rit': 'rit'})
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
GENOU = 103
TOUT = lambda x, y: True
# la basque lointaine, peinte avec le bras lointain, suit le torse
BASQUE_L = lambda x, y: y >= 87 or (y >= 78 and x < 72)

PIECES = [
    ('eventail',      'torse',        U((18.0, 30.0)), 'Eventail',       TOUT),
    ('criniere',      'tete',         U((24.0, 12.0)), 'Criniere',       TOUT),
    ('basque_l',      'torse',        U((37.0, 40.0)), 'Bras lointain',  lambda x, y: BASQUE_L(x, y)),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not BASQUE_L(x, y) and not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   lambda x, y: not BASQUE_L(x, y) and avant_l(x, y)),
    ('sabre',         'bras_l_avant', MA_L,          'Sabre',           TOUT),
    ('tenebres',      'bassin',       U((25.0, 58.0)), 'Tenebres',       TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 46.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((28.0, 24.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 46.0)))
# sa traînée : les ténèbres violettes
FANTOME = {'couleur': '#3e2a56', 'force': .75, 'opacite': .4}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS, dos={'l': ()})
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = C.angle(*SABRE_PTS['lame'])


def lame(avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise` (à
    l'écran) quand l'avant-bras lointain pointe vers `avant_ecran`, corps droit."""
    return vise - LAME0 - (avant_ecran - RL[1])


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe proche', 'tibia_p'),
                       ('Éventail', 'eventail'), ('Ténèbres', 'tenebres'), ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'eventail', 'criniere', 'tenebres') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    if nom in ('sabre', 'basque_l', 'tenebres') and devant.startswith(('cuisse', 'tibia', 'torse')): return False
    return True


def vivant(nom, t):
    """L'éventail qui ballotte dans le dos, la crinière qui flambe, les
    ténèbres qui ondulent, la basque qui bat."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'):
        return {'eventail': 3 * math.sin(6 * math.pi * t), 'criniere': 4 * math.sin(6 * math.pi * t),
                'tenebres': 2 * s, 'basque_l': 2 * s}
    if nom.startswith('course'): return {'eventail': 6 + 4 * math.sin(4 * math.pi * t), 'criniere': 14,
                                         'tenebres': 6, 'basque_l': 10}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'eventail': 8, 'criniere': 22, 'tenebres': 10,
                                                            'basque_l': 18}
    if nom == 'etourdi': return {'eventail': 6 * s, 'criniere': 10 * s}
    return {'eventail': 2, 'criniere': 6}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def rire(i):
    """L'image i (sur 8) de l'attente : le gros rire, trois secousses par
    boucle — la tête renversée, le ventre qui rebondit (écrasé puis étiré),
    le crochet qui gratte la panse d'un côté à l'autre."""
    t = i / 8
    sec = abs(math.sin(3 * math.pi * t))                  # trois secousses
    g = math.sin(2 * math.pi * t)
    return P({'torse': -6 - 3 * sec, 'tete': -10 - 6 * sec, 'cuisse_p': -2 - 4 * sec, 'tibia_p': 4 + 6 * sec,
              'cuisse_l': 2 + 2 * sec, 'tibia_l': 2 + 4 * sec, 'sabre': -4 * g},
             bras('p', 70 + 6 * g, 14 + 14 * g), bras('l', RL[0] - 8 * sec, RL[1] - 10 * sec),
             y=.6 * sec, sx=1 + .035 * sec, sy=1 - .03 * sec, decal={'tete': (-.4 * sec, .6 * sec)})


ATTENTE = [(i / 8, rire(i)) for i in range(8)]

# Le lancer : par en dessous, comme une boule de bowling, le ventre jeté en avant.
LANCER = [
    (0, P({'torse': -14, 'tete': -6, 'cuisse_p': -18, 'tibia_p': 22, 'cuisse_l': 14, 'tibia_l': 10,
           'sabre': lame(60, 60)}, bras('p', 150, 160, -14), bras('l', 40, 10, -14), rot=-3, x=-2, y=2,
          sx=1.03, sy=.96)),
    (.3, P({'torse': 16, 'tete': 8, 'cuisse_p': -30, 'tibia_p': 16, 'cuisse_l': 26, 'tibia_l': 12,
            'sabre': lame(130, 140)}, bras('p', 56, 10, 18), bras('l', 120, 130, 18), rot=6, x=4)),
    (.65, P({'torse': 12, 'tete': 6, 'cuisse_p': -26, 'tibia_p': 14, 'cuisse_l': 22, 'tibia_l': 10,
             'sabre': lame(126, 136)}, bras('p', 64, 20, 14), bras('l', 116, 126, 14), rot=5, x=4)),
    (1, P({}, *REPOS)),
]

# La charge : accroupi, les bras grands ouverts, il avale les ténèbres.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -12, 'cuisse_p': -24, 'tibia_p': 34, 'cuisse_l': 20, 'tibia_l': 26,
           'sabre': lame(-60, -40), 'tenebres': 0}, bras('p', -140, -110, -6), bras('l', -40, -60, -6),
          y=4, sx=1.07, sy=.92)),
]

# Le dash : ventre en avant, le dos cambré, les bras jetés derrière.
DASH = [
    (0, P({'torse': -4, 'cuisse_p': -12, 'tibia_p': 20, 'cuisse_l': -2, 'tibia_l': 14},
          bras('l', 110, 120, -4), bras('p', 120, 110, -4), y=2, sx=1.05, sy=.95)),
    (.25, P({'torse': -14, 'tete': 10, 'cuisse_p': -40, 'tibia_p': 46, 'cuisse_l': 30, 'tibia_l': 30,
             'sabre': lame(160, 175)}, bras('l', 150, 160, -6), bras('p', 160, 170, -6), rot=8, x=5, y=-1)),
    (.6, P({'torse': -12, 'tete': 8, 'cuisse_p': -34, 'tibia_p': 40, 'cuisse_l': 26, 'tibia_l': 26,
            'sabre': lame(156, 170)}, bras('l', 146, 156, -5), bras('p', 156, 166, -5), rot=7, x=6)),
    (1, P({'torse': -2}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('p', 40, -20), jambes=.7, vivant=vivant, dash=DASH, attente=ATTENTE,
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
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'rit')]
ANIMS['attente_tenir']['tete'] = [(0, 'rit')]
ANIMS['lancer']['tete'] = [(.2, 'rit'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'rit')]
ANIMS['dash']['tete'] = [(0, 'rit')]


def disque_dans(nom):
    """Le disque pend au CROCHET."""
    return 'bras_p_avant', U((15.0, 48.2)), 0


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
