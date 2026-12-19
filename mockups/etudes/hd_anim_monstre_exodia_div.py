# -*- coding: utf-8 -*-
# EXODIA DRAGON SUPRÊME, VERSION DIVINE (19/12/2026) : le monstre final de
# Kaibagrid refait en plus grand (176 x 220, pixels de même taille), plus
# divin (roue sacrée d'Arceus en halo, sceaux et chaînes brisées d'Exodia,
# gemme frontale, trois têtes majestueuses, ailes de Rathalos en dégradé), avec
# le modelé riche de hd_boss_c2 (rampes de 8 tons, or qui brille, blanc nacré
# nuancé de bleu et d'or). Le dessin : hd_exodia_divin.py. Les fiches
# hd_anim_monstre_exodia.py et _rc.py ne sont pas touchées.
# La roue, les ailes et les cous sont des pièces à part. Les ailes sont dans
# CAPES (elles ondulent, leur rotation est bridée). La roue n'y est pas : le
# remplissage des capes boucherait son centre ajouré d'une plaque d'or ; à la
# place, la pièce « roue » reçoit tout son dessin, même là où le corps la cache
# au repos (rendu de la roue seule), pour qu'elle reste entière en mouvement.
import sys, os, importlib.util
import hd_monstres_rc as MR
import hd_bestiaire as B

_ici = os.path.dirname(os.path.abspath(__file__))


def _copie(nom):
    spec = importlib.util.spec_from_file_location('hd_exodia_divin__riche', os.path.join(_ici, 'hd_exodia_divin.py'))
    m = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = m
    spec.loader.exec_module(m)
    return m


_avant = MR.copie_de
MR.copie_de = _copie
try:
    MR.monstre(sys.modules[__name__], 'monstre_exodia_div', 'monstre_exodia_div:176x220:normale',
               (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
               visages=('rugit',), capes=('ailes',), poids=.36, poids_tete=.5, r=10, contraste=1.6,
               ombre=.06, metal=('or', 'orL', 'roue', 'fer'), doux=('aura',))
finally:
    MR.copie_de = _avant
NOM_JS = 'MONSTRE_EXODIA_DIV_HD'

_M = sys.modules[__name__]
_completer0 = _M.completer


def completer(pieces, devant):
    _completer0(pieces, devant)
    D = _M.V.formes('normale')
    D.formes = [f for f in D.formes if f[4][0] == 'Roue']
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] == 'Roue']
    seule = _M.R.rendre(D, ['Roue'], L=176, H=220)
    B.peindre_dessous(pieces, devant, _M.dessin(), seule, (('Roue', 'roue'),), lambda n: True)


_M.completer = completer
