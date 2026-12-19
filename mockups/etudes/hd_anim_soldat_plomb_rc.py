# -*- coding: utf-8 -*-
# LE SOLDAT DE PLOMB, REPRISE C (19/12/2026, sbires lot A) : le même soldat
# mécanique (hd_anim_soldat_plomb.py, pas touché), même shako rouge à plaque
# d'or, même veste à brandebourgs, même pantalon bleu, même fusil à baïonnette,
# même clé dans le dos, mêmes gestes. Le design enrichi :
#   - le PLUMET blanc à pointe rouge dressé sur le côté du shako ;
#   - les BASQUES de l'habit à revers blancs, derrière ;
#   - la GIBERNE noire à l'insigne d'or sur la hanche ;
#   - la BRETELLE blanche du fusil ; la clé remontoir plus grosse, ouvragée ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E
from hd_boss_c2 import trait_px

L = 64


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    def bretelle():                                  # la bretelle du fusil
        D.trait([(36.0, 23.0), (37.8, 31.0), (38.0, 38.0), (36.8, 44.0)], 1.1, 'ceinture')
    MR.inserer(D, 'Bras lointain', bretelle, derriere=True)

    def dos():                                       # la clé plus grosse, les basques
        D.poly([(6.2, 26.0), (11.2, 29.4), (11.2, 33.0), (6.2, 36.0), (4.6, 31.0)], 'clef')
        D.poly(E(7.6, 31.0, .9, 1.8, 10), 'clef:deep')
        D.poly([(17.4, 38.0), (21.0, 38.4), (19.4, 46.4), (15.8, 48.6), (14.2, 47.4)], 'veste')
        D.poly([(16.4, 44.6), (18.8, 44.2), (16.8, 47.8), (15.2, 47.6)], 'ceinture')
    MR.inserer(D, 'Corps', dos, derriere=True)

    def hanche():                                    # la giberne
        D.poly([(29.0, 40.0), (32.8, 39.8), (33.0, 44.4), (29.2, 44.6)], 'visiere')
        D.poly(E(31.0, 42.2, .9, .9, 8), 'boucle')
    MR.inserer(D, 'Corps', hanche)
    D.calque('Corps', 'Corps')
    tp(D, [(11.6, 30.4), (11.6, 32.0)], .5, 'clef:hi', ('clef',))                            # la bague de la tige

    def plumet():
        D.poly([(18.2, 12.0), (21.0, 11.6), (21.0, 4.6), (19.4, .6), (17.4, 3.6)], 'pompon')
        D.poly([(17.4, 3.8), (19.4, .2), (21.2, 3.0), (21.0, 5.4), (17.6, 5.6)], 'shako')
    MR.inserer(D, 'Tête', plumet)
    D.calque('Tête', 'Tête')
    tp(D, [(19.6, 5.8), (19.8, 11.0)], .3, 'pompon:shade', ('pompon',))
    return D


S.bestiaire(sys.modules[__name__], 'soldat_plomb', 'fixe', 'soldat_plomb_rc:64x80:fixe', details,
            poids=.5, poids_tete=.7, contraste=1.45, ombre=.06,
            metal=('clef', 'plaque', 'epaul', 'boucle', 'brande', 'canon', 'baio', 'visiere'))
