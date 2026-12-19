# -*- coding: utf-8 -*-
# LUMINAE (ch. 8, alliée), REPRISE C v2 (19/12/2026, alliés paquet 1) : la
# même fille d'Umbra (hd_anim_luminae.py, design A validé, pas touché), mêmes
# cheveux d'argent, même veste courte blanche, même jupe plissée indigo, même
# cape, même aile dorée, même lame-clé, même disque, mêmes gestes.
# v2 (retour du joueur : « son visage est moche, on n'arrive pas trop à voir
# chaque élément ») :
#   - LE VISAGE REDESSINÉ façon héroïne d'anime, sur la structure des visages
#     validés (Sora, le Gardien, Léon) : grands yeux violets cerclés de cils
#     noirs, le reflet clair dans l'iris, le nez fin, la petite bouche, l'ombre
#     douce sous la frange, les joues rosées ; la frange d'argent en mèches
#     nettes, cernée d'un trait plus sombre ;
#   - LA LISIBILITÉ : moins de petits détails (plus de liserés d'or sur la
#     veste, plus d'ourlet doré sur la jupe, plus de manchettes), des formes
#     plus grandes et contrastées ; trois accents d'or forts seulement : la
#     ceinture, l'ourlet et l'agrafe de la cape, la garde de la lame ;
#   - la CAPE pleine, des épaules au mollet, d'un violet nuit plus sombre que
#     la jupe (elles ne se confondent plus), doublée de lavande entre les
#     jambes (dans CAPES avec la chevelure du dos : elles ondulent) ;
#   - l'AILE et la LAME d'un or plus franc, cernées d'or sombre : elles se
#     détachent du blanc de la veste et du corps ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ton, ellipse_pts as E

# LA TÊTE, au gabarit du roster (pixels du 64x80, coin en (22, 8)) :
# a b c e les cheveux (reflet, fond, ombre, trait), N J K L la peau, l les
# cils, W le blanc, 1 z y l'iris (sombre, violet, reflet), r m la bouche,
# p le rose des joues.
TETE = ["       eeeeee       ",
        "     eeaaabbbee     ",
        "    eaaabbbbbbbe    ",
        "   eaabbbbbbbbbce   ",
        "  eaabbbcbbbbbbbce  ",
        " eabbbbcbbbcbbbbbce ",
        " eabbbacbbacbbbcbbce",
        "eabbbacbbbacbbbacbce",
        "eabbbbcbbbbcbbbbcbce",
        "eabbbcKbbbcKKbbbcKce",
        "eabbcKlllllKKllllKce",
        "eabbcNlW111JJ111lJce",
        "eabbcNNWzWzJJzWzKJce",
        "eabbcNNNyzyJJyzyJKce",
        "eabbcNNpNJJJKJJJpKce",
        "eabbcNNNJJJJJJJJKKce",
        "eabbcNNJJJrrJJJKKce ",
        "eabbcNNJJJJJJKKKce  ",
        "eabbc NJJJJKKKce    ",
        "eabbc   NJJKKe      ",
        "eabc     JKK        "]
CRIE = {16: "eabbcNNJJmmmmJJKKce ", 17: "eabbcNNJJJrrJKKKce  "}
CLES = {'a': 'cheveux:hi', 'b': 'cheveux', 'c': 'cheveux:shade', 'e': 'cheveux:deep',
        'N': 'visage:hi', 'J': 'visage', 'K': 'visage:shade', 'L': 'visage:deep',
        'l': 'sourcil:out', 'W': 'blanc', '1': 'yeux:deep', 'z': 'yeux', 'y': 'yeux:hi',
        'r': 'bouche', 'm': 'bouche:deep', 'p': 'bouche:hi', 'o': 'or', 'O': 'or:hi'}


def details(D, nom):
    # ---- les matières : le teint un rien rosé, l'or franc de l'aile et de la
    # lame, la cape violet nuit
    D.mat['visage'] = ton('#ffe8de', '#f8d2b8', '#e2ab8e', '#b07a64', '#4e2a1c', separe=False)
    D.mat['aile'] = ton('#fff8d0', '#ffd24a', '#f0a820', '#b86e0e', '#5a3006', seuils=(.3, .62, .88), groupe='aile')
    D.mat['lame'] = ton('#ffffff', '#fff2b0', '#ffd24a', '#c88a1a', '#5a3a06', seuils=(.3, .62, .88), groupe='lame')
    D.mat['cape'] = ton('#9a8af0', '#3c2e8a', '#2c2068', '#1c144a', '#0a0620', seuils=(.26, .56, .84), groupe='cape')
    D.mat.setdefault('gemme', ton('#f4dcff', '#b46aff', '#8a3ae0', '#5a1aa8', '#200840', separe=False))
    D.mat.setdefault('doublure', ton('#ece6ff', '#a898e8', '#8070c8', '#5a4aa0', '#241c50', seuils=(.3, .62, .88),
                                     groupe='doublure'))

    # ---- moins de petits détails : les liserés d'or de la veste, l'ourlet doré
    # de la jupe et les manchettes retirés (la ceinture et l'agrafe restent)
    def petit_or(f):
        if f[1].split(':')[0] != 'or': return False
        x0, y0, x1, y1 = f[2]
        if f[4][0] in ('Bras proche', 'Bras lointain'): return True
        if f[4][0] == 'Corps': return not (35.0 <= y0 <= 35.6 or 23.0 <= y0 <= 23.4)
        return False
    D.formes = [f for f in D.formes if not petit_or(f)]

    # ---- la cape pleine, des deux épaules à mi-mollet (derrière l'ancienne) :
    # le violet nuit sur les bords, la doublure lavande entre les jambes,
    # l'ourlet d'or
    def cape():
        D.poly([(17.0, 23.4), (26.0, 22.6), (31.6, 23.4), (35.6, 29.0), (37.8, 38.0), (39.6, 49.6), (36.0, 50.6),
                (32.0, 49.8), (28.0, 50.8), (24.0, 49.8), (20.0, 50.8), (16.0, 49.8), (11.8, 50.4),
                (12.8, 38.0), (14.8, 29.4)], 'cape')
        D.poly([(16.4, 43.0), (34.4, 43.0), (35.2, 49.6), (32.0, 48.8), (28.0, 49.8), (24.0, 48.8), (20.0, 49.8),
                (16.0, 48.8)], 'doublure')
        D.trait([(12.0, 50.2), (16.0, 49.6), (20.0, 50.6), (24.0, 49.6), (28.0, 50.6), (32.0, 49.6), (36.0, 50.4),
                 (39.4, 49.4)], .8, 'or')
    MR.inserer(D, 'Cape', cape, derriere=True)

    # ---- l'aile et la lame : cernées d'or sombre, détachées du corps
    def aile():
        D.trait([(18.6, 25.6), (6.0, 19.0)], .5, 'aile:deep')
        D.trait([(18.6, 26.6), (5.0, 26.0)], .5, 'aile:deep')
    MR.inserer(D, 'Aile', aile)

    # ---- l'agrafe de la cape, son améthyste (accent d'or)
    def agrafe():
        D.poly(E(29.2, 24.2, 1.4, 1.4, 12), 'or')
        D.poly(E(29.2, 24.2, .8, .8, 8), 'gemme')
    MR.inserer(D, 'Corps', agrafe)

    # ---- la tête, redessinée (les pixels d'origine de la tête retirés)
    D.retouches[64] = [r for r in D.retouches.get(64, []) if r[3][0] != 'Tête']
    D.calque('Tête', 'Tête')
    rows = list(TETE)
    if nom == 'crie':
        for k, v in CRIE.items(): rows[k] = v
    D.motif(64, 22, 8, rows, CLES)
    D.motif(64, 25, 10, ["Oo", "oo"], CLES)                                            # la barrette d'or
    D.motif(64, 26, 11, ["g"], {'g': 'gemme'})
    return D


S.bestiaire(sys.modules[__name__], 'luminae', 'normale', 'luminae_rc:64x80:normale', details,
            capes=('cape', 'cheveux'), poids=.5, poids_tete=.86, plafond=58, contraste=1.45, ombre=.06,
            metal=('or', 'garde'), doux=('aile', 'lame', 'disque', 'doublure'))
NOM_JS = 'LUMINAE_HD'
