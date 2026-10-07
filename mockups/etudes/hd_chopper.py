# -*- coding: utf-8 -*-
# CHOPPER (Roadhog, Overwatch) en 64x80 (07/10/2026), d'après son sprite et
# ses visuels : le colosse de Junkertown. Il REMPLIT le gabarit là où les
# autres en occupent la moitié : c'est la masse qui le distingue.
#   - le masque à gaz : caoutchouc sombre, verres ronds, groin saillant, deux
#     filtres jaunes ; une touffe de cheveux décolorés au sommet ;
#   - le pneu en travers du dos, la bonbonne jaune derrière l'épaule ;
#   - l'épaulière à pointes, le mini-gilet de cuir à sangles ;
#   - l'énorme ventre nu, tatoué d'orange ; les brassards d'acier cloutés ;
#   - le treillis, les bottes ; le CROCHET au bout de sa chaîne.
# D'après son image (07/10) : les verres SOMBRES cerclés de métal, la crête
# blanche nouée qui monte haut, les pointes d'acier sur le pneu, la plaque
# ROADR8GE à la ceinture.
# Trois poses du même design :
#   A · le crochet qui pend : planté, le crochet au bout de la chaîne ;
#   B · il fait tournoyer le crochet au-dessus de sa tête ;
#   C · il respire : la bonbonne portée au masque (« Take a Breather »).
import math
from hd_formes import Dessin, ton, rotation, ellipse_pts, membre, direction, rendre

PEAU = ('#f2c4a0', '#d9a17c', '#ad7452', '#7e4e34', '#3e2416')
ACIER = ('#ffffff', '#c8ccd4', '#9aa0aa', '#6a707c', '#30343c')
MAT = {
    'pneu':   ton('#4a4a52', '#2a2a30', '#1e1e22', '#141418', '#050506', groupe='pneu'),
    'bonb':   ton('#fff0a0', '#e8c23a', '#c8a028', '#a08320', '#4a3a08', groupe='bonbonne'),
    'brasB':  ton(*PEAU, groupe='brasB'),
    'jambeB': ton('#64749a', '#42506a', '#344058', '#2a3345', '#121824', groupe='jambeB'),
    'jambeA': ton('#64749a', '#42506a', '#344058', '#2a3345', '#121824', groupe='jambeA'),
    'botte':  ton('#4a3c36', '#2b2320', '#201a17', '#15100e', '#060404', groupe='botte'),
    'corps':  ton(*PEAU, seuils=(.24, .58, .86), groupe='corps'),
    'tatou':  ton('#f4a060', '#e0762c', '#a84a12', '#6e2c06', '#3a1402', separe=False),
    'gilet':  ton('#6a5642', '#3f342a', '#2e251d', '#241c15', '#0e0a07', groupe='gilet'),
    'sangle': ton('#3a3a40', '#1c1c20', '#141416', '#0c0c0e', '#040405', groupe='gilet'),
    'acier':  ton(*ACIER, groupe='acier'),
    'masque': ton('#6a6a74', '#4a4a52', '#38383e', '#2e2e34', '#141418', seuils=(.26, .58, .84), groupe='masque'),
    'verre':  ton('#8a94a4', '#2a2e36', '#1e2128', '#14161c', '#06070a', separe=False),
    'filtre': ton('#fff0a0', '#e8c23a', '#c8a028', '#a08320', '#4a3a08', separe=False),
    'cheveux': ton('#fffbe8', '#e8e0c8', '#c8bfa2', '#b9ae90', '#5e5640', separe=False),
    'brasA':  ton(*PEAU, groupe='brasA'),
    'chaine': ton(*ACIER, separe=False),
}

# Ses proportions (son image) : une PETITE tête enfoncée entre les épaules,
# un ventre énorme, des bras épais comme des cuisses, des jambes courtes et
# très écartées.
EPAULE = {'A': (12.4, 26.0), 'B': (37.6, 25.6)}
HANCHE = {'A': (18.0, 47.0), 'B': (31.8, 47.0)}
K_TETE, Y_TETE = .84, 4.6        # la tête, réduite et descendue entre les épaules

POSES = {
    'crochet': dict(brasA=[(8.6, 33.8), (9.4, 41.6)], brasB=[(41.2, 33.4), (40.8, 41.2)],
                    jambeA=[(16.0, 52.2), (15.6, 56.8)], jambeB=[(33.8, 52.2), (34.4, 56.8)], crochet='pend'),
    'tournoie': dict(brasA=[(8.4, 33.6), (9.6, 41.4)], brasB=[(41.6, 18.6), (38.4, 11.6)],
                     jambeA=[(15.4, 52.2), (14.6, 56.8)], jambeB=[(34.4, 52.2), (35.4, 56.8)], crochet='tourne'),
    'bonbonne': dict(brasA=[(17.4, 34.4), (25.6, 25.6)], brasB=[(41.2, 33.4), (40.8, 41.2)],
                     jambeA=[(16.0, 52.2), (15.8, 56.8)], jambeB=[(33.8, 52.2), (34.4, 56.8)], crochet='pendB'),
}


def chaine(D, pts, pas=1.6):
    """Des maillons d'acier le long d'une ligne brisée."""
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(bx - ax, by - ay) / pas))
        for k in range(n):
            t = k / n
            D.ellipse(ax + (bx - ax) * t, ay + (by - ay) * t, .8, .8, 'chaine' if k % 2 else 'chaine:deep')


def crochet(D, x, y, ang):
    """Le crochet : une tige épaisse qui se recourbe en J, pointe vers le haut."""
    a = math.radians(ang)
    ux, uy = math.cos(a), math.sin(a)
    vx, vy = -uy, ux
    k = 1.4
    pts = [(x, y), (x + ux * 2.6 * k, y + uy * 2.6 * k), (x + (ux * 4.2 + vx * .8) * k, y + (uy * 4.2 + vy * .8) * k),
           (x + (ux * 4.4 + vx * 2.6) * k, y + (uy * 4.4 + vy * 2.6) * k), (x + (ux * 3.0 + vx * 3.6) * k, y + (uy * 3.0 + vy * 3.6) * k)]
    D.trait(pts, 1.7, 'acier')


def dessin(nom='crochet'):
    P = POSES[nom]
    D = Dessin(MAT)

    def bras(cote, m):
        pts = [EPAULE[cote]] + P['bras' + cote]
        membre(D, pts, (7.2, 6.6), m)
        (ex, ey), (hx, hy) = pts[1], pts[2]
        a = direction(pts[1], pts[2])
        # le brassard d'acier clouté sur l'avant-bras
        D.trait([(ex + (hx - ex) * .35, ey + (hy - ey) * .35), (ex + (hx - ex) * .8, ey + (hy - ey) * .8)], 6.9, 'acier')
        D.ellipse(hx + math.cos(a) * 1.4, hy + math.sin(a) * 1.4, 3.2, 3.0, m)     # le gros poing
        return hx + math.cos(a) * 1.6, hy + math.sin(a) * 1.6

    # ---- le pneu en travers du dos, la bonbonne derrière l'épaule lointaine
    D.calque('Pneu', 'Dos')
    D.poly(ellipse_pts(11.0, 33.0, 5.4, 10.2), 'pneu')
    for y in range(25, 42, 3): D.trait([(6.4, y), (8.0, y + 1.2)], .5, 'pneu:shade')
    for sx, sy in ((8.4, 22.6), (5.2, 27.6), (5.0, 35.0), (6.6, 41.6)):        # ses pointes d'acier
        D.poly([(sx + .9, sy + 1.0), (sx - 1.6, sy - 1.6), (sx + 1.4, sy - .2)], 'acier')
    D.calque('Bonbonne', 'Dos')
    D.trait([(38.8, 14.6), (39.6, 22.0)], 4.6, 'bonb')
    D.ellipse(38.8, 14.2, 1.6, 1.0, 'acier')
    # ---- le bras lointain, derrière le corps (sauf s'il tournoie en l'air)
    mainB = None
    D.calque('Bras lointain', 'Bras')
    if nom != 'tournoie': mainB = bras('B', 'brasB')
    # ---- les jambes : treillis large, bottes
    for cote, m in (('B', 'jambeB'), ('A', 'jambeA')):
        D.calque('Jambe ' + ('lointaine' if cote == 'B' else 'proche'), 'Jambes')
        pts = [HANCHE[cote]] + P['jambe' + cote]
        x, y = membre(D, pts, (9.0, 8.2), m)
        D.trait([(pts[1][0] - 2.0, pts[1][1] - 3.4), (pts[1][0] + 1.4, pts[1][1] - 3.0)], .5, m + ':deep')   # la poche
        D.calque('Botte ' + ('lointaine' if cote == 'B' else 'proche'), 'Jambes')
        D.poly([(x - 3.8, y - 1.0), (x + 2.6, y - 1.2), (x + 5.2, y + .8), (x + 5.6, 59.9), (x - 4.2, 59.9)], 'botte')
    # ---- le corps : des épaules larges comme une armoire, l'énorme ventre
    D.calque('Corps', 'Corps')
    D.poly([(12.4, 25.0), (18.0, 20.0), (32.2, 19.8), (37.6, 24.6), (38.4, 30.6), (36.8, 35.0), (16.4, 35.2),
            (11.8, 30.8)], 'corps')
    D.poly(ellipse_pts(25.2, 39.6, 12.8, 9.8), 'corps')
    # le tatouage orange sur le ventre : une tête de cochon stylisée
    D.calque('Tatouage', 'Corps')
    D.poly(ellipse_pts(25.8, 38.2, 5.4, 4.2), 'tatou')
    D.poly([(21.2, 35.0), (22.4, 31.8), (24.0, 34.4)], 'tatou')                  # les oreilles
    D.poly([(27.6, 34.4), (29.2, 31.8), (30.4, 35.0)], 'tatou')
    D.poly(ellipse_pts(26.2, 39.8, 2.2, 1.5), 'corps:shade')                    # le groin, en réserve
    D.ellipse(25.4, 39.8, .35, .4, 'tatou:deep'); D.ellipse(27.0, 39.8, .35, .4, 'tatou:deep')
    D.ellipse(23.6, 36.8, .5, .5, 'tatou:deep'); D.ellipse(28.4, 36.8, .5, .5, 'tatou:deep')
    # ---- le mini-gilet de cuir et ses sangles ; la ceinture et sa plaque
    D.calque('Gilet', 'Corps')
    D.poly([(13.0, 25.2), (18.4, 21.8), (21.0, 22.2), (19.4, 30.4), (15.6, 33.0), (12.4, 30.2)], 'gilet')
    D.poly([(30.4, 22.0), (33.6, 21.8), (37.8, 25.0), (38.0, 30.0), (35.0, 32.4), (31.6, 29.2)], 'gilet')
    D.trait([(19.6, 22.6), (31.6, 30.8)], 1.2, 'sangle')
    D.trait([(30.4, 22.6), (19.4, 30.8)], 1.2, 'sangle')
    D.ellipse(25.4, 26.8, 1.2, 1.2, 'acier')
    D.calque('Ceinture', 'Corps')
    D.poly([(14.0, 47.0), (36.6, 47.0), (36.0, 49.2), (14.6, 49.2)], 'sangle')
    D.poly([(21.6, 46.6), (29.6, 46.6), (29.6, 50.0), (21.6, 50.0)], 'acier')        # la plaque ROADR8GE
    D.trait([(22.6, 48.4), (28.6, 48.4)], .45, 'sangle')
    # ---- la tête : le masque à gaz, PETIT sur ce corps, enfoncé entre les épaules
    M = lambda x, y: (26.6 + (x - 26.6) * K_TETE, 15.0 + (y - 15.0) * K_TETE + Y_TETE)
    Ml = lambda pts: [M(*p) for p in pts]
    Me = lambda cx, cy, rx, ry: Ml(ellipse_pts(cx, cy, rx, ry))
    D.calque('Masque', 'Tête')
    D.poly(Me(26.6, 15.0, 6.2, 6.6), 'masque')
    D.poly(Ml([(22.0, 19.0), (31.6, 18.4), (30.6, 22.6), (23.6, 22.8)]), 'masque')
    D.calque('Groin', 'Tête')
    D.poly(Me(31.4, 19.0, 2.8, 2.4), 'masque')                                   # le groin saillant
    D.poly(Me(32.0, 18.8, 1.5, 1.2), 'masque:deep')
    for fx, fy in ((22.2, 20.0), (34.6, 20.4)):
        D.poly(Me(fx, fy, 1.5, 1.9), 'filtre')                                   # les filtres jaunes
    D.calque('Verres', 'Tête')
    for vx, vy in ((24.6, 14.6), (30.0, 14.4)):
        D.poly(Me(vx, vy, 2.4, 2.4), 'acier')                                    # le cerclage de métal
        D.poly(Me(vx, vy, 1.6, 1.6), 'verre')                                    # le verre sombre
        D.ellipse(*M(vx - .5, vy - .5), .45, .45, 'verre:hi')
    D.calque('Cheveux', 'Tête')
    D.poly(Ml([(24.2, 9.4), (25.0, 4.0), (26.4, 6.6), (27.6, 1.6), (28.6, 5.8), (30.0, 3.4), (29.8, 9.2)]), 'cheveux')
    D.trait(Ml([(27.0, 6.8), (28.2, 6.8)]), .5, 'gilet')                       # le lien de la crête
    # ---- l'épaulière à pointes, sur l'épaule proche
    D.calque('Épaulière', 'Bras')
    D.poly(ellipse_pts(14.8, 24.6, 4.4, 3.0), 'gilet')
    for px_, py_ in ((11.8, 22.4), (14.6, 21.4), (17.4, 22.0)):
        D.poly([(px_ - .8, py_ + .8), (px_, py_ - 2.0), (px_ + .8, py_ + .8)], 'acier')
    # ---- le bras proche, devant
    D.calque('Bras proche', 'Bras')
    mainA = bras('A', 'brasA')
    if nom == 'tournoie':
        D.calque('Bras lointain', 'Bras')
        mainB = bras('B', 'brasB')
    # ---- le crochet et sa chaîne
    D.calque('Crochet', 'Crochet')
    if P['crochet'] == 'pend':
        hx, hy = mainA
        chaine(D, [(hx, hy), (hx - .6, hy + 5.0), (hx + .2, hy + 9.6)])
        crochet(D, hx + .2, hy + 9.8, 90)
    elif P['crochet'] == 'pendB':
        hx, hy = mainB
        chaine(D, [(hx, hy), (hx + .6, hy + 5.0), (hx + .2, hy + 9.4)])
        crochet(D, hx + .2, hy + 9.6, 90)
        # la petite bonbonne portée au groin, dans la main proche
        D.calque('Bonbonne', 'Dos')
        ax, ay = mainA
        D.trait([(ax - .4, ay + .6), (ax + 3.4, ay - 2.4)], 2.4, 'bonb')
    else:
        hx, hy = mainB
        arc = [(hx, hy), (hx - 4.0, hy - 4.2), (hx - 10.0, hy - 6.4), (hx - 16.0, hy - 5.0), (hx - 19.6, hy - 1.2)]
        chaine(D, arc)
        crochet(D, arc[-1][0], arc[-1][1], 120)
    return D


PARTIES = ['Dos', 'Jambes', 'Corps', 'Tête', 'Bras', 'Crochet']


def rendu(nom='crochet'):
    return rendre(dessin(nom), PARTIES)


def tous():
    return {'chopper:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
