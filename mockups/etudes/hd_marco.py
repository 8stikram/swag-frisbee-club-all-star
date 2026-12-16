# -*- coding: utf-8 -*-
# MARCO en 64x80 (16/12/2026, v2) — chapitre 4, « Le Projet Alphonse ».
# Le flingueur NARCOLEPTIQUE du trio, dessiné en HÉROS DE J-RPG (demande du
# 16/12 : « au niveau de Vincent Valentine, Cloud, Sora, Riku »), avec une
# touche de ZAUN, la ville basse d'où il vient (verres chemtech qui luisent
# vert-de-gris, laiton). De trois quarts, tourné vers la droite.
#   - le pistolero ténébreux : LONG MANTEAU noir à pans qui descendent aux
#     mollets, sangles et boucles d'or en travers du buste ;
#   - la longue ÉCHARPE CRAMOISIE en lambeaux, haute, qui cache sa bouche, ses
#     pans qui volent derrière lui ;
#   - le GANTELET D'OR à griffes sur le bras lointain ;
#   - SES LUNETTES RONDES cerclées de laiton, aux verres qui luisent (son
#     cousin Alphonse va les hanter), derrière : des paupières lourdes ;
#   - cheveux noirs en mèches sculptées, longues derrière ;
#   - le gros REVOLVER ouvragé (argent et or) dans la main proche, canon vers
#     le sol ; la fiole chemtech verte à la ceinture ;
#   - noir, cramoisi, or.
# Visages : « normale » (à moitié endormi), « dort » (yeux fermés, « z »),
# « reveil » (les yeux grands ouverts, en sursaut).
import math
from hd_alphonse import Figure, rendre, ton, rampe, uni, PEAU_CLAIRE, capsule, membre_conique

SQUELETTE = {
    'cou': (31.5, 28.5), 'taille': (32.0, 47.0), 'bassin': (32.0, 48.5),
    'epaule_p': (19.5, 32.5), 'coude_p': (16.5, 41.5), 'main_p': (16.5, 50.0),
    'epaule_l': (44.0, 32.5), 'coude_l': (46.0, 41.5), 'main_l': (46.0, 50.0),
    'hanche_p': (27.5, 49.5), 'genou_p': (26.5, 61.0), 'cheville_p': (26.0, 71.0),
    'hanche_l': (37.0, 49.5), 'genou_l': (38.0, 61.0), 'cheville_l': (38.5, 71.0),
    'dos_tete': (25.0, 26.0), 'dos_corps': (32.0, 44.0),
}

MAT = {
    'manteau': ton(('#5a5a6e', '#2e2e3a', '#22222c', '#18181f', '#08080c'), seuils=(.16, .62, 9)),
    'pan':     ton(('#5a5a6e', '#2a2a36', '#1e1e28', '#15151c', '#08080c'), seuils=(.14, .58, 9)),
    'cuir':    ton(rampe('#6a4632', eclat=.16)),
    'pantalon': ton(rampe('#3a3a48', eclat=.14)),
    'botte':   ton(('#9a9aa8', '#565664', '#3c3c48', '#2a2a34', '#101014'), seuils=(.26, .6, 9)),
    'echarpe': ton(('#ff7a6a', '#c41a2a', '#8e1020', '#640a16', '#32040a'), seuils=(.18, .6, 9)),
    'or':      ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), seuils=(.28, .6, 9)),
    'orfin':   ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), separe=False),
    'argent':  ton(('#ffffff', '#c8ccd6', '#8a909e', '#5a606c', '#2a2e36'), seuils=(.3, .6, 9)),
    'peau':    ton(PEAU_CLAIRE, seuils=(.16, .66, 9)),
    'cheveux': ton(('#7676a8', '#34344c', '#262638', '#1a1a28', '#0a0a12'), seuils=(.22, .6, 9)),
    'meche':   ton(('#7676a8', '#34344c', '#262638', '#1a1a28', '#0a0a12'), seuils=(.3, .66, 9), groupe='cheveux'),
    'doublure': ton(('#ff7a6a', '#b01a28', '#7e1020', '#560a14', '#2a0408'), seuils=(.2, .6, 9)),
    'laiton':  ton(('#ffe8a0', '#d8a03a', '#a8701c', '#704810', '#3a2408'), separe=False),
    'verre':   ton(('#e8fff4', '#7af0c8', '#36c8a0', '#1a8a6c', '#0a4a3a'), separe=False),
    'chem':    ton(('#f0ffd0', '#8aff4a', '#44d02a', '#1e8a1a', '#0a4a0a'), separe=False),
    'pupille': uni('#0c2a22'),
    'z':       uni('#c8ffe8'),
}

C = {'p': 'peau', 'P': 'peau:shade', 'k': 'peau:deep', 'K': 'peau:out', 'h': 'peau:hi',
     'l': 'laiton', 'L': 'laiton:shade', 'v': 'verre', 'V': 'verre:shade', 'w': 'verre:hi', 'D': 'verre:deep',
     'o': 'pupille', 'z': 'z', 'q': 'orfin', 'Q': 'orfin:shade', 'g': 'chem', 'G': 'chem:hi',
     'n': 'cheveux:out', 'e': 'echarpe:shade', 'E': 'echarpe:deep', 'a': 'argent', 'A': 'argent:shade'}

# LES LUNETTES RONDES et les yeux derrière : lignes 17 à 23 ; verre proche
# centré x 29,5, verre lointain x 37 (plus étroit : il tourne).
YEUX = {
    'normale': [
        " LLLL   LLL ",
        "LkkkkLl LkkkL",          # la paupière lourde, à mi-verre
        "LwvoovL LvoovL",
        "LvvvvVL LvvVL",
        " LLLL   LLL ",
    ],
    'dort': [
        " LLLL   LLL ",
        "LvvvvLl LvvvL",
        "LwDDDvL LDDvL",          # les yeux fermés : un trait
        "LvvvvVL LvvVL",
        " LLLL   LLL ",
    ],
    'reveil': [
        " LLLL   LLL ",
        "LwvvvLl LvvvL",
        "LvoovvL LoovL",
        "LvoovVL LoovL",
        " LLLL   LLL ",
    ],
}


def dessin(visage='normale', sans=()):
    F = Figure(MAT, sans)

    # ---- dans le dos : les pans du long manteau, qui tombent aux mollets
    F.p('dos_corps')
    # la doublure cramoisie, qui se voit entre les pans
    F.poly([(19.6, 44.0), (44.4, 44.0), (46.4, 54.0), (45.6, 67.0), (39.0, 65.0), (32.0, 69.0), (25.0, 65.0),
            (17.4, 67.4), (17.6, 54.0)], 'doublure')
    # les deux pans noirs, effilés en pointes
    F.poly([(19.6, 44.0), (26.0, 44.0), (25.0, 56.0), (22.6, 67.0), (19.6, 64.0), (16.4, 68.6), (17.6, 54.0)], 'pan')
    F.poly([(38.0, 44.0), (44.4, 44.0), (46.4, 54.0), (46.6, 68.4), (43.6, 64.6), (41.0, 67.0), (39.6, 56.0)], 'pan')

    # ---- l'écharpe cramoisie : ses pans en lambeaux, qui volent derrière
    F.p('dos_tete')
    F.poly([(26.0, 24.0), (20.0, 26.6), (13.0, 30.0), (6.0, 32.0), (1.4, 35.6), (5.6, 35.4), (3.0, 39.6),
            (9.0, 36.6), (14.6, 35.0), (20.6, 31.6), (25.0, 29.0)], 'echarpe')
    F.poly([(25.0, 28.0), (19.0, 32.6), (13.4, 38.6), (9.4, 45.6), (12.6, 44.0), (12.4, 49.0), (16.0, 42.6),
            (20.6, 37.0), (25.6, 32.0)], 'echarpe')
    F.trait([(22.0, 27.8), (6.0, 34.0)], .8, 'echarpe:shade')
    F.trait([(21.0, 33.0), (13.0, 43.0)], .8, 'echarpe:shade')

    # ---- le bras lointain (haut) : la manche du manteau
    F.p('bras_l_haut')
    capsule(F, (43.8, 33.0), (46.0, 41.6), 7.4, 'manteau')

    # ---- les jambes : pantalon sombre sanglé, hautes bottes à boucles
    for c, (hx, gx, cx) in (('l', (37.0, 38.0, 38.5)), ('p', (27.5, 26.5, 26.0))):
        F.p('cuisse_' + c)
        membre_conique(F, (hx, 48.6), (gx, 61.6), 8.6, 7.0, 'pantalon')
        F.trait([(hx - 3.6, 55.0), (hx + 3.6, 55.6)], 1.0, 'cuir')               # la sangle de cuisse
        F.motif(int(hx) + 1, 55, ["q"], C)
        F.p('tibia_' + c)
        F.poly([(gx - 3.8, 60.2), (gx + 3.8, 60.2), (cx + 3.6, 70.6), (cx - 3.6, 70.6)], 'botte')
        F.poly([(gx - 4.2, 59.6), (gx + 4.2, 59.6), (gx + 4.0, 61.6), (gx - 4.0, 61.6)], 'botte')   # le revers
        for y in (63.6, 67.0):
            F.trait([(cx - 3.4, y), (cx + 3.4, y + .4)], 1.0, 'cuir')
            F.motif(int(cx) + 1, int(y), ["q"], C)
        F.p('pied_' + c)
        bx = cx - 4.0
        F.poly([(bx, 70.0), (bx + 7.4, 70.0), (bx + 8.0, 73.2), (bx + 11.4, 74.6), (bx + 12.0, 77.2), (bx, 77.2)], 'botte')
        F.rect(int(bx), 77, int(bx + 11), 78, 'botte:out')
        F.poly([(bx + 8.2, 73.6), (bx + 11.2, 74.8), (bx + 11.8, 77.0), (bx + 9.0, 77.0)], 'argent')   # le bout ferré

    # ---- le buste : le manteau à col montant, les sangles d'or
    F.p('torse')
    # le long manteau : il descend sur les cuisses, fendu devant sur sa doublure
    F.poly([(16.6, 33.4), (20.4, 30.6), (27.0, 29.6), (37.0, 29.6), (43.6, 30.6), (47.0, 33.4), (45.4, 39.4),
            (44.4, 45.0), (45.6, 57.6), (36.0, 57.6), (32.4, 49.0), (28.6, 57.6), (18.4, 57.6), (19.6, 45.0), (18.6, 39.4)], 'manteau')
    F.poly([(32.4, 49.0), (35.2, 55.6), (29.6, 55.6)], 'doublure')
    F.trait([(32.6, 32.0), (32.4, 48.6)], .9, 'manteau:shade')                    # la fente du manteau
    F.trait([(22.0, 50.0), (21.0, 57.0)], .8, 'manteau:shade')
    F.trait([(41.6, 50.0), (42.6, 57.0)], .8, 'manteau:shade')
    F.trait([(18.6, 57.2), (28.6, 57.2)], .9, 'doublure')                         # l'ourlet doublé
    F.trait([(36.0, 57.2), (45.4, 57.2)], .9, 'doublure')
    # deux larges sangles de cuir en travers, à grosses boucles d'or
    for i, (a, b) in enumerate((((19.6, 40.4), (44.6, 33.2)), ((20.4, 46.0), (44.4, 39.4)))):
        F.trait([a, b], 2.0, 'cuir')
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        F.motif(int(mx) - 1, int(my) - 1, ["qqq", "qQq", "QQQ"], C)
    # la ceinture basse, la fiole chemtech qui luit
    F.trait([(19.8, 48.6), (44.6, 48.6)], 1.4, 'cuir')
    F.motif(40, 47, ["l", "g", "G", "g"], C)

    # ---- la tête
    F.p('tete')
    F.poly([(22.0, 14.6), (40.0, 14.2), (40.8, 17.6), (40.6, 21.6), (39.6, 24.6), (37.4, 27.0), (34.6, 28.4),
            (31.0, 28.6), (27.4, 27.6), (24.4, 25.6), (22.2, 22.4), (21.4, 18.6)], 'peau')
    F.ell(22.8, 21.0, 1.8, 2.4, 'peau')
    # les cheveux noirs sculptés : des lames qui partent en arrière, deux
    # pointes en l'air, une frange en lames sur le front et les lunettes,
    # de longues mèches dans la nuque
    F.poly([(19.6, 20.0), (19.4, 12.0), (23.0, 7.0), (29.0, 4.6), (35.0, 4.8), (40.4, 7.6), (43.0, 12.6),
            (42.0, 16.0), (24.0, 16.0), (22.0, 22.0)], 'cheveux')
    for base, pointe in ((((22.6, 7.6), (21.0, 13.6)), (8.6, 7.4)), (((20.8, 12.0), (20.6, 19.0)), (7.4, 17.4)),
                         (((20.6, 18.0), (22.6, 25.0)), (11.6, 28.4)), (((21.0, 24.0), (23.4, 27.0)), (17.0, 33.0)),
                         (((25.0, 5.6), (31.0, 4.4)), (24.0, -0.6)), (((31.0, 4.6), (37.0, 5.0)), (36.4, -0.4)),
                         (((39.6, 7.0), (43.0, 12.0)), (47.0, 6.4))):
        F.poly([base[0], pointe, base[1]], 'cheveux')
    for pts in ([(20.4, 9.6), (11.0, 8.2)], [(20.4, 15.6), (10.0, 17.6)], [(21.6, 21.4), (13.6, 27.6)],
                [(28.0, 5.0), (25.6, 1.4)]):
        F.trait(pts, .8, 'cheveux:hi')
    F.trait([(33.0, 5.6), (35.0, 1.6)], .8, 'cheveux:hi')
    # la frange en lames, qui tombe sur le front et les lunettes
    for x0, x1, pointe in ((24.0, 28.6, (25.0, 21.6)), (27.6, 32.4, (29.4, 21.0)), (31.6, 36.6, (34.0, 20.0)),
                           (35.6, 40.4, (38.4, 19.4)), (39.2, 43.0, (42.6, 18.6))):
        F.poly([(x0, 15.4), (x1, 15.4), pointe], 'meche')
    F.trait([(26.0, 15.8), (25.2, 19.0)], .7, 'meche:hi')
    # LES LUNETTES RONDES, la branche de laiton jusqu'à l'oreille
    F.trait([(23.4, 19.2), (26.4, 19.2)], .9, 'laiton')
    vis = visage if visage in YEUX else 'normale'
    F.motif(26, 17, YEUX[vis], C)
    # L'ÉCHARPE haute, qui cache la bouche et le menton
    F.poly([(22.6, 23.6), (28.0, 23.0), (36.0, 23.4), (41.4, 22.6), (41.6, 26.4), (39.6, 30.4), (34.0, 32.4),
            (27.0, 32.2), (22.0, 30.0), (21.4, 26.0)], 'echarpe')
    F.trait([(24.0, 26.6), (40.0, 25.6)], .8, 'echarpe:shade')
    F.trait([(25.0, 29.4), (38.6, 29.0)], .8, 'echarpe:shade')
    F.motif(35, 31, ["e e", " E "], C)
    F.motif(24, 22, ["k"], C, sur=('peau',))                                       # l'ombre sous la pommette
    if visage == 'dort':
        F.motif(44, 7, ["zzz", "  z", " z ", "zzz"], C)
        F.motif(49, 1, ["zzzz", "  z ", " z  ", "zzzz"], C)

    # ---- le bras lointain (avant) : LE GANTELET D'OR À GRIFFES
    F.p('bras_l_avant')
    capsule(F, (46.0, 41.6), (46.2, 45.6), 7.0, 'manteau')
    F.poly([(42.4, 44.6), (49.8, 44.6), (49.6, 48.4), (42.6, 48.4)], 'or')            # le brassard
    F.trait([(42.6, 46.4), (49.6, 46.4)], .8, 'orfin:shade')
    F.ell(46.2, 50.2, 2.9, 2.6, 'or')                                                 # le dos de la main
    F.motif(44, 52, ["q q q", "Q Q Q", "Q Q Q"], C)                                   # les griffes
    F.motif(45, 49, ["Q"], C)

    # ---- le bras proche, devant : la manche, LE GROS REVOLVER ouvragé
    F.p('bras_p_haut')
    capsule(F, (19.8, 33.0), (16.6, 41.6), 8.0, 'manteau')
    F.trait([(21.0, 35.0), (19.6, 40.0)], .8, 'manteau:shade')
    F.p('bras_p_avant')
    capsule(F, (16.6, 41.6), (16.4, 46.6), 7.4, 'manteau')
    F.poly([(12.8, 45.6), (20.4, 45.6), (20.4, 48.0), (12.8, 48.0)], 'cuir')          # le revers de cuir
    F.motif(14, 46, ["q   q"], C)
    # le revolver : la crosse dans le poing, le barillet, le long canon vers le sol
    F.poly([(14.6, 48.4), (18.4, 48.0), (18.6, 51.0), (15.0, 51.6)], 'or')            # la crosse dorée
    F.poly([(14.0, 50.4), (19.4, 50.4), (19.6, 55.4), (14.2, 55.4)], 'argent')        # le barillet
    F.trait([(15.6, 51.0), (15.6, 55.0)], .7, 'argent:shade')
    F.trait([(17.8, 51.0), (17.8, 55.0)], .7, 'argent:shade')
    F.poly([(15.2, 55.0), (18.6, 55.0), (18.4, 63.6), (15.4, 63.6)], 'argent')        # le long canon
    F.trait([(16.0, 56.0), (16.0, 62.6)], .7, 'argent:hi')
    F.motif(15, 57, ["qqqq"], C)                                                      # la bague d'or ciselée
    F.motif(16, 63, ["AA"], C)
    F.ell(16.6, 49.6, 2.8, 2.6, 'peau')                                               # le poing
    F.motif(15, 49, ["hh", "  k"], C, sur=('peau',))
    return F


def rendu(visage='normale'):
    return rendre(dessin(visage))


def sans_bras():
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant')))


VISAGES = ['dort', 'reveil']

if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    d = [rendu(v) for v in ['normale'] + VISAGES]
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'marco.png', d, k=6))
