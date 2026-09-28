# -*- coding: utf-8 -*-
# Fabrique une version AUTONOME DU VRAI JEU : un seul fichier HTML, sans
# serveur, qu'on ouvre d'un double-clic. L'utilisateur n'arrive pas à ouvrir
# les liens localhost ; pour lui faire essayer quelque chose EN JEU (un
# nouveau dessin, une animation) sans rien pousser en ligne, on lui envoie ça.
#
# Le principe : chaque module de js/ est glissé dans la page sous forme d'URL
# « data: », et une carte d'imports (importmap) relie leurs noms. Les imports
# relatifs (« ./x.js », « ../core/y.js ») sont réécrits en noms absolus
# (« @jeu/js/core/y.js ») : un module en data: n'a pas d'adresse d'où partir.
# Les imports circulaires et les liaisons vivantes (export let) marchent
# comme en vrai : ce sont de vrais modules, seul leur transport change.
#
# Ce qui NE suit PAS : les musiques et les grosses images (assets/), trop
# lourdes. Le jeu s'en passe déjà sans rien casser (échec de chargement
# rattrapé, bruitages de synthèse à la place).
#
# Utilisé comme bibliothèque (voir hd_match.py) : on lui passe des rustines
# (remplacements exacts, vérifiés) et des modules en plus.
import io, os, re, json, base64

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# from '…' ; import '…' ; import('…') — seulement les chemins relatifs
SPEC = re.compile(r'''(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}/[^'"]+)\2''')


def lire(chemin):
    return io.open(os.path.join(REPO, chemin), encoding='utf-8').read()


def nom_module(chemin):
    return '@jeu/' + chemin.replace('\\', '/')


def reecrire(chemin, source):
    dossier = os.path.dirname(chemin)
    def rep(m):
        cible = m.group(3).split('?')[0]
        vrai = os.path.normpath(os.path.join(dossier, cible)).replace('\\', '/')
        assert os.path.exists(os.path.join(REPO, vrai)), (chemin, 'importe', cible, 'introuvable')
        return m.group(1) + m.group(2) + nom_module(vrai) + m.group(2)
    return SPEC.sub(rep, source)


def data_url(source):
    return 'data:text/javascript;base64,' + base64.b64encode(source.encode('utf-8')).decode('ascii')


def modules_du_jeu():
    out = []
    for racine, _, fichiers in os.walk(os.path.join(REPO, 'js')):
        for f in fichiers:
            if f.endswith('.js'):
                out.append(os.path.relpath(os.path.join(racine, f), REPO).replace('\\', '/'))
    return sorted(out)


def fabriquer(sortie, rustines=None, modules_en_plus=None, entree=None, tete_en_plus='', corps_en_plus='',
              titre=None, images=()):
    """rustines : {chemin: [(avant, après), ...]} — chaque `avant` doit exister UNE fois.
    modules_en_plus : {chemin (relatif au dépôt): source} — des modules de plus (le
    mockup), dont les imports relatifs sont réécrits de la même façon.
    entree : source du module lancé à la place de js/main.js (par défaut main.js).
    images : chemins d'assets/ à embarquer quand même (petites images)."""
    rustines = rustines or {}
    sources = {c: lire(c) for c in modules_du_jeu()}
    for c, src in (modules_en_plus or {}).items(): sources[c] = src
    for c, liste in rustines.items():
        s = sources[c]
        for avant, apres in liste:
            assert s.count(avant) == 1, (c, 'rustine introuvable ou ambiguë', avant[:80], s.count(avant))
            s = s.replace(avant, apres)
        sources[c] = s
    carte = {nom_module(c): data_url(reecrire(c, s)) for c, s in sources.items()}

    html = lire('index.html')
    # les feuilles de style, recopiées dans la page
    def css(m):
        chemin = m.group(1).split('?')[0]
        return '<style>/* ' + chemin + ' */\n' + lire(chemin) + '\n</style>'
    html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', css, html)
    assert 'href="css/' not in html, 'une feuille de style a échappé'
    for img in images:
        ext = img.rsplit('.', 1)[1]
        with open(os.path.join(REPO, img), 'rb') as f:
            url = 'data:image/' + ('jpeg' if ext == 'jpg' else ext) + ';base64,' + base64.b64encode(f.read()).decode('ascii')
        html = html.replace('src="' + img + '"', 'src="' + url + '"')
    script = re.search(r'<script type="module" src="js/main\.js[^"]*"></script>', html)
    assert script, 'le script du jeu a changé'
    if entree is None:
        lancer = "import '@jeu/js/main.js';"
    else:
        carte['@jeu/entree.js'] = data_url(reecrire('entree.js', entree))
        lancer = "import '@jeu/entree.js';"
    bloc = ('<script type="importmap">' + json.dumps({'imports': carte}) + '</script>\n'
            + corps_en_plus + '\n<script type="module">' + lancer + '</script>')
    html = html[:script.start()] + bloc + html[script.end():]
    if tete_en_plus: html = html.replace('</head>', tete_en_plus + '\n</head>', 1)
    if titre: html = re.sub(r'<title>[^<]*</title>', '<title>' + titre + '</title>', html, 1)
    io.open(sortie, 'w', encoding='utf-8', newline='\n').write(html)
    return len(html)


if __name__ == '__main__':
    import sys
    sortie = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, 'jeu-autonome.html')
    print(sortie, fabriquer(sortie), 'caractères')
