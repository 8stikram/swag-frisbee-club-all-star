# -*- coding: utf-8 -*-
# DUOLINGUO, FORME ULTIME « le maître d'école » (ch. 6), LA FICHE D'ANIMATION.
# Choix C du 29/12, dessin : hd_duolinguo_ultime_v2.py. Ses gestes à lui :
#   - l'attente : les téléphones flottent, puis la tête bascule d'un coup, comme une vraie chouette ;
#   - la marche : le manteau balaie, le crayon sert de canne ;
#   - la charge : il se redresse, le crayon en l'air, les aigrettes hérissées ;
#   - le lancer : le crayon s'abat, il hurle, les téléphones partent en arrière ;
#   - le dash : penché, serres devant, le manteau à plat.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
from hd_bestiaire import plus_pres
import hd_duolinguo_ultime_v2 as G
import hd_rendu_cache as RC

SOURCES = ('hd_duolinguo_ultime', 'hd_jingle_ultime')
NOM_JS = 'DUOLINGUO_ULTIME_HD'
OXG, OYG = G.TOILE2[2], G.TOILE2[3]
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
REDRESSER = {'tete': 4}
FANTOME = {'couleur': '#ff4a3a', 'force': .65, 'opacite': .36}

EP_P, CO_P, MA_P = U(28, 36), U(-6, 76), U(26, 112)
EP_L, CO_L, MA_L = U(132, 22), U(168, 44), U(187, 12)
HA_P, GE_P, PI_P = U(62, 116), U(40, 150), U(54, 184)
HA_L, GE_L, PI_L = U(112, 104), U(140, 146), U(124, 185)
_A, _B = U(166, 118), U(216, -126)
crayon = lambda x, y: abs((x - _A[0]) * (_B[1] - _A[1]) - (y - _A[1]) * (_B[0] - _A[0])) / math.hypot(_B[0] - _A[0], _B[1] - _A[1]) < 12.5
avant_p = plus_pres((CO_P, MA_P), (EP_P, CO_P))
_al = plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_l = lambda x, y: _al(x, y) or crayon(x, y)
bas = lambda x, y: y > U(0, 150)[1]
TELS = ['tel1', 'tel2', 'tel3', 'tel4']

PIECES = [
    ('tel2',         'torse',       U(60, 10),     'Tel 2',              TOUT),
    ('tel1',         'torse',       U(140, 34),    'Tel 1',              TOUT),
    ('tel4',         'torse',       U(10, 60),     'Tel 4',              TOUT),
    ('cuisse_l',     'bassin',      HA_L,          'Jambe lointaine',    lambda x, y: not bas(x, y)),
    ('tibia_l',      'cuisse_l',    GE_L,          'Jambe lointaine',    bas),
    ('manteau',      'torse',       U(78, 30),     'Manteau',            TOUT),
    ('bras_l_haut',  'torse',       EP_L,          'Bras lointain',      lambda x, y: not avant_l(x, y)),
    ('bras_l_avant', 'bras_l_haut', CO_L,          'Bras lointain',      avant_l),
    ('torse',        'bassin',      U(90, 110),    'Corps',              TOUT),
    ('cuisse_p',     'bassin',      HA_P,          'Jambe proche',       lambda x, y: not bas(x, y)),
    ('tibia_p',      'cuisse_p',    GE_P,          'Jambe proche',       bas),
    ('col',          'torse',       U(88, 10),     'Col',                TOUT),
    ('cravate',      'torse',       U(109, 24),    'Cravate',            TOUT),
    ('aigrette_l',   'tete',        U(148, -68),   'Aigrette lointaine', TOUT),
    ('machoire',     'tete',        U(102, -14),   'Machoire',           TOUT),
    ('tete',         'torse',       U(92, -8),     'Tete',               TOUT),
    ('aigrette_p',   'tete',        U(50, -76),    'Aigrette proche',    TOUT),
    ('bras_p_haut',  'torse',       EP_P,          'Bras proche',        lambda x, y: not avant_p(x, y)),
    ('bras_p_avant', 'bras_p_haut', CO_P,          'Bras proche',        avant_p),
    ('tel3',         'bras_p_avant', U(34, 118),   'Tel 3',              TOUT),
]
RACINE = ('bassin', U(90, 114))
BP, BL, JP, JL = ('bras_p_haut', 'bras_p_avant'), ('bras_l_haut', 'bras_l_avant'), ('cuisse_p', 'tibia_p'), ('cuisse_l', 'tibia_l')
_T, _t = ('Tete', 'Machoire', 'Aigrette proche', 'Aigrette lointaine'), ('tete', 'machoire', 'aigrette_p', 'aigrette_l')
RENDUS_SANS = [
    (('Tel 3',), ('tel3',)),
    (('Bras proche', 'Tel 3'), BP + ('tel3',)),
    (('Aigrette proche',), ('aigrette_p',)),
    (('Machoire',), ('machoire',)),
    (_T, _t),
    (_T + ('Cravate',), _t + ('cravate',)),
    (_T + ('Cravate', 'Col', 'Bras proche', 'Tel 3'), _t + ('cravate', 'col', 'tel3') + BP),
    (_T + ('Cravate', 'Col', 'Bras proche', 'Tel 3', 'Jambe proche', 'Corps'), _t + ('cravate', 'col', 'tel3', 'torse') + BP + JP),
    (('Bras lointain',), BL),
    (_T + ('Cravate', 'Col', 'Bras proche', 'Tel 3', 'Jambe proche', 'Corps', 'Manteau'), _t + ('cravate', 'col', 'tel3', 'torse', 'manteau') + BP + JP),
]


def completer(pieces, devant):
    """Le bouchage des dessous de Giga-Flowser, avec NOS pièces ; un rond commun aux coudes et aux genoux."""
    garde = GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G
    pret = RC.rendus(G.__name__, [s for s, _ in RENDUS_SANS], SOURCES)
    class GP: dessin = staticmethod(lambda sans=(): pret[sans])
    GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = _d, PIECES, RENDUS_SANS, GP
    try: GF.completer(pieces, devant)
    finally: GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = garde
    px = {p['nom']: p['px'] for p in pieces}
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 15), ('bras_l_haut', 'bras_l_avant', CO_L, 11),
                                     ('cuisse_p', 'tibia_p', GE_P, 16), ('cuisse_l', 'tibia_l', GE_L, 14)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items(): px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev): return nom not in ('tel1', 'tel2', 'tel3', 'tel4', 'aigrette_p', 'aigrette_l', 'cravate')


def tels(a, b=None, c=None, d=None): return dict(zip(TELS, (a, a if b is None else b, a if c is None else c, a if d is None else d)))


def vivant(nom, t):
    w = 2 * math.pi * t; s = math.sin(w); d = lambda o: math.sin(w - o)
    tic = max(0, math.sin((t - .5) * 2 * math.pi)) if t > .5 else 0
    if nom.startswith('attente'): return {**tels(6 * d(.4), 7 * d(1.6), 5 * d(2.4), 7 * d(3.2)), 'manteau': 1.6 * d(.8), 'cravate': 3 * d(1), 'aigrette_p': 2 * s - 5 * tic, 'aigrette_l': -2 * s + 5 * tic}
    if nom.startswith('course'): return {**tels(9 * d(.4), 10 + 9 * d(1.6), 9 * d(2.4), 10 + 8 * d(3.2)), 'manteau': 4 + 3 * math.sin(2 * w), 'cravate': 6 + 7 * d(1), 'aigrette_p': -7 + 3 * math.sin(2 * w), 'aigrette_l': -5 + 3 * math.sin(2 * w)}
    if nom == 'etourdi': return {**tels(24 + 3 * s, -40 + 3 * s, 6 * s, -26 + 3 * s), 'cravate': 5 * s, 'aigrette_p': -24 + 3 * s, 'aigrette_l': 26 - 3 * s, 'machoire': 8 + 3 * s}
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
    # la tête bascule d'un coup au dernier tiers, tient, puis revient : la chouette qui te fixe
    t = i / 8; s = math.sin(2 * math.pi * t); c = math.cos(2 * math.pi * t); b = (0, 0, 0, 0, -4, 17, 19, 8)[i]
    return P({'torse': 1.2 * s, 'tete': -1.6 * s + b, 'machoire': -3 + 3 * c}, bras('p', RP[0] + 2 * s, RP[1] + 5 * c), bras('l', RL[0] - 2 * s, RL[1] - 2 * s), sy=1 + .012 * s, sx=1 - .005 * s)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -7, 'tete': -8, 'machoire': 16, 'aigrette_p': 12, 'aigrette_l': -12, 'manteau': 5, 'cravate': 9, 'cuisse_p': 4, 'cuisse_l': -4}, tels(-22, 20, 10, 18),
          bras('p', RP[0] + 22, RP[1] - 40, -7), bras('l', RL[0] - 34, RL[1] - 22, -7), y=-1, sy=1.045, sx=.98)),
]
LANCER = [
    (0, P({'torse': -10, 'tete': -10, 'machoire': 12, 'aigrette_p': 14, 'aigrette_l': -14, 'manteau': 7, 'cravate': 10}, tels(-26, 24, 12, 20),
          bras('p', RP[0] + 26, RP[1] - 30, -10), bras('l', RL[0] - 42, RL[1] - 34, -10), x=-1.5, sy=1.04, sx=.98)),
    (.3, P({'torse': 11, 'tete': 1, 'machoire': 22, 'aigrette_p': -16, 'aigrette_l': -8, 'manteau': 8, 'cravate': 18, 'cuisse_p': -5, 'cuisse_l': 5}, tels(26, 34, 14, 30),
           bras('p', RP[0] + 30, RP[1] + 26, 11), bras('l', RL[0] + 34, RL[1] + 104, 11), x=3, sy=.96, sx=1.03)),
    (.65, P({'torse': 8, 'tete': 1, 'machoire': 17, 'aigrette_p': -10, 'aigrette_l': -5, 'manteau': 5, 'cravate': 8, 'cuisse_p': -4, 'cuisse_l': 4}, tels(16, 22, 8, 20),
            bras('p', RP[0] + 20, RP[1] + 16, 8), bras('l', RL[0] + 28, RL[1] + 90, 8), x=2)),
    (1, P({}, *REPOS)),
]
DASH = [
    (0, P({'torse': 6, 'tete': 4, 'cuisse_p': -6, 'cuisse_l': 6}, tels(-6), *REPOS, y=1.5, sx=1.04, sy=.95)),
    (.25, P({'torse': 15, 'tete': -10, 'machoire': 18, 'aigrette_p': -26, 'aigrette_l': -22, 'manteau': 14, 'cravate': 34, 'cuisse_p': 8, 'cuisse_l': -6}, tels(34, 40, 22, 38),
            bras('p', RP[0] + 26, RP[1] - 18, 23), bras('l', RL[0] + 10, RL[1] + 58, 23), rot=8, x=6, y=1)),
    (.6, P({'torse': 14, 'tete': -10, 'machoire': 20, 'aigrette_p': -28, 'aigrette_l': -24, 'manteau': 16, 'cravate': 30, 'cuisse_p': 7, 'cuisse_l': -5}, tels(38, 46, 26, 44),
           bras('p', RP[0] + 28, RP[1] - 14, 22), bras('l', RL[0] + 8, RL[1] + 54, 22), rot=8, x=7, y=1)),
    (1, P({'torse': 3}, tels(8), *REPOS, rot=2, x=2)),
]
DASH_ARR = [
    (0, P({}, *REPOS)),
    (.3, P({'torse': -8, 'tete': 5, 'machoire': 8, 'manteau': -6, 'cravate': -14, 'cuisse_p': 9, 'cuisse_l': -8}, tels(-24, -18, -10, -20), bras('p', RP[0] - 12, RP[1] - 20, -8), bras('l', RL[0] - 14, RL[1] - 12, -8), rot=-3, x=-3)),
    (1, P({'torse': -4, 'tete': 2, 'machoire': 4, 'cuisse_p': 5, 'cuisse_l': -4}, tels(-10), bras('p', RP[0] - 5, RP[1] - 8, -4), bras('l', RL[0] - 6, RL[1] - 5, -4), x=-2)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('p', *RP), jambes=.5, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE,
                          tete_course=-3, course_rot=3, dash_arriere=DASH_ARR,
                          bras_course=lambda s, c: (bras('p', RP[0] - 9 * s, RP[1] - 14 * s, c * .6), bras('l', RL[0] - 8 * s, RL[1] + 6 - 9 * s, c * .6)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('course', 'etourdi'):
    for _, _p in ANIMS[_n]['cles']:
        if id(_p) in _vus: continue
        _vus.add(id(_p))
        for _k in ('x', 'y'):
            if _k in _p: _p[_k] = _p[_k] * K
ANIMS['attente']['duree'] = 2.4
ANIMS['lancer']['images'] = [0, .15, .32, .7]
for _n in ('attente_tenir', 'course_tenir', 'plongeon', 'a_terre'):
    _a = ANIMS[_n]; _a['images'] = [0]; _a['cles'] = [(0, P({}, *REPOS)), (1, P({}, *REPOS))]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2


AU_SOL = [('dash', 'pas_dessous'), ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
