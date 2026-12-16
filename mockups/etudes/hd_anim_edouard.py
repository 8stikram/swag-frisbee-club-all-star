# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION D'EDOUARD HD — lue par le moteur hd_anim.py.
# Son dessin : hd_edouard.py (le nain en armure « Street Cred 2000 », v3). Ses gestes : hd_edouard_poses.py
# (il harangue la foule, la glissade de manif).
import hd_anim_alphonse as A
import hd_edouard, hd_edouard_poses

# La tenue : celle de l'acte 1, sauf si une fiche de variante (hd_anim_edouard_
# bave/os.py) a posé TENUE avant de relire cette fiche.
TENUE = globals().get('TENUE', 'acte1')
_CLE = 'edouard' if TENUE == 'acte1' else 'edouard_' + TENUE
bras = A.monter(globals(), _CLE + ':64x80:debout', hd_edouard.variante(TENUE), visages=hd_edouard.VISAGES,
                fantome={'couleur': '#4ae05a', 'force': .7, 'opacite': .4}, nom_js=_CLE.upper() + '_HD')
ANIMS, TENIR = hd_edouard_poses.poses(bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
