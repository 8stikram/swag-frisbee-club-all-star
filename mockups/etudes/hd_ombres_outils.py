# -*- coding: utf-8 -*-
# LE TEST D'OMBRES (19/12/2026) : les outils communs des versions B et C.
#
# B · « REPEINT » : même dessin, mais les ombres sont refaites de zéro. On ne
#   garde de l'ancien dessin que la SILHOUETTE de chaque partie (calque) et la
#   MATIÈRE de chaque pixel (le bleu du pantalon, le noir des rangers…) ; ses
#   anciens tons d'ombre sont jetés. Le volume est relu sur la silhouette
#   (une carte de hauteur tirée de la distance au bord : un bras devient un
#   cylindre, le corps une forme pleine aplatie au milieu), puis éclairé d'UN
#   côté (en haut à gauche) :
#     - rampes de 5 tons par matière, la teinte glisse (ombres vers le bleu-
#       violet, lumières vers le jaune), tramage seulement dans une bande
#       étroite entre deux tons (jamais d'aplat tramé) ;
#     - reflet spéculaire sur les matières brillantes, lumière de rebond sur le
#       bord à l'ombre (pas de « boule » sombre tout autour) ;
#     - ombre portée : ce qui est devant (tête, bras) jette son ombre en bas à
#       droite sur ce qui est derrière, en dégradé sur 3 pixels ;
#     - anticrénelage : côté lumière, le trait de contour prend le ton le plus
#       sombre de la matière au lieu du noir (sel-out).
#   Les petits détails (yeux, lettres, insignes, dents) gardent leurs couleurs.
#
# LA RÈGLE DE PROTECTION (19/12/2026, après Léon : le repeint avait aplati son
# front et sa frange, moins beaux que la version A « bords adoucis ») :
#   LE RECALCUL DU VOLUME NE TOUCHE JAMAIS AUX VISAGES NI AUX DÉTAILS FINS.
#   - Les calques dont le nom contient tête / visage / yeux / œil / frange /
#     face (PROTEGES) gardent TOUS leurs tons dessinés à la main (mèches,
#     sourcils, yeux, ombre sous la frange) ; on n'y fait que ce que fait A :
#     adoucir les bords entre deux tons voisins (un ton moyen, un peu de trame).
#   - Partout ailleurs, un petit amas d'une même couleur (moins de PETITS
#     pixels) qui tranche sur la matière autour est un détail dessiné (rivet,
#     couture, reflet posé) : il garde sa couleur.
#   - controle_tons() compare chaque calque protégé avant/après et signale
#     (Repeint.alertes, et à l'écran) tout ton dessiné à la main qui a disparu.
#   Une fiche ne s'en dispense qu'en le disant (proteger=()) : seul le lapin B,
#   validé tel quel et déjà dans le jeu, le fait pour garder son rendu.
#
# C · « AMÉLIORÉ » : les fiches _ombres_c redessinent en formes, avec Kit()
#   (la même lumière, les mêmes rampes), comme la forme ultime du capitaine.
import math, colorsys, unicodedata

PROTEGES = ('tete', 'visage', 'yeux', 'oeil', 'frange', 'face')
PETITS = 5


def _simple(nom):
    nom = nom.replace('œ', 'oe').replace('Œ', 'oe')
    return ''.join(c for c in unicodedata.normalize('NFD', nom) if unicodedata.category(c) != 'Mn').lower()


def protege(nom, mots=PROTEGES):
    return any(m in _simple(nom) for m in mots)

# ---- la lumière (en haut à gauche, vers l'écran) --------------------------------
_L = (-.55, -.66, .51)
_n = math.sqrt(sum(c * c for c in _L))
LX, LY, LZ = (c / _n for c in _L)
_l2 = math.hypot(LX, LY)
L2 = (LX / _l2, LY / _l2)                   # la lumière dans le plan de l'écran
OMBRE_DIR = (-L2[0], -L2[1])                # où tombent les ombres portées
BAYER = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))


def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def hexa(c): return '#%02x%02x%02x' % tuple(int(round(clamp(v, 0, 255))) for v in c)


def quant(I, n, x, y, trame=4.0):
    """Un ton (0..n-1) pour la lumière I : tramé seulement dans une bande
    étroite entre deux tons voisins (x, y : le pixel)."""
    l = clamp(I) * (n - 1)
    b = int(l)
    if b >= n - 1: return n - 1
    f = clamp((l - b - .5) * trame + .5)
    return b + 1 if f > (BAYER[y & 3][x & 3] + .5) / 16 else b


# ---- les rampes à glissement de teinte -------------------------------------------
def _hue_vers(h, cible, k):
    d = ((cible - h + .5) % 1) - .5
    return (h + d * k) % 1


def rampe(base, n=5, sombre=.36, clair=1.3, froid=.62, chaud=.12, gris=False):
    """Une rampe de n tons autour de `base` (le ton du milieu) : ombres plus
    sombres, plus saturées, la teinte qui glisse vers le bleu-violet ; lumières
    plus claires, moins saturées, vers le jaune. gris : une matière sans
    couleur (noir, gris) reçoit quand même une ombre bleutée."""
    r, g, b = (v / 255 for v in hx(base))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    out = []
    m = (n - 1) / 2
    for i in range(n):
        t = (i - m) / m                       # -1 (ombre) .. +1 (lumière)
        if t < 0:
            vv = v * (1 + t * (1 - sombre))
            if gris or s < .12:
                hh, ss = .68, clamp(s + .16 * -t)
            else:
                hh, ss = _hue_vers(h, .70, froid * -t * .35), clamp(s + .12 * -t)
        else:
            vv = clamp(v * (1 + t * (clair - 1)) + .04 * t)
            if gris or s < .12:
                hh, ss = .12, clamp(s * (1 - .5 * t) + .03 * t)
            else:
                hh, ss = _hue_vers(h, .14, chaud * t * .5), clamp(s * (1 - .22 * t))
        rr, gg, bb = colorsys.hsv_to_rgb(hh, ss, vv)
        out.append(hexa((rr * 255, gg * 255, bb * 255)))
    return out


# ---- le repeint (version B) --------------------------------------------------------
_POOL = [c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'] + \
        [chr(c) for c in range(0x100, 0x300)]


class Repeint:
    """materiaux : {nom: {'couleurs': hex de l'ancien dessin qui sont cette
    matière, 'rampe': [hex, sombre -> clair], 'spec': brillance, 'plat':
    rayon max du volume en pixels}} ; traits : les lettres de contour."""

    def __init__(self, materiaux, traits=(), traits_hex=(), amb=.16, dif=.86, rcap=5.0, pente=1.7, rebond=.14,
                 portee=(.58, .72, .86), selout=.6, sol=None, haut=None, globale=.14, detail=.2,
                 proteger=PROTEGES, petits=PETITS, budget=54):
        self.M = materiaux
        self.par_hex = {}
        for nom, m in materiaux.items():
            for h in m['couleurs']: self.par_hex.setdefault(h.lower(), nom)
        self.traits = set(traits)
        self.traits_hex = {h.lower() for h in traits_hex}
        self.amb, self.dif, self.rcap, self.pente, self.rebond = amb, dif, rcap, pente, rebond
        self.portee, self.selout = portee, selout
        self.sol, self.haut = sol, haut          # le bas plus sombre (y du sol, y du haut)
        self.globale, self.detail = globale, detail
        self.proteger, self.petits, self.budget = tuple(proteger), petits, budget
        self.alertes = []

    def _lum(self, h):
        r, g, b = hx(h); return .299 * r + .587 * g + .114 * b

    def _details(self, g, pal):
        """Les traits fins du dessin (mèches, arête du nez, coutures) : un
        pixel d'une ligne d'un ou deux pixels, plus clair ou plus sombre que la
        matière autour. On les garde en relief (+/-) sur la nouvelle lumière ;
        les anciennes GRANDES zones d'ombre, elles, sont jetées."""
        out = {}
        for (x, y), l in g.items():
            m = self.par_hex.get(pal[l].lower())
            if m is None: continue
            voisins = [g.get((x + dx, y + dy)) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
            memes = sum(1 for v in voisins if v == l)
            autres = [v for v in voisins if v and v != l and self.par_hex.get(pal[v].lower()) == m]
            if memes <= 3 and len(autres) >= 4:
                ref = sum(self._lum(pal[v]) for v in autres) / len(autres)
                d = (self._lum(pal[l]) - ref) / 45
                if abs(d) > .25: out[(x, y)] = clamp(d, -1.5, 1.5)
        return out

    def _petits_details(self, g, pal):
        """Les amas d'une même lettre de moins de `petits` pixels qui tranchent
        sur la matière autour (écart de luminosité > 28) : des détails dessinés."""
        out, vu = set(), set()
        if not self.petits: return out
        for p, l in g.items():
            if p in vu or self.par_hex.get(pal[l].lower()) is None: continue
            pile, amas = [p], []
            vu.add(p)
            while pile and len(amas) <= self.petits:
                q = pile.pop(); amas.append(q)
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    r = (q[0] + dx, q[1] + dy)
                    if g.get(r) == l and r not in vu: vu.add(r); pile.append(r)
            while pile:                                   # finir de marquer l'amas
                q = pile.pop()
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    r = (q[0] + dx, q[1] + dy)
                    if g.get(r) == l and r not in vu: vu.add(r); pile.append(r)
            if len(amas) >= self.petits: continue
            mat = self.par_hex.get(pal[l].lower())
            autour = [g[(x + dx, y + dy)] for (x, y) in amas for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                      if g.get((x + dx, y + dy)) not in (None, l) and self.par_hex.get(pal[g[(x + dx, y + dy)]].lower()) == mat]
            if not autour: continue
            ref = sum(self._lum(pal[v]) for v in autour) / len(autour)
            if abs(self._lum(pal[l]) - ref) > 28: out.update(amas)
        return out

    def trait(self, l, pal):
        return l in self.traits or pal[l].lower() in self.traits_hex

    # -- la carte de hauteur d'une partie
    def _hauteur(self, solide):
        INF = 1e9
        d = {p: INF for p in solide}
        for (x, y) in solide:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in solide: d[(x, y)] = 1.0; break
        xs = [p[0] for p in solide]; ys = [p[1] for p in solide]
        X0, X1, Y0, Y1 = min(xs), max(xs), min(ys), max(ys)
        for passe in (0, 1):
            ry = range(Y0, Y1 + 1) if passe == 0 else range(Y1, Y0 - 1, -1)
            rx = (lambda: range(X0, X1 + 1)) if passe == 0 else (lambda: range(X1, X0 - 1, -1))
            voisins = ((-1, 0, 1), (0, -1, 1), (-1, -1, 1.414), (1, -1, 1.414)) if passe == 0 else \
                      ((1, 0, 1), (0, 1, 1), (1, 1, 1.414), (-1, 1, 1.414))
            for y in ry:
                for x in rx():
                    if (x, y) not in d: continue
                    v = d[(x, y)]
                    for dx, dy, w in voisins:
                        q = d.get((x + dx, y + dy))
                        if q is not None and q + w < v: v = q + w
                    d[(x, y)] = v
        # une partie = ses morceaux connexes, chacun son épaisseur
        comp, vu = {}, set()
        for p in solide:
            if p in vu: continue
            pile, membres = [p], []
            vu.add(p)
            while pile:
                q = pile.pop(); membres.append(q)
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    r = (q[0] + dx, q[1] + dy)
                    if r in solide and r not in vu: vu.add(r); pile.append(r)
            r0 = clamp(max(d[q] for q in membres) * .95, 1.5, self.rcap)
            for q in membres: comp[q] = r0
        h = {}
        for p in solide:
            r0 = comp[p]
            t = min(d[p] / r0, 1)
            h[p] = r0 * math.sqrt(1 - (1 - t) ** 2)
        hs = {}
        for (x, y) in solide:
            s = 0
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    s += h.get((x + dx, y + dy), 0) * (2 if dx == 0 and dy == 0 else 1)
            hs[(x, y)] = s / 10
        return hs, d

    def lumiere(self, grilles, pal):
        """grilles : [(nom, {(x, y): lettre})] de l'arrière vers l'avant.
        Rend {calque: {(x, y): (I, matière)}} pour les pixels repeints."""
        devant_de = {}
        for i, (_, g) in enumerate(grilles):
            for p in g: devant_de[p] = max(devant_de.get(p, -1), i)
        out = {}
        for i, (nom, g) in enumerate(grilles):
            if protege(nom, self.proteger): out[nom] = {}; continue      # LA RÈGLE : visages intouchés
            garde = self._petits_details(g, pal)
            solide = {p for p, l in g.items() if not self.trait(l, pal)}
            if not solide: out[nom] = {}; continue
            hs, dist = self._hauteur(solide)
            det = self._details(g, pal) if self.detail else {}
            xs = [p[0] for p in solide]; ys = [p[1] for p in solide]
            cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
            wx, wy = max(1, (max(xs) - min(xs)) / 2), max(1, (max(ys) - min(ys)) / 2)
            res = {}
            for (x, y), l in g.items():
                if self.trait(l, pal) or (x, y) in garde: continue
                mat = self.par_hex.get(pal[l].lower())
                if mat is None: continue
                M = self.M[mat]
                gx = (hs.get((x + 1, y), 0) - hs.get((x - 1, y), 0)) / 2 * self.pente
                gy = (hs.get((x, y + 1), 0) - hs.get((x, y - 1), 0)) / 2 * self.pente
                nn = math.sqrt(gx * gx + gy * gy + 1)
                nx, ny, nz = -gx / nn, -gy / nn, 1 / nn
                dl = nx * LX + ny * LY + nz * LZ
                I = self.amb + self.dif * max(0, dl) * M.get('dif', 1)
                sp = M.get('spec', 0)
                if sp:
                    hv = (LX * .5) * nx + (LY * .5) * ny + (LZ * .5 + .5) * nz
                    I += sp * max(0, hv) ** M.get('dur', 12)
                # la lumière de rebond, sur le bord à l'ombre (pas de boule sombre)
                pl = (nx * L2[0] + ny * L2[1]) / (math.hypot(nx, ny) or 1)
                if pl < -.35 and dist[(x, y)] <= 1.5: I += self.rebond
                if self.sol is not None:
                    I -= .1 * clamp((y - self.haut) / (self.sol - self.haut))
                I += M.get('decal', 0)
                # la pente d'ensemble : le côté de la partie tourné vers la lumière
                I += self.globale * ((x - cx) / wx * L2[0] + (y - cy) / wy * L2[1]) * .7
                I += self.detail * det.get((x, y), 0)
                # l'ombre portée de ce qui est devant (seulement sur le visible)
                if devant_de.get((x, y)) == i:
                    for k, f in zip((1, 2, 3), self.portee):
                        q = (int(round(x - OMBRE_DIR[0] * k)), int(round(y - OMBRE_DIR[1] * k)))
                        if devant_de.get(q, -1) > i and q not in g:
                            I *= f; break
                bord = any((x + dx, y + dy) not in g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                res[(x, y)] = (I, mat, bord)
            out[nom] = res
        return out

    def repeindre(self, grilles, pal):
        """Rend (nouvelles grilles, nouvelle palette) : mêmes calques."""
        lum = self.lumiere(grilles, pal)
        npal = {}
        lettre_de = {}
        pool = [c for c in _POOL]

        def lettre(hexv, prefere=None):
            hexv = hexv.lower()
            if hexv in lettre_de: return lettre_de[hexv]
            l = prefere if prefere and prefere not in npal else None
            while l is None:
                c = pool.pop(0)
                if c not in npal and c not in pal: l = c
            npal[l] = hexv; lettre_de[hexv] = l
            return l
        # les couleurs gardées reprennent leur lettre
        for l, h in pal.items():
            if self.trait(l, pal) or self.par_hex.get(h.lower()) is None:
                npal[l] = h.lower(); lettre_de.setdefault(h.lower(), l)
        sorties = []
        for nom, g in grilles:
            L_ = lum[nom]
            ng = {}
            for (x, y), l in g.items():
                if (x, y) in L_:
                    I, mat, bord = L_[(x, y)]
                    R = self.M[mat]['rampe']
                    if bord and self.M[mat].get('trait', True):
                        # le trait de la partie : sombre côté ombre, un ton
                        # au-dessus côté lumière (anticrénelage, sel-out)
                        ng[(x, y)] = lettre(R[1] if I > self.selout + .1 else R[0])
                    else:
                        # pas de trame sur une surface plate (pas d'aplat tramé) :
                        # seulement là où la lumière tourne
                        pente = max(abs(I - L_[q][0]) for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
                                    if q in L_) if any(q in L_ for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))) else 0
                        ng[(x, y)] = lettre(R[quant(I, len(R), x, y, self.M[mat].get('trame', 4.0) if pente > .018 else 60.0)])
                elif self.trait(l, pal) and self.selout:
                    # côté lumière, le contour prend le ton sombre de sa matière
                    best = None
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        v = L_.get((x + dx, y + dy))
                        if v and v[0] > self.selout and (best is None or v[0] > best[0]): best = v
                    ng[(x, y)] = lettre(self.M[best[1]]['rampe'][0]) if best else l
                else:
                    ng[(x, y)] = l
            if protege(nom, self.proteger):
                ng = adoucir(ng, pal, npal, lambda l: self.trait(l, pal), lettre)
            sorties.append((nom, ng))
        for _, ng in sorties:                     # les tons gardés tels quels (visages, détails)
            for l in ng.values():
                if l not in npal: npal[l] = pal[l].lower()
        sorties = budget_palette(sorties, npal, self.budget, grilles, pal, self.proteger)
        self.alertes = controle_tons(grilles, pal, sorties, npal, self.proteger)
        for a in self.alertes: print('ATTENTION (hd_ombres_outils) :', a)
        return sorties, npal


def _hsv(h):
    r, g, b = (v / 255 for v in hx(h)); return colorsys.rgb_to_hsv(r, g, b)


def meme_famille(a, b):
    """Deux tons d'une même matière (le clair et l'ombre d'une peau, d'une mèche) ?"""
    (h1, s1, v1), (h2, s2, v2) = _hsv(a), _hsv(b)
    if s1 < .12 or s2 < .12: return abs(s1 - s2) < .2
    return min(abs(h1 - h2), 1 - abs(h1 - h2)) < .09


def adoucir(g, pal, npal, est_trait, lettre, proche=14):
    """Ce que fait la version A, et RIEN d'autre : là où deux tons voisins d'une
    même matière se touchent (deux zones d'au moins 2 pixels), le bord de
    l'ombre prend le ton moyen, et un pixel sur deux plus loin un ton
    moyen-sombre. Tous les tons dessinés restent."""
    col = lambda l: npal.get(l) or pal[l]
    gros = lambda p: g.get(p) is not None and sum(g.get((p[0] + dx, p[1] + dy)) == g[p]
                                                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) >= 2
    deja = {h.lower() for h in list(npal.values())}

    def mel(a, b, k):
        # le ton moyen ; une couleur déjà dans la palette s'il y en a une tout
        # près (la palette d'un perso est limitée à 62 lettres)
        c = tuple(x + (y - x) * k for x, y in zip(hx(col(a)), hx(col(b))))
        best = min(deja, key=lambda h: sum((u - v) ** 2 for u, v in zip(hx(h), c)), default=None)
        if best and sum((u - v) ** 2 for u, v in zip(hx(best), c)) ** .5 < proche: return best
        return hexa(c)
    lum = lambda l: sum(w * c for w, c in zip((.299, .587, .114), hx(col(l))))
    out = dict(g)
    for (x, y), a in g.items():
        if est_trait(a) or not gros((x, y)): continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy); b = g.get(q)
            if b in (None, a) or est_trait(b) or not gros(q) or not meme_famille(col(a), col(b)): continue
            if lum(a) < lum(b):
                out[(x, y)] = lettre(mel(a, b, .5))
                q2 = (x - dx, y - dy)
                if g.get(q2) == a and (q2[0] + q2[1]) % 2 == 0 and gros(q2): out[q2] = lettre(mel(a, b, .25))
                break
    return out


def budget_palette(sorties, npal, budget, avant, pal, proteger):
    """Une palette de perso tient en 62 lettres (et les visages en ajoutent) :
    au-delà de `budget` couleurs, on fond les deux plus proches, en gardant
    de préférence les tons dessinés à la main des calques protégés."""
    sacres = set()
    for nom, g in avant:
        if protege(nom, proteger): sacres |= {pal[l].lower() for l in g.values()}
    utilisees = {l for _, g in sorties for l in g.values()}
    if not budget or len(utilisees) <= budget: return sorties
    rgb = {l: hx(npal[l]) for l in utilisees}
    remp = {}
    vivantes = set(utilisees)
    while len(vivantes) > budget:
        best = None
        vs = sorted(vivantes)
        for i, a in enumerate(vs):
            for b in vs[i + 1:]:
                d = sum((u - v) ** 2 for u, v in zip(rgb[a], rgb[b]))
                sa, sb = npal[a].lower() in sacres, npal[b].lower() in sacres
                if sa and sb: d = d * 1000 + 1e9            # deux tons dessinés : en dernier recours
                if best is None or d < best[0]: best = (d, a, b)
        _, a, b = best
        if npal[b].lower() in sacres and npal[a].lower() not in sacres: a, b = b, a
        vivantes.discard(b); remp[b] = a
    for b in remp: npal.pop(b, None)
    def fin(l):
        while l in remp: l = remp[l]
        return l
    return [(nom, {p: fin(l) for p, l in g.items()}) for nom, g in sorties]


def controle_tons(avant, pal, apres, npal, proteger=PROTEGES, mini=3):
    """Le contrôle : dans chaque calque protégé, tout ton dessiné à la main (au
    moins `mini` pixels avant) doit encore être là après. Rend les alertes."""
    alertes = []
    ap = dict(apres)
    for nom, g in avant:
        if not protege(nom, proteger): continue
        compte = {}
        for l in g.values(): compte[pal[l].lower()] = compte.get(pal[l].lower(), 0) + 1
        apres_hex = {}
        for l in ap.get(nom, {}).values():
            h = (npal.get(l) or pal.get(l)).lower(); apres_hex[h] = apres_hex.get(h, 0) + 1
        for h, n in compte.items():
            if n >= mini and apres_hex.get(h, 0) < n * .4:
                alertes.append('%s : le ton %s (%d px) a disparu ou presque (%d px)' % (nom, h, n, apres_hex.get(h, 0)))
    return alertes


# ---- conversions ------------------------------------------------------------------
def grilles_de_lignes(d):
    """{'calques': [{'nom', 'lignes'}]} -> [(nom, {(x, y): lettre})]."""
    out = []
    for c in d['calques']:
        g = {}
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': g[(x, int(y))] = ch
        out.append((c['nom'], g))
    return out


def lignes_de_grilles(grilles, L, H):
    calques, img = [], [['.'] * L for _ in range(H)]
    for nom, g in grilles:
        lignes = {}
        for (x, y), ch in g.items():
            img[y][x] = ch
        rows = {}
        for (x, y), ch in g.items(): rows.setdefault(y, ['.'] * L)[x] = ch
        for y, r in rows.items(): lignes[str(y)] = ''.join(r)
        calques.append({'nom': nom, 'dossier': '', 'lignes': lignes})
    return calques, [''.join(r) for r in img]


def grilles_de_rendu(r):
    """La sortie de hd_formes.rendre (rows, carte, calques) -> grilles."""
    lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    out = []
    for i, c in enumerate(r['calques']):
        g = {}
        for y, (row, k) in enumerate(zip(r['rows'], r['carte'])):
            for x, (ch, kk) in enumerate(zip(row, k)):
                if kk == lettres[i] and ch != '.': g[(x, y)] = ch
        out.append((c['nom'], g))
    return out


def rendu_de_grilles(r, grilles, pal):
    """Remet les grilles repeintes dans le format de hd_formes.rendre."""
    rows = [list(row) for row in r['rows']]
    for _, g in grilles:
        for (x, y), ch in g.items(): rows[y][x] = ch
    o = dict(r)
    o['rows'] = [''.join(row) for row in rows]
    utilisees = set(''.join(o['rows'])) - {'.'}
    o['pal'] = dict(pal)
    return o


def materiaux_de_mat(MAT, quoi):
    """Les couleurs d'une matière hd_formes (ses tons hi/base/shade/deep, sans
    son trait) : quoi = {nom: (liste de matières MAT, réglages)}."""
    out = {}
    for nom, (mats, reg) in quoi.items():
        cols = set()
        for m in mats:
            for k in ('hi', 'base', 'shade', 'deep'): cols.add(MAT[m][k].lower())
        o = {'couleurs': cols}
        o.update(reg)
        out[nom] = o
    return out


# ---- le kit de dessin (version C) : formes + lumière, à n'importe quelle échelle --------
class Kit:
    """Les matières (une par ton de rampe : 'arm0'…), peint(), c() et la trame
    calée sur les pixels de l'échelle S (pixels par unité). familles : {nom:
    (rampe, groupe, séparé)} ; deux familles de même rampe se détachent d'un
    trait (groupe différent)."""

    def __init__(self, S, familles):
        self.S = S
        self.MAT, self.N = {}, {}
        for nom, (cols, groupe, separe) in familles.items():
            self.N[nom] = len(cols)
            for i, h in enumerate(cols):
                self.MAT['%s%d' % (nom, i)] = {'hi': h, 'base': h, 'shade': cols[min(2, len(cols) - 1)],
                                               'deep': cols[1], 'out': cols[0], 'groupe': groupe, 'separe': separe}

    def peint(self, nom, lum, lo=0, hi=None, trame=3.0):
        n = self.N[nom]
        hi = n - 1 if hi is None else hi
        S = self.S

        def f(u, v):
            return '%s%d:base' % (nom, lo + quant(lum(u, v), hi - lo + 1, int(u * S), int(v * S), trame))
        return f

    def c(self, nom, k):
        k = k if k >= 0 else self.N[nom] + k
        return '%s%d:base' % (nom, k)


def sphere(cx, cy, rx, ry, amb=.12, dif=.8, spec=0.0, dur=14):
    def f(u, v):
        nx, ny = (u - cx) / rx, (v - cy) / ry
        r2 = nx * nx + ny * ny
        if r2 > 1: nx, ny, r2 = nx / math.sqrt(r2), ny / math.sqrt(r2), 1
        nz = math.sqrt(1 - r2)
        d = nx * LX + ny * LY + nz * LZ
        I = amb + dif * max(0, d)
        if spec:
            h = nx * LX * .5 + ny * LY * .5 + nz * (LZ * .5 + .5)
            I += spec * max(0, h) ** dur
        return I
    return f


def cylindre(a, b, r, amb=.12, dif=.8, spec=0.0, dur=10):
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    m = math.hypot(dx, dy) or 1
    px_, py_ = -dy / m, dx / m

    def f(u, v):
        t = clamp(((u - ax) * px_ + (v - ay) * py_) / r, -1, 1)
        nx, ny, nz = px_ * t, py_ * t, math.sqrt(1 - t * t)
        d = nx * LX + ny * LY + nz * LZ
        return amb + dif * max(0, d) + (spec * max(0, d) ** dur if spec else 0)
    return f


def metal(a, b, r, amb=.1, dif=.48, bande=.5, larg=.24, sombre=.22):
    """Le métal poli : la lumière tourne autour, une bande de reflet vive côté
    lumière, une bande sombre de l'autre côté."""
    (ax, ay), (bx, by) = a, b
    dx, dy = bx - ax, by - ay
    m = math.hypot(dx, dy) or 1
    px_, py_ = -dy / m, dx / m
    cote = 1 if px_ * LX + py_ * LY > 0 else -1

    def f(u, v):
        t = clamp(((u - ax) * px_ + (v - ay) * py_) / r, -1, 1)
        nx, ny, nz = px_ * t, py_ * t, math.sqrt(1 - t * t)
        d = nx * LX + ny * LY + nz * LZ
        return (amb + dif * max(0, d) + bande * math.exp(-((t - .42 * cote) / larg) ** 2)
                - sombre * math.exp(-((t + .5 * cote) / .2) ** 2))
    return f


def _aretes(pts):
    A = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
    sg = 1 if A > 0 else -1
    out = []
    for i in range(len(pts)):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
        dx, dy = x2 - x1, y2 - y1
        m = math.hypot(dx, dy) or 1e-9
        out.append((x1, y1, dx, dy, m * m, sg * dy / m, -sg * dx / m))
    return out


def bord(pts):
    E = _aretes(pts)

    def f(u, v):
        best = (1e9, 0, 0)
        for x1, y1, dx, dy, L2_, nx, ny in E:
            t = clamp(((u - x1) * dx + (v - y1) * dy) / L2_)
            d = math.hypot(u - x1 - t * dx, v - y1 - t * dy)
            if d < best[0]: best = (d, nx, ny)
        return best
    return f


def relief(pts, larg, base=.45, amp=.5, spec=0.0):
    """Le volume tiré du contour : bord tourné vers la lumière plus clair,
    bord à l'ombre plus sombre, `base` au milieu (plaques, objets minces)."""
    B_ = bord(pts)

    def f(u, v):
        d, nx, ny = B_(u, v)
        w = 1 - min(1, d / larg)
        dot = nx * L2[0] + ny * L2[1]
        I = base + amp * dot * w
        if spec and dot > .55: I += spec * w * w
        return I
    return f


def reflet(angle, pos, larg, fort, x0, y0):
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    return lambda u, v: fort * math.exp(-((((u - x0) * -sa + (v - y0) * ca) - pos) / larg) ** 2)


def plus(*fs, k=1.0, d=0.0):
    return lambda u, v: d + k * sum(f(u, v) for f in fs)


def lin(gx, gy, base, x0=0, y0=0):
    return lambda u, v: base + gx * (u - x0) + gy * (v - y0)


def lame_pts(x0, x1, y, h, sag=.6, pente=0.0, n=8):
    haut = [(x0 + (x1 - x0) * i / n, y + pente * i / n + sag * math.sin(math.pi * i / n)) for i in range(n + 1)]
    return haut + [(x, yy + h) for x, yy in reversed(haut)]


def dans(poly, m):
    def test(u, v):
        ded = False
        for i in range(len(poly)):
            (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % len(poly)]
            if (y1 > v) != (y2 > v) and u < x1 + (v - y1) * (x2 - x1) / (y2 - y1): ded = not ded
        return ded
    return lambda u, v: (m(u, v) if callable(m) else m) if test(u, v) else None


def ovale(cx, cy, rx, ry, ang=0.0, n=28):
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    return [(cx + rx * math.cos(2 * math.pi * i / n) * ca - ry * math.sin(2 * math.pi * i / n) * sa,
             cy + rx * math.cos(2 * math.pi * i / n) * sa + ry * math.sin(2 * math.pi * i / n) * ca) for i in range(n)]


def fuseau(pts, bout_rond=True):
    import hd_ch9_commun as K
    return K.fuseau_pts(pts, 4, bout_rond)
