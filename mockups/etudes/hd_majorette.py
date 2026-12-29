# -*- coding: utf-8 -*-
# LA MAJORETTE-ROBOT de la parade de Kael (ch. 10), petit ennemi : une poupée
# mécanique. Masque de porcelaine au sourire peint (mâchoire de pantin), yeux
# creux où brûle une lueur violette ; shako noir et or à plumet violet ; veste
# noire à brandebourgs ; jupe de lames violettes ; longues jambes de porcelaine
# à genou de laiton ; une tresse d'argent, comme les cheveux de Kael ; et le
# bâton, qu'elle fait tourner. Repère 64 x 80, sol en y = 80, tournée à droite.
#   py hd_majorette.py sortie.png
import math, sys
from hd_giga_sculpt import courbe, clamp
from hd_flowser_boss import Sculpture

TOILE = (64, 80, 0, 0)
RAMPES = {
    'noir': ['#05040a', '#0f0d1a', '#1b182b', '#2a2640', '#3e395a', '#5b5580', '#8780ac', '#bdb7dc'],
    'violet': ['#12062a', '#260d4e', '#401878', '#5f2aa8', '#8446d6', '#ab74f0', '#d2a8ff', '#f0deff'],
    'or': ['#26100c', '#58300f', '#94601a', '#cc922a', '#f2c44c', '#ffe690', '#fffbd8'],
    'argent': ['#141626', '#2b3048', '#4b5472', '#7480a0', '#a2aeca', '#cdd6ea', '#eef3fc', '#ffffff'],
    'marbre': ['#1d1a34', '#3c3a5e', '#646690', '#9098b8', '#b9c2d8', '#d9e0ee', '#f2f6fc', '#ffffff'],
    'rose': ['#7a2050', '#c84a80', '#f08cb0'],
    'lum': ['#1c0638', '#4a10a0', '#8a2cf0', '#c070ff', '#ecc4ff', '#ffffff'],
}
EP_L, CO_L, MA_L = (37.5, 37.6), (45.0, 42.4), (49.4, 34.4)
EP_P, CO_P, MA_P = (26.4, 38.2), (18.8, 45.0), (26.0, 51.2)
CUI_L, GEN_L, CHE_L = (36.0, 54), (37.6, 65), (37.2, 75)
CUI_P, GEN_P, CHE_P = (29.4, 54), (28.6, 65.4), (27.8, 75.6)
FACE = {'b': ('noir', 1), 'k': ('lum', 0), 'v': ('lum', 2), 'w': ('lum', 3), 'L': ('lum', 5), 'r': ('rose', 0), 'R': ('rose', 1), 'P': ('rose', 2), 'o': ('or', 3), 'O': ('or', 4)}
MASQUE = ['O444433333221', 'O776bb6655b32', 'O77kvkk65kv32', 'O77kLvk65kL32', 'oPR7vk6654v2.', '.oPR6w76543w.', '.o7r666554r2.', '.o65rrrrrr32.', '..o652665242.', '..o552555232.', '...o4554432..', '.....33322...']
ANG_BATON, L_BATON = -62, 13.6


def baton(S, x, y, ang, z=60):
    """Le bâton, tenu par le milieu : une tige d'argent, deux boules d'or."""
    r = math.radians(ang); c, s = math.cos(r), math.sin(r); a, b = L_BATON, L_BATON - 2.4
    S.tube([(x - c * b, y - s * b, .95), (x + c * a, y + s * a, .95)], z, 'argent', spec=.4, dz=1)
    S.boule(x + c * a, y + s * a, 2.7, 2.7, z + 2, 'or', dz=2.4, spec=.8, amb=.2); S.boule(x - c * b, y - s * b, 1.9, 1.9, z + 2, 'or', dz=2, spec=.7, amb=.2)


def jambe(S, C, G, H, z, k):
    """Cuisse et mollet de porcelaine sculptés, genou de laiton, botte noire à revers d'or."""
    S.tube([(C[0], C[1], 4.3 * k), ((C[0] + G[0]) / 2 + .3, (C[1] + G[1]) / 2, 3.7 * k), (G[0], G[1] - 1.6, 2.5 * k)], z, 'marbre', dz=4, amb=.12, spec=.25)
    S.tube([(G[0], G[1] + 1.0, 2.5 * k), (G[0] - .5, G[1] + 4.2, 3.2 * k), (H[0] + .2, H[1] - 1, 2.2 * k), (H[0], H[1] + 1.6, 2.4 * k)], z + 1, 'noir', dz=3.4, spec=.5, amb=.10)
    S.plaque([(G[0] - 3.2 * k, G[1] + 1.4), (G[0] + 3.0 * k, G[1] + 1.4), (G[0] + 2.6 * k, G[1] + 3.6), (G[0] + .2, G[1] + 4.8), (G[0] - 2.8 * k, G[1] + 3.6)], z + 5, 'or', biseau=1.2, spec=.4)
    S.boule(G[0] + .2, G[1] - .4, 2.2 * k, 2.0 * k, z + 5, 'or', dz=2, spec=.7)
    S.plaque(courbe([(H[0] - 2.8, H[1] + .4), (H[0] + 2.2, H[1] + .2), (H[0] + 6.0, H[1] + 2.2), (H[0] + 6.6, H[1] + 3.6), (H[0] - 2.6, H[1] + 3.8)]), z + 3, 'noir', biseau=1.8, spec=.5)
    S.ligne([(H[0] - 2.6, H[1] + 3.6), (H[0] + 6.2, H[1] + 3.6)], 'or', .2, z=z + 9)


def dessin(sans=()):
    W, H, ox, oy = TOILE; S = Sculpture(W, H, ox, oy, RAMPES); S.sans = set(sans); S.brillant = {'or': .3, 'noir': .2, 'argent': .25}
    S.calque = 'Tresse'                                       # la tresse d'argent, nouée d'or
    for i, (x, y, r) in enumerate(((22.6, 27, 3.0), (20.2, 31, 3.2), (18.2, 35.4, 3.1), (17.4, 39.4, 2.6))):
        S.boule(x + (.5 if i % 2 else -.5), y, r, 2.9, -20 + i, 'argent', ang=28 if i % 2 else -34, dz=2.4, spec=.2)
    S.tube([(16.0, 42.2, 1.1), (19.0, 42.2, 1.1)], -12, 'or', dz=1); S.pointe((15.8, 42.8), (19.0, 42.8), (14.6, 48.4), -13, 'argent', dz=1.4)
    S.calque = 'Jambe lointaine'; jambe(S, CUI_L, GEN_L, CHE_L, -12, .94)
    S.calque = 'Bras lointain'
    S.tube([(*EP_L, 3.0), (*CO_L, 2.3)], -6, 'noir', dz=2.6, spec=.2); S.tube([(*CO_L, 2.3), (MA_L[0] - .6, MA_L[1] + 1.8, 1.9)], -4, 'marbre', dz=2.2, amb=.12)
    S.boule(*CO_L, 2.0, 2.0, -1, 'or', dz=1.6, spec=.6); S.plaque([(45.8, 38.2), (49.6, 40.0), (50.6, 37.4), (47.0, 35.8)], 1, 'noir', biseau=1); S.ligne([(47.0, 35.8), (50.4, 37.4)], 'or', .7, z=4)
    S.calque = 'Baton'; baton(S, *MA_L, ANG_BATON, 4)
    S.calque = 'Bras lointain'; S.boule(MA_L[0], MA_L[1], 2.5, 2.3, 12, 'marbre', dz=2, amb=.16)
    for k in (-1, 0, 1): S.ton([(MA_L[0] + .4, MA_L[1] + k * 1.5 - .4), (MA_L[0] + 2.2, MA_L[1] + k * 1.5 - .8)], -.9, ep=.4)
    # ------------------------------------------------ le corps : veste cintrée, brandebourgs, jupe de lames
    S.calque = 'Corps'
    S.tube([(31.8, 30, 2.4), (32, 36, 2.6)], -4, 'noir', dz=2); S.tube([(29.2, 34.2, 1.0), (34.8, 34.2, 1.0)], 6, 'or', dz=1)
    S.plaque(courbe([(26.0, 35.4), (32, 34.8), (38.4, 35.4), (40.4, 39), (39.0, 43.4), (36.8, 47.6), (37.2, 50.4), (27.4, 50.6), (27.6, 47), (25.2, 42.6), (24.4, 38.4)]), 0, 'noir', biseau=5.5, bombe=(-.12, -.10), spec=.25, amb=.12)
    S.boule(35.0, 41.0, 4.6, 3.5, 3, 'noir', ang=-8, dz=3.6, spec=.25, amb=.12)
    S.plaque([(31.8, 36.4), (36.2, 36.2), (35.6, 48.6), (32.0, 48.8)], 6.6, 'violet', biseau=1.4, amb=.12)
    for k, y in enumerate((38.2, 41.0, 43.8, 46.6)):
        w = (4.6, 4.8, 3.9, 3.2)[k]; S.ligne([(34 - w, y + .5), (34, y), (34 + w * .95, y - .1)], 'or', .74, z=11); S.px(34 - w, y + .5, 'or', .95, z=12); S.px(34 + w * .9, y - .1, 'or', .98, z=12); S.px(33.6, y, 'or', .98, z=12)
    for i, (x0, x1, b0, b1, y) in enumerate(((25.6, 28.6, 20.2, 25.4, 57.4), (28.0, 31.0, 24.6, 29.6, 59.4), (30.4, 33.6, 29.0, 34.2, 60.4), (33.0, 36.2, 33.6, 38.8, 60.0), (35.6, 38.4, 38.0, 43.4, 58.2))):
        S.plaque([(x0, 49.6), (x1, 49.6), (b1, y - 1), ((b0 + b1) / 2, y + 1.2), (b0, y - .6)], 4 + (2.4, 3.6, 4.6, 3.8, 2.6)[i], 'violet', biseau=2.0, bombe=((-.35, -.2, -.05, .1, .3)[i], 0), spec=.2, amb=.10)
        S.ligne([(b0 + .6, y - .8), ((b0 + b1) / 2, y + .7), (b1 - .6, y - 1.2)], 'or', .62 if i < 3 else .45, z=11)
    S.tube([(26.6, 49.8, 1.5), (32, 50.8, 1.5), (37.8, 49.6, 1.4)], 9, 'or', dz=1.4, spec=.5); S.boule(33.6, 50.6, 2.1, 2.1, 12, 'or', dz=1.4, spec=.6); S.px(33.4, 50.4, 'lum', .7, z=20)
    # ------------------------------------------------ la tête
    S.calque = 'Tete'
    S.boule(29.6, 23.6, 7.0, 6.6, 2, 'argent', dz=6)                                              # les cheveux tirés
    S.plaque([(24.6, 21.6), (28.6, 20.6), (28.2, 25.4), (26.4, 28.8), (24.2, 26)], 12, 'argent', biseau=1.6, bombe=(-.1, 0))
    for y, r in enumerate(MASQUE):                                                                   # le masque de porcelaine, posé au pixel
        for x, c in enumerate(r):
            if c == '.': continue
            m, k = ('marbre', int(c)) if c.isdigit() else FACE[c]; S.px(28.5 + x, 22.5 + y, m, (k + .5) / len(RAMPES[m]), z=31)
    # le shako
    S.plaque([(25.6, 20.6), (24.4, 10.0), (31, 8.8), (39.6, 9.6), (39.8, 19.8), (33, 20.8)], 16, 'noir', biseau=5, bombe=(-.08, 0), spec=.35, amb=.12)
    S.tube([(24.8, 10.2, 1.2), (32, 11.0, 1.3), (39.4, 9.8, 1.2)], 24, 'or', dz=1.4, spec=.5); S.tube([(25.6, 19.2, 1.4), (33, 20.2, 1.5), (40.2, 18.8, 1.3)], 24, 'or', dz=1.4, spec=.5)
    S.plaque(courbe([(30.4, 20.6), (36, 21.0), (41.0, 19.6), (44.4, 21.4), (40.6, 22.6), (34, 22.6)]), 28, 'noir', biseau=1.3, spec=.7)
    S.plaque([(35.2, 12.0), (38.0, 15.0), (35.2, 18.6), (32.4, 15.0)], 26, 'or', biseau=1.6, spec=.5); S.disque_lum(35.2, 15.2, 1.7, 1.1, 40, 'lum', .6); S.px(35.2, 15.2, 'lum', 0, z=42)
    S.calque = 'Plumet'
    S.boule(34.6, 9.2, 1.8, 1.4, 34, 'or', dz=1.4, spec=.6)
    for i, (a, L, w) in enumerate(((-104, 7.0, 2.2), (-140, 7.6, 2.3), (-122, 9.0, 2.6))):
        r = math.radians(a); x, y = 34.4, 8.8; S.tube([(x, y, 1.4), (x + math.cos(r) * L * .55, y + math.sin(r) * L * .55, w), (x + math.cos(r) * L - 1.6, max(1.2, y + math.sin(r) * L * .72), .7)], 30 + i, 'violet', dz=2, spec=.15, amb=.14)
    # ------------------------------------------------ la jambe et le bras proches
    S.calque = 'Jambe proche'; jambe(S, CUI_P, GEN_P, CHE_P, 0, 1.0)
    S.calque = 'Bras proche'
    S.tube([(*EP_P, 3.2), (*CO_P, 2.5)], 14, 'noir', dz=2.8, spec=.25, amb=.12); S.tube([(CO_P[0] + .4, CO_P[1] + .4, 2.5), (MA_P[0] - 1, MA_P[1] - .6, 2.0)], 17, 'marbre', dz=2.4, amb=.14)
    S.boule(*CO_P, 2.2, 2.2, 20, 'or', dz=1.8, spec=.7); S.plaque([(21.6, 47.2), (24.4, 49.6), (22.8, 52.0), (19.8, 49.4)], 21, 'noir', biseau=1); S.ligne([(24.2, 49.6), (22.8, 51.8)], 'or', .7, z=25)
    S.boule(*MA_P, 2.6, 2.2, 22, 'marbre', ang=20, dz=2, amb=.18); S.ton([(26.2, 50.6), (28, 51.4)], -1, ep=.4)
    S.plaque(courbe([(22.4, 37.4), (25.4, 34.6), (29.0, 35.0), (30.2, 37.2), (26.6, 38.4), (22.8, 40.0)]), 24, 'or', biseau=1.8, spec=.4)      # l'épaulette et ses franges
    for i, x in enumerate((22.8, 24.6, 26.4, 28.2)): S.tube([(x, 38.6 - .5 * i, .7), (x - .3, 41.4 - .5 * i, .6)], 23, 'or', dz=.6)
    return S.rendu(plafond=66, doux=(1, .3, ('marbre',)))


def tige(ang):
    """Le bâton seul à cet angle, en { (dx, dy): couleur } autour de la main."""
    S = Sculpture(40, 40, 20, 20, RAMPES); S.brillant = {'or': .3, 'argent': .25}; baton(S, .0, .0, ang); d = S.rendu(plafond=66)
    return {(x - 20, y - 20): d['pal'][c] for y, r in enumerate(d['rows']) for x, c in enumerate(r) if c != '.'}


if __name__ == '__main__':
    from PIL import Image
    d = dessin(); im = Image.new('RGB', (64, 80), (58, 66, 58))
    for y, r in enumerate(d['rows']):
        for x, c in enumerate(r):
            if c != '.': h = d['pal'][c]; im.putpixel((x, y), tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)))
    k = Image.new('RGB', (64 * 12 + 140, 960), (58, 66, 58)); k.paste(im.resize((768, 960), 0), (0, 0)); k.paste(im.resize((128, 160), 0), (772, 700)); k.save(sys.argv[1]); print(len(d['pal']), 'couleurs')
