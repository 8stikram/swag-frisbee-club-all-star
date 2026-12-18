# -*- coding: utf-8 -*-
# BOMB-USOPRAT HD — PROPOSITION A « la bombe menteuse » (18/12/2026).
# Chapitre 9, le canonnier de l'Hydre d'Umbra (sa salle : l'arsenal).
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale en parodie :
#   - BOB-OMB d'abord : tout le perso est une grosse BOMBE noire ronde sur
#     deux petits pieds, les deux yeux ovales blancs, le culot gris sur le
#     dessus, la grosse CLÉ dorée plantée dans le dos (elle tourne) ;
#   - USOPP : le LONG NEZ qui sort de la bombe, le grand sourire de menteur,
#     les cheveux noirs frisés qui dépassent du BANDANA (ici violet d'Umbra,
#     noué derrière), la SALOPETTE brune enfilée sur la bombe, la fronde
#     dans la main ;
#   - BOMBERMAN : l'antenne et sa BOULE ROSE plantée dans le culot (c'est la
#     mèche), les gros GANTS roses ;
#   - JUNKRAT : la boule rose est EN FEU (ses cheveux en flammes), et la
#     JAMBE DE BOIS.
# Parti pris : la silhouette la plus ronde et la plus basse des trois, tout
# tient dans la bombe ; palette noir, rose, brun, le violet du bandana.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60). Le visage est sur la
# bombe : la bombe est la pièce « torse », tirée du calque « Tête ».
# Trois visages : « normale » (le sourire en coin), « ment » (les yeux
# mi-clos, très content de son mensonge) et « peur » (les yeux exorbités,
# la bouche qui tremble : il va exploser).
# Ses gestes :
#   - à l'attente il se DANDINE d'un pied sur l'autre (le pas de Bob-omb), la
#     clé qui tourne dans le dos, la flamme qui danse ;
#   - le lancer : il se renverse en arrière puis jette tout le corps en avant ;
#   - la charge : il GONFLE, les yeux exorbités, sur la pointe du pied ;
#   - le dash : il part en FUSÉE, couché en avant, la flamme qui file derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

BOMBE = ('#8a8cac', '#34323f', '#26242f', '#1a1822', '#06050a')
GRIS = ('#e8e8f0', '#a8a8bc', '#82829a', '#5a5a72', '#1e1e2c')
ROSE = ('#ffd6ea', '#ff7cb8', '#e8589c', '#b03a78', '#4a0a2c')
BRUN = ('#d8a070', '#9a6234', '#7c4a22', '#563014', '#1e0e04')
PEAU = ('#f0c898', '#c88a58', '#a86c40', '#7c4a28', '#2e1608')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
FEU = ('#fffbd0', '#ffd23a', '#ff8a1e', '#e0401a', '#5a0e04')
BOIS = ('#f0c890', '#c8884a', '#a0662e', '#6e4218', '#2a1606')

MAT = {
    'cle': ton(*OR, seuils=(.3, .6, .86), groupe='cle'),
    'brasB': ton(*BOMBE, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*ROSE, seuils=(.3, .62, .88), groupe='gantB'),
    'bois': ton(*BOIS, seuils=(.3, .62, .88), groupe='jambeB'),
    'ferrure': ton(*GRIS, separe=False),
    'piedA': ton(*ROSE, seuils=(.28, .6, .86), groupe='piedA'),
    'bombe': ton(*BOMBE, seuils=(.18, .5, .8), groupe='bombe'),
    'culot': ton(*GRIS, seuils=(.3, .6, .86), groupe='culot'),
    'salopette': ton(*BRUN, seuils=(.26, .58, .86), groupe='salopette'),
    'bouton': ton(*OR, separe=False),
    'bandana': ton(*VIOLET, seuils=(.26, .58, .86), groupe='bandana'),
    'frisure': ton('#8a7a9a', '#3e3446', '#2e2636', '#1e1826', '#08060c', seuils=(.3, .62, .88), groupe='frisure'),
    'nez': ton(*PEAU, seuils=(.3, .62, .88), groupe='nez'),
    'antenne': ton(*GRIS, separe=False),
    'boule': ton(*ROSE, seuils=(.3, .62, .88), groupe='boule'),
    'feu': ton(*FEU, separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#ecebf4', GRIS[1], GRIS[4], separe=False),
    'gueule': ton('#ff8a8a', '#6a1420', '#4a0a14', '#2a0408', '#000000', separe=False),
    'langue': ton(*ROSE, separe=False),
    'fronde': ton(*BOIS, seuils=(.3, .6, .86), groupe='fronde'),
    'elastique': ton(*ROSE, separe=False),
    'brasA': ton(*BOMBE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*ROSE, seuils=(.28, .6, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'ment': dict(visage='ment'), 'peur': dict(visage='peur')}

BRAS = {'B': [(35.8, 38.0), (39.0, 42.0), (40.0, 46.0)],
        'A': [(12.6, 38.4), (9.8, 42.4), (9.6, 46.4)]}
CENTRE = (24.0, 35.0, 13.6)
PIED_A = (19.0, 57.4)
JAMBE_B = [(29.6, 47.0), (30.4, 58.8)]


def gant(D, x, y, m, k=1.0):
    """Le gros gant rose de Bomberman, le pouce levé."""
    D.poly(ellipse_pts(x, y, 2.6 * k, 2.4 * k), m)
    D.poly(ellipse_pts(x + 1.8 * k, y - 1.4 * k, 1.0 * k, 1.3 * k, 10), m)
    D.trait([(x - 2.4 * k, y - 1.6 * k), (x + 1.0 * k, y - 2.2 * k)], .5, m + ':shade')
    D.poly(ellipse_pts(x - .8, y - .5, .9, .6, 8), m + ':hi')


def visage(D, v):
    """Le visage sur la bombe, en pixels du 96 x 120, tourné vers la droite."""
    k = {'k': 'oeil', 'w': 'blanc', 'W': 'blanc:shade', 'r': 'gueule', 'l': 'langue', 't': 'blanc',
         'b': 'bombe:deep', 'f': 'frisure'}
    if v == 'peur':
        D.motif(96, 51, 49, ["  www      www  ",
                             " wwwwww   wwwwww",
                             "wwwwwwww wwwwwww",
                             "wwwkkwww wwwkkww",
                             "wwwkkwww wwwkkww",
                             "wwwwwwww wwwwwww",
                             "wwwwwwww wwwwwww",
                             "Wwwwwwww wwwwwwW",
                             " WWWWWW   WWWWW "], k)
    elif v == 'ment':
        D.motif(96, 52, 52, ["kkkkkkk   kkkkk",
                             "wwwwwww   wwwww",
                             "wwwwkkw   wwwkk",
                             "wwwwkkw   wwwkk",
                             "Wwwwwww   wwwwW",
                             " WWWWW     WWW "], k)
    else:
        # les yeux de Bob-omb : deux grands ovales blancs, la pupille en
        # trait vertical, plus les sourcils fourbes d'Usopp
        D.motif(96, 51, 46, ["fff        ff  ",
                             " ffff    fff   ",
                             "  www    www   ",
                             " wwwww  wwwww  ",
                             "wwwwwww wwwwww ",
                             "wwwwkkw wwwkkw ",
                             "wwwwkkw wwwkkw ",
                             "wwwwkkw wwwkkw ",
                             "wwwwkkw wwwkkw ",
                             "wwwwwww wwwwww ",
                             "Wwwwwww wwwwwW ",
                             " WWWWW   WWWW  "], k)
    if v == 'peur':
        D.motif(96, 54, 69, ["  r   r   r  ",
                             " rlr rlr rlr ",
                             "rl  rl  rl  r",
                             "r    r   r   "], k)
    elif v == 'ment':
        D.motif(96, 55, 69, ["b         b",
                             " rttttttttr",
                             "  rrrrrrrr ",
                             "    bbbb   "], k)
    else:
        D.motif(96, 54, 69, ["b           ",
                             "brttttttttrb",
                             " rrrrrrlllr ",
                             "   rrrrrr   "], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- la clé dorée plantée dans le dos (elle tourne)
    D.calque('Clé', 'Clé')
    D.rect(6.6, 33.8, 11.4, 36.0, 'cle')
    D.poly(ellipse_pts(4.4, 30.8, 2.6, 3.0), 'cle')
    D.poly(ellipse_pts(4.4, 39.0, 2.6, 3.0), 'cle')
    D.rect(3.2, 32.6, 5.6, 37.2, 'cle')
    D.poly(ellipse_pts(4.4, 30.8, 1.0, 1.3, 10), 'cle:deep')
    D.poly(ellipse_pts(4.4, 39.0, 1.0, 1.3, 10), 'cle:deep')
    D.trait([(7.0, 34.2), (11.0, 34.2)], .4, 'cle:hi')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (2.0, 1.8), 'brasB')
    gant(D, 40.2, 46.6, 'gantB', .9)

    # ---- la jambe de bois de Junkrat, la ferrure, le petit pied rose
    D.calque('Jambe lointaine', 'Jambe lointaine')
    D.trait(JAMBE_B, 2.4, 'bois')
    D.trait([(29.0, 48.4), (29.6, 57.0)], .5, 'bois:hi')
    D.rect(28.6, 50.4, 31.4, 51.6, 'ferrure')
    D.rect(28.8, 58.0, 31.8, 60.0, 'ferrure:shade')
    D.calque('Jambe proche', 'Jambe proche')
    x, y = PIED_A
    D.rect(x - 1.4, 47.6, x + 1.4, 55.0, 'piedA:deep')                                   # la cheville
    D.poly(ellipse_pts(x + 1.2, y, 5.4, 2.9), 'piedA')
    D.rect(x - 4.0, y + 1.2, x + 6.4, y + 2.6, 'piedA:deep')
    D.poly(ellipse_pts(x - .6, y - 1.2, 2.0, .9), 'piedA:hi')

    # ---- la bombe : le corps et la tête à la fois
    D.calque('Tête', 'Tête')
    cx, cy, R = CENTRE
    D.poly(ellipse_pts(cx, cy, R, R, 44), 'bombe')
    D.poly(ellipse_pts(cx - 6.6, cy - 6.8, 3.2, 2.2), 'bombe:hi')                          # le reflet
    D.poly(ellipse_pts(cx - 8.6, cy - 4.2, .9, .9, 8), 'bombe:hi')
    # la salopette d'Usopp enfilée sur la bombe
    D.poly(ellipse_pts(cx, cy, R, R, 44), lambda u, w: 'salopette' if w >= 39.0 else None)
    D.poly([(22.4, 39.4), (34.0, 39.2), (33.4, 33.8), (23.0, 34.2)], 'salopette')         # la bavette
    D.trait([(23.4, 34.4), (19.0, 24.0)], 1.2, 'salopette')                               # les bretelles
    D.trait([(33.2, 34.0), (34.0, 24.4)], 1.0, 'salopette:shade')
    D.poly(ellipse_pts(23.6, 34.8, .8, .8, 8), 'bouton')
    D.poly(ellipse_pts(33.0, 34.6, .7, .7, 8), 'bouton')
    D.rect(25.0, 41.6, 31.0, 45.6, 'salopette:shade')                                     # la poche
    D.trait([(25.0, 41.6), (31.0, 41.6)], .4, 'salopette:hi')
    D.trait([(12.2, 40.0), (36.0, 40.0)], .5, 'salopette:deep')
    # le culot gris
    D.rect(19.4, 19.0, 28.6, 22.6, 'culot')
    D.poly(ellipse_pts(24.0, 19.0, 4.6, 1.2), 'culot:hi')
    # le bandana violet d'Umbra, noué derrière, les frisures qui dépassent
    for (fx, fy) in ((9.4, 27.2), (11.6, 24.8), (8.6, 30.2), (14.4, 22.6), (10.6, 29.4)):      # les frisures
        D.poly(ellipse_pts(fx, fy, 2.0, 1.8, 12), 'frisure')
        D.poly(ellipse_pts(fx - .6, fy - .6, .8, .6, 8), 'frisure:hi')
    D.poly([(11.6, 27.0), (15.4, 23.4), (20.6, 21.8), (27.8, 21.8), (32.0, 22.6), (33.6, 23.8), (32.8, 25.0),
            (28.0, 25.2), (20.0, 25.4), (13.4, 29.4)], 'bandana')
    D.trait([(14.4, 25.4), (20.4, 23.0), (28.0, 23.0)], .5, 'bandana:hi')
    D.poly([(12.4, 27.4), (7.4, 25.0), (8.4, 28.2)], 'bandana')                           # le nœud
    D.poly([(12.0, 28.4), (8.2, 32.2), (11.0, 32.4)], 'bandana:shade')
    visage(D, v)
    # le long nez d'Usopp
    D.poly([(32.6, 31.0), (42.8, 31.6), (43.6, 32.8), (42.8, 34.0), (33.0, 34.6)], 'nez')
    D.trait([(33.6, 31.8), (41.4, 32.2)], .4, 'nez:hi')

    # ---- la mèche : l'antenne de Bomberman, sa boule rose en feu
    D.calque('Mèche', 'Mèche')
    D.trait([(24.0, 19.2), (24.6, 15.0), (26.4, 12.4)], .8, 'antenne')
    D.poly([(23.4, 11.8), (24.8, 5.0), (26.2, 8.0), (27.6, 2.2), (29.0, 7.4), (30.6, 4.6), (30.4, 10.4),
            (29.0, 13.0), (25.4, 13.4)], 'feu')
    D.poly([(25.0, 11.4), (26.4, 7.6), (27.6, 9.2), (28.6, 5.8), (29.2, 10.4), (27.6, 12.2)], 'feu:hi')
    D.poly(ellipse_pts(27.0, 12.0, 2.4, 2.4, 16), 'boule')
    D.poly(ellipse_pts(26.2, 11.2, .8, .8, 8), 'boule:hi')

    # ---- le bras proche, la fronde
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (2.2, 2.0), 'brasA')
    D.trait([(8.6, 46.4), (7.8, 40.4)], 1.0, 'fronde')                                    # le Y de la fronde
    D.trait([(7.8, 40.4), (5.8, 37.6)], .9, 'fronde')
    D.trait([(7.8, 40.4), (9.8, 37.6)], .9, 'fronde')
    D.trait([(5.8, 37.6), (7.6, 39.2), (9.8, 37.6)], .35, 'elastique')
    gant(D, 9.6, 46.8, 'gantA')
    return D


PARTIES = ['Clé', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Tête', 'Mèche', 'Bras proche']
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
CLE = 'bomb_usoprat:96x120:normale'
NOM_JS = 'BOMB_USOPRAT_HD'
SORTIE = 'bomb_usoprat-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'torse'           # le visage est sur la bombe
REDRESSER = {}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'ment': 'ment', 'peur': 'peur'})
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
TOUT = lambda x, y: True

PIECES = [
    ('cle',           'torse',        U((11.0, 35.0)), 'Cle',             TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE_B[0]),  'Jambe lointaine', TOUT),
    ('cuisse_p',      'bassin',       U((19.0, 47.6)), 'Jambe proche',    TOUT),
    ('torse',         'bassin',       U((24.0, 47.0)), 'Tete',            TOUT),
    ('meche',         'torse',        U((24.0, 19.4)), 'Meche',           TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((24.0, 47.0)))
# sa traînée : l'orange de sa flamme
FANTOME = {'couleur': '#ff8a1e', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Tête', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith('cuisse') and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La flamme qui danse, la clé qui tourne."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('course'): return {'meche': -10 + 6 * math.sin(4 * math.pi * t), 'cle': 30 * s}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'meche': -30}
    if nom == 'etourdi': return {'meche': 16 * s, 'cle': 40 * s}
    return {}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def dandine(i):
    """L'image i (sur 8) du pas de Bob-omb : la bombe penche d'un pied sur
    l'autre, le pied levé décolle, la clé tourne un cran à chaque temps, la
    flamme danse à contretemps."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    lp, ll = max(0, s), max(0, -s)
    q = {'cuisse_p': -24 * lp, 'cuisse_l': -20 * ll, 'cle': 45 * math.sin(4 * math.pi * t),
         'meche': -10 * s + 6 * math.sin(6 * math.pi * t)}
    return P(q, bras('p', RP[0] + 20 * s, RP[1] + 30 * s), bras('l', RL[0] + 20 * s, RL[1] + 30 * s),
             rot=-5 * s, y=-.8 * abs(s), decal={'cuisse_p': (0, -1.6 * lp), 'cuisse_l': (0, -1.6 * ll)})


ATTENTE = [(i / 8, dandine(i)) for i in range(8)]

# Le lancer : il se renverse en arrière puis jette tout le corps en avant.
LANCER = [
    (0, P({'meche': 20, 'cuisse_p': 16, 'cuisse_l': 10, 'cle': -30}, bras('l', -150, -170), bras('p', 140, 120),
          rot=-16, x=-2, sx=.96, sy=1.04)),
    (.3, P({'meche': -30, 'cuisse_p': -26, 'cuisse_l': -10, 'cle': 30}, bras('l', 0, -10, 16), bras('p', 170, 160, 16),
           rot=16, x=3, sx=1.06, sy=.95)),
    (.62, P({'meche': -16, 'cuisse_p': -16, 'cuisse_l': -6}, bras('l', 30, 40, 9), bras('p', 150, 130, 9),
            rot=9, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : il gonfle, les yeux exorbités, sur la pointe du pied.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'meche': 8, 'cle': 60, 'cuisse_p': 14, 'cuisse_l': -8}, bras('l', -60, -90), bras('p', -120, -100),
          rot=-3, sx=1.14, sy=1.1, y=-1)),
]

# Le dash : il part en fusée, couché en avant, la flamme qui file derrière.
DASH = [
    (0, P({'cuisse_p': 20, 'cuisse_l': 20}, bras('l', 140, 150), bras('p', 150, 160), y=2, sx=1.1, sy=.9)),
    (.25, P({'cuisse_p': 60, 'cuisse_l': 50, 'meche': -60, 'cle': 90}, bras('l', 170, 175, 30),
            bras('p', 175, 178, 30), rot=32, x=6, y=-3)),
    (.6, P({'cuisse_p': 50, 'cuisse_l': 40, 'meche': -50, 'cle': 150}, bras('l', 168, 172, 26),
           bras('p', 172, 176, 26), rot=26, x=6, y=-2)),
    (1, P({}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.5, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=5)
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
ANIMS['attente']['tete'] = [(0, 'normale'), (.5, 'ment')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale'), (.5, 'ment')]
ANIMS['lancer']['tete'] = [(0, 'ment'), (.25, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.35, 'peur')]
ANIMS['dash']['tete'] = [(0, 'peur')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
