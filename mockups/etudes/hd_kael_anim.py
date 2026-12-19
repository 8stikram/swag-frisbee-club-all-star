# -*- coding: utf-8 -*-
# KAEL UMBRA (ch. 10), LA FICHE D'ANIMATION commune à ses deux formes
# (hd_anim_kael.py : la base ; hd_anim_kael_torse.py : torse nu). Le dessin vient
# de hd_kael_v3.py (validé le 19/12, visage V1 corrigé) ; ici le découpage en
# pièces et SES gestes :
#   - l'attente : impassible, le sabre dressé oscille à peine, les flammes et
#     les cheveux vivent, la respiration lente du roi ;
#   - le lancer : le BOUCLIER-DISQUE lancé à la Captain America, un revers du
#     bras lointain qui part de l'épaule opposée ; le sabre reste dressé ;
#   - la charge : EN GARDE, la pointe du sabre abaissée vers l'adversaire ;
#   - le dash : la glissade basse, le sabre traîné derrière lui.
# La grille : un 96 x 120 (sol en y = 120) centré dans une toile de 192 x 220
# (48 de marge de chaque côté, 100 au-dessus pour le sabre) : hd_anim prend la
# toile entière comme BASE ; le milieu de ses pieds reste au milieu de la toile.
import math
import hd_anim_commun as C
from hd_bestiaire import plus_pres
import hd_kael_v3 as K

OXK, OYK = K.TOILE[2], K.TOILE[3]
U = lambda p: (round(p[0] + OXK, 1), round(p[1] + OYK, 1))        # pixels du 96 x 120 -> toile
GENOU = 90 + OYK
TOUT = lambda x, y: True


def sans_aura(d):
    """Le liseré d'aura (un calque à part au rendu) rejoint la pièce qu'il borde :
    chaque pixel d'aura prend le calque du pixel peint le plus proche, pour
    suivre le bras ou la jambe qui bouge."""
    cal = {}
    for c in d['calques']:
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': cal[(x, int(y))] = c['nom']
    aura = [xy for xy, n in cal.items() if n == 'Aura']
    for (x, y) in aura:
        best = None
        for r in range(1, 8):
            for dy in range(-r, r + 1):
                for dx in range(-r, r + 1):
                    if max(abs(dx), abs(dy)) != r: continue
                    n = cal.get((x + dx, y + dy))
                    if n and n != 'Aura':
                        # le liseré borde le corps, jamais la lame (il partirait avec le sabre)
                        dd = dx * dx + dy * dy + (1000 if n == 'Sabre' else 0)
                        if best is None or dd < best[0]: best = (dd, n)
            if best and best[0] < 1000: break
        cal[(x, y)] = best[1] if best else 'Corps'
    noms = [c['nom'] for c in d['calques'] if c['nom'] != 'Aura']
    W = len(d['rows'][0])
    calques = []
    for nom in noms:
        lignes = {}
        for y, row in enumerate(d['rows']):
            r = ''.join(ch if ch != '.' and cal.get((x, y)) == nom else '.' for x, ch in enumerate(row))
            if r.strip('.'): lignes[str(y)] = r
        calques.append({'nom': nom, 'dossier': '', 'lignes': lignes})
    return dict(d, calques=calques)


def fiche(dessiner, nom_js, visage=3):
    M = {}
    _D = {}

    def dessin():
        if not _D: _D['d'] = sans_aura(dessiner(visage))
        return _D['d']
    d = dessin()
    M['dessin'] = dessin
    M['BASE'] = tuple(d['toile'])
    M['NOM_JS'] = nom_js
    M['CONTOURS'] = C.contours(d['pal'])
    M['VISAGES'] = {}
    M['FLOTTANT'] = None
    M['VARIANTE_PIECE'] = 'tete'
    M['REDRESSER'] = {'tete': 6}
    M['FANTOME'] = {'couleur': '#9a4cff', 'force': .7, 'opacite': .36}

    EP_L, CO_L, MA_L = U((61.6, 42.0)), U((64.0, 54.0)), U((65.6, 70.0))
    EP_P, CO_P, MA_P = U((33.4, 40.6)), U((28.4, 54.4)), U((28.6, 63.0))
    avant_l = plus_pres((CO_L, MA_L), (EP_L, CO_L))
    avant_p = plus_pres((CO_P, MA_P), (EP_P, CO_P))
    # le bouclier et la griffe vont avec l'avant-bras lointain (qu'ils cachent presque en entier)
    bouc = {(x, int(y)) for c in d['calques'] if c['nom'] == 'Bouclier' for y, r in c['lignes'].items()
            for x, ch in enumerate(r) if ch != '.'}
    M['PIECES'] = [
        ('cheveux',      'torse',        U((46.0, 24.0)), 'Cheveux dos',     TOUT),
        ('pan',          'torse',        U((47.0, 60.0)), 'Pan',             TOUT),
        ('cuisse_l',     'bassin',       U((51.4, 64.0)), 'Jambe lointaine', lambda x, y: y <= GENOU),
        ('tibia_l',      'cuisse_l',     U((52.6, 90.0)), 'Jambe lointaine', lambda x, y: y > GENOU),
        ('cuisse_p',     'bassin',       U((42.4, 64.0)), 'Jambe proche',    lambda x, y: y <= GENOU),
        ('tibia_p',      'cuisse_p',     U((40.8, 90.0)), 'Jambe proche',    lambda x, y: y > GENOU),
        ('torse',        'bassin',       U((47.0, 62.0)), 'Corps',           TOUT),
        ('bras_l_haut',  'torse',        EP_L,            'Bras lointain',   lambda x, y: not avant_l(x, y)),
        ('bras_l_avant', 'bras_l_haut',  CO_L,            'Bras lointain+Bouclier',
         lambda x, y: (x, y) in bouc or avant_l(x, y)),
        ('tete',         'torse',        U((47.0, 33.0)), 'Tete',            TOUT),
        ('sabre',        'bras_p_avant', MA_P,            'Sabre',           TOUT),
        ('bras_p_haut',  'torse',        EP_P,            'Bras proche',     lambda x, y: not avant_p(x, y)),
        ('bras_p_avant', 'bras_p_haut',  CO_P,            'Bras proche',     avant_p),
    ]
    M['RACINE'] = ('bassin', U((47.0, 62.0)))
    REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
    bras = C.outil_bras(REPOS_BRAS)
    RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
    LAME0 = math.degrees(math.atan2(-1.0, -0.1))          # la lame au repos : dressée, un poil vers la gauche

    def lame(avant_ecran, vise):
        """L'angle de la pièce « sabre » pour que la lame pointe vers `vise`
        quand l'avant-bras proche pointe vers `avant_ecran` (à l'écran)."""
        return vise - LAME0 - (avant_ecran - RP[1])

    def completer(pieces, devant):
        """Ce que le bras proche cache au repos (la poignée et le bas de la
        lame, le torse, les cheveux) est repris du dessin rendu SANS ce bras :
        quand il bouge, le sabre reste entier dans la main."""
        pal = d['pal']
        rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
        lettre = {h.lower(): l for l, h in pal.items()}

        def proche(h):
            if h.lower() in lettre: return lettre[h.lower()]
            a = rgb(h)
            return min(pal, key=lambda l: sum((u - v) ** 2 for u, v in zip(a, rgb(pal[l]))))
        rang = {p['nom']: i for i, p in enumerate(pieces)}
        vers = {'Sabre': 'sabre', 'Corps': 'torse', 'Tete': 'tete', 'Cheveux dos': 'cheveux', 'Pan': 'pan'}
        # 1) le sabre entier sous le bras ; 2) la tête (la corne), le torse, les
        # cheveux sous le bras ET sous le sabre (les flammes cachent la corne)
        for sans, cal_ok in ((('Bras proche',), ('Sabre',)), (('Bras proche', 'Sabre'), ('Corps', 'Tete', 'Cheveux dos', 'Pan'))):
            sd = dessiner(visage, sans=sans)
            for c in sd['calques']:
                if c['nom'] not in cal_ok: continue
                i = rang[vers[c['nom']]]
                px = pieces[i]['px']
                for y, r in c['lignes'].items():
                    y = int(y)
                    for x, ch in enumerate(r):
                        if ch == '.' or (x, y) in px: continue
                        q = devant.get((x, y))
                        if q is None or q <= i or not pieces[q]['nom'].startswith(('bras_p', 'sabre')): continue
                        px[(x, y)] = proche(sd['pal'][ch])
    M['completer'] = completer

    def cache_permis(nom, dev):
        if nom in ('torse', 'tete', 'cheveux', 'pan') and dev.startswith(('bras_p', 'sabre')): return False
        if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut', 'sabre'): return False
        if nom == 'sabre': return False
        return True

    def vivant(nom, t):
        """Les longs cheveux et le pan de jupe suivent le mouvement."""
        s = math.sin(2 * math.pi * t)
        if nom.startswith('attente'): return {'cheveux': 1.2 * s, 'pan': -1.0 * s}
        if nom.startswith('course'): return {'cheveux': 6 + 2 * math.sin(4 * math.pi * t), 'pan': 5 + 2 * math.sin(4 * math.pi * t)}
        if nom in ('dash', 'dash_arriere'): return {'cheveux': 10, 'pan': 9}
        if nom == 'plongeon': return {'cheveux': 8, 'pan': 6}
        if nom == 'etourdi': return {'cheveux': 5 * s, 'pan': 4 * s}
        return {'cheveux': 2, 'pan': 2}

    def P(*morceaux, **champs):
        """Une pose : décalages écrits en pixels du 64x80 (x1,5 ici)."""
        for k in ('x', 'y'):
            if k in champs: champs[k] = champs[k] * 1.5
        if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
        return C.pose(*morceaux, **champs)

    REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))

    def souffle(i):
        """L'image i (sur 8) de l'attente : le roi ne bouge pas ; le sabre dressé
        oscille à peine, la tête se penche d'un rien, le bouclier respire."""
        t = i / 8
        s = math.sin(2 * math.pi * t)
        return P({'torse': -.6 * s, 'tete': -1 + .8 * s, 'sabre': 2.5 * s},
                 bras('p', RP[0], RP[1] + 2 * s), bras('l', RL[0] - 2 * s, RL[1] - 3 * s), sy=1 + .006 * s)
    ATTENTE = [(i / 8, souffle(i)) for i in range(8)]

    # le lancer : le revers à la Captain America, le bras lointain armé contre
    # l'épaule proche, puis lâché d'un coup vers l'avant ; le sabre reste dressé
    LANCER = [
        (0, P({'torse': -4, 'tete': -3, 'sabre': -4, 'cuisse_l': -4},
              bras('p', RP[0] + 6, RP[1] + 6, -4), bras('l', 168, 210, -4), x=-.6)),
        (.3, P({'torse': 6, 'tete': 2, 'sabre': 5, 'cuisse_p': -8, 'tibia_p': 4, 'cuisse_l': 8},
               bras('p', RP[0] - 4, RP[1] - 4, 6), bras('l', -12, -18, 6), rot=2, x=1.5)),
        (.65, P({'torse': 4, 'tete': 1, 'sabre': 3, 'cuisse_p': -6, 'tibia_p': 3, 'cuisse_l': 6},
                bras('p', RP[0] - 2, RP[1] - 2, 4), bras('l', 4, -4, 4), rot=1, x=1)),
        (1, P({}, *REPOS)),
    ]
    # la charge : en garde, la pointe abaissée vers l'adversaire
    CHARGE = [
        (0, P({}, *REPOS)),
        (1, P({'torse': -2, 'tete': -2, 'cuisse_p': -10, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6,
               'sabre': lame(10, -30)}, bras('p', 70, 10, -2), bras('l', RL[0] - 16, RL[1] - 26, -2), y=1)),
    ]
    # le dash : la glissade basse, le sabre traîné derrière lui
    DASH = [
        (0, P({'torse': 4, 'cuisse_p': -6, 'tibia_p': 8, 'cuisse_l': 6, 'tibia_l': 4, 'sabre': lame(120, 214)},
              bras('p', 118, 120, 4), bras('l', RL[0] - 10, RL[1] - 10, 4), y=1, sx=1.03, sy=.97)),
        (.25, P({'torse': 12, 'tete': -5, 'cuisse_p': -30, 'tibia_p': 14, 'cuisse_l': 30, 'tibia_l': 12,
                 'sabre': lame(150, 220)}, bras('p', 150, 150, 12), bras('l', 40, 20, 12), rot=5, x=6, y=3)),
        (.6, P({'torse': 11, 'tete': -5, 'cuisse_p': -28, 'tibia_p': 14, 'cuisse_l': 28, 'tibia_l': 12,
                'sabre': lame(146, 218)}, bras('p', 146, 146, 11), bras('l', 38, 18, 11), rot=4, x=7, y=3)),
        (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
    ]
    # le recul : il recule d'un pas glissé, le sabre toujours dressé
    DASH_ARR = [
        (0, P({'torse': -3, 'cuisse_p': 6, 'cuisse_l': -4, 'tibia_l': 4}, bras('p', RP[0], RP[1] + 3, -3),
              bras('l', RL[0] - 16, RL[1] - 26, -3), y=1, sx=1.03, sy=.97)),
        (.3, P({'torse': -6, 'tete': 3, 'cuisse_p': 14, 'tibia_p': 6, 'cuisse_l': -12, 'tibia_l': 10, 'sabre': -4},
               bras('p', RP[0] - 4, RP[1] + 2, -6), bras('l', RL[0] - 30, RL[1] - 46, -6), rot=-4, x=-3, y=-1)),
        (1, P({'torse': -5, 'tete': 2, 'cuisse_p': 12, 'tibia_p': 5, 'cuisse_l': -10, 'tibia_l': 8, 'sabre': -3},
              bras('p', RP[0] - 3, RP[1] + 2, -5), bras('l', RL[0] - 26, RL[1] - 40, -5), rot=-3, x=-3)),
    ]

    def bras_course(s, corps):
        """En courant, le sabre reste dressé (le bras proche bouge à peine) ;
        le bras au bouclier balance."""
        return bras('p', RP[0] + 5 * s, RP[1] + 5 * s, corps * .3), bras('l', RL[0] - 22 * s, RL[1] - 30 * s, corps)
    ANIMS, TENIR = C.standard(bras, tenir=bras('l', 60, 0), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
                              lancer=LANCER, charge=CHARGE, tete_course=-3, dash_arriere=DASH_ARR,
                              bras_course=bras_course)
    vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH + DASH_ARR)
    for n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
        for _, q in ANIMS[n]['cles']:
            if id(q) in vus: continue
            vus.add(id(q))
            if n == 'attente_tenir': continue
            for k in ('x', 'y'):
                if k in q: q[k] = q[k] * 1.5
            if q.get('decal'): q['decal'] = {a: (u * 1.5, v * 1.5) for a, (u, v) in q['decal'].items()}
    ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 3.2
    ANIMS['lancer']['images'] = [0, .15, .32, .7]

    def disque_dans(nom):
        """Le disque de jeu est tenu dans la griffe, sous le bouclier."""
        return 'bras_l_avant', U((66.0, 74.0)), 2

    M.update(ANIMS=ANIMS, TENIR=TENIR, cache_permis=cache_permis, disque_dans=disque_dans, bras=bras, P=P,
             REPOS=REPOS, RL=RL, RP=RP,
             AU_SOL=[('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
                     ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')])
    return M
