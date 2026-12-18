# -*- coding: utf-8 -*-
# MAJIN REMINGO HD — PROPOSITION B « la boule gourmande » (18/12/2026).
# Chapitre 9, le cuistot de l'Hydre d'Umbra. APERÇU SEULEMENT : pas
# enregistré dans persos-hd.js, pas exporté. Création originale en parodie :
#   - KIRBY d'abord : une ÉNORME boule rose sans cou, les grands yeux ovales
#     noirs à reflet bleu, les joues roses, les petits bras-moignons, les
#     gros pieds rouges ; la bouche qui s'ouvre en grand pour aspirer ;
#   - MAJIN BOO : les sourcils méchants et le sourire en croissant, l'antenne,
#     la ceinture noire à boucle d'or, le bas de la boule en pantalon blanc
#     bouffant ;
#   - le CUISTOT DINGO : la petite toque de travers, le tablier de bistrot à
#     carreaux bleus noué à la ceinture, la tache de sauce ;
#   - RÉMY : CACHÉ SOUS LA TOQUE, soulevée d'un cran : on voit ses yeux, sa
#     truffe et ses pattes qui tirent sur l'antenne (la scène des cheveux),
#     le bout de l'antenne ressort par le côté de la toque.
# RETENUE le 18/12 par le joueur, AVEC le gilet violet de Boo de la
# proposition A (liseré d'or) enfilé sur la boule, ouvert devant (on voit le
# visage, la ceinture, le tablier). En jeu : 1,5 fois Léon ; il gonfle à
# chaque coup reçu puis éclate en bonbons à la fin ; le rat reste du décor.
# Parti pris : une silhouette RONDE et LARGE, plus basse que A, tout est dans
# la boule ; palette rose bonbon, rouge, bleu ciel.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60). Le visage est sur la
# boule : la boule est la pièce « torse », tirée du calque « Tête ».
# Trois visages : « normale » (sourire méchant), « mache » (il mâche, les
# yeux plissés de plaisir, les joues pleines) et « aspire » (la gueule
# grande ouverte de Kirby).
# Ses gestes :
#   - à l'attente il REBONDIT sur place en mâchant (la boule s'écrase et
#     s'étire), les moignons qui battent, la toque qui se soulève quand le
#     rat tire ;
#   - le lancer : il se renverse en arrière puis bascule tout entier en
#     avant, le moignon qui jette le plat, la toque qui manque de tomber ;
#   - la charge : il se GONFLE (il grossit), les moignons levés, la gueule
#     ouverte qui aspire ;
#   - le dash : il ROULE en avant, la boule qui tourne.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

ROSE = ('#ffe2f0', '#ffb2d4', '#f58cbc', '#d4639c', '#6c2452')
ROUGE = ('#ff9a9a', '#ea2c40', '#bc1a32', '#7c0c22', '#30040e')
BLANC = ('#ffffff', '#f4f1f8', '#d8d1e2', '#aa9ebe', '#463a5a')
VIOLET = ('#c7a0ff', '#8c52dc', '#6c36b4', '#4a2084', '#1e0a3c')
BLEU = ('#e2f4ff', '#92cdf4', '#62a8dc', '#3a7ab0', '#12304e')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
NOIR = ('#5e5a6a', '#2c2934', '#211e28', '#16141c', '#06050a')
RAT = ('#d6d8e4', '#9a9cb2', '#787a92', '#55566c', '#1e1e2c')

MAT = {
    'brasB': ton(*ROSE, seuils=(.3, .6, .86), groupe='brasB'),
    'piedB': ton(*ROUGE, seuils=(.3, .62, .88), groupe='piedB'),
    'piedA': ton(*ROUGE, seuils=(.28, .6, .86), groupe='piedA'),
    'boule': ton(*ROSE, seuils=(.2, .54, .84), groupe='boule'),
    'pantalon': ton(*BLANC, seuils=(.24, .56, .84), groupe='pantalon'),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'or': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'gilet': ton(*VIOLET, seuils=(.26, .58, .86), groupe='gilet'),
    'tablier': ton(*BLEU, seuils=(.26, .58, .86), groupe='tablier'),
    'sauce': ton(*ROUGE, separe=False),
    'toque': ton(*BLANC, seuils=(.24, .56, .84), groupe='toque'),
    'ombre': ton(NOIR[1], NOIR[3], NOIR[3], NOIR[4], NOIR[4], separe=False),
    'antenne': ton(*ROSE, seuils=(.3, .6, .86), groupe='antenne'),
    'rat': ton(*RAT, seuils=(.28, .6, .86), groupe='rat'),
    'museau': ton('#ffb0c8', '#ff6a96', '#f04a7e', '#c8305e', '#5a0a24', separe=False),
    'joue': ton('#ffb0c8', '#ff6a96', '#f04a7e', '#c8305e', '#5a0a24', separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'langue': ton(*ROUGE, separe=False),
    'brasA': ton(*ROSE, seuils=(.28, .6, .86), groupe='brasA'),
}

POSES = {'normale': dict(visage='normale'), 'mache': dict(visage='mache'), 'aspire': dict(visage='aspire')}

# les moignons : épaule -> bout (un seul tenant)
BRAS = {'B': [(37.4, 32.4), (41.4, 36.6)], 'A': [(10.8, 33.0), (6.8, 37.4)]}
PIEDS = {'B': (31.2, 57.0), 'A': (17.4, 57.4)}
BOULE = (24.0, 36.6, 16.6)


def tache(D, cx, cy, rx, ry, m):
    """Une ellipse posée en retouche (en unités) : elle ne coupe pas le modelé
    de la boule, qui reste rond derrière les joues et la gueule."""
    pts = []
    for y in range(int((cy - ry) * 2) - 1, int((cy + ry) * 2) + 2):
        for x in range(int((cx - rx) * 2) - 1, int((cx + rx) * 2) + 2):
            u, w = (x + .5) / 2, (y + .5) / 2
            if ((u - cx) / rx) ** 2 + ((w - cy) / ry) ** 2 <= 1: pts.append((x, y, m))
    D.px(96, pts, sur=('boule', 'gueule', 'langue', 'blanc', 'joue', 'oeil'))


def visage(D, v):
    """Le visage sur la boule, en pixels du 96 x 120, tourné vers la droite."""
    k = {'k': 'oeil', 'w': 'blanc', 'u': 'tablier', 'U': 'tablier:shade', 'b': 'boule:deep', 'r': 'gueule',
         't': 'blanc', 'l': 'langue', 'c': 'joue', 'C': 'joue:hi', 's': 'boule:shade'}
    if v == 'mache':
        # les yeux plissés de plaisir, sous les sourcils méchants
        D.motif(96, 49, 47, ["kk                 ",
                             " kkk           kk  ",
                             "   kkkk     kkkk   ",
                             "     kkk   kkk     ",
                             "                   ",
                             "                   ",
                             "                   ",
                             "    kkkkk    kkk   ",
                             "   kk   kk  kk kk  ",
                             "   k     k  k   k  "], k)
    elif v == 'aspire':
        D.motif(96, 50, 50, ["kkk          kk ",
                             "   kkk     kkk  ",
                             "      kk  kk    ",
                             "   kkk     kkk  ",
                             "kkk          kk "], k)
    else:
        # les grands yeux ovales de Kirby, reflet blanc, fond bleu ; les
        # sourcils méchants de Boo par-dessus
        D.motif(96, 49, 47, ["kk                 ",
                             " kkk           kk  ",
                             "   kkkk     kkkk   ",
                             "     kkk   kkk     ",
                             "                   ",
                             "    kkkkk    kkk   ",
                             "   kkwwkkk  kkwkk  ",
                             "   kwwwkkk  kwwkk  ",
                             "   kwwwkkk  kwwkk  ",
                             "   kkwkkkk  kkkkk  ",
                             "   kkkkkkk  kkkkk  ",
                             "   kkkkkkk  kkkkk  ",
                             "   kkkkkkk  kkkkk  ",
                             "   kkkkkkk  kkkkk  ",
                             "   kuuuuuk  kuuuk  ",
                             "   kuUUUuk  kuUuk  ",
                             "   kUUUUUk  kUUUk  ",
                             "    kUUUk    kUk   ",
                             "     kkk     kk    "], k)
    if v == 'normale':
        D.motif(96, 52, 67, ["b               b",
                             "bb             bb",
                             " brtktktktktktrb ",
                             "   rrrrrrrrrrr   ",
                             "     rrllllr     ",
                             "       bbb       "], k)
        D.motif(96, 43, 64, [" ccc ", "cCccc", " ccc "], k)
        D.motif(96, 70, 64, [" cc", "ccc", " cc"], k)
    elif v == 'mache':
        tache(D, 23.0, 33.6, 3.8, 2.8, 'joue:base')                                          # les joues pleines
        tache(D, 22.2, 32.8, 1.2, .8, 'joue:hi')
        tache(D, 35.6, 33.2, 1.8, 2.4, 'joue:base')
        D.motif(96, 56, 69, [" bbb  bbb", "b   bb   "], k)
        D.motif(96, 72, 70, ["s", " ", "s "], k)
    else:
        # la gueule de Kirby qui aspire tout : un grand trou rond
        tache(D, 29.6, 35.8, 5.4, 5.8, 'boule:deep')
        tache(D, 29.6, 35.8, 5.0, 5.4, 'gueule:base')
        tache(D, 29.4, 38.8, 3.2, 1.8, 'langue:base')
        tache(D, 29.0, 37.9, 1.6, .7, 'langue:hi')
        tache(D, 29.6, 31.6, 3.6, .5, 'blanc:base')
        tache(D, 21.6, 33.2, 2.6, 2.0, 'joue:base')


def damier(u, v):
    """Les carreaux du tablier de bistrot."""
    return 'tablier:hi' if (int(u / 1.6) + int(v / 1.6)) % 2 else 'tablier'


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    D.trait(BRAS['B'], 5.4, 'brasB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    x, y = PIEDS['B']
    D.poly(ellipse_pts(x, y, 6.2, 3.2), 'piedB')
    D.rect(x - 6.0, y + 1.6, x + 6.0, y + 3.0, 'piedB:deep')
    D.calque('Jambe proche', 'Jambe proche')
    x, y = PIEDS['A']
    D.poly(ellipse_pts(x, y, 6.6, 3.3), 'piedA')
    D.rect(x - 6.4, y + 1.6, x + 6.4, y + 2.8, 'piedA:deep')
    D.poly(ellipse_pts(x - 2.4, y - 1.6, 2.2, .9), 'piedA:hi')

    # ---- la boule : Kirby en haut, le pantalon de Boo en bas, la ceinture,
    #      le tablier de bistrot
    D.calque('Tête', 'Tête')
    cx, cy, R = BOULE
    D.poly(ellipse_pts(cx, cy, R, R, 40), 'boule')
    D.trait([(cx - 13.0, cy - 2.0), (cx - 11.4, cy - 7.4), (cx - 7.6, cy - 11.4)], 1.4, 'boule:hi')
    # le gilet violet de Boo, liseré d'or, enfilé sur la boule (18/12, son
    # choix : B avec le gilet de A) ; ouvert devant, on voit le visage, la
    # ceinture et le tablier ; un pan étroit dépasse de l'autre côté
    def bord(v, pts):
        for (u0, v0), (u1, v1) in zip(pts, pts[1:]):
            if v0 <= v <= v1: return u0 + (u1 - u0) * (v - v0) / (v1 - v0 or 1)
        return pts[-1][0] if v > pts[-1][1] else pts[0][0]
    OUVERT = [(19.6, 26.2), (18.4, 31.0), (18.4, 37.0), (19.4, 42.4)]
    PAN = [(38.8, 30.4), (38.0, 34.0), (37.8, 38.6), (38.2, 42.4)]
    COL = lambda u: 26.2 + (19.6 - u) * .52              # le haut du gilet, en biais sur l'épaule
    def gilet(u, v):
        if v > 42.4: return None
        if u < bord(v, OUVERT) and v > COL(u): return 'gilet'
        if u > bord(v, PAN) and v > 30.4: return 'gilet'
        return None
    D.poly(ellipse_pts(cx, cy, R, R, 40), gilet)
    D.poly(ellipse_pts(11.8, 33.0, 1.4, 2.8), 'gilet:hi')
    D.trait(OUVERT, .9, 'or')                                                              # le liseré d'or
    D.trait([(19.6, 26.2), (8.6, 31.9)], .7, 'or')
    D.trait(PAN, .8, 'or')
    bas = [(px_, max(py_, 43.4)) for px_, py_ in ellipse_pts(cx, 47.6, 16.8, 7.0, 40)]
    D.poly(bas, 'pantalon')
    for xx in (12.0, 17.4, 30.6, 36.0):
        D.trait([(xx, 45.4), (xx + (1 if xx > cx else -1), 52.4)], .45, 'pantalon:shade')
    D.trait([(7.4, 43.4), (40.6, 43.2)], 2.4, 'ceinture')
    D.trait([(8.4, 42.4), (24.0, 42.2)], .4, 'ceinture:hi')
    D.poly([(22.0, 44.0), (37.6, 43.6), (37.4, 50.2), (34.0, 52.6), (23.4, 53.0)], damier)
    D.trait([(22.4, 52.6), (34.2, 52.4)], .5, 'tablier:shade')
    D.poly(ellipse_pts(28.0, 47.4, 1.4, 1.0), 'sauce')
    D.trait([(28.2, 48.0), (28.4, 49.8)], .6, 'sauce')
    D.poly(ellipse_pts(31.6, 43.3, 2.2, 1.8, 16), 'or')                                    # la boucle ronde
    D.poly(ellipse_pts(31.6, 43.3, 1.0, .8, 12), 'ceinture')
    D.trait([(23.0, 44.2), (21.2, 48.6)], .7, 'tablier:shade')                            # le nœud qui pend
    visage(D, v)

    # ---- la petite toque de travers, soulevée par le rat caché dessous,
    #      le bout de l'antenne qui ressort par le côté
    D.calque('Toque', 'Toque')
    T = rotation((22.0, 20.0), -15)
    tp = lambda pts: [T(p) for p in pts]
    D.poly(tp([(21.0, 17.6), (29.0, 17.2), (29.4, 21.6), (21.0, 22.4)]), 'ombre')          # le noir sous la toque
    D.trait(tp([(25.6, 24.0), (26.2, 22.0)]), .9, 'antenne')                               # l'antenne qu'il tire
    D.poly(tp(ellipse_pts(26.8, 20.2, 3.0, 2.1)), 'rat')                                   # la tête du rat
    D.poly(tp(ellipse_pts(24.4, 18.6, 1.6, 1.6, 12)), 'rat')                               # l'oreille
    D.poly(tp(ellipse_pts(24.4, 18.8, .8, .8, 8)), 'museau')
    D.poly(tp([(28.8, 19.0), (32.2, 20.6), (29.0, 21.8)]), 'rat')                          # le museau qui dépasse
    D.poly(tp(ellipse_pts(32.2, 20.6, .7, .7, 8)), 'museau')
    D.poly(tp(ellipse_pts(27.4, 22.4, .9, .7, 8)), 'museau')                               # les pattes
    D.poly(tp(ellipse_pts(25.2, 22.6, .9, .7, 8)), 'museau')
    for (tx, ty, rx, ry) in ((17.4, 13.0, 3.8, 3.2), (22.0, 11.2, 4.2, 3.8), (26.4, 13.0, 3.6, 3.0)):
        D.poly(tp(ellipse_pts(tx, ty, rx, ry)), 'toque')
    D.poly(tp([(14.6, 13.0), (29.0, 13.0), (29.0, 15.2), (14.6, 15.2)]), 'toque')
    D.poly(tp([(14.6, 14.6), (29.4, 14.4), (29.2, 18.0), (14.8, 18.4)]), 'toque')         # le bandeau
    D.trait(tp([(14.8, 15.0), (29.2, 14.8)]), .5, 'toque:deep')
    for xx in (17.6, 20.8, 24.0, 27.2):
        D.trait(tp([(xx, 15.6), (xx, 17.6)]), .4, 'toque:shade')
    D.poly(tp(ellipse_pts(20.4, 9.8, 1.8, 1.0)), 'toque:hi')
    # le bout de l'antenne, qui ressort par le côté de la toque et boucle
    D.trait(tp([(28.4, 12.4), (31.4, 10.6), (33.6, 11.4), (33.8, 13.6)]), 1.6, 'antenne')
    D.poly(tp(ellipse_pts(33.2, 14.6, 1.3, 1.3, 12)), 'antenne')
    D.trait(tp([(29.0, 11.8), (31.2, 10.8)]), .4, 'antenne:hi')
    # l'œil du rat qui brille dans le noir, les moustaches
    ex, ey = T((28.0, 19.6))
    D.motif(96, int(ex * 2), int(ey * 2), ["kw", "kk"], {'k': 'oeil', 'w': 'blanc'})
    wx, wy = T((31.4, 21.4))
    D.motif(96, int(wx * 2), int(wy * 2), ["ss  ", "  ss"], {'s': 'rat:hi'})

    D.calque('Bras proche', 'Bras proche')
    D.trait(BRAS['A'], 5.6, 'brasA')
    D.trait([(9.6, 33.6), (7.4, 36.2)], .6, 'brasA:hi')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Tête', 'Toque', 'Bras proche']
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
CLE = 'majin_remingo_b:96x120:normale'
NOM_JS = 'MAJIN_REMINGO_B_HD'
SORTIE = 'majin_remingo_b-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'torse'           # le visage est sur la boule
REDRESSER = {}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'mache': 'mache', 'aspire': 'aspire'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1])
EP_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1])
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   TOUT),
    ('cuisse_l',      'bassin',       U((PIEDS['B'][0] - 1, 53.6)), 'Jambe lointaine', TOUT),
    ('cuisse_p',      'bassin',       U((PIEDS['A'][0] + 1, 53.6)), 'Jambe proche',    TOUT),
    ('torse',         'bassin',       U((24.0, 50.0)), 'Tete',            TOUT),
    ('chapeau',       'torse',        U((22.0, 21.0)), 'Toque',           TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     TOUT),
]
RACINE = ('bassin', U((24.0, 50.0)))
# sa traînée : le rose bonbon
FANTOME = {'couleur': '#ffb2d4', 'force': .7, 'opacite': .38}

# un moignon d'un seul tenant : l'avant-bras (absent) suit le haut
_a = lambda a, b: math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
REPOS_BRAS = {'p': (_a(EP_P, MA_P), _a(EP_P, MA_P)), 'l': (_a(EP_L, MA_L), _a(EP_L, MA_L))}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Tête', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith('cuisse') and devant in ('torse', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La toque qui ballotte."""
    if nom.startswith('course'): return {'chapeau': -6 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'chapeau': -14}
    if nom == 'etourdi': return {'chapeau': 12 * math.sin(2 * math.pi * t)}
    return {}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0]), bras('p', RP[0]))


def rebond(i):
    """L'image i (sur 8) du rebond gourmand : la boule s'écrase au sol puis
    s'étire en remontant, les moignons qui battent à contretemps, la toque
    soulevée par le rat qui tire."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    ecrase = max(0, -s)                  # au sol
    monte = max(0, s)                    # en l'air
    return P({'chapeau': -4 * s, 'cuisse_p': 4 * ecrase, 'cuisse_l': -4 * ecrase},
             bras('l', RL[0] - 30 * monte + 10 * ecrase), bras('p', RP[0] + 30 * monte - 10 * ecrase),
             sx=1 + .06 * ecrase - .03 * monte, sy=1 - .06 * ecrase + .04 * monte, y=-1.4 * monte,
             decal={'chapeau': (0, -1.2 * monte)})


ATTENTE = [(i / 8, rebond(i)) for i in range(8)]

# Le lancer : il se renverse en arrière, puis bascule tout entier en avant,
# le moignon qui jette le plat ; la toque manque de tomber.
LANCER = [
    (0, P({'chapeau': 16, 'cuisse_p': 10, 'cuisse_l': 14}, bras('l', -120), bras('p', 200),
          rot=-16, x=-2, sx=.96, sy=1.04, decal={'chapeau': (-1, -1)})),
    (.3, P({'chapeau': -22, 'cuisse_p': -16, 'cuisse_l': -12}, bras('l', -10), bras('p', 150),
           rot=14, x=3, sx=1.06, sy=.95, decal={'chapeau': (1, -2)})),
    (.62, P({'chapeau': -10, 'cuisse_p': -10, 'cuisse_l': -8}, bras('l', 20), bras('p', 140),
            rot=8, x=2, sx=1.03, sy=.98)),
    (1, P({}, *REPOS)),
]

# La charge : il se gonfle (il grossit), les moignons levés, la gueule ouverte.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'chapeau': 10}, bras('l', -60), bras('p', -130), rot=-5, sx=1.14, sy=1.1, y=-1,
          decal={'chapeau': (0, -2)})),
]

# Le dash : il roule en avant, la boule qui tourne sur elle-même.
DASH = [
    (0, P({'cuisse_p': 20, 'cuisse_l': 20}, bras('l', 140), bras('p', 160), y=2, sx=1.1, sy=.9)),
    (.25, P({'cuisse_p': -50, 'cuisse_l': -40, 'chapeau': -20}, bras('l', 170), bras('p', 180),
            rot=50, x=6, y=-2, decal={'chapeau': (-1, 0)})),
    (.6, P({'cuisse_p': -40, 'cuisse_l': -30, 'chapeau': -14}, bras('l', 160), bras('p', 170),
           rot=24, x=6)),
    (1, P({}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', -20), jambes=.6, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, course_rot=4,
                          bras_course=lambda s, corps: (bras('p', 140 + 40 * s, None, corps),
                                                        bras('l', 40 - 40 * s, None, corps)))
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
ANIMS['attente']['tete'] = [(0, 'mache'), (.25, 'normale'), (.5, 'mache'), (.75, 'normale')]
ANIMS['attente_tenir']['tete'] = [(0, 'mache'), (.25, 'normale'), (.5, 'mache'), (.75, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'mache'), (.25, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.35, 'aspire')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_haut', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
