/**
 * The state machine of a plan (docs/meta/ageben-plan.md#machine), read off the sentences the plan reader accepts, and the
 * most calls it can make. It is plain data in the shape of an XState configuration, with no function in it: a move names
 * its guard and its actions, and what walks the machine supplies them. What a join, a condition or a set does is the
 * evaluator's (src/interpret/evaluate.ts), through the sentence's tree (tree.ts). Browser-safe: no Node APIs.
 */
import { assertNever, invariant } from "../assert.js";
import { sitesOf, termAt } from "../generic-ui/sites.js";
import { partWords, readingPart, termPart, termWords, walkOwnText, type Part } from "../interpret/list-walk.js";
import type { ClaimRole } from "../interpret/host.js";
import { roleEvent } from "../interpret/steps.js";
import type { Claim, Detail, Reading, ReadingId, Term } from "../interpret/types.js";
import type { LexWord } from "../parse/types.js";
import type { PlanSentence, PlanStep } from "./read-plan.js";
import type { PlanTree } from "./tree.js";

/** A state's id: its sentence's, then the evaluator's path to the step. A state that is no step adds a word of its own. */
export type StateId = string;

/**
 * A sentence not done, or not all of it. `at` is the state that a call, a condition's lookup or a set was refused in, a
 * deadline passed in, or a condition could not be told in; for `stopped`, the sentence it follows, which was itself not done.
 */
export type Undone = { sentence: ReadingId; why: "refused" | "deadline" | "cannot-tell" | "stopped"; at: StateId | ReadingId };

/** What a move or an entry does: record a sentence as not done (once), fix a set's members, or take its next member. */
export type MachineAction = { type: "undone"; params: Undone } | { type: "fixSet"; params: { set: StateId } } | { type: "nextMember"; params: { set: StateId } };

/** When a move is open: the sentence is recorded as not done, for a reason that stops what follows (any but `cannot-tell`); any sentence is recorded; the set has a member left. */
export type MachineGuard = { type: "stops"; params: { sentence: ReadingId } } | { type: "anyUndone" } | { type: "moreMembers"; params: { set: StateId } };

/** A move, to `#` and a state's id. Of several, the first whose guard is open is taken. */
export type Move = { target: `#${StateId}`; guard?: MachineGuard; actions?: MachineAction[] };

/** What a state stands for in the text. Every phrase is in the plan's own words. */
export type StateMeta =
  | { kind: "call"; sentence: ReadingId; reading: ReadingId; verb: string; prohibition: boolean; roles: Partial<Record<ClaimRole, string>>; words: string }
  | { kind: "condition"; sentence: ReadingId; condition: ReadingId; sense: string; words: string }
  | { kind: "wait"; sentence: ReadingId; reading: ReadingId; until: string; by?: string }
  | { kind: "hole"; sentence: ReadingId; tags: string[]; words: string }
  /** `members` when the text lists them. */
  | { kind: "each"; sentence: ReadingId; role: ClaimRole; words: string; members?: string[] };

/**
 * A state. Its events and timers are named for it (`done:<id>`, `until:<id>`), since a call in one region is no news to
 * the region beside it. Events: `done` and `refused` for a call, `yes`, `no`, `cannot-tell` and `refused` (its lookup may
 * not run, or fails) for a condition, `answered` for a hole, `happened` for a wait for an event. A set the text lists is
 * `refused` when nothing is found for one of its items, and one whose words
 * say what holds its things when the lookup may not run or fails, both before any member is run. Timers: `until` and `by`.
 */
export type MachineState = {
  id: StateId;
  type?: "parallel" | "final";
  meta?: StateMeta;
  entry?: MachineAction[];
  initial?: StateId;
  states?: Record<StateId, MachineState>;
  always?: Move[];
  on?: Record<string, Move[]>;
  after?: Record<string, Move[]>;
  onDone?: Move[];
};

/** The most calls: `calls`, and for each set the text does not list, `most` for each of its members. */
export type MostCalls = { calls: number; perMember?: { set: StateId; most: MostCalls }[] };

/** A state with the sets it is in, outermost first. */
export type StateIn = { state: MachineState; sets: readonly StateId[] };

export type PlanMachine = { id: string; initial: StateId; context: { undone: Undone[] }; states: Record<StateId, MachineState>; meta: { most: MostCalls } };

/** Each state of a machine, at any depth, by its id and in text order. */
export function statesIn(states: Readonly<Record<StateId, MachineState>>, sets: readonly StateId[] = [], into = new Map<StateId, StateIn>()): Map<StateId, StateIn> {
  for (const state of Object.values(states)) {
    into.set(state.id, { state, sets });
    statesIn(state.states ?? {}, state.meta?.kind === "each" ? [...sets, state.id] : sets, into);
  }
  return into;
}

/** The end states, and the state that picks between them. */
export const END = { pick: "end", done: "done", undone: "not-done" } as const;

const to = (id: StateId, actions: MachineAction[] = []): Move => ({ target: `#${id}`, ...(actions.length ? { actions } : {}) });
const record = (sentence: ReadingId, why: Undone["why"], at: string): MachineAction => ({ type: "undone", params: { sentence, why, at } });

/** The words under some parts, those of their own details included. */
function wordsUnder(parts: Part[]): Set<LexWord> {
  const words = new Set<LexWord>();
  walkOwnText(parts, (p) => partWords(p).forEach((w) => words.add(w)));
  return words;
}

/** The words that the other steps of a sentence have in a role, or as a place, that this step says anew. */
function replacedIn({ claim }: Reading, steps: readonly PlanStep[]): Set<LexWord> {
  const sites = sitesOf(claim);
  const saidIn = (of: Claim): Part[] => sites.flatMap((site) => termAt(of, site) ?? []).map((term) => termPart(term, undefined));
  return wordsUnder(steps.flatMap(({ reading: other }) => saidIn(other.claim))).difference(wordsUnder(saidIn(claim)));
}

/** How a noun after a hook or a describer stands in its sentence: all the words from that hook on, and the noun it describes, if any. */
type Hosted = { words: ReadonlySet<LexWord>; of?: LexWord };

/** Each such noun of a sentence, by its word. */
function hostedIn(sentence: Reading): Map<LexWord, Hosted> {
  const hosted = new Map<LexWord, Hosted>();
  const add = (details: readonly Detail[], of?: LexWord): void => {
    for (const detail of details) {
      if (!detail.hosted || detail.hosted.kind === "clause") continue;
      const words = wordsUnder([{ kind: "detail", detail }]);
      for (const word of termWords(detail.hosted)) if (!hosted.has(word)) hosted.set(word, { words, ...(of ? { of } : {}) });
    }
  };
  walkOwnText([readingPart(sentence)], (p) => {
    if (p.kind === "reading") add(p.reading.claim.details);
    if (p.kind === "term" && "details" in p.term) add(p.term.details ?? [], partWords(p)[0]);
  });
  return hosted;
}

/** What {@link wordsOf} needs to know of the sentence around a step or a condition: its {@link hostedIn}, and the words the step says anew. */
type Around = { hosted: ReadonlyMap<LexWord, Hosted>; replaced?: ReadonlySet<LexWord> };

/**
 * The words of a part of a reading as the plan has them, in text order, with the tags given in it and the stand-ins of
 * its clauses (`blarl`). A joined step also has the frames of the nouns that the steps before it brought in, and a frame
 * has the noun without its hook, so the hook is added. Left out are the nouns whose words are in `replaced`, and those
 * that describe a noun this part doesn't have.
 */
function wordsOf(part: Part, reading: Reading, { hosted, replaced }: Around): string {
  const words = new Set<LexWord>();
  const add = (more: Iterable<LexWord>): void => {
    for (const w of more) words.add(w);
  };
  const links = [...reading.links];
  walkOwnText([part], (p) => {
    if (p.kind === "reading") {
      if (p.reading !== reading) links.push(...p.reading.links);
      p.reading.links.filter((l) => l.kind === "standIn").forEach((l) => add(l.words));
    }
    if (p.kind === "frame") {
      if (p.frame.words.some((w) => replaced?.has(w))) return false;
      const hosts = p.frame.words.flatMap((w) => hosted.get(w) ?? []);
      if (hosts.some(({ of }) => of && !words.has(of))) return false;
      hosts.forEach((h) => add(h.words));
    }
    add(partWords(p));
    if (p.kind === "term") links.filter((l) => l.kind === "tag" && l.tagged === p.term).forEach((l) => add(l.words));
  });
  return [...words].sort((a, b) => a.at! - b.at!).map((w) => w.raw).join(" ");
}

export const idOf = (sentence: ReadingId, path: string): StateId => (path ? `${sentence}/${path}` : sentence);

/** The state a node is entered at: a join in order has none of its own. */
const startOf = (sentence: ReadingId, node: PlanTree): StateId => (node.kind === "join" && node.run !== "anyOrder" ? startOf(sentence, node.members[0]!) : idOf(sentence, node.path));

/** Where a node goes on: `ok` when it is done, `refused` when a step of it can't be done and no backup in it is left. */
type Exits = { ok: StateId; refused: (at: StateId, why: "refused" | "deadline") => Move };

/** The states of one command, entered at {@link startOf} its tree. */
function commandStates(sentence: PlanSentence, exits: Exits): Record<StateId, MachineState> {
  const { id: own, tree, steps } = sentence;
  invariant(tree, `${own} is no command`);
  const start = (node: PlanTree): StateId => startOf(own, node);
  const hosted = hostedIn(sentence.reading);
  const termIn = (term: Term, reading: Reading): string => wordsOf(termPart(term, undefined), reading, { hosted });

  const stepState = (step: PlanStep, id: StateId, { ok, refused }: Exits): MachineState => {
    const { reading, wait } = step;
    if (wait) {
      const landmark = (t: Term | undefined): string => (t ? termIn(t, reading) : "");
      const meta: StateMeta = { kind: "wait", sentence: own, reading: reading.id, until: landmark(wait.until.hosted), ...(wait.by ? { by: landmark(wait.by.hosted) } : {}) };
      const deadline = wait.by ? { [`by:${id}`]: [refused(id, "deadline")] } : {};
      return wait.event ? { id, meta, on: { [`happened:${id}`]: [to(ok)] }, after: deadline } : { id, meta, after: { [`until:${id}`]: [to(ok)], ...deadline } };
    }
    const roles = Object.fromEntries(Object.entries(reading.claim.roles).flatMap(([role, term]) => (term ? [[role, termIn(term, reading)]] : [])));
    const meta: StateMeta = { kind: "call", sentence: own, reading: reading.id, verb: step.verb, prohibition: step.prohibition, roles, words: wordsOf(readingPart(reading), reading, { hosted, replaced: replacedIn(reading, steps) }) };
    return { id, meta, on: { [`done:${id}`]: [to(ok)], [`refused:${id}`]: [refused(id, "refused")] } };
  };

  /** Put a node's states into `into`. `last`: nothing in the sentence comes after it. */
  const add = (node: PlanTree, exits: Exits, into: Record<StateId, MachineState>, last: boolean): void => {
    const id = idOf(own, node.path);
    const { ok, refused } = exits;
    switch (node.kind) {
      case "step":
        into[id] = stepState(steps.find((s) => s.path === node.path)!, id, exits);
        return;
      case "condition": {
        // A condition is last in its sentence, so *can't tell* has no backup to go to: the talk goes on, as the loop does.
        invariant(last, `${id}: a condition with a step after it`);
        const { condition, sense, yes } = node;
        const meta: StateMeta = { kind: "condition", sentence: own, condition: condition.id, sense, words: wordsOf(readingPart(condition), condition, { hosted }) };
        into[id] = { id, meta, on: { [`yes:${id}`]: [to(start(yes))], [`no:${id}`]: [to(ok)], [`cannot-tell:${id}`]: [to(ok, [record(own, "cannot-tell", id)])], [`refused:${id}`]: [refused(id, "refused")] } };
        return add(yes, exits, into, last);
      }
      case "each": {
        const { every, role, list } = node.each;
        const next = `${id}/next`;
        // Only a lookup finds what someone holds, as a condition's does its verdict (evaluate.ts#fixMembers).
        const lookedUp = every && list.kind === "list" && (list.sharedDetails ?? []).some((d) => roleEvent(d)?.party);
        const members = !every && list.kind === "list" ? { members: list.members.map((m) => termIn(m, sentence.reading)) } : {};
        const states: Record<StateId, MachineState> = {
          [next]: { id: next, always: [{ ...to(start(node.body), [{ type: "nextMember", params: { set: id } }]), guard: { type: "moreMembers", params: { set: id } } }, to(ok)] },
        };
        add(node.body, { ok: next, refused }, states, last);
        into[id] = { id, meta: { kind: "each", sentence: own, role, words: termIn(list, sentence.reading), ...members }, entry: [{ type: "fixSet", params: { set: id } }], ...(every && !lookedUp ? {} : { on: { [`refused:${id}`]: [refused(id, "refused")] } }), initial: next, states };
        return;
      }
      case "join": {
        const isLast = (i: number): boolean => last && i === node.members.length - 1;
        if (node.run === "anyOrder") {
          const regions = node.members.map((member, i): MachineState => {
            const region = `${idOf(own, member.path)}/region`;
            const done = `${region}/done`;
            const states: Record<StateId, MachineState> = {};
            add(member, { ok: done, refused }, states, isLast(i));
            states[done] = { id: done, type: "final" };
            return { id: region, initial: start(member), states };
          });
          into[id] = { id, type: "parallel", states: Object.fromEntries(regions.map((r) => [r.id, r])), onDone: [to(ok)] };
          return;
        }
        node.members.forEach((member, i) => {
          const after = node.members[i + 1];
          const backup = node.run === "backup";
          add(member, { ok: after && !backup ? start(after) : ok, refused: after && backup ? () => to(start(after)) : refused }, into, isLast(i));
        });
        return;
      }
      default:
        return assertNever(node, "plan tree node");
    }
  };

  const states: Record<StateId, MachineState> = {};
  add(tree, exits, states, true);
  return states;
}

/** The machine of the sentences {@link readPlan} accepts, named `id`. */
export function planMachine(sentences: readonly PlanSentence[], id: string): PlanMachine {
  const enter = (at: number): StateId => {
    const sentence = sentences[at];
    if (!sentence) return END.pick;
    return sentence.tree ? startOf(sentence.id, sentence.tree) : sentence.id;
  };

  /** Where to go from place `at` when `undone` was not done, past each sentence that this stops. A question is asked, and the move out of it checks again. */
  const past = (undone: ReadingId, at: number, actions: MachineAction[] = []): Move => {
    const stopped = new Set([undone]);
    let i = at;
    for (; i < sentences.length; i++) {
      const { id: next, after } = sentences[i]!;
      if (!after || !stopped.has(after)) break;
      stopped.add(next);
      actions.push(record(next, "stopped", after));
    }
    return to(enter(i), actions);
  };

  const states: Record<StateId, MachineState> = {};
  sentences.forEach((sentence, i) => {
    const { id: own } = sentence;
    if (!sentence.asks) {
      Object.assign(states, commandStates(sentence, { ok: enter(i + 1), refused: (at, why) => past(own, i + 1, [record(own, why, at)]) }));
      return;
    }
    const follows = sentences[i + 1]?.after;
    const skip: Move[] = follows ? [{ ...past(follows, i + 1), guard: { type: "stops", params: { sentence: follows } } }] : [];
    const meta: StateMeta = { kind: "hole", sentence: own, tags: sentence.tags.map((t) => t.tag), words: wordsOf(readingPart(sentence.reading), sentence.reading, { hosted: hostedIn(sentence.reading) }) };
    states[own] = { id: own, meta, on: { [`answered:${own}`]: [...skip, to(enter(i + 1))] } };
  });
  states[END.pick] = { id: END.pick, always: [{ ...to(END.undone), guard: { type: "anyUndone" } }, to(END.done)] };
  for (const end of [END.done, END.undone]) states[end] = { id: end, type: "final" };
  const initial = enter(0);
  return { id, initial, context: { undone: [] }, states, meta: { most: heaviest(states, initial) } };
}

const none: MostCalls = { calls: 0 };
const isNone = (m: MostCalls): boolean => !m.calls && !m.perMember;
const withSets = (calls: number, perMember: { set: StateId; most: MostCalls }[]): MostCalls => ({ calls, ...(perMember.length ? { perMember } : {}) });

const plus = (a: MostCalls, b: MostCalls): MostCalls => withSets(a.calls + b.calls, [...(a.perMember ?? []), ...(b.perMember ?? [])]);
const times = (n: number, m: MostCalls): MostCalls => (n ? withSets(n * m.calls, (m.perMember ?? []).map(({ set, most }) => ({ set, most: times(n, most) }))) : none);

/** The least that is no less than either, whatever the sets hold. */
function larger(a: MostCalls, b: MostCalls): MostCalls {
  const sets = [...new Set([...(a.perMember ?? []), ...(b.perMember ?? [])].map((s) => s.set))];
  const of = (m: MostCalls, set: StateId): MostCalls => m.perMember?.find((s) => s.set === set)?.most ?? none;
  return withSets(Math.max(a.calls, b.calls), sets.map((set) => ({ set, most: larger(of(a, set), of(b, set)) })));
}

/** Every move out of a state, and out of the states in it. */
const movesOf = (s: MachineState): Move[] => [...(s.always ?? []), ...(s.onDone ?? []), ...Object.values({ ...s.on, ...s.after }).flat(), ...Object.values(s.states ?? {}).flatMap(movesOf)];

/** The calls on the heaviest path from a state through `states`. A move out of them ends the path here: the state that holds them goes on from it. */
function heaviest(states: Readonly<Record<StateId, MachineState>>, from: StateId, known = new Map<StateId, MostCalls>()): MostCalls {
  const state = states[from];
  if (!state) return none;
  const hit = known.get(from);
  if (hit) return hit;
  const onward = movesOf(state).reduce((most, { target }) => larger(most, heaviest(states, target.slice(1), known)), none);
  const most = plus(ownCalls(state), onward);
  known.set(from, most);
  return most;
}

/** The most calls made inside one state. */
function ownCalls({ id, meta, type, initial, states }: MachineState): MostCalls {
  if (meta?.kind === "call") return { calls: 1 };
  if (type === "parallel") return Object.values(states!).reduce((sum, region) => plus(sum, heaviest(region.states!, region.initial!)), none);
  if (meta?.kind !== "each") return none;
  const { [initial!]: next, ...body } = states!;
  const one = heaviest(body, next!.always![0]!.target.slice(1));
  if (meta.members) return times(meta.members.length, one);
  return isNone(one) ? none : withSets(0, [{ set: id, most: one }]);
}

/** The most calls in all, once each set's size is known. */
export const callsWith = ({ calls, perMember = [] }: MostCalls, size: (set: StateId) => number): number => perMember.reduce((sum, { set, most }) => sum + size(set) * callsWith(most, size), calls);
