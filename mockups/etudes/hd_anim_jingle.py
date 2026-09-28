# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE JINGLE BELLS HD — lue par le moteur hd_anim.py.
# Son dessin validé (hd_valides : jingle:64x80:contour, avec l'armure v2),
# découpé en pièces, ses poses clés, et la main qui tient le disque.
#
# Ses choix (29/09) : la cloche flotte comme en jeu (dessinée à part, avec son
# retard sur les mouvements), la cape vole derrière lui, dash en charge de
# chevalier, le battant ne bouge pas, pas d'expression (la cloche n'a pas
# d'yeux).
import math, json

CLE = 'jingle:64x80:contour'
NOM_JS = 'JINGLE_HD'
SORTIE = 'jingle-hd-anim.donnees.js'
FLOTTANT = 'cloche'             # dessinée à part, en lévitation
VARIANTE_PIECE = 'torse'        # (pas d'expression : aucune variante)
VISAGES = {}
REDRESSER = {}

# les tons de trait (cape, acier, cuir, bottes, écharpe) : on ne les étire pas
CONTOURS = set('EDCJXWwvTgkpO5')

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE. Il regarde vers la droite, de trois quarts : à gauche de
# l'image son bras PROCHE (gantelet posé sur le plastron), à droite le bras
# à la grande épaulière, poing à la hanche — c'est lui qui tient le disque.
# La cape : UNE seule cape (« pas deux petites capes », 29/09), en deux
# morceaux — le haut et le bas, pour onduler — qui bougent d'un seul tenant.
# ---------------------------------------------------------------------------
def bras_g_haut(x, y): return x <= 18 and y <= 35

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('cape_bas',      'cape_haut',    (31.0, 46.0),  'Cape',   lambda x, y: y >= 46),
    ('cape_haut',     'torse',        (31.0, 28.0),  'Cape',   lambda x, y: y <= 45),
    ('cuisse_d',      'bassin',       (39.0, 47.0),  'Jambes', lambda x, y: x >= 31),
    ('tibia_d',       'cuisse_d',     (40.5, 63.0),  'Pieds',  lambda x, y: x >= 32 and y <= 72),
    ('pied_d',        'tibia_d',      (41.0, 73.0),  'Pieds',  lambda x, y: x >= 32 and y >= 73),
    ('cuisse_g',      'bassin',       (24.0, 47.0),  'Jambes', lambda x, y: x < 31),
    ('tibia_g',       'cuisse_g',     (22.5, 63.0),  'Pieds',  lambda x, y: x < 32 and y <= 72),
    ('pied_g',        'tibia_g',      (23.0, 73.0),  'Pieds',  lambda x, y: x < 32 and y >= 73),
    ('torse',         'bassin',       (31.0, 46.5),  'Torse',  lambda x, y: y <= 46),
    ('pan',           'torse',        (28.0, 46.0),  'Torse',  lambda x, y: y >= 47),
    ('bras_d_haut',   'torse',        (41.5, 29.0),  'Bras',   lambda x, y: x >= 32 and y <= 41),
    ('bras_d_avant',  'bras_d_haut',  (43.5, 41.5),  'Bras',   lambda x, y: x >= 32 and y >= 42),
    ('bras_g_haut',   'torse',        (17.0, 30.0),  'Bras',   lambda x, y: x < 32 and bras_g_haut(x, y)),
    ('bras_g_avant',  'bras_g_haut',  (15.5, 36.0),  'Bras',   lambda x, y: x < 32 and not bras_g_haut(x, y)),
    ('echarpe',       'torse',        (31.0, 24.0),  'Echarpe', lambda x, y: True),
    ('cloche',        'torse',        (31.0, 21.0),  'Cloche', lambda x, y: True),
]
RACINE = ('bassin', (31.0, 47.0))


def tissu(x, y):
    """L'intérieur de la cape, dans l'ombre de son dos : rouge sombre, des plis
    verticaux (un clair, un creux) tous les 6 pixels."""
    return 'BCCDCC'[(x + (y // 9)) % 6] if y > 29 else 'D'


def completer(pieces, devant):
    """Le dos de la cape. Il n'a jamais été dessiné : au repos, son corps le
    cache. Quand elle vole, c'est lui qu'on voit — sans lui, la cape s'ouvrait
    en deux pans. On le peint seulement là où il reste caché au repos : le
    dessin ne change pas d'un pixel."""
    idx = {p['nom']: i for i, p in enumerate(pieces)}
    haut, bas = pieces[idx['cape_haut']], pieces[idx['cape_bas']]
    cape = dict(haut['px']); cape.update(bas['px'])
    rang = max(idx['cape_haut'], idx['cape_bas'])
    for y in range(28, 70):
        xs = [x for (x, yy) in cape if yy == y]
        for x in range(min(xs + [18]), max(xs + [45]) + 1):
            if (x, y) in cape: continue
            if devant.get((x, y), -1) <= rang: continue      # vide ou visible au repos : on n'y touche pas
            (haut if y <= 45 else bas)['px'][(x, y)] = tissu(x, y)
    # Son flanc gauche, sous le bras : au repos, le gantelet et le coude le
    # cachent, et rien n'y est dessiné — dès que le bras bouge, on voyait le
    # dos de la cape à travers lui, comme un trou dans l'armure. On y pose
    # les plaques du flanc, dans l'ombre, bordées d'un trait sombre.
    torse = pieces[idx['torse']]
    # Le trait sombre au bord du plastron (x 23, lignes 30-32) est peint dans
    # SON calque Bras : il suivait le gantelet et faisait une tache sur la
    # poitrine. Il appartient au plastron.
    avant = pieces[idx['bras_g_avant']]
    for xy in [(23, 30), (23, 31), (23, 32)]:
        if xy in avant['px']: torse['px'][xy] = avant['px'].pop(xy)
    for y in range(34, 43):
        xs = sorted(x for (x, yy) in torse['px'] if yy == y)
        for x in range(19, xs[0]):
            if (x, y) in torse['px'] or devant.get((x, y), -1) <= idx['torse']: continue
            torse['px'][(x, y)] = 'J' if x == 19 else 'I' if x <= 21 else 'H'

# ---------------------------------------------------------------------------
# LES POSES. Mêmes repères que Naruto (sens horaire à l'écran) :
#   torse + = penché en avant ; cuisse + = jambe vers l'arrière ; tibia + = genou plié
#   cape_*_haut / cape_*_bas + = le pan part vers l'arrière (il vole) ; pan + = idem
#   bras_g : repos 104° (haut) et -7° (gantelet sur le plastron)
#   bras_d : repos 81° (haut) et 124° (gantelet à la hanche)
# Il est en armure : des gestes plus courts et plus lourds que Naruto.
# ---------------------------------------------------------------------------
def cape(k, onde=0):
    """La cape qui vole : k = 0 (tombe) à 1 (loin derrière lui) ; elle ondule."""
    return {'cape_haut': 32 * k + 2 * math.sin(onde), 'cape_bas': 20 * k + 5 * math.sin(onde + 1.1),
            'pan': 40 * k + 8 * math.sin(onde + .8)}


# Les bras se règlent en angles À L'ÉCRAN (0° = vers l'avant, 90° = vers le
# bas) : bras() en tire les angles des pièces, bascule du corps comprise.
REPOS_BRAS = {'g': (104, -7), 'd': (81, 124)}


def bras(cote, haut, avant, corps):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    return {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}


def course(phi, tenir=False):
    s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
    a_g, a_d = -24 * s, 24 * s
    t_g, t_d = 8 + 40 * max(0, c), 8 + 40 * max(0, -c)
    rot = 5
    ang = {
        'cuisse_g': a_g, 'tibia_g': t_g, 'pied_g': -.8 * (rot + a_g + t_g),
        'cuisse_d': a_d, 'tibia_d': t_d, 'pied_d': -.8 * (rot + a_d + t_d),
        'torse': 4 + 2 * math.cos(4 * math.pi * phi),
        'bras_d_haut': -18 * s, 'bras_d_avant': 8 * s,
    }
    # le bras gauche quitte le plastron et balance : devant quand la jambe
    # droite est devant, avant-bras replié vers l'avant, tendu vers l'arrière
    ang.update(bras('g', 100 + 30 * s, 70 + 42 * s, rot + ang['torse']))
    ang.update(cape(.55, 4 * math.pi * phi))
    pose = {'y': 2 * abs(s) - 1, 'rot': rot, 'angles': ang}
    if tenir: pose['angles'].update(TENIR)
    return pose


# Le disque tenu : le gantelet remonte un peu devant la hanche.
TENIR = {'bras_d_haut': -14, 'bras_d_avant': -38}

ATTENTE = [
    (0, {'angles': cape(0, 0)}),
    (.5, {'decal': {'torse': (0, 1)},
          'angles': dict(cape(.04, 1.6), bras_g_haut=4, bras_g_avant=-8, bras_d_haut=-3)}),
]


def avec_tenir(cles):
    out = []
    for t, pose in cles:
        q = json.loads(json.dumps(pose)); q.setdefault('angles', {})
        for k, v in TENIR.items(): q['angles'][k] = q['angles'].get(k, 0) * .3 + v
        out.append((t, q))
    return out


def fusion(*dicts):
    o = {}
    for d in dicts: o.update(d)
    return o


ANIMS = {
    'attente': {'type': 'boucle', 'duree': 2.4, 'cles': ATTENTE, 'images': 6},
    'attente_tenir': {'type': 'boucle', 'duree': 2.4, 'cles': avec_tenir(ATTENTE), 'images': 6},
    'course': {'type': 'foulee', 'cles': [(i / 16, course(i / 16)) for i in range(16)], 'images': 8},
    'course_tenir': {'type': 'foulee', 'cles': [(i / 16, course(i / 16, True)) for i in range(16)], 'images': 8},
    # la charge : il se campe, le gantelet arme le disque à hauteur d'épaule
    'charge': {'type': 'progres', 'cles': [
        (0, {'angles': fusion(cape(0), TENIR)}),
        (1, {'y': 2, 'rot': -3,
             'angles': fusion(cape(.15, 1), bras('g', 30, 10, -10), {'torse': -7, 'bras_d_haut': -48, 'bras_d_avant': -70,
                                             'cuisse_g': -8, 'tibia_g': 14, 'pied_g': -6, 'cuisse_d': 10, 'tibia_d': 14, 'pied_d': -20})}),
    ], 'images': [0, .35, .7]},
    # le lancer : le bras à l'épaulière fouette vers l'avant, la cape claque
    'lancer': {'type': 'progres', 'cles': [
        (0, {'rot': 7, 'x': 2,
             'angles': fusion(cape(.5, 2), bras('g', 150, 170, 21), {'torse': 14, 'bras_d_haut': -95, 'bras_d_avant': -40,
                                            'cuisse_g': -20, 'tibia_g': 8, 'pied_g': 10, 'cuisse_d': 16, 'tibia_d': 20, 'pied_d': -18})}),
        (.4, {'rot': 5, 'x': 2,
              'angles': fusion(cape(.35, 3), bras('g', 128, 115, 23), {'torse': 18, 'bras_d_haut': -40, 'bras_d_avant': -20,
                                              'cuisse_g': -16, 'tibia_g': 10, 'pied_g': 8, 'cuisse_d': 12, 'tibia_d': 16, 'pied_d': -14})}),
        (1, {'angles': cape(0)}),
    ], 'images': [0, .2, .45, .75]},
    # le dash : une CHARGE DE CHEVALIER — épaule en avant, le gantelet proche
    # tendu devant lui comme un bouclier, l'autre bras en arrière, la cape
    # qui claque à l'horizontale.
    'dash': {'type': 'progres', 'cles': [
        (0, {'y': 2, 'sx': 1.06, 'sy': .94,
             'angles': fusion(cape(.2), bras('g', 80, 20, 6), {'torse': 6})}),
        (.3, {'rot': 12, 'x': 3,
              'angles': fusion(cape(1, 1), bras('g', 55, -55, 22), {'torse': 10,
                                            'bras_d_haut': 17, 'bras_d_avant': -13,
                                            'cuisse_g': -30, 'tibia_g': 26, 'pied_g': -4, 'cuisse_d': 30, 'tibia_d': 22, 'pied_d': -30})}),
        (1, {'rot': 11, 'x': 3,
             'angles': fusion(cape(.9, 2.5), bras('g', 58, -50, 20), {'torse': 9,
                                              'bras_d_haut': 15, 'bras_d_avant': -12,
                                              'cuisse_g': -26, 'tibia_g': 22, 'pied_g': -4, 'cuisse_d': 26, 'tibia_d': 18, 'pied_d': -26})}),
    ], 'images': [0, .15, .3]},
    # le dash vers l'arrière : il recule en garde, la cape part vers l'avant
    'dash_arriere': {'type': 'progres', 'cles': [
        (0, {'y': 2, 'sx': 1.05, 'sy': .95}),
        (.3, {'rot': -8, 'x': -2,
              'angles': fusion(cape(-.45, 1), bras('g', 60, -25, -14), {'torse': -6,
                                               'bras_d_haut': -30, 'bras_d_avant': -30,
                                               'cuisse_g': -24, 'tibia_g': 10, 'cuisse_d': 8, 'tibia_d': 24})}),
        (1, {'rot': -6, 'x': -2,
             'angles': fusion(cape(-.35, 2), bras('g', 62, -20, -11), {'torse': -5,
                                              'bras_d_haut': -26, 'bras_d_avant': -26,
                                              'cuisse_g': -20, 'tibia_g': 10, 'cuisse_d': 6, 'tibia_d': 20})}),
    ], 'images': [0, .15, .3]},
    # le plongeon : bras tendus vers le disque, la cape qui suit
    'plongeon': {'type': 'progres', 'cles': [
        (0, {'rot': 26, 'y': -3, 'x': 2,
             'angles': fusion(cape(.6), {'torse': 6, 'bras_d_haut': -120, 'bras_d_avant': -30,
                                         'bras_g_haut': -130, 'bras_g_avant': 90,
                                         'cuisse_g': 10, 'tibia_g': 30, 'cuisse_d': 28, 'tibia_d': 20})}),
        (.5, {'rot': 70, 'y': 4, 'x': 8,
              'angles': fusion(cape(.9, 1), {'torse': 3, 'bras_d_haut': -151, 'bras_d_avant': -43,
                                             'bras_g_haut': -169, 'bras_g_avant': 111,
                                             'cuisse_g': -4, 'tibia_g': 12, 'pied_g': 20, 'cuisse_d': 10, 'tibia_d': 10, 'pied_d': 20})}),
        (1, {'rot': 86, 'y': 18, 'x': 8,
             'angles': fusion(cape(.5, 2), {'torse': 2, 'bras_d_haut': -151, 'bras_d_avant': -43,
                                            'bras_g_haut': -169, 'bras_g_avant': 111,
                                            'cuisse_g': -6, 'tibia_g': 22, 'pied_g': 20, 'cuisse_d': 6, 'tibia_d': 18, 'pied_d': 20})}),
    ], 'images': [0, .25, .5, .8]},
    'a_terre': {'type': 'progres', 'cles': [
        (0, {'rot': 90, 'y': 20, 'x': 8,
             'angles': fusion(cape(.2), {'bras_d_haut': -151, 'bras_d_avant': -43, 'bras_g_haut': -169, 'bras_g_avant': 111,
                                         'cuisse_g': -8, 'tibia_g': 18, 'pied_g': 20, 'cuisse_d': 4, 'tibia_d': 16, 'pied_d': 20})}),
        (.7, {'rot': 86, 'y': 19, 'x': 8,
              'angles': fusion(cape(.1, 1), {'bras_d_haut': -120, 'bras_d_avant': -30, 'bras_g_haut': -140, 'bras_g_avant': 90,
                                             'cuisse_g': -2, 'tibia_g': 40, 'pied_g': 10, 'cuisse_d': 10, 'tibia_d': 36, 'pied_d': 10})}),
        (1, {'rot': 38, 'y': 8, 'x': 4,
             'angles': fusion(cape(.1), {'torse': 8, 'cuisse_g': -18, 'tibia_g': 48, 'cuisse_d': 18, 'tibia_d': 56,
                                         'bras_g_haut': -50, 'bras_d_haut': -20})}),
    ], 'images': [0, .4, .75]},
    # sonné : il tangue sur ses jambes, les bras ballants
    'etourdi': {'type': 'boucle', 'duree': 1.0, 'cles': [
        (0, {'x': -1,
             'angles': fusion(cape(.05, 0), {'torse': -6, 'bras_g_haut': 24, 'bras_g_avant': 60, 'bras_d_haut': 10, 'bras_d_avant': -20,
                                             'tibia_g': 8, 'tibia_d': 4})}),
        (.5, {'x': 1,
              'angles': fusion(cape(.05, 3), {'torse': 6, 'bras_g_haut': 14, 'bras_g_avant': 50, 'bras_d_haut': 2, 'bras_d_avant': -12,
                                              'tibia_g': 4, 'tibia_d': 10})}),
    ], 'images': 6},
}

# ---------------------------------------------------------------------------
# Le disque : dans le gantelet de l'épaulière, un peu devant, quelle que soit
# la pose (au dash aussi : ce bras-là reste derrière, le disque avec lui).
# ---------------------------------------------------------------------------
POING = (40.5, 46.0)   # le milieu du gantelet, au repos (pièce bras_d_avant)


def disque_dans(nom):
    return 'bras_d_avant', POING, 5
