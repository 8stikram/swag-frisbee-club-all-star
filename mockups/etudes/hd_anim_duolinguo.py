# -*- coding: utf-8 -*-
# DUOLINGUO HD (17/12/2026) — chapitre 6, « Laser Game ». Boss final : le
# HIBOU VERT géant qui plane au-dessus de Bergues, parodie d'une chouette
# d'appli de langues (aucun logo réel, nom changé). À grossir en jeu comme
# Ducoe Bue (~1,4×). Dessin ET fiche d'animation dans ce même fichier (lu
# par hd_anim.py, qui sort js/render/hd/donnees/duolinguo.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - une grosse boule verte (tête et corps presque d'un bloc), le ventre
#     vert clair en écailles de plumes, deux aigrettes sur le crâne ;
#   - les YEUX JAUNES IMMENSES, pupilles noires, sourcils froncés de prof
#     qui attend ta leçon du jour ;
#   - le petit bec orange, les pattes orange à serres ;
#   - les deux ailes vertes aux bouts de plumes foncés.
# Deux visages : « normale » et « crache » (le bec grand ouvert qui crache
# des lettres).
# Ses gestes :
#   - à l'attente il PLANE : il décolle du sol, les ailes battent, les
#     pattes pendent ;
#   - le lancer : il CRACHE DES MOTS, le cou tendu, les ailes rejetées ;
#   - la charge : il se GONFLE, ailes déployées, menaçant ;
#   - le dash : un PIQUÉ, ailes plaquées, le corps en obus.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

VERT = ('#c8ff8a', '#62d01e', '#46a812', '#2e780a', '#0e3002')
VERT_LOIN = ('#b4f078', '#56bc18', '#3c960e', '#286a08', '#0c2a02')
CLAIR = ('#f4ffd8', '#c4f08a', '#a2d866', '#76ac44', '#2e4a14')
ORANGE = ('#ffe0a0', '#ffa21e', '#e07c0c', '#a85406', '#3e1c02')

MAT = {
    'aileB': ton(*VERT_LOIN, seuils=(.3, .6, .86), groupe='aileB'),
    'pliB': ton(*VERT_LOIN, separe=False),
    'patteB': ton(*ORANGE, seuils=(.3, .62, .88), groupe='patteB'),
    'patteA': ton(*ORANGE, seuils=(.3, .62, .88), groupe='patteA'),
    'corps': ton(*VERT, seuils=(.22, .54, .84), groupe='corps'),
    'ventre': ton(*CLAIR, seuils=(.26, .58, .86), groupe='ventre'),
    'ecaille': ton(*CLAIR, separe=False),
    'tete': ton(*VERT, seuils=(.22, .54, .84), groupe='tete'),
    'aigrette': ton(*VERT, seuils=(.3, .6, .86), groupe='aigrette'),
    'blanc': ton('#ffffff', '#ffffff', '#eef2e4', '#c8d0b8', '#6a7260', separe=False),
    'jaune': ton('#fffbd0', '#ffe23a', '#f2c010', '#c08a06', '#4a3002', separe=False),
    'pupille': ton('#3a3a3a', '#101010', '#101010', '#101010', '#000000', separe=False),
    'sourcil': ton('#2e780a', '#164a04', '#164a04', '#164a04', '#082002', separe=False),
    'bec': ton(*ORANGE, seuils=(.3, .62, .88), groupe='bec'),
    'gorge': ton('#c04a3a', '#7a1a1a', '#5a1010', '#400a0a', '#200404', separe=False),
    'lettre': ton('#ffffff', '#ffffff', '#ffffff', '#d8dce8', '#6a6e80', separe=False),
    'aileA': ton(*VERT, seuils=(.28, .58, .86), groupe='aileA'),
    'pliA': ton(*VERT, separe=False),
}

POSES = {'normale': dict(visage='normale'), 'crache': dict(visage='crache')}

AILE = {'B': [(31.6, 29.0), (35.6, 36.4), (35.0, 45.0)],
        'A': [(16.6, 29.2), (12.4, 36.6), (13.8, 45.4)]}
JAMBE = {'B': [(27.4, 48.0), (27.8, 53.4), (28.0, 57.8)],
         'A': [(21.4, 48.0), (21.6, 53.6), (21.4, 58.0)]}


def aile(D, pts, m):
    membre(D, pts, (6.6, 5.6), m)
    (x, y) = pts[-1]
    D.poly([(x - 3.4, y - 3.0), (x + 3.2, y - 3.0), (x + 3.0, y + 2.4), (x + 1.8, y + 1.2), (x + 1.0, y + 3.6),
            (x - .2, y + 1.6), (x - 1.2, y + 3.8), (x - 2.2, y + 1.4), (x - 3.4, y + 2.6)], m)
    for d in (-2.2, -1.1, 0, 1.1, 2.2):                                                 # les plumes rémiges
        D.trait([(pts[1][0] + d * .6, pts[1][1] + 1.0), (x + d, y + 2.0)], .45, m + ':deep')
    # les couvertures : deux rangées d'écailles de plumes en haut de l'aile
    (ex, ey), (cx, cy) = pts[0], pts[1]
    for k in range(3):
        u = .25 + .25 * k
        px, py = ex + (cx - ex) * u, ey + (cy - ey) * u
        D.trait([(px - 1.6, py - .4), (px - .4, py + .6), (px + 1.0, py - .2)], .4, m + ':shade')


def patte(D, pts, m):
    membre(D, pts, (1.6, 1.3), m)
    (x, y) = pts[-1]
    for dx in (-1.6, 0, 1.8):
        D.trait([(x, y), (x + dx * 1.2, y + 1.8)], .8, m)
    D.rect(x - 2.4, y + 1.6, x + 2.8, y + 2.0, m + ':deep')


def _base(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    aile(D, AILE['B'], 'aileB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    patte(D, JAMBE['B'], 'patteB')
    D.calque('Jambe proche', 'Jambe proche')
    patte(D, JAMBE['A'], 'patteA')

    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(24.4, 37.6, 11.8, 12.0), 'corps')
    D.poly(ellipse_pts(26.6, 39.6, 7.6, 8.8), 'ventre')
    # le ventre en écailles de plumes, en quinconce
    for j, y in enumerate((33.4, 36.6, 39.8, 43.0)):
        for i in range(-3, 4):
            x = 26.6 + i * 2.8 + (1.4 if j % 2 else 0)
            if ((x - 26.6) / 7.0) ** 2 + ((y - 39.6) / 8.2) ** 2 > .82: continue
            D.trait([(x - .9, y - .5), (x, y + .3), (x + .9, y - .5)], .4, 'ecaille:deep')
    for (x, y) in ((16.4, 32.0), (15.4, 37.0), (16.4, 42.0), (33.6, 31.6), (34.8, 36.6)):   # le plumage du dos
        D.trait([(x - 1.0, y - .6), (x, y + .4), (x + 1.0, y - .6)], .4, 'corps:shade')
    D.poly([(14.0, 44.0), (11.2, 48.6), (15.6, 47.4), (14.4, 50.6), (18.6, 47.6)], 'corps')  # la queue
    D.trait([(15.0, 45.6), (12.6, 48.0)], .4, 'corps:deep')
    D.trait([(16.4, 46.4), (15.0, 49.4)], .4, 'corps:deep')

    D.calque('Tête', 'Tête')
    D.poly([(15.6, 12.6), (14.6, 4.6), (20.4, 9.0)], 'aigrette')
    D.poly([(30.0, 8.4), (34.6, 2.8), (35.4, 10.4)], 'aigrette')
    D.poly(ellipse_pts(25.4, 17.6, 11.4, 9.6), 'tete')
    D.poly(ellipse_pts(26.8, 22.6, 7.0, 3.6), 'tete:hi')
    for (x, y) in ((18.0, 19.6), (16.6, 15.0), (20.4, 23.4), (33.6, 23.0)):           # les plumes de la face
        D.trait([(x - .8, y - .4), (x, y + .3), (x + .8, y - .4)], .4, 'tete:shade')
    D.trait([(16.0, 11.0), (17.2, 8.6)], .4, 'aigrette:deep')                          # les aigrettes rayées
    D.trait([(32.6, 8.0), (34.0, 5.2)], .4, 'aigrette:deep')
    # les deux yeux immenses, celui de devant plus grand
    for (x, y, r) in ((23.0, 16.6, 4.2), (32.0, 16.8, 4.4)):
        D.poly(ellipse_pts(x, y, r, r), 'blanc')
        D.poly(ellipse_pts(x + .6, y + .2, r - 1.2, r - 1.2), 'jaune')
        D.poly(ellipse_pts(x + .6, y + .2, r - 1.2, r - 1.2), 'jaune')
        D.poly(ellipse_pts(x + .9, y + .6, r - 2.0, r - 2.2), 'jaune:shade')            # l'iris en anneaux
        D.poly(ellipse_pts(x + 1.2, y + .4, 1.5, 1.7), 'pupille')
        D.rect(x + .3, y - .9, x + 1.1, y - .1, 'blanc')                                # deux reflets
        D.rect(x + 2.0, y + 1.0, x + 2.4, y + 1.4, 'blanc')
    # les sourcils froncés
    D.poly([(18.6, 11.2), (26.0, 13.2), (25.6, 14.4), (18.8, 12.6)], 'sourcil')
    D.poly([(28.0, 13.6), (36.4, 11.0), (36.6, 12.4), (28.4, 14.8)], 'sourcil')
    cles = {'O': 'bec', 'h': 'bec:hi', 'o': 'bec:deep', 'g': 'gorge', 'L': 'lettre', 'l': 'lettre:deep',
            'G': 'gorge:hi'}
    # (en pixels du 96x120)
    if P['visage'] == 'crache':
        D.motif(96, 53, 40, ["hOOOOOOO",
                             "OgggggGoo",
                             "ogggGgggo",
                             " oggggo",
                             " OOOOOOo",
                             "  hOOoo",
                             "   ooo"], cles)
        D.motif(96, 78, 38, ["LL LL LLLLL",
                             "LL LL  LLL ",
                             "LLLLL  LLL ",
                             "LL LL  LLL ",
                             "LL LL LLLLL",
                             "ll ll lllll"], cles)                                     # « HI »
    else:
        D.motif(96, 55, 40, ["hOOOOO",
                             "OOOOOo",
                             " OOOoo",
                             "  Ooo",
                             "   o"], cles)
    return D


def formes(nom='normale'):
    D = _base(nom)
    D.calque('Bras proche', 'Bras proche')
    aile(D, AILE['A'], 'aileA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


# Un grand : DESSINÉ en 96 x 120 (plus de pixels, chacun de la taille de ceux
# des autres), pas un 64 x 80 grossi.
BASE = (96, 120)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale'):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in DEVANT]
    return rendre(D, [p for p in PARTIES if p not in DEVANT], L=BASE[0], H=BASE[1])


CLE = 'duolinguo:96x120:normale'
NOM_JS = 'DUOLINGUO_HD'
SORTIE = 'duolinguo-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'crache': 'crache'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, CO_L, MA_L = U(AILE['B'][0]), U(AILE['B'][1]), U(AILE['B'][2])
EP_P, CO_P, MA_P = U(AILE['A'][0]), U(AILE['A'][1]), U(AILE['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 106

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (48.0, 96.0),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (50.4, 54.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (48.0, 96.0))
# sa traînée : le vert de l'appli
FANTOME = {'couleur': '#62d01e', 'force': .7, 'opacite': .36}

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


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
PATTES = {'cuisse_p': 14, 'tibia_p': 10, 'cuisse_l': 8, 'tibia_l': 14}


def battement(phi, y0=-12, amp=3.0):
    """Les ailes battent (haut / bas), le corps monte et descend à contretemps."""
    s = math.sin(2 * math.pi * phi)
    hp, hl = 140 - 90 * (s + 1) / 2, 40 + 90 * (s + 1) / 2
    return P(dict(PATTES, tete=-2 * s, torse=-2), bras('p', 180 + 60 * s, 160 + 80 * s, -2),
             bras('l', -60 * s, -20 * s - 40, -2), y=y0 - amp * s)


# L'attente : il plane, les ailes battent, les pattes pendent.
ATTENTE = [(i / 8, battement(i / 8)) for i in range(8)]

# Le lancer : il crache des mots, cou tendu, ailes rejetées.
LANCER = [
    (0, P(dict(PATTES, torse=-8, tete=-10), bras('p', -120, -150, -8), bras('l', -60, -100, -8), y=-6, x=-2)),
    (.25, P(dict(PATTES, torse=10, tete=12), bras('p', 170, 190, 10), bras('l', 160, 180, 10), y=-5, x=4,
            sx=1.04)),
    (.6, P(dict(PATTES, torse=8, tete=10), bras('p', 172, 192, 8), bras('l', 162, 182, 8), y=-5, x=4)),
    (1, battement(0)),
]

# La charge : il se gonfle, ailes déployées.
CHARGE = [
    (0, battement(0)),
    (1, P(dict(PATTES, torse=-4, tete=-6), bras('p', -150, -110, -4), bras('l', -30, -70, -4), y=-8, sx=1.08,
          sy=1.06)),
]

# Le dash : un piqué, ailes plaquées.
DASH = [
    (0, P(dict(PATTES, torse=-6), bras('p', -130, -100, -6), bras('l', -50, -80, -6), y=-9, sx=1.03)),
    (.25, P({'torse': 30, 'tete': -20, 'cuisse_p': 50, 'tibia_p': 20, 'cuisse_l': 56, 'tibia_l': 20},
            bras('p', 170, 180, 30), bras('l', 170, 180, 30), rot=10, x=6, y=-2, sx=1.06, sy=.94)),
    (.6, P({'torse': 26, 'tete': -18, 'cuisse_p': 46, 'tibia_p': 20, 'cuisse_l': 50, 'tibia_l': 20},
           bras('p', 168, 178, 26), bras('l', 168, 178, 26), rot=8, x=7, y=-3)),
    (1, battement(.5)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, 0), jambes=.6, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE,
                          bras_course=lambda s, corps: (bras('p', 180 + 50 * s, 170 + 60 * s, corps),
                                                        bras('l', -50 * s, -30 - 30 * s, corps)))
ANIMS['attente']['duree'] = .9
# les animations communes (course, plongeon…) ont leurs décalages en pixels du
# 64x80 : on les passe au 96x120
_vus = set()
for _n in ('course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'crache')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'crache')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('course', 'pas_dessous'),
          ('course_tenir', 'pas_dessous')]
