// E3: agent summaries for the twenty H3s of `## Talking about someone` in say-people-places.md.
// Usage (from the checkout root): node docs/proposals/run-state/grammar-newcomer-rewrite/e3-summaries.mjs apply|remove [summaries file]
import { readFileSync, writeFileSync } from "node:fs";

const page = "docs/grammar/say-people-places.md";
const mode = process.argv[2];
const file = process.argv[3] ?? "docs/proposals/run-state/grammar-newcomer-rewrite/e3-summaries.txt";
if (mode !== "apply" && mode !== "remove") throw new Error("usage: e3-summaries.mjs apply|remove [file]");
const lines = readFileSync(page, "utf8").split("\n");
const h2 = lines.findIndex((l) => l.startsWith("## Talking about someone"));
const h2end = () => lines.findIndex((l, i) => i > h2 && l.startsWith("## "));

if (mode === "remove") {
  let n = 0;
  for (let i = h2end() - 1; i > h2; i--) if (lines[i].startsWith("<!-- Agent summary:")) (lines.splice(i, 1), n++);
  console.log(`removed ${n} summaries`);
} else {
  const entries = readFileSync(file, "utf8").split(/^@@ /m).slice(1).map((c) => {
    const nl = c.indexOf("\n");
    return { key: c.slice(0, nl).trim(), text: c.slice(nl + 1).trim() };
  });
  for (const { key, text } of entries) {
    if (!text || text.includes("\n") || text.includes("-->")) throw new Error(`bad summary for ${key}`);
    const heads = [];
    for (let i = h2; i < h2end(); i++) if (lines[i].startsWith("### ") && lines[i].includes(key)) heads.push(i);
    if (heads.length !== 1) throw new Error(`"${key}": ${heads.length} headings`);
    let at = heads[0] + 1;
    if (lines[at].startsWith("<a id=")) at++;
    if (lines[at].startsWith("<!-- Agent summary:")) throw new Error(`"${key}" already has a summary`);
    lines.splice(at, 0, `<!-- Agent summary: ${text} -->`);
  }
  console.log(`applied ${entries.length} summaries`);
}
writeFileSync(page, lines.join("\n"));
