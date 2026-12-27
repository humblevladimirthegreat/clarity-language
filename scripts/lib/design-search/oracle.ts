/**
 * The oracle (docs/meta/design-search.md#oracle): what a candidate breaks, judged on the real engines in one process.
 * Its check before any build is `checkCandidate` (program.ts), which needs no engine run on the candidate. Built
 * (build.ts), each sentence `engine-diff` records is respelled from the base inventory to the candidate's, the engines run
 * on it under the candidate's tables, and its value is compared with its own record carried through the respelling
 * (`forward`, as the forms drill carries it): *same*, *changed*, *lost* or *gained*. The sweep (sweep.ts) then judges each
 * moved member in every witness of the families naming its set. A candidate passes with no *changed*, *lost* or
 * *gained* line it did not declare.
 */
import { forward, hasUnreadWord, wordTrade, type DrillContext } from "../../../src/forms/drill.js";
import { membersByJob, type FormInventory } from "../../../src/forms/inventory.js";
import { newSplits, splitLine, splitsText, type StemSplit } from "../../../src/forms/moved-stems.js";
import { DEFAULT_INVENTORY, respellText, type Inventory } from "../../../src/forms/respell.js";
import type { ClassifyTables } from "../../../src/parse/classify.js";
import { project, type MeaningReading } from "../../../src/realize/meaning.js";
import { readTurn } from "../../../src/round-trip/corpus.js";
import { sentenceKey, withWholeValues, type EngineRecords, type RecordKind } from "../engine-diff-record.js";
import { parseOne } from "../engine-diff-shard.js";
import { buildCandidate, type DrillVerdicts } from "./build.js";
import { treeDesign, type Candidate, type Design } from "./cost.js";
import { treeRates } from "./frequency.js";
import { readPins, resolvePins } from "./pins.js";
import { checkCandidate, refusalLine } from "./program.js";
import { runSweep, sweepLine, sweepPlacements, type SweepRun } from "./sweep.js";

/** The verdicts of a compared sentence, in the order the oracle prints them. */
export const VERDICTS = ["same", "changed", "lost", "gained"] as const;
export type Verdict = (typeof VERDICTS)[number];

/** Where a judged sentence comes from: a kind of the record, or the sweep. */
export type Source = RecordKind | "sweep";

/** One judged sentence: as the base spells it and as the candidate does, its verdict, both values, and whether the candidate declared it. */
export type Judged = { source: Source; text: string; respelled: string; verdict: Verdict; expected: string; got: string; declared: boolean };

/** A text the `realize` kind realizes, with its projected readings (engine-diff's `RealizeText`). */
type RealizeText = { ageben: string; meanings: MeaningReading[] };

/** The engine-diff recorder run in this process under some tables (`recordUnder`, scripts/engine-diff.ts). */
export type Recorder = (
  tables: ClassifyTables,
  kinds: readonly RecordKind[],
  examples: string[],
  realizeTexts: (tables: ClassifyTables) => RealizeText[],
  subs?: readonly string[],
) => Promise<{ records: EngineRecords; texts: Map<string, string> }>;

/** The sentences the oracle compares: the kinds to record, the doc examples, and the `realize` texts as written. */
export type OracleInput = { kinds: readonly RecordKind[]; examples: string[]; realize: string[] };

/** The oracle's report: each judged sentence, the count of those left out as the drill leaves them out, the compound stems the candidate makes split two ways, and the sweep's run. */
export type OracleReport = { candidate: string; judged: Judged[]; skipped: number; splits: StemSplit[]; sweep?: SweepRun<Judged | undefined> };

/** The check before any build, as lines: each hard constraint the candidate breaks, with what took a taken spelling. Empty when it breaks none. */
export async function checkBeforeBuild(candidate: Candidate, design: Design = treeDesign()): Promise<string[]> {
  return (await checkCandidate(design, candidate, resolvePins(design, readPins()), { table: treeRates() })).map(refusalLine);
}

/** The `realize` texts with their readings under `tables`; a text the reader throws on has none, so it differs from a base that read it. */
function realizeTextsFor(texts: readonly string[]): (tables: ClassifyTables) => RealizeText[] {
  return (tables) =>
    texts.map((ageben) => {
      try {
        return { ageben, meanings: project(readTurn(ageben, tables), tables) };
      } catch (error) { // fallback: reported: a text the reader throws on realizes as no reading, which the compare reports
        if (!(error instanceof Error)) throw error;
        return { ageben, meanings: [] };
      }
    });
}

/**
 * A sentence's verdict from its base value carried forward (`expected`) and the candidate's (`got`): for a parse (`parse`,
 * `sub`, the sweep) a rejection that now parses is *gained* and an accepted one now rejected is *lost*; any other
 * difference is *changed*.
 */
export function verdictOf(source: Source, expected: string, got: string): Verdict {
  if (expected === got) return "same";
  if (source === "parse" || source === "sub" || source === "sweep") {
    if (expected.startsWith("reject ") && got.startsWith("accept ")) return "gained";
    if (expected.startsWith("accept ") && got.startsWith("reject ")) return "lost";
  }
  return "changed";
}

/** Whether the candidate declares a verdict for the text, or a gained text is one of the candidate's own accept witnesses. */
function declares(candidate: Candidate, verdict: Verdict, text: string, respelled: string): boolean {
  if (verdict === "same") return false;
  if (candidate.declare?.some((d) => d.verdict === verdict && d.text === text)) return true;
  const own = (candidate.rows?.add ?? []).flatMap((a) => (a.row.accept ?? []).map((w) => (typeof w === "string" ? w : w.text)));
  return verdict === "gained" && (own.includes(text) || own.includes(respelled));
}

/** One sentence judged: its base value carried through the trade, against the candidate's. */
function judged(candidate: Candidate, to: Inventory, source: Source, text: string, respelled: string, base: string, got: string): Judged {
  const expected = forward(base, text, wordTrade(text, to), to);
  const verdict = verdictOf(source, expected, got);
  return { source, text, respelled, verdict, expected, got, declared: declares(candidate, verdict, text, respelled) };
}

/**
 * Builds a candidate in this process and judges it (docs/meta/design-search.md#building): the base sentences recorded
 * under the drill context's tables and the respelled ones under the candidate's, values kept whole, then with `design`
 * the sweep over its witnesses for `budget` seconds. A text with a word the base word parser rejects is counted
 * as skipped, as the drill leaves it out. Throws `NotBuildableError` (build.ts) on a set that is not buildable.
 */
export async function judgeCandidate(
  candidate: Candidate,
  ctx: DrillContext,
  input: OracleInput,
  record: Recorder,
  options: { design?: Design; budget?: number; verdicts?: DrillVerdicts } = {},
): Promise<OracleReport> {
  const { tables, to } = buildCandidate(candidate, ctx, options.verdicts);
  const respell = (text: string): string => respellText(text, DEFAULT_INVENTORY, to);
  return withWholeValues(async () => {
    const base = await record(ctx.tables, input.kinds, input.examples, realizeTextsFor(input.realize));
    const subs = [...(base.records.sub?.keys() ?? [])].map((key) => base.texts.get(key)!);
    const moved = await record(tables, input.kinds, input.examples.map(respell), realizeTextsFor(input.realize.map(respell)), subs.map(respell));
    const report: OracleReport = { candidate: candidate.name, judged: [], skipped: 0, splits: newSplits(ctx.compounds, ctx.tables.inventory, tables.inventory) };
    for (const kind of input.kinds) {
      for (const [key, value] of base.records[kind] ?? []) {
        const text = base.texts.get(key)!;
        if (hasUnreadWord(text)) {
          report.skipped += 1;
          continue;
        }
        const respelled = respell(text);
        report.judged.push(judged(candidate, to, kind, text, respelled, value, moved.records[kind]?.get(sentenceKey(respelled)) ?? "not recorded"));
      }
    }
    if (options.design && (options.budget ?? 0) > 0) {
      const placements = sweepPlacements(options.design, movedSets(ctx.tables.inventory, tables.inventory));
      report.sweep = await runSweep(
        placements,
        async (p) => (hasUnreadWord(p.text) ? undefined : judged(candidate, to, "sweep", p.text, respell(p.text), parseOne(p.text, ctx.tables).value, parseOne(respell(p.text), tables).value)),
        options.budget!,
      );
    }
    return report;
  });
}

/**
 * Each set whose spellings differ between two inventories, form to form: the sets a candidate trades, and each set that
 * moves with them (a table naming a traded member through `same`, the closed words and overlay senses made of a moved part).
 */
export function movedSets(from: FormInventory, to: FormInventory): Map<string, Map<string, string>> {
  const out = new Map<string, Map<string, string>>();
  for (const [set, forms] of Object.entries(to.sets)) {
    const before = membersByJob(from, set);
    const moves = new Map(Object.entries(forms).flatMap(([job, form]) => (before[job] !== undefined && before[job] !== form ? [[before[job]!, form] as const] : [])));
    if (moves.size > 0) out.set(set, moves);
  }
  return out;
}

/** Every judged sentence, the sweep's included. */
function allJudged(report: OracleReport): Judged[] {
  return [...report.judged, ...(report.sweep?.results.flatMap((r) => (r.result ? [r.result] : [])) ?? [])];
}

/** The failures: each *changed*, *lost* or *gained* line the candidate did not declare. */
export function failures(report: OracleReport): Judged[] {
  return allJudged(report).filter((j) => j.verdict !== "same" && !j.declared);
}

/** One judged line: where it comes from, the text and its respelling, and the two values. */
export function judgedLine(j: Judged): string {
  const respelled = j.respelled === j.text ? "" : ` → ${j.respelled}`;
  return `  ${j.source}: ${j.text}${respelled}\n    expected ${j.expected}\n    got      ${j.got}`;
}

/** A count per verdict: `same 120, changed 0, lost 0, gained 1`. */
function countLine(list: readonly Judged[]): string {
  return VERDICTS.map((v) => `${v} ${list.filter((j) => j.verdict === v).length}`).join(", ");
}

/** The oracle's report as lines: the count per verdict, the sweep's share and counts, the compound stems that split two ways, five examples of each failure, the declared changes apart, and the verdict. */
export function oracleLines(report: OracleReport): string[] {
  const sweep = report.sweep?.results.flatMap((r) => (r.result ? [r.result] : [])) ?? [];
  const out = [`oracle: ${report.candidate}: ${countLine(report.judged)}; ${report.skipped} skipped (a word the base parser rejects)`];
  if (report.sweep) out.push(sweepLine(report.sweep), `sweep: ${countLine(sweep)}; ${report.sweep.ran - sweep.length} skipped`);
  if (report.splits.length > 0) out.push(`${splitsText(report.splits)}:`, ...report.splits.map(splitLine));
  const failed = failures(report);
  for (const verdict of VERDICTS.slice(1)) {
    const list = failed.filter((j) => j.verdict === verdict);
    if (list.length === 0) continue;
    out.push(`${verdict} (${list.length}, the first ${Math.min(5, list.length)}):`, ...list.slice(0, 5).map(judgedLine));
  }
  const declared = allJudged(report).filter((j) => j.declared);
  if (declared.length > 0) out.push(`declared (${declared.length}, apart from the failures):`, ...declared.map(judgedLine));
  out.push(failed.length === 0 ? `oracle: ${report.candidate} passes` : `oracle: ${report.candidate} fails: ${failed.length} undeclared`);
  return out;
}
