# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE FLOWSER-TWO HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : flowser:64x80:boss, le 08/10/2026) : Bowser
# × Mewtwo de trois quarts, bras croisés (le boss), carapace prune à pointes
# crème et longue queue rose, lunettes rondes, crête rouge.
# Ses gestes (« fais-les tous », 08/10) — un BOSS télékinésiste :
#   - il garde les bras croisés à l'attente comme en marchant : il ne court
#     pas, il avance, sûr de lui ; la queue (avec la carapace) balance ;
#   - le dash : la LÉVITATION PSYCHIQUE de Mewtwo — il décolle, flotte vers
#     l'avant les jambes ballantes, une main tendue, dans une traînée violette ;
#   - il lance d'une main, sans décroiser l'autre bras.
import math
import hd_anim_commun as C

CLE = 'flowser:64x80:boss'
NOM_JS = 'FLOWSER_HD'
SORTIE = 'flowser-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
# les lunettes rondes et la crête se rééchantillonneraient
REDRESSER = {'tete': 12}
CONTOURS = set('IDjTaRSe')

def loin(x, y): return x >= 35
MAIN_SOMBRE = set('RSaV')                  # la main proche (gant noir) posée sur l'autre bras
def bras_loin(x, y, ch): return x >= 41 and ch not in MAIN_SOMBRE

PIECES = [
    # nom,            parent,       pivot,          calque,     règle
    ('carapace',      'torse',     (22.0, 50.0),  'Carapace', lambda x, y: True),
    ('cuisse_l',      'bassin',    (41.0, 63.0),  'Jambes',   lambda x, y: loin(x, y) and y <= 68),
    ('tibia_l',       'cuisse_l',  (41.0, 69.0),  'Jambes',   lambda x, y: loin(x, y) and y >= 69),
    ('cuisse_p',      'bassin',    (28.0, 60.0),  'Jambes',   lambda x, y: not loin(x, y) and y <= 68),
    ('tibia_p',       'cuisse_p',  (27.0, 69.0),  'Jambes',   lambda x, y: not loin(x, y) and y >= 69),
    ('torse',         'bassin',    (33.0, 60.0),  'Corps',    lambda x, y: True),
    ('tete',          'torse',     (37.0, 37.0),  'Tete',     lambda x, y: True),
]
RACINE = ('bassin', (33.0, 62.0))
# sa traînée de dash : le violet psychique de Mewtwo
FANTOME = {'couleur': '#b06cff', 'force': .78, 'opacite': .45}

MAIN = {'p': (40.0, 51.0), 'l': (47.0, 53.0)}
REPOS_BRAS = {'p': C.repos_bras((26.0, 41.0), (31.0, 47.0), MAIN['p']),
              'l': C.repos_bras((44.0, 40.0), (46.0, 47.0), MAIN['l'])}
bras = C.outil_bras(REPOS_BRAS)


def _pieces_bras():
    # Les bras sont découpés par pixel : la main proche (gant noir) traverse
    # la zone du bras lointain. Le moteur prend une règle (x, y) : la lettre
    # est lue dans son dessin.
    import hd_valides
    d = hd_valides.charger()[CLE]
    cq = {c['nom']: c for c in d['calques']}
    lignes = cq['Bras']['lignes']
    ch = lambda x, y: lignes.get(str(y), '.' * 64)[x]
    loin_ = lambda x, y: bras_loin(x, y, ch(x, y)) or (x >= 40 and y <= 41)
    return [
        ('bras_l_haut',  'torse',       (44.0, 40.0), 'Bras', lambda x, y: loin_(x, y) and y <= 46),
        ('bras_l_avant', 'bras_l_haut', (46.0, 47.0), 'Bras', lambda x, y: loin_(x, y) and y >= 47),
        ('bras_p_haut',  'torse',       (26.0, 41.0), 'Bras', lambda x, y: not loin_(x, y) and x <= 30),
        ('bras_p_avant', 'bras_p_haut', (31.0, 47.0), 'Bras', lambda x, y: not loin_(x, y) and x >= 31),
    ]


PIECES += _pieces_bras()


def completer(pieces, devant):
    """Le torse sous les bras croisés : personne ne l'a peint. Le ventre rose
    (l'ovale de son dessin) et le torse mauve autour, pour qu'un bras qui
    bouge ne laisse pas de trou."""
    cx, cy, rx, ry = 39.5, 53.5, 6.8, 8.0
    def couleur(x, y):
        if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1: return 'A' if x < 43 else 'B'
        return 'G' if x >= 42 else 'F'
    C.peindre_dessous(pieces, devant, 'torse', lambda x, y: 22 <= x <= 46 and 40 <= y <= 58, couleur)


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'tibia'))
    if nom == 'carapace': return False
    return not (jambe(nom) and devant.startswith('bras'))


def vivant(nom, t):
    """La queue (avec la carapace) qui balance."""
    if nom.startswith('attente'): return {'carapace': 2.5 * math.sin(2 * math.pi * t)}
    if nom.startswith('course'): return {'carapace': 3 * math.sin(4 * math.pi * t)}
    return {}


P = C.pose
CROISES = {**bras('p', REPOS_BRAS['p'][0], REPOS_BRAS['p'][1]), **bras('l', REPOS_BRAS['l'][0], REPOS_BRAS['l'][1])}


def bras_course(s, corps):
    # les bras restent croisés : ils suivent le buste, sans balancer
    return bras('p', REPOS_BRAS['p'][0] + corps, REPOS_BRAS['p'][1] + corps, corps), \
           bras('l', REPOS_BRAS['l'][0] + corps, REPOS_BRAS['l'][1] + corps, corps)


# La lévitation : il se ramasse, décolle, flotte vers l'avant jambes
# ballantes et main proche tendue, puis se repose.
def flotte(y, x, ph):
    return P({'cuisse_p': 14 + 4 * ph, 'tibia_p': 24, 'cuisse_l': -6 - 4 * ph, 'tibia_l': 30, 'torse': -4, 'tete': -4,
              'carapace': -6},
             bras('p', -10, -14, corps=-6), bras('l', 70, 100, corps=-6), rot=-6, x=x, y=y)


DASH = [
    (0, P({'cuisse_p': -10, 'tibia_p': 24, 'cuisse_l': -8, 'tibia_l': 22, 'torse': 6}, CROISES, y=3, sx=1.07, sy=.93)),
    (.2, flotte(-9, 2, 1)),
    (.45, flotte(-13, 4, -1)),
    (.7, flotte(-12, 5, 1)),
    (1, flotte(-5, 4, -1)),
]

# il lance de la main lointaine (celle qui tient le disque), l'autre bras croisé
LANCER = [
    (0, P({'torse': 12, 'cuisse_p': -18, 'tibia_p': 8, 'cuisse_l': 14, 'tibia_l': 16},
          bras('l', -30, -20, 18), bras('p', REPOS_BRAS['p'][0] + 18, REPOS_BRAS['p'][1] + 18, 18), rot=6, x=2)),
    (.4, P({'torse': 16, 'cuisse_p': -14, 'tibia_p': 8, 'cuisse_l': 12, 'tibia_l': 14},
           bras('l', 40, 60, 22), bras('p', REPOS_BRAS['p'][0] + 22, REPOS_BRAS['p'][1] + 22, 22), rot=6, x=2)),
    (1, P({}, CROISES)),
]
CHARGE = [
    (0, P(CROISES)),
    (1, P({'torse': -6, 'cuisse_p': -10, 'tibia_p': 12, 'cuisse_l': 8, 'tibia_l': 10},
          bras('l', 170, 120, -9), bras('p', REPOS_BRAS['p'][0] - 9, REPOS_BRAS['p'][1] - 9, -9), rot=-3, y=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=CROISES, jambes=.8, vivant=vivant, dash=DASH, course_rot=3,
                          bras_course=bras_course, lancer=LANCER, charge=CHARGE)
# l'attente : bras croisés
for t, q in ANIMS['attente']['cles']:
    for k, v in CROISES.items(): q['angles'].setdefault(k, v)


def disque_dans(nom):
    return 'bras_l_avant', (47.0, 53.0), 3


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
