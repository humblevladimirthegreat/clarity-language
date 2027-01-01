/**
 * Two modes of `grammar-rows` over the agent summaries: `--own-summaries`, the coverage report
 * (src/grammar/own-summaries.ts), and `--homes`, each owned sentence beside what the data home that is to replace it
 * gives (src/grammar/summary-homes.ts). Each writes its report under tmp/out/ and prints its counts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { invariant } from "../../src/assert.js";
import { stripFormTags } from "../../src/forms/form-tag.js";
import { GRAMMAR_SOURCES } from "../../src/grammar/index.js";
import { pairSentences, sentencesByHeading, type SentencePair } from "../../src/grammar/own-summaries.js";
import { homeByName } from "../../src/grammar/summary-homes.js";
import { ownedSentences, said, textRef, type SayTemplate } from "../../src/grammar/summary-text.js";
import { type GrammarFile } from "../../src/grammar/types.js";
import { NOISE_KINDS, type NoiseKind } from "../../src/grammar/claim-types.js";
import { BANDS } from "../../src/lint/learning-order.js";
import { GRAMMAR_DIR, REPO_ROOT } from "../../src/repo-paths.js";
import { tmpPath, tmpRel } from "../../src/tmp-paths.js";
import { git } from "./git-run.ts";
import { showAt } from "./grammar-git.ts";

const COVERAGE = ["summary-coverage.md"] as const;
const HOMES = ["summary-homes.md"] as const;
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
