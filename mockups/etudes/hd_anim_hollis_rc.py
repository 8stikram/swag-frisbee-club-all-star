# -*- coding: utf-8 -*-
# 2HOLLIS, REDESSINÉ EN C (19/12/2026, jouables paquet 1) : même placement,
# mêmes pièces, pivots et gestes que hd_anim_hollis.py (pas touché) ; le
# dessin est refait par-dessus (hd_jouable_c) :
#   - les longs cheveux platine en mèches raides : raie, sillons, fils de
#     lumière, pointes qui tombent sur les épaules ;
#   - le visage : sourcils marqués, yeux gris avec reflet, les petites
#     lunettes noires qui brillent ;
#   - le torse nu dessiné : pectoraux, abdos, nombril ; la chaîne d'argent ;
#   - le pantalon de cuir noir qui brille (reflets, plis aux genoux), la
#     ceinture-chaîne dorée, les bottes vernies ; le micro grillagé ;
#   - le rendu riche : rampes de 8 tons, volume en dégradé, plus d'ombre.
from hd_anim_hollis import *            # pièces, pivots, animations : les siennes
import hd_anim_hollis as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, ligne_px

CLE = 'hollis_rc:64x80:micro'
NOM_JS, SORTIE = 'HOLLIS_RC_HD', 'hollis_rc-hd-anim.donnees.js'

EX = {'separe': False, 'exact': True}
J = Jouable(_O.CLE, {
    'peau': ('MNJKL', ('#fff3ea', '#f6dccb', '#e2b8a2', '#c08c78', '#6e4034')),
    'cheveux': ('ABCDE', ('#fffbe8', '#f2e6b8', '#d9c68e', '#ae9860', '#6c5a34')),
    'cuir': ('XYZab', ('#5c5c68', '#2b2b33', '#202027', '#16161b', '#060608')),
    'botte': ('qrstuv', ('#4a4a56', '#1c1c22', '#141418', '#08080a', '#000000')),
    'or': ('5678', ('#fbf4c4', '#e6d690', '#bfa95e', '#6c5e2c', '#3a3014')),
    'argent': ('hijfg', ('#eceef2', '#a8acb4', '#6c707a', '#3a3a42', '#1a1a1f')),
    'lunette': ('Gt', ('#5a5a66', '#0b0a0a', '#050505', '#000000', '#000000'), EX),
    'oeil': ('Oyz01', ('#ffffff', '#d4dde4', '#8d9eac', '#3c4a58', '#1c2630'), EX),
    'cil': ('2', ('#5a4a3a', '#3a3026', '#3a3026', '#201810', '#100c08'), EX),
    'rose': ('4', ('#f0b0a8', '#d98f8a', '#b06a66', '#80484a', '#402426'), EX),
})


def formes(pose='normale'):
    D = Dessin(J.MAT)
    L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
    J.base(D, 'Jambes')
    for pts in ([(26, 50), (26, 66)], [(35, 58), (35, 70)]):
        L_(pts, 'cuir:hi', ('cuir',))
    for pts in ([(26, 62), (28, 63)], [(34, 62), (36, 63)], [(27, 55), (28, 56)]):
        L_(pts, 'cuir:deep', ('cuir',))
    J.base(D, 'Pieds')
    L_([(25, 75), (29, 75)], 'botte:hi', ('botte',)); L_([(36, 75), (40, 75)], 'botte:hi', ('botte',))
    J.base(D, 'Torse')
    # le torse nu : pectoraux, abdos, nombril
    for pts in ([(25, 37), (28, 37)], [(33, 37), (37, 37)]):
        L_(pts, 'peau:deep', ('peau',))
    L_([(31, 39), (31, 45)], 'peau:shade', ('peau',))
    for y in (40, 42):
        L_([(29, y), (33, y)], 'peau:shade', ('peau',))
    D.px(64, [(31, 44, 'peau:deep')], sur=('peau',))
    L_([(26, 38), (26, 44)], 'peau:hi', ('peau',))
    # le micro grillagé
    D.px(64, [(16, 57, 'argent:shade'), (18, 56, 'argent:shade'), (18, 58, 'argent:shade')], sur=('argent',))
    J.base(D, 'Tete', ordre=('cheveux',))
    # les longues mèches raides : sillons et fils de lumière
    for pts in ([(25, 12), (22, 26), (22, 40)], [(29, 10), (26, 16)], [(38, 10), (41, 18), (43, 30)],
                [(41, 13), (44, 24), (46, 34)], [(24, 28), (25, 40)]):
        L_(pts, 'cheveux:shade', ('cheveux',))
    for pts in ([(23, 13), (21, 24)], [(28, 10), (34, 9)], [(42, 20), (44, 30)]):
        L_(pts, 'cheveux:hi', ('cheveux',))
    L_([(31, 9), (31, 12)], 'cheveux:deep', ('cheveux',))           # la raie
    # les lunettes noires qui brillent, un reflet dans chaque œil
    L_([(27, 23), (29, 23)], 'lunette:hi', ('lunette',))
    L_([(35, 23), (36, 23)], 'lunette:hi', ('lunette',))
    J.base(D, 'Bras')
    L_([(40, 31), (40, 40)], 'peau:hi', ('peau',))
    return D


F = Fabrique(J, formes, poids=.38, poids_tete=.7, contraste=1.55, ombre=.06,
             doux=('peau', 'cheveux'), metal=('argent', 'or'), ombre_mat={'peau': -.1})


def dessin():
    return F.dessin()


VISAGES = {}
CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, None, devant)
