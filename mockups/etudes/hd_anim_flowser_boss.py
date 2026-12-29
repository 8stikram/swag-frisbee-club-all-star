# -*- coding: utf-8 -*-
# FLOWSER, BOSS DE L'USINE (ch. 10), LA FICHE D'ANIMATION. Le dessin et ses
# effets sont dans hd_flowser_boss.py ; ici le découpage en pièces et SES gestes :
#   - l'attente : la flamme psychique danse dans sa main levée, il respire fort ;
#   - la charge : il gonfle le torse, la tête en arrière, la gueule s'allume ;
#   - le lancer : le SOUFFLE DE FEU PSYCHIQUE (feu de Bowser au coeur,
#     psychisme de Mewtwo autour, un anneau en travers) ;
#   - le dash : il rentre dans sa CARAPACE, qui roule en lévitation.
# La flamme, le souffle et la carapace roulée sont redessinés à chaque image
# (jamais une image tournée) : `image_dessinee` prend la place de l'image
# tirée des seules pièces dans hd_anim.py (voir tout en bas).
import math, sys
import hd_anim_commun as C
from hd_bestiaire import plus_pres
import hd_flowser_boss as F

NOM_JS = 'FLOWSER_BOSS_HD'
OXF, OYF = F.TOILE[2], F.TOILE[3]
U = lambda p: (round(p[0] + OXF, 1), round(p[1] + OYF, 1))
GENOU, CHEV = 103 + OYF, 110 + OYF
K = 1.5
TOUT = lambda x, y: True
_D = {}


def dessin():
    if not _D: _D['d'] = F.dessin()
    return _D['d']


_d = dessin()
BASE = tuple(_d['toile'])
CONTOURS = C.contours(_d['pal'], 40)
VISAGES = {}
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}
FANTOME = {'couleur': '#9040ec', 'force': .7, 'opacite': .36}
EP_P, CO_P, MA_P = U((40, 54)), U((37, 73)), U((57, 85.5))
EP_L, CO_L, MA_L = U((70, 53)), U((81, 62.5)), U((96, 50))
PAUME = U((99.4, 39.6))
GUEULE = U((86, 45))
avant_p, avant_l = plus_pres((CO_P, MA_P), (EP_P, CO_P)), plus_pres((CO_L, MA_L), (EP_L, CO_L))
PIECES = [
    ('feu',          'bras_l_avant', PAUME,         'Feu',             TOUT),
    ('queue',        'bassin',       U((38, 97)),   'Queue',           TOUT),
    ('carapace',     'torse',        U((40, 66)),   'Carapace',        TOUT),
    ('cuisse_l',     'bassin',       U((60, 90)),   'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',      'cuisse_l',     U((65, 103)),  'Jambe lointaine', lambda x, y: GENOU < y <= CHEV),
    ('pied_l',       'tibia_l',      U((63, 111)),  'Jambe lointaine', lambda x, y: y > CHEV),
    ('bras_l_haut',  'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant', 'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('torse',        'bassin',       U((53, 90)),   'Corps',           TOUT),
    ('tete',         'torse',        U((55, 45)),   'Tete',            TOUT),
    ('machoire',     'tete',         U((57, 43)),   'Machoire',        TOUT),
    ('cuisse_p',     'bassin',       U((46, 90)),   'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',      'cuisse_p',     U((42, 103)),  'Jambe proche',    lambda x, y: GENOU < y <= CHEV),
    ('pied_p',       'tibia_p',      U((40, 111)),  'Jambe proche',    lambda x, y: y > CHEV),
    ('bras_p_haut',  'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant', 'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('rebord',       'carapace',     U((40, 66)),   'Carapace haut',   TOUT),
]
RACINE = ('bassin', U((53, 90)))
_P, _B, _J = ('bras_p_haut', 'bras_p_avant'), ('Bras proche',), ('cuisse_p', 'tibia_p', 'pied_p')
RENDUS_SANS = [(_B, _P), (('Jambe proche',), _J), (('Machoire',), ('machoire',)), (('Tete', 'Machoire'), ('tete', 'machoire')),
               (('Bras lointain',), ('bras_l_haut', 'bras_l_avant')), (('Carapace haut',), ('rebord',)), (('Carapace haut',) + _B, ('rebord',) + _P),
               (_B + ('Jambe proche',), _P + _J), (('Tete', 'Machoire', 'Carapace haut'), ('tete', 'machoire', 'rebord')), (('Corps',), ('torse',)),
               (_B + ('Corps', 'Carapace haut'), _P + ('torse', 'rebord')), (_B + ('Corps', 'Tete', 'Machoire', 'Carapace haut', 'Jambe proche'), _P + _J + ('torse', 'tete', 'machoire', 'rebord'))]
_proche = {}


def lettre(h):
    """La lettre de la palette la plus proche de la couleur h."""
    if h not in _proche:
        rgb = lambda q: [int(q[i:i + 2], 16) for i in (1, 3, 5)]; a = rgb(h)
        _proche[h] = min(_d['pal'], key=lambda l: sum((u - v) ** 2 for u, v in zip(a, rgb(_d['pal'][l]))))
    return _proche[h]


_RAMPE = {h: (m, i) for m, v in F.RAMPES.items() for i, h in enumerate(v)}


def ombre(h):
    """La même matière, à l'ombre du bras qui la cachait au repos."""
    if h not in _RAMPE: h = min(_RAMPE, key=lambda q: sum((int(q[i:i + 2], 16) - int(h[i:i + 2], 16)) ** 2 for i in (1, 3, 5)))
    m, i = _RAMPE[h]; return F.RAMPES[m][max(1, i - 2) if i > 1 else i]


def completer(pieces, devant):
    """Ce qu'une pièce mobile cache au repos est repris du dessin rendu SANS elle."""
    rang = {p['nom']: i for i, p in enumerate(pieces)}; par = {}
    for nom, _, _, cal, regle in PIECES: par.setdefault(cal, []).append((rang[nom], regle))
    for sans, mobiles in RENDUS_SANS:
        mob = {rang[m] for m in mobiles}; sd = F.dessin(sans=sans)
        for c in sd['calques']:
            if c['nom'] in sans or c['nom'] not in par or c['nom'] == 'Feu': continue
            for y, r in c['lignes'].items():
                y = int(y)
                for x, ch in enumerate(r):
                    if ch == '.' or (c['nom'] == 'Jambe proche' and y < OYF + 89): continue
                    q = devant.get((x, y))
                    if q is None or q not in mob: continue
                    i = next((i for i, regle in par[c['nom']] if regle(x, y)), None)
                    if i is None or i >= q or (x, y) in pieces[i]['px']: continue
                    h = sd['pal'][ch]; pieces[i]['px'][(x, y)] = lettre(ombre(h) if c['nom'] == 'Corps' and 'Bras proche' in sans else h)


def cache_permis(nom, dev):
    if nom == 'feu' or dev == 'feu': return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'queue': 3 * s}
    if nom.startswith('course'): return {'queue': -4 + 5 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'dash_arriere'): return {'queue': -10}
    if nom == 'etourdi': return {'queue': 7 * s}
    return {'queue': 3}


REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def P(*morceaux, **champs):
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * K
    if 'decal' in champs: champs['decal'] = {n: (a * K, b * K) for n, (a, b) in champs['decal'].items()}
    q = C.pose(*morceaux, **champs); a = q['angles']
    for c in 'pl':                                             # les pieds restent à plat
        if 'cuisse_' + c in a: a.setdefault('pied_' + c, -(q.get('rot', 0) + a['cuisse_' + c] + a.get('tibia_' + c, 0)))
    return q


REPOS = (bras('l', *RL), bras('p', *RP))


def souffle(i):
    s = math.sin(2 * math.pi * i / 8); c = 1 - math.cos(2 * math.pi * i / 8)
    return P({'torse': 1.0 * s, 'tete': -1.6 * s, 'machoire': 2.4 * c}, bras('p', RP[0] + 2 * s, RP[1] + 4 * s), bras('l', RL[0] - 2 * s, RL[1] - 4 * s), sy=1 + .008 * s)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]
# le souffle : il part de la tête rejetée en arrière, se plie en avant, la gueule béante, puis se redresse
LANCER = [
    (0, P({'torse': -9, 'tete': -14, 'machoire': 12, 'cuisse_p': 4, 'cuisse_l': -8, 'tibia_l': 11}, bras('p', 118, 60, -9), bras('l', 60, -60, -9), rot=-3, x=-1.5)),
    (.12, P({'torse': 10, 'tete': -6, 'machoire': 26, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 5, 'tibia_l': -8}, bras('p', 134, 104, 10), bras('l', 74, 30, 10), rot=3, x=2)),
    (.6, P({'torse': 11, 'tete': -7, 'machoire': 24, 'cuisse_p': -11, 'tibia_p': 8, 'cuisse_l': 6, 'tibia_l': -9}, bras('p', 138, 108, 11), bras('l', 78, 34, 11), rot=3, x=1.4)),
    (.8, P({'torse': 5, 'tete': -2, 'machoire': 10, 'cuisse_p': -5, 'tibia_p': 4, 'cuisse_l': 2, 'tibia_l': -3}, bras('p', 116, 60, 5), bras('l', 56, -10, 5), rot=1, x=.8)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -10, 'tete': -13, 'machoire': 10, 'cuisse_p': -2, 'tibia_p': 5, 'cuisse_l': -8, 'tibia_l': 11}, bras('p', 122, 62, -10), bras('l', 58, -64, -10), rot=-3, x=-1.2, y=.8)),
]
_ROULE = P({'torse': 10, 'tete': 22, 'cuisse_p': -30, 'tibia_p': 40, 'cuisse_l': -20, 'tibia_l': 40}, bras('p', 60, 20, 20), bras('l', 70, 60, 20), rot=16, x=2, y=3)
DASH = [(0, _ROULE)] + [(round(.1 + .13 * i, 2), _ROULE) for i in range(7)] + [(1, P({'torse': 8, 'tete': 4, 'cuisse_p': -16, 'tibia_p': 14, 'cuisse_l': 12, 'tibia_l': 8}, bras('p', 126, 84, 8), bras('l', 40, -20, 8), rot=5, x=3, y=1))]
DASH_ARR = [
    (0, P({'torse': -3, 'cuisse_p': 6, 'cuisse_l': -4, 'tibia_l': 4, 'machoire': 6}, bras('p', RP[0] - 6, RP[1] - 6, -3), bras('l', RL[0] - 10, RL[1] - 10, -3), y=1, sx=1.03, sy=.97)),
    (.3, P({'torse': -6, 'tete': -2, 'machoire': 12, 'cuisse_p': 14, 'tibia_p': 6, 'cuisse_l': -12, 'tibia_l': 10}, bras('p', 60, 0, -6), bras('l', RL[0] - 20, RL[1] - 20, -6), rot=-4, x=-3, y=-1)),
    (1, P({'torse': -5, 'tete': -2, 'machoire': 8, 'cuisse_p': 12, 'tibia_p': 5, 'cuisse_l': -10, 'tibia_l': 8}, bras('p', 66, 6, -5), bras('l', RL[0] - 16, RL[1] - 16, -5), rot=-3, x=-3)),
]


def bras_course(s, corps): return bras('p', RP[0] + 18 * s, RP[1] + 24 * s, corps * .6), bras('l', RL[0] - 14 * s, RL[1] - 18 * s, corps * .6)


ANIMS, TENIR = C.standard(bras, tenir=bras('p', RP[0] - 14, RP[1] - 26), jambes=.75, vivant=vivant, dash=DASH, attente=ATTENTE, lancer=LANCER, charge=CHARGE,
                          tete_course=-4, course_rot=7, dash_arriere=DASH_ARR, bras_course=bras_course)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * K
        if _q.get('decal'): _q['decal'] = {a: (u * K, v * K) for a, (u, v) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.6
ANIMS['charge']['images'] = [0, .35, .7, .9]
ANIMS['lancer']['images'] = [0, .12, .24, .36, .5, .68, .86]


def disque_dans(nom): return 'bras_p_avant', U((63, 89)), 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('lancer', 'pas_dessous'), ('attente', 'pas_dessous'), ('charge', 'pas_dessous'), ('course', 'pas_dessous'), ('course_tenir', 'pas_dessous')]

# ---------------------------------------------------------------------------
# LES IMAGES REDESSINÉES
# ---------------------------------------------------------------------------
_fx = {}


def fx(nom, k):
    if (nom, k) not in _fx: _fx[nom, k] = getattr(F, nom)(k)
    return _fx[nom, k]


SOUFFLE = {1: 0, 2: 1, 3: 2, 4: 3, 5: 4}                      # image du lancer -> image du souffle


def image_dessinee(M):
    def image_b(nom, anim, t):
        ts = [q for q, _ in M.instants_b(anim)]; i = min(range(len(ts)), key=lambda j: abs(ts[j] - t)); W, H = M.BL, M.BH
        out = [['.'] * W for _ in range(H)]

        def pose_fx(g, x, y, sur=True):
            x, y = int(math.floor(x + .5)), int(math.floor(y + .5))
            for (u, v), h in g.items():
                X, Y = x + u, y + v
                if 0 <= X < W and 0 <= Y < H and (sur or out[Y][X] == '.'): out[Y][X] = lettre(h)
        if nom == 'dash' and 0 < i < len(ts) - 1:
            pose_fx(fx('boule', (i - 1) % 6), M.OX + OXF + 54 + 1.5 * i, M.OY + OYF + 78 + (0, -1, -2, -2, -1, 0, 0)[i - 1]); return [''.join(r) for r in out]
        pose = M.en_radians(M.pose_a(anim, t)); pieces = M.rig_pour(M.tete_a(anim, t))
        corps = M.nettoyer(M.poser(pieces, pose, sans=('feu',)))
        if nom not in ('dash', 'plongeon', 'a_terre', 'etourdi', 'lancer') and not nom.endswith('_x'):
            if nom.startswith('attente') and i == 0: pass
            x, y = M.point_monde(pieces, pose, 'bras_l_avant', *PAUME)
            pose_fx(fx('feu_main', i), x - .4, y - .6)
        for y, r in enumerate(corps):
            for x, ch in enumerate(r):
                if ch != '.': out[y][x] = ch
        x, y = M.point_monde(pieces, pose, 'tete', *GUEULE)
        if nom == 'lancer' and i in SOUFFLE: pose_fx(fx('souffle_psy', SOUFFLE[i]), x - 9, y + 3)
        if nom == 'charge' and i:                              # la gueule s'allume : le feu monte entre les crocs
            fond = {lettre(h) for h in F.RAMPES['bouche'][:4]} | {lettre(F.RAMPES['lilas'][0])}; R = 6 + 4 * i
            x0, y0 = M.point_monde(pieces, pose, 'tete', *U((62, 43)))
            for Y in range(M.BH):
                for X in range(int(x0), int(x) + 4):
                    k = (X - x0) / (x - x0); h = Y - (y0 + (y - y0) * k) - 1.5; d = math.hypot((k - .55) * 17, h) / R
                    if out[Y][X] in fond and d < 1 and -4 < h < 3 + 7 * k: out[Y][X] = lettre(('#fff2b4', '#ffc858', '#ff902c', '#f0581c', '#9040ec', '#5c24b8')[min(5, int(d * 6))])
            for q in range(3 * i): a = q * 2.4 + i; out[int(y + math.sin(a) * (5 + q) - 2)][int(x + 4 + math.cos(a) * (4 + q))] = lettre('#c878ff' if q % 2 else '#ffc858')
        return [''.join(r) for r in out]
    return image_b


for _nom in ('__main__', 'hd_anim'):
    _M = sys.modules.get(_nom)
    if _M is not None and hasattr(_M, 'instants_b') and hasattr(_M, 'rig_pour'): _M.image_b = image_dessinee(_M)
