# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE MARCO HD — lue par le moteur hd_anim.py.
# Son dessin : hd_marco.py (déjà rangé par pièce, monté par hd_anim_alphonse).
# Un Yordle tout petit (v3 du 16/12) : petites jambes (foulée .6).
# Ses gestes, ceux d'un NARCOLEPTIQUE :
#   - l'attente : il s'endort debout — la tête pique, les yeux se ferment,
#     un filet de bave et des « z » ; puis il sursaute, les yeux grands
#     ouverts, et ça recommence ;
#   - le dash : il S'ENDORT EN PLEIN ÉLAN — raide comme une planche, il bascule
#     en avant, glisse quelques pas les yeux fermés, puis se réveille en
#     sursaut et se rattrape, bras écartés ;
#   - en courant, le pistolet reste bas dans la main proche, le bras lointain
#     balance mollement ; sonné, il dort carrément.
import math
import hd_anim_commun as C
import hd_anim_alphonse as A
import hd_marco

# La tenue : celle de l'acte 1, sauf si une fiche de variante (hd_anim_marco_
# targon/soude/final.py) a posé TENUE avant de relire cette fiche.
TENUE = globals().get('TENUE', 'acte1')
_CLE = 'marco' if TENUE == 'acte1' else 'marco_' + TENUE
bras = A.monter(globals(), _CLE + ':64x80:debout', hd_marco.variante(TENUE), visages=hd_marco.VISAGES,
                fantome={'couleur': '#9cf53a', 'force': .7, 'opacite': .4}, nom_js=_CLE.upper() + '_HD')
P = C.pose

# s'endormir debout : la tête pique, les épaules tombent ; le sursaut
ATTENTE = [
    (0, P({})),
    (.22, P({'tete': 6}, decal={'torse': (0, 1)})),
    (.42, P({'tete': 9, 'torse': 2}, bras('p', 96), bras('l', 92), decal={'torse': (0, 1)}, y=1)),
    (.62, P({'tete': 12, 'torse': 3}, bras('p', 98), bras('l', 94), decal={'torse': (0, 2)}, y=1)),
    (.72, P({'tete': -8, 'torse': -3}, bras('p', 70, 40), bras('l', 60, 30), y=-2)),
    (.86, P({'tete': -2}, y=0)),
]


# le dash : la planche endormie, la glissade, le sursaut
def planche(rot, x, y):
    return P({'torse': 2, 'tete': 6, 'cuisse_p': -4, 'cuisse_l': 4, 'tibia_p': 4, 'tibia_l': 2},
             bras('p', 90, 90, rot), bras('l', 86, 86, rot), rot=rot, x=x, y=y)


DASH = [
    (0, P({'tete': 12, 'torse': 4}, bras('p', 100), bras('l', 96), y=1)),
    (.2, planche(38, 4, 0)),
    (.45, planche(64, 9, 4)),
    (.7, planche(58, 12, 3)),
    (1, P({'torse': -6, 'tete': -10, 'cuisse_p': -30, 'tibia_p': 40, 'cuisse_l': 26, 'tibia_l': 10},
          bras('p', 200, 220, -6), bras('l', -30, -20, -6), rot=-4, x=12, y=1)),
]


def bras_course(s, corps):
    # le pistolet reste bas, le bras lointain balance mollement
    return bras('p', 100 + 10 * s, 96 + 8 * s, corps), bras('l', 90 - 28 * s, 70 - 30 * s, corps)


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 60, 10), jambes=.6, dash=DASH, attente=ATTENTE,
                          course_rot=3, bras_course=bras_course, tete_course=-3)
for n in ('attente', 'attente_tenir'):
    ANIMS[n]['duree'] = 3.4
A.visages_par_anim(ANIMS, {
    'attente': [(0, 'normale'), (.36, 'dort'), (.7, 'reveil'), (.86, 'normale')],
    'attente_tenir': [(0, 'normale'), (.36, 'dort'), (.7, 'reveil'), (.86, 'normale')],
    'dash': [(0, 'normale'), (.15, 'dort'), (.9, 'reveil')],
    'etourdi': [(0, 'dort')],
    'a_terre': [(0, 'dort'), (.9, 'reveil')],
    'plongeon': [(0, 'reveil')],
})
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
