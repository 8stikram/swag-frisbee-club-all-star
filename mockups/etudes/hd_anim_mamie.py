# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE MAMIE TRAYETTE HD — lue par le moteur hd_anim.py.
# Pendant le design (29/09/2026), son squelette sert à la POSER : voûtée, et
# ses trois poses proposées (hd_mamie_poses.py). Le corps est celui de Leon
# « debout » raccourci de 6 lignes (hd_mamie.nouvelle_ligne) : les pivots de
# Leon, descendus d'autant.
import math, json

CLE = 'mamie:64x80:debout'
NOM_JS = 'MAMIE_HD'
SORTIE = 'mamie-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
REDRESSER = {'tete': 12}          # le visage reste droit ; le dos, lui, se voûte
CONTOURS = set('bauvtsIkVn9')


def dessin():
    import hd_mamie
    d = hd_mamie.debout()
    return {'rows': d['rows'], 'pal': d['pal'], 'calques': d['calques']}


def pied_loin(x, y): return x >= 35 or (y <= 74 and x >= 34)

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    # le tommy gun en bandoulière, dans le dos (derrière tout)
    ('arme',          'torse',        (19.0, 43.0),  'Arme',   lambda x, y: True),
    ('bras_l_haut',   'torse',        (42.5, 38.0),  'Bras',   lambda x, y: x >= 38 and y <= 48),
    ('pied_l',        'tibia_l',      (37.0, 73.5),  'Pieds',  lambda x, y: pied_loin(x, y)),
    ('tibia_l',       'cuisse_l',     (36.5, 63.0),  'Jambes', lambda x, y: x >= 33 and y >= 63),
    ('cuisse_l',      'bassin',       (36.5, 55.0),  'Jambes', lambda x, y: x >= 33 and y <= 62),
    ('pied_p',        'tibia_p',      (27.0, 73.5),  'Pieds',  lambda x, y: not pied_loin(x, y)),
    ('tibia_p',       'cuisse_p',     (27.0, 63.0),  'Jambes', lambda x, y: x < 33 and y >= 63),
    ('cuisse_p',      'bassin',       (27.5, 55.0),  'Jambes', lambda x, y: x < 33 and y <= 62),
    ('torse',         'bassin',       (32.0, 53.5),  'Torse',  lambda x, y: True),
    ('tete',          'torse',        (31.5, 33.5),  'Tete',   lambda x, y: True),
    ('bras_l_avant',  'bras_l_haut',  (43.5, 48.5),  'Bras',   lambda x, y: x >= 38 and y >= 49),
    ('bras_p_haut',   'torse',        (19.0, 38.0),  'Bras',   lambda x, y: x < 38 and y <= 47),
    ('bras_p_avant',  'bras_p_haut',  (16.5, 47.5),  'Bras',   lambda x, y: x < 38 and y >= 48),
]
RACINE = ('bassin', (32.0, 54.5))


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom == 'torse' and devant.endswith('_avant'): return False
    if nom == 'arme': return False                      # l'arme ne s'étend sous rien
    return not (jambe(nom) and devant.startswith('bras'))


# Repères des bras au repos (angles À L'ÉCRAN) : proche 99° puis 84°,
# lointain 84° puis 90°.
REPOS_BRAS = {'p': (99, 84), 'l': (84, 90)}


def bras(cote, haut, avant, corps=0):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    return {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}


# La voûte : le dos penché en avant, la tête qui reste droite, les genoux un
# peu fléchis.
VOUTE = {'torse': 12, 'tete': -12, 'cuisse_p': -3, 'tibia_p': 6, 'pied_p': -3, 'cuisse_l': -3, 'tibia_l': 6, 'pied_l': -3}

ANIMS = {'attente': {'type': 'boucle', 'duree': 2.0, 'cles': [(0, {'angles': dict(VOUTE)})], 'images': 1}}
POING = (43.0, 57.0)


def disque_dans(nom):
    return 'bras_l_avant', POING, 5
