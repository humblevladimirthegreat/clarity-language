/**
 * The audit (docs/meta/design-search.md#audit): the grammar as it stands read with no input, and the changes nobody
 * asked about, from five passes. The slots and exceptions passes give one ranking in the order of the cost terms:
 * improvements, trades, moves not robust, and what a pin or a closed cell blocked. The holes and gaps passes lower no
 * term, so they follow as lists of their own; the structural pass runs only when asked, and is paid. Each
 * recommendation has an id from its pass and key, so the same tree gives the same ids, and the ids are saved, so a
 * later run marks what the run before did not recommend.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { familyOf } from "../../../src/grammar/render-reserved.js";
import type { GrammarFile } from "../../../src/grammar/types.js";
import { tmpPath } from "../../../src/tmp-paths.js";
import { agreementLine, readBacktest, scoreBacktest } from "./backtest.js";
import { passedBuilds } from "./build-record.js";
import { designCost, frequencyNote, RANKED_TERMS, treeDesign, verdictOf, type Candidate, type Cost, type Design, type RankedTerm, type Terms } from "./cost.js";
import { familyDimensions, type FamilyDimensions } from "./dimensions.js";
import { changeLine, exceptionsPass, keptLine, type CountedException, type ExceptionsResult } from "./exceptions.js";
import { familySpace, searchedSets } from "./form-space.js";
import { treeRates, type RateTable } from "./frequency.js";
import { gapLines, treeGaps, type Gap } from "./gaps.js";
import { findHoles, holeLine, type Hole } from "./holes.js";
import { familyInput, searchMoves, treeJudge, type Found, type MovesResult, type Ranked } from "./moves.js";
import { readPins, resolvePins } from "./pins.js";
import { checkCandidate } from "./program.js";
import { costliestFamilies, familyBrief, proposalLine, structuralProposals, type Proposal, type StructuralCall } from "./structural.js";

/** The five passes, in the order the report prints them. */
export const AUDIT_PASSES = ["slots", "exceptions", "holes", "gaps", "structural"] as const;
export type AuditPass = (typeof AUDIT_PASSES)[number];

/** The places of the one ranking, in order. */
export const RANKS = ["improvement", "trade", "not robust", "blocked"] as const;
export type Rank = (typeof RANKS)[number];

/** Each place's title in the report. */
const RANK_TITLES: Record<Rank, string> = { improvement: "improvements", trade: "trades", "not robust": "not robust", blocked: "blocked" };

/** The learner's terms, which the report ranks the families by. */
export const LEARNER_TERMS = ["exceptions", "rules", "inventory"] as const satisfies readonly RankedTerm[];

/** Where the audit saves its ids. */
export const AUDIT_SAVE = tmpPath("state", "design-search", "audit.json");

/** Where the audit saves what `--build` builds: its buildable recommendations in ranking order, and the last structural proposals. */
export const CANDIDATES_SAVE = tmpPath("state", "design-search", "candidates.json");

/** A recommendation's id: its pass and a short hash of its key, the same for the same tree. */
export function recommendationId(pass: AuditPass, key: string): string {
  return `${pass}-${createHash("sha1").update(`${pass}:${key}`).digest("hex").slice(0, 8)}`;
}

/** One recommendation of the ranking: its id, pass and family, its place, what it does, its ranked terms before and after, and its candidate when it only respells. */
export type Recommendation = { id: string; pass: "slots" | "exceptions"; family: string; rank: Rank; text: string; before: Ranked; after: Ranked; why?: string[]; candidate?: Candidate };

/** A list entry with its id: a hole, a gap or a structural proposal. */
export type Listed<T> = { id: string; item: T };

/** A search refused: a family it does not know, or one that is not searchable. */
export class AuditRefusal extends Error {}

const rankedOf = (t: Ranked): Ranked => Object.fromEntries(RANKED_TERMS.map((k) => [k, t[k]])) as Ranked;
const asTerms = (r: Ranked): Terms => ({ ...r, listener: 0, singability: 0 });

/** Ids must not repeat: two keys that hash alike throw, and a key seen twice keeps its first entry. */
function uniqueById<T extends { id: string }>(list: readonly T[], keyOf: (t: T) => string): T[] {
  const seen = new Map<string, string>();
  const out: T[] = [];
  for (const t of list) {
    const key = keyOf(t);
    const at = seen.get(t.id);
    if (at === undefined) {
      seen.set(t.id, key);
      out.push(t);
    } else if (at !== key) throw new Error(`audit: the keys ${at} and ${key} give the same id ${t.id}`);
  }
  return out;
}

/** The slots pass's recommendations: each family's lists, a move two families find listed once under the first. */
export function slotRecommendations(results: readonly MovesResult[]): Recommendation[] {
  const lists: [Rank, (r: MovesResult) => Found[]][] = [["improvement", (r) => r.improvements], ["trade", (r) => r.trades], ["not robust", (r) => r.notRobust], ["blocked", (r) => r.blocked]];
  const all = results.flatMap((r) =>
    lists.flatMap(([rank, of]) => of(r).map((f) => ({ key: f.move, rec: { id: recommendationId("slots", f.move), pass: "slots" as const, family: r.families[0]!, rank, text: f.name, before: rankedOf(f.before), after: rankedOf(f.after), ...(f.why ? { why: f.why } : {}), candidate: f.candidate } }))),
  );
  return uniqueById(all.map((x) => ({ ...x, id: x.rec.id })), (x) => x.key).map((x) => x.rec);
}

/** The key of one exception change: its change and exception, and the slot move it takes or the route it drops to. */
const changeKey = (c: ExceptionsResult["changes"][number]): string => `${c.change}:${c.exception.key}${c.move ? `:${c.move}` : c.change === "drop" ? `:${c.text}` : ""}`;

/** The exceptions pass's recommendations: each change, blocked when a pin or a closed cell refused it, else an improvement. */
export function exceptionRecommendations(r: ExceptionsResult): Recommendation[] {
  const all = r.changes.map((c) => ({
    key: changeKey(c),
    rec: { id: recommendationId("exceptions", changeKey(c)), pass: "exceptions" as const, family: c.exception.family, rank: c.blocked ? ("blocked" as const) : ("improvement" as const), text: changeLine(c), before: rankedOf(c.before), after: rankedOf(c.after), ...(c.blocked ? { why: c.blocked } : {}), ...(c.candidate ? { candidate: c.candidate } : {}) },
  }));
  return uniqueById(all.map((x) => ({ ...x, id: x.rec.id })), (x) => x.key).map((x) => x.rec);
}

/**
 * The one ranking: by place, then by the highest term each changes (a trade by the term it lowers), then by how much,
 * then by id, so the order is the same on the same tree.
 */
export function rankRecommendations(list: readonly Recommendation[]): Recommendation[] {
  const key = (r: Recommendation) => {
    const v = verdictOf(asTerms(r.before), asTerms(r.after));
    return [RANKS.indexOf(r.rank), v.term ? RANKED_TERMS.indexOf(v.term) : RANKED_TERMS.length, v.by ?? 0];
  };
  return [...list].sort((a, b) => {
    const [x, y] = [key(a), key(b)];
    const i = x.findIndex((n, k) => n !== y[k]);
    return i >= 0 ? x[i]! - y[i]! : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/** The saved ids of each scope's last run, with the ids of the run before it. */
export type SavedAudits = { scopes: Record<string, { ids: string[]; previous?: string[] }> };

const sameIds = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && [...a].sort().every((x, i) => x === [...b].sort()[i]);

/**
 * What a run compares against and what it saves: the scope's last ids, or when this run gives the same ids, the ids
 * before those, so two runs on the same tree print the same report. Undefined when no earlier run of the scope differs.
 */
export function compareSaved(saved: SavedAudits | undefined, scope: string, ids: readonly string[]): { against?: string[]; next: SavedAudits } {
  const last = saved?.scopes[scope];
  const against = last ? (sameIds(last.ids, ids) ? last.previous : last.ids) : undefined;
  const entry = { ids: [...ids].sort(), ...(against ? { previous: against } : {}) };
  return { ...(against ? { against } : {}), next: { scopes: { ...saved?.scopes, [scope]: entry } } };
}

/** Everything the report prints. */
export type AuditReport = {
  agreement: string;
  note: string;
  audited: string[];
  /** Each family left out of a full audit, with why it is not searchable. */
  skipped: { family: string; why: string }[];
  ranking: Recommendation[];
  /** The audited families' costs, for the ranking by each learner term. */
  costs: Cost[];
  holes: Listed<Hole>[];
  /** Holes whose rate is below the rate table's median, left out. */
  holesBelow: number;
  gaps: Listed<Gap>[];
  gapNotes: string[];
  kept: CountedException[];
  unchanged: CountedException[];
  refused: { slots: number; exceptions: number };
  /** The ids the run compares against: each recommendation not among them is new. */
  against?: string[];
  /** The structural proposals, when asked for. */
  structural?: Listed<Proposal>[];
  /** The ids whose build the oracle passed (build-record.ts), so a built proposal is not printed unverified. */
  passed?: string[];
};

/** What `--build` reads: the last run's buildable recommendations in ranking order, and the last structural proposals of any run. */
export type SavedCandidates = { ranking: Recommendation[]; structural: Listed<Proposal>[] };

/** The saved candidates, or none when no audit has run. */
export function readCandidates(path: string = CANDIDATES_SAVE): SavedCandidates | undefined {
  // fallback: optional data: the first run of a clone has no saved audit
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as SavedCandidates) : undefined;
}

/** The ids a run saves: every recommendation of the unpaid passes. */
export const savedIds = (r: Pick<AuditReport, "ranking" | "holes" | "gaps">): string[] => [...r.ranking.map((x) => x.id), ...r.holes.map((x) => x.id), ...r.gaps.map((x) => x.id)];

const delta = (r: Recommendation): string =>
  RANKED_TERMS.filter((t) => r.after[t] !== r.before[t])
    .map((t) => {
      const by = Math.round((r.after[t] - r.before[t]) * 100) / 100;
      return `${t} ${by > 0 ? "+" : ""}${by}`;
    })
    .join(", ");

/** The report's lines: the backtest's agreement first, then the ranking, where the cost sits, and the lists. */
export function auditLines(r: AuditReport): string[] {
  const mark = (id: string) => (r.against && !r.against.includes(id) ? "new " : "");
  const ids = savedIds(r);
  const fresh = r.against ? ids.filter((id) => !r.against!.includes(id)).length : 0;
  const lines = [
    r.agreement,
    `audit of ${r.audited.length} ${r.audited.length === 1 ? "family" : "families"} (${r.audited.join(", ")})${r.skipped.length ? `; ${r.skipped.length} skipped as not searchable, named at the end; the exceptions and gaps passes read the whole language` : ""}`,
    r.note,
    r.against ? `against the run before: ${fresh} of ${ids.length} recommendations are new, each marked new` : "no earlier run of this scope recommended otherwise, so nothing is marked new",
    "",
    `ranking: ${RANKS.map((k) => `${r.ranking.filter((x) => x.rank === k).length} ${RANK_TITLES[k]}`).join(", ")}`,
  ];
  for (const rank of RANKS) {
    const list = r.ranking.filter((x) => x.rank === rank);
    lines.push(`${RANK_TITLES[rank]}:`, ...(list.length ? list.map((x) => `  ${mark(x.id)}${x.id} ${x.family}: ${x.pass === "slots" ? `${x.text}; ${delta(x)}${x.why ? `; ${x.why.join("; ")}` : ""}` : x.text}`) : ["  none"]));
  }
  lines.push("", "where the cost sits, the families by each learner term:");
  for (const t of LEARNER_TERMS) {
    const by = r.costs.filter((c) => c.terms[t] > 0).sort((a, b) => b.terms[t] - a.terms[t] || a.name.localeCompare(b.name));
    lines.push(`  ${t}: ${by.length ? by.map((c) => `${c.name} ${c.terms[t]}`).join(", ") : "none"}`);
  }
  lines.push("", `holes: ${r.holes.length} at a rate worth a form${r.holesBelow ? `; ${r.holesBelow} below the median rate left out` : ""}`, ...r.holes.map((h) => `  ${mark(h.id)}${h.id} ${h.item.family} ${h.item.paradigm}: ${holeLine(h.item).trim()}`));
  lines.push("", `gaps: ${r.gaps.length}`, ...r.gapNotes.map((n) => `  note: ${n}`), ...r.gaps.flatMap((g) => {
    const [first, ...rows] = gapLines(g.item);
    return [`  ${mark(g.id)}${g.id} ${first}`, ...rows.map((row) => `  ${row}`)];
  }));
  lines.push("", `kept by a closed row: ${r.kept.length}, never a recommendation`, ...r.kept.map((k) => `  ${keptLine(k)}`));
  lines.push("", `exceptions no change removes: ${r.unchanged.length}`, ...r.unchanged.map((e) => `  ${e.key}: ${e.what}`));
  lines.push("", `refused by the check before a build: ${r.refused.slots} slot moves, ${r.refused.exceptions} exception changes`);
  const passed = (id: string) => (r.passed ?? []).includes(id);
  if (r.structural) lines.push("", `structural: ${r.structural.length} proposals, ${r.structural.filter((p) => passed(p.id)).length} built and passed`, ...r.structural.map((p) => `  ${p.id} ${proposalLine(p.item, passed(p.id))}`));
  if (r.skipped.length) lines.push("", "not searchable:", ...r.skipped.map((s) => `  ${s.family}: ${s.why}`));
  return lines;
}

/** Whether a family has construction rows, so a model has rows to propose over. */
const hasRows = (design: Design, family: string): boolean => design.files.some((f) => familyOf({ file: f.file } as GrammarFile) === family && (f.constructions ?? []).length > 0);

export type AuditOptions = {
  /** The families to audit; every searchable family when empty. */
  families: readonly string[];
  /** Each list of the slots pass at most this many moves per family (default 10). */
  limit?: number;
  /** Ask a model for structural moves, through the spending guard. */
  structural?: { call: StructuralCall; overCap: boolean; log?: (line: string) => void };
  /** Where the ids are saved (default `AUDIT_SAVE`). */
  savePath?: string;
  /** Where the buildable candidates are saved (default `CANDIDATES_SAVE`). */
  candidatesPath?: string;
  /** Where the builds' records are read (default `BUILDS_DIR`). */
  buildsDir?: string;
  /** The `tmp/state` folder the gap reports are read from. */
  state?: string;
  design?: Design;
  table?: RateTable;
};

/** The scope a run's ids are saved under: `all`, or its families in order. */
const scopeOf = (families: readonly string[]): string => (families.length ? [...families].sort().join(",") : "all");

/** Chooses the audited families: the named ones, each searchable, or every searchable family with the others skipped. */
function auditedFamilies(dims: readonly FamilyDimensions[], names: readonly string[]): { audited: FamilyDimensions[]; skipped: { family: string; why: string }[] } {
  for (const n of names) {
    const d = dims.find((x) => x.family === n);
    if (!d) throw new AuditRefusal(`no family ${n}`);
    if (d.notSearchable) throw new AuditRefusal(`${n} is not searchable: ${d.notSearchable}`);
  }
  if (names.length) return { audited: dims.filter((d) => names.includes(d.family)), skipped: [] };
  return { audited: dims.filter((d) => !d.notSearchable), skipped: dims.filter((d) => d.notSearchable).map((d) => ({ family: d.family, why: d.notSearchable! })) };
}

/** Runs the passes and saves the ids: the report of `--audit`. */
export async function runAudit(options: AuditOptions): Promise<AuditReport> {
  const design = options.design ?? treeDesign();
  const table = options.table ?? treeRates();
  const dims = familyDimensions(design);
  const { audited, skipped } = auditedFamilies(dims, options.families);
  const names = audited.map((d) => d.family);
  const entries = readBacktest();
  const cost = designCost(design, table);
  const pins = resolvePins(design, readPins());
  const check = (c: Parameters<typeof checkCandidate>[1]) => checkCandidate(design, c, pins, { table });
  const slots: MovesResult[] = [];
  for (const family of names) {
    const input = familyInput([family], { design, table, cost });
    slots.push(await searchMoves(input, { check, judge: treeJudge(input, table), ...(options.limit ? { limit: options.limit } : {}) }));
  }
  const moves = slots.flatMap((r) => [...r.improvements, ...r.trades, ...r.notRobust, ...r.blocked]);
  const exceptions = await exceptionsPass(design, dims, { table, check, moves, ...(options.families.length ? { families: names } : {}) });
  const spaces = new Map(audited.map((d) => [d.family, familySpace(design, d.family, { table })]));
  const allHoles = findHoles(audited, spaces, table);
  const worth = allHoles.filter((h) => h.rate >= table.fallback);
  const holes = uniqueById(
    worth.map((h) => ({ id: recommendationId("holes", `${h.spelling}:${h.set}`), item: h })),
    (h) => `${h.item.spelling}:${h.item.set}`,
  );
  const tree = await treeGaps(options.state);
  const scopedGaps = options.families.length ? tree.gaps.filter((g) => g.family !== undefined && names.includes(g.family)) : tree.gaps;
  const gaps = scopedGaps.map((g) => ({ id: recommendationId("gaps", `${g.source}:${g.key}`), item: g }));
  const ranking = rankRecommendations([...slotRecommendations(slots), ...exceptionRecommendations(exceptions)]);
  const savePath = options.savePath ?? AUDIT_SAVE;
  // fallback: optional data: the first run of a clone has no saved audit
  const saved = existsSync(savePath) ? (JSON.parse(readFileSync(savePath, "utf8")) as SavedAudits) : undefined;
  const { against, next } = compareSaved(saved, scopeOf(options.families), savedIds({ ranking, holes, gaps }));
  mkdirSync(dirname(savePath), { recursive: true });
  writeFileSync(savePath, `${JSON.stringify(next, null, 2)}\n`);
  const costs = cost.families.filter((c) => !options.families.length || names.includes(c.name));
  const report: AuditReport = {
    agreement: agreementLine(entries, scoreBacktest(design, entries, table)),
    note: frequencyNote(table, searchedSets(design)),
    audited: names,
    skipped,
    ranking,
    costs,
    holes,
    holesBelow: allHoles.length - worth.length,
    gaps,
    gapNotes: tree.notes,
    kept: exceptions.kept,
    unchanged: exceptions.unchanged,
    refused: { slots: slots.reduce((n, r) => n + r.refused.length, 0), exceptions: exceptions.refused.length },
    ...(against ? { against } : {}),
  };
  if (options.structural) {
    const asked = costliestFamilies(costs.filter((c) => hasRows(design, c.name)));
    const { proposals } = await structuralProposals(
      asked.map((c) => familyBrief(design, c)),
      { call: options.structural.call, overCap: options.structural.overCap, ...(options.structural.log ? { log: options.structural.log } : {}) },
    );
    report.structural = proposals.map((p) => ({ id: recommendationId("structural", `${p.family}:${p.title}`), item: p }));
  }
  const candidatesPath = options.candidatesPath ?? CANDIDATES_SAVE;
  const buildable = ranking.filter((x) => x.rank !== "blocked" && x.candidate);
  const toBuild: SavedCandidates = { ranking: buildable, structural: report.structural ?? readCandidates(candidatesPath)?.structural ?? [] };
  mkdirSync(dirname(candidatesPath), { recursive: true });
  writeFileSync(candidatesPath, `${JSON.stringify(toBuild, null, 2)}\n`);
  const passed = [...passedBuilds(options.buildsDir)];
  if (passed.length) report.passed = passed;
  return report;
}
