# -*- coding: utf-8 -*-
# LE MATELOT COSTAUD, REPRISE C (19/12/2026, sbires lot A) : le même
# matelot-fusion (hd_anim_matelot_costaud.py, pas touché), même tonneau en
# marinière, même crâne recousu, même gros bras d'ogre au bracelet de fer,
# mêmes gestes. Le design enrichi :
#   - une grosse ANCRE d'acier clair (reflet) qui pend au bout de la chaîne du poing ;
#   - l'ancre tatouée sur le biceps ;
#   - les BRETELLES noires sur la marinière, le COUTEAU passé à la ceinture ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E, ton
from hd_boss_c2 import trait_px

L = 64


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    D.mat.setdefault('acier', ton('#ffffff', '#c8d0dc', '#9aa4b6', '#6a7488', '#262c38', seuils=(.3, .6, .86), groupe='acier'))
    def corps():
        for (x0, x1) in ((19.6, 20.4), (30.8, 30.0)):                                         # les bretelles
            D.trait([(x0, 25.6), (x1, 42.0)], 1.8, 'ceinture')
        D.poly([(32.6, 37.6), (34.8, 37.2), (35.0, 41.4), (32.8, 41.6)], 'or')                # le manche du couteau
        D.poly([(32.6, 41.4), (35.2, 41.2), (34.2, 47.4), (32.8, 46.0)], 'blanc')              # la lame
    MR.inserer(D, 'Corps', corps)
    D.calque('Corps', 'Corps')
    tp(D, [(30.0, 26.0), (29.4, 41.6)], .35, 'ceinture:hi', ('ceinture',))
    tp(D, [(19.0, 26.0), (19.8, 41.6)], .35, 'ceinture:hi', ('ceinture',))

    def ancre():
        D.trait([(7.8, 46.4), (7.2, 48.6)], 1.0, 'acier')                                      # la chaîne
        D.poly(E(7.2, 49.6, 1.5, 1.5, 12), 'acier')                                           # l'anneau
        D.trait([(7.2, 51.0), (7.2, 58.4)], 2.0, 'acier')                                     # la verge
        D.trait([(3.6, 52.8), (10.8, 52.8)], 1.7, 'acier')                                    # le jas
        D.trait([(1.6, 54.8), (2.8, 57.8), (7.2, 59.2), (11.6, 57.8), (12.8, 54.8)], 1.9, 'acier')   # les bras
        D.poly([(0.2, 55.8), (1.6, 52.8), (3.8, 55.8)], 'acier')                                # les pattes
        D.poly([(10.6, 55.8), (12.8, 52.8), (14.2, 55.8)], 'acier')
    MR.inserer(D, 'Bras proche', ancre)
    D.calque('Bras proche', 'Bras proche')
    tp(D, [(6.6, 51.4), (6.6, 57.0)], .45, 'blanc:hi', ('acier',))                           # le reflet du métal
    tp(D, [(3.8, 52.4), (6.0, 52.4)], .4, 'blanc:hi', ('acier',))
    tp(D, [(2.2, 56.6), (5.4, 58.4)], .4, 'blanc:hi', ('acier',))
    D.motif(L, 15, 43, [" x ", "xxx", " x ", "x x", " x "], {'x': 'jambeA:shade'}, sur=('brasA',))   # le tatouage
    return D


MR.monstre(sys.modules[__name__], 'matelot_costaud', 'matelot_costaud_rc:64x80:normale',
           (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
           visages=('crie',), details=details, poids=.5, poids_tete=.66, contraste=1.45, ombre=.06,
           metal=('or', 'fer', 'botte', 'blanc', 'acier'))
