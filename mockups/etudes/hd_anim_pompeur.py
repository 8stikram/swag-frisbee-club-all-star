# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE POMPEUR HD (clin d'œil du chapitre 4) — lue par hd_anim.py.
# Son dessin : hd_parodies.py ; ses gestes : hd_parodies_poses.py.
import hd_anim_alphonse as A
import hd_parodies, hd_parodies_poses

_D = hd_parodies.POMPEUR
bras = A.monter(globals(), 'pompeur:64x80:debout', _D, visages=_D.VISAGES,
                fantome={'couleur': '#e0262a', 'force': .6, 'opacite': .38})
ANIMS, TENIR = hd_parodies_poses.poses('pompeur', bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
