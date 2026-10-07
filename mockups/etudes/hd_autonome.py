# -*- coding: utf-8 -*-
# Fabrique une version AUTONOME de mockups/persos-hd.html : un seul fichier
# HTML, sans serveur, qu'on peut ouvrir d'un double-clic ou recevoir tel quel.
# L'utilisateur n'arrive pas à ouvrir les liens localhost : c'est cette
# version qu'on lui envoie.
#
# Lancer : py mockups/etudes/hd_autonome.py [fichier de sortie]
# Les deux sprites 16x20 du jeu (la référence) sont recopiés ici tels que le
# jeu les construit — à relever de nouveau si Naruto ou Jingle changent en jeu.
import io, os, sys, json

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MOCKUPS = os.path.join(REPO, 'mockups')

JEU = {
    'naruto': {'frames': {'idle': {
        'rows': ["...hH.HH.Hh.....", "..HHHHHHHHHH....", ".hHHHHHHHHHHh...", "..hHHHHHHHHh....", "..KKKKKKKKKK....",
                 "..KKMMMMMMKK....", "..SSSSSSSSSS....", "..SSSESSSSES....", "..swSSSSSSws....", "...SSSSSSSS.....",
                 "....KKKKKK......", "..KKKKKKKKKK....", ".SKKKKKKKKKKS...", ".SOOOOKKOOOOS...", "..OOOOKKOOOO....",
                 "..KKKKKKKKKK....", "...PP....PP.....", "...WW....PP.....", "..PPP....PPP....", "..KKK....KKK...."],
        'pal': {"H": "#ffd23e", "h": "#e2a71c", "M": "#d9dfe8", "S": "#f8c890", "s": "#d99a63", "w": "#c08050", "E": "#173e8f",
                "O": "#ff8c1a", "o": "#d96b08", "W": "#f2f2f5", "K": "#131315", "P": "#e5730f"}}}},
    'jingle': {'frames': {'idle': {
        'rows': ["......WG........", ".....WgGg.......", ".....WGGg.......", "....WGGGgg......", "....WGGGgd......",
                 "...WGGGGggd.....", "...WGGGGggd.....", "..gWGGGGgggd....", "..dgGGGgggdg....", "..RVRVRVRVRV....",
                 "....rvrvrv......", "..SVvVVVVvVS....", ".SSVvVVVVvVSS...", ".SSlvVVVVvlSS...", ".SrrlSssSlrrS...",
                 "..rRRlsSlRRr....", "...RRRllRRR.....", "...SS....SS.....", "...SS....SS.....", "..GSS....SSG...."],
        'pal': {"G": "#f5c542", "g": "#c9992a", "W": "#ffe9a0", "d": "#8a6a15", "R": "#a8232f", "r": "#7a1620", "V": "#1f5c3a",
                "v": "#143f28", "l": "#3fae70", "S": "#b9c0cb", "s": "#7e8794", "K": "#241318"}}}},
    'leon': {'frames': {'idle': {
        'rows': ["....lLLLLl......", "...LLLLLLLL.....", "..LLLLLLLLLL....", "..LLLLllLLLL....", "..LLSSSSSSLL....",
                 "..LSSSSSSSSL....", "..SSSESSSSES....", "..SSSSSSSSSS....", "...SSSSSSSS.....", "....JJJJJJ......",
                 "..KKKKKKKKKB....", ".VKKKKKKKKKKV...", ".VKKWKWKWKKKV...", ".SKKKKKKKKKKS...", "..JJJJJJJJJJ....",
                 "..KKKKVKKKKK....", "...DD....DD.....", "...KK....KK.....", "...DD....DD.....", "..KKK....KKK...."],
        'pal': {"L": "#7a4f2c", "l": "#4e2f18", "S": "#f0c090", "s": "#cf9660", "E": "#2c2a26", "J": "#42537d", "j": "#26314d",
                "V": "#b3bac6", "B": "#e8b83a", "W": "#eef1f6", "D": "#2f3b59", "K": "#1b1f2a"}}}},
    'fricadelle': {'frames': {'idle': {
        'rows': ["....jHHHHh......", "...jHHHHHHh.....", "..jHHHHHHHHh....", "..HHHHKKHHHH....", "..HHSSKSSSHH....",
                 "..HSSSSSSSSH....", "..SSSrSSSSrS....", "..SSSSSSSSSS....", "...sSSSSSSs.....", "....WKKKKW......",
                 ".bFKKAAAAKKFb...", ".WAKAWWWWAKAW...", ".WbFFbWWbFFbW...", ".SAKKAWWAKKAS...", "..bFFbAAbFFb....",
                 "..KKKKKKKKKK....", "...KK....KK.....", "...KK....KK.....", "...FA....AF.....", "..WWb....bWW...."],
        'pal': {"H": "#2b2631", "h": "#15121a", "j": "#4f4858", "S": "#f0c090", "s": "#cf9660", "K": "#1b1d24",
                "W": "#f2f4f8", "A": "#c4cbd6", "F": "#e8a94a", "b": "#6d3f12", "r": "#c24f9a"}}}},
    'mamie': {'frames': {'idle': {
        'rows': ["....GGGG........", "..GGGGGGGG......", ".GGpSSSSSSGG....", ".GSSSSSSSSSG....", ".GSSSSSSSSSG....",
                 "..SSEESSEESS....", "..SScSSSScSS....", "..SSSSSKKSSS....", ".GGSSSSSSSSGG...", "..GRRRRRRRRG....",
                 "...OOxxOOOO.....", "SOORROxOOOOS....", ".OOWxxWWWOO.....", ".OWWwppwWWWO....", "..OWWWWxxWO.....",
                 "..OOWxWWWWOO....", "..OOo....oOO....", "..OOo....oOO....", "..OOo....oOO....", "...nn....nn....."],
        'pal': {"G": "#d9d9dd", "g": "#a9a9b0", "S": "#eccba3", "s": "#c99b6e", "E": "#241f1c", "O": "#6b7a3d", "o": "#48532a",
                "W": "#c9b380", "w": "#a8925c", "R": "#b3272d", "r": "#7a1a1e", "K": "#241f1c", "n": "#2b2320", "c": "#e8a882",
                "p": "#c9ccd1", "x": "#5a4a2e"}}}},
    'yuki': {'frames': {'idle': {
        'rows': ["..gW..Wg........", ".gpWWWWpg.......", ".WWWWWWWWW......", ".WWWWWWWWWWs....", ".WWgEEWWgEEWs...",
                 ".WWWWWWWWWWWsn..", ".wWWWWWWWWWWsn..", ".wgWWWWWWWWws...", "..ggwwwwwwg.....", "...KKKKKKKK.....",
                 "..KKKsssKKK.....", ".WKKKsssKKKW....", ".WKYKssssKKW....", ".WKKKssssKKW....", "wWwKKssssKKw....",
                 "wwWsssssssW.....", "..KKKKKKKKKK....", "..WWw....wWW....", "..WWw....wWW....", "..nnn....nnn...."],
        'pal': {"W": "#f6f8fc", "s": "#dde4ee", "w": "#b4bdcb", "g": "#8a94a4", "p": "#c49aa2", "E": "#3a86d6", "n": "#26262c",
                "K": "#1e1f24", "k": "#101116", "Y": "#dfe4ec", "S": "#e8e9ee", "R": "#c4485a"}}}},
    'hollis': {'frames': {'idle': {
        'rows': ["....CCCCCC......", "..CCCCCCCCCC....", ".cCCCCCCCCCCc...", ".cCCCCCCCCCCc...", ".cCCSSSSSSCCc...",
                 ".cCSSSSSSSSCc...", ".cSSSSSSSSSSc...", ".cSSSESSSSESc...", ".cSSNNNNNNNNc...", "..kSSSSSSSSk....",
                 "..cSSSSSSSSc....", ".SccSSSSSSccS...", ".SccSsSSsSccS...", ".SckSSsSSSkcS...", "..SSSSsSSSS.....",
                 "..PPPPPPPPPP....", "...PP....PP.....", "...PP....PP.....", "..OOO....OOO....", "..KKK....KKK...."],
        'pal': {"C": "#f8e9a8", "c": "#e2c96e", "k": "#c2a44e", "S": "#f0c8a4", "s": "#cf9660", "N": "#15151a",
                "E": "#2c2a26", "P": "#2b2b33", "O": "#1c1c22", "K": "#0d0d11"}}}},
    'sora': {'frames': {'idle': {
        'rows': ["...hH.HH.Hh.....", "..HHHHHjHHHH....", ".hHHHHjHHHHHh...", "..hHHHHHHHHh....",
                 "..HHHHHHHHHH....", "..HHSHHSHHSH....", "..hSSESSSSEh....", "..sSSSSSSSSs....",
                 "...SSSSSWSS.....", "....BKRRKB......",
                 "..WWKRRVRKWW....", ".WWWKRRVRKWWW...", ".kWKKRRvRKKWk...", ".SKKKRRvRKKKS...",
                 "..bBBEEwbbbb....", "..RRRRRvEwRw....", "...rr....rw.....", "...ss....ss.....",
                 ".yYNY....YNYy...", ".yyYY....YYyy..."],
        'pal': {"H": "#8a5a30", "h": "#58341a", "j": "#b98352", "S": "#f5cfa6", "s": "#d8a074", "E": "#2168dc",
                "W": "#f4f4f6", "w": "#c2c5ce", "R": "#d8262c", "r": "#9c151a", "K": "#26262e", "k": "#50525e",
                "B": "#3257d4", "b": "#1f3794", "V": "#dde2ea", "v": "#8f96a4", "Y": "#f8c81c", "y": "#c8920c",
                "N": "#18181d"}}}},
    'isaac': {'frames': {'idle': {'rows': ["....aaaaaa......", "..aaSSSSSSaa....", ".aSSSSSSSSSSa...", ".aSSSSSSSSSSa...", ".aSSSSSSSSSSa...", ".aSSWESSSWESa...", ".aSSEESSSEESa...", ".aSSTSKKSTSSa...", "..aSTSSSSTSa....", "...bbbbbbbb.....", "....bbbbbb......", "..aaSSSSSSaa....", ".aSSSSSSSSSSa...", ".aSSSSSSSSSSa...", "..bSSSSSSSSb....", "..aSSSSSSSSa....", "..aSSb..bSSa....", "..aSSb..bSSa....", "..aSSb..bSSa....", "...aa....aa....."], 'pal': {"S": "#f2cfcb", "a": "#e2b8b4", "b": "#c08c88", "E": "#151013", "T": "#8fd8e8", "W": "#ffffff", "K": "#151013"}}}},
    'cyberleek': {'frames': {'idle': {'rows': ["..lLLl..........", ".lLLLLl.........", ".lLLLLLl........", "..lLLLLl........", "...wWWWw........", "...wWWWWw.......", "..wWWWWWw.......", "..wWWWWWWw......", "..KKKKKKKKKK....", "..KKCCKKKCCK....", "..wWSSwwSSWw....", "...wWWWWWWw.....", "..KKBBBBBBKK....", ".CBbKKKKKKbBC...", ".CBbKKCCKKbBC...", "..bBBBBBBBBb....", "...BB....BB.....", "...KK....KK.....", "...BB....BB.....", "..KKK....KKK...."], 'pal': {"L": "#8fe04a", "l": "#3f9b2e", "W": "#dfeaa6", "w": "#a8bb70", "S": "#a8ecff", "K": "#101a33", "B": "#2a6ef0", "b": "#143a92", "C": "#4fe8ff"}}}},
    'chopper': {'frames': {'idle': {'rows': [".....hHHh.......", "....oMMMMMo.....", "...oMMMMMMMo....", "..oMMMMMMMMMo...", "..oMMLLMMMLLo...", "..oMMLLMMMLLo...", ".YoMMMMMMMMoY...", ".yoMMMmmmmmoy...", "....MMmmmmmM....", "...KKKKKKKKK....", ".WmWmVVVVVYy....", ".mMmmVKKKKVYy...", ".WmmVKTTTTKVW...", ".SSSSTTTTTTSS...", ".SSSTTTTTTTSS...", "..SSSSSSSSSS....", "..KKWWWWWWKK....", ".JJj......jJJ...", ".JJj......jJJ...", ".nnn......nnn..."], 'pal': {"H": "#e8e0c8", "h": "#b9ae90", "M": "#4a4a52", "m": "#2e2e34", "o": "#3b3b43", "L": "#cfd8e2", "S": "#d9a17c", "s": "#ad7452", "E": "#241f1c", "T": "#e0762c", "t": "#a84a12", "V": "#3f342a", "v": "#241c15", "K": "#1c1c20", "J": "#42506a", "j": "#2a3345", "Y": "#e8c23a", "y": "#a08320", "W": "#c8ccd4", "n": "#2b2320"}}}},
    'yoshi': {'frames': {'idle': {'rows': ["....GGllg.......", "..RGGWEllllg....", ".RRGGWElllllg...", ".RRGGGGGllllg...", ".RRGGGGlllllg...", ".RRGGGglllllg...", ".rRGGGglllllg...", "..rGWWWWWWWWg...", "..GWWWWWWWWWg...", "...WWWWWWWGg....", "....rGWWWWGg....", "...rRGGWWWWWg...", "..rRRGWWWWWWg...", "..rRRGWWWWWWg...", ".rRRGGGWWWWWg...", ".rGGGGGWWWGGg...", "...GGGG..GGGg...", "...OOOO..OOOg...", "...OOOO..OOOO...", "...YYYY..YYYY..."], 'pal': {"l": "#8fd95e", "G": "#63c23c", "g": "#3f9127", "h": "#2a6a19", "W": "#ffffff", "w": "#d5e2cc", "E": "#231d55", "M": "#7a2018", "R": "#e8544b", "r": "#b8352e", "O": "#d9743a", "o": "#a8542a", "Y": "#f2d35c"}}}},
    'flowser': {'frames': {'idle': {'rows': [".....Rr.R..R....", "..r.rRRrRRRr....", ".rRrRRRRRRRrRR..", "rLRNmrRRRRRRR...", "rmLNNMrRRrrRRR..", ".rmMNNNrNNNrNN..", "rmmmNAANLLLLNAN.", "rRmMNNNNLNNLNNm.", ".rRmMMMLLLLLLm..", ".rRRNANNANNAN...", "..RcvvvCMMVVMM..", ".CCcovvCNNVVVML.", "..cvvoCoLLVVvNN.", "CCcvvvCoNNVVvLL.", "..cooooCLLVVvNN.", ".CcvvvCoNNVVvLL.", "..cvoCMVLLVVvmL.", ".VvcvCMVVLvvMMm.", ".vVVvmMMvv.MMm..", "..vv.CCC...CCC.."], 'pal': {"L": "#d9c2ee", "M": "#b795d8", "m": "#8f6bb0", "o": "#6b4a87", "V": "#a05a9c", "v": "#7d3f78", "R": "#e8392f", "r": "#a81f18", "C": "#f0e0bc", "c": "#c9b283", "N": "#1a1620", "A": "#e8edf6"}}}},
}


def fabriquer(sortie):
    html = io.open(os.path.join(MOCKUPS, 'persos-hd.html'), encoding='utf-8').read()
    dessins = io.open(os.path.join(MOCKUPS, 'persos-hd.dessins.js'), encoding='utf-8').read()
    a = "import { CHARS } from '../js/data/characters.js';"
    b = "import { DESSINS } from './persos-hd.dessins.js';"
    assert html.count(a) == 1 and html.count(b) == 1, 'les imports du mockup ont changé'
    assert dessins.count('export const DESSINS') == 1
    html = html.replace(a, '// Version autonome : les deux sprites du jeu, recopiés.\nconst CHARS = ' + json.dumps(JEU) + ';')
    html = html.replace(b, dessins.replace('export const DESSINS', 'const DESSINS'))
    html = html.replace('<title>Persos HD</title>', '<title>Persos HD (autonome)</title>')
    # plus aucun chargement de fichier local : le fichier doit vivre seul
    assert "from '" not in html.split('<script type="module">', 1)[1], 'il reste un import'
    io.open(sortie, 'w', encoding='utf-8', newline='\n').write(html)
    return len(html)


if __name__ == '__main__':
    sortie = sys.argv[1] if len(sys.argv) > 1 else os.path.join(MOCKUPS, 'persos-hd-autonome.html')
    print(sortie, fabriquer(sortie), 'caractères')
