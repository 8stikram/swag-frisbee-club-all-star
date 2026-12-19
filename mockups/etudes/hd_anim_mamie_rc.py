# -*- coding: utf-8 -*-
# MAMIE TRAYETTE, REDESSINÉE EN C (19/12/2026, jouables paquet 1) : même
# placement, mêmes pièces, pivots et gestes que hd_anim_mamie.py (pas
# touché) ; le dessin est refait par-dessus (hd_jouable_c) :
#   - le visage : grosses lunettes rondes cerclées (verres qui brillent, les
#     yeux plissés derrière), sourcils blancs broussailleux, rides (pattes
#     d'oie, joues), le rouge à lèvres, la goutte au coin ;
#   - le chignon blanc en boucles, le casque vert : bord éclairé, jugulaire ;
#   - le treillis camouflage : taches qui gardent leur groupe (pas de trait
#     entre elles), plis aux coudes et à la taille, poche de poitrine à
#     rabat, ceinturon ; les rangers lacées ; la canne en bois veiné ;
#   - le rendu riche : rampes de 8 tons, volume en dégradé, plus d'ombre.
from hd_anim_mamie import *             # pièces, pivots, animations : les siennes
import hd_anim_mamie as _O
from hd_design import Dessin
from hd_jouable_c import Jouable, Fabrique, ligne_px

CLE = 'mamie_rc:64x80:canne'
NOM_JS, SORTIE = 'MAMIE_RC_HD', 'mamie_rc-hd-anim.donnees.js'

CAMO = {'groupe': 'treillis'}
J = Jouable(_O.CLE, {
    'treillis': ('ABCDEMNOP', ('#94a262', '#66753e', '#4c582c', '#353e1f', '#1c2210'), CAMO),
    'tache': ('FGHQ', ('#9a7448', '#7a5a36', '#5d4428', '#42301c', '#221a0e'), CAMO),
    'olive': ('IJK', ('#4a4a34', '#2e2e1f', '#222316', '#17180f', '#0c0c08'), CAMO),
    'casque': ('bcdef', ('#8aa66e', '#648250', '#4b653a', '#35492b', '#1a2615')),
    'peau': ('RSTUV', ('#fbe2cc', '#efc3a0', '#d49f7c', '#a8745a', '#5a3424')),
    'cheveux': ('WXYZa', ('#ffffff', '#e8eaf0', '#c6cad4', '#9ca1ad', '#5e626e')),
    'lunette': ('gh', ('#5a5048', '#3a3430', '#2a2624', '#20242c', '#101216'), {'separe': False, 'exact': True}),
    'verre': ('', ('#ffffff', '#d8ecf4', '#a8c8d8', '#6a8a9c', '#2a3a44'), {'separe': False, 'exact': True}),
    'levre': ('v', ('#e84a4a', '#b51c1c', '#7a0c0c', '#4a0606', '#200202'), {'separe': False, 'exact': True}),
    'goutte': ('wx', ('#a8dcf0', '#63abca', '#457b92', '#2a5468', '#12283a'), {'separe': False, 'exact': True}),
    'botte': ('lmnop', ('#8a7e50', '#6a603c', '#4a432a', '#231f13', '#0c0b07')),
    'bois': ('qrs', ('#8a5a30', '#734624', '#522f16', '#362011', '#1a0e06'), {'separe': False}),
})
KF = {'g': 'lunette:base', 'G': 'lunette:hi', 'r': 'verre:hi', 'v': 'verre:base', 'V': 'verre:shade',
      'K': 'lunette:deep', 'W': 'cheveux:hi', 'w': 'cheveux:shade', 's': 'peau:shade', 'S': 'peau:deep',
      'l': 'levre:base', 'L': 'levre:shade', 'h': 'levre:hi'}


def formes(pose='normale'):
    D = Dessin(J.MAT)
    L_ = lambda pts, m, sur: ligne_px(D, pts, m, sur=sur)
    # la canne (son haut, caché sous la main, est rendu par completer)
    J.base(D, 'canne')
    L_([(46, 54), (46, 75)], 'bois:hi', ('bois',))
    for y in (58, 63, 69):
        D.px(64, [(47, y, 'bois:deep')], sur=('bois',))
    J.base(D, 'Jambes')
    for pts in ([(31, 63), (33, 64)], [(35, 66), (37, 67)], [(30, 68), (32, 69)]):
        L_(pts, 'treillis:deep', ('treillis', 'tache', 'olive'))
    J.base(D, 'Pieds')
    for y in (72, 74):
        L_([(30, y), (31, y)], 'botte:hi', ('botte',)); L_([(36, y), (37, y)], 'botte:hi', ('botte',))
    L_([(29, 76), (39, 76)], 'botte:deep', ('botte',))
    J.base(D, 'Bras')
    for pts in ([(24, 47), (26, 48)], [(43, 47), (45, 48)]):
        L_(pts, 'treillis:deep', ('treillis', 'tache', 'olive'))
    L_([(23, 49), (24, 48)], 'treillis:hi', ('treillis',))
    J.base(D, 'Torse')
    # la poche de poitrine à rabat, le ceinturon, les plis
    L_([(34, 47), (38, 47)], 'olive:base', ('treillis', 'tache', 'olive'))
    L_([(34, 48), (38, 48)], 'treillis:hi', ('treillis', 'tache', 'olive'))
    D.px(64, [(36, 48, 'bois:hi')], sur=('treillis', 'tache', 'olive'))
    L_([(27, 56), (40, 56)], 'olive:deep', ('treillis', 'tache', 'olive'))
    D.px(64, [(33, 56, 'bois:hi'), (34, 56, 'bois:base')], sur=('treillis', 'tache', 'olive'))
    for pts in ([(29, 50), (30, 54)], [(39, 51), (38, 54)], [(31, 58), (33, 59)]):
        L_(pts, 'treillis:deep', ('treillis', 'tache', 'olive'))
    # la tête : le visage d'origine (lunettes, bouche) redevient peau, il est redessiné
    J.base(D, 'Tete', remplace=lambda x, y, l: 'peau:base' if (l in 'ghvwx' or (l == 'W' and y == 34 and x >= 35))
           else None)
    L_([(34, 28), (38, 27)], 'casque:hi', ('casque',))
    L_([(32, 33), (44, 33)], 'casque:deep', ('casque',))
    for pts in ([(29, 38), (31, 37)], [(30, 41), (32, 40)], [(29, 43), (31, 43)]):
        L_(pts, 'cheveux:shade', ('cheveux',))
    D.motif(64, 34, 34, [" WWw  WWw",
                         " gggg gggg",
                         "ggrvVgggrVg",
                         " gvKVg gKVg",
                         " gggg gggg"], KF)
    D.motif(64, 35, 39, [" s     s", "", "   Lll", "    LS"], KF, sur=('peau',))
    D.px(64, [(44, 36, 'peau:deep'), (44, 38, 'peau:deep'), (45, 39, 'peau:shade'),
              (41, 42, 'goutte:base'), (41, 43, 'goutte:hi'), (41, 44, 'goutte:shade')])
    return D


F = Fabrique(J, formes, poids=.38, poids_tete=.7, contraste=1.55, ombre=.06,
             doux=('peau', 'cheveux'), ombre_mat={'peau': -.12})


def dessin():
    return F.dessin()


VISAGES = {}

CONTOURS = F.contours()


def completer(pieces, devant):
    # le dessous caché : celui de la fiche d'origine, plus ses pixels sous les pièces de devant
    F.completer_tout(pieces, PIECES, None, devant)
