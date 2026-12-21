# -*- coding: utf-8 -*-
# GIGA-FLOWSER — PROPOSITION A « LE ROI NOIRCI » : Giga Bowser d'abord.
# Voûté, énorme, la carapace noire hérissée de pointes crème, deux cornes
# géantes, la mâchoire de monstre ouverte sur des crocs, les bras qui
# pendent jusqu'aux genoux, griffes en avant. De Mewtwo : le TUBE qui part
# de la nuque et rentre dans le dos, la longue queue rose, l'aura psy.
# De Flowser : la crête rouge en pointes, les lunettes rondes fêlées soudées
# au visage (les yeux orange brûlent derrière), le collier clouté, le slip rose.
# Forme noire : peau noircie, fumée noire au cœur violet qui monte du dos.
from hd_giga_flowser import (BASE, RAMPES, AURA, Toile, pointe, corne, griffes, criniere, lunette, cloute, fumee,
                             ecailles, veines)
import math

NOM = 'A · Le Roi noirci'
TOILE = (264, 272, 48, 44)


def carapace(T):
    cx, cy = 60, 104
    T.ellipse('Carapace', 'os', cx + 5, cy + 4, 52, 66, ang=-12, R=6, spec=.4, groupe='rebord')
    T.ellipse('Carapace', 'carapace', cx, cy, 47, 61, ang=-12, R=14, spec=.55, groupe='carapace',
              plis=[{'pts': [(cx - 30, cy - 30), (cx - 8, cy - 40), (cx + 18, cy - 34)], 'fort': .22},
                    {'pts': [(cx - 40, cy + 2), (cx - 12, cy - 6), (cx + 20, cy - 2)], 'fort': .22},
                    {'pts': [(cx - 34, cy + 34), (cx - 8, cy + 28), (cx + 18, cy + 34)], 'fort': .22},
                    {'pts': [(cx - 8, cy - 40), (cx - 12, cy - 6), (cx - 8, cy + 28)], 'fort': .2}])
    # les pointes : chacune sur sa bague d'os
    for a in (-160, -132, -104, -76, -48, 172, 146, 120):
        t = math.radians(a - 12)
        ux, uy = math.cos(t), math.sin(t)
        bx, by = cx + ux * 46 * .62, cy + uy * 60 * .62
        T.ellipse('Carapace', 'os', bx, by, 7.5, 6.5, ang=a, R=3, spec=.4, groupe='bague')
        qx, qy = -uy, ux
        pointe(T, 'Carapace', 'os', (bx - qx * 5, by - qy * 5), (bx + qx * 5, by + qy * 5),
               (bx + ux * 30, by + uy * 30), groupe='pointe', amb=.16)


def dessin():
    W, H, ox, oy = TOILE
    T = Toile(W, H, ox, oy, RAMPES, aura=AURA)
    # l'aura noire derrière, qui monte du dos et des épaules
    fumee(T, 'Aura', [(18, 76), (30, 56), (46, 42), (64, 38), (84, 44), (100, 30), (146, 82), (158, 98)], 44, graine=3,
          larg=7)
    # la queue (Mewtwo), rose éteint, pointes d'os sur le dessus
    T.trait('Queue', 'ventre', [(46, 170, 22), (24, 180, 18), (10, 196, 13), (16, 210, 9), (34, 214, 6), (48, 210, 2)],
            12, lisse=True, R=7, spec=.35, plis=[[(40, 172), (18, 186), (14, 204)]])
    for (b1, b2, tip) in (((22, 176), (30, 174), (20, 164)), ((10, 188), (16, 184), (2, 180))):
        pointe(T, 'Queue', 'os', b1, b2, tip, R=1.2)
    # le bras lointain, derrière
    T.trait('Bras lointain', 'peau', [(138, 94, 30), (156, 126, 24), (160, 154, 19)], 18, lisse=True, R=11, spec=.3, amb=.14,
            plis=[[(150, 112), (158, 118)]])
    cloute(T, 'Bras lointain', [(150, 148), (170, 151)], 8, clous=4)
    T.ellipse('Bras lointain', 'peau', 163, 166, 14, 12, R=7, amb=.14)
    griffes(T, 'Bras lointain', 'os', (163, 174), 100, 17, 6.5, ecart=20)
    veines(T, [[(150, 104), (156, 118), (158, 134)]], k=1)
    # la jambe lointaine
    T.trait('Jambe lointaine', 'peau', [(128, 148, 32), (140, 178, 25), (138, 204, 20)], 20, lisse=True, R=11, spec=.3,
            amb=.14)
    T.poly('Jambe lointaine', 'peau', [(124, 198), (148, 198), (158, 206), (162, 214), (158, 220), (122, 220)],
           lisse=True, R=7, spec=.3, amb=.14)
    griffes(T, 'Jambe lointaine', 'os', (160, 215), 2, 10, 5.5, n=3, ecart=22)
    carapace(T)
    # la jambe proche, énorme, pliée
    T.trait('Jambe proche', 'peau', [(94, 146, 38), (78, 176, 30), (86, 204, 24)], 24, lisse=True, R=14, spec=.3,
            plis=[[(74, 176), (88, 182)], {'pts': [(96, 160), (88, 172)], 'fort': .15}])
    veines(T, [[(88, 156), (80, 170), (78, 186)], [(96, 164), (92, 176)]])
    T.poly('Jambe proche', 'peau', [(70, 196), (100, 196), (112, 204), (118, 212), (116, 220), (66, 220), (64, 208)],
           lisse=True, R=8, spec=.3,
           plis=[[(90, 206), (92, 219)], [(100, 206), (103, 219)]])
    griffes(T, 'Jambe proche', 'os', (116, 215), 2, 12, 6.5, n=3, ecart=22)
    # le torse voûté, le ventre à plaques
    T.poly('Corps', 'peau', [(104, 74), (126, 76), (144, 86), (150, 104), (142, 132), (136, 152), (116, 166), (92, 162),
                             (82, 142), (82, 110), (90, 86)], lisse=True, R=16, spec=.3)
    T.ellipse('Corps', 'ventre', 118, 126, 22, 34, ang=-10, R=12, spec=.3, groupe='ventre',
              plis=[{'pts': [(100, y + (118 - 100) * -.18), (136, y - 6)], 'fort': .28} for y in (102, 113, 124, 135, 146)])
    # le slip rose de Flowser, déchiré
    T.poly('Corps', 'slip', [(90, 150), (138, 144), (136, 160), (124, 172), (116, 166), (106, 174), (96, 164)], R=5,
           spec=.4, plis=[[(112, 150), (116, 166)]])
    # le cou, le collier clouté
    T.trait('Corps', 'peau', [(108, 70, 26), (116, 84, 30)], 26, R=10)
    cloute(T, 'Corps', [(98, 80), (114, 88), (134, 84)], 9, clous=6)
    # la tête : crâne, museau, mâchoire ouverte
    T.ellipse('Tete', 'peau', 116, 52, 20, 18, R=10, spec=.3)
    T.poly('Tete', 'bouche', [(126, 62), (164, 64), (160, 76), (128, 78)], R=4, groupe='gueule')
    T.poly('Tete', 'peau', [(124, 78), (158, 74), (162, 80), (150, 88), (132, 90), (120, 84)], R=6, spec=.25,
           groupe='machoire', plis=[[(128, 84), (152, 80)]])
    T.poly('Tete', 'peau', [(118, 40), (146, 38), (164, 46), (170, 56), (166, 64), (128, 66), (114, 60)], lisse=True,
           R=9, spec=.35, groupe='museau', plis=[[(150, 46), (162, 52)]])
    for (x, y, h) in ((136, 65, 7), (146, 65, 8), (156, 64, 6), (130, 64, 5)):
        pointe(T, 'Tete', 'os', (x - 2, y), (x + 2, y), (x + .5, y + h), R=1, groupe='croc')
    for (x, y, h) in ((140, 78, 6), (151, 76, 7), (133, 79, 4)):
        pointe(T, 'Tete', 'os', (x - 2, y), (x + 2, y), (x - .5, y - h), R=1, groupe='croc_bas')
    T.ellipse('Tete', 'bouche', 164, 52, 1.6, 1.2, lum=lambda x, y: 0)       # la narine
    # l'arcade, lourde, qui écrase le regard
    T.trait('Tete', 'peau', [(116, 40, 7), (130, 36, 7), (148, 38, 5)], 6, lisse=True, R=3, spec=.4, groupe='arcade')
    lunette(T, 'Tete', 128, 47, 7.0, regard=(1, .1))
    lunette(T, 'Tete', 145, 46, 5.2, regard=(1, .1))
    T.ligne([(135, 46), (139, 45)], 'metal', 3)
    # les cornes géantes, la crête rouge, le tube de Mewtwo
    corne(T, 'Tete', 'os', [(112, 40, 10), (100, 28, 9), (96, 14, 7), (102, 2, 4.5), (112, -8, 1.2)], anneaux=6)
    corne(T, 'Tete', 'os', [(130, 36, 8), (138, 22, 6.8), (148, 12, 4.6), (160, 6, 1.2)], anneaux=5)
    criniere(T, 'Tete', [(116, 34), (110, 38), (105, 44), (100, 51), (97, 58), (94, 66), (92, 74)],
             [20, 26, 30, 28, 24, 18, 14], penche=(-.85, -.55), larg=6, graine=4)
    T.trait('Tete', 'peau', [(98, 56, 8), (84, 50, 8), (72, 58, 7), (68, 72, 7)], 8, lisse=True, R=4, spec=.45,
            groupe='tube', plis=[[(94, 52), (96, 58)], [(84, 48), (84, 54)], [(74, 56), (70, 60)]])
    # le bras proche, devant : épaulière cloutée à pointes, bracelet, griffes
    T.trait('Bras proche', 'peau', [(100, 92, 38), (82, 126, 30), (92, 156, 23)], 22, lisse=True, R=14, spec=.3,
            plis=[[(78, 122), (90, 130)]])
    cloute(T, 'Bras proche', [(84, 88), (98, 80), (114, 86)], 9, clous=5)
    for (b1, b2, tip) in (((88, 84), (94, 82), (82, 70)), ((100, 80), (106, 80), (102, 64)), ((110, 82), (116, 86), (122, 72))):
        pointe(T, 'Bras proche', 'os', b1, b2, tip, R=1.4)
    cloute(T, 'Bras proche', [(78, 150), (106, 155)], 11, clous=5)
    for (b1, b2, tip) in (((82, 146), (88, 146), (76, 138)), ((96, 148), (102, 150), (100, 136))):
        pointe(T, 'Bras proche', 'os', b1, b2, tip, R=1.2)
    veines(T, [[(88, 104), (82, 118), (80, 134), (84, 144)], [(92, 112), (96, 124)], [(124, 96), (132, 104), (136, 118)],
               [(140, 98), (146, 110)]])
    T.ellipse('Bras proche', 'peau', 96, 170, 17, 14, R=8, spec=.3)
    griffes(T, 'Bras proche', 'os', (96, 180), 88, 20, 7.5, ecart=20)
    return T.dessin()
