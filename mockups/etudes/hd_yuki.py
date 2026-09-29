# -*- coding: utf-8 -*-
# YUKI en 64x80 — chara-design à partir de zéro (29/09/2026), d'après ses
# images : loup blanc anthropomorphe très musclé, doudoune noire sans
# manches OUVERTE sur les abdos (le kanji 雪 sur la poitrine), pendentif-croc,
# ceinture noire à boucle, gueule qui gronde (rouge, crocs), oreilles roses
# dedans, œil bleu glacé, griffes rouges, pattes de loup (genou vers
# l'arrière), grosse queue touffue.
#
# Ses retours sur le premier jet :
#   - trois poses : « une plus animale, une fighter, une autre au choix » ;
#   - on voyait mal les yeux et le visage, et les abdos ;
#   - « la largeur de ses bras doit être la même que ses jambes, vu que ce
#     sont des pattes ».
# Il a préféré le LOOK de la v1 (hd_yuki_v1.py, gardé tel quel dans
# l'éditeur) : « la v1 était moins pire, plus propre ». Les trois poses
# reprennent donc sa tête, son œil fendu, sa gueule et ses gros poings à
# griffes rouges (« on ne voyait plus les mains ») ; seuls restent de la v2
# la tablette d'abdos (« c'est bien, mais trop haut » : descendue) et les
# bras aussi épais que les jambes.
# Chaque pose est DESSINÉE, pas tournée : le buste se place (décalage et
# inclinaison autour des hanches), la tête le suit, et chaque membre est une
# chaîne d'articulations. Le visage et les abdos sont posés au pixel.
# Repère : 48 x 60 unités, le sol en y = 60 ; il regarde vers la droite.
import math
from hd_design import Dessin


def ton(hi, base, shade, deep, out, **k):
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out}; d.update(k); return d


FOURRURE = ('#ffffff', '#e8edf4', '#bec8d6', '#8f9cb2', '#4c586e')
DOUDOUNE = ('#62666f', '#34363e', '#23252b', '#16171b', '#060608')
MAT = {
    'queue':   ton(*FOURRURE, seuils=(.3, .6, .86), groupe='queue'),
    'jambeA':  ton(*FOURRURE, groupe='jambeA'), 'jambeB': ton(*FOURRURE, groupe='jambeB'),
    'corps':   ton(*FOURRURE, seuils=(.28, .6, .86), groupe='corps'),
    'brasA':   ton(*FOURRURE, groupe='brasA'), 'brasB': ton(*FOURRURE, groupe='brasB'),
    'tete':    ton(*FOURRURE, seuils=(.26, .58, .84), groupe='tete'),
    'crin':    ton(*FOURRURE, seuils=(.3, .6, .86), groupe='crin'),
    'doud':    ton(*DOUDOUNE, seuils=(.2, .5, .8), groupe='doudoune'),
    'ceint':   ton('#3a3a40', '#1e1e22', '#161618', '#0e0e10', '#040405', groupe='ceinture'),
    'boucle':  ton('#f4f6fa', '#c2c8d2', '#8e96a4', '#5c6470', '#2c3038', separe=False),
    'rose':    ton('#f6c4cc', '#e6a0aa', '#c07882', '#8a4c56', '#4a2028', separe=False),
    'gueule':  ton('#e05060', '#b82838', '#8a1626', '#5a0a16', '#2a0408', separe=False),
    'croc':    ton('#ffffff', '#f2f2ea', '#d6d6c8', '#aaaa9a', '#6a6a5c', separe=False),
    'truffe':  ton('#4a4e58', '#24262c', '#18191d', '#101114', '#050506', separe=False),
    'oeil':    ton('#d8f2ff', '#8fd0ff', '#4a9ad8', '#1e5a90', '#0a2440', separe=False),
    'mainA':   ton(*FOURRURE, seuils=(.3, .64, .88), groupe='mainA'),
    'mainB':   ton(*FOURRURE, seuils=(.3, .64, .88), groupe='mainB'),
    'griffe':  ton('#ff6a6a', '#c8202c', '#8a1018', '#5a080e', '#2a0206', separe=False),
    'pendant': ton('#ffffff', '#e8e8e0', '#b8b8ac', '#8a8a7e', '#4a4a40', separe=False),
    'cordon':  ton('#8a8f99', '#6a6f78', '#4a4e56', '#34373d', '#1a1c20', separe=False),
}
# L'épaisseur des membres, segment par segment : la MÊME pour les bras et les
# jambes (ce sont des pattes) — haut, bas, puis le métatarse des jambes.
EP = (7.2, 5.2, 3.4)
# Les attaches, dans le repère du buste au repos.
EPAULE = {'A': (16.2, 25.4), 'B': (34.2, 25.4)}
HANCHE = {'A': (21.4, 40.0), 'B': (28.2, 40.0)}
COU = (25.6, 20.4)
PIVOT = (25.0, 40.4)          # le buste s'incline autour des hanches


# ---------------------------------------------------------------------------
# LES POSES. rot : l'inclinaison du buste (degrés, + = penché en avant) ;
# tx/ty : son décalage ; hx/hy : la tête en plus du buste.
# bras : coude, patte (l'épaule suit le buste) ; jambe : genou, jarret, patte.
# gA/gB : vers où pointent les griffes des pattes avant (0 = devant, 90 = sol).
# ---------------------------------------------------------------------------
POSES = {
    # A · l'animal : ramassé, penché, prêt à bondir, les griffes vers le sol
    'animal': dict(rot=16, tx=-1.8, ty=5.0, hx=.4, hy=2.2,
                   brasA=[(14.8, 39.4), (21.0, 46.6)], gA=90,
                   brasB=[(41.4, 36.8), (42.2, 45.0)], gB=90,
                   jambeA=[(26.2, 49.6), (18.6, 53.6), (20.0, 58.6)],
                   jambeB=[(34.0, 49.2), (27.0, 53.6), (29.6, 58.6)]),
    # B · le fighter : garde de boxe, un poing au menton, l'autre devant
    'fighter': dict(rot=4, tx=0, ty=1.0, hx=.4, hy=.4,
                    brasA=[(14.2, 33.6), (21.4, 28.6)], gA=10,
                    brasB=[(38.6, 31.2), (41.0, 24.8)], gB=0,
                    jambeA=[(22.6, 46.6), (18.2, 52.8), (19.6, 58.6)],
                    jambeB=[(33.0, 46.0), (29.2, 52.6), (31.8, 58.6)]),
    # C · la frime : double biceps, les pattes serrées au-dessus des épaules
    'biceps': dict(rot=0, tx=0, ty=0, hx=0, hy=0,
                   brasA=[(9.4, 26.6), (10.6, 18.8)], gA=0,
                   brasB=[(41.8, 28.6), (42.0, 22.4)], gB=0,
                   jambeA=[(21.8, 46.8), (17.8, 52.8), (19.0, 58.6)],
                   jambeB=[(31.8, 46.6), (29.2, 52.8), (31.8, 58.6)]),
}


def buste(P):
    """La transformation du buste : inclinaison autour des hanches, puis décalage."""
    a = math.radians(P['rot'])
    c, s = math.cos(a), math.sin(a)
    def T(pt):
        x, y = pt[0] - PIVOT[0], pt[1] - PIVOT[1]
        return (PIVOT[0] + x * c - y * s + P['tx'], PIVOT[1] + x * s + y * c + P['ty'])
    return T


def membre(D, pts, mat):
    for i in range(len(pts) - 1):
        D.trait([pts[i], pts[i + 1]], EP[min(i, 2)], mat)
    return pts[-1]


def patte_avant(D, x, y, direction, mat):
    """La patte au bout du bras : un gros poing rond, quatre griffes rouges."""
    D.ellipse(x, y, 3.1, 2.7, mat)
    a = math.radians(direction)
    n = (-math.sin(a), math.cos(a))                     # en travers de la patte
    for k in (-1.5, -.5, .5, 1.5):                        # espacées comme sur la v1
        x0 = x + math.cos(a) * 2.0 + n[0] * k * 1.4
        y0 = y + math.sin(a) * 2.0 + n[1] * k * 1.4
        D.trait([(x0, y0), (x0 + math.cos(a) * 1.8, y0 + math.sin(a) * 1.8)], .7, 'griffe')


def patte_arriere(D, x, y, mat):
    """La patte au sol : longue, les griffes devant."""
    D.ellipse(x + 1.6, 58.6, 3.8, 1.6, mat)
    for dx in (0, 1.3, 2.4):
        D.trait([(x + 3.0 + dx, 59.0), (x + 3.8 + dx, 59.9)], .6, 'griffe')


def dessin(nom='fighter'):
    P = POSES[nom]
    T = buste(P)
    Tl = lambda pts: [T(p) for p in pts]
    cx, cy = T(COU)
    ox, oy = cx - COU[0] + P['hx'], cy - COU[1] + P['hy']      # la tête suit le cou
    H = lambda pts: [(x + ox, y + oy) for x, y in pts]
    px = lambda u: int(round(u * 4 / 3))
    D = Dessin(MAT)

    # ---- 1. la queue, grosse et touffue
    D.calque('Queue', 'Queue')
    for qx, qy, rx, ry in ((15.5, 40.5, 4.0, 3.4), (11.4, 43.4, 4.2, 3.6), (7.6, 42.2, 3.6, 3.2), (5.4, 39.0, 2.8, 2.8),
                           (4.6, 36.4, 1.8, 2.0)):
        D.ellipse(qx + P['tx'] * .6, qy + P['ty'] * .7, rx, ry, 'queue')

    # ---- 2. les pattes arrière (digitigrades)
    D.calque('Jambe lointaine', 'Jambes')
    x, y = membre(D, [T(HANCHE['B'])] + P['jambeB'], 'jambeB'); patte_arriere(D, x, y, 'jambeB')
    D.calque('Jambe proche', 'Jambes')
    x, y = membre(D, [T(HANCHE['A'])] + P['jambeA'], 'jambeA'); patte_arriere(D, x, y, 'jambeA')
    # le bras lointain, derrière le buste
    D.calque('Bras lointain', 'Bras')
    x, y = membre(D, [T(EPAULE['B'])] + P['brasB'], 'brasB'); patte_avant(D, x, y, P['gB'], 'mainB')

    # ---- 3. le corps, la doudoune, la ceinture, le pendentif
    D.calque('Corps', 'Torse')
    D.poly(Tl([(13.6, 25.0), (18.8, 21.6), (30.6, 21.6), (36.6, 25.0), (35.2, 31.0), (31.4, 36.4), (30.0, 40.6),
               (19.8, 40.8), (18.2, 36.4), (14.6, 31.0)]), 'corps')
    D.calque('Doudoune', 'Torse')
    D.poly(Tl([(14.0, 24.4), (19.8, 21.6), (22.4, 22.4), (23.0, 28.6), (22.2, 34.6), (21.8, 40.2), (18.0, 40.4),
               (15.4, 34.0), (14.4, 29.0)]), 'doud')
    D.poly(Tl([(30.4, 22.0), (35.8, 24.2), (35.8, 29.6), (34.2, 35.4), (32.4, 39.6), (31.4, 39.4), (32.2, 34.0),
               (32.4, 28.4), (31.2, 24.8)]), 'doud')
    for yy in (26.0, 29.4, 32.8, 36.2):
        D.trait(Tl([(14.6, yy), (22.4, yy + .3)]), .4, 'doud:deep')
        D.trait(Tl([(32.2, yy + .3), (35.4, yy)]), .4, 'doud:deep')
    D.poly(Tl([(19.6, 20.2), (23.2, 19.8), (23.8, 23.2), (20.4, 23.8)]), 'doud')
    D.poly(Tl([(29.6, 19.8), (32.6, 20.4), (32.2, 23.4), (29.4, 23.0)]), 'doud')
    D.calque('Ceinture', 'Torse')
    D.poly(Tl([(19.4, 38.8), (30.4, 38.6), (30.2, 40.6), (19.6, 40.8)]), 'ceint')
    D.poly(Tl([(24.4, 38.9), (26.6, 38.9), (26.6, 40.5), (24.4, 40.5)]), 'boucle')
    D.calque('Pendentif', 'Torse')
    D.trait(Tl([(23.8, 22.6), (26.4, 26.0), (29.4, 22.4)]), .3, 'cordon')
    D.poly(Tl([(25.6, 25.8), (27.2, 25.8), (26.4, 28.4)]), 'pendant')
    # les abdos, une vraie tablette de six, et le bas des pectoraux
    D.calque('Corps', 'Torse')
    ax, ay = T((23.4, 31.0))
    D.motif(64, px(ax), px(ay), [
        "ddddd.dddd",
        "hhbbsdhhbs",
        "hbbssdhbbs",
        ".sssd.sssd",
        "hhbbsdhhbs",
        "hbbssdhbbs",
        ".sssd.sssd",
        "hhbbsdhhbs",
        "hbbssdhbbs",
        ".dddd.ddd.",
    ], {'h': 'corps:hi', 'b': 'corps:base', 's': 'corps:shade', 'd': 'corps:deep'}, sur=('corps',))
    # le 雪 sur la doudoune, au pixel
    D.calque('Doudoune', 'Torse')
    kx, ky = T((18.0, 24.75))
    D.motif(64, px(kx), px(ky), [
        "wwwww",
        "w.w.w",
        ".....",
        "wwww.",
        "...w.",
        "wwww.",
        "...w.",
        "wwww.",
    ], {'w': 'boucle:hi'}, sur=('doud',))

    # ---- 4. la tête de la v1 : museau épais, gueule qui gronde, œil fendu
    D.calque('Crinière', 'Tête')
    D.ellipse(25.2 + ox, 20.0 + oy, 5.6, 3.4, 'crin')
    D.poly(H([(20.2, 19.2), (18.8, 21.8), (21.2, 21.0), (20.8, 23.2), (23.0, 21.6)]), 'crin')
    D.calque('Tête', 'Tête')
    D.ellipse(26.2 + ox, 13.6 + oy, 5.2, 4.8, 'tete')
    D.poly(H([(27.6, 10.4), (34.2, 12.0), (38.2, 13.8), (38.4, 15.8), (33.4, 16.2), (28.4, 17.4)]), 'tete')
    D.poly(H([(28.4, 17.0), (33.6, 17.4), (36.8, 18.0), (36.2, 19.6), (31.0, 20.2), (27.8, 19.2)]), 'tete')
    D.poly(H([(21.6, 14.6), (19.6, 18.4), (22.8, 17.4), (22.0, 19.8), (25.0, 17.6)]), 'tete')
    D.calque('Oreilles', 'Tête')
    D.poly(H([(21.8, 11.2), (22.2, 3.8), (26.0, 9.4)]), 'tete')
    D.poly(H([(22.6, 9.8), (22.8, 5.6), (24.8, 9.2)]), 'rose')
    D.poly(H([(26.0, 9.6), (28.8, 3.4), (30.4, 10.4)]), 'tete')
    D.poly(H([(27.2, 9.2), (28.8, 5.2), (29.6, 9.6)]), 'rose')
    D.calque('Visage', 'Tête')
    D.poly(H([(30.2, 16.2), (36.0, 16.4), (35.2, 17.6), (30.6, 17.8)]), 'gueule')
    for cx_ in (31.0, 32.6, 34.2):
        D.poly(H([(cx_, 16.1), (cx_ + .9, 16.1), (cx_ + .45, 17.3)]), 'croc')
    D.poly(H([(31.8, 17.8), (32.6, 17.8), (32.2, 16.8)]), 'croc')
    D.ellipse(37.8 + ox, 14.4 + oy, 1.1, .95, 'truffe')
    D.poly(H([(28.2, 12.6), (30.6, 12.0), (30.2, 13.4), (28.4, 13.6)]), 'oeil')
    D.trait(H([(27.8, 11.8), (31.0, 11.0)]), .5, 'tete:deep')

    # ---- 5. les bras : aussi épais que les jambes, de vraies pattes
    D.calque('Bras proche', 'Bras')
    x, y = membre(D, [T(EPAULE['A'])] + P['brasA'], 'brasA'); patte_avant(D, x, y, P['gA'], 'mainA')
    return D


PARTIES = ['Queue', 'Jambes', 'Bras', 'Torse', 'Tête']


def rendu(nom='fighter', L=64, H=80):
    D = dessin(nom)
    G = D.rendre(L, H, contour='jingle', interdites=L // 16)
    rows, pal = D.lignes(G)
    calques, carte = D.calques(G, PARTIES)
    return {'rows': rows, 'pal': pal, 'calques': calques, 'carte': carte}


def tous():
    return {'yuki:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
