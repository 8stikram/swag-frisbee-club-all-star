# -*- coding: utf-8 -*-
# LUMINAE HD, v4 (17/12/2026, refaite à zéro) — chapitre 8, « Forgotten
# World ». Alliée du héros tout le chapitre (la fille d'Umbra, d'où ses
# cheveux d'argent). Création originale. Dessin ET fiche d'animation dans ce
# même fichier (lu par hd_anim.py, qui sort js/render/hd/donnees/luminae.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80), posé sur le
# GABARIT COMMUN du roster HD (Leon, Sora, Naruto, le gardien) : la tête au
# même endroit et à la même taille (le crâne en x 22-41, y 8-28 du 64x80),
# les épaules à y = 32, le bassin à 48, les genoux à 60, les chevilles à 73.
#   - la tête construite comme les leurs (contour, mâchoire, oreille, place
#     des yeux, du nez, de la bouche) ; les cheveux ARGENTÉS, la frange
#     au-dessus des sourcils, la longue chevelure dans le dos ; les yeux
#     violets aux cils marqués ; la bouche FERMÉE au repos ;
#   - la veste courte blanche liserée d'or sur un corsage indigo, la jupe
#     plissée indigo ourlée d'or, la CAPE sur l'épaule lointaine, les bas
#     sombres, les bottes blanches à revers d'or ;
#   - UNE SEULE AILE de lumière dans le dos ;
#   - la LAME-CLÉ de lumière dans la main lointaine (garde en soleil, le bout
#     découpé en panneton) ; le petit DISQUE DE LUMIÈRE au bout de l'index.
# Deux visages : « normale » (bouche fermée) et « crie ».
# Ses gestes :
#   - à l'attente elle fait TOURNER son disque sur l'index levé ;
#   - le lancer : une PICHENETTE ; la charge : la lame-clé levée ;
#   - le dash : un glissé léger, l'aile ouverte.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

PEAU = ('#fff0e4', '#f6cfb4', '#dca88c', '#ad7a64', '#4e2a1c')
ARGENT = ('#ffffff', '#dfe4f0', '#aab2c8', '#6e7894', '#2a3048')
BLANC = ('#ffffff', '#f2f0f8', '#cfcde0', '#9a98b4', '#3a3852')
OR = ('#fff8c8', '#ffd860', '#e8a82a', '#a8700e', '#4a2e04')
INDIGO = ('#8a8cf0', '#4a4ab8', '#383896', '#262670', '#0c0c2a')
NUIT = ('#6a6c9a', '#30324e', '#24263e', '#1a1a2e', '#08080e')
LUMIERE = ('#ffffff', '#fffbe0', '#ffe9a0', '#f2c454', '#8a5a10')
AMBRE = ('#d8ccff', '#8a6af0', '#6446c8', '#33208a', '#0e0628')

MAT = {
    'aile': ton(*LUMIERE, seuils=(.3, .62, .88), groupe='aile'),
    'cape': ton(*INDIGO, seuils=(.26, .56, .84), groupe='cape'),
    'cheveuxB': ton(*ARGENT, seuils=(.3, .6, .86), groupe='cheveuxB'),
    'brasB': ton(*BLANC, seuils=(.3, .62, .88), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'lame': ton(*LUMIERE, seuils=(.3, .62, .88), groupe='lame'),
    'garde': ton(*OR, separe=False),
    'jambeB': ton(*NUIT, seuils=(.3, .6, .86), groupe='jambeB'),
    'bottesB': ton(*BLANC, seuils=(.3, .62, .88), groupe='bottesB'),
    'jambeA': ton(*NUIT, seuils=(.26, .58, .86), groupe='jambeA'),
    'bottesA': ton(*BLANC, seuils=(.26, .6, .88), groupe='bottesA'),
    'or': ton(*OR, separe=False),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'jupe': ton(*INDIGO, seuils=(.26, .58, .86), groupe='jupe'),
    'veste': ton(*BLANC, seuils=(.24, .58, .86), groupe='veste'),
    'visage': ton(*PEAU, separe=False),
    'cheveux': ton(*ARGENT, separe=False),
    'yeux': ton(*AMBRE, separe=False),
    'sourcil': ton('#8a8aa8', '#4a4a66', '#3a3a52', '#2a2a3e', '#101018', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'bouche': ton('#f0a0a0', '#c86070', '#9a3a4a', '#6a1e2c', '#2a0610', separe=False),
    'brasA': ton(*BLANC, seuils=(.26, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
    'disque': ton(*LUMIERE, separe=False),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

# le gabarit commun (en unités du 48x60 ; x 4/3 = pixels du 64x80)
BRAS = {'B': [(31.4, 24.2), (32.8, 31.2), (32.6, 37.4)],
        'A': [(16.2, 24.4), (14.2, 31.2), (14.6, 37.6)]}
JAMBE = {'B': [(27.2, 36.8), (27.4, 45.0), (27.6, 54.6)],
         'A': [(20.8, 36.8), (20.4, 45.0), (20.2, 54.8)]}

# La tête, au gabarit du roster (pixels du 64x80, coin en (22, 8)) :
# a/b/c/d les cheveux, N/J/K/L la peau, W y z 1 les yeux, 2 sourcils et cils,
# m la bouche, r le rose de la joue.
TETE_PX = ["       aaabbbbc     ",
           "     aabbbbbbbbcc   ",
           "    abbaabbbbbbbcc  ",
           "   abbabbbbbbbbbbcd ",
           "  abbabbbbbbbbbbbbcd",
           " abbabbbbbbbbbbbbbcd",
           " abbabbbcbbbbcbbbbcd",
           "abbabbbcbbbbbcbbbbcd",
           "abbabbbbbcbbbbcbbbcd",
           "abbabbbbcKbbJcbbJbcd",
           "abbabbbbKJJJJJJJJJcd",
           "abbabbcbKJJJJJJJJJcd",
           "abbcNcbbJ22JJJ222Jcd",
           "abbcNNcz11NKJ1z112c ",
           "abbcNNWyzzNKJWyzzKc ",
           "abbbNNNNNNNKJJJJJJc ",
           "abbbNNNNNNNNKJJJJLc ",
           "abbc NNNNNNNNKLJJ   ",
           "abbc JNNNNNNLLJL    ",
           "abbc  NNNNNJJK      ",
           "abc     NNNJK       "]
CRIE_PX = ["abbc JNNNNmmmmJL    ",
           "abbc  NNNNmrrmK     ",
           "abc     NNNmJK      "]


def botte(D, x, y, m):
    D.poly([(x - 2.4, y - 7.0), (x + 2.2, y - 7.0), (x + 2.4, y - 2.4), (x + 4.6, y - 1.2), (x + 4.8, y + 1.4),
            (x - 2.6, y + 1.4)], m)
    D.rect(x - 2.7, y - 7.6, x + 2.5, y - 6.2, 'or')
    D.rect(x - 2.6, y + .8, x + 4.8, y + 1.5, m + ':deep')
    D.trait([(x - 1.4, y - 5.6), (x - 1.4, y - 1.2)], .45, m + ':hi')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- l'aile unique, dans le dos : des plumes de lumière en éventail
    D.calque('Aile', 'Aile')
    for k, (a, l) in enumerate(((-145, 14.0), (-160, 15.4), (-175, 15.0), (-190, 13.2), (-205, 10.6))):
        r = math.radians(a)
        x0, y0 = 18.6, 25.6
        x1, y1 = x0 + l * math.cos(r), y0 + l * math.sin(r) * .82
        D.trait([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 - 1.2), (x1, y1)], 3.2 - k * .25, 'aile')
        D.trait([(x0 - 1, y0 - .4), ((x0 + x1) / 2, (y0 + y1) / 2 - 1.8), (x1 + 1.0, y1 - .4)], .6, 'aile:hi')
        D.trait([((x0 + x1) / 2, (y0 + y1) / 2 - .2), (x1 + .4, y1 + .6)], .45, 'aile:shade')
    D.poly(ellipse_pts(18.0, 25.0, 3.0, 2.4), 'aile')

    # ---- la cape sur l'épaule lointaine, qui tombe derrière
    D.calque('Cape', 'Cape')
    D.poly([(26.6, 22.4), (33.0, 23.0), (35.6, 30.6), (36.2, 40.4), (33.0, 42.0), (30.0, 40.6), (28.4, 30.0)],
           'cape')
    D.trait([(34.0, 26.0), (35.0, 40.0)], .5, 'cape:hi')
    D.trait([(31.4, 30.0), (31.8, 40.8)], .45, 'cape:deep')
    D.trait([(36.0, 31.6), (36.2, 40.4), (33.0, 42.0)], .5, 'or')

    # ---- la longue chevelure d'argent, dans le dos
    D.calque('Cheveux dos', 'Cheveux dos')
    D.poly([(16.6, 10.0), (18.6, 6.6), (24.0, 5.6), (26.0, 10.0), (23.0, 18.0), (22.4, 26.0), (21.0, 31.6),
            (17.6, 32.2), (16.0, 26.0), (15.8, 16.0)], 'cheveuxB')
    D.trait([(17.4, 16.0), (17.0, 30.0)], .45, 'cheveuxB:shade')
    D.trait([(19.6, 20.0), (19.4, 30.6)], .45, 'cheveuxB:shade')
    D.trait([(16.4, 14.0), (16.4, 24.0)], .5, 'cheveuxB:hi')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.6, 3.2), 'brasB')
    D.rect(31.0, 34.8, 34.4, 35.8, 'or')                                               # la manchette d'or
    D.poly(ellipse_pts(32.6, 38.0, 1.8, 1.8), 'mainB')

    # ---- la lame-clé de lumière : garde en soleil, longue lame, panneton
    D.calque('Lame', 'Lame')
    D.trait([(32.6, 37.6), (34.4, 41.0)], 1.2, 'garde:shade')                          # la poignée
    D.trait([(34.4, 41.0), (40.8, 54.8)], 3.0, 'lame')
    D.trait([(33.8, 41.6), (39.8, 54.4)], .7, 'lame:hi')
    D.trait([(35.6, 41.0), (41.6, 53.6)], .6, 'garde')
    D.poly([(39.6, 52.0), (41.8, 51.0), (42.6, 52.6), (41.8, 53.0), (42.2, 54.2), (41.0, 55.2)], 'lame')
    D.rect(40.2, 52.6, 40.8, 53.2, 'lame:deep')
    for k in range(8):                                                                 # le soleil de la garde
        a = math.radians(45 * k + 22)
        D.trait([(34.4, 41.0), (34.4 + 2.6 * math.cos(a), 41.0 + 2.6 * math.sin(a))], .6, 'garde')
    D.poly(ellipse_pts(34.4, 41.0, 1.6, 1.6), 'garde')
    D.poly(ellipse_pts(34.1, 40.7, .6, .6, 8), 'garde:hi')
    D.poly(ellipse_pts(32.6, 38.0, 1.8, 1.8), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.6, 3.0), 'jambeB')
    botte(D, 27.6, 58.0, 'bottesB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.0, 3.2), 'jambeA')
    botte(D, 20.2, 58.2, 'bottesA')

    # ---- le corps : corsage indigo, veste courte blanche liserée d'or, jupe
    D.calque('Corps', 'Corps')
    D.rect(22.4, 20.0, 26.2, 23.4, 'cou')
    D.trait([(22.6, 21.8), (26.0, 21.8)], .4, 'cou:shade')
    D.poly([(19.4, 36.0), (28.8, 35.8), (31.8, 43.0), (16.2, 43.2)], 'jupe')           # la jupe plissée
    for x in (19.0, 22.0, 25.0, 28.0):
        D.trait([(x + .6, 36.4), (x + .6 + (x - 24) * .22, 42.8)], .45, 'jupe:deep')
        D.trait([(x + 1.5, 36.4), (x + 1.5 + (x - 24) * .22, 42.6)], .35, 'jupe:hi')
    D.trait([(16.4, 42.6), (31.6, 42.4)], .55, 'or')
    D.poly([(19.6, 25.0), (28.6, 25.0), (27.8, 31.0), (28.4, 36.4), (19.8, 36.6), (20.4, 31.0)], 'jupe')  # le corsage
    D.trait([(24.0, 26.6), (24.0, 35.8)], .4, 'jupe:hi')
    D.poly([(16.6, 23.2), (21.0, 22.0), (23.0, 22.4), (22.0, 30.4), (18.0, 30.6), (17.0, 27.0)], 'veste')
    D.poly([(25.8, 22.4), (28.0, 22.0), (31.6, 23.2), (31.0, 27.0), (30.4, 30.4), (26.6, 30.6)], 'veste')
    D.poly([(21.0, 22.0), (23.0, 22.4), (22.6, 25.6), (20.6, 24.2)], 'veste:hi')        # les revers
    D.poly([(25.8, 22.4), (28.0, 22.0), (27.8, 24.2), (26.2, 25.6)], 'veste:shade')
    D.trait([(22.8, 22.6), (22.0, 30.4), (18.0, 30.6)], .5, 'or')                       # le liseré
    D.trait([(25.8, 22.6), (26.6, 30.6), (30.4, 30.4)], .5, 'or')
    D.trait([(16.8, 23.4), (21.0, 22.0)], .45, 'or')
    D.trait([(28.0, 22.0), (31.6, 23.2)], .45, 'or')
    D.trait([(19.8, 36.0), (28.6, 35.8)], .8, 'or')                                     # la ceinture d'or
    D.rect(23.2, 35.2, 25.0, 36.8, 'or:hi')
    D.trait([(18.4, 25.0), (18.8, 29.6)], .45, 'veste:shade')
    D.trait([(30.4, 24.6), (29.8, 29.6)], .45, 'veste:shade')
    D.poly([(26.8, 22.2), (32.0, 23.2), (30.2, 26.6), (27.2, 24.8)], 'cape')             # la cape agrafée
    D.poly(ellipse_pts(29.2, 24.2, 1.0, 1.0, 10), 'or')

    # ---- la tête, au gabarit du roster
    D.calque('Tête', 'Tête')
    cles = {'a': 'cheveux:hi', 'b': 'cheveux', 'c': 'cheveux:shade', 'd': 'cheveux:deep',
            'N': 'visage:hi', 'J': 'visage', 'K': 'visage:shade', 'L': 'visage:deep',
            'W': 'blanc', 'y': 'yeux:hi', 'z': 'yeux', '1': 'yeux:deep', '2': 'sourcil:deep',
            'm': 'bouche:deep', 'r': 'bouche', 'o': 'or', 'O': 'or:hi'}
    rows = TETE_PX if P['visage'] != 'crie' else TETE_PX[:18] + CRIE_PX
    D.motif(64, 22, 8, rows, cles)
    D.motif(64, 25, 11, ["oO", "oo"], cles)                                            # la barrette d'or

    # ---- le bras proche, le disque de lumière au bout de l'index
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.8, 3.4), 'brasA')
    D.trait([(15.8, 26.0), (14.8, 30.0)], .45, 'brasA:hi')
    D.rect(12.6, 35.0, 16.2, 36.0, 'or')
    D.poly(ellipse_pts(14.6, 38.2, 1.9, 1.9), 'mainA')
    D.trait([(14.2, 39.6), (13.8, 41.4)], .7, 'mainA')                                  # l'index tendu
    D.calque('Disque', 'Disque')
    D.poly(ellipse_pts(13.6, 43.2, 3.6, 1.9), 'disque:deep')
    D.poly(ellipse_pts(13.6, 43.0, 3.0, 1.5), 'disque:shade')
    D.poly(ellipse_pts(13.6, 42.8, 2.2, 1.0), 'disque')
    D.rect(11.8, 42.4, 12.8, 43.0, 'disque:hi')                                         # le reflet qui tourne
    D.rect(15.2, 43.2, 15.8, 43.6, 'disque:deep')
    return D


PARTIES = ['Aile', 'Cape', 'Cheveux dos', 'Bras lointain', 'Lame', 'Jambe lointaine', 'Jambe proche', 'Corps',
           'Tête', 'Bras proche', 'Disque']
DEVANT = ('Bras proche', 'Disque')


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'luminae:64x80:normale'
NOM_JS = 'LUMINAE_HD'
SORTIE = 'luminae-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 10}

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

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 60
TOUT = lambda x, y: True

PIECES = [
    ('aile',          'torse',        U((18.6, 25.6)), 'Aile',          TOUT),
    ('cape',          'torse',        U((29.6, 23.0)), 'Cape',          TOUT),
    ('cheveux',       'tete',         U((21.0, 14.0)), 'Cheveux dos',   TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('lame',          'bras_l_avant', MA_L,          'Lame',            TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 47.5),  'Corps',           TOUT),
    ('tete',          'torse',        (31.5, 27.5),  'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('disque',        'bras_p_avant', U((13.8, 41.4)), 'Disque',        TOUT),
]
RACINE = ('bassin', (32.0, 48.5))
# sa traînée : la lumière dorée de son aile
FANTOME = {'couleur': '#ffe9a0', 'force': .7, 'opacite': .4}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                      lambda n: n.startswith('bras_p') or n == 'disque')


def cache_permis(nom, devant):
    if nom == 'torse' and (devant.startswith('bras_p') or devant == 'disque'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'disque', 'bras_p_avant', 'bras_p_haut', 'lame'):
        return False
    return True


def vivant(nom, t):
    """L'aile qui respire, la cape et les cheveux qui flottent."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'aile': 4 * s, 'cape': 2 * s, 'cheveux': -1.5 * s}
    if nom.startswith('course'): return {'aile': 10 + 6 * math.sin(4 * math.pi * t), 'cape': 12, 'cheveux': 6,
                                         'lame': -10}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'aile': 22, 'cape': 24, 'cheveux': 10, 'lame': -20}
    if nom == 'charge': return {'aile': -10 * t}
    return {'aile': 4, 'cape': 4}


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
CAMPE = {'cuisse_p': -3, 'tibia_p': 2, 'cuisse_l': 4, 'tibia_l': -1}
DOIGT = bras('p', 95, -15)                        # l'avant-bras tendu devant, l'index pointé


def _c(**k):
    d = dict(CAMPE); d.update(k); return d


# L'attente : le disque de lumière qui TOURNE sur l'index levé (un tour par
# boucle, la clé t = 1 à 360° pour un raccord sans à-coup), la tête qui le
# suit, un petit balancement de hanche.
ATTENTE = []
for _i in range(9):
    _t = _i / 8
    _s = math.sin(2 * math.pi * _t)
    ATTENTE.append((_t, P(_c(tete=-6 + 2 * _s, torse=-1 + _s), DOIGT, bras('l', RL[0] - 4, RL[1] - 6),
                          {'disque': 360 * _t + 90}, decal={'torse': (0, 1 if _i in (2, 6) else 0)})))

# Le lancer : la pichenette, le disque part du bout des doigts.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': 8, 'tibia_p': 4, 'cuisse_l': -6, 'tibia_l': 4},
          bras('p', 150, 195, -8), bras('l', RL[0] + 10, RL[1] + 10, -8), {'disque': 40}, rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 4, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 16, 'tibia_l': 8},
           bras('p', 38, 18, 12), bras('l', RL[0] - 14, RL[1] - 24, 12), {'disque': -20}, rot=6, x=3)),
    (.65, P({'torse': 9, 'tete': 2, 'cuisse_p': -18, 'tibia_p': 10, 'cuisse_l': 13, 'tibia_l': 6},
            bras('p', 52, 48, 9), bras('l', RL[0] - 10, RL[1] - 18, 9), {'disque': -20}, rot=4, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : la lame-clé levée, le disque au doigt.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', -60, -100, -4), DOIGT, {'disque': 0}, rot=-2, y=1)),
]

# Le dash : un glissé léger, l'aile ouverte derrière.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': -4, 'tibia_l': 14},
          bras('l', 110, 90, 4), bras('p', 120, 100, 4), y=2, sx=1.04, sy=.95)),
    (.25, P({'torse': 10, 'tete': -6, 'cuisse_p': -34, 'tibia_p': 30, 'cuisse_l': 30, 'tibia_l': 30},
            bras('l', 150, 160, 14), bras('p', 160, 150, 14), rot=12, x=4, y=-3)),
    (.6, P({'torse': 8, 'tete': -6, 'cuisse_p': -30, 'tibia_p': 28, 'cuisse_l': 26, 'tibia_l': 26},
           bras('l', 148, 158, 12), bras('p', 158, 148, 12), rot=10, x=5, y=-2)),
    (1, P({'torse': 2}, *REPOS, rot=3, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1.0, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-2)
ANIMS['attente']['images'] = 8
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'crie')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_p_avant', U((14.2, 40.0)), 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
