# -*- coding: utf-8 -*-
# GIGA-FLOWSER — PROPOSITION C « LA BÊTE D'OMBRE » : la forme noire à QUATRE
# PATTES. Une bête-tortue dragon, basse et immense : la carapace énorme
# hérissée, d'où monte un brasier psy noir ; la tête au ras du sol, mâchoire
# ouverte, cornes couchées en arrière ; quatre pattes en piliers griffus.
# De Mewtwo : le tube de nuque, la queue levée qui finit en flamme psy, les
# veines violettes. De Flowser : la crête rouge qui court de la tête au dos,
# les lunettes rondes fêlées (les yeux orange), le collier clouté, le ventre rose.
from hd_giga_flowser import (BASE, RAMPES, AURA, Toile, pointe, corne, griffes, criniere, lunette, cloute, fumee,
                             sphere_psy, veines)
import math

NOM = 'C · La Bête d’ombre'
TOILE = (272, 272, 40, 52)


def patte(T, cal, pts, pied, amb=.2):
    T.trait(cal, 'peau', pts, pts[0][2], lisse=True, R=pts[0][2] * .4, spec=.3, amb=amb,
            plis=[[(pts[1][0] - 8, pts[1][1] - 2), (pts[1][0] + 8, pts[1][1] + 2)]])
    x, y = pied
    T.poly(cal, 'peau', [(x - 13, y - 10), (x + 10, y - 10), (x + 18, y - 2), (x + 18, 220), (x - 14, 220)], lisse=True,
           R=6, spec=.3, amb=amb)
    griffes(T, cal, 'os', (x + 17, y + 2), 8, 9, 5, n=3, ecart=26)


def dessin():
    W, H, ox, oy = TOILE
    T = Toile(W, H, ox, oy, RAMPES, aura=AURA)
    # le brasier psy noir qui monte de la carapace
    fumee(T, 'Aura', [(20, 98), (34, 76), (52, 62), (72, 56), (92, 58), (112, 66), (128, 80)], 70, graine=11, larg=10,
          monte=(-.25, -1))
    # la queue levée (Mewtwo), le bout en flamme psy
    T.trait('Queue', 'ventre', [(30, 140, 22), (12, 120, 16), (6, 96, 12), (14, 76, 9), (26, 68, 6)], 12, lisse=True,
            R=6, spec=.35, plis=[[(20, 132), (8, 108)]])
    sphere_psy(T, 'Queue', 28, 64, 8)
    # les pattes lointaines
    patte(T, 'Pattes loin', [(44, 150, 26), (36, 186, 20), (42, 206, 16)], (42, 212), amb=.13)
    patte(T, 'Pattes loin', [(136, 148, 26), (148, 184, 20), (150, 206, 16)], (150, 212), amb=.13)
    # le ventre rose sous la carapace
    T.poly('Corps', 'ventre', [(40, 140), (140, 138), (146, 152), (128, 166), (64, 168), (36, 156)], lisse=True, R=8,
           spec=.3, plis=[{'pts': [(60, 146), (62, 164)], 'fort': .25}, {'pts': [(82, 146), (84, 166)], 'fort': .25},
                          {'pts': [(104, 146), (106, 166)], 'fort': .25}, {'pts': [(124, 146), (124, 162)], 'fort': .25}])
    # la carapace énorme
    cx, cy = 76, 110
    T.ellipse('Carapace', 'os', cx + 4, cy + 6, 70, 48, ang=-6, R=6, spec=.4, groupe='rebord')
    T.ellipse('Carapace', 'carapace', cx, cy, 66, 44, ang=-6, R=16, spec=.55, groupe='carapace',
              plis=[{'pts': [(cx - 50, cy - 6), (cx - 20, cy - 16), (cx + 10, cy - 18), (cx + 44, cy - 10)], 'fort': .22},
                    {'pts': [(cx - 46, cy + 20), (cx - 10, cy + 12), (cx + 30, cy + 14), (cx + 56, cy + 22)], 'fort': .22},
                    {'pts': [(cx - 20, cy - 16), (cx - 10, cy + 12)], 'fort': .2},
                    {'pts': [(cx + 10, cy - 18), (cx + 30, cy + 14)], 'fort': .2}])
    for a in (-172, -150, -128, -106, -84, -62, -40, -18):
        t = math.radians(a - 6)
        ux, uy = math.cos(t), math.sin(t)
        bx, by = cx + ux * 66 * .66, cy + uy * 44 * .66
        qx, qy = -uy, ux
        T.ellipse('Carapace', 'os', bx, by, 7, 6, ang=a, R=3, spec=.4, groupe='bague')
        L = 28 if -140 < a < -40 else 22
        pointe(T, 'Carapace', 'os', (bx - qx * 4.5, by - qy * 4.5), (bx + qx * 4.5, by + qy * 4.5),
               (bx + ux * L, by + uy * L), groupe='pointe', amb=.16)
    veines(T, [[(40, 112), (56, 104), (62, 92)], [(96, 96), (104, 112), (100, 126)], [(70, 128), (86, 134)]])
    # les pattes proches, en piliers
    patte(T, 'Pattes', [(66, 150, 32), (58, 186, 24), (64, 206, 19)], (64, 212))
    patte(T, 'Pattes', [(124, 148, 32), (132, 184, 24), (134, 206, 19)], (134, 212))
    veines(T, [[(62, 162), (56, 178)], [(128, 160), (132, 176)]])
    # le cou, le collier clouté, le tube de Mewtwo
    T.trait('Corps', 'peau', [(128, 118, 34), (146, 126, 28)], 30, R=12, spec=.3)
    cloute(T, 'Corps', [(144, 104), (138, 118), (142, 136)], 11, clous=5)
    # la tête basse : crâne, museau, mâchoire ouverte
    T.ellipse('Tete', 'peau', 154, 120, 16, 15, R=9, spec=.3)
    T.poly('Tete', 'bouche', [(160, 128), (194, 128), (190, 140), (162, 142)], R=4, groupe='gueule')
    T.poly('Tete', 'peau', [(156, 140), (188, 138), (192, 144), (180, 152), (164, 152), (154, 146)], R=6, spec=.25,
           groupe='machoire')
    T.poly('Tete', 'peau', [(150, 106), (176, 108), (192, 116), (198, 124), (194, 130), (160, 132), (148, 124)],
           lisse=True, R=8, spec=.35, groupe='museau')
    for (x, y, h) in ((166, 130, 6), (175, 130, 7), (184, 130, 6), (191, 129, 4)):
        pointe(T, 'Tete', 'os', (x - 1.6, y), (x + 1.6, y), (x + .5, y + h), R=1, groupe='croc')
    for (x, y, h) in ((170, 141, 5), (180, 140, 6)):
        pointe(T, 'Tete', 'os', (x - 1.6, y), (x + 1.6, y), (x - .5, y - h), R=1, groupe='croc_bas')
    T.ellipse('Tete', 'bouche', 194, 118, 1.4, 1.0, lum=lambda x, y: 0)
    T.trait('Tete', 'peau', [(150, 108, 6), (164, 104, 6), (180, 108, 4)], 5, lisse=True, R=3, spec=.4, groupe='arcade')
    lunette(T, 'Tete', 164, 114, 6.0, regard=(1, .2))
    T.ligne([(170, 113), (173, 113)], 'metal', 3)
    lunette(T, 'Tete', 178, 114, 4.4, regard=(1, .2))
    # les cornes couchées en arrière, la crête rouge du crâne au dos
    corne(T, 'Tete', 'os', [(150, 104, 10), (134, 92, 8), (118, 88, 5.5), (104, 92, 1.2)], anneaux=5)
    corne(T, 'Tete', 'os', [(162, 102, 7), (156, 86, 5.5), (148, 74, 3.4), (140, 70, 1)], anneaux=4)
    T.trait('Tete', 'peau', [(144, 114, 7), (132, 104, 7), (122, 100, 6)], 7, lisse=True, R=3, spec=.45, groupe='tube',
            plis=[[(140, 108), (142, 114)], [(132, 102), (130, 108)]])
    criniere(T, 'Tete', [(156, 104), (150, 102), (144, 100), (138, 98), (132, 94), (126, 88)],
             [20, 26, 28, 26, 22, 18], penche=(-.45, -1), larg=6, graine=13)
    return T.dessin()
