# -*- coding: utf-8 -*-
# NARUTO, REDESSINÉ EN C (19/12/2026, jouables paquet 1) : même placement,
# mêmes pièces, pivots et gestes que hd_anim_naruto.py (pas touché) ; le
# dessin est refait par-dessus (hd_jouable_c) :
#   - les cheveux : des mèches en vraies pointes, sillons et fils de lumière ;
#   - le visage : grands yeux bleus avec reflet, sourcils, moustaches de
#     renard, le sourire en coin ; ses expressions redessinées pareil ;
#   - le bandeau : plaque d'acier poli gravée de la feuille, rivets, nœud et
#     pans en tissu plissé ;
#   - la veste noire et orange : col montant, fermeture, plis aux coudes et à
#     la taille ; le pantalon orange plissé, la sacoche à kunai sanglée ;
#   - le rendu riche : rampes de 8 tons, volume en dégradé, plus d'ombre.
from hd_anim_naruto import *            # pièces, pivots, animations : les siennes
import hd_anim_naruto as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, poly, trait, ellipse, ligne_px, meche

CLE = 'naruto_rc:64x80:jingle'
NOM_JS, SORTIE = 'NARUTO_RC_HD', 'naruto_rc-hd-anim.donnees.js'

J = Jouable(_O.CLE, {
    'peau': ('JKLMN', ('#ffe4c4', '#f9c992', '#e3a672', '#bd7c52', '#6b3a22')),
    'marque': ('34', ('#c47a50', '#a0603a', '#8a3a22', '#6a2a16', '#3a1408'), {'separe': False, 'exact': True}),
    'cheveux': ('EFGHI', ('#fff6b0', '#ffd83a', '#eaa615', '#b8740c', '#5e3a06')),
    'noir': ('WSTUV', ('#5d5d6c', '#3b3b48', '#2c2c36', '#20202a', '#0c0c10')),
    'orange': ('XYZab', ('#ffb866', '#ff8c1a', '#d96b08', '#a84e04', '#5a2a02')),
    'acier': ('OPQ6k5iwhj', ('#ffffff', '#dfe4ec', '#a9b1bf', '#7d7f87', '#4e505a'), {'groupe': 'acier'}),
    'bandeau': ('ABCD', ('#2f3442', '#222632', '#171a23', '#101219', '#07080c')),
    'etui': ('lmnop', ('#4a5a8a', '#2c3a66', '#1e2848', '#141b31', '#0a0d18')),
    'sandale': ('qrstuv', ('#6d6a62', '#4a4740', '#36342e', '#25231f', '#0c0b0a')),
    'oeil': ('yz01', ('#bfe0ff', '#7ab4f4', '#3f82dc', '#173e8f', '#0b1a3a'), {'separe': False, 'exact': True}),
    'cil': ('2', ('#4a3020', '#22150f', '#22150f', '#140c08', '#0a0604'), {'separe': False, 'exact': True}),
    'blanc': ('', ('#ffffff', '#eef2f8', '#c8d0dc', '#8a94a8', '#3a3e4c'), {'separe': False, 'exact': True}),
    'bouche': ('', ('#f0a090', '#c0503a', '#8a3a22', '#5a1a0e', '#2a0804'), {'separe': False, 'exact': True}),
})


# les yeux, sourcils, bouche de chaque expression (pixels du dessin)
KF = {'K': 'cil:base', 'k': 'cil:hi', 'W': 'blanc:base', 'w': 'blanc:shade', 'h': 'blanc:hi', 'i': 'oeil:hi',
      'I': 'oeil:base', 'z': 'oeil:shade', 'Z': 'oeil:deep', 's': 'peau:deep', 'm': 'marque:base',
      'M': 'marque:shade', 'B': 'bouche:deep', 'b': 'bouche:shade', 'r': 'bouche:base', 'd': 'bouche:out',
      'D': 'blanc:base'}
VISAGE = {
    'normale': (19, ["  KKK     KKK",
                     " KKKKK  KKKK",
                     "  WhIZ   hIZ",
                     "  WizZ   izZ",
                     "   ss    ss"]),
    'effort': (19, ["  KKKK  KKKK",
                    "    KKK KK",
                    "  KKKKk KKKk",
                    "   kss   ks",
                    ""]),
    'cri': (19, [" KK      KK",
                 "  KKKK KKKK",
                 "  WWIZ  WIZ",
                 "  wWZZ  wZZ",
                 "   ss    ss"]),
    'etourdi': (19, ["",
                     "  K  K  K K",
                     "   KK    K",
                     "  K  K  K K",
                     ""]),
}
BOUCHE = {
    'normale': (25, ["           b", "       bBBb", ""]),
    'effort': (25, ["      BBBBBB", "      BDDDDB", "       BBBB"]),
    'cri': (24, ["      BBBBB", "     BdrrrdB", "     BddddB", "      BBBB"]),
    'etourdi': (25, ["      B  BB", "       BB  B", ""]),
}


def formes(pose='normale'):
    D = Dessin(J.MAT)
    for c in ('Pieds', 'Jambes', 'Torse', 'Bras'):
        J.base(D, c)
        L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
        if c == 'Pieds':          # les sandales : sangles croisées, semelle
            for y in (69, 71):
                L_([(19, y), (23, y + 1)], 'sandale:hi', ('sandale',)); L_([(40, y), (44, y + 1)], 'sandale:hi', ('sandale',))
        if c == 'Jambes':         # le pantalon : plis aux cuisses et aux genoux, arêtes de lumière
            for pts in ([(24, 50), (28, 53)], [(27, 49), (30, 52)], [(37, 50), (40, 53)], [(21, 61), (24, 60)],
                        [(41, 59), (44, 58)], [(40, 63), (44, 62)], [(20, 64), (23, 63)]):
                L_(pts, 'orange:deep', ('orange',))
            for pts in ([(22, 59), (21, 65)], [(37, 55), (39, 63)], [(26, 49), (24, 52)]):
                L_(pts, 'orange:hi', ('orange',))
            L_([(22, 56), (29, 56)], 'acier:shade', ('acier',))
        if c == 'Torse':          # la veste : plis, fermeture, épaules éclairées
            for pts in ([(24, 34), (27, 36)], [(36, 33), (38, 36)], [(29, 31), (31, 33)]):
                L_(pts, 'noir:deep', ('noir',))
            L_([(22, 31), (30, 30)], 'noir:hi', ('noir',))
            for pts in ([(28, 40), (30, 44)], [(36, 41), (37, 44)], [(25, 43), (27, 45)]):
                L_(pts, 'orange:deep', ('orange',))
            L_([(26, 38), (25, 41)], 'orange:hi', ('orange',))
            D.px(64, [(33, 31, 'acier:hi'), (33, 32, 'acier:shade')])
        if c == 'Bras':           # les manches : plis au coude, poignets
            for pts in ([(16, 36), (19, 38)], [(14, 39), (17, 40)], [(40, 37), (43, 38)], [(45, 39), (48, 40)]):
                L_(pts, 'noir:deep', ('noir',))
            L_([(17, 32), (21, 31)], 'noir:hi', ('noir',))
    # la tête : le blanc des yeux d'origine redevient peau (le visage est redessiné)
    J.base(D, 'Tete', remplace=lambda x, y, l: 'peau:base' if (y >= 19 and l in 'O01yz2' and x >= 24) else
           ('peau:base' if l in '34' else None))
    # les mèches : des pointes en plus, des sillons et des fils de lumière
    for b1, tip, b2 in (((40, 8), (45, 9), (41, 12)), ((19, 8), (15, 10), (20, 12))):
        meche(D, b1, tip, b2, 'cheveux:base')
    for pts in ([(27, 12), (25, 6)], [(31, 12), (31, 5)], [(35, 12), (37, 6)], [(39, 12), (42, 9)],
                [(23, 12), (20, 8)]):
        ligne_px(D, pts, 'cheveux:shade', sur=('cheveux',))
    for pts in ([(22, 7), (26, 4)], [(28, 4), (30, 3)]):
        ligne_px(D, pts, 'cheveux:hi', sur=('cheveux',))
    # le bandeau : la plaque gravée, ses rivets, un fil de lumière
    ligne_px(D, [(26, 13), (36, 13)], 'acier:hi', sur=('acier',))
    D.px(64, [(26, 16, 'acier:shade'), (37, 16, 'acier:shade'), (26, 14, 'acier:hi'), (37, 14, 'acier:hi')])
    # le visage
    x0 = 26
    y0, lig = VISAGE[pose]
    D.motif(64, x0, y0, lig, KF)
    y0, lig = BOUCHE[pose]
    D.motif(64, x0, y0, lig, KF)
    # les moustaches de renard (trois traits par joue) et le nez
    for j in range(3):
        if j != 1:
            D.motif(64, 26, 23 + j, ["mm"], KF, sur=('peau',))
            D.motif(64, 38, 23 + j, ["mm"], KF, sur=('peau',))
    D.motif(64, 25, 24, ["m"], KF, sur=('peau',))
    D.px(64, [(35, 23, 'peau:deep')])
    return D


F = Fabrique(J, formes, visages=('effort', 'cri', 'etourdi'), poids=.38, poids_tete=.7, contraste=1.55, ombre=.06,
             doux=('peau', 'cheveux'), metal=('acier',), ombre_mat={'peau': -.12})


def dessin():
    return F.dessin()


VISAGES = F.charger()['visages']
CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, None, devant)
