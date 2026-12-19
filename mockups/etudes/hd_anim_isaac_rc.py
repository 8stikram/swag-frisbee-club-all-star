# -*- coding: utf-8 -*-
# ISAAC, REDESSINÉ EN C (19/12/2026, jouables paquet 1) : même placement,
# mêmes pièces, pivots et gestes que hd_anim_isaac.py (pas touché) ; le
# dessin est refait par-dessus (hd_jouable_c), au trait épais de The Binding
# of Isaac :
#   - la grosse tête en volume (dégradé du front éclairé vers la joue dans
#     l'ombre), les sourcils tristes, les paupières rougies ;
#   - les yeux noirs avec deux reflets, la bouche qui hurle (dents, langue) ;
#   - les larmes en verre d'eau : fil de lumière, reflets, ombre intérieure ;
#   - le petit corps : nombril, genoux, plis des bras ;
#   - le rendu riche : rampes de 8 tons, volume en dégradé, plus d'ombre.
from hd_anim_isaac import *             # pièces, pivots, animations : les siennes
import hd_anim_isaac as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, ligne_px

CLE = 'isaac_rc:64x80:pleure'
NOM_JS, SORTIE = 'ISAAC_RC_HD', 'isaac_rc-hd-anim.donnees.js'

EX = {'separe': False, 'exact': True}
J = Jouable(_O.CLE, {
    'peau': ('DABC', ('#f0c8c4', '#cc9999', '#b07e7e', '#8a5c5c', '#5a3434')),
    'trait': ('L', ('#3a2226', '#1c1012', '#1c1012', '#1c1012', '#1c1012'), EX),
    'oeil': ('F', ('#3a2a30', '#120a0c', '#120a0c', '#0a0506', '#050203'), EX),
    'blanc': ('EG', ('#ffffff', '#e8e8e8', '#c8c8cc', '#9a9aa4', '#4a4a50'), EX),
    'larmes': ('HIJK', ('#d4f0f4', '#9cc6cc', '#78a8b0', '#52828a', '#2a4a50')),
    'rouge': ('', ('#f0a0a0', '#c86a6a', '#a04a4e', '#6a2a30', '#3a1418'), EX),
})
KF = {'r': 'rouge:shade', 'R': 'rouge:deep', 'l': 'rouge:base', 'W': 'blanc:hi', 'g': 'blanc:base',
      's': 'peau:deep', 'S': 'peau:out'}


def formes(pose='normale'):
    D = Dessin(J.MAT)
    L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
    J.base(D, 'Jambes')
    L_([(29, 74), (30, 75)], 'peau:deep', ('peau',)); L_([(35, 74), (36, 75)], 'peau:deep', ('peau',))
    L_([(27, 71), (27, 77)], 'peau:hi', ('peau',))
    J.base(D, 'Corps')
    D.px(64, [(32, 66, 'peau:out'), (33, 66, 'peau:deep')], sur=('peau',))          # le nombril
    L_([(28, 61), (28, 66)], 'peau:hi', ('peau',))
    J.base(D, 'Bras')
    L_([(24, 64), (25, 65)], 'peau:deep', ('peau',)); L_([(39, 64), (40, 65)], 'peau:deep', ('peau',))
    J.base(D, 'Tete')
    # les sourcils tristes, les paupières rougies, les reflets des yeux
    L_([(20, 40), (24, 39)], 'peau:deep', ('peau',))
    L_([(37, 39), (41, 40)], 'peau:deep', ('peau',))
    L_([(19, 49), (26, 49)], 'rouge:base', ('peau',))
    L_([(37, 49), (43, 49)], 'rouge:base', ('peau',))
    D.motif(64, 26, 46, ["W"], KF, sur=('oeil',))
    D.motif(64, 42, 46, ["W"], KF, sur=('oeil',))
    # la bouche qui hurle : la langue au fond
    D.motif(64, 32, 54, ["rlr"], KF, sur=('oeil',))
    # le front éclairé
    L_([(22, 31), (28, 29)], 'peau:hi', ('peau',))
    J.base(D, 'Larmes')
    for pts in ([(21, 50), (21, 55)], [(38, 50), (38, 57)]):
        L_(pts, 'larmes:hi', ('larmes',))
    for pts in ([(24, 51), (24, 56)], [(42, 51), (42, 57)]):
        L_(pts, 'larmes:deep', ('larmes',))
    return D


F = Fabrique(J, formes, calque_visage='Larmes', poids=.5, poids_tete=.55, contraste=1.35, ombre=.04,
             doux=('peau', 'larmes'), ombre_mat={'peau': -.1})


def dessin():
    return F.dessin()


VISAGES = F.visages_convertis(_O.VISAGES, J.pal)
CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, None, devant)
