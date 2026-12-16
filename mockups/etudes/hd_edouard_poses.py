# -*- coding: utf-8 -*-
# LES GESTES D'EDOUARD (16/12/2026), communs à la tenue de rue
# (hd_anim_edouard) et à l'armure en os de poulet (hd_anim_edouard_poulet) :
#   - l'attente : IL HARANGUE LA FOULE — le poing lointain levé bien haut,
#     il crie, retombe, le relève ; la lame-mégaphone plantée vers le sol ;
#   - le dash : la GLISSADE DE MANIF — penché très bas vers l'avant, le poing
#     en tête, la lame tenue en arrière comme un étendard, l'écharpe tendue ;
#   - en courant, la lame reste en arrière, le poing pompe ; il crie au lancer.
import math
import hd_anim_commun as C
import hd_anim_alphonse as A


def poses(bras):
    P = C.pose
    LEVE = bras('l', -70, -96)
    ATTENTE = [
        (0, P({'tete': 0, 'dos_tete': 0})),
        (.2, P({'tete': -4, 'dos_tete': 0}, LEVE, decal={'torse': (0, -1)}, y=-1)),
        (.35, P({'tete': -8, 'dos_tete': 0}, bras('l', -76, -104), y=-2)),
        (.5, P({'tete': -6, 'dos_tete': 0}, bras('l', -66, -90), y=-1)),
        (.65, P({'tete': -8, 'dos_tete': 0}, bras('l', -76, -104), y=-2)),
        (.82, P({'tete': -2, 'dos_tete': 0}, bras('l', 40, -20))),
    ]

    def glisse(x, y, rot, jambes):
        a, b, c, d = jambes
        return P({'torse': 10, 'tete': -14, 'cuisse_p': a, 'tibia_p': b, 'cuisse_l': c, 'tibia_l': d, 'dos_tete': 0},
                 bras('p', 150, 170, rot), bras('l', -10, -20, rot), rot=rot, x=x, y=y)
    DASH = [
        (0, P({'torse': -4, 'cuisse_p': 14, 'tibia_p': 24, 'cuisse_l': -16, 'tibia_l': 30, 'dos_tete': 0},
              bras('p', 130, 150), bras('l', 20, 0), y=3, sx=1.06, sy=.94)),
        (.25, glisse(6, 1, 22, (-40, 50, 30, 60))),
        (.55, glisse(12, 2, 26, (-46, 54, 34, 66))),
        (.8, glisse(15, 2, 20, (-36, 44, 24, 54))),
        (1, P({'torse': 2, 'cuisse_p': -24, 'tibia_p': 20, 'cuisse_l': 24, 'tibia_l': 14, 'dos_tete': 0},
              bras('p', 120, 140, 6), bras('l', 30, 10, 6), rot=6, x=16, y=1)),
    ]

    def vivant(nom, t):
        if nom.startswith('course'): return {'dos_tete': 0 + 6 * math.sin(4 * math.pi * t)}
        if nom == 'etourdi': return {'dos_tete': 0 * math.sin(2 * math.pi * t)}
        if nom in ('plongeon', 'a_terre'): return {'dos_tete': 0}
        if nom == 'lancer': return {'dos_tete': 0 if t < .3 else -6}
        return {}

    def bras_course(s, corps):
        # les longs bras de nain qui balancent comme un gorille
        return bras('p', 96 + 30 * s, 90 + 30 * s, corps), bras('l', 84 - 30 * s, 78 - 30 * s, corps)

    # (v3 : un nain aux petites jambes, foulée .7 ; ses longs bras balancent)
    ANIMS, TENIR = C.standard(bras, tenir=bras('l', 55, 5), jambes=.7, dash=DASH, attente=ATTENTE, vivant=vivant,
                              course_rot=8, bras_course=bras_course)
    for n in ('attente', 'attente_tenir'):
        ANIMS[n]['duree'] = 2.6
    A.visages_par_anim(ANIMS, {'attente': [(0, 'normale'), (.2, 'cri'), (.8, 'normale')],
                               'dash': [(0, 'cri')], 'lancer': [(0, 'cri')], 'charge': [(0, 'normale'), (.6, 'cri')],
                               'plongeon': [(0, 'cri')]})
    return ANIMS, TENIR
