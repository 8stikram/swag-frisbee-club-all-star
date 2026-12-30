# -*- coding: utf-8 -*-
# BOMB-USOPRAT, LE PNEU-OMB (ch. 9), LA FICHE D'ANIMATION. Dessin : hd_usoprat_ultime_v2.py (choix A, poli).
# Ses gestes à lui :
#   - l'attente : la clé tourne dans son dos, le feu danse, le pneu frémit d'avant en arrière, il soupèse sa bombe ;
#   - la course : il ROULE. Le pneu tourne pour de vrai sous son visage, jambes en l'air, bras en balancier ;
#   - la charge : il se ramasse, la bombe loin derrière, la crinière gonfle ;
#   - le lancer : tout le corps bascule avec la bombe ;
#   - le dash : ramassé sur sa roue, lancé.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
import hd_usoprat_ultime_v2 as G
import hd_rendu_cache as RC

SOURCES = ('hd_usoprat_ultime',)
NOM_JS = 'USOPRAT_ULTIME_HD'
OXG, OYG = G.TOILE[2], G.TOILE[3]
U = lambda x, y: (round(x + OXG, 1), round(y + OYG, 1))
K = 3
TOUT = lambda x, y: True
_D = {}


def dessin():
    if not _D: _D['d'] = RC.rendu(G.__name__, (), SOURCES)
    return _D['d']


_d = dessin()
BASE = tuple(_d['toile'])
CONTOURS = C.contours(_d['pal'], 40)
VISAGES = {}
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {}
CAPES = ()
CAPES_VIDES = ()
FANTOME = {'couleur': '#ff9a24', 'force': .6, 'opacite': .34}

EP_P, CO_P, MA_P = U(-84, 10), U(-104, 64), U(-46, 100)          # le bras mécanique
EP_L, CO_L, MA_L = U(104, 6), U(147, 25), U(186, -34)             # le bras à la bombe
HA_P, GE_P, PI_P = U(-34, 104), U(-47, 152), U(-46, 200)
HA_L, GE_L, PI_L = U(46, 104), U(63, 146), U(64, 200)

PIECES = [
    ('cle',          'torse',        U(-114, 24),  'Cle',                TOUT),
    ('crin',         'torse',        U(6, -60),    'Crin',               TOUT),
    ('bras_l_haut',  'torse',        EP_L,         'Bras lointain haut', TOUT),
    ('bras_l_avant', 'bras_l_haut',  CO_L,         'Bras lointain avant', TOUT),
    ('bombe',        'bras_l_avant', U(190, -56),  'Bombe main',         TOUT),
    ('cuisse_l',     'bassin',       HA_L,         'Cuisse lointaine',   TOUT),
    ('tibia_l',      'cuisse_l',     GE_L,         'Jambe lointaine',    TOUT),
    ('fronde',       'torse',        U(-100, 30),  'Fronde',             TOUT),
    ('pneu',         'torse',        U(*G.C0),     'Pneu',               TOUT),
    ('chaine',       'pneu',         U(*G.C0),     'Chaine',             TOUT),
    ('torse',        'bassin',       U(6, 104),    'Visage',             TOUT),
    ('cuisse_p',     'bassin',       HA_P,         'Cuisse proche',      TOUT),
    ('tibia_p',      'cuisse_p',     GE_P,         'Jambe proche',       TOUT),
    ('meche',        'torse',        U(20, -106),  'Meche',              TOUT),
    ('tete',         'torse',        U(40, 9),     'Nez',                TOUT),
    ('bras_p_haut',  'torse',        EP_P,         'Bras proche haut',   TOUT),
    ('bras_p_avant', 'bras_p_haut',  CO_P,         'Bras proche avant',  TOUT),
]
RACINE = ('bassin', U(6, 104))
_N = {p[3]: p[0] for p in PIECES}
_s = lambda *l: (l, tuple(_N[c] for c in l))
_A = ('Bras proche haut', 'Bras proche avant')
_J = ('Cuisse proche', 'Jambe proche')
_B = _A + _J + ('Meche', 'Chaine')
_C = _B + ('Visage', 'Nez', 'Pneu')
RENDUS_SANS = [_s(*l) for l in (
    ('Nez',), ('Bras proche avant',), ('Bombe main',), _A, _A + ('Chaine',), _J, _B, _B + ('Nez',), _B + ('Visage', 'Nez'), _C, _C + ('Fronde',), _C + ('Fronde', 'Crin'),
    _C + ('Cuisse lointaine',), _C + ('Fronde', 'Crin', 'Cuisse lointaine', 'Jambe lointaine'), _C + ('Fronde', 'Crin', 'Bras lointain avant', 'Bombe main'))]


def completer(pieces, devant):
    garde = GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G
    pret = RC.rendus(G.__name__, [s for s, _ in RENDUS_SANS], SOURCES, 3)
    class GP: dessin = staticmethod(lambda sans=(): pret[sans])
    GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = _d, PIECES, RENDUS_SANS, GP
    try: GF.completer(pieces, devant)
    finally: GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = garde
    px = {p['nom']: p['px'] for p in pieces}
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 13), ('bras_l_haut', 'bras_l_avant', CO_L, 11), ('cuisse_p', 'tibia_p', GE_P, 13), ('cuisse_l', 'tibia_l', GE_L, 11)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items(): px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev): return nom not in ('meche', 'tete', 'bombe', 'chaine')


def vivant(nom, t):
    w = 2 * math.pi * t; s = math.sin(w); d = lambda o: math.sin(w - o)
    if nom.startswith('attente'): return {'crin': 3 * d(.4), 'meche': 6 * d(.9), 'fronde': 2 * d(1), 'cle': 0}
    if nom == 'etourdi': return {'pneu': 14 * s, 'crin': 5 * d(.6), 'meche': 14 * d(1), 'tete': 6 * d(.5), 'bombe': -10 * s, 'fronde': 5 * d(.8)}
    return {}


REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def P(*m, **c):
    for k in ('x', 'y'):
        if k in c: c[k] = c[k] * K
    return C.pose(*m, **c)


REPOS = (bras('p', *RP), bras('l', *RL))


def souffle(i):
    s, c = math.sin(2 * math.pi * i / 8), math.cos(2 * math.pi * i / 8)
    return P({'torse': 1.2 * s, 'tete': -2 * c, 'pneu': 5 * c, 'bombe': 5 * s, 'cuisse_p': -1.2 * s, 'cuisse_l': -1.2 * s},
             bras('p', RP[0] + 3 * s, RP[1] + 5 * c, 1.2 * s), bras('l', RL[0] - 4 * s, RL[1] - 6 * c, 1.2 * s), sy=1 + .012 * s, sx=1 - .008 * s)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]


def roule(i, n=8, vite=False):
    """La roue touche le sol, elle fait un tour par foulée ; les jambes sont levées, les bras moulinent."""
    w = 2 * math.pi * i / n; s, c = math.sin(w), math.cos(w); pen = 9 if vite else 5
    return P({'torse': pen + 1.5 * s, 'pneu': 360 * i / n - pen, 'crin': -13 + 4 * s, 'meche': -22 + 6 * c, 'tete': 2 * s, 'fronde': -5 + 3 * c, 'bombe': 8 * s,
              'cuisse_p': 74 + 9 * s, 'tibia_p': 18 - 14 * c, 'cuisse_l': -78 + 9 * c, 'tibia_l': -8 + 12 * s},
             bras('p', 150 + 12 * s, 196 + 14 * c, pen), bras('l', RL[0] - 26 - 8 * c, RL[1] - 8 + 10 * s, pen), y=14 - .8 * abs(s))


_CH = {'torse': -13, 'crin': 8, 'meche': 14, 'pneu': -26, 'fronde': 4, 'tete': 5, 'cuisse_p': 9, 'tibia_p': 6, 'cuisse_l': 4, 'tibia_l': 8}
CHARGE = [
    (0, P({'torse': 3}, *REPOS)),
    (.45, P(_CH, bras('p', RP[0] + 34, RP[1] - 26, -13), bras('l', -58, -98, -13), x=-2, y=1, sy=.97, sx=1.02)),
    (1, P(_CH, bras('p', RP[0] + 34, RP[1] - 26, -13), bras('l', -58, -98, -13), x=-2, y=1, sy=.97, sx=1.02)),
]
LANCER = [
    (0, P({'torse': 6, 'crin': -8, 'pneu': 10}, bras('p', RP[0] + 20, RP[1], 6), bras('l', -40, -52, 6), x=1)),
    (.3, P({'torse': 15, 'crin': -18, 'meche': -24, 'pneu': 30, 'fronde': -8, 'tete': -6, 'cuisse_p': 14, 'tibia_p': 8, 'cuisse_l': -10}, bras('p', 138, 170, 15), bras('l', 16, 6, 15), x=5)),
    (.65, P({'torse': 9, 'crin': -10, 'meche': -12, 'pneu': 18, 'cuisse_p': 8, 'cuisse_l': -6}, bras('p', 124, 130, 9), bras('l', 30, 14, 9), x=3)),
    (1, P({}, *REPOS)),
]
DASH = [(t, roule(i, 4, True)) for i, t in enumerate((0, .25, .6, 1))]
DASH_ARR = [
    (0, P({}, *REPOS)),
    (.3, P({'torse': -9, 'pneu': -40, 'crin': 9, 'meche': 14, 'cuisse_p': 8, 'cuisse_l': -6}, *REPOS, rot=-3, x=-3)),
    (1, P({'torse': -5, 'pneu': -60, 'cuisse_p': 5, 'cuisse_l': -4}, *REPOS, x=-2)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('p', *RP), jambes=.5, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE, dash_arriere=DASH_ARR)
ANIMS['course']['cles'] = [(i / 16, roule(i, 16)) for i in range(16)]
ANIMS['course']['images'] = 16
for _i, (_, _p) in enumerate(ANIMS['etourdi']['cles']):
    _p['angles'].update(bras('p', 108 + 8 * (_i % 2), 74 + 10 * (_i % 2), 0) | bras('l', 62, 84, 0))
    for _k in ('x', 'y'):
        if _k in _p: _p[_k] = _p[_k] * K
ANIMS['attente']['duree'] = 1.4
ANIMS['charge']['images'] = [0, .2, .45]
ANIMS['lancer']['images'] = [0, .15, .32, .7]
for _n in ('attente_tenir', 'course_tenir', 'plongeon', 'a_terre'):
    _a = ANIMS[_n]; _a['images'] = [0]; _a['cles'] = [(0, P({}, *REPOS)), (1, P({}, *REPOS))]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2


AU_SOL = [('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
