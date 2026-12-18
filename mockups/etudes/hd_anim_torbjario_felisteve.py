# -*- coding: utf-8 -*-
# TORBJARIO FÉLISTEVE HD — PROPOSITION A « le nain de chantier » (18/12/2026).
# Chapitre 9, le charpentier de l'Hydre d'Umbra (salle : l'atelier). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale en parodie, aucun sprite recopié :
#   - TORBJÖRN d'abord : un nain trapu, plus large que haut, l'énorme barbe
#     rousse TRESSÉE en deux nattes baguées d'or, le gros nez, le BRAS-FORGE
#     mécanique à trois griffes (son cœur brûle en violet d'Umbra) ;
#   - MARIO : la casquette rouge (un petit marteau blanc à la place de la
#     lettre), la salopette bleue à boutons dorés, la moustache brune
#     par-dessus la barbe ;
#   - STEVE : le t-shirt cyan, le poing CARRÉ, la pioche en diamant dans le
#     dos ;
#   - FÉLIX FIX-IT JR. : le MARTEAU DORÉ magique, tenu tête en haut.
# Couleurs d'Umbra : le cœur violet de la forge, la ceinture noire.
# Parti pris : une silhouette en TONNEAU, très large et basse, tout le poids
# dans le buste et la barbe ; palette rouge-bleu de plombier, roux, cyan.
# RETENUE le 18/12 par le joueur, mais PETIT : la taille de Léon, un peu
# moins. Redessiné sur la grille d'un perso normal, 64 x 80 (repère 48 x 60,
# sol en y = 60), pixels de même taille que les autres ; il mesure environ
# 70 pixels de haut, casquette comprise (Léon : 80).
# Trois visages : « normale » (bougon), « crie » (la bouche grande ouverte
# sous la moustache, « wahou ! ») et « plisse » (yeux plissés de rire).
# Ses gestes :
#   - à l'attente il TAPOTE le marteau doré dans la griffe de sa forge, les
#     nattes de la barbe qui ballottent ;
#   - le lancer : le marteau monte derrière la tête puis S'ABAT devant lui
#     comme sur une enclume ;
#   - la charge : il se tasse, la griffe de forge levée, ouverte ;
#   - le dash : il fonce ÉPAULE EN AVANT comme un bélier, la barbe au vent.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

ROUGE = ('#ff9a8a', '#e8323a', '#b81e2e', '#78101e', '#2c040c')
BLEU = ('#b4d4ff', '#3e6ee0', '#2c52b4', '#1c3478', '#0a1232')
CYAN = ('#d4fffc', '#3ed4d0', '#20a8aa', '#127274', '#06302e')
PEAU = ('#fff0dc', '#ffc9a0', '#e89e74', '#b46a48', '#4a2214')
ROUX = ('#ffd08a', '#f08a2a', '#c8601a', '#8a3a0e', '#341204')
BRUN = ('#c8946a', '#7a4a26', '#5c3418', '#3c200c', '#160a02')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
BRONZE = ('#f0f2f8', '#a4aabc', '#7c8298', '#525870', '#1c1e2c')   # l'acier de la forge
VIOLET = ('#f0dcff', '#c07cff', '#8c44e0', '#5a20a8', '#1e0a3c')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')

MAT = {
    'manche': ton(*BRUN, seuils=(.3, .6, .86), groupe='manche'),
    'diamant': ton(*CYAN, seuils=(.3, .6, .86), groupe='diamant'),
    'marteau': ton(*OR, seuils=(.26, .56, .84), groupe='marteau'),
    'brasB': ton(*CYAN, seuils=(.3, .6, .86), groupe='brasB'),
    'peauB': ton(*PEAU, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*BLEU, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*BRUN, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*BLEU, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*BRUN, seuils=(.3, .62, .88), groupe='botteA'),
    'tshirt': ton(*CYAN, seuils=(.22, .56, .84), groupe='tshirt'),
    'salopette': ton(*BLEU, seuils=(.22, .56, .84), groupe='salopette'),
    'or': ton(*OR, separe=False),
    'ceinture': ton(*NOIR, separe=False),
    'tete': ton(*PEAU, seuils=(.2, .56, .84), groupe='tete'),
    'nez': ton(*PEAU, seuils=(.3, .6, .86), groupe='nez'),
    'barbe': ton(*ROUX, seuils=(.24, .56, .84), groupe='barbe'),
    'moustache': ton(*BRUN, seuils=(.26, .6, .86), groupe='moustache'),
    'casquette': ton(*ROUGE, seuils=(.24, .56, .84), groupe='casquette'),
    'blanc': ton('#ffffff', '#ffffff', '#e4e4ec', '#b4b4c4', '#46465a', separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'forge': ton(*BRONZE, seuils=(.26, .56, .84), groupe='forge'),
    'griffe': ton(*BRONZE, seuils=(.3, .6, .86), groupe='griffe'),
    'joint': ton(*NOIR, seuils=(.3, .6, .86), groupe='forge'),
    'braise': ton(*VIOLET, separe=False),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie'), 'plisse': dict(visage='plisse')}

BRAS = {'B': [(35.0, 27.8), (39.4, 33.2), (40.2, 38.8)],
        'A': [(13.8, 28.4), (11.0, 35.0), (11.2, 41.2)]}
JAMBE = {'B': [(29.2, 47.0), (29.8, 51.6), (30.2, 55.4)],
         'A': [(19.8, 47.2), (19.4, 51.8), (19.0, 55.6)]}
TETE = (25.6, 17.4)


def botte(D, x, y, m):
    D.poly(ellipse_pts(x + 1.6, y - .6, 5.0, 3.2), m)
    D.rect(x - 3.4, y + .8, x + 6.6, y + 2.4, m + ':deep')
    D.poly(ellipse_pts(x + 3.0, y - 2.0, 1.6, .9), m + ':hi')


def visage(D, v):
    """Le visage, en pixels du 64 x 80 (1 unité = 4/3 de pixel)."""
    cx, cy = TETE
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'gueule', 't': 'blanc', 'e': 'barbe:shade', 'E': 'barbe:base'}
    q = lambda u: int(u * 4 / 3)
    ex, ey = q(cx + 2.0), q(cy - 1.2)
    fx, fy = q(cx + 5.6), q(cy - 1.4)
    # les gros sourcils roux en broussaille
    D.motif(64, ex - 2, ey - 2, ["EEee"], k)
    D.motif(64, fx - 1, fy - 2, ["Eee"], k)
    if v == 'plisse':
        D.motif(64, ex - 1, ey, ["kk"], k)
        D.motif(64, fx, fy, ["k"], k)
    elif v == 'crie':
        D.motif(64, ex - 1, ey - 1, ["wk", "wk"], k)
        D.motif(64, fx, fy - 1, ["k", "k"], k)
    else:
        D.motif(64, ex - 1, ey - 1, ["wk", "wk"], k)
        D.motif(64, fx, fy - 1, ["k", "k"], k)
    bx, by = q(cx + 3.6), q(cy + 6.8)
    if v == 'crie':
        D.motif(64, bx - 1, by - 1, ["rttr", "rrrr", " rr "], k)
    elif v == 'plisse':
        D.motif(64, bx - 1, by - 1, ["rttr", " rr "], k)
    else:
        D.motif(64, bx, by, ["rr"], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- la pioche en diamant de Steve, dans le dos
    D.calque('Dos', 'Dos')
    D.trait([(15.6, 40.0), (18.0, 12.6)], 1.4, 'manche')
    D.poly([(10.4, 15.0), (13.6, 12.0), (18.0, 10.6), (22.4, 12.0), (25.0, 14.4), (22.0, 13.6), (18.0, 13.0),
            (14.0, 14.0)], 'diamant')
    D.trait([(13.6, 12.6), (18.0, 11.4)], .5, 'diamant:hi')

    D.calque('Bras lointain', 'Bras lointain')
    # le marteau doré de Félix, qui pend au bout du poing
    D.trait([(40.2, 40.4), (40.8, 48.4)], 1.3, 'manche')
    D.poly([(36.0, 46.8), (44.6, 46.4), (44.6, 53.8), (36.2, 54.2)], 'marteau')
    D.rect(36.0, 46.8, 37.4, 54.2, 'marteau:deep')
    D.rect(43.4, 46.4, 44.6, 53.8, 'marteau:deep')
    D.trait([(38.0, 47.4), (42.6, 47.0)], .8, 'marteau:hi')
    D.poly(ellipse_pts(40.4, 50.0, 1.2, 1.2, 8), 'marteau:hi')
    D.trait([(38.0, 53.0), (42.8, 52.8)], .8, 'marteau:shade')
    membre(D, BRAS['B'][:2], (4.8,), 'brasB')
    membre(D, BRAS['B'][1:], (3.4,), 'peauB')
    D.poly([(38.0, 37.8), (42.4, 37.6), (42.6, 42.2), (38.2, 42.4)], 'peauB')             # le poing carré
    D.trait([(38.4, 40.0), (42.2, 39.8)], .4, 'peauB:shade')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.4, 4.8), 'jambeB')
    botte(D, 30.0, 57.0, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.8, 5.0), 'jambeA')
    botte(D, 19.0, 57.2, 'botteA')

    # ---- le tonneau : t-shirt cyan, salopette bleue, ceinture noire
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(24.2, 37.0, 12.4, 11.6, 40), 'tshirt')
    D.poly([(11.6, 40.0), (37.6, 40.0), (36.8, 46.4), (28.0, 48.6), (24.6, 46.0), (21.2, 48.6), (12.4, 46.4)],
           'salopette')
    D.poly([(18.0, 31.4), (32.4, 31.0), (33.2, 41.0), (17.4, 41.0)], 'salopette')        # la bavette
    D.trait([(18.4, 31.6), (15.0, 26.6)], 1.6, 'salopette')                               # les bretelles
    D.trait([(32.0, 31.2), (34.2, 26.4)], 1.4, 'salopette')
    for x in (19.4, 31.0):
        D.poly(ellipse_pts(x, 32.6, 1.1, 1.1, 12), 'or')
        D.poly(ellipse_pts(x - .3, 32.3, .4, .4, 6), 'or:hi')
    D.trait([(11.8, 41.4), (37.4, 41.4)], 1.4, 'ceinture')
    D.rect(23.4, 40.4, 26.4, 42.4, 'or')
    D.trait([(24.4, 46.2), (24.6, 43.0)], .5, 'salopette:deep')
    D.trait([(13.0, 34.6), (13.6, 39.4)], .9, 'tshirt:hi')
    D.poly([(26.4, 34.4), (29.6, 34.2), (29.8, 37.4), (26.6, 37.6)], 'salopette:shade')    # la poche
    D.trait([(27.2, 34.2), (27.4, 33.0)], .6, 'manche')                                    # un crayon de charpentier

    # ---- la tête : casquette, gros nez, barbe tressée
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 7.4, 7.0, 34), 'tete')
    D.poly(ellipse_pts(cx - 6.6, cy + .6, 1.4, 2.0, 12), 'tete')                          # l'oreille
    D.poly(ellipse_pts(cx - 6.6, cy + .6, .6, 1.0, 8), 'tete:shade')
    # la barbe énorme : la masse sous les joues, puis deux nattes baguées d'or
    D.poly([(cx - 7.2, cy + .4), (cx - 5.6, cy + 7.6), (cx - 3.0, cy + 11.6), (cx + 2.0, cy + 13.0),
            (cx + 7.6, cy + 11.4), (cx + 9.6, cy + 6.0), (cx + 8.6, cy + 2.0), (cx + 4.0, cy + 5.6),
            (cx - 2.0, cy + 4.4), (cx - 4.6, cy + .4)], 'barbe')
    for (x0, x1) in ((cx - 2.0, cx - 2.6), (cx + 5.0, cx + 5.8)):
        D.trait([(x0, cy + 11.0), (x1, cy + 23.0)], 3.0, 'barbe')
        for j in range(4):
            y = cy + 12.6 + j * 2.6
            D.trait([(x0 - 1.4 + (x1 - x0) * j / 4, y), (x0 + 1.4 + (x1 - x0) * j / 4, y + 1.0)], .8, 'barbe:deep')
        D.rect(x1 - 1.6, cy + 19.6, x1 + 1.6, cy + 21.0, 'or')
        D.trait([(x1, cy + 23.0), (x1 + .2, cy + 24.4)], 1.4, 'barbe:shade')
    D.trait([(cx - 4.0, cy + 6.4), (cx - 1.0, cy + 10.0)], .6, 'barbe:hi')
    D.trait([(cx + 1.6, cy + 7.6), (cx + 3.0, cy + 11.0)], .5, 'barbe:shade')
    # la casquette rouge de plombier, la visière vers l'avant
    D.poly([(cx - 7.6, cy - 2.6), (cx - 7.0, cy - 7.4), (cx - 2.6, cy - 10.0), (cx + 3.4, cy - 9.8),
            (cx + 7.0, cy - 6.8), (cx + 7.6, cy - 3.0)], 'casquette')
    D.poly([(cx + 4.0, cy - 3.8), (cx + 12.0, cy - 3.0), (cx + 11.6, cy - 1.6), (cx + 4.0, cy - 2.0)],
           'casquette:shade')
    D.trait([(cx - 7.4, cy - 2.6), (cx + 7.4, cy - 3.0)], .6, 'casquette:deep')
    D.poly(ellipse_pts(cx + .6, cy - 6.4, 2.4, 2.2, 18), 'blanc')                       # le rond blanc
    D.trait([(cx - .4, cy - 5.4), (cx + 1.2, cy - 7.0)], .8, 'casquette:deep')          # un petit marteau
    D.rect(cx + .4, cy - 8.0, cx + 2.2, cy - 6.8, 'casquette:deep')
    D.poly(ellipse_pts(cx - 3.6, cy - 7.4, 1.4, .8), 'casquette:hi')
    # le gros nez rond et la moustache brune de Mario par-dessus la barbe
    D.trait([(cx + 2.4, cy + 4.4), (cx + 4.6, cy + 3.4), (cx + 7.4, cy + 3.8), (cx + 9.6, cy + 5.4)], 2.4,
            'moustache')
    D.trait([(cx + 3.2, cy + 3.8), (cx + 6.0, cy + 3.2)], .5, 'moustache:hi')
    D.poly(ellipse_pts(cx + 6.8, cy + 1.2, 2.6, 2.2, 18), 'nez')
    D.poly(ellipse_pts(cx + 6.0, cy + .4, .8, .6, 8), 'nez:hi')
    visage(D, v)

    # ---- le bras-forge de Torbjörn, à trois griffes, le cœur violet
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.4, 5.2), 'forge')
    D.poly(ellipse_pts(13.6, 28.0, 4.6, 3.6), 'forge')                                     # l'épaulière
    D.trait([(10.2, 27.0), (16.6, 25.6)], .6, 'forge:hi')
    D.poly(ellipse_pts(11.0, 35.0, 1.8, 1.8, 14), 'joint')                                  # le coude
    D.poly(ellipse_pts(11.2, 38.2, 1.4, 1.6, 12), 'braise')                                 # le cœur qui brûle
    D.poly(ellipse_pts(11.0, 37.8, .6, .6, 8), 'braise:hi')
    for dx, a in ((-3.0, 1), (0, 0), (3.0, -1)):
        x0 = 11.2 + dx
        D.trait([(x0, 41.6), (x0 - a * 1.4, 44.8), (x0 + a * .4, 47.6)], 1.9, 'griffe')
        D.poly(ellipse_pts(x0 + a * .4, 47.6, .9, .9, 8), 'griffe:deep')
    D.trait([(8.4, 41.4), (14.0, 41.2)], 2.0, 'joint')
    D.trait([(8.6, 30.6), (15.6, 29.6)], .8, 'braise')                                     # un liseré violet sur l'épaulière
    return D


PARTIES = ['Dos', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)
BASE = (64, 80)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'torbjario_felisteve:64x80:normale'
NOM_JS = 'TORBJARIO_FELISTEVE_HD'
SORTIE = 'torbjario_felisteve-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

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

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))  # unités -> pixels du 64x80
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
_al = lambda x, y: avant_l(x, y) or y > 41.0 * 4 / 3          # le marteau suit la main
GENOU = 68
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not _al(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   _al),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((24.6, 45.0)), 'Dos+Corps',       TOUT),
    ('tete',          'torse',        U((26.0, 25.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((24.6, 45.0)))
# sa traînée : le rouge de sa casquette
FANTOME = {'couleur': '#e8323a', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous (il est dessiné en 64x80 : rien à convertir)."""
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def tapote(i):
    """L'image i (sur 8) : il fait sauter le marteau doré dans son poing
    carré (deux sauts par boucle, l'avant-bras qui remonte devant lui) et
    fait claquer la griffe de sa forge à contretemps ; la tête hoche."""
    t = i / 8
    coup = abs(math.sin(2 * math.pi * t))           # deux sauts par boucle
    s = math.sin(2 * math.pi * t)
    return P({'torse': 2 * s, 'tete': 4 * coup - 2, 'cuisse_p': -2 * coup, 'tibia_p': 3 * coup},
             bras('l', RL[0] - 14 * coup, RL[1] - 85 * coup), bras('p', RP[0] + 8 * (1 - coup), RP[1] - 30 * (1 - coup)),
             y=.6 * coup, sx=1 + .02 * coup, sy=1 - .02 * coup)


ATTENTE = [(i / 8, tapote(i)) for i in range(8)]

# Le lancer : le marteau monte derrière la tête puis s'abat devant lui.
LANCER = [
    (0, P({'torse': -12, 'tete': -10, 'cuisse_p': -6, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', -110, -150, -12), bras('p', 100, 60, -12), rot=-5, x=-2, sx=.97, sy=1.03)),
    (.3, P({'torse': 16, 'tete': 8, 'cuisse_p': -24, 'tibia_p': 14, 'cuisse_l': 18, 'tibia_l': 10},
           bras('l', 30, 70, 16), bras('p', 140, 110, 16), rot=8, x=3, y=1, sx=1.04, sy=.97)),
    (.65, P({'torse': 12, 'tete': 6, 'cuisse_p': -20, 'tibia_p': 12, 'cuisse_l': 14, 'tibia_l': 8},
            bras('l', 45, 80, 12), bras('p', 130, 100, 12), rot=6, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : il se tasse, la griffe de forge levée, ouverte.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -6, 'cuisse_p': -16, 'tibia_p': 26, 'cuisse_l': 12, 'tibia_l': 18},
          bras('l', 150, 100, -6), bras('p', -60, -100, -6), rot=-3, y=1, sx=1.08, sy=.9)),
]

# Le dash : il fonce épaule en avant comme un bélier, la barbe au vent.
DASH = [
    (0, P({'torse': 8, 'cuisse_p': -12, 'tibia_p': 18, 'cuisse_l': -4, 'tibia_l': 12},
          bras('l', 130, 100, 8), bras('p', 40, 20, 8), y=2, sx=1.08, sy=.92)),
    (.25, P({'torse': 20, 'tete': -12, 'cuisse_p': -40, 'tibia_p': 30, 'cuisse_l': 30, 'tibia_l': 30},
            bras('l', 160, 120, 26), bras('p', 20, 0, 26), rot=12, x=4, y=-1)),
    (.6, P({'torse': 18, 'tete': -10, 'cuisse_p': -34, 'tibia_p': 26, 'cuisse_l': 26, 'tibia_l': 26},
           bras('l', 158, 118, 24), bras('p', 24, 4, 24), rot=10, x=5)),
    (1, P({'torse': 3}, *REPOS, rot=3, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.7, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-4)
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'crie')]
ANIMS['etourdi']['tete'] = [(0, 'plisse')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
