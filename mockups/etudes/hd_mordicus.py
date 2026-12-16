# -*- coding: utf-8 -*-
# MORDICUS en 64x80 (16/12/2026) — le ratel mutant, boss du mode histoire,
# gavé de « Shimmer » (la drogue chimique violet-vert qui luit). Dessiné en
# 64x80 comme tout le roster, puis grossi ~2,4× en jeu (un monstre de quatre
# mètres) : des formes FRANCHES, peu de détails fins.
#   - VOÛTÉ, massif : une grosse bosse d'épaules, le torse en avant, la tête
#     basse qui pointe devant ; de grosses cuisses fléchies ;
#   - le pelage NOIR (gris-violet sombre, jamais noir pur) et la grande bande
#     GRIS-BLANC du ratel, du front jusqu'au bas du dos ;
#   - des VEINES violettes qui luisent sur les bras et le poitrail, les YEUX
#     violets en fente, l'air mauvais (l'arcade qui tombe sur l'œil) ;
#   - la BAVE acide vert fluo qui coule de la gueule ;
#   - de longs bras, des mains à trois GRANDES GRIFFES ivoire recourbées.
# Deux poses du même dessin :
#   A · garde : il gronde, les babines retroussées (celle qu'anime
#       hd_anim_mordicus.py) ;
#   B · rage : la gueule grande ouverte, les crocs, la bave en filets (son
#       visage d'attaque, posé sur la tête par la fiche d'animation).
import math
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans, Repere, echelle

FOURRURE = ('#665e7e', '#433c58', '#302b44', '#201c30', '#0c0a14')
# le bras proche, un peu plus clair (il est devant) ; le lointain, plus sombre
PROCHE = ('#766e90', '#4e4768', '#38324f', '#252038', '#0c0a14')
LOIN = ('#4e4766', '#332e48', '#262238', '#1a1628', '#0c0a14')
MANTEAU = ('#ffffff', '#e2e0ec', '#b6b2ca', '#8884a2', '#36304c')
# l'ivoire des griffes : le trait reste clair, sinon une griffe fine n'est plus qu'un trait sombre
GRIFFE = ('#fffdf0', '#f2e8c8', '#d6c49c', '#b09a72', '#7a6446')
VEINE = ('#f4ccff', '#c45cff', '#9a3ae0', '#6a1eb0', '#2e0a5a')
BAVE = ('#eaffb4', '#a2f04c', '#5cc82a', '#2e8a1a', '#0e4008')
BOUCHE = ('#a42c4c', '#6c1432', '#4a0c22', '#300816', '#1a040c')
DENTS = ('#ffffff', '#f6f2e6', '#d6ceba', '#a49a84', '#4a4436')
OEIL = ('#ffffff', '#f2b4ff', '#d070ff', '#9a3ae0', '#3a0a60')

MAT = {
    'brasB': ton(*LOIN, seuils=(.26, .56, .84), groupe='brasB'),
    'mainB': ton(*LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'griffeB': ton(*GRIFFE, seuils=(.3, .62, .9), groupe='griffeB'),
    'jambeB': ton(*LOIN, seuils=(.26, .58, .86), groupe='jambeB'),
    'piedB': ton(*LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'ongleB': ton(*GRIFFE, seuils=(.3, .62, .9), groupe='ongleB'),
    'corps': ton(*FOURRURE, seuils=(.24, .54, .82), groupe='corps'),
    'pec': ton(*FOURRURE, seuils=(.3, .58, .84), groupe='corps'),
    'ventre': ton(*FOURRURE, seuils=(.3, .6, .86), groupe='corps'),
    'manteau': ton(*MANTEAU, seuils=(.3, .62, .88), groupe='manteau'),
    'jambeA': ton(*FOURRURE, seuils=(.24, .56, .84), groupe='jambeA'),
    'piedA': ton(*FOURRURE, seuils=(.3, .6, .86), groupe='jambeA'),
    'ongleA': ton(*GRIFFE, seuils=(.3, .62, .9), groupe='ongleA'),
    'oreille': ton(*FOURRURE, seuils=(.3, .6, .86), groupe='oreille'),
    'tete': ton(*FOURRURE, seuils=(.26, .58, .86), groupe='tete'),
    'museau': ton(*FOURRURE, seuils=(.3, .62, .88), groupe='tete'),
    'casque': ton(*MANTEAU, seuils=(.3, .64, .9), groupe='casque'),
    'nez': ton('#5a546a', '#26222e', '#1a1622', '#120e18', '#08060c', seuils=(.34, .7, .9), groupe='nez'),
    'bouche': ton(*BOUCHE, separe=False),
    'langue': ton('#ff9ab4', '#e05a82', '#b43a62', '#7c2244', '#3a0a1e', separe=False),
    'dents': ton(*DENTS, seuils=(.5, .8, .95), separe=False),
    'oeil': ton(*OEIL, separe=False),
    'arcade': ton(*FOURRURE, separe=False),
    'veine': ton(*VEINE, separe=False),
    'bave': ton(*BAVE, seuils=(.3, .6, .86), separe=False),
    'brasA': ton(*PROCHE, seuils=(.24, .54, .82), groupe='brasA'),
    'bicepsA': ton(*PROCHE, seuils=(.3, .58, .84), groupe='brasA'),
    'mainA': ton(*PROCHE, seuils=(.3, .6, .86), groupe='brasA'),
    'griffeA': ton(*GRIFFE, seuils=(.3, .62, .9), groupe='griffeA'),
}

POSES = {'garde': dict(visage='grogne'), 'rage': dict(visage='rage')}

# les articulations (unités du dessin : 48 x 60, le sol en y = 60)
BRAS = {'B': [(31.0, 27.6), (36.4, 35.6), (37.2, 43.4)],
        'A': [(15.6, 27.0), (12.6, 35.6), (15.8, 44.0)]}
JAMBE = {'B': [(27.4, 43.6), (31.2, 49.8), (29.4, 56.0)],
         'A': [(18.0, 44.6), (21.6, 50.6), (18.6, 56.4)]}


def crochet(D, x, y, ang, L, w, courbe, m):
    """Une griffe en croc : partie de (x, y) dans la direction ang (degrés),
    longue de L, épaisse de w à la base, pointue, recourbée de `courbe`."""
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux
    g, d = [], []
    for i in range(9):
        t = i / 8
        cx, cy = x + ux * L * t + nx * courbe * t * t * L, y + uy * L * t + ny * courbe * t * t * L
        r = w / 2 * (1 - .62 * t)          # elle reste épaisse : une pointe d'un pixel deviendrait du trait
        g.append((cx + nx * r, cy + ny * r)); d.append((cx - nx * r, cy - ny * r))
    D.poly(g + d[::-1], m)


def griffes(D, x, y, ecart, m, longueur=4.6):
    """Trois grandes griffes recourbées vers l'avant, depuis la main (x, y)."""
    for i in range(3):
        crochet(D, x - ecart * 1.2 + ecart * 1.2 * i, y - .4 + .5 * abs(i - 1), 84 - 26 * i, longueur + .6 * (1 - abs(i - 1)), 2.9, -.34, m)


def veines(D, chemins):
    for pts in chemins:
        D.trait(pts, .75, 'veine:base')
    # les nœuds qui luisent plus fort
    for pts in chemins:
        x, y = pts[len(pts) // 2]
        D.rect(x - .35, y - .35, x + .35, y + .35, 'veine:hi')


def dessin(nom='garde'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- tout au fond : le bras lointain, qui pend devant le poitrail
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.4, 5.8), 'brasB')
    D.poly(ellipse_pts(37.6, 45.2, 3.2, 2.7), 'mainB')
    griffes(D, 37.2, 46.4, 2.0, 'griffeB', 5.6)
    veines(D, [[(35.0, 37.0), (36.4, 39.6), (36.0, 42.2)]])

    # ---- la jambe lointaine, fléchie
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (7.0, 5.0), 'jambeB')
    D.poly(ellipse_pts(31.4, 58.2, 4.2, 1.9), 'piedB')
    for i in range(3):
        D.trait([(33.6 + i * .2, 57.4 + i * .9), (35.6 + i * .2, 58.0 + i * .7)], .9, 'ongleB')

    # ---- le corps voûté : la bosse d'épaules, le poitrail en avant
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(20.8, 33.2, 12.0, 11.2), 'corps')
    D.poly(ellipse_pts(26.4, 27.8, 9.2, 7.0), 'corps')
    D.poly(ellipse_pts(22.4, 43.4, 8.6, 5.0), 'corps')
    D.poly(ellipse_pts(30.0, 32.2, 5.0, 4.6), 'pec')            # le poitrail bombé
    D.poly(ellipse_pts(26.0, 40.6, 4.4, 3.6), 'ventre')
    # la grande bande gris-blanc du ratel, de la nuque au bas du dos
    D.poly([(31.0, 20.4), (27.0, 17.8), (21.0, 17.4), (15.4, 19.0), (10.8, 23.0), (8.6, 29.0), (8.4, 35.6),
            (9.8, 41.6), (11.0, 39.4), (12.6, 40.4), (12.4, 36.6), (14.2, 35.4), (13.6, 31.8), (15.8, 30.0),
            (16.0, 27.0), (18.6, 26.6), (19.6, 24.4), (22.4, 24.6), (24.2, 22.8), (26.8, 23.8), (28.4, 22.2),
            (30.4, 23.4)], 'manteau')
    # le Shimmer qui a taché la bande et coule dans les veines du poitrail
    veines(D, [[(27.6, 29.4), (29.6, 31.6), (29.2, 34.2), (30.8, 36.0)],
               [(31.4, 30.0), (32.8, 32.4)],
               [(23.0, 37.4), (24.6, 39.6), (24.0, 42.0)]])

    # ---- la jambe proche, devant le bas du corps
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.6, 5.4), 'jambeA')
    D.poly(ellipse_pts(21.0, 58.4, 4.6, 2.0), 'piedA')
    for i in range(3):
        D.trait([(23.4 + i * .2, 57.6 + i * .9), (25.6 + i * .2, 58.2 + i * .7)], .9, 'ongleA')

    # ---- la tête basse, qui pointe devant
    D.calque('Tête', 'Tête')
    T = D
    D = Repere(T, echelle(36.0, 24.0, 1.12, -.9, 1.6), 1.12)       # la tête, grossie et descendue devant
    D.poly(ellipse_pts(29.8, 19.2, 2.2, 2.0), 'oreille')       # la petite oreille ronde
    D.poly(ellipse_pts(34.0, 23.2, 7.0, 6.0), 'tete')
    D.poly([(36.0, 19.8), (42.6, 21.6), (44.2, 23.6), (43.6, 26.2), (40.8, 28.4), (35.6, 29.0)], 'museau')
    # la bande du ratel sur le crâne, jusqu'au front, le bord en mèches
    D.poly([(27.8, 19.8), (30.6, 17.0), (35.6, 16.4), (40.0, 17.8), (42.4, 20.6), (40.6, 20.4), (39.6, 21.4),
            (37.6, 20.2), (35.6, 21.0), (33.6, 20.2), (31.6, 21.8), (29.6, 21.0), (28.4, 22.6)], 'casque')
    D.poly(ellipse_pts(43.0, 23.0, 1.6, 1.3), 'nez')
    # l'œil en fente qui luit, l'arcade qui tombe dessus : l'air mauvais
    D.poly([(35.4, 22.0), (40.0, 22.8), (39.4, 24.6), (36.0, 24.0)], 'oeil:shade')
    D.poly([(36.0, 22.6), (39.4, 23.2), (38.8, 24.2), (36.6, 23.8)], 'oeil:base')
    D.rect(37.2, 23.0, 38.4, 23.9, 'oeil:hi')
    D.trait([(34.6, 21.4), (37.4, 21.8), (40.6, 22.8)], 1.1, 'arcade:deep')
    if P['visage'] == 'grogne':
        # les babines retroussées : les crocs serrés, la bave qui pend
        D.poly([(36.6, 26.6), (43.2, 25.6), (42.6, 27.0), (37.0, 27.6)], 'bouche:base')
        for x in (37.6, 39.4, 41.2):
            D.poly([(x, 26.4), (x + 1.2, 26.2), (x + .5, 27.9)], 'dents:base')       # les crocs du haut
        D.poly([(38.6, 27.6), (39.4, 27.5), (39.0, 26.4)], 'dents:shade')
        D.trait([(37.2, 27.6), (37.0, 30.0), (37.4, 31.6)], 1.0, 'bave')
        D.poly(ellipse_pts(37.4, 32.0, .9, 1.1), 'bave')
        D.trait([(40.6, 27.6), (40.8, 29.0)], .8, 'bave')
    else:
        # la gueule grande ouverte : la mâchoire tombe, les crocs, les filets de bave
        D.poly([(35.8, 25.8), (43.6, 24.8), (44.2, 26.2), (42.4, 29.0), (43.0, 32.6), (40.0, 33.4), (36.2, 30.4)], 'tete')
        D.poly([(36.6, 26.4), (43.2, 25.6), (41.8, 28.6), (42.0, 31.6), (39.4, 32.0), (37.0, 29.8)], 'bouche:base')
        D.poly(ellipse_pts(39.2, 30.4, 2.2, 1.0), 'langue:base')
        for x in (37.4, 39.4, 41.4):
            D.poly([(x, 26.0), (x + 1.3, 25.8), (x + .5, 28.2)], 'dents:base')
        for x in (38.6, 40.6):
            D.poly([(x, 31.6), (x + 1.2, 31.6), (x + .7, 29.6)], 'dents:base')
        D.trait([(38.4, 27.8), (38.8, 30.2)], .7, 'bave:base')
        D.trait([(41.0, 27.6), (40.6, 30.0)], .7, 'bave:hi')
        D.trait([(36.8, 30.0), (36.4, 32.6), (36.8, 34.6)], 1.0, 'bave')
        D.poly(ellipse_pts(36.8, 35.0, .9, 1.1), 'bave')

    D = T
    # ---- le bras proche, devant tout
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (7.0, 6.2), 'brasA')
    D.poly(ellipse_pts(14.8, 30.4, 3.8, 3.6), 'bicepsA')          # l'épaule ronde
    D.poly(ellipse_pts(16.4, 45.8, 3.4, 2.9), 'mainA')
    griffes(D, 16.2, 47.0, 2.1, 'griffeA', 6.0)
    veines(D, [[(13.0, 31.0), (14.6, 33.4), (13.8, 36.2)], [(13.6, 38.0), (15.2, 40.4), (15.4, 43.0)]])
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Corps', 'Jambe proche', 'Tête', 'Bras proche']
DEVANT = ('Jambe proche', 'Bras proche')         # ce qu'on peint aussi dessous


def rendu(nom='garde'):
    return rendre(dessin(nom), PARTIES)


def sans_devant(nom='garde'):
    return rendre_sans(dessin(nom), PARTIES, DEVANT)


def tous():
    return {'mordicus:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
