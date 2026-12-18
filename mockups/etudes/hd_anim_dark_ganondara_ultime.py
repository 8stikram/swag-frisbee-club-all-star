# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE — LA FORME ULTIME « le Seigneur », REFAITE À ZÉRO (19/12/2026).
# Son choix : la proposition C (hd_anim_dark_ganondara_ultime_c.py), à refaire
# en mieux. Ce qu'il garde : tricorne à plume, visage vert, barbe noire, cape,
# sabres rouges, crochet, crocodile, quatre bras.
#
# CE QUE J'AI RETENU DES RECHERCHES (19/12) :
#  - grand sprite = ombrer par RAMPES (5 à 9 tons d'une même famille), avec un
#    glissement de teinte : ombres vers le bleu-violet, lumières vers le jaune ;
#    une seule lumière (en haut à gauche) qui décide de TOUT le modelé ;
#  - pas d'ombrage « en coussin » (sombre tout autour, clair au milieu) ni de
#    grosses taches : le ton suit la forme (cylindre, sphère, plaque biseautée) ;
#  - le tramage seulement en bande étroite entre deux tons voisins, jamais en
#    aplat ; le métal se lit par le CONTRASTE (reflet vif contre reflet sombre) ;
#  - références : le seigneur du désert (peau verte, front lourd, nez busqué,
#    rouge-noir-or, grosses épaulières) ; le Susano parfait d'Uchiha, qui
#    habille le renard comme une armure (coque à plaques, côtes, casque à cornes) ;
#    le seigneur noir (boîtier de poitrine, boîtiers de ceinture, cape noire) ;
#    Barbe Noire (barbe, dents cassées, ténèbres) ; le crocodile tic-tac
#    (l'horloge avalée) et le crochet.
#
# LA SILHOUETTE : le SUSANO, une coque d'énergie ROUGE comme une lame laser,
# ENVELOPPE tout le capitaine (un casque à cornes qui prend la tête et le
# tricorne dedans comme celui de Kurama, épaules immenses, flancs,
# jupe à plaques jusqu'au sol, et des CÔTES lumineuses par-devant) ; dedans,
# le seigneur noir en armure lourde, la cape noire doublée de pourpre
# REMPLIE derrière lui. Quatre bras en X : en haut les deux bras du Susano et
# leurs sabres, en bas le crochet-crocodile et la main de ténèbres.
# GÉANT : le perso fait 192 x 240 (repère 48 x 60, sol en y = 60), pixels de
# même taille ; la toile fait 224 x 264 pour les sabres, le casque, la coque.
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté.
# Deux visages : « normale » et « rage ».
# Ses gestes (repris de C) : à l'attente le sabre double tourne en roue, le
# tourbillon tourne, la coque respire ; le lancer : les quatre bras en
# cascade ; la charge : en croix ; le dash : la glissade du seigneur.
#
# LA CAPE (règle du jeu) : chaque pièce de fond (coque, cape) et chaque jambe
# est REPEINTE EN ENTIER sous ce qui la cache au repos (completer, plus bas) :
# une jambe ou un bras qui bouge ne découvre jamais de trou.
import sys, math
import hd_ch9_commun as K
import hd_bestiaire as B
from hd_formes import Dessin, ellipse_pts, rendre

MOI = sys.modules[__name__]
NOM_JS, SORTIE = 'DARK_GANONDARA_ULTIME_HD', 'dark_ganondara_ultime-hd-anim.donnees.js'
CLE = 'dark_ganondara_ultime:192x240:normale'
# 19/12 (sa demande) : « c'est le PERSO qui doit être x2 », les armes et le Susano
# peuvent déborder. Le perso reste dessiné à 4 pixels par unité dans un repère
# 48 x 60 (sol en y = 60), mais la TOILE est plus grande : 224 x 264, avec
# 16 pixels de marge à gauche (et à droite) et 24 en haut pour les sabres, le
# casque et la coque. Toile() fait la conversion.
S = 4.0                                     # pixels par unité (du perso)
BASE_ULTIME = (224, 264)
DECALAGE = (16, 24)                         # le coin du repère du perso dans la toile, en pixels
KT = BASE_ULTIME[0] / 48.0                  # pixels par unité de la toile (le moteur)


def cu(p):
    """Un point du repère du perso -> unités de la toile."""
    return ((S * p[0] + DECALAGE[0]) / KT, (S * p[1] + DECALAGE[1]) / KT)

# ---------------------------------------------------------------------------
# LES RAMPES (du plus sombre au plus clair), teinte qui glisse
# ---------------------------------------------------------------------------
RAMPES = {
    # l'armure noire : ombres bleu nuit, reflets acier froid
    'arm': ['#07060c', '#100e18', '#1a1726', '#262338', '#36334c', '#4c4a66', '#6c6c88', '#9aa0b8', '#c8d0e0'],
    'acier': ['#100e18', '#262338', '#4c4a66', '#6c6c88', '#9aa0b8', '#c8d0e0', '#ffffff'],
    # le rouge sombre (tassettes, doublure, gueule) : ombres pourpres, lumières orangées
    'rouge': ['#1a0414', '#360a1a', '#5a1020', '#841a26', '#b02e2e', '#dc6248'],
    'or': ['#3a2004', '#8a5a0c', '#d09a20', '#ffd860', '#fffbd0'],
    # la peau verte : ombres bleu-vert, lumières jaunes
    'peau': ['#0e1a14', '#1c3020', '#2e4a2a', '#466634', '#628440', '#84a252', '#aec26c', '#dcea9a'],
    'barbe': ['#07060c', '#0c0e18', '#161a2a', '#242a40', '#3a4260', '#5a6488'],
    # le Susano en ÉNERGIE DE SABRE ROUGE (sa demande du 19/12) : du lie-de-vin au
    # rouge vif, puis rose et blanc brûlant sur les arêtes (comme une lame laser)
    'sus': ['#16030c', '#300616', '#580c1e', '#8a1224', '#bc1c2a', '#ec3038', '#ff7c78', '#ffdcd4'],
    'sabre': ['#841a26', '#e8202e', '#ff4050', '#ffb0b8', '#ffffff'],
    'ivoire': ['#4a4436', '#8a8270', '#cfc8b0', '#f2eee0', '#ffffff'],
    'roux': ['#360a1a', '#841a26', '#c4401c', '#f07a30', '#ffc070'],
    'voyant': ['#0a1a10', '#40e070', '#4aa0ff', '#e8202e', '#ffd860'],
}
# Le crocodile : la même lumière, mais sa rampe passe du noir de l'armure au vert
# Les ténèbres (le bras de Barbe Noire) : noir, puis la lueur violette des veines
NUIT = ['#07060c', '#12061e', '#220a3a', '#3a1462', '#7430b8', '#b884f0', '#e0c4ff']
CROCO_V = ['#0e1a14', '#1c3020', '#2e4a2a', '#466634', '#628440', '#84a252', '#aec26c', '#dcea9a']

# famille (séparations : deux familles différentes se détachent d'un trait sombre)
GROUPES = {'arm': 'arm', 'acier': 'acier', 'rouge': 'rouge', 'or': 'or', 'peau': 'peau', 'barbe': 'barbe',
           'sus': 'sus', 'sabre': 'sabre', 'ivoire': 'ivoire', 'roux': 'roux', 'voyant': 'voyant'}
SANS_SEPARATION = {'sabre', 'voyant', 'or'}


def _materiaux():
    """Une matière par ton de chaque rampe : 'arm0' … 'arm8'. Ses contours
    (out, deep, shade) restent ceux de SA rampe ; « famille » = la rampe.
    On peut aussi décliner une rampe en plusieurs familles (cape, coque, jambe
    lointaine…) : même couleurs, mais un trait de séparation entre elles."""
    M = {}

    def rampe(nom, cols, groupe, separe=True):
        for i, c in enumerate(cols):
            M['%s%d' % (nom, i)] = {'hi': c, 'base': c, 'shade': cols[min(2, len(cols) - 1)], 'deep': cols[1],
                                    'out': cols[0], 'groupe': groupe, 'separe': separe}
    for nom, cols in RAMPES.items():
        rampe(nom, cols, GROUPES[nom], nom not in SANS_SEPARATION)
    # les familles en plus (mêmes couleurs)
    for nom, base in (('cape', 'arm'), ('doub', 'rouge'), ('jl', 'arm'), ('jp', 'arm'), ('bl', 'arm'), ('bp', 'arm'),
                      ('epl', 'arm'), ('epp', 'arm'), ('chap', 'arm'), ('susl', 'sus'), ('susp', 'sus'),
                      ('tass', 'rouge'), ('nez', 'peau'), ('crane', 'peau')):
        rampe(nom, RAMPES[base], nom)
    rampe('croco', RAMPES['arm'][:7] + CROCO_V, 'croco')
    rampe('nuit', NUIT, 'nuit')
    # le voile du Susano par-devant : pas de séparation (il est translucide)
    rampe('voile', RAMPES['sus'], 'voile', separe=False)
    return M


MAT = _materiaux()
N = {nom: len(c) for nom, c in RAMPES.items()}
for _n, _b in (('cape', 'arm'), ('doub', 'rouge'), ('jl', 'arm'), ('jp', 'arm'), ('bl', 'arm'), ('bp', 'arm'),
               ('epl', 'arm'), ('epp', 'arm'), ('chap', 'arm'), ('susl', 'sus'), ('susp', 'sus'),
               ('tass', 'rouge'), ('nez', 'peau'), ('crane', 'peau'), ('voile', 'sus')):
    N[_n] = N[_b]
N['croco'] = 7 + len(CROCO_V)
N['nuit'] = len(NUIT)

# ---------------------------------------------------------------------------
# LA LUMIÈRE ET LE TRAMAGE
# ---------------------------------------------------------------------------
_L = (-.55, -.66, .51)
_n = math.sqrt(sum(c * c for c in _L))
LX, LY, LZ = (c / _n for c in _L)
_l2 = math.hypot(LX, LY)
L2 = (LX / _l2, LY / _l2)                   # la lumière dans le plan de l'écran
BAYER = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))


def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x


def quant(I, n, u, v, trame=2.4):
    """Un ton de la rampe (0..n-1) pour la lumière I (0..1) : tramé seulement
    dans une bande étroite entre deux tons voisins (pas d'aplat tramé)."""
    l = clamp(I) * (n - 1)
    b = int(l)
    if b >= n - 1: return n - 1
    f = clamp((l - b - .5) * trame + .5)
    x, y = int(u * S), int(v * S)
    return b + 1 if f > (BAYER[y & 3][x & 3] + .5) / 16 else b


def peint(nom, lum, lo=0, hi=None, trame=2.4):
    """La matière d'une forme : lum(u, v) -> lumière 0..1, posée sur les tons
    lo..hi de la rampe `nom`."""
    n = N[nom]
    hi = n - 1 if hi is None else hi

    def f(u, v):
        k = lo + quant(lum(u, v), hi - lo + 1, u, v, trame)
        return '%s%d:base' % (nom, k)
    return f


def c(nom, k):
    """Un ton fixe : c('arm', 3)."""
    k = k if k >= 0 else N[nom] + k
    return '%s%d:base' % (nom, k)


# ---- les volumes --------------------------------------------------------------
def sphere(cx, cy, rx, ry, amb=.12, dif=.8, spec=0.0, dur=14):
    def f(u, v):
        nx, ny = (u - cx) / rx, (v - cy) / ry
        r2 = nx * nx + ny * ny
        if r2 > 1: nx, ny, r2 = nx / math.sqrt(r2), ny / math.sqrt(r2), 1
        nz = math.sqrt(1 - r2)
        d = nx * LX + ny * LY + nz * LZ
        I = amb + dif * max(0, d)
        if spec:
            h = nx * LX * .5 + ny * LY * .5 + nz * (LZ * .5 + .5)
            I += spec * max(0, h / 1.0) ** dur
        return I
    return f


def cylindre(a, b, r, amb=.12, dif=.8, spec=0.0, dur=10):
    """Un cylindre d'axe a -> b et de rayon r : la lumière tourne autour."""
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    m = math.hypot(dx, dy) or 1
    px_, py_ = -dy / m, dx / m

    def f(u, v):
        t = clamp(((u - ax) * px_ + (v - ay) * py_) / r, -1, 1)
        nx, ny, nz = px_ * t, py_ * t, math.sqrt(1 - t * t)
        d = nx * LX + ny * LY + nz * LZ
        I = amb + dif * max(0, d)
        if spec:
            I += spec * max(0, d) ** dur
        return I
    return f


def _aretes(pts):
    A = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
    sg = 1 if A > 0 else -1
    out = []
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
        dx, dy = x2 - x1, y2 - y1
        m = math.hypot(dx, dy) or 1e-9
        out.append((x1, y1, dx, dy, m * m, sg * dy / m, -sg * dx / m))
    return out


def bord(pts):
    """(distance au bord, normale sortante du bord le plus proche) d'un point."""
    E = _aretes(pts)

    def f(u, v):
        best = (1e9, 0, 0)
        for x1, y1, dx, dy, L2_, nx, ny in E:
            t = clamp(((u - x1) * dx + (v - y1) * dy) / L2_)
            d = math.hypot(u - x1 - t * dx, v - y1 - t * dy)
            if d < best[0]: best = (d, nx, ny)
        return best
    return f


def relief(pts, larg, base=.45, amp=.5, spec=0.0):
    """Un volume tiré de son contour : près d'un bord tourné vers la lumière on
    s'éclaire, près d'un bord à l'ombre on s'assombrit, au milieu `base`.
    Pour les objets minces (crochet, griffes) et les plaques biseautées."""
    B_ = bord(pts)

    def f(u, v):
        d, nx, ny = B_(u, v)
        w = 1 - min(1, d / larg)
        dot = nx * L2[0] + ny * L2[1]
        I = base + amp * dot * w
        if spec and dot > .55: I += spec * w * w
        return I
    return f


def spectre(pts, lum, rim=.42, clair=.92):
    """L'énergie du Susano : le volume suit la lumière (pas de halo tout
    autour), et seul le BORD brille d'un liseré net d'un ou deux pixels, plus
    vif côté lumière (le contour de la coque)."""
    B_ = bord(pts)

    def f(u, v):
        d, nx, ny = B_(u, v)
        if d < rim:
            dot = nx * L2[0] + ny * L2[1]
            return clair - .2 * (1 - dot) / 2
        return lum(u, v)
    return f


def metal(a, b, r, amb=.1, dif=.48, bande=.5, larg=.24, sombre=.22):
    """Le métal poli d'un cylindre d'axe a -> b : la lumière tourne autour, et
    une BANDE de reflet vive côté lumière, une bande de reflet sombre de
    l'autre côté (c'est le contraste qui fait le métal)."""
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    m = math.hypot(dx, dy) or 1
    px_, py_ = -dy / m, dx / m
    cote = 1 if px_ * LX + py_ * LY > 0 else -1

    def f(u, v):
        t = clamp(((u - ax) * px_ + (v - ay) * py_) / r, -1, 1)
        nx, ny, nz = px_ * t, py_ * t, math.sqrt(1 - t * t)
        d = nx * LX + ny * LY + nz * LZ
        return (amb + dif * max(0, d) + bande * math.exp(-((t - .42 * cote) / larg) ** 2)
                - sombre * math.exp(-((t + .5 * cote) / .2) ** 2))
    return f


def reflet(angle, pos, larg, fort, x0, y0):
    """Une bande de reflet droite (le métal plat) : angle en degrés, à `pos`
    unités du point (x0, y0)."""
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    return lambda u, v: fort * math.exp(-((((u - x0) * -sa + (v - y0) * ca) - pos) / larg) ** 2)


def lame_pts(x0, x1, y, h, sag=.6, pente=0.0, n=8):
    """Une lame d'armure courbe (une bande qui s'arrondit vers le bas)."""
    haut = [(x0 + (x1 - x0) * i / n, y + pente * i / n + sag * math.sin(math.pi * i / n)) for i in range(n + 1)]
    bas = [(x, yy + h) for x, yy in reversed(haut)]
    return haut + bas


def epauliere(D, cx, cy, rx, ry, a, nom, k):
    """Une grosse épaulière en LAMES (pas une boule) : trois bandes courbes qui
    se chevauchent sous une calotte, chacune avec son reflet de métal, son
    liseré d'or et ses rivets ; un pic sur la calotte."""
    sg = -1 if cx < 25 else 1                    # côté extérieur
    x0, x1 = cx - rx, cx + rx
    for j in (2, 1, 0):
        y = cy - .6 + 1.7 * j
        P = lame_pts(x0 - .3 * j + (sg < 0) * -.4 * j, x1 + .3 * j + (sg > 0) * .4 * j, y, 2.3, .9, -sg * .5)
        plaque(D, P, nom, (.42 - .06 * j) * k, (-.03, -.05), .45, .55, .3, bande=.35 * k)
        bas = [(p[0], p[1] - .2) for p in P[len(P) // 2:]]
        D.trait(bas, .3, c('or', 2 if k == 1 else 1))
        for t in (.25, .75):
            p = P[int(t * (len(P) // 2 - 1))]
            rivet(D, p[0], p[1] + .8, 'or')
    cap = [(x0 + .6, cy - .2), (x0 + 1.6, cy - 2.6), (cx - .4, cy - ry), (cx + 1.6, cy - ry + .2), (x1 - 1.0, cy - 2.2),
           (x1 - .2, cy - .2), (cx, cy + .6)]
    plaque(D, cap, nom, .5 * k, (-.04, -.06), .5, .6, .35, bande=.45 * k)
    D.trait(cap[-3:] + cap[:1], .3, c('or', 2 if k == 1 else 1))
    D.trait(cap[1:4], .2, c(nom, 8 if k == 1 else 6))
    Pp = [(cx - sg * .6, cy - ry + .3), (cx + sg * .4, cy - ry - 2.8), (cx + sg * 1.6, cy - ry + .4)]
    D.poly(Pp, peint('acier', relief(Pp, .6, .4, .5, .3)))


class Toile:
    """Le dessin du perso (repère 48 x 60 à 4 pixels par unité) posé dans la
    toile plus grande : les formes, leur épaisseur ET leur lumière suivent ;
    chaque pixel tombe juste (décalages entiers)."""
    def __init__(self, D):
        self.D = D

    def calque(self, nom, dossier=''): self.D.calque(nom, dossier)

    def _m(self, m):
        if callable(m): return lambda U, V: m((U * KT - DECALAGE[0]) / S, (V * KT - DECALAGE[1]) / S)
        return m

    def poly(self, pts, m): self.D.poly([cu(p) for p in pts], self._m(m))

    def trait(self, pts, e, m): self.D.trait([cu(p) for p in pts], e * S / KT, self._m(m))

    def rect(self, x0, y0, x1, y1, m):
        (a, b), (c_, d) = cu((x0, y0)), cu((x1, y1))
        self.D.rect(a, b, c_, d, self._m(m))


class Decale:
    """Dessine dans D décalé de (dx, dy) : les formes ET leur lumière suivent."""
    def __init__(self, D, dx, dy):
        self.D, self.dx, self.dy = D, dx, dy

    def _m(self, m):
        if callable(m): return lambda u, v: m(u - self.dx, v - self.dy)
        return m

    def _p(self, pts): return [(x + self.dx, y + self.dy) for x, y in pts]

    def poly(self, pts, m): self.D.poly(self._p(pts), self._m(m))

    def trait(self, pts, e, m): self.D.trait(self._p(pts), e, self._m(m))

    def rect(self, x0, y0, x1, y1, m): self.D.rect(x0 + self.dx, y0 + self.dy, x1 + self.dx, y1 + self.dy, self._m(m))


def plus(*fs, k=1.0, d=0.0):
    return lambda u, v: d + k * sum(f(u, v) for f in fs)


def lin(gx, gy, base, x0=0, y0=0):
    return lambda u, v: base + gx * (u - x0) + gy * (v - y0)


def rivet(D, x, y, nom='acier'):
    """Un rivet de 2 x 2 pixels : un éclat en haut à gauche, l'ombre en bas à droite."""
    D.rect(x - .25, y - .25, x + .2, y + .2, c(nom, -2))
    D.rect(x - .25, y - .25, x - .05, y - .05, c(nom, -1))
    D.rect(x + .05, y + .05, x + .45, y + .45, c(nom, 1))


def fuseau_pts(pts, bout_rond=True):
    return K.fuseau_pts(pts, 4, bout_rond)


def ruban(D, pts, mat):
    """Un ruban qui s'affine (x, y, largeur) peint par `mat`."""
    D.poly(fuseau_pts(pts, False), mat)


# ---------------------------------------------------------------------------
# LES REPÈRES (unités 48 x 60)
# ---------------------------------------------------------------------------
POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}
BRAS = {'B': [(34.4, 22.8), (38.8, 31.4), (44.6, 35.2)],
        'A': [(16.4, 23.4), (13.0, 30.4), (13.6, 35.6)]}
JAMBE = {'B': [(29.0, 41.0), (29.8, 49.4), (30.2, 56.2)],
         'A': [(21.4, 41.2), (20.6, 49.6), (20.0, 56.4)]}
TETE = (25.8, 13.6)
SUS = {'B': [(38.0, 19.4), (44.0, 14.4), (42.8, 7.8)],
       'A': [(12.6, 19.6), (4.8, 16.4), (5.8, 9.4)]}
SABRE_B = {'garde': [(42.6, 10.2), (43.4, 5.8)], 'lame': [(43.5, 5.2), (45.4, -5.4)]}
DOUBLE_ANG, DOUBLE_L = -112, 13.0
VORTEX = (45.0, 28.6, 3.4)
POIGNET = BRAS['A'][2]
KC = .96                                     # l'échelle du crocodile et du crochet


# ---------------------------------------------------------------------------
# LE SUSANO : la coque de dos (casque, flancs, jupe) et les côtes de devant
# ---------------------------------------------------------------------------
COQUE = [(12.6, 18.0), (39.2, 18.0), (44.6, 22.6), (46.0, 30.0), (43.8, 37.4), (41.8, 42.4), (44.4, 48.0),
         (46.4, 53.4), (47.0, 57.8), (42.0, 56.8), (36.4, 58.0), (31.0, 57.0), (25.6, 58.2), (20.2, 57.0),
         (15.0, 58.0), (9.8, 56.8), (4.8, 57.8), (.6, 58.0), (2.0, 53.4), (5.4, 48.0), (8.6, 42.4), (6.6, 37.4),
         (4.6, 30.0), (5.6, 22.6)]


LUM_COQUE = lin(-.007, -.006, .3, 25.0, 30.0)


def dans(poly, m):
    """La matière m, seulement à l'intérieur du polygone (rien au-dehors)."""
    def test(u, v):
        ded = False
        for i in range(len(poly)):
            (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % len(poly)]
            if (y1 > v) != (y2 > v) and u < x1 + (v - y1) * (x2 - x1) / (y2 - y1): ded = not ded
        return ded
    return lambda u, v: (m(u, v) if callable(m) else m) if test(u, v) else None


def joint(D, pts, k=5, dedans=None):
    """Un joint de plaques du Susano : une arête qui brille, son ombre dessous."""
    f = (lambda m: dans(dedans, m)) if dedans else (lambda m: m)
    D.trait(pts, .45, f(c('sus', k)))
    D.trait([(x, y + .45) for x, y in pts], .3, f(c('sus', 1)))


def susano_dos(D):
    """Le Susano de dos : la coque (torse, flancs, jupe à plaques). Le casque,
    lui, est porté par la tête (casque() et casque_avant())."""
    # la coque : le torse, la taille, la jupe à plaques
    D.poly(COQUE, peint('sus', spectre(COQUE, plus(LUM_COQUE, relief(COQUE, 2.4, 0, .12)))))
    for j, (y0, y1) in enumerate(((43.0, 48.0), (48.0, 53.2), (53.2, 57.6))):
        xs = [-.8, 5.0, 10.0, 14.6, 36.8, 41.4, 46.0, 48.4]
        for x0, x1 in zip(xs[:-1], xs[1:]):
            if 15 < x0 < 36: continue
            Pq = [(x0 + .3, y0 + .3), (x1 - .3, y0 + .3), (x1 - .1, y1 - .2), (x0 + .1, y1 - .2)]
            D.poly(Pq, dans(COQUE, peint('sus', plus(lin(-.03, -.08, .5, x0, y0), relief(Pq, .5, 0, .25)), hi=6)))
            joint(D, [(x0 + .2, y1 - .1), (x1, y1 - .1)], dedans=COQUE)
    # les écailles des flancs, et les côtes de derrière (côté lointain)
    for y in (24.6, 29.0, 33.4):
        joint(D, [(5.8, y), (9.0, y + 1.2), (12.6, y + 1.4)])
        joint(D, [(45.2, y), (42.0, y + 1.2), (38.8, y + 1.4)], 4)


def voile(D, P, dens=2, k=5):
    """Une plaque du Susano PAR-DEVANT, translucide : arête rose-blanc nette en
    haut (côté lumière), ombre nette en bas, et dedans une trame (un pixel sur
    deux, ou sur quatre pour les grandes plaques) qui laisse voir le capitaine."""
    B_ = bord(P)

    def f(u, v):
        d, nx, ny = B_(u, v)
        x, y = int(u * S), int(v * S)
        if d < .32 and ny < -.3: return c('voile', 7 if nx < .3 else 6)
        if d < .3 and ny > .3: return c('voile', 2)
        if d < .28: return c('voile', 5)
        if dens == 2: return c('voile', k) if (x + y) % 2 == 0 else None
        return c('voile', k) if (x % 2 == 0 and y % 2 == 0) else None
    D.poly(P, f)


def cotes(D):
    """Le Susano PAR-DEVANT le capitaine (comme l'armure sur Kurama) : la cage
    thoracique en arcs qui se referment sur le sternum, des plaques d'épaule
    sur l'épaulière lointaine, le bas de la coque devant les cuisses. Tout est
    translucide : on voit l'armure dessous ; le visage et le croco restent
    libres (le croco passe devant, la tête est au-dessus)."""
    cote = lambda pts: voile(D, fuseau_pts(pts, False))
    # la cage : deux côtes de chaque côté, sous les épaulières, qui partent des
    # flancs de la coque et s'arrêtent avant le boîtier de poitrine
    for i, y in enumerate((31.8, 35.4)):
        w = 1.5 - .2 * i
        cote([(5.2 + .4 * i, y - 2.0, .4), (8.8, y - .5, w), (14.0, y + .7, w), (18.6, y + 1.0, w * .8),
              (21.8, y + .6, .25)])
        # côté lointain : elles ressortent de derrière le bras de ténèbres
        # (la main et le trou noir restent libres)
        cote([(39.0, y + .1, w * .9), (37.0, y + .7, w), (33.0, y + 1.0, w * .8), (29.8, y + .6, .25)])
    # la plaque d'épaule (sode) par-dessus l'épaulière lointaine
    voile(D, lame_pts(31.2, 43.4, 23.0, 2.2, 1.1, 2.0), dens=2)
    # le bas de la coque, devant le haut des bottes : un pan de chaque côté
    voile(D, lame_pts(8.8, 19.0, 52.6, 2.6, .6, 1.0), dens=4)
    voile(D, lame_pts(32.6, 42.8, 53.6, 2.6, .6, -1.0), dens=4)


# ---------------------------------------------------------------------------
# LA CAPE NOIRE, doublée de pourpre, REMPLIE derrière lui
# ---------------------------------------------------------------------------
def cape(D):
    ourlet = [(39.8, 59.6), (36.0, 58.8), (32.0, 59.7), (28.0, 58.9), (24.0, 59.7), (20.0, 58.9), (16.0, 59.7),
              (12.6, 58.8)]
    pts = [(15.0, 18.8), (36.8, 18.6), (38.2, 28.0), (39.0, 40.0), (40.2, 52.0), (41.0, 59.4)] + ourlet + \
          [(11.0, 59.4), (11.8, 52.0), (12.6, 40.0), (13.6, 28.0)]

    def plis(u, v):
        h = clamp((v - 18.6) / 41)
        ph = (u - 25.8) / (.3 + .7 * h)
        return .14 * math.sin(ph * 2 * math.pi / 4.6 + .6) * (.4 + .6 * h)
    D.poly(pts, peint('cape', plus(lin(-.011, -.004, .36, 25.8, 30), plis), hi=6))
    # la doublure pourpre, vue entre les jambes et au revers droit
    dbl = [(17.2, 39.6), (34.2, 39.4), (36.8, 59.4), (32.0, 59.7), (28.0, 58.9), (24.0, 59.7), (20.0, 58.9),
           (16.0, 59.7), (14.8, 59.4)]
    D.poly(dbl, peint('doub', plus(lin(-.004, .026, .08, 25, 40), plis, k=1.0), hi=5))
    D.poly([(38.2, 28.0), (39.0, 40.0), (40.2, 52.0), (41.0, 59.4), (39.8, 59.6), (39.0, 52.0), (37.8, 40.0),
            (37.4, 28.6)], peint('doub', lin(0, .012, .32, 0, 28), hi=5))
    # un liseré d'or au bord du revers
    D.trait([(37.6, 29.0), (38.4, 40.0), (39.6, 52.0), (40.4, 59.2)], .3, c('or', 2))


# ---------------------------------------------------------------------------
# LES SABRES
# ---------------------------------------------------------------------------
def sabre(D, garde, lame, ep=2.4):
    """La lame rouge : un halo, le corps, un cœur blanc ; la poignée d'acier
    cannelée, son émetteur et sa garde."""
    D.trait(lame, ep, c('sabre', 1))
    D.trait(lame, ep * .62, c('sabre', 2))
    D.trait(lame, ep * .36, c('sabre', 3))
    D.trait(lame, ep * .16, c('sabre', 4))
    (x0, y0), (x1, y1) = garde
    m = math.hypot(x1 - x0, y1 - y0) or 1
    nx, ny = -(y1 - y0) / m, (x1 - x0) / m
    w = ep * .42
    P = [(x0 + nx * w, y0 + ny * w), (x1 + nx * w, y1 + ny * w), (x1 - nx * w, y1 - ny * w), (x0 - nx * w, y0 - ny * w)]
    D.poly(P, peint('acier', relief(P, w * 1.4, .45, .5, .3)))
    for t in (.25, .45, .65):
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        D.trait([(x - nx * w, y - ny * w), (x + nx * w, y + ny * w)], .3, c('acier', 1))
    # l'émetteur, plus large, au bout côté lame
    D.trait([(x1 - nx * w * 1.35, y1 - ny * w * 1.35), (x1 + nx * w * 1.35, y1 + ny * w * 1.35)], .55, c('acier', 3))
    D.trait([(x1 - nx * w * 1.2, y1 - ny * w * 1.2), (x1, y1)], .28, c('acier', 5))


# ---------------------------------------------------------------------------
# LES BRAS DU SUSANO (en haut) : spectraux, à plaques, épaulière en écailles
# ---------------------------------------------------------------------------
def bras_spectral(D, pts, nom, loin=False):
    """Un bras du Susano : armuré d'énergie, à plaques anguleuses (pas des
    boules), un liseré vif au bord, l'épaulière en lames (comme un sode)."""
    (ex, ey), (cx_, cy_), (mx, my) = pts
    k = .8 if loin else 1.0
    for a, b, w0, w1 in (((ex, ey), (cx_, cy_), 4.4, 3.6), ((cx_, cy_), (mx, my), 3.4, 3.8)):
        P = fuseau_pts([(a[0], a[1], w0), (b[0], b[1], w1)])
        D.poly(P, peint(nom, spectre(P, metal(a, b, w0 / 2, .16 * k, .4 * k, .3 * k, .26, .1), clair=.92 * k)))
    # la cubitière : un losange à arête
    dx, dy = mx - cx_, my - cy_
    m = math.hypot(dx, dy)
    ux, uy = dx / m, dy / m
    P = [(cx_ - ux * 2.0, cy_ - uy * 2.0), (cx_ - uy * 2.2, cy_ + ux * 2.2), (cx_ + ux * 1.4, cy_ + uy * 1.4),
         (cx_ + uy * 2.2, cy_ - ux * 2.2)]
    D.poly(P, peint(nom, spectre(P, relief(P, 1.2, .4 * k, .3), .35, .92 * k)))
    # le brassard : deux bandes de plaques sur l'avant-bras
    for t in (.4, .66):
        x, y = cx_ + dx * t, cy_ + dy * t
        nx, ny = -uy * 2.0, ux * 2.0
        D.trait([(x - nx, y - ny), (x + nx, y + ny)], .45, c(nom, 6 if not loin else 5))
        D.trait([(x - nx + ux * .45, y - ny + uy * .45), (x + nx + ux * .45, y + ny + uy * .45)], .3, c(nom, 1))
    # le poing : un bloc de phalanges, des griffes
    P = [(mx - ux * 1.6 - uy * 2.2, my - uy * 1.6 + ux * 2.2), (mx + ux * 1.4 - uy * 2.4, my + uy * 1.4 + ux * 2.4),
         (mx + ux * 2.4 - uy * .8, my + uy * 2.4 + ux * .8), (mx + ux * 2.2 + uy * 1.6, my + uy * 2.2 - ux * 1.6),
         (mx - ux * 1.6 + uy * 2.0, my - uy * 1.6 - ux * 2.0)]
    D.poly(P, peint(nom, spectre(P, relief(P, 1.4, .42 * k, .32), .35, .92 * k)))
    for i in range(3):
        o = -1.4 + 1.4 * i
        x, y = mx + ux * 2.2 - uy * o, my + uy * 2.2 + ux * o
        D.poly([(x - uy * .5, y + ux * .5), (x + ux * 1.8, y + uy * 1.8), (x + uy * .5, y - ux * .5)],
               c(nom, 7 if not loin else 6))
    # l'épaulière en trois lames courbes (la plus basse devant)
    sg = 1 if ex > 25 else -1
    for j in range(3):
        x0 = ex - sg * (1.6 - .3 * j)
        x1 = ex + sg * (4.8 + .7 * j)
        y = ey - 3.4 + 1.7 * j
        P = lame_pts(min(x0, x1), max(x0, x1), y + (0 if sg < 0 else 0), 2.0, .7, sg * .8)
        D.poly(P, peint(nom, spectre(P, plus(lin(-.04, -.12, .36 * k, ex, y + 1), reflet(0, -.4, .35, .22 * k, ex, y + 1)),
                                     .36, .92 * k)))


# ---------------------------------------------------------------------------
# LE CAPITAINE : jambes, armure, tête
# ---------------------------------------------------------------------------
def jambe(D, pts, nom, loin=False):
    (hx, hy), (gx, gy), (cx_, cy_) = pts
    k = .8 if loin else 1.0
    cuisse = fuseau_pts([(hx, hy, 6.6), (gx, gy - .6, 5.4)])
    D.poly(cuisse, peint(nom, plus(metal((hx, hy), (gx, gy), 3.3, .1, .5, .45), k=k)))
    tibia = fuseau_pts([(gx, gy, 5.2), (cx_, cy_ - .4, 4.4)])
    D.poly(tibia, peint(nom, plus(metal((gx, gy), (cx_, cy_), 2.6, .1, .5, .5), relief(tibia, .5, 0, .12), k=k)))
    # la jambière : une arête au milieu du tibia, éclat côté lumière
    D.trait([(gx - .5, gy + 2.2), (cx_ - .6, cy_ - 2.4)], .3, c(nom, 7 if not loin else 5))
    D.trait([(gx + .1, gy + 2.2), (cx_, cy_ - 2.4)], .25, c(nom, 1))
    # les lames de la cuisse
    for t in (.35, .65):
        y = hy + (gy - hy) * t
        x = hx + (gx - hx) * t
        D.trait([(x - 3.0, y + .2), (x + 2.8, y - .2)], .3, c(nom, 1))
        D.trait([(x - 2.8, y + .55), (x + 2.6, y + .15)], .25, c(nom, 6 if not loin else 4))
    # la genouillère : une coque ronde, un pic vers l'avant, un rivet d'or
    G = K.ovale(gx + .4, gy, 3.2, 2.6)
    D.poly(G, peint(nom, plus(sphere(gx + .4, gy, 3.2, 2.6, .12, .58, .7, 8), k=k)))
    D.trait([(gx - 2.4, gy + 1.7), (gx + 3.0, gy + 1.5)], .3, c('or', 2 if not loin else 1))
    P = [(gx + 2.6, gy - 1.2), (gx + 5.0, gy - .2), (gx + 2.8, gy + 1.0)]
    D.poly(P, peint('acier', plus(relief(P, .6, .45, .5, .3), k=k)))
    rivet(D, gx - .6, gy - .4, 'or')
    # la botte : la tige, le cou-de-pied à lames, le bout d'acier, le revers d'or
    x = cx_
    bt = [(x - 2.8, 52.8), (x + 2.6, 52.6), (x + 3.0, 56.2), (x + 6.2, 57.2), (x + 7.0, 58.6), (x + 6.8, 60.0),
          (x - 3.2, 60.0), (x - 3.4, 56.0)]
    D.poly(bt, peint(nom, plus(metal((x - .2, 52.6), (x - .2, 59), 3.0, .1, .45, .4), k=k)))
    pied = [(x + 2.4, 56.4), (x + 6.2, 57.3), (x + 7.0, 58.7), (x + 6.8, 59.4), (x + 2.2, 59.4)]
    D.poly(pied, peint(nom, plus(lin(-.03, -.12, .5, x + 4, 57.8), relief(pied, .5, 0, .3, .3), k=k)))
    for i in range(2):
        D.trait([(x + 2.6 + 1.3 * i, 56.6 + .3 * i), (x + 2.4 + 1.3 * i, 59.2)], .25, c(nom, 1))
    D.rect(x - 3.2, 59.4, x + 6.8, 60.0, c(nom, 0))
    D.trait([(x - 3.0, 53.0), (x + 2.6, 52.8)], .5, c('or', 2 if not loin else 1))
    D.trait([(x - 2.6, 52.7), (x + 2.2, 52.5)], .2, c('or', 3 if not loin else 2))


def plaque(D, pts, nom, base=.42, pente=(-.02, -.02), amp=.5, larg=.8, spec=.25, lo=0, hi=None, cx=None, cy=None,
           bande=.3):
    """Une plaque d'armure biseautée : un dégradé doux du coin éclairé au coin
    d'ombre, des biseaux (arête claire en haut à gauche, sombre en bas à
    droite) et une bande de reflet en biais (le métal poli)."""
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    cx = sum(xs) / len(xs) if cx is None else cx
    cy = sum(ys) / len(ys) if cy is None else cy
    w = max(xs) - min(xs)
    D.poly(pts, peint(nom, plus(lin(pente[0], pente[1], base, cx, cy), relief(pts, larg, 0, amp, spec),
                                reflet(-30, -w * .18, max(.5, w * .09), bande, cx, cy)), lo=lo, hi=hi))


def armure(D):
    # ---- les tassettes rouge sombre, trois lames chacune, bordées d'or
    for (x0, x1, dx) in ((17.0, 24.8, -.5), (26.6, 34.0, .4)):
        for j in range(3):
            y0 = 41.0 + 2.5 * j
            P = [(x0 + dx * j, y0), (x1 + dx * j * .6, y0 - .1), (x1 + dx * (j + 1) * .6, y0 + 2.9),
                 (x0 + dx * (j + 1), y0 + 3.0)]
            plaque(D, P, 'tass', .5 - .07 * j, (-.035, -.03), .45, .55, .2)
            D.trait([(x0 + dx * (j + 1) + .2, y0 + 2.75), (x1 + dx * (j + 1) * .6 - .2, y0 + 2.65)], .3, c('or', 2))
            rivet(D, x0 + dx * j + 1.0, y0 + .9, 'or')
            rivet(D, x1 + dx * j * .6 - 1.0, y0 + .8, 'or')
    # ---- le torse
    T = [(16.8, 20.2), (35.0, 20.0), (35.8, 26.0), (34.6, 31.4), (34.0, 38.6), (17.4, 38.8), (17.2, 31.4), (16.2, 26.0)]
    plaque(D, T, 'arm', .3, (-.012, -.012), .35, 1.0, .2)
    # les pectoraux : deux plaques bombées, liserés d'or, rivets
    for P, b in (([(18.0, 21.4), (25.4, 21.8), (25.6, 27.4), (23.2, 29.0), (18.6, 28.4), (17.6, 24.4)], .55),
                 ([(26.6, 21.8), (34.0, 21.4), (34.6, 24.6), (33.6, 28.2), (29.2, 29.0), (26.8, 27.4)], .4)):
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
        D.poly(P, peint('arm', plus(sphere(cx, cy, 5.2, 4.6, .16, b + .1, .6, 8), relief(P, .6, 0, .35),
                                    reflet(-35, -1.2, .7, .35, cx, cy))))
        D.trait(P[2:5], .3, c('or', 2))
        for p in (P[0], P[1], P[3]):
            rivet(D, p[0] + (cx - p[0]) * .16, p[1] + (cy - p[1]) * .16)
    D.trait([(26.0, 21.6), (26.1, 28.6)], .35, c('arm', 1))                    # le sillon du sternum
    # le boîtier de poitrine (le seigneur noir) : cadre d'acier, voyants, fentes
    bx = [(21.8, 29.4), (29.8, 29.2), (29.6, 34.0), (22.0, 34.2)]
    plaque(D, bx, 'acier', .4, (-.03, -.04), .45, .5, .35)
    D.rect(22.6, 30.0, 29.0, 31.6, c('arm', 0))
    for i, k in enumerate((3, 1, 2, 3, 4)):
        D.rect(23.0 + 1.2 * i, 30.4, 23.5 + 1.2 * i, 31.0, c('voyant', k))
    D.rect(22.6, 32.2, 29.0, 33.6, c('arm', 1))
    for i in range(6):
        D.rect(23.0 + 1.0 * i, 32.5, 23.3 + 1.0 * i, 33.3, c('acier', 4 if i % 2 else 5))
    # les lames du ventre
    for j, y in enumerate((34.6, 36.1)):
        P = [(18.0, y), (33.8, y - .1), (33.6, y + 1.6), (18.2, y + 1.7)]
        plaque(D, P, 'arm', .4 - .05 * j, (-.012, 0), .4, .55, .3)
    # ---- la ceinture, la boucle d'or et sa pierre, les boîtiers de ceinture
    P = [(17.0, 38.2), (34.4, 38.0), (34.6, 41.2), (17.2, 41.4)]
    plaque(D, P, 'arm', .26, (-.01, 0), .35, .5, .2)
    P = [(23.6, 37.8), (28.6, 37.7), (28.8, 41.8), (23.8, 41.9)]
    plaque(D, P, 'or', .55, (-.05, -.05), .5, .6, .3)
    D.poly(K.ovale(26.2, 39.8, 1.2, 1.1), peint('rouge', sphere(25.9, 39.5, 1.2, 1.1, .2, .7, .6, 6)))
    D.rect(25.7, 39.2, 25.9, 39.4, c('ivoire', 4))
    for x0 in (18.6, 30.4):
        P = [(x0, 38.6), (x0 + 3.2, 38.6), (x0 + 3.2, 40.8), (x0, 40.8)]
        plaque(D, P, 'acier', .35, (-.04, -.05), .45, .4, .3)
        for i in range(3):
            D.rect(x0 + .5 + .9 * i, 39.4, x0 + .8 + .9 * i, 40.0, c('acier', 1))
    # ---- le hausse-col autour de la barbe
    P = [(18.4, 19.4), (33.6, 19.2), (34.2, 21.6), (26.0, 22.6), (17.8, 21.8)]
    plaque(D, P, 'arm', .45, (-.02, -.03), .45, .5, .3)
    D.trait([(18.2, 21.6), (26.0, 22.4), (34.0, 21.4)], .3, c('or', 2))
    # ---- l'épaulière lointaine (la proche est peinte avec son bras, par-dessus)
    epauliere(D, 34.6, 21.4, 4.6, 3.4, 10, 'epl', .8)


# ---------------------------------------------------------------------------
# LE CASQUE DU SUSANO (comme celui que Madara pose sur Kurama) : il ENVELOPPE
# la tête. Une bombe à côtes au-dessus du tricorne, ses grandes cornes ; de
# chaque côté, les garde-joues en lames qui descendent le long du visage et se
# referment sous la mâchoire ; dedans, le creux sombre du casque (la tête est À
# L'INTÉRIEUR) ; les attaches passent DEVANT les pointes du tricorne.
# Porté par la pièce tête : il suit chaque mouvement de la tête.
# ---------------------------------------------------------------------------
SYM = 51.6                                  # x -> SYM - x : le côté droit


def _sym(pts):
    return [(SYM - x, y) for x, y in pts]


DEDANS = [(13.2, 7.0), (14.4, 2.0), (18.6, -1.6), (25.8, -2.8), (33.0, -1.6), (37.2, 2.0), (38.6, 7.0), (38.8, 15.0),
          (37.0, 21.6), (33.4, 24.6), (18.2, 24.6), (14.6, 21.6), (12.8, 15.0)]
GARDE = [(13.6, 5.0), (10.4, 7.4), (9.6, 13.0), (10.6, 18.4), (13.4, 22.6), (17.6, 25.2), (20.6, 25.0), (19.8, 23.4),
         (16.8, 21.4), (15.0, 17.6), (14.4, 12.4), (15.4, 7.6)]


def casque(D):
    # le creux du casque, derrière la tête : sombre en haut, un peu de rouge
    # en bas (la lueur de l'énergie qui remonte), tramé en bande étroite
    D.poly(DEDANS, peint('sus', lin(0, .012, .1, 25.8, 0), hi=3))
    # les ailerons retournés aux tempes (fukigaeshi), derrière les garde-joues
    fk = [(14.2, 3.0), (10.0, .2), (7.2, 1.4), (7.6, 5.0), (10.0, 8.2), (13.8, 7.0)]
    for P_, k in ((fk, 1), (_sym(fk), .84)):
        D.poly(P_, peint('sus', spectre(P_, plus(relief(P_, 1.0, .4 * k, .3), lin(-.02, -.03, 0, 11, 4)), .38, .92 * k)))
        joint(D, [P_[1], ((P_[1][0] + P_[4][0]) / 2 + .3, (P_[1][1] + P_[4][1]) / 2), P_[4]], 5)
    # la bombe : une bande épaisse en arc au-dessus du chapeau, à côtes
    ext = [(25.8 + 15.0 * math.cos(math.radians(a)), 7.6 + 11.6 * math.sin(math.radians(a))) for a in range(180, 361, 9)]
    inte = [(25.8 + 11.8 * math.cos(math.radians(a)), 7.6 + 9.0 * math.sin(math.radians(a))) for a in range(360, 179, -9)]
    bombe = ext + inte
    D.poly(bombe, peint('sus', spectre(bombe, plus(sphere(25.8, 6.0, 15.0, 11.6, .12, .55, .45, 8), relief(bombe, 1.0, 0, .2)))))
    for a in range(198, 343, 18):
        r = math.radians(a)
        joint(D, [(25.8 + 11.9 * math.cos(r), 7.6 + 9.1 * math.sin(r)), (25.8 + 14.8 * math.cos(r), 7.6 + 11.4 * math.sin(r))],
              5 if a < 270 else 4)
    # le bord intérieur de la bombe : une arête vive (on lit l'épaisseur)
    D.trait([(25.8 + 11.8 * math.cos(math.radians(a)), 7.6 + 9.0 * math.sin(math.radians(a))) for a in range(186, 355, 6)],
            .3, c('sus', 2))
    # les garde-joues : quatre lames qui descendent et se referment sous la mâchoire
    for P_, k in ((GARDE, 1), (_sym(GARDE), .84)):
        D.poly(P_, peint('sus', spectre(P_, plus(lin(-.025, .004, .5 * k, 12, 14), relief(P_, 1.0, 0, .22)), .4, .92 * k)))
        for y in (10.2, 14.4, 18.4):
            pts = [(10.0, y - .6), (12.4, y), (15.0, y + .3)] if k == 1 else _sym([(10.0, y - .6), (12.4, y), (15.0, y + .3)])
            joint(D, pts, 5 if k == 1 else 4, dedans=P_)
        D.trait([(14.2, 21.0), (16.8, 23.2), (19.6, 24.4)] if k == 1 else _sym([(14.2, 21.0), (16.8, 23.2), (19.6, 24.4)]),
                .4, c('sus', 6 if k == 1 else 5))
    # les grandes cornes en croissant, qui partent du front du casque
    for pts, k in (([(24.6, -2.6, 2.6), (21.0, -4.2, 2.0), (17.6, -5.2, 1.3), (14.4, -5.9, .12)], 1),
                   ([(27.0, -2.6, 2.6), (30.6, -4.2, 2.0), (34.0, -5.2, 1.3), (37.2, -5.9, .12)], .86)):
        P_ = fuseau_pts(pts, False)
        D.poly(P_, peint('sus', spectre(P_, relief(P_, .9, .55 * k, .35, .3), .38, .95 * k), lo=2))
    # le cimier au front (la base des cornes), une gemme sombre
    Cm = [(23.6, -1.2), (25.8, -4.2), (28.0, -1.2), (25.8, .6)]
    D.poly(Cm, peint('sus', spectre(Cm, relief(Cm, .6, .5, .4, .3), .35), lo=2))
    D.poly(K.ovale(25.8, -1.5, .7, .9), c('sus', 1))


def casque_avant(D):
    """Les attaches du casque, DEVANT les pointes du tricorne : le chapeau est
    pris dans le casque."""
    # la mentonnière : les garde-joues se referment DEVANT le bas de la barbe
    # (translucide, sous la bouche : le visage reste libre)
    voile(D, fuseau_pts([(19.6, 20.0, .3), (21.6, 21.8, 1.5), (25.8, 23.0, 1.7), (30.0, 21.8, 1.5),
                         (32.0, 20.0, .3)], False))
    at = [(11.2, 4.6), (16.4, 5.0), (16.8, 9.2), (14.6, 10.2), (11.4, 9.2)]
    for P_, k in ((at, 1), (_sym(at), .84)):
        D.poly(P_, peint('sus', spectre(P_, plus(relief(P_, .7, .45 * k, .35), lin(-.02, -.04, 0, 14, 7)), .4, .95 * k)))
        cx = sum(x for x, _ in P_) / len(P_)
        D.poly(ellipse_pts(cx, 7.4, .6, .6, 10), c('sus', 6))
        D.poly(ellipse_pts(cx + .2, 7.6, .3, .3, 6), c('sus', 1))


def tete(D, rage):
    """La tête de la bête : crâne large, FRONT LOURD qui avance, yeux de bête
    enfoncés dans l'ombre, nez large et busqué aux narines ouvertes, défenses,
    sourcils roux en flammes ; la barbe noire et les dents qui manquent ; le
    tricorne à plume. Lumière en haut à gauche. Le casque du Susano l'enveloppe."""
    casque(D)
    # l'oreille pointue et son anneau d'or
    P = [(21.6, 14.6), (20.6, 12.4), (18.4, 9.6), (19.6, 13.4), (20.8, 16.0)]
    D.poly(P, peint('crane', relief(P, .6, .4, .45), hi=6))
    D.trait([(20.4, 12.6), (21.0, 14.6)], .3, c('peau', 1))
    D.poly(ellipse_pts(20.8, 16.4, .7, .7, 12), c('or', 2))
    D.poly(ellipse_pts(20.8, 16.4, .35, .35, 8), c('peau', 0))
    # le crâne et la mâchoire
    F = [(21.2, 9.0), (25.4, 8.2), (29.8, 8.6), (31.0, 10.6), (31.2, 14.0), (31.0, 18.0), (28.4, 20.4), (24.4, 20.6),
         (21.8, 18.6), (21.0, 14.2)]
    D.poly(F, peint('peau', plus(sphere(25.0, 12.6, 6.4, 7.4, .08, .78, .2, 10), relief(F, .6, 0, .2))))
    # la pommette (plan éclairé) et le creux de la joue
    D.poly(K.ovale(24.2, 15.2, 1.8, 1.1, -20), peint('peau', sphere(23.8, 14.8, 1.8, 1.1, .45, .5)))
    # les orbites enfoncées, à l'ombre du front
    D.poly([(22.6, 11.0), (27.2, 11.6), (31.0, 11.0), (30.8, 13.6), (28.4, 14.0), (26.6, 13.4), (23.0, 13.2)],
           peint('peau', lin(-.02, .08, .14, 26, 11), hi=3))
    # les yeux de bête : jaune brûlant, pupille fendue rouge, un éclat
    if rage:
        for (x, y, w) in ((24.2, 12.0, 2.2), (28.6, 12.0, 1.7)):
            D.poly(K.ovale(x + w / 2, y + .5, w / 2 + .2, .7), c('sabre', 2))
            D.poly(K.ovale(x + w / 2, y + .5, w / 2 - .3, .35), c('sabre', 4))
            D.trait([(x + w / 2 - .6, y - .3), (x + w / 2 + .8, y - 1.4)], .35, c('sabre', 1))
    else:
        for (x, y, w) in ((24.2, 12.0, 2.2), (28.6, 12.0, 1.7)):
            D.poly([(x, y + .8), (x + w * .4, y), (x + w, y + .1), (x + w * .9, y + .9), (x + w * .3, y + 1.1)], c('or', 3))
            D.rect(x + w * .55, y + .1, x + w * .55 + .25, y + 1.0, c('sabre', 1))
            D.rect(x + w * .25, y + .2, x + w * .25 + .2, y + .4, c('or', 4))
            D.trait([(x, y + 1.1), (x + w, y + 1.0)], .25, c('peau', 0))
    # LE FRONT LOURD : une arcade épaisse en V qui déborde vers l'avant
    A = [(21.6, 9.4), (25.8, 9.6), (27.4, 11.2), (28.6, 10.0), (32.0, 9.6), (32.2, 10.6), (28.8, 11.8), (27.2, 12.2),
         (25.4, 11.4), (21.8, 11.0)]
    D.poly(A, peint('crane', plus(lin(-.03, -.12, .7, 26, 10.4), relief(A, .45, 0, .25))))
    D.trait([(26.6, 9.8), (27.4, 12.0)], .3, c('peau', 2))                      # le pli du froncement
    # les sourcils roux, en flammes qui montent vers l'arrière
    for x0, x1 in ((21.4, 26.4), (28.2, 32.2)):
        D.trait([(x0, 9.6), (x1, 10.2 if x0 < 25 else 9.6)], .5, c('roux', 2))
        for i in range(4):
            x = x0 + (x1 - x0) * (i + .3) / 4
            D.poly([(x - .4, 9.9), (x - 1.1, 8.7), (x + .4, 9.6)], c('roux', 3 if i % 2 else 2))
        D.trait([(x0 + .3, 9.5), (x1 - .5, 9.8 if x0 < 25 else 9.4)], .2, c('roux', 4))
    # LE NEZ : large, busqué, l'arête éclairée, deux narines ouvertes
    Nz = [(27.2, 11.6), (29.0, 11.8), (31.8, 13.4), (33.6, 15.0), (33.2, 16.3), (31.0, 16.7), (28.6, 16.7),
          (26.8, 15.9), (27.0, 13.8)]
    D.poly(Nz, peint('nez', plus(lin(-.03, -.11, .62, 30.0, 14.4), relief(Nz, .5, 0, .3))))
    D.trait([(28.4, 12.2), (31.4, 13.8), (32.8, 15.0)], .35, c('nez', 6))          # l'arête éclairée
    D.rect(32.4, 14.8, 32.9, 15.2, c('nez', 7))
    D.trait([(27.4, 16.5), (32.9, 16.3)], .35, c('nez', 1))                       # le dessous, à l'ombre
    for (x, y, rx, ry) in ((31.5, 15.7, .85, .42), (29.0, 15.9, .7, .36)):         # les narines ouvertes
        D.poly(K.ovale(x, y, rx, ry, -10), c('nez', 0))
        D.trait([(x - rx, y - ry - .1), (x + rx * .6, y - ry - .2)], .2, c('nez', 4))
    # la barbe noire : des tempes jusque sur la poitrine, des mèches
    Bb = [(21.4, 15.0), (22.4, 17.8), (24.0, 18.4), (26.2, 17.6), (29.0, 17.8), (31.4, 17.0), (32.0, 18.6),
          (31.4, 21.0), (29.6, 22.6), (28.2, 24.6), (26.6, 25.0), (25.2, 23.6), (23.0, 23.4), (21.2, 21.4), (20.6, 18.0)]
    D.poly(Bb, peint('barbe', plus(sphere(25.6, 20.0, 6.0, 6.0, .1, .7, .3, 6), relief(Bb, .5, 0, .25),
                                   reflet(-60, -1.4, .6, .25, 25.6, 20.0))))
    for (a, b) in (((22.4, 18.6), (22.4, 22.2)), ((24.2, 19.6), (24.4, 23.2)), ((26.6, 20.2), (26.8, 24.4)),
                   ((29.0, 19.6), (28.8, 22.6))):
        D.trait([a, b], .3, c('barbe', 4 if a[0] < 25 else 3))
        D.trait([(a[0] + .4, a[1] + .6), (b[0] + .4, b[1])], .25, c('barbe', 1))
    # la moustache tombante
    Mo = [(26.6, 16.6), (29.0, 16.8), (31.6, 16.4), (33.0, 17.6), (32.4, 19.0), (30.6, 17.8), (28.2, 18.0),
          (26.0, 18.4), (24.6, 17.8)]
    D.poly(Mo, peint('barbe', plus(lin(-.04, -.15, .5, 28, 17), relief(Mo, .4, 0, .25))))
    # la bouche aux dents qui manquent (ou la gueule ouverte de rage)
    if rage:
        G = [(26.4, 18.2), (31.2, 18.0), (30.8, 21.0), (28.6, 22.0), (26.8, 20.8)]
        D.poly(G, peint('rouge', lin(0, .12, .45, 28, 18.6), hi=3))
        for x in (26.9, 28.1, 30.1):
            D.poly([(x, 18.3), (x + .9, 18.2), (x + .45, 19.2)], c('ivoire', 3))
        for x in (27.4, 29.4):
            D.poly([(x, 21.2), (x + .9, 21.0), (x + .45, 20.1)], c('ivoire', 2))
    else:
        D.poly([(26.6, 18.4), (31.0, 18.2), (30.6, 19.8), (27.0, 19.8)], c('rouge', 0))
        for x, k in ((27.0, 3), (28.6, 3), (29.2, 2), (30.2, 3)):
            D.rect(x, 18.5, x + .45, 19.3, c('ivoire', k))
    # les défenses de la bête, qui sortent de la barbe
    for pts, k in (([(30.8, 19.6, 1.1), (32.0, 18.6, .9), (32.8, 16.8, .6), (32.9, 15.2, .1)], 1.0),
                   ([(25.6, 19.8, .9), (24.6, 18.8, .7), (24.1, 17.0, .4), (24.2, 15.8, .08)], .8)):
        P = fuseau_pts(pts, False)
        D.poly(P, peint('ivoire', plus(relief(P, .4, .55, .45), k=k)))
    tricorne(Decale(D, 0, -1.0))
    casque_avant(D)
    plume(Decale(D, 0, -1.0))


def plume(D):
    """La grande plume VIOLETTE du capitaine (comme sa forme de base), qui part
    en arrière par-dessus l'attache du casque : violet sur le rouge du Susano."""
    P = fuseau_pts([(21.0, 5.6, .5), (18.2, 3.0, 2.2), (14.6, 1.8, 2.8), (11.0, 2.4, 2.6), (8.0, 4.6, 1.6),
                    (6.6, 7.0, .2)], False)
    D.poly(P, peint('nuit', plus(relief(P, 1.0, .55, .35), lin(.015, -.02, 0, 14, 3)), lo=2))
    D.trait([(20.4, 5.4), (17.4, 2.8), (13.8, 2.0), (10.4, 3.0), (7.8, 5.4)], .3, c('nuit', 6))
    for i in range(6):
        x = 18.4 - 2.0 * i
        D.trait([(x, 3.0 + .3 * i * (i > 2)), (x - 1.2, 4.4 + .4 * i * (i > 2))], .22, c('nuit', 2))


def tricorne(D):
    """Le tricorne noir galonné d'or, son triangle (la plume est à part)."""
    # la calotte
    Cl = [(19.4, 8.2), (19.8, 4.4), (22.6, 2.6), (27.8, 2.4), (31.2, 3.6), (32.6, 7.6)]
    D.poly(Cl, peint('chap', plus(sphere(24.0, 4.6, 7.0, 4.4, .05, .6, .4, 14), relief(Cl, .5, 0, .25)), hi=7))
    # le bord relevé (trois cornes)
    Bd = [(14.2, 5.2), (16.6, 7.0), (21.0, 8.0), (26.0, 8.2), (30.2, 7.6), (33.8, 5.4), (35.6, 4.4), (35.8, 6.2),
          (34.0, 8.8), (29.6, 9.8), (24.0, 10.0), (19.4, 9.6), (15.6, 8.4)]
    D.poly(Bd, peint('chap', plus(lin(-.012, -.05, .35, 25, 8), relief(Bd, .5, 0, .35)), hi=7))
    D.trait([(14.4, 5.4), (16.6, 7.2), (21.0, 8.2), (26.0, 8.4), (30.2, 7.8), (33.8, 5.6), (35.6, 4.6)], .4, c('or', 2))
    D.trait([(14.6, 5.3), (16.6, 7.0), (21.0, 8.0)], .2, c('or', 3))
    # le triangle d'or à l'œil violet
    x, y = 26.0, 5.0
    T = [(x, y - 2.0), (x + 2.4, y + 2.0), (x - 2.4, y + 2.0)]
    D.poly(T, peint('or', relief(T, .6, .5, .5, .3)))
    D.poly(K.ovale(x, y + .8, 1.0, .6), c('nuit', 4))
    D.rect(x - .2, y + .6, x + .1, y + 1.0, c('nuit', 6))


# ---------------------------------------------------------------------------
# LE BRAS LOINTAIN (la main de ténèbres) ET LE TOURBILLON
# ---------------------------------------------------------------------------
def bras_lointain(D):
    """Le bras de TÉNÈBRES (le pirate des ténèbres) : l'épaule et le haut du
    bras en armure, qui se BRISE au coude (bord d'or déchiqueté) ; dessous, le
    bras est fait de NUIT PURE, noir d'encre détouré d'un fil de lumière,
    fendu de deux veines qui brûlent ; deux fumées noires s'en échappent ; la
    main griffue, paume au ciel, tient le trou noir. Noir franc sur la coque
    violette : il se lit de loin."""
    (ex, ey), (cx_, cy_), (mx, my) = BRAS['B']
    noir = lambda u, v: .02

    def detoure(P_, larg=.3):
        """Noir, un liseré net : clair côté lumière, violet côté ombre."""
        B_ = bord(P_)

        def f(u, v):
            d, nx, ny = B_(u, v)
            if d < larg:
                return c('nuit', 6 if nx * L2[0] + ny * L2[1] > .1 else 4)
            return c('nuit', 0)
        return f
    # deux fumées de nuit qui s'échappent de l'avant-bras (noires, sans liseré)
    for (x, y), dx in (((cx_ + .6, cy_ - 1.2), 1.0), ((cx_ - .6, cy_ - 3.6), -1.2)):
        pts = [(x, y, 1.4), (x + dx * 1.4, y - .6, 1.2), (x + dx * 2.6, y - 1.8, .9), (x + dx * 2.8, y - 3.2, .5),
               (x + dx * 2.0, y - 3.8, .1)]
        D.poly(fuseau_pts(pts, False), c('nuit', 0))
    # l'avant-bras de nuit, la main
    av = fuseau_pts([(cx_, cy_, 5.4), (mx, my + .6, 4.6)])
    D.poly(av, detoure(av))
    main = [(mx - 2.2, my + 1.6), (mx - 2.6, my - .8), (mx - 1.0, my - 2.2), (mx + 2.0, my - 2.4), (mx + 3.2, my - .9),
            (mx + 2.8, my + 1.4), (mx + .6, my + 2.4)]
    D.poly(main, detoure(main))
    # les doigts griffus, ouverts vers le ciel, aux pointes de lumière
    for a, l in ((-160, 2.8), (-125, 3.4), (-90, 3.6), (-55, 3.4), (-20, 2.6)):
        r = math.radians(a)
        bx, by = mx + .3 + 2.0 * math.cos(r), my - .2 + 1.8 * math.sin(r)
        tx, ty = bx + l * math.cos(r + .2), by + l * math.sin(r + .2)
        P_ = fuseau_pts([(bx, by, 1.1), ((bx + tx) / 2, (by + ty) / 2, .8), (tx, ty, .1)], False)
        D.poly(P_, detoure(P_, .25))
        D.trait([((bx + 3 * tx) / 4, (by + 3 * ty) / 4), (tx, ty)], .3, c('nuit', 6))
    # les deux veines qui brûlent dans la nuit
    for pts in ([(cx_ + .2, cy_ + 1.0), (cx_ + 1.0, cy_ - .4), (cx_ + 1.6, cy_ - 1.0), (cx_ + 1.4, cy_ - 2.2),
                 (mx - .2, my + 1.0)],
                [(cx_ - 1.2, cy_ - .6), (cx_ - .6, cy_ - 1.8), (mx - 1.4, my + 1.2), (mx - .6, my - .4)]):
        D.trait(pts, .5, c('nuit', 4))
        D.trait(pts, .25, c('nuit', 6))
    # le haut du bras en armure, qui se brise au coude (bord déchiqueté, or)
    hb = fuseau_pts([(ex, ey, 5.8), (cx_ - .4, cy_ - .4, 5.2)])
    D.poly(hb, peint('bl', plus(metal((ex, ey), (cx_, cy_), 2.9, .1, .5, .45), k=.9)))
    a = math.atan2(cy_ - ey, cx_ - ex)
    nx, ny = -math.sin(a), math.cos(a)
    bx, by = cx_ - .5 * math.cos(a), cy_ - .5 * math.sin(a)
    dents = [(bx + nx * 2.7 * t + math.cos(a) * (.9 if i % 2 else -.3), by + ny * 2.7 * t + math.sin(a) * (.9 if i % 2 else -.3))
             for i, t in enumerate((-1, -.6, -.2, .2, .6, 1))]
    D.trait(dents, .45, c('or', 2))
    D.trait([(ex + (cx_ - ex) * .45 - nx * 2.7, ey + (cy_ - ey) * .45 - ny * 2.7),
             (ex + (cx_ - ex) * .45 + nx * 2.7, ey + (cy_ - ey) * .45 + ny * 2.7)], .3, c('or', 1))


def tourbillon(D, x, y, r):
    """Le TROU NOIR au-dessus de la main : un disque noir franc, une spirale
    fine, et un anneau de lumière penché qui passe devant ; autour, sa lueur
    violette tramée (il éclaire la coque : on le voit de loin)."""
    def halo(u, v):
        d = math.hypot(u - x, v - y) - r
        px_, py_ = int(u * S), int(v * S)
        if d < .5: return c('nuit', 5)
        if d < 1.1: return c('nuit', 5) if (px_ + py_) % 2 == 0 else None
        return c('nuit', 4) if (px_ % 2 == 0 and py_ % 2 == 0) else None
    D.poly(ellipse_pts(x, y, r + 1.8, r + 1.8, 36), halo)
    D.poly(ellipse_pts(x, y, r, r, 32), c('nuit', 0))
    for b in range(3):
        a0 = 2 * math.pi * b / 3
        pts = [(x + r * .92 * (1 - t) * math.cos(a0 + 3.4 * t), y + r * .92 * (1 - t) * math.sin(a0 + 3.4 * t)) for t in
               (i / 10 for i in range(9))]
        D.trait(pts, .4, c('nuit', 3))
    D.trait(ellipse_pts(x, y, r - .2, r - .2, 32) + [ellipse_pts(x, y, r - .2, r - .2, 32)[0]], .4, c('nuit', 4))
    pts = [(x + (r + 1.8) * math.cos(t) * math.cos(.4) - (r * .3) * math.sin(t) * math.sin(.4),
            y + (r + 1.8) * math.cos(t) * math.sin(.4) + (r * .3) * math.sin(t) * math.cos(.4))
           for t in (math.pi * i / 16 for i in range(17))]
    D.trait(pts, .75, c('nuit', 5))
    D.trait(pts, .35, c('nuit', 6))


# ---------------------------------------------------------------------------
# LE BRAS PROCHE : le CROCODILE qui FAIT CORPS avec le gantelet, et le CROCHET
# ---------------------------------------------------------------------------
def croco_lum(lum, s0, s1, axe):
    """La peau qui passe du NOIR du gantelet au VERT du crocodile le long du
    bras (de s0 à s1 sur l'axe) : même lumière, la rampe glisse de l'une à
    l'autre, tramée seulement au passage."""
    (ax, ay), (bx, by) = axe
    dx, dy = bx - ax, by - ay
    L2_ = dx * dx + dy * dy

    def f(u, v):
        s = ((u - ax) * dx + (v - ay) * dy) / L2_
        m = clamp((s - s0) / (s1 - s0))
        I = clamp(lum(u, v))
        x, y = int(u * S), int(v * S)
        vert = m > (BAYER[(y + 1) & 3][(x + 2) & 3] + .5) / 16
        if vert:
            k = 7 + quant(I * (.55 + .45 * m), 8, u, v)
        else:
            k = quant(I, 7, u, v)
        return 'croco%d:base' % k
    return f


def bras_proche(D):
    (ex, ey), (cx_, cy_), (mx, my) = BRAS['A']
    # le haut du bras (sous l'épaulière)
    P = fuseau_pts([(ex, ey, 6.2), (cx_, cy_, 5.4)])
    D.poly(P, peint('bp', metal((ex, ey), (cx_, cy_), 3.1, .1, .5, .45)))
    # l'avant-bras : le gantelet noir qui DEVIENT la peau du crocodile (la
    # bête a avalé la main et s'est soudée au bras)
    wx, wy = POIGNET
    axe = ((cx_, cy_), (wx + .4, wy + 14.0))
    P = fuseau_pts([(cx_, cy_, 5.2), (wx, wy - .6, 5.8), (wx + .3, wy + 1.0, 7.0)])
    D.poly(P, croco_lum(metal((cx_, cy_), (wx, wy), 2.8, .1, .55, .35), .0, .36, axe))
    # les écailles dorsales du croco qui REMONTENT sur le gantelet
    for i in range(5):
        t = .1 + .22 * i
        x, y = cx_ + (wx - cx_) * t - 2.7 + .2 * i, cy_ + (wy - cy_) * t
        P = [(x + .3, y - .7), (x - 1.2, y - .1), (x + .3, y + .7)]
        D.poly(P, croco_lum(relief(P, .4, .5, .45), .0, .36, axe))
    # des plaques en travers, noires en haut, écailleuses en bas
    for i in range(3):
        t = .25 + .26 * i
        x, y = cx_ + (wx - cx_) * t, cy_ + (wy - cy_) * t
        D.trait([(x - 2.4, y - .2), (x + 2.6, y + .3)], .28, 'croco%d:base' % (1 if i == 0 else 8))
        D.trait([(x - 2.2, y - .55), (x + 2.4, y - .05)], .2, 'croco%d:base' % (6 if i == 0 else 12))
    # le coude cuirassé à pic
    D.poly(K.ovale(cx_, cy_, 2.8, 2.4), peint('bp', sphere(cx_, cy_, 2.8, 2.4, .12, .58, .7, 8)))
    Pp = [(cx_ - 1.6, cy_ + .2), (cx_ - 4.4, cy_ + 1.2), (cx_ - 1.6, cy_ + 1.6)]
    D.poly(Pp, peint('acier', relief(Pp, .5, .4, .5, .3)))
    rivet(D, cx_ + .2, cy_ - .2, 'or')
    crocodile(D, wx, wy, KC, axe)
    # l'épaulière proche, par-dessus le haut du bras
    epauliere(D, 16.8, 21.8, 5.4, 3.8, -10, 'epp', 1.0)
    # le Susano par-dessus : sa plaque d'épaule translucide
    voile(D, lame_pts(8.8, 21.6, 24.4, 2.2, 1.1, -2.0), dens=2)


def crocodile(D, x0, y0, k, axe):
    """La tête du crocodile au bout du bras (museau vers le bas, gueule grande
    ouverte), soudée au gantelet ; le crochet sort de SA GORGE : la tige passe
    entre les dents, s'arrondit sous la gueule et remonte en un PIC acéré."""
    T = lambda pts: [(x0 + p[0] * k, y0 + p[1] * k) for p in pts]
    Tp = lambda p: (x0 + p[0] * k, y0 + p[1] * k)
    CL = lambda lum: croco_lum(lum, .0, .36, axe)
    # la mâchoire du bas (côté gauche), ouverte, le ventre clair en dessous
    Mb = T([(-.4, 4.6), (-4.2, 3.8), (-5.4, 7.4), (-6.0, 10.4), (-7.0, 13.0), (-6.4, 14.4), (-5.0, 14.0), (-3.6, 10.8),
            (-2.0, 8.0)])
    D.poly(Mb, CL(plus(cylindre(Tp((-4.6, 4.4)), Tp((-6.4, 13.6)), 1.6 * k, .22, .7), relief(Mb, .5, 0, .2))))
    D.trait(T([(-4.6, 5.0), (-5.8, 9.6), (-6.8, 13.2)]), .35, 'croco14:base')        # le ventre jaune
    # l'intérieur de la gueule : rouge sombre, noir au fond de la gorge
    G = T([(-.4, 4.8), (1.2, 4.8), (1.6, 9.0), (2.2, 14.0), (-.2, 13.6), (-5.0, 13.8), (-3.6, 10.8), (-2.0, 8.0)])
    D.poly(G, peint('rouge', lambda u, v: .05 + .55 * clamp((v - y0 - 4.8 * k) / (9 * k)), hi=4))
    D.poly(T([(-2.4, 12.6), (.8, 12.6), (1.4, 13.8), (-3.2, 13.8)]), peint('rouge', lin(-.05, 0, .75, *Tp((-1, 13))), lo=2))
    # le crochet, de la gorge à la pointe : un ruban d'acier qui s'affine
    # jusqu'à UN pixel (le pic)
    chemin = [(-.6, 5.2, 1.9), (-.6, 10.0, 1.9), (-.4, 15.0, 1.85), (.6, 18.0, 1.75), (2.8, 19.6, 1.6),
              (5.0, 18.8, 1.4), (6.4, 16.4, 1.1), (6.8, 13.6, .72), (6.6, 11.2, .38), (6.1, 8.8, .04)]
    P = fuseau_pts([(x0 + a * k, y0 + b * k, w * k) for a, b, w in chemin], False)
    D.poly(P, peint('acier', relief(P, .75 * k, .42, .55, .35)))
    # le fil tranchant (dans le creux) et l'éclat de la pointe
    D.trait(T([(.3, 15.4), (1.2, 17.6), (2.8, 18.6), (4.6, 17.9), (5.7, 16.0), (6.0, 13.4)]), .22, c('acier', 1))
    D.trait(T([(6.4, 12.8), (6.3, 10.4)]), .2, c('acier', 6))
    D.trait(T([(-1.2, 8.0), (-1.2, 15.0), (-.2, 17.8)]), .22, c('acier', 6))
    # la bague du crochet, mordue au fond de la gorge
    D.poly(T([(-1.9, 5.4), (.7, 5.4), (.7, 6.8), (-1.9, 6.8)]), peint('or', lin(-.12, 0, .6, *Tp((-.6, 6))), lo=1))
    # les dents du bas, qui se dressent devant la tige
    for j in range(5):
        b = Tp((-1.9 - .9 * j, 7.4 + 1.3 * j))
        D.poly([(b[0], b[1]), (b[0] + 1.3 * k, b[1] - .5 * k), (b[0] + .3 * k, b[1] + .9 * k)], c('ivoire', 3 if j % 2 else 2))
    # le crâne, large, et la bosse de l'œil
    Cr = T([(-4.2, .2), (-2.6, -1.2), (.4, -1.6), (3.0, -1.0), (4.6, .8), (5.0, 3.2), (4.4, 5.0), (1.0, 5.0),
            (-.6, 5.0), (-4.2, 4.0), (-4.9, 2.0)])
    D.poly(Cr, CL(plus(sphere(*Tp((-.6, .6)), 6.4 * k, 5.2 * k, .12, .78, .3, 10), relief(Cr, .5, 0, .2))))
    # le museau (côté droit) : long, au profil ondulé, le bout renflé
    Mu = T([(1.0, 4.4), (4.4, 4.2), (5.0, 6.0), (4.6, 8.0), (5.0, 10.0), (4.5, 12.2), (4.7, 13.6), (3.6, 15.0),
            (2.2, 14.8), (1.6, 12.2), (1.3, 8.6)])
    D.poly(Mu, CL(plus(cylindre(Tp((3.0, 4.2)), Tp((3.2, 14.6)), 1.9 * k, .12, .8), relief(Mu, .5, 0, .2))))
    D.poly(K.ovale(*Tp((3.5, 14.0)), 1.3 * k, 1.0 * k), CL(sphere(*Tp((3.1, 13.6)), 1.3, 1.0, .2, .75)))
    D.rect(*Tp((3.6, 13.6)), *Tp((4.0, 14.0)), 'croco0:base')                         # la narine
    # les écailles du museau : des plaques en rang, arête claire, ombre dessous
    for j in range(4):
        a, b = Tp((2.4, 5.8 + 2.1 * j)), Tp((4.4, 5.6 + 2.1 * j))
        D.trait([a, b], .25, 'croco8:base')
        D.trait([(a[0] + .1, a[1] - .3), (b[0] - .2, b[1] - .3)], .2, 'croco13:base')
    # les dents du haut : un rang qui dépasse du bord du museau (le sourire)
    for j in range(6):
        a = Tp((1.3 + .12 * j, 5.4 + 1.6 * j))
        D.poly([(a[0], a[1]), (a[0] - 1.2 * k, a[1] + .55 * k), (a[0], a[1] + 1.1 * k)], c('ivoire', 3 if j % 2 else 4))
    for j in range(3):
        a = Tp((4.6, 6.6 + 2.6 * j))
        D.poly([(a[0], a[1]), (a[0] + .8 * k, a[1] + .5 * k), (a[0], a[1] + .9 * k)], c('ivoire', 3))
    # l'œil : bosse, iris rouge à pupille fendue, paupière lourde
    D.poly(K.ovale(*Tp((4.2, 1.0)), 1.8 * k, 1.5 * k), CL(sphere(*Tp((3.8, .6)), 1.8, 1.5, .15, .85, .2)))
    D.poly(K.ovale(*Tp((4.5, 1.3)), .85 * k, .65 * k), c('sabre', 2))
    D.rect(*Tp((4.4, .75)), *Tp((4.65, 1.85)), c('arm', 0))
    D.rect(*Tp((4.0, .9)), *Tp((4.2, 1.1)), c('sabre', 4))
    D.trait(T([(2.6, .2), (4.4, -.3), (5.6, .6)]), .35, 'croco8:base')
    # l'horloge avalée, sur la tempe : boîtier d'or, cadran, aiguilles (tic-tac)
    cx, cy = Tp((-1.6, 1.8))
    D.poly(ellipse_pts(cx, cy, 2.1 * k, 2.1 * k, 24), peint('or', sphere(cx - .4, cy - .5, 2.1, 2.1, .15, .75, .4)))
    D.poly(ellipse_pts(cx, cy, 1.45 * k, 1.45 * k, 20), peint('ivoire', lin(-.08, -.08, .6, cx, cy), lo=1, hi=4))
    D.rect(cx - .1, cy - 1.0, cx + .15, cy, c('arm', 1))
    D.rect(cx, cy - .1, cx + .8, cy + .15, c('arm', 1))
    D.rect(cx - .1, cy - 2.6, cx + .3, cy - 2.0, c('or', 2))                          # le remontoir


# ---------------------------------------------------------------------------
# LE DESSIN COMPLET
# ---------------------------------------------------------------------------
def formes(nom='normale'):
    rage = POSES[nom]['visage'] == 'rage'
    D0 = Dessin(MAT)
    D = Toile(D0)
    D.calque('Susano dos', 'Susano dos')
    susano_dos(D)
    D.calque('Cape', 'Cape')
    cape(D)
    D.calque('Susano loin', 'Susano loin')
    sabre(D, SABRE_B['garde'], SABRE_B['lame'], 2.7)
    bras_spectral(D, SUS['B'], 'susl', loin=True)
    D.calque('Susano pres', 'Susano pres')
    bras_spectral(D, SUS['A'], 'susp')
    D.calque('Sabre double', 'Sabre double')
    hx, hy = SUS['A'][2]
    a = math.radians(DOUBLE_ANG)
    dx, dy = math.cos(a), math.sin(a)
    for sg in (1, -1):
        sabre(D, [(hx - sg * dx * 1.6, hy - sg * dy * 1.6), (hx + sg * dx * 1.2, hy + sg * dy * 1.2)],
              [(hx + sg * dx * 1.6, hy + sg * dy * 1.6), (hx + sg * dx * DOUBLE_L, hy + sg * dy * DOUBLE_L)], 2.5)
    P = K.ovale(hx, hy, 2.1, 1.9)
    D.poly(P, peint('susp', spectre(P, sphere(hx, hy, 2.1, 1.9, .15, .6), .35)))
    D.calque('Bras lointain', 'Bras lointain')
    bras_lointain(D)
    D.calque('Vortex', 'Vortex')
    tourbillon(D, *VORTEX)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe(D, JAMBE['B'], 'jl', loin=True)
    D.calque('Jambe proche', 'Jambe proche')
    jambe(D, JAMBE['A'], 'jp')
    D.calque('Corps', 'Corps')
    armure(D)
    D.calque('Tête', 'Tête')
    tete(D, rage)
    D.calque('Susano avant', 'Susano avant')
    cotes(D)
    D.calque('Bras proche', 'Bras proche')
    bras_proche(D)
    return D0


PARTIES = ['Susano dos', 'Cape', 'Susano loin', 'Susano pres', 'Sabre double', 'Bras lointain', 'Vortex',
           'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Susano avant', 'Bras proche']
_cb = lambda d: {k: [cu(p) for p in v] for k, v in d.items()}
K.monter(MOI, base=BASE_ULTIME, parties=PARTIES,
         visages=('rage',), bras=_cb(BRAS), jambes=_cb(JAMBE), genou=cu((0, 49.6))[1], racine=cu((25.6, 41.0)),
         tete=cu((26.0, 21.0)),
         fond=[('susano', 'torse', cu((25.8, 22.0)), 'Susano dos'), ('cape', 'torse', cu((25.8, 19.0)), 'Cape'),
               ('susano_l', 'torse', cu(SUS['B'][0]), 'Susano loin'),
               ('susano_p', 'torse', cu(SUS['A'][0]), 'Susano pres'),
               ('sabre_double', 'susano_p', cu(SUS['A'][2]), 'Sabre double')],
         milieu=[('cotes', 'torse', cu((25.8, 30.0)), 'Susano avant')],
         avant=[('vortex', 'bras_l_avant', cu(VORTEX[:2]), 'Vortex')],
         peindre=(('Corps', 'torse'),), redresser=0)
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#ec3038', 'force': .75, 'opacite': .4}

# ---------------------------------------------------------------------------
# LE DESSOUS PLEIN (sa règle : jamais de trou dans la cape) — chaque pièce de
# fond est rendue SEULE, en entier, et ses pixels cachés au repos par une pièce
# de devant lui sont rendus. Le dessin au repos ne change pas d'un pixel.
# ---------------------------------------------------------------------------
G_ = 49.6 * S + DECALAGE[1]                    # le genou, en pixels de la toile
REMPLIR = [('Susano dos', 'susano', None), ('Cape', 'cape', None), ('Corps', 'torse', None),
           ('Jambe lointaine', 'cuisse_l', lambda x, y: y <= G_), ('Jambe lointaine', 'tibia_l', lambda x, y: y > G_),
           ('Jambe proche', 'cuisse_p', lambda x, y: y <= G_), ('Jambe proche', 'tibia_p', lambda x, y: y > G_),
           ('Bras lointain', 'bras_l_haut', None), ('Susano loin', 'susano_l', None), ('Susano pres', 'susano_p', None)]


def rendu_seul(calque):
    D = formes('normale')
    D.formes = [f for f in D.formes if f[4][0] == calque]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] == calque]
    return rendre(D, [calque], L=BASE_ULTIME[0], H=BASE_ULTIME[1])


def completer(pieces, devant):
    d = MOI.dessin()
    lettre = {h.lower(): l for l, h in d['pal'].items()}
    rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]

    def proche(h):
        if h.lower() in lettre: return lettre[h.lower()]
        a = rgb(h)
        return min(d['pal'], key=lambda l: sum((u - v) ** 2 for u, v in zip(a, rgb(d['pal'][l]))))
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    caches = {}
    for calque, piece, regle in REMPLIR:
        if piece not in rang: continue
        if calque not in caches: caches[calque] = rendu_seul(calque)
        r = caches[calque]
        i = rang[piece]
        px = pieces[i]['px']
        for y, row in enumerate(r['rows']):
            for x, ch in enumerate(row):
                if ch == '.' or (x, y) in px: continue
                if regle and not regle(x, y): continue
                q = devant.get((x, y))
                if q is None or q <= i: continue
                # le bras proche (devant tout) ne recouvre pas les jambes : déjà le cas
                px[(x, y)] = proche(r['pal'][ch])


def cache_permis(nom, dev):
    if nom in ('susano', 'cape', 'susano_l', 'susano_p', 'sabre_double', 'vortex', 'cotes'): return False
    if nom in ('torse', 'tete') and dev.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La cape et la coque suivent, le sabre double tourne toujours un peu, le
    tourbillon tourne dans la main."""
    if nom.startswith('course'):
        return {'cape': 4 + 2 * math.sin(4 * math.pi * t), 'sabre_double': -90 * t, 'vortex': -180 * t,
                'susano_l': -6, 'susano_p': 6}
    if nom in ('dash', 'dash_arriere', 'plongeon'): return {'cape': 8, 'susano_l': -10, 'susano_p': 12}
    if nom == 'etourdi': return {'cape': 3 * math.sin(2 * math.pi * t), 'susano_l': 8 * math.sin(2 * math.pi * t)}
    return {}


def roue(i):
    """L'image i (sur 8) de l'attente : le SABRE DOUBLE TOURNE comme une roue
    (22,5° par image), le tourbillon tourne, les bras du Susano respirent ;
    lui reste de marbre."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'sabre_double': 22.5 * i, 'vortex': -45 * i, 'cape': -1.0 * s, 'susano_l': 3 * s,
              'susano_p': -3 * math.sin(2 * math.pi * (t + .25)), 'tete': -1 + .8 * s},
             bras('p', RP[0], RP[1]), bras('l', RL[0] - 2 * s, RL[1] - 3 * s), sy=1 + .006 * s)


ATTENTE = [(i / 8, roue(i)) for i in range(8)]
LANCER = [
    (0, P({'susano_l': -30, 'susano_p': 30, 'sabre_double': -40, 'torse': -4, 'tete': -4, 'cape': -3},
          bras('p', 200, 230, -4), bras('l', RL[0] - 30, RL[1] - 40, -4), rot=-2, x=-1)),
    (.3, P({'susano_l': 60, 'susano_p': -50, 'sabre_double': 80, 'torse': 8, 'tete': 4, 'cape': 4, 'cuisse_p': -14,
            'tibia_p': 6, 'cuisse_l': 10}, bras('p', 20, -10, 8), bras('l', RL[0] + 10, RL[1] + 10, 8), rot=3, x=2)),
    (.65, P({'susano_l': 50, 'susano_p': -40, 'sabre_double': 120, 'torse': 6, 'tete': 3, 'cape': 3,
             'cuisse_p': -10, 'tibia_p': 4, 'cuisse_l': 8}, bras('p', 36, 14, 6), bras('l', RL[0] + 6, RL[1] + 6, 6),
            rot=2, x=2)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'susano_l': -34, 'susano_p': 34, 'sabre_double': 50, 'torse': -3, 'tete': -6, 'cape': -4, 'vortex': -90,
           'cuisse_p': -10, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6},
          bras('p', 160, 140, -3), bras('l', -8, -12, -3), rot=-2, y=1, sx=1.02, sy=.98)),
]
DASH = [
    (0, P({'torse': -2, 'cape': 3, 'cuisse_p': -4, 'tibia_p': 8, 'cuisse_l': 4, 'tibia_l': 6},
          bras('p', 120, 100, -2), bras('l', RL[0], RL[1], -2), y=1, sx=1.03, sy=.97)),
    (.25, P({'torse': -6, 'tete': 4, 'cape': 14, 'susano_l': 40, 'susano_p': 30, 'sabre_double': 60,
             'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 6, 'tibia_l': 4},
            bras('p', 150, 160, -6), bras('l', -6, -10, -6), rot=-4, x=6, y=-2)),
    (.6, P({'torse': -5, 'tete': 3, 'cape': 12, 'susano_l': 36, 'susano_p': 28, 'sabre_double': 70,
            'cuisse_p': -7, 'tibia_p': 6, 'cuisse_l': 6, 'tibia_l': 4},
           bras('p', 146, 156, -5), bras('l', -4, -8, -5), rot=-3, x=7, y=-2)),
    (1, P({'torse': 1}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('p', 100, 70), jambes=.75, vivant=vivant, course_rot=4,
        tete_course=-2,
        tetes={'attente': [(0, 'normale')], 'lancer': [(.1, 'rage'), (.8, 'normale')], 'charge': [(.5, 'rage')],
               'dash': [(0, 'normale')]})
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.4


def disque_dans(nom):
    """Le disque pend au crochet, au creux sous la gueule du crocodile."""
    return 'bras_p_avant', MOI.U(cu((POIGNET[0] + 2.8 * KC, POIGNET[1] + 19.6 * KC))), 0
