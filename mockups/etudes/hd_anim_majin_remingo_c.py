# -*- coding: utf-8 -*-
# MAJIN REMINGO HD — PROPOSITION C « le colosse piloté » (18/12/2026).
# Chapitre 9, le cuistot de l'Hydre d'Umbra. APERÇU SEULEMENT : pas
# enregistré dans persos-hd.js, pas exporté. Création originale en parodie :
#   - le CUISTOT DINGO d'abord : l'AIR AHURI (les yeux ronds qui ne
#     regardent pas du même côté, la dent qui dépasse, la langue pendante),
#     l'immense toque molle qui retombe en arrière, le tablier à carreaux
#     rouges, les gros gants de cuisine, les sabots de cuisine ;
#   - MAJIN BOO : la peau de caoutchouc (ici mauve), le gros ventre, la
#     ceinture noire à boucle d'or, le pantalon bouffant (moutarde), les
#     trous sur le crâne, l'antenne ;
#   - RÉMY : bien en vue, DEBOUT sur le front avec sa mini-toque, qui tient
#     l'antenne de Boo comme un MANCHE À BALAI : c'est lui qui pilote ;
#   - KIRBY : les joues qui se gonflent quand il mâche, la gueule qui
#     s'ouvre en grand pour aspirer.
# Parti pris : la silhouette d'un colosse VOÛTÉ, large d'épaules, les bras
# longs qui pendent jusqu'aux genoux, la tête en avant, la toque en arrière ;
# palette mauve, rouge à carreaux, moutarde.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60). Dessin ET fiche
# d'animation dans ce même fichier (lu par hd_anim.py).
# Trois visages : « normale » (l'air ahuri), « mache » (les joues pleines,
# les miettes) et « aspire » (la gueule grande ouverte).
# Ses gestes :
#   - à l'attente il se BALANCE d'un pied sur l'autre comme un gorille, les
#     gros bras en balancier lourd ; le rat donne des coups de manche et la
#     tête suit, en retard ;
#   - le lancer : un lancer de bowling par en dessous, le bras qui part loin
#     derrière puis remonte devant, tout le corps qui suit ;
#   - la charge : il se campe, les bras écartés, il gonfle et aspire ;
#   - le dash : il galope en avant, penché, sur les poings.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

MAUVE = ('#f4d4f6', '#d790dc', '#b86cc4', '#8a4a9c', '#36184a')
ROUGE = ('#ff9a8a', '#e23a3a', '#b42430', '#78141e', '#2e0408')
BLANC = ('#ffffff', '#f4f1f6', '#d8d0e0', '#aa9ebc', '#463a58')
MOUTARDE = ('#fff0a4', '#e8c242', '#c89a22', '#94680e', '#3a2804')
BOIS = ('#e8b878', '#b47a3a', '#8c5a24', '#5e3a12', '#241404')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
RAT = ('#d6d8e4', '#9a9cb2', '#787a92', '#55566c', '#1e1e2c')

MAT = {
    'brasB': ton(*MAUVE, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*ROUGE, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*MOUTARDE, seuils=(.26, .58, .86), groupe='jambeB'),
    'sabotB': ton(*BOIS, seuils=(.3, .62, .88), groupe='sabotB'),
    'jambeA': ton(*MOUTARDE, seuils=(.24, .56, .84), groupe='jambeA'),
    'sabotA': ton(*BOIS, seuils=(.3, .62, .88), groupe='sabotA'),
    'toque': ton(*BLANC, seuils=(.24, .56, .84), groupe='toque'),
    'corps': ton(*MAUVE, seuils=(.22, .56, .84), groupe='corps'),
    'tablier': ton(*BLANC, seuils=(.26, .58, .86), groupe='tablier'),
    'carreau': ton(*ROUGE, seuils=(.26, .58, .86), groupe='tablier'),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'or': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*MAUVE, seuils=(.22, .56, .84), groupe='tete'),
    'antenne': ton(*MAUVE, seuils=(.3, .6, .86), groupe='antenne'),
    'rat': ton(*RAT, seuils=(.28, .6, .86), groupe='rat'),
    'museau': ton('#ffb0c8', '#ff6a96', '#f04a7e', '#c8305e', '#5a0a24', separe=False),
    'joue': ton('#ffb0c8', '#ff6a96', '#f04a7e', '#c8305e', '#5a0a24', separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'langue': ton('#ffb0c8', '#ff6a96', '#f04a7e', '#c8305e', '#5a0a24', separe=False),
    'brasA': ton(*MAUVE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*ROUGE, seuils=(.28, .6, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'mache': dict(visage='mache'), 'aspire': dict(visage='aspire')}

BRAS = {'B': [(30.0, 27.6), (36.2, 35.2), (38.6, 43.0)],
        'A': [(12.4, 27.8), (8.4, 36.6), (9.0, 44.8)]}
JAMBE = {'B': [(27.4, 45.0), (29.4, 50.4), (29.8, 55.6)],
         'A': [(18.4, 45.0), (17.0, 50.6), (17.6, 55.8)]}
TETE = (31.8, 24.4)


def gant(D, x, y, m, k=1.0):
    """Le gros gant de cuisine matelassé, le revers blanc."""
    D.poly(ellipse_pts(x, y + .6, 3.6 * k, 3.4 * k), m)
    D.poly(ellipse_pts(x + 2.8 * k, y - .4, 1.4 * k, 1.8 * k), m)                       # le pouce
    D.rect(x - 3.0 * k, y - 3.8 * k, x + 3.0 * k, y - 2.0 * k, 'tablier')
    D.trait([(x - 3.0 * k, y - 2.0 * k), (x + 3.0 * k, y - 2.0 * k)], .4, 'tablier:shade')
    D.trait([(x - 2.2, y + .4), (x + 1.8, y - .4)], .35, m + ':shade')                 # les piqûres
    D.trait([(x - 2.0, y + 2.2), (x + 2.0, y + 1.4)], .35, m + ':shade')
    D.poly(ellipse_pts(x - 1.2, y - .6, 1.1, .8, 8), m + ':hi')


def sabot(D, x, y, m):
    """Le sabot de cuisine, rond du bout."""
    D.poly([(x - 3.0, y - 3.0), (x + 2.4, y - 3.2), (x + 5.6, y - 1.4), (x + 6.0, y + 1.0), (x - 3.4, y + 1.0)], m)
    D.rect(x - 3.4, y + .4, x + 6.0, y + 1.8, m + ':deep')
    D.poly(ellipse_pts(x + 2.6, y - 1.8, 1.4, .6, 8), m + ':hi')


def bouffant(D, x, m):
    """La jambe du pantalon bouffant moutarde."""
    D.poly(ellipse_pts(x, 49.4, 5.6, 5.4), m)
    D.poly([(x - 2.4, 52.8), (x + 2.4, 52.8), (x + 2.2, 55.4), (x - 2.2, 55.4)], m)
    D.trait([(x - 2.4, 46.6), (x - 1.0, 52.6)], .4, m + ':shade')
    D.trait([(x + 1.8, 46.0), (x + 2.8, 51.8)], .4, m + ':shade')


def damier(u, v):
    """Les carreaux rouges du tablier."""
    return 'carreau' if (int(u / 2) + int(v / 2)) % 2 else 'tablier'


def tache(D, cx, cy, rx, ry, m):
    """Une ellipse posée en retouche (en unités) : elle ne coupe pas le modelé
    de la tête, qui reste rond derrière les joues et la gueule."""
    pts = []
    for y in range(int((cy - ry) * 2) - 1, int((cy + ry) * 2) + 2):
        for x in range(int((cx - rx) * 2) - 1, int((cx + rx) * 2) + 2):
            u, w = (x + .5) / 2, (y + .5) / 2
            if ((u - cx) / rx) ** 2 + ((w - cy) / ry) ** 2 <= 1: pts.append((x, y, m))
    D.px(96, pts, sur=('tete', 'gueule', 'langue', 'blanc', 'joue', 'oeil'))


def visage(D, v):
    """Le visage ahuri, en pixels du 96 x 120, tourné vers la droite."""
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'tete:deep', 'r': 'gueule', 't': 'blanc', 'l': 'langue',
         'L': 'langue:shade', 'c': 'joue', 'C': 'joue:hi', 's': 'tete:shade', 'h': 'tete:hi'}
    if v == 'aspire':
        D.motif(96, 56, 40, ["kkk       kk ",
                             "   kk    kk  ",
                             "     k  k    ",
                             "   kk    kk  ",
                             "kkk        k "], k)
    else:
        # les deux yeux ronds qui ne regardent pas du même côté
        mi = v == 'mache'
        D.motif(96, 55, 37, ["   sssss      ssss  ",
                             "  wwwwwww    wwwww  ",
                             " wwwwwwwww  wwwwwww ",
                             " wwwwwwwww  wwwwkkw ",
                             " wwwwwwwww  wwwwkkw ",
                             " wwwwwwwww  wwwwwww ",
                             " wkkwwwwww   wwwww  ",
                             " wkkwwwwww          ",
                             "  wwwwwww           ",
                             "   wwwww            "] if not mi else
                            ["                    ",
                             "                    ",
                             "  sssssss    sssss  ",
                             " sbbbbbbbs  sbbbbbs ",
                             " wwwwwwwww  wwwwkkw ",
                             " wwwwwwwww  wwwwwww ",
                             " wkkwwwwww   wwwww  ",
                             " wkkwwwwww          ",
                             "  wwwwwww           ",
                             "   wwwww            "], k)
    if v == 'normale':
        # la bouche ouverte de travers, la dent qui dépasse, la langue qui pend
        D.motif(96, 56, 50, ["  bbbbbbbbbbbbbb  ",
                             " brrrrrrrrrrrrrrb ",
                             " brttrrrrrrrrrrb  ",
                             "  brtrrrllllrrb   ",
                             "   bbrrllllllb    ",
                             "     bblLlllb     ",
                             "        llll      ",
                             "         ll       "], k)
        D.motif(96, 50, 49, [" cc  ", "cCcc ", "cccc ", " cc  "], k)
    elif v == 'mache':
        # les joues de Kirby pleines à craquer, les miettes
        tache(D, 29.0, 27.6, 3.0, 2.6, 'joue:base')
        tache(D, 28.2, 26.8, 1.0, .7, 'joue:hi')
        tache(D, 37.2, 27.2, 1.4, 2.0, 'joue:base')
        D.motif(96, 62, 53, [" bbb bbb ", "b   b   b", "  s      "], k)
        D.motif(96, 78, 56, ["h ", "  ", " h", "  ", "h "], k)
    else:
        tache(D, 33.6, 28.2, 5.0, 4.6, 'tete:deep')
        tache(D, 33.6, 28.2, 4.6, 4.2, 'gueule:base')
        tache(D, 33.2, 30.2, 2.8, 1.6, 'langue:base')
        tache(D, 33.6, 24.8, 3.0, .45, 'blanc:base')
        tache(D, 27.6, 26.8, 2.2, 1.8, 'joue:base')


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.0, 4.6), 'brasB')
    gant(D, 38.8, 45.0, 'gantB', .95)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    bouffant(D, JAMBE['B'][1][0], 'jambeB')
    sabot(D, 29.8, 58.2, 'sabotB')
    D.calque('Jambe proche', 'Jambe proche')
    bouffant(D, JAMBE['A'][1][0], 'jambeA')
    sabot(D, 17.6, 58.4, 'sabotA')

    # ---- la toque immense et molle, qui retombe en arrière sur le dos
    D.calque('Toque', 'Toque')
    D.poly(ellipse_pts(15.6, 12.6, 6.6, 5.4), 'toque')
    D.poly(ellipse_pts(9.4, 17.4, 4.6, 4.4), 'toque')
    D.poly(ellipse_pts(22.4, 10.0, 5.4, 4.6), 'toque')
    D.poly([(10.4, 13.0), (27.0, 9.6), (31.0, 15.6), (14.0, 21.0), (7.0, 20.2)], 'toque')
    D.poly(ellipse_pts(19.4, 8.0, 2.6, 1.4), 'toque:hi')
    D.poly(ellipse_pts(12.6, 10.4, 1.6, 1.0), 'toque:hi')
    for a, b in (((27.0, 15.0), (21.0, 7.6)), ((24.6, 16.4), (14.0, 9.4)), ((21.6, 18.2), (8.0, 14.6)),
                 ((19.0, 19.6), (7.4, 20.0))):                                            # les plis mous
        D.trait([a, b], .5, 'toque:shade')
    D.trait([(6.2, 19.6), (12.0, 21.4), (20.0, 19.4)], .7, 'toque:deep')

    # ---- le gros corps voûté : la bosse des épaules, la panse, le tablier
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(20.6, 30.4, 12.4, 10.6), 'corps')
    D.poly(ellipse_pts(24.0, 38.0, 11.4, 8.2), 'corps')
    D.poly(ellipse_pts(13.2, 25.6, 3.2, 2.4), 'corps:hi')
    D.poly([(13.4, 42.0), (35.0, 42.0), (34.6, 47.0), (13.8, 47.0)], 'jambeA')              # le fond du pantalon
    D.poly([(23.4, 28.4), (31.8, 30.0), (35.2, 36.4), (35.0, 45.8), (24.4, 46.6), (21.8, 37.4)], damier)
    D.trait([(23.6, 28.6), (24.4, 25.6)], .8, 'tablier:shade')                            # la bride
    D.trait([(13.4, 42.2), (35.0, 42.4)], 2.4, 'ceinture')
    D.rect(28.4, 40.8, 32.4, 44.0, 'or')                                                  # la boucle
    D.rect(29.4, 41.6, 31.4, 43.2, 'ceinture')
    D.trait([(14.0, 41.4), (27.6, 41.4)], .4, 'ceinture:hi')

    # ---- la tête en avant : les trous de Boo, l'air ahuri, l'antenne
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 7.4, 6.8), 'tete')
    D.poly(ellipse_pts(cx - 3.8, cy - 4.0, 2.0, 1.2), 'tete:hi')
    D.poly(ellipse_pts(cx - 6.0, cy + .4, .6, .6, 8), 'tete:deep')                        # les trous de Boo
    D.poly(ellipse_pts(cx - 6.2, cy + 2.4, .5, .5, 8), 'tete:deep')
    visage(D, v)
    # le bandeau de la toque, posé sur le crâne
    D.poly([(24.6, 16.6), (31.6, 15.2), (37.6, 16.2), (37.4, 19.8), (31.6, 18.8), (24.8, 20.4)], 'toque')
    D.trait([(24.8, 17.0), (31.6, 15.6), (37.4, 16.6)], .5, 'toque:deep')
    for x in (27.0, 30.0, 33.0, 36.0):
        D.trait([(x, 17.4), (x, 19.0)], .4, 'toque:shade')

    # ---- Rémy debout sur le front, à sa mini-toque, qui tient l'antenne
    #      de Boo comme un manche à balai
    D.calque('Rat', 'Rat')
    D.trait([(36.4, 17.0), (37.0, 12.4)], 1.8, 'antenne')                                # le manche
    D.poly(ellipse_pts(37.2, 11.0, 1.7, 1.7, 14), 'antenne')                             # la boule du manche
    D.poly(ellipse_pts(36.6, 10.4, .6, .5, 8), 'antenne:hi')
    D.trait([(30.0, 15.4), (27.2, 14.8), (26.0, 12.6)], .7, 'museau:shade')               # la queue
    D.poly(ellipse_pts(32.0, 13.0, 2.0, 2.6), 'rat')                                       # le corps
    D.poly(ellipse_pts(32.8, 13.8, 1.0, 1.6), 'rat:hi')                                    # le ventre clair
    D.trait([(31.0, 15.0), (30.8, 16.2)], .8, 'rat:shade')                                 # les pattes
    D.trait([(33.0, 15.0), (33.2, 16.2)], .8, 'rat:shade')
    D.poly(ellipse_pts(33.0, 9.6, 2.4, 2.0), 'rat')                                        # la tête
    D.poly([(34.6, 8.6), (37.4, 9.8), (34.8, 11.0)], 'rat')                                # le museau
    D.poly(ellipse_pts(37.4, 9.8, .55, .55, 8), 'museau')
    D.poly(ellipse_pts(31.0, 8.0, 1.5, 1.5, 12), 'rat')                                    # l'oreille
    D.poly(ellipse_pts(31.1, 8.1, .8, .8, 10), 'museau')
    D.motif(96, 67, 18, ["kw", "kk"], {'k': 'oeil', 'w': 'blanc'})
    D.trait([(33.6, 12.0), (35.8, 12.4)], .8, 'rat')                                       # le bras sur le manche
    D.poly(ellipse_pts(36.0, 12.4, .7, .7, 8), 'museau')
    # la mini-toque de Rémy
    D.poly(ellipse_pts(32.4, 5.4, 2.0, 1.6), 'toque')
    D.poly(ellipse_pts(34.0, 5.8, 1.4, 1.2), 'toque')
    D.rect(30.8, 5.8, 34.8, 7.6, 'toque')
    D.trait([(30.8, 7.4), (34.8, 7.4)], .4, 'toque:deep')

    # ---- le bras proche, long et lourd, le gant de cuisine
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.4, 5.0), 'brasA')
    D.trait([(11.4, 29.4), (8.8, 35.4)], .6, 'brasA:hi')
    gant(D, 9.2, 46.4, 'gantA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Toque', 'Corps', 'Tête', 'Rat', 'Bras proche']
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
CLE = 'majin_remingo_c:96x120:normale'
NOM_JS = 'MAJIN_REMINGO_C_HD'
SORTIE = 'majin_remingo_c-hd-anim.donnees.js'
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
GENOU = 101
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((22.6, 44.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((28.0, 28.0)), 'Tete',            TOUT),
    ('toque',         'tete',         U((26.0, 17.6)), 'Toque',           TOUT),
    ('rat',           'tete',         U((34.0, 16.6)), 'Rat',             TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((22.6, 44.0)))
# sa traînée : le mauve du caoutchouc
FANTOME = {'couleur': '#d790dc', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Toque', 'toque')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'toque') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


def vivant(nom, t):
    """La toque molle qui ballotte derrière lui."""
    if nom.startswith('course'): return {'toque': 6 + 5 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'toque': 14}
    if nom == 'etourdi': return {'toque': 10 * math.sin(2 * math.pi * t)}
    return {}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def balance(i):
    """L'image i (sur 8) du balancement de gorille : le poids qui passe d'un
    pied sur l'autre, les gros bras en balancier lourd (en retard sur le
    corps), la tête qui suit encore plus tard, le rat qui donne des coups de
    manche, la toque molle qui ballotte."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    r = math.sin(2 * math.pi * (t - .15))            # les bras, en retard
    h = math.sin(2 * math.pi * (t - .3))             # la tête, encore plus
    pp, pl = max(0, s), max(0, -s)                   # la jambe qui porte
    q = {'torse': 3 * s, 'tete': -4 * h, 'toque': 6 * h, 'rat': -10 * math.sin(4 * math.pi * t),
         'cuisse_p': -6 * pl, 'tibia_p': 10 * pl, 'cuisse_l': -6 * pp, 'tibia_l': 10 * pp}
    return P(q, bras('l', RL[0] - 12 * r, RL[1] - 16 * r), bras('p', RP[0] - 12 * r, RP[1] - 16 * r),
             rot=2 * s, x=.6 * s, y=.5 * abs(s))


ATTENTE = [(i / 8, balance(i)) for i in range(8)]

# Le lancer : par en dessous, comme une boule de bowling ; le bras part loin
# derrière, puis remonte devant, tout le corps qui suit.
LANCER = [
    (0, P({'torse': -10, 'tete': 6, 'toque': 10, 'cuisse_p': 14, 'tibia_p': 8, 'cuisse_l': -14, 'tibia_l': 20},
          bras('l', 150, 120, -10), bras('p', 60, 70, -10), rot=-6, x=-2, y=1)),
    (.3, P({'torse': 14, 'tete': -10, 'toque': -6, 'rat': -16, 'cuisse_p': -26, 'tibia_p': 16, 'cuisse_l': 22,
            'tibia_l': 10}, bras('l', -20, -40, 14), bras('p', 150, 140, 14), rot=10, x=4, y=-1)),
    (.62, P({'torse': 12, 'tete': -6, 'toque': -2, 'rat': -8, 'cuisse_p': -22, 'tibia_p': 14, 'cuisse_l': 18,
             'tibia_l': 8}, bras('l', 0, -10, 12), bras('p', 140, 130, 12), rot=8, x=4)),
    (1, P({}, *REPOS)),
]

# La charge : il se campe, les bras écartés, il gonfle et aspire.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -10, 'tete': -10, 'toque': 14, 'rat': 14, 'cuisse_p': -16, 'tibia_p': 24, 'cuisse_l': 14,
           'tibia_l': 20}, bras('l', -40, -70, -10), bras('p', 200, 230, -10), rot=-4, y=3, sx=1.1, sy=1.02)),
]

# Le dash : il galope en avant, penché, sur les poings.
DASH = [
    (0, P({'torse': 8, 'cuisse_p': -14, 'tibia_p': 24, 'cuisse_l': -6, 'tibia_l': 20},
          bras('l', 70, 80, 8), bras('p', 80, 90, 8), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 16, 'tete': -16, 'toque': 18, 'rat': -14, 'cuisse_p': -30, 'tibia_p': 34, 'cuisse_l': 22,
             'tibia_l': 30}, bras('l', 60, 80, 16), bras('p', 75, 90, 16), rot=12, x=5, y=2)),
    (.6, P({'torse': 14, 'tete': -12, 'toque': 14, 'rat': -10, 'cuisse_p': -24, 'tibia_p': 28, 'cuisse_l': 18,
            'tibia_l': 24}, bras('l', 66, 84, 14), bras('p', 80, 94, 14), rot=10, x=5, y=1)),
    (1, P({'torse': 4}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 20, -30), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-6)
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
ANIMS['attente']['tete'] = [(0, 'normale'), (.5, 'mache')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale'), (.5, 'mache')]
ANIMS['lancer']['tete'] = [(0, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.35, 'aspire')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
