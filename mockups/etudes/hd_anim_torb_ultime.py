# -*- coding: utf-8 -*-
# TORBJARIO, LE CHEF-D'ŒUVRE (ch. 9), LA FICHE D'ANIMATION. Dessin validé le 30/12 : hd_torb_ultime_v2.py.
# Ses gestes à lui :
#   - l'attente : les ailes de la casquette battent, les nattes balancent, l'étoile pulse, les canons cherchent leur cible ;
#   - la charge : il lève le marteau d'or haut derrière la tête (« AU BOULOT ! ») ;
#   - le lancer : le marteau s'abat devant lui, tout le corps suit ;
#   - le dash : le tir des deux canons, le recul le cabre, les ailes se couchent ;
#   - la marche : des bottes de diamant qui tombent comme des blocs.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
import hd_torb_ultime_v2 as G
import hd_rendu_cache as RC

SOURCES = ('hd_torb_ultime',)
NOM_JS = 'TORB_ULTIME_HD'
OXG, OYG, ECH = G.TOILE[2], G.TOILE[3], G.ECH
U = lambda x, y: (round(x * ECH + OXG, 1), round(200 + (y - 200) * ECH + OYG, 1))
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
FANTOME = {'couleur': '#5adcd0', 'force': .6, 'opacite': .34}

EP_P, CO_P, MA_P = U(-112, -88), U(-160, 12), U(-176, -54)       # le bras au marteau
EP_L, CO_L, MA_L = U(110, -76), U(140, -74), U(306, -96)         # l'épaule et le canon du haut
CA = U(112, 2)
HA_P, GE_P = U(-50, 70), U(-54, 126)
HA_L, GE_L = U(54, 72), U(60, 132)
COU = U(4, -104)

PIECES = [
    ('tuyaux',         'torse',        U(4, -112),   'Tuyaux',           TOUT),
    ('roquettes',      'torse',        U(104, -112), 'Roquettes',        TOUT),
    ('cuisse_l',       'bassin',       HA_L,         'Cuisse lointaine', TOUT),
    ('tibia_l',        'cuisse_l',     GE_L,         'Botte lointaine',  TOUT),
    ('bras_l_haut',    'torse',        EP_L,         'Epaule lointaine', TOUT),
    ('bras_l_avant',   'bras_l_haut',  CO_L,         'Canon lointain',   TOUT),
    ('torse',          'bassin',       U(0, 66),     'Corps',            TOUT),
    ('etoile',         'torse',        U(0, 16),     'Etoile',           TOUT),
    ('cuisse_p',       'bassin',       HA_P,         'Cuisse proche',    TOUT),
    ('tibia_p',        'cuisse_p',     GE_P,         'Botte proche',     TOUT),
    ('barbe',          'tete',         U(4, -104),   'Barbe',            TOUT),
    ('tete',           'torse',        COU,          'Tete',             TOUT),
    ('aile_l',         'casquette',    U(62, -236),  'Aile lointaine',   TOUT),
    ('aile_p',         'casquette',    U(-52, -232), 'Aile proche',      TOUT),
    ('tresse_p',       'tete',         U(-46, -92),  'Tresse proche',    TOUT),
    ('tresse_l',       'tete',         U(54, -92),   'Tresse lointaine', TOUT),
    ('casquette',      'tete',         U(0, -218),   'Casquette',        TOUT),
    ('canon_p',        'torse',        CA,           'Canon proche',     TOUT),
    ('marteau',        'bras_p_avant', MA_P,         'Marteau',          TOUT),
    ('bras_p_haut',    'torse',        EP_P,         'Epaule proche',    TOUT),
    ('bras_p_avant',   'bras_p_haut',  CO_P,         'Poing',            TOUT),
]
RACINE = ('bassin', U(0, 66))
_N = {p[3]: p[0] for p in PIECES}
_s = lambda *l: (l, tuple(_N[c] for c in l))
_M = ('Marteau', 'Poing')
_BP = _M + ('Epaule proche',)
_BA = ('Barbe', 'Tresse proche', 'Tresse lointaine')
_T = _BA + ('Casquette', 'Aile proche', 'Aile lointaine', 'Tete')
_X = _BP + _T + ('Canon proche',)
_Y = _X + ('Etoile', 'Cuisse proche', 'Botte proche')
RENDUS_SANS = [_s(*l) for l in (
    ('Casquette',), _M, _BA, _BP + _BA + ('Canon proche',), _X, _Y, _Y + ('Corps',), _Y + ('Corps', 'Epaule lointaine', 'Botte lointaine'))]

def completer(pieces, devant):
    garde = GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G
    pret = RC.rendus(G.__name__, [s for s, _ in RENDUS_SANS], SOURCES, 3)
    class GP: dessin = staticmethod(lambda sans=(): pret[sans])
    GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = _d, PIECES, RENDUS_SANS, GP
    try: GF.completer(pieces, devant)
    finally: GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = garde
    px = {p['nom']: p['px'] for p in pieces}
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 20), ('cuisse_p', 'tibia_p', GE_P, 17), ('cuisse_l', 'tibia_l', GE_L, 15), ('bras_l_haut', 'bras_l_avant', CO_L, 11)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items(): px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev): return nom not in ('marteau', 'aile_p', 'aile_l', 'tresse_p', 'tresse_l', 'etoile', 'canon_p', 'barbe')


def vivant(nom, t):
    w = 2 * math.pi * t; s = math.sin(w); d = lambda o: math.sin(w - o)
    if nom.startswith('attente'): return {'tresse_p': 3 * d(.8), 'tresse_l': 3 * d(1.1), 'barbe': 1 * d(.5)}
    if nom.startswith('course'): return {'tresse_p': 9 + 7 * d(.6), 'tresse_l': 9 + 7 * d(.9), 'barbe': 3 + 2 * s, 'aile_p': 16 + 12 * d(.4), 'aile_l': 10 + 12 * d(.4), 'casquette': 2 * d(.5), 'roquettes': 3 * d(.7), 'tuyaux': 2 * d(.9), 'canon_p': 3 * d(.3)}
    if nom == 'etourdi': return {'tresse_p': 12 * s, 'tresse_l': 12 * d(.4), 'barbe': 4 * d(.2), 'aile_p': -26 + 5 * s, 'aile_l': 26 - 5 * s, 'casquette': 9 + 3 * d(.4), 'canon_p': 24 + 3 * s, 'marteau': 62 + 4 * s, 'roquettes': 10, 'tuyaux': -4}
    return {}


REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def P(*m, **c):
    for k in ('x', 'y'):
        if k in c: c[k] = c[k] * K
    return C.pose(*m, **c)


REPOS = (bras('p', *RP), bras('l', *RL))
ailes = lambda a: {'aile_p': a, 'aile_l': -a}


def souffle(i):
    w = 2 * math.pi * i / 8; s, c = math.sin(w), math.cos(w)
    return P({'torse': .7 * s, 'tete': 1.2 * c, 'casquette': 1 * s, 'canon_p': 2.4 * c, 'roquettes': -1.6 * s, 'marteau': 1.6 * c, 'etoile': 4 * s}, ailes(7 * math.sin(2 * w)),
             bras('p', RP[0] + 1.6 * s, RP[1] + 2.4 * c, .7 * s), bras('l', RL[0], RL[1] - 2.6 * s, .7 * s), sy=1 + .008 * s)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
_CH = ({'torse': -11, 'tete': 7, 'casquette': -4, 'canon_p': 12, 'roquettes': -5, 'cuisse_p': 7, 'cuisse_l': -5, 'tresse_p': -12, 'tresse_l': -12, 'barbe': -4, 'marteau': -12}, ailes(20))
CHARGE = [
    (0, P({'torse': 2}, *REPOS)),
    (.45, P(*_CH, bras('p', RP[0] + 62, RP[1] - 12, -11), bras('l', RL[0], RL[1] - 6, -11), x=-2, y=1)),
    (1, P(*_CH, bras('p', RP[0] + 62, RP[1] - 12, -11), bras('l', RL[0], RL[1] - 6, -11), x=-2, y=1)),
]
_FR = {'torse': 13, 'tete': -6, 'casquette': 5, 'canon_p': 10, 'roquettes': 7, 'cuisse_p': 9, 'cuisse_l': -9, 'tresse_p': 20, 'tresse_l': 20, 'barbe': 7}
LANCER = [
    (0, P({'torse': 4, 'marteau': 20}, ailes(-6), bras('p', RP[0] - 70, RP[1] + 66, 4), bras('l', *RL), x=1)),
    (.3, P(_FR, {'marteau': 34}, ailes(-22), bras('p', RP[0] - 96, RP[1] + 128, 13), bras('l', RL[0], RL[1] + 10, 13), x=5, y=1)),
    (.65, P({'torse': 8, 'tete': -3, 'marteau': 24, 'tresse_p': 8, 'tresse_l': 8, 'cuisse_p': 6, 'cuisse_l': -6}, ailes(-10), bras('p', RP[0] - 70, RP[1] + 100, 8), bras('l', *RL), x=3)),
    (1, P({}, *REPOS)),
]
_TI = lambda a, r, x: P({'torse': a, 'tete': -a * .5, 'casquette': -r * .5, 'canon_p': -r - a, 'roquettes': -r, 'cuisse_p': 8, 'cuisse_l': -8, 'tresse_p': -a * 2.2, 'tresse_l': -a * 2.2, 'barbe': -a}, ailes(r * 1.6), bras('p', RP[0] + 8, RP[1] + 4, a), bras('l', RL[0], RL[1] - r, a), x=x)
DASH = [(0, _TI(4, 0, 2)), (.25, _TI(-9, 9, -4)), (.6, _TI(-4, 4, -2)), (1, _TI(2, 0, 1))]
DASH_ARR = [
    (0, P({}, *REPOS)),
    (.3, P({'torse': -6, 'tete': 5, 'tresse_p': -12, 'tresse_l': -12, 'cuisse_p': 7, 'cuisse_l': -6}, ailes(14), *REPOS, rot=-3, x=-3)),
    (1, P({'torse': -3, 'cuisse_p': 4, 'cuisse_l': -4}, *REPOS, x=-2)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('p', *RP), jambes=.62, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE,
                          tete_course=-2, course_rot=1, dash_arriere=DASH_ARR,
                          bras_course=lambda s, c: (bras('p', RP[0] + 9 * s, RP[1] + 9 * s, c), bras('l', RL[0], RL[1] - 5 * s, c)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('course', 'etourdi'):
    for _, _p in ANIMS[_n]['cles']:
        if id(_p) in _vus: continue
        _vus.add(id(_p))
        for _k in ('x', 'y'):
            if _k in _p: _p[_k] = _p[_k] * K
for _i, (_, _p) in enumerate(ANIMS['etourdi']['cles']): _p.update(bras('p', RP[0] - 22 - 2 * (_i % 2), RP[1] - 60 - 4 * (_i % 2)))   # sonné, le marteau pend
ANIMS['attente']['duree'] = 1.7
ANIMS['charge']['images'] = [0, .2, .45]
ANIMS['lancer']['images'] = [0, .15, .32, .7]
for _n in ('attente_tenir', 'course_tenir', 'plongeon', 'a_terre'):
    _a = ANIMS[_n]; _a['images'] = [0]; _a['cles'] = [(0, P({}, *REPOS)), (1, P({}, *REPOS))]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2


AU_SOL = [('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
