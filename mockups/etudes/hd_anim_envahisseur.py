# -*- coding: utf-8 -*-
# L'ENVAHISSEUR HD (17/12/2026) — chapitre 8, « Forgotten World », le
# quartier jeu vidéo rétro 8-bit. Ennemi. Création originale du jeu : un
# extraterrestre de vieille borne, à GROS PIXELS visibles (chaque pixel du
# dessin en vaut 2 x 2 dans le 64x80). Dessin ET fiche d'animation dans ce
# même fichier (lu par hd_anim.py, qui sort js/render/hd/donnees/envahisseur.js).
# Le dessin — PETIT, posé en bas du gabarit :
#   - un dôme vert fluo, UN SEUL gros œil tourné vers l'avant ;
#   - deux antennes en tire-bouchon, une bouche en dents de scie ;
#   - deux pinces sur les côtés, quatre pattes de crabe.
# Deux visages : « normale » et « crie » (la bouche grande ouverte).
# Ses gestes :
#   - à l'attente il ALTERNE deux poses de pattes, sec, comme les vieux
#     sprites à 2 images ; les pinces claquent en même temps ;
#   - la course : il marche EN CRABE, à petits pas saccadés ;
#   - le lancer : les deux pinces jetées en avant ;
#   - la charge : il se tasse, pinces levées ; le dash : un saut de côté.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

VERT = ('#eaffb4', '#7cff3a', '#3fd420', '#1e8a14', '#06300a')
VERT_LOIN = ('#c8f09a', '#5ee02a', '#2eb018', '#16700e', '#042406')

MAT = {
    'pinceB': ton(*VERT_LOIN, separe=False),
    'patteB': ton(*VERT_LOIN, separe=False),
    'patteA': ton(*VERT, separe=False),
    'corps': ton(*VERT, separe=False),
    'tete': ton(*VERT, separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e0ffe0', '#a0c0a0', '#203020', separe=False),
    'pupille': ton('#40205a', '#14061e', '#14061e', '#14061e', '#000000', separe=False),
    'pinceA': ton(*VERT, separe=False),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

X0, Y0 = 21, 56          # le coin haut-gauche du dessin, en pixels du 64x80 (11 x 12 gros pixels)


def gros(D, lignes, cles, dx=0, dy=0):
    """Pose une grille de GROS pixels (2 x 2) : une lettre = un gros pixel,
    l'espace = rien. dx, dy : en gros pixels."""
    rows = []
    for l in lignes:
        r = ''.join(c * 2 for c in l)
        rows += [r, r]
    D.motif(64, X0 + 2 * dx, Y0 + 2 * dy, rows, cles)


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)
    #            colonnes : 0123456789A

    D.calque('Pince lointaine', 'Pince lointaine')
    gros(D, ["         HG",
             "          G",
             "          g"], {'H': 'pinceB:hi', 'G': 'pinceB', 'g': 'pinceB:shade'}, 0, 4)

    D.calque('Pattes lointaines', 'Pattes lointaines')
    gros(D, ["      g  g",
             "      d   d"], {'g': 'patteB:shade', 'd': 'patteB:deep'}, 0, 9)

    D.calque('Pattes proches', 'Pattes proches')
    gros(D, [" g  g",
             "d   d"], {'g': 'patteA:shade', 'd': 'patteA:deep'}, 0, 9)

    # ---- le dôme : du clair en haut, de l'ombre en bas
    D.calque('Corps', 'Corps')
    gros(D, ["  HHHHHHH",
             " HHGGGGGGG",
             " GGGGGGGGG",
             " GGGGGGGGG",
             " gGGGGGGGg",
             " ggggggggg",
             "  dddddd"], {'H': 'corps:hi', 'G': 'corps', 'g': 'corps:shade', 'd': 'corps:deep'}, 0, 2)

    # ---- la tête : les antennes, l'œil unique, la bouche
    D.calque('Tête', 'Tête')
    cles = {'H': 'tete:hi', 'G': 'tete', 'W': 'blanc', 'p': 'pupille', 'd': 'tete:deep', 's': 'tete:shade'}
    gros(D, ["  H    H",
             "   H  H",
             "", "",
             "      WWW",
             "      WWp",
             "      WWW"], cles, 0, 0)
    if P['visage'] == 'crie':
        gros(D, ["   dddd", "   dWWd", "    dd"], cles, 1, 6)
    else:
        gros(D, ["   dGdGd"], cles, 1, 7)

    D.calque('Pince proche', 'Pince proche')
    gros(D, ["GH",
             "G",
             "g"], {'H': 'pinceA:hi', 'G': 'pinceA', 'g': 'pinceA:shade'}, 0, 4)
    return D


PARTIES = ['Pince lointaine', 'Pattes lointaines', 'Pattes proches', 'Corps', 'Tête', 'Pince proche']
DEVANT = ('Pince proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'envahisseur:64x80:normale'
NOM_JS = 'ENVAHISSEUR_HD'
SORTIE = 'envahisseur-hd-anim.donnees.js'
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

TOUT = lambda x, y: True
EP_P, MA_P = (24.0, 66.0), (22.0, 70.0)
EP_L, MA_L = (40.0, 66.0), (42.0, 70.0)
PIECES = [
    ('bras_l_haut',   'torse',   EP_L,          'Pince lointaine',   TOUT),
    ('cuisse_l',      'bassin',  (36.0, 74.0),  'Pattes lointaines', TOUT),
    ('cuisse_p',      'bassin',  (28.0, 74.0),  'Pattes proches',    TOUT),
    ('torse',         'bassin',  (32.0, 74.0),  'Corps',             TOUT),
    ('tete',          'torse',   (32.0, 68.0),  'Tete',              TOUT),
    ('bras_p_haut',   'torse',   EP_P,          'Pince proche',      TOUT),
]
RACINE = ('bassin', (32.0, 74.0))
# sa traînée : le vert de l'écran
FANTOME = {'couleur': '#7cff3a', 'force': .7, 'opacite': .4}

REPOS_BRAS = {'p': (C.angle(EP_P, MA_P),) * 2, 'l': (C.angle(EP_L, MA_L),) * 2}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'][0], REPOS_BRAS['l'][0]


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    return not (nom.startswith('cuisse') and devant.startswith('bras'))


P = C.pose


def pinces(ouv, corps=0):
    return bras('p', RP - ouv, corps=corps), bras('l', RL + ouv, corps=corps)


# Les deux images des vieux sprites : pattes écartées / pattes rentrées.
IMG_A = P({}, *pinces(0), decal={'cuisse_p': (-2, 0), 'cuisse_l': (2, 0)})
IMG_B = P({}, *pinces(-40), decal={'cuisse_p': (2, 0), 'cuisse_l': (-2, 0), 'torse': (0, 2)})
ATTENTE = [(0, IMG_A), (.49, IMG_A), (.5, IMG_B), (.99, IMG_B)]


# La course : il marche en crabe, à petits pas saccadés (2 images par pas).
def crabe(phi, tenir=False):
    a = int(phi * 4) % 2 == 0
    q = P({}, *pinces(0 if a else -30), decal={'cuisse_p': (-2 if a else 2, 0), 'cuisse_l': (2 if a else -2, 0),
                                                'torse': (0, 0 if a else 2)})
    if tenir: q['angles'].update(bras('l', RL - 60))
    return q


# Le lancer : les deux pinces jetées en avant.
LANCER = [
    (0, P({}, *pinces(-60), y=2, sx=1.08, sy=.9)),
    (.3, P({}, bras('p', -10), bras('l', 0), x=4, y=-4, sx=.94, sy=1.08)),
    (.65, P({}, bras('p', 0), bras('l', 10), x=4, y=-2)),
    (1, P({}, *pinces(0))),
]

# La charge : il se tasse, pinces levées.
CHARGE = [
    (0, P({}, *pinces(0))),
    (1, P({}, *pinces(-80), y=4, sx=1.14, sy=.84)),
]

# Le dash : un saut de côté.
DASH = [
    (0, P({}, *pinces(-20), y=4, sx=1.12, sy=.86)),
    (.25, P({}, *pinces(40), x=6, y=-10, sx=.92, sy=1.1, decal={'cuisse_p': (-2, 0), 'cuisse_l': (2, 0)})),
    (.6, P({}, *pinces(30), x=8, y=-4)),
    (1, P({}, *pinces(0), x=4)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', RL - 60), jambes=.6, dash=DASH, attente=ATTENTE, course_rot=0,
                          lancer=LANCER, charge=CHARGE)
for _n, _tenir in (('course', False), ('course_tenir', True)):
    ANIMS[_n] = {'type': 'foulee', 'cles': [(i / 16, crabe(i / 16, _tenir)) for i in range(16)], 'images': 8}
ANIMS['attente']['duree'] = 1.0
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'crie')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    return 'bras_l_haut', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous'), ('course', 'pas_dessous'),
          ('course_tenir', 'pas_dessous')]
