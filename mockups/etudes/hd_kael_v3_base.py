# -*- coding: utf-8 -*-
# KAEL UMBRA v3, FORME DE BASE : le bas du C, le haut du A, le sabre brandi
# droit, le visage choisi (V1 corrigé, plus viril). Tout est dans hd_kael_v3.py.
from hd_kael_v3 import BASE, TOILE, RAMPES, AURA, dessin_base

NOM = 'Kael v3 · forme de base'
VISAGE = 3


def dessin():
    return dessin_base(VISAGE)
