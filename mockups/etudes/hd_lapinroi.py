# -*- coding: utf-8 -*-
# LE LAPIN-ROI en 64x80 (16/12/2026) — le chef des lapins crétins du
# chapitre 3, jouable plus tard en versus. Même base que hd_lapin.py (refait
# le même jour sur SES images de référence) : la silhouette en quille, les
# oreilles en feuille dressées en V, les yeux ronds sur les côtés de la tête,
# le museau beige-rose, la tache du ventre, les petits pieds ronds ; le blanc,
# les ombres gris-bleu, le contour gris-mauve (jamais noir). Mais :
#   - plus GROS : un ventre bien plus large, la tête un peu plus grosse ;
#   - la COURONNE de travers : un rouleau de papier toilette peint en or,
#     découpé en dents, un rubis collé devant ;
#   - la CAPE rouge royale dans le dos, son col d'hermine moucheté ;
#   - le SCEPTRE : une ventouse de débouchage en or, tenue la coupe en l'air ;
#   - l'air SUFFISANT : les paupières tombées à mi-globe, un sourire en coin
#     sur le museau, deux petites dents ; le poing lointain sur la hanche.
# Deux poses du même design :
#   A · trône : planté, le sceptre au poing (celle qu'anime hd_anim_lapinroi.py) ;
#   B · ordre : il brandit le sceptre bien haut.
import math
from hd_formes import Dessin, ton, rotation, ellipse_pts, membre, direction, rendre
from hd_lapin import materiaux, ovale, feuille, oeil

ROUGE = ('#ff8a86', '#e2383e', '#b01e30', '#781226', '#3c0612')
OR = ('#fff4a8', '#f8cc3c', '#d89a1e', '#a26812', '#4c2c06')
MAT = materiaux(
    cape=ton(*ROUGE, seuils=(.24, .58, .84), groupe='cape'),
    hermine=ton('#ffffff', '#f6f4f0', '#dcd8d4', '#b4aeb0', '#6a6283', seuils=(.34, .7, .92), groupe='hermine'),
    moucheture=ton('#2a2232', '#2a2232', '#2a2232', '#2a2232', '#2a2232', separe=False),
    # les paupières du roi, un ton sous le blanc : bien lourdes, bien visibles
    paupiere=ton('#eef0f6', '#dde0ec', '#c6cadc', '#a6acc4', '#6a6283', seuils=(.3, .62, .9), groupe='paupiere'),
    **{'or': ton(*OR, seuils=(.24, .56, .84), groupe='couronne')},
    rubis=ton('#ffb0c0', '#f0284a', '#b8102e', '#800a20', '#40040e', separe=False),
    sceptre=ton(*OR, seuils=(.3, .6, .86), groupe='sceptre'),
    ventouse=ton(*OR, seuils=(.22, .54, .82), groupe='sceptre'),
)

EPAULE = {'A': (16.6, 40.6), 'B': (35.0, 40.2)}
POSES = {
    # bras : coude, main ; le sceptre : la main, le haut de la tige (sous la ventouse)
    'trone': dict(brasA=[(12.6, 43.6), (12.4, 47.0)], brasB=[(39.0, 44.2), (36.8, 48.0)],
                  sceptre=((12.4, 47.0), (12.4, 25.6))),
    'ordre': dict(brasA=[(12.4, 36.4), (12.0, 31.0)], brasB=[(39.0, 44.2), (36.8, 48.0)],
                  sceptre=((12.0, 31.0), (14.6, 11.0))),
}


def dessin(nom='trone', bras_visibles=True):
    P = POSES[nom]
    D = Dessin(MAT)

    def bras(cote, m):
        if not bras_visibles: return
        pts = [EPAULE[cote]] + P['bras' + cote]
        x, y = membre(D, pts, (4.2, 3.8), m)
        a = direction(pts[-2], pts[-1])
        D.poly(ellipse_pts(x + math.cos(a) * .4, y + math.sin(a) * .4, 2.4, 2.2), m)

    # ---- tout au fond : la cape, qui tombe dans le dos jusqu'au sol
    D.calque('Cape', 'Cape')
    D.poly([(16.0, 36.4), (32.0, 36.4), (29.0, 44.0), (21.0, 53.0), (14.6, 59.9), (5.0, 59.9),
            (7.4, 51.0), (10.4, 43.0), (13.0, 38.6)], 'cape')
    # ---- les oreilles en V
    D.calque('Oreille lointaine', 'Oreille lointaine')
    feuille(D, (30.0, 19.4), (36.4, 3.8), 6.4, 'oreilleB', 'creuxB')
    D.calque('Oreille proche', 'Oreille proche')
    feuille(D, (20.6, 19.8), (13.6, 2.6), 7.2, 'oreilleA', 'creuxA')
    # ---- les petits pieds ronds
    D.calque('Jambe lointaine', 'Jambe lointaine')
    D.poly(ellipse_pts(31.4, 58.2, 3.8, 1.9), 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    D.poly(ellipse_pts(21.0, 58.4, 4.0, 2.0), 'piedA')
    # ---- le gros ventre, la tache
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.6, 47.0, 12.4, 11.0), 'corps')
    D.poly([(17.8, 31.6), (33.0, 31.6), (32.4, 36.4), (37.4, 42.4), (13.8, 42.4), (18.6, 36.4)], 'corps')
    D.poly(ellipse_pts(27.8, 49.6, 6.0, 6.4), 'tache')
    if bras_visibles:
        D.calque('Bras lointain', 'Bras lointain')
    bras('B', 'brasB')
    # ---- la tête, plus grosse
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.4, 26.0, 9.0, 9.6), 'corps')
    oeil(D, 32.6, 23.4, 2.7, (-.3, .5), 'oeilB', lourde=.56)
    oeil(D, 17.4, 24.0, 3.2, (.6, .5), 'oeilA', lourde=.56)
    D.poly(ovale(27.0, 30.6, 5.0, 4.1, -4), 'museau')
    # le sourire en coin, deux petites dents
    D.trait([(24.2, 31.0), (27.4, 31.8), (30.4, 31.0), (31.8, 29.6)], .7, 'bouche')
    D.rect(26.2, 31.9, 27.1, 32.9, 'dents')
    D.rect(27.4, 31.9, 28.3, 32.8, 'dents')
    # ---- la couronne de travers : le rouleau de papier toilette peint en or
    R = rotation((25.8, 17.4), 13)
    dents = [(21.6, 17.6), (21.6, 12.4), (22.6, 9.8), (23.6, 12.4), (25.0, 9.2), (26.2, 12.4), (27.4, 9.2),
             (28.6, 12.4), (29.8, 9.8), (30.2, 12.4), (30.2, 17.6), (25.8, 18.6)]
    D.poly([R(p) for p in dents], 'or')
    D.trait([R((21.8, 16.0)), R((30.0, 16.0))], .8, 'or:hi')               # le bord du carton
    D.poly([R(p) for p in ellipse_pts(26.0, 15.0, 1.2, 1.3)], 'rubis')
    # ---- le col d'hermine, moucheté, devant le cou
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.6, 37.6, 10.2, 2.7), 'hermine')
    for mx, my in ((17.6, 37.8), (21.8, 38.8), (26.4, 39.0), (30.8, 38.6), (34.0, 37.6)):
        D.rect(mx - .35, my - .6, mx + .35, my + .5, 'moucheture')
    # ---- le sceptre : une ventouse en or, la coupe en l'air
    if bras_visibles:
        (mx, my), (hx, hy) = P['sceptre']
        a = math.atan2(hy - my, hx - mx)
        ux, uy = math.cos(a), math.sin(a)
        nx, ny = -uy, ux
        D.calque('Sceptre', 'Bras proche')
        bas = (mx - ux * 10.4, my - uy * 10.4)
        D.trait([bas, (hx, hy)], 1.4, 'sceptre')
        D.poly(ellipse_pts(bas[0], bas[1], 1.1, 1.1), 'sceptre')            # le pommeau
        cx, cy = hx + ux * 3.4, hy + uy * 3.4
        D.poly([(cx + nx * 4.6 * math.cos(t) - ux * 3.6 * math.sin(t), cy + ny * 4.6 * math.cos(t) - uy * 3.6 * math.sin(t))
                for t in [math.pi * k / 16 for k in range(17)]], 'ventouse')
        D.poly(ellipse_pts(cx, cy, 4.6, 1.3), 'ventouse')
        D.poly(ellipse_pts(cx, cy - .1, 3.6, .8), 'ventouse:deep')       # le creux de la coupe
        D.calque('Bras proche', 'Bras proche')
    bras('A', 'brasA')
    return D


# une partie par pièce du squelette (hd_anim_lapinroi.py les découpe telles quelles)
PARTIES = ['Cape', 'Oreille lointaine', 'Oreille proche', 'Jambe lointaine', 'Jambe proche', 'Corps',
           'Bras lointain', 'Tête', 'Bras proche']


def rendu(nom='trone'):
    return rendre(dessin(nom), PARTIES)


def sans_bras(nom='trone'):
    return rendre(dessin(nom, False), [p for p in PARTIES if not p.startswith('Bras')])


def tous():
    return {'lapinroi:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
