# -*- coding: utf-8 -*-
# LE CHACAL D'AURA (Kaibagrid, ch. 9), REPRISE C (19/12/2026, paquet 6) : le
# même monstre (hd_anim_monstre_lucario.py, pas touché) — chacal bleu au
# masque noir, poitrail sable rayé, ailes de plumes, pattes d'aigle, lame
# d'elfe. Mêmes formes, mêmes pièces, mêmes animations ; repris à la main :
#   - le VISAGE : l'œil rouge qui luit (reflet, coin sombre), l'arcade du
#     masque, la truffe brillante, l'intérieur des oreilles, les crocs ;
#   - le POITRAIL : les rayures bleues de Tigrex qui suivent le volume ;
#   - les AILES : la tige de chaque grande plume, les plumes séparées ;
#   - la collerette en mèches, la pointe d'acier qui brille, la lame affûtée ;
#   - les pattes d'aigle : écailles, culotte de plumes en pointes ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
import hd_monstres_rc as MR
import hd_ch9_commun as K9
from hd_formes import ton
from hd_boss_c2 import effacer_motifs, trait_px, poly_px
from hd_formes import ellipse_pts as E

L = 64
TETE = (27.0, 14.6)


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def rc_ailes(D):
    D.calque('Ailes', 'Ailes')
    for i in (1, 3, 5):                                                                     # la tige des rémiges
        t = i / 5
        x, y = 20.0 - 6.0 * t, 27.0 - 4.0 * t
        r = math.radians(-128 - 14 * t)
        L_ = 7.0 + 5.0 * math.sin(math.pi * (.3 + .6 * t))
        tp(D, [(x + math.cos(r) * L_ * .25, y + math.sin(r) * L_ * .25),
               (x + math.cos(r) * L_ * .8, y + math.sin(r) * L_ * .8)], .3, 'plume1:shade', ('plume1', 'plume2'))


def rc_corps(D):
    D.calque('Corps', 'Corps')
    s = ('sable', 'raie', 'ventre')
    for pts in ([(25.8, 28.6), (27.2, 29.0), (28.6, 30.2)], [(25.8, 31.4), (27.2, 31.6), (28.6, 32.6)]):
        tp(D, pts, .65, 'raie', s)                                                             # les rayures de Tigrex
    for y in (33.4, 35.4, 37.4):
        tp(D, [(22.8, y - .5), (27.0, y - .7)], .3, 'ventre:hi', ('ventre',))
    for x in (22.4, 24.4, 26.4):                                                             # la collerette en mèches
        tp(D, [(x, 21.6), (x + .4, 24.0)], .3, 'collier:shade', ('collier',))
    tp(D, [(20.4, 39.0), (28.6, 38.6)], .3, 'garde:hi', ('garde',))
    tp(D, [(22.6, 41.0), (23.4, 44.6)], .3, 'cuir:hi', ('cuir',))                           # le pagne, un pli


def rc_tete(D, nom):
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    effacer_motifs(D, L, 36, 17, 39, 19)
    k = {'r': 'oeil', 'w': 'blanc', 'd': 'oeil:out', 'm': 'masque:deep', 'M': 'masque:hi', 'p': 'oeil:hi'}
    D.motif(L, 35, 16, [" mmmmm",
                        " mwrrm",
                        "  rrdm"], k, sur=('masque', 'tete', 'oeil', 'blanc'))
    poly_px(D, L, E(cx + 9.2, cy + .4, .35, .3, 6), 'masque:hi', sur=('masque',))         # la truffe brillante
    tp(D, [(cx + 2.6, cy - 2.2), (cx + 8.6, cy + .2)], .3, 'tete:hi', ('tete',))           # le chanfrein éclairé
    tp(D, [(cx - 3.6, cy - 4.0), (cx - 4.6, cy - 7.4)], .35, 'tete:hi', ('tete',))         # le bord des oreilles
    tp(D, [(cx + .7, cy - 4.0), (cx + .6, cy - 9.6)], .3, 'tete:hi', ('tete',))
    tp(D, [(cx - 3.8, cy + 2.2), (cx - .6, cy + 3.8)], .4, 'tete:shade', ('tete',))        # la joue
    if nom == 'rugit':
        tp(D, [(cx + 2.4, cy + 4.0), (cx + 7.0, cy + 4.6)], .4, 'gueule:hi', ('gueule',))   # la langue


def rc_jambe(D, pts, c, p, s_):
    (hx, hy), (gx, gy), (ax, ay) = pts
    tp(D, [(gx - 2.0, gy + .6), (gx - 1.2, gy + 1.8)], .3, p + ':shade', (p,))              # la culotte en pointes
    tp(D, [(gx + .2, gy + .4), (gx + .6, gy + 1.8)], .3, p + ':shade', (p,))
    tp(D, [(hx + 2.2, hy + 1.0), (gx + 1.6, gy - 2.2)], .5, c + ':shade', (c,))
    for dx in (3.8, 2.4):                                                                    # les griffes brillent
        poly_px(D, L, E(ax + dx + .2, ay + dx * 0 + 1.6, .25, .25, 5), 'griffe:hi', sur=('griffe',))


def rc_bras(D, pts, h, a):
    (ex, ey), (cx_, cy_), (mx, my) = pts
    tp(D, [(cx_ - 1.4, cy_ + .2), (cx_ + 1.4, cy_ + .4)], .4, a + ':deep', (h, a))           # le pli du coude
    tp(D, [(ex + 1.2, ey + 1.2), (cx_ + 1.0, cy_ - .8)], .4, h + ':shade', (h, a))


# ---- LE DESIGN ENRICHI (accessoires, silhouette plus forte) -------------------
def rc_design(D):
    D.mat.setdefault('echarpe', ton('#ff9a9a', '#d02838', '#a81830', '#6e0c20', '#2a040c',
                                    seuils=(.26, .56, .86), groupe='echarpe'))

    def echarpe():                                   # l'écharpe rouge déchirée qui flotte derrière
        D.poly([(22.0, 20.8), (17.0, 20.6), (11.6, 19.0), (6.4, 19.8), (9.4, 21.2), (4.6, 23.6), (10.2, 23.2),
                (7.2, 26.4), (12.6, 25.2), (16.6, 24.8), (21.4, 25.0)], 'echarpe')
        D.trait([(19.4, 22.4), (11.0, 21.6), (7.6, 22.6)], .45, 'echarpe:shade')
    MR.inserer(D, 'Corps', echarpe, derriere=True)

    def col():                                       # le nœud de l'écharpe au cou, la sacoche, la boucle
        D.poly([(21.4, 21.4), (25.4, 20.2), (27.6, 22.2), (24.4, 24.0), (21.2, 23.8)], 'echarpe')
        D.poly(K9.ovale(22.6, 23.4, 1.4, 1.2), 'echarpe')
        D.poly([(27.0, 39.4), (30.0, 39.2), (30.2, 42.6), (27.2, 42.8)], 'cuir')
        D.trait([(27.0, 40.4), (30.2, 40.2)], .4, 'garde')
        D.poly(E(24.4, 38.8, 1.3, 1.1, 10), 'garde')
        D.poly([(31.6, 26.4), (35.4, 27.8), (31.8, 29.4)], 'pointe')               # la pointe plus longue
    MR.inserer(D, 'Corps', col)

    def tete():                                      # les épis de la nuque
        cx, cy = TETE
        D.poly([(cx - 3.8, cy - 1.6), (cx - 7.4, cy - 2.6), (cx - 4.2, cy + .4)], 'tete')
        D.poly([(cx - 3.6, cy + .8), (cx - 6.6, cy + 1.8), (cx - 3.2, cy + 2.2)], 'tete')
    MR.inserer(D, 'Tête', tete, derriere=True)

    def aura(x, y, s):                               # la flamme d'aura autour du poing
        D.poly([(x - 2.0 * s, y + 1.2), (x - 3.4 * s, y - 2.6), (x - 1.0 * s, y - 1.0), (x, y - 3.8), (x + 1.0 * s, y - 1.2),
                (x + 3.2 * s, y - 2.4), (x + 2.2 * s, y + 1.4), (x, y + 2.6)], 'pointe')
    MR.inserer(D, 'Bras lointain', lambda: aura(35.4, 36.8, 1.0), derriere=True)

    def epaule():                                    # l'épaulière à plumes, la lame plus longue, la garde à pointes
        for dx in (-2.0, 0.0, 2.0):
            D.poly(K9.ovale(19.8 + dx, 27.0 + abs(dx) * -.2, .9, 2.0, 10), 'plume1')
        D.poly(K9.ovale(20.0, 24.4, 3.8, 2.6, -10), 'epauleA')
        D.trait([(16.6, 25.8), (23.6, 24.8)], .5, 'epauleA:deep')
        D.rect(19.6, 23.0, 20.6, 24.0, 'garde')
        D.poly([(20.0, 45.4), (17.8, 48.4), (16.4, 51.6), (17.0, 48.0), (18.2, 45.2)], 'lame')
        D.poly([(20.4, 36.4), (19.0, 34.8), (21.4, 36.8)], 'garde')
        D.poly([(25.6, 37.0), (27.2, 35.6), (25.0, 37.6)], 'garde')
    MR.inserer(D, 'Bras proche', epaule)
    MR.inserer(D, 'Bras proche', lambda: aura(22.2, 36.6, .9), derriere=True)


def details(D, nom):
    rc_design(D)
    rc_ailes(D)
    D.calque('Bras lointain', 'Bras lointain')
    rc_bras(D, [(29.6, 24.6), (33.0, 30.4), (34.6, 35.8)], 'brasB', 'avantB')
    D.calque('Jambe lointaine', 'Jambe lointaine')
    rc_jambe(D, [(27.2, 39.6), (30.0, 46.0), (28.0, 54.0)], 'cuisseB', 'plumeJB', 'serreB')
    D.calque('Jambe proche', 'Jambe proche')
    rc_jambe(D, [(21.2, 39.6), (23.4, 46.2), (20.8, 54.2)], 'cuisseA', 'plumeJA', 'serreA')
    rc_corps(D)
    rc_tete(D, nom)
    D.calque('Bras proche', 'Bras proche')
    rc_bras(D, [(20.4, 25.0), (18.8, 31.2), (22.6, 35.6)], 'brasA', 'avantA')
    tp(D, [(17.6, 24.0), (21.6, 23.0)], .35, 'epauleA:hi', ('epauleA',))                    # l'épaulière
    tp(D, [(22.0, 37.6), (18.6, 46.0)], .3, 'lame:hi', ('lame',))                            # le fil de la lame
    return D


MR.monstre(sys.modules[__name__], 'monstre_lucario', 'monstre_lucario_rc:64x80:normale',
           (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
           visages=('rugit',), details=details, poids=.42, poids_tete=.62, contraste=1.6, ombre=.1,
           poil=('collier',))
