# -*- coding: utf-8 -*-
# KYUBI-SMASHER, FORME ULTIME (ch. 6), LA FICHE D'ANIMATION. Dessin validé le
# 29/12 : hd_kyubi_ultime_v2.py. Ses gestes à lui :
#   - l'attente : il gronde, la gueule fume, les neuf queues ondulent en vague ;
#   - la marche : lourde, voûtée, la main griffue fauche devant ;
#   - la charge : la tête se dresse, la gueule s'ouvre en grand (la boule de chakra) ;
#   - le lancer : tout part en avant, la gueule crache, les queues claquent ;
#   - le dash : la ruée, tête basse, la main griffue devant, les queues à plat.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
from hd_bestiaire import plus_pres
import hd_kyubi_ultime_v2 as G
import hd_rendu_cache as RC

SOURCES = ('hd_kyubi_ultime', 'hd_jingle_ultime')
NOM_JS = 'KYUBI_ULTIME_HD'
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
REDRESSER = {'tete': 6}
FANTOME = {'couleur': '#ff8a2a', 'force': .65, 'opacite': .36}

EP_P, CO_P, MA_P = U(42, 48), U(14, 106), U(150, 112)
EP_L, CO_L, MA_L = U(146, 40), U(174, 100), U(232, 97)
HA_P, GE_P, CH_P, PI_P = U(62, 112), U(82, 146), U(34, 168), U(48, 199)
HA_L, GE_L, CH_L, PI_L = U(108, 112), U(156, 138), U(136, 170), U(160, 199)
avant_p = plus_pres((CO_P, MA_P), (EP_P, CO_P))
avant_l = plus_pres((CO_L, MA_L), (EP_L, CO_L))
_tp, _tl = plus_pres((GE_P, CH_P), (HA_P, GE_P)), plus_pres((GE_L, CH_L), (HA_L, GE_L))
bas_p = lambda x, y: y > U(0, 166)[1] or _tp(x, y)
bas_l = lambda x, y: y > U(0, 166)[1] or _tl(x, y)
QUEUES = ['queue%d' % (i + 1) for i in range(9)]
_q = lambda i: (QUEUES[i], 'bassin', U(62, 108), 'Queue %d' % (i + 1), TOUT)

PIECES = [_q(i) for i in (1, 7, 3, 5, 0, 8, 2, 6, 4)] + [
    ('bras_l_haut',  'torse',       EP_L,          'Bras lointain',     lambda x, y: not avant_l(x, y)),
    ('bras_l_avant', 'bras_l_haut', CO_L,          'Bras lointain',     avant_l),
    ('cuisse_l',     'bassin',      HA_L,          'Jambe lointaine',   lambda x, y: not bas_l(x, y)),
    ('tibia_l',      'cuisse_l',    GE_L,          'Jambe lointaine',   bas_l),
    ('torse',        'bassin',      U(80, 112),    'Corps',             TOUT),
    ('cuisse_p',     'bassin',      HA_P,          'Jambe proche',      lambda x, y: not bas_p(x, y)),
    ('tibia_p',      'cuisse_p',    GE_P,          'Jambe proche',      bas_p),
    ('oreille_l',    'tete',        U(172, -40),   'Oreille lointaine', TOUT),
    ('machoire',     'tete',        U(156, 8),     'Machoire',          TOUT),
    ('tete',         'torse',       U(134, 4),     'Tete',              TOUT),
    ('oreille_p',    'tete',        U(146, -28),   'Oreille proche',    TOUT),
    ('epaules',      'torse',       U(44, 40),     'Epaules',           TOUT),
    ('bras_p_haut',  'torse',       EP_P,          'Bras proche',       lambda x, y: not avant_p(x, y)),
    ('bras_p_avant', 'bras_p_haut', CO_P,          'Bras proche',       avant_p),
    ('bande',        'bras_p_haut', U(30, 72),     'Bande',             TOUT),
]
RACINE = ('bassin', U(84, 114))
BP = ('bras_p_haut', 'bras_p_avant')
RENDUS_SANS = [
    (('Bande',), ('bande',)),
    (('Bras proche', 'Bande'), BP + ('bande',)),
    (('Jambe proche', 'Bras proche', 'Bande'), ('cuisse_p', 'tibia_p') + BP),
    (('Jambe lointaine',), ('cuisse_l', 'tibia_l')),
    (('Oreille proche',), ('oreille_p',)),
    (('Machoire',), ('machoire',)),
    (('Tete', 'Machoire', 'Oreille proche', 'Oreille lointaine'), ('tete', 'machoire', 'oreille_p', 'oreille_l')),
    (('Epaules',), ('epaules',)),
    (('Bras lointain',), ('bras_l_haut', 'bras_l_avant')),
    (('Corps', 'Epaules', 'Bras proche', 'Bande', 'Jambe proche', 'Jambe lointaine', 'Tete', 'Oreille proche'),
     ('torse', 'epaules', 'cuisse_p', 'cuisse_l', 'tibia_p', 'tibia_l', 'tete', 'oreille_p') + BP + ('bande',)),
    (('Queue 1', 'Queue 3', 'Queue 5', 'Queue 7', 'Queue 9', 'Corps', 'Epaules', 'Bras proche', 'Bande', 'Jambe proche', 'Tete'),
     ('queue1', 'queue3', 'queue5', 'queue7', 'queue9', 'torse', 'epaules', 'cuisse_p', 'tibia_p', 'tete', 'bande') + BP),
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
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 18), ('bras_l_haut', 'bras_l_avant', CO_L, 14),
                                     ('cuisse_p', 'tibia_p', GE_P, 17), ('cuisse_l', 'tibia_l', GE_L, 14)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items(): px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev): return not nom.startswith('queue') and nom not in ('oreille_p', 'oreille_l', 'bande')


def queues(f, a=0.0):
    """f(i) : l'angle de chaque queue, de la plus basse (0) à la plus haute (8)."""
    return {QUEUES[i]: f(i) + a for i in range(9)}


def vivant(nom, t):
    w = 2 * math.pi * t; s = math.sin(w); d = lambda o: math.sin(w - o)
    tic = max(0, math.sin(w * 3)) * (1 if .55 < t < .88 else 0)
    if nom.startswith('attente'): return {**queues(lambda i: 5.5 * d(i * .62)), 'oreille_p': 2 * d(.6) + 7 * tic, 'oreille_l': -2 * d(.6) - 4 * tic, 'bande': 2 * s}
    if nom.startswith('course'): return {**queues(lambda i: 7 * math.sin(2 * w - i * .6) - (i - 4) * 2), 'oreille_p': -6 + 4 * math.sin(2 * w), 'oreille_l': -8 + 4 * math.sin(2 * w), 'bande': 4 * s}
    if nom == 'etourdi': return {**queues(lambda i: -(i * 5.5) + 3 * d(i * .5)), 'oreille_p': -14 + 3 * s, 'oreille_l': 16 - 3 * s}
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
    t = i / 8; s = math.sin(2 * math.pi * t); c = math.cos(2 * math.pi * t)
    return P({'torse': 1.3 * s, 'tete': -2.2 * s, 'machoire': -3 + 3.5 * c}, bras('p', RP[0] + 1.5 * s, RP[1] + 2.5 * c), bras('l', RL[0] - 2 * s, RL[1] - 5 * s), sy=1 + .012 * s, sx=1 - .005 * s)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -9, 'tete': -13, 'machoire': 15, 'oreille_p': -10, 'oreille_l': -12, 'cuisse_p': 5, 'cuisse_l': -5}, queues(lambda i: (i - 4) * 3.2),
          bras('p', RP[0] + 18, RP[1] + 12, -9), bras('l', RL[0] - 26, RL[1] - 52, -9), x=-1, sy=1.03, sx=.985)),
]
LANCER = [
    (0, P({'torse': -12, 'tete': -15, 'machoire': 12, 'oreille_p': -12, 'oreille_l': -14, 'cuisse_p': 7, 'cuisse_l': -6}, queues(lambda i: (i - 4) * 4 - 8),
          bras('p', RP[0] + 24, RP[1] + 14, -12), bras('l', RL[0] - 34, RL[1] - 72, -12), x=-1.5, sy=1.04, sx=.98)),
    (.3, P({'torse': 9, 'tete': 2, 'machoire': 17, 'oreille_p': 10, 'oreille_l': 8, 'cuisse_p': -5, 'cuisse_l': 5}, queues(lambda i: 16 + i * 2.2),
           bras('p', RP[0] - 8, RP[1] - 4, 9), bras('l', RL[0] - 22, RL[1] + 26, 9), x=2.5, sy=.96, sx=1.03)),
    (.65, P({'torse': 7, 'tete': 1, 'machoire': 14, 'oreille_p': 6, 'oreille_l': 5, 'cuisse_p': -4, 'cuisse_l': 4}, queues(lambda i: 11 + i * 1.6),
            bras('p', RP[0] - 5, RP[1] - 2, 7), bras('l', RL[0] - 16, RL[1] + 18, 7), x=2)),
    (1, P({}, *REPOS)),
]
DASH = [
    (0, P({'torse': 6, 'tete': 5, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 6, 'tibia_l': 5}, queues(lambda i: -(i * 2)), *REPOS, y=1.5, sx=1.04, sy=.95)),
    (.25, P({'torse': 13, 'tete': -8, 'machoire': 12, 'oreille_p': -14, 'oreille_l': -18, 'cuisse_p': 16, 'tibia_p': 18, 'cuisse_l': -18, 'tibia_l': 8}, queues(lambda i: 6 - i * 9.5),
            bras('p', 158, 70, 21), bras('l', 12, -8, 21), rot=8, x=6, y=1)),
    (.6, P({'torse': 12, 'tete': -8, 'machoire': 14, 'oreille_p': -16, 'oreille_l': -20, 'cuisse_p': 14, 'tibia_p': 18, 'cuisse_l': -16, 'tibia_l': 8}, queues(lambda i: 4 - i * 9.5),
           bras('p', 156, 68, 20), bras('l', 8, -12, 20), rot=8, x=7, y=1)),
    (1, P({'torse': 3}, queues(lambda i: -(i * 2.5)), *REPOS, rot=2, x=2)),
]
DASH_ARR = [
    (0, P({}, *REPOS)),
    (.3, P({'torse': -8, 'tete': 5, 'machoire': 8, 'cuisse_p': 9, 'cuisse_l': -8}, queues(lambda i: 10), bras('p', RP[0] - 12, RP[1] - 10, -8), bras('l', RL[0] - 18, RL[1] - 30, -8), rot=-3, x=-3)),
    (1, P({'torse': -4, 'tete': 2, 'machoire': 4, 'cuisse_p': 5, 'cuisse_l': -4}, queues(lambda i: 5), bras('p', RP[0] - 5, RP[1] - 4, -4), bras('l', RL[0] - 8, RL[1] - 14, -4), x=-2)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('p', *RP), jambes=.5, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE,
                          tete_course=-3, course_rot=4, dash_arriere=DASH_ARR,
                          bras_course=lambda s, c: (bras('p', RP[0] - 5 * s, RP[1] - 7 * s, c * .6), bras('l', RL[0] - 14 - 20 * s, RL[1] - 16 - 26 * s, c * .6)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('course', 'etourdi'):
    for _, _p in ANIMS[_n]['cles']:
        if id(_p) in _vus: continue
        _vus.add(id(_p))
        for _k in ('x', 'y'):
            if _k in _p: _p[_k] = _p[_k] * K
ANIMS['attente']['duree'] = 2.2
ANIMS['lancer']['images'] = [0, .15, .32, .7]
for _n in ('attente_tenir', 'course_tenir', 'plongeon', 'a_terre'):
    _a = ANIMS[_n]; _a['images'] = [0]; _a['cles'] = [(0, P({}, *REPOS)), (1, P({}, *REPOS))]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2


AU_SOL = [('dash', 'pas_dessous'), ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
