# -*- coding: utf-8 -*-
# LE JOUEUR DE LASER-GAME (ch. 6), REPRISE C (19/12/2026, sbires lot B) : le
# même zombie du laser-game (hd_anim_joueur_laser.py, pas touché), même gilet
# à capteurs rouges, même bandeau-capteur, mêmes yeux rouges, même pistolet
# laser, mêmes gestes. Le design enrichi :
#   - l'ANTENNE du gilet dans le dos, sa diode rouge ;
#   - les ÉPAULIÈRES à capteur ;
#   - le CÂBLE spiralé du pistolet au gilet ;
#   - le pistolet plus chargé : la rainure lumineuse, le viseur ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E
from hd_boss_c2 import trait_px

L = 64


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    def antenne():
        D.trait([(20.4, 26.0), (17.4, 14.6)], .7, 'pisto')
        D.poly(E(17.2, 14.0, 1.2, 1.2, 10), 'lueur')
        D.poly(E(17.2, 14.0, .6, .6, 8), 'capteur')
    MR.inserer(D, 'Corps', antenne, derriere=True)

    def epaulieres():
        D.poly(E(31.8, 24.6, 2.6, 1.6, 14), 'gilet')
        D.poly(E(31.8, 24.2, .9, .8, 8), 'capteur')
    MR.inserer(D, 'Corps', epaulieres)

    def pistolet():
        D.trait([(15.4, 41.0), (13.4, 43.0), (15.6, 44.4), (13.6, 45.8), (16.0, 47.0), (18.6, 44.0)], .4, 'pisto:deep')
        D.trait([(17.4, 40.2), (21.6, 44.6)], .4, 'lueur')                                   # la rainure lumineuse
        D.poly([(18.4, 39.2), (20.2, 39.8), (20.0, 41.0), (18.2, 40.6)], 'pistoF')            # le viseur
        D.poly(E(18.6, 26.6, 2.8, 1.8, 14), 'gilet')                                          # l'épaulière proche
        D.poly(E(18.4, 26.2, .9, .8, 8), 'capteur')
    MR.inserer(D, 'Bras proche', pistolet)
    return D


S.bestiaire(sys.modules[__name__], 'joueur_laser', 'normale', 'joueur_laser_rc:64x80:normale', details,
            poids=.5, poids_tete=.7, contraste=1.45, ombre=.06, metal=('pisto', 'pistoF'))
