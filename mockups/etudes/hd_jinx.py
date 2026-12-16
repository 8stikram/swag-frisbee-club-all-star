# -*- coding: utf-8 -*-
# JINX (League of Legends) en 64x80 (16/12/2026) — chapitre 4, « Le Projet
# Alphonse ». De trois quarts, tournée vers la droite. Elle doit se
# reconnaître au premier coup d'œil :
#   - les DEUX TRESSES bleu clair, interminables, qui tombent jusqu'aux
#     chevilles (une de chaque côté du corps), la frange en dents de scie ;
#   - les yeux ROSES, la peau très pâle, le GRAND SOURIRE DÉTRAQUÉ ;
#   - le haut court noir liseré de rose, le ventre nu, la CARTOUCHIÈRE de
#     balles dorées en travers des hanches ;
#   - le short violet, les jambes DÉPAREILLÉES : un bas rayé rose et noir
#     d'un côté, un bas violet de l'autre ; les rangers noires lacées ;
#   - les tatouages de NUAGES bleus sur les bras ;
#   - FISHBONES, le lance-roquettes requin, en bandoulière dans le dos : sa
#     gueule pleine de dents dépasse au-dessus de l'épaule lointaine, sa queue
#     à nageoire rose sous la hanche proche.
# Visages : « normale » (le sourire en coin), « folle » (les yeux ronds, le
# rire à pleines dents).
import math
from hd_alphonse import Figure, rendre, ton, rampe, uni, PEAU_PALE, capsule, membre_conique

SQUELETTE = {
    'cou': (31.5, 28.5), 'taille': (32.0, 45.0), 'bassin': (32.0, 47.5),
    'epaule_p': (21.5, 32.5), 'coude_p': (18.5, 40.5), 'main_p': (18.0, 48.5),
    'epaule_l': (42.0, 32.5), 'coude_l': (44.5, 40.5), 'main_l': (45.0, 48.0),
    'hanche_p': (28.0, 48.5), 'genou_p': (27.0, 60.5), 'cheville_p': (26.5, 71.0),
    'hanche_l': (36.5, 48.5), 'genou_l': (37.5, 60.5), 'cheville_l': (38.0, 71.0),
    'dos_tete': (26.0, 21.0), 'dos_corps': (31.0, 34.0),
}

MAT = {
    'tresse':  ton(('#d8f0ff', '#7cc4ff', '#4a90e8', '#2e62b8', '#16306a'), seuils=(.22, .6, 9)),
    'tresse2': ton(('#d8f0ff', '#7cc4ff', '#4a90e8', '#2e62b8', '#16306a'), seuils=(.22, .6, 9)),
    'cheveux': ton(('#d8f0ff', '#7cc4ff', '#4a90e8', '#2e62b8', '#16306a'), seuils=(.22, .62, 9)),
    'peau':    ton(PEAU_PALE, seuils=(.16, .68, 9)),
    'top':     ton(rampe('#24222c', eclat=.16)),
    'rose':    ton(('#ffd0e4', '#ff5aa0', '#d8327a', '#a01c56', '#560a2a'), seuils=(.3, .66, 9), separe=False),
    'short':   ton(rampe('#5a3a90', eclat=.14)),
    'rayeA':   ton(('#ffd0e4', '#ff5aa0', '#d8327a', '#a01c56', '#560a2a'), seuils=(.25, .66, 9), groupe='bas'),
    'rayeB':   ton(rampe('#2a2030'), groupe='bas'),
    'bas':     ton(rampe('#6a3aa0', eclat=.14)),
    'ranger':  ton(rampe('#2a2830', eclat=.16)),
    'semelle': ton(rampe('#16141a'), groupe='ranger'),
    'cuir':    ton(rampe('#4a2a20')),
    'balle':   ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), seuils=(.4, .7, 9), separe=False),
    'nuage':   uni('#ff6ab4'),                     # les nuages tatoués, ROSES (retouche du 16/12)
    'requin':  ton(('#c8e4ff', '#6a9ad0', '#44709e', '#2c4a70', '#14243c'), seuils=(.22, .6, 9)),
    'ventre':  ton(('#ffffff', '#e4eef8', '#b8c8da', '#8a9ab0', '#46546a'), seuils=(.26, .66, 9), groupe='requin'),
    'gueule':  uni('#7a1030'),
    'dents':   ton(('#ffffff', '#ffffff', '#d8dce4', '#a0a6b2', '#5a606c'), separe=False),
    'oeilR':   uni('#ffd23a'),
    'blanc':   uni('#ffffff'),
    'iris':    ton(('#ffd0e4', '#ff5aa0', '#d02a74', '#8a1446', '#40061e'), separe=False),
    'cil':     uni('#1a1022'),
    'bouche':  uni('#6a1028'),
    'langue':  uni('#ff7aa0'),
}

C = {'p': 'peau', 'P': 'peau:shade', 'k': 'peau:deep', 'K': 'peau:out', 'h': 'peau:hi',
     'W': 'blanc', 'i': 'iris', 'I': 'iris:deep', 'j': 'iris:hi', 'l': 'cil', 'r': 'bouche', 'd': 'dents',
     't': 'langue', 'n': 'nuage', 'R': 'rose', 'b': 'balle', 'B': 'balle:shade', 'y': 'oeilR', 'g': 'gueule',
     'c': 'cheveux', 'C': 'cheveux:shade', 'D': 'cheveux:deep', 'H': 'cheveux:hi', 'x': 'cuir', 'q': 'requin:out', 'O': 'top'}


def tresse(F, pts, e0, e1, mat):
    """Une tresse qui s'affine, en maillons alternés (le tressage), le
    nœud rose au bout, la petite houppe."""
    n = len(pts) - 1
    for i in range(n):
        a, b = pts[i], pts[i + 1]
        e = e0 + (e1 - e0) * i / n
        F.trait([a, b], e, mat)
    # les maillons : un trait d'ombre en biais tous les 3 pixels
    tot = 0
    for i in range(n):
        a, b = pts[i], pts[i + 1]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        k = 0
        while k < L:
            if (tot + k) % 3.2 < 1:
                x, y = a[0] + (b[0] - a[0]) * k / L, a[1] + (b[1] - a[1]) * k / L
                e = (e0 + (e1 - e0) * i / n) / 2
                F.trait([(x - e * .8, y - .6), (x + e * .8, y + .8)], .7, mat + ':shade')
            k += 1
        tot += L
    bout = pts[-1]
    F.rect(int(bout[0]) - 1, int(bout[1]) - 1, int(bout[0]) + 1, int(bout[1]), 'rose')
    F.poly([(bout[0] - 1.6, bout[1] + .8), (bout[0] + 1.8, bout[1] + .8), (bout[0] + .4, bout[1] + 3.6)], mat)


def fishbones(F):
    """Le requin lance-roquettes, en travers du dos : la queue en bas à gauche,
    la gueule en haut à droite, au-dessus de l'épaule lointaine."""
    o = (9.0, 53.0)
    ang = math.radians(-40)
    du, dv = (math.cos(ang), math.sin(ang)), (-math.sin(ang), math.cos(ang))     # dv : vers le bas-droite
    T = lambda u, v: (o[0] + du[0] * u + dv[0] * v, o[1] + du[1] * u + dv[1] * v)
    P = lambda pts: [T(u, v) for u, v in pts]
    # la nageoire caudale rose
    F.poly(P([(-2, -6.4), (6, -1.6), (6, 1.6), (-2, 6.4), (1.4, 0)]), 'rose')
    # le corps, qui s'épaissit vers la tête
    F.poly(P([(4, -2.8), (30, -4.4), (40, -6.0), (47, -6.0), (47, 6.0), (40, 6.0), (30, 4.4), (4, 2.8)]), 'requin')
    F.poly(P([(28, 1.6), (40, 3.0), (47, 3.0), (47, 6.0), (40, 6.0), (28, 4.4)]), 'ventre')
    # LA TÊTE, dessinée en pixels du 64x80 : la mâchoire du haut, celle du
    # bas, la gueule grande ouverte vers le haut et l'avant, les dents
    H, U, B = (45.6, 19.6), (57.4, 6.0), (58.6, 13.8)
    F.poly([(H[0], H[1]), (B[0], B[1]), (U[0], U[1])], 'gueule')
    F.poly([(40.2, 17.0), (44.0, 11.0), (48.6, 7.4), (53.6, 4.8), (57.8, 4.6), (57.8, 6.6), H], 'requin')
    F.poly([H, (58.8, 13.0), (58.8, 15.4), (54.6, 19.8), (49.6, 23.4), (44.6, 25.6), (41.6, 22.6)], 'ventre')
    for t in (.22, .42, .62, .82):
        x, y = H[0] + (U[0] - H[0]) * t, H[1] + (U[1] - H[1]) * t
        F.pt(int(x + .9), int(y + .6), 'dents'); F.pt(int(x + .9), int(y + 1.6), 'dents:shade')
        x, y = H[0] + (B[0] - H[0]) * t, H[1] + (B[1] - H[1]) * t
        F.pt(int(x + .2), int(y - .9), 'dents')
    # l'œil fou, jaune, la pupille minuscule ; l'aileron rose
    F.motif(48, 10, ["yy", "yg"], C)
    F.poly([(38.6, 14.6), (40.6, 8.6), (43.4, 12.4)], 'rose')
    for u in (16, 22, 28):
        q = T(u, -.6)
        F.pt(int(q[0]), int(q[1]), 'requin:hi')


def dessin(visage='normale', sans=()):
    F = Figure(MAT, sans)

    # ---- dans le dos : Fishbones en bandoulière
    F.p('dos_corps')
    fishbones(F)

    # ---- les tresses, jusqu'aux genoux : la proche à gauche, la lointaine
    # derrière l'épaule lointaine
    F.p('dos_tete')
    tresse(F, [(24.0, 20.0), (19.6, 27.0), (16.4, 38.0), (15.0, 50.0), (15.0, 62.6)], 5.0, 3.2, 'tresse')
    tresse(F, [(38.0, 22.0), (44.8, 28.0), (49.6, 38.0), (51.4, 50.0), (51.0, 61.6)], 4.6, 3.0, 'tresse2')

    # ---- le bras lointain (haut) : bras nu, fin, tatouage
    F.p('bras_l_haut')
    capsule(F, (42.0, 33.0), (44.4, 40.6), 4.6, 'peau')

    # ---- les jambes dépareillées
    for c, (hx, gx, cx) in (('l', (36.5, 37.5, 38.0)), ('p', (28.0, 27.0, 26.5))):
        F.p('cuisse_' + c)
        membre_conique(F, (hx, 48.6), (gx, 61.0), 6.8, 5.0, 'peau')
        F.p('tibia_' + c)
        membre_conique(F, (gx, 60.6), (cx, 70.0), 5.0, 3.8, 'peau')
    # le bas rayé rose et noir (jambe proche), jusqu'à mi-cuisse
    F.p('cuisse_p')
    for y in range(54, 62):
        F.poly([(23.0, y), (31.4, y + .3), (31.4, y + 1.0), (23.0, y + .7)], 'rayeA' if y % 2 else 'rayeB')
    F.p('tibia_p')
    for y in range(60, 71):
        F.poly([(22.8, y), (31.0, y + .3), (31.0, y + 1.0), (22.8, y + .7)], 'rayeA' if y % 2 else 'rayeB')
    # le bas violet (jambe lointaine)
    F.p('cuisse_l')
    F.poly([(33.0, 55.6), (41.0, 55.0), (40.6, 61.6), (33.4, 61.6)], 'bas')
    F.p('tibia_l')
    F.poly([(33.6, 60.4), (41.0, 60.4), (40.4, 70.6), (35.0, 70.6)], 'bas')
    F.motif(35, 64, ["n n", " nn"], C)                                             # le nuage tatoué qui transparaît
    for c, cx in (('l', 38.0), ('p', 26.5)):
        F.p('pied_' + c)
        bx = cx - 4.0
        F.poly([(bx, 68.4), (bx + 7.4, 68.4), (bx + 7.6, 73.4), (bx + 10.8, 74.6), (bx + 11.4, 77.0), (bx, 77.0)], 'ranger')
        F.rect(int(bx), 77, int(bx + 11), 78, 'semelle')
        for y in (69.6, 71.6):                                                    # les lacets
            F.trait([(bx + 2.6, y), (bx + 6.4, y + .8)], .7, 'ranger:hi')
        F.rect(int(bx), 68, int(bx + 7), 68, 'rose')                              # le revers rose

    # ---- le buste : haut court, ventre nu, short, cartouchière
    F.p('torse')
    # le ventre nu et la taille fine
    F.poly([(22.0, 36.0), (42.0, 36.0), (40.4, 42.0), (40.6, 46.4), (23.6, 46.4), (23.8, 42.0)], 'peau')
    F.motif(33, 42, ["k"], C)                                                     # le nombril
    # le haut court noir, liseré rose
    F.poly([(20.4, 33.0), (24.0, 30.6), (28.6, 29.6), (35.6, 29.6), (40.4, 30.6), (43.4, 33.0), (42.6, 38.4),
            (21.6, 38.4)], 'top')
    F.poly([(27.6, 28.8), (35.8, 28.8), (33.6, 32.6), (30.0, 32.6)], 'peau')      # le décolleté
    F.trait([(21.8, 38.4), (42.4, 38.4)], 1.2, 'rose')
    F.trait([(28.0, 29.4), (30.2, 32.6), (33.6, 32.6), (35.6, 29.4)], .9, 'rose')
    F.motif(24, 33, ["R R", " R "], C)                                            # la petite croix rose
    # le short violet
    F.poly([(23.4, 46.0), (40.8, 46.0), (41.6, 53.6), (34.6, 54.6), (32.0, 51.6), (29.4, 54.6), (22.6, 53.6)], 'short')
    F.trait([(32.0, 47.6), (32.0, 51.6)], .8, 'short:shade')
    # la cartouchière en travers des hanches, ses balles dorées
    F.poly([(22.6, 45.0), (41.2, 47.6), (41.2, 49.8), (22.6, 47.4)], 'cuir')
    for i in range(8):
        x = 23.6 + i * 2.2
        y = 44.0 + i * .33
        F.motif(int(x), int(y), ["b", "B"], C)
    # la sangle de Fishbones, en travers du buste
    F.trait([(41.6, 31.0), (23.0, 44.6)], 1.5, 'cuir')

    # ---- la tête : visage pâle, frange en dents de scie, sourire détraqué
    F.p('tete')
    F.poly([(28.6, 24.0), (34.6, 24.0), (34.6, 29.6), (28.6, 29.6)], 'peau')
    F.rect(29, 28, 34, 28, 'peau:deep')
    F.poly([(22.6, 14.4), (39.8, 14.0), (40.6, 17.6), (40.6, 21.4), (39.6, 24.4), (37.0, 26.8), (33.6, 28.0),
            (30.4, 27.8), (27.0, 26.4), (24.4, 24.0), (22.8, 20.4)], 'peau')
    F.ell(23.2, 21.0, 1.6, 2.2, 'peau')
    # les cheveux : le crâne, les deux départs de tresses, la frange
    F.poly([(20.4, 21.4), (19.8, 15.0), (21.6, 10.2), (26.0, 7.0), (32.0, 6.2), (37.6, 7.6), (41.6, 11.2),
            (42.6, 16.0), (41.0, 15.0), (38.0, 13.4), (26.0, 13.6), (24.2, 18.0), (22.6, 22.4)], 'cheveux')
    # la frange : des pointes qui tombent sur le front, jusqu'aux sourcils
    F.poly([(24.0, 12.6), (41.0, 12.0), (41.8, 17.8), (40.2, 15.6), (38.8, 18.4), (37.2, 15.4), (35.4, 18.6),
            (33.6, 15.4), (31.8, 18.0), (30.0, 15.0), (28.2, 17.4), (26.8, 14.8), (25.2, 16.6)], 'cheveux')
    F.motif(27, 8, ["HH", " HHH"], C)
    F.trait([(30.0, 13.4), (30.0, 15.0)], .7, 'cheveux:shade')
    F.trait([(35.6, 13.2), (35.4, 15.0)], .7, 'cheveux:shade')
    # les grands yeux roses (cils noirs épais)
    # (retouche du 16/12 : des yeux au gabarit du roster, comme Leon et le
    # Gardien — deux lignes, le blanc côté nez, l'iris rose et sa pupille, le
    # reflet clair dessous — et les cils noirs qui rebiquent)
    if visage == 'folle':
        F.motif(26, 17, ["l", " lllll", " WjiiW", " WiIIW", "  WWW"], C)
        F.motif(35, 17, ["   l", "llll", "jiiW", "iIIW", "WWW"], C)
        F.motif(29, 23, ["rrrrrrr", "rdddddr", "rrtttrr", " rrrrr "], C)
    else:
        F.motif(26, 17, ["l", " lllll", " Wjiil", " WiIIi"], C)
        F.motif(35, 17, ["   l", "llll", "jiil", "iIIi"], C)
        F.motif(28, 23, ["r      r", " rddddr ", "  rrrr  "], C)
    F.motif(33, 21, [" P", "PK"], C, sur=('peau',))


    # ---- le bras lointain (avant) : nu, le nuage tatoué
    F.p('bras_l_avant')
    membre_conique(F, (44.4, 40.6), (45.0, 46.6), 4.4, 3.8, 'peau')
    for y in range(41, 48):                                                       # les bandes rayées rose et noir
        F.motif(42, y, ["RRRRRR" if y % 2 else "OOOOOO"], C, sur=('peau',))
    F.ell(45.0, 48.4, 2.0, 2.2, 'peau')

    # ---- le bras proche : nu, les nuages tatoués de l'épaule au poignet
    F.p('bras_p_haut')
    membre_conique(F, (21.6, 33.0), (18.6, 40.6), 5.2, 4.4, 'peau')
    F.motif(18, 34, [" nn", "n nn", "nn ", " n"], C, sur=('peau',))
    F.p('bras_p_avant')
    membre_conique(F, (18.6, 40.6), (18.2, 46.6), 4.4, 3.8, 'peau')
    for y in range(41, 48):                                                       # les bandes rayées rose et noir
        F.motif(15, y, ["RRRRRR" if y % 2 else "OOOOOO"], C, sur=('peau',))
    F.ell(18.0, 48.6, 2.1, 2.3, 'peau')
    F.motif(17, 49, [" k", "kk"], C, sur=('peau',))
    return F


def rendu(visage='normale'):
    return rendre(dessin(visage))


def sans_bras():
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant')))


VISAGES = ['folle']

if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'jinx.png', [rendu(v) for v in ['normale'] + VISAGES], k=6))
