# -*- coding: utf-8 -*-
# YOSHI en 64x80 (07/10/2026), d'après son sprite : le SEUL perso vu de
# PROFIL (le jeu le retourne par miroir). Grosse tête au long museau rond, le
# grand œil posé sur le dessus, la joue et la mâchoire blanches, les épines
# rouges derrière le crâne ; le ventre blanc, la selle rouge cerclée de blanc
# sur le dos, la queue ; les bottes orange à semelle jaune.
# Le vert tient sur ses quatre tons (lumière, base, ombre, creux) : ce sont
# ceux que les skins remplacent.
# D'après son image (07/10) : le NEZ en énorme boule ronde, les DEUX yeux
# (iris bleus) posés derrière lui, la bouche ouverte qui sourit.
# Trois poses du même design :
#   A · content : debout, les petits bras devant le ventre ;
#   B · la langue : il la tire, longue, droit devant ;
#   C · l'œuf : un œuf à pois dans la main levée, prêt à le lancer.
import math
from hd_formes import Dessin, ton, rotation, ellipse_pts, membre, rendre

VERT = ('#a6e676', '#63c23c', '#3f9127', '#2a6a19', '#123a0a')
BLANC = ('#ffffff', '#f2f6ee', '#d5e2cc', '#a8bba0', '#56664e')
ROUGE = ('#ff7a70', '#e8544b', '#b8352e', '#7a1e18', '#3a0806')
MAT = {
    'queue':  ton(*VERT, groupe='queue'),
    'brasB':  ton(*VERT, groupe='brasB'),
    'jambeB': ton(*VERT, groupe='jambeB'),
    'botteB': ton('#f2a060', '#d9743a', '#a8542a', '#7a3a18', '#3a1806', groupe='botteB'),
    'corps':  ton(*VERT, seuils=(.26, .6, .86), groupe='corps'),
    'ventre': ton(*BLANC, seuils=(.3, .66, .9), groupe='ventre'),
    'selle':  ton(*ROUGE, seuils=(.28, .62, .86), groupe='selle'),
    'bord':   ton(*BLANC, groupe='bord'),
    'jambeA': ton(*VERT, groupe='jambeA'),
    'botteA': ton('#f2a060', '#d9743a', '#a8542a', '#7a3a18', '#3a1806', groupe='botteA'),
    'semelle': ton('#fff0a0', '#f2d35c', '#c8a838', '#8a7420', '#3a3008', separe=False),
    'epine':  ton(*ROUGE, groupe='epine'),
    'tete':   ton(*VERT, seuils=(.24, .56, .84), groupe='tete'),
    'joue':   ton(*BLANC, seuils=(.3, .66, .9), groupe='tete'),
    'oeil':   ton('#ffffff', '#ffffff', '#e4ecf4', '#b4c0cc', '#3a3a52', groupe='oeil'),
    'pupille': ton('#5a54a0', '#231d55', '#231d55', '#151036', '#080614', separe=False),
    'iris':   ton('#6a8ae8', '#2a4ab0', '#1e3488', '#14225a', '#080e28', separe=False),
    'bouche': ton('#a04038', '#7a2018', '#5a1410', '#3a0a08', '#1a0404', separe=False),
    'langue': ton('#ff9a9a', '#f06070', '#c83a4a', '#8a1e2a', '#3a0810', groupe='langue'),
    'brasA':  ton(*VERT, groupe='brasA'),
    'oeuf':   ton('#ffffff', '#f6f6f0', '#d8dccc', '#aab09a', '#56604a', groupe='oeuf'),
    'pois':   ton(*VERT, separe=False),
}

# Ses proportions (son image) : un corps en POIRE (le bas rond et large), des
# cuisses courtes et épaisses, de gros souliers, la queue épaisse à la base.
EPAULE = {'A': (26.4, 34.6), 'B': (22.0, 34.2)}
HANCHE = {'A': (24.2, 49.4), 'B': (19.6, 49.4)}

POSES = {
    'content': dict(trot=0, brasA=[(28.6, 37.6), (27.8, 40.6)], brasB=[(24.4, 37.4), (25.2, 40.2)],
                    jambeA=[(25.0, 52.8), (24.8, 54.6)], jambeB=[(19.8, 52.8), (19.4, 54.6)], langue=False, oeuf=None),
    'langue': dict(trot=4, brasA=[(29.6, 36.8), (31.6, 39.2)], brasB=[(25.0, 36.6), (26.6, 39.0)],
                   jambeA=[(26.2, 52.6), (27.0, 54.6)], jambeB=[(18.8, 52.8), (17.6, 54.6)], langue=True, oeuf=None),
    'oeuf': dict(trot=-3, brasA=[(20.0, 35.0), (13.4, 30.2)], brasB=[(24.6, 37.4), (25.6, 40.0)],
                 jambeA=[(25.2, 52.6), (25.6, 54.6)], jambeB=[(19.2, 52.8), (18.4, 54.6)], langue=False, oeuf=(9.8, 26.8)),
}


def dessin(nom='content'):
    P = POSES[nom]
    COU = (24.0, 26.0)
    Hr = rotation(COU, P['trot'], 0, 2.6 + 3.0)
    Hl = lambda pts: [Hr(p) for p in pts]
    D = Dessin(MAT)

    def bras(cote, m):
        pts = [EPAULE[cote]] + P['bras' + cote]
        x, y = membre(D, pts, (3.0, 2.7), m)
        D.ellipse(x, y, 1.9, 1.8, m)                                           # le poing
        return x, y

    # ---- la queue, le bras et la jambe lointains
    D.calque('Queue', 'Corps')
    D.poly([(16.4, 42.6), (17.8, 49.8), (12.4, 52.6), (6.8, 52.4), (11.0, 49.6), (13.6, 45.6)], 'queue')
    D.calque('Bras lointain', 'Bras')
    bras('B', 'brasB')
    D.calque('Jambe lointaine', 'Jambes')
    pts = [HANCHE['B']] + P['jambeB']
    x, y = membre(D, pts, (6.6, 5.8), 'jambeB')
    D.poly(ellipse_pts(x + 2.0, 57.0, 5.0, 3.2), 'botteB')
    D.rect(x - 2.8, 59.0, x + 6.8, 59.95, 'semelle')
    # ---- le corps : le dos vert, le ventre blanc, la selle rouge
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(22.4, 39.4, 7.4, 8.6), 'corps')
    D.poly(ellipse_pts(22.0, 45.0, 9.0, 6.6), 'corps')                         # le bas en poire
    D.calque('Ventre', 'Corps')
    D.poly(ellipse_pts(26.4, 42.8, 5.4, 8.2), 'ventre')
    D.calque('Selle', 'Corps')
    D.poly(ellipse_pts(16.4, 37.4, 4.0, 6.2), 'selle')
    D.trait([(19.4, 31.8), (20.6, 37.4), (19.4, 43.0)], .9, 'bord')
    # ---- la jambe proche, sa grosse botte
    D.calque('Jambe proche', 'Jambes')
    pts = [HANCHE['A']] + P['jambeA']
    x, y = membre(D, pts, (7.0, 6.2), 'jambeA')
    D.poly(ellipse_pts(x + 2.2, 57.0, 5.4, 3.3), 'botteA')
    D.rect(x - 2.8, 59.0, x + 7.6, 59.95, 'semelle')
    # ---- la tête : le crâne, le long museau rond, la joue blanche
    D.calque('Épines', 'Tête')
    for ex, ey in ((16.4, 13.2), (15.6, 17.2), (16.2, 21.2)):
        D.poly(Hl(ellipse_pts(ex, ey, 2.0, 1.8)), 'epine')
    D.calque('Tête', 'Tête')
    D.poly(Hl(ellipse_pts(23.6, 15.6, 8.2, 8.4)), 'tete')
    D.poly(Hl(ellipse_pts(34.6, 15.6, 9.0, 7.6)), 'tete')                        # le nez, une énorme boule
    D.poly(Hl(ellipse_pts(23.0, 24.4, 4.8, 3.2)), 'tete')                        # le cou, court
    D.calque('Joue', 'Tête')
    D.poly(Hl([(20.8, 20.0), (27.6, 21.0), (35.0, 22.0), (38.4, 22.6), (34.4, 25.6), (25.8, 26.2), (20.6, 24.2)]), 'joue')
    D.calque('Œil', 'Tête')
    for ex, ey, k in ((27.8, 7.6, .82), (23.6, 8.8, 1.0)):                     # les deux yeux, derrière le nez
        D.poly(Hl(ellipse_pts(ex, ey, 2.6 * k, 4.0 * k)), 'oeil')
        D.poly(Hl(ellipse_pts(ex + .9 * k, ey + 1.0 * k, 1.4 * k, 2.2 * k)), 'iris')
        D.poly(Hl(ellipse_pts(ex + 1.1 * k, ey + 1.2 * k, .7 * k, 1.2 * k)), 'pupille')
        D.ellipse(*Hr((ex + .6 * k, ey + .2 * k)), .45, .55, 'oeil:hi')
    D.calque('Visage', 'Tête')
    D.ellipse(*Hr((35.6, 9.4)), .55, .65, 'tete:out')                          # les narines, sur le dessus
    D.ellipse(*Hr((37.6, 9.0)), .55, .65, 'tete:out')
    D.poly(Hl([(26.6, 21.8), (33.6, 22.8), (32.0, 26.4), (28.0, 26.0)]), 'bouche')   # la bouche ouverte, qui sourit
    D.poly(Hl(ellipse_pts(30.4, 25.0, 1.8, .9)), 'langue')
    if P['langue']:
        D.calque('Langue', 'Tête')
        D.trait(Hl([(32.0, 24.4), (37.6, 24.6), (43.0, 24.8)]), 1.9, 'langue')
        D.poly(Hl(ellipse_pts(43.2, 24.8, 1.8, 1.7)), 'langue')

    # ---- le bras proche (et l'œuf)
    D.calque('Bras proche', 'Bras')
    mx, my = bras('A', 'brasA')
    if P['oeuf']:
        D.calque('Œuf', 'Bras')
        ox, oy = P['oeuf']
        D.poly(ellipse_pts(ox, oy, 3.6, 4.2), 'oeuf')
        for qx, qy in ((ox - 1.4, oy - 1.6), (ox + 1.4, oy + .2), (ox - .8, oy + 2.2)):
            D.poly(ellipse_pts(qx, qy, 1.0, .9), 'pois')
        D.calque('Bras proche', 'Bras')
        D.ellipse(mx, my, 1.5, 1.4, 'brasA')                                     # la main par-dessus l'œuf
    return D


PARTIES = ['Jambes', 'Corps', 'Bras', 'Tête']


def rendu(nom='content'):
    return rendre(dessin(nom), PARTIES)


def tous():
    return {'yoshi:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
