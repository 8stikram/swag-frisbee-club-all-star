# -*- coding: utf-8 -*-
# TORBJARIO FÉLISTEVE HD — PROPOSITION B « le bloc » (18/12/2026).
# Chapitre 9, le charpentier de l'Hydre d'Umbra (salle : l'atelier). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale en parodie, aucun sprite recopié :
#   - STEVE d'abord : tout le corps en BLOCS (tête cube, buste, bras et
#     jambes en pavés raides, faces à plat), le t-shirt cyan, le pantalon
#     bleu, les yeux carrés blanc + violet ;
#   - TORBJÖRN : la barbe rousse en pixels qui tombe en deux NATTES carrées
#     baguées d'or ; le bras-forge, ici un bloc de FOURNEAU de pierre dont la
#     gueule rougeoie en violet d'Umbra ;
#   - MARIO : les bretelles de salopette à boutons jaunes, la grosse
#     moustache brune (carrée) ;
#   - FÉLIX FIX-IT JR. : la casquette BLEUE, la ceinture à outils, le
#     MARTEAU DORÉ (taillé en pavés, comme un outil en or).
# Couleurs d'Umbra : la gueule violette du fourneau, l'écusson violet de la
# casquette.
# Parti pris : une silhouette en RECTANGLE haut et raide, des angles droits
# partout, des membres d'un seul tenant qui balancent tout droit ; palette
# cyan, bleu, roux, gris pierre.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale », « crie » (la bouche carrée grande ouverte) et
# « plisse » (les yeux en traits).
# Ses gestes (raides, d'un bloc) :
#   - à l'attente il BALANCE les bras tout droits en tournant la tête, comme
#     un perso de jeu de blocs qui attend ;
#   - le lancer : le bras au marteau tape trois fois vers l'avant, comme on
#     CREUSE un bloc ;
#   - la charge : il S'ACCROUPIT (le buste penché, les genoux pliés d'un
#     coup), le fourneau levé ;
#   - le dash : il SAUTE-SPRINTE, raide, les deux bras tendus en arrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

CYAN = ('#d4fffc', '#3ed4d0', '#20a8aa', '#127274', '#06302e')
BLEU = ('#b4d4ff', '#4a5ed8', '#3644b0', '#222a78', '#0a0e32')
CASQ = ('#c4eaff', '#2e9ae8', '#1e74c0', '#104a86', '#041c38')
PEAU = ('#ffe2c4', '#e8a878', '#c4825a', '#8e5636', '#3a1c0a')
ROUX = ('#ffd08a', '#f08a2a', '#c8601a', '#8a3a0e', '#341204')
BRUN = ('#b07a4e', '#6a3e1e', '#4e2c12', '#341c08', '#140a02')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
PIERRE = ('#d4d4dc', '#8e8e9a', '#6e6e7a', '#4c4c58', '#1c1c24')
VIOLET = ('#f0dcff', '#c07cff', '#8c44e0', '#5a20a8', '#1e0a3c')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')

MAT = {
    'marteau': ton(*OR, seuils=(.3, .6, .86), groupe='marteau'),
    'manche': ton(*BRUN, seuils=(.3, .6, .86), groupe='marteau'),
    'brasB': ton(*CYAN, groupe='brasB'),
    'peauB': ton(*PEAU, groupe='brasB'),
    'jambeB': ton(*BLEU, groupe='jambeB'),
    'pied': ton(*PIERRE, groupe='pied'),
    'jambeA': ton(*BLEU, groupe='jambeA'),
    'tshirt': ton(*CYAN, groupe='tshirt'),
    'salopette': ton(*BLEU, groupe='salopette'),
    'jaune': ton(*OR, separe=False),
    'ceinture': ton(*BRUN, groupe='ceinture'),
    'tete': ton(*PEAU, groupe='tete'),
    'cheveux': ton(*BRUN, groupe='tete'),
    'barbe': ton(*ROUX, groupe='barbe'),
    'moustache': ton(*BRUN, groupe='moustache'),
    'casquette': ton(*CASQ, groupe='casquette'),
    'violet': ton(*VIOLET, separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e4e4ec', '#b4b4c4', '#46465a', separe=False),
    'oeil': ton('#b4a0ff', '#6a4ad8', '#4a2cb0', '#2a1478', '#0c0430', separe=False),
    'noir': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'gueule': ton('#ff9a8a', '#5a0a14', '#3a0610', '#2a040a', '#000000', separe=False),
    'pierre': ton(*PIERRE, groupe='pierre'),
    'fourneau': ton(*PIERRE, groupe='pierre'),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie'), 'plisse': dict(visage='plisse')}

# les membres raides : épaule / hanche -> bout
BRAS = {'B': [(34.6, 25.4), (34.8, 41.4)], 'A': [(14.8, 25.4), (14.8, 41.8)]}
JAMBE = {'B': [(28.4, 42.6), (28.4, 59.0)], 'A': [(22.0, 42.6), (22.0, 59.4)]}


def boite(D, x0, y0, x1, y1, m, cote=1.6, motif=None):
    """Un pavé vu de trois quarts : la face de côté (à gauche, dans
    l'ombre), la face de devant à plat, un liseré de lumière en haut."""
    D.rect(x0, y0, x0 + cote, y1, m + ':shade')
    if motif: D.rect(x0 + cote, y0, x1, y1, motif)
    else: D.rect(x0 + cote, y0, x1, y1, m + ':base')
    D.rect(x0 + cote, y0, x1, y0 + .6, m + ':hi')


def pave(m):
    """Le grain d'un bloc : des pixels plus sombres en motif fixe (pas de
    tirage au hasard), comme la texture d'un bloc de pierre."""
    def f(u, v):
        i, j = int(u * 2), int(v * 2)
        return m + (':shade' if (i * 3 + j * 5) % 7 == 0 or (i * 5 + j * 2) % 11 == 0 else ':base')
    return f


def visage(D, v):
    k = {'w': 'blanc', 'o': 'oeil', 'k': 'noir', 'r': 'gueule', 't': 'blanc', 'e': 'barbe:deep'}
    # les yeux carrés : blanc + violet, comme Steve (le lointain plus étroit)
    if v == 'plisse':
        D.motif(96, 44, 32, ["kkkk"], k)
        D.motif(96, 56, 32, ["kkk"], k)
    elif v == 'crie':
        D.motif(96, 44, 30, ["wwww", "wwoo", "wwoo"], k)
        D.motif(96, 56, 30, ["www", "woo", "woo"], k)
    else:
        D.motif(96, 44, 31, ["wwoo", "wwoo"], k)
        D.motif(96, 56, 31, ["woo", "woo"], k)
    D.motif(96, 44, 28, ["eeee"], k)                                                    # les sourcils roux
    D.motif(96, 56, 28, ["eee"], k)
    # la bouche carrée, dans la barbe
    if v == 'crie':
        D.motif(96, 49, 43, ["tttttt", "rrrrrr", "rrrrrr", "rrrrrr"], k)
    elif v == 'plisse':
        D.motif(96, 49, 43, ["tttttt", "rrrrrr"], k)
    else:
        D.motif(96, 50, 43, ["rrrr"], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    # le marteau doré de Félix, taillé en pavés, tenu vers l'avant
    D.trait([(35.0, 41.4), (40.2, 46.4)], 1.6, 'manche')
    D.poly([(37.0, 48.4), (40.0, 51.0), (44.2, 46.2), (41.2, 43.6)], 'marteau')
    D.poly([(41.2, 43.6), (44.2, 46.2), (43.6, 46.9), (40.6, 44.3)], 'marteau:hi')
    D.poly([(37.0, 48.4), (40.0, 51.0), (39.4, 51.4), (36.5, 48.9)], 'marteau:deep')
    D.poly([(38.6, 47.6), (39.8, 48.6), (42.4, 45.8), (41.2, 44.8)], 'marteau:shade')
    boite(D, 32.4, 24.0, 37.0, 31.0, 'brasB', 1.0)
    boite(D, 32.4, 31.0, 37.0, 42.6, 'peauB', 1.0)
    D.rect(33.4, 40.4, 37.0, 42.6, 'peauB:shade')                                        # le poing carré

    D.calque('Jambe lointaine', 'Jambe lointaine')
    boite(D, 25.8, 42.0, 31.2, 57.2, 'jambeB', 1.2)
    boite(D, 25.8, 57.2, 31.2, 59.8, 'pied', 1.2)
    D.calque('Jambe proche', 'Jambe proche')
    boite(D, 18.6, 42.0, 25.0, 57.4, 'jambeA', 1.6)
    boite(D, 18.6, 57.4, 25.0, 60.0, 'pied', 1.6)

    # ---- le buste en pavé : t-shirt cyan, salopette, ceinture à outils
    D.calque('Corps', 'Corps')
    boite(D, 17.0, 24.0, 32.8, 42.6, 'tshirt', 2.4)
    D.rect(19.4, 37.0, 32.8, 42.6, 'salopette:base')                                    # le bas de la salopette
    D.rect(17.0, 37.0, 19.4, 42.6, 'salopette:shade')
    D.rect(21.4, 30.0, 30.6, 37.0, 'salopette:base')                                    # la bavette
    D.rect(21.4, 24.0, 23.0, 30.0, 'salopette:base')                                    # les bretelles
    D.rect(29.0, 24.0, 30.6, 30.0, 'salopette:base')
    D.rect(21.4, 30.0, 30.6, 30.6, 'salopette:hi')
    D.rect(21.8, 30.8, 23.0, 32.0, 'jaune:base')
    D.rect(29.0, 30.8, 30.2, 32.0, 'jaune:base')
    # la ceinture à outils de Félix, une sacoche, un clou
    D.rect(17.0, 36.4, 32.8, 38.4, 'ceinture:base')
    D.rect(17.0, 36.4, 19.4, 38.4, 'ceinture:shade')
    D.rect(25.0, 36.6, 27.0, 38.2, 'jaune:shade')
    D.rect(28.6, 38.4, 32.0, 41.4, 'ceinture:shade')
    D.rect(28.6, 38.4, 32.0, 39.0, 'ceinture:hi')

    # ---- la tête cube, la casquette bleue, la barbe en nattes carrées
    D.calque('Tête', 'Tête')
    boite(D, 17.4, 9.6, 32.6, 24.4, 'tete', 3.0)
    D.rect(17.4, 11.4, 20.4, 16.0, 'cheveux:shade')                                      # les pattes de cheveux
    D.rect(20.4, 11.4, 32.6, 13.2, 'cheveux:base')
    # le nez en bloc, la barbe rousse qui mange le bas du visage
    D.rect(26.0, 17.2, 28.4, 19.8, 'tete:shade')
    D.rect(17.4, 20.2, 20.4, 24.4, 'barbe:shade')
    D.rect(20.4, 20.0, 32.6, 24.4, 'barbe:base')
    D.rect(20.4, 18.0, 21.8, 20.0, 'barbe:base')
    D.rect(31.2, 18.0, 32.6, 20.0, 'barbe:base')
    # la moustache carrée de Mario, brune, par-dessus
    D.rect(23.0, 19.8, 31.6, 21.2, 'moustache:base')
    D.rect(22.2, 20.6, 23.8, 22.0, 'moustache:base')
    D.rect(30.8, 20.6, 32.4, 22.0, 'moustache:base')
    D.rect(23.0, 19.8, 31.6, 20.2, 'moustache:hi')
    # les deux nattes carrées, baguées d'or, sur le t-shirt
    for x in (21.4, 27.6):
        for j in range(5):
            y = 24.4 + j * 2.4
            D.rect(x + (j % 2) * .4, y, x + 3.0 + (j % 2) * .4, y + 2.2, 'barbe:base')
            D.rect(x + (j % 2) * .4, y + 1.8, x + 3.0 + (j % 2) * .4, y + 2.2, 'barbe:deep')
        D.rect(x - .2, 32.2, x + 3.4, 33.4, 'jaune:base')
    # la casquette bleue de Félix, en pavé, la visière vers l'avant
    boite(D, 16.8, 6.4, 33.0, 11.6, 'casquette', 3.0)
    D.rect(30.0, 10.4, 37.6, 12.2, 'casquette:shade')
    D.rect(30.0, 10.4, 37.6, 10.8, 'casquette:hi')
    D.rect(23.4, 7.6, 26.6, 10.4, 'violet:base')                                         # l'écusson d'Umbra
    D.rect(23.4, 7.6, 26.6, 8.0, 'violet:hi')
    visage(D, v)

    # ---- le bras-forge : un bloc de fourneau de pierre au bout du bras
    D.calque('Bras proche', 'Bras proche')
    boite(D, 12.2, 24.0, 17.6, 34.4, 'pierre', 1.6, motif=pave('pierre'))
    boite(D, 11.2, 34.0, 18.6, 43.0, 'fourneau', 2.0, motif=pave('fourneau'))
    D.rect(13.6, 38.4, 17.8, 41.4, 'noir:base')                                          # la gueule du fourneau
    D.rect(14.0, 39.6, 17.4, 41.4, 'violet:shade')
    D.rect(14.4, 40.4, 17.0, 41.4, 'violet:base')
    D.rect(15.0, 40.8, 16.2, 41.4, 'violet:hi')
    D.rect(13.6, 35.6, 17.8, 36.6, 'fourneau:deep')
    D.rect(11.6, 24.0, 18.0, 25.6, 'pierre:deep')                                        # l'épaulière
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)
BASE = (96, 120)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION — des membres d'un seul tenant (comme un perso de jeu
# de blocs) : les avant-bras et tibias absents sont ignorés par le moteur.
# ---------------------------------------------------------------------------
CLE = 'torbjario_felisteve_b:96x120:normale'
NOM_JS = 'TORBJARIO_FELISTEVE_B_HD'
SORTIE = 'torbjario_felisteve_b-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'crie': 'crie', 'plisse': 'plisse'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1])
EP_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1])
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   TOUT),
    ('cuisse_l',      'bassin',       U((28.4, 43.0)), 'Jambe lointaine', TOUT),
    ('cuisse_p',      'bassin',       U((21.8, 43.0)), 'Jambe proche',    TOUT),
    ('torse',         'bassin',       U((24.8, 42.4)), 'Corps',           TOUT),
    ('tete',          'torse',        U((25.0, 24.4)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     TOUT),
]
RACINE = ('bassin', U((24.8, 42.4)))
# sa traînée : le cyan du t-shirt
FANTOME = {'couleur': '#3ed4d0', 'force': .7, 'opacite': .38}

_a = lambda a, b: math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
REPOS_BRAS = {'p': (_a(EP_P, MA_P), _a(EP_P, MA_P)), 'l': (_a(EP_L, MA_L), _a(EP_L, MA_L))}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith('cuisse') and devant in ('torse', 'bras_p_haut'): return False
    return True


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0]), bras('p', RP[0]))


def balance(i):
    """L'image i (sur 8) : les bras raides qui balancent à contretemps, la
    tête qui tourne d'un cran de gauche à droite (par à-coups)."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    tete = 6 if i in (1, 2, 3) else (-6 if i in (5, 6, 7) else 0)
    return P({'tete': tete}, bras('l', RL[0] - 12 * s), bras('p', RP[0] + 12 * s))


ATTENTE = [(i / 8, balance(i)) for i in range(8)]

# Le lancer : le bras au marteau tape vers l'avant comme on creuse un bloc.
LANCER = [
    (0, P({'tete': 4}, bras('l', -60), bras('p', 110), rot=-3, x=-1)),
    (.2, P({'tete': 8}, bras('l', 40), bras('p', 100), rot=4, x=2)),
    (.35, P({'tete': 6}, bras('l', -20), bras('p', 104), rot=1, x=1)),
    (.55, P({'tete': 8}, bras('l', 30), bras('p', 100), rot=4, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : il s'accroupit d'un coup, le buste penché, le fourneau levé.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'cuisse_p': -14, 'cuisse_l': -10, 'tete': -10}, bras('l', 120), bras('p', -95), rot=13, y=0, x=-2)),
]

# Le dash : il saute-sprinte, raide, les bras tendus en arrière.
DASH = [
    (0, P({'cuisse_p': -20, 'cuisse_l': 20}, bras('l', 150), bras('p', 150), rot=6, y=1)),
    (.25, P({'cuisse_p': -40, 'cuisse_l': 30, 'tete': -6}, bras('l', 170), bras('p', 165), rot=10, x=4, y=-5)),
    (.6, P({'cuisse_p': 30, 'cuisse_l': -35, 'tete': -4}, bras('l', 165), bras('p', 160), rot=8, x=5, y=-2)),
    (1, P({}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 30), jambes=.8, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=3,
                          bras_course=lambda s, corps: (bras('p', 90 + 50 * s, None, corps),
                                                        bras('l', 90 - 50 * s, None, corps)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['lancer']['images'] = [0, .2, .35, .55]
ANIMS['attente']['images'] = 8
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.15, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'plisse')]
ANIMS['etourdi']['tete'] = [(0, 'plisse')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    return 'bras_l_haut', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
