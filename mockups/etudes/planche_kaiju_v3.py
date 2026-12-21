# -*- coding: utf-8 -*-
# La planche du KAIJU DE KAEL v3 (ch. 10) : x3 avec ses étiquettes, l'échelle,
# le contrôle en niveaux de gris, quatre gros plans x5.
#   py planche_kaiju_v3.py  -> apercus_kaiju_v3.png
import os, sys
import numpy as np
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import hd_anim as A
import hd_kaiju_v3 as K
from planche_ch9_remingo import police, FOND, ENCRE, GRIS
OR_ = (255, 200, 90)


def perso(nom):
    A.utiliser(nom); _, pal, image = A.rig()
    col = {k: tuple(int(v.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) for k, v in pal.items()}
    im = Image.new('RGBA', (len(image[0]), len(image)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(image):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im.crop(im.getbbox())


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


kj = K.dessiner().image(); a = np.asarray(kj); nb = len(np.unique(a[a[..., 3] > 0][:, :3], axis=0))
# (texte, sous-texte, point visé dans le dessin, côté, hauteur de l'étiquette)
ET = [('Duolinguo + Rylo', 'aile proche : plumes, yeux, rémiges rouges', (60, 96), 'g', 60), ('+ Hérisson-virus et hérisson-glitch', 'épines dans la crinière, blocs décalés', (262, 80), 'g', 190),
      ('Capitaine + Flowser', 'armure dorsale qui se referme en côtes', (190, 196), 'g', 330), ('Midas', "fissures réparées à l'or", (203, 198), 'g', 460),
      ('+ Pac-Mickelix', 'queue en vieux film, bout en part de tarte', (40, 262), 'g', 680), ('Kyubi-Smasher', "huit queues, vertèbres d'acier", (30, 345), 'g', 800),
      ('+ Ducoe Bue', 'fissures irisées, fleurs de cristal (cuisse et flanc)', (230, 350), 'g', 920), ('Lion mécanique + Mordicus', 'piston de laiton, veines violettes', (268, 366), 'g', 1030), ('Lapin-Roi', 'lambeau de manteau rouge', (222, 380), 'g', 1130),
      ('+ Mikratos', "chaîne prise dans la chair, une lame à chaque bout", (152, 372), 'g', 1230),
      ('+ Naviraze', 'éclair entre les cornes, bulle GPS éteinte', (438, 24), 'd', 30), ('Kaibagrid / Exodia', 'aile lointaine : membrane, os doré', (610, 120), 'd', 150), ('Kael', "couronne fondue, crinière d'argent, tenue", (424, 74), 'd', 260),
      ('+ Mikratos', "balafre rouge qui traverse l'œil", (444, 116), 'd', 350), ('Kyubi-Smasher', "plaque d'acier, œil rouge", (440, 137), 'd', 440), ('Giga-Flowser', 'cornes, gueule, défenses', (505, 166), 'd', 530),
      ('Père Noël + Yuki', 'col givré, griffes de glace', (394, 222), 'd', 625), ('Usoprat + Torbjario + Marieggbouler', 'bras-forge : canon, mèche, gélules', (538, 262), 'd', 770), ('Majin Remingo', 'gueule du ventre sous le corset', (356, 276), 'd', 930),
      ('Jingle', 'cloche fêlée', (392, 306), 'd', 1060), ('Capitaine', 'bras-crocodile, crochet, trou noir', (408, 340), 'd', 1190)]
MG, HT = 500, 120; kx, ky = MG, HT + 10; sol = ky + (K.SOL + 1) * 3
refs = [(perso(n), t) for n, t in (('leon', 'Léon'), ('kael', 'Kael'), ('dark_ganondara_ultime', 'le capitaine ultime'))]
xr = MG + K.W * 3 + 500; L = xr + sum(r.width * 3 + 40 for r, _ in refs) + 20
Z = [('les épines et la crinière', (190, 40, 380, 210)), ('la balafre et la bulle', (366, 10, 536, 180)), ('la queue-pellicule, la 2e lame', (14, 250, 204, 420)), ('Shimmer, avant-bras, cuisse, crocodile', (204, 226, 394, 396))]
yz = sol + 90; H = yz + 170 * 5 + 60
P = Image.new('RGB', (L, H), FOND); d = ImageDraw.Draw(P)
d.text((30, 16), 'Chapitre 10 — le KAIJU de Kael, v3 : la v2 validée + les boss qui manquaient (en blanc)', font=police(34), fill=ENCRE)
d.text((30, 64), "Repos ×3, mêmes pixels que les autres (%d couleurs). Chaque étiquette dit quel boss est devenu quelle partie du corps ; une puce violette tient chaque grande couture." % nb, font=police(20, False), fill=GRIS)
g = grand(kj, 3); P.paste(g, (kx, ky), g); d.line([(30, sol), (L - 30, sol)], fill=(90, 98, 90), width=2)
for t, st, (x, y), c, h in ET:
    X, Y = kx + x * 3 + 1, ky + y * 3 + 1; yy = HT + 10 + h
    if c == 'g': d.text((30, yy), t, font=police(21), fill=ENCRE if t[0] == '+' else OR_); d.text((30, yy + 26), st, font=police(16, False), fill=GRIS); x0 = 36 + max(d.textlength(t, font=police(21)), d.textlength(st, font=police(16, False)))
    else: x0 = kx + K.W * 3 + 40; d.text((x0, yy), t, font=police(21), fill=ENCRE if t[0] == '+' else OR_); d.text((x0, yy + 26), st, font=police(16, False), fill=GRIS); x0 -= 8
    d.line([(x0, yy + 14), (X, Y)], fill=(214, 206, 180), width=1); d.ellipse([X - 4, Y - 4, X + 4, Y + 4], outline=(255, 240, 200), width=2)
x = xr
for r, n in refs:
    q = grand(r, 3); P.paste(q, (x, sol - q.height), q); d.text((x, sol + 10), n, font=police(20), fill=GRIS); x += q.width + 40
b = Image.new('RGBA', kj.size, FOND + (255,)); b.alpha_composite(kj); gr = b.convert('L').resize((K.W // 4, K.H // 4), Image.BOX)
P.paste(gr.resize((gr.width * 3, gr.height * 3), Image.NEAREST).convert('RGB'), (xr, HT + 20)); d.text((xr, HT + 26 + gr.height * 3), 'contrôle : gris, réduit à 25 % (agrandi ×3)', font=police(18), fill=GRIS)
P.paste(gr.convert('RGB'), (xr + gr.width * 3 + 40, HT + 20)); d.text((xr + gr.width * 3 + 40, HT + 26 + gr.height), 'taille réelle', font=police(18), fill=GRIS)
x = 30
for t, z in Z:
    b = Image.new('RGBA', kj.size, (40, 44, 40, 255)); b.alpha_composite(kj); q = grand(b.crop(z).convert('RGB'), 5); P.paste(q, (x, yz)); d.text((x, yz + q.height + 10), t + ' ×5', font=police(22), fill=OR_); x += q.width + 40
P.save(os.path.join(ICI, 'apercus_kaiju_v3.png')); print(P.size, nb, 'couleurs', kj.getbbox())
