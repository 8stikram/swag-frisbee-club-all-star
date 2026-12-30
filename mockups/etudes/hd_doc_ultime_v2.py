# -*- coding: utf-8 -*-
# DR MARIEGGBOULER ULTIME v2 : le mélange des trois, où CHAQUE perso de la fusion se lit.
#   CHOPPER         : la tête de renne brune, le nez bleu, l'énorme chapeau rose à croix, les bois.
#   EGGMAN          : le ventre en œuf rouge à bande jaune et noire, la moustache géante, les lunettes, le sourire.
#   DR MARIO        : la blouse blanche ouverte, la chemise bleue et la cravate, le stéthoscope, le miroir, les pilules.
#   DOCTEUR MABOUL  : le plateau d'or et le patient rose au nez rouge, ses trous, les pinces au bout de leur fil.
# Des trois propositions : le corps et le canon à barillet de A, les pattes lourdes, les bras de chirurgien de C.
from hd_doc_ultime import *
import hd_doc_ultime as K
from hd_doc_ultime_c import bras as bras_c, seringue, scie
from hd_doc_ultime_a import jambe
RAMPES.update({'roux': ['#2c0c06', '#561c08', '#8a340c', '#ba5212', '#e0761e', '#f79c38', '#ffc672', '#ffecc0'],
               'poil': ['#1c0a08', '#3a1a10', '#5e3018', '#864c24', '#ae7036', '#d09a5a', '#eec894', '#fff0d2']})
TOILE = (560, 480, 246, 270)


def poils(ax, ay, bx, by, pas=3.4, f=.6):
    L = math.hypot(bx - ax, by - ay) or 1; c, s = (bx - ax) / L, (by - ay) / L
    def r(u, v):
        t, q = (u - ax) * c + (v - ay) * s, -(u - ax) * s + (v - ay) * c; w = (q + 1.4 * math.sin(t * .15)) / pas; h = h2(math.floor(w), 5)
        return (0, 0, -f if w % 1 < .3 and math.sin(t * .13 + h * 6.3) > -.3 else f * .6 if w % 1 > .8 and h > .4 else 0)
    return r


def plis(ang, pas=17):
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    return lambda u, v: (.5 * math.sin((u * c + v * s) / pas * 6.283) * c, .3 * math.sin((u * c + v * s) / pas * 6.283) * s, use(u, v)[2] * .5)


def tete_v2(S, x, y, k, z):
    P = lambda u, v: (x + u * k, y + v * k)
    S.calque = 'Machoire'; S.tube([(*P(0, 20), 13 * k), (*P(22, 31), 11 * k), (*P(42, 28), 8 * k)], z - 4, 'poil', dz=11 * k, relief=poils(*P(2, 18), *P(44, 24)))
    S.plaque([P(8, 17), P(48, 17), P(50, 29), P(36, 35), P(16, 33)], z + 3, 'acier', biseau=2 * k, dt=lambda u, v: -2.6)
    for i in range(6): S.plaque([P(11 + i * 6, 18), P(16.4 + i * 6, 18), P(16 + i * 6, 31 - i * .4), P(11.6 + i * 6, 31.4 - i * .4)], z + 6, 'blanc', biseau=1.6 * k)       # le grand sourire d'Eggman
    S.calque = 'Tete'
    S.boule(*P(0, 0), 25 * k, 23 * k, z, 'poil', dz=19 * k, relief=poils(*P(0, -20), *P(-8, 20)))
    S.tube([(*P(12, 2), 16 * k), (*P(30, 5), 14 * k), (*P(44, 5), 12 * k)], z + 4, 'poil', dz=14 * k, relief=poils(*P(12, 2), *P(44, 5)), dt=lambda u, v: 1.7)
    S.plaque([P(-14, -8), P(-26, -16), P(-44, -12), P(-38, 0), P(-20, 4)], z + 6, 'poil', biseau=4 * k, relief=poils(*P(-14, -4), *P(-44, -8))); S.plaque([P(-20, -6), P(-28, -11), P(-38, -9), P(-34, -2), P(-22, 0)], z + 9, 'rose', biseau=2 * k)
    S.tube([(*P(-18, -7), 2.4 * k), (*P(4, -7), 2.6 * k), (*P(12, -6), 2.4 * k)], z + 22 * k, 'acier'); S.disque_lum(*P(16, -4), 12.6 * k, 11.6 * k, z + 23 * k, 'acier', .34); S.disque_lum(*P(16, -4), 10.4 * k, 9.4 * k, z + 24 * k, 'bleu', lambda u, v: clamp(.1 + .5 * ((v - P(0, -4)[1]) / (9 * k)) * .5 + .12, .06, .5))   # les lunettes
    S.flamme([P(10, -5.6), P(23, -1.6), P(21, 2.6), P(12, 1.4)], z + 25 * k, 'rouge', lambda u, v: clamp(1.05 - abs(u - P(17, 0)[0]) * .09 / k, .5, 1)); S.ligne([P(9, -9), P(13, -11.6)], 'blanc', 1, None, 1.6)
    S.plaque([P(0, -18), P(18, -16), P(32, -7), P(29, -3), P(14, -10), P(-2, -12)], z + 26 * k, 'poil', biseau=3 * k, dt=lambda u, v: -1.6)                                                      # le sourcil
    S.boule(*P(56, 1), 12.6 * k, 11.6 * k, z + 18 * k, 'bleu', dz=10 * k, spec=1); S.disque_lum(*P(52, -4), 3.4 * k, 2.6 * k, z + 34 * k, 'blanc', 1)                                          # le nez bleu
    S.calque = 'Moustache'                                                                                                                                                                  # la moustache d'Eggman
    M = P(48, 12)
    for sg, tips in ((-1, ((-46, 20, 7), (-50, 9, 8), (-41, -1, 6.4))), (1, ((30, 20, 6.4), (36, 10, 7.4), (32, 1, 6)))):
        for i, (u, v, r) in enumerate(tips):
            q = (M[0] + u * k, M[1] + v * k); m = (M[0] + u * k * .5, M[1] + (v * .5 + 5 - i * 4) * k); S.tube([(M[0] + sg * 3, M[1], r * .9 * k), (*m, r * k), ((m[0] + q[0] * 2) / 3, (m[1] + q[1] * 2) / 3, r * .55 * k), (*q, .8)], z + 26 * k + i * 2, 'roux', dz=9 * k, relief=poils(*M, *q, 3, .9))
    return P


def chapeau(S, x, y, k, z):
    """Le chapeau de Chopper, en tôle peinte : large bord, calotte haute, la croix blanche, le miroir de docteur."""
    P = lambda u, v: (x + u * k, y + v * k)
    S.calque = 'Chapeau'
    S.tube([(*P(0, -30), 32 * k), (*P(-1, -38), 35 * k), (*P(-2, -44), 34 * k)], z, 'rose', dz=26 * k, relief=lambda u, v: (.16 * math.sin((u - x) * .3 / k), 0, use(u, v)[2] * .7))
    S.tube([(*P(-46, 3), 6 * k), (*P(-26, -3), 9 * k), (*P(4, -4), 10 * k), (*P(34, -4), 9 * k), (*P(52, 2), 6 * k)], z + 18 * k, 'rose', dz=9 * k, relief=use)
    S.tube([(*P(-33, -13), 3 * k), (*P(0, -11), 3.4 * k), (*P(33, -13), 3 * k)], z + 26 * k, 'rose', dt=lambda u, v: -2.4)
    for a, b in (((-24, -58), (6, -24)), ((6, -58), (-24, -24))): S.tube([(*P(*a), 5.4 * k), (*P(*b), 5.4 * k)], z + 30 * k, 'blanc', dz=5, relief=use)
    S.boule(*P(24, -20), 12 * k, 13 * k, z + 27 * k, 'acier', dz=6, spec=.6); S.disque_lum(*P(24.6, -20), 9 * k, 10 * k, z + 38 * k, 'blanc', lambda u, v: clamp(.55 + .45 * math.sin((u - x) * .25 - (v - y) * .2), .4, 1)); S.disque_lum(*P(24.6, -20), 2.6 * k, 3 * k, z + 39 * k, 'acier', .03)
    rivets(S, [P(u, -4 + abs(u) * .06) for u in (-34, -20, -6, 8, 22, 36)], z + 30 * k, 'or', 1.9)


def bras2(S, nom, e, c, m, z, k):
    """Un bras de chirurgien en deux calques (haut, avant), pour plier au coude."""
    S.calque = nom + ' haut'; S.tube([(*e, 8 * k), (*c, 6.6 * k)], z, 'blanc', dz=7 * k, relief=use)
    S.calque = nom + ' avant'; S.tube([(*c, 6.6 * k), (*m, 5.4 * k)], z + 2, 'acier', dz=6 * k, anneaux=7, relief=use); rotule(S, *c, 9 * k, z + 8 * k, 'or')


def dessin(sans=()):
    S = neuf(sans, TOILE); S.volants = {'Moustache', 'Bras proche', 'Canon', 'Seringue haut', 'Seringue avant', 'Seringue', 'Tete', 'Machoire', 'Chapeau', 'Verriere', 'Pan proche'}
    S.calque = 'Bois lointain'; bois(S, 84, -138, 1, 1.0, -60, True, 'poil')
    bras2(S, 'Scie', (-10, -8), (-84, -50), (-104, -104), -58, 1.06); S.calque = 'Scie'; scie(S, (-108, -114), 1.14, -50)
    bras2(S, 'Seringue', (104, 10), (160, 20), (178, 64), -40, 1.0); S.calque = 'Seringue'; seringue(S, (184, 76), 66, .96, -36)
    S.calque = 'Pince haut'; S.tube([(118, -18, 13), (146, -8, 12)], -30, 'blanc', dz=11, relief=plis(20)); S.calque = 'Pince avant'; S.tube([(146, -8, 11), (176, -48, 12)], -26, 'blanc', dz=11, relief=plis(60)); S.tube([(168, -38, 13), (176, -48, 13)], -18, 'acier', dz=10); rotule(S, 146, -8, 11, -14, 'or'); pince(S, 182, -58, -56, 1.0, -22, 2)
    # le fil du Docteur Maboul, des pinces au plateau
    R_ = [(176, -46), (196, -10), (176, 30), (140, 40), (118, 30)]; S.tube([(*p, 2) for p in R_], -24, 'rouge', spec=.4)
    S.calque = 'Pan lointain'; S.plaque([(96, 60), (128, 40), (142, 100), (150, 160), (126, 152), (116, 164), (98, 140)], -46, 'blanc', biseau=6, relief=plis(8, 15), dt=lambda u, v: -1.2)
    jambe(S, ('Cuisse lointaine', 'Jambe lointaine'), (80, 104), (102, 142), (106, 200), -30, 1.04); jambe(S, ('Cuisse proche', 'Jambe proche'), (16, 106), (-8, 146), (-16, 200), 4, 1.16)
    # l'œuf rouge
    S.calque = 'Corps'; S.boule(48, 42, 84, 82, 0, 'rouge', dz=54, relief=use)
    S.plaque([(0, -30), (100, -30), (92, 2), (8, 4)], 40, 'bleu', biseau=3, relief=plis(80, 12)); S.plaque([(56, -30), (70, -30), (68, -20), (76, 8), (64, 18), (54, 8), (59, -20)], 46, 'rouge', biseau=3, relief=use, dt=lambda u, v: .8)
    for i in range(15):                                                                                                      # la bande jaune et noire
        a, b = math.pi * (1 - i / 15), math.pi * (1 - (i + 1) / 15); f = lambda t, r: (48 + (81 - r * .1) * math.cos(t), 62 + r + 17 * math.sin(t)); S.plaque([f(a, 0), f(b, 0), f(b - .05, 15), f(a - .05, 15)], 50, 'or' if i % 2 else 'acier', biseau=2, dt=None if i % 2 else lambda u, v: -1.4)
    plateau(S, 70, 36, 1.08, 58); S.disque_lum(70, 36 - 17 * 1.08, 4.6, 4.2, 92, 'rouge', lambda u, v: clamp(1.1 - math.hypot(u - 69, v - 17) / 7, .4, 1))
    S.calque = 'Cou'; S.tube([(54, -28, 26), (62, -56, 22)], 20, 'acier', dz=18, anneaux=8, relief=use)
    # la blouse, ouverte
    S.calque = 'Blouse'
    S.plaque([(10, -40), (26, -28), (8, 10), (6, 60), (-4, 112), (-24, 118), (-48, 112), (-46, 90), (-44, 20), (-26, -26)], 54, 'blanc', biseau=9, relief=plis(12, 19)); S.plaque([(98, -38), (110, -28), (128, 6), (134, 60), (128, 108), (120, 92), (120, 30), (106, -4)], 54, 'blanc', biseau=7, relief=plis(172, 17))
    S.calque = 'Pan proche'; S.plaque([(-48, 90), (0, 90), (-6, 164), (-18, 150), (-32, 170), (-52, 148)], 48, 'blanc', biseau=7, relief=plis(12, 19)); S.calque = 'Blouse'
    S.plaque([(8, -42), (34, -30), (46, 2), (30, -4), (28, 8), (6, -18)], 66, 'blanc', biseau=4, dt=lambda u, v: .4); S.plaque([(98, -42), (82, -28), (76, -2), (90, -6), (94, 6), (110, -18)], 66, 'blanc', biseau=4)
    for i in range(3): S.disque_lum(-2, 22 + i * 18, 4.2, 4.2, 74, ('rouge', 'or', 'bleu')[i], lambda u, v, y=22 + i * 18: clamp(1 - math.hypot(u + 3, v - y + 1.6) / 8, .35, 1))
    S.plaque([(-34, 74), (-6, 78), (-8, 104), (-34, 100)], 66, 'blanc', biseau=3); S.plaque([(-25, 82), (-19, 82), (-19, 87), (-14, 88), (-14, 94), (-19, 93), (-19, 99), (-25, 98), (-25, 93), (-30, 92), (-30, 86), (-25, 87)], 70, 'rouge', biseau=1.5)
    S.tube([(22, -40, 4), (18, -10, 4), (34, 14, 4), (46, 4, 4)], 80, 'acier', spec=.8); S.tube([(98, -40, 4), (104, -10, 4), (92, 12, 4)], 80, 'acier', spec=.8); S.boule(94, 18, 10, 10, 84, 'acier', dz=6, spec=.7); S.disque_lum(94, 18, 6, 6, 92, 'blanc', .95)                          # le stéthoscope
    tete_v2(S, 66, -82, 1.36, 60)
    chapeau(S, 60, -112, 1.12, 78)
    S.calque = 'Verriere'; pilote(S, 58, -212, .98, 70)
    S.calque = 'Bois proche'; bois(S, 28, -132, -1, 1.12, 70, True, 'poil')
    S.calque = 'Bras proche'; S.tube([(-32, -18, 24), (-44, 24, 22), (-54, 66, 19)], 76, 'blanc', dz=18, relief=plis(70, 16)); S.tube([(-74, 60, 6), (-54, 69, 7), (-34, 63, 6)], 96, 'blanc', dt=lambda u, v: .6); capsule(S, (-50, -8), (-26, -10), 6.4, 100, 'rouge', 'or')
    S.calque = 'Canon'; S.boule(-50, 100, 32, 30, 84, 'acier', dz=22, relief=use)
    for i, (p, q) in enumerate((('rouge', 'blanc'), ('or', 'blanc'), ('bleu', 'blanc'), ('rouge', 'or'), ('or', 'bleu'), ('bleu', 'rouge'))): a = i * 1.047 + .4; capsule(S, (-50 + 21 * math.cos(a) - 4, 100 + 18 * math.sin(a) - 3), (-50 + 21 * math.cos(a) + 4, 100 + 18 * math.sin(a) + 3), 6.4, 108, p, q)
    S.boule(-50, 100, 9, 9, 114, 'or', dz=6, spec=.8); canon(S, -22, 114, -3, 156, 18, 96, 'blanc', ('or', 'rouge'), 3)
    # la lumière : contre-jour violet froid à gauche, éclat chaud sous le nez bleu
    for i, m in enumerate(S.M):
        if m in ('blanc', 'rouge', 'poil') and S.E[i] is None:
            N = S.N[i]; v = i // S.W - S.oy
            if N[1] > .55 and N[2] < .62: S.T[i] += .9                                                                    # reflet du sol
            if v > 96 and m == 'blanc': S.T[i] -= .012 * (v - 96)
    return S.rendu(doux=(2, .22, ('blanc', 'acier', 'rose', 'poil', 'rouge')))
