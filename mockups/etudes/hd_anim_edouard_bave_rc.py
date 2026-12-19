# -*- coding: utf-8 -*-
# EDOUARD, tenue de l'acte 2 (Targon) : bave de blaireau et graisse de poulet sur l'armure.
# REPRISE C (19/12/2026) : la tenue posée sur la base validée
# hd_anim_edouard_rc.py (même design enrichi, même modelé riche, mêmes gestes),
# comme les anciennes variantes le faisaient sur hd_anim_edouard.py. Rien n'est
# recopié : la fiche de base est relue telle quelle, seules la tenue, la clé
# et le nom JS changent.
import os
TENUE = 'bave'
_ICI = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(_ICI, 'hd_anim_edouard_rc.py'), encoding='utf-8').read()
for _a, _b in (("'edouard_rc:64x80:debout'", "'edouard_bave_rc:64x80:debout'"),
               ("M.variante('acte1')", 'M.variante(TENUE)'),
               ("nom_js='EDOUARD_HD'", "nom_js='EDOUARD_BAVE_HD'")):
    assert _src.count(_a) == 1, _a
    _src = _src.replace(_a, _b)
exec(compile(_src, 'hd_anim_edouard_rc.py', 'exec'))
