# -*- coding: utf-8 -*-
# RYLO ZORGETA, FORME ULTIME (ch. 9), LA FICHE D'ANIMATION. Dessin validé le 29/12 : hd_rylo_ultime_v2.py.
# Ses gestes à lui :
#   - l'attente : les ailes d'ombre respirent, les deux bras de ténèbres balancent leurs sabres, il couve sa boule ;
#   - la charge : le VRAI geste du Final Flash, les deux bras s'écartent en grand, le buste se cambre ;
#   - le lancer : les deux mains claquent ensemble devant lui, bras tendus ;
#   - le dash : les deux sabres d'ombre s'abattent vers l'avant, les ailes repliées ;
#   - la course : penché, presque en vol.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
import hd_rylo_ultime_v2 as G
import hd_rendu_cache as RC

SOURCES = ('hd_rylo_ultime',)
NOM_JS = 'RYLO_ULTIME_HD'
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
REDRESSER = {}
CAPES = ('cape',)
CAPES_VIDES = ()   # le dessous de la cape est déjà dessiné (rendus sans les jambes) : rien à remplir
FANTOME = {'couleur': '#b070ff', 'force': .65, 'opacite': .36}

EP_P, CO_P, MA_P = U(60, 38), U(108, 88), U(192, 76)
EP_L, CO_L, MA_L = U(144, 34), U(182, 68), U(214, 48)
OE_P, OC_P, OM_P = U(66, 22), U(8, -8), U(-31, -76)
OE_L, OC_L, OM_L = U(130, 22), U(180, -14), U(211, -70)
HA_P, GE_P, PI_P = U(84, 107), U(48, 150), U(18, 200)
HA_L, GE_L, PI_L = U(117, 106), U(158, 144), U(160, 200)

PIECES = [
    ('eclipse',       'torse',         U(98, -18),  'Eclipse',              TOUT),
    ('aile_l',        'torse',         U(116, 30),  'Aile lointaine',       TOUT),
    ('aile_p',        'torse',         U(84, 30),   'Aile proche',          TOUT),
    ('criniere',      'torse',         U(92, -14),  'Criniere',             TOUT),
    ('cape',          'torse',         U(96, 44),   'Cape',                 TOUT),
    ('sabre_ol',      'ombre_l_avant', OM_L,        'Sabre ombre lointain', TOUT),
    ('ombre_l_haut',  'torse',         OE_L,        'Ombre lointain haut',  TOUT),
    ('ombre_l_avant', 'ombre_l_haut',  OC_L,        'Ombre lointain avant', TOUT),
    ('sabre_op',      'ombre_p_avant', OM_P,        'Sabre ombre proche',   TOUT),
    ('ombre_p_haut',  'torse',         OE_P,        'Ombre proche haut',    TOUT),
    ('ombre_p_avant', 'ombre_p_haut',  OC_P,        'Ombre proche avant',   TOUT),
    ('cuisse_l',      'bassin',        HA_L,        'Cuisse lointaine',     TOUT),
    ('tibia_l',       'cuisse_l',      GE_L,        'Jambe lointaine',      TOUT),
    ('cuisse_p',      'bassin',        HA_P,        'Cuisse proche',        TOUT),
    ('tibia_p',       'cuisse_p',      GE_P,        'Jambe proche',         TOUT),
    ('torse',         'bassin',        U(100, 106), 'Corps',                TOUT),
    ('bras_l_haut',   'torse',         EP_L,        'Bras lointain haut',   TOUT),
    ('bras_l_avant',  'bras_l_haut',   CO_L,        'Bras lointain avant',  TOUT),
    ('epaule_l',      'torse',         U(148, 24),  'Epaule lointaine',     TOUT),
    ('tete',          'torse',         U(104, 12),  'Tete',                 TOUT),
    ('sabre_d',       'tete',          U(124, 2),   'Sabre dents',          TOUT),
    ('soleil',        'bras_p_avant',  U(*G.SOL),   'Soleil',               TOUT),
    ('bras_p_haut',   'torse',         EP_P,        'Bras proche haut',     TOUT),
    ('bras_p_avant',  'bras_p_haut',   CO_P,        'Bras proche avant',    TOUT),
    ('epaule_p',      'torse',         U(56, 28),   'Epaule proche',        TOUT),
]
RACINE = ('bassin', U(100, 106))
_N = {p[3]: p[0] for p in PIECES}
_s = lambda *l: (l, tuple(_N[c] for c in l))
_A = ('Bras proche haut', 'Bras proche avant', 'Epaule proche', 'Soleil')
_B = _A + ('Bras lointain haut', 'Bras lointain avant', 'Epaule lointaine', 'Tete', 'Sabre dents')
_C = _B + ('Corps',)
_D2 = _C + ('Cuisse proche', 'Jambe proche', 'Cuisse lointaine', 'Jambe lointaine')
_E = _D2 + ('Ombre proche haut', 'Ombre proche avant', 'Sabre ombre proche', 'Ombre lointain haut', 'Ombre lointain avant', 'Sabre ombre lointain')
RENDUS_SANS = [_s(*l) for l in (
    ('Soleil',), ('Bras proche avant', 'Soleil'), ('Epaule proche', 'Epaule lointaine'), _A, _A + ('Bras lointain avant',), _B, _C,
    _C + ('Cuisse proche', 'Cuisse lointaine'), _D2, _E, _E + ('Cape',), _E + ('Cape', 'Criniere'), _E + ('Cape', 'Criniere', 'Aile proche', 'Aile lointaine'))]


def completer(pieces, devant):
    garde = GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G
    pret = RC.rendus(G.__name__, [s for s, _ in RENDUS_SANS], SOURCES)
    class GP: dessin = staticmethod(lambda sans=(): pret[sans])
    GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = _d, PIECES, RENDUS_SANS, GP
    try: GF.completer(pieces, devant)
    finally: GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = garde
    px = {p['nom']: p['px'] for p in pieces}
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 10), ('bras_l_haut', 'bras_l_avant', CO_L, 8), ('ombre_p_haut', 'ombre_p_avant', OC_P, 9),
                                     ('ombre_l_haut', 'ombre_l_avant', OC_L, 8), ('cuisse_p', 'tibia_p', GE_P, 11), ('cuisse_l', 'tibia_l', GE_L, 10)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items(): px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev): return nom not in ('soleil', 'sabre_d', 'sabre_op', 'sabre_ol')


def ailes(h, r=0):
    """h : de combien elles se lèvent ; r : repliées vers l'arrière."""
    return {'aile_p': h + r, 'aile_l': -h + r}


def ombres(p, p2, l, l2, sp=0, sl=0): return {'ombre_p_haut': p, 'ombre_p_avant': p2, 'ombre_l_haut': l, 'ombre_l_avant': l2, 'sabre_op': sp, 'sabre_ol': sl}


def vivant(nom, t):
    w = 2 * math.pi * t; s = math.sin(w); d = lambda o: math.sin(w - o)
    if nom.startswith('attente'): return {**ailes(6 * s), 'eclipse': 4 * d(.5), 'criniere': 3 * d(1), 'cape': 3 * d(1.3)}
    if nom.startswith('course'): return {**ailes(12 * s, 10), 'eclipse': 5 * s, 'criniere': 10 + 5 * d(.8), 'cape': 12 + 5 * d(1.2), **ombres(-14 + 4 * s, -8, -18 - 4 * s, -14)}
    if nom == 'etourdi': return {**ailes(-20 + 4 * s), 'eclipse': 6 * s, 'criniere': 4 * d(1), **ombres(-52 + 4 * s, -30, 58 - 4 * s, 44)}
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
    return P({'torse': 1.2 * s, 'tete': -1.6 * s}, ombres(4 * s, 5 * c, -4 * s, -5 * c), bras('p', RP[0] + 2 * s, RP[1] + 3 * s, 1.2 * s), bras('l', RL[0] + 2 * s, RL[1] + 3 * s, 1.2 * s), sy=1 + .010 * s)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
CHARGE = [
    (0, P({'torse': 3}, *REPOS)),
    (.45, P({'torse': -13, 'tete': 6, 'eclipse': -14, 'criniere': -6, 'cape': -8, 'cuisse_p': 6, 'cuisse_l': -6}, ailes(20), ombres(16, 14, -16, -14),
          bras('p', 184, 210, -13), bras('l', -14, -28, -13), x=-1, y=1)),
    (1, P({'torse': -13, 'tete': 6, 'eclipse': -14, 'criniere': -6, 'cape': -8, 'cuisse_p': 6, 'cuisse_l': -6}, ailes(20), ombres(16, 14, -16, -14),
          bras('p', 184, 210, -13), bras('l', -14, -28, -13), x=-1, y=1)),
]
LANCER = [
    (0, P({'torse': -15, 'tete': 7, 'cape': -10}, ailes(24), ombres(20, 16, -20, -16), bras('p', 176, 202, -15), bras('l', -16, -30, -15), x=-1.5, y=1)),
    (.3, P({'torse': 11, 'tete': -6, 'eclipse': 10, 'criniere': 14, 'cape': 20, 'cuisse_p': 8, 'cuisse_l': -8}, ailes(-16, 14), ombres(-20, -16, -14, -18),
           bras('p', 18, -4, 11), bras('l', 10, -4, 11), x=4, y=1)),
    (.65, P({'torse': 9, 'tete': -5, 'eclipse': 7, 'criniere': 12, 'cape': 17, 'cuisse_p': 7, 'cuisse_l': -7}, ailes(-12, 12), ombres(-16, -12, -12, -14),
            bras('p', 20, -2, 9), bras('l', 12, -2, 9), x=3, y=1)),
    (1, P({}, *REPOS)),
]
DASH = [
    (0, P({'torse': -6, 'cape': -6}, ailes(14), ombres(-22, -26, -26, -24), *REPOS, y=1, sx=1.02, sy=.98)),
    (.25, P({'torse': 15, 'tete': -10, 'criniere': 20, 'cape': 30, 'cuisse_p': 12, 'cuisse_l': -14}, ailes(-10, 26), ombres(76, 52, 34, 36),
            bras('p', 128, 104, 21), bras('l', 74, 40, 21), rot=6, x=6)),
    (.6, P({'torse': 15, 'tete': -10, 'criniere': 24, 'cape': 34, 'cuisse_p': 14, 'cuisse_l': -16}, ailes(-14, 30), ombres(92, 60, 48, 44),
           bras('p', 132, 110, 21), bras('l', 78, 44, 21), rot=6, x=7)),
    (1, P({'torse': 5, 'cape': 12, 'criniere': 8}, ailes(-4, 10), ombres(36, 24, 18, 16), *REPOS, rot=2, x=2)),
]
DASH_ARR = [
    (0, P({}, *REPOS)),
    (.3, P({'torse': -8, 'cape': -16, 'criniere': -8, 'cuisse_p': 8, 'cuisse_l': -7}, ailes(-14, -8), ombres(14, 10, -20, -14), *REPOS, rot=-4, x=-3)),
    (1, P({'torse': -4, 'cape': -10, 'cuisse_p': 5, 'cuisse_l': -4}, ailes(-8, -4), ombres(8, 6, -12, -8), *REPOS, x=-2)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('p', *RP), jambes=.6, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE,
                          tete_course=-4, course_rot=5, dash_arriere=DASH_ARR,
                          bras_course=lambda s, c: (bras('p', RP[0] + 6 * s, RP[1] + 8 * s, c), bras('l', RL[0] - 6 * s, RL[1] - 8 * s, c)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('course', 'etourdi'):
    for _, _p in ANIMS[_n]['cles']:
        if id(_p) in _vus: continue
        _vus.add(id(_p))
        for _k in ('x', 'y'):
            if _k in _p: _p[_k] = _p[_k] * K
ANIMS['attente']['duree'] = 1.9
ANIMS['charge']['images'] = [0, .2, .45]
ANIMS['lancer']['images'] = [0, .15, .32, .7]
for _n in ('attente_tenir', 'course_tenir', 'plongeon', 'a_terre'):
    _a = ANIMS[_n]; _a['images'] = [0]; _a['cles'] = [(0, P({}, *REPOS)), (1, P({}, *REPOS))]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2


AU_SOL = [('dash', 'pas_dessous'), ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
