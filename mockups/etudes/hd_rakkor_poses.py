# -*- coding: utf-8 -*-
# LES GESTES DES RAKKORS (16/12/2026), communs au guerrier (hd_anim_rakkor)
# et à la cheffe (hd_anim_cheffe_rakkor) :
#   - l'attente : FIERS, immobiles comme la montagne — ils respirent large, le
#     menton se lève, la lance tape le sol ; la cape de la cheffe ondule ;
#   - le dash : la CHARGE À LA LANCE — la lance passe sous le bras, pointe
#     en avant, et ils se fendent d'un grand bond ;
#   - en courant, la lance reste droite dans le poing, la tresse (et la cape)
#     flottent derrière.
import math
import hd_anim_commun as C
import hd_anim_alphonse as A


def poses(bras, cheffe):
    P = C.pose
    ATTENTE = [
        (0, P({'dos_corps': 0})),
        (.25, P({'tete': -2, 'dos_corps': 3}, decal={'torse': (0, -1)})),
        (.5, P({'tete': -5, 'dos_corps': 5}, bras('p', 104, 108), decal={'torse': (0, -1)}, y=-1)),
        (.75, P({'tete': -2, 'dos_corps': 2}, bras('p', 100, 102))),
    ]
    # la lance sous le bras, pointe devant : l'avant-bras vers l'arrière
    def fente(x, y, rot, jambes):
        a, b, c, d = jambes
        return P({'torse': 6, 'tete': -6, 'cuisse_p': a, 'tibia_p': b, 'cuisse_l': c, 'tibia_l': d, 'dos_tete': 20,
                  'dos_corps': 18}, bras('p', 150, 182, rot), bras('l', 120, 150, rot), rot=rot, x=x, y=y)
    DASH = [
        (0, P({'torse': -4, 'cuisse_p': 10, 'tibia_p': 20, 'cuisse_l': -14, 'tibia_l': 24},
              bras('p', 160, 186), bras('l', 110, 120), y=3, sx=1.06, sy=.94)),
        (.25, fente(6, -2, 14, (36, 30, -40, 30))),
        (.55, fente(12, -3, 16, (40, 24, -46, 24))),
        (.8, fente(15, 0, 12, (30, 30, -34, 34))),
        (1, P({'torse': 2, 'cuisse_p': 24, 'tibia_p': 14, 'cuisse_l': -28, 'tibia_l': 30, 'dos_tete': 6},
              bras('p', 140, 176, 6), bras('l', 90, 110, 6), rot=6, x=16, y=1)),
    ]

    def vivant(nom, t):
        if nom.startswith('course'): return {'dos_tete': 14 + 4 * math.sin(4 * math.pi * t),
                                             'dos_corps': 16 + 5 * math.sin(4 * math.pi * t)}
        if nom == 'etourdi': return {'dos_tete': 8 * math.sin(2 * math.pi * t), 'dos_corps': 6 * math.sin(2 * math.pi * t)}
        if nom in ('plongeon', 'a_terre'): return {'dos_corps': 10, 'dos_tete': 10}
        if nom == 'lancer': return {'dos_corps': 10 if t < .3 else -4}
        return {}

    # en courant : la lance reste droite (l'avant-bras vertical), l'autre bras balance
    def bras_course(s, corps):
        return bras('p', 104 + 10 * s, 96 - corps * 0), bras('l', 92 - 36 * s, 62 - 44 * s, corps)

    ANIMS, TENIR = C.standard(bras, tenir=bras('l', 55, 5), jambes=1.0, dash=DASH, attente=ATTENTE, vivant=vivant,
                              course_rot=6, bras_course=bras_course)
    for n in ('attente', 'attente_tenir'):
        ANIMS[n]['duree'] = 2.8
    A.visages_par_anim(ANIMS, {'dash': [(0, 'cri')], 'lancer': [(0, 'cri')], 'charge': [(0, 'normale'), (.7, 'cri')]})
    return ANIMS, TENIR
