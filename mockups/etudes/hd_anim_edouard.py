# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION D'EDOUARD HD — lue par le moteur hd_anim.py.
# Son dessin : hd_edouard.py (la tenue de rue). Ses gestes : hd_edouard_poses.py
# (il harangue la foule, la glissade de manif).
import hd_anim_alphonse as A
import hd_edouard, hd_edouard_poses

bras = A.monter(globals(), 'edouard:64x80:debout', hd_edouard, visages=hd_edouard.VISAGES,
                fantome={'couleur': '#4ae05a', 'force': .7, 'opacite': .4})
ANIMS, TENIR = hd_edouard_poses.poses(bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
