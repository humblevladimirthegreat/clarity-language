/**
 * Three modes of `grammar-rows` over the agent summaries: `--own-summaries`, the coverage report
 * (src/grammar/own-summaries.ts), `--homes`, each owned sentence beside what the data home that is to replace it gives
 * (src/grammar/summary-homes.ts), and `--summary-only`, the rows only a summary backs (src/grammar/summary-only.ts). Each writes its report under tmp/out/ and prints its counts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { invariant } from "../../src/assert.js";
import { stripFormTags } from "../../src/forms/form-tag.js";
import { citesIn } from "../../src/grammar/check.js";
import { GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import { pairSentences, sentencesByHeading, type SentencePair } from "../../src/grammar/own-summaries.js";
import { slotString, type Inventory } from "../../src/grammar/render.js";
import { holders, offers, summaryOnlyPairs, type SummaryOnlyPair } from "../../src/grammar/summary-only.js";
import { homeByName } from "../../src/grammar/summary-homes.js";
import { ownedSentences, said, textRef, type SayTemplate } from "../../src/grammar/summary-text.js";
import type { SectionsOf } from "../../src/grammar/teaching.js";
import { NOISE_KINDS, type GrammarFile, type NoiseKind, type Slot } from "../../src/grammar/types.js";
import { BANDS, withinSection } from "../../src/lint/learning-order.js";
import { GRAMMAR_DIR, REPO_ROOT } from "../../src/repo-paths.js";
import { tmpPath, tmpRel } from "../../src/tmp-paths.js";
import { sectionProse } from "../outline.ts";
import { clipTo } from "./build-output.ts";
import { git } from "./git-run.ts";
import { showAt } from "./grammar-git.ts";

const COVERAGE = ["summary-coverage.md"] as const;
const HOMES = ["summary-homes.md"] as const;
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

/** `--own-summaries`: the coverage report of the pages, each summary sentence at the base beside the page's own now. */
export function ownSummaries(pages: readonly string[], options: { base?: string | undefined; readPage: (page: string) => string | undefined }): void {
  const base = options.base ?? forkFromMain();
  const lines = [`# Agent summary coverage`, "", `Each summary sentence at ${base} beside the one the page has now: \`=\` the same, \`~\` worded anew, \`-\` no counterpart now, \`+\` none at the base.`];
  const total: Record<SentencePair["kind"], number> = { same: 0, reworded: 0, lost: 0, new: 0 };
  const perPage: string[] = [];
  const tally = (n: Record<SentencePair["kind"], number>) => `${n.same} the same, ${n.reworded} worded anew, ${n.lost} only at the base, ${n.new} only now`;
  for (const page of pages) {
    const markdown = options.readPage(page);
    invariant(markdown !== undefined, `no grammar page ${page}`);
    const now = sentencesByHeading(markdown);
    const before = sentencesByHeading(pageAt(base, page) ?? "");
    const count: Record<SentencePair["kind"], number> = { same: 0, reworded: 0, lost: 0, new: 0 };
    const body: string[] = [];
    for (const id of new Set([...now.keys(), ...before.keys()])) {
      const pairs = pairSentences(before.get(id) ?? [], now.get(id) ?? []);
      for (const p of pairs) count[p.kind]++;
      body.push("", `### ${page}#${id}`, "", ...pairs.flatMap(pairLines));
    }
    for (const k of Object.keys(total) as SentencePair["kind"][]) total[k] += count[k];
    perPage.push(`${page}: ${tally(count)}`);
    lines.push("", `## ${page}: ${tally(count)}`, ...body);
  }
  const report = writeReport(COVERAGE, lines);
  if (perPage.length <= MAX_LINES) for (const l of perPage) console.log(`grammar-rows --own-summaries ${l}`);
  console.log(`grammar-rows --own-summaries: ${tally(total)}, on ${pages.length} page(s) against ${base.slice(0, 12)}; report in ${report}`);
}

/** One owned sentence that names a data home (or several, joined with ` + `): what the home gives (undefined for `drop`), and the forms only the sentence holds. */
export type HomePair = { anchor: string; about: NoiseKind | "pending" | "row"; home: string; says: string; gives?: string; leavesOut: string[] };

const formsIn = (text: string): string[] => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);

/** Each owned sentence that names a home, in file order, beside what the home gives; `about` is `row` for a sentence a row owns. */
export function homePairs(files: readonly GrammarFile[], say: SayTemplate): HomePair[] {
  const sentences = ownedSentences(files);
  const orderFile = new Map(files.flatMap((f) => (f.summaries?.order ?? []).map((o) => [o.anchor, f.file] as const)));
  const givenBy = (anchor: string, home: string): string => {
    const from = orderFile.get(anchor);
    invariant(from !== undefined, `no order list for ${anchor}`);
    const held = sentences.find((s) => s.anchor === anchor && textRef(s, from) === home);
    const says = homeByName(home, files)?.says ?? (held && said(held, say).says);
    invariant(says !== undefined, `${anchor}: the home ${home} gives no sentence`);
    return stripFormTags(says);
  };
  const named = sentences.flatMap((s) => (!("home" in s) || s.home === undefined ? [] : [{ anchor: s.anchor, about: s.about ?? (s.kind === "pending" ? "pending" as const : "row" as const), homes: [s.home].flat(), says: stripFormTags(s.says) }]));
  return named.map(({ homes, ...rest }): HomePair => {
    const s = { ...rest, home: homes.join(" + ") };
    if (s.home === "drop") return { ...s, leavesOut: formsIn(s.says) };
    const gives = homes.map((home) => givenBy(s.anchor, home)).join(" ");
    // Several sentences may share a home, so a form is left out only where the home holds it nowhere.
    const held = new Set(formsIn(gives));
    return { ...s, gives, leavesOut: formsIn(s.says).filter((f) => !held.has(f)) };
  });
}

/** `--homes`: the owned sentences that wait for the user's review, by what each is about, the reworded ones first. */
export function reportHomes(pages: readonly string[], say: SayTemplate, files: readonly GrammarFile[] = GRAMMAR_SOURCES): void {
  const pairs = homePairs(files, say).filter((p) => pages.includes(p.anchor.slice(0, p.anchor.indexOf("#"))));
  const lines = ["# Summary sentences and their data homes", "", "Each sentence a grammar file owns beside what its data home gives in its place: `now` the owned text, `home` the replacement, `leaves out` a form only the owned text holds."];
  const counts: string[] = [];
  for (const about of [...NOISE_KINDS, "pending", "row"] as const) {
    const own = pairs.filter((p) => p.about === about);
    if (!own.length) continue;
    const same = own.filter((p) => p.gives === p.says);
    const reworded = own.filter((p) => p.gives !== undefined && p.gives !== p.says);
    const dropped = own.filter((p) => p.gives === undefined);
    counts.push(`${about}: ${same.length} the same, ${reworded.length} worded anew, ${dropped.length} dropped`);
    lines.push("", `## ${counts.at(-1)}`);
    for (const p of [...reworded, ...dropped]) lines.push("", `${p.anchor} [${p.home}]`, `- now: ${p.says}`, ...(p.gives === undefined ? [] : [`- home: ${p.gives}`]), ...(p.leavesOut.length ? [`- leaves out: ${p.leavesOut.map((f) => `\`${f}\``).join(", ")}`] : []));
    if (same.length) lines.push("", "The same, word for word:", "", ...same.map((p) => `- ${p.anchor} [${p.home}]: ${p.says}`));
  }
  const report = writeReport(HOMES, lines);
  for (const l of counts) console.log(`grammar-rows --homes ${l}`);
  console.log(`grammar-rows --homes: ${pairs.length} owned sentence(s) with a home; report in ${report}`);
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
