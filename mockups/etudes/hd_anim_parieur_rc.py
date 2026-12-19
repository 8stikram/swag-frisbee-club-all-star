# -*- coding: utf-8 -*-
# LE PARIEUR (ch. 7, le casino), REPRISE C (19/12/2026, sbires lot B) : le même
# joueur ruiné (hd_anim_parieur.py, pas touché), même costume violet brillant
# trop grand, mêmes chaînes en or, mêmes cheveux en bataille, mêmes yeux fous,
# mêmes tickets, mêmes gestes. Le design enrichi :
#   - les LUNETTES DE SOLEIL relevées sur la tête ;
#   - le TRÈFLE À QUATRE FEUILLES épinglé au revers ;
#   - la MONTRE en or et la chevalière ;
#   - la pochette de tickets au veston, les chaussures bicolores ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E, ton


def details(D, nom):
    D.mat.setdefault('trefle', ton('#c8ffb0', '#3ac04a', '#2a8a36', '#185a22', '#06200a', separe=False))

    def tete():                                      # les lunettes relevées
        for (x0, x1) in ((21.0, 25.2), (26.4, 30.6)):
            D.poly([(x0 - .5, 5.0), (x1 + .5, 4.6), (x1 + .3, 8.0), (x0 - .3, 8.4)], 'or')
            D.poly([(x0, 5.6), (x1, 5.2), (x1 - .2, 7.4), (x0 + .2, 7.8)], 'encre')
            D.trait([(x0 + .6, 6.0), (x0 + 2.2, 5.8)], .45, 'blanc')
    MR.inserer(D, 'Tête', tete)

    def corps():
        for (x, y) in ((22.0, 27.4), (23.2, 27.0), (22.4, 28.4), (23.4, 28.2)):              # le trèfle
            D.poly(E(x, y, .75, .75, 8), 'trefle')
        D.trait([(22.8, 28.6), (22.4, 30.2)], .35, 'trefle')
        D.poly([(30.0, 27.6), (31.2, 26.2), (32.0, 27.8), (31.6, 28.6), (30.2, 28.8)], 'tickets')  # la pochette
    MR.inserer(D, 'Corps', corps)

    for c, x in (('Jambe lointaine', 30.4), ('Jambe proche', 22.0)):
        def chaussure(x=x):
            D.poly(E(x + 3.0, 58.2, 1.8, 1.0, 10), 'blanc')
        MR.inserer(D, c, chaussure)

    def montre():
        D.trait([(13.8, 38.4), (17.8, 38.6)], 1.0, 'or')
        D.poly(E(15.6, 41.6, .7, .7, 8), 'or')
    MR.inserer(D, 'Bras proche', montre)
    return D


S.bestiaire(sys.modules[__name__], 'parieur', 'normale', 'parieur_rc:64x80:normale', details,
            poids=.5, poids_tete=.7, contraste=1.45, ombre=.06, metal=('or',))
