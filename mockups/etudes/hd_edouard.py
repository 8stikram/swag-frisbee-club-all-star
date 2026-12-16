# -*- coding: utf-8 -*-
# EDOUARD en 64x80 (16/12/2026, v3) — chapitre 4, « Le Projet Alphonse ».
# « EDOUARD TOUDOUX », le NAIN INGÉNIEUR EN COLÈRE (fiche du JDR :
# docs/jdr-chapitre4-persos.md). On repart de la v2 (le révolutionnaire de
# rue : sa peau, ses sourcils froncés, son petit bouc, l'écharpe à damier
# vert et blanc de son gang) et on
# la recorrige d'après le JDR :
#   - un NAIN DE 80 CM (précisé par lui le 16/12) : plus petit que Marco (le
#     haut du crâne vers y 36), trapu, de toutes petites jambes ; des BRAS
#     DÉMESURÉS (les poings au ras du sol) ; des PIEDS MINUSCULES ;
#   - la peau BLANCHE (précisé par lui) ; chauve, UN SEUL CHEVEU, ROUGE ; des YEUX TOUT PETITS ; une BOUCHE PLUS
#     GRANDE QUE SON NEZ, toujours en train de crier ; l'air EN COLÈRE ;
#   - l'ARMURE DE CHEVALIER « STREET CRED 2000 » : plaques d'acier (plastron,
#     grosses épaulières rondes, gantelets, genouillères), CHAÎNES EN ARGENT
#     en travers du plastron, SYMBOLES DE GANGS gravés (la couronne, l'étoile).
# Tenues (acte par acte) : acte1 ; bave (acte 2 : la bave de blaireau et la
# graisse de poulet, les chaînes ternes) ; os (acte 3 : des os de poulet
# intégrés à l'armure, des tendons de volaille à la place des chaînes) ;
# poulet (acte 4, clé edouard_poulet : l'exosquelette de poulet frit).
# Visages : « normale » (en colère), « cri » (l'aboiement ultrasonique).
# v4 (16/12 soir), calée sur l'image de référence validée par le joueur (c'est
# SON premier design, acte 1) : le crâne chauve, UN SEUL CHEVEU ROUGE dressé
# comme une antenne, les OREILLES POINTUES, le visage en colère, la BOUCHE
# IMMENSE grande ouverte (il aboie) ; l'armure trapue d'ACIER ROUILLÉ couverte
# de GRAFFITIS (rose, vert, bleu, jaune), les CHAÎNES d'argent qui pendent,
# les bras démesurés qui sortent de l'armure, de GRANDES MAINS NUES, les pieds
# minuscules, la LUEUR VERTE radioactive sous les plaques. Plus d'écharpe.
from hd_alphonse import Figure, rendre, ton, rampe, uni, PEAU_CLAIRE, capsule, membre_conique

SQUELETTE = {
    'cou': (32.0, 51.0), 'taille': (32.0, 65.0), 'bassin': (32.0, 66.5),
    'epaule_p': (21.2, 54.4), 'coude_p': (17.4, 64.6), 'main_p': (16.0, 75.4),
    'epaule_l': (42.6, 54.4), 'coude_l': (46.4, 64.6), 'main_l': (48.0, 75.4),
    'hanche_p': (28.4, 66.6), 'genou_p': (28.2, 71.2), 'cheville_p': (28.0, 76.2),
    'hanche_l': (35.8, 66.6), 'genou_l': (36.0, 71.2), 'cheville_l': (36.2, 76.2),
    'dos_tete': (26.0, 50.0),
}

MAT = {
    'blanc_v': ton(('#ffffff', '#eceef4', '#c2c6d4', '#8a90a2', '#4a4e5e'), seuils=(.2, .64, 9)),
    'noir_v':  ton(('#6a6a7e', '#2e2e3a', '#22222c', '#18181f', '#08080c'), seuils=(.18, .62, 9)),
    'damier':  ton(('#ffffff', '#eceef4', '#c2c6d4', '#8a90a2', '#2a2a34'), separe=False),
    'vert':    ton(('#d8ffc0', '#4ae05a', '#26a83a', '#147024', '#083a10'), seuils=(.24, .62, 9)),
    'vertfin': ton(('#d8ffc0', '#4ae05a', '#26a83a', '#147024', '#083a10'), separe=False),
    'pantalon': ton(rampe('#2a2a34', eclat=.16)),
    'peau':    ton(PEAU_CLAIRE, seuils=(.16, .66, 9)),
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
    # l'armure Street Cred 2000
    'acier':   ton(('#e8e0d8', '#8c8680', '#6a625c', '#4a423e', '#1a1614'), seuils=(.22, .6, 9)),   # rouillé
    'rouille': uni('#a0582a'),
    'rouille2': uni('#6a3418'),
    'tag_rose': uni('#ff4ac0'), 'tag_vert': uni('#5aff4a'), 'tag_bleu': uni('#3ac8ff'), 'tag_jaune': uni('#ffe03a'),
    'maille':  ton(rampe('#4a4e5c', eclat=.18), seuils=(.22, .6, 9)),
    'chaine':  ton(('#ffffff', '#f4f8ff', '#363a48', '#262a36', '#14161e'), separe=False),
    'tendon':  ton(('#ffe0d8', '#e8908a', '#b85a5e', '#843a44', '#401a22'), separe=False),
    'bave':    ton(('#e8ffb0', '#8ae83a', '#52b02a', '#2e7a1e', '#123a0e'), separe=False),
    'graisse': ton(('#fff6c0', '#e8c460', '#b88a30', '#7a5618', '#3a2808'), separe=False),
    'cheveu':  ton(('#ffb0a0', '#f0302a', '#b81a1a', '#801010', '#400606'), separe=False),
}

C = {'p': 'peau', 'P': 'peau:shade', 'k': 'peau:deep', 'K': 'peau:out', 'h': 'peau:hi',
     'W': 'blanc', 'i': 'iris', 'o': 'pupille', 'r': 'bouche', 'd': 'dents', 'n': 'cheveux:out',
     'R': 'rouge', 'S': 'rouge:shade', 'w': 'damier', 'b': 'damier:out', 'g': 'magie', 'v': 'magie:hi',
     'V': 'vertfin', 'x': 'os', 'X': 'os:shade', 'q': 'panure', 'Q': 'panure:shade', 'Y': 'panure:hi',
     'y': 'garde', 'Z': 'garde:shade', 'a': 'chaine', 'A': 'chaine:shade', 'G': 'acier:deep',
     'e': 'tag_rose', 'f': 'tag_vert', 'l': 'tag_bleu', 'm': 'tag_jaune', 's': 'rouille', 'z': 'rouille2',
     'L': 'magie',
     'c': 'cheveu', 't': 'tendon', 'T': 'tendon:shade', 'B': 'bave', 'j': 'bave:hi', 'u': 'graisse', 'U': 'graisse:hi'}

TENUES = ('acte1', 'bave', 'os', 'poulet')


class Decale:
    """La tête de la v2, posée plus bas (un nain) : la même Figure, décalée."""
    def __init__(self, F, dx, dy): self.F, self.dx, self.dy = F, dx, dy

    def _p(self, pts): return [(x + self.dx, y + self.dy) for x, y in pts]

    def poly(self, pts, m): self.F.poly(self._p(pts), m)

    def ell(self, cx, cy, rx, ry, m): self.F.ell(cx + self.dx, cy + self.dy, rx, ry, m)

    def trait(self, pts, e, m): self.F.trait(self._p(pts), e, m)

    def motif(self, x0, y0, lignes, cles, sur=None): self.F.motif(x0 + self.dx, y0 + self.dy, lignes, cles, sur)

    def pt(self, x, y, m): self.F.pt(x + self.dx, y + self.dy, m)

    def rect(self, x0, y0, x1, y1, m): self.F.rect(x0 + self.dx, y0 + self.dy, x1 + self.dx, y1 + self.dy, m)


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


def tags(F, x0, y0, lignes, graine=1):
    """Des graffitis et de la rouille sur l'acier : les lettres de couleur
    données, et quelques points de rouille semés autour."""
    F.motif(x0, y0, lignes, C, sur=('acier',))
    h = graine
    for j in range(len(lignes) + 1):
        for i in range(max(len(r) for r in lignes) + 1):
            h = (h * 1103515245 + 12345) & 0x7fffffff
            if h % 19 == 0: F.motif(x0 + i, y0 + j - 1, ["s" if h % 2 else "z"], C, sur=('acier',))


def pilon(F, a, b, e=2.2):
    """Un gros pilon : l'os qui dépasse, la chair panée en boule dorée."""
    F.trait([a, b], e * .8, 'os')
    F.ell(b[0], b[1], e * .9, e * .9, 'os')
    F.ell(a[0], a[1], e * 2.0, e * 1.7, 'panure')
    croute(F, a[0] - e * 1.8, a[1] - e * 1.5, a[0] + e * 1.8, a[1] + e * 1.5, int(a[0] * 7))


def dessin(visage='normale', sans=(), tenue='acte1', poulet=False):
    if poulet: tenue = 'poulet'
    F = Figure(MAT, sans)
    os_ = tenue in ('os', 'poulet')
    L_, L2 = ('t', 'T') if os_ else ('a', 'A')            # les chaînes d'argent, ou les tendons de volaille

    # ---- dans le dos : le pan de l'écharpe à damier (les couleurs de son gang)
    F.p('dos_tete')
    # l'oreille lointaine, POINTUE, qui dépasse derrière le crâne
    F.poly([(38.0, 42.6), (43.0, 41.0), (48.6, 38.4), (46.0, 43.0), (42.0, 46.6), (38.4, 47.0)], 'peau')
    F.trait([(41.0, 43.4), (46.0, 40.6)], .7, 'peau:shade')

    # ---- le bras lointain (haut) : la cotte de mailles, la grosse épaulière d'acier
    F.p('bras_l_haut')
    capsule(F, (42.6, 54.6), (46.4, 64.6), 4.8, 'maille')
    F.ell(43.6, 54.8, 5.4, 4.2, 'acier')
    F.trait([(39.6, 56.6), (47.6, 57.0)], .8, 'acier:shade')
    tags(F, 42, 53, ["lll", " "], 5)
    if os_:
        pilon(F, (43.4, 53.6), (47.0, 59.6), 1.8)

    # ---- les jambes : toutes courtes, cuissots et genouillères d'acier, PIEDS MINUSCULES
    for c, (hx, gx, cx) in (('l', (35.8, 36.0, 36.2)), ('p', (28.4, 28.2, 28.0))):
        F.p('cuisse_' + c)
        membre_conique(F, (hx, 66.0), (gx, 71.6), 6.6, 6.0, 'maille')
        F.poly([(hx - 3.2, 66.8), (hx + 3.2, 66.8), (gx + 2.8, 69.8), (gx - 2.8, 69.8)], 'acier')       # le cuissot
        F.p('tibia_' + c)
        F.poly([(gx - 2.8, 70.6), (gx + 2.8, 70.6), (cx + 2.4, 76.4), (cx - 2.4, 76.4)], 'acier')        # la grève
        F.ell(gx, 71.2, 2.6, 1.8, 'acier')                                                     # la genouillère
        F.trait([(gx - 1.0, 73.0), (cx - .8, 76.0)], .7, 'acier:hi')
        F.motif(int(gx) - 2, 72, ["LgL"], C)                                                    # la lueur sous la genouillère
        tags(F, int(gx) - 1, 74, ["e" if c == 'p' else "l"], int(gx))
        if os_:
            F.trait([(gx + 1.2, 72.6), (cx + 1.0, 76.0)], 1.1, 'os')
        F.p('pied_' + c)
        F.poly([(cx - 2.0, 76.0), (cx + 2.0, 76.0), (cx + 3.6, 77.6), (cx + 3.6, 78.8), (cx - 2.0, 78.8)], 'acier')
        F.rect(int(cx - 2), 78, int(cx + 3), 78, 'acier:out')

    # ---- le buste : trapu, le PLASTRON d'acier, les chaînes, les symboles gravés
    F.p('torse')
    F.poly([(21.6, 54.6), (25.0, 52.6), (39.0, 52.6), (42.4, 54.6), (43.0, 59.0), (42.4, 67.0), (21.6, 67.0),
            (21.0, 59.0)], 'maille')
    F.poly([(22.6, 54.0), (26.6, 53.0), (37.4, 53.0), (41.4, 54.0), (41.6, 58.6), (39.6, 62.0), (32.0, 63.6),
            (24.4, 62.0), (22.4, 58.6)], 'acier')                                               # le plastron bombé
    F.trait([(23.4, 60.6), (32.0, 63.2), (40.6, 60.6)], .9, 'acier:deep')                          # son bord bas
    F.trait([(32.0, 53.4), (32.0, 63.0)], .8, 'acier:shade')                                   # l'arête
    F.trait([(24.6, 54.6), (24.8, 59.0)], .8, 'acier:hi')
    # les symboles de gangs gravés : la couronne, l'étoile
    # LES GRAFFITIS colorés, partout sur le plastron rouillé
    F.trait([(24.0, 55.4), (25.6, 58.6), (27.4, 55.8), (29.0, 58.6), (30.4, 55.4)], .9, 'tag_rose')   # le tag rose
    F.trait([(34.0, 55.0), (40.0, 56.0)], 1.0, 'tag_vert')
    F.trait([(34.6, 58.4), (36.6, 57.0), (38.4, 58.6), (40.2, 57.2)], .9, 'tag_bleu')
    F.motif(26, 60, [" m", "mmm", " m"], C, sur=('acier',))                              # l'étoile jaune
    tags(F, 24, 56, [" "], 3)
    # la braconnière (les lames de la taille)
    F.poly([(22.0, 63.4), (42.0, 63.4), (42.6, 67.0), (21.4, 67.0)], 'acier')
    F.trait([(22.0, 65.2), (42.4, 65.2)], .8, 'acier:deep')
    F.motif(23, 63, ["L g L  g L g  L g L"], C)                                         # LA LUEUR VERTE sous le plastron
    F.trait([(24.0, 66.0), (29.0, 66.0)], .8, 'tag_jaune')
    F.trait([(35.0, 66.0), (40.0, 66.0)], .8, 'tag_rose')
    for x in (26.0, 32.0, 38.0):
        F.trait([(x, 63.8), (x, 66.8)], .7, 'acier:shade')
    # LES CHAÎNES EN ARGENT, en guirlandes sur le plastron (ou les tendons)
    for (x0, x1, yh, yb) in ((24.0, 40.0, 53.6, 60.4),):
        for k in range(int(x1 - x0) + 1):
            x = x0 + k
            u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2)
            y = yb - (yb - yh) * u * u                              # la guirlande, en U
            F.motif(int(x), int(round(y)), [L_ if k % 2 == 0 else L2], C)
    for y in range(56, 67):                                                                    # la chaîne qui pend du flanc
        F.motif(41 + (1 if 59 <= y <= 63 else 0), y, [L_ if y % 2 else L2], C)
    F.motif(31, 61, ["aAa", "AaA", " a "] if not os_ else ["xXx", " x "], C)                   # le cadenas
    if tenue == 'bave':
        # la bave de blaireau (des coulures vertes) et la graisse de poulet (des taches luisantes)
        # la BAVE DE BLAIREAU : de grosses coulures vertes depuis le col, une flaque sur l'épaule
        F.motif(23, 53, ["jBBj", " BB ", " BB ", " B  ", " j  "], C)
        F.motif(36, 53, ["BjBBj", " BBB ", "  B  ", "  B  ", "  j  "], C)
        F.motif(30, 63, ["BBjB", " BB "], C)
        F.motif(28, 60, ["uU", "uu"], C)
        F.motif(39, 62, ["Uu"], C)
        F.motif(23, 64, ["u"], C)
    if os_:
        # des os de poulet sanglés sur le plastron
        F.trait([(24.0, 54.6), (29.6, 57.6)], 1.2, 'os')
        F.ell(23.6, 54.4, 1.1, 1.1, 'os'); F.ell(30.0, 57.8, 1.1, 1.1, 'os')
        F.trait([(40.0, 54.6), (34.4, 57.6)], 1.2, 'os')
        F.ell(40.4, 54.4, 1.1, 1.1, 'os'); F.ell(34.0, 57.8, 1.1, 1.1, 'os')
    if tenue == 'poulet':
        # l'exosquelette : le plastron en cage thoracique panée
        F.poly([(23.0, 53.6), (41.0, 53.6), (40.6, 59.4), (37.6, 62.6), (26.4, 62.6), (23.4, 59.4)], 'panure')
        croute(F, 23, 54, 41, 62, 11)
        for i, y in enumerate((55.6, 58.0, 60.4)):
            F.trait([(23.8 + i * .8, y + .6), (27.6, y - 1.0), (30.8, y)], 1.3, 'os')
            F.trait([(33.2, y), (36.4, y - 1.0), (40.2 - i * .8, y + .6)], 1.3, 'os')
        F.trait([(32.0, 53.6), (32.0, 62.4)], 1.6, 'os')
    # le gorgerin d'acier, l'écharpe à damier nouée par-dessus
    F.poly([(25.6, 50.6), (38.4, 50.2), (39.4, 53.8), (24.6, 53.8)], 'acier')
    F.trait([(25.6, 52.6), (38.6, 52.6)], .8, 'acier:deep')
    F.motif(26, 51, [(L_ + L2) * 6 + L_], C)                                     # la grosse chaîne du cou
    if os_:
        F.motif(29, 53, ["xXxXxX"], C)                                              # le col en vertèbres

    # ---- la tête : chauve, UN SEUL CHEVEU ROUGE, des yeux minuscules, une
    # bouche plus grande que le nez, toujours en train de crier
    F.p('tete')
    F.ell(32.0, 44.4, 9.6, 8.2, 'peau')
    # l'oreille proche, POINTUE, à l'horizontale
    F.poly([(24.0, 42.6), (19.0, 41.4), (13.0, 38.6), (16.0, 43.4), (20.0, 46.8), (24.0, 47.4)], 'peau')
    F.trait([(15.6, 40.6), (21.6, 44.6)], .7, 'peau:shade')
    # LE CHEVEU ROUGE, dressé tout droit comme une antenne, la pointe ébouriffée
    F.motif(29, 27, [" U c", "cUc ", " cc ", " Uc ", " c  ", " c  ", " c  ", " c  ", " c  "],
            {'c': 'cheveu', 'U': 'cheveu:hi'})
    F.motif(28, 38, ["hh"], C, sur=('peau',))                                       # le reflet du crâne
    # les sourcils froncés en V, très bas sur de tout petits yeux
    # le visage EN COLÈRE : les sourcils en V, les yeux plissés, et la BOUCHE
    # IMMENSE grande ouverte (il aboie), les dents en haut, la langue
    F.motif(26, 40, ["nn   ", " nnnn"], C)
    F.motif(35, 40, ["  nnn", "nnnn "], C)
    F.motif(27, 42, ["kWok"], C)
    F.motif(35, 42, ["kWok"], C)
    if visage == 'cri':
        F.motif(27, 45, [" rrrrrrrrrr ", "rddddddddddr", "rrrrrrrrrrrr", "rrrrrrrrrrrr", "rrrSSSSSSrrr",
                         " rrSSSSSSrr ", "  rrrrrrrr  "], C)
    else:
        F.motif(28, 45, [" rrrrrrrr ", "rddddddddr", "rrrrrrrrrr", "rrrSSSSrrr", " rrSSSSrr ", "  rrrrrr  "], C)
    F.motif(39, 43, ["pp", "kp"], C)                                                     # le petit nez
    if tenue == 'bave':
        F.motif(30, 50, ["B  B", "j  B", "   j"], C)                                         # la bave qui coule de la gueule

    # ---- le bras lointain (avant) : DÉMESURÉ, le gantelet d'acier presque au sol
    F.p('bras_l_avant')
    membre_conique(F, (46.4, 64.6), (47.6, 72.0), 4.6, 4.0, 'maille')
    F.poly([(44.6, 65.6), (49.6, 65.6), (50.2, 72.0), (45.2, 72.0)], 'acier')     # le canon d'avant-bras
    if os_:
        F.trait([(47.2, 66.0), (47.6, 71.4)], 1.2, 'os')
    tags(F, 45, 67, ["m"], 21)
    F.motif(45, 71, [L_ + L2 + L_ + L2 + L_], C)
    # la GRANDE MAIN NUE, les doigts écartés qui pendent
    F.ell(48.0, 75.0, 3.4, 2.8, 'peau')
    F.motif(45, 77, ["p p p", "k k k"], C)
    F.motif(51, 74, ["p", "k"], C)                                                 # le pouce

    # ---- le bras proche, devant : DÉMESURÉ, épaulière, gantelet
    F.p('bras_p_haut')
    capsule(F, (21.2, 54.6), (17.4, 64.6), 5.2, 'maille')
    F.ell(21.2, 54.8, 5.8, 4.4, 'acier')                                           # la grosse épaulière
    F.trait([(18.4, 53.6), (24.4, 52.8)], .8, 'acier:hi')
    tags(F, 18, 53, ["fff", " e"], 7)
    if tenue == 'bave':
        F.motif(23, 52, ["jB", " B", " j"], C)
    if os_:
        pilon(F, (22.4, 53.2), (17.6, 58.6), 2.0)
    F.p('bras_p_avant')
    membre_conique(F, (17.4, 64.6), (16.4, 72.0), 5.0, 4.4, 'maille')
    F.poly([(14.2, 65.6), (19.6, 65.6), (19.0, 72.0), (13.4, 72.0)], 'acier')
    if os_:
        F.trait([(16.6, 66.0), (16.2, 71.4)], 1.2, 'os')
    tags(F, 14, 67, ["ee"], 29)
    F.motif(13, 71, [L_ + L2 + L_ + L2 + L_ + L2], C)                               # la chaîne au poignet
    # la GRANDE MAIN NUE
    F.ell(16.0, 75.0, 3.6, 3.0, 'peau')
    F.motif(12, 77, ["p p p p", "k k k k"], C)
    F.motif(12, 73, ["h"], C, sur=('peau',))
    if tenue == 'bave':
        F.motif(17, 67, ["u", "U"], C)
    return F

def rendu(visage='normale', poulet=False, tenue='acte1'):
    return rendre(dessin(visage, poulet=poulet, tenue=tenue))


def sans_bras(poulet=False, tenue='acte1'):
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant'), poulet=poulet, tenue=tenue))


def variante(tenue):
    """Le même Edouard dans la tenue d'un autre acte (pour hd_anim_alphonse.monter)."""
    import types
    return types.SimpleNamespace(SQUELETTE=SQUELETTE, MAT=MAT, VISAGES=VISAGES,
                                 rendu=lambda v='normale': rendu(v, tenue=tenue), sans_bras=lambda: sans_bras(tenue=tenue))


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
    d = [rendu(v) for v in ['normale'] + VISAGES] + [rendu('normale', tenue=tn) for tn in TENUES[1:]]
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'edouard.png', d, k=6))
