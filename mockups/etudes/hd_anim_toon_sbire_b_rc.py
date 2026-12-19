# -*- coding: utf-8 -*-
# LE SBIRE TOON B, le gentleman (ch. 8), REPRISE C (19/12/2026, sbires lot B) :
# le même sbire en habit (hd_anim_toon_sbire_b.py, pas touché), même
# haut-de-forme, même nœud papillon, même moustache en guidon, mêmes gestes.
# Le style NOIR ET BLANC est gardé. Enrichi :
#   - les BASQUES de l'habit en queue-de-pie, derrière ;
#   - la CANNE à pommeau blanc dans la main proche ;
#   - l'ŒILLET blanc à la boutonnière, la chaîne de montre ;
#   - le ruban du haut-de-forme et son reflet ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E


def details(D, nom):
    def basques():
        D.poly([(21.2, 35.6), (23.0, 37.4), (17.4, 47.4), (13.4, 49.4), (15.0, 45.0)], 'corps')
        D.trait([(21.0, 37.6), (16.0, 47.6)], .4, 'corps:hi')
    MR.inserer(D, 'Corps', basques, derriere=True)

    def habit():
        D.poly(E(22.6, 27.0, 1.3, 1.2, 10), 'blanc')                                          # l'œillet
        D.poly(E(22.6, 27.0, .4, .4, 6), 'chapeau')
        D.trait([(27.4, 33.0), (29.4, 35.4), (29.8, 37.6)], .4, 'chapeau:hi')                # la chaîne de montre
    MR.inserer(D, 'Corps', habit)

    def chapeau():
        D.trait([(21.2, 6.6), (31.0, 6.4)], .6, 'blanc')
        D.trait([(29.4, 1.4), (29.4, 5.6)], .5, 'chapeau:hi')
    MR.inserer(D, 'Tête', chapeau)

    def canne():
        D.trait([(15.6, 39.6), (14.0, 58.6)], 1.0, 'oeil')
        D.trait([(14.1, 57.4), (14.0, 58.8)], 1.1, 'blanc')
        D.trait([(15.6, 39.0), (16.4, 36.8), (18.2, 36.4), (18.8, 37.8)], 1.0, 'blanc')        # le pommeau en crosse
    MR.inserer(D, 'Bras proche', canne, derriere=True)
    return D


S.bestiaire(sys.modules[__name__], 'toon_sbire_b', 'normale', 'toon_sbire_b_rc:64x80:normale', details,
            poids=.5, poids_tete=.7, contraste=1.35, ombre=.04)
