# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE JINGLE BELLS HD — lue par le moteur hd_anim.py.
# Son dessin validé (hd_valides : jingle:64x80:contour, avec l'armure v2),
# découpé en pièces, ses poses clés, et la main qui tient le disque.
#
# Ses choix (29/09) : la cloche flotte comme en jeu (dessinée à part, avec son
# retard sur les mouvements), dash en charge de chevalier, le battant ne bouge
# pas, pas d'expression (la cloche n'a pas d'yeux). La cape a été RETIRÉE de
# son dessin (« elle sert à rien », hd_valides.corriger_jingle_v3).
import math, json

CLE = 'jingle:64x80:contour'
NOM_JS = 'JINGLE_HD'
SORTIE = 'jingle-hd-anim.donnees.js'
FLOTTANT = 'cloche'             # dessinée à part, en lévitation
VARIANTE_PIECE = 'torse'        # (pas d'expression : aucune variante)
VISAGES = {}
REDRESSER = {}

# les tons de trait (acier, cuir, bottes, écharpe) : on ne les étire pas
CONTOURS = set('EDCJXWwvTgkpO5')

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE. Il regarde vers la droite, de trois quarts : à gauche de
# l'image son bras PROCHE (gantelet posé sur le plastron), à droite le bras
# à la grande épaulière, poing à la hanche — c'est lui qui tient le disque.
# ---------------------------------------------------------------------------
def bras_g_haut(x, y): return x <= 18 and y <= 35

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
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


def completer(pieces, devant):
    idx = {p['nom']: i for i, p in enumerate(pieces)}
    """Ce que personne n'a dessiné parce que c'est caché au repos."""
    # Son flanc gauche, sous le bras : au repos, le gantelet et le coude le
    # cachent, et rien n'y est dessiné — dès que le bras bouge, on voyait à
    # travers lui, comme un trou dans l'armure. On y pose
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
#   pan + = le pan de l'écharpe part vers l'arrière (il vole)
#   bras_g : repos 104° (haut) et -7° (gantelet sur le plastron)
#   bras_d : repos 81° (haut) et 124° (gantelet à la hanche)
# Il est en armure : des gestes plus courts et plus lourds que Naruto.
# ---------------------------------------------------------------------------
def pan_vole(k, onde=0):
    """Le pan de l'écharpe qui vole : k = 0 (tombe) à 1 (loin derrière lui).
    """
    return {'pan': 40 * k + 8 * math.sin(onde + .8)}


# Les bras se règlent en angles À L'ÉCRAN (0° = vers l'avant, 90° = vers le
# bas) : bras() en tire les angles des pièces, bascule du corps comprise.
REPOS_BRAS = {'g': (104, -7), 'd': (81, 124)}


def bras(cote, haut, avant, corps):
    rh, ra = REPOS_BRAS[cote]
    a_h = haut - rh - corps
    return {'bras_%s_haut' % cote: a_h, 'bras_%s_avant' % cote: avant - ra - corps - a_h}


def course(phi, tenir=False):
    s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
    # le PAS LOURD d'armure : foulée plus courte, genoux qui plient à
    # l'appui, et tout le métal qui se tasse à chaque pas posé
    a_g, a_d = -20 * s, 20 * s
    t_g, t_d = 14 + 30 * max(0, c), 14 + 30 * max(0, -c)
    k = abs(s) ** 4
    rot = 4
    ang = {
        'cuisse_g': a_g, 'tibia_g': t_g, 'pied_g': -.8 * (rot + a_g + t_g),
        'cuisse_d': a_d, 'tibia_d': t_d, 'pied_d': -.8 * (rot + a_d + t_d),
        'torse': 5 + 3 * k,
        'bras_d_haut': -18 * s, 'bras_d_avant': 8 * s,
    }
    # le bras gauche quitte le plastron et balance : devant quand la jambe
    # droite est devant, avant-bras replié vers l'avant, tendu vers l'arrière
    ang.update(bras('g', 100 + 30 * s, 70 + 42 * s, rot + ang['torse']))
    ang.update(pan_vole(.55, 4 * math.pi * phi))
    pose = {'y': round(-1 + 3 * k), 'rot': rot, 'angles': ang, 'sx': 1 + .04 * k, 'sy': 1 - .04 * k}
    if tenir: pose['angles'].update(TENIR)
    return pose


# Le disque tenu : le gantelet remonte un peu devant la hanche.
TENIR = {'bras_d_haut': -14, 'bras_d_avant': -38}

# L'attente : il FAIT SONNER SA CLOCHE. Deux pichenettes du gantelet vers le
# haut, à chaque « ding » il se tasse puis rebondit sur la pointe des pieds.
def _ding(k, bras, **c):
    ang = dict(pan_vole(k, 1.6)); ang.update(bras)
    q = {'angles': ang}; q.update(c)
    return q


ATTENTE = [
    (0, {'angles': pan_vole(0, 0)}),
    (.14, _ding(.04, {'bras_g_haut': -40, 'bras_g_avant': -50, 'torse': -2}, y=-1, sy=1.03)),
    (.24, _ding(.06, {'bras_g_haut': -52, 'bras_g_avant': -80, 'torse': 2}, sx=1.05, sy=.95, decal={'torse': (0, 1)})),
    (.36, _ding(.04, {'bras_g_haut': -20, 'bras_g_avant': -30}, y=-1, sy=1.02)),
    (.48, _ding(.04, {'bras_g_haut': -40, 'bras_g_avant': -50, 'torse': -2}, y=-1, sy=1.03)),
    (.58, _ding(.06, {'bras_g_haut': -52, 'bras_g_avant': -80, 'torse': 2}, sx=1.05, sy=.95, decal={'torse': (0, 1)})),
    (.72, _ding(.02, {'bras_g_haut': -10, 'bras_g_avant': -14}, y=-1)),
    (.86, {'angles': pan_vole(0, 0)}),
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
        (0, {'angles': fusion(pan_vole(0), TENIR)}),
        (1, {'y': 2, 'rot': -3,
             'angles': fusion(pan_vole(.15, 1), bras('g', 30, 10, -10), {'torse': -7, 'bras_d_haut': -48, 'bras_d_avant': -70,
                                             'cuisse_g': -8, 'tibia_g': 14, 'pied_g': -6, 'cuisse_d': 10, 'tibia_d': 14, 'pied_d': -20})}),
    ], 'images': [0, .35, .7]},
    # le lancer : le bras à l'épaulière fouette vers l'avant, l'écharpe claque
    'lancer': {'type': 'progres', 'cles': [
        (0, {'rot': 7, 'x': 2,
             'angles': fusion(pan_vole(.5, 2), bras('g', 150, 170, 21), {'torse': 14, 'bras_d_haut': -95, 'bras_d_avant': -40,
                                            'cuisse_g': -20, 'tibia_g': 8, 'pied_g': 10, 'cuisse_d': 16, 'tibia_d': 20, 'pied_d': -18})}),
        (.4, {'rot': 5, 'x': 2,
              'angles': fusion(pan_vole(.35, 3), bras('g', 128, 115, 23), {'torse': 18, 'bras_d_haut': -40, 'bras_d_avant': -20,
                                              'cuisse_g': -16, 'tibia_g': 10, 'pied_g': 8, 'cuisse_d': 12, 'tibia_d': 16, 'pied_d': -14})}),
        (1, {'angles': pan_vole(0)}),
    ], 'images': [0, .2, .45, .75]},
    # le dash : une CHARGE DE CHEVALIER — épaule en avant, le gantelet proche
    # tendu devant lui comme un bouclier, l'autre bras en arrière, le pan
    # qui claque à l'horizontale.
    'dash': {'type': 'progres', 'cles': [
        (0, {'y': 2, 'sx': 1.06, 'sy': .94,
             'angles': fusion(pan_vole(.2), bras('g', 80, 20, 6), {'torse': 6})}),
        (.3, {'rot': 12, 'x': 3,
              'angles': fusion(pan_vole(1, 1), bras('g', 55, -55, 22), {'torse': 10,
                                            'bras_d_haut': 17, 'bras_d_avant': -13,
                                            'cuisse_g': -30, 'tibia_g': 26, 'pied_g': -4, 'cuisse_d': 30, 'tibia_d': 22, 'pied_d': -30})}),
        (1, {'rot': 11, 'x': 3,
             'angles': fusion(pan_vole(.9, 2.5), bras('g', 58, -50, 20), {'torse': 9,
                                              'bras_d_haut': 15, 'bras_d_avant': -12,
                                              'cuisse_g': -26, 'tibia_g': 22, 'pied_g': -4, 'cuisse_d': 26, 'tibia_d': 18, 'pied_d': -26})}),
    ], 'images': [0, .15, .3]},
    # le dash vers l'arrière : il recule en garde, le pan part vers l'avant
    'dash_arriere': {'type': 'progres', 'cles': [
        (0, {'y': 2, 'sx': 1.05, 'sy': .95}),
        (.3, {'rot': -8, 'x': -2,
              'angles': fusion(pan_vole(-.45, 1), bras('g', 60, -25, -14), {'torse': -6,
                                               'bras_d_haut': -30, 'bras_d_avant': -30,
                                               'cuisse_g': -24, 'tibia_g': 10, 'cuisse_d': 8, 'tibia_d': 24})}),
        (1, {'rot': -6, 'x': -2,
             'angles': fusion(pan_vole(-.35, 2), bras('g', 62, -20, -11), {'torse': -5,
                                              'bras_d_haut': -26, 'bras_d_avant': -26,
                                              'cuisse_g': -20, 'tibia_g': 10, 'cuisse_d': 6, 'tibia_d': 20})}),
    ], 'images': [0, .15, .3]},
    # le plongeon : bras tendus vers le disque, le pan qui suit
    'plongeon': {'type': 'progres', 'cles': [
        (0, {'rot': 26, 'y': -3, 'x': 2,
             'angles': fusion(pan_vole(.6), {'torse': 6, 'bras_d_haut': -120, 'bras_d_avant': -30,
                                         'bras_g_haut': -130, 'bras_g_avant': 90,
                                         'cuisse_g': 10, 'tibia_g': 30, 'cuisse_d': 28, 'tibia_d': 20})}),
        (.5, {'rot': 70, 'y': 4, 'x': 8,
              'angles': fusion(pan_vole(.9, 1), {'torse': 3, 'bras_d_haut': -151, 'bras_d_avant': -43,
                                             'bras_g_haut': -169, 'bras_g_avant': 111,
                                             'cuisse_g': -4, 'tibia_g': 12, 'pied_g': 20, 'cuisse_d': 10, 'tibia_d': 10, 'pied_d': 20})}),
        (1, {'rot': 86, 'y': 18, 'x': 8,
             'angles': fusion(pan_vole(.5, 2), {'torse': 2, 'bras_d_haut': -151, 'bras_d_avant': -43,
                                            'bras_g_haut': -169, 'bras_g_avant': 111,
                                            'cuisse_g': -6, 'tibia_g': 22, 'pied_g': 20, 'cuisse_d': 6, 'tibia_d': 18, 'pied_d': 20})}),
    ], 'images': [0, .25, .5, .8]},
    'a_terre': {'type': 'progres', 'cles': [
        (0, {'rot': 90, 'y': 20, 'x': 8,
             'angles': fusion(pan_vole(.2), {'bras_d_haut': -151, 'bras_d_avant': -43, 'bras_g_haut': -169, 'bras_g_avant': 111,
                                         'cuisse_g': -8, 'tibia_g': 18, 'pied_g': 20, 'cuisse_d': 4, 'tibia_d': 16, 'pied_d': 20})}),
        (.7, {'rot': 86, 'y': 19, 'x': 8,
              'angles': fusion(pan_vole(.1, 1), {'bras_d_haut': -120, 'bras_d_avant': -30, 'bras_g_haut': -140, 'bras_g_avant': 90,
                                             'cuisse_g': -2, 'tibia_g': 40, 'pied_g': 10, 'cuisse_d': 10, 'tibia_d': 36, 'pied_d': 10})}),
        (1, {'rot': 38, 'y': 8, 'x': 4,
             'angles': fusion(pan_vole(.1), {'torse': 8, 'cuisse_g': -18, 'tibia_g': 48, 'cuisse_d': 18, 'tibia_d': 56,
                                         'bras_g_haut': -50, 'bras_d_haut': -20})}),
    ], 'images': [0, .4, .75]},
    # sonné : il tangue sur ses jambes, les bras ballants
    'etourdi': {'type': 'boucle', 'duree': 1.0, 'cles': [
        (0, {'x': -1,
             'angles': fusion(pan_vole(.05, 0), {'torse': -6, 'bras_g_haut': 24, 'bras_g_avant': 60, 'bras_d_haut': 10, 'bras_d_avant': -20,
                                             'tibia_g': 8, 'tibia_d': 4})}),
        (.5, {'x': 1,
              'angles': fusion(pan_vole(.05, 3), {'torse': 6, 'bras_g_haut': 14, 'bras_g_avant': 50, 'bras_d_haut': 2, 'bras_d_avant': -12,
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
