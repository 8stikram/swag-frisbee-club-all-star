# -*- coding: utf-8 -*-
# LE LUTIN GRÉVISTE, REPRISE C (19/12/2026, sbires lot A) : le même petit lutin
# en grève (hd_anim_lutin.py, pas touché), même bonnet vert, même gilet fluo,
# même drapeau rouge, mêmes gestes. Le design enrichi :
#   - le COL DE LUTIN en pointes vertes, les poignets en pointes ;
#   - la salopette roulée au genou, les BAS RAYÉS rouge et crème ;
#   - le badge rouge « grève » sur le gilet, le SIFFLET doré au bout de son
#     cordon ;
#   - le drapeau frappé d'une étoile blanche, une frange d'or ;
#   - le bonnet rapiécé (une pièce orange cousue), le grelot plus gros ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_formes import ellipse_pts as E
from hd_boss_c2 import trait_px, poly_px

L = 64


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def etoile(cx, cy, r, n=5, creux=.45):
    import math
    pts = []
    for i in range(2 * n):
        a = -math.pi / 2 + i * math.pi / n
        rr = r if i % 2 == 0 else r * creux
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    return pts


def details(D, nom):
    # ---- le drapeau : l'étoile blanche, la frange d'or le long du manche
    def drapeau():
        D.poly(etoile(39.6, 7.0, 2.6), 'reflet')
        D.trait([(35.6, 3.6), (35.6, 12.2)], .6, 'grelot')
    MR.inserer(D, 'Bras lointain', drapeau)

    # ---- les jambes : la salopette roulée au genou, les bas rayés
    def bas(gx, cx, m):
        def f():
            D.poly([(gx - 2.0, 51.6), (gx + 2.0, 51.6), (cx + 1.8, 57.2), (cx - 1.8, 57.2)], 'brasA')
            for y in (53.0, 55.2):
                D.trait([(gx - 2.2 - (y - 51.6) * .1, y), (gx + 2.2 - (y - 51.6) * .1, y)], 1.0, 'drapeau')
            D.poly([(gx - 2.5, 50.0), (gx + 2.5, 50.0), (gx + 2.4, 51.8), (gx - 2.4, 51.8)], m)     # le revers roulé
            D.trait([(gx - 2.3, 50.2), (gx + 2.3, 50.2)], .5, m + ':hi')
        return f
    MR.inserer(D, 'Jambe lointaine', bas(27.8, 27.4, 'jambeB'))
    MR.inserer(D, 'Jambe proche', bas(22.0, 21.4, 'jambeA'))
    # les chaussons repassent par-dessus les bas
    MR.inserer(D, 'Jambe lointaine', lambda: S_ch(D, 27.8, 58.4, 'piedB'))
    MR.inserer(D, 'Jambe proche', lambda: S_ch(D, 21.6, 58.6, 'piedA'))

    # ---- le corps : le col en pointes, le badge, le sifflet
    def corps():
        D.poly(E(30.2, 37.4, 1.6, 1.6, 12), 'drapeau')                                         # le badge
        D.poly(etoile(30.2, 37.4, 1.05, 5, .5), 'reflet')
        D.trait([(32.4, 44.0), (33.4, 49.4)], .8, 'manche')                                    # le marteau à la ceinture
        D.poly([(31.2, 43.0), (35.0, 42.4), (35.2, 44.2), (31.4, 44.8)], 'reflet')
        col = [(17.6, 31.0), (31.6, 30.8), (31.0, 32.6), (29.8, 34.6), (28.2, 32.8), (26.4, 34.8), (24.6, 33.0),
               (22.8, 35.0), (21.0, 33.0), (19.2, 34.8), (17.8, 32.8)]
        D.poly(col, 'revers')
        D.trait([(18.0, 31.4), (31.2, 31.2)], .5, 'revers:hi')
        D.poly([(24.8, 35.4), (26.8, 35.2), (26.9, 36.6), (24.9, 36.8)], 'grelot')              # le sifflet
    MR.inserer(D, 'Corps', corps)

    # ---- la tête : la pièce cousue sur le bonnet, le grelot plus gros
    def bonnet():
        D.poly([(18.6, 14.0), (22.4, 13.6), (22.8, 16.8), (19.0, 17.2)], 'gilet')
        D.poly(E(7.4, 21.0, 2.4, 2.4, 14), 'grelot')
        D.trait([(5.8, 21.4), (9.0, 21.4)], .45, 'grelot:deep')
    MR.inserer(D, 'Tête', bonnet)
    D.calque('Tête', 'Tête')
    for pts in ([(18.7, 14.2), (22.4, 13.8)], [(22.6, 13.8), (22.9, 16.8)], [(18.8, 14.2), (19.1, 17.0)],
                [(19.1, 17.0), (22.8, 16.7)]):
        tp(D, pts, .35, 'gilet:deep', ('gilet',))                                                # la pièce cousue
    tp(D, [(10.6, 12.6), (16.4, 11.4), (22.0, 12.8)], .4, 'bonnet:hi', ('bonnet',))           # le pli éclairé

    # ---- le bras proche : le poignet en pointes
    def poignet():
        D.poly([(16.4, 42.4), (21.4, 42.0), (21.0, 44.0), (20.0, 43.2), (19.0, 44.4), (18.0, 43.2), (16.8, 44.2)], 'revers')
    MR.inserer(D, 'Bras proche', poignet)
    D.calque('Bras proche', 'Bras proche')
    D.poly(E(19.4, 45.6, 2.0, 1.9), 'mainA')                                                    # le poing par-dessus
    D.trait([(18.4, 45.4), (20.4, 45.4)], .5, 'mainA:deep')
    return D


def S_ch(D, x, y, m):
    D.poly([(x - 2.2, y - 1.6), (x + 1.6, y - 1.8), (x + 4.0, y - .8), (x + 5.4, y - 2.6), (x + 6.0, y - 1.6),
            (x + 5.0, y + 1.2), (x - 2.4, y + 1.4)], m)
    D.trait([(x + 4.0, y - .8), (x + 5.4, y - 2.6)], .5, m + ':hi')
    D.poly(E(x + 5.8, y - 2.2, .7, .7, 8), 'grelot')                                           # le grelot du bout


S.bestiaire(sys.modules[__name__], 'lutin', 'boude', 'lutin_rc:64x80:boude', details,
            poids=.5, poids_tete=.7, contraste=1.45, ombre=.06, metal=('grelot', 'bouton'), doux=('reflet',))
