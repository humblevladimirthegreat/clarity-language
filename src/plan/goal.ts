/**
 * A plan's goal (docs/meta/plan-executor.md#goal): what its words say and of which things, whoever acts among them, and
 * whether the applications say that it is so. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { frontLeaf } from "../forms/leaf-front.js";
import { sentenceWords, type Entity, isValue } from "../generic-ui/described.js";
import type { UiHost } from "../generic-ui/host.js";
import type { UiFunction } from "../generic-ui/manifest.js";
import { type Value, valueKey } from "../generic-ui/values.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { isEvery, type Session, type ReferCtx, type Referent } from "../interpret/host.js";
import { readText } from "../interpret/read.js";
import type { Frame, Reading, Term } from "../interpret/types.js";
import { spellGloss } from "../knowledge/spell.js";
import type { ClassifyTables } from "../parse/classify.js";
import { unlessRejected } from "../parse/try-parse.js";
import { firstCopy, isPlain } from "./first-copy.js";
import { saidIn } from "./sayings.js";
import { both, truthOf, type Rules, type Truth } from "./trial-copy.js";

/** *Already*, which a tool's result says of an act that has been done (*you have read it*). */
export const saysDone = ({ key, values }: Frame): boolean => key === "overlay:phasal:adverb" && values["gloss"] === "already";

const EVERY = "joinSeries:everythingBut";
/** Whether a role of a sentence is *every*; what the set is, is read off its words (each.ts). */
const saysEvery = ({ claim }: Reading): boolean => Object.values(claim.roles).some((term) => isEvery(term));

/** What a goal says, each a saying of its own; or why it is no goal. */
export function goalOf(text: string, tables: ClassifyTables): { reading: Reading; of: NonNullable<ReturnType<typeof saidIn>> } | { why: string } {
  // fallback: the goal is the person's own words, and the answer says what is wrong with them
  const readings = unlessRejected(() => readText(text, tables));
  if (!readings) return { why: `«${text}» is no Ageben` };
  const [reading] = readings;
  if (!reading) return { why: "the goal says nothing" };
  if (readings.length > 1) return { why: `the goal is one sentence, and this is ${readings.length}` };
  const strange = reading.frames.find((f) => f.key === "lexReading:unknown");
  if (strange) return { why: `«${strange.words.map((w) => w.raw).join(" ") || text}» has a word with no reading` };
  const done = reading.frames.filter(saysDone);
  const of = isPlain({ ...reading, frames: reading.frames.filter((f) => !saysDone(f) && !(f.key === EVERY && saysEvery(reading))) }) ? saidIn(reading.claim, done) : undefined;
  return of ? { reading, of } : { why: `«${sentenceWords(reading)}» is no plain statement that something is so of some things, such as that somebody holds a thing or that a door is open` };
}

/** Who acts: in each application, what the host acts as there. *I*, *you* and the host's name all mean that, unless an application knows the person. */
export async function actingIn({ host, tables, ...session }: Session<Entity> & { host: UiHost }, agent: string) {
  const listener = termFor("listener", tables);
  const self: Value = { type: "string", value: agent, name: agent };
  const refer = async (term: Term, ctx: ReferCtx<Entity>): Promise<Referent<Entity>> => {
    invariant(host.refer, "the generic host refers");
    return host.refer(term, ctx);
  };
  const to = await refer(listener.term, { reading: listener.reading, session: { host, tables, ...session }, side: "target" });
  const handles = (to.kind === "one" ? [to.entity] : to.kind === "several" ? to.entities : []).filter(isValue).filter((v) => v.type === "handle");
  const doer = (application: string): Value => handles.find((v) => v.application === application) ?? self;
  return {
    all: handles.length ? handles : [self],
    doer,
    refer: async (term: Term, ctx: ReferCtx<Entity>): Promise<Referent<Entity>> => {
      const found = await refer(term, ctx);
      const isActor = term.kind === "speaker" || term.kind === "listener" || (found.kind === "one" && isValue(found.entity) && valueKey(found.entity) === valueKey(self));
      return isActor && handles.length === 1 && !(found.kind === "one" && isValue(found.entity) && found.entity.type === "handle") ? { kind: "one", entity: handles[0]! } : found;
    },
  };
}

/** What it takes to ask the applications about a goal: the host and its conversation, whoever acts, and the functions, whose queries are called. */
export type GoalAsking = { session: Session<Entity> & { host: UiHost }; agent: string; functions: readonly UiFunction[]; rules: Rules };

const OPPOSITE = { yes: "no", no: "yes", unknown: "unknown" } as const satisfies Record<Truth, Truth>;

/** Whether the goal is so, by what the applications answer now. As for a result, only a query that a rule allows is called. What nothing tells, or what is said of a thing that isn't found, is unknown. */
export async function goalNow(text: string, { session, agent, functions, rules }: GoalAsking): Promise<Truth> {
  const said = goalOf(text, session.tables);
  invariant("of" in said, () => `a run's goal is no goal: ${JSON.stringify(said)}`);
  const { refer } = await actingIn(session, agent);
  const things = new Map<Term, Value>();
  for (const term of said.of.flatMap((s) => s.of)) {
    const to = await refer(term, { reading: said.reading, session, side: "target" });
    if (to.kind !== "one" || !isValue(to.entity)) return "unknown";
    things.set(term, to.entity);
  }
  const { copy } = await firstCopy({ host: { look: session.host.look, refer }, functions, session, rules, things: [...things].map(([noun, thing]) => ({ thing, noun })) });
  return said.of.map(({ says, of, so }) => {
    const truth = truthOf(copy, says, of.map((term) => things.get(term)!));
    return so ? truth : OPPOSITE[truth];
  }).reduce(both);
}

/** The word *you*, or a noun, as a term. */
export function termFor(label: string, tables: ClassifyTables): { term: Term; reading: Reading } {
  const gloss = `${frontLeaf(ROLE.subject, label)} | v-exist`;
  const spelled = spellGloss(gloss, tables);
  invariant("text" in spelled, () => `${gloss} does not spell`);
  const reading = readText(spelled.text, tables)[0]!;
  return { reading, term: reading.claim.roles.subject! };
}
