# -*- coding: utf-8 -*-
# LE CASSE-NOISETTE MALÉFIQUE HD (17/12/2026) — chapitre 5, le Pôle Nord de
# Jingle Bells. Le jouet costaud de l'usine du Père Noël, raide comme du
# bois. Ennemi costaud. Dessin ET fiche d'animation dans ce même fichier (lu
# par hd_anim.py, qui sort js/render/hd/donnees/casse_noisette.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - le haut chapeau noir ceint d'une COURONNE dorée ;
#   - la tête de bois carrée, les cheveux blancs en touffe derrière, les gros
#     yeux ronds aux sourcils noirs froncés, le nez en boule, la grosse
#     MOUSTACHE blanche ;
#   - la GROSSE MÂCHOIRE CARRÉE à dents peintes et barbiche blanche, qui
#     s'ouvre et CLAQUE (pièce à part, charnière à l'arrière) ;
#   - l'uniforme rouge et or : plastron doré, épaulettes, baudrier blanc,
#     ceinturon noir ; le pantalon blanc, les bottes noires vernies.
# Deux visages : « raide » (le dessin) et « rage » (les yeux plissés).
# Ses gestes :
#   - à l'attente il fait CLAQUER sa mâchoire, clac-clac, la tête raide ;
#   - il marche raide, la mâchoire qui claque à chaque pas ;
#   - le lancer : le COUP DE MÂCHOIRE, tout le corps jeté en avant, la gueule
#     grande ouverte qui se referme d'un coup ;
#   - la charge : gueule béante, les deux poings levés ;
#   - le dash : il fonce tête la première, mâchoire ouverte, comme un piège.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
ROUGE = ('#ff9aa4', '#c81e3c', '#98122e', '#640a1e', '#2c040c')
ROUGE_LOIN = ('#ee8a96', '#b01a36', '#861028', '#58081a', '#28040a')
OR = ('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02')
BOIS = ('#ffecd8', '#f0c8a0', '#d4a07a', '#a8745a', '#4a2a1a')
BLANC = ('#ffffff', '#f2f2f8', '#cfd2e2', '#9ea2ba', '#464a60')
NOIR = ('#6a7088', '#2a2e40', '#202332', '#161826', '#0a0b12')

MAT = {
    'brasB': ton(*ROUGE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*BLANC, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*BLANC, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*BLANC, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'veste': ton(*ROUGE, seuils=(.26, .6, .88), groupe='veste'),
    'plastron': ton(*OR, seuils=(.3, .62, .88), groupe='plastron'),
    'bouton': ton(*OR, separe=False),
    'baudrier': ton(*BLANC, seuils=(.3, .62, .9), groupe='baudrier'),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'boucle': ton(*OR, separe=False),
    'epaul': ton(*OR, seuils=(.3, .6, .86), groupe='epaul'),
    'cheveux': ton(*BLANC, seuils=(.3, .6, .86), groupe='cheveux'),
    'visage': ton(*BOIS, seuils=(.24, .6, .88), groupe='visage'),
    'joue': ton('#ffb4a8', '#f0707a', '#d4505e', '#a43a46', '#4a1418', separe=False),
    'oeil': ton('#ffffff', '#fbfbff', '#dcdce8', '#9a9ab0', '#3a3a50', separe=False),
    'pupille': ton('#6a6a80', '#16161e', '#16161e', '#16161e', '#08080c', separe=False),
    'sourcil': ton('#5a5e74', '#1e2030', '#1e2030', '#1e2030', '#0a0b12', separe=False),
    'nez': ton('#ffd8c0', '#f0aa88', '#d4866a', '#a8604c', '#4a2216', seuils=(.3, .62, .9), groupe='visage'),
    'moust': ton(*BLANC, seuils=(.3, .62, .88), groupe='moust'),
    'bouche': ton('#8a3040', '#3a0a14', '#2c0610', '#20040a', '#120206', separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .86), groupe='chapeau'),
    'couronne': ton(*OR, seuils=(.3, .6, .86), groupe='couronne'),
    'gemme': ton('#ffd0e0', '#ff3a6a', '#c81848', '#80102e', '#300410', separe=False),
    'machoire': ton(*BOIS, seuils=(.26, .6, .88), groupe='machoire'),
    'dents': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#6a6050', separe=False),
    'barbe': ton(*BLANC, seuils=(.3, .62, .88), groupe='barbe'),
    'brasA': ton(*ROUGE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*BLANC, seuils=(.3, .62, .88), groupe='gantA'),
}

POSES = {'raide': dict(visage='raide'), 'rage': dict(visage='rage')}

BRAS = {'B': [(31.6, 27.6), (36.0, 33.4), (34.0, 38.8)],      # le poing sur la hanche
        'A': [(17.4, 27.8), (15.0, 34.0), (16.2, 40.0)]}      # raide, le poing fermé
JAMBE = {'B': [(27.6, 43.0), (27.8, 50.4), (27.8, 56.6)],
         'A': [(21.4, 43.0), (21.4, 50.4), (21.2, 56.8)]}


def botte(D, x, y, m):
    D.poly([(x - 2.4, y - 7.0), (x + 2.4, y - 7.0), (x + 2.4, y - 1.4), (x + 4.8, y - .8), (x + 5.0, y + 1.4),
            (x - 2.4, y + 1.4)], m)


def formes(nom='raide'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- au fond : le bras lointain, poing sur la hanche
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.0, 4.4), 'brasB')
    D.poly(ellipse_pts(33.8, 39.0, 2.3, 2.1), 'gantB')

    # ---- les jambes : pantalon blanc, bottes noires
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.8, 4.2), 'jambeB')
    botte(D, 27.8, 58.4, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.2, 4.6), 'jambeA')
    botte(D, 21.4, 58.6, 'botteA')
    D.trait([(19.6, 51.4), (19.8, 56.0)], .6, 'botteA:hi')

    # ---- le corps : l'uniforme rouge et or, carré
    D.calque('Corps', 'Corps')
    D.poly([(16.4, 25.4), (32.8, 25.2), (34.4, 30.0), (34.4, 44.6), (15.0, 44.6), (15.0, 30.0)], 'veste')
    D.poly([(23.4, 25.6), (30.6, 25.6), (30.2, 39.6), (23.8, 39.6)], 'plastron')
    for y in (28.0, 31.0, 34.0, 37.0):
        D.poly(ellipse_pts(27.0, y, .7, .7), 'bouton:deep')
        D.trait([(24.4, y), (29.6, y)], .5, 'plastron:shade')
    D.poly([(16.6, 26.0), (19.0, 25.4), (33.0, 39.0), (31.4, 41.0)], 'baudrier')    # le baudrier
    D.poly([(15.0, 39.8), (34.4, 39.6), (34.4, 42.2), (15.0, 42.4)], 'ceinture')
    D.rect(25.6, 39.6, 28.6, 42.4, 'boucle')
    D.poly([(28.6, 24.6), (34.2, 25.0), (35.2, 28.0), (29.4, 28.0)], 'epaul')       # l'épaulette lointaine

    # ---- la tête de bois carrée et le chapeau couronné
    D.calque('Tête', 'Tête')
    D.poly([(17.0, 13.0), (20.6, 12.6), (21.4, 24.0), (17.8, 23.6), (16.4, 19.0)], 'cheveux')  # la touffe
    D.poly([(19.6, 12.6), (32.6, 12.4), (33.6, 15.0), (33.8, 22.4), (19.8, 22.6)], 'visage')
    D.rect(25.0, 21.6, 33.4, 22.4, 'bouche')                                          # la fente de la bouche
    # le chapeau noir, haut ; la couronne dorée
    D.poly([(19.4, 13.0), (19.6, 2.4), (31.8, 2.0), (32.6, 12.8)], 'chapeau')
    D.trait([(21.0, 3.6), (21.2, 9.4)], .7, 'chapeau:hi')
    D.poly([(18.8, 13.6), (18.8, 9.8), (21.0, 11.2), (23.0, 7.6), (25.6, 11.0), (28.0, 7.2), (30.4, 10.8),
            (33.0, 8.8), (33.2, 13.4)], 'couronne')
    D.poly(ellipse_pts(28.0, 11.6, .8, .8), 'gemme')
    D.poly(ellipse_pts(23.0, 11.8, .7, .7), 'gemme')
    # les gros yeux ronds, décalés vers l'avant
    for (x, y, r) in ((26.4, 16.6, 1.7), (30.6, 16.4, 1.5)):
        D.poly(ellipse_pts(x, y, r, r), 'oeil')
        D.poly(ellipse_pts(x + .4, y + .2, .7, .8), 'pupille')
    if P['visage'] == 'rage':
        D.poly([(24.4, 15.0), (28.6, 15.8), (28.6, 16.6), (24.4, 16.0)], 'visage:shade')
        D.poly([(29.0, 15.6), (32.4, 14.8), (32.4, 15.8), (29.0, 16.4)], 'visage:shade')
    D.poly([(24.2, 13.6), (28.4, 14.8), (28.2, 15.8), (24.0, 14.8)], 'sourcil')        # froncés
    D.poly([(29.0, 14.8), (32.8, 13.6), (33.0, 14.6), (29.2, 15.8)], 'sourcil')
    D.poly(ellipse_pts(24.4, 19.4, 1.4, 1.0), 'joue')
    D.poly(ellipse_pts(33.2, 18.4, 1.7, 1.6), 'nez')
    # la grosse moustache blanche
    D.poly([(24.2, 20.4), (27.6, 19.6), (30.4, 20.0), (33.0, 19.4), (36.0, 20.0), (35.2, 21.8), (31.2, 21.6),
            (28.6, 22.0), (25.4, 22.2)], 'moust')

    # ---- la grosse mâchoire carrée, qui claque
    D.calque('Machoire', 'Machoire')
    D.poly([(20.8, 22.4), (34.0, 22.4), (34.2, 26.6), (32.6, 27.8), (21.6, 27.8), (20.6, 26.0)], 'machoire')
    for x in (24.0, 26.4, 28.8, 31.2):                                                # les dents peintes
        D.rect(x, 22.4, x + 1.8, 23.6, 'dents')
    D.trait([(22.2, 25.0), (33.0, 25.0)], .5, 'machoire:deep')                         # la ligne du menton
    D.poly([(26.4, 26.0), (32.6, 26.0), (31.4, 29.6), (29.4, 30.6), (27.6, 29.4)], 'barbe')  # la barbiche

    # ---- le bras proche, l'épaulette
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.2, 4.6), 'brasA')
    D.poly([(13.0, 37.4), (17.8, 37.8), (17.8, 39.2), (13.0, 38.8)], 'epaul')          # le parement doré
    D.poly(ellipse_pts(16.4, 40.8, 2.4, 2.2), 'gantA')
    D.poly([(13.4, 25.0), (20.6, 24.6), (21.2, 28.0), (13.0, 28.8)], 'epaul')
    for x in (13.8, 16.0, 18.2, 20.2):
        D.trait([(x, 28.6), (x, 30.0)], .6, 'epaul:shade')                             # les franges
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Machoire', 'Bras proche']
DEVANT = ('Bras proche', 'Machoire')


def rendu(nom='raide'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='raide'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


def gueule(nom='raide'):
    """La tête rendue sans la mâchoire, la bouche grande ouverte : le fond
    sombre de la gueule qu'on découvre quand elle s'ouvre."""
    D = formes(nom)
    D.calque('Tête', 'Tête')
    D.rect(21.0, 21.0, 33.6, 28.2, 'bouche')
    for x in (24.0, 26.4, 28.8, 31.2):                                                # les dents du haut
        D.rect(x, 21.0, x + 1.8, 22.2, 'dents')
    return rendre_sans(D, PARTIES, DEVANT)


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'casse_noisette:64x80:raide'
NOM_JS = 'CASSE_NOISETTE_HD'
SORTIE = 'casse_noisette-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'raide', {'rage': 'rage'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'raide')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 67

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 58.0),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (34.0, 34.0),  'Tete',            lambda x, y: True),
    ('machoire',      'tete',         U((21.4, 22.8)), 'Machoire',      lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 58.0))
# sa traînée : l'or de son uniforme
FANTOME = {'couleur': '#ffd23a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('raide'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))
    # la gueule sombre derrière la mâchoire
    B.peindre_dessous(pieces, devant, dessin(), gueule('raide'), (('Tête', 'tete'),),
                      lambda n: n == 'machoire')


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom == 'tete' and devant == 'machoire': return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def clac(t, n=8):
    """La mâchoire qui claque n fois sur le cycle (ouverte/fermée)."""
    return 18 * max(0, math.sin(2 * math.pi * n * t))


def vivant(nom, t):
    if nom.startswith('course'): return {'machoire': clac(t, 2)}
    if nom == 'etourdi': return {'machoire': 10}
    if nom in ('plongeon', 'a_terre'): return {'machoire': 14}
    return {}


# L'attente : clac-clac, la tête raide qui hoche par à-coups.
ATTENTE = [
    (0, P({}, *REPOS)),
    (.2, P({}, *REPOS)),
    (.25, P({'machoire': 22, 'tete': -3}, *REPOS)),
    (.3, P({'machoire': 0}, *REPOS)),
    (.35, P({'machoire': 22, 'tete': -3}, *REPOS)),
    (.4, P({'machoire': 0}, *REPOS, y=1)),
    (.7, P({'tete': 3}, *REPOS)),
    (.9, P({}, *REPOS)),
]


# Le lancer : le coup de mâchoire, tout le corps derrière.
LANCER = [
    (0, P({'torse': -8, 'tete': -8, 'machoire': 34, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 10},
          bras('l', 150, 100, -8), bras('p', 60, -10, -8), rot=-4, x=-1)),
    (.3, P({'torse': 14, 'tete': 10, 'machoire': 0, 'cuisse_p': -26, 'tibia_p': 12, 'cuisse_l': 20, 'tibia_l': 8},
           bras('l', 10, 0, 16), bras('p', 140, 120, 16), rot=8, x=4, decal={'tete': (1, 0)})),
    (.65, P({'torse': 12, 'tete': 8, 'machoire': 2, 'cuisse_p': -24, 'tibia_p': 10, 'cuisse_l': 18, 'tibia_l': 8},
            bras('l', 14, 4, 14), bras('p', 136, 116, 14), rot=7, x=4)),
    (1, P({}, *REPOS)),
]

# La charge : gueule béante, les poings levés.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -10, 'machoire': 36, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', -70, -100, -6), bras('p', -110, -80, -6), rot=-3, sx=1.03)),
]

# Le dash : tête la première, mâchoire ouverte comme un piège.
DASH = [
    (0, P({'torse': 6, 'machoire': 10, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': -4, 'tibia_l': 14},
          bras('l', 120, 90, 6), bras('p', 120, 90, 6), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 14, 'tete': 8, 'machoire': 36, 'cuisse_p': -34, 'tibia_p': 30, 'cuisse_l': 26, 'tibia_l': 20},
            bras('l', 160, 150, 26), bras('p', 165, 160, 26), rot=12, x=4, y=-2)),
    (.6, P({'torse': 14, 'tete': 8, 'machoire': 36, 'cuisse_p': -30, 'tibia_p': 26, 'cuisse_l': 24, 'tibia_l': 18},
           bras('l', 160, 150, 26), bras('p', 165, 160, 26), rot=12, x=5, y=-1)),
    (.85, P({'torse': 6, 'tete': 4, 'machoire': 0}, bras('l', 100, 80, 6), bras('p', 120, 100, 6), rot=4, x=3)),
    (1, P({}, *REPOS, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 30, -20), jambes=.7, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=2,
                          bras_course=lambda s, corps: (bras('p', RP[0] + 20 * s, RP[1] + 20 * s, corps),
                                                        bras('l', RL[0], RL[1], corps)))
ANIMS['attente']['images'] = [0, .125, .25, .3, .35, .5, .7, .85]
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'rage')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rage')]
ANIMS['dash']['tete'] = [(0, 'rage')]
ANIMS['dash']['images'] = [0, .15, .4, .85]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]


# sa marche à lui (hd_marches.py), à la place de la foulée commune
import hd_marches
hd_marches.appliquer(ANIMS, TENIR, hd_marches.casse_noisette(bras, RP, RL), globals().get('vivant'))
