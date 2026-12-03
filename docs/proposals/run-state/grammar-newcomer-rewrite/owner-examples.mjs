import fs from 'node:fs';
import path from 'node:path';
const root = 'docs/grammar';
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/cheat-sheets|\.vitepress|node_modules|claritish|reviews/.test(p)) walk(p); } else if (p.endsWith('.md') && !/english\.md|say-|review/.test(p)) files.push(p); } })(root);
const triples = [];
for (const f of files) {
  const L = fs.readFileSync(f, 'utf8').split('\n');
  for (let i = 0; i < L.length - 4; i++) {
    const m = /^> `([^`]+)`\s*$/.exec(L[i]);
    if (m && L[i + 2]?.startsWith('> ') && L[i + 4]?.startsWith('> "')) triples.push({ f, i: i + 1, form: m[1], gloss: L[i + 2].slice(2), tr: L[i + 4].slice(2) });
  }
}
const wants = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
for (const [re, hint, n] of wants) {
  const r = new RegExp(re);
  let hits = triples.filter(t => r.test(t.form));
  const pref = hits.filter(t => t.f.includes(hint));
  hits = [...pref, ...hits.filter(t => !t.f.includes(hint))].sort((a, b) => 0).slice(0, Number(n || 2));
  console.log(`## ${re} (${hint})`);
  for (const t of hits) console.log(`${t.f.replace('docs/grammar/', '')}:${t.i}\n  ${t.form}\n  ${t.gloss}\n  ${t.tr}`);
}
