# -*- coding: utf-8 -*-
# Les rendus d'un gros boss (entier, ou sans certains calques) coûtent 10 à 20 s
# chacun. On les garde dans le dossier temporaire ; la clé contient le code des
# fichiers qui le dessinent : le moindre changement de dessin refait le rendu.
import hashlib, importlib, os, pickle, tempfile
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.join(tempfile.gettempdir(), 'swag_rendus')


def _cle(module, sans, sources):
    h = hashlib.md5(repr((module, tuple(sans))).encode())
    for f in (module, 'hd_giga_sculpt', *sources):
        with open(os.path.join(ICI, f + '.py'), 'rb') as g: h.update(g.read())
    return os.path.join(DOS, h.hexdigest() + '.pkl')


def rendu(module, sans=(), sources=()):
    c = _cle(module, sans, sources)
    try:
        with open(c, 'rb') as f: return pickle.load(f)
    except (OSError, EOFError, pickle.UnpicklingError): pass
    d = importlib.import_module(module).dessin(sans=sans)
    os.makedirs(DOS, exist_ok=True); tmp = '%s.%d' % (c, os.getpid())
    with open(tmp, 'wb') as f: pickle.dump(d, f)
    os.replace(tmp, c)
    return d


def rendus(module, listes, sources=(), k=6):
    """{sans: dessin}, plusieurs à la fois ; rien à lancer si tout est déjà gardé."""
    if all(os.path.exists(_cle(module, s, sources)) for s in listes): return {s: rendu(module, s, sources) for s in listes}
    with ProcessPoolExecutor(k) as ex:
        F = {s: ex.submit(rendu, module, s, sources) for s in listes}; return {s: f.result() for s, f in F.items()}
