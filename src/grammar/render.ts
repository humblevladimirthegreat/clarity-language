// The generated part of a grammar heading's block (`npm run grammar-rows -- --render --write`): from the rows a
// heading's anchor is the first cite of, the forms with their English and jobs, each slot template as one string, the
// partner, the reach, what the family covers, the preferred form, one accepted witness, the teaching ones, and one rejected witness. One line
// per fact, for agents. A block is one HTML comment, so the site does not show it; it sits beside the heading's
// agent summary, after it (placeBlocks), on the page the cite names.
//
// Pure: the inventory comes in as an argument (scripts/grammar-rows.ts loads it from closed-words.csv and
// lexicon-overlays.csv); parser sets are read from GRAMMAR_SETS.
//
// Format, stable across pages (render.test.ts shows it):
//   <!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
//   stamp: #ID | rows HASH | prose HASH | …            the section stamp: kept as the page has it (src/grammar/stamp.ts)
//   rows: N (src/grammar/FILE.ts)                    the heading's row count from one file
//   form FORM = ENGLISH | job JOB | set SET           one per inventory member a row's slot names
//   row ID | SHAPE | STATUS[ | rejects REJECTION][ | each member of SET]   then its facts, indented two spaces:
//     slot: …  partner: …  template: …  shape: …  at: …  not at: …  count: …  depends on: …  reads: …  compare: …  prefer: …
//     same-as: …  predicate: …  solve: … (one per entry)  note: …  decision: …  advice: …  no spelling: …  also cites: …
//     accept: …  teach: …  reject: …                  teach: each teaching witness, ` ; ` between (src/grammar/teaching.ts)
//   family F | seat S | order O | forms KEY/REACH, …  then: covers, composes with, carries, short reply, asks,
//                                                     boundary (with its cells: `member blocks, grounds passes (link)`)
//   pair OVER over UNDER: RULES                       a pair exception (`right before` for `over` where it covers only the link); a side is `a|b` for an or list, `(seam)` after it
//   -->
// A slot: `LETTERS KIND root R vowels V {SET} -ENDINGS !-NOT +SEAM job J !bl`, `*` for any word. A partner or a
// count ends `in SCOPE`. `at`: the positions, each with what holds there only (`afterJoin (run max 1)`). A template position: `name:slot` with
// `?` `*` `+` `{min,max}`, parentheses round a slot of several parts, `…` for the rest of the clause; in a `word` template
// (a `template` or a `shape`) a part is its spellings `x|mx`, `root`, or a body `body(…)`. A combinator:
// `(a | b)` a choice, `(a b)` a group, `(a)?` optional, `(a)+` or `(a){min,max}` repeated, `(a - slot)` an exclusion.
// A compare list is `first then second`; a rule with a trace id ends `% trace ID`. A row with no cite sits under its
// decision's anchor, or in a block of its own (`(no cite)`) when it has only a note.
import { departuresIn } from "./cites.js";
import { invariant } from "../assert.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { headingSummaries } from "../lint/agent-summaries.js";
import { anchorTags, grammarHeadings } from "../lint/grammar-anchors.js";
import { isMemberJob, memberSpelling, memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import type { Pos } from "../parse/types.js";
import type { VowelJob } from "../forms/vowel-parts.js";
import { slotRootText } from "../parse/pronoun-parts.js";
import { ENDING, ROLE } from "./jobs.generated.js";
import { atomSpellings } from "../forms/word-shape.js";
import { citesOf, compareList, memberKey, rowSite, sideString, solvesOf, witnessText } from "./expand.js";
import { GRAMMAR_FILES } from "./index.js";
import { teachingTexts } from "./teaching.js";
import { deriveFamilyRow } from "./traits.js";
import { pairName, stampedTexts, STAGE_PAGES } from "./summary-text.js";
import { membersOf } from "./sets.generated.js";
import type {
  ActCondition,
  AtPosition,
  ConstructionRow,
  Count,
  Ending,
  FailurePattern,
  FailureToken,
  GrammarFile,
  NumberBody,
  Partner,
  Preference,
  Reads,
  Reject,
  ShapePart,
  Slot,
  SlotTemplate,
  TemplateItem,
  UnitKind,
  WordRule,
  WordShape,
} from "./types.js";
import type {
  DerivedFamilyRow, MemberEnglish, PairException, SolverField,
  SolverRule
} from "./solver-types.js";

export const BLOCK_START = "<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)";
export const BLOCK_END = "-->";

/** One inventory row as the renderer shows it: the member a slot names, the written form, its English and job. */
export type InventoryEntry = { member: string; form: string; english: string; job?: string | undefined };
/** Inventory rows by set name (`closed.discourseHook`, `overlay.joinRelation`). Parser sets come from GRAMMAR_SETS. */
export type Inventory = Record<string, InventoryEntry[]>;

/**
 * One heading's block from one file: the anchor it sits under (`page.md#id`), its lines with the markers, and the rows
 * it shows (the section stamp hashes them, src/grammar/stamp.ts). `texts`, on a page whose summaries are rendered
 * only: the summary sentences those rows own, as owner, anchor and text.
 */
export type Block = { anchor: string; file: string; rows: number; lines: string[]; content: { rows: ConstructionRow[]; families: DerivedFamilyRow[]; pairs: PairException[]; texts?: [string, string, string][] } };

/** The page and id of a block's anchor; the page is empty when the anchor names none (a bare cite, or {@link NO_CITE}). */
export function blockSite(anchor: string): { page: string; id: string } {
  const hash = anchor.indexOf("#");
  return hash < 0 ? { page: "", id: anchor } : { page: anchor.slice(0, hash), id: anchor.slice(hash + 1) };
}

// ---------------------------------------------------------------- dense strings

/** A row's endings as the default inventory spells them, for a reader; throws on a value that is no ending. */
export const endingSpellings = (endings: readonly Ending[]): string[] =>
  endings.map((e) => {
    invariant(isMemberJob("parser.WORD_ENDING_CONSTRUCTIONS", e), `${e} is no ending of ${"parser.WORD_ENDING_CONSTRUCTIONS"}`);
    // default inventory: the tree's spelling, as the row's text shows it
    return memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", e, defaultFormInventory());
  });

/** A row's roles as the default inventory spells them, for a reader (`th|w`); throws on a value that is no role. */
export const roleSpellings = (roles: readonly Pos[]): string[] => roles.map((role) => memberSpelling("form.roleLetter", role, defaultFormInventory())); // default inventory: the tree's spelling, as the row's text shows it

/** A row's unit kinds, the `adverb` unit spelled as its role is (`unit h|hook`). */
const unitSpellings = (kinds: readonly UnitKind[]): string[] => kinds.map((kind) => (kind === ROLE.adverb ? memberSpelling("form.roleLetter", kind, defaultFormInventory()) : kind)); // default inventory: the tree's spelling, as the row's text shows it

/** A row's seam vowels as the default inventory spells them (`a|o`). */
const vowelSpellings = (vowels: readonly VowelJob[]): string[] => vowels.map((vowel) => memberSpelling("form.vowelSeries", vowel, defaultFormInventory())); // default inventory: the tree's spelling, as the row's text shows it

/** A slot as one string: a unit's kind, roles, root, set, endings, seam (`g -n {overlay.joinRelation}`, `th -l|m|r +x`, `unit predicate !hosts`). */
export function slotString(slot: Slot): string {
  const parts: string[] = [];
  if (slot.unit?.length) parts.push(`unit ${unitSpellings(slot.unit).join("|")}`);
  if (slot.hosts !== undefined) parts.push(slot.hosts ? "hosts" : "!hosts");
  if (slot.roles?.length) parts.push(roleSpellings(slot.roles).join("|"));
  if (slot.kind) parts.push(slot.kind);
  if (slot.notKind?.length) parts.push(`not ${slot.notKind.join("|")}`);
  if (slot.root) parts.push(`root ${slotRootText(slot.root)}`);
  if (slot.roots?.length) parts.push(`root ${slot.roots.join("|")}`);
  if (slot.bracket?.length) parts.push(`span ${slot.bracket.join("|")}`);
  if (slot.vowels?.length) parts.push(`vowels ${slot.vowels.join("|")}`);
  if (slot.set) parts.push(`{${slot.set}}`);
  if (slot.notSet) parts.push(`!{${slot.notSet}}`);
  if (slot.family?.length) parts.push(`family ${slot.family.join("|")}`);
  if (slot.reading?.length) parts.push(`reading ${slot.reading.join("|")}`);
  if (slot.overlayKind?.length) parts.push(`overlay ${slot.overlayKind.join("|")}`);
  if (slot.holderKind?.length) parts.push(`holder on ${slot.holderKind.join("|")}`);
  if (slot.answer?.length) parts.push(`answer ${vowelSpellings(slot.answer).join("|")}`);
  if (slot.reach?.length) parts.push(`reach ${vowelSpellings(slot.reach).join("|")}`);
  if (slot.endings?.length) parts.push(`-${endingSpellings(slot.endings).join("|")}`);
  if (slot.notEndings?.length) parts.push(`!-${endingSpellings(slot.notEndings).join("|")}`);
  if (slot.plural !== undefined) parts.push(slot.plural ? "plural" : "!plural");
  if (slot.pinned !== undefined) parts.push(slot.pinned ? "pinned" : "!pinned");
  if (slot.seam) parts.push(`+${slot.seam === "x" || slot.seam === "th" ? slot.seam : onEnding("", slot.seam) + memberText("form.wordMark", "compoundSeam")}`);
  if (slot.landmark) parts.push("landmark");
  if (slot.leftRoots?.length) parts.push(`left ${slot.leftRoots.map(slotRootText).join("|")}`);
  if (slot.rightRoots?.length) parts.push(`right ${slot.rightRoots.map(slotRootText).join("|")}`);
  if (typeof slot.stanceVowel === "number") parts.push(`stance ${slot.stanceVowel} letters`);
  else if (slot.stanceVowel?.length) parts.push(`stance ${vowelSpellings(slot.stanceVowel).join("|")}`);
  if (slot.horizon !== undefined) parts.push(slot.horizon ? "horizon" : "!horizon");
  if (slot.pointerVowel?.length) parts.push(`pointer ${vowelSpellings(slot.pointerVowel).join("|")}`);
  if (slot.part?.length) parts.push(`part ${roleSpellings(slot.part).join("|")}`);
  if (slot.tagVowels !== undefined) parts.push(`${slot.tagVowels} tag${slot.tagVowels === 1 ? "" : "s"}`);
  if (slot.body) parts.push(bodyString(slot.body));
  if (slot.job?.length) parts.push(`job ${slot.job.join("|")}`);
  if (slot.bl) parts.push("bl");
  if (slot.notBl) parts.push("!bl");
  if (slot.gl) parts.push("gl");
  if (slot.notGl) parts.push("!gl");
  return parts.length ? parts.join(" ") : "*";
}

/** A bound as `min..max`, an open side left blank, and one number when both are one (`2`, `1..3`, `2..`). */
function boundString(bound: { min?: number; max?: number }): string {
  return bound.min !== undefined && bound.min === bound.max ? `${bound.min}` : `${bound.min ?? ""}..${bound.max ?? ""}`;
}

/** A number body as one string: `body` alone for any number, else its fields in parentheses (`body(markers ro|ruo, digits 1..)`). */
export function bodyString(body: NumberBody): string {
  const parts: string[] = [];
  if (body.markers) parts.push(`markers ${body.markers.join("|")}`);
  if (body.digits) parts.push(`digits ${boundString(body.digits)}`);
  if (body.tails) parts.push(`tails ${body.tails.length ? body.tails.join("|") : "none"}`);
  if (body.notTails) parts.push(`!tails ${body.notTails.join("|")}`);
  if (body.value) parts.push(`value ${boundString(body.value)}`);
  if (body.plain !== undefined) parts.push(body.plain ? "plain" : "!plain");
  if (body.special !== undefined) parts.push(body.special ? "special" : "!special");
  if (body.decimal) parts.push("decimal");
  if (body.percent) parts.push("percent");
  if (body.percentPoints) parts.push("percentPoints");
  if (body.percentGroups) parts.push(`percentGroups ${boundString(body.percentGroups)}`);
  if (body.percentNotLast) parts.push("percentNotLast");
  if (body.groups) parts.push("groups");
  if (body.groupCount) parts.push(`groups ${boundString(body.groupCount)}`);
  if (body.sign?.length) parts.push(`sign ${body.sign.join("|")}`);
  if (body.digit) parts.push(`digit ${boundString(body.digit)}`);
  if (body.exponent) {
    const e = body.exponent;
    const exponent = ["exponent"];
    if (e.sign) exponent.push(`sign ${e.sign}`);
    if (e.value) exponent.push(`value ${boundString(e.value)}`);
    if (e.digits) exponent.push(`digits ${boundString(e.digits)}`);
    if (e.zeroInFront) exponent.push("zero in front");
    parts.push(exponent.join(" "));
  }
  return parts.length ? `body(${parts.join(", ")})` : "body";
}

function count(p: { min: number; max?: number | undefined }): string {
  const { min, max } = p;
  if (min === 1 && max === 1) return "";
  if (min === 0 && max === 1) return "?";
  if (min === 0 && max === undefined) return "*";
  if (min === 1 && max === undefined) return "+";
  return `{${min},${max ?? ""}}`;
}

/** A slot template as one string: `[list] host:h|th first:b members:b* join:b {parser.JOIN_SERIES}`. */
export function templateString(t: SlotTemplate): string {
  return `[${t.scope}] ${t.positions.map(itemString).join(" ")}`;
}

/**
 * One template item: a position (`name:slot?`), or a combinator in parentheses. A `word` template's part is its
 * spellings (`seam:x|mx`), `root`, or its body (`NUM:body(markers ra)`).
 */
function itemString(item: TemplateItem): string {
  if ("choice" in item) return `(${item.choice.map(itemString).join(" | ")})`;
  if ("group" in item) return `(${item.group.map(itemString).join(" ")})`;
  if ("optional" in item) return `(${itemString(item.optional)})?`;
  if ("repeat" in item) return `(${itemString(item.repeat)})${count({ min: item.min ?? 1, max: item.max }) || "{1,1}"}`;
  if ("item" in item) return `(${itemString(item.item)} - ${item.except.map(slotString).join(" - ")})`;
  if (item.body) return `${item.name}:${bodyString(item.body)}${count(item)}`;
  const what = item.rest ? "…" : item.slot ? slotString(item.slot) : item.spell ? item.spell.join("|") : item.endings ? endingSpellings(item.endings).join("|") : item.root ? "root" : "*";
  return `${item.name}:${what.includes(" ") ? `(${what})` : what}${count(item)}`;
}

/** A partner as one string: `after b [optional, adjacent, max 1]`. */
export function partnerString(p: Partner): string {
  const notes: string[] = [p.need, p.adjacent ? "adjacent" : "not adjacent"];
  if (p.count !== undefined) notes.push(`max ${p.count}`);
  if (p.whenEnding?.length) notes.push(`when -${endingSpellings(p.whenEnding).join("|")}`);
  if (p.unlessEnding?.length) notes.push(`unless -${endingSpellings(p.unlessEnding).join("|")}`);
  if (p.skip?.length) notes.push(`skipping ${roleSpellings(p.skip).join("|")}`);
  if (p.amount) notes.push(`or amount ${slotString(p.amount)}`);
  for (const pair of p.except ?? []) notes.push(`except ${slotString(pair.host)} + ${slotString(pair.partner)}`);
  if (p.unlessHosted) notes.push("unless the word has a job for it");
  if (p.agree) notes.push(`sides agree in ${p.agree}`);
  return `${p.side} ${slotString(p.slot)} [${notes.join(", ")}]${p.scope ? ` in ${p.scope}` : ""}`;
}

/** The jobs of a word's `/b/` as one string: `source, offset, date`, `none`, or by kind of word `none for th ; landmark for *`. */
export function hostedString(hosted: NonNullable<ConstructionRow["hosted"]>): string {
  const jobs = (list: readonly string[]) => list.join(", ") || "none";
  const byKind = hosted.flatMap((entry) => (typeof entry === "string" ? [] : [`${jobs(entry.jobs)} for ${slotString(entry.when)}`]));
  return byKind.length ? byKind.join(" ; ") : jobs(hosted as readonly string[]);
}

/** A count as one string: `0 to 1 of * perRole in unitList`. */
export function countString(c: Count): string {
  const range = c.max === undefined ? `${c.min ?? 0} or more` : `${c.min ?? 0} to ${c.max}`;
  return `${range} of ${slotString(c.slot)}${c.key ? ` ${c.key}` : ""} in ${c.scope}${c.when ? ` (when ${slotString(c.when)})` : ""}`;
}

/** A failed parse's token pattern as one string: `at Joiner after Np, !Vp…`, `depth open` (`ConstructionRow.onFailure`). */
export function failureString(f: FailurePattern): string {
  const token = (t: FailureToken) => `${t.not ? "!" : ""}${t.tokens?.join("|") ?? "any"}${t.many ? "…" : ""}`;
  const parts: string[] = [];
  if (f.at) parts.push(`at ${f.at.join("|")}`);
  if (f.past) parts.push(`past ${f.past.join("|")}`);
  if (f.before?.length) parts.push(`after ${f.before.map(token).join(", ")}`);
  if (f.depth) parts.push(`depth ${f.depth}`);
  return parts.join(" ");
}

/** A row's act-word condition as one string: `when act y(o), inner y(a)`, `agree word` (`ConstructionRow.whenAct`). */
export function actString(a: ActCondition): string {
  const parts: string[] = [];
  if (a.act) parts.push(`when act ${slotString(a.act)}`);
  if (a.notAct) parts.push(`unless act ${slotString(a.notAct)}`);
  if (a.inner) parts.push(`inner ${slotString(a.inner)}`);
  if (a.agree) parts.push(`agree ${a.agree}`);
  return parts.join(", ");
}

/**
 * A row's positions as one string, each with what holds there only: `afterJoin (run max 1), afterLinker (when after b
 * [forbidden, adjacent])`, `afterVerb (skip hook job resume)`, the slots `skip` passes over parted by `|`.
 */
export function atString(at: readonly string[], only: Partial<Record<string, AtPosition>> = {}): string {
  return at
    .map((p) => {
      const o = only[p];
      const notes: string[] = [];
      if (o?.run) notes.push(o.run.max === undefined ? "run" : `run max ${o.run.max}`);
      if (o?.when) notes.push(`when ${partnerString(o.when)}`);
      if (o?.skip?.length) notes.push(`skip ${o.skip.map(slotString).join(" | ")}`);
      return notes.length ? `${p} (${notes.join("; ")})` : p;
    })
    .join(", ");
}

function readsString(r: Reads): string {
  const parts = [r.class];
  if (r.family) parts.push(`family ${r.family}`);
  if (r.edge) parts.push(`edge ${r.edge}`);
  if (r.job) parts.push(r.job === "fromMember" ? "job from the word's row" : `job:${r.job}`);
  if (r.reach) parts.push(`reach ${r.reach}`);
  if (r.classKey && r.classKey !== r.edge) parts.push(`key ${r.classKey}`);
  if (r.attaches) parts.push(`attaches to the ${r.attaches}`);
  if (r.to) parts.push(`to ${r.to}`);
  if (r.toByMember)
    parts.push(
      `to by member ${Object.entries(r.toByMember)
        .map(([member, to]) => `${member}:${to}`)
        .join(", ")}`,
    );
  if (r.named === false) parts.push(`${endingSpellings([ENDING.named, ENDING.nameInstance]).map((e) => `-${e}`).join(" / ")} marks no name`);
  return parts.join(" | ");
}

function preferString(p: Preference): string {
  const parts: string[] = [];
  if (p.preferSlot) parts.push(`slot ${p.preferSlot}`);
  if (p.implied) parts.push(`implied when absent: ${p.implied}`);
  if (p.preferSpelling) parts.push(`spelling ${p.preferSpelling}`);
  if (p.realize) parts.push(`realizer ${p.realize}`);
  if (p.gap) parts.push(`realizer gap ${p.gap.kind}: ${p.gap.why}`);
  return parts.join(" | ");
}

/** A rule template as one line: `head :- body.`, or `head.` with no body; `% trace ID` after a rule with a trace id, `% held by MARKER` after a marker with a wrapper. */
export const ruleString = (r: SolverRule): string =>
  `${r.body.length ? `${r.head} :- ${r.body.join(", ")}.` : `${r.head}.`}${r.trace ? ` % trace ${r.trace}` : ""}${r.heldBy ? ` % held by ${typeof r.heldBy === "string" ? r.heldBy : "nothing"}` : ""}`;

/** One solver field as one line: its function, or what it takes, whether it writes a rule, its rules and what it withdraws. */
export function solveString(s: SolverField): string {
  if ("fn" in s) {
    const parts = [`fn ${s.fn}`];
    if (s.takes) parts.push(`takes ${s.takes.join(", ")}`);
    if (s.rules?.length) parts.push(s.rules.map((r) => (r.when ? `[${r.when}] ${ruleString(r)}` : ruleString(r))).join(" "));
    if (s.heads?.length) parts.push(`heads ${s.heads.map((h) => `${h.term} over ${h.over}${h.body?.length ? ` :- ${h.body.join(", ")}` : ""}`).join("; ")}`);
    return parts.join(" | ");
  }
  const parts = [`takes ${s.takes.join(", ")}`];
  if (s.noRule) parts.push("no rule of its own");
  if (s.rules.length) parts.push(s.rules.map(ruleString).join(" "));
  if (s.withdraws?.length) parts.push(`withdraws ${s.withdraws.join(", ")}`);
  return parts.join(" | ");
}

const rejectString = (r: Reject): string => (typeof r === "string" ? r : `${r.text} (${r.rejection})`);

// ---------------------------------------------------------------- forms

/**
 * A parser set's member as a form line shows it. `memberEnglish` is optional per member (most parser-set members, such
 * as the `JOIN_SERIES` vowels, have no row): a member with none is written as itself with no English, and one whose row
 * has no `form` is written as itself.
 */
function memberEntry(member: string, given: MemberEnglish | undefined): InventoryEntry {
  // fallback: optional data, a parser-set member with no memberEnglish row shows its spelling and no English
  return given ? { member, form: given.form ?? member, english: given.english } : { member, form: member, english: "" };
}

/**
 * The inventory members a slot names: by set and root, a member named by its key (`memberKey`: a join series by its
 * job); a root with no set is shown as itself, a join series' job as its code. A parser set has no inventory row, so its
 * members take their form and English from the file's `memberEnglish`.
 */
export function slotForms(slot: Slot, inventory: Inventory, english: readonly MemberEnglish[]): { set: string; entries: InventoryEntry[] }[] {
  if (slot.set) {
    const set = slot.set;
    const named = (member: string): boolean => !slot.root || memberKey(set, member) === slot.root;
    const rows = inventory[set];
    if (rows) {
      const entries = rows.filter((e) => named(e.member) && (!slot.roles || roleSpellings(slot.roles).some((l) => e.form.startsWith(l) || e.form === e.member)));
      return [{ set: slot.set, entries }];
    }
    const given = (m: string) => english.find((e) => e.set === set && e.member === memberKey(set, m));
    return [{ set, entries: membersOf(set).filter(named).map((m) => memberEntry(m, given(m))) }];
  }
  if (slot.root) {
    const root = slotRootText(slot.root);
    const form = isMemberJob("parser.JOIN_SERIES", root) ? memberText("parser.JOIN_SERIES", root) : root;
    return [{ set: "", entries: [{ member: form, form, english: "" }] }];
  }
  return [];
}

/**
 * One line per form: forms sharing a member, English and job go on one line (`gan / han`), and a set's members with
 * no English share one line (`a / ae / ao | set parser.JOIN_SERIES`). An empty field is left out: no `= English`, no
 * `job`, and no `set` for a root with no inventory row.
 */
function formLines(rows: ConstructionRow[], inventory: Inventory, english: readonly MemberEnglish[]): string[] {
  const seen = new Map<string, { forms: string[]; english: string; job?: string | undefined; set: string }>();
  for (const row of rows)
    for (const slot of row.slots ?? [])
      for (const { set, entries } of slotForms(slot, inventory, english))
        for (const e of entries) {
          const member = e.english || !set ? e.member : "";
          const k = `${set}\0${member}\0${e.english}\0${e.job ?? ""}`;
          const prior = seen.get(k);
          if (!prior) seen.set(k, { forms: [e.form], english: e.english, job: e.job, set });
          else if (!prior.forms.includes(e.form)) prior.forms.push(e.form);
        }
  return [...seen.values()].map((f) => {
    const parts = [`form ${f.forms.join(" / ")}${f.english ? ` = ${f.english}` : ""}`];
    if (f.job) parts.push(`job ${f.job}`);
    if (f.set) parts.push(`set ${f.set}`);
    return parts.join(" | ");
  });
}

// ---------------------------------------------------------------- rows

/**
 * A row's `wordShape` as one string, `[word] PoS:z|d seam:x|mx? ROOT:root`: a set part, a letter class or a glyph part
 * shows its spellings, a combinator its parts in parentheses; a shape laid only over a lexicon miss says so after the
 * scope: `[word, lexicon miss]`.
 */
function shapeString(r: { wordShape?: WordShape; wordShapeMiss?: true }): string | undefined {
  if (!r.wordShape) return undefined;
  return `[word${r.wordShapeMiss ? ", lexicon miss" : ""}] ${r.wordShape.parts.map(partString).join(" ")}`;
}

/** One part of a word shape (shapeString): an atom `name:spellings`, or a combinator in parentheses. */
function partString(part: ShapePart): string {
  const named = (what: string) => ("name" in part && part.name !== undefined ? `${part.name}:${what}` : what);
  const atomic = (p: ShapePart) => !("seq" in p || "choice" in p || "optional" in p || "repeat" in p);
  if ("seq" in part) return named(`(${part.seq.map(partString).join(" ")})`);
  if ("choice" in part) return named(`(${part.choice.map(partString).join(" | ")})`);
  if ("optional" in part) return named(atomic(part.optional) ? `${partString(part.optional)}?` : `(${partString(part.optional)})?`);
  if ("repeat" in part) {
    const n = count({ min: part.min ?? 1, max: part.max }) || "{1,1}";
    const one = atomic(part.repeat) ? partString(part.repeat) : `(${partString(part.repeat)})`;
    return named(`${one}${n}${part.separator ? ` / ${partString(part.separator)}` : ""}`);
  }
  if ("followedBy" in part) return `&(${partString(part.followedBy)})`;
  if ("notFollowedBy" in part) return `!(${partString(part.notFollowedBy)})`;
  if ("capture" in part) return `${part.name}=(${partString(part.capture)})`;
  if ("check" in part) return `check(${part.check})`;
  if ("jobOf" in part) return `job(${part.jobOf}${part.jobs ? ` ${part.jobs.join("|")}` : ""}${part.notJobs ? ` not ${part.notJobs.join("|")}` : ""})`;
  if ("body" in part) return named(bodyString(part.body));
  if ("root" in part) return named("root");
  if ("rest" in part) return named("…");
  if ("shape" in part) return named(`shape(${part.shape})`);
  const what = atomSpellings(part)!.join("|");
  return named(what.includes(" ") ? `(${what})` : what);
}

function rowLines(row: ConstructionRow): string[] {
  const head = [`row ${row.id}`, row.shape, row.status];
  if (row.rejection) head.push(`rejects ${row.rejection}`);
  const memberSet = row.eachMember ? row.slots?.find((s) => s.set && !s.root)?.set : undefined;
  if (memberSet) head.push(`each member of ${memberSet}`);
  const out = [head.join(" | ")];
  const fact = (name: string, value: string | undefined) => {
    if (value) out.push(`  ${name}: ${value}`);
  };
  fact("slot", row.slots?.map(slotString).join(" ; "));
  fact("partner", row.partner && partnerString(row.partner));
  fact("its /b/", row.hosted && hostedString(row.hosted));
  fact("template", row.placement && templateString(row.placement));
  fact("shape", shapeString(row));
  fact("at", (row.at || row.atOnly) && atString(row.at ?? ["anywhere"], row.atOnly));
  fact("not at", row.notAt?.join(", "));
  fact("count", row.count && countString(row.count));
  fact("on failure", row.onFailure && failureString(row.onFailure));
  fact("act", row.whenAct && actString(row.whenAct));
  fact("depends on", row.dependsOn);
  fact("bind", row.bind && [row.bind.kind, row.bind.state].filter(Boolean).join(" "));
  fact("reads", row.reads && readsString(row.reads));
  fact("compare", row.compare && `${compareList(row.compare).join(" then ")}${row.keepEnding ? " (keeps the ending)" : ""}`);
  fact("prefer", row.prefer && preferString(row.prefer));
  for (const r of row.readsAs ?? []) fact("same-as", `${r.left} = ${r.right}`);
  fact("predicate", row.predicate && `${row.predicate} (kept as code)`);
  for (const s of solvesOf(row)) fact("solve", solveString(s));
  fact("note", row.note);
  fact("decision", row.decision);
  fact("advice", row.advice);
  fact("no spelling", row.noSpelling ? "the row rejects a shape or reserves a reading, not a form, so it has no witness" : undefined);
  // Each section once: a cite of one more sentence of a section, or of the row's own, names no new place.
  fact("also cites", [...new Set(citesOf(row.cite).map((c) => c.anchor))].slice(1).join(", "));
  fact("exception to", [...new Set(departuresIn(row).map((d) => d.rule))].join(", "));
  fact("accept", row.accept[0] && witnessText(row.accept[0]));
  fact("teach", teachingTexts(row.accept).join(" ; "));
  fact("reject", row.reject[0] && rejectString(row.reject[0]));
  return out;
}

/**
 * A word rule's lines in the style of a row's: no page block shows them (`renderBlocks` takes constructions,
 * families and pair exceptions); `grammar-rows --render FILE` prints them after a file's blocks.
 */
export function wordRuleLines(rule: WordRule): string[] {
  const head = [`row ${rule.id}`, "word rule", rule.status ?? "no status"];
  if (rule.rejection) head.push(`rejects ${rule.rejection}`);
  if (rule.noWord) head.push("gives no word");
  const out = [head.join(" | ")];
  const fact = (name: string, value: string | undefined) => {
    if (value) out.push(`  ${name}: ${value}`);
  };
  fact("feature", rule.feature);
  fact("letters", rule.roles && roleSpellings(rule.roles).join(", "));
  fact("endings", rule.endings && endingSpellings(rule.endings).join(", "));
  for (const e of rule.exceptions ?? []) fact("except", `${e.id} | ${e.status} | ${slotString(e.slot)}`);
  fact("shape", shapeString(rule));
  fact("note", rule.note);
  fact("decision", rule.decision);
  fact("advice", rule.advice);
  fact("site", rule.site);
  fact("no spelling", rule.noSpelling ? "the row rejects a shape or reserves a reading, not a form, so it has no witness" : undefined);
  fact("cites", [...new Set(citesOf(rule.cite).map((c) => c.anchor))].join(", "));
  fact("accept", rule.accept[0] && witnessText(rule.accept[0]));
  fact("teach", teachingTexts(rule.accept).join(" ; "));
  fact("reject", rule.reject[0] && rejectString(rule.reject[0]));
  return out;
}

function familyLines(f: DerivedFamilyRow): string[] {
  const forms = f.forms.map((x) => `${x.key}/${x.reach}`).join(", ");
  const out = [`family ${f.family} | seat ${f.seat} | order ${f.order} | forms ${forms}`];
  const fact = (name: string, value: string | undefined) => {
    if (value) out.push(`  ${name}: ${value}`);
  };
  fact("covers", f.wrap?.map((w) => `${w.kind} (premises ${w.premises})`).join(" then "));
  fact("composes with", f.composesWith?.join(", "));
  fact("carries", f.carries && [f.carries.slot, ...(f.carries.members ?? [])].join(" "));
  fact("in a short reply", f.inShortReply);
  for (const m of f.members ?? []) if (m.carriedUnder) fact("in a short reply", `${m.id} on /th/ carried from a ${m.carriedUnder.act}`);
  fact("asks", f.asks ? "changes what a question asks" : undefined);
  fact("claims", f.claims === false ? "makes no claim" : undefined);
  for (const m of f.members ?? []) if (m.claims === false && m.word?.roots) fact("claims", `${m.id} makes no claim (${m.word.roots.join(", ")})`);
  const cells = (f.boundaryCells ?? []).map((c) => `${c.nested} ${c.verdict === "passes" ? `passes (${c.via}${c.only ? `; only ${c.only}` : ""})` : "blocks"}`);
  fact("boundary", cells.length ? `${f.boundaryColumn} | ${cells.join(", ")}` : f.boundaryColumn);
  return out;
}

function pairLine(p: PairException): string {
  const rules = typeof p.rules === "string" ? (p.rules === "noRow" ? "no solver row" : "data-driven") : p.rules.map(ruleString).join(" ");
  return `pair ${sideString(p.over)}${p.rightBefore ? " right before" : " over"} ${sideString(p.under)}: ${rules}`;
}

// ---------------------------------------------------------------- blocks

/** The block of the rows with no cite and no decision (an open rejection row with only a note). */
export const NO_CITE = "(no cite)";

/** The blocks of one grammar file, one per anchor its rows rest on (each row's first cite), in first-row order; `stagePages`: the pages whose summaries are rendered. */
export function renderBlocks(file: GrammarFile, inventory: Inventory, stagePages: ReadonlySet<string> = STAGE_PAGES): Block[] {
  type Group = { rows: ConstructionRow[]; families: DerivedFamilyRow[]; pairs: PairException[] };
  const groups = new Map<string, Group>();
  const group = (anchor: string | undefined): Group => {
    const k = anchor ?? NO_CITE;
    let g = groups.get(k);
    if (!g) groups.set(k, (g = { rows: [], families: [], pairs: [] }));
    return g;
  };
  for (const row of file.constructions ?? []) group(rowSite(row)).rows.push(row);
  // A block shows a family with the fields its traits derive, and its stamp hashes them (traits.ts `deriveFamilyRow`).
  const families = GRAMMAR_FILES.flatMap((f) => f.families ?? []);
  for (const f of file.families ?? []) group(f.anchor).families.push(deriveFamilyRow(f, families));
  for (const p of file.pairExceptions ?? []) group(rowSite(p)).pairs.push(p);

  return [...groups].map(([anchor, g]): Block => {
    const n = g.rows.length + g.families.length + g.pairs.length;
    const lines = [BLOCK_START, `rows: ${n} (${file.file})`];
    lines.push(...formLines(g.rows, inventory, file.memberEnglish ?? []));
    for (const f of g.families) lines.push(...familyLines(f));
    for (const row of g.rows) lines.push(...rowLines(row));
    for (const p of g.pairs) lines.push(pairLine(p));
    const bad = lines.slice(1).find((l) => l.includes("-->") || l.includes("<!--"));
    if (bad) throw new Error(`${file.file}: a block line would end or open the HTML comment: ${bad}`);
    lines.push(BLOCK_END);
    if (!stagePages.has(blockSite(anchor).page)) return { anchor, file: file.file, rows: n, lines, content: g };
    const texts = [
      ...g.rows.flatMap((r) => stampedTexts(`row ${r.id}`, r.agentText)),
      ...g.families.flatMap((r) => stampedTexts(`family ${r.family}`, r.agentText)),
      ...g.pairs.flatMap((r) => stampedTexts(pairName(r), r.agentText)),
    ];
    return { anchor, file: file.file, rows: n, lines, content: { ...g, texts } };
  });
}

/** Every file's blocks by the page their anchor names; a block whose anchor names no page is under `""`. */
export function pageBlocks(files: readonly GrammarFile[], inventory: Inventory): Map<string, Block[]> {
  const out = new Map<string, Block[]>();
  for (const file of files)
    for (const b of renderBlocks(file, inventory)) {
      const { page } = blockSite(b.anchor);
      out.set(page, [...(out.get(page) ?? []), b]);
    }
  return out;
}

/** A page's Markdown with every grammar-rows block taken out. */
export function stripBlocks(markdown: string): string {
  const out: string[] = [];
  let inBlock = false;
  for (const line of markdown.split("\n")) {
    if (!inBlock && line === BLOCK_START) inBlock = true;
    else if (inBlock) inBlock = line !== BLOCK_END;
    else out.push(line);
  }
  return out.join("\n");
}

export const ANCHOR_LINE = /^<a id="[^"]*"><\/a>\s*$/;
export const SUMMARY_LINE = /^<!-- Agent summary:/;

/** Each heading id and `<a id>` anchor of a page's text, by the line of the heading whose section holds it. */
export function headingLines(text: string): Map<string, number> {
  const headings = grammarHeadings(text);
  const lineAt = (offset: number) => text.slice(0, offset).split("\n").length - 1;
  const headingLine = new Map<string, number>(headings.map((h) => [h.id, lineAt(h.offset)]));
  for (const a of anchorTags(text)) {
    if (headingLine.has(a.id)) continue;
    const before = headings.filter((h) => h.offset <= a.offset).at(-1);
    if (before) headingLine.set(a.id, lineAt(before.offset));
  }
  return headingLine;
}

/**
 * A page's Markdown with its blocks in place: the old blocks taken out, then each block under the heading of the
 * section its anchor lands in, after the heading's `<a id>` lines and its agent summary; blocks at one place keep the
 * order of `blocks`. `unplaced`: the anchors no heading holds. `summaries`, on a page whose summaries are rendered
 * (renderedSummaries, summary-text.ts): the summary line of each anchor id, written where a heading's line sits in
 * place of every summary line under a heading, so a heading with none in the map loses its line.
 */
export function placeBlocks(markdown: string, blocks: readonly Block[], summaries?: ReadonlyMap<string, string>): { markdown: string; unplaced: string[] } {
  const bare = stripBlocks(markdown);
  const old = new Set(summaries ? headingSummaries(bare).flatMap((h) => (h.line === undefined ? [] : [h.line])) : []);
  const lines = bare.split("\n").filter((_, i) => !old.has(i));
  const headingLine = headingLines(lines.join("\n"));
  const at = new Map<number, string[]>();
  const unplaced: string[] = [];
  const written = new Set<number>();
  for (const [id, summary] of summaries ?? []) {
    const line = headingLine.get(id);
    if (line === undefined) {
      unplaced.push(id);
      continue;
    }
    if (written.has(line)) throw new Error(`#${id}: a second summary under one heading`);
    written.add(line);
    let i = line + 1;
    while (i < lines.length && ANCHOR_LINE.test(lines[i]!)) i++;
    at.set(i, [summary]);
  }
  for (const b of blocks) {
    const line = headingLine.get(blockSite(b.anchor).id);
    if (line === undefined) {
      unplaced.push(b.anchor);
      continue;
    }
    let i = line + 1;
    while (i < lines.length && (ANCHOR_LINE.test(lines[i]!) || SUMMARY_LINE.test(lines[i]!))) i++;
    at.set(i, [...(at.get(i) ?? []), ...b.lines]);
  }
  for (const i of [...at.keys()].sort((x, y) => y - x)) lines.splice(i, 0, ...at.get(i)!);
  return { markdown: lines.join("\n"), unplaced };
}
