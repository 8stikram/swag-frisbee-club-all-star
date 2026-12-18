# -*- coding: utf-8 -*-
# LES PLANCHES DE NAVIRAZE ET DE BOMB-USOPRAT RETENUS (chapitre 9, 18/12/2026) :
#   - NAVIRAZE A « la tempête qui recalcule » + la bulle Waze qui flotte à
#     côté d'elle comme la fée Navi ;
#   - BOMB-USOPRAT B « le ferrailleur efflanqué », retouché (« trop
#     Pinocchio ») : nez court au bout rond, peau rosée, plus de bombes.
# Attente, lancer, charge et dash grossis (plus proche voisin), puis la
# vignette à l'échelle du jeu à côté de Léon.
# Lancer : py mockups/etudes/planche_ch9_naviraze_v2.py [naviraze|bomb_usoprat]
#   -> apercus_ch9_naviraze_v2.png / apercus_ch9_bomb_usoprat_v2.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 4, 2
PERSOS = {
    'naviraze': dict(
        nom='naviraze', sortie='apercus_ch9_naviraze_v2.png',
        titre='NAVIRAZE (ch. 9)  —  A « la tempête qui recalcule » + la bulle Waze',
        sous='le « drip » de Nami et le sac de Dora gardés ; la bulle Waze souriante flotte à côté d\'elle, '
             'avec la fée Navi',
        poses=[('attente', .25, 'attente (métronome)'), ('lancer', .3, 'lancer'),
               ('charge', 1, 'charge (l\'orage monte)'), ('dash', .25, 'dash')]),
    'bomb_usoprat': dict(
        nom='bomb_usoprat_b', sortie='apercus_ch9_bomb_usoprat_v2.png',
        titre='BOMB-USOPRAT (ch. 9)  —  B « le ferrailleur efflanqué », retouché',
        sous='nez court au bout rond, peau rosée salie, bras mécanique et jambe-tuyau, cartouchière, '
             'Bob-ombs sur le pneu, visière cerclée',
        poses=[('attente', .25, 'attente (il ricane)'), ('lancer', .3, 'lancer'),
               ('charge', 1, 'charge'), ('dash', .25, 'dash')]),
}


def main(cle):
    P = PERSOS[cle]
    ims = [(image(P['nom'], a, t), leg) for a, t, leg in P['poses']]
    leon = image('leon', 'attente', 0)
    larg = sum(im.getbbox()[2] - im.getbbox()[0] for (im, _), _ in ims) * GRAND + 50 * len(ims) + 60
    haut = max(im.getbbox()[3] - im.getbbox()[1] for (im, _), _ in ims) * GRAND
    sol = max(620, 100 + haut)                       # le bâton levé ne doit pas toucher le titre
    W, H = max(larg, 1200), sol + 390
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), P['titre'], font=police(28), fill=ENCRE)
    d.text((24, 52), P['sous'], font=police(18, False), fill=GRIS)
    d.line((20, sol, W - 20, sol), fill=SOL, width=3)
    x = 40
    for (im, s), leg in ims:
        w = coller(out, im, x, sol, s, GRAND)
        d.text((x + w // 2 - 60, sol + 10), leg, font=police(18, False), fill=GRIS)
        x += w + 50
    d.text((40, sol + 60), 'à l\'échelle du jeu, à côté de Léon (x%d) : 1,5 fois sa taille' % PETIT,
           font=police(18, False), fill=GRIS)
    sol2 = sol + 360
    d.line((20, sol2, W - 20, sol2), fill=SOL, width=2)
    x = 80
    x += coller(out, leon[0], x, sol2, leon[1], PETIT) + 30
    coller(out, ims[0][0][0], x, sol2, ims[0][0][1], PETIT)
    chemin = os.path.join(ICI, P['sortie'])
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    for c in (sys.argv[1:] or list(PERSOS)):
        main(c)
