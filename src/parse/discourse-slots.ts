/**
 * The discourse slots (interpreter.md#discourse-slots): each piece of state that crosses a period, with what sets it,
 * what reads it, what ends it, whether each speaker keeps their own, and whether it reaches into a quote or an aside.
 * Nothing inside an aside sets a slot (spans.md#asides-th). Each slot states its carry class ({@link SLOTS}, the
 * glossary's carry values, word-reach.md#past-the-period), and {@link carryRule} gives each cell's verdict from it;
 * {@link SLOT_CITES} keeps the section that states each derived cell, and {@link SLOT_OVERRIDES} keeps each cell the
 * rule does not give, with its cite, or `unstated` with what the code does today where no page states it, as in the
 * boundary table (interpreter.md#boundaries).
 *
 * Consulted by `carriedFrames` (carry.ts) for its end events and its per-speaker rule, by the parser's `endSlots`
 * (resolve.ts) through {@link slotEnd}, and by the reader's `pointBackLinks` (read.ts) for whether a point-back looks
 * past a speaker change or out of a quote. The `supposition` row's end events are its owner's carried NOTIONAL frame's,
 * so `carriedFrames` keeps it (`suppositions`); both are `frame`, so the rule gives them the same end cells.
 */
import { assertNever, invariant } from "../assert.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { TraitCarry } from "../grammar/traits.js";

/** The endings a slot's text names, as the tree spells them. */
const CONCRETE = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete);
const NAMED = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named);

/** The slots. */
export type SlotId = "carriedFrame" | "topic" | "resume" | "rolePointer" | "tag" | "standInBack" | "hookResume" | "asOfResume" | "supposition" | "sentenceBefore" | "answer" | "listener" | "addressees";

/**
 * What may end a slot's value. A cell says whether the sentence that is the event, and those after it, still read the
 * value; for a slot only the next sentence reads (`sentenceBefore`, `answer`), whether that sentence still reads it.
 * A goodbye ends the conversation, so for those two and the point-backs its cell says whether the sentences after the
 * goodbye read the goodbye or anything before it, and its `eventSentence` whether the goodbye sentence itself still
 * reads the value.
 */
export type EndEvent = "newValue" | "statementWord" | "byTheWay" | "next" | "goodbye";

/** Whether an event ends the value. A goodbye that ends every speaker's value, not only its own speaker's, says so. */
export type EndCell =
  | { verdict: "ends"; anchor: string; everyone?: true; eventSentence?: EventSentenceCell }
  | { verdict: "keeps"; anchor: string }
  | { verdict: "unstated"; anchor: ""; today: "ends" | "keeps" };

/**
 * Whether the sentence that is the event still reads the value, where its cell says only what the sentences after it do.
 * An unstated one keeps today's behavior, which it names.
 */
export type EventSentenceCell = { verdict: "ends" | "keeps"; anchor: string } | { verdict: "unstated"; anchor: ""; today: "ends" | "keeps" };

/** Whether each speaker keeps a value of their own, or the speakers share one. */
export type KeptCell = { verdict: "speaker" | "shared"; anchor: string } | { verdict: "unstated"; anchor: ""; today: "speaker" | "shared" };

/** Whether the value from outside a quote reaches a reading inside it. */
export type QuoteCell = { verdict: "passes" | "blocks"; anchor: string } | { verdict: "unstated"; anchor: ""; today: "passes" | "blocks" };

/** Whether the value from outside an aside reaches a reading inside it. A stated cell the code does not follow yet says so. */
export type AsideCell = { verdict: "passes"; anchor: string; today?: "blocks" } | { verdict: "blocks"; anchor: string; today?: never };

/**
 * One row of the discourse slot table: a slot, what sets, reads and ends it, and whether it is kept per speaker and
 * reaches into a quote or an aside.
 */
export type SlotRow = {
  id: SlotId;
  /** The slot in English. */
  what: string;
  /** What sets its value, in English. */
  setBy: string;
  /** What reads it, and the links that record a read (`kind key`, a key prefix ending in `:` covers its keys). */
  readBy: { what: string; links: readonly string[] };
  /** For each end event, whether it ends the value. */
  endedBy: Record<EndEvent, EndCell>;
  kept: KeptCell;
  quote: QuoteCell;
  aside: AsideCell;
  /** The sections that state the slot. */
  anchors: readonly string[];
};

/** The end events, each with the English of what it is. */
export const END_EVENTS: Readonly<Record<EndEvent, string>> = {
  newValue: "a new value",
  statementWord: "a written statement word (`yal`, `yam`, `yar`) as the real act",
  byTheWay: "*by the way* (`xavedam`)",
  next: "*next* (`xevewom`)",
  goodbye: "a goodbye",
};

const CARRY = "evidentiality.md#carry-forward";
const NOTIONAL = "notional.md#notional-as-if-framing";
const NOTIONAL_ENDS = "notional.md#follow-up-endings-notional";
const TOPIC = "topic.md#topic";
const TOPIC_QUOTE = "topic.md#topic-dependents";
const RESUME_STEM = "pronouns.md#resume-r";
const POINTERS = "pronouns.md#role-pointers";
const TAG = "tag-pronouns.md#naming-with-a-tag";
const BACK = "stand-in-vowels.md#stand-in-back";
const RESUME = "in-clause-hooks.md#hook-resume";
const AS_OF = "as-of.md#as-of";
const LINKERS = "sentence-linkers.md#sentence-linkers";
const PAST = "sentence-linkers.md#past-a-period";
const FILL = "questions.md#fill-ask";
const ASIDES = "spans.md#asides-th";
const ASIDE_TOPIC = "quote-contents.md#topic-quotes";
const VOCATIVE = "speech-moves.md#vocative";
const QUOTED_PERSON = "spans.md#exact-approximate-proper";
const SEVERAL = "collectives.md#addressing-several-people";

/** A slot as written: its English, what sets and reads it, the sections that state it, and its carry class. */
type SlotSource = Omit<SlotRow, "id" | "endedBy" | "kept" | "quote" | "aside"> & { carry: TraitCarry };

/** Every slot, in the table's row order, with its carry class (`TRAIT_CARRIES`, traits.ts). */
export const SLOTS: Readonly<Record<SlotId, SlotSource>> = {
  carriedFrame: {
    what: "the carried frame: a channel, holder or NOTIONAL, a dated channel with its offset",
    setBy: "a channel, NOTIONAL or holder on a statement's main clause",
    readBy: { what: "a later statement with no such frame of its own", links: ["carriedFrame carry:"] },
    anchors: [CARRY, "holder.md#naming-a-holder", NOTIONAL, "dated-channel.md#counting-from-now"],
    carry: "frame",
  },
  topic: {
    what: "the topic",
    setBy: "an `/x/` introduce or return at the start of a sentence",
    readBy: { what: "the topic pronoun", links: ["anaphor anaphor:topic"] },
    anchors: [TOPIC, "topic.md#topic-pronoun"],
    carry: "thread",
  },
  resume: {
    what: "the latest word with each stem (a sense-pinned resume, the latest of that sense)",
    setBy: "a word with the stem, its own kind first, then any",
    readBy: { what: "a whole-stem resume on `-r` (`zazozor`, `zodozer`)", links: ["anaphor anaphor:content"] },
    anchors: [RESUME_STEM, "resume-sense.md#resume-sense"],
    carry: "pointer",
  },
  rolePointer: {
    what: "who filled each part (doer, the one it happens to, the one told) in the latest sentence with someone in it",
    setBy: "a sentence with someone in that part",
    readBy: { what: "a role pointer (`zwuzer`, `zwudar`, `zwuzur`)", links: ["anaphor anaphor:pointer"] },
    anchors: [POINTERS],
    carry: "pointer",
  },
  tag: {
    what: "the one each tag letter was given to",
    setBy: `a tag on \`-${CONCRETE}\` or \`-${NAMED}\` that assigns it (\`zodozel zwal\`, \`zwal\`, \`zeyel zwan\`)`,
    readBy: { what: `a tag recall on \`-r\`, \`-m\` or \`-${NAMED}\` (\`zwar\`); the same link reads a bound tag, which lasts only its sentence`, links: ["anaphor anaphor:tag"] },
    anchors: [TAG],
    carry: "pointer",
  },
  standInBack: {
    what: "the latest content per act vowel",
    setBy: "a sentence, by its act vowel (none states), or a dependent a stand-in of that vowel fills",
    readBy: { what: "a stand-in on `-rth`", links: ["standInBack lexReading:standInBack"] },
    anchors: [BACK],
    carry: "pointer",
  },
  hookResume: {
    what: "the latest landmark, whatever named it (a stacked `-r` hook looks first for the latest an extra-noun hook with its vowels named; a hooked join on `/h/` takes the latest time landmark)",
    setBy: "an extra-noun hook with a landmark, a word that hosts a `bl-` word, or a hooked join with its landmark",
    readBy: { what: "an extra-noun hook on `-r` (`er`, `aor`), and a hooked join with `r` (`zerxual`, `hurxal`)", links: ["hookResume hookJob:resume", "anaphor anaphor:landmark"] },
    anchors: [RESUME, "hooked-joins.md#hooked-joins-point-back"],
    carry: "pointer",
  },
  asOfResume: {
    what: "the latest as-of pair of each letter (`/h/`, `/ɡ/`, `/w/`, `/th/`), ledger or bookmark, with its `/b/` snapshot",
    setBy: "an as-of word on `-m` and its snapshot (`henam bl_#22,7`, `hunom …`)",
    readBy: { what: "an as-of word on `-r` of the same letter (`henar`, `hunor`)", links: ["anaphor anaphor:asOf"] },
    anchors: [AS_OF, "as-of.md#stance-as-of"],
    carry: "pointer",
  },
  supposition: {
    what: "the NOTIONAL supposition a question points to: the latest NOTIONAL frame still in force, by either speaker",
    setBy: "a stated reading with a NOTIONAL frame; its owner's carried NOTIONAL frame, so the owner's events end it",
    readBy: { what: "a question with a NOTIONAL frame", links: ["supposition link:supposition"] },
    anchors: [NOTIONAL, NOTIONAL_ENDS, CARRY],
    carry: "frame",
  },
  sentenceBefore: {
    what: "the sentence before",
    setBy: "every sentence",
    readBy: {
      what: "a sentence linker, a discourse hook, a polar word, a short reply (its rebuilt clause, `read-reply.ts`)",
      links: ["linker unit:linker", "discourse edge:hook", "discourse hookJob:discourse", "polar edge:polar"],
    },
    anchors: [LINKERS, PAST, "hooks.md#discourse-hooks", "questions.md#polar-particle"],
    carry: "pointer",
  },
  answer: {
    what: "the question an answer fills",
    setBy: "a question",
    readBy: { what: "the reply right after it", links: ["answer answer:answer"] },
    anchors: [FILL],
    carry: "thread",
  },
  listener: {
    what: "who *you* is: the one the speaker last called; with no call and two people talking, the other one",
    setBy: `a call (\`/y/\` + a name or title in \`-${NAMED}\`)`,
    readBy: { what: "singular `awa` (*you*, `zawan`) in any role", links: ["listener slot:listener"] },
    anchors: [VOCATIVE],
    carry: "address",
  },
  addressees: {
    what: "who *you all* is: everyone the speaker's calls named; with no call, everyone else in the conversation",
    setBy: `a call (\`/y/\` + a name or title in \`-${NAMED}\`), which adds the people it names; a new call never ends the value`,
    readBy: { what: "plural `awanx` (*you all*, `zawanx`) in any role", links: ["addressees slot:addressees"] },
    anchors: [SEVERAL],
    carry: "address",
  },
};

/** Every slot, in the table's row order. */
export const SLOT_IDS: readonly SlotId[] = Object.keys(SLOTS) as SlotId[];

/** A column of the slot table: an end event, or whether the value is kept per speaker and reaches a quote or an aside. */
export type SlotColumn = EndEvent | "kept" | "quote" | "aside";

/** A cell as the class rule gives it, before its cite: what the column's cell type holds but the anchor. */
export type CarryRuleCell =
  | { column: EndEvent; verdict: "ends" | "keeps"; everyone?: true; eventSentence?: "keeps" }
  | { column: "kept"; verdict: "speaker" | "shared" }
  | { column: "quote"; verdict: "blocks" }
  | { column: "aside"; verdict: "passes" | "blocks" };

/**
 * The carry rule (word-reach.md, `carry`): a new value ends every class; a written statement word ends only a `frame`,
 * *next* only a `thread`, and *by the way* both. A goodbye ends every class: a `frame` or an `address` at once and every
 * speaker's, since each speaker keeps their own; a `thread` or a `pointer` after the goodbye sentence, which still reads
 * it, so you can answer, agree or point back as you leave. A quote starts with nothing carried, and only a `pointer` or
 * an `address` enters your aside.
 */
export function carryRule(carry: TraitCarry, column: SlotColumn): CarryRuleCell {
  const own = carry === "frame" || carry === "address";
  switch (column) {
    case "newValue":
      return { column, verdict: "ends" };
    case "statementWord":
      return { column, verdict: carry === "frame" ? "ends" : "keeps" };
    case "byTheWay":
      return { column, verdict: carry === "frame" || carry === "thread" ? "ends" : "keeps" };
    case "next":
      return { column, verdict: carry === "thread" ? "ends" : "keeps" };
    case "goodbye":
      return own ? { column, verdict: "ends", everyone: true } : { column, verdict: "ends", eventSentence: "keeps" };
    case "kept":
      return { column, verdict: own ? "speaker" : "shared" };
    case "quote":
      return { column, verdict: "blocks" };
    case "aside":
      return { column, verdict: carry === "pointer" || carry === "address" ? "passes" : "blocks" };
    default:
      return assertNever(column);
  }
}

/**
 * The section that states each derived cell (every cell that is not an override), by slot: `all` for each column the
 * slot names no section of its own for.
 */
export const SLOT_CITES: Readonly<Record<SlotId, { all: string } & Partial<Record<SlotColumn, string>>>> = {
  carriedFrame: { all: CARRY, aside: ASIDES },
  topic: { all: TOPIC, quote: TOPIC_QUOTE },
  resume: { all: RESUME_STEM, aside: ASIDES },
  rolePointer: { all: POINTERS, aside: ASIDES },
  tag: { all: TAG, aside: ASIDES },
  standInBack: { all: BACK, aside: ASIDES },
  hookResume: { all: RESUME, aside: ASIDES },
  asOfResume: { all: AS_OF, aside: ASIDES },
  supposition: { all: CARRY, newValue: NOTIONAL_ENDS, quote: NOTIONAL, aside: ASIDES },
  sentenceBefore: { all: PAST, newValue: LINKERS, next: LINKERS },
  answer: { all: FILL, aside: ASIDES },
  listener: { all: VOCATIVE, quote: QUOTED_PERSON, aside: ASIDES },
  addressees: { all: SEVERAL },
};

/** A slot's cell, by column. */
type CellOf<C extends SlotColumn> = C extends EndEvent ? EndCell : C extends "kept" ? KeptCell : C extends "quote" ? QuoteCell : AsideCell;

/**
 * The cells the carry rule does not give, each with its cite, and every `unstated` cell, with what the code does today.
 * A goodbye ends a whole-stem resume, a role pointer, a tag and the topic at the goodbye sentence itself; the topic
 * reaches into an aside and the sentence before does not; a new call adds to who *you all* is; and the supposition is
 * shared, by either speaker.
 */
export const SLOT_OVERRIDES: Readonly<Partial<Record<SlotId, { [C in SlotColumn]?: CellOf<C> }>>> = {
  topic: { goodbye: { verdict: "ends", anchor: TOPIC }, aside: { verdict: "passes", anchor: ASIDE_TOPIC } },
  resume: { goodbye: { verdict: "ends", anchor: RESUME_STEM } },
  rolePointer: { goodbye: { verdict: "ends", anchor: POINTERS } },
  tag: { goodbye: { verdict: "ends", anchor: TAG } },
  supposition: { kept: { verdict: "shared", anchor: NOTIONAL } },
  sentenceBefore: { aside: { verdict: "blocks", anchor: ASIDES } },
  addressees: { newValue: { verdict: "keeps", anchor: SEVERAL } },
};

/** A rule cell with its anchor, as the table writes it. */
function citedCell(rule: CarryRuleCell, anchor: string): EndCell | KeptCell | QuoteCell | AsideCell {
  if (rule.column === "kept" || rule.column === "quote" || rule.column === "aside") return { verdict: rule.verdict, anchor } as KeptCell | QuoteCell | AsideCell;
  if (rule.verdict === "keeps") return { verdict: "keeps", anchor };
  return {
    verdict: "ends",
    anchor,
    ...(rule.everyone && { everyone: true as const }),
    ...(rule.eventSentence && { eventSentence: { verdict: rule.eventSentence, anchor } }),
  };
}

/** A cell: its override, or the carry rule's verdict with the cite map's anchor. */
function cellOf<C extends SlotColumn>(id: SlotId, column: C): CellOf<C> {
  const override = SLOT_OVERRIDES[id]?.[column];
  invariant(!(override && SLOT_CITES[id][column]), `discourse-slots.ts: ${id} × ${column} is an override and has a cite in the cite map; keep one`);
  if (override) return override as CellOf<C>;
  return citedCell(carryRule(SLOTS[id].carry, column), SLOT_CITES[id][column] ?? SLOT_CITES[id].all) as CellOf<C>;
}

/** The discourse slot table, derived. */
export const DISCOURSE_SLOTS: readonly SlotRow[] = SLOT_IDS.map((id) => {
  const { carry: _carry, ...row } = SLOTS[id];
  return {
    id,
    ...row,
    endedBy: Object.fromEntries((Object.keys(END_EVENTS) as EndEvent[]).map((event) => [event, cellOf(id, event)])) as Record<EndEvent, EndCell>,
    kept: cellOf(id, "kept"),
    quote: cellOf(id, "quote"),
    aside: cellOf(id, "aside"),
  };
});

const BY_ID = new Map(DISCOURSE_SLOTS.map((row) => [row.id, row]));

/** The discourse slot table's row for one slot. */
export function slotRow(id: SlotId): SlotRow {
  return BY_ID.get(id)!;
}

/** Whether the code ends the slot's value at the event (an unstated cell keeps today's behavior). */
export function endsAt(id: SlotId, event: EndEvent): boolean {
  const cell = slotRow(id).endedBy[event];
  return (cell.verdict === "unstated" ? cell.today : cell.verdict) === "ends";
}

/** Whether the sentence that is the event still reads the value the event ends (an unstated cell keeps today's behavior). */
export function eventSentenceReads(id: SlotId, event: EndEvent): boolean {
  const cell = slotRow(id).endedBy[event];
  if (cell.verdict !== "ends") return true;
  const own = cell.eventSentence;
  if (!own) return false;
  return (own.verdict === "unstated" ? own.today : own.verdict) === "keeps";
}

/**
 * When an event ends a slot's value: `never`; `now`, so the sentence that is the event reads it no more; or `after`,
 * so that sentence still reads it and the move after it does not.
 */
export type SlotEnd = "never" | "now" | "after";

/** When the event ends the slot's value, from its cell (an unstated cell keeps today's behavior). */
export function slotEnd(id: SlotId, event: EndEvent): SlotEnd {
  if (!endsAt(id, event)) return "never";
  return eventSentenceReads(id, event) ? "after" : "now";
}

/** Whether a goodbye ends every speaker's value, not only its own speaker's. */
export function goodbyeEndsEveryone(id: SlotId): boolean {
  const cell = slotRow(id).endedBy.goodbye;
  return cell.verdict === "ends" && cell.everyone === true;
}

/** Whether the value from outside a quote reaches a reading inside it (an unstated cell keeps today's behavior). */
export function reachesQuote(id: SlotId): boolean {
  const cell = slotRow(id).quote;
  return (cell.verdict === "unstated" ? cell.today : cell.verdict) === "passes";
}

/** Whether each speaker keeps a value of their own (an unstated cell keeps today's behavior). */
export function perSpeaker(id: SlotId): boolean {
  const cell = slotRow(id).kept;
  return (cell.verdict === "unstated" ? cell.today : cell.verdict) === "speaker";
}

/**
 * A cell's label: its verdict, `unstated (today: …)`, or `passes (today: blocks)`; an end cell with an event-sentence
 * cell adds `; the event sentence keeps` (or `ends`, or `unstated (today: …)`).
 */
export function slotCellLabel(cell: EndCell | KeptCell | QuoteCell | AsideCell): string {
  if (cell.verdict === "unstated") return `unstated (today: ${cell.today})`;
  if ("today" in cell && cell.today) return `${cell.verdict} (today: ${cell.today})`;
  const verdict = "everyone" in cell && cell.everyone ? `${cell.verdict} (every speaker's)` : cell.verdict;
  const own = "eventSentence" in cell ? cell.eventSentence : undefined;
  if (!own) return verdict;
  return `${verdict}; the event sentence ${own.verdict === "unstated" ? `unstated (today: ${own.today})` : own.verdict}`;
}

/** Whether a cell, or the event-sentence part of an end cell, is unstated. */
export function hasUnstated(cell: EndCell | KeptCell | QuoteCell | AsideCell): boolean {
  return cell.verdict === "unstated" || ("eventSentence" in cell && cell.eventSentence?.verdict === "unstated");
}

/** Every cell with its row and column, in table order. */
export function slotCells(): { id: SlotId; column: EndEvent | "kept" | "quote" | "aside"; cell: EndCell | KeptCell | QuoteCell | AsideCell }[] {
  return DISCOURSE_SLOTS.flatMap((row) => [
    ...(Object.keys(END_EVENTS) as EndEvent[]).map((column) => ({ id: row.id, column, cell: row.endedBy[column] })),
    { id: row.id, column: "kept" as const, cell: row.kept },
    { id: row.id, column: "quote" as const, cell: row.quote },
    { id: row.id, column: "aside" as const, cell: row.aside },
  ]);
}

/** The slot a link (`kind key`) reads, if any. */
export function slotOfLink(kindKey: string): SlotId | undefined {
  return DISCOURSE_SLOTS.find((row) => row.readBy.links.some((l) => (l.endsWith(":") ? kindKey.startsWith(l) : kindKey === l)))?.id;
}
