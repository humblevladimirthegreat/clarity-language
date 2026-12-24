/**
 * A searched move's candidate built in one process (docs/meta/design-search.md): its trade, which respells
 * members by set and job, becomes the moves of the forms drill (src/forms/drill.ts), so the engines' tables and the
 * respeller's inventory are made in memory, with no worktree and no model. A set the drill does not report as row-driven
 * (src/forms/drill-baseline.json), or a member the drill holds back from its trade, is not buildable.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { partMoves, senseRoles, withPartMoves } from "../../../src/forms/drill-sets.js";
import { movedTables, type DrillContext } from "../../../src/forms/drill.js";
import { inventoryMovedBy } from "../../../src/forms/moved-inventory.js";
import { formOfJob, membersByJob, type FormInventory } from "../../../src/forms/inventory.js";
import { mapInventory, type FormsMap } from "../../../src/forms/map.js";
import type { Inventory } from "../../../src/forms/respell.js";
import type { ClassifyTables } from "../../../src/parse/classify.js";
import { REPO_ROOT } from "../../../src/repo-paths.js";
import type { Candidate } from "./cost.js";
import { asSpelling } from "../../../src/forms/spelling.js";

/** A built candidate: the tables the engines run under, the respeller's inventory, and each set's moves, form to form. */
export type Built = { tables: ClassifyTables; to: Inventory; moves: Map<string, Map<string, string>> };

/** Each set's verdict in the drill's committed report. */
export type DrillVerdicts = Readonly<Record<string, { verdict: string }>>;

/** The drill's committed verdicts (`npm run forms -- --drill`), by set. */
export function drillVerdicts(): DrillVerdicts {
  return (JSON.parse(readFileSync(join(REPO_ROOT, "src/forms/drill-baseline.json"), "utf8")) as { sets: DrillVerdicts }).sets;
}

/** A set a candidate cannot be built on, and why. */
export type Unbuildable = { set: string; why: string };

/** A candidate refused before its build: each set it is not buildable on. */
export class NotBuildableError extends Error {
  constructor(
    readonly candidate: string,
    readonly sets: readonly Unbuildable[],
  ) {
    super(`candidate ${candidate}: not buildable: ${sets.map(unbuildableLine).join("; ")}`);
    this.name = "NotBuildableError";
  }
}

/** One set's refusal: `parser.X: not buildable (the drill reports it differs)`. */
export function unbuildableLine(u: Unbuildable): string {
  return `${u.set}: not buildable (${u.why})`;
}

/** Each set's moves in `inventory`, form to form; throws on a set the inventory does not hold, or a job its set has not. */
export function candidateMoves(candidate: Candidate, inventory: FormInventory): Map<string, Map<string, string>> {
  const out = new Map<string, Map<string, string>>();
  for (const [set, byJob] of Object.entries(candidate.trade ?? {})) {
    membersByJob(inventory, set); // an unknown set throws, a trade of none of its jobs included
    const moves = new Map<string, string>();
    for (const [job, form] of Object.entries(byJob)) {
      const from = formOfJob(inventory, set, job);
      if (form !== from) moves.set(from, form);
    }
    if (moves.size > 0) out.set(set, moves);
  }
  return out;
}

/** Each member spelled apart in two inventories, by set and job, with its spelling in `to`. */
export function movedMembers(from: FormInventory, to: FormInventory): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const [set, forms] of Object.entries(to.sets)) {
    const before = membersByJob(from, set);
    const moved = Object.entries(forms).filter(([job, form]) => before[job] !== form);
    if (moved.length > 0) out[set] = Object.fromEntries(moved);
  }
  return out;
}

/**
 * The sets a candidate is not buildable on: each traded set whose drill verdict is not `row-driven`, and each whose
 * trade moves a member the drill holds back, with the row that says why. Empty when every set is buildable.
 */
export function notBuildable(candidate: Candidate, ctx: DrillContext, verdicts: DrillVerdicts = drillVerdicts()): Unbuildable[] {
  const out: Unbuildable[] = [];
  for (const [set, moves] of candidateMoves(candidate, ctx.tables.inventory)) {
    const verdict = verdicts[set]?.verdict;
    if (verdict !== "row-driven") {
      out.push({ set, why: verdict ? `the drill reports it ${verdict}` : "the drill reports no verdict for it" });
      continue;
    }
    for (const from of moves.keys()) {
      const held = ctx.held.find((h) => h.set === set && h.member === from);
      if (held) out.push({ set, why: `${from} is held back from the drill's trade by ${held.row}: ${held.why}` });
    }
  }
  return out;
}

/**
 * The candidate built in memory: its moves, the respeller's inventory (`mapInventory` over the moves, a sense set's
 * keyed by the role letters `senseRoles` gives), and the tables `movedTables` makes. Throws `NotBuildableError` when
 * `notBuildable` names a set.
 */
export function buildCandidate(candidate: Candidate, ctx: DrillContext, verdicts: DrillVerdicts = drillVerdicts()): Built {
  const refused = notBuildable(candidate, ctx, verdicts);
  if (refused.length > 0) throw new NotBuildableError(candidate.name, refused);
  const moves = candidateMoves(candidate, ctx.tables.inventory);
  const map: FormsMap = { rev: candidate.name, commit: "", sets: [] };
  for (const [set, setMoves] of moves) {
    const madeOf = ctx.madeOf.get(set);
    if (!madeOf) throw new Error(`candidate ${candidate.name}: no grammar set ${set}`);
    const roles = senseRoles(set, ctx.index, ctx.overlays);
    const jobs = new Map(Object.entries(membersByJob(ctx.tables.inventory, set)).map(([job, form]) => [form, job]));
    const moved = [...setMoves].map(([from, to]) => ({ job: jobs.get(asSpelling(from))!, from, to, roles: [...roles(from)] }));
    map.sets.push({ set, madeOf: { kind: madeOf.kind, ...(madeOf.slot ? { slot: madeOf.slot } : {}) }, moved, added: [], removed: [] });
  }
  const name = `candidate ${candidate.name}`;
  // The members made of a moved part follow it, in the words as in the tables.
  const followed = partMoves(ctx.tables.inventory, inventoryMovedBy(ctx.tables.inventory, moves, name));
  const to = withPartMoves(mapInventory(map), followed, ctx.index, ctx.overlays);
  return { tables: movedTables(moves, ctx, name), to, moves };
}
