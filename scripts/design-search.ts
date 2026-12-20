/**
 * The design search (docs/meta/design-search.md): measures what the grammar costs a learner and a speaker, for the
 * whole language, a family, or a candidate against the tree. The ranked terms are compared in order and never summed.
 * It also writes the form space as Clingo facts (`--facts`), lists the paradigm holes (`--holes`), and checks a
 * candidate against the hard constraints (`--check`), holds the cost order to the choices already made (`--backtest`),
 * prints the searched moves of a family (`--moves`), and lists the jobs that could become features (`--gaps`). Its main
 * mode, `--audit`, takes no input and puts the slots, exceptions, holes and gaps passes into one report (audit.ts);
 * only `--structural` calls a model, through the spending guard. `--feature FILE` returns the routes of a feature spec,
 * cheapest first (feature.ts).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { AuditRefusal, auditLines, runAudit } from "./lib/design-search/audit.js";
import { agreementLine, BACKTEST_FILE, DECISIONS_PAGE, readBacktest, rejectedHeadings, scoreBacktest, tagProblems, type BacktestEntry, type BacktestPair } from "./lib/design-search/backtest.js";
import { applyCandidate, designCost, frequencyNote, RANKED_TERMS, readCandidate, REPORTED_TERMS, treeDesign, verdictOf, type Cost, type Terms } from "./lib/design-search/cost.js";
import { familyDimensions, type FamilyDimensions } from "./lib/design-search/dimensions.js";
import { CELL_STATES, familySpace, type SetSpace } from "./lib/design-search/form-space.js";
import { FeatureRefusal, featureLines, parseSpec, runFeature, SpecError } from "./lib/design-search/feature.js";
import { treeRates } from "./lib/design-search/frequency.js";
import { gapsLines, treeGaps } from "./lib/design-search/gaps.js";
import { findHoles, holeLine, type Hole } from "./lib/design-search/holes.js";
import { familyInput, MovesRefusal, searchMoves, treeJudge, type Found, type MoveInput, type MovesResult } from "./lib/design-search/moves.js";
import { readPins, resolvePins } from "./lib/design-search/pins.js";
import { checkCandidate, program, refusalLine, type Refusal } from "./lib/design-search/program.js";
import { OverCapError } from "./lib/design-search/spending.js";
import { claudeCall } from "./lib/design-search/structural.js";

const FACTS_FILE = tmpRel("out", "design-search", "facts.lp");

const cli = defineCli({
  summary:
    "The design search: the cost terms of the grammar, in their order, for the whole language and each family, or a candidate before and after;\n" +
    "the form space as Clingo facts, the paradigm holes, a candidate checked against the hard constraints, the backtest against past decisions,\n" +
    "the searched moves of a family, the gaps that could become features, the routes of a feature spec, and the audit: every pass over the grammar as it stands, in one ranking.",
  flags: {
    cost: { type: "boolean", help: "print the cost terms" },
    family: { type: "string", multiple: true, help: "print only this family's line (a folder of src/grammar/)" },
    candidate: { type: "string", path: true, help: "a candidate JSON file: print each term before and after it, and the verdict" },
    json: { type: "boolean", help: "print the report as JSON" },
    facts: { type: "string", gathers: true, value: "FAMILY", help: `write the form space of these families (default every family) as Clingo facts to ${FACTS_FILE}` },
    holes: { type: "string", gathers: true, value: "FAMILY", help: "list each open or free cell a paradigm of these families (default every family) predicts" },
    check: { type: "string", path: true, value: "FILE", help: "check a candidate JSON file against the hard constraints, printing each it breaks" },
    backtest: { type: "boolean", help: `score the chosen and rejected design of each measurable entry of ${BACKTEST_FILE} and print the agreement` },
    moves: { type: "string", gathers: true, value: "FAMILY", help: "print the searched moves of one family, or two that share a position: its improvements, trades, moves not robust and moves blocked, each with its terms before and after" },
    limit: { type: "string", value: "N", help: "with --moves or --audit, list at most N moves of each kind (default 10); with --feature, at most N fills and evictions per set (default 3)" },
    audit: { type: "string", gathers: true, value: "FAMILY", help: "audit these families (default every searchable family): the slots, exceptions, holes and gaps passes in one report, the backtest's agreement first" },
    gaps: { type: "boolean", help: "list the jobs that could become features, from the realizer, the English helper eval, the recipes and the open reservation rows" },
    feature: { type: "string", path: true, value: "FILE", help: "the ways to implement the feature a spec file names, cheapest first: already sayable, a hole, a fill, an eviction, then the feature criteria unanswered" },
    structural: { type: "boolean", help: "with --audit, ask a model (paid) for structural moves on the three families that cost most, each printed unverified" },
    "over-cap": { type: "boolean", help: "with --structural, run even when the estimate passes the spending cap (a phase owner never passes it)" },
  },
  exits: { 0: "the report is printed (a backtest miss included), or the candidate breaks no hard constraint", 1: "the candidate breaks a hard constraint, an entry of the decisions page has no backtest tag, a structural estimate passes the spending cap, or a feature spec lacks a part", 2: "a bad flag, or no mode given" },
});

const ranked = (t: Terms): string => RANKED_TERMS.map((k) => `${k} ${t[k]}`).join(", ");
const reported = (t: Terms): string => REPORTED_TERMS.map((k) => `${k} ${t[k]}`).join(", ");

/** One family's or the language's lines: its ranked terms in order, then its reported terms apart. */
export function costLines(c: Cost): string[] {
  const p = c.parts;
  const exceptions = c.searchable ? `${p.listed} listed, ${p.traitDiffs} trait, ${p.unpredicted} cell, ${p.departures} departures` : `${p.listed} listed; not searchable: its cells count under rules and inventory only`;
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

/** The `--facts` summary: where it wrote, each family's cells by state, each set with no cells, and each family not searchable. */
export function factsLines(spaces: ReadonlyMap<string, readonly SetSpace[]>, dims: readonly FamilyDimensions[], file: string): string[] {
  const all = [...spaces.values()].flat();
  const cells = all.reduce((n, s) => n + s.cells.length, 0);
  const lines = [`wrote ${cells} cells of ${spaces.size} families to ${file}`];
  for (const [family, sets] of spaces) {
    const counts = CELL_STATES.map((st) => `${sets.reduce((n, s) => n + s.cells.filter((c) => c.state === st).length, 0)} ${st}`);
    lines.push(`${family}: ${counts.join(", ")}`, ...sets.filter((s) => s.why).map((s) => `  ${s.set}: no cells (${s.why})`));
  }
  const unsearchable = dims.filter((d) => spaces.has(d.family) && d.notSearchable);
  if (unsearchable.length) lines.push("not searchable:", ...unsearchable.map((d) => `  ${d.family}: ${d.notSearchable}`));
  return lines;
}

/** The `--holes` report: the holes under their family and paradigm. */
export function holesLines(holes: readonly Hole[]): string[] {
  const lines = [`${holes.length} holes`];
  let at = "";
  for (const h of holes) {
    const head = `${h.family} ${h.paradigm}:`;
    if (head !== at) lines.push(head);
    at = head;
    lines.push(holeLine(h));
  }
  return lines;
}

/** The `--check` report: each hard constraint the candidate breaks, or that it breaks none. */
export function checkLines(name: string, refusals: readonly Refusal[]): string[] {
  if (!refusals.length) return [`candidate ${name}: breaks no hard constraint`];
  return [`candidate ${name}: ${refusals.length} refused`, ...refusals.map((r) => `  ${refusalLine(r)}`)];
}

/**
 * The `--backtest` report: the agreement over the `measurable` entries and what was left out, then each pair, a miss
 * with both lists of terms. A miss is reported and changes nothing (docs/meta/design-search.md#backtest).
 */
export function backtestLines(entries: readonly BacktestEntry[], pairs: readonly BacktestPair[]): string[] {
  const lines = [agreementLine(entries, pairs)];
  for (const p of pairs) {
    const v = p.verdict;
    const how = v.verdict === "same" ? "the same cost" : `${v.verdict}, ${v.term} ${v.by! > 0 ? "+" : ""}${v.by}`;
    lines.push(`  ${p.agrees ? "agrees" : "miss"}: ${p.entry} (rejected against chosen: ${how})`);
    if (!p.agrees) lines.push(`    chosen: ${ranked(p.chosen)}; reported: ${reported(p.chosen)}`, `    rejected: ${ranked(p.rejected)}; reported: ${reported(p.rejected)}`);
  }
  return lines;
}

/** The `--backtest` mode: refuses a page entry with no tag, then scores and prints the pairs. */
function backtestReport(): void {
  const entries = readBacktest();
  const problems = tagProblems(entries, rejectedHeadings(readFileSync(join(REPO_ROOT, DECISIONS_PAGE), "utf8")));
  if (problems.length) {
    console.log(problems.join("\n"));
    process.exitCode = 1;
    return;
  }
  console.log(backtestLines(entries, scoreBacktest(treeDesign(), entries)).join("\n"));
}

/** The families a mode names, each a family of the rows; every family when it names none. */
function chosen(dims: readonly FamilyDimensions[], names: readonly string[]): FamilyDimensions[] {
  const missing = names.filter((f) => !dims.some((d) => d.family === f));
  if (missing.length) cli.refuse(`no family ${missing.join(", ")}`);
  return names.length ? dims.filter((d) => names.includes(d.family)) : [...dims];
}

function costReport(flags: { family: string[]; candidate: string | undefined; json: boolean }): void {
  const base = treeDesign();
  const table = treeRates();
  const note = frequencyNote(table, base.sets.keys());
  const byBand = `estimated by band: ${table.byBand.length ? table.byBand.join(", ") : "none"}`;
  const now = designCost(base, table);
  const families = flags.family.length ? now.families.filter((f) => flags.family.includes(f.name)) : now.families;
  const missing = flags.family.filter((f: string) => !now.families.some((c) => c.name === f));
  if (missing.length) cli.refuse(`no family ${missing.join(", ")}`);
  const candidate = flags.candidate ? readCandidate(flags.candidate) : undefined;
  const next = candidate ? designCost(applyCandidate(base, candidate), table, base) : undefined;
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

/**
 * The `find.mjs` query that counts the doc examples spelling a member's form, by where its set sits: an overlay's
 * sense form, a join word's series, a hook form at a word's end, or the whole word.
 */
export function exampleQuery(set: string, position: string | undefined, form: string): string {
  const [place, letter = ""] = (position ?? "word").split(":");
  if (set.startsWith("overlay.")) return `--word overlay=${form}`;
  if (place === "middle") return `--word series=${form}`;
  if (place === "ending") return `--word form=${form}`;
  return `--word raw=${place === "afterLetter" ? letter : ""}${form}`;
}

/** Each listed move's count of doc examples it respells, from one `find.mjs --batch --count` over its members' old forms; for information only, since migration is no term. */
export function exampleCounts(input: MoveInput, moves: readonly Found[]): (f: Found) => number {
  const position = (set: string) => input.spaces.find((s) => s.set === set && s.position)?.position;
  const queriesOf = (f: Found) =>
    Object.entries(f.candidate.trade ?? {}).flatMap(([set, byJob]) =>
      Object.keys(byJob).flatMap((job) => {
        const old = input.design.sets.get(set)?.get(job);
        return old === undefined ? [] : [exampleQuery(set, position(set), old)];
      }),
    );
  const queries = [...new Set(moves.flatMap(queriesOf))];
  const counts = new Map<string, number>();
  if (queries.length) {
    const file = tmpPath("out", "design-search", "moves-examples.tsv");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, queries.map((q, i) => `q${i}\t${q}\n`).join(""));
    const out = execFileSync(process.execPath, [join(REPO_ROOT, "scripts/find.mjs"), "--batch", file, "--count"], { encoding: "utf8" });
    for (const line of out.trim().split("\n")) {
      const [label, n] = line.split("\t");
      counts.set(queries[Number(label!.slice(1))]!, Number(n));
    }
  }
  return (f) =>
    queriesOf(f).reduce((n, q) => {
      const c = counts.get(q);
      if (c === undefined) throw new Error(`design search: find.mjs printed no count for ${q}`);
      return n + c;
    }, 0);
}

/** The `--moves` report: each list under its title, each move with its terms before and after, its blocks, and the doc examples it respells. */
export function movesLines(r: MovesResult, examples: (f: Found) => number): string[] {
  const lists: [string, Found[]][] = [["improvements", r.improvements], ["trades", r.trades], ["not robust", r.notRobust], ["blocked", r.blocked]];
  const move = (f: Found) => [
    `  ${f.name}${f.lowered ? ` (lowers ${f.lowered})` : ""}`,
    `    ${RANKED_TERMS.map((t) => `${t} ${f.before[t]} -> ${f.after[t]}`).join(", ")}`,
    ...(f.why ?? []).map((w) => `    ${w}`),
    `    doc examples respelled: ${examples(f)} (for information: migration is no term)`,
  ];
  return [
    `moves of ${r.families.join(" and ")}: ${lists.map(([t, l]) => `${l.length} ${t}`).join(", ")}`,
    ...r.notes,
    `now: ${RANKED_TERMS.map((t) => `${t} ${r.base[t]}`).join(", ")}`,
    ...lists.flatMap(([t, l]) => [`${t}:`, ...(l.length ? l.flatMap(move) : ["  none"])]),
    ...(r.refused.length ? [`refused by the check before a build: ${r.refused.length}`, ...r.refused.map((x) => `  ${x}`)] : []),
  ];
}

/** The `--moves` mode: the search over one family, or two that share a position, with the oracle's check and `--cost` as its judge. */
async function movesReport(families: readonly string[], limitFlag: string | undefined): Promise<void> {
  const limit = limitFlag === undefined ? 10 : Number(limitFlag);
  if (!Number.isInteger(limit) || limit < 1) cli.refuse(`--limit takes a whole number of at least 1, not ${limitFlag}`);
  const table = treeRates();
  let input: MoveInput;
  try {
    input = familyInput(families, { table });
  } catch (error) {
    if (error instanceof MovesRefusal) cli.refuse(`--moves: ${error.message}`);
    throw error;
  }
  const check = (c: Parameters<typeof checkCandidate>[1]) => checkCandidate(input.design, c, input.pins, { table });
  const r = await searchMoves(input, { check, judge: treeJudge(input, table), limit });
  console.log(movesLines(r, exampleCounts(input, [...r.improvements, ...r.trades, ...r.notRobust, ...r.blocked])).join("\n"));
}

/** The `--audit` mode: every pass over the families named, or every searchable one; with `--structural`, the paid pass too. */
async function auditReport(families: readonly string[], flags: { limit: string | undefined; structural: boolean; overCap: boolean }): Promise<void> {
  const limit = flags.limit === undefined ? undefined : Number(flags.limit);
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1)) cli.refuse(`--limit takes a whole number of at least 1, not ${flags.limit}`);
  try {
    const report = await runAudit({ families, ...(limit ? { limit } : {}), ...(flags.structural ? { structural: { call: claudeCall(), overCap: flags.overCap } } : {}) });
    console.log(auditLines(report).join("\n"));
  } catch (error) {
    if (error instanceof AuditRefusal) cli.refuse(`--audit: ${error.message}`);
    if (!(error instanceof OverCapError)) throw error;
    console.log(error.message);
    process.exitCode = 1;
  }
}

/** The `--feature` mode: the spec read, a part it lacks failing it, then its routes cheapest first. */
async function featureReport(file: string, limitFlag: string | undefined): Promise<void> {
  const limit = limitFlag === undefined ? undefined : Number(limitFlag);
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1)) cli.refuse(`--limit takes a whole number of at least 1, not ${limitFlag}`);
  try {
    const spec = parseSpec(readFileSync(file, "utf8"), file);
    console.log(featureLines(await runFeature(spec, limit ? { limit } : {})).join("\n"));
  } catch (error) {
    if (error instanceof FeatureRefusal) cli.refuse(`--feature: ${error.message}`);
    if (!(error instanceof SpecError)) throw error;
    console.log(error.message);
    process.exitCode = 1;
  }
}

async function run(argv: string[]): Promise<void> {
  const { flags } = cli.read(argv);
  const modes = (["cost", "facts", "holes", "check", "backtest", "moves", "audit", "gaps", "feature"] as const).filter((m) => flags[m] !== undefined && flags[m] !== false);
  if (modes.length !== 1) cli.refuse(modes.length ? `give one mode, not ${modes.map((m) => `--${m}`).join(" and ")}` : "give a mode: --audit, --cost, --facts, --holes, --check, --backtest, --moves, --gaps or --feature");
  if ((flags.structural || flags["over-cap"]) && !flags.audit) cli.refuse("--structural and --over-cap go with --audit");
  if (flags["over-cap"] && !flags.structural) cli.refuse("--over-cap goes with --structural");
  if (flags.audit) return auditReport(flags.audit, { limit: flags.limit, structural: flags.structural === true, overCap: flags["over-cap"] === true });
  if (flags.feature) return featureReport(flags.feature, flags.limit);
  if (flags.gaps) {
    console.log(gapsLines(treeGaps()).join("\n"));
    return;
  }
  if (flags.cost) return costReport(flags);
  if (flags.moves) return movesReport(flags.moves, flags.limit);
  if (flags.backtest) return backtestReport();
  const design = treeDesign();
  const table = treeRates();
  if (flags.check) {
    const candidate = readCandidate(flags.check);
    const refusals = await checkCandidate(design, candidate, resolvePins(design, readPins()), { table });
    console.log(checkLines(candidate.name, refusals).join("\n"));
    if (refusals.length) process.exitCode = 1;
    return;
  }
  const dims = chosen(familyDimensions(design), flags.facts ?? flags.holes ?? []);
  const spaces = new Map(dims.map((d) => [d.family, familySpace(design, d.family, { table })]));
  if (flags.holes) {
    console.log(holesLines(findHoles(dims, spaces, table)).join("\n"));
    return;
  }
  const out = tmpPath("out", "design-search", "facts.lp");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${program(design, [...spaces.values()].flat(), resolvePins(design, readPins()))}\n`);
  console.log(factsLines(spaces, dims, FACTS_FILE).join("\n"));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await run(process.argv.slice(2));
