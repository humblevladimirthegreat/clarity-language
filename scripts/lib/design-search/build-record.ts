/**
 * What a build leaves for the dossier (docs/meta/design-search.md#dossier): the record `--build` writes for each built
 * candidate under `tmp/state/design-search/builds/`, and the simulated learner's result that `--dossier --learner` adds.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { tmpPath } from "../../../src/tmp-paths.js";
import type { Prediction } from "../fresh-reader.js";
import type { Candidate, Terms } from "./cost.js";
import type { LandingEdit, Respelled } from "./landing.js";
import type { Verdict } from "./oracle.js";

/** Where `--build` writes one record per built candidate, `<id>.json`. */
export const BUILDS_DIR = tmpPath("state", "design-search", "builds");

/** Who built the candidate: the script in its own process, or a `worker` agent in a unit worktree. */
export type BuildKind = "searched" | "structural";

/** The oracle's run on a built candidate, as the dossier gives it. */
export type OracleSummary = {
  /** The count per verdict over the recorded sentences (a structural build's: over the lines of `engine-diff --diff`). */
  counts: Record<Verdict, number>;
  skipped: number;
  /** The sweep's share line (`sweepLine`), when a sweep ran. */
  sweep?: string;
  /** Up to five failure lines per verdict, as the oracle prints them. */
  failures: string[];
  /** The lines the candidate declared, apart from the failures. */
  declared: number;
  passes: boolean;
};

/** One built candidate. */
export type BuildRecord = {
  /** The audit's id of the recommendation or structural proposal. */
  id: string;
  kind: BuildKind;
  family: string;
  /** The move in a sentence. */
  move: string;
  /** The route that led to it: the audit's pass and place, `audit, slots pass: improvement`. */
  route: string;
  candidate: Candidate;
  /** The whole language's terms before and after. */
  before: Terms;
  after: Terms;
  /** `verdictOf(before, after)` (cost.ts): improvement, trade, worse or the same, with the term that decides it. */
  verdict: { verdict: string; term?: string; by?: number };
  /** Whether it stays an improvement on every frequency estimate (`Judge.robust`, moves.ts). */
  robust: boolean;
  oracle: OracleSummary;
  /** A structural build's worktree and branch. */
  worktree?: { path: string; branch: string };
  /** A structural build's estimate and what it spent, in dollars. */
  cost?: { estimateUsd: number; spentUsd: number };
  /** When it was built, as an ISO date. */
  builtAt: string;
};

/**
 * How a candidate lands: a searched move by the edits of its members' spelling roots and the closed-form retie, with
 * what that respells (landing.ts); a structural one by its worktree's diff, with the doc lines it changes.
 */
export type Landing = { kind: "searched"; edits: LandingEdit[]; respelled: Respelled } | { kind: "structural"; count: number; commands: string[] };

/** The simulated learner's draft: the paragraph and the two examples the easy-to-use criterion asks for. */
export type LearnerDraft = { paragraph: string; examples: { ageben: string; english: string }[] };

/** The simulated learner's run: the draft, the fresh reader's predictions on it, and the share of witnesses it predicted. */
export type LearnerResult = {
  draft: LearnerDraft;
  predictions: Prediction[];
  /** The candidate's witnesses, as the candidate spells them. */
  witnesses: string[];
  /** The witnesses the fresh reader gave as accepted sentences. */
  predicted: string[];
  estimateUsd: number;
  spentUsd: number;
};

/** A record that `--dossier` asks for and no build wrote. */
export class BuildMissingError extends Error {}

/** Writes a build's record, `<dir>/<id>.json`. */
export function writeBuild(record: BuildRecord, dir: string = BUILDS_DIR): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${record.id}.json`), `${JSON.stringify(record, null, 2)}\n`);
}

/** Reads a build's record; throws `BuildMissingError` when no build wrote one. */
export function readBuild(id: string, dir: string = BUILDS_DIR): BuildRecord {
  const file = join(dir, `${id}.json`);
  if (!existsSync(file)) throw new BuildMissingError(`no build of ${id}: run --build first (it writes ${file})`);
  return JSON.parse(readFileSync(file, "utf8")) as BuildRecord;
}

/** The ids of every build whose oracle passed. */
export function passedBuilds(dir: string = BUILDS_DIR): Set<string> {
  // fallback: optional data: a clone with no build has no folder
  if (!existsSync(dir)) return new Set();
  const ids = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -".json".length));
  return new Set(ids.filter((id) => readBuild(id, dir).oracle.passes));
}
