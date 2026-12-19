# -*- coding: utf-8 -*-
# LE FANTÔME ROND B, le cyclope au melon (ch. 8), REPRISE C (19/12/2026,
# sbires lot B) : le même fantôme turquoise (hd_anim_fantome_rond_b.py, pas
# touché), même œil unique, même petit melon, mêmes festons, mêmes gestes.
# Style cartoon gardé. Enrichi en fantôme DANDY :
#   - le MONOCLE cerclé d'or et sa chaînette ;
#   - le NŒUD PAPILLON rouge ;
#   - le melon à ruban et sa petite plume, le sourcil ;
#   - un ventre plus clair ;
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
    D.mat.setdefault('noeud', ton('#ffa0a0', '#e02a3a', '#ac1428', '#720a1a', '#34040c', seuils=(.3, .6, .86), groupe='noeud'))
    D.mat.setdefault('dore', ton('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02', separe=False))

    def corps():
        D.poly(E(CX + 1.0, 46.2, 5.0, 2.0, 20), 'corps:hi')                                  # le ventre plus clair
        D.poly([(CX - 2.0, 45.0), (CX + 1.0, 46.4), (CX - 2.0, 47.8)], 'noeud')               # le nœud papillon
        D.poly([(CX + 4.0, 45.0), (CX + 1.0, 46.4), (CX + 4.0, 47.8)], 'noeud')
        D.poly(E(CX + 1.0, 46.4, .8, .8, 8), 'noeud')
    MR.inserer(D, 'Corps', corps)

    def tete():
        D.poly(E(CX + 2.6, 37.4, 4.4, 4.6, 24), 'dore')                                       # le monocle
        D.poly(E(CX + 2.6, 37.4, 3.7, 3.9, 24), 'blanc')
        D.poly(E(CX + 3.8, 38.0, 2.0, 2.2), 'iris')
        D.poly(E(CX + 4.0, 38.2, .9, 1.0, 8), 'bouche')
        D.rect(CX + 3.0, 36.6, CX + 3.6, 37.2, 'blanc:hi')
        D.trait([(CX + 6.8, 39.4), (CX + 8.2, 43.6), (CX + 6.0, 46.0)], .35, 'dore')          # la chaînette
        D.trait([(CX - .8, 32.4), (CX + 5.6, 32.0)], .8, 'chapeau')                           # le sourcil
        D.trait([(CX - 4.0, 29.4), (CX + 2.6, 28.4)], .9, 'noeud')                            # le ruban du melon
        D.poly([(CX - 3.6, 29.0), (CX - 6.8, 24.4), (CX - 5.0, 24.8), (CX - 2.6, 28.4)], 'dore')  # la plume
    MR.inserer(D, 'Tête', tete)
    return D


S.bestiaire(sys.modules[__name__], 'fantome_rond_b', 'normale', 'fantome_rond_b_rc:64x80:normale', details,
            poids=.45, poids_tete=.65, contraste=1.4, ombre=.05, metal=('dore',), doux=('corps', 'bas'))
