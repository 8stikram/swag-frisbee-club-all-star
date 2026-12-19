# -*- coding: utf-8 -*-
# LE BONHOMME DE NEIGE GROGNON, REPRISE C (19/12/2026, sbires lot A) : le même
# bonhomme (hd_anim_bonhomme.py, pas touché), même haut-de-forme de travers,
# même écharpe rouge, mêmes bras en branche, mêmes gestes. Le design enrichi :
#   - une BRANCHE DE HOUX (feuilles vertes, baies rouges) au ruban du chapeau ;
#   - une BOULE DE NEIGE serrée dans la branche proche, prête à partir ;
#   - le pan de l'écharpe plus long, rayé, à franges ;
#   - la fissure de la grosse boule ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E, ton
from hd_boss_c2 import trait_px

L = 64


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    D.mat.setdefault('houx', ton('#b4f490', '#3aa04a', '#2a7a38', '#18522a', '#08200c', separe=False))

    D.calque('Boule', 'Boule')
    tp(D, [(17.0, 45.0), (18.6, 47.4), (17.8, 49.6)], .35, 'boule:shade', ('boule',))       # la fissure

    def pan():                                       # le pan plus long, rayé, à franges
        D.poly([(15.4, 39.6), (18.4, 40.0), (19.0, 44.6), (15.0, 44.8)], 'pan')
        D.poly([(15.3, 41.6), (18.6, 41.9), (18.7, 43.0), (15.2, 42.8)], 'rayure')
        for x in (15.6, 16.8, 18.0, 19.0):
            D.trait([(x, 44.6), (x - .2, 46.6)], .55, 'rayure')
    MR.inserer(D, 'Echarpe', pan)

    def tete():
        D.poly(E(21.6, 12.0, 2.2, 1.1, 12), 'houx')                                          # le houx
        D.poly(E(25.0, 11.6, 2.2, 1.1, 12), 'houx')
        for (x, y) in ((23.0, 13.0), (24.4, 13.4), (22.2, 13.8)):
            D.poly(E(x, y, .8, .8, 8), 'echarpe')
    MR.inserer(D, 'Tête', tete)
    D.calque('Tête', 'Tête')
    tp(D, [(19.8, 12.0), (23.4, 12.0)], .3, 'houx:deep', ('houx',))                         # la nervure des feuilles
    tp(D, [(23.2, 11.6), (26.8, 11.6)], .3, 'houx:deep', ('houx',))

    def boule_neige():                              # la boule de neige serrée dans la branche
        D.poly(E(9.0, 43.4, 3.3, 3.1, 18), 'tete')
        D.trait([(10.6, 41.4), (8.0, 41.6)], .6, 'brancheA')
        D.trait([(10.6, 41.4), (11.6, 44.4)], .6, 'brancheA')
    MR.inserer(D, 'Bras proche', boule_neige)
    return D


S.bestiaire(sys.modules[__name__], 'bonhomme', 'grogne', 'bonhomme_rc:64x80:grogne', details,
            poids=.45, poids_tete=.62, contraste=1.45, ombre=.06, doux=('boule', 'ventre', 'tete'))
