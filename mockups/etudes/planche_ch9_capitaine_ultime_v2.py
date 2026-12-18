# -*- coding: utf-8 -*-
# LA PLANCHE DE LA FORME ULTIME DU CAPITAINE, REFAITE (chapitre 9, 19/12/2026) :
# Dark Ganondara Noire, « le Seigneur » (proposition C choisie) redessiné à
# zéro dans hd_anim_dark_ganondara_ultime.py.
#   - en haut, à la même échelle de pixels : Léon (64 x 80), le capitaine
#     normal (H, 96 x 120) et la forme ultime (192 x 240), sur un même sol ;
#   - dessous, ses images animées : attente, marche, lancer, dash, charge
#     (pour vérifier qu'aucun trou n'apparaît dans la cape).
# Lancer : py mockups/etudes/planche_ch9_capitaine_ultime_v2.py
#          -> apercus_ch9_capitaine_ultime_v3.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, ANIM = 3, 2
OR = (255, 206, 72)
NOM = 'dark_ganondara_ultime'
RANGS = [
    ('attente et marche', [('attente', 0, 'attente'), ('attente', .5, 'attente (le sabre a tourné)'),
                           ('course', 0, 'marche 1'), ('course', .25, 'marche 2'), ('course', .5, 'marche 3'),
                           ('course', .75, 'marche 4')]),
    ('lancer, dash, charge', [('lancer', 0, 'lancer 1'), ('lancer', .15, 'lancer 2'), ('lancer', .32, 'lancer 3'),
                              ('dash', .25, 'dash 1'), ('dash', .6, 'dash 2'), ('charge', 1, 'charge')]),
]


def main():
    leon = image('leon', 'attente', 0)
    capitaine = image('dark_ganondara_h', 'attente', 0)
    ultime = image(NOM, 'attente', 0)
    rangs = [(titre, [(image(NOM, a, t), leg) for a, t, leg in liste]) for titre, liste in RANGS]
    larg = lambda im: im.getbbox()[2] - im.getbbox()[0]
    haut = lambda im, s: s - im.getbbox()[1]

    W = max(1800, max(sum(larg(im) * ANIM + 50 for (im, _), _ in r) + 80 for _, r in rangs))
    h_rang = haut(*ultime) * GRAND
    h_anim = max(haut(im, s) for _, r in rangs for (im, s), _ in r) * ANIM
    H = 130 + h_rang + 110 + len(rangs) * (h_anim + 110) + 20
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), 'Chapitre 9 — Dark Ganondara Noire : la FORME ULTIME « le Seigneur », refaite à zéro',
           font=police(30), fill=ENCRE)
    d.text((24, 56), 'ombres en rampes (pas de boules), crocodile soudé au gantelet, crochet en pic, armure à plaques, '
           'Susano rouge sabre laser qui l\'enveloppe DERRIÈRE ET DEVANT (casque à cornes autour de la tête, mentonnière, côtes et plaques d\'épaule translucides par-devant, coque, côtes translucides), visage de bête, bras de ténèbres '
           'et trou noir, sabres plus longs, cape pleine derrière lui.',
           font=police(18, False), fill=GRIS)
    d.text((24, 82), 'Le perso est dessiné en 192 × 240 (deux fois les grands), pixels de même taille que tout le monde (ici ×%d) ; '
           'la toile fait 224 × 264 pour laisser déborder les sabres, le casque et la coque du Susano.' % GRAND,
           font=police(18, False), fill=GRIS)

    # ---- la rangée à l'échelle : Léon, le capitaine normal, la forme ultime
    sol = 130 + h_rang
    d.line((20, sol, W - 20, sol), fill=SOL, width=3)
    x = 60
    for (im, s), leg in ((leon, 'Léon (64 × 80)'), (capitaine, 'le capitaine (H, 96 × 120)'),
                         (ultime, 'la forme ultime (perso 192 × 240)')):
        w = coller(out, im, x, sol, s, GRAND)
        d.text((x, sol + 10), leg, font=police(20, False), fill=GRIS)
        x += max(w, 220) + 70
    # ---- les détails en gros plan (×5) : le visage, le crocodile et son crochet
    im = ultime[0]
    import hd_anim                                    # le coin du repère du perso dans la boîte de sortie
    ox, oy = hd_anim.OX + hd_anim.P.DECALAGE[0], hd_anim.OY + hd_anim.P.DECALAGE[1]
    for (u0, v0, u1, v1), leg in (((17, 1, 36, 27), 'le visage de la bête (×5)'),
                                  ((4, 29, 23, 58), 'le crocodile soudé au gantelet, le crochet en pic (×5)')):
        c = im.crop((ox + u0 * 4, oy + v0 * 4, ox + u1 * 4, oy + v1 * 4))
        fond = Image.new('RGBA', c.size, FOND + (255,))
        fond.alpha_composite(c)
        c = fond.resize((c.width * 5, c.height * 5), Image.NEAREST)
        out.alpha_composite(c, (x, sol - c.height))
        d.text((x, sol + 10), leg, font=police(20, False), fill=GRIS)
        x += c.width + 60

    # ---- ses images animées (×2)
    y = sol + 110
    for titre, r in rangs:
        d.text((24, y - 30), titre, font=police(22), fill=OR)
        sol_a = y + 20 + h_anim
        d.line((20, sol_a, W - 20, sol_a), fill=SOL, width=2)
        x = 40
        for (im, s), leg in r:
            w = coller(out, im, x, sol_a, s, ANIM)
            d.text((x, sol_a + 6), leg, font=police(16, False), fill=GRIS)
            x += w + 50
        y = sol_a + 110
    chemin = os.path.join(ICI, 'apercus_ch9_capitaine_ultime_v3.png')
    out.convert('RGB').save(chemin)
    print('planche :', chemin, out.size)


if __name__ == '__main__':
    main()
