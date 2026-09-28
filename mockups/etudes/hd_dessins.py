# -*- coding: utf-8 -*-
# Les dessins à la main des persos HD. Chaque dessin : palette + lignes.
# Lumière en haut à gauche, pas de contour noir (règle du jeu), yeux décalés
# à droite, colonnes de droite laissées vides (miroir du jeu).

PAL_NARUTO = {
    'H': '#ffd23e', 'h': '#e2a71c', 'Y': '#fff2a6', 'n': '#b0740c',   # cheveux
    'K': '#131315', 'k': '#363642',                                   # noir (bandeau, veste, sandales)
    'M': '#d9dfe8', 'm': '#8f99aa', 'A': '#ffffff',                   # plaque frontale
    'S': '#f8c890', 's': '#d99a63', 'w': '#b56a3c', 'x': '#9c4f2c',   # peau, moustaches, bouche
    'E': '#173e8f', 'e': '#4d8be6',                                   # yeux
    'O': '#ff8c1a', 'o': '#d96b08', 'Q': '#ffb45e',                   # veste orange
    'Z': '#8b909c',                                                   # fermeture éclair
    'P': '#e5730f', 'p': '#b3560a',                                   # pantalon
    'W': '#f2f2f5', 'u': '#c3c7d2',                                   # bandage
}

NARUTO_32 = [
    # 0         1         2         3
    # 01234567890123456789012345678901
    "......YH.....YH......Hh.........",  # 0  pointes des mèches
    "......YHh...YHHh....YHh.........",  # 1
    ".....YHHh..YHHHHh..YHHHh........",  # 2
    "....YHHHHhYHHHHHHhYHHHHHh.......",  # 3
    "..nYHHHHHhYHHHHHHhYHHHHHHhn.....",  # 4  les touffes continuent
    ".nhYHHHHHhYHHHHHHhHHHHHHHhhn....",  # 5
    "..nhHHHHHHhHHHHHHHhHHHHHhhn.....",  # 6
    "...nhHHhHHHHHhHHHHHHhHHHhhn.....",  # 7
    "....KKKKAMMMMMMMMMMmKKKK........",  # 8  bandeau, plaque
    "..kKKKKKMMMmmmmmMMMmKKKK........",  # 9  la feuille gravée
    ".kKKKKKKMMmMMMMMmmMmKKKK........",  # 10 le nœud flotte derrière
    "kK..KKKKmmmmmmmmmmmmKKKK........",  # 11
    "....hsssssssssssssssssh.........",  # 12 ombre du bandeau
    "....hSSSSKKKSSSSSSSKKKSh........",  # 13 paupières
    "....SSSSSWAESSSSSSSWAESs........",  # 14 yeux : blanc, reflet, iris
    "....SSSSSWeESSSSSSSWeESs........",  # 15
    "....SSwwwSSSSSSSSSSSSwwSs.......",  # 16 moustaches
    "....sSSSSSSSSSSSSxSSSSSs........",  # 17 coin du sourire
    ".....swwwSSSSSSxxxSSwws.........",  # 18 moustaches, sourire
    ".......sSSSSSSSSSSSSs...........",  # 19 menton
    "........kKKKKKKKKKKK............",  # 20 col
    "........KKKKKKZKKKKK............",  # 21
    "....kkkkKKKKKKZKKKKKKKKK........",  # 22 épaules
    "...kKKKKKKKKKKZKKKKKKKKKk.......",  # 23
    "..kKKkKKKKKKKKZKKKKKKKkKKK......",  # 24 manches, pli des bras
    "..KKKkKKKKKKKKZKKKKKKKkKKK......",  # 25
    "..SSQOOOOOOOKKZKOOOOOOOoSS......",  # 26 mains, veste orange
    "..SsQOOOOOOOKKZKOOOOOOOoSs......",  # 27
    "....QOOOOOOOKKZKOOOOOOOo........",  # 28
    "....ooooooooKKZKoooooooo........",  # 29
    "....kKKKKKKKKKKKKKKKKKKK........",  # 30 ceinture
    "....KKKKKKKKKKKKKKKKKKKK........",  # 31
    "......PPPp........PPPp..........",  # 32 jambes
    "......PPPp........PPPp..........",  # 33
    "......WWWu........PPPp..........",  # 34 bandage
    "......uuuu........PPPp..........",  # 35
    "....PPPPPp........PPPPPp........",  # 36
    "....pPPPPp........pPPPPp........",  # 37
    "....KKKKKK........KKKKKK........",  # 38 sandales
    "....KKKKKk........KKKKKk........",  # 39
]

NARUTO_24 = [
    # 0         1         2
    # 012345678901234567890123
    ".....Y....YH...Hh.......",  # 0  pointes des mèches
    "....YHh..YHHh.YHh.......",  # 1
    "...YHHHhYHHHHhYHHHh.....",  # 2
    "..nYHHHHHHHHHHHHHHHhn...",  # 3
    ".nhYHHHHHHHHHHHHHHHhhn..",  # 4
    "..nhHHhHHHHhHHHHHhhn....",  # 5
    "..kKKKAMMMMMMMmKKK......",  # 6  bandeau, plaque
    ".kKKKKMMmmmMMMmKKK......",  # 7  la feuille
    "kK.KKKmmmmmmmmmKKK......",  # 8  le nœud flotte derrière
    "...hssssssssssssh.......",  # 9  ombre du bandeau
    "...SSSSKKSSSSSKKSs......",  # 10 paupières
    "...SSSSWESSSSSWESs......",  # 11 yeux
    "...SwwSSSSSSSSwwSs......",  # 12 moustaches
    "...sSSSSSSSxxSSSSs......",  # 13 bouche
    ".....ssSSSSSSss.........",  # 14 menton
    "......kKKKKKKKK.........",  # 15 col
    "...kkkKKKKZKKKKKKK......",  # 16 épaules
    "..kKKKKKKKZKKKKKKK......",  # 17
    ".kKKkKKKKKZKKKKkKKK.....",  # 18 manches
    ".SSQOOOOOKZKOOOOOoSS....",  # 19 mains, veste orange
    ".SsQOOOOOKZKOOOOOoSs....",  # 20
    "...ooooooKZKoooooo......",  # 21
    "...kKKKKKKKKKKKKKK......",  # 22 ceinture
    "....PPPp.....PPPp.......",  # 23 jambes
    "....PPPp.....PPPp.......",  # 24
    "....WWWu.....PPPp.......",  # 25 bandage
    "....uuuu.....PPPp.......",  # 26
    "...PPPPp.....PPPPp......",  # 27
    "...KKKKK.....KKKKK......",  # 28 sandales
    "...KKKKk.....KKKKk......",  # 29
]

PAL_JINGLE = {'G': '#f5c542', 'g': '#c9992a', 'W': '#ffe9a0', 'd': '#8a6a15', 'R': '#a8232f', 'r': '#7a1620',
              'V': '#1f5c3a', 'v': '#143f28', 'l': '#3fae70', 'S': '#b9c0cb', 's': '#7e8794'}

JINGLE_24 = [
    # 0         1         2
    # 012345678901234567890123
    ".........WG.............",  # 0  anneau
    "........WgGg............",  # 1  la cloche
    "........WGGg............",  # 2
    ".......WGGGgg...........",  # 3
    ".......WGGGgd...........",  # 4
    "......WGGGGggd..........",  # 5
    "......WGGGGggd..........",  # 6
    ".....WGGGGGgggd.........",  # 7
    ".....WGGGGGgggd.........",  # 8
    "....WGGGGGGggggd........",  # 9
    "...gWGGGGGGgggggd.......",  # 10
    "..gWWGGGGGGGgggggd......",  # 11
    "..dgggGGGGGggggddg......",  # 12 le rebord
    "..RRVVRRVVRRVVRRVV......",  # 13 écharpe rayée
    "....rrvvrrvvrrvv........",  # 14
    "...SSVvVVVVVVvVSS.......",  # 15 épaulières, drapé vert
    "..SSSVvVVVVVVvVSSS......",  # 16
    "..SsSVvVVVVVVvVSsS......",  # 17
    "..SSlvVVVVVVVVvlSS......",  # 18 bandoulière
    ".SSrrlvVVVVVVvlrrSS.....",  # 19
    ".SsrrrlSSssSSlrrrsS.....",  # 20 plastron
    "...rRRRlsSSslRRRr.......",  # 21
    "...rRRRRlssllRRRRr......",  # 22
    "....RRRRRllRRRRR........",  # 23 bure
    "....rRRRRRRRRRRr........",  # 24
    ".....SSs......SSs.......",  # 25 jambières
    ".....SSs......SSs.......",  # 26
    ".....SSs......SSs.......",  # 27
    "....GSSs......SSsG......",  # 28
    "...GGSSS......SSSGG.....",  # 29 grelots d'or
]

DESSINS = {
    'naruto:24x30': {'rows': NARUTO_24, 'pal': PAL_NARUTO},
    'naruto:32x40': {'rows': NARUTO_32, 'pal': PAL_NARUTO},
    'jingle:24x30': {'rows': JINGLE_24, 'pal': PAL_JINGLE},
}
