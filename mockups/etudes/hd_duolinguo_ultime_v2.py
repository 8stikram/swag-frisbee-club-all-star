# -*- coding: utf-8 -*-
# LE MAÎTRE D'ÉCOLE, v2 (choix C du 29/12), découpé pour l'animation :
#  - deux vraies aigrettes de grand-duc et une crinière ronde (l'ancienne crête faisait feuillage) ;
#  - la mâchoire, le manteau, la cravate et les quatre téléphones sont des calques à part ;
#  - la mine du crayon et le nœud de cravate se voient, les griffes ne sont plus coupées.
from hd_duolinguo_ultime import *
from hd_jingle_ultime import chaine
RAMPES['chaine'] = RAMPES['corne']
NOM = "Le maître d'école"
TOILE2 = (456, 404, 160, 196)


def tete2(S, x, y, k, z, ang=0, ouvre=.6, dents=True, touffe=1.0, graine=1):
    """La tête de chouette, de trois quarts vers la droite. ouvre = le bec (0..1)."""
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k); Q = lambda P: [F(*p) for p in P]
    for rang, (q, n, L) in enumerate(((42, 19, 25), (37, 17, 22))):
        for i in range(n):
            t = math.radians(112 + (i + rang * .5) * 206 / n); plume(S, *F(math.cos(t) * q, math.sin(t) * q * .9), math.degrees(t) + ang + 16, L * k * (1 + .16 * ((i * 5) % 3)), 6.6 * k, z - 8 + rang * 3 + i % 2, 'nuit' if (i + rang) % 3 else 'vert', 'corne' if (i + rang) % 3 else 'nuit', .12)
    S.boule(*F(0, 0), 45 * k, 40 * k, z, 'vert', ang=ang, dz=26 * k, relief=barbules); r = random.Random(graine)
    for rang, (q, n) in enumerate(((39, 9), (31, 8), (23, 6))):
        for i in range(n):
            t = math.radians(188 + (i + rang % 2 * .5) * 158 / n); u, v = math.cos(t) * q * 1.08, math.sin(t) * q; plume(S, *F(u * .8, v * .8), math.degrees(t) + ang - 14, 17 * k, 4.6 * k, z + 27 * k + rang * 2, 'vert', 'nuit' if (i + rang) % 3 == 0 else 'vert', .05)
    disque(S, *F(28, 4), 19 * k, 25 * k, z + 25 * k, 20, graine + 1); disque(S, *F(-10, 4), 26 * k, 28 * k, z + 29 * k, 24, graine)
    oeil(S, *F(29, 2), 12.4 * k, z + 33 * k, .8); oeil(S, *F(-9, 2), 15.5 * k, z + 38 * k)
    # l'intérieur du bec, la langue, les dents qui n'ont rien à faire là
    o = ouvre * 26
    S.plaque(Q([(6, 14), (24, 14), (26, 22 + o * .7), (18, 27 + o), (10, 24 + o)]), z + 40 * k, 'chair', biseau=3, dt=lambda u, v: -1.6)
    if o > 4: S.tube([(*F(15, 20 + o * .5), 3.6 * k), (*F(19, 21 + o * .8), 3 * k), (*F(25, 20 + o * .8), 1.6 * k)], z + 43 * k, 'chair', spec=.6)
    S.calque = 'Machoire'
    S.plaque(courbe(Q([(5, 20 + o * .55), (12, 24 + o * .8), (20, 25 + o * .86), (25, 20 + o * .72), (23, 29 + o), (15, 34 + o), (7, 28 + o * .8)]), 3), z + 45 * k, 'bec', biseau=5 * k, dt=lambda u, v: -.8)
    if dents and o > 6:
        for u, l in ((9, 7), (14, 8), (19, 7)): S.pointe(F(u - 2, 24 + o * .82), F(u + 2, 24 + o * .82), F(u + .5, 24 + o * .82 - l), z + 46 * k, 'os')
        S.calque = 'Tete'
        for u, l in ((7, 9), (12, 7), (25, 8)): S.pointe(F(u - 2, 17), F(u + 2, 17), F(u, 18 + l), z + 46 * k, 'os')
    S.calque = 'Tete'
    S.plaque(courbe(Q([(4, 4), (13, -4), (22, 2), (29, 12), (31, 25), (26, 36), (24, 24), (16, 20), (6, 18)]), 3), z + 50 * k, 'bec', biseau=8 * k, spec=.5)
    S.ton(Q([(13, 0), (21, 8), (26, 20)]), 1.6, .9); S.ton(Q([(12, 11), (16, 12)]), -3)
    # les sourcils : deux lames de plumes noires, froncées sur le bec, qui filent en aigrettes
    for P, w in (([(15, 0), (4, -9), (-12, -17), (-30, -26), (-52, -46), (-40, -22), (-24, -11), (-8, -5)], 1), ([(17, -1), (24, -10), (36, -17), (52, -40), (49, -14), (38, -6), (27, -3)], .8)):
        S.plaque(Q(P), z + 53 * k, 'nuit', biseau=5 * k, spec=.15, relief=lambda u, v: (0, 0, -.8 if (u * .6 + v) % 5 < 1 else 0))
    # les deux aigrettes : de vraies cornes de plumes, serrées, qui montent du sourcil
    for cal, B in (('Aigrette lointaine', ((36, -24, 292, 46), (40, -20, 302, 58), (44, -16, 312, 46), (46, -10, 322, 32))),
                   ('Aigrette proche', ((-18, -34, 248, 40), (-25, -32, 240, 58), (-32, -29, 232, 76), (-38, -24, 224, 66), (-42, -17, 214, 48), (-44, -9, 204, 34)))):
        S.calque = cal
        for i, (u, v, d, l) in enumerate(B): plume(S, *F(u, v), d + ang, l * k * touffe, 7.4 * k, z + (54 if 'proche' in cal else 40) * k + i * 1.2, 'nuit', 'corne' if i % 2 else 'nuit', .2 if 'proche' in cal else -.16)
        P = B[2 if 'proche' in cal else 1]; plume(S, *F(P[0] + 3, P[1] + 3), P[2] + ang + 4, P[3] * .55 * k * touffe, 5 * k, z + 64 * k, 'vert', 'vert', .2 if 'proche' in cal else -.16)
    S.calque = 'Tete'

def crayon(S, a, b, z, r=10):
    L = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-u[1], u[0]); P = lambda s, t=0: (a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t)
    S.tube([(*P(0), r), (*P(16), r)], z, 'chair'); S.tube([(*P(16), r + 1), (*P(30), r + 1)], z + 1, 'corne', anneaux=4)
    for t in (-.62, 0, .62): S.plaque([P(30, (t - .34) * r), P(L - 40, (t - .34) * r), P(L - 40, (t + .34) * r), P(30, (t + .34) * r)], z + 6 - abs(t) * 4, 'bec', biseau=1.4, dt=lambda q, w, t=t: 1.2 - t * 1.6)
    S.pointe(P(L - 42, -r), P(L - 42, r), P(L), z + 2, 'os', dz=r); S.pointe(P(L - 17, -r * .5), P(L - 17, r * .5), P(L + 5), z + 26, 'corne')
    for s in (52, 66, 80): S.ton([P(s, -r * .5), P(s + 5, 0), P(s, r * .5)], -2)       # les traces de dents


def dessin(sans=()):
    S = neuf(sans, TOILE2)
    S.calque = 'Tel 1'; chaine(S, [(140, 34), (180, 58), (222, 48), (236, 14)], -70, .85); telephone(S, 236, -8, 1.3, -40, 12)
    S.calque = 'Tel 2'; chaine(S, [(60, 10), (8, -10), (-44, -40), (-58, -84)], -76, .8); telephone(S, -58, -104, 1.15, -46, -12)
    S.calque = 'Jambe lointaine'; jambe(S, (112, 104), (142, 146), (124, 185), -20, 1.15, 4, 1.2)
    S.calque = 'Manteau'
    for r, (y, n, L, w, h) in enumerate(((112, 15, 82, 10.5, 60), (84, 14, 72, 10.5, 58), (54, 13, 62, 10, 54), (26, 11, 50, 9.4, 46))):
        for i in range(n):
            t = i / (n - 1) * 2 - 1; sb = (i + r) % 3; plume(S, 78 + t * h, y - abs(t) * 6, 96 - t * 34, L * (1 - .1 * ((i * 5 + r) % 3)), w, 4 + r * 9 - abs(t) * 7, 'vert' if sb == 0 else 'nuit', 'nuit' if sb == 0 else 'corne' if sb == 1 else 'vert', -.06 * t, 1, (i + r) % 4 == 0)
    S.calque = 'Corps'
    pelage(S, 98, 62, 31, 54, 34, 'clair', 9, 16, 4.6, 16, 90, 26, 5)
    herisse(S, [(68, 30), (66, 70), (74, 104)], 46, 9, 26, lambda s: 96 - s * 14, 'nuit', 5, 6); herisse(S, [(128, 28), (131, 66), (126, 100)], 40, 9, 24, lambda s: 84 + s * 8, 'nuit', 8, 6)
    S.calque = 'Jambe proche'; jambe(S, (62, 116), (36, 152), (54, 184), 46, 1.35, 5, 1.2)
    S.calque = 'Bras lointain'
    S.tube([(132, 22, 14), (168, 44, 11), (186, 16, 9)], 10, 'nuit', relief=barbules); herisse(S, [(134, 24), (150, 36), (168, 50)], 20, 9, 28, 96, 'nuit', 9); herisse(S, [(168, 48), (178, 34), (186, 20)], 21, 7, 26, 60, 'vert', 10)
    crayon(S, (166, 118), (216, -126), 14); serre(S, 187, 12, 1.05, 30, -10, 1.0)
    S.calque = 'Col'
    herisse(S, [(18, 38), (20, 2), (58, -14), (122, -12), (146, 26)], 44, 27, 46, lambda s: 200 + s * 138, 'nuit', 6, 8.4); herisse(S, [(22, 34), (30, 8), (62, -4), (116, -2), (140, 26)], 52, 20, 32, lambda s: 196 + s * 146, 'vert', 11, 7)
    pelage(S, 90, -4, 40, 30, 60, 'nuit', 9, 18, 4.6, 14, 90, 40, 9, 'vert'); herisse(S, [(34, 22), (90, 24), (138, 18)], 76, 15, 24, lambda s: 138 - s * 92, 'vert', 7, 6)
    S.calque = 'Cravate'
    S.plaque(courbe([(106, 32), (113, 34), (124, 84), (112, 102), (99, 88)], 2), 106, 'rouge', biseau=5, dt=lambda u, v: -.4 - (1.2 if (u + v) % 15 < 4.5 else 0)); S.plaque([(100, 16), (118, 16), (115, 33), (104, 33)], 110, 'rouge', biseau=4); S.ton([(103, 22), (114, 30)], -1.6)
    S.calque = 'Tete'; tete2(S, 94, -40, 1.36, 92, 6, .5, touffe=1.25)
    S.calque = 'Bras proche'
    S.tube([(28, 34, 19), (-6, 76, 14), (22, 110, 10)], 110, 'vert', relief=barbules); pelage(S, 26, 38, 25, 24, 118, 'vert', 9, 19, 4.8, 18, 128, 34, 8, 'nuit')
    herisse(S, [(34, 22), (14, 46), (-6, 74)], 134, 11, 34, lambda s: 146 - s * 20, 'vert', 9, 7); herisse(S, [(-6, 74), (6, 94), (18, 108)], 132, 9, 38, lambda s: 146 - s * 56, 'nuit', 12, 7)
    serre(S, 26, 112, 1.35, 140, 34, 1.3)
    S.calque = 'Tel 3'; chaine(S, [(34, 118), (24, 152), (-14, 158), (-40, 132)], 150, .9); telephone(S, -44, 118, 1.6, 156, -16)
    S.calque = 'Tel 4'; telephone(S, -84, 30, 1.25, -30, 12); chaine(S, [(-76, 50), (-44, 72), (10, 60)], -40, .85)
    return S.rendu(doux=(2, .4, ('vert', 'clair')))
