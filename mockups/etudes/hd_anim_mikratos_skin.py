# -*- coding: utf-8 -*-
# MIKRATOS, PHASE 2 HD (17/12/2026) — chapitre 7, « le casino du gratte-ciel ».
# Le boss change de peau : la tenue de son avatar (d'après la référence
# mockups/etudes/ref_mikratos_skin.jpg, traduite dans notre pixel, pas en
# blocs). Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py, qui sort js/render/hd/donnees/mikratos_skin.js).
# Un grand : DESSINÉ en 96 x 120 (repère 48 x 60, sol en y = 60).
#   - les cheveux turquoise aux épaules, le CASQUE AUDIO rouge sombre ;
#   - le visage pâle, les traînées ROUGES qui coulent des yeux ;
#   - le COL DE FOURRURE gris sombre hérissé, la chaîne d'argent et sa croix
#     gothique, la cravate turquoise sur la chemise blanche ;
#   - la doudoune noire SANS MANCHES, les manches noires aux poignets
#     turquoise ;
#   - la ceinture JAUNE à petites étoiles, sa boucle en éponge rigolote
#     (une éponge de dessin animé quelconque, pas un personnage connu) ;
#   - le jean noir déchiré à motifs gris, la chaîne qui pend ;
#   - il garde les LAMES À CHAÎNES.
# Deux visages : « normale » (le sourire en coin glaçant) et « rugit ».
# Ses gestes :
#   - à l'attente il MENACE : la tête penchée sur le côté, immobile, la lame
#     proche qui balance lentement au bout de sa chaîne comme un pendule ;
#   - le lancer : le fouet de chaîne, la lame jetée devant ;
#   - la charge : il ramène les deux lames, la tête basse ;
#   - le dash : la ruée penchée, les chaînes derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
PEAU = ('#fbf6f2', '#e4dcd8', '#c4b8b6', '#988a8c', '#3a2c34')
CYAN = ('#c8fff6', '#40d8cc', '#22aeac', '#167e84', '#06363a')
ROUGE = ('#ff6a7a', '#b01830', '#841022', '#5a0a16', '#240208')
NOIR = ('#7a7c8c', '#34343e', '#25252e', '#1a1a22', '#08080c')
NOIR_LOIN = ('#6a6c7a', '#2c2c36', '#202028', '#16161c', '#060608')
FOURRURE = ('#d0ced6', '#8a8892', '#686670', '#48464f', '#18161e')
BLANC = ('#ffffff', '#eceef4', '#c8ccd8', '#9094a6', '#3a3e50')
ARGENT = ('#ffffff', '#c4ccd8', '#8e96a6', '#5e6474', '#1e2028')
JAUNE = ('#fffac0', '#ffd828', '#e8aa10', '#a87006', '#3e2802')
JEAN = ('#62646e', '#2a2a32', '#1e1e26', '#15151b', '#060608')
BRAISE = ('#fff6c0', '#ffb030', '#ff6a10', '#c83808', '#4a1002')
CUIR = ('#a07858', '#5a3a26', '#462c1c', '#321e12', '#140a04')

MAT = {
    'brasB': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'poignetB': ton(*CYAN, seuils=(.3, .62, .88), groupe='poignetB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'chaineB': ton(*ARGENT, separe=False),
    'lameB': ton(*ARGENT, seuils=(.3, .6, .86), groupe='lameB'),
    'braise': ton(*BRAISE, separe=False),
    'manche': ton(*CUIR, separe=False),
    'jambeB': ton(*JEAN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*NOIR_LOIN, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*JEAN, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*NOIR, seuils=(.3, .62, .88), groupe='piedA'),
    'semelle': ton(BLANC[1], BLANC[1], BLANC[2], BLANC[3], BLANC[4], separe=False),
    'motif': ton(FOURRURE[0], FOURRURE[1], FOURRURE[1], FOURRURE[2], FOURRURE[3], separe=False),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'chemise': ton(*BLANC, seuils=(.26, .6, .88), groupe='chemise'),
    'cravate': ton(*CYAN, seuils=(.3, .6, .86), groupe='cravate'),
    'doudoune': ton(*NOIR, seuils=(.24, .56, .84), groupe='doudoune'),
    'fourrure': ton(*FOURRURE, seuils=(.26, .56, .84), groupe='fourrure'),
    'argent': ton(*ARGENT, separe=False),
    'ceinture': ton(*JAUNE, seuils=(.3, .6, .86), groupe='ceinture'),
    'eponge': ton(*JAUNE, separe=False),
    'visage': ton(*PEAU, seuils=(.22, .58, .86), groupe='visage'),
    'cheveux': ton(*CYAN, seuils=(.24, .54, .82), groupe='cheveux'),
    'casque': ton(*ROUGE, seuils=(.3, .6, .86), groupe='casque'),
    'blanc': ton('#ffffff', '#ffffff', PEAU[1], PEAU[2], PEAU[4], separe=False),
    'iris': ton(ROUGE[1], ROUGE[3], ROUGE[3], ROUGE[4], ROUGE[4], separe=False),
    'larme': ton(*ROUGE, separe=False),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'poignetA': ton(*CYAN, seuils=(.3, .62, .88), groupe='poignetA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
    'chaineA': ton(*ARGENT, separe=False),
    'lameA': ton(*ARGENT, seuils=(.3, .6, .86), groupe='lameA'),
}

POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

BRAS = {'B': [(33.8, 24.6), (36.6, 31.6), (36.4, 38.2)],
        'A': [(16.4, 24.8), (13.8, 31.8), (14.6, 38.4)]}
JAMBE = {'B': [(29.0, 41.0), (30.4, 49.0), (30.8, 55.6)],
         'A': [(21.2, 41.2), (20.2, 49.2), (19.6, 55.8)]}


def basket(D, x, y, m):
    D.poly([(x - 3.4, y - 3.2), (x + 1.6, y - 3.4), (x + 4.0, y - 2.0), (x + 6.2, y - .8), (x + 6.4, y + 1.6),
            (x - 3.6, y + 1.6)], m)
    D.rect(x - 3.6, y + .6, x + 6.4, y + 1.8, 'semelle')
    D.trait([(x - .4, y - 2.6), (x + 2.6, y - 1.4)], .5, m + ':hi')
    D.rect(x - 3.4, y - 1.0, x - 2.4, y + .4, 'poignetA')                              # le talon turquoise


def lame(D, pts, m, braise='braise'):
    D.poly(pts, m)
    D.trait(pts[:len(pts) // 2 + 1], .6, braise)
    D.trait(pts[len(pts) // 2 + 1:] + [pts[0]], .35, m + ':deep')


def maillons(D, a, b, m, pas=1.3):
    n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / pas))
    for k in range(n + 1):
        x, y = a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n
        D.poly(ellipse_pts(x, y, .75 if k % 2 else .5, .5 if k % 2 else .8, 10), m if k % 2 else m + ':shade')


def jambe_jean(D, pts, larg, m):
    membre(D, pts, larg, m)
    # le jean déchiré : motifs gris, l'accroc au genou
    (x0, y0), (x1, y1) = pts[0], pts[1]
    for t, dx in ((.3, -1.0), (.6, 1.2)):
        x, y = x0 + (x1 - x0) * t + dx, y0 + (y1 - y0) * t
        D.poly([(x - 1.0, y - .6), (x + .8, y - 1.0), (x + 1.2, y + .4), (x - .6, y + .8)], 'motif')
        D.rect(x - .4, y - .2, x + .2, y + .2, m + ':deep')
    D.trait([(x1 - 1.8, y1 - .2), (x1 + 1.6, y1 + .2)], .6, 'motif')                  # l'accroc
    D.trait([(x1 - 1.4, y1 + .4), (x1 + 1.2, y1 + .6)], .35, 'cou:shade')
    (x2, y2) = pts[2]
    D.poly([(x1 + .6, y1 + 2.4), (x1 + 2.0, y1 + 2.0), (x2 + 1.4, y2 - 2.0), (x2 + .2, y2 - 1.6)], 'motif')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- le bras lointain : manche noire, poignet turquoise, la lame tenue
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.6, 5.0), 'brasB')
    D.trait([(34.6, 26.4), (35.6, 29.6)], .5, 'brasB:hi')
    D.poly([(34.0, 35.2), (38.8, 35.0), (38.8, 37.4), (34.0, 37.6)], 'poignetB')
    D.poly(ellipse_pts(36.4, 39.2, 2.4, 2.3), 'mainB')
    D.calque('Lame lointaine', 'Lame lointaine')
    D.rect(35.4, 40.2, 37.6, 42.4, 'manche')
    lame(D, [(37.6, 41.0), (40.2, 42.4), (42.4, 45.6), (43.2, 50.2), (41.0, 46.8), (38.6, 44.8), (36.2, 42.6)],
         'lameB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe_jean(D, JAMBE['B'], (6.0, 5.2), 'jambeB')
    basket(D, 30.8, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    jambe_jean(D, JAMBE['A'], (6.4, 5.6), 'jambeA')
    basket(D, 19.6, 58.0, 'piedA')

    # ---- le corps : chemise blanche, cravate, doudoune, col de fourrure
    D.calque('Corps', 'Corps')
    D.rect(23.4, 18.4, 29.6, 23.4, 'cou')
    D.poly([(15.4, 23.0), (21.6, 21.4), (30.4, 21.2), (35.8, 22.8), (37.0, 26.4), (35.4, 32.4), (33.6, 41.0),
            (18.4, 41.2), (16.4, 32.6), (14.6, 26.8)], 'chemise')
    # la cravate turquoise
    D.poly([(25.4, 22.6), (27.6, 22.6), (27.0, 24.4), (28.2, 28.6), (26.4, 30.6), (24.6, 28.6), (25.8, 24.4)],
           'cravate')
    D.trait([(26.2, 25.0), (25.8, 28.4)], .4, 'cravate:hi')
    # la doudoune sans manches, ouverte, ses boudins matelassés
    D.poly([(14.6, 23.6), (22.6, 21.8), (23.4, 26.0), (22.4, 41.4), (17.6, 41.6), (16.0, 33.0), (14.2, 27.0)],
           'doudoune')
    D.poly([(30.2, 21.8), (36.0, 23.2), (37.2, 26.6), (35.4, 32.6), (33.8, 41.2), (30.2, 41.4), (29.4, 26.0)],
           'doudoune')
    for y in (27.0, 31.4, 35.8):
        D.trait([(15.0, y), (22.8, y - .4)], .45, 'doudoune:deep')
        D.trait([(15.4, y - 1.6), (22.0, y - 2.0)], .55, 'doudoune:hi')
        D.trait([(29.8, y - .4), (36.4, y)], .45, 'doudoune:deep')
        D.trait([(30.4, y - 2.0), (35.4, y - 1.6)], .55, 'doudoune:hi')
    D.trait([(22.8, 22.4), (22.6, 41.0)], .35, 'argent')                               # les fermetures
    D.trait([(29.8, 22.4), (30.0, 41.0)], .35, 'argent')
    # la chaîne d'argent et sa croix gothique
    D.trait([(22.6, 22.6), (23.6, 28.6), (25.4, 31.4), (26.6, 31.8), (28.4, 30.6), (29.6, 26.0), (30.0, 22.6)],
            .45, 'argent:shade')
    D.poly([(26.0, 31.4), (27.4, 31.4), (27.4, 32.6), (29.0, 32.6), (29.0, 34.0), (27.4, 34.0), (27.4, 37.6),
            (26.0, 37.6), (26.0, 34.0), (24.4, 34.0), (24.4, 32.6), (26.0, 32.6)], 'argent')
    D.rect(26.2, 32.0, 26.8, 36.8, 'argent:hi')
    # la ceinture jaune à étoiles, la boucle-éponge
    D.poly([(17.6, 39.2), (34.2, 38.8), (34.4, 41.8), (17.4, 42.2)], 'ceinture')
    for x in (19.0, 21.8, 31.0, 33.2):
        D.poly([(x, 39.6), (x + .5, 40.4), (x + 1.2, 40.5), (x + .6, 41.0), (x + .8, 41.8), (x, 41.3),
                (x - .8, 41.8), (x - .6, 41.0), (x - 1.2, 40.5), (x - .5, 40.4)], 'ceinture:hi')
    D.poly([(23.4, 37.8), (29.0, 37.6), (29.2, 43.0), (23.6, 43.2)], 'eponge')
    cles = {'k': 'iris:deep', 'W': 'blanc', 'p': 'eponge:deep', 'o': 'eponge:shade', 'r': 'larme',
            'R': 'larme:deep', 'b': 'iris', 'd': 'blanc', 's': 'visage:shade', 'h': 'visage:hi'}
    # les trous de l'éponge, ses grands yeux, son sourire à dents de lapin (pixels du 96x120)
    D.motif(96, 47, 76, ["o   o  o",
                         " WW  WW ",
                         " Wk  kW o",
                         "  o     ",
                         "pppppppp",
                         " pWWWWp",
                         "  WppW  ",
                         "o      o"], cles)
    # la chaîne qui pend de la poche
    D.trait([(31.6, 42.0), (32.8, 45.4), (31.0, 47.6), (29.6, 44.6)], .45, 'argent')
    D.trait([(31.8, 42.6), (32.6, 45.0)], .3, 'argent:deep')
    # le haut du jean sous la ceinture
    D.poly([(17.6, 42.0), (34.2, 41.6), (34.8, 45.0), (17.0, 45.4)], 'jambeA')
    D.trait([(26.2, 42.0), (26.0, 45.0)], .4, 'jambeA:deep')
    # le col de fourrure hérissé, sur les épaules
    pics = [(13.0, 24.6), (14.4, 21.6), (16.2, 23.0), (17.4, 19.6), (19.4, 22.0), (21.0, 18.8), (23.0, 21.6),
            (25.4, 19.6), (27.2, 22.0), (29.6, 19.2), (31.0, 22.0), (33.4, 19.8), (34.4, 22.8), (37.0, 21.4),
            (37.2, 24.4), (38.6, 25.4), (35.4, 26.4), (31.0, 24.4), (26.4, 25.4), (21.6, 24.2), (17.0, 26.4)]
    D.poly(pics, 'fourrure')
    for (x, y) in pics[1:15:2]:
        D.trait([(x, y + .6), (x + .2, y + 2.6)], .35, 'fourrure:hi')
    D.trait([(15.0, 25.4), (21.6, 23.6), (26.4, 24.6), (31.0, 23.6), (36.8, 25.2)], .4, 'fourrure:deep')

    # ---- la tête : visage pâle, larmes rouges, cheveux aux épaules, casque
    D.calque('Tête', 'Tête')
    # la masse des cheveux derrière la nuque
    D.poly([(18.6, 8.0), (25.0, 2.6), (32.0, 3.2), (35.0, 8.6), (33.2, 9.6), (28.2, 8.6), (24.6, 13.0),
            (24.0, 20.8), (21.6, 23.2), (18.2, 22.4), (17.6, 15.0)], 'cheveux')
    D.poly(ellipse_pts(27.0, 13.0, 7.2, 7.8), 'visage')
    D.poly(ellipse_pts(28.4, 17.0, 5.6, 4.6), 'visage')
    # la frange en mèches pointues sur le front
    D.poly([(19.6, 10.6), (21.6, 4.6), (26.0, 2.4), (31.6, 2.8), (35.2, 7.0), (35.0, 10.6), (33.0, 8.6),
            (31.6, 11.4), (30.0, 8.8), (27.8, 12.0), (26.4, 9.0), (24.6, 11.8), (23.4, 9.4), (21.2, 13.0)],
           'cheveux')
    D.trait([(22.4, 6.2), (26.4, 4.0)], .6, 'cheveux:hi')
    D.trait([(28.4, 4.0), (31.8, 5.0)], .5, 'cheveux:hi')
    D.trait([(19.8, 14.0), (19.4, 21.0)], .45, 'cheveux:shade')
    # le casque audio rouge sombre : l'arceau, l'écouteur sur l'oreille
    D.trait([(21.0, 12.0), (22.4, 4.4), (27.0, 1.4), (31.6, 2.2)], 1.0, 'casque')
    D.poly(ellipse_pts(21.4, 14.6, 2.8, 3.4), 'casque')
    D.poly(ellipse_pts(21.0, 14.0, 1.4, 1.8), 'casque:hi')
    D.trait([(21.2, 18.0), (24.0, 20.6)], .4, 'casque:deep')                           # le micro
    D.poly([(33.6, 13.0), (35.4, 15.2), (33.6, 15.8)], 'visage')                       # le nez
    # les yeux mi-clos, glaçants ; les traînées rouges qui coulent
    D.motif(96, 57, 22, ["kkkk    kkkk",
                         " kkk     kkk"], cles)
    D.motif(96, 57, 24, ["WWbb    Wbb",
                         "kkkk    kkk",
                         " r       r",
                         " r       r",
                         " R       rr",
                         " r        r",
                         "  r       R",
                         "  R"], cles)
    D.motif(96, 68, 30, ["s", "ss"], cles)
    if P['visage'] == 'rugit':
        D.motif(96, 60, 35, [" bbbbb",
                             "bdddddb",
                             "bbbbbbb",
                             " bdddb"], cles)
    else:
        D.motif(96, 60, 36, ["     bb", "bbbbb"], cles)                                 # le sourire en coin

    # ---- le bras proche : manche noire, poignet turquoise
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.0, 5.4), 'brasA')
    D.trait([(15.6, 26.4), (14.6, 30.0)], .5, 'brasA:hi')
    D.trait([(12.6, 28.6), (12.0, 31.2)], .5, 'brasA:shade')
    D.poly([(12.0, 35.4), (17.0, 35.2), (17.2, 37.6), (12.2, 37.8)], 'poignetA')
    D.poly(ellipse_pts(14.8, 39.4, 2.4, 2.3), 'mainA')

    # ---- la lame proche, au bout de sa chaîne
    D.calque('Lame proche', 'Lame proche')
    maillons(D, (14.6, 41.4), (14.2, 45.0), 'chaineA')
    D.rect(13.2, 45.2, 15.2, 47.2, 'manche')
    lame(D, [(15.4, 47.2), (16.0, 49.6), (15.2, 52.6), (12.8, 55.4), (13.2, 52.4), (13.0, 49.6), (13.0, 47.2)],
         'lameA')
    return D


PARTIES = ['Bras lointain', 'Lame lointaine', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
           'Bras proche', 'Lame proche']
DEVANT = ('Bras proche', 'Lame proche')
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
CLE = 'mikratos_skin:96x120:normale'
NOM_JS = 'MIKRATOS_SKIN_HD'
SORTIE = 'mikratos_skin-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rugit': 'rugit'})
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
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('lame_l',        'bras_l_avant', U((36.4, 40.4)), 'Lame lointaine', TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((26.4, 21.8)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('lame_p',        'bras_p_avant', U((14.6, 40.6)), 'Lame proche',   TOUT),
]
RACINE = ('bassin', U((25.0, 41.0)))
# sa traînée : le turquoise de ses cheveux
FANTOME = {'couleur': '#40d8cc', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                      lambda n: n.startswith(('bras_p', 'lame_p')))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith(('bras_p', 'lame_p')): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut', 'lame_p'):
        return False
    return True


def vivant(nom, t):
    """Les lames qui pendent à leurs chaînes."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'lame_p': 28 * s, 'lame_l': -6 * s}          # le pendule
    if nom.startswith('course'): return {'lame_p': 30 + 10 * s, 'lame_l': -20}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'lame_p': 60, 'lame_l': -30}
    if nom == 'charge': return {'lame_p': 40 * t, 'lame_l': -20 * t}
    if nom == 'etourdi': return {'lame_p': 14 * s}
    return {'lame_p': 10}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
# l'attente : la tête PENCHÉE, les épaules basses, la lame en pendule
PENCHE = {'tete': 13, 'torse': -3, 'cuisse_p': -4, 'tibia_p': 3, 'cuisse_l': 5, 'tibia_l': -1}


def _m(**k):
    d = dict(PENCHE); d.update(k); return d


BALLANT_P = bras('p', RP[0] - 6, RP[1] - 4)
BALLANT_L = bras('l', RL[0] - 4, RL[1] + 6)
ATTENTE = [
    (0, P(_m(), BALLANT_P, BALLANT_L)),
    (.25, P(_m(tete=15, torse=-4), BALLANT_P, BALLANT_L, decal={'torse': (0, 1)})),
    (.5, P(_m(tete=12), BALLANT_P, BALLANT_L)),
    (.75, P(_m(tete=15, torse=-4), BALLANT_P, BALLANT_L, decal={'torse': (0, 1)})),
]

# Le lancer : le fouet de chaîne, la lame jetée devant.
LANCER = [
    (0, P({'torse': -10, 'tete': -8, 'cuisse_p': -8, 'tibia_p': 8, 'cuisse_l': 12},
          bras('l', 160, 120, -10), bras('p', 70, 30, -10), rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 4, 'cuisse_p': -26, 'tibia_p': 14, 'cuisse_l': 20, 'tibia_l': 10},
           bras('l', 0, -6, 14), bras('p', 140, 120, 14), rot=6, x=3)),
    (.65, P({'torse': 10, 'tete': 2, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8},
            bras('l', 8, 4, 12), bras('p', 136, 118, 12), rot=5, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : les deux lames ramenées, la tête basse.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': 10, 'cuisse_p': -12, 'tibia_p': 12, 'cuisse_l': 10, 'tibia_l': 4},
          bras('l', 120, 40, -4), bras('p', 60, -20, -4), y=2, sx=1.03, sy=.97)),
]

DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 6), bras('p', 110, 80, 6), y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 12, 'tete': -6, 'cuisse_p': -40, 'tibia_p': 46, 'cuisse_l': 32, 'tibia_l': 28},
            bras('l', 150, 140, 20), bras('p', 165, 160, 20), rot=16, x=4, y=-2)),
    (.6, P({'torse': 10, 'tete': -6, 'cuisse_p': -34, 'tibia_p': 40, 'cuisse_l': 28, 'tibia_l': 24},
           bras('l', 148, 140, 18), bras('p', 162, 158, 18), rot=14, x=5, y=-1)),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-4)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'rugit')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'rugit')]
ANIMS['dash']['tete'] = [(0, 'rugit')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
