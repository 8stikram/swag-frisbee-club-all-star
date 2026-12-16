# -*- coding: utf-8 -*-
# EDOUARD en 64x80 (16/12/2026, v2) — chapitre 4, « Le Projet Alphonse ». Le
# RÉVOLUTIONNAIRE DE RUE de « Bobigny-sur-Zaun », dessiné en HÉROS DE J-RPG
# (demande du 16/12 : le charisme d'un Roxas ou d'un Riku). De trois quarts,
# tourné vers la droite, le menton levé.
#   - les cheveux noirs SCULPTÉS en grandes mèches qui montent et partent en
#     arrière, une mèche teinte VERT chemtech (la touche de Zaun) ;
#   - la veste ASYMÉTRIQUE à COL MONTANT : un pan blanc, un pan noir, le zip
#     en biais, le DAMIER noir et blanc à l'ourlet et au col, des liserés
#     verts ; une manche longue noire (le bras qui tient l'arme), une manche
#     courte blanche ;
#   - l'ÉCHARPE à damier vert et blanc, nouée, un pan qui flotte ;
#   - le BRASSARD vert à étoile du révolutionnaire ;
#   - SON ARME : le MÉGAPHONE-LAME, une grande lame à garde ronde dont le
#     bout s'évase en pavillon de mégaphone (argent et vert), l'étoile rouge
#     qui pend au pommeau ;
#   - la magie de rue : des étincelles vertes au bout des doigts ;
#   - le pantalon noir ajusté, les grosses baskets blanc et vert.
# Visages : « normale » (déterminé), « cri » (il harangue la foule).
# Variante « poulet » (clé edouard_poulet) : la même tenue sous une ARMURE
# ÉPIQUE EN OS DE POULET FRIT — épaulières en gros pilons panés dorés,
# plastron de panure croustillante et ses côtes en os, col en vertèbres,
# brassards et jambières en os, genouillères panées.
from hd_alphonse import Figure, rendre, ton, rampe, uni, PEAU_FONCEE, capsule, membre_conique

SQUELETTE = {
    'cou': (31.5, 28.5), 'taille': (32.0, 47.0), 'bassin': (32.0, 48.5),
    'epaule_p': (19.0, 32.5), 'coude_p': (16.0, 41.5), 'main_p': (16.0, 50.0),
    'epaule_l': (44.5, 32.5), 'coude_l': (46.5, 41.5), 'main_l': (47.0, 49.5),
    'hanche_p': (27.5, 49.5), 'genou_p': (26.5, 61.0), 'cheville_p': (26.0, 71.0),
    'hanche_l': (37.0, 49.5), 'genou_l': (38.0, 61.0), 'cheville_l': (38.5, 71.0),
    'dos_tete': (25.0, 28.0),
}

MAT = {
    'blanc_v': ton(('#ffffff', '#eceef4', '#c2c6d4', '#8a90a2', '#4a4e5e'), seuils=(.2, .64, 9)),
    'noir_v':  ton(('#6a6a7e', '#2e2e3a', '#22222c', '#18181f', '#08080c'), seuils=(.18, .62, 9)),
    'damier':  ton(('#ffffff', '#eceef4', '#c2c6d4', '#8a90a2', '#2a2a34'), separe=False),
    'vert':    ton(('#d8ffc0', '#4ae05a', '#26a83a', '#147024', '#083a10'), seuils=(.24, .62, 9)),
    'vertfin': ton(('#d8ffc0', '#4ae05a', '#26a83a', '#147024', '#083a10'), separe=False),
    'pantalon': ton(rampe('#2a2a34', eclat=.16)),
    'peau':    ton(PEAU_FONCEE, seuils=(.16, .66, 9)),
    'cheveux': ton(('#5a5a6a', '#1c1a20', '#141216', '#0c0a0e', '#040306'), seuils=(.26, .6, 9)),
    'basket':  ton(('#ffffff', '#eef1f6', '#c2c8d4', '#8c95a6', '#4a5262')),
    'semelle': ton(rampe('#4ae05a', creux=.3), groupe='basket'),
    'lame':    ton(('#ffffff', '#dfe4ee', '#a8b0c0', '#6c7486', '#363c4a'), seuils=(.3, .62, 9)),
    'garde':   ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), separe=False),
    'rouge':   ton(rampe('#e0302e'), separe=False),
    'magie':   ton(('#f4ffe8', '#9cff5a', '#3ee03a', '#18a02a', '#0a5a1a'), separe=False),
    'blanc':   uni('#ffffff'),
    'iris':    uni('#2a8a3a'),
    'pupille': uni('#0c0806'),
    'bouche':  uni('#4a1a14'),
    'dents':   uni('#fffdf6'),
    'os':      ton(('#fffdf4', '#f6ead0', '#dcc8a0', '#b49a70', '#6a5434'), seuils=(.24, .6, 9)),
    'panure':  ton(('#ffe68a', '#eaa83a', '#c27a1c', '#8a4e0c', '#4a2806'), seuils=(.3, .6, 9)),
}

C = {'p': 'peau', 'P': 'peau:shade', 'k': 'peau:deep', 'K': 'peau:out', 'h': 'peau:hi',
     'W': 'blanc', 'i': 'iris', 'o': 'pupille', 'r': 'bouche', 'd': 'dents', 'n': 'cheveux:out',
     'R': 'rouge', 'S': 'rouge:shade', 'w': 'damier', 'b': 'damier:out', 'g': 'magie', 'v': 'magie:hi',
     'V': 'vertfin', 'x': 'os', 'X': 'os:shade', 'q': 'panure', 'Q': 'panure:shade', 'Y': 'panure:hi',
     'y': 'garde', 'Z': 'garde:shade'}


def damier(F, x0, y0, n, lignes=2, decal=0):
    """Une bande de damier noir et blanc, n cases de un pixel."""
    for j in range(lignes):
        F.motif(x0, y0 + j, ["".join('w' if (i + j + decal) % 2 == 0 else 'b' for i in range(n))], C)


def croute(F, x0, y0, x1, y1, graine=1):
    """La panure : des grains clairs et sombres sur une plaque dorée."""
    h = graine
    for y in range(int(y0), int(y1) + 1):
        for x in range(int(x0), int(x1) + 1):
            h = (h * 1103515245 + 12345) & 0x7fffffff
            r = h % 9
            if r == 0: F.motif(x, y, ["Y"], C, sur=('panure',))
            elif r == 1: F.motif(x, y, ["Q"], C, sur=('panure',))


def pilon(F, a, b, e=2.2):
    """Un gros pilon : l'os qui dépasse, la chair panée en boule dorée."""
    F.trait([a, b], e * .8, 'os')
    F.ell(b[0], b[1], e * .9, e * .9, 'os')
    F.ell(a[0], a[1], e * 2.0, e * 1.7, 'panure')
    croute(F, a[0] - e * 1.8, a[1] - e * 1.5, a[0] + e * 1.8, a[1] + e * 1.5, int(a[0] * 7))


def dessin(visage='normale', sans=(), poulet=False):
    F = Figure(MAT, sans)

    # ---- dans le dos : le pan de l'écharpe à damier qui flotte
    F.p('dos_tete')
    F.poly([(26.0, 28.0), (20.6, 30.0), (14.6, 33.0), (10.0, 37.6), (13.6, 37.4), (12.4, 41.0), (17.0, 36.6),
            (22.0, 33.6), (26.6, 31.6)], 'vert')
    F.motif(14, 34, ["W W", " W W"], C, sur=('vert',))
    F.motif(18, 31, ["W W", " W"], C, sur=('vert',))

    # ---- le bras lointain (haut) : la manche courte blanche
    F.p('bras_l_haut')
    capsule(F, (44.4, 33.0), (46.6, 41.6), 6.6, 'peau')
    capsule(F, (44.6, 33.0), (45.8, 37.4), 7.6, 'blanc_v')
    F.trait([(41.6, 37.8), (49.4, 37.8)], .9, 'vertfin')
    if poulet:
        pilon(F, (45.6, 31.0), (49.6, 39.6), 2.6)

    # ---- les jambes : pantalon noir ajusté, liseré vert, grosses baskets
    for c, (hx, gx, cx) in (('l', (37.0, 38.0, 38.5)), ('p', (27.5, 26.5, 26.0))):
        F.p('cuisse_' + c)
        F.poly([(hx - 4.8, 48.0), (hx + 4.6, 48.0), (gx + 4.0, 61.5), (gx - 4.0, 61.5)], 'pantalon')
        F.trait([(hx + 3.8, 49.0), (gx + 3.4, 61.0)], .8, 'vertfin')
        F.p('tibia_' + c)
        F.poly([(gx - 4.0, 60.5), (gx + 4.0, 60.5), (cx + 3.2, 70.6), (cx - 3.2, 70.6)], 'pantalon')
        F.trait([(gx + 3.4, 60.5), (cx + 2.6, 70.0)], .8, 'vertfin')
        if poulet:
            F.poly([(gx - 3.4, 63.0), (gx + 2.6, 63.0), (cx + 2.4, 69.6), (cx - 3.0, 69.6)], 'os')     # la jambière
            F.trait([(gx - 1.0, 64.0), (cx - .6, 68.6)], .8, 'os:shade')
            F.ell(gx, 61.4, 3.4, 2.6, 'panure')                                                  # la genouillère panée
            croute(F, gx - 3, 59.6, gx + 3, 63, int(gx * 3))
        F.p('pied_' + c)
        bx = cx - 4.4
        F.poly([(bx, 69.6), (bx + 7.6, 69.6), (bx + 8.6, 72.4), (bx + 12.0, 73.6), (bx + 12.8, 75.6),
                (bx + 12.8, 77.2), (bx, 77.2)], 'basket')
        F.rect(int(bx), 76, int(bx + 12), 78, 'semelle')
        F.motif(int(bx + 3), 72, ["VV ", " VVV", "   V"], C)                      # la virgule verte, inventée

    # ---- le buste : la veste asymétrique, blanc / noir, col montant
    F.p('torse')
    # le pan noir (côté lointain), le pan blanc (côté proche) qui le croise
    F.poly([(30.0, 29.4), (37.0, 29.4), (43.6, 30.6), (47.0, 33.4), (45.2, 39.4), (44.0, 45.0), (44.6, 50.4),
            (30.0, 50.4)], 'noir_v')
    F.poly([(16.8, 33.2), (20.4, 30.6), (27.0, 29.4), (31.0, 29.4), (37.6, 39.0), (37.0, 50.4), (19.4, 50.4),
            (20.2, 45.0), (18.6, 39.4)], 'blanc_v')
    F.trait([(31.0, 30.0), (37.4, 39.4), (36.8, 50.0)], .8, 'lame:shade')         # le zip en biais
    F.motif(33, 32, ["y"], C)                                                     # son curseur
    F.trait([(21.0, 33.0), (20.2, 46.0)], .8, 'vertfin')                          # le liseré vert
    F.trait([(40.6, 32.0), (41.6, 46.0)], .8, 'vertfin')
    # la poche de poitrine, ses rabats, et les deux sangles croisées à boucles
    F.poly([(22.0, 36.0), (28.0, 36.0), (28.0, 41.0), (22.0, 41.0)], 'blanc_v:shade')
    F.trait([(22.0, 36.4), (28.0, 36.4)], .9, 'noir_v')
    F.trait([(19.6, 43.4), (37.0, 46.0)], 1.6, 'noir_v')
    F.trait([(20.0, 33.6), (30.0, 45.0)], 1.2, 'noir_v')
    F.motif(28, 44, ["yy", "ZZ"], C)
    F.motif(24, 38, ["y"], C)
    damier(F, 20, 47, 25, 2)                                                       # l'ourlet à damier
    # le BRASSARD du révolutionnaire est sur la manche ; ici, la ceinture
    F.rect(24, 49, 40, 50, 'pantalon:shade')
    if poulet:
        # LE PLASTRON de panure dorée, ses côtes en os, le col en vertèbres
        F.poly([(21.6, 32.6), (42.6, 32.6), (42.0, 40.6), (38.6, 45.0), (25.4, 45.0), (22.0, 40.6)], 'panure')
        croute(F, 22, 33, 42, 44, 11)
        for i, y in enumerate((35.6, 38.8, 42.0)):
            F.trait([(22.6 + i * .8, y + .6), (27.0, y - 1.0), (30.6, y)], 1.5, 'os')
            F.trait([(33.6, y), (37.4, y - 1.0), (41.6 - i * .8, y + .6)], 1.5, 'os')
        F.trait([(32.0, 33.0), (32.0, 44.6)], 2.0, 'os')                          # le sternum
        F.motif(30, 44, ["xXx", " x "], C)
    # ---- la tête
    F.p('tete')
    F.poly([(27.6, 24.0), (35.0, 24.0), (35.0, 29.6), (27.6, 29.6)], 'peau')
    F.poly([(22.2, 13.6), (40.2, 13.4), (41.0, 17.0), (41.0, 21.4), (40.4, 24.4), (38.4, 26.8), (35.0, 28.2),
            (30.6, 28.4), (27.0, 27.0), (24.4, 25.0), (22.6, 22.0), (21.8, 18.0)], 'peau')
    F.ell(22.4, 21.0, 1.9, 2.6, 'peau')
    F.pt(22, 21, 'peau:shade'); F.pt(22, 22, 'peau:shade')
    # LES CHEVEUX SCULPTÉS : de grandes mèches en lames qui montent et
    # partent en arrière, une mèche verte
    F.poly([(19.0, 19.0), (18.6, 13.0), (20.6, 8.0), (25.0, 5.0), (31.0, 4.0), (37.0, 5.0), (41.6, 8.0),
            (43.0, 13.4), (40.4, 14.2), (24.6, 14.4), (23.6, 19.4), (21.4, 21.4)], 'cheveux')
    for base, pointe in ((((22.0, 7.0), (19.0, 12.0)), (10.0, 3.6)), (((27.0, 4.6), (22.6, 8.0)), (17.6, -0.4)),
                         (((33.0, 4.2), (28.0, 5.0)), (27.4, -1.0)), (((19.0, 12.0), (19.2, 18.0)), (11.0, 14.6)),
                         (((38.0, 5.4), (34.0, 4.4)), (38.4, -0.4))):
        F.poly([base[0], pointe, base[1]], 'cheveux')
    # la grande mèche de devant qui s'enroule vers l'avant, au-dessus des yeux
    F.poly([(36.0, 6.6), (43.6, 7.6), (47.4, 11.6), (44.0, 11.0), (42.6, 15.4), (39.4, 12.0)], 'cheveux')
    F.trait([(24.0, 8.6), (15.0, 3.0)], .8, 'vertfin')                            # la mèche verte
    F.trait([(25.0, 10.0), (18.0, 6.0)], .8, 'vertfin')
    F.trait([(30.0, 5.6), (27.6, 1.0)], .8, 'cheveux:hi')
    F.trait([(38.6, 7.0), (44.6, 9.6)], .8, 'cheveux:hi')
    F.trait([(21.0, 10.0), (12.6, 5.0)], .7, 'cheveux:hi')
    # le petit bouc
    F.motif(33, 27, ["nn"], C, sur=('peau',))
    # les sourcils froncés, les yeux verts
    F.motif(27, 17, ["nn  ", " nnn"], C)
    F.motif(35, 17, ["   nn", "nnn  "], C)
    if visage == 'cri':
        F.motif(28, 18, ["Wiio", "Wiio", " WW "], C)
        F.motif(35, 18, ["Wiio", "Wiio", " WW "], C)
        F.motif(30, 23, ["rddddr", "rrrrrr", " rrrr "], C)
    else:
        F.motif(28, 19, ["Wiio", "Wiio"], C)
        F.motif(35, 19, ["Wiio", "Wiio"], C)
        F.motif(31, 24, [" rrr", "r   "], C)                                       # le rictus en coin
    F.motif(34, 21, [" P", "PK"], C, sur=('peau',))
    # LE COL MONTANT à damier, et L'ÉCHARPE verte et blanche nouée dessus
    F.poly([(24.6, 25.0), (27.0, 26.6), (31.0, 28.2), (36.6, 27.6), (39.6, 25.4), (40.2, 29.6), (36.0, 32.0),
            (28.0, 32.0), (24.0, 29.6)], 'vert')
    F.motif(26, 28, ["W W W W W W W", " W W W W W W"], C, sur=('vert',))
    F.poly([(26.4, 30.0), (29.4, 30.0), (28.4, 36.6), (25.4, 35.4)], 'vert')       # le pan noué qui pend devant
    F.motif(26, 31, ["W ", " W", "W ", " W"], C, sur=('vert',))
    if poulet:
        F.motif(29, 31, ["xXxXxXx"], C)                                            # le col en vertèbres

    # ---- le bras lointain (avant) : avant-bras nu, mitaine, étincelles vertes
    F.p('bras_l_avant')
    membre_conique(F, (46.6, 41.6), (47.0, 47.4), 5.4, 4.6, 'peau')
    F.poly([(44.2, 46.0), (49.8, 46.0), (49.4, 49.6), (44.6, 49.6)], 'noir_v')      # la mitaine
    F.ell(47.0, 50.4, 2.4, 2.2, 'peau')
    if poulet:
        F.poly([(44.0, 41.6), (49.6, 41.6), (49.6, 45.6), (44.2, 45.6)], 'os')
        F.trait([(44.4, 43.6), (49.4, 43.6)], .7, 'os:shade')
    F.motif(50, 47, [" v", "vgv", " v"], C)
    F.motif(52, 51, ["g", "vg"], C)
    F.motif(45, 53, [" g", "gvg"], C)

    # ---- le bras proche, devant : manche longue noire, brassard vert, LE MÉGAPHONE-LAME
    F.p('bras_p_haut')
    capsule(F, (19.2, 33.0), (16.2, 41.6), 7.2, 'noir_v')
    F.poly([(15.4, 35.0), (23.0, 35.8), (22.4, 38.8), (14.8, 38.0)], 'vert')        # le brassard
    F.motif(18, 36, [" W ", "WWW"], C)                                             # l'étoile blanche
    if poulet:
        pilon(F, (20.4, 30.6), (14.6, 38.6), 2.8)
    F.p('bras_p_avant')
    capsule(F, (16.2, 41.6), (15.8, 47.4), 6.4, 'noir_v')
    damier(F, 12, 46, 8, 2)                                                        # le poignet à damier
    if poulet:
        F.poly([(12.6, 41.6), (19.6, 41.6), (19.4, 45.6), (12.8, 45.6)], 'os')
        F.trait([(13.0, 43.6), (19.2, 43.6)], .7, 'os:shade')
    # la lame, tenue pointe vers le sol et l'arrière : la garde ronde, la
    # lame d'argent à rainure verte, le PAVILLON de mégaphone au bout
    F.trait([(15.0, 53.0), (8.6, 65.0)], 3.4, 'lame')
    F.trait([(14.4, 54.6), (9.0, 64.6)], .8, 'vertfin')                            # la rainure qui luit
    F.motif(9, 58, ["ZZ", "Z "], C)                                                # une dent de la lame
    # le pavillon de mégaphone au bout, évasé, ses fentes de haut-parleur
    F.poly([(10.0, 62.4), (12.4, 65.2), (11.0, 71.4), (6.4, 75.6), (0.6, 73.6), (1.0, 69.0), (5.6, 64.2)], 'lame')
    F.poly([(0.6, 73.6), (6.4, 75.6), (5.4, 77.8), (0.0, 76.0)], 'vertfin')          # la bouche verte du pavillon
    F.motif(4, 68, ["ZZ", " ZZ", "  ZZ"], C)
    F.ell(15.8, 52.4, 4.6, 2.6, 'garde')                                           # la garde ronde
    F.ell(15.8, 52.4, 2.6, 1.2, 'vertfin')
    F.motif(11, 52, ["Z"], C); F.motif(20, 52, ["Z"], C)
    F.trait([(16.6, 48.0), (17.0, 44.0)], 1.0, 'garde')                            # le pommeau, la chaîne
    F.motif(18, 41, ["R", "RR"], C)                                                # l'étoile rouge qui pend
    F.ell(16.2, 49.8, 2.7, 2.6, 'peau')                                            # le poing
    F.motif(15, 50, ["  k", " kk"], C, sur=('peau',))
    return F


def rendu(visage='normale', poulet=False):
    return rendre(dessin(visage, poulet=poulet))


def sans_bras(poulet=False):
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant'), poulet=poulet))


VISAGES = ['cri']


class Poulet:
    """La même tenue sous l'armure en os de poulet frit (clé edouard_poulet)."""
    SQUELETTE = SQUELETTE
    MAT = MAT
    rendu = staticmethod(lambda visage='normale': rendu(visage, poulet=True))
    sans_bras = staticmethod(lambda: sans_bras(poulet=True))


if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    d = [rendu(v) for v in ['normale'] + VISAGES] + [rendu('normale', True), rendu('cri', True)]
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'edouard.png', d, k=6))
