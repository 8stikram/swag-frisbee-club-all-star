# -*- coding: utf-8 -*-
# C · LE ROI DE L'ARCADE : son corps est devenu une borne géante, vivante, avec des pattes d'envahisseur.
from hd_pac_ultime import *
NOM = "C · Le Roi de l'arcade"


def patte(S, pts, z, k=1.0):
    """Une patte d'envahisseur : des blocs carrés, en escalier."""
    for i, (x, y, w) in enumerate(pts): w *= k; S.plaque([(x - w, y - w), (x + w, y - w), (x + w, y + w), (x - w, y + w)], z + i, 'encre', biseau=w * .5, spec=.7)


def dessin(sans=()):
    S = neuf(sans)
    S.calque = 'Pattes lointaines'; patte(S, [(118, 104, 13), (140, 118, 13), (162, 136, 13), (166, 160, 13), (150, 184, 14)], -60); patte(S, [(84, 122, 12), (90, 144, 12), (92, 166, 12), (104, 186, 13)], -58)
    S.calque = 'Bras lointain'; caoutchouc(S, [(134, 6, 14), (190, 34, 13), (230, 4, 12), (234, -26, 11)], -50); gant(S, 238, -52, 1.65, -40, -76, .5)
    S.calque = 'Pattes proches'; patte(S, [(6, 112, 15), (-20, 128, 15), (-44, 148, 15), (-44, 172, 14), (-26, 187, 13)], -6); patte(S, [(44, 128, 14), (40, 152, 14), (30, 172, 14), (44, 187, 13)], -4)
    S.calque = 'Corps'
    # le meuble : le flanc, la façade, l'enseigne
    S.plaque([(-26, -40), (24, -30), (24, 134), (-26, 112)], 6, 'encre', biseau=5, spec=.5, bombe=(-.3, 0)); S.ligne([(-18, -26), (-18, 104)], 'creme', .75, None, 1.6); S.ligne([(-12, -24), (-12, 107)], 'creme', .55, None, .8)
    S.plaque([(22, -32), (146, -44), (146, 122), (22, 136)], 14, 'gris', biseau=6, spec=.4)
    S.plaque([(30, -24), (138, -36), (138, -14), (30, -2)], 24, 'creme', biseau=3); S.ligne([(38, -9), (130, -20)], 'encre', .1, None, 2.4)
    # l'écran est une deuxième gueule
    S.flamme([(34, 6), (134, -5), (134, 66), (34, 76)], 24, 'encre', lambda u, v: .14 if int(v) % 3 else .04)
    S.disque_lum(86, 36, 44, 30, 26, 'or', lambda u, v: clamp(.44 - math.hypot((u - 86) / 44, (v - 36) / 30) * .42, .0, .5) if int(v) % 3 else .02)
    for n, (y, sg) in enumerate(((3, 1), (70, -1))):
        for i in range(10): x = 39 + i * 10; b = y - (x - 34) * .11; S.pointe((x - 5, b), (x + 5, b), (x, b + sg * (20 if i % 2 else 13)), 40 + i % 2, 'creme', spec=.5)
    alien(S, 84, 36, 5.2, 'or', .96, 60, -6)
    S.plaque([(24, 80), (150, 68), (162, 88), (22, 102)], 44, 'gris', biseau=5, spec=.5)
    S.tube([(50, 90, 3), (46, 72, 2.6)], 60, 'creme'); S.boule(46, 68, 7, 7, 64, 'encre', dz=6, spec=1)
    for x, y in ((84, 86), (100, 84), (116, 83)): S.boule(x, y, 5, 4, 58, 'or', dz=4, dt=lambda u, v: 1)
    S.plaque([(66, 104), (108, 100), (108, 122), (66, 126)], 24, 'encre', biseau=3); S.ligne([(78, 108), (78, 118)], 'or', .9, None, 1.5); S.ligne([(94, 106), (94, 116)], 'or', .9, None, 1.5)
    S.calque = 'Tete'; tete(S, 84, -88, 78, 60, -6, 44, 8)
    S.calque = 'Bras proche'; caoutchouc(S, [(4, 2, 16), (-56, 30, 14), (-100, -4, 13), (-104, -42, 12)], 90); gant(S, -104, -72, 1.95, 100, -86, .5, -1)
    return S.rendu()
