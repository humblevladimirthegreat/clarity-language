/** A wizard's world to plan in, for tests: its facts as a trial copy, its things with their nouns, a host that writes down each call, and a run of a plan in it. */
import type { Entity as Thing } from "../generic-ui/described.js";
import { createUiHost, type UiHost } from "../generic-ui/host.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { Session } from "../interpret/host.js";
import { readText } from "../interpret/read.js";
import { createSession } from "../interpret/run.js";
import type { Term } from "../interpret/types.js";
import { spellGloss } from "../knowledge/spell.js";
import { approvalCode } from "../plan/approval.js";
import { runPlan, uiThings } from "../plan/driver.js";
import { firstCopy, type Known } from "../plan/first-copy.js";
import { goalNow, termFor } from "../plan/goal.js";
import { endOf, type RecordLine, type RunEnd } from "../plan/record.js";
import type { Followed } from "../plan/follow.js";
import type { TrialCopy } from "../plan/trial-copy.js";
import { search, type Searched, type SearchAsking } from "../plan/search.js";
import { findsOf } from "../plan/tells.js";
import { bansIn, writePlan, type WriteAsking, type WrittenPlan } from "../plan/write-plan.js";
import type { Ground, Wanted } from "../plan/relevance.js";
import { leaf } from "../realize/words.js";
import { invariant } from "../assert.js";
import { worldApplication, worldManifest } from "./application.js";
import { buildApplicationData, buildGameData } from "./build.js";
import { createEngine, type Engine } from "./engine.js";
import { gameLexicon } from "./lexicon.js";
import { PLAYER, SANDBOX, type ThingSpec } from "./scene.js";
import { copyOf, kindsOf, thingOf } from "./test-copy.js";
import { loadDefaultTables } from "../parse/default-tables.js";

const tables = loadDefaultTables();
const lex = gameLexicon(tables);
const data = buildGameData(tables);
const manifest = worldManifest(buildApplicationData(), tables);

/** The noun of a root, as a term. */
export const nounOf = (root: string): Term => {
  const spelled = spellGloss(`${leaf(ROLE.subject, root, ENDING.concrete, tables)} | v-exist`, tables);
  invariant("text" in spelled, () => `the noun ${root} does not spell`);
  return readText(spelled.text, tables)[0]!.claim.roles.subject!;
};

export type Planned = {
  engine: Engine;
  asking: WriteAsking & SearchAsking;
  /** Each tool that was called. */
  calls: string[];
  /** What is wanted, by the gloss of a kind of fact (`z-tag.A | d-tag.O | v-hold`) and the ids of its things. */
  wanted: (gloss: string, ids: readonly string[], so?: boolean) => Wanted;
  find: (goal: readonly Wanted[], more?: Partial<SearchAsking>) => Promise<Searched>;
  write: (plan: readonly Ground[], goal: readonly Wanted[], followed?: readonly Followed[]) => Promise<WrittenPlan>;
};

/** A host over a game; `calls` gets each tool that is called. */
export function hosted(engine: Engine, policy: readonly string[], calls: string[]): Session<Thing> & { host: UiHost } {
  const app = worldApplication(engine, manifest, tables);
  const adapter = { ...app.adapter, call: (tool: string, ...rest: [Parameters<typeof app.adapter.call>[1], ...unknown[]]) => (calls.push(tool), app.adapter.call(tool, rest[0])) };
  const host = createUiHost({ applications: [{ manifest: app.manifest, self: app.self!, adapters: { game: adapter } }], tables, name: "ezuyon", person: "azozon", policy: policy.map((text, at) => ({ speaker: "policy", at, text })) });
  return { ...createSession(host, tables), host };
}

/** The host may ask who holds what, and where a thing is. */
export const LEAVE = ["hold", "point"].map((sense) => `zezuyon ${onEnding(`v${lex.root(sense)}`, ENDING.concrete)} hwuval.`);

export type RunAsking = {
  /** What the plan was made for, which the run then looks for at its end. */
  goal?: string;
  /** What the gate goes by; without it, leave for both queries. */
  policy?: readonly string[];
  /** The person's replies, in order; with none left, nobody is there. */
  replies?: readonly string[];
};

/**
 * Run a plan's text through the executor in a game, approved. `told` asks what the application's own queries say after it,
 * whatever the policy; `ending`: how it ended, whole; `calls`: each tool that the run called; `lines`: its record.
 */
export async function ranIn(engine: Engine, plan: string, rules: SearchAsking["rules"], { goal, policy = LEAVE, replies = [] }: RunAsking = {}): Promise<{ end: RunEnd["end"] | undefined; ending?: RunEnd; told: () => Promise<TrialCopy>; calls: string[]; lines: RecordLine[] }> {
  const calls: string[] = [];
  const lines: RecordLine[] = [];
  const left = [...replies];
  const own = hosted(engine, policy, calls);
  const state = await runPlan({ plan, zone: "UTC", approval: await approvalCode(plan), ...(goal === undefined ? {} : { goal }) }, {
    session: own,
    write: (line) => void lines.push(line),
    ask: async () => left.shift(),
    clock: { now: () => 0, sleep: async () => {} },
    things: uiThings(own.host),
    agent: "ezuyon",
    goalNow: (text, on) => goalNow(text, { session: { ...on, host: own.host }, agent: "ezuyon", functions: manifest.functions, rules }),
  });
  invariant(!("refused" in state), () => `the plan is refused: ${JSON.stringify(state)}`);
  const told = async (): Promise<TrialCopy> => {
    const session = hosted(engine, LEAVE, []);
    return (await firstCopy({ host: session.host, functions: manifest.functions, session, rules, things: engine.known().map(({ id, root }) => ({ thing: thingOf(id), noun: nounOf(root) })) })).copy;
  };
  const ending = endOf(state);
  return { end: ending?.end, ...(ending ? { ending } : {}), told, calls, lines };
}

/** A new game of the sandbox, with other things in it or with the player in another room. */
export const gameOf = (things: readonly ThingSpec[] = SANDBOX.things, start: string = SANDBOX.start): Engine => createEngine(tables, data, things === SANDBOX.things && start === SANDBOX.start ? {} : { scene: { ...SANDBOX, start, things: [...things] } });

/** `policy`: what the gate goes by, each a sentence of Ageben. */
export async function planned(things: readonly ThingSpec[], rulesOf: (records: readonly (typeof manifest)[]) => SearchAsking["rules"], ...policy: string[]): Promise<Planned> {
  const engine = gameOf(things);
  const calls: string[] = [];
  const session = hosted(engine, policy, calls);
  const rules = rulesOf([manifest]);
  const kinds = kindsOf(lex, [...SANDBOX.rooms, ...things].flatMap((t) => [t.thing, ...("props" in t ? ((t as ThingSpec).props ?? []) : [])]).map((t) => lex.root(t)), tables);
  const known = Object.values(engine.world.entities).map((e): Known => (e.id === PLAYER ? { thing: { ...thingOf(e.id), name: "ezuyon" }, noun: termFor("listener", tables).term } : { thing: { ...thingOf(e.id), ...(e.name ? { name: onEnding(e.name, ENDING.named) } : {}) }, noun: nounOf(e.root) }));
  const asking = { copy: copyOf(engine.world, lex, kinds, rules), goal: [], tools: manifest.functions, rules, asking: { tables }, things: known, session, when: { now: Date.UTC(2026, 11, 26, 17), zone: "America/New_York" }, doer: () => thingOf(PLAYER), finds: findsOf({ functions: manifest.functions, session, things: known, isUnseen: () => false }) };
  return {
    engine,
    asking,
    calls,
    wanted: (gloss, ids, so = true) => {
      const kind = kinds.find((k) => k.gloss === gloss);
      invariant(kind, () => `${gloss} is no kind of fact: ${kinds.map((k) => k.gloss).join("; ")}`);
      return { says: kind.says, of: ids.map(thingOf), so };
    },
    find: (goal, more = {}) => search({ ...asking, goal, banned: bansIn(asking), ...more }),
    write: (plan, goal, followed) => writePlan(plan, { ...asking, goal }, followed),
  };
}
