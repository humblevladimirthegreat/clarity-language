/** A wizard's world to plan in, for tests: its facts as a trial copy, its things with their nouns, and a host that writes down each call. */
import { createUiHost } from "../generic-ui/host.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { readText } from "../interpret/read.js";
import { createSession } from "../interpret/run.js";
import type { Term } from "../interpret/types.js";
import { spellGloss } from "../knowledge/spell.js";
import type { Known } from "../plan/first-copy.js";
import { search, type Searched, type SearchAsking } from "../plan/search.js";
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

const nounOf = (root: string): Term => {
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
  write: (plan: readonly Ground[], goal: readonly Wanted[]) => Promise<WrittenPlan>;
};

/** `policy`: what the gate goes by, each a sentence of Ageben. */
export async function planned(things: readonly ThingSpec[], rulesOf: (records: readonly (typeof manifest)[]) => SearchAsking["rules"], ...policy: string[]): Promise<Planned> {
  const engine = createEngine(tables, data, { scene: { ...SANDBOX, things: [...things] } });
  const app = worldApplication(engine, manifest, tables);
  const calls: string[] = [];
  const adapter = { ...app.adapter, call: (tool: string, ...rest: [Parameters<typeof app.adapter.call>[1], ...unknown[]]) => (calls.push(tool), app.adapter.call(tool, rest[0])) };
  const host = createUiHost({ applications: [{ manifest: app.manifest, self: app.self!, adapters: { game: adapter } }], tables, name: "ezuyon", person: "azozon", policy: policy.map((text, at) => ({ speaker: "policy", at, text })) });
  const rules = rulesOf([manifest]);
  const kinds = kindsOf(lex, [...SANDBOX.rooms, ...things].flatMap((t) => [t.thing, ...("props" in t ? ((t as ThingSpec).props ?? []) : [])]).map((t) => lex.root(t)), tables);
  const known = Object.values(engine.world.entities).map((e): Known => ({ thing: { ...thingOf(e.id), ...(e.name ? { name: onEnding(e.name, ENDING.named) } : {}) }, noun: nounOf(e.root) }));
  const asking = { copy: copyOf(engine.world, lex, kinds, rules), goal: [], tools: manifest.functions, rules, asking: { tables }, things: known, session: { ...createSession(host, tables), host }, when: { now: Date.UTC(2026, 11, 26, 17), zone: "America/New_York" }, doer: () => thingOf(PLAYER) };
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
    write: (plan, goal) => writePlan(plan, { ...asking, goal }),
  };
}
