// Accept / reject baseline for simplify-numbers-prefix-rule: collect backticked spans on the two prefix pages
// plus every reject spelling in numeric-prefixes.ts, run rejection-of on them in one batch.
// usage: node docs/plans/run-state/simplify-numbers-prefix-rule/prefix-forms.mjs <out-file-name>   (e.g. prefix-forms-before.txt)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
const dir = "docs/plans/run-state/simplify-numbers-prefix-rule";
const out = process.argv[2] ?? "prefix-forms-before.txt";
const listFile = `${dir}/prefix-forms.txt`;
let forms;
if (existsSync(listFile) && out !== "prefix-forms-before.txt") {
  forms = readFileSync(listFile, "utf8").split("\n").filter(Boolean);
} else {
  const set = new Set();
  for (const page of ["docs/grammar/advanced/numeric-derivation.md", "docs/grammar/advanced/more-numeric-prefixes.md"]) {
    const text = readFileSync(page, "utf8");
    for (const m of text.matchAll(/`([^`\n]+)`/g)) { const s = m[1].trim(); if (s) set.add(s); }
  }
  const rows = readFileSync("src/grammar/numeric-prefixes.ts", "utf8");
  for (const m of rows.matchAll(/reject:\s*\[([^\]]*)\]/g)) {
    for (const q of m[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) set.add(q[1]);
  }
  forms = [...set].sort();
  writeFileSync(listFile, forms.join("\n") + "\n");
}
const r = spawnSync("npx", ["tsx", "scripts/rejection-of.ts", ...forms], { encoding: "utf8", maxBuffer: 1 << 26 });
if (r.status !== 0) { console.error(r.stderr.slice(-2000)); process.exit(1); }
writeFileSync(`${dir}/${out}`, r.stdout);
console.log(`${forms.length} forms -> ${dir}/${out} (${r.stdout.split("\n").filter(Boolean).length} lines)`);
