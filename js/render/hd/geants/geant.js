// ---------------------------------------------------------------------------
// LES GÉANTS (ch. 10 : le kaiju de Kael, le Swag Frisbee Zord) : un atlas de pièces, des poses, un canvas.
// Module autonome : aucune dépendance, rien ne l'appelle encore.
//
//   import { KAIJU } from './kaiju.js';
//   import { chargerGeant, dessinerGeant, dureeGeant } from './geant.js';
//   const kaiju = await chargerGeant(KAIJU, new URL('./kaiju.png', import.meta.url));
//   dessinerGeant(ctx, kaiju, 'attente', secondes, x, ySol, { echelle: 2 });
//
// x = milieu des pieds, ySol = ligne du sol. La fonction rend les points utiles
// de l'image affichée, en coordonnées du canvas : la bouche (départ du rayon),
// la gueule du crocodile, la bouche du canon, avec leur angle en degrés.
// Marche : le décor avance de donnees.foulee pixels (x echelle) par cycle de 'pas' (ou 'roule').
// Zord : { sans: ['disque'] } cache le disque pendant qu'il vole ; pour dessiner le
// disque volant en même temps que le robot, lui donner son propre creerGeant (même geant.image).
// Atlas en plusieurs images (donnees.feuilles) : chargerGeant les trouve à côté de l'adresse donnée.
//
// Tout se pose au pixel entier : une pièce tournée est déjà dessinée dans
// l'atlas, et les ondulations décalent des rangées ou des colonnes entières.
// ---------------------------------------------------------------------------

// Chaque géant peut donner les siennes (donnees.marge, donnees.milieu) ; sinon, celles du kaiju.
const MARGE = 130;                 // place autour de la toile : ailes ouvertes, bras tendu
const MILIEU = 325;                // milieu des pieds dans le dessin

export async function chargerGeant(donnees, adresse) {
  const charger = async (a) => { const image = new Image(); image.src = String(a); await image.decode();
    // gardée décodée : sinon le navigateur la redécode au milieu du combat (près d'une seconde)
    try { return await createImageBitmap(image); } catch (e) { return image; } };
  const images = await Promise.all((donnees.feuilles || ['']).map((nom) => charger(nom ? new URL(nom, new URL(adresse, document.baseURI)) : adresse)));
  return creerGeant(donnees, images.length > 1 ? images : images[0], (l, h) => Object.assign(document.createElement('canvas'), { width: l, height: h }));
}

export function creerGeant(donnees, image, faireCanvas) {
  const marge = donnees.marge ?? MARGE, milieu = donnees.milieu ?? MILIEU;
  const toile = faireCanvas(donnees.largeur + 2 * marge, donnees.hauteur + 2 * marge);
  return { donnees, image, feuilles: [].concat(image), marge, milieu, toile, ctx: toile.getContext('2d'), cle: '' };
}

export function dureeGeant(geant, anim) {
  return geant.donnees.anims[anim].images.length / geant.donnees.ips;
}

export function numeroImage(geant, anim, t) {
  const a = geant.donnees.anims[anim], n = a.images.length, i = Math.floor(t * geant.donnees.ips + 1e-6);
  return a.boucle ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i));
}

// Décalage d'une rangée (ou colonne) à la distance d de l'attache.
function onde(w, v) {
  const d = v - w[1], loin = Math.abs(d), g = Math.min(1.3, loin / w[6]);
  const souple = w[3] ? w[3] * g * Math.sqrt(g) * Math.sin(w[5] + w[4] * d) : 0;
  return Math.round(w[2] * d + souple);
}

function poserPiece(ctx, geant, s, x, y, w) {
  const { feuilles, marge, donnees: { hauteurFeuille } } = geant, [, , sx, rang, l, h, px, py] = s;
  const f = hauteurFeuille ? Math.floor(rang / hauteurFeuille) : 0, image = feuilles[f], sy = f ? rang - f * hauteurFeuille : rang;
  const X = x + px + marge, Y = y + py + marge;
  if (!w) { ctx.drawImage(image, sx, sy, l, h, X, Y, l, h); return; }
  const colonnes = w[0] === 1, n = colonnes ? l : h, o = colonnes ? px : py;
  for (let i = 0; i < n;) {        // bandes de même décalage, d'un seul tracé
    const k = onde(w, o + i);
    let j = i + 1;
    while (j < n && onde(w, o + j) === k) j++;
    if (colonnes) ctx.drawImage(image, sx + i, sy, j - i, h, X + i, Y + k, j - i, h);
    else ctx.drawImage(image, sx, sy + i, l, j - i, X + k, Y + i, l, j - i);
    i = j;
  }
}

// Compose l'image native (sans agrandissement) ; gardée tant qu'elle ne change pas.
export function composerGeant(geant, anim, i, tic = 0, sans = []) {
  const { donnees, toile, ctx, marge } = geant;
  const cle = `${anim}/${i}/${tic}/${sans}`;
  if (geant.cle === cle) return toile;
  geant.cle = cle;
  ctx.clearRect(0, 0, toile.width, toile.height);
  let numero = 0;
  for (const [k, x, y, w] of donnees.anims[anim].images[i].t) {
    const s = donnees.images[k];
    if (sans.includes(donnees.pieces[s[0]])) continue;
    poserPiece(ctx, geant, s, x, y, w);
    for (const [cx, cy] of s[8] || []) {                       // les puces clignotent chacune à leur tour
      if ((tic + numero++ * 5) % 12 > 2) continue;
      const dx = w && w[0] === 0 ? onde(w, s[7] + cy) : 0, dy = w && w[0] === 1 ? onde(w, s[6] + cx) : 0;
      ctx.fillStyle = donnees.eteinte;
      ctx.fillRect(x + s[6] + cx + dx + marge - 1, y + s[7] + cy + dy + marge - 1, 3, 3);
    }
  }
  return toile;
}

export function dessinerGeant(ctx, geant, anim, t, x, ySol, { echelle = 1, miroir = false, opacite = 1, sans = [] } = {}) {
  const i = numeroImage(geant, anim, t), { donnees, marge, milieu } = geant;
  const toile = composerGeant(geant, anim, i, Math.floor(t * 8), sans), sens = miroir ? -1 : 1;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha *= opacite;
  ctx.translate(Math.round(x), Math.round(ySol));
  ctx.scale(sens * echelle, echelle);
  ctx.drawImage(toile, -milieu - marge, -donnees.sol - marge);
  ctx.restore();
  const points = {};
  for (const [nom, [px, py, angle]] of Object.entries(donnees.anims[anim].images[i].p)) {
    points[nom] = { x: Math.round(x) + sens * (px - milieu) * echelle, y: Math.round(ySol) + (py - donnees.sol) * echelle, angle: sens * angle };
  }
  return points;
}
