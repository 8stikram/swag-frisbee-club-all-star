# -*- coding: utf-8 -*-
# LE GARDIEN ÉTERNEL DE LA FRICADELLE, version C « améliorée » — VRAI
# REDESSIN (19/12/2026, paquet 1 des boss, v2). Le même super-héros saucisse
# (combinaison noire, armure blanche, fricadelles dorées en plaques, poings
# sur les hanches, cheveux noirs plaqués avec l'accroche-cœur, yeux roses du
# dieu), à la même place pixel près (mêmes calques, mêmes pièces, mêmes
# animations : hd_anim_gardien.py), mais entièrement redessiné en formes avec
# la lumière de la forme ultime du capitaine (en haut à gauche) :
#   - l'ARMURE : un plastron bombé qui enveloppe le buste, biseauté, ses
#     lignes de panneaux, le reflet poli ; trois plaques d'abdominaux qui se
#     chevauchent ; des gantelets et des bottes en plaques, cerclés d'or ;
#   - les FRICADELLES : de vraies galettes dorées, bombées, croûte grillée
#     (taches, marques du gril), la bande de reflet ; l'emblème du plastron,
#     les épaulières, les genouillères, la boucle du ceinturon ;
#   - la COMBINAISON noire : un tissu tendu qui luit en bleu sur les arêtes,
#     ses coutures ;
#   - la TÊTE redessinée : la coiffure plaquée en mèches qui filent vers
#     l'arrière, l'accroche-cœur bouclé, le visage modelé (pommettes,
#     mâchoire, nez, lèvres), les sourcils sûrs d'eux, les yeux roses à
#     paupière lourde, iris en dégradé et reflet ;
#   - les semelles roses qui luisent (le rose de ses pouvoirs).
# Le dessin est écrit en pixels du 64x80 (comme son dessin d'origine) et
# converti dans le repère 48x60 des formes.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_gardien import *            # pièces, poses, animations : les siennes
import hd_anim_gardien as O
import hd_bestiaire as B
import hd_boss_c as BC
import hd_ombres_outils as OO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, fuseau, reflet, clamp, L2
from hd_formes import Dessin, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'gardien_c:64x80:mix-hanches'
NOM_JS, SORTIE = 'GARDIEN_C_HD', 'gardien_c-hd-anim.donnees.js'
S = 64 / 48
K = 48 / 64                 # pixel du 64x80 -> unité des formes

RAMPES = {
    'combi': ['#06060a', '#0e0f16', '#171923', '#222533', '#313649', '#464d68', '#66708f'],
    'blanc': ['#363c50', '#566078', '#7e89a2', '#a6b0c4', '#cbd2e0', '#e9edf5', '#ffffff'],
    'frica': ['#3a1804', '#6c3208', '#a45a14', '#cc8430', '#eaa84e', '#ffd88a', '#fff4d2'],
    'peau': ['#6b3a26', '#a8645a', '#c98a6a', '#dca27c', '#f3caa4', '#fce4cc', '#fff4e8'],
    'cheveux': ['#060509', '#0f0d14', '#1b1922', '#2d2a36', '#45414f', '#5e5a72', '#8682a8'],
    'rose': ['#3a0f2c', '#8a2a6a', '#d05aa8', '#f4a6d8', '#ffe8f6'],
    'semelle': ['#300822', '#6a1a4e', '#a8347e', '#e064b0', '#ffb0de'],
    'levre': ['#6a2a28', '#a8645a', '#d08c7c'],
    'globe': ['#b8b0c4', '#f0ecf4', '#ffffff'],
}
FAM = {}
for nom, base in (('combi', 'combi'), ('cuisseA', 'combi'), ('cuisseB', 'combi'), ('brasA', 'combi'), ('brasB', 'combi'),
                  ('col', 'combi'), ('plastron', 'blanc'), ('abdo', 'blanc'), ('ceinture', 'blanc'),
                  ('gantA', 'blanc'), ('gantB', 'blanc'), ('botteA', 'blanc'), ('botteB', 'blanc'),
                  ('piedA', 'blanc'), ('piedB', 'blanc'), ('emblème', 'frica'), ('epauleA', 'frica'),
                  ('epauleB', 'frica'), ('genouA', 'frica'), ('genouB', 'frica'), ('boucle', 'frica'),
                  ('chevilleA', 'frica'), ('chevilleB', 'frica'), ('poingA', 'peau'), ('poingB', 'peau'),
                  ('visage', 'peau'), ('oreille', 'peau'), ('cheveux', 'cheveux'), ('semelleA', 'semelle'),
                  ('semelleB', 'semelle')):
    FAM[nom] = (RAMPES[base], nom, True)
for nom, base in (('iris', 'rose'), ('levre', 'levre'), ('globe', 'globe'), ('sourcil', 'cheveux'),
                  ('meche', 'cheveux')):
    FAM[nom] = (RAMPES[base], 'cheveux' if nom == 'meche' else nom, False)
KIT = OO.Kit(S, FAM)
MAT, c = KIT.MAT, KIT.c
HAUSSE = {'plastron': .26, 'abdo': .22, 'ceinture': .22, 'gantA': .26, 'gantB': .2, 'botteA': .42, 'botteB': .34,
          'piedA': .3, 'piedB': .24, 'visage': .06, 'oreille': .14, 'poingA': .16, 'poingB': .1, 'emblème': .16,
          'epauleA': .28, 'epauleB': .22, 'genouA': .28, 'genouB': .22, 'boucle': .16, 'chevilleA': .16,
          'chevilleB': .1, 'cheveux': .26, 'meche': .04}


def peint(nom, lum, **k):
    """lum est écrite en pixels du 64x80."""
    k.setdefault('trame', 5.0)
    h = HAUSSE.get(nom, 0)
    return KIT.peint(nom, lambda u, v: lum(u / K, v / K) + h, **k)


class Px:
    """Le Dessin, mais avec des coordonnées en pixels du 64x80."""
    def __init__(s, D): s.D = D

    def calque(s, *a): s.D.calque(*a)

    def poly(s, P, m): s.D.poly([(x * K, y * K) for (x, y) in P], m)

    def ellipse(s, cx, cy, rx, ry, m, n=40): s.poly(ellipse_pts(cx, cy, rx, ry, n), m)

    def rect(s, x0, y0, x1, y1, m): s.D.rect(x0 * K, y0 * K, x1 * K, y1 * K, m)

    def trait(s, pts, e, m): s.D.trait([(x * K, y * K) for (x, y) in pts], e * K, m)


def ovale(cx, cy, rx, ry, ang, n=40):
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    return [(cx + rx * math.cos(t) * ca - ry * math.sin(t) * sa, cy + rx * math.cos(t) * sa + ry * math.sin(t) * ca)
            for t in [2 * math.pi * i / n for i in range(n)]]


def membre(D, a, b, w0, w1, nom, k=1.0, amb=.2, dif=.76, spec=.25):
    P = fuseau([(a[0], a[1], w0), (b[0], b[1], w1)])
    f = cylindre(a, b, (w0 + w1) / 4, amb, dif, spec, 10)
    D.poly(P, peint(nom, lambda u, v: k * f(u, v)))
    return f


def fricadelle(D, cx, cy, rx, ry, ang, nom, k=1.0, grill=True):
    """Une galette dorée bombée : croûte, marques du gril, bande de reflet."""
    P = ovale(cx, cy, rx, ry, ang)
    f = plus(sphere(cx - rx * .3, cy - ry * .5, rx * 1.2, ry * 1.5, .2, .76, .5, 10), relief(P, 1.0, 0, .2))
    D.poly(P, peint(nom, lambda u, v: k * f(u, v)))
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a)
    if grill:
        for t in (-.45, 0, .45):
            x, y = cx + ux * rx * t, cy + uy * rx * t
            D.trait([(x - .6 - uy * ry * .1, y + ry * .45), (x + .6, y - ry * .35)], .55, c(nom, 2))
    D.trait([(cx - ux * rx * .55, cy - uy * rx * .55 - ry * .5), (cx + ux * rx * .3, cy + uy * rx * .3 - ry * .62)],
            .7, c(nom, 6))                                                             # la bande de reflet
    for (dx, dy) in ((.55, .25), (-.3, .35)):
        D.rect(cx + rx * dx - .4, cy + ry * dy - .4, cx + rx * dx + .3, cy + ry * dy + .3, c(nom, 1))


# ---------------------------------------------------------------------------
def jambes(D):
    D.calque('Jambes', 'Jambes')
    # le bassin noir (entre les cuisses)
    Bs = [(24.0, 47.4), (41.4, 47.4), (41.6, 51.6), (35.6, 52.6), (32.6, 52.0), (29.6, 52.6), (23.8, 51.6)]
    D.poly(Bs, peint('combi', plus(sphere(29.0, 46.0, 12.0, 8.0, .2, .7, .2), relief(Bs, 1.0, 0, .15))))
    for (a, b, w0, w1, nom, k) in (((38.2, 48.6), (38.6, 59.6), 7.6, 6.4, 'cuisseB', .86),
                                   ((27.0, 48.6), (26.2, 59.6), 8.0, 6.8, 'cuisseA', 1.0)):
        membre(D, a, b, w0, w1, nom, k, .18, .78, .4)
        D.trait([(a[0] + 1.6, a[1] + 2.0), (b[0] + 1.4, b[1] - 1.0)], .45, c(nom, 1))     # la couture
    # les bottes (la tige), puis les genouillères-fricadelles
    for (a, b, w0, w1, nom, k) in (((38.8, 62.0), (39.0, 72.0), 6.0, 5.6, 'botteB', .86),
                                   ((25.6, 62.0), (25.2, 72.0), 6.4, 6.0, 'botteA', 1.0)):
        f = membre(D, a, b, w0, w1, nom, k, .26, .7, .5)
        D.trait([(a[0] - w0 / 2 + 1.2, a[1] + .6), (b[0] - w1 / 2 + 1.2, b[1] - 1.0)], .55, c(nom, 6))  # le reflet
        D.trait([(a[0] - w0 / 2 + .6, 67.0), (a[0] + w0 / 2 - .6, 67.0)], .4, c(nom, 3))           # la plaque
    fricadelle(D, 38.6, 60.0, 3.9, 2.0, -4, 'genouB', .88, grill=False)
    fricadelle(D, 25.8, 60.0, 4.2, 2.1, 4, 'genouA', 1.0, grill=False)


def pieds(D):
    D.calque('Pieds', 'Pieds')
    for (x0, x1, nom, sem, chev, k) in ((35.6, 49.6, 'piedB', 'semelleB', 'chevilleB', .88),
                                        (21.6, 31.4, 'piedA', 'semelleA', 'chevilleA', 1.0)):
        cx = x0 + 3.6
        Pd = [(x0, 73.0), (x0 + 6.6, 72.6), (x1 - 2.4, 74.2), (x1, 75.6), (x1, 77.0), (x0, 77.0)]
        f = plus(sphere(x0 + 2.4, 72.0, 9.0, 6.0, .26, .7, .5), relief(Pd, .9, 0, .2))
        D.poly(Pd, peint(nom, lambda u, v, f=f, k=k: k * f(u, v)))
        D.trait([(x0 + 1.2, 73.8), (x1 - 3.0, 74.6)], .5, c(nom, 6))
        D.trait([(x0 + 7.4, 74.0), (x0 + 7.2, 76.6)], .45, c(nom, 2))                        # la plaque du pied
        # la cheville cerclée d'or
        Ch = [(x0 + .4, 70.4), (x0 + 6.8, 70.4), (x0 + 6.8, 73.2), (x0 + .4, 73.2)]
        D.poly(Ch, peint(chev, lambda u, v, Ch=Ch: k * plus(lin(-.04, -.12, .66, cx, 71.6), relief(Ch, .6, 0, .25))(u, v)))
        D.rect(x0 + 1.6, 71.0, x0 + 2.4, 71.6, c(chev, 6))
        # la semelle rose qui luit
        Se = [(x0 - .4, 76.6), (x1 + .4, 76.6), (x1 + .2, 79.0), (x0 - .2, 79.0)]
        D.poly(Se, peint(sem, plus(lin(.03, -.25, .6, (x0 + x1) / 2, 77.6), relief(Se, .5, 0, .2))))
        for xx in (x0 + 2.0, x0 + 6.0, x1 - 2.6):
            D.rect(xx, 77.2, xx + .9, 78.0, c(sem, 4))


def torse(D):
    D.calque('Torse', 'Torse')
    BUSTE = sphere(28.6, 33.0, 13.0, 15.0, .2, .78, .3, 12)
    # la combinaison du buste
    Cb = [(21.4, 30.6), (42.0, 30.6), (41.6, 40.0), (39.6, 45.6), (37.6, 48.4), (25.6, 48.4), (23.8, 45.6),
          (22.0, 40.0)]
    D.poly(Cb, peint('combi', plus(BUSTE, relief(Cb, 1.0, 0, .15))))
    D.trait([(23.6, 36.0), (24.8, 44.6)], .45, c('combi', 5))
    D.trait([(40.2, 36.0), (39.2, 44.0)], .45, c('combi', 3))
    # le col montant
    Co = [(26.4, 26.8), (36.0, 26.8), (37.0, 30.6), (25.6, 30.6)]
    D.poly(Co, peint('col', plus(cylindre((25.6, 28.6), (37.0, 28.6), 2.0, .2, .7, .3), lin(.012, 0, 0, 31, 28))))
    D.trait([(27.0, 29.8), (35.8, 29.8)], .45, c('col', 4))
    # le plastron : il enveloppe le haut du buste, biseauté, le bord du bas en V
    Pl = [(22.2, 30.4), (26.0, 29.6), (36.6, 29.6), (41.6, 30.4), (41.8, 33.8), (39.6, 37.6), (35.6, 39.0),
          (32.0, 39.4), (28.0, 39.0), (24.2, 37.6), (22.0, 33.8)]
    D.poly(Pl, peint('plastron', plus(BUSTE, relief(Pl, 1.1, .3, .35), reflet(118, -1.8, .7, .3, 27.0, 32.0))))
    D.trait([(31.8, 30.2), (31.8, 32.4)], .5, c('plastron', 3))                         # l'arête du milieu
    D.trait([(23.0, 34.6), (25.4, 37.4)], .45, c('plastron', 2))                        # les lignes de panneaux
    D.trait([(40.8, 34.4), (38.6, 37.0)], .45, c('plastron', 2))
    # l'emblème : la grande fricadelle
    fricadelle(D, 32.0, 35.4, 6.0, 2.9, 0, 'emblème')
    # les plaques d'abdominaux
    for i, (y0, y1, w) in enumerate(((39.0, 41.6, 6.4), (41.4, 43.8, 6.0), (43.6, 45.6, 5.4))):
        Pa = [(31.8 - w, y0), (31.8 + w, y0 - .2), (31.6 + w - .6, y1), (32.0 - w + .6, y1)]
        D.poly(Pa, peint('abdo', plus(BUSTE, relief(Pa, .8, .2, .3), d=-.04 * i)))
        D.trait([(32.0 - w + .8, y0 + .3), (31.4 + w - .6, y0 + .1)], .4, c('abdo', 6))
    D.trait([(31.8, 39.4), (31.8, 45.4)], .45, c('abdo', 2))
    # le ceinturon blanc et sa boucle-fricadelle
    Ce = [(24.6, 45.6), (39.0, 45.6), (38.6, 48.2), (25.0, 48.2)]
    D.poly(Ce, peint('ceinture', plus(lin(-.03, -.1, .62, 31, 46.8), relief(Ce, .6, 0, .25))))
    fricadelle(D, 32.2, 46.8, 3.4, 1.7, 0, 'boucle', grill=False)


def bras(D):
    D.calque('Bras', 'Bras')
    # le lointain (à droite de l'image), poing sur la hanche
    membre(D, (42.4, 32.6), (45.8, 40.4), 5.2, 4.8, 'brasB', .86, .18, .76, .4)
    g = membre(D, (45.8, 40.8), (40.2, 44.8), 5.4, 4.6, 'gantB', .9, .26, .7, .5)
    D.trait([(46.2, 41.8), (42.0, 44.0)], .45, c('gantB', 2))
    D.ellipse(38.6, 45.2, 2.2, 2.3, peint('poingB', sphere(37.8, 44.4, 2.6, 2.6, .2, .74, .15)))
    D.trait([(37.4, 44.0), (37.6, 46.4)], .4, c('poingB', 2))
    fricadelle(D, 42.4, 31.8, 3.2, 2.1, 16, 'epauleB', .88, grill=False)
    # le proche (à gauche), poing sur la hanche
    membre(D, (21.0, 32.4), (16.6, 38.6), 5.6, 5.2, 'brasA', 1.0, .2, .78, .45)
    D.trait([(19.8, 33.4), (16.4, 37.6)], .45, c('brasA', 5))                            # l'arête qui luit
    membre(D, (16.6, 39.2), (22.4, 44.0), 5.6, 4.8, 'gantA', 1.0, .28, .7, .55)
    D.trait([(15.6, 40.4), (20.8, 43.4)], .5, c('gantA', 6))
    D.trait([(17.8, 41.8), (21.8, 45.0)], .45, c('gantA', 2))
    D.ellipse(23.8, 45.0, 2.3, 2.4, peint('poingA', sphere(23.0, 44.2, 2.8, 2.8, .2, .76, .15)))
    D.trait([(24.6, 43.6), (24.8, 46.4)], .4, c('poingA', 2))                            # les jointures
    D.rect(22.6, 43.4, 23.4, 44.0, c('poingA', 6))
    fricadelle(D, 20.4, 31.8, 3.4, 2.2, -16, 'epauleA', 1.0, grill=False)


def tete(D):
    D.calque('Tête', 'Tête')
    # LA COIFFURE : la grosse masse plaquée en arrière, sa silhouette d'origine
    Ch = [(29.0, 7.0), (34.0, 7.0), (36.0, 8.0), (38.0, 9.0), (39.0, 10.0), (40.0, 11.0), (40.4, 13.0),
          (41.0, 14.0), (41.0, 18.0), (40.0, 18.0), (39.0, 16.0), (27.0, 16.0), (26.0, 17.0), (25.0, 19.0),
          (25.0, 23.0), (24.0, 24.2), (22.6, 23.6), (21.2, 21.4), (20.0, 19.0), (20.0, 14.0), (21.0, 11.0),
          (22.4, 9.8), (24.2, 8.8), (26.2, 7.8)]
    CX, CY = 19.0, 18.0                                 # les mèches filent vers la nuque

    def coiffure(u, v):
        I = sphere(27.0, 9.0, 13.0, 12.0, .14, .8, .1, 12)(u, v)
        a, r = math.atan2(v - CY, u - CX), math.hypot(u - CX, v - CY)
        I += .1 * math.sin(a * 30.0)                                        # les mèches
        I += .3 * math.exp(-((r - 12.6) / 1.1) ** 2) * clamp((-a - .5) * 2)    # le reflet en arc
        return I
    D.poly(Ch, peint('cheveux', plus(coiffure, relief(Ch, 1.0, 0, .1)), trame=6.0))
    for (x0, y0, x1, y1) in ((39.6, 14.4, 30.0, 8.4), (36.0, 15.4, 26.4, 10.2), (31.0, 15.6, 23.0, 13.4),
                             (26.0, 17.0, 21.6, 17.4)):
        D.trait([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 - .8), (x1, y1)], .5, c('meche', 0))   # les sillons
    # LE VISAGE : la structure d'origine (deux plans, l'arête du nez, le menton),
    # repeinte en dégradés ; chiffres = tons de la peau, lettres = yeux et bouche
    VIS = {
        16: (27, '5554...3443'),
        17: (27, '55554..44433'),
        18: (26, '55bbb...4bbbb3'),
        19: (25, '5555544..344433'),
        20: (25, '655bbbb44bbbbb2'),
        21: (25, '544wqpr42wqpr2'),
        22: (25, '544wsqq42wsqq2'),
        23: (25, '44433442333322'),
        24: (24, '1444444443333321'),
        25: (25, '4444444443l332'),
        26: (26, '344444lll332'),
        27: (28, '44445332'),
        28: (30, '4432'),
    }
    CL = {'w': ('globe', 2), 'p': ('iris', 0), 'q': ('iris', 2), 'r': ('iris', 1), 's': ('iris', 3),
          'b': ('sourcil', 0), 'l': ('levre', 1), 'm': ('levre', 0)}
    D.poly([(28.0, 26.0), (35.0, 26.0), (35.0, 29.0), (28.0, 29.0)], c('visage', 2))       # le cou
    for y, (x0, ligne) in VIS.items():
        for i, ch in enumerate(ligne):
            if ch == '.': continue
            m = c(*CL[ch]) if ch in CL else c('visage', int(ch))
            D.rect(x0 + i, y, x0 + i + 1, y + 1, m)
    D.rect(29.0, 21.0, 30.0, 22.0, c('iris', 4)); D.rect(36.0, 21.0, 37.0, 22.0, c('iris', 4))   # les reflets
    # L'ACCROCHE-CŒUR, bouclé sur le front
    for (x, y, k) in ((31, 16, 0), (32, 16, 3), (33, 16, 0), (32, 17, 0), (33, 17, 2), (31, 18, 0), (32, 18, 2),
                      (31, 19, 0)):
        D.rect(x, y, x + 1, y + 1, c('meche', k))


def dessin_c(cacher=()):
    D0 = Dessin(MAT)
    D = Px(D0)
    jambes(D); pieds(D); torse(D); bras(D); tete(D)
    return D0


PARTIES = ['Jambes', 'Pieds', 'Torse', 'Bras', 'Tête']
_R = {}


def rendu(cacher=()):
    k = tuple(cacher)
    if k not in _R: _R[k] = BC.rendre_kit(dessin_c(), PARTIES, KIT, cacher=cacher)
    return _R[k]


_D = {}


def dessin():
    if not _D: _D['d'] = B.calques_de(rendu())
    return _D['d']


_OUTS = {m['out'].lower() for m in MAT.values() if m.get('separe', True)}
CONTOURS = {l for l, h in dessin()['pal'].items() if h.lower() in _OUTS}
ANIMS = copy.deepcopy(O.ANIMS)
