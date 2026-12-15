# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION D'ISAAC HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : isaac:64x80:pleure, le 08/10/2026) : au
# trait de The Binding of Isaac, l'énorme tête qui pleure, le petit corps nu,
# les bras qui pendent, les larmes dans leur propre calque.
# Ses gestes (« fais-les tous », 08/10) :
#   - il PLEURE tout le temps : une goutte se détache de sa larme et tombe ;
#   - le dash : il fonce TÊTE LA PREMIÈRE en trottinant, les bras en arrière,
#     ses larmes qui volent derrière lui (traînée bleu larme) — le gamin qui
#     court dans les couloirs du sous-sol ;
#   - sa tête lourde ballotte quand il court.
import hd_anim_commun as C

CLE = 'isaac:64x80:pleure'
NOM_JS = 'ISAAC_HD'
SORTIE = 'isaac-hd-anim.donnees.js'
FLOTTANT = None
# la pièce qui change d'image : ses larmes (une goutte qui tombe)
VARIANTE_PIECE = 'larmes'
VISAGES = {
    'goutte': {62: (40, "H"), 63: (40, "I")},
    'goutte2': {65: (40, "H"), 66: (40, "J"), 62: (21, "I")},
}
# la grosse tête reste droite tant qu'elle ne penche que de peu (les yeux et
# la bouche se rééchantillonneraient)
REDRESSER = {'tete': 10}
CONTOURS = set('LF')

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE. Les jambes d'un seul bloc dans son dessin : la proche à
# gauche de la colonne 33, la lointaine à droite. Bras d'un seul tenant.
# ---------------------------------------------------------------------------
PIECES = [
    # nom,            parent,      pivot,          calque,   règle
    ('cuisse_l',      'bassin',   (36.0, 71.0),  'Jambes', lambda x, y: x >= 33),
    ('cuisse_p',      'bassin',   (29.0, 71.0),  'Jambes', lambda x, y: x < 33),
    ('torse',         'bassin',   (32.0, 70.0),  'Corps',  lambda x, y: True),
    ('bras_l_haut',   'torse',    (38.5, 60.5),  'Bras',   lambda x, y: x >= 33),
    ('bras_p_haut',   'torse',    (25.0, 60.5),  'Bras',   lambda x, y: x < 33),
    ('tete',          'torse',    (32.0, 60.0),  'Tete',   lambda x, y: True),
    ('larmes',        'tete',     (32.0, 50.0),  'Larmes', lambda x, y: True),
]
RACINE = ('bassin', (32.0, 71.0))
# sa traînée de dash : le bleu de ses larmes
FANTOME = {'couleur': '#9cc6cc', 'force': .7, 'opacite': .4}
# il est petit (un enfant), mais pas au point de disparaître à côté des autres
ECHELLE = 1.08

MAIN = {'p': (23.5, 69.5), 'l': (40.0, 69.5)}
REPOS_BRAS = {'p': (C.angle((25.0, 60.5), MAIN['p']),) * 2, 'l': (C.angle((38.5, 60.5), MAIN['l']),) * 2}
bras = C.outil_bras(REPOS_BRAS)


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith('cuisse')
    if nom == 'larmes' or devant == 'larmes': return False
    return not (jambe(nom) and devant.startswith('bras'))


P = C.pose
# Le dash : tête la première, trottinement serré, bras en arrière.
def trot(signe, y):
    return P({'cuisse_p': 24 * signe, 'cuisse_l': -24 * signe, 'torse': 6, 'tete': 12},
             bras('p', 150, corps=22), bras('l', 135, corps=22), rot=16, x=3, y=y, decal={'larmes': (-2, 0)})


DASH = [
    (0, P({'cuisse_p': -6, 'cuisse_l': 6}, bras('p', 120), bras('l', 110), y=2, sx=1.08, sy=.92)),
    (.15, trot(1, -2)),
    (.35, trot(-1, 0)),
    (.55, trot(1, -2)),
    (.75, trot(-1, 0)),
    (1, P({'cuisse_p': 10, 'cuisse_l': -10, 'torse': 4, 'tete': 6}, bras('p', 130), bras('l', 120), rot=8, x=2)),
]

# L'attente : il renifle (la tête qui hoquette), une goutte tombe de sa larme.
ATTENTE = [
    (0, P({})),
    (.25, P({'tete': 2}, decal={'tete': (0, 1)})),
    (.5, P({})),
    (.75, P({'tete': -2})),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 25), jambes=.75, dash=DASH, attente=ATTENTE, tete_course=4)
# les larmes : une goutte qui se détache et tombe, à l'attente et en courant
for nom in ('attente', 'attente_tenir'):
    ANIMS[nom]['tete'] = [(0, 'normale'), (.4, 'goutte'), (.6, 'goutte2'), (.8, 'normale')]
for nom in ('course', 'course_tenir'):
    ANIMS[nom]['tete'] = [(0, 'normale'), (.5, 'goutte')]


def disque_dans(nom):
    return 'bras_l_haut', (40.0, 69.0), 3


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous')]
