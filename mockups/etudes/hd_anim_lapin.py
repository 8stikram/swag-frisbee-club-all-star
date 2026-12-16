# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DU LAPIN CRÉTIN HD — lue par le moteur hd_anim.py.
# Son dessin : hd_lapin.py, pose « debout » (pas encore dans hd_valides : la
# fiche le donne elle-même, comme Leon pendant son design). Son visage
# d'action, la grande bouche BWAAAH (pose « cri »), est posé sur la tête en
# course, au lancer, au dash et au plongeon ; à l'attente, le museau calme.
# Ses gestes (16/12/2026) :
#   - il PANIQUE tout le temps : les oreilles tressautent à l'attente, et en
#     courant il moulinent des deux bras en l'air ;
#   - le dash : un PLONGEON tête la première, affolé, les oreilles plaquées en
#     arrière, les bras tendus devant, les pieds qui pédalent derrière ;
#   - sonné, ses grandes oreilles pendent et ballottent.
import math
import hd_anim_commun as C

CLE = 'lapin:64x80:debout'
NOM_JS = 'LAPIN_HD'
SORTIE = 'lapin-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
# les gros yeux et les dents se rééchantillonneraient : la tête reste droite
REDRESSER = {'tete': 10}

_DESSIN = {}


def dessin():
    """Son dessin (hd_lapin.py), une partie par pièce, au format des dessins
    validés ; la palette compte aussi les couleurs de son visage « cri »."""
    if not _DESSIN:
        import hd_lapin
        d = calques_de(hd_lapin.rendu('debout'))
        d['pal'], visage = visage_de(d, hd_lapin.rendu('cri'))
        _DESSIN.update(d, visage=visage)
    return {k: v for k, v in _DESSIN.items() if k != 'visage'}


def visage_de(base, autre, calque='Tête'):
    """La tête de `autre` (la même pose, un autre visage) en motif à poser sur
    la tête de base : {y: (x0, motif)}, ' ' = inchangé. Ses couleurs absentes de
    la palette de base y prennent une lettre de plus."""
    pal = dict(base['pal'])
    lettre = {h.lower(): l for l, h in pal.items()}
    libres = [c for c in '9876543210zyxwvutsrqponmlkjihgfedcba' if c not in pal]
    i = [c['nom'] for c in autre['calques']].index(calque)
    let = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]
    motif = {}
    for y, (r, k) in enumerate(zip(autre['rows'], autre['carte'])):
        for x, (ch, kk) in enumerate(zip(r, k)):
            if kk != let: continue
            h = autre['pal'][ch].lower()
            if h not in lettre:
                lettre[h] = libres.pop(0); pal[lettre[h]] = h
            l = lettre[h]
            if base['rows'][y][x] != l: motif.setdefault(y, {})[x] = l
    vis = {}
    for y, xs in motif.items():
        x0, x1 = min(xs), max(xs)
        vis[y] = (x0, ''.join(xs.get(x, ' ') for x in range(x0, x1 + 1)))
    return pal, vis



def calques_de(d):
    lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    calques = []
    for i, c in enumerate(d['calques']):
        lignes = {}
        for y, (r, k) in enumerate(zip(d['rows'], d['carte'])):
            ligne = ''.join(ch if kk == lettres[i] else '.' for ch, kk in zip(r, k))
            if ligne.strip('.'): lignes[str(y)] = ligne
        calques.append({'nom': c['nom'], 'dossier': '', 'lignes': lignes})
    return {'rows': d['rows'], 'pal': d['pal'], 'calques': calques}


VISAGES = {'cri': (dessin(), _DESSIN['visage'])[1]}


def _contours():
    """Les lettres de trait : les tons « out » de ses matières (pas les noirs du visage)."""
    import hd_lapin
    d = hd_lapin.rendu('debout')
    outs = {m['out'].lower() for n, m in hd_lapin.MAT.items() if m.get('separe', True)}
    return {l for l, h in d['pal'].items() if h.lower() in outs}


CONTOURS = _contours()

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE : une pièce par partie de son dessin. Les jambes d'un seul
# tenant (cuisse et grand pied), les bras aussi ; les oreilles, derrière le
# crâne, tournent autour de leur base.
# ---------------------------------------------------------------------------
TOUT = lambda x, y: True
PIECES = [
    # nom,            parent,     pivot,          calque,              règle
    ('oreille_l',     'tete',    (38.5, 28.5),  'Oreille lointaine', TOUT),
    ('oreille_p',     'tete',    (29.0, 29.0),  'Oreille proche',    TOUT),
    ('cuisse_l',      'bassin',  (39.5, 73.0),  'Jambe lointaine',   TOUT),
    ('cuisse_p',      'bassin',  (30.0, 73.0),  'Jambe proche',      TOUT),
    ('torse',         'bassin',  (34.0, 72.0),  'Corps',             TOUT),
    # le bras lointain, devant le ventre mais derrière la tête : levé, il dépasse d'elle
    ('bras_l_haut',   'torse',   (44.0, 53.5),  'Bras lointain',     TOUT),
    ('tete',          'torse',   (34.0, 47.0),  'Tete',              TOUT),
    ('bras_p_haut',   'torse',   (24.0, 54.0),  'Bras proche',       TOUT),
]
RACINE = ('bassin', (34.0, 72.0))
# sa traînée de dash : le rose de ses oreilles
FANTOME = {'couleur': '#f8b6c6', 'force': .7, 'opacite': .38}

# les poings sur les hanches
MAIN = {'p': (22.4, 63.7), 'l': (46.1, 63.5)}
REPOS_BRAS = {'p': (C.angle((24.0, 54.0), MAIN['p']),) * 2, 'l': (C.angle((44.0, 53.5), MAIN['l']),) * 2}
bras = C.outil_bras(REPOS_BRAS)


def peindre_sous_les_bras(pieces, devant, d, sans, paires=(('Corps', 'torse'), ('Tête', 'tete'))):
    """Le corps que cachent les bras, repris du même dessin rendu sans eux
    (couleurs ramenées à sa palette) : un bras qui bouge découvre le vrai
    ventre, pas une bosse recopiée."""
    lettre = {h.lower(): l for l, h in d['pal'].items()}
    def proche(h):
        if h.lower() in lettre: return lettre[h.lower()]
        rgb = lambda x: [int(x[i:i + 2], 16) for i in (1, 3, 5)]
        a = rgb(h)
        return min(d['pal'], key=lambda l: sum((u - v) ** 2 for u, v in zip(a, rgb(d['pal'][l]))))
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    noms = [c['nom'] for c in sans['calques']]
    for calque, piece in paires:
        let = lettres[noms.index(calque)]
        px = pieces[rang[piece]]['px']
        for y, (r, k) in enumerate(zip(sans['rows'], sans['carte'])):
            for x, (ch, kk) in enumerate(zip(r, k)):
                if kk != let or (x, y) in px: continue
                q = devant.get((x, y))
                if q is not None and pieces[q]['nom'].startswith('bras'):
                    px[(x, y)] = proche(sans['pal'][ch])


def completer(pieces, devant):
    import hd_lapin
    peindre_sous_les_bras(pieces, devant, dessin(), hd_lapin.sans_bras('debout'))


def cache_permis(nom, devant):
    # rien ne s'étend sous les oreilles ; le corps sous les bras est peint
    # d'après le vrai dessin (completer), pas étiré
    if nom.startswith('oreille') or devant.startswith('oreille'): return False
    if devant.startswith('bras') and nom in ('torse', 'tete'): return False
    jambe = lambda n: n.startswith('cuisse')
    return not (jambe(nom) and devant.startswith('bras'))


def vivant(nom, t):
    """Les oreilles ne tiennent jamais en place."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'oreille_p': -5 * s, 'oreille_l': 8 * math.sin(2 * math.pi * t + 1.2)}
    if nom.startswith('course'): return {'oreille_p': -24 + 10 * math.sin(4 * math.pi * t), 'oreille_l': -18 + 12 * math.sin(4 * math.pi * t + 1)}
    if nom == 'etourdi': return {'oreille_p': -124 + 12 * s, 'oreille_l': 118 - 12 * s}
    if nom == 'plongeon': return {'oreille_p': -60 - 90 * t, 'oreille_l': -50 - 80 * t}
    if nom == 'a_terre': return {'oreille_p': -150 + 100 * t, 'oreille_l': -130 + 90 * t}
    if nom == 'lancer': return {'oreille_p': -30 if t < .3 else 8, 'oreille_l': -24 if t < .3 else 12}
    if nom == 'charge': return {'oreille_p': -14 * t, 'oreille_l': -10 * t}
    if nom == 'dash_arriere': return {'oreille_p': 24, 'oreille_l': 18}
    return {}


P = C.pose
# Le dash : le plongeon affolé. Ramassé, il se jette tête la première, à plat
# ventre dans les airs, les bras tendus devant qui battent, les pieds qui
# pédalent derrière, les oreilles plaquées ; il retombe en titubant.
# à plat, le corps couché (74° + tête -12°) : elles pointent vers l'arrière
OREILLES_PLAQUEES = {'oreille_p': -132, 'oreille_l': -150}


def vol(signe, y):
    return P({'cuisse_p': 30 + 22 * signe, 'cuisse_l': 30 - 22 * signe, 'torse': -4, 'tete': -12, **OREILLES_PLAQUEES},
             bras('p', -12 + 22 * signe, corps=70), bras('l', -6 - 22 * signe, corps=70), rot=74, x=8, y=y)


DASH = [
    (0, P({'cuisse_p': -14, 'cuisse_l': 10, 'torse': 6, 'oreille_p': -20, 'oreille_l': -16},
          bras('p', 150), bras('l', 140), y=3, sx=1.1, sy=.9)),
    (.15, P({'cuisse_p': 30, 'cuisse_l': 44, 'torse': -2, 'tete': -10, 'oreille_p': -110, 'oreille_l': -96},
            bras('p', -8, corps=40), bras('l', 0, corps=40), rot=40, x=4, y=-8)),
    (.35, vol(1, -10)),
    (.55, vol(-1, -9)),
    (.75, vol(1, -6)),
    (1, P({'cuisse_p': -24, 'cuisse_l': 20, 'torse': 6, 'tete': 6, 'oreille_p': 20, 'oreille_l': 26},
          bras('p', -120, corps=14), bras('l', -60, corps=14), rot=14, x=3, y=1)),
]

# L'attente : il trépigne sur place, la tête qui sautille.
ATTENTE = [
    (0, P({})),
    (.25, P({'tete': 3, 'cuisse_p': -6}, y=-1, decal={'torse': (0, 0)})),
    (.5, P({'tete': -2}, decal={'torse': (0, 1)})),
    (.75, P({'tete': 2, 'cuisse_l': 6}, y=-1)),
]


# en courant : les DEUX bras moulinent en l'air, en opposition
def bras_course(s, corps):
    return bras('p', -115 + 55 * s, corps=corps), bras('l', -45 - 40 * s, corps=corps)


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 25), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
                          tete_course=4, bras_course=bras_course)


def disque_dans(nom):
    return 'bras_l_haut', (46.1, 63.0), 3


# le visage : BWAAAH dès qu'il bouge, le museau calme à l'attente (et sonné)
for nom in ('course', 'course_tenir', 'lancer', 'dash', 'dash_arriere', 'plongeon', 'a_terre'):
    ANIMS[nom]['tete'] = [(0, 'cri')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'cri')]


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
