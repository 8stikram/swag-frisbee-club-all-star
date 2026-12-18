# -*- coding: utf-8 -*-
# LA PLANCHE DE MAJIN REMINGO RETENU (chapitre 9, 18/12/2026) : la
# proposition B (la boule gourmande) avec le gilet violet de Boo. Attente,
# lancer, charge et dash grossis (plus proche voisin), puis la vignette à
# l'échelle du jeu à côté de Léon.
# Lancer : py mockups/etudes/planche_ch9_remingo_v2.py -> apercus_ch9_remingo_v2.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 4, 2
NOM = 'majin_remingo_b'
POSES = [('attente', .25, 'attente'), ('lancer', .3, 'lancer'), ('charge', 1, 'charge (il aspire)'),
         ('dash', .25, 'dash (il roule)')]


def main():
    ims = [(image(NOM, a, t), leg) for a, t, leg in POSES]
    leon = image('leon', 'attente', 0)
    larg = sum(im.getbbox()[2] - im.getbbox()[0] for (im, _), _ in ims) * GRAND + 50 * len(ims) + 60
    W, H = max(larg, 1200), 1010
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), 'MAJIN REMINGO (ch. 9)  —  B « la boule gourmande » + le gilet de Boo', font=police(28),
           fill=ENCRE)
    d.text((24, 52), 'rose bonbon, gilet violet liseré d\'or ouvert devant, tablier bleu à carreaux, rat sous la toque',
           font=police(18, False), fill=GRIS)
    sol = 620
    d.line((20, sol, W - 20, sol), fill=SOL, width=3)
    x = 40
    for (im, s), leg in ims:
        w = coller(out, im, x, sol, s, GRAND)
        d.text((x + w // 2 - 50, sol + 10), leg, font=police(18, False), fill=GRIS)
        x += w + 50
    d.text((40, 680), 'à l\'échelle du jeu, à côté de Léon (x%d) : 1,5 fois sa taille' % PETIT,
           font=police(18, False), fill=GRIS)
    sol2 = 980
    d.line((20, sol2, W - 20, sol2), fill=SOL, width=2)
    x = 80
    x += coller(out, leon[0], x, sol2, leon[1], PETIT) + 30
    coller(out, ims[0][0][0], x, sol2, ims[0][0][1], PETIT)
    chemin = os.path.join(ICI, 'apercus_ch9_remingo_v2.png')
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    main()
