# -*- coding: utf-8 -*-
# LES GESTES COMMUNS DES DEUX MIKRATOS EN VERSION C, v2 (19/12/2026) :
# hd_anim_mikratos_c.py (phase 1) et hd_anim_mikratos_skin_c.py (phase 2).
# Chaque fonction reçoit l'Atelier (hd_boss_c.Atelier) de la fiche et le nom
# des familles de matières à employer : les deux fiches gardent leur palette.
import math
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, fuseau, clamp, L2
from hd_formes import ellipse_pts


def _pres(pts, u, v):
    """Le point le plus proche sur la ligne pts : (distance², indice + t, normale vers la lumière)."""
    best = None
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i][:2], pts[i + 1][:2]
        ex, ey = x1 - x0, y1 - y0
        L = ex * ex + ey * ey or 1
        t = clamp(((u - x0) * ex + (v - y0) * ey) / L)
        px, py = x0 + ex * t, y0 + ey * t
        dd = (u - px) ** 2 + (v - py) ** 2
        if best is None or dd < best[0]:
            n = math.sqrt(L)
            nx, ny = -ey / n, ex / n
            if nx * L2[0] + ny * L2[1] > 0: nx, ny = -nx, -ny
            best = (dd, i + t, nx, ny, px, py)
    return best


def membre_doux(D, A, spine, nom, k=1.0, amb=.24, dif=.7, spec=.18, **kw):
    """Un membre d'un seul tenant (épaule, biceps, coude, avant-bras…) : une
    silhouette souple (spine = [(x, y, largeur)…]) et un volume rond continu."""
    pts = [(x, y) for x, y, _ in spine]
    ws = [w for _, _, w in spine]

    def f(u, v):
        dd, it, nx, ny, px, py = _pres(spine, u, v)
        i = min(int(it), len(ws) - 2); t = it - i
        w = ws[i] + (ws[i + 1] - ws[i]) * t
        s = clamp(((u - px) * nx + (v - py) * ny) / (w / 2 + 1e-6), -1, 1)
        z = math.sqrt(max(0, 1 - s * s))
        I = amb + dif * max(0, .62 * s + .55 * z)
        if s > .25: I += spec * (s - .25) * 2
        return I
    D.poly(fuseau(spine), A.peint(nom, f, k, **kw))
    return pts


def ruban(D, A, pts, ws, nom, k=1.0, brins=True):
    """Une longue couette en mèche ronde : le bord tourné vers la lumière clair,
    les brins, le cœur sombre, la pointe effilée."""
    spine = [(x, y, w) for (x, y), w in zip(pts, ws)]

    def f(u, v):
        dd, it, nx, ny, px, py = _pres(spine, u, v)
        i = min(int(it), len(ws) - 2); t = it - i
        w = ws[i] + (ws[i + 1] - ws[i]) * t
        s = clamp(((u - px) * nx + (v - py) * ny) / (w / 2 + 1e-6), -1, 1)
        return .48 + .36 * s - .18 * s * s + .1 * math.sin(s * 8.0 + it * .9)
    D.poly(fuseau(spine), A.peint(nom, f, k, trame=8.0))
    if brins:
        g = []
        for i, ((x, y), w) in enumerate(zip(pts, ws)):
            a = pts[max(0, i - 1)]; b = pts[min(len(pts) - 1, i + 1)]
            dx, dy = b[0] - a[0], b[1] - a[1]; n = math.hypot(dx, dy) or 1
            nx, ny = -dy / n, dx / n
            if nx * L2[0] + ny * L2[1] > 0: nx, ny = -nx, -ny
            g.append((x, y, nx, ny, w))
        D.trait([(x - nx * w * .12, y - ny * w * .12) for x, y, nx, ny, w in g][1:-1], .4, A.c(nom, 1))
        D.trait([(x + nx * w * .3, y + ny * w * .3) for x, y, nx, ny, w in g][1:-2], .45, A.c(nom, -1))
        D.trait([(x - nx * w * .36, y - ny * w * .36) for x, y, nx, ny, w in g][2:-2], .3, A.c(nom, 2))


def attache(D, A, x, y, nom, ang=-18, k=1.0, h=3.4, w=1.9):
    """L'attache rouge sombre des couettes de l'idole : une barrette
    rectangulaire dressée sur le côté du crâne, ses deux bandes, son reflet."""
    a = math.radians(ang)
    ca, sa = math.cos(a), math.sin(a)
    R = lambda dx, dy: (x + dx * ca - dy * sa, y + dx * sa + dy * ca)
    P = [R(-w / 2, -h / 2), R(w / 2, -h / 2), R(w / 2, h / 2), R(-w / 2, h / 2)]
    D.poly(P, A.peint(nom, plus(lin(-.12, -.1, .62, x, y), relief(P, .6, 0, .3, .3)), k, trame=40.0))
    for t in (-.18, .22):                                                               # les bandes
        D.trait([R(-w / 2, h * t), R(w / 2, h * t)], .3, A.c(nom, 0))
    D.trait([R(-w / 2 + .3, -h / 2 + .4), R(-w / 2 + .3, h / 2 - .6)], .3, A.c(nom, -1))


def lame(D, A, pts, nom, braise, k=1.0):
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    D.poly(pts, A.peint(nom, plus(lin(-.06, -.04, .55, cx, cy), relief(pts, .7, 0, .3, .3)), k, trame=40.0))
    D.trait(pts[:len(pts) // 2 + 1], .65, A.c(braise, 2))                              # le fil rougi
    D.trait(pts[:len(pts) // 2], .25, A.c(braise, 3))
    D.trait(pts[len(pts) // 2 + 1:] + [pts[0]], .35, A.c(nom, 1))                     # le dos
    m = len(pts) // 2
    D.trait([((pts[0][0] + pts[m][0]) / 2, (pts[0][1] + pts[m][1]) / 2),
             ((pts[1][0] * 2 + pts[-2][0]) / 3, (pts[1][1] * 2 + pts[-2][1]) / 3)], .3, A.c(nom, -1))


def manche(D, A, x0, y0, x1, y1, nom):
    D.rect(x0, y0, x1, y1, A.peint(nom, lin(-.12, -.04, .6, (x0 + x1) / 2, y0)))
    D.trait([(x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2 + .3)], .25, A.c(nom, 0))


def maillons(D, A, a, b, nom, pas=1.3):
    n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / pas))
    for k in range(n + 1):
        x, y = a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n
        rx, ry = (.75, .5) if k % 2 else (.5, .8)
        D.poly(ellipse_pts(x, y, rx, ry, 10), A.peint(nom, sphere(x - .3, y - .3, rx * 1.4, ry * 1.4, .2, .8, .6)))


def chaine_bras(D, A, coude, poignet, nom, n=3, d0=.3):
    (x0, y0), (x1, y1) = coude, poignet
    for i in range(n):
        t = d0 + .2 * i
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        D.trait([(x - 2.5, y - .8), (x + 2.5, y + .7)], .6, A.c(nom, 2))
        D.trait([(x - 2.3, y - 1.0), (x - .2, y - .45)], .3, A.c(nom, -1))
        D.trait([(x - 2.3, y), (x + 2.3, y + 1.4)], .3, A.c(nom, 0))


def poing(D, A, x, y, nom, k=1.0):
    """Le poing serré : la boule de la main, les jointures, le pouce."""
    D.poly(ellipse_pts(x, y, 2.5, 2.3), A.peint(nom, sphere(x - .9, y - .9, 3.1, 2.9, .26, .72, .15), k))
    for i in range(3):
        D.trait([(x - .2 + .9 * i, y - 1.6 + .2 * i), (x + .1 + .9 * i, y - .7 + .2 * i)], .25, A.c(nom, 1))
    D.trait([(x - 1.8, y + .2), (x + .4, y + .8)], .35, A.c(nom, 2))                   # le pouce replié
    D.rect(x - 1.4, y - 1.6, x - .8, y - 1.1, A.c(nom, -1))


# ---------------------------------------------------------------------------
# LA TÊTE DE KRATOS, de profil (regard vers la droite) : le crâne, la grosse
# arcade, l'œil enfoncé au regard dur, le nez droit, la mâchoire carrée.
# ---------------------------------------------------------------------------
TETE = [(20.4, 14.4), (19.2, 10.8), (20.4, 7.6), (23.4, 5.4), (27.6, 4.8), (31.4, 5.4), (34.0, 7.4), (35.2, 9.8),
        (35.9, 11.6), (35.1, 12.9), (35.5, 13.6), (36.8, 16.0), (35.3, 16.8), (35.6, 18.0), (35.6, 20.6),
        (34.2, 22.4), (28.0, 22.8), (23.8, 21.8), (21.4, 18.6)]   # trapue : aussi large que haute


def tete_kratos(D, A, peau, barbe, tatou, blanc, oeil, bouche, rugit, barbe_pleine=True, crane=True):
    V = sphere(24.0, 8.0, 17.0, 16.0, .3, .66, .12, 12)
    D.poly(TETE, A.peint(peau, plus(V, relief(TETE, .9, 0, .12)), trame=40.0))
    # l'arcade : une corniche éclairée dessus, l'orbite creuse dessous
    D.poly([(30.2, 11.4), (35.4, 12.0), (34.9, 12.9), (33.4, 13.9), (31.0, 13.6)],
           A.peint(peau, lambda u, v: V(u, v) - .16, trame=40.0))
    D.trait([(29.6, 10.2), (32.6, 10.4), (35.4, 11.4)], .5, A.c(peau, -1))
    # la pommette, la joue creusée, la tempe
    D.trait([(31.0, 15.0), (33.4, 15.2)], .45, A.c(peau, -2))
    D.poly([(28.6, 15.8), (31.8, 16.4), (30.4, 18.0)], A.peint(peau, lambda u, v: V(u, v) - .14, trame=40.0))
    if crane:
        D.trait([(21.4, 9.4), (23.4, 6.8), (26.6, 5.8)], .8, A.c(peau, -1))            # le crâne rasé qui luit
        D.trait([(20.4, 12.0), (20.8, 10.2)], .45, A.c(peau, -2))
    D.trait([(21.6, 17.0), (23.4, 20.8), (25.0, 21.8)], .4, A.c(peau, 2))              # l'angle de la mâchoire
    # l'oreille
    D.poly(ellipse_pts(23.4, 14.6, 1.5, 2.1), A.peint(peau, sphere(22.8, 13.8, 1.9, 2.6, .24, .7), trame=40.0))
    D.trait([(22.2, 13.0), (21.9, 14.6), (22.4, 16.4)], .35, A.c(peau, 2))              # le rebord
    D.trait([(23.5, 13.8), (23.3, 15.4), (23.8, 16.0)], .5, A.c(peau, 1))               # le creux de l'oreille
    # le nez droit, la narine
    D.poly([(34.6, 13.0), (36.7, 16.0), (35.1, 16.8), (34.2, 16.2)], A.peint(peau, lambda u, v: V(u, v) + .02,
                                                                           trame=40.0))
    D.trait([(34.8, 13.4), (36.2, 15.6)], .3, A.c(peau, -1))
    D.rect(35.0, 16.0, 35.6, 16.5, A.c(peau, 1))
    # la barbe noire taillée
    if barbe_pleine:
        # le bouc taillé net autour de la bouche, l'ombre de barbe rasée sur la mâchoire
        D.trait([(24.0, 18.6), (25.6, 21.0), (28.4, 22.2), (30.6, 22.4)], .9, A.c(peau, 2))
        for (x, y) in ((25.0, 18.2), (26.4, 20.0), (27.8, 21.0), (29.2, 21.6)):
            D.rect(x, y, x + .5, y + .5, A.c(barbe, -1))
        Bb = [(33.2, 16.9), (35.4, 17.0), (35.6, 18.2), (35.6, 20.6), (34.2, 22.4), (31.0, 22.8), (29.8, 21.6),
              (31.2, 20.4), (32.4, 19.2), (32.4, 17.8)]
        D.poly(Bb, A.peint(barbe, plus(lin(-.05, -.06, .45, 33, 19.6), relief(Bb, .5, 0, .25))))
        D.trait([(30.6, 21.6), (32.6, 21.8), (34.4, 20.6)], .3, A.c(barbe, -1))           # le reflet du bouc
        D.trait([(33.0, 17.3), (34.8, 17.3)], .3, A.c(barbe, -1))
    # la bande rouge : du sommet du crâne, par-dessus l'œil, jusqu'à la joue
    if tatou:
        D.trait([(24.8, 5.4), (28.4, 6.0), (31.0, 8.6), (32.4, 11.6), (32.6, 14.6), (32.0, 17.2)], 1.6, A.c(tatou, 2))
        D.trait([(25.0, 5.2), (28.4, 5.6), (31.2, 8.2)], .4, A.c(tatou, -1))
        D.trait([(33.2, 12.0), (33.4, 15.0), (32.8, 17.0)], .35, A.c(tatou, 1))
        D.poly([(31.6, 9.0), (33.8, 9.8), (32.2, 10.6)], A.c(tatou, 2))
    # l'œil enfoncé, le regard dur ; la paupière lourde
    cles = {'W': A.c(blanc, -1), 'w': A.c(blanc, 0), 'i': A.c(oeil, 0), 'r': A.c(oeil, 1), 'k': A.c(barbe, 0),
            'b': A.c(bouche, 0), 'l': A.c(bouche, 1), 'd': A.c(blanc, -1), 's': A.c(peau, 1)}
    cles.update({'K': A.c(barbe, 2), 'R': A.c(tatou, 1), 'q': A.c(tatou, 2)})
    D.motif(96, 59, 21, ["kK",
                         "kkkkK",
                         " kkkkkkkK",
                         "  qRkkkkkkk",
                         "  qqWWWiik",
                         "  qqsWWss",
                         "   qq"], cles)
    if rugit:
        D.motif(96, 65, 36, ["bbbbb",
                             "bddddb",
                             " blllb",
                             "  bbb"], cles)
    else:
        D.motif(96, 66, 37, ["bbbb", " ll"], cles)
