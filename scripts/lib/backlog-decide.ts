/**
 * The user's answer to a parked story's or epic's decisions (`npm run backlog -- decide`). The file goes first: the
 * decision and its **User decision (date):** line are written into the story file, or into the epic with a clause on
 * its **Status:** line, and that file alone is committed on `main`. Then the store records each answer it lacks; the
 * last answer lifts a story's park and removes an epic's.
 */
import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";

import type { Command } from "./backlog-commands.ts";
import { hasAnswer, withAnswer } from "./backlog-decisions.ts";
import type { Who } from "./backlog-record.ts";
import type { Decision, Park } from "./backlog-schemas.ts";
import { storeFor } from "./backlog-store-for.ts";
import { type Checkout, mainCheckout } from "./checkouts.ts";
import { commitFiles } from "./main-commit.ts";
import { findEpic, epicFile, storyFile, storyId } from "./plan-paths.ts";
import type { GitRun } from "./run-queue-procs.ts";
import { parkOf } from "./run-queue-life.ts";

/** The answer a call gives: the user's text, or the decision's recommendation. */
export type DecideAnswer = { text: string } | { accept: true };

/** What to answer: a story by its id or an epic by its file name (ending `.md`), one decision by number or all of them. */
export type DecideRequest = { target: string; n: number | "all"; answer: DecideAnswer };

/** The git that commits (`git` of run-queue-procs.ts), the clock that dates each answer, and the pause between busy retries. */
export type DecideDeps = { git: GitRun; now: () => Date; pause?: (ms: number) => void };

/**
 * What `decide` did: the commit it made (null when the file held every answer already), the decisions it recorded in
 * the store and those the store held already, and whether the park is lifted (a story's) or gone (an epic's)
 * afterwards. A refusal writes nothing; a refused commit stops before the store.
 */
export type DecideResult =
  | { ok: true; commit: string | null; answered: number[]; already: number[]; lifted: boolean }
  | { ok: false; reason: string };

/** A target's kind, its park in the store (null when it has none), and its file, absolute. */
type Found = { kind: "story" | "epic"; park: Park | null; file: string };

/** The target's file and park; a reason when the target has no file. */
function find(root: Checkout, target: string): Found | string {
  const store = storeFor(root);
  if (target.endsWith(".md")) {
    const file = findEpic(root, epicFile(target));
    if (file === null) return `no epic \`${target}\` in an epic folder`;
    return { kind: "epic", park: store.epic(epicFile(target))?.park ?? null, file };
  }
  const file = storyFile(root, target);
  if (!existsSync(file)) return `no story \`${target}\``;
  const record = store.story(storyId(target));
  return { kind: "story", park: (record && parkOf(record.life)) ?? null, file };
}

/** The decision's answer: the one the store holds, else the request's text or the recommendation; a reason when `--accept` has none. */
function answerOf(d: Decision, answer: DecideAnswer, now: Date): { text: string; accepted: boolean; at: string } | string {
  if (d.answer) return d.answer;
  if ("text" in answer) return { text: answer.text.trim(), accepted: false, at: now.toISOString() };
  if (d.recommendation === null) return `decision ${d.n} has no recommendation to accept`;
  return { text: d.recommendation, accepted: true, at: now.toISOString() };
}

/**
 * Answers decision `n` (or every decision) of `target`'s park as `by`. Writes each answer the file lacks into the file
 * where `root` has it and commits that file alone (`<target>: user decision <n>`, or `user decisions` for all), then
 * sends one `decision-answered` per decision the store lacks. Refuses, writing nothing, a target with no park, a
 * decision number out of range, an empty answer, and an accepted recommendation that is missing. Run again for the
 * same decision, it makes no commit and adds no event.
 */
export function decide(root: Checkout, req: DecideRequest, by: Who, deps: DecideDeps): DecideResult {
  const found = find(root, req.target);
  if (typeof found === "string") return { ok: false, reason: found };
  const { kind, park, file } = found;
  if (park === null) return { ok: false, reason: `${kind} \`${req.target}\` is not parked` };
  if ("text" in req.answer && !req.answer.text.trim()) return { ok: false, reason: "the answer is empty" };
  const k = park.decisions.length;
  if (req.n !== "all" && (!Number.isInteger(req.n) || req.n < 1 || req.n > k)) {
    return { ok: false, reason: `${kind} \`${req.target}\`'s park has decision${k === 1 ? " 1" : `s 1 to ${k}`}, not ${req.n}` };
  }
  const chosen = req.n === "all" ? park.decisions : [park.decisions[req.n - 1]!];
  const now = deps.now();
  const answers: { d: Decision; text: string; accepted: boolean; at: string }[] = [];
  for (const d of chosen) {
    const a = answerOf(d, req.answer, now);
    if (typeof a === "string") return { ok: false, reason: a };
    answers.push({ d, ...a });
  }

  const before = readFileSync(file, "utf8");
  let text = before;
  for (const a of answers) {
    // A decision the file answers already is left as it is, so a rerun on another day adds no second clause.
    if (hasAnswer(text, a.d)) continue;
    text = withAnswer(text, { decision: a.d, answer: a.text, date: a.at.slice(0, 10), epic: kind === "epic" ? req.target : null });
  }
  let commit: string | null = null;
  if (text !== before) {
    const path = relative(root, file).replace(/\\/g, "/");
    const message = `${req.target}: ${req.n === "all" ? "user decisions" : `user decision ${req.n}`}`;
    const r = commitFiles(deps.git, mainCheckout(root), { writes: [{ path, text }], message, ...(deps.pause ? { pause: deps.pause } : {}) });
    if (!r.ok) return { ok: false, reason: `the commit of ${path} failed, so the store is unchanged: ${r.reason}` };
    commit = r.commit;
  }

  const store = storeFor(root);
  const subject = { kind, id: req.target };
  const answered: number[] = [];
  const already: number[] = [];
  for (const a of answers) {
    if (a.d.answer) {
      already.push(a.d.n);
      continue;
    }
    const command: Command = { kind: "decision-answered", subject, n: a.d.n, text: a.text, accepted: a.accepted, at: a.at };
    const r = store.apply(command, by);
    if (!r.ok) return { ok: false, reason: `${commit ? `committed ${commit.slice(0, 12)}, but ` : ""}the store refused decision ${a.d.n}: ${r.refusal}` };
    answered.push(a.d.n);
  }
  const after = find(root, req.target);
  const lifted = typeof after !== "string" && (after.park === null || after.park.lifted !== undefined);
  return { ok: true, commit, answered, already, lifted };
}
