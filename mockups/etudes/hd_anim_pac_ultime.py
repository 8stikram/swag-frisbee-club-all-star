# -*- coding: utf-8 -*-
# PAC-MICKELIX, FORME ULTIME « La Grande Gueule » (ch. 8), LA FICHE D'ANIMATION.
# Choix A du 29/12, dessin : hd_pac_ultime_v2.py. Ses gestes à lui :
#   - l'attente : il se dandine, puis la mâchoire claque deux fois, WAK-WAK ;
#   - la marche : il croque à chaque pas, comme dans son jeu ;
#   - la charge : la tête bascule en arrière, la gueule s'ouvre en grand ;
#   - le lancer : CROC, la gueule se referme d'un coup, puis recrache ;
#   - le dash : gueule béante au ras du sol, les bras en arrière.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
from hd_bestiaire import plus_pres
import hd_pac_ultime_v2 as G
import hd_rendu_cache as RC

SOURCES = ('hd_pac_ultime',)
NOM_JS = 'PAC_ULTIME_HD'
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
FANTOME = {'couleur': '#ffd050', 'force': .65, 'opacite': .36}

EP_P, CO_P, MA_P = U(-22, 74), U(-76, 88), U(-76, 14)
EP_L, CO_L, MA_L = U(108, 92), U(214, 129), U(256, 94)
HA_P, GE_P, PI_P = U(38, 126), U(22, 152), U(34, 172)
HA_L, GE_L, PI_L = U(104, 120), U(124, 148), U(124, 172)
CHARN = U(*G.CHARNIERE)
avant_p = plus_pres((CO_P, MA_P), (EP_P, CO_P))
avant_l = plus_pres((CO_L, MA_L), (EP_L, CO_L))
bas = lambda x, y: y > U(0, 152)[1]

PIECES = [
    ('queue',        'torse',       U(-6, 108),    'Queue',              TOUT),
    ('oreille_l',    'torse',       U(110, -70),   'Oreille lointaine',  TOUT),
    ('oreille_p',    'torse',       U(16, -54),    'Oreille proche',     TOUT),
    ('bras_l_haut',  'torse',       EP_L,          'Bras lointain',      lambda x, y: not avant_l(x, y)),
    ('bras_l_avant', 'bras_l_haut', CO_L,          'Bras lointain',      avant_l),
    ('cuisse_l',     'bassin',      HA_L,          'Jambe lointaine',    lambda x, y: not bas(x, y)),
    ('tibia_l',      'cuisse_l',    GE_L,          'Jambe lointaine',    bas),
    ('cuisse_p',     'bassin',      HA_P,          'Jambe proche',       lambda x, y: not bas(x, y)),
    ('tibia_p',      'cuisse_p',    GE_P,          'Jambe proche',       bas),
    ('fond',         'torse',       CHARN,         'Fond',               TOUT),
    ('langue',       'machoire',    U(60, 72),     'Langue',             TOUT),
    ('gorge',        'torse',       CHARN,         'Gorge',              TOUT),
    ('machoire',     'torse',       CHARN,         'Machoire',           TOUT),
    ('torse',        'bassin',      U(66, 140),    'Tete',               TOUT),
    ('borne',        'torse',       U(8, 60),      'Borne',              TOUT),
    ('tete',         'torse',       U(70, -40),    'Yeux',               TOUT),
    ('bras_p_haut',  'torse',       EP_P,          'Bras proche',        lambda x, y: not avant_p(x, y)),
    ('bras_p_avant', 'bras_p_haut', CO_P,          'Bras proche',        avant_p),
]
RACINE = ('bassin', U(70, 132))
BP, BL, JP, JL = ('bras_p_haut', 'bras_p_avant'), ('bras_l_haut', 'bras_l_avant'), ('cuisse_p', 'tibia_p'), ('cuisse_l', 'tibia_l')
_1, _2 = ('Bras proche',), ('Bras proche', 'Yeux', 'Borne')
_3 = _2 + ('Tete',); _4 = _3 + ('Machoire',); _5 = _4 + ('Gorge', 'Langue', 'Fond')
RENDUS_SANS = [
    (_1, BP), (_2, BP + ('tete', 'borne')), (_3, BP + ('tete', 'borne', 'torse')), (_4, BP + ('tete', 'borne', 'torse', 'machoire')),
    (_4 + ('Gorge',), BP + ('tete', 'borne', 'torse', 'machoire', 'gorge')),
    (_4 + ('Gorge', 'Langue'), BP + ('tete', 'borne', 'torse', 'machoire', 'gorge', 'langue')),
    (_5, BP + ('tete', 'borne', 'torse', 'machoire', 'gorge', 'langue', 'fond')),
    (_5 + ('Jambe proche',), BP + JP + ('tete', 'borne', 'torse', 'machoire', 'gorge', 'langue', 'fond')),
    (_5 + ('Jambe proche', 'Jambe lointaine'), BP + JP + JL + ('tete', 'borne', 'torse', 'machoire', 'gorge', 'langue', 'fond')),
    (_5 + ('Jambe proche', 'Jambe lointaine', 'Bras lointain'), BP + JP + JL + BL + ('tete', 'borne', 'torse', 'machoire', 'gorge', 'langue', 'fond')),
    (_5 + ('Oreille proche',), BP + ('tete', 'borne', 'torse', 'machoire', 'gorge', 'langue', 'fond', 'oreille_p')),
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
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 12), ('bras_l_haut', 'bras_l_avant', CO_L, 10),
                                     ('cuisse_p', 'tibia_p', GE_P, 11), ('cuisse_l', 'tibia_l', GE_L, 10)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items(): px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev): return nom not in ('queue', 'oreille_p', 'oreille_l', 'langue')


def vivant(nom, t):
    w = 2 * math.pi * t; s = math.sin(w); d = lambda o: math.sin(w - o)
    if nom.startswith('attente'): return {'queue': 5 * d(.6), 'oreille_p': 2.5 * d(1), 'oreille_l': 2.5 * d(1.3), 'langue': 3 * d(1.2)}
    if nom.startswith('course'):
        m = math.cos(2 * w); return {'machoire': -30 + 34 * m, 'langue': 10 * math.sin(2 * w), 'queue': 9 * d(.6), 'oreille_p': -4 * m, 'oreille_l': -4 * m, 'gorge': 0}
    if nom == 'etourdi': return {'machoire': 10 + 5 * s, 'langue': 16 + 5 * s, 'queue': 8 * s, 'oreille_p': -16 + 4 * s, 'oreille_l': 14 - 4 * s, 'tete': 6 * s}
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
    # il se dandine, puis WAK-WAK : la mâchoire claque deux fois
    t = i / 8; s = math.sin(2 * math.pi * t); m = (0, 3, 5, 6, -58, 4, -58, 2)[i]; h = 5 if m < -30 else 0
    return P({'torse': 1.6 * s + h * .5, 'machoire': m, 'langue': 10 if m < -30 else 0, 'oreille_p': -h, 'oreille_l': -h}, bras('p', RP[0] + 3 * s, RP[1] + 6 * s), bras('l', RL[0] - 3 * s, RL[1] - 5 * s), sy=1 + .014 * s - h * .004, sx=1 - .008 * s + h * .003)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -15, 'machoire': 25, 'langue': -14, 'queue': 14, 'oreille_p': -10, 'oreille_l': -10, 'tete': -2, 'cuisse_p': 5, 'cuisse_l': -5},
          bras('p', RP[0] + 10, RP[1] - 26, -15), bras('l', RL[0] - 8, RL[1] - 42, -15), y=-1, sy=1.04, sx=1.01)),
]
LANCER = [
    (0, P({'torse': -16, 'machoire': 28, 'langue': -16, 'queue': 16, 'oreille_p': -12, 'oreille_l': -12}, bras('p', RP[0] + 14, RP[1] - 30, -16), bras('l', RL[0] - 10, RL[1] - 46, -16), x=-1.5, sy=1.04)),
    (.3, P({'torse': 14, 'machoire': -72, 'langue': 24, 'queue': -14, 'oreille_p': 14, 'oreille_l': 14, 'cuisse_p': -5, 'cuisse_l': 5}, bras('p', RP[0] - 14, RP[1] + 20, 14), bras('l', RL[0] + 10, RL[1] + 26, 14), x=4, sy=.94, sx=1.05)),
    (.65, P({'torse': 6, 'machoire': 14, 'langue': -10, 'queue': -6, 'oreille_p': 6, 'oreille_l': 6}, bras('p', RP[0] - 6, RP[1] + 10, 6), bras('l', RL[0] + 6, RL[1] + 10, 6), x=2)),
    (1, P({}, *REPOS)),
]
DASH = [
    (0, P({'torse': -6, 'machoire': 8}, *REPOS, y=1.5, sx=1.04, sy=.95)),
    (.25, P({'torse': 9, 'machoire': 17, 'langue': 26, 'queue': -22, 'oreille_p': -20, 'oreille_l': -20, 'cuisse_p': 14, 'cuisse_l': -14},
            bras('p', RP[0] + 34, RP[1] + 40, 15), bras('l', RL[0] - 10, RL[1] - 20, 15), rot=6, x=6)),
    (.6, P({'torse': 8, 'machoire': 20, 'langue': 30, 'queue': -26, 'oreille_p': -23, 'oreille_l': -23, 'cuisse_p': -12, 'cuisse_l': 12},
           bras('p', RP[0] + 38, RP[1] + 44, 14), bras('l', RL[0] - 12, RL[1] - 24, 14), rot=6, x=7)),
    (1, P({'torse': 4, 'machoire': -50}, *REPOS, rot=2, x=2)),
]
DASH_ARR = [
    (0, P({}, *REPOS)),
    (.3, P({'torse': -9, 'machoire': 10, 'queue': 12, 'oreille_p': 10, 'oreille_l': 10, 'cuisse_p': 9, 'cuisse_l': -8}, bras('p', RP[0] - 10, RP[1] - 16, -9), bras('l', RL[0] - 8, RL[1] - 14, -9), rot=-3, x=-3)),
    (1, P({'torse': -4, 'machoire': 5, 'cuisse_p': 5, 'cuisse_l': -4}, bras('p', RP[0] - 5, RP[1] - 8, -4), bras('l', RL[0] - 4, RL[1] - 6, -4), x=-2)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('p', *RP), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE,
                          tete_course=0, course_rot=2, dash_arriere=DASH_ARR,
                          bras_course=lambda s, c: (bras('p', RP[0] - 12 * s, RP[1] - 18 * s, c * .6), bras('l', RL[0] + 10 * s, RL[1] + 14 * s, c * .6)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('course', 'etourdi'):
    for _, _p in ANIMS[_n]['cles']:
        if id(_p) in _vus: continue
        _vus.add(id(_p))
        for _k in ('x', 'y'):
            if _k in _p: _p[_k] = _p[_k] * K
ANIMS['attente']['duree'] = 1.7
ANIMS['lancer']['images'] = [0, .15, .32, .7]
for _n in ('attente_tenir', 'course_tenir', 'plongeon', 'a_terre'):
    _a = ANIMS[_n]; _a['images'] = [0]; _a['cles'] = [(0, P({}, *REPOS)), (1, P({}, *REPOS))]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2


AU_SOL = [('dash', 'pas_dessous'), ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
