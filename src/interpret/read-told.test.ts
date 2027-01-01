// The one told is the subject an instruction leaves out (stand-in-vowels.md#stand-in): where the reader names them, and where it leaves the subject unsaid.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { sameReadings } from "./equal.js";
import { buildLog } from "./log.js";
import { normalize } from "./normalize.js";
import { allReadings, readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import type { Term } from "./types.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();

/** The words of a term: a noun's, or a list's members'. */
const words = (term: Term): string => (term.kind === "list" ? term.members.map(words).join(" ") : term.kind === "thing" ? term.head.raw : "word" in term ? term.word.raw : term.kind);

/** Who each claim of a text is told to, by the reading's id. */
function told(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { id, claim } of allReadings(readText(text, tables))) {
    if (claim.told) out[id] = `${claim.told.kind === "pronoun" ? claim.told.word.raw : ""} ${claim.told.kind === "pronoun" && claim.told.antecedent ? words(claim.told.antecedent) : "?"}`;
  }
  return out;
}

const answers = async (said: string, asked: Record<string, string>): Promise<void> => {
  const log = buildLog([{ speaker: "a", at: 0, text: said }], tables);
  for (const [question, right] of Object.entries(asked)) assert.equal((await follows(log, readText(question, tables)[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict, right, `${said} ? ${question}`);
};

describe("the one told is who an instruction leaves out", () => {
  it(ab("names the outer `/b/` after `dorl` / `dorm` and `durl` / `durm`, with no `/z/` inside"), () => {
    for (const word of [ab("dorl"), ab("dorm"), ab("durl"), ab("durm")]) assert.deepEqual(told(ab(`zazozon vezuyol balazun ${word} vehohel.`)), { "t:0.0/d": ab(`${word} balazun`) });
    // Each claim of a clause join that names no one, and a next sentence as the content.
    assert.deepEqual(told(ab("zazozon vezuyol balazun dorl vehohel xal zahelan vowurol.")), { "t:0.0/d/m0": ab("dorl balazun") });
    assert.deepEqual(told(ab("zazozon vezuyol balazun dorl. vehohel.")), { "t:0.1": ab("dorl balazun") });
    // Several told are the ones to do it, and a denial of the telling is not one of the doing.
    assert.deepEqual(told(ab("zazozon vezuyol balazun bahelan bam dorl vehohel.")), { "t:0.0/d": ab("dorl balazun bahelan") });
    assert.deepEqual(told(ab("zazozon vezuyol balazun bul dorl vehohel.")), { "t:0.0/d": ab("dorl balazun") });
  });

  it("leaves the subject unsaid everywhere else", () => {
    for (const text of [
      ab("zazozon vezuyol balazun dorl zahelan vehohel."),
      ab("zazozon vezuyol balazun darl vehohel."),
      ab("zazozon vezuyol balazun derl vehohel."),
      ab("zazozon valom dorl vehohel."),
      ab("zazozon valom durl vehohel."),
      ab("zazozon vezuyol el blalazun dorl vehohel."),
      ab("zazozon vowurol thahum blarl dalazun vayebel."),
      ab("zazozon vowurol balazun thovam blurl vehohel."),
    ]) assert.deepEqual(told(text), {}, text);
  });

  it("the normal pass makes the one told the subject, and the reading as written keeps it aside", () => {
    const text = ab("zazozon vezuyol balazun dorl vehohel.");
    const content = (readings: ReturnType<typeof readText>) => allReadings(readings).find((r) => r.id === "t:0.0/d")!.claim;
    assert.equal(content(readText(text, tables)).roles.subject, undefined);
    const outer = normalize(readText(text, tables));
    const claim = content(outer);
    assert.equal(claim.told, undefined);
    assert.equal(claim.roles.subject?.kind === "pronoun" ? claim.roles.subject.antecedent : undefined, outer[0]!.claim.roles.extraNoun);
    assert.equal(sameReadings(text, ab("zazozon vezuyol balazun dorl zalazur vehohel."), tables).verdict, "same");
    assert.equal(sameReadings(text, ab("zazozon vezuyol balazun dorl zazozor vehohel."), tables).verdict, "different");
  });

  it("the solver answers with the one told as the one to do it", async () => {
    await answers(ab("zazozon vezuyol balazun dorl vehohel."), {
      [ab("zazozon vezuyol balazun dorl zalazun vehohel.")]: "yes",
      [ab("zazozon vezuyol balazun dorl zahelan vehohel.")]: "unknown",
      [ab("zazozon vezuyol balazun dorl zazozon vehohel.")]: "unknown",
      [ab("zalazun vehohel.")]: "unknown",
    });
    await answers(ab("zazozon vezuyol balazun durl vehohel."), { [ab("zazozon vezuyol balazun durl zalazun vehohel.")]: "yes" });
    await answers(ab("zazozon vezuyol balazun dorl. vehohel."), { [ab("zazozon vezuyol balazun dorl zalazun vehohel.")]: "yes" });
    await answers(ab("zazozon valom dorl vehohel."), { [ab("zazozon valom dorl zazozon vehohel.")]: "unknown" });
  });

  it("each of several told is told to do it themselves", async () => {
    await answers(ab("zazozon vezuyol balazun bahelan bam dorl vehohel."), {
      [ab("zazozon vezuyol balazun dorl vehohel.")]: "yes",
      [ab("zazozon vezuyol balazun dorl zalazun vehohel.")]: "yes",
      [ab("zazozon vezuyol balazun dorl zahelan vehohel.")]: "unknown",
    });
    // A pointer to them in what they are told reads the same way.
    await answers(ab("zazozon vezuyol balazun bahelan bam darl zwuber vehohel."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "yes" });
  });

  it("whoever is told an *and* list is told each item of it (row 104)", async () => {
    await answers(ab("zazozon vezuyol balazun bahelan bam darl zalazun zahelan zam vehohel."), {
      [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "yes",
      [ab("zazozon vezuyol bahelan darl zahelan vehohel.")]: "yes",
      [ab("zazozon vezuyol balazun darl zazozor vehohel.")]: "unknown",
      [ab("zalazun vehohel.")]: "unknown",
    });
    await answers(ab("zazozon vezuyol balazun bahelan bam dorl vehohel vowurol vam."), { [ab("zazozon vezuyol bahelan dorl vowurol.")]: "yes", [ab("zazozon vezuyol balazun dorl zahelan vowurol.")]: "unknown" });
    // A clause join, with one told, with several told themselves, and with a list in one of its clauses.
    await answers(ab("zazozon vezuyol balazun darl zalazun vehohel xal zahelan vowurol."), { [ab("zazozon vezuyol balazun darl zahelan vowurol.")]: "yes", [ab("zazozon vezuyol balazun darl zahelan vehohel.")]: "unknown", [ab("zahelan vowurol.")]: "unknown" });
    for (const word of [ab("dorl"), ab("durl")]) await answers(ab(`zazozon vezuyol balazun bahelan bam ${word} vehohel xal vowurol.`), { [ab(`zazozon vezuyol balazun ${word} vehohel.`)]: "yes", [ab(`zazozon vezuyol bahelan ${word} vowurol.`)]: "yes", [ab(`zazozon vezuyol balazun ${word} zahelan vowurol.`)]: "unknown" });
    await answers(ab("zazozon vezuyol balazun darl zalazun zahelan zam vehohel xal zahelan vowurol."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "yes", [ab("zazozon vezuyol balazun darl zahelan vowurol.")]: "yes", [ab("zazozon vezuyol balazun darl zalazun vowurol.")]: "unknown" });
  });

  it("says nothing of one item of a denied telling, a question, a denial or a choice", async () => {
    await answers(ab("zazozon vezuyol vul balazun darl zalazun zahelan zam vehohel."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "unknown" });
    await answers(ab("zazozon vezuyol balazun derl zalazun zahelan zam vehohel."), { [ab("zazozon vezuyol balazun derl zalazun vehohel.")]: "unknown", [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "unknown" });
    await answers(ab("zazozon vezuyol balazun darl zalazun zahelan zam vehohel vul."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "unknown" });
    await answers(ab("zazozon vezuyol balazun bahelan bam darl zalazun vehohel xel zahelan vowurol."), { [ab("zazozon vezuyol balazun darl zalazun vehohel.")]: "unknown" });
  });
});
