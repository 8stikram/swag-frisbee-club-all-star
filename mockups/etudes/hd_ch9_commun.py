# -*- coding: utf-8 -*-
# LES OUTILS COMMUNS AUX ENNEMIS DU CHAPITRE 9 (18/12/2026) — les matelots-
# fusions de l'Hydre d'Umbra et les cinq monstres de Kaibagrid. Chaque ennemi
# garde SA fiche (hd_anim_<id>.py, lue par hd_anim.py) : son dessin, ses
# gestes. Ici seulement la plomberie qu'on recopiait d'une fiche à l'autre
# (pac_mickelix, majin_remingo) : le rendu à sa taille, les visages, le
# découpage en pièces, les poses écrites en pixels du 64x80, et les
# animations communes passées à sa taille.
#   monter(M, …)  : après MAT, POSES et formes() ;
#   finir(M, …)   : après ses poses clés (attente, lancer, charge, dash).
import math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import rendre


def monter(M, base=(64, 80), parties=(), devant=('Bras proche',), visages=(), bras=None, jambes=None, genou=None,
           racine=(24, 42), torse='Corps', tete=None, fond=(), milieu=(), avant=(), variante='tete',
           peindre=(('Corps', 'torse'),), redresser=6):
    """bras / jambes : {'B': lointain, 'A': proche}, 2 points (d'un seul tenant)
    ou 3 points (articulé) en unités ; genou : le y (unités) qui coupe cuisse et
    tibia ; tete : le pivot du cou (None : pas de tête à part) ;
    fond / milieu / avant : des pièces en plus [(nom, parent, pivot, calque)],
    posées derrière tout / entre la tête et le bras proche / devant tout."""
    L, H = base
    k = L / 48.0
    M.BASE, M.PARTIES, M.DEVANT = base, list(parties), tuple(devant)
    M.FACT = L / 64.0
    M.U = U = lambda p: (round(p[0] * k, 1), round(p[1] * k, 1))

    def rendu(nom='normale'):
        return rendre(M.formes(nom), M.PARTIES, L=L, H=H)

    def sans_devant(nom='normale', cacher=M.DEVANT):
        D = M.formes(nom)
        D.formes = [f for f in D.formes if f[4][0] not in cacher]
        for L_ in D.retouches:
            D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
        return rendre(D, [p for p in M.PARTIES if p not in cacher], L=L, H=H)
    M.rendu, M.sans_devant = rendu, sans_devant

    _D = {}

    def dessin():
        if not _D:
            d, vis = B.charger(M, 'normale', {v: v for v in visages})
            _D.update(dessin=d, visages=vis)
        return _D['dessin']
    M.dessin = dessin
    dessin()
    M.VISAGES = _D['visages']
    M.CONTOURS = B.contours(M, 'normale')

    T = lambda x, y: True
    pieces = [(n, p, U(pv), c, T) for n, p, pv, c in fond]
    regles = {}

    def un_bras(cote, pts, calque):
        if len(pts) == 2:
            pieces.append(('bras_%s_haut' % cote, 'torse', U(pts[0]), calque, T))
            return U(pts[0]), U(pts[1]), U(pts[1])
        ep, co, ma = U(pts[0]), U(pts[1]), U(pts[2])
        av = B.plus_pres((co, ma), (ep, co))
        pieces.append(('bras_%s_haut' % cote, 'torse', ep, calque, lambda x, y, av=av: not av(x, y)))
        pieces.append(('bras_%s_avant' % cote, 'bras_%s_haut' % cote, co, calque, av))
        return ep, co, ma
    REPOS = {}
    if bras and 'B' in bras:
        ep, co, ma = un_bras('l', bras['B'], 'Bras lointain')
        REPOS['l'] = C.repos_bras(ep, co, ma) if len(bras['B']) == 3 else (C.angle(ep, ma),) * 2
        M.MA_L, M.MAIN_PIECE = ma, 'bras_l_avant' if len(bras['B']) == 3 else 'bras_l_haut'
    if jambes:
        g = (genou or 99) * k
        for cote, cle, calque in (('l', 'B', 'Jambe lointaine'), ('p', 'A', 'Jambe proche')):
            pts = jambes[cle]
            if len(pts) == 2:
                pieces.append(('cuisse_' + cote, 'bassin', U(pts[0]), calque, T))
            else:
                pieces.append(('cuisse_' + cote, 'bassin', U(pts[0]), calque, lambda x, y, g=g: y <= g))
                pieces.append(('tibia_' + cote, 'cuisse_' + cote, U(pts[1]), calque, lambda x, y, g=g: y > g))
    pieces.append(('torse', 'bassin', U(racine), torse, T))
    if tete:
        pieces.append(('tete', 'torse', U(tete), 'Tete', T))
    pieces += [(n, p, U(pv), c, T) for n, p, pv, c in milieu]
    if bras and 'A' in bras:
        ep, co, ma = un_bras('p', bras['A'], 'Bras proche')
        REPOS['p'] = C.repos_bras(ep, co, ma) if len(bras['A']) == 3 else (C.angle(ep, ma),) * 2
    pieces += [(n, p, U(pv), c, T) for n, p, pv, c in avant]
    M.PIECES = pieces
    M.RACINE = ('bassin', U(racine))
    REPOS.setdefault('l', (60, 90)); REPOS.setdefault('p', (120, 90))
    M.REPOS_BRAS = REPOS
    M.bras = C.outil_bras(REPOS)
    M.RL, M.RP = REPOS['l'], REPOS['p']
    M.REPOS = (M.bras('l', M.RL[0], M.RL[1]), M.bras('p', M.RP[0], M.RP[1]))
    M.FLOTTANT = None
    M.VARIANTE_PIECE = variante
    M.REDRESSER = {'tete': redresser} if tete else {}
    if not hasattr(M, 'MA_L'): M.MA_L, M.MAIN_PIECE = U(racine), 'torse'

    def completer(pcs, dev):
        B.peindre_dessous(pcs, dev, dessin(), sans_devant('normale'), peindre, lambda n: n.startswith('bras_p'))
    M.completer = completer

    def cache_permis(nom, dev):
        if nom in ('torse', 'tete') and dev.startswith('bras_p'): return False
        if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
        return True
    if not hasattr(M, 'cache_permis'): M.cache_permis = cache_permis

    def disque_dans(nom):
        return M.MAIN_PIECE, M.MA_L, 2
    M.disque_dans = disque_dans
    M.AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
                ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]

    def P(*morceaux, **champs):
        """Une pose : décalages écrits en pixels du 64x80, comme pour tous."""
        for kk in ('x', 'y'):
            if kk in champs: champs[kk] = champs[kk] * M.FACT
        if 'decal' in champs: champs['decal'] = {n: (a * M.FACT, b * M.FACT) for n, (a, b) in champs['decal'].items()}
        return C.pose(*morceaux, **champs)
    M.P = P


def finir(M, attente, lancer, charge, dash, tenir=None, jambes=1.0, vivant=None, tete_course=0, course_rot=6,
          bras_course=None, tetes=None, images_lancer=(0, .15, .32, .7)):
    """Les animations du jeu, ses gestes à lui à la place des communs ; les
    poses communes (course, plongeon…) passées à sa taille."""
    ANIMS, TENIR = C.standard(M.bras, tenir=tenir, jambes=jambes, vivant=vivant, dash=dash, attente=attente,
                              lancer=lancer, charge=charge, tete_course=tete_course, course_rot=course_rot,
                              bras_course=bras_course)
    if M.FACT != 1:
        vus = set(id(q) for _, q in attente + lancer + charge + dash)
        for n in ('course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
            for _, q in ANIMS[n]['cles']:
                if id(q) in vus: continue
                vus.add(id(q))
                for kk in ('x', 'y'):
                    if kk in q: q[kk] = q[kk] * M.FACT
                if q.get('decal'): q['decal'] = {a: (u * M.FACT, v * M.FACT) for a, (u, v) in q['decal'].items()}
    ANIMS['lancer']['images'] = list(images_lancer)
    for n, t in (tetes or {}).items():
        ANIMS[n]['tete'] = t
        if n == 'attente': ANIMS['attente_tenir']['tete'] = t
    M.ANIMS, M.TENIR = ANIMS, TENIR


# ---- les formes « en volume » des monstres (18/12, retour du joueur : plus de
# bâtons ni de traits, de vraies masses qui s'affinent) ----------------------
def lisse(pts, n=4):
    """Catmull-Rom : une ligne (x, y, largeur) adoucie, n pas par segment."""
    if len(pts) < 3: n = max(n, 2)
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                   + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(3)))
    out.append(tuple(pts[-1]))
    return out


def fuseau_pts(pts, n=4, bout_rond=True):
    """Le contour d'un fuseau : une échine (x, y, largeur) qui s'affine, en
    polygone (les deux bords, et un bout arrondi au départ)."""
    L = lisse(pts, n)
    g, d = [], []
    for i, (x, y, w) in enumerate(L):
        a = L[max(0, i - 1)]; b = L[min(len(L) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        m = math.hypot(dx, dy) or 1
        nx, ny = -dy / m, dx / m
        g.append((x + nx * w / 2, y + ny * w / 2)); d.append((x - nx * w / 2, y - ny * w / 2))
    tete = []
    if bout_rond and L[0][2] > .8:
        x, y, w = L[0]
        b = L[1]
        a0 = math.atan2(b[1] - y, b[0] - x)
        tete = [(x + w / 2 * math.cos(a0 + math.pi / 2 + math.pi * k / 8), y + w / 2 * math.sin(a0 + math.pi / 2 + math.pi * k / 8))
                for k in range(1, 8)]
    return g + d[::-1] + tete


def fuseau(D, pts, mat, n=4, bout_rond=True):
    D.poly(fuseau_pts(pts, n, bout_rond), mat)


def ovale(cx, cy, rx, ry, ang=0, n=28):
    """Une ellipse penchée (ang en degrés, sens horaire à l'écran)."""
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    return [(cx + rx * math.cos(t) * c - ry * math.sin(t) * s, cy + rx * math.cos(t) * s + ry * math.sin(t) * c)
            for t in (2 * math.pi * k / n for k in range(n))]
