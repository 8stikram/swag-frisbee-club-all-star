# -*- coding: utf-8 -*-
# MIKRATOS HD (17/12/2026) — chapitre 7, « le casino du gratte-ciel ». Le
# BOSS, phase 1 : la fusion (parodie, aucun logo) d'un dieu de la guerre
# spartiate et d'une idole pop virtuelle à couettes turquoise.
# Dessin ET fiche d'animation dans ce même fichier (lu par hd_anim.py, qui
# sort js/render/hd/donnees/mikratos.js).
# Un grand : DESSINÉ en 96 x 120 (repère 48 x 60, sol en y = 60), pas un
# 64 x 80 grossi.
#   - le crâne rasé, la peinture de guerre ROUGE qui descend sur un œil, la
#     barbe courte sombre, la peau pâle de cendre, le torse nu musclé ;
#   - deux TRÈS longues couettes turquoise attachées haut, pinces rouge
#     sombre ;
#   - l'épaulière de bronze d'un seul côté, la sangle en travers du torse ;
#   - les LAMES À CHAÎNES aux deux avant-bras, les chaînes enroulées ;
#   - l'écharpe-jupette sarcelle à la ceinture, le kilt de cuir sombre, les
#     bottes grises sanglées.
# Deux visages : « normale » (le regard noir) et « rugit » (le cri de guerre).
# Ses gestes :
#   - à l'attente il se DANDINE EN RYTHME (l'idole pop), la tête qui
#     bat la mesure, la lame proche qui TOURNOIE au bout de sa chaîne ;
#   - le lancer : le coup de fouet de la chaîne, lame jetée devant ;
#   - la charge : la lame levée au-dessus du crâne, l'autre qui tourne ;
#   - le dash : la ruée penchée, les couettes et les chaînes derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
CENDRE = ('#f4f2ee', '#d0cdcb', '#a5a2a6', '#77737f', '#2e2b36')
CENDRE_LOIN = ('#e2dfdc', '#bdbab9', '#959298', '#6a6672', '#28252e')
BARBE = ('#6c5c54', '#3a2e2a', '#2c221e', '#1e1614', '#0c0808')
TATOU = ('#ff8a70', '#d02a20', '#a81818', '#741010', '#2c0404')
CYAN = ('#c8fff6', '#40d8cc', '#22aeac', '#167e84', '#06363a')
CYAN_LOIN = ('#a6ece4', '#2fb6ae', '#1a8e90', '#11646a', '#062c30')
PINCE = ('#ff6a7a', '#a8142a', '#7c0c1e', '#560814', '#220208')
BRONZE = ('#ffe4a4', '#cc8e3c', '#9c6626', '#6a4014', '#2a1806')
ACIER = ('#f6f8fc', '#aab2be', '#7e8696', '#555b6a', '#1c1e26')
LAME = ('#fff0e0', '#cfc6c2', '#a09594', '#6e6262', '#261e20')
BRAISE = ('#fff6c0', '#ffb030', '#ff6a10', '#c83808', '#4a1002')
CUIR = ('#a07858', '#5a3a26', '#462c1c', '#321e12', '#140a04')
SARCELLE = ('#86f2e0', '#18a296', '#0e7e76', '#085a54', '#022420')
BOTTE = ('#d4d8e0', '#8c929e', '#6c727e', '#4e525e', '#1c1e26')

MAT = {
    'natteB': ton(*CYAN_LOIN, seuils=(.26, .58, .86), groupe='natteB'),
    'brasB': ton(*CENDRE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*CENDRE_LOIN, seuils=(.3, .62, .88), groupe='mainB'),
    'chaineB': ton(*ACIER, separe=False),
    'lameB': ton(*ACIER, seuils=(.3, .6, .86), groupe='lameB'),
    'braise': ton(*BRAISE, separe=False),
    'manche': ton(*CUIR, separe=False),
    'jambeB': ton(*CENDRE_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*BOTTE, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*CENDRE, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*BOTTE, seuils=(.3, .62, .88), groupe='botteA'),
    'semelle': ton(BOTTE[3], BOTTE[3], BOTTE[3], BOTTE[4], BOTTE[4], separe=False),
    'cou': ton(*CENDRE, seuils=(.3, .62, .88), groupe='cou'),
    'torse': ton(*CENDRE, seuils=(.24, .58, .86), groupe='torse'),
    'tatou': ton(*TATOU, separe=False),
    'sangle': ton(*CUIR, seuils=(.3, .62, .9), groupe='sangle'),
    'bronze': ton(*BRONZE, seuils=(.26, .58, .86), groupe='bronze'),
    'kilt': ton(*CUIR, seuils=(.26, .58, .86), groupe='kilt'),
    'echarpe': ton(*SARCELLE, seuils=(.26, .58, .86), groupe='echarpe'),
    'visage': ton(*CENDRE, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*BARBE, seuils=(.3, .6, .86), groupe='barbe'),
    'blanc': ton('#ffffff', '#ffffff', CENDRE[0], CENDRE[2], CENDRE[4], separe=False),
    'iris': ton(BARBE[3], BARBE[4], BARBE[4], BARBE[4], BARBE[4], separe=False),
    'bouche': ton(PINCE[3], PINCE[3], PINCE[4], PINCE[4], PINCE[4], separe=False),
    'pince': ton(*PINCE, seuils=(.3, .6, .86), groupe='pince'),
    'natteA': ton(*CYAN, seuils=(.24, .56, .86), groupe='natteA'),
    'brasA': ton(*CENDRE, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*CENDRE, seuils=(.3, .62, .88), groupe='mainA'),
    'chaineA': ton(*ACIER, separe=False),
    'lameA': ton(*ACIER, seuils=(.3, .6, .86), groupe='lameA'),
}

POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

BRAS = {'B': [(33.8, 24.6), (36.6, 31.6), (36.4, 38.2)],
        'A': [(16.4, 24.8), (13.8, 31.8), (14.6, 38.4)]}
JAMBE = {'B': [(29.0, 41.0), (30.4, 49.0), (30.8, 55.6)],
         'A': [(21.2, 41.2), (20.2, 49.2), (19.6, 55.8)]}


def ruban(D, pts, ws, m, hi=True):
    """Un ruban (une couette) le long de pts, de largeur ws[i] à chaque point."""
    g, d = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1
        nx, ny = -dy / n, dx / n
        g.append((x + nx * ws[i] / 2, y + ny * ws[i] / 2))
        d.append((x - nx * ws[i] / 2, y - ny * ws[i] / 2))
    D.poly(g + d[::-1], m)
    # les mèches : un trait sombre au milieu, un reflet près du bord éclairé
    mil = [((x0 + x1) / 2, (y0 + y1) / 2) for (x0, y0), (x1, y1) in zip(g, d)]
    D.trait(mil[1:-1], .45, m + ':shade')
    if hi:
        D.trait([((2 * x0 + x1) / 3, (2 * y0 + y1) / 3) for (x0, y0), (x1, y1) in zip(g, d)][1:-2], .5, m + ':hi')


def chaine_bras(D, pts, m):
    """La chaîne enroulée autour de l'avant-bras : des spires en travers."""
    (x0, y0), (x1, y1) = pts[1], pts[2]
    for k in range(4):
        t = .18 + .2 * k
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        D.trait([(x - 2.6, y - .9), (x + 2.6, y + .7)], .55, m)
        D.trait([(x - 2.4, y - .2), (x + 2.4, y + 1.3)], .3, m + ':deep')


def botte(D, x, y, m):
    D.poly([(x - 3.4, y - 8.4), (x + 2.8, y - 8.6), (x + 3.0, y - 3.0), (x + 6.2, y - 1.4), (x + 6.6, y + 1.6),
            (x - 3.6, y + 1.6)], m)
    D.rect(x - 3.6, y + .8, x + 6.6, y + 1.6, 'semelle')
    for k in range(3):                                                                 # les sangles
        D.trait([(x - 3.4, y - 7.2 + 2.2 * k), (x + 2.8, y - 6.4 + 2.2 * k)], .45, m + ':deep')
    D.rect(x - 3.6, y - 8.8, x + 3.0, y - 7.8, m + ':shade')                           # le revers
    D.rect(x + 3.6, y - .6, x + 5.8, y + .2, m + ':hi')


def lame(D, pts, m, braise='braise'):
    """Une lame courbe (la pointe en dernier), le fil rougi par la braise."""
    D.poly(pts, m)
    D.trait(pts[:len(pts) // 2 + 1], .6, braise)
    D.trait(pts[len(pts) // 2 + 1:] + [pts[0]], .35, m + ':deep')


def maillons(D, a, b, m, pas=1.3):
    n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / pas))
    for k in range(n + 1):
        x, y = a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n
        D.poly(ellipse_pts(x, y, .75 if k % 2 else .5, .5 if k % 2 else .8, 10), m if k % 2 else m + ':shade')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la couette lointaine : elle part haut derrière le crâne
    D.calque('Natte lointaine', 'Natte lointaine')
    ruban(D, [(28.4, 4.6), (22.0, 3.4), (15.6, 6.4), (10.4, 14.4), (7.0, 25.0), (5.4, 36.0), (6.0, 45.0), (8.0, 51.0)],
          (2.6, 4.4, 5.0, 5.2, 5.0, 4.6, 4.0, 2.4), 'natteB')

    # ---- le bras lointain, sa lame tenue pointe en bas devant
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.0, 5.4), 'brasB')
    D.trait([(34.6, 26.4), (35.6, 29.6)], .5, 'brasB:hi')                               # le biceps
    chaine_bras(D, BRAS['B'], 'chaineB')
    D.poly(ellipse_pts(36.4, 39.2, 2.6, 2.4), 'mainB')
    D.calque('Lame lointaine', 'Lame lointaine')
    D.rect(35.4, 40.2, 37.6, 42.4, 'manche')
    lame(D, [(37.6, 41.0), (40.2, 42.4), (42.4, 45.6), (43.2, 50.2), (41.0, 46.8), (38.6, 44.8), (36.2, 42.6)],
         'lameB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (6.2, 5.2), 'jambeB')
    botte(D, 30.8, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.6, 5.6), 'jambeA')
    D.trait([(19.6, 47.4), (21.6, 48.4)], .5, 'jambeA:shade')                          # le genou
    botte(D, 19.6, 58.0, 'botteA')

    # ---- le corps : torse nu de cendre, la peinture, la sangle, le kilt
    D.calque('Corps', 'Corps')
    D.rect(23.0, 18.4, 29.8, 23.4, 'cou')
    D.poly([(15.0, 23.4), (21.6, 21.4), (30.4, 21.2), (36.0, 23.0), (37.4, 26.4), (35.6, 32.4), (33.4, 40.8),
            (18.6, 41.0), (16.4, 32.6), (14.2, 26.8)], 'torse')
    # les pectoraux : l'ombre portée dessous, le flanc droit dans l'ombre
    D.poly([(18.4, 29.0), (22.6, 30.6), (26.2, 29.2), (26.4, 31.0), (22.6, 32.2), (18.8, 30.8)], 'torse:shade')
    D.poly([(26.8, 29.2), (30.6, 30.4), (34.4, 28.6), (34.2, 30.4), (30.6, 32.0), (26.8, 31.0)], 'torse:shade')
    D.poly([(35.0, 24.6), (37.4, 26.4), (35.6, 32.4), (33.4, 40.8), (31.8, 40.8), (33.8, 32.2), (35.6, 27.0)],
           'torse:shade')
    D.poly([(17.0, 31.0), (18.2, 31.6), (19.4, 40.6), (18.6, 41.0), (16.6, 33.0)], 'torse:shade')
    D.trait([(18.8, 30.8), (22.6, 32.2), (26.2, 31.0)], .45, 'torse:deep')
    D.trait([(26.8, 31.0), (30.6, 32.0), (34.0, 30.4)], .45, 'torse:deep')
    D.poly([(19.6, 25.2), (24.6, 24.2), (26.0, 27.6), (21.0, 28.4)], 'torse:hi')                 # le haut des pecs
    D.poly([(28.2, 24.4), (33.0, 24.8), (33.2, 27.4), (28.8, 28.0)], 'torse:hi')
    D.trait([(20.0, 26.0), (24.4, 25.2)], .6, 'torse:hi')
    D.trait([(28.4, 25.2), (32.8, 25.6)], .6, 'torse:hi')
    D.trait([(26.4, 31.4), (26.6, 39.6)], .45, 'torse:deep')                          # la ligne des abdos
    for y in (33.6, 36.2, 38.8):                                                       # les abdos en tablettes
        D.trait([(22.6, y), (25.8, y + .2)], .5, 'torse:shade')
        D.trait([(27.2, y + .2), (30.8, y)], .5, 'torse:shade')
        D.trait([(23.2, y - 1.4), (25.0, y - 1.4)], .4, 'torse:hi')
        D.trait([(27.8, y - 1.4), (29.6, y - 1.4)], .4, 'torse:hi')
    # la peinture de guerre : la bande rouge le long du flanc proche, dentelée
    D.trait([(17.2, 23.6), (18.6, 28.4), (17.8, 33.4), (19.4, 40.4)], 1.1, 'tatou')
    for (x, y, s) in ((18.4, 26.0, 1), (18.6, 30.6, 1), (18.4, 35.6, 1), (19.0, 38.6, 1)):
        D.poly([(x, y - .8), (x + 2.6 * s, y + .3), (x, y + .8)], 'tatou')
    # la sangle de cuir en travers, de l'épaulière à la hanche lointaine
    D.trait([(17.6, 25.6), (33.6, 38.6)], 1.3, 'sangle')
    D.trait([(17.4, 26.2), (33.2, 39.0)], .3, 'sangle:deep')
    D.poly(ellipse_pts(25.4, 32.0, 1.0, 1.0), 'bronze')
    # la ceinture-écharpe sarcelle, son pan devant comme une jupette
    D.poly([(17.4, 38.4), (34.0, 38.0), (34.4, 41.6), (17.2, 42.0)], 'echarpe')
    D.trait([(17.8, 40.2), (33.8, 39.8)], .35, 'echarpe:shade')
    D.poly([(28.6, 41.0), (33.4, 40.6), (35.2, 48.6), (32.6, 47.6), (30.6, 49.4), (28.4, 46.6)], 'echarpe')
    D.trait([(30.8, 41.6), (31.6, 47.6)], .35, 'echarpe:shade')
    D.poly(ellipse_pts(31.2, 40.4, 1.6, 1.4), 'echarpe:hi')                             # le nœud
    # le kilt de cuir à lanières, clous de bronze
    D.poly([(17.2, 41.6), (28.8, 41.4), (29.2, 48.4), (16.0, 48.0)], 'kilt')
    for x in (19.6, 22.6, 25.8):
        D.trait([(x, 42.0), (x - .4, 48.0)], .4, 'kilt:deep')
        D.rect(x - 1.6, 42.0, x - 1.0, 42.6, 'bronze:hi')

    # ---- la tête : crâne rasé, peinture sur l'œil, barbe sombre
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(28.6, 4.8, 1.6, 1.5), 'pince')                                  # la pince lointaine
    D.poly(ellipse_pts(26.8, 12.8, 7.6, 8.2), 'visage')
    D.poly(ellipse_pts(28.6, 17.2, 6.0, 4.8), 'visage')                               # la mâchoire carrée
    D.poly(ellipse_pts(21.4, 14.6, 1.6, 2.2), 'visage:shade')                          # l'oreille
    D.rect(21.0, 14.2, 21.6, 15.4, 'visage:deep')
    D.trait([(22.4, 7.4), (25.6, 5.4)], .8, 'visage:hi')                               # le reflet du crâne
    # la bande rouge qui passe sur le crâne et descend sur l'œil
    D.trait([(26.0, 4.6), (28.0, 8.4), (29.0, 12.4), (29.4, 16.0)], 1.5, 'tatou')
    D.poly([(28.0, 8.0), (30.6, 9.0), (28.6, 9.8)], 'tatou')
    # la barbe courte : des tempes au menton, autour de la bouche
    D.poly([(22.6, 16.6), (24.0, 20.0), (27.0, 22.2), (31.0, 22.0), (34.0, 19.8), (34.8, 17.6), (33.4, 18.0),
            (31.6, 18.2), (29.6, 19.0), (27.4, 19.2), (25.0, 18.4), (23.8, 16.4)], 'barbe')
    D.trait([(25.4, 20.2), (28.4, 21.4)], .4, 'barbe:hi')
    D.poly([(24.8, 8.6), (33.0, 9.4), (34.6, 13.0), (30.6, 11.6), (26.0, 11.0)], 'visage:shade')     # l'arcade lourde
    D.poly([(33.6, 13.0), (35.6, 15.4), (33.6, 16.0)], 'visage')                       # le nez
    cles = {'W': 'blanc', 'i': 'iris', 'k': 'barbe:deep', 's': 'visage:shade', 'b': 'bouche', 'd': 'blanc',
            'r': 'tatou:deep', 'h': 'visage:hi'}
    # les sourcils lourds froncés, le regard noir (en pixels du 96x120)
    D.motif(96, 56, 21, ["kkkk      kkkk",
                         " kkkkk  kkkkk",
                         "   kkk  kkk"], cles)
    D.motif(96, 57, 24, ["rWWii   WWii",
                         "rrWii   Wiis",
                         " rrr     ss"], cles)
    D.motif(96, 68, 30, ["s", "ss"], cles)
    if P['visage'] == 'rugit':
        D.motif(96, 59, 36, [" bbbbbb",
                             "bddddddb",
                             "bbbbbbbb",
                             " bdddddb",
                             "  bbbbb"], cles)
    else:
        D.motif(96, 60, 38, ["bbbbbbb", " bbbb"], cles)

    # ---- la couette proche, attachée haut sur le côté du crâne
    D.calque('Natte proche', 'Natte proche')
    ruban(D, [(21.0, 6.6), (17.6, 9.4), (14.6, 15.6), (12.4, 24.0), (11.0, 33.0), (10.8, 42.0), (12.4, 49.0),
              (14.6, 53.6)], (3.0, 5.0, 5.6, 5.6, 5.2, 4.8, 4.0, 2.2), 'natteA')
    D.poly(ellipse_pts(20.6, 6.6, 2.0, 1.9), 'pince')
    D.rect(19.6, 5.8, 20.6, 6.4, 'pince:hi')

    # ---- le bras proche : l'épaulière de bronze, la chaîne enroulée
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.4, 5.6), 'brasA')
    D.trait([(15.4, 27.4), (14.4, 30.4)], .5, 'brasA:hi')
    chaine_bras(D, BRAS['A'], 'chaineA')
    D.poly(ellipse_pts(14.8, 39.4, 2.6, 2.4), 'mainA')
    D.poly([(12.4, 22.4), (18.0, 21.0), (19.8, 23.0), (18.6, 26.6), (13.0, 27.0), (11.8, 24.8)], 'bronze')
    D.trait([(12.6, 24.8), (19.0, 24.0)], .4, 'bronze:deep')
    D.trait([(13.0, 23.0), (17.4, 21.8)], .45, 'bronze:hi')
    for x in (14.0, 16.2):
        D.rect(x - .3, 25.4, x + .3, 26.0, 'bronze:deep')
    D.trait([(12.6, 28.4), (12.0, 31.2)], .6, 'brasA:shade')

    # ---- la lame proche, au bout de sa chaîne (elle tournoie)
    D.calque('Lame proche', 'Lame proche')
    maillons(D, (14.6, 41.4), (14.2, 45.0), 'chaineA')
    D.rect(13.2, 45.2, 15.2, 47.2, 'manche')
    lame(D, [(15.4, 47.2), (16.0, 49.6), (15.2, 52.6), (12.8, 55.4), (13.2, 52.4), (13.0, 49.6), (13.0, 47.2)],
         'lameA')
    return D


PARTIES = ['Natte lointaine', 'Bras lointain', 'Lame lointaine', 'Jambe lointaine', 'Jambe proche', 'Corps',
           'Tête', 'Natte proche', 'Bras proche', 'Lame proche']
DEVANT = ('Bras proche', 'Lame proche')
BASE = (96, 120)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT + ('Natte proche',)):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'mikratos:96x120:normale'
NOM_JS = 'MIKRATOS_HD'
SORTIE = 'mikratos-hd-anim.donnees.js'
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
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('natte_l',       'tete',         U((28.4, 4.6)), 'Natte lointaine', TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('lame_l',        'bras_l_avant', U((36.4, 40.4)), 'Lame lointaine', TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((26.4, 21.8)), 'Tete',            TOUT),
    ('natte_p',       'tete',         U((20.6, 6.6)), 'Natte proche',    TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('lame_p',        'bras_p_avant', U((14.6, 40.6)), 'Lame proche',   TOUT),
]
RACINE = ('bassin', U((25.0, 41.0)))
# sa traînée : la braise des lames
FANTOME = {'couleur': '#ff6a10', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith(('bras_p', 'lame_p', 'natte_p')))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith(('bras_p', 'lame_p', 'natte_p')): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut', 'lame_p'):
        return False
    return True


def nattes(a, b=None):
    return {'natte_p': a, 'natte_l': a * .8 if b is None else b}


def vivant(nom, t):
    """Les couettes qui balancent, les lames qui pendent à leurs chaînes."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'):
        # la lame proche TOURNOIE (un tour par boucle), les couettes battent la mesure
        return dict(nattes(5 * math.sin(4 * math.pi * t), 4 * math.sin(4 * math.pi * t + 1)),
                    lame_p=360 * t, lame_l=4 * s)
    if nom.startswith('course'): return dict(nattes(18 + 8 * math.sin(4 * math.pi * t)), lame_p=30 + 10 * s,
                                             lame_l=-20)
    if nom in ('dash', 'plongeon', 'dash_arriere'): return dict(nattes(34), lame_p=60, lame_l=-30)
    if nom == 'charge': return dict(nattes(8 * t), lame_p=180 * t)
    if nom == 'etourdi': return dict(nattes(10 * s), lame_p=14 * s)
    return dict(nattes(6), lame_p=10)


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
# l'attente : le bras proche écarté derrière lui, la lame qui tournoie au bout
FRONDE = bras('p', 128, 150)
TENUE = bras('l', RL[0] - 14, RL[1] - 30)


def battement(i):
    """L'image i (sur 8) du dandinement : le temps fort fléchit, la tête
    bat la mesure, le bassin balance d'un côté puis de l'autre."""
    fort = i % 2 == 0
    cote = 1 if (i // 2) % 2 == 0 else -1
    return P({'torse': 2 * cote, 'tete': (7 if fort else -3) - 2 * cote,
              'cuisse_p': (-6 if fort else -2) + 3 * cote, 'tibia_p': 8 if fort else 2,
              'cuisse_l': (6 if fort else 2) + 3 * cote, 'tibia_l': 6 if fort else 2},
             FRONDE, TENUE, rot=2 * cote, x=cote, y=1 if fort else 0,
             decal={'tete': (0, 1 if fort else 0)}, sx=1.02 if fort else 1, sy=.98 if fort else 1)


ATTENTE = [(i / 8, battement(i)) for i in range(8)]

# Le lancer : le coup de fouet, la chaîne lâchée devant lui.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 8, 'cuisse_l': 12},
          bras('l', -100, -150, -10), bras('p', 70, 30, -10), rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 6, 'cuisse_p': -26, 'tibia_p': 14, 'cuisse_l': 20, 'tibia_l': 10},
           bras('l', 10, 0, 14), bras('p', 140, 120, 14), rot=6, x=3)),
    (.65, P({'torse': 10, 'tete': 4, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8},
            bras('l', 16, 10, 12), bras('p', 136, 118, 12), rot=5, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : la lame levée au-dessus du crâne, l'autre qui tourne.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -6, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', -70, -110, -6), FRONDE, rot=-2, y=1)),
]

# Le dash : la ruée, penché, couettes et chaînes derrière.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 6), bras('p', 110, 80, 6), y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 12, 'tete': -6, 'cuisse_p': -40, 'tibia_p': 46, 'cuisse_l': 32, 'tibia_l': 28},
            bras('l', 40, 20, 20), bras('p', 165, 160, 20), rot=16, x=4, y=-2)),
    (.6, P({'torse': 10, 'tete': -6, 'cuisse_p': -34, 'tibia_p': 40, 'cuisse_l': 28, 'tibia_l': 24},
           bras('l', 44, 24, 18), bras('p', 162, 158, 18), rot=14, x=5, y=-1)),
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
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rugit')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'rugit')]
ANIMS['dash']['tete'] = [(0, 'rugit')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
