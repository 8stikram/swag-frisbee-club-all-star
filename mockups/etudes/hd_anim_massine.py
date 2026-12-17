# -*- coding: utf-8 -*-
# MASSINE HD (17/12/2026) — chapitre 6, « Laser Game ». Allié. Le survivant,
# futur dieu suprême ; c'est lui qui donne les ROLLERS au Slalom Club. Le
# plus grand des quatre. Style Final Fantasy / Kingdom Hearts. Dessin ET
# fiche d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/massine.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - grand et long, les cheveux bruns en mèches, les LUNETTES
#     rectangulaires, la MOUSTACHE ;
#   - le HOODIE bordeaux à poche ventrale et cordons ;
#   - le pantalon CARGO kaki à poches ;
#   - les ROLLERS aux pieds (bottines noires, quatre roues vert fluo).
# Deux visages : « normale » et « ambiance » (les yeux fermés, il kiffe).
# Ses gestes :
#   - à l'attente, le PAS DE DANSE HARDSTYLE : coups de pied alternés,
#     genoux levés, les bras qui pompent ;
#   - il ne court pas : il GLISSE en rollers, poussée après poussée ;
#   - le lancer : il pivote sur une roue et décoche ;
#   - le dash : il fond en position de patineur de vitesse, tout bas.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

# la peau : un hâle clair et chaud (ni blanc, ni foncé)
PEAU = ('#f2c8a0', '#d9a77c', '#bc8862', '#966444', '#42220f')
# les cheveux entre noir et brun foncé, un reflet un peu plus clair
CHEVEUX = ('#5a4234', '#241812', '#1c120d', '#140c08', '#060302')
HOODIE = ('#c8a0ff', '#7a40c8', '#5e2ea2', '#432078', '#1c0a3a')
HOODIE_LOIN = ('#b894f0', '#6e38b6', '#542890', '#3a1c6a', '#180834')
CARGO = ('#e4dca4', '#a69a5a', '#867a42', '#5e542c', '#2a2610')
ROLLER = ('#7a8098', '#2c3042', '#222534', '#181a26', '#0a0b12')
ROUE = ('#f0ffb0', '#b4f03a', '#86c020', '#5a8a12', '#243a04')

MAT = {
    'brasB': ton(*HOODIE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'jambeB': ton(*CARGO, seuils=(.3, .6, .86), groupe='jambeB'),
    'rollerB': ton(*ROLLER, seuils=(.3, .62, .88), groupe='rollerB'),
    'roueB': ton(*ROUE, separe=False),
    'jambeA': ton(*CARGO, seuils=(.28, .58, .86), groupe='jambeA'),
    'poche': ton(*CARGO, seuils=(.3, .62, .88), groupe='poche'),
    'rollerA': ton(*ROLLER, seuils=(.3, .62, .88), groupe='rollerA'),
    'roueA': ton(*ROUE, separe=False),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'capuche': ton(*HOODIE, seuils=(.3, .6, .86), groupe='capuche'),
    'hoodie': ton(*HOODIE, seuils=(.26, .6, .88), groupe='hoodie'),
    'cordon': ton('#ffffff', '#f2f2f8', '#cfd2e2', '#9ea2ba', '#464a60', separe=False),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'cheveux': ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'monture': ton('#5a5a6e', '#22222c', '#22222c', '#22222c', '#101016', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e4e6f0', '#c0c4d4', '#6a6e80', separe=False),
    'iris': ton('#b88a5a', '#5a3a1e', '#462c16', '#30200e', '#160c04', separe=False),
    'moust': ton('#4a3428', '#2c1e16', '#241812', '#1a110c', '#0a0604', separe=False),
    'reflet': ton('#ffffff', '#e8f4ff', '#c4dcf0', '#9ab8d4', '#4a5a6a', separe=False),
    'platine': ton('#c8ccd8', '#8a90a4', '#6a7084', '#4a5062', '#1e2028', separe=False),
    'bouche': ton('#a8645a', '#7a3a30', '#5e2a22', '#421c16', '#200a06', separe=False),
    'brasA': ton(*HOODIE, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
}

POSES = {'normale': dict(visage='normale'), 'ambiance': dict(visage='ambiance')}

# Les proportions (refonte du 17/12) : LE PLUS GRAND (tête plus haut que
# les autres, longues jambes, sur rollers), épaules larges, membres épais.
BRAS = {'B': [(33.0, 21.2), (35.4, 28.4), (35.0, 35.0)],
        'A': [(17.4, 21.4), (15.2, 28.6), (16.2, 35.4)]}
JAMBE = {'B': [(28.8, 37.4), (29.8, 46.0), (30.0, 53.4)],
         'A': [(21.4, 37.6), (20.6, 46.2), (20.4, 53.6)]}


def roller(D, x, y, m, mr):
    """La bottine de roller et ses quatre roues (y : le bas des roues)."""
    D.poly([(x - 3.0, y - 7.6), (x + 2.6, y - 7.6), (x + 3.0, y - 4.6), (x + 5.6, y - 3.8), (x + 6.0, y - 2.2),
            (x - 3.2, y - 2.2)], m)
    D.rect(x - 3.0, y - 7.6, x + 2.6, y - 6.6, m + ':hi')                               # le col rembourré
    D.trait([(x - 1.0, y - 6.4), (x + 1.8, y - 4.4)], .5, m + ':hi')                   # les lacets
    D.rect(x - 3.2, y - 2.6, x + 6.0, y - 1.8, 'platine')                              # la platine
    for k in range(4):
        D.poly(ellipse_pts(x - 2.0 + k * 2.5, y - 1.0, 1.05, 1.05), mr)
        D.rect(x - 2.2 + k * 2.5, y - 1.3, x - 1.8 + k * 2.5, y - .9, mr + ':hi')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.6, 4.0), 'brasB')
    D.rect(33.0, 32.8, 37.0, 34.2, 'brasB:deep')                                        # le poignet côtelé
    D.poly(ellipse_pts(35.0, 35.6, 2.2, 2.2), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.4, 4.6), 'jambeB')
    roller(D, 30.2, 60.0, 'rollerB', 'roueB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.8, 5.0), 'jambeA')
    D.poly([(18.0, 41.0), (22.6, 40.8), (22.8, 45.4), (18.2, 45.6)], 'poche')          # la poche du cargo
    D.rect(18.0, 41.0, 22.6, 41.8, 'poche:deep')                                        # son rabat
    D.trait([(19.6, 47.6), (20.0, 51.4)], .45, 'jambeA:shade')                         # les plis
    D.rect(17.6, 51.6, 23.2, 52.6, 'jambeA:deep')                                       # le bas resserré
    roller(D, 20.4, 60.0, 'rollerA', 'roueA')

    D.calque('Corps', 'Corps')
    # la capuche dans le dos, ample, son ouverture
    D.poly([(13.6, 17.4), (16.6, 13.0), (22.0, 12.8), (24.0, 17.4), (22.6, 21.6), (16.0, 23.0)], 'capuche')
    D.trait([(15.4, 16.6), (19.0, 13.8)], .6, 'capuche:hi')
    D.trait([(21.8, 14.4), (23.0, 18.4)], .6, 'capuche:deep')
    D.rect(24.0, 15.4, 28.4, 19.8, 'cou')
    D.poly([(17.0, 19.0), (33.6, 18.8), (35.8, 21.2), (35.0, 27.4), (33.8, 38.6), (18.2, 38.8), (16.4, 27.4),
            (15.0, 21.4)], 'hoodie')
    D.poly([(20.2, 30.0), (31.6, 29.8), (32.4, 35.8), (19.6, 36.0)], 'hoodie:shade')   # la poche kangourou
    D.trait([(20.4, 30.0), (31.4, 29.8)], .5, 'hoodie:deep')
    D.trait([(20.2, 30.4), (19.8, 35.6)], .5, 'hoodie:deep')
    D.trait([(24.6, 19.4), (24.8, 26.4)], .55, 'cordon')                                # les cordons
    D.trait([(27.6, 19.4), (27.4, 25.6)], .55, 'cordon')
    D.rect(24.4, 26.2, 25.2, 27.0, 'cordon:shade')
    D.rect(27.0, 25.4, 27.8, 26.2, 'cordon:shade')
    D.trait([(18.4, 22.6), (19.4, 28.4)], .45, 'hoodie:shade')                         # les plis
    D.trait([(33.0, 22.6), (32.4, 28.0)], .45, 'hoodie:hi')
    D.rect(18.2, 37.2, 33.8, 38.8, 'hoodie:deep')                                       # le bord-côte

    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.6, 9.8, 7.0, 7.4), 'visage')
    D.poly(ellipse_pts(28.0, 13.4, 5.4, 4.6), 'visage')                                # la mâchoire
    # les cheveux presque noirs, courts, la mèche relevée
    D.poly([(20.8, 13.6), (19.0, 10.4), (19.4, 6.2), (21.8, 3.2), (25.0, 1.6), (29.0, 1.6), (32.4, 3.0),
            (34.4, 5.6), (34.6, 7.8), (32.4, 6.4), (30.4, 7.4), (28.6, 6.0), (26.4, 7.6), (24.6, 6.4),
            (23.4, 9.2), (22.6, 13.6)], 'cheveux')
    D.trait([(21.4, 5.4), (25.4, 2.8)], .7, 'cheveux:hi')                               # le reflet
    D.trait([(27.0, 2.6), (30.8, 3.4)], .5, 'cheveux:hi')
    for (a, b) in (((24.0, 4.0), (23.0, 8.0)), ((28.6, 3.4), (28.4, 6.0)), ((31.6, 4.0), (32.6, 6.2))):
        D.trait([a, b], .45, 'cheveux:deep')                                             # les mèches
    D.poly(ellipse_pts(21.8, 11.4, 1.6, 2.2), 'visage:shade')                          # l'oreille
    D.rect(21.4, 11.0, 22.0, 12.2, 'visage:deep')
    cles = {'M': 'monture', 'W': 'blanc', 'i': 'iris', 'k': 'cheveux:base', 's': 'visage:shade', 'm': 'moust',
            'b': 'bouche', 'r': 'reflet'}
    D.motif(64, 34, 10, ["kkkk   kkkk", "    k"], cles)                                   # les sourcils
    # les lunettes rectangulaires, un reflet sur chaque verre
    if P['visage'] == 'ambiance':
        D.motif(64, 33, 12, ["MMMMMM MMMMM", "Mr   MMMr   M", "M kkkMM kkk M", "MMMMMM  MMMMM"], cles)
        D.motif(64, 37, 20, [" mmmm", "", " bbbb", "  bb"], cles)                       # il kiffe : bouche ouverte
    else:
        D.motif(64, 33, 12, ["MMMMMM MMMMM", "MrWWiMMMrWiM", "M WWiMM WWiM", "MMMMMM  MMMMM"], cles)
        D.motif(64, 37, 20, [" mmmm", "", "  bbb"], cles)                                # la PETITE moustache fine
    D.motif(64, 30, 13, ["MMM"], cles)
    D.motif(64, 44, 16, [" s", "ss"], cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.0, 4.4), 'brasA')
    D.trait([(16.8, 23.6), (15.6, 27.2)], .45, 'brasA:hi')
    D.rect(13.8, 33.2, 18.4, 34.6, 'brasA:deep')
    D.poly(ellipse_pts(16.2, 36.0, 2.3, 2.3), 'mainA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'massine:64x80:normale'
NOM_JS = 'MASSINE_HD'
SORTIE = 'massine-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'ambiance': 'ambiance'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 61

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 37.8)), 'Corps',           lambda x, y: True),
    ('tete',          'torse',        U((26.4, 18.0)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 37.8)))
# sa traînée : le vert fluo des roues
FANTOME = {'couleur': '#b4f03a', 'force': .7, 'opacite': .36}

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


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


# L'attente : le pas de danse hardstyle (kick, kick, genou, genou), les bras qui pompent.
def pas(kick_p=0, kick_l=0, genou_p=0, genou_l=0, haut=False):
    bl = bras('l', -40, -80) if haut else bras('l', 60, -40)
    bp = bras('p', 60, -40) if haut else bras('p', 120, 80)
    return P({'cuisse_p': -kick_p - genou_p, 'tibia_p': 10 * bool(kick_p) + genou_p * 1.3,
              'cuisse_l': -kick_l - genou_l, 'tibia_l': 10 * bool(kick_l) + genou_l * 1.3,
              'torse': -3 if haut else 2, 'tete': -4 if haut else 3},
             bl, bp, y=-1 if (kick_p or kick_l or genou_p or genou_l) else 1)


ATTENTE = [
    (0, pas()),
    (.125, pas(kick_p=46, haut=True)),
    (.25, pas()),
    (.375, pas(kick_l=46, haut=True)),
    (.5, pas()),
    (.625, pas(genou_p=60, haut=True)),
    (.75, pas()),
    (.875, pas(genou_l=60, haut=True)),
]


# Il glisse en rollers : poussée de côté, la jambe qui part derrière, sans rebond.
def patin(phi, tenir=False):
    s = math.sin(2 * math.pi * phi)
    pp, pl = max(0, s), max(0, -s)
    q = {'cuisse_p': 30 * pp - 4 * pl, 'tibia_p': 10 * pp, 'pied_p': 0,
         'cuisse_l': 30 * pl - 4 * pp, 'tibia_l': 10 * pl, 'torse': 10, 'tete': -6}
    bp = bras('p', 90 - 50 * s, 80 - 50 * s, 18)
    bl = bras('l', 40, -10, 18) if tenir else bras('l', 90 + 50 * s, 80 + 50 * s, 18)
    return P(q, bp, bl, rot=8, y=1)


# Le lancer : il pivote sur une roue et décoche.
LANCER = [
    (0, P({'torse': -10, 'tete': -4, 'cuisse_p': -14, 'tibia_p': 30, 'cuisse_l': 6},
          bras('l', 170, 130, -10), bras('p', 40, -20, -10), rot=-4, x=-1)),
    (.3, P({'torse': 14, 'tete': 6, 'cuisse_p': -4, 'cuisse_l': 40, 'tibia_l': 20},
           bras('l', -10, -20, 16), bras('p', 160, 150, 16), rot=8, x=4)),
    (.65, P({'torse': 12, 'tete': 6, 'cuisse_p': -4, 'cuisse_l': 36, 'tibia_l': 18},
            bras('l', -4, -10, 14), bras('p', 158, 150, 14), rot=7, x=4)),
    (1, P({}, *REPOS)),
]

# La charge : bras écartés, il prend son élan, les genoux pliés.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 6, 'tete': -6, 'cuisse_p': -30, 'tibia_p': 46, 'cuisse_l': -20, 'tibia_l': 40},
          bras('l', 170, 160, 6), bras('p', 40, 20, 6), y=4, sx=1.03, sy=.96)),
]

# Le dash : patineur de vitesse, tout bas, une main dans le dos.
DASH = [
    (0, P({'torse': 10, 'cuisse_p': -30, 'tibia_p': 46, 'cuisse_l': -20, 'tibia_l': 40},
          bras('l', 120, 90, 10), bras('p', 120, 90, 10), y=4, sx=1.04, sy=.95)),
    (.25, P({'torse': 30, 'tete': -24, 'cuisse_p': -50, 'tibia_p': 70, 'cuisse_l': 40, 'tibia_l': 10},
            bras('l', 180, 170, 40), bras('p', 100, 90, 40), rot=12, x=6, y=6)),
    (.6, P({'torse': 30, 'tete': -24, 'cuisse_p': -50, 'tibia_p': 70, 'cuisse_l': 44, 'tibia_l': 8},
           bras('l', 182, 172, 40), bras('p', 104, 92, 40), rot=12, x=8, y=6)),
    (1, P({'torse': 4}, *REPOS, rot=3, x=3)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE)
ANIMS['attente']['duree'] = 1.6
ANIMS['course'] = {'type': 'foulee', 'cles': [(i / 16, patin(i / 16)) for i in range(16)], 'images': 8}
ANIMS['course_tenir'] = {'type': 'foulee', 'cles': [(i / 16, patin(i / 16, True)) for i in range(16)], 'images': 8}
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'ambiance')]
ANIMS['dash']['tete'] = [(.2, 'ambiance'), (.9, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'toutes'),
          ('lancer', 'pas_dessous'), ('charge', 'toutes'), ('course', 'toutes'), ('course_tenir', 'toutes'),
          ('attente', 'pas_dessous'), ('attente_tenir', 'pas_dessous')]
