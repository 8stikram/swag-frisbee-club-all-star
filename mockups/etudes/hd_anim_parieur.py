# -*- coding: utf-8 -*-
# LE PARIEUR HD (17/12/2026) — chapitre 7, « le casino du gratte-ciel ».
# PNJ. Un joueur aux abois (personnage inventé, aucun acteur réel). Dessin
# ET fiche d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/parieur.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - les cheveux en bataille, une mèche collée par la sueur, les YEUX
#     FOUS (grands blancs, pupilles en tête d'épingle), les gouttes de
#     sueur, le sourire crispé et sa DENT EN OR ;
#   - le costume violet BRILLANT, trop grand (épaules qui tombent, manches
#     qui mangent les mains, pantalon en accordéon), la chemise ouverte et
#     les CHAÎNES EN OR ;
#   - les TICKETS de paris : une liasse dans la main lointaine, un ticket
#     froissé dans la proche.
# Deux visages : « normale » (le sourire crispé) et « hurle » (« ALLEZ LE
# SEPT ! »).
# Ses gestes :
#   - à l'attente il PIÉTINE, agite sa liasse de tickets au-dessus de la
#     tête, la tête qui tressaute ;
#   - le lancer : il roule un ticket en boule et le jette, tout le corps ;
#   - la charge : les deux mains jointes au-dessus de la tête, il prie ;
#   - le dash : il se précipite, penché, les tickets qui volent.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

PEAU = ('#ffe4c8', '#f0b88e', '#d4926e', '#a8664c', '#4a2414')
CHEVEUX = ('#a07a5a', '#5a3a22', '#442a16', '#2e1c0c', '#120a04')
VIOLET = ('#f4c8ff', '#9a4ad0', '#7a32ac', '#55207e', '#220a36')
VIOLET_LOIN = ('#e0b4f0', '#8840bc', '#6a2a98', '#4a1a6e', '#1c0830')
BLANC = ('#ffffff', '#f4f0e8', '#d6d0c4', '#a29a8c', '#40382c')
OR = ('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02')
SUEUR = ('#ffffff', '#c8ecff', '#8acbf0', '#4a90c0', '#1a3a58')
NOIR = ('#6e6a74', '#2e2a32', '#221f26', '#18161b', '#08070a')

MAT = {
    'brasB': ton(*VIOLET_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'tickets': ton(*BLANC, seuils=(.3, .6, .86), groupe='tickets'),
    'encre': ton(NOIR[1], NOIR[1], NOIR[2], NOIR[3], NOIR[4], separe=False),
    'jambeB': ton(*VIOLET_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*NOIR, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*VIOLET, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*NOIR, seuils=(.3, .62, .88), groupe='piedA'),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'chemise': ton(*BLANC, seuils=(.26, .6, .88), groupe='chemise'),
    'veste': ton(*VIOLET, seuils=(.22, .5, .82), groupe='veste'),
    'or': ton(*OR, separe=False),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'cheveux': ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'iris': ton(NOIR[2], NOIR[3], NOIR[3], NOIR[4], NOIR[4], separe=False),
    'bouche': ton('#a8545a', '#6a2028', '#4e161e', '#340c12', '#180406', separe=False),
    'sueur': ton(*SUEUR, separe=False),
    'brasA': ton(*VIOLET, seuils=(.28, .58, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
}

POSES = {'normale': dict(visage='normale'), 'hurle': dict(visage='hurle')}

# un maigre perdu dans un costume trop grand : épaules qui tombent
BRAS = {'B': [(33.0, 25.6), (35.4, 32.4), (35.4, 38.8)],
        'A': [(17.4, 25.8), (15.0, 32.6), (15.8, 39.0)]}
JAMBE = {'B': [(28.6, 40.8), (29.8, 48.8), (30.4, 56.2)],
         'A': [(21.6, 41.0), (20.6, 49.0), (19.8, 56.4)]}


def chaussure(D, x, y, m):
    D.poly([(x - 2.8, y - 2.0), (x + 1.8, y - 2.2), (x + 4.4, y - 1.2), (x + 6.2, y - .2), (x + 6.0, y + 1.6),
            (x - 3.0, y + 1.6)], m)
    D.rect(x - 3.0, y + 1.0, x + 6.2, y + 1.6, m + ':deep')
    D.rect(x + 2.8, y - 1.4, x + 4.8, y - .8, m + ':hi')


def jambe_large(D, pts, larg, m):
    """Le pantalon trop long : il tombe en accordéon sur la chaussure."""
    membre(D, pts, larg, m)
    (x1, y1), (x2, y2) = pts[1], pts[2]
    for k in range(3):
        y = y2 - 1.4 - 1.5 * k
        D.trait([(x2 - 2.6, y), (x2 + 2.4, y - .6)], .4, m + ':deep')
    D.poly([(x2 - 3.2, y2 - 1.0), (x2 + 3.4, y2 - 1.4), (x2 + 3.6, y2 + .8), (x2 - 3.4, y2 + 1.0)], m)
    D.trait([(x1 - .6, y1 - 6.0), (x1 - 1.0, y1 + 4.0)], .45, m + ':hi')               # le reflet du tissu brillant


def manche(D, pts, larg, m):
    """La manche trop longue qui mange la moitié de la main."""
    membre(D, pts, larg, m)
    (x0, y0), (x1, y1), (x2, y2) = pts
    D.trait([(x0 + (x1 - x0) * .3 + .6, y0 + (y1 - y0) * .3), (x0 + (x1 - x0) * .9 + .6, y0 + (y1 - y0) * .9)],
            .5, m + ':hi')
    D.trait([(x1 - 2.2, y1 + .4), (x1 + 2.2, y1 + .8)], .4, m + ':deep')               # le pli du coude
    D.poly([(x2 - 2.8, y2 - 2.0), (x2 + 2.8, y2 - 2.2), (x2 + 3.0, y2 + .4), (x2 - 3.0, y2 + .6)], m)


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    D.poly(ellipse_pts(35.6, 40.0, 2.0, 2.0), 'mainB')
    manche(D, BRAS['B'], (5.4, 5.0), 'brasB')
    D.calque('Tickets', 'Tickets')
    # la liasse de tickets en éventail, serrée dans le poing
    for k, a in enumerate((40, 62, 84)):                                               # pointés devant, vers le bas
        r = math.radians(a)
        ux, uy, vx, vy = math.cos(r), math.sin(r), -math.sin(r), math.cos(r)
        cx, cy = 35.8 + 3.6 * ux, 39.6 + 3.6 * uy
        pts = [(cx - 2.4 * ux - 1.4 * vx, cy - 2.4 * uy - 1.4 * vy), (cx + 2.4 * ux - 1.4 * vx, cy + 2.4 * uy - 1.4 * vy),
               (cx + 2.4 * ux + 1.4 * vx, cy + 2.4 * uy + 1.4 * vy), (cx - 2.4 * ux + 1.4 * vx, cy - 2.4 * uy + 1.4 * vy)]
        D.poly(pts, 'tickets' if k != 1 else 'tickets:hi')
        D.trait([(cx - .6 * vx, cy - .6 * vy), (cx + 1.2 * ux - .6 * vx, cy + 1.2 * uy - .6 * vy)], .3, 'encre')
        D.trait([(cx + .5 * vx, cy + .5 * vy), (cx + .8 * ux + .5 * vx, cy + .8 * uy + .5 * vy)], .3, 'encre')
    D.poly(ellipse_pts(36.0, 39.4, 1.8, 1.6), 'mainB')                                 # les doigts serrés dessus

    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe_large(D, JAMBE['B'], (6.0, 5.6), 'jambeB')
    chaussure(D, 30.4, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    jambe_large(D, JAMBE['A'], (6.4, 6.0), 'jambeA')
    chaussure(D, 19.8, 58.0, 'piedA')

    # ---- le corps : veste violette brillante trop grande, chemise ouverte, chaînes
    D.calque('Corps', 'Corps')
    D.rect(23.8, 19.0, 28.6, 23.4, 'cou')
    D.poly([(15.4, 24.4), (21.0, 22.4), (31.4, 22.2), (36.4, 24.6), (35.6, 31.6), (35.0, 43.4), (16.8, 43.6),
            (16.6, 31.6)], 'veste')
    D.poly([(22.4, 22.2), (26.2, 34.0), (30.0, 22.2)], 'chemise')                       # la chemise ouverte
    D.poly([(24.2, 22.6), (26.2, 27.4), (28.2, 22.6)], 'cou')                           # le poitrail en sueur
    D.poly([(21.2, 21.6), (24.6, 24.6), (22.8, 25.6), (20.6, 22.8)], 'chemise:hi')     # le grand col pelle à tarte
    D.poly([(31.2, 21.6), (27.8, 24.6), (29.6, 25.6), (31.8, 22.8)], 'chemise')
    # les revers larges, le reflet brillant du tissu
    D.poly([(20.4, 22.6), (25.6, 34.6), (23.8, 35.0), (18.6, 27.0)], 'veste:hi')
    D.poly([(31.6, 22.6), (26.8, 34.6), (28.6, 35.0), (33.4, 27.0)], 'veste:shade')
    D.trait([(18.0, 29.0), (19.6, 40.4)], .6, 'veste:hi')
    D.trait([(32.4, 29.6), (33.0, 40.8)], .5, 'veste:deep')
    D.trait([(19.2, 38.2), (23.4, 38.0)], .45, 'veste:deep')                           # la poche
    D.poly([(19.8, 36.4), (21.2, 36.2), (21.6, 38.0), (19.6, 38.2)], 'tickets')         # un ticket qui dépasse
    D.rect(26.6, 37.0, 27.4, 37.8, 'or')                                                # le bouton doré
    # les chaînes en or, l'une avec son médaillon
    D.trait([(23.4, 22.8), (24.6, 26.0), (26.2, 27.4), (27.8, 26.0), (28.8, 22.8)], .45, 'or')
    D.trait([(23.0, 23.0), (24.0, 28.4), (26.2, 30.6), (28.4, 28.4), (29.4, 23.0)], .5, 'or:shade')
    D.poly(ellipse_pts(26.2, 31.4, 1.4, 1.4), 'or')
    D.rect(25.8, 30.8, 26.4, 31.4, 'or:hi')
    # le pantalon trop large sous la veste
    D.poly([(17.4, 43.0), (34.4, 42.8), (34.6, 45.0), (17.2, 45.2)], 'jambeA')

    # ---- la tête : cheveux en bataille, yeux fous, sueur, dent en or
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.6, 13.4, 7.0, 7.8), 'visage')
    D.poly(ellipse_pts(27.6, 17.6, 5.2, 4.6), 'visage')
    D.poly([(19.0, 14.8), (17.4, 10.0), (18.8, 9.6), (18.4, 5.6), (21.4, 6.6), (22.0, 2.6), (25.0, 5.0),
            (27.4, 1.6), (29.0, 5.0), (32.4, 3.0), (32.0, 6.8), (34.8, 7.0), (33.4, 9.2), (29.6, 8.4),
            (26.4, 9.8), (23.4, 8.8), (21.6, 11.4), (21.4, 15.6)], 'cheveux')
    D.trait([(20.0, 7.4), (23.0, 5.6)], .6, 'cheveux:hi')
    D.trait([(28.0, 8.4), (29.4, 12.0)], .7, 'cheveux')                                # la mèche collée
    D.poly(ellipse_pts(21.4, 15.2, 1.5, 2.1), 'visage:shade')
    D.poly([(22.8, 18.0), (24.4, 20.8), (27.6, 22.0), (25.0, 22.4), (22.6, 20.4)], 'visage:shade')  # la joue creuse
    # les gouttes de sueur
    for (x, y) in ((20.2, 10.2), (34.2, 11.8), (31.6, 5.8)):
        D.poly([(x, y - 1.4), (x + .8, y + .2), (x, y + 1.0), (x - .8, y + .2)], 'sueur')
        D.rect(x - .3, y - .3, x + .1, y + .1, 'sueur:hi')
    cles = {'W': 'blanc', 'i': 'iris', 'k': 'cheveux:deep', 's': 'visage:shade', 'b': 'bouche', 'd': 'blanc',
            'g': 'or', 'G': 'or:hi', 'r': 'visage:deep'}
    # les yeux fous : grands blancs ronds, pupilles minuscules, les cernes
    D.motif(64, 32, 15, ["kk  k   kkk"], cles)
    D.motif(64, 32, 16, [" WWW   WWW",
                         "WWWiW WWWiW",
                         "WWWWW WWWWW",
                         " WWW   WWW",
                         " rrr   rr"], cles)
    D.motif(64, 44, 22, [" s", "ss"], cles)
    if P['visage'] == 'hurle':
        D.motif(64, 36, 24, [" bbbbbb",
                             "bddgddbb",
                             "bbbbbbbb",
                             " bdddddb",
                             "  bbbbb"], cles)
    else:
        D.motif(64, 36, 25, ["b      b",
                             " ddGdddb",
                             "  bbbb"], cles)

    # ---- le bras proche, le ticket froissé
    D.calque('Bras proche', 'Bras proche')
    D.poly(ellipse_pts(15.8, 40.2, 2.0, 2.0), 'mainA')
    manche(D, BRAS['A'], (5.8, 5.4), 'brasA')
    D.poly([(13.6, 40.0), (16.0, 39.2), (18.0, 40.6), (16.6, 42.8), (14.0, 42.4)], 'tickets')
    D.trait([(14.6, 40.4), (16.8, 41.8)], .3, 'tickets:shade')
    D.poly(ellipse_pts(15.6, 40.6, 1.4, 1.2), 'mainA')
    return D


PARTIES = ['Bras lointain', 'Tickets', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'parieur:64x80:normale'
NOM_JS = 'PARIEUR_HD'
SORTIE = 'parieur-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'hurle': 'hurle'})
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
GENOU = 65

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('tickets',       'bras_l_avant', MA_L,          'Tickets',         lambda x, y: True),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 40.6)), 'Corps',           lambda x, y: True),
    ('tete',          'torse',        U((26.2, 21.6)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 40.6)))
# sa traînée : le violet brillant du costume
FANTOME = {'couleur': '#9a4ad0', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La liasse de tickets qui s'agite au bout du poing."""
    if nom.startswith('attente'): return {'tickets': 14 * math.sin(4 * math.pi * t)}
    if nom.startswith('course'): return {'tickets': -20 + 10 * math.sin(4 * math.pi * t)}
    return {'tickets': 0}


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
AGITE_H = bras('l', -70, -100)                    # la liasse brandie au-dessus de la tête
AGITE_B = bras('l', -40, -60)
SERRE = bras('p', 60, -40)                        # le ticket froissé serré contre la poitrine


# L'attente : il piétine (une jambe puis l'autre), agite ses tickets au-dessus
# de la tête, la tête qui tressaute.
ATTENTE = [
    (0, P({'cuisse_p': -14, 'tibia_p': 22, 'torse': 2, 'tete': 4}, AGITE_H, SERRE, y=-1)),
    (.25, P({'cuisse_l': -12, 'tibia_l': 20, 'torse': -2, 'tete': -4}, AGITE_B, SERRE,
            decal={'tete': (1, 0)})),
    (.5, P({'cuisse_p': -14, 'tibia_p': 22, 'torse': 2, 'tete': 6}, AGITE_H, SERRE, y=-1)),
    (.75, P({'cuisse_l': -12, 'tibia_l': 20, 'torse': -2, 'tete': -2}, AGITE_B, SERRE,
            decal={'tete': (-1, 0)})),
]

# Le lancer : le ticket roulé en boule, jeté de tout le corps.
LANCER = [
    (0, P({'torse': -12, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 10, 'cuisse_l': 14},
          bras('l', -140, -170, -12), bras('p', 60, 20, -12), rot=-5, x=-2)),
    (.3, P({'torse': 14, 'tete': 8, 'cuisse_p': -28, 'tibia_p': 16, 'cuisse_l': 22, 'tibia_l': 12},
           bras('l', 30, 40, 16), bras('p', 150, 140, 16), rot=7, x=3)),
    (.65, P({'torse': 12, 'tete': 6, 'cuisse_p': -26, 'tibia_p': 14, 'cuisse_l': 20, 'tibia_l': 10},
            bras('l', 40, 60, 14), bras('p', 146, 140, 14), rot=6, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : les mains jointes au-dessus de la tête, il prie la roulette.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -8, 'tete': -12, 'cuisse_p': -6, 'tibia_p': 10, 'cuisse_l': 6, 'tibia_l': 8},
          bras('l', -100, -80, -8), bras('p', -70, -100, -8), rot=-3, y=1)),
]

# Le dash : il se précipite, penché, les bras en moulinet.
DASH = [
    (0, P({'torse': 8, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 8), bras('p', 110, 80, 8), y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 16, 'tete': 8, 'cuisse_p': -44, 'tibia_p': 50, 'cuisse_l': 34, 'tibia_l': 30},
            bras('l', -30, -60, 22), bras('p', 170, 150, 22), rot=18, x=4, y=-2)),
    (.6, P({'torse': 14, 'tete': 8, 'cuisse_p': -38, 'tibia_p': 44, 'cuisse_l': 30, 'tibia_l': 26},
           bras('l', -20, -40, 20), bras('p', 168, 150, 20), rot=16, x=5, y=-1)),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1.0, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=4, course_rot=9)
ANIMS['attente']['duree'] = 1.2                   # il ne tient pas en place
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'hurle'), (.2, 'normale'), (.5, 'hurle'), (.7, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'hurle')]
ANIMS['charge']['tete'] = [(0, 'normale')]
ANIMS['dash']['tete'] = [(0, 'hurle')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
