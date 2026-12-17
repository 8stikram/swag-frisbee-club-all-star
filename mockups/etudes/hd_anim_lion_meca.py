# -*- coding: utf-8 -*-
# LION MÉCANIQUE HD (17/12/2026) — chapitre 6, « Laser Game ». Mini-boss :
# un lion-automate de laiton à TÊTE HUMAINE MOUSTACHUE, qui bave une bave
# verte toxique. Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py, qui sort js/render/hd/donnees/lion_meca.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) — à quatre
# pattes, de profil :
#   - le corps de laiton en plaques rivetées, l'engrenage à l'épaule, la
#     queue articulée à pompon de fer ;
#   - la CRINIÈRE en lames de métal autour d'une tête d'homme : sourcils
#     froncés, yeux fous, la grosse MOUSTACHE en guidon ;
#   - la BAVE VERTE qui coule de la bouche ;
#   - les pattes de laiton aux articulations d'acier, griffes.
# Deux visages : « normale » et « rugit » (la bouche grande ouverte, la
# bave qui gicle).
# Ses gestes (les pattes avant sont les « bras », les pattes arrière les
# « jambes ») :
#   - à l'attente il RÔDE : les épaules qui roulent, la tête qui balance,
#     la queue qui fouette ;
#   - le lancer : le COUP DE PATTE, griffes en avant, le rugissement ;
#   - la charge : il se ramasse, l'arrière-train levé, prêt à bondir ;
#   - le dash : le BOND, pattes avant tendues, pattes arrière rejetées.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

LAITON = ('#fff0b0', '#e0b04a', '#b8862a', '#80581a', '#342206')
LAITON_LOIN = ('#f0dc9a', '#c89a3a', '#9e7020', '#6a4812', '#2a1a04')
ACIER = ('#e4e8f0', '#98a0b0', '#6e7686', '#4a505e', '#1a1c24')
PEAU = ('#ffe2c8', '#f0bc94', '#d49270', '#a6664c', '#4a2416')
MOUST = ('#a87a52', '#5e3a1e', '#462a14', '#301c0c', '#140a04')
BAVE = ('#f0ffb0', '#8aff2a', '#4ad410', '#2a9008', '#0a3a02')

MAT = {
    'queue': ton(*ACIER, seuils=(.3, .6, .86), groupe='queue'),
    'pompon': ton(*ACIER, seuils=(.3, .6, .86), groupe='pompon'),
    'brasB': ton(*LAITON_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'jointB': ton(*ACIER, separe=False),
    'jambeB': ton(*LAITON_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*LAITON, seuils=(.28, .58, .86), groupe='jambeA'),
    'griffe': ton(*ACIER, separe=False),
    'corps': ton(*LAITON, seuils=(.22, .54, .84), groupe='corps'),
    'rivet': ton(*LAITON, separe=False),
    'engrenage': ton(*ACIER, seuils=(.3, .6, .86), groupe='engrenage'),
    'criniere': ton(*LAITON, seuils=(.24, .54, .84), groupe='criniere'),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'moust': ton(*MOUST, seuils=(.3, .6, .86), groupe='moust'),
    'blanc': ton('#ffffff', '#ffffff', '#f0f0e8', '#c8c8c0', '#6a6a64', separe=False),
    'pupille': ton('#3a2a1a', '#160c04', '#160c04', '#160c04', '#080402', separe=False),
    'bouche': ton('#a83040', '#5a1420', '#40101a', '#2c0a12', '#1e0610', separe=False),
    'bave': ton(*BAVE, separe=False),
    'brasA': ton(*LAITON, seuils=(.28, .58, .86), groupe='brasA'),
    'jointA': ton(*ACIER, separe=False),
}

POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

# les pattes avant (les « bras ») et arrière (les « jambes »)
BRAS = {'B': [(32.0, 36.0), (33.4, 46.0), (33.0, 55.6)],
        'A': [(28.4, 36.4), (29.4, 46.4), (29.0, 55.8)]}
JAMBE = {'B': [(15.6, 37.0), (12.6, 46.4), (14.6, 55.6)],
         'A': [(11.6, 37.4), (8.6, 46.6), (10.6, 55.8)]}


def patte(D, pts, m, joint, larg=(4.0, 3.2)):
    membre(D, pts, larg, m)
    D.poly(ellipse_pts(pts[1][0], pts[1][1], 1.5, 1.5), joint)
    (x, y) = pts[-1]
    D.poly([(x - 2.4, y - 1.0), (x + 2.6, y - 1.2), (x + 3.8, y + 3.6), (x - 2.6, y + 3.6)], m)
    for dx in (0.0, 1.6, 3.0):
        D.poly([(x + dx, y + 3.2), (x + dx + 1.2, y + 3.4), (x + dx + 1.4, y + 4.4)], 'griffe')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    patte(D, BRAS['B'], 'brasB', 'jointB')
    D.calque('Jambe lointaine', 'Jambe lointaine')
    patte(D, JAMBE['B'], 'jambeB', 'jointB', (4.6, 3.4))
    D.calque('Jambe proche', 'Jambe proche')
    patte(D, JAMBE['A'], 'jambeA', 'jointA', (5.0, 3.6))

    D.calque('Corps', 'Corps')
    # la queue articulée, le pompon de fer
    pts = [(8.0, 33.0), (4.6, 30.4), (3.0, 26.0), (4.0, 21.6)]
    for a, b in zip(pts, pts[1:]):
        D.trait([a, b], 1.2, 'queue')
        D.poly(ellipse_pts(b[0], b[1], .9, .9), 'queue:deep')
    D.poly(ellipse_pts(4.4, 20.0, 2.2, 2.4), 'pompon')
    # le corps de laiton
    D.poly([(7.4, 32.0), (14.0, 28.6), (26.0, 28.4), (33.6, 30.4), (35.0, 37.0), (31.0, 41.8), (22.0, 42.8),
            (12.0, 42.6), (7.0, 40.0), (6.2, 35.6)], 'corps')
    for x in (14.0, 20.0, 26.0):
        D.trait([(x, 29.2), (x - .4, 42.0)], .5, 'corps:deep')                         # les plaques
        D.trait([(x + .5, 29.4), (x + .1, 41.8)], .4, 'corps:hi')
    D.trait([(7.6, 36.4), (31.0, 36.0)], .4, 'corps:deep')                             # la soudure du flanc
    for x in (10.0, 12.0, 16.0, 18.0, 22.0, 24.0):
        for y in (30.8, 41.2):
            if (x < 12 and y < 32) or y > 42.2 - abs(x - 18) * .06: continue
            D.rect(x - .3, y - .3, x + .3, y + .3, 'rivet:deep')
    D.poly([(8.0, 38.0), (11.6, 37.6), (11.4, 41.2), (8.4, 40.4)], 'engrenage')        # la trappe
    D.trait([(9.0, 38.6), (10.8, 38.4)], .4, 'engrenage:deep')
    D.trait([(9.0, 39.6), (10.8, 39.4)], .4, 'engrenage:deep')
    D.poly(ellipse_pts(29.4, 36.0, 3.4, 3.4), 'engrenage')                             # l'engrenage
    for k in range(12):
        a = math.radians(30 * k)
        D.poly([(29.4 + 3.2 * math.cos(a - .14), 36.0 + 3.2 * math.sin(a - .14)),
                (29.4 + 4.2 * math.cos(a - .09), 36.0 + 4.2 * math.sin(a - .09)),
                (29.4 + 4.2 * math.cos(a + .09), 36.0 + 4.2 * math.sin(a + .09)),
                (29.4 + 3.2 * math.cos(a + .14), 36.0 + 3.2 * math.sin(a + .14))], 'engrenage')
    D.poly(ellipse_pts(29.4, 36.0, 2.2, 2.2), 'engrenage:shade')
    D.poly(ellipse_pts(29.4, 36.0, 1.0, 1.0), 'engrenage:deep')

    D.calque('Tête', 'Tête')
    # la crinière en lames de métal
    cx, cy = 31.6, 21.0
    for k in range(12):
        a = math.radians(30 * k + 8)
        D.poly([(cx + 6.6 * math.cos(a - .32), cy + 6.6 * math.sin(a - .32)),
                (cx + 11.2 * math.cos(a), cy + 11.2 * math.sin(a)),
                (cx + 6.6 * math.cos(a + .32), cy + 6.6 * math.sin(a + .32))], 'criniere')
    D.poly(ellipse_pts(cx - .6, cy, 8.4, 8.6), 'criniere')
    for k in range(12):                                                                 # l'arête de chaque lame
        a = math.radians(30 * k + 8)
        D.trait([(cx + 7.0 * math.cos(a), cy + 7.0 * math.sin(a)),
                 (cx + 10.2 * math.cos(a), cy + 10.2 * math.sin(a))], .4, 'criniere:deep')
    for k in range(12):                                                                 # les rivets du collier
        a = math.radians(30 * k + 23)
        D.rect(cx - .6 + 7.4 * math.cos(a) - .3, cy + 7.6 * math.sin(a) - .3,
               cx - .6 + 7.4 * math.cos(a) + .3, cy + 7.6 * math.sin(a) + .3, 'rivet:deep')
    D.poly(ellipse_pts(cx + 1.4, cy + .6, 5.6, 6.6), 'visage')
    cles = {'W': 'blanc', 'p': 'pupille', 'k': 'moust', 'b': 'bouche', 'v': 'bave', 'V': 'bave:hi',
            's': 'visage:shade'}
    cles['h'] = 'visage:deep'
    cles['d'] = 'blanc'
    # les sourcils froncés, les yeux fous (en pixels du 96x120)
    D.motif(96, 58, 33, ["kkk        kkk",
                         " kkkk    kkkk",
                         "  kkkk  kkkk",
                         "  WWWW  WWWWW",
                         "  WWpp  WWWpp",
                         "  WWpp  WWWpp",
                         "   WW    WWW"], cles)
    D.motif(96, 64, 40, ["  h", "  hh", "hhh"], cles)                                 # le nez
    D.motif(96, 73, 42, ["ss", "s"], cles)
    # la moustache en guidon, les bouts roulés
    D.motif(96, 53, 44, ["kk                   kk",
                         "k k  kkkkkkkkkkkk   k k",
                         "kk kkkkkkkkkkkkkkkkk kk",
                         " kkkkkkk      kkkkkkk",
                         "  kkkk          kkkk"], cles)
    if P['visage'] == 'rugit':
        D.motif(96, 60, 48, ["   dddddddd",
                             "  bbbbbbbbbb",
                             "  bbbbbbbbbb",
                             "  vbbbbbbbbv",
                             "  vbdddddbbv",
                             "  v vv  v  v",
                             "  v  v  v",
                             "     V  v",
                             "        V"], cles)
    else:
        D.motif(96, 62, 49, [" bbbbbb",
                             "  bbbb",
                             "   vv",
                             "   vV",
                             "    v",
                             "    V"], cles)
    return D


def formes_avant(D):
    D.calque('Bras proche', 'Bras proche')
    patte(D, BRAS['A'], 'brasA', 'jointA', (4.4, 3.4))


def _tout(nom='normale'):
    D = formes(nom)
    formes_avant(D)
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


# Un grand : DESSINÉ en 96 x 120 (plus de pixels, chacun de la taille de ceux
# des autres), pas un 64 x 80 grossi.
BASE = (96, 120)


def rendu(nom='normale'):
    return rendre(_tout(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale'):
    D = _tout(nom)
    D.formes = [f for f in D.formes if f[4][0] not in DEVANT]
    return rendre(D, [p for p in PARTIES if p not in DEVANT], L=BASE[0], H=BASE[1])


CLE = 'lion_meca:96x120:normale'
NOM_JS = 'LION_MECA_HD'
SORTIE = 'lion_meca-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rugit': 'rugit'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
GENOU_AV = 93
GENOU_AR = 93

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: y <= GENOU_AV),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   lambda x, y: y > GENOU_AV),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU_AR),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU_AR),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU_AR),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU_AR),
    ('torse',         'bassin',       (27.0, 79.5),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (60.0, 57.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: y <= GENOU_AV),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     lambda x, y: y > GENOU_AV),
]
RACINE = ('bassin', (27.0, 79.5))
# sa traînée : le vert de la bave
FANTOME = {'couleur': '#8aff2a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def pattes(dp=0, dl=0, corps=0):
    """Les pattes avant, balancées de dp / dl degrés (le coude qui plie en arrière)."""
    return (bras('p', RP[0] + dp, RP[1] + dp - max(0, dp) * .6, corps),
            bras('l', RL[0] + dl, RL[1] + dl - max(0, dl) * .6, corps))


# L'attente : il rôde, les épaules roulent, la tête balance.
ATTENTE = [
    (0, P({'tete': -4}, *pattes(-6, 6))),
    (.25, P({'tete': 4, 'torse': 2}, *pattes(0, 0, 2), decal={'tete': (1, 1)})),
    (.5, P({'tete': -2}, *pattes(6, -6))),
    (.75, P({'tete': 6, 'torse': 2}, *pattes(0, 0, 2), decal={'tete': (1, 1)})),
]

# Le lancer : le coup de patte, griffes devant, le rugissement.
LANCER = [
    (0, P({'torse': -10, 'tete': 6, 'cuisse_p': 8, 'cuisse_l': 8}, bras('p', -50, -10, -10), bras('l', 100, 100, -10),
          rot=-6, x=-2)),
    (.3, P({'torse': 4, 'tete': -10}, bras('p', 20, 60, 4), bras('l', 80, 100, 4), rot=2, x=3)),
    (.65, P({'torse': 4, 'tete': -10}, bras('p', 40, 90, 4), bras('l', 82, 100, 4), rot=2, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : il se ramasse, la tête basse, l'arrière-train levé.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 6, 'tete': -12, 'cuisse_p': -20, 'tibia_p': 30, 'cuisse_l': -20, 'tibia_l': 30},
          bras('p', 130, 60, 6), bras('l', 130, 60, 6), y=3, sx=1.03, sy=.95)),
]

# Le dash : le bond, pattes avant tendues, pattes arrière rejetées.
DASH = [
    (0, P({'torse': 6, 'tete': -12, 'cuisse_p': -20, 'tibia_p': 30, 'cuisse_l': -20, 'tibia_l': 30},
          bras('p', 130, 60, 6), bras('l', 130, 60, 6), y=3, sx=1.04, sy=.95)),
    (.25, P({'torse': -10, 'tete': 6, 'cuisse_p': 50, 'tibia_p': -10, 'cuisse_l': 44, 'tibia_l': -6},
            bras('p', 20, 30, -10), bras('l', 26, 36, -10), rot=-8, x=6, y=-8)),
    (.6, P({'torse': -6, 'tete': 4, 'cuisse_p': 40, 'tibia_p': -6, 'cuisse_l': 36, 'tibia_l': 0},
           bras('p', 40, 60, -6), bras('l', 46, 66, -6), rot=-4, x=8, y=-4)),
    (1, P({'tete': -2}, *REPOS, x=3)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 60, 80), jambes=.8, dash=DASH, attente=ATTENTE, lancer=LANCER,
                          charge=CHARGE, course_rot=2, tete_course=-6,
                          bras_course=lambda s, corps: pattes(-36 * s, 36 * s, corps))
# les animations communes (course, plongeon…) ont leurs décalages en pixels du
# 64x80 : on les passe au 96x120
_vus = set()
for _n in ('course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['lancer']['images'] = [0, .15, .32, .7]
# À quatre pattes, il ne plonge pas comme un homme : il bondit et s'aplatit
# à plat ventre, pattes avant tendues, pattes arrière étalées derrière.
A_PLAT = P({'cuisse_p': 76, 'tibia_p': -6, 'cuisse_l': 70, 'tibia_l': -4, 'tete': 8},
           bras('p', 6, 0), bras('l', 10, 4), y=17, x=6)
ANIMS['plongeon']['cles'] = [
    (0, P({'torse': -8, 'tete': 6, 'cuisse_p': 30, 'tibia_p': 10, 'cuisse_l': 24, 'tibia_l': 10},
          bras('p', 30, 40, -8), bras('l', 34, 44, -8), rot=-8, y=-6, x=2)),
    (.5, P({'cuisse_p': 60, 'tibia_p': 0, 'cuisse_l': 54, 'tibia_l': 0, 'tete': 4},
           bras('p', 10, 4), bras('l', 14, 8), y=4, x=6)),
    (1, A_PLAT),
]
ANIMS['a_terre']['cles'] = [
    (0, A_PLAT),
    (.7, P({'cuisse_p': 76, 'tibia_p': -6, 'cuisse_l': 70, 'tibia_l': -4, 'tete': 16},
           bras('p', 6, 0), bras('l', 10, 4), y=17, x=6, decal={'tete': (0, 1)})),
    (1, P({'cuisse_p': -30, 'tibia_p': 50, 'cuisse_l': -30, 'tibia_l': 50, 'tete': 4},
          bras('p', 140, 60), bras('l', 140, 60), y=8, x=3)),
]
ANIMS['lancer']['tete'] = [(0, 'rugit')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'rugit')]
ANIMS['dash']['tete'] = [(0, 'rugit')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous'), ('charge', 'toutes'),
          ('course', 'pas_dessous'), ('course_tenir', 'pas_dessous')]
