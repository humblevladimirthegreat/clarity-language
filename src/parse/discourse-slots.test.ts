/**
 * The discourse slot table: every cell is stated with an anchor or `unstated` with today's behavior, and the cells the
 * code consults give today's behavior (interpreter.md#discourse-slots).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DISCOURSE_SLOTS, endsAt, eventSentenceReads, goodbyeEndsEveryone, hasUnstated, perSpeaker, reachesQuote, SLOT_IDS, slotCellLabel, slotCells, slotOfLink } from "./discourse-slots.js";

describe("discourse slot table", () => {
  it("has one row per slot", () => {
    assert.deepEqual(
      DISCOURSE_SLOTS.map((row) => row.id),
      SLOT_IDS,
    );
  });

  it("cites a section for every stated cell and row, and none for an unstated cell", () => {
    const anchor = /^[a-z-]+\.md#[a-z0-9-]+$/;
    for (const { id, column, cell } of slotCells()) {
      if (cell.verdict === "unstated") assert.equal(cell.anchor, "", `${id} ${column}`);
      else assert.match(cell.anchor, anchor, `${id} ${column}`);
      const own = "eventSentence" in cell ? cell.eventSentence : undefined;
      if (own?.verdict === "unstated") assert.equal(own.anchor, "", `${id} ${column} event sentence`);
      else if (own) assert.match(own.anchor, anchor, `${id} ${column} event sentence`);
    }
    for (const row of DISCOURSE_SLOTS) {
      assert.ok(row.anchors.length > 0, row.id);
      for (const a of row.anchors) assert.match(a, anchor, row.id);
    }
  });

  it("keeps today's behavior where the code consults it", () => {
    // Carried frames: each speaker keeps their own; a statement word, by the way and a goodbye end it, a goodbye everyone's.
    assert.equal(perSpeaker("carriedFrame"), true);
    for (const event of ["newValue", "statementWord", "byTheWay", "goodbye"] as const) assert.equal(endsAt("carriedFrame", event), true, event);
    assert.equal(goodbyeEndsEveryone("carriedFrame"), true);
    // Point-backs look past a speaker change.
    assert.equal(perSpeaker("standInBack"), false);
    assert.equal(perSpeaker("hookResume"), false);
    assert.equal(perSpeaker("asOfResume"), false);
  });

  it("ends a supposition with its owner's NOTIONAL frame, and shares it", () => {
    // The supposition is its owner's carried NOTIONAL frame (carriedFrames' `suppositions`), so its end events are the
    // carried frame's; another speaker can still ask inside it.
    for (const event of ["newValue", "statementWord", "byTheWay", "goodbye"] as const) assert.equal(endsAt("supposition", event), endsAt("carriedFrame", event), event);
    assert.equal(goodbyeEndsEveryone("supposition"), true);
    assert.equal(perSpeaker("supposition"), false);
  });

  it("ends every slot at a goodbye, the carried frame and the supposition for every speaker", () => {
    // A goodbye ends the conversation (word-endings.md#greeting): nothing after it reads a value set before it.
    for (const id of DISCOURSE_SLOTS.map((row) => row.id)) assert.equal(endsAt(id, "goodbye"), true, id);
    // The goodbye sentence itself still reads `-rth`, hook `-r`, the sentence before and the question it answers, so you
    // can answer, agree or point back as you leave; for the other slots no page states the goodbye sentence, so they end there.
    const event = DISCOURSE_SLOTS.filter((row) => eventSentenceReads(row.id, "goodbye")).map((row) => row.id);
    assert.deepEqual(event, ["standInBack", "hookResume", "asOfResume", "sentenceBefore", "answer"]);
  });

  it("names the slot each reading link reads", () => {
    assert.equal(slotOfLink("carriedFrame carry:channel"), "carriedFrame");
    assert.equal(slotOfLink("standInBack lexReading:standInBack"), "standInBack");
    assert.equal(slotOfLink("polar edge:polar"), "sentenceBefore");
    assert.equal(slotOfLink("anaphor anaphor:content"), "resume");
    assert.equal(slotOfLink("anaphor anaphor:pointer"), "rolePointer");
    assert.equal(slotOfLink("anaphor anaphor:tag"), "tag");
    assert.equal(slotOfLink("anaphor anaphor:topic"), "topic");
    assert.equal(slotOfLink("standIn lexReading:standIn"), undefined);
    // Assigning a tag sets the slot; it reads none.
    assert.equal(slotOfLink("tag slot:tag"), undefined);
  });

  it("ends who *you* is only at a new call or anyone's goodbye, and keeps one per speaker", () => {
    // speech-moves.md#vocative: *you* is whoever you last called, until you call someone else or someone says goodbye.
    const ended = (["newValue", "statementWord", "byTheWay", "next", "goodbye"] as const).filter((e) => endsAt("listener", e));
    assert.deepEqual(ended, ["newValue", "goodbye"]);
    assert.equal(goodbyeEndsEveryone("listener"), true);
    assert.equal(perSpeaker("listener"), true);
  });

  it("lets nothing from outside into a quote", () => {
    for (const row of DISCOURSE_SLOTS) assert.equal(reachesQuote(row.id), false, row.id);
    assert.equal(slotCellLabel(DISCOURSE_SLOTS.find((row) => row.id === "standInBack")!.quote), "blocks");
    assert.equal(slotCellLabel(DISCOURSE_SLOTS.find((row) => row.id === "hookResume")!.quote), "blocks");
  });

  it("lets only point-backs, the topic and who *you* is into an aside", () => {
    // spans.md#asides-th: a pronoun or other pointer in an aside may point back to the outer sentence or before it.
    const aside = DISCOURSE_SLOTS.map((row) => `${row.id}: ${slotCellLabel(row.aside)}`);
    assert.deepEqual(aside, [
      "carriedFrame: blocks",
      "topic: passes",
      "resume: passes",
      "rolePointer: passes",
      "tag: passes",
      "standInBack: passes",
      "hookResume: passes",
      "asOfResume: passes",
      "supposition: blocks",
      "sentenceBefore: blocks",
      "answer: blocks",
      "listener: passes",
      "addressees: passes",
    ]);
  });

  it("ends who *you all* is only at anyone's goodbye, and keeps one per speaker", () => {
    // collectives.md#addressing-several-people: a later call adds to the people you are addressing, and a goodbye ends it.
    const ended = (["newValue", "statementWord", "byTheWay", "next", "goodbye"] as const).filter((e) => endsAt("addressees", e));
    assert.deepEqual(ended, ["goodbye"]);
    assert.equal(goodbyeEndsEveryone("addressees"), true);
    assert.equal(perSpeaker("addressees"), true);
  });

  it("keeps a point-back, the sentence before and the answer over a written statement word", () => {
    // A `yal` sentence still reads them: a reply opening with any statement word (`yal`, `yam`, `yar`) answers
    // (questions.md#fill-ask), and `yal xezem …` links to the sentence before; *by the way* is a linker, so it reads the
    // sentence before but answers nothing.
    for (const id of ["standInBack", "hookResume", "asOfResume", "sentenceBefore", "answer"] as const) assert.equal(endsAt(id, "statementWord"), false, id);
    for (const id of ["standInBack", "hookResume", "asOfResume", "sentenceBefore"] as const) assert.equal(endsAt(id, "byTheWay"), false, id);
    assert.equal(endsAt("answer", "byTheWay"), true);
    for (const id of ["sentenceBefore", "answer"] as const) assert.equal(perSpeaker(id), false, id);
  });

  it("ends only the topic and the answer at *next*", () => {
    // *next* clears the topic (topic.md#topic) and, as a linker, answers nothing (questions.md#fill-ask); the carried
    // frame has four end events and *next* is not one (evidentiality.md#carry-forward).
    const ended = DISCOURSE_SLOTS.filter((row) => endsAt(row.id, "next")).map((row) => row.id);
    assert.deepEqual(ended, ["topic", "answer"]);
  });

  it("lists the unstated cells", () => {
    const open = slotCells()
      .filter(({ cell }) => hasUnstated(cell))
      .map(({ id, column, cell }) => `${id} ${column}: ${slotCellLabel(cell)}`);
    assert.deepEqual(open, []);
    assert.equal(slotCellLabel(DISCOURSE_SLOTS.find((row) => row.id === "answer")!.endedBy.goodbye), "ends; the event sentence keeps");
  });
});
