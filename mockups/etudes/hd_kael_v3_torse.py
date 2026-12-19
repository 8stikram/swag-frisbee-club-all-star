# -*- coding: utf-8 -*-
# KAEL UMBRA v3, FORME TORSE NU (avant sa transformation) : le C complet,
# le sabre brandi droit, le visage choisi (V1 corrigé, plus viril). Tout est dans hd_kael_v3.py.
from hd_kael_v3 import BASE, TOILE, RAMPES, AURA, dessin_torse

NOM = 'Kael v3 · torse nu'
VISAGE = 3


def dessin():
    return dessin_torse(VISAGE)
