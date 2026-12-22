# -*- coding: utf-8 -*-
# SWAG FRISBEE ZORD : le robot de hd_zord_v2.py, rendu ARTICULÉ.
# Mêmes pièces, même ordre, mêmes matières ; chaque partie reçoit une pose. Au repos (pose vide),
# construire() donne exactement la scène de hd_zord_v2.dessiner() (vérifié par export_zord.py).
# Le robot est vraiment reposé en 3D puis repeint : la lumière et les ombres suivent le mouvement.
#   py hd_zord_poses.py anim [images...]  -> planche-contact d'une animation, rendu complet
import sys, math
import numpy as np
import hd_zord_v2 as V2
from hd_zord_v2 import *          # noqa
O = V2.O
MARGE = 240                                       # la toile d'animation déborde de 240 px de chaque côté
O.W, O.H, O.SOL = 900 + 2 * MARGE, 640 + 2 * MARGE, 626 + MARGE
R_ = O.rot(7, 0, 0) @ O.rot(0, 40, 0); Ri = np.linalg.inv(R_)
ecr = lambda v: R_ @ np.asarray(v, float)          # robot -> écran (x droite, y haut, z vers nous)
mon = lambda v: Ri @ np.asarray(v, float)
PIECES = ['aile', 'cle', 'disque', 'jambe_g', 'jambe_d', 'bassin', 'torse', 'eclat', 'tete', 'epaule_g', 'requin', 'bras_g', 'arcs', 'bras_d', 'feu', 'epaule_d', 'basse_g', 'basse_d']


class ScenePose(V2.Scene2):
    def __init__(s, **k): super().__init__(**k); s.pc = ''; s.phase = None; s.tenu = False
    def fin(s, V, N, pid, val, ra, fixe, sh):
        v, r = super().fin(V, N, pid, val, ra, fixe, sh)
        if s.tenu: k = np.array([p['pc'] == 'disque' for p in s.P])[pid]; v, r = np.where(k, val, v), np.where(k, ra, r)      # disque en main : hors des lueurs du buste
        return v, r
    def _texte(s, p, txt, vers, r, v0, VAL, RA, FX):
        """Le nom peint sur la coque passe derrière les bras et le disque."""
        av = [a.copy() for a in (VAL, RA, FX)]; super()._texte(p, txt, vers, r, v0, VAL, RA, FX); k = (s.pid >= 0) & ~np.array([q['pc'] == 'torse' for q in s.P])[s.pid]
        for a, b in zip((VAL, RA, FX), av): a[k] = b[k]
    def aj(s, f, M=None, r='nuit', b=0.0, **k): M = super().aj(f, M, r, b, **k); s.P[-1]['pc'] = s.pc; return M


def verriere(c):
    """Celle de l'atelier, sans son repli à 1000 px : la toile d'animation est plus large."""
    q = c.w + .35 * c.u; c.r[:] = IDX['cyan']; c.v[:] = np.interp(q, [-1.1, -.3, .3, .9], [.22, .42, .62, .78])
    b = c.sx + c.sy; m = np.median(b); k = ((b > m - 9) & (b < m - 4)) | ((b > m - 2) & (b < m)); c.v[k] = .92; c.f[:] = True
O.verriere = V2.verriere = verriere


_roue = O.roue
def roue(S, M, R, ep, neon, qui='Flo, Noé, Mata'):
    _roue(S, M, R, ep, neon, qui)
    if S.phase is None: return                                      # en roulant : trois rayons sombres, on voit tourner
    for k in range(3): S.aj(plaque([(-R * .15, R * .16), (R * .15, R * .16), (R * .24, R * .84), (-R * .24, R * .84)], 0, 2.6, .5), M @ T(-ep) @ FACE['dr'] @ T(rz=S.phase + 120 * k), 'joint', b=-.10, ar=0, qui=qui)
O.roue = roue


def lisse(x): return x * x * (3 - 2 * x)
def norme(v): v = np.asarray(v, float); return v / np.linalg.norm(v)


# ------------------------------------------------------------------ repos
BU = T(0, 206, 2, rx=11, ry=-5) @ T(0, -188, 0)
b0 = lambda x, y, z: pt(BU, (x, y, z))
SG, EG, WG = b0(116, 296, 0), np.array((148, 246, 4.)), np.array((144, 264, 146.))
SD, ED, WD = b0(-128, 292, 4), np.array((-184, 254, -10.)), np.array((-226, 172, 10.))
BRAS = dict(g=(ecr(WG - SG), ecr(EG - (SG + WG) / 2), ecr((-7, 5, 40)), ecr((-1, .45, 0)), ecr((0, 1, 0))),
            d=(ecr(WD - SD), ecr(ED - (SD + WD) / 2), ecr((-4, -40, 8)), ecr((.2, 0, 1)), ecr((.25, 0, 1))))
JAMBE = dict(g=((34, 172, 6), (72, 124, 66), (86, 50, 50), 10), d=((-34, 172, -6), (-70, 110, -36), (-94, 50, -88), -14))
BASE = dict(b=(0, 0), hr=0, t=(0, 0), pen=0, tor=0, rx=0, te=(0, 0), tp=0, ty=0, tx=0, eg=(0, 0), ed=(0, 0), rq=(0, 0), rr=0, cl=0, ci=(0, 0), ai=(0, 0), ao=1.0, aa=0.0, af=0.0, ar=0,
            bg=None, bd=None, mg='poing', md='poing', dq=None, dc=0.0, dp=0, co=0.0, cp=0, pg=(0, 0, 0), pd=(0, 0, 0), cg=0, cd=0, ig=0, id=0, kg=None, kd=None, feu=0, arc=0, tl=0, zg=0, zd=0, son=0, roue=None, arcs=True)


def rot_ecran(pen, tor, rx=0):
    """Rotation du robot : penché de « pen » degrés vers la droite de l'écran, tourné de « tor » autour de la verticale."""
    if not (pen or tor or rx): return np.eye(3)
    return Ri @ rot(0, 0, -pen) @ R_ @ rot(0, tor, 0) @ rot(rx, 0, 0)


def autour(p, Q, d=(0, 0)):
    M = np.eye(4)
    if not any(np.abs(d) > 1e-9) and (Q == np.eye(3)).all(): return M
    M[:3, :3] = Q; M[:3, 3] = np.asarray(p, float) - Q @ np.asarray(p, float) + mon((d[0], d[1], d[2] if len(d) > 2 else 0)); return M


# --------------------------------------------------------------------- jambe
def jambe(S, cote, W, q):
    """Copie articulée de hd_zord_v2.jambe : hanche sur le bassin, genou calculé, pied posé où on veut."""
    sg = 1 if cote == 'g' else -1; h0, g0, c0, cap0 = JAMBE[cote]; masse = -.05 if sg > 0 else -.02; ht = 50
    h = pt(W, h0); dp = q['p' + cote]; c = np.array(c0, float) + mon(dp); cap = cap0 + q['c' + cote]; g = np.array(g0, float)
    if np.abs(h - h0).max() > 1e-9 or any(dp) or q['k' + cote] is not None:
        l1, l2 = dist(h0, g0), dist(g0, c0); u = c - h; d = np.linalg.norm(u); u /= d
        if d > (l1 + l2) * .995: c = h + u * (l1 + l2) * .995; d = (l1 + l2) * .995
        pole = np.array(g0, float) - (np.array(h0, float) + np.array(c0, float)) / 2 if q['k' + cote] is None else mon(q['k' + cote]); pole = norme(pole - u * (pole @ u))
        a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); g = h + u * a + pole * math.sqrt(max(l1 * l1 - a * a, 0))
    S.gr = S.pc = 'jambe_' + cote; S.masse = masse; S.jour = jo = .52 if sg < 0 else .34; fr = (math.sin(math.radians(cap)), .25, math.cos(math.radians(cap)))
    M = seg(h, g, fr); L = dist(h, g); rotule(S, T(*h), 20, 20)
    S.aj(coque([(10, 20, 22, 8), (-8, 31, 32, 11), (-L * .50, 33, 34, 12), (-L * .82, 26, 26, 9), (-L * .96, 19, 19, 7)]), M, 'nuit', b=.0)
    S.aj(plaque([(-20, 4), (20, 4), (27, -L * .30), (19, -L * .72), (-19, -L * .72), (-27, -L * .30)], 24, 40, 5), M, 'blanc', b=.05, motif=bande('y', -L * .56, -L * .45), riv=[(-14, -4, 40), (14, -4, 40)], l=[[(-22, -L * .22, 40), (22, -L * .22, 40)]])
    f = M @ FACE['dr']; S.aj(plaque([(-20, 8), (18, 10), (26, -L * .26), (16, -L * .70), (-14, -L * .70), (-26, -L * .30)], 24, 39, 5), f, 'blanc', b=.0, motif=bande('y', -L * .56, -L * .45), riv=[(-14, 2, 39), (12, 3, 39)])
    if sg < 0:
        S.aj(plaque([(-15, 0), (15, 0), (17, -L * .26), (0, -L * .42), (-17, -L * .26)], 37, 42, 1.5), f, 'nuit', b=.06)
    if sg < 0: S.jour = .8; coffre(S, M @ T(-2, -L * .33, 39), 21); S.jour = jo
    piston(S, pt(M, (-16, -L * .5, -36)), pt(seg(g, c, fr), (-14, -20, -34)), 5)
    rotule(S, T(*g), 19, 25)
    M = seg(g, c, fr); L = dist(g, c); Q = 'Massine'
    S.aj(coque([(-4, 20, 21, 8), (-16, 31, 31, 11), (-L * .66, 38, 37, 13), (-L * .98, 31, 32, 11)]), M, 'nuit', b=.0, motif=panneaux([-L * .34, -L * .84], [], [14]), qui=Q)
    S.aj(plaque([(-20, -10), (20, -10), (31, -L * .54), (22, -L * .99), (-22, -L * .99), (-31, -L * .54)], 27, 45, 6), M, 'blanc', b=.05, motif=bande('y', -L * .82, -L * .69), l=[[(-26, -L * .60, 45), (26, -L * .60, 45)], [(-13, -L * .26, 45), (0, -L * .40, 45), (13, -L * .26, 45)]], riv=[(-19, -L * .52, 45), (19, -L * .52, 45)], qui=Q)
    for x in (-1, 1): S.aj(plaque([(x * 5, -L * .44), (x * 17, -L * .40), (x * 22, -L * .54), (x * 5, -L * .60)], 43, 49, 2), M, 'nuit', b=.05, qui=Q)
    m = M @ T(-37, -L * .50, -5) @ FACE['dr']; bt = q['son']
    S.aj(plaque([(-30, -30), (-24, -36), (24, -36), (30, -30), (32, 20), (22, 34), (-22, 34), (-32, 20)], -12, 9, 4), m, 'joint', b=.0, env=.12, riv=[(-25, -29, 9), (25, -29, 9), (-23, 26, 9), (23, 26, 9)], qui=Q)
    S.pc = 'basse_' + cote                                                                  # les haut-parleurs, à part : ils battent sans redessiner la jambe
    if bt: basse(S, m @ T(0, -11, 9 + bt * 1.5) @ T(s=1 + .07 * bt), 22); basse(S, m @ T(0, 21, 9 + bt) @ T(s=1 + .12 * bt), 9.5, neon='cyan')      # le caisson bat
    else: basse(S, m @ T(0, -11, 9), 22); basse(S, m @ T(0, 21, 9), 9.5, neon='cyan')
    S.pc = 'jambe_' + cote; k = M @ T(0, 6, 22)
    if sg > 0: casque2(S, T(*g) @ T(0, 6, 12, ry=cap, rx=52), 27)
    if sg < 0: S.aj(plaque([(-22, 16), (0, 30), (22, 16), (27, -4), (0, -30), (-27, -4)], -6, 16, 6), k, 'blanc', b=.05); S.aj(plaque([(-11, 8), (0, 15), (11, 8), (13, -2), (0, -15), (-13, -2)], 12, 20, 2.5), k, 'or', env=.3, b=.04)
    Q = 'Flo, Noé, Mata'; m = T(*c, ry=cap); b = 27
    if q['i' + cote]: m = m @ T(rx=q['i' + cote])
    S.aj(coque([(12, 25, 26, 9), (0, 29, 30, 10), (-8, 28, 30, 10)]), m, 'joint', b=.04, env=.2, qui=Q)
    S.phase = q['roue']; patin(S, m, 124, b, ht, R=17, talon=.40, qui=Q, sangles=()); S.phase = None
    S.aj(plaque([(-54, -ht + 24), (-34, -ht + 20), (-26, 6), (-46, 10), (-56, -8)], -b - 3, b + 3, 7), m @ PROFIL, 'nuit', b=.06, qui=Q)
    S.aj(plaque([(-10, 10), (12, 8), (40, -14), (36, -22), (4, -8)], -b + 4, b - 4, 6), m @ PROFIL, 'nuit', b=.08, qui=Q); boulon(S, m @ T(-b - 1, -8, -6) @ FACE['dr'], 10, 5, 'or', Q)
    S.masse = S.jour = 0
    return (h, g, c, M)


def aile(S, D, q):
    """L'aile de hd_zord_v2, lame par lame : ouverture, balancement qui court de haut en bas."""
    S.gr = S.pc = 'aile'; x, y = -86, 334; ph, A, k0 = q['af'], q['aa'], q['ao']
    an = lambda a, r: a if k0 == 1 and not A else 86 + (a - 86) * k0 + A * math.sin(ph - (a - 50) * .045 - r * .8)
    lo = 1 + max(0, k0 - 1) * .28
    for k, (a, L, w) in enumerate([(50, 216, 32), (62, 250, 35), (74, 266, 36), (86, 262, 36), (98, 240, 34), (110, 204, 31), (122, 160, 27)]):
        lame_lumiere(S, D @ S.plan(x, y - k * 4, -152 + k * 3, rz=an(a, 0)) @ T(0, 34, 0), L * lo, w, -.10)
    for k, (a, L, w) in enumerate([(56, 148, 28), (69, 172, 30), (82, 180, 31), (95, 170, 30), (108, 144, 28)]):
        lame_lumiere(S, D @ S.plan(x, y - k * 4, -122 + k * 3, rz=an(a, 1)) @ T(0, 30, 0), L * lo, w, .04)
    for k, (a, L, w) in enumerate([(62, 84, 22), (77, 98, 24), (92, 96, 24), (106, 80, 22)]):
        lame_lumiere(S, D @ S.plan(x, y - k * 4, -98 + k * 3, rz=an(a, 2)) @ T(0, 34, 0), L * lo, w, .14)
    for k, a in enumerate((52, 66, 80, 94, 108, 121)):
        m = D @ S.plan(x, y - k * 3, -86 + k, rz=an(a, 1)); S.aj(plaque([(-11, 14), (-13, 44), (-6, 66), (0, 74), (7, 64), (13, 44), (11, 14)], 0, 8, 3), m, 'nuit' if k % 2 else 'blanc', b=.0, motif=bande('y', 48, 53), riv=[(0, 36, 8)], qui='Luminae')
    m = D @ S.plan(x, y - 6, -74, rz=84); S.aj(plaque([(-40, -20), (-46, 10), (-26, 36), (24, 36), (44, 12), (40, -20)], 0, 14, 5), m, 'nuit', b=.03, l=[[(-30, 14, 14), (28, 14, 14)]], riv=[(-26, 24, 14), (24, 24, 14)], qui='Luminae')


def pointes(n, r0, r1, l, g=None):
    """Étoile de lumière : n pointes effilées, de longueurs variées."""
    P = []
    for k in range(n):
        a = 2 * math.pi * k / n; e = math.pi / n; R = r1 * (1 if g is None else g[k % len(g)])
        P += [(r0 * math.cos(a - e), r0 * math.sin(a - e)), (r0 * l * math.cos(a - e * .3), r0 * l * math.sin(a - e * .3)), (R * math.cos(a), R * math.sin(a)), (r0 * l * math.cos(a + e * .3), r0 * l * math.sin(a + e * .3))]
    return P


def disque(S, M, R, c=0.0, ph=0):
    """Le disque ; c = charge de lumière (0 à 1), ph = image du scintillement."""
    S.pc = 'disque'; V2.disque(S, M, R)
    if c <= 0: return
    Q = 'Swag Frisbee Club'; g = [(1, .72, .86, .66), (.76, 1, .68, .90), (.90, .70, 1, .74), (.68, .88, .74, 1)][ph % 4]
    r1 = R * (1.02 + .42 * c)
    S.aj(plaque(pointes(20, R * .90, r1, 1.03, g), -12, -10, .2), M @ T(rz=9 * (ph % 2)), 'lame', lum=.5 + .2 * c, ar=0, ombre=False, fil=False, qui=Q)
    S.aj(plaque(pointes(20, R * .88, R * (1 + .22 * c), 1.02, g[::-1]), -9, -7, .2), M @ T(rz=9 * (ph % 2)), 'lame', lum=.96, ar=0, ombre=False, fil=False, qui=Q)
    ce = R * (.18 + .62 * c)
    def coeur_(k): d = np.hypot(k.x, k.y) / ce; k.v[:] = np.interp(d, [0, .45, .78, .92, 1], [.99, .97, .74, .52, .97]) + .03 * (ph % 2); k.f[:] = True
    S.aj(plaque(pointes(12, ce * .86, ce * 1.12, 1.02, g), 9, 9.6, .1), M @ T(rz=15 * ph), 'lame', lum=.62, ar=0, ombre=False, fil=False, qui=Q)
    S.aj(tour([(ce, 8), (ce, 10.5), (.1, 10.6)], 48, 'z'), M, 'lame', lum=.9, motif=coeur_, ar=0, ombre=False, fil=False, qui=Q)
    S.aj(tour([(R * .86, 8), (R * .86, 11), (R * .80, 11), (R * .80, 8)], 64, 'z', an=True), M, 'rose', lum=.70 + .25 * c, ar=0, ombre=False, qui=Q)


DISQUE0 = (24, 380, -112, 16, 0, 0)               # x, y, profondeur, ry, rx, rz : sur le dos


# ====================================================================== le robot
def construire(p=None):
    q = dict(BASE); q.update(p or {}); S = ScenePose(yaw=40, pitch=7, cx=452 + MARGE, lum=(-.34, .70, .63)); info = {}
    W = autour((0, 170, 0), rot(0, q['hr'], 0), q['b'])                                            # bassin
    RT = rot_ecran(q['pen'], q['tor'], q['rx']); dt = (q['b'][0] + q['t'][0], q['b'][1] + q['t'][1]); D = autour((0, 206, 2), RT, dt)
    def suit(p0, Q=None, d=(0, 0)):
        """Une pièce accrochée au buste : son attache suit, au pixel entier ; son orientation peut rester à elle."""
        e = ecr(pt(D, p0) - np.asarray(p0, float)); return autour(p0, RT if Q is None else Q, (round(e[0]) + d[0], round(e[1]) + d[1]))
    B, Bc = D @ BU, D @ T(0, 206, 2, rx=11, ry=-5) @ T(s=1.2) @ T(0, -188, 0)
    # ------------------------------------------------------ les bras : longueurs fixes, coude calculé
    def bras(c, s0, e0, w0):
        """q['bg'] / q['bd'] = 5 vecteurs d'écran : poignet depuis l'épaule, côté du coude, sens de la main, dessus de la main, dessus de l'avant-bras."""
        ep = q['e' + c]; s = pt(suit(s0, np.eye(3), ep), s0)
        v = q['b' + c]; m0 = np.array((-7, 5, 40.)) if c == 'g' else np.array((-4, -40, 8.)); f0 = (-1, .45, 0) if c == 'g' else (.2, 0, 1)
        av = mon((0, 0, q['z' + c]))                                                                # avant-bras avancé vers nous : rien ne change à l'écran, sauf qui passe devant
        if v is None: e, w = s + (e0 - s0), s + (w0 - s0); return s, e, w, seg(w, w + m0, f0), None
        l1, l2 = np.linalg.norm(e0 - s0), np.linalg.norm(w0 - e0); u = mon(v[0]); d = np.linalg.norm(u); u = u / d; d = min(max(d, abs(l1 - l2) + 6), (l1 + l2) * .998); w = s + u * d
        po = mon(v[1]); po = norme(po - u * (po @ u)); a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); e = s + u * a + po * math.sqrt(max(l1 * l1 - a * a, 0))
        if c == 'g' and q['tl']: w = w + norme(w - e) * q['tl']                                     # l'avant-bras coulisse sur son vérin
        w = w + av; return s, e + av, w, seg(w, w + mon(norme(v[2])) * 40, mon(v[3])), mon(v[4])
    AG, AD = bras('g', SG, EG, WG), bras('d', SD, ED, WD)
    # ------------------------------------------------------------------ le dos
    aile(S, suit(mon((-86, 334, -100)), rot_ecran(q['pen'] + q['ar'], 0), q['ai']), q)
    if q['dq'] == 'absent' and q['pen'] > 8:                                                         # le disque parti, on voit ce qui tient l'aile : un bras à deux plaques et son vérin
        m = D @ S.plan(-86, 330, -88); Q = 'Luminae'
        S.aj(plaque([(-16, 26), (24, 34), (120, 8), (128, -44), (92, -62), (30, -30), (-20, -28)], 0, 12, 5), m, 'nuit', b=.02, motif=bande('x', 52, 60), riv=[(8, 0, 12), (34, 10, 12), (74, -2, 12), (74, -34, 12)], qui=Q)
        S.aj(plaque([(4, -16), (30, -14), (104, -50), (100, -72), (84, -76), (12, -38)], -10, -2, 4), m, 'blanc', b=.0, riv=[(20, -26, -2)], qui=Q)
    S.gr = S.pc = 'cle'; S.jour = .7; cle2(S, suit(mon((0, 372, -150)), rot_ecran(q['pen'] + q['cl'], 0), q['ci']) @ S.plan(-116, 508, -150, rz=40), 520, 1.0); S.jour = 0
    if q['dq'] is None: Md = suit(mon((24, 380, -112)), rot_ecran(q['pen'], 0)) @ S.plan(24, 380, -112, ry=16, rz=0)
    elif q['dq'] != 'absent':                                                                       # tenu : décalage depuis la main
        x, y, z, ry, rx, rz = q['dq'][1:]; x, y, z = ecr(pt((AG if q['dq'][0] == 'g' else AD)[3], (0, -66, 0))) + (x, y, z); Md = S.plan(x, y, z, ry=ry) @ T(rx=rx) @ T(rz=rz)
    if q['dq'] != 'absent': disque(S, Md, 124, q['dc'], q['dp']); info['disque'] = pt(Md, (0, 0, 0))
    S.gr = S.pc = 'torse'; S.masse = -.08
    S.aj(coque([(196, 48, 22, 10), (236, 62, 32, 12), (300, 62, 32, 12), (324, 44, 22, 8)]), B @ T(0, 0, -72), 'nuit', qui='Le vaisseau')
    S.masse = 0; S.gr = S.pc = 'jambe_g'; n0 = len(S.P)
    # ------------------------------------------------------------------ jambes
    Mt0 = seg(JAMBE['g'][1], JAMBE['g'][2], (math.sin(math.radians(10)), .25, math.cos(math.radians(10))))
    S2 = ScenePose(yaw=40, pitch=7, cx=452); Mt = jambe(S2, 'g', W, q)[3]; F = Mt @ np.linalg.inv(Mt0) if np.abs(Mt - Mt0).max() > 1e-9 else np.eye(4)
    S.jour = .5; m = F @ S.plan(152, 96, -34, rz=-7); fusee(S, m, 108, 15)
    for y in (-14, 12): S.aj(tour([(16.5, y), (16.5, y + 6)], 16), m, 'nuit', b=.06, qui='Bâtisseur'); S.aj(bloc(-40, -10, y, y + 6, -5, 5, 2), m, 'joint', b=.02, qui='Bâtisseur')
    S.jour = 0
    jg = jambe(S, 'g', W, q); jd = jambe(S, 'd', W, q)
    # ------------------------------------------------------------------ bassin
    S.gr = S.pc = 'bassin'; P = W @ T(0, 0, 0, ry=6)
    S.aj(coque([(150, 26, 24, 9), (166, 42, 34, 12), (192, 48, 38, 13), (202, 42, 32, 10)]), P, 'nuit', b=-.02)
    for sg in (-1, 1): S.aj(plaque([(-20, 22), (20, 22), (27, -4), (15, -34), (-17, -28), (-25, 0)], -4, 7, 4), P @ T(sg * 33, 142, 44, rx=-16, ry=sg * 18), 'blanc', b=.03, motif=bande('y', -14, -7), riv=[(-13, 15, 7), (13, 15, 7)])
    m = P @ T(-33, 142, 44, rx=-16, ry=-18); S.jour = .6; S.aj(plaque([(-14, 4), (14, 4), (15, -12), (0, -25), (-15, -12)], 5, 10, 1.5), m, 'nuit', b=.05, qui='Alberto'); trefle(S, m @ T(0, -8, 10), 11); S.jour = 0
    m = P @ T(-50, 170, -2) @ FACE['dr'] @ T(rx=-12)
    S.aj(plaque([(-30, 26), (30, 26), (34, -4), (22, -32), (-22, -32), (-34, -4)], -5, 7, 4), m, 'nuit', b=.05)
    S.aj(coque([(196, 38, 30, 10), (208, 40, 32, 10), (222, 38, 30, 10)]), W, 'joint', b=-.02, l=[[(-34, y, 31), (34, y, 31)] for y in (204, 212)])
    for sg in (-1, 1): piston(S, pt(W, (sg * 34, 190, 26)), pt(W, b0(sg * 44, 226, 34)), 5.5)
    S.jour = .6; casino(S, P @ T(-7, 168, 74, rx=-8), 86, 34, 22); S.jour = 0
    # ----------------------------------------------- le poitrail : le nez du vaisseau
    S.gr = S.pc = 'torse'; V = 'Le vaisseau'
    def ventre(c): bande('y', 233, 239)(c); k = (np.abs(c.y - 262) < .45) & (c.z < 20) | (np.abs(c.z - 6) < .45) | (np.abs(c.y - 214) < .45) & (c.z < 26); c.v[k] -= .14
    S.aj(coque([(188, 36, 30, 0), (198, 50, 40, 0), (218, 62, 49, 0), (248, 68, 54, 0), (274, 66, 50, 0), (292, 54, 40, 0), (302, 36, 28, 0)], n=40, e=2.9), Bc, 'nuit', b=.03, env=.22, motif=ventre, qui=V)
    for sg in (-1, 1):
        m = Bc @ T(sg * 29, 260, 47, ry=sg * 14, rx=-4)
        S.aj(plaque([(sg * -23, -15), (sg * -23, 2), (sg * 22, 20), (sg * 28, 2), (sg * 16, -15)], -4, 6, 2), m, 'orange', b=.06, qui=V)
        S.aj(plaque([(sg * -19.5, -11.5), (sg * -19.5, 0), (sg * 20, 15.5), (sg * 23.5, 1), (sg * 14, -11.5)], 0, 8, 1), m, 'cyan', motif=verriere, qui=V)
        S.aj(plaque([(sg * -27, -1), (sg * -27, 17), (sg * 30, 41), (sg * 37, 22)], -4, 17, 4), m, 'blanc', b=.04, riv=[(sg * -20, 9, 17), (sg * 27, 28, 17)], qui=V, l=[[(sg * 4, 12, 17), (sg * 1, 27, 17)]])
        S.aj(plaque([(sg * 2, 0), (sg * 27, 0), (sg * 33, -20), (sg * 22, -42), (sg * 11, -42)], -2, 11, 3.5), Bc @ T(sg * 30, 236, 40, ry=sg * 24), 'nuit', b=.04, riv=[(sg * 22, -6, 11), (sg * 26, -18, 11)], qui=V)
        grille(S, Bc @ T(sg * 47, 224, 45, ry=sg * 34), 13, 12, 3, 'or', qui=V)
    coeur(S, Bc @ T(0, 283, 60, rx=-6), 13); info['coeur'] = pt(Bc, (0, 283, 66)); co = q['co']
    S.aj(plaque([(-38, 6.5), (38, 6.5), (35, -6), (-35, -6)], -4, 9, 2), Bc @ T(0, 235, 49), 'blanc', b=.17, qui=V)
    S.texte(pt(Bc @ T(0, 235, 58), (-23, 2.0, 0)), 'AEROWORLD', tuple(D[:3, :3] @ np.array((1, 0, 0.))), 'nuit', .15)
    m = Bc @ T(0, 214, 47, rx=6)
    S.aj(plaque([(-35, 12), (35, 12), (26, -19), (-26, -19)], -6, 3, 1), m, 'joint', b=-.20, qui=V)
    for k in range(4): x = -25 + 16.7 * k; g = 1 if k in (1, 2) else .70; S.aj(plaque([(x - 7.6, 12), (x + 7.6, 12), (x + 6, 12 - 18 * g), (x - 6, 12 - 18 * g)], 0, 9, 2), m, 'blanc', b=.16, qui=V)
    for x in (-19, 0, 19): S.aj(plaque([(x - 7, -19), (x, -9), (x + 7, -19)], 0, 7, 1.5), m, 'blanc', b=.0, qui=V)
    S.aj(plaque([(-34, 6), (34, 6), (20, -10), (-20, -10)], -8, 11, 3), Bc @ T(0, 192, 43, rx=12), 'nuit', b=.05, qui=V)
    S.aj(coque([(318, 60, 40, 14), (332, 50, 34, 12), (340, 30, 26, 8)]), B @ T(0, -2, -2), 'nuit', b=.02, qui=V)
    if co > 0:                                                                                      # le cœur de Luminae s'embrase
        S.gr = S.pc = 'eclat'; m = S.vue(pt(Bc, (0, 283, 72)), rz=[8, -5, 14, 2][q['cp'] % 4], dz=20); g = [(1, .50, .72, .44), (.86, .58, .60, .52), (1, .42, .82, .50), (.90, .56, .66, .40)][q['cp'] % 4]
        for r0, r1, v, z in ((13, 86, .56, 0), (11, 64, .80, 1), (9, 44, .99, 2)): S.aj(plaque(pointes(8, r0 * (.7 + .5 * co), r1 * co, 1.15, g), z, z + .8, .1), m, 'lame', lum=v, ar=0, ombre=False, fil=False, qui='Luminae')
    # ------------------------------------------------------ bras gauche : le poing
    S.gr = S.pc = 'bras_g'; s, e, w, mm, fa = AG; rg = q['bg'] is None
    S.masse = -.05; S.aj(coque([(-32, 20, 20, 7), (26, 20, 20, 7)]), autour(SG, np.eye(3), ecr(s - SG)) @ BU @ T(88, 298, 0, rz=90), 'joint', env=.3, qui='Zaun')
    ei = e - mon((0, 0, q['zg'])) if q['zg'] else e; M = seg(s, ei); S.aj(coque([(0, 22, 22, 8), (-dist(s, ei), 20, 20, 8)]), M, 'nuit', b=-.04, qui='Winston'); rotule(S, T(*e), 21, 23, qui='Winston'); S.masse = 0
    M = seg(e, w, (0, 1, 0) if rg else fa); L = dist(e, w); Q = 'Winston'
    if q['tl'] and not rg:
        l = q['tl']; S.aj(tour([(13, 0), (13, -l - 16)], 18), M, 'blanc', env=.8, b=.04, qui=Q); S.aj(tour([(19, -8), (21, -12), (21, -20), (17, -24)], 18), M, 'joint', env=.35, qui=Q)
        for k in range(int(l // 14)): S.aj(tour([(14, -26 - 14 * k), (16, -28 - 14 * k), (16, -31 - 14 * k), (14, -33 - 14 * k)], 18), M, 'or', env=.45, qui=Q)
        M = M @ T(0, -l, 0); L -= l
    S.aj(coque([(2, 18, 18, 7), (-10, 29, 28, 9), (-24, 30, 29, 10), (-28, 24, 24, 9)]), M, 'bleu', b=-.02, qui=Q)
    S.jour = .8; S.aj(tour([(17, -20), (17, -62)], 18), M, 'joint', b=.0, env=.3, qui=Q)
    for k in range(4): S.aj(tour([(17, -30 - 8 * k), (26, -31.5 - 8 * k), (26, -35 - 8 * k), (17, -36.5 - 8 * k)], 24), M, 'or', env=.45, b=-.02, qui=Q)
    S.jour = .4
    S.aj(coque([(-60, 24, 24, 9), (-64, 33, 32, 11), (-L + 6, 37, 36, 12), (-L, 28, 28, 9)]), M, 'bleu', b=.0, env=.1, motif=bande('y', -72, -68, 'cyan', .1), qui=Q)
    for f in ('av', 'dr'):
        m = M @ FACE[f] @ T(0, 0, 34); S.aj(plaque([(-18, -66), (18, -66), (24, -L * .84), (15, -L - 3), (-15, -L - 3), (-24, -L * .84)], -2, 5, 2), m, 'blanc', b=.0, qui=Q)
        S.aj(plaque([(-10, -74), (10, -74), (7, -L + 5), (-7, -L + 5)], 4, 7, 1), m, 'cyan', motif=verriere, qui=Q)
    main(S, mm, 84, 1, 'bleu', env=.12, qui=Q, plaq='blanc', pose=q['mg']); S.jour = 0; info['poing'] = pt(mm, (0, -72, 0)); info['Mg'] = mm
    # arcs électriques : au repos ceux de la planche ; sinon tendus de la bobine au poing, les deux bouts sur le métal
    S.pc = 'arcs'
    if q['arcs'] and q['arc'] == 0 and rg:
        d = ecr(e - EG)
        for (x0, y0), (x1, y1), sd in (((168, 224), (272, 212), 3), ((146, 298), (232, 318), 5)): arc(S, (x0 + d[0], y0 + d[1]), (x1 + d[0], y1 + d[1]), sd)
    elif q['arcs']:
        a0, a1 = ecr(pt(M, (0, -40, 0)))[:2], ecr(info['poing'])[:2]; u = norme(a1 - a0); no = np.array([-u[1], u[0]]); h = q['arc']; g = np.random.default_rng(h * 7 + 1); lg = max(np.linalg.norm(a1 - a0), 46)
        for j, c in enumerate((1, -1)):
            if (h + j) % 4 == 3: continue
            A0, A1 = a0 + no * c * 19, a0 + u * lg * (.80 if j else .96) + no * c * 26; n = 7; bo = (30, 22, 36, 26)[(h + 2 * j) % 4]
            Q_ = [A0 + (A1 - A0) * k / n + no * c * (bo * math.sin(math.pi * k / n) + (g.uniform(3, 7) * (1 if k % 2 else -1) if 0 < k < n else 0)) for k in range(n + 1)]; v_ = lambda p, d=0: S.Ri @ np.array([p[0], p[1] + d, 190.])
            S.trait([v_(p, -1) for p in Q_], r='cyan', v=.7, libre=True); S.trait([v_(p, 1) for p in Q_], r='cyan', v=.5, libre=True); S.trait([v_(p) for p in Q_], r='blanc', v=.99, libre=True)
            k = 3 + h % 2; S.trait([v_(Q_[k]), v_(Q_[k] + u * 7 + no * c * 9), v_(Q_[k] + u * 17 + no * c * 11)], r='cyan', v=.95, libre=True)
    # ------------------------------------------- épaule gauche, tuyaux, requin
    S.gr = S.pc = 'epaule_g'; E = suit(b0(122, 304, 0), None, q['eg']) @ BU; m = E @ T(122, 304, 0, rz=6)
    S.aj(coque([(-42, 32, 32, 12), (-26, 43, 41, 15), (12, 46, 44, 16), (32, 36, 36, 13), (40, 20, 20, 8)]), m, 'blanc', b=-.02, motif=bande('y', -28, -20), qui='Jinx')
    S.aj(plaque([(-30, 24), (30, 24), (40, 6), (30, -12), (-30, -12), (-40, 6)], 30, 50, 5), m @ T(0, 0, -2), 'nuit', b=.04, riv=[(-28, 14, 50), (28, 14, 50)], qui='Triade de Targon'); targon2(S, m @ T(0, 2, 46), 30)
    ep = lambda *c: tuple(pt(E, c))
    for k in range(3): S.aj(cable([ep(108 - k * 9, 340, 10 + k * 6), ep(88 - k * 8, 352 - k * 3, 20 + k * 6), ep(66 - k * 4, 334, 34 + k * 3), ep(58, 312 - k * 7, 44)], 4.2, 8), None, 'vert', env=.2, b=.02, qui='Zaun')
    S.gr = S.pc = 'requin'; S.masse = -.03; m = suit(b0(152, 344, 6), rot_ecran(q['pen'] + q['rr'], q['tor'], q['rx']), (q['eg'][0] + q['rq'][0], q['eg'][1] + q['rq'][1])) @ BU @ T(152, 344, 6, rx=-44, ry=14)
    S.aj(coque([(-14, 16, 20, 6), (0, 20, 22, 6), (8, 14, 18, 5)]), m @ T(-4, -8, -4), 'joint', env=.3, qui='Jinx'); requin2(S, m @ T(0, 18, 14, rx=9), 116, 18); S.masse = 0; info['requin'] = pt(m @ T(0, 18, 14, rx=9), (0, 0, 80)); info['requin2'] = pt(m @ T(0, 18, 14, rx=9), (0, 0, 20))
    # ------------------------------------- bras droit : cloche, beffroi, main d'or
    S.gr = S.pc = 'bras_d'; s, e, w, mm, fa = AD; rd = q['bd'] is None; Sd = autour(SD, np.eye(3), ecr(s - SD)) @ BU
    S.masse = -.08; S.aj(coque([(-34, 22, 22, 8), (30, 22, 22, 8)]), Sd @ T(-92, 304, 2, rz=90), 'joint', env=.3); rotule(S, Sd @ T(-88, 304, 2), 26, 14)
    M = seg(s, e); S.aj(coque([(6, 21, 21, 8), (-dist(s, e), 22, 22, 8)]), M, 'nuit', b=-.05); S.masse = -.03; rotule(S, T(*e), 22, 25); S.masse = 0; M1 = np.eye(4) if rd and (s == SD).all() else M @ np.linalg.inv(seg(SD, ED))
    M = seg(e, w, (.25, 0, 1) if rd else fa); L = dist(e, w); beffroi_blinde(S, M @ T(0, -6, 0), L, 30)
    for z in (-14, 16): piston(S, tuple(pt(M, (20, -L * .30, z + 18))), pt(M1, b0(-104, 262, z + 10)), 5)
    main(S, mm, 94, -1, plaq=None, b=-.02, pose=q['md']); info['or'] = pt(mm, (0, -60, 0)); info['Md'] = mm
    S.pc = 'feu'
    for i, (f, u, h_, dz) in enumerate((('dr', -11, 26, 3), ('dr', 11, 20, 3), ('av', -11, 20, 3), ('av', 11, 26, 3))):
        N = M @ T(0, -6, 0) @ FACE[f]; p = pt(N, (u, -L * .69, 31)); k = (q['feu'] + (i if q['feu'] else 0)) % 4
        if (R_ @ N[:3, 2])[2] < .22: continue                                                        # la fenêtre nous tourne le dos
        ds = ecr(N[:3, 1]); inc = 0 if rd else -max(-24, min(24, math.degrees(math.atan2(ds[0], abs(ds[1]) + .2)) * .4))
        if k == 0: flamme(S, S.vue(p, rz=(8 if u < 0 else -4) + inc, dz=4), h_ + 9, 15)
        else: flamme(S, S.vue(p, rz=(8 if u < 0 else -4) + inc + (0, 9, -7, 4)[k], dz=4) @ T(s=((1, -1, 1, -1)[k], 1, 1)), (h_ + 9) * (1, 1.22, .86, 1.10)[k], 15 * (1, .9, 1.08, .94)[k])
    S.gr = S.pc = 'epaule_d'; E = suit(b0(-126, 350, 4), None, q['ed']) @ BU; m = E @ T(-126, 350, 4, rz=-15, rx=-4); cloche_blindee(S, m, 60, 92); info['cloche'] = pt(m, (0, -60, 0))
    for z in (-22, 26): piston(S, pt(E, (-66, 330, z)), tuple(pt(m, (42, -30, z))), 6)
    # ------------------------------------------------------------------- tête
    S.pc = 'tete'; tete(S, suit(b0(0, 331, 16), rot_ecran(q['tp'], q['ty'], q['tx']), q['te']) @ BU @ T(0, 331, 16, ry=17, rx=-6, s=1.13))
    # ------------------------------------------------------- lueurs et grandes masses
    co = round(co * 2) / 2; S.tenu = q['dq'] not in (None, 'absent')
    S.lampe(pt(Bc, (0, 283, 70)), 46 + 40 * co, .95, 'ambre'); S.lampe(pt(Bc, (0, 283, 70)), 90 + 70 * co, .25 + .45 * co, 'ambre')
    for sg in (-1, 1): S.lampe(pt(Bc, (sg * 30, 246, 58)), 30, .62, 'cyan', 10)
    S.lampe(pt(D, S.Ri @ np.array([-112, 344, -40.])), 74, .85 if not (q['tor'] or q['pen']) else .20, 'ambre', 0)
    S.lampe(pt(M, (-34, -L * .7, 20)), 34, .55, 'rose', 8); S.lampe(pt(M, (16, -L * .7, 40)), 30, .5, 'rose', 8)
    if q['dc'] > 0: S.lampe(info['disque'], 150, .75 * q['dc'], 'ambre', 60)
    cb = q['b']; ct = dt; di = lambda a, b: ecr(np.asarray(a, float) - np.asarray(b, float))[:2]
    kg, kd = di(jg[1], JAMBE['g'][1]), di(jd[1], JAMBE['d'][1]); cdp = di(jd[2], JAMBE['d'][2]); wg = di(info['poing'], pt(seg(WG, WG + np.array((-7, 5, 40.)), (-1, .45, 0)), (0, -72, 0))); we = di(e, ED); ww = di(w, WD)
    S.ombre(16 + cb[0], 206 + cb[1], 88, 26, .17, ('torse', 'bassin')); S.ombre(-52 + ct[0], 236 + ct[1], 34, 60, .14, ('torse',)); S.ombre(96 + kg[0], 120 + kg[1], 60, 70, .06, ('jambe_g',)); S.ombre(-40 + cb[0], 176 + cb[1], 40, 26, .12, ('jambe_d', 'bassin')); S.ombre(-112 + cdp[0], 78 + cdp[1], 34, 26, .12, ('jambe_d',))
    if rg: S.ombre(150 + wg[0], 214 + wg[1], 90, 26, .12, ('bras_g',))
    S.ombre(-150 + we[0], 236 + we[1], 44, 26, .16, ('bras_d', 'epaule_d')); S.ombre(-120 + ww[0], 96 + ww[1], 60, 26, .10, ('bras_d',))
    return S, info


def rendre(p=None): S, i = construire(p); S.prof = None; return S.peindre(), S, i

