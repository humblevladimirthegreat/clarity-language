/**
 * The searched moves (docs/meta/design-search.md#moves): a Clingo program over one family, or two that share a
 * position, that chooses one move (a cell swap, an exponent swap, an eviction or a fill) and the rules that describe
 * the result, its cost the four ranked terms as four `#minimize` levels; and the loop that passes each proposal to the
 * oracle's check before any build, each refusal going back to the solver as a constraint.
 */
import { invariant } from "../../../src/assert.js";
import { inventoryMovedBy } from "../../../src/forms/moved-inventory.js";
import { membersByJob } from "../../../src/forms/inventory.js";
import { call, MAX_PROGRAM_BYTES, unquote } from "../../../src/interpret/solve-clingo.js";
import { splitAtom } from "../../../src/interpret/atom-text.js";
import { movedMembers } from "./build.js";
import { applyCandidate, candidateRobustness, designCost, letterSheetForms, namedSets, RANKED_TERMS, syllables, treeDesign, type Candidate, type Cost, type Design, type RankedTerm } from "./cost.js";
import { departures, departuresUnder, familyDimensions, keyOf, ruleVariants, valueId, type Paradigm } from "./dimensions.js";
import { EXPONENTS, familySpace, splitForm, type SetSpace, type SpaceOptions } from "./form-space.js";
import { memberKeys, memberRate, treeRates, type RateTable } from "./frequency.js";
import { readPins, resolvePins, type Pinned } from "./pins.js";
import { HARD_CONSTRAINT, program, refusalLine, spellingFacts, type Refusal } from "./program.js";

// ── Input ──

/** The four ranked terms, speaker cost as `--cost` prints it. */
export type Ranked = Record<RankedTerm, number>;

/** A job a fill places: its set, its name, its rate per 1,000 sentences, and the tuple of value ids (`tupleOf`) that names it in its set's paradigms. */
export type FillJob = { set: string; job: string; rate: number; tuple?: string };

/** What one search reads: the design, the families' spaces and paradigms, what the cost counts, and the pins. */
export type MoveInput = {
  design: Design;
  families: readonly string[];
  spaces: readonly SetSpace[];
  /** Each family's paradigms, a paradigm two families share listed once for each, as `--cost` counts it. */
  paradigms: readonly Paradigm[];
  /** The sets each family's inventory and speaker terms count (`namedSets`). */
  named: Readonly<Record<string, readonly string[]>>;
  /** A member's rate per 1,000 sentences. */
  rate: (set: string, job: string) => number;
  /** The spellings already taught: a member spelled so is no pairing. */
  taught: ReadonlySet<string>;
  /** What no move changes: the listed exceptions, trait differences and unpredicted cells, and the rules. */
  constants: Pick<Ranked, "exceptions" | "rules">;
  pins: Pinned;
  fill?: FillJob;
};

/** The levels of the four ranked terms, exceptions highest. */
const LEVEL: Record<RankedTerm, number> = { exceptions: 4, rules: 3, inventory: 2, speaker: 1 };
const TERM_AT: Readonly<Record<number, RankedTerm>> = Object.fromEntries(RANKED_TERMS.map((t) => [LEVEL[t], t]));

/** A rate as a whole number of thousandths, so the speaker term is exact. */
function thousandths(rate: number): number {
  const n = Math.round(rate * 1000);
  invariant(Math.abs(n - rate * 1000) < 1e-6, () => `design search: the rate ${rate} is not a whole number of thousandths`);
  return n;
}

const rankedOf = (terms: Ranked): Ranked => Object.fromEntries(RANKED_TERMS.map((t) => [t, terms[t]])) as Ranked;
const sumRanked = (list: readonly Ranked[]): Ranked => Object.fromEntries(RANKED_TERMS.map((t) => [t, list.reduce((n, r) => n + r[t], 0)])) as Ranked;
const sameRanked = (a: Ranked, b: Ranked): boolean => RANKED_TERMS.every((t) => (t === "speaker" ? Math.round(a[t] * 1000) === Math.round(b[t] * 1000) : a[t] === b[t]));
const rankedLine = (r: Ranked): string => RANKED_TERMS.map((t) => `${t} ${r[t]}`).join(", ");

function familyCost(cost: { families: Cost[] }, family: string): Cost {
  const c = cost.families.find((f) => f.name === family);
  invariant(c, () => `design search: --cost has no family ${family}`);
  return c;
}

/** A search the families do not allow: a command refuses it with its message. */
export class MovesRefusal extends Error {}

/** The search's input for some families of a design (the tree's by default): one family with a paradigm, or two that share a position. */
export function familyInput(families: readonly string[], options: { design?: Design; table?: RateTable; space?: Partial<SpaceOptions>; cost?: { families: Cost[] }; fill?: FillJob } = {}): MoveInput {
  if (families.length < 1 || families.length > 2) throw new MovesRefusal(`a search takes one family, or two that share a position, not ${families.length}`);
  const design = options.design ?? treeDesign();
  const table = options.table ?? treeRates();
  const dims = familyDimensions(design);
  for (const f of families) {
    const d = dims.find((x) => x.family === f);
    if (!d) throw new MovesRefusal(`no family ${f}`);
    if (d.notSearchable) throw new MovesRefusal(`${f} is not searchable: ${d.notSearchable}`);
  }
  const spacesOf = (f: string) => familySpace(design, f, { table, ...options.space });
  const spaces = families.flatMap(spacesOf);
  if (families.length === 2) {
    const positions = (f: string) => new Set(spaces.filter((s) => s.family === f && s.position).map((s) => s.position));
    const [a, b] = [positions(families[0]!), positions(families[1]!)];
    if (![...a].some((p) => b.has(p))) throw new MovesRefusal(`${families[0]} and ${families[1]} share no position, so each is searched alone`);
  }
  const cost = options.cost ?? designCost(design, table);
  const named = namedSets(design);
  const keys = memberKeys();
  const parts = families.map((f) => familyCost(cost, f));
  return {
    design,
    families,
    spaces,
    paradigms: families.flatMap((f) => dims.find((d) => d.family === f)!.paradigms),
    named: Object.fromEntries(families.map((f) => [f, [...(named.get(f) ?? [])]])),
    rate: (set, job) => memberRate(table, keys.get(set)?.get(job)),
    taught: letterSheetForms(),
    constants: {
      exceptions: parts.reduce((n, c) => n + c.parts.listed + c.parts.traitDiffs + c.parts.unpredicted, 0),
      rules: parts.reduce((n, c) => n + c.terms.rules, 0),
    },
    pins: resolvePins(design, readPins()),
    ...(options.fill ? { fill: options.fill } : {}),
  };
}

// ── The program ──

/**
 * The moves and the description they leave. One kind of move is chosen, then its set, its jobs (`one/2`, `two/2`) and
 * its cell (`dest/2`), each a choice of its own so the solver can refute a whole slice of the neighbourhood at once;
 * `move/1` names the move. `own/3` is each job it moves with its new cell, `to/3` those and each member the engines
 * move with them (`follows/4` to the same spelling, `follows_as/6` to another), and `at/3` each job's cell after it, so
 * `program.ts`'s rules derive each refusal from `cand/3`. One rule variant is chosen per paradigm the move touches
 * (`ruleVariants`), the fewest-departures one stands for each other, and a member departs as `departuresUnder` counts
 * it: under a strict paradigm when no chosen rule predicts its job, under any other when its cell is described but
 * predicts another job.
 */
const MOVE_RULES = [
  `live(S,J,F) :- member(S,J,F), mov(S), cell(_,S,_,F,_,_,_,_).`,
  `freecell(S,F) :- mov(S), cell(_,S,_,F,_,_,_,"free").`,
  `hole(S,F) :- freecell(S,F).`,
  `hole(S,F) :- mov(S), cell(_,S,_,F,_,_,_,"open").`,
  `1 { kind(none); kind(swap); kind(evict); kind(xswap); kind(fill) : fill(_,_) } 1.`,
  `inset(swap;evict;fill).`,
  `1 { in(S) : mov(S) } 1 :- kind(K), inset(K).`,
  `1 { one(S,J) : live(S,J,_) } 1 :- in(S), kind(swap).`,
  `1 { one(S,J) : live(S,J,_) } 1 :- in(S), kind(evict).`,
  `1 { two(S,J) : live(S,J,_) } 1 :- in(S), kind(swap).`,
  `1 { two(S,J) : live(S,J,_); two(S,J) : fill(S,J) } 1 :- in(S), kind(evict).`,
  `two(S,J) :- in(S), kind(fill), fill(S,J).`,
  `:- kind(fill), in(S), not fill(S,_).`,
  `1 { dest(S,F) : freecell(S,F) } 1 :- in(S), kind(evict).`,
  `1 { dest(S,F) : hole(S,F) } 1 :- in(S), kind(fill).`,
  `1 { xs(P,D,K1,K2) : xswap(P,D,K1,K2) } 1 :- kind(xswap).`,
  `:- one(S,J), two(S,J).`,
  `:- kind(swap), one(S,J1), two(S,J2), J1 > J2.`,
  `move(none) :- kind(none).`,
  `move(swap(S,J1,J2)) :- kind(swap), one(S,J1), two(S,J2).`,
  `move(evict(S,J1,F,J2)) :- kind(evict), one(S,J1), dest(S,F), two(S,J2).`,
  `move(xswap(P,D,K1,K2)) :- xs(P,D,K1,K2).`,
  `move(fill(S,J,F)) :- kind(fill), two(S,J), dest(S,F).`,
  `own(S,J1,F2) :- kind(swap), one(S,J1), two(S,J2), member(S,J2,F2).`,
  `own(S,J2,F1) :- kind(swap), one(S,J1), two(S,J2), member(S,J1,F1).`,
  `own(S,J1,F) :- kind(evict), one(S,J1), dest(S,F).`,
  `own(S,J2,F1) :- kind(evict), one(S,J1), two(S,J2), member(S,J1,F1).`,
  `own(S,J,F) :- xs(P,D,K1,K2), xto(P,D,K1,K2,S,J,F).`,
  `own(S,J,F) :- kind(fill), two(S,J), dest(S,F).`,
  `to(S,J,F) :- own(S,J,F).`,
  `to(S2,J2,F) :- own(S,J,F), follows(S,J,S2,J2), not own(S2,J2,_).`,
  `to(S2,J2,F2) :- own(S,J,F), follows_as(S,J,F,S2,J2,F2), not own(S2,J2,_).`,
  `cand(S,J,F) :- to(S,J,F), not member(S,J,F).`,
  `at(S,J,F) :- to(S,J,F).`,
  `at(S,J,F) :- member(S,J,F), not to(S,J,_).`,
  `isfill :- kind(fill).`,
  `isfill :- kind(evict), two(S,J), fill(S,J).`,
  `samepos(S1,S2) :- cell(_,S1,Pos,_,_,_,_,_), cell(_,S2,Pos,_,_,_,_,_), S1 != S2.`,
  `refused(collision,S,J,F) :- cand(S,J,F), not member(S,_,F), at(S2,J2,F), samepos(S,S2), not follows(S,J,S2,J2).`,
  `touched(P) :- pset(P,S), in(S).`,
  `touched(P) :- xs(P,_,_,_).`,
  `touched(P) :- pset(P,S), cand(S,_,_).`,
  `variant(P,V) :- xs(Q,D,K1,K2), xbest(Q,D,K1,K2,P,V).`,
  `1 { variant(P,V) : near(P,V) } 1 :- paradigm(P), touched(P), not kind(xswap).`,
  `variant(P,V) :- paradigm(P), not touched(P), not kind(xswap), best(P,V).`,
  `rule(P,V,D,K,Id) :- variant_of(P,V), base_rule(P,D,K,Id), not vdiff(P,V,D,K).`,
  `rule(P,V,D,K,Id) :- vrule(P,V,D,K,Id).`,
  `val(P,F,D,Id) :- variant(P,V), key(P,D,F,K), rule(P,V,D,K,Id).`,
  `desc(P,F) :- spell(P,F), ndims(P,N), #count { D : val(P,F,D,_) } = N.`,
  `pred(P,F,J) :- desc(P,F), name(P,T,J), val(P,F,D,Id) : tval(P,T,D,Id).`,
  `dep(P,S,J) :- pset(P,S), at(S,J,F), strict(P), not pred(P,F,J).`,
  `dep(P,S,J) :- pset(P,S), at(S,J,F), not strict(P), desc(P,F), not pred(P,F,J).`,
  `cost(4,1,dep(P,S,J)) :- dep(P,S,J).`,
  `cost(2,1,inv(Fm,S,J)) :- named(Fm,S), at(S,J,_), closedset(S).`,
  `cost(2,1,inv(Fm,S,J)) :- named(Fm,S), at(S,J,F), not closedset(S), not taught(F).`,
  `cost(1,N*R,spk(Fm,S,J)) :- named(Fm,S), at(S,J,F), syl(F,N), rate(S,J,R).`,
  `#minimize { W@L,T : cost(L,W,T) }.`,
  `raised(L) :- base(L,B), #sum { W,T : cost(L,W,T) } > B.`,
  `lowered(L) :- base(L,B), #sum { W,T : cost(L,W,T) } < B.`,
  `diff(L) :- raised(L).`,
  `diff(L) :- lowered(L).`,
  `above(L) :- diff(L), diff(M), M > L.`,
  `improves :- lowered(L), not above(L).`,
  `#show move/1. #show own/3. #show cand/3. #show refused/4. #show cost/3.`,
  ...["base/2", "best/2", "near/2", "mov/1", "fill/2", "xswap/4", "xto/7", "xbest/6", "paradigm/1", "ndims/2", "strict/1", "pset/2", "base_rule/4", "variant_of/2", "vdiff/4", "vrule/5", "spell/2", "key/4", "name/3", "tval/4", "named/2", "closedset/1", "taught/1", "syl/2", "rate/3", "member/3", "cell/8", "follows/4", "follows_as/6"].map((p) => `#defined ${p}.`),
].join("\n");

const q = (s: string): string => JSON.stringify(s);
const atom = (name: string, ...args: (string | number)[]): string => `${name}(${args.map((a) => (typeof a === "number" ? String(a) : q(a))).join(",")}).`;

/** A member the engines move with another: to the same spelling, or, when it spells only a part or more than the other, to `as`'s spelling for each of the other's. */
type Follower = { set: string; job: string; as?: ReadonlyMap<string, string> };

const followersOf = new WeakMap<MoveInput, ReadonlyMap<string, ReadonlyMap<string, readonly Follower[]>>>();

/**
 * What moves with each member that can move, by set and job, among the sets the input counts or can move: found by
 * moving the member alone to one cell of its set (`inventoryMovedBy`), and to each when a follower spells it otherwise.
 */
function followers(input: MoveInput): ReadonlyMap<string, ReadonlyMap<string, readonly Follower[]>> {
  const known = followersOf.get(input);
  if (known) return known;
  const inventory = input.design.inventory;
  const counted = new Set([...movable(input), ...Object.values(input.named).flat(), ...input.paradigms.flatMap((p) => p.sets)]);
  const out = new Map<string, Map<string, readonly Follower[]>>();
  for (const set of movable(input)) {
    const cells = [...new Set(input.spaces.filter((s) => s.set === set).flatMap((s) => s.cells.map((c) => c.spelling)))];
    const byJob = new Map<string, readonly Follower[]>();
    for (const [job, form] of Object.entries(membersByJob(inventory, set))) {
      const movedTo = (to: string) => {
        const moved = movedMembers(inventory, inventoryMovedBy(inventory, new Map([[set, new Map([[form, to]])]]), `${set}.${job} to ${to}`));
        return Object.entries(moved).flatMap(([s, jobs]) => (counted.has(s) ? Object.entries(jobs).flatMap(([j, spelled]) => (s === set && j === job ? [] : [{ set: s, job: j, spelled }])) : []));
      };
      const others = cells.filter((c) => c !== form);
      if (!others.length || !splitForm(form)) continue;
      const first = movedTo(others[0]!);
      if (first.every((f) => f.spelled === others[0])) {
        byJob.set(job, first.map((f) => ({ set: f.set, job: f.job })));
        continue;
      }
      const all = others.map((to) => [to, movedTo(to)] as const);
      byJob.set(job, first.map((f) => ({ set: f.set, job: f.job, as: new Map(all.flatMap(([to, list]) => list.filter((g) => g.set === f.set && g.job === f.job).map((g) => [to, g.spelled] as const))) })));
    }
    out.set(set, byJob);
  }
  followersOf.set(input, out);
  return out;
}

/** The sets that move with some member of a set. */
const followerSets = (input: MoveInput, set: string): string[] => [...new Set([...(followers(input).get(set)?.values() ?? [])].flatMap((list) => list.map((f) => f.set)))];

/** A group of sets one run searches: the sets that can move, with every set that moves with one and every set of each paradigm that holds one, and those paradigms. */
export type Unit = { sets: Set<string>; paradigms: number[] };

const movable = (input: MoveInput): Set<string> => new Set(input.spaces.filter((s) => s.cells.length).map((s) => s.set));

/** The groups a search can be split into: each set that can move, joined with every set that moves with it and every other set of a paradigm that holds it. */
export function units(input: MoveInput): Unit[] {
  const mov = movable(input);
  const out: Unit[] = [...mov].map((s) => ({ sets: new Set([s]), paradigms: [] }));
  for (const s of mov) {
    const linked = new Set([s, ...followerSets(input, s)]);
    const touched = out.filter((u) => [...linked].some((x) => u.sets.has(x)));
    out.splice(0, out.length, ...out.filter((u) => !touched.includes(u)), { sets: new Set([...touched.flatMap((u) => [...u.sets]), ...linked]), paradigms: [] });
  }
  input.paradigms.forEach((p, i) => {
    const touched = out.filter((u) => p.sets.some((s) => u.sets.has(s)));
    if (!touched.length) return;
    const joined: Unit = { sets: new Set([...touched.flatMap((u) => [...u.sets]), ...p.sets]), paradigms: [...touched.flatMap((u) => u.paradigms), i] };
    out.splice(0, out.length, ...out.filter((u) => !touched.includes(u)), joined);
  });
  return out;
}

const joinUnits = (list: readonly Unit[]): Unit => ({ sets: new Set(list.flatMap((u) => [...u.sets])), paradigms: list.flatMap((u) => u.paradigms) });

/** A member's inventory and speaker cost (speaker in thousandths), as `setTerms` counts them. */
function memberCost(input: MoveInput, set: string, job: string, form: string): { inventory: number; speaker: number } {
  return { inventory: set.startsWith("closed.") || !input.taught.has(form) ? 1 : 0, speaker: syllables(form) * thousandths(input.rate(set, job)) };
}

/**
 * Each exponent swap of a paradigm in a unit: every member whose key on a dimension is one of two keys takes the cell
 * with the other there; and the variant each of the unit's paradigms has the fewest departures under after it.
 */
function xswapFacts(input: MoveInput, pi: number, unit: Unit, cells: ReadonlyMap<string, readonly string[]>): string[] {
  const p = input.paradigms[pi]!;
  const out: string[] = [];
  p.dimensions.forEach((d, di) => {
    const keys = Object.keys(d.values).sort();
    for (const [a, k1] of keys.entries()) {
      for (const k2 of keys.slice(a + 1)) {
        if (valueId(d.values[k1]!) === valueId(d.values[k2]!)) continue;
        const moves: string[] = [];
        const trade: Record<string, Record<string, string>> = {};
        let whole = true;
        for (const set of p.sets) {
          for (const [job, form] of Object.entries(membersByJob(input.design.inventory, set))) {
            const parts = splitForm(form);
            const k = parts && keyOf(parts, d.exponents);
            if (!parts || (k !== k1 && k !== k2)) continue;
            const want = k === k1 ? k2 : k1;
            const target = (cells.get(set) ?? []).find((c) => {
              const cp = splitForm(c);
              return cp !== undefined && keyOf(cp, d.exponents) === want && EXPONENTS.every((x) => d.exponents.includes(x) || cp[x] === parts[x]);
            });
            if (!target) whole = false;
            else {
              moves.push(atom("xto", pi, di, k1, k2, set, job, target));
              (trade[set] ??= {})[job] = target;
            }
          }
        }
        if (!whole || !moves.length) continue;
        const after = applyCandidate(input.design, { name: `${p.name}, ${d.name} ${k1} and ${k2}`, trade });
        out.push(atom("xswap", pi, di, k1, k2), ...moves, ...unit.paradigms.map((qi) => atom("xbest", pi, di, k1, k2, qi, fewest(input.paradigms[qi]!, after))));
      }
    }
  });
  return out;
}

/** Each variant's count of departures in a design, in `ruleVariants`' order. */
const departuresBy = (p: Paradigm, design: Design): number[] => ruleVariants(p).map((v) => departuresUnder(p, v.rules, design).length);

/** The first variant with the fewest departures in a design, as `departures` picks it. */
function fewest(p: Paradigm, design: Design): number {
  const counts = departuresBy(p, design);
  return counts.indexOf(Math.min(...counts));
}

/** One paradigm's facts: its sets, its variants as their rules, each spelling's key on each dimension, and the tuple each job's name holds. */
function paradigmFacts(input: MoveInput, pi: number, spellings: ReadonlySet<string>): string[] {
  const p = input.paradigms[pi]!;
  const out = [`paradigm(${pi}).`, `ndims(${pi},${p.dimensions.length}).`, ...(p.strict ? [`strict(${pi}).`] : []), ...p.sets.map((s) => atom("pset", pi, s))];
  const variants = ruleVariants(p);
  const base = variants[0]!.rules;
  const now = departuresBy(p, input.design);
  const bi = now.indexOf(Math.min(...now));
  out.push(`best(${pi},${bi}).`);
  // A move that respells two members respells at most two of each set, and so changes each variant's departures by at
  // most two a set: a variant more than twice that above the fewest now cannot be the fewest after it. An
  // exponent swap respells more, and `xbest` states its variants.
  now.forEach((n, vi) => {
    if (n <= now[bi]! + 4 * p.sets.length) out.push(`near(${pi},${vi}).`);
  });
  base.forEach((r, di) => Object.entries(r).forEach(([k, v]) => out.push(atom("base_rule", pi, di, k, valueId(v)))));
  variants.forEach((v, vi) => {
    out.push(`variant_of(${pi},${vi}).`);
    v.rules.forEach((r, di) => {
      for (const k of new Set([...Object.keys(r), ...Object.keys(base[di]!)])) {
        const [now, was] = [r[k], base[di]![k]];
        if (now && was && valueId(now) === valueId(was)) continue;
        if (was) out.push(atom("vdiff", pi, vi, di, k));
        if (now) out.push(atom("vrule", pi, vi, di, k, valueId(now)));
      }
    });
  });
  for (const f of spellings) {
    out.push(atom("spell", pi, f));
    const parts = splitForm(f);
    if (parts) p.dimensions.forEach((d, di) => out.push(atom("key", pi, di, f, keyOf(parts, d.exponents))));
  }
  const names = Object.entries(p.names);
  const fill = input.fill;
  if (fill?.tuple !== undefined && p.sets.includes(fill.set)) names.push([fill.tuple, fill.job]);
  names.forEach(([tuple, job], ti) => {
    out.push(atom("name", pi, ti, job));
    tuple.split(" + ").forEach((id, di) => out.push(atom("tval", pi, ti, di, id)));
  });
  return out;
}

/** The moves program for one run: the hard constraints over the unit's cells, the moves, the variants, and every cost, what lies outside the unit as constants. */
export function movesProgram(input: MoveInput, unit: Unit = joinUnits(units(input))): string {
  const mov = movable(input);
  const spaces = input.spaces.filter((s) => unit.sets.has(s.set) && mov.has(s.set));
  const cells = new Map<string, string[]>();
  for (const s of spaces) for (const c of s.cells) cells.set(s.set, [...(cells.get(s.set) ?? []), c.spelling]);
  // A set's spellings after a move: its cells and its members', and each spelling a member of it follows another to.
  const reached = new Map<string, Set<string>>();
  const facts: string[] = [];
  for (const set of unit.sets) {
    for (const [job, list] of mov.has(set) ? (followers(input).get(set) ?? []) : []) {
      for (const f of list) {
        const at = reached.get(f.set) ?? (reached.set(f.set, new Set()), reached.get(f.set)!);
        if (!f.as) facts.push(atom("follows", set, job, f.set, f.job));
        else for (const [to, spelled] of f.as) facts.push(atom("follows_as", set, job, to, f.set, f.job, spelled));
        for (const to of f.as?.values() ?? cells.get(set) ?? []) at.add(to);
      }
    }
  }
  const spellingsOf = (set: string): Set<string> => new Set([...(cells.get(set) ?? []), ...Object.values(membersByJob(input.design.inventory, set)), ...(reached.get(set) ?? [])]);
  for (const set of unit.sets) if (mov.has(set)) facts.push(atom("mov", set));
  const fill = input.fill;
  if (fill && unit.sets.has(fill.set)) facts.push(atom("fill", fill.set, fill.job));
  for (const f of new Set([...[...cells.values()].flat(), ...[...reached.values()].flatMap((s) => [...s])])) facts.push(...spellingFacts(f));
  for (const pi of unit.paradigms) {
    facts.push(...xswapFacts(input, pi, unit, cells));
    facts.push(...paradigmFacts(input, pi, new Set(input.paradigms[pi]!.sets.flatMap((s) => [...spellingsOf(s)]))));
  }
  const outside = { inventory: 0, speaker: 0 };
  for (const [family, sets] of Object.entries(input.named)) {
    for (const set of sets) {
      if (!unit.sets.has(set)) {
        for (const [job, form] of Object.entries(membersByJob(input.design.inventory, set))) {
          const c = memberCost(input, set, job, form);
          outside.inventory += c.inventory;
          outside.speaker += c.speaker;
        }
        continue;
      }
      facts.push(atom("named", family, set));
      if (set.startsWith("closed.")) facts.push(atom("closedset", set));
      for (const f of spellingsOf(set)) {
        facts.push(atom("syl", f, syllables(f)));
        if (input.taught.has(f)) facts.push(atom("taught", f));
      }
      for (const job of Object.keys(membersByJob(input.design.inventory, set))) facts.push(`rate(${q(set)},${q(job)},${thousandths(input.rate(set, job))}).`);
    }
  }
  if (fill && unit.sets.has(fill.set)) facts.push(`rate(${q(fill.set)},${q(fill.job)},${thousandths(fill.rate)}).`);
  const outsideDepartures = input.paradigms.reduce((n, p, i) => n + (unit.paradigms.includes(i) ? 0 : departures(p, input.design).members.length), 0);
  const constants: [number, number, string][] = [
    [4, input.constants.exceptions, "const(exceptions)"],
    [4, outsideDepartures, "outside(departures)"],
    [3, input.constants.rules, "const(rules)"],
    [2, outside.inventory, "outside(inventory)"],
    [1, outside.speaker, "outside(speaker)"],
  ];
  for (const [l, w, t] of constants) if (w) facts.push(`cost(${l},${w},${t}).`);
  return [program(input.design, spaces, input.pins, unit.sets), "% moves", MOVE_RULES, "% move facts", ...facts].join("\n");
}

const bytes = (text: string): number => new TextEncoder().encode(text).length;

/** The runs a search takes: one, or when its program would pass `maxBytes`, the units packed into runs that each fit, with a line that says so. */
export function splitRuns(input: MoveInput, maxBytes: number = MAX_PROGRAM_BYTES): { runs: Unit[]; note?: string } {
  const all = units(input);
  const whole = bytes(movesProgram(input, joinUnits(all)));
  if (whole <= maxBytes) return { runs: [joinUnits(all)] };
  const sized = all.map((u) => ({ u, size: bytes(movesProgram(input, u)) })).sort((a, b) => b.size - a.size);
  const runs: Unit[][] = [];
  for (const { u, size } of sized) {
    if (size > maxBytes) throw new Error(`design search: the program for ${[...u.sets].join(", ")} is ${size} bytes, over the ${maxBytes}-byte limit, and no smaller run holds its paradigm`);
    const fit = runs.find((r) => bytes(movesProgram(input, joinUnits([...r, u]))) <= maxBytes);
    if (fit) fit.push(u);
    else runs.push([u]);
  }
  return { runs: runs.map(joinUnits), note: `split: the program is ${whole} bytes, over the ${maxBytes}-byte limit, so the search ran as ${runs.length} runs, each a group of sets that share a paradigm, with the rest fixed` };
}

// ── Solving ──

type Model = { move: string; own: Moved[]; cand: Moved[]; refused: Refusal[]; totals: Ranked };
type Moved = { set: string; job: string; form: string };

/** The optimum of a program, or undefined when it has no world. */
async function optimum(text: string): Promise<Model | undefined> {
  const raw = await call(text, 0, []);
  if (!raw.ok) throw new Error(`design search: ${raw.why}`);
  if (raw.unsat) return undefined;
  const witness = raw.witnesses.at(-1);
  invariant(witness, "design search: a satisfiable moves program printed no witness");
  const model: Model = { move: "", own: [], cand: [], refused: [], totals: { exceptions: 0, rules: 0, inventory: 0, speaker: 0 } };
  for (const a of witness) {
    const { name, args } = splitAtom(a);
    if (name === "move") model.move = args[0]!;
    else if (name === "own" || name === "cand") model[name].push({ set: unquote(args[0]!), job: unquote(args[1]!), form: unquote(args[2]!) });
    else if (name === "refused") model.refused.push({ kind: args[0] as Refusal["kind"], set: unquote(args[1]!), job: unquote(args[2]!), detail: unquote(args[3]!) });
    else if (name === "cost") {
      const term = TERM_AT[Number(args[0])];
      invariant(term, () => `design search: a cost at no level of a ranked term: ${a}`);
      model.totals[term] += Number(args[1]);
    }
  }
  invariant(model.move, "design search: a moves model with no move");
  model.totals.speaker /= 1000;
  return model;
}

const baseFacts = (base: Ranked): string => RANKED_TERMS.map((t) => `base(${LEVEL[t]},${t === "speaker" ? Math.round(base[t] * 1000) : base[t]}).`).join("\n");

/** The program's terms for the current assignment: what `--cost` prints for the families. */
export async function currentTerms(input: MoveInput, unit?: Unit): Promise<Ranked> {
  const m = await optimum([movesProgram(input, unit), ":- not move(none).", HARD_CONSTRAINT].join("\n"));
  invariant(m, "design search: the current assignment breaks a hard constraint");
  return m.totals;
}

// ── The loop ──

export type MoveKind = "swap" | "xswap" | "evict" | "fill";

/** A move found: as the program names it, its kind and a description, its respellings, and the ranked terms before and after it. */
export type Found = {
  move: string;
  kind: MoveKind;
  name: string;
  candidate: Candidate;
  before: Ranked;
  after: Ranked;
  /** A trade's term below the base. */
  lowered?: RankedTerm;
  /** A blocked move's refusals, as `refusalLine` prints them. */
  why?: string[];
};

/** The oracle's check before a build: each hard constraint a candidate breaks. */
export type Check = (candidate: Candidate) => Promise<Refusal[]>;

/** What `--cost` says of a candidate: its ranked terms for the families, and whether it stays an improvement on every estimate. */
export type Judge = { terms: (candidate: Candidate) => Ranked; robust: (candidate: Candidate) => boolean };

export type MovesResult = {
  families: readonly string[];
  base: Ranked;
  improvements: Found[];
  trades: Found[];
  notRobust: Found[];
  blocked: Found[];
  fills: Found[];
  /** The check's refusals, each sent back to the solver. */
  refused: string[];
  notes: string[];
};

/** A move's kind and description from its term. */
function describe(input: MoveInput, move: string): { kind: MoveKind; name: string } {
  const { name, args } = splitAtom(move);
  const s = args.map((a) => unquote(a));
  if (name === "swap") return { kind: "swap", name: `cell swap: ${s[0]} ${s[1]} and ${s[2]}` };
  if (name === "evict") return { kind: "evict", name: `evict: ${s[0]} ${s[1]} to ${s[2]}, ${s[3]} to its cell` };
  if (name === "fill") return { kind: "fill", name: `fill: ${s[0]} ${s[1]} at ${s[2]}` };
  invariant(name === "xswap", () => `design search: an unknown move ${move}`);
  const p = input.paradigms[Number(s[0])]!;
  return { kind: "xswap", name: `exponent swap: ${p.name}, ${p.dimensions[Number(s[1])]!.name} ${s[2]} and ${s[3]}` };
}

/** The constraints that bar a move found, and any other move that respells just the same members: a set and one that names its members each spell the same swap. */
function barred(m: Model): string[] {
  const same = m.cand.map((c) => `cand(${q(c.set)},${q(c.job)},${q(c.form)})`);
  return [`:- move(${m.move}).`, ...(m.cand.length > m.own.length ? [`:- #count { S,J : cand(S,J,_) } = ${m.cand.length}, ${same.join(", ")}.`] : [])];
}

/** One list: solve, check each optimum, send each refusal back as a constraint, and keep each move that stands, until none is left or `limit` stand. */
async function runList(input: MoveInput, text: string, base: Ranked, opts: { limit: number; check?: Check; refused: string[]; blocked: Found[]; bars: Map<string, string[]> }): Promise<Found[]> {
  const constraints: string[] = [];
  const out: Found[] = [];
  while (out.length < opts.limit) {
    const m = await optimum([text, ...constraints].join("\n"));
    if (!m) break;
    const trade: Record<string, Record<string, string>> = {};
    for (const c of m.own) trade[c.set] = { ...trade[c.set], [c.job]: c.form };
    const { kind, name } = describe(input, m.move);
    const found: Found = { move: m.move, kind, name, candidate: { name, trade }, before: base, after: m.totals };
    const refusals = opts.check ? await opts.check(found.candidate) : [];
    if (!refusals.length) {
      out.push(m.refused.length ? { ...found, why: m.refused.map(refusalLine) } : found);
      constraints.push(...barred(m));
      opts.bars.set(m.move, barred(m));
      continue;
    }
    opts.refused.push(...refusals.map(refusalLine));
    if (refusals.some((r) => r.kind === "pin" || r.kind === "blocked")) opts.blocked.push({ ...found, why: refusals.map(refusalLine) });
    const hits = refusals.filter((r) => trade[r.set]?.[r.job] !== undefined);
    constraints.push(...(hits.length ? hits.map((r) => `:- cand(${q(r.set)},${q(r.job)},${q(trade[r.set]![r.job]!)}).`) : barred(m)));
  }
  return out;
}

const lexKey = (r: Ranked): number[] => RANKED_TERMS.map((t) => r[t]);
const lexCompare = (a: Ranked, b: Ranked): number => {
  const [x, y] = [lexKey(a), lexKey(b)];
  const i = x.findIndex((v, k) => v !== y[k]);
  return i < 0 ? 0 : x[i]! - y[i]!;
};

/**
 * The moves of the input's families: the improvements (each robust one, then those that are not), the trades for each
 * term below the base, the improvements a pin or a closed cell blocked, and with a fill job its placements; each list
 * at most `limit`. Every proposal goes to `check` before it is kept. With a judge, each move's terms are checked
 * against `--cost`'s, and a mismatch throws. With `fillsOnly`, only the fill job's placements are searched (feature
 * mode's fill and eviction routes).
 */
export async function searchMoves(input: MoveInput, options: { check: Check; judge?: Judge; limit?: number; maxBytes?: number; fillsOnly?: boolean }): Promise<MovesResult> {
  invariant(!options.fillsOnly || input.fill, "design search: fillsOnly needs a fill job");
  const limit = options.limit ?? 10;
  const { runs, note } = splitRuns(input, options.maxBytes);
  const result: MovesResult = { families: input.families, base: { exceptions: 0, rules: 0, inventory: 0, speaker: 0 }, improvements: [], trades: [], notRobust: [], blocked: [], fills: [], refused: [], notes: note ? [note] : [] };
  for (const [i, unit] of runs.entries()) {
    const base = await currentTerms(input, unit);
    if (i) invariant(sameRanked(base, result.base), () => `design search: run ${i + 1}'s current terms (${rankedLine(base)}) differ from run 1's (${rankedLine(result.base)})`);
    result.base = base;
    const text = [movesProgram(input, unit), baseFacts(base)].join("\n");
    const bars = new Map<string, string[]>();
    const hard = `:- refused(K,_,_,_), K != pin, K != blocked.`;
    const list = (extra: string[], check: boolean) => runList(input, [text, ...extra].join("\n"), base, { limit, refused: result.refused, blocked: result.blocked, bars, ...(check ? { check: options.check } : {}) });
    if (options.fillsOnly) {
      result.fills.push(...(await list([HARD_CONSTRAINT, ":- not isfill."], true)));
      continue;
    }
    result.improvements.push(...(await list([HARD_CONSTRAINT, ":- isfill.", ":- not improves."], true)));
    const seen = new Set([...bars.keys(), ...result.trades.map((f) => f.move)]);
    for (const t of RANKED_TERMS.slice(1)) {
      for (const f of await list([HARD_CONSTRAINT, ":- isfill.", ":- improves.", `:- not lowered(${LEVEL[t]}).`, ...[...seen].flatMap((m) => bars.get(m) ?? [`:- move(${m}).`])], true)) {
        seen.add(f.move);
        result.trades.push({ ...f, lowered: t });
      }
    }
    result.blocked.push(...(await list([hard, "blocked_by :- refused(pin,_,_,_).", "blocked_by :- refused(blocked,_,_,_).", ":- not blocked_by.", ":- isfill.", ":- not improves."], false)));
    if (input.fill) result.fills.push(...(await list([HARD_CONSTRAINT, ":- not isfill."], true)));
  }
  const cap = (list: Found[]) => [...new Map(list.map((f) => [f.move, f])).values()].sort((a, b) => lexCompare(a.after, b.after)).slice(0, limit);
  if (options.judge) {
    const judge = options.judge;
    const before = judge.terms({ name: "base" });
    invariant(sameRanked(before, result.base), () => `design search: the program's current terms (${rankedLine(result.base)}) differ from --cost's (${rankedLine(before)})`);
    for (const f of [...result.improvements, ...result.trades, ...result.blocked]) {
      const after = judge.terms(f.candidate);
      invariant(sameRanked(after, f.after), () => `design search: ${f.name}: the program's terms after it (${rankedLine(f.after)}) differ from --cost's (${rankedLine(after)})`);
    }
    result.notRobust = result.improvements.filter((f) => !judge.robust(f.candidate));
    result.improvements = result.improvements.filter((f) => !result.notRobust.includes(f));
  }
  for (const k of ["improvements", "trades", "notRobust", "blocked", "fills"] as const) result[k] = cap(result[k]);
  return result;
}

/** `--cost` as a judge of the families' moves: their ranked terms counted against the base, and robustness on the low and high estimates. */
export function treeJudge(input: MoveInput, table: RateTable = treeRates()): Judge {
  const base = input.design;
  return {
    terms: (c) => {
      const cost = designCost(applyCandidate(base, c), table, base);
      return sumRanked(input.families.map((f) => rankedOf(familyCost(cost, f).terms)));
    },
    robust: (c) => candidateRobustness(base, applyCandidate(base, c)).robust,
  };
}
