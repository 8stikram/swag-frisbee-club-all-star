# -*- coding: utf-8 -*-
# ALBERTO, tenue de l'acte 4 : la cape en lambeaux, le visage lisse sans piercing.
# La même fiche que hd_anim_alberto.py (mêmes gestes), le dessin de
# hd_alberto.py dans la tenue « beau ». Sortie : js/render/hd/donnees/alberto_beau.js
import os
TENUE = 'beau'
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_alberto.py'), encoding='utf-8').read(),
             'hd_anim_alberto.py', 'exec'))
