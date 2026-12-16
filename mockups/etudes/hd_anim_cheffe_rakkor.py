# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE LA CHEFFE RAKKOR HD — lue par le moteur hd_anim.py.
# Son dessin : hd_rakkor.py, côté cheffe (casque à cimier, cape à
# constellation, astrolabe), un peu plus GRANDE que ses guerriers.
# Ses gestes : hd_rakkor_poses.py (la fierté du mont Targon, la charge à la lance).
import hd_anim_alphonse as A
import hd_rakkor, hd_rakkor_poses

bras = A.monter(globals(), 'cheffe_rakkor:64x80:cheffe', hd_rakkor, visages=hd_rakkor.VISAGES,
                fantome={'couleur': '#f2c640', 'force': .7, 'opacite': .42}, echelle=1.18)   # 1 m 90 : plus grande que tout le monde
ANIMS, TENIR = hd_rakkor_poses.poses(bras, cheffe=True)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
