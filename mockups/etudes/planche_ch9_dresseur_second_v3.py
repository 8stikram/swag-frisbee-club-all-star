# -*- coding: utf-8 -*-
# Planche v3 (chapitre 9) : Kaibagrid D (course, dash, lancer : pour juger le
# manteau) et Rylo D « plus Vegeta, Sasuke » (attente, lancer, charge, dash),
# chacun avec sa vignette à l'échelle du jeu à côté de Léon. Une bande par perso.
import os, sys
from PIL import Image, ImageDraw

ETU = r'C:\Jeu mata label\Jeu frisbee\claude local\mockups\etudes'
sys.path.insert(0, ETU)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 4, 2
FICHIER = 'apercus_ch9_dresseur_second_v3.png'
BANDES = [
    ('kaibagrid_rocketmonster_d', 'KAIBAGRID ROCKETMONSTER D — le manteau revu',
     'Le pan arrière en deux morceaux : le haut suit le buste, la traîne suit avec un temps de retard ; le col reste '
     'sur le buste ; plus de pan rigide ni de trou',
     [('course', .1, 'course'), ('course', .35, 'course (plus loin)'), ('dash', .3, 'dash'), ('dash', .7, 'dash (fin)'),
      ('lancer', .5, 'lancer')]),
    ('rylo_zorgeta_d', 'RYLO ZORGETA D — plus Vegeta, plus Sasuke',
     'Flamme noire droite, pointe en V, tempes dégarnies ; sourcils froncés, œil rouge ; grandes épaulières ; col '
     'ouvert, grosse corde violette nouée à la taille ; 3 sabres (un dans la bouche)',
     [('attente', .25, 'attente'), ('lancer', .3, 'lancer (Final Flash)'), ('charge', .99, 'charge'),
      ('dash', .4, 'dash')]),
]


def main():
    leon = image('leon', 'attente', 0)
    bandes = [(nom, t, l, [(image(nom, a, tt), lg) for a, tt, lg in poses]) for nom, t, l, poses in BANDES]
    larg = max(sum(im.getbbox()[2] - im.getbbox()[0] for (im, _), _ in imgs) * GRAND + 50 * len(imgs)
               for _, _, _, imgs in bandes) + 520
    HB = 670
    W, H = larg + 40, 70 + HB * len(bandes)
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), 'Chapitre 9, l\'Hydre d\'Umbra  —  le dresseur et le second, version 3', font=police(26),
           fill=ENCRE)
    for i, (nom, titre, ligne, imgs) in enumerate(bandes):
        y0 = 60 + i * HB
        d.rounded_rectangle((20, y0, W - 20, y0 + HB - 16), 14, outline=(84, 94, 84), width=2)
        d.text((40, y0 + 10), titre, font=police(26), fill=(255, 210, 90))
        d.text((40, y0 + 44), ligne, font=police(18, False), fill=GRIS)
        sol = y0 + HB - 70
        d.line((34, sol, W - 34, sol), fill=SOL, width=3)
        x = 44
        for (im, s), lg in imgs:
            w = coller(out, im, x, sol, s, GRAND)
            d.text((x + w // 2 - 40, sol + 10), lg, font=police(18, False), fill=GRIS)
            x += w + 50
        # la vignette à l'échelle du jeu
        x += 30
        d.line((x - 20, y0 + 90, x - 20, sol), fill=(84, 94, 84), width=2)
        d.text((x, y0 + 90), 'à l\'échelle du jeu', font=police(18, False), fill=GRIS)
        d.text((x, y0 + 112), 'à côté de Léon (x%d)' % PETIT, font=police(18, False), fill=GRIS)
        x += coller(out, leon[0], x, sol, leon[1], PETIT) + 24
        v, vs = image(nom, 'attente', .25)
        coller(out, v, x, sol, vs, PETIT)
    chemin = os.path.join(ETU, FICHIER)
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    main()
