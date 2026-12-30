/**
 * What a hook's `/b/` pair describes, worked out once here after the sentence parses and written on the hook unit
 * (`describes`): one noun, or a list by its join word; nothing when the pair is the clause's. The reader and the gloss
 * place the pair by it.
 *
 * - A genitive (`om`) comes after its noun's `/ɡ/` words, so it is on the nearest noun past them
 *   (social-ties.md#genitive). A list's own phrase runs to the last word after its join, whatever that word's letter,
 *   so past any of them the genitive is every item's (`zodozel zogozel zol garolem om blahelan`,
 *   list-structure.md#a-word-for-the-whole-list).
 * - Any other hook with a landmark describes the word right before it: a landmark (extra-noun-hooks.md), or a list whose
 *   join that is. After any other word it is the clause's.
 * - A hook between two phrases (job `clause`) is a list's only right after the join of a list that fills a role. An
 *   *except* after a closed set's one kind is the set's too, as it is right after the join (`zual godozel ul zazozon`).
 */
import { clauseUnitLists, visitUnit } from "./ast-walk.js";
import { assertNever } from "../assert.js";
import { hostedListJoin } from "./scope.js";
import type { HookJob } from "./hook-jobs.js";
import type { BodyClause, Clause, Hosted, LexWord, NpCoord, NpItem, NpPackage, Unit } from "./types.js";
import { ENDING, ROLE, SERIES, VOWEL } from "../grammar/jobs.generated.js";
import { hookParts } from "../forms/hook-members.js";

/** A noun by its head, or a list by its join word. */
type Described = { kind: "noun" | "list"; word: LexWord };
/** A hook among a list of units. */
export type HookUnit = Extract<Unit, { kind: "hook" }>;

const noun = (word: LexWord): Described => ({ kind: "noun", word });
const list = (word: LexWord): Described => ({ kind: "list", word });

/** The join word of the list that ends a hosted slot: one its last `/ɡ/` word hosts, unless a join or a tag closes them, or the slot's own. */
function hostedList(hosted: Hosted | undefined): LexWord | undefined {
  return hosted && ((hosted.adjCoord || hosted.tag ? undefined : hostedList(hosted.adjs?.at(-1)?.hosted)) ?? hostedListJoin(hosted));
}

/** What a genitive after a hosted slot describes: the list that ends it, or its one noun. */
function afterHosted(hosted: Hosted | undefined): Described | undefined {
  const join = hostedList(hosted);
  return join ? list(join) : hosted && noun(hosted.bound);
}

/** What a genitive after a noun or a topic word describes: a list the last word on it hosts, or the noun itself. */
function afterPackage(head: LexWord, { adjs, adjCoord, tag }: Pick<NpPackage, "adjs" | "adjCoord" | "tag">): Described {
  const join = adjCoord || tag ? undefined : hostedList(adjs.at(-1)?.hosted);
  return join ? list(join) : noun(head);
}

function afterItem(item: NpItem | undefined): Described | undefined {
  if (item?.kind === "package") return afterPackage(item.package.head, item.package);
  if (item?.kind === "bar") return afterHosted(item.bar.hosted);
  return afterUnit(item?.island.units.at(-1));
}

/** What a genitive after a noun phrase describes: past a join word, the list whose own phrase ends the noun phrase. */
function afterNounPhrase({ parts }: NpCoord): Described | undefined {
  const part = parts.at(-1);
  if (!part) return undefined;
  const { join, landmark, shared, factor, tag, items } = part;
  const closed = factor || tag;
  const hosted = closed ? undefined : hostedList(shared.at(-1)?.hosted);
  if (hosted) return list(hosted);
  if (!join) return afterItem(items.at(-1));
  // The landmark of a hooked join is a noun of its own, the nearest one (`zexual blohahal om blazozon`).
  return landmark && !shared.length && !closed ? noun(landmark) : list(join);
}

/** What a genitive right after `before` describes (social-ties.md#genitive). */
function afterUnit(before: Unit | undefined): Described | undefined {
  switch (before?.kind) {
    case "np":
      return afterNounPhrase(before.coord);
    case "predicate":
      return afterHosted(before.adj.hosted);
    case ROLE.adverb:
      return afterHosted(before.unit.hosted);
    case "vp":
      return afterUnit(before.coord.parts.at(-1)?.sharedUnits?.at(-1));
    case "island":
      return afterUnit(before.island.units.at(-1));
    case "writingSpan":
      return noun(before.word);
    case "adjectiveCoord":
    case "hook":
    case "linker":
    case "clauseCoord":
    case undefined:
      return undefined;
    default:
      return assertNever(before, "unit");
  }
}

/**
 * The noun or list a unit ends in, by its last word past `/w/` words: a tag there stands for the phrase it names, and an
 * amount for the word it measures. `last` is that word itself.
 */
function endOf(unit: Unit): { end: Described | undefined; last: LexWord | undefined } {
  let end: Described | undefined;
  let last: LexWord | undefined;
  visitUnit(unit, {
    word: (word) => {
      if (word.pos !== ROLE.nextDescriber) end = noun((last = word));
    },
    join: (word, site) => {
      last = word;
      end = site.kind === "np" ? list(word) : undefined;
    },
    exit: (node) => {
      if (node.kind === "npPackage" && node.pkg.tag) end = noun(node.pkg.head);
      const part = node.kind === "np" ? node.coord.parts.at(-1) : undefined;
      if (part?.tag && part.join) end = list(part.join);
      const hosted = node.kind === "adjectivePackage" ? node.pkg.hosted : node.kind === "hUnit" ? node.unit.hosted : undefined;
      const join = hostedListJoin(hosted);
      if (hosted && last && (last === join || last === hosted.amount || last === hosted.tag)) end = join ? list(join) : noun(hosted.bound);
    },
  });
  return { end, last };
}

/** What an extra-noun hook right after `before` describes: the list whose join word it follows, or `onLeft` the landmark before it. */
function extraNounHost(before: Unit, onLeft: boolean): Described | undefined {
  const { end, last } = endOf(before);
  return onLeft || (end?.kind === "list" && end.word === last) ? end : undefined;
}

/** The hook jobs whose hook hosts the phrase after it. */
const HOSTS_NEXT: ReadonlySet<HookJob | undefined> = new Set<HookJob>(["clause", "extraNoun", "genitive", "plainLandmark", "span"]);

/** Whether a hook between two phrases takes someone out of what stands before it (hooks.md#except-ul). */
function isExcept({ family }: LexWord): boolean {
  if (family.kind !== "hook") return false;
  const { column, ending } = hookParts(family.members);
  return column === VOWEL.close && ending === ENDING.concrete;
}

/** The list the hook `hook` between two phrases is on: the one that fills a role and whose join word, or a closed set's kind before an *except*, is right before it. */
function betweenHost(units: readonly Unit[], index: number, hook: LexWord): Described | undefined {
  const before = units[index - 1];
  if (before?.kind === "vp") {
    const shared = before.coord.parts.at(-1)?.sharedUnits ?? [];
    return betweenHost(shared, shared.length, hook);
  }
  const host = units[index - 2];
  if (before?.kind !== "np" || (host?.kind === "hook" && HOSTS_NEXT.has(host.job))) return undefined;
  const { end, last } = endOf(before);
  const { join, shared } = before.coord.parts.at(-1)!;
  if (!join || last === join) return join && end;
  const { family, ending } = join;
  const set = family.kind === "joinMarker" && family.series === SERIES.everythingBut && ending === ENDING.concrete && before.coord.parts.length === 1;
  return set && isExcept(hook) && shared.length === 1 && shared[0]!.word.pos === ROLE.adjective && shared[0]!.word === last ? list(join) : undefined;
}

function hookHost(unit: HookUnit, units: readonly Unit[], index: number, topic: BodyClause | undefined): Described | undefined {
  if (unit.fromTo) return undefined;
  const before = units[index - 1];
  switch (unit.job) {
    case "genitive":
      return before || !topic?.linker ? afterUnit(before) : afterPackage(topic.linker, topic.topicAdjs ?? { adjs: [] });
    case "extraNoun":
      return before && extraNounHost(before, !!unit.onLeft);
    case "clause":
      return betweenHost(units, index, unit.word);
    case "discourse":
    case "stray":
    case "plainLandmark":
    case "span":
    case "resume":
    case "zone":
    case undefined:
      return undefined;
    default:
      return assertNever(unit.job, "hook job");
  }
}

/**
 * Writes on each hook of one unit list what it describes, once each has its job (hook-jobs.ts `assignHookJobs`). `topic`
 * is the body whose topic word stands right before the list, which a genitive at the front describes (topic.md#topic).
 */
export function markHookHosts(units: readonly Unit[], topic?: BodyClause): void {
  units.forEach((unit, index) => {
    if (unit.kind !== "hook") return;
    const host = hookHost(unit, units, index, topic);
    if (host?.word.at === undefined) delete unit.describes;
    else unit.describes = { kind: host.kind, at: host.word.at };
  });
}

/** {@link markHookHosts} for every unit list of a clause whose words moved or were swapped after the parse. */
export function markClauseHookHosts(clause: Clause): void {
  for (const units of clauseUnitLists(clause)) markHookHosts(units);
}
