# -*- coding: utf-8 -*-
# GIGA-FLOWSER — PROPOSITION B « L'ASCENDANT » : Méga-Mewtwo Y d'abord.
# Grand, élancé, la petite tête, la longue CRÊTE qui tombe de la nuque jusque
# dans le dos, les cuisses fortes et les jambes fines, la queue en fouet,
# trois doigts en boule ; il tend la main et tient une SPHÈRE PSY. De Bowser :
# une carapace hérissée sur le dos, deux cornes recourbées, le collier et les
# bracelets cloutés à pointes. De Flowser : la crête rouge qui hérisse la
# crête de Mewtwo, les lunettes rondes fêlées, le slip rose.
# Forme noire : peau noircie, veines psy, l'aura en flammes noires.
from hd_giga_flowser import (BASE, RAMPES, AURA, Toile, pointe, corne, griffes, criniere, lunette, cloute, fumee,
                             sphere_psy, veines)
import math

NOM = 'B · L’Ascendant'
TOILE = (256, 272, 40, 44)


def doigts(T, cal, base, ang, long, larg):
    """Trois doigts de Mewtwo, terminés en boule."""
    for i in (-1, 0, 1):
        a = math.radians(ang + i * 22)
        ex, ey = base[0] + math.cos(a) * long, base[1] + math.sin(a) * long
        T.trait(cal, 'peau', [(base[0], base[1], larg), (ex, ey, larg * .8)], larg, R=2, spec=.3, groupe='doigt%d' % i)
        T.ellipse(cal, 'peau', ex, ey, larg * .62, larg * .62, R=2, spec=.5, groupe='boule%d' % i)


def dessin():
    W, H, ox, oy = TOILE
    T = Toile(W, H, ox, oy, RAMPES, aura=AURA)
    fumee(T, 'Aura', [(60, 70), (74, 52), (92, 40), (132, 64), (142, 80), (60, 120), (120, 150)], 48, graine=7, larg=7)
    # la queue en fouet (rose éteint), le bout renflé comme celle de Mewtwo
    T.trait('Queue', 'ventre', [(92, 136, 22), (62, 164, 17), (34, 190, 12), (14, 184, 11), (6, 162, 12), (12, 142, 15),
                                (24, 134, 8)], 14, lisse=True, R=7, spec=.35, plis=[[(70, 156), (40, 182)]])
    # la crête de Mewtwo Y : elle tombe de la nuque jusqu'au milieu du dos ; la crête rouge la hérisse
    T.trait('Crete', 'peau', [(104, 34, 16), (86, 50, 15), (68, 76, 13), (54, 112, 11), (46, 148, 8), (44, 172, 3)], 12,
            lisse=True, R=7, spec=.45, plis=[[(98, 40), (76, 64), (58, 104), (48, 150)]])
    T.ellipse('Crete', 'ventre', 45, 168, 6, 9, R=3, spec=.4)
    criniere(T, 'Crete', [(106, 28), (100, 33), (94, 40), (88, 47), (82, 55), (76, 63)],
             [18, 24, 26, 24, 20, 14], penche=(-.8, -.6), larg=5.5, graine=9)
    # le bras lointain tendu, la sphère psy
    T.trait('Bras lointain', 'peau', [(128, 74, 22), (148, 90, 17), (160, 96, 13)], 12, lisse=True, R=8, spec=.3, amb=.14)
    cloute(T, 'Bras lointain', [(150, 88), (152, 102)], 7, clous=3)
    pointe(T, 'Bras lointain', 'os', (149, 88), (153, 88), (150, 78), R=1)
    T.ellipse('Bras lointain', 'peau', 161, 96, 6, 6, R=3, amb=.14)
    sphere_psy(T, 'Psy', 178, 94, 13)
    doigts(T, 'Bras lointain', (164, 94), -10, 9, 4)
    # la jambe lointaine : cuisse forte, jambe fine, pied à trois orteils
    T.trait('Jambe lointaine', 'peau', [(120, 126, 32), (136, 158, 22), (132, 190, 12), (136, 208, 10)], 12, lisse=True,
            R=7, spec=.3, amb=.14)
    T.poly('Jambe lointaine', 'peau', [(128, 204), (146, 206), (156, 214), (152, 220), (128, 220)], lisse=True, R=4,
           amb=.14)
    griffes(T, 'Jambe lointaine', 'os', (154, 215), 4, 7, 4.5, n=3, ecart=24)
    # la carapace hérissée sur le dos (Bowser)
    T.ellipse('Carapace', 'os', 86, 98, 22, 32, ang=-14, R=5, spec=.4, groupe='rebord')
    T.ellipse('Carapace', 'carapace', 82, 96, 19, 29, ang=-14, R=9, spec=.55, groupe='carapace',
              plis=[{'pts': [(70, 84), (82, 80), (92, 86)], 'fort': .22}, {'pts': [(68, 104), (80, 100), (92, 104)], 'fort': .22}])
    for a in (-150, -118, 180, 150, 124):
        t = math.radians(a - 14)
        ux, uy = math.cos(t), math.sin(t)
        bx, by = 82 + ux * 19 * .55, 96 + uy * 29 * .55
        qx, qy = -uy, ux
        T.ellipse('Carapace', 'os', bx, by, 4.5, 4, R=2, spec=.4, groupe='bague')
        pointe(T, 'Carapace', 'os', (bx - qx * 3, by - qy * 3), (bx + qx * 3, by + qy * 3), (bx + ux * 18, by + uy * 18),
               groupe='pointe', amb=.16)
    # la jambe proche
    T.trait('Jambe proche', 'peau', [(100, 124, 36), (84, 158, 25), (90, 190, 13), (88, 208, 11)], 12, lisse=True, R=10,
            spec=.3, plis=[[(88, 154), (98, 160)]])
    T.poly('Jambe proche', 'peau', [(80, 204), (98, 204), (112, 212), (110, 220), (78, 220)], lisse=True, R=4)
    griffes(T, 'Jambe proche', 'os', (110, 215), 4, 8, 5, n=3, ecart=24)
    veines(T, [[(94, 136), (86, 152), (86, 170)], [(126, 136), (132, 152)]])
    # le torse élancé, la taille fine, le ventre clair de Mewtwo
    T.poly('Corps', 'peau', [(96, 62), (124, 62), (138, 72), (134, 94), (122, 112), (128, 130), (110, 140), (90, 134),
                             (92, 114), (84, 92), (86, 72)], lisse=True, R=12, spec=.35)
    T.poly('Corps', 'ventre', [(108, 72), (124, 76), (122, 96), (116, 112), (118, 124), (108, 128), (104, 110), (104, 90)],
           lisse=True, R=6, spec=.3, groupe='ventre', plis=[{'pts': [(104, 96), (122, 92)], 'fort': .2}])
    T.poly('Corps', 'slip', [(94, 122), (124, 120), (120, 134), (110, 142), (98, 136)], R=4, spec=.4)
    veines(T, [[(100, 80), (98, 94), (102, 108)], [(126, 80), (124, 92)]])
    # le cou, le tube de Mewtwo, le collier clouté
    T.trait('Corps', 'peau', [(110, 42, 16), (116, 52, 18), (114, 64, 18)], 14, lisse=True, R=6)
    T.trait('Corps', 'peau', [(102, 44, 6), (94, 56, 6), (94, 68, 5)], 6, lisse=True, R=3, spec=.45, groupe='tube',
            plis=[[(98, 50), (100, 54)], [(93, 60), (96, 62)]])
    cloute(T, 'Corps', [(98, 62), (110, 66), (124, 64)], 7, clous=5)
    for (b1, b2, tip) in (((100, 60), (104, 60), (98, 50)), ((112, 62), (116, 62), (116, 52))):
        pointe(T, 'Corps', 'os', b1, b2, tip, R=1)
    # la petite tête de Mewtwo, le museau court, les cornes recourbées
    T.ellipse('Tete', 'peau', 112, 40, 12, 11, R=7, spec=.35)
    T.poly('Tete', 'peau', [(116, 34), (130, 36), (134, 42), (130, 48), (118, 50)], lisse=True, R=5, spec=.35,
           groupe='museau')
    T.ligne([(124, 46), (131, 45)], 'peau', 1)
    corne(T, 'Tete', 'os', [(106, 32, 6), (98, 22, 5), (96, 12, 3.4), (102, 4, 1)], anneaux=4)
    corne(T, 'Tete', 'os', [(116, 30, 5), (122, 20, 4), (130, 14, 1)], anneaux=3)
    lunette(T, 'Tete', 119, 39, 4.4, regard=(1, 0))
    T.ligne([(124, 38), (126, 38)], 'metal', 3)
    lunette(T, 'Tete', 129, 38, 3.2, regard=(1, 0))
    # le bras proche, le long du corps, les doigts ouverts qui crépitent
    T.trait('Bras proche', 'peau', [(94, 74, 24), (80, 102, 17), (88, 126, 13)], 12, lisse=True, R=8, spec=.3)
    cloute(T, 'Bras proche', [(78, 118), (96, 122)], 8, clous=4)
    for (b1, b2, tip) in (((80, 116), (84, 116), (72, 106)), ((90, 118), (94, 120), (96, 106))):
        pointe(T, 'Bras proche', 'os', b1, b2, tip, R=1)
    T.ellipse('Bras proche', 'peau', 89, 131, 7, 7, R=3)
    doigts(T, 'Bras proche', (90, 135), 80, 10, 4.5)
    for (x, y) in ((84, 152), (96, 154), (90, 160), (100, 148)):
        T.px(x, y, 'psy', 2); T.px(x + 1, y - 1, 'psy', 3)
    return T.dessin()
