# -*- coding: utf-8 -*-
# NARUTO (Shippuden), chara-design HD à partir de zéro, d'après ses images de
# référence : tignasse en pics, bandeau frontal à plaque et ses deux pans qui
# flottent derrière, moustaches, veste noire et orange à fermeture éclair,
# spirale sur l'épaule, pantalon retroussé, bandage et étui sur la cuisse,
# sandales ouvertes. 3 têtes, en garde, tourné vers la droite.
from hd_design import Dessin

def ton(hi, base, shade, deep, out, **k):
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out}; d.update(k); return d

NOIR = ('#4a4a58', '#2a2a33', '#1c1c22', '#121216', '#060608')
MAT = {
    'cloth':   ton('#4c5160', '#2e323d', '#20232b', '#15171d', '#08090c'),
    'hair':    ton('#fff4a8', '#ffd23e', '#e8a51a', '#b8760f', '#5e3a06', seuils=(.24, .58, .84)),
    'ear':     ton('#ffe3c2', '#f8c890', '#e0a26e', '#b87850', '#6b3a22'),
    'skin':    ton('#ffe3c2', '#f8c890', '#e0a26e', '#b87850', '#6b3a22', seuils=(.16, .66, .9)),
    'fist':    ton('#ffe3c2', '#f8c890', '#e0a26e', '#b87850', '#6b3a22', seuils=(.3, .64, .88)),
    'toes':    ton('#ffe3c2', '#f8c890', '#e0a26e', '#b87850', '#6b3a22'),
    'bang':    ton('#fff4a8', '#ffd23e', '#e8a51a', '#b8760f', '#5e3a06'),
    'plate':   ton('#ffffff', '#d9dfe8', '#a3acbb', '#6d7586', '#2e333d', seuils=(.22, .58, .86)),
    'collar':  ton(*NOIR),
    'jacketK': ton(*NOIR),
    'jacketO': ton('#ffb866', '#ff8c1a', '#d96b08', '#a84e04', '#5a2a02'),
    'band':    ton(*NOIR),
    'belt':    ton(*NOIR),
    'sleeve':  ton(*NOIR),
    'sleeve2': ton(*NOIR),
    'patch':   ton('#c0764a', '#94502e', '#70391f', '#4e2614', '#2a1409'),
    'swirl':   ton('#e04a36', '#e04a36', '#e04a36', '#e04a36', '#e04a36', separe=False),
    'zip':     ton('#b7bcc8', '#9aa0ac', '#9aa0ac', '#9aa0ac', '#9aa0ac', separe=False),
    'pants':   ton('#ffb866', '#ff8c1a', '#d96b08', '#a84e04', '#5a2a02'),
    'pants2':  ton('#ffb866', '#ff8c1a', '#d96b08', '#a84e04', '#5a2a02'),
    'bandage': ton('#ffffff', '#eceef3', '#c4c7d2', '#9699a6', '#4e505a'),
    'navy':    ton('#4a5a8a', '#2c3a66', '#1e2848', '#141b31', '#0a0d18'),
    'sandal':  ton('#6d6a62', '#4a4740', '#36342e', '#25231f', '#121110'),
    'sole':    ton('#6d6a62', '#4a4740', '#36342e', '#25231f', '#121110'),
    'eyeW':    ton('#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', separe=False),
    'iris':    ton('#6aa8f0', '#3a7ad8', '#1f4fa8', '#173e8f', '#0b1a3a', separe=False),
    'lid':     ton('#2a1a14', '#2a1a14', '#2a1a14', '#2a1a14', '#2a1a14', separe=False),
    'whisk':   ton('#9c5a36', '#9c5a36', '#9c5a36', '#9c5a36', '#9c5a36', separe=False),
    'mouth':   ton('#8a3a22', '#8a3a22', '#8a3a22', '#8a3a22', '#8a3a22', separe=False),
    'leaf':    ton('#5d6576', '#5d6576', '#5d6576', '#5d6576', '#5d6576', separe=False),
}

def dessin():
    D = Dessin(MAT)
    # ---- 1. les pans du bandeau, qui flottent derrière (à gauche)
    D.trait([(15.6, 11.8), (11, 10.6), (6.4, 12.2), (2.2, 10.6)], 1.5, 'cloth')
    D.trait([(15.6, 13), (11.4, 14.8), (7.2, 17.4), (3.2, 17)], 1.3, 'cloth')
    # ---- 2. la tignasse (derrière le visage)
    D.poly([(15.4, 14.2), (10.6, 12.8), (13.6, 11), (8.8, 8.4), (13.2, 7.6), (10.4, 3.8), (15.2, 4.6), (14.2, .6),
            (18.8, 3.2), (20.8, .2), (22.8, 2.6), (26.4, .3), (27.6, 3), (32.4, 1), (31.8, 4.8), (36.8, 4),
            (34.6, 7.6), (38.6, 9.4), (35, 10.8), (36.6, 13.8), (32.8, 13.2), (31.6, 14.6)], 'hair')
    for pts in ([(23.4, 9), (21, 2.4)], [(23.4, 9), (26.6, 1.8)], [(23.4, 9), (15.4, 5.4)], [(23.4, 9), (31.8, 3.4)],
                [(23.4, 9.6), (12.4, 8.6)], [(23.4, 9.6), (35, 8.4)]):
        D.trait(pts, .7, 'hair:shade')
    # ---- 3. l'oreille, le visage
    D.ellipse(16.6, 16.2, 1.5, 2, 'ear')
    D.poly([(16.8, 12), (30, 12), (31, 15), (30.4, 18.4), (28.4, 20.4), (25.4, 21.6), (21.8, 21.6),
            (18.8, 20.4), (17.2, 17.8), (16.6, 14.6)], 'skin')
    # ---- 4. le bandeau et sa plaque
    D.poly([(15.4, 10.6), (31.2, 10.2), (31.6, 13.4), (15.6, 13.8)], 'cloth')
    D.poly([(18.6, 10.4), (28.6, 10.2), (28.8, 13.5), (18.8, 13.7)], 'plate')
    # les mèches qui retombent sur les côtés du visage
    D.poly([(16, 12.4), (18.4, 13.2), (18.2, 17.6), (17, 15.6)], 'bang')
    D.poly([(31.8, 12.4), (29.4, 13.2), (30, 17.2), (31.2, 15.4)], 'bang')
    # ---- 5. le col, la veste
    D.poly([(19.4, 20.8), (28, 20.8), (28.8, 24), (18.6, 24)], 'collar')
    D.poly([(14, 23), (33.4, 23), (34.4, 27), (33.4, 33), (32.6, 36.4), (15.2, 36.4), (14.2, 33), (13.2, 27)], 'jacketK')
    D.poly([(14.3, 28.6), (33.3, 28.2), (33.1, 33), (32.6, 36), (15.2, 36), (14.5, 33)], 'jacketO')
    D.poly([(22.4, 23.2), (25.8, 23.2), (25.8, 36.2), (22.4, 36.2)], 'band')
    D.trait([(24.1, 21), (24.1, 36)], .7, 'zip')
    D.poly([(15, 35.6), (32.8, 35.6), (32.8, 37.8), (15.2, 37.8)], 'belt')
    # ---- 6. le pantalon retroussé, jambes écartées
    D.poly([(15.4, 37.2), (23, 37.2), (22.2, 40.6), (19.6, 44.6), (17.6, 51), (12.6, 51), (12.8, 45.6), (14.2, 41)], 'pants')
    D.poly([(24.2, 37.2), (32.6, 37.2), (33.4, 41), (35, 45.6), (35.6, 51), (30.4, 51), (29, 45.6), (25.6, 41)], 'pants2')
    D.trait([(19.2, 38.4), (16.6, 47.2)], .7, 'pants:shade')
    D.trait([(29.4, 38.4), (32.4, 47.2)], .7, 'pants2:shade')
    # bandage et étui sur la cuisse (à gauche à l'écran)
    D.poly([(14.2, 40.2), (22, 40.2), (21.2, 43.2), (13.6, 43.2)], 'bandage')
    D.trait([(13.9, 41.8), (21.5, 41.8)], .8, 'navy')
    D.poly([(12, 40.6), (14.6, 40.6), (14.4, 46.2), (12.2, 46.2)], 'navy')
    # ---- 7. jambes bandées, sandales ouvertes
    D.poly([(12.8, 50.4), (17.4, 50.4), (17.2, 56.2), (13.2, 56.2)], 'sandal')
    D.poly([(30.6, 50.4), (35.4, 50.4), (35.6, 56.2), (31, 56.2)], 'sandal')
    for y in (52.2, 54.2):
        D.trait([(13, y), (17.2, y + .4)], .7, 'sandal:deep')
        D.trait([(30.8, y), (35.4, y + .4)], .7, 'sandal:deep')
    D.poly([(11.6, 56), (17.4, 56), (19.8, 57.2), (20.2, 59.6), (11.4, 59.6)], 'sole')
    D.poly([(29.4, 56), (35.6, 56), (38.2, 57.2), (38.6, 59.6), (29.2, 59.6)], 'sole')
    D.ellipse(18.6, 57.6, 1.7, 1.3, 'toes')
    D.ellipse(36.9, 57.6, 1.7, 1.3, 'toes')
    # ---- 8. les bras en garde
    # bras arrière : coude dehors, poing devant le ventre
    D.trait([(14.6, 24.2), (11.6, 30.6)], 4.4, 'sleeve')
    D.trait([(11.6, 30.6), (16.4, 32.6)], 3.8, 'sleeve2')
    D.ellipse(17.8, 32.4, 2.3, 2.2, 'fist')
    # bras avant : poing levé
    D.trait([(32.8, 24.4), (35.6, 30.4)], 4.4, 'sleeve')
    D.trait([(35.6, 30.4), (37.4, 26.6)], 3.8, 'sleeve2')
    D.ellipse(37.9, 25, 2.3, 2.3, 'fist')
    D.ellipse(33.4, 25.4, 1.9, 1.9, 'patch')
    # ---- 9. le visage et la feuille, à la main, par résolution
    CLES = {'L': 'lid', 'W': 'eyeW', 'i': 'iris:hi', 'I': 'iris', 'd': 'iris:deep', 'p': 'iris:out',
            'w': 'whisk', 'm': 'mouth', 'l': 'leaf', 'h': 'skin:shade'}
    # 48x60 : yeux 3x2, deux moustaches par joue, bouche d'un trait
    for x0 in (20, 26):
        D.motif(48, x0, 15, ["LLL", "WIp"], CLES)
    D.motif(48, 18, 17, ["ww", "  ", "ww"], CLES)
    D.motif(48, 28, 17, ["ww", "  ", "ww"], CLES)
    D.motif(48, 24, 19, ["mm"], CLES)
    D.motif(48, 22, 11, ["lll", "l l"], CLES)
    # 64x80 : yeux 4x3 avec pupille et reflet, trois moustaches, sourire en coin
    for x0 in (27, 34):
        D.motif(64, x0, 20, ["LLLL", "WIpd", "WiII"], CLES)
    D.motif(64, 24, 23, ["www", "   ", "www"], CLES)
    D.motif(64, 38, 23, ["ww", "  ", "ww"], CLES)
    D.motif(64, 31, 26, ["mmmm "], CLES)
    D.motif(64, 35, 25, ["m"], CLES)
    D.motif(64, 29, 14, [" lll ", "l l l", " ll  "], CLES)
    return D
