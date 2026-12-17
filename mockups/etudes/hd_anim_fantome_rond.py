# -*- coding: utf-8 -*-
# LE FANTÔME ROND HD (17/12/2026) — chapitre 8, « Forgotten World », le
# quartier jeu vidéo rétro. Ennemi. Création originale du jeu : un petit
# drap-fantôme de vieux labyrinthe, à lui (violet, bouche cousue, mèche en
# boucle). Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py, qui sort js/render/hd/donnees/fantome_rond.js).
# Le dessin — PETIT, il flotte en bas du gabarit :
#   - un DÔME violet, une petite mèche en boucle sur le crâne ;
#   - le BAS ONDULÉ en festons ;
#   - deux GRANDS YEUX ovales qui regardent dans le sens de la marche ;
#   - la bouche en zigzag COUSUE ; deux moignons de bras.
# Deux visages : « normale » et « crie » (la bouche qui se découd, ouverte).
# Ses gestes :
#   - à l'attente il FLOTTE de haut en bas, le bas qui ONDULE ;
#   - la course : il glisse penché, le bas qui traîne derrière ;
#   - le lancer : il se gonfle puis se détend vers l'avant ;
#   - la charge : il se ratatine, les yeux plissés ; le dash : il fuse.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

VIOLET = ('#f0c8ff', '#b05ae8', '#8a3cc8', '#5e2496', '#200a3a')
VIOLET_LOIN = ('#d8b0f0', '#9448cc', '#7432ae', '#4e1e80', '#1a0830')

MAT = {
    'brasB': ton(*VIOLET_LOIN, seuils=(.3, .62, .88), groupe='brasB'),
    'bas': ton(*VIOLET, seuils=(.26, .56, .84), groupe='bas'),
    'corps': ton(*VIOLET, seuils=(.24, .56, .84), groupe='corps'),
    'blanc': ton('#ffffff', '#ffffff', '#eae4f4', '#b8acd0', '#3a3050', separe=False),
    'iris': ton('#6aa8ff', '#2a4ad0', '#1a2a96', '#101a60', '#040820', separe=False),
    'fil': ton('#ffe8a0', '#f0c040', '#c08a20', '#805610', '#301e04', separe=False),
    'bouche': ton('#6a2a6a', '#2a0a2a', '#1a061a', '#100410', '#000000', separe=False),
    'brasA': ton(*VIOLET, seuils=(.28, .6, .86), groupe='brasA'),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}
CX = 25.0


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    D.poly(ellipse_pts(34.4, 47.0, 2.4, 1.8), 'brasB')

    # ---- le bas en festons
    D.calque('Bas', 'Bas')
    D.rect(CX - 9.0, 47.0, CX + 9.0, 52.6, 'bas')
    for k in range(4):                                                               # les festons, en pointes rondes
        x = CX - 9.0 + 4.5 * k + 2.25
        D.poly([(x - 2.25, 52.4), (x + 2.25, 52.4), (x + 1.2, 55.4), (x, 56.8), (x - 1.2, 55.4)], 'bas')
    D.trait([(CX - 8.4, 48.0), (CX - 8.0, 55.0)], .7, 'bas:hi')
    for k in range(3):                                                               # les creux entre festons
        x = CX - 9.0 + 4.5 * (k + 1)
        D.trait([(x, 50.0), (x, 54.0)], .45, 'bas:shade')
    D.trait([(CX + 6.4, 48.0), (CX + 7.0, 55.4)], .8, 'bas:shade')

    # ---- le dôme
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(CX, 40.0, 9.0, 9.6), 'corps')
    D.rect(CX - 9.0, 40.0, CX + 9.0, 48.0, 'corps')
    D.poly(ellipse_pts(CX - 4.0, 35.0, 3.0, 2.4), 'corps:hi')                          # le reflet du dôme
    D.trait([(CX - 8.2, 38.0), (CX - 8.4, 47.0)], .6, 'corps:hi')
    D.trait([(CX + 7.6, 37.0), (CX + 8.2, 47.6)], .8, 'corps:shade')
    # la mèche en boucle sur le crâne
    D.trait([(CX - .4, 31.0), (CX - .2, 28.6), (CX + 1.6, 27.8), (CX + 2.4, 29.4), (CX + 1.2, 30.4)], .9, 'corps')
    D.trait([(CX - .2, 29.0), (CX + 1.0, 28.4)], .4, 'corps:hi')

    # ---- la tête : les grands yeux tournés vers l'avant, la bouche cousue
    D.calque('Tête', 'Tête')
    for ex in (CX - .4, CX + 5.0):
        D.poly(ellipse_pts(ex, 39.0, 2.4, 3.2), 'blanc')
        D.poly(ellipse_pts(ex + 1.2, 39.6, 1.3, 1.8), 'iris')                          # le regard vers l'avant
        D.rect(ex + .6, 38.0, ex + 1.2, 38.6, 'blanc:hi')
    cles = {'b': 'bouche', 'f': 'fil', 'B': 'bouche:hi'}
    if P['visage'] == 'crie':
        D.motif(64, 33, 58, [" bbbbbb", "bbBBBBbb", "bbbbbbbb", " bbbbbb"], cles)
        D.motif(64, 33, 57, ["f      f"], cles)
    else:
        D.motif(64, 33, 58, ["b  b  b  b", " bb bb bb"], cles)
        D.motif(64, 34, 57, ["f  f  f", "", "f  f  f"], cles)                        # les points de couture

    D.calque('Bras proche', 'Bras proche')
    D.poly(ellipse_pts(16.0, 46.6, 2.6, 2.0), 'brasA')
    D.poly(ellipse_pts(15.4, 46.0, 1.0, .7), 'brasA:hi')
    return D


PARTIES = ['Bras lointain', 'Bas', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'fantome_rond:64x80:normale'
NOM_JS = 'FANTOME_ROND_HD'
SORTIE = 'fantome_rond-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {}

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
TOUT = lambda x, y: True
EP_P, MA_P = U((18.0, 45.0)), U((15.0, 47.6))
EP_L, MA_L = U((32.4, 45.0)), U((35.4, 47.6))
PIECES = [
    ('bras_l_haut',   'torse',   EP_L,            'Bras lointain', TOUT),
    ('bas',           'torse',   U((CX, 48.0)),   'Bas',           TOUT),
    ('torse',         'bassin',  U((CX, 52.0)),   'Corps',         TOUT),
    ('tete',          'torse',   U((CX, 42.0)),   'Tete',          TOUT),
    ('bras_p_haut',   'torse',   EP_P,            'Bras proche',   TOUT),
]
RACINE = ('bassin', U((CX, 52.0)))
# sa traînée : son violet
FANTOME = {'couleur': '#b05ae8', 'force': .7, 'opacite': .4}

REPOS_BRAS = {'p': (C.angle(EP_P, MA_P),) * 2, 'l': (C.angle(EP_L, MA_L),) * 2}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'][0], REPOS_BRAS['l'][0]


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'), ('Bas', 'bas')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'bas') and devant.startswith('bras_p'): return False
    return True


P = C.pose


def moignons(a, corps=0):
    return bras('p', RP - a, corps=corps), bras('l', RL + a, corps=corps)


# L'attente : il flotte de haut en bas, le bas qui ONDULE (il se balance
# d'un côté à l'autre, décalé d'un quart de tour sur le dôme).
ATTENTE = []
for _i in range(8):
    _t = _i / 8
    _s, _c = math.sin(2 * math.pi * _t), math.cos(2 * math.pi * _t)
    ATTENTE.append((_t, P({'bas': 7 * _c, 'tete': 0}, *moignons(10 * _s), y=-2 - 2 * _s,
                          decal={'bas': (1.2 * _c, 0)})))


# La course : il glisse penché, le bas qui traîne derrière et frétille.
def glisse(phi, tenir=False):
    s = math.sin(4 * math.pi * phi)
    q = P({'bas': 18 + 6 * s}, *moignons(30), rot=10, y=-3 - 1.5 * math.sin(2 * math.pi * phi),
          decal={'bas': (-1, 0)})
    if tenir: q['angles'].update(bras('l', RL - 60))
    return q


LANCER = [
    (0, P({'bas': -6}, *moignons(50), rot=-6, x=-2, y=-2, sx=1.1, sy=1.06)),
    (.3, P({'bas': 16}, bras('p', -10), bras('l', 0), rot=12, x=4, y=-3, sx=.92, sy=1.04)),
    (.65, P({'bas': 10}, bras('p', 0), bras('l', 10), rot=8, x=4, y=-2)),
    (1, P({}, *moignons(0), y=-2)),
]

CHARGE = [
    (0, P({}, *moignons(0), y=-2)),
    (1, P({'bas': -10}, *moignons(-40), y=1, sx=1.12, sy=.84)),
]

DASH = [
    (0, P({'bas': 6}, *moignons(10), y=-1, sx=1.1, sy=.9)),
    (.25, P({'bas': 34}, *moignons(60), rot=18, x=6, y=-4, sx=1.12, sy=.9, decal={'bas': (-2, 0)})),
    (.6, P({'bas': 28}, *moignons(50), rot=14, x=7, y=-3, decal={'bas': (-2, 0)})),
    (1, P({'bas': 8}, *moignons(10), rot=4, x=3, y=-2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', RL - 60), jambes=.6, dash=DASH, attente=ATTENTE, course_rot=0,
                          lancer=LANCER, charge=CHARGE)
for _n, _tenir in (('course', False), ('course_tenir', True)):
    ANIMS[_n] = {'type': 'foulee', 'cles': [(i / 16, glisse(i / 16, _tenir)) for i in range(16)], 'images': 8}
ANIMS['attente']['duree'] = 1.6
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'crie')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    return 'bras_l_haut', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
