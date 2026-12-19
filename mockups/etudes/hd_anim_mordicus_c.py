# -*- coding: utf-8 -*-
# MORDICUS, version C « améliorée » — VRAI REDESSIN (19/12/2026, paquet 1 des
# boss, v2) : le même ratel mutant voûté gavé de Shimmer (bosse d'épaules,
# grande bande gris-blanc, veines violettes, bave verte, grandes griffes),
# redessiné en formes avec la lumière de la forme ultime du capitaine ; mêmes
# repères, mêmes pièces, mêmes animations (hd_anim_mordicus.py) :
#   - des MASSES de muscles (trapèzes, épaule ronde, poitrail, avant-bras
#     épais) sous un pelage sombre, éclairées en haut à gauche ;
#   - la bande du ratel en GROSSES MÈCHES hérissées qui se chevauchent, chacune
#     éclairée sur son bord haut, la racine dans l'ombre ;
#   - le Shimmer : veines qui luisent avec un halo, nœuds vifs ;
#   - des griffes en croc d'ivoire poli, la base sombre, le reflet ;
#   - la TÊTE redessinée : crâne plat de ratel, arcade lourde, l'œil en fente
#     qui brûle de violet, le museau busqué, la truffe luisante, les babines
#     retroussées sur les crocs, la bave acide en filets (et la gueule grande
#     ouverte pour son visage d'attaque).
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_mordicus import *          # pièces, poses, animations : les siennes
import hd_anim_mordicus as O
import hd_mordicus as HM
import hd_bestiaire as B
import hd_boss_c as BC
import hd_ombres_outils as OO
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, ovale, fuseau, reflet, clamp, L2
from hd_formes import Dessin, ellipse_pts
from hd_bestiaire import Repere, echelle

MOI = sys.modules[__name__]
CLE = 'mordicus_c:64x80:garde'
NOM_JS, SORTIE = 'MORDICUS_C_HD', 'mordicus_c-hd-anim.donnees.js'
S = 64 / 48

RAMPES = {
    'four': ['#0e0b18', '#1c1730', '#2a2442', '#3a3356', '#4d456c', '#665d88', '#8a82ac'],
    'bande': ['#2e2a44', '#5a5678', '#8a86a8', '#b4b0cc', '#dcdaea', '#ffffff'],
    'ivoire': ['#4a3a2a', '#7a6446', '#ae9670', '#d8c49a', '#f4e8c8', '#fffdf2'],
    'veine': ['#2a1048', '#5a1e96', '#9a3ae0', '#c45cff', '#f4ccff'],
    'bave': ['#0e4008', '#2e8a1a', '#5cc82a', '#a2f04c', '#eaffb4'],
    'gueule': ['#1a040c', '#3e0a1c', '#6c1432', '#a42c4c'],
    'langue': ['#7c2244', '#b43a62', '#e05a82', '#ff9ab4'],
    'dent': ['#6a6050', '#c4bca4', '#ece6d4', '#ffffff'],
    'truffe': ['#06040a', '#1a1622', '#3a3448', '#8a84a0'],
}
FAM = {}
for nom, base, sep in (('corps', 'four', True), ('pec', 'four', False), ('brasA', 'four', True), ('brasB', 'four', True),
                       ('jambeA', 'four', True), ('jambeB', 'four', True), ('tete', 'four', True), ('oreille', 'four', True),
                       ('meche', 'bande', True), ('casque', 'bande', True), ('griffeA', 'ivoire', True),
                       ('griffeB', 'ivoire', True), ('ongle', 'ivoire', True), ('veine', 'veine', False),
                       ('oeil', 'veine', False), ('bave', 'bave', False), ('gueule', 'gueule', False),
                       ('langue', 'langue', False), ('dents', 'dent', False), ('truffe', 'truffe', True)):
    FAM[nom] = (RAMPES[base], 'corps' if nom == 'pec' else nom, sep)
KIT = OO.Kit(S, FAM)
MAT, c = KIT.MAT, KIT.c


HAUSSE = {'corps': .2, 'pec': .2, 'brasA': .2, 'brasB': .2, 'jambeA': .2, 'jambeB': .2, 'tete': .22, 'oreille': .2,
          'griffeA': .25, 'griffeB': .2, 'ongle': .25, 'meche': .3, 'casque': .28}


HAUT = ('corps', 'pec', 'brasA', 'brasB', 'tete')


def peint(nom, lum, **k):
    k.setdefault('trame', 5.0)
    h = HAUSSE.get(nom, 0)
    if nom in HAUT:             # la lumière du haut qui accroche le dessus des masses (épaules, dos)
        return KIT.peint(nom, lambda u, v: lum(u, v) + h + .16 * clamp((36.0 - v) / 10.0) * clamp((lum(u, v) - .25) * 3), **k)
    return KIT.peint(nom, (lambda u, v: lum(u, v) + h) if h else lum, **k)


def masse(D, cx, cy, rx, ry, nom, k=1.0, amb=.26, dif=.7, ang=0):
    P = ovale(cx, cy, rx, ry, ang)
    f = sphere(cx - rx * .15, cy - ry * .2, rx * 1.15, ry * 1.15, amb, dif, .12, 14)
    D.poly(P, peint(nom, lambda u, v: k * f(u, v)))


def membre(D, a, b, w0, w1, nom, k=1.0, amb=.24, dif=.72):
    P = fuseau([(a[0], a[1], w0), (b[0], b[1], w1)])
    f = cylindre(a, b, (w0 + w1) / 4, amb, dif, .15, 10)
    D.poly(P, peint(nom, lambda u, v: k * f(u, v)))


def meches_poil(D, liste, nom, k_haut=5, k_bas=2):
    for (x, y, dx, dy) in liste:
        D.trait([(x, y), (x + dx, y + dy)], .45, c(nom, k_bas))
        D.trait([(x - .45, y - .3), (x + dx * .8 - .45, y + dy * .8 - .3)], .35, c(nom, k_haut))


def veines(D, chemins, fort=1):
    for pts in chemins:
        D.trait(pts, 1.6, c('veine', 0 if fort < 1 else 1))
    for pts in chemins:
        D.trait(pts, .75, c('veine', 3))
    for pts in chemins:
        x, y = pts[len(pts) // 2]
        D.rect(x - .35, y - .35, x + .35, y + .35, c('veine', 4))


def crochet(D, x, y, ang, L, w, courbe, nom):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux
    g, d = [], []
    for i in range(9):
        t = i / 8
        cx, cy = x + ux * L * t + nx * courbe * t * t * L, y + uy * L * t + ny * courbe * t * t * L
        r = w / 2 * (1 - .62 * t)
        g.append((cx + nx * r, cy + ny * r)); d.append((cx - nx * r, cy - ny * r))
    P = g + d[::-1]
    D.poly(P, peint(nom, plus(relief(P, .7, .5, .45, .3), lin(ux * -.05, uy * -.05, 0, x, y))))
    D.trait([(x, y), (x + ux * L * .35, y + uy * L * .35)], .5, c(nom, 1))          # la base dans l'ombre


def griffes(D, x, y, ecart, nom, longueur):
    for i in range(3):
        crochet(D, x - ecart * 1.2 + ecart * 1.2 * i, y - .4 + .5 * abs(i - 1), 84 - 26 * i,
                longueur + .6 * (1 - abs(i - 1)), 2.9, -.34, nom)


# ---------------------------------------------------------------------------
def bras_lointain(D):
    (e, co, m) = HM.BRAS['B']
    membre(D, e, co, 6.6, 6.0, 'brasB', .82)
    membre(D, co, m, 6.2, 5.0, 'brasB', .82)
    masse(D, co[0] - .2, co[1] + 2.2, 2.8, 3.4, 'brasB', .8)                  # l'avant-bras gonflé
    D.poly(ellipse_pts(37.6, 45.2, 3.2, 2.7), peint('brasB', sphere(37.0, 44.6, 3.4, 3.0, .1, .7)))
    griffes(D, 37.2, 46.4, 2.0, 'griffeB', 5.6)
    meches_poil(D, [(33.2, 31.2, 1.2, 1.8), (35.2, 36.4, .8, 1.8)], 'brasB', 4, 1)
    veines(D, [[(35.0, 37.0), (36.4, 39.6), (36.0, 42.2)]], .5)


def jambe(D, pts, nom, x_pied, k):
    (h, g, ch) = pts
    membre(D, h, g, 7.4, 6.0, nom, k)
    masse(D, h[0] + .6, h[1] + 2.0, 4.0, 4.4, nom, k, ang=30)                 # la grosse cuisse
    membre(D, g, ch, 5.6, 4.4, nom, k)
    D.poly(ellipse_pts(x_pied, 58.2, 4.4, 1.9), peint(nom, sphere(x_pied - 1.0, 57.4, 4.6, 2.4, .1, .76)))
    for i in range(3):
        crochet(D, x_pied + 2.0 + i * .2, 57.4 + i * .8, 14, 2.4, 1.1, .1, 'ongle')
    meches_poil(D, [(h[0] - 2.4, h[1] + 3.0, .8, 1.8), (g[0] - 1.8, g[1] + .6, .4, 2.0)], nom, 4, 1)


MECHES = [   # la bande du ratel : des mèches (x, y, largeur) de la nuque au bas du dos
    [(30.6, 21.2, 5.0), (25.6, 19.4, 4.8), (20.2, 20.4, 3.6), (16.4, 22.8, .3)],
    [(26.4, 19.8, 5.4), (20.0, 21.0, 5.0), (14.4, 24.4, 3.8), (11.8, 28.4, .3)],
    [(20.4, 21.6, 5.4), (14.6, 25.2, 5.0), (11.0, 30.6, 3.6), (10.0, 36.0, .3)],
    [(15.6, 25.4, 5.0), (11.6, 30.6, 4.6), (9.8, 36.4, 3.4), (10.4, 41.6, .3)],
]


def _meche(sp):
    segs, tot = [], 0.0
    for (x1, y1, w1), (x2, y2, w2) in zip(sp, sp[1:]):
        m = math.hypot(x2 - x1, y2 - y1); segs.append((x1, y1, x2 - x1, y2 - y1, m, w1, w2, tot)); tot += m

    def f(u, v):
        best = None
        for x1, y1, dx, dy, m, w1, w2, t0 in segs:
            k = clamp(((u - x1) * dx + (v - y1) * dy) / (m * m))
            px, py = x1 + k * dx, y1 + k * dy
            d = math.hypot(u - px, v - py)
            if best is None or d < best[0]:
                nx, ny = dy / m, -dx / m
                if nx * L2[0] + ny * L2[1] < 0: nx, ny = -nx, -ny
                w = max(.5, (w1 + (w2 - w1) * k) / 2)
                best = (d, (t0 + k * m) / tot, clamp(-((u - px) * nx + (v - py) * ny) / w, -1, 1))
        _, t, s = best
        return .62 - .3 * s - .4 * max(0, s - .5) + .15 * math.exp(-((t - .35) / .2) ** 2) - .25 * max(0, t - .7)
    return f


def corps(D):
    def lum(u, v):
        return sphere(18.0, 28.0, 17.0, 17.0, .2, .8, .1, 14)(u, v)
    for (cx, cy, rx, ry) in ((20.8, 33.2, 12.0, 11.2), (26.4, 27.8, 9.2, 7.0), (22.4, 43.4, 8.6, 5.0)):
        D.poly(ellipse_pts(cx, cy, rx, ry), peint('corps', lum))
    masse(D, 30.0, 32.2, 5.0, 4.6, 'pec')                                       # le poitrail bombé
    meches_poil(D, [(17.0, 33.0, 1.0, 2.0), (19.4, 36.4, 1.2, 2.0), (16.2, 38.6, 1.0, 1.8), (21.6, 29.6, 1.2, 1.8),
                    (28.6, 37.4, -1.0, 1.8), (20.0, 42.4, 1.4, 1.2), (24.6, 44.2, 1.2, 1.2)], 'corps', 5, 1)
    # la bande du ratel en grosses mèches (la plus haute devant)
    for sp in reversed(MECHES):
        P = fuseau(sp, False)
        D.poly(P, peint('meche', _meche(sp), trame=3.0))
    veines(D, [[(27.6, 29.4), (29.6, 31.6), (29.2, 34.2), (30.8, 36.0)], [(31.4, 30.0), (32.8, 32.4)],
               [(23.0, 37.4), (24.6, 39.6), (24.0, 42.0)]])


def tete(D0, rage):
    D = Repere(D0, echelle(36.0, 24.0, 1.12, -.9, 1.6), 1.12)
    f = lambda p: echelle(36.0, 24.0, 1.12, -.9, 1.6)(p)
    F = lambda x, y: f((x, y))

    def pe(nom, lum, **k):                      # une lumière posée dans le repère de la tête
        inv = lambda u, v: ((u + .9 - 36.0) / 1.12 + 36.0, (v - 1.6 - 24.0) / 1.12 + 24.0)
        return peint(nom, lambda u, v: lum(*inv(u, v)), **k)
    D.poly(ellipse_pts(29.8, 19.2, 2.2, 2.0), pe('oreille', sphere(29.4, 18.6, 2.4, 2.2, .14, .76)))
    D.poly(ellipse_pts(29.8, 19.4, 1.0, .9), c('oreille', 1))
    Cr = [(27.6, 22.0), (28.6, 18.2), (33.0, 16.8), (38.6, 17.4), (42.8, 20.4), (44.6, 23.2), (44.0, 26.0),
          (41.0, 28.6), (35.4, 29.4), (30.0, 28.4), (27.6, 25.6)]
    D.poly(Cr, pe('tete', plus(sphere(33.6, 21.0, 9.0, 7.6, .12, .86, .12), relief(Cr, .8, 0, .15))))
    # le museau busqué, la mâchoire lourde
    Mu = [(37.0, 21.0), (42.8, 21.4), (44.8, 23.0), (44.4, 25.6), (41.6, 27.8), (37.0, 27.6)]
    D.poly(Mu, pe('tete', plus(sphere(40.0, 22.4, 5.4, 4.4, .14, .8, .2), relief(Mu, .6, 0, .18))))
    # la bande sur le crâne, jusqu'au front, en mèches couchées vers l'arrière
    Ca = [(27.8, 19.8), (30.6, 16.6), (35.6, 16.0), (40.2, 17.4), (42.6, 20.4), (40.6, 20.2), (39.6, 21.2),
          (37.6, 20.0), (35.6, 20.8), (33.6, 20.0), (31.6, 21.6), (29.6, 20.8), (28.4, 22.4)]
    D.poly(Ca, pe('casque', plus(lin(-.01, -.08, .7, 35, 18), relief(Ca, .6, 0, .25))))
    for (x0, y0, x1, y1) in ((39.4, 18.2, 34.0, 17.6), (36.6, 19.4, 31.4, 18.8), (41.4, 19.8, 37.4, 19.0)):
        D.trait([(x0, y0), (x1, y1)], .45, c('casque', 2))
    # la truffe luisante
    D.poly(ellipse_pts(43.2, 23.0, 1.7, 1.4), pe('truffe', sphere(42.8, 22.4, 1.8, 1.5, .1, .7, .8, 8)))
    # l'arcade lourde et l'œil en fente qui brûle
    D.poly([(34.6, 21.0), (40.8, 21.8), (40.4, 22.8), (34.8, 22.4)], c('tete', 1))
    D.poly([(34.8, 22.0), (40.6, 22.8), (40.0, 25.0), (35.4, 24.6)], c('oeil', 1))
    D.poly([(35.4, 22.6), (40.0, 23.2), (39.4, 24.5), (36.0, 24.2)], c('oeil', 3))
    D.rect(36.8, 22.9, 38.6, 24.1, c('oeil', 4))
    D.trait([(34.4, 21.4), (37.4, 21.6), (40.8, 22.6)], 1.0, c('tete', 0))
    D.trait([(33.6, 25.4), (35.4, 26.0)], .45, c('tete', 2))                  # le pli de la joue
    if not rage:
        D.poly([(36.6, 26.4), (43.4, 25.4), (42.8, 27.2), (37.0, 27.8)], c('gueule', 1))
        for x in (37.6, 39.4, 41.2):
            D.poly([(x, 26.2), (x + 1.2, 26.0), (x + .5, 28.0)], peint('dents', lin(-.1, -.1, .7, x, 26)))
        D.trait([(37.0, 25.8), (43.4, 25.0)], .6, c('tete', 4))               # la babine retroussée
        D.trait([(37.2, 27.6), (37.0, 30.0), (37.4, 31.6)], 1.0, c('bave', 2))
        D.trait([(37.0, 27.8), (36.8, 30.0)], .45, c('bave', 4))
        D.poly(ellipse_pts(37.4, 32.0, .9, 1.1), peint('bave', sphere(37.1, 31.6, 1.0, 1.2, .2, .8, .5)))
        D.trait([(40.6, 27.6), (40.8, 29.0)], .8, c('bave', 3))
    else:
        D.poly([(35.8, 25.8), (43.6, 24.8), (44.2, 26.2), (42.4, 29.0), (43.0, 32.6), (40.0, 33.4), (36.2, 30.4)],
               pe('tete', sphere(38.0, 27.0, 6.0, 6.0, .12, .7)))
        D.poly([(36.6, 26.4), (43.2, 25.6), (41.8, 28.6), (42.0, 31.6), (39.4, 32.0), (37.0, 29.8)],
               pe('gueule', lin(0, .1, -.2, 39, 26)))
        D.poly(ellipse_pts(39.2, 30.4, 2.2, 1.0), pe('langue', sphere(38.8, 30.0, 2.2, 1.2, .2, .7)))
        for x in (37.4, 39.4, 41.4):
            D.poly([(x, 26.0), (x + 1.3, 25.8), (x + .5, 28.4)], peint('dents', lin(-.1, -.1, .7, x, 26)))
        for x in (38.6, 40.6):
            D.poly([(x, 31.6), (x + 1.2, 31.6), (x + .7, 29.4)], c('dents', 2))
        D.trait([(38.4, 27.8), (38.8, 30.2)], .7, c('bave', 3))
        D.trait([(41.0, 27.6), (40.6, 30.0)], .7, c('bave', 4))
        D.trait([(36.8, 30.0), (36.4, 32.6), (36.8, 34.6)], 1.0, c('bave', 2))
        D.poly(ellipse_pts(36.8, 35.0, .9, 1.1), peint('bave', sphere(36.5, 34.6, 1.0, 1.2, .2, .8, .5)))


def bras_proche(D):
    (e, co, m) = HM.BRAS['A']
    membre(D, e, co, 7.2, 6.4, 'brasA')
    membre(D, co, m, 6.6, 5.2, 'brasA')
    masse(D, 14.8, 30.4, 3.9, 3.7, 'brasA', 1.0)                               # l'épaule ronde
    masse(D, 12.8, 38.6, 3.0, 3.6, 'brasA', .96, ang=-20)                       # l'avant-bras gonflé
    D.poly(ellipse_pts(16.4, 45.8, 3.4, 2.9), peint('brasA', sphere(15.6, 45.0, 3.6, 3.2, .12, .78)))
    griffes(D, 16.2, 47.0, 2.1, 'griffeA', 6.0)
    meches_poil(D, [(11.6, 29.6, 1.0, 1.4), (10.2, 34.6, .6, 1.8), (16.2, 38.2, .6, 1.6), (13.4, 42.0, .6, 1.6)],
                'brasA', 6, 2)
    veines(D, [[(13.0, 31.0), (14.6, 33.4), (13.8, 36.2)], [(13.6, 38.0), (15.2, 40.4), (15.4, 43.0)]])


def dessin_c(nom='garde', cacher=()):
    rage = HM.POSES[nom]['visage'] == 'rage'
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain'); bras_lointain(D)
    D.calque('Jambe lointaine', 'Jambe lointaine'); jambe(D, HM.JAMBE['B'], 'jambeB', 31.4, .82)
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Jambe proche', 'Jambe proche'); jambe(D, HM.JAMBE['A'], 'jambeA', 21.0, 1.0)
    D.calque('Tête', 'Tête'); tete(D, rage)
    D.calque('Bras proche', 'Bras proche'); bras_proche(D)
    return D


POSES = HM.POSES
_R = {}


def rendu(nom='garde'):
    if nom not in _R: _R[nom] = BC.rendre_kit(dessin_c(nom), HM.PARTIES, KIT)
    return _R[nom]


def sans_devant(nom='garde'):
    return BC.rendre_kit(dessin_c(nom), HM.PARTIES, KIT, cacher=HM.DEVANT)


_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'garde', {'rage': 'rage'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'garde')
ANIMS = copy.deepcopy(O.ANIMS)


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('garde'),
                      (('Corps', 'torse'), ('Tête', 'tete')),
                      lambda n: n.startswith(('bras_p', 'cuisse_p', 'tibia_p')))
