# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE TAUREAU NOIR 76 HD — lue par le moteur hd_anim.py.
# Son dessin : hd_taureau76.py. Ses gestes :
#   - l'attente : il RACLE LE SOL du sabot, la tête basse, puis la relève en
#     soufflant (le mufle qui s'ouvre) ;
#   - le dash : LA CHARGE DU TAUREAU — tête baissée, cornes en avant, le
#     fusil collé au flanc ;
#   - il meugle au lancer.
import hd_anim_commun as C
import hd_anim_alphonse as A
import hd_taureau76

bras = A.monter(globals(), 'taureau76:64x80:debout', hd_taureau76, visages=hd_taureau76.VISAGES,
                fantome={'couleur': '#e0262a', 'force': .7, 'opacite': .42})
P = C.pose
ATTENTE = [
    (0, P({'tete': 0})),
    (.2, P({'tete': 10, 'torse': 3, 'cuisse_p': -18, 'tibia_p': 20}, y=1)),
    (.35, P({'tete': 12, 'torse': 4, 'cuisse_p': 6, 'tibia_p': 6}, y=1)),
    (.5, P({'tete': 10, 'torse': 3, 'cuisse_p': -18, 'tibia_p': 20}, y=1)),
    (.7, P({'tete': -6, 'torse': -2}, decal={'torse': (0, -1)}, y=-1)),
    (.85, P({'tete': -2})),
]


def charge(x, y, rot, jambes):
    a, b, c, d = jambes
    return P({'torse': 12, 'tete': 22, 'cuisse_p': a, 'tibia_p': b, 'cuisse_l': c, 'tibia_l': d},
             bras('p', 100, 80, rot), bras('l', 120, 60, rot), rot=rot, x=x, y=y)


DASH = [
    (0, P({'torse': 4, 'tete': 14, 'cuisse_p': 14, 'tibia_p': 20, 'cuisse_l': -14, 'tibia_l': 24},
          bras('p', 100, 90), bras('l', 110, 80), y=3, sx=1.06, sy=.94)),
    (.25, charge(6, 1, 18, (-40, 40, 34, 40))),
    (.55, charge(12, 1, 20, (-46, 46, 40, 30))),
    (.8, charge(15, 1, 16, (-30, 40, 26, 40))),
    (1, P({'torse': 4, 'tete': 6, 'cuisse_p': -20, 'tibia_p': 24, 'cuisse_l': 22, 'tibia_l': 14},
          bras('p', 100, 90, 6), bras('l', 90, 60, 6), rot=6, x=16, y=1)),
]
ANIMS, TENIR = C.standard(bras, tenir=bras('l', 55, 5), jambes=.9, dash=DASH, attente=ATTENTE, course_rot=8,
                          bras_course=lambda s, corps: (bras('p', 100 + 8 * s, 90, corps),
                                                        bras('l', 92 - 34 * s, 62 - 40 * s, corps)))
for n in ('attente', 'attente_tenir'):
    ANIMS[n]['duree'] = 2.6
A.visages_par_anim(ANIMS, {'attente': [(0, 'normale'), (.7, 'cri'), (.85, 'normale')],
                           'dash': [(0, 'cri')], 'lancer': [(0, 'cri')], 'plongeon': [(0, 'cri')]})
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
