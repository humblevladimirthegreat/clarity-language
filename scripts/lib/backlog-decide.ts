/**
 * The user's answer to a story's or epic's decisions (`npm run backlog -- decide`). The file goes first: the decision
 * and its **User decision (date):** line are written into the story file, or into the epic with a clause on its
 * **Status:** line, and that file alone is committed on `main`. For a parked target the store then records each answer
 * it lacks, and the last answer lifts a story's park and removes an epic's. A target with no park is answered from its
 * file's own **Open decisions**, and the file is the record: nothing is sent to the store, and an epic whose keyword is
 * `REFINING` turns `READY` in the same commit once its last decision is answered.
 */
import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";

import type { Command } from "./backlog-commands.ts";
import { type DecisionInput, fileDecisions, hasAnswer, hasDecisionSection, optionAnswer, withAnswer, withReady } from "./backlog-decisions.ts";
import type { Who } from "./backlog-record.ts";
import type { Decision, Park } from "./backlog-schemas.ts";
import { storeFor } from "./backlog-store-for.ts";
import { type Checkout, mainCheckout } from "./checkouts.ts";
import { commitFiles } from "./main-commit.ts";
import { findEpic, epicFile, storyFile, storyId } from "./plan-paths.ts";
import type { GitRun } from "./git-run.ts";
import { parkOf } from "./run-queue-life.ts";

/** The answer a call gives: the user's text, the decision's recommendation, or one of its lettered options (`--pick b`). */
export type DecideAnswer = { text: string } | { accept: true } | { pick: string };

/** What to answer: a story by its id or an epic by its file name (ending `.md`), one decision by number or all of them. */
export type DecideRequest = { target: string; n: number | "all"; answer: DecideAnswer };

/** The git that commits (`git` of run-queue-procs.ts), the clock that dates each answer, and the pause between busy retries. */
export type DecideDeps = { git: GitRun; now: () => Date; pause?: (ms: number) => void };

/**
 * What `decide` did: the commit it made (null when the file held every answer already), the decisions it recorded (in
 * the store for a park, in the file with none) and those answered already, whether the park is lifted (a story's) or
 * gone (an epic's) afterwards, and whether the commit turned a park-less epic `READY`. A refusal writes nothing; a
 * refused commit stops before the store.
 */
export type DecideResult =
  | { ok: true; commit: string | null; answered: number[]; already: number[]; lifted: boolean; ready: boolean }
  | { ok: false; reason: string };

/** A target's kind, its park in the store (null when it has none), and its file, absolute. */
type Found = { kind: "story" | "epic"; park: Park | null; file: string };

/** An answer to write: the decision (its number and text, as `withAnswer` finds it), the text, and whether it is the recommendation. */
type Given = { d: Pick<DecisionInput, "n" | "text">; text: string; accepted: boolean };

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

/** The text `answer` gives decision `d`, and whether it is the recommendation; a reason when `--accept` or `--pick` has none. */
function textOf(d: Pick<DecisionInput, "n" | "text" | "recommendation">, answer: DecideAnswer): { text: string; accepted: boolean } | string {
  if ("text" in answer) return { text: answer.text.trim(), accepted: false };
  if ("pick" in answer) {
    const picked = optionAnswer(d, answer.pick);
    return picked === null ? `decision ${d.n} has no option (${answer.pick.toLowerCase()})` : { text: picked, accepted: false };
  }
  if (d.recommendation === null) return `decision ${d.n} has no recommendation to accept`;
  if (/^\W*none\b/i.test(d.recommendation)) return `decision ${d.n} recommends none of its options, so there is nothing to accept`;
  return { text: d.recommendation, accepted: true };
}

/** The refusal of a decision number outside `1..k`, `where` naming what holds the decisions. */
function outOfRange(where: string, k: number, n: number | "all"): string | null {
  if (n === "all" ? k > 0 : Number.isInteger(n) && n >= 1 && n <= k) return null;
  if (k === 0) return `${where} has no numbered decision`;
  return `${where} has decision${k === 1 ? " 1" : `s 1 to ${k}`}, not ${n}`;
}

/** Commits `text` as `file`'s new text when it differs from `before`: the commit, null when unchanged, or a reason. */
function commitAnswers(root: Checkout, file: string, before: string, text: string, req: DecideRequest, deps: DecideDeps): { commit: string | null } | string {
  if (text === before) return { commit: null };
  const path = relative(root, file).replace(/\\/g, "/");
  const message = `${req.target}: ${req.n === "all" ? "user decisions" : `user decision ${req.n}`}`;
  const r = commitFiles(deps.git, mainCheckout(root), { writes: [{ path, text }], message, ...(deps.pause ? { pause: deps.pause } : {}) });
  return r.ok ? { commit: r.commit } : `the commit of ${path} failed, so the store is unchanged: ${r.reason}`;
}

/** The file's text with each answer it lacks written in; a decision the file answers already is left as it is, so a rerun on another day adds no second clause. */
function written(text: string, answers: Given[], date: string, kind: Found["kind"], target: string): string {
  for (const a of answers) {
    if (hasAnswer(text, a.d)) continue;
    text = withAnswer(text, { decision: a.d, answer: a.text, date, epic: kind === "epic" ? target : null });
  }
  return text;
}

/**
 * Answers decision `n` (or every decision) of `target` as `by`. With a park, writes each answer the file lacks into the
 * file where `root` has it and commits that file alone (`<target>: user decision <n>`, or `user decisions` for all),
 * then sends one `decision-answered` per decision the store lacks. With no park, the decisions are the file's own
 * **Open decisions**: each unanswered one chosen is written and committed the same way (`--accept-all` skipping those
 * answered), nothing is sent to the store, and an epic whose keyword is `REFINING` is made `READY` in that commit once
 * none is left open. Refuses, writing nothing: a decision number out of range (or a park-less file with no **Open
 * decisions**), an empty answer, `--pick` over all decisions or of a letter the decision lacks, and `--accept` of a
 * recommendation that is missing or *none*. Run again for the same decision, it makes no commit and adds no event.
 */
export function decide(root: Checkout, req: DecideRequest, by: Who, deps: DecideDeps): DecideResult {
  const found = find(root, req.target);
  if (typeof found === "string") return { ok: false, reason: found };
  if ("text" in req.answer && !req.answer.text.trim()) return { ok: false, reason: "the answer is empty" };
  if ("pick" in req.answer && req.n === "all") return { ok: false, reason: "--pick answers one decision, not all of them" };
  return found.park === null ? decideInFile(root, found, req, deps) : decideParked(root, { ...found, park: found.park }, req, by, deps);
}

/** `decide` for a parked target: the park's decisions, the file written and committed, then the store. */
function decideParked(root: Checkout, found: Found & { park: Park }, req: DecideRequest, by: Who, deps: DecideDeps): DecideResult {
  const { kind, park, file } = found;
  const range = outOfRange(`${kind} \`${req.target}\`'s park`, park.decisions.length, req.n);
  if (range !== null) return { ok: false, reason: range };
  const chosen = req.n === "all" ? park.decisions : [park.decisions[req.n - 1]!];
  const now = deps.now();
  const answers: (Given & { d: Decision; at: string })[] = [];
  for (const d of chosen) {
    if (d.answer) {
      answers.push({ d, ...d.answer });
      continue;
    }
    const a = textOf(d, req.answer);
    if (typeof a === "string") return { ok: false, reason: a };
    answers.push({ d, ...a, at: now.toISOString() });
  }

  const before = readFileSync(file, "utf8");
  const text = answers.reduce((t, a) => written(t, [a], a.at.slice(0, 10), kind, req.target), before);
  const committed = commitAnswers(root, file, before, text, req, deps);
  if (typeof committed === "string") return { ok: false, reason: committed };
  const { commit } = committed;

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
  return { ok: true, commit, answered, already, lifted, ready: false };
}

/** `decide` for a target with no park: the file's own **Open decisions**, written and committed; the store untouched. */
function decideInFile(root: Checkout, found: Found, req: DecideRequest, deps: DecideDeps): DecideResult {
  const { kind, file } = found;
  const before = readFileSync(file, "utf8");
  if (!hasDecisionSection(before)) return { ok: false, reason: `${kind} \`${req.target}\` is not parked and has no Open decisions section` };
  const decisions = fileDecisions(before);
  const range = outOfRange(`${kind} \`${req.target}\`'s Open decisions`, decisions.length, req.n);
  if (range !== null) return { ok: false, reason: range };
  const chosen = req.n === "all" ? decisions : [decisions[req.n - 1]!];
  const answers: Given[] = [];
  const already: number[] = [];
  for (const d of chosen) {
    if (d.answer) {
      already.push(d.n);
      continue;
    }
    const a = textOf(d, req.answer);
    if (typeof a === "string") return { ok: false, reason: a };
    answers.push({ d, ...a });
  }

  const date = deps.now().toISOString().slice(0, 10);
  const answeredText = written(before, answers, date, kind, req.target);
  // An epic's keyword turns READY only with an answer of this call, so a rerun leaves a keyword it finds as it is.
  const text = kind === "epic" && answeredText !== before ? withReady(answeredText, date) : answeredText;
  const committed = commitAnswers(root, file, before, text, req, deps);
  if (typeof committed === "string") return { ok: false, reason: committed };
  return { ok: true, commit: committed.commit, answered: answers.map((a) => a.d.n), already, lifted: false, ready: text !== answeredText };
}
