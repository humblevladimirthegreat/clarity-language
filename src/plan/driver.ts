/**
 * The driver (docs/meta/plan-executor.md#driver): runs a plan, one step at a time, on the host of a session. The machine
 * says where the run is and where it can go; what a step, a condition or a set does is the evaluator's
 * (src/interpret/evaluate.ts), and what is allowed is the host's. The driver does the first state that can go on, writes
 * each thing that happens as a line of the record, and takes that line in to know where it is (record.ts).
 *
 * Nothing is kept beside the lines that a later program would lack. A step that waits for an answer is dropped, and
 * begun again when the answer is there; what its lines hold is then used in place of asking or looking twice. So a run
 * that goes on and one that is resumed do the same.
 * Browser-safe: no Node APIs.
 */
import { assertNever, invariant } from "../assert.js";
import { isValue, sentenceWords, type Entity } from "../generic-ui/described.js";
import type { ResultFound } from "../generic-ui/foresee.js";
import type { CallMade, UiHost } from "../generic-ui/host.js";
import { termAt } from "../generic-ui/sites.js";
import { show, valueKey, type Value } from "../generic-ui/values.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { askInTurn, bindingEach, fixMembers, runStep, type Referred, type Runner } from "../interpret/evaluate.js";
import { blankSites, type Answer, type CallAnswer, type Effect, type Host, type Question, type Session } from "../interpret/host.js";
import { firstPlace } from "../interpret/steps.js";
import { appendTurn, buildLog } from "../interpret/log.js";
import { namedIn, pickedBy, shortReply } from "../interpret/run.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";
import type { Reading, ReadingId, Term } from "../interpret/types.js";
import { approvalCode } from "./approval.js";
import { waitEnds } from "./clock.js";
import { idOf, type StateId } from "./machine.js";
import { termKeys, termsIn, termsNamed, type PlanSentence, type PlanStep } from "./read-plan.js";
import { GOAL, isOver, lastCall, openQuestion, restOf, seeksGoal, startOf, stopsAll, takeIn, triesOf, waitTimes, type Asks, type LineOf, type RecordLine, type RunState, type StartLine } from "./record.js";
import { answeredSites } from "./rehearse.js";
import { seenGloss } from "./run-log.js";
import type { PlanTree } from "./tree.js";
import type { Truth } from "./trial-copy.js";

type Node<K extends PlanTree["kind"]> = Extract<PlanTree, { kind: K }>;

/** A question to the person. `choices` are answered by their number, from 1; `gloss` is the question in Ageben, when it has one. */
export type Put = { asks: Asks; english: string; gloss?: string; choices: string[] };

/** A host that runs a plan's steps. It tells {@link Session.watch} of each call before it makes it; one that can also tell what a step lacks, what a call brought about and which calls may be made twice is a {@link UiHost}. */
export type StepHost<E> = Host<E> & Partial<Pick<UiHost, "stepBeyond" | "resultsOf" | "retake" | "mayRepeat">>;

/** What a run needs from whoever starts it. */
export type RunBy<E> = {
  /** The host, the tables and the conversation whose permissions hold. The run hears of what is said there meanwhile: the host's gate reads the log at each call. */
  session: Omit<Session<E>, "unasked" | "watch" | "host"> & { host: StepHost<E> };
  /** Adds a line to the record. The run waits for it, so the line for a call is there before the call is made. */
  write: (line: RecordLine) => void | Promise<void>;
  /**
   * The person's reply: the number of a choice, or Ageben. `again` is set when the last one answered nothing. Undefined
   * when nobody is there to answer: the run goes as far as it can without, and the question stays open. `gone` says
   * that the question is no longer asked, as when a refusal beside it ended its step.
   */
  ask: (put: Put, again: boolean, gone: AbortSignal) => Promise<string | undefined>;
  clock: Clock;
  things: Things<E>;
  /** The host's own name word, which the record's glosses say as *I*. */
  agent?: string;
  /** Whether the goal of the run's first line is so now, by lookups that `session` hears of. A run whose first line has a goal needs it. */
  goalNow?: (goal: string, session: Session<E>) => Promise<Truth>;
};

/** The time now, in milliseconds since the epoch, and a sleep that ends early when `gone` says so. */
export type Clock = { now: () => number; sleep: (ms: number, gone: AbortSignal) => Promise<void> };

/** How often a wait asks whether its event has happened, and the longest that a program stays for waits alone. */
export const MINUTE_MS = 60_000;

/** How the things a host refers to are shown and told apart, and whether a rule about a kind of thing can tell if one is of that kind. */
export type Things<E> = {
  show: (thing: E) => string;
  key: (thing: E) => unknown;
  ruled: (thing: E) => boolean;
  /** A thing as a record holds it, or undefined while it is not found yet; `load` gives it back in a later program. */
  save: (thing: E) => unknown;
  load: (saved: unknown) => E;
};

/** The things of the generic UI's host. */
export const uiThings = (host: Pick<UiHost, "remember">): Things<Entity> => ({
  show: (e) => (isValue(e) ? show(e) : e.type === "open" ? e.values.map(show).join(" or ") : e.text),
  key: (e) => (isValue(e) ? valueKey(e) : e),
  ruled: (e) => isValue(e) && (e.name !== undefined || e.resource !== undefined),
  save: (e) => (isValue(e) ? e : e.value),
  load: (saved) => host.remember(saved as Value),
});

/** Where each state that waits is in the text: its sentence, its node, and the sets around it, outermost first. */
type Place = { sentence: PlanSentence; node?: Node<"step" | "condition" | "each">; sets: { at: StateId; node: Node<"each"> }[] };

function placesOf(sentences: readonly PlanSentence[]): Map<StateId, Place> {
  const out = new Map<StateId, Place>();
  const walk = (node: PlanTree, sentence: PlanSentence, sets: Place["sets"]): void => {
    const at = idOf(sentence.id, node.path);
    if (node.kind === "join") return node.members.forEach((m) => walk(m, sentence, sets));
    out.set(at, { sentence, node, sets });
    if (node.kind === "condition") walk(node.yes, sentence, sets);
    if (node.kind === "each") walk(node.body, sentence, [...sets, { at, node }]);
  };
  for (const sentence of sentences) {
    if (sentence.tree) walk(sentence.tree, sentence, []);
    else out.set(sentence.id, { sentence, sets: [] });
  }
  return out;
}

const GOAL_SO = { yes: "yes", no: "no", unknown: "cannot-tell" } as const satisfies Record<Truth, LineOf<"goal">["so"]>;

/** Why a state was left, as its line says it; `ended` when the run stops there, and undefined when the state waits. */
type Left = Omit<LineOf<"went">, "kind" | "at"> | { ended: string } | undefined;

const GO_ON = ["go on as if it was done", "go on as if it was not done", "end the run"] as const;
/** What the person can say of an act with no answer, and of a lookup, whose answer is lost either way. */
const LOST_ACT = ["it happened", "it did not happen: make the call again", "end the run"] as const;
const LOST_LOOKUP = ["make it again", "end the run"] as const;

/** The same call, as two lines or a line and an effect name it. */
const sameCall = (a: Omit<CallMade, "text">) => ({ call: b }: LineOf<"call">): boolean => a.application === b.application && a.tool === b.tool && JSON.stringify(a.args) === JSON.stringify(b.args);
const isAct = ({ query }: LineOf<"call">): boolean => !query;
const samePut = (a: Put, b: Put): boolean => a.asks === b.asks && a.english === b.english && a.gloss === b.gloss && JSON.stringify(a.choices) === JSON.stringify(b.choices);
const choiceOf = (reply: string): number => (/^\d+$/.test(reply) ? Number(reply) - 1 : -1);

const unique = <E>(things: readonly E[], key: (thing: E) => unknown): E[] => [...new Map(things.map((t) => [key(t), t])).values()];

/**
 * Run a plan's Ageben. With the code a person approved it by, its steps run on silence, as the person's own command
 * does; without one, each call nothing allows asks *may I?*. Gives where the run ended or stopped to wait (`restOf`,
 * record.ts), or in `refused` why it never started.
 */
export async function runPlan<E>(start: Omit<StartLine, "kind">, by: RunBy<E>): Promise<RunState | { refused: string[] }> {
  const { plan, approval } = start;
  const line = { kind: "run", ...start } as const;
  const state = startOf(line, by.session.tables);
  if (approval !== undefined && approval !== (await approvalCode(plan))) return { refused: [`the code ${approval} is not for this text: check the plan again, and approve what it says now`] };
  await by.write(line);
  return drive(state, by);
}

/**
 * Go on with a run from where its record stands, to its end or until only a person or a time can take it further.
 * `answer` is the person's reply to the question that the record leaves open, the first of `restOf`. It counts for no
 * other, whatever is asked before it, and is dropped when that question has changed since.
 */
export async function drive<E>(start: RunState, by: RunBy<E>, answer?: string): Promise<RunState> {
  const { tables, host } = by.session;
  const { show: shown, key, ruled, save, load } = by.things;
  const places = placesOf(start.sentences);
  const terms = termKeys(start.sentences);
  const keyOf = new Map([...terms].map(([k, term]) => [term, k]));
  /** The lists that sets run over: each stands for one member only while a step runs. */
  const setLists = new Set<Term>([...places.values()].flatMap(({ node }) => (node?.kind === "each" ? [node.each.list] : [])));
  const referred: Referred = new Map();
  /** The words of the plan that stand for an answer, where no rule about a kind of thing can tell what it is. */
  const unruled = new Map<Term, string>();
  /** The members each set was last fixed to. */
  const members = new Map<StateId, Parameters<typeof bindingEach>[2][]>();
  let state = start;
  /** The state being done. */
  let at: StateId = "";
  /** Replies that no step has read yet, and the states whose last reply answered nothing. */
  const replies = new Map<StateId, string>();
  const unread = new Set<StateId>();
  /** When each wait last asked whether its event has happened. */
  const polled = new Map<StateId, number>();
  /** What of the state's lines this try has used already, since one question may be asked twice. */
  let used = new Set<RecordLine>();
  /** The lookup that this try needed and that has no answer. */
  let lostLookup: Omit<CallMade, "text"> | undefined;
  /** What a lookup is for: a step or a condition, a result or the goal, which nobody can then tell, or an event, which is asked about anew. */
  let looking: "step" | "result" | "event" = "step";

  const linesHere = (): readonly RecordLine[] => state.open.get(at) ?? [];
  const write = async (line: RecordLine): Promise<void> => {
    await by.write(line);
    state = takeIn(state, line);
  };
  /** The things found since the last line, for a program that goes on from here. */
  function foundNow(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const [term, to] of referred) {
      const k = keyOf.get(term);
      const thing = to.kind === "one" && k !== undefined && !setLists.has(term) ? save(to.entity as E) : undefined;
      if (thing !== undefined && JSON.stringify(state.found.get(k!)) !== JSON.stringify(thing)) out[k!] = thing;
    }
    return out;
  }
  const note = async (line: Exclude<RecordLine, StartLine>): Promise<void> => {
    const things = foundNow();
    if (Object.keys(things).length) await write({ kind: "found", at: line.at, things: structuredClone(things) });
    await write(line);
  };

  const { session: said } = by;
  /** The session the host gets. `unasked`: a call that nothing allows asks the person first. */
  const sessionOf = (unasked: boolean): Session<E> => ({
    ...said,
    // What is said while the run goes on counts from the next call.
    get log() {
      return said.log;
    },
    set log(log) {
      said.log = log;
    },
    ...(unasked ? { unasked: true as const } : {}),
    watch: { before: hear, answered },
  });
  const session = sessionOf(start.start.approval === undefined);

  /** Before a call: a lookup that has an answer on record is not made again. */
  async function hear({ kind, data }: Effect): Promise<void | CallAnswer> {
    const { text: _, ...call } = data as CallMade;
    const query = kind === "query";
    const same = sameCall(call);
    if (looking === "event") {
      if (!lastCall(linesHere(), same)) await note({ kind: "call", at, call, query: true });
      return;
    }
    const made = query ? lastCall(linesHere(), same) : undefined;
    if (made?.answer) return answerIn(made.answer);
    const tries = triesOf(linesHere(), same);
    if (made && tries && !(tries === 1 && host.mayRepeat?.(call))) {
      if (looking === "step") lostLookup = call;
      return { ok: false, reason: "no answer came", lost: true };
    }
    await note({ kind: "call", at, call, ...(query ? { query: true as const } : {}) });
  }

  async function answered({ kind, data }: Effect, answer: CallAnswer): Promise<void> {
    const text = answer.ok ? answer.text : answer.reason;
    const line: LineOf<"answer"> = { kind: "answer", at, ok: answer.ok, ...(text === undefined ? {} : { text }), ...(answer.ok && answer.values ? { values: answer.values } : {}), ...(!answer.ok && answer.lost ? { lost: true as const } : {}) };
    const { text: _, ...call } = data as CallMade;
    if (looking === "event") {
      // An event that is asked about each minute adds lines only when the answer is another.
      const told = linesHere().slice(lastCall(linesHere(), sameCall(call))!.from + 1).find((l) => l.kind === "answer");
      if (JSON.stringify(told) === JSON.stringify(line)) return;
      if (told) await note({ kind: "call", at, call, query: true });
    }
    await note(line);
    if (kind === "query" && line.lost && looking === "step") lostLookup = call;
  }

  const answerIn = ({ ok, text, values }: LineOf<"answer">): CallAnswer => (ok ? { ok, ...(text === undefined ? {} : { text }), ...(values ? { values } : {}) } : { ok, reason: text ?? "" });

  /** The question about a call that nobody knows the outcome of; `from` is where it is among the state's lines. */
  async function lostCall(call: Omit<CallMade, "text">, from: number, choices: readonly string[]): Promise<string | undefined> {
    const english = `${call.application} ${call.name} gave no answer, and it may still have happened.`;
    return put({ asks: "lost", english, choices: [...choices] }, async (_, n) => choices[n], from);
  }

  /** Do what may need lookups, again while one of them has no answer and may be made again. */
  async function withLookups(once: () => Promise<Left>): Promise<Left> {
    for (;;) {
      used = new Set();
      lostLookup = undefined;
      const left = await once();
      const lost = lostLookup as Omit<CallMade, "text"> | undefined;
      if (!lost) return left;
      const same = sameCall(lost);
      if (triesOf(linesHere(), same) === 1 && host.mayRepeat?.(lost)) continue;
      const said = await lostCall(lost, lastCall(linesHere(), same)!.from, LOST_LOOKUP);
      if (said === undefined) return undefined;
      if (said === "end the run") return { ended: `you ended it: ${lost.application} ${lost.name} gave no answer` };
    }
  }

  /**
   * The person's answer to a question, as `read` finds it in their reply: from the state's lines after `from`, or from a
   * reply that has just come. Undefined while there is none: the question is then open, and its step waits.
   */
  async function put<T>(question: Put, read: (reply: string, choice: number) => Promise<T | undefined>, from = 0): Promise<T | undefined> {
    const lines = linesHere();
    for (const [i, line] of lines.entries()) {
      const reply = lines.slice(i + 1).find((l) => l.kind === "question" || l.kind === "reply");
      if (i < from || line.kind !== "question" || reply?.kind !== "reply" || used.has(line) || !samePut(line, question)) continue;
      used.add(line);
      const answer = await read(reply.text, choiceOf(reply.text));
      if (answer !== undefined) return answer;
    }
    const open = openQuestion(lines);
    if (!open || !samePut(open, question)) {
      // A reply is to the question the person saw, not to the one that took its place.
      replies.delete(at);
      await note({ kind: "question", at, ...question });
    }
    const reply = replies.get(at);
    if (reply === undefined) return undefined;
    replies.delete(at);
    const answer = await read(reply, choiceOf(reply));
    if (answer === undefined) {
      unread.add(at);
      return undefined;
    }
    used.add(openQuestion(linesHere())!);
    await note({ kind: "reply", at, text: reply });
    return answer;
  }

  /** The reply read after the plan, as the loop reads one after the command that asked. */
  function readReply(text: string): Reading | undefined {
    const log = appendTurn(buildLog([{ speaker: said.speaker, at: 0, text: start.start.plan }], tables), { speaker: said.speaker, at: 1, text }, tables);
    const { readings } = log.entries.at(-1)!;
    return log.entries.length === 2 && readings.length === 1 ? readings[0] : undefined;
  }

  const runner: Runner<E> = { session, referred, ask: (question, site) => askStep(question, site.reading) };

  /** A question that a step, a condition or a set asks. */
  async function askStep(question: Question<E>, step: Reading, unknown: readonly string[] = []): Promise<Answer<E> | undefined> {
    const { gloss, english } = question;
    const line = { english: [english, ...unknown.map((thing) => `No rule about what kind of thing «${thing}» is could be checked.`)].join(" "), ...(gloss === undefined ? {} : { gloss }) };
    if (question.kind === "may") {
      const yes = await put({ asks: "may", ...line, choices: ["yes", "no"] }, async (reply, choice) => {
        if (choice === 0 || choice === 1) return choice === 0;
        const word = readReply(reply)?.links.find((l) => l.kind === "polar")?.values?.["gloss"];
        return word === "yes" ? true : word === "no" ? false : undefined;
      });
      return yes === undefined ? undefined : { kind: "may", yes };
    }
    const entity = await put({ asks: "which", ...line, choices: question.candidates.map(shown) }, async (reply, choice) => {
      if (choice >= 0) return question.candidates[choice];
      const read = readReply(reply);
      const short = read && shortReply(reply, read, step, tables);
      return short && pickedBy(short, question, session);
    });
    return entity === undefined ? undefined : { kind: "which", entity };
  }

  /** The plan's own question: each blank from the host when it has one answer, and else from the person. */
  async function answerOf(sentence: PlanSentence): Promise<Left> {
    const { reading, tags } = sentence;
    const verdict = await askInTurn(reading, runner);
    if (!verdict) return undefined;
    const found = verdict.kind === "fill" ? verdict.answers : [];
    const answers: Record<string, string> = {};
    const things: Record<string, unknown> = {};
    for (const { at: site, blank, detail } of blankSites(reading.claim)) {
      const role = CLAIM_ROLES.find((r) => reading.claim.roles[r] === blank) ?? (detail && firstPlace(reading.claim) === detail ? ROLE.extraNoun : undefined);
      const named: E[] = [];
      for (const { leaf, term } of found.filter((a) => a.at === site)) {
        if (leaf?.entity !== undefined) named.push(leaf.entity as E);
        else if (term) named.push(...(await referring(term, reading, role)));
      }
      const candidates = unique(named, key);
      const answer = candidates.length === 1 ? candidates[0]! : await put({ asks: "blank", english: `The plan asks: «${sentenceWords(reading)}»`, choices: candidates.map(shown) }, async (reply, choice) => {
        if (choice >= 0) return candidates[choice];
        const read = role && readReply(reply);
        const short = read && shortReply(reply, read, reading, tables);
        const meant = short ? unique(await namedIn(short, role!, session), key) : [];
        return meant.length === 1 ? meant[0] : undefined;
      });
      if (answer === undefined) return undefined;
      const tag = tags.find((t) => termsNamed(sentence, t.word).includes(blank));
      invariant(tag, () => `a blank of ${sentence.id} has no tag`);
      answers[tag.tag] = shown(answer);
      things[tag.tag] = save(answer);
      give(sentence.id, tag.tag, answer);
    }
    return { way: "answered", answers, things };
  }

  const referring = async (term: Parameters<NonNullable<Host<E>["refer"]>>[0], reading: Reading, role: ClaimRole | undefined): Promise<E[]> => {
    const referent = await host.refer?.(term, { reading, ...(role ? { role } : {}), session });
    return referent?.kind === "one" ? [referent.entity] : referent?.kind === "several" ? referent.entities : [];
  };

  /** Put an answer in place of each word that stands for it in the rest of the plan. */
  function give(question: ReadingId, tag: string, entity: E): void {
    for (const sentence of start.sentences)
      for (const recall of sentence.recalls) {
        if (!recall.answer || recall.from !== question || recall.tag !== tag) continue;
        for (const term of termsNamed(sentence, recall.word)) {
          referred.set(term, { kind: "one", entity });
          if (!ruled(entity)) unruled.set(term, shown(entity));
        }
      }
  }

  /** Tell the condition: its verdict is the way out of its state. */
  async function told(condition: Reading): Promise<Left> {
    const verdict = await askInTurn(condition, runner);
    if (!verdict) return undefined;
    if (verdict.kind === "refused") return { way: "refused", why: verdict.reason };
    return { way: verdict.kind === "yes" || verdict.kind === "no" ? verdict.kind : "cannot-tell" };
  }

  async function fixed(node: Node<"each">, sentence: PlanSentence): Promise<Left> {
    const set = await fixMembers(node.each, { reading: node.reading, sentence: sentence.reading }, runner);
    if (set.outcome === "dropped") return undefined;
    if (set.outcome === "refused") return { way: "refused", why: set.refused };
    const each = set.members.map((m) => {
      invariant(m.kind === "one", () => `a member of the set ${at} is no one thing`);
      return m.entity;
    });
    members.set(at, set.members);
    return { way: "members", members: each.map(shown), things: Object.fromEntries(each.map((m, i) => [i, save(m)])) };
  }

  /** Do a step. What became of its act is read off the lines, whether this program made the call or an earlier one did. */
  async function done(node: Node<"step">, sentence: PlanSentence): Promise<Left> {
    for (;;) {
      const act = lastCall(linesHere(), isAct);
      if (act?.answer) return act.answer.ok ? checked(act.line.call, act.from, node.reading) : { way: "refused", why: `${act.line.call.application} ${act.line.call.tool}: ${act.answer.text ?? ""}` };
      if (act) {
        const { call } = act.line;
        const again = triesOf(linesHere(), isAct) === 1 && host.mayRepeat?.(call);
        const said = again ? LOST_ACT[1] : await lostCall(call, act.from, LOST_ACT);
        if (said === undefined) return undefined;
        if (said === "end the run") return { ended: `you ended it: ${call.application} ${call.name} gave no answer` };
        if (said === "it happened") return checked(call, act.from, node.reading);
      }
      const calls = state.acts;
      const left = await withLookups(() => tried(node, sentence));
      if (state.acts === calls) return left;
    }
  }

  /** Make a step's call, or say why there is none. */
  async function tried(node: Node<"step">, sentence: PlanSentence): Promise<Left> {
    const { reading, verb, prohibition, path } = node;
    const site = { reading, sentence: sentence.reading };
    const later = new Set(answeredSites(reading, sentence).keys());
    // A step not to take asks nothing of an application.
    const beyond = prohibition ? [] : (host.stepBeyond?.({ ...site, later }, session as unknown as Session<Entity>) ?? []);
    if (beyond.length) return { way: "refused", why: beyond.join("; ") };
    // The person approved a text that doesn't say what the answer is, and a ban on its kind would be missed: they are asked.
    const unknown = [...later].flatMap((s) => { const term = termAt(reading.claim, s)!; return (term.kind === "list" ? term.members : [term]).flatMap((t) => unruled.get(t) ?? []); });
    const asking: Runner<E> = unknown.length ? { session: sessionOf(true), referred, ask: (question, { reading: step }) => askStep(question, step, question.kind === "may" ? unknown : []) } : runner;
    const calls = state.acts;
    const run = await runStep({ ...site, verb, prohibition }, path, asking);
    if (run.outcome === "dropped") return undefined;
    if (run.outcome === "refused") return { way: "refused", why: run.refused! };
    invariant(state.acts > calls || !run.step!.effects.some((e) => e.kind === "call"), () => `the host made the call of ${at} and told nobody before`);
    return { way: "done" };
  }

  /** Look up each result that the tool of the call at `from` claims, and let the person decide about one that is not so. */
  async function checked(call: Omit<CallMade, "text">, from: number, step: Reading): Promise<Left> {
    looking = "result";
    const results: ResultFound[] = host.retake && host.resultsOf ? await host.resultsOf(host.retake(call, step.claim), session as unknown as Session<Entity>).finally(() => (looking = "step")) : [];
    looking = "step";
    if (!results.length) results.push({ result: `${call.application} ${call.name}`, found: "not confirmed", why: "its description says no result" });
    const known = linesHere().slice(from).filter((l) => l.kind === "result");
    for (const { result, found, why, said: claim } of results.slice(known.length)) {
      const gloss = found === "seen" && claim ? seenGloss(claim, step, tables, by.agent) : undefined;
      const line: LineOf<"result"> = { kind: "result", at, result, found, ...(why === undefined ? {} : { why }), ...(gloss === undefined ? {} : { gloss }) };
      await note(line);
      known.push(line);
    }
    const wrong = known.filter((r) => r.found === "contradicted").map((r) => r.result);
    if (!wrong.length) return { way: "done" };
    const english = `${call.application} ${call.name} said that it was done, but a lookup says that this is not so: ${wrong.join(" ")}`;
    const choice = await put({ asks: "contradicted", english, choices: [...GO_ON] }, async (_, n) => (GO_ON[n] === undefined ? undefined : n), from);
    if (choice === undefined) return undefined;
    if (GO_ON[choice] === "end the run") return { ended: `you ended it: ${english}` };
    return choice === 0 ? { way: "done", why: "you said to go on as if it was done" } : { way: "refused", why: `its result was not so: ${wrong.join(" ")}` };
  }

  /** Begin a wait, or see whether it is over. Its deadline counts first, since nobody can say when an event that is asked about later happened. */
  async function waited(wait: NonNullable<PlanStep["wait"]>): Promise<Left> {
    if (!waitTimes(linesHere())) {
      const { until, by: deadline } = waitEnds(wait, by.clock.now(), start.start.zone, tables);
      await note({ kind: "wait", at, ...(until === undefined ? {} : { until: new Date(until).toISOString() }), ...(deadline === undefined ? {} : { by: new Date(deadline).toISOString() }) });
    }
    const { until, by: deadline } = waitTimes(linesHere())!;
    const now = by.clock.now();
    if (until !== undefined && now >= until && until <= (deadline ?? Infinity)) return { way: "until" };
    if (deadline !== undefined && now >= deadline) return { way: "by" };
    const { hosted } = wait.until;
    if (!wait.event || hosted?.kind !== "clause" || (openQuestion(linesHere()) && !replies.has(at))) return undefined;
    polled.set(at, now);
    looking = "event";
    used = new Set();
    const verdict = await askInTurn(hosted.reading, runner).finally(() => (looking = "step"));
    return verdict?.kind === "yes" ? { way: "happened" } : undefined;
  }

  const waitOf = ({ sentence, node }: Place): PlanStep["wait"] => (node?.kind === "step" ? sentence.steps.find((s) => s.path === node.path)!.wait : undefined);

  function leave(place: Place): Promise<Left> {
    const { sentence, node } = place;
    if (!node) return withLookups(() => answerOf(sentence));
    switch (node.kind) {
      case "step": {
        const wait = waitOf(place);
        return wait ? waited(wait) : done(node, sentence);
      }
      case "condition":
        return withLookups(() => told(node.condition));
      case "each":
        return withLookups(() => fixed(node, sentence));
      default:
        return assertNever(node, "node of a plan");
    }
  }

  /** Whether a step points back to a thing that an earlier step of its sentence has yet to find: it then goes on after that step. */
  function pointsAhead({ sentence, node, sets }: Place): boolean {
    if (node?.kind !== "step") return false;
    const own = new Set(termsIn(node.reading));
    const others = new Set(termsIn(sentence.reading).filter((t) => !own.has(t)));
    return [...own].some((term) => {
      let t: Term = term;
      while (!referred.has(t) && t.kind === "pronoun" && t.antecedent) t = t.antecedent;
      return t !== term && others.has(t) && !referred.has(t) && !sets.some(({ node: { each } }) => each.list === t);
    });
  }

  /** Look whether the goal is so, once nothing of the plan is left. */
  async function goalSought(goal: string): Promise<void> {
    invariant(by.goalNow, "a run with a goal says how to look for it");
    at = GOAL;
    looking = "result";
    used = new Set();
    await note({ kind: "goal", at: GOAL, so: GOAL_SO[await by.goalNow(goal, session)] });
  }

  /** The question that stops the whole run: nobody knows what an act came to, and no other act may rest on it. */
  const stopping = (): LineOf<"question"> | undefined => restOf(state).questions.find(stopsAll);

  /** The first state that something can be done about now: not one that waits for a person or a time, nor any while the run is stopped for the person. */
  function next(): StateId | undefined {
    const now = by.clock.now();
    const stop = stopping();
    if (stop) return replies.has(stop.at) ? stop.at : undefined;
    return state.position.waiting.find((id, i) => {
      const place = placeOf(id);
      const lines = state.open.get(id) ?? [];
      const asked = openQuestion(lines);
      const wait = waitOf(place);
      const times = wait && waitTimes(lines);
      if (times) return now >= Math.min(times.until ?? Infinity, times.by ?? Infinity) || (asked ? replies.has(id) : !!wait.event && now >= (polled.get(id) ?? -Infinity) + MINUTE_MS);
      return asked ? replies.has(id) : i === 0 || !pointsAhead(place);
    });
  }

  function placeOf(id: StateId): Place {
    const place = places.get(id);
    invariant(place, () => `the machine waits in ${id}, which is no part of the text`);
    return place;
  }

  // What the lines hold of an earlier program's work.
  for (const [k, thing] of start.found) {
    const term = terms.get(k);
    invariant(term, () => `the plan has no word «${k}»: its text reads otherwise than when the run began`);
    referred.set(term, { kind: "one", entity: load(thing) });
  }
  for (const [id, things] of start.things) {
    if (placeOf(id).node) members.set(id, Object.values(things).map((thing) => ({ kind: "one", entity: load(thing) })));
    else for (const [tag, thing] of Object.entries(things)) give(id, tag, load(thing));
  }

  const [first] = restOf(start).questions;
  if (first && answer !== undefined) replies.set(first.at, answer.trim());

  /** The question the person is being asked now. */
  let asking: { of: LineOf<"question">; gone: AbortController; reply: Promise<string | undefined> } | undefined;
  /** Nobody is there to answer. */
  let away = false;
  while (!isOver(state) && !seeksGoal(state)) {
    const id = next();
    if (id !== undefined) {
      at = id;
      const place = placeOf(at);
      // Each set around the state has the member it is at in the place of its list, as the evaluator's own walk does.
      const inSets = place.sets.reduceRight<() => Promise<Left>>((inner, { at: set, node }) => () => bindingEach(referred, node.each.list, members.get(set)![state.position.memberAt(set)]!, inner), () => leave(place));
      const left = await inSets();
      if (left) await note("ended" in left ? { kind: "ended", at, why: left.ended } : { kind: "went", at, ...left });
      continue;
    }
    // Nothing can be done now: a reply or a time has to come.
    const stop = stopping();
    const rest = restOf(state);
    const question = away ? undefined : rest.questions[0];
    const waits = stop ? [] : rest.waits;
    if (asking && asking.of !== question) {
      asking.gone.abort();
      asking = undefined;
    }
    const now = by.clock.now();
    const ends = Math.min(...waits.map((w) => w.ends));
    if (!question && !(ends <= now + MINUTE_MS)) break;
    if (question && !asking) {
      const gone = new AbortController();
      const { kind: _, at: from, ...put } = question;
      asking = { of: question, gone, reply: by.ask(put, unread.delete(from), gone.signal) };
    }
    const wake = new AbortController();
    const came = await Promise.race([...(asking ? [asking.reply.then((text) => ({ text }))] : []), ...(waits.length ? [by.clock.sleep(Math.min(ends - now, MINUTE_MS), wake.signal)] : [])]);
    wake.abort();
    if (!came) continue;
    asking = undefined;
    if (came.text === undefined) away = true;
    else replies.set(question!.at, came.text.trim());
  }
  asking?.gone.abort();
  if (seeksGoal(state)) await goalSought(state.start.goal!);
  return state;
}
