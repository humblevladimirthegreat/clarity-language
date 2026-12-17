/**
 * The design search (docs/meta/design-search.md): measures what the grammar costs a learner and a speaker, for the
 * whole language, a family, or a candidate against the tree. The ranked terms are compared in order and never summed.
 */
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { applyCandidate, designCost, frequencyNote, RANKED_TERMS, readCandidate, REPORTED_TERMS, treeDesign, verdictOf, type Cost, type Terms } from "./lib/design-search/cost.js";
import { treeRates } from "./lib/design-search/frequency.js";

const cli = defineCli({
  summary: "The design search: the cost terms of the grammar, in their order, for the whole language and each family, or a candidate before and after.",
  flags: {
    cost: { type: "boolean", help: "print the cost terms" },
    family: { type: "string", multiple: true, help: "print only this family's line (a folder of src/grammar/)" },
    candidate: { type: "string", path: true, help: "a candidate JSON file: print each term before and after it, and the verdict" },
    json: { type: "boolean", help: "print the report as JSON" },
  },
  exits: { 0: "the report is printed", 2: "a bad flag, or no mode given" },
});

const ranked = (t: Terms): string => RANKED_TERMS.map((k) => `${k} ${t[k]}`).join(", ");
const reported = (t: Terms): string => REPORTED_TERMS.map((k) => `${k} ${t[k]}`).join(", ");

/** One family's or the language's lines: its ranked terms in order, then its reported terms apart. */
export function costLines(c: Cost): string[] {
  const p = c.parts;
  const exceptions = c.searchable ? `${p.listed} listed, ${p.traitDiffs} trait, ${p.unpredicted} cell` : `${p.listed} listed; not searchable: its cells count under rules and inventory only`;
  return [
    `${c.name}: ${ranked(c.terms)}`,
    `  exceptions: ${exceptions}; rules: ${p.rows} rows, ${p.wordRules} word rules, ${p.predicates} predicates; inventory: ${p.closedWords} closed words, ${p.pairings} pairings`,
    `  reported: ${reported(c.terms)}`,
  ];
}

/** The before-and-after lines of a candidate, ending in its verdict. */
export function candidateLines(name: string, before: Terms, after: Terms): string[] {
  const v = verdictOf(before, after);
  const line = (k: keyof Terms) => `  ${k}: ${before[k]} -> ${after[k]}${after[k] === before[k] ? "" : ` (${after[k] > before[k] ? "+" : ""}${after[k] - before[k]})`}`;
  const worse = REPORTED_TERMS.filter((k) => after[k] > before[k]);
  return [
    `candidate ${name}:`,
    ...RANKED_TERMS.map(line),
    "  reported:",
    ...REPORTED_TERMS.map((k) => `  ${line(k)}`),
    `  verdict: ${v.verdict}${v.term ? ` (${v.term} ${v.by})` : ""}${worse.length ? `; worsens ${worse.join(", ")}` : ""}`,
  ];
}

function run(argv: string[]): void {
  const { flags } = cli.read(argv);
  if (!flags.cost) cli.refuse("give a mode: --cost");
  const base = treeDesign();
  const table = treeRates();
  const note = frequencyNote(table, base.sets.keys());
  const byBand = `estimated by band: ${table.byBand.length ? table.byBand.join(", ") : "none"}`;
  const now = designCost(base, table);
  const families = flags.family.length ? now.families.filter((f) => flags.family.includes(f.name)) : now.families;
  const missing = flags.family.filter((f: string) => !now.families.some((c) => c.name === f));
  if (missing.length) cli.refuse(`no family ${missing.join(", ")}`);
  const candidate = flags.candidate ? readCandidate(flags.candidate) : undefined;
  const next = candidate ? designCost(applyCandidate(base, candidate), table) : undefined;
  if (flags.json) {
    console.log(JSON.stringify({ note, byBand: table.byBand, whole: now.whole, families, candidate: candidate && next ? { name: candidate.name, after: next.whole, verdict: verdictOf(now.whole.terms, next.whole.terms) } : undefined }, null, 2));
    return;
  }
  const lines = [note, byBand, ""];
  if (candidate && next) lines.push(...candidateLines(candidate.name, now.whole.terms, next.whole.terms));
  else {
    if (!flags.family.length) lines.push(...costLines(now.whole), "");
    for (const f of families) lines.push(...costLines(f));
  }
  console.log(lines.join("\n"));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) run(process.argv.slice(2));
