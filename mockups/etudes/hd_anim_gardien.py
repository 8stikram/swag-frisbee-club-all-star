# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DU GARDIEN ÉTERNEL HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : fricadelle:64x80:mix-hanches, le 29/09/2026) :
# haut noir à griffes et emblème-fricadelle, poings sur les hanches, bottes à
# sangles de fricadelle. Au repos, c'est lui : l'attente garde les poings sur
# les hanches — la pose du héros qui veille.
import math, json

CLE = 'fricadelle:64x80:mix-hanches'
NOM_JS = 'GARDIEN_HD'
SORTIE = 'gardien-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
# tête et buste restent droits sous ces bascules (l'emblème et les griffes
# se rééchantillonneraient)
REDRESSER = {'tete': 12, 'torse': 15}
CONTOURS = set('I98ng1uV')

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE (il regarde vers la droite, de trois quarts). Bras gauche de
# l'image = le PROCHE (épaule, coude en arrière, poing à la hanche), bras droit
# = le LOINTAIN, qui passe devant le buste sur son dessin.
# ---------------------------------------------------------------------------
def pied_loin(x, y): return x >= 33
def jambe_loin(x, y): return x >= 32

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('cuisse_l',      'bassin',       (37.0, 48.0),  'Jambes', lambda x, y: jambe_loin(x, y) and y <= 60),
    ('tibia_l',       'cuisse_l',     (37.5, 61.0),  'Jambes', lambda x, y: jambe_loin(x, y) and y >= 61),
    ('pied_l',        'tibia_l',      (38.5, 73.5),  'Pieds',  lambda x, y: pied_loin(x, y)),
    ('cuisse_p',      'bassin',       (27.0, 48.0),  'Jambes', lambda x, y: not jambe_loin(x, y) and y <= 60),
    ('tibia_p',       'cuisse_p',     (25.5, 61.0),  'Jambes', lambda x, y: not jambe_loin(x, y) and y >= 61),
    ('pied_p',        'tibia_p',      (24.0, 73.5),  'Pieds',  lambda x, y: not pied_loin(x, y)),
    ('torse',         'bassin',       (31.5, 47.0),  'Torse',  lambda x, y: True),
    ('tete',          'torse',        (31.5, 27.5),  'Tete',   lambda x, y: True),
    ('bras_l_haut',   'torse',        (42.0, 33.0),  'Bras',   lambda x, y: x >= 32 and y <= 40),
    ('bras_l_avant',  'bras_l_haut',  (45.0, 41.0),  'Bras',   lambda x, y: x >= 32 and y >= 41),
    ('bras_p_haut',   'torse',        (20.0, 33.0),  'Bras',   lambda x, y: x < 32 and y <= 38),
    ('bras_p_avant',  'bras_p_haut',  (15.5, 39.0),  'Bras',   lambda x, y: x < 32 and y >= 39),
]
RACINE = ('bassin', (31.5, 48.0))
# Sa traînée de dash, teintée du rose de ses pouvoirs (le Susanoo), demandé
# le 29/09 : « pour faire rappel à ses pouvoirs ».
FANTOME = {'couleur': '#ff7fd0', 'force': .75, 'opacite': .38}


def cache_permis(nom, devant):
    """Le dessous caché ne passe pas d'une jambe sous un bras, ni du buste
    sous une main (les poings sont posés sur les hanches)."""
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom == 'torse' and devant.endswith('_avant'): return False
    return not (jambe(nom) and devant.startswith('bras'))


# ---------------------------------------------------------------------------
# LES POSES. Les bras se règlent en angles À L'ÉCRAN (0° = devant, 90° = en
# bas) ; bras() en tire les angles des pièces. Au repos (poings aux hanches) :
# proche 127° puis 34°, lointain 69° puis 145°.
# Un super-héros : gestes amples, dash en envol façon « vol du héros ».
# ---------------------------------------------------------------------------
REPOS_BRAS = {'p': (127, 34), 'l': (69, 145)}


def bras(cote, haut, avant, corps=0):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    return {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}


def pose(*morceaux, **champs):
    q = {'angles': {}}
    for m in morceaux: q['angles'].update(m)
    q.update(champs)
    return q


TENIR = bras('l', 76, 12)          # le disque tenu : le bras lointain quitte la hanche


def course(phi, tenir=False):
    s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
    rot, torse = 6, 5 + 2 * math.cos(4 * math.pi * phi)
    a_p, a_l = -26 * s, 26 * s
    t_p, t_l = 8 + 50 * max(0, c), 8 + 50 * max(0, -c)
    jambes = {'cuisse_p': a_p, 'tibia_p': t_p, 'pied_p': -.8 * (rot + a_p + t_p),
              'cuisse_l': a_l, 'tibia_l': t_l, 'pied_l': -.8 * (rot + a_l + t_l), 'torse': torse}
    corps = rot + torse
    bp = bras('p', 95 + 36 * s, 62 + 46 * s, corps)
    bl = TENIR if tenir else bras('l', 95 - 36 * s, 62 - 46 * s, corps)
    return pose(jambes, bp, bl, rot=rot, y=2 * abs(s) - 1)


ATTENTE = [(0, pose({})), (.5, pose({'tete': 2}, decal={'torse': (0, 1)}))]


def avec_tenir(cles):
    out = []
    for t, q in cles:
        q = json.loads(json.dumps(q)); q['angles'].update(TENIR)
        out.append((t, q))
    return out


ANIMS = {
    'attente': {'type': 'boucle', 'duree': 2.2, 'cles': ATTENTE, 'images': 6},
    'attente_tenir': {'type': 'boucle', 'duree': 2.2, 'cles': avec_tenir(ATTENTE), 'images': 6},
    'course': {'type': 'foulee', 'cles': [(i / 16, course(i / 16)) for i in range(16)], 'images': 8},
    'course_tenir': {'type': 'foulee', 'cles': [(i / 16, course(i / 16, True)) for i in range(16)], 'images': 8},
    'charge': {'type': 'progres', 'cles': [
        (0, pose(TENIR)),
        (1, pose({'torse': -6, 'cuisse_p': -12, 'tibia_p': 14, 'pied_p': -2, 'cuisse_l': 10, 'tibia_l': 12, 'pied_l': -22},
                 bras('l', 25, -12, -9), bras('p', 132, 112, -9), rot=-3, y=2)),
    ], 'images': [0, .35, .7]},
    'lancer': {'type': 'progres', 'cles': [
        (0, pose({'torse': 14, 'cuisse_p': -22, 'tibia_p': 8, 'pied_p': 14, 'cuisse_l': 18, 'tibia_l': 20, 'pied_l': -30},
                 bras('l', -35, -25, 22), bras('p', 150, 160, 22), rot=8, x=2)),
        (.4, pose({'torse': 20, 'cuisse_p': -18, 'tibia_p': 10, 'pied_p': 10, 'cuisse_l': 14, 'tibia_l': 18, 'pied_l': -24},
                  bras('l', 45, 70, 26), bras('p', 130, 120, 26), rot=6, x=2)),
        (1, pose({})),
    ], 'images': [0, .2, .45, .75]},
    # le dash : l'envol du héros — le poing lointain tendu devant lui, l'autre
    # bras plaqué en arrière, le corps couché dans l'élan
    'dash': {'type': 'progres', 'cles': [
        (0, pose({'torse': 6}, bras('l', 50, 20, 6), bras('p', 130, 80, 6), y=2, sx=1.06, sy=.94)),
        (.3, pose({'torse': 10, 'cuisse_p': 30, 'tibia_p': 30, 'pied_p': -10, 'cuisse_l': 10, 'tibia_l': 40, 'pied_l': -30},
                  bras('l', -5, -8, 34), bras('p', 165, 170, 34), rot=24, x=3, y=-2)),
        (1, pose({'torse': 9, 'cuisse_p': 26, 'tibia_p': 26, 'pied_p': -8, 'cuisse_l': 8, 'tibia_l': 36, 'pied_l': -26},
                 bras('l', 0, -5, 30), bras('p', 160, 165, 30), rot=21, x=3, y=-1)),
    ], 'images': [0, .15, .3]},
    'dash_arriere': {'type': 'progres', 'cles': [
        (0, pose({}, y=2, sx=1.05, sy=.95)),
        (.3, pose({'torse': -6, 'cuisse_p': -24, 'tibia_p': 8, 'pied_p': 20, 'cuisse_l': 10, 'tibia_l': 24, 'pied_l': -20},
                  bras('p', 60, -20, -14), bras('l', 50, -30, -14), rot=-8, x=-2)),
        (1, pose({'torse': -5, 'cuisse_p': -20, 'tibia_p': 8, 'pied_p': 16, 'cuisse_l': 8, 'tibia_l': 20, 'pied_l': -16},
                 bras('p', 64, -16, -11), bras('l', 54, -26, -11), rot=-6, x=-2)),
    ], 'images': [0, .15, .3]},
    'plongeon': {'type': 'progres', 'cles': [
        (0, pose({'torse': 6, 'cuisse_p': 10, 'tibia_p': 30, 'cuisse_l': 28, 'tibia_l': 20},
                 bras('p', 20, 15, 34), bras('l', 15, 10, 34), rot=28, y=-3, x=2)),
        (.5, pose({'torse': 3, 'cuisse_p': -4, 'tibia_p': 12, 'pied_p': 20, 'cuisse_l': 10, 'tibia_l': 10, 'pied_l': 20},
                  bras('p', 8, 5, 75), bras('l', 2, 0, 75), rot=72, y=4, x=8)),
        (1, pose({'torse': 2, 'cuisse_p': -6, 'tibia_p': 22, 'pied_p': 20, 'cuisse_l': 6, 'tibia_l': 18, 'pied_l': 20},
                 bras('p', 8, 5, 88), bras('l', 2, 0, 88), rot=86, y=18, x=8)),
    ], 'images': [0, .25, .5, .8]},
    'a_terre': {'type': 'progres', 'cles': [
        (0, pose({'cuisse_p': -8, 'tibia_p': 18, 'pied_p': 20, 'cuisse_l': 4, 'tibia_l': 16, 'pied_l': 20},
                 bras('p', 8, 5, 90), bras('l', 2, 0, 90), rot=90, y=20, x=8)),
        (.7, pose({'cuisse_p': -2, 'tibia_p': 40, 'pied_p': 10, 'cuisse_l': 10, 'tibia_l': 36, 'pied_l': 10},
                  bras('p', 40, 20, 86), bras('l', 30, 10, 86), rot=86, y=19, x=8)),
        (1, pose({'torse': 8, 'cuisse_p': -18, 'tibia_p': 48, 'cuisse_l': 18, 'tibia_l': 56},
                 bras('p', 80, 60, 46), bras('l', 70, 50, 46), rot=38, y=8, x=4)),
    ], 'images': [0, .4, .75]},
    'etourdi': {'type': 'boucle', 'duree': 1.0, 'cles': [
        (0, pose({'torse': -6, 'tibia_p': 8, 'tibia_l': 4}, bras('p', 112, 100, -6), bras('l', 80, 96, -6), x=-1,
                 decal={'tete': (-1, 0)})),
        (.5, pose({'torse': 6, 'tibia_p': 4, 'tibia_l': 10}, bras('p', 100, 92, 6), bras('l', 68, 88, 6), x=1,
                  decal={'tete': (1, 1)})),
    ], 'images': 6},
}

# Le disque : dans le poing lointain (celui de la hanche), un peu devant.
POING = (38.5, 45.0)


def disque_dans(nom):
    return 'bras_l_avant', POING, 5
