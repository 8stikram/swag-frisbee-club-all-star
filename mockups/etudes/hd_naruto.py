# -*- coding: utf-8 -*-
# NARUTO (Shippuden), chara-design HD refait de A à Z (v2), d'après ses images
# de référence. Ce que l'utilisateur a demandé en revoyant la v1 :
#   - moins de traits sur la veste : toutes ses pièces (col, noir, orange,
#     bande, ourlet) forment UNE famille, jamais séparée par un trait ;
#   - une coupe « accurate » : la tignasse ne déborde plus que d'environ une
#     demi-tête du visage (la v1 faisait deux fois sa largeur), des pics
#     surtout vers le haut, des mèches qui retombent sur le bandeau et des
#     favoris devant les oreilles, comme sur les images officielles.
# Veste en noir charbon, pas en noir pur : sinon le trait d'encre s'y noie.
# 3 têtes, en garde, tourné vers la droite. Rendu en 64x80 et 80x100, chacun
# dans trois styles de contour (anime, silhouette, comme Jingle).
from hd_design import Dessin

def ton(hi, base, shade, deep, out, **k):
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out}; d.update(k); return d

CHARBON = ('#5d5d6c', '#3b3b48', '#2c2c36', '#20202a', '#0c0c10')
PEAU = ('#ffe4c4', '#f9c992', '#e3a672', '#bd7c52', '#6b3a22')
CHEVEUX = ('#fff6b0', '#ffd83a', '#eaa615', '#b8740c', '#5e3a06')
ORANGE = ('#ffb866', '#ff8c1a', '#d96b08', '#a84e04', '#5a2a02')
uni = lambda c, **k: ton(c, c, c, c, c, separe=False, **k)

MAT = {
    'cloth':   ton('#4c5264', '#2f3442', '#222632', '#171a23', '#07080c', groupe='bandeau'),
    'hair':    ton(*CHEVEUX, seuils=(.26, .6, .86), groupe='cheveux'),
    'lock':    ton(*CHEVEUX, seuils=(.3, .66, .9), groupe='cheveux'),
    'bang':    ton(*CHEVEUX, seuils=(.34, .7, .9), groupe='meches'),
    'ear':     ton(*PEAU),
    'skin':    ton(*PEAU, seuils=(.14, .68, .92)),
    'plate':   ton('#ffffff', '#dfe4ec', '#a9b1bf', '#737b8b', '#2e333d', seuils=(.24, .6, .88)),
    'collar':  ton(*CHARBON, groupe='veste'),
    'jacketK': ton(*CHARBON, groupe='veste'),
    'jacketO': ton(*ORANGE, groupe='veste'),
    'band':    ton(*CHARBON, groupe='veste'),
    'belt':    ton(*CHARBON, groupe='veste'),
    'sleeve':  ton(*CHARBON, groupe='brasHaut'),
    'sleeve2': ton(*CHARBON, seuils=(.26, .6, .86), groupe='brasBas'),
    'fist':    ton(*PEAU, seuils=(.3, .64, .88)),
    'patch':   ton('#c0764a', '#94502e', '#70391f', '#4e2614', '#2a1409'),
    'pants':   ton(*ORANGE, groupe='pantalon'),
    'pants2':  ton(*ORANGE, groupe='pantalon'),
    'bandage': ton('#ffffff', '#eceef3', '#c4c7d2', '#9699a6', '#4e505a'),
    'navy':    ton('#4a5a8a', '#2c3a66', '#1e2848', '#141b31', '#0a0d18'),
    'wrap':    ton('#6d6a62', '#4a4740', '#36342e', '#25231f', '#121110', groupe='sandale'),
    'sandal':  ton('#6d6a62', '#4a4740', '#36342e', '#25231f', '#121110', seuils=(.24, .6, .86), groupe='sandale'),
    'sole':    ton('#4a4842', '#34322d', '#26241f', '#1b1a17', '#0c0b0a', groupe='sandale'),
    'toes':    ton(*PEAU),
    'zip':     uni('#aeb4c0'),
    'swirl':   uni('#e04a36'),
    'eyeW':    uni('#ffffff'),
    'iris':    ton('#7ab4f4', '#3f82dc', '#2358b4', '#173e8f', '#0b1a3a', separe=False),
    'lid':     uni('#22150f'),
    'whisk':   uni('#a0603a'),
    'mouth':   uni('#8a3a22'),
    'leaf':    uni('#5d6576'),
    'encre':   uni('#1b1318'),
}

def dessin():
    D = Dessin(MAT)
    # ---- 1. les pans du bandeau, qui flottent derrière (à gauche)
    D.calque('Pans du bandeau', 'Tête')
    D.trait([(15.8, 11.8), (11.8, 11), (8, 12.2), (4.6, 11.2)], 1.7, 'cloth')
    D.trait([(15.8, 13), (12.2, 14.6), (8.8, 16.8), (5.6, 16.6)], 1.5, 'cloth')
    # ---- 2. la tignasse, derrière le visage : environ 1,5 fois sa largeur
    D.calque('Cheveux', 'Tête')
    D.poly([(16.4, 15.6), (12.6, 13.8), (15, 12.2), (12.2, 9.6), (15, 8.8), (13.6, 4.8), (17.4, 5.8), (17.4, 1.6),
            (20.6, 4.2), (23, .8), (24.8, 3.8), (28, 1.4), (28.4, 5), (32.2, 4), (30.8, 7.4), (33.6, 8.4),
            (31.2, 10.4), (32.4, 12.6), (30.4, 12.4), (30.2, 14.6)], 'hair')
    for pts in ([(23.2, 9.4), (21.2, 3.6)], [(23.2, 9.4), (26.8, 3.2)], [(22.4, 9.6), (16.4, 6.4)],
                [(24.4, 9.6), (30.4, 6.2)], [(21.6, 10.2), (14.6, 10.4)]):
        D.trait(pts, .7, 'hair:shade')
    D.trait([(19.8, 5.2), (18.8, 2.8)], .7, 'hair:hi', res=(80,))
    D.trait([(22.6, 4.4), (23, 2)], .7, 'hair:hi', res=(80,))
    # ---- 3. le col, l'oreille et le visage
    # Le col passe AVANT le visage : le menton vient se poser dessus.
    D.calque('Col', 'Haut')
    D.poly([(19.6, 20.6), (27.8, 20.6), (28.4, 23.8), (19, 23.8)], 'collar')
    D.calque('Oreille', 'Tête')
    D.ellipse(16.9, 16.3, 1.4, 1.9, 'ear')
    # Un visage d'anime, pas un carré : joue arrondie derrière, pommette
    # devant, et la mâchoire qui s'effile jusqu'au menton, un peu à droite
    # puisqu'il regarde à droite.
    D.calque('Visage', 'Tête')
    D.poly([(17, 12.2), (30.4, 12.2), (30.9, 13.6), (31, 15), (30.8, 16.4), (30.2, 17.8), (29.2, 19),
            (28, 20.1), (26.8, 21.1), (25.6, 21.9), (24.6, 22.2), (23.6, 22), (22.2, 21.4), (20.8, 20.6),
            (19.4, 19.6), (18.3, 18.5), (17.5, 17.2), (17, 15.6), (16.8, 14)], 'skin')
    # ---- 4. le bandeau et sa plaque
    D.calque('Bandeau', 'Tête')
    D.poly([(15.6, 10.2), (31.6, 10.2), (31.6, 13.5), (15.6, 13.5)], 'cloth')
    D.calque('Plaque', 'Tête')
    D.poly([(18.9, 10.2), (29, 10.2), (29, 13.35), (18.9, 13.35)], 'plate')
    # des mèches qui retombent sur le haut du bandeau, et les favoris
    D.calque('Mèches', 'Tête')
    D.poly([(19.2, 9.4), (22.2, 9.6), (20.4, 11.6)], 'bang')
    D.poly([(24.4, 9.4), (27.4, 9.6), (26.2, 11.4)], 'bang')
    D.calque('Favoris', 'Tête')
    D.poly([(15.9, 12.9), (18.4, 13.5), (18, 18.4), (16.8, 16.2)], 'lock')
    D.poly([(31.6, 12.8), (29.8, 13.4), (30.2, 17.2), (31.2, 15.4)], 'lock')
    # ---- 5. la veste (une seule famille avec le col : pas de trait dedans)
    # le torse s'affine des épaules à la taille : le ventre ne déborde plus
    D.calque('Veste noire', 'Haut')
    D.poly([(14.2, 23), (33.2, 23), (34, 26.6), (32.4, 31), (31.2, 35.2), (17, 35.2), (15.8, 31), (13.4, 26.6)], 'jacketK')
    D.calque('Veste orange', 'Haut')
    D.poly([(15.2, 28.8), (33, 28.4), (32.2, 31.4), (31.1, 34.8), (17.1, 34.8), (16, 31.4)], 'jacketO')
    D.calque('Bande', 'Haut')
    D.poly([(24.4, 23.2), (26.6, 23.2), (26.6, 35), (24.4, 35)], 'band')
    D.calque('Fermeture', 'Haut')
    D.trait([(24.2, 22.8), (24.2, 35)], .7, 'zip')   # sous le menton, qui repose sur le col
    D.calque('Ourlet', 'Haut')
    D.poly([(16.8, 34.4), (31.4, 34.4), (31.6, 36.4), (16.6, 36.4)], 'belt')
    # plis de la veste, seulement là où il y a la place
    D.calque('Plis de la veste', 'Haut')
    D.trait([(18.4, 30.6), (21.4, 33)], .7, 'jacketO:shade', res=(80,))
    D.trait([(29.4, 30.2), (30.8, 32.8)], .7, 'jacketO:shade', res=(80,))
    # ---- 6. le pantalon retroussé, jambes écartées
    D.calque('Jambe gauche', 'Jambes')
    D.poly([(16.4, 36), (23.2, 36), (22.4, 40.4), (19.8, 44.6), (17.6, 51), (12.6, 51), (12.8, 45.6), (14.6, 40.6)], 'pants')
    D.calque('Jambe droite', 'Jambes')
    D.poly([(24, 36), (31.6, 36), (33, 40.6), (35, 45.6), (35.6, 51), (30.4, 51), (29, 45.6), (25.4, 40.4)], 'pants2')
    D.calque('Jambe gauche', 'Jambes')
    D.trait([(19.8, 37.8), (16.8, 47)], .7, 'pants:shade')
    D.calque('Jambe droite', 'Jambes')
    D.trait([(28.8, 37.8), (32.2, 47)], .7, 'pants2:shade')
    D.calque('Jambe gauche', 'Jambes')
    D.trait([(12.8, 49.6), (17.6, 49.6)], .7, 'pants:deep', res=(80,))
    D.calque('Jambe droite', 'Jambes')
    D.trait([(30.4, 49.6), (35.4, 49.6)], .7, 'pants2:deep', res=(80,))
    # bandage et étui sur la cuisse (à gauche à l'écran)
    D.calque('Bandage', 'Jambes')
    D.poly([(14.2, 40.2), (22, 40.2), (21.2, 43.2), (13.6, 43.2)], 'bandage')
    D.trait([(13.9, 41.8), (21.5, 41.8)], .8, 'navy')
    D.calque('Étui', 'Jambes')
    D.poly([(12, 40.6), (14.6, 40.6), (14.4, 46.2), (12.2, 46.2)], 'navy')
    # ---- 7. jambières et sandales ouvertes
    # Jambes écartées : chaque pied pointe VERS L'EXTÉRIEUR (le gauche à
    # gauche, le droit à droite) et bascule un peu, talon levé, le poids sur
    # l'avant du pied comme en garde. Un pied à plat et tourné du même côté
    # que l'autre faisait « chaussure posée », pas « appui ».
    import math
    def pied(ax, ay, sens, angle=8):
        t = math.radians(angle) * sens
        c, si = math.cos(t), math.sin(t)
        def P(pts):
            return [(ax + (sens * x) * c - y * si, ay + (sens * x) * si + y * c) for x, y in pts]
        # Sandale ninja ouverte, comme sur ses images : le dessus du pied et
        # les orteils sont nus ; seuls le talon, une bride et la semelle fine
        # sont sombres. Repère : la cheville en (0, 0), orteils vers +x.
        D.poly(P([(-3.2, 2.3), (6.6, 2.3), (6.6, 3.1), (-3.2, 3.1)]), 'sole')
        D.poly(P([(-1.6, -.1), (1.6, -.3), (3.8, .3), (5.6, .9), (6.5, 1.6), (6.5, 2.4), (-2.4, 2.4), (-2.6, 1.2)]), 'toes')
        D.poly(P([(-2.8, -.3), (-.4, -.3), (.2, 2.4), (-3, 2.4), (-3.2, 1)]), 'sandal')
        D.trait(P([(1.4, 0), (2.6, 2.3)]), 1.1, 'sandal')
        for x in (4.4, 5.4):
            D.trait(P([(x, 1.3), (x, 2.2)]), .45, 'toes:shade', res=(80,))
        D.trait(P([(5, 1.5), (5, 2.2)]), .5, 'toes:shade', res=(64,))
    for ax, sens, cote in ((15, -1, 'gauche'), (32.8, 1, 'droit')):
        dx = ax - 15
        D.calque('Jambière ' + ('gauche' if cote == 'gauche' else 'droite'), 'Pieds')
        D.poly([(12.8 + dx, 50.4), (17.4 + dx, 50.4), (17 + dx, 54.4), (16.6 + dx, 56), (13.4 + dx, 56), (13.2 + dx, 54.4)], 'wrap')
        for y in (51.8, 53.4):
            D.trait([(13 + dx, y), (17.1 + dx, y + .4)], .7, 'wrap:deep')
        D.calque('Pied ' + cote, 'Pieds')
        pied(ax, 55.8, sens)
    # ---- 8. les bras en garde
    # bras arrière : coude dehors, poing devant le ventre
    D.calque('Manche', 'Bras arrière')
    D.trait([(14.6, 24.2), (11.6, 30.6)], 4.4, 'sleeve')
    D.calque('Avant-bras', 'Bras arrière')
    D.trait([(11.6, 30.6), (16.4, 32.6)], 3.8, 'sleeve2')
    D.calque('Poing', 'Bras arrière')
    D.ellipse(17.8, 32.4, 2.3, 2.2, 'fist')
    # bras avant : poing levé, la spirale sur l'épaule
    D.calque('Manche', 'Bras avant')
    D.trait([(32.8, 24.4), (35.6, 30.4)], 4.4, 'sleeve')
    D.calque('Avant-bras', 'Bras avant')
    D.trait([(35.6, 30.4), (37.4, 26.6)], 3.8, 'sleeve2')
    D.calque('Poing', 'Bras avant')
    D.ellipse(37.9, 25, 2.3, 2.3, 'fist')
    D.calque('Écusson', 'Bras avant')
    D.ellipse(33.2, 25.4, 2.25, 2.25, 'patch')
    # les jointures des poings
    D.calque('Poing', 'Bras arrière')
    D.trait([(19, 31.2), (19, 33.6)], .75, 'fist:shade')
    D.calque('Poing', 'Bras avant')
    D.trait([(38.9, 23.8), (38.9, 26.2)], .75, 'fist:shade')
    # ---- 9. le visage et la feuille, à la main, par résolution
    CLES = {'L': 'lid', 'W': 'eyeW', 'i': 'iris:hi', 'I': 'iris', 'd': 'iris:deep', 'p': 'iris:out',
            'w': 'whisk', 'm': 'mouth', 'l': 'leaf', 's': 'skin:shade', 'k': 'fist:shade', 'r': 'swirl'}
    # 64x80 : yeux 4x3, deux moustaches par joue, sourire en coin
    D.calque('Yeux', 'Tête')
    for x0 in (28, 35):
        D.motif(64, x0, 20, ["LLLL", "WIpd", "WiII"], CLES)
    D.calque('Moustaches', 'Tête')
    PEAU_SEULE = ('skin',)
    D.motif(64, 25, 23, ["www", "   ", "www"], CLES, PEAU_SEULE)
    D.motif(64, 37, 23, [" ww", "   ", "ww "], CLES, PEAU_SEULE)
    D.calque('Bouche', 'Tête')
    D.motif(64, 32, 25, ["   m", "mmm "], CLES, PEAU_SEULE)
    D.calque('Feuille', 'Tête')
    D.motif(64, 29, 14, [" lll ", "l l l", " ll  "], CLES)
    D.calque('Spirale', 'Bras avant')
    D.motif(64, 42, 32, [" rrr ", "r   r", "r r r", "r  r ", " rr  "], CLES)
    # 80x100 : yeux 5x4 avec pupille et reflet, trois moustaches par joue
    D.calque('Yeux', 'Tête')
    for x0 in (36, 44):
        D.motif(80, x0, 25, ["LLLLL", "WIpWI", "WIppd", " iII "], CLES)
    D.calque('Moustaches', 'Tête')
    D.motif(80, 32, 28, [" www", "    ", "wwww", "    ", " www"], CLES, PEAU_SEULE)
    D.motif(80, 46, 28, ["  ww", "    ", " www", "    ", "ww  "], CLES, PEAU_SEULE)
    D.calque('Bouche', 'Tête')
    D.motif(80, 40, 32, ["    m", "mmmm "], CLES, PEAU_SEULE)
    D.calque('Feuille', 'Tête')
    D.motif(80, 37, 18, [" llll ", "l  l l", "l ll  ", " l    "], CLES)
    D.calque('Spirale', 'Bras avant')
    D.motif(80, 53, 39, [" rrrr ", "r    r", "r rr r", "r r  r", "r  rr ", " rr   "], CLES)
    return D
