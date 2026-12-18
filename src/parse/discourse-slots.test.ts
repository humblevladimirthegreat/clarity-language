/**
 * The discourse slot table: every cell is stated with an anchor or `unstated` with today's behavior, and the cells the
 * code consults give today's behavior (interpreter.md#discourse-slots).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DISCOURSE_SLOTS,
  END_EVENTS,
  type EndEvent,
  endsAt,
  eventSentenceReads,
  goodbyeEndsEveryone,
  hasUnstated,
  perSpeaker,
  reachesQuote,
  SLOT_IDS,
  slotCellLabel,
  slotCells,
  slotEnd,
  slotOfLink,
} from "./discourse-slots.js";

describe("discourse slot table", () => {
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
