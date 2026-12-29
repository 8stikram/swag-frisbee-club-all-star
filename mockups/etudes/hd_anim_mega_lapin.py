# -*- coding: utf-8 -*-
# LE MÉGA-LAPIN CRÉTIN (ch. 3), LA FICHE D'ANIMATION. Le dessin choisi (29/12)
# est hd_mega_lapin_a.py, « le gorille royal ». Ses gestes à lui :
#   - l'attente : il souffle comme un bœuf, planté sur ses poings, les
#     oreilles qui tressautent, la mâchoire qui pend ;
#   - la course : un galop de gorille, les poings frappent le sol devant,
#     les pattes suivent, les oreilles en arrière ;
#   - la charge : il se redresse et gonfle, un poing levé ;
#   - le lancer : LES DEUX POINGS s'abattent, la gueule hurle BWAAAH ;
#   - le dash : le boulet, la tête rentrée, l'épaule devant.
import math
import hd_anim_commun as C
import hd_anim_giga_flowser as GF
from hd_bestiaire import plus_pres
import hd_mega_lapin_a as G

NOM_JS = 'MEGA_LAPIN_HD'
OXG, OYG = G.TOILE[2], G.TOILE[3]
U = lambda p: (round(p[0] + OXG, 1), round(p[1] + OYG, 1))
GENOU = 184 + OYG
K = 2.6
TOUT = lambda x, y: True
_D = {}


def dessin():
    if not _D: _D['d'] = G.dessin()
    return _D['d']


_d = dessin()
BASE = tuple(_d['toile'])
CONTOURS = C.contours(_d['pal'])
VISAGES = {}
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}
FANTOME = {'couleur': '#ff5a2a', 'force': .7, 'opacite': .36}

EP_P, CO_P, MA_P = U((72, 98)), U((49, 144)), U((50, 186))
EP_L, CO_L, MA_L = U((160, 104)), U((186, 136)), U((191, 186))
avant_p = plus_pres((CO_P, MA_P), (EP_P, CO_P))
avant_l = plus_pres((CO_L, MA_L), (EP_L, CO_L))

PIECES = [
    ('cape',         'torse',       U((70, 70)),    'Cape',              TOUT),
    ('bras_l_haut',  'torse',       EP_L,           'Bras lointain',     lambda x, y: not avant_l(x, y)),
    ('bras_l_avant', 'bras_l_haut', CO_L,           'Bras lointain',     avant_l),
    ('cuisse_l',     'bassin',      U((140, 170)),  'Jambe lointaine',   lambda x, y: y <= GENOU),
    ('tibia_l',      'cuisse_l',    U((142, 184)),  'Jambe lointaine',   lambda x, y: y > GENOU),
    ('torse',        'bassin',      U((104, 168)),  'Corps',             TOUT),
    ('oreille_l',    'tete',        U((152, 46)),   'Oreille lointaine', TOUT),
    ('oreille_p',    'tete',        U((124, 50)),   'Oreille proche',    TOUT),
    ('tete',         'torse',       U((124, 88)),   'Tete',              TOUT),
    ('machoire',     'tete',        U((139, 96)),   'Machoire',          TOUT),
    ('cuisse_p',     'bassin',      U((86, 168)),   'Jambe proche',      lambda x, y: y <= GENOU),
    ('tibia_p',      'cuisse_p',    U((92, 184)),   'Jambe proche',      lambda x, y: y > GENOU),
    ('bras_p_haut',  'torse',       EP_P,           'Bras proche',       lambda x, y: not avant_p(x, y)),
    ('bras_p_avant', 'bras_p_haut', CO_P,           'Bras proche',       avant_p),
]
RACINE = ('bassin', U((104, 168)))
RENDUS_SANS = [
    (('Bras proche',), ('bras_p_haut', 'bras_p_avant')),
    (('Jambe proche',), ('cuisse_p', 'tibia_p')),
    (('Machoire',), ('machoire',)),
    (('Tete', 'Machoire'), ('tete', 'machoire')),
    (('Oreille proche',), ('oreille_p',)),
    (('Corps',), ('torse',)),
    (('Bras lointain',), ('bras_l_haut', 'bras_l_avant')),
    (('Bras proche', 'Jambe proche'), ('bras_p_haut', 'bras_p_avant', 'cuisse_p', 'tibia_p')),
]


def completer(pieces, devant):
    """Le même bouchage des dessous que Giga-Flowser, avec NOS pièces."""
    garde = GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G
    GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = _d, PIECES, RENDUS_SANS, G
    try: GF.completer(pieces, devant)
    finally: GF._d, GF.PIECES, GF.RENDUS_SANS, GF.G = garde
    # le coude : un rond de chair commun aux deux moitiés du bras, sinon il se
    # déchire quand le bras se lève
    px = {p['nom']: p['px'] for p in pieces}
    for haut, avant, (cx, cy), r in (('bras_p_haut', 'bras_p_avant', CO_P, 21), ('bras_l_haut', 'bras_l_avant', CO_L, 16)):
        rond = {q: c for n in (haut, avant) for q, c in px[n].items() if (q[0] - cx) ** 2 + (q[1] - cy) ** 2 <= r * r}
        for q, c in rond.items():
            px[haut].setdefault(q, c); px[avant].setdefault(q, c)


def cache_permis(nom, dev):
    if nom == 'cape': return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    s = math.sin(2 * math.pi * t); d = math.sin(4 * math.pi * t)
    tic = max(0, math.sin(2 * math.pi * t * 3)) * (1 if .5 < t < .85 else 0)        # l'oreille qui tressaute
    if nom.startswith('attente'): return {'cape': 2 * s, 'oreille_p': 2 * s + 9 * tic, 'oreille_l': -2 * s - 5 * tic}
    if nom.startswith('course'): return {'cape': 14 + 6 * d, 'oreille_p': -16 + 8 * d, 'oreille_l': -22 + 8 * d}
    if nom in ('dash', 'dash_arriere'): return {'cape': 24, 'oreille_p': -30, 'oreille_l': -44}
    if nom == 'etourdi': return {'oreille_p': 14 * s, 'oreille_l': -14 * s, 'cape': 3 * s}
    return {'cape': 4}


REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def P(*m, **c):
    for k in ('x', 'y'):
        if k in c: c[k] = c[k] * K
    return C.pose(*m, **c)


REPOS = (bras('p', RP[0], RP[1]), bras('l', RL[0], RL[1]))


def souffle(i):
    t = i / 8; s = math.sin(2 * math.pi * t)
    return P({'torse': 1.4 * s, 'tete': -2.6 * s, 'machoire': 3 + 4 * max(0, s)},
             bras('p', RP[0], RP[1]), bras('l', RL[0], RL[1]), sy=1 + .014 * s, sx=1 - .006 * s)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -14, 'tete': -8, 'machoire': 8, 'cuisse_p': 6, 'cuisse_l': -4}, bras('p', 236, 262, -14), bras('l', 316, 288, -14),
          x=-1, sy=1.03, sx=.98)),
]
LANCER = [
    (0, P({'torse': -18, 'tete': -12, 'machoire': 10, 'cuisse_p': 8, 'cuisse_l': -6}, bras('p', 252, 276, -18), bras('l', 300, 282, -18),
          x=-1, sy=1.05, sx=.97)),
    (.3, P({'torse': 12, 'tete': -10, 'machoire': 14, 'cuisse_p': -6, 'cuisse_l': 6}, bras('p', 48, 74, 12), bras('l', 40, 78, 12),
           x=2.5, sy=.95, sx=1.04)),
    (.65, P({'torse': 9, 'tete': -12, 'machoire': 14, 'cuisse_p': -4, 'cuisse_l': 4}, bras('p', 60, 80, 9), bras('l', 48, 82, 9), x=2)),
    (1, P({}, *REPOS)),
]
DASH = [
    (0, P({'torse': 8, 'tete': 8, 'cuisse_p': -8, 'tibia_p': 8, 'cuisse_l': 8, 'tibia_l': 6}, bras('p', 130, 110, 8), bras('l', 90, 100, 8),
          y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 16, 'tete': 12, 'machoire': 8, 'cuisse_p': 14, 'tibia_p': 30, 'cuisse_l': 22, 'tibia_l': 34},
            bras('p', 138, 96, 28), bras('l', 10, 350, 28), rot=12, x=8, y=1)),
    (.6, P({'torse': 15, 'tete': 12, 'machoire': 10, 'cuisse_p': 12, 'tibia_p': 28, 'cuisse_l': 20, 'tibia_l': 32},
           bras('p', 134, 94, 27), bras('l', 14, 354, 27), rot=12, x=9, y=1)),
    (1, P({'torse': 3}, *REPOS, rot=2, x=2)),
]
DASH_ARR = [
    (0, P({'torse': -3, 'machoire': 5}, *REPOS, y=1, sx=1.03, sy=.96)),
    (.3, P({'torse': -9, 'tete': -4, 'machoire': 10, 'cuisse_p': 12, 'cuisse_l': -10}, bras('p', RP[0] - 34, RP[1] - 40, -9),
           bras('l', RL[0] - 26, RL[1] - 30, -9), rot=-4, x=-3, y=-2)),
    (1, P({'torse': -5, 'machoire': 6, 'cuisse_p': 8, 'cuisse_l': -6}, bras('p', RP[0] - 16, RP[1] - 18, -5), bras('l', RL[0] - 14, RL[1] - 16, -5), x=-2)),
]


def bras_course(s, corps):
    """Le galop : un poing se jette loin devant pendant que l'autre pousse."""
    return (bras('p', 88 - 44 * s, 88 - 26 * s, corps * .6), bras('l', 78 + 40 * s, 86 + 24 * s, corps * .6))


ANIMS, TENIR = C.standard(bras, tenir=bras('p', RP[0], RP[1]), jambes=.55, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER,
                          charge=CHARGE, tete_course=-4, course_rot=7, dash_arriere=DASH_ARR, bras_course=bras_course)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('attente_tenir', 'course', 'course_tenir', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * K
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.2
ANIMS['lancer']['images'] = [0, .15, .32, .7]


def disque_dans(nom): return 'bras_p_avant', U((50, 176)), 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
