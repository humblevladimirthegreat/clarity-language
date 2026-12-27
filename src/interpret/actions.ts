/**
 * Action descriptions: what a verb needs, gives and yields, written in Ageben and read into records (decision 4 of
 * the shared-interpretation story). One convention for every part, a const below with a grammar anchor per row:
 *
 * - call: a rehearsed scenario (`theyul`, the scenario kind) whose placeholder tags stand for the roles (`zwal` A the
 *   doer, `dwol` O the thing acted on, `bwel` E the one it goes to); a kind noun a tag names is the kind that role takes.
 * - needs: the act, then an only-if hinge (`thebem blarl` + the condition); a need that holds only in some cases has an
 *   if hinge (`thohem blarl`) on the condition.
 * - gives: the result, then CAUSE right before an if hinge (`thewom thohem blarl` + the act); a result that comes about
 *   only in some cases has one more if hinge on the act.
 * - yields: a fill question (`yel` + a blank), the question kind: what the act tells the doer. Its verb need not be the
 *   call's, and *where is O?* (`yel zwol el blar`) has none.
 * - how: a result as in gives, whose cause is the steps that bring it about: one act, or acts joined as the evaluator
 *   runs them. Several entries for one task are other ways to do it.
 * - rule: a result as in gives, whose cause is how things are and no act: what follows whatever was done. It names no
 *   act, so its label's name is free, and two tags of one rule stand for two things.
 *
 * A description text is a list of entries: a label line `@ <verb>.<part>[-<what>]`, one Ageben line, and an optional
 * `= <English>` line; `#` lines are comments. A part the convention does not cover comes back in the record's `gaps`,
 * never guessed. Reads only readings, their frames' values and hosted clauses, and `statementKind`; never the parse
 * tree (interpreter.md#reader-rules). Browser-safe: the caller passes the tables.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { reached, shape, stepVerb, type JoinRun, type Shape } from "./evaluate.js";
import { statementKind } from "./kinds.js";
import { readText } from "./read.js";
import { ANY_HOST, commandBeyond } from "./run.js";
import { throughAntecedent } from "./steps.js";
import { isExistenceVerb } from "./translate-helpers.js";
import type { Detail, Frame, Reading, Term } from "./types.js";
import { hedgedFrames } from "./value.js";
import { CLAIM_ROLES, type ClaimRole } from "./claim-roles.js";
import { isMemberJob, memberText } from "../forms/set-jobs.js";
import { SERIES, VOWEL } from "../grammar/jobs.generated.js";

export type ActionPart = "call" | "needs" | "gives" | "yields" | "how" | "rule";

/** A placeholder tag's vowel, by its job in the vowel series: `open` the doer (A), `back` the thing acted on (O), `front` the one it goes to (E), `close` one more thing (U). */
export type ActionTag = typeof VOWEL.open | typeof VOWEL.back | typeof VOWEL.front | typeof VOWEL.close;

/** One labelled line of a description text, read. */
export type ActionEntry = {
  /** The label line after its `@` (`find.needs-known`). */
  label: string;
  /** The label's verb name, before the dot (`see`). */
  name: string;
  /** The label's part, after the dot and before any dash; a part the convention does not name is a gap. */
  part: string;
  /** The label's tail after the dash (`known` in `find.needs-known`). */
  what?: string;
  /** The entry's Ageben line, its lines joined with a space. */
  text: string;
  /** The `=` line's English, when the entry has one. */
  english?: string;
  /** The line's one reading; absent when the line reads as no sentence or as several (a gap). */
  reading?: Reading;
};

/** Where a role sits in the call: a role letter of the claim, or a detail's hosted word (`oel bwel`). */
export type RolePlace = { role: ClaimRole } | { detail: string; values: Record<string, string> };

/** A role of the call: where it sits, the tag that stands for it, and the kind it takes (a kind noun's root). */
export type ActionRole = { place: RolePlace; tag?: ActionTag; kind?: string; term: Term };

export type ActionCall = { entry: ActionEntry; reading: Reading; roles: ActionRole[] };

/**
 * A need: the condition the act cannot happen without (the only-if hinge's clause). `when` is the case it holds in, its
 * clauses all together, where an if hinge sits on the condition or on the act (`find.needs-known`: A knows O, when O is
 * hidden). A tag of the case that the act does not have stands for each thing the case fits.
 */
export type ActionNeed = { entry: ActionEntry; reading: Reading; condition: Reading; when?: Reading[] };

/**
 * A result: `result` is the description's own reading, whose claim the act makes hold; `act` the if hinge's clause. `when`
 * is the case it comes about in, as things are before the act, where a further if hinge sits on the act.
 */
export type ActionGive = { entry: ActionEntry; result: Reading; act: Reading; when?: Reading[] };

/** A fill question the act answers for the doer, with its blanks. */
export type ActionYield = { entry: ActionEntry; question: Reading; blanks: Term[] };

/** One step of a method: an act, with its verb's root and its roles. `prohibition`: a step not to take (*and then not*). */
export type HowStep = { kind: "step"; reading: Reading; verb: string; prohibition: boolean; roles: ActionRole[] };

/** The steps of a method, grouped as the evaluator's joins group them ({@link shape}). A step under a condition is taken only when it holds. */
export type HowSteps =
  | HowStep
  | { kind: "condition"; sense: string; condition: Reading; yes: HowSteps }
  | { kind: "join"; run: JoinRun; members: HowSteps[] };

/** One way to do a task: `result` is the description's own reading, whose claim the steps make hold. */
export type ActionHow = { entry: ActionEntry; result: Reading; steps: HowSteps };

/** What follows from how things are: `result` is the description's own reading, whose claim each of `when` together makes hold. */
export type ActionRule = { entry: ActionEntry; result: Reading; when: Reading[] };

/** A part the convention does not cover, named, with the entry it came from where there is one. */
export type ActionGap = { part: string; why: string; entry?: ActionEntry };

/** One verb's action description: every entry under its name, read into its parts, with the gaps the convention leaves. */
export type ActionRecord = {
  /** The labels' verb name (`see`). */
  name: string;
  /** The verb root, from the calls' claim verb (`ayebe` for `vayebel`); absent when no call names one, or two calls name two, each a gap. */
  verb?: string;
  /** Every role the calls give, by place and tag; one row per role across the call shapes. */
  roles: ActionRole[];
  /** The `call` entries: rehearsed scenarios whose tags stand for the roles. */
  calls: ActionCall[];
  /** The `needs` entries: conditions the act cannot happen without. */
  needs: ActionNeed[];
  /** The `gives` entries: results the act makes hold. */
  gives: ActionGive[];
  /** The `yields` entries: fill questions the act answers for the doer. */
  yields: ActionYield[];
  /** The `how` entries: the ways to do the task, in the text's order, none better than another. */
  hows: ActionHow[];
  /** The `rule` entries, whose record has no other part. */
  rules: ActionRule[];
  /** Every entry or part the convention does not cover, with why; a record with gaps is never guessed at. */
  gaps: ActionGap[];
};

/** One row of the convention: what makes a reading a description's part, and where the grammar states it. */
export type ActionPartRow = { part: ActionPart; anchors: readonly string[]; why: string };

const ONLY_IF = "only-if";
const IF = "if";
const HINGE = "overlay:clause_hinge:stance";
const CAUSE = "overlay:cause:stance";

export const ACTION_PARTS: readonly ActionPartRow[] = [
  {
    part: "call",
    anchors: ["notional.md#follow-up-endings-notional", "tag-pronouns.md#naming-with-a-tag"],
    why: "`theyul` rehearses a possible scene (the scenario kind); a tag names the word right before it, so a kind noun before a tag is the kind that role takes.",
  },
  {
    part: "needs",
    anchors: ["causation.md#only-if", "causation.md#if"],
    why: "`thebem blarl` + the next clause: the outcome cannot hold without the condition, and the condition is not claimed; an if hinge on it says when the need holds.",
  },
  {
    part: "gives",
    anchors: ["cause.md#mechanism", "causation.md#if"],
    why: "`thewom` right before `thohem blarl`: the act after the hinge is what makes the result hold, and is not claimed to happen.",
  },
  {
    part: "yields",
    anchors: ["questions.md#question", "fill-ask-roles.md#fill-ask-arity"],
    why: "`yel` with a blank asks to fill that place: what the act tells the doer.",
  },
  {
    part: "how",
    anchors: ["cause.md#mechanism", "causation.md#if", "clause-sequence.md#clause-sequence", "scope-islands.md#scope-islands"],
    why: "`thewom` right before `thohem blarl`, as in a result: the acts after the hinge, joined by a clause sequence word and grouped by braces, are the steps that make the result hold.",
  },
  {
    part: "rule",
    anchors: ["cause.md#mechanism", "causation.md#if", "clause-sequence.md#clause-sequence"],
    why: "`thewom` right before `thohem blarl`, as in a result, with a state after the hinge: how things are makes the result hold, whatever act brought it about.",
  },
] as const;

const PARTS = new Set<string>(ACTION_PARTS.map((row) => row.part));

/** The clause a frame hosts or embeds: a hinge's `blarl` clause, or its content. */
function clauseOf(frame: Frame): Reading | undefined {
  if (frame.hosted?.kind === "clause") return frame.hosted.reading;
  return frame.content?.length === 1 ? frame.content[0] : undefined;
}

/** A clause alone, or each of an *and* list of them; undefined when they are joined another way. */
export function together(clause: Reading | undefined): Reading[] | undefined {
  const clauses = clause?.claim.clauses;
  if (!clauses) return clause && [clause];
  const all = clauses.kind === "list" && clauses.values["series"] === SERIES.and ? clauses.members.flatMap((m) => (m.kind === "clause" ? [m.reading] : [])) : [];
  return all.length ? all : undefined;
}

const hinge = (reading: Reading, gloss: string): Frame | undefined =>
  reading.frames.find((frame) => frame.key === HINGE && frame.values["gloss"] === gloss);

/** The placeholder tag a term is, or resumes. */
export function tagAt(term: Term): ActionTag | undefined {
  const own = (t: Term): string | undefined => (t.kind === "pronoun" ? t.values?.["tag"] : undefined);
  return (own(term) ?? own(throughAntecedent(term))) as ActionTag | undefined;
}

/** The tags a clause names, each once. */
export const tagsIn = ({ claim }: Reading): ActionTag[] => [...new Set([...CLAIM_ROLES.flatMap((role) => claim.roles[role] ?? []), ...claim.details.flatMap((d) => d.hosted ?? [])].flatMap((t) => tagAt(t) ?? []))];

/** What stands for each tag. */
export type Tagged<T> = Partial<Record<ActionTag, T>>;

/** Each way a case comes about: `tags`, with each tag that they leave open filled from `all`, where every clause holds. Without a case there is one way. */
export function waysOf<T>(when: readonly Reading[] = [], tags: Tagged<T>, all: readonly T[], holds: (clause: Reading, tags: Tagged<T>) => boolean): Tagged<T>[] {
  return when.reduce<Tagged<T>[]>((ways, clause) => {
    const filled = tagsIn(clause).reduce((some, tag) => some.flatMap((way) => (way[tag] === undefined ? all.map((one) => ({ ...way, [tag]: one })) : [way])), ways);
    return filled.filter((way) => holds(clause, way));
  }, [tags]);
}

const verbRoot = (reading: Reading): string | undefined =>
  reading.claim.verb?.kind === "thing" ? reading.claim.verb.root : undefined;

/** The claim's places in text order of kind: the role letters, then each detail with a hosted word. */
export function places(reading: Reading): { place: RolePlace; term: Term }[] {
  const out: { place: RolePlace; term: Term }[] = [];
  for (const role of CLAIM_ROLES) {
    const term = reading.claim.roles[role];
    if (term) out.push({ place: { role }, term });
  }
  for (const detail of reading.claim.details as Detail[])
    if (detail.hosted) out.push({ place: { detail: detail.key, values: detail.values }, term: detail.hosted });
  return out;
}

const isTag = (value: string | undefined): value is ActionTag => value === VOWEL.open || value === VOWEL.back || value === VOWEL.front || value === VOWEL.close;

/** A tag's vowels as a gap's text shows them. */
const tagText = (tag: string | undefined): string => (isMemberJob("form.vowelSeries", tag) ? memberText("form.vowelSeries", tag) : String(tag));

const detailKey = (place: Exclude<RolePlace, { role: unknown }>): string =>
  `${place.detail}:${Object.entries(place.values).map(([k, v]) => `${k}=${v}`).join(",")}`;

/** What two calls' roles are compared by: the role's job, or the detail with its values. */
const placeKey = (place: RolePlace): string => ("role" in place ? place.role : detailKey(place));

/** A place as a gap's text shows it: a role by its letter. */
const placeText = (place: RolePlace): string => ("role" in place ? memberText("form.roleLetter", place.role) : detailKey(place));

/** The terms anywhere on the claim a blank can stand in: roles, predicate, and details' hosted words. */
function blanksOf(reading: Reading): Term[] {
  const terms = [...Object.values(reading.claim.roles), ...reading.claim.predicate, ...reading.claim.details.map((d) => d.hosted)];
  return terms.filter((term): term is Term => term?.kind === "blank");
}

const tagLinksOf = (reading: Reading) => reading.links.filter((link) => link.kind === "tag");

/** An act's roles, each with the tag that stands for it and the kind it takes. */
function rolesOf(reading: Reading, part: ActionPart, entry: ActionEntry, gaps: ActionGap[]): ActionRole[] {
  const tagLinks = tagLinksOf(reading);
  return places(reading).map(({ place, term }) => {
    const own = term.kind === "pronoun" ? term.values?.["tag"] : undefined;
    const linked = tagLinks.find((link) => link.tagged === term)?.values?.["tag"];
    const tag = own ?? linked;
    const role: ActionRole = { place, term };
    if (isTag(tag)) role.tag = tag;
    else if (tag !== undefined) gaps.push({ part, why: `the tag \`${tagText(tag)}\` is not A, O, E or U`, entry });
    if (term.kind === "thing" && !term.named) role.kind = term.root;
    return role;
  });
}

/** The roles of a line's own claim: of a method's result, say, which its record keeps as a reading alone. */
export const rolesIn = (entry: ActionEntry, reading: Reading): ActionRole[] => rolesOf(reading, "how", entry, []);

function readCall(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionCall | undefined {
  if (!statementKind(reading).includes("scenario")) {
    gaps.push({ part: "call", why: "a call is a rehearsed scenario (`theyul`)", entry });
    return undefined;
  }
  const roles = rolesOf(reading, "call", entry, gaps);
  for (const link of tagLinksOf(reading))
    if (!roles.some((role) => role.term === link.tagged))
      gaps.push({ part: "call", why: `the tag \`${tagText(link.values?.["tag"])}\` names no place of the claim`, entry });
  return { entry, reading, roles };
}

function readNeed(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionNeed | undefined {
  const onlyIf = hinge(reading, ONLY_IF);
  const condition = onlyIf && clauseOf(onlyIf);
  if (!condition) {
    gaps.push({ part: "needs", why: "a need is the act with an only-if hinge on a clause (`thebem blarl`)", entry });
    return undefined;
  }
  const ifFrame = hinge(condition, IF) ?? hinge(reading, IF);
  const need: ActionNeed = { entry, reading, condition };
  if (ifFrame) {
    const when = together(clauseOf(ifFrame));
    if (when) need.when = when;
    else gaps.push({ part: "needs", why: "the if hinge on the need hosts no clause, nor clauses joined by *and*", entry });
  }
  return need;
}

/** What makes a result hold: the clause that CAUSE and the if hinge after it share. */
function causeOf(reading: Reading): Reading | undefined {
  const cause = reading.frames.find((frame) => frame.key === CAUSE);
  const ifFrame = hinge(reading, IF);
  const act = ifFrame && clauseOf(ifFrame);
  return cause && act && clauseOf(cause) === act ? act : undefined;
}

function readGive(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionGive | undefined {
  const act = causeOf(reading);
  if (!act) {
    gaps.push({ part: "gives", why: "a result is CAUSE right before an if hinge on the act (`thewom thohem blarl`)", entry });
    return undefined;
  }
  const ifFrame = hinge(act, IF);
  if (!ifFrame) return { entry, result: reading, act };
  const when = together(clauseOf(ifFrame));
  if (when) return { entry, result: reading, act, when };
  gaps.push({ part: "gives", why: "the case a result comes about in is one clause, or clauses joined by *and*", entry });
  return undefined;
}

function readYield(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionYield | undefined {
  const blanks = blanksOf(reading);
  if (!statementKind(reading).includes("question") || blanks.length === 0) {
    gaps.push({ part: "yields", why: "a yield is a fill question (`yel` + a blank)", entry });
    return undefined;
  }
  return { entry, question: reading, blanks };
}

/** Why a clause is no step of a method: it is no act, or it holds something that no run of an act can do. */
function noStep(reading: Reading): string | undefined {
  const { verb, clauses } = reading.claim;
  if (clauses) return "its acts are joined by a word that no run follows; use *and then*, *and then not*, *failing that*, or *and* for either order";
  if (!stepVerb(reading)) return verb?.kind === "list" ? "it is no act to do; a step not to take comes after another one, joined by *and then not*" : "it says what something is or where it is, and a step is an act";
  if (isExistenceVerb(verb)) return "it says that something exists, and a step is an act";
  const beyond = commandBeyond(reading, "command", ANY_HOST, false).filter(({ kind, frame }) => kind !== "detail" && !(frame && reached(frame)));
  const held = [...reading.unread.map((u) => u.construction), ...hedgedFrames(reading).map(({ frame }) => frame.construction), ...beyond.map((part) => part.name)];
  return held.length ? `it holds something that no run of an act can do (${held.join(", ")})` : undefined;
}

function readHow(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionHow | undefined {
  const cause = causeOf(reading);
  if (!cause) {
    gaps.push({ part: "how", why: "a method is CAUSE right before an if hinge on its steps (`thewom thohem blarl`)", entry });
    return undefined;
  }
  const wrong: ActionGap[] = [];
  let at = 0;
  const steps = (s: Shape): HowSteps => {
    if (s.kind === "condition") return { kind: "condition", sense: s.hinge.sense, condition: s.condition, yes: steps(s.yes) };
    if (s.kind === "join") return { kind: "join", run: s.run, members: s.members.map(steps) };
    if (s.kind === "each") return steps(s.body);
    at++;
    const why = noStep(s.reading);
    if (why) wrong.push({ part: "how", why: `step ${at}: ${why}`, entry });
    return { kind: "step", reading: s.reading, verb: s.verb, prohibition: s.prohibition, roles: rolesOf(s.reading, "how", entry, wrong) };
  };
  const tree = steps(shape(cause, []));
  gaps.push(...wrong);
  return wrong.length ? undefined : { entry, result: reading, steps: tree };
}

/** Each step of a method, in text order. */
export function stepsOf(steps: HowSteps): HowStep[] {
  if (steps.kind === "step") return [steps];
  return steps.kind === "condition" ? stepsOf(steps.yes) : steps.members.flatMap(stepsOf);
}

/** Whether a clause says how things are: where something is, what it is, or that someone has a thing in hand or knows it, plainly or denied. */
const plainClause = (reading: Reading): boolean => !reading.claim.clauses && reading.frames.every((f) => f.key === "joinSeries:not" || f.key === "slot:newMember");

function readRule(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionRule | undefined {
  const cause = causeOf(reading);
  if (!cause) {
    gaps.push({ part: "rule", why: "a rule is CAUSE right before an if hinge on how things are (`thewom thohem blarl`)", entry });
    return undefined;
  }
  const when = together(cause);
  if (!when?.every(plainClause)) {
    gaps.push({ part: "rule", why: "a rule's cause is one plain clause, or plain clauses joined by *and*", entry });
    return undefined;
  }
  return { entry, result: reading, when };
}

/** The entries of a description text, each read; a line outside the format is a gap with no entry. */
function readEntries(text: string, tables: ClassifyTables, stray: string[]): ActionEntry[] {
  const entries: ActionEntry[] = [];
  let open: { label: string; lines: string[]; english?: string } | undefined;
  const close = (): void => {
    if (!open) return;
    const [verbPart = "", ...rest] = open.label.split(".");
    const dot = rest.join(".");
    const dash = dot.indexOf("-");
    const entry: ActionEntry = {
      label: open.label,
      name: verbPart,
      part: dash < 0 ? dot : dot.slice(0, dash),
      text: open.lines.join(" "),
    };
    if (dash >= 0) entry.what = dot.slice(dash + 1);
    if (open.english !== undefined) entry.english = open.english;
    if (entry.text) {
      const readings = readText(entry.text, tables);
      const [only] = readings;
      if (readings.length === 1 && only) entry.reading = only;
    }
    entries.push(entry);
    open = undefined;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("#")) continue;
    if (line === "") close();
    else if (line.startsWith("@")) {
      close();
      open = { label: line.slice(1).trim(), lines: [] };
    } else if (!open) stray.push(line);
    else if (line.startsWith("=")) open.english = line.slice(1).trim();
    else open.lines.push(line);
  }
  close();
  return entries;
}

const READERS: Record<ActionPart, (entry: ActionEntry, reading: Reading, gaps: ActionGap[]) => object | undefined> = {
  call: readCall,
  needs: readNeed,
  gives: readGive,
  yields: readYield,
  how: readHow,
  rule: readRule,
};

/**
 * Read a description text into one record per described verb, in the order the verbs first appear. Lines outside the
 * entry format come back as gaps on a record named `""`.
 */
export function readActions(text: string, tables: ClassifyTables): ActionRecord[] {
  const stray: string[] = [];
  const entries = readEntries(text, tables, stray);
  const records = new Map<string, ActionRecord>();
  const recordOf = (name: string): ActionRecord => {
    let record = records.get(name);
    if (!record) {
      record = { name, roles: [], calls: [], needs: [], gives: [], yields: [], hows: [], rules: [], gaps: [] };
      records.set(name, record);
    }
    return record;
  };
  if (stray.length > 0) recordOf("").gaps.push(...stray.map((line) => ({ part: "format", why: `a line outside any entry: ${line}` })));
  for (const entry of entries) {
    const record = recordOf(entry.name);
    if (!PARTS.has(entry.part)) {
      record.gaps.push({ part: entry.part, why: `the convention has no such part (${[...PARTS].join(", ")})`, entry });
      continue;
    }
    const reading = entry.reading;
    if (!reading) {
      record.gaps.push({ part: entry.part, why: "the line does not read as one sentence", entry });
      continue;
    }
    if (reading.unread.length > 0) {
      const what = reading.unread.map((unread) => unread.construction).join(", ");
      record.gaps.push({ part: entry.part, why: `the reader could not place ${what}`, entry });
      continue;
    }
    const [hedged] = hedgedFrames(reading);
    if (hedged) {
      record.gaps.push({ part: entry.part, why: `${JSON.stringify(hedged.hedge.words.map((w) => w.raw).join(" "))} takes back part of ${hedged.frame.construction}`, entry });
      continue;
    }
    const read = READERS[entry.part as ActionPart](entry, reading, record.gaps);
    if (!read) continue;
    if (entry.part === "call") record.calls.push(read as ActionCall);
    else if (entry.part === "needs") record.needs.push(read as ActionNeed);
    else if (entry.part === "gives") record.gives.push(read as ActionGive);
    else if (entry.part === "yields") record.yields.push(read as ActionYield);
    else if (entry.part === "how") record.hows.push(read as ActionHow);
    else record.rules.push(read as ActionRule);
  }
  for (const record of records.values()) settle(record);
  return [...records.values()];
}

/** Whether a record holds rules, read or refused, and nothing of an act. */
export const isRules = ({ calls, needs, gives, yields, hows, rules, gaps }: ActionRecord): boolean =>
  !calls.length && !needs.length && !gives.length && !yields.length && !hows.length && (rules.length > 0 || gaps.length > 0) && gaps.every((gap) => gap.part === "rule");

/** Whether every entry of a record says how, read or refused. */
const hasOnlyHows = ({ needs, gives, yields, hows, gaps }: ActionRecord): boolean =>
  !needs.length && !gives.length && !yields.length && (hows.length > 0 || gaps.length > 0) && gaps.every((gap) => gap.part === "how");

/** The record's verb root and roles from its calls, and the act of each need and result checked against that root. */
function settle(record: ActionRecord): void {
  if (record.name === "") return;
  if (isRules(record)) return;
  if (record.rules.length) record.gaps.push({ part: "rule", why: "a rule is no part of an act: give it a name that no act has", entry: record.rules[0]!.entry });
  for (const call of record.calls)
    if (verbRoot(call.reading) === undefined) record.gaps.push({ part: "call", why: "the call has no one verb, by which the act is named", entry: call.entry });
  const roots = new Set(record.calls.flatMap((call) => verbRoot(call.reading) ?? []));
  if (roots.size > 1) record.gaps.push({ part: "call", why: `the calls name different verbs: ${[...roots].join(", ")}` });
  const root = roots.size === 1 ? [...roots][0] : undefined;
  if (root !== undefined) record.verb = root;
  // A task may be known by its result alone; every other part is about a call.
  else if (record.calls.length === 0 && !hasOnlyHows(record)) record.gaps.push({ part: "call", why: "no call: the verb root and the kinds its roles take are unknown" });
  for (const call of record.calls)
    for (const role of call.roles) {
      const same = record.roles.find((seen) => placeKey(seen.place) === placeKey(role.place) && seen.tag === role.tag);
      if (!same) record.roles.push({ ...role });
      else if (role.kind !== undefined && same.kind !== undefined && same.kind !== role.kind)
        record.gaps.push({ part: "call", why: `the calls give the ${placeText(role.place)} role two kinds: ${same.kind}, ${role.kind}`, entry: call.entry });
      else if (same.kind === undefined && role.kind !== undefined) same.kind = role.kind;
    }
  if (record.verb === undefined) return;
  for (const need of record.needs)
    if (verbRoot(need.reading) !== record.verb)
      record.gaps.push({ part: "needs", why: `the need's act is not the call's verb \`${record.verb}\``, entry: need.entry });
  for (const give of record.gives)
    if (verbRoot(give.act) !== record.verb)
      record.gaps.push({ part: "gives", why: `the result's act is not the call's verb \`${record.verb}\``, entry: give.entry });
}
