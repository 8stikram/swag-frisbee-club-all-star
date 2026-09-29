# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE LEON HD — lue par le moteur hd_anim.py.
#
# Pendant le design (29/09/2026), le squelette sert d'abord à POSER Leon :
# ses poses statiques (hd_leon_poses.py) sont des angles sur ce squelette,
# puis nettoyées au pixel. Il repart de la version « debout » (sa tête et son
# torse retouchés, jambes droites, rangers, bras le long du corps), dont les
# membres sont droits : c'est la pose de référence la plus simple à plier.
# Quand son dessin final sera validé, c'est lui qui remplacera dessin().
import math, json

CLE = 'leon:64x80:debout'
NOM_JS = 'LEON_HD'
SORTIE = 'leon-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
REDRESSER = {'tete': 12}
CONTOURS = set('bauvtsIk')


def dessin():
    import hd_leon_debout
    d = hd_leon_debout.debout()
    return {'rows': d['rows'], 'pal': d['pal'], 'calques': d['calques']}


# ---------------------------------------------------------------------------
# LE DÉCOUPAGE (il regarde vers la droite, de trois quarts : à gauche de
# l'image son côté PROCHE — bras vers l'étui, jambe à l'étui — à droite le
# LOINTAIN, épaule à l'écusson).
# ---------------------------------------------------------------------------
def pied_loin(x, y): return x >= 35 or (y <= 74 and x >= 34)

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
    ('tete',          'torse',        (31.5, 27.5),  'Tete',   lambda x, y: True),
    ('bras_l_avant',  'bras_l_haut',  (43.5, 42.5),  'Bras',   lambda x, y: x >= 38 and y >= 43),
    ('bras_p_haut',   'torse',        (19.0, 32.0),  'Bras',   lambda x, y: x < 38 and y <= 41),
    ('bras_p_avant',  'bras_p_haut',  (16.5, 41.5),  'Bras',   lambda x, y: x < 38 and y >= 42),
]
RACINE = ('bassin', (32.0, 48.5))


def cache_permis(nom, devant):
    """Le dessous caché ne passe pas d'une jambe sous un bras : ses mains
    pendaient contre ses cuisses, et quand elles bougent, la cuisse étendue
    dessous laissait une tache sombre à la hanche."""
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    return not (jambe(nom) and devant.startswith('bras'))

# Repères des bras (angles À L'ÉCRAN des segments au repos) : proche 99° puis
# 84° (tout droit vers le bas), lointain 84° puis 90°.
ANIMS = {
    'attente': {'type': 'boucle', 'duree': 2.0, 'cles': [(0, {})], 'images': 1},
}
POING = (43.5, 51.0)


def disque_dans(nom):
    return 'bras_l_avant', POING, 5
