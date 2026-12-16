# -*- coding: utf-8 -*-
# MARCO, tenue de l'acte 3 (Ecopoint) : lunettes soudées, peau violette, flocon brûlé.
# La même fiche que hd_anim_marco.py (mêmes gestes), le dessin de hd_marco.py
# dans la tenue « soude ». Sortie : js/render/hd/donnees/marco_soude.js
import os
TENUE = 'soude'
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_marco.py'), encoding='utf-8').read(),
             'hd_anim_marco.py', 'exec'))
