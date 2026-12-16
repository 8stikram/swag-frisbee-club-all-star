# -*- coding: utf-8 -*-
# ALBERTO en 64x80 (16/12/2026, v3) — chapitre 4, « Le Projet Alphonse ». Le
# MAGE INSUPPORTABLEMENT BEAU du trio (fiche du JDR : docs/jdr-chapitre4-
# persos.md). On repart de la v2 (le cow-boy de J-RPG : squelette, visage,
# tignasse rouille en pointes, grappin à chaîne, Bulldozer dans la poche) et
# on la recorrige d'après le JDR :
#   - plus de chapeau : la tignasse rouille en pointes, dégagée (façon Pain) ;
#   - un beau gosse : visage net (plus de barbe de trois jours), le sourcil
#     qui frime ; le visage COUVERT DE PIERCINGS façon Pain (arête du nez,
#     sous la lèvre, sourcil, oreille) ;
#   - le LONG MANTEAU NOIR en cuir mat, PLEIN DE ZIPS, qui descend aux genoux ;
#   - la CAPE hybride : le rouge du Ranger dans le dos, la courte robe noire
#     du Taureau Noir sur les épaules (l'escouade de Black Clover, façon Asta /
#     Zora : précisé par le joueur le 16/12), l'emblème de la tête de taureau
#     à cornes sur l'épaule ;
#   - les BOTTES NOIRES MONTANTES ;
#   - BULLDOZER, son hamster VERT FLUO, qui sort de la poche de poitrine ;
#   - LE GRAPPIN à chaîne (lanceur sur l'avant-bras, crochet qui pend).
# Tenues (acte par acte) : acte1 ; targon (+ la cage du Projet Alphonse en
# bandoulière, comme un sac de luxe) ; beau (acte 4 : la cape en lambeaux, le
# visage lisse, plus un piercing). L'acte 3, c'est taureau76 (déjà fait).
# v4 (16/12 soir), calée sur l'image de référence validée par le joueur et sa
# précision : une vraie FUSION Black Clover × Power Rangers, le NOIR domine :
#   - la COMBINAISON MOULANTE du RANGER NOIR (style Dino Charge) : bandes
#     argent sur les côtés, les DENTS DE DINO blanches en V sur la poitrine,
#     la CEINTURE-MORPHER à grosse boucle DORÉE ;
#   - par-dessus, la COURTE CAPE NOIRE À COL des Taureaux Noirs (Asta, Yami),
#     jetée sur l'épaule lointaine, l'EMBLÈME doré de la tête de taureau,
#     des runes discrètes, la doublure ROUGE ;
#   - la touche rouge : le BRAS PROCHE en SPANDEX ROUGE BRILLANT, l'ÉPAULIÈRE
#     DORÉE ;
#   - les cheveux NOIRS en cascade, le beau visage (piercings façon Pain à
#     l'acte 1 seulement) ; les BOTTES NOIRES À TALONS ;
#   - BULLDOZER vert fluo PERCHÉ SUR L'ÉPAULE lointaine, ses petites
#     CHENILLES de bulldozer, son aura verte ;
#   - le GRAPPIN DE L'EXTRÊME tenu comme un SCEPTRE : le crochet chromé, la
#     lueur rose.
# Pas de fourrure à l'acte 1 : un col de fourrure au Targon, la GRANDE CAPE DE
# FOURRURE des Rakkors (en lambeaux) à l'acte 4 (« beau »).
# Visages : « normale » (le sourire), « clin » (le clin d'œil), « cri » (YIHAA).
from hd_alphonse import Figure, rendre, ton, rampe, uni, PEAU_MATE, capsule, membre_conique

SQUELETTE = {
    'cou': (31.5, 28.5), 'taille': (32.0, 47.0), 'bassin': (32.0, 48.5),
    'epaule_p': (18.5, 32.5), 'coude_p': (15.5, 41.5), 'main_p': (15.5, 50.0),
    'epaule_l': (45.0, 32.5), 'coude_l': (48.0, 40.5), 'main_l': (43.5, 46.5),
    'hanche_p': (27.0, 49.5), 'genou_p': (25.5, 61.0), 'cheville_p': (25.0, 71.0),
    'hanche_l': (37.5, 49.5), 'genou_l': (39.0, 61.0), 'cheville_l': (39.5, 71.0),
    'compagnon': (11.0, 50.4), 'dos_tete': (25.0, 16.0), 'dos_corps': (32.0, 34.0),
}

MAT = {
    # v4 : le ranger noir, le spandex rouge, la cape des Taureaux Noirs, la fourrure
    'ranger':  ton(('#a4acc8', '#3a3e4e', '#2a2d3a', '#1c1e28', '#050507'), seuils=(.22, .58, 9)),
    'bandeR':  ton(('#ffffff', '#c8ccd8', '#9a9eac', '#6a6e7c', '#2a2c34'), separe=False),
    'spandex': ton(('#ffd4cc', '#ee2a36', '#b41622', '#7a0c16', '#36040a'), seuils=(.3, .58, 9)),
    'taureau': ton(('#5a5a6a', '#1a1a20', '#121216', '#0a0a0c', '#000000'), seuils=(.2, .6, 9)),
    'rune':    uni('#3e3e4c'),
    'rosel':   ton(('#ffffff', '#ffa0e4', '#ff4ac2', '#c02a90', '#5a0a40'), separe=False),
    'chrome':  ton(('#ffffff', '#e4e8f0', '#a8aebc', '#6a707e', '#2a2e38'), seuils=(.3, .6, 9)),
    'chenille': ton(('#8a8a90', '#4a4a50', '#36363c', '#242428', '#0a0a0c'), separe=False),
    'aura':    uni('#b8ff7a'),
    'fourrure': ton(('#c8a47a', '#7a5a3c', '#5e442c', '#40301e', '#1e140a'), seuils=(.2, .6, 9)),
    'manteau': ton(('#6a6a78', '#2e2e36', '#222228', '#18181c', '#060608'), seuils=(.18, .6, 9)),
    # les manches : le même cuir noir, un cran plus clair et bien modelé, pour
    # que les bras se lisent sur le manteau (retouche du 16/12)
    'manche':  ton(('#a4a4b4', '#565664', '#3c3c48', '#26262e', '#08080a'), seuils=(.24, .6, 9)),
    'cape':    ton(('#ff8a7a', '#d8222e', '#a0141e', '#700c14', '#36040a'), seuils=(.2, .6, 9)),
    'mantelet': ton(('#4a4a54', '#141418', '#0e0e12', '#08080a', '#000000'), seuils=(.22, .6, 9)),
    'corne':   ton(('#ffffff', '#f2e8d0', '#cabc98', '#9a8a66', '#4a3e28'), seuils=(.3, .66, 9)),
    'cage':    ton(('#ffe8a0', '#d8a03a', '#a8701c', '#704810', '#3a2408'), separe=False),
    'astral':  ton(('#ffffff', '#b8f4ff', '#6ad8f8', '#2a9ac8', '#0a4a6a'), separe=False),
    'veste':   ton(('#ff9a6a', '#c0482a', '#8e2e1c', '#621c10', '#300a04'), seuils=(.2, .62, 9)),
    'maillot': ton(rampe('#2c2a36', eclat=.16)),
    'cuir':    ton(rampe('#c08a52', eclat=.15), seuils=(.22, .62, 9)),
    'pantalon': ton(rampe('#4a3c4a', eclat=.15), seuils=(.22, .62, 9)),
    'sangle':  ton(rampe('#5a3420', eclat=.14), separe=False),
    'botte':   ton(('#5a5a66', '#24242a', '#18181e', '#101014', '#040406'), seuils=(.24, .6, 9)),
    'or':      ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), seuils=(.28, .6, 9)),
    'orfin':   ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), separe=False),
    'laiton':  ton(('#ffe8a0', '#d8a03a', '#a8701c', '#704810', '#3a2408'), seuils=(.28, .6, 9)),
    'argent':  ton(('#ffffff', '#d4d8e0', '#a0a6b2', '#6a707c', '#3a3e48'), separe=False),
    'chapeau': ton(rampe('#8a5a30', eclat=.16), seuils=(.2, .6, 9)),
    'bord':    ton(rampe('#7a4e28', eclat=.16), seuils=(.2, .7, 9), groupe='chapeau'),
    'bande':   ton(rampe('#3a2014'), groupe='chapeau'),
    'peau':    ton(PEAU_MATE, seuils=(.16, .66, 9)),
    'cheveux': ton(('#7a7a9a', '#26262f', '#1a1a22', '#111117', '#040406'), seuils=(.24, .6, 9)),
    'chaine':  ton(('#f0ffe0', '#8aff8a', '#3ad06a', '#1a8a4a', '#0a4a2a'), separe=False),
    'hamster': ton(('#f0ffb4', '#9cf53a', '#5ccc2a', '#2e8e24', '#0e4a16'), seuils=(.22, .62, 9)),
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
     'f': 'corne', 'F': 'corne:shade',
     'R': 'ranger:hi', 'u': 'rune', 'w': 'chenille:hi', 'O': 'chenille:deep', 'j': 'aura', 'i': 'rosel:hi',
     'U': 'fourrure:shade', 'V': 'fourrure:hi', 'D': 'taureau:hi',
     't': 'laiton', 'T': 'laiton:shade', 'y': 'cage', 'Y': 'cage:shade', 's': 'astral', 'S': 'astral:hi'}

TENUES = ('acte1', 'targon', 'beau')


def dessin(visage='normale', sans=(), tenue='acte1'):
    F = Figure(MAT, sans)
    beau = tenue == 'beau'
    targon = tenue == 'targon'

    # ---- dans le dos : la courte cape noire des Taureaux Noirs (doublure rouge),
    # ou, à l'acte 4, la GRANDE CAPE DE FOURRURE des Rakkors, en lambeaux
    F.p('dos_corps')
    if beau:
        F.poly([(14.0, 30.0), (50.0, 30.0), (54.0, 44.0), (55.0, 62.0), (52.0, 58.6), (50.6, 66.0), (47.0, 60.0),
                (44.0, 68.0), (40.0, 62.0), (34.0, 69.0), (29.0, 62.6), (24.0, 68.4), (20.0, 61.0), (15.6, 66.6),
                (12.6, 59.0), (8.6, 63.0), (9.4, 44.0)], 'fourrure')
        for x, y in ((12, 46), (50, 47), (14, 55), (49, 56), (11, 38), (52, 38)):
            F.motif(x, y, ["U ", " U", "U "], C, sur=('fourrure',))                # les mèches de poil
    else:
        F.poly([(17.0, 30.0), (47.0, 30.0), (50.4, 40.0), (51.6, 60.0), (46.0, 62.0), (40.0, 60.0), (33.0, 63.0),
                (26.0, 60.0), (19.0, 62.0), (12.4, 60.0), (13.6, 40.0)], 'taureau')
        F.trait([(12.6, 59.6), (19.0, 61.6), (26.0, 59.6), (33.0, 62.6), (40.0, 59.6), (46.0, 61.6), (51.4, 59.6)],
                .9, 'spandex:shade')                                              # la doublure rouge au bord
        F.trait([(15.6, 38.0), (14.6, 49.0)], .8, 'taureau:hi')

    # ---- dans le dos : les cheveux NOIRS en cascade, jusqu'aux épaules
    F.p('dos_tete')
    F.poly([(22.0, 9.0), (18.4, 14.0), (17.0, 22.0), (16.4, 30.0), (18.0, 36.0), (20.6, 33.4), (22.4, 37.0),
            (24.0, 31.0), (26.0, 24.0), (26.0, 12.0)], 'cheveux')
    F.trait([(19.6, 16.0), (18.6, 30.0)], .7, 'cheveux:hi')
    F.trait([(22.6, 22.0), (21.6, 33.0)], .7, 'cheveux:shade')

    # ---- le bras lointain (haut) : la manche de la combinaison noire
    F.p('bras_l_haut')
    capsule(F, (45.0, 33.0), (47.8, 40.6), 7.0, 'ranger')
    F.trait([(46.4, 34.6), (48.4, 39.6)], .7, 'ranger:hi')                       # le brillant du spandex

    # ---- les jambes : la combinaison noire moulante, bande argent ; bottes noires À TALONS
    for c, (hx, gx, cx) in (('l', (37.5, 39.0, 39.5)), ('p', (27.0, 25.5, 25.0))):
        F.p('cuisse_' + c)
        F.poly([(hx - 4.6, 48.0), (hx + 4.4, 48.0), (gx + 3.8, 61.5), (gx - 3.8, 61.5)], 'ranger')
        F.trait([(hx - 2.4, 50.0), (gx - 2.4, 59.6)], .7, 'ranger:hi')              # le brillant du spandex
        F.p('tibia_' + c)
        F.poly([(gx - 4.0, 60.0), (gx + 4.0, 60.0), (cx + 3.8, 66.6), (cx - 3.8, 66.6)], 'botte')
        F.trait([(gx - 4.2, 60.4), (gx + 4.2, 60.4)], 1.0, 'botte:hi')            # le revers de la botte
        F.p('pied_' + c)
        F.poly([(cx - 4.0, 65.6), (cx + 3.8, 65.6), (cx + 3.6, 72.6), (cx + 8.0, 74.0), (cx + 10.0, 76.6),
                (cx - 4.0, 76.6)], 'botte')
        F.rect(int(cx - 4), 76, int(cx - 1), 78, 'botte:out')                     # le TALON
        F.rect(int(cx + 4), 77, int(cx + 10), 77, 'botte:out')                    # la semelle de devant
        F.trait([(cx - 3.0, 68.0), (cx + 2.0, 72.0)], .7, 'botte:hi')

    # ---- le buste : LA COMBINAISON DU RANGER NOIR
    F.p('torse')
    F.poly([(19.6, 33.0), (22.4, 30.2), (27.0, 29.2), (37.0, 29.2), (41.6, 30.2), (44.0, 33.0), (42.6, 39.0),
            (41.6, 45.0), (42.4, 50.0), (21.6, 50.0), (22.4, 45.0), (21.0, 39.0)], 'ranger')
    # (allégé : plus de bandes techniques) la combinaison LISSE et BRILLANTE,
    # un seul motif de dents de dino en V sur la poitrine
    F.motif(25, 32, ["W W         W W", " W W       W W", "   W W W W W"], C, sur=('ranger',))
    F.trait([(24.6, 36.0), (27.6, 41.6)], .8, 'ranger:hi')                        # les reflets du spandex
    F.trait([(25.0, 41.6), (30.6, 43.2)], .7, 'ranger:hi')
    # LA CEINTURE-MORPHER : noire, la grosse boucle DORÉE
    F.rect(21, 45, 42, 47, 'taureau')
    F.poly([(29.4, 44.6), (35.0, 44.6), (35.2, 47.8), (29.2, 47.8)], 'or')
    F.motif(31, 45, ["Qq", "qQ"], C)
    if beau or targon:
        # le col de fourrure des Rakkors sur les épaules
        F.poly([(18.0, 33.0), (22.0, 28.4), (32.0, 27.4), (42.0, 28.4), (47.0, 33.0), (40.0, 33.4), (32.0, 32.4),
                (24.0, 33.4)], 'fourrure')
        F.motif(19, 32, ["U  U  U  U  U  U  U  U  U"], C, sur=('fourrure',))
    if not beau:
        # LA COURTE CAPE NOIRE À COL des Taureaux Noirs, jetée sur l'épaule lointaine
        F.poly([(33.0, 28.0), (38.0, 25.6), (44.0, 27.0), (48.0, 30.4), (48.4, 38.0), (48.8, 58.0), (46.6, 55.6),
                (44.6, 60.0), (42.4, 55.0), (40.0, 58.0), (38.6, 40.0), (35.0, 32.0)], 'taureau')
        F.trait([(35.0, 29.0), (39.0, 26.2), (44.0, 27.4)], 1.0, 'orfin')       # le liseré doré du col
        F.trait([(38.8, 40.4), (40.2, 57.4), (42.4, 54.8), (44.6, 59.4), (46.6, 55.4), (48.6, 57.6)], 1.0,
                'spandex')                                                        # la doublure rouge
        F.trait([(39.0, 33.0), (40.0, 50.0)], .7, 'taureau:hi')                   # le pli qui tombe
        F.trait([(45.6, 34.0), (46.4, 52.0)], .6, 'taureau:hi')
        F.motif(39, 33, ["u", "", " u"], C, sur=('taureau',))                     # les runes discrètes
        F.motif(42, 44, ["u", "", "u", "", " u"], C, sur=('taureau',))
        # l'EMBLÈME doré : la tête de taureau à cornes, sur l'épaule
        F.motif(42, 32, ["q   q", "Qq qQ", " qQq ", "  Q  "], C)
        F.motif(33, 30, ["qQ"], C)                                                # l'agrafe dorée
    if targon:
        # la cage du Projet Alphonse en bandoulière, comme un sac de luxe
        F.trait([(44.6, 33.6), (38.0, 40.0), (31.0, 46.6)], 1.1, 'sangle')
        F.motif(36, 48, ["  yyy  ", " yYyYy ", "yYsSsYy", "y sss y", "yYsssYy", "y s s y", "yYYYYYy", " YYYYY "], C)

    # ---- BULLDOZER, perché sur l'épaule lointaine : chenilles, aura verte
    for x, y in ((40, 22), (46, 19), (52, 21), (54, 26), (39, 27)):
        F.motif(x, y, ["j"], C)                                                   # l'aura vert fluo
    F.ell(46.0, 24.6, 4.6, 3.6, 'hamster')                                        # le corps rond
    F.ell(51.0, 23.0, 3.4, 3.2, 'hamster')                                        # la tête
    F.ell(52.6, 24.6, 2.0, 1.4, 'hblanc')                                         # le museau blanc
    F.ell(49.2, 19.8, 1.3, 1.3, 'hamster')                                        # l'oreille
    F.motif(49, 19, ["x"], C)
    F.motif(51, 22, ["o", "o"], C)                                                # l'œil
    F.motif(54, 23, ["x"], C)                                                     # le nez
    F.motif(43, 22, ["CC"], C)                                                    # le reflet fluo
    # les CHENILLES de bulldozer sous lui : la bande grise, les galets
    F.poly([(40.6, 27.4), (53.4, 27.4), (54.4, 29.0), (53.4, 30.8), (40.6, 30.8), (39.6, 29.0)], 'chenille')
    F.motif(41, 28, ["w w w w w w w"], C)
    F.motif(41, 29, [" O O O O O O"], C)

    # ---- la tête
    F.p('tete')
    F.poly([(27.6, 24.0), (35.0, 24.0), (35.0, 29.8), (27.6, 29.8)], 'peau')
    F.rect(28, 28, 35, 29, 'peau:deep')
    F.poly([(22.0, 14.6), (40.4, 14.6), (41.0, 18.0), (40.8, 22.4), (40.0, 25.4), (37.6, 27.8), (33.6, 28.8),
            (29.0, 28.6), (25.6, 27.0), (23.2, 24.0), (22.0, 19.6)], 'peau')
    F.ell(22.6, 21.4, 1.9, 2.6, 'peau')
    F.pt(22, 21, 'peau:shade'); F.pt(22, 22, 'peau:shade')
    F.ell(32.4, 14.4, 7.6, 3.4, 'peau')                                           # le front, qui se voit dans la raie
    # les cheveux NOIRS, le dessus en volume, la frange en mèches sur le front
    # la RAIE AU MILIEU (« middle part », précisé par lui) : deux rideaux qui
    # s'ouvrent sur le front et retombent de chaque côté du visage
    F.poly([(19.6, 20.0), (19.4, 11.0), (22.0, 7.0), (27.0, 4.6), (33.0, 4.2), (38.6, 5.8), (42.0, 9.0),
            (43.2, 14.0), (42.6, 20.0), (40.6, 16.0), (37.0, 12.6), (32.6, 10.6), (28.0, 12.6), (24.6, 16.0),
            (23.0, 21.0)], 'cheveux')
    F.poly([(32.0, 10.0), (27.6, 12.6), (24.6, 16.6), (23.4, 21.0), (22.6, 26.6), (21.0, 25.0), (21.4, 17.0),
            (25.0, 11.0)], 'cheveux')                                             # le rideau proche
    F.poly([(33.0, 10.0), (37.6, 12.4), (40.8, 16.0), (42.0, 21.0), (41.6, 24.6), (43.4, 22.0), (43.4, 15.0),
            (40.0, 10.0)], 'cheveux')                                             # le rideau lointain
    # les deux mèches qui s'écartent de la raie et barrent le front
    F.poly([(32.2, 10.0), (27.0, 12.4), (24.0, 19.6), (26.6, 16.4), (29.0, 14.6), (31.6, 12.6)], 'cheveux')
    F.poly([(32.8, 10.0), (37.6, 12.2), (40.4, 18.6), (38.0, 15.6), (35.6, 13.8), (33.4, 12.4)], 'cheveux')
    F.trait([(32.4, 4.6), (32.4, 10.6)], .8, 'cheveux:deep')                      # la raie
    F.trait([(27.0, 6.0), (22.0, 12.0)], .6, 'cheveux:shade')                     # les mèches du dessus
    F.trait([(37.0, 6.4), (41.4, 11.6)], .6, 'cheveux:shade')
    F.trait([(30.6, 5.6), (24.0, 8.6)], .8, 'cheveux:hi')                         # les reflets brillants
    F.trait([(34.4, 5.6), (40.0, 9.0)], .8, 'cheveux:hi')
    F.trait([(26.6, 12.6), (23.6, 18.6)], .7, 'cheveux:hi')
    F.trait([(37.6, 12.6), (40.6, 17.0)], .7, 'cheveux:hi')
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
    if visage == 'cri':
        F.motif(30, 24, ["rdddddr", "rrlllrr", " rrrrr "], C)
    else:
        F.motif(30, 25, ["rddddddr", " rrrrr"], C)
        F.motif(38, 24, ["k"], C, sur=('peau',))
    if tenue == 'acte1':
        # LES PIERCINGS façon Pain (acte 1 seulement)
        F.motif(33, 21, ["a"], C)
        F.motif(33, 23, ["a"], C)
        F.motif(39, 18, ["a"], C)
        F.motif(31, 27, ["a a"], C)
        F.motif(21, 19, ["a", " ", "a", " ", "a"], C)

    # ---- LE GRAPPIN DE L'EXTRÊME, tenu comme un sceptre : la hampe, le crochet
    # chromé, la lueur rose
    F.p('compagnon')
    # (la hampe est à côté de l'avant-bras, pas dessous : sinon le morceau
    # caché par la manche manque quand le bras bouge)
    F.rect(10, 22, 11, 77, 'chrome')                                              # la hampe, posée au sol
    F.trait([(10.2, 23.0), (10.2, 76.0)], .6, 'chrome:hi')
    for y in (30, 40, 62):
        F.rect(9, y, 12, y + 1, 'chrome:shade')                                   # les bagues
    F.trait([(10.6, 22.0), (10.6, 14.0), (12.0, 10.2), (15.4, 8.6), (18.4, 10.0), (19.4, 13.4), (18.0, 16.4)],
            2.0, 'chrome')                                                        # le crochet
    F.trait([(11.4, 13.0), (13.6, 10.0)], .6, 'chrome:hi')
    F.ell(10.6, 21.0, 2.8, 2.8, 'rosel')                                          # le cœur qui luit rose
    F.motif(10, 20, ["i"], C)
    F.motif(8, 17, ["i   i"], C)
    F.rect(9, 77, 12, 78, 'chrome:shade')                                         # le talon, au sol

    # ---- le bras lointain (avant) : la manche noire, la main gantée sur la hanche
    F.p('bras_l_avant')
    membre_conique(F, (47.8, 40.6), (44.4, 46.0), 5.6, 4.8, 'ranger')
    F.ell(43.4, 47.4, 2.4, 2.2, 'ranger')
    F.motif(42, 46, ["R"], C)

    # ---- le bras proche, devant : SPANDEX ROUGE BRILLANT, ÉPAULIÈRE DORÉE
    F.p('bras_p_haut')
    capsule(F, (18.8, 33.0), (15.6, 41.6), 6.4, 'spandex')
    F.trait([(17.4, 34.6), (15.4, 39.6)], .8, 'spandex:hi')                       # le brillant du spandex
    F.ell(19.0, 31.4, 4.4, 3.0, 'or')                                             # l'épaulière dorée, fine
    F.trait([(16.4, 30.6), (21.0, 29.8)], .7, 'or:hi')
    F.p('bras_p_avant')
    capsule(F, (15.6, 41.6), (15.6, 48.0), 5.6, 'spandex')
    F.trait([(14.2, 43.0), (14.4, 47.0)], .7, 'spandex:hi')
    F.rect(13, 47, 18, 48, 'or')                                                  # le bracelet doré
    F.ell(12.8, 50.4, 3.2, 2.6, 'ranger')                                         # le poing ganté fermé sur la hampe
    F.motif(9, 49, ["RRRR", "OOOO", "RRRR"], {'R': 'ranger:hi', 'O': 'ranger:deep'})    # les doigts repliés autour
    return F


def rendu(visage='normale', tenue='acte1'):
    return rendre(dessin(visage, tenue=tenue))


def sans_bras(tenue='acte1'):
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant', 'compagnon'), tenue=tenue))


def variante(tenue):
    """Le même Alberto dans la tenue d'un autre acte (pour hd_anim_alphonse.monter)."""
    import types
    return types.SimpleNamespace(SQUELETTE=SQUELETTE, MAT=MAT, VISAGES=VISAGES,
                                 rendu=lambda v='normale': rendu(v, tenue), sans_bras=lambda: sans_bras(tenue))


VISAGES = ['clin', 'cri']

if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'alberto.png', [rendu(v) for v in ['normale'] + VISAGES] + [rendu('normale', tn) for tn in TENUES[1:]], k=6))
