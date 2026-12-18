# -*- coding: utf-8 -*-
# NAVIRAZE HD — PROPOSITION B « l'exploratrice recalculée » (18/12/2026).
# Chapitre 9, la navigatrice de l'Hydre d'Umbra (salle des cartes). APERÇU
# SEULEMENT : pas enregistrée dans persos-hd.js, pas exportée. Création
# originale en parodie :
#   - DORA d'abord : une petite bonne femme toute ronde à GROSSE TÊTE, le
#     CARRÉ brun à frange droite, les grands yeux bruns, le t-shirt rose, le
#     short orange, les chaussettes blanches ; la CARTE roulée qui a une
#     tête, tenue dans la main (« Carte ! ») ;
#   - WAZE : le SAC À DOS est une énorme bulle de Waze — la bulle qui sourit,
#     sa pointe en bas, ses deux ROULETTES — teinte au violet d'Umbra ; c'est
#     lui qui « recalcule l'itinéraire » ;
#   - NAMI : les mèches orange dans le carré, le petit tatouage moulin-
#     mandarine sur le bras, les trois segments bleus du CLIMAT-TACT qui
#     dépassent du sac comme une antenne, une étincelle au bout ;
#   - NAVI : la fée bleue lumineuse qui vole devant son visage.
# Parti pris : la silhouette basse et large d'une enfant (2,5 têtes), le
# sac plus grand qu'elle ; palette brun, rose, orange, le violet du sac.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale » (le grand sourire), « carte » (elle crie
# « Carte ! », les yeux fermés de joie) et « gps » (la voix de synthèse : les
# yeux vides, la bouche plate).
# Ses gestes :
#   - à l'attente elle MARCHE SUR PLACE en chantant, les genoux hauts, la
#     carte qui bat la mesure, le sac qui rebondit sur son dos ;
#   - le lancer : un petit saut, le bras par-dessus la tête, le sac qui suit ;
#   - la charge : le sac se PENCHE par-dessus sa tête pour lire la route ;
#   - le dash : elle file à petits pas, penchée, le sac qui ballotte.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

PEAU = ('#fcdcb8', '#e8b080', '#cc8c5e', '#9e6440', '#3e2010')
BRUN = ('#a87048', '#6a3c20', '#542c16', '#3a1c0c', '#160804')
ORANGE = ('#ffd590', '#ff9c30', '#ea761a', '#b2500c', '#4a1c04')
ROSE = ('#ffd6ea', '#ff8cc0', '#e8649e', '#b8447a', '#4e1030')
BLANC = ('#ffffff', '#f2f2f8', '#d4d4e2', '#a2a2bc', '#3c3c56')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
CIEL = ('#e4f8ff', '#8ad8ff', '#4ab4ec', '#2a80c0', '#0a2e50')
MARINE = ('#8cb0ff', '#3a5cc8', '#2c46a2', '#1c2e74', '#0a1030')
PAPIER = ('#fff8dc', '#f4e2a8', '#dcc282', '#b0945a', '#4a3a18')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')

MAT = {
    'sac': ton('#ffffff', '#e6f6ff', '#b4e0f6', '#78b8e0', '#1e4a78', seuils=(.22, .56, .84), groupe='sac'),
    'bandana': ton(*VIOLET, seuils=(.26, .58, .86), groupe='bandana'),
    'roue': ton(*NOIR, seuils=(.3, .62, .88), groupe='roue'),
    'baton': ton(*CIEL, seuils=(.3, .62, .88), groupe='baton'),
    'bague': ton(*MARINE, separe=False),
    'eclair': ton('#ffffff', OR[0], OR[1], OR[2], OR[4], separe=False),
    'brasB': ton(*PEAU, seuils=(.3, .6, .86), groupe='brasB'),
    'mancheB': ton(*ROSE, seuils=(.3, .6, .86), groupe='mancheB'),
    'jambeB': ton(*PEAU, seuils=(.3, .62, .88), groupe='jambeB'),
    'chaussetteB': ton(*BLANC, seuils=(.3, .62, .88), groupe='jambeB'),
    'basketB': ton(*VIOLET, seuils=(.3, .62, .88), groupe='basketB'),
    'jambeA': ton(*PEAU, seuils=(.26, .58, .86), groupe='jambeA'),
    'chaussetteA': ton(*BLANC, seuils=(.26, .58, .86), groupe='jambeA'),
    'basketA': ton(*VIOLET, seuils=(.3, .62, .88), groupe='basketA'),
    'semelle': ton(*BLANC, separe=False),
    'tshirt': ton(*ROSE, seuils=(.24, .56, .84), groupe='tshirt'),
    'short': ton(*ORANGE, seuils=(.26, .58, .86), groupe='short'),
    'peau': ton(*PEAU, seuils=(.24, .56, .84), groupe='corps'),
    'tete': ton(*PEAU, seuils=(.2, .54, .84), groupe='tete'),
    'cheveux': ton(*BRUN, seuils=(.24, .56, .84), groupe='cheveux'),
    'meche': ton(*ORANGE, separe=False),
    'fee': ton('#ffffff', CIEL[1], CIEL[2], CIEL[3], CIEL[4], separe=False),
    'aile': ton('#ffffff', BLANC[1], CIEL[0], CIEL[1], CIEL[3], separe=False),
    'carte': ton(*PAPIER, seuils=(.3, .62, .88), groupe='carte'),
    'tatouage': ton(*MARINE, separe=False),
    'oeil': ton('#4a4458', '#1a1020', '#1a1020', '#1a1020', '#000000', separe=False),
    'iris': ton('#c88a4a', '#a8642a', '#5e300c', '#42200a', '#1a0a02', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'bouche': ton('#ff9a8a', '#c83a44', '#9a2430', '#6a1420', '#2a0408', separe=False),
    'joue': ton(PEAU[0], '#f8907a', PEAU[2], PEAU[3], PEAU[4], separe=False),
    'brasA': ton(*PEAU, seuils=(.28, .6, .86), groupe='brasA'),
    'mancheA': ton(*ROSE, seuils=(.28, .6, .86), groupe='mancheA'),
}

POSES = {'normale': dict(visage='normale'), 'carte': dict(visage='carte'), 'gps': dict(visage='gps')}

BRAS = {'B': [(31.6, 32.4), (34.0, 36.6), (34.8, 40.6)],
        'A': [(21.4, 32.6), (18.8, 36.8), (17.8, 40.8)]}
JAMBE = {'B': [(29.4, 44.6), (29.8, 50.0), (30.0, 55.2)],
         'A': [(23.4, 44.8), (23.0, 50.2), (22.6, 55.4)]}
TETE = (27.4, 21.6)
FEE = (40.6, 14.6)


def basket(D, x, y, m):
    """La petite basket violette, semelle blanche."""
    D.poly([(x - 2.6, y - 2.4), (x + 1.6, y - 2.8), (x + 4.4, y - 1.2), (x + 5.0, y + .8), (x - 2.8, y + .8)], m)
    D.rect(x - 2.8, y + .6, x + 5.0, y + 2.0, 'semelle')
    D.trait([(x - 1.0, y - 2.0), (x + 2.2, y - 1.6)], .5, 'semelle')                    # le lacet


def chaussette(D, x, m):
    D.rect(x - 2.2, 52.4, x + 2.2, 55.4, m)
    D.trait([(x - 2.2, 52.8), (x + 2.2, 52.8)], .4, m + ':shade')


def visage(D, v):
    """Le visage, en pixels du 96 x 120, tourné vers la droite (3/4)."""
    k = {'k': 'oeil', 'w': 'blanc', 'i': 'iris', 'I': 'iris:hi', 'j': 'iris:deep', 's': 'tete:shade',
         'n': 'tete:deep', 'm': 'bouche', 'M': 'bouche:deep', 'l': 'bouche:hi', 'c': 'joue', 'b': 'cheveux:deep',
         't': 'blanc'}
    D.motif(96, 51, 37, [" bbbb    bbbb "], k)                                         # les sourcils
    if v == 'carte':
        D.motif(96, 51, 41, [" kkkk     kkk ",
                             "k    k   k   k"], k)                                      # les yeux fermés de joie
    elif v == 'gps':
        D.motif(96, 51, 40, ["  kkkk    kkk ",
                             " kwwwwk  kwwwk",
                             " kiiiik  kiiik",
                             " kwwwwk  kwwwk",
                             "  kkkk    kkk "], k)                                      # les yeux vides
    else:
        D.motif(96, 50, 39, ["  kkkkk    kkkk ",
                             " kwwwwwk  kwwwwk",
                             " kwwiiik  kwiiik",
                             " kwiwjik  kwwjik",
                             " kwijjik  kwijjk",
                             " kwwiiik  kwiiik",
                             "  kkkkk    kkkk "], k)
    D.motif(96, 66, 44, [" s", "ss", "n "], k)                                             # le petit nez
    D.motif(96, 49, 46, ["ccc", " c "], k)                                                 # la joue
    D.motif(96, 67, 46, ["cc"], k)
    if v == 'normale':
        D.motif(96, 56, 49, ["M       M", "MMmmmmmMM", " MlllllM ", "  MMMMM  "], k)
    elif v == 'carte':
        D.motif(96, 56, 48, [" MMMMMMM ", "MmmmmmmmM", "MmmlllmmM", " MmllllM ", "  MMMMM  "], k)
    else:
        D.motif(96, 57, 50, ["MMMMMMM"], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- le sac-bulle de Waze, violet d'Umbra, avec le Climat-Tact dedans
    D.calque('Sac', 'Sac')
    # les trois segments du Climat-Tact qui dépassent, l'étincelle au bout
    for (x0, y0, x1, y1) in ((12.4, 16.0, 8.6, 2.4), (15.4, 16.0, 14.6, 4.4), (17.8, 16.6, 20.4, 7.4)):
        D.trait([(x0, y0), (x1, y1)], 1.3, 'baton')
        D.poly(ellipse_pts(x1, y1, .9, .9, 10), 'bague')
    D.trait([(8.4, 1.6), (6.8, .4)], .6, 'eclair')
    D.trait([(14.6, 3.6), (13.4, 1.6), (15.2, .8)], .6, 'eclair')
    D.trait([(20.8, 6.6), (22.0, 4.4)], .6, 'eclair')
    # la bulle : ronde en haut, la pointe en bas à gauche
    D.poly(ellipse_pts(14.0, 27.0, 9.6, 11.6, 44), 'sac')
    D.poly([(6.0, 33.0), (10.0, 37.2), (5.4, 42.4), (3.2, 41.0), (4.6, 36.6)], 'sac')
    D.poly(ellipse_pts(9.0, 23.0, 2.2, 3.2), 'sac:hi')
    # le bandana pirate violet d'Umbra noué sur la bulle, le nœud qui flotte
    D.poly([(5.0, 21.4), (8.0, 17.2), (13.6, 15.2), (19.4, 16.4), (22.6, 19.6), (20.8, 21.6), (14.4, 19.4),
            (8.6, 21.0), (5.6, 23.6)], 'bandana')
    D.trait([(7.4, 19.6), (13.6, 17.0), (19.6, 18.0)], .5, 'bandana:hi')
    D.poly([(5.6, 21.8), (2.2, 20.6), (2.8, 23.4)], 'bandana')
    D.poly([(5.4, 22.6), (2.6, 25.8), (5.2, 26.2)], 'bandana:shade')
    # les deux roulettes
    for x in (9.0, 17.4):
        D.poly(ellipse_pts(x, 39.0, 2.6, 2.6, 16), 'roue')
        D.poly(ellipse_pts(x, 39.2, .8, .8, 8), 'roue:hi')
    # le visage de la bulle : deux yeux ronds, le grand sourire, les joues
    kk = {'k': 'oeil', 'w': 'blanc', 'm': 'oeil', 'r': 'bouche', 'c': 'joue'}
    D.motif(96, 15, 44, [" kk    kk ",
                         "kkwk  kkwk",
                         "kkkk  kkkk",
                         "kkkk  kkkk",
                         " kk    kk "], kk)
    D.motif(96, 11, 52, ["mm            mm",
                         " mm          mm ",
                         "  mmm      mmm  ",
                         "    mmmmmmmm    "], kk)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.6, 3.4), 'brasB')
    D.poly(ellipse_pts(32.4, 33.6, 2.6, 2.4), 'mancheB')
    D.poly(ellipse_pts(35.0, 41.4, 2.0, 2.0), 'brasB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.6, 4.2), 'jambeB')
    chaussette(D, 30.0, 'chaussetteB')
    basket(D, 30.2, 57.6, 'basketB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.8, 4.4), 'jambeA')
    chaussette(D, 22.6, 'chaussetteA')
    basket(D, 22.4, 57.8, 'basketA')

    # ---- le corps : t-shirt rose, short orange, bretelles du sac
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(26.6, 37.6, 7.2, 7.0), 'tshirt')
    D.poly([(19.6, 31.4), (33.4, 31.0), (34.0, 38.0), (19.4, 38.4)], 'tshirt')
    D.trait([(20.2, 32.4), (21.4, 41.6)], 1.3, 'sac:shade')                             # la bretelle
    D.trait([(25.6, 31.6), (27.4, 33.0), (29.6, 31.4)], .7, 'peau')                      # le col
    D.poly([(19.6, 41.2), (33.6, 40.8), (34.4, 47.6), (27.6, 48.0), (27.0, 45.8), (26.2, 48.0), (19.0, 47.8)],
           'short')
    D.trait([(19.8, 41.6), (33.4, 41.2)], .8, 'short:shade')
    D.trait([(20.4, 41.4), (30.0, 41.0)], .4, 'short:hi')

    # ---- la grosse tête : carré brun de Dora, mèches orange de Nami
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx + .6, cy, 8.8, 8.4, 40), 'tete')
    D.poly([(27.0, 27.0), (34.0, 26.0), (32.6, 29.4), (29.4, 31.0), (26.0, 30.6)], 'tete')     # le menton
    visage(D, v)
    # le carré : le casque de cheveux, la frange droite, la nuque coupée net
    D.poly([(17.4, 30.4), (17.0, 22.0), (18.4, 16.0), (22.0, 12.4), (27.4, 10.8), (32.6, 11.6), (36.2, 14.4),
            (37.4, 18.6), (37.0, 19.4), (26.4, 19.4), (25.4, 22.0), (24.6, 26.6), (24.4, 31.4), (20.4, 31.4)],
           'cheveux')
    D.trait([(20.0, 15.6), (25.4, 12.6), (30.8, 12.2)], 1.0, 'cheveux:hi')
    for x in (28.0, 31.0, 34.0):                                                         # la frange coupée droite
        D.trait([(x, 15.2), (x, 19.0)], .45, 'cheveux:shade')
    for pts in ([(19.6, 19.4), (19.4, 25.6), (20.6, 30.6)], [(22.8, 15.0), (21.8, 21.2), (22.4, 29.6)]):
        D.trait(pts, .8, 'meche')                                                         # les mèches de Nami
    D.trait([(33.0, 12.6), (35.8, 16.0)], .7, 'meche')
    D.poly(ellipse_pts(24.4, 24.4, 1.4, 1.8), 'tete:shade')                               # l'oreille
    D.poly(ellipse_pts(24.6, 24.4, .7, 1.0, 8), 'tete:deep')

    # ---- Navi, la fée bleue, devant son visage
    D.calque('Fée', 'Fée')
    fx, fy = FEE
    for (ax, ay, rx, ry) in ((-1.8, -2.2, 1.2, .7), (1.8, -2.2, 1.2, .7)):
        D.poly(ellipse_pts(fx + ax, fy + ay, rx, ry, 14), 'aile')
    D.poly(ellipse_pts(fx, fy, 2.2, 2.2, 16), 'fee')
    D.poly(ellipse_pts(fx + .4, fy + .5, 1.5, 1.4, 12), 'fee:shade')
    D.poly(ellipse_pts(fx - .4, fy - .4, 1.1, 1.1, 10), 'fee:hi')
    D.motif(96, int(fx * 2) - 6, int(fy * 2) - 6, ["      w    ", "           ", "w          ",
                                                    "          w", "           ", "           ",
                                                    "           ", "           ", " w         ",
                                                    "           ", "         w "], {'w': 'fee:shade'})

    # ---- le bras proche et la carte qui parle
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.8, 3.6), 'brasA')
    D.poly(ellipse_pts(20.8, 33.6, 2.8, 2.6), 'mancheA')
    D.trait([(19.4, 33.4), (21.6, 31.6)], .5, 'mancheA:hi')
    D.motif(96, 38, 74, [" t ", "tmt", " t "], {'t': 'tatouage', 'm': 'meche'})          # le tatouage de Nami
    # la carte roulée, à demi ouverte, avec sa tête
    D.poly([(11.2, 37.6), (16.6, 37.0), (17.2, 45.4), (11.6, 46.0)], 'carte')
    D.poly(ellipse_pts(11.4, 41.8, 1.3, 4.4, 16), 'carte:shade')                          # le rouleau
    D.poly(ellipse_pts(17.0, 41.2, 1.1, 4.3, 16), 'carte:hi')
    D.motif(96, 29, 87, ["r r", " r ", "r r"], {'r': 'bouche'})                           # la croix du trésor
    kc = {'k': 'oeil', 'w': 'blanc', 'r': 'bouche'}
    D.motif(96, 26, 78, ["wk wk", "kk kk"], kc)
    D.motif(96, 26, 82, ["r   r", " rrr "], kc)
    D.poly(ellipse_pts(17.6, 41.6, 1.9, 1.9), 'brasA')                                     # la main
    return D


PARTIES = ['Sac', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Fée', 'Bras proche']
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
CLE = 'naviraze_b:96x120:normale'
NOM_JS = 'NAVIRAZE_B_HD'
SORTIE = 'naviraze_b-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'carte': 'carte', 'gps': 'gps'})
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
GENOU = 100
TOUT = lambda x, y: True

PIECES = [
    ('sac',           'torse',        U((19.6, 32.0)), 'Sac',             TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((26.6, 44.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.0, 31.6)), 'Tete',            TOUT),
    ('fee',           'torse',        U(FEE),          'Fee',             TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((26.6, 44.0)))
# sa traînée : le rose de son t-shirt
FANTOME = {'couleur': '#ff8cc0', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete'), ('Sac', 'sac')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'sac') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


def vivant(nom, t):
    """Le sac qui ballotte sur son dos."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('course'): return {'sac': -4 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'sac': 8}
    if nom == 'etourdi': return {'sac': 10 * s}
    return {}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def marche(i):
    """L'image i (sur 8) de la marche sur place : un genou haut, puis
    l'autre ; la carte qui bat la mesure, l'autre bras en balancier ; le sac
    qui rebondit à chaque pas, la fée qui virevolte."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    c = math.cos(2 * math.pi * t)
    hp, hl = max(0, s), max(0, -s)                         # quel genou monte
    q = {'cuisse_p': -50 * hp, 'tibia_p': 70 * hp, 'cuisse_l': -46 * hl, 'tibia_l': 64 * hl,
         'tete': 4 * s, 'torse': -2 * s, 'sac': -6 * abs(s)}
    return P(q, bras('p', RP[0] - 50 * hl + 10 * hp, RP[1] - 80 * hl), bras('l', RL[0] - 40 * hp, RL[1] - 60 * hp),
             y=-1.2 * abs(s), rot=2 * s, decal={'fee': (2 * c, 1.5 * s), 'sac': (0, -1.0 * abs(s))})


ATTENTE = [(i / 8, marche(i)) for i in range(8)]

# Le lancer : un petit saut, le bras par-dessus la tête, le sac qui suit.
LANCER = [
    (0, P({'torse': -12, 'tete': -8, 'sac': 10, 'cuisse_p': -30, 'tibia_p': 40, 'cuisse_l': 10},
          bras('l', -130, -150, -12), bras('p', 60, -20, -12), rot=-6, x=-2, y=1)),
    (.3, P({'torse': 16, 'tete': 10, 'sac': -14, 'cuisse_p': -40, 'tibia_p': 50, 'cuisse_l': 26, 'tibia_l': 30},
           bras('l', 20, 30, 18), bras('p', 150, 120, 18), rot=8, x=3, y=-3, decal={'sac': (-1, 0)})),
    (.62, P({'torse': 10, 'tete': 6, 'sac': -8, 'cuisse_p': -20, 'tibia_p': 20, 'cuisse_l': 14, 'tibia_l': 10},
            bras('l', 50, 70, 12), bras('p', 140, 120, 12), rot=5, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : le sac grimpe et se penche par-dessus sa tête pour lire la route.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -6, 'sac': 24, 'cuisse_p': -16, 'tibia_p': 24, 'cuisse_l': 10, 'tibia_l': 14},
          bras('l', 30, -20, -4), bras('p', 60, -10, -4), rot=-2, y=2, sx=1.04, sy=.96,
          decal={'sac': (3, -11), 'fee': (-2, -2)})),
]

# Le dash : elle file à petits pas, penchée, le sac qui ballotte.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -20, 'tibia_p': 30}, bras('l', 120, 90, 6), bras('p', 130, 100, 6), y=2,
          sx=1.06, sy=.94)),
    (.25, P({'torse': 12, 'tete': -6, 'sac': -14, 'cuisse_p': -60, 'tibia_p': 70, 'cuisse_l': 40, 'tibia_l': 40},
            bras('l', 150, 120, 16), bras('p', 30, -30, 16), rot=12, x=4, y=-2, decal={'fee': (-5, 1)})),
    (.6, P({'torse': 10, 'tete': -4, 'sac': -10, 'cuisse_p': 30, 'tibia_p': 40, 'cuisse_l': -50, 'tibia_l': 60},
           bras('l', 40, -10, 14), bras('p', 150, 120, 14), rot=10, x=5, decal={'fee': (-4, 1)})),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.7, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3)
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
ANIMS['attente']['tete'] = [(0, 'normale'), (.25, 'carte'), (.5, 'normale'), (.75, 'gps')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale'), (.25, 'carte'), (.5, 'normale'), (.75, 'gps')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'carte')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'gps')]
ANIMS['dash']['tete'] = [(0, 'carte')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
