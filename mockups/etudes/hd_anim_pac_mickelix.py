# -*- coding: utf-8 -*-
# PAC-MICKELIX HD (17/12/2026) — chapitre 8, « Forgotten World ». Le BOSS du
# chapitre, recollé par Umbra avec des bouts de vieux mondes. Création
# originale du jeu : un toon de pellicule rayée façon années 30, à lui (pas
# de perso existant recopié). Dessin ET fiche d'animation dans ce même
# fichier (lu par hd_anim.py, qui sort js/render/hd/donnees/pac_mickelix.js).
# Un grand : DESSINÉ en 96 x 120 (repère 48 x 60, sol en y = 60), pixels de
# même taille que les autres.
#   - la grosse tête ronde JAUNE qui s'ouvre en mâchoire à dents de scie, les
#     petits yeux « tarte coupée », la langue ;
#   - (18/12) la tête en CAMEMBERT jaune (la part qui manque fait la bouche),
#     deux grandes OREILLES rondes noires de souris de cartoon, un œil entaillé,
#     et une BORNE D'ARCADE noir et blanc incrustée dans le ventre ;
#   - le corps de caoutchouc noir et crème, le grain de la vieille pellicule ;
#   - les bras-tuyaux, les GANTS blancs ; le short gris à carreaux rapiécé ;
#     les grosses chaussures rondes ;
#   - la QUEUE fine de vieux chat de cartoon, qui finit en boucle.
#   La palette : noir et blanc granuleux, plus le jaune et le vert pixel.
# Trois visages : « normale » (le sourire inquiétant), « croque » (la
# mâchoire grande ouverte) et « siffle » (la bouche en cul-de-poule).
# Ses gestes :
#   - à l'attente il SIFFLE en se DANDINANT façon vieux cartoon : les genoux
#     qui plient en rythme, les bras-tuyaux en balancier, la queue qui
#     bat la mesure ;
#   - le lancer : la mâchoire CROQUE puis CRACHE, la tête jetée en avant ;
#   - la charge : il se ramasse, la mâchoire ouverte ;
#   - le dash : il file, tout étiré, la queue derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

NOIR = ('#76726c', '#2a2826', '#1e1c1b', '#141312', '#040404')
NOIR_LOIN = ('#64605c', '#222020', '#181716', '#100f0e', '#030303')
CREME = ('#ffffff', '#efede4', '#cecbbf', '#9a978c', '#3c3a34')
GRIS = ('#d8d6d0', '#8e8b86', '#6c6964', '#4a4845', '#161514')
JAUNE = ('#fffbc0', '#ffe03a', '#f0b818', '#b8800c', '#4a3004')
VERT = ('#eaffb4', '#7cff3a', '#3fd420', '#1e8a14', '#06300a')

MAT = {
    'queue': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='queue'),
    'brasB': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*CREME, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*NOIR_LOIN, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*NOIR, seuils=(.3, .62, .88), groupe='piedA'),
    'corps': ton(*NOIR, seuils=(.24, .56, .84), groupe='corps'),
    'poitrail': ton(*CREME, seuils=(.3, .62, .88), groupe='poitrail'),
    'short': ton(*GRIS, seuils=(.26, .56, .84), groupe='short'),
    'tete': ton(*CREME, seuils=(.22, .56, .84), groupe='tete'),   # blanc crème de vieux cartoon (18/12)
    'antenne': ton(*VERT, separe=False),
    'boule': ton(*NOIR, separe=False),
    'oeil': ton('#3a3a3a', '#060606', '#060606', '#060606', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', CREME[1], CREME[2], CREME[4], separe=False),
    'gueule': ton('#5a2020', '#2a0808', '#1a0404', '#100202', '#000000', separe=False),
    'langue': ton('#ff9aa0', '#e05a6a', '#b83a4a', '#7a2030', '#2a0610', separe=False),
    'borneT': ton(*GRIS, seuils=(.26, .56, .84), groupe='borneT'),
    'ecranT': ton('#f4f2ea', '#3a3936', '#2a2927', '#1c1b1a', '#050505', separe=False),
    'oreille': ton(*NOIR, seuils=(.24, .56, .84), groupe='oreille'),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*CREME, seuils=(.28, .6, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'croque': dict(visage='croque'), 'siffle': dict(visage='siffle')}

BRAS = {'B': [(30.6, 27.4), (34.2, 32.6), (35.0, 38.4)],
        'A': [(18.8, 27.6), (15.0, 32.8), (14.6, 38.6)]}
JAMBE = {'B': [(27.6, 42.0), (28.8, 49.6), (29.4, 55.4)],
         'A': [(21.8, 42.2), (21.0, 49.8), (20.4, 55.6)]}
TETE = (25.4, 13.6)


def chaussure(D, x, y, m):
    D.poly(ellipse_pts(x + 2.6, y - .8, 5.6, 3.2), m)
    D.rect(x - 3.0, y + .6, x + 8.2, y + 2.2, m + ':deep')
    D.poly(ellipse_pts(x + 4.2, y - 2.2, 1.8, 1.0), m + ':hi')


def gant(D, x, y, m, k=1.0):
    D.poly(ellipse_pts(x, y, 2.9 * k, 2.6 * k), m)
    D.rect(x - 2.7 * k, y - 3.2 * k, x + 2.7 * k, y - 1.9 * k, m)
    D.trait([(x - 2.7 * k, y - 1.9 * k), (x + 2.7 * k, y - 1.9 * k)], .35, m + ':shade')
    for dx in (-1.0, .2, 1.4):
        D.trait([(x + dx, y - .8), (x + dx, y + .8)], .3, m + ':deep')
    D.poly(ellipse_pts(x - .9, y - .7, .9, .6, 8), m + ':hi')


def grain(D, m, x0, y0, x1, y1, pas=2.3):
    """Le grain de la vieille pellicule : des points clairs semés en quinconce."""
    y, r = y0, 0
    while y < y1:
        x = x0 + (pas / 2 if r % 2 else 0)
        while x < x1:
            D.rect(x, y, x + .5, y + .5, m)
            x += pas * 1.7
        y += pas; r += 1


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la queue de vieux chat, fine, qui finit en boucle
    D.calque('Queue', 'Queue')
    D.trait([(19.6, 40.0), (15.0, 41.6), (11.0, 40.0), (8.6, 35.4), (8.4, 30.4), (10.2, 27.6), (12.6, 28.4),
             (12.4, 31.0), (10.4, 31.0)], 1.3, 'queue')
    D.trait([(15.0, 41.0), (11.4, 39.4)], .4, 'queue:hi')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.0, 2.8), 'brasB')
    gant(D, 35.0, 40.0, 'gantB', .92)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.6, 3.2), 'jambeB')
    chaussure(D, 29.4, 57.6, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (3.8, 3.4), 'jambeA')
    chaussure(D, 20.4, 57.8, 'piedA')

    # ---- le corps : caoutchouc noir, poitrail crème, short à carreaux rapiécé
    D.calque('Corps', 'Corps')
    D.rect(23.2, 21.4, 27.0, 25.0, 'corps')                                             # le cou
    D.poly(ellipse_pts(24.8, 31.8, 7.4, 8.8), 'corps')
    # la BORNE D'ARCADE incrustée dans le ventre, en noir et blanc de vieux cartoon
    D.poly([(20.2, 24.6), (30.2, 24.4), (30.6, 36.0), (19.8, 36.2)], 'borneT')
    D.trait([(20.2, 24.6), (19.8, 36.2)], .6, 'borneT:hi')
    D.trait([(30.2, 24.4), (30.6, 36.0)], .6, 'borneT:deep')
    D.rect(20.8, 24.9, 29.8, 26.2, 'poitrail')                                            # le bandeau lumineux
    for x in (21.8, 23.6, 25.4, 27.2, 29.0):
        D.rect(x, 25.3, x + .6, 25.8, 'poitrail:shade')
    D.rect(20.8, 26.6, 29.8, 31.4, 'borneT:deep')                                          # le cadre de l'écran
    D.rect(21.4, 27.0, 29.2, 31.0, 'ecranT')
    D.motif(96, 47, 55, [" W   W ",
                         "  WWW  ",
                         " WWWWW ",
                         "WW W WW",
                         "W W W W"], {'W': 'ecranT:hi'})                                  # le petit envahisseur
    D.rect(21.4, 27.0, 29.2, 27.5, 'ecranT:hi')                                            # le reflet de la vitre
    D.poly([(20.0, 31.6), (30.4, 31.4), (31.2, 33.8), (19.4, 34.0)], 'borneT:hi')         # le tableau de commande
    D.trait([(22.6, 32.6), (22.6, 31.0)], .5, 'borneT:deep')                               # la manette
    D.poly(ellipse_pts(22.6, 30.9, .9, .9, 8), 'oeil')
    for x in (26.2, 27.8, 29.4):
        D.poly(ellipse_pts(x, 32.7, .7, .45, 8), 'poitrail')
    D.rect(24.0, 34.4, 26.6, 35.6, 'borneT:deep')                                          # la fente à pièces
    D.rect(25.0, 34.7, 25.5, 35.3, 'poitrail')
    D.poly(ellipse_pts(20.6, 27.4, 1.2, 2.4), 'corps:hi')
    grain(D, 'corps:hi', 19.0, 26.0, 22.4, 39.0)
    D.poly([(17.0, 36.4), (32.6, 36.0), (33.4, 44.0), (26.0, 44.4), (24.8, 41.0), (23.6, 44.6), (16.4, 44.4)],
           'short')
    for x in (19.6, 23.2, 26.8, 30.4):                                                 # les carreaux
        D.trait([(x, 36.6), (x + .4, 44.2)], .45, 'short:shade')
    for y in (38.8, 41.6):
        D.trait([(17.0, y), (33.0, y)], .45, 'short:shade')
    D.rect(28.0, 39.2, 31.2, 42.2, 'poitrail:shade')                                   # la pièce rapportée
    D.trait([(28.0, 39.2), (31.2, 39.2), (31.2, 42.2), (28.0, 42.2), (28.0, 39.2)], .3, 'short:deep')
    D.trait([(17.2, 37.0), (32.4, 36.6)], .6, 'short:hi')
    D.trait([(24.8, 41.0), (24.8, 44.0)], .45, 'short:deep')

    # ---- la tête jaune, la mâchoire, les antennes pixel
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    # les deux grandes OREILLES rondes noires, derrière le crâne
    for (ox, oy, r) in ((cx - 6.6, cy - 6.6, 4.0), (cx + 3.0, cy - 9.6, 4.2)):
        D.poly(ellipse_pts(ox, oy, r, r), 'oreille')
        D.poly(ellipse_pts(ox - r * .35, oy - r * .4, r * .32, r * .26, 8), 'oreille:hi')
    # la part qui manque fait la bouche : grande ouverte quand il croque,
    # mi-ouverte au repos, presque fermée quand il siffle
    ouv = {'croque': 44, 'siffle': 9}.get(P['visage'], 26)
    R = 8.0
    pts = [(cx - .6, cy + .8)]
    for k in range(0, 41):
        a = math.radians(ouv + (360 - 2 * ouv) * k / 40)
        pts.append((cx + math.cos(a) * R, cy + .8 - math.sin(a) * R))
    D.poly(pts, 'tete')
    D.poly(ellipse_pts(cx - 3.6, cy - 3.8, 2.6, 1.8), 'tete:hi')
    D.trait([(cx - 7.4, cy - .4), (cx - 6.8, cy + 4.4)], .7, 'tete:hi')
    D.trait([pts[0], pts[1]], .5, 'tete:deep')                                            # les lèvres du camembert
    D.trait([pts[0], pts[-1]], .5, 'tete:deep')
    D.poly(ellipse_pts(cx - 1.4, cy + 6.6, 4.6, 1.2), 'tete:shade')
    # l'œil de vieux cartoon : un grand ovale noir entaillé de blanc, au-dessus de la bouche
    ey = cy - 4.0 - (1.0 if P['visage'] == 'croque' else 0)
    D.poly(ellipse_pts(cx + 1.4, ey, 1.4, 2.4, 12), 'oeil')
    D.poly([(cx + 1.6, ey - 1.6), (cx + 2.4, ey - 1.0), (cx + 1.7, ey - .2)], 'blanc')
    D.trait([(cx - .6, ey - 3.0), (cx + 3.0, ey - 3.6 + (1.2 if P['visage'] == 'croque' else 0))], .6, 'oeil')
    if P['visage'] == 'siffle':
        D.motif(96, 70, 26, ["  W", " W", "W"], {'W': 'blanc'})                           # le petit filet d'air

    # ---- le bras proche
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.2, 3.0), 'brasA')
    D.trait([(18.2, 28.8), (15.4, 32.4)], .4, 'brasA:hi')
    gant(D, 14.6, 40.2, 'gantA')
    return D


PARTIES = ['Queue', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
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
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'pac_mickelix:96x120:normale'
NOM_JS = 'PAC_MICKELIX_HD'
SORTIE = 'pac_mickelix-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'croque': 'croque', 'siffle': 'siffle'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 99
TOUT = lambda x, y: True

PIECES = [
    ('queue',         'torse',        U((19.6, 40.0)), 'Queue',         TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((24.8, 42.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((25.0, 22.4)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((24.8, 42.0)))
# sa traînée : le jaune de sa tête
FANTOME = {'couleur': '#efede4', 'force': .7, 'opacite': .38}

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


def vivant(nom, t):
    """La queue qui bat la mesure, qui traîne quand il court."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'queue': 12 * math.sin(4 * math.pi * t)}
    if nom.startswith('course'): return {'queue': 20 + 8 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'queue': 34}
    if nom == 'etourdi': return {'queue': 14 * s}
    return {'queue': 6}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def dandine(i):
    """L'image i (sur 8) du dandinement de vieux cartoon : les genoux qui
    plient à chaque temps, le corps qui penche d'un côté puis de l'autre,
    les bras-tuyaux en balancier, la tête qui dodeline en sifflant."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    plie = 10 * abs(math.sin(2 * math.pi * t * 2))
    q = {'torse': 5 * s, 'tete': -6 * s - 3,
         'cuisse_p': -plie, 'tibia_p': 2 * plie, 'cuisse_l': -plie * .8, 'tibia_l': 1.6 * plie}
    return P(q, bras('p', RP[0] - 26 * s, RP[1] - 50 * s), bras('l', RL[0] - 26 * s, RL[1] - 50 * s),
             rot=3 * s, y=plie * .12, sx=1 + .02 * plie / 10, sy=1 - .03 * plie / 10)


ATTENTE = [(i / 8, dandine(i)) for i in range(8)]

# Le lancer : la mâchoire croque, puis crache, la tête jetée en avant.
LANCER = [
    (0, P({'torse': -10, 'tete': -14, 'cuisse_p': -8, 'tibia_p': 8, 'cuisse_l': 12},
          bras('l', 150, 120, -10), bras('p', 60, 30, -10), rot=-4, x=-2, sx=.96, sy=1.04)),
    (.3, P({'torse': 12, 'tete': 12, 'cuisse_p': -26, 'tibia_p': 14, 'cuisse_l': 20, 'tibia_l': 10},
           bras('l', 140, 170, 14), bras('p', 150, 120, 14), rot=6, x=3, decal={'tete': (2, 0)})),
    (.65, P({'torse': 10, 'tete': 8, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8},
            bras('l', 130, 160, 12), bras('p', 140, 120, 12), rot=5, x=3, decal={'tete': (1, 0)})),
    (1, P({}, *REPOS)),
]

# La charge : il se ramasse, la mâchoire ouverte.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -10, 'cuisse_p': -18, 'tibia_p': 26, 'cuisse_l': 12, 'tibia_l': 18},
          bras('l', -100, -150, -6), bras('p', 130, 160, -6), rot=-3, y=3, sx=1.08, sy=.9)),
]

# Le dash : il file, tout étiré, la queue derrière.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 6), bras('p', 110, 80, 6), y=2, sx=1.08, sy=.92)),
    (.25, P({'torse': 14, 'tete': -8, 'cuisse_p': -42, 'tibia_p': 44, 'cuisse_l': 34, 'tibia_l': 28},
            bras('l', 170, 175, 20), bras('p', 175, 178, 20), rot=16, x=4, y=-2, sx=1.08, sy=.94)),
    (.6, P({'torse': 12, 'tete': -6, 'cuisse_p': -36, 'tibia_p': 40, 'cuisse_l': 30, 'tibia_l': 24},
           bras('l', 168, 172, 18), bras('p', 172, 176, 18), rot=14, x=5, y=-1)),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-4)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'siffle')]
ANIMS['attente_tenir']['tete'] = [(0, 'siffle')]
ANIMS['lancer']['tete'] = [(0, 'croque'), (.25, 'normale'), (.3, 'croque')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'croque')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
