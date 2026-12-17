# -*- coding: utf-8 -*-
# LE PÈRE NOËL, PATRON CRUEL D'USINE HD (17/12/2026) — chapitre 5, le Pôle
# Nord de Jingle Bells. Mini-boss. Une parodie : le gentil Père Noël devenu
# contremaître qui fait trimer ses lutins (aucun logo). Dessin ET fiche
# d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/pere_noel.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - le bonnet rouge à fourrure, le pompon qui pend derrière ;
#   - le regard MÉCHANT : petits yeux plissés, gros sourcils blancs froncés,
#     le nez rouge en boule, la grande barbe blanche, la moustache, un
#     CIGARE ÉTEINT au coin de la bouche ;
#   - le costume rouge à fourrure, le GROS VENTRE, le ceinturon noir à
#     boucle dorée, la CRAVATE de patron et sa pince dorée, la chaîne de la
#     montre ;
#   - dans la main lointaine, la MONTRE EN OR qu'il consulte ; dans la main
#     proche, le SIFFLET de contremaître ;
#   - les grosses bottes noires.
# Trois visages : « mauvais » (le dessin), « hurle » (« AU TRAVAIL ! ») et
# « siffle » (les joues gonflées).
# Ses gestes :
#   - à l'attente il CONSULTE SA MONTRE, la tête penchée, et tape du pied ;
#   - il court en se dandinant, le ventre qui ballotte ;
#   - le lancer : le doigt jeté en avant, « AU TRAVAIL ! » ;
#   - la charge : il SOUFFLE DANS SON SIFFLET, cambré, les joues gonflées ;
#   - le dash : le COUP DE BIDE, cambré en arrière, le ventre en bélier.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
ROUGE = ('#ff8e8a', '#dc2430', '#a81424', '#700a18', '#32040a')
ROUGE_LOIN = ('#f07e7c', '#c21e2c', '#901020', '#600816', '#2e0408')
FOURRURE = ('#ffffff', '#f4f2f0', '#d6d0cc', '#aaa29c', '#4e4842')
BARBE = ('#ffffff', '#f0f2f8', '#ccd0de', '#9ca2b8', '#464a60')
PEAU = ('#ffe2cc', '#f4b896', '#d88e72', '#aa6250', '#4a2218')
NOIR = ('#6a7088', '#2a2e40', '#202332', '#161826', '#0a0b12')
OR = ('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02')
CRAVATE = ('#7a8ad8', '#2a3a8a', '#1e2c6c', '#141e4c', '#080c22')
ARGENT = ('#ffffff', '#dfe6f0', '#a8b4c6', '#728096', '#2c3442')

MAT = {
    'brasB': ton(*ROUGE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*FOURRURE, seuils=(.3, .62, .88), groupe='gantB'),
    'montre': ton(*OR, seuils=(.3, .6, .86), groupe='montre'),
    'cadran': ton('#ffffff', '#fffaf0', '#e8dcc4', '#bca88a', '#5a4a30', separe=False),
    'aiguille': ton('#5a5a6a', '#1e1e28', '#1e1e28', '#1e1e28', '#0a0a10', separe=False),
    'jambeB': ton(*ROUGE_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*ROUGE, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'costume': ton(*ROUGE, seuils=(.24, .56, .86), groupe='costume'),
    'fourrure': ton(*FOURRURE, seuils=(.3, .62, .88), groupe='fourrure'),
    'chemise': ton('#ffffff', '#eef2f8', '#c8d0de', '#98a2b6', '#444c5e', separe=False),
    'cravate': ton(*CRAVATE, seuils=(.3, .62, .88), groupe='cravate'),
    'pince': ton(*OR, separe=False),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'boucle': ton(*OR, separe=False),
    'chaine': ton(*OR, separe=False),
    'bonnet': ton(*ROUGE, seuils=(.26, .58, .86), groupe='bonnet'),
    'rebord': ton(*FOURRURE, seuils=(.3, .62, .9), groupe='rebord'),
    'pompon': ton(*FOURRURE, seuils=(.3, .62, .88), groupe='pompon'),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'joue': ton('#ffb4a8', '#f07078', '#d4505c', '#a43a46', '#4a1418', separe=False),
    'nez': ton('#ffb8a8', '#f06a6a', '#cc4850', '#9a3038', '#4a1014', seuils=(.3, .62, .9), groupe='visage'),
    'oeil': ton('#6a5a5a', '#1e1418', '#1e1418', '#1e1418', '#0a0608', separe=False),
    'barbe': ton(*BARBE, seuils=(.26, .58, .86), groupe='barbe'),
    'sourcil': ton(*BARBE, seuils=(.3, .62, .88), groupe='sourcil'),
    'moust': ton(*BARBE, seuils=(.3, .62, .88), groupe='moust'),
    'bouche': ton('#a03040', '#5a1420', '#40101a', '#2c0a12', '#1e0610', separe=False),
    'cigare': ton('#c48a5a', '#7a4a26', '#5e381c', '#422612', '#1e1008', seuils=(.3, .6, .86), groupe='cigare'),
    'cendre': ton('#e4e4e8', '#a8a8b0', '#84848e', '#5e5e68', '#2a2a30', separe=False),
    'brasA': ton(*ROUGE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*FOURRURE, seuils=(.3, .62, .88), groupe='gantA'),
    'sifflet': ton(*ARGENT, seuils=(.3, .6, .86), groupe='sifflet'),
}

POSES = {'mauvais': dict(visage='mauvais'), 'hurle': dict(visage='hurle'), 'siffle': dict(visage='siffle')}

BRAS = {'B': [(31.4, 28.4), (35.6, 34.0), (37.4, 29.4)],      # la montre levée
        'A': [(17.4, 28.6), (13.8, 35.0), (16.4, 40.4)]}      # le sifflet en main
JAMBE = {'B': [(27.4, 45.6), (27.8, 51.4), (27.6, 56.4)],
         'A': [(20.8, 45.6), (21.0, 51.4), (20.6, 56.6)]}


def botte(D, x, y, m):
    D.poly([(x - 2.8, y - 3.6), (x + 2.6, y - 3.6), (x + 2.8, y - 1.6), (x + 5.4, y - 1.0), (x + 5.8, y + 1.4),
            (x - 3.0, y + 1.4)], m)


def formes(nom='mauvais'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- au fond : le bras lointain et la montre en or
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.0, 4.4), 'brasB')
    D.poly(ellipse_pts(37.4, 29.6, 2.2, 2.0), 'gantB')
    D.poly(ellipse_pts(39.4, 27.4, 2.3, 2.3), 'montre')
    D.poly(ellipse_pts(39.6, 27.5, 1.4, 1.4), 'cadran')
    D.trait([(39.6, 27.5), (39.6, 26.4)], .4, 'aiguille')
    D.trait([(39.6, 27.5), (40.4, 27.8)], .4, 'aiguille')
    D.rect(39.0, 24.6, 39.8, 25.3, 'montre:deep')                                  # le remontoir

    # ---- les jambes courtes, les grosses bottes
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.8, 4.4), 'jambeB')
    botte(D, 27.6, 58.4, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.2, 4.8), 'jambeA')
    botte(D, 20.8, 58.6, 'botteA')
    D.rect(17.8, 52.6, 23.8, 54.4, 'fourrure')                                      # le revers de fourrure

    # ---- le corps : le gros ventre
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.8, 38.2, 12.0, 10.0, 48), 'costume')
    D.poly([(16.0, 27.6), (31.6, 27.2), (34.0, 32.0), (15.0, 33.0)], 'costume')
    D.poly([(14.0, 44.0), (36.6, 43.4), (35.4, 47.6), (14.6, 48.0)], 'fourrure')    # la bordure du bas
    D.poly([(31.6, 28.0), (34.4, 30.6), (36.8, 36.4), (36.4, 44.0), (34.2, 44.0), (34.4, 36.6), (30.2, 29.6)],
           'fourrure')                                                                # la bordure de devant
    # la chemise et la cravate de patron
    D.poly([(24.4, 27.0), (31.4, 26.8), (31.0, 34.0), (26.0, 34.0)], 'chemise')
    D.poly([(27.0, 27.8), (30.0, 27.8), (29.6, 29.4), (31.2, 36.2), (29.0, 38.0), (27.4, 36.0), (27.6, 29.4)],
           'cravate')
    D.rect(27.6, 33.2, 30.6, 34.0, 'pince')
    # le ceinturon sur le ventre
    D.poly([(13.8, 38.6), (37.4, 37.6), (37.6, 40.8), (14.0, 41.8)], 'ceinture')
    D.poly([(29.0, 37.0), (33.4, 36.8), (33.6, 40.8), (29.2, 41.0)], 'boucle')
    D.poly([(30.0, 38.0), (32.4, 37.8), (32.6, 39.8), (30.2, 40.0)], 'ceinture')
    # la chaîne de la montre, en guirlande sur le ventre
    D.trait([(21.6, 35.4), (24.0, 36.8), (26.6, 37.0), (32.6, 35.2), (35.4, 33.2)], .6, 'chaine')

    # ---- la tête : bonnet, barbe, regard mauvais, cigare
    D.calque('Tête', 'Tête')
    D.poly([(17.8, 15.0), (16.2, 10.6), (13.2, 9.8), (10.6, 12.0), (11.0, 16.0), (9.0, 15.4), (9.2, 10.6),
            (13.6, 6.6), (20.4, 5.6), (27.0, 7.0), (31.6, 10.6), (32.4, 14.0)], 'bonnet')
    D.poly(ellipse_pts(10.2, 17.2, 2.4, 2.3), 'pompon')
    D.poly(ellipse_pts(25.4, 18.6, 7.0, 6.4), 'visage')
    D.poly([(17.4, 12.6), (32.6, 11.4), (33.4, 14.6), (17.8, 15.8)], 'rebord')       # le rebord de fourrure
    # la grande barbe
    D.poly([(19.0, 18.6), (21.4, 21.8), (24.6, 22.6), (30.4, 22.4), (33.6, 21.4), (34.6, 24.6), (33.6, 28.4),
            (31.8, 31.0), (29.6, 30.0), (27.6, 32.4), (25.0, 30.6), (22.4, 31.6), (20.4, 28.6), (18.4, 26.4),
            (17.6, 22.0)], 'barbe')
    # les petits yeux plissés, les sourcils froncés
    if P['visage'] == 'siffle':
        D.poly(ellipse_pts(26.4, 21.0, 2.0, 1.4), 'joue')
        D.poly(ellipse_pts(32.4, 20.8, 1.6, 1.3), 'joue')
    else:
        D.poly(ellipse_pts(26.0, 20.6, 1.4, 1.0), 'joue')
    for (x, y) in ((27.4, 18.0), (31.2, 17.8)):
        D.poly([(x - 1.0, y - .3), (x + 1.0, y - .7), (x + .9, y + .6), (x - .9, y + .6)], 'oeil')
    D.poly([(24.6, 15.6), (29.0, 16.8), (28.8, 17.6), (24.4, 17.0)], 'sourcil')
    D.poly([(29.8, 16.8), (33.4, 15.4), (33.6, 16.6), (30.0, 17.6)], 'sourcil')
    D.poly(ellipse_pts(33.6, 19.6, 1.8, 1.6), 'nez')
    # la bouche, sous la moustache
    if P['visage'] == 'hurle':
        D.poly([(26.6, 22.6), (32.6, 22.6), (31.8, 26.4), (28.4, 26.6)], 'bouche')
    elif P['visage'] == 'siffle':
        D.poly(ellipse_pts(31.6, 23.4, .8, .8), 'bouche')
    D.poly([(24.6, 21.6), (28.0, 20.4), (31.0, 21.0), (33.8, 20.4), (36.0, 21.8), (33.4, 22.8), (30.4, 22.4),
            (27.6, 23.0)], 'moust')
    # le cigare éteint au coin de la bouche (pas pendant le sifflet)
    if P['visage'] != 'siffle':
        D.poly([(31.4, 22.6), (37.2, 21.4), (37.6, 22.8), (31.8, 23.8)], 'cigare')
        D.poly([(37.0, 21.4), (38.4, 21.2), (38.6, 22.6), (37.4, 22.8)], 'cendre')
        D.rect(34.0, 21.8, 34.6, 23.2, 'pince')                                       # la bague du cigare

    # ---- le bras proche, le sifflet en main
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.2, 4.6), 'brasA')
    D.poly([(11.4, 36.6), (16.4, 37.0), (16.8, 39.0), (11.6, 38.8)], 'fourrure')    # la manchette
    D.poly([(16.4, 41.0), (19.6, 40.6), (20.0, 42.2), (16.8, 42.6)], 'sifflet')     # le sifflet qui dépasse
    D.poly(ellipse_pts(16.4, 41.4, 2.3, 2.1), 'gantA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='mauvais'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='mauvais'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'pere_noel:64x80:mauvais'
NOM_JS = 'PERE_NOEL_HD'
SORTIE = 'pere_noel-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'mauvais', {'hurle': 'hurle', 'siffle': 'siffle'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'mauvais')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 68

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 61.0),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (34.0, 37.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 61.0))
# sa traînée : l'or de sa montre
FANTOME = {'couleur': '#ffd23a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('mauvais'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
MONTRE = bras('l', RL[0] - 30, RL[1] - 40, 2)        # la montre sous le nez

# L'attente : il consulte sa montre, la tête penchée, et tape du pied.
ATTENTE = [
    (0, P({}, *REPOS)),
    (.15, P({'torse': 2, 'tete': 8}, MONTRE, bras('p', RP[0], RP[1], 2), decal={'tete': (1, 1)})),
    (.4, P({'torse': 2, 'tete': 8}, MONTRE, bras('p', RP[0], RP[1], 2), decal={'tete': (1, 1)})),
    (.55, P({'tete': -2, 'cuisse_p': -6, 'tibia_p': 8}, *REPOS)),
    (.62, P({'tete': -2}, *REPOS, y=0)),
    (.7, P({'tete': -2, 'cuisse_p': -6, 'tibia_p': 8}, *REPOS)),
    (.78, P({'tete': -2}, *REPOS)),
    (.9, P({}, *REPOS, sx=1.02, sy=.98)),
]


def bras_course(s, corps):
    """Il se dandine, les deux bras écartés qui balancent."""
    return bras('p', RP[0] + 26 * s, RP[1] + 20 * s, corps), bras('l', RL[0] - 20 * s, RL[1] - 16 * s, corps)


# Le lancer : le doigt jeté en avant, « AU TRAVAIL ! »
LANCER = [
    (0, P({'torse': -8, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', 160, 120, -8), bras('p', 100, 70, -8), rot=-4, x=-1)),
    (.3, P({'torse': 10, 'tete': 6, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 16, 'tibia_l': 8},
           bras('l', -6, -8, 12), bras('p', 140, 110, 12), rot=5, x=3)),
    (.65, P({'torse': 8, 'tete': 6, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 14, 'tibia_l': 8},
            bras('l', -4, -6, 10), bras('p', 136, 110, 10), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : il souffle dans son sifflet, cambré, la montre en l'air.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -10, 'tete': -10, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 8},
          bras('p', -16, -46, -10), bras('l', -60, -90, -10), rot=-3, sx=1.03, decal={'tete': (0, -1)})),
]

# Le dash : le coup de bide, cambré, le ventre en bélier.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': -4, 'tibia_l': 12},
          bras('l', 120, 90, 4), bras('p', 120, 90, 4), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': -16, 'tete': -8, 'cuisse_p': -30, 'tibia_p': 20, 'cuisse_l': 22, 'tibia_l': 16},
            bras('l', 170, 150, -16), bras('p', 175, 160, -16), rot=-4, x=6, sx=1.06, sy=.97)),
    (.6, P({'torse': -16, 'tete': -8, 'cuisse_p': -28, 'tibia_p': 18, 'cuisse_l': 20, 'tibia_l': 14},
           bras('l', 170, 150, -16), bras('p', 175, 160, -16), rot=-4, x=7, sx=1.06, sy=.97)),
    (1, P({'torse': -2}, *REPOS, x=3)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 30, -20), jambes=.7, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=2, bras_course=bras_course, tete_course=-2)
ANIMS['attente']['images'] = [0, .15, .3, .45, .55, .62, .7, .85]
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'hurle')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'siffle')]
ANIMS['dash']['tete'] = [(0, 'hurle')]
# le ventre qui ballotte en courant
for _n in ('course', 'course_tenir'):
    for _t, _q in ANIMS[_n]['cles']:
        _q['sy'] = 1 + .03 * math.cos(4 * math.pi * _t)
        _q['sx'] = 1 - .02 * math.cos(4 * math.pi * _t)


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]


# sa marche à lui (hd_marches.py), à la place de la foulée commune
import hd_marches
hd_marches.appliquer(ANIMS, TENIR, hd_marches.pere_noel(bras, RP, RL), globals().get('vivant'))
