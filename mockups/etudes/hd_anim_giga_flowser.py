# -*- coding: utf-8 -*-
# GIGA-FLOWSER (ch. 10), LA FICHE D'ANIMATION. Le dessin validé (19/12) est
# celui de hd_giga_flowser_v3.py (la V1 « plus Bowser » retravaillée) ; ici le
# découpage en pièces et SES gestes de géant :
#   - l'attente : voûté, il respire lourd, la gueule s'entrouvre en grondant,
#     la queue et les lunettes pendues balancent, l'aura vit ;
#   - la course : une marche lourde de géant, courte foulée, le corps qui
#     pèse à chaque pas, les bras qui ballent ;
#   - le lancer : le bras armé loin derrière puis rabattu d'un coup, la tête
#     levée, la GUEULE grande ouverte qui rugit ;
#   - le dash : la CHARGE, plié en avant, la tête rentrée, la carapace et ses
#     pointes en avant, les bras rejetés en arrière.
# La grille : un 192 x 240 (sol en y = 240) dans une toile de 360 x 288 : le
# milieu des pieds au milieu de la toile, le sol en bas (hd_anim pose le perso
# par là). Pixels de même taille que tout le monde.
import math
import hd_anim_commun as C
from hd_bestiaire import plus_pres
import hd_giga_flowser_v3 as G

NOM_JS = 'GIGA_FLOWSER_HD'
OXG, OYG = G.TOILE[2], G.TOILE[3]
U = lambda p: (round(p[0] + OXG, 1), round(p[1] + OYG, 1))        # repère du perso -> toile
GENOU = 207 + OYG
K = 3.0                                                            # 192 / 64 : les décalages du 64 x 80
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
FANTOME = {'couleur': '#8a3cff', 'force': .7, 'opacite': .36}

EP_P, CO_P, MA_P = U((108, 100)), U((96, 136)), U((142, 168))
EP_L, CO_L, MA_L = U((164, 100)), U((182, 128)), U((206, 146))
avant_p = plus_pres((CO_P, MA_P), (EP_P, CO_P))
avant_l = plus_pres((CO_L, MA_L), (EP_L, CO_L))

PIECES = [
    ('aura',         'torse',       U((70, 90)),       'Aura',            TOUT),
    ('queue',        'bassin',      U((66, 196)),      'Queue',           TOUT),
    ('carapace',     'torse',       U((90, 120)),      'Carapace',        TOUT),
    ('cuisse_l',     'bassin',      U((148, 176)),     'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',      'cuisse_l',    U((156, 207)),     'Jambe lointaine', lambda x, y: y > GENOU),
    ('bras_l_haut',  'torse',       EP_L,              'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant', 'bras_l_haut', CO_L,              'Bras lointain',   avant_l),
    ('torse',        'bassin',      U((128, 176)),     'Corps',           TOUT),
    ('lunettes',     'torse',       U((131, 110)),     'Lunettes',        TOUT),
    ('tete',         'torse',       U((138, 84)),      'Tete',            TOUT),
    ('machoire',     'tete',        U((149.6, 66)),    'Machoire',        TOUT),
    ('cuisse_p',     'bassin',      U((112, 176)),     'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',      'cuisse_p',    U((104, 207)),     'Jambe proche',    lambda x, y: y > GENOU),
    ('bras_p_haut',  'torse',       EP_P,              'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant', 'bras_p_haut', CO_P,              'Bras proche',     avant_p),
]
RACINE = ('bassin', U((128, 176)))


# ---------------------------------------------------------------------------
# LES DESSOUS CACHÉS : ce qu'une pièce mobile cache au repos est repris du
# dessin rendu SANS elle (le torse sous le bras, l'intérieur de la gueule sous
# la mâchoire, la carapace sous la tête…) : rien ne se troue quand elle bouge.
# ---------------------------------------------------------------------------
RENDUS_SANS = [
    (('Bras proche',), ('bras_p_haut', 'bras_p_avant')),
    (('Jambe proche',), ('cuisse_p', 'tibia_p')),
    (('Machoire',), ('machoire',)),
    (('Tete', 'Machoire'), ('tete', 'machoire')),
    (('Bras lointain',), ('bras_l_haut', 'bras_l_avant')),
    (('Lunettes',), ('lunettes',)),
    (('Carapace',), ('carapace',)),
    (('Bras proche', 'Jambe proche'), ('bras_p_haut', 'bras_p_avant', 'cuisse_p', 'tibia_p')),
]


def completer(pieces, devant):
    pal = _d['pal']
    rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    lettre = {h.lower(): l for l, h in pal.items()}
    memo = {}

    def proche(h):
        if h in memo: return memo[h]
        if h.lower() in lettre: r = lettre[h.lower()]
        else:
            a = rgb(h)
            r = min(pal, key=lambda l: sum((u - v) ** 2 for u, v in zip(a, rgb(pal[l]))))
        memo[h] = r
        return r
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    par_calque = {}
    for nom, _, _, cal, regle in PIECES:
        for c in cal.split('+'): par_calque.setdefault(c, []).append((rang[nom], regle))
    for sans, mobiles in RENDUS_SANS:
        mob = {rang[m] for m in mobiles}
        sd = G.dessin(sans=sans)
        for c in sd['calques']:
            if c['nom'] in sans or c['nom'] not in par_calque: continue
            for y, r in c['lignes'].items():
                y = int(y)
                for x, ch in enumerate(r):
                    if ch == '.': continue
                    q = devant.get((x, y))
                    if q is None or q not in mob: continue
                    i = next((i for i, regle in par_calque[c['nom']] if regle(x, y)), None)
                    if i is None or i >= q or (x, y) in pieces[i]['px']: continue
                    pieces[i]['px'][(x, y)] = proche(sd['pal'][ch])


def cache_permis(nom, dev):
    if nom in ('aura', 'lunettes'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut', 'lunettes'): return False
    return True


def vivant(nom, t):
    """La queue, l'aura et les lunettes pendues suivent le mouvement."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'queue': 3 * s, 'aura': 1.2 * s, 'lunettes': 4 * s}
    if nom.startswith('course'):
        d = math.sin(4 * math.pi * t)
        return {'queue': -5 + 4 * d, 'aura': -2, 'lunettes': 9 * d}
    if nom in ('dash', 'dash_arriere'): return {'queue': -14, 'aura': -6, 'lunettes': -22}
    if nom == 'etourdi': return {'queue': 6 * s, 'lunettes': 10 * s}
    return {'queue': 2, 'lunettes': 3}


REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def P(*morceaux, **champs):
    """Une pose : décalages écrits en pixels du 64 x 80 (x3 ici)."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * K
    if 'decal' in champs: champs['decal'] = {n: (a * K, b * K) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def souffle(i):
    """L'attente : voûté, la respiration lourde du géant, la gueule qui
    s'entrouvre en grondant, les bras qui pendent et balancent un peu."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'torse': 1.2 * s, 'tete': -1.5 * s, 'machoire': 3 + 3 * s},
             bras('p', RP[0] + 2 * s, RP[1] + 3 * s), bras('l', RL[0] - 2 * s, RL[1] - 3 * s),
             sy=1 + .008 * s, y=.15 * (1 - s))


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]

# le lancer : le bras armé loin derrière, la tête qui se lève, puis le bras
# rabattu d'un coup et la GUEULE grande ouverte qui rugit
LANCER = [
    (0, P({'torse': -8, 'tete': -12, 'machoire': 6, 'cuisse_p': 6, 'cuisse_l': -6, 'tibia_l': 4},
          bras('p', 196, 236, -8), bras('l', RL[0] - 30, RL[1] - 40, -8), rot=-3, x=-1)),
    (.3, P({'torse': 12, 'tete': 4, 'machoire': 26, 'cuisse_p': -12, 'tibia_p': 8, 'cuisse_l': 10, 'tibia_l': 6},
           bras('p', 24, 8, 12), bras('l', 130, 150, 12), rot=4, x=2.5)),
    (.65, P({'torse': 8, 'tete': 2, 'machoire': 22, 'cuisse_p': -9, 'tibia_p': 6, 'cuisse_l': 8, 'tibia_l': 4},
            bras('p', 52, 40, 8), bras('l', 110, 120, 8), rot=3, x=2)),
    (1, P({}, *REPOS)),
]
# la charge (viser) : il se ramasse, le disque armé derrière, la gueule qui gronde
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -4, 'machoire': 10, 'cuisse_p': -8, 'tibia_p': 10, 'cuisse_l': 8, 'tibia_l': 8},
          bras('p', 170, 200, -4), bras('l', RL[0] - 20, RL[1] - 30, -4), y=1.5)),
]
# le dash : la CHARGE du géant, plié en avant, la tête rentrée sous la
# carapace, les pointes en avant, les bras rejetés en arrière
DASH = [
    (0, P({'torse': 8, 'tete': 8, 'carapace': 4, 'cuisse_p': -8, 'tibia_p': 12, 'cuisse_l': 8, 'tibia_l': 8},
          bras('p', 140, 130, 8), bras('l', RL[0] + 20, RL[1] + 20, 8), y=2, sx=1.04, sy=.96)),
    (.25, P({'torse': 14, 'tete': 14, 'carapace': 10, 'cuisse_p': -34, 'tibia_p': 22, 'cuisse_l': 30, 'tibia_l': 16},
            bras('p', 170, 160, 30), bras('l', 160, 150, 30), rot=16, x=8, y=5)),
    (.6, P({'torse': 13, 'tete': 13, 'carapace': 9, 'cuisse_p': -32, 'tibia_p': 20, 'cuisse_l': 28, 'tibia_l': 16},
           bras('p', 166, 158, 29), bras('l', 156, 146, 29), rot=16, x=9, y=5)),
    (1, P({'torse': 3}, *REPOS, rot=2, x=2)),
]
# le recul : un pas lourd en arrière, la gueule qui gronde
DASH_ARR = [
    (0, P({'torse': -3, 'cuisse_p': 6, 'cuisse_l': -4, 'tibia_l': 4, 'machoire': 8}, bras('p', RP[0] - 6, RP[1] - 6, -3),
          bras('l', RL[0] - 10, RL[1] - 10, -3), y=1, sx=1.03, sy=.97)),
    (.3, P({'torse': -6, 'tete': -4, 'machoire': 12, 'cuisse_p': 14, 'tibia_p': 6, 'cuisse_l': -12, 'tibia_l': 10},
           bras('p', RP[0] - 16, RP[1] - 20, -6), bras('l', RL[0] - 20, RL[1] - 26, -6), rot=-4, x=-3, y=-1)),
    (1, P({'torse': -5, 'tete': -3, 'machoire': 8, 'cuisse_p': 12, 'tibia_p': 5, 'cuisse_l': -10, 'tibia_l': 8},
          bras('p', RP[0] - 14, RP[1] - 16, -5), bras('l', RL[0] - 18, RL[1] - 22, -5), rot=-3, x=-3)),
]


def bras_course(s, corps):
    """La marche du géant : les bras pendent et ballent lourdement."""
    return (bras('p', RP[0] + 14 * s, RP[1] + 18 * s, corps * .6),
            bras('l', RL[0] - 14 * s, RL[1] - 18 * s, corps * .6))


TENIR_P = bras('p', RP[0] - 12, RP[1] - 22)
ANIMS, TENIR = C.standard(bras, tenir=TENIR_P, jambes=.6, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER,
                          charge=CHARGE, tete_course=4, course_rot=9, dash_arriere=DASH_ARR, bras_course=bras_course)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * K
        if _q.get('decal'): _q['decal'] = {a: (u * K, v * K) for a, (u, v) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 3.4
ANIMS['lancer']['images'] = [0, .15, .32, .7]


def disque_dans(nom):
    """Le disque de jeu est tenu dans la grande main griffue, devant lui."""
    return 'bras_p_avant', U((150, 172)), 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
