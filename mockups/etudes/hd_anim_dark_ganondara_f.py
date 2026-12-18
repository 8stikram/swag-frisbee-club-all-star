# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE HD — PROPOSITION F « la Cloche noire » (18/12/2026).
# Troisième tour, REFAIT À ZÉRO après « trop fouillis » sur D et E : une
# silhouette forte et simple d'abord, peu de grandes masses, un ou deux signes
# par référence (création originale en parodie, aucun logo).
# APERÇU : pas encore enregistré dans persos-hd.js. Dessin ET fiche
# d'animation complètes (lu par hd_anim.py).
# LA SILHOUETTE : une CLOCHE. Une immense cape noire qui s'évase jusqu'au sol,
# le haut col dressé derrière la tête, la crinière qui jaillit en piques de
# chaque côté. Trois masses : le NOIR (cape, corps, tricorne), le VIOLET (la
# doublure qui cadre les jambes), le VERT (la tête). Le rouge sombre en accent.
#   - le seigneur noir : la grande CAPE à col et le SABRE LASER rouge ;
#   - le roi du désert : la peau VERTE, la carrure ;
#   - le ninja légendaire : la CRINIÈRE hérissée et l'ŒIL ROUGE ;
#   - le pirate des ténèbres : la grosse BARBE et les DENTS qui manquent ;
#   - le capitaine au crochet : le CROCHET et le TRICORNE à plume.
# Deux visages : « normale » (le sourire troué) et « rage » (la gueule ouverte).
# Ses gestes (à lui) :
#   - à l'attente il TANGUE comme sur le pont d'un navire, la cape à contretemps ;
#   - le lancer : le REVERS DE CAPE, le crochet part de l'épaule opposée et
#     balaie tout devant lui ;
#   - la charge : il S'ENVELOPPE dans sa cape, tête basse, seul l'œil rouge dépasse ;
#   - le dash : la FENTE, sabre devant, la cape qui claque derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_anim_dark_ganondara import (ruban, botte_pirate, crochet, sabre_laser, tri_or,
                                    NOIR, CRIN, ROUGE, OR, VIOLET, VIOLET_NOIR, ACIER, SABRE)

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
VERT = ('#c8d4a8', '#8c9a6e', '#6c7a52', '#4a563a', '#1a2010')       # la peau vert-de-gris
DOUBLURE = ('#c88af0', '#7430b0', '#5a2290', '#3e1468', '#16062a')   # le violet de la doublure

MAT = {
    'cape': ton(*NOIR, seuils=(.26, .58, .86), groupe='cape'),
    'doublure': ton(*DOUBLURE, seuils=(.3, .6, .86), groupe='cape'),
    'cheveux': ton(*CRIN, seuils=(.26, .58, .86), groupe='cheveux'),
    'plume': ton(*VIOLET, seuils=(.26, .58, .86), groupe='plume'),
    'brasB': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasB'),
    'gant': ton(*NOIR, seuils=(.3, .62, .88), groupe='gant'),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'sabre': ton(*SABRE, separe=False),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'basque': ton(*ROUGE, seuils=(.24, .56, .84), groupe='basque'),
    'corps': ton(*VIOLET_NOIR, seuils=(.24, .56, .84), groupe='corps'),
    'pan': ton(*NOIR, seuils=(.24, .56, .84), groupe='pan'),
    'or': ton(*OR, separe=False),
    'visage': ton(*VERT, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'roux': ton('#ffb070', '#e0582a', '#b83e18', '#7e2a10', '#2e0e04', separe=False),
    'oeil': ton('#ffb0a0', SABRE[2], SABRE[4], '#0a0808', '#0a0808', separe=False),
    'dent': ton('#ffffff', '#f2eee0', '#cfc8b0', '#8a8270', '#2a2620', separe=False),
    'gueule': ton('#6a2020', '#3a0c10', '#240608', '#140204', '#060000', separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(34.8, 24.2), (37.6, 31.0), (37.6, 37.4)],
        'A': [(15.0, 24.4), (12.4, 31.2), (13.0, 37.6)]}
JAMBE = {'B': [(28.8, 41.4), (30.0, 49.2), (30.6, 55.4)],
         'A': [(21.2, 41.6), (20.2, 49.4), (19.6, 55.6)]}
TETE = (27.6, 14.6)
CROCHET = [(13.0, 38.8), (13.0, 41.8), (13.4, 44.0), (15.4, 45.4), (17.6, 44.4), (18.2, 42.2), (17.2, 40.6)]
SABRE_PTS = {'garde': [(37.6, 35.4), (37.6, 40.8)], 'lame': [(37.6, 41.4), (37.6, 56.6)]}


def tete_pirate(D, cx, cy, rage, cles_en_plus=None):
    """La tête verte : mâchoire carrée, nez busqué, sourcils roux, œil rouge
    à motif, la grosse barbe noire au sourire troué."""
    D.rect(cx - 2.8, cy + 4.0, cx + 3.0, cy + 7.8, 'visage:shade')                       # le cou
    D.poly(ellipse_pts(cx, cy, 6.4, 6.8), 'visage')
    D.poly([(cx - 5.4, cy + 1.0), (cx + 6.4, cy + .6), (cx + 6.0, cy + 6.2), (cx + 2.0, cy + 8.0),
            (cx - 4.4, cy + 6.2)], 'visage')
    D.poly(ellipse_pts(cx - 5.6, cy + 1.0, 1.4, 2.2), 'visage:shade')                     # l'oreille
    D.poly([(cx + 4.0, cy - 1.0), (cx + 7.8, cy + 2.4), (cx + 7.4, cy + 3.8), (cx + 4.6, cy + 3.6)], 'visage')
    D.trait([(cx + 5.2, cy + .4), (cx + 7.4, cy + 2.6)], .5, 'visage:hi')
    D.poly(ellipse_pts(cx - 2.4, cy - 1.8, 2.0, 1.4), 'visage:hi')
    # la grosse barbe noire, des tempes jusque sur la poitrine
    D.poly([(cx - 5.6, cy + 2.4), (cx - 4.8, cy + 6.2), (cx - 5.8, cy + 10.4), (cx - 3.4, cy + 14.6),
            (cx + .4, cy + 15.6), (cx + 4.0, cy + 14.0), (cx + 6.4, cy + 9.4), (cx + 7.0, cy + 4.6),
            (cx + 5.0, cy + 5.4), (cx + 3.4, cy + 4.2), (cx + .6, cy + 4.4), (cx - 2.2, cy + 4.0), (cx - 4.0, cy + 2.4)],
           'barbe')
    for k in range(3):
        D.trait([(cx - 2.6 + 2.8 * k, cy + 8.4), (cx - 3.0 + 3.0 * k, cy + 13.4)], .4, 'barbe:shade')
    D.poly([(cx - 1.4, cy + 4.6), (cx + 2.2, cy + 3.8), (cx + 6.2, cy + 4.6), (cx + 7.6, cy + 6.6),
            (cx + 5.4, cy + 5.8), (cx + 2.0, cy + 5.8), (cx - .4, cy + 6.2)], 'barbe:deep')   # la moustache
    cles = {'k': 'gueule', 'd': 'dent', 'D': 'dent:shade', 'g': 'gueule:hi', 'R': 'oeil:base', 'h': 'oeil:hi',
            'n': 'oeil:deep', 'f': 'roux', 'F': 'roux:shade', 's': 'visage:shade', 'S': 'visage:deep'}
    bx, by = round((cx + .2) * 2), round((cy + 6.4) * 2)
    if rage:
        D.motif(96, bx - 1, by - 1, ["  kkkkkkkk",
                                     " kddkdkddDk",
                                     " kgggggggk",
                                     " kgggggggk",
                                     " kkddkdDkk",
                                     "   kkkkkk"], cles)
    else:
        D.motif(96, bx, by, ["k        k",
                             " kddkdkddk",
                             "  kkkkkkk"], cles)
    # les sourcils roux froncés, les deux yeux rouges à motif
    ex, ey = round((cx + .4) * 2), round((cy - 1.4) * 2)
    D.motif(96, ex - 3, ey - 3, ["ffFF        FFf",
                                 " fffFFF  FFFff",
                                 "     FFFFF"], cles)
    D.motif(96, ex - 2, ey, ["SnnnnS   nnS",
                             "SnRhRn  nhRn",
                             "SnRnRn  nRnS",
                             " SnnS    nS"] if not rage else
                            ["SnnnnS   nnS",
                             "SnhRRn  nRhn",
                             "SnRRRn  nRRS",
                             " SnnS    nS"], cles)


def tricorne(D, dx=0.0, dy=0.0, galon=True):
    """Le tricorne noir, un seul galon d'or, le triangle à l'œil violet."""
    T = lambda pts: [(x + dx, y + dy) for x, y in pts]
    D.poly(T([(18.6, 8.6), (19.8, 3.8), (24.0, 1.8), (30.6, 2.0), (34.6, 4.0), (36.0, 8.4)]), 'chapeau')
    D.poly(T([(14.0, 7.2), (16.8, 8.0), (22.0, 8.6), (28.0, 8.8), (34.0, 8.0), (38.6, 5.0), (40.0, 6.2),
              (37.6, 10.0), (31.0, 11.0), (24.0, 11.0), (17.0, 10.0)]), 'chapeau')
    if galon:
        D.trait(T([(14.2, 7.4), (17.0, 8.2), (22.0, 8.8), (28.0, 9.0), (34.0, 8.2), (38.8, 5.2)]), .55, 'or:base')
    D.trait(T([(20.4, 4.0), (24.0, 2.2), (30.0, 2.4)]), .6, 'chapeau:hi')
    tri_or(D, 29.2 + dx, 4.6 + dy)


def formes(nom='normale'):
    P = POSES[nom]
    rage = P['visage'] == 'rage'
    D = Dessin(MAT)

    # ---- la cloche : l'immense cape noire, évasée jusqu'au sol, doublée de violet
    D.calque('Cape', 'Cape')
    bas = [(44.4, 59.6), (40.0, 58.4), (35.0, 59.6), (30.0, 58.6), (25.0, 59.6), (20.0, 58.6), (15.0, 59.6),
           (10.0, 58.4), (5.0, 59.6), (1.0, 59.4)]
    D.poly([(12.0, 19.4), (37.0, 19.2), (41.4, 30.0), (44.0, 46.0)] + bas + [(3.0, 46.0), (6.4, 30.0)], 'cape')
    D.poly([(10.6, 36.0), (38.6, 36.0), (41.2, 58.6), (35.0, 59.0), (25.0, 59.0), (15.0, 59.0), (6.0, 58.8)],
           'doublure')
    D.trait([(10.4, 37.0), (6.4, 58.0)], .6, 'doublure:hi')
    D.trait([(38.8, 37.0), (41.0, 58.0)], .5, 'doublure:deep')
    D.trait([(7.8, 26.0), (3.6, 50.0)], .7, 'cape:hi')
    # le haut col dressé derrière la tête
    D.poly([(13.6, 21.0), (10.4, 9.6), (14.6, 11.4), (18.4, 19.4)], 'cape')
    D.poly([(31.0, 20.0), (38.6, 9.2), (41.4, 11.6), (37.0, 21.0)], 'cape')
    D.poly([(32.4, 19.6), (38.6, 10.8), (39.6, 11.6), (35.2, 20.2)], 'doublure')

    # ---- la crinière : des piques qui jaillissent derrière la tête et le col
    D.calque('Cheveux', 'Cheveux')
    D.poly([(24.0, 7.4), (17.0, 7.6), (9.6, 5.4), (13.6, 9.6), (4.6, 10.6), (11.0, 13.6), (2.6, 17.0),
            (10.4, 18.6), (4.0, 24.0), (12.0, 22.4), (14.6, 26.0), (18.4, 19.4), (22.4, 16.0)], 'cheveux')
    for (a, b) in (((19.0, 9.4), (9.4, 7.4)), ((18.6, 12.4), (6.0, 11.8)), ((18.4, 15.6), (5.4, 17.4))):
        D.trait([a, b], .5, 'cheveux:hi')
    for (a, b) in (((19.6, 14.0), (8.0, 21.6)), ((20.0, 17.0), (13.0, 23.6))):
        D.trait([a, b], .45, 'cheveux:shade')

    D.calque('Plume', 'Plume')
    ruban(D, [(22.4, 4.4), (18.2, 1.8), (13.0, 1.4), (8.8, 3.4), (6.2, 7.0)], (1.6, 3.4, 3.8, 3.0, 1.2), 'plume')

    # ---- le bras lointain : la manche noire, le sabre pointe en bas
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.4, 5.8), 'brasB')
    D.trait([(35.8, 26.2), (37.2, 29.6)], .5, 'brasB:hi')
    D.trait([(34.8, 35.8), (40.6, 35.6)], .9, 'doublure:base')                              # le poignet violet
    D.poly(ellipse_pts(37.6, 38.6, 2.4, 2.2), 'gant')
    D.calque('Sabre', 'Sabre')
    sabre_laser(D, SABRE_PTS['garde'], SABRE_PTS['lame'], 'garde', 'sabre')
    D.poly(ellipse_pts(37.8, 38.8, 1.8, 1.4), 'gant')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (6.6, 5.4), 'jambeB')
    botte_pirate(D, 30.6, 57.8, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.0, 5.8), 'jambeA')
    botte_pirate(D, 19.6, 58.0, 'jambeA')

    # ---- l'accent rouge sombre : deux plaques laquées sous la ceinture
    D.calque('Basques', 'Basques')
    D.poly([(15.8, 40.4), (24.2, 40.6), (23.8, 46.4), (16.2, 47.4)], 'basque')
    D.poly([(30.8, 40.4), (36.2, 40.2), (36.6, 46.4), (31.2, 46.0)], 'basque')
    D.trait([(16.0, 43.6), (24.0, 43.6)], .5, 'basque:deep')
    D.trait([(31.0, 43.4), (36.4, 43.4)], .5, 'basque:deep')
    D.trait([(16.0, 41.0), (24.0, 41.2)], .5, 'basque:hi')

    # ---- le corps : le plastron noir-violet entre les pans de la cape
    D.calque('Corps', 'Corps')
    D.poly([(14.0, 22.0), (36.6, 21.6), (36.4, 41.0), (15.2, 41.2)], 'corps')
    D.poly([(22.0, 22.4), (28.0, 22.0), (28.0, 27.0), (22.6, 28.0)], 'corps:hi')
    D.trait([(21.0, 32.4), (32.0, 32.0)], .5, 'corps:deep')
    # les pans de la cape qui tombent des épaules, bordés de violet
    D.poly([(12.6, 20.6), (19.6, 20.2), (18.6, 30.0), (17.4, 41.4), (13.6, 41.6), (12.8, 30.0)], 'pan')
    D.poly([(32.6, 20.4), (37.6, 20.6), (38.2, 30.0), (37.6, 41.2), (34.2, 41.2), (33.6, 30.0)], 'pan')
    D.trait([(19.4, 20.6), (18.4, 30.0), (17.4, 41.0)], .6, 'doublure:base')
    D.trait([(32.8, 20.6), (33.8, 30.0), (34.4, 41.0)], .6, 'doublure:shade')
    D.poly([(15.0, 38.8), (36.4, 38.4), (36.6, 41.6), (15.0, 42.0)], 'pan:deep')               # la ceinture
    D.rect(25.4, 38.6, 28.8, 41.6, 'or:base')
    D.rect(26.2, 39.4, 28.0, 40.8, 'pan:deep')

    # ---- la tête
    D.calque('Tête', 'Tête')
    tete_pirate(D, *TETE, rage)
    tricorne(D)

    # ---- le bras proche : la manche noire, le poignet violet, le crochet
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.6, 6.0), 'brasA')
    D.trait([(14.2, 27.0), (12.8, 30.4)], .5, 'brasA:hi')
    D.poly([(10.0, 33.8), (16.0, 33.6), (16.0, 37.2), (10.2, 37.4)], 'doublure')
    D.trait([(10.4, 34.2), (15.6, 34.0)], .4, 'doublure:hi')
    crochet(D, CROCHET, 'crochet', 'doublure')
    return D


PARTIES = ['Cape', 'Cheveux', 'Plume', 'Bras lointain', 'Sabre', 'Jambe lointaine', 'Jambe proche',
           'Basques', 'Corps', 'Tête', 'Bras proche']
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
CLE = 'dark_ganondara_f:96x120:normale'
NOM_JS = 'DARK_GANONDARA_F_HD'
SORTIE = 'dark_ganondara_f-hd-anim.donnees.js'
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
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('cape',          'torse',        U((25.0, 20.6)), 'Cape',           TOUT),
    ('cheveux',       'tete',         U((22.0, 10.0)), 'Cheveux',        TOUT),
    ('plume',         'tete',         U((22.4, 4.4)), 'Plume',           TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre',         'bras_l_avant', MA_L,          'Sabre',           TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('basques',       'torse',        U((25.0, 40.6)), 'Basques',         TOUT),
    ('torse',         'bassin',       U((25.6, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.4, 21.4)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 41.0)))
FANTOME = {'couleur': '#7430b0', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = C.angle(*SABRE_PTS['lame'])


def lame(avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise`."""
    return vise - LAME0 - (avant_ecran - RL[1])


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Basques', 'basques'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Cheveux', 'cheveux'), ('Cape', 'cape'), ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'basques', 'cheveux', 'cape') and devant.startswith('bras_p'):
        return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'basques', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom in ('sabre', 'cape') and devant.startswith(('cuisse', 'tibia', 'torse', 'basques')):
        return False
    return True


def vivant(nom, t):
    """La cape lourde qui balance, la crinière et la plume qui flottent."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cape': -3 * s, 'cheveux': 2 * s, 'plume': 4 * math.sin(2 * math.pi * t + 1)}
    if nom.startswith('course'): return {'cape': 8 + 3 * math.sin(4 * math.pi * t), 'cheveux': 10, 'plume': 12}
    if nom in ('dash', 'dash_arriere'): return {'cape': 14, 'cheveux': 16, 'plume': 16}
    if nom == 'plongeon': return {'cape': 8, 'cheveux': 12, 'plume': 12}
    if nom == 'etourdi': return {'cape': 4 * s, 'cheveux': 8 * s, 'plume': 10 * s}
    return {'cape': 3, 'cheveux': 4, 'plume': 5}


def P(*morceaux, **champs):
    """Une pose : décalages écrits en pixels du 64x80 (×1,5 ici)."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def tangue(i):
    """L'image i (sur 8) de l'attente : il tangue comme sur un pont, d'une
    jambe sur l'autre, la cape à contretemps ; le crochet suit la houle."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'torse': -2 + 3 * s, 'tete': -2 - 2 * s, 'cuisse_p': -2 - 3 * s, 'tibia_p': 2 + 2 * s,
              'cuisse_l': 2 - 3 * s, 'tibia_l': 1, 'sabre': 0},
             bras('p', RP[0] - 6 * s, RP[1] - 10 * s), bras('l', RL[0] + 3 * s, RL[1] + 4 * s),
             rot=1.5 * s, x=.6 * s)


ATTENTE = [(i / 8, tangue(i)) for i in range(8)]

# Le lancer : le REVERS DE CAPE, du haut de l'épaule opposée jusque devant.
LANCER = [
    (0, P({'torse': -8, 'tete': 2, 'cuisse_p': -4, 'tibia_p': 6, 'cuisse_l': 8, 'cape': -8},
          bras('p', 20, -150, -6), bras('l', RL[0] + 14, RL[1] + 20, -6), rot=-2, x=-1)),
    (.3, P({'torse': 10, 'tete': 4, 'cuisse_p': -20, 'tibia_p': 12, 'cuisse_l': 16, 'tibia_l': 6, 'cape': 12},
           bras('p', -4, 2, 12), bras('l', 120, 130, 12), rot=4, x=3)),
    (.65, P({'torse': 8, 'tete': 2, 'cuisse_p': -18, 'tibia_p': 10, 'cuisse_l': 14, 'tibia_l': 4, 'cape': 9},
            bras('p', 20, 30, 10), bras('l', 112, 120, 10), rot=3, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : il S'ENVELOPPE dans sa cape, tête basse, le crochet sous le menton.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 6, 'tete': 8, 'cuisse_p': -10, 'tibia_p': 14, 'cuisse_l': 8, 'tibia_l': 10, 'cape': 6,
           'sabre': lame(150, 165)}, bras('p', 40, -110, 6), bras('l', 140, 150, 6), y=2, sx=1.03, sy=.96)),
]

# Le dash : la FENTE, sabre devant, la cape qui claque derrière.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': -6, 'tibia_p': 8, 'cuisse_l': 6, 'tibia_l': 4},
          bras('l', 60, 40, 4), bras('p', 120, 100, 4), y=1, sx=1.03, sy=.97)),
    (.25, P({'torse': 10, 'tete': -4, 'cuisse_p': -30, 'tibia_p': 10, 'cuisse_l': 30, 'tibia_l': 10,
             'sabre': lame(4, 6)}, bras('l', 6, 4, 10), bras('p', 150, 140, 10), rot=6, x=6, y=2)),
    (.6, P({'torse': 10, 'tete': -4, 'cuisse_p': -28, 'tibia_p': 10, 'cuisse_l': 28, 'tibia_l': 10,
            'sabre': lame(6, 8)}, bras('l', 8, 6, 10), bras('p', 148, 138, 10), rot=5, x=7, y=2)),
    (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('p', 30, -30), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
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
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.8          # la houle est lente
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'rage')]
ANIMS['dash']['tete'] = [(0, 'rage')]


def disque_dans(nom):
    """Le disque pend au CROCHET."""
    return 'bras_p_avant', U((15.4, 45.2)), 0


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
