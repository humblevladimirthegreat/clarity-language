#!/usr/bin/env tsx
/**
 * The free report on the English helper ([english-helper.md](../docs/meta/procedures/english-helper.md#free-report)):
 * what its prompt gives a writer for each test sentence, with no model call.
 *
 *   covered   an accepted answer's every word is in the reference (coverage.ts); `npm test` holds this at every item
 *   found     share of an accepted answer's roots listed for the English words, and shown anywhere in the task text
 *   gaps      share of content words the analyzer has no word for, not even a lead
 *   verify    `--verify` on the accepted answers (its false alarms), and on drafts with one planted error (its catches)
 *
 * Nothing here is held to a baseline: the analyzer's lookups are leads, the reference is what a writer needs, and that
 * is held by a test. Read the worklist to improve the leads.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { serializeCsv } from "../src/csv.js";
import { defineCli } from "../src/define-cli.mjs";
import { analyzeEnglish } from "../src/english-helper/analyze.js";
import { lineLabels, shownLabels } from "../src/english-helper/coverage.js";
import { taskText, wordLines, type PromptSources } from "../src/english-helper/llm-prompt.js";
import { loadHelperData, loadReference } from "../src/english-helper/load.js";
import { plantErrors, plantFlagged, PLANT_KINDS } from "../src/english-helper/plant.js";
import { checkpointItems, wildItems, type TestItem } from "../src/english-helper/test-sets.js";
import { verifyDraft, type Verified } from "../src/english-helper/verify.js";
import { BANDS } from "../src/lint/learning-order.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { loadPromptContext } from "../src/parse/llm-examples.js";
import { morphGlossLine } from "../src/parse/morph-gloss.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";

const cli = defineCli({
  summary:
    "The free report on the English helper (docs/meta/procedures/english-helper.md#free-report): for each checkpoint item\n" +
    "and wild sentence, whether the prompt's reference covers an accepted answer, whether the words looked up for the\n" +
    "English include the answer's roots, and which words have no lead. About a minute; no model calls. Holds nothing to a\n" +
    "baseline: `npm test` checks the coverage.",
  flags: {
    set: { type: "string", value: "SET", default: "both", choices: ["checkpoint", "wild", "both"], help: "which test sentences" },
    verify: { type: "boolean", help: "also score `--verify` on the accepted answers and on planted errors (about a minute more)" },
  },
});
const { flags } = cli.parse(process.argv.slice(2));

const tables = loadDefaultTables();
const context = loadPromptContext(tables);
const sources: PromptSources = { data: loadHelperData(), context, reference: loadReference(tables, context.index), tables };
const shown = shownLabels(sources.reference);
const roots = new Set(sources.reference.vocabulary.flatMap((v) => v.labels));

type Miss = { set: string; source: string; band: string; kind: "not covered" | "not found" | "gap" | "verify false alarm" | "verify blind spot"; word: string; english: string };
const worklist: Miss[] = [];
const percent = (part: number, whole: number) => (whole ? `${((100 * part) / whole).toFixed(1)}%` : "-");
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;

function report(name: string, items: readonly TestItem[]): void {
  const count = { covered: 0, answered: 0, roots: 0, listed: 0, anywhere: 0, words: 0, gaps: 0, answers: 0, clean: 0 };
  const plants = new Map(PLANT_KINDS.map((kind) => [kind, { planted: 0, caught: 0 }]));
  const chars: number[] = [];
  const gapsByBand = new Map<string, { words: number; gaps: number }>();
  for (const item of items) {
    const miss = (kind: Miss["kind"], word: string) => worklist.push({ set: name, source: item.source, band: item.band, kind, word, english: item.english });
    const analysis = analyzeEnglish(sources.data, item.english);
    const task = taskText([{ english: item.english, analysis }], sources);
    chars.push(task.length);
    const spans = (text: string) => new Set([...text.matchAll(/`([^`]+)`/g)].flatMap((m) => m[1]!.split(/[\s|[\]]+/)).flatMap((w) => (w ? lineLabels(w) : [])));
    const lines = wordLines(analysis, tables, sources.data);

    const slots = analysis.clauses.flatMap((c) => c.slots).filter((s) => !s.skipped && (["noun", "verb", "adjective", "adverb"] as string[]).includes(s.cls));
    const band = gapsByBand.get(item.band) ?? { words: 0, gaps: 0 };
    for (const slot of slots) {
      band.words++;
      if (!lines.some((l) => l.startsWith(`- *${slot.text}*: no word of its own`))) continue;
      band.gaps++;
      miss("gap", slot.lemma);
    }
    gapsByBand.set(item.band, band);

    if (item.answers.length) {
      count.answered++;
      const answers = item.answers.map((a) => lineLabels(morphGlossLine(a, tables, { strict: true })));
      const missing = answers.map((labels) => labels.filter((l) => shown.cover(l) === "missing"));
      if (missing.some((m) => !m.length)) count.covered++;
      else for (const label of new Set(missing[0])) miss("not covered", label);
      const listed = spans(lines.join("\n"));
      const anywhere = spans(task);
      // The accepted answer the lookup comes closest to: another answer's roots are no miss.
      const byAnswer = answers.map((labels) => [...new Set(labels.filter((l) => roots.has(l)))]);
      const best = [...byAnswer].sort((a, b) => b.filter((l) => listed.has(l)).length / (b.length || 1) - a.filter((l) => listed.has(l)).length / (a.length || 1))[0]!;
      count.roots += best.length;
      count.listed += best.filter((l) => listed.has(l)).length;
      count.anywhere += best.filter((l) => anywhere.has(l)).length;
      for (const label of best) if (!listed.has(label)) miss("not found", label);
    }
    if (flags.verify) {
      let main: Verified | undefined;
      for (const answer of item.answers) {
        const v = verifyDraft(item.english, answer, tables, sources.data, analysis);
        count.answers++;
        const alarms = (v.words ?? []).filter((w) => w.check);
        if (!v.error && !alarms.length && !v.unknown.length) count.clean++;
        else miss("verify false alarm", v.error ?? [...alarms.map((w) => w.raw), ...v.unknown.map((w) => w.raw)].join(" "));
        if (!v.error) main ??= v;
      }
      for (const plant of main ? plantErrors(main.ageben, main.words ?? []) : []) {
        const flagged = plantFlagged(verifyDraft(item.english, plant.draft, tables, sources.data, analysis), plant);
        if (flagged === undefined) continue;
        const tally = plants.get(plant.kind)!;
        tally.planted++;
        if (flagged) tally.caught++;
        else miss("verify blind spot", `${plant.from} → ${plant.to}`);
      }
    }
  }
  const gaps = [...gapsByBand.values()].reduce((sum, b) => ({ words: sum.words + b.words, gaps: sum.gaps + b.gaps }), { words: 0, gaps: 0 });
  console.log(`${name}: ${items.length} sentences`);
  if (count.answered) {
    console.log(`  covered   ${percent(count.covered, count.answered)} (${count.covered} of ${count.answered})`);
    console.log(`  found     ${percent(count.listed, count.roots)} of the answers' roots listed for the English, ${percent(count.anywhere, count.roots)} anywhere in the task text`);
  }
  console.log(`  gaps      ${percent(gaps.gaps, gaps.words)} of content words (${BANDS.map((b) => `${b} ${percent(gapsByBand.get(b)?.gaps ?? 0, gapsByBand.get(b)?.words ?? 0)}`).join(", ")})`);
  console.log(`  task text ${median(chars)} chars (median)`);
  if (flags.verify && count.answers) {
    console.log(`  verify    ${percent(count.clean, count.answers)} of accepted answers pass; planted errors caught: ${[...plants].map(([kind, p]) => `${kind} ${percent(p.caught, p.planted)}`).join(", ")}`);
  }
}
if (flags.set !== "wild") report("checkpoint", checkpointItems());
if (flags.set !== "checkpoint") report("wild", wildItems());

const out = tmpPath("out", "english-helper-worklist.csv");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, serializeCsv(["set", "source", "band", "kind", "word", "english"], worklist));
console.log(`Worklist: ${tmpRel("out", "english-helper-worklist.csv")} (${worklist.length} rows)`);
