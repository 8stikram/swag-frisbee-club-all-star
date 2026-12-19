# -*- coding: utf-8 -*-
# LE SBIRE TOON (ch. 8), REPRISE C (19/12/2026, sbires lot B) : le même sbire
# de dessin animé des années 30 (hd_anim_toon_sbire.py, pas touché), même
# corps en haricot noir à ventre blanc, même masque blanc, mêmes yeux en
# part de tarte, même chapeau mou gris, mêmes gants, mêmes gestes. Le style
# NOIR ET BLANC est gardé (gris, crème, noir seulement). Enrichi :
#   - la CULOTTE grise à DEUX GROS BOUTONS noirs ;
#   - la QUEUE en fil de caoutchouc, son pompon ;
#   - la fleur blanche au ruban du chapeau, les lacets blancs des chaussures ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E, ton


def details(D, nom):
    D.mat.setdefault('culotte', ton('#b0aea8', '#5a5854', '#45433f', '#302e2b', '#100f0e', seuils=(.26, .58, .86), groupe='culotte'))
    def queue():
        D.trait([(20.0, 40.6), (13.0, 42.6), (8.6, 40.0), (7.6, 35.4), (9.4, 32.6)], .9, 'corps')
        D.poly(E(9.8, 31.8, 1.6, 1.4, 10), 'corps')
        D.poly(E(9.4, 31.4, .5, .4, 6), 'corps:hi')
    MR.inserer(D, 'Corps', queue, derriere=True)

    def culotte():
        D.poly([(17.6, 39.0), (33.0, 37.4), (32.6, 42.0), (29.6, 44.8), (22.0, 45.0), (18.2, 43.0)], 'culotte')
        D.trait([(17.8, 39.2), (33.0, 37.6)], .5, 'culotte:hi')
        for (x, y) in ((21.4, 41.4), (29.8, 40.4)):
            D.poly(E(x, y, 1.3, 1.3, 10), 'oeil')
            D.poly(E(x - .3, y - .3, .5, .5, 6), 'blanc')
    MR.inserer(D, 'Corps', culotte)

    def chapeau():
        D.poly(E(30.4, 7.4, 1.2, 1.1, 10), 'blanc')
        D.poly(E(30.4, 7.4, .4, .4, 6), 'chapeau:deep')
    MR.inserer(D, 'Tête', chapeau)

    for c, x, y, m in (('Jambe lointaine', 29.4, 57.6, 'piedB'), ('Jambe proche', 21.6, 57.8, 'piedA')):
        def lacets(x=x, y=y):
            D.trait([(x + 1.0, y - 2.8), (x + 2.6, y - 3.2)], .4, 'blanc')
            D.trait([(x + 1.4, y - 2.0), (x + 3.0, y - 2.4)], .4, 'blanc')
        MR.inserer(D, c, lacets)
    return D


S.bestiaire(sys.modules[__name__], 'toon_sbire', 'normale', 'toon_sbire_rc:64x80:normale', details,
            poids=.5, poids_tete=.7, contraste=1.35, ombre=.04)
