# -*- coding: utf-8 -*-
# BOMB-USOPRAT ULTIME v2 « LE PNEU-OMB », poli (choix du joueur : « a mais polish le bien »).
# Ce qui change : le feu en vraies langues avec braises, la jante jaune rouillée de l'ulti, une vraie chaîne,
# des crampons en chevrons, la bombe marquée et cabossée, la lumière du feu sur le métal, la fronde dans le dos,
# un bras mécanique à pistons, des gants cousus, une botte lacée. Nez en patate court (« moins Pinocchio »).
from hd_usoprat_ultime import *
TOILE = (560, 480, 268, 274)
C0 = (6, 6)


def langue(S, x, y, a, L, w, z, base, courbe, ph):
    """Une langue de feu qui ondule, claire au pied et rouge à la pointe."""
    n = 9; ca, sa = math.cos(a), math.sin(a); G, D = [], []
    for i in range(n + 1):
        t = i / n; q = L * t; h = courbe * L * t * t + w * .5 * math.sin(t * 5 + ph) * t; e = w * (1 - t) ** .8 * (.8 + .5 * math.sin(math.pi * min(1, t * 2.2)))
        G.append((x + ca * q - sa * (h - e), y + sa * q + ca * (h - e))); D.append((x + ca * q - sa * (h + e), y + sa * q + ca * (h + e)))
    S.flamme(G + D[::-1], z, 'feu', lambda u, v: clamp(base + .42 * (1 - ((u - x) * ca + (v - y) * sa) / L) ** 1.2 - .2 + .1 * BAY[int(v) & 1][int(u) & 1], .03, 1))


def criniere(S, z):
    R = random.Random(12); n = 15
    for c, (m, base, w) in enumerate(((1, .2, 15), (.78, .46, 12), (.55, .74, 9), (.34, 1.0, 6))):
        for i in range(n):
            t = i / (n - 1); a0 = math.pi * (1.1 + .74 * t); x, y = cerc(*C0, 108, a0); a = math.pi * (1.2 + .52 * t) + R.uniform(-.1, .1); L = 104 * m * (.62 + .55 * math.sin(math.pi * (.12 + .74 * t))) * R.uniform(.78, 1.16)
            langue(S, x, y, a, L, w, z + c * 3 + i * .01, base, R.uniform(-.22, .1), R.uniform(0, 6))
    for i in range(16): a = math.pi * R.uniform(1.12, 1.8); x, y = cerc(*C0, R.uniform(168, 224), a); r = R.choice((1, 1.4, 2)); S.flamme([(x - r, y), (x, y - r * 1.5), (x + r, y), (x, y + r)], z - 2, 'feu', R.choice((.4, .6, .85)))


def pneu2(S, cx, cy, R, r, z, a0=.1):
    P = lambda q, a: cerc(cx, cy, q, a); m, w = (R + r) / 2, (R - r) / 2; n = 24; N = 11
    for i in range(N):                                                                                           # pointes montées sur embase boulonnée
        a = a0 + i * 2 * math.pi / N; S.pointe(P(R - 2, a - .105), P(R - 2, a + .105), P(R + 30, a), z - 2, 'acier', dz=10); S.plaque([P(R - 5, a - .13), P(R + 6, a - .11), P(R + 6, a + .11), P(R - 5, a + .13)], z + 5, 'acier', biseau=3, relief=use)
    for i in range(n):                                                                                           # crampons en chevrons
        a = (i + .5) * 2 * math.pi / n; b = .092
        for k in (0, 1): S.plaque([P(R - 16 + k * 9, a - b), P(R - 7 + k * 13, a - b * .1), P(R - 16 + k * 9, a + b), P(R - 5 + k * 12, a + b), P(R + 3 + k * 5, a), P(R - 5 + k * 12, a - b)], z + 2 + k, 'gomme', biseau=3, relief=cuir)
    def flanc(u, v):
        q, a = math.hypot(u - cx, v - cy), math.atan2(v - cy, u - cx); d = cuir(u, v)[2]
        if abs(q - m + w * .5) < .9 or abs(q - m - w * .5) < .9: d -= 1.5
        if abs(q - m) < w * .34 and (a * 57.3 + 360) % 30 < 1.3: d -= 1.1                                         # stries du flanc
        if math.sin(a * 3 + .6) > .55 and h2(u // 2, v // 2) > .74: d += 1.1                                      # boue séchée
        return (0, 0, d)
    S.tube([(*P(m, i * math.pi / 30), w) for i in range(61)], z + 6, 'gomme', dz=w * .85, relief=flanc)
    for i in range(6):                                                                                           # rustines
        if i % 2: continue
        x, y = P(m + 2, i * 1.05 + 2.1); S.plaque([(x - 8, y - 6), (x + 8, y - 7), (x + 9, y + 6), (x - 7, y + 7)], z + w * .85 + 6, 'peau' if i == 2 else 'bois', biseau=2, relief=cuir)
    # la jante jaune rouillée, boulonnée
    S.tube([(*P(r + 2, i * math.pi / 24), 7.4) for i in range(49)], z + 22, 'or', dz=7, relief=lambda u, v: (0, 0, use(u, v)[2] - (1.6 if h2(u // 3, v // 3) > .8 else 0)))
    for i in range(12): x, y = P(r + 2, i * .5236 + .2); S.boule(x, y, 3.4, 3.4, z + 32, 'acier', dz=3, spec=.9)


def chaine(S, a, b, z, n=11, fl=16):
    """Des maillons en alternance : un de face, un de profil."""
    for i in range(n + 1):
        t = i / n; x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + fl * math.sin(math.pi * t); an = math.atan2(b[1] - a[1] + fl * math.pi * math.cos(math.pi * t), b[0] - a[0]); c, s = math.cos(an), math.sin(an)
        if i % 2: S.tube([(x - c * 5, y - s * 5, 2.4), (x + c * 5, y + s * 5, 2.4)], z + 2, 'acier', spec=.8)
        else: S.tube([(x + (c * math.cos(q) * 6 - s * math.sin(q) * 4), y + (s * math.cos(q) * 6 + c * math.sin(q) * 4), 2) for q in [k * .7854 for k in range(9)]], z, 'acier', spec=.8)


def gant2(S, x, y, k, z, ang, tient=False):
    gant(S, x, y, k, z, ang); a = math.radians(ang); q = lambda d, h: (x + (math.cos(a) * d - math.sin(a) * h) * k, y + (math.sin(a) * d + math.cos(a) * h) * k)
    for i in range(3): S.ton([q(8, -7 + i * 6.2), q(15, -6.4 + i * 6)], -2.4, 1.3)
    for i in range(4): S.ton([q(-6 + i * 3, -9 + i * .4), q(-5 + i * 3, -6)], -1.8, 1)
    S.tube([(*q(-13, -10), 3), (*q(-15, 0), 3.6), (*q(-13, 10), 3)], z + 12, 'blanc' if 'blanc' in RAMPES else 'acier', spec=.3)


def patate(S, x, y, L, r, ang, z):
    """Une seule patate, bosselée, avec ses narines."""
    a = math.radians(ang); q = lambda d, h=0: (x + math.cos(a) * d - math.sin(a) * h, y + math.sin(a) * d + math.cos(a) * h)
    t = lambda u, v: (.16 * math.sin(u * .33 + v * .2), .16 * math.sin(v * .4 - u * .15), -.7 if h2(u, v) < .05 else 0)
    S.tube([(*q(-4), r * .72), (*q(L * .35), r * .95), (*q(L * .75), r * 1.22), (*q(L), r * 1.12)], z, 'peau', dz=r * 1.2, spec=.5, relief=t)
    S.ton([q(L * .72, r * .8), q(L * .86, r * .72)], -3, 2.2); S.ton([q(L * .1, -r * .5), q(L * .16, r * .1)], -1.2, 1); S.ton([q(L * .24, -r * .6), q(L * .3, 0)], -1.2, 1)


def dessin(sans=()):
    S = neuf(sans, TOILE); S.volants = {'Bras proche haut', 'Bras proche avant', 'Visage', 'Bombe main', 'Bras lointain avant', 'Chaine', 'Nez'}
    S.calque = 'Fronde'; S.tube([(-96, 44, 9), (-122, -34, 10), (-130, -58, 11)], -9, 'bois', dz=8, relief=cuir); S.tube([(-130, -58, 10), (-156, -82, 8), (-162, -118, 8)], -10, 'bois', dz=8, relief=cuir); S.tube([(-130, -58, 10), (-116, -88, 8), (-122, -124, 8)], -8, 'bois', dz=8, relief=cuir)
    for x, y in ((-162, -110), (-122, -116)): S.tube([(x - 1, y - 6, 10), (x, y + 2, 10)], -4, 'acier', relief=use)
    S.tube([(-162, -112, 3.4), (-146, -78, 3.4), (-122, -118, 3.4)], -2, 'rose')
    S.calque = 'Cle'; cle(S, -114, 24, 1.5, -40, 184); S.boule(-114, 24, 15, 17, -34, 'acier', dz=9, relief=use)
    S.calque = 'Bras lointain haut'; S.tube([(104, 6, 14), (124, 18, 15), (148, 26, 11)], -20, 'peau', dz=12, relief=muscle((104, 6), (148, 26)))
    S.calque = 'Bras lointain avant'; S.tube([(146, 24, 12), (164, 0, 13), (178, -18, 10)], -18, 'peau', dz=12, relief=muscle((146, 24), (178, -18))); S.tube([(150, 8, 4), (160, 14, 4), (170, 16, 4)], -4, 'bois', relief=cuir); gant2(S, 186, -34, 1.5, -14, -62)
    S.calque = 'Bombe main'; bobomb(S, 193, -78, 1.5, -6)
    S.calque = 'Cuisse lointaine'; S.tube([(46, 104, 18), (62, 146, 15)], -24, 'violet', dz=14, relief=lambda u, v: (.25 * math.sin(v * .5 + u * .3), 0, cuir(u, v)[2]))
    S.calque = 'Jambe lointaine'; ressort(S, 64, 146, 200, 15, -18); S.plaque([(50, 138), (80, 138), (77, 154), (53, 154)], -6, 'bois', biseau=4, relief=cuir)
    S.calque = 'Crin'; criniere(S, -14)
    S.calque = 'Pneu'; pneu2(S, *C0, 122, 74, 0)
    S.calque = 'Chaine'; chaine(S, (-92, -56), (-86, 66), 60, 11, 0); chaine(S, (98, 58), (34, 112), 58, 8, 10)
    S.calque = 'Visage'
    bosse = lambda u, v: (0, 0, (-.7 if h2(u, v) < .025 else 0) - (.9 if abs(math.hypot(u + 30, v + 30) - 15) < .8 and u < -26 else 0) - (1.1 if (abs(v - 44 - (u + 34) * .5) < .7 or abs(v - 34 - (u + 34) * .5) < .6) and -48 < u < -30 else 0))
    S.boule(8, 6, 70, 70, 26, 'noir', dz=48, spec=1, relief=bosse)
    S.plaque([(-52, 16), (-46, 6), (-40, 16), (-30, 10), (-36, 20), (-30, 30), (-40, 25), (-46, 34), (-50, 24), (-60, 26)], 66, 'feu', biseau=1.5, dt=lambda u, v: -1.4)                         # la marque de l'explosion, peinte
    visiere(S, 18, -18, 54, 20, 68); yeux(S, 24, -18, 1.22, 94, 14, 12)
    for x in (-34, 70): S.boule(x, -14, 5, 5, 92, 'or', dz=4, spec=.8)
    for x, y, s in ((56, 30, -1), (-18, 32, 1)): S.ton([(x, y - 8), (x + s * -5, y), (x + s * -3, y + 8)], 1.8, 1.6)                                                                            # les plis du sourire
    sourire(S, 20, 40, 46, 30, 74, 10)
    S.calque = 'Nez'; patate(S, 36, 10, 34, 14.5, -6, 92)
    S.calque = 'Cuisse proche'; S.tube([(-34, 104, 21), (-46, 152, 18)], 40, 'violet', dz=17, relief=lambda u, v: (.25 * math.sin(v * .45 + u * .35), 0, cuir(u, v)[2])); S.plaque([(-52, 122), (-34, 118), (-30, 136), (-48, 140)], 58, 'bois', biseau=2, relief=cuir)
    for x, y in ((-50, 124), (-37, 121), (-33, 134), (-46, 138)): S.ton([(x - 2, y - 2), (x + 2, y + 2)], -2.4, 1)
    S.calque = 'Jambe proche'; S.tube([(-48, 150, 17), (-48, 168, 17)], 42, 'bois', dz=14, relief=cuir); botte(S, -46, 200, 1.5, 44, 'bois'); S.tube([(-66, 158, 6), (-48, 163, 7), (-30, 158, 6)], 60, 'peau', relief=cuir)
    for i in range(3): S.tube([(-38 + i * 5, 171 + i * 4, 1.8), (-22 + i * 5, 168 + i * 5, 1.8)], 70, 'acier')
    S.calque = 'Bras proche haut'; S.tube([(-88, 18, 14), (-104, 62, 12)], 58, 'acier', dz=12, anneaux=8, relief=use); S.tube([(-100, 22, 3.6), (-118, 60, 3.6)], 66, 'or', spec=.7); S.tube([(-78, 26, 3), (-92, 44, 3), (-92, 62, 3)], 74, 'rose')
    S.boule(-84, 10, 23, 22, 72, 'acier', dz=16, relief=use); S.boule(-84, 8, 9, 9, 88, 'feu', dz=5, spec=.6)
    for i in range(6): x, y = cerc(-84, 9, 16, i * 1.047 + .3); S.boule(x, y, 2.6, 2.6, 86, 'or', dz=2, spec=.8)
    S.calque = 'Bras proche avant'; S.tube([(-104, 66, 13), (-62, 92, 13)], 66, 'acier', dz=12, relief=use); S.tube([(-100, 56, 3.4), (-64, 79, 3.4)], 80, 'acier', anneaux=4); S.boule(-104, 64, 15, 15, 78, 'or', dz=9, relief=use); S.boule(-104, 64, 6, 6, 90, 'acier', dz=4, spec=.8); S.plaque([(-94, 66), (-74, 78), (-80, 90), (-98, 78)], 84, 'or', biseau=2, relief=use); gant2(S, -46, 100, 1.55, 82, 24)
    S.calque = 'Meche'; S.tube([(20, -106, 11), (24, -124, 9)], 46, 'acier', relief=use); S.tube([(13, -108, 3), (31, -110, 3)], 58, 'or'); S.tube([(24, -124, 3.8), (35, -140, 3.4), (22, -157, 3.2), (33, -174, 2.8)], 44, 'bois', anneaux=4)
    for (a, L, w, b) in ((-1.9, 34, 8, .3), (-1.2, 36, 8, .3), (-1.57, 46, 11, .55), (-1.57, 28, 7, .95)): langue(S, 33, -170, a, L, w, 50 + b * 4, b, .1 if a > -1.5 else -.1, 1)
    for x, y in ((14, -196), (54, -200), (46, -222), (20, -218)): S.flamme([(x - 2, y), (x, y - 3), (x + 2, y), (x, y + 2)], 52, 'feu', .8)
    # la lumière du feu : tout ce qui regarde vers le haut prend un liseré orange ; reflet violet froid par-dessous
    for i, m in enumerate(S.M):
        if m not in ('noir', 'gomme', 'acier', 'violet') or S.E[i] is not None: continue
        u, v = i % S.W - S.ox, i // S.W - S.oy; N = S.N[i]; b = .1 * BAY[v & 1][u & 1]
        if v < 40 and N[1] < (-.84 if m == 'noir' else -.7) - b * .6 and N[2] < .6: S.M[i] = 'feu'; S.T[i] += -1.5 + (.8 if v < -60 else 0)
        elif m in ('noir', 'gomme') and N[1] > .55 and N[2] < .62 - b: S.M[i] = 'violet'; S.T[i] += 1.2
    return S.rendu(doux=(2, .2, ('noir', 'gomme', 'peau', 'acier', 'violet', 'bois')))
