# -*- coding: utf-8 -*-
# NAVIRAZE HD — PROPOSITION C « la mascotte GPS » (18/12/2026).
# Chapitre 9, la navigatrice de l'Hydre d'Umbra (salle des cartes). Elle
# adore se déguiser (le Ch'ti du chapitre 2, c'était elle) : ici, elle est
# DANS un costume de mascotte. APERÇU SEULEMENT : pas enregistrée dans
# persos-hd.js, pas exportée. Création originale en parodie :
#   - WAZE d'abord : tout le corps est la grosse BULLE bleu ciel et blanche
#     qui sourit, sa pointe en bas à gauche, montée sur deux grosses
#     ROULETTES noires (les jambes) ;
#   - NAVI : les grandes AILES de libellule dans le dos du costume, et la
#     petite fée lumineuse au bout d'un ressort, qui pend devant elle ;
#   - NAMI : sa vraie tête qui sort du costume, la longue chevelure ORANGE,
#     le CLIMAT-TACT bleu dans la main, une étincelle au bout ;
#   - DORA : la FRANGE coupée au carré, et la CARTE roulée qui a une tête,
#     glissée dans l'écharpe violette d'Umbra en travers du costume.
# Parti pris : la silhouette la plus RONDE des trois, une boule sur roues,
# la tête toute petite au-dessus ; palette bleu ciel et blanc, l'orange
# des cheveux, le violet de l'écharpe.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale » (le sourire satisfait), « gps » (les yeux
# mi-clos, la bouche en O : « recalcul ») et « listen » (elle crie « Hey ! »).
# Ses gestes :
#   - à l'attente elle SE BALANCE d'avant en arrière sur ses roulettes, les
#     ailes qui battent, la fée qui pendouille au bout du ressort ;
#   - le lancer : elle recule sur ses roues puis bascule tout le costume en
#     avant, le bras qui fouette ;
#   - la charge : elle RENTRE la tête dans le costume, les ailes déployées ;
#   - le dash : elle FONCE couchée en avant sur ses roulettes qui tournent.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

PEAU = ('#ffe6d0', '#f7c6a0', '#e2a27a', '#b87656', '#4a2418')
ORANGE = ('#ffd590', '#ff9c30', '#ea761a', '#b2500c', '#4a1c04')
BULLE = ('#ffffff', '#e6f6ff', '#b4e0f6', '#78b8e0', '#1e4a78')
CIEL = ('#e4f8ff', '#8ad8ff', '#4ab4ec', '#2a80c0', '#0a2e50')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
MARINE = ('#8cb0ff', '#3a5cc8', '#2c46a2', '#1c2e74', '#0a1030')
PAPIER = ('#fff8dc', '#f4e2a8', '#dcc282', '#b0945a', '#4a3a18')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')

MAT = {
    'aile': ton('#ffffff', BULLE[1], CIEL[0], CIEL[1], CIEL[3], seuils=(.3, .62, .9), groupe='aile'),
    'ressort': ton(*NOIR, separe=False),
    'fee': ton('#ffffff', CIEL[1], CIEL[2], CIEL[3], CIEL[4], separe=False),
    'cheveuxB': ton(*ORANGE, seuils=(.28, .6, .86), groupe='cheveuxB'),
    'mancheB': ton(*BULLE, seuils=(.3, .6, .86), groupe='mancheB'),
    'brasB': ton(*PEAU, seuils=(.3, .6, .86), groupe='brasB'),
    'roueB': ton(*NOIR, seuils=(.3, .62, .88), groupe='roueB'),
    'enjoliveurB': ton(*VIOLET, seuils=(.3, .62, .88), groupe='roueB'),
    'bulle': ton(*BULLE, seuils=(.2, .52, .82), groupe='bulle'),
    'col': ton(*CIEL, seuils=(.3, .6, .86), groupe='col'),
    'echarpe': ton(*VIOLET, seuils=(.26, .58, .86), groupe='echarpe'),
    'carte': ton(*PAPIER, seuils=(.3, .62, .88), groupe='carte'),
    'roueA': ton(*NOIR, seuils=(.28, .6, .86), groupe='roueA'),
    'enjoliveurA': ton(*VIOLET, seuils=(.28, .6, .86), groupe='roueA'),
    'peau': ton(*PEAU, seuils=(.24, .56, .84), groupe='cou'),
    'tete': ton(*PEAU, seuils=(.22, .56, .84), groupe='tete'),
    'cheveux': ton(*ORANGE, seuils=(.24, .56, .84), groupe='cheveux'),
    'baton': ton(*CIEL, seuils=(.3, .62, .88), groupe='baton'),
    'bague': ton(*MARINE, separe=False),
    'eclair': ton('#ffffff', OR[0], OR[1], OR[2], OR[4], separe=False),
    'oeil': ton('#4a4458', '#1a1020', '#1a1020', '#1a1020', '#000000', separe=False),
    'iris': ton('#e0a060', '#9a5420', '#7a3c12', '#52260a', '#1a0a02', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BULLE[1], BULLE[2], BULLE[4], separe=False),
    'bouche': ton('#ff9a8a', '#c83a44', '#9a2430', '#6a1420', '#2a0408', separe=False),
    'joue': ton(PEAU[0], '#ff9c94', PEAU[2], PEAU[3], PEAU[4], separe=False),
    'mancheA': ton(*BULLE, seuils=(.28, .6, .86), groupe='mancheA'),
    'brasA': ton(*PEAU, seuils=(.28, .6, .86), groupe='brasA'),
}

POSES = {'normale': dict(visage='normale'), 'gps': dict(visage='gps'), 'listen': dict(visage='listen')}

BRAS = {'B': [(35.6, 31.6), (39.0, 36.0), (39.6, 40.8)],
        'A': [(14.6, 31.8), (11.0, 36.2), (10.6, 41.0)]}
ROUES = {'B': (31.0, 54.8, 5.2), 'A': (18.8, 55.0, 5.0)}
BULLE_C = (25.0, 37.0, 12.4, 12.6)
TETE = (26.0, 17.4)
FEE = (40.0, 12.6)
BATON = [(8.0, 20.0), (11.4, 47.4)]


def ellipse_tournee(cx, cy, rx, ry, ang, n=24):
    T = rotation((cx, cy), ang)
    return [T(p) for p in ellipse_pts(cx, cy, rx, ry, n)]


def roue(D, x, y, r, m, e):
    """La grosse roulette noire, l'enjoliveur violet d'Umbra, ses rayons."""
    D.poly(ellipse_pts(x, y, r, r, 28), m)
    D.poly(ellipse_pts(x, y, r * .5, r * .5, 18), e)
    for a in (0, 120, 240):                                                               # les rayons (on les voit tourner)
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        D.trait([(x, y), (x + c * r * .46, y + s * r * .46)], .5, e + ':deep')
    D.poly(ellipse_pts(x - r * .45, y - r * .45, r * .22, r * .16, 8), m + ':hi')


def visage(D, v):
    """Le visage, en pixels du 96 x 120, tourné vers la droite (3/4)."""
    k = {'k': 'oeil', 'w': 'blanc', 'i': 'iris', 'I': 'iris:hi', 'j': 'iris:deep', 's': 'tete:shade',
         'n': 'tete:deep', 'm': 'bouche', 'M': 'bouche:deep', 'l': 'bouche:hi', 'c': 'joue', 'b': 'cheveux:deep'}
    if v == 'listen':
        D.motif(96, 51, 33, [" bbb     bbb",
                             "            ",
                             " kkkk   kkk ",
                             "kwwIjk  kwIk",
                             "kwwijk  kwik",
                             "kwwjjk  kwjk",
                             " kkkk   kkk "], k)
    elif v == 'gps':
        D.motif(96, 51, 34, [" bbbb    bbb",
                             "            ",
                             " kkkk   kkk ",
                             "kiiijk  kijk",
                             " sss     ss "], k)
    else:
        D.motif(96, 51, 34, [" bbbb    bbb",
                             "            ",
                             " kkkk   kkk ",
                             "kwIijk  kwIk",
                             " wijjk  wijk",
                             "  kkk    kk "], k)
    D.motif(96, 63, 39, [" s", "ss", " n"], k)                                            # le nez
    D.motif(96, 52, 41, ["ccc"], k)
    if v == 'normale':
        D.motif(96, 56, 44, ["M    M", " MmmM "], k)
    elif v == 'gps':
        D.motif(96, 57, 43, [" MM ", "MllM", " MM "], k)
    else:
        D.motif(96, 55, 43, ["MMMMMM", "MmmmmM", "MmllmM", " MMMM "], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- les ailes de libellule de Navi, dans le dos du costume
    D.calque('Ailes', 'Ailes')
    for (cx, cy, rx, ry, a) in ((9.4, 23.6, 7.6, 2.8, -32), (8.6, 32.4, 6.4, 2.2, 14)):
        D.poly(ellipse_tournee(cx, cy, rx, ry, a), 'aile')
        T = rotation((cx, cy), a)
        D.trait([T((cx + rx * .9, cy)), T((cx - rx * .8, cy))], .4, 'aile:deep')        # la nervure
        D.trait([T((cx - rx * .2, cy)), T((cx - rx * .5, cy - ry * .7))], .3, 'aile:shade')
        D.trait([T((cx + rx * .2, cy)), T((cx - rx * .1, cy + ry * .7))], .3, 'aile:shade')

    # ---- la petite fée au bout de son ressort
    D.calque('Fée', 'Fée')
    D.trait([(32.4, 27.6), (34.6, 25.6), (33.4, 23.4), (36.4, 21.6), (35.4, 19.2), (38.4, 17.6), (37.8, 15.4),
             (40.0, 14.2)], .6, 'ressort')
    fx, fy = FEE
    for (ax, ay, rx, ry) in ((-1.8, -2.0, 1.2, .7), (1.8, -2.0, 1.2, .7)):
        D.poly(ellipse_pts(fx + ax, fy + ay, rx, ry, 14), 'aile')
    D.poly(ellipse_pts(fx, fy, 2.1, 2.1, 16), 'fee')
    D.poly(ellipse_pts(fx + .4, fy + .5, 1.4, 1.3, 12), 'fee:shade')
    D.poly(ellipse_pts(fx - .4, fy - .4, 1.0, 1.0, 10), 'fee:hi')
    D.motif(96, int(fx * 2) - 6, int(fy * 2) - 6, ["      w    ", "           ", "w          ",
                                                    "          w", "           ", "           ",
                                                    "           ", "           ", " w         "], {'w': 'fee:shade'})

    # ---- la longue chevelure orange, derrière, sur le dos du costume
    D.calque('Cheveux', 'Cheveux')
    D.poly([(20.4, 12.4), (25.0, 10.6), (24.0, 16.0), (22.8, 21.6), (23.4, 26.0), (21.6, 30.4), (18.4, 32.0),
            (16.0, 29.6), (16.8, 25.4), (16.0, 20.4), (17.4, 15.0)], 'cheveuxB')
    D.trait([(19.4, 16.0), (18.8, 22.4), (19.6, 28.0)], .5, 'cheveuxB:deep')
    D.trait([(18.0, 15.4), (17.6, 20.0)], .7, 'cheveuxB:hi')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.0, 2.6), 'brasB')
    D.poly(ellipse_pts(36.0, 32.4, 3.0, 2.6), 'mancheB')                                  # la manche du costume
    D.poly(ellipse_pts(39.8, 41.6, 1.7, 1.9), 'brasB')

    D.calque('Roue lointaine', 'Roue lointaine')
    roue(D, *ROUES['B'], 'roueB', 'enjoliveurB')

    # ---- le costume : la bulle de Waze qui sourit
    D.calque('Corps', 'Corps')
    cx, cy, rx, ry = BULLE_C
    D.poly(ellipse_pts(cx, cy, rx, ry, 48), 'bulle')
    D.poly([(15.6, 44.0), (11.2, 52.6), (21.4, 48.6)], 'bulle')                           # la pointe de la bulle
    D.poly(ellipse_pts(18.6, 29.6, 3.4, 2.4), 'bulle:hi')
    D.poly(ellipse_pts(26.0, 25.6, 4.6, 1.6), 'col')                                      # le trou du cou
    D.rect(24.4, 21.4, 27.6, 25.8, 'peau')
    # le visage imprimé de Waze : deux yeux ronds, le grand sourire, les fossettes
    kk = {'k': 'oeil', 'w': 'blanc'}
    D.motif(96, 57, 62, [" kk     kk ",
                         "kkwk   kkwk",
                         "kkkk   kkkk",
                         "kkkk   kkkk",
                         " kk     kk "], kk)
    D.motif(96, 52, 72, ["kk             kk",
                         " kk           kk ",
                         "  kkk       kkk  ",
                         "    kkkkkkkkk    "], kk)
    # l'écharpe violette d'Umbra, en travers, la carte de Dora glissée dedans
    D.trait([(14.0, 36.0), (24.0, 43.6), (33.6, 47.6)], 2.6, 'echarpe')
    D.trait([(14.6, 35.2), (24.0, 42.4), (32.0, 46.0)], .5, 'echarpe:hi')
    D.poly([(18.2, 36.4), (21.6, 36.0), (22.2, 44.2), (18.8, 44.6)], 'carte')
    D.poly(ellipse_pts(18.4, 40.4, .9, 4.0, 14), 'carte:shade')
    kc = {'k': 'oeil', 'w': 'blanc', 'r': 'bouche'}
    D.motif(96, 39, 78, ["wk w", "kk k"], kc)
    D.motif(96, 39, 82, ["r  r", " rr "], kc)

    D.calque('Roue proche', 'Roue proche')
    roue(D, *ROUES['A'], 'roueA', 'enjoliveurA')

    # ---- la tête qui sort du costume : frange de Dora, cheveux de Nami
    D.calque('Tête', 'Tête')
    tx, ty = TETE
    D.poly(ellipse_pts(tx, ty, 6.4, 6.4), 'tete')
    D.poly([(25.8, 21.0), (32.0, 19.8), (30.6, 22.8), (27.8, 24.2), (25.0, 23.6)], 'tete')     # le menton
    visage(D, v)
    D.poly([(19.4, 23.4), (19.0, 16.4), (20.6, 12.4), (24.6, 10.2), (29.6, 10.4), (32.8, 12.6), (33.6, 16.0),
            (24.8, 16.4), (24.0, 19.6), (22.6, 23.6)], 'cheveux')
    for x in (26.4, 29.0, 31.6):                                                         # la frange coupée droite
        D.trait([(x, 13.4), (x, 15.8)], .45, 'cheveux:shade')
    D.trait([(21.6, 12.6), (26.4, 11.2)], .9, 'cheveux:hi')
    D.poly(ellipse_pts(23.6, 19.0, 1.2, 1.6), 'tete:shade')                               # l'oreille

    # ---- le Climat-Tact, tenu dans la main proche
    D.calque('Bâton', 'Bâton')
    D.trait(BATON, 1.6, 'baton')
    D.trait([(8.2, 21.2), (9.4, 30.0)], .5, 'baton:hi')
    for f in (.0, .33, .66, 1.0):
        D.poly(ellipse_pts(BATON[0][0] + (BATON[1][0] - BATON[0][0]) * f,
                           BATON[0][1] + (BATON[1][1] - BATON[0][1]) * f, 1.2, .9, 10), 'bague')
    D.trait([(7.6, 19.0), (6.0, 17.0), (7.8, 15.8), (6.2, 13.0)], .8, 'eclair')
    D.trait([(8.6, 18.8), (10.0, 16.2)], .6, 'eclair')

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.2, 2.8), 'brasA')
    D.poly(ellipse_pts(14.2, 32.6, 3.2, 2.8), 'mancheA')
    D.trait([(12.6, 31.4), (15.0, 30.4)], .5, 'mancheA:hi')
    D.poly(ellipse_pts(10.6, 41.8, 1.9, 2.0), 'brasA')
    D.trait([(9.2, 41.2), (12.0, 41.0)], .4, 'brasA:shade')
    return D


PARTIES = ['Ailes', 'Fée', 'Cheveux', 'Bras lointain', 'Roue lointaine', 'Corps', 'Roue proche', 'Tête', 'Bâton',
           'Bras proche']
DEVANT = ('Bras proche', 'Bâton')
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
CLE = 'naviraze_c:96x120:normale'
NOM_JS = 'NAVIRAZE_C_HD'
SORTIE = 'naviraze_c-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'gps': 'gps', 'listen': 'listen'})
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
    ('ailes',         'torse',        U((15.0, 29.0)), 'Ailes',           TOUT),
    ('fee',           'torse',        U((32.4, 27.6)), 'Fee',             TOUT),
    ('cheveux',       'tete',         U((22.0, 16.0)), 'Cheveux',         TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(ROUES['B'][:2]), 'Roue lointaine', TOUT),
    ('torse',         'bassin',       U((25.0, 48.0)), 'Corps',           TOUT),
    ('cuisse_p',      'bassin',       U(ROUES['A'][:2]), 'Roue proche',    TOUT),
    ('tete',          'torse',        U((26.0, 24.0)), 'Tete',            TOUT),
    ('baton',         'bras_p_avant', MA_P,           'Baton',           TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 48.0)))
# sa traînée : le bleu ciel du costume
FANTOME = {'couleur': '#8ad8ff', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Tête', 'tete'), ('Cheveux', 'cheveux'), ('Ailes', 'ailes')),
                      lambda n: n.startswith('bras_p') or n == 'baton')


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'cheveux', 'ailes') and (devant.startswith('bras_p') or devant == 'baton'):
        return False
    if nom.startswith('cuisse') and devant in ('torse', 'bras_p_avant', 'bras_p_haut', 'baton', 'cuisse_p'):
        return False
    return True


def vivant(nom, t):
    """Les roues qui tournent, les ailes qui battent, la fée qui ballotte."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('course'):
        return {'cuisse_p': 360 * t, 'cuisse_l': 360 * t, 'ailes': 14 * math.sin(4 * math.pi * t), 'fee': 6 * s,
                'cheveux': 10}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'ailes': -16, 'fee': 14, 'cheveux': 18}
    if nom == 'etourdi': return {'ailes': 10 * s, 'fee': 20 * s}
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
    """L'image i (sur 8) : elle se balance d'avant en arrière sur ses
    roulettes (les roues tournent dans un sens puis dans l'autre), les ailes
    battent deux fois, la fée pendouille au bout du ressort en retard."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    c = math.cos(2 * math.pi * t)
    b = math.sin(4 * math.pi * t)
    q = {'cuisse_p': 40 * s, 'cuisse_l': 40 * s, 'ailes': -14 * b, 'fee': -12 * c, 'tete': -3 * s,
         'cheveux': 4 * s, 'baton': 8 * s}
    return P(q, bras('p', RP[0] + 10 * s, RP[1] + 10 * s), bras('l', RL[0] - 20 * s, RL[1] - 30 * s),
             rot=4 * s, x=1.6 * s, decal={'tete': (0, -.4 * abs(b))})


ATTENTE = [(i / 8, balance(i)) for i in range(8)]

# Le lancer : elle recule sur ses roues puis bascule tout le costume en avant.
LANCER = [
    (0, P({'tete': -8, 'cheveux': 10, 'ailes': -10, 'fee': 20, 'cuisse_p': -60, 'cuisse_l': -60, 'baton': -20},
          bras('l', -150, -170), bras('p', 150, 130), rot=-10, x=-3)),
    (.3, P({'tete': 10, 'cheveux': 18, 'ailes': 14, 'fee': -24, 'cuisse_p': 80, 'cuisse_l': 80, 'baton': 30},
           bras('l', 10, 0, 14), bras('p', 160, 150, 14), rot=14, x=4, y=-1)),
    (.62, P({'tete': 6, 'cheveux': 12, 'ailes': 6, 'fee': -12, 'cuisse_p': 110, 'cuisse_l': 110},
            bras('l', 40, 50, 8), bras('p', 140, 120, 8), rot=8, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : elle rentre la tête dans le costume, les ailes déployées.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'ailes': -26, 'fee': 16, 'cheveux': -6, 'baton': -158}, bras('l', -40, -80), bras('p', -120, -100),
          rot=-2, y=2, sx=1.08, sy=.92, decal={'tete': (0, 4), 'cheveux': (0, 0)})),
]

# Le dash : elle fonce couchée en avant sur ses roulettes qui tournent.
DASH = [
    (0, P({'cuisse_p': -40, 'cuisse_l': -40, 'ailes': -10}, bras('l', 120, 100), bras('p', 130, 110), y=1,
          sx=1.05, sy=.95, rot=-3)),
    (.25, P({'cuisse_p': 200, 'cuisse_l': 200, 'ailes': -24, 'fee': 26, 'tete': -10, 'cheveux': 26, 'baton': -60},
            bras('l', 170, 175, 20), bras('p', 170, 175, 20), rot=20, x=5)),
    (.6, P({'cuisse_p': 400, 'cuisse_l': 400, 'ailes': -20, 'fee': 20, 'tete': -8, 'cheveux': 22, 'baton': -50},
           bras('l', 165, 172, 16), bras('p', 165, 172, 16), rot=16, x=6)),
    (1, P({'cuisse_p': 480, 'cuisse_l': 480}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.6, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=8,
                          bras_course=lambda s, corps: (bras('p', 130 + 20 * s, 110 + 20 * s, corps),
                                                        bras('l', 60 - 20 * s, 20 - 20 * s, corps)))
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
ANIMS['attente']['tete'] = [(0, 'normale'), (.5, 'gps')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale'), (.5, 'gps')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'listen')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'gps')]
ANIMS['dash']['tete'] = [(0, 'listen')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
