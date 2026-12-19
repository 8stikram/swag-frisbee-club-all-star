# -*- coding: utf-8 -*-
# JINX (ch. 4, alliée), REPRISE C (19/12/2026, alliés paquet 1) : la même
# Jinx (hd_jinx.py et hd_anim_jinx.py, pas touchés), mêmes deux tresses bleues
# interminables, même frange en dents de scie, mêmes yeux roses, même sourire
# détraqué, même haut court noir liseré de rose, même cartouchière, mêmes
# jambes dépareillées, mêmes rangers, même Fishbones en bandoulière, mêmes
# gestes. Le design enrichi :
#   - les TRESSES plus épaisses, en vraies mailles éclairées, nœud rose et
#     houppe au bout ; la frange en mèches (creux sombres, reflets) ;
#   - le visage plus fou : l'eye-liner en aile, le dessous rose des yeux, le
#     sourire plus large toutes dents dehors, la fossette, le fard ;
#   - les NUAGES tatoués bien visibles (bras proche, ventre, bras lointain) ;
#   - FISHBONES mieux dessiné : la gueule plus profonde, la roquette rouge,
#     de grandes dents triangulaires, le dos plus sombre, les ouïes, le
#     cerclage d'acier riveté ;
#   - une CROQUEUSE (sa grenade à dents) pendue à la hanche ;
#   - les plis du haut et du short, les lacets roses et bouts ferrés ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
# Pas de CAPES : les tresses sont deux pièces séparées de chaque côté du
# corps (les remplir comme une cape tendrait une toile bleue entre elles).
import copy as _copy, math
import hd_anim_alphonse as A
from hd_alphonse import ORDRE, FAMILLE, ton
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S
import hd_anim_jinx as T0

M = S.figure('hd_jinx.py', 'hd_jinx__rc')
C = dict(M.C)
M.MAT['croc'] = ton(('#d8f0f0', '#6a9a9e', '#4a7478', '#2e5054', '#102428'), seuils=(.28, .62, 9))
M.MAT['roquette'] = ton(('#ffd8d0', '#ff4a3a', '#d02a22', '#8a1410', '#3a0604'), seuils=(.3, .62, 9))
M.MAT['acier'] = ton(('#ffffff', '#c8d0dc', '#9aa4b6', '#6a7488', '#262c38'), seuils=(.3, .62, 9))
_dessin0 = M.dessin


def croqueuse(F, cx, cy):
    """Une grenade à dents : la boule d'acier verdi, le grand sourire blanc,
    l'œil rose, l'anneau de la goupille."""
    F.ell(cx, cy, 3.0, 2.8, 'croc')
    F.poly([(cx - 2.6, cy + .2), (cx + 2.6, cy + .2), (cx + 1.8, cy + 2.0), (cx - 1.8, cy + 2.0)], 'gueule')
    F.motif(int(cx - 2), int(cy), ["d d d", " d d "], C)
    F.motif(int(cx), int(cy - 2), ["RR"], C)
    F.rect(int(cx - 1), int(cy - 4), int(cx), int(cy - 4), 'acier')                   # l'anneau


def tresse_pleine(F, pts, e0, e1, mat):
    """Une tresse épaisse, en VRAIES mailles : le fond plein, puis des
    lobes alternés (à gauche, à droite) éclairés en haut à gauche, ombrés
    dessous ; le nœud rose et la houppe au bout."""
    n = len(pts) - 1
    F.trait(pts, (e0 + e1) / 2, mat)
    for i in range(n):
        a, b = pts[i], pts[i + 1]
        F.trait([a, b], e0 + (e1 - e0) * i / n, mat)
    tot, k = 0.0, 0
    for i in range(n):
        a, b = pts[i], pts[i + 1]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        d = 0.0
        while d < L:
            x, y = a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L
            e = e0 + (e1 - e0) * (i + d / L) / n
            s = -1 if k % 2 == 0 else 1
            cx = x + s * e * .16
            F.ell(cx, y, e * .42, 1.5, mat)
            F.ell(cx - e * .12, y - .5, e * .2, .55, mat + ':hi')
            F.trait([(cx - e * .38, y + 1.2), (cx + e * .38, y + .4 * s + .9)], .55, mat + ':deep')
            d += 2.6; k += 1
        tot += L
    bout = pts[-1]
    F.rect(int(bout[0]) - 2, int(bout[1]) - 1, int(bout[0]) + 1, int(bout[1]), 'rose')
    F.poly([(bout[0] - 2.2, bout[1] + .8), (bout[0] + 2.0, bout[1] + .8), (bout[0] + 1.4, bout[1] + 3.0),
            (bout[0] + .2, bout[1] + 4.6), (bout[0] - 1.2, bout[1] + 3.2)], mat)


H_, U_, B_ = (45.6, 19.6), (57.4, 6.0), (58.6, 13.8)       # la gueule de Fishbones (hd_jinx)


def dents_fishbones(F):
    """De grandes dents triangulaires le long des deux mâchoires."""
    def mach(A, Bp, n, nb):
        L = math.hypot(Bp[0] - A[0], Bp[1] - A[1])
        u = ((Bp[0] - A[0]) / L, (Bp[1] - A[1]) / L)
        for t in [(j + .6) / nb for j in range(nb)]:
            px, py = A[0] + (Bp[0] - A[0]) * t, A[1] + (Bp[1] - A[1]) * t
            F.poly([(px, py), (px + u[0] * 2.0, py + u[1] * 2.0), (px + u[0] * 1.0 + n[0] * 2.6, py + u[1] * 1.0 + n[1] * 2.6)],
                   'dents')
    mach(H_, U_, (.756, .656), 5)
    mach(H_, B_, (-.408, -.915), 4)


def rc_design(F, sans):
    def ok(piece): return piece not in sans

    # ---- Fishbones : la gueule plus profonde, la roquette, les grandes dents,
    # l'œil fou cerclé de noir, le sourcil méchant, le cerclage, le X peint
    def fishbones():
        F.p('dos_corps')
        F.poly([(46.6, 18.6), (57.4, 7.6), (57.8, 13.0)], 'gueule')
        F.poly([(48.0, 17.2), (55.4, 10.2), (56.6, 13.0)], 'gueule:deep')
        F.ell(53.4, 12.4, 2.6, 1.6, 'roquette')
        F.poly([(55.2, 11.0), (58.0, 9.6), (56.6, 12.8)], 'roquette')
        F.trait([(52.0, 11.8), (54.6, 11.4)], .5, 'roquette:hi')
        dents_fishbones(F)
        F.trait([(39.6, 15.6), (43.4, 21.6)], 1.6, 'acier')                           # le cerclage d'acier
        F.motif(40, 16, ["d", " ", " d", "  ", "  d"], C)                              # ses rivets
        F.trait([(42.0, 13.0), (55.0, 4.4)], 1.0, 'requin:shade')                     # le dos plus sombre
        F.trait([(42.6, 15.0), (52.4, 8.4)], .6, 'requin:hi')
        for k in range(3):                                                             # les ouïes
            F.trait([(44.6 + k * 1.6, 15.6 - k * 1.2), (45.6 + k * 1.6, 18.2 - k * 1.2)], .5, 'requin:deep')
    if ok('dos_corps'): MR.inserer(F.D, 'dos_corps', fishbones)

    # ---- les tresses : plus épaisses, en vraies mailles
    def tresses():
        F.p('dos_tete')
        tresse_pleine(F, [(24.0, 20.0), (19.4, 27.0), (16.0, 38.0), (14.6, 50.0), (14.8, 62.6)], 6.6, 4.4, 'tresse')
        tresse_pleine(F, [(38.0, 22.0), (45.0, 28.0), (49.8, 38.0), (51.6, 50.0), (51.2, 61.6)], 6.0, 4.0, 'tresse2')
    if ok('dos_tete'): MR.inserer(F.D, 'dos_tete', tresses)

    # ---- le buste : les plis du haut et du short, la boucle, la croqueuse
    def buste():
        F.p('torse')
        F.trait([(25.0, 34.0), (27.6, 37.4)], .6, 'top:hi')
        F.trait([(38.6, 33.6), (36.4, 37.4)], .6, 'top:deep')
        F.trait([(25.4, 49.0), (27.0, 53.0)], .6, 'short:hi')
        F.trait([(38.6, 48.6), (37.4, 53.2)], .6, 'short:deep')
        F.trait([(29.0, 48.0), (31.0, 51.0)], .5, 'short:deep')
        F.trait([(24.2, 45.6), (40.4, 45.6)], .7, 'peau:shade')                       # l'ombre sous la cartouchière
        F.rect(30, 46, 32, 48, 'balle')
        F.rect(31, 47, 31, 47, 'cuir')
        F.trait([(41.2, 48.4), (42.6, 52.4)], .6, 'acier')                           # la chaînette
        croqueuse(F, 43.2, 55.8)
    if ok('torse'): MR.inserer(F.D, 'torse', buste)

    # ---- les rangers : lacets roses, bouts ferrés, boucle
    for c, cx in (('l', 38.0), ('p', 26.5)):
        if ok('pied_' + c):
            def rangers(c=c, cx=cx):
                F.p('pied_' + c)
                bx = cx - 4.0
                for y in (69.6, 71.6):
                    F.trait([(bx + 2.6, y), (bx + 6.4, y + .8)], .7, 'rose')
                F.poly([(bx + 7.8, 73.6), (bx + 10.8, 74.6), (bx + 11.4, 77.0), (bx + 8.0, 77.0)], 'acier')
                F.rect(int(bx), 73, int(bx + 1), 74, 'acier')
            MR.inserer(F.D, 'pied_' + c, rangers)


# le visage : l'eye-liner en aile, le dessous rose des yeux, le sourire fou
# plus large, toutes dents dehors
YEUX_P = ["ll", " lllll", " Wjiil", " WiIIi", "  PPP"]
YEUX_L = ["   ll", "llll", "jiil", "iIIi", " PP"]
SOURIRE = ["r         r",
           "rrddddddddr",
           " rrtttttrr ",
           "  rrrrrrr  "]


def rc_visage(F, visage):
    pe = ('peau',)
    ch = ('cheveux',)
    if 'tete' not in F.sans:
        F.p('tete')
        if visage != 'folle':
            F.motif(26, 17, YEUX_P, C)
            F.motif(35, 17, YEUX_L, C)
            F.motif(27, 22, SOURIRE, C)
        F.motif(24, 21, ["RR"], {'R': 'rose:hi'}, sur=pe)                            # le fard rose
        F.motif(38, 22, ["R"], {'R': 'rose:hi'}, sur=pe)
        F.motif(33, 20, ["h"], C, sur=pe)                                             # le reflet du nez
        F.motif(37, 23, ["k"], C, sur=pe)                                             # la fossette
        # les mèches : les creux entre les mèches, leurs reflets
        for (x0, y0, dx) in ((24, 9, -.25), (28, 8, -.15), (33, 8, 0), (37, 8, .15), (40, 10, .3)):
            for y in range(y0, 15):
                x = int(round(x0 + (y - y0) * dx))
                F.motif(x, y, ["D"], C, sur=ch)
                if y0 + 1 <= y <= 12: F.motif(x - 1, y, ["H"], C, sur=ch)
        F.motif(26, 7, ["HHHH"], C, sur=ch)
    # les nuages tatoués, bien visibles (bras proche, ventre, bras lointain)
    if 'bras_p_haut' not in F.sans:
        F.p('bras_p_haut')
        F.motif(17, 33, [" nn  ", "n  nn", " nn  n", "   nn"], C, sur=('peau',))
    if 'torse' not in F.sans:
        F.p('torse')
        F.motif(24, 39, [" nn nn", "n  n  n", " nnnnn"], C, sur=('peau',))
    if 'bras_l_haut' not in F.sans:
        F.p('bras_l_haut')
        F.motif(42, 34, [" nn", "n  n", " nn"], C, sur=('peau',))


def dessin_rc(visage='normale', sans=()):
    F = _dessin0(visage, sans)
    rc_design(F, set(sans))
    rc_visage(F, visage)
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:
    formes = None
    rendre = None


RICHE = Riche(_V, tete=('tete',), poids=.6, poids_tete=.8, contraste=1.6, ombre=.08,
              metal=_avec('acier', 'croc', 'balle', 'roquette'))
GARDER = ('blanc', 'iris', 'cil', 'bouche', 'dents', 'langue', 'nuage', 'rose', 'balle', 'oeilR', 'gueule')
M.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
M.dessin = dessin_rc

bras = A.monter(globals(), 'jinx_rc:64x80:debout', M, visages=M.VISAGES,
                fantome={'couleur': '#ff5aa0', 'force': .72, 'opacite': .42})
NOM_JS = 'JINX_HD'
ANIMS = _copy.deepcopy(T0.ANIMS)
TENIR = T0.TENIR
AU_SOL = T0.AU_SOL
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
