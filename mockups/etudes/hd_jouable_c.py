# -*- coding: utf-8 -*-
# LES PERSOS JOUABLES EN VERSION C (19/12/2026) — l'outil commun.
#
# Les jouables (Naruto, Sora, Mamie, Isaac, 2Hollis…) ont un dessin validé EN
# PIXELS (hd_valides) et des fiches dont les pièces sont découpées par des
# règles en pixels. On garde donc leur placement (silhouette, articulations,
# calques), et on refait le dessin par-dessus :
#   1. la BASE : chaque pixel d'origine devient une matière (famille de
#      couleurs) avec son ton d'origine (qui porte les plis et les muscles) ;
#   2. les RETOUCHES de la fiche _rc : formes nouvelles (cheveux, visage,
#      plis, matières, accessoires) qui remplacent ou complètent la base ;
#   3. le rendu riche (hd_boss_c2.Riche) : rampes de 8 tons, vrai volume en
#      dégradé (lumière en haut à gauche), plus d'ombre ; les visages de
#      rechange sont tirés du même dessin.
# Les pièces, pivots et animations restent ceux de la fiche d'origine.
import math
import unicodedata
import hd_valides
import hd_bestiaire as B
from hd_design import Dessin
from hd_formes import ton
from hd_boss_c2 import Riche

K = 48 / 64            # pixels du 64x80 -> unités du dessin (48 x 60)


def _hx(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def _d2(a, b): return sum((p - q) ** 2 for p, q in zip(_hx(a), _hx(b)))


def sans_accent(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')


class Jouable:
    """cle : la clé hd_valides du dessin d'origine.
    familles : {matière: (lettres d'origine, (hi, base, shade, deep, out), options)}
      options : groupe, separe (False : pas de trait avec ses voisines),
      exact (True : ses pixels gardent leur couleur, posés à la main)."""

    def __init__(self, cle, familles, dessin=None):
        d = dessin or hd_valides.charger()[cle]
        self.orig = d
        self.parties = [c['nom'] for c in d['calques']]
        self.cq = {}
        for c in d['calques']:
            g = {}
            for y, r in c['lignes'].items():
                for x, ch in enumerate(r):
                    if ch != '.': g[(x, int(y))] = ch
            self.cq[c['nom']] = g
        self.pal = d['pal']
        # les calques vides (Flowser : « Psy », pour ses pouvoirs) restent dans la liste
        self.vides = [n for n in self.parties if not self.cq[n]]
        self.MAT, self.lettre, self.exact, self.ordre = {}, {}, set(), []
        for nom, (lettres, tons, *opt) in familles.items():
            opt = opt[0] if opt else {}
            self.MAT[nom] = ton(*tons, groupe=opt.get('groupe', nom), separe=opt.get('separe', True),
                                **({'seuils': opt['seuils']} if 'seuils' in opt else {}))
            if opt.get('exact'): self.exact.add(nom)
            self.ordre.append(nom)
            for l in lettres:
                h = self.pal[l]
                t = min(('hi', 'base', 'shade', 'deep', 'out'), key=lambda k: _d2(h, self.MAT[nom][k]))
                self.lettre[l] = (nom, t)
        manque = {l for g in self.cq.values() for l in g.values()} - set(self.lettre)
        assert not manque, ('lettres sans famille', sorted(manque))

    def nom_calque(self, court):
        """« Tete » -> « Tête » (le nom exact du calque d'origine)."""
        for n in self.parties:
            if sans_accent(n) == sans_accent(court): return n
        raise KeyError(court)

    def base(self, D, calque, sauf=lambda x, y: False, remplace=None, ordre=None):
        """Pose la base d'un calque. sauf(x, y) : pixels d'origine à ne pas
        reprendre (une coiffure redessinée) ; remplace {lettre: 'mat:ton'}."""
        nom = self.nom_calque(calque)
        D.calque(nom, nom)
        g = {p: l for p, l in self.cq[nom].items() if not sauf(*p)}
        par_mat = {}
        for (x, y), l in g.items():
            v = None
            if callable(remplace): v = remplace(x, y, l)
            elif remplace: v = remplace.get(l)
            v = v or '%s:%s' % self.lettre[l]
            m = v.split(':')[0]
            # un pixel exact (œil, trait) est aussi posé en forme dessous : sans
            # elle, ses voisins le prendraient pour du vide et se cerneraient
            if m in self.exact: D.px(64, [(x, y, v)])
            par_mat.setdefault(m, {})[(x, y)] = v
        ordre = list(ordre or ()) + [m for m in self.ordre if m not in (ordre or ())]
        for m in [m for m in ordre if m in par_mat] + [m for m in par_mat if m not in ordre]:
            px = par_mat[m]
            xs = [p[0] for p in px]; ys = [p[1] for p in px]

            def test(u, v, px=px):
                return (int(u / K), int(v / K)) in px

            def mat(u, v, px=px):
                return px.get((int(u / K), int(v / K)))
            D._ajoute(test, mat, (min(xs) * K, min(ys) * K, (max(xs) + 1) * K, (max(ys) + 1) * K))


class Fabrique:
    """formes(pose) -> Dessin (calques = parties d'origine) ; le rendu riche,
    les visages de rechange, les contours."""

    def __init__(self, J, formes, visages=(), calque_visage='Tete', **riche):
        self.J, self.formes, self.visages = J, formes, visages
        self.calque_visage = J.nom_calque(calque_visage)

        class _V: pass
        v = _V(); v.formes = formes; v.rendre = None
        self.R = Riche(v, **riche)
        self._d = {}

    def rendu(self, pose='normale'):
        return self.R.rendre(self.formes(pose), [p for p in self.J.parties if p not in self.J.vides])

    def charger(self):
        if not self._d:
            d = B.calques_de(self.rendu('normale'))
            par_nom = {c['nom']: c for c in d['calques']}
            d['calques'] = [par_nom.get(n) or {'nom': n, 'dossier': '', 'lignes': {}} for n in self.J.parties]
            vis = {}
            for nom in self.visages:
                d['pal'], vis[nom] = B.visage_de(d, self.rendu(nom), self.calque_visage)
            self._d.update(dessin=d, visages=vis)
        return self._d

    def dessin(self):
        return self.charger()['dessin']

    def contours(self):
        d = self.dessin()
        outs = {m['out'].lower() for m in self.J.MAT.values() if m.get('separe', True)}
        return {l for l, h in d['pal'].items() if h.lower() in outs}

    def completer_orig(self, pieces, regles, noms, devant=None):
        """Les pixels CACHÉS de l'ancien dessin (sous une autre pièce : le haut de
        la canne sous la main…) rendus aux pièces `noms`, en couleur la plus
        proche de la nouvelle palette. regles : les PIECES de la fiche."""
        d = self.dessin()
        lettre = {}
        rang = {q['nom']: i for i, q in enumerate(pieces)}
        for nom, parent, pivot, calques, regle in regles:
            if nom not in noms: continue
            p = next(q for q in pieces if q['nom'] == nom)
            for c in calques.split('+'):
                for (x, y), l in self.J.cq[self.J.nom_calque(c)].items():
                    if (x, y) in p['px'] or not regle(x, y): continue
                    if devant is not None:
                        o = devant.get((x, y))
                        if o is None or o == rang[nom]: continue
                        if o < rang[nom]:
                            # l'ancien dessin donnait ce pixel aux DEUX pièces (le
                            # bord du bras posé sur le torse) ; le nouveau, au torse
                            # seul : le bras le reprend, de la couleur qu'on voit
                            p['px'][(x, y)] = pieces[o]['px'][(x, y)]
                            continue
                    if l not in lettre:
                        h = self.J.pal[l]
                        lettre[l] = min(d['pal'], key=lambda k: _d2(h, d['pal'][k]))
                    p['px'][(x, y)] = lettre[l]

    def completer_tout(self, pieces, regles, fn=None, devant=None):
        """Le dessous caché complet : d'abord le completer de la fiche d'origine
        (converti), puis tous les pixels de l'ancien dessin qu'une pièce posée
        devant cachait (deux calques l'un sur l'autre)."""
        if fn: self.completer_converti(fn, pieces, devant)
        self.completer_orig(pieces, regles, [r[0] for r in regles], devant)

    def completer_converti(self, fn, pieces, devant):
        """Le completer d'une fiche d'origine (qui peint en lettres de SON
        dessin) : ses pixels ajoutés passent à la lettre la plus proche de la
        nouvelle palette."""
        avant = {p['nom']: set(p['px']) for p in pieces}
        fn(pieces, devant)
        d = self.dessin()
        conv = {}
        for p in pieces:
            for xy in set(p['px']) - avant[p['nom']]:
                l = p['px'][xy]
                if l not in conv:
                    conv[l] = min(d['pal'], key=lambda k: _d2(self.J.pal[l], d['pal'][k]))
                p['px'][xy] = conv[l]

    def visages_convertis(self, anciens, pal_orig):
        """Des visages de rechange en pixels (VISAGES d'origine) ramenés à la
        nouvelle palette : la lettre de la couleur la plus proche."""
        d = self.dessin()
        conv = {}
        for l, h in pal_orig.items():
            conv[l] = min(d['pal'], key=lambda k: _d2(h, d['pal'][k]))
        return {n: {y: (x0, ''.join(' ' if c == ' ' else conv[c] for c in m)) for y, (x0, m) in v.items()}
                for n, v in anciens.items()}


# ---- petits gestes en pixels ------------------------------------------------
def px_pts(pts):
    """Des points en pixels -> unités."""
    return [(x * K, y * K) for x, y in pts]


def poly(D, pts, mat):
    D.poly(px_pts(pts), mat)


def trait(D, pts, e, mat):
    D.trait(px_pts(pts), e * K, mat)


def ellipse(D, cx, cy, rx, ry, mat):
    D.ellipse(cx * K, cy * K, rx * K, ry * K, mat)


def ligne_px(D, pts, mat, sur=None):
    """Une ligne d'un pixel (Bresenham) entre des points en pixels."""
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / max(1, n)
            p = (int(round(x0 + (x1 - x0) * t)), int(round(y0 + (y1 - y0) * t)))
            if not out or out[-1] != p: out.append(p)
    D.px(64, [(x, y, mat) for x, y in out], sur)


def meche(D, base1, pointe, base2, mat, sombre=None, clair=None):
    """Une mèche pleine (triangle courbe) avec son sillon sombre et son fil de lumière."""
    mx, my = (base1[0] + base2[0]) / 2, (base1[1] + base2[1]) / 2
    c1 = ((base1[0] * 2 + pointe[0]) / 3 + (my - pointe[1]) * .08, (base1[1] * 2 + pointe[1]) / 3)
    poly(D, [base1, c1, pointe, base2], mat)
    if sombre: ligne_px(D, [((mx + base2[0]) / 2, (my + base2[1]) / 2), pointe], sombre, sur=(mat.split(':')[0],))
    if clair: ligne_px(D, [((mx + base1[0]) / 2, (my + base1[1]) / 2), ((pointe[0] + mx) / 2, (pointe[1] + my) / 2)],
                       clair, sur=(mat.split(':')[0],))
