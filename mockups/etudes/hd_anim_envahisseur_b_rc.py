# -*- coding: utf-8 -*-
# L'ENVAHISSEUR B, « méduse de borne » (ch. 8), REPRISE C (19/12/2026, sbires
# lot B) : la même méduse jaune-vert (hd_anim_envahisseur_b.py, pas touché),
# même grille de GROS PIXELS 2 x 2, même dôme haut, mêmes deux yeux, mêmes
# trois tentacules, mêmes gestes. Le style rétro est gardé. Enrichi :
#   - le dôme en cinq tons, son éclat blanc ;
#   - les LUMIÈRES cyan au bord du dôme, les bouts des tentacules qui luisent ;
#   - les paupières, les nageoires à deux tons ;
import sys
import hd_sbires_rc as S
from hd_formes import ton

X0, Y0 = 21, 56


def gros(D, lignes, cles, dx=0, dy=0):
    rows = []
    for l in lignes:
        r = ''.join(c * 2 for c in l)
        rows += [r, r]
    D.motif(64, X0 + 2 * dx, Y0 + 2 * dy, rows, cles)


def details(D, nom):
    D.mat.setdefault('lueur', ton('#e0ffff', '#3ae8f0', '#1ab0c8', '#0a7088', '#04303c', separe=False))
    D.retouches[64] = []
    D.calque('Pince lointaine', 'Pince lointaine')
    gros(D, ["          H", "          G", "          g"], {'H': 'pinceB:hi', 'G': 'pinceB:shade', 'g': 'pinceB:deep'}, 0, 3)
    D.calque('Pattes lointaines', 'Pattes lointaines')
    gros(D, ["       g", "      g", "       L"], {'g': 'patteB:shade', 'L': 'lueur'}, 0, 7)
    D.calque('Pattes proches', 'Pattes proches')
    gros(D, ["  g  g", "   g  g", "  L  L"], {'g': 'patteA', 'L': 'lueur'}, 0, 7)
    D.calque('Corps', 'Corps')
    gros(D, ["    HHH",
             "  HHWHGH",
             " HHHGGGGs",
             " HGGGGGGGs",
             " GGGGGGGss",
             " gGGGGGGsg",
             " ggggggggg",
             "  LdLdLdL"], {'W': 'blanc', 'H': 'corps:hi', 'G': 'corps', 's': 'corps:shade', 'g': 'corps:shade',
                           'd': 'corps:deep', 'L': 'lueur'}, 0, -1)
    D.calque('Tête', 'Tête')
    cles = {'W': 'blanc', 'p': 'pupille', 'd': 'tete:deep', 'G': 'tete'}
    gros(D, ["    dd dd", "    WW WW", "    Wp Wp"], cles, 0, 1)
    gros(D, ["     dddd", "     dWWd", "      dd"] if nom == 'crie' else ["     dGGd"], cles, 0, 4)
    D.calque('Pince proche', 'Pince proche')
    gros(D, ["H", "G", "g"], {'H': 'pinceA:hi', 'G': 'pinceA', 'g': 'pinceA:shade'}, 0, 3)
    return D


S.bestiaire(sys.modules[__name__], 'envahisseur_b', 'normale', 'envahisseur_b_rc:64x80:normale', details,
            poids=.6, poids_tete=.75, contraste=1.3, ombre=.04)
