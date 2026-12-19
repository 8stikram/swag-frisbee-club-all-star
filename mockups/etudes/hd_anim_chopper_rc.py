# -*- coding: utf-8 -*-
# CHOPPER, ENRICHI EN C (19/12/2026, jouables paquet 2) : SON dessin (retouché
# par l'utilisateur, hd_valides chopper:64x80:crochet) garde exactement sa
# forme et ses choix ; on l'enrichit par-dessus (hd_jouable_c) :
#   - rampes de 8 tons par matière, vrai volume en dégradé (lumière en haut à
#     gauche), plus d'ombre ;
#   - la peau du colosse modelée (ventre, bras), le tatouage orange qui suit
#     le ventre, le masque à gaz en caoutchouc (verres qui brillent), le
#     harnais de cuir surpiqué, l'acier poli du crochet et des rivets, le jean
#     usé, les bottes ; le pneu et le rouleau du dos.
# Pièces, pivots et gestes : ceux de hd_anim_chopper.py (pas touché).
from hd_anim_chopper import *           # pièces, pivots, animations : les siennes
import hd_anim_chopper as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, ligne_px

CLE = 'chopper_rc:64x80:crochet'
NOM_JS, SORTIE = 'CHOPPER_RC_HD', 'chopper_rc-hd-anim.donnees.js'

EX = {'separe': False, 'exact': True}
J = Jouable(_O.CLE, {
    'peau': ('WIJKL', ('#f2c4a0', '#d9a17c', '#ad7452', '#7e4e34', '#3e2416')),
    'tatouage': ('XYZa', ('#f4a060', '#e0762c', '#a84a12', '#6e2c06', '#3a1402'), {'separe': False}),
    'cuir': ('bcde', ('#5a4a3a', '#3f342a', '#2e251d', '#241c15', '#0e0a07')),
    'gris': ('wxyz12CABDghijf', ('#6a6a74', '#4a4a52', '#2e2e34', '#1e1e22', '#050506')),
    'jean': ('MNOPQ', ('#64749a', '#42506a', '#344058', '#2a3345', '#121824')),
    'botte': ('RSTUV', ('#4a3c36', '#2b2320', '#201a17', '#15100e', '#060404')),
    'acier': ('klmn', ('#c8ccd4', '#9aa0aa', '#6a707c', '#30343c', '#1a1c20'), {'groupe': 'acier'}),
    'os': ('opqrst45', ('#fffbe8', '#e8e0c8', '#c8bfa2', '#9c9478', '#5e5640')),
    'or': ('uvEF', ('#ffe07a', '#ffc84a', '#e8962a', '#c8a028', '#6a4a10'), {'separe': False}),
})


def formes(pose='normale'):
    D = Dessin(J.MAT)
    L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
    J.base(D, 'Dos')
    L_([(46, 22), (55, 25)], 'os:hi', ('os',))
    J.base(D, 'Jambes')
    for pts in ([(24, 64), (27, 65)], [(39, 64), (42, 65)], [(22, 70), (25, 71)], [(40, 70), (43, 71)]):
        L_(pts, 'jean:deep', ('jean',))
    L_([(21, 63), (21, 72)], 'jean:hi', ('jean',))
    L_([(21, 75), (26, 75)], 'botte:hi', ('botte',)); L_([(38, 75), (43, 75)], 'botte:hi', ('botte',))
    J.base(D, 'Corps')
    # le ventre modelé : le nombril, le pli du ventre, le harnais surpiqué
    L_([(22, 52), (30, 56), (40, 52)], 'peau:shade', ('peau',))
    L_([(21, 44), (21, 50)], 'peau:hi', ('peau',))
    for pts in ([(20, 31), (30, 34)], [(36, 34), (48, 31)]):
        L_(pts, 'cuir:hi', ('cuir',))
    J.base(D, 'Tete')
    for x in (32, 38):                                     # les verres du masque qui brillent
        D.px(64, [(x, 17, 'acier:hi')], sur=('gris', 'acier'))
    L_([(30, 12), (36, 11)], 'gris:hi', ('gris',))
    J.base(D, 'Bras')
    L_([(10, 33), (10, 40)], 'peau:hi', ('peau',)); L_([(51, 33), (51, 40)], 'peau:hi', ('peau',))
    return D


F = Fabrique(J, formes, poids=.4, poids_tete=.55, contraste=1.55, ombre=.06,
             doux=('peau', 'os'), metal=('acier', 'or'), ombre_mat={'peau': -.06})


def dessin():
    return F.dessin()


CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, None, devant)
