# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DU GARDIEN ÉTERNEL HD — lue par le moteur hd_anim.py.
# Même corps que Leon « debout » (hd_gardien le réhabille) : mêmes pièces,
# mêmes pivots. Copiée de hd_anim_leon.py ; ses poses propres viennent ensuite.
#
# Pendant le design (29/09/2026), le squelette sert d'abord à POSER Leon :
# ses poses statiques (hd_leon_poses.py) sont des angles sur ce squelette,
# puis nettoyées au pixel. Il repart de la version « debout » (sa tête et son
# torse retouchés, jambes droites, rangers, bras le long du corps), dont les
# membres sont droits : c'est la pose de référence la plus simple à plier.
# Quand son dessin final sera validé, c'est lui qui remplacera dessin().
import math, json

CLE = 'fricadelle:64x80:debout'
NOM_JS = 'GARDIEN_HD'
SORTIE = 'gardien-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
# La tête (12°) et le buste (15°) restent droits sous ce seuil de bascule : un petit angle
# rééchantillonne les lettres R.P.D. du gilet, qui devenaient « P.F.D ».
REDRESSER = {'tete': 12, 'torse': 15}
CONTOURS = set('bavVuIgk')


TENUE = 'ranger'   # « ranger » ou « noire » : les deux tenues de l'éditeur


def dessin():
    import hd_gardien
    d = hd_gardien.debout(TENUE)
    return {'rows': d['rows'], 'pal': d['pal'], 'calques': d['calques']}


# ---------------------------------------------------------------------------
# LE DÉCOUPAGE (il regarde vers la droite, de trois quarts : à gauche de
# l'image son côté PROCHE — bras vers l'étui, jambe à l'étui — à droite le
# LOINTAIN, épaule à l'écusson).
# ---------------------------------------------------------------------------
def pied_loin(x, y): return x >= 35 or (y <= 74 and x >= 34)

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('pied_l',        'tibia_l',      (37.0, 73.5),  'Pieds',  lambda x, y: pied_loin(x, y)),
    ('tibia_l',       'cuisse_l',     (36.5, 60.0),  'Jambes', lambda x, y: x >= 33 and y >= 60),
    ('cuisse_l',      'bassin',       (36.5, 49.0),  'Jambes', lambda x, y: x >= 33 and y <= 59),
    ('pied_p',        'tibia_p',      (27.0, 73.5),  'Pieds',  lambda x, y: not pied_loin(x, y)),
    ('tibia_p',       'cuisse_p',     (27.0, 60.0),  'Jambes', lambda x, y: x < 33 and x > 22 and y >= 60),
    ('cuisse_p',      'bassin',       (27.5, 49.0),  'Jambes', lambda x, y: x < 33 and (y <= 59 or x <= 22)),
    ('torse',         'bassin',       (32.0, 47.5),  'Torse',  lambda x, y: True),
    ('tete',          'torse',        (31.5, 27.5),  'Tete',   lambda x, y: True),
    # (le bras lointain passe DEVANT le buste, comme sur son dessin : sa
    # fricadelle d'épaule déborde sur le plastron)
    ('bras_l_haut',   'torse',        (42.5, 32.0),  'Bras',   lambda x, y: x >= 38 and y <= 42),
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
    if nom == 'torse' and devant.endswith('_avant'): return False   # la ceinture sous la main qui pend
    return not (jambe(nom) and devant.startswith('bras'))

# ---------------------------------------------------------------------------
# LES POSES. Le squelette est celui de la version debout (membres droits) ;
# SA pose validée — F, pouces au ceinturon, bras proche qui pend — est la
# BASE de toutes les animations (hd_leon_poses.POSES['ceinture']).
# Les bras se règlent en angles À L'ÉCRAN (0° = devant, 90° = en bas) :
# bras() en tire les angles des pièces, bascule du corps comprise.
# Repères au repos : proche 99° puis 84°, lointain 84° puis 90°.
# Un flic athlétique : des gestes nets, sans les postures de ninja.
# ---------------------------------------------------------------------------
REPOS_BRAS = {'p': (99, 84), 'l': (84, 90)}


def bras(cote, haut, avant, corps=0):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    return {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}


def base():
    import hd_leon_poses
    return json.loads(json.dumps(hd_leon_poses.POSES['ceinture']))


def pose(*morceaux, **champs):
    """Une pose : la base (sa pose F), puis les morceaux d'angles par-dessus."""
    q = base()
    for m in morceaux: q['angles'].update(m)
    q.update(champs)
    return q


# Le disque tenu : le bras lointain quitte le ceinturon, avant-bras devant lui.
TENIR = bras('l', 76, 12)


def course(phi, tenir=False):
    s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
    rot, torse = 6, 5 + 2 * math.cos(4 * math.pi * phi)
    a_p, a_l = -26 * s, 26 * s
    t_p, t_l = 8 + 50 * max(0, c), 8 + 50 * max(0, -c)
    jambes = {'cuisse_p': a_p, 'tibia_p': t_p, 'pied_p': -.8 * (rot + a_p + t_p),
              'cuisse_l': a_l, 'tibia_l': t_l, 'pied_l': -.8 * (rot + a_l + t_l), 'torse': torse}
    corps = rot + torse
    # les bras en balancier, opposés aux jambes, avant-bras plié
    bp = bras('p', 95 + 36 * s, 62 + 46 * s, corps)
    bl = TENIR if tenir else bras('l', 95 - 36 * s, 62 - 46 * s, corps)
    return pose(jambes, bp, bl, rot=rot, y=2 * abs(s) - 1)


ATTENTE = [
    (0, pose({})),
    (.5, pose({'tete': 2}, decal={'torse': (0, 1)})),
]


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
    # la charge : il se campe, le disque armé devant l'épaule, l'autre bras en balancier
    'charge': {'type': 'progres', 'cles': [
        (0, pose(TENIR)),
        (1, pose({'torse': -6, 'cuisse_p': -12, 'tibia_p': 14, 'pied_p': -2, 'cuisse_l': 10, 'tibia_l': 12, 'pied_l': -22},
                 bras('l', 25, -12, -9), bras('p', 132, 112, -9), rot=-3, y=2)),
    ], 'images': [0, .35, .7]},
    # le lancer : le bras fouette vers l'avant, le corps suit
    'lancer': {'type': 'progres', 'cles': [
        (0, pose({'torse': 14, 'cuisse_p': -22, 'tibia_p': 8, 'pied_p': 14, 'cuisse_l': 18, 'tibia_l': 20, 'pied_l': -30},
                 bras('l', -35, -25, 22), bras('p', 150, 160, 22), rot=8, x=2)),
        (.4, pose({'torse': 20, 'cuisse_p': -18, 'tibia_p': 10, 'pied_p': 10, 'cuisse_l': 14, 'tibia_l': 18, 'pied_l': -24},
                  bras('l', 45, 70, 26), bras('p', 130, 120, 26), rot=6, x=2)),
        (1, pose({})),
    ], 'images': [0, .2, .45, .75]},
    # le dash : un sprint en fente, le poing lointain devant, l'autre bras derrière
    'dash': {'type': 'progres', 'cles': [
        (0, pose({'torse': 6}, bras('l', 60, 10, 6), bras('p', 120, 110, 6), y=2, sx=1.06, sy=.94)),
        (.3, pose({'torse': 8, 'cuisse_p': -38, 'tibia_p': 45, 'pied_p': -10, 'cuisse_l': 32, 'tibia_l': 20, 'pied_l': -40},
                  bras('l', 30, -35, 22), bras('p', 150, 118, 22), rot=14, x=2)),
        (1, pose({'torse': 7, 'cuisse_p': -34, 'tibia_p': 40, 'pied_p': -8, 'cuisse_l': 28, 'tibia_l': 18, 'pied_l': -36},
                 bras('l', 34, -30, 19), bras('p', 146, 115, 19), rot=12, x=2)),
    ], 'images': [0, .15, .3]},
    # le dash vers l'arrière : il recule en garde
    'dash_arriere': {'type': 'progres', 'cles': [
        (0, pose({}, y=2, sx=1.05, sy=.95)),
        (.3, pose({'torse': -6, 'cuisse_p': -24, 'tibia_p': 8, 'pied_p': 20, 'cuisse_l': 10, 'tibia_l': 24, 'pied_l': -20},
                  bras('p', 60, -20, -14), bras('l', 50, -30, -14), rot=-8, x=-2)),
        (1, pose({'torse': -5, 'cuisse_p': -20, 'tibia_p': 8, 'pied_p': 16, 'cuisse_l': 8, 'tibia_l': 20, 'pied_l': -16},
                 bras('p', 64, -16, -11), bras('l', 54, -26, -11), rot=-6, x=-2)),
    ], 'images': [0, .15, .3]},
    # le plongeon : bras tendus vers le disque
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
    # sonné : il tangue, les bras ballants
    'etourdi': {'type': 'boucle', 'duree': 1.0, 'cles': [
        (0, pose({'torse': -6, 'tibia_p': 8, 'tibia_l': 4}, bras('p', 112, 100, -6), bras('l', 80, 96, -6), x=-1,
                 decal={'tete': (-1, 0)})),
        (.5, pose({'torse': 6, 'tibia_p': 4, 'tibia_l': 10}, bras('p', 100, 92, 6), bras('l', 68, 88, 6), x=1,
                  decal={'tete': (1, 1)})),
    ], 'images': 6},
}

# ---------------------------------------------------------------------------
# Le disque : dans la main lointaine (celle du ceinturon), un peu devant.
# ---------------------------------------------------------------------------
POING = (43.0, 51.0)


def disque_dans(nom):
    return 'bras_l_avant', POING, 5
