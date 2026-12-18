# -*- coding: utf-8 -*-
# LA PLANCHE AVANT / APRÈS DES CINQ MONSTRES DE KAIBAGRID (18/12/2026).
# Retours du joueur : « on dirait des traits, ce n'est pas naturel » (corps
# refaits en vraies masses) et « les couleurs doivent mieux matcher »
# (une dominante, une seconde, un accent par monstre). Avant = les fiches
# figées hd_anim_<id>_v1.py ; après = hd_anim_<id>.py. Attente + attaque,
# grossis x3 (même grossissement pour tous), puis la rangée à côté de Léon.
# Lancer : py mockups/etudes/planche_ch9_monstres_v2.py -> apercus_ch9_monstres_v2.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, PETIT = 3, 2
MONSTRES = [
    ('pikuriffleur', 'Pikuriffleur', 'Kuriboh, Pikachu, Niffleur, Scutter',
     [('#b0743c', 'brun'), ('#ffd040', 'jaune'), ('#ee3a34', 'joues')]),
    ('monstre_lucario', 'Monstre 2', 'Lucario, Tigrex, Guerrier Celtique, Hippogriffe',
     [('#3e6ed6', 'bleu'), ('#e8c888', 'sable'), ('#262a44', 'noir-bleu')]),
    ('monstre_mewtwo', 'Monstre 3', 'Mewtwo, Nargacuga, Magicien Sombre, Détraqueur',
     [('#2a2238', 'noir violacé'), ('#d6c4e6', 'lilas'), ('#f02a48', 'rouge')]),
    ('monstre_rayquaza', 'Monstre 4', 'Rayquaza, Lagiacrus, Slifer, Basilic',
     [('#36a07a', 'jade'), ('#f0c850', 'or'), ('#a8283a', 'lie-de-vin')]),
    ('monstre_exodia', 'Monstre 5', 'Exodia, Dragon Blanc Ultime, Rathalos, Arceus',
     [('#f2ead6', 'ivoire'), ('#d8945a', 'ocre'), ('#f0c848', 'or'), ('#cc3a28', 'rouge'), ('#3ab4ff', 'yeux')]),
]
POSES = [('attente', 0), ('lancer', .3)]


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def main():
    W = 2400
    imgs = {}
    for n, *_ in MONSTRES:
        imgs[n] = ([image(n + '_v1', a, t) for a, t in POSES], [image(n, a, t) for a, t in POSES])
    leon = image('leon', 'attente', 0)
    hauts = [max(im.getbbox()[3] - im.getbbox()[1] for paire in imgs[n] for im, _ in paire) * GRAND
             for n, *_ in MONSTRES]
    H = 110 + sum(h + 110 for h in hauts) + 440
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), 'CHAPITRE 9  —  les 5 monstres de Kaibagrid : AVANT / APRÈS', font=police(28), fill=ENCRE)
    d.text((24, 52), 'corps refaits en vraies masses (épaules, cuisses, cous épais, ailes en os + membrane ou plumes, '
           'queues qui s\'affinent) ; une palette par monstre : dominante, seconde, accent. Grossis x%d.' % GRAND,
           font=police(18, False), fill=GRIS)
    y = 110
    for (n, titre, refs, pal), h in zip(MONSTRES, hauts):
        sol = y + h + 10
        d.line((20, sol, W - 20, sol), fill=SOL, width=3)
        x = 40
        for j, (paire, leg) in enumerate(zip(imgs[n], ('avant', 'après'))):
            x0 = x
            for im, s in paire:
                x += coller(out, im, x, sol, s, GRAND) + 16
            d.text((x0, y - 6), leg, font=police(20), fill=ENCRE if j else GRIS)
            x += 60
            if j == 0:
                d.line((x - 30, y, x - 30, sol), fill=SOL, width=2)
        d.text((40, sol + 10), titre, font=police(20), fill=ENCRE)
        d.text((40 + 150, sol + 14), refs, font=police(16, False), fill=GRIS)
        cx = x + 20
        for coul, nom in pal:                                                              # la palette
            d.rectangle((cx, sol - 70, cx + 44, sol - 30), fill=rgb(coul))
            d.text((cx, sol - 24), nom, font=police(14, False), fill=GRIS)
            cx += 90
        y = sol + 100
    d.text((40, y), 'à l\'échelle du jeu (x%d), à côté de Léon' % PETIT, font=police(20), fill=ENCRE)
    sol = y + 380
    d.line((20, sol, W - 20, sol), fill=SOL, width=2)
    x = 60
    x += coller(out, leon[0], x, sol, leon[1], PETIT) + 40
    d.text((60, sol + 8), 'Léon', font=police(16, False), fill=GRIS)
    for n, *_ in MONSTRES:
        im, s = imgs[n][1][0]
        x += coller(out, im, x, sol, s, PETIT) + 40
    chemin = os.path.join(ICI, 'apercus_ch9_monstres_v2.png')
    out.convert('RGB').save(chemin)
    print('planche :', chemin, out.size)


if __name__ == '__main__':
    main()
