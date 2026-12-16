import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const tw = await import('/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs');
const twDir = '/opt/npm-tools/node_modules/tailwindcss/';
const css = readFileSync('src/index.css', 'utf8');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'vendor' ? [] : walk(p)) : /\.tsx?$/.test(f) ? [p] : []; });
const cand = new Set();
for (const f of walk('src')) for (const tok of readFileSync(f, 'utf8').split(/[\s"'`{}<>]+/)) if (tok && tok.length < 120) cand.add(tok);
const compiler = await tw.compile(css, {
  base: process.cwd(),
  loadStylesheet: async (id) => {
    const map = { tailwindcss: 'index.css', 'tailwindcss/preflight': 'preflight.css', 'tailwindcss/theme': 'theme.css', 'tailwindcss/utilities': 'utilities.css' };
    const file = twDir + (map[id] || id);
    return { path: file, base: twDir, content: readFileSync(file, 'utf8') };
  },
  loadModule: async () => { throw new Error('no modules'); },
});
mkdirSync('out', { recursive: true });
const out = compiler.build([...cand]);
writeFileSync('out/afiliado.css', out);
console.log('css bytes', out.length);
