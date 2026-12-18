# -*- coding: utf-8 -*-
# LA PLANCHE DE COMPARAISON DE MAJIN REMINGO (chapitre 9, 18/12/2026) :
# les trois propositions A, B, C côte à côte, en grand (plus proche voisin),
# la pose d'attente et une pose de lancer de chacune, et une vignette à
# l'échelle du jeu à côté de Léon (son attente, 64 x 80) pour juger la taille.
# Lancer : py mockups/etudes/planche_ch9_remingo.py  ->  apercus_ch9_remingo.png
# (n'écrit rien dans js/ : on passe par les images dessinées, pas par l'export)
import os, sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import hd_anim

FOND, SOL, ENCRE, GRIS = (58, 66, 58), (40, 46, 40), (240, 236, 226), (170, 176, 166)
GRAND, PETIT = 4, 2
PROPOS = [('A', 'majin_remingo', 'Le grand chef en caoutchouc', 'Boo d\'abord : haute poire, rat sur la toque'),
          ('B', 'majin_remingo_b', 'La boule gourmande', 'Kirby d\'abord : boule large, rat sous la toque'),
          ('C', 'majin_remingo_c', 'Le colosse piloté', 'Cuistot ahuri : voûté, rat aux commandes')]


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def image(nom, anim, t):
    """L'image dessinée (boîte de sortie), en RGBA, et la ligne du sol."""
    hd_anim.utiliser(nom)
    _, pal, _ = hd_anim.rig()
    g = hd_anim.image_b(anim, hd_anim.P.ANIMS[anim], t)
    im = Image.new('RGBA', (hd_anim.BL, hd_anim.BH), (0, 0, 0, 0))
    px = im.load()
    for y, r in enumerate(g):
        for x, ch in enumerate(r):
            if ch != '.': px[x, y] = rgb(pal[ch]) + (255,)
    return im, hd_anim.OY + hd_anim.H


def police(t, gras=True):
    try: return ImageFont.truetype('C:/Windows/Fonts/' + ('arialbd.ttf' if gras else 'arial.ttf'), t)
    except OSError: return ImageFont.load_default()


def coller(dest, im, x, sol_dest, sol_im, k):
    """Colle im (rogné à sa boîte) grossi k fois, son sol sur sol_dest ; rend sa largeur."""
    b = im.getbbox()
    c = im.crop((b[0], b[1], b[2], sol_im))
    c = c.resize((c.width * k, c.height * k), Image.NEAREST)
    dest.alpha_composite(c, (x, sol_dest - c.height))
    return c.width


def main():
    poses = {}
    for lettre, nom, _, _ in PROPOS:
        poses[lettre] = (image(nom, 'attente', .25), image(nom, 'lancer', .3))   # .25 : le visage « normale »
    leon = image('leon', 'attente', 0)

    larg_col = 0
    for l in poses:
        w = sum(im.getbbox()[2] - im.getbbox()[0] for im, _ in poses[l]) * GRAND + 40
        larg_col = max(larg_col, w)
    larg_col += 60
    W = larg_col * 3 + 40
    H = 1030
    out = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), 'MAJIN REMINGO  —  chapitre 9, le cuistot de l\'Hydre d\'Umbra  —  3 propositions',
           font=police(26), fill=ENCRE)
    sol_grand, sol_petit = 640, 996
    for i, (lettre, nom, titre, ligne) in enumerate(PROPOS):
        x0 = 20 + i * larg_col
        d.rounded_rectangle((x0, 58, x0 + larg_col - 20, H - 16), 14, outline=(84, 94, 84), width=2)
        d.text((x0 + 18, 66), lettre, font=police(64), fill=(255, 210, 90))
        d.text((x0 + 76, 74), titre, font=police(26), fill=ENCRE)
        d.text((x0 + 76, 106), ligne, font=police(18, False), fill=GRIS)
        d.line((x0 + 14, sol_grand, x0 + larg_col - 34, sol_grand), fill=SOL, width=3)
        x = x0 + 24
        for (im, sol), legende in zip(poses[lettre], ('attente', 'lancer')):
            w = coller(out, im, x, sol_grand, sol, GRAND)
            d.text((x + w // 2 - 30, sol_grand + 10), legende, font=police(18, False), fill=GRIS)
            x += w + 40
        # la vignette à l'échelle du jeu : le boss et Léon, pixels de même taille
        d.text((x0 + 24, 704), 'à l\'échelle du jeu, à côté de Léon (x%d)' % PETIT, font=police(18, False),
               fill=GRIS)
        d.line((x0 + 14, sol_petit, x0 + larg_col - 34, sol_petit), fill=SOL, width=2)
        x = x0 + 60
        x += coller(out, leon[0], x, sol_petit, leon[1], PETIT) + 30
        coller(out, poses[lettre][0][0], x, sol_petit, poses[lettre][0][1], PETIT)
    chemin = os.path.join(ICI, 'apercus_ch9_remingo.png')
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    main()
