/**
 * The discourse slot table: the derived table equals the one written by hand, cell for cell; every cell is stated with
 * an anchor or `unstated` with today's behavior; each override is a cell the carry rule does not give; and the cells the
 * code consults give today's behavior (interpreter.md#discourse-slots).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  type AsideCell,
  carryRule,
  DISCOURSE_SLOTS,
  END_EVENTS,
  type EndCell,
  type EndEvent,
  endsAt,
  eventSentenceReads,
  goodbyeEndsEveryone,
  hasUnstated,
  perSpeaker,
  reachesQuote,
  type SlotColumn,
  type SlotId,
  SLOT_IDS,
  SLOT_OVERRIDES,
  slotCellLabel,
  slotCells,
  slotEnd,
  slotOfLink,
  type SlotRow,
  SLOTS,
} from "./discourse-slots.js";
import { ab } from "../ageben-marks.js";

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

const asidePasses = (anchor: string): AsideCell => ({ verdict: "passes", anchor });
const asideBlocks: AsideCell = { verdict: "blocks", anchor: ASIDES };
const ends = (anchor: string): EndCell => ({ verdict: "ends", anchor });
const keeps = (anchor: string): EndCell => ({ verdict: "keeps", anchor });
const goodbyeEndsAfter = (anchor: string): EndCell => ({ verdict: "ends", anchor, eventSentence: { verdict: "keeps", anchor } });

/** The discourse slot table as it was written by hand, cell by cell: the derived table must equal it. */
const WRITTEN: readonly SlotRow[] = [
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
    readBy: { what: ab("a whole-stem resume on `-r` (`zazozor`, `zodozer`)", "-r"), links: ["anaphor anaphor:content"] },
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
    readBy: { what: ab("a role pointer (`zwuzer`, `zwudar`, `zwuzur`)"), links: ["anaphor anaphor:pointer"] },
    endedBy: { newValue: ends(POINTERS), statementWord: keeps(POINTERS), byTheWay: keeps(POINTERS), next: keeps(POINTERS), goodbye: ends(POINTERS) },
    kept: { verdict: "shared", anchor: POINTERS },
    quote: { verdict: "blocks", anchor: POINTERS },
    aside: asidePasses(ASIDES),
    anchors: [POINTERS],
  },
  {
    id: "tag",
    what: "the one each tag letter was given to",
    setBy: ab("a tag on `-l` or `-n` that assigns it (`zodozel zwal`, `zwal`, `zeyel zwan`)", "-l", "-n"),
    readBy: { what: ab("a tag recall on `-r`, `-m` or `-n` (`zwar`); the same link reads a bound tag, which lasts only its sentence", "-r", "-m", "-n"), links: ["anaphor anaphor:tag"] },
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
    readBy: { what: ab("a stand-in on `-rth`", "-rth"), links: ["standInBack lexReading:standInBack"] },
    endedBy: { newValue: ends(BACK), statementWord: keeps(BACK), byTheWay: keeps(BACK), next: keeps(BACK), goodbye: goodbyeEndsAfter(BACK) },
    kept: { verdict: "shared", anchor: BACK },
    quote: { verdict: "blocks", anchor: BACK },
    aside: asidePasses(ASIDES),
    anchors: [BACK],
  },
  {
    id: "hookResume",
    what: ab("the latest landmark, whatever named it (a stacked `-r` hook looks first for the latest an extra-noun hook with its vowels named; a hooked join on `/h/` takes the latest time landmark)", "-r"),
    setBy: "an extra-noun hook with a landmark, a word that hosts a `bl-` word, or a hooked join with its landmark",
    readBy: { what: ab("an extra-noun hook on `-r` (`er`, `aor`), and a hooked join with `r` (`zerxual`, `hurxal`)", "-r"), links: ["hookResume hookJob:resume", "anaphor anaphor:landmark"] },
    endedBy: { newValue: ends(RESUME), statementWord: keeps(RESUME), byTheWay: keeps(RESUME), next: keeps(RESUME), goodbye: goodbyeEndsAfter(RESUME) },
    kept: { verdict: "shared", anchor: RESUME },
    quote: { verdict: "blocks", anchor: RESUME },
    aside: asidePasses(ASIDES),
    anchors: [RESUME, "hooked-joins.md#hooked-joins-point-back"],
  },
  {
    id: "asOfResume",
    what: "the latest as-of pair of each letter (`/h/`, `/ɡ/`, `/w/`, `/th/`), ledger or bookmark, with its `/b/` snapshot",
    setBy: ab("an as-of word on `-m` and its snapshot (`henam bl_#22,7`, `hunom …`)", "-m"),
    readBy: { what: ab("an as-of word on `-r` of the same letter (`henar`, `hunor`)", "-r"), links: ["anaphor anaphor:asOf"] },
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
    setBy: ab("a call (`/y/` + a name or title in `-n`)", "-n"),
    readBy: { what: ab("singular `awa` (*you*, `zawan`) in any role"), links: ["listener slot:listener"] },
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
    setBy: ab("a call (`/y/` + a name or title in `-n`), which adds the people it names; a new call never ends the value", "-n"),
    readBy: { what: ab("plural `awanx` (*you all*, `zawanx`) in any role"), links: ["addressees slot:addressees"] },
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

describe("discourse slot table", () => {
  it("is derived from the slots' carry classes, equal to the table written by hand, cell for cell", () => {
    assert.deepEqual(DISCOURSE_SLOTS, WRITTEN);
  });

  it("keeps as an override only a cell the carry rule does not give, or one no page states", () => {
    const redundant = Object.entries(SLOT_OVERRIDES).flatMap(([id, cells]) =>
      Object.entries(cells ?? {}).flatMap(([column, cell]) => {
        if (cell.verdict === "unstated" || ("today" in cell && cell.today !== undefined)) return [];
        const rule = carryRule(SLOTS[id as SlotId].carry, column as SlotColumn);
        const own = (key: "everyone" | "eventSentence") => (key in cell ? (cell as Record<string, unknown>)[key] !== undefined : false);
        const same = rule.verdict === cell.verdict && ("everyone" in rule ? rule.everyone !== undefined : false) === own("everyone") && ("eventSentence" in rule ? rule.eventSentence !== undefined : false) === own("eventSentence");
        return same ? [`${id} ${column}`] : [];
      }),
    );
    assert.deepEqual(redundant, []);
  });

  it("gives each class its cells by the carry rule", () => {
    const columns: readonly SlotColumn[] = [...(Object.keys(END_EVENTS) as EndEvent[]), "kept", "quote", "aside"];
    const line = (carry: "frame" | "thread" | "pointer" | "address") =>
      columns
        .map((column) => {
          const cell = carryRule(carry, column);
          const extra = "everyone" in cell && cell.everyone ? " everyone" : "eventSentence" in cell && cell.eventSentence ? " after" : "";
          return `${column} ${cell.verdict}${extra}`;
        })
        .join(", ");
    // A statement word ends only a frame, *next* only a thread, *by the way* both; a goodbye ends a frame or an address at
    // once and every speaker's, a thread or a pointer after the goodbye sentence; a pointer or an address enters your aside.
    assert.deepEqual(
      (["frame", "thread", "pointer", "address"] as const).map(line),
      [
        "newValue ends, statementWord ends, byTheWay ends, next keeps, goodbye ends everyone, kept speaker, quote blocks, aside blocks",
        "newValue ends, statementWord keeps, byTheWay ends, next ends, goodbye ends after, kept shared, quote blocks, aside blocks",
        "newValue ends, statementWord keeps, byTheWay keeps, next keeps, goodbye ends after, kept shared, quote blocks, aside passes",
        "newValue ends, statementWord keeps, byTheWay keeps, next keeps, goodbye ends everyone, kept speaker, quote blocks, aside passes",
      ],
    );
  });

  it("has one row per slot", () => {
    assert.deepEqual(
      DISCOURSE_SLOTS.map((row) => row.id),
      SLOT_IDS,
    );
  });

  it("cites a section for every stated cell and row, and none for an unstated cell, and lists no unstated cell", () => {
    const anchor = /^[a-z-]+\.md#[a-z0-9-]+$/;
    const cited = (verdict: string, at: string) => (verdict === "unstated" ? at === "" : anchor.test(at));
    const bad = slotCells().flatMap(({ id, column, cell }) => {
      const own = "eventSentence" in cell ? cell.eventSentence : undefined;
      return [
        ...(cited(cell.verdict, cell.anchor) ? [] : [`${id} ${column}`]),
        ...(!own || cited(own.verdict, own.anchor) ? [] : [`${id} ${column} event sentence`]),
      ];
    });
    for (const row of DISCOURSE_SLOTS) if (row.anchors.length === 0 || !row.anchors.every((a) => anchor.test(a))) bad.push(row.id);
    assert.deepEqual(bad, []);
    const open = slotCells()
      .filter(({ cell }) => hasUnstated(cell))
      .map(({ id, column, cell }) => `${id} ${column}: ${slotCellLabel(cell)}`);
    assert.deepEqual(open, []);
    assert.equal(slotCellLabel(DISCOURSE_SLOTS.find((row) => row.id === "answer")!.endedBy.goodbye), "ends; the event sentence keeps");
  });

  it("keeps today's behavior where the code consults it", () => {
    // Carried frames: each speaker keeps their own; a statement word, by the way and a goodbye end it, a goodbye everyone's
    // (evidentiality.md#carry-forward: *next* is not one). The supposition is its owner's carried NOTIONAL frame, so its
    // end events are the carried frame's; another speaker can still ask inside it. A goodbye ends every slot
    // (word-endings.md#greeting), but the goodbye sentence itself still reads `-rth`, hook `-r`, the as-of pairs, the
    // sentence before and the question it answers. A `yal` sentence keeps the point-backs, the sentence before and the answer
    // (questions.md#fill-ask); *by the way* and *next* are linkers, so they answer nothing; *next* clears the topic
    // (topic.md#topic). Who *you* is ends only at a new call or anyone's goodbye (speech-moves.md#vocative), who *you all*
    // is only at a goodbye (collectives.md#addressing-several-people). Nothing from outside reaches into a quote; only
    // point-backs, the topic and who *you* is reach into an aside (spans.md#asides-th).
    const events = Object.keys(END_EVENTS) as EndEvent[];
    const summary = DISCOURSE_SLOTS.map(({ id, aside }) =>
      [
        `${id}: ends at ${events.filter((event) => endsAt(id, event)).join(" ")}${goodbyeEndsEveryone(id) ? " (every speaker's)" : ""}`,
        ...(eventSentenceReads(id, "goodbye") ? ["the goodbye sentence reads it"] : []),
        perSpeaker(id) ? "per speaker" : "shared",
        reachesQuote(id) ? "reaches a quote" : "no quote",
        `aside ${slotCellLabel(aside)}`,
      ].join("; "),
    );
    assert.deepEqual(summary, [
      "carriedFrame: ends at newValue statementWord byTheWay goodbye (every speaker's); per speaker; no quote; aside blocks",
      "topic: ends at newValue byTheWay next goodbye; shared; no quote; aside passes",
      "resume: ends at newValue goodbye; shared; no quote; aside passes",
      "rolePointer: ends at newValue goodbye; shared; no quote; aside passes",
      "tag: ends at newValue goodbye; shared; no quote; aside passes",
      "standInBack: ends at newValue goodbye; the goodbye sentence reads it; shared; no quote; aside passes",
      "hookResume: ends at newValue goodbye; the goodbye sentence reads it; shared; no quote; aside passes",
      "asOfResume: ends at newValue goodbye; the goodbye sentence reads it; shared; no quote; aside passes",
      "supposition: ends at newValue statementWord byTheWay goodbye (every speaker's); shared; no quote; aside blocks",
      "sentenceBefore: ends at newValue goodbye; the goodbye sentence reads it; shared; no quote; aside blocks",
      "answer: ends at newValue byTheWay next goodbye; the goodbye sentence reads it; shared; no quote; aside blocks",
      "listener: ends at newValue goodbye (every speaker's); per speaker; no quote; aside passes",
      "addressees: ends at goodbye (every speaker's); per speaker; no quote; aside passes",
    ]);
  });

  it("says when each event ends a slot: at its own sentence, or at the move after it", () => {
    // A goodbye ends the point-backs, the as-of pairs, the sentence before and the answer only after the goodbye
    // sentence, which still reads them (word-endings.md#greeting); *next* and *by the way* end the topic at once.
    const ends = (event: EndEvent) => SLOT_IDS.map((id) => `${id} ${slotEnd(id, event)}`).filter((line) => !line.endsWith(" never"));
    assert.deepEqual(ends("goodbye"), [
      "carriedFrame now", "topic now", "resume now", "rolePointer now", "tag now", "standInBack after", "hookResume after", "asOfResume after",
      "supposition now", "sentenceBefore after", "answer after", "listener now", "addressees now",
    ]);
    assert.deepEqual(ends("next"), ["topic now", "answer now"]);
  });

  it("names the slot each reading link reads", () => {
    const links: [string, string | undefined][] = [
      ["carriedFrame carry:channel", "carriedFrame"],
      ["standInBack lexReading:standInBack", "standInBack"],
      ["polar edge:polar", "sentenceBefore"],
      ["anaphor anaphor:content", "resume"],
      ["anaphor anaphor:pointer", "rolePointer"],
      ["anaphor anaphor:tag", "tag"],
      ["anaphor anaphor:topic", "topic"],
      // The one landmark store: a free point-back hook and a hooked join's point-back read the same slot.
      ["hookResume hookJob:resume", "hookResume"],
      ["anaphor anaphor:landmark", "hookResume"],
      ["standIn lexReading:standIn", undefined],
      // Assigning a tag sets the slot; it reads none.
      ["tag slot:tag", undefined],
    ];
    assert.deepEqual(
      links.map(([link]) => [link, slotOfLink(link)]),
      links,
    );
  });
});
