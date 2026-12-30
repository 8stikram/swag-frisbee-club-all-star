# -*- coding: utf-8 -*-
# DR MARIEGGBOULER, LE ROBOT-RENNE (ch. 9), LA FICHE D'ANIMATION. Dessin validé le 30/12 : hd_doc_ultime_v2.py.
# Ses gestes à lui :
#   - l'attente : la scie tourne, la moustache frémit, la pince s'ouvre, le petit pilote gigote sous sa verrière ;
#   - la charge : il se cambre, lève le canon, tous ses outils se dressent (« AAAH, dites AAAH ! ») ;
#   - le lancer : le recul du canon le repousse, le chapeau saute ;
#   - le dash : la piqûre, seringue et pince tendues devant ;
#   - la marche : lourde, un pied après l'autre.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
import hd_doc_ultime_v2 as G
import hd_rendu_cache as RC

SOURCES = ('hd_doc_ultime', 'hd_doc_ultime_a', 'hd_doc_ultime_c')
NOM_JS = 'DOC_ULTIME_HD'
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
FANTOME = {'couleur': '#ff8cc0', 'force': .6, 'opacite': .34}

EP_P, CO_P, MA_P = U(-32, -18), U(-54, 72), U(134, 106)          # la manche, le canon
EP_L, CO_L, MA_L = U(118, -18), U(146, -8), U(182, -58)          # la pince du Docteur Maboul
SE, SC, SM = U(-10, -8), U(-84, -50), U(-108, -114)              # la scie
IE, IC, IM = U(104, 10), U(160, 20), U(181, 70)                  # la seringue
HA_P, GE_P, PI_P = U(16, 106), U(-8, 146), U(-16, 200)
HA_L, GE_L, PI_L = U(80, 104), U(102, 142), U(106, 200)
COU = U(58, -40)

PIECES = [
    ('scie_haut',      'torse',        SE,          'Scie haut',        TOUT),
    ('scie_avant',     'scie_haut',    SC,          'Scie avant',       TOUT),
    ('scie',           'scie_avant',   SM,          'Scie',             TOUT),
    ('bras_l_haut',    'torse',        EP_L,        'Pince haut',       TOUT),
    ('bras_l_avant',   'bras_l_haut',  CO_L,        'Pince avant',      TOUT),
    ('serin_haut',     'torse',        IE,          'Seringue haut',    TOUT),
    ('serin_avant',    'serin_haut',   IC,          'Seringue avant',   TOUT),
    ('seringue',       'serin_avant',  IM,          'Seringue',         TOUT),
    ('pan_l',          'torse',        U(112, 60),  'Pan lointain',     TOUT),
    ('cuisse_l',       'bassin',       HA_L,        'Cuisse lointaine', TOUT),
    ('tibia_l',        'cuisse_l',     GE_L,        'Jambe lointaine',  TOUT),
    ('cuisse_p',       'bassin',       HA_P,        'Cuisse proche',    TOUT),
    ('tibia_p',        'cuisse_p',     GE_P,        'Jambe proche',     TOUT),
    ('torse',          'bassin',       U(48, 112),  'Corps',            TOUT),
    ('pan_p',          'torse',        U(-24, 94),  'Pan proche',       TOUT),
    ('cou',            'torse',        U(54, -24),  'Cou',              TOUT),
    ('blouse',         'torse',        U(48, 40),   'Blouse',           TOUT),
    ('bois_l',         'tete',         U(84, -138), 'Bois lointain',    TOUT),
    ('machoire',       'tete',         U(64, -62),  'Machoire',         TOUT),
    ('tete',           'cou',          COU,         'Tete',             TOUT),
    ('verriere',       'chapeau',      U(58, -186), 'Verriere',         TOUT),
    ('bois_p',         'tete',         U(28, -132), 'Bois proche',      TOUT),
    ('chapeau',        'tete',         U(60, -114), 'Chapeau',          TOUT),
    ('moustache',      'tete',         U(*(66 + 48 * 1.36, -82 + 12 * 1.36)), 'Moustache', TOUT),
    ('bras_p_haut',    'torse',        EP_P,        'Bras proche',      TOUT),
    ('bras_p_avant',   'bras_p_haut',  CO_P,        'Canon',            TOUT),
]
RACINE = ('bassin', U(48, 112))
_N = {p[3]: p[0] for p in PIECES}
_s = lambda *l: (l, tuple(_N[c] for c in l))
_A = ('Canon', 'Bras proche')
_T = ('Moustache', 'Chapeau', 'Bois proche', 'Verriere', 'Tete', 'Machoire', 'Bois lointain')
_B = _A + ('Blouse',)
_C = _A + _T + ('Cou', 'Blouse', 'Pan proche', 'Corps')
_D2 = _C + ('Cuisse proche', 'Jambe proche', 'Cuisse lointaine', 'Jambe lointaine', 'Pan lointain')
_E = _D2 + ('Seringue', 'Seringue avant', 'Seringue haut')
RENDUS_SANS = [_s(*l) for l in (
    ('Moustache',), ('Canon',), ('Chapeau', 'Verriere', 'Bois proche'), _A, _A + ('Moustache', 'Machoire'), _B, _A + _T, _A + _T + ('Cou', 'Pan proche'), _C,
    _C + ('Cuisse proche', 'Cuisse lointaine'), _D2, _D2 + ('Seringue',), _E, _E + ('Pince avant',), _E + ('Pince avant', 'Pince haut', 'Scie'))]


def completer(pieces, devant):
    garde = GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G
    pret = RC.rendus(G.__name__, [s for s, _ in RENDUS_SANS], SOURCES)
    class GP: dessin = staticmethod(lambda sans=(): pret[sans])
    GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = _d, PIECES, RENDUS_SANS, GP
    try: GF.completer(pieces, devant)
    finally: GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = garde
    px = {p['nom']: p['px'] for p in pieces}
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 15), ('bras_l_haut', 'bras_l_avant', CO_L, 10), ('scie_haut', 'scie_avant', SC, 7),
                                     ('serin_haut', 'serin_avant', IC, 7), ('cuisse_p', 'tibia_p', GE_P, 12), ('cuisse_l', 'tibia_l', GE_L, 11)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items(): px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev): return nom not in ('scie', 'verriere', 'seringue')


def outils(s1=0, s2=0, tour=0, i1=0, i2=0, i3=0):
    """Les deux bras de chirurgien : la scie (haut, avant, et sa roue), la seringue (haut, avant, aiguille)."""
    return {'scie_haut': s1, 'scie_avant': s2, 'scie': tour, 'serin_haut': i1, 'serin_avant': i2, 'seringue': i3}


def vivant(nom, t):
    w = 2 * math.pi * t; s = math.sin(w); d = lambda o: math.sin(w - o)
    if nom.startswith('attente'): return {'moustache': 2.4 * d(.6), 'pan_p': 2.5 * d(1), 'pan_l': -2.5 * d(1.2), 'bois_p': 1.2 * d(.5), 'bois_l': 1.2 * d(.7), 'machoire': 1.5 + 1.5 * d(.3)}
    if nom.startswith('course'): return {'moustache': 5 * d(.6), 'pan_p': 7 + 7 * d(.8), 'pan_l': 7 + 7 * d(1.1), 'bois_p': 2 * d(.5), 'bois_l': 2 * d(.7), 'machoire': 3 + 3 * s, **outils(5 * s, 6 * d(.5), 90 * t, -5 * s, -7 * d(.5))}
    if nom == 'etourdi': return {'moustache': 6 * s, 'machoire': 12, 'chapeau': 5 * d(.4), 'bois_p': -5 + 3 * s, 'bois_l': 5 + 3 * s, **outils(-26 + 4 * s, -44 + 6 * d(.6), 0, 24 + 4 * s, 26 - 5 * d(.6))}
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
    return P({'torse': .8 * s, 'cou': -1 * s, 'tete': 1.6 * c, 'chapeau': 1 * s, 'verriere': 3 * c}, outils(4 * s, 5 * c, 22.5 * i / 8 * 3, -4 * s, -6 * c, 3 * c),
             bras('p', RP[0] + 1.6 * s, RP[1] + 2 * s, .8 * s), bras('l', RL[0] - 3 * s, RL[1] - 6 * c, .8 * s), sy=1 + .008 * s)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
_CH = ({'torse': -9, 'cou': -4, 'tete': 9, 'machoire': 14, 'moustache': 5, 'chapeau': -4, 'pan_p': -6, 'pan_l': -6, 'cuisse_p': 5, 'cuisse_l': -5}, outils(16, 24, 60, -30, -40, -14))
CHARGE = [
    (0, P({'torse': 2}, *REPOS)),
    (.45, P(*_CH, bras('p', RP[0] + 26, RP[1] - 12, -9), bras('l', RL[0] - 34, RL[1] - 30, -9), x=-2, y=1)),
    (1, P(*_CH, bras('p', RP[0] + 26, RP[1] - 12, -9), bras('l', RL[0] - 34, RL[1] - 30, -9), x=-2, y=1)),
]
LANCER = [
    (0, P({'torse': 5, 'tete': -4, 'machoire': 6}, bras('p', RP[0] - 8, RP[1] - 4, 5), bras('l', *RL), x=1)),
    (.3, P({'torse': -7, 'cou': -3, 'tete': -4, 'machoire': 18, 'moustache': -9, 'chapeau': -9, 'verriere': 6, 'pan_p': 14, 'pan_l': 14, 'bois_p': -4, 'bois_l': -4, 'cuisse_p': 7, 'cuisse_l': -7}, outils(-10, -14, 40, 10, 14),
           bras('p', RP[0] + 24, RP[1] - 14, -7), bras('l', RL[0] - 16, RL[1] - 14, -7), x=-4)),
    (.65, P({'torse': -3, 'tete': -1, 'machoire': 8, 'moustache': -4, 'chapeau': -3, 'pan_p': 8, 'pan_l': 8, 'cuisse_p': 4, 'cuisse_l': -4}, outils(-5, -6, 60, 5, 7), bras('p', RP[0] + 10, RP[1] - 6, -3), bras('l', *RL), x=-2)),
    (1, P({}, *REPOS)),
]
DASH = [
    (0, P({'torse': -6, 'tete': 4}, outils(8, 10, 0, 20, 30, 8), *REPOS, y=1, sx=1.02, sy=.98)),
    (.25, P({'torse': 9, 'cou': 3, 'tete': -8, 'machoire': 14, 'moustache': 10, 'pan_p': 26, 'pan_l': 24, 'cuisse_p': 13, 'cuisse_l': -14}, outils(-14, -20, 90, -34, -64, -12),
            bras('p', RP[0] + 24, RP[1] + 12, 14), bras('l', 14, 2, 14), rot=5, x=6)),
    (.6, P({'torse': 9, 'cou': 3, 'tete': -8, 'machoire': 14, 'moustache': 12, 'pan_p': 30, 'pan_l': 28, 'cuisse_p': 15, 'cuisse_l': -16}, outils(-16, -24, 180, -38, -68, -14),
           bras('p', RP[0] + 28, RP[1] + 14, 14), bras('l', 10, -2, 14), rot=5, x=7)),
    (1, P({'torse': 4, 'pan_p': 12, 'pan_l': 12}, outils(-6, -8, 200, -14, -24, -4), *REPOS, rot=2, x=2)),
]
DASH_ARR = [
    (0, P({}, *REPOS)),
    (.3, P({'torse': -6, 'tete': 5, 'pan_p': -12, 'pan_l': -12, 'cuisse_p': 7, 'cuisse_l': -6}, outils(8, 8, 30, 8, 8), *REPOS, rot=-3, x=-3)),
    (1, P({'torse': -3, 'pan_p': -8, 'pan_l': -8, 'cuisse_p': 4, 'cuisse_l': -4}, *REPOS, x=-2)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('p', *RP), jambes=.55, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE,
                          tete_course=-2, course_rot=2, dash_arriere=DASH_ARR,
                          bras_course=lambda s, c: (bras('p', RP[0] + 6 * s, RP[1] + 8 * s, c), bras('l', RL[0] - 6 * s, RL[1] - 8 * s, c)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('course', 'etourdi'):
    for _, _p in ANIMS[_n]['cles']:
        if id(_p) in _vus: continue
        _vus.add(id(_p))
        for _k in ('x', 'y'):
            if _k in _p: _p[_k] = _p[_k] * K
for _i, (_, _p) in enumerate(ANIMS['etourdi']['cles']): _p.update(bras('p', RP[0] - 4 + 2 * (_i % 2), RP[1] + 20 + 4 * (_i % 2)))   # sonné, le canon pend sans racler le sol
ANIMS['attente']['duree'] = 1.7
ANIMS['charge']['images'] = [0, .2, .45]
ANIMS['lancer']['images'] = [0, .15, .32, .7]
for _n in ('attente_tenir', 'course_tenir', 'plongeon', 'a_terre'):
    _a = ANIMS[_n]; _a['images'] = [0]; _a['cles'] = [(0, P({}, *REPOS)), (1, P({}, *REPOS))]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2


AU_SOL = [('dash', 'pas_dessous'), ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
