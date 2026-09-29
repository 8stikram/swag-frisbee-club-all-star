# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE MAMIE TRAYETTE HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : mamie:64x80:canne, le 29/09/2026) : de
# face, grosses lunettes, treillis, la tête basse en avant, la canne dans la
# main lointaine (calque à part : elle suit la main).
#
# Ses gestes, à elle (« adapter les animations au perso ») :
#   - la course : une petite trotte à pas courts, la canne qui balance ;
#   - la charge et le lancer : façon PÉTANQUE, le bras qui recule puis
#     envoie par en dessous ;
#   - le dash : un COUP DE CANNE, tendue devant elle comme une épée ;
#   - le plongeon : elle s'étale de tout son long.
import math, json

CLE = 'mamie:64x80:canne'
NOM_JS = 'MAMIE_HD'
SORTIE = 'mamie-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
REDRESSER = {'tete': 12, 'torse': 15}
CONTOURS = set('EKPQfpuvVIJ')


def jambe_loin(x, y): return x >= 34
def pied_loin(x, y): return x >= 35

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('canne',         'bras_l_avant', (47.5, 54.0),  'canne',  lambda x, y: True),
    ('cuisse_p',      'bassin',       (31.5, 60.0),  'Jambes', lambda x, y: not jambe_loin(x, y) and y <= 65),
    ('tibia_p',       'cuisse_p',     (31.5, 66.0),  'Jambes', lambda x, y: not jambe_loin(x, y) and y >= 66),
    ('cuisse_l',      'bassin',       (37.0, 60.0),  'Jambes', lambda x, y: jambe_loin(x, y) and y <= 65),
    ('tibia_l',       'cuisse_l',     (37.0, 66.0),  'Jambes', lambda x, y: jambe_loin(x, y) and y >= 66),
    ('pied_p',        'tibia_p',      (31.0, 72.0),  'Pieds',  lambda x, y: not pied_loin(x, y)),
    ('pied_l',        'tibia_l',      (37.5, 72.0),  'Pieds',  lambda x, y: pied_loin(x, y)),
    # (sur son dessin, les bras passent DERRIÈRE la veste)
    ('bras_p_haut',   'torse',        (27.0, 43.0),  'Bras',   lambda x, y: x < 35 and y <= 51),
    ('bras_p_avant',  'bras_p_haut',  (23.0, 51.5),  'Bras',   lambda x, y: x < 35 and y >= 52),
    ('bras_l_haut',   'torse',        (41.0, 43.5),  'Bras',   lambda x, y: x >= 35 and y <= 51),
    ('bras_l_avant',  'bras_l_haut',  (45.5, 51.5),  'Bras',   lambda x, y: x >= 35 and y >= 52),
    ('torse',         'bassin',       (34.5, 59.5),  'Torse',  lambda x, y: True),
    ('tete',          'torse',        (37.0, 44.0),  'Tete',   lambda x, y: True),
]
RACINE = ('bassin', (34.5, 60.0))
# Un peu plus grande en jeu (« augmente légèrement sa taille », 29/09) : elle
# reste la plus petite du roster, mais se lit mieux.
ECHELLE = 1.12


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'tibia', 'pied'))
    if nom == 'canne' or devant == 'canne': return False
    return not (jambe(nom) and devant.startswith('bras'))


# Les bras en angles À L'ÉCRAN (0° = devant, 90° = en bas). Au repos : proche
# 115° puis 63° (il pend, la main contre la cuisse) ; lointain 61° puis 50°
# (la main sur le pommeau de la canne).
REPOS_BRAS = {'p': (115, 63), 'l': (61, 50)}


def bras(cote, haut, avant, corps=0):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    return {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}


def pose(*morceaux, **champs):
    q = {'angles': {}}
    for m in morceaux: q['angles'].update(m)
    q.update(champs)
    return q


# Le disque tenu : dans la main proche, un peu ramenée devant elle.
TENIR = bras('p', 104, 40)


def course(phi, tenir=False):
    """La petite trotte : des pas courts et rapides, la canne qui balance."""
    s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
    rot, torse = 5, 5
    a_p, a_l = -15 * s, 15 * s
    t_p, t_l = 6 + 28 * max(0, c), 6 + 28 * max(0, -c)
    jambes = {'cuisse_p': a_p, 'tibia_p': t_p, 'pied_p': -.8 * (rot + a_p + t_p),
              'cuisse_l': a_l, 'tibia_l': t_l, 'pied_l': -.8 * (rot + a_l + t_l), 'torse': torse,
              'canne': 8 * s}
    corps = rot + torse
    bp = TENIR if tenir else bras('p', 115 + 18 * s, 63 + 20 * s, corps)
    bl = bras('l', 61 - 16 * s, 50 - 10 * s, corps)
    return pose(jambes, bp, bl, rot=rot, y=abs(s) - .5)


ATTENTE = [(0, pose({})), (.5, pose({'tete': 2, 'canne': -2}, decal={'torse': (0, 1)}))]


def avec_tenir(cles):
    out = []
    for t, q in cles:
        q = json.loads(json.dumps(q)); q['angles'].update(TENIR)
        out.append((t, q))
    return out


ANIMS = {
    'attente': {'type': 'boucle', 'duree': 2.6, 'cles': ATTENTE, 'images': 6},
    'attente_tenir': {'type': 'boucle', 'duree': 2.6, 'cles': avec_tenir(ATTENTE), 'images': 6},
    'course': {'type': 'foulee', 'cles': [(i / 16, course(i / 16)) for i in range(16)], 'images': 8},
    'course_tenir': {'type': 'foulee', 'cles': [(i / 16, course(i / 16, True)) for i in range(16)], 'images': 8},
    # la charge, façon pétanque : le bras recule, elle fléchit les genoux
    'charge': {'type': 'progres', 'cles': [
        (0, pose(TENIR)),
        (1, pose({'torse': 10, 'cuisse_p': -10, 'tibia_p': 18, 'pied_p': -4, 'cuisse_l': 8, 'tibia_l': 16, 'pied_l': -20},
                 bras('p', 150, 140, 12), rot=2, y=3)),
    ], 'images': [0, .35, .7]},
    # le lancer : le bras repart par en dessous, vers l'avant
    'lancer': {'type': 'progres', 'cles': [
        (0, pose({'torse': 12, 'cuisse_p': -16, 'tibia_p': 10, 'pied_p': 8, 'cuisse_l': 12, 'tibia_l': 14, 'pied_l': -22},
                 bras('p', 45, 15, 16), rot=4, x=1, y=2)),
        (.4, pose({'torse': 10, 'cuisse_p': -14, 'tibia_p': 10, 'pied_p': 6, 'cuisse_l': 10, 'tibia_l': 12, 'pied_l': -18},
                  bras('p', 20, -15, 14), rot=4, x=1, y=1)),
        (1, pose({})),
    ], 'images': [0, .2, .45, .75]},
    # le dash : un coup de canne, tendue devant elle comme une épée
    'dash': {'type': 'progres', 'cles': [
        (0, pose({'torse': 4}, bras('l', 40, 20, 4), y=2, sx=1.06, sy=.94)),
        (.3, pose({'torse': 10, 'cuisse_p': -20, 'tibia_p': 10, 'pied_p': 8, 'cuisse_l': 18, 'tibia_l': 14, 'pied_l': -30,
                   'canne': -32}, bras('l', 2, -8, 16), bras('p', 150, 120, 16), rot=6, x=3)),
        (1, pose({'torse': 9, 'cuisse_p': -18, 'tibia_p': 10, 'pied_p': 6, 'cuisse_l': 16, 'tibia_l': 12, 'pied_l': -26,
                  'canne': -30}, bras('l', 4, -6, 14), bras('p', 146, 118, 14), rot=5, x=3)),
    ], 'images': [0, .15, .3]},
    'dash_arriere': {'type': 'progres', 'cles': [
        (0, pose({}, y=2, sx=1.05, sy=.95)),
        (.3, pose({'torse': -6, 'cuisse_p': -18, 'tibia_p': 8, 'pied_p': 16, 'cuisse_l': 8, 'tibia_l': 18, 'pied_l': -16,
                   'canne': -40}, bras('l', 30, 10, -10), rot=-6, x=-2)),
        (1, pose({'torse': -5, 'cuisse_p': -16, 'tibia_p': 8, 'pied_p': 14, 'cuisse_l': 6, 'tibia_l': 16, 'pied_l': -14,
                  'canne': -36}, bras('l', 34, 14, -8), rot=-5, x=-2)),
    ], 'images': [0, .15, .3]},
    # le plongeon : elle s'étale de tout son long, la canne devant
    'plongeon': {'type': 'progres', 'cles': [
        (0, pose({'torse': 6, 'cuisse_p': 10, 'tibia_p': 20, 'cuisse_l': 20, 'tibia_l': 16},
                 bras('p', 20, 15, 30), bras('l', 10, 0, 30), rot=24, y=-2, x=2)),
        (.5, pose({'torse': 3, 'cuisse_p': -2, 'tibia_p': 10, 'pied_p': 20, 'cuisse_l': 6, 'tibia_l': 8, 'pied_l': 20, 'canne': -50},
                  bras('p', 8, 5, 70), bras('l', 2, 0, 70), rot=66, y=5, x=6)),
        (1, pose({'torse': 2, 'cuisse_p': -4, 'tibia_p': 16, 'pied_p': 20, 'cuisse_l': 4, 'tibia_l': 14, 'pied_l': 20, 'canne': -60},
                 bras('p', 8, 5, 86), bras('l', 2, 0, 86), rot=84, y=13, x=6)),
    ], 'images': [0, .25, .5, .8]},
    'a_terre': {'type': 'progres', 'cles': [
        (0, pose({'cuisse_p': -6, 'tibia_p': 16, 'pied_p': 20, 'cuisse_l': 4, 'tibia_l': 14, 'pied_l': 20, 'canne': -62},
                 bras('p', 8, 5, 88), bras('l', 2, 0, 88), rot=88, y=15, x=6)),
        (.7, pose({'cuisse_p': -2, 'tibia_p': 30, 'pied_p': 10, 'cuisse_l': 8, 'tibia_l': 28, 'pied_l': 10, 'canne': -40},
                  bras('p', 40, 20, 84), bras('l', 30, 10, 84), rot=84, y=14, x=6)),
        (1, pose({'torse': 8, 'cuisse_p': -14, 'tibia_p': 34, 'cuisse_l': 14, 'tibia_l': 40},
                 bras('p', 80, 60, 40), bras('l', 60, 40, 40), rot=34, y=6, x=3)),
    ], 'images': [0, .4, .75]},
    # sonnée : elle tangue, la canne qui vacille
    'etourdi': {'type': 'boucle', 'duree': 1.1, 'cles': [
        (0, pose({'torse': -5, 'tibia_p': 6, 'tibia_l': 3, 'canne': 8}, x=-1, decal={'tete': (-1, 0)})),
        (.5, pose({'torse': 5, 'tibia_p': 3, 'tibia_l': 8, 'canne': -8}, x=1, decal={'tete': (1, 1)})),
    ], 'images': 6},
}

# Le disque : dans la main proche (l'autre tient la canne).
MAIN = (25.5, 57.0)


def disque_dans(nom):
    return 'bras_p_avant', MAIN, 3
