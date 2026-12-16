# -*- coding: utf-8 -*-
# LE MONTAGE COMMUN DES FICHES D'ANIMATION DU CHAPITRE 4 (16/12/2026).
# Chaque perso dessiné avec hd_alphonse (Marco, Alberto, Edouard, Jinx, la
# cheffe Rakkor, Taureau Noir 76, les parodies) a son dessin déjà rangé par
# pièce du squelette : monter() en tire tout ce que le moteur hd_anim.py
# attend d'une fiche (pièces et pivots, bras au repos, dessous des bras,
# visages, contours). La fiche du perso n'écrit que ce qui lui est propre :
# son attente, son dash (son geste signature), ce qui reste vivant chez lui.
import math
import hd_anim_commun as C
from hd_alphonse import ORDRE, BRAS

TOUT = lambda x, y: True


def calques_de(d):
    return {'rows': d['rows'], 'pal': d['pal'], 'calques': d['calques']}


def visage_de(base, autre, calque='tete', pal=None):
    """La tête de `autre` (la même pose, un autre visage) en motif à poser
    sur la tête de base : {y: (x0, motif)}, ' ' = inchangé. Ses couleurs
    absentes de la palette de base y prennent une lettre de plus. Les pixels
    que l'autre visage EFFACE ne sont pas suivis (un visage ajoute)."""
    pal = dict(pal or base['pal'])
    lettre = {h.lower(): l for l, h in pal.items()}
    from hd_alphonse import ALPHABET
    libres = [c for c in ALPHABET[::-1] if c not in pal]
    c = next(c for c in autre['calques'] if c['nom'] == calque)
    cb = next(c for c in base['calques'] if c['nom'] == calque)
    motif = {}
    for y, r in c['lignes'].items():
        rb = cb['lignes'].get(y, '.' * 64)
        for x, ch in enumerate(r):
            if ch == '.': continue
            h = autre['pal'][ch].lower()
            if h not in lettre:
                lettre[h] = libres.pop(0); pal[lettre[h]] = h
            l = lettre[h]
            if rb[x] != l: motif.setdefault(int(y), {})[x] = l
    vis = {}
    for y, xs in motif.items():
        x0, x1 = min(xs), max(xs)
        vis[y] = (x0, ''.join(xs.get(x, ' ') for x in range(x0, x1 + 1)))
    return pal, vis


def peindre_sous_les_bras(pieces, devant, d, sans):
    """Le corps que cachent les bras, repris du même dessin rendu sans eux
    (couleurs ramenées à sa palette) : un bras qui bouge découvre le vrai
    sweat, la vraie cuisse, pas une bosse recopiée."""
    lettre = {h.lower(): l for l, h in d['pal'].items()}
    rgb = lambda x: [int(x[i:i + 2], 16) for i in (1, 3, 5)]
    def proche(h):
        if h.lower() in lettre: return lettre[h.lower()]
        a = rgb(h)
        return min(d['pal'], key=lambda l: sum((u - v) ** 2 for u, v in zip(a, rgb(d['pal'][l]))))
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    for c in sans['calques']:
        if c['nom'] not in rang: continue
        px = pieces[rang[c['nom']]]['px']
        for y, r in c['lignes'].items():
            y = int(y)
            for x, ch in enumerate(r):
                if ch == '.' or (x, y) in px: continue
                q = devant.get((x, y))
                if q is not None and pieces[q]['nom'] in BRAS and pieces[q]['nom'] != c['nom']:
                    px[(x, y)] = proche(sans['pal'][ch])


def monter(g, cle, design, visages=(), parents=None, pivots=None, fantome=None, echelle=1, nom_js=None):
    """Remplit la fiche `g` (les globals() du module hd_anim_<perso>)."""
    S = dict(design.SQUELETTE)
    S.update(pivots or {})
    cache = {}

    def dessin():
        if 'd' not in cache:
            base = design.rendu('normale')
            d = calques_de(base)
            pal = d['pal']
            vis = {}
            for v in visages:
                pal, vis[v] = visage_de(d, design.rendu(v), pal=pal)
            d['pal'] = pal
            cache['d'] = d; cache['vis'] = vis
            cache['sans'] = design.sans_bras()
        return cache['d']

    d = dessin()
    presentes = [c['nom'] for c in d['calques']]
    par = {'dos_corps': 'torse', 'dos_tete': 'tete', 'bras_l_haut': 'torse', 'cuisse_l': 'bassin', 'tibia_l': 'cuisse_l',
           'pied_l': 'tibia_l', 'cuisse_p': 'bassin', 'tibia_p': 'cuisse_p', 'pied_p': 'tibia_p', 'torse': 'bassin',
           'tete': 'torse', 'compagnon': 'torse', 'bras_l_avant': 'bras_l_haut', 'bras_p_haut': 'torse',
           'bras_p_avant': 'bras_p_haut'}
    par.update(parents or {})
    piv = {'bras_l_haut': S['epaule_l'], 'bras_l_avant': S['coude_l'], 'bras_p_haut': S['epaule_p'],
           'bras_p_avant': S['coude_p'], 'cuisse_l': S['hanche_l'], 'tibia_l': S['genou_l'], 'pied_l': S['cheville_l'],
           'cuisse_p': S['hanche_p'], 'tibia_p': S['genou_p'], 'pied_p': S['cheville_p'], 'torse': S['taille'],
           'tete': S['cou'], 'dos_tete': S.get('dos_tete', S['cou']), 'dos_corps': S.get('dos_corps', S['cou']),
           'compagnon': S.get('compagnon', S['epaule_p'])}
    g['PIECES'] = [(n, par[n], piv[n], n, TOUT) for n in ORDRE if n in presentes]
    g['RACINE'] = ('bassin', S['bassin'])
    g['CLE'] = cle
    g['NOM_JS'] = nom_js or cle.split(':')[0].upper() + '_HD'
    g['SORTIE'] = cle.split(':')[0] + '-hd-anim.donnees.js'
    g['FLOTTANT'] = None
    g['VARIANTE_PIECE'] = 'tete'
    g['REDRESSER'] = {'tete': 10}
    g['VISAGES'] = cache['vis']
    g['dessin'] = dessin
    if fantome: g['FANTOME'] = fantome
    if echelle != 1: g['ECHELLE'] = echelle
    # les lettres de trait : les tons « out » de ses matières
    outs = {m['out'].lower() for m in design.MAT.values() if m.get('separe', True)}
    g['CONTOURS'] = {l for l, h in d['pal'].items() if h.lower() in outs}

    def completer(pieces, devant):
        peindre_sous_les_bras(pieces, devant, d, cache['sans'])

    def cache_permis(nom, devant):
        # rien ne s'étend sous ce qui pend dans le dos ni depuis lui ; sous les
        # bras, le corps est peint d'après le vrai dessin (completer)
        if nom.startswith(('dos', 'compagnon')) or devant.startswith('compagnon'): return False
        if devant in BRAS and not nom.startswith('bras'): return False
        if nom.startswith(('pied', 'tibia', 'cuisse')) and devant.startswith('torse'): return nom.startswith('cuisse')
        return True

    g['completer'] = completer
    g['cache_permis'] = cache_permis
    g['MAIN'] = {'p': S['main_p'], 'l': S['main_l']}
    g['REPOS_BRAS'] = {'p': C.repos_bras(S['epaule_p'], S['coude_p'], S['main_p']),
                       'l': C.repos_bras(S['epaule_l'], S['coude_l'], S['main_l'])}
    g['bras'] = C.outil_bras(g['REPOS_BRAS'])
    g['disque_dans'] = lambda nom: ('bras_l_avant', S['main_l'], 3)
    g.setdefault('AU_SOL', [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')])
    return g['bras']


def visages_par_anim(ANIMS, regles):
    """regles : {nom d'anim: [(t, visage)]}."""
    for n, v in regles.items():
        if n in ANIMS: ANIMS[n]['tete'] = v
