# -*- coding: utf-8 -*-
# LA FORME DE RAGE DU HÉROS (ch. 10, après la mort de Neegy) : 3 PROPOSITIONS,
# en image seulement (19/12/2026). Un EFFET posé par-dessus n'importe quel
# héros composé (heros-hd.js), pas un dessin par apparence : il retrouve la
# peau, les yeux et les cheveux par leurs couleurs, puis :
#   - la PEAU QUI NOIRCIT sur le bras proche et la moitié arrière du visage,
#     en marques qui montent (le bord déchiqueté, des veines qui dépassent) ;
#   - les YEUX SANS PUPILLE qui brillent ;
#   - les CORNES ;
#   - l'AURA (flammes, fumée, manteau de chakra) qui ondule (3 images).
# A « Démon noir » (Asta) : noirceur d'encre, une grande corne et une petite,
#   aura d'anti-magie noire en volutes, éclats rouge sombre, yeux blancs.
# B « Colère de feu » (Goku) : cheveux dressés en flammes, aura de feu
#   rouge-noir haute et fumée noire, braises, cornes trapues, yeux rouges.
# C « Manteau de bête » (Naruto) : un manteau de chakra rouge qui recouvre
#   le corps, bulles au bord, oreilles-cornes de chakra et une QUEUE
#   d'énergie, yeux orange, marques sur les joues.
# Sortie : apercus_rage_heros.png
import os, sys, json, math, subprocess, tempfile
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, ICI)
import hd_heros_rc as R
from planche_ch9_remingo import police, FOND, ENCRE

W, H, OX, OY = 128, 104, 24, 16
APPS = [
    ('Le héros (par défaut)', {'peau': '#f3caa4', 'yeux': '#2f7fe0', 'cheveux': ['court', '#5a3a22', None],
                               'haut': ['tshirt', None, None], 'bas': ['jean', None, None], 'chaussures': ['baskets', None, None]}),
    ('Don Kirkito', {'peau': '#d9a17c', 'yeux': '#3a2414', 'cheveux': ['court', '#241610', None],
                     'haut': ['chemise_cravate', '#f2f2f4', '#c8302a'], 'veste': ['costume', '#2a4ab0', '#1a2a6a'],
                     'bas': ['costume', '#2a4ab0', '#1a2a6a'], 'chaussures': ['derbies', '#1a1210', '#000000']}),
    ('Edouard', {'peau': '#8a5a3a', 'yeux': '#2a1a12', 'cheveux': ['afro_court', '#120c0a', None],
                 'haut': ['tshirt', '#d8262c', '#ffd83a'], 'veste': ['survetement', '#1a1a20', '#f4f4f6'],
                 'bas': ['jogging', '#1a1a20', '#f4f4f6'], 'chaussures': ['baskets', '#f4f4f6', '#d8262c']}),
]


# ---------------------------------------------------------------------------
# LES IMAGES DU HÉROS : posées par le moteur du jeu (heros-hd-rc.js + les
# pièces C), avec ses vraies poses (attente, course)
# ---------------------------------------------------------------------------
def poses():
    url = lambda p: 'file:///' + p.replace('\\', '/')
    src = open(os.path.join(ICI, 'heros-hd-rc.js'), encoding='utf-8').read()
    src = src.replace("'./donnees/pieces-heros.js'", "'%s'" % url(os.path.join(ICI, 'pieces-heros-rc.js')))
    src = src.replace("'../render/hd/donnees/leon.js'", "'%s'" % url(os.path.join(REPO, 'js', 'render', 'hd', 'donnees', 'leon.js')))
    src = src.replace("'../render/hd/persos-hd.js'", "'%s'" % url(os.path.join(REPO, 'js', 'render', 'hd', 'persos-hd.js')))
    tmp = tempfile.mkdtemp()
    open(os.path.join(tmp, 'h.mjs'), 'w', encoding='utf-8').write(src)
    open(os.path.join(tmp, 'apps.json'), 'w', encoding='utf-8').write(json.dumps([a for _, a in APPS]))
    open(os.path.join(tmp, 'p.mjs'), 'w', encoding='utf-8').write('''
globalThis.document = { createElement: () => ({ getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {}, drawImage() {} }) }) };
const { donneesHeros } = await import('./h.mjs');
import fs from 'fs';
const out = JSON.parse(fs.readFileSync('apps.json', 'utf8')).map(app => {
  const D = donneesHeros(app);
  return { pal: D.pal, attente: D.images.attente[0], course: D.images.course[2] };
});
fs.writeFileSync('out.json', JSON.stringify(out));
''')
    subprocess.run(['node', 'p.mjs'], cwd=tmp, check=True, capture_output=True)
    return json.load(open(os.path.join(tmp, 'out.json'), encoding='utf-8'))


def grille(pal, im):
    g = [[None] * W for _ in range(H)]
    for j, ligne in enumerate(im['l']):
        for i, ch in enumerate(ligne):
            if ch != '.': g[im['y'] + j][im['x'] + i] = pal[ch]
    return g


# ---------------------------------------------------------------------------
# OUTILS
# ---------------------------------------------------------------------------
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def hexa(c): return '#%02x%02x%02x' % tuple(max(0, min(255, round(v))) for v in c)
def mix(a, b, k): return hexa(tuple(x + (y - x) * k for x, y in zip(rgb(a), rgb(b))))
def lum(h): r, g, b = rgb(h); return .299 * r + .587 * g + .114 * b


def bruit(x, y, graine=0):
    """Un bruit de valeur lissé (déterministe)."""
    def h(i, j):
        n = (i * 374761393 + j * 668265263 + graine * 2147483647) & 0xffffffff
        n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
        return ((n ^ (n >> 16)) & 0xffff) / 65535
    i, j = math.floor(x), math.floor(y)
    fx, fy = x - i, y - j
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a = h(i, j) + (h(i + 1, j) - h(i, j)) * fx
    b = h(i, j + 1) + (h(i + 1, j + 1) - h(i, j + 1)) * fx
    return a + (b - a) * fy


def distance(g, R_):
    """La distance (8-voisins) au perso, jusqu'à R_."""
    d = {}
    front = [(x, y) for y in range(H) for x in range(W) if g[y][x]]
    for q in front: d[q] = 0
    for k in range(1, R_ + 1):
        neuf = []
        for (x, y) in front:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (x + dx, y + dy)
                    if 0 <= q[0] < W and 0 <= q[1] < H and q not in d:
                        d[q] = k; neuf.append(q)
        front = neuf
    return d


def couleurs_du_perso(app):
    peau = R.palette_corps_rc(app['peau'], app['yeux'], app['cheveux'][1] if app.get('cheveux') else '#5a3a22')
    skin = {peau[k]: k for k in 'MNJKL4'}
    yeux = {peau[k] for k in 'Oyz01'}
    ch = set(R.tons8(app['cheveux'][1])) if app.get('cheveux') else set()
    return skin, yeux, ch


# ---------------------------------------------------------------------------
# LES TROIS PROPOSITIONS
# ---------------------------------------------------------------------------
PROPS = {
    # aura : du cœur (près du corps) au bord ; liseré : la toute dernière bande
    'A': dict(nom='A · Démon noir (à la Asta)',
              noir={'M': '#4e4a5c', 'N': '#2c2836', '4': '#2c2836', 'J': '#1c1824', 'K': '#110e16', 'L': '#060509'},
              veine='#c8203a', oeil=('#ffffff', '#f2f6ff', '#c8d4ec'),
              aura=['#06040a', '#120c1a', '#22182e', '#3a2840'], lisere='#8a1428', braise=('#ff4a5a', '#8a1428'),
              corne=['#e8e0f4', '#8a8498', '#4a4458', '#24202c', '#000000'],
              langues=7, haut=(16, 24), larg=(4.5, 6.5), ondule=3.2),
    'B': dict(nom='B · Colère de feu (à la Goku)',
              noir={'M': '#5a3c38', 'N': '#3a2422', '4': '#3a2422', 'J': '#261614', 'K': '#160c0a', 'L': '#080404'},
              veine='#ff6a1a', oeil=('#fff4e0', '#ff4a2a', '#ff2a1a'),
              aura=['#fff4b0', '#ffd23a', '#ff8a1a', '#e8301a', '#8a0c0c'], lisere='#2a0606', braise=('#fff0a0', '#ff6a1a'),
              corne=['#ffd8b0', '#e04a2a', '#8a1a10', '#3a0806', '#000000'],
              langues=8, haut=(20, 32), larg=(4.0, 6.0), ondule=1.6),
    'C': dict(nom='C · Manteau de bête (à la Naruto)',
              noir={'M': '#6a3a30', 'N': '#4a2420', '4': '#4a2420', 'J': '#361814', 'K': '#220c0a', 'L': '#0e0404'},
              veine='#ff8a3a', oeil=('#fff8d0', '#ffb01a', '#ff7a1a'),
              aura=['#ffd0a0', '#ff8a3a', '#f04a1a', '#b01a0c'], lisere='#4a0604', braise=('#ffe0b0', '#ff6a2a'),
              corne=['#ffc890', '#e8401a', '#a8180c', '#5a0806', '#2a0202'],
              langues=0, haut=(0, 0), larg=(0, 0), ondule=0),
}
# LA FUSION A + C (choix du joueur) : tout A (encre, veines, cornes, yeux
# blancs) + le manteau et la queue de C, passés au noir et rouge sombre.
_A = PROPS['A']
PROPS['FINAL'] = dict(nom='Forme de rage, version finale (A + C) : manteau d\'encre vivant, rubans, braise, queue en S')
PROPS['AC1'] = dict(_A, nom='A + C, variante 1 : manteau d\'encre + rubans d\'encre derrière',
                    aura=['#8a1428', '#4a0a1a', '#22081a', '#0c0410'], lisere='#d8283c', bande=3, encre=True, transp=.12)
PROPS['AC2'] = dict(_A, nom='A + C, variante 2 : manteau d\'encre épais, braise rouge au cœur, sans rubans',
                    aura=['#d8283c', '#8a1428', '#3a0a1a', '#14060e', '#06030a'], lisere='#e8384a', bande=5, encre=False, transp=.12)


def masque(g):
    return {(x, y) for y in range(H) for x in range(W) if g[y][x]}


def noircir(g, app, P, graine=1):
    """La peau qui noircit : le bras proche et la moitié arrière du visage,
    une limite franche (déchiquetée), des veines qui partent de la limite."""
    skin, ye, _ = couleurs_du_perso(app)
    pts = [(x, y) for y in range(H) for x in range(W) if g[y][x] in skin]
    if not pts: return
    y_haut = min(p[1] for p in pts)
    tete = [p for p in pts if p[1] < y_haut + 17]
    hx = (min(p[0] for p in tete) + max(p[0] for p in tete)) / 2
    oe = [(x, y) for y in range(H) for x in range(W) if g[y][x] in ye]
    if oe: hx = sum(q[0] for q in oe) / len(oe)        # la limite : entre les deux yeux
    corps = [p for p in pts if p[1] >= y_haut + 17]
    cx = (min(p[0] for p in corps) + max(p[0] for p in corps)) / 2 if corps else hx
    noirs = set()
    for (x, y) in pts:
        n = bruit(x / 1.8, y / 1.8, graine)
        if y < y_haut + 17:
            avance = (hx + .5 - x) / 1.5 + (n - .5) * .7
        else:
            if x >= cx - 2: continue
            avance = (y - y_haut - 21) / 6 + (n - .5) * .8
        if avance > .5:
            g[y][x] = P['noir'][skin[g[y][x]]]; noirs.add((x, y))
    # les veines : de la limite vers la peau claire, en traits fins
    import random
    rnd = random.Random(graine)
    bord = sorted(q for q in noirs if any((q[0] + dx, q[1] + dy) in set(pts) - noirs for dx, dy in ((1, 0), (0, -1), (0, 1))))
    for q in bord[::4]:
        x, y = q
        dx, dy = (1, 0) if y < y_haut + 17 else (0, -1)
        for k in range(rnd.randint(2, 4)):
            x += dx; y += dy
            if rnd.random() < .45: x, y = x + (dy != 0) * rnd.choice((-1, 1)), y + (dx != 0) * rnd.choice((-1, 1))
            if (x, y) in noirs or g[y][x] not in skin: break
            g[y][x] = P['veine'] if k == 0 else mix(P['veine'], P['noir']['J'], .4)


def yeux(g, app, P):
    """Les yeux sans pupille qui BRILLENT : le blanc de l'œil, l'iris et la
    pupille passent à la lueur, un halo d'un pixel déborde sur la peau."""
    _, ye, _ = couleurs_du_perso(app)
    oeil = [(x, y) for y in range(H) for x in range(W) if g[y][x] in ye]
    s = set(oeil)
    for (x, y) in oeil:
        g[y][x] = P['oeil'][0] if (x, y - 1) not in s or (x - 1, y) not in s else P['oeil'][1]
    for (x, y) in oeil:
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, -1)):
            q = (x + dx, y + dy)
            if q not in s and g[q[1]][q[0]]: g[q[1]][q[0]] = mix(g[q[1]][q[0]], P['oeil'][2], .6)


def tete_de(g, app):
    skin, _, ch = couleurs_du_perso(app)
    pts = [(x, y) for y in range(H) for x in range(W) if g[y][x] in skin]
    y_haut = min(p[1] for p in pts)
    tete = [p for p in pts if p[1] < y_haut + 17]
    x0, x1 = min(p[0] for p in tete), max(p[0] for p in tete)
    cheveux = [(x, y) for y in range(H) for x in range(W) if g[y][x] in ch]
    top = min([p[1] for p in cheveux if x0 - 2 <= p[0] <= x1 + 2] + [y_haut])
    return (x0 + x1) / 2, top, cheveux


def bez(p, t):
    (ax, ay), (bx, by), (cx_, cy_) = p
    return ((1 - t) ** 2 * ax + 2 * (1 - t) * t * bx + t * t * cx_, (1 - t) ** 2 * ay + 2 * (1 - t) * t * by + t * t * cy_)


def corne(g, pts, larg, ramp):
    """Une corne effilée : le reflet le long du bord éclairé, le cœur, l'ombre
    côté droit, le trait ; deux anneaux ; l'ombre portée à sa base."""
    cases = {}
    for i in range(61):
        t = i / 60
        x, y = bez(pts, t)
        w = larg * (1 - t) ** .9 + .35
        for dx10 in range(-50, 51, 2):
            dx = dx10 / 10
            if abs(dx) > w: continue
            q = (round(x + dx), round(y))
            u = dx / max(.6, w)
            cases[q] = min(cases.get(q, (9, 0)), (abs(u), u, t))[0:3] if q in cases else (abs(u), u, t)
    for (x, y), (au, u, t) in cases.items():
        if not (0 <= x < W and 0 <= y < H): continue
        dedans = all((x + dx, y + dy) in cases for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if not dedans: k = 4
        elif u < -.35: k = 0 if t < .85 else 1
        elif u < .1: k = 1
        elif u < .55: k = 2
        else: k = 3
        if dedans and abs((t * 60) % 15 - 7) < 1 and k in (1, 2): k += 1               # les anneaux
        g[y][x] = ramp[k]
    bx_, by_ = pts[0]
    for dx in range(-2, 3):                                                       # l'ombre à la base
        q = (round(bx_ + dx + 1), round(by_ + 2))
        if 0 <= q[0] < W and 0 <= q[1] < H and g[q[1]][q[0]] and q not in cases:
            g[q[1]][q[0]] = mix(g[q[1]][q[0]], '#000000', .45)


def cornes(g, app, P, lettre):
    hx, top, _ = tete_de(g, app)
    r = P['corne']
    if lettre == 'A':
        corne(g, [(hx - 5, top + 6), (hx - 15, top), (hx - 11, top - 13)], 3.2, r)
        corne(g, [(hx + 4, top + 5), (hx + 7, top + 1), (hx + 6, top - 3)], 2.0, r)
    elif lettre == 'B':
        corne(g, [(hx - 5, top + 6), (hx - 10, top - 2), (hx - 5, top - 8)], 2.8, r)
        corne(g, [(hx + 4, top + 6), (hx + 8, top - 1), (hx + 13, top - 5)], 2.8, r)
    else:
        corne(g, [(hx - 6, top + 6), (hx - 10, top - 3), (hx - 9, top - 11)], 3.2, r)
        corne(g, [(hx + 3, top + 6), (hx + 6, top - 3), (hx + 8, top - 10)], 3.2, r)


def cheveux_dresses(g, app, P):
    """B : les cheveux DRESSÉS, en pointes nettes : des triangles éclairés à
    gauche, ombrés à droite, cernés, qui sortent du haut de la coiffure."""
    hx, top, cheveux = tete_de(g, app)
    if not cheveux: return
    _, _, ch = couleurs_du_perso(app)
    tons_ = sorted(ch, key=lum)
    clair, base, sombre, trait = tons_[-2], tons_[len(tons_) // 2], tons_[2], tons_[0]
    for i, (dx, h, pen) in enumerate(((-8, 8, -3.0), (-3, 11, -1.2), (2, 12, .8), (7, 9, 2.6))):
        bx = hx + dx
        col = [p[1] for p in cheveux if abs(p[0] - bx) <= 1]
        if not col: continue
        by = min(col) + 2
        for k in range(h + 1):
            s = k / h
            w = 3.4 * (1 - s) ** .9
            cxk = bx + pen * s * 1.6
            for x in range(round(cxk - w - 1), round(cxk + w + 2)):
                u = (x - cxk) / max(.6, w)
                if abs(u) > 1.15: continue
                y = by - k
                bord = abs(u) > .8 or k == h
                g[y][x] = trait if bord else clair if u < -.2 else base if u < .35 else sombre


# ---- les auras --------------------------------------------------------------
def langues(sil, P, t):
    """5 à 8 grandes LANGUES de flamme : chacune part du contour du haut du
    corps, s'effile en montant, ondule ; le dégradé du cœur (au centre et en
    bas) vers le bord. Renvoie {(x, y): niveau 0..1} (0 = cœur)."""
    xs = [q[0] for q in sil]
    x0, x1 = min(xs), max(xs)
    hautc = {}
    for (x, y) in sil: hautc[x] = min(hautc.get(x, 999), y)
    n = P['langues']
    champ = {}
    for i in range(n):
        f = (i + .5) / n
        ax = round(x0 + 1 + f * (x1 - x0 - 2))
        ay = min(hautc.get(ax, 999), hautc.get(ax - 1, 999), hautc.get(ax + 1, 999))
        if ay > 900: continue
        cote = (f - .5) * 2
        h = (P['haut'][0] + (P['haut'][1] - P['haut'][0]) * (1 - abs(cote))) * (.88 + .12 * math.sin(i * 2.3 + t * 1.7))
        h *= 1.25 if abs(cote) > .5 else 1
        w0 = P['larg'][1] * (.85 + .15 * (1 - abs(cote)))
        ay += 6
        h = min(h, ay - 2)                          # la pointe reste dans l'image
        for k in range(int(h) + 1):
            s = k / h
            cxk = ax + cote * 11 * s ** 1.3 + P['ondule'] * math.sin(s * 3.3 + t * 2.1 + i) * s
            w = w0 * (1 - s) ** .75
            for x in range(int(cxk - w) - 1, int(cxk + w) + 2):
                u = abs(x - cxk) / max(.5, w)
                if u > 1: continue
                v = .55 * s + .5 * u
                q = (x, ay - k)
                champ[q] = min(champ.get(q, 9), v)
    return champ


def bande(sil, R_):
    """La bande collée au corps : {(x, y): distance} jusqu'à R_ (pas sous les pieds)."""
    d = {}
    front = list(sil)
    vus = set(sil)
    ybas = max(q[1] for q in sil)
    for k in range(1, R_ + 1):
        neuf = []
        for (x, y) in front:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q in vus or not (0 <= q[0] < W and 0 <= q[1] < H) or q[1] > ybas - 1: continue
                vus.add(q); d[q] = k; neuf.append(q)
        front = neuf
    return d


def niveau_couleur(v, a):
    return a[min(len(a) - 1, int(v * len(a)))]


def aura_feu(g, P, t, lettre):
    sil = masque(g)
    out = [ligne[:] for ligne in g]
    champ = langues(sil, P, t)
    b = bande(sil, 3)
    for q, k in b.items():
        champ[q] = min(champ.get(q, 9), .18 + .2 * k)
    a = P['aura']
    for (x, y), v in champ.items():
        if not (0 <= x < W and 0 <= y < H) or (x, y) in sil: continue
        # le bord : la dernière rangée d'une langue prend le liseré
        bord = any(champ.get((x + dx, y + dy), 9) > 1 for dx, dy in ((1, 0), (-1, 0), (0, -1)))
        out[y][x] = P['lisere'] if bord else niveau_couleur(min(.999, v), a)
    braises(out, sil, champ, P, t)
    return out


def braises(out, sil, champ, P, t):
    """Quelques braises NETTES (2 pixels : le point et sa traînée) au-dessus
    des pointes, qui montent d'une image à l'autre."""
    pointes = sorted(champ, key=lambda q: q[1])[:1]
    xs = [q[0] for q in sil]
    x0, x1 = min(xs), max(xs)
    ytop = min(q[1] for q in champ)
    for i in range(5):
        x = round(x0 + (i + .5) / 5 * (x1 - x0) + 3 * math.sin(i * 1.9 + t))
        y = round(ytop + 4 + (i * 7) % 15 - t * 4)
        if 0 <= y < H - 1 and (x, y) not in champ and (x, y) not in sil:
            out[y][x] = P['braise'][0]
            if (x, y + 1) not in sil: out[y + 1][x] = P['braise'][1]


def aura_encre(g, P, t):
    """A : des RUBANS D'ENCRE : les mêmes langues, plus ondulantes, en noir
    d'encre (le cœur le plus noir) avec un liseré rouge sombre."""
    return aura_feu(g, P, t, 'A')


def manteau(g, P, t, bande_r=4, encre=None):
    """C : le MANTEAU DE CHAKRA : un liseré épais et translucide qui suit le
    contour (3 bandes du clair au sombre), des bulles qui gonflent sur le bord,
    le bord du corps rosi d'un pixel (la transparence) ; la QUEUE effilée,
    en dégradé, derrière."""
    sil = masque(g)
    out = [ligne[:] for ligne in g]
    champ = {}
    for q, k in bande(sil, bande_r).items(): champ[q] = (k - 1) / bande_r
    # les bulles du bord
    xs = [q[0] for q in sil]; ys = [q[1] for q in sil]
    for i in range(6):
        cx = min(xs) - 2 + (i * 37 % 100) / 100 * (max(xs) - min(xs) + 4)
        cy = min(ys) + 8 + (i * 53 % 100) / 100 * 40 - (t % 3) * 1.5
        r = 2.2 + (i % 2)
        for x in range(int(cx - r) - 1, int(cx + r) + 2):
            for y in range(int(cy - r) - 1, int(cy + r) + 2):
                d = math.hypot(x - cx, y - cy) / r
                if d <= 1 and any(math.hypot(x - qx, y - qy) < 6 for qx, qy in ((x, y),) if (x, y) in champ):
                    champ[(x, y)] = min(champ.get((x, y), 9), .2 + .6 * d)
    # la queue : une courbe derrière le dos, épaisse en bas, pointue en haut
    q0 = (min(xs) + 6, min(ys) + 40)
    pts = [q0, (q0[0] - 20, q0[1] - 8 + 2 * math.sin(t)), (q0[0] - 12 + 2 * math.sin(t * 1.3), q0[1] - 34)]
    for i in range(80):
        s = i / 79
        x, y = bez(pts, s)
        w = 4.2 * (1 - s) ** .8 + .4
        for xx in range(int(x - w) - 1, int(x + w) + 2):
            for yy in range(int(y - w) - 1, int(y + w) + 2):
                d = math.hypot(xx - x, yy - y) / w
                if d <= 1: champ[(xx, yy)] = min(champ.get((xx, yy), 9), .15 + .7 * d * (.6 + .4 * s) + .1 * s)
    a = P['aura']
    for (x, y), v in champ.items():
        if not (0 <= x < W and 0 <= y < H) or (x, y) in sil: continue
        bord = any((x + dx, y + dy) not in champ and (x + dx, y + dy) not in sil for dx, dy in ((1, 0), (-1, 0), (0, -1), (0, 1)))
        out[y][x] = P['lisere'] if bord else niveau_couleur(min(.999, v), a)
    # la transparence : le bord du corps rosi d'un pixel
    for (x, y) in sil:
        if any((x + dx, y + dy) in champ for dx, dy in ((1, 0), (-1, 0), (0, -1), (0, 1))):
            out[y][x] = mix(out[y][x], a[1], P.get('transp', .45))
    if encre:
        # les rubans d'encre de A, derrière le manteau, liserés de rouge
        flammes = langues(sil, encre, t)
        for (x, y), v in flammes.items():
            if not (0 <= x < W and 0 <= y < H) or out[y][x]: continue
            bord = any(flammes.get((x + dx, y + dy), 9) > 1 and not out[y + dy][x + dx]
                       for dx, dy in ((1, 0), (-1, 0), (0, -1)) if 0 <= x + dx < W and 0 <= y + dy < H)
            out[y][x] = encre['lisere'] if bord else niveau_couleur(min(.999, v), encre['aura'])
        champ.update(flammes)
    braises(out, sil, champ, P, t)
    return out


def rage(g, app, lettre, t=0):
    if lettre == 'FINAL': return rage_finale(g, app, t)
    P = PROPS[lettre]
    g = [ligne[:] for ligne in g]
    noircir(g, app, P)
    yeux(g, app, P)
    if lettre == 'B': cheveux_dresses(g, app, P)
    if lettre == 'C':
        hx, top, _ = tete_de(g, app)
        skin, _, _ = couleurs_du_perso(app)
        for dy in (0, 2, 4):                      # les marques de bête sur la joue avant
            for dx in range(3):
                q = (round(hx + 3 + dx), top + 17 + dy)
                if g[q[1]][q[0]] in skin: g[q[1]][q[0]] = '#3a0606'
    if lettre.startswith('AC'):
        cornes(g, app, P, 'A')
        return manteau(g, P, t, bande_r=P['bande'], encre=PROPS['A'] if P['encre'] else None)
    cornes(g, app, P, lettre)
    if lettre == 'C': return manteau(g, P, t)
    return aura_feu(g, P, t, lettre)


# ===========================================================================
# LA VERSION FINALE (fusion A + C, « améliore le tout ») : un manteau d'encre
# qui VIT (fin aux pieds, épais en haut, qui se déchire en langues au-dessus
# des épaules et de la tête), braise rouge au cœur ; marques d'encre en
# pointes sur la moitié du visage, veines qui pulsent, œil qui brille avec sa
# traînée ; griffes d'encre au bout de la main ; cornes noires à pointe rouge
# qui sortent des cheveux ; queue en S à pointe de flamme ; cendres, braises,
# étincelles ; halo sombre au sol.
# ===========================================================================
ENC = ['#d8283c', '#8a1428', '#4a0a1a', '#1e0812', '#0a0408']   # du cœur (braise) au bord
ROUGE, ROUGE_VIF, BLANC_LUEUR = '#c8203a', '#ff5a6a', '#ffffff'
NOIR_PEAU = {'M': '#3a3444', 'N': '#1e1a26', '4': '#1e1a26', 'J': '#14101a', 'K': '#0c0a10', 'L': '#040306'}


def dent(v, pas=3.0, amp=2.2):
    """Une onde en dents de scie pointues (les marques d'encre d'Asta)."""
    f = (v / pas) % 1
    return amp * (1 - 2 * abs(f - .5) * 2) if f < 1 else 0


def marques_finales(g, app, t):
    skin, ye, _ = couleurs_du_perso(app)
    pts = [(x, y) for y in range(H) for x in range(W) if g[y][x] in skin]
    y_haut = min(p[1] for p in pts)
    oe = [(x, y) for y in range(H) for x in range(W) if g[y][x] in ye]
    hx = sum(q[0] for q in oe) / len(oe) if oe else 31
    corps = [p for p in pts if p[1] >= y_haut + 17]
    cx = (min(p[0] for p in corps) + max(p[0] for p in corps)) / 2 if corps else hx
    pulse = ROUGE_VIF if t % 2 else ROUGE
    noirs = set()
    # le visage : la moitié arrière, la limite en POINTES vers l'avant
    for (x, y) in pts:
        if y >= y_haut + 17: continue
        if x < hx + .5 + dent(y, 3.0, 1.8) - .9:
            g[y][x] = NOIR_PEAU[skin[g[y][x]]]; noirs.add((x, y))
    # le bras proche : depuis la main, la limite en pointes qui montent
    bras = [p for p in corps if p[0] < cx - 2]
    if bras:
        yb = max(p[1] for p in bras)
        for (x, y) in bras:
            if y > yb - 9 + dent(x, 2.6, 2.0):
                g[y][x] = NOIR_PEAU[skin[g[y][x]]]; noirs.add((x, y))
        # les GRIFFES d'encre au bout de la main
        bas = [p for p in bras if p[1] >= yb - 1]
        if bas:
            xs = sorted({p[0] for p in bas})
            for i, x in enumerate(xs[::2][:3]):
                for k in range(1, 4 - (i == 1) * 0):
                    q = (x + (k > 1) * (1 if i == 2 else -1 if i == 0 else 0), yb + k)
                    if 0 <= q[1] < H: g[q[1]][q[0]] = NOIR_PEAU['K'] if k < 3 else ROUGE
    # les veines rouges qui pulsent : juste à l'intérieur de la limite, en traits
    for (x, y) in noirs:
        clair = [(x + dx, y + dy) for dx, dy in ((1, 0), (0, -1), (-1, 0), (0, 1)) if (x + dx, y + dy) in pts and (x + dx, y + dy) not in noirs]
        if clair and (x + y) % 3 == 0:
            g[y][x] = pulse
            q = (x - 1, y + 1) if y < y_haut + 17 else (x, y + 1)
            if q in noirs: g[q[1]][q[0]] = '#6a0c18'
    # les veines qui DÉPASSENT dans la peau claire (le bras : vers le haut)
    for (x, y) in list(noirs):
        if y >= y_haut + 17 and (x, y - 1) in pts and (x, y - 1) not in noirs and x % 3 == 0:
            for k in range(1, 4):
                q = (x + (k == 3), y - k)
                if q in pts and q not in noirs: g[q[1]][q[0]] = mix(ROUGE, g[q[1]][q[0]], .3 * k)
    return hx, y_haut


def yeux_finaux(g, app):
    _, ye, _ = couleurs_du_perso(app)
    oeil = [(x, y) for y in range(H) for x in range(W) if g[y][x] in ye]
    s = set(oeil)
    for (x, y) in oeil: g[y][x] = BLANC_LUEUR if (x, y - 1) not in s else '#e8eeff'
    for (x, y) in oeil:
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            q = (x + dx, y + dy)
            if q not in s and g[q[1]][q[0]]: g[q[1]][q[0]] = mix(g[q[1]][q[0]], '#ffd8e0', .55)
    return oeil


def trainee(out, oeil, t):
    """La traînée lumineuse de l'œil noirci (l'arrière), vers l'arrière et le haut."""
    if not oeil: return
    x0 = min(q[0] for q in oeil); y0 = min(q[1] for q in oeil if q[0] <= x0 + 1)
    long_ = 7 + (t % 2)
    for k in range(1, long_ + 1):
        x, y = x0 - k, y0 - (k // 3)
        if not (0 <= x < W and 0 <= y < H): break
        c = BLANC_LUEUR if k <= 2 else '#ffc0c8' if k <= 4 else ROUGE_VIF if k <= 6 else ROUGE
        out[y][x] = c
        if k <= 3 and 0 <= y + 1 < H: out[y + 1][x] = mix(c, ROUGE, .5)


def bez3(p, t):
    (ax, ay), (bx, by), (cx_, cy_), (dx_, dy_) = p
    u = 1 - t
    return (u ** 3 * ax + 3 * u * u * t * bx + 3 * u * t * t * cx_ + t ** 3 * dx_,
            u ** 3 * ay + 3 * u * u * t * by + 3 * u * t * t * cy_ + t ** 3 * dy_)


def corne_noire(g, pts, larg, cheveux_tons):
    """Une corne NOIRE : un reflet froid sur le bord éclairé, la pointe qui
    vire au rouge sombre puis au rouge vif, une lueur rouge autour de la
    pointe, et une touffe de cheveux qui la cerne à la base."""
    cases = {}
    for i in range(61):
        t = i / 60
        x, y = bez(pts, t)
        w = larg * (1 - t) ** .9 + .35
        for dx10 in range(-50, 51, 2):
            dx = dx10 / 10
            if abs(dx) > w: continue
            q = (round(x + dx), round(y))
            if q not in cases or abs(dx / max(.6, w)) < abs(cases[q][0]): cases[q] = (dx / max(.6, w), t)
    for (x, y), (u, t) in cases.items():
        if not (0 <= x < W and 0 <= y < H): continue
        dedans = all((x + dx, y + dy) in cases for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if not dedans: c = '#000000' if t < .8 else '#3a0610'
        elif u < -.3: c = '#6a6478' if t < .55 else '#8a2a3a'
        elif u < .25: c = '#241e2c' if t < .6 else '#5a0c1c' if t < .82 else ROUGE
        else: c = '#100c14' if t < .6 else '#3a0812' if t < .82 else '#8a1428'
        g[y][x] = c
    tip = bez(pts, 1)
    for dx in (-1, 0, 1):                                                         # la lueur de la pointe
        for dy in (-1, 0, 1):
            q = (round(tip[0] + dx), round(tip[1] + dy))
            if q not in cases and 0 <= q[0] < W and 0 <= q[1] < H:
                g[q[1]][q[0]] = mix(g[q[1]][q[0]] or '#3a4238', ROUGE, .45) if g[q[1]][q[0]] else None
    if cheveux_tons:                                                              # la touffe à la base
        bx, by = pts[0]
        for dx, dy, k in ((-3, 0, 1), (-2, -1, 2), (2, -1, 2), (3, 0, 1), (-1, 1, 0), (1, 1, 0)):
            q = (round(bx + dx), round(by + dy))
            if 0 <= q[0] < W and 0 <= q[1] < H and g[q[1]][q[0]]: g[q[1]][q[0]] = cheveux_tons[k]
    return set(cases)


def manteau_vivant(g, t, hx, y_haut):
    sil = masque(g)
    out = [ligne[:] for ligne in g]
    ys = [q[1] for q in sil]; xs = [q[0] for q in sil]
    ybas, yhaut = max(ys), min(ys)
    champ = {}
    # le manteau : fin aux pieds (1), épais en haut (5), qui ondule
    for q, k in bande(sil, 7).items():
        x, y = q
        h = (ybas - y) / max(1, ybas - yhaut)
        R_ = 1 + 4.2 * h ** 1.2 + 1.1 * math.sin(y * .45 + t * 1.6 + x * .15) * h
        if k <= R_: champ[q] = (k - 1) / max(1, R_) * .75
    # les langues d'encre qui se déchirent au-dessus des épaules et de la tête
    P = dict(PROPS['A'], langues=7, haut=(14, 24), larg=(4.0, 6.0), ondule=3.0)
    for q, v in langues(sil, P, t).items():
        champ[q] = min(champ.get(q, 9), .15 + .85 * v)
    # la queue en S, longue, effilée, à pointe de flamme
    x0 = min(xs) + 7; y0 = ybas - 30
    pts = [(x0, y0), (x0 - 22, y0 + 6), (x0 - 4 + 2 * math.sin(t), y0 - 26), (x0 - 20 + 3 * math.sin(t * 1.4), y0 - 44)]
    for i in range(140):
        s = i / 139
        x, y = bez3(pts, s)
        w = 4.4 * (1 - s) ** .85 + .5
        for xx in range(int(x - w) - 1, int(x + w) + 2):
            for yy in range(int(y - w) - 1, int(y + w) + 2):
                d = math.hypot(xx - x, yy - y) / w
                if d <= 1:
                    v = .1 + .75 * d if s < .86 else .02 + .5 * d             # la pointe en flamme : plus vive
                    champ[(xx, yy)] = min(champ.get((xx, yy), 9), v)
    # le halo sombre au sol
    for x in range(min(xs) - 6, max(xs) + 7):
        for y in range(ybas - 1, ybas + 4):
            e = ((x - (min(xs) + max(xs)) / 2) / ((max(xs) - min(xs)) / 2 + 6)) ** 2 + ((y - ybas - 1) / 2.6) ** 2
            if e <= 1 and (x, y) not in sil and 0 <= y < H: out[y][x] = '#141018' if e < .45 else '#262230'
    for (x, y), v in champ.items():
        if not (0 <= x < W and 0 <= y < H) or (x, y) in sil: continue
        dehors = [(dx, dy) for dx, dy in ((1, 0), (-1, 0), (0, -1), (0, 1)) if (x + dx, y + dy) not in champ and (x + dx, y + dy) not in sil]
        if dehors:
            # le liseré rouge sur les bords qui montent ; ailleurs, le noir
            out[y][x] = ROUGE if (0, -1) in dehors or y < yhaut + 20 else ENC[4]
        else:
            out[y][x] = ENC[min(4, int(v * 5))]
    # le corps : à peine teinté sur son bord (la transparence du manteau)
    for (x, y) in sil:
        if any((x + dx, y + dy) in champ for dx, dy in ((1, 0), (-1, 0), (0, -1), (0, 1))):
            out[y][x] = mix(out[y][x], ENC[1], .14)
    # les particules : cendres qui montent, braises, étincelles
    for i in range(9):
        x = round(min(xs) - 4 + ((i * 37) % 100) / 100 * (max(xs) - min(xs) + 8) + 2 * math.sin(i + t * .8))
        y = round(yhaut + 8 + ((i * 53) % 100) / 100 * 40 - t * 2.5 - (i % 3) * 3)
        if not (1 <= y < H - 1 and 0 <= x < W) or (x, y) in sil or (x, y) in champ: continue
        if i % 3 == 0:                                                         # une braise et sa traînée
            out[y][x] = ROUGE_VIF; out[y + 1][x] = '#6a0c18'
        elif i % 3 == 1:                                                       # une cendre (2 pixels)
            out[y][x] = '#5a5262'; out[y][x + 1] = '#3a3442'
        else:                                                                  # une étincelle
            out[y][x] = '#ffd0d8'
    return out


def rage_finale(g, app, t=0):
    g = [ligne[:] for ligne in g]
    hx, y_haut = marques_finales(g, app, t)
    oeil = yeux_finaux(g, app)
    _, _, ch = couleurs_du_perso(app)
    tons_ = sorted(ch, key=lum)
    ct = [tons_[0], tons_[len(tons_) // 2], tons_[-2]] if tons_ else None
    hxx, top, _ = tete_de(g, app)
    cn = corne_noire(g, [(hxx - 5, top + 6), (hxx - 15, top), (hxx - 11, top - 13)], 3.2, ct)
    cn |= corne_noire(g, [(hxx + 4, top + 5), (hxx + 8, top + 1), (hxx + 7, top - 5)], 2.4, ct)
    out = manteau_vivant(g, t, hx, y_haut)
    # la lueur rouge qui détache les cornes de l'encre derrière
    for (x, y) in cn:
        for dx, dy in ((1, 0), (-1, 0), (0, -1), (0, 1)):
            q = (x + dx, y + dy)
            if q not in cn and 0 <= q[0] < W and 0 <= q[1] < H and not g[q[1]][q[0]] and out[q[1]][q[0]]:
                out[q[1]][q[0]] = '#8a1428' if y < top else '#5a0c1c'
    oeil_arriere = [q for q in oeil if q[0] <= min(p[0] for p in oeil) + 3] if oeil else []
    trainee(out, oeil_arriere, t)
    return out


# ---------------------------------------------------------------------------
# LA PLANCHE
# ---------------------------------------------------------------------------
def image(g, k, bbox=(0, 0, W, H)):
    x0, y0, x1, y1 = bbox
    im = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
    for y in range(y0, y1):
        for x in range(x0, x1):
            if g[y][x]: im.putpixel((x - x0, y - y0), rgb(g[y][x]) + (255,))
    return im.resize(((x1 - x0) * k, (y1 - y0) * k), Image.NEAREST)


def main(lettres='ABC', nom_sortie='apercus_rage_heros.png', titre=None):
    data = poses()
    K = 4
    BB = (8, 0, 120, 104)
    cw, ch = (BB[2] - BB[0]) * K, (BB[3] - BB[1]) * K
    W_ = 30 + 6 * (cw + 12)
    H_ = 70 + len(lettres) * (ch + 74)
    P_ = Image.new('RGB', (W_, H_), FOND)
    d = ImageDraw.Draw(P_)
    d.text((20, 16), titre or 'Forme de rage du héros (ch. 10), 3 propositions : 3 apparences au repos, la course, l\'aura animée — tout ×4',
           font=police(28), fill=ENCRE)
    for r, lettre in enumerate(lettres):
        y0 = 70 + r * (ch + 74)
        d.text((20, y0), PROPS[lettre]['nom'], font=police(24), fill=(255, 200, 90))
        cases = []
        for i, (nom, app) in enumerate(APPS):
            g = grille(data[i]['pal'], data[i]['attente'])
            cases.append((nom, rage(g, app, lettre, 0)))
        g = grille(data[0]['pal'], data[0]['course'])
        cases.append(('course', rage(g, APPS[0][1], lettre, 1)))
        g0 = grille(data[0]['pal'], data[0]['attente'])
        for t in (1, 2):
            cases.append(('aura, image %d' % (t + 1), rage(g0, APPS[0][1], lettre, t)))
        for j, (lab, g) in enumerate(cases):
            x = 20 + j * (cw + 12)
            im = image(g, K, BB)
            P_.paste(im, (x, y0 + 36), im)
            d.text((x, y0 + 36 + ch + 4), lab, font=police(16, False), fill=ENCRE)
    sortie = os.path.join(ICI, nom_sortie)
    P_.save(sortie)
    print('planche :', sortie, P_.size)


if __name__ == '__main__':
    if '--final' in sys.argv:
        main(('FINAL',), 'apercus_rage_heros_final.png',
             'Forme de rage du héros (ch. 10), VERSION FINALE : 3 apparences au repos, la course, l\'aura animée — tout ×4')
    elif '--ac' in sys.argv:
        main(('AC1', 'AC2'), 'apercus_rage_heros_ac.png',
             'Forme de rage du héros (ch. 10), FUSION A + C : 3 apparences au repos, la course, l\'aura animée — tout ×4')
    else:
        main()
