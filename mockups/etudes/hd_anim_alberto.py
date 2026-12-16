# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION D'ALBERTO HD — lue par le moteur hd_anim.py.
# Son dessin : hd_alberto.py (monté par hd_anim_alphonse).
# Ses gestes, ceux du cow-boy héros :
#   - l'attente : campé, le sourire ; il FAIT TOURNOYER SA CHAÎNE au bout du
#     poing (le crochet fait un tour complet en huit images), clin d'œil ;
#   - le dash : LE GRAPPIN — le bras proche tendu vers le haut et l'avant, la
#     chaîne tirée dans son prolongement, il est ARRACHÉ du sol, les jambes
#     qui traînent derrière, l'autre main qui retient son chapeau ;
#   - en courant, la chaîne ballotte au bout du poing ; YIHAA au lancer.
import math
import hd_anim_commun as C
import hd_anim_alphonse as A
import hd_alberto

bras = A.monter(globals(), 'alberto:64x80:debout', hd_alberto, visages=hd_alberto.VISAGES,
                parents={'compagnon': 'bras_p_avant'},
                fantome={'couleur': '#ff7a3a', 'force': .7, 'opacite': .4})
P = C.pose

# la chaîne qui tournoie : un tour complet du crochet en huit images (une
# image par clé : rien n'est interpolé entre deux images dessinées)
ATTENTE = [(i / 8, P({'compagnon': -45 * i, 'tete': -4 if 3 <= i <= 5 else 0},
                     bras('p', 96, 60 + 6 * math.sin(i * math.pi / 4)),
                     decal={'torse': (0, 1 if i % 4 < 2 else 0)})) for i in range(8)]


def yanke(rot, x, y, jambes):
    a, b = jambes
    return P({'torse': -6, 'tete': -10, 'cuisse_p': a, 'tibia_p': 34, 'cuisse_l': b, 'tibia_l': 44,
              'pied_p': 30, 'pied_l': 30, 'compagnon': 0},
             bras('p', -72, -78, rot), bras('l', 160, 175, rot), rot=rot, x=x, y=y)


# le grappin tiré vers le haut et l'avant : il est arraché du sol, suspendu à
# son bras tendu (qui passe derrière le chapeau, côté nuque), les jambes qui
# traînent derrière, puis il retombe campé
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': 10, 'tibia_l': 14, 'compagnon': 0},
          bras('p', -84, -88, 0), bras('l', 120, 100), y=3, sx=1.06, sy=.94)),
    (.2, yanke(20, 5, -8, (30, 16))),
    (.5, yanke(26, 10, -12, (42, 26))),
    (.8, yanke(22, 14, -8, (30, 18))),
    (1, P({'torse': 4, 'cuisse_p': -30, 'tibia_p': 30, 'cuisse_l': 24, 'tibia_l': 12, 'compagnon': 30},
          bras('p', 60, 20, 8), bras('l', 60, 20, 8), rot=8, x=14, y=1)),
]


def vivant(nom, t):
    s = math.sin(2 * math.pi * t)
    if nom.startswith('course'): return {'compagnon': 24 * math.sin(4 * math.pi * t)}
    if nom == 'etourdi': return {'compagnon': 30 * s}
    if nom in ('plongeon', 'a_terre'): return {'compagnon': -20}
    if nom == 'lancer': return {'compagnon': 40 if t < .3 else -30}
    return {}


def bras_course(s, corps):
    return bras('p', 100 + 16 * s, 92 + 14 * s, corps), bras('l', 92 - 40 * s, 62 - 46 * s, corps)


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 55, 5), jambes=1.0, dash=DASH, attente=ATTENTE, vivant=vivant,
                          course_rot=6, bras_course=bras_course)
A.visages_par_anim(ANIMS, {
    'attente': [(0, 'normale'), (.5, 'clin'), (.75, 'normale')],
    'attente_tenir': [(0, 'normale'), (.5, 'clin'), (.75, 'normale')],
    'lancer': [(0, 'cri')],
    'dash': [(0, 'cri')],
    'plongeon': [(0, 'cri')],
})
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
