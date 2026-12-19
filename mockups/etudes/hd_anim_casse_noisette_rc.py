# -*- coding: utf-8 -*-
# LE CASSE-NOISETTE, REPRISE C (19/12/2026, sbires lot A) : le même soldat de
# bois raide (hd_anim_casse_noisette.py, pas touché), même haut chapeau noir à
# couronne, même veste rouge à plastron d'or, même mâchoire, mêmes gestes. Le
# design enrichi :
#   - le LEVIER noir à pommeau d'or dans son dos (c'est un casse-noisette !) ;
#   - le SABRE au fourreau noir et or qui pend à la hanche ;
#   - les BRANDEBOURGS d'or sur la veste, la médaille au ruban ;
#   - le liseré d'or des bottes, la couronne à trois gemmes ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E
from hd_boss_c2 import trait_px

L = 64


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    def bottes(x, m):
        def f():
            D.trait([(x - 2.4, 51.8), (x + 2.4, 51.8)], .8, 'boucle')
        return f
    MR.inserer(D, 'Jambe lointaine', bottes(27.8, 'botteB'))
    MR.inserer(D, 'Jambe proche', bottes(21.4, 'botteA'))

    def dos():                                       # le fourreau du sabre
        D.poly([(17.4, 40.8), (19.4, 42.2), (10.4, 54.2), (8.6, 53.2)], 'chapeau')
        D.trait([(18.4, 41.6), (9.8, 53.4)], .4, 'chapeau:hi')
        D.poly([(10.4, 51.6), (11.8, 52.6), (10.4, 54.4), (8.4, 53.4)], 'boucle')
        D.poly([(15.6, 42.6), (17.8, 44.0), (16.8, 45.6), (14.6, 44.2)], 'boucle')
    MR.inserer(D, 'Corps', dos, derriere=True)

    def levier():                                    # le levier dans le dos
        D.poly([(17.4, 20.8), (19.8, 22.0), (11.8, 32.6), (9.6, 31.4)], 'chapeau')
        D.poly(E(10.2, 32.4, 2.0, 1.7, 14), 'boucle')
        D.trait([(17.8, 21.6), (10.6, 31.2)], .4, 'chapeau:hi')
    MR.inserer(D, 'Tête', levier, derriere=True)

    def veste():                                     # les brandebourgs, la médaille
        for y in (28.6, 31.6, 34.6):
            D.trait([(30.8, y), (34.0, y)], .7, 'epaul')
            D.poly(E(34.0, y, .6, .6, 8), 'epaul')
        D.poly([(31.0, 27.0), (32.4, 27.0), (32.2, 29.0), (31.2, 29.0)], 'gemme')
        D.poly(E(31.7, 29.9, 1.0, 1.0, 10), 'boucle')
    MR.inserer(D, 'Corps', veste)

    def couronne():
        D.poly(E(25.6, 11.6, .7, .7, 8), 'gemme')
        D.trait([(19.0, 13.2), (33.0, 13.0)], .5, 'couronne:hi')
    MR.inserer(D, 'Tête', couronne)
    D.calque('Tête', 'Tête')
    tp(D, [(20.4, 12.4), (20.8, 3.0)], .3, 'chapeau:hi', ('chapeau',))                        # l'arête éclairée
    return D


S.bestiaire(sys.modules[__name__], 'casse_noisette', 'raide', 'casse_noisette_rc:64x80:raide', details,
            poids=.5, poids_tete=.7, contraste=1.45, ombre=.06, metal=('boucle', 'couronne', 'epaul', 'bouton'))
