// What a session build (`run-story --session`) cost, recorded when it stops, is released or lands: one `spent`
// entry on the story's record (`session-spent`), its dollars read from the claim's sessions' transcripts as
// `token-report` prices them, and one `full-runs.jsonl` line per session with role `sessionBuild`.
import { appendFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

import type { SessionBuild } from "./backlog-record.ts";
import type { stepCostSchema } from "./backlog-schemas.ts";
import { stateOf, storeFor } from "./backlog-store-for.ts";
import { lineRole, readRunLines, RUN_LINE_SCHEMA, type RunLine } from "./full-runs-line.ts";
import { storyId, type StoryId } from "./plan-paths.ts";
import { listTranscripts } from "./token-report-parse.ts";
import { mainCheckoutRoot, priceTranscript, repoProjectDirs } from "./token-report-story.ts";
import { readUsage } from "./run-queue-procs.ts";
import { stepReading, type StepReading } from "./run-queue-state.ts";
import type { z } from "zod";

/** A `spent` entry as `session-spent` takes it. */
export type StepCost = z.infer<typeof stepCostSchema>;

/** A `spent` entry as the record holds it, the fields read here. */
type HeldEntry = { usd?: number | undefined; sessionBuild?: true | undefined };

/** The line role of a session build's sessions in `full-runs.jsonl`. */
export const SESSION_BUILD_ROLE = "session-build";

/**
 * The `spent` entry of a session build at this stop: step `phase <k>`, `k` one above the session-build entries
 * already in `spent`; `before` the claim's `reading` and `after` the fresh one, each left out when null; `usd` the
 * sessions' total less the session-build entries' `usd` so far, floored at 0, left out when null.
 */
export function sessionBuildSpentEntry(spent: readonly HeldEntry[], claim: Pick<SessionBuild, "reading">, after: StepReading | null, usd: number | null): StepCost {
  const earlier = spent.filter((e) => e.sessionBuild === true);
  const paid = earlier.reduce((sum, e) => sum + (typeof e.usd === "number" ? e.usd : 0), 0);
  return {
    step: `phase ${earlier.length + 1}` as StepCost["step"],
    ...(claim.reading ? { before: claim.reading } : {}),
    ...(after ? { after } : {}),
    ...(usd === null ? {} : { usd: Math.max(0, usd - paid) }),
    sessionBuild: true,
  };
}

/** A session's transcript cost: its main transcript and subagents in the first project folder holding `<session>.jsonl`; 0 when none does, null when one is unpriced. */
export function sessionUsd(dirs: readonly string[], session: string): { usd: number | null; start: string | null } {
  const dir = dirs.find((d) => existsSync(join(d, `${session}.jsonl`)));
  if (!dir) return { usd: 0, start: null };
  const skip = readdirSync(dir)
    .filter((f) => f.endsWith(".jsonl") && f !== `${session}.jsonl`)
    .map((f) => f.slice(0, -6));
  const transcripts = listTranscripts(dir, { since: null, until: null, skip });
  let usd: number | null = 0;
  for (const t of transcripts) {
    const priced = priceTranscript(t).usd;
    usd = usd === null || priced === null ? null : usd + priced;
  }
  return { usd, start: transcripts.find((t) => !t.sub)?.start ?? null };
}

/** The run a session build's lines belong to, as the runner's `<id>@<taken up>`: the story and its claim's time. */
export const sessionBuildRunId = (id: string, claim: Pick<SessionBuild, "claimed">): string => `${id}@${claim.claimed}`;

/**
 * The `full-runs.jsonl` lines of story `id`'s claim at `now`, one per session: its cost since its last session-build
 * line of the story in `prior` (so a session's lines sum to its cost), floored at 0 and left out when unpriced; it
 * spans from that line's end (else the session's first transcript, else the claim) to `now`.
 */
export function sessionBuildLines(prior: readonly RunLine[], id: string, claim: Pick<SessionBuild, "sessions" | "claimed">, step: string, costs: ReadonlyMap<string, { usd: number | null; start: string | null }>, now: Date): RunLine[] {
  return claim.sessions.map((session) => {
    const own = prior.filter((l) => lineRole(l) === SESSION_BUILD_ROLE && l.story === id && l.session === session);
    const counted = own.reduce((sum, l) => sum + (typeof l.cost_usd === "number" ? l.cost_usd : 0), 0);
    const cost = costs.get(session) ?? { usd: 0, start: null };
    const start = own.at(-1)?.end ?? cost.start ?? claim.claimed;
    return {
      schema: RUN_LINE_SCHEMA,
      role: SESSION_BUILD_ROLE,
      story: id,
      run_id: sessionBuildRunId(id, claim),
      step,
      proposal: `${id}.md`,
      session,
      start,
      end: now.toISOString(),
      ...(cost.usd === null ? {} : { cost_usd: Math.max(0, cost.usd - counted) }),
    };
  });
}

/** What `recordSessionBuildCost` reads and writes outside the store, each replaceable in a test. */
export type SessionBuildCostDeps = {
  /** The main checkout's root. */
  mainRoot: string;
  /** The folder of the project folders (`repoProjectDirs`'s `projects`); undefined for its default. */
  projects: string | undefined;
  /** The fresh 7-day window reading, labelled `label`; null when it fails. */
  reading: (label: string) => StepReading | null;
  now: () => Date;
  /** The `full-runs.jsonl` the lines are appended to. */
  linesFile: string;
};

/** The runner's reading of the 7-day window (`readUsage`, taken in the checkout `root`), as a step keeps it; null when it fails. */
function runnerReading(root: string, label: string): StepReading | null {
  const r = readUsage(root, label);
  return r ? stepReading(r) : null;
}

/**
 * Records what story `id`'s session build cost since its last entry: sends `session-spent` with `sessionBuildSpentEntry`'s
 * entry (writer `session`), appends `sessionBuildLines`' lines to `full-runs.jsonl`, and returns the entry. Throws when the story
 * has no `sessionBuild` part, or the store refuses the command.
 */
export function recordSessionBuildCost(root: string, id: StoryId, deps: Partial<SessionBuildCostDeps> = {}): StepCost {
  const claim = storeFor(root).story(storyId(id))?.sessionBuild;
  if (!claim) throw new Error(`${id}: the story is not claimed by a session build`);
  const spent = stateOf(root, id).spent ?? [];
  const mainRoot = deps.mainRoot ?? mainCheckoutRoot(root);
  const dirs = repoProjectDirs(mainRoot, deps.projects);
  const costs = new Map(claim.sessions.map((s) => [s, sessionUsd(dirs, s)] as const));
  const values = [...costs.values()].map((c) => c.usd);
  const total = values.includes(null) ? null : values.reduce<number>((sum, u) => sum + (u ?? 0), 0);
  const step = sessionBuildSpentEntry(spent, claim, null, null).step;
  const label = `after ${id}.md ${step}`;
  const after = deps.reading ? deps.reading(label) : runnerReading(root, label);
  const entry = sessionBuildSpentEntry(spent, claim, after, total);
  const sent = storeFor(root).apply({ kind: "session-spent", id, spent: entry }, "session");
  if (!sent.ok) throw new Error(sent.refusal);
  const file = deps.linesFile ?? join(mainRoot, "tmp", "state", "full-runs.jsonl");
  const lines = sessionBuildLines(readRunLines(file), id, claim, step, costs, (deps.now ?? (() => new Date()))());
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
  return entry;
}
