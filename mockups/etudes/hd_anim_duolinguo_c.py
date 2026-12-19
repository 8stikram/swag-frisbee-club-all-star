# -*- coding: utf-8 -*-
# DUOLINGUO, VERSION C (19/12/2026) — le même boss final du chapitre 6 (le
# hibou vert géant, parodie d'une chouette d'appli de langues, nom changé,
# aucun logo), REDESSINÉ au niveau de la forme ultime du capitaine :
#   - le plumage en vraies plumes : le dos et les flancs en écailles de plumes
#     qui se chevauchent, le ventre clair en plumes plus fines, le volume
#     d'ensemble en dégradé (une boule éclairée en haut à gauche) ;
#   - la tête refaite : aigrettes en trois plumes, calotte en petites plumes,
#     disque facial plus clair, les YEUX IMMENSES (paupière sombre, iris jaune
#     en dégradé rayonnant, pupille noire, deux reflets), sourcils de plumes
#     froncés de prof qui attend ta leçon, bec crochu orange qui brille ;
#   - les ailes : couvertures en écailles, cinq rémiges qui s'écartent, bouts
#     plus foncés, bord éclairé ;
#   - les pattes orange écaillées, les serres noires.
# Visage « crache » : le bec grand ouvert, la gorge rouge, les lettres « HI ».
# Même toile (96 x 120), mêmes pièces, mêmes pivots, mêmes animations que
# hd_anim_duolinguo.py (qui n'est pas touché).
import sys, math, copy
import hd_anim_duolinguo as V
from hd_boss_c2 import *

MOI = sys.modules[__name__]
S = 2.0

RAMPES = {
    'vert': ['#0a2604', '#184a06', '#2e780a', '#46a812', '#62d01e', '#94e84a', '#d0ff98'],
    'clair': ['#2e4a14', '#5e8a2a', '#8ec04e', '#b8e478', '#e2fcb8'],
    'orange': ['#3e1c02', '#8a4206', '#d06c0c', '#ffa21e', '#ffc860', '#fff0b8'],
    'jaune': ['#4a3002', '#b07a06', '#f2c010', '#ffe23a', '#fff8c8'],
    'blanc': ['#8a9280', '#dfe6d4', '#ffffff'],
    'noir': ['#000000', '#1c2418', '#3a4434'],
    'gorge': ['#200404', '#5a1010', '#a83030', '#e06050'],
}
FAM = {
    'aileB': ('vert',), 'remB': ('vert', 'aileB'), 'patteB': ('orange',), 'patteA': ('orange',),
    'serre': ('noir', 'serre', False),
    'corps': ('vert',), 'plume': ('vert', 'corps', False), 'ventre': ('clair',), 'plumeV': ('clair', 'ventre', False),
    'queue': ('vert',),
    'aigrette': ('vert',), 'tete': ('vert',), 'calotte': ('vert', 'tete', False), 'disque': ('clair', 'tete', False),
    'blanc': ('blanc', 'oeil', False), 'iris': ('jaune', 'oeil', False), 'pupille': ('noir', 'oeil', False),
    'paupiere': ('vert', 'pau', False), 'sourcil': ('vert',), 'bec': ('orange',), 'gorge': ('gorge', 'gorge', False),
    'lettre': ('blanc', 'lettre', False),
    'aileA': ('vert',), 'remA': ('vert', 'aileA'),
}
A = Atelier(S, RAMPES, FAM)
MAT, peint, c = A.MAT, A.peint, A.c

POSES = V.POSES
AILE, JAMBE = V.AILE, V.JAMBE


# ---------------------------------------------------------------------------
# LES AILES
# ---------------------------------------------------------------------------
def aile(D, pts, m, rem, loin=False):
    k = .86 if loin else 1.0
    (ex, ey), (cx_, cy_), (mx, my) = pts
    # les rémiges : cinq longues plumes qui partent du poignet et s'écartent,
    # chacune détachée de la suivante par son bord d'ombre, le bout plus foncé
    for j in (0, 4, 1, 3, 2):
        d = (j - 2) * 1.25
        tip = (mx + d * 1.2, my + 4.6 - abs(j - 2) * .9)
        base = (cx_ + d * .45, cy_ + .6)
        sp = [(base[0], base[1], 2.6), ((base[0] + tip[0]) / 2 + .2, (base[1] + tip[1]) / 2, 2.8), (tip[0], tip[1], .5)]
        P = fuseau(sp, False)
        # chaque rémige : claire à la racine, foncée au bout, sans trame
        D.poly(P, peint(rem, plus(relief(P, .9, .62 - .04 * abs(j - 2), .3),
                                  lin(0, -.05, 0, 0, base[1]), k=k), lo=1, hi=5, trame=12.0))
        D.trait([(base[0] + .4, base[1] + 1.0), (tip[0] + .2, tip[1] - .4)], .3, c(rem, 1))   # le bord d'ombre
    # le bras de l'aile (les couvertures) : une masse ronde, éclairée en haut
    sp = [(ex, ey, 6.0), (cx_, cy_, 5.8), ((cx_ + mx) / 2, (cy_ + my) / 2 - 1.6, 3.6)]
    P = fuseau(sp)
    D.poly(P, peint(m, plus(sphere(ex - 1.4, ey + 2.0, 6.0, 9.0, .24, .7), relief(P, .7, 0, .15), k=k),
                    lo=1, trame=12.0))
    # les couvertures : trois rangées nettes de plumes en festons, dessinées du
    # bas vers le haut (chaque rangée recouvre la suivante) ; dans chaque plume
    # le haut est clair et le bas un ton plus sombre, un liseré d'ombre la borde
    def lerp(u):
        if u <= 1: return ex + (cx_ - ex) * u, ey + (cy_ - ey) * u, 6.0 - .2 * u
        u -= 1
        return cx_ + ((cx_ + mx) / 2 - cx_) * u, cy_ + ((cy_ + my) / 2 - 1.6 - cy_) * u, 5.8 - 2.2 * u
    for u0, n_, ton in ((1.2, 2, 3), (.66, 2, 4)):
        x0, y0, w = lerp(u0)
        w *= .92
        h = 3.6
        for i in range(n_):
            x = x0 - w / 2 + w * (i + .5) / n_
            fw = w / n_ / 2 + .35
            T = int(round(ton * k)) if loin else ton
            pl = [(x - fw, y0 - h)] + [(x + fw * math.cos(math.pi - math.pi * q / 8), y0 + .9 * math.sin(math.pi * q / 8))
                                       for q in range(9)] + [(x + fw, y0 - h)]
            D.poly(pl, c(m, max(1, T - 2)))
            pi_ = [(x - fw + .35, y0 - h)] + [(x + (fw - .35) * math.cos(math.pi - math.pi * q / 8),
                                               y0 - .3 + .75 * math.sin(math.pi * q / 8)) for q in range(9)] + [(x + fw - .35, y0 - h)]
            D.poly(pi_, c(m, max(1, T - 1)))
            D.poly([(x - fw + .35, y0 - h), (x + fw - .35, y0 - h), (x + fw - .5, y0 - .6), (x - fw + .5, y0 - .6)],
                   c(m, T))
            D.trait([(x - fw + .6, y0 - .4), (x - .2, y0 + .3)], .3, c(m, min(6, T + 1)))   # le reflet du bord


# ---------------------------------------------------------------------------
# LES PATTES
# ---------------------------------------------------------------------------
def patte(D, pts, m, loin=False):
    k = .86 if loin else 1.0
    (hx_, hy), (gx, gy), (px_, py_) = pts
    A.membre_doux(D, [(hx_, hy, 1.9), (gx, gy, 1.6), (px_, py_, 1.4)], m, k=k, amb=.2)
    for t in (.2, .4, .6, .8):
        y = gy + (py_ - gy) * t; x = gx + (px_ - gx) * t
        D.trait([(x - .6, y), (x + .6, y - .1)], .25, c(m, 1))
    for dx in (-1.8, 0, 1.9):
        tip = (px_ + dx * 1.2, py_ + 1.8)
        D.trait([(px_, py_), tip], .8, c(m, 3 if not loin else 2))
        D.trait([(px_ - .1, py_ - .1), (tip[0] - .2, tip[1] - .3)], .3, c(m, 5 if not loin else 4))
        G = [(tip[0] - .3, tip[1] - .2), (tip[0] + .7, tip[1] - .2), (tip[0] + .9, tip[1] + 1.0)]
        D.poly(G, peint('serre', relief(G, .4, .4, .5)))


# ---------------------------------------------------------------------------
# LE CORPS
# ---------------------------------------------------------------------------
def corps(D):
    # la queue courte en trois plumes
    for d in (-1, 0, 1):
        sp = [(16.0, 44.0, 2.4), (13.4 + d * 1.4, 48.0 + abs(d) * -.4, 2.0), (12.0 + d * 2.2, 51.0 - abs(d) * .6, .4)]
        P = fuseau(sp, False)
        D.poly(P, peint('queue', plus(relief(P, .5, .35, .4), lin(0, -.04, 0, 0, 48))))
    # la boule du corps
    Co = ovale(24.4, 37.6, 11.8, 12.0)
    D.poly(Co, peint('corps', plus(sphere(21.0, 32.0, 14.0, 14.4, .24, .72, .15), relief(Co, .8, 0, .15)), trame=12.0))
    # le plumage du dos et des flancs, en écailles
    cen = []
    for r_, y in enumerate((29.0, 32.0, 35.0, 38.0, 41.0, 44.0)):
        for i in range(-5, 6):
            x = 24.4 + i * 2.6 + (1.3 if r_ % 2 else 0)
            if ((x - 24.4) / 10.6) ** 2 + ((y - 37.6) / 10.8) ** 2 > .92: continue
            if ((x - 26.6) / 8.4) ** 2 + ((y - 39.6) / 9.6) ** 2 < 1.0: continue
            cen.append((x, y))
    A.ecailles(D, 'plume', cen, 1.4, 1.3, sphere(21.0, 32.0, 14.0, 14.4, .22, .66), lo=1, hi=5, trame=12.0)
    # le ventre clair, en plumes plus fines
    Vt = ovale(26.6, 39.6, 7.6, 8.8)
    D.poly(Vt, peint('ventre', plus(sphere(24.6, 36.0, 9.6, 10.6, .2, .74), relief(Vt, .6, 0, .12)), trame=12.0))
    cen = []
    for r_, y in enumerate((34.0, 36.4, 38.8, 41.2, 43.6, 46.0)):
        for i in range(-4, 5):
            x = 26.6 + i * 2.0 + (1.0 if r_ % 2 else 0)
            if ((x - 26.6) / 6.6) ** 2 + ((y - 39.6) / 7.8) ** 2 > .86: continue
            cen.append((x, y))
    A.ecailles(D, 'plumeV', cen, 1.0, .95, sphere(24.6, 36.0, 9.6, 10.6, .16, .7), lo=1, trame=12.0)


# ---------------------------------------------------------------------------
# LA TÊTE
# ---------------------------------------------------------------------------
def tete(D, crache):
    # les aigrettes : trois plumes chacune, en éventail
    for (x, y), angs, ln in (((18.2, 10.6), (-130, -112, -96), (6.4, 7.6, 6.0)),
                             ((31.6, 9.4), (-82, -66, -50), (6.0, 7.8, 6.4))):
        for a, l in zip(angs, ln):
            r = math.radians(a)
            sp = [(x, y, 2.4), (x + math.cos(r) * l * .55, y + math.sin(r) * l * .55, 1.9),
                  (x + math.cos(r) * l, y + math.sin(r) * l, .3)]
            P = fuseau(sp, False)
            D.poly(P, peint('aigrette', plus(relief(P, .6, .35, .5), lin(-.02, -.02, 0, x, y))))
            D.trait([(x + math.cos(r) * 1.2, y + math.sin(r) * 1.2), (x + math.cos(r) * l * .8, y + math.sin(r) * l * .8)],
                    .25, c('aigrette', 1))
    # la grosse tête ronde
    T = ovale(25.4, 17.6, 11.4, 9.6)
    D.poly(T, peint('tete', plus(sphere(22.4, 13.6, 13.0, 11.4, .26, .72, .15), relief(T, .7, 0, .15))))
    # la calotte en petites plumes
    cen = []
    for r_, y in enumerate((9.6, 11.6)):
        for i in range(-4, 5):
            x = 25.4 + i * 2.2 + (1.1 if r_ % 2 else 0)
            if ((x - 25.4) / 10.4) ** 2 + ((y - 17.6) / 8.8) ** 2 > .95: continue
            cen.append((x, y))
    A.ecailles(D, 'calotte', cen, 1.1, .9, sphere(22.4, 13.6, 13.0, 11.4, .22, .7), lo=1)
    # le disque facial plus clair, autour du bec
    Dq = ovale(27.4, 22.0, 7.6, 4.4)
    D.poly(Dq, peint('disque', plus(sphere(25.6, 20.6, 8.6, 5.4, .3, .6), relief(Dq, .5, 0, .1)), lo=1))
    for (x, y) in ((20.4, 23.2), (34.2, 22.8), (23.6, 24.8), (31.0, 24.8)):
        D.trait([(x - .8, y - .4), (x, y + .3), (x + .8, y - .4)], .3, c('disque', 1))
    # les deux yeux immenses, celui de devant plus grand
    for (x, y, r) in ((23.0, 16.6, 4.3), (32.0, 16.8, 4.5)):
        D.poly(ovale(x, y, r + .45, r + .45), peint('paupiere', lin(-.02, -.03, .18, x, y), hi=2))
        D.poly(ovale(x, y, r, r), peint('blanc', sphere(x - 1.0, y - 1.2, r * 1.3, r * 1.3, .3, .7)))
        ir = r - 1.15
        D.poly(ovale(x + .6, y + .3, ir, ir),
               peint('iris', lambda u, v, x=x, y=y, ir=ir: .25 + .75 * (math.hypot(u - x - .6, v - y - .3) / ir) ** 1.4
                     - .3 * max(0, (y - .2 - v) / ir)))
        D.poly(ovale(x + 1.1, y + .5, 1.6, 1.8), c('pupille', 0))
        D.rect(x - .2, y - 1.4, x + .9, y - .4, c('blanc', 2))
        D.rect(x + 2.0, y + 1.0, x + 2.5, y + 1.5, c('blanc', 2))
    # les sourcils de plumes, froncés vers le bec
    for P in ([(17.6, 10.6), (21.6, 11.2), (26.4, 13.4), (25.8, 14.6), (21.0, 13.0), (17.8, 12.6), (16.4, 11.8)],
              [(27.8, 13.8), (32.4, 11.0), (36.8, 10.0), (37.8, 11.2), (36.4, 12.6), (32.6, 13.4), (28.4, 15.0)]):
        D.poly(P, peint('sourcil', plus(relief(P, .5, .12, .4), lin(0, -.05, 0, 0, 12)), hi=2))
        D.trait(P[:3], .3, c('sourcil', 4))
    for (x, y) in ((18.4, 11.0), (36.6, 10.2)):
        D.poly([(x - 1.0, y + .4), (x - 2.4, y - .8), (x + .4, y - .2)], c('sourcil', 1))
    # le bec crochu
    if crache:
        Bh = [(26.0, 19.6), (30.6, 19.4), (31.4, 20.4), (29.4, 21.0), (26.4, 21.2)]
        G = [(26.4, 21.0), (31.0, 20.6), (31.4, 23.0), (28.8, 24.8), (26.8, 23.4)]
        D.poly(G, peint('gorge', lin(0, -.18, .9, 0, 21)))
        D.poly(ovale(28.6, 23.0, 1.6, .8), c('gorge', 3))
        Bb = [(26.6, 23.6), (29.0, 24.6), (31.2, 23.0), (31.6, 24.0), (29.2, 26.2), (27.0, 25.4)]
        D.poly(Bb, peint('bec', plus(relief(Bb, .5, .35, .45), lin(0, -.1, 0, 0, 25))))
        D.poly(Bh, peint('bec', plus(relief(Bh, .5, .5, .45, .3), lin(-.02, -.1, 0, 28, 20))))
        # les lettres « HI » qu'il crache
        for P in ([(38.6, 18.6), (39.6, 18.6), (39.6, 23.4), (38.6, 23.4)], [(40.8, 18.6), (41.8, 18.6), (41.8, 23.4),
                                                                               (40.8, 23.4)],
                  [(39.4, 20.6), (41.0, 20.6), (41.0, 21.4), (39.4, 21.4)], [(42.8, 18.6), (44.0, 18.6), (44.0, 23.4),
                                                                              (42.8, 23.4)]):
            D.poly(P, peint('lettre', lin(0, .1, .9, 0, 18)))
        for (x, y) in ((34.6, 21.0), (36.4, 22.4), (35.6, 19.6)):
            D.poly(ovale(x, y, .45, .45), c('lettre', 2))
    else:
        Bh = [(26.2, 19.6), (30.4, 19.4), (31.2, 20.6), (30.2, 22.4), (28.6, 24.2), (27.8, 22.6), (26.4, 21.4)]
        D.poly(Bh, peint('bec', plus(sphere(27.8, 20.4, 3.2, 3.0, .18, .7, .5, 8), relief(Bh, .5, 0, .25))))
        D.trait([(26.6, 21.6), (28.0, 22.0), (29.6, 21.8)], .3, c('bec', 1))
        D.rect(27.4, 20.2, 28.2, 20.6, c('bec', 5))


def formes(nom='normale'):
    crache = POSES[nom]['visage'] == 'crache'
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain'); aile(D, AILE['B'], 'aileB', 'remB', True)
    D.calque('Jambe lointaine', 'Jambe lointaine'); patte(D, JAMBE['B'], 'patteB', True)
    D.calque('Jambe proche', 'Jambe proche'); patte(D, JAMBE['A'], 'patteA')
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête'); tete(D, crache)
    D.calque('Bras proche', 'Bras proche'); aile(D, AILE['A'], 'aileA', 'remA')
    return D


PARTIES, DEVANT, BASE = V.PARTIES, V.DEVANT, V.BASE
F = Fiche(formes, PARTIES, BASE)
rendu = F.rendu


def sans_devant(nom='normale'):
    return F.sans(DEVANT, nom)


CLE = 'duolinguo_c:96x120:normale'
NOM_JS, SORTIE = V.NOM_JS, 'duolinguo_c-hd-anim.donnees.js'
FLOTTANT, VARIANTE_PIECE, REDRESSER = V.FLOTTANT, V.VARIANTE_PIECE, V.REDRESSER
_d, VISAGES = F.charger(MOI, {'crache': 'crache'})


def dessin():
    return _d


CONTOURS = F.contours(MAT)
PIECES, RACINE, FANTOME = V.PIECES, V.RACINE, V.FANTOME
REPOS_BRAS, bras = V.REPOS_BRAS, V.bras
GENOU = V.GENOU


def completer(pieces, devant):
    d = dessin()
    B.peindre_dessous(pieces, devant, d, sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))
    for calque, piece, regle in (('Bras lointain', 'bras_l_haut', lambda x, y: not V.avant_l(x, y)),
                                 ('Bras lointain', 'bras_l_avant', V.avant_l),
                                 ('Jambe lointaine', 'cuisse_l', lambda x, y: y <= GENOU),
                                 ('Jambe proche', 'cuisse_p', lambda x, y: y <= GENOU)):
        B.peindre_dessous(pieces, devant, d, F.seul([calque]), ((calque, piece, regle),), lambda n: True)


cache_permis = V.cache_permis
ANIMS = copy.deepcopy(V.ANIMS)
TENIR = V.TENIR
disque_dans = V.disque_dans
AU_SOL = copy.deepcopy(V.AU_SOL)
