# -*- coding: utf-8 -*-
# FLOWSER, LE BOSS DE L'USINE (ch. 10) : la fusion totale Bowser x Mewtwo x
# Florian, AVANT Giga-Flowser. Même être que hd_giga_flowser_v3, plus petit :
#  - la PEAU change en cours de route : lilas de Mewtwo sur la tête et le torse,
#    verte et écailleuse vers les poings, les cuisses et le dos ; la limite
#    passe par des écailles, jamais par un trait ;
#  - les CORNES sortent de la peau : lilas à la base (les oreilles de Mewtwo),
#    os au bout ; la crinière rouge commence à brûler par ses pointes ;
#  - la CARAPACE épouse le dos, son rebord passe sur l'épaule (comme Giga) ;
#  - les LUNETTES rondes de Florian, encore entières, sur le nez ; son vieux
#    jean déchiré sur les hanches ;
#  - le tube de nuque et la queue de Mewtwo ; le feu psychique dans la main.
# Repère : 96 x 120 (sol en y = 120, milieu des pieds x = 50) dans TOILE.
import math, random
import hd_giga_sculpt as HG
from hd_giga_sculpt import Sculpt, ecailles, bandes, stries, courbe, plaques_irreg, clamp, _norm
from hd_giga_flowser_v3 import langue, braises

TOILE = (152, 136, 26, 16)
RAMPES = {
    'lilas': ['#140b22', '#2b1a45', '#48306b', '#694f92', '#8b70b4', '#ab92d0', '#ccb8e9', '#efe4fc'],
    'mue':   ['#100d20', '#222340', '#373e58', '#4f5e6c', '#6a807a', '#8fa690', '#b9caa8', '#e2efcc'],
    'vert':  ['#0c0f1a', '#1a2330', '#283d3a', '#3b5a3c', '#557a3e', '#7a9e48', '#a9c45e', '#dbea98'],
    'ventre': ['#2c1a30', '#573449', '#855663', '#b07d76', '#d0a488', '#e8c8a0', '#f7e4c0', '#fffaea'],
    'carapace': ['#04070a', '#0b1615', '#142822', '#1f3e31', '#2f5a42', '#477a56', '#6c9e74', '#a8cfa2'],
    'os': ['#231a18', '#453430', '#6b563f', '#937d57', '#b8a276', '#d6c598', '#ece0bc', '#fffbea'],
    'crin': ['#2a0410', '#5a0a14', '#941818', '#cc3018', '#f0581c', '#ff902c', '#ffc858', '#fff2b4'],
    'psy': ['#14042a', '#34107a', '#5c24b8', '#9040ec', '#c878ff', '#f0b8ff', '#ffffff'],
    'verre': ['#1c2434', '#54688c', '#a8bcd8', '#dfeaf6', '#ffffff'],
    'iris': ['#3a0c08', '#c8400c', '#ff8c20', '#ffd070'],
    'monture': ['#07060c', '#17151f', '#2e2b3a', '#565166', '#9a94ac'],
    'bouche': ['#12040c', '#360a1c', '#641630', '#9c2c48', '#d65a6c'],
    'jean': ['#0a0e22', '#141f42', '#213463', '#334f88', '#4c70ac', '#7296cc', '#a8c4e6'],
    'metal': ['#0c0c14', '#2c2c38', '#565664', '#8c8c9a', '#c8c8d4', '#ffffff'],
}


class Sculpture(Sculpt):
    """Le sculpteur de Giga-Flowser, sans aucune trame, avec un contre-jour à droite."""
    def rendu(self, **k):
        garde = HG.BAYER; HG.BAYER = ((7.5,) * 4,) * 4
        try: return super().rendu(**k)
        finally: HG.BAYER = garde

    def _palette(self, tons, plafond):
        W, M = self.W, self.M; out = list(tons)
        for i, m in enumerate(M):
            if m is None or i % W > W - 4 or self.E[i] is not None or m in ('monture', 'bouche'): continue
            if M[i + 1] is not None and M[i + 2] is None and M[i - 1] is not None: out[i] = max(tons[i], min(len(self.R[m]) - 4, tons[i] + 2, 4))
            elif M[i + 1] is not None and self.G[i + 1] != self.G[i] and tons[i + 1] is not None and tons[i] == 0 == tons[i + 1]: out[i] = 1
        # un pixel seul de son ton dans un aplat : il prend celui des voisins
        for i, m in enumerate(M):
            if m is None or self.E[i] is not None or not W < i < len(M) - W: continue
            v = [out[j] for j in (i - 1, i + 1, i - W, i + W) if M[j] == m and self.E[j] is None]
            if len(v) == 4 and v.count(v[0]) >= 3 and abs(out[i] - v[0]) == 1: out[i] = max(set(v), key=v.count)
        self.tons = out
        return super()._palette(out, plafond)


NIV_PSY = ((.18, 1.0), (.38, .8), (.6, .58), (.8, .36), (1.0, .18))


def griffe(S, x, y, ang, L, w, z):
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    S.pointe((x - s * w, y + c * w), (x + s * w, y - c * w), (x + c * L - s * .8, y + s * L + c * .8), z, 'os', spec=.7, dz=1.4)


def pied(S, x, y, z, k=1.0):
    """Le talon, trois orteils posés à plat, les griffes vers l'avant."""
    S.tube([(x - 6 * k, y - 1, 5.0 * k), (x + 3 * k, y - .5, 4.8 * k), (x + 10 * k, y + 1, 3.6 * k)], z, 'peau', dz=4 * k)
    for i, (dx, dy) in enumerate(((13, -.6), (12, 1.2), (9, 2.4))):
        S.boule(x + dx * k, y + dy * k, 4.0 * k, 2.8 * k, z + 2 + i, 'peau', ang=8, dz=3 * k)
        griffe(S, x + (dx + 2.8) * k, y + (dy + .5) * k, 12, 5.2 * k, 1.5 * k, z + 5 + i)


def flamme_psy(S, x, y, h, z, graine, larg=4.2, ang=-90):
    for k, (dx, a, q) in enumerate(((-2.2, -14, .62), (2.4, 12, .7), (0, 0, 1.0))):
        langue(S, (x + dx, y), h * q, larg * (.7 + .3 * q), ang + a, 'psy', NIV_PSY, z + k, graine + k, ondes=1.0, ampl=.12, boucle=.35 - .3 * k)


def fondre(S, champ, graine=3, pas=3.4):
    """La peau mue : lilas (Mewtwo) -> verte (Bowser). champ(u, v, calque) va de
    0 (lilas) à 1 (vert) ; chaque écaille bascule d'un bloc, le ton ne change pas."""
    W, ox, oy = S.W, S.ox, S.oy; rnd = random.Random(graine); memo = {}
    for i, m in enumerate(S.M):
        if m != 'peau': continue
        u, v = i % W - ox + .5, i // W - oy + .5
        b = int(math.floor(v / (pas * .8))); a = int(math.floor(u / pas - .5 * (b & 1)))
        if (a, b) not in memo: memo[a, b] = rnd.uniform(-.26, .26)
        cu, cv = (a + .5 + .5 * (b & 1)) * pas, (b + .5) * pas * .8
        f = champ(cu, cv, S.C[i]) + memo[a, b]
        S.M[i] = 'lilas' if f < .42 else 'mue' if f < .58 else 'vert'
        if f >= .40:                                   # les écailles se lèvent : arête claire en haut à gauche, creux en bas
            du, dv = (u - cu) / pas, (v - cv) / (pas * .8); k = min(1, (f - .36) * 2.2)
            if dv > .28 or du > .34: S.T[i] -= .75 * k
            elif dv < -.24 and du < .1: S.T[i] += .45 * k


def champ(u, v, cal):
    if cal in ('Bras proche', 'Bras lointain'): return clamp((v - 44) / 40) * 1.0 + .02 + .12 * (cal == 'Bras lointain')
    if cal.startswith('Jambe'): return clamp((v - 74) / 20) * .8 + .2
    if cal == 'Corps': return clamp((50 - u) / 26) * .55 + clamp((v - 72) / 40) * .3
    if cal == 'Queue': return clamp((u - 14) / 26) * .7
    if cal in ('Tete', 'Machoire'): return clamp((52 - u) / 18) * .5 + clamp((20 - v) / 20) * .1
    return .2


def corne(S, pts, z, n, base):
    """Une corne qui sort de la peau : la gaine lilas de Mewtwo devient de l'os."""
    S.tube(pts, z, 'os', spec=.5, anneaux=n, dz=pts[0][2])
    S.tube([(p[0], p[1], p[2] + .9) for p in base], z + 1.2, 'peau', spec=.2, dz=pts[0][2])


def lunettes(S):
    """Les lunettes rondes de Florian, entières : elles tiennent sur le museau."""
    for (cx, cy, rx, ry, z, dx) in ((78.6, 31.4, 3.9, 5.0, 40, .6), (67.4, 32.2, 5.6, 5.8, 46, 1.2)):
        S.disque_lum(cx, cy, rx, ry, z, 'verre', lambda u, v, cy=cy: .92 - .30 * clamp((v - cy) / 5))
        S.disque_lum(cx + dx, cy + .6, 2.3, 2.7, z + .2, 'iris', lambda u, v, cx=cx + dx, cy=cy: .9 - .5 * clamp((math.hypot(u - cx, v - cy - .6) - .6) / 2))
        S.disque_lum(cx + dx + .4, cy + .7, .8, 1.8, z + .3, 'iris', 0)
        S.flamme([(cx - rx, cy - ry), (cx + rx, cy - ry), (cx + rx, cy - 1.0), (cx - rx, cy - 3.6)] if cx < 70 else [(cx - rx, cy - ry), (cx + rx, cy - ry), (cx + rx, cy - 3.0), (cx - rx, cy - 1.6)], z + .4, 'peau' if 0 else 'verre', .22)
        n = 40
        for ep in (0, .7):
            for k in range(n):
                t = 2 * math.pi * k / n
                S.px(cx + math.cos(t) * (rx + ep), cy + math.sin(t) * (ry + ep), 'monture', .28 if math.sin(t + .7) > -.75 else .8, z=z + 1 + ep)
        S.px(cx - rx * .45, cy + ry * .35, 'verre', 1, z=z + 2); S.px(cx - rx * .45 + 1, cy + ry * .35 + 1, 'verre', 1, z=z + 2)
    S.ligne([(72.8, 30.8), (74.6, 30.2), (75.4, 30.6)], 'monture', .3, z=60); S.ligne([(72.8, 31.8), (75.0, 31.2)], 'monture', .55, z=60)
    S.ligne([(61.6, 31.6), (50.6, 30.0)], 'monture', .3, z=60); S.ligne([(61.6, 30.8), (50.6, 29.2)], 'monture', .7, z=60)


def pointes_dos(S, CX, CY, RX, RY, ANG, liste, ouvrir=1.0):
    for (a, L, r, zp) in liste:
        t = math.radians(a + ANG); ux, uy = math.cos(t), math.sin(t); bx, by = CX + ux * RX * r, CY + uy * RY * r; qx, qy = -uy, ux
        S.tube([(bx + qx * 3.7 * math.cos(math.radians(q)) + ux * 1.3 * math.sin(math.radians(q)), by + qy * 3.7 * math.cos(math.radians(q)) + uy * 1.3 * math.sin(math.radians(q)), 1.3) for q in range(0, 361, 40)], zp - 2, 'os', spec=.4, dz=1.6)
        S.pointe((bx - qx * 3.4, by - qy * 3.4), (bx + qx * 3.4, by + qy * 3.4), (bx + ux * L, by + uy * L), zp, 'os', spec=.7, dz=4, sombre=1.6)


def dessin(sans=(), brut=False):
    W, H, ox, oy = TOILE
    S = Sculpture(W, H, ox, oy, dict(RAMPES, peau=RAMPES['lilas']))
    S.sans = set(sans); S.brillant = {'peau': .16, 'os': .3, 'carapace': .3}
    # ---------------------------------------------------------- la queue de Mewtwo
    S.calque = 'Queue'
    S.tube([(38, 97, 8.5), (24, 106, 7.4), (8, 110, 6.0), (-7, 106, 5.0), (-15, 95, 4.6), (-13, 84, 4.8), (-9, 78, 5.8)], -60, 'peau', spec=.25, anneaux=15, dz=6)
    S.boule(-8, 76, 7.4, 6.4, -55, 'peau', ang=-40, dz=6, spec=.3)
    # ---------------------------------------------------------- la carapace
    S.calque = 'Carapace'
    CX, CY, RX, RY, ANG = 33, 62, 25, 34, -16
    ca, sa = math.cos(math.radians(ANG)), math.sin(math.radians(ANG))
    P = plaques_irreg(CX - 6, CY - 1, RX - 3, RY - 3, ANG, 11, 23, rainure=1.3, biseau=2.2, fort=.9, lisere=1.3)
    S.boule(CX, CY, RX, RY, -44, 'carapace', ang=ANG, dz=26, plat=1.0, spec=.5, relief=P)
    arc = lambda a0, a1, n, r0, r1: [(CX + math.cos(math.radians(a0 + (a1 - a0) * k / n)) * (RX - 1.4) * ca - math.sin(math.radians(a0 + (a1 - a0) * k / n)) * (RY - 1.4) * sa,
                                      CY + math.cos(math.radians(a0 + (a1 - a0) * k / n)) * (RX - 1.4) * sa + math.sin(math.radians(a0 + (a1 - a0) * k / n)) * (RY - 1.4) * ca,
                                      r0 + (r1 - r0) * math.sin(math.pi * k / n)) for k in range(n + 1)]
    S.tube(arc(-20, 200, 22, 2.8, 4.2), -18, 'os', spec=.4, anneaux=13, dz=4)
    for (x, y, dx, dy) in ((18, 54, 7, -5), (24, 78, 6, -6), (27, 48, 5, -5)):
        S.ton([(x, y), (x + dx, y + dy)], 1.6, ep=.5); S.ton([(x + 1, y + 1), (x + dx + 1, y + dy + 1)], -1.4, ep=.5)
    pointes_dos(S, CX, CY, RX, RY, ANG, [(-178, 16, .72, -8), (-150, 19, .72, -7), (-122, 21, .72, -6), (-94, 20, .74, -5), (154, 15, .72, -8), (128, 13, .72, -9)])
    # ---------------------------------------------------------- bras lointain : la main psychique
    S.calque = 'Jambe lointaine'
    S.tube([(60, 88, 11), (65, 102, 8), (63, 113, 6.4)], -26, 'peau', dz=9)
    S.boule(61, 92, 10.5, 12, -24, 'peau', ang=-14, dz=8); S.boule(66, 104, 6.6, 7, -20, 'peau', ang=-14, dz=5)
    pied(S, 65, 116.4, -18, .92)
    S.calque = 'Bras lointain'
    S.tube([(69, 53, 8), (80, 63, 6.4), (90, 56, 5.6), (96, 49, 4.6)], -22, 'peau', dz=6)
    S.boule(70, 52, 9, 8.4, -19, 'peau', ang=28, dz=7, spec=.2)
    S.boule(77, 60, 7.6, 6, -18, 'peau', ang=40, dz=5); S.boule(87, 58.6, 8.2, 5.8, -17, 'peau', ang=-36, dz=5)
    S.tube([(91.4, 51.0, 3.0), (96.0, 57.0, 3.0)], -12, 'monture', spec=.5, dz=3)
    S.pointe((94.6, 56.8), (97.2, 54.6), (101.2, 60.4), -8, 'os', spec=.6, dz=2); S.pointe((91.8, 53.6), (94.2, 51.4), (92.0, 47), -13, 'os', spec=.6, dz=2)
    S.boule(98.6, 47.4, 5.4, 4.6, -12, 'peau', ang=-30, dz=4, spec=.2)
    for k, (a, l) in enumerate(((-150, 6.5), (-104, 8), (-62, 8), (-14, 6.5))):          # la paume vers le ciel, les doigts ronds de Mewtwo, griffus
        r = math.radians(a); x1, y1 = 98.6 + math.cos(r) * l, 46.4 + math.sin(r) * l
        S.tube([(98.6 + math.cos(r) * 3, 46.6 + math.sin(r) * 3, 2.4), (x1, y1, 2.2)], -10 + (k % 3), 'peau', dz=2.4); griffe(S, x1, y1, a * .6 - 36, 5, 1.5, -6)
    S.calque = 'Feu'
    flamme_psy(S, 99.4, 39.6, 23, -40, 12, 5.2); braises(S, 99, 24, 9, 9, 'psy', 8, z=-41)
    # ---------------------------------------------------------- le torse
    S.calque = 'Corps'
    S.boule(44, 50, 15, 10, -8, 'peau', ang=-24, dz=8)                                          # le trapèze
    S.boule(41, 76, 9, 16, -4, 'peau', ang=6, dz=8)                                             # le flanc
    for k, (x, y) in enumerate(((44, 68), (45, 73.4), (46.6, 78.6))): S.boule(x, y, 5.6, 2.9, 3 - k * .3, 'peau', ang=24, dz=3.4)       # le dentelé
    S.boule(60, 79, 14.5, 17, 6, 'ventre', ang=-4, dz=13, amb=.24, relief=bandes(62, 5.6, -5, 1.3, .5), spec=.12)
    S.boule(68, 61.4, 9.6, 8.4, 12, 'peau', ang=-14, dz=8, spec=.25, amb=.24)
    S.boule(56, 62, 12.4, 9.8, 15, 'peau', ang=10, dz=9, spec=.25, amb=.22)
    S.ton(courbe([(46, 68.6), (55, 72.0), (63.6, 69.6)]), -1.2)
    S.boule(58, 45, 12, 9.6, -4, 'peau', ang=-24, dz=8)                                          # le cou
    # le jean déchiré de Florian, tendu sur les hanches
    S.plaque(courbe([(35, 86), (46, 89), (58, 91), (70, 88.6), (72, 93), (69, 99.6), (60, 97.4), (52, 100.6), (42, 101), (35, 97)]), 13, 'jean', biseau=3.4, bombe=(.1, -.05))
    S.tube([(35, 86.6, 1.7), (47, 90.0, 1.7), (59, 91.6, 1.7), (71, 89.0, 1.6)], 17, 'monture', spec=.4, dz=2); S.boule(61, 91.6, 2.3, 2.3, 20, 'metal', dz=1.4, spec=.8)
    # ---------------------------------------------------------- la tête
    S.calque = 'Tete'
    # le tube de nuque de Mewtwo, collé au cou
    S.tube([(50, 32, 2.9), (43.6, 38, 3.2), (42.6, 47, 3.8)], 3, 'peau', spec=.3, anneaux=4, dz=3)
    crin(S)
    corne(S, [(71, 21, 3.4), (76, 13, 2.9), (83, 9.4, 1.9), (89, 10.4, .5)], 2, 6, [(70.4, 22.6, 3.4), (73.0, 17.8, 3.0)])
    S.boule(60, 30, 12.6, 11.4, 6, 'peau', ang=-6, dz=11, spec=.2, amb=.18)                               # le crâne
    S.boule(56, 37, 8.6, 7.6, 9, 'peau', ang=10, dz=8, spec=.16)                                 # la joue, le masséter
    S.plaque([(58, 38), (84, 38), (88, 44), (82, 47.4), (68, 47), (58, 44)], 7, 'bouche', biseau=3)
    S.boule(74.4, 36.6, 13.6, 7.2, 15, 'peau', ang=7, dz=9, spec=.25, amb=.26)                            # le museau
    S.boule(85.4, 35.6, 3.4, 3.0, 21, 'peau', dz=3.4, spec=.3, amb=.3)
    S.ton([(85.6, 34.8), (87.0, 35.0)], -3)                                                       # la narine
    S.ton(courbe([(62, 42.4), (72, 43.4), (84, 42.0)]), -1.4)
    for (x, h) in ((67.4, 3.6), (73.6, 4.6), (79.8, 4.2), (84.6, 3.2)): S.pointe((x - 1.4, 42.2), (x + 1.4, 42.2), (x + .2, 42.4 + h), 24, 'os', spec=.6, dz=1.4)
    # la mâchoire, d'une pièce avec la joue
    S.calque = 'Machoire'
    S.plaque(courbe([(54, 42), (60, 44.4), (70, 46.8), (82, 46.4), (86.4, 47.6), (84.6, 51.4), (76, 54), (65, 53.4), (57, 49.6)]), 13, 'peau', biseau=3.0, bombe=(-.05, -.05), spec=.2, amb=.2)
    S.boule(68, 53.4, 9, 3.2, 5, 'ventre', ang=4, dz=3)
    for (x, y, h) in ((70.6, 47.4, 4.6), (77.0, 47.6, 6.4), (83.0, 47.4, 4.4)): S.pointe((x - 1.5, y), (x + 1.5, y), (x + .5, y - h), 27, 'os', spec=.7, dz=1.4)
    S.calque = 'Tete'
    S.boule(66, 25.6, 9.2, 3.4, 17, 'peau', ang=16, dz=4, spec=.3)                               # l'arcade, froncée au-dessus des verres
    S.boule(79, 26.0, 4.4, 2.6, 17, 'peau', ang=-24, dz=3, spec=.3)
    lunettes(S)
    corne(S, [(55, 21, 4.6), (48, 13, 4.2), (47, 4, 3.2), (52, -3, 2.0), (59, -6, .5)], 26, 8, [(56, 22.6, 4.6), (50.6, 16.4, 4.1)])
    # l'oreille pointue de Mewtwo devenue celle du roi
    S.plaque([(51, 27), (42, 21.4), (36.4, 20.6), (41, 27.4), (49, 32.4)], 22, 'peau', biseau=2, bombe=(-.1, -.1)); S.ton([(48.4, 28.4), (42, 24.0)], -2)
    # le collier à pointes
    S.calque = 'Corps'
    S.tube([(43, 49.6, 3.2), (53, 55.0, 3.4), (64, 56.6, 3.4), (73, 53.6, 3.0)], 15, 'monture', spec=.5, dz=4)
    for (x, y, a) in ((47.4, 53, 116), (54.4, 56, 104), (61.6, 57.2, 92), (68.6, 56, 76)):
        r = math.radians(a); q = (-math.sin(r) * 1.9, math.cos(r) * 1.9)
        S.pointe((x - q[0], y - q[1]), (x + q[0], y + q[1]), (x + math.cos(r) * 5.4, y + math.sin(r) * 5.4), 21, 'os', spec=.7, dz=1.6)
    # ---------------------------------------------------------- la jambe proche
    S.calque = 'Jambe proche'
    S.tube([(45, 90, 12), (41, 104, 8.4), (41, 113, 7)], 10, 'peau', dz=9)
    S.boule(46.6, 94, 12.2, 11.4, 14, 'peau', ang=-16, dz=8, spec=.15); S.boule(50.4, 101.6, 6.4, 6.2, 15, 'peau', ang=-20, dz=5)
    S.boule(38.6, 107, 7.4, 7.4, 13, 'peau', ang=-20, dz=6)
    S.plaque(courbe([(34.4, 88), (46, 90.4), (57, 92.4), (58.4, 98), (55.4, 101.4), (52.6, 98.6), (49.6, 103.4), (45.4, 99.6), (41.8, 104.6), (38, 100), (34.4, 102), (32.6, 95)]), 24, 'jean', biseau=4, bombe=(-.1, .0))   # la jambe de jean arrachée
    for p in ([(38, 92), (36.6, 97)], [(43.6, 93.6), (47, 95.4)], [(51.4, 94), (54, 96.6)]): S.ton(p, -1.6); S.ton([(p[0][0] - 1, p[0][1] - 1), (p[1][0] - 1, p[1][1] - 1)], 1)
    pied(S, 43, 115.8, 18, 1.08)
    # ---------------------------------------------------------- le bras proche
    S.calque = 'Bras proche'
    S.tube([(41, 54, 10), (35, 70, 7.6), (45, 81, 7.6), (56, 85, 6)], 26, 'peau', dz=8)
    S.boule(31.8, 67, 6, 9.4, 28, 'peau', ang=12, dz=5); S.boule(39, 66, 7.6, 9.4, 30, 'peau', ang=-22, dz=6.5, spec=.2)
    S.boule(33.6, 55, 6.8, 9.6, 27, 'peau', ang=14, dz=7.5, spec=.1)                               # le deltoïde, en trois faisceaux
    S.boule(47.0, 56, 6.6, 9.8, 28, 'peau', ang=-22, dz=7.5, spec=.1)
    S.boule(40.0, 54, 7.4, 11.4, 29.5, 'peau', ang=-4, dz=8, spec=.2)
    S.boule(44.4, 78.6, 10.4, 7.8, 32, 'peau', ang=30, dz=7, spec=.18); S.ton(courbe([(36, 74), (41, 77), (45, 83)]), -.9)
    S.tube([(51.6, 76.4, 3.4), (54, 82.6, 3.7), (53.4, 88.6, 3.4)], 38, 'monture', spec=.5, dz=4)
    for (y, a) in ((78, -58), (82.4, -34)): r = math.radians(a); S.pointe((54 - math.sin(r) * 2 - 1, y + math.cos(r) * 2), (54 + math.sin(r) * 2 - 1, y - math.cos(r) * 2), (54 + math.cos(r) * 7.6, y + math.sin(r) * 7.6), 43, 'os', spec=.7, dz=2)
    S.boule(60.4, 87, 7.4, 6.6, 40, 'peau', ang=14, dz=6, spec=.18)                                 # la main, à demi fermée
    for k, (a, l) in enumerate(((-24, 5.6), (8, 6.6), (40, 6), (74, 5))):
        r = math.radians(a); x0, y0 = 62 + math.cos(r) * 4.4, 87 + math.sin(r) * 4.4; x1, y1 = x0 + math.cos(r) * l * .7, y0 + math.sin(r) * l * .7; x2, y2 = x1 + math.cos(r + .8) * l * .6, y1 + math.sin(r + .8) * l * .6
        S.tube([(x0, y0, 2.7), (x1, y1, 2.5), (x2, y2, 2.2)], 43 + k * .4, 'peau', dz=2.6, spec=.15); griffe(S, x2, y2, a + 74, 6, 1.6, 47)
    S.ombre_ellipse(CX, CY, RX, RY, ANG, 5, 5, 1.0, ('Corps',))
    # le rebord du haut passe sur l'épaule et la nuque
    S.calque = 'Carapace haut'
    S.tube(arc(-104, -22, 9, 2.6, 3.8), 39, 'os', spec=.4, anneaux=6, dz=3.4)
    fondre(S, champ)
    return S if brut else S.rendu(plafond=70, doux=(1, .5, ('lilas', 'mue', 'vert')))


def crin(S):
    """La crinière rouge : de grosses mèches rejetées en arrière, dont le bout brûle."""
    M = [((62, 21), 23, -112, 4.6), ((58, 21), 27, -124, 5.0), ((54, 22), 28, -138, 5.0), ((51, 25), 27, -152, 5.0), ((49, 30), 25, -166, 4.8), ((48, 35), 21, -182, 4.4), ((49, 40), 17, -200, 3.8)]
    for k, ((x, y), L, a, w) in enumerate(M):
        r = math.radians(a); c, s = math.cos(r), math.sin(r); b = .30
        pts = [(x, y, w), (x + c * L * .35 - s * -b * 2, y + s * L * .35 + c * -b * 2, w * .92), (x + c * L * .7, y + s * L * .7, w * .6), (x + c * L - s * 3.4, y + s * L + c * 3.4, .5)]
        S.tube(pts, -6 + (k % 2) * 3 + k * .2, 'crin', dz=4, spec=.1, dt=lambda u, v, x=x, y=y, L=L: -1.5 + 3.2 * clamp((math.hypot(u - x, v - y) / L - .45) / .5))
    braises(S, 34, 14, 12, 8, 'crin', 5, z=-20)


# ------------------------------------------------------------------ les effets
def grille(S, pal=None):
    """Le rendu d'un Sculpture en { (x, y): '#rrggbb' } (repère de sa toile)."""
    d = S.rendu(plafond=90); return {(x, y): d['pal'][c] for y, r in enumerate(d['rows']) for x, c in enumerate(r) if c != '.'}


def feu_main(k):
    """La flamme psychique de la main, image k (0 = celle du dessin). Repère : (0, 0) = la paume."""
    S = Sculpture(80, 80, 40, 60, RAMPES)
    flamme_psy(S, 0, 0, 23 + (0, 1.5, 3, 1, -1, 1, 2.5, .5)[k % 8], 0, 12 + 17 * (k % 8), 5.2)
    braises(S, 0, -15 - (k % 4) * 1.5, 9, 9, 'psy', 8 + k % 4, z=-1)
    return {(x - 40, y - 60): c for (x, y), c in grille(S).items()}


NIV_SOUFFLE = (('psy', .12, 1.0), ('psy', .34, .93), ('psy', .55, .84), ('crin', .62, .70), ('crin', .80, .54), ('crin', 1.0, .34))


def souffle_psy(k):
    """Le souffle : le feu de Bowser au coeur, le psychisme de Mewtwo autour. k = 0..4. (0, 0) = la gueule, il part vers +x."""
    S = Sculpture(150, 90, 8, 45, RAMPES); rnd = random.Random(40 + k)
    L, w = ((26, 6), (62, 12), (92, 16), (98, 17), (64, 11))[k]; x0 = 0 if k < 4 else 26
    def bord(sc, s):
        P = []
        for i in range(33):
            t = i / 32; x = x0 + (L - x0 * .3) * sc * t
            e = w * sc ** 1.3 * (t * 1.3 + .24) ** .7 * (1 if t < .66 else max(0, 1 - ((t - .66) / .34) ** 1.7))
            e *= 1 + .40 * math.sin(t * 13 - k * 1.7 + s * 1.3 + sc * 5) * t ** .8 + .16 * math.sin(t * 27 + k * 2.3 - s) * t
            P.append((x, s * e + 2.0 * math.sin(t * 7 - k * 1.3) * t))
        return P
    for n, (m, lv, sc) in enumerate(NIV_SOUFFLE): S.flamme(bord(sc, -1) + bord(sc, 1)[::-1], n, m, lv)
    # le front : des langues qui filent devant, violettes puis orange
    for j in range(5 if k else 2):
        y = (j - 2) / 2 * w * .62; langue(S, (x0 + L * .66, y), L * (.34 + .12 * rnd.random()), w * .30, y * .8, 'psy', ((.16, 1.0), (.4, .8), (.6, .55)), .5 + j * .01, k * 13 + j, ampl=.12, boucle=.2 * (-1) ** j)
        if k: langue(S, (x0 + L * .46, y * .55), L * (.26 + .12 * rnd.random()), w * .24, y * .5, 'crin', ((.5, 1.0), (.68, .72), (.85, .45)), 3 + j * .01, k * 17 + j, ampl=.12, boucle=.2 * (-1) ** j)
    # les langues qui se détachent du bord, couchées par le souffle
    for j in range(9 if k else 3):
        t = .25 + .75 * j / 9; s = (-1) ** j; x = x0 + L * .92 * t
        langue(S, (x - 8, s * w * (t * 1.3 + .24) ** .7 * .72), 13 + 7 * rnd.random(), 3.4, s * (20 + 14 * rnd.random()), 'psy', ((.2, 1.0), (.5, .66), (.85, .34)), 2, k * 10 + j, ampl=.1, boucle=-.3 * s)
    # l'anneau psychique que le feu traverse
    if 0 < k < 4:
        cx = L * (.30 + .12 * k)
        for q in range(0, 360, 3):
            r = math.radians(q); front = math.cos(r) > 0
            if front or abs(math.sin(r)) > .75:
                for ep in (0, 1): S.px(cx + math.cos(r) * (5 + ep), math.sin(r) * (w * 1.08 + 3 + ep), 'psy', .95 if ep == 0 else .55, z=20)
    braises(S, L * .8, w * .8, w + 8, 12, 'psy', 60 + k, z=1)
    return {(x - 8, y - 45): c for (x, y), c in grille(S).items()}


def boule(k, n=6):
    """La carapace qui roule en lévitation, image k sur n : il est rentré dedans. (0, 0) = son centre."""
    S = Sculpture(170, 110, 105, 55, RAMPES); S.brillant = {'os': .3, 'carapace': .3}; R = 26; ph = 360 * k / n
    # la traîne : les couleurs du feu de la crinière et du psychisme, couchées derrière
    S.calque = 'feu'; rnd = random.Random(k)
    for j, (y, h) in enumerate(((-24, 30), (-15, 48), (-5, 60), (6, 66), (16, 50), (25, 32))):
        langue(S, (-8, y), h + rnd.uniform(-5, 7) + 12, 8.5, 180 + (y * -.35), 'psy', NIV_PSY, -60 + j, k * 7 + j, ondes=1.1, ampl=.10, boucle=rnd.choice((-.3, .3)))
    for j, y in enumerate((-10, 2, 12)): langue(S, (-14, y), 30 + rnd.uniform(-4, 6), 5, 180 - y * .4, 'crin', ((.3, 1.0), (.55, .75), (.8, .45), (1.0, .22)), -40 + j, k * 5 + j, ampl=.10, boucle=.2)
    S.calque = 'c'; rot = lambda x, y: (x * math.cos(math.radians(ph)) - y * math.sin(math.radians(ph)), x * math.sin(math.radians(ph)) + y * math.cos(math.radians(ph)))
    P0 = plaques_irreg(0, 0, R - 2, R - 2, 0, 11, 23, rainure=1.4, biseau=2.4, fort=.9, lisere=0); ci, si = math.cos(math.radians(-ph)), math.sin(math.radians(-ph))
    def relief(u, v):                                       # les plaques tournent, la lumière reste en haut à gauche
        a, b, dt = P0(u * ci - v * si, u * si + v * ci); return a * ci + b * si, -a * si + b * ci, dt
    S.boule(0, 0, R, R, 0, 'carapace', dz=22, plat=1.0, spec=.5, relief=relief)
    # le rebord d'os, en travers, et l'ouverture d'où dépassent la mèche rouge et la lueur
    S.tube([(*rot(x, 11 - x * x * .012), 3.4 - abs(x) * .035) for x in range(-25, 26, 5)], 17, 'os', spec=.4, anneaux=11, dz=4)
    for x, L in ((-9, 13), (-2, 17), (5, 15)): b = rot(x, 15); t = rot(x * 1.3 - 5, 15 + L); S.tube([(*b, 3.6), (*rot(x * 1.1 - 1, 15 + L * .6), 2.6), (*t, .5)], 12, 'crin', dz=3, dt=lambda u, v, b=b, L=L: -1.2 + 3 * clamp((math.hypot(u - b[0], v - b[1]) / L - .3) / .6))
    for a, r, L in ((-90, 9, 0), (-150, 22, 14), (-118, 23, 15), (-84, 23, 15), (-50, 23, 15), (-18, 22, 14), (28, 23, 12), (152, 23, 12), (120, 24, 10)):
        t = math.radians(a + ph); ux, uy = math.cos(t), math.sin(t); bx, by = ux * r, uy * r; qx, qy = -uy, ux; z = 16 if L else 26
        S.tube([(bx + qx * 3.6 * math.cos(math.radians(q)) + ux * (1.2 if L else 3.6) * math.sin(math.radians(q)), by + qy * 3.6 * math.cos(math.radians(q)) + uy * (1.2 if L else 3.6) * math.sin(math.radians(q)), 1.3) for q in range(0, 361, 40)], z - 2, 'os', spec=.4, dz=1.6)
        if L: S.pointe((bx - qx * 3.4, by - qy * 3.4), (bx + qx * 3.4, by + qy * 3.4), (bx + ux * L, by + uy * L), z, 'os', spec=.7, dz=4, sombre=1.4)
        else: S.boule(bx, by, 2.8, 2.8, z, 'os', dz=3, spec=.6)
    # l'arc psychique qui la porte et la pousse
    for q in range(-70, 71, 2):
        r = math.radians(q)
        for ep, lv in ((0, .4), (1, .7), (2, 1.0)):
            if abs(q) < 70 - ep * 12: S.px(math.cos(r) * (R + 14 + ep), math.sin(r) * (R + 14 + ep), 'psy', lv, z=60)
    braises(S, -40, 26, 30, 14, 'psy', 70 + k, z=-61)
    return {(x - 105, y - 55): c for (x, y), c in grille(S).items()}


if __name__ == '__main__':
    import sys
    from PIL import Image
    d = dessin(); im = Image.new('RGBA', TOILE[:2])
    for y, r in enumerate(d['rows']):
        for x, c in enumerate(r):
            if c != '.': h = d['pal'][c]; im.putpixel((x, y), tuple(int(h[k:k + 2], 16) for k in (1, 3, 5)) + (255,))
    f = Image.new('RGBA', im.size, (58, 66, 58, 255)); f.alpha_composite(im); f.resize((f.width * 7, f.height * 7), 0).save(sys.argv[1]); print(len(d['pal']), 'couleurs')
