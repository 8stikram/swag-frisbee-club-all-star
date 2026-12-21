# -*- coding: utf-8 -*-
# LE KAIJU DE KAEL (ch. 10), 3 PROPOSITIONS (19/12). Kael active toutes les puces
# greffées sur les méchants : les boss pucés sont aspirés et fusionnent en un
# monstre géant qui se bat dans les étoiles. Grille 288 x 360 (le plus grand
# sprite du jeu), pixels de la même taille que les autres.
#  A « Godzilla patchwork » : une bête debout, le dos hérissé de pièces de boss,
#    la tête de Kael encastrée dans la poitrine ;
#  B « Ange déchu » : Kael géant façon Evangelion, des ailes faites des armes des
#    boss, les visages des boss pris dans le corps ;
#  C « Hydre » : une tête par grand boss autour de Kael, au centre.
# Partout : des PUCES VIOLETTES qui clignotent, l'aura violet -> rouge -> noir.
# Moteur : hd_giga_sculpt (volumes, lumière en haut à gauche, rampes de 8 tons).
# Le visage de Kael n'est JAMAIS redessiné : ce sont ses vrais pixels (hd_kael_v3,
# visage 3), recopiés tels quels (x1) ou agrandis en Scale2x (x2, sans flou).
#   python hd_kaiju.py  -> apercus_kaiju_brut_<A|B|C>.png (contrôle rapide)
import math, random, os, sys
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from hd_giga_sculpt import Sculpt, ecailles, bandes, stries, courbe, plaques_irreg, clamp, hexc, SYMB
from hd_giga_flowser_v3 import langue, braises, griffe, cercle, pied, FEU_N

W, H = 288, 360
SOL = 356

RAMPES = {
    # Giga-Flowser
    'peau': ['#0a0712', '#181226', '#271f38', '#363346', '#434c48', '#566650', '#72845c', '#a2ac74'],
    'ventre': ['#2a2224', '#463c38', '#655a4e', '#857a66', '#a69c80', '#c4bc9c', '#ddd6b8', '#f4efd8'],
    'carapace': ['#030504', '#09100d', '#121c17', '#1b2a22', '#26392f', '#344b3f', '#4c6656', '#7e9a86'],
    'os': ['#231a12', '#423424', '#64543c', '#8a7856', '#ad9c74', '#cbbd94', '#e4d9b6', '#fbf6e4'],
    'crin': ['#2c0404', '#5e0a06', '#931808', '#c4300c', '#ea5a14', '#ff8c26', '#ffc24c', '#fff0a8'],
    'oeil': ['#400000', '#9a0808', '#ff2a10', '#ff8a50', '#ffe0c0', '#ffffff'],
    'bouche': ['#0c0306', '#2a0810', '#4e1018', '#7a1c24', '#a83038'],
    # le capitaine : Susano rouge, crocodile, crochet
    'susano': ['#1a0004', '#3e0208', '#6e0610', '#a00c16', '#d0201e', '#f04a30', '#ff8a62', '#ffd0b8'],
    'croco': ['#081008', '#122012', '#1e3418', '#2c4c20', '#40682a', '#5c8a34', '#88b048', '#c4dc7a'],
    # métal (cyborg de Kyubi, crochet, chaînes) : l'argent de Kael
    'metal': ['#030305', '#0f0f16', '#21212c', '#3f4153', '#63677e', '#9197ae', '#c0c6dd', '#f7f9ff'],
    # Kyubi : le renard
    'renard': ['#1e0802', '#3e1206', '#6a2008', '#a0360c', '#d0581a', '#ee8030', '#ffb060', '#ffe0b0'],
    'blanc': ['#171720', '#303143', '#4f516b', '#7f7d84', '#a6a8bc', '#d3d6e4', '#ebedf6', '#ffffff'],
    # Mikratos : peau cendrée, couettes turquoise
    'gris': ['#141418', '#29272f', '#45434c', '#67656d', '#8a8890', '#acaab0', '#cfcdd0', '#f0eeee'],
    'teal': ['#031416', '#06282c', '#0c4448', '#14666a', '#1e8e8e', '#3cb8b4', '#7ee0d6', '#d0fff6'],
    # Neegy / Midas, Jingle : l'or
    'or': ['#1e1004', '#432606', '#74440a', '#a86a12', '#d4961e', '#f0c03a', '#ffe27a', '#fffbe0'],
    # Duolinguo
    'hibou': ['#0a1a04', '#14320a', '#225410', '#347a16', '#4aa01e', '#6cc42c', '#9ae25a', '#d8ffa8'],
    # le corps du kaiju (plaques façon Evangelion) : violet-noir
    'chair': ['#05050a', '#0e0d18', '#1a1830', '#2a2744', '#3c375e', '#544d7c', '#766ea0', '#a49ccc'],
    # les puces, les veines, le cœur de l'aura
    'violet': ['#24043e', '#3c0a6e', '#5a20b0', '#7a30e0', '#9a4cff', '#c986ff', '#e0b8ff', '#ffffff'],
    # l'aura : rouge puis noire
    'ar': ['#200004', '#4a0408', '#7a0a10', '#b0141a', '#e02a20', '#ff5a3a', '#ff9a70', '#ffe0d0'],
    'an': ['#000000', '#05030a', '#0c0814', '#140e20', '#1e152e', '#2a1e40', '#3a2a58', '#4e3a74'],
}


# ============================================================================
# Kael : ses VRAIS pixels (jamais redessinés)
# ============================================================================
_KAEL = {}


def kael_image():
    """Kael (forme de base, visage 3, celui du jeu) sans le sabre, les bras, le
    bouclier, les jambes ni le liseré d'aura."""
    if 'im' in _KAEL: return _KAEL['im'], _KAEL['o']
    import hd_kael_v3 as K
    d = K.dessin_base(3, sans=('Sabre', 'Bras proche', 'Bras lointain', 'Bouclier', 'Jambe proche', 'Jambe lointaine',
                               'Pan'))
    aura = {(x, int(y)) for c in d['calques'] if c['nom'] == 'Aura' for y, r in c['lignes'].items()
            for x, ch in enumerate(r) if ch != ' ' and ch != '.'}
    col = {k: hexc(v) for k, v in d['pal'].items()}
    im = Image.new('RGBA', tuple(d['toile']), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(d['rows']):
        for x, ch in enumerate(r):
            if ch in col and (x, y) not in aura: px[x, y] = col[ch] + (255,)
    _KAEL['im'], _KAEL['o'] = im, tuple(d['origine'])
    return _KAEL['im'], _KAEL['o']


def kael_crop(x0, y0, x1, y1):
    """Un morceau de Kael, en coordonnées de sa grille 96 x 120."""
    im, (ox, oy) = kael_image()
    return im.crop((ox + x0, oy + y0, ox + x1, oy + y1))


def scale2x(im):
    """Scale2x (EPX) : le double sans flou, les diagonales restent nettes."""
    w, h = im.size
    s = im.load()
    out = Image.new('RGBA', (w * 2, h * 2), (0, 0, 0, 0)); o = out.load()
    g = lambda x, y: s[min(w - 1, max(0, x)), min(h - 1, max(0, y))]
    for y in range(h):
        for x in range(w):
            P = s[x, y]; A, B, C, D = g(x, y - 1), g(x + 1, y), g(x - 1, y), g(x, y + 1)
            e0 = e1 = e2 = e3 = P
            if C == A and C != D and A != B: e0 = A
            if A == B and A != C and B != D: e1 = B
            if D == C and D != B and C != A: e2 = C
            if B == D and B != A and D != C: e3 = D
            o[2 * x, 2 * y], o[2 * x + 1, 2 * y], o[2 * x, 2 * y + 1], o[2 * x + 1, 2 * y + 1] = e0, e1, e2, e3
    return out


class Kaiju(Sculpt):
    """Le sculpteur + les pixels de Kael posés tels quels (lumière propre, pas
    de contour, pas d'ombre) ; la palette finale protège ses couleurs."""

    def __init__(self):
        super().__init__(W, H, 0, 0, RAMPES)
        self.kcols = []
        self.R['kael'] = []
        self.kidx = set()
        self._kz = {}

    def kael(self, im, x, y, z, garde=None):
        px = im.load()
        self.nouveau()
        for j in range(im.height):
            for i in range(im.width):
                c = px[i, j]
                if c[3] == 0: continue
                if garde and not garde(x + i + .5, y + j + .5): continue
                rgb = c[:3]
                if rgb not in self.R['kael']: self.R['kael'].append(rgb)
                X, Y = int(x) + i, int(y) + j
                if not (0 <= X < self.W and 0 <= Y < self.H): continue
                self._put(X, Y, z, (0, 0, 1), 'kael', 0.0, 0.0, ('f', False))
                idx = Y * self.W + X
                if self.M[idx] == 'kael' and self.Z[idx] == z:
                    self._kz[idx] = z
                    self.T[idx] = self.R['kael'].index(rgb) + .01
                    self.kidx.add(idx)
        self.kcols = list(self.R['kael'])

    def _garde_kael(self, fn, *a, **k):
        """Un trait (veine, rainure) ne touche jamais aux pixels de Kael."""
        sauve = {i: (self.M[i], self.E[i], self.opt[i], self.T[i], self.G[i]) for i in self.kidx if self.M[i] == 'kael'}
        r = fn(*a, **k)
        for i, (m, e, o, t, g) in sauve.items():
            if self.Z[i] == self._kz.get(i):
                self.M[i], self.E[i], self.opt[i], self.T[i], self.G[i] = m, e, o, t, g
        return r

    def ton(self, *a, **k): return self._garde_kael(super().ton, *a, **k)

    def ligne(self, pts, mat, niveau, z=None, ep=.7):
        if z is not None: return super().ligne(pts, mat, niveau, z, ep)
        return self._garde_kael(super().ligne, pts, mat, niveau, None, ep)

    def rendu(self, plafond=62, ombre=True, doux=None):
        # les pixels de Kael : E = 0 et T = l'index exact dans sa rampe.
        # AUCUNE trame : sur les grandes plaques plates, la trame de Bayer
        # faisait un damier (refusé sur Giga-Flowser) ; ici un seuil net.
        import hd_giga_sculpt as GS
        garde = GS.BAYER
        GS.BAYER = ((8, 8, 8, 8),) * 4
        try:
            return super().rendu(plafond, ombre, doux)
        finally:
            GS.BAYER = garde

    def _palette(self, tons, plafond):
        """Comme le sculpteur, mais une couleur de Kael ne fusionne qu'avec une
        couleur TRÈS proche (le visage n'est jamais abîmé)."""
        cols = {}
        for i, k in enumerate(tons):
            if k is None: continue
            c = self.R[self.M[i]][k]
            cols[c] = cols.get(c, 0) + 1
        prot = set(self.kcols)
        act = dict(cols)
        rep = {c: c for c in cols}

        def dist(a, b):
            # écart perçu (le vert et la luminance pèsent plus)
            dr, dg, db = a[0] - b[0], a[1] - b[1], a[2] - b[2]
            return 2 * dr * dr + 4 * dg * dg + 3 * db * db
        while len(act) > plafond:
            L = list(act)
            best = None
            for a in range(len(L)):
                for b in range(a + 1, len(L)):
                    ca, cb = L[a], L[b]
                    d = dist(ca, cb) * (1 + 3 * ((ca in prot) + (cb in prot)))
                    d *= 1 + .15 * math.log1p(min(act[ca], act[cb]))
                    if best is None or d < best[0]: best = (d, ca, cb)
            _, ca, cb = best
            if (ca in prot) != (cb in prot): garde, part = (ca, cb) if ca in prot else (cb, ca)
            else: garde, part = (ca, cb) if act[ca] >= act[cb] else (cb, ca)
            act[garde] += act.pop(part)
            for k_, v in rep.items():
                if v == part: rep[k_] = garde
        sym = {c: SYMB[i] for i, c in enumerate(act)}
        rows = []
        for Y in range(self.H):
            r = []
            for X in range(self.W):
                i = Y * self.W + X
                k = tons[i]
                r.append('.' if k is None else sym[rep[self.R[self.M[i]][k]]])
            rows.append(''.join(r))
        pal = {s: '#%02x%02x%02x' % c for c, s in sym.items()}
        return {'rows': rows, 'pal': pal, 'calques': [], 'origine': (0, 0), 'toile': (W, H)}


# ============================================================================
# Pièces communes
# ============================================================================
def puce(S, x, y, z, ang=0.0, k=1.0, lv=1.0, veines=0, graine=0):
    """Une PUCE violette greffée : boîtier noir biseauté, pattes d'argent, cœur
    qui luit (lv : la puce clignote, de .45 éteinte à 1 allumée), des veines
    violettes qui partent dans la chair."""
    a = math.radians(ang)
    ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    w, h = 4.2 * k, 3.0 * k
    P = [(x + ux * sx * w + qx * sy * h, y + uy * sx * w + qy * sy * h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    rnd = random.Random(graine * 7 + int(x * 13 + y))
    for i in range(veines):
        b = rnd.uniform(0, 6.28)
        L = rnd.uniform(7, 15) * k
        pts = [(x, y)]
        cx_, cy_ = x, y
        for s in range(4):
            b += rnd.uniform(-.6, .6)
            cx_ += math.cos(b) * L / 4; cy_ += math.sin(b) * L / 4
            pts.append((cx_, cy_))
        S.ligne(pts, 'violet', .36 + .25 * lv, ep=.6)
    for s in (-1, 1):
        for t in (-.55, 0, .55):
            bx, by = x + ux * t * w + qx * s * h, y + uy * t * w + qy * s * h
            S.ligne([(bx, by), (bx + qx * s * 1.8 * k, by + qy * s * 1.8 * k)], 'metal', .72, z=z + 1)
    S.plaque(P, z + 1, 'chair', biseau=1.4 * k, spec=.7)
    S.disque_lum(x, y, 1.8 * k, 1.3 * k, z + 3.5, 'violet',
                 lambda u, v: clamp(lv * (1.05 - .22 * math.hypot(u - x + .4, v - y + .4) / k)), ang=ang)
    if lv > .8:
        S.px(x - .8 * k, y - .7 * k, 'violet', 1.0, z=z + 4)


def aura3(S, base, h, larg, ang, z, graine, ondes=1.2, boucle=.5):
    """Une langue d'aura violet -> rouge -> noir : le noir dehors et au bout, le
    rouge au milieu, le violet clair au cœur, près du corps."""
    langue(S, base, h, larg, ang, 'an', ((.28, 1.0), (.5, .86)), z, graine, ondes=ondes, ampl=.2, boucle=boucle)
    langue(S, base, h, larg, ang, 'ar', ((.3, .7), (.55, .56)), z + 1, graine, ondes=ondes, ampl=.2, boucle=boucle)
    langue(S, base, h, larg, ang, 'violet', ((.55, .44), (.8, .3), (1.0, .16)), z + 2, graine, ondes=ondes, ampl=.2,
           boucle=boucle)


def aura_fond(S, lieux, graine, z=-400):
    rnd = random.Random(graine)
    for k, (x, y, h, a) in enumerate(lieux):
        aura3(S, (x, y), h * (.85 + .3 * rnd.random()), 10 + rnd.random() * 5, a + rnd.uniform(-6, 6), z + k * .01 * 0 - k * 3,
              graine * 31 + k, ondes=1.0 + rnd.random() * .6, boucle=rnd.choice((-.5, .5)))


def braises3(S, cx, cy, r, n, graine, z=-300):
    braises(S, cx, cy, r, n, 'violet', graine, z=z)
    braises(S, cx, cy - r * .4, r, n // 2, 'ar', graine + 3, z=z)


def lame_chaos(S, base, ang, L, z, chaine=None):
    """Une lame du chaos (Mikratos) : lame courbe en croissant, métal chauffé au
    rouge, le fil incandescent ; la garde et la chaîne."""
    a = math.radians(ang)
    ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    F = lambda s, t: (base[0] + ux * s + qx * t, base[1] + uy * s + qy * t)
    dos = [F(L * s, -L * (.08 + .22 * math.sin(s * math.pi * .9)) + L * .18 * s * s) for s in (0, .2, .4, .6, .8, .95, 1.0)]
    fil = [F(L * s, -L * (.02 + .1 * math.sin(s * math.pi * .95)) + L * .2 * s * s) for s in (1.0, .9, .7, .5, .3, .1, 0)]
    P = courbe(dos + fil, 4)
    S.plaque(P, z, 'crin', biseau=3, spec=.5, dt=lambda u, v: -1.2)
    S.ligne(courbe(fil, 6), 'crin', .95, z=z + 4, ep=.6)
    S.ligne(courbe(fil[1:-1], 6), 'crin', .75, z=z + 4.5, ep=.6)
    S.tube([(base[0] - qx * 4, base[1] - qy * 4, 2.6), (base[0] + qx * 4, base[1] + qy * 4, 2.6)], z + 3, 'metal', spec=.6)
    S.tube([(base[0], base[1], 2.2), (base[0] - ux * 9, base[1] - uy * 9, 2.0)], z + 2, 'metal', spec=.5, anneaux=4)
    if chaine:
        P = courbe([(base[0] - ux * 9, base[1] - uy * 9)] + chaine, 8)
        for i in range(0, len(P) - 1, 2):
            S.boule(P[i][0], P[i][1], 1.7, 1.2, z + 1 - i * .02, 'metal', ang=math.degrees(
                math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])) + (90 if i % 4 else 0), dz=1.2, spec=.8)


def lame_susano(S, base, ang, L, larg, z):
    """Une épée du Susano rouge : énergie (lumière propre), bord sombre, cœur clair."""
    a = math.radians(ang)
    ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    F = lambda s, t: (base[0] + ux * s + qx * t, base[1] + uy * s + qy * t)
    for sc, lv in ((1.0, .3), (.66, .6), (.3, .95)):
        P = [F(0, -larg * sc), F(L * .86, -larg * sc * .8), F(L, 0), F(L * .86, larg * sc * .6), F(0, larg * sc)]
        S.flamme(P, z + (1 - sc) * 2, 'susano', lv, contour=(sc == 1.0))
    S.tube([F(-2, -larg - 3) + (1.8,), F(-2, larg + 3) + (1.8,)], z + 3, 'susano', spec=.4)


def crochet(S, base, ang, r, z, mat='metal'):
    """Le crochet du capitaine : un gros croc d'acier poli, la pointe effilée."""
    a = math.radians(ang)
    pts = []
    for k in range(9):
        t = math.radians(ang + 180 - k * 26)
        pts.append((base[0] + math.cos(a) * r + math.cos(t) * r, base[1] + math.sin(a) * r + math.sin(t) * r,
                    r * .26 * (1 - k / 10) + .6))
    S.tube([(base[0], base[1], r * .3)] + pts, z, mat, spec=.9, dz=r * .25)


def queue_renard(S, pts, z, mat='renard', bout='blanc'):
    """Une queue de Kyubi : touffue (des mèches en relief), le bout blanc."""
    S.tube(pts, z, mat, spec=.1, relief=stries(math.degrees(math.atan2(pts[-1][1] - pts[0][1], pts[-1][0] - pts[0][0])), 4, .5),
           dz=pts[0][2] * .8)
    n = len(pts)
    a, b = pts[-2], pts[-1]
    S.tube([(a[0] + (b[0] - a[0]) * .35, a[1] + (b[1] - a[1]) * .35, a[2] * .9), (b[0], b[1], b[2])], z + .5, bout, spec=.1,
           dz=b[2] * .8 + 1)
    # les mèches (ton) le long de la queue
    for i in range(1, n - 1):
        x, y, r = pts[i]
        S.ton([(x - r * .5, y - r * .3), (x + r * .2, y + r * .4)], -1.2, ep=.5)


def oeil_rouge(S, x, y, rx, ry, z, ang=0):
    S.disque_lum(x, y, rx, ry, z, 'oeil', lambda u, v: 1.0 - .16 * abs(u - x) - .25 * abs(v - y), ang=ang)
    S.ligne([(x + .5, y - ry * .7), (x + .5, y + ry * .7)], 'oeil', .2, z=z + 1)


def cloche(S, x, y, r, z):
    """La cloche de Jingle, dorée, accrochée par un anneau."""
    S.tube([(x, y - r * 1.3, 1.6), (x, y - r * .9, 1.6)], z, 'metal', spec=.6)
    S.plaque([(x - r * .55, y - r * .95), (x + r * .55, y - r * .95), (x + r * .75, y), (x + r * 1.15, y + r * .55),
              (x - r * 1.15, y + r * .55), (x - r * .75, y)], z + 1, 'or', biseau=r * .6, bombe=(-.1, -.15), spec=.8)
    S.tube([(x - r * 1.15, y + r * .55, 1.6), (x + r * 1.15, y + r * .55, 1.6)], z + 3, 'or', spec=.9)
    S.boule(x, y + r * .8, r * .3, r * .3, z + 2, 'or', spec=.6)


def fantome(S, x, y, r, z):
    """La tête de Pac-Mickelix : boule blanche, sourire en dents de scie, antennes."""
    S.boule(x, y, r, r * .95, z, 'blanc', spec=.3, amb=.3)
    for i in range(5):
        xx = x - r * .5 + i * r * .25
        S.ton([(xx, y + r * .25), (xx + r * .12, y + r * .45), (xx + r * .25, y + r * .25)], -3.5, ep=.5)
    S.ton([(x - r * .55, y + r * .25), (x + r * .55, y + r * .25)], -3.5, ep=.6)
    for s in (-1, 1):
        S.boule(x + s * r * .32, y - r * .15, r * .12, r * .2, z + r, 'chair', dz=1)
        S.tube([(x + s * r * .3, y - r * .85, 1.0), (x + s * r * .55, y - r * 1.5, .9)], z - 1, 'hibou', spec=.3)
        S.boule(x + s * r * .58, y - r * 1.6, r * .22, r * .22, z, 'chair', spec=.5)


def oreilles_lapin(S, x, y, h, z, ang=-100):
    """Les longues oreilles du Lapin-Roi (larges au milieu, bout arrondi,
    l'intérieur crème) et sa petite couronne d'or."""
    for s_, da in ((-1, -10), (1, 8)):
        a = math.radians(ang + da)
        ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
        bx, by = x + s_ * 3.5, y
        F = lambda s, t: (bx + ux * h * s + qx * t, by + uy * h * s + qy * t)
        prof = [(0, -3.2), (.3, -5.2), (.6, -5.4), (.85, -4.2), (.97, -2.0), (1.0, 0), (.97, 2.0), (.85, 4.2), (.6, 5.4),
                (.3, 5.2), (0, 3.2)]
        S.plaque(courbe([F(p, q) for p, q in prof], 3), z + s_ * 3, 'blanc', biseau=3.4, spec=.2, amb=.3, bombe=(-.06, -.06))
        S.plaque(courbe([F(p, q * .45) for p, q in prof[1:-1]], 3), z + s_ * 3 + 3, 'ventre', biseau=1.6, amb=.3)
    for i in range(4):
        S.pointe((x - 6 + i * 3.2, y + 2), (x - 3.4 + i * 3.2, y + 2), (x - 4.7 + i * 3.2, y - 4), z + 6, 'or', spec=.8, dz=1.5)
    S.tube([(x - 6.5, y + 2.5, 1.6), (x + 6.5, y + 2.5, 1.6)], z + 7, 'or', spec=.9)
    S.disque_lum(x, y + 2.5, 1.2, 1.2, z + 9, 'susano', .8)


def plumes_hibou(S, x, y, n, r, z, ang=100, graine=1):
    """Des plumes de Duolinguo : des plaques vertes en écailles longues."""
    rnd = random.Random(graine)
    for i in range(n):
        a = math.radians(ang + rnd.uniform(-25, 25))
        bx, by = x + rnd.uniform(-r, r), y + rnd.uniform(-r * .5, r * .5)
        L = rnd.uniform(9, 14)
        ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
        P = [(bx - qx * 3, by - qy * 3), (bx + ux * L * .7 - qx * 2.6, by + uy * L * .7 - qy * 2.6), (bx + ux * L, by + uy * L),
             (bx + ux * L * .7 + qx * 2.6, by + uy * L * .7 + qy * 2.6), (bx + qx * 3, by + qy * 3)]
        S.plaque(P, z + i * .3, 'hibou', biseau=2, bombe=(-.1, -.1), spec=.2)
        S.ton([(bx, by), (bx + ux * L * .9, by + uy * L * .9)], -1.0, ep=.5)


def oeil_hibou(S, x, y, r, z):
    S.disque_lum(x, y, r, r, z, 'blanc', .9)
    S.disque_lum(x + r * .1, y + r * .05, r * .62, r * .62, z + 1, 'or', lambda u, v: .85 - .1 * abs(v - y))
    S.disque_lum(x + r * .2, y + r * .1, r * .32, r * .32, z + 2, 'chair', .0)
    S.px(x - r * .1, y - r * .3, 'blanc', 1.0, z=z + 3)
    S.tube([(p[0], p[1], 1.1) for p in cercle(x, y, r + .6, n=20)], z + 1.5, 'hibou', spec=.2, dz=1)


# ============================================================================
# A « GODZILLA PATCHWORK »
# ============================================================================
def socle_kael(S, cx, cy, rx, ry, z, crop, nb_puces=7, graine=1):
    """Kael encastré : ses vrais pixels dans une alvéole ovale, une lueur
    violette derrière, des lèvres de chair et des griffes d'acier qui le
    tiennent, des puces tout autour."""
    S.calque = 'Kael'
    S.disque_lum(cx, cy, rx + 1, ry + 1, z - 4, 'violet', lambda u, v: clamp(.95 - .55 * math.hypot((u - cx) / rx, (v - cy) / ry)))
    garde = lambda u, v: ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1
    S.kael(crop, cx - crop.width / 2, cy - crop.height / 2 + 2, z, garde)
    S.calque = 'Socle'
    pts = [(p[0], p[1], 3.4 + .8 * math.sin(i * 1.3)) for i, p in enumerate(cercle(cx, cy, rx + 2.4, ry + 2.4, n=30))]
    S.tube(pts, z + 2, 'peau', spec=.25, dz=3.4)
    for a in (-60, 20, 160, 230):
        t = math.radians(a)
        bx, by = cx + math.cos(t) * (rx + 3), cy + math.sin(t) * (ry + 3)
        S.tube([(bx + math.cos(t) * 6, by + math.sin(t) * 6, 2.6), (bx, by, 2.4), (bx - math.cos(t) * 4, by - math.sin(t) * 4, 1.0)],
               z + 6, 'metal', spec=.9, dz=2.4)
    for i in range(nb_puces):
        t = math.radians(-100 + i * 360 / nb_puces + 13)
        puce(S, cx + math.cos(t) * (rx + 9), cy + math.sin(t) * (ry + 9), z + 2, ang=math.degrees(t) + 90, k=1.0,
             lv=(1.0, .5, .85, .45, 1.0, .7, .55)[i % 7], veines=2, graine=graine + i)


def queue_touffue(S, base, ang, L, larg, z, graine, cambre=.35, mat='renard', bout='blanc'):
    """Une queue de Kyubi TOUFFUE : la silhouette gonfle au milieu, le bord en
    mèches pointues, le bout blanc ; des mèches creusées dans le volume."""
    rnd = random.Random(graine)
    a = math.radians(ang)
    ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    n = 22

    def epine(t):
        o = cambre * L * math.sin(t * math.pi * .9) * t
        return base[0] + ux * L * t + qx * o, base[1] + uy * L * t + qy * o

    def bord(t, s):
        w = larg * (.45 + .55 * math.sin(math.pi * min(1, t * 1.25) ** .8)) * (1 - t ** 3)
        if 0 < t < .97: w *= 1 + (.1 if (int(t * n * 1.2) + (s > 0)) % 2 else -.02)
        x, y = epine(t)
        return x + qx * w * s, y + qy * w * s
    G = [bord(i / n, -1) for i in range(n + 1)]
    D = [bord(i / n, 1) for i in range(n + 1)]
    S.plaque(G + D[::-1], z, mat, biseau=larg * .8, bombe=(-.05, -.08), spec=.12, amb=.16)
    t0 = .7
    G2 = [bord(t0 + (1 - t0) * i / 8, -1.02) for i in range(9)]
    D2 = [bord(t0 + (1 - t0) * i / 8, 1.02) for i in range(9)]
    S.plaque(G2 + D2[::-1], z + 2, bout, biseau=larg * .5, bombe=(-.05, -.08), spec=.1, amb=.3)
    for i in range(9):
        t = .08 + i * .095
        x, y = epine(t)
        s = rnd.uniform(-.6, .6)
        w = larg * .5
        S.ton([(x + qx * w * s, y + qy * w * s), (x + ux * 6 + qx * w * (s + .2), y + uy * 6 + qy * w * (s + .2))], -1.3, ep=.5)


def nageoire_susano(S, base, ang, h, w, z, graine):
    """Une plaque dorsale de Godzilla faite du Susano rouge du capitaine :
    une feuille d'énergie dentelée (trois pointes), bord sombre, cœur clair."""
    a = math.radians(ang)
    ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    F = lambda s, t: (base[0] + ux * s + qx * t, base[1] + uy * s + qy * t)
    prof = [(0, -w), (.35, -w * 1.05), (.42, -w * .55), (.7, -w * .7), (.74, -w * .25), (1.0, -w * .08), (1.0, w * .1),
            (.8, w * .35), (.62, w * .3), (.5, w * .8), (.3, w * .7), (.0, w)]
    for sc, lv in ((1.0, .28), (.8, .5), (.58, .74), (.34, .98)):
        P = [F(h * s * sc, t * sc) for (s, t) in prof]
        S.flamme(P, z + (1 - sc) * 2, 'susano', lv, contour=(sc == 1.0))


def peau_rude(pas=7.0, ang=0):
    """Le grain des muscles (fibres douces) : jamais de motif en damier."""
    return stries(ang + 70, pas, .35)


def dessin_a():
    S = Kaiju()
    S.brillant = {'peau': .2, 'os': .35, 'croco': .25}
    # ------------------------------------------------------------ l'aura derrière
    S.calque = 'Aura'
    aura_fond(S, [(70, 210, 96, -122), (72, 160, 110, -112), (92, 120, 104, -102), (122, 92, 96, -94),
                  (152, 84, 80, -86), (44, 250, 80, -134), (110, 262, 60, -128), (236, 150, 46, -66),
                  (190, 96, 60, -80)], 3)
    braises3(S, 110, 70, 80, 36, 3)
    # ------------------------------------------------------------ les queues de Kyubi (derrière)
    S.calque = 'Queues'
    for k, (bx, by, a, L, l, c) in enumerate(((100, 244, -150, 112, 16, -.3), (96, 254, -174, 106, 16, -.2),
                                               (98, 266, 160, 88, 14, -.28), (104, 236, -126, 100, 14, -.32))):
        queue_touffue(S, (bx, by), a, L, l, -50 + (0, 10, 20, -10)[k], 60 + k, cambre=c)
    # ------------------------------------------------------------ la queue de Godzilla
    S.calque = 'Queue'
    for k, (x, y, a, h, w) in enumerate(((118, 256, -118, 30, 10), (96, 282, -128, 28, 9), (74, 304, -136, 24, 8),
                                         (52, 322, -146, 20, 7), (32, 334, -156, 15, 6), (14, 332, -168, 11, 5))):
        nageoire_susano(S, (x, y), a, h, w, -96 + k * .1, k)
    S.tube([(128, 262, 32), (92, 300, 25), (56, 328, 18), (28, 342, 13), (8, 334, 9), (2, 316, 6)], -80, 'peau', spec=.25,
           relief=ecailles(40, 300, 6, .5, 1.4, -30), dz=24)
    S.ton(courbe([(118, 280), (88, 314), (54, 340), (26, 350)]), -1.6, ep=1.2)
    # ------------------------------------------------------------ la jambe lointaine
    S.calque = 'Jambe lointaine'
    S.boule(150, 266, 28, 32, -40, 'peau', ang=-8, spec=.15, relief=peau_rude())
    S.tube([(150, 286, 21), (142, 320, 16), (146, 342, 13)], -44, 'peau', dz=12)
    S.boule(138, 312, 14, 18, -40, 'peau', ang=-10, dz=8, relief=peau_rude())
    pied(S, 146, 350, -38, 1.1)
    # ------------------------------------------------------------ la carapace de Giga-Flowser, le dos hérissé
    S.calque = 'Carapace'
    CX, CY, RX, RY, ANG = 122, 168, 50, 74, -12
    # les plaques dorsales en Susano rouge (le capitaine) : du haut du dos à la nuque
    for k, (bx, by, a, h, w) in enumerate(((84, 120, -140, 50, 15), (104, 102, -118, 62, 17), (128, 92, -98, 64, 17),
                                           (152, 90, -82, 54, 15), (174, 88, -70, 42, 12), (66, 146, -158, 40, 12))):
        nageoire_susano(S, (bx, by), a, h, w, -100 + k * .1, 10 + k)
    P = plaques_irreg(CX - 4, CY - 2, RX - 6, RY - 6, ANG, 14, 21, rainure=2.2, biseau=3.6, fort=1.1, lisere=1.6)
    S.boule(CX, CY, RX, RY, -12, 'carapace', ang=ANG, dz=50, plat=1.0, spec=.55, relief=P)
    ca, sa = math.cos(math.radians(ANG)), math.sin(math.radians(ANG))
    def arc(t0, t1, n, e0, e1):
        out = []
        for k in range(n + 1):
            t = math.radians(t0 + (t1 - t0) * k / n)
            a_, b_ = math.cos(t) * (RX - 3), math.sin(t) * (RY - 3)
            out.append((CX + a_ * ca - b_ * sa, CY + a_ * sa + b_ * ca, e0 + (e1 - e0) * math.sin(math.pi * k / n)))
        return out
    # le rebord d'os : derrière, il borde le dôme ; devant, il passe PAR-DESSUS
    # l'épaule et le flanc (la carapace épouse le dos au lieu d'être posée derrière)
    S.tube(arc(-40, 250, 30, 6, 8), -6, 'os', spec=.45, anneaux=16, dz=7)
    for (a, L) in ((-170, 26), (-150, 30), (160, 24), (140, 20)):
        t = math.radians(a + ANG)
        ux, uy = math.cos(t), math.sin(t)
        bx, by = CX + ux * RX * .72, CY + uy * RY * .72
        qx, qy = -uy, ux
        S.pointe((bx - qx * 6, by - qy * 6), (bx + qx * 6, by + qy * 6), (bx + ux * L, by + uy * L), 30, 'os', spec=.7, dz=6,
                 sombre=2.4)
    # les oreilles et la couronne du Lapin-Roi, qui sortent de la carapace
    oreilles_lapin(S, 92, 136, 40, 50, ang=-118)
    # la lame du chaos de Mikratos, plantée dans la carapace, sa chaîne autour du ventre
    lame_chaos(S, (74, 200), 152, 46, 46, chaine=[(96, 218), (134, 238), (176, 248), (216, 240)])
    # la tête de Pac-Mickelix, prise dans la carapace
    fantome(S, 100, 226, 11, 48)
    # ------------------------------------------------------------ le corps
    S.calque = 'Corps'
    S.boule(166, 124, 32, 26, 26, 'peau', ang=-24, spec=.2, relief=peau_rude())        # la bosse des épaules (par-dessus la carapace)
    S.boule(180, 176, 36, 50, 18, 'peau', ang=-10, spec=.15, relief=peau_rude())       # les côtes (le flanc couvre le bord de la carapace)
    S.ton(courbe([(150, 196), (160, 202), (172, 200)]), -1.2); S.ton(courbe([(152, 212), (163, 218), (176, 216)]), -1.2)
    S.ton(courbe([(150, 180), (162, 186), (172, 184)]), -1.2)                          # les côtes sous la peau
    S.boule(200, 216, 28, 48, 40, 'ventre', ang=-10, dz=22, relief=bandes(196, 10, -10, 1.6, .45), spec=.12)
    S.boule(202, 156, 30, 27, 44, 'peau', ang=12, dz=14, spec=.22)                     # le pectoral
    S.ton(courbe([(174, 180), (196, 186), (220, 178)]), -1.4)
    S.boule(204, 116, 20, 26, 40, 'peau', ang=34, relief=stries(34, 6))                # le cou
    S.boule(212, 96, 18, 20, 42, 'peau', ang=30, relief=stries(30, 5))
    # ------------------------------------------------------------ Kael, encastré dans la poitrine
    socle_kael(S, 198, 168, 15, 22, 60, kael_crop(29, -7, 65, 45), graine=4)
    # ------------------------------------------------------------ la tête : crâne de Giga-Flowser, gueule du crocodile
    S.calque = 'Tete'
    # les couettes turquoise de Mikratos, nouées de rouge, rejetées dans la nuque
    for k, (pts) in enumerate(([(204, 58, 4.4), (186, 70, 5), (170, 92, 4.8), (160, 120, 4), (156, 146, 2.4)],
                               [(206, 66, 4.0), (190, 82, 4.6), (178, 106, 4.2), (172, 132, 3.4), (172, 152, 1.6)])):
        S.tube(pts, 60 + k * 3, 'teal', spec=.5, anneaux=9, dz=4)
        S.tube([(pts[0][0] - 2, pts[0][1] - 4, 3.2), (pts[0][0] + 1, pts[0][1] + 5, 3.2)], 68 + k * 3, 'susano', spec=.4)
    # la crête en feu de Flowser
    for k, (x, y, h, a) in enumerate(((216, 40, 36, -124), (210, 46, 40, -132), (205, 54, 38, -140), (202, 64, 32, -150),
                                      (200, 76, 26, -158))):
        langue(S, (x, y), h, 7, a, 'crin', FEU_N, 6 + k * .02, 40 + k, ondes=1.0, ampl=.16, boucle=-.6, contour=True)
    S.tube([(214, 50, 9), (204, 24, 7), (210, 6, 4.4), (224, 0, 1.6)], 2, 'os', spec=.5, anneaux=6)   # la corne lointaine
    S.boule(222, 62, 22, 19, 24, 'peau', ang=-6, spec=.2)                               # le crâne
    S.plaque([(224, 72), (282, 78), (286, 88), (262, 96), (232, 94)], 26, 'bouche', biseau=4)
    S.boule(256, 70, 30, 9, 30, 'croco', ang=6, dz=10, spec=.3, relief=ecailles(250, 66, 3.6, .45, 1.2, 6))  # le museau
    S.boule(280, 72, 5, 4, 38, 'croco', dz=4, spec=.3)                                  # les narines
    S.ton([(279, 70), (281, 70)], -2.4)
    S.plaque([(228, 86), (256, 92), (282, 92), (284, 98), (258, 104), (232, 100)], 32, 'croco', biseau=4, bombe=(0, .12),
             spec=.3, relief=ecailles(250, 98, 3.4, .4, 1.1, 4))                        # la mâchoire du bas
    for (x, h) in ((238, 6), (246, 7), (254, 6), (262, 7), (270, 6), (277, 5)):        # les crocs du haut
        S.pointe((x - 1.6, 77), (x + 1.6, 77), (x - .4, 77 + h), 40, 'os', spec=.6, dz=2)
    for (x, h) in ((242, 6), (252, 7), (262, 6), (272, 6)):                             # et du bas
        S.pointe((x - 1.6, 92), (x + 1.6, 92), (x + .6, 92 - h), 42, 'os', spec=.6, dz=2)
    S.boule(232, 50, 13, 6, 40, 'peau', ang=-12, dz=6, spec=.4)                         # l'arcade
    oeil_rouge(S, 236, 57, 6, 2.8, 44, ang=-10)
    S.ton(courbe([(228, 61), (236, 62.5), (243, 60)]), -1.2)
    puce(S, 220, 44, 44, ang=-20, k=1.1, lv=1.0, veines=2, graine=7)                    # la puce au front
    S.tube([(226, 46, 9), (236, 26, 7), (250, 12, 4.4), (262, 8, 1.4)], 46, 'os', spec=.55, anneaux=7)  # la corne proche
    # ------------------------------------------------------------ la jambe proche (blindée de Kyubi)
    S.calque = 'Jambe proche'
    S.boule(194, 264, 26, 40, 30, 'peau', ang=-34, dz=14, spec=.15, relief=peau_rude(7, -34))  # la cuisse
    S.boule(210, 258, 16, 30, 36, 'peau', ang=-40, dz=10, spec=.22)                     # le quadriceps
    S.boule(196, 240, 18, 16, 34, 'peau', ang=-20, dz=8, spec=.2)                       # le haut du vaste
    S.ton(courbe([(196, 236), (204, 262), (208, 286)]), -1.3)
    S.ton(courbe([(176, 250), (178, 276), (186, 296)]), -1.3)
    S.boule(206, 294, 14, 13, 28, 'peau', dz=8)
    S.tube([(198, 292, 22), (190, 326, 17), (190, 342, 14)], 16, 'peau', dz=14)
    S.boule(180, 318, 14, 18, 20, 'peau', ang=-8, dz=8, relief=peau_rude())             # le mollet
    pied(S, 190, 350, 22, 1.25)
    # le blindage cyborg de Kyubi : tibia, genouillère, rivets, la diode rouge
    S.plaque([(188, 302), (208, 298), (210, 318), (202, 338), (186, 338), (182, 318)], 40, 'metal', biseau=3, spec=.8,
             bombe=(-.08, 0))
    S.plaque([(194, 280), (214, 280), (218, 298), (198, 302)], 44, 'metal', biseau=2.6, spec=.8)
    for (x, y) in ((188, 308), (202, 306), (192, 332), (204, 328), (198, 284), (212, 286)):
        S.boule(x, y, 1.5, 1.5, 46, 'metal', dz=1.2, spec=.9)
    S.disque_lum(196, 318, 2.6, 2.6, 48, 'oeil', .95)
    S.ton([(188, 314), (207, 311)], -1.8, ep=.5)
    # ------------------------------------------------------------ le bras proche : le crochet du capitaine
    S.calque = 'Bras proche'
    S.tube([(214, 138, 18), (228, 176, 14), (242, 200, 12)], 50, 'peau', dz=12)
    S.boule(214, 136, 22, 22, 54, 'peau', ang=10, dz=14, spec=.25)                      # l'épaule
    plumes_hibou(S, 212, 122, 10, 12, 66, ang=96, graine=3)                             # les plumes de Duolinguo
    oeil_hibou(S, 214, 134, 6, 72)
    S.boule(224, 168, 13, 17, 58, 'peau', ang=-24, dz=9, spec=.2)                       # le biceps
    S.boule(244, 204, 18, 12, 60, 'peau', ang=48, dz=10, spec=.2, relief=stries(48, 6))  # l'avant-bras
    # l'or de Midas (Neegy) qui gagne l'avant-bras : coulures
    S.plaque(courbe([(236, 196), (250, 200), (260, 214), (252, 222), (246, 214), (242, 220), (236, 210), (232, 214),
                     (230, 204)], 3), 72, 'or', biseau=3, bombe=(-.1, -.12), spec=.4)
    S.tube([(254, 218, 8), (258, 226, 7)], 74, 'metal', spec=.8, anneaux=3, dz=6)      # le manchon
    crochet(S, (258, 228), 70, 14, 76)
    S.tube([(271, 246, 1.0), (272, 256, 1.0)], 74, 'metal', spec=.6)
    cloche(S, 272, 266, 8, 74)                                                         # la cloche de Jingle
    # ------------------------------------------------------------ les puces partout
    S.calque = 'Puces'
    for (x, y, a, lv, z) in ((40, 330, 20, 1.0, 20), (76, 310, -30, .5, 20), (150, 254, 0, .8, 30), (178, 232, 10, 1.0, 40),
                             (214, 230, 0, .45, 50), (204, 104, 30, .7, 40), (226, 160, 60, 1.0, 76), (198, 320, 0, .6, 54),
                             (128, 206, 70, .9, 40), (104, 150, 20, .55, 40), (140, 176, -20, 1.0, 40), (62, 166, 40, .7, 30),
                             (150, 300, 10, .9, 0), (170, 112, -10, .5, 30)):
        puce(S, x, y, z, ang=a, k=1.0, lv=lv, veines=1, graine=int(x))
    S.calque = 'Carapace'
    S.tube(arc(-118, -40, 10, 6.5, 9), 46, 'os', spec=.45, anneaux=6, dz=8)
    S.ombre_ellipse(CX, CY, RX, RY, ANG, 8, 8, 1.4, ('Corps', 'Jambe proche'))
    return S.rendu(doux=(3, .6, ('peau', 'croco')))


# ============================================================================
# B « ANGE DÉCHU »
# ============================================================================
def sabre_kael(S, base, ang, L, z):
    """Le sabre de Kael : lame noire très longue, flammes noires au cœur pâle."""
    a = math.radians(ang)
    ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    F = lambda s, t: (base[0] + ux * s + qx * t, base[1] + uy * s + qy * t)
    for k in range(5):
        s0 = L * (.15 + k * .17)
        langue(S, F(s0, -2), 9 + k, 3.2, ang - 140 + k * 3, 'an', ((.4, 1.0), (.7, .6), (1.0, .3)), z - 1, 90 + k, ondes=1.1,
               ampl=.2, boucle=-.4)
    S.plaque([F(0, -2.6), F(L * .9, -1.8), F(L, 0), F(L * .9, 1.4), F(0, 2.4)], z, 'metal', biseau=1.4, spec=.9,
             dt=lambda u, v: -2.2)
    S.ligne([F(2, -1.8), F(L * .9, -1.2)], 'violet', .7, z=z + 3)
    S.tube([F(-1, -6) + (1.8,), F(-1, 6) + (1.8,)], z + 2, 'metal', spec=.8)
    S.tube([F(-2, 0) + (1.8,), F(-12, 0) + (1.6,)], z + 1, 'chair', spec=.5, anneaux=5)


def aile(S, spar, armes, z, graine, loin=False):
    """Une aile de l'ange déchu : un os-bras d'acier noir ; derrière, des
    plumes de flamme noire (cœur violet) ; devant, à la place des rémiges, les
    ARMES des boss en éventail serré."""
    P = courbe([(p[0], p[1]) for p in spar], 10)
    rnd = random.Random(graine)
    # les plumes de flamme noire, derrière les armes (la masse de l'aile)
    for k, (t, kind, ang, L) in enumerate(armes):
        x, y = P[int(t * (len(P) - 1))]
        langue(S, (x, y), L * 1.1, 12, ang + rnd.uniform(-4, 4), 'an', ((.32, 1.0), (.5, .82)), z - 30 - k * .2,
               graine + k, ondes=.8, ampl=.12, boucle=.3)
        langue(S, (x, y), L * 1.1, 12, ang, 'violet', ((.4, .5), (.62, .32), (.85, .16)), z - 29 - k * .2, graine + k,
               ondes=.8, ampl=.12, boucle=.3)
    S.tube([(p[0], p[1], p[2] * .6) for p in spar], z, 'metal', spec=.8, dz=4, anneaux=11)
    S.ligne(courbe([(p[0], p[1] + p[2] * .3) for p in spar], 6), 'violet', .8, ep=.5)
    for k, (t, kind, ang, L) in enumerate(armes):
        x, y = P[int(t * (len(P) - 1))]
        zz = z - 8 - k * .6
        if kind == 'plume':
            plumes_hibou(S, x, y + 4, 4, 4, zz, ang=ang, graine=graine + k)
        elif kind == 'kael': sabre_kael(S, (x, y), ang, L, zz)
        elif kind == 'susano': lame_susano(S, (x, y), ang, L, 6, zz)
        elif kind == 'chaos': lame_chaos(S, (x, y), ang, L * .7, zz, chaine=[(x + 6, y - 4), (x + 12, y - 2)])
        elif kind == 'crochet': crochet(S, (x, y), ang, L, zz)
        elif kind == 'renard': queue_touffue(S, (x, y), ang, L, 10, zz, graine + k, cambre=-.18)
        elif kind == 'ventouse':                               # le sceptre-ventouse du Lapin-Roi
            a = math.radians(ang)
            S.tube([(x, y, 2.0), (x + math.cos(a) * L, y + math.sin(a) * L, 2.0)], zz, 'or', spec=.8)
            ex, ey = x + math.cos(a) * L, y + math.sin(a) * L
            S.boule(ex, ey, 8, 5, zz + 2, 'or', ang=ang + 90, spec=.8, dz=4)
    for p in spar[1:-1]:
        S.pointe((p[0] - 3, p[1] + 1), (p[0] + 3, p[1] + 1), (p[0] + (-7 if not loin else 7), p[1] - 14), z + 4, 'metal',
                 spec=.8, dz=2)


def plaque_eva(S, P, z, mat='chair', liseret=True):
    """Une plaque d'armure façon Evangelion : bord biseauté, liseré d'argent."""
    S.plaque(P, z, mat, biseau=3.2, spec=.55, bombe=(-.04, -.06))
    if liseret:
        S.ligne(courbe(P + [P[0]], 3), 'metal', .62, ep=.5)


def visage_croco(S, x, y, k, z, ang=0):
    """Le crocodile du capitaine, pris dans le corps (tourné vers la droite)."""
    a = math.radians(ang)
    ux, uy, qx, qy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    F = lambda s, t: (x + (ux * s + qx * t) * k, y + (uy * s + qy * t) * k)
    S.boule(*F(0, 0), 9 * k, 8 * k, z, 'croco', ang=ang, spec=.3, dz=3, relief=ecailles(x, y, 2.6 * k, .2, .8, ang))
    S.plaque([F(2, -4), F(22, -2), F(24, 2), F(4, 4)], z + 4, 'croco', biseau=2 * k, spec=.3,
             relief=ecailles(x, y, 2.4 * k, .35, 1.0, ang))
    S.plaque([F(4, 4), F(23, 3), F(22, 7), F(4, 8)], z + 3, 'croco', biseau=2 * k, spec=.25)
    for i in range(5):
        S.pointe(F(6 + i * 3.6, 3), F(7.6 + i * 3.6, 3), F(6.8 + i * 3.6, 5.6), z + 6, 'os', spec=.5, dz=1)
    oeil_rouge(S, *F(1, -5), 2.6 * k, 1.6 * k, z + 9, ang=ang)


def visage_flowser(S, x, y, k, z):
    """La tête de Giga-Flowser, prise dans la poitrine : crâne vert, cornes, l'œil rouge."""
    S.tube([(x - 6 * k, y - 6 * k, 3 * k), (x - 12 * k, y - 16 * k, 2 * k), (x - 8 * k, y - 22 * k, .6)], z - 2, 'os',
           spec=.5, anneaux=4)
    S.tube([(x + 4 * k, y - 7 * k, 3 * k), (x + 8 * k, y - 17 * k, 2 * k), (x + 14 * k, y - 21 * k, .6)], z + 6, 'os',
           spec=.5, anneaux=4)
    S.boule(x, y, 11 * k, 9 * k, z, 'peau', spec=.3, dz=3)
    S.boule(x + 7 * k, y + 4 * k, 8 * k, 5 * k, z + 4, 'peau', ang=10, spec=.3, dz=2)
    S.boule(x + 1 * k, y - 4 * k, 7 * k, 3 * k, z + 6, 'peau', ang=-10, spec=.4, dz=2)
    oeil_rouge(S, x + 2 * k, y - 1 * k, 3 * k, 1.5 * k, z + 9, ang=-10)
    for i in range(3):
        S.pointe((x + (2 + i * 4) * k, y + 8 * k), (x + (4 + i * 4) * k, y + 8 * k), (x + (3 + i * 4) * k, y + 12 * k), z + 9,
                 'os', spec=.6, dz=1)


def visage_mikratos(S, x, y, k, z):
    """Mikratos : crâne cendré, la bande rouge qui passe sur l'œil, l'arcade
    froncée, l'œil qui luit, la barbe noire, les couettes turquoise nouées de rouge."""
    for s_ in (-1, 1):
        S.tube([(x - 8 * k, y - 6 * k + s_ * 2, 2.8 * k), (x - 18 * k, y + 4 * k + s_ * 3, 2.8 * k),
                (x - 24 * k, y + 18 * k + s_ * 2, 2.2 * k), (x - 24 * k, y + 30 * k + s_ * 2, .8 * k)], z - 3 + s_, 'teal',
               spec=.5, anneaux=7)
        S.tube([(x - 9 * k, y - 9 * k + s_ * 2, 1.8 * k), (x - 7 * k, y - 3 * k + s_ * 2, 1.8 * k)], z - 1 + s_, 'susano', spec=.4)
    S.boule(x, y, 10 * k, 11 * k, z, 'gris', spec=.4, amb=.12, dz=3)                      # le crâne
    S.boule(x + 7 * k, y + 1 * k, 4 * k, 6 * k, z + 4, 'gris', spec=.3, amb=.1, dz=2)      # la face
    S.boule(x + 11 * k, y + 1 * k, 2.2 * k, 2.6 * k, z + 8, 'gris', spec=.4, amb=.12, dz=1)  # le nez
    S.boule(x + 5 * k, y + 8 * k, 7 * k, 5.4 * k, z + 6, 'an', ang=14, spec=.15, amb=.12, dz=2)  # la barbe
    S.plaque([(x + 1 * k, y - 4 * k), (x + 11 * k, y - 2.6 * k), (x + 11 * k, y - .8 * k), (x + 2 * k, y - 1.6 * k)], z + 9, 'gris',
             biseau=1.2 * k, spec=.5)                                                      # l'arcade froncée
    S.disque_lum(x + 7.4 * k, y + .4 * k, 1.6 * k, .9 * k, z + 12, 'or', .9)
    S.ligne([(x - 2 * k, y - 11 * k), (x + 2 * k, y - 6 * k), (x + 6 * k, y - 1 * k), (x + 7 * k, y + 4 * k)], 'susano', .62,
            ep=1.1 * k)


def visage_renard(S, x, y, k, z):
    """Kyubi : museau orange, joue blanche, oreilles, la plaque cyborg à diode."""
    for (bx, tx) in ((-6, -10), (0, 2)):
        S.pointe((x + (bx - 3) * k, y - 6 * k), (x + (bx + 3) * k, y - 6 * k), (x + tx * k, y - 17 * k), z + 2, 'renard',
                 spec=.3, dz=3)
    S.boule(x - 2 * k, y, 10 * k, 8 * k, z, 'renard', spec=.2, dz=3)
    S.plaque([(x + 2 * k, y - 4 * k), (x + 18 * k, y + 2 * k), (x + 16 * k, y + 5 * k), (x + 2 * k, y + 6 * k)], z + 4, 'renard',
             biseau=2 * k, spec=.3)
    S.boule(x - 2 * k, y + 5 * k, 7 * k, 4 * k, z + 5, 'blanc', spec=.2, amb=.3, dz=2)
    S.boule(x + 17 * k, y + 2.5 * k, 2 * k, 1.6 * k, z + 8, 'chair', spec=.8)
    S.plaque([(x - 8 * k, y - 6 * k), (x + 6 * k, y - 6 * k), (x + 6 * k, y + 1 * k), (x - 8 * k, y + 2 * k)], z + 7, 'metal',
             biseau=1.6 * k, spec=.9)
    S.disque_lum(x + 2 * k, y - 2.5 * k, 1.8 * k, 1.8 * k, z + 10, 'oeil', .95)


def visage_lapin(S, x, y, k, z):
    oreilles_lapin(S, x, y - 7 * k, 16 * k, z, ang=-100)
    S.boule(x, y, 9 * k, 8 * k, z + 2, 'blanc', spec=.2, amb=.3, dz=3)
    for s_ in (-1, 1):
        S.disque_lum(x + s_ * 3.4 * k, y - 1 * k, 1.8 * k, 2.2 * k, z + 12, 'blanc', 1.0)
        S.disque_lum(x + s_ * 3.4 * k + s_ * .5, y - .6 * k, .9 * k, .9 * k, z + 13, 'chair', .1)
    S.plaque([(x - 4 * k, y + 3 * k), (x + 4 * k, y + 3 * k), (x + 3 * k, y + 6 * k), (x - 3 * k, y + 6 * k)], z + 12, 'bouche',
             biseau=1)
    S.boule(x - 1 * k, y + 3.6 * k, 1.2 * k, 1.6 * k, z + 14, 'blanc', amb=.4)
    S.boule(x + 1.4 * k, y + 3.6 * k, 1.2 * k, 1.6 * k, z + 14, 'blanc', amb=.4)


def aureole(S, cx, cy, rx, ry, z, ang=-12):
    """La couronne d'argent fondue devenue une auréole BRISÉE : un anneau
    ouvert, des coulures et des gouttes qui pendent."""
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    pts = []
    for i in range(27):
        t = math.radians(40 + i * 11)
        a_, b_ = math.cos(t) * rx, math.sin(t) * ry
        pts.append((cx + a_ * ca - b_ * sa, cy + a_ * sa + b_ * ca, 2.4 + .6 * math.sin(i * 1.7)))
    S.tube(pts, z, 'metal', spec=.9, dz=2.4)
    rnd = random.Random(5)
    for i in (2, 6, 9, 13, 17, 21, 25):
        x, y, r = pts[i]
        L = rnd.uniform(4, 11)
        S.tube([(x, y, 1.4), (x + .4, y + L, .8)], z + 1, 'metal', spec=.8)
        S.boule(x + .4, y + L + 1, 1.4, 1.7, z + 2, 'metal', spec=.9)
    S.disque_lum(pts[13][0], pts[13][1] - 1, 1.6, 1.6, z + 3, 'violet', 1.0)


def dessin_b():
    S = Kaiju()
    S.brillant = {'chair': .3, 'metal': .4}
    # ------------------------------------------------------------ l'aura derrière
    S.calque = 'Aura'
    aura_fond(S, [(150, 170, 110, -96), (124, 190, 100, -116), (176, 170, 96, -80), (110, 240, 90, -132),
                  (196, 190, 80, -66), (140, 270, 70, -120), (200, 270, 60, -56)], 11)
    braises3(S, 150, 70, 120, 44, 11)
    # ------------------------------------------------------------ l'aile lointaine (relevée derrière la tête)
    S.calque = 'Aile lointaine'
    aile(S, [(160, 116, 6), (190, 64, 5), (236, 26, 4), (284, 12, 2.4)],
         [(.2, 'plume', 66, 0), (.3, 'susano', 70, 70), (.42, 'chaos', 64, 64), (.54, 'kael', 66, 84),
          (.66, 'susano', 58, 74), (.78, 'renard', 52, 66), (.9, 'susano', 46, 56), (.99, 'plume', 40, 0)], -200, 21, loin=True)
    # ------------------------------------------------------------ la crinière d'argent (les cheveux de Kael)
    S.calque = 'Cheveux'
    rnd = random.Random(8)
    for i in range(18):
        x0, y0 = 186 + rnd.uniform(-12, 14), 64 + rnd.uniform(-4, 30)
        L = rnd.uniform(70, 140)
        a = math.radians(rnd.uniform(150, 178))
        pts = [(x0, y0, 6)]
        for s_ in (.3, .6, 1.0):
            pts.append((x0 + math.cos(a) * L * s_ + math.sin(s_ * 5 + i) * 6, y0 + math.sin(a) * L * s_ + L * .34 * s_ * s_,
                        6 * (1 - s_) + .8))
        S.tube(pts, -70 + i * .3, 'blanc', spec=.6, amb=.18, relief=stries(150, 3, .5))
    # ------------------------------------------------------------ la jambe lointaine
    S.calque = 'Jambe lointaine'
    S.tube([(146, 268, 17), (150, 312, 12), (136, 344, 9), (142, 354, 6)], -60, 'chair', spec=.5, dz=12)
    S.boule(150, 284, 18, 26, -52, 'chair', ang=-8, spec=.4, relief=stries(80, 6, .4))     # la cuisse
    S.boule(140, 326, 11, 18, -54, 'chair', ang=-16, spec=.4)                              # le mollet
    plaque_eva(S, [(134, 276), (160, 270), (160, 306), (140, 310)], -44)
    plaque_eva(S, [(128, 322), (146, 314), (144, 344), (130, 348)], -46)
    for i in range(3):
        griffe(S, (144 + i * 6, 354), 4 + i * 10, 12, 2.4, -40, mat='metal')
    # ------------------------------------------------------------ le bras lointain (pend à gauche)
    S.calque = 'Bras lointain'
    S.tube([(136, 148, 14), (112, 206, 10), (100, 254, 8)], -40, 'chair', spec=.5, dz=9)
    S.boule(128, 170, 13, 22, -34, 'chair', ang=24, spec=.4)                                # le biceps
    S.boule(106, 226, 10, 20, -34, 'chair', ang=14, spec=.4, relief=stries(100, 5, .4))     # l'avant-bras
    plaque_eva(S, [(106, 196), (124, 200), (118, 228), (102, 224)], -30)
    for i in range(4):
        griffe(S, (98 + i * 3, 260 + i), 80 + i * 14, 20, 2.4, -28, mat='or')
    # ------------------------------------------------------------ le corps (voûté, élancé, armure violet-noir)
    S.calque = 'Corps'
    S.boule(160, 146, 50, 30, -10, 'chair', ang=-18, spec=.4)                           # le dos voûté, les épaules
    S.boule(170, 196, 36, 44, 0, 'chair', ang=14, spec=.4)                              # la cage
    S.boule(188, 172, 22, 16, 14, 'chair', ang=20, dz=10, spec=.5)                      # le pectoral proche
    S.boule(160, 166, 20, 15, 10, 'chair', ang=-10, dz=9, spec=.45)                     # le pectoral lointain
    S.ton(courbe([(170, 160), (174, 176), (176, 190)]), -1.4)
    for i in range(5):                                                                  # les côtes d'armure
        y = 172 + i * 10
        S.ton(courbe([(140 + i * 2, y - 5), (162 + i, y + 2), (196 - i, y - 3)]), -1.6, ep=.7)
    S.boule(162, 244, 22, 24, -6, 'chair', ang=10, spec=.3)                             # la taille fine
    for i in range(3):                                                                  # les abdominaux
        S.boule(176, 236 + i * 9, 9, 5, 4, 'chair', spec=.45, dz=4)
    S.boule(158, 266, 34, 18, -2, 'chair', ang=-4, spec=.4)                             # le bassin
    plaque_eva(S, [(132, 256), (180, 254), (186, 272), (160, 282), (130, 272)], 14)
    S.tube([(132, 272, 1.0), (158, 284, 1.0), (184, 276, 1.0)], 20, 'metal', spec=.7)
    cloche(S, 160, 292, 7, 22)                                                          # la cloche de Jingle à la ceinture
    fantome(S, 138, 246, 9, 20)                                                         # Pac-Mickelix sur la hanche
    # les visages des boss pris dans le corps
    visage_flowser(S, 176, 200, 1.6, 40)                                               # le sternum : Giga-Flowser
    for s_ in (-1, 1):                                                                  # le ventre : les yeux de Duolinguo
        oeil_hibou(S, 170 + s_ * 8.5, 230, 6.4, 24)
    S.pointe((167, 236), (174, 236), (171, 244), 32, 'or', spec=.7, dz=2)
    plumes_hibou(S, 170, 218, 7, 12, 12, ang=-80, graine=4)
    visage_mikratos(S, 136, 136, 1.25, 24)                                              # le dos : Mikratos
    # ------------------------------------------------------------ la jambe proche
    S.calque = 'Jambe proche'
    S.tube([(172, 268, 19), (194, 312, 14), (180, 344, 10), (186, 354, 7)], 0, 'chair', spec=.5, dz=13)
    S.boule(182, 284, 20, 28, 6, 'chair', ang=-26, spec=.4, relief=stries(64, 6, .4))       # la cuisse
    S.boule(194, 276, 11, 20, 10, 'chair', ang=-30, spec=.45)                               # le quadriceps
    S.boule(180, 328, 12, 18, 4, 'chair', ang=-14, spec=.4)                                 # le mollet
    plaque_eva(S, [(160, 274), (186, 268), (200, 302), (180, 310)], 16)
    plaque_eva(S, [(174, 322), (192, 314), (190, 344), (176, 348)], 14)
    visage_croco(S, 190, 304, 1.4, 24, ang=18)                                          # le genou : le crocodile
    for i in range(3):
        griffe(S, (186 + i * 7, 354), 4 + i * 10, 14, 2.8, 20, mat='metal')
    # ------------------------------------------------------------ la tête : le VRAI visage de Kael (x2), l'auréole
    S.calque = 'Tete'
    S.boule(200, 130, 16, 22, 20, 'chair', ang=-40, spec=.4)                            # le cou
    aureole(S, 206, 42, 36, 9, 46, ang=-14)
    face = scale2x(kael_crop(26, -6, 68, 36))
    S.kael(face, 164, 40, 60)
    # les mèches qui prolongent ses cheveux sur les épaules (elles cachent la coupe du dessin)
    for (x0, y0, x1, y1, r) in ((180, 104, 170, 150, 4.6), (178, 112, 160, 160, 4), (184, 116, 186, 160, 3.6),
                                (232, 104, 238, 146, 4.2), (230, 116, 226, 150, 3.4), (182, 90, 172, 136, 3.4),
                                (234, 92, 244, 130, 3.4)):
        S.tube([(x0, y0, r), ((x0 + x1) / 2 + 3, (y0 + y1) / 2, r * .9), (x1, y1, .8)], 62, 'blanc', spec=.6, amb=.2,
               relief=stries(100, 3, .5))
    plaque_eva(S, [(186, 122), (224, 120), (230, 136), (204, 150), (184, 140)], 64)      # le col
    puce(S, 206, 134, 70, ang=0, k=1.4, lv=1.0, veines=2, graine=3)
    # ------------------------------------------------------------ le bras proche
    S.calque = 'Bras proche'
    S.tube([(206, 158, 15), (238, 212, 11), (254, 262, 8)], 40, 'chair', spec=.5, dz=10)
    S.boule(220, 182, 14, 24, 44, 'chair', ang=-34, spec=.45)                               # le biceps
    S.boule(246, 238, 11, 22, 44, 'chair', ang=-18, spec=.4, relief=stries(70, 5, .4))      # l'avant-bras
    visage_renard(S, 206, 156, 1.35, 56)                                                # l'épaule : Kyubi
    plaque_eva(S, [(228, 196), (248, 202), (256, 224), (238, 228)], 54)
    visage_lapin(S, 246, 240, 1.0, 58)                                                   # l'avant-bras : le Lapin-Roi
    for i in range(4):                                                                  # la main : griffes d'or (Midas)
        griffe(S, (254 + i * 2, 268 + i), 66 + i * 12, 24, 2.6, 60, mat='or')
    # ------------------------------------------------------------ l'aile proche (déployée en haut à gauche)
    S.calque = 'Aile proche'
    aile(S, [(146, 132, 8), (104, 92, 7), (58, 54, 5), (10, 26, 3)],
         [(.06, 'renard', 112, 90), (.16, 'susano', 106, 100), (.26, 'kael', 112, 112), (.36, 'chaos', 120, 80),
          (.46, 'susano', 122, 104), (.56, 'crochet', 100, 16), (.64, 'kael', 128, 100), (.74, 'ventouse', 120, 64),
          (.84, 'renard', 138, 80), (.93, 'susano', 146, 70), (.99, 'plume', 130, 0)], 80, 41)
    # ------------------------------------------------------------ les puces partout
    S.calque = 'Puces'
    for (x, y, a, lv, z) in ((176, 210, 10, 1.0, 50), (150, 232, 0, .6, 40), (178, 262, 0, .9, 40), (176, 296, 20, .5, 40),
                             (148, 292, 70, .8, -20), (240, 214, 60, .7, 70), (110, 232, 60, 1.0, -10), (150, 168, -20, .5, 40),
                             (104, 92, 40, .9, 100), (58, 54, 20, 1.0, 100), (190, 64, -30, .6, -180), (236, 26, 0, .9, -180),
                             (184, 334, 80, 1.0, 40), (196, 190, 10, .55, 50)):
        puce(S, x, y, z, ang=a, k=1.0, lv=lv, veines=1, graine=int(x + y))
    # les lignes de puissance violettes, façon Evangelion, le long des membres
    for pts in ([(150, 280), (156, 312), (140, 342)], [(176, 280), (196, 314), (182, 342)], [(214, 166), (242, 214), (256, 258)],
                [(132, 160), (110, 208), (100, 250)], [(150, 150), (166, 170), (190, 168)], [(144, 210), (160, 238), (186, 222)]):
        S.ligne(courbe(pts), 'violet', .74, ep=.5)
    return S.rendu(doux=(3, .5, ('chair',)))


# ============================================================================
# C « HYDRE »
# ============================================================================
def cou(S, pts, z, mat_bout, graine, puces=2):
    """Un cou d'hydre : chair violet-noir en écailles, qui prend la matière du
    boss vers la tête ; des puces aux soudures."""
    S.tube(pts, z, 'chair', spec=.4, relief=ecailles(pts[0][0], pts[0][1], 4.4, .4, 1.1, 30), dz=pts[0][2] * .8)
    n = len(pts)
    a, b = pts[-2], pts[-1]
    S.tube([a, b], z + 1, mat_bout, spec=.3, dz=a[2] * .8)
    P = courbe([(p[0], p[1]) for p in pts], 6)
    for i in range(puces):
        x, y = P[int((i + 1) * (len(P) - 1) / (puces + 1.5))]
        puce(S, x, y, z + pts[0][2] + 2, ang=20 * i, k=1.0, lv=(1.0, .5, .8)[i % 3], veines=1, graine=graine + i)


def tete_flowser(S, x, y, k, z):
    """La grande tête de Giga-Flowser : la crête de flammes serrée qui part du
    crâne et descend sur la nuque, les cornes annelées, et une SEULE tête : la
    mâchoire part de la charnière sous l'œil (comme Giga-Flowser v3)."""
    for i in range(8):                                       # la crête : des langues serrées, enracinées
        t = i / 7
        bx, by = x + (-2 - 16 * t) * k, y + (-10 + 18 * t) * k
        langue(S, (bx, by), (30 - 12 * t) * k / 1.3, 6.5, -118 - 46 * t, 'crin', FEU_N, z - 2 + i * .02, 50 + i, ondes=1.0,
               ampl=.16, boucle=-.6, contour=True)
    braises(S, x - 10 * k, y - 24 * k, 12 * k, 10, 'crin', 5, z=z - 3)
    S.tube([(x - 2 * k, y - 8 * k, 5 * k), (x - 6 * k, y - 20 * k, 3.8 * k), (x, y - 28 * k, 2 * k), (x + 6 * k, y - 29 * k, .6)],
           z + 2, 'os', spec=.5, anneaux=5)                                                    # la corne lointaine
    S.boule(x - 4 * k, y + 8 * k, 10 * k, 9 * k, z + 4, 'peau', spec=.2)                       # la nuque
    S.boule(x, y, 13 * k, 11 * k, z + 6, 'peau', ang=-6, spec=.25)                             # le crâne
    S.plaque([(x + 4 * k, y + 4 * k), (x + 26 * k, y + 6 * k), (x + 25 * k, y + 13 * k), (x + 6 * k, y + 13 * k)], z + 18, 'bouche',
             biseau=2)
    S.boule(x + 14 * k, y + 2 * k, 15 * k, 6 * k, z + 22, 'peau', ang=6, spec=.3)              # le museau
    S.boule(x + 4 * k, y + 8 * k, 6.5 * k, 6.5 * k, z + 26, 'peau', spec=.25)                 # la charnière
    S.plaque([(x - 1 * k, y + 6 * k), (x + 8 * k, y + 10 * k), (x + 24 * k, y + 13 * k), (x + 25 * k, y + 16 * k),
              (x + 10 * k, y + 19 * k), (x + 1 * k, y + 14 * k)], z + 28, 'peau', biseau=2.6 * k, bombe=(.02, .1), spec=.3)
    S.ton(courbe([(x + 6 * k, y + 11 * k), (x + 16 * k, y + 13 * k), (x + 24 * k, y + 14 * k)]), 1.2, ep=.6)
    for i in range(4):
        S.pointe((x + (9 + i * 4.2) * k, y + 7 * k), (x + (11 + i * 4.2) * k, y + 7 * k), (x + (10 + i * 4.2) * k, y + 11 * k),
                 z + 30, 'os', spec=.6, dz=1.4)
        S.pointe((x + (11 + i * 4) * k, y + 12.5 * k), (x + (13 + i * 4) * k, y + 12.5 * k), (x + (12.4 + i * 4) * k, y + 9.4 * k),
                 z + 32, 'os', spec=.6, dz=1.4)
    S.boule(x + 5 * k, y - 6 * k, 8 * k, 3.4 * k, z + 30, 'peau', ang=-12, spec=.4)            # l'arcade
    oeil_rouge(S, x + 7 * k, y - 2.6 * k, 3.6 * k, 1.6 * k, z + 34, ang=-10)
    S.tube([(x + 6 * k, y - 8 * k, 5 * k), (x + 12 * k, y - 20 * k, 3.6 * k), (x + 22 * k, y - 26 * k, 1.8 * k),
            (x + 28 * k, y - 26 * k, .6)], z + 36, 'os', spec=.55, anneaux=5)
    puce(S, x - 2 * k, y - 4 * k, z + 40, ang=-20, k=1.0, lv=1.0, veines=2, graine=11)


def tete_croco(S, x, y, k, z):
    """Le crocodile du capitaine dans le casque du Susano rouge."""
    # le casque d'énergie rouge du Susano : une capuche qui enveloppe le crâne,
    # une crête et deux cornes recourbées
    prof = [(-8, 10), (-18, 6), (-26, -2), (-22, -9), (-12, -14), (0, -16), (8, -12), (10, -5), (6, 3), (-2, 8)]
    for sc, lv in ((1.0, .28), (.84, .5), (.66, .72)):
        S.flamme(courbe([(x + px * k * sc, y + py * k * sc) for px, py in prof] + [(x - 16 * k * sc, y + 12 * k * sc)], 3),
                 z - 6 + (1 - sc) * 2, 'susano', lv, contour=(sc == 1.0))
    for (bx, by, a_) in ((-8, -18, -120), (4, -20, -70)):
        langue(S, (x + bx * k * .75, y + by * k * .75), 26 * k, 3.6 * k, a_, 'susano', ((.3, 1.0), (.6, .7), (.95, .4)), z - 8, 7 + bx,
               ondes=.5, ampl=.1, boucle=(-.8 if a_ < -90 else .8), contour=True)
    visage_croco(S, x, y, k, z, ang=8)
    puce(S, x - 2 * k, y - 6 * k, z + 14, ang=0, k=1.0, lv=.9, veines=2, graine=12)


def tete_hibou(S, x, y, k, z):
    S.boule(x, y, 13 * k, 12 * k, z, 'hibou', spec=.25, dz=3, relief=ecailles(x, y, 3 * k, .35, .8))
    for s_ in (-1, 1):
        S.pointe((x + (s_ * 6 - 3) * k, y - 9 * k), (x + (s_ * 6 + 3) * k, y - 9 * k), (x + s_ * 9 * k, y - 18 * k), z + 2,
                 'hibou', spec=.3, dz=2)
        oeil_hibou(S, x + s_ * 5.6 * k + 2 * k, y - 1 * k, 4.6 * k, z + 12)
    S.pointe((x - 1 * k + 2 * k, y + 4 * k), (x + 3 * k + 2 * k, y + 4 * k), (x + 1 * k + 2 * k, y + 10 * k), z + 16, 'or',
             spec=.7, dz=2)
    puce(S, x + 2 * k, y - 9 * k, z + 16, k=.9, lv=.6, veines=1, graine=13)


def dessin_c():
    S = Kaiju()
    S.brillant = {'chair': .3, 'peau': .2, 'os': .35, 'croco': .25}
    # ------------------------------------------------------------ l'aura derrière
    S.calque = 'Aura'
    aura_fond(S, [(144, 200, 120, -90), (100, 210, 110, -112), (188, 210, 100, -70), (70, 250, 90, -130),
                  (220, 250, 80, -52), (144, 260, 60, -90)], 17)
    braises3(S, 144, 60, 130, 50, 17)
    # ------------------------------------------------------------ les queues de Kyubi, derrière les anneaux
    S.calque = 'Queues'
    for k, (bx, by, a, L, l, c) in enumerate(((60, 300, -150, 70, 13, -.3), (54, 310, -176, 64, 12, -.2),
                                               (60, 320, 160, 56, 11, -.3))):
        queue_touffue(S, (bx, by), a, L, l, -150 + k * 6, 80 + k, cambre=c)
    # ------------------------------------------------------------ les cous de derrière
    S.calque = 'Cous'
    cou(S, [(110, 250, 14), (76, 196, 12), (58, 140, 10), (62, 96, 9)], -90, 'renard', 31)               # Kyubi
    cou(S, [(126, 240, 16), (112, 170, 14), (118, 100, 12), (132, 60, 10)], -110, 'peau', 32, 3)          # Giga-Flowser
    cou(S, [(170, 240, 16), (196, 170, 14), (214, 120, 12), (224, 92, 10)], -100, 'croco', 33, 3)         # le capitaine
    cou(S, [(104, 262, 12), (64, 232, 10), (40, 196, 9), (36, 176, 8)], -80, 'hibou', 34)                # Duolinguo
    cou(S, [(184, 262, 14), (226, 236, 12), (248, 206, 10), (254, 192, 9)], -70, 'gris', 35)             # Mikratos
    S.calque = 'Tetes'
    visage_renard(S, 62, 86, 2.0, -40)
    puce(S, 58, 78, -20, k=1.0, lv=.8, veines=1, graine=14)
    tete_flowser(S, 136, 50, 1.7, -50)
    tete_croco(S, 226, 82, 2.1, -40)
    tete_hibou(S, 34, 166, 1.1, -30)
    visage_mikratos(S, 256, 182, 1.7, -30)
    puce(S, 254, 168, -6, k=1.0, lv=1.0, veines=1, graine=15)
    # ------------------------------------------------------------ les anneaux du corps, au sol
    S.calque = 'Anneaux'
    S.boule(144, 300, 100, 44, -40, 'chair', spec=.35, relief=ecailles(144, 300, 6, .45, 1.2), dz=30)
    S.tube([(40, 334, 18), (90, 350, 20), (150, 352, 22), (210, 346, 20), (254, 326, 16), (270, 300, 12), (262, 276, 8)],
           -10, 'chair', spec=.4, relief=ecailles(150, 340, 5.6, .45, 1.2, 10), dz=18)
    S.tube([(60, 290, 16), (100, 318, 18), (160, 322, 18), (214, 310, 16), (238, 290, 12)], -20, 'chair', spec=.4,
           relief=ecailles(150, 310, 5.2, .45, 1.2, 10), dz=16)
    S.ton(courbe([(44, 346), (100, 362), (160, 364), (220, 356), (258, 338)]), -1.6, ep=1.4)
    # l'or de Midas : des plaques dorées sur les anneaux ; la cloche de Jingle
    # l'or de Midas qui gagne les anneaux : des veines d'or et quelques écailles dorées
    for pts in ([(70, 300), (96, 312), (118, 334), (150, 342)], [(160, 312), (186, 318), (206, 334), (232, 330)],
                [(200, 300), (220, 306), (240, 296)], [(60, 340), (84, 350), (110, 352)]):
        S.ligne(courbe(pts), 'or', .8, ep=.6)
    for (x, y) in ((118, 332), (150, 342), (206, 332), (96, 312), (232, 330)):
        S.plaque([(x - 3, y - 2.4), (x + 3, y - 2.6), (x + 3.4, y + 2), (x - 2.6, y + 2.4)], 30, 'or', biseau=1.4, spec=.8)
    S.tube([(258, 286, 1.0), (262, 300, 1.0)], 20, 'metal', spec=.6)
    cloche(S, 262, 308, 7, 24)
    fantome(S, 70, 280, 10, 20)                                                         # Pac-Mickelix dans la masse
    visage_lapin(S, 226, 280, 1.2, 30)                                                   # le Lapin-Roi dans la masse
    # ------------------------------------------------------------ Kael au centre (x2), la chair qui l'avale
    S.calque = 'Kael'
    S.disque_lum(144, 176, 60, 70, -2, 'violet', lambda u, v: clamp(.9 - .7 * math.hypot((u - 144) / 60, (v - 176) / 70)))
    buste = scale2x(kael_crop(20, -8, 74, 50))
    S.kael(buste, 90, 112, 40)
    S.calque = 'Chair'
    for (x, y, rx, ry, a) in ((106, 238, 30, 16, 20), (182, 238, 30, 16, -20), (144, 248, 40, 14, 0), (90, 222, 12, 18, 10),
                              (198, 222, 12, 18, -10)):
        S.boule(x, y, rx, ry, 56, 'chair', ang=a, spec=.45, relief=ecailles(x, y, 4.4, .4, 1.0))
    for (x0, y0, x1, y1, r) in ((96, 200, 90, 232, 4), (104, 210, 100, 236, 3.4), (192, 200, 198, 232, 4), (184, 210, 188, 236, 3.4)):
        S.tube([(x0, y0, r), ((x0 + x1) / 2, (y0 + y1) / 2, r * .9), (x1, y1, 1)], 58, 'blanc', spec=.6, amb=.2,
               relief=stries(90, 3, .5))
    for i, (x, y, a, lv) in enumerate(((106, 234, 20, 1.0), (132, 246, 0, .5), (158, 246, 0, .9), (182, 234, -20, .6),
                                       (88, 218, 80, .8), (200, 218, -80, 1.0), (144, 254, 0, .7))):
        puce(S, x, y, 72, ang=a, k=1.1, lv=lv, veines=2, graine=40 + i)
    # les puces des anneaux
    S.calque = 'Puces'
    for (x, y, a, lv, z) in ((60, 336, 20, 1.0, 20), (140, 346, -10, .6, 20), (240, 318, 30, .9, 20), (120, 314, 0, .5, 10),
                             (200, 318, 0, 1.0, 10), (40, 300, 40, .7, 0)):
        puce(S, x, y, z, ang=a, k=1.0, lv=lv, veines=1, graine=int(x + y))
    return S.rendu(doux=(3, .5, ('chair', 'peau')))


def image(d, fond=None):
    col = {k: hexc(v) for k, v in d['pal'].items()}
    im = Image.new('RGBA', tuple(d['toile']), fond or (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(d['rows']):
        for x, ch in enumerate(r):
            if ch in col: px[x, y] = col[ch] + (255,)
    return im


PROPS = {'A': dessin_a, 'B': dessin_b, 'C': dessin_c}

if __name__ == '__main__':
    for k in (sys.argv[1:] or list(PROPS)):
        d = PROPS[k]()
        im = image(d, (58, 64, 56, 255))
        im.resize((W * 3, H * 3), Image.NEAREST).save(os.path.join(os.environ.get('KAIJU_OUT', ICI), '_kaiju_brut_%s.png' % k))
        print(k, len(d['pal']), 'couleurs')
