# -*- coding: utf-8 -*-
# ALBERTO, tenue de l'acte 2 (Targon) : + la cage du Projet Alphonse en bandoulière.
# La même fiche que hd_anim_alberto.py (mêmes gestes), le dessin de
# hd_alberto.py dans la tenue « targon ». Sortie : js/render/hd/donnees/alberto_targon.js
import os
TENUE = 'targon'
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_alberto.py'), encoding='utf-8').read(),
             'hd_anim_alberto.py', 'exec'))
