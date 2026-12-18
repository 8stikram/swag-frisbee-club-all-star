# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE HD — PROPOSITION B « le Seigneur noir des mers » (18/12/2026).
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js. Dessin ET fiche
# d'animation complètes (lu par hd_anim.py), son squelette à lui.
# Création originale en parodie (aucun logo). Ici le SEIGNEUR NOIR et le
# NINJA LÉGENDAIRE passent devant ; silhouette en CLOCHE, toute en cape :
#   - le CASQUE noir laqué évasé sur la nuque, coiffé d'un bord de TRICORNE
#     galonné d'or (le capitaine), le masque à GRILLE triangulaire sur la
#     bouche (on l'entend respirer) ;
#   - la CRINIÈRE ROUSSE en pétard qui jaillit du casque (la couleur du roi du
#     désert, la forme du ninja légendaire), les yeux d'or, la peau gris-vert ;
#   - la BARBE noire qui déborde du masque jusque sur le plastron ;
#   - l'ARMURE de plaques laquées rouge sombre, les grandes épaulières
#     arrondies, la gemme violette au centre ; le baudrier de pirate en travers ;
#   - l'immense CAPE noire doublée de violet, déchirée en bas ;
#   - les gantelets noirs, le CROCHET à la main proche, le SABRE LASER rouge
#     tenu pointe en bas.
# Palette : noir laqué, rouge sombre de plaques, violet d'Umbra, or, roux.
# Deux visages : « normale » (le regard d'or plissé) et « rage » (les yeux
# rouges écarquillés, la grille qui rougeoie).
# Ses gestes (à lui) :
#   - à l'attente il RESPIRE, lent et énorme (le torse qui monte et descend),
#     le crochet tendu qui serre une gorge invisible ;
#   - le lancer : la POUSSÉE, le bras du crochet jeté droit devant, la cape
#     qui gonfle derrière ;
#   - la charge : le SALUT, le sabre dressé droit devant le masque ;
#   - le dash : il GLISSE sans faire un pas, la cape tirée en arrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_anim_dark_ganondara import crochet, sabre_laser, boitier, ACIER, SABRE, OR, VIOLET, CRIN

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
LAQUE = ('#7a86a8', '#262a3a', '#1a1d2a', '#10121c', '#04050a')     # le noir laqué du casque, des gantelets
CAPE = ('#5a5470', '#1e1a28', '#16121e', '#0e0b14', '#040306')
PLAQUE = ('#e0706a', '#8a1a26', '#6a121c', '#480a12', '#1c0306')    # rouge sombre des plaques
ROUX = ('#ffc080', '#f06a28', '#c84816', '#86300c', '#2e0e02')
GRIS = ('#c8d0b0', '#8a9478', '#6a745c', '#4a5240', '#1a2014')      # la peau gris-vert
CUIR = ('#a07858', '#5a3a26', '#462c1c', '#321e12', '#140a04')

MAT = {
    'cape': ton(*CAPE, seuils=(.26, .58, .86), groupe='cape'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='cape'),
    'criniere': ton(*ROUX, seuils=(.26, .58, .86), groupe='criniere'),
    'brasB': ton(*LAQUE, seuils=(.3, .6, .86), groupe='brasB'),
    'epauleB': ton(*PLAQUE, seuils=(.3, .6, .86), groupe='epauleB'),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'sabre': ton(*SABRE, separe=False),
    'jambeB': ton(*LAQUE, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*LAQUE, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*LAQUE, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*LAQUE, seuils=(.3, .62, .88), groupe='botteA'),
    'tassette': ton(*PLAQUE, seuils=(.24, .56, .84), groupe='tassette'),
    'armure': ton(*PLAQUE, seuils=(.24, .56, .84), groupe='armure'),
    'or': ton(*OR, separe=False),
    'gemme': ton(*VIOLET, separe=False),
    'baudrier': ton(*CUIR, seuils=(.3, .62, .9), groupe='baudrier'),
    'boitier': ton(ACIER[1], ACIER[3], ACIER[3], ACIER[4], ACIER[4], separe=False),
    'voyant': ton(SABRE[2], '#40e070', '#4aa0ff', SABRE[3], OR[1], separe=False),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'casque': ton(*LAQUE, seuils=(.2, .56, .84), groupe='casque'),
    'visage': ton(*GRIS, seuils=(.24, .6, .86), groupe='visage'),
    'masque': ton(*LAQUE, seuils=(.3, .6, .86), groupe='masque'),
    'grille': ton(*ACIER, separe=False),
    'oeil': ton('#fff6b0', '#ffd040', SABRE[2], '#0a0808', '#0a0808', separe=False),
    'brasA': ton(*LAQUE, seuils=(.28, .6, .86), groupe='brasA'),
    'epauleA': ton(*PLAQUE, seuils=(.26, .58, .86), groupe='epauleA'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(34.2, 24.2), (37.0, 31.2), (37.4, 37.4)],
        'A': [(15.4, 24.4), (13.2, 31.6), (14.0, 37.8)]}
JAMBE = {'B': [(28.6, 41.4), (29.6, 49.2), (30.2, 55.4)],
         'A': [(21.6, 41.6), (20.8, 49.4), (20.2, 55.6)]}
TETE = (27.4, 11.4)
CROCHET = [(14.0, 39.2), (14.0, 42.2), (14.4, 44.4), (16.4, 45.8), (18.6, 44.8), (19.2, 42.6), (18.2, 41.0)]
SABRE_PTS = {'garde': [(37.6, 35.6), (37.6, 41.0)], 'lame': [(37.6, 41.6), (37.6, 56.4)]}


def botte_sith(D, x, y, m):
    """La botte haute lisse, la tige qui monte sous le genou."""
    D.poly([(x - 3.2, y - 8.0), (x + 2.8, y - 8.2), (x + 3.0, y - 2.6), (x + 6.2, y - 1.0), (x + 6.4, y + 1.8),
            (x - 3.4, y + 1.8)], m)
    D.trait([(x - 2.6, y - 7.4), (x - 2.4, y - 1.0)], .6, m + ':hi')
    D.rect(x - 3.4, y + 1.0, x + 6.4, y + 1.8, m + ':deep')
    D.rect(x + 3.6, y - .6, x + 5.8, y + .1, m + ':hi')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- l'immense cape noire, doublée de violet, déchirée en bas
    D.calque('Cape', 'Cape')
    bas = [(44.0, 58.8), (41.0, 56.8), (38.0, 59.4), (34.0, 57.2), (30.0, 59.6), (25.0, 57.6), (20.0, 59.6),
           (15.6, 57.4), (11.0, 59.6), (6.8, 57.2), (2.6, 59.4)]
    D.poly([(14.4, 19.6), (35.0, 19.4), (39.8, 27.6), (42.6, 44.0)] + bas + [(4.8, 44.0), (9.0, 28.6)], 'cape')
    D.poly([(9.0, 28.6), (11.6, 29.4), (8.6, 44.0), (6.8, 57.2), (2.6, 59.4), (4.8, 44.0)],
           'doublure')                                                                   # le revers violet
    D.poly([(39.8, 27.6), (42.6, 44.0), (44.0, 58.8), (41.8, 57.4), (40.4, 44.0), (38.4, 30.0)], 'doublure')
    for (a, b) in (((11.6, 33.0), (10.0, 56.6)), ((16.6, 36.0), (15.6, 56.6)), ((35.0, 36.0), (37.6, 56.0))):
        D.trait([a, b], .5, 'cape:deep')                                                 # les grands plis
    D.trait([(10.8, 31.0), (6.8, 52.0)], .6, 'cape:hi')
    # le haut col dressé derrière le casque, doublé de violet
    D.poly([(31.6, 21.0), (36.6, 13.0), (39.0, 14.0), (37.4, 21.4)], 'cape')
    D.poly([(32.4, 20.6), (36.4, 14.2), (37.2, 14.6), (35.0, 20.8)], 'doublure')

    # ---- la crinière rousse en pétard qui jaillit du casque
    D.calque('Crinière', 'Crinière')
    D.poly([(21.6, 6.6), (14.0, 4.6), (16.4, 7.6), (8.6, 7.8), (13.0, 10.6), (6.4, 13.6), (12.0, 14.4),
            (7.6, 19.6), (13.4, 18.4), (11.4, 23.4), (16.4, 20.0), (20.6, 18.0), (22.4, 12.0)], 'criniere')
    for (a, b) in (((19.6, 8.0), (11.0, 8.8)), ((19.6, 11.0), (9.6, 13.8)), ((19.8, 14.4), (11.0, 19.0))):
        D.trait([a, b], .45, 'criniere:shade')
    D.trait([(19.4, 7.0), (14.8, 5.6)], .5, 'criniere:hi')
    D.trait([(19.0, 9.8), (12.4, 11.0)], .5, 'criniere:hi')

    # ---- le bras lointain : gantelet laqué, épaulière de plaques
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.2, 5.6), 'brasB')
    D.trait([(35.0, 26.4), (36.4, 29.8)], .5, 'brasB:hi')
    D.poly([(32.4, 21.0), (38.6, 21.6), (40.4, 25.4), (39.0, 29.4), (34.0, 28.6)], 'epauleB')
    D.trait([(33.6, 24.8), (39.8, 25.4)], .4, 'epauleB:deep')
    D.poly(ellipse_pts(37.6, 38.6, 2.5, 2.3), 'brasB')
    D.calque('Sabre', 'Sabre')
    sabre_laser(D, SABRE_PTS['garde'], SABRE_PTS['lame'], 'garde', 'sabre')
    D.poly(ellipse_pts(37.8, 38.6, 1.9, 1.5), 'brasB')                                     # les doigts serrés

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (6.4, 5.4), 'jambeB')
    botte_sith(D, 30.2, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.8, 5.8), 'jambeA')
    botte_sith(D, 20.2, 58.0, 'botteA')

    # ---- les tassettes de plaques sur les cuisses
    D.calque('Tassettes', 'Tassettes')
    for (x0, x1, dy) in ((16.4, 24.6, 0), (26.0, 34.2, -.2)):
        D.poly([(x0, 40.6 + dy), (x1, 40.4 + dy), (x1 + .6, 48.0 + dy), (x0 - .8, 48.4 + dy)], 'tassette')
        for y in (43.0, 45.6):
            D.trait([(x0 - .2, y + dy), (x1 + .3, y + dy)], .45, 'tassette:deep')
        D.trait([(x0, 41.0 + dy), (x1, 40.8 + dy)], .45, 'tassette:hi')
        D.trait([(x0 - .8, 48.2 + dy), (x1 + .6, 47.8 + dy)], .5, 'or:base')

    # ---- le corps : l'armure de plaques laquées, la gemme, le baudrier
    D.calque('Corps', 'Corps')
    D.poly([(15.6, 22.0), (34.2, 21.8), (35.6, 30.0), (34.6, 41.4), (16.2, 41.6), (15.0, 30.0)], 'armure')
    for y in (27.4, 30.4, 33.4, 36.4):                                                       # les rangs de plaques
        D.trait([(15.4, y), (35.4, y - .2)], .45, 'armure:deep')
        for x in (18.0, 22.0, 30.0, 33.6):
            D.rect(x - .3, y - 1.2, x + .3, y - .7, 'or:hi')
    D.poly([(16.4, 22.6), (24.0, 22.2), (24.0, 26.0), (16.6, 26.6)], 'armure:hi')
    D.poly([(32.6, 22.4), (34.2, 22.2), (35.6, 30.0), (34.6, 41.0), (32.8, 41.0)], 'armure:shade')
    D.trait([(15.8, 22.2), (34.0, 22.0)], .6, 'or:base')
    # le baudrier de pirate en travers, sa boucle d'or
    D.trait([(17.0, 23.0), (34.0, 38.6)], 1.6, 'baudrier')
    D.trait([(17.4, 22.6), (34.4, 38.2)], .35, 'baudrier:hi')
    D.rect(29.4, 32.6, 31.6, 35.0, 'or:base')
    D.rect(30.0, 33.2, 31.0, 34.4, 'baudrier:deep')
    # la gemme violette sertie d'or (le roi du désert)
    D.poly(ellipse_pts(24.2, 31.4, 2.0, 2.4), 'or:shade')
    D.poly(ellipse_pts(24.2, 31.4, 1.3, 1.7), 'gemme:base')
    D.rect(23.6, 30.2, 24.1, 30.8, 'gemme:hi')
    # la ceinture et le boîtier de voyants (le seigneur noir)
    D.poly([(15.8, 38.6), (35.0, 38.2), (35.0, 41.8), (16.0, 42.0)], 'casque')
    D.trait([(16.0, 39.0), (34.8, 38.6)], .4, 'casque:hi')
    boitier(D, 20.6, 38.6)

    # ---- la tête : le casque-tricorne, la face, la barbe, le masque à grille
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly([(cx - 4.4, cy + 6.0), (cx + 6.0, cy + 6.4), (cx + 5.0, cy + 14.6), (cx + 1.0, cy + 18.4),
            (cx - 3.2, cy + 14.8), (cx - 5.0, cy + 9.6)], 'barbe')                          # la barbe qui déborde
    for k in range(4):
        D.trait([(cx - 2.6 + 2.0 * k, cy + 9.0), (cx - 2.2 + 1.6 * k, cy + 15.6)], .4, 'barbe:shade')
    D.trait([(cx - 3.8, cy + 8.6), (cx - 2.6, cy + 13.6)], .5, 'barbe:hi')
    D.poly(ellipse_pts(cx, cy - 2.2, 7.6, 6.6), 'casque')                                  # le dôme
    D.poly([(cx - 7.4, cy - 2.0), (cx - 9.2, cy + 5.6), (cx - 10.8, cy + 9.6), (cx - 5.4, cy + 9.4),
            (cx - 3.8, cy + 3.0)], 'casque')                                               # l'évasé de la nuque
    D.poly([(cx + 5.6, cy + 2.0), (cx + 8.6, cy + 8.0), (cx + 6.6, cy + 8.8), (cx + 4.4, cy + 6.0)], 'casque')
    D.poly([(cx - 4.0, cy - 2.4), (cx + 6.4, cy - 2.8), (cx + 7.2, cy + 3.4), (cx - 3.6, cy + 3.8)], 'visage')
    D.poly([(cx + 5.6, cy - 1.4), (cx + 8.6, cy + 2.2), (cx + 7.6, cy + 3.4), (cx + 5.8, cy + 3.2)], 'visage')   # le nez
    D.trait([(cx + 6.4, cy - .4), (cx + 8.0, cy + 2.0)], .45, 'visage:hi')
    D.trait([(cx - 4.0, cy - 2.6), (cx + 6.6, cy - 3.0)], .8, 'casque:deep')                 # l'arcade du casque
    # le masque à grille triangulaire (la bouche)
    D.poly([(cx - 3.4, cy + 3.4), (cx + 7.6, cy + 3.0), (cx + 7.0, cy + 6.6), (cx + 2.4, cy + 9.6),
            (cx - 2.0, cy + 7.0)], 'masque')
    D.trait([(cx - 3.2, cy + 3.6), (cx + 7.4, cy + 3.2)], .45, 'masque:hi')
    grille = 'oeil:shade' if P['visage'] == 'rage' else 'casque:out'
    D.poly([(cx + .2, cy + 4.4), (cx + 5.2, cy + 4.2), (cx + 2.6, cy + 8.6)], 'grille:shade')
    D.poly([(cx + .9, cy + 4.8), (cx + 4.5, cy + 4.6), (cx + 2.6, cy + 7.6)], grille)
    for k in range(3):
        D.trait([(cx + 1.4 + 1.1 * k, cy + 4.8), (cx + 2.0 + .3 * k, cy + 7.2 - .6 * abs(k - 1))], .3, 'grille:hi')
    D.trait([(cx + 5.6, cy + 3.8), (cx + 6.8, cy + 5.6)], .5, 'grille:base')                 # les « joues » d'argent
    # les yeux d'or et les sourcils roux (en pixels du 96x120)
    ex, ey = round((cx + .2) * 2), round((cy - 1.0) * 2)
    cles = {'r': 'criniere:base', 'R': 'criniere:shade', 'y': 'oeil', 'Y': 'oeil:hi', 'p': 'oeil:deep',
            'q': 'oeil:shade', 's': 'visage:shade', 'S': 'visage:deep'}
    if P['visage'] == 'rage':
        D.motif(96, ex - 3, ey - 3, ["RRr         rR", " RRrr    rrRR"], cles)
        D.motif(96, ex - 2, ey - 1, ["SqqqqS  qqqS", "SqYYpS  qYpS", " SqqS    qS"], cles)
    else:
        D.motif(96, ex - 3, ey - 2, ["rRRR      RRRr", "  rrRRRRRRrr"], cles)
        D.motif(96, ex - 2, ey, ["SyYypS  yYpS", " SSSS    SS"], cles)
    # le bord de TRICORNE posé sur le casque, galonné d'or
    D.poly([(cx - 11.0, cy - 4.4), (cx - 8.4, cy - 6.6), (cx, cy - 5.6), (cx + 8.0, cy - 6.8), (cx + 11.0, cy - 9.0),
            (cx + 10.4, cy - 5.0), (cx + 5.0, cy - 3.6), (cx - 4.0, cy - 3.4), (cx - 9.0, cy - 3.6)], 'casque')
    D.trait([(cx - 11.0, cy - 4.6), (cx - 8.4, cy - 6.8), (cx, cy - 5.8), (cx + 8.0, cy - 7.0), (cx + 11.0, cy - 9.2)],
            .55, 'or:base')
    D.poly([(cx - 9.0, cy - 6.0), (cx - 5.0, cy - 13.4), (cx - 1.6, cy - 13.6), (cx - 4.6, cy - 9.4),
            (cx - 7.0, cy - 5.2)], 'doublure')                                             # la petite plume violette
    D.trait([(cx - 7.6, cy - 5.8), (cx - 3.0, cy - 12.6)], .4, 'doublure:deep')
    D.trait([(cx - 4.4, cy - 7.4), (cx + 2.0, cy - 8.4)], .8, 'casque:hi')                   # le reflet laqué
    D.trait([(cx - 6.0, cy - 6.6), (cx - 3.0, cy - 8.2)], .6, 'casque:hi')

    # ---- le bras proche : l'épaulière de plaques, le gantelet, le crochet
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.4, 5.8), 'brasA')
    D.trait([(14.6, 27.0), (13.4, 30.4)], .5, 'brasA:hi')
    D.poly([(9.4, 22.0), (18.4, 20.2), (20.4, 23.4), (19.0, 29.2), (11.0, 30.4), (8.6, 26.4)], 'epauleA')
    for y in (24.6, 27.2):
        D.trait([(9.0, y), (19.8, y - 1.0)], .45, 'epauleA:deep')
    D.trait([(9.8, 22.4), (18.0, 20.8)], .5, 'or:base')
    for x in (11.0, 13.0, 15.0, 17.0):                                                     # les franges d'or
        D.trait([(x, 29.8), (x - .2, 31.6)], .5, 'or:shade')
    D.poly([(10.6, 34.0), (17.4, 33.8), (17.2, 37.8), (11.0, 38.0)], 'brasA')               # le gantelet évasé
    D.trait([(11.0, 34.4), (17.0, 34.2)], .45, 'brasA:hi')
    crochet(D, CROCHET, 'crochet', 'brasA')
    return D


PARTIES = ['Cape', 'Crinière', 'Bras lointain', 'Sabre', 'Jambe lointaine', 'Jambe proche', 'Tassettes', 'Corps',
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
CLE = 'dark_ganondara_b:96x120:normale'
NOM_JS = 'DARK_GANONDARA_B_HD'
SORTIE = 'dark_ganondara_b-hd-anim.donnees.js'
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
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('cape',          'torse',        U((25.0, 21.0)), 'Cape',           TOUT),
    ('criniere',      'tete',         U((21.0, 10.0)), 'Criniere',       TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre',         'bras_l_avant', MA_L,          'Sabre',           TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('tassettes',     'torse',        U((25.4, 40.8)), 'Tassettes',       TOUT),
    ('torse',         'bassin',       U((25.4, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.0, 21.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.4, 41.0)))
# sa traînée : le violet de la doublure
FANTOME = {'couleur': '#9a4ad8', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = C.angle(*SABRE_PTS['lame'])


def lame(avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise` (à
    l'écran) quand l'avant-bras lointain pointe vers `avant_ecran`, corps droit."""
    return vise - LAME0 - (avant_ecran - RL[1])


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Tassettes', 'tassettes'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Cape', 'cape'), ('Crinière', 'criniere'), ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'tassettes', 'cape', 'criniere') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'tassettes', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom in ('sabre', 'cape') and devant.startswith(('cuisse', 'tibia', 'torse', 'tassettes')): return False
    return True


def vivant(nom, t):
    """La cape qui pèse et traîne, la crinière qui flambe."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cape': 1.5 * s, 'criniere': 4 * math.sin(4 * math.pi * t)}
    if nom.startswith('course'): return {'cape': 7 + 3 * math.sin(4 * math.pi * t), 'criniere': 12}
    if nom in ('dash', 'dash_arriere'): return {'cape': 13, 'criniere': 18}
    if nom == 'plongeon': return {'cape': 10, 'criniere': 16}
    if nom == 'etourdi': return {'cape': 5 * s, 'criniere': 10 * s}
    return {'cape': 3, 'criniere': 5}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def souffle(i):
    """L'image i (sur 8) de l'attente : une seule respiration, lente et
    énorme — le torse monte (il se grandit), redescend ; le crochet tenu
    devant le ventre, pointe en l'air, se lève et se serre sur une gorge
    invisible."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2              # 0 -> 1 (inspire) -> 0
    return P({'torse': -1 - 2 * c, 'tete': -2 - 4 * c, 'sabre': 0,
              'cuisse_p': -1, 'tibia_p': 2, 'cuisse_l': 2},
             bras('p', 82 - 8 * c, -8 - 16 * c), bras('l', RL[0] - 2 * c, RL[1]),
             y=-.6 * c, sx=1 + .02 * c, sy=1 + .025 * c, decal={'tete': (0, -.6 * c)})


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]

# Le lancer : la POUSSÉE, le crochet ramené à l'épaule puis jeté droit devant.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 10, 'cape': -4},
          bras('p', 150, -140, -8), bras('l', RL[0] + 10, RL[1] + 10, -8), rot=-3, x=-2)),
    (.3, P({'torse': 10, 'tete': 6, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8, 'cape': 9},
           bras('p', 58, 16, 14), bras('l', 110, 120, 14), rot=4, x=3)),
    (.65, P({'torse': 8, 'tete': 4, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 16, 'tibia_l': 6, 'cape': 7},
            bras('p', 66, 30, 12), bras('l', 106, 116, 12), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : le SALUT, le sabre dressé droit devant le masque, la cape refermée.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -2, 'tete': -2, 'cuisse_p': -8, 'tibia_p': 10, 'cuisse_l': 8, 'tibia_l': 6, 'cape': -4,
           'sabre': lame(-90, -92)}, bras('l', 70, -90, -2), bras('p', 120, 96, -2), y=1, sx=.97, sy=1.02)),
]

# Le dash : il GLISSE sans faire un pas, la cape tirée en arrière, le sabre traîné.
DASH = [
    (0, P({'torse': 2, 'cuisse_p': -4, 'tibia_p': 6, 'cuisse_l': 4, 'tibia_l': 2},
          bras('l', 100, 110, 2), bras('p', 40, 20, 2), y=1, sx=1.03, sy=.97)),
    (.25, P({'torse': 4, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 4, 'cuisse_l': 6, 'tibia_l': 2,
             'sabre': lame(150, 165)}, bras('l', 140, 150, 8), bras('p', 16, 0, 8), rot=6, x=6, y=-1)),
    (.6, P({'torse': 4, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 4, 'cuisse_l': 6, 'tibia_l': 2,
            'sabre': lame(146, 160)}, bras('l', 136, 146, 8), bras('p', 18, 2, 8), rot=5, x=7)),
    (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('p', 30, -30), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 3.0          # la respiration est lente
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'rage')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    """Le disque pend au CROCHET."""
    return 'bras_p_avant', U((16.4, 45.6)), 0


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
