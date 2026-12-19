# -*- coding: utf-8 -*-
# MAJIN REMINGO, REPRISE C (19/12/2026) : la même boule rose façon Kirby, la
# veste violette de Boo, le rat sous la toque (hd_anim_majin_remingo_b.py,
# pas touché). Mêmes formes et couleurs ; redessinés à la main par-dessus :
#   - la VESTE de Boo : plis du tissu, passepoil d'or en relief, ombre sous le
#     bras ; le CORPS : ombre portée de la toque, ombre au-dessus de la
#     ceinture, reflet de chewing-gum ;
#   - le VISAGE : sourcils épais, yeux de Kirby à deux reflets et dégradé bleu,
#     gueule avec lèvre, langue éclairée ;
#   - le RAT plus fin (contour, dos éclairé, nez rose, oreille) ; la TOQUE
#     plissée (creux entre les bouffants, ombre sous eux) ;
#   - le TABLIER : plis, ourlet cousu ; les CHAUSSURES : reflet, semelle ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
from hd_boss_c2 import Riche, copie_de, reprendre, effacer_motifs, trait_px, poly_px, couture
V = copie_de('majin_remingo_b')
L = 96
E = V.ellipse_pts


def rc_veste(D):
    # les plis du gilet (côté ouvert), un creux sombre et un fil clair
    for pts in ([(16.6, 30.0), (15.2, 34.6), (15.8, 40.6)], [(13.0, 31.8), (12.4, 35.6), (13.6, 41.0)],
                [(9.8, 34.6), (9.6, 38.6), (10.8, 41.6)]):
        trait_px(D, L, pts, .6, 'gilet:deep', sur=('gilet',))
        trait_px(D, L, [(x - .7, y) for x, y in pts], .45, 'gilet:hi', sur=('gilet',))
    trait_px(D, L, [(39.2, 32.0), (38.8, 37.0), (39.4, 41.6)], .5, 'gilet:deep', sur=('gilet',))
    # le passepoil d'or : un fil clair dessus, l'ombre dessous
    trait_px(D, L, [(19.2, 26.6), (18.0, 31.0), (18.0, 37.0), (19.0, 42.0)], .4, 'or:hi', sur=('or',))
    trait_px(D, L, [(20.2, 27.0), (19.2, 31.0), (19.2, 37.0), (20.0, 42.0)], .45, 'boule:deep', sur=('boule',))
    # le corps : l'ombre portée de la toque, l'ombre au-dessus de la ceinture
    poly_px(D, L, [(17.0, 20.4), (31.0, 18.6), (31.6, 21.0), (18.0, 22.8)], 'boule:shade', sur=('boule',))
    poly_px(D, L, [(20.0, 40.8), (38.0, 40.6), (37.6, 42.2), (20.4, 42.4)], 'boule:shade', sur=('boule',))
    # le reflet de chewing-gum
    poly_px(D, L, E(15.4, 26.6, 2.8, 1.6), 'boule:hi', sur=('boule',))
    poly_px(D, L, E(14.4, 26.0, 1.0, .6), 'blanc', sur=('boule',))


def rc_tablier(D):
    for a, b in (((26.2, 44.6), (25.6, 52.6)), ((33.4, 44.4), (34.0, 51.6))):
        trait_px(D, L, [a, b], .7, 'tablier:shade', sur=('tablier',))
        trait_px(D, L, [(a[0] - .7, a[1]), (b[0] - .7, b[1])], .4, 'tablier:hi', sur=('tablier',))
    couture(D, L, [(22.8, 52.0), (34.0, 51.8)], 'tablier:deep')
    trait_px(D, L, [(22.2, 44.2), (37.4, 43.8)], .5, 'tablier:deep', sur=('tablier',))
    # la boucle d'or en relief
    poly_px(D, L, E(31.2, 42.8, .7, .5), 'or:hi')


def rc_visage(D, nom):
    k = {'k': 'oeil', 'w': 'blanc', 'u': 'tablier', 'U': 'tablier:shade', 'b': 'boule:deep', 'r': 'gueule',
         't': 'blanc', 'l': 'langue', 'L': 'langue:hi', 'c': 'joue', 'C': 'joue:hi', 's': 'boule:shade',
         'R': 'gueule:deep'}
    if nom == 'normale':
        effacer_motifs(D, L, 43, 47, 70, 73, 'Tête')
        D.motif(L, 49, 47, ["kk                 ",
                            "skkkk          kks ",
                            " sbkkkk     kkkkb  ",
                            "    skkk   kkks    ",
                            "                   ",
                            "    kkkkk    kkk   ",
                            "   kkwwkkk  kkwkk  ",
                            "   kwwwwkk  kwwwk  ",
                            "   kwwwkkk  kwwkk  ",
                            "   kkwkkkk  kkkkk  ",
                            "   kkkkkkk  kkkkk  ",
                            "   kkkkkkk  kkkkk  ",
                            "   kkkkkwk  kkkwk  ",
                            "   kkkkkkk  kkkkk  ",
                            "   kUUUUUk  kUUUk  ",
                            "   kuUUUuk  kuUuk  ",
                            "   kuuuuuk  kuuuk  ",
                            "    kuuuk    kuk   ",
                            "     kkk     kk    "], k)
        D.motif(L, 52, 67, ["b               b",
                            "bb             bb",
                            " brtktktktktktrb ",
                            "  RrrrrrrrrrrrR  ",
                            "   RrrllLllrR    ",
                            "     bbbbbbb     "], k)
        D.motif(L, 43, 64, [" ccc ", "cCCcc", " ccc "], k)
        D.motif(L, 70, 64, [" cc", "cCc", " cc"], k)


def rc_rat_et_toque(D):
    T = V.rotation((22.0, 20.0), -15)
    tp = lambda pts: [T(p) for p in pts]
    # la toque plissée : les creux entre les bouffants, l'ombre sous eux
    for x in (19.6, 24.2):
        trait_px(D, L, tp([(x, 9.6), (x + .2, 13.6)]), .55, 'toque:shade', sur=('toque',))
        trait_px(D, L, tp([(x - .7, 10.0), (x - .5, 13.4)]), .4, 'toque:hi', sur=('toque',))
    trait_px(D, L, tp([(14.8, 13.8), (29.0, 13.6)]), .7, 'toque:shade', sur=('toque',))
    trait_px(D, L, tp([(15.2, 17.8), (29.0, 17.6)]), .5, 'toque:deep', sur=('toque',))
    # le rat : contour du menton, dos éclairé, oreille, nez rose
    trait_px(D, L, tp([(24.2, 21.8), (27.0, 22.4), (29.4, 21.6)]), .45, 'rat:deep', sur=('rat',))
    trait_px(D, L, tp([(25.0, 18.6), (27.6, 18.2), (29.6, 19.2)]), .45, 'rat:hi', sur=('rat',))
    poly_px(D, L, tp(E(24.4, 18.8, .7, .7, 8)), 'museau:shade')
    poly_px(D, L, tp(E(32.4, 20.5, .5, .5, 6)), 'joue')


def rc_chaussures(D):
    for (x, y), m, c in ((V.PIEDS['B'], 'piedB', 'Jambe lointaine'), (V.PIEDS['A'], 'piedA', 'Jambe proche')):
        D.calque(c, c)
        poly_px(D, L, E(x - 2.0, y - 1.4, 1.8, .7), m + ':hi', sur=(m,))
        trait_px(D, L, [(x - 5.6, y + 1.4), (x + 5.6, y + 1.4)], .4, m + ':shade', sur=(m,))


def rc_details(D, nom):
    rc_chaussures(D)
    D.calque('Tête', 'Tête'); rc_veste(D); rc_tablier(D); rc_visage(D, nom)
    D.calque('Toque', 'Toque'); rc_rat_et_toque(D)
    return D


R = Riche(V, poids=.5, poids_tete=.66, poil=('rat',), metal=('or', 'ceinture'), details=rc_details)
R.brancher()
reprendre(sys.modules[__name__], V, 'majin_remingo_rc:96x120:normale')
