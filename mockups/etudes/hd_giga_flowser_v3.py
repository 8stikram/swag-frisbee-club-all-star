# -*- coding: utf-8 -*-
# GIGA-FLOWSER V3 = la V1 « plus Bowser » CHOISIE, retravaillée (19/12) :
# « pas fan de la carapace… tu t'es pas appliqué… fais une meilleure carapace
# avec des meilleures flammes ». Ce qui change par rapport à hd_giga_flowser_v1 :
#  - la CARAPACE est un dôme qui épouse le dos (pas un disque collé derrière),
#    en grosses plaques irrégulières (rebord biseauté, rainure sombre, liseré
#    clair côté lumière), un épais rebord d'os en volume, des éraflures et des
#    fissures de combat, des pointes plus grandes et effilées plantées dans des
#    bagues, la pointe qui fonce ;
#  - les FLAMMES (l'aura de Mewtwo Obscur et la crête de Flowser) sont de vraies
#    langues de feu qui ondulent et se recourbent : bord sombre, cœur clair
#    (blanc-lilas / jaune), braises détachées ; la crête part du crâne et
#    descend sur la nuque ; l'aura reste derrière le corps ;
#  - le tube de Mewtwo est un tube de nuque collé au cou, couleur peau ;
#  - la mâchoire part de sous le crâne (charnière derrière l'œil), s'ouvre vers le bas, gorge crème ;
#  - la carapace remonte sur l'épaule et la nuque (rebord par-dessus, pointes du haut devant), ombre sur le bras ;
#  - la queue a un dégradé, des anneaux et une pointe d'os ;
#  - les lunettes cassées de Florian restent, plus grandes, verres fêlés et reflets.
import math
from hd_giga_sculpt import Sculpt, ecailles, bandes, stries, courbe, plaques_irreg, clamp

NOM = 'V1 retravaillée'
# la toile : le milieu des pieds (x = 134) au milieu, le sol (y = 240) en bas
# (le moteur d'animation pose le perso par le milieu bas de sa toile)
TOILE = (360, 288, 46, 48)

RAMPES = {
    'peau': ['#0a0712', '#181226', '#271f38', '#363346', '#434c48', '#566650', '#72845c', '#a2ac74'],
    'ventre': ['#2a2224', '#463c38', '#655a4e', '#857a66', '#a69c80', '#c4bc9c', '#ddd6b8', '#f4efd8'],
    'carapace': ['#030504', '#09100d', '#121c17', '#1b2a22', '#26392f', '#344b3f', '#4c6656', '#7e9a86'],
    'os': ['#231a12', '#423424', '#64543c', '#8a7856', '#ad9c74', '#cbbd94', '#e4d9b6', '#fbf6e4'],
    'crin': ['#2c0404', '#5e0a06', '#931808', '#c4300c', '#ea5a14', '#ff8c26', '#ffc24c', '#fff0a8'],
    'oeil': ['#400000', '#9a0808', '#ff2a10', '#ff8a50', '#ffe0c0', '#ffffff'],
    'bouche': ['#0c0306', '#2a0810', '#4e1018', '#7a1c24', '#a83038'],
    'metal': ['#0a0a10', '#24242e', '#464652', '#787884', '#b4b4c0', '#f0f0f8'],
    'aura': ['#050009', '#12041f', '#220a3a', '#381258', '#561c80', '#7c30b0', '#b070ee', '#f0e2ff'],
    'mauve': ['#0a0510', '#160a20', '#241232', '#341c46', '#48285c', '#5e3a72', '#7c548e', '#a27cb2'],
}


# ---------------------------------------------------------------- pièces communes
def flammes_aura(S, bases, h, graine, z=-300, monte=(-.15, -1), larg=9):
    """L'aura de Mewtwo Obscur : de vraies langues de flamme noires au cœur
    violet, qui s'effilent et se tordent (lumière propre)."""
    import random
    rnd = random.Random(graine)
    for (bx, by) in bases:
        hh = h * (.6 + .6 * rnd.random())
        l = larg * (.8 + .5 * rnd.random())
        dx, dy = monte[0] + rnd.uniform(-.3, .3), monte[1]
        m = math.hypot(dx, dy); dx, dy = dx / m, dy / m
        qx, qy = -dy, dx
        s1, s2 = rnd.uniform(-4, 4), rnd.uniform(-6, 6)
        F = lambda s_, w_: (bx + dx * s_ + qx * w_, by + dy * s_ + qy * w_)
        P = courbe([F(0, -l), F(hh * .25, -l * 1.1), F(hh * .5, -l * .5 + s1), F(hh * .75, -l * .1 + s2 * .5),
                    F(hh, s2), F(hh * .6, l * .3 + s1 * .6), F(hh * .45, l * .9), F(hh * .2, l * 1.05), F(0, l)])
        for sc, lv in ((1.0, .14), (.78, .32), (.56, .55), (.32, .8)):
            Q = [(bx + (q[0] - bx) * sc, by + (q[1] - by) * sc + (1 - sc) * hh * .1) for q in P]
            S.flamme(Q, z + sc * -1, 'aura', lv)
        # une langue qui se détache au-dessus
        tx, ty = F(hh * 1.15, s2 * 1.2)
        S.flamme([(tx - 2, ty + 4), (tx, ty - 5), (tx + 2, ty + 3)], z, 'aura', .4)


def criniere_feu(S, bases, hauteurs, graine, z, penche=(-.6, -1)):
    """La crête rouge de Flowser devenue un feu : des mèches-flammes qui
    montent et se courbent vers l'arrière ; cœur jaune, bout rouge sombre."""
    import random
    rnd = random.Random(graine)
    for (bx, by), h in zip(bases, hauteurs):
        dx, dy = penche[0] + rnd.uniform(-.15, .15), penche[1]
        m = math.hypot(dx, dy); dx, dy = dx / m, dy / m
        qx, qy = -dy, dx
        l = 5.5 + rnd.random() * 2.5
        cb = rnd.uniform(-.35, .1) * h
        F = lambda s_, w_: (bx + dx * s_ + qx * (w_ + cb * (s_ / h) ** 2), by + dy * s_ + qy * (w_ + cb * (s_ / h) ** 2))
        P = courbe([F(0, -l), F(h * .35, -l * .85), F(h * .7, -l * .35), F(h, 0), F(h * .55, l * .45), F(h * .2, l * .9),
                    F(0, l)])
        for sc, lv in ((1.0, .2), (.8, .42), (.6, .66), (.38, .9)):
            Q = [(bx + (q[0] - bx) * sc, by + (q[1] - by) * sc) for q in P]
            S.flamme(Q, z + (1 - sc) * 2, 'crin', lv, contour=(sc == 1.0))


def langue(S, base, h, larg, ang, mat, niveaux, z, graine, ondes=1.4, ampl=.22, boucle=.5, contour=False):
    """UNE langue de feu : une épine qui ondule (sinus qui grandit vers le
    haut), la largeur qui s'effile, le bout qui se recourbe ; plusieurs
    couches de plus en plus fines et claires (bord sombre -> cœur clair)."""
    import random
    rnd = random.Random(graine)
    a = math.radians(ang)
    dx, dy = math.cos(a), math.sin(a)
    qx, qy = -dy, dx
    ph = rnd.uniform(0, 6.28)
    n = 18

    def epine(t, k):
        o = ampl * h * math.sin(t * ondes * math.pi * 2 + ph) * t + boucle * h * t ** 3 * .35
        return base[0] + dx * h * t * k + qx * o, base[1] + dy * h * t * k + qy * o

    for k, (lv, sc) in enumerate(niveaux):
        g, d = [], []
        for i in range(n + 1):
            t = i / n
            x, y = epine(t * sc, 1.0)
            w = larg * sc ** .5 * (1 - t) ** .85 * (1 + .25 * math.sin(t * 9 + ph))
            g.append((x - qx * w, y - qy * w)); d.append((x + qx * w, y + qy * w))
        w0 = larg * sc ** .5
        bx0, by0 = epine(0, 1.0)
        cap = [(bx0 + qx * w0 * math.cos(th) - dx * w0 * .9 * math.sin(th),
                by0 + qy * w0 * math.cos(th) - dy * w0 * .9 * math.sin(th))
               for th in [math.pi * j / 10 for j in range(1, 10)]]          # la base arrondie
        S.flamme(g + d[::-1] + cap, z + k * .5, mat, lv, contour=(contour and k == 0))
    return epine(1.0, 1.0)


def braises(S, cx, cy, r, n, mat, graine, z=-290):
    """Des braises et des éclats détachés autour des flammes."""
    import random
    rnd = random.Random(graine)
    for _ in range(n):
        x, y = cx + rnd.uniform(-r, r), cy - rnd.uniform(0, r * 1.4)
        lv = rnd.choice((.55, .75, .95))
        S.px(x, y, mat, lv, z=z)
        if rnd.random() < .35:                                 # un éclat en losange
            for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                S.px(x + ddx, y + ddy, mat, lv - .3, z=z - .1)


AURA_N = ((.12, 1.0), (.34, .78), (.6, .52), (.86, .3), (1.0, .14))
FEU_N = ((.14, 1.0), (.36, .8), (.62, .58), (.84, .36), (1.0, .18))


def aura_noire(S, graine=5):
    """L'aura de Mewtwo Obscur : de grandes langues noires au cœur lilas qui
    montent DERRIÈRE le corps (du dos, de la carapace, des épaules), et
    quelques plus petites sur les bords ; des braises violettes."""
    import random
    rnd = random.Random(graine)
    lieux = [(10, 150, 54, -112), (8, 116, 66, -104), (18, 86, 72, -98), (36, 62, 70, -94), (58, 48, 64, -88),
             (82, 46, 56, -84), (104, 56, 44, -78), (186, 120, 46, -70), (198, 150, 40, -64),
             (176, 92, 40, -76)]
    for k, (x, y, h, a) in enumerate(lieux):
        langue(S, (x, y), h * (.85 + .3 * rnd.random()), 9 + rnd.random() * 4, a + rnd.uniform(-6, 6), 'aura', AURA_N,
               -300 + k * .01, graine * 31 + k, ondes=1.1 + rnd.random() * .6, ampl=.2, boucle=rnd.choice((-.5, .5)))
    braises(S, 60, 40, 70, 34, 'aura', graine)
    braises(S, 190, 100, 20, 8, 'aura', graine + 1)


def criniere_flammes(S, z):
    """La crête rouge de Flowser en FEU : une crinière de langues qui part du
    haut du crâne et descend sur la nuque (comme celle de Giga Bowser) ; les
    langues montent et se recourbent vers l'arrière ; cœur jaune, bord rouge
    sombre ; quelques braises."""
    pts = [(152, 30, 40, -118), (146, 32, 46, -124), (140, 35, 50, -130), (134, 39, 50, -136), (128, 44, 48, -142),
           (122, 50, 44, -148), (116, 57, 40, -152), (110, 64, 34, -156), (104, 72, 28, -160), (100, 80, 22, -164)]
    for k, (x, y, h, a) in enumerate(pts):
        langue(S, (x, y), h, 7.5, a, 'crin', FEU_N, z + k * .02, 70 + k, ondes=1.0, ampl=.16, boucle=-.6, contour=True)
    # des petites langues devant, sur le haut du crâne
    for k, (x, y, h, a) in enumerate(((150, 34, 22, -104), (142, 38, 24, -112), (134, 44, 22, -120))):
        langue(S, (x, y), h, 5, a, 'crin', FEU_N, z + 30, 90 + k, ondes=1.2, ampl=.14, boucle=-.4, contour=True)
    braises(S, 120, 10, 30, 16, 'crin', 9, z=z - 1)


def cercle(cx, cy, r, ry=None, n=18, a0=0, a1=360):
    ry = r if ry is None else ry
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n)))
            for i in range(n + 1)]


def lunettes_pendantes(S, x, y, z):
    """Les lunettes rondes de Florian, CASSÉES, qui pendent au collier par une
    chaînette : la monture tordue, deux verres fêlés en étoile, des reflets."""
    S.calque = 'Lunettes'
    S.tube([(x - 5, y - 16, .9), (x - 7, y - 8, .9), (x - 7, y - 1, .9)], z, 'metal', spec=.6)
    for (cx, cy, r, c) in ((x - 7, y + 7, 7.0, 0), (x + 9, y + 11, 6.4, 1)):
        S.disque_lum(cx, cy, r - .6, (r - .6) * .92, z + 1, 'metal',
                     lambda u, v, cx=cx, cy=cy, r=r: .18 + .3 * clamp(1 - math.hypot(u - cx + r * .4, v - cy + r * .4) / r))
        S.tube([(p[0], p[1], 1.4) for p in cercle(cx, cy, r, r * .92, 22)], z + 2, 'metal', spec=.9)
        # le reflet en biais, net
        S.ligne([(cx - r * .55, cy - r * .1), (cx - r * .1, cy - r * .55)], 'metal', 1.0, z=z + 3)
        S.ligne([(cx - r * .4, cy + r * .2), (cx + r * .15, cy - r * .4)], 'metal', .8, z=z + 3)
        # la fêlure en étoile
        fx, fy = cx + r * .2 * (1 - 2 * c), cy + r * .15
        for a in (-60, 10, 95, 170, 235):
            t = math.radians(a + 20 * c)
            S.ligne([(fx, fy), (fx + math.cos(t) * r * .5, fy + math.sin(t) * r * .5),
                     (fx + math.cos(t + .3) * r * .85, fy + math.sin(t + .3) * r * .85)], 'metal', .95, z=z + 3)
    S.tube([(x - .2, y + 8, 1.2), (x + 2.8, y + 10, 1.2)], z + 2, 'metal', spec=.6)      # le pont tordu
    S.tube([(x + 15, y + 9, 1.0), (x + 18, y + 4, .9)], z + 2, 'metal', spec=.6)        # la branche cassée


def griffe(S, base, ang, long, larg, z, mat='os'):
    a = math.radians(ang)
    tip = (base[0] + math.cos(a) * long, base[1] + math.sin(a) * long)
    b1 = (base[0] - math.sin(a) * larg, base[1] + math.cos(a) * larg)
    b2 = (base[0] + math.sin(a) * larg, base[1] - math.cos(a) * larg)
    # la griffe se recourbe : la pointe en deux temps
    mid = (base[0] + math.cos(a) * long * .55, base[1] + math.sin(a) * long * .55)
    S.pointe(b1, b2, (tip[0] + math.cos(a + 1.57) * 1.5, tip[1] + math.sin(a + 1.57) * 1.5), z, mat, spec=.7, dz=2.2)


def bracelet(S, pts, z, n_pic=4, ang_pic=-90, long_pic=9):
    """Un bracelet clouté de Bowser : un anneau de cuir noir, des pointes d'os."""
    S.calque_bk = S.calque
    S.tube([(p[0], p[1], p[2]) for p in pts], z, 'carapace', spec=.4, dz=pts[0][2] * 1.2)
    P = courbe([(p[0], p[1]) for p in pts], 8)
    for k in range(n_pic):
        q = P[int((len(P) - 1) * (k + .5) / n_pic)]
        a = math.radians(ang_pic + (k - (n_pic - 1) / 2) * 14)
        w = 3.2
        S.pointe((q[0] - w * math.sin(a), q[1] + w * math.cos(a)), (q[0] + w * math.sin(a), q[1] - w * math.cos(a)),
                 (q[0] + math.cos(a) * long_pic, q[1] + math.sin(a) * long_pic), z + pts[0][2] * 1.3, 'os', spec=.6)


def pied(S, x, y, z, k=1.0, mat='peau'):
    """Un gros pied de Bowser : le talon, trois orteils bombés posés au sol,
    les griffes recourbées vers l'avant."""
    S.boule(x - 6 * k, y, 14 * k, 8 * k, z, mat, dz=7 * k, spec=.15)
    for i, (dx, dy) in enumerate(((12, 2), (20, 4), (26, 6))):
        S.boule(x + dx * k, y + dy * k - 2, 8 * k, 6 * k, z + 2 + i, mat, ang=10, dz=5 * k, spec=.2)
        griffe(S, (x + (dx + 6) * k, y + (dy + 2) * k - 1), 10 + i * 8, 10 * k, 2.8 * k, z + 8 + i)


def dessin(sans=()):
    W, H, ox, oy = TOILE
    S = Sculpt(W, H, ox, oy, RAMPES)
    S.sans = set(sans)
    S.brillant = {'peau': .2, 'os': .35}
    # -------------------------------------------------------------- l'aura (derrière tout)
    S.calque = 'Aura'
    aura_noire(S)
    # -------------------------------------------------------------- la queue de Mewtwo
    S.calque = 'Queue'
    # le dégradé : sombre à la base (sous la carapace), plus clair vers le bout
    S.tube([(66, 196, 19), (44, 212, 16), (24, 224, 13), (6, 230, 10.5), (-10, 224, 9), (-18, 210, 7.5), (-16, 196, 5.5)],
           -80, 'mauve', spec=.35, anneaux=13, dt=lambda u, v: -1.4 + 1.6 * clamp((66 - u) / 80))
    S.ton(courbe([(60, 188), (40, 202), (20, 214), (2, 220), (-10, 214), (-14, 202)]), .8, ep=1.0)
    S.pointe((-20, 198), (-12, 197), (-12, 176), -70, 'os', spec=.7, dz=3, sombre=2.0)   # la pointe d'os
    # -------------------------------------------------------------- la carapace
    S.calque = 'Carapace'
    CX, CY, RX, RY, ANG = 76, 112, 60, 86, -18
    # le dôme qui épouse le dos : bombé fort (plat = 1), il passe SOUS les épaules et le flanc
    P = plaques_irreg(CX - 4, CY - 2, RX - 6, RY - 6, ANG, 15, 11, rainure=2.2, biseau=3.6, fort=1.1, lisere=1.6)
    S.boule(CX, CY, RX, RY, -86, 'carapace', ang=ANG, dz=58, plat=1.0, spec=.55, relief=P)
    # l'épais rebord d'os, en volume, le long du bord bas et avant, strié de joints
    bord = []
    for k in range(25):
        t = math.radians(-24 + k * 9.2)
        a_, b_ = math.cos(t) * (RX - 3), math.sin(t) * (RY - 3)
        ca, sa = math.cos(math.radians(ANG)), math.sin(math.radians(ANG))
        bord.append((CX + a_ * ca - b_ * sa, CY + a_ * sa + b_ * ca, 8.5 - 3 * abs(k - 12) / 12))
    S.tube(bord, -30, 'os', spec=.45, anneaux=14, dz=8)
    # le haut du rebord passe AU-DESSUS de l'épaule et de la nuque
    haut = []
    for k in range(13):
        t = math.radians(258 + k * 7.5)
        a_, b_ = math.cos(t) * (RX - 3), math.sin(t) * (RY - 3)
        haut.append((CX + a_ * ca - b_ * sa, CY + a_ * sa + b_ * ca, 6.5 - 1.5 * abs(k - 6) / 6))
    S.tube(haut, 30, 'os', spec=.45, anneaux=7, dz=6)
    # les éraflures et les fissures du combat
    import random
    rnd = random.Random(4)
    for _ in range(9):
        x0, y0 = CX + rnd.uniform(-36, 26), CY + rnd.uniform(-46, 40)
        a_ = rnd.uniform(-.6, .6) - .7
        L_ = rnd.uniform(8, 16)
        S.ton([(x0, y0), (x0 + math.cos(a_) * L_, y0 + math.sin(a_) * L_)], 2.2, ep=.5)
        S.ton([(x0 + 1, y0 + 1), (x0 + math.cos(a_) * L_ + 1, y0 + math.sin(a_) * L_ + 1)], -1.8, ep=.5)
    for (x0, y0, pts) in ((48, 112, ((-6, 6), (-3, 12), (-8, 18))), (86, 92, ((5, 5), (3, 11), (8, 15))),
                          (60, 158, ((-5, 4), (-2, 10)))):
        S.ton([(x0, y0)] + [(x0 + a, y0 + b) for a, b in pts], -2.8, ep=.5)
    # les pointes : grandes, effilées, plantées dans une bague d'os ; la pointe fonce
    for a, L_ in ((-176, 30), (-156, 36), (-134, 40), (-112, 42), (-90, 38), (-68, 30), (164, 30), (144, 26),
                  (-46, 22), (124, 22)):
        t = math.radians(a + ANG)
        ux, uy = math.cos(t), math.sin(t)
        bx, by = CX + ux * RX * .7 * abs(math.cos(math.radians(a + 90))) ** .1, CY + uy * RY * .7
        bx, by = CX + (bx - CX), CY + (by - CY)
        qx, qy = -uy, ux
        zp = 22 if -130 < a < -40 else -12          # celles du haut sortent au-dessus du dos
        S.tube([(bx + qx * 7 * math.cos(math.radians(q)) + ux * 2.5 * math.sin(math.radians(q)),
                 by + qy * 7 * math.cos(math.radians(q)) + uy * 2.5 * math.sin(math.radians(q)), 2.4)
                for q in range(0, 361, 30)], zp - 4, 'os', spec=.5, dz=3)           # la bague
        S.pointe((bx - qx * 6.5, by - qy * 6.5), (bx + qx * 6.5, by + qy * 6.5), (bx + ux * L_, by + uy * L_), zp, 'os',
                 spec=.7, dz=7, sombre=2.4)
    # -------------------------------------------------------------- le bras et la jambe lointains
    S.calque = 'Jambe lointaine'
    S.boule(150, 192, 22, 25, -34, 'peau', ang=-8)
    S.boule(160, 216, 13, 15, -36, 'peau', ang=-14)
    pied(S, 160, 232, -32, .85)
    S.calque = 'Bras lointain'
    S.tube([(164, 100, 16), (182, 128, 12), (198, 142, 10), (206, 146, 8)], -34, 'peau', dz=10)
    S.boule(164, 98, 19, 17, -30, 'peau', ang=20, dz=12, spec=.2)                    # le deltoïde
    S.boule(176, 118, 11, 15, -30, 'peau', ang=-30, dz=8)                            # le biceps
    S.boule(192, 136, 15, 11, -28, 'peau', ang=36, dz=8, relief=stries(36, 5))       # l'avant-bras
    bracelet(S, [(196, 132, 6), (200, 148, 6)], -24, 3, -40, 8)
    S.boule(210, 150, 10, 9, -22, 'peau')
    for k in range(4):
        a = -30 + k * 26
        S.tube([(212, 150, 3.6), (212 + math.cos(math.radians(a)) * 9, 150 + math.sin(math.radians(a)) * 9, 3)], -20,
               'peau', dz=3)
        griffe(S, (212 + math.cos(math.radians(a)) * 10, 150 + math.sin(math.radians(a)) * 10), a + 40, 11, 2.4, -16)
    # -------------------------------------------------------------- le torse
    S.calque = 'Corps'
    S.boule(106, 90, 28, 18, -10, 'peau', ang=-24)                                    # le trapèze
    S.boule(100, 156, 15, 30, -2, 'peau', ang=8)                                      # le flanc
    S.boule(132, 158, 33, 42, 0, 'ventre', ang=-6, dz=26, relief=bandes(124, 11, -6, 1.6, .45), spec=.12)
    S.boule(154, 116, 20, 16, 2, 'peau', ang=-10, spec=.2)                            # le pectoral lointain
    S.boule(124, 118, 29, 20, 8, 'peau', ang=12, dz=20, spec=.22)                     # le pectoral proche
    S.ton(courbe([(102, 130), (124, 136), (146, 130)]), -1.4)
    S.ton(courbe([(140, 104), (143, 118), (144, 132)]), -1.0)
    # le cou épais
    S.boule(140, 82, 26, 20, -6, 'peau', ang=-30, relief=stries(-30, 6))
    # -------------------------------------------------------------- la tête
    S.calque = 'Tete'
    S.tf = (150, 60, 1.2, 2, -6)                     # la tête de Giga Bowser : grosse
    criniere_flammes(S, -2)
    S.tube([(140, 62, 5.5), (130, 68, 6), (122, 78, 6)], 0, 'peau', spec=.3, anneaux=4)   # le tube de nuque (Mewtwo)
    S.boule(154, 50, 21, 18, 6, 'peau', ang=-6, spec=.18)                              # le crâne
    # la gueule ouverte : l'intérieur, la langue
    S.plaque([(144, 60), (192, 62), (196, 90), (176, 82), (156, 76), (146, 70)], 2, 'bouche', biseau=4)
    S.boule(170, 78, 15, 4, 5, 'bouche', ang=18, dz=4, spec=.3)
    S.boule(172, 57, 21, 10, 10, 'peau', ang=6, dz=12, spec=.22)                       # le museau
    S.boule(191, 57, 4, 3.5, 18, 'peau', dz=4, spec=.2)                                # le bout du nez
    # la mâchoire inférieure de Giga Bowser : elle part de SOUS le crâne (la
    # charnière derrière l'œil), descend en s'ouvrant, épaisse et massive en
    # avant ; la gorge crème dessous, dans l'ombre
    S.calque = 'Machoire'
    S.boule(160, 104, 24, 8, 4, 'ventre', ang=14, dz=8, relief=bandes(100, 3.5, 14, .8, .2))    # la gorge
    S.boule(148, 70, 13, 13, 9, 'peau', dz=10, spec=.2)                               # la charnière (le masséter)
    S.plaque([(138, 70), (152, 72), (174, 80), (194, 87), (199, 93), (194, 101), (176, 105), (156, 104), (142, 96),
              (136, 84)], 12, 'peau', biseau=6, bombe=(.04, .12), spec=.3)
    S.ton(courbe([(150, 74.5), (174, 82.5), (195, 89)]), 1.4, ep=.6)                  # l'arête de la mâchoire
    S.ton(courbe([(146, 99), (170, 104), (194, 100)]), -1.2, ep=.8)                  # l'ombre dessous
    S.calque = 'Tete'
    S.ton([(186, 54), (189, 54)], -2.4)                                               # la narine
    S.calque = 'Machoire'
    for (x, y, h) in ((158, 77, 11), (168, 80, 16), (179, 84, 15), (190, 88, 11)):   # les crocs du bas qui remontent
        S.pointe((x - 2.8, y + 1), (x + 2.8, y + 2), (x + 1.6, y - h), 32, 'os', spec=.75, dz=2.5)
    S.calque = 'Tete'
    for (x, h) in ((162, 7), (172, 8), (182, 6)):                                     # les crocs du haut
        S.pointe((x - 1.8, 64), (x + 1.8, 64), (x - .6, 64 + h), 14, 'os', spec=.6, dz=2)
    S.boule(162, 42, 14, 6.5, 24, 'peau', ang=-14, dz=6, spec=.4)                     # l'arcade osseuse
    S.ton(courbe([(150, 46), (162, 47), (174, 43)]), -1.6)
    S.disque_lum(165, 50, 7.0, 3.0, 26, 'oeil', lambda u, v: 1.0 - .14 * abs(u - 166) - .2 * abs(v - 50), ang=-14)
    S.ligne([(166, 48), (166, 52.5)], 'oeil', .25, z=27)                               # la pupille fendue
    S.ton(courbe([(158, 54), (166, 55), (173, 52)]), -1.2)                             # la paupière du bas
    # les cornes énormes recourbées vers l'avant
    S.tube([(166, 36, 7), (172, 22, 6), (182, 12, 4.4), (194, 8, 2.4), (202, 10, .6)], -8, 'os', spec=.5, anneaux=6)
    S.tube([(144, 38, 10), (132, 24, 9), (128, 8, 7.4), (134, -6, 5.2), (146, -14, 3), (158, -14, .8)], 34, 'os',
           spec=.55, anneaux=8)
    S.tf = None
    # le collier clouté de Flowser
    S.calque = 'Corps'
    S.tube([(110, 98, 7), (132, 110, 7.5), (154, 112, 7.5), (170, 106, 6.5)], 12, 'carapace', spec=.4, dz=9)
    for (x, y) in ((116, 102), (128, 108), (141, 112), (154, 112), (165, 108)):
        S.boule(x, y, 2.8, 2.8, 22, 'metal', dz=2, spec=.9)
    lunettes_pendantes(S, 136, 126, 36)
    # -------------------------------------------------------------- la jambe proche
    S.calque = 'Jambe proche'
    S.tube([(112, 180, 24), (102, 212, 16), (100, 228, 13)], 14, 'peau', dz=16)
    S.boule(116, 190, 25, 22, 22, 'peau', ang=-14, dz=12, spec=.15)                   # le quadriceps
    S.boule(124, 204, 12, 12, 22, 'peau', ang=-20, dz=8)                              # le genou
    S.boule(96, 218, 15, 14, 20, 'peau', ang=-24, dz=10, spec=.1)                     # le mollet
    pied(S, 102, 232, 24, 1.0)
    # -------------------------------------------------------------- le bras proche, devant
    S.calque = 'Bras proche'
    S.tube([(108, 100, 21), (96, 136, 15), (120, 158, 15), (142, 168, 11)], 22, 'peau', dz=14)
    S.boule(88, 128, 12, 18, 26, 'peau', ang=14, dz=8)                                # le triceps
    S.boule(104, 124, 15, 19, 30, 'peau', ang=-24, dz=10, spec=.2)                    # le biceps
    # le deltoïde en trois faisceaux (pas une boule)
    S.boule(96, 102, 17, 21, 24, 'peau', ang=10, dz=13, spec=.25)
    S.boule(122, 104, 16, 20, 25, 'peau', ang=-30, dz=13, spec=.25)
    S.boule(108, 94, 23, 16, 27, 'peau', ang=-14, dz=15, spec=.3)
    S.boule(118, 154, 21, 15, 32, 'peau', ang=28, dz=12, spec=.15, relief=stries(118, 5))  # l'avant-bras
    S.ton(courbe([(96, 146), (104, 152), (110, 160)]), -1.0)
    bracelet(S, [(134, 154, 6.5), (139, 166, 7), (140, 178, 6.5)], 36, 4, -40, 10)
    S.boule(152, 174, 15, 13, 38, 'peau', ang=10, spec=.18)                           # la main, griffes ouvertes
    for k, (a, l) in enumerate(((-28, 12), (2, 14), (30, 13), (58, 11))):
        ar = math.radians(a)
        x0, y0 = 156 + math.cos(ar) * 8, 174 + math.sin(ar) * 8
        x1, y1 = x0 + math.cos(ar) * l * .7, y0 + math.sin(ar) * l * .7
        x2, y2 = x1 + math.cos(ar + .6) * l * .5, y1 + math.sin(ar + .6) * l * .5
        S.tube([(x0, y0, 4.6), (x1, y1, 4.0), (x2, y2, 3.4)], 40, 'peau', dz=4, spec=.15)
        griffe(S, (x2 + math.cos(ar + .9) * 1.5, y2 + math.sin(ar + .9) * 1.5), a + 70, 11, 2.8, 46)
    for (b1, b2, tip) in (((92, 82), (100, 80), (84, 60)), ((104, 80), (112, 82), (110, 58))):
        S.pointe(b1, b2, tip, 46, 'os', dz=5)
    S.ombre_ellipse(76, 112, 60, 86, -18, 9, 9, 1.6, ('Bras proche', 'Corps'))
    return S.rendu(doux=(3, .6, ('peau',)))
