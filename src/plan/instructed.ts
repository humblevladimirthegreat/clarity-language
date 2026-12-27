/**
 * The standing instructions that a plan is held to (docs/meta/plan-planner.md#standing): those in force in the policy and the
 * conversation, about the things that the applications have, and what is said of each one that the plan can't be held to.
 * Browser-safe: no Node APIs.
 */
import { isValue, type Entity } from "../generic-ui/described.js";
import type { UiHost } from "../generic-ui/host.js";
import type { UiFunction } from "../generic-ui/manifest.js";
import { show, valueKey, type Value } from "../generic-ui/values.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { Session } from "../interpret/host.js";
import { buildLog, type LogEntry } from "../interpret/log.js";
import { throughAntecedent } from "../interpret/steps.js";
import type { Term } from "../interpret/types.js";
import type { Known } from "./first-copy.js";
import { namedIn } from "./owed.js";
import { SOMEBODY_ELSE, standingIn, withThings, type Instruction, type Word } from "./standing.js";
import { clausesOf, type Rules, type TrialCopy } from "./trial-copy.js";

/** `held`: what the plan keeps to, with `things`, each thing that they name and an application finds. `unread`: each other one, and why. `logged`: those that a run's record does already. */
export type Instructed = { held: Instruction<Value>[]; things: Known[]; unread: { text: string; why: string }[]; logged: string[] };

export const wordsOf = (term: Term): string => (term.kind === "thing" ? term.head.raw : term.kind);

type Asking = {
  session: Session<Entity> & { host: UiHost };
  functions: readonly UiFunction[];
  doer: (application: string) => Value;
  /** What stands for a thing that only a store knows. */
  unseen?: ((term: Term) => Value | undefined) | undefined;
};

/** What the instructions in force come to for whoever acts. The policy comes first, as for the gate. */
export async function instructedBy({ session, functions, doer, unseen }: Asking): Promise<Instructed> {
  const { host, tables } = session;
  const log = buildLog([...host.policy, ...session.log.entries].map(({ speaker, text }, at) => ({ speaker, at, text })), tables);
  const { instructions, logIts, unread } = standingIn(log);
  const out: Instructed = { held: [], things: [], unread: [...unread], logged: [] };
  const [self, ...others] = [...new Map(functions.map((f) => doer(f.application)).map((v) => [valueKey(v), v])).values()];
  /** Why the last word had no thing. */
  let why = "";
  const thingOf = async ({ term, reading }: Word, entry: LogEntry): Promise<Value | undefined> => {
    const isActor = throughAntecedent(term).kind === "listener";
    // *I* is whoever said it, and *you* and the host's own name are the one who acts.
    const to = isActor ? undefined : await host.refer?.(term, { reading, session, side: "target", entry });
    if (to?.kind === "several") return void (why = `«${wordsOf(term)}» may be any of these: ${to.entities.map((e) => (isValue(e) ? show(e) : e.type)).join(", ")}`);
    const found = to?.kind === "one" && isValue(to.entity) ? to.entity : isActor ? undefined : unseen?.(term);
    if (isActor || (found && found.type !== "handle" && valueKey(found) === valueKey(doer("")))) {
      if (self && !others.length) return self;
      return void (why = `«${wordsOf(term)}» is somebody else in each application`);
    }
    if (!found) return void (why = `nothing here is known as «${wordsOf(term)}»`);
    if (to?.kind === "one") out.things.push({ thing: found, noun: term });
    return found;
  };
  const isElse = (v: Value | undefined): boolean => !!v && !!self && valueKey(v) !== valueKey(self);
  for (const { text, entry, doer: who } of logIts) {
    const by = who && (await thingOf(who, entry));
    if (who && !by) out.unread.push({ text, why });
    else if (isElse(by)) out.unread.push({ text, why: SOMEBODY_ELSE });
    else out.logged.push(text);
  }
  for (const one of instructions) {
    const bound = await withThings(one, thingOf);
    if ("lost" in bound) {
      out.unread.push({ text: one.text, why });
      continue;
    }
    const by = bound.deed.places.find(({ place }) => "role" in place && place.role === ROLE.subject)?.by;
    if (isElse(by && ("one" in by ? by.one : "tag" in by ? bound.condition.named[by.tag] : undefined))) out.unread.push({ text: one.text, why: SOMEBODY_ELSE });
    else out.held.push(bound);
  }
  return out;
}

/** The instructions whose condition nothing here can bring about, so that a plan never meets it: a word of it may be one that no tool uses. */
export function idleAmong(instructions: readonly Instruction<Value>[], { tools, rules, copy }: { tools: readonly UiFunction[]; rules: Rules; copy: TrialCopy }): Instruction<Value>[] {
  const brought = new Set([...rules.results.keys(), ...tools.flatMap((t) => t.record.gives.flatMap(({ result }) => (clausesOf(result) ?? []).map((c) => c.says.key)))]);
  return instructions.filter(({ requires, condition: { parts, named } }) => {
    const isDone = parts.map(({ deed }) => !!deed && tools.some((t) => namedIn(deed, t.record, named)));
    const mayBe = parts.every(({ said }, i) => isDone[i] || (said.length > 0 && said.every((c) => !c.so || brought.has(c.says.key) || copy.facts.has(c.says.key))));
    // What is so already sets nothing off, but it may forbid something.
    return !mayBe || (requires && !parts.some(({ said }, i) => isDone[i] || said.some((c) => brought.has(c.says.key))));
  });
}
