# -*- coding: utf-8 -*-
# YOSHI, ENRICHI EN C (19/12/2026, jouables paquet 2) : SON dessin (retouché
# par l'utilisateur, hd_valides yoshi:64x80:content) garde exactement sa forme
# et ses choix ; on l'enrichit par-dessus (hd_jouable_c) :
#   - rampes de 8 tons par matière, vrai volume en dégradé (lumière en haut à
#     gauche), plus d'ombre ;
#   - le vert brillant (reflet sur le crâne et le museau), le ventre crème
#     arrondi, les pics rouges éclairés, les chaussures vernies et leur semelle.
# Pièces, pivots et gestes : ceux de hd_anim_yoshi.py (pas touché).
from hd_anim_yoshi import *             # pièces, pivots, animations : les siennes
import hd_anim_yoshi as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, ligne_px

CLE = 'yoshi_rc:64x80:content'
NOM_JS, SORTIE = 'YOSHI_RC_HD', 'yoshi_rc-hd-anim.donnees.js'

EX = {'separe': False, 'exact': True}
J = Jouable(_O.CLE, {
    'vert': ('OABCD', ('#b2ee7c', '#66c83c', '#41982a', '#2a6a19', '#123a0a')),
    'creme': ('PQERF', ('#ffffff', '#f4f6f0', '#d6e0d0', '#a8b8a0', '#56664e')),
    'pic': ('GHIW', ('#ff8a7a', '#ea5248', '#b8352e', '#7a1e18', '#3a0806')),
    'chaussure': ('JKLMN', ('#ffaa66', '#f07c3a', '#c45a26', '#8a3a14', '#3a1806')),
    'semelle': ('STU', ('#fff3a0', '#f6d84a', '#d0b030', '#9a7c18', '#4a3a08'), EX),
    'oeil': ('XYZc', ('#ffffff', '#e2eaf2', '#b4c0cc', '#3a3a52', '#0e0a24'), EX),
    'iris': ('ab', ('#5a7ae0', '#2c4cb4', '#1e3488', '#122266', '#0a1240'), EX),
    'bouche': ('defg', ('#f0606c', '#c83a48', '#3e0e0c', '#2e0a08', '#1a0404'), EX),
})


def formes(pose='normale'):
    D = Dessin(J.MAT)
    L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
    J.base(D, 'Jambes')
    L_([(25, 71), (30, 70)], 'chaussure:hi', ('chaussure',)); L_([(35, 71), (39, 70)], 'chaussure:hi', ('chaussure',))
    L_([(24, 59), (24, 64)], 'vert:hi', ('vert',))
    J.base(D, 'Corps')
    L_([(29, 44), (29, 54)], 'creme:hi', ('creme',))
    J.base(D, 'Bras')
    J.base(D, 'Tete')
    L_([(41, 17), (48, 19)], 'vert:hi', ('vert',))         # le reflet du crâne
    L_([(50, 23), (52, 26)], 'vert:hi', ('vert',))         # le bout du museau
    for (x, y) in ((20, 20), (20, 25), (20, 30)):
        D.px(64, [(x, y, 'pic:hi')], sur=('pic',))
    return D


F = Fabrique(J, formes, poids=.45, poids_tete=.6, contraste=1.5, ombre=.05,
             doux=('creme', 'vert'), ombre_mat={'creme': -.06})


def dessin():
    return F.dessin()



CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, _O.completer, devant)
