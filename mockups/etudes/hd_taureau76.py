# -*- coding: utf-8 -*-
# TAUREAU NOIR 76 en 64x80 (16/12/2026) — chapitre 4, « Le Projet Alphonse ».
# Alberto FUSIONNÉ avec la cheffe Rakkor, dans une base scientifique de
# l'Antarctique : un VÉTÉRAN SOLDAT croisé d'un TAUREAU NOIR, avec l'or du
# mont Targon. Absurde, mais classe. De trois quarts, tourné vers la droite.
#   - la tête de taureau noir : le mufle massif, l'ANNEAU d'or dans le nez,
#     les grandes CORNES qui sortent sous le chapeau de cow-boy NOIR (le
#     souvenir d'Alberto), la VISIÈRE rouge en travers des yeux, la barbe
#     grisonnante du vétéran ;
#   - le blouson tactique sombre, la BANDE ROUGE sur la manche, le grand
#     « 76 » blanc sur l'épaule proche, le col en mouton (le froid polaire) ;
#   - L'ÉPAULIÈRE D'OR de Targon et son étoile, sur l'épaule lointaine ;
#   - le gilet à poches, le pantalon treillis, les rangers ;
#   - le gros fusil d'assaut dans la main proche, crosse dorée, canon vers
#     le sol.
# Visages : « normale » (visière, mufle fermé), « cri » (le meuglement).
import math
from hd_alphonse import Figure, rendre, ton, rampe, uni, capsule, membre_conique

SQUELETTE = {
    'cou': (31.5, 28.5), 'taille': (32.0, 47.0), 'bassin': (32.0, 48.5),
    'epaule_p': (18.5, 32.5), 'coude_p': (15.5, 41.5), 'main_p': (15.5, 50.0),
    'epaule_l': (45.5, 32.5), 'coude_l': (48.0, 41.5), 'main_l': (47.0, 49.5),
    'hanche_p': (27.0, 49.5), 'genou_p': (26.0, 61.0), 'cheville_p': (25.5, 71.0),
    'hanche_l': (37.5, 49.5), 'genou_l': (38.5, 61.0), 'cheville_l': (39.0, 71.0),
}

MAT = {
    'blouson': ton(('#6a7488', '#2e3444', '#232836', '#191c28', '#080a10'), seuils=(.18, .62, 9)),
    'gilet':   ton(rampe('#3e4632', eclat=.15), seuils=(.22, .62, 9)),
    'treillis': ton(rampe('#3a3e48', eclat=.15)),
    'ranger':  ton(rampe('#2a2420', eclat=.18)),
    'rouge':   ton(('#ff8a7a', '#e0262a', '#a8141c', '#700a10', '#3a0406'), separe=False),
    'visiere': ton(('#ffd0c8', '#ff3a3a', '#c81a1a', '#800a0a', '#400404'), separe=False),
    'mouton':  ton(('#ffffff', '#ece4d4', '#c8bca4', '#988a70', '#544a38'), seuils=(.3, .66, 9)),
    'or':      ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), seuils=(.28, .6, 9)),
    'orfin':   ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), separe=False),
    'cosmos':  ton(('#c8e0ff', '#5a8cff', '#3a5ed8', '#24389a', '#121c56'), separe=False),
    'poil':    ton(('#7a6a74', '#2e2630', '#221c24', '#18141a', '#08060a'), seuils=(.2, .6, 9)),
    'mufle':   ton(('#c8a8a0', '#8a6a66', '#664c4a', '#463232', '#201414'), seuils=(.26, .6, 9)),
    'corne':   ton(('#ffffff', '#ece2c8', '#c4b490', '#8a7a58', '#4a3e2a'), seuils=(.3, .62, 9)),
    'chapeau': ton(('#5a5a6a', '#22222c', '#18181f', '#101016', '#050508'), seuils=(.24, .6, 9)),
    'gris':    ton(rampe('#b8b8c0', eclat=.15), separe=False),
    'fusil':   ton(('#e0e4ee', '#8a92a4', '#646c80', '#444a5a', '#1a1e28'), seuils=(.3, .6, 9)),
    'blanc':   uni('#ffffff'),
    'bouche':  uni('#3a1018'),
    'langue':  uni('#d86070'),
    'narine':  uni('#140c10'),
}

C = {'g': 'gris', 'W': 'blanc', 'r': 'bouche', 'l': 'langue', 'o': 'narine', 'q': 'orfin', 'Q': 'orfin:shade', 'G': 'orfin:hi',
     'v': 'visiere', 'V': 'visiere:hi', 'w': 'visiere:shade', 'R': 'rouge',
     'b': 'cosmos', 'm': 'mufle:shade', 'M': 'mufle:hi'}


def dessin(visage='normale', sans=()):
    F = Figure(MAT, sans)

    # ---- le bras lointain (haut) : la manche, L'ÉPAULIÈRE D'OR DE TARGON
    F.p('bras_l_haut')
    capsule(F, (45.4, 33.0), (48.0, 41.6), 8.2, 'blouson')
    F.trait([(48.6, 34.0), (50.6, 41.0)], 1.2, 'rouge')                          # la bande rouge
    F.poly([(39.6, 31.0), (44.0, 27.0), (50.0, 27.6), (54.0, 31.4), (53.0, 37.0), (46.0, 35.0), (40.6, 34.6)], 'or')
    F.trait([(41.0, 34.4), (53.0, 36.4)], 1.0, 'cosmos')
    F.motif(46, 29, [" q ", "qGq", " q "], C)
    F.trait([(41.0, 31.0), (47.0, 28.6)], .8, 'orfin:hi')

    # ---- les jambes : treillis, genouillère, rangers
    for c, (hx, gx, cx) in (('l', (37.5, 38.5, 39.0)), ('p', (27.0, 26.0, 25.5))):
        F.p('cuisse_' + c)
        F.poly([(hx - 5.4, 48.0), (hx + 5.0, 48.0), (gx + 4.4, 61.5), (gx - 4.4, 61.5)], 'treillis')
        F.poly([(hx - 1.0, 52.0), (hx + 4.4, 52.0), (hx + 4.0, 57.0), (hx - .6, 57.0)], 'treillis:shade')   # la poche
        F.p('tibia_' + c)
        F.poly([(gx - 4.4, 60.5), (gx + 4.4, 60.5), (cx + 4.0, 67.0), (cx - 4.0, 67.0)], 'treillis')
        F.ell(gx, 61.6, 3.4, 2.4, 'gilet')                                        # la genouillère
        F.p('pied_' + c)
        bx = cx - 4.6
        F.poly([(bx, 66.0), (bx + 8.4, 66.0), (bx + 8.8, 72.6), (bx + 12.4, 74.0), (bx + 13.0, 77.2), (bx, 77.2)], 'ranger')
        F.rect(int(bx), 77, int(bx + 12), 78, 'ranger:out')
        for y in (68, 70, 72):
            F.motif(int(bx + 5), y, ["gg"], C)                                    # les lacets

    # ---- le buste : le blouson, le gilet à poches, le col en mouton
    F.p('torse')
    F.poly([(15.4, 33.0), (19.6, 29.8), (27.0, 28.6), (37.0, 28.6), (44.6, 29.8), (49.0, 33.2), (47.0, 40.0),
            (45.6, 46.0), (45.6, 50.0), (18.6, 50.0), (18.8, 46.0), (17.4, 40.0)], 'blouson')
    F.poly([(21.6, 32.0), (43.0, 32.0), (43.4, 47.4), (21.0, 47.4)], 'gilet')
    for x in (22.6, 28.6, 35.6):                                                  # les poches à rabats
        F.poly([(x, 39.0), (x + 5.4, 39.0), (x + 5.4, 45.0), (x, 45.0)], 'gilet:shade')
        F.trait([(x, 39.4), (x + 5.4, 39.4)], .9, 'gilet:hi')
    F.trait([(32.4, 32.0), (32.4, 47.0)], .8, 'gilet:out')
    F.rect(19, 47, 45, 49, 'ranger')                                              # le ceinturon
    F.motif(30, 47, ["qqq", "QQQ"], C)
    F.poly([(21.6, 28.0), (42.6, 28.0), (44.6, 31.6), (38.0, 33.4), (32.0, 32.0), (26.0, 33.4), (19.6, 31.6)], 'mouton')

    # ---- la tête de TAUREAU NOIR
    F.p('tete')
    # les cornes, derrière le chapeau, qui partent en lyre
    F.poly([(21.6, 14.0), (16.0, 12.6), (11.4, 8.6), (9.6, 3.0), (13.0, 6.6), (17.6, 9.0), (23.0, 10.6)], 'corne')
    F.poly([(40.0, 10.6), (45.0, 9.0), (49.4, 6.4), (52.4, 2.6), (51.6, 8.6), (47.0, 12.6), (41.0, 14.0)], 'corne')
    F.trait([(13.0, 8.6), (19.0, 11.4)], .7, 'corne:shade')
    F.trait([(44.0, 11.6), (49.6, 7.0)], .7, 'corne:shade')
    # la grosse tête au poil noir, le cou de taureau
    F.poly([(24.0, 22.0), (40.0, 22.0), (42.0, 29.6), (22.0, 29.6)], 'poil')
    F.poly([(21.6, 13.0), (40.6, 13.0), (42.0, 17.0), (42.0, 22.0), (40.0, 26.0), (34.0, 28.0), (27.0, 27.6),
            (23.0, 24.6), (21.0, 19.0)], 'poil')
    F.trait([(23.0, 15.0), (22.6, 22.0)], .8, 'poil:hi')
    # le mufle massif, en avant (vers la droite), les naseaux, L'ANNEAU D'OR
    F.poly([(32.0, 20.6), (41.0, 19.6), (45.6, 21.0), (46.6, 25.0), (45.0, 28.6), (38.0, 29.6), (32.6, 28.0)], 'mufle')
    F.trait([(34.0, 21.6), (43.0, 20.6)], .8, 'mufle:hi')
    F.motif(40, 22, ["oo  oo", " o   o"], C)
    F.motif(41, 24, ["q    q", "q    q", " qqqq "], C)                          # LE GROS ANNEAU D'OR
    if visage == 'cri':
        F.motif(34, 27, ["rrrrrrrrrr", "rlllllllr", " rrrrrrr"], C)
    else:
        F.motif(35, 27, ["mmmmmmmmm"], C)
    # la barbe grisonnante du vétéran, sous le mufle
    F.poly([(30.0, 28.0), (42.0, 28.6), (40.0, 31.6), (34.0, 32.6), (30.6, 31.0)], 'gris')
    # LA VISIÈRE rouge en travers des yeux, son reflet
    F.poly([(22.4, 16.6), (40.6, 15.6), (41.0, 19.6), (22.8, 20.6)], 'visiere')
    F.trait([(24.0, 17.4), (31.0, 17.0)], .7, 'visiere:hi')
    F.motif(26, 17, ["VVV"], C)
    F.motif(35, 17, ["VV"], C)
    F.ell(21.6, 18.6, 1.6, 2.0, 'fusil')                                          # l'attache de la visière
    # l'oreille de taureau, sur le côté
    F.poly([(21.6, 17.0), (16.4, 16.6), (15.0, 19.0), (19.6, 20.0), (22.0, 19.6)], 'poil')
    F.motif(17, 18, ["mm"], C)
    # LE CHAPEAU DE COW-BOY NOIR, petit, perché entre les cornes
    F.poly([(23.4, 12.6), (24.0, 7.4), (26.6, 4.6), (31.6, 5.6), (36.0, 4.6), (38.6, 7.4), (39.4, 12.6)], 'chapeau')
    F.trait([(31.6, 5.4), (31.2, 10.4)], .8, 'chapeau:shade')
    F.rect(24, 10, 39, 11, 'or')                                                  # la bande d'or de Targon
    F.motif(34, 10, ["b"], C)
    F.poly([(17.6, 12.6), (24.0, 12.0), (39.0, 12.0), (45.0, 10.6), (44.6, 13.4), (39.0, 14.6), (24.0, 14.6), (19.0, 14.4)], 'chapeau')

    # ---- le bras lointain (avant) : le gant tactique
    F.p('bras_l_avant')
    capsule(F, (48.0, 41.6), (47.4, 47.0), 7.4, 'blouson')
    F.trait([(50.4, 42.0), (50.0, 46.4)], 1.2, 'rouge')
    F.ell(47.0, 49.8, 3.0, 2.8, 'ranger')
    F.motif(45, 49, ["gg"], C)

    # ---- le bras proche : la manche au « 76 », LE FUSIL
    F.p('bras_p_haut')
    capsule(F, (18.6, 33.0), (15.6, 41.6), 8.6, 'blouson')
    F.motif(14, 34, ["WWW WWW", "  W W  ", " W  WWW", " W  W W", " W  WWW"], C)    # le grand 76
    F.trait([(13.0, 40.0), (20.0, 40.6)], 1.2, 'rouge')
    F.p('bras_p_avant')
    capsule(F, (15.6, 41.6), (15.4, 47.4), 7.6, 'blouson')
    # le fusil d'assaut, tenu le long de la jambe, canon vers le sol
    F.poly([(12.6, 44.0), (16.4, 43.6), (17.0, 48.6), (13.0, 49.0)], 'or')         # la crosse dorée
    F.poly([(11.6, 48.6), (18.4, 48.6), (18.0, 58.0), (12.0, 58.0)], 'fusil')     # le corps
    F.poly([(13.4, 57.6), (16.0, 57.6), (15.8, 68.4), (13.6, 68.4)], 'fusil')     # le canon
    F.trait([(12.6, 49.6), (12.6, 57.0)], .7, 'fusil:hi')
    F.poly([(17.6, 51.0), (21.0, 52.0), (20.0, 56.6), (17.6, 56.0)], 'fusil')     # le chargeur
    F.rect(13, 60, 16, 61, 'or')
    F.motif(11, 52, ["b", "b"], C)                                                # le viseur bleu
    F.ell(15.6, 49.8, 3.0, 2.8, 'ranger')                                          # le poing ganté
    return F


def rendu(visage='normale'):
    return rendre(dessin(visage))


def sans_bras():
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant')))


VISAGES = ['cri']

if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'taureau76.png', [rendu(v) for v in ['normale'] + VISAGES], k=6))
