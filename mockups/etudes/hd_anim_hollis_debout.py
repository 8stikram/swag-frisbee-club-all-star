# -*- coding: utf-8 -*-
# LE SQUELETTE « DEBOUT » DE 2HOLLIS (gardé pour ses poses de design, hd_*_poses.py) ;
# son animation, sur SON dessin validé, est dans hd_anim_hollis.py.
#
# Pendant le design (29/09/2026), le squelette sert d'abord à le POSER : ses
# trois poses (hd_2hollis_poses.py) sont des angles sur ce squelette. Il est
# construit sur le corps de Leon « debout » (hd_2hollis.debout) : mêmes
# pivots que Leon. Quand son dessin sera validé, c'est lui qui remplacera
# dessin().
import math, json

CLE = 'hollis:64x80:debout'
NOM_JS = 'HOLLIS_HD'
SORTIE = 'hollis-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
# la tête peut se lever un peu (« le menton levé ») : seuil bas
REDRESSER = {'tete': 5}
CONTOURS = set('bLEuvt')


def dessin():
    import hd_2hollis
    d = hd_2hollis.debout()
    return {'rows': d['rows'], 'pal': d['pal'], 'calques': d['calques']}


def pied_loin(x, y): return x >= 35 or (y <= 74 and x >= 34)

# L'ordre suit son dessin : le haut du bras lointain derrière le buste ; le
# bras proche SOUS les cheveux (qui tombent devant l'épaule) ; l'avant-bras
# lointain DEVANT la tête (le micro à la bouche, la main dans les cheveux).
PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('bras_l_haut',   'torse',        (42.5, 32.0),  'Bras',   lambda x, y: x >= 38 and y <= 42),
    ('pied_l',        'tibia_l',      (37.0, 73.5),  'Pieds',  lambda x, y: pied_loin(x, y)),
    ('tibia_l',       'cuisse_l',     (36.5, 60.0),  'Jambes', lambda x, y: x >= 33 and y >= 60),
    ('cuisse_l',      'bassin',       (36.5, 49.0),  'Jambes', lambda x, y: x >= 33 and y <= 59),
    ('pied_p',        'tibia_p',      (27.0, 73.5),  'Pieds',  lambda x, y: not pied_loin(x, y)),
    ('tibia_p',       'cuisse_p',     (27.0, 60.0),  'Jambes', lambda x, y: x < 33 and x > 22 and y >= 60),
    ('cuisse_p',      'bassin',       (27.5, 49.0),  'Jambes', lambda x, y: x < 33 and (y <= 59 or x <= 22)),
    ('torse',         'bassin',       (32.0, 47.5),  'Torse',  lambda x, y: True),
    ('bras_p_haut',   'torse',        (19.0, 32.0),  'Bras',   lambda x, y: x < 38 and y <= 41),
    ('bras_p_avant',  'bras_p_haut',  (16.5, 41.5),  'Bras',   lambda x, y: x < 38 and y >= 42),
    ('tete',          'torse',        (31.5, 27.5),  'Tete',   lambda x, y: True),
    ('bras_l_avant',  'bras_l_haut',  (43.5, 42.5),  'Bras',   lambda x, y: x >= 38 and y >= 43),
]
RACINE = ('bassin', (32.0, 48.5))


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    return not (jambe(nom) and devant.startswith('bras'))


# Les bras en angles À L'ÉCRAN (0° = devant, 90° = en bas). Au repos (bras
# le long du corps) : proche 99° puis 84°, lointain 84° puis 90°.
REPOS_BRAS = {'p': (99, 84), 'l': (84, 90)}


def bras(cote, haut, avant, corps=0):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    return {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}


# Les mains au repos (centre de la main, en pixels du dessin) : le micro s'y
# accroche.
MAIN = {'p': (18.5, 51.5), 'l': (43.0, 51.0)}

ANIMS = {}


def disque_dans(nom):
    return 'bras_p_avant', MAIN['p'], 3
