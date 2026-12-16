# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION D'EDOUARD EN ARMURE DE POULET FRIT — lue par hd_anim.py.
# Son dessin : hd_edouard.py, côté « poulet » (l'armure épique en os de poulet
# pané par-dessus sa tenue). Ses gestes : les mêmes que sa tenue de rue
# (hd_edouard_poses.py).
import hd_anim_alphonse as A
import hd_edouard, hd_edouard_poses

bras = A.monter(globals(), 'edouard_poulet:64x80:armure', hd_edouard.Poulet, visages=hd_edouard.VISAGES,
                fantome={'couleur': '#eaa83a', 'force': .7, 'opacite': .42})
ANIMS, TENIR = hd_edouard_poses.poses(bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
