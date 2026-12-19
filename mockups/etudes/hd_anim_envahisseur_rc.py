# -*- coding: utf-8 -*-
# L'ENVAHISSEUR (ch. 8), REPRISE C (19/12/2026, sbires lot B) : le même petit
# envahisseur d'arcade vert (hd_anim_envahisseur.py, pas touché), même grille
# de GROS PIXELS 2 x 2, même dôme, même œil unique, mêmes pinces, mêmes
# gestes. Le style rétro est gardé : tout reste en gros pixels. Enrichi :
#   - les antennes à BOULE LUMINEUSE rose ;
#   - le dôme en cinq tons, son éclat blanc, son flanc dans l'ombre ;
#   - les LUMIÈRES roses au bord du dôme, comme une soucoupe ;
#   - la paupière de l'œil ; des pinces en tenaille à deux pointes ; des
#     pattes à pied ;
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
    D.mat.setdefault('lueur', ton('#ffd6f6', '#ff4ad8', '#c81ea8', '#7a0e66', '#2a0424', separe=False))
    D.retouches[64] = []
    D.calque('Pince lointaine', 'Pince lointaine')
    gros(D, ["         HG",
             "          G",
             "         Hg",
             "          g"], {'H': 'pinceB:hi', 'G': 'pinceB', 'g': 'pinceB:shade'}, 0, 3)
    D.calque('Pattes lointaines', 'Pattes lointaines')
    gros(D, ["      g  g",
             "      dd  dd"], {'g': 'patteB:shade', 'd': 'patteB:deep'}, 0, 9)
    D.calque('Pattes proches', 'Pattes proches')
    gros(D, [" G  G",
             "dd  dd"], {'G': 'patteA', 'd': 'patteA:deep'}, 0, 9)
    D.calque('Corps', 'Corps')
    gros(D, ["  HHHHHHs",
             " HWHGGGGGs",
             " HHGGGGGGs",
             " HGGGGGGsg",
             " gGGGGGGgg",
             " ggggggggg",
             "  LdLdLdL"], {'W': 'blanc', 'H': 'corps:hi', 'G': 'corps', 's': 'corps:shade', 'g': 'corps:shade',
                           'd': 'corps:deep', 'L': 'lueur'}, 0, 2)
    D.calque('Tête', 'Tête')
    cles = {'H': 'tete:hi', 'G': 'tete', 'W': 'blanc', 'p': 'pupille', 'd': 'tete:deep', 'L': 'lueur',
            'l': 'lueur:hi'}
    gros(D, ["  L    L",
             "   H  H",
             "", "",
             "      ddd",
             "      WWp",
             "      WWW"], cles, 0, 0)
    if S_vis(nom) == 'crie':
        gros(D, ["   dddd", "   dWWd", "    dd"], cles, 1, 6)
    else:
        gros(D, ["   dGdGd"], cles, 1, 7)
    D.calque('Pince proche', 'Pince proche')
    gros(D, ["GH",
             "G",
             "GH",
             "g"], {'H': 'pinceA:hi', 'G': 'pinceA', 'g': 'pinceA:shade'}, 0, 3)
    return D


def S_vis(nom): return 'crie' if nom == 'crie' else 'normale'


S.bestiaire(sys.modules[__name__], 'envahisseur', 'normale', 'envahisseur_rc:64x80:normale', details,
            poids=.6, poids_tete=.75, contraste=1.3, ombre=.04)
