# -*- coding: utf-8 -*-
# MAJIN REMINGO HD — PROPOSITION A « le grand chef en caoutchouc » (18/12/2026).
# Chapitre 9 : le cuistot de l'Hydre d'Umbra, l'équipage pirate des méchants
# faits de fusions. APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas
# exporté. Création originale en parodie, fusion de quatre persos :
#   - le CUISTOT DINGO (le vieux jeu de société de cuisine) : la haute toque
#     bouffante, le tablier taché, la cuillère en bois dans la poche, le
#     foulard rouge de chef ;
#   - MAJIN BOO : le gros bonhomme rose en caoutchouc, l'ANTENNE qui sort de
#     la toque, le gilet violet liseré d'or, la ceinture noire à boucle d'or,
#     le pantalon blanc bouffant, les bottes jaunes à bout noir, les moufles
#     blanches, le sourire méchant ;
#   - RÉMY (Ratatouille) : le petit rat gris qui sort du haut de la toque et
#     tient l'antenne comme des rênes ;
#   - KIRBY : le ventre en boule, les joues roses qui se gonflent.
# Parti pris : la silhouette VERTICALE en poire, très haute (la toque, puis
# le rat et l'antenne par-dessus), Boo d'abord.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60), pixels de même taille
# que les autres. Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py).
# Trois visages : « normale » (le sourire méchant), « mache » (les joues
# gonflées, il grignote en parlant) et « aspire » (la bouche grande ouverte).
# Ses gestes :
#   - à l'attente il GRIGNOTE : il mâche en rythme, la panse qui respire, la
#     main proche qui tapote le ventre, le rat qui tire sur l'antenne ;
#   - le lancer : le plat lancé comme une pâte à pizza, le bras levé derrière
#     la toque puis jeté en avant, le ventre qui pousse ;
#   - la charge : il ASPIRE, penché en arrière, gonflé (il grossit) ;
#   - le dash : il fonce ventre en avant, en rebondissant.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

ROSE = ('#ffd2e6', '#ff96c4', '#ec6fa8', '#c24a86', '#5e1a44')
BLANC = ('#ffffff', '#f3f0f8', '#d7d0e2', '#a99dbe', '#463a5a')
CREME = ('#fffbee', '#f4ead2', '#dccba6', '#b09a72', '#4a3a22')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
ROUGE = ('#ff9a8a', '#e83a34', '#b82424', '#7c1418', '#300608')
RAT = ('#d6d8e4', '#9a9cb2', '#787a92', '#55566c', '#1e1e2c')
BOIS = ('#f0c890', '#c8884a', '#a0662e', '#6e4218', '#2a1606')

MAT = {
    'brasB': ton(*ROSE, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*BLANC, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*BLANC, seuils=(.26, .58, .86), groupe='jambeB'),
    'botteB': ton(*OR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*BLANC, seuils=(.24, .56, .84), groupe='jambeA'),
    'botteA': ton(*OR, seuils=(.3, .62, .88), groupe='botteA'),
    'bout': ton(*NOIR, seuils=(.3, .62, .88), separe=False),
    'corps': ton(*ROSE, seuils=(.24, .56, .84), groupe='corps'),
    'gilet': ton(*VIOLET, seuils=(.26, .58, .86), groupe='gilet'),
    'tablier': ton(*CREME, seuils=(.26, .58, .86), groupe='tablier'),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'or': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'foulard': ton(*ROUGE, seuils=(.3, .6, .86), groupe='foulard'),
    'sauce': ton(*ROUGE, separe=False),
    'bois': ton(*BOIS, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*ROSE, seuils=(.22, .56, .84), groupe='tete'),
    'toque': ton(*BLANC, seuils=(.24, .56, .84), groupe='toque'),
    'antenne': ton(*ROSE, seuils=(.3, .6, .86), groupe='antenne'),
    'rat': ton(*RAT, seuils=(.28, .6, .86), groupe='rat'),
    'joue': ton('#ffb0c8', '#ff6a96', '#f04a7e', '#c8305e', '#5a0a24', separe=False),
    'museau': ton('#ffb0c8', '#ff6a96', '#f04a7e', '#c8305e', '#5a0a24', separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'langue': ton(*ROSE, separe=False),
    'brasA': ton(*ROSE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*BLANC, seuils=(.28, .6, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'mache': dict(visage='mache'), 'aspire': dict(visage='aspire')}

BRAS = {'B': [(34.6, 29.6), (39.2, 35.0), (40.4, 40.4)],
        'A': [(14.4, 30.0), (10.6, 35.6), (10.6, 41.0)]}
JAMBE = {'B': [(28.6, 46.6), (29.6, 52.0), (30.0, 55.6)],
         'A': [(20.2, 46.6), (19.6, 52.0), (19.2, 55.6)]}
TETE = (25.6, 20.6)


def moufle(D, x, y, m, k=1.0):
    """La moufle blanche de Boo, le revers d'or au poignet."""
    D.poly(ellipse_pts(x, y + .4, 3.0 * k, 2.8 * k), m)
    D.poly(ellipse_pts(x + 2.0 * k, y - .6, 1.2 * k, 1.4 * k), m)                       # le pouce
    D.rect(x - 2.6 * k, y - 3.4 * k, x + 2.6 * k, y - 1.8 * k, 'or')
    D.trait([(x - 2.6 * k, y - 1.8 * k), (x + 2.6 * k, y - 1.8 * k)], .4, 'or:deep')
    D.poly(ellipse_pts(x - .9, y - .3, 1.0, .7, 8), m + ':hi')


def botte(D, x, y, m):
    """La botte jaune de Boo, le bout et la semelle noirs, pointue."""
    D.rect(x - 2.6, y - 4.4, x + 2.6, y - .6, m)
    D.poly([(x - 3.0, y - 1.6), (x + 4.4, y - 2.2), (x + 6.4, y - .6), (x + 5.4, y + 1.4), (x - 3.0, y + 1.4)], m)
    D.poly([(x + 3.0, y - 2.0), (x + 4.4, y - 2.2), (x + 6.4, y - .6), (x + 5.4, y + 1.4), (x + 3.0, y + 1.4)], 'bout')
    D.rect(x - 3.0, y + .6, x + 5.4, y + 1.6, 'bout:deep')
    D.trait([(x - 2.2, y - 4.0), (x - 2.2, y - 1.0)], .5, m + ':hi')


def pantalon(D, x, m):
    """La jambe du pantalon blanc bouffant de Boo, resserrée sur la botte."""
    D.poly(ellipse_pts(x, 50.8, 5.4, 5.2), m)
    D.poly([(x - 2.8, 54.0), (x + 2.8, 54.0), (x + 2.4, 56.0), (x - 2.4, 56.0)], m)
    D.trait([(x - 2.4, 48.4), (x - .8, 53.8)], .4, m + ':shade')                         # les plis
    D.trait([(x + 1.6, 47.6), (x + 2.6, 53.0)], .4, m + ':shade')


def visage(D, v):
    """Le visage, en pixels du 96 x 120, tourné vers la droite (3/4)."""
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'tete:deep', 'r': 'gueule', 't': 'blanc', 'l': 'langue',
         'c': 'joue', 'C': 'joue:hi', 's': 'tete:shade', 'h': 'tete:hi'}
    # les sourcils méchants de Boo, les yeux étroits
    if v == 'aspire':
        D.motif(96, 52, 34, ["kk          kk",
                             "  kkk     kk  ",
                             "    kk   k    ",
                             "  kkk     kk  ",
                             "kk          k "], k)
    else:
        D.motif(96, 51, 33, ["kkk          kk ",
                             "  kkkk     kkk  ",
                             "     kk   kk    ",
                             " wwwwkk   kkww  ",
                             " wwwkkk   kkkw  ",
                             "  wwkk    kkw   ",
                             "   ss      s    "], k)
    if v == 'normale':
        # le grand sourire méchant, en croissant, les dents serrées
        D.motif(96, 50, 43, ["b               b",
                             " rttttttttttttttr",
                             " rtktktktktktktr ",
                             "  rrrrrrrrrrrrr  ",
                             "    rrllllllr    ",
                             "      bbbbb      "], k)
        D.motif(96, 40, 41, [" cc ", "cCcc", "cccc", " cc "], k)                       # la joue
    elif v == 'mache':
        # les joues gonflées de Kirby, la bouche pincée qui mâche
        D.poly(ellipse_pts(21.4, 23.6, 3.6, 3.0), 'joue')
        D.poly(ellipse_pts(20.6, 22.8, 1.2, .8, 10), 'joue:hi')
        D.poly(ellipse_pts(31.6, 23.4, 2.6, 2.6), 'tete')
        D.motif(96, 55, 45, ["  bbb    ",
                             "bb   bbbb",
                             "  k      "], k)
        D.motif(96, 69, 48, ["h", " ", " h"], k)                                         # les miettes
    else:
        # la gueule grande ouverte qui aspire tout
        D.poly(ellipse_pts(29.0, 23.6, 4.2, 3.8), 'gueule')
        D.poly(ellipse_pts(28.6, 25.2, 2.6, 1.6), 'langue')
        D.trait([(25.4, 21.4), (32.2, 21.0)], .7, 'blanc')
        D.poly(ellipse_pts(21.0, 23.2, 2.8, 2.4), 'joue')


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.4, 4.0), 'brasB')
    moufle(D, 40.6, 42.2, 'gantB', .95)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    pantalon(D, JAMBE['B'][1][0], 'jambeB')
    botte(D, 30.0, 58.0, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    pantalon(D, JAMBE['A'][1][0], 'jambeA')
    botte(D, 19.2, 58.2, 'botteA')

    # ---- la panse en poire, le gilet violet, le tablier, la ceinture
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(24.6, 37.0, 12.8, 10.8), 'corps')
    D.poly(ellipse_pts(24.6, 31.0, 10.4, 6.4), 'corps')
    D.poly([(12.6, 32.4), (16.4, 27.4), (21.4, 26.0), (22.4, 34.0), (20.4, 42.4), (12.2, 41.2), (11.8, 36.0)],
           'gilet')
    D.trait([(21.4, 26.0), (22.4, 34.0), (20.4, 42.4)], .9, 'or')                        # le liseré d'or
    D.poly(ellipse_pts(15.6, 31.6, 1.6, 2.6), 'gilet:hi')
    D.poly([(22.2, 28.2), (33.2, 27.4), (36.6, 35.0), (36.2, 48.6), (23.4, 49.2), (21.8, 39.0)], 'tablier')
    D.trait([(22.6, 28.4), (24.2, 25.6)], .7, 'tablier:shade')                            # la bride
    D.trait([(32.6, 27.6), (31.2, 25.0)], .7, 'tablier:shade')
    D.poly(ellipse_pts(26.4, 32.6, 1.6, 1.1), 'sauce')                                   # la tache de sauce
    D.trait([(26.4, 33.4), (26.6, 35.2)], .7, 'sauce')
    D.poly(ellipse_pts(33.4, 31.2, .7, .6, 8), 'sauce:shade')
    D.rect(27.6, 44.6, 33.2, 48.0, 'tablier:shade')                                       # la poche
    D.trait([(27.6, 44.6), (33.2, 44.6)], .5, 'tablier:deep')
    D.trait([(30.4, 45.4), (32.8, 39.6)], .9, 'bois')                                    # la cuillère en bois
    D.poly(ellipse_pts(33.2, 38.6, 1.3, 1.7), 'bois')
    D.poly(ellipse_pts(32.8, 38.2, .5, .6, 8), 'bois:hi')
    D.trait([(12.4, 42.8), (36.6, 42.6)], 2.2, 'ceinture')                               # la ceinture de Boo
    etoile = [(29.6 + (2.8 if k % 2 == 0 else 1.2) * math.cos(math.radians(-90 + 36 * k)),
               42.8 + (2.8 if k % 2 == 0 else 1.2) * math.sin(math.radians(-90 + 36 * k))) for k in range(10)]
    D.poly(etoile, 'or')                                                                    # la boucle : l'étoile de Kirby
    D.poly(ellipse_pts(29.0, 42.2, .6, .5, 8), 'or:hi')
    D.trait([(13.0, 41.8), (27.0, 41.8)], .4, 'ceinture:hi')
    # le foulard rouge de chef, noué devant
    D.poly([(19.4, 26.6), (24.0, 25.2), (31.4, 24.8), (33.2, 26.8), (24.0, 28.4), (19.8, 28.2)], 'foulard')
    D.poly([(28.0, 27.0), (31.2, 27.2), (30.6, 31.0), (29.4, 29.6), (28.4, 31.2)], 'foulard')
    D.trait([(20.2, 26.6), (30.4, 25.4)], .5, 'foulard:hi')

    # ---- la tête de Boo, la toque bouffante
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 8.8, 7.4), 'tete')
    D.poly(ellipse_pts(cx - 4.6, cy - 2.6, 2.0, 1.4), 'tete:hi')
    D.trait([(cx - 8.0, cy + 1.2), (cx - 7.2, cy + 4.0)], .7, 'tete:hi')
    D.poly(ellipse_pts(cx - 6.6, cy + 1.0, .6, .6, 8), 'tete:deep')                       # les trous de Boo
    D.poly(ellipse_pts(cx - 6.8, cy + 3.0, .5, .5, 8), 'tete:deep')
    visage(D, v)
    # la toque : trois bouffants, le bandeau plissé
    for (tx, ty, rx, ry) in ((19.6, 10.6, 4.4, 3.4), (25.6, 9.2, 4.8, 3.8), (31.4, 10.6, 4.0, 3.2)):
        D.poly(ellipse_pts(tx, ty, rx, ry), 'toque')
    D.rect(17.2, 10.6, 33.8, 12.6, 'toque')
    D.poly(ellipse_pts(17.8, 9.8, 1.0, 1.4), 'toque:hi')
    D.trait([(22.6, 8.6), (22.4, 12.0)], .4, 'toque:shade')
    D.trait([(28.6, 8.4), (28.8, 12.0)], .4, 'toque:shade')
    D.poly([(16.8, 12.0), (34.4, 11.6), (34.0, 16.0), (17.2, 16.4)], 'toque')              # le bandeau
    D.trait([(17.0, 12.4), (34.2, 12.0)], .5, 'toque:deep')
    for x in (20.2, 23.4, 26.6, 29.8, 33.0):
        D.trait([(x, 13.0), (x, 15.6)], .4, 'toque:shade')
    # l'antenne de Boo, grosse à la base, qui sort du haut de la toque et boucle
    D.trait([(29.4, 8.0), (30.2, 4.6), (32.2, 2.4)], 2.2, 'antenne')
    D.trait([(32.2, 2.4), (34.6, 2.2), (36.0, 3.8), (35.4, 5.6)], 1.5, 'antenne')
    D.poly(ellipse_pts(34.6, 6.0, 1.3, 1.3, 12), 'antenne')
    D.trait([(29.6, 6.4), (30.8, 3.6)], .5, 'antenne:hi')

    # ---- Rémy, qui sort du haut de la toque et tient l'antenne comme des rênes
    D.calque('Rat', 'Rat')
    D.trait([(20.4, 7.2), (17.6, 7.6), (16.0, 9.4), (16.4, 11.6)], .8, 'museau:shade')   # la queue qui pend
    D.poly(ellipse_pts(22.8, 6.8, 2.8, 2.2), 'rat')                                        # le corps
    D.poly(ellipse_pts(25.2, 4.2, 3.0, 2.5), 'rat')                                        # la tête
    D.poly([(27.0, 2.6), (30.6, 4.6), (27.4, 6.0)], 'rat')                                 # le museau
    D.poly(ellipse_pts(22.6, 2.0, 1.9, 1.9), 'rat')                                        # la grande oreille
    D.poly(ellipse_pts(22.7, 2.1, 1.0, 1.0, 10), 'museau')
    D.poly(ellipse_pts(30.6, 4.6, .6, .6, 8), 'museau:shade')                              # la truffe
    D.poly(ellipse_pts(24.0, 3.0, 1.0, .7, 8), 'rat:hi')
    D.motif(96, 53, 6, ["kw", "kk"], {'k': 'oeil', 'w': 'blanc'})
    D.motif(96, 57, 11, ["k  ", " kk"], {'k': 'rat:deep'})                                  # les moustaches
    D.poly(ellipse_pts(29.2, 6.6, .9, .8, 8), 'museau')                                    # les pattes sur l'antenne
    D.poly(ellipse_pts(28.0, 7.4, .8, .7, 8), 'museau')
    D.rect(18.8, 8.2, 27.8, 9.0, 'toque')                                                  # le bord du trou de la toque
    D.trait([(19.0, 8.0), (27.6, 8.0)], .4, 'toque:shade')

    # ---- le bras proche, la moufle sur la panse
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.6, 4.2), 'brasA')
    D.trait([(13.6, 31.0), (10.8, 34.8)], .5, 'brasA:hi')
    moufle(D, 10.6, 42.8, 'gantA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Rat', 'Bras proche']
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
CLE = 'majin_remingo:96x120:normale'
NOM_JS = 'MAJIN_REMINGO_HD'
SORTIE = 'majin_remingo-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'mache': 'mache', 'aspire': 'aspire'})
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

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((24.6, 45.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((25.4, 27.0)), 'Tete',            TOUT),
    ('rat',           'tete',         U((22.0, 6.4)),  'Rat',             TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((24.6, 45.0)))
# sa traînée : le rose de Boo
FANTOME = {'couleur': '#ff96c4', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


def vivant(nom, t):
    """Le rat qui tire sur l'antenne, plus fort quand il court."""
    if nom.startswith('course'): return {'rat': -6 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'rat': -10}
    if nom == 'etourdi': return {'rat': 8 * math.sin(2 * math.pi * t)}
    return {}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def grignote(i):
    """L'image i (sur 8) du grignotage : la mâchoire qui monte et descend
    (la tête hoche à chaque bouchée), la panse qui respire, la moufle proche
    qui tapote le ventre, le rat qui tire l'antenne en arrière."""
    t = i / 8
    m = abs(math.sin(2 * math.pi * t * 2))               # deux bouchées par boucle
    r = math.sin(2 * math.pi * t)                        # la respiration
    q = {'tete': -3 + 5 * m, 'torse': -1.5 * r, 'rat': -8 * m}
    return P(q, bras('l', RL[0] + 4 * r, RL[1] + 6 * r),
             bras('p', RP[0] - 14 * m, RP[1] - 70 * m),
             sx=1 + .025 * r, sy=1 - .015 * r, y=.4 * m, decal={'rat': (0, -.6 * m)})


ATTENTE = [(i / 8, grignote(i)) for i in range(8)]

# Le lancer : le plat lancé comme une pâte à pizza, le bras levé derrière la
# toque, puis jeté en avant, la panse qui pousse.
LANCER = [
    (0, P({'torse': -12, 'tete': -10, 'cuisse_p': 10, 'tibia_p': 6, 'cuisse_l': -8, 'tibia_l': 10, 'rat': 12},
          bras('l', -120, -150, -12), bras('p', 140, 110, -12), rot=-6, x=-2, sx=1.04, sy=.98)),
    (.3, P({'torse': 14, 'tete': 10, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 20, 'tibia_l': 8, 'rat': -14},
           bras('l', -10, 0, 14), bras('p', 150, 150, 14), rot=7, x=3, sx=1.05, sy=.97, decal={'rat': (0, -1)})),
    (.62, P({'torse': 10, 'tete': 6, 'cuisse_p': -18, 'tibia_p': 10, 'cuisse_l': 16, 'tibia_l': 6, 'rat': -6},
            bras('l', 20, 30, 10), bras('p', 130, 120, 10), rot=5, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : il aspire, penché en arrière, gonflé (il grossit).
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -10, 'tete': -12, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': 10, 'tibia_l': 12, 'rat': 18},
          bras('l', -150, -170, -10), bras('p', 170, 200, -10), rot=-4, y=1, sx=1.1, sy=1.05,
          decal={'rat': (-1, 0)})),
]

# Le dash : il fonce ventre en avant, en rebondissant.
DASH = [
    (0, P({'torse': -6, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': -4, 'tibia_l': 16},
          bras('l', 130, 100, -6), bras('p', 150, 120, -6), y=2, sx=1.1, sy=.9)),
    (.25, P({'torse': -10, 'tete': 8, 'cuisse_p': -40, 'tibia_p': 40, 'cuisse_l': 30, 'tibia_l': 30, 'rat': -16},
            bras('l', 160, 150, -10), bras('p', 170, 160, -10), rot=-2, x=5, y=-3, sx=1.06, sy=.96)),
    (.6, P({'torse': -8, 'tete': 6, 'cuisse_p': -30, 'tibia_p': 34, 'cuisse_l': 24, 'tibia_l': 26, 'rat': -12},
           bras('l', 156, 146, -8), bras('p', 166, 156, -8), x=5, y=1, sx=1.08, sy=.93)),
    (1, P({'torse': -2}, *REPOS, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 30, -20), jambes=.85, vivant=vivant, dash=DASH, attente=ATTENTE,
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
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'mache'), (.25, 'normale'), (.5, 'mache'), (.75, 'normale')]
ANIMS['attente_tenir']['tete'] = [(0, 'mache'), (.25, 'normale'), (.5, 'mache'), (.75, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'mache'), (.25, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.35, 'aspire')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
