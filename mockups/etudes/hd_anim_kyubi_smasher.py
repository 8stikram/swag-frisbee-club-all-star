# -*- coding: utf-8 -*-
# KYUBI-SMASHER HD (17/12/2026) — chapitre 6, « Laser Game ». Boss lourd à
# mi-parcours : la fusion qu'invoque Noé, un RENARD À NEUF QUEUES orange
# greffé sur un CYBORG géant (parodie, aucun logo). À grossir en jeu comme
# Ducoe Bue (~1,4×). Dessin ET fiche d'animation dans ce même fichier (lu
# par hd_anim.py, qui sort js/render/hd/donnees/kyubi_smasher.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - la tête de renard orange, les grandes oreilles, le museau blanc, une
#     moitié du crâne en PLAQUES de métal avec l'ŒIL ROUGE cybernétique ;
#   - le torse de cyborg : plastron d'acier riveté, le cœur rouge qui luit,
#     la fourrure orange qui dépasse aux épaules et au ventre ;
#   - le BRAS-CANON proche, énorme, la bouche du canon qui rougeoie ;
#   - le bras lointain de renard, griffes d'acier ;
#   - les pattes arrière de renard, tibias de métal ;
#   - les NEUF QUEUES en éventail derrière lui, bouts blancs, qui ONDULENT
#     (trois pièces de trois queues, chacune à son rythme).
# Deux visages : « normale » et « rugit » (la gueule ouverte).
# Ses gestes :
#   - à l'attente il gronde, le canon qui bourdonne, les queues qui ondulent ;
#   - le lancer : le TIR DE CANON, le recul qui le fait reculer ;
#   - la charge : le canon levé qui se charge, les queues dressées ;
#   - le dash : le BOND du renard, toutes les queues couchées derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

ORANGE = ('#ffc070', '#f07a1e', '#c85a10', '#8e3a08', '#3e1602')
ORANGE_LOIN = ('#f0b060', '#d86a18', '#ac4c0c', '#783006', '#361202')
BLANC = ('#ffffff', '#fbf2e6', '#dccab4', '#aa9680', '#4c4034')
ACIER = ('#e8eef8', '#a4b0c4', '#78849c', '#4e586e', '#1e2230')
ACIER_F = ('#9aa4b8', '#56607a', '#40485e', '#2c3244', '#10121c')
ROUGE = ('#ffffff', '#ff5a4a', '#e01e1e', '#901010', '#3a0404')

MAT = {
    **{'queue%d' % i: ton(*ORANGE, seuils=(.26, .56, .84), groupe='queue%d' % i) for i in range(9)},
    'bout': ton(*BLANC, seuils=(.3, .6, .86), groupe='bout'),
    'brasB': ton(*ORANGE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'griffe': ton(*ACIER, seuils=(.3, .6, .86), groupe='griffe'),
    'jambeB': ton(*ORANGE_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'tibiaB': ton(*ACIER_F, seuils=(.3, .62, .88), groupe='tibiaB'),
    'jambeA': ton(*ORANGE, seuils=(.28, .58, .86), groupe='jambeA'),
    'tibiaA': ton(*ACIER, seuils=(.3, .62, .88), groupe='tibiaA'),
    'fourrure': ton(*ORANGE, seuils=(.26, .58, .86), groupe='fourrure'),
    'ventre': ton(*BLANC, seuils=(.3, .62, .88), groupe='ventre'),
    'plastron': ton(*ACIER, seuils=(.24, .56, .84), groupe='plastron'),
    'rivet': ton(*ACIER, separe=False),
    'coeur': ton(*ROUGE, separe=False),
    'tete': ton(*ORANGE, seuils=(.24, .56, .84), groupe='tete'),
    'oreille': ton(*ORANGE, seuils=(.3, .6, .86), groupe='oreille'),
    'museau': ton(*BLANC, seuils=(.3, .62, .88), groupe='museau'),
    'nez': ton('#6a6a7a', '#22222c', '#1a1a22', '#121218', '#08080c', separe=False),
    'crane': ton(*ACIER, seuils=(.26, .58, .86), groupe='crane'),
    'oeil': ton(*ROUGE, separe=False),
    'oeilR': ton('#fff4b0', '#ffc62a', '#e09a10', '#a86c06', '#3a2002', separe=False),
    'pupille': ton('#3a2a1a', '#160c04', '#160c04', '#160c04', '#080402', separe=False),
    'gueule': ton('#a83040', '#5a1420', '#40101a', '#2c0a12', '#1e0610', separe=False),
    'dents': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#6a6050', separe=False),
    'canon': ton(*ACIER, seuils=(.24, .54, .84), groupe='canon'),
    'canonF': ton(*ACIER_F, seuils=(.3, .6, .86), groupe='canon'),
    'lueur': ton(*ROUGE, separe=False),
}

POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

BRAS = {'B': [(31.4, 24.8), (35.4, 31.0), (37.0, 36.6)],
        'A': [(17.6, 25.0), (16.4, 32.2), (31.0, 34.0)]}      # le canon pointé devant, de l'épaule à la bouche
JAMBE = {'B': [(27.6, 41.0), (30.0, 47.6), (27.6, 55.6)],
         'A': [(21.0, 41.0), (23.4, 47.8), (20.8, 55.8)]}
RACINE_Q = (15.0, 38.0)                                             # la racine des queues
ANGLES_Q = (-178, -165, -152, -139, -126, -113, -100, -87, -74)


def queue(D, a, L, m):
    """Une queue de renard : fine à la base, gonflée au milieu, le bout blanc."""
    x0, y0 = RACINE_Q
    r = math.radians(a)
    pts = []
    for k in range(7):
        u = k / 6
        b = r + .5 * u * u                                     # elle s'enroule
        pts.append((x0 + math.cos(b) * L * u, y0 + math.sin(b) * L * u))
    larg = (1.4, 2.0, 2.6, 3.0, 2.8, 2.2)
    for i in range(6):
        D.trait([pts[i], pts[i + 1]], larg[i], m)
    D.trait(pts[2:6], .45, m + ':shade')                                # la mèche du milieu
    (xb, yb), (xa, ya) = pts[-1], pts[-2]
    D.poly(ellipse_pts(xb, yb, 1.7, 1.7), 'bout')
    # le bout blanc en touffe : trois pointes de poil
    ang = math.atan2(yb - ya, xb - xa)
    for d in (-.7, 0, .7):
        D.poly([(xb + 1.2 * math.cos(ang + d + 1.2), yb + 1.2 * math.sin(ang + d + 1.2)),
                (xb + 2.9 * math.cos(ang + d), yb + 2.9 * math.sin(ang + d)),
                (xb + 1.2 * math.cos(ang + d - 1.2), yb + 1.2 * math.sin(ang + d - 1.2))], 'bout')
    D.trait([(xa + (xb - xa) * .4, ya + (yb - ya) * .4), (xb - .4, yb - .2)], .45, 'bout:shade')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- les neuf queues, en trois éventails
    for i, nomq in enumerate(('Queues A', 'Queues B', 'Queues C')):
        D.calque(nomq, nomq)
        for j, a in enumerate(ANGLES_Q[3 * i:3 * i + 3]):
            # plus longues vers le haut, où il y a la place ; une sur deux un peu plus courte
            longueur = 14.0 + 8.0 * math.sin(math.radians(-a)) - 1.6 * ((i + j) % 2)
            queue(D, a, longueur, 'queue%d' % (3 * i + j))

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.0, 4.4), 'brasB')
    D.poly(ellipse_pts(37.0, 37.0, 2.4, 2.2), 'brasB')
    for dx in (-1.4, 0, 1.4):
        D.poly([(36.4 + dx, 38.4), (37.4 + dx, 38.4), (37.6 + dx + .6, 41.0)], 'griffe')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'][:2], (6.0,), 'jambeB')
    membre(D, JAMBE['B'][1:], (3.8,), 'tibiaB')
    D.poly([(25.0, 56.0), (31.6, 56.0), (32.4, 59.6), (24.6, 59.6)], 'tibiaB')
    D.poly(ellipse_pts(30.0, 47.8, 2.2, 1.8), 'tibiaB')                                # la genouillère
    for x in (32.0, 33.4):
        D.poly([(x - .8, 58.2), (x + .2, 58.2), (x + 1.4, 59.8), (x - .6, 59.8)], 'griffe')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'][:2], (6.6,), 'jambeA')
    membre(D, JAMBE['A'][1:], (4.2,), 'tibiaA')
    D.poly([(18.0, 56.2), (25.0, 56.2), (25.8, 59.8), (17.6, 59.8)], 'tibiaA')
    D.poly(ellipse_pts(23.4, 48.0, 2.4, 2.0), 'tibiaA')                                # la genouillère
    D.trait([(22.2, 49.8), (21.4, 55.4)], .45, 'tibiaA:deep')                          # le vérin du tibia
    D.rect(22.9, 47.5, 23.9, 48.5, 'rivet:deep')
    for x in (25.4, 26.8):
        D.poly([(x - .8, 58.4), (x + .2, 58.4), (x + 1.4, 60.0), (x - .6, 60.0)], 'griffe')

    # ---- le torse de cyborg
    D.calque('Corps', 'Corps')
    D.poly([(15.4, 23.4), (33.6, 23.0), (35.0, 30.0), (33.4, 42.6), (17.0, 42.8), (14.6, 30.0)], 'fourrure')
    D.poly(ellipse_pts(26.6, 37.6, 6.0, 4.4), 'ventre')
    for x in (22.0, 25.0, 28.0, 31.0):                                                  # le poil du ventre
        D.poly([(x - 1.0, 41.4), (x, 43.6), (x + 1.0, 41.4)], 'ventre')
    D.poly([(15.0, 24.6), (13.2, 22.6), (16.2, 23.0), (15.4, 20.8), (18.2, 22.6), (18.6, 20.6), (20.4, 23.4)],
           'fourrure')                                                                  # la touffe de l'épaule
    D.poly([(19.4, 24.4), (33.0, 24.2), (33.4, 32.4), (27.0, 35.2), (19.6, 32.6)], 'plastron')
    D.trait([(26.2, 24.6), (26.4, 34.6)], .6, 'plastron:deep')
    for (x, y) in ((21.0, 26.0), (31.6, 25.8), (21.2, 31.0), (31.8, 30.8)):
        D.rect(x - .4, y - .4, x + .4, y + .4, 'rivet:deep')
    for y in (27.6, 29.0, 30.4):                                                        # les évents
        D.trait([(29.0, y), (32.0, y - .2)], .45, 'plastron:deep')
    D.trait([(20.6, 32.4), (19.0, 34.6), (19.4, 38.0)], .55, 'canonF:deep')             # les câbles
    D.trait([(22.4, 33.4), (21.4, 36.0), (22.0, 39.0)], .55, 'lueur:deep')
    D.poly(ellipse_pts(26.4, 29.4, 2.0, 2.0), 'coeur:deep')
    D.poly(ellipse_pts(26.4, 29.4, 1.3, 1.3), 'coeur')
    D.rect(25.8, 28.6, 26.4, 29.2, 'coeur:hi')

    # ---- la tête de renard cyborg
    D.calque('Tête', 'Tête')
    D.poly([(19.6, 12.0), (19.0, 1.4), (24.6, 8.4)], 'oreille')                        # l'oreille lointaine
    D.poly([(20.4, 10.0), (19.8, 4.0), (23.0, 8.2)], 'nez')
    D.poly([(26.0, 9.0), (29.4, 0.8), (31.6, 10.2)], 'oreille')
    D.poly([(27.4, 8.8), (29.2, 3.6), (30.4, 9.4)], 'museau:shade')
    D.poly(ellipse_pts(25.6, 14.6, 7.4, 6.6), 'tete')
    D.poly([(28.6, 14.2), (40.4, 16.4), (41.4, 18.2), (39.4, 20.4), (30.4, 21.8)], 'museau')  # le museau
    D.poly(ellipse_pts(40.4, 16.8, 1.2, 1.0), 'nez')
    for (y0, y1) in ((18.0, 17.0), (18.8, 19.2)):                                       # les moustaches de renard
        D.trait([(37.2, y0), (43.6, y1)], .4, 'museau:deep')
    D.poly(ellipse_pts(23.6, 20.0, 4.6, 2.6), 'museau')                                # la joue blanche
    # la moitié du crâne en plaques de métal, l'œil rouge
    D.poly([(18.4, 10.6), (24.0, 8.4), (28.6, 9.2), (29.6, 13.0), (27.0, 16.6), (21.6, 17.4), (18.4, 15.0)], 'crane')
    D.trait([(23.8, 8.8), (23.0, 16.8)], .5, 'crane:deep')
    D.trait([(18.6, 13.4), (23.2, 13.0)], .45, 'crane:deep')                           # les joints des plaques
    D.trait([(21.0, 9.6), (19.4, 5.2)], .5, 'crane:deep')                              # l'antenne
    D.poly(ellipse_pts(19.3, 4.9, .7, .7), 'oeil')
    D.rect(24.8, 14.5, 28.6, 14.95, 'oeil')                                             # le balayage rouge
    D.rect(20.2, 12.0, 20.8, 12.6, 'rivet:deep')
    D.rect(25.6, 15.0, 26.2, 15.6, 'rivet:deep')
    D.poly(ellipse_pts(27.0, 12.8, 1.6, 1.4), 'oeil:deep')
    D.poly(ellipse_pts(27.0, 12.8, 1.0, .9), 'oeil')
    D.rect(26.6, 12.4, 27.0, 12.8, 'oeil:hi')
    # l'œil de renard, jaune, en amande
    D.poly([(30.6, 13.2), (33.6, 12.0), (34.0, 13.4), (31.0, 14.4)], 'oeilR')
    D.rect(32.4, 12.4, 32.9, 14.0, 'pupille')                                          # la pupille fendue
    D.rect(31.4, 12.8, 31.8, 13.2, 'oeilR:hi')
    D.trait([(30.0, 11.8), (34.2, 10.6)], .7, 'pupille')                               # le sourcil froncé
    if P['visage'] == 'rugit':
        D.poly([(31.0, 18.6), (41.0, 18.4), (40.0, 23.4), (31.6, 21.6)], 'gueule')
        for x in (33.0, 35.4, 37.8):
            D.poly([(x, 18.6), (x + 1.0, 18.6), (x + .5, 19.8)], 'dents')
            D.poly([(x, 21.8), (x + 1.0, 22.0), (x + .5, 20.8)], 'dents')
    else:
        D.trait([(31.4, 19.8), (39.6, 19.2)], .6, 'gueule')
        D.poly([(34.0, 19.6), (35.0, 19.6), (34.5, 20.8)], 'dents')

    # ---- le bras-canon, devant
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'][:2], (6.0,), 'fourrure')
    D.poly(ellipse_pts(17.2, 25.6, 4.0, 3.4), 'canonF')                               # l'épaulière
    D.trait([BRAS['A'][1], (30.0, 33.8)], 6.0, 'canon')
    D.trait([(18.0, 31.4), (28.6, 32.4)], .8, 'canonF')                                # la rainure
    for x in (21.0, 24.4):                                                              # les frettes
        D.trait([(x, 30.6), (x - .2, 36.4)], .7, 'canonF')
    D.rect(18.6, 28.4, 26.4, 29.3, 'canonF')                                           # le vérin du dessus
    D.rect(18.0, 28.0, 19.2, 29.8, 'canonF:deep')
    for x in (22.6, 26.0, 28.0):                                                        # les diodes
        D.rect(x, 35.2, x + .6, 35.8, 'lueur')
    D.poly([(29.4, 30.4), (33.6, 30.8), (33.8, 37.0), (29.6, 37.2)], 'canonF')        # la bouche du canon
    D.trait([(30.2, 30.8), (30.4, 36.8)], .45, 'canon:hi')
    D.poly(ellipse_pts(33.4, 33.9, 1.1, 2.0), 'lueur')
    D.rect(33.2, 33.0, 33.8, 33.6, 'lueur:hi')
    return D


PARTIES = ['Queues A', 'Queues B', 'Queues C', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
           'Bras proche']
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


CLE = 'kyubi_smasher:96x120:normale'
NOM_JS = 'KYUBI_SMASHER_HD'
SORTIE = 'kyubi_smasher-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rugit': 'rugit'})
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
GENOU = 96
BQ = U(RACINE_Q)

PIECES = [
    ('queues_a',      'torse',        BQ,            'Queues A',        lambda x, y: True),
    ('queues_b',      'torse',        BQ,            'Queues B',        lambda x, y: True),
    ('queues_c',      'torse',        BQ,            'Queues C',        lambda x, y: True),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (48.0, 82.5),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (51.0, 45.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (48.0, 82.5))
# sa traînée : le rouge du canon
FANTOME = {'couleur': '#ff5a4a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith('queues'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def ondule(t, amp=6, base=0):
    """Les trois éventails ondulent chacun à son rythme."""
    return {'queues_a': base + amp * math.sin(2 * math.pi * t),
            'queues_b': base + amp * math.sin(2 * math.pi * t + 2.1),
            'queues_c': base + amp * math.sin(2 * math.pi * t + 4.2)}


def vivant(nom, t):
    if nom.startswith('attente'): return ondule(t)
    if nom.startswith('course'): return ondule(2 * t, 8, -14)
    if nom in ('dash', 'plongeon'): return {'queues_a': -26, 'queues_b': -32, 'queues_c': -40}
    if nom == 'charge': return {'queues_a': 14 * t, 'queues_b': 18 * t, 'queues_c': 22 * t}
    if nom == 'etourdi': return ondule(t, 12)
    return ondule(t, 4)


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))

# L'attente : il gronde, le canon bourdonne, les queues ondulent.
# L'attente : accroupi en prédateur, il ARME son canon (le bras qui se lève,
# vise, encaisse le recul à vide), les neuf queues qui fouettent.
TAPI = {'cuisse_p': -14, 'tibia_p': 18, 'cuisse_l': 10, 'tibia_l': 12, 'torse': 6, 'tete': -4}


def _t(**k):
    d = dict(TAPI); d.update(k); return d


ATTENTE = [
    (0, P(_t(), *REPOS, y=1)),
    (.2, P(_t(torse=8, tete=-2), bras('l', RL[0], RL[1] - 10, 8), bras('p', RP[0] - 4, RP[1], 8), y=2,
           decal={'torse': (0, 1)})),
    (.4, P(_t(torse=2, tete=-8), bras('l', RL[0] + 6, RL[1], 2), bras('p', RP[0] - 40, RP[1] - 50, 2), y=1)),
    (.5, P(_t(torse=2, tete=-8), bras('l', RL[0] + 6, RL[1], 2), bras('p', RP[0] - 44, RP[1] - 54, 2), y=1)),
    (.56, P(_t(torse=-2, tete=-12), bras('l', RL[0] + 6, RL[1], -2), bras('p', RP[0] - 56, RP[1] - 70, -2), y=1,
            x=-1)),
    (.75, P(_t(torse=4, tete=-2), bras('l', RL[0], RL[1] - 6, 4), bras('p', RP[0] - 10, RP[1] - 10, 4), y=1)),
]

# Le lancer : le tir de canon, le recul.
VISE = bras('p', 30, 6, 0)
LANCER = [
    (0, P({'torse': 2, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 14}, bras('l', 120, 90, 2), VISE, x=1)),
    (.2, P({'torse': -10, 'tete': -8, 'cuisse_p': -18, 'tibia_p': 14, 'cuisse_l': 18},
           bras('l', 140, 110, -10), bras('p', 10, -24, -10), rot=-4, x=-4)),
    (.55, P({'torse': -6, 'tete': -4, 'cuisse_p': -16, 'tibia_p': 12, 'cuisse_l': 16},
            bras('l', 130, 100, -6), bras('p', 20, -8, -6), rot=-2, x=-2)),
    (1, P({}, *REPOS)),
]

# La charge : le canon levé qui se charge.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -8, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', 60, 0, -6), bras('p', -40, -60, -6), rot=-2, y=-1, sx=1.03)),
]

# Le dash : le bond du renard, les queues couchées derrière.
DASH = [
    (0, P({'torse': 8, 'tete': 4, 'cuisse_p': -30, 'tibia_p': 46, 'cuisse_l': -20, 'tibia_l': 40},
          bras('l', 120, 90, 8), bras('p', 100, 60, 8), y=4, sx=1.05, sy=.94)),
    (.25, P({'torse': 12, 'tete': -6, 'cuisse_p': 30, 'tibia_p': 30, 'cuisse_l': 46, 'tibia_l': 20},
            bras('l', 10, 0, 26), bras('p', 20, 0, 26), rot=18, x=6, y=-8)),
    (.6, P({'torse': 10, 'tete': -6, 'cuisse_p': 20, 'tibia_p': 40, 'cuisse_l': 36, 'tibia_l': 30},
           bras('l', 30, 20, 20), bras('p', 40, 10, 20), rot=12, x=8, y=-4)),
    (1, P({'torse': 4}, *REPOS, rot=4, x=4)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 60, 0), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=8,
                          bras_course=lambda s, corps: (bras('p', RP[0] + 14 * s, RP[1] + 10 * s, corps),
                                                        bras('l', RL[0] - 30 * s, RL[1] - 36 * s, corps)))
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
ANIMS['lancer']['images'] = [0, .12, .3, .7]
ANIMS['lancer']['tete'] = [(0, 'rugit')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rugit')]
ANIMS['dash']['tete'] = [(0, 'rugit')]
ANIMS['attente']['tete'] = [(0, 'normale'), (.4, 'rugit'), (.62, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
