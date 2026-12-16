# -*- coding: utf-8 -*-
# MARCO, tenue de l'acte 2 (Targon) : écharpe en fourrure de blaireau, biscotte-sceptre.
# La même fiche que hd_anim_marco.py (mêmes gestes), le dessin de hd_marco.py
# dans la tenue « targon ». Sortie : js/render/hd/donnees/marco_targon.js
import os
TENUE = 'targon'
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_marco.py'), encoding='utf-8').read(),
             'hd_anim_marco.py', 'exec'))
