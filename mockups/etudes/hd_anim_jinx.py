# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE JINX HD — lue par le moteur hd_anim.py.
# Son dessin : hd_jinx.py (monté par hd_anim_alphonse).
# Ses gestes, ceux d'une détraquée :
#   - l'attente : elle ne tient pas en place — elle sautille d'un pied sur
#     l'autre, la tête qui dodeline, les tresses qui balancent, et de temps en
#     temps le rire fou, les yeux ronds ;
#   - le dash : le SAUT-ROQUETTE — elle se jette en l'air genoux repliés, bras
#     grands ouverts, le rire fou, les deux tresses qui fouettent derrière ;
#   - en courant, les tresses traînent derrière elle et ondulent.
import math
import hd_anim_commun as C
import hd_anim_alphonse as A
import hd_jinx

bras = A.monter(globals(), 'jinx:64x80:debout', hd_jinx, visages=hd_jinx.VISAGES,
                fantome={'couleur': '#ff5aa0', 'force': .72, 'opacite': .42})
P = C.pose

ATTENTE = [
    (0, P({'tete': -4, 'dos_tete': -3, 'cuisse_p': -4}, y=0)),
    (.25, P({'tete': 4, 'dos_tete': 4, 'cuisse_l': 6, 'tibia_l': 10}, y=-2)),
    (.5, P({'tete': 6, 'dos_tete': 6, 'cuisse_l': 4}, y=0, decal={'torse': (0, 1)})),
    (.75, P({'tete': -6, 'dos_tete': -2, 'cuisse_p': -6, 'tibia_p': 12}, y=-2)),
]

DASH = [
    (0, P({'torse': 8, 'cuisse_p': -20, 'tibia_p': 30, 'cuisse_l': 12, 'tibia_l': 30, 'dos_tete': -6},
          bras('p', 120), bras('l', 100), y=4, sx=1.08, sy=.92)),
    (.2, P({'torse': -6, 'tete': -10, 'cuisse_p': -70, 'tibia_p': 110, 'cuisse_l': -50, 'tibia_l': 100,
            'pied_p': 20, 'pied_l': 20, 'dos_tete': 34},
           bras('p', -140, -160, 14), bras('l', -40, -20, 14), rot=14, x=6, y=-12)),
    (.5, P({'torse': -8, 'tete': -12, 'cuisse_p': -80, 'tibia_p': 120, 'cuisse_l': -60, 'tibia_l': 110,
            'pied_p': 20, 'pied_l': 20, 'dos_tete': 44},
           bras('p', -150, -170, 20), bras('l', -30, -10, 20), rot=20, x=12, y=-16)),
    (.8, P({'torse': -4, 'tete': -6, 'cuisse_p': -40, 'tibia_p': 60, 'cuisse_l': -20, 'tibia_l': 50, 'dos_tete': 30},
           bras('p', -120, -140, 10), bras('l', -20, 0, 10), rot=10, x=15, y=-8)),
    (1, P({'torse': 6, 'cuisse_p': -24, 'tibia_p': 30, 'cuisse_l': 20, 'tibia_l': 16, 'dos_tete': 10},
          bras('p', 150, 130), bras('l', 40, 0), x=16, y=2, sx=1.05, sy=.95)),
]


def vivant(nom, t):
    if nom.startswith('course'): return {'dos_tete': 16 + 6 * math.sin(4 * math.pi * t)}
    if nom == 'etourdi': return {'dos_tete': 10 * math.sin(2 * math.pi * t)}
    if nom == 'plongeon': return {'dos_tete': 30 - 20 * t}
    if nom == 'a_terre': return {'dos_tete': 0}
    if nom == 'lancer': return {'dos_tete': 14 if t < .3 else -6}
    if nom == 'charge': return {'dos_tete': -6 * t}
    if nom == 'dash_arriere': return {'dos_tete': -18}
    return {}


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 55, 0), jambes=.95, dash=DASH, attente=ATTENTE, vivant=vivant,
                          course_rot=8, tete_course=-4)
for n in ('attente', 'attente_tenir'):
    ANIMS[n]['duree'] = 1.4
A.visages_par_anim(ANIMS, {
    'attente': [(0, 'normale'), (.5, 'folle'), (.75, 'normale')],
    'attente_tenir': [(0, 'normale'), (.5, 'folle'), (.75, 'normale')],
    'dash': [(0, 'folle')], 'lancer': [(0, 'folle')], 'course': [(0, 'folle')], 'course_tenir': [(0, 'folle')],
    'plongeon': [(0, 'folle')], 'charge': [(0, 'normale'), (.6, 'folle')],
})
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
