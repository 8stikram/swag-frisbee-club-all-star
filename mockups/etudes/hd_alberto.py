# -*- coding: utf-8 -*-
# ALBERTO en 64x80 (16/12/2026, v2) — chapitre 4, « Le Projet Alphonse ». Le
# COW-BOY CHARMEUR du trio, dessiné en HÉROS DE J-RPG (demande du 16/12 :
# l'énergie d'un Axel ou d'un Cloud), avec une touche de ZAUN (la chaîne qui
# luit chemtech, le laiton). De trois quarts, tourné vers la droite.
#   - la tignasse ROUILLE en grosses pointes qui jaillit sous le chapeau de
#     cow-boy RELEVÉ en arrière ;
#   - la veste courte rouille ouverte, col montant, fermetures éclair, une
#     manche longue (le bras du grappin) et une manche courte ; le maillot
#     sombre zippé dessous ;
#   - l'ÉPAULIÈRE d'or sur l'épaule lointaine, tenue par une sangle en
#     travers du buste à boucles dorées ;
#   - SON ARME : le GRAPPIN À CHAÎNE — le lanceur de laiton sur l'avant-bras
#     proche, la chaîne qui luit vert chemtech et le crochet d'or à trois
#     griffes qui pend du poing (il la fait tournoyer) ;
#   - BULLDOZER, son hamster, qui pointe le nez hors de la poche de poitrine ;
#   - le pantalon de cuir fauve sanglé, les bottes à bout doré ;
#   - le grand sourire sûr de lui, le sourcil qui frime.
# Visages : « normale » (le sourire), « clin » (le clin d'œil), « cri » (YIHAA).
from hd_alphonse import Figure, rendre, ton, rampe, uni, PEAU_MATE, capsule, membre_conique

SQUELETTE = {
    'cou': (31.5, 28.5), 'taille': (32.0, 47.0), 'bassin': (32.0, 48.5),
    'epaule_p': (18.5, 32.5), 'coude_p': (15.5, 41.5), 'main_p': (15.5, 50.0),
    'epaule_l': (45.0, 32.5), 'coude_l': (48.0, 40.5), 'main_l': (43.5, 46.5),
    'hanche_p': (27.0, 49.5), 'genou_p': (25.5, 61.0), 'cheville_p': (25.0, 71.0),
    'hanche_l': (37.5, 49.5), 'genou_l': (39.0, 61.0), 'cheville_l': (39.5, 71.0),
    'compagnon': (15.5, 51.0), 'dos_tete': (25.0, 16.0),
}

MAT = {
    'veste':   ton(('#ff9a6a', '#c0482a', '#8e2e1c', '#621c10', '#300a04'), seuils=(.2, .62, 9)),
    'maillot': ton(rampe('#2c2a36', eclat=.16)),
    'cuir':    ton(rampe('#c08a52', eclat=.15), seuils=(.22, .62, 9)),
    'pantalon': ton(rampe('#4a3c4a', eclat=.15), seuils=(.22, .62, 9)),
    'sangle':  ton(rampe('#5a3420', eclat=.14), separe=False),
    'botte':   ton(rampe('#7a4422', eclat=.16)),
    'or':      ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), seuils=(.28, .6, 9)),
    'orfin':   ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), separe=False),
    'laiton':  ton(('#ffe8a0', '#d8a03a', '#a8701c', '#704810', '#3a2408'), seuils=(.28, .6, 9)),
    'argent':  ton(('#ffffff', '#d4d8e0', '#a0a6b2', '#6a707c', '#3a3e48'), separe=False),
    'chapeau': ton(rampe('#8a5a30', eclat=.16), seuils=(.2, .6, 9)),
    'bord':    ton(rampe('#7a4e28', eclat=.16), seuils=(.2, .7, 9), groupe='chapeau'),
    'bande':   ton(rampe('#3a2014'), groupe='chapeau'),
    'peau':    ton(PEAU_MATE, seuils=(.16, .66, 9)),
    'cheveux': ton(('#ffb070', '#d0582a', '#a03a1c', '#6e2410', '#360e04'), seuils=(.24, .6, 9)),
    'chaine':  ton(('#f0ffe0', '#8aff8a', '#3ad06a', '#1a8a4a', '#0a4a2a'), separe=False),
    'hamster': ton(('#ffc890', '#f0942e', '#c86c1c', '#9a4c10', '#5a2a08'), seuils=(.22, .62, 9)),
    'hblanc':  ton(('#ffffff', '#fbf4ea', '#e0d2c0', '#b8a68e', '#6a5a48'), seuils=(.3, .66, 9), groupe='hamster'),
    'rose':    uni('#f4a0a8'),
    'blanc':   uni('#ffffff'),
    'dents':   uni('#fffdf6'),
    'iris':    ton(('#9ae08a', '#3c9a4a', '#2a7038', '#1a4a24', '#0c2a12'), separe=False),
    'pupille': uni('#140c08'),
    'bouche':  uni('#7a2a22'),
    'langue':  uni('#d86070'),
}

C = {'p': 'peau', 'P': 'peau:shade', 'k': 'peau:deep', 'K': 'peau:out', 'h': 'peau:hi',
     'W': 'blanc', 'g': 'iris', 'G': 'iris:hi', 'o': 'pupille', 'd': 'dents',
     'r': 'bouche', 'l': 'langue', 'n': 'cheveux:out', 'a': 'argent', 'A': 'argent:shade', 'q': 'orfin', 'Q': 'orfin:shade',
     'e': 'hamster', 'E': 'hamster:shade', 'b': 'hblanc', 'B': 'hblanc:shade', 'x': 'rose',
     'c': 'chaine', 'C': 'chaine:hi', 'v': 'chaine:shade', 'z': 'veste:hi', 'Z': 'veste:shade', 'm': 'maillot:hi',
     't': 'laiton', 'T': 'laiton:shade'}


def dessin(visage='normale', sans=()):
    F = Figure(MAT, sans)

    # ---- dans le dos : les grosses pointes rouille qui jaillissent derrière
    F.p('dos_tete')
    F.poly([(26.0, 8.0), (16.0, 2.0), (21.6, 9.6), (8.0, 8.4), (20.0, 14.6), (6.4, 18.6), (20.4, 19.6),
            (10.0, 28.0), (22.6, 23.4), (17.6, 32.0), (26.6, 25.6), (28.0, 14.0)], 'cheveux')
    F.trait([(21.0, 10.6), (11.0, 9.2)], .8, 'cheveux:hi')
    F.trait([(20.4, 15.6), (9.6, 18.4)], .8, 'cheveux:hi')
    F.trait([(21.6, 21.6), (12.6, 27.0)], .8, 'cheveux:shade')
    F.trait([(24.0, 24.6), (19.0, 30.6)], .8, 'cheveux:shade')

    # ---- le bras lointain (haut) : la manche courte, L'ÉPAULIÈRE D'OR
    F.p('bras_l_haut')
    capsule(F, (44.8, 33.0), (47.8, 40.6), 7.2, 'peau')
    capsule(F, (45.0, 33.0), (46.4, 36.6), 7.8, 'veste')
    F.poly([(39.8, 31.0), (44.0, 27.6), (49.0, 28.0), (52.4, 31.6), (51.6, 36.6), (46.0, 34.6), (40.6, 34.4)], 'or')
    F.trait([(41.4, 31.2), (47.6, 29.4), (51.0, 32.4)], .9, 'orfin:hi')
    F.trait([(41.0, 33.6), (51.4, 35.8)], .9, 'orfin:shade')
    F.motif(46, 31, ["T"], C)                                                     # le rivet

    # ---- les jambes : pantalon de cuir fauve sanglé, bottes à bout doré
    for c, (hx, gx, cx) in (('l', (37.5, 39.0, 39.5)), ('p', (27.0, 25.5, 25.0))):
        F.p('cuisse_' + c)
        F.poly([(hx - 5.0, 48.0), (hx + 4.6, 48.0), (gx + 4.2, 61.5), (gx - 4.2, 61.5)], 'pantalon')
        F.poly([(hx - 5.0, 48.4), (hx - 1.0, 48.4), (gx - 1.4, 61.0), (gx - 4.2, 61.0)], 'cuir')     # la jambière de cuir
        F.trait([(hx - 4.4, 54.0), (hx + 4.4, 54.8)], 1.1, 'sangle')
        F.motif(int(hx) + 1, 54, ["q"], C)
        F.p('tibia_' + c)
        F.poly([(gx - 4.2, 60.5), (gx + 4.2, 60.5), (cx + 4.0, 66.6), (cx - 4.0, 66.6)], 'pantalon')
        F.p('pied_' + c)
        F.poly([(cx - 4.4, 65.6), (cx + 4.0, 65.6), (cx + 3.6, 73.2), (cx + 8.4, 74.6), (cx + 10.6, 77.4),
                (cx - 4.0, 77.4)], 'botte')
        F.poly([(cx - 4.8, 64.8), (cx + 4.4, 64.8), (cx + 4.2, 67.0), (cx - 4.6, 67.0)], 'botte')   # le revers
        F.rect(int(cx - 4), 77, int(cx + 10), 78, 'botte:out')
        F.poly([(cx + 4.6, 73.6), (cx + 8.4, 74.6), (cx + 10.6, 77.2), (cx + 6.0, 77.2)], 'or')     # le bout doré
        F.trait([(cx - 3.8, 70.0), (cx + 3.4, 70.6)], 1.0, 'sangle')
        F.motif(int(cx), 70, ["q"], C)

    # ---- le buste : maillot zippé, veste courte ouverte, sangle de l'épaulière
    F.p('torse')
    F.poly([(17.0, 33.4), (20.4, 30.6), (27.0, 29.4), (37.0, 29.4), (43.6, 30.6), (46.6, 33.6), (45.0, 39.0),
            (43.2, 44.0), (43.2, 48.0), (21.0, 48.0), (21.2, 44.0), (18.6, 39.0)], 'maillot')
    F.trait([(33.0, 30.0), (33.4, 46.0)], .8, 'argent')                           # la fermeture éclair
    F.motif(33, 32, ["a", "A"], C)
    # la veste courte, ouverte : deux pans qui s'arrêtent au-dessus de la ceinture
    F.poly([(17.0, 33.4), (20.4, 30.4), (27.4, 28.6), (29.6, 35.0), (28.4, 44.4), (21.0, 44.6), (18.6, 39.0)], 'veste')
    F.poly([(37.0, 28.6), (43.6, 30.4), (46.6, 33.6), (45.0, 39.0), (43.4, 44.6), (37.2, 44.4), (36.0, 36.0)], 'veste')
    F.trait([(29.2, 35.0), (28.2, 44.0)], .8, 'argent')                           # les zips des pans
    F.trait([(36.4, 36.0), (37.4, 44.0)], .8, 'argent')
    F.trait([(21.2, 44.2), (28.4, 44.2)], 1.0, 'veste:shade')
    F.trait([(37.2, 44.2), (43.2, 44.2)], 1.0, 'veste:shade')
    # le grand col montant, rabattu
    F.poly([(23.6, 26.6), (27.6, 27.0), (29.4, 31.4), (26.4, 33.0), (22.6, 30.4)], 'veste')
    F.poly([(39.6, 26.4), (36.4, 27.0), (35.4, 31.4), (38.0, 32.6), (41.0, 30.0)], 'veste')
    F.trait([(24.0, 27.0), (23.0, 30.0)], .8, 'veste:hi')
    # la poche de poitrine… et BULLDOZER qui en sort la tête
    F.ell(25.4, 34.0, 4.4, 3.8, 'hamster')                                        # la grosse tête
    F.ell(27.4, 35.4, 2.6, 2.0, 'hblanc')                                         # le museau et les joues blancs
    F.ell(21.8, 31.2, 1.6, 1.6, 'hamster')                                        # l'oreille
    F.motif(21, 30, [" x", "xx"], C)
    F.motif(26, 32, ["o", "o"], C)                                                # l'œil
    F.motif(29, 34, ["x"], C)                                                     # le nez
    F.poly([(21.4, 36.6), (29.4, 36.6), (29.0, 42.0), (21.8, 42.0)], 'veste')    # la poche
    F.trait([(21.6, 37.0), (29.2, 37.0)], .9, 'veste:shade')
    F.motif(23, 36, ["bb  bb"], C)                                                # les pattes sur le rebord
    F.motif(25, 40, ["q"], C)
    # la sangle de l'épaulière, en travers, à boucles d'or
    F.trait([(44.6, 33.0), (37.0, 38.6), (30.4, 43.6), (24.6, 47.4)], 1.4, 'sangle')
    F.motif(35, 39, ["qq", "qQ"], C)
    # la ceinture de cuir et sa boucle dorée
    F.rect(21, 46, 43, 48, 'sangle')
    F.poly([(28.4, 45.0), (34.6, 45.0), (35.0, 49.4), (28.0, 49.4)], 'or')
    F.motif(30, 46, ["QqQ", "qQq"], C)

    # ---- la tête
    F.p('tete')
    F.poly([(27.6, 24.0), (35.0, 24.0), (35.0, 29.8), (27.6, 29.8)], 'peau')
    F.rect(28, 28, 35, 29, 'peau:deep')
    F.poly([(22.0, 14.6), (40.4, 14.6), (41.0, 18.0), (40.8, 22.4), (40.0, 25.4), (37.6, 27.8), (33.6, 28.8),
            (29.0, 28.6), (25.6, 27.0), (23.2, 24.0), (22.0, 19.6)], 'peau')
    F.ell(22.6, 21.4, 1.9, 2.6, 'peau')
    F.pt(22, 21, 'peau:shade'); F.pt(22, 22, 'peau:shade')
    # le chapeau RELEVÉ en arrière : la calotte penchée, le bord qui remonte devant
    F.poly([(19.6, 10.6), (20.6, 5.4), (23.6, 2.4), (27.0, 3.4), (30.0, 2.0), (33.4, 3.0), (35.4, 2.4), (37.4, 5.0),
            (38.6, 9.6)], 'chapeau')
    F.trait([(30.0, 2.8), (29.6, 8.0)], .9, 'chapeau:shade')                      # le pincement
    F.poly([(19.8, 8.0), (38.4, 7.0), (38.8, 9.6), (19.6, 10.4)], 'bande')
    F.motif(34, 7, ["tt", "TT"], C)                                               # la concha de laiton
    F.poly([(12.0, 12.6), (16.0, 11.6), (24.0, 10.4), (34.0, 9.4), (42.6, 7.0), (46.6, 3.6), (46.8, 7.0),
            (43.6, 10.6), (36.0, 12.4), (24.0, 13.4), (16.6, 14.0)], 'bord')
    F.trait([(16.0, 13.2), (43.0, 9.6)], .8, 'bord:shade')
    # la tignasse rouille : une frange en grosses pointes qui sort sous le bord
    for x0, x1, pointe in ((22.6, 27.4, (23.6, 21.0)), (26.4, 31.4, (28.6, 19.4)), (30.4, 35.4, (33.0, 18.6)),
                           (34.4, 39.4, (38.6, 18.0)), (38.0, 42.0, (43.4, 16.4))):
        F.poly([(x0, 12.6), (x1, 12.0), pointe], 'cheveux')
    F.poly([(20.6, 12.6), (25.0, 12.6), (24.4, 18.0), (23.6, 22.6), (21.6, 25.4), (20.2, 18.0)], 'cheveux')
    F.trait([(25.4, 13.4), (24.4, 17.6)], .7, 'cheveux:hi')
    F.trait([(31.0, 13.0), (30.0, 16.6)], .7, 'cheveux:hi')
    # le sourcil de devant qui frime, levé
    F.motif(27, 18, ["nnnn"], C)
    F.motif(35, 17, [" nnn", "n"], C)
    if visage == 'clin':
        F.motif(28, 20, ["nnnn", "Wggo", "WGgg"], C)
        F.motif(35, 20, ["    ", "nnnn", " nn "], C)
    elif visage == 'cri':
        F.motif(28, 19, ["nnnn", "Wggo", "WgGo", " gg "], C)
        F.motif(35, 19, ["nnnn", "Wggo", "WgGo", " gg "], C)
    else:
        F.motif(28, 20, ["nnnn", "Wggo", "WGgg"], C)
        F.motif(35, 20, ["nnnn", "Wggo", "WGgg"], C)
    F.motif(33, 22, [" P", "PK"], C, sur=('peau',))
    # le grand sourire en coin
    if visage == 'cri':
        F.motif(30, 24, ["rdddddr", "rrlllrr", " rrrrr "], C)
    else:
        F.motif(30, 25, ["rddddddr", " rrrrr"], C)
        F.motif(38, 24, ["k"], C, sur=('peau',))
    F.motif(26, 26, ["P P", " P P P"], C, sur=('peau',))                         # la barbe de trois jours

    # ---- LA CHAÎNE qui luit et LE CROCHET d'or, qui pendent du poing proche
    F.p('compagnon')
    for y in range(52, 64, 2):
        F.motif(15 - (1 if y % 4 == 0 else 0), y, ["cC" if y % 4 == 0 else " c", "v " if y % 4 == 0 else " v"], C)
    F.rect(14, 64, 16, 65, 'or')
    F.poly([(10.6, 66.0), (19.6, 66.0), (18.6, 68.4), (11.6, 68.4)], 'or')
    F.motif(10, 68, ["q   q   q", "Q   Q   Q", " Q  Q  Q "], C)                   # les trois griffes

    # ---- le bras lointain (avant) : avant-bras nu, gant sans doigts, pouce dans la ceinture
    F.p('bras_l_avant')
    membre_conique(F, (47.8, 40.6), (44.4, 46.0), 5.6, 4.6, 'peau')
    F.poly([(42.0, 44.0), (47.6, 44.0), (46.4, 47.8), (41.4, 47.4)], 'sangle')    # le gant de cuir
    F.ell(43.4, 47.4, 2.4, 2.2, 'peau')
    F.motif(42, 48, ["kk"], C, sur=('peau',))

    # ---- le bras proche, devant : la manche longue, LE LANCEUR DE LAITON
    F.p('bras_p_haut')
    capsule(F, (18.8, 33.0), (15.6, 41.6), 7.6, 'veste')
    F.trait([(19.8, 35.0), (17.6, 40.4)], .8, 'veste:shade')
    F.trait([(16.6, 34.0), (14.6, 39.6)], .8, 'veste:hi')
    F.p('bras_p_avant')
    capsule(F, (15.6, 41.6), (15.6, 44.0), 7.0, 'veste')
    # le lanceur de laiton sanglé, sa bobine, le voyant chemtech
    F.poly([(11.0, 42.6), (20.2, 42.6), (20.0, 49.0), (11.4, 49.0)], 'laiton')
    F.ell(15.6, 45.6, 2.6, 2.6, 'laiton:shade')
    F.ell(15.6, 45.6, 1.4, 1.4, 'chaine')
    F.trait([(11.2, 43.4), (20.0, 43.4)], .9, 'sangle')
    F.trait([(11.4, 48.4), (20.0, 48.4)], .9, 'sangle')
    F.motif(18, 45, ["C", "c"], C)
    F.ell(16.0, 50.6, 2.8, 2.6, 'sangle')                                         # le poing ganté
    F.motif(15, 50, ["tt"], C)
    return F


def rendu(visage='normale'):
    return rendre(dessin(visage))


def sans_bras():
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant', 'compagnon')))


VISAGES = ['clin', 'cri']

if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'alberto.png', [rendu(v) for v in ['normale'] + VISAGES], k=6))
