# -*- coding: utf-8 -*-
# L'ATELIER DES PERSOS DU CHAPITRE 4, « LE PROJET ALPHONSE » (16/12/2026).
#
# Marco, Alberto, Edouard, Jinx, la cheffe Rakkor, Taureau Noir 76 et les
# parodies (MrFeast, la Boîte Rouge) : chacun DESSINÉ À LA MAIN, en formes,
# avec sa silhouette, sa tenue et ses accessoires à lui — surtout pas monté
# avec les pièces du héros du mode histoire (hd_heros.py), qui donnait des
# figurants interchangeables.
#
# La recette est celle du roster dessiné en formes (Naruto, Jingle, Mamie v2,
# le Lapin) : le moteur hd_design pixelise, ombre (lumière en haut à gauche)
# et trace le contour « façon Jingle ». Ce module n'ajoute que le confort :
#   - on dessine en PIXELS du 64x80 (pas en unités de 48x60) ;
#   - chaque forme va dans la PIÈCE du squelette qu'elle habille (« torse »,
#     « bras_p_avant », « tete »…) : la fiche d'animation découpe le dessin
#     tel quel, sans règles de découpe ;
#   - une matière se dédouble d'elle-même par partie du corps : le sweat du
#     bras et celui du buste s'ombrent chacun comme un volume, et un trait
#     sombre les sépare (l'ombre portée du bras sur le buste) ;
#   - le modelé suit les règles du roster : UN ton d'ombre franc (le tiers
#     du volume, à droite et dessous), un liseré de reflet côté lumière, le
#     ton le plus sombre réservé aux ombres portées et aux séparations.
#
# Les fiches d'animation (hd_anim_<perso>.py) appellent monter() : pièces,
# pivots, bras au repos, dessous des bras, contours… tirés du SQUELETTE que
# donne chaque dessin.
import math, colorsys
from hd_design import Dessin

L, H = 64, 80
U = 48.0 / 64            # un pixel du 64x80 en unités du moteur

# Les pièces du squelette, de l'arrière vers l'avant (l'ordre de dessin en jeu).
ORDRE = ['dos_corps', 'dos_tete', 'bras_l_haut', 'cuisse_l', 'tibia_l', 'pied_l', 'cuisse_p', 'tibia_p', 'pied_p',
         'torse', 'tete', 'compagnon', 'bras_l_avant', 'bras_p_haut', 'bras_p_avant']
# la famille de chaque pièce : deux pièces d'une même famille (le haut et le
# bas d'un bras) ne sont jamais séparées d'un trait
FAMILLE = {'bras_p_haut': 'bp', 'bras_p_avant': 'bp', 'bras_l_haut': 'bl', 'bras_l_avant': 'bl',
           'cuisse_p': 'jp', 'tibia_p': 'jp', 'pied_p': 'jp', 'cuisse_l': 'jl', 'tibia_l': 'jl', 'pied_l': 'jl',
           'torse': 'c', 'tete': 't', 'dos_corps': 'dc', 'dos_tete': 'dt', 'compagnon': 'x'}
BRAS = ('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant')

# ---------------------------------------------------------------------------
# LES COULEURS. Une rampe de 5 tons (reflet, base, ombre, creux, trait) tirée
# d'une couleur : les ombres glissent vers le bleu-violet, le reflet vers le
# jaune (comme les tenues du roster), jamais un simple assombrissement.
# ---------------------------------------------------------------------------
def _hex(r, g, b): return '#%02x%02x%02x' % tuple(max(0, min(255, round(v * 255))) for v in (r, g, b))


def _rgb(h): return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def _vers(h, cible, k):
    d = ((cible - h + .5) % 1) - .5
    return (h + d * k) % 1


def rampe(base, eclat=.13, ombre=.15, creux=.27, trait=.40, chaud=.06, froid=.10, sat=1.0):
    r, g, b = _rgb(base)
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    s *= sat
    def t(dl, cible, k, ds=1.0):
        return _hex(*colorsys.hls_to_rgb(_vers(h, cible, k) if s > .06 else h, max(.03, min(.97, l + dl)), min(1, s * ds)))
    return (t(eclat, 1 / 6, chaud, .92), base, t(-ombre, 2 / 3, froid, 1.04), t(-creux, 2 / 3, froid * 1.6, 1.08),
            t(-trait, 2 / 3, froid * 2.2, 1.1))


def ton(tons, seuils=(.18, .64, 9), **k):
    """Une matière : 5 tons. Seuils par défaut = UN ton d'ombre (le tiers à
    droite et dessous) et pas de creux dans le modelé : le creux ne vient que
    des séparations (ombres portées)."""
    hi, base, shade, deep, out = tons
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out, 'seuils': seuils}
    d.update(k)
    return d


def uni(c, **k):
    return ton((c, c, c, c, c), separe=False, **k)


PEAU_CLAIRE = ('#ffe8d2', '#f6cca6', '#dca07a', '#b57656', '#6b3a26')
PEAU_HALEE = ('#f4c8a0', '#dca47a', '#b97c58', '#8e5638', '#4e2a18')
PEAU_MATE = ('#e6b086', '#c88a60', '#a06644', '#784630', '#3e2214')
PEAU_FONCEE = ('#b07a52', '#8a5636', '#6a3e26', '#4c2a1a', '#24120a')
PEAU_PALE = ('#fff4ee', '#f8dcd2', '#e4b8b0', '#c08e8e', '#6e4650')


# ---------------------------------------------------------------------------
# LA FIGURE : un Dessin où l'on trace en pixels, pièce par pièce.
# ---------------------------------------------------------------------------
class Figure:
    def __init__(self, materiaux, sans=()):
        self.base = materiaux
        self.mat = {}
        self.D = Dessin(self.mat)
        self.piece = None
        self.sans = set(sans)        # des pièces à ne pas dessiner (le corps sous les bras)

    def p(self, nom):
        self.piece = nom
        self.D.calque(nom, nom)
        return self

    def _m(self, m):
        if m == '.': return m
        nom, _, t = m.partition(':')
        b = self.base[nom]
        cle = nom + '@' + FAMILLE[self.piece]
        if cle not in self.mat:
            d = dict(b)
            d['groupe'] = b.get('groupe', nom) + '@' + FAMILLE[self.piece]
            self.mat[cle] = d
        return cle + (':' + t if t else '')

    def _ok(self): return self.piece not in self.sans

    def poly(self, pts, m):
        if self._ok(): self.D.poly([(x * U, y * U) for x, y in pts], self._m(m), res=(64,))

    def ell(self, cx, cy, rx, ry, m):
        if self._ok(): self.D.ellipse(cx * U, cy * U, rx * U, ry * U, self._m(m), res=(64,))

    def rect(self, x0, y0, x1, y1, m):
        """Les pixels x0..x1, y0..y1 inclus."""
        if self._ok(): self.D.rect(x0 * U, y0 * U, (x1 + 1) * U - 1e-6, (y1 + 1) * U - 1e-6, self._m(m), res=(64,))

    def trait(self, pts, e, m):
        if self._ok(): self.D.trait([(x * U, y * U) for x, y in pts], e * U, self._m(m), res=(64,))

    def motif(self, x0, y0, lignes, cles, sur=None):
        """Des pixels à la main : lignes de lettres, cles = {'a': 'mat:ton'} ; ' ' = rien ; '.' dans cles = effacer."""
        if not self._ok(): return
        for j, r in enumerate(lignes):
            for i, ch in enumerate(r):
                if ch == ' ': continue
                v = cles.get(ch, ch)
                self.D.px(64, [(x0 + i, y0 + j, v if v == '.' else self._m(v))], self._sur(sur))

    def _sur(self, sur):
        if not sur: return None
        out = []
        for s in sur:
            for f in set(FAMILLE.values()):
                out.append(s + '@' + f)
        return tuple(out)

    def pt(self, x, y, m):
        if self._ok(): self.D.px(64, [(x, y, m if m == '.' else self._m(m))])


# Plus de couleurs que les 62 lettres du moteur : des signes en plus (jamais
# '.', ni l'espace, qui veulent dire « rien » et « inchangé »).
ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&()*+,-/:;<=>?@[]^_{|}~'


def lettres_de(D, G):
    couleur = lambda c: D.mat[c[0]][c[1]].lower()
    TONS = ('hi', 'base', 'shade', 'deep', 'out')
    rang = {}
    noms = list(D.mat)
    for r in G:
        for c in r:
            if c:
                k = couleur(c)
                cle = (noms.index(c[0]), TONS.index(c[1]))
                rang[k] = min(rang.get(k, cle), cle)
    ordre = sorted(rang, key=lambda k: rang[k])
    assert len(ordre) <= len(ALPHABET), len(ordre)
    let = {k: ALPHABET[i] for i, k in enumerate(ordre)}
    return [''.join(let[couleur(c)] if c else '.' for c in r) for r in G], {let[k]: k for k in ordre}


def rendre(F):
    """Le rendu 64x80 : rows, pal, et un calque par pièce (au format des
    dessins validés), avec la carte pièce par pixel."""
    G = F.D.rendre(L, H, contour='jingle', interdites=L // 16)
    rows, pal = lettres_de(F.D, G)
    presentes = []
    for (_, _, _, _, piece) in F.D.formes:
        if piece[0] not in presentes: presentes.append(piece[0])
    for liste in F.D.retouches.values():
        for (_, _, _, piece, _) in liste:
            if piece[0] not in presentes: presentes.append(piece[0])
    noms = [n for n in ORDRE if n in presentes]
    calques = []
    for n in noms:
        lignes = {}
        for y in range(H):
            r = ''.join(rows[y][x] if G[y][x] and F.D.pieces[y][x][0] == n else '.' for x in range(L))
            if r.strip('.'): lignes[str(y)] = r
        if lignes: calques.append({'nom': n, 'dossier': '', 'lignes': lignes})
    return {'rows': rows, 'pal': pal, 'calques': calques}


# ---------------------------------------------------------------------------
# AIDES DE DESSIN communes (des formes, pas des pièces toutes faites).
# ---------------------------------------------------------------------------
def capsule(F, a, b, e, m):
    F.trait([a, b], e, m)


def membre_conique(F, a, b, ea, eb, m):
    """Un segment qui s'affine de ea à eb (une cuisse, un avant-bras)."""
    ang = math.atan2(b[1] - a[1], b[0] - a[0])
    nx, ny = -math.sin(ang), math.cos(ang)
    F.poly([(a[0] + nx * ea / 2, a[1] + ny * ea / 2), (b[0] + nx * eb / 2, b[1] + ny * eb / 2),
            (b[0] - nx * eb / 2, b[1] - ny * eb / 2), (a[0] - nx * ea / 2, a[1] - ny * ea / 2)], m)


def lisse(pts, n=6):
    """Une courbe de Catmull-Rom fermée par les points donnés (formes souples)."""
    out = []
    k = len(pts)
    for i in range(k):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % k], pts[(i + 2) % k]
        for j in range(n):
            t = j / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2
                                   + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3) for c in (0, 1)))
    return out


# ---------------------------------------------------------------------------
# PLANCHES PNG (PIL) : dessins côte à côte, au même gros pixel.
# ---------------------------------------------------------------------------
def image_pil(rows, pal, k=6, fond=(58, 66, 58), sol=True):
    from PIL import Image
    h, w = len(rows), len(rows[0])
    im = Image.new('RGB', (w * k, h * k), fond)
    px = im.load()
    rgb = {c: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) for c, v in pal.items()}
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch == '.': continue
            c = rgb[ch]
            for dy in range(k):
                for dx in range(k): px[x * k + dx, y * k + dy] = c
    return im


def planche_dessins(chemin, dessins, k=6, titres=None):
    """dessins : liste de {'rows', 'pal'} 64x80, mis côte à côte."""
    from PIL import Image, ImageDraw
    ims = [image_pil(d['rows'], d['pal'], k) for d in dessins]
    W = sum(i.width for i in ims) + 8 * (len(ims) + 1)
    Hh = max(i.height for i in ims) + 16 + (14 if titres else 0)
    out = Image.new('RGB', (W, Hh), (40, 46, 40))
    x = 8
    dr = ImageDraw.Draw(out)
    for j, i in enumerate(ims):
        out.paste(i, (x, 8))
        if titres: dr.text((x + 4, i.height + 10), titres[j], fill=(230, 230, 230))
        x += i.width + 8
    out.save(chemin)
    return chemin
