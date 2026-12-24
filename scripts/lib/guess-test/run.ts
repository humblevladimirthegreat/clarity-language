/**
 * The calls of the guess test, readers then judge (docs/meta/procedures/fresh-reader.md). A reply is read before it is
 * recorded, so a malformed one is asked for again and a stopped run carries on from good replies only.
 */
import { existsSync, readFileSync } from "node:fs";

import type { ClassifyTables } from "../../../src/parse/classify.ts";
import { recordedCaller, replyKey, type Caller, type CallRecord } from "../fresh-reader.ts";
import { withRetry, type CompleteResult } from "../models/provider.ts";
import { readAnswers, type Answer, type ReaderCall } from "./ask.ts";
import { mergeRounds, nearWords, planJudging, readJudging, scoreSaid, type JudgeCall, type JudgedEntry, type NearWord, type Said } from "./judge.ts";

/** A call as it is sent, and as its reply is keyed. */
export type Sent = { system: string; prompt: string; schema: object };

/** Sends a call in a reader's name and gives what `read` makes of the reply. */
export type Ask = <T>(sent: Sent, reader: string, read: (reply: CompleteResult) => T) => Promise<T>;

export type AskSetup = { call: Caller; model: string; file: string; calls: CallRecord[]; fresh?: boolean; retry?: typeof withRetry };

/** An {@link Ask} that answers from the recorded replies in `file` where it can, and records each new one there. */
export function recordedAsk({ call, model, file, calls, fresh = false, retry = withRetry }: AskSetup): Ask {
  const callers = new Map<string, Caller>();
  const reads = new Map<string, (reply: CompleteResult) => unknown>();
  return async (sent, reader, read) => {
    reads.set(`${reader}\0${sent.prompt}`, read);
    let caller = callers.get(reader);
    if (!caller) {
      const checked: Caller = (system, prompt, schema) =>
        retry(async () => {
          const reply = await call(system, prompt, schema);
          reads.get(`${reader}\0${prompt}`)!(reply);
          return reply;
        });
      caller = recordedCaller(checked, model, file, calls, fresh, reader);
      callers.set(reader, caller);
    }
    return read(await caller(sent.system, sent.prompt, sent.schema));
  };
}

/** Whether a call has a recorded reply in `file`, so that it costs nothing. */
export function isRecorded(file: string, model: string): (sent: Sent, reader: string) => boolean {
  const keys = new Set(existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => (JSON.parse(l) as { key: string }).key) : []);
  return (sent, reader) => keys.has(replyKey(model, sent.system, sent.prompt, reader));
}

/** How many calls run at once, and the most that `--at-once` may ask for. */
export const AT_ONCE = 4;
export const MOST_AT_ONCE = 8;

/** `run` on each of `list`, a few at once. After a failure no more start, and those under way end first, so their replies are recorded. */
export async function fewAtOnce<T, R>(list: readonly T[], run: (t: T) => Promise<R>, atOnce = AT_ONCE): Promise<R[]> {
  const out: R[] = [];
  const failures: unknown[] = [];
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < list.length && failures.length === 0) {
      const at = next++;
      try {
        out[at] = await run(list[at]!);
      } catch (error) { // fallback: kept until the calls under way have ended, then thrown below
        failures.push(error);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(atOnce, list.length) }, worker));
  if (failures.length) throw failures[0];
  return out;
}

/** Every reader's answers. */
export const askReaders = async (calls: readonly ReaderCall[], ask: Ask, atOnce = AT_ONCE): Promise<Answer[]> =>
  (await fewAtOnce(calls, (c) => ask(c, c.reader, (reply) => readAnswers(c, reply)), atOnce)).flat();

/** The accepted words near a form, each form's worked out once. */
export function nearOnce(tables: ClassifyTables): (form: string) => NearWord[] {
  const near = new Map<string, NearWord[]>();
  return (form) => {
    const got = near.get(form) ?? nearWords(form, tables);
    near.set(form, got);
    return got;
  };
}

/** The judge's calls for what the readers would answer, to estimate and print before any reader has. */
export const expectedJudging = (calls: readonly ReaderCall[], near: (form: string) => NearWord[]): JudgeCall[] =>
  planJudging(
    calls.filter((c) => c.direction !== "say").flatMap((c) =>
      c.items.map((item): Answer => ({ item, direction: c.direction, reader: c.reader, english: `(the English of the sentence, by ${c.reader})`, means: "(what the form means)", sure: "a guess", wentBy: "" })),
    ),
    near,
  );

/** The judge's verdicts, each what most of its rounds gave. */
export const askJudge = async (calls: readonly JudgeCall[], ask: Ask, atOnce = AT_ONCE): Promise<JudgedEntry[]> =>
  mergeRounds((await fewAtOnce(calls, (c) => ask(c, c.reader, (reply) => readJudging(c, reply)), atOnce)).flat());

/** The scores of the words readers gave for a gap. */
export const scoreAll = (answers: readonly Answer[], tables: ClassifyTables): Said[] => answers.filter((a) => a.direction === "say").map((a) => scoreSaid(a, tables));
