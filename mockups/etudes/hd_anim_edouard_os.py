# -*- coding: utf-8 -*-
# EDOUARD, tenue de l'acte 3 (Ecopoint) : os de poulet dans l'armure, tendons à la place des chaînes.
# La même fiche que hd_anim_edouard.py (mêmes gestes), le dessin de
# hd_edouard.py dans la tenue « os ». Sortie : js/render/hd/donnees/edouard_os.js
import os
TENUE = 'os'
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_edouard.py'), encoding='utf-8').read(),
             'hd_anim_edouard.py', 'exec'))
