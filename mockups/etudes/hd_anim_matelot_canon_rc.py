# -*- coding: utf-8 -*-
# LE MATELOT AU TROMBLON, REPRISE C (19/12/2026, sbires lot A) : le même
# matelot-fusion (hd_anim_matelot_canon.py, pas touché), même tricorne, même
# barbe noire, même manteau violet, même bras gris recousu, même tromblon,
# mêmes gestes. Le design enrichi :
#   - la grande PLUME rouge du tricorne et sa TÊTE DE MORT blanche ;
#   - l'ÉPAULETTE d'or à franges ;
#   - les BASQUES du manteau évasées, ourlées d'or ;
#   - les bagues de laiton du tromblon ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E
from hd_boss_c2 import trait_px

L = 64
TETE = (24.8, 19.0)


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def details(D, nom):
    def basques():
        D.poly([(15.6, 38.0), (19.8, 40.0), (17.4, 49.4), (11.0, 50.8), (12.4, 45.6)], 'manteau')
        D.trait([(11.2, 50.6), (17.2, 49.2)], .8, 'or')
    MR.inserer(D, 'Corps', basques, derriere=True)

    def plume():
        cx, cy = TETE
        D.poly([(cx - 4.6, cy - 8.4), (cx - 9.4, cy - 12.2), (cx - 14.0, cy - 12.6), (cx - 16.4, cy - 10.4),
                (cx - 12.6, cy - 10.4), (cx - 9.0, cy - 8.4), (cx - 5.6, cy - 6.4)], 'revers')
        D.trait([(cx - 5.0, cy - 7.4), (cx - 13.6, cy - 11.2)], .4, 'revers:deep')
    MR.inserer(D, 'Tête', plume, derriere=True)
    D.calque('Tête', 'Tête')
    D.motif(L, 34, 13, [" www ", "wkwkw", "wwwww", " w w "], {'w': 'blanc', 'k': 'oeil'})       # la tête de mort

    def epaulette():
        D.poly([(15.0, 26.6), (21.6, 25.8), (22.4, 27.8), (14.8, 28.8)], 'or')
        for x in (15.4, 17.2, 19.0):
            D.trait([(x, 28.6), (x - .2, 30.4)], .5, 'or')
    MR.inserer(D, 'Bras proche', epaulette)
    D.calque('Bras proche', 'Bras proche')
    for x in (22.4, 26.6):                                                                    # les bagues du tromblon
        tp(D, [(x, 35.2), (x, 37.0)], .5, 'laiton:hi', ('canon',))
    return D


MR.monstre(sys.modules[__name__], 'matelot_canon', 'matelot_canon_rc:64x80:normale',
           (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
           visages=('crie',), details=details, poids=.5, poids_tete=.66, contraste=1.45, ombre=.06,
           metal=('or', 'laiton', 'crochet'))
