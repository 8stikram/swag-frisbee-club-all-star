# -*- coding: utf-8 -*-
# RYLO ZORGETA HD — PROPOSITION B « le chevalier de l'ombre » (18/12/2026).
# Chapitre 9, le SECOND de l'Hydre d'Umbra, le bras droit du capitaine
# (salle : juste avant lui). APERÇU SEULEMENT : pas enregistré dans
# persos-hd.js, pas exporté. Création originale en parodie (aucun logo). Ici
# le CHEVALIER DÉCHU et le GARÇON DES TÉNÈBRES passent devant :
#   - le CHEVALIER DÉCHU : la grande CAPE NOIRE à CAPUCHE, la tunique noire
#     matelassée, la CICATRICE en travers du visage, le SABRE LASER ROUGE
#     INSTABLE à garde en croix tenu pointe en bas, qui crépite ;
#   - le GARÇON DES TÉNÈBRES : les cheveux ARGENTÉS mi-longs qui s'échappent
#     de la capuche, le BANDEAU noir des yeux glissé en biais sur un œil, le
#     PORTAIL DES TÉNÈBRES qui tourne dans sa main ouverte ;
#   - le PRINCE GUERRIER : les ÉPAULIÈRES blanches en ailes posées sur la
#     cape, les gants et les bottes blancs à bout doré, le regard d'orgueil ;
#   - le SABREUR AUX TROIS LAMES : un sabre DANS LA BOUCHE, le BANDEAU VERT
#     noué au bras, le HARAMAKI vert sous la ceinture, la troisième poignée
#     pendue à la hanche.
# Parti pris : silhouette en TRIANGLE, toute en cape, la tête encapuchonnée ;
# palette noire et violette d'Umbra, l'argent des cheveux, le blanc des
# épaulières, le rouge des lames et le vert en touches.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (l'œil d'or cerclé de rouge, le mépris) et
# « rage » (l'œil écarquillé, les dents serrées sur la lame, les veines).
# Ses gestes (à lui) :
#   - à l'attente il RESPIRE fort, la lame basse qui tremble et crépite, le
#     portail qui pulse dans sa main ;
#   - le lancer : il OUVRE UN PORTAIL, la main ramenée puis jetée paume en
#     avant, la lame balayée derrière ;
#   - la charge : il DRESSE la lame droit devant son visage, le portail
#     derrière lui ;
#   - le dash : il GLISSE dans le couloir des ténèbres, penché, la cape
#     gonflée, la lame traînée derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
CAPE = ('#5e5872', '#1e1a28', '#16121e', '#0e0b14', '#040306')
TUNIQUE = ('#6a6478', '#2a2632', '#1e1b24', '#141218', '#050407')
TUNIQUE_LOIN = ('#5a5468', '#24202c', '#1a1720', '#110f16', '#040306')
BLANC = ('#ffffff', '#eef0f6', '#c6cad8', '#8a8ea4', '#2e3044')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
ARGENT = ('#ffffff', '#d8dce8', '#a8aec4', '#70768e', '#262a3a')
VERT = ('#d0ffa0', '#5ec040', '#3e9a2a', '#24661a', '#0a2406')
OR = ('#fff2a8', '#e8b830', '#b88418', '#7a5408', '#2e1e02')
PEAU = ('#ffe4cc', '#f0bc9a', '#cc9474', '#9a6a50', '#3c2214')
SABRE = ('#ffffff', '#ffd0d8', '#ff3a4a', '#d0101e', '#7a0010')
ACIER = ('#ffffff', '#c8ccd8', '#9098aa', '#5a6072', '#1c1e28')

MAT = {
    'cape': ton(*CAPE, seuils=(.24, .56, .86), groupe='cape'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='cape'),
    'brasB': ton(*TUNIQUE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*BLANC, seuils=(.3, .6, .86), groupe='gantB'),
    'portail': ton('#e6b4ff', '#4a2084', '#2e1250', '#1a0830', '#06020e', separe=False),
    'jambeB': ton(*TUNIQUE_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*BLANC, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*TUNIQUE, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*BLANC, seuils=(.3, .62, .88), groupe='botteA'),
    'tunique': ton(*TUNIQUE, seuils=(.22, .54, .84), groupe='tunique'),
    'haramaki': ton(*VERT, seuils=(.26, .58, .86), groupe='haramaki'),
    'ceinture': ton(*CAPE, seuils=(.3, .6, .86), groupe='ceinture'),
    'epaule': ton(*BLANC, seuils=(.26, .58, .86), groupe='epaule'),
    'or': ton(*OR, separe=False),
    'umbra': ton(*VIOLET, separe=False),
    'capuche': ton(*CAPE, seuils=(.24, .56, .84), groupe='capuche'),
    'argent': ton(*ARGENT, seuils=(.28, .6, .86), groupe='argent'),
    'bandeau': ton(*TUNIQUE, seuils=(.3, .6, .86), groupe='bandeau'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'oeil': ton('#fff6b0', '#ffc030', '#ff3a4a', '#0a0808', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'poignee': ton(*ACIER, seuils=(.3, .6, .86), groupe='poignee'),
    'sabre': ton(*SABRE, separe=False),
    'brasA': ton(*TUNIQUE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*BLANC, seuils=(.28, .6, .86), groupe='gantA'),
    'nouee': ton(*VERT, seuils=(.3, .6, .86), groupe='nouee'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(33.0, 23.2), (37.4, 29.0), (41.4, 30.6)],
        'A': [(17.6, 23.4), (15.6, 31.4), (16.6, 38.2)]}
JAMBE = {'B': [(28.2, 40.8), (29.4, 49.0), (30.2, 55.4)],
         'A': [(21.8, 41.0), (21.0, 49.2), (20.4, 55.6)]}
TETE = (27.6, 13.2)
LAME_P = [(17.0, 36.6), (15.8, 41.4), (9.4, 57.8)]
LAME_B = [(30.8, 17.6), (35.4, 17.8), (44.6, 19.6)]
PORTAIL = (42.6, 31.4)


def sabre(D, pommeau, emetteur, pointe):
    """Le sabre laser rouge INSTABLE à garde en croix : la poignée d'acier,
    les deux petites lames de la garde, la lame dentelée qui crépite."""
    (x0, y0), (x1, y1), (x2, y2) = pommeau, emetteur, pointe
    L = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    nx, ny = -uy, ux
    D.trait([emetteur, pointe], 2.2, 'sabre:shade')
    n = int(L / 1.6)
    for i in range(1, n):
        t = i / n
        s = 1 if i % 2 else -1
        cx, cy = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
        h = 1.6 + .7 * ((i * 7) % 3)
        D.poly([(cx - ux * .6, cy - uy * .6), (cx + nx * s * h + ux * .3, cy + ny * s * h + uy * .3),
                (cx + ux * .7, cy + uy * .7)], 'sabre:shade' if i % 3 else 'sabre:deep')
    D.trait([emetteur, (x2 - ux * .6, y2 - uy * .6)], .9, 'sabre:hi')
    gx, gy = x1 - ux * .9, y1 - uy * .9
    D.trait([(gx - nx * 2.4, gy - ny * 2.4), (gx + nx * 2.4, gy + ny * 2.4)], 1.4, 'sabre:shade')
    D.trait([(gx - nx * 2.0, gy - ny * 2.0), (gx + nx * 2.0, gy + ny * 2.0)], .5, 'sabre:hi')
    D.trait([pommeau, (gx, gy)], 1.7, 'poignee')
    D.trait([(gx - nx * .9, gy - ny * .9), (gx + nx * .9, gy + ny * .9)], .8, 'poignee:deep')
    for k in (.35, .6):
        x, y = x0 + (gx - x0) * k, y0 + (gy - y0) * k
        D.trait([(x - nx * .8, y - ny * .8), (x + nx * .8, y + ny * .8)], .35, 'poignee:deep')


def botte(D, x, y, m):
    """La botte blanche du prince, au bout doré."""
    D.poly([(x - 3.0, y - 8.0), (x + 2.8, y - 8.2), (x + 3.0, y - 2.6), (x + 6.0, y - 1.2), (x + 6.2, y + 1.8),
            (x - 3.2, y + 1.8)], m)
    D.poly([(x - 3.4, y - 8.8), (x + 3.2, y - 9.0), (x + 3.0, y - 7.4), (x - 3.2, y - 7.2)], 'or:shade')
    D.trait([(x - 2.4, y - 6.6), (x - 2.2, y - 1.0)], .6, m + ':hi')
    D.poly([(x + 3.6, y - 1.0), (x + 6.2, y - .6), (x + 6.2, y + 1.8), (x + 3.4, y + 1.8)], 'or:base')
    D.rect(x - 3.2, y + 1.0, x + 6.2, y + 1.8, m + ':deep')


def portail(D, x, y):
    """Le portail des ténèbres : un ovale noir qui tourne, cerclé de violet,
    des volutes qui s'en échappent."""
    D.poly(ellipse_pts(x, y, 3.2, 5.6, 24), 'portail:shade')
    D.poly(ellipse_pts(x + .2, y, 2.4, 4.6, 22), 'portail:deep')
    D.poly(ellipse_pts(x + .4, y, 1.4, 3.0, 16), 'portail:out')
    for k in range(5):                                                                  # la spirale
        a = k * 1.25
        D.trait([(x + 2.2 * math.cos(a), y + 4.2 * math.sin(a)), (x + 1.2 * math.cos(a + .9), y + 2.4 * math.sin(a + .9))],
                .45, 'portail:base')
    D.trait([(x - 2.8, y - 2.8), (x - 3.2, y), (x - 2.8, y + 2.8)], .5, 'portail:hi')
    for (a, b) in (((x - 2.0, y - 5.4), (x - 3.4, y - 7.4)), ((x + 2.4, y + 5.0), (x + 1.6, y + 7.4))):
        D.trait([a, b], .6, 'portail:base')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la grande cape noire doublée de violet, jusqu'au sol, et le dos
    #      de la capuche
    D.calque('Cape', 'Cape')
    bas = [(37.0, 58.6), (33.0, 57.0), (29.0, 59.0), (24.0, 57.0), (19.0, 59.0), (14.0, 57.2), (9.6, 59.2),
           (5.4, 57.0), (2.0, 58.8)]
    D.poly([(20.0, 19.0), (33.0, 19.4), (36.4, 28.0), (38.0, 44.0)] + bas + [(4.0, 44.0), (9.0, 30.0),
                                                                             (13.6, 22.0)], 'cape')
    D.poly([(9.0, 30.0), (11.4, 31.0), (7.6, 44.0), (5.4, 57.0), (2.0, 58.8), (4.0, 44.0)], 'doublure')
    for (a, b) in (((11.6, 34.0), (9.4, 56.0)), ((15.0, 36.0), (14.0, 56.6)), ((34.0, 34.0), (35.4, 56.0))):
        D.trait([a, b], .5, 'cape:deep')
    D.trait([(10.4, 32.0), (6.6, 52.0)], .6, 'cape:hi')
    D.poly([(19.6, 6.0), (15.6, 10.4), (14.4, 18.0), (16.4, 22.0), (22.0, 21.0), (21.0, 12.0)], 'cape')  # le dos de la capuche

    # ---- le bras lointain tendu, le gant blanc ouvert, le portail
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.4, 4.6), 'brasB')
    D.trait([(38.8, 27.6), (38.6, 31.0)], 1.0, 'gantB:shade')
    D.poly([(40.6, 28.4), (43.0, 27.6), (43.6, 29.6), (43.0, 32.8), (40.8, 33.2)], 'gantB')   # la paume ouverte
    portail(D, *PORTAIL)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.8, 5.0), 'jambeB')
    botte(D, 30.2, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.2, 5.4), 'jambeA')
    D.trait([(21.0, 42.0), (20.6, 47.6)], .5, 'jambeA:hi')
    botte(D, 20.4, 58.0, 'botteA')

    # ---- le corps : la tunique noire matelassée, le haramaki vert, la
    #      ceinture, la troisième poignée à la hanche ; les épaulières
    #      blanches posées sur la cape
    D.calque('Corps', 'Corps')
    D.poly([(18.4, 20.2), (32.6, 20.0), (34.0, 27.0), (32.6, 36.0), (33.4, 42.0), (18.6, 42.2), (19.2, 36.0),
            (17.2, 27.0)], 'tunique')
    for y in (24.0, 27.0, 30.0):                                                           # le matelassé
        D.trait([(18.0, y), (33.2, y - .2)], .4, 'tunique:deep')
    D.trait([(25.4, 20.4), (25.6, 33.0)], .4, 'tunique:deep')
    D.trait([(18.6, 21.0), (17.6, 27.0)], .5, 'tunique:hi')
    D.poly([(18.6, 33.0), (33.0, 32.8), (33.4, 38.4), (18.8, 38.6)], 'haramaki')
    D.trait([(18.8, 35.6), (33.2, 35.4)], .4, 'haramaki:shade')
    D.trait([(18.8, 33.4), (33.0, 33.2)], .4, 'haramaki:hi')
    D.poly([(18.4, 38.0), (33.6, 37.8), (33.6, 40.4), (18.6, 40.6)], 'ceinture')
    D.rect(24.4, 37.8, 27.0, 40.8, 'umbra:base')
    D.rect(25.0, 38.4, 26.4, 40.2, 'or:base')
    D.trait([(30.0, 40.4), (31.2, 45.6)], 1.6, 'poignee')                                    # la 3e poignée pendue
    D.trait([(30.4, 41.6), (31.2, 41.4)], .4, 'poignee:deep')
    D.trait([(29.4, 45.4), (32.8, 45.0)], .9, 'poignee:deep')
    # les pans de devant de la cape
    D.poly([(17.4, 20.0), (19.8, 20.6), (18.8, 32.0), (17.0, 46.0), (15.2, 56.4), (12.0, 55.4), (13.6, 44.0),
            (15.4, 30.0)], 'cape')
    D.trait([(19.4, 21.0), (18.4, 32.0), (16.6, 46.0), (14.8, 55.8)], .6, 'doublure:base')
    D.poly([(32.4, 20.0), (34.2, 20.4), (36.0, 30.0), (37.0, 46.0), (38.0, 56.6), (34.4, 55.8), (34.0, 44.0),
            (33.0, 32.0)], 'cape')
    D.trait([(32.8, 21.0), (33.4, 32.0), (34.4, 44.0), (34.6, 55.6)], .6, 'doublure:base')
    D.poly([(30.4, 20.4), (35.6, 19.2), (38.2, 21.8), (37.2, 25.0), (32.2, 25.0)], 'epaule')  # l'épaulière lointaine
    D.trait([(31.0, 20.6), (35.8, 19.8)], .4, 'epaule:hi')

    # ---- la tête : la capuche, les cheveux d'argent, le visage balafré, le
    #      bandeau glissé sur l'œil, la lame dans la bouche
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly([(cx - 6.4, cy + 6.6), (cx - 7.2, cy - 1.0), (cx - 5.0, cy - 7.4), (cx + .4, cy - 9.8),
            (cx + 5.0, cy - 8.6), (cx + 7.4, cy - 5.0), (cx + 6.0, cy - 3.0), (cx + 2.0, cy - 4.4),
            (cx - 3.0, cy - 1.0), (cx - 3.4, cy + 6.4)], 'capuche')
    D.trait([(cx - 5.0, cy - 6.4), (cx, cy - 8.6), (cx + 4.4, cy - 7.6)], .6, 'capuche:hi')
    D.trait([(cx - 5.4, cy - 2.0), (cx - 5.6, cy + 5.0)], .5, 'capuche:deep')
    D.poly(ellipse_pts(cx + 1.4, cy + 1.2, 4.8, 5.6), 'peau')
    D.poly([(cx + 4.2, cy + .4), (cx + 6.6, cy + 2.8), (cx + 4.6, cy + 3.4)], 'peau')
    # les mèches d'argent qui débordent de la capuche, en pointes sur le front
    D.poly([(cx - 3.6, cy - 4.8), (cx + 6.0, cy - 5.0), (cx + 6.8, cy - 1.6), (cx + 5.0, cy - 3.2),
            (cx + 4.6, cy - .4), (cx + 3.2, cy - 3.0), (cx + 1.8, cy + .2), (cx + .8, cy - 2.8),
            (cx - .8, cy + .8), (cx - 1.8, cy - 2.2)], 'argent')
    D.poly([(cx - 3.4, cy - 2.6), (cx - 1.6, cy + 2.0), (cx - 2.0, cy + 8.6), (cx - 3.6, cy + 11.4),
            (cx - 4.4, cy + 8.0), (cx - 5.6, cy + 10.6), (cx - 5.8, cy + 4.0)], 'argent')
    D.trait([(cx - 3.0, cy + 1.0), (cx - 3.6, cy + 8.0)], .4, 'argent:shade')
    D.trait([(cx - 1.0, cy - 4.2), (cx + 4.4, cy - 4.2)], .5, 'argent:hi')
    # le bandeau noir glissé en biais sur l'œil proche
    D.poly([(cx - 3.2, cy - 2.2), (cx + 3.2, cy + .6), (cx + 2.8, cy + 2.4), (cx - 3.4, cy - .2)], 'bandeau')
    D.trait([(cx - 3.0, cy - 1.8), (cx + 3.0, cy + 1.0)], .35, 'bandeau:hi')
    ex, ey = round(cx * 2), round(cy * 2)
    k = {'k': 'oeil:deep', 'y': 'oeil:base', 'Y': 'oeil:hi', 'r': 'oeil:shade', 's': 'peau:shade',
         'S': 'peau:deep', 'c': 'peau:deep', 'g': 'argent:deep', 'w': 'blanc', 't': 'blanc', 'T': 'blanc:shade', 'v': 'umbra:hi'}
    if P['visage'] == 'rage':
        D.motif(96, ex + 4, ey - 2, ["kk     ", "  kkk  ", " wYYYw ", " wyrrk ", "  www  ", " S   S "], k)
    else:
        D.motif(96, ex + 4, ey - 2, ["kkk    ", "   kkkk", "  wyyrk", "  wyrkk", "   SSS "], k)
    # la balafre en travers du visage, du front à la joue
    D.motif(96, ex + 10, ey - 2, [" c", " c", "  ", "  ", "  ", " c", "c ", "c "], k)
    D.motif(96, ex + 6, ey + 8, ["TtTtTt", "SSSSSS"], k)
    sabre(D, *LAME_B)

    # ---- le bras proche : l'épaulière blanche, le bandeau vert noué, le
    #      gant blanc, la lame tenue pointe en bas
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.4, 4.8), 'brasA')
    D.poly(ellipse_pts(16.6, 38.2, 2.5, 2.3), 'gantA')
    D.trait([(14.2, 35.4), (19.0, 35.6)], 1.0, 'gantA:shade')                               # le revers du gant
    D.poly([(13.8, 25.8), (19.0, 26.4), (18.8, 28.6), (13.6, 28.2)], 'nouee')                # le bandeau vert noué
    D.poly([(13.8, 26.6), (11.4, 28.6), (12.0, 30.4), (14.2, 28.4)], 'nouee')
    D.poly([(12.2, 22.0), (17.6, 19.4), (22.6, 20.6), (21.8, 24.4), (17.0, 25.8), (12.6, 25.4)], 'epaule')
    D.trait([(12.8, 22.0), (17.6, 19.8), (21.8, 20.8)], .45, 'epaule:hi')
    D.trait([(13.0, 24.8), (21.0, 23.6)], .5, 'umbra:base')
    D.calque('Sabre proche', 'Sabre proche')
    sabre(D, *LAME_P)
    D.poly(ellipse_pts(16.8, 38.6, 1.6, 1.3, 10), 'gantA')
    return D


PARTIES = ['Cape', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche',
           'Sabre proche']
DEVANT = ('Bras proche', 'Sabre proche')
BASE = (96, 120)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'rylo_zorgeta_b:96x120:normale'
NOM_JS = 'RYLO_ZORGETA_B_HD'
SORTIE = 'rylo_zorgeta_b-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rage': 'rage'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('cape',          'torse',        U((25.6, 20.0)), 'Cape',            TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y) and x < 74),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   lambda x, y: avant_l(x, y) or x >= 74),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 40.6)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.4, 20.6)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('sabre_p',       'bras_p_avant', MA_P,          'Sabre proche',    TOUT),
]
RACINE = ('bassin', U((25.6, 40.6)))
# sa traînée : le violet du portail
FANTOME = {'couleur': '#4a2084', 'force': .75, 'opacite': .4}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = C.angle(LAME_P[1], LAME_P[2])


def lame(avant_ecran, vise):
    """L'angle de la pièce « sabre_p » pour que la lame pointe vers `vise` (à
    l'écran) quand l'avant-bras proche pointe vers `avant_ecran`."""
    return {'sabre_p': vise - LAME0 - (avant_ecran - RP[1])}


DEVANT_OK = ('bras_p', 'sabre')


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Tête', 'tete'), ('Cape', 'cape'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Jambe lointaine', 'tibia_l')),
                      lambda n: n.startswith(DEVANT_OK))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'cape') and devant.startswith(DEVANT_OK): return False
    if nom.startswith(('cuisse', 'tibia')) and devant.startswith(('torse',) + DEVANT_OK): return False
    if nom.startswith('bras_p') and devant.startswith('sabre'): return False
    if nom == 'cape' and devant.startswith(('cuisse', 'tibia', 'torse', 'bras_l')): return False
    return True


def vivant(nom, t):
    """La grande cape qui pèse et traîne."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cape': 1.5 * s}
    if nom.startswith('course'): return {'cape': 10 + 3 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'dash_arriere'): return {'cape': 20}
    if nom == 'plongeon': return {'cape': -6}
    if nom == 'etourdi': return {'cape': 5 * s}
    return {'cape': 4}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def souffle(i):
    """L'image i (sur 8) de l'attente : il respire fort (les épaules qui
    montent), la lame basse qui tremble et crépite, le portail qui pulse au
    bout de la main tendue."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2
    tremble = 3 if i % 2 else -3
    return P({'torse': -1.5 * c, 'tete': -2 - 3 * c, 'sabre_p': tremble, 'cuisse_p': -1, 'tibia_p': 1},
             bras('p', RP[0] - 3 * c, RP[1] - 4 * c), bras('l', RL[0] - 5 * c, RL[1] - 8 * c),
             y=-.5 * c, sx=1 + .02 * c, sy=1 + .025 * c)


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]

# Le lancer : il OUVRE UN PORTAIL, la main ramenée puis jetée paume en avant,
# la lame balayée derrière.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 10, 'cape': -4},
          bras('l', 120, -100, -8), bras('p', 40, 10, -8), lame(10, -30), rot=-3, x=-2)),
    (.3, P({'torse': 10, 'tete': 6, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8, 'cape': 12},
           bras('l', 0, -4, 12), bras('p', 150, 170, 12), lame(170, 160), rot=5, x=3)),
    (.65, P({'torse': 8, 'tete': 4, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 16, 'tibia_l': 6, 'cape': 9},
            bras('l', 4, 0, 10), bras('p', 140, 160, 10), lame(160, 150), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : il DRESSE la lame droit devant son visage, le portail derrière.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -3, 'tete': -2, 'cuisse_p': -10, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6, 'cape': 4},
          bras('p', 50, -60, -3), bras('l', 150, 170, -3), lame(-60, -90), rot=-2, y=1, sx=.98, sy=1.02)),
]

# Le dash : il GLISSE dans le couloir des ténèbres, penché, la cape gonflée,
# la lame traînée derrière.
DASH = [
    (0, P({'torse': 2, 'cuisse_p': -4, 'tibia_p': 6, 'cuisse_l': 4, 'tibia_l': 2},
          bras('l', 20, 10, 2), bras('p', 110, 120, 2), y=1, sx=1.03, sy=.97)),
    (.25, P({'torse': 6, 'tete': -6, 'cuisse_p': -6, 'tibia_p': 4, 'cuisse_l': 8, 'tibia_l': 4, 'cape': 30},
            bras('l', -6, -10, 12), bras('p', 150, 165, 12), lame(165, 175), rot=8, x=6, y=-1)),
    (.6, P({'torse': 5, 'tete': -5, 'cuisse_p': -6, 'tibia_p': 4, 'cuisse_l': 8, 'tibia_l': 4, 'cape': 26},
           bras('l', -4, -8, 11), bras('p', 146, 160, 11), lame(160, 170), rot=7, x=7)),
    (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.8
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'rage')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
