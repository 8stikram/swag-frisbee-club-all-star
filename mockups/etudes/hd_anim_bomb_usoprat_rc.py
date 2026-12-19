# -*- coding: utf-8 -*-
# BOMB-USOPRAT (ch. 9), REPRISE C (19/12/2026) : le même ferrailleur maigre
# (Bomberman × Junkrat × Usopp ; hd_anim_bomb_usoprat_b.py, pas touché).
# Mêmes formes et couleurs ; redessinés à la main par-dessus :
#   - les FLAMMES en vraies langues de feu (cœur clair, bords rouges, sillons) ;
#   - les SANGLES : coutures, boucles, passants ; la salopette : coutures,
#     poche, pièce rapiécée au genou ; la botte : lacets, semelle cloutée ;
#   - les BOMBES : cerclage de la mèche, reflet net, rivets ; le PNEU : sculpture
#     des crans ; la jambe de bois-tuyau : bagues éclairées ;
#   - le VISAGE : joues creuses, pommettes, rides du sourire, dents inégales ;
#     torse : clavicules, côtes ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre,
# les teintes trop proches fusionnées pour rester sous 62 couleurs.
import sys, math
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px, couture
V = copie_de('bomb_usoprat_b')
L = 96
E = V.ellipse_pts


def rc_flammes(D):
    # les sillons rouges entre les langues, le cœur jaune de chaque langue
    for (bx, by), (tx, ty) in (((26.0, 11.0), (24.0, 4.6)), ((28.6, 10.6), (27.6, 1.6)),
                               ((31.0, 10.4), (32.4, .6)), ((33.6, 10.4), (36.6, 2.6)),
                               ((35.6, 10.8), (38.8, 5.6))):
        mx, my = (bx + tx) / 2, (by + ty) / 2
        trait_px(D, L, [(bx, by), (mx - .3, my), (tx, ty + 1.2)], .5, 'feu:hi', sur=('feu',))
    for pts in ([(25.4, 10.4), (25.0, 7.4)], [(27.6, 9.4), (26.8, 5.6)], [(30.0, 8.8), (29.8, 4.4)],
                [(32.4, 8.6), (33.2, 4.0)], [(34.8, 9.2), (36.2, 5.8)]):
        trait_px(D, L, pts, .45, 'feu:shade', sur=('feu',))
    # la base sombre, là où le feu sort du crâne
    trait_px(D, L, [(25.4, 12.2), (31.0, 11.6), (36.6, 11.8)], .6, 'feu:deep', sur=('feu',))
    # deux flammèches qui s'envolent
    D.motif(L, 47, 6, ["f", "F"], {'f': 'feu:hi', 'F': 'feu'})
    D.motif(L, 79, 8, [" f", "fF"], {'f': 'feu:hi', 'F': 'feu'})


def rc_visage(D, nom):
    tx, ty = V.TETE
    # les joues creuses, la pommette, les rides du sourire
    trait_px(D, L, [(28.4, 17.6), (29.6, 19.6), (31.4, 20.6)], .45, 'tete:shade', sur=('tete',))
    trait_px(D, L, [(27.6, 16.4), (29.4, 16.2)], .4, 'tete:hi', sur=('tete',))
    if nom != 'rire':
        D.px(L, [(53, 33, 'tete:deep'), (52, 32, 'tete:deep'), (72, 33, 'tete:deep'), (73, 32, 'tete:deep')],
             sur=('tete',))
    # un reflet net sur la visière, un éclat de suie sur le front
    trait_px(D, L, [(35.2, 11.4), (36.2, 12.8)], .4, 'canon', sur=('visiere',))
    poly_px(D, L, E(29.6, 13.4, .5, .4, 6), 'visiere:hi', sur=('visiere',))
    # le bout du nez : narine nette, reflet
    D.px(L, [(76, 32, 'nez:hi')], sur=('nez',))


def rc_torse(D):
    # les clavicules, les côtes, le nombril creux
    trait_px(D, L, [(25.6, 23.4), (28.2, 24.0)], .4, 'peau:shade', sur=('peau',))
    for y in (25.4, 30.4):
        trait_px(D, L, [(26.4, y), (28.6, y + .8)], .4, 'peau:shade', sur=('peau',))
    trait_px(D, L, [(25.0, 24.4), (24.8, 29.0)], .45, 'peau:hi', sur=('peau',))
    # la cartouchière : coutures, passants, boucle
    couture(D, L, [(32.4, 23.2), (25.6, 33.2)], 'sangle:hi')
    for gx, gy in ((32.0, 23.6), (30.2, 26.4), (28.2, 29.4), (26.0, 32.6)):
        trait_px(D, L, [(gx - .6, gy - .4), (gx + .6, gy + .4)], .35, 'sangle:deep', sur=('sangle',))
    poly_px(D, L, [(25.0, 32.8), (26.6, 32.8), (26.6, 34.4), (25.0, 34.4)], 'ferrure:shade')
    poly_px(D, L, [(25.4, 33.2), (26.2, 33.2), (26.2, 34.0), (25.4, 34.0)], 'sangle:deep')
    # les grenades : la rainure du milieu
    for gx, gy in ((31.4, 24.8), (29.4, 27.8), (27.4, 30.8)):
        trait_px(D, L, [(gx - 1.2, gy), (gx + 1.2, gy)], .3, 'lanceur:deep', sur=('lanceur',))
    # la salopette : coutures, poche, bouton éclairé
    couture(D, L, [(26.8, 32.0), (32.0, 31.6)], 'salopette:hi')
    couture(D, L, [(28.8, 36.8), (28.8, 39.4)], 'salopette:hi')
    poly_px(D, L, [(30.0, 37.0), (32.8, 36.8), (32.8, 39.2), (30.2, 39.4)], 'salopette:shade', sur=('salopette',))
    trait_px(D, L, [(30.0, 37.0), (32.8, 36.8)], .35, 'salopette:deep', sur=('salopette',))
    D.px(L, [(62, 57, 'bouton:hi')], sur=('bouton',))


def rc_jambes(D):
    # la jambe-tuyau : bagues éclairées, le manchon riveté
    D.calque('Jambe lointaine', 'Jambe lointaine')
    trait_px(D, L, [(30.6, 47.0), (34.2, 47.0)], .4, 'ferrure:hi', sur=('ferrure',))
    for x in (31.0, 33.8):
        D.px(L, [(int(x * 2), 96, 'ferrure:deep')], sur=('ferrure',))
    # la cuisse proche : pièce rapiécée, couture ; la botte : lacets, semelle cloutée
    D.calque('Jambe proche', 'Jambe proche')
    (hx, hy), (gx, gy), _ = V.JAMBE['A']
    poly_px(D, L, [(gx - 1.8, gy - 1.6), (gx + 1.4, gy - 1.8), (gx + 1.6, gy + 1.2), (gx - 1.6, gy + 1.4)],
            'jambeA:shade', sur=('jambeA',))
    couture(D, L, [(gx - 1.8, gy - 1.6), (gx + 1.4, gy - 1.8), (gx + 1.6, gy + 1.2)], 'jambeA:hi', pas=2)
    trait_px(D, L, [(hx + 1.6, hy + 1.0), (gx + 1.6, gy - 2.0)], .4, 'jambeA:deep', sur=('jambeA',))
    for y in (55.4, 56.6):
        trait_px(D, L, [(26.0, y), (27.6, y + .4)], .35, 'botte:hi', sur=('botte',))
    trait_px(D, L, [(22.8, 57.6), (29.8, 57.6)], .4, 'botte:shade', sur=('botte',))
    for x in (23.4, 25.6, 27.8, 30.0):
        D.px(L, [(int(x * 2), 118, 'ferrure')], sur=('botte',))


def rc_bombe(D, x, y):
    # la mèche cerclée, le reflet net, la fissure de la coque
    poly_px(D, L, [(x - .6, y - 2.0), (x + .6, y - 2.0), (x + .6, y - 1.5), (x - .6, y - 1.5)], 'ferrure:hi')
    trait_px(D, L, [(x - 1.2, y - .8), (x - .6, y - 1.3)], .35, 'bombe:hi', sur=('bombe',))
    trait_px(D, L, [(x + 1.6, y + .2), (x + .8, y + 1.4)], .4, 'bombe:deep', sur=('bombe',))


def rc_pneu(D):
    px_, py_ = V.PNEU
    for a in range(15, 360, 30):                                                            # la sculpture
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        trait_px(D, L, [(px_ + c * 4.0, py_ + s * 4.5), (px_ + c * 5.6, py_ + s * 6.3)], .4, 'pneu:deep',
                 sur=('pneu',))
    trait_px(D, L, [(px_ - 5.6, py_ - 3.0), (px_ - 3.2, py_ - 6.0)], .5, 'pneu:hi', sur=('pneu',))
    for a in range(0, 360, 90):                                                             # les boulons du moyeu
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        D.px(L, [(int((px_ + c * 2.4) * 2), int((py_ + s * 2.6) * 2), 'moyeu:deep')], sur=('moyeu',))
    trait_px(D, L, [(9.6, 28.0), (15.4, 28.0)], .35, 'cle:hi', sur=('cle',))
    for x, y in ((15.0, 19.8), (12.4, 38.0), (18.6, 38.8)):
        rc_bombe(D, x, y)


def rc_details(D, nom):
    D.calque('Pneu', 'Pneu'); rc_pneu(D)
    rc_jambes(D)
    D.calque('Corps', 'Corps'); rc_torse(D)
    D.calque('Tête', 'Tête'); rc_visage(D, nom)
    D.calque('Flammes', 'Flammes'); rc_flammes(D)
    D.calque('Bras proche', 'Bras proche')
    trait_px(D, L, [(25.2, 27.0), (24.4, 30.0)], .4, 'brasA:shade', sur=('brasA',))         # le biceps sec
    couture(D, L, [(22.2, 33.2), (24.8, 32.0)], 'bandage:shade')
    return D


R = Riche(V, poids=.5, poids_tete=.66, details=rc_details,
          metal=('ferrure', 'tige', 'canon', 'lanceur', 'moyeu', 'cle', 'brasB', 'visiere'))
R.brancher()
reprendre(sys.modules[__name__], V, 'bomb_usoprat_rc:96x120:normale')
