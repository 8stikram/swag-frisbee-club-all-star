# -*- coding: utf-8 -*-
# LE CANARD DE COURSE (ch. 7, la course de canards du casino), REPRISE C
# (19/12/2026, alliés paquet 3) : le même canard de bain jockey
# (hd_anim_canard_course.py, pas touché), même caoutchouc jaune, même bec
# orange, même dossard n° 7, même bombe rouge et blanche, mêmes gestes. Le
# design enrichi, lisible tout petit sur la piste :
#   - les LUNETTES DE COURSE remontées sur la bombe (verres bleus cerclés) ;
#   - le FOULARD de jockey rouge noué au cou, ses deux pans qui volent ;
#   - la CRAVACHE serrée sous l'aileron, sa claquette rouge ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
from hd_formes import ton, ellipse_pts as E


def details(D, nom):
    D.mat.setdefault('verre', ton('#e8faff', '#5ac8f0', '#2a90c8', '#1a5a8a', '#0a2440', separe=False))
    D.mat.setdefault('cuir', ton('#e8b888', '#8a5228', '#6a3a18', '#4a240c', '#200c02', seuils=(.3, .62, .88),
                                 groupe='cuir'))

    # ---- le foulard noué au cou, les deux pans qui volent derrière
    def foulard():
        D.poly([(25.4, 43.2), (32.4, 42.6), (33.0, 44.6), (26.0, 45.4)], 'rouge')
        D.poly([(26.4, 43.6), (21.6, 41.6), (20.6, 43.2), (25.8, 45.0)], 'rouge')
        D.poly([(26.0, 44.4), (22.0, 45.6), (22.6, 47.0), (26.6, 45.6)], 'rouge:shade')
        D.trait([(25.8, 43.4), (32.2, 42.8)], .4, 'rouge:hi')
    D.calque('Tête', 'Tête')
    foulard()
    # ---- les lunettes de course remontées sur la bombe
    D.trait([(25.6, 37.2), (31.0, 36.2)], .6, 'oeil')
    for (x, y, r) in ((32.0, 35.6, 1.3), (34.6, 36.0, 1.1)):
        D.poly(E(x, y, r + .4, r + .4, 12), 'oeil')
        D.poly(E(x, y, r, r, 12), 'verre')
        D.rect(x - r * .6, y - r * .6, x - r * .1, y - r * .1, 'verre:hi')

    # ---- la cravache sous l'aileron proche
    D.calque('Bras proche', 'Bras proche')
    D.trait([(22.6, 49.6), (13.0, 57.0)], .55, 'cuir')
    D.poly([(13.8, 56.2), (11.0, 58.4), (12.0, 59.6), (14.8, 57.4)], 'rouge')
    D.poly([(24.0, 47.0), (19.6, 47.6), (16.8, 50.6), (19.2, 51.4), (22.4, 51.0), (24.8, 49.4)], 'aileA')
    D.trait([(18.4, 50.0), (22.6, 48.6)], .3, 'aileA:shade')
    D.trait([(19.2, 49.0), (23.0, 47.8)], .3, 'aileA:hi')
    return D


S.bestiaire(sys.modules[__name__], 'canard_course', 'normale', 'canard_course_rc:64x80:normale', details,
            poids=.55, poids_tete=.8, contraste=1.45, ombre=.06, plafond=56, doux=('verre',))
NOM_JS = 'CANARD_COURSE_HD'
