# -*- coding: utf-8 -*-
# NAVIRAZE, REPRISE C (19/12/2026) : la même navigatrice (Nami, le sac de
# Dora, la bulle Waze, la fée ; hd_anim_naviraze.py, pas touché). Son retour :
# « son corps est encore trop bizarre, pas humain ; ses bottes sont pires
# qu'avant ». Tête, cheveux, sac, Waze, fée et bâton gardent leurs formes ;
# le CORPS, les BRAS et les JAMBES sont redessinés en proportions d'anime,
# sur les mêmes articulations (mêmes pivots, mêmes animations) :
#   - épaules, poitrine, taille fine, hanches ; le haut rayé dont les rayures
#     s'arrondissent sur le volume ; le ventre nu, nombril ;
#   - bras effilés (épaule, coude, poignet), vraies mains (doigts, pouce) ;
#   - jambes galbées (cuisse, genou, mollet, cheville), jean à coutures,
#     plis au genou, revers ; BOTTINES de cuir à talon, ombrées ;
#   - le visage : cils, reflets des yeux, lèvres ; mèches des cheveux ;
#   - le sac de Dora : coutures, poche, boucle ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
from hd_boss_c2 import Riche, copie_de, reprendre, effacer_motifs, trait_px, poly_px, couture, fuseau
from hd_formes import Dessin
V = copie_de('naviraze')
L = 96
E = V.ellipse_pts
REFAITS = ('Corps', 'Bras lointain', 'Bras proche', 'Jambe lointaine', 'Jambe proche')


def rc_bras(D, pts, m, poing):
    (ex, ey), (cx, cy), (mx, my) = pts
    D.poly(fuseau([(ex, ey - .2, 3.2), ((ex + cx) / 2, (ey + cy) / 2, 2.6), (cx, cy, 2.1)]), m)      # le bras
    D.poly(fuseau([(cx, cy, 2.1), ((cx + mx) / 2, (cy + my) / 2 - .4, 2.3), (mx, my - .6, 1.6)]), m)  # l'avant-bras
    D.poly(E(ex, ey + .4, 1.9, 1.7, 14), m)                                                       # l'épaule ronde
    if poing:
        D.poly(E(mx, my + .6, 1.6, 1.5, 14), m)                                                   # le poing serré
        D.trait([(mx - 1.2, my + .2), (mx + 1.1, my + .1)], .35, m + ':shade')
        D.trait([(mx - 1.0, my + 1.0), (mx + 1.0, my + .9)], .3, m + ':shade')
    else:
        D.poly([(mx - 1.1, my - .4), (mx + 1.2, my - .4), (mx + 1.3, my + 1.6), (mx + .6, my + 2.8),
                (mx - .6, my + 2.8), (mx - 1.2, my + 1.4)], m)                                    # la main ouverte
        D.trait([(mx + .9, my), (mx + 1.8, my + 1.2)], .55, m)                                     # le pouce
        for dx in (-.5, .1, .6):
            D.trait([(mx + dx, my + 1.6), (mx + dx, my + 2.6)], .22, m + ':shade')


def rc_jambe(D, pts, m, bot):
    (hx, hy), (gx, gy), (cx_, cy_) = pts
    D.poly(fuseau([(hx, hy - 1.0, 5.4), ((hx + gx) / 2, (hy + gy) / 2, 4.4), (gx, gy, 3.3)]), m)    # la cuisse
    D.poly(fuseau([(gx, gy, 3.3), (gx + (cx_ - gx) * .35, gy + (cy_ - gy) * .35, 3.7), (cx_, cy_ - 1.2, 2.5)]), m)
    D.poly(E(gx, gy, 1.7, 1.4, 12), m)                                                             # le genou
    # la bottine de cuir à talon
    B_ = [(cx_ - 1.9, cy_ - 2.0), (cx_ + 1.7, cy_ - 2.2), (cx_ + 2.0, cy_ + .6), (cx_ + 4.4, cy_ + 1.8),
          (cx_ + 5.0, cy_ + 3.0), (cx_ + 4.8, cy_ + 3.6), (cx_ - 2.2, cy_ + 3.6), (cx_ - 2.4, cy_ + .6)]
    D.poly(B_, bot)
    D.rect(cx_ - 2.4, cy_ + 3.0, cx_ - .8, cy_ + 3.9, bot + ':deep')                               # le talon
    D.trait([(cx_ - .6, cy_ + 3.5), (cx_ + 5.0, cy_ + 3.5)], .5, bot + ':deep')                   # la semelle
    D.trait([(cx_ - 2.0, cy_ - 1.6), (cx_ + 1.8, cy_ - 1.8)], .7, bot + ':shade')                 # le revers


def rc_corps(D):
    # le cou, l'ombre du menton
    D.poly([(24.6, 19.4), (27.6, 19.4), (27.8, 23.8), (24.4, 23.8)], 'peau')
    D.poly([(24.6, 19.4), (27.6, 19.4), (27.4, 20.8), (24.8, 20.6)], 'peau:shade')
    # le haut rayé : épaules, poitrine ; les rayures s'arrondissent sur le volume
    def rayures(u, w):
        f = w - .045 * (u - 26.6) ** 2 + .9
        return 'rayure' if int((f - 23.0) / 1.5) % 2 else 'haut'
    D.poly([(20.6, 23.6), (24.2, 22.8), (28.6, 22.8), (31.8, 23.4), (32.8, 25.8), (32.8, 28.6), (31.4, 30.6),
            (21.6, 30.8), (20.2, 28.6), (19.8, 25.6)], rayures)
    D.trait([(24.2, 23.0), (26.0, 24.4), (28.2, 23.0)], .6, 'peau')                              # l'encolure
    D.trait([(21.4, 30.6), (31.4, 30.4)], .5, 'haut:deep')                                      # l'ourlet
    # le ventre nu : la taille fine, les hanches qui s'évasent
    D.poly([(21.6, 30.6), (31.4, 30.4), (30.4, 33.0), (30.6, 35.0), (31.6, 36.6), (20.6, 36.8), (21.8, 35.0),
            (22.2, 33.0)], 'peau')
    D.poly(E(26.8, 33.8, .35, .55, 8), 'peau:shade')                                            # le nombril
    D.trait([(26.6, 31.4), (26.7, 33.0)], .3, 'peau:shade')
    D.trait([(30.6, 31.0), (30.2, 33.4), (30.6, 35.6)], .6, 'peau:shade')                       # le flanc dans l'ombre
    # le jean taille basse sur les hanches
    D.poly([(20.6, 36.0), (31.6, 35.8), (32.4, 38.6), (31.8, 42.2), (25.8, 42.6), (25.4, 41.0), (24.8, 42.6),
            (20.0, 42.2), (19.8, 38.6)], 'jean')
    D.trait([(25.6, 36.6), (25.4, 40.4)], .4, 'jean:shade')                                     # la braguette
    D.trait([(30.6, 37.0), (29.4, 39.4)], .4, 'jean:shade')                                     # la poche
    D.trait([(20.6, 36.4), (31.6, 36.0)], 1.5, 'ceinture')                                      # l'écharpe d'Umbra
    D.trait([(21.0, 36.4), (19.4, 39.8), (20.2, 41.4)], .9, 'ceinture')                         # le nœud qui pend
    D.trait([(21.2, 35.8), (27.0, 35.6)], .4, 'ceinture:hi')
    D.poly(E(21.0, 36.6, .9, .8, 8), 'or')
    D.trait([(20.6, 24.2), (22.2, 30.8)], .9, 'sac:deep')                                       # la bretelle du sac


def rc_redessiner(D):
    """Remplace les formes du corps, des bras et des jambes à LEUR place dans
    l'ordre du dessin (le corps reste derrière la tête, le bras proche devant
    le bâton)."""
    N = Dessin(V.MAT)
    N.calque('Bras lointain', 'Bras lointain'); rc_bras(N, V.BRAS['B'], 'brasB', False)
    N.calque('Jambe lointaine', 'Jambe lointaine'); rc_jambe(N, V.JAMBE['B'], 'jambeB', 'sandaleB')
    N.calque('Jambe proche', 'Jambe proche'); rc_jambe(N, V.JAMBE['A'], 'jambeA', 'sandaleA')
    N.calque('Corps', 'Corps'); rc_corps(N)
    N.calque('Bras proche', 'Bras proche'); rc_bras(N, V.BRAS['A'], 'brasA', True)
    neuves = {}
    for f in N.formes: neuves.setdefault(f[4][1], []).append(f)
    out, faits = [], set()
    for f in D.formes:
        dos = f[4][1]
        if dos in REFAITS:
            if dos not in faits: out.extend(neuves[dos]); faits.add(dos)
            continue
        out.append(f)
    D.formes = out
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][1] not in REFAITS]


def rc_details_main(D, nom):
    # le jean : coutures extérieures, plis au genou, revers
    for (hx, hy), (gx, gy), (cx_, cy_) in (V.JAMBE['B'], V.JAMBE['A']):
        D.calque('Jambe lointaine' if hx > 25 else 'Jambe proche', 'Jambe lointaine' if hx > 25 else 'Jambe proche')
        m = 'jambeB' if hx > 25 else 'jambeA'
        couture(D, L, [(hx + 2.2, hy + .4), (gx + 1.5, gy), (cx_ + 1.1, cy_ - 2.4)], m + ':hi')
        trait_px(D, L, [(gx - 1.4, gy - .8), (gx + .4, gy - .2)], .45, m + ':shade', sur=(m,))
        trait_px(D, L, [(gx - 1.2, gy + .8), (gx + .6, gy + 1.2)], .45, m + ':shade', sur=(m,))
        trait_px(D, L, [(cx_ - 1.3, cy_ - 2.6), (cx_ + 1.2, cy_ - 2.8)], .6, m + ':hi', sur=(m,))
        b = 'sandaleB' if hx > 25 else 'sandaleA'
        trait_px(D, L, [(cx_ - 1.6, cy_ - 1.2), (cx_ - 1.4, cy_ + 2.4)], .45, b + ':hi', sur=(b,))
        poly_px(D, L, E(cx_ + 3.4, cy_ + 2.2, .8, .4), b + ':hi', sur=(b,))
        trait_px(D, L, [(cx_ + 1.4, cy_ - 1.4), (cx_ + 1.8, cy_ + 1.0)], .45, b + ':deep', sur=(b,))
    # le tatouage, de retour sur l'épaule proche
    D.calque('Bras proche', 'Bras proche')
    D.motif(L, 38, 52, [" t ", "tmt", " t "], {'t': 'tatouage', 'm': 'mandarine'})
    # le sac de Dora : coutures, poche, boucle
    D.calque('Sac', 'Sac')
    couture(D, L, [(12.8, 29.4), (12.8, 38.4), (20.4, 38.4)], 'sac:hi')
    poly_px(D, L, [(13.6, 32.6), (17.4, 32.4), (17.6, 37.2), (13.8, 37.4)], 'sac:shade', sur=('sac',))
    trait_px(D, L, [(13.6, 32.6), (17.4, 32.4)], .45, 'sac:deep', sur=('sac',))
    poly_px(D, L, E(15.6, 28.6, .7, .6, 8), 'or')
    # les cheveux : mèches nettes (sillons, fils clairs)
    D.calque('Cheveux', 'Cheveux')
    for pts in ([(16.0, 16.0), (15.6, 22.0), (16.8, 28.0)], [(19.6, 13.0), (19.2, 19.6), (20.0, 26.0), (18.8, 32.0)],
                [(22.4, 14.6), (22.0, 20.8), (22.8, 27.0)]):
        trait_px(D, L, pts, .45, 'cheveuxB:deep', sur=('cheveuxB',))
        trait_px(D, L, [(x - .7, y + .4) for x, y in pts], .4, 'cheveuxB:hi', sur=('cheveuxB',))
    D.calque('Tête', 'Tête')
    for pts in ([(23.0, 9.4), (21.4, 13.0), (21.0, 17.0)], [(27.0, 8.2), (25.6, 10.6)], [(31.0, 8.6), (32.6, 11.0)]):
        trait_px(D, L, pts, .4, 'cheveux:deep', sur=('cheveux',))
    trait_px(D, L, [(21.6, 10.6), (20.4, 14.0)], .4, 'cheveux:hi', sur=('cheveux',))
    # le visage : cils, reflets, lèvres (par-dessus le sien)
    k = {'k': 'oeil', 'w': 'blanc', 'm': 'bouche', 'M': 'bouche:deep', 'l': 'bouche:hi'}
    D.motif(L, 50, 27, ["k        k"], k)
    if nom != 'gps':
        D.motif(L, 52, 29, ["w"], k); D.motif(L, 60, 29, ["w"], k)
    if nom == 'normale':
        D.motif(L, 56, 38, ["     M", "MMmmM ", " llM  "], k)


def rc_details(D, nom):
    rc_redessiner(D)
    rc_details_main(D, nom)
    return D


R = Riche(V, poids=.5, poids_tete=.66, poil=('cheveux', 'cheveuxB'), metal=('baton', 'or', 'bague'),
          details=rc_details)
R.brancher()
reprendre(sys.modules[__name__], V, 'naviraze_rc:96x120:normale')
