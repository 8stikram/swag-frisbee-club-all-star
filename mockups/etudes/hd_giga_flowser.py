# -*- coding: utf-8 -*-
# GIGA-FLOWSER (ch. 10) : la forme évoluée de Flowser-Two (Florian x Mewtwo x
# Bowser), dernier obstacle de la grande bataille. Il saute de monde en monde
# et ÉCRASE tout. Sa demande : « en mode Bowser ulti Smash Brawl, Mewtwo XY
# et forme noire ». 3 PROPOSITIONS (image seulement) :
#   A « le Roi noirci »   : Giga Bowser d'abord (voûté, cornes géantes,
#                          carapace à pointes, mâchoire de monstre), touches
#                          de Mewtwo (tube de nuque, queue, aura psy) ;
#   B « l'Ascendant »     : Méga-Mewtwo Y d'abord (grand, élancé, la crête
#                          qui tombe de la nuque, sphère psy), avec carapace,
#                          cornes et bracelets à pointes de Bowser ;
#   C « la Bête d'ombre » : la forme noire à quatre pattes, une bête-tortue
#                          dragon, aura psy en flammes noires.
# Ce qu'on garde de SON Flowser (pour qu'on le reconnaisse au premier coup
# d'œil) : la peau lilas (ici noircie), la crête de cheveux ROUGES en pointes,
# les LUNETTES rondes de Florian (fêlées, les yeux orange qui brillent
# derrière), le collier noir clouté, les pointes crème de la carapace, la
# queue et le slip roses.
# GÉANT : 176 x 220 (sol en y = 220), pixels de même taille que les autres ;
# la toile déborde pour les cornes, la queue et l'aura.
import math, random
from hd_kael_outils import Toile, rampe, clamp, courbe

BASE = (176, 220)

RAMPES = {
    # la peau lilas de Flowser, noircie (forme noire) : ombres presque noires, lumière lilas froide
    'peau': rampe('#06040c', '#120c20', '#201636', '#30224c', '#443264', '#5e4a82', '#8270a6', '#b4a4d2'),
    # le ventre et la queue : le rose-mauve de Mewtwo, éteint
    'ventre': rampe('#1a0a1a', '#3a1a36', '#5e2c54', '#844072', '#a85a8e', '#c880aa', '#e4aac8'),
    # la carapace : noir bleuté, reflets acier violet
    'carapace': rampe('#050408', '#0e0b16', '#1a1526', '#2a2238', '#3e3450', '#5a4e6e', '#86789a'),
    # les pointes, cornes, griffes et le rebord : l'os crème de Flowser, sali
    'os': rampe('#2a2018', '#4e4032', '#7a6a52', '#a8967a', '#cfc0a0', '#eee4c8', '#fffbea'),
    # la crête rouge (cheveux de Flowser), braise sombre
    'crin': rampe('#140104', '#3a060c', '#640c16', '#921820', '#c02a26', '#e85234', '#ff9a5a'),
    'metal': rampe('#0a0a10', '#26262e', '#4a4a56', '#7e7e8c', '#b8b8c6', '#f0f0f8'),
    # les yeux qui brillent derrière les lunettes (orange de Flowser -> braise)
    'oeil': rampe('#3a0a00', '#a03000', '#ff7a10', '#ffc040', '#fff2b0', '#ffffff'),
    'bouche': rampe('#0a0206', '#2a0610', '#56101c', '#8a2030', '#c04050'),
    'slip': rampe('#2a0a24', '#5a1a4a', '#8a2c70', '#b84a92', '#e070b8', '#ffa8d8'),
    'cuir': rampe('#030305', '#0c0c12', '#1a1a24', '#2c2c3a', '#4a4a5e'),
    # l'aura : fumée noire et lueur psy violette
    'fumee': rampe('#000000', '#0a0414', '#1a0a2e', '#2e1450', '#4c2080', '#7a3cc0', '#b47cff', '#eedcff'),
    'psy': rampe('#3a0a6a', '#7a2ce0', '#b070ff', '#e8ccff', '#ffffff', n=5),
}
AURA = ('#8a3cff', '#3a1470')


# ============================================================================
# Les pièces
# ============================================================================
def pointe(T, cal, mat, b1, b2, tip, bombe=.05, **o):
    """Une pointe conique (carapace, épaule, bracelet) : base b1-b2, pointe tip ;
    les flancs un peu bombés."""
    mx, my = (b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2
    nx, ny = tip[0] - mx, tip[1] - my
    c1 = (b1[0] + nx * .5 - (b2[0] - b1[0]) * bombe, b1[1] + ny * .5 - (b2[1] - b1[1]) * bombe)
    c2 = (b2[0] + nx * .5 + (b2[0] - b1[0]) * bombe, b2[1] + ny * .5 + (b2[1] - b1[1]) * bombe)
    o.setdefault('R', 2.0); o.setdefault('spec', .5)
    T.poly(cal, mat, [b1, c1, tip, c2, b2], lisse=False, **o)
    # l'arête claire côté lumière
    T.ligne([((b1[0] + mx) / 2, (b1[1] + my) / 2), ((tip[0] * 2 + mx) / 3, (tip[1] * 2 + my) / 3)], mat, -2)


def corne(T, cal, mat, pts, anneaux=5, **o):
    """Une corne (x, y, largeur) qui s'effile, striée d'anneaux."""
    o.setdefault('R', 3.0); o.setdefault('spec', .45)
    T.trait(cal, mat, pts, pts[0][2], lisse=True, **o)
    c = courbe([(p[0], p[1]) for p in pts])
    ws = courbe([(p[2], 0) for p in pts])
    n = len(c)
    for i in range(1, anneaux + 1):
        j = int(n * i / (anneaux + 1.5))
        if j <= 0 or j >= n - 1: continue
        (x0, y0), (x1, y1) = c[j - 1], c[j + 1]
        dx, dy = x1 - x0, y1 - y0
        L = math.hypot(dx, dy) or 1
        px_, py_ = -dy / L, dx / L
        w = ws[j][0] * .45
        T.ligne([(c[j][0] - px_ * w, c[j][1] - py_ * w), (c[j][0] + px_ * w, c[j][1] + py_ * w)], mat, 2)


def griffes(T, cal, mat, base, ang, long, larg, n=3, ecart=16, **o):
    """n griffes en éventail depuis `base`, orientées vers `ang` (degrés écran)."""
    for i in range(n):
        a = math.radians(ang + (i - (n - 1) / 2) * ecart)
        bx = base[0] + math.cos(a + math.pi / 2) * (i - (n - 1) / 2) * larg * .8
        by = base[1] + math.sin(a + math.pi / 2) * (i - (n - 1) / 2) * larg * .8
        cx, cy = math.cos(a), math.sin(a)
        pts = [(bx, by, larg), (bx + cx * long * .55, by + cy * long * .55, larg * .7),
               (bx + cx * long * .9 + cy * 1.5, by + cy * long * .9 - cx * 1.5, larg * .35),
               (bx + cx * long + cy * 3, by + cy * long - cx * 3, .4)]
        T.trait(cal, mat, pts, larg, lisse=True, R=1.4, spec=.6, groupe='griffe', **o)


def criniere(T, cal, base_pts, hauteurs, penche=(-.55, -1.0), larg=6.0, graine=1, mat='crin'):
    """La crête ROUGE de Flowser en pointes (comme son dessin : des mèches
    raides et dentelées), plantée le long de base_pts, chaque mèche penchée
    vers l'arrière ; un cœur sombre et une arête claire par mèche."""
    rnd = random.Random(graine)
    for (bx, by), h in zip(base_pts, hauteurs):
        dx, dy = penche
        m = math.hypot(dx, dy); dx, dy = dx / m, dy / m
        qx, qy = -dy, dx
        l = larg * (.8 + .4 * rnd.random())
        tip = (bx + dx * h + qx * rnd.uniform(-2, 2), by + dy * h + qy * rnd.uniform(-2, 2))
        P = [(bx - qx * l, by - qy * l), (bx + dx * h * .45 - qx * l * .7, by + dy * h * .45 - qy * l * .7),
             (bx + dx * h * .62 - qx * l * .9, by + dy * h * .62 - qy * l * .9),   # le cran dentelé
             tip, (bx + dx * h * .5 + qx * l * .5, by + dy * h * .5 + qy * l * .5), (bx + qx * l, by + qy * l)]
        T.poly(cal, mat, P, R=2.2, spec=.35, groupe='crin', amb=.3)
        T.ligne([(bx - qx * l * .3, by - qy * l * .3), ((bx + tip[0]) / 2 - qx, (by + tip[1]) / 2 - qy), tip], mat, -2)
        T.ligne([(bx + qx * l * .3, by + qy * l * .3), (bx + dx * h * .45 + qx, by + dy * h * .45 + qy)], mat, 1)


def lunette(T, cal, cx, cy, r, ang=0, fele=True, regard=(1, 0)):
    """Une lunette ronde de Florian, soudée au visage : monture d'acier, verre
    sombre, et derrière l'ŒIL qui brûle (orange de Flowser, pupille fendue).
    fele : une fêlure en étoile sur le verre."""
    T.ellipse(cal, 'metal', cx, cy, r + 1.8, (r + 1.8) * .92, ang=ang, R=1.6, spec=.8, groupe='monture')
    T.ellipse(cal, 'oeil', cx, cy, r, r * .92, ang=ang, groupe='verre',
              lum=lambda x, y: clamp(.98 - .07 * math.hypot(x - cx - regard[0] * r * .3, y - cy - regard[1] * r * .3)),
              contour=False)
    # la pupille fendue, le reflet du verre
    pxc = cx + regard[0] * r * .3
    T.trait(cal, 'cuir', [(pxc, cy - r * .55, 1.6), (pxc, cy + r * .55, 1.6)], 1.6, lum=lambda x, y: 0, contour=False,
            groupe='pupille')
    T.ligne([(cx - r * .7, cy - r * .2), (cx - r * .3, cy - r * .65)], 'oeil', -1)
    if fele:
        T.ligne([(cx + r * .1, cy - r * .1), (cx + r * .7, cy - r * .7)], 'metal', -1)
        T.ligne([(cx + r * .1, cy - r * .1), (cx + r * .8, cy + r * .2)], 'metal', -2)
        T.ligne([(cx + r * .1, cy - r * .1), (cx - r * .2, cy + r * .75)], 'metal', -2)


def cloute(T, cal, pts, larg, mat='cuir', clous=8, mat_clou='metal'):
    """Une bande de cuir noir cloutée (le collier de Flowser, ses bracelets)."""
    T.trait(cal, mat, pts, larg, lisse=True, R=2, spec=.5, groupe='bande')
    c = courbe([(p[0], p[1]) for p in pts]) if len(pts) > 2 else pts
    for i in range(clous):
        j = int((len(c) - 1) * (i + .5) / clous)
        x, y = c[j][0], c[j][1]
        T.ellipse(cal, mat_clou, x, y, larg * .24, larg * .24, R=1, spec=.9, groupe='clou')


def fumee(T, cal, base_pts, h, graine=2, larg=5.0, mat='fumee', monte=(0.15, -1), niveaux=((1.0, .2), (.7, .45), (.4, .78))):
    """L'aura de la forme noire en VRAI pixel art : des langues de fumée noire
    au cœur violet qui montent du corps (lumière propre, pas de contour)."""
    rnd = random.Random(graine)
    for (bx, by) in base_pts:
        hh = h * (.55 + .55 * rnd.random())
        l = larg * (1.0 + .7 * rnd.random())
        dx, dy = monte[0] + rnd.uniform(-.25, .25), monte[1]
        m = math.hypot(dx, dy); dx, dy = dx / m, dy / m
        qx, qy = -dy, dx
        s1, s2 = rnd.uniform(-3, 3), rnd.uniform(-4, 4)
        F = lambda s_, w_: (bx + dx * s_ + qx * w_, by + dy * s_ + qy * w_)
        # une flamme ronde à la base, qui se tord et s'effile (avec une langue qui se détache)
        P = courbe([F(0, -l), F(hh * .22, -l * 1.05), F(hh * .5, -l * .55 + s1), F(hh * .78, s2 * .6 - l * .15), F(hh, s2),
                    F(hh * .62, l * .35 + s1 * .5), F(hh * .4, l * .85), F(hh * .15, l * 1.05), F(0, l)], n=4)
        for sc, lv in niveaux:
            Q = [(bx + (q[0] - bx) * sc, by + (q[1] - by) * sc) for q in P]
            T.poly(cal, mat, Q, lum=lambda x, y, lv=lv: lv, contour=False, groupe='fumee')
    for i in range(len(base_pts) * 2):
        bx, by = rnd.choice(base_pts)
        T.px(bx + rnd.uniform(-8, 8), by - rnd.uniform(h * .8, h * 1.5), 'psy', rnd.choice((1, 2, 3)))


def sphere_psy(T, cal, cx, cy, r):
    """La sphère d'énergie psy (Mewtwo) : halo, anneaux, cœur blanc."""
    for (k, lv) in ((1.0, .25), (.8, .45), (.58, .7), (.34, .95)):
        T.ellipse(cal, 'psy', cx, cy, r * k, r * k, lum=lambda x, y, lv=lv: lv, contour=False, groupe='psy')
    for a in range(0, 360, 40):
        t = math.radians(a)
        T.px(cx + math.cos(t) * r * 1.25, cy + math.sin(t) * r * 1.25, 'psy', 2)
    T.ligne([(cx - r * .9, cy), (cx - r * 1.5, cy - r * .3)], 'psy', 3)
    T.ligne([(cx + r * .9, cy + r * .2), (cx + r * 1.6, cy + r * .5)], 'psy', 3)


def ecailles(T, pts_zone, mat, pas=6, k=2, decal=0):
    """Des écailles en arcs (retouches) sur une zone (liste de centres)."""
    for (x, y) in pts_zone:
        T.ligne([(x - pas * .5, y), (x - pas * .2, y + pas * .3), (x + pas * .2, y + pas * .3), (x + pas * .5, y)], mat, k)


def veines(T, lignes, k=2):
    """Les veines psy de la forme noire : des fissures violettes qui luisent
    sous la peau (retouches d'un pixel, un cœur clair au milieu)."""
    for pts in lignes:
        T.ligne(pts, 'psy', k, lisse=len(pts) > 2)
        m = len(pts) // 2
        T.px(pts[m][0], pts[m][1], 'psy', k + 2)
