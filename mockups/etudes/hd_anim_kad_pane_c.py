# -*- coding: utf-8 -*-
# KAD PANÉ, version C « améliorée » — vrai redessin (19/12/2026, paquet 3 des
# boss). Le même acteur parodique tombé dans la friteuse (pané de la tête aux
# pieds, bedonnant, toque de friteur, grand sourire, cornet de moules-frites),
# redessiné en formes avec la lumière de la forme ultime du capitaine (en haut
# à gauche) ; mêmes repères, mêmes pièces, mêmes animations
# (hd_anim_kad_pane.py) :
#   - la CROÛTE en vrais grumeaux : chaque grumeau bombé accroche la lumière
#     en haut à gauche et s'ombre en bas à droite, sur le volume du corps ; les
#     bords bosselés, les miettes, le luisant de l'huile sur la bedaine ;
#   - la toque bouffante en tissu, ses plis cassés, le bandeau, les taches de
#     gras ;
#   - le cornet en papier plié (le rabat, la sauce qui coule), des frites
#     dorées, des moules noires nacrées, leur chair orangée ;
#   - le VISAGE redessiné : les sourcils en accent circonflexe, de grands yeux
#     ronds à reflet, les joues rondes, le sourire d'acteur à pleines dents
#     (et la bouche qui mâche pour son visage « croque »).
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_kad_pane import *           # pièces, poses, animations : les siennes
import hd_anim_kad_pane as O
import hd_bestiaire as B
import hd_boss_c as BC
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, fuseau, clamp, L2
from hd_formes import Dessin, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'kad_pane_c:64x80:normale'
NOM_JS, SORTIE = 'KAD_PANE_C_HD', 'kad_pane_c-hd-anim.donnees.js'
POSES, BRAS, JAMBE, PARTIES, DEVANT = O.POSES, O.BRAS, O.JAMBE, O.PARTIES, O.DEVANT

RAMPES = {
    'croute': ['#3a1c06', '#6e3a0c', '#a2600e', '#cc8420', '#e8a83a', '#f8cc68', '#fff0b0'],
    'toque': ['#4c4838', '#8a8470', '#bcb6a2', '#dcd8c8', '#f4f2ea', '#ffffff'],
    'papier': ['#463c22', '#8a7a52', '#c4b286', '#e8dab4', '#fffbe8'],
    'gras': ['#a08a36', '#e8d47a', '#fff4c0'],
    'blanc': ['#c8c8c0', '#ffffff'],
    'noir': ['#160c04', '#3a2210', '#6a4426'],
    'bouche': ['#2a0606', '#5a1010', '#a03a3a', '#e07a70'],
    'dent': ['#c0b8a4', '#fffcf0'],
    'frite': ['#7a5208', '#c4901c', '#f0c23a', '#ffe486', '#fffbd6'],
    'moule': ['#06060c', '#14142a', '#2c2c52', '#5a5a8a', '#b4b4e0'],
    'chair': ['#a0561a', '#e88a3a', '#ffc890'],
    'sauce': ['#c06a20', '#f8b060', '#fff0d0'],
    'noeud': ['#06060c', '#1a1a2c', '#3c3c5c'],
}
FAM = {n: (r, None, True) for n, r in (
    ('brasB', 'croute'), ('jambeB', 'croute'), ('jambeA', 'croute'), ('corps', 'croute'), ('visage', 'croute'),
    ('toque', 'toque'), ('brasA', 'croute'), ('cornet', 'papier'))}
FAM.update({n: (r, None, False) for n, r in (
    ('gras', 'gras'), ('blanc', 'blanc'), ('noir', 'noir'), ('bouche', 'bouche'), ('dent', 'dent'),
    ('frite', 'frite'), ('moule', 'moule'), ('chair', 'chair'), ('sauce', 'sauce'), ('noeud', 'noeud'))})
A = BC.Atelier(RAMPES, FAM, {'corps': .14, 'visage': .16, 'brasA': .14, 'brasB': .08, 'jambeA': .14, 'jambeB': .08,
                             'toque': .3, 'cornet': .16}, trame=3.0)
MAT, c, peint = A.MAT, A.c, A.peint


def _h(i, j, k=0):
    n = (i * 73856093) ^ (j * 19349663) ^ (k * 83492791)
    return ((n * 2654435761) & 0xffffffff) / 4294967296.0


def grumeaux(base, pas=2.2, amp=.18):
    """La croûte : des grumeaux bombés posés sur le volume `base` ; chacun
    s'éclaire du côté de la lumière et s'ombre de l'autre."""
    def f(u, v):
        i, j = int(math.floor(u / pas)), int(math.floor(v / pas))
        best = None
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                ci, cj = i + di, j + dj
                cx = (ci + .2 + .6 * _h(ci, cj)) * pas
                cy = (cj + .2 + .6 * _h(ci, cj, 1)) * pas
                d = math.hypot(u - cx, v - cy)
                if best is None or d < best[0]: best = (d, cx, cy)
        d, cx, cy = best
        r = pas * .62
        t = clamp(1 - d / r)
        nx, ny = (u - cx) / r, (v - cy) / r
        bosse = -(nx * L2[0] + ny * L2[1]) * t - .25 * (1 - t)
        return base(u, v) + amp * bosse
    return f


def bosses(D, pts, nom, r=.9, k=1.0, base=None):
    for (x, y) in pts:
        f = sphere(x - r * .35, y - r * .4, r * 1.2, r * 1.1, .3, .7, .15)
        D.poly(ellipse_pts(x, y, r, r * .9), peint(nom, f, k))


def miettes(D, x0, y0, x1, y1, pas=2.2, dans=None):
    j = 0; y = y0
    while y < y1:
        x = x0 + (pas / 2 if j % 2 else 0)
        while x < x1:
            if dans is None or dans(x, y):
                h = _h(int(x * 10), int(y * 10), 3)
                if h < .3: D.rect(x, y, x + .5, y + .5, c('gras', 2))           # un grain de mie clair
                elif h < .45: D.rect(x, y, x + .5, y + .5, c('noir', 1))        # un creux grillé
            x += pas
        y += pas * .8; j += 1


def pied(D, x, y, nom, k):
    P = [(x - 3.0, y - 2.8), (x + 1.8, y - 3.0), (x + 4.6, y - 1.6), (x + 5.8, y - .2), (x + 6.0, y + 1.0),
         (x - 3.2, y + 1.0)]
    D.poly(P, peint(nom, grumeaux(sphere(x, y - 3.0, 6.0, 4.0, .2, .72)), k))
    D.rect(x - 3.2, y + .8, x + 6.0, y + 1.6, c(nom, 1))
    bosses(D, [(x - 1.6, y - 2.8), (x + 1.2, y - 3.0), (x + 4.0, y - 1.8)], nom, .7, k)


def membre(D, pts, ws, nom, k=1.0):
    for (a, b), (w0, w1) in zip(zip(pts, pts[1:]), zip(ws, ws[1:])):
        P = fuseau([(a[0], a[1], w0), (b[0], b[1], w1)])
        D.poly(P, peint(nom, grumeaux(cylindre(a, b, (w0 + w1) / 4, .32, .64, .1)), k))


def corps(D):
    VENTRE = sphere(23.0, 28.0, 19.0, 19.0, .32, .64, .12, 12)
    Cp = [(17.0, 22.8), (33.6, 22.6), (35.8, 25.0), (36.4, 31.0), (35.4, 41.6), (18.0, 41.8), (16.0, 31.0),
          (15.0, 25.2)]
    D.poly(Cp, peint('corps', grumeaux(VENTRE)))
    D.poly(ellipse_pts(28.0, 35.0, 7.6, 6.8), peint('corps', grumeaux(VENTRE)))            # la bedaine panée
    bosses(D, [(15.4, 27.0), (15.2, 31.0), (16.0, 35.0), (35.6, 29.0), (36.2, 33.4), (35.4, 38.4),
               (22.0, 42.0), (26.4, 42.2), (31.0, 41.8)], 'corps')
    # le luisant de l'huile sur la bedaine
    D.poly(ellipse_pts(30.0, 32.4, 2.2, 1.6, 24), c('corps', 6))
    D.rect(30.0, 31.4, 31.0, 32.0, c('gras', 2))
    D.trait([(22.0, 38.6), (25.6, 40.6), (31.4, 40.4)], .5, c('corps', 1))                 # le pli du ventre
    miettes(D, 17.0, 24.0, 35.6, 41.4)
    # le nœud papillon noir de la cérémonie
    for s in (-1, 1):
        Ai = [(26.0, 23.7), (26.0 + s * 2.4, 22.4), (26.0 + s * 2.4, 25.0)]
        D.poly(Ai, peint('noeud', lin(-.08, -.15, .5, 26, 23.7)))
    D.rect(25.5, 23.2, 26.5, 24.2, c('noeud', 0))


def tete(D, croque):
    VIS = sphere(24.0, 10.0, 15.0, 15.0, .34, .64, .15, 12)
    D.poly(ellipse_pts(26.4, 14.4, 7.4, 7.4), peint('visage', grumeaux(VIS, 1.8, .14)))
    D.poly(ellipse_pts(27.8, 18.2, 5.8, 4.4), peint('visage', grumeaux(VIS, 1.8, .14)))
    bosses(D, [(19.4, 12.6), (19.0, 16.6), (20.4, 20.0), (23.8, 22.2), (33.6, 20.2), (34.2, 16.6)], 'visage', .8)
    # les joues rondes qui brillent
    D.poly(ellipse_pts(31.6, 17.6, 1.6, 1.2), c('visage', 5))
    D.poly(ellipse_pts(25.2, 17.8, 1.4, 1.1), c('visage', 5))
    # la toque bouffante
    Ba = [(19.6, 12.2), (20.0, 7.6), (32.4, 7.2), (33.0, 11.8)]
    for (x, y, r) in ((21.0, 4.8, 3.2), (32.2, 5.6, 2.6), (29.6, 3.2, 3.4), (25.0, 2.6, 3.6)):
        D.poly(ellipse_pts(x, y, r, r * .9), peint('toque', sphere(x - r * .4, y - r * .5, r * 1.3, r * 1.2, .26, .72)))
    for pts in ([(23.2, 3.4), (23.4, 5.6), (23.0, 7.4)], [(27.6, 2.4), (27.2, 5.0), (27.4, 7.2)],
                [(31.0, 4.4), (31.2, 7.2)]):
        D.trait(pts, .45, c('toque', 2))                                                    # les plis cassés
    A.plaque(D, Ba, 'toque', .6, -.02, -.06, .6, .2)
    D.trait([(20.0, 10.8), (32.8, 10.4)], .5, c('toque', 2))
    D.trait([(20.4, 8.4), (32.4, 8.0)], .4, c('toque', 5))
    D.poly(ellipse_pts(24.4, 9.6, 1.1, .8), c('gras', 1))                                  # les taches de gras
    D.poly(ellipse_pts(30.2, 4.0, .9, .7), c('gras', 1))
    D.rect(30.0, 3.6, 30.5, 4.0, c('gras', 2))
    D.poly(ellipse_pts(21.6, 16.4, 1.6, 2.2), peint('visage', sphere(21.0, 15.6, 1.9, 2.6, .2, .7)))   # l'oreille
    D.trait([(21.8, 15.4), (21.8, 17.4)], .4, c('visage', 2))
    # les sourcils en accent, les grands yeux ronds
    for x0 in (26.2, 30.6):
        D.trait([(x0, 14.8), (x0 + 1.0, 13.9), (x0 + 2.0, 14.8)], .5, c('noir', 0))
    for (cx, r) in ((27.3, 1.35), (31.4, 1.15)):
        D.poly(ellipse_pts(cx, 16.4, r, r * 1.1), c('blanc', 1))
        D.poly(ellipse_pts(cx + r * .4, 16.6, r * .55, r * .65), c('noir', 0))
        D.rect(cx + r * .2, 16.0, cx + r * .2 + .45, 16.45, c('blanc', 1))                  # le reflet
        D.trait([(cx - r, 15.5), (cx + r * .2, 15.1)], .3, c('visage', 1))                 # la paupière
    D.poly([(32.6, 16.6), (34.4, 17.6), (32.8, 18.4)], peint('visage', lambda u, v: VIS(u, v) + .1))   # le nez
    if croque:
        D.poly([(28.0, 18.8), (32.4, 18.6), (31.8, 21.0), (29.2, 21.6)], c('bouche', 0))
        for x in (28.8, 30.2):
            D.rect(x, 18.8, x + .9, 19.5, c('dent', 1))
        D.poly(ellipse_pts(30.4, 20.4, 1.3, .6), c('bouche', 2))
        D.rect(31.0, 19.6, 31.8, 20.2, c('frite', 2))                                      # une frite qui dépasse
    else:
        # le sourire d'acteur, à pleines dents
        D.poly([(27.0, 18.6), (33.2, 18.4), (32.2, 20.6), (30.0, 21.4), (28.0, 20.6)], c('bouche', 0))
        D.poly([(27.6, 18.8), (32.6, 18.6), (32.2, 19.7), (28.0, 19.8)], c('dent', 1))
        D.trait([(28.2, 19.8), (32.0, 19.6)], .3, c('dent', 0))
        D.poly(ellipse_pts(30.0, 20.6, 1.4, .5), c('bouche', 2))
        for x in (26.8, 33.4):
            D.trait([(x - .3, 18.0), (x, 18.6)], .4, c('visage', 1))                       # les fossettes
    D.trait([(28.4, 22.0), (31.0, 21.8)], .35, c('visage', 2))                             # le menton


def cornet(D):
    for i, (x0, y0, x1, y1) in enumerate(((21.6, 21.6, 22.6, 28.0), (23.4, 20.4, 24.4, 27.6),
                                          (25.2, 22.0, 26.2, 28.0), (27.0, 21.0, 28.0, 27.6))):
        P = [(x0, y0), (x1, y0 + .2), (x1, y1), (x0, y1)]
        D.poly(P, peint('frite', lin(-.25, .04, .6, x0 + .5, y0)))
        D.rect(x0, y0, x1, y0 + .5, c('frite', 1 if i % 2 else 0))                           # le bout grillé
    for (x, y) in ((22.2, 27.6), (27.0, 27.4)):
        D.poly(ellipse_pts(x, y, 1.8, 1.1), peint('moule', lin(-.1, -.2, .45, x, y)))
        D.trait([(x - 1.2, y - .5), (x + .2, y - .9)], .3, c('moule', 4))                  # la nacre
        D.poly(ellipse_pts(x + .3, y - .2, .9, .5), c('chair', 1))
        D.rect(x, y - .5, x + .5, y - .2, c('chair', 2))
    Co = [(20.0, 27.6), (29.4, 27.2), (25.6, 37.4), (24.2, 37.6)]
    D.poly(Co, peint('cornet', plus(lin(-.05, -.02, .66, 24, 31), relief(Co, .6, 0, .2))))
    D.poly([(20.0, 27.6), (29.4, 27.2), (28.8, 29.0), (20.8, 29.4)], peint('cornet', lin(-.04, -.1, .8, 24, 28)))
    D.trait([(20.8, 29.4), (28.8, 29.0)], .4, c('cornet', 1))                              # le rabat
    D.trait([(24.0, 29.6), (24.8, 37.0)], .35, c('cornet', 2))                             # le pli du papier
    D.trait([(22.4, 31.4), (25.2, 31.2), (27.2, 31.0)], .45, c('sauce', 1))               # la sauce qui coule
    D.trait([(25.2, 31.2), (25.4, 33.4)], .4, c('sauce', 1))
    D.rect(22.8, 31.0, 23.4, 31.4, c('sauce', 2))


def dessin_c(nom='normale', sans_corps=False):
    croque = POSES[nom]['visage'] == 'croque'
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.8, 4.4, 4.2), 'brasB', .86)
    D.poly(ellipse_pts(35.6, 38.8, 2.4, 2.3), peint('brasB', grumeaux(sphere(35.0, 38.0, 2.8, 2.8, .24, .72)), .86))
    bosses(D, [(37.6, 28.0), (38.4, 32.4), (37.8, 36.0)], 'brasB', .7, .86)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.6, 5.2, 4.8), 'jambeB', .86)
    pied(D, 30.6, 58.0, 'jambeB', .86)
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.0, 5.6, 5.2), 'jambeA')
    bosses(D, [(17.6, 44.0), (17.4, 48.6), (17.6, 53.0)], 'jambeA', .8)
    pied(D, 20.0, 58.2, 'jambeA', 1.0)
    miettes(D, 18.6, 42.0, 23.4, 56.0)
    if not sans_corps:
        D.calque('Corps', 'Corps'); corps(D)
        D.calque('Tête', 'Tête'); tete(D, croque)
        D.calque('Bras proche', 'Bras proche')
        membre(D, BRAS['A'], (5.2, 4.8, 4.6), 'brasA')
        bosses(D, [(14.2, 27.6), (13.2, 31.6)], 'brasA', .7)
        cornet(D)
        D.poly(ellipse_pts(22.0, 33.8, 2.4, 2.2), peint('brasA', grumeaux(sphere(21.2, 33.0, 2.8, 2.6, .26, .72))))
        D.trait([(21.0, 33.0), (23.0, 33.4)], .35, c('brasA', 2))
        miettes(D, 13.0, 26.0, 18.0, 33.0)
    return D


_R = {}


def rendu(nom='normale'):
    if nom not in _R: _R[nom] = BC.rendre_kit(dessin_c(nom), PARTIES, A.KIT, trame=False)
    return _R[nom]


def sans_devant(nom='normale'):
    return BC.rendre_kit(dessin_c(nom), PARTIES, A.KIT, cacher=DEVANT, trame=False)


_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'croque': 'croque'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')
ANIMS = copy.deepcopy(O.ANIMS)
_SANS_CORPS = []


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))
    # le bras lointain, caché par la bedaine au repos : sa vraie croûte
    if not _SANS_CORPS:
        _SANS_CORPS.append(BC.rendre_kit(dessin_c('normale', sans_corps=True),
                                         [p for p in PARTIES if p not in ('Corps', 'Tête', 'Bras proche')],
                                         A.KIT, trame=False))
    B.peindre_dessous(pieces, devant, dessin(), _SANS_CORPS[0],
                      (('Bras lointain', 'bras_l_haut'), ('Bras lointain', 'bras_l_avant')),
                      lambda n: n in ('torse', 'tete') or n.startswith('bras_p'))
