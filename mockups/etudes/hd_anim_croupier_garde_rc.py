# -*- coding: utf-8 -*-
# LE CROUPIER-GARDE (ch. 7, le casino), REPRISE C (19/12/2026, sbires lot B) :
# le même croupier (hd_anim_croupier_garde.py, pas touché), même visière
# verte, même raie gominée, même fine moustache, même gilet rouge, même nœud
# papillon, mêmes gestes. Le design enrichi :
#   - l'OREILLETTE de garde et son fil tire-bouchon ;
#   - le BADGE doré sur le gilet ;
#   - la MATRAQUE noire à la ceinture ;
#   - les cartes en ÉVENTAIL (as de cœur, de pique) ; la PILE de jetons ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E
from hd_boss_c2 import trait_px

L = 64


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    def jetons():                                    # la pile de jetons
        for k, m in enumerate(('noeud', 'jeton', 'cartes')):
            y = 37.0 - 1.3 * k
            D.poly(E(36.6, y, 1.9, .9, 12), m)
            D.rect(35.8, y - .3, 37.4, y + .3, 'cartes' if m != 'cartes' else 'jeton')
    MR.inserer(D, 'Jeton', jetons)

    def corps():
        D.trait([(31.4, 36.6), (33.6, 46.0)], 1.2, 'noeud')                                    # la matraque
        D.trait([(31.2, 36.6), (32.6, 42.0)], .35, 'cheveux:hi')
        D.poly([(28.2, 26.4), (31.4, 26.2), (31.4, 28.0), (28.2, 28.2)], 'bouton')            # le badge
    MR.inserer(D, 'Corps', corps)
    D.calque('Corps', 'Corps')
    tp(D, [(28.8, 27.2), (30.8, 27.1)], .3, 'noeud', ('bouton',))

    def oreillette():
        D.poly(E(21.4, 15.2, .9, 1.0, 8), 'noeud')
    MR.inserer(D, 'Tête', oreillette)
    D.calque('Tête', 'Tête')
    tp(D, [(21.2, 16.0), (20.6, 17.4), (21.6, 18.4), (20.6, 19.6), (21.6, 20.6), (21.0, 22.2)], .35, 'noeud')

    def cartes():                                    # l'éventail de cartes
        for (a, b, c, d), pip in ((((11.4, 40.6), (14.6, 39.0), (16.8, 43.4), (13.6, 45.0)), 'jeton'),
                                  (((14.2, 40.4), (17.8, 40.2), (18.4, 45.0), (14.8, 45.2)), 'noeud')):
            D.poly([a, b, c, d], 'cartes')
            cx, cy = (a[0] + c[0]) / 2, (a[1] + c[1]) / 2
            D.poly(E(cx, cy - .2, .8, .8, 8), pip)
    MR.inserer(D, 'Cartes', cartes, derriere=True)
    D.calque('Cartes', 'Cartes')
    D.poly(E(16.4, 40.4, 1.7, 1.4), 'mainA')
    return D


S.bestiaire(sys.modules[__name__], 'croupier_garde', 'normale', 'croupier_garde_rc:64x80:normale', details,
            poids=.5, poids_tete=.7, contraste=1.45, ombre=.06, metal=('bouton',))
