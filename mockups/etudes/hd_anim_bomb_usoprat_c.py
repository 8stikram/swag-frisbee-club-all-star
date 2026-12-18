# -*- coding: utf-8 -*-
# BOMB-USOPRAT HD — PROPOSITION C « le petit artificier » (18/12/2026).
# Chapitre 9, le canonnier de l'Hydre d'Umbra (l'arsenal). APERÇU SEULEMENT :
# pas enregistré dans persos-hd.js, pas exporté. Création originale en
# parodie :
#   - BOMBERMAN d'abord : un petit trapu à GROS CASQUE BLANC tout rond,
#     l'ANTENNE à boule rose, le visage pêche aux deux yeux ovales noirs, la
#     combinaison bleue, les bras blancs, les gros gants et la botte roses ;
#   - USOPP : le LONG NEZ qui sort du visage, le BANDANA noué autour du
#     casque (violet d'Umbra), la SALOPETTE brune par-dessus la combinaison,
#     la fronde glissée dans le dos ;
#   - BOB-OMB : la CLÉ dorée plantée dans le dos, et la bombe qu'il tient
#     dans la main est un petit Bob-omb à pieds, mèche allumée ;
#   - JUNKRAT : la JAMBE DE BOIS, et ses CHEVEUX EN FEU qui dépassent sous le
#     casque, derrière.
# Parti pris : la silhouette de jouet (2 têtes et demie), tout dans le
# casque ; palette blanc, bleu, rose, le brun de la salopette et le violet
# du bandana.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale » (le petit sourire), « ment » (les yeux en
# coin, le sourire de menteur) et « cri » (les yeux ronds, la bouche ouverte).
# Ses gestes :
#   - à l'attente il REBONDIT sur place comme un jouet à ressort, la clé qui
#     tourne, l'antenne qui oscille, le Bob-omb qui gigote dans sa main ;
#   - le lancer : un petit saut, le bras qui passe par-dessus le casque ;
#   - la charge : accroupi, il tend le Bob-omb devant lui, mèche qui crépite ;
#   - le dash : il GLISSE en donnant un coup de jambe de bois devant lui
#     (le coup de pied de Bomberman dans les bombes).
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

BLANC = ('#ffffff', '#f2f2f8', '#d2d2e2', '#9e9eba', '#3a3a56')
BLEU = ('#9ac4ff', '#3a6ae0', '#2c52b8', '#1e3a88', '#0a1438')
ROSE = ('#ffd6ea', '#ff7cb8', '#e8589c', '#b03a78', '#4a0a2c')
PECHE = ('#ffe6d4', '#f8c4a4', '#e0a07e', '#b47456', '#4a2418')
PEAU = ('#f0c898', '#c88a58', '#a86c40', '#7c4a28', '#2e1608')
BRUN = ('#d8a070', '#9a6234', '#7c4a22', '#563014', '#1e0e04')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
NOIR = ('#6a6878', '#2c2934', '#211e28', '#16141c', '#06050a')
GRIS = ('#e8e8f0', '#a8a8bc', '#82829a', '#5a5a72', '#1e1e2c')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
FEU = ('#fffbd0', '#ffd23a', '#ff8a1e', '#e0401a', '#5a0e04')
BOIS = ('#f0c890', '#c8884a', '#a0662e', '#6e4218', '#2a1606')

MAT = {
    'cle': ton(*OR, seuils=(.3, .6, .86), groupe='cle'),
    'feu': ton(*FEU, separe=False),
    'brasB': ton(*BLANC, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*ROSE, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*BLANC, seuils=(.3, .62, .88), groupe='jambeB'),
    'bois': ton(*BOIS, seuils=(.3, .62, .88), groupe='jambeB'),
    'ferrure': ton(*GRIS, separe=False),
    'jambeA': ton(*BLANC, seuils=(.26, .58, .86), groupe='jambeA'),
    'botte': ton(*ROSE, seuils=(.28, .6, .86), groupe='jambeA'),
    'combi': ton(*BLEU, seuils=(.24, .56, .84), groupe='combi'),
    'salopette': ton(*BRUN, seuils=(.2, .6, .88), groupe='salopette'),
    'bouton': ton(*OR, separe=False),
    'fronde': ton(*BOIS, separe=False),
    'casque': ton(*BLANC, seuils=(.2, .52, .82), groupe='casque'),
    'bandana': ton(*VIOLET, seuils=(.26, .58, .86), groupe='bandana'),
    'visage': ton(*PECHE, seuils=(.26, .58, .86), groupe='visage'),
    'nez': ton(*PEAU, seuils=(.3, .62, .88), groupe='nez'),
    'antenne': ton(*GRIS, separe=False),
    'boule': ton(*ROSE, seuils=(.3, .62, .88), groupe='boule'),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'gueule': ton('#ff8a8a', '#8a2030', '#6a1420', '#4a0a14', '#1a0004', separe=False),
    'bombe': ton(*NOIR, seuils=(.3, .62, .88), groupe='bombe'),
    'brasA': ton(*BLANC, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*ROSE, seuils=(.28, .6, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'ment': dict(visage='ment'), 'cri': dict(visage='cri')}

BRAS = {'B': [(30.8, 32.6), (34.0, 36.6), (34.6, 40.6)],
        'A': [(19.8, 32.8), (16.8, 36.6), (16.4, 40.6)]}
JAMBE = {'B': [(28.4, 43.6), (29.0, 49.4), (29.6, 58.8)],
         'A': [(22.2, 43.8), (21.8, 49.6), (21.6, 55.2)]}
TETE = (25.6, 20.6)
BOB = (13.4, 42.6)


def gant(D, x, y, m, k=1.0):
    """Le gros gant rond et rose de Bomberman."""
    D.poly(ellipse_pts(x, y, 2.5 * k, 2.4 * k), m)
    D.poly(ellipse_pts(x + 1.8 * k, y - 1.2 * k, 1.0 * k, 1.2 * k, 10), m)
    D.trait([(x - 2.3 * k, y - 1.4 * k), (x + 1.0 * k, y - 2.0 * k)], .5, m + ':shade')
    D.poly(ellipse_pts(x - .8, y - .6, .9, .6, 8), m + ':hi')


def visage(D, v):
    """Le visage pêche de Bomberman, en pixels du 96 x 120 (3/4 droite)."""
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'gueule', 'l': 'gueule:hi', 's': 'visage:shade', 'b': 'visage:deep',
         't': 'blanc'}
    if v == 'ment':
        D.motif(96, 55, 39, ["kkk    kkk",
                             " kkk    kkk",
                             "  kk     kk"], k)
    elif v == 'cri':
        D.motif(96, 54, 34, [" kkk    kkk ",
                             "kkkkk  kkkkk",
                             "kkwkk  kkwkk",
                             "kkkkk  kkkkk",
                             "kkkkk  kkkkk",
                             "kkkkk  kkkkk",
                             "kkkkk  kkkkk",
                             " kkk    kkk "], k)
    else:
        # les deux yeux ovales noirs de Bomberman, un reflet chacun
        D.motif(96, 55, 34, [" kk    kk ",
                             "kkkk  kkkk",
                             "kwkk  kwkk",
                             "kkkk  kkkk",
                             "kkkk  kkkk",
                             "kkkk  kkkk",
                             "kkkk  kkkk",
                             " kk    kk "], k)
    if v == 'cri':
        D.motif(96, 57, 47, [" rrrrr ", "rrlllrr", "rrlllrr", " rrrrr "], k)
    elif v == 'ment':
        D.motif(96, 57, 47, ["b     b", " bbbbb ", "       "], k)
    else:
        D.motif(96, 56, 47, ["b       b", " brtttrb ", "  rrrrr  "], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- la clé de Bob-omb dans le dos, les cheveux en feu sous le casque
    D.calque('Clé', 'Clé')
    D.rect(9.4, 35.4, 15.0, 37.2, 'cle')
    D.poly(ellipse_pts(7.8, 32.8, 2.2, 2.6), 'cle')
    D.poly(ellipse_pts(7.8, 39.8, 2.2, 2.6), 'cle')
    D.rect(6.8, 33.6, 8.8, 39.0, 'cle')
    D.poly(ellipse_pts(7.8, 32.8, .9, 1.1, 8), 'cle:deep')
    D.poly(ellipse_pts(7.8, 39.8, .9, 1.1, 8), 'cle:deep')
    D.trait([(9.8, 35.8), (14.6, 35.8)], .4, 'cle:hi')
    D.trait([(14.6, 43.0), (12.8, 38.6)], .9, 'fronde')                                   # la fronde dans le dos
    D.trait([(12.8, 38.6), (11.0, 36.4)], .8, 'fronde')
    D.trait([(12.8, 38.6), (14.0, 36.0)], .8, 'fronde')
    D.trait([(11.0, 36.4), (12.6, 37.8), (14.0, 36.0)], .3, 'gantA')
    D.calque('Flammes', 'Flammes')
    D.poly([(17.4, 21.0), (12.2, 20.6), (14.2, 23.0), (9.6, 24.4), (13.6, 26.0), (10.0, 29.0), (15.0, 28.6),
            (13.8, 31.6), (18.8, 29.0)], 'feu')
    D.poly([(17.0, 22.6), (14.4, 23.4), (16.0, 25.0), (13.6, 27.4), (17.4, 27.2)], 'feu:hi')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.0, 2.8), 'brasB')
    gant(D, 34.8, 41.4, 'gantB', .92)

    # ---- la jambe lointaine : la jambe de bois de Junkrat
    D.calque('Jambe lointaine', 'Jambe lointaine')
    D.trait([JAMBE['B'][0], JAMBE['B'][1]], 4.0, 'jambeB')
    D.rect(27.0, 48.4, 31.2, 50.4, 'ferrure')
    D.trait([JAMBE['B'][1], JAMBE['B'][2]], 1.9, 'bois')
    D.trait([(28.6, 50.8), (29.0, 57.6)], .4, 'bois:hi')
    D.rect(28.4, 58.0, 30.8, 60.0, 'ferrure:shade')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.6, 4.2), 'jambeA')
    D.poly(ellipse_pts(22.6, 57.0, 4.6, 3.2), 'botte')                                    # la grosse botte rose
    D.rect(18.2, 57.6, 27.2, 60.0, 'botte:deep')
    D.poly(ellipse_pts(21.0, 55.6, 1.6, .8), 'botte:hi')

    # ---- le corps : combinaison bleue, salopette brune par-dessus
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.4, 37.6, 7.0, 7.0), 'combi')
    D.poly([(18.6, 36.6), (32.2, 36.2), (32.8, 45.6), (25.8, 46.0), (25.2, 44.0), (24.6, 46.0), (18.0, 45.8)],
           'salopette')
    D.poly([(20.8, 33.2), (30.0, 32.8), (30.4, 37.0), (20.6, 37.2)], 'salopette')         # la bavette
    D.trait([(21.0, 33.6), (20.4, 30.6)], .9, 'salopette')
    D.trait([(29.8, 33.2), (30.6, 30.4)], .9, 'salopette')
    D.poly(ellipse_pts(21.6, 34.0, .6, .6, 8), 'bouton')
    D.poly(ellipse_pts(29.2, 33.6, .6, .6, 8), 'bouton')
    D.rect(23.0, 38.6, 28.4, 40.4, 'salopette:deep')                                      # la ceinture de Bomberman
    D.rect(24.8, 38.2, 26.8, 40.8, 'bouton')

    # ---- le gros casque blanc, le bandana d'Usopp, le visage, le nez
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 10.6, 9.8, 48), 'casque')
    D.poly(ellipse_pts(cx - 5.2, cy - 5.0, 3.0, 2.0), 'casque:hi')
    # le visage pêche, en ovale aplati sur l'avant du casque
    D.poly(ellipse_pts(30.8, 22.2, 5.6, 5.6, 32), 'visage')
    D.poly(ellipse_pts(29.0, 19.2, 2.0, 1.2), 'visage:hi')
    visage(D, v)
    # le bandana violet d'Umbra, noué derrière, les pans qui pendent
    D.poly([(15.6, 17.4), (18.4, 12.6), (24.0, 10.8), (30.6, 11.4), (34.4, 14.0), (32.6, 15.2), (26.6, 14.0),
            (20.6, 15.2), (16.4, 20.4)], 'bandana')
    D.trait([(18.4, 14.6), (24.0, 12.4), (30.0, 12.8)], .5, 'bandana:hi')
    D.poly([(16.0, 17.8), (11.6, 16.4), (12.4, 19.6)], 'bandana')
    D.poly([(15.8, 19.2), (12.8, 23.0), (15.6, 23.0)], 'bandana:shade')
    # le long nez d'Usopp
    D.poly([(33.6, 22.6), (43.4, 23.0), (44.0, 24.0), (43.2, 25.0), (33.8, 25.6)], 'nez')
    D.trait([(34.4, 23.2), (42.0, 23.6)], .4, 'nez:hi')

    # ---- l'antenne et sa boule rose
    D.calque('Antenne', 'Antenne')
    D.trait([(24.4, 11.2), (24.0, 6.4)], .8, 'antenne')
    D.poly(ellipse_pts(23.8, 4.4, 2.6, 2.6, 18), 'boule')
    D.poly(ellipse_pts(23.0, 3.6, .9, .8, 8), 'boule:hi')

    # ---- le Bob-omb tenu dans la main proche, mèche allumée
    D.calque('Bob-omb', 'Bob-omb')
    bx, by = BOB
    D.poly(ellipse_pts(bx, by, 3.4, 3.4, 24), 'bombe')
    D.poly(ellipse_pts(bx - 1.2, by - 1.4, 1.0, .7, 8), 'bombe:hi')
    D.rect(bx - 1.0, by - 4.4, bx + 1.0, by - 3.2, 'ferrure')
    D.trait([(bx, by - 4.4), (bx - .8, by - 6.0)], .5, 'antenne')
    D.poly([(bx - 1.6, by - 6.0), (bx - .8, by - 8.6), (bx + .2, by - 6.2)], 'feu')
    D.motif(96, int(bx * 2) - 2, int(by * 2) - 2, ["w w", "w w"], {'w': 'blanc'})          # ses petits yeux
    D.poly(ellipse_pts(bx - 1.8, by + 3.6, 1.4, .8, 8), 'botte')                          # ses petits pieds
    D.poly(ellipse_pts(bx + 1.8, by + 3.6, 1.4, .8, 8), 'botte')

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.2, 3.0), 'brasA')
    D.trait([(19.0, 33.4), (17.2, 36.0)], .5, 'brasA:hi')
    gant(D, 15.8, 41.6, 'gantA')
    return D


PARTIES = ['Clé', 'Flammes', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Antenne',
           'Bob-omb', 'Bras proche']
DEVANT = ('Bras proche', 'Bob-omb')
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
CLE = 'bomb_usoprat_c:96x120:normale'
NOM_JS = 'BOMB_USOPRAT_C_HD'
SORTIE = 'bomb_usoprat_c-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'ment': 'ment', 'cri': 'cri'})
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
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('cle',           'torse',        U((15.0, 36.2)), 'Cle',             TOUT),
    ('flammes',       'tete',         U((18.0, 25.0)), 'Flammes',         TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.4, 43.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((25.4, 30.6)), 'Tete',            TOUT),
    ('antenne',       'tete',         U((24.4, 11.2)), 'Antenne',         TOUT),
    ('bob',           'bras_p_avant', MA_P,           'Bob-omb',         TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.4, 43.0)))
# sa traînée : le rose de ses gants
FANTOME = {'couleur': '#ff7cb8', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete'), ('Clé', 'cle')),
                      lambda n: n.startswith('bras_p') or n == 'bob')


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'cle') and (devant.startswith('bras_p') or devant == 'bob'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut', 'bob'):
        return False
    return True


def vivant(nom, t):
    """L'antenne qui oscille, la clé qui tourne, les flammes qui battent."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('course'):
        return {'antenne': -12 + 8 * math.sin(4 * math.pi * t), 'cle': 40 * s, 'flammes': 8 * s}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'antenne': -24, 'flammes': -10}
    if nom == 'etourdi': return {'antenne': 20 * s, 'cle': 30 * s}
    return {}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def ressort(i):
    """L'image i (sur 8) du rebond de jouet : il s'écrase sur ses jambes,
    décolle, retombe ; la clé tourne d'un cran, l'antenne suit avec retard,
    le Bob-omb gigote dans sa main."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    c = math.cos(2 * math.pi * t)
    ecrase, monte = max(0, -s), max(0, s)
    q = {'cuisse_p': -16 * ecrase, 'tibia_p': 30 * ecrase, 'cuisse_l': -12 * ecrase, 'tibia_l': 22 * ecrase,
         'antenne': 14 * c, 'cle': 45 * t * 8 % 90 - 45, 'bob': 12 * s, 'flammes': 8 * c,
         'tete': 3 * ecrase}
    return P(q, bras('p', RP[0] - 30 * monte, RP[1] - 40 * monte), bras('l', RL[0] - 30 * monte, RL[1] - 50 * monte),
             y=2.2 * ecrase - 2.4 * monte, sx=1 + .05 * ecrase - .02 * monte, sy=1 - .05 * ecrase + .03 * monte)


ATTENTE = [(i / 8, ressort(i)) for i in range(8)]

# Le lancer : un petit saut, le bras qui passe par-dessus le casque.
LANCER = [
    (0, P({'torse': -10, 'tete': -8, 'antenne': 20, 'cuisse_p': -20, 'tibia_p': 30, 'cuisse_l': 10, 'bob': 10},
          bras('l', -140, -160, -10), bras('p', 120, 80, -10), rot=-6, x=-2, y=1)),
    (.3, P({'torse': 14, 'tete': 10, 'antenne': -24, 'cuisse_p': -40, 'tibia_p': 50, 'cuisse_l': 20, 'tibia_l': 30,
            'cle': 60}, bras('l', 10, 10, 16), bras('p', 150, 130, 16), rot=8, x=3, y=-3)),
    (.62, P({'torse': 8, 'tete': 6, 'antenne': -10, 'cuisse_p': -20, 'tibia_p': 20, 'cuisse_l': 10, 'tibia_l': 10},
            bras('l', 40, 60, 10), bras('p', 140, 120, 10), rot=5, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : accroupi, il tend le Bob-omb devant lui, la mèche qui crépite.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -6, 'antenne': 16, 'cuisse_p': -30, 'tibia_p': 50, 'cuisse_l': -16, 'tibia_l': 36,
           'bob': -20}, bras('l', 30, -10, -4), bras('p', 30, -30, -4), rot=-2, y=4, sx=1.04, sy=.96)),
]

# Le dash : il glisse en donnant un coup de jambe de bois devant lui.
DASH = [
    (0, P({'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': 10}, bras('l', 120, 100), bras('p', 130, 110), y=2,
          sx=1.06, sy=.94)),
    (.25, P({'torse': -6, 'tete': -6, 'antenne': -30, 'cuisse_l': -80, 'tibia_l': 0, 'cuisse_p': 20, 'tibia_p': 30,
             'cle': 90}, bras('l', -150, -160, -14), bras('p', 170, 175, -14), rot=-14, x=4, y=1)),
    (.6, P({'torse': -4, 'tete': -4, 'antenne': -24, 'cuisse_l': -70, 'tibia_l': 0, 'cuisse_p': 16, 'tibia_p': 24,
            'cle': 140}, bras('l', -140, -150, -12), bras('p', 165, 170, -12), rot=-12, x=5, y=1)),
    (1, P({}, *REPOS, rot=-2, x=2)),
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
ANIMS['attente']['tete'] = [(0, 'normale'), (.5, 'ment')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale'), (.5, 'ment')]
ANIMS['lancer']['tete'] = [(0, 'ment'), (.25, 'cri')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'cri')]
ANIMS['dash']['tete'] = [(0, 'cri')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
