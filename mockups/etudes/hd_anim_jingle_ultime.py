# -*- coding: utf-8 -*-
# JINGLE, FORME ULTIME (ch. 5), LA FICHE D'ANIMATION. Dessin validé le 29/12 :
# hd_jingle_ultime_v2.py. Il ne touche jamais terre. Ses gestes à lui :
#   - l'attente : les six ailes battent lentement, en décalé (hautes, milieu,
#     basses), l'écharpe flotte, l'anneau de clochettes penche ;
#   - le vol (course) : penché, grands battements ;
#   - la charge : les deux sucres d'orge croisés au-dessus de la cloche ;
#   - le lancer : les deux lames s'abattent en ciseaux, les ailes claquent ;
#   - le dash : la flèche, les lames pointées devant, les ailes repliées.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
from hd_bestiaire import plus_pres
import hd_jingle_ultime_v2 as G

NOM_JS = 'JINGLE_ULTIME_HD'
OXG, OYG = G.TOILE[2], G.TOILE[3]
U = lambda x, y: (round(x + OXG, 1), round(y + OYG, 1))
K = 3
TOUT = lambda x, y: True
_D = {}


def dessin():
    if not _D: _D['d'] = G.dessin()
    return _D['d']


_d = dessin()
BASE = tuple(_d['toile'])
CONTOURS = C.contours(_d['pal'], 40)
VISAGES = {}
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {}
CAPES = ('traine',)
FANTOME = {'couleur': '#b870ff', 'force': .6, 'opacite': .34}

EP_P, CO_P, MA_P = U(66, 52), U(42, 76), U(31, 104)
EP_L, CO_L, MA_L = U(136, 50), U(168, 70), U(177, 26)
avant_p = plus_pres((CO_P, MA_P), (EP_P, CO_P))
avant_l = plus_pres((CO_L, MA_L), (EP_L, CO_L))
AILES = [('aile_hb', 'Ailes hautes blanches', (88, 46)), ('aile_hn', 'Ailes hautes noires', (116, 46)),
         ('aile_bb', 'Ailes basses blanches', (92, 102)), ('aile_bn', 'Ailes basses noires', (112, 102)),
         ('aile_mb', 'Ailes milieu blanches', (88, 62)), ('aile_mn', 'Ailes milieu noires', (116, 62))]

PIECES = [('roue', 'torse', U(102, -20), 'Roue', TOUT)] + \
    [(n, 'torse', U(*p), c, TOUT) for n, c, p in AILES] + [
    ('echarpe_h',    'torse',       U(122, 34),   'Echarpe haute',    TOUT),
    ('traine',       'torse',       U(102, 96),   'Traine',           TOUT),
    ('epee_l',       'bras_l_avant', MA_L,        'Epee lointaine',   TOUT),
    ('bras_l_haut',  'torse',       EP_L,         'Bras lointain',    lambda x, y: not avant_l(x, y)),
    ('bras_l_avant', 'bras_l_haut', CO_L,         'Bras lointain',    avant_l),
    ('echarpe_b',    'torse',       U(124, 46),   'Echarpe basse',    TOUT),
    ('torse',        'bassin',      U(102, 96),   'Corps',            TOUT),
    ('epaules',      'torse',       U(102, 46),   'Epaules',          TOUT),
    ('tete',         'torse',       U(104, 36),   'Tete',             TOUT),
    ('anneau',       'tete',        U(104, -60),  'Anneau',           TOUT),
    ('epee_p',       'bras_p_avant', MA_P,        'Epee proche',      TOUT),
    ('bras_p_haut',  'torse',       EP_P,         'Bras proche',      lambda x, y: not avant_p(x, y)),
    ('bras_p_avant', 'bras_p_haut', CO_P,         'Bras proche',      avant_p),
]
RACINE = ('bassin', U(102, 80))
BP, BL_ = ('epee_p', 'bras_p_haut', 'bras_p_avant'), ('epee_l', 'bras_l_haut', 'bras_l_avant')
RENDUS_SANS = [
    (('Bras proche', 'Epee proche'), BP),
    (('Bras proche',), ('bras_p_haut', 'bras_p_avant')),
    (('Bras lointain', 'Epee lointaine'), BL_),
    (('Bras lointain',), ('bras_l_haut', 'bras_l_avant')),
    (('Anneau',), ('anneau',)),
    (('Tete', 'Anneau'), ('tete', 'anneau')),
    (('Epaules',), ('epaules',)),
    (('Corps', 'Epaules', 'Tete'), ('torse', 'epaules', 'tete')),
    (('Echarpe basse',), ('echarpe_b',)),
    (('Echarpe haute',), ('echarpe_h',)),
    (('Traine', 'Corps'), ('traine', 'torse')),
    (('Ailes milieu blanches', 'Ailes milieu noires'), ('aile_mb', 'aile_mn')),
    (('Ailes hautes blanches', 'Ailes hautes noires'), ('aile_hb', 'aile_hn')),
]


def completer(pieces, devant):
    """Le bouchage des dessous de Giga-Flowser, avec NOS pièces ; un rond commun aux coudes."""
    garde = GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(6) as ex: pret = dict(zip([s for s, _ in RENDUS_SANS], ex.map(G.dessin, [s for s, _ in RENDUS_SANS])))
    class GP: dessin = staticmethod(lambda sans=(): pret[sans])
    GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = _d, PIECES, RENDUS_SANS, GP
    try: GF.completer(pieces, devant)
    finally: GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = garde
    px = {p['nom']: p['px'] for p in pieces}
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 10), ('bras_l_haut', 'bras_l_avant', CO_L, 9)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items(): px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev): return nom not in ('roue', 'anneau', 'epee_p', 'epee_l', 'echarpe_h', 'echarpe_b')


def ailes(h, m=None, b=None, r=None):
    """h, m, b : de combien de degrés les ailes se lèvent ; r : ce que les noires font d'autre."""
    m = h * .8 if m is None else m; b = h * .5 if b is None else b; r = 0 if r is None else r
    return {'aile_hb': h, 'aile_hn': -h - r, 'aile_mb': m, 'aile_mn': -m - r, 'aile_bb': b, 'aile_bn': -b - r * .6}


def vivant(nom, t):
    w = 2 * math.pi * t; s = math.sin(w); d = lambda o: math.sin(w - o)
    if nom.startswith('attente'): return {**ailes(9 * s, 8 * d(.7), 6 * d(1.4)), 'roue': 3 * d(.4), 'anneau': 3 * d(1), 'echarpe_h': 5 * d(.5), 'echarpe_b': 5 * d(1.5), 'traine': 2 * d(1.2)}
    if nom.startswith('course'): return {**ailes(16 * s + 4, 14 * d(.6), 10 * d(1.2) + 8, 6), 'roue': 3 * s, 'anneau': -5 + 3 * d(1), 'echarpe_h': 6 * d(.5), 'echarpe_b': 6 * d(1.5), 'traine': 10 + 3 * d(1)}
    if nom == 'etourdi': return {**ailes(-14 + 6 * s, -18 + 6 * d(.6), -8), 'anneau': 10 * s, 'echarpe_h': 24, 'echarpe_b': 12}
    return {}


REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
LAME = {'p': C.angle((36, 100), (-72, 176)), 'l': C.angle((176, 26), (196, -112))}
_bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def bras(cote, haut, avant=None, corps=0, lame=None):
    """Comme d'habitude, plus l'angle de la lame, à l'écran."""
    rh, ra = REPOS_BRAS[cote]
    if avant is None: avant = haut + (ra - rh)
    q = _bras(cote, haut, avant, corps)
    if lame is not None: q['epee_' + cote] = (lame - LAME[cote]) - (avant - ra)
    return q


def P(*m, **c):
    for k in ('x', 'y'):
        if k in c: c[k] = c[k] * K
    return C.pose(*m, **c)


def souffle(i):
    s = math.sin(2 * math.pi * i / 8); c = math.cos(2 * math.pi * i / 8)
    return P({'tete': -1.5 * s}, bras('p', RP[0] + 3 * s, RP[1] + 4 * s), bras('l', RL[0] - 3 * s, RL[1] - 3 * s), y=1.3 * c)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
REPOS = (bras('p', *RP), bras('l', *RL))
CHARGE = [
    (0, P(ailes(0), *REPOS)),
    (1, P({'tete': -4, 'roue': -8, 'anneau': -4, 'traine': 4, 'echarpe_h': -10, 'echarpe_b': -8}, ailes(20, 22, 12),
          bras('p', 214, 268, 0, 308), bras('l', -34, -92, 0, -128), y=-3)),
]
LANCER = [
    (0, P({'tete': -6, 'roue': -10, 'anneau': -6, 'traine': 8, 'echarpe_h': -14, 'echarpe_b': -12}, ailes(26, 28, 16),
          bras('p', 246, 278, -3, 290), bras('l', -62, -96, -3, -112), rot=-3, y=-4)),
    (.3, P({'torse': 4, 'tete': 5, 'roue': 8, 'anneau': 8, 'traine': -10, 'echarpe_h': 16, 'echarpe_b': 14}, ailes(-26, -24, -10),
           bras('p', 48, 22, 10, 14), bras('l', 30, 34, 10, 48), rot=9, x=3, y=4)),
    (.65, P({'torse': 3, 'tete': 4, 'roue': 5, 'anneau': 4, 'traine': -6, 'echarpe_h': 12, 'echarpe_b': 10}, ailes(-20, -16, -6),
            bras('p', 56, 32, 8, 26), bras('l', 34, 42, 8, 58), rot=7, x=2, y=3)),
    (1, P(ailes(0), *REPOS)),
]
DASH = [
    (0, P({'traine': 12}, ailes(18, 16, 10), bras('p', 100, 60, 6, 30), bras('l', 30, -10, 6, -30), rot=6, y=-1)),
    (.25, P({'tete': -6, 'anneau': -10, 'traine': 34, 'echarpe_h': 150, 'echarpe_b': 130}, ailes(-14, 4, 26, 62),
            bras('p', 36, 8, 24, 4), bras('l', 20, 2, 24, -4), rot=24, x=5, y=1)),
    (.6, P({'tete': -6, 'anneau': -12, 'traine': 38, 'echarpe_h': 156, 'echarpe_b': 136}, ailes(-18, 0, 28, 66),
           bras('p', 34, 6, 25, 3), bras('l', 18, 0, 25, -3), rot=25, x=6, y=1)),
    (1, P({'traine': 14, 'echarpe_h': 40, 'echarpe_b': 30}, ailes(6, 6, 8, 14), bras('p', 100, 70, 8, 60), bras('l', 30, -40, 8, -50), rot=8, x=2)),
]
DASH_ARR = [
    (0, P(ailes(10), *REPOS)),
    (.3, P({'tete': 4, 'traine': -16}, ailes(-20, -22, -12), bras('p', 110, 50, -10, 330), bras('l', 40, -60, -10, -100), rot=-10, x=-2)),
    (1, P({'tete': 3, 'traine': -10}, ailes(-10, -12, -6), bras('p', 118, 70, -7, 0), bras('l', 36, -68, -7, -92), rot=-7, x=-2)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('p', *RP), jambes=0, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE,
                          tete_course=-3, course_rot=9, dash_arriere=DASH_ARR,
                          bras_course=lambda s, c: (bras('p', 128 - 6 * s, 104 - 8 * s, c, 138), bras('l', 26 + 5 * s, -70 + 6 * s, c, -72)))
ANIMS['attente']['duree'] = 2.0
ANIMS['lancer']['images'] = [0, .15, .32, .7]
# il ne tient jamais de disque et ne tombe jamais : une image suffit à ces poses
for _n in ('attente_tenir', 'course_tenir', 'plongeon', 'a_terre'):
    _a = ANIMS[_n]; _a['images'] = [0]; _a['cles'] = [(0, P(ailes(0), *REPOS)), (1, P(ailes(0), *REPOS))]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2
