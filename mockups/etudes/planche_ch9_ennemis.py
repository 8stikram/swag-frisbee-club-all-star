# -*- coding: utf-8 -*-
# LA PLANCHE DES ENNEMIS DU CHAPITRE 9 (18/12/2026) : les trois matelots-
# fusions de l'Hydre d'Umbra et les cinq monstres de Kaibagrid. Chacun en
# attente + lancer/attaque, grossis (plus proche voisin, même grossissement
# pour tous : les tailles se comparent), puis une rangée à l'échelle du jeu à
# côté de Léon.
# Lancer : py mockups/etudes/planche_ch9_ennemis.py -> apercus_ch9_ennemis.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 3, 2
ENNEMIS = [
    ('matelot_sabre', 'Matelot au sabre', 'bras recousu, jambe de bois, sabre'),
    ('matelot_canon', 'Matelot au tromblon', 'tricorne, crochet, avant-bras greffé'),
    ('matelot_costaud', 'Matelot costaud', 'tonneau, un gros bras, un maigre'),
    ('pikuriffleur', 'Pikuriffleur', 'Kuriboh, Pikachu, Niffleur, Scutter'),
    ('monstre_lucario', 'Monstre 2', 'Lucario, Tigrex, Guerrier Celtique, Hippogriffe'),
    ('monstre_mewtwo', 'Monstre 3', 'Mewtwo, Nargacuga, Magicien Sombre, Détraqueur'),
    ('monstre_rayquaza', 'Monstre 4', 'Rayquaza, Lagiacrus, Slifer, Basilic'),
    ('monstre_exodia', 'Monstre 5', 'Exodia, Dragon Blanc Ultime, Rathalos, Arceus'),
]
RANGEES = [ENNEMIS[:4], ENNEMIS[4:6], ENNEMIS[6:]]
POSES = [('attente', 0), ('lancer', .3)]


def main():
    W = 2300
    images = {n: [image(n, a, t) for a, t in POSES] for n, _, _ in ENNEMIS}
    leon = image('leon', 'attente', 0)
    haut = [max(im.getbbox()[3] - im.getbbox()[1] for n, _, _ in r for im, _ in images[n]) * GRAND for r in RANGEES]
    H = 100 + sum(h + 120 for h in haut) + 420
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), 'CHAPITRE 9  —  les ennemis : matelots-fusions de l\'Hydre d\'Umbra et monstres de Kaibagrid',
           font=police(28), fill=ENCRE)
    d.text((24, 52), 'chacun : attente puis lancer / attaque, grossis x%d (même grossissement pour tous)' % GRAND,
           font=police(18, False), fill=GRIS)
    y = 100
    for r, h in zip(RANGEES, haut):
        sol = y + h + 20
        d.line((20, sol, W - 20, sol), fill=SOL, width=3)
        x = 40
        for n, titre, refs in r:
            x0 = x
            for im, s in images[n]:
                x += coller(out, im, x, sol, s, GRAND) + 18
            d.text((x0, sol + 10), titre, font=police(20), fill=ENCRE)
            d.text((x0, sol + 36), refs, font=police(16, False), fill=GRIS)
            x += 70
        y = sol + 100
    d.text((40, y), 'à l\'échelle du jeu (x%d), à côté de Léon' % PETIT, font=police(20), fill=ENCRE)
    sol = y + 380
    d.line((20, sol, W - 20, sol), fill=SOL, width=2)
    x = 60
    x += coller(out, leon[0], x, sol, leon[1], PETIT) + 40
    d.text((60, sol + 8), 'Léon', font=police(16, False), fill=GRIS)
    for n, titre, _ in ENNEMIS:
        im, s = images[n][0]
        w = coller(out, im, x, sol, s, PETIT)
        x += w + 34
    chemin = os.path.join(ICI, 'apercus_ch9_ennemis.png')
    out.convert('RGB').save(chemin)
    print('planche :', chemin, out.size)


if __name__ == '__main__':
    main()
