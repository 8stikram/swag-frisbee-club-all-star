# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE MRFEAST HD (clin d'œil du chapitre 4) — lue par hd_anim.py.
# Son dessin : hd_parodies.py ; ses gestes : hd_parodies_poses.py.
import hd_anim_alphonse as A
import hd_parodies, hd_parodies_poses

_D = hd_parodies.MRFEAST
bras = A.monter(globals(), 'mrfeast:64x80:debout', _D, visages=_D.VISAGES,
                fantome={'couleur': '#2a7ae8', 'force': .6, 'opacite': .38})
ANIMS, TENIR = hd_parodies_poses.poses('mrfeast', bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
