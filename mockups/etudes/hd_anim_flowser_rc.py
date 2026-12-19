# -*- coding: utf-8 -*-
# FLOWSER-TWO, ENRICHI EN C (19/12/2026, jouables paquet 2) : SON dessin
# (retouché par l'utilisateur, hd_valides flowser:64x80:boss) garde exactement
# sa forme et ses choix ; on l'enrichit par-dessus (hd_jouable_c) :
#   - rampes de 8 tons par matière, vrai volume en dégradé (lumière en haut à
#     gauche), plus d'ombre ;
#   - la crête rouge en mèches éclairées, la carapace laquée et ses pics d'os,
#     le ventre rose bombé, le museau clair, les gants noirs satinés.
# Pièces, pivots et gestes : ceux de hd_anim_flowser.py (pas touché).
from hd_anim_flowser import *           # pièces, pivots, animations : les siennes
import hd_anim_flowser as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, ligne_px

CLE = 'flowser_rc:64x80:boss'
NOM_JS, SORTIE = 'FLOWSER_RC_HD', 'flowser_rc-hd-anim.donnees.js'

EX = {'separe': False, 'exact': True}
J = Jouable(_O.CLE, {
    'peau': ('EFGHI', ('#e6d2f6', '#b795d8', '#8f6bb0', '#6b4a87', '#2e1a40')),
    'museau': ('bcde', ('#f6eefc', '#d9c2ee', '#b89ad4', '#8a6aa8', '#3e2a54')),
    'rose': ('QABCD', ('#f6c4ee', '#d68ace', '#b064aa', '#7d3f78', '#3a1238')),
    'carapace': ('NOP', ('#e8a8e0', '#c878c0', '#a05a9c', '#5a2a56', '#2a1028')),
    'pic': ('kJKLM', ('#fffaf0', '#f0e0bc', '#c9b283', '#9a8458', '#4a3e22')),
    'noir': ('RSTa', ('#3a3444', '#1a1620', '#120f18', '#0a080e', '#030204')),
    'crete': ('fghij', ('#ff7a6a', '#e8392f', '#a81f18', '#6e1008', '#300402')),
    'oeil': ('UVWX', ('#ffffff', '#e8edf6', '#c4ccd8', '#8a92a2', '#4a5262'), EX),
    'iris': ('YZ', ('#ff9a3e', '#f07a1e', '#c05a10', '#803a08', '#401c04'), EX),
})


def formes(pose='normale'):
    D = Dessin(J.MAT)
    L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
    J.base(D, 'Carapace')
    J.base(D, 'Jambes')
    L_([(24, 61), (24, 70)], 'peau:hi', ('peau',))
    J.base(D, 'Corps')
    L_([(35, 56), (37, 62)], 'rose:hi', ('rose',))
    J.base(D, 'Tete')
    # la crête en mèches : sillons sombres et fils de lumière
    for pts in ([(27, 30), (25, 12)], [(32, 28), (31, 8)], [(37, 30), (38, 10)]):
        L_(pts, 'crete:shade', ('crete',))
    for pts in ([(24, 28), (23, 14)], [(29, 26), (28, 10)], [(34, 22), (35, 13)]):
        L_(pts, 'crete:hi', ('crete',))
    L_([(34, 30), (40, 29)], 'museau:hi', ('museau',))
    J.base(D, 'Bras')
    L_([(23, 43), (30, 41)], 'peau:hi', ('peau',))
    return D


F = Fabrique(J, formes, poids=.4, poids_tete=.6, contraste=1.55, ombre=.06,
             doux=('peau', 'museau'), metal=('carapace',), ombre_mat={'peau': -.05})


def dessin():
    return F.dessin()


CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, _O.completer, devant)
