# -*- coding: utf-8 -*-
# RYLO ZORGETA ULTIME v2 : la fusion des trois. Visage et corps coupés en deux + éclipse + crinière (C),
# ailes d'ombre (B), deux bras joints au Final Flash et deux bras de ténèbres dans le dos (A).
# Demande : « pas trop lisse les ombres, bien les dégradés » -> rampes plus longues à teinte qui tourne,
# fibres des muscles, plis, rayures, cuir ; lumière d'or de la boule, contre-jour violet côté noir.
from hd_rylo_ultime import *
import hd_rylo_ultime as K
RAMPES.update({
    'peau': ['#1c0a18', '#3c141e', '#642822', '#8c402a', '#b05c38', '#cc7c50', '#e29c6e', '#f2bc92', '#fcdab8', '#fff2de'],
    'noir': ['#030208', '#090712', '#110e1e', '#1b172c', '#28223e', '#383054', '#4e446e', '#6c608e', '#9488b4', '#cabfe2'],
    'or': ['#2c0c06', '#5a2006', '#8c3c06', '#ba600a', '#de8814', '#f6b02a', '#ffd04c', '#ffe682', '#fff6c0', '#fffff2'],
    'violet': ['#08020f', '#180628', '#2e0c4e', '#4a187a', '#6a2aa6', '#8c44cc', '#ae66e8', '#cc92fa', '#e8c4ff', '#fbf0ff'],
})
SOL = (238, 46)


def fibres(ax, ay, bx, by, pas=3.1, f=.55, gr=0):
    """La matière d'un muscle : des fibres qui suivent le membre, irrégulières."""
    L = math.hypot(bx - ax, by - ay) or 1; c, s = (bx - ax) / L, (by - ay) / L
    def r(u, v):
        t, q = (u - ax) * c + (v - ay) * s, -(u - ax) * s + (v - ay) * c
        w = (q + 1.6 * math.sin(t * .13 + gr)) / pas; h = math.sin(math.floor(w) * 12.9 + gr) * 43758.5; h -= math.floor(h)
        return (0, 0, -f if (w % 1 < .3 and math.sin(t * .11 + h * 6.3) > -.2) else (f * .5 if w % 1 > .8 and h > .5 else 0))
    return r


def cuir(u, v):
    """Le cuir noir usé : grain et rayures."""
    h = math.sin(int(u) * 12.9 + int(v) * 78.2) * 43758.5; h -= math.floor(h)
    return (0, 0, -.6 if h < .07 else .7 if h > .965 else (-.8 if (u * .7 + v * 1.3) % 23 < .9 and h < .8 else 0))


def bras_v2(S, noms, e, c, m, z, k, mat, garde, orn, gr=0, delt=True):
    """Un bras en deux pièces (haut / avant-bras) : faisceaux de muscles, tendons, brassard de cuir clouté."""
    L = math.hypot(c[0] - e[0], c[1] - e[1]) or 1; u = ((c[0] - e[0]) / L, (c[1] - e[1]) / L); n = (-u[1], u[0]); fb = fibres(*e, *c, gr=gr)
    P = lambda t, d=0: (e[0] + u[0] * L * t + n[0] * d * k, e[1] + u[1] * L * t + n[1] * d * k)
    S.calque = noms[0]
    S.tube([(*P(0), 11.5 * k), (*P(.5), 12 * k), (*P(1), 8.4 * k)], z, mat, dz=10 * k, relief=fb)
    S.tube([(*P(.2, 5), 5 * k), (*P(.5, 7), 6.6 * k), (*P(.9, 4), 3.6 * k)], z + 3, mat, dz=6 * k, relief=fb)
    S.tube([(*P(.24, -4), 6 * k), (*P(.55, -5.6), 8.2 * k), (*P(.94, -2), 4 * k)], z + 5, mat, dz=8 * k, relief=fb)
    if delt:
        for d, r in ((-7, 7.4), (0, 9), (7, 7.4)): S.tube([(*P(-.1, d * .7), r * k), (*P(.16, d), r * 1.05 * k), (*P(.42, d * .35), r * .4 * k)], z + 7 + (2 if d == 0 else 0), mat, dz=9 * k, relief=fb)
    L2 = math.hypot(m[0] - c[0], m[1] - c[1]) or 1; w = ((m[0] - c[0]) / L2, (m[1] - c[1]) / L2); q = (-w[1], w[0]); fb2 = fibres(*c, *m, gr=gr + 2)
    Q = lambda t, d=0: (c[0] + w[0] * L2 * t + q[0] * d * k, c[1] + w[1] * L2 * t + q[1] * d * k)
    S.calque = noms[1]
    S.tube([(*Q(-.04), 8.4 * k), (*Q(.3), 10.6 * k), (*Q(.68), 8.4 * k), (*Q(1), 6.2 * k)], z + 8, mat, dz=9 * k, relief=fb2)
    S.tube([(*Q(-.02, -3), 5 * k), (*Q(.26, -5.4), 6.4 * k), (*Q(.6, -3), 3 * k)], z + 10, mat, dz=8 * k, relief=fb2)
    S.tube([(*Q(.38), 11.4 * k), (*Q(.62), 10.2 * k), (*Q(.96), 8.4 * k)], z + 12, garde, dz=10 * k, bout=False, relief=cuir, spec=.25)
    for t in (.52, .66, .8): S.ton([Q(t, -11), Q(t + .03, 0), Q(t, 11)], -2, 1); S.ton([Q(t + .035, -11), Q(t + .065, 0), Q(t + .035, 11)], 1.2, .7)
    for t in (.59, .73): S.pointe(Q(t - .04, -8), Q(t + .04, -8), Q(t, -17), z + 13, 'acier'); S.boule(*Q(t, 0), 2 * k, 2 * k, z + 23 * k, orn, dz=2, spec=1)
    for t, r in ((.38, 11.8), (.95, 9)): S.tube([(*Q(t + .02 * (1 - (d / r) ** 2), d), 2.2 * k) for d in (-r, -r * .5, 0, r * .5, r)], z + 21 * k, orn, spec=.8)
    return Q


def jambe_v2(S, noms, h, g, p, z, k, sg=1):
    S.calque = noms[0]; pl = lambda u, v: (.4 * math.sin((v * .8 + u * .55 * sg) * .42), 0, -1.2 if (v * .8 + u * .55 * sg + 2 * math.sin(u * .3)) % 12 < 1.7 else .5 if (v * .8 + u * .55 * sg) % 12 > 10 else cuir(u, v)[2] * .6)
    S.tube([(*h, 18 * k), ((h[0] + g[0]) / 2 + sg * 2, (h[1] + g[1]) / 2, 18.5 * k), (*g, 12.5 * k)], z, 'noir', dz=14 * k, relief=pl)
    a = ((h[0] + g[0]) / 2, (h[1] + g[1]) / 2); S.tube([(a[0] - 17 * k, a[1] - 2, 2.6 * k), (a[0], a[1] + 5, 3 * k), (a[0] + 17 * k, a[1] - 2, 2.6 * k)], z + 14 * k, 'violet', relief=lambda u, v: (0, 0, -1 if int(u) % 4 == 0 else 0)); S.boule(a[0] + 2, a[1] + 5, 3.4 * k, 3.4 * k, z + 17 * k, 'or', spec=.9)
    S.calque = noms[1]
    F = lambda t, d=0: (g[0] + (p[0] - g[0]) * t + d * k, g[1] + (p[1] - 10 * k - g[1]) * t)
    S.tube([(*F(-.05), 11 * k), (*F(.42, -sg * 1.5), 14 * k), (*F(1), 9.4 * k)], z + 2, 'acier', dz=12 * k, dt=lambda u, v: -1.1 + .5 * cuir(u, v)[2])
    S.plaque([F(.02, -7), F(.02, 7), F(.5, 8), F(.96, 3), F(.96, -3), F(.5, -8)], z + 13 * k, 'acier', biseau=4 * k, relief=cuir, dt=lambda u, v: -.3); S.ton([F(.05), F(.92)], 1.6, .8)
    for t in (.3, .52, .74): S.ton([F(t, -14), F(t + .05, 0), F(t, 14)], -2.4, 1); S.ton([F(t + .05, -13), F(t + .1, 0), F(t + .05, 13)], 1.1, .7)
    S.boule(p[0] + 7 * k, p[1] - 6 * k, 19 * k, 8.5 * k, z + 12, 'acier', dz=10 * k, coupe=lambda u, v: v < p[1], dt=lambda u, v: -.9 + (-2 if abs((u - p[0]) / k - 4) < 1 or abs((u - p[0]) / k - 14) < 1 else 0))
    S.pointe((p[0] + 20 * k, p[1] - 11 * k), (p[0] + 22 * k, p[1] - 1), (p[0] + 37 * k, p[1] - 7 * k), z + 13, 'acier')
    S.boule(*g, 11.5 * k, 12.5 * k, z + 18, 'acier', dz=8 * k, spec=.4, dt=lambda u, v: -.7 + .5 * cuir(u, v)[2]); S.boule(*g, 5 * k, 5.6 * k, z + 25 * k, 'violet', dz=4, spec=1, amb=.25)
    S.pointe((g[0] - 7 * k, g[1] - 5 * k), (g[0] + 7 * k, g[1] - 5 * k), (g[0] + sg * 5, g[1] - 27 * k), z + 20, 'acier'); S.tube([(g[0] - 11 * k, g[1] + 12 * k, 2.2 * k), (g[0], g[1] + 15 * k, 2.6 * k), (g[0] + 11 * k, g[1] + 12 * k, 2.2 * k)], z + 24, 'or', spec=.8)


def aile_v2(S, x, y, sg, k, z, os, L):
    """L'aile d'ombre : lames de fumée nervurées, du noir de l'os au violet incandescent du bord, trouées."""
    O = [(x + sg * p[0] * k, y + p[1] * k) for p in os]
    for i, (a, l) in enumerate(L):
        q = i / (len(L) - 1) * (len(O) - 1); j = min(int(q), len(O) - 2); f = q - j; b = (O[j][0] + (O[j + 1][0] - O[j][0]) * f, O[j][1] + (O[j + 1][1] - O[j][1]) * f)
        a = math.radians(a); c, s = math.cos(a) * sg, math.sin(a); n = (-s, c); w = 16 * k; l *= k; R = random.Random(i + 3)
        g = [(b[0] + c * l * t + n[0] * w * h, b[1] + s * l * t + n[1] * w * h) for t, h in ((0, 1), (.3, 1.06), (.52, .98), (.6, .62), (.68, .84), (1, .04), (.8, -.42), (.72, -.2), (.6, -.72), (.3, -.96), (0, -1))]
        def dt(u, v, b=b, c=c, s=s, l=l, n=n, w=w, i=i):
            t, h = ((u - b[0]) * c + (v - b[1]) * s) / l, ((u - b[0]) * n[0] + (v - b[1]) * n[1]) / w
            return 3.1 * clamp(t - .1) ** 1.2 - .8 * (1 - abs(h)) + (-1.5 if abs(h - .05 * math.sin(t * 9)) < .07 else -.8 if (h * 3.2 + t * 2.2 + i) % 1 < .14 else 0)
        S.plaque(g, z + i, 'noir', biseau=5 * k, relief=lambda u, v, n=n, w=w, b=b: (.35 * math.sin(((u - b[0]) * n[0] + (v - b[1]) * n[1]) / w * 7) * n[0], .3 * math.sin(((u - b[0]) * n[0] + (v - b[1]) * n[1]) / w * 7) * n[1], 0), dt=dt)
        for m, X in enumerate(S.M):                                 # le bout de la plume s'allume
            if X == 'noir' and S.G[m] == S.g:
                u, v = m % S.W - S.ox, m // S.W - S.oy; t = ((u - b[0]) * c + (v - b[1]) * s) / l
                if t > .7 + .22 * BAY[v & 1][u & 1] + .06 * math.sin(u * .9): S.M[m] = 'violet'; S.T[m] -= .4
        S.ligne([g[2], g[3], g[4], g[5]], 'violet', .78, None, 1); S.ligne([g[5], g[6]], 'violet', .6, None, .9)
    S.tube([(*p, r * k) for p, r in zip(O, [10, 9, 7.6, 6, 3.4][:len(O)])], z + 22, 'noir', spec=.45, anneaux=11, relief=cuir)
    for i in range(1, len(O)):
        p, q = O[i], O[i - 1]; d = (p[0] - q[0], p[1] - q[1]); e = math.hypot(*d); d = (d[0] / e, d[1] / e); S.pointe((p[0] - d[1] * 4 * k, p[1] + d[0] * 4 * k), (p[0] + d[1] * 4 * k, p[1] - d[0] * 4 * k), (p[0] + d[0] * 20 * k, p[1] + d[1] * 20 * k - 9), z + 23, 'violet')


def eclipse(S, X, Y, r, z):
    """L'éclipse : couronne filandreuse, anneau de diamant, disque noir à reflet."""
    def cour(u, v):
        d = math.hypot(u - X, v - Y); a = math.atan2(v - Y, u - X); f = .5 + .3 * math.sin(a * 11 + 1.5 * math.sin(a * 4)) + .2 * math.sin(a * 29 + d * .04)
        return clamp(1.12 - (d - r) / (r * (.16 + .3 * f)) * .8 - .1 * (BAY[int(v) & 1][int(u) & 1]), .0, .97)
    n = 60; P = []
    for i in range(n * 2):
        a = i * math.pi / n; f = .5 + .3 * math.sin(a * 11 + 1.5 * math.sin(a * 4)) + .2 * math.sin(a * 29 + r * .05); P.append((X + math.cos(a) * r * (1.12 + .3 * f + (.24 if i % 15 == 0 else 0)), Y + math.sin(a) * r * (1.12 + .3 * f + (.24 if i % 15 == 0 else 0))))
    S.flamme(P, z, 'or', cour)
    S.disque_lum(X, Y, r, r, z + 2, 'noir', lambda u, v: clamp(.02 + .55 * (math.hypot(u - X, v - Y) / r) ** 9 + (.06 if (u * .5 + v) % 17 < 5 else 0) * BAY[int(v) & 1][int(u) & 1], 0, .5))


def reteinter(S, calques, de, vers, cond, dt=0):
    for i, m in enumerate(S.M):
        if m in de and S.C[i] in calques and S.E[i] is None and cond(i % S.W - S.ox, i // S.W - S.oy, S.N[i]): S.M[i] = vers; S.T[i] += dt


TOILE2 = (580, 420, 184, 206)


def dessin(sans=()):
    S = neuf(sans, TOILE2); S.brillant = {'acier': .2, 'or': .25}
    S.volants = {'Bras proche haut', 'Bras proche avant', 'Soleil', 'Tete', 'Sabre dents', 'Bras lointain avant'}
    S.calque = 'Eclipse'; eclipse(S, 98, -18, 92, -230)
    OS = [(0, 0), (46, -34), (98, -70), (160, -74)]; LA = [(100, 104), (86, 128), (70, 146), (54, 150), (38, 134), (20, 112), (4, 80)]
    S.calque = 'Aile lointaine'; aile_v2(S, 116, 30, 1, .96, -200, OS, LA)
    S.calque = 'Aile proche'; aile_v2(S, 84, 30, -1, 1.06, -170, OS, LA)
    S.calque = 'Criniere'
    for i, (P, r) in enumerate(((((44, -22), (4, -26), (-40, -8)), 11), (((44, -2), (-4, 10), (-52, 40)), 13), (((50, 18), (6, 46), (-38, 88)), 13), (((58, 34), (28, 80), (-8, 128)), 12))):
        P = [(98, -26), *P]; S.tube([(p[0], p[1], max(.6, r * (1 - (q / 3) ** 1.7))) for q, p in enumerate(P)], -110 + i * 4, 'or', dz=r * .8, relief=fibres(*P[1], *P[3], 2.7, 1.1, i), dt=lambda u, v: -1.5)
        reteinter(S, {'Criniere'}, {'or'}, 'noir', lambda u, v, N, P=P: S.G[(v + S.oy) * S.W + u + S.ox] == S.g and ((u - P[1][0]) * (P[3][0] - P[1][0]) + (v - P[1][1]) * (P[3][1] - P[1][1])) / ((P[3][0] - P[1][0]) ** 2 + (P[3][1] - P[1][1]) ** 2) > .56 + .2 * BAY[v & 1][u & 1] + .05 * math.sin(v), 1)
    S.calque = 'Cape'; lambeau(S, [(80, 40, 20), (52, 90, 24), (18, 134, 23), (-22, 168, 16)], -80, graine=4); lambeau(S, [(110, 60, 14), (118, 110, 20), (136, 150, 16), (150, 176, 11)], -82, graine=7)
    S.calque = 'Sabre ombre lointain'; sabre(S, 214, -82, -58, 122, -58, 1.12, 3)
    bras_v2(S, ('Ombre lointain haut', 'Ombre lointain avant'), (130, 22), (180, -14), (208, -62), -70, 1.02, 'violet', 'noir', 'or', 1); poing(S, 214, -78, 1.05, -44, -66, 'violet')
    S.calque = 'Sabre ombre proche'; sabre(S, -34, -88, -124, 126, -52, 1.18, 8)
    bras_v2(S, ('Ombre proche haut', 'Ombre proche avant'), (66, 22), (8, -8), (-28, -66), -64, 1.1, 'violet', 'noir', 'or', 4); poing(S, -34, -84, 1.12, -38, -114, 'violet')
    jambe_v2(S, ('Cuisse lointaine', 'Jambe lointaine'), (117, 106), (158, 144), (160, 200), -24, 1.0)
    jambe_v2(S, ('Cuisse proche', 'Jambe proche'), (84, 107), (48, 150), (18, 200), 2, 1.1, -1)
    # le buste : mi-chair, mi-ténèbres
    S.calque = 'Corps'; F = torse(S, 100, 32, 1.1, 0); g0 = S.g; fp = [fibres(100, 40, 100 + sg * 40, 30, 3.4, .6, 3) for sg in (-1, 1)]; fv = fibres(100, 40, 100, 110, 4, .35, 5)
    for i, m in enumerate(S.M):
        if S.C[i] == 'Corps' and m == 'peau': u, v = i % S.W - S.ox, i // S.W - S.oy; S.T[i] += (fp[u > 100](u, v) if v < 52 else fv(u, v))[2]
    fen = lambda v: 97 + 6 * math.sin(v * .16) + 2.6 * math.sin(v * .5) - (v - 30) * .05
    reteinter(S, {'Corps'}, {'peau'}, 'noir', lambda u, v, N: u < fen(v))
    S.ligne([(fen(v), v) for v in range(12, 112, 5)], 'violet', .85, None, 1.5)
    for P in (((94, 34), (80, 42), (70, 38), (62, 44)), ((92, 64), (82, 72), (72, 70)), ((94, 90), (84, 96), (80, 104)), ((80, 42), (76, 52), (82, 58))): S.ligne(P, 'violet', .7, None, 1)
    for i in range(3): S.pointe((76, 58 + i * 13), (78, 68 + i * 13), (54 + i * 4, 56 + i * 13), 6, 'noir')
    for P in (((112, 30), (124, 38), (120, 44)), ((108, 74), (118, 80))): S.ton(P, -2, .9); S.ton([(x, y + 1.4) for x, y in P], 1.4, .7)          # cicatrices
    ceinture(S, F, 22, 1.08)
    S.calque = 'Epaule lointaine'; epauliere(S, 148, 24, .9, 6, 1)
    bras_v2(S, ('Bras lointain haut', 'Bras lointain avant'), (144, 34), (182, 68), (214, 48), 14, .96, 'peau', 'noir', 'or', 7, False); main(S, 222, 38, 1.05, 32, -34, 'peau', 1)
    S.calque = 'Tete'; T = tete(S, 109, -15, 1.34, 40, 'or', 'or', masque=-1.5, sabang=-8, sabL=70); flamme_cheveux(S, 108, -18, 1.24, 42, 'or', 1.12, {0: 'noir', 1: 'noir', 8: 'noir', 4: 'noir'})
    # le visage : la lumière de la boule l'éclaire d'en face ; pommette, arête du nez, mâchoire serrée
    for i, m in enumerate(S.M):
        if S.C[i] == 'Tete' and S.E[i] is None and m in ('peau', 'noir') and 34 < S.Z[i] < 64:
            u, v = (i % S.W - S.ox - 109) / 1.34, (i // S.W - S.oy + 15) / 1.34
            if v < 21: S.T[i] += (3.3 if m == 'peau' else 1.3) + .1 * u - (1.6 if v < -6 else 0) - (.9 if v > 15 else 0)
    S.ton([T(8.4, -1), T(10.6, 4), T(11.6, 6.6)], 1.8, .9); S.ton([T(12.6, 2), T(13.4, 7), T(10, 9)], -2.6, .8); S.ton([T(14.6, 6.4), T(16.4, 8)], 1.6, 1); S.ton([T(5, 7.4), T(1, 12), T(2, 17)], -2.0, .9)
    S.flamme([T(u, v) for u, v in ((-9, -4.4), (5.6, 2.4), (4.4, 6.6), (-5.2, 5.4))], 65, 'noir', .02)
    S.flamme([T(u, v) for u, v in ((-6.6, -2), (4, 3), (3, 5.2), (-3.8, 4.2))], 67, 'violet', lambda u, v: clamp(1.02 - abs(u - T(0, 0)[0]) * .045, .5, 1)); S.disque_lum(*T(.6, 2.8), 1.7, 2.3, 69, 'feu', .5)
    S.ligne([T(-7, -2), T(-12, -7), T(-16, -9)], 'violet', .75, None, 1)                                                      # la braise file de l'œil
    for i, m in enumerate(S.M):                                     # les brins de la chevelure
        if m in ('or', 'noir') and S.C[i] == 'Tete' and S.E[i] is None:
            u, v = i % S.W - S.ox, i // S.W - S.oy; a = math.atan2(v + 2, u - 106); h = a * 34 + math.hypot(u - 106, v + 2) * .05; S.T[i] += -1.3 if h % 3 < .75 else .7 if h % 5 > 4.3 else -.3
    S.calque = 'Soleil'; soleil(S, *SOL, 20, 70)
    bras_v2(S, ('Bras proche haut', 'Bras proche avant'), (60, 38), (108, 88), (192, 76), 58, 1.14, 'noir', 'acier', 'or', 9); main(S, 210, 70, 1.22, 86, 10, 'noir', -1, True)
    S.calque = 'Epaule proche'; epauliere(S, 56, 28, 1.08, 74, -1)
    for X, Y, k, c in ((56, 28, 1.08, 'Epaule proche'), (148, 24, .9, 'Epaule lointaine')):      # acier martelé : gravures en rayons, entailles
        for i, m in enumerate(S.M):
            if S.C[i] == c and m == 'acier' and S.E[i] is None: u, v = i % S.W - S.ox, i // S.W - S.oy; S.T[i] += -1.1 + cuir(u, v)[2] * 1.1
        cal = S.calque; S.calque = c
        for q in range(8): a = q * math.pi / 4 + .3; S.ton([(X + math.cos(a) * 8 * k, Y + math.sin(a) * 7 * k), (X + math.cos(a + .25) * 14.5 * k, Y + math.sin(a + .25) * 12.6 * k)], -2.4, .9); S.ton([(X + math.cos(a) * 8 * k + 1.2, Y + math.sin(a) * 7 * k + 1), (X + math.cos(a + .25) * 14.5 * k + 1.2, Y + math.sin(a + .25) * 12.6 * k + 1)], 1.5, .6)
        S.calque = cal
    # les lumières : la boule d'or éclaire tout ce qui la regarde ; le violet cerne le côté noir
    D = lambda u, v: math.hypot(u - SOL[0], v - SOL[1])
    for i, m in enumerate(S.M):
        if m is None or S.E[i] is not None or m == 'feu' or S.C[i] in ('Eclipse', 'Soleil', 'Aile proche', 'Criniere'): continue
        u, v = i % S.W - S.ox, i // S.W - S.oy; d = D(u, v); N = S.N[i]; e = max(0, (N[0] * (SOL[0] - u) + N[1] * (SOL[1] - v)) / (d or 1)) * clamp(1.15 - d / 150)
        if e > .46 + .16 * BAY[v & 1][u & 1] and m in ('peau', 'noir', 'violet', 'acier'): S.M[i] = 'or'; S.T[i] += 1.2 + 4.4 * e
        else:
            S.T[i] += 3.4 * e
            if m == 'noir' and N[0] < -.1 and N[1] > .3 and N[2] < .72 - .1 * BAY[v & 1][u & 1]: S.M[i] = 'violet'; S.T[i] += 2.2
    return S.rendu(doux=(2, .22, ('peau', 'violet', 'noir')))


if __name__ == '__main__':
    d = dessin(); print(len(d['pal']), [len(r) for r in d['rows'][:1]])
