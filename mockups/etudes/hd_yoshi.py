# -*- coding: utf-8 -*-
# YOSHI en 64x80 (07/10/2026), redessiné « à fond » d'après ses trois images.
# Le SEUL perso vu de PROFIL (le jeu le retourne par miroir) ; il regarde à
# droite. Ce qui fait Yoshi, et dans cet ordre :
#   - le NEZ : une énorme sphère verte, plus grosse que le crâne, deux narines
#     sur le dessus ;
#   - les deux grands YEUX blancs (iris bleus) posés derrière le nez : le
#     proche à côté de lui, le lointain qui dépasse au-dessus, à moitié caché ;
#   - la grosse JOUE blanche, la bouche ouverte et sa langue rouge ;
#   - les ÉPINES rouges, rondes, derrière le crâne ;
#   - un corps en poire : le VENTRE blanc devant, le derrière rond, la queue
#     pointue ; la SELLE rouge cerclée de blanc sur le dos ;
#   - des cuisses courtes, les gros SOULIERS orange à revers roulé et semelle
#     jaune ; des bras courts aux poings ronds.
# Le vert tient sur ses quatre tons (lumière, base, ombre, creux) : ce sont
# ceux que les skins remplacent.
# Trois poses du même design :
#   A · content : le poing levé devant lui, l'autre bras qui balance ;
#   B · la langue : penché en avant, il la tire, longue, droit devant ;
#   C · l'œuf : un gros œuf à pois dans la main, armé derrière lui (sa 3e image).
import math
from hd_formes import Dessin, ton, rotation, ellipse_pts, membre, direction, rendre

VERT = ('#b2ee7c', '#66c83c', '#41982a', '#2a6a19', '#123a0a')
BLANC = ('#ffffff', '#f4f6f0', '#d6e0d0', '#a8b8a0', '#56664e')
ROUGE = ('#ff8070', '#ea5248', '#b8352e', '#7a1e18', '#3a0806')
ORANGE = ('#ffaa66', '#f07c3a', '#c45a26', '#8a3a14', '#3a1806')
MAT = {
    'queue':  ton(*VERT, groupe='queue'),
    'brasB':  ton(*VERT, groupe='brasB'),
    'jambeB': ton(*VERT, groupe='jambeB'),
    'revB':   ton(*ORANGE, seuils=(.3, .6, .86), groupe='revB'),
    'soulB':  ton(*ORANGE, seuils=(.26, .58, .84), groupe='soulB'),
    'fesse':  ton(*VERT, seuils=(.26, .6, .86), groupe='corps'),
    'corps':  ton(*VERT, seuils=(.26, .6, .86), groupe='corps'),
    'ventre': ton(*BLANC, seuils=(.32, .66, .9), groupe='ventre'),
    'bord':   ton(*BLANC, groupe='selle'),
    'selle':  ton(*ROUGE, seuils=(.28, .6, .86), groupe='selle'),
    'jambeA': ton(*VERT, groupe='jambeA'),
    'revA':   ton(*ORANGE, seuils=(.3, .6, .86), groupe='revA'),
    'soulA':  ton(*ORANGE, seuils=(.26, .58, .84), groupe='soulA'),
    'semelle': ton('#fff3a0', '#f6d84a', '#d0b030', '#8a7420', '#3a3008', separe=False),
    'epine':  ton(*ROUGE, seuils=(.3, .62, .86), groupe='epine'),
    'crane':  ton(*VERT, seuils=(.24, .56, .84), groupe='crane'),
    'oeilL':  ton('#ffffff', '#ffffff', '#e2eaf2', '#b4c0cc', '#3a3a52', groupe='oeilL'),
    'nez':    ton(*VERT, seuils=(.22, .52, .8), poids=(.5, .5), groupe='nez'),
    'oeil':   ton('#ffffff', '#ffffff', '#e2eaf2', '#b4c0cc', '#3a3a52', groupe='oeil'),
    'iris':   ton('#7a9af0', '#2c4cb4', '#1e3488', '#14225a', '#080e28', separe=False),
    'pupille': ton('#ffffff', '#0e0a24', '#0e0a24', '#0e0a24', '#04030a', separe=False),
    'joue':   ton(*BLANC, seuils=(.32, .66, .9), groupe='joue'),
    'bouche': ton('#7a2a24', '#3e0e0c', '#2e0a08', '#200604', '#100202', separe=False),
    'langue': ton('#ff9a9a', '#f0606c', '#c83a48', '#8a1e2a', '#3a0810', groupe='langue'),
    'brasA':  ton(*VERT, groupe='brasA'),
    'oeuf':   ton('#ffffff', '#f6f6f0', '#d8dccc', '#aab09a', '#56604a', seuils=(.3, .62, .86), groupe='oeuf'),
    'pois':   ton(*VERT, separe=False),
}

EPAULE = {'A': (27.2, 30.6), 'B': (22.8, 30.2)}
HANCHE = {'A': (25.6, 46.8), 'B': (19.6, 46.8)}

POSES = {
    'content': dict(tete=(0, 0, 0), corps=(0, 0),
                    brasA=[(29.8, 34.6), (32.4, 31.0)], brasB=[(23.8, 34.6), (24.2, 38.2)],
                    jambeA=[(27.0, 53.2)], jambeB=[(18.0, 53.2)], langue=False, oeuf=None),
    'langue': dict(tete=(5, 1.0, .8), corps=(1.0, .4),
                   brasA=[(30.6, 34.0), (33.4, 36.0)], brasB=[(25.2, 34.2), (27.6, 36.4)],
                   jambeA=[(28.2, 53.2)], jambeB=[(17.0, 53.2)], langue=True, oeuf=None),
    'oeuf': dict(tete=(-3, -.4, 0), corps=(0, 0),
                 brasA=[(23.4, 34.6), (17.6, 37.0)], brasB=[(26.2, 33.6), (30.4, 31.8)],
                 jambeA=[(27.8, 53.2)], jambeB=[(17.4, 53.2)], langue=False, oeuf=(12.8, 35.4)),
}


def dessin(nom='content'):
    P = POSES[nom]
    ang, hx, hy = P['tete']
    cx_, cy_ = P['corps']
    Hr = rotation((24.0, 26.0), ang, hx + cx_, hy + cy_)
    Hl = lambda pts: [Hr(p) for p in pts]
    He = lambda x, y, rx, ry: Hl(ellipse_pts(x, y, rx, ry))
    C = lambda pts: [(x + cx_, y + cy_) for x, y in pts]
    Ce = lambda x, y, rx, ry: C(ellipse_pts(x, y, rx, ry))
    D = Dessin(MAT)

    def bras(cote, m):
        pts = [C([EPAULE[cote]])[0]] + P['bras' + cote]
        x, y = membre(D, pts, (3.0, 2.8), m)
        a = direction(pts[1], pts[2])
        fx, fy = x + math.cos(a) * .8, y + math.sin(a) * .8
        D.poly(ellipse_pts(fx, fy, 2.3, 2.1), m)                                  # le poing rond
        D.trait([(fx + math.cos(a + 1.2) * .6, fy + math.sin(a + 1.2) * .6),
                 (fx + math.cos(a) * 1.7, fy + math.sin(a) * 1.7)], .35, m + ':deep')   # les doigts repliés
        return fx, fy

    def jambe(cote, mj, mr, ms):
        hx_, hy_ = C([HANCHE[cote]])[0]
        (ax, ay), = P['jambe' + cote]
        D.trait([(hx_, hy_), (ax, ay)], 6.2, mj)                                  # la cuisse, courte
        D.poly(ellipse_pts(ax + 2.4, 56.8, 5.0, 2.9), ms)                         # le gros soulier
        D.poly(ellipse_pts(ax + .2, 53.6, 3.4, 1.5), mr)                          # son revers roulé
        D.poly([(ax - 2.6, 58.6), (ax + 6.8, 58.6), (ax + 7.4, 59.95), (ax - 2.8, 59.95)], 'semelle')

    # ---- la queue, le bras et la jambe lointains
    D.calque('Queue', 'Corps')
    D.poly(C([(16.4, 41.6), (17.6, 47.4), (8.2, 49.4), (12.6, 46.2)]), 'queue')
    D.calque('Bras lointain', 'Bras')
    mainB = bras('B', 'brasB')
    D.calque('Jambe lointaine', 'Jambes')
    jambe('B', 'jambeB', 'revB', 'soulB')
    # ---- le corps en poire : le derrière rond, le dos vert, le ventre blanc
    D.calque('Corps', 'Corps')
    D.poly(Ce(20.6, 44.6, 6.8, 5.0), 'fesse')
    D.poly(Ce(22.4, 36.6, 8.0, 10.2), 'corps')
    D.calque('Ventre', 'Corps')
    D.poly(Ce(26.8, 37.4, 5.4, 8.6), 'ventre')
    D.calque('Selle', 'Corps')
    D.poly(Ce(15.6, 34.8, 4.2, 5.8), 'bord')                                      # le rebord blanc
    D.poly(Ce(15.0, 34.6, 3.4, 5.0), 'selle')                                     # la selle rouge
    # ---- la jambe proche
    D.calque('Jambe proche', 'Jambes')
    jambe('A', 'jambeA', 'revA', 'soulA')
    # ---- la tête : les épines, le crâne, l'œil lointain, LE NEZ, l'œil proche
    D.calque('Épines', 'Tête')
    for ex, ey, r in ((18.8, 12.4, 2.0), (17.8, 16.6, 2.1), (18.6, 20.8, 1.9)):
        D.poly(He(ex, ey, r, r * .9), 'epine')
    D.calque('Crâne', 'Tête')
    D.poly(He(25.0, 14.0, 6.2, 8.4), 'crane')
    D.poly(He(23.4, 25.0, 5.0, 4.4), 'crane')                                     # le cou, court
    D.calque('Œil lointain', 'Tête')
    D.poly(He(29.0, 7.0, 2.1, 3.4), 'oeilL')
    D.poly(He(29.8, 7.8, 1.1, 1.8), 'iris')
    D.poly(He(30.0, 8.0, .6, 1.0), 'pupille')
    D.calque('Nez', 'Tête')
    D.poly(He(34.4, 15.2, 8.6, 8.0), 'nez')
    D.ellipse(*Hr((37.0, 8.6)), .5, .45, 'nez:out')                              # les narines, dessus
    D.ellipse(*Hr((39.2, 9.2)), .5, .45, 'nez:out')
    D.calque('Œil', 'Tête')
    D.poly(He(25.6, 9.8, 2.7, 4.3), 'oeil')
    D.poly(He(26.7, 10.8, 1.5, 2.4), 'iris')
    D.poly(He(27.0, 11.2, .8, 1.3), 'pupille')
    D.ellipse(*Hr((26.4, 9.8)), .45, .55, 'pupille:hi')                          # le reflet
    D.calque('Joue', 'Tête')
    D.poly(He(25.2, 21.2, 5.4, 4.4), 'joue')
    D.poly(Hl([(25.6, 22.6), (30.0, 22.8), (35.6, 23.4), (37.6, 24.0), (33.4, 26.8), (27.0, 26.6), (24.0, 25.0)]), 'joue')
    D.calque('Bouche', 'Tête')
    D.poly(Hl([(28.0, 21.6), (35.4, 22.4), (34.0, 24.6), (29.0, 24.4)]), 'bouche')   # la bouche ouverte
    D.poly(He(31.2, 23.6, 2.2, .9), 'langue')
    if P['langue']:
        D.trait(Hl([(33.0, 23.4), (39.0, 23.2), (44.4, 23.6)]), 2.0, 'langue')
        D.poly(He(44.4, 23.6, 2.0, 1.8), 'langue')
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
        D.poly(ellipse_pts(mainA[0], mainA[1], 2.3, 2.1), 'brasA')                # la main par-dessus l'œuf
    return D


PARTIES = ['Jambes', 'Corps', 'Bras', 'Tête']


def rendu(nom='content'):
    return rendre(dessin(nom), PARTIES)


def tous():
    return {'yoshi:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
