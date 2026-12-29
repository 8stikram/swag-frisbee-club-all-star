# -*- coding: utf-8 -*-
# LA MAJORETTE-ROBOT (ch. 10), LA FICHE D'ANIMATION. Dessin : hd_majorette.py.
# Ses gestes, tous par crans de mécanique :
#   - l'attente : la main sur la hanche, le bâton balance, la tête pivote d'un coup ;
#   - la course : elle DÉFILE, genoux levés à l'équerre, et le bâton tourne ;
#   - la charge : elle lève le bâton, qui tourne au-dessus du shako ;
#   - le lancer : elle l'abat devant elle comme une massue ;
#   - le dash : la pirouette de parade, bâton en hélice devant elle.
# Le bâton est redessiné à chaque angle (jamais une image tournée).
import math, sys
import hd_anim_commun as C
from hd_bestiaire import plus_pres
import hd_majorette as F

NOM_JS = 'MAJORETTE_HD'
TOUT = lambda x, y: True
_D = {}


def dessin():
    if not _D: _D['d'] = F.dessin()
    return _D['d']


_d = dessin()
BASE = (64, 80)
CONTOURS = C.contours(_d['pal'], 40)
VISAGES = {}
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}
FANTOME = {'couleur': '#8446d6', 'force': .7, 'opacite': .36}
EP_P, CO_P, MA_P, EP_L, CO_L, MA_L = F.EP_P, F.CO_P, F.MA_P, F.EP_L, F.CO_L, F.MA_L
avant_p, avant_l = plus_pres((CO_P, MA_P), (EP_P, CO_P)), plus_pres((CO_L, MA_L), (EP_L, CO_L))
PIECES = [
    ('tresse',       'tete',         (24.0, 27.0), 'Tresse',          TOUT),
    ('cuisse_l',     'bassin',       F.CUI_L,      'Jambe lointaine', lambda x, y: y <= 65),
    ('tibia_l',      'cuisse_l',     F.GEN_L,      'Jambe lointaine', lambda x, y: 65 < y <= 75),
    ('pied_l',       'tibia_l',      F.CHE_L,      'Jambe lointaine', lambda x, y: y > 75),
    ('bras_l_haut',  'torse',        EP_L,         'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant', 'bras_l_haut',  CO_L,         'Bras lointain',   avant_l),
    ('baton',        'bras_l_avant', MA_L,         'Baton',           TOUT),
    ('cuisse_p',     'bassin',       F.CUI_P,      'Jambe proche',    lambda x, y: y <= 65),
    ('tibia_p',      'cuisse_p',     F.GEN_P,      'Jambe proche',    lambda x, y: 65 < y <= 75),
    ('pied_p',       'tibia_p',      F.CHE_P,      'Jambe proche',    lambda x, y: y > 75),
    ('torse',        'bassin',       (32.0, 51.0), 'Corps',           TOUT),
    ('tete',         'torse',        (32.0, 33.5), 'Tete',            TOUT),
    ('plumet',       'tete',         (34.4, 9.0),  'Plumet',          TOUT),
    ('bras_p_haut',  'torse',        EP_P,         'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant', 'bras_p_haut',  CO_P,         'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 51.0))
_BP = ('bras_p_haut', 'bras_p_avant')
RENDUS_SANS = [(('Baton',), ('baton',)), (('Bras proche',), _BP), (('Corps',), ('torse',)), (('Corps', 'Bras proche'), ('torse',) + _BP), (('Tete',), ('tete',)), (('Tete', 'Corps'), ('tete', 'torse')), (('Jambe proche', 'Corps'), ('cuisse_p', 'torse')), (('Plumet',), ('plumet',))]


def completer(pieces, devant):
    """Ce qu'une pièce mobile cache au repos est repris du dessin rendu SANS elle."""
    rang = {p['nom']: i for i, p in enumerate(pieces)}; par = {}; inv = {h: l for l, h in _d['pal'].items()}
    prox = lambda h: inv.get(h) or min(_d['pal'], key=lambda l: sum((int(h[i:i + 2], 16) - int(_d['pal'][l][i:i + 2], 16)) ** 2 for i in (1, 3, 5)))
    for nom, _, _, cal, regle in PIECES: par.setdefault(cal, []).append((rang[nom], regle))
    for sans, mobiles in RENDUS_SANS:
        mob = {rang[m] for m in mobiles}; sd = F.dessin(sans=sans)
        for c in sd['calques']:
            if c['nom'] in sans or c['nom'] not in par or c['nom'] == 'Baton': continue
            for y, r in c['lignes'].items():
                y = int(y)
                for x, ch in enumerate(r):
                    q = devant.get((x, y))
                    if ch == '.' or q is None or q not in mob: continue
                    i = next((i for i, regle in par[c['nom']] if regle(x, y)), None)
                    if i is None or i >= q or (x, y) in pieces[i]['px']: continue
                    pieces[i]['px'][(x, y)] = prox(sd['pal'][ch])


def cache_permis(nom, dev): return False if 'baton' in (nom, dev) else True


REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
A0 = F.ANG_BATON


def P(*m, **k):
    q = C.pose(*m, **k); a = q['angles']
    for c in 'pl':
        if 'cuisse_' + c in a: a.setdefault('pied_' + c, -.9 * (q.get('rot', 0) + a['cuisse_' + c] + a.get('tibia_' + c, 0)))
    return q


REPOS = (bras('l', *RL), bras('p', *RP))
# l'attente : à-coups de poupée ; la tête penche d'un coup, reste, revient
def attente(i):
    s = math.sin(2 * math.pi * i / 8); t = (0, 0, 7, 7, 7, 0, -4, -4)[i]
    return P({'tete': t, 'tresse': -t * .8 + 3 * s, 'plumet': -5 * s}, bras('l', RL[0] - 4 * abs(s), RL[1] - 6 * s), bras('p', RP[0], RP[1]), decal={'torse': (0, 1 if 3 <= i <= 5 else 0)})


ATTENTE = [(i / 8, attente(i)) for i in range(8)]


def defile(phi, tenir=False):
    """Le pas de parade : un genou monte à l'équerre pendant que l'autre jambe reste droite."""
    s = math.sin(2 * math.pi * phi); lp, ll = max(0, s) ** .8, max(0, -s) ** .8
    q = {'cuisse_p': -74 * lp + 14 * ll, 'tibia_p': 78 * lp + 2 * ll, 'cuisse_l': -74 * ll + 14 * lp, 'tibia_l': 78 * ll + 2 * lp, 'torse': -3, 'tete': 2, 'tresse': 9 + 8 * s, 'plumet': -8 + 6 * s}
    q['pied_p'], q['pied_l'] = 14 * lp - 8 * ll, 14 * ll - 8 * lp
    return P(q, bras('p', 104 + 38 * s, 40 + 60 * s, -3), bras('l', 20, -10, -3) if tenir else bras('l', RL[0] - 14 + 6 * s, RL[1] - 6, -3), y=1 - 2.4 * (lp + ll))


LANCER = [
    (0, P({'torse': -10, 'tete': -4, 'cuisse_p': 6, 'cuisse_l': -14, 'tibia_l': 14, 'tresse': 10}, bras('l', -38, -78, -12), bras('p', 60, 20, -12), rot=-2, x=-2)),
    (.16, P({'torse': 13, 'tete': 0, 'cuisse_p': 20, 'tibia_p': 6, 'cuisse_l': -34, 'tibia_l': 20, 'tresse': 34, 'plumet': -26}, bras('l', -4, 10, 17), bras('p', 146, 120, 17), rot=4, x=4, y=2)),
    (.34, P({'torse': 19, 'tete': 2, 'cuisse_p': 24, 'tibia_p': 6, 'cuisse_l': -38, 'tibia_l': 28, 'tresse': 20, 'plumet': 12}, bras('l', 34, 46, 24), bras('p', 156, 140, 24), rot=5, x=5, y=3)),
    (.62, P({'torse': 16, 'tete': 0, 'cuisse_p': 20, 'tibia_p': 5, 'cuisse_l': -32, 'tibia_l': 24, 'tresse': -6}, bras('l', 38, 42, 20), bras('p', 150, 130, 20), rot=4, x=4, y=2)),
    (1, P({}, *REPOS)),
]
CHARGE = [(0, P({}, *REPOS)), (1, P({'torse': -9, 'tete': -4, 'cuisse_p': 6, 'cuisse_l': -12, 'tibia_l': 12, 'tresse': 12}, bras('l', -36, -72, -11), bras('p', 60, 20, -11), rot=-2, x=-1.5))]
_FOND = lambda k: P({'torse': 10, 'tete': -8, 'cuisse_p': 34, 'tibia_p': 10, 'cuisse_l': -44, 'tibia_l': 26, 'tresse': 44 + 8 * k, 'plumet': -30 + 8 * k, 'pied_p': 6}, bras('l', 4, -6, 22), bras('p', 172, 176, 22), rot=12, x=4, y=-1)
DASH = [(0, P({'torse': 4, 'cuisse_p': 6, 'tibia_p': 18, 'cuisse_l': -14, 'tibia_l': 24}, bras('l', 30, -20, 4), y=2, sx=1.04, sy=.96))] + [(round(.16 * i, 2), _FOND(i % 2)) for i in range(1, 5)] + [(1, P({'torse': 4, 'cuisse_p': 14, 'cuisse_l': -18, 'tibia_l': 8, 'tresse': 14}, *[bras('l', 10, -40, 6), bras('p', 130, 90, 6)], rot=3, x=3))]


def vivant(nom, t):
    s = math.sin(2 * math.pi * t); return {'tresse': 16 * s, 'plumet': 14 * s} if nom == 'etourdi' else {'tresse': 8, 'plumet': -6}


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 20, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE)
ANIMS['course'] = {'type': 'foulee', 'cles': [(i / 16, defile(i / 16)) for i in range(16)], 'images': 8}
ANIMS['course_tenir'] = {'type': 'foulee', 'cles': [(i / 16, defile(i / 16, True)) for i in range(16)], 'images': 8}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 1.8
ANIMS['charge']['images'] = [0, .3, .6, .9]
ANIMS['lancer']['images'] = [0, .16, .34, .62, .85]


def disque_dans(nom): return 'bras_p_avant', MA_P, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1])] + [(n, 'pas_dessous') for n in ('plongeon', 'dash', 'lancer', 'charge', 'attente', 'course', 'course_tenir', 'etourdi')]
# l'angle du bâton à l'écran, image par image
BATON = {'attente': [A0, A0 - 10, A0 - 22, A0 - 30, A0 - 22, A0 - 8, A0 + 8, A0 + 8], 'attente_tenir': None, 'course': [A0 + 45 * i for i in range(8)], 'charge': [A0, -100, -10, 80], 'lancer': [-128, -14, 38, 46, -20],
         'dash': [-30, 20, 80, 140, 200, -40], 'dash_arriere': [-60, -80, -84], 'plongeon': [-20, 0, 4, 6], 'a_terre': [4, 10, 40], 'etourdi': [-20, -34, -48, -40, -26, -14]}
_t, _s = {}, {}


def tige(a):
    a = round(a) % 360
    if a not in _t: _t[a] = F.tige(a)
    return _t[a]


def image_dessinee(M):
    inv = {h: l for l, h in _d['pal'].items()}
    def lettre(h):
        if h not in inv: inv[h] = min(_d['pal'], key=lambda l: sum((int(h[i:i + 2], 16) - int(_d['pal'][l][i:i + 2], 16)) ** 2 for i in (1, 3, 5)))
        return inv[h]

    def image_b(nom, anim, t):
        ts = [q for q, _ in M.instants_b(anim)]; i = min(range(len(ts)), key=lambda j: abs(ts[j] - t)); W, H = M.BL, M.BH; B = BATON.get(nom)
        pose = M.en_radians(M.pose_a(anim, t)); pieces = M.rig_pour(M.tete_a(anim, t))
        if nom == 'attente' and i == 0: return M.nettoyer(M.poser(pieces, pose))                 # le repos : le dessin lui-même
        devant = M.poser(pieces, pose, sans=('baton',)); out = [list(r) for r in M.nettoyer(devant)]
        if not B: return [''.join(r) for r in out]
        sol = max(y for y, r in enumerate(out) if any(c != '.' for c in r))
        x, y = M.point_monde(pieces, pose, 'bras_l_avant', *MA_L); X0, Y0 = int(math.floor(x)), int(math.floor(y)); a = B[i % len(B)]
        main = {(u, v) for u in range(X0 - 2, X0 + 3) for v in range(Y0 - 2, Y0 + 3)}; toile = max(sol, M.OY + 79)

        def flou(a0, a1, serre):
            """La traînée du bâton qui fauche : un croissant plein, vif au bord d'attaque, qui s'éteint derrière."""
            R = F.L_BATON + 1.5
            for v in range(int(-R) - 1, int(R) + 2):
                for u in range(int(-R) - 1, int(R) + 2):
                    d = math.hypot(u, v); k = ((math.degrees(math.atan2(v, u)) - a0) % 360) / (a1 - a0) if a1 > a0 else 2
                    if not (0 <= k <= 1 and d < R and d > R - serre * k): continue
                    X, Y = X0 + u, Y0 + v
                    if 0 <= X < W and 0 <= Y <= toile and out[Y][X] == '.': out[Y][X] = lettre(F.RAMPES['violet'][2 + int(4.9 * k * (.55 + .45 * (d - R + serre * k) / (serre * k + .01)))])
        if nom == 'lancer' and i in (1, 2): flou(a - (110 if i == 1 else 52), a, 9)
        if nom == 'dash' and 1 <= i <= 4: flou(a - 80, a, 7); flou(a + 100, a + 180, 6)
        if nom == 'charge' and i: flou(a - 60, a, 5)
        for (u, v), h in tige(a).items():
            X, Y = X0 + u, Y0 + v
            if 0 <= X < W and 0 <= Y <= toile and (nom != 'attente' or out[Y][X] == '.' or (X, Y) not in main) and (X, Y) not in main: out[Y][X] = lettre(h)
        if nom == 'lancer' and i == 2:                         # le choc au bout du bâton
            r = math.radians(a); cx, cy = X0 + math.cos(r) * F.L_BATON, min(toile - 2, Y0 + math.sin(r) * F.L_BATON)
            for q in range(8):
                L = (9, 5)[q % 2]
                for s in range(3, L): X, Y = int(cx + math.cos(q * .785 + .3) * s), int(cy + math.sin(q * .785 + .3) * s); out[min(Y, toile)][min(W - 1, X)] = lettre(F.RAMPES['or'][6 if s < 5 else 4])
        return [''.join(r) for r in out]
    return image_b


for _nom in ('__main__', 'hd_anim'):
    _M = sys.modules.get(_nom)
    if _M is not None and hasattr(_M, 'instants_b') and hasattr(_M, 'rig_pour'): _M.image_b = image_dessinee(_M)
