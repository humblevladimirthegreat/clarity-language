/**
 * Two modes of `grammar-rows` over the agent summaries: `--own-summaries`, the coverage report and the bulk move of
 * summaries into the grammar files (src/grammar/own-summaries.ts, write-own-text.ts), and `--summary-only`, the rows
 * only a summary backs (src/grammar/summary-only.ts). Each writes its report under tmp/out/ and prints its counts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { invariant } from "../../src/assert.js";
import { stripFormTags } from "../../src/forms/form-tag.js";
import { citesIn } from "../../src/grammar/check.js";
import { GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import { ownTextChanges, pairSentences, planOwnText, sentencesByHeading, type OwnTextPlan, type SentencePair } from "../../src/grammar/own-summaries.js";
import { slotString, type Inventory } from "../../src/grammar/render.js";
import { holders, offers, summaryOnlyPairs, type SummaryOnlyPair } from "../../src/grammar/summary-only.js";
import { pageSentences, renderedPages } from "../../src/grammar/summary-text.js";
import type { SectionsOf } from "../../src/grammar/teaching.js";
import { writeOwnText } from "../../src/grammar/write-own-text.js";
import type { GrammarFile, Slot } from "../../src/grammar/types.js";
import { BANDS, withinSection } from "../../src/lint/learning-order.js";
import { GRAMMAR_DIR, REPO_ROOT } from "../../src/repo-paths.js";
import { tmpPath, tmpRel } from "../../src/tmp-paths.js";
import { sectionProse } from "../outline.ts";
import { clipTo } from "./build-output.ts";
import { git } from "./git-run.ts";
import { showAt } from "./grammar-git.ts";

const COVERAGE = ["summary-coverage.md"] as const;
const SUMMARY_ONLY = ["summary-only.md"] as const;
const BY_SECTION = ["summary-only-sections.md"] as const;
const TABLE_ROW_WIDTH = 160;
const MAX_LINES = 30;

function writeReport(parts: readonly string[], lines: readonly string[]): string {
  const path = tmpPath("out", ...parts);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  return tmpRel("out", ...parts);
}

/** A stage page's text at a commit, by name, in whichever stage folder held it then; undefined where none did. */
function pageAt(base: string, page: string): string | undefined {
  for (const band of BANDS) {
    const text = showAt(base, join(relative(REPO_ROOT, GRAMMAR_DIR), band, page));
    if (text !== null) return text;
  }
  return undefined;
}

function forkFromMain(): string {
  const fork = git(REPO_ROOT, "merge-base", "main", "HEAD");
  if (!fork.ok) throw new Error(`no fork from main (${fork.out}): name the base commit with --base REF`);
  return fork.out;
}

const MARK: Record<SentencePair["kind"], string> = { same: "=", reworded: "~", lost: "-", new: "+" };
const pairLines = (p: SentencePair): string[] => (p.kind === "reworded" ? [`~ base: ${p.base}`, `  now:  ${p.now}`] : [`${MARK[p.kind]} ${p.base ?? p.now}`]);

/** `--own-summaries`: the coverage report of the pages, and with `write` the move of those no file lists; false when a move is refused. */
export function ownSummaries(pages: readonly string[], options: { base?: string | undefined; write: boolean; sectionsOf: SectionsOf; files?: readonly GrammarFile[] }): boolean {
  const files = options.files ?? GRAMMAR_SOURCES;
  const base = options.base ?? forkFromMain();
  const rendered = renderedPages(files);
  const plans: OwnTextPlan[] = [];
  const unjudged: string[] = [];
  const lines = [`# Agent summary coverage`, "", `Each summary sentence at ${base} beside the one the render gives: \`=\` the same, \`~\` worded anew, \`-\` no counterpart in the render, \`+\` none at the base.`];
  const total: Record<SentencePair["kind"], number> = { same: 0, reworded: 0, lost: 0, new: 0 };
  const perPage: string[] = [];
  const tally = (n: Record<SentencePair["kind"], number>) => `${n.same} the same, ${n.reworded} worded anew, ${n.lost} only at the base, ${n.new} only in the render`;
  for (const page of pages) {
    const sections = options.sectionsOf(page);
    invariant(sections, `no grammar page ${page}`);
    let now: Map<string, string[]>;
    const notes: string[] = [];
    if (rendered.has(page)) now = new Map([...pageSentences(page, files)].map(([id, own]) => [id, own.map((s) => s.says)]));
    else {
      const home = files.find((f) => f.summaries?.judged.includes(page))?.file;
      const plan = planOwnText(page, sections, files, home ?? "");
      if (home) plans.push(plan);
      else if (!sections.markdown.includes("<!-- Agent summary:")) continue;
      else unjudged.push(page);
      now = new Map(plan.sections.map((s) => [s.anchor.slice(page.length + 1), s.sentences.map((x) => x.says)]));
      for (const u of plan.unowned) notes.push(`no owner: ${u.anchor}: ${u.text}`);
      for (const e of plan.droppedEntries) notes.push(`entry that goes, since a row or another entry owns its sentence: ${e.kind} ${e.anchor} (${e.file}): "${e.quote}", why: ${e.why}`);
      for (const r of plan.rehome) notes.push(`to rehome, a quote only the summary holds: ${r.owner} (${r.file}) ${r.anchor}: "${r.quote}"`);
    }
    const before = sentencesByHeading(pageAt(base, page) ?? "");
    const count: Record<SentencePair["kind"], number> = { same: 0, reworded: 0, lost: 0, new: 0 };
    const body: string[] = [];
    for (const id of new Set([...now.keys(), ...before.keys()])) {
      const pairs = pairSentences(before.get(id) ?? [], now.get(id) ?? []);
      for (const p of pairs) count[p.kind]++;
      body.push("", `### ${page}#${id}`, "", ...pairs.flatMap(pairLines));
    }
    for (const k of Object.keys(total) as SentencePair["kind"][]) total[k] += count[k];
    const line = `${page}${rendered.has(page) ? " (rendered)" : ""}: ${tally(count)}`;
    perPage.push(line);
    lines.push("", `## ${line}`, ...(notes.length ? ["", ...notes.map((n) => `- ${n}`)] : []), ...body);
  }
  const report = writeReport(COVERAGE, lines);
  if (perPage.length <= MAX_LINES) for (const l of perPage) console.log(`grammar-rows --own-summaries ${l}`);
  const count = (of: (p: OwnTextPlan) => readonly unknown[]) => plans.reduce((n, p) => n + of(p).length, 0);
  console.log(`grammar-rows --own-summaries: ${tally(total)}, on ${pages.length} page(s) against ${base.slice(0, 12)}; report in ${report}`);
  if (plans.length)
    console.log(`grammar-rows --own-summaries: ${plans.length} page(s) not listed yet: ${count((p) => p.unowned)} sentence(s) with no owner, ${plans.reduce((n, p) => n + p.cites.reduce((m, c) => m + c.drop.length, 0), 0)} summary quote(s) to drop, ${count((p) => p.rehome)} to rehome, ${count((p) => p.droppedEntries)} entr(ies) to drop`);
  if (unjudged.length) console.log(`no file judges the summaries of ${unjudged.join(", ")}: --write needs one (\`grammar-rows --add-verdicts\`, a judge line)`);
  if (!options.write) return true;
  if (unjudged.length || plans.some((p) => p.unowned.length)) {
    console.error("grammar-rows --own-summaries --write: nothing written, since a page has no home or a sentence no owner (above and in the report)");
    return false;
  }
  // Every source is rewritten before any is saved, so a file that cannot be leaves the others as they were.
  const written = [...ownTextChanges(plans)].map(([file, change]) => {
    const path = join(REPO_ROOT, file);
    return { path, source: writeOwnText(files.find((f) => f.file === file)!, readFileSync(path, "utf8"), change) };
  });
  for (const w of written) writeFileSync(w.path, w.source);
  console.log(`grammar-rows --own-summaries --write: ${plans.length} page(s) moved into ${written.length} grammar file(s); now run \`npm run grammar-rows -- --render --write ${plans.map((p) => p.page).join(" ")}\``);
  return true;
}

const KINDS = ["prose", "example", "table", "nothing"] as const;
type Offered = Record<(typeof KINDS)[number], number>;
const offered = (pairs: readonly SummaryOnlyPair[]): Offered => {
  const n: Offered = { prose: 0, example: 0, table: 0, nothing: 0 };
  for (const p of pairs) n[offers(p)]++;
  return n;
};
const offeredLine = (pairs: readonly SummaryOnlyPair[]): string => {
  const n = offered(pairs);
  return `${pairs.length} pair(s) of ${new Set(pairs.map((p) => `${p.file} ${p.owner}`)).size} row(s): ${n.prose} with a prose sentence, ${n.example} with an example only, ${n.table} with a table row only, ${n.nothing} with none`;
};

/** What the row behind a pair says: its summary (a word rule's feature), its status and its slots, a member's own fields over its row's. */
function rowSays(p: SummaryOnlyPair, files: readonly GrammarFile[]): string {
  const named = files.filter((f) => f.file === p.file).flatMap(holders).filter((h) => h.owner === p.owner);
  // Two holders may share a name: the one that quotes the section is the pair's.
  const holder = named.find((h) => citesIn(h.value).some((c) => c.anchor === p.anchor && c.quote === p.quotes[0]));
  invariant(holder, `${p.file}: no row ${p.owner} quotes ${p.anchor}`);
  const row = { ...holder.source, ...holder.value } as { summary?: string; feature?: string; status?: string; slots?: Slot[] };
  return [row.summary ?? row.feature ?? "no summary", row.status ?? "no status", `slots: ${row.slots?.map(slotString).join(", ") || "none"}`].join(" | ");
}

/** The pairs by section: each pair with what its row says, its quotes and its candidates, then the section's prose, once (a section inside another listed one points to it). */
export function sectionLines(pairs: readonly SummaryOnlyPair[], files: readonly GrammarFile[], sectionsOf: SectionsOf): string[] {
  const listed = [...Map.groupBy(pairs, (p) => p.anchor)].map(([anchor, own]) => {
    const [page = "", id = ""] = anchor.split("#");
    const sections = sectionsOf(page);
    const section = sections?.anchors.get(id);
    invariant(sections && section, `${anchor}: a pair's section is on its page`);
    return { anchor, own, section, markdown: sections.markdown.slice(section.offset, section.end) };
  });
  return listed.flatMap(({ anchor, own, section, markdown }) => {
    const outer = listed.find((o) => o.section !== section && o.section.page === section.page && withinSection(o.section, section));
    return [
      "",
      `## ${anchor}: ${own.length} pair(s)`,
      ...own.flatMap((p) => [
        "",
        `### ${p.owner} (${p.file})`,
        `- row: ${rowSays(p, files)}`,
        ...p.quotes.map((q) => `- quote: ${q}`),
        ...p.prose.map((t) => `- prose: ${stripFormTags(t)}`),
        ...p.examples.map((t) => `- example: ${t}`),
        ...p.table.map((t) => `- table row: ${clipTo(stripFormTags(t), TABLE_ROW_WIDTH)}`),
        ...(offers(p) === "nothing" ? ["- offers: nothing with one of its forms"] : []),
      ]),
      "",
      ...(outer ? [`Prose: under ${outer.anchor}`] : ["Prose:", "", sectionProse(markdown)]),
    ];
  });
}

/** `--summary-only`: the pairs on the pages, with their candidates in the report and the counts per page and per band printed; with `bySection`, laid out by section in a report of its own. */
export function reportSummaryOnly(pages: readonly string[], options: { inventory: Inventory; sectionsOf: SectionsOf; bandOf: (page: string) => string; bySection?: boolean; files?: readonly GrammarFile[] }): void {
  const files = options.files ?? GRAMMAR_SOURCES;
  const pageOf = (p: SummaryOnlyPair) => p.anchor.slice(0, p.anchor.indexOf("#"));
  const byPage = Map.groupBy(summaryOnlyPairs(files, options.inventory, options.sectionsOf), pageOf);
  const held = pages.filter((p) => byPage.has(p));
  const lines = ["# Rows only an agent summary backs", "", "Each row and section where every quote of the row lies in the section's summary, with what the section offers to cite in its place."];
  for (const page of held) {
    lines.push("", `## ${page}: ${offeredLine(byPage.get(page)!)}`);
    for (const p of byPage.get(page)!) {
      lines.push("", `### ${p.owner} | ${p.anchor}`, "", `- file: ${p.file}`, ...p.quotes.map((q) => `- quote: ${q}`), `- forms${p.fromQuotes ? " (from its quotes)" : ""}: ${p.forms.join(", ") || "none"}`);
      for (const [name, found] of [["prose", p.prose], ["example", p.examples], ["table row", p.table]] as const) for (const text of found) lines.push(`- ${name}: ${text}`);
      if (offers(p) === "nothing") lines.push("- offers: nothing with one of its forms");
    }
  }
  const report = options.bySection
    ? writeReport(BY_SECTION, ["# Rows only an agent summary backs, by section", ...sectionLines(held.flatMap((p) => byPage.get(p)!), files, options.sectionsOf)])
    : writeReport(SUMMARY_ONLY, lines);
  if (held.length <= MAX_LINES) for (const page of held) console.log(`grammar-rows --summary-only ${page}: ${offeredLine(byPage.get(page)!)}`);
  for (const [band, own] of Map.groupBy(pages, options.bandOf)) console.log(`grammar-rows --summary-only ${band}: ${offeredLine(own.flatMap((p) => byPage.get(p) ?? []))}`);
  console.log(`grammar-rows --summary-only: ${offeredLine(pages.flatMap((p) => byPage.get(p) ?? []))}, on ${pages.length} page(s); list in ${report}`);
}
