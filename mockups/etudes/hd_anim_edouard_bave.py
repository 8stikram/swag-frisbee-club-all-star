# -*- coding: utf-8 -*-
# EDOUARD, tenue de l'acte 2 (Targon) : bave de blaireau et graisse de poulet sur l'armure.
# La même fiche que hd_anim_edouard.py (mêmes gestes), le dessin de
# hd_edouard.py dans la tenue « bave ». Sortie : js/render/hd/donnees/edouard_bave.js
import os
TENUE = 'bave'
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_edouard.py'), encoding='utf-8').read(),
             'hd_anim_edouard.py', 'exec'))
