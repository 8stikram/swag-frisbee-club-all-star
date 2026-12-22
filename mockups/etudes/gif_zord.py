# -*- coding: utf-8 -*-
# apercus_zord_anim.gif : les animations du Zord ×1, rejouées depuis les FICHIERS DU JEU
# (rejouer_zord.mjs lit geant.js, zord.js et zord.png). Contrôles : rien ne sort de la toile,
# le repos est la planche hd_zord_v2 au pixel près, aucun morceau ne flotte seul.
#   py gif_zord.py            -> le GIF
#   py gif_zord.py voir poing -> planche-contact de ce que le jeu affiche
import os, sys, json, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from planche_ch9_remingo import police, FOND
ICI = os.path.dirname(os.path.abspath(__file__)); raw = os.path.join(tempfile.gettempdir(), 'zord_anim.raw'); TMP = os.path.join(tempfile.gettempdir(), 'zord_poses')
j = json.loads(subprocess.run(['node', os.path.join(ICI, 'rejouer_zord.mjs'), raw], capture_output=True, text=True, check=True).stdout)
A = np.fromfile(raw, np.uint8).reshape(-1, j['h'], j['l']); os.remove(raw); pal = [((c >> 16) & 255, (c >> 8) & 255, c & 255) for c in j['palette']]; pal[0] = FOND
NOMS = dict(attente='attente', roule='roule', poing='poing de Winston', garde_pose='garde : mise en place', garde='garde (boucle)', touche='touché', disque='lancer du disque', disque_vol='le disque en vol', final='coup final (la charge boucle)', disque_lumiere='le disque chargé', **{'or': "main d'or de Neegy"})
deb, k = {}, 0
for n, a in j['anims'].items(): deb[n] = k; k += a['n']


def controles():
    assert not j['coupe'], 'des pixels sortent de la toile'; m = (j['l'] - 900) // 2
    P = np.array(pal, np.uint8); r = np.asarray(Image.open(os.path.join(TMP, 'planche.png'))); g = A[deb['attente']][m:m + 640, m:m + 900]; al = r[..., 3] > 0
    print('repos = planche :', int(((g > 0) != al).sum() + (P[g][al] != r[al][:, :3]).any(-1).sum()), 'px différents'); mal = []
    for n, a in j['anims'].items():
        for i in range(a['n']):
            l, c = ndi.label(A[deb[n] + i] > 0, np.ones((3, 3)))
            if c > 1: s = np.sort(np.bincount(l.ravel())[1:])[:-1]; mal.append((n, i, s.tolist()))
    print('images avec un morceau isolé :', len(mal), mal[:20])


def voir(n, ech=.5):
    B = A[deb[n]:deb[n] + j['anims'][n]['n']]; ys, xs = np.nonzero(B.any((1, 2)) if 0 else B.any((0, 2)))[0], np.nonzero(B.any((0, 1)))[0]; y0, y1, x0, x1 = ys[0] - 26, ys[-1] + 8, xs[0] - 6, xs[-1] + 7
    l, h = int((x1 - x0) * ech), int((y1 - y0) * ech); c = max(1, 1900 // l); S = Image.new('RGB', (l * c, h * -(-len(B) // c)), FOND); d = ImageDraw.Draw(S); P = np.array(pal, np.uint8)
    for k, b in enumerate(B): S.paste(Image.fromarray(P[np.pad(b, 30)[y0 + 30:y1 + 30, x0 + 30:x1 + 30]]).resize((l, h), Image.LANCZOS if ech < 1 else 0), (k % c * l, k // c * h)); d.text((k % c * l + 6, k // c * h + 3), '%s %d' % (n, k), fill=(255, 220, 120))
    S.save(os.path.join(TMP, 'jeu_%s.png' % n)); print(os.path.join(TMP, 'jeu_%s.png' % n), S.size)


def gif():
    ORD = ['attente', 'roule', 'poing', 'or', 'disque', 'disque_vol', 'garde_pose', 'garde', 'touche', 'final', 'disque_lumiere']; HAUT = 34
    ys, xs = np.nonzero(A.any((0, 2)))[0], np.nonzero(A.any((0, 1)))[0]; y0, y1, x0, x1 = ys[0] - HAUT, ys[-1] + 9, xs[0] - 8, xs[-1] + 9; y0 = max(0, y0); I = A[:, y0:y1, x0:x1]; oc = len(pal); q = sum((list(c) for c in pal), []) + [255, 200, 90]; q += [0] * (768 - len(q)); F, avant = [], None
    for n in ORD:
        a = j['anims'][n]; L = list(range(a['n']))
        if n in ('disque_vol', 'disque_lumiere'): L = L * (2 if n == 'disque_vol' else 4)
        elif a.get('charge'): c0, c1 = a['charge']; L = [0] * 2 + L[:c1 + 1] + list(range(c0, c1 + 1)) + L[c1 + 1:] + [L[-1]] * 3
        elif a['boucle']: L = L * (2 if n != 'garde' else 2)
        elif n != 'garde_pose': L = [0] * 2 + L + [L[-1]] * 3
        t = Image.new('1', (I.shape[2], HAUT)); ImageDraw.Draw(t).text((10, 6), NOMS[n], font=police(22), fill=1); t = np.asarray(t)
        for i in L:
            g = I[deb[n] + i].copy(); g[:HAUT][t] = oc; e = g if avant is None else np.where(g == avant, 254, g).astype(np.uint8); avant = g; im = Image.fromarray(e, 'P'); im.putpalette(q); F.append(im)
    s = os.path.join(ICI, 'apercus_zord_anim.gif'); F[0].save(s, save_all=True, append_images=F[1:], duration=80, loop=0, disposal=1, transparency=254, optimize=False); print(s, F[0].size, len(F), 'images', os.path.getsize(s) // 1024, 'Ko')


if __name__ == '__main__':
    controles()
    if len(sys.argv) > 2: [voir(n, float(sys.argv[3]) if len(sys.argv) > 3 else .5) for n in sys.argv[2].split(',')]
    else: gif()
