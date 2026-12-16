# -*- coding: utf-8 -*-
# MARCO en 64x80 (16/12/2026, v3) — chapitre 4, « Le Projet Alphonse ».
# Le flingueur NARCOLEPTIQUE du trio. La v2 (pistolero en long manteau et
# écharpe) ne collait pas au JDR : Marco est un YORDLE (fiche du JDR, voir
# docs/lore-mode-histoire.md) ; on garde la base de la v2 (squelette, pièces,
# lunettes rondes de laiton, cheveux noirs, visages « normale / dort /
# reveil ») et on le recorrige :
#   - TOUT PETIT (1 m 10) : il tient dans le bas du cadre, une GROSSE TÊTE
#     sur un petit corps (le haut du crâne vers y 24, les pieds au sol) ;
#   - la peau bien VERTE de Yordle ; deux GRANDES OREILLES POINTUES, la
#     droite (la proche, à gauche de l'image) SCOTCHÉE ;
#   - (précisé par lui le 16/12) les cheveux noirs BRILLANTS, raie au milieu,
#     en rideaux ; les oreilles JAUNÂTRES, celle de droite rabattue et
#     scotchée SUR LA TÊTE ; le GROS NEZ ROND ORANGE ; les yeux BLEUS au regard
#     malicieux, le LARGE SOURIRE plein de dents, la mâchoire carrée, le menton
#     en avant ; les lunettes « META » qui filment (monture noire, voyant
#     rouge) ; des TN ROSES aux pieds ;
#   - TORSE NU, VENTRE ROND ;
#   - le BAGGY ROSE BONBON trop grand, qui tombe en plis sur les chevilles ;
#   - les grosses BRETELLES MARRON à BOUCLES DORÉES ;
#   - de petits pieds verts nus.
# RETOUCHE DU 16/12 (soir), calée sur l'image de référence validée par lui :
#   - la FRANGE NOIRE AU CARRÉ (coupe au bol, droite sur le front, les côtés
#     jusqu'à la mâchoire) ;
#   - les lunettes « meta » à MONTURE ROSE, la LED rouge ;
#   - les DEUX grandes oreilles pointues bien à l'horizontale ; la lointaine
#     SCOTCHÉE au ruban GRIS ARGENT ;
#   - le sourire CARNASSIER, plein de dents pointues ;
#   - le baggy rose jusqu'aux chevilles et les PIEDS NUS verts (plus de TN) ;
#   - soude / final : la peau violette autour des lunettes, le FLOCON ORANGE
#     LUMINEUX sur l'avant-bras.
# Visages : « normale » (à moitié endormi), « dort » (yeux fermés, « z »),
# « reveil » (les yeux grands ouverts, en sursaut).
import math
from hd_alphonse import Figure, rendre, ton, rampe, uni, PEAU_CLAIRE, capsule, membre_conique

SQUELETTE = {
    'cou': (32.0, 50.0), 'taille': (32.0, 63.0), 'bassin': (32.0, 65.0),
    'epaule_p': (24.6, 53.0), 'coude_p': (22.8, 58.0), 'main_p': (22.8, 62.4),
    'epaule_l': (41.0, 53.0), 'coude_l': (43.6, 57.6), 'main_l': (44.0, 62.0),
    'hanche_p': (28.0, 66.0), 'genou_p': (27.6, 71.0), 'cheville_p': (27.0, 76.0),
    'hanche_l': (37.4, 66.0), 'genou_l': (37.8, 71.0), 'cheville_l': (38.2, 76.0),
    'dos_tete': (33.0, 40.0),
}

# la peau verte de Yordle : reflet tirant sur le jaune, ombre vers le vert-bleu
PEAU_VERTE = ('#dcf7a6', '#96d264', '#65a650', '#43803f', '#1e4424')
ROSE_BONBON = ('#ffe0f0', '#ff94c8', '#e462a8', '#b23e84', '#5c1846')

MAT = {
    'peau':    ton(PEAU_VERTE, seuils=(.16, .64, 9)),
    'oreille': ton(('#fffad0', '#ecdc78', '#c4b04a', '#948232', '#4a4018'), seuils=(.2, .6, 9)),
    'nez':     ton(('#ffe0b8', '#ff9a3a', '#d8701e', '#a04c10', '#502408'), seuils=(.26, .62, 9)),
    'monture': ton(('#ffd0f0', '#ff4ac0', '#d42a98', '#8a1662', '#3a0628'), separe=False),
    'tn':      ton(('#ffd0ec', '#ff4aa8', '#d02a86', '#9a1a62', '#4a0a2e'), seuils=(.28, .62, 9)),
    'semelle': ton(('#ffffff', '#f4f0f4', '#cfc6d0', '#9a90a0', '#4a4250'), separe=False),
    'rec':     uni('#ff2a2a'),
    'baggy':   ton(ROSE_BONBON, seuils=(.18, .6, 9)),
    'cuir':    ton(rampe('#7a4a2a', eclat=.16), seuils=(.3, .66, 9)),
    'scotch':  ton(('#ffffff', '#d4d8e0', '#a8aeb8', '#7a808c', '#3e424a'), separe=False),   # le ruban gris argent
    'or':      ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), separe=False),
    'cheveux': ton(('#7676a8', '#34344c', '#262638', '#1a1a28', '#0a0a12'), seuils=(.22, .6, 9)),
    'laiton':  ton(('#ffe8a0', '#d8a03a', '#a8701c', '#704810', '#3a2408'), separe=False),
    'verre':   ton(('#ffffff', '#d8f4ff', '#a8d8ec', '#6aa8c4', '#2a5a70'), separe=False),
    'blanc':   uni('#fbfdff'),
    'pupille': uni('#1a2a3a'),
    'iris':    uni('#3a7ae8'),
    'z':       uni('#c8ffe8'),
    'bave':    uni('#bfe8ff'),
    # les tenues des actes suivants
    'fourrure': ton(('#a8a49a', '#6e6a62', '#545048', '#3c3832', '#1c1a16'), seuils=(.2, .6, 9)),
    'raie':    uni('#f4f4f8'),
    'biscotte': ton(('#fff0c0', '#e8c070', '#c8944a', '#9a6a30', '#4e3010'), seuils=(.26, .64, 9)),
    'moisi':   uni('#7ab04a'),
    'soudure': ton(('#ffffff', '#b8bcc8', '#8a8e9c', '#5a5e6c', '#2a2c36'), separe=False),
    'irrite':  ton(('#e8b0f0', '#b06ad0', '#8a4aae', '#63328a', '#341a4a'), separe=False),
    'flocon':  ton(('#fff2b0', '#ffa62a', '#ff6a10', '#c83a10', '#5a1a08'), separe=False),
    'lueur':   ton(('#fffbe0', '#ffe066', '#f2b632', '#c8861c', '#6a4410'), separe=False),
}

C = {'p': 'peau', 'P': 'peau:shade', 'k': 'peau:deep', 'K': 'peau:out', 'h': 'peau:hi',
     'l': 'monture:hi', 'L': 'monture', 'M': 'monture:deep', 'd': 'peau:hi', 'e': 'rec', 'a': 'cheveux:hi', 'A': 'cheveux:shade', 'v': 'verre', 'w': 'verre:hi', 'W': 'blanc', 'i': 'iris',
     'o': 'pupille', 'z': 'z', 'q': 'or', 'Q': 'or:shade', 'n': 'cheveux:out', 'b': 'bave',
     's': 'scotch', 'S': 'scotch:shade', 'c': 'cuir:shade', 'm': 'moisi', 'r': 'raie',
     'f': 'flocon:hi', 'F': 'flocon', 'R': 'flocon:shade', 'x': 'soudure', 'X': 'soudure:shade',
     'y': 'lueur:hi', 'Y': 'lueur', 'u': 'irrite', 'U': 'irrite:shade'}

# L'ÉVOLUTION DE SA TENUE, acte par acte (fiche du JDR) : le même dessin,
# quelques ajouts.
#   acte1  (Zaun)     : la tenue de base ;
#   targon (acte 2)   : + l'écharpe en fourrure de blaireau muté, la biscotte
#                       moisie tenue comme un sceptre ;
#   soude  (acte 3)   : les lunettes SOUDÉES au crâne, la peau violette et
#                       irritée autour, le flocon brûlant sur le bras ;
#   final  (acte 4)   : comme soude, le baggy déchiré aux genoux, la poche
#                       qui luit d'or (la pièce d'Alphonse).
TENUES = ('acte1', 'targon', 'soude', 'final')

# LES LUNETTES « META » qui filment en permanence (monture noire épaisse,
# l'œil de la caméra et son voyant rouge) et les yeux BLEUS derrière :
# lignes 37 à 41 ; verre proche x 25..31, verre lointain x 35..40.
def _lunettes(proche, lointain):
    PROCHE = ["LLLLLLL", "L{}L", "L{}L", "L{}L", " LLLLL "]
    LOIN = ["LLLLLL", "L{}L", "L{}L", "L{}L", " LLLL "]
    out = []
    for j in range(5):
        a = PROCHE[j].format(proche[j - 1]) if 1 <= j <= 3 else PROCHE[j]
        b = LOIN[j].format(lointain[j - 1]) if 1 <= j <= 3 else LOIN[j]
        out.append(a + ("LLL" if j == 0 else "   ") + b)
    return out


YEUX = {
    # le regard intense et malicieux : la paupière en biais, l'iris bleu en coin
    'normale': _lunettes(["nnnnn", "WWiio", "vWiiv"], ["nnnn", "Wiio", "vWiv"]),
    # les yeux fermés : un trait, et le verre vide dessous
    'dort': _lunettes(["kkkkk", "nnnnn", "vvvvv"], ["kkkk", "nnnn", "vvvv"]),
    # le sursaut : grands ouverts, les pupilles en tête d'épingle
    'reveil': _lunettes(["WWWWW", "WWioW", "WWiiW"], ["WWWW", "WioW", "WiiW"]),
}


def dessin(visage='normale', sans=(), tenue='acte1'):
    F = Figure(MAT, sans)
    soude = tenue in ('soude', 'final')

    # ---- derrière la tête : l'oreille lointaine, longue et pointue
    F.p('dos_tete')
    F.poly([(40.0, 36.0), (46.0, 34.4), (53.0, 32.6), (60.4, 30.4), (57.0, 35.0), (51.0, 38.6), (45.0, 41.0),
            (40.0, 42.0)], 'oreille')
    F.trait([(45.0, 38.0), (56.0, 33.4)], 1.2, 'oreille:shade')                      # le creux de l'oreille
    # le ruban gris argent enroulé autour de l'oreille, en deux tours qui se croisent
    F.poly([(46.6, 33.6), (50.6, 32.6), (52.0, 39.2), (48.0, 40.4)], 'scotch')
    F.trait([(47.0, 34.2), (49.6, 39.6)], .6, 'scotch:shade')
    F.trait([(50.0, 33.0), (51.4, 38.6)], .6, 'scotch:hi')

    # ---- le bras lointain (haut) : petit, nu
    F.p('bras_l_haut')
    capsule(F, (41.0, 53.0), (43.6, 57.6), 3.6, 'peau')

    # ---- les jambes : le BAGGY ROSE trop grand, qui tombe en plis sur les chevilles
    for c, (hx, gx, cx) in (('l', (37.4, 37.8, 38.2)), ('p', (28.0, 27.6, 27.0))):
        F.p('cuisse_' + c)
        membre_conique(F, (hx, 65.0), (gx, 71.6), 10.0, 9.2, 'baggy')
        F.p('tibia_' + c)
        F.poly([(gx - 4.6, 70.6), (gx + 4.6, 70.6), (cx + 5.4, 75.4), (cx + 4.8, 77.2), (cx - 4.8, 77.2),
                (cx - 5.4, 75.4)], 'baggy')
        F.trait([(gx - 3.0, 72.4), (gx + 2.6, 73.8)], .8, 'baggy:shade')                # les plis qui s'entassent
        F.trait([(cx - 4.0, 74.4), (cx + 3.2, 75.2)], .8, 'baggy:shade')
        if tenue == 'final':                                                             # déchiré aux genoux
            F.p('cuisse_' + c)
            F.motif(int(gx) - 2, 69, [" p p", "pPpk", " k k"], C)
            if c == 'p':                                                                 # la poche qui luit d'or
                F.motif(int(hx) - 4, 65, [" Yy ", "YyyY", "YyyY", " YY "], C)
        F.p('pied_' + c)
        # les PIEDS NUS verts, larges et plats, les orteils devant
        F.poly([(cx - 3.4, 75.6), (cx + 2.4, 75.6), (cx + 5.0, 76.8), (cx + 5.8, 79.0), (cx - 3.6, 79.0)], 'peau')
        F.motif(int(cx + 2), 78, ["k k"], C, sur=('peau',))                             # les orteils

    # ---- le buste : torse nu, VENTRE ROND, grosses bretelles marron
    F.p('torse')
    # le baggy, trop grand : la taille tombe bas, en plis, sous le ventre
    F.poly([(22.4, 62.0), (43.6, 62.0), (44.6, 67.4), (21.0, 67.4)], 'baggy')
    for x in (24.6, 29.6, 35.0, 40.4):
        F.trait([(x, 64.4), (x + .6, 67.0)], .7, 'baggy:shade')
    # le petit torse, et le ventre rond qui pousse vers l'avant (à droite)
    F.poly([(25.0, 51.6), (28.0, 50.4), (37.0, 50.4), (40.6, 51.6), (41.4, 55.6), (24.4, 56.0)], 'peau')
    F.ell(33.6, 58.4, 9.6, 6.8, 'peau')
    F.trait([(27.6, 54.4), (31.4, 54.8)], .7, 'peau:shade')                            # le pli sous les pecs
    F.motif(34, 61, ["k"], C)                                                            # le nombril
    F.trait([(30.0, 56.0), (32.0, 55.6)], .7, 'peau:hi')                               # le reflet du ventre
    # les deux grosses bretelles qui suivent le ventre, boucles dorées
    F.trait([(28.4, 64.0), (27.6, 58.6), (28.4, 50.6)], 2.4, 'cuir')
    F.trait([(38.6, 64.0), (39.8, 58.6), (37.6, 50.6)], 2.4, 'cuir')
    F.motif(27, 57, ["qqq", "qQq", "QQQ"], C)
    F.motif(38, 57, ["qqq", "qQq", "QQQ"], C)
    # l'ombre portée de la grosse tête sous le menton
    F.trait([(27.0, 51.0), (38.6, 51.0)], 1.2, 'peau:deep')

    # ---- la tête : GROSSE, la mâchoire carrée, le menton en avant
    F.p('tete')
    F.ell(31.6, 39.6, 12.0, 10.0, 'peau')
    F.poly([(21.6, 41.0), (42.8, 41.0), (43.6, 46.0), (45.0, 49.6), (41.0, 51.6), (28.0, 51.6), (23.2, 48.6)], 'peau')
    F.trait([(28.6, 51.0), (40.6, 51.0)], .8, 'peau:shade')                            # le dessous du menton
    # les cheveux noirs BRILLANTS, raie au milieu, en rideaux de chaque côté du front
    # (16/12 soir) la coupe au CARRÉ : le casque de cheveux, la frange droite
    # coupée net au ras des lunettes, les côtés jusqu'à la mâchoire
    F.poly([(20.0, 47.0), (19.0, 36.0), (20.4, 30.6), (24.0, 27.0), (29.0, 25.4), (35.0, 25.4), (40.4, 27.0),
            (44.0, 30.6), (45.4, 35.0), (44.6, 36.6), (24.6, 36.6), (24.6, 41.0), (23.8, 44.0), (22.8, 46.0),
            (21.8, 44.6), (21.0, 47.6)], 'cheveux')
    F.motif(25, 36, ["n n  n   n  n  n  n"], C, sur=('peau',))                       # les mèches de la frange
    F.trait([(25.0, 26.6), (21.6, 31.6)], .9, 'cheveux:hi')                            # les reflets brillants
    F.trait([(30.0, 25.0), (38.0, 25.4)], .9, 'cheveux:hi')
    F.trait([(21.2, 36.0), (21.0, 43.0)], .7, 'cheveux:hi')
    F.trait([(23.6, 37.0), (23.4, 45.6)], .7, 'cheveux:shade')
    # l'oreille proche, JAUNÂTRE, rabattue et SCOTCHÉE sur la tête (pour ne pas
    # prendre de coup quand il tombe)
    # l'oreille proche, JAUNÂTRE, grande et pointue, à l'horizontale vers la gauche
    F.poly([(21.0, 37.6), (15.0, 35.6), (8.0, 33.0), (3.0, 31.6), (6.6, 35.6), (12.0, 39.6), (17.6, 42.4),
            (21.4, 43.4)], 'oreille')
    F.trait([(8.0, 34.4), (18.0, 39.6)], 1.1, 'oreille:shade')
    # le GROS NEZ ROND ORANGE
    F.ell(42.2, 43.2, 3.0, 2.8, 'nez')
    # LES LUNETTES « META » : la branche noire jusqu'à l'oreille, la caméra
    F.trait([(21.0, 38.4), (25.0, 38.4)], .9, 'monture:deep')
    vis = visage if visage in YEUX else 'normale'
    if soude:
        # la peau violette, irritée, tout autour des verres (sur la peau seulement)
        bord = [(x, y) for x in range(23, 43) for y in (35, 42)] + [(x, y) for y in range(35, 43) for x in (23, 42)]
        for (x, y) in bord:
            F.motif(x, y, ["u" if (x + y) % 3 else "U"], C, sur=('peau',))
    F.motif(25, 37, YEUX[vis], C)
    F.motif(25, 37, ["e"], C)                                                            # le voyant rouge : ça filme
    F.motif(40, 37, ["l"], C)                                                            # l'œil de la caméra
    if soude:
        # les lunettes SOUDÉES au crâne : de gros points de soudure argentés
        F.motif(24, 37, ["x        x      x", "", "X                X", "", "  x  x    x   x"], C)
    # le LARGE SOURIRE, les dents bien visibles (ou la bouche du dormeur)
    if visage == 'reveil':
        F.motif(34, 45, ["KKKKKK", "KkkkkK", "KWWWWK", " KKKK "], C)
    elif visage == 'dort':
        F.motif(35, 47, ["KKKK"], C)
    else:
        F.motif(31, 45, ["K         K", "KKKKKKKKKKK", "KWWWWWWWWWK", " KWKWKWKWK ", "  KKKKKKK  "], C)
    F.motif(26, 44, ["PP"], C, sur=('peau',))                                            # la joue
    if visage == 'dort':
        F.motif(37, 48, ["b", "b"], C)                                                    # le filet de bave
        F.motif(46, 21, ["zzz", "  z", " z ", "zzz"], C)
        F.motif(51, 14, ["zzzz", "  z ", " z  ", "zzzz"], C)

    if tenue == 'targon':
        # l'écharpe en fourrure de blaireau muté : un gros boudin de poils gris,
        # la raie blanche du blaireau, un pan qui pend devant
        F.p('torse')
        F.ell(32.6, 53.4, 11.4, 3.6, 'fourrure')
        F.trait([(22.6, 53.0), (32.6, 52.0), (42.6, 53.0)], 1.0, 'raie')                  # la raie blanche du blaireau
        F.motif(21, 55, ["k k k k k k k k k k k"], C, sur=('fourrure',))                 # le bord hirsute
        F.p('tete')

    # ---- le bras lointain (avant) : la petite main verte
    F.p('bras_l_avant')
    capsule(F, (43.6, 57.6), (44.0, 60.6), 3.4, 'peau')
    F.ell(44.2, 62.0, 2.0, 1.8, 'peau')

    # ---- le bras proche, devant
    F.p('bras_p_haut')
    capsule(F, (24.6, 53.0), (22.8, 58.0), 4.0, 'peau')
    F.p('bras_p_avant')
    capsule(F, (22.8, 58.0), (22.8, 61.0), 3.6, 'peau')
    if soude:                                                                           # le flocon orange qui luit
        F.motif(21, 57, ["R F R", " FfF ", "FfffF", " FfF ", "R F R"], C)
    if tenue == 'targon':
        # la biscotte moisie, brandie comme un sceptre
        F.poly([(19.0, 49.4), (25.6, 48.6), (26.4, 57.6), (19.8, 58.4)], 'biscotte')
        F.trait([(19.6, 50.0), (25.4, 49.2)], .9, 'biscotte:shade')
        F.motif(20, 50, ["  mm ", " mmm ", "m    ", "   mm", "  mm ", "m    ", " m   "], C)
    F.ell(22.8, 62.6, 2.2, 2.0, 'peau')                                                 # le poing
    return F

def rendu(visage='normale', tenue='acte1'):
    return rendre(dessin(visage, tenue=tenue))


def sans_bras(tenue='acte1'):
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant'), tenue=tenue))


def variante(tenue):
    """Le même Marco dans la tenue d'un autre acte, au format qu'attend
    hd_anim_alphonse.monter()."""
    import types
    return types.SimpleNamespace(SQUELETTE=SQUELETTE, MAT=MAT, VISAGES=VISAGES,
                                 rendu=lambda v='normale': rendu(v, tenue), sans_bras=lambda: sans_bras(tenue))


VISAGES = ['dort', 'reveil']

if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    d = [rendu(v) for v in ['normale'] + VISAGES] + [rendu('normale', tn) for tn in TENUES[1:]]
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'marco.png', d, k=6))
