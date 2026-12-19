# -*- coding: utf-8 -*-
# LE TITAN AUX TROIS DRAGONS (Kaibagrid, ch. 9), REPRISE C (19/12/2026,
# paquet 6) : le même monstre (hd_anim_monstre_exodia.py, pas touché) — le
# titan ocre d'Exodia, les trois têtes de dragon blanc, les ailes rouges, l'or
# et les chaînes. Mêmes formes, mêmes pièces, mêmes animations ; repris à la
# main :
#   - les MUSCLES : plus de taches de lumière rondes ; à la place, les vraies
#     séparations (deltoïde, biceps, pli du coude, trapèzes, dentelés, quadriceps,
#     rotule, tibia) ombrées en dégradé, un fil de lumière sur le bord éclairé ;
#   - les TROIS TÊTES redessinées : arcade sourcilière, œil bleu en amande qui
#     luit (pupille fendue, reflet), naseau, joue, croc, cornes nervurées ;
#   - les COUS en plaques d'écailles de gorge ;
#   - les AILES : nervures de la membrane, os éclairés ;
#   - l'OR gravé (bracelets, anneaux, ceinture à joyaux) ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
import hd_monstres_rc as MR
import hd_ch9_commun as K9
from hd_boss_c2 import effacer_motifs, trait_px, poly_px
from hd_formes import ellipse_pts as E

L = 128
PEAUX = ('deltoA', 'brasA', 'avantA', 'deltoB', 'brasB', 'avantB', 'cuisseA', 'molletA', 'cuisseB', 'molletB',
         'tete', 'couL', 'couP')
PEAU_A = ('deltoA', 'brasA', 'avantA')
PEAU_B = ('deltoB', 'brasB', 'avantB')


def tp(D, pts, e, m, sur): trait_px(D, L, pts, e, m, sur=sur)


def rc_tete(D, cx, cy, m, ouverte=False):
    """Une tête de dragon blanc redessinée (faces à droite, lumière en haut à gauche)."""
    s = (m,)
    tp(D, [(cx - 2.6, cy - 2.0), (cx - .4, cy - 2.6), (cx + 3.0, cy - 2.2), (cx + 6.6, cy - 1.4)], .35, m + ':hi', s)
    tp(D, [(cx - 1.6, cy - 2.2), (cx - 5.2, cy - 4.0)], .3, m + ':shade', s)                    # la nervure de corne
    tp(D, [(cx - 2.0, cy - .1), (cx - 5.6, cy - .8)], .3, m + ':shade', s)
    tp(D, [(cx - 2.4, cy + 1.4), (cx - .6, cy + 2.4), (cx + 1.6, cy + 2.4)], .45, m + ':shade', s)  # la joue
    # l'œil en amande qui luit, sous l'arcade (en pixels du 128)
    x0, y0 = int(round((cx + 1.3) * L / 48)) - 4, int(round((cy - .3) * L / 48)) - 2
    D.motif(L, x0, y0, ["  kKKKKKKk  ",
                        " KKssssssKk ",
                        " kHooooPos+ ",
                        "  soooPPoo++",
                        "   kssssk   "],
            {'k': m + ':deep', 'K': m + ':out', 's': 'oeil:shade', 'o': 'oeil', 'H': 'oeil:hi', 'P': 'oeil:deep', '+': 'oeil:hi'}, sur=s)
    poly_px(D, L, E(cx + 6.0, cy - .7, .35, .25, 6), m + ':deep', sur=s)                            # le naseau
    if not ouverte:
        tp(D, [(cx + 2.2, cy + 1.2), (cx + 6.6, cy + .6)], .3, m + ':deep', s)                     # la gueule close
        poly_px(D, L, [(cx + 5.0, cy + .9), (cx + 5.6, cy + .8), (cx + 5.3, cy + 1.8)], m + ':hi', sur=s)  # le croc


def rc_cou(D, spine, m, larg):
    """Les plaques de la gorge (côté droit, vers l'avant) en écailles."""
    for i in range(len(spine) - 1):
        (ax, ay), (bx, by) = spine[i], spine[i + 1]
        n = max(1, int(math.hypot(bx - ax, by - ay) / 2.0))
        for j in range(n):
            u = j / n
            x, y = ax + (bx - ax) * u, ay + (by - ay) * u
            dx, dy = bx - ax, by - ay
            l = math.hypot(dx, dy) or 1
            nx, ny = dy / l, -dx / l                         # vers l'avant (droite)
            if nx < 0: nx, ny = -nx, -ny
            w = larg(i + u)
            tp(D, [(x + nx * w * .18, y + ny * w * .18), (x + nx * w * .44, y + ny * w * .44 + .3)], .26,
               m + ':shade', (m,))


def rc_muscles(D):
    c = ('corps', 'pecA', 'pecB')
    D.calque('Corps', 'Corps')
    tp(D, [(16.4, 22.6), (20.0, 23.8)], .45, 'corps:shade', c)                                      # les trapèzes
    tp(D, [(26.6, 23.8), (30.4, 22.6)], .45, 'corps:shade', c)
    tp(D, [(23.2, 28.8), (23.2, 30.6)], .45, 'corps:deep', c)                                       # le sillon
    for y in (31.4, 33.2, 35.0):                                                                    # les dentelés
        tp(D, [(28.4, y), (30.2, y - .7)], .4, 'corps:shade', c)
    tp(D, [(18.4, 36.0), (18.8, 41.4)], .4, 'corps:shade', c)                                       # les obliques
    tp(D, [(27.8, 36.0), (27.4, 41.4)], .4, 'corps:shade', c)
    for y in (33.4, 35.8, 38.2, 40.6):                                                              # les abdos d'ivoire
        tp(D, [(19.8, y), (22.6, y - .1)], .3, 'ventre:hi', ('ventre',))
        tp(D, [(23.6, y - .1), (26.2, y - .2)], .3, 'ventre:hi', ('ventre',))
    tp(D, [(20.8, 24.0), (25.6, 24.0)], .3, 'or:hi', ('or',))                                       # l'emblème
    poly_px(D, L, E(22.8, 24.8, .35, .3, 6), 'gemme:hi', sur=('gemme',))
    anneau = [p for p in E(23.0, 38.2, 13.4, 3.4, 40) if p[1] >= 38.2]
    tp(D, [(x, y - .55) for x, y in sorted(anneau)], .3, 'or:hi', ('or',))
    tp(D, [(x, y + .6) for x, y in sorted(anneau)], .3, 'or:deep', ('or',))
    for (x, y) in ((10.0, 39.2), (17.0, 41.2), (29.0, 41.2), (36.0, 39.2)):
        poly_px(D, L, E(x - .35, y - .3, .35, .28, 6), 'gemme:hi', sur=('gemme',))


def rc_bras(D, pts, d, h, a, sens):
    (ex, ey), (cx_, cy_), (mx, my) = pts
    s = (d, h, a)
    # la séparation du deltoïde, ombrée dessous, éclairée dessus
    tp(D, [(ex - 3.4 * sens, ey + 1.4), (ex - 1.6 * sens, ey + 3.4), (ex + .8 * sens, ey + 3.8), (ex + 3.0 * sens, ey + 2.6)],
       .55, d + ':shade', s)
    # le biceps : un fil de lumière à gauche, un sillon d'ombre au milieu
    mx_, my_ = (ex + cx_) / 2, (ey + cy_) / 2
    tp(D, [(mx_ + 1.6, my_ - 1.4), (cx_ + 1.4, cy_ - .6)], .45, h + ':shade', s)
    # le pli du coude, le muscle de l'avant-bras
    tp(D, [(cx_ - 2.6, cy_ + .4), (cx_, cy_ + .9), (cx_ + 2.4, cy_ + .2)], .5, a + ':deep', s)
    tp(D, [(cx_ + 1.8, cy_ + 1.8), (cx_ + (mx - cx_) * .55 + 1.6, cy_ + (my - cy_) * .55)], .4, a + ':shade', s)
    # le bracelet d'or gravé
    by, bx = cy_ + (my - cy_) * .7, cx_ + (mx - cx_) * .7
    tp(D, [(bx - 2.2, by - .7), (bx + 1.4, by - .9)], .35, 'orL:hi', ('orL',))
    for dx in (-1.6, 0, 1.6):
        poly_px(D, L, E(bx + dx, by + .1, .3, .3, 6), 'orL:shade', sur=('orL',))
    # les jointures du poing


def rc_jambe(D, pts, c, m):
    (hx, hy), (gx, gy), (ax, ay) = pts
    s = (c, m)
    tp(D, [(hx + 1.4, hy + 1.6), (gx + 1.2, gy - 2.6)], .5, c + ':shade', s)                       # les quadriceps
    tp(D, [(gx - 1.8, gy - 2.0), (gx - .2, gy - 1.0), (gx + 1.4, gy - 1.8)], .45, c + ':shade', s)  # la goutte
    tp(D, [(gx - 1.6, gy + 1.2), (gx, gy + 1.9), (gx + 1.6, gy + 1.2)], .5, m + ':shade', s)       # la rotule
    tp(D, [(gx + 1.6, gy + 2.6), (ax + 1.4, ay - 2.6)], .45, m + ':shade', s)                      # le tibia
    tp(D, [(ax - 2.4, ay - 1.9), (ax + 2.2, ay - 2.1)], .3, 'orL:hi', ('orL',))                     # l'anneau


def rc_aile(D, racine, coude, poignet, doigts):
    s = ('aile', 'aile2')
    for i in range(len(doigts) - 1):
        a_, b_ = doigts[i], doigts[i + 1]
        m = ((a_[0] + b_[0]) / 2 * .78 + poignet[0] * .22, (a_[1] + b_[1]) / 2 * .78 + poignet[1] * .22)
        p1 = (poignet[0] + (m[0] - poignet[0]) * .45, poignet[1] + (m[1] - poignet[1]) * .45)
        tp(D, [poignet, p1, (m[0] + (a_[0] - m[0]) * .3, m[1] + (a_[1] - m[1]) * .3)], .3, 'aile:deep', s)
        tp(D, [p1, (m[0] + (b_[0] - m[0]) * .3, m[1] + (b_[1] - m[1]) * .3)], .25, 'aile:deep', s)
    for (x, y) in doigts:
        tp(D, [(poignet[0] - .3, poignet[1] - .3), (poignet[0] + (x - poignet[0]) * .8 - .3,
                                                     poignet[1] + (y - poignet[1]) * .8 - .3)], .3, 'os:hi', ('os',))
    tp(D, [(racine[0] - .5, racine[1] - 1.0), (coude[0] - .5, coude[1] - .8), (poignet[0] - .3, poignet[1] - .6)],
       .4, 'os:hi', ('os',))


# ---- LE DESIGN ENRICHI (accessoires, silhouette plus forte) -------------------
def rc_cornes(D, cx, cy, m):
    """Une deuxième paire de cornes longues en arrière, un ergot sous la mâchoire."""
    D.poly([(cx - 1.0, cy - 2.6), (cx - 8.4, cy - 6.6), (cx - 7.0, cy - 5.4), (cx - 2.4, cy - 1.2)], m)
    D.poly([(cx - 8.4, cy - 6.6), (cx - 6.8, cy - 6.2), (cx - 7.4, cy - 5.6)], 'orL')
    D.poly([(cx - 1.2, cy + 1.6), (cx - 3.8, cy + 3.8), (cx - .2, cy + 2.4)], m)


def rc_epines(D, spine, m, larg, n=4):
    """Les épines dorsales le long du cou (côté nuque)."""
    for i in range(n):
        t = (i + .5) / n
        k = min(int(t * (len(spine) - 1)), len(spine) - 2)
        u = t * (len(spine) - 1) - k
        (ax, ay), (bx, by) = spine[k], spine[k + 1]
        x, y = ax + (bx - ax) * u, ay + (by - ay) * u
        dx, dy = bx - ax, by - ay
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        if nx > 0: nx, ny = -nx, -ny                                 # vers la nuque
        w = larg(t) / 2 - .3
        bx_, by_ = x + nx * w, y + ny * w
        D.poly([(bx_ - dx / l * .9, by_ - dy / l * .9), (bx_ + nx * 2.2 - dx / l * .6, by_ + ny * 2.2 - dy / l * .6),
                (bx_ + dx / l * .6, by_ + dy / l * .6)], m)


def rc_epauliere(D, x, y, s):
    """L'épaulière d'or du titan : trois cornes sombres, le dôme en lames
    superposées (chaque lame ombrée dessous, éclairée dessus), rivets, gemme."""
    for a in (-165, -135, -105):
        r = math.radians(a)
        D.poly([(x + 2.6 * math.cos(r - .3), y + 2.0 * math.sin(r - .3)), (x + 8.2 * math.cos(r), y + 6.6 * math.sin(r)),
                (x + 2.6 * math.cos(r + .3), y + 2.0 * math.sin(r + .3))], 'ventre')          # cornes d'ivoire
    D.poly(K9.ovale(x + .4, y + 2.8, 4.2 * s, 1.8, -8), 'orL')                   # la lame du dessous
    D.poly(K9.ovale(x, y, 4.4 * s, 2.9, -8), 'or')
    D.trait([(x - 4.0 * s, y + 1.2), (x - 1.0, y + 2.0), (x + 4.0 * s, y + 1.2)], .6, 'or:deep')    # le bord du dôme
    D.trait([(x - 3.6 * s, y + 3.6), (x + 4.0 * s, y + 3.2)], .5, 'orL:deep')
    D.trait([(x - 3.4 * s, y - .6), (x - 1.4, y - 2.2), (x + 1.6, y - 2.4)], .5, 'or:hi')           # le biseau éclairé
    D.trait([(x - 3.6 * s, y + .4), (x - 1.6, y + .9)], .4, 'or:shade')
    for dx in (-3.0 * s, 3.0 * s):
        D.poly(E(x + dx, y + .4, .4, .4, 6), 'orL:deep')
    D.poly(E(x - .2, y - .2, 1.0, .9, 12), 'gemme')
    D.poly(E(x - .5, y - .5, .35, .3, 6), 'gemme:hi')


def rc_design(D):
    MR.inserer(D, 'Ailes', lambda: [
        D.poly([(px_ - .5, py_), (px_ + (1.6 if px_ > 23 else -1.6), py_ - 2.0), (px_ + .5, py_ + .2)], 'orL')
        for (px_, py_) in ((1.2, 2.6), (44.6, 1.8), (12.4, 14.4), (35.0, 13.0))])
    MR.inserer(D, 'Cou loin', lambda: (rc_epines(D, [(19.0, 24.0), (16.0, 17.0), (14.4, 11.0)], 'couL',
                                                 lambda t: 5.4 - t * 1.8), rc_cornes(D, 14.4, 7.4, 'couL')), derriere=True)
    MR.inserer(D, 'Bras lointain', lambda: rc_epauliere(D, 28.4, 24.2, .8))
    MR.inserer(D, 'Tête', lambda: rc_cornes(D, 28.0, 10.6, 'tete'), derriere=True)

    def boucle():
        D.poly([(20.6, 38.8), (25.6, 38.8), (24.8, 42.2), (23.1, 43.4), (21.4, 42.2)], 'or')        # la boucle à l'œil
        D.poly(E(23.1, 40.4, 1.5, .8, 14), 'gemme')
        D.poly(E(23.1, 40.4, .5, .6, 8), 'gueule')
        rc_epines(D, [(22.8, 24.4), (23.6, 19.0), (25.6, 14.4)], 'couM', lambda t: 6.0 - t * 2.0)
    MR.inserer(D, 'Corps', boucle)
    MR.inserer(D, 'Cou pres', lambda: (rc_epines(D, [(26.4, 27.0), (31.6, 24.0), (34.6, 20.8)], 'couP',
                                                 lambda t: 5.6 - t * 1.8), rc_cornes(D, 36.4, 18.4, 'couP')), derriere=True)
    MR.inserer(D, 'Bras proche', lambda: rc_epauliere(D, 16.4, 23.8, 1.0))


def rc_sceaux(D):
    """Les sceaux bleus gravés sur les avant-bras et les cuisses (les chaînes du titan)."""
    for calque, pts in (('Bras proche', [(12.2, 34.6), (13.4, 35.4), (12.6, 36.2), (13.8, 37.0)]),
                        ('Bras lointain', [(32.0, 33.4), (33.2, 34.2), (32.4, 35.0), (33.6, 35.8)]),
                        ('Jambe proche', [(17.4, 43.0), (18.6, 44.2), (17.4, 45.4), (18.6, 46.6)]),
                        ('Jambe lointaine', [(24.4, 43.0), (25.6, 44.2), (24.4, 45.4), (25.6, 46.6)])):
        D.calque(calque, calque)
        tp(D, pts, .35, 'gemme', None)


def details(D, nom):
    # plus de taches de lumière rondes sur la peau : la lumière vient du volume
    D.formes = [f for f in D.formes if not (isinstance(f[1], str) and f[1].endswith(':hi')
                                            and f[1].split(':')[0] in PEAUX)]
    rc_design(D)
    for (x0, y0) in ((38, 15), (76, 27), (100, 44)):                                               # les anciens yeux
        effacer_motifs(D, L, x0, y0, x0 + 4, y0 + 3)
    effacer_motifs(D, L, 79, 30, 87, 31)
    D.calque('Ailes', 'Ailes')
    rc_aile(D, (18.0, 23.0), (12.4, 14.4), (6.4, 8.0), [(1.2, 2.6), (.8, 13.0), (2.0, 22.4), (7.0, 29.4)])
    rc_aile(D, (29.0, 22.4), (35.0, 13.0), (40.0, 6.6), [(44.6, 1.8), (45.0, 10.4), (44.0, 18.4), (38.4, 25.0)])
    D.calque('Cou loin', 'Cou loin')
    rc_cou(D, [(19.0, 24.0), (16.0, 17.0), (14.4, 11.0)], 'couL', lambda t: 5.4 - t * .9)
    rc_tete(D, 14.4, 7.4, 'couL')
    D.calque('Bras lointain', 'Bras lointain')
    rc_bras(D, [(27.6, 25.0), (31.6, 31.4), (32.6, 37.6)], *PEAU_B, 1)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    rc_jambe(D, [(25.0, 41.0), (27.0, 49.6), (27.0, 56.6)], 'cuisseB', 'molletB')
    D.calque('Jambe proche', 'Jambe proche')
    rc_jambe(D, [(19.0, 41.0), (18.0, 49.6), (17.4, 56.6)], 'cuisseA', 'molletA')
    rc_muscles(D)
    rc_cou(D, [(22.8, 24.4), (23.6, 19.0), (25.6, 14.4)], 'couM', lambda t: 6.0 - t * 1.2)
    D.calque('Tête', 'Tête')
    rc_tete(D, 28.0, 10.6, 'tete', ouverte=(nom == 'rugit'))
    tp(D, [(25.4, 7.6), (29.2, 7.6)], .3, 'orL:hi', ('orL',))                                     # le bandeau
    tp(D, [(24.0, 6.8), (27.0, 4.4)], .3, 'or:hi', ('or',))
    if nom == 'rugit':
        for i in range(4):                                                                         # les crocs
            x = 29.8 + i * 1.3
            poly_px(D, L, [(x, 11.0), (x + .6, 11.0), (x + .3, 12.0)], 'tete:hi', sur=('gueule',))
            poly_px(D, L, [(x + .4, 13.7), (x + 1.0, 13.9), (x + .6, 12.9)], 'tete:hi', sur=('gueule',))
    D.calque('Cou pres', 'Cou pres')
    rc_cou(D, [(26.4, 27.0), (31.6, 24.0), (34.6, 20.8)], 'couP', lambda t: 5.6 - t * 1.0)
    rc_tete(D, 36.4, 18.4, 'couP')
    D.calque('Bras proche', 'Bras proche')
    rc_bras(D, [(17.0, 25.4), (13.0, 32.0), (14.0, 38.4)], *PEAU_A, -1)
    rc_sceaux(D)
    return D


MR.monstre(sys.modules[__name__], 'monstre_exodia', 'monstre_exodia_rc:128x160:normale',
           (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
           visages=("rugit",), details=details, poids=.36, poids_tete=.5, r=8, contraste=1.7, ombre=.06)
