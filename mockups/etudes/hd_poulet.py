# -*- coding: utf-8 -*-
# LE POULET-BOT en 64x80 (16/12/2026) — l'ennemi de base du mode histoire :
# un petit robot dont le corps a été changé en POULET FRIT bien croustillant.
# Un peu plus petit que le roster en jeu (~0,9×).
#   - le CORPS : une grosse pièce de poulet pané, dorée, le bord bosselé de
#     panure, des miettes claires et des creux sombres, une petite trappe de
#     métal (deux rivets) qui perce la panure ;
#   - la TÊTE de robot en métal, un casque de panure qui coule dessus, une
#     crête en trois boules de panure, un bec de métal orange, une antenne ;
#   - UN SEUL ŒIL : une diode rouge qui luit (et qui clignote) ;
#   - les AILES : deux ailes de poulet frit ;
#   - les JAMBES : deux PILONS, la chair panée en haut, l'os blanc dessous,
#     l'os qui finit en pied de robot à trois griffes de métal.
# Deux poses du même dessin :
#   A · allume : la diode allumée (celle qu'anime hd_anim_poulet.py) ;
#   B · eteint : la diode éteinte (le clignement, posé sur la tête).
import math
from hd_formes import Dessin, ton, ellipse_pts, rendre
from hd_bestiaire import rendre_sans, Repere, echelle

PANURE = ('#ffe2a0', '#eaa640', '#c47624', '#904e14', '#4a2208')
# les ailes, un peu plus cuites : elles se détachent du corps
AILE = ('#f8c87c', '#d4862e', '#ac621a', '#783e0e', '#3c1a06')
PANURE_LOIN = ('#f0c880', '#d08c32', '#aa681e', '#7a4410', '#4a2208')
METAL = ('#f2f6fc', '#bac4d6', '#8c98ae', '#606c84', '#262c3a')
OS = ('#ffffff', '#f6efe0', '#d8ccb0', '#ac9c7e', '#5a4c34')
LED = ('#ffffff', '#ff4a3a', '#c81e1e', '#801010', '#3a0606')
BEC = ('#ffe08a', '#ffb02e', '#d88214', '#9a560a', '#4a2604')

MAT = {
    'aileB': ton(*AILE, seuils=(.3, .6, .86), groupe='aileB'),
    'osB': ton(*OS, seuils=(.3, .62, .88), groupe='osB'),
    'piedB': ton(*METAL, seuils=(.3, .62, .88), groupe='piedB'),
    'pilonB': ton(*PANURE_LOIN, seuils=(.28, .6, .86), groupe='pilonB'),
    'osA': ton(*OS, seuils=(.3, .62, .88), groupe='osA'),
    'piedA': ton(*METAL, seuils=(.3, .62, .88), groupe='piedA'),
    'pilonA': ton(*PANURE, seuils=(.28, .6, .86), groupe='pilonA'),
    'queue': ton(*PANURE, seuils=(.3, .6, .86), groupe='queue'),
    'corps': ton(*PANURE, seuils=(.24, .56, .84), groupe='corps'),
    'miette': ton(*PANURE, separe=False),
    'trappe': ton(*METAL, seuils=(.3, .62, .9), groupe='trappe'),
    'rivet': ton(*METAL, separe=False),
    'antenne': ton(*METAL, seuils=(.3, .62, .88), groupe='antenne'),
    'boule': ton(*LED, seuils=(.34, .66, .9), groupe='antenne'),
    'tete': ton(*METAL, seuils=(.26, .58, .86), groupe='tete'),
    'casque': ton(*PANURE, seuils=(.28, .6, .86), groupe='casque'),
    'crete': ton(*PANURE, seuils=(.3, .62, .88), groupe='casque'),
    'visiere': ton('#5a6478', '#262c3a', '#1c212c', '#141820', '#0c0e14', separe=False),
    'led': ton(*LED, separe=False),
    'ledoff': ton('#8a4a4a', '#5a2424', '#461a1a', '#341212', '#1c0808', separe=False),
    'bec': ton(*BEC, seuils=(.3, .62, .88), groupe='bec'),
    'aileA': ton(*AILE, seuils=(.28, .58, .86), groupe='aileA'),
}

POSES = {'allume': dict(led=True), 'eteint': dict(led=False)}


def bossele(cx, cy, rx, ry, amp=.07, n=56, phase=0):
    """Une ellipse au bord bosselé : la panure."""
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        f = 1 + amp * (math.sin(7 * a + phase) + .5 * math.sin(13 * a + 1 + phase))
        pts.append((cx + rx * f * math.cos(a), cy + ry * f * math.sin(a)))
    return pts


def miettes(D, cx, cy, rx, ry, n, graine):
    """Des miettes claires et des creux sombres, semés (sans hasard) dans l'ellipse."""
    for i in range(n):
        u = (math.sin(i * 12.9898 + graine) * 43758.5453) % 1
        v = (math.sin(i * 78.233 + graine * 3.1) * 12345.678) % 1
        a, r = 2 * math.pi * u, .78 * math.sqrt(v)
        x, y = cx + rx * r * math.cos(a), cy + ry * r * math.sin(a)
        t = 'miette:hi' if i % 3 else 'miette:deep'
        D.rect(x - .3, y - .3, x + .35, y + .35, t)


def pilon(D, hanche, m, mo, mp, s=1.0):
    """Un pilon : la chair panée en haut, l'os dessous, le pied de robot."""
    x, y = hanche
    D.poly(bossele(x, y + 2.4, 3.6 * s, 4.2 * s, .06, 36, x), m)
    D.trait([(x + .2, y + 6.0), (x + .4, y + 10.0)], 2.2 * s, mo)
    D.poly(ellipse_pts(x - .3, y + 10.4, 1.4 * s, 1.1), mo)
    D.poly(ellipse_pts(x + 1.1, y + 10.4, 1.4 * s, 1.1), mo)
    # le pied de robot : trois griffes de métal
    D.poly([(x - 2.6, y + 11.2), (x + 3.8, y + 11.4), (x + 4.4, y + 12.6), (x - 3.0, y + 12.6)], mp)


def dessin(nom='allume'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- au fond : l'aile lointaine
    D.calque('Bras lointain', 'Bras lointain')
    D.poly(bossele(34.0, 37.0, 3.0, 5.0, .07, 36, 2), 'aileB')
    # ---- les deux pilons
    D.calque('Jambe lointaine', 'Jambe lointaine')
    pilon(D, (28.4, 47.4), 'pilonB', 'osB', 'piedB', .95)
    D.calque('Jambe proche', 'Jambe proche')
    pilon(D, (20.2, 47.6), 'pilonA', 'osA', 'piedA')

    # ---- le corps pané
    D.calque('Corps', 'Corps')
    # les plumes de la queue, en panure croustillante
    D.poly([(14.6, 35.0), (7.6, 30.6), (11.4, 30.6), (8.4, 25.8), (13.4, 28.6), (13.6, 24.4), (17.0, 28.8), (18.6, 32.0)], 'queue')
    D.poly(bossele(23.8, 37.6, 11.4, 9.4, .05, 64), 'corps')
    D.poly(bossele(29.2, 31.8, 6.4, 6.0, .06, 40, 1), 'corps')             # le poitrail bombé
    miettes(D, 23.8, 37.8, 10.8, 8.8, 26, 1.7)
    # la petite trappe de métal qui perce la panure
    D.poly([(26.6, 38.0), (31.0, 37.6), (31.4, 41.4), (27.0, 41.8)], 'trappe')
    D.rect(27.4, 38.6, 27.9, 39.1, 'rivet:deep')
    D.rect(30.0, 40.4, 30.5, 40.9, 'rivet:deep')

    # ---- la tête de robot
    D.calque('Tête', 'Tête')
    T = D
    D = Repere(T, echelle(31.0, 26.0, 1.12, 0, -1.4), 1.12)
    D.trait([(28.6, 19.6), (27.6, 14.6)], .8, 'antenne')
    D.poly(ellipse_pts(27.5, 14.0, 1.2, 1.2), 'boule')
    D.poly(ellipse_pts(31.0, 25.0, 6.2, 5.6), 'tete')
    # le casque de panure qui coule sur le crâne, la crête en trois boules
    for (x, y, r) in ((27.6, 18.8, 1.8), (30.4, 18.0, 2.0), (33.2, 18.8, 1.7)):
        D.poly(bossele(x, y, r, r, .06, 20, x), 'crete')
    D.poly([(24.8, 23.6), (25.4, 20.6), (28.6, 19.0), (33.4, 19.2), (36.4, 21.4), (36.6, 23.0), (35.0, 22.4),
            (33.8, 23.6), (32.2, 22.4), (30.4, 23.2), (28.8, 22.2), (27.0, 24.6)], 'casque')
    # le bec de métal orange
    D.poly([(35.6, 25.0), (40.6, 26.6), (35.6, 28.6)], 'bec')
    # la visière et l'œil-diode unique
    D.poly(ellipse_pts(33.2, 25.0, 2.6, 2.4), 'visiere')
    if P['led']:
        D.poly(ellipse_pts(33.4, 25.0, 1.7, 1.7), 'led:shade')
        D.poly(ellipse_pts(33.4, 25.0, 1.15, 1.15), 'led:base')
        D.rect(32.8, 24.2, 33.5, 24.9, 'led:hi')
    else:
        D.poly(ellipse_pts(33.4, 25.0, 1.7, 1.7), 'ledoff:deep')
        D.trait([(32.2, 25.2), (34.6, 25.2)], .6, 'ledoff:hi')
    D.rect(26.2, 26.6, 26.7, 27.1, 'rivet:deep')                     # un rivet sur la joue
    D.rect(28.6, 28.0, 29.1, 28.5, 'rivet:deep')

    D = T
    # ---- l'aile proche, qui pend
    D.calque('Bras proche', 'Bras proche')
    D.poly(bossele(18.4, 35.6, 3.8, 4.0, .07, 32, 3), 'aileA')
    D.poly([(15.2, 36.0), (21.6, 36.6), (19.4, 42.6), (15.4, 46.4), (13.2, 44.0), (14.0, 39.4)], 'aileA')
    miettes(D, 17.0, 39.6, 2.4, 4.4, 6, 4.2)
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='allume'):
    return rendre(dessin(nom), PARTIES)


def sans_devant(nom='allume'):
    return rendre_sans(dessin(nom), PARTIES, DEVANT)


def tous():
    return {'poulet:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
