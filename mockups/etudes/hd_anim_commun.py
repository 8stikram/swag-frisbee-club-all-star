# -*- coding: utf-8 -*-
# LES ANIMATIONS DE BASE, COMMUNES À TOUT LE ROSTER HD — le 08/10/2026, « fais
# les tous » : 2Hollis, Sora, Isaac, Cyberleek, Chopper, Yoshi et Flowser-Two
# s'animent d'un coup. Les fiches de Leon et du Gardien avaient les mêmes
# poses, recopiées ; elles sont ici une fois pour toutes, réglées par perso :
#   - ses bras au repos (REPOS_BRAS, en angles À L'ÉCRAN : 0° = devant, 90° =
#     en bas), dont on tire les angles des pièces ;
#   - l'ampleur de ses jambes (courtes chez Isaac, Yoshi, Sora) ;
#   - ce qui reste vivant chez lui (une queue, des feuilles, des larmes) ;
#   - son DASH, qui est son geste signature : chaque fiche le donne.
# Un bras ou une jambe d'un seul tenant (Isaac, Yoshi) : les angles des pièces
# absentes (avant-bras, tibia) sont simplement ignorés par le moteur.
import math, json


def angle(a, b):
    """L'angle à l'écran de a vers b (0° = devant, 90° = en bas)."""
    return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))


def repos_bras(epaule, coude, main):
    return angle(epaule, coude), angle(coude, main)


def outil_bras(REPOS_BRAS, dos=None):
    """bras(cote, haut, avant, corps) : les angles des pièces pour que le
    haut du bras pointe vers `haut` et l'avant-bras vers `avant`, à l'écran,
    le corps étant basculé de `corps` degrés. `dos` : des pièces peintes qui
    suivent le haut d'un bras (le haut du bras lointain caché derrière le buste)."""
    def bras(cote, haut, avant=None, corps=0):
        rh, ra = REPOS_BRAS[cote]
        if avant is None: avant = haut + (ra - rh)
        a_h = haut - rh - corps
        q = {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}
        for n in (dos or {}).get(cote, ()): q[n] = a_h
        return q
    return bras


def pose(*morceaux, **champs):
    q = {'angles': {}}
    for m in morceaux: q['angles'].update(m)
    q.update(champs)
    return q


def copie(q): return json.loads(json.dumps(q))


def standard(bras, tenir=None, jambes=1.0, vivant=None, dash=None, course_rot=6, attente=None, tete_course=0,
             dash_arriere=None, lancer=None, charge=None, bras_course=None):
    """Les animations du jeu (mêmes noms que les autres fiches), réglées par perso.
    jambes : l'ampleur des foulées et des fentes (1 = Leon) ;
    vivant(nom, t) : des angles en plus (une queue qui remue…), ajoutés à chaque pose clé ;
    dash : les poses clés du dash (son geste signature) ; sinon un sprint en fente ;
    bras_course(s, corps) : les deux bras en courant (s : le balancier, -1..1),
    quand le balancier de Leon ne lui va pas (un bras levé, un bras devant le ventre)."""
    J = jambes
    TENIR = tenir if tenir is not None else bras('l', 76, 12)

    def course(phi, tenir=False):
        s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
        rot, torse = course_rot, 5 + 2 * math.cos(4 * math.pi * phi)
        a_p, a_l = -26 * J * s, 26 * J * s
        t_p, t_l = J * (8 + 50 * max(0, c)), J * (8 + 50 * max(0, -c))
        q = {'cuisse_p': a_p, 'tibia_p': t_p, 'pied_p': -.8 * (rot + a_p + t_p),
             'cuisse_l': a_l, 'tibia_l': t_l, 'pied_l': -.8 * (rot + a_l + t_l), 'torse': torse,
             'tete': tete_course}
        corps = rot + torse
        if bras_course: bp, bl = bras_course(s, corps)
        else: bp, bl = bras('p', 95 + 36 * s, 62 + 46 * s, corps), bras('l', 95 - 36 * s, 62 - 46 * s, corps)
        return pose(q, bp, TENIR if tenir else bl, rot=rot, y=2 * abs(s) - 1)

    ATTENTE = attente or [
        (0, pose({})),
        (.25, pose({'tete': 1}, decal={'torse': (0, 1)})),
        (.5, pose({'tete': 2}, decal={'torse': (0, 1)})),
        (.75, pose({'tete': 1})),
    ]

    def avec_tenir(cles):
        out = []
        for t, q in cles:
            q = copie(q); q['angles'].update(TENIR)
            out.append((t, q))
        return out

    jf = lambda d: {k: v * J if k.startswith(('cuisse', 'tibia', 'pied')) else v for k, v in d.items()}
    ANIMS = {
        'attente': {'type': 'boucle', 'duree': 2.2, 'cles': ATTENTE, 'images': 8},
        'attente_tenir': {'type': 'boucle', 'duree': 2.2, 'cles': avec_tenir(ATTENTE), 'images': 8},
        'course': {'type': 'foulee', 'cles': [(i / 16, course(i / 16)) for i in range(16)], 'images': 8},
        'course_tenir': {'type': 'foulee', 'cles': [(i / 16, course(i / 16, True)) for i in range(16)], 'images': 8},
        # la charge : il se campe, le disque armé derrière, l'autre bras en balancier
        'charge': {'type': 'progres', 'cles': charge or [
            (0, pose(TENIR)),
            (1, pose(jf({'torse': -6, 'cuisse_p': -12, 'tibia_p': 14, 'pied_p': -2, 'cuisse_l': 10, 'tibia_l': 12, 'pied_l': -22}),
                     bras('l', 25, -12, -9), bras('p', 132, 112, -9), rot=-3, y=2)),
        ], 'images': [0, .35, .7]},
        # le lancer : le bras fouette vers l'avant, le corps suit
        'lancer': {'type': 'progres', 'cles': lancer or [
            (0, pose(jf({'torse': 14, 'cuisse_p': -22, 'tibia_p': 8, 'pied_p': 14, 'cuisse_l': 18, 'tibia_l': 20, 'pied_l': -30}),
                     bras('l', -35, -25, 22), bras('p', 150, 160, 22), rot=8, x=2)),
            (.4, pose(jf({'torse': 20, 'cuisse_p': -18, 'tibia_p': 10, 'pied_p': 10, 'cuisse_l': 14, 'tibia_l': 18, 'pied_l': -24}),
                      bras('l', 45, 70, 26), bras('p', 130, 120, 26), rot=6, x=2)),
            (1, pose({})),
        ], 'images': [0, .2, .45, .75]},
        'dash': {'type': 'progres', 'cles': dash or [
            (0, pose({'torse': 6}, bras('l', 60, 10, 6), bras('p', 120, 110, 6), y=2, sx=1.06, sy=.94)),
            (.3, pose(jf({'torse': 8, 'cuisse_p': -38, 'tibia_p': 45, 'pied_p': -10, 'cuisse_l': 32, 'tibia_l': 20, 'pied_l': -40}),
                      bras('l', 30, -35, 22), bras('p', 150, 118, 22), rot=14, x=2)),
            (1, pose(jf({'torse': 7, 'cuisse_p': -34, 'tibia_p': 40, 'pied_p': -8, 'cuisse_l': 28, 'tibia_l': 18, 'pied_l': -36}),
                     bras('l', 34, -30, 19), bras('p', 146, 115, 19), rot=12, x=2)),
        ], 'images': [0, .15, .3] if not dash else [t for t, _ in dash]},
        # le dash vers l'arrière : il recule en garde
        'dash_arriere': {'type': 'progres', 'cles': dash_arriere or [
            (0, pose({}, y=2, sx=1.05, sy=.95)),
            (.3, pose(jf({'torse': -6, 'cuisse_p': -24, 'tibia_p': 8, 'pied_p': 20, 'cuisse_l': 10, 'tibia_l': 24, 'pied_l': -20}),
                      bras('p', 60, -20, -14), bras('l', 50, -30, -14), rot=-8, x=-2)),
            (1, pose(jf({'torse': -5, 'cuisse_p': -20, 'tibia_p': 8, 'pied_p': 16, 'cuisse_l': 8, 'tibia_l': 20, 'pied_l': -16}),
                     bras('p', 64, -16, -11), bras('l', 54, -26, -11), rot=-6, x=-2)),
        ], 'images': [0, .15, .3]},
        # le plongeon : bras tendus vers le disque
        'plongeon': {'type': 'progres', 'cles': [
            (0, pose(jf({'torse': 6, 'cuisse_p': 10, 'tibia_p': 30, 'cuisse_l': 28, 'tibia_l': 20}),
                     bras('p', 20, 15, 34), bras('l', 15, 10, 34), rot=28, y=-3, x=2)),
            (.5, pose(jf({'torse': 3, 'cuisse_p': -4, 'tibia_p': 12, 'pied_p': 20, 'cuisse_l': 10, 'tibia_l': 10, 'pied_l': 20}),
                      bras('p', 8, 5, 75), bras('l', 2, 0, 75), rot=72, y=4, x=8)),
            (1, pose(jf({'torse': 2, 'cuisse_p': -6, 'tibia_p': 22, 'pied_p': 20, 'cuisse_l': 6, 'tibia_l': 18, 'pied_l': 20}),
                     bras('p', 8, 5, 88), bras('l', 2, 0, 88), rot=86, y=18, x=8)),
        ], 'images': [0, .25, .5, .8]},
        'a_terre': {'type': 'progres', 'cles': [
            (0, pose(jf({'cuisse_p': -8, 'tibia_p': 18, 'pied_p': 20, 'cuisse_l': 4, 'tibia_l': 16, 'pied_l': 20}),
                     bras('p', 8, 5, 90), bras('l', 2, 0, 90), rot=90, y=20, x=8)),
            (.7, pose(jf({'cuisse_p': -2, 'tibia_p': 40, 'pied_p': 10, 'cuisse_l': 10, 'tibia_l': 36, 'pied_l': 10}),
                      bras('p', 40, 20, 86), bras('l', 30, 10, 86), rot=86, y=19, x=8)),
            (1, pose(jf({'torse': 8, 'cuisse_p': -18, 'tibia_p': 48, 'cuisse_l': 18, 'tibia_l': 56}),
                     bras('p', 80, 60, 46), bras('l', 70, 50, 46), rot=38, y=8, x=4)),
        ], 'images': [0, .4, .75]},
        # sonné : il tangue, les bras ballants
        'etourdi': {'type': 'boucle', 'duree': 1.0, 'cles': [
            (0, pose(jf({'torse': -6, 'tibia_p': 8, 'tibia_l': 4}), bras('p', 112, 100, -6), bras('l', 80, 96, -6), x=-1,
                     decal={'tete': (-1, 0)})),
            (.5, pose(jf({'torse': 6, 'tibia_p': 4, 'tibia_l': 10}), bras('p', 100, 92, 6), bras('l', 68, 88, 6), x=1,
                      decal={'tete': (1, 1)})),
        ], 'images': 6},
    }
    # ce qui reste vivant chez lui, ajouté à chaque pose clé (sans écraser ce
    # que la pose règle déjà)
    if vivant:
        for nom, a in ANIMS.items():
            for t, q in a['cles']:
                for k, v in vivant(nom, t).items():
                    if k not in q['angles']: q['angles'][k] = v
    return ANIMS, TENIR


def borner(ANIMS, REPOS_BRAS, cote, lo, hi):
    """Garde un bras, à l'écran, entre lo et hi degrés dans toutes les poses
    (un bras lointain dessiné devant le ventre ne doit pas le balayer)."""
    rh, ra = REPOS_BRAS[cote]
    nh, na = 'bras_%s_haut' % cote, 'bras_%s_avant' % cote
    for a in ANIMS.values():
        for _, q in a['cles']:
            g = q['angles']
            if nh not in g: continue
            corps = q.get('rot', 0) + g.get('torse', 0)
            ecran = g[nh] + rh + corps
            borne = min(hi, max(lo, ecran))
            if borne != ecran:
                d = borne - ecran
                g[nh] += d
                if na in g: g[na] -= d          # l'avant-bras garde son orientation à l'écran


def contours(pal, seuil=58):
    """Les lettres de trait : les plus sombres de la palette."""
    lum = lambda h: .299 * int(h[1:3], 16) + .587 * int(h[3:5], 16) + .114 * int(h[5:7], 16)
    return {l for l, h in pal.items() if lum(h) < seuil}


def peindre_dessous(pieces, devant, nom, zone, couleur):
    """Peint, dans la pièce `nom`, les pixels de `zone(x, y)` qu'une pièce
    posée devant elle cache au repos (son dessin ne change pas d'un pixel) :
    ce qu'on découvre quand un bras bouge. couleur(x, y) donne la lettre."""
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    i = rang[nom]
    px = pieces[i]['px']
    for y in range(80):
        for x in range(64):
            if (x, y) in px or devant.get((x, y), -1) <= i or not zone(x, y): continue
            l = couleur(x, y)
            if l: px[(x, y)] = l
