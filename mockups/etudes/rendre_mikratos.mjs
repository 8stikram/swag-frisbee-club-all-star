import { writeFileSync } from 'node:fs';
const [q, sortie, ...T] = process.argv.slice(2); const m = await import('./decor_mikratos_' + q + '.mjs'); const r = m.creer();
for (const s of (T.length ? T : [2.3])) { const d = performance.now(); r.image(+s); const im = r.image(+s); writeFileSync(sortie + '_' + s + '.rgba', new Uint8Array(im.px.buffer)); console.log(q, s, ((performance.now() - d) / 2).toFixed(0) + ' ms/image'); }
