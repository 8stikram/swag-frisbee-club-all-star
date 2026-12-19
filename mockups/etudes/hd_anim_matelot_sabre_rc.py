# -*- coding: utf-8 -*-
# LE MATELOT AU SABRE, REPRISE C (19/12/2026, sbires lot A) : le même
# matelot-fusion (hd_anim_matelot_sabre.py, pas touché), même bandana rouge à
# pois, même cache-œil, même gilet noir, même jambe de bois, même sabre
# d'abordage, mêmes gestes. Le design enrichi :
#   - les PANS du bandana plus longs, qui flottent ;
#   - l'ANNEAU d'or à l'oreille ;
#   - le PISTOLET à silex glissé dans l'écharpe, bien en vue ;
#   - le gilet à boutons d'or, la botte à revers, le nœud et l'ourlet doré du
#     bandana ;
#   - la garde en coquille d'or du sabre, le cerclage de fer de la jambe de bois ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E
from hd_boss_c2 import trait_px

L = 64
TETE = (25.2, 15.2)


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    def jambe():
        D.trait([(19.4, 55.6), (21.2, 55.6)], .7, 'lame')
        D.trait([(19.6, 52.8), (21.4, 52.8)], .6, 'or')
    MR.inserer(D, 'Jambe proche', jambe)

    def botte():                                     # la botte à revers
        D.poly([(25.2, 51.6), (31.8, 51.4), (31.6, 54.2), (25.6, 54.4)], 'bois')
        D.trait([(25.4, 51.8), (31.6, 51.6)], .5, 'bois:hi')
        D.poly(E(28.4, 55.6, .7, .7, 8), 'or')
    MR.inserer(D, 'Jambe lointaine', botte)

    def gilet():                                     # les boutons du gilet, le pistolet
        for y in (25.0, 28.4, 31.8, 35.0):
            D.poly(E(23.6, y, .7, .7, 8), 'or')
            D.poly(E(27.6, y, .7, .7, 8), 'or')
        D.trait([(28.0, 37.4), (22.2, 43.0)], 1.4, 'lame')                                   # le canon
        D.trait([(27.6, 37.0), (22.6, 42.0)], .4, 'lame:hi')
        D.poly(E(22.2, 43.0, .8, .8, 8), 'or')                                               # la bouche
        D.poly([(27.0, 35.6), (29.4, 36.0), (31.6, 32.4), (30.6, 30.8), (28.6, 31.4)], 'bois')   # la crosse
        D.poly(E(30.8, 31.4, .9, .9, 8), 'or')                                               # le pommeau
        D.poly([(26.6, 36.2), (28.8, 35.8), (29.0, 37.6), (26.8, 38.0)], 'or')                # la platine
    MR.inserer(D, 'Corps', gilet)

    def pans():
        cx, cy = TETE
        D.poly([(cx - 5.8, cy - 3.6), (cx - 13.6, cy - 4.2), (cx - 15.6, cy - 1.6), (cx - 12.0, cy - 1.8),
                (cx - 6.0, cy - 1.6)], 'bandana')
        D.poly([(cx - 6.0, cy - 2.2), (cx - 11.4, cy + 2.6), (cx - 12.2, cy + 5.2), (cx - 9.0, cy + 2.8),
                (cx - 5.2, cy - .8)], 'bandana')
    MR.inserer(D, 'Tête', pans, derriere=True)

    def noeud():                                     # le nœud du bandana, l'ourlet, les pois de plus
        cx, cy = TETE
        D.poly(E(cx - 6.4, cy - 2.6, 1.6, 1.4, 12), 'bandana')
        D.trait([(cx - 6.0, cy - 2.2), (cx - 4.6, cy - 2.8), (cx + 1.0, cy - 4.6), (cx + 6.6, cy - 3.8)], .6, 'or')
        for (x, y) in ((cx - 4.0, cy - 4.4), (cx + 3.0, cy - 7.0), (cx - 10.4, cy - 3.6), (cx - 9.6, cy + 1.4)):
            D.poly(E(x, y, .5, .5, 8), 'bandana:hi')
    MR.inserer(D, 'Tête', noeud)
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    tp(D, [(cx - 3.4, cy + 3.2), (cx - 4.2, cy + 4.4), (cx - 3.4, cy + 5.4), (cx - 2.6, cy + 4.4)], .45, 'or')   # l'anneau

    def garde():
        D.poly([(14.6, 38.0), (17.2, 36.6), (19.8, 38.2), (19.4, 40.6), (16.4, 41.2), (14.4, 40.0)], 'or')
        D.poly(E(17.6, 37.8, 1.8, 1.7), 'brasA')
    MR.inserer(D, 'Bras proche', garde)
    return D


MR.monstre(sys.modules[__name__], 'matelot_sabre', 'matelot_sabre_rc:64x80:normale',
           (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
           visages=('crie',), details=details, poids=.5, poids_tete=.66, contraste=1.45, ombre=.06,
           metal=('or', 'lame'))
