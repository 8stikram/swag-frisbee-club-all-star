# -*- coding: utf-8 -*-
# Outils communs aux persos HD dessinés en formes (moteur hd_design) avec
# trois poses : Isaac, Chopper, Yoshi, Flowser-Two (07/10/2026).
# Repère : 48 x 60 unités (x vers la droite, y vers le bas), le sol en y = 60 ;
# rendu en 64 x 80, contour « façon Jingle » comme le reste du roster.
import math
from hd_design import Dessin


def ton(hi, base, shade, deep, out, **k):
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out}; d.update(k); return d


def rotation(pivot, ang, dx=0, dy=0):
    """Une rotation (degrés, + = sens horaire à l'écran) autour de pivot, puis un décalage."""
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    def T(p):
        x, y = p[0] - pivot[0], p[1] - pivot[1]
        return (pivot[0] + x * c - y * s + dx, pivot[1] + x * s + y * c + dy)
    return T


def ellipse_pts(cx, cy, rx, ry, n=28):
    return [(cx + rx * math.cos(2 * math.pi * k / n), cy + ry * math.sin(2 * math.pi * k / n)) for k in range(n)]


def membre(D, pts, eps, mat):
    """Un membre en segments : pts = articulations, eps = épaisseur de chaque segment."""
    for i in range(len(pts) - 1):
        D.trait([pts[i], pts[i + 1]], eps[min(i, len(eps) - 1)], mat)
    return pts[-1]


def direction(a, b):
    return math.atan2(b[1] - a[1], b[0] - a[0])


def rendre(D, parties, L=64, H=80, contour='jingle'):
    G = D.rendre(L, H, contour=contour, interdites=L // 16)
    rows, pal = D.lignes(G)
    calques, carte = D.calques(G, parties)
    return {'rows': rows, 'pal': pal, 'calques': calques, 'carte': carte}
