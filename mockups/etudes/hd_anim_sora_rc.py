# -*- coding: utf-8 -*-
# SORA, REDESSINÉ EN C (19/12/2026, jouables paquet 1) : même placement,
# mêmes pièces, pivots et gestes que hd_anim_sora.py (pas touché) ; le dessin
# est refait par-dessus (hd_jouable_c) :
#   - les cheveux : les grandes pointes brunes en mèches, sillons qui partent
#     du sommet, fils de lumière dessus ;
#   - le visage : grands yeux bleus façon KH avec reflet, le sourire franc ;
#   - la tenue KH1 : veste noire à épaulettes blanches, maillot rouge à
#     fermeture, short rouge plissé, ceinture bleue, les grosses chaussures
#     jaunes à sangles, la Keyblade brillante ;
#   - le rendu riche : rampes de 8 tons, volume en dégradé, plus d'ombre.
from hd_anim_sora import *              # pièces, pivots, animations : les siennes
import hd_anim_sora as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, ligne_px, meche

CLE = 'sora_rc:64x80:appui'
NOM_JS, SORTIE = 'SORA_RC_HD', 'sora_rc-hd-anim.donnees.js'

J = Jouable(_O.CLE, {
    'peau': ('MNJKL', ('#fce4cc', '#f3caa4', '#dba27a', '#b57a58', '#6b3a26')),
    'cheveux': ('EFGHI', ('#d6a066', '#a8703c', '#7e5028', '#58361a', '#2e1c0c')),
    'rouge': ('RSTU', ('#ee5446', '#cc2a26', '#94181c', '#5c0a10', '#2e0408')),
    'noir': ('abcdkl', ('#5c5c6c', '#4c4c5a', '#2c2c36', '#1c1c24', '#0a0a10')),
    'veste': ('WXYZ', ('#ffffff', '#e4e6ec', '#b8bcc8', '#7c8090', '#44444e')),
    'argent': ('hij', ('#ffffff', '#f0f2f6', '#b0b4bc', '#6c707a', '#2c2e36'), {'groupe': 'argent'}),
    'semelle': ('ef', ('#c8cad2', '#a4a6ae', '#7c7e88', '#5c5e66', '#2c2e36'), {'separe': False, 'exact': True}),
    'bleu': ('pqrs', ('#6a9aec', '#2f5cc0', '#1c3a86', '#0e1e4c', '#060c24')),
    'or': ('ABCD', ('#ffe680', '#f5c518', '#c99a0a', '#7a5a04', '#3a2a02')),
    'garde': ('gn', ('#fff0a0', '#ffe066', '#d8a820', '#a87400', '#5a3a00'), {'separe': False, 'exact': True}),
    'oeil': ('yz01', ('#c4e4ff', '#8cc8ff', '#2f7fe0', '#1a3a78', '#0a1830'), {'separe': False, 'exact': True}),
    'cil': ('2', ('#4a3020', '#2a1c14', '#2a1c14', '#140c08', '#0a0604'), {'separe': False, 'exact': True}),
    'blanc': ('O', ('#ffffff', '#eef2f8', '#c8d0dc', '#8a94a8', '#3a3e4c'), {'separe': False, 'exact': True}),
    'bouche': ('4', ('#f0a090', '#c47a6a', '#8a3a22', '#5a1a0e', '#2a0804'), {'separe': False, 'exact': True}),
})
KF = {'K': 'cil:base', 'W': 'blanc:base', 'h': 'blanc:hi', 'i': 'oeil:hi', 'I': 'oeil:base', 'z': 'oeil:shade',
      'Z': 'oeil:deep', 's': 'peau:shade', 'b': 'bouche:base', 'B': 'bouche:shade'}


def formes(pose='normale'):
    D = Dessin(J.MAT)
    L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
    J.base(D, 'Jambes')
    for pts in ([(27, 49), (28, 57)], [(33, 48), (34, 57)], [(37, 50), (37, 57)], [(30, 49), (31, 53)]):
        L_(pts, 'rouge:deep', ('rouge',))
    L_([(24, 49), (25, 56)], 'rouge:hi', ('rouge',))
    J.base(D, 'Pieds')
    L_([(26, 69), (33, 69)], 'or:hi', ('or',))
    for pts in ([(36, 73), (40, 75)], [(30, 74), (33, 76)], [(41, 73), (44, 75)]):
        L_(pts, 'or:deep', ('or',))
    J.base(D, 'Torse')
    for pts in ([(28, 34), (28, 40)], [(33, 33), (34, 41)], [(31, 41), (33, 43)]):
        L_(pts, 'rouge:deep', ('rouge',))
    L_([(22, 32), (24, 31)], 'noir:hi', ('noir',))
    L_([(36, 32), (39, 31)], 'noir:hi', ('noir',))
    J.base(D, 'Bras')
    for pts in ([(14, 33), (19, 32)], [(41, 33), (45, 32)]):
        L_(pts, 'veste:hi', ('veste',))
    for pts in ([(20, 36), (22, 38)], [(38, 37), (40, 38)]):
        L_(pts, 'noir:deep', ('noir',))
    L_([(11, 59), (11, 76)], 'argent:hi', ('argent',))      # la Keyblade : un fil de lumière
    # la tête : le visage d'origine redevient peau, il est redessiné
    J.base(D, 'Tete', remplace=lambda x, y, l: 'peau:base' if (y >= 19 and l in 'O01yz24') else None)
    for b1, tip, b2 in (((40, 10), (47, 6), (40, 13)),):
        meche(D, b1, tip, b2, 'cheveux:base')
    for pts in ([(31, 11), (41, 3)], [(33, 13), (44, 8)], [(35, 15), (42, 16)], [(27, 10), (23, 4)],
                [(24, 13), (18, 11)], [(29, 9), (30, 3)], [(26, 16), (21, 20)]):
        L_(pts, 'cheveux:deep', ('cheveux',))
    for pts in ([(22, 7), (26, 4)], [(33, 4), (37, 3)], [(18, 13), (21, 12)]):
        L_(pts, 'cheveux:hi', ('cheveux',))
    D.motif(64, 27, 20, [" KKKK  KKKK",
                         " WIhZ  WIhZ",
                         " ziIz  ziIz",
                         "  ss    ss"], KF)
    D.motif(64, 30, 25, ["b   b", " BBB"], KF)
    D.px(64, [(33, 23, 'peau:deep')])
    return D


F = Fabrique(J, formes, poids=.38, poids_tete=.7, contraste=1.55, ombre=.06,
             doux=('peau', 'cheveux', 'veste'), metal=('argent',), ombre_mat={'peau': -.12, 'rouge': -.2})


def dessin():
    return F.dessin()


VISAGES = {}
CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, None, devant)
