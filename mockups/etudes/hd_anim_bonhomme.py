# -*- coding: utf-8 -*-
# LE BONHOMME DE NEIGE MÉCHANT HD (17/12/2026) — chapitre 5, le Pôle Nord de
# Jingle Bells. L'ennemi de base. Dessin ET fiche d'animation dans ce même
# fichier (lu par hd_anim.py, qui sort js/render/hd/donnees/bonhomme.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - trois BOULES de neige bleutée, ombrées par-dessous ;
#   - le HAUT-DE-FORME noir à ruban rouge, posé de travers ;
#   - le NEZ CAROTTE pointé en avant, les yeux de CHARBON aux sourcils
#     froncés, la bouche en charbons qui fait la grimace ;
#   - l'ÉCHARPE rouge rayée de blanc, son pan qui flotte derrière ;
#   - les BRAS en branches, trois brindilles au bout ;
#   - trois boutons de charbon.
# Deux visages : « grogne » (le dessin) et « ricane » (le rictus d'attaque).
# Ses gestes : il n'a pas de jambes.
#   - à l'attente il secoue sa branche comme un poing, le haut du corps qui
#     se penche, menaçant ;
#   - il AVANCE PAR BONDS, la grosse boule qui s'écrase à chaque réception ;
#   - le lancer : le tir de BOULE DE NEIGE par-dessus l'épaule ;
#   - la charge : la branche armée loin derrière, il se tasse ;
#   - le dash : il GLISSE sur la glace, penché en avant, l'écharpe qui claque.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
NEIGE = ('#ffffff', '#eaf2fc', '#c0d0e8', '#8ea4c8', '#3e4c70')
NEIGE_LOIN = ('#f4f8ff', '#dce6f4', '#b4c4de', '#8496bc', '#3a4668')
CHARBON = ('#767684', '#2c2c38', '#22222c', '#181820', '#0c0c10')
CHAPEAU = ('#6a6e86', '#2e3044', '#222436', '#181a28', '#0a0b12')
ROUGE = ('#ff9090', '#e2283a', '#ac1428', '#720a1a', '#34040c')
RAYURE = ('#ffffff', '#f6f0ea', '#dcd0c8', '#b0a49c', '#5a504a')
CAROTTE = ('#ffd080', '#ff8a1e', '#e0640e', '#a84406', '#4a1c02')
BRANCHE = ('#c49a6a', '#7a5434', '#5e3e24', '#422a16', '#1e1208')

MAT = {
    'brancheB': ton(*BRANCHE, seuils=(.3, .6, .86), groupe='brancheB'),
    'boule': ton(*NEIGE, seuils=(.22, .52, .82), groupe='boule'),
    'ventre': ton(*NEIGE_LOIN, seuils=(.22, .52, .82), groupe='ventre'),
    'charbon': ton(*CHARBON, separe=False),
    'echarpe': ton(*ROUGE, seuils=(.3, .6, .86), groupe='echarpe'),
    'rayure': ton(*RAYURE, separe=False),
    'pan': ton(*ROUGE, seuils=(.3, .6, .86), groupe='pan'),
    'tete': ton(*NEIGE, seuils=(.22, .54, .84), groupe='tete'),
    'chapeau': ton(*CHAPEAU, seuils=(.26, .58, .86), groupe='chapeau'),
    'bord': ton(*CHAPEAU, seuils=(.3, .6, .86), groupe='bord'),
    'ruban': ton(*ROUGE, seuils=(.3, .62, .9), groupe='chapeau'),
    'carotte': ton(*CAROTTE, seuils=(.3, .6, .86), groupe='carotte'),
    'oeil': ton(*CHARBON, separe=False),
    'brancheA': ton(*BRANCHE, seuils=(.28, .58, .86), groupe='brancheA'),
}

POSES = {'grogne': dict(visage='grogne'), 'ricane': dict(visage='ricane')}

BRAS = {'B': [(30.0, 34.0), (37.6, 28.6)], 'A': [(18.4, 35.4), (10.6, 41.4)]}


def branche(D, epaule, main, m):
    """Un bras en branche, trois brindilles au bout, un petit nœud."""
    (x0, y0), (x1, y1) = epaule, main
    D.trait([epaule, main], 1.7, m)
    dx, dy = x1 - x0, y1 - y0
    n = math.hypot(dx, dy); ux, uy = dx / n, dy / n; px, py = -uy, ux
    for a, l in ((-.7, 2.6), (0, 3.0), (.7, 2.4)):
        c, s = math.cos(a), math.sin(a)
        vx, vy = ux * c - uy * s, uy * c + ux * s
        D.trait([main, (x1 + vx * l, y1 + vy * l)], 1.0, m)
    mx, my = x0 + dx * .45, y0 + dy * .45                       # la brindille du milieu
    D.trait([(mx, my), (mx + (ux + px) * 1.6, my + (uy + py) * 1.6)], .7, m)


def formes(nom='grogne'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- au fond : la branche lointaine
    D.calque('Bras lointain', 'Bras lointain')
    branche(D, *BRAS['B'], 'brancheB')

    # ---- la grosse boule du bas
    D.calque('Boule', 'Boule')
    D.poly(ellipse_pts(23.0, 50.6, 9.6, 9.0, 40), 'boule')
    D.poly(ellipse_pts(27.6, 48.6, .75, .75), 'charbon')

    # ---- la boule du milieu, les boutons, l'écharpe nouée
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(24.0, 37.0, 7.2, 6.4, 36), 'ventre')
    for (x, y) in ((28.6, 34.4), (29.2, 37.4), (28.8, 40.4)):
        D.poly(ellipse_pts(x, y, .8, .8), 'charbon')
    D.poly([(19.2, 29.6), (31.6, 29.0), (32.0, 31.4), (19.4, 32.4)], 'echarpe')
    for x in (22.0, 25.2, 28.4):
        D.poly([(x, 29.4), (x + 1.1, 29.3), (x + 1.2, 31.8), (x + .1, 31.9)], 'rayure')

    # ---- le pan de l'écharpe, qui pend derrière
    D.calque('Echarpe', 'Echarpe')
    D.poly([(20.6, 30.4), (17.6, 31.4), (16.0, 36.0), (15.2, 40.4), (18.2, 40.8), (18.8, 36.6), (21.0, 32.8)], 'pan')
    D.poly([(16.2, 34.6), (18.8, 35.0), (18.6, 36.2), (15.9, 35.8)], 'rayure')
    D.poly([(15.5, 38.0), (18.5, 38.4), (18.4, 39.6), (15.3, 39.2)], 'rayure')

    # ---- la tête, le haut-de-forme de travers
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.8, 23.6, 6.8, 6.0, 36), 'tete')
    # le haut-de-forme, penché vers l'avant
    D.poly([(20.4, 17.8), (19.8, 7.6), (29.8, 6.6), (31.0, 16.8)], 'chapeau')
    D.poly([(20.2, 14.8), (30.6, 14.0), (30.9, 16.0), (20.4, 16.8)], 'ruban')
    D.poly([(17.4, 18.6), (33.8, 16.8), (34.0, 18.2), (17.6, 20.0)], 'bord')
    D.trait([(21.2, 8.6), (21.6, 13.6)], .6, 'chapeau:hi')
    # les yeux de charbon, les sourcils froncés
    for (x, y) in ((25.8, 22.0), (29.4, 21.8)):
        D.poly(ellipse_pts(x, y, 1.05, 1.05), 'oeil')
        D.rect(x - .5, y - .6, x - .1, y - .2, 'oeil:hi')
    D.trait([(24.2, 19.6), (27.0, 20.4)], .7, 'oeil')
    D.trait([(28.4, 20.2), (30.8, 19.2)], .7, 'oeil')
    # la bouche en charbons
    if P['visage'] == 'ricane':
        pts = ((25.2, 25.6), (26.4, 26.6), (27.8, 27.0), (29.2, 26.8), (30.4, 26.0))
    else:
        pts = ((25.4, 27.4), (26.6, 26.8), (28.0, 26.6), (29.4, 26.8), (30.4, 27.4))
    for (x, y) in pts:
        D.poly(ellipse_pts(x, y, .6, .6), 'charbon')
    # le nez carotte, pointé en avant
    D.poly([(30.0, 23.0), (39.4, 24.8), (30.2, 26.2)], 'carotte')
    D.trait([(33.0, 23.5), (33.4, 24.5)], .4, 'carotte:deep')
    D.trait([(35.6, 24.0), (35.8, 24.7)], .4, 'carotte:deep')

    # ---- la branche proche
    D.calque('Bras proche', 'Bras proche')
    branche(D, *BRAS['A'], 'brancheA')
    return D


PARTIES = ['Bras lointain', 'Boule', 'Corps', 'Echarpe', 'Tête', 'Bras proche']
DEVANT = ('Bras proche', 'Echarpe')


def rendu(nom='grogne'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='grogne'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'bonhomme:64x80:grogne'
NOM_JS = 'BONHOMME_HD'
SORTIE = 'bonhomme-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'grogne', {'ricane': 'ricane'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'grogne')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1])
EP_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1])
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',   EP_L,           'Bras lointain', TOUT),
    ('base',          'bassin',  U((23.0, 50.6)), 'Boule',        TOUT),
    ('torse',         'bassin',  U((24.0, 43.0)), 'Corps',        TOUT),
    ('echarpe',       'torse',   U((20.2, 31.0)), 'Echarpe',      TOUT),
    ('tete',          'torse',   U((25.6, 29.6)), 'Tete',         TOUT),
    ('bras_p_haut',   'torse',   EP_P,           'Bras proche',   TOUT),
]
RACINE = ('bassin', U((23.0, 59.6)))
# sa traînée : le bleu de la neige
FANTOME = {'couleur': '#c0d0e8', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': (C.angle(EP_P, MA_P),) * 2, 'l': (C.angle(EP_L, MA_L),) * 2}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'][0], REPOS_BRAS['l'][0]


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('grogne'),
                      (('Corps', 'torse'), ('Boule', 'base')),
                      lambda n: n.startswith('bras_p') or n == 'echarpe')


def cache_permis(nom, devant):
    if nom in ('torse', 'base') and (devant.startswith('bras_p') or devant == 'echarpe'): return False
    return True


def vivant(nom, t):
    """Le pan de l'écharpe flotte."""
    if nom.startswith('attente'): return {'echarpe': 4 * math.sin(2 * math.pi * t)}
    if nom.startswith('course'): return {'echarpe': 14 + 8 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon'): return {'echarpe': 30}
    if nom == 'etourdi': return {'echarpe': 10 * math.sin(2 * math.pi * t)}
    return {'echarpe': 8}


P = C.pose

# L'attente : il secoue sa branche comme un poing, penché, menaçant.
ATTENTE = [
    (0, P({}, bras('l', RL), bras('p', RP))),
    (.15, P({'torse': 4, 'tete': 3}, bras('l', RL - 30, corps=4), bras('p', RP + 6, corps=4))),
    (.3, P({'torse': 3, 'tete': 2}, bras('l', RL - 6, corps=3), bras('p', RP + 4, corps=3))),
    (.45, P({'torse': 4, 'tete': 3}, bras('l', RL - 30, corps=4), bras('p', RP + 6, corps=4))),
    (.6, P({'torse': 1}, bras('l', RL), bras('p', RP), sx=1.02, sy=.98)),
    (.8, P({'tete': -3}, bras('l', RL + 4), bras('p', RP - 6), decal={'tete': (0, -1)})),
]


# La course : il avance par bonds, la grosse boule s'écrase en retombant.
def bond(phi, tenir=False):
    s = math.sin(2 * math.pi * phi)
    haut = max(0, math.sin(2 * math.pi * phi))           # en l'air la moitié du temps
    ecrase = max(0, -s)
    q = {'torse': 6 - 4 * haut, 'tete': 4 - 6 * haut, 'base': -6 * haut + 4 * ecrase}
    bl = bras('l', 20, corps=6) if tenir else bras('l', RL - 30 * haut, corps=6)
    return P(q, bl, bras('p', RP - 40 * haut, corps=6), rot=4, y=-6 * haut,
             sx=1 + .06 * ecrase - .03 * haut, sy=1 - .07 * ecrase + .04 * haut)


# Le lancer : la boule de neige par-dessus l'épaule.
LANCER = [
    (0, P({'torse': -10, 'tete': -6}, bras('l', -150, corps=-10), bras('p', 100, corps=-10), rot=-4, x=-1)),
    (.3, P({'torse': 14, 'tete': 6}, bras('l', 20, corps=14), bras('p', 170, corps=14), rot=6, x=3)),
    (.65, P({'torse': 12, 'tete': 6}, bras('l', 30, corps=12), bras('p', 165, corps=12), rot=5, x=3)),
    (1, P({}, bras('l', RL), bras('p', RP))),
]

# La charge : la branche armée loin derrière, il se tasse.
CHARGE = [
    (0, P({}, bras('l', RL), bras('p', RP))),
    (1, P({'torse': -12, 'tete': -6}, bras('l', -160, corps=-12), bras('p', 60, corps=-12), rot=-4, sx=1.06, sy=.95)),
]

# Le dash : il glisse sur la glace, penché, l'écharpe qui claque.
DASH = [
    (0, P({'torse': 4}, bras('l', RL), bras('p', RP), y=2, sx=1.08, sy=.92)),
    (.2, P({'torse': 14, 'tete': 6, 'base': 10}, bras('l', -170, corps=24), bras('p', 175, corps=24), rot=10, x=4)),
    (.6, P({'torse': 16, 'tete': 6, 'base': 10}, bras('l', -172, corps=26), bras('p', 178, corps=26), rot=10, x=6)),
    (1, P({'torse': 4}, bras('l', RL), bras('p', RP), rot=3, x=3)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 20), jambes=1, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE)
ANIMS['course'] = {'type': 'foulee', 'cles': [(i / 16, bond(i / 16)) for i in range(16)], 'images': 8}
ANIMS['course_tenir'] = {'type': 'foulee', 'cles': [(i / 16, bond(i / 16, True)) for i in range(16)], 'images': 8}
for _n in ('course', 'course_tenir'):
    for _t, _q in ANIMS[_n]['cles']: _q['angles'].update(vivant(_n, _t))
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'ricane')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'ricane')]
ANIMS['dash']['tete'] = [(0, 'ricane')]


def disque_dans(nom):
    return 'bras_l_haut', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]


# sa marche à lui (hd_marches.py), à la place de la foulée commune
import hd_marches
hd_marches.appliquer(ANIMS, TENIR, hd_marches.bonhomme(bras, RP, RL), globals().get('vivant'))
