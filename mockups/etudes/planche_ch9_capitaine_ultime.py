# -*- coding: utf-8 -*-
# LA PLANCHE DE LA FORME ULTIME DU CAPITAINE (chapitre 9, 18/12/2026) :
# Dark Ganondara Noire, sa phase finale (à zéro, il revient, toute sa vie,
# transformé). Trois propositions A, B, C, dessinées en 192 x 240 (deux fois
# la grille des grands persos, sa demande : « un bon x2 en pixels »).
#   - en haut, à la même échelle de pixels : Léon (64 x 80), le capitaine
#     normal (H, 96 x 120), puis A, B et C, sur un même sol ;
#   - dessous, une ligne d'animation par proposition : attente, lancer,
#     charge, dash, course.
# Lancer : py mockups/etudes/planche_ch9_capitaine_ultime.py
#          -> apercus_ch9_capitaine_ultime.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS

GRAND, ANIM = 3, 2
OR = (255, 206, 72)
PROPOS = [
    ('A', 'dark_ganondara_ultime_a', 'Le Colosse',
     'le Susano d\'abord : un géant spectral violet à tête de sanglier, le capitaine assis dans sa poitrine',
     'sabre géant, crochet dans la gueule du crocodile à l\'horloge, tourbillon de ténèbres au ventre'),
    ('B', 'dark_ganondara_ultime_b', 'La Bête',
     'la bête d\'abord : un sanglier-démon à quatre pattes, crinière en flammes, côtes du Susano dressées',
     'sabres plantés dans la croupe, poing dans la bulle de séisme, marche sur le crochet, queue de croco à l\'horloge'),
    ('C', 'dark_ganondara_ultime_c', 'Le Seigneur',
     'le seigneur noir d\'abord : armure lourde, cape-Susano, quatre bras en X',
     'deux bras spectraux aux sabres (dont un double qui tourne), le crochet-crocodile, la main de ténèbres'),
]
ANIMS = [('attente', 0, 'attente'), ('lancer', .3, 'lancer'), ('charge', 1, 'charge'), ('dash', .25, 'dash'),
         ('course', .25, 'course')]
GESTES = {
    'A': 'attente : le Susano respire, le tourbillon tourne  ·  lancer : le crochet fauche  ·  '
         'charge : sabre levé  ·  dash : charge du sanglier',
    'B': 'attente : gratte le sol, queue en tic-tac  ·  lancer : coup de boutoir  ·  '
         'charge : se cabre  ·  dash : le bond',
    'C': 'attente : le sabre double tourne en roue  ·  lancer : quatre bras en cascade  ·  '
         'charge : en croix  ·  dash : la glissade, main de ténèbres devant',
}


def main():
    leon = image('leon', 'attente', 0)
    capitaine = image('dark_ganondara_h', 'attente', 0)
    poses = {l: [image(n, a, t) for a, t, _ in ANIMS] for l, n, *_ in PROPOS}
    larg = lambda im: im[0].getbbox()[2] - im[0].getbbox()[0]
    haut = lambda im: im[1] - im[0].getbbox()[1]

    W = max(2400, max(sum(larg(im) * ANIM + 60 for im in poses[l]) for l in poses) + 80)
    h_rang = max(haut(poses[l][0]) for l in poses) * GRAND
    h_anim = max(haut(im) for l in poses for im in poses[l]) * ANIM
    H = 120 + h_rang + 170 + len(PROPOS) * (h_anim + 150) + 20
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), 'Chapitre 9 — Dark Ganondara Noire : la FORME ULTIME (3 propositions)', font=police(30),
           fill=ENCRE)
    d.text((24, 56), 'sa phase finale : à zéro, il revient avec toute sa vie, transformé. Dessinés en 192 × 240 '
           '(deux fois la grille des grands persos), pixels de même taille que tout le monde.',
           font=police(18, False), fill=GRIS)

    # ---- la rangée à l'échelle : Léon, le capitaine normal, A, B, C
    sol = 120 + h_rang
    d.line((20, sol, W - 20, sol), fill=SOL, width=3)
    x = 40
    for im, leg in ((leon, 'Léon (64 × 80)'), (capitaine, 'le capitaine (H, 96 × 120)')):
        w = coller(out, im[0], x, sol, im[1], GRAND)
        d.text((x, sol + 10), leg, font=police(18, False), fill=GRIS)
        x += max(w, 150) + 50
    x += 30
    for l, n, titre, _, _ in PROPOS:
        im = poses[l][0]
        w = coller(out, im[0], x, sol, im[1], GRAND)
        d.text((x, sol + 8), l, font=police(40), fill=OR)
        d.text((x + 40, sol + 18), titre, font=police(22), fill=ENCRE)
        x += w + 70
    d.text((40, sol + 46), 'à l\'échelle de pixels (x%d) : trois fois la hauteur de Léon, deux fois le capitaine '
           'normal' % GRAND, font=police(18, False), fill=GRIS)

    # ---- une ligne d'animation par proposition
    y = sol + 170
    for l, n, titre, ligne1, ligne2 in PROPOS:
        d.text((24, y - 34), l, font=police(40), fill=OR)
        d.text((70, y - 30), titre + '  —  ' + ligne1, font=police(20), fill=ENCRE)
        d.text((70, y - 6), ligne2, font=police(17, False), fill=GRIS)
        d.text((70, y + 18), 'gestes : ' + GESTES[l], font=police(17, False), fill=OR)
        sol_a = y + 50 + h_anim
        d.line((20, sol_a, W - 20, sol_a), fill=SOL, width=2)
        x = 50
        for (im, s), (_, _, leg) in zip(poses[l], ANIMS):
            w = coller(out, im, x, sol_a, s, ANIM)
            d.text((x, sol_a + 6), leg, font=police(16, False), fill=GRIS)
            x += w + 60
        y = sol_a + 120
    chemin = os.path.join(ICI, 'apercus_ch9_capitaine_ultime.png')
    out.convert('RGB').save(chemin)
    print('planche :', chemin, out.size)


if __name__ == '__main__':
    main()
