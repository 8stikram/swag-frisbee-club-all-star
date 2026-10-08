# -*- coding: utf-8 -*-
# YOSHI en 64x80 (08/10/2026), DE TROIS QUARTS (« de profil c'est nul ») —
# tourné vers la droite comme tout le roster, comme sur sa première image :
#   - le NEZ : une énorme sphère verte devant, deux narines sur le dessus ;
#   - les deux grands YEUX blancs (iris bleus) posés sur le crâne, derrière le
#     nez, tous les deux visibles ;
#   - la grosse JOUE blanche, la bouche ouverte et sa langue rouge ;
#   - les ÉPINES rouges, rondes, à l'arrière du crâne ;
#   - un corps en poire, le VENTRE blanc de face ; la SELLE rouge cerclée de
#     blanc qui dépasse dans le dos ; la queue pointue derrière ;
#   - des cuisses courtes, les gros SOULIERS orange à revers roulé et semelle
#     jaune ; les deux bras courts aux poings ronds.
# Le vert tient sur ses quatre tons (lumière, base, ombre, creux) : ce sont
# ceux que les skins remplacent.
# Trois poses du même design :
#   A · content : le poing levé, l'autre bras qui balance ;
#   B · la langue : il la tire, longue, droit devant ;
#   C · l'œuf : un gros œuf à pois dans la main, armé derrière lui.
import math
from hd_formes import Dessin, ton, rotation, ellipse_pts, membre, direction, rendre

VERT = ('#b2ee7c', '#66c83c', '#41982a', '#2a6a19', '#123a0a')
BLANC = ('#ffffff', '#f4f6f0', '#d6e0d0', '#a8b8a0', '#56664e')
ROUGE = ('#ff8070', '#ea5248', '#b8352e', '#7a1e18', '#3a0806')
ORANGE = ('#ffaa66', '#f07c3a', '#c45a26', '#8a3a14', '#3a1806')
MAT = {
    'queue':  ton(*VERT, groupe='queue'),
    'bord':   ton(*BLANC, groupe='selle'),
    'selle':  ton(*ROUGE, seuils=(.28, .6, .86), groupe='selle'),
    'brasB':  ton(*VERT, groupe='brasB'),
    'jambeB': ton(*VERT, groupe='jambeB'),
    'revB':   ton(*ORANGE, seuils=(.3, .6, .86), groupe='revB'),
    'soulB':  ton(*ORANGE, seuils=(.26, .58, .84), groupe='soulB'),
    'corps':  ton(*VERT, seuils=(.26, .6, .86), groupe='corps'),
    'ventre': ton(*BLANC, seuils=(.32, .66, .9), groupe='ventre'),
    'jambeA': ton(*VERT, groupe='jambeA'),
    'revA':   ton(*ORANGE, seuils=(.3, .6, .86), groupe='revA'),
    'soulA':  ton(*ORANGE, seuils=(.26, .58, .84), groupe='soulA'),
    'semelle': ton('#fff3a0', '#f6d84a', '#d0b030', '#8a7420', '#3a3008', separe=False),
    'epine':  ton(*ROUGE, seuils=(.3, .62, .86), groupe='epine'),
    'crane':  ton(*VERT, seuils=(.24, .56, .84), groupe='crane'),
    'joue':   ton(*BLANC, seuils=(.32, .66, .9), groupe='joue'),
    'nez':    ton(*VERT, seuils=(.22, .52, .8), poids=(.5, .5), groupe='nez'),
    'oeil':   ton('#ffffff', '#ffffff', '#e2eaf2', '#b4c0cc', '#3a3a52', groupe='oeil'),
    'oeilL':  ton('#ffffff', '#ffffff', '#e2eaf2', '#b4c0cc', '#3a3a52', groupe='oeilL'),
    'iris':   ton('#7a9af0', '#2c4cb4', '#1e3488', '#14225a', '#080e28', separe=False),
    'pupille': ton('#ffffff', '#0e0a24', '#0e0a24', '#0e0a24', '#04030a', separe=False),
    'bouche': ton('#7a2a24', '#3e0e0c', '#2e0a08', '#200604', '#100202', separe=False),
    'langue': ton('#ff9a9a', '#f0606c', '#c83a48', '#8a1e2a', '#3a0810', groupe='langue'),
    'brasA':  ton(*VERT, groupe='brasA'),
    'oeuf':   ton('#ffffff', '#f6f6f0', '#d8dccc', '#aab09a', '#56604a', seuils=(.3, .62, .86), groupe='oeuf'),
    'pois':   ton(*VERT, separe=False),
}

# A = proche (à gauche de l'image), B = lointain (à droite), comme le roster
EPAULE = {'A': (17.6, 31.6), 'B': (29.6, 31.2)}
HANCHE = {'A': (20.0, 46.6), 'B': (27.4, 46.6)}

POSES = {
    'content': dict(tete=(0, 0, 0),
                    brasA=[(14.4, 35.0), (15.0, 30.2)], brasB=[(32.6, 35.2), (33.4, 39.0)],
                    jambeA=[(19.2, 53.4)], jambeB=[(28.4, 53.4)], langue=False, oeuf=None),
    'langue': dict(tete=(3, .6, .6),
                   brasA=[(15.6, 35.8), (18.6, 38.6)], brasB=[(32.6, 34.6), (34.4, 37.8)],
                   jambeA=[(18.4, 53.4)], jambeB=[(29.2, 53.4)], langue=True, oeuf=None),
    'oeuf': dict(tete=(-3, -.4, 0),
                 brasA=[(13.4, 33.4), (11.6, 28.6)], brasB=[(33.0, 33.6), (35.6, 30.4)],
                 jambeA=[(18.6, 53.4)], jambeB=[(29.0, 53.4)], langue=False, oeuf=(9.2, 24.8)),
}


def dessin(nom='content'):
    P = POSES[nom]
    ang, hx, hy = P['tete']
    Hr = rotation((23.0, 26.0), ang, hx, hy)
    Hl = lambda pts: [Hr(p) for p in pts]
    He = lambda x, y, rx, ry: Hl(ellipse_pts(x, y, rx, ry))
    D = Dessin(MAT)

    def bras(cote, m):
        pts = [EPAULE[cote]] + P['bras' + cote]
        x, y = membre(D, pts, (3.2, 3.0), m)
        a = direction(pts[1], pts[2])
        fx, fy = x + math.cos(a) * .8, y + math.sin(a) * .8
        D.poly(ellipse_pts(fx, fy, 2.4, 2.2), m)                                  # le poing rond
        D.trait([(fx + math.cos(a + 1.2) * .6, fy + math.sin(a + 1.2) * .6),
                 (fx + math.cos(a) * 1.8, fy + math.sin(a) * 1.8)], .35, m + ':deep')   # les doigts repliés
        return fx, fy

    def jambe(cote, mj, mr, ms):
        hx_, hy_ = HANCHE[cote]
        (ax, ay), = P['jambe' + cote]
        D.trait([(hx_, hy_), (ax, ay)], 6.4, mj)                                  # la cuisse, courte
        D.poly(ellipse_pts(ax + 2.0, 56.8, 4.8, 2.9), ms)                         # le gros soulier, vers l'avant
        D.poly(ellipse_pts(ax, 53.6, 3.4, 1.5), mr)                               # son revers roulé
        D.poly([(ax - 2.8, 58.6), (ax + 6.4, 58.6), (ax + 7.0, 59.95), (ax - 3.0, 59.95)], 'semelle')

    # ---- derrière : la queue, la selle qui dépasse dans le dos, le bras lointain
    D.calque('Queue', 'Corps')
    D.poly([(15.6, 42.2), (16.6, 47.6), (7.6, 49.4), (12.2, 46.2)], 'queue')
    D.calque('Selle', 'Corps')
    D.poly(ellipse_pts(15.6, 35.2, 4.2, 6.2), 'bord')                             # le rebord blanc
    D.poly(ellipse_pts(15.0, 35.0, 3.4, 5.4), 'selle')                            # la selle rouge
    D.calque('Bras lointain', 'Bras')
    mainB = bras('B', 'brasB')
    D.calque('Jambe lointaine', 'Jambes')
    jambe('B', 'jambeB', 'revB', 'soulB')
    # ---- le corps en poire, le ventre blanc de face
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(23.4, 38.6, 8.8, 9.8), 'corps')
    D.poly(ellipse_pts(23.6, 44.4, 7.4, 4.4), 'corps')                            # le bas en poire
    D.calque('Ventre', 'Corps')
    D.poly(ellipse_pts(25.8, 39.4, 5.8, 8.4), 'ventre')
    # ---- la jambe proche
    D.calque('Jambe proche', 'Jambes')
    jambe('A', 'jambeA', 'revA', 'soulA')
    # ---- la tête : les épines, le crâne, les deux yeux, LE NEZ, la joue
    D.calque('Épines', 'Tête')
    for ex, ey, r in ((15.6, 12.8, 2.0), (14.6, 17.0, 2.1), (15.4, 21.2, 1.9)):
        D.poly(He(ex, ey, r, r * .9), 'epine')
    D.calque('Crâne', 'Tête')
    D.poly(He(22.4, 15.0, 7.0, 8.6), 'crane')
    D.poly(He(22.6, 25.2, 5.4, 4.2), 'crane')                                     # le cou, court
    D.calque('Œil lointain', 'Tête')
    D.poly(He(26.8, 8.8, 2.4, 3.8), 'oeilL')
    D.poly(He(27.6, 9.8, 1.3, 2.1), 'iris')
    D.poly(He(27.8, 10.2, .7, 1.1), 'pupille')
    D.ellipse(*Hr((27.4, 9.0)), .4, .5, 'pupille:hi')
    D.calque('Nez', 'Tête')
    D.poly(He(32.4, 16.6, 8.4, 7.8), 'nez')
    D.ellipse(*Hr((34.6, 10.0)), .5, .45, 'nez:out')                             # les narines, dessus
    D.ellipse(*Hr((36.8, 10.8)), .5, .45, 'nez:out')
    D.calque('Œil', 'Tête')
    D.poly(He(21.6, 9.6, 2.7, 4.2), 'oeil')
    D.poly(He(22.6, 10.6, 1.5, 2.4), 'iris')
    D.poly(He(22.9, 11.0, .8, 1.3), 'pupille')
    D.ellipse(*Hr((22.3, 9.6)), .45, .55, 'pupille:hi')
    D.calque('Joue', 'Tête')
    D.poly(He(21.6, 21.4, 5.8, 4.6), 'joue')
    D.poly(Hl([(22.4, 22.8), (27.0, 23.0), (33.4, 23.6), (35.4, 24.4), (31.0, 27.0), (24.6, 26.8), (20.6, 25.2)]), 'joue')
    D.calque('Bouche', 'Tête')
    D.poly(Hl([(25.0, 21.8), (32.8, 22.6), (31.4, 24.8), (26.0, 24.6)]), 'bouche')   # la bouche ouverte
    D.poly(He(28.4, 23.8, 2.2, .9), 'langue')
    if P['langue']:
        D.trait(Hl([(30.6, 23.6), (37.0, 23.6), (43.4, 24.0)]), 2.0, 'langue')
        D.poly(He(43.4, 24.0, 2.0, 1.8), 'langue')
    # ---- le bras proche (et l'œuf)
    D.calque('Bras proche', 'Bras')
    mainA = bras('A', 'brasA')
    if P['oeuf']:
        D.calque('Œuf', 'Bras')
        ox, oy = P['oeuf']
        D.poly(ellipse_pts(ox, oy, 4.2, 4.8), 'oeuf')
        for qx, qy, r in ((ox - 1.6, oy - 2.0, 1.2), (ox + 1.8, oy - .2, 1.1), (ox - .6, oy + 2.4, 1.1), (ox - 2.8, oy + .8, .7)):
            D.poly(ellipse_pts(qx, qy, r, r * .9), 'pois')
        D.calque('Bras proche', 'Bras')
        D.poly(ellipse_pts(mainA[0], mainA[1], 2.4, 2.2), 'brasA')                # la main par-dessus l'œuf
    return D


PARTIES = ['Jambes', 'Corps', 'Bras', 'Tête']


def rendu(nom='content'):
    return rendre(dessin(nom), PARTIES)


def tous():
    return {'yoshi:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
