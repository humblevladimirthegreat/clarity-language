/**
 * Action descriptions: what a verb needs, gives and yields, written in Ageben and read into records (decision 4 of
 * the shared-interpretation story). One convention for every part, a const below with a grammar anchor per row:
 *
 * - call: a rehearsed scenario (`theyul`, the scenario kind) whose placeholder tags stand for the roles (`zwal` A the
 *   doer, `dwol` O the thing acted on, `bwel` E the one it goes to); a kind noun a tag names is the kind that role takes.
 * - needs: the act, then an only-if hinge (`thebem blarl` + the condition); a need that holds only in some cases has an
 *   if hinge (`thohem blarl`) on the condition.
 * - gives: the result, then CAUSE right before an if hinge (`thewom thohem blarl` + the act).
 * - yields: a fill question (`yel` + a blank), the question kind: what the act tells the doer. Its verb need not be the
 *   call's, and *where is O?* (`yel zwol el blar`) has none.
 *
 * A description text is a list of entries: a label line `@ <verb>.<part>[-<what>]`, one Ageben line, and an optional
 * `= <English>` line; `#` lines are comments. A part the convention does not cover comes back in the record's `gaps`,
 * never guessed. Reads only readings, their frames' values and hosted clauses, and `statementKind`; never the parse
 * tree (interpreter.md#reader-rules). Browser-safe: the caller passes the tables.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { statementKind } from "./kinds.js";
import { readText } from "./read.js";
import type { Detail, Frame, Reading, Term } from "./types.js";
import { CLAIM_ROLES, type ClaimRole } from "./claim-roles.js";
import { isMemberJob, memberText } from "../forms/set-jobs.js";
import { VOWEL } from "../grammar/jobs.generated.js";

export type ActionPart = "call" | "needs" | "gives" | "yields";

/** A placeholder tag's vowel, by its job in the vowel series: `open` the doer (A), `back` the thing acted on (O), `front` the one it goes to (E). */
export type ActionTag = typeof VOWEL.open | typeof VOWEL.back | typeof VOWEL.front;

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
 * A need: the condition the act cannot happen without (the only-if hinge's clause). `when` is the case it holds in,
 * where an if hinge sits on the condition or on the act (`find.needs-known`: A knows O, when O is hidden).
 */
export type ActionNeed = { entry: ActionEntry; reading: Reading; condition: Reading; when?: Reading };

/** A result: `result` is the description's own reading, whose claim the act makes hold; `act` the if hinge's clause. */
export type ActionGive = { entry: ActionEntry; result: Reading; act: Reading };

/** A fill question the act answers for the doer, with its blanks. */
export type ActionYield = { entry: ActionEntry; question: Reading; blanks: Term[] };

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
] as const;

const PARTS = new Set<string>(ACTION_PARTS.map((row) => row.part));

/** The clause a frame hosts or embeds: a hinge's `blarl` clause, or its content. */
function clauseOf(frame: Frame): Reading | undefined {
  if (frame.hosted?.kind === "clause") return frame.hosted.reading;
  return frame.content?.length === 1 ? frame.content[0] : undefined;
}

const hinge = (reading: Reading, gloss: string): Frame | undefined =>
  reading.frames.find((frame) => frame.key === HINGE && frame.values["gloss"] === gloss);

const verbRoot = (reading: Reading): string | undefined =>
  reading.claim.verb?.kind === "thing" ? reading.claim.verb.root : undefined;

/** The claim's places in text order of kind: the role letters, then each detail with a hosted word. */
function places(reading: Reading): { place: RolePlace; term: Term }[] {
  const out: { place: RolePlace; term: Term }[] = [];
  for (const role of CLAIM_ROLES) {
    const term = reading.claim.roles[role];
    if (term) out.push({ place: { role }, term });
  }
  for (const detail of reading.claim.details as Detail[])
    if (detail.hosted) out.push({ place: { detail: detail.key, values: detail.values }, term: detail.hosted });
  return out;
}

const isTag = (value: string | undefined): value is ActionTag => value === VOWEL.open || value === VOWEL.back || value === VOWEL.front;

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

function readCall(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionCall | undefined {
  if (!statementKind(reading).includes("scenario")) {
    gaps.push({ part: "call", why: "a call is a rehearsed scenario (`theyul`)", entry });
    return undefined;
  }
  const tagLinks = reading.links.filter((link) => link.kind === "tag");
  const roles: ActionRole[] = places(reading).map(({ place, term }) => {
    const own = term.kind === "pronoun" ? term.values?.["tag"] : undefined;
    const linked = tagLinks.find((link) => link.tagged === term)?.values?.["tag"];
    const tag = own ?? linked;
    const role: ActionRole = { place, term };
    if (isTag(tag)) role.tag = tag;
    else if (tag !== undefined) gaps.push({ part: "call", why: `the tag \`${tagText(tag)}\` is not A, O or E`, entry });
    if (term.kind === "thing" && !term.named) role.kind = term.root;
    return role;
  });
  for (const link of tagLinks)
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
    const when = clauseOf(ifFrame);
    if (when) need.when = when;
    else gaps.push({ part: "needs", why: "the if hinge on the need hosts no clause", entry });
  }
  return need;
}

function readGive(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionGive | undefined {
  const cause = reading.frames.find((frame) => frame.key === CAUSE);
  const ifFrame = hinge(reading, IF);
  const act = ifFrame && clauseOf(ifFrame);
  if (!cause || !act || clauseOf(cause) !== act) {
    gaps.push({ part: "gives", why: "a result is CAUSE right before an if hinge on the act (`thewom thohem blarl`)", entry });
    return undefined;
  }
  return { entry, result: reading, act };
}

function readYield(entry: ActionEntry, reading: Reading, gaps: ActionGap[]): ActionYield | undefined {
  const blanks = blanksOf(reading);
  if (!statementKind(reading).includes("question") || blanks.length === 0) {
    gaps.push({ part: "yields", why: "a yield is a fill question (`yel` + a blank)", entry });
    return undefined;
  }
  return { entry, question: reading, blanks };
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
      record = { name, roles: [], calls: [], needs: [], gives: [], yields: [], gaps: [] };
      records.set(name, record);
    }
    return record;
  };
  if (stray.length > 0) recordOf("").gaps.push(...stray.map((line) => ({ part: "format", why: `a line outside any entry: ${line}` })));
  for (const entry of entries) {
    const record = recordOf(entry.name);
    if (!PARTS.has(entry.part)) {
      record.gaps.push({ part: entry.part, why: "the convention has no such part (call, needs, gives, yields)", entry });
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
    const read = READERS[entry.part as ActionPart](entry, reading, record.gaps);
    if (!read) continue;
    if (entry.part === "call") record.calls.push(read as ActionCall);
    else if (entry.part === "needs") record.needs.push(read as ActionNeed);
    else if (entry.part === "gives") record.gives.push(read as ActionGive);
    else record.yields.push(read as ActionYield);
  }
  for (const record of records.values()) settle(record);
  return [...records.values()];
}

/** The record's verb root and roles from its calls, and the act of each need and result checked against that root. */
function settle(record: ActionRecord): void {
  if (record.name === "") return;
  for (const call of record.calls)
    if (verbRoot(call.reading) === undefined) record.gaps.push({ part: "call", why: "the call has no one verb, by which the act is named", entry: call.entry });
  const roots = new Set(record.calls.flatMap((call) => verbRoot(call.reading) ?? []));
  if (roots.size > 1) record.gaps.push({ part: "call", why: `the calls name different verbs: ${[...roots].join(", ")}` });
  const root = roots.size === 1 ? [...roots][0] : undefined;
  if (root !== undefined) record.verb = root;
  else if (record.calls.length === 0) record.gaps.push({ part: "call", why: "no call: the verb root and the kinds its roles take are unknown" });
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
