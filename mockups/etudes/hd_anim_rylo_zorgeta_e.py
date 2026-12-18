# -*- coding: utf-8 -*-
# RYLO ZORGETA HD — PROPOSITION E « le chevalier encapuchonné » (18/12/2026).
# Chapitre 9, le SECOND de l'Hydre d'Umbra, le bras droit du capitaine
# (salle : juste avant lui). APERÇU SEULEMENT : pas enregistré dans
# persos-hd.js, pas exporté. Création originale en parodie (aucun logo).
# Deuxième série (D, E, F) : plus LISIBLE, MOINS COLORÉE, plus BADASS ; peu
# de grandes masses, palette resserrée (noir, gris acier, l'argent des
# cheveux, le rouge des lames), une pointe de violet d'Umbra.
# Ici le CHEVALIER DÉCHU passe devant, une seule grande masse noire :
#   - le CHEVALIER DÉCHU : la grande CAPE noire fermée, en triangle jusqu'au
#     sol, la CAPUCHE ; les SABRES LASER ROUGES INSTABLES à garde en croix,
#     l'un dressé à la verticale, l'autre pointé vers le sol ;
#   - le GARÇON DES TÉNÈBRES : les cheveux d'ARGENT, la frange sur le front,
#     la tenue de l'ombre ;
#   - le PRINCE GUERRIER : sa coiffure en FLAMME, ici d'argent, qui jaillit de
#     la capuche ouverte ; le menton haut, les gants et bottes d'acier ;
#   - le SABREUR : la troisième lame DANS LA BOUCHE, la cicatrice sur l'œil.
# Parti pris : un TRIANGLE noir surmonté d'une flamme d'argent, une croix
# rouge (la lame dressée et celle de la bouche) et la lame basse en diagonale.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le regard fixe, l'œil balafré fermé) et « rage »
# (les deux yeux ouverts, l'iris rouge, les dents serrées sur la lame).
# Ses gestes (à lui) :
#   - à l'attente il GRONDE : le souffle lourd qui soulève la cape, la lame
#     dressée qui oscille, celle du bas qui bourdonne ;
#   - le lancer : il ABAT la lame dressée d'un coup en avançant, l'autre bras
#     jette la balle ;
#   - la charge : les DEUX LAMES CROISÉES au-dessus de la tête ;
#   - le dash : il GLISSE, couché, les lames traînées derrière lui.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
NOIR = ('#5c5a6a', '#1e1d25', '#16151c', '#0e0d13', '#040305')
ACIER = ('#eef0f6', '#9aa0b0', '#747a8a', '#4c5160', '#14161c')
ARGENT = ('#ffffff', '#d8dce8', '#a8aec4', '#70768e', '#262a3a')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
PEAU = ('#ffe4d0', '#f0bca0', '#cc927a', '#9a6450', '#3c2018')
SABRE = ('#ffffff', '#ffd0d8', '#ff3a4a', '#d0101e', '#7a0010')

MAT = {
    'cape': ton(*NOIR, seuils=(.24, .56, .86), groupe='cape'),
    'brasB': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*ACIER, seuils=(.3, .6, .86), groupe='gantB'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*ACIER, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*ACIER, seuils=(.3, .62, .88), groupe='botteA'),
    'manteau': ton(*NOIR, seuils=(.22, .54, .84), groupe='manteau'),
    'acier': ton(*ACIER, separe=False),
    'umbra': ton(*VIOLET, separe=False),
    'capuche': ton(*NOIR, seuils=(.3, .6, .86), groupe='capuche'),
    'argent': ton(*ARGENT, seuils=(.26, .58, .86), groupe='argent'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'oeil': ton('#ffffff', '#0a0a10', '#ff3a4a', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'poignee': ton(*ACIER, seuils=(.3, .6, .86), groupe='poignee'),
    'sabre': ton(*SABRE, separe=False),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*ACIER, seuils=(.28, .6, .86), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(32.8, 22.6), (37.4, 28.6), (38.6, 23.8)],
        'A': [(18.4, 23.0), (16.8, 30.6), (22.2, 34.4)]}
JAMBE = {'B': [(28.0, 41.6), (29.4, 49.4), (30.2, 55.4)],
         'A': [(22.0, 41.8), (21.0, 49.6), (20.4, 55.6)]}
TETE = (27.0, 14.4)
LAME_L = [(38.6, 25.8), (38.6, 21.6), (39.4, 1.4)]        # dressée à la verticale
LAME_P = [(21.4, 33.0), (23.4, 36.4), (40.2, 57.4)]       # pointée vers le sol, devant
LAME_B = [(29.8, 18.6), (34.4, 18.8), (44.6, 20.4)]       # dans la bouche


def sabre(D, pommeau, emetteur, pointe):
    """Le sabre laser rouge INSTABLE à garde en croix : la poignée d'acier,
    les deux petites lames de la garde, la lame dentelée qui crépite."""
    (x0, y0), (x1, y1), (x2, y2) = pommeau, emetteur, pointe
    L = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    nx, ny = -uy, ux
    D.trait([emetteur, pointe], 2.2, 'sabre:shade')
    n = int(L / 1.6)
    for i in range(1, n):
        t = i / n
        s = 1 if i % 2 else -1
        cx, cy = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
        h = 1.6 + .7 * ((i * 7) % 3)
        D.poly([(cx - ux * .6, cy - uy * .6), (cx + nx * s * h + ux * .3, cy + ny * s * h + uy * .3),
                (cx + ux * .7, cy + uy * .7)], 'sabre:shade' if i % 3 else 'sabre:deep')
    D.trait([emetteur, (x2 - ux * .6, y2 - uy * .6)], .9, 'sabre:hi')
    gx, gy = x1 - ux * .9, y1 - uy * .9
    D.trait([(gx - nx * 2.4, gy - ny * 2.4), (gx + nx * 2.4, gy + ny * 2.4)], 1.4, 'sabre:shade')
    D.trait([(gx - nx * 2.0, gy - ny * 2.0), (gx + nx * 2.0, gy + ny * 2.0)], .5, 'sabre:hi')
    D.trait([pommeau, (gx, gy)], 1.7, 'poignee')
    D.trait([(gx - nx * .9, gy - ny * .9), (gx + nx * .9, gy + ny * .9)], .8, 'poignee:deep')
    for k in (.35, .6):
        x, y = x0 + (gx - x0) * k, y0 + (gy - y0) * k
        D.trait([(x - nx * .8, y - ny * .8), (x + nx * .8, y + ny * .8)], .35, 'poignee:deep')


def botte(D, x, y, m):
    """La botte d'acier, au bout plus sombre."""
    D.poly([(x - 3.0, y - 9.0), (x + 2.8, y - 9.2), (x + 3.0, y - 2.6), (x + 6.0, y - 1.2), (x + 6.2, y + 1.8),
            (x - 3.2, y + 1.8)], m)
    D.trait([(x - 3.2, y - 8.8), (x + 2.8, y - 9.0)], .7, m + ':deep')
    D.trait([(x - 2.4, y - 7.6), (x - 2.2, y - 1.0)], .6, m + ':hi')
    D.poly([(x + 3.6, y - 1.0), (x + 6.2, y - .6), (x + 6.2, y + 1.8), (x + 3.4, y + 1.8)], m + ':shade')
    D.rect(x - 3.2, y + 1.0, x + 6.2, y + 1.8, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- le pan arrière de la cape, au vent derrière lui
    D.calque('Manteau', 'Manteau')
    D.poly([(19.0, 21.0), (14.4, 24.0), (10.0, 34.0), (5.6, 46.0), (2.6, 56.4), (6.4, 55.0), (7.6, 58.4),
            (11.0, 55.6), (13.6, 58.0), (16.0, 50.0), (18.6, 36.0)], 'manteau')
    D.trait([(13.4, 28.0), (8.0, 50.0)], .5, 'manteau:hi')
    D.trait([(16.4, 32.0), (12.6, 54.0)], .45, 'manteau:deep')

    # ---- le bras lointain levé, la manche noire, le gant d'acier, la lame
    #      dressée à la verticale
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.6, 4.6), 'brasB')
    D.trait([(37.6, 27.6), (38.4, 25.6)], 3.4, 'gantB:shade')                               # le brassard d'acier
    D.poly(ellipse_pts(38.6, 24.2, 2.3, 2.2), 'gantB')
    D.trait([(36.6, 27.2), (40.0, 27.6)], 1.0, 'gantB:shade')
    D.calque('Sabre lointain', 'Sabre lointain')
    sabre(D, *LAME_L)
    D.poly(ellipse_pts(38.0, 24.6, 1.4, 1.3, 10), 'gantB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.8, 5.0), 'jambeB')
    botte(D, 30.2, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.2, 5.4), 'jambeA')
    botte(D, 20.4, 58.0, 'botteA')

    # ---- la grande cape fermée, en triangle jusqu'aux genoux, son agrafe
    D.calque('Corps', 'Corps')
    D.poly([(17.0, 20.8), (33.8, 20.6), (34.6, 26.0), (34.8, 32.0), (36.4, 42.0), (37.8, 48.8), (34.4, 47.6),
            (31.2, 49.2), (28.0, 47.4), (24.4, 49.4), (20.6, 47.4), (16.8, 49.6), (13.8, 47.4), (14.8, 42.0),
            (16.4, 32.0), (16.0, 26.0)], 'cape')
    D.trait([(26.0, 23.4), (26.4, 34.0), (27.0, 47.4)], .7, 'cape:deep')                    # la fente
    D.trait([(27.0, 24.0), (27.4, 34.0), (28.0, 47.0)], .4, 'cape:hi')
    for (a, b) in (((20.0, 30.0), (18.4, 47.0)), ((32.0, 32.0), (33.6, 46.6))):
        D.trait([a, b], .45, 'cape:deep')
    D.trait([(17.0, 27.6), (34.4, 27.2)], .5, 'cape:hi')                                    # la pèlerine
    D.trait([(16.8, 28.2), (34.6, 27.8)], .4, 'cape:deep')
    D.trait([(21.6, 22.4), (30.8, 22.4)], .45, 'acier:shade')                               # la chaîne
    D.poly(ellipse_pts(26.2, 22.6, 1.3, 1.1, 12), 'umbra:base')                             # l'agrafe d'Umbra
    D.rect(25.8, 22.2, 26.2, 22.4, 'umbra:hi')

    # ---- la tête : la flamme d'argent qui jaillit de la capuche, le visage
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    flamme = [(cx - 4.0, cy + 1.0), (cx - 5.4, cy - 2.0), (cx - 9.6, cy - 5.0), (cx - 6.8, cy - 6.0),
              (cx - 10.2, cy - 10.0), (cx - 6.6, cy - 9.6), (cx - 8.4, cy - 13.8), (cx - 4.6, cy - 11.6),
              (cx - 4.4, cy - 14.6), (cx - 1.6, cy - 11.8), (cx + .6, cy - 14.6), (cx + 1.8, cy - 10.8),
              (cx + 4.6, cy - 13.2), (cx + 4.4, cy - 9.0), (cx + 7.0, cy - 9.4), (cx + 5.4, cy - 5.8),
              (cx + 3.4, cy - 4.0), (cx - 2.6, cy)]
    D.poly(flamme, 'argent')
    D.trait([(cx - 4.4, cy - 5.0), (cx - 6.0, cy - 10.4)], .5, 'argent:shade')
    D.trait([(cx - .6, cy - 6.0), (cx - 1.0, cy - 11.6)], .5, 'argent:shade')
    D.trait([(cx + 3.0, cy - 6.6), (cx + 3.6, cy - 10.0)], .4, 'argent:shade')
    D.trait([(cx - 2.6, cy - 7.0), (cx - 3.4, cy - 11.0)], .4, 'argent:hi')
    # la capuche, ouverte en haut
    D.poly(ellipse_pts(cx - 1.0, cy + 1.6, 7.0, 7.4, 28), 'capuche')
    D.poly([(cx - 7.6, cy + 4.0), (cx - 8.6, cy + 9.4), (cx - 4.0, cy + 9.0), (cx + 2.6, cy + 7.6)], 'capuche')
    D.trait([(cx - 5.6, cy - 3.6), (cx - 1.6, cy - 5.4), (cx + 3.4, cy - 4.6), (cx + 5.6, cy - 1.6)], .5,
            'capuche:hi')
    D.poly(ellipse_pts(cx + 1.4, cy + 1.4, 4.4, 5.0), 'peau')                             # le visage
    D.poly([(cx + 4.4, cy + .4), (cx + 6.8, cy + 2.6), (cx + 4.8, cy + 3.2)], 'peau')          # le nez pointu
    D.poly(ellipse_pts(cx - 2.0, cy + 2.0, 1.0, 2.6, 10), 'peau:shade')                   # l'ombre de la capuche
    # la frange d'argent sur le front, une mèche le long de la joue
    D.poly([(cx - 2.6, cy - 4.2), (cx + 4.8, cy - 4.4), (cx + 4.4, cy - 2.8), (cx + 3.0, cy - 3.4),
            (cx + 2.2, cy - 1.8), (cx + 1.0, cy - 3.2), (cx - .2, cy - 1.6), (cx - 1.2, cy - 3.0),
            (cx - 2.4, cy - 1.0)], 'argent')
    D.poly([(cx - 3.0, cy - 1.4), (cx - 2.2, cy - 1.2), (cx - 2.2, cy + 4.0), (cx - 2.6, cy + 6.6),
            (cx - 3.4, cy + 3.6)], 'argent')
    ex, ey = round(cx * 2), round(cy * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'oeil:shade', 's': 'peau:shade', 'S': 'peau:deep', 'c': 'peau:deep',
         'g': 'argent:out', 't': 'blanc', 'T': 'blanc:shade'}
    if P['visage'] == 'rage':
        D.motif(96, ex + 2, ey, ["g        g",
                                 " ggg   ggg",
                                 "   gg gg  ",
                                 "  wrkS wrk",
                                 "  wrkS wrk",
                                 "   S    S "], k)
    else:
        D.motif(96, ex + 2, ey - 1, ["    c     ",
                                     "g    c   g",
                                     " gggg c gg",
                                     "    gc gg ",
                                     "  SSS c kw",
                                     "   ss c kk",
                                     "        s "], k)
    D.motif(96, ex + 6, ey + 7, ["TtTtTt", "SSSSSS"], k)
    sabre(D, *LAME_B)

    # ---- le bras proche qui sort de la cape, le gant d'acier, la lame basse
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.6, 4.8), 'brasA')
    D.trait([(17.4, 25.0), (16.6, 29.6)], .45, 'brasA:hi')
    D.trait([(17.4, 31.4), (20.6, 33.4)], 3.6, 'gantA:shade')                               # le brassard d'acier
    D.trait([(17.0, 30.4), (20.2, 32.4)], .6, 'gantA:hi')
    D.poly(ellipse_pts(22.2, 34.6, 2.4, 2.2), 'gantA')
    D.trait([(19.4, 31.6), (19.2, 35.4)], 1.0, 'gantA:shade')
    D.calque('Sabre proche', 'Sabre proche')
    sabre(D, *LAME_P)
    D.poly(ellipse_pts(22.6, 35.0, 1.5, 1.3, 10), 'gantA')
    return D


PARTIES = ['Manteau', 'Bras lointain', 'Sabre lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
           'Bras proche', 'Sabre proche']
DEVANT = ('Bras proche', 'Sabre proche')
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
CLE = 'rylo_zorgeta_e:96x120:normale'
NOM_JS = 'RYLO_ZORGETA_E_HD'
SORTIE = 'rylo_zorgeta_e-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rage': 'rage'})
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
    ('manteau',       'torse',        U((19.0, 21.0)), 'Manteau',         TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre_l',       'bras_l_avant', MA_L,          'Sabre lointain',  TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 41.6)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.0, 21.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('sabre_p',       'bras_p_avant', MA_P,          'Sabre proche',    TOUT),
]
RACINE = ('bassin', U((25.6, 41.6)))
# sa traînée : le rouge des lames
FANTOME = {'couleur': '#ff3a4a', 'force': .7, 'opacite': .34}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = {'p': C.angle(LAME_P[1], LAME_P[2]), 'l': C.angle(LAME_L[1], LAME_L[2])}


def lame(cote, avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise` (à
    l'écran) quand l'avant-bras pointe vers `avant_ecran`."""
    return {'sabre_' + cote: vise - LAME0[cote] - (avant_ecran - REPOS_BRAS[cote][1])}


DEVANT_OK = ('bras_p', 'sabre_p')


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Tête', 'tete'), ('Manteau', 'manteau'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p')),
                      lambda n: n.startswith(DEVANT_OK))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'manteau') and devant.startswith(DEVANT_OK): return False
    if nom.startswith(('cuisse', 'tibia')) and devant.startswith(DEVANT_OK): return False     # sous la cape : gardées
    if nom.startswith(('bras', 'sabre')) and devant.startswith('sabre'): return False
    if nom in ('manteau', 'sabre_l', 'bras_l_avant') and devant.startswith(('cuisse', 'tibia', 'torse')):
        return False
    return True


def vivant(nom, t):
    """Le pan de la cape qui flotte derrière."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'manteau': 3 * math.sin(4 * math.pi * t)}
    if nom.startswith('course'): return {'manteau': 14 + 4 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'dash_arriere'): return {'manteau': 28}
    if nom == 'plongeon': return {'manteau': -6}
    if nom == 'etourdi': return {'manteau': 6 * s}
    return {'manteau': 5}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def gronde(i):
    """L'image i (sur 8) de l'attente : le souffle lourd qui soulève les
    épaules et la cape, la lame dressée qui oscille, celle du bas qui bourdonne."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2
    tremble = 2 if i % 2 else -2
    return P({'torse': -1.5 * c, 'tete': -3 * c, 'sabre_l': 4 * math.sin(2 * math.pi * t), 'sabre_p': tremble},
             bras('p', RP[0] + 2 * c, RP[1] + 3 * c), bras('l', RL[0] - 2 * c, RL[1] - 4 * c),
             y=-.6 * c, sx=1 + .015 * c, sy=1 + .02 * c)


ATTENTE = [(i / 8, gronde(i)) for i in range(8)]

# Le lancer : il ABAT la lame dressée d'un coup en avançant, l'autre bras
# jette la balle.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 10, 'manteau': -4},
          bras('l', -70, -100, -8), bras('p', 160, 150, -8), lame('l', -100, -100), lame('p', 150, 120),
          rot=-3, x=-2)),
    (.3, P({'torse': 12, 'tete': 5, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8, 'manteau': 16},
           bras('l', 30, 40, 12), bras('p', 0, -4, 12), lame('l', 40, 50), lame('p', -4, 20), rot=6, x=4)),
    (.65, P({'torse': 10, 'tete': 4, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 16, 'tibia_l': 6, 'manteau': 12},
            bras('l', 40, 54, 10), bras('p', 12, 18, 10), lame('l', 54, 60), lame('p', 18, 40), rot=5, x=4)),
    (1, P({}, *REPOS)),
]

# La charge : les DEUX LAMES CROISÉES au-dessus de la tête.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -6, 'cuisse_p': -10, 'tibia_p': 10, 'cuisse_l': 12, 'tibia_l': 6, 'manteau': 8},
          bras('l', -60, -110, -4), bras('p', -130, -110, -4), lame('l', -110, -135), lame('p', -110, -50),
          rot=-2, y=1, sx=1.02, sy=.98)),
]

# Le dash : il GLISSE, couché, les lames traînées derrière lui.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': -4, 'tibia_p': 6, 'cuisse_l': 4}, *REPOS, y=2, sx=1.04, sy=.96)),
    (.25, P({'torse': 12, 'tete': -10, 'cuisse_p': -10, 'tibia_p': 12, 'cuisse_l': 12, 'tibia_l': 8, 'manteau': 34},
            bras('l', 150, 170, 14), bras('p', 140, 165, 14), lame('l', 170, 175), lame('p', 165, 160),
            rot=10, x=6, y=-1)),
    (.6, P({'torse': 11, 'tete': -9, 'cuisse_p': -10, 'tibia_p': 12, 'cuisse_l': 12, 'tibia_l': 8, 'manteau': 30},
           bras('l', 146, 168, 12), bras('p', 136, 162, 12), lame('l', 168, 172), lame('p', 162, 158),
           rot=9, x=7)),
    (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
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
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.4
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rage')]
ANIMS['dash']['tete'] = [(0, 'rage')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
