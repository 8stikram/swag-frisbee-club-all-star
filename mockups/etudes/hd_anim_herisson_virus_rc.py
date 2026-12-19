# -*- coding: utf-8 -*-
# LE HÉRISSON-VIRUS, REPRISE C (19/12/2026) : le même hérisson bleu corrompu
# (hd_anim_herisson_virus.py, pas touché), mêmes formes, même attitude, mêmes
# couleurs, mêmes glitchs. Redessinés à la main par-dessus :
#   - le VISAGE : arcade froncée en V, yeux noirs à iris rouge sang avec
#     pupille et reflet, rictus large en dents de scie sur gencive rouge ;
#   - les PIQUANTS en mèches nettes (sillon sombre, fil clair au bord
#     éclairé), la touffe du ventre ;
#   - les GANTS (revers, coutures des doigts) et les CHAUSSURES (couture du
#     dessus, reflet du bout, semelle crantée).
# Puis le modelé riche (hd_boss_c2.Riche) : volume en dégradé, rampes enrichies.
import sys
from hd_boss_c2 import Riche, copie_de, reprendre, effacer_motifs, meche_pointe, couture, trait_px, poly_px
V = copie_de('herisson_virus')
L = 64

PIQUANTS = [((21.0, 11.0), (8.4, 7.0), (18.4, 16.0)), ((18.6, 14.6), (5.6, 17.4), (18.6, 21.0)),
            ((19.4, 20.0), (8.6, 27.4), (22.0, 24.0)), ((24.6, 10.0), (19.0, 3.2), (29.0, 9.8))]


def gant(D, x, y, m):
    trait_px(D, L, [(x - 1.9, y - 1.1), (x + .4, y - 1.9)], .8, m + ':hi')     # le revers
    trait_px(D, L, [(x - 1.6, y - .3), (x + .6, y - 1.0)], .4, m + ':deep')
    for dy in (.2, 1.1):                                                       # les doigts
        trait_px(D, L, [(x + .4, y + dy), (x + 1.6, y + dy - .1)], .4, m + ':shade')


def basket(D, x, y, m):
    couture(D, L, [(x - 2.0, y + .6), (x + 2.0, y + .2), (x + 5.0, y + 2.4)], m + ':hi')
    poly_px(D, L, V.ellipse_pts(x + 4.2, y + 2.4, 1.1, .7), m + ':hi')          # le reflet du bout
    for i in range(5):                                                         # la semelle crantée
        D.px(L, [(int((x - 2.4 + 1.9 * i) * L / 48), int((y + 5.0) * L / 48), 'semelle:deep')])


def details(D, nom):
    boule = nom == 'boule'
    D.calque('Bras lointain', 'Bras lointain'); gant(D, 33.0, 38.8, 'gantB')
    D.calque('Jambe lointaine', 'Jambe lointaine'); basket(D, 27.4, 54.6, 'chausB')
    D.calque('Jambe proche', 'Jambe proche'); basket(D, 22.0, 54.8, 'chausA')
    D.calque('Corps', 'Corps')
    meche_pointe(D, L, (20.0, 30.0), (12.6, 34.8), (20.4, 36.0), 'piquant')
    for x, y in ((24.6, 30.4), (26.4, 30.0), (28.0, 30.6)):                   # la touffe du ventre
        trait_px(D, L, [(x, y), (x + .5, y + 1.6)], .4, 'ventre:shade')
    D.calque('Bras proche', 'Bras proche'); gant(D, 21.8, 39.2, 'gantA')
    if boule: return D
    D.calque('Tête', 'Tête')
    for b1, tip, b2 in PIQUANTS: meche_pointe(D, L, b1, tip, b2, 'piquant')
    # le nouveau visage (pixels du 64 x 80)
    effacer_motifs(D, L, 30, 15, 46, 34, 'Tête')
    k = {'K': 'noir', 'R': 'rouge', 'r': 'rouge:deep', 'G': 'rouge:hi', 'W': 'dent', 'w': 'dent:shade',
         'b': 'tete:out', 'g': 'rouge:shade'}
    D.motif(L, 31, 15, ["bb       bb",
                        " bbb    bb ",
                        "  bbbb bb  ",
                        "  KKKK KKK ",
                        " KKGRRKKGRK",
                        " KKRrRKKRrK",
                        "  KKrK  KK ",
                        "   KK      "], k)
    D.motif(L, 37, 30, ["K       K",
                        "KKKKKKKKK",
                        "KWKWKWKWK",
                        "KgggggggK",
                        " KwKwKwK ",
                        "  KKKKK  "], k)
    return D


R = Riche(V, budget=20, poids=.42, poids_tete=.62, metal=('semelle', 'bande'), details=details)
R.brancher()
reprendre(sys.modules[__name__], V, 'herisson_virus_rc:64x80:normale')
