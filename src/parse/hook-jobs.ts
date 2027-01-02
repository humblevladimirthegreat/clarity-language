/**
 * The job each hook plays, decided once here after the sentence parses (hooks.md), with what it describes (hook-host.ts); the morph gloss and the
 * gloss brackets read it instead of re-deriving it from the flat word list
 * (proposals: parser-rule-consolidation A3).
 *
 * - `discourse`: glues the sentence to prior talk (left edge, or right after a clause join, a linker or the stand-in that
 *   points to the sentence, and a hook right after such a hook).
 * - `clause`: an in-clause hook between two phrases in the same role (two recipients, for a plain `/b/`).
 * - `extraNoun`: a hook + a `bl-` landmark that adds a landmark to the clause or to the noun on its left.
 * - `genitive`: the genitive hook (the discourse hook word of the job `rewordOpen`) + a `bl-` landmark that belongs to
 *   the noun on its left (used-by).
 * - `stray`: the genitive hook + a `bl-` landmark with no noun on its left; enforce rejects it.
 * - `plainLandmark`: an in-clause hook + a plain `/b/` with no recipient `/b/` before it; enforce rejects it, since a
 *   landmark is spelled `bl-` and a plain `/b/` is only the recipient (hooks.md#extra-noun).
 * - `span`: a hook between two same-kind endpoints.
 * - `resume`: a resume hook (`-r`) that points back.
 * - `zone`: `uom` + a `/th/` stance it holds as the opposing zone (contrary-to.md#contrary-to-stance).
 */
import { visitResult, visitUnit, vpUnitLists } from "./ast-walk.js";
import { assertNever } from "../assert.js";
import { type NextUnit, type OpeningPosition, openingAt, unitPartnerFound } from "./enforce-rows.js";
import { markHookHosts } from "./hook-host.js";
import { topicEffect } from "./linkers.js";
import { writtenMarkerJob } from "../forms/number-marker.js";
import { isMemberJob, type MemberJob } from "../forms/set-jobs.js";
import type { ClassifyTables } from "./classify.js";
import type { BodyClause, LexWord, ParseResult, Pos, Unit } from "./types.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { hookParts, spanJobOfColumn } from "../forms/hook-members.js";

/** Every hook job, in the order of the list above (a run-time list, for the grammar sets). */
export const HOOK_JOBS = ["discourse", "clause", "extraNoun", "genitive", "stray", "plainLandmark", "span", "resume", "zone"] as const;
/** One hook job (`HOOK_JOBS`), as listed in this file's header. */
export type HookJob = (typeof HOOK_JOBS)[number];

/** A range end's kind by its number marker's job (`parser.SPAN_ENDPOINT_KIND`); the `+-` margin ends no range. */
const SPAN_ENDPOINT_KIND: Readonly<Record<MemberJob<"parser.SPAN_ENDPOINT_KIND">, string>> = {
  plus: "scalar",
  minus: "scalar",
  rank: "rank",
  rankFromEnd: "rank",
  label: "label",
  labelRank: "label",
  negativeLabel: "label",
};

/**
 * Range end kind (ranges.md#ranges): an amount (scalar), a rank, or a label / time, from the number's
 * marker, with or without digits. ±∞ is an amount and first / last place a rank. A non-number has no kind.
 */
export function spanEndpointKind(word: LexWord | undefined): string | undefined {
  const job = word?.family.kind === "number" ? writtenMarkerJob(word.family.stem.marker) : undefined;
  return isMemberJob("parser.SPAN_ENDPOINT_KIND", job) ? SPAN_ENDPOINT_KIND[job] : undefined;
}

/** Range hook (ranges.md#ranges): a stacked `oe` / `ue` / `ua` / `uo` / `ao` hook between two phrases of one role. */
function isSpanHook(word: LexWord): boolean {
  return word.family.kind === "hook" && spanJobOfColumn(hookParts(word.family.members).column) !== undefined;
}

/**
 * The role a clause unit fills: a noun phrase's slot, whatever words follow its noun (`zuvayal gelazem`), a verb phrase,
 * or its first word's letter; none for a hook, an island, a linker or a clause.
 */
export function phraseRole(unit: Unit | undefined): Pos | undefined {
  if (!unit || unit.kind === "hook" || unit.kind === "clauseCoord" || unit.kind === "island" || unit.kind === "linker") return undefined;
  if (unit.kind === "np") return unit.coord.level;
  if (unit.kind === "vp") return ROLE.verb;
  return unitWords(unit).find((w) => w.pos !== ROLE.nextDescriber)?.pos;
}

/** Whether the phrases on a hook's two sides fill one role (hooks.md#closed-open). */
export function sameRolePhrases(before: Unit | undefined, after: Unit | undefined): boolean {
  const role = phraseRole(before);
  return role !== undefined && role === phraseRole(after);
}

/** Two number ends of a range on different lines (an amount and a rank): no reading (ranges.md#ranges). */
export function mixedSpanEnds(prev: LexWord | undefined, next: LexWord | undefined): boolean {
  const a = spanEndpointKind(prev);
  const b = spanEndpointKind(next);
  return a !== undefined && b !== undefined && a !== b;
}


function unitWords(unit: Unit | undefined): LexWord[] {
  const words: LexWord[] = [];
  if (unit) visitUnit(unit, { word: (w) => words.push(w) });
  return words;
}

function isBNoun(unit: Unit | undefined): boolean {
  return unit?.kind === "np" && unit.coord.level === ROLE.extraNoun;
}

/** A `bl-` phrase: a hook's landmark. A plain `/b/` phrase is only the recipient (hooks.md#extra-noun). */
export function isLandmark(unit: Unit | undefined): boolean {
  if (unit?.kind !== "np" || unit.coord.level !== ROLE.extraNoun) return false;
  // A blank (`el blar`, `ul blarl`) is the part's join word.
  return unit.coord.parts.some((part) => part.join?.bl || part.items.some((item) => item.kind === "package" && item.package.head.bl));
}

/** The genitive hook + a landmark belongs to the noun phrase on its left, a recipient included (social-ties.md#genitive). */
function hasGenitiveHost(units: Unit[], index: number, afterTopic: boolean): boolean {
  const prev = units[index - 1];
  if (!prev) return afterTopic && index === 0;
  switch (prev.kind) {
    case ROLE.adverb:
      return Boolean(prev.unit.hosted);
    case "np":
    case "predicate":
    case "adjectiveCoord":
    case "writingSpan":
    case "island":
      return true;
    case "vp":
    case "linker":
    case "hook":
    case "clauseCoord":
      return false;
    default:
      return assertNever(prev, "unit");
  }
}

/** A hook word's member of `parser.HOOK_EXTRA_NOUN` (hook-members.ts); undefined on any other word. */
function extraNounMember(word: LexWord): MemberJob<"parser.HOOK_EXTRA_NOUN"> | undefined {
  return word.family.kind === "hook" ? word.family.members.extraNoun : undefined;
}

/** The *to* hooks that close a *from … to* unit (`closesFromTo`), on **-l** and **-m**. */
const FROM_TO_ENDS: ReadonlySet<MemberJob<"parser.HOOK_EXTRA_NOUN">> = new Set(["toward", "inTheDirectionOf"] as const);
/** The *from* hooks that open a *from … to* unit (`closesFromTo`), on **-l** and **-m**. */
const FROM_TO_STARTS: ReadonlySet<MemberJob<"parser.HOOK_EXTRA_NOUN">> = new Set(["from", "awayFrom"] as const);

/**
 * `oel` + `/b/` right after an `ul` extra noun closes one *from … to* unit, not a range (digit-strings.md#time):
 * `ul b_9 oel b_17`. Plain and loose endings only; the `ul` pair must stand on the clause, not on a landmark.
 */
function closesFromTo(units: Unit[], index: number): boolean {
  const unit = units[index];
  const from = units[index - 2];
  if (unit?.kind !== "hook" || from?.kind !== "hook" || !isBNoun(units[index - 1]) || !isBNoun(units[index + 1])) return false;
  const plain = (w: LexWord) => w.ending === ENDING.concrete || w.ending === ENDING.abstract;
  const end = extraNounMember(unit.word);
  const start = extraNounMember(from.word);
  return end !== undefined && FROM_TO_ENDS.has(end) && plain(unit.word) && start !== undefined && FROM_TO_STARTS.has(start) && plain(from.word) && from.job === "extraNoun" && !from.onLeft;
}

/** A unit as a partner on the next unit reads it (`unitPartnerFound`): a noun phrase's level, and whether it is a landmark. */
export function nextUnit(unit: Unit | undefined): NextUnit | undefined {
  return unit && { role: unit.kind === "np" ? unit.coord.level : undefined, bl: isLandmark(unit) };
}

/**
 * The job of a hook on a list item's noun, with its `/b/` after it (sentence-build.ts rides the pair on the item): a
 * resume hook (-r) + landmark keeps the job `resume`, as in a unit list (`hookJob`), so the row `hookResumeNoun`
 * rejects it there too; any other hook pair inside a noun is extra-noun (`hookJobsByPosition`).
 */
export function itemHookJob(word: LexWord): HookJob {
  return word.ending === ENDING.resume ? "resume" : "extraNoun";
}

/**
 * Whether the hook at `index` opens its clause at `position`, as the row `sentence.hookUnit.Hook` says (`openingAt`):
 * its `at` names the position, its condition there holds of the unit after the hook (after a linker or a stand-in, a hook
 * + landmark keeps the job it has at the front of a sentence), and the hook starts the list or follows an opening hook with the
 * job `discourse`, within the run's bound.
 */
function opensAt(units: Unit[], index: number, position: OpeningPosition | undefined): boolean {
  const opening = position && openingAt(position);
  if (!opening) return false;
  const { when, max } = opening;
  if (when) {
    const found = unitPartnerFound(when, nextUnit(units[index + 1]));
    if (when.need === "required" ? !found : found) return false;
  }
  if (max !== undefined && index >= max) return false;
  const prev = units[index - 1];
  return index === 0 || (prev?.kind === "hook" && prev.job === "discourse");
}

/**
 * Whether a word is the genitive hook (social-ties.md#genitive): the discourse hook word of the job `rewordOpen`, which
 * before a `bl-` landmark is the noun's owner.
 */
export function isGenitiveHookWord(word: LexWord): boolean {
  return word.family.kind === "hook" && word.family.members.discourseHook === "rewordOpen";
}

/**
 * A hook's job, from what is on its right and on its left (hooks.md#extra-noun): a `bl-` landmark on the right makes a
 * landmark pair, on the clause or on the noun on its left (`assignHookJobs` sets `onLeft`); a same-role phrase on each
 * side a between-pair; an edge or a clause join on the left glue. `afterTopic`: this clause opens right after a topic
 * word, which is the noun a first hook describes (topic.md#topic).
 */
export function hookJob(units: Unit[], index: number, afterJoin: boolean, afterTopic: boolean): HookJob {
  const unit = units[index];
  if (unit?.kind !== "hook") return "clause";
  if (unit.zone) return "zone";
  const { word } = unit;
  const prevWord = unitWords(units[index - 1]).filter((w) => w.pos !== ROLE.nextDescriber).at(-1);
  const nextWord = unitWords(units[index + 1])[0];
  const landmark = isLandmark(units[index + 1]);

  if (landmark && isGenitiveHookWord(word)) {
    if (hasGenitiveHost(units, index, afterTopic)) return "genitive";
    // A bare genitive hook + landmark with nothing else is a citation of the form (*my*), like a lone join word.
    return units.length === 2 && index === 0 ? "extraNoun" : "stray";
  }
  // A hook + landmark right after a landmark always describes that landmark, never a range (extra-noun-hooks.md).
  const sameRole = sameRolePhrases(units[index - 1], units[index + 1]) || (prevWord !== undefined && prevWord.pos === nextWord?.pos);
  if (!landmark && !afterJoin && sameRole && isSpanHook(word)) return "span";
  // A resume hook (-r) takes no landmark: mid-clause it points back to the landmark (hooks.md § point back). Right after a
  // clause join, a resume hook + landmark keeps the job it has at the front, so the row `hookResumeNoun` rejects it there too.
  if (word.ending === ENDING.resume && (!afterJoin || landmark)) return "resume";
  if (landmark) return "extraNoun";
  if (afterJoin) return "discourse";
  // A plain `/b/` after an in-clause hook is a recipient, so a recipient `/b/` must stand before the hook too.
  const recipientBefore = isBNoun(units[index - 1]) && !isLandmark(units[index - 1]);
  return isBNoun(units[index + 1]) && !recipientBefore ? "plainLandmark" : "clause";
}

/**
 * Give every in-clause hook unit its job. A hook right after a clause join, a linker or a stand-in (`darl`, `blarl`,
 * `varn`) opens that clause (discourse glue), and so does a hook right after that one, as at the front
 * (discourse-hooks.md#discourse-placements).
 */
export function assignHookJobs(result: ParseResult, tables: ClassifyTables): void {
  const afterJoin = new WeakSet<object>();
  const afterLinker = new WeakSet<object>();
  const afterStandIn = new WeakSet<object>();
  const afterTopic = new WeakMap<object, BodyClause>();
  // Clauses after a topic word whose last adjective has a landmark of its own (`xodozel gewem blazozon el blohahal …`).
  const afterLandmark = new WeakSet<object>();
  const assign = (units: Unit[], position: OpeningPosition | undefined, topic: BodyClause | undefined, clauseAfterLandmark = false): void => {
    units.forEach((unit, index) => {
      if (unit.kind !== "hook") return;
      if (closesFromTo(units, index)) {
        unit.job = "extraNoun";
        unit.fromTo = true;
        return;
      }
      const opens = opensAt(units, index, position);
      if (opens && position) unit.opening = position;
      else delete unit.opening;
      unit.job = hookJob(units, index, opens, index === 0 && topic !== undefined);
      // A genitive, or an extra-noun hook right after a landmark `/b/`, describes what is on its left.
      const prevPos = index === 0 && clauseAfterLandmark ? ROLE.extraNoun : unitWords(units[index - 1]).filter((w) => w.pos !== ROLE.nextDescriber).at(-1)?.pos;
      if (unit.job === "genitive" || (unit.job === "extraNoun" && prevPos === ROLE.extraNoun)) unit.onLeft = true;
      else delete unit.onLeft;
    });
    markHookHosts(units, topic);
  };
  visitResult(result, {
    enter(node) {
      if (node.kind === "body" && (node.body.linker && ["introduce", "return"].includes(topicEffect(node.body.linker, tables.inventory)))) {
        afterTopic.set(node.body.clause, node.body);
        if (node.body.topicAdjs?.adjs.at(-1)?.hosted) afterLandmark.add(node.body.clause);
      }
      if (node.kind === "body" && node.body.linker) afterLinker.add(node.body.clause);
      if (node.kind === "clauseCoord") {
        node.coord.links.forEach((link, i) => {
          if (link.clause && (node.coord.first || i > 0)) afterJoin.add(link.clause);
        });
      }
      if (node.kind === "clause") {
        const { clause } = node;
        if (clause.dependent) afterStandIn.add(clause.dependent.clause);
        // A clause join wins over a linker.
        const position = afterJoin.has(clause) ? "afterJoin" : afterLinker.has(clause) ? "afterLinker" : afterStandIn.has(clause) ? "afterStandIn" : undefined;
        // The first clause of a clause join stands where the join does (`xahom al A xam B`, `varn al A xam B`).
        const [unit] = clause.units;
        if (unit?.kind === "clauseCoord" && unit.coord.first && position) (position === "afterStandIn" ? afterStandIn : position === "afterLinker" ? afterLinker : afterJoin).add(unit.coord.first);
        assign(clause.units, position, afterTopic.get(clause), afterLandmark.has(clause));
      }
      if (node.kind === "island") assign(node.island.units, undefined, undefined);
      if (node.kind === "vp") for (const units of vpUnitLists(node.coord)) assign(units, undefined, undefined);
    },
  });
}

/** Hook words' jobs by word position, for the morph gloss: left-edge hooks are discourse glue, unit hooks carry `job`, a hook pair inside a noun is extra-noun. */
export function hookJobsByPosition(result: ParseResult): Map<number, HookJob> {
  const jobs = new Map<number, HookJob>();
  visitResult(result, {
    enter(node) {
      if (node.kind === "utterance") {
        for (const hook of [node.utterance.left.hook, ...(node.utterance.left.moreHooks ?? [])]) if (hook?.at !== undefined) jobs.set(hook.at, "discourse");
      }
      if (node.kind === "clause") {
        for (const unit of node.clause.units) if (unit.kind === "hook" && unit.word.at !== undefined && unit.job) jobs.set(unit.word.at, unit.job);
      }
      const lists = node.kind === "island" ? [node.island.units] : node.kind === "vp" ? vpUnitLists(node.coord) : [];
      for (const units of lists) {
        for (const unit of units) if (unit.kind === "hook" && unit.word.at !== undefined && unit.job) jobs.set(unit.word.at, unit.job);
      }
      if (node.kind === "adjectivePackage" && node.pkg.word.family.kind === "hook" && node.pkg.word.at !== undefined) jobs.set(node.pkg.word.at, "extraNoun");
    },
  });
  return jobs;
}
