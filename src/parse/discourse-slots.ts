/**
 * The discourse slots (interpreter.md#discourse-slots): each piece of state that crosses a period, with what sets it,
 * what reads it, what ends it, whether each speaker keeps their own, and whether it reaches into a quote or an aside.
 * Nothing inside an aside sets a slot (spans.md#asides-th). Each cell
 * cites the section that states it; a cell no page states is `unstated` and keeps what the code does today, which it
 * names, as in the boundary table (interpreter.md#boundaries).
 *
 * Consulted by `carriedFrames` (carry.ts) for its end events and its per-speaker rule, and by the reader's
 * `pointBackLinks` (read.ts) for whether a point-back looks past a speaker change or out of a quote. The `supposition`
 * row's end events are its owner's carried NOTIONAL frame's, so `carriedFrames` keeps it (`suppositions`); its test holds
 * the two rows' end cells equal.
 */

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

/** Every slot, in the table's row order. */
export const SLOT_IDS: readonly SlotId[] = ["carriedFrame", "topic", "resume", "rolePointer", "tag", "standInBack", "hookResume", "asOfResume", "supposition", "sentenceBefore", "answer", "listener", "addressees"];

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

/** Stated as passing into an aside: a back reference in it reads the value where the aside sits. */
const asidePasses = (anchor: string): AsideCell => ({ verdict: "passes", anchor });
const asideBlocks: AsideCell = { verdict: "blocks", anchor: ASIDES };

const ends = (anchor: string): EndCell => ({ verdict: "ends", anchor });
const keeps = (anchor: string): EndCell => ({ verdict: "keeps", anchor });
/**
 * A goodbye ends the value for the sentences after it; the goodbye sentence itself still reads it, so you can answer,
 * agree or point back as you leave (the anchor states both).
 */
const goodbyeEndsAfter = (anchor: string): EndCell => ({ verdict: "ends", anchor, eventSentence: { verdict: "keeps", anchor } });

/** The discourse slot table. */
export const DISCOURSE_SLOTS: readonly SlotRow[] = [
  {
    id: "carriedFrame",
    what: "the carried frame: a channel, holder or NOTIONAL, a dated channel with its offset",
    setBy: "a channel, NOTIONAL or holder on a statement's main clause",
    readBy: { what: "a later statement with no such frame of its own", links: ["carriedFrame carry:"] },
    endedBy: {
      newValue: ends(CARRY),
      statementWord: ends(CARRY),
      byTheWay: ends(CARRY),
      next: keeps(CARRY),
      goodbye: { verdict: "ends", anchor: CARRY, everyone: true },
    },
    kept: { verdict: "speaker", anchor: CARRY },
    quote: { verdict: "blocks", anchor: CARRY },
    aside: asideBlocks,
    anchors: [CARRY, "holder.md#naming-a-holder", NOTIONAL, "dated-channel.md#counting-from-now"],
  },
  {
    id: "topic",
    what: "the topic",
    setBy: "an `/x/` introduce or return at the start of a sentence",
    readBy: { what: "the topic pronoun", links: ["anaphor anaphor:topic"] },
    endedBy: { newValue: ends(TOPIC), statementWord: keeps(TOPIC), byTheWay: ends(TOPIC), next: ends(TOPIC), goodbye: ends(TOPIC) },
    kept: { verdict: "shared", anchor: TOPIC },
    quote: { verdict: "blocks", anchor: TOPIC_QUOTE },
    aside: asidePasses(ASIDE_TOPIC),
    anchors: [TOPIC, "topic.md#topic-pronoun"],
  },
  {
    id: "resume",
    what: "the latest word with each stem (a sense-pinned resume, the latest of that sense)",
    setBy: "a word with the stem, its own kind first, then any",
    readBy: { what: "a whole-stem resume on `-r` (`zazozor`, `zodozer`)", links: ["anaphor anaphor:content"] },
    endedBy: { newValue: ends(RESUME_STEM), statementWord: keeps(RESUME_STEM), byTheWay: keeps(RESUME_STEM), next: keeps(RESUME_STEM), goodbye: ends(RESUME_STEM) },
    kept: { verdict: "shared", anchor: RESUME_STEM },
    quote: { verdict: "blocks", anchor: RESUME_STEM },
    aside: asidePasses(ASIDES),
    anchors: [RESUME_STEM, "resume-sense.md#resume-sense"],
  },
  {
    id: "rolePointer",
    what: "who filled each part (doer, the one it happens to, the one told) in the latest sentence with someone in it",
    setBy: "a sentence with someone in that part",
    readBy: { what: "a role pointer (`zwuzer`, `zwudar`, `zwuzur`)", links: ["anaphor anaphor:pointer"] },
    endedBy: { newValue: ends(POINTERS), statementWord: keeps(POINTERS), byTheWay: keeps(POINTERS), next: keeps(POINTERS), goodbye: ends(POINTERS) },
    kept: { verdict: "shared", anchor: POINTERS },
    quote: { verdict: "blocks", anchor: POINTERS },
    aside: asidePasses(ASIDES),
    anchors: [POINTERS],
  },
  {
    id: "tag",
    what: "the one each tag letter was given to",
    setBy: "a tag on `-l` or `-n` that assigns it (`zodozel zwal`, `zwal`, `zeyel zwan`)",
    readBy: { what: "a tag recall on `-r`, `-m` or `-n` (`zwar`); the same link reads a bound tag, which lasts only its sentence", links: ["anaphor anaphor:tag"] },
    endedBy: { newValue: ends(TAG), statementWord: keeps(TAG), byTheWay: keeps(TAG), next: keeps(TAG), goodbye: ends(TAG) },
    kept: { verdict: "shared", anchor: TAG },
    quote: { verdict: "blocks", anchor: TAG },
    aside: asidePasses(ASIDES),
    anchors: [TAG],
  },
  {
    id: "standInBack",
    what: "the latest content per act vowel",
    setBy: "a sentence, by its act vowel (none states), or a dependent a stand-in of that vowel fills",
    readBy: { what: "a stand-in on `-rth`", links: ["standInBack lexReading:standInBack"] },
    endedBy: { newValue: ends(BACK), statementWord: keeps(BACK), byTheWay: keeps(BACK), next: keeps(BACK), goodbye: goodbyeEndsAfter(BACK) },
    kept: { verdict: "shared", anchor: BACK },
    quote: { verdict: "blocks", anchor: BACK },
    aside: asidePasses(ASIDES),
    anchors: [BACK],
  },
  {
    id: "hookResume",
    what: "the latest landmark, whatever named it (a stacked `-r` hook looks first for the latest an extra-noun hook with its vowels named; a hooked join on `/h/` takes the latest time landmark)",
    setBy: "an extra-noun hook with a landmark, a word that hosts a `bl-` word, or a hooked join with its landmark",
    readBy: { what: "an extra-noun hook on `-r` (`er`, `aor`), and a hooked join with `r` (`zerxual`, `hurxal`)", links: ["hookResume hookJob:resume", "anaphor anaphor:landmark"] },
    endedBy: { newValue: ends(RESUME), statementWord: keeps(RESUME), byTheWay: keeps(RESUME), next: keeps(RESUME), goodbye: goodbyeEndsAfter(RESUME) },
    kept: { verdict: "shared", anchor: RESUME },
    quote: { verdict: "blocks", anchor: RESUME },
    aside: asidePasses(ASIDES),
    anchors: [RESUME, "hooked-joins.md#hooked-joins-point-back"],
  },
  {
    id: "asOfResume",
    what: "the latest as-of pair of each letter (`/h/`, `/ɡ/`, `/w/`, `/th/`), ledger or bookmark, with its `/b/` snapshot",
    setBy: "an as-of word on `-m` and its snapshot (`henam bl_#22,7`, `hunom …`)",
    readBy: { what: "an as-of word on `-r` of the same letter (`henar`, `hunor`)", links: ["anaphor anaphor:asOf"] },
    endedBy: { newValue: ends(AS_OF), statementWord: keeps(AS_OF), byTheWay: keeps(AS_OF), next: keeps(AS_OF), goodbye: goodbyeEndsAfter(AS_OF) },
    kept: { verdict: "shared", anchor: AS_OF },
    quote: { verdict: "blocks", anchor: AS_OF },
    aside: asidePasses(ASIDES),
    anchors: [AS_OF, "as-of.md#stance-as-of"],
  },
  {
    id: "supposition",
    what: "the NOTIONAL supposition a question points to: the latest NOTIONAL frame still in force, by either speaker",
    setBy: "a stated reading with a NOTIONAL frame; its owner's carried NOTIONAL frame, so the owner's events end it",
    readBy: { what: "a question with a NOTIONAL frame", links: ["supposition link:supposition"] },
    endedBy: {
      newValue: ends(NOTIONAL_ENDS),
      statementWord: ends(CARRY),
      byTheWay: ends(CARRY),
      next: keeps(CARRY),
      goodbye: { verdict: "ends", anchor: CARRY, everyone: true },
    },
    kept: { verdict: "shared", anchor: NOTIONAL },
    quote: { verdict: "blocks", anchor: NOTIONAL },
    aside: asideBlocks,
    anchors: [NOTIONAL, NOTIONAL_ENDS, CARRY],
  },
  {
    id: "sentenceBefore",
    what: "the sentence before",
    setBy: "every sentence",
    readBy: {
      what: "a sentence linker, a discourse hook, a polar word, a short reply (its rebuilt clause, `read-reply.ts`)",
      links: ["linker unit:linker", "discourse edge:hook", "discourse hookJob:discourse", "polar edge:polar"],
    },
    endedBy: { newValue: ends(LINKERS), statementWord: keeps(PAST), byTheWay: keeps(PAST), next: keeps(LINKERS), goodbye: goodbyeEndsAfter(PAST) },
    kept: { verdict: "shared", anchor: PAST },
    quote: { verdict: "blocks", anchor: PAST },
    aside: asideBlocks,
    anchors: [LINKERS, PAST, "hooks.md#discourse-hooks", "questions.md#polar-particle"],
  },
  {
    id: "answer",
    what: "the question an answer fills",
    setBy: "a question",
    readBy: { what: "the reply right after it", links: ["answer answer:answer"] },
    endedBy: { newValue: ends(FILL), statementWord: keeps(FILL), byTheWay: ends(FILL), next: ends(FILL), goodbye: goodbyeEndsAfter(FILL) },
    kept: { verdict: "shared", anchor: FILL },
    quote: { verdict: "blocks", anchor: FILL },
    aside: asideBlocks,
    anchors: [FILL],
  },
  {
    id: "listener",
    what: "who *you* is: the one the speaker last called; with no call and two people talking, the other one",
    setBy: "a call (`/y/` + a name or title in `-n`)",
    readBy: { what: "singular `awa` (*you*, `zawan`) in any role", links: ["listener slot:listener"] },
    endedBy: {
      newValue: ends(VOCATIVE),
      statementWord: keeps(VOCATIVE),
      byTheWay: keeps(VOCATIVE),
      next: keeps(VOCATIVE),
      goodbye: { verdict: "ends", anchor: VOCATIVE, everyone: true },
    },
    kept: { verdict: "speaker", anchor: VOCATIVE },
    quote: { verdict: "blocks", anchor: QUOTED_PERSON },
    aside: asidePasses(ASIDES),
    anchors: [VOCATIVE],
  },
  {
    id: "addressees",
    what: "who *you all* is: everyone the speaker's calls named; with no call, everyone else in the conversation",
    setBy: "a call (`/y/` + a name or title in `-n`), which adds the people it names; a new call never ends the value",
    readBy: { what: "plural `awanx` (*you all*, `zawanx`) in any role", links: ["addressees slot:addressees"] },
    endedBy: {
      newValue: keeps(SEVERAL),
      statementWord: keeps(SEVERAL),
      byTheWay: keeps(SEVERAL),
      next: keeps(SEVERAL),
      goodbye: { verdict: "ends", anchor: SEVERAL, everyone: true },
    },
    kept: { verdict: "speaker", anchor: SEVERAL },
    quote: { verdict: "blocks", anchor: SEVERAL },
    aside: asidePasses(SEVERAL),
    anchors: [SEVERAL],
  },
];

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
