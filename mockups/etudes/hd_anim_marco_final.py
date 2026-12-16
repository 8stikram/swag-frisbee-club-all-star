# -*- coding: utf-8 -*-
# MARCO, tenue de l'acte 4 : lunettes soudées, baggy déchiré aux genoux, poche qui luit.
# La même fiche que hd_anim_marco.py (mêmes gestes), le dessin de hd_marco.py
# dans la tenue « final ». Sortie : js/render/hd/donnees/marco_final.js
import os
TENUE = 'final'
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_marco.py'), encoding='utf-8').read(),
             'hd_anim_marco.py', 'exec'))
