/**
 * Which rule's result feeds which rule's condition (docs/meta/knowledge-store.md#rule-map), built from the entries'
 * readings and never written to a file. A claim is compared by its {@link Shape}: roots only, with no sign and no detail,
 * so two claims the matcher could fit always meet, and some that it could not do too. Browser-safe: no Node APIs.
 */
import type { UiFunction } from "../generic-ui/manifest.js";
import { SERIES } from "../grammar/jobs.generated.js";
import { CLAIM_ROLES } from "../interpret/claim-roles.js";
import { allReadings } from "../interpret/read.js";
import { compoundHeads, throughAntecedent, universalInstance, type StepLexicon } from "../interpret/steps.js";
import { isExistenceVerb } from "../interpret/translate-helpers.js";
import type { Claim, Reading, Term } from "../interpret/types.js";
import { rootIndex, type RootIndex } from "./index-roots.js";
import type { Entry } from "./pack.js";
import type { Store } from "./store.js";

/** Who or what fills a role: the roots it may be, or the name of a variable the rule shares between its claims. */
type Filler = ReadonlySet<string> | string;

/** A claim by its roots. `says`: its verb, or what its subject is said to be; empty when nothing names it, and it meets any claim. A role left out is open. */
export type Shape = { says: ReadonlySet<string>; roles: ReadonlyMap<string, Filler> };

/** An entry, or a tool's entries together. A rule gives and needs each of its claims, since the solver runs a hinge both ways, and needs its kinds; a tool gives its act and results and needs its conditions; a fact only gives. */
export type Unit = { id: string; entries: Entry[]; gives: Shape[]; needs: Shape[] };

export type RuleMap = {
  units: Unit[];
  /** For each unit with conditions, by condition, the units whose result can meet it. */
  fedBy: ReadonlyMap<Unit, readonly (readonly Unit[])[]>;
  /** The units with a result that can meet `shape`, found through the root index. */
  givers: (shape: Shape) => Unit[];
};

/** A place as `says` holds it, apart from any root. */
const hookKey = (series: string | undefined): string => `hook:${series}`;

/** What {@link Shape.says} holds for *there is X*, beside X's kind. */
const EXISTS = "exists";

/** What {@link Shape.says} holds for *can VERB*, beside the verb's root. */
const canDo = (root: string): string => `can ${root}`;

/** Every sentence in `readings`, a hinge's condition too, which sits on its frame and not in the claim. */
function sentences(readings: readonly Reading[]): Reading[] {
  const out = new Set<Reading>();
  const add = (some: readonly Reading[]): void => {
    for (const reading of allReadings([...some])) {
      if (out.has(reading)) continue;
      out.add(reading);
      for (const frame of reading.frames) for (const f of [frame, ...(frame.inner ?? [])]) if (f.hosted?.kind === "clause") add([f.hosted.reading]);
    }
  };
  add(readings);
  return [...out];
}

/** The kind a universal's list ranges over, closed or not; `undefined` for another list or a set with no plain kind. */
function kindOf(term: Term): Term | undefined {
  if (term.kind !== "list" || term.values["series"] !== SERIES.everythingBut) return undefined;
  return universalInstance(term) ?? universalInstance({ ...term, values: { ...term.values, ending: "concrete" } });
}

/** What a sentence says, by shape: each claim in it, the kind each universal ranges over, and that each noun it mentions is of its kind. */
export function shapesOf(readings: readonly Reading[], lexicon: StepLexicon): { claims: Shape[]; kinds: Shape[]; nouns: Shape[] } {
  const claims = sentences(readings).map((r) => r.claim);
  const rootsOf = (term: Term): string[] => (term.kind === "thing" ? [term.root, ...compoundHeads(term, lexicon)] : term.kind === "list" ? term.members.flatMap(rootsOf) : []);
  const kinds = new Map<string, Term>();
  for (const { roles } of claims)
    for (const term of Object.values(roles)) {
      const kind = kindOf(term);
      if (kind?.kind === "thing") kinds.set(kind.root, kind);
    }
  const filler = (said: Term): Filler | undefined => {
    const tag = said.kind === "pronoun" ? said.values?.["tag"] : undefined;
    if (tag !== undefined) return `tag ${tag}`;
    const term = throughAntecedent(said);
    const kind = kindOf(term);
    if (kind?.kind === "thing") return `every ${kind.root}`;
    if (term.kind === "thing") return said.kind === "pronoun" && kinds.has(term.root) ? `every ${term.root}` : new Set(rootsOf(term));
    if (term.kind === "speaker") return new Set(["speaker"]);
    return term.kind === "list" && term.members.length && term.members.every((m) => m.kind === "thing") ? new Set(rootsOf(term)) : undefined;
  };
  const nouns = new Map<string, Shape>();
  const shape = ({ verb, roles, predicate, details }: Claim): Shape => {
    const verbs = !verb ? [] : verb.kind === "list" ? verb.members : [verb];
    const exists = verbs.some((v) => isExistenceVerb(v));
    const able = verbs.some((v) => "frames" in v && v.frames?.some((f) => f.key === "xFamily:ability"));
    const places = details.filter((d) => d.kind === "place");
    const said = verb && !exists ? rootsOf(verb).flatMap((root) => (able ? [root, canDo(root)] : [root])) : [...predicate.flatMap(rootsOf), ...places.map((d) => hookKey(d.values["series"]))];
    const filled = CLAIM_ROLES.flatMap((role) => (roles[role] ? [[role, filler(roles[role])] as const] : [])).flatMap(([role, f]) => (f === undefined ? [] : [[role, f] as const]));
    for (const term of [...Object.values(roles), ...details.flatMap((d) => d.hosted ?? [])])
      if (term.kind === "thing" && !term.named) nouns.set(term.root, { says: new Set([EXISTS, ...rootsOf(term)]), roles: new Map([["subject", new Set(rootsOf(term))]]) });
    // *There is a dog* says that something is a dog.
    if (exists && !said.length && roles.subject) said.push(EXISTS, ...rootsOf(kindOf(roles.subject) ?? roles.subject));
    return { says: new Set(said), roles: new Map(filled) };
  };
  const said = claims.map(shape);
  return { claims: said, kinds: [...kinds].map(([root, kind]) => ({ says: new Set(rootsOf(kind)), roles: new Map([["subject", `every ${root}`]]) })), nouns: [...nouns.values()] };
}

const overlap = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean => [...a].some((x) => b.has(x));

/** Whether `given` can meet the condition `wanted`, which has no variables; the roots each variable of `given` then stands for. */
export function meets(given: Shape, wanted: Shape): Map<string, ReadonlySet<string>> | undefined {
  if (given.says.size && wanted.says.size && !overlap(given.says, wanted.says)) return undefined;
  const bound = new Map<string, ReadonlySet<string>>();
  for (const [role, want] of wanted.roles) {
    const have = given.roles.get(role);
    if (have === undefined || typeof want === "string") continue;
    const now = typeof have === "string" ? bound.get(have) : have;
    if (now && !overlap(now, want)) return undefined;
    if (typeof have === "string" && !now) bound.set(have, want);
  }
  return bound;
}

/** `shape` with each variable replaced by the roots it stands for, or left open. */
export const filled = ({ says, roles }: Shape, bound: ReadonlyMap<string, ReadonlySet<string>> = new Map()): Shape => ({
  says,
  roles: new Map([...roles].flatMap(([role, f]) => (typeof f !== "string" ? [[role, f] as const] : bound.has(f) ? [[role, bound.get(f)!] as const] : []))),
});

function toolUnit({ name, record }: UiFunction, entries: Entry[], lexicon: StepLexicon): Unit {
  const of = (...readings: Reading[]): Shape[] => readings.map((r) => shapesOf([r], lexicon).claims[0]!);
  const kinds = record.roles.flatMap((r): Shape[] => (r.kind === undefined ? [] : [{ says: new Set([r.kind]), roles: new Map<string, Filler>(r.tag ? [["subject", `tag ${r.tag}`]] : []) }]));
  // *E can talk* is met by an entry that says so, never by the tool that has E talk.
  const need = (s: Shape): Shape => {
    const able = [...s.says].filter((x) => x.startsWith(canDo("")));
    return able.length ? { ...s, says: new Set(able) } : s;
  };
  return {
    id: name,
    entries,
    gives: of(...record.calls.map((c) => c.reading), ...record.gives.map((g) => g.result)),
    needs: [...of(...record.needs.flatMap((n) => [n.condition, ...(n.when ? [n.when] : [])])).map(need), ...kinds],
  };
}

export function ruleMap(store: Store, lexicon: StepLexicon, index: RootIndex = rootIndex(store, lexicon)): RuleMap {
  const tools = store.manifests.flatMap((m) => m.functions);
  const units = [
    ...tools.map((fn) => toolUnit(fn, store.entries.filter((e) => e.tool === fn.name), lexicon)),
    ...store.entries.flatMap((e): Unit[] => {
      if (e.type === "tool" || e.type === "plan") return [];
      const { claims, kinds, nouns } = shapesOf(e.readings, lexicon);
      // A lone claim about no variable is stated, and needs nothing; its nouns are members a universal reaches.
      return claims.length > 1 || kinds.length ? [{ id: e.id, entries: [e], gives: claims, needs: [...claims, ...kinds] }] : [{ id: e.id, entries: [e], gives: [...claims, ...nouns], needs: [] }];
    }),
  ];
  const unitAt = new Map(units.flatMap((u) => u.entries.map((e) => [e.turn, u] as const)));
  const givers = (shape: Shape): Unit[] => {
    // What the index has no root for (a hook, *there is*, *can*) and a claim that names nothing: look at every unit.
    const named = shape.says.size > 0 && [...shape.says].every((s) => index.roots.has(s) || index.heads.has(s));
    const near = named ? new Set([...shape.says].flatMap((s) => [...(index.roots.get(s) ?? []), ...(index.heads.get(s) ?? [])]).map((turn) => unitAt.get(turn)!)) : units;
    return units.filter((u) => (named ? (near as Set<Unit>).has(u) || u.gives.some((g) => !g.says.size) : true) && u.gives.some((g) => meets(g, shape)));
  };
  return { units, givers, fedBy: new Map(units.filter((u) => u.needs.length).map((u) => [u, u.needs.map((n) => givers(filled(n)))])) };
}
