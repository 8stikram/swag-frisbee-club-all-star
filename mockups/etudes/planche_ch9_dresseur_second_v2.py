# -*- coding: utf-8 -*-
# Planches v2 (chapitre 9) : Kaibagrid D seul (attente, lancer, charge, dash)
# et Rylo D/E/F (attente + lancer), chacun avec sa vignette à l'échelle du jeu
# à côté de Léon. py planche_v2.py [kaiba|rylo]
import os, sys
from PIL import Image, ImageDraw

ETU = r'C:\Jeu mata label\Jeu frisbee\claude local\mockups\etudes'
sys.path.insert(0, ETU)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 4, 2
PERSOS = {
    'kaiba': ('apercus_ch9_kaibagrid_v2.png',
              'KAIBAGRID ROCKETMONSTER  —  chapitre 9, le dresseur de monstres (la ménagerie)  —  proposition D (A + B)',
              [('D', 'kaibagrid_rocketmonster_d', 'Le duelliste et son petit',
                'Carrure du duelliste (grand, mince, manteau blanc au col haut) ; barbe hirsute courte, bébé monstre '
                'sur l\'épaule, fourrure ; disque de duel, logo d\'Umbra, crâne d\'épaule, épée d\'os',
                [('attente', .25, 'attente (il toise)'), ('lancer', .3, 'lancer (la carte)'),
                 ('charge', .99, 'charge (la devise)'), ('dash', .3, 'dash (il glisse)')])]),
    'rylo': ('apercus_ch9_rylo_zorgeta_v2.png',
             'RYLO ZORGETA  —  chapitre 9, le second de l\'Hydre d\'Umbra  —  3 nouvelles propositions (noir, acier, argent, rouge)',
             [('D', 'rylo_zorgeta_d', 'Le prince noir',
               'Flamme noire, mèches d\'argent, bras croisés, deux lames en Λ, cape',
               [('attente', .25, 'attente'), ('lancer', .3, 'lancer')]),
              ('E', 'rylo_zorgeta_e', 'Le chevalier encapuchonné',
               'Grande cape-triangle, capuche, flamme d\'argent, lame dressée',
               [('attente', .25, 'attente'), ('lancer', .3, 'lancer')]),
              ('F', 'rylo_zorgeta_f', 'Le démon aux trois lames',
               'Bandeau noir, garde basse, une lame au-dessus de la tête',
               [('attente', .25, 'attente'), ('lancer', .3, 'lancer')])]),
}


def main(cle):
    fichier, titre, cols = PERSOS[cle]
    imgs = {c[0]: [image(c[1], a, t) for a, t, _ in c[4]] for c in cols}
    leon = image('leon', 'attente', 0)
    larg = max(sum(im.getbbox()[2] - im.getbbox()[0] for im, _ in imgs[c[0]]) * GRAND + 50 * len(c[4]) for c in cols)
    larg = max(larg + 40, 760)
    W, H = larg * len(cols) + 40, 1080
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), titre, font=police(26), fill=ENCRE)
    sol_grand, sol_petit = 680, 1046
    for i, (lettre, nom, nom_titre, ligne, poses) in enumerate(cols):
        x0 = 20 + i * larg
        d.rounded_rectangle((x0, 58, x0 + larg - 20, H - 16), 14, outline=(84, 94, 84), width=2)
        d.text((x0 + 18, 66), lettre, font=police(64), fill=(255, 210, 90))
        d.text((x0 + 76, 74), nom_titre, font=police(26), fill=ENCRE)
        d.text((x0 + 76, 106), ligne, font=police(18, False), fill=GRIS)
        d.line((x0 + 14, sol_grand, x0 + larg - 34, sol_grand), fill=SOL, width=3)
        x = x0 + 24
        for (im, sol), (_, _, legende) in zip(imgs[lettre], poses):
            w = coller(out, im, x, sol_grand, sol, GRAND)
            d.text((x + w // 2 - 40, sol_grand + 10), legende, font=police(18, False), fill=GRIS)
            x += w + 50
        d.text((x0 + 24, 744), 'à l\'échelle du jeu, à côté de Léon (x%d)' % PETIT, font=police(18, False), fill=GRIS)
        d.line((x0 + 14, sol_petit, x0 + larg - 34, sol_petit), fill=SOL, width=2)
        x = x0 + 60
        x += coller(out, leon[0], x, sol_petit, leon[1], PETIT) + 30
        coller(out, imgs[lettre][0][0], x, sol_petit, imgs[lettre][0][1], PETIT)
    chemin = os.path.join(ETU, fichier)
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    for c in (sys.argv[1:] or ['kaiba', 'rylo']):
        main(c)
