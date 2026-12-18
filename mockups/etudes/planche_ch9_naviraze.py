# -*- coding: utf-8 -*-
# LES PLANCHES DE COMPARAISON DE LA NAVIGATRICE ET DU CANONNIER (chapitre 9,
# 18/12/2026) : pour NAVIRAZE et pour BOMB-USOPRAT, les trois propositions
# A, B, C côte à côte, en grand (plus proche voisin), la pose d'attente et
# une pose de lancer de chacune, et une vignette à l'échelle du jeu à côté de
# Léon (son attente, 64 x 80) pour juger la taille. Même mise en page que
# planche_ch9_remingo.py, dont on reprend les outils.
# Lancer : py mockups/etudes/planche_ch9_naviraze.py [naviraze|bomb_usoprat]
#   -> apercus_ch9_naviraze.png, apercus_ch9_bomb_usoprat.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 4, 2
PERSOS = {
    'naviraze': ('NAVIRAZE  —  chapitre 9, la navigatrice de l\'Hydre d\'Umbra  —  3 propositions', [
        ('A', 'naviraze', 'La tempête qui recalcule', 'Nami d\'abord : grande, Climat-Tact, sac de Dora, fée'),
        ('B', 'naviraze_b', 'L\'exploratrice recalculée', 'Dora d\'abord : grosse tête, sac-bulle de Waze'),
        ('C', 'naviraze_c', 'La mascotte GPS', 'Waze d\'abord : costume-bulle sur roues, ailes de Navi'),
    ], ('attente', 0), ('lancer', .3)),
    'bomb_usoprat': ('BOMB-USOPRAT  —  chapitre 9, le canonnier de l\'Hydre d\'Umbra  —  3 propositions', [
        ('A', 'bomb_usoprat', 'La bombe menteuse', 'Bob-omb d\'abord : bombe ronde, nez d\'Usopp, mèche en feu'),
        ('B', 'bomb_usoprat_b', 'Le ferrailleur efflanqué', 'Junkrat d\'abord : maigre, visière, lance-grenades'),
        ('C', 'bomb_usoprat_c', 'Le petit artificier', 'Bomberman d\'abord : gros casque, salopette, Bob-omb'),
    ], ('attente', 0), ('lancer', .3)),
}


def planche(cle):
    titre, propos, attente, lancer = PERSOS[cle]
    poses = {l: (image(nom, *attente), image(nom, *lancer)) for l, nom, _, _ in propos}
    leon = image('leon', 'attente', 0)

    larg_col = 0
    for l in poses:
        w = sum(im.getbbox()[2] - im.getbbox()[0] for im, _ in poses[l]) * GRAND + 40
        larg_col = max(larg_col, w)
    larg_col = max(larg_col + 60, 760)
    W = larg_col * 3 + 40
    # la hauteur des grands : le plus haut des dessins, posé sur le sol
    haut = max(s - im.getbbox()[1] for l in poses for im, s in poses[l]) * GRAND
    sol_grand = 150 + haut
    sol_petit = sol_grand + 90 + 120 * PETIT
    H = sol_petit + 36
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), titre, font=police(26), fill=ENCRE)
    for i, (lettre, nom, t, ligne) in enumerate(propos):
        x0 = 20 + i * larg_col
        d.rounded_rectangle((x0, 58, x0 + larg_col - 20, H - 16), 14, outline=(84, 94, 84), width=2)
        d.text((x0 + 18, 66), lettre, font=police(64), fill=(255, 210, 90))
        d.text((x0 + 76, 74), t, font=police(26), fill=ENCRE)
        d.text((x0 + 76, 106), ligne, font=police(18, False), fill=GRIS)
        d.line((x0 + 14, sol_grand, x0 + larg_col - 34, sol_grand), fill=SOL, width=3)
        x = x0 + 24
        for (im, sol), legende in zip(poses[lettre], ('attente', 'lancer')):
            w = coller(out, im, x, sol_grand, sol, GRAND)
            d.text((x + w // 2 - 30, sol_grand + 10), legende, font=police(18, False), fill=GRIS)
            x += w + 40
        # la vignette à l'échelle du jeu : le boss et Léon, pixels de même taille
        d.text((x0 + 24, sol_grand + 50), 'à l\'échelle du jeu, à côté de Léon (x%d)' % PETIT,
               font=police(18, False), fill=GRIS)
        d.line((x0 + 14, sol_petit, x0 + larg_col - 34, sol_petit), fill=SOL, width=2)
        x = x0 + 60
        x += coller(out, leon[0], x, sol_petit, leon[1], PETIT) + 30
        coller(out, poses[lettre][0][0], x, sol_petit, poses[lettre][0][1], PETIT)
    chemin = os.path.join(ICI, 'apercus_ch9_%s.png' % cle)
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    for cle in (sys.argv[1:] or list(PERSOS)):
        planche(cle)
