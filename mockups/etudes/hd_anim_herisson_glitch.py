# -*- coding: utf-8 -*-
# HÉRISSON-VIRUS HD (17/12/2026, refait le même jour) — chapitre 6, « Laser
# Game ». Ennemi : un hérisson de jeu vidéo DÉVORÉ par un virus informatique.
# Ce n'est PAS la mascotte bleue : silhouette voûtée, crête de piquants
# dressés et déchirés, gris-violet malade, pieds nus griffus, museau long.
# (Les lignes ci-dessous décrivaient la première version.) Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py, qui sort js/render/hd/donnees/herisson_glitch.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - la grosse tête bleue aux piquants rejetés en arrière, l'oreille, le
#     museau beige, le nez noir ;
#   - les YEUX ROUGES du virus, sur fond noir, et un sourire en dents de scie ;
#   - le petit corps bleu, le ventre beige, les bras fins aux gants blancs ;
#   - les grosses baskets rouges à bande blanche ;
#   - des GLITCHS MAGENTA et cyan qui le zèbrent (bandes décalées).
# Deux visages : « normale » et « boule » (la tête devient une boule de
# piquants, pour la roulade).
# Ses gestes :
#   - à l'attente il BUGUE : des à-coups, la tête qui saute de côté, le pied
#     qui tape d'impatience ;
#   - le lancer : un revers sec, le bras qui fouette ;
#   - la charge : il se ramasse, prêt à bondir ;
#   - le dash : il FONCE EN BOULE, la boule de piquants qui tourne.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

# un hérisson CORROMPU, pas une mascotte : gris-violet malade, piquants
# noirs déchirés, pieds nus griffus, les yeux qui brûlent, le virus qui grésille
CORPS = ('#a898c8', '#54467a', '#40355e', '#2a2242', '#0c0818')
CORPS_LOIN = ('#988abc', '#4a3e6e', '#382e54', '#241c3a', '#0a0614')
PIQUANT = ('#9a8ec4', '#2e2846', '#262038', '#1a1628', '#06050a')
VENTRE = ('#e0e6c8', '#b4bf96', '#949f78', '#6c7656', '#2a301e')

MAT = {
    'brasB': ton(*CORPS_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*CORPS_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*CORPS, seuils=(.28, .58, .86), groupe='jambeA'),
    'griffe': ton('#ffffff', '#d6d2e0', '#a8a2b8', '#787088', '#2a2434', separe=False),
    'corps': ton(*CORPS, seuils=(.24, .58, .86), groupe='corps'),
    'ventre': ton(*VENTRE, seuils=(.3, .62, .88), groupe='ventre'),
    'piquant': ton(*PIQUANT, seuils=(.26, .56, .84), groupe='piquant'),
    'tete': ton(*CORPS, seuils=(.22, .56, .86), groupe='tete'),
    'museau': ton(*VENTRE, seuils=(.28, .6, .88), groupe='museau'),
    'oreille': ton('#ffb4c8', '#d0708a', '#b0546c', '#82384c', '#2a0a14', separe=False),
    'nez': ton('#5a5a6a', '#16161e', '#16161e', '#16161e', '#08080c', separe=False),
    'noir': ton('#3a2a3a', '#120812', '#120812', '#120812', '#060206', separe=False),
    'rouge': ton('#ffffff', '#ff3a3a', '#d01010', '#8a0606', '#300202', separe=False),
    'dent': ton('#ffffff', '#ffffff', '#e8e8f0', '#c4c4d0', '#6a6a78', separe=False),
    'glitch': ton('#ffd0f8', '#ff2ad4', '#d010b0', '#900a7a', '#3a0230', separe=False),
    'glitchC': ton('#d0ffff', '#2af4ff', '#10c4d8', '#0a8a98', '#023a40', separe=False),
    'brasA': ton(*CORPS, seuils=(.28, .58, .86), groupe='brasA'),
}

POSES = {'normale': dict(visage='normale'), 'boule': dict(visage='boule')}

# voûté, les bras ballants aux griffes longues, les pieds nus griffus
BRAS = {'B': [(29.0, 29.6), (31.6, 34.4), (33.6, 38.6)],
        'A': [(21.4, 29.8), (19.6, 34.8), (21.0, 39.4)]}
JAMBE = {'B': [(26.6, 39.4), (28.0, 46.0), (27.2, 52.4)],
         'A': [(22.2, 39.4), (21.0, 46.0), (22.0, 52.6)]}
TETE = (25.6, 18.0)


def patte(D, x, y, m):
    """Le pied nu, griffu : trois serres noires."""
    D.poly([(x - 2.6, y), (x + 2.4, y - .4), (x + 4.6, y + 2.6), (x + 4.8, y + 4.6), (x - 3.0, y + 4.8),
            (x - 3.2, y + 2.4)], m)
    for dx in (1.6, 3.4, 5.2):
        D.poly([(x + dx - 1.2, y + 3.4), (x + dx + .2, y + 3.6), (x + dx + 1.6, y + 5.2), (x + dx - 1.0, y + 5.2)],
               'griffe')
    D.poly([(x - 3.4, y + 3.0), (x - 2.2, y + 3.2), (x - 3.8, y + 5.0)], 'griffe')        # l'ergot


def main(D, x, y, m):
    D.poly(ellipse_pts(x, y, 1.9, 1.8), m)
    for (dx, dy) in ((.6, 1.4), (1.8, .8), (-.6, 1.8)):
        D.trait([(x + dx * .6, y + dy * .6), (x + dx * 1.6, y + dy * 2.0)], .55, 'griffe')


def epine(D, x0, y0, ang, lg, larg, m, cassee=False):
    """Un piquant ; cassé, il s'arrête net en dents de scie."""
    a = math.radians(ang)
    c, s = math.cos(a), math.sin(a)
    px, py = -s * larg, c * larg
    if cassee:
        lg *= .6
        bx, by = x0 + c * lg, y0 + s * lg
        D.poly([(x0 + px, y0 + py), (bx + px * .5, by + py * .5), (bx - c * .8, by - s * .8),
                (bx - px * .5, by - py * .5), (x0 - px, y0 - py)], m)
    else:
        D.poly([(x0 + px, y0 + py), (x0 + c * lg, y0 + s * lg), (x0 - px, y0 - py)], m)


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (2.4, 2.0), 'brasB')
    main(D, 33.8, 39.0, 'brasB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (2.8, 2.4), 'jambeB')
    patte(D, 27.6, 54.6, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (3.2, 2.6), 'jambeA')
    patte(D, 22.0, 54.8, 'jambeA')
    D.rect(19.0, 44.6, 23.4, 45.2, 'glitchC')                                           # le glitch du genou

    D.calque('Corps', 'Corps')
    # l'échine hérissée jusqu'à la queue en lambeaux
    for (x0, y0, a, lg, c) in ((20.6, 29.0, 200, 7.0, False), (19.8, 32.0, 190, 8.0, True),
                               (20.0, 35.2, 175, 7.0, False), (20.8, 38.2, 160, 6.0, True)):
        epine(D, x0, y0, a, lg, 2.1, 'piquant', c)
    D.poly(ellipse_pts(24.8, 33.6, 6.0, 7.4), 'corps')
    D.poly(ellipse_pts(25.8, 27.4, 3.2, 2.6), 'corps')                                 # le cou
    D.poly(ellipse_pts(27.0, 35.4, 3.4, 4.6), 'ventre')
    for y in (32.4, 35.0, 37.6):                                                        # les côtes
        D.trait([(25.0, y), (28.8, y - .4)], .4, 'ventre:shade')
    D.trait([(22.0, 28.4), (19.6, 33.0), (20.6, 38.0)], .4, 'corps:hi')
    # les glitchs : des tranches décalées en cyan et magenta
    D.rect(17.0, 31.0, 22.4, 31.8, 'glitchC')
    D.rect(28.6, 31.0, 31.6, 31.8, 'glitch')
    D.rect(18.6, 36.4, 21.0, 37.0, 'glitch')
    D.rect(30.0, 38.6, 33.4, 39.2, 'glitchC')

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (2.6, 2.2), 'brasA')
    D.trait([(20.6, 31.0), (19.6, 34.0)], .4, 'brasA:hi')
    main(D, 21.2, 39.8, 'brasA')

    D.calque('Tête', 'Tête')
    x, y = TETE
    if P['visage'] == 'boule':
        # la boule de piquants déchirés, qui grésille
        for k in range(12):
            a = 30 * k
            epine(D, x + 8.4 * math.cos(math.radians(a)), y + 8.4 * math.sin(math.radians(a)),
                  a + 20, 4.4 + 1.6 * (k % 3 == 0), 2.2, 'piquant', k % 4 == 1)
        D.poly(ellipse_pts(x, y, 9.6, 9.6), 'tete')
        for k in range(5):
            a = math.radians(72 * k)
            D.trait([(x + 2.0 * math.cos(a), y + 2.0 * math.sin(a)),
                     (x + 8.4 * math.cos(a + .7), y + 8.4 * math.sin(a + .7))], .8, 'tete:deep')
        D.rect(x - 9.0, y - 2.4, x + 1.0, y - 1.6, 'glitch')
        D.rect(x - 1.0, y + 3.0, x + 8.4, y + 3.8, 'glitchC')
        D.poly(ellipse_pts(x + 4.0, y - 4.0, 1.4, 1.0), 'rouge')
        return D
    # la crête de piquants DRESSÉS vers le haut et l'arrière, déchirés
    for (x0, y0, a, lg, c) in ((25.0, 12.0, 262, 12.0, False), (21.6, 13.0, 236, 14.6, True),
                               (19.6, 15.6, 210, 15.0, False), (19.0, 19.0, 186, 13.6, True),
                               (20.0, 22.4, 160, 11.0, False), (28.6, 12.2, 288, 8.6, True)):
        epine(D, x0, y0, a, lg, 3.4, 'piquant', c)
        epine(D, x0, y0, a, lg * .8, .8, 'piquant:hi')                                  # l'arête claire
    D.trait([(22.4, 8.4), (19.4, 2.8)], .5, 'piquant:hi')
    D.trait([(17.4, 13.0), (11.6, 9.0)], .5, 'piquant:hi')
    D.poly(ellipse_pts(x, y, 8.0, 7.6), 'tete')
    # l'oreille pointue, déchirée d'une encoche
    D.poly([(27.4, 12.0), (30.6, 4.4), (31.4, 8.0), (32.6, 7.4), (32.6, 12.8)], 'tete')
    D.poly([(28.8, 11.4), (30.6, 6.6), (31.4, 11.6)], 'oreille')
    # le museau long et pointu
    D.poly([(28.0, 18.6), (37.6, 20.4), (38.8, 21.8), (36.6, 23.6), (28.4, 25.6)], 'museau')
    D.poly(ellipse_pts(38.4, 21.0, 1.2, 1.0), 'nez')
    cles = {'K': 'noir', 'R': 'rouge', 'H': 'rouge:hi', 'W': 'dent', 'g': 'glitch', 'n': 'noir', 'c': 'glitchC'}
    # les yeux rouges qui brûlent dans le noir, l'un plus gros (le bug)
    D.motif(64, 34, 19, ["KK      K", "KKRRK  KKR", "KRHRK  KRH", " KRRK   KR", "  KK     K"], cles)
    D.motif(64, 40, 29, ["nWnWnWnWn", " nWnnnWn", "  nnnnn"], cles)                   # le sourire en scie
    D.motif(64, 32, 22, ["cccccc"], cles)                                                # la ligne de balayage
    D.rect(15.4, 15.0, 22.4, 15.8, 'glitch')                                            # les glitchs
    D.rect(27.6, 9.0, 33.0, 9.6, 'glitchC')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Bras proche', 'Tête']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'herisson_glitch:64x80:normale'
NOM_JS = 'HERISSON_GLITCH_HD'
SORTIE = 'herisson_glitch-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'boule': 'boule'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 61

# la tête tourne autour de son centre : la boule de la roulade tourne sur elle-même
PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 52.0),  'Corps',           lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('tete',          'torse',        U(TETE),       'Tete',            lambda x, y: True),
]
RACINE = ('bassin', (32.0, 52.0))
# sa traînée : le magenta du virus
FANTOME = {'couleur': '#ff2ad4', 'force': .75, 'opacite': .4}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
POINGS = (bras('l', 120, 60), bras('p', 110, 50))

# L'attente : il bugue (à-coups, la tête qui saute), le pied qui tape.
ATTENTE = [
    (0, P({}, *POINGS)),
    (.2, P({'cuisse_p': -10, 'tibia_p': 16}, *POINGS)),
    (.3, P({}, *POINGS)),
    (.45, P({'cuisse_p': -10, 'tibia_p': 16}, *POINGS)),
    (.55, P({'tete': 14}, *POINGS, decal={'tete': (-2, 0)}, x=1)),
    (.6, P({'tete': -10}, *POINGS, decal={'tete': (2, -1)}, x=-1)),
    (.65, P({}, *POINGS)),
    (.85, P({'cuisse_p': -10, 'tibia_p': 16}, *POINGS)),
]

# Le lancer : un revers sec, le bras qui fouette.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': -16, 'tibia_p': 20, 'cuisse_l': 10},
          bras('l', 190, 150, -8), bras('p', 120, 80, -8), rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 6, 'cuisse_p': -6, 'cuisse_l': 30, 'tibia_l': 20},
           bras('l', 0, -6, 14), bras('p', 150, 120, 14), rot=8, x=4)),
    (.65, P({'torse': 10, 'tete': 6, 'cuisse_p': -6, 'cuisse_l': 26, 'tibia_l': 18},
            bras('l', 4, 0, 12), bras('p', 150, 120, 12), rot=6, x=4)),
    (1, P({}, *POINGS)),
]

# La charge : il se ramasse, prêt à bondir.
CHARGE = [
    (0, P({}, *POINGS)),
    (1, P({'torse': 16, 'tete': -10, 'cuisse_p': -40, 'tibia_p': 60, 'cuisse_l': -30, 'tibia_l': 56},
          bras('l', 160, 130, 16), bras('p', 150, 120, 16), y=5, x=-1, sx=1.04, sy=.95)),
]

# Le dash : en boule. La tête devient la boule de piquants, tombe sur le
# corps ramassé et tourne sur elle-même en filant.
TASSE = {'torse': 20, 'cuisse_p': -130, 'tibia_p': 160, 'cuisse_l': -126, 'tibia_l': 160}
BRAS_RENTRES = (bras('l', 60, -40, 20), bras('p', 60, -40, 20))


def roule(k):
    return P(dict(TASSE, tete=360 * k), *BRAS_RENTRES, decal={'tete': (-1, 24)}, x=4 + 8 * k, y=10)


DASH = [(0, P({'torse': 16, 'tete': -10, 'cuisse_p': -40, 'tibia_p': 60, 'cuisse_l': -30, 'tibia_l': 56},
              bras('l', 160, 130, 16), bras('p', 150, 120, 16), y=5, sx=1.04, sy=.95))] + \
       [(.12 + .76 * i / 4, roule(i / 4)) for i in range(5)] + \
       [(1, P({'tete': 356}, *POINGS, rot=4, x=4))]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1.2, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=12, tete_course=-4,
                          bras_course=lambda s, corps: (bras('p', 150, 170, corps), bras('l', 160, 180, corps)))
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['dash']['images'] = [0, .15, .3, .45, .6, .75, .95]
ANIMS['dash']['tete'] = [(.1, 'boule'), (.9, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('charge', 'toutes')]
