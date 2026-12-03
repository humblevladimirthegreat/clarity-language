// The H2/H3 sections one plan's own commits changed in REV..CLOSE, located on today's pages, as a brief's list.
// Run: npx tsx docs/proposals/run-state/grammar-newcomer-rewrite/plan-sections.ts REV CLOSE 'SUBJECT-REGEX'
// Skips tool commits (npm run, --write, ratchet, test-doc-reads). Leaves out a section this rewrite has
// since redone (a rewrite unit touched its page after CLOSE and its text changed). Ids gone from today's
// pages are listed last: map each through docs/grammar/.vitepress/lib/hash-redirect.ts by hand.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { idsAt, showAt } from "../../../../scripts/lib/grammar-git.ts";
import { changedSections, pageSections } from "../../../../src/lint/sections.ts";

const [rev, close, subj] = process.argv.slice(2);
if (!rev || !close || !subj) { console.error("usage: plan-sections.ts REV CLOSE 'SUBJECT-REGEX'"); process.exit(2); }
const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 });
const re = new RegExp(subj);
const commits = git("log", "--reverse", "--format=%H\t%s", `${rev}..${close}`, "--", "docs/grammar").trim().split("\n")
  .map((l) => l.split("\t")).filter(([, s]) => re.test(s) && !/npm run|--write|ratchet|test-doc-reads/.test(s));
const hits = new Map<string, Set<string>>();
for (const [sha] of commits) {
  for (const f of git("diff-tree", "--no-commit-id", "--name-only", "-r", sha, "--", "docs/grammar").trim().split("\n")) {
    if (!f.endsWith(".md")) continue;
    const after = showAt(sha, f);
    if (after == null) continue;
    for (const c of changedSections(showAt(`${sha}^`, f), after, () => undefined)) {
      if (c.reason === "context") continue;
      if (!hits.has(f)) hits.set(f, new Set());
      hits.get(f)!.add(c.id);
    }
  }
}
const text = (md: string | null, id: string) => {
  if (!md) return null;
  const s = pageSections(md);
  return [s.lead, ...s.sections].find((x) => x.id === id)?.lines.join("\n").trim() ?? null;
};
const now = idsAt("HEAD");
const out = new Map<string, { id: string; a: number; b: number }[]>();
const lost: string[] = [], redone: string[] = [];
for (const [page, ids] of hits) {
  for (const id of ids) {
    const pages = id === "(lead)" ? [page] : now.get(id);
    if (!pages?.length) { lost.push(`${page}#${id}`); continue; }
    const cur = pages.includes(page) ? page : pages[0];
    let md: string;
    try { md = readFileSync(cur, "utf8"); } catch { lost.push(`${page} ${id}`); continue; }
    const s = pageSections(md);
    const sec = [s.lead, ...s.sections].find((x) => x.id === id);
    if (!sec) { lost.push(`${cur}#${id}`); continue; }
    const units = git("log", "--format=%s", `${close}..HEAD`, "--", cur).split("\n")
      .filter((x) => /^grammar-newcomer-rewrite [BIXHC]\d+b?[:,]/.test(x));
    if (units.length && text(md, id) !== text(showAt(close, page), id)) { redone.push(`${cur}#${id}`); continue; }
    if (!out.has(cur)) out.set(cur, []);
    out.get(cur)!.push({ id, a: sec.line + 1, b: sec.end });
  }
}
const rank = (p: string) => ["/beginner/", "/intermediate/", "/advanced/", "/claritish/", "/cheat-sheets/", ""].findIndex((k) => p.includes(k));
[...out.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)).forEach((page, i) => {
  const parts = out.get(page)!.sort((p, q) => p.a - q.a);
  console.log(`${i + 1}. ${page.replace("docs/grammar/", "")}: ${parts.map((p) => `${p.id} ${p.a}-${p.b}`).join("; ")}`);
});
console.log(`${commits.length} commits; redone since: ${redone.join(", ") || "none"}`);
if (lost.length) console.log(`not found today: ${lost.join(", ")}`);
