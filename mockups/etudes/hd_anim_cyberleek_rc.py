# -*- coding: utf-8 -*-
# CYBERLEEK, ENRICHI EN C (19/12/2026, jouables paquet 2) : SON dessin
# (hd_valides cyberleek:64x80:tactique) garde exactement sa forme et ses
# choix ; on l'enrichit par-dessus (hd_jouable_c) :
#   - rampes de 8 tons par matière, vrai volume en dégradé (lumière en haut à
#     gauche), plus d'ombre ;
#   - l'armure bleue en plaques polies (arêtes claires, joints sombres), les
#     lignes néon cyan qui brillent, la tige du poireau nervurée, les feuilles
#     en lanières éclairées, les lunettes noires avec leur reflet.
# Pièces, pivots et gestes : ceux de hd_anim_cyberleek.py (pas touché).
from hd_anim_cyberleek import *         # pièces, pivots, animations : les siennes
import hd_anim_cyberleek as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, ligne_px

CLE = 'cyberleek_rc:64x80:tactique'
NOM_JS, SORTIE = 'CYBERLEEK_RC_HD', 'cyberleek_rc-hd-anim.donnees.js'

EX = {'separe': False, 'exact': True}
J = Jouable(_O.CLE, {
    'armure': ('BCDE', ('#5a98ff', '#2a6ef0', '#1a4cb8', '#143a92', '#0a1c50')),
    'marine': ('abcd', ('#34467a', '#1c2850', '#121a38', '#070b18', '#020308')),
    'neon': ('hij', ('#e8fdff', '#4fe8ff', '#1fa8d0', '#10708c', '#083848'), EX),
    'poireau': ('WXYZ0', ('#f6fbe0', '#dfeaa6', '#bccf82', '#8fa25c', '#4a5a2a')),
    'feuille': ('LMNO1', ('#b6f07a', '#8fe04a', '#5cb836', '#3f9b2e', '#1e5a14')),
})


def formes(pose='normale'):
    D = Dessin(J.MAT)
    L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
    J.base(D, 'Jambes')
    for pts in ([(26, 52), (26, 66)], [(34, 52), (34, 66)]):
        L_(pts, 'armure:hi', ('armure',))
    L_([(25, 62), (31, 62)], 'armure:deep', ('armure',)); L_([(33, 62), (38, 62)], 'armure:deep', ('armure',))
    J.base(D, 'Pieds')
    J.base(D, 'Torse')
    L_([(20, 24), (24, 23)], 'armure:hi', ('armure',)); L_([(38, 23), (41, 24)], 'armure:hi', ('armure',))
    J.base(D, 'Tete')
    # les feuilles en lanières, la tige nervurée, le reflet des lunettes
    for pts in ([(33, 9), (42, 1)], [(38, 10), (48, 2)], [(44, 9), (51, 6)]):
        L_(pts, 'feuille:hi', ('feuille',))
    for pts in ([(31, 11), (36, 4)], [(41, 11), (47, 6)]):
        L_(pts, 'feuille:shade', ('feuille',))
    L_([(29, 21), (29, 28)], 'poireau:hi', ('poireau',)); L_([(34, 21), (34, 28)], 'poireau:shade', ('poireau',))
    L_([(28, 18), (30, 18)], 'marine:hi', ('marine',))
    J.base(D, 'Bras')
    L_([(19, 36), (19, 41)], 'armure:hi', ('armure',))
    return D


F = Fabrique(J, formes, poids=.4, poids_tete=.6, contraste=1.55, ombre=.06,
             doux=('poireau',), metal=('armure',), ombre_mat={'poireau': -.05})


def dessin():
    return F.dessin()


CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, None, devant)
