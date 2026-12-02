import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const tw = await import('/opt/npm-tools/node_modules/tailwindcss/dist/lib.mjs');
const twDir = '/opt/npm-tools/node_modules/tailwindcss/';
const css = readFileSync('src/index.css', 'utf8');
const files = ['src/App.tsx', ...readdirSync('src/components').map((f) => 'src/components/' + f)];
const cand = new Set();
for (const f of files) for (const tok of readFileSync(f, 'utf8').split(/[\s"'`{}<>]+/)) if (tok && tok.length < 120) cand.add(tok);
const compiler = await tw.compile(css, {
  base: process.cwd(),
  loadStylesheet: async (id, base) => {
    const map = { tailwindcss: 'index.css', 'tailwindcss/preflight': 'preflight.css', 'tailwindcss/theme': 'theme.css', 'tailwindcss/utilities': 'utilities.css' };
    const file = twDir + (map[id] || id);
    return { path: file, base: twDir, content: readFileSync(file, 'utf8') };
  },
  loadModule: async () => { throw new Error('no modules'); },
});
const out = compiler.build([...cand]);
writeFileSync('out/app.css', out);
console.log('css bytes', out.length, 'candidates', cand.size);
