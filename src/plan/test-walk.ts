/**
 * What the tests of a plan's run share (docs/meta/plan-executor.md#driver): the fixture plans, a walk of the machine's own
 * data, every way a run can go, and the loop's run of the same text with stub tools.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import type { Host, ReferCtx } from "../interpret/host.js";
import { createSession, forceOf, run } from "../interpret/run.js";
import type { Term } from "../interpret/types.js";
import { parseEntries } from "../knowledge/entries.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { planMachine, type MachineState, type Move, type PlanMachine, type StateId, type Undone } from "./machine.js";
import { readPlanGloss } from "./read-gloss.js";
import type { PlanSentence } from "./read-plan.js";

export const tables = loadDefaultTables();
const plansOf = (file: string): [string, string][] =>
  parseEntries(file, readFileSync(new URL(`./fixtures/${file}`, import.meta.url), "utf8")).entries.map((e) => [e.id.replace(/\.plan$/, ""), e.gloss]);
/** The fixture plans' glosses, by name. */
export const plans = new Map([...plansOf("trial.gloss"), ...plansOf("machine.gloss")]);

export function sentencesOf(gloss: string): PlanSentence[] {
  const read = readPlanGloss(gloss, tables, "p");
  assert.ok("sentences" in read, JSON.stringify(read));
  return read.sentences;
}
export const machineOf = (gloss: string): PlanMachine => planMachine(sentencesOf(gloss), "p");
export const machine = (name: string): PlanMachine => machineOf(plans.get(name)!);

/** What a stub tool, a condition, a set or a timer does: one of the ways out of the state it is asked in. */
export type Choose = (at: string, ways: readonly string[]) => string;
export type Walk = { end: string; undone: Undone[]; calls: string[] };

/** Walk a machine to its end. A call and a choice are named by the state's id, each set's member numbered as the evaluator does. `reverse` takes regions last first. */
export function walk(m: PlanMachine, choose: Choose, size: number, reverse = false): Walk {
  const undone: Undone[] = [];
  const calls: string[] = [];
  const sets = new Map<StateId, { at: number; size: number }>();
  const named = (id: StateId): string => [...sets].reduceRight((name, [set, { at }]) => (name.startsWith(`${set}/e`) ? `${set}/e${at}${name.slice(set.length + 2)}` : name), id);
  const take = (moves: readonly Move[]): StateId => {
    const open = moves.find(({ guard }) => {
      if (!guard) return true;
      if (guard.type === "anyUndone") return undone.length > 0;
      if (guard.type === "stops") return undone.some((u) => u.sentence === guard.params.sentence && u.why !== "cannot-tell");
      const set = sets.get(guard.params.set)!;
      return set.at + 1 < set.size;
    })!;
    for (const { type, params } of open.actions ?? []) {
      if (type === "nextMember") sets.get(params.set)!.at++;
      else if (type === "undone" && !undone.some((u) => u.sentence === params.sentence && u.why === params.why && u.at === params.at)) undone.push(params);
    }
    return open.target.slice(1);
  };
  /** Go through `states` from `id` until a move leaves them or a final state is reached; the state it ends at. */
  const through = (states: Record<StateId, MachineState>, id: StateId): StateId => {
    for (let s = states[id]; s && s.type !== "final"; s = states[id]) id = step(s);
    return id;
  };
  const step = (s: MachineState): StateId => {
    if (s.type === "parallel") {
      const regions = Object.values(s.states!);
      for (const region of reverse ? regions.reverse() : regions) {
        const id = through(region.states!, region.initial!);
        if (!region.states![id]) return id;
      }
      return take(s.onDone!);
    }
    if (s.meta?.kind === "each") {
      if (s.on && choose(named(s.id), ["members", "refused"]) === "refused") return take(s.on[`refused:${s.id}`]!);
      sets.delete(s.id);
      sets.set(s.id, { at: -1, size: s.meta.members?.length ?? size });
      const id = through(s.states!, s.initial!);
      sets.delete(s.id);
      return id;
    }
    if (s.always) return take(s.always);
    if (s.meta?.kind === "call") calls.push(named(s.id));
    const ways = { ...s.on, ...s.after };
    return take(ways[`${choose(named(s.id), Object.keys(ways).map((way) => way.slice(0, way.indexOf(":"))))}:${s.id}`]!);
  };
  return { end: through(m.states, m.initial), undone, calls };
}

/** `once` run for every way its choices can go, with the choices of each. */
export async function everyWay<T>(once: (choose: Choose) => T | Promise<T>): Promise<{ result: T; chosen: [string, string][] }[]> {
  const out: { result: T; chosen: [string, string][] }[] = [];
  let picks: number[] = [];
  for (;;) {
    const chosen: [string, string][] = [];
    const left: number[] = [];
    const result = await once((at, ways) => {
      const pick = (picks[chosen.length] ??= 0);
      left.push(ways.length - 1 - pick);
      chosen.push([at, ways[pick]!]);
      return ways[pick]!;
    });
    out.push({ result, chosen });
    const last = left.findLastIndex((n) => n > 0);
    if (last < 0) return out;
    picks = [...picks.slice(0, last), picks[last]! + 1];
  }
}

/** The first item of a list in one of the step's roles: the loop refers it when it fixes the set. */
const isFirstItem = (term: Term, { reading }: ReferCtx<string>): boolean => !!reading && Object.values(reading.claim.roles).some((t) => t?.kind === "list" && t.members[0] === term);

/** A stub's referents: a set's members by number, and any other thing by its root. */
export const stubRefer = (term: Term, size: number): ReturnType<NonNullable<Host<string>["refer"]>> =>
  term.kind === "list" ? { kind: "several", entities: Array.from({ length: size }, (_, i) => `member ${i}`) } : { kind: "one", entity: term.kind === "thing" ? term.root : "thing" };

export type LoopRun = Omit<Walk, "end"> & { asked: string[]; made: string[] };

/** What a handler was given, but for the things a plan's question named. */
export const madeOf = (s: { verb: string; prohibition: boolean; roles: object; place?: unknown }): string => JSON.stringify([s.verb, s.prohibition, s.roles, s.place]);

/** The loop's run of a plan in one turn, its handlers, conditions and sets answering as `chosen` says, in order; `asked` is where each handler and condition was, and `made` what each handler got. Undefined when the loop calls the plan beyond. */
export async function loopRun(gloss: string, chosen: readonly [string, string][], size: number): Promise<LoopRun | undefined> {
  const answers = chosen.filter(([, way]) => way !== "answered");
  /** Where each sentence was refused last, by its id: what it is not done for. */
  const refusedAt = new Map<string, string>();
  const next = (): string => {
    const [place, way] = answers.shift() ?? assert.fail("the loop asks for more than the machine did");
    if (way === "refused") refusedAt.set(place.split("/")[0]!, place);
    return way;
  };
  const host: Host<string> = {
    handler: () => () => (next() === "done" ? { ok: true } : { ok: false, reason: "no" }),
    refer: (term, ctx) => (isFirstItem(term, ctx) && next() === "refused" ? { kind: "none" } : stubRefer(term, size)),
    verdict: (question) => {
      if (forceOf(question) === "question") return { kind: "fill", answers: [], because: [] };
      const way = next();
      return way === "refused" ? { kind: "refused", reason: "no" } : { kind: way === "yes" || way === "no" ? way : "unknown", because: [] };
    },
  };
  const spelled = spellGloss(gloss, tables);
  assert.ok("text" in spelled);
  const turn = await run(spelled.text, createSession(host, tables));
  if (turn.outcome === "beyond") return undefined;
  assert.equal(answers.length, 0, "the machine asks for more than the loop does");
  const at = (i: number, path: string): string => (path ? `p:${i}.0/${path}` : `p:${i}.0`);
  const own = (id: string): string => at(turn.readings.findIndex((r) => r.reading.id === id), "");
  const sentences = sentencesOf(gloss);
  const undone = turn.readings.flatMap((r, i): Undone[] => {
    const untold = (r.conditions ?? []).filter((c) => c.verdict.kind === "unknown").map((c): Undone => ({ sentence: at(i, ""), why: "cannot-tell", at: at(i, c.path) }));
    if (r.stoppedBy) {
      // The loop names the head of a chain, the machine the command right before: the one leads back to the other.
      const { after } = sentences[i]!;
      let head = after;
      while (head && head !== own(r.stoppedBy)) head = sentences.find((s) => s.id === head)!.after;
      assert.ok(after && head, `${at(i, "")} is stopped by ${own(r.stoppedBy)}`);
      return [{ sentence: at(i, ""), why: "stopped", at: after }];
    }
    return [...untold, ...(r.outcome === "refused" ? [{ sentence: at(i, ""), why: "refused" as const, at: refusedAt.get(at(i, ""))! }] : [])];
  });
  const asked = turn.readings.flatMap((r, i) => [...(r.steps ?? []).map((s) => at(i, s.path)), ...(r.conditions ?? []).map((c) => at(i, c.path))]);
  const steps = turn.readings.flatMap((r, i) => (r.steps ?? []).map((s) => ({ at: at(i, s.path), made: madeOf(s as Parameters<typeof madeOf>[0]) })));
  return { undone, calls: steps.map((s) => s.at), asked, made: steps.map((s) => s.made) };
}
/** A state's id with no member numbers: as the machine writes it. */
export const bare = (id: string): string => id.replace(/\/e\d+(?=\/|$)/g, "/e");
export const byName = (list: readonly string[]): string[] => [...list].sort();
/** What a sentence is not done for, in an order that doesn't matter, each state as the machine writes it. */
export const reasons = (undone: readonly Undone[]): string[] => [...new Set(undone.map((u) => `${u.sentence} ${u.why} ${bare(u.at)}`))].sort();
