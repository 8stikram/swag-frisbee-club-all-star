# -*- coding: utf-8 -*-
# LE FANTÔME ROND (ch. 8), REPRISE C (19/12/2026, sbires lot B) : le même
# fantôme violet de labyrinthe d'arcade (hd_anim_fantome_rond.py, pas touché),
# même dôme, mêmes festons, mêmes grands yeux, même bouche cousue de fil d'or,
# mêmes gestes. Style cartoon gardé. Enrichi :
#   - le BOULET et sa chaîne au bras proche (le fantôme enchaîné) ;
#   - les sourcils, les joues roses, le reflet du dôme en deux taches ;
#   - un ventre plus clair, le fil d'or qui ourle les festons ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E, ton
from hd_boss_c2 import trait_px

L = 64
CX = 25.0


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    D.mat.setdefault('fer', ton('#d8dcea', '#7a7f94', '#5a5e70', '#3c3f4e', '#121318', seuils=(.3, .6, .86), groupe='fer'))
    D.mat.setdefault('joue', ton('#ffd0f0', '#ff8ad0', '#e060b0', '#a03a80', '#40102e', separe=False))

    def bas():                                       # le fil d'or qui ourle les festons
        for k in range(4):
            x = CX - 9.0 + 4.5 * k + 2.25
            D.trait([(x - 1.6, 54.0), (x, 56.0), (x + 1.6, 54.0)], .45, 'fil')
    MR.inserer(D, 'Bas', bas)

    def corps():
        D.poly(E(CX + 1.0, 45.0, 5.6, 3.4, 20), 'corps:hi')                                  # le ventre plus clair
        D.poly(E(CX - 6.0, 37.6, 1.0, .8, 8), 'blanc')                                       # le second reflet
    MR.inserer(D, 'Corps', corps)

    def tete():
        D.poly(E(CX - 3.6, 43.0, 1.6, 1.0, 10), 'joue')
        D.poly(E(CX + 7.6, 42.8, 1.2, .9, 10), 'joue')
        D.trait([(CX - 2.8, 33.6), (CX + 1.0, 34.6)], .8, 'bouche')                           # les sourcils
        D.trait([(CX + 3.6, 34.6), (CX + 7.0, 33.4)], .8, 'bouche')
    MR.inserer(D, 'Tête', tete)

    def boulet():                                    # la chaîne et le boulet
        for k in range(4):
            D.poly(E(15.0 - k * .9, 48.8 + k * 1.8, 1.0, 1.2, 8), 'fer')
        D.poly(E(11.0, 56.4, 2.8, 2.8, 18), 'fer')
        D.poly(E(10.2, 55.4, .8, .7, 8), 'fer:hi')
        D.trait([(13.4, 46.0), (18.6, 46.0)], .9, 'fer')                                      # le bracelet
    MR.inserer(D, 'Bras proche', boulet, derriere=True)
    return D


S.bestiaire(sys.modules[__name__], 'fantome_rond', 'normale', 'fantome_rond_rc:64x80:normale', details,
            poids=.45, poids_tete=.65, contraste=1.4, ombre=.05, metal=('fer',), doux=('corps', 'bas'))
