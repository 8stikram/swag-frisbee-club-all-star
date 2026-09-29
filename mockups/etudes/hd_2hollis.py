# -*- coding: utf-8 -*-
# 2HOLLIS en 64x80 — chara-design à partir de zéro (29/09/2026), d'après ses
# images : grand et fin, torse nu pâle, longs cheveux PLATINE mouillés en
# mèches, raie au milieu ; LA BANDE NOIRE peinte en travers des yeux et de
# l'arête du nez ; chaînes fines à petits pendentifs ; pantalon de CUIR noir
# ample ; une longue ceinture jaune pâle dont le bout pend devant ; bottes
# noires ; un bracelet ; le micro.
# Même moteur que Yuki (hd_design, contour « façon Jingle ») ; un archétype
# à lui : pas le corps de Naruto ni de Leon — longiligne, épaules étroites,
# bras longs et maigres, la tête qui se tient haut.
#
# Trois poses du MÊME design (son choix du 29/09) :
#   A · micro le long du corps : appuyé sur une jambe, le micro qui pend
#       dans la main, l'autre bras ballant (sa 6e image) ;
#   B · il chante : le micro à la bouche, l'autre bras qui s'ouvre ;
#   C · le menton levé, une main qui repousse ses cheveux mouillés, le micro
#       qui pend de l'autre.
# Repère : 48 x 60 unités, le sol en y = 60 ; il regarde vers la droite.
import math
from hd_design import Dessin


def ton(hi, base, shade, deep, out, **k):
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out}; d.update(k); return d


PEAU = ('#fff1ea', '#f3d9cc', '#dcb5a6', '#b88c80', '#6a4642')
CHEVEUX = ('#fffdf2', '#f1e7c0', '#d9c894', '#b09c66', '#6a5a36')
CUIR = ('#5c5c68', '#2b2b33', '#202027', '#16161b', '#060608')
MAT = {
    'chevDos': ton(*CHEVEUX, seuils=(.25, .55, .82), groupe='chevDos'),
    'jambeA':  ton(*CUIR, seuils=(.18, .5, .8), groupe='jambeA'),
    'jambeB':  ton(*CUIR, seuils=(.18, .5, .8), groupe='jambeB'),
    'botteA':  ton('#3a3a44', '#1c1c22', '#141418', '#0d0d11', '#030304', groupe='botteA'),
    'botteB':  ton('#3a3a44', '#1c1c22', '#141418', '#0d0d11', '#030304', groupe='botteB'),
    'semelle': ton('#2a2a30', '#111114', '#0c0c0e', '#08080a', '#020203', separe=False),
    'brasB':   ton(*PEAU, groupe='brasB'),
    'corps':   ton(*PEAU, seuils=(.26, .6, .86), groupe='corps'),
    'bassin':  ton(*CUIR, seuils=(.18, .5, .8), groupe='bassin'),
    'ceint':   ton('#fbf6c8', '#e8dc8e', '#c9b86a', '#a08e48', '#5a4e22', groupe='ceinture'),
    'argent':  ton('#ffffff', '#d8dce4', '#a8aeb8', '#7a808c', '#3c4048', separe=False),
    'tete':    ton(*PEAU, seuils=(.26, .6, .86), groupe='tete'),
    'chev':    ton(*CHEVEUX, seuils=(.25, .55, .82), groupe='chev'),
    'meche':   ton(*CHEVEUX, seuils=(.25, .55, .82), groupe='meche'),
    'brasA':   ton(*PEAU, groupe='brasA'),
    'micro':   ton('#4a4a52', '#26262c', '#1a1a1f', '#111114', '#050506', groupe='micro'),
    'grille':  ton('#ffffff', '#c8ccd4', '#9aa0aa', '#6a707c', '#30343c', groupe='micro'),
    'encre':   ton('#15151a', '#15151a', '#15151a', '#15151a', '#15151a', separe=False),
    'levres':  ton('#f4c4c0', '#e0a0a0', '#c08080', '#9a5c5c', '#5a3030', separe=False),
    'oeil':    ton('#ffffff', '#c8d4dc', '#8a9aa6', '#4a5660', '#1a2026', separe=False),
}

# ---------------------------------------------------------------------------
# Le squelette au repos (unités) : le buste s'incline autour du bassin, la
# tête tourne autour du cou.
# ---------------------------------------------------------------------------
EPAULE = {'A': (19.8, 22.8), 'B': (31.0, 22.6)}     # A = proche (gauche de l'image), B = lointaine
HANCHE = {'A': (22.8, 39.0), 'B': (28.0, 39.0)}
COU = (25.8, 19.6)
PIVOT = (25.4, 38.6)
EP_BRAS = (2.9, 2.5)
EP_JAMBE = (6.0, 5.4)          # le cuir ample

POSES = {
    # A · micro le long du corps : le poids sur la jambe lointaine, la hanche
    # qui sort, le micro qui pend dans la main proche
    'micro': dict(rot=-3, tx=0, ty=0, trot=-2, hx=0, hy=0,
                  brasA=[(18.2, 31.2), (19.4, 39.6)], micA=('bas', 100),
                  brasB=[(32.6, 31.0), (32.0, 39.4)], micB=None,
                  jambeA=[(21.8, 48.6), (20.6, 57.4)], jambeB=[(28.6, 48.4), (29.6, 57.4)]),
    # B · il chante : le micro à la bouche dans la main lointaine, le bras
    # proche qui s'ouvre, paume vers le public
    'chante': dict(rot=4, tx=0, ty=0, trot=6, hx=.6, hy=.8,
                   brasA=[(14.8, 27.8), (11.6, 23.2)], micA=None,
                   brasB=[(34.6, 27.2), (31.6, 19.8)], micB=('bouche', -30),
                   jambeA=[(21.2, 48.6), (19.6, 57.4)], jambeB=[(29.4, 48.4), (31.0, 57.4)]),
    # C · le menton levé, la main lointaine qui repousse ses cheveux
    'menton': dict(rot=-2, tx=0, ty=0, trot=-12, hx=0, hy=-.2,
                   brasA=[(18.0, 31.4), (18.6, 39.8)], micA=('bas', 96),
                   brasB=[(36.0, 16.6), (30.4, 9.2)], micB=None,
                   jambeA=[(22.2, 48.6), (21.4, 57.4)], jambeB=[(28.4, 48.4), (29.2, 57.4)]),
}


def rotation(pivot, ang, dx=0, dy=0):
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    def T(p):
        x, y = p[0] - pivot[0], p[1] - pivot[1]
        return (pivot[0] + x * c - y * s + dx, pivot[1] + x * s + y * c + dy)
    return T


def ellipse_pts(cx, cy, rx, ry, n=24):
    return [(cx + rx * math.cos(2 * math.pi * k / n), cy + ry * math.sin(2 * math.pi * k / n)) for k in range(n)]


def dessin(nom='micro'):
    P = POSES[nom]
    T = rotation(PIVOT, P['rot'], P['tx'], P['ty'])                 # le buste
    cx, cy = T(COU)
    Hr = rotation(COU, P['rot'] + P['trot'], cx - COU[0] + P['hx'], cy - COU[1] + P['hy'])   # la tête
    Tl = lambda pts: [T(p) for p in pts]
    Hl = lambda pts: [Hr(p) for p in pts]
    px = lambda u: int(round(u * 4 / 3))
    D = Dessin(MAT)

    # ---- 1. les cheveux de derrière : la masse mouillée qui tombe dans le dos
    D.calque('Cheveux derrière', 'Cheveux')
    D.poly(Hl([(19.4, 10.0), (21.0, 6.4), (24.6, 4.8), (28.6, 5.0), (31.8, 7.0), (33.4, 10.6), (33.8, 16.0),
               (34.6, 21.0), (34.4, 26.6), (33.2, 31.6), (32.2, 28.4), (31.0, 32.8), (29.8, 27.0), (22.0, 27.0),
               (20.8, 32.4), (19.4, 28.2), (18.2, 31.8), (17.4, 26.4), (17.4, 20.6), (18.2, 15.6)]), 'chevDos')

    # ---- 2. les jambes : cuir noir ample, cassé sur les bottes
    for cote, m, b in (('B', 'jambeB', 'botteB'), ('A', 'jambeA', 'botteA')):
        D.calque('Jambe ' + ('lointaine' if cote == 'B' else 'proche'), 'Jambes')
        pts = [T(HANCHE[cote])] + P['jambe' + cote]
        D.trait(pts[:2], EP_JAMBE[0], m)
        D.trait(pts[1:], EP_JAMBE[1], m)
        kx, ky = pts[1]
        D.trait([(kx - 1.0, ky - 2.6), (kx - .2, ky + 1.4)], .35, m + ':deep')      # le pli du genou
        ax, ay = pts[2]
        D.ellipse(ax + .2, ay - .6, 3.2, 1.6, m)                                     # le cuir qui tombe sur la botte
        D.calque('Botte ' + ('lointaine' if cote == 'B' else 'proche'), 'Pieds')
        D.poly([(ax - 2.2, ay - .4), (ax + 1.6, ay - .6), (ax + 3.8, ay + .8), (ax + 4.2, 59.0), (ax - 2.4, 59.0)], b)
        D.rect(ax - 2.6, 58.9, ax + 4.4, 59.95, 'semelle')

    # ---- 3. le bras lointain, derrière le buste (sauf s'il monte aux cheveux)
    def bras(cote, m):
        pts = [T(EPAULE[cote])] + P['bras' + cote]
        D.trait(pts[:2], EP_BRAS[0], m)
        D.trait(pts[1:], EP_BRAS[1], m)
        hx_, hy_ = pts[2]
        ex, ey = pts[1]
        a = math.atan2(hy_ - ey, hx_ - ex)
        D.ellipse(hx_ + math.cos(a) * .9, hy_ + math.sin(a) * .9, 1.5, 1.5, m)       # la main
        bx, by = hx_ - math.cos(a) * 1.4, hy_ - math.sin(a) * 1.4
        D.trait([(bx - math.sin(a) * 1.3, by + math.cos(a) * 1.3), (bx + math.sin(a) * 1.3, by - math.cos(a) * 1.3)],
                .45, 'argent')                                                        # le bracelet
        mic = P['mic' + cote]
        if mic:
            mode, ang = mic
            r = math.radians(ang)
            hx2, hy2 = hx_ + math.cos(a) * .9, hy_ + math.sin(a) * .9
            D.calque('Micro', 'Bras')
            bout = (hx2 + math.cos(r) * 4.2, hy2 + math.sin(r) * 4.2)
            D.trait([(hx2 - math.cos(r) * 1.2, hy2 - math.sin(r) * 1.2), bout], 1.1, 'micro')
            D.ellipse(bout[0] + math.cos(r) * .6, bout[1] + math.sin(r) * .6, 1.2, 1.2, 'grille')
    if nom == 'micro':
        D.calque('Bras lointain', 'Bras')
        bras('B', 'brasB')

    # ---- 4. le buste : fin, épaules étroites, pâle
    D.calque('Buste', 'Torse')
    D.poly(Tl([(23.6, 19.6), (27.8, 19.6), (28.6, 21.4), (32.0, 22.2), (32.4, 24.6), (31.2, 26.6), (30.4, 30.6),
               (29.8, 34.4), (30.2, 37.8), (21.0, 37.8), (21.4, 34.4), (20.8, 30.6), (19.8, 26.6), (18.8, 24.4),
               (19.4, 22.2), (22.8, 21.4)]), 'corps')
    D.trait(Tl([(22.0, 22.8), (25.0, 23.4)]), .35, 'corps:shade')      # les clavicules
    D.trait(Tl([(26.8, 23.4), (29.6, 22.8)]), .35, 'corps:shade')
    # ---- 5. le bas : taille basse, la ceinture jaune et son bout qui pend
    D.calque('Pantalon', 'Jambes')
    D.poly(Tl([(20.8, 37.0), (30.4, 37.0), (30.8, 41.4), (20.4, 41.6)]), 'bassin')
    D.calque('Ceinture', 'Torse')
    D.poly(Tl([(20.6, 37.0), (30.6, 36.8), (30.6, 38.2), (20.6, 38.4)]), 'ceint')
    D.poly(Tl([(23.0, 36.8), (24.8, 36.8), (24.8, 38.6), (23.0, 38.6)]), 'argent')     # la boucle
    D.trait(Tl([(24.0, 38.4), (24.3, 43.0), (23.8, 47.6), (24.2, 49.4)]), 1.3, 'ceint')  # le bout qui pend

    # ---- 6. les chaînes, fines, et leurs pendentifs
    D.calque('Chaînes', 'Torse')
    D.trait(Tl([(23.4, 20.2), (25.2, 24.0), (26.4, 25.0), (28.2, 20.2)]), .3, 'argent')
    D.trait(Tl([(22.8, 20.4), (24.2, 26.6), (26.0, 29.0), (28.6, 20.4)]), .3, 'argent')
    D.poly(Tl([(25.8, 29.0), (26.4, 29.0), (26.2, 30.8)]), 'argent')

    # ---- 7. les mèches du côté lointain, sur l'épaule, SOUS le visage
    D.calque('Mèches lointaines', 'Cheveux')
    for x0, y0, pts in ((31.4, 15.0, [(.8, 4.0), (.2, 8.6), (1.0, 13.0), (.4, 15.4)]),
                        (32.8, 14.2, [(.6, 4.4), (1.2, 9.0), (.6, 12.2)])):
        D.trait(Hl([(x0, y0)] + [(x0 + dx, y0 + dy) for dx, dy in pts]), 1.1, 'meche')

    # ---- 8. la tête : visage long et pâle, la chevelure mouillée
    D.calque('Cou', 'Tête')
    D.poly(Hl([(24.0, 16.4), (28.0, 16.4), (27.8, 20.4), (24.2, 20.4)]), 'tete')
    D.calque('Visage', 'Tête')
    D.poly(Hl(ellipse_pts(27.0, 12.8, 4.3, 5.0)), 'tete')
    D.poly(Hl([(24.2, 15.6), (29.6, 15.0), (30.0, 17.2), (28.2, 18.6), (25.4, 18.2)]), 'tete')   # la mâchoire, fine
    D.poly(Hl([(30.6, 11.0), (32.4, 14.6), (30.8, 15.0)]), 'tete')                              # le nez
    D.calque('Cheveux', 'Tête')
    # la calotte, raie au milieu, et les deux rideaux qui encadrent le visage
    D.poly(Hl([(21.8, 11.6), (22.0, 8.0), (24.2, 5.8), (27.4, 5.2), (30.4, 6.4), (31.8, 9.0), (31.2, 10.2),
               (28.8, 8.0), (27.2, 7.2), (25.6, 8.4), (23.8, 11.2), (23.2, 15.8)]), 'chev')
    # les mèches mouillées qui tombent devant les épaules, avec des jours
    D.calque('Mèches', 'Cheveux')
    for x0, y0, pts in (
        (21.2, 12.0, [(-.6, 5), (.2, 10), (-.8, 15), (.2, 19)]),
        (22.6, 12.4, [(-.2, 5), (.8, 9), (-.2, 13.6), (.6, 17.4)]),
        (20.0, 13.4, [(-.8, 4.6), (-.2, 9.4), (-1.2, 13.2)]),
    ):
        D.trait(Hl([(x0, y0)] + [(x0 + dx, y0 + dy) for dx, dy in pts]), 1.1, 'meche')

    # ---- 8. le bras proche, devant
    D.calque('Bras proche', 'Bras')
    bras('A', 'brasA')
    if nom != 'micro':
        D.calque('Bras lointain', 'Bras')
        bras('B', 'brasB')

    # ---- 9. au pixel : LA BANDE NOIRE en travers des yeux et du nez, les yeux
    # clairs dedans, la bouche ; puis les abdos, fins
    fx, fy = Hr((26.8, 12.4))
    D.calque('Visage', 'Tête')
    D.motif(64, px(fx) - 5, px(fy) - 1, [
        " EEE  EEE  ",
        "EEwoEEEwoEE",
        "EEEEEEEEEEE",
        "    EE  E  ",
    ], {'E': 'encre:base', 'w': 'oeil:base', 'o': 'oeil:deep'}, sur=('tete',))
    D.motif(64, px(fx) + 1, px(fy) + 6, ["LLl"], {'L': 'levres:base', 'l': 'levres:shade'}, sur=('tete',))
    ax, ay = T((25.4, 26.4))
    D.calque('Buste', 'Torse')
    D.motif(64, px(ax) - 2, px(ay), [
        "s   s",
        "     ",
        "ss ss",
        "     ",
        "s   s",
        "     ",
        "ss ss",
        "  d  ",
        "     ",
        "  s  ",
    ], {'s': 'corps:shade', 'd': 'corps:deep'}, sur=('corps',))
    return D


PARTIES = ['Cheveux', 'Jambes', 'Pieds', 'Torse', 'Bras', 'Tête']


def rendu(nom='micro', L=64, H=80):
    D = dessin(nom)
    G = D.rendre(L, H, contour='jingle', interdites=L // 16)
    rows, pal = D.lignes(G)
    calques, carte = D.calques(G, PARTIES)
    return {'rows': rows, 'pal': pal, 'calques': calques, 'carte': carte}


def tous():
    return {'hollis:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
