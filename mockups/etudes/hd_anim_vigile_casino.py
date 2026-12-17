# -*- coding: utf-8 -*-
# VIGILE DU CASINO HD (17/12/2026) — chapitre 7, « le casino du gratte-ciel ».
# Ennemi. Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py, qui sort js/render/hd/donnees/vigile_casino.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - la coupe en brosse, la mâchoire carrée, les LUNETTES NOIRES, la
#     bouche en ligne droite ; l'OREILLETTE et son fil en tire-bouchon ;
#   - le costume noir, la chemise blanche, la cravate noire, l'INSIGNE
#     doré du casino sur la poitrine ;
#   - la MATRAQUE dans la main proche ; les chaussures cirées.
# Deux visages : « normale » et « crie » (la bouche ouverte : « HÉ, VOUS ! »).
# Ses gestes :
#   - à l'attente il porte deux doigts à son OREILLETTE (il écoute la
#     centrale), la matraque qui tapote dans sa main ;
#   - le lancer : un revers sec, le bras tendu ;
#   - la charge : la matraque levée au-dessus de l'épaule ;
#   - le dash : il fonce, épaule en avant, comme un videur.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

PEAU = ('#ffe0c4', '#e8b48c', '#c88c68', '#9a6248', '#46220f')
CHEVEUX = ('#6a5e58', '#2e2622', '#221c18', '#161210', '#080604')
NOIR = ('#6e7486', '#2c2f3a', '#21232c', '#17181f', '#07080c')
NOIR_LOIN = ('#62687a', '#262832', '#1c1e26', '#14151a', '#060608')
BLANC = ('#ffffff', '#eef0f6', '#c8ccda', '#9296a8', '#3a3e50')
OR = ('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02')
ROUGE = ('#ff8a8a', '#d02a3a', '#a01a2a', '#6e101c', '#2a0408')

MAT = {
    'brasB': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'jambeB': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*NOIR_LOIN, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*NOIR, seuils=(.3, .62, .88), groupe='piedA'),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'chemise': ton(*BLANC, seuils=(.26, .6, .88), groupe='chemise'),
    'veste': ton(*NOIR, seuils=(.24, .58, .86), groupe='veste'),
    'cravate': ton(*NOIR, separe=False),
    'insigne': ton(*OR, separe=False),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'cheveux': ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'lunettes': ton('#8a90a8', '#14141c', '#14141c', '#14141c', '#06060a', separe=False),
    'fil': ton(BLANC[2], BLANC[3], BLANC[3], BLANC[4], BLANC[4], separe=False),
    'bouche': ton(ROUGE[3], ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
    'matraque': ton('#b4bccc', '#5a6070', '#444a58', '#30343e', '#0c0d12', seuils=(.3, .6, .86),
                    groupe='matraque'),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

# un costaud : épaules larges, cou épais
BRAS = {'B': [(33.4, 24.8), (36.0, 31.8), (35.6, 38.4)],
        'A': [(16.8, 25.0), (14.4, 32.0), (15.4, 38.8)]}
JAMBE = {'B': [(28.8, 40.6), (30.0, 48.8), (30.6, 56.2)],
         'A': [(21.4, 40.8), (20.4, 49.0), (19.6, 56.4)]}


def chaussure(D, x, y, m):
    D.poly([(x - 3.0, y - 2.4), (x + 1.8, y - 2.6), (x + 4.4, y - 1.4), (x + 6.0, y - .2), (x + 6.0, y + 1.6),
            (x - 3.2, y + 1.6)], m)
    D.rect(x - 3.2, y + 1.0, x + 6.0, y + 1.6, m + ':deep')
    D.rect(x + 2.8, y - 1.6, x + 5.0, y - 1.0, m + ':hi')                              # le cirage qui brille


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.2, 4.6), 'brasB')
    D.rect(33.6, 36.2, 37.6, 37.4, 'chemise')                                           # le poignet de chemise
    D.poly(ellipse_pts(35.6, 39.2, 2.3, 2.3), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.6, 4.8), 'jambeB')
    chaussure(D, 30.6, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.0, 5.2), 'jambeA')
    D.trait([(20.6, 43.0), (20.0, 54.6)], .4, 'jambeA:hi')                              # le pli du pantalon
    chaussure(D, 19.6, 58.0, 'piedA')

    # ---- le corps : costume noir, chemise blanche, cravate, insigne
    D.calque('Corps', 'Corps')
    D.rect(23.2, 18.8, 29.4, 23.4, 'cou')
    D.poly([(16.4, 22.6), (34.2, 22.4), (36.4, 25.0), (35.2, 31.4), (34.2, 42.0), (17.4, 42.2), (16.2, 31.4),
            (14.6, 25.2)], 'veste')
    D.poly([(22.6, 22.4), (26.2, 32.0), (29.8, 22.4)], 'chemise')                     # le plastron
    D.poly([(25.4, 23.2), (27.0, 23.2), (27.6, 30.0), (26.2, 32.0), (24.8, 30.0)], 'cravate')
    D.poly([(22.4, 22.0), (25.8, 24.4), (24.2, 25.2), (21.6, 23.2)], 'chemise:hi')     # le col
    D.poly([(30.0, 22.0), (26.6, 24.4), (28.2, 25.2), (30.8, 23.2)], 'chemise')
    # les revers de la veste
    D.poly([(21.4, 22.6), (25.4, 32.6), (23.6, 33.0), (19.8, 26.6)], 'veste:hi')
    D.poly([(31.0, 22.6), (27.0, 32.6), (28.6, 33.0), (32.4, 26.6)], 'veste:shade')
    D.trait([(26.2, 32.4), (26.2, 41.8)], .4, 'veste:deep')
    for y in (34.6, 38.0):
        D.rect(26.6, y, 27.4, y + .8, 'veste:hi')
    D.trait([(18.6, 36.8), (23.0, 36.6)], .45, 'veste:deep')                           # la poche
    # l'insigne du casino : un écusson doré à l'étoile
    D.poly([(30.0, 27.2), (33.4, 27.0), (33.4, 29.8), (31.7, 31.2), (30.0, 29.8)], 'insigne')
    D.rect(31.2, 28.0, 32.2, 29.2, 'insigne:deep')
    D.rect(30.4, 27.4, 31.0, 28.0, 'insigne:hi')
    # le fil de l'oreillette qui descend dans le col
    D.trait([(22.2, 19.2), (21.6, 21.0), (22.2, 22.6)], .35, 'fil')

    # ---- la tête : brosse, lunettes noires, oreillette
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.6, 13.0, 7.4, 7.8), 'visage')
    D.poly(ellipse_pts(28.0, 17.6, 6.0, 4.6), 'visage')                               # la mâchoire carrée
    D.poly([(19.2, 11.4), (19.8, 6.4), (23.2, 4.2), (29.0, 3.8), (33.6, 5.8), (34.4, 9.0), (30.8, 7.6),
            (24.4, 8.0), (21.6, 9.4), (21.6, 13.0)], 'cheveux')                       # la brosse
    for x in (22.0, 24.6, 27.2, 29.8, 32.2):
        D.rect(x, 4.6, x + .6, 5.4, 'cheveux:hi')
    D.poly(ellipse_pts(21.6, 15.0, 1.6, 2.2), 'visage:shade')                          # l'oreille
    D.poly(ellipse_pts(21.8, 15.2, .9, 1.0), 'fil')                                   # l'oreillette
    D.trait([(21.4, 16.4), (22.4, 17.4), (21.4, 18.2), (22.4, 19.0)], .35, 'fil')
    cles = {'L': 'lunettes', 'l': 'lunettes:hi', 's': 'visage:shade', 'b': 'bouche', 'd': 'blanc',
            'h': 'visage:hi', 'k': 'cheveux:deep'}
    # les lunettes noires, le reflet en biais (pixels du 64x80)
    D.motif(64, 31, 17, ["kkkk  kkkkk"], cles)
    D.motif(64, 30, 18, ["LLLLLLLLLLLLL",
                         " LlLLL LlLLL",
                         "  LLL   LLL"], cles)
    D.motif(64, 44, 22, [" s", "ss"], cles)
    if P['visage'] == 'crie':
        D.motif(64, 37, 25, [" bbbb", "bddddb", " bbbb"], cles)
    else:
        D.motif(64, 37, 26, ["bbbbb"], cles)
    D.motif(64, 36, 28, ["  sss"], cles)                                               # le menton

    # ---- le bras proche, la matraque
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.6, 5.0), 'brasA')
    D.trait([(16.6, 27.0), (15.4, 30.6)], .45, 'brasA:hi')
    D.rect(13.0, 36.4, 17.8, 37.6, 'chemise')
    D.poly(ellipse_pts(15.4, 39.4, 2.3, 2.3), 'mainA')
    D.calque('Matraque', 'Matraque')
    D.trait([(15.0, 36.6), (17.6, 49.6)], 2.3, 'matraque')
    D.trait([(14.6, 37.8), (16.8, 48.6)], .45, 'matraque:hi')
    D.rect(16.4, 48.4, 18.6, 50.0, 'matraque:shade')                                    # le bout
    D.rect(13.6, 41.2, 17.4, 42.2, 'matraque:shade')                                    # la poignée latérale
    D.poly(ellipse_pts(15.4, 39.4, 2.3, 2.3), 'mainA')                                  # les doigts serrés dessus
    D.trait([(14.0, 39.6), (16.8, 39.2)], .35, 'mainA:shade')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche', 'Matraque']
DEVANT = ('Bras proche', 'Matraque')


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'vigile_casino:64x80:normale'
NOM_JS = 'VIGILE_CASINO_HD'
SORTIE = 'vigile_casino-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'crie': 'crie'})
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
GENOU = 65

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 40.6)), 'Corps',           lambda x, y: True),
    ('tete',          'torse',        U((26.2, 21.6)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('matraque',      'bras_p_avant', MA_P,          'Matraque',        lambda x, y: True),
]
RACINE = ('bassin', U((25.0, 40.6)))
# sa traînée : l'or de l'insigne
FANTOME = {'couleur': '#ffd23a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                      lambda n: n.startswith('bras_p') or n == 'matraque')


def cache_permis(nom, devant):
    if nom == 'torse' and (devant.startswith('bras_p') or devant == 'matraque'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'matraque', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


def vivant(nom, t):
    """La matraque qui tapote, qui suit le bras."""
    if nom.startswith('attente'): return {'matraque': 14 - 14 * math.cos(4 * math.pi * t)}
    if nom.startswith('course'): return {'matraque': -20 + 10 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon'): return {'matraque': -50}
    return {'matraque': 0}


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
CAMPE = {'cuisse_p': -5, 'tibia_p': 2, 'cuisse_l': 5, 'tibia_l': -1}
TIENT = bras('p', 70, -10)                        # la matraque tenue devant, en travers
PAUME = bras('l', 100, -40)                       # la paume ouverte qui la reçoit


def _c(**k):
    d = dict(CAMPE); d.update(k); return d


# L'attente : il tapote la matraque dans sa paume, deux coups, le menton qui
# suit (« circulez »).
ATTENTE = [
    (0, P(_c(), PAUME, TIENT)),
    (.25, P(_c(tete=4), PAUME, TIENT, decal={'torse': (0, 1)})),
    (.5, P(_c(), PAUME, TIENT)),
    (.75, P(_c(tete=4), PAUME, TIENT, decal={'torse': (0, 1)})),
]

# Le lancer : un revers sec, bras tendu.
LANCER = [
    (0, P({'torse': -6, 'tete': -2, 'cuisse_p': -8, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', 150, 170, -6), bras('p', 60, 20, -6), rot=-3, x=-1)),
    (.3, P({'torse': 10, 'tete': 4, 'cuisse_p': -24, 'tibia_p': 14, 'cuisse_l': 18, 'tibia_l': 8},
           bras('l', -4, -8, 12), bras('p', 130, 110, 12), rot=5, x=3)),
    (.65, P({'torse': 8, 'tete': 4, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 16, 'tibia_l': 8},
            bras('l', 4, 0, 10), bras('p', 126, 110, 10), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : la matraque levée au-dessus de l'épaule.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -4, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', 120, 60, -6), bras('p', -130, -160, -6), rot=-2, y=1)),
]

# Le dash : il fonce épaule en avant, comme un videur.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 6), bras('p', 110, 80, 6), y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 16, 'tete': -6, 'cuisse_p': -40, 'tibia_p': 46, 'cuisse_l': 32, 'tibia_l': 28},
            bras('l', 70, 120, 20), bras('p', 140, 100, 20), rot=16, x=4, y=-2)),
    (.6, P({'torse': 14, 'tete': -6, 'cuisse_p': -34, 'tibia_p': 40, 'cuisse_l': 28, 'tibia_l': 24},
           bras('l', 72, 120, 18), bras('p', 138, 100, 18), rot=14, x=5, y=-1)),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3)
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'crie')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
