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
    'oeil':    ton('#e8f8ff', '#7cc8ff', '#3a8ad0', '#123e70', '#06182c', separe=False),
    'griffe':  ton('#ff6a6a', '#c8202c', '#8a1018', '#5a080e', '#2a0206', separe=False),
    'pendant': ton('#ffffff', '#e8e8e0', '#b8b8ac', '#8a8a7e', '#4a4a40', separe=False),
    'cordon':  ton('#8a8f99', '#6a6f78', '#4a4e56', '#34373d', '#1a1c20', separe=False),
}
# L'épaisseur des membres, segment par segment : la MÊME pour les bras et les
# jambes (ce sont des pattes) — haut, bas, puis le métatarse des jambes.
EP = (6.4, 5.4, 4.8)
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
                   brasA=[(14.8, 39.4), (21.0, 46.6)], gA=70,
                   brasB=[(41.4, 36.8), (42.2, 45.0)], gB=85,
                   jambeA=[(26.2, 49.6), (18.6, 53.6), (20.0, 58.6)],
                   jambeB=[(34.0, 49.2), (27.0, 53.6), (29.6, 58.6)]),
    # B · le fighter : garde de boxe, un poing au menton, l'autre devant
    'fighter': dict(rot=4, tx=0, ty=1.0, hx=.4, hy=.4,
                    brasA=[(14.2, 33.6), (21.4, 28.6)], gA=-30,
                    brasB=[(39.4, 31.0), (43.0, 24.2)], gB=-60,
                    jambeA=[(22.6, 46.6), (18.2, 52.8), (19.6, 58.6)],
                    jambeB=[(33.0, 46.0), (29.2, 52.6), (31.8, 58.6)]),
    # C · la frime : double biceps, les pattes serrées au-dessus des épaules
    'biceps': dict(rot=0, tx=0, ty=0, hx=0, hy=0,
                   brasA=[(9.4, 26.6), (10.6, 18.8)], gA=-70,
                   brasB=[(41.8, 28.6), (42.0, 22.4)], gB=-100,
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
    D.ellipse(x, y, 3.0, 2.7, mat)
    a = math.radians(direction)
    for k in (-1.5, -.5, .5, 1.5):
        b = a + k * .32
        x0, y0 = x + math.cos(b) * 2.2, y + math.sin(b) * 2.2
        D.trait([(x0, y0), (x0 + math.cos(a) * 1.6, y0 + math.sin(a) * 1.6)], .7, 'griffe')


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
    x, y = membre(D, [T(EPAULE['B'])] + P['brasB'], 'brasB'); patte_avant(D, x, y, P['gB'], 'brasB')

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
    ax, ay = T((23.4, 28.6))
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
    kx, ky = T((15.8, 25.0))
    D.motif(64, px(kx), px(ky), [
        "wwwwwww",
        "w..w..w",
        "w.w.w.w",
        ".......",
        ".wwwww.",
        ".....w.",
        ".wwwww.",
        ".....w.",
        ".wwwww.",
    ], {'w': 'boucle:hi'}, sur=('doud',))

    # ---- 4. la tête, plus grande, pour que le visage se lise
    D.calque('Crinière', 'Tête')
    D.ellipse(25.2 + ox, 20.2 + oy, 6.0, 3.4, 'crin')
    D.poly(H([(19.6, 19.2), (18.2, 22.2), (21.0, 21.2), (20.6, 23.6), (23.0, 21.8)]), 'crin')
    D.calque('Tête', 'Tête')
    D.ellipse(26.0 + ox, 13.4 + oy, 5.8, 5.4, 'tete')
    D.poly(H([(27.4, 9.8), (34.6, 11.2), (39.2, 13.2), (39.4, 16.0), (33.6, 16.4), (28.2, 17.6)]), 'tete')   # le museau
    D.poly(H([(28.2, 17.0), (33.8, 17.4), (37.6, 18.0), (37.0, 20.2), (31.0, 20.8), (27.4, 19.4)]), 'tete')  # la mâchoire
    D.poly(H([(21.0, 14.6), (18.8, 18.8), (22.4, 17.6), (21.6, 20.2), (24.8, 17.8)]), 'tete')                # la joue
    D.calque('Oreilles', 'Tête')
    D.poly(H([(21.4, 11.0), (21.6, 2.6), (26.0, 9.0)]), 'tete')
    D.poly(H([(22.4, 9.6), (22.4, 4.6), (24.8, 9.0)]), 'rose')
    D.poly(H([(26.0, 9.2), (29.2, 2.4), (30.8, 10.2)]), 'tete')
    D.poly(H([(27.2, 9.0), (29.2, 4.2), (29.8, 9.4)]), 'rose')
    D.calque('Visage', 'Tête')
    D.poly(H([(30.0, 16.6), (37.6, 16.8), (36.6, 18.6), (30.4, 18.6)]), 'gueule')
    D.ellipse(38.6 + ox, 14.2 + oy, 1.4, 1.2, 'truffe')
    # au pixel : sourcil froncé, grand œil bleu glacé (reflet, iris, pupille),
    # l'arête du museau, puis la gueule : babines noires et deux rangées de crocs
    D.motif(64, px(27.4 + ox), px(10.2 + oy), [
        "BB......",
        ".BBBB...",
        "...BBBB.",
        "..wEEpB.",
        "..EEEpB.",
        "...sss..",
    ], {'B': 'tete:out', 'w': 'oeil:hi', 'E': 'oeil:base', 'p': 'oeil:out', 's': 'tete:shade'}, sur=('tete',))
    D.motif(64, px(30.0 + ox), px(16.4 + oy), [
        "BBBBBBBBBBB",
        "WWrrrWrrWWB",
        "WrRRRRRRrB.",
        "rrRRRRRrWB.",
        "BWWrrrWWB..",
        ".BBBBBBB...",
    ], {'B': 'truffe:base', 'r': 'gueule:base', 'R': 'gueule:deep', 'W': 'croc:hi'}, sur=('tete', 'gueule'))

    # ---- 5. les bras : aussi épais que les jambes, de vraies pattes
    D.calque('Bras proche', 'Bras')
    x, y = membre(D, [T(EPAULE['A'])] + P['brasA'], 'brasA'); patte_avant(D, x, y, P['gA'], 'brasA')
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
