# -*- coding: utf-8 -*-
# Les planches de comparaison A/B/C du médecin et du charpentier (ch. 9),
# reprises de planche_ch9_remingo.py. py planche.py
import os, sys
ET = r'C:\Jeu mata label\Jeu frisbee\claude local\mockups\etudes'
sys.path.insert(0, ET)
os.chdir(ET)
from PIL import Image, ImageDraw
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 4, 2

PERSOS = {
    'dr_marieggbouler': ('DR MARIEGGBOULER  —  chapitre 9, le médecin de l\'Hydre d\'Umbra (l\'infirmerie)  —  3 propositions', [
        ('A', 'dr_marieggbouler', 'L\'œuf en blouse', 'Eggman d\'abord : corps-œuf, moustache, chapeau de Chopper'),
        ('B', 'dr_marieggbouler_b', 'Le renne colosse', 'Chopper d\'abord : armoire à fourrure, bois en couronne'),
        ('C', 'dr_marieggbouler_c', 'L\'œuf-mobile Maboul', 'Petit renne pilote, capsule peinte en plateau'),
    ]),
    'torbjario_felisteve': ('TORBJARIO FÉLISTEVE  —  chapitre 9, le charpentier de l\'Hydre d\'Umbra (l\'atelier)  —  3 propositions', [
        ('A', 'torbjario_felisteve', 'Le nain de chantier', 'Torbjörn d\'abord : tonneau, barbe tressée, bras-forge'),
        ('B', 'torbjario_felisteve_b', 'Le bloc', 'Steve d\'abord : tout en pavés, fourneau au bras'),
        ('C', 'torbjario_felisteve_c', 'Le marteau sauteur', 'Félix + Mario d\'abord : élancé, tourelle au dos'),
    ]),
}


def planche(cle):
    titre, propos = PERSOS[cle]
    poses = {}
    for lettre, nom, _, _ in propos:
        t_att = {'torbjario_felisteve': 0}.get(nom, .25)            # une image d'attente posée, visage « normale »
        poses[lettre] = (image(nom, 'attente', t_att), image(nom, 'lancer', .3))
    leon = image('leon', 'attente', 0)
    larg_col = 0
    for l in poses:
        w = sum(im.getbbox()[2] - im.getbbox()[0] for im, _ in poses[l]) * GRAND + 40
        larg_col = max(larg_col, w)
    larg_col += 60
    W, H = larg_col * 3 + 40, 1030
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), titre, font=police(26), fill=ENCRE)
    sol_grand, sol_petit = 640, 996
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
        d.text((x0 + 24, 704), 'à l\'échelle du jeu, à côté de Léon (x%d)' % PETIT, font=police(18, False), fill=GRIS)
        d.line((x0 + 14, sol_petit, x0 + larg_col - 34, sol_petit), fill=SOL, width=2)
        x = x0 + 60
        x += coller(out, leon[0], x, sol_petit, leon[1], PETIT) + 30
        coller(out, poses[lettre][0][0], x, sol_petit, poses[lettre][0][1], PETIT)
    chemin = os.path.join(ET, 'apercus_ch9_%s.png' % cle)
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    for c in (sys.argv[1:] or PERSOS):
        planche(c)
