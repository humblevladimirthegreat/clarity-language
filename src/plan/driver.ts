/**
 * The driver (docs/meta/plan-executor.md#driver): runs a plan from start to end, one step at a time, on the host of a
 * session. The machine says where the run is and where it can go; what a step, a condition or a set does is the
 * evaluator's (src/interpret/evaluate.ts), and what is allowed is the host's. The driver does the state that waits first,
 * writes each thing that happens as a line of the record, and takes that line in to know where it is (record.ts).
 * Browser-safe: no Node APIs.
 */
import { assertNever, invariant } from "../assert.js";
import { isValue, sentenceWords, type Entity } from "../generic-ui/described.js";
import type { ResultFound } from "../generic-ui/foresee.js";
import type { CallMade, UiHost } from "../generic-ui/host.js";
import { termAt } from "../generic-ui/sites.js";
import { show, valueKey } from "../generic-ui/values.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { askInTurn, bindingEach, fixMembers, runStep, type Referred, type Runner, type StepResult } from "../interpret/evaluate.js";
import { blankSites, firstPlace, type Answer, type Host, type Question, type Session } from "../interpret/host.js";
import { appendTurn, buildLog } from "../interpret/log.js";
import { namedIn, pickedBy, shortReply } from "../interpret/run.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";
import type { Reading, ReadingId, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { approvalCode } from "./approval.js";
import { idOf, type StateId } from "./machine.js";
import { termsNamed, type PlanSentence } from "./read-plan.js";
import { isOver, startOf, takeIn, type Asks, type RecordLine, type RunState } from "./record.js";
import { answeredSites } from "./rehearse.js";
import { seenGloss } from "./run-log.js";
import type { PlanTree } from "./tree.js";

type Node<K extends PlanTree["kind"]> = Extract<PlanTree, { kind: K }>;

/** A question to the person. `choices` are answered by their number, from 1; `gloss` is the question in Ageben, when it has one. */
export type Put = { asks: Asks; english: string; gloss?: string; choices: string[] };

/** A host that runs a plan's steps. It tells {@link Session.watch} of each call before it makes it; one that can also tell what a step lacks and what a call brought about is a {@link UiHost}. */
export type StepHost<E> = Host<E> & Partial<Pick<UiHost, "stepBeyond" | "resultsOf">>;

/** What a run needs from whoever starts it. */
export type RunBy<E> = {
  /** The host, the tables and the conversation whose permissions hold. The run hears of what is said there meanwhile: the host's gate reads the log at each call. */
  session: Omit<Session<E>, "unasked" | "watch" | "host"> & { host: StepHost<E> };
  /** Adds a line to the record. The run waits for it, so the line for a call is there before the call is made. */
  write: (line: RecordLine) => void | Promise<void>;
  /** The person's reply: the number of a choice, or Ageben. `again` is set when the last one answered nothing. Undefined ends the run. */
  ask: (put: Put, again: boolean) => Promise<string | undefined>;
  things: Things<E>;
  /** The host's own name word, which the record's glosses say as *I*. */
  agent?: string;
};

/** How the things a host refers to are shown and told apart, and whether a rule about a kind of thing can tell if one is of that kind. */
export type Things<E> = { show: (thing: E) => string; key: (thing: E) => unknown; ruled: (thing: E) => boolean };

/** The things of the generic UI's host. */
export const UI_THINGS: Things<Entity> = {
  show: (e) => (isValue(e) ? show(e) : e.type === "open" ? e.values.map(show).join(" or ") : e.text),
  key: (e) => (isValue(e) ? valueKey(e) : e),
  ruled: (e) => isValue(e) && (e.name !== undefined || e.resource !== undefined),
};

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

/** Why a state was left, as its line says it; `ended` when the run stops there. */
type Left = Omit<Extract<RecordLine, { kind: "went" }>, "kind" | "at"> | { ended: string };

const GO_ON = ["go on as if it was done", "go on as if it was not done", "end the run"] as const;

const unique = <E>(things: readonly E[], key: (thing: E) => unknown): E[] => [...new Map(things.map((t) => [key(t), t])).values()];

/**
 * Run a plan's Ageben. With the code a person approved it by, its steps run on silence, as the person's own command
 * does; without one, each call nothing allows asks *may I?*. Gives where the run ended, or in `refused` why it never started.
 */
export async function runPlan<E>(plan: string, approval: string | undefined, by: RunBy<E>): Promise<RunState | { refused: string[] }> {
  const refused = await refusalsOf(plan, approval, by.session.tables);
  if (refused.length) return { refused };
  const start = { kind: "run", plan, ...(approval === undefined ? {} : { approval }) } as const;
  await by.write(start);
  return drive(startOf(start, by.session.tables), by);
}

/** Why a plan can't start: its approval is for another text, or it waits. */
export async function refusalsOf(plan: string, approval: string | undefined, tables: ClassifyTables): Promise<string[]> {
  const { sentences, states } = startOf({ kind: "run", plan }, tables);
  const waits = [...states.values()].flatMap(({ state: { meta } }) => (meta?.kind === "wait" ? [`sentence ${sentences.findIndex((s) => s.id === meta.sentence) + 1} waits, and a run can't wait yet: until «${meta.until}»`] : []));
  const wrong = approval !== undefined && approval !== (await approvalCode(plan));
  return [...waits, ...(wrong ? [`the code ${approval} is not for this text: check the plan again, and approve what it says now`] : [])];
}

/** Go from a run's start to its end. Its approval counts as it stands there: {@link refusalsOf} is who checks it. */
export async function drive<E>(start: RunState, by: RunBy<E>): Promise<RunState> {
  invariant(!start.begun, "a run goes on only from its start: the record doesn't hold what its steps found");
  const { tables, host } = by.session;
  const { show: shown, key, ruled } = by.things;
  const places = placesOf(start.sentences);
  const referred: Referred = new Map();
  /** The words of the plan that stand for an answer, where no rule about a kind of thing can tell what it is. */
  const unruled = new Map<Term, string>();
  /** The members each set was last fixed to. */
  const members = new Map<StateId, Parameters<typeof bindingEach>[2][]>();
  let state = start;
  let at: StateId = "";
  /** How many calls the host told of. */
  let heard = 0;
  /** The question that nobody answered. */
  let unanswered: string | undefined;

  const note = async (line: RecordLine): Promise<void> => {
    await by.write(line);
    state = takeIn(state, line);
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
    watch: {
      before: ({ kind, data }) => {
        heard++;
        const { text: _, ...call } = data as CallMade;
        return note({ kind: "call", at, call, ...(kind === "query" ? { query: true as const } : {}) });
      },
      answered: (_, answer) => {
        const text = answer.ok ? answer.text : answer.reason;
        return note({ kind: "answer", at, ok: answer.ok, ...(text === undefined ? {} : { text }) });
      },
    },
  });
  const session = sessionOf(start.start.approval === undefined);

  /** Ask the person until `read` finds an answer in the reply; undefined when nobody replies. */
  async function put<T>(question: Put, read: (reply: string, choice: number) => Promise<T | undefined>): Promise<T | undefined> {
    await note({ kind: "question", at, ...question });
    for (let again = false; ; again = true) {
      const reply = (await by.ask(question, again))?.trim();
      if (reply === undefined) {
        unanswered = question.english;
        return undefined;
      }
      const answer = await read(reply, /^\d+$/.test(reply) ? Number(reply) - 1 : -1);
      if (answer === undefined) continue;
      await note({ kind: "reply", at, text: reply });
      return answer;
    }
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
    if (!verdict) return dropped();
    const found = verdict.kind === "fill" ? verdict.answers : [];
    const answers: Record<string, string> = {};
    for (const { at: site, blank, detail } of blankSites(reading.claim)) {
      const role = CLAIM_ROLES.find((r) => reading.claim.roles[r] === blank) ?? (detail && firstPlace(reading.claim) === detail ? ROLE.extraNoun : undefined);
      const things: E[] = [];
      for (const { leaf, term } of found.filter((a) => a.at === site)) {
        if (leaf?.entity !== undefined) things.push(leaf.entity as E);
        else if (term) things.push(...(await referring(term, reading, role)));
      }
      const candidates = unique(things, key);
      const answer = candidates.length === 1 ? candidates[0]! : await put({ asks: "blank", english: `The plan asks: «${sentenceWords(reading)}»`, choices: candidates.map(shown) }, async (reply, choice) => {
        if (choice >= 0) return candidates[choice];
        const read = role && readReply(reply);
        const short = read && shortReply(reply, read, reading, tables);
        const named = short ? unique(await namedIn(short, role!, session), key) : [];
        return named.length === 1 ? named[0] : undefined;
      });
      if (answer === undefined) return dropped();
      const tag = tags.find((t) => termsNamed(sentence, t.word).includes(blank));
      invariant(tag, () => `a blank of ${sentence.id} has no tag`);
      answers[tag.tag] = shown(answer);
      give(sentence.id, tag.tag, answer);
    }
    return { way: "answered", answers };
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

  const dropped = (): Left => {
    invariant(unanswered !== undefined, "a step was dropped with no question open");
    return { ended: `nobody answered: ${unanswered}` };
  };

  /** Tell the condition: its verdict is the way out of its state. */
  async function told(condition: Reading): Promise<Left> {
    const verdict = await askInTurn(condition, runner);
    if (!verdict) return dropped();
    if (verdict.kind === "refused") return { way: "refused", why: verdict.reason };
    return { way: verdict.kind === "yes" || verdict.kind === "no" ? verdict.kind : "cannot-tell" };
  }

  async function fixed(node: Node<"each">, sentence: PlanSentence): Promise<Left> {
    const set = await fixMembers(node.each, { reading: node.reading, sentence: sentence.reading }, runner);
    if (set.outcome === "dropped") return dropped();
    if (set.outcome === "refused") return { way: "refused", why: set.refused };
    members.set(at, set.members);
    return {
      way: "members",
      members: set.members.map((m) => {
        invariant(m.kind === "one", () => `a member of the set ${at} is no one thing`);
        return shown(m.entity);
      }),
    };
  }

  async function done(node: Node<"step">, sentence: PlanSentence): Promise<Left> {
    const { reading, verb, prohibition, path } = node;
    const site = { reading, sentence: sentence.reading };
    const later = new Set(answeredSites(reading, sentence).keys());
    // A step not to take asks nothing of an application.
    const beyond = prohibition ? [] : (host.stepBeyond?.({ ...site, later }, session as unknown as Session<Entity>) ?? []);
    if (beyond.length) return { way: "refused", why: beyond.join("; ") };
    const before = heard;
    // The person approved a text that doesn't say what the answer is, and a ban on its kind would be missed: they are asked.
    const unknown = [...later].flatMap((s) => { const term = termAt(reading.claim, s)!; return (term.kind === "list" ? term.members : [term]).flatMap((t) => unruled.get(t) ?? []); });
    const asking: Runner<E> = unknown.length ? { session: sessionOf(true), referred, ask: (question, { reading: step }) => askStep(question, step, question.kind === "may" ? unknown : []) } : runner;
    const run = await runStep({ ...site, verb, prohibition }, path, asking);
    if (run.outcome === "dropped") return dropped();
    if (run.outcome === "refused") return { way: "refused", why: run.refused! };
    const made = madeBy(run.step!);
    if (!made) return { way: "done" };
    invariant(heard > before, () => `the host made the call of ${at} and told nobody before`);
    return checked(made, reading);
  }

  /** The act a step's call did; undefined for a step that only asked, or that kept from an act. */
  const madeBy = (step: StepResult<E>): CallMade | undefined => step.effects.findLast((e) => e.kind === "call")?.data as CallMade | undefined;

  /** Look up each result that the call's tool claims, and let the person decide about one that is not so. */
  async function checked(made: CallMade, step: Reading): Promise<Left> {
    const results: ResultFound[] = (await host.resultsOf?.(made, session as unknown as Session<Entity>)) ?? [];
    if (!results.length) results.push({ result: `${made.application} ${made.name}`, found: "not confirmed", why: "its description says no result" });
    for (const { result, found, why, said: claim } of results) {
      const gloss = found === "seen" && claim ? seenGloss(claim, step, tables, by.agent) : undefined;
      await note({ kind: "result", at, result, found, ...(why === undefined ? {} : { why }), ...(gloss === undefined ? {} : { gloss }) });
    }
    const wrong = results.filter((r) => r.found === "contradicted").map((r) => r.result);
    if (!wrong.length) return { way: "done" };
    const english = `${made.application} ${made.name} said that it was done, but a lookup says that this is not so: ${wrong.join(" ")}`;
    const choice = await put({ asks: "contradicted", english, choices: [...GO_ON] }, async (_, n) => (GO_ON[n] === undefined ? undefined : n));
    if (choice === undefined) return dropped();
    if (GO_ON[choice] === "end the run") return { ended: `you ended it: ${english}` };
    return choice === 0 ? { way: "done", why: "you said to go on as if it was done" } : { way: "refused", why: `its result was not so: ${wrong.join(" ")}` };
  }

  function leave({ sentence, node }: Place): Promise<Left> {
    if (!node) return answerOf(sentence);
    switch (node.kind) {
      case "step":
        return done(node, sentence);
      case "condition":
        return told(node.condition);
      case "each":
        return fixed(node, sentence);
      default:
        return assertNever(node, "node of a plan");
    }
  }

  while (!isOver(state)) {
    at = state.position.waiting[0]!;
    const place = places.get(at);
    invariant(place, () => `the machine waits in ${at}, which is no part of the text`);
    // Each set around the state has the member it is at in the place of its list, as the evaluator's own walk does.
    const inSets = place.sets.reduceRight<() => Promise<Left>>((inner, { at: set, node }) => () => bindingEach(referred, node.each.list, members.get(set)![state.position.memberAt(set)]!, inner), () => leave(place));
    const left = await inSets();
    await note("ended" in left ? { kind: "ended", at, why: left.ended } : { kind: "went", at, ...left });
  }
  return state;
}
