# -*- coding: utf-8 -*-
# LES MONSTRES DE KAIBAGRID (ch. 9) ET LA CHEFFE RAKKOR (ch. 4), REPRISE C
# (19/12/2026, paquet 6) — l'outil commun des fiches hd_anim_<id>_rc.py.
#
# Ces fiches sont montées par hd_ch9_commun.monter (les monstres) ou par
# hd_anim_alphonse.monter (la cheffe) : leurs rendus passent par des fermetures
# qui ne regardent pas V.rendre. Ici on branche le MODELÉ RICHE de hd_boss_c2
# (rampes de 8 tons qui glissent vers le froid dans l'ombre et le chaud dans
# la lumière, vrai volume par matière, lumière en haut à gauche, plus d'ombre)
# dans ces deux montages, plus les détails dessinés à la main de chaque fiche.
# Les fiches d'origine ne sont pas touchées (on travaille sur une COPIE).
import copy as _copy
import hd_bestiaire as B
from hd_boss_c2 import Riche, copie_de


def _sans(D, cacher):
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return D


def monstre(moi, nom, cle, peindre, visages=(), details=None, capes=None, **cfg):
    """La fiche `moi` (module hd_anim_<nom>_rc) : la copie du monstre `nom`,
    rendue riche, avec les détails `details(D, pose)` dessinés à la main."""
    V = copie_de(nom)
    if not hasattr(V, 'rendre'): V.rendre = None
    R = Riche(V, details=details, **cfg)
    formes0 = V.formes
    V.formes = (lambda pose='normale': details(formes0(pose), pose)) if details else formes0
    L, H = V.BASE

    def rendu(pose='normale'):
        return R.rendre(V.formes(pose), V.PARTIES, L=L, H=H)

    def sans_devant(pose='normale', cacher=V.DEVANT):
        D = _sans(V.formes(pose), cacher)
        return R.rendre(D, [p for p in V.PARTIES if p not in cacher], L=L, H=H)
    V.rendu, V.sans_devant = rendu, sans_devant
    _D = {}

    def dessin():
        if not _D:
            d, vis = B.charger(V, 'normale', {v: v for v in visages})
            _D.update(dessin=d, visages=vis)
        return _D['dessin']

    def completer(pcs, dev):
        B.peindre_dessous(pcs, dev, dessin(), sans_devant('normale'), peindre, lambda n: n.startswith('bras_p'))
    V.dessin, V.completer = dessin, completer
    for n in dir(V):
        if n.startswith('__'): continue
        setattr(moi, n, getattr(V, n))
    d = dessin()
    moi.VISAGES = _D['visages']
    moi.CONTOURS = B.contours(V, 'normale')
    moi.CLE = cle
    moi.SORTIE = cle.split(':')[0] + '-hd-anim.donnees.js'
    moi.ANIMS = _copy.deepcopy(V.ANIMS)
    if capes: moi.CAPES = tuple(capes)
    moi.R, moi.V = R, V
    assert len(d['pal']) <= 62, len(d['pal'])
    return V


def rendu_figure(R, F, ORDRE, L=64, H=80, garder=()):
    """Le rendu riche d'une Figure (hd_alphonse) au format de hd_alphonse.rendre.
    garder : les matières fines (liserés, filets d'or, yeux…) gardées à leur
    ton d'origine, pixel pour pixel (le modelé ne vaut que pour les surfaces)."""
    if garder:
        G0 = F.D.rendre(L, H, contour='jingle', interdites=L // 16)
        pieces0 = [r[:] for r in F.D.pieces]
        F.D.retouches.setdefault(L, [])
        for y in range(H):
            for x in range(L):
                c = G0[y][x]
                if c and c[0].split('@')[0] in garder:
                    F.D.retouches[L].append((x, y, c[0] + ':' + c[1], pieces0[y][x], None))
    parties = []
    for (_, _, _, _, piece) in F.D.formes:
        if piece[0] not in parties: parties.append(piece[0])
    for liste in F.D.retouches.values():
        for (_, _, _, piece, _) in liste:
            if piece[0] not in parties: parties.append(piece[0])
    parties = [n for n in ORDRE if n in parties]
    r = R.rendre(F.D, parties, L=L, H=H)
    rows = r['rows']
    calques = []
    G = F.D.pieces
    for n in parties:
        lignes = {}
        for y in range(H):
            ln = ''.join(rows[y][x] if rows[y][x] != '.' and G[y][x] and G[y][x][0] == n else '.' for x in range(L))
            if ln.strip('.'): lignes[str(y)] = ln
        if lignes: calques.append({'nom': n, 'dossier': '', 'lignes': lignes})
    return {'rows': rows, 'pal': r['pal'], 'calques': calques}


def inserer(D, calque, dessiner, derriere=False):
    """Ajoute des formes (accessoires) dans le calque `calque`, à leur place
    dans l'ordre de dessin (après ses formes, ou avant avec derriere=True) :
    elles ne recouvrent pas les pièces de devant (pas de trou en mouvement)."""
    n0 = len(D.formes)
    D.calque(calque, calque)
    dessiner()
    neuves = D.formes[n0:]
    del D.formes[n0:]
    idx = [i for i, f in enumerate(D.formes) if f[4][0] == calque]
    if not idx: at = len(D.formes)
    else: at = idx[0] if derriere else idx[-1] + 1
    D.formes[at:at] = neuves
