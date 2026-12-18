# -*- coding: utf-8 -*-
# LES PLANCHES DES DEUX RETENUS (chapitre 9, 18/12/2026) :
#   - DR MARIEGGBOULER, proposition C (l'œuf-mobile Maboul), sans moustache,
#     pilote en vrai Chopper (nez bleu, grand chapeau rose à X, bois) ;
#   - TORBJARIO FÉLISTEVE, proposition A (le nain de chantier), redessiné en
#     64 x 80 à la taille de Léon (un peu moins).
# Attente, lancer, charge et dash grossis (plus proche voisin), puis la
# vignette à l'échelle du jeu à côté de Léon.
# Lancer : py mockups/etudes/planche_ch9_medecin_charpentier_v2.py
#   -> apercus_ch9_dr_marieggbouler_v2.png et apercus_ch9_torbjario_v2.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 4, 2
PLANCHES = [
    ('dr_marieggbouler_c', 'apercus_ch9_dr_marieggbouler_v2.png',
     'DR MARIEGGBOULER (ch. 9)  —  C « l\'œuf-mobile Maboul », pilote Chopper',
     'capsule d\'Eggman peinte en plateau de Docteur Maboul, bras-pinces ; Chopper en blouse de Dr Mario, miroir frontal sur le chapeau',
     [('attente', .25, 'attente (elle flotte)'), ('lancer', .3, 'lancer (catapulte)'),
      ('charge', 1, 'charge (ça buzze)'), ('dash', .25, 'dash (il pique)')]),
    ('torbjario_felisteve', 'apercus_ch9_torbjario_v2.png',
     'TORBJARIO FÉLISTEVE (ch. 9)  —  A « le nain de chantier », en 64 x 80',
     'taille de Léon (un peu moins) : barbe rousse en nattes, bras-forge, casquette + salopette, t-shirt cyan + pioche, marteau doré',
     [('attente', 0, 'attente'), ('lancer', .3, 'lancer (il abat)'), ('charge', 1, 'charge'),
      ('dash', .25, 'dash (le bélier)')]),
]


def planche(nom, fichier, titre, ligne, poses):
    ims = [(image(nom, a, t), leg) for a, t, leg in poses]
    leon = image('leon', 'attente', 0)
    larg = sum(im.getbbox()[2] - im.getbbox()[0] for (im, _), _ in ims) * GRAND + 60 * len(ims) + 60
    W, H = max(larg, 1300), 1010
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), titre, font=police(28), fill=ENCRE)
    d.text((24, 52), ligne, font=police(18, False), fill=GRIS)
    sol = 620
    d.line((20, sol, W - 20, sol), fill=SOL, width=3)
    x = 40
    for (im, s), leg in ims:
        w = coller(out, im, x, sol, s, GRAND)
        d.text((x + w // 2 - 60, sol + 10), leg, font=police(18, False), fill=GRIS)
        x += w + 60
    d.text((40, 680), 'à l\'échelle du jeu, à côté de Léon (x%d), pixels de même taille' % PETIT,
           font=police(18, False), fill=GRIS)
    sol2 = 980
    d.line((20, sol2, W - 20, sol2), fill=SOL, width=2)
    x = 80
    x += coller(out, leon[0], x, sol2, leon[1], PETIT) + 30
    coller(out, ims[0][0][0], x, sol2, ims[0][0][1], PETIT)
    chemin = os.path.join(ICI, fichier)
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    for p in PLANCHES:
        planche(*p)
