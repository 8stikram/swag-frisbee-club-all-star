# -*- coding: utf-8 -*-
# LE PIKURIFFLEUR (ch. 9, le petit monstre de Kaibagrid qu'on capture et qui
# vit au vaisseau), REPRISE C (19/12/2026, alliés paquet 3) : la même fusion
# Pikachu × Kuriboh × Scutter × Niffleur (hd_anim_pikuriffleur.py, pas
# touché), même boule de poils brune, mêmes oreilles jaunes au bout noir, même
# queue en éclair, même bec plat, même poche à pièces, même carapace, mêmes
# gestes. Le design enrichi : MIGNON ET MALICIEUX au premier coup d'œil :
#   - les YEUX redessinés au pixel : grands, la paupière tombante d'un air
#     de « j'ai rien fait », les pupilles qui lorgnent de côté (vers ton
#     or), le reflet blanc ;
#   - le SOURIRE EN COIN dans le bec (plus clair, moins lame), sa petite dent ;
#   - la joue rouge qui CRÉPITE (deux étincelles jaunes) ;
#   - la HOUPPETTE de poils sur le crâne ;
#   - le BUTIN : la grosse BAGUE d'or au rubis volée, brandie dans la patte ;
#   - le PELAGE NET : la boule repeinte en dégradé régulier, lumière en haut
#     à gauche, la poche sombre où brillent les pièces ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_monstres_rc as MR
from hd_formes import ton, ellipse_pts as E

# les yeux au pixel : le sourcil qui tombe sur le coin intérieur (l'air
# malin), les grosses pupilles qui lorgnent de côté, le reflet blanc
YEUX = ["bb         bb",
        "wwbbbb bbbbww",
        "wwkwkk wwkwkk",
        "wwkkkk wwkkkk",
        "wwkkkk wwkkkk",
        " wwww   wwww "]
# le bec : la fente de la bouche relevée en coin, la petite dent
BOUCHE = ["k         ",
          " kkkkkkkk k",
          "   w    kk "]
# le butin : la bague d'or au rubis volée, qui dépasse de la poche
BAGUE = ["  CcC  ",
         "  ccR  ",
         " OoooO ",
         "Oo   oO",
         "O     O",
         "Oo   oO",
         " OoooO "]


def pelage(D):
    """Le pelage NET : la boule repeinte au pixel en dégradé régulier (lumière
    en haut à gauche), quatre tons en bandes tramées à la frontière, sur le
    poil seulement (les yeux, le bec, la poche et la carapace restent)."""
    cx, cy, r = 32.0, 63.4, 12.6
    G = D.rendre(64, 80, contour='jingle', interdites=4)        # le trait reste
    rows = []
    for y in range(44, 78):
        ln = ''
        for x in range(18, 46):
            c = G[y][x]
            if not c or c[0] not in ('poil', 'ventre') or c[1] in ('out', 'deep'):
                ln += ' '; continue
            dx, dy = (x - cx) / r, (y - cy) / r
            d = (dx * dx + dy * dy) ** .5
            l = (-.62 * dx - .78 * dy) * .9 + .28 - .55 * max(0, d - .6)
            l += .06 if (x + y) % 2 else -.06                      # la trame à la frontière
            ln += 'h' if l > .66 else 'b' if l > .02 else 's' if l > -.42 else 'd'
        rows.append(ln)
    D.motif(64, 18, 44, rows, {'h': 'poil:hi', 'b': 'poil', 's': 'poil:shade', 'd': 'poil:deep'}, sur=('poil', 'ventre'))


def details(D, nom):
    D.mat['bec'] = ton('#d0aa98', '#7a5446', '#5e4034', '#422a22', '#160806', seuils=(.26, .56, .86), groupe='bec')
    D.mat['poche'] = ton('#c89060', '#5e3418', '#4a2810', '#341a08', '#120602', seuils=(.3, .6, .86), groupe='poche')
    D.calque('Tête', 'Tête')
    # ---- la houppette de poils sur le crâne
    D.poly([(20.6, 40.4), (21.0, 36.6), (22.4, 39.2), (23.6, 35.8), (24.6, 39.0), (26.2, 37.0), (26.4, 40.6)], 'poil')
    D.trait([(23.4, 36.8), (23.6, 39.4)], .4, 'poil:hi')

    pelage(D)
    k = {'k': 'oeil', 'w': 'blanc', 'W': 'blanc:hi', 'b': 'poil:deep', 'o': 'or', 'O': 'or:deep',
         'c': 'joue', 'C': 'joue:hi'}
    # ---- les yeux (sauf quand il crépite : les yeux plissés d'origine)
    if nom == 'normale':
        D.motif(64, 25, 55, YEUX, k)
    elif nom == 'vole':
        D.motif(64, 25, 55, [r.replace('k', 'O') for r in YEUX], k)
    D.motif(64, 39, 64, BOUCHE, k)
    # la joue qui crépite : deux étincelles
    D.motif(64, 21, 60, ["C ", " o", "o "], k)
    D.motif(64, 23, 62, [" cc", "ccc"], k)
    # ---- la carapace de Scutter : ses plaques et son reflet
    cx, cy = 24.0 - 6.2, 47.6 - 1.6
    D.trait([(cx - 3.0, cy + 1.4), (cx + .8, cy - 3.0)], .45, 'carapace:deep')
    D.trait([(cx - 1.6, cy + 3.0), (cx + 2.4, cy - 1.4)], .45, 'carapace:deep')
    D.trait([(cx - 3.4, cy - .8), (cx - 1.4, cy - 3.0)], .5, 'carapace:hi')
    # ---- la bague au rubis, brandie dans la patte proche, bien à part des pièces
    D.calque('Bras proche', 'Bras proche')
    D.motif(64, 13, 64, BAGUE, dict(k, R='joue:deep'))
    return D


MR.monstre(sys.modules[__name__], 'pikuriffleur', 'pikuriffleur_rc:64x80:normale', (('Tête', 'torse'),),
           visages=('crepite', 'vole'), details=details, poids=.55, poids_tete=.8, contraste=1.3, ombre=.08, plafond=56, metal=('or',),
           r=6, budget=9)
NOM_JS = 'PIKURIFFLEUR_HD'
