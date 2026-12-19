# -*- coding: utf-8 -*-
# EDOUARD (ch. 4, la Triade), REPRISE C (19/12/2026, alliés paquet 1) : le
# même nain ingénieur en colère (hd_edouard.py et hd_anim_edouard.py, pas
# touchés), même crâne chauve au cheveu rouge, mêmes oreilles pointues, même
# bouche immense qui aboie, même armure « Street Cred 2000 » d'acier rouillé
# taguée, mêmes chaînes d'argent, même lueur verte, mêmes bras démesurés et
# grandes mains nues, mêmes gestes. Le design enrichi :
#   - les PICS d'acier sur les épaulières (la silhouette punk), leurs rivets
#     et les lames qui les découpent ;
#   - le PLASTRON ÉPURÉ : plus de petits tags ni de points de rouille, une
#     seule grande COURONNE rose du gang, une bande de couleur par épaulière ;
#   - la BOMBE DE PEINTURE à la ceinture (le tagueur), son bouchon rose ;
#   - la DENT EN OR dans le cri, l'anneau d'or de l'oreille, les grosses
#     BAGUES d'or des mains ;
#   - les semelles vertes qui luisent sous les solerets ;
#   - le visage : le modelé du crâne et des joues ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
# Les tenues des autres actes (bave, os, poulet) passent par le même
# dessin_rc : à valider après la base.
import hd_anim_alphonse as A
from hd_alphonse import ORDRE, FAMILLE, ton
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S
import hd_edouard_poses

M = S.figure('hd_edouard.py', 'hd_edouard__rc')
C = dict(M.C)
M.MAT['bombe'] = ton(('#ffe0f4', '#ff4ac0', '#d02a98', '#8a1666', '#3a0628'), seuils=(.28, .62, 9))
M.MAT['bague'] = ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), separe=False)
_dessin0 = M.dessin


def rc_design(F, sans, tenue):
    def ok(piece): return piece not in sans

    # ---- les épaulières : les pics (posés au pixel, nets), la lame qui les découpe
    PIC = [" h ", " hs", "hls", "hls", "lsd"]
    PIC_K = {'h': 'lame:hi', 'l': 'lame', 's': 'lame:shade', 'd': 'lame:deep'}

    def pics(piece, cx, cy, pos):
        def f():
            F.p(piece)
            F.trait([(cx - 4.6, cy + 1.2), (cx, cy + 2.4), (cx + 4.6, cy + 1.2)], .7, 'acier:deep')
            for (x, y) in pos:
                F.motif(x, y, PIC, PIC_K)
        return f
    if ok('bras_p_haut'): MR.inserer(F.D, 'bras_p_haut', pics('bras_p_haut', 21.2, 54.8, ((15, 47), (19, 46), (23, 47))))
    if ok('bras_l_haut'): MR.inserer(F.D, 'bras_l_haut', pics('bras_l_haut', 43.6, 54.8, ((42, 47), (46, 48))))

    # ---- le buste : la bombe de peinture à la ceinture
    def bombe():
        F.p('torse')
        F.rect(37, 61, 40, 66, 'bombe')
        F.rect(37, 61, 40, 61, 'bombe:hi')
        F.rect(38, 59, 39, 60, 'blanc')                                              # le bouchon
        F.motif(37, 63, ["mmmm"], C)                                                   # l'étiquette jaune
        F.trait([(36.6, 62.4), (36.6, 66.0)], .5, 'bombe:deep')
    if ok('torse'): MR.inserer(F.D, 'torse', bombe)

    # ---- les pieds : la semelle verte qui luit
    for c, cx in (('l', 36.2), ('p', 28.0)):
        if ok('pied_' + c):
            def semelle(c=c, cx=cx):
                F.p('pied_' + c)
                F.rect(int(cx - 2), 79, int(cx + 3), 79, 'magie')
            MR.inserer(F.D, 'pied_' + c, semelle)


def rc_motifs(F, visage, tenue):
    pe = ('peau',)
    if 'tete' not in F.sans:
        F.p('tete')
        F.motif(26, 39, ["h", "h"], C, sur=pe)                                     # le crâne éclairé
        F.motif(24, 45, ["P", "PP"], C, sur=pe)                                     # la joue
        F.motif(40, 46, ["P"], C, sur=pe)
        dent = (34, 46) if visage == 'cri' else (34, 46)
        F.motif(dent[0], dent[1], ["y"], C, sur=('dents',))                          # la dent en or
        F.motif(15, 41, ["y", "Z"], C)                                               # l'anneau de l'oreille
    if 'bras_p_avant' not in F.sans:
        F.p('bras_p_avant')
        F.motif(13, 76, ["y y"], {'y': 'bague'}, sur=('peau',))                      # les bagues d'or
    if 'bras_l_avant' not in F.sans:
        F.p('bras_l_avant')
        F.motif(47, 76, ["y"], {'y': 'bague'}, sur=('peau',))


TAGS = ('tag_rose', 'tag_vert', 'tag_bleu', 'tag_jaune', 'rouille', 'rouille2')


def epurer(F):
    """Le plastron moins chargé : tous les petits tags et points de rouille
    retirés (formes et pixels posés), remplacés par de grandes formes."""
    base = lambda m: m.split(':')[0].split('@')[0]
    F.D.formes = [f for f in F.D.formes if base(f[1]) not in TAGS]
    for L_ in F.D.retouches:
        F.D.retouches[L_] = [r for r in F.D.retouches[L_] if base(r[2]) not in TAGS]


def grands_tags(F, sans):
    def ok(piece): return piece not in sans

    def couronne():                                   # la grande couronne rose du gang
        F.p('torse')
        F.poly([(27.4, 59.0), (36.6, 59.0), (36.8, 54.0), (34.4, 56.6), (32.0, 53.2), (29.6, 56.6), (27.2, 54.0)],
               'tag_rose')
        F.trait([(27.6, 58.0), (36.4, 58.0)], .8, 'tag_jaune')
    if ok('torse'): MR.inserer(F.D, 'torse', couronne)

    def bande(piece, pts, m):
        def f():
            F.p(piece)
            F.trait(pts, 1.3, m)
        return f
    if ok('bras_p_haut'): MR.inserer(F.D, 'bras_p_haut', bande('bras_p_haut', [(17.0, 56.6), (25.0, 54.4)], 'tag_vert'))
    if ok('bras_l_haut'): MR.inserer(F.D, 'bras_l_haut', bande('bras_l_haut', [(40.0, 54.4), (47.6, 56.4)], 'tag_bleu'))


def dessin_rc(visage='normale', sans=(), tenue='acte1', poulet=False):
    if poulet: tenue = 'poulet'
    F = _dessin0(visage, sans, tenue)
    epurer(F)
    grands_tags(F, set(sans))
    rc_design(F, set(sans), tenue)
    rc_motifs(F, visage, tenue)
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:
    formes = None
    rendre = None


RICHE = Riche(_V, tete=('tete',), poids=.6, poids_tete=.8, contraste=1.45, ombre=.05,
              ombre_mat={n: .1 for n in _avec('acier', 'maille')},
              metal=_avec('lame', 'garde', 'bombe', 'bague'))
GARDER = ('blanc', 'iris', 'pupille', 'bouche', 'dents', 'rouge', 'chaine', 'magie', 'vertfin', 'cheveu', 'bague',
          'tag_rose', 'tag_vert', 'tag_bleu', 'tag_jaune', 'rouille', 'rouille2', 'damier', 'tendon', 'bave', 'graisse', 'garde')
M.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
M.dessin = dessin_rc

bras = A.monter(globals(), 'edouard_rc:64x80:debout', M.variante('acte1'), visages=M.VISAGES,
                fantome={'couleur': '#4ae05a', 'force': .7, 'opacite': .4}, nom_js='EDOUARD_HD')
ANIMS, TENIR = hd_edouard_poses.poses(bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
