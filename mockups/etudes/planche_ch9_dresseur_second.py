# -*- coding: utf-8 -*-
# Les planches de comparaison (chapitre 9) : Kaibagrid Rocketmonster et
# Rylo Zorgeta, A/B/C côte à côte, attente + lancer grossis (plus proche
# voisin), plus une vignette à l'échelle du jeu à côté de Léon.
# Reprend planche_ch9_remingo.py. py planche.py [kaiba|rylo]
import os, sys
from PIL import Image, ImageDraw

ETU = r'C:\Jeu mata label\Jeu frisbee\claude local\mockups\etudes'
sys.path.insert(0, ETU)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 4, 2
# l'image du lancer montrée : la plus parlante (l'armé chez le duelliste)
T_LANCER = {'kaibagrid_rocketmonster': 0}
PERSOS = {
    'kaiba': ('kaibagrid_rocketmonster',
              'KAIBAGRID ROCKETMONSTER  —  chapitre 9, le dresseur de monstres de l\'Hydre d\'Umbra (la ménagerie)  —  3 propositions',
              [('A', '', 'Le duelliste en blanc', 'Kaiba + Team Rocket d\'abord : tour blanche, manteau au vent, disque de duel'),
               ('B', '_b', 'Le garde-chasse colosse', 'Hagrid d\'abord : montagne brune, barbe immense, il berce un bébé monstre'),
               ('C', '_c', 'Le chasseur en peau de bête', 'Monster Hunter d\'abord : armure de bête, casque-crâne, épée sur l\'épaule')]),
    'rylo': ('rylo_zorgeta',
             'RYLO ZORGETA  —  chapitre 9, le second de l\'Hydre d\'Umbra (avant le capitaine)  —  3 propositions',
             [('A', '', 'Le prince orgueilleux', 'Vegeta d\'abord : flamme de cheveux, armure, bras croisés, lames en X'),
              ('B', '_b', 'Le chevalier de l\'ombre', 'Kylo + Riku d\'abord : cape à capuche, mèches d\'argent, portail'),
              ('C', '_c', 'Le sabreur aux trois lames', 'Zoro d\'abord : bandeau vert, torse balafré, garde basse en A')]),
}


def main(cle):
    base, titre, propos = PERSOS[cle]
    poses = {}
    for lettre, suf, _, _ in propos:
        t = T_LANCER.get(base + suf, .3)
        poses[lettre] = (image(base + suf, 'attente', .25), image(base + suf, 'lancer', t))
    leon = image('leon', 'attente', 0)
    larg_col = 0
    for l in poses:
        w = sum(im.getbbox()[2] - im.getbbox()[0] for im, _ in poses[l]) * GRAND + 40
        larg_col = max(larg_col, w)
    larg_col += 60
    W, H = larg_col * 3 + 40, 1060
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), titre, font=police(26), fill=ENCRE)
    sol_grand, sol_petit = 660, 1026
    for i, (lettre, suf, nom, ligne) in enumerate(propos):
        x0 = 20 + i * larg_col
        d.rounded_rectangle((x0, 58, x0 + larg_col - 20, H - 16), 14, outline=(84, 94, 84), width=2)
        d.text((x0 + 18, 66), lettre, font=police(64), fill=(255, 210, 90))
        d.text((x0 + 76, 74), nom, font=police(26), fill=ENCRE)
        d.text((x0 + 76, 106), ligne, font=police(18, False), fill=GRIS)
        d.line((x0 + 14, sol_grand, x0 + larg_col - 34, sol_grand), fill=SOL, width=3)
        x = x0 + 24
        for (im, sol), legende in zip(poses[lettre], ('attente', 'lancer')):
            w = coller(out, im, x, sol_grand, sol, GRAND)
            d.text((x + w // 2 - 30, sol_grand + 10), legende, font=police(18, False), fill=GRIS)
            x += w + 40
        d.text((x0 + 24, 724), 'à l\'échelle du jeu, à côté de Léon (x%d)' % PETIT, font=police(18, False), fill=GRIS)
        d.line((x0 + 14, sol_petit, x0 + larg_col - 34, sol_petit), fill=SOL, width=2)
        x = x0 + 60
        x += coller(out, leon[0], x, sol_petit, leon[1], PETIT) + 30
        coller(out, poses[lettre][0][0], x, sol_petit, poses[lettre][0][1], PETIT)
    chemin = os.path.join(ETU, 'apercus_ch9_' + base + '.png')
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    for c in (sys.argv[1:] or ['kaiba', 'rylo']):
        main(c)
