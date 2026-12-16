# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DU GUERRIER RAKKOR HD — lue par le moteur hd_anim.py.
# Son dessin : hd_rakkor.py, côté guerrier (casque-bol, bouclier dans le dos).
# Ses gestes : hd_rakkor_poses.py (la fierté du mont Targon, la charge à la lance).
import hd_anim_alphonse as A
import hd_rakkor, hd_rakkor_poses

bras = A.monter(globals(), 'rakkor:64x80:guerrier', hd_rakkor.Guerrier, visages=hd_rakkor.VISAGES,
                fantome={'couleur': '#5a8cff', 'force': .7, 'opacite': .4})
ANIMS, TENIR = hd_rakkor_poses.poses(bras, cheffe=False)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
