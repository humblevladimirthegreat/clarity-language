/**
 * The realizer on short replies and blank answers: a reply is written as the
 * parts it said, never as the clause the reader rebuilds (fill-ask-jobs.md#short-replies, questions.md#fill-ask).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { tripEntry } from "../round-trip/round-trip.js";
import { project } from "./meaning.js";

const tables = loadDefaultTables();

/** A text's round trip: its verdict and the realized text's last sentence, the reply. */
function trip(text: string): { verdict: string; realized?: string | undefined } {
  const readings = readTurn(text, tables);
  const out = tripEntry({ ageben: text, source: "test", readings, meanings: project(readings, tables) }, tables);
  return { verdict: out.verdict, realized: out.realized && lastSentence(out.realized) };
}

/** A text's last sentence (`yel bar zahelan vowurol. bazozon.` → `bazozon.`). */
const lastSentence = (text: string): string => text.match(/[^.?!]+[.?!]?$/)![0]!.trim();

describe("realizer: short replies", () => {
  it("marks a reading that holds a term of the sentence before as a reply to it, and no other", () => {
    const [question, answer] = project(readTurn("yel bar zahelan vowurol. bazozon.", tables), tables);
    assert.equal(answer!.replyTo, question);
    assert.equal(question!.replyTo, undefined);
    const [, full] = project(readTurn("yel bar zahelan vowurol. zahelan vowurol bazozon.", tables), tables);
    assert.equal(full!.replyTo, undefined);
  });

  it("writes each reply as the parts it said", () => {
    /** Each text with its realized last sentence, when that is not the text's own last sentence. */
    const cases: [string, string?][] = [
      // A blank answer as the words that fill the blanks.
      ["yel bar zahelan vowurol. bazozon."],
      ["yel zar vowurol. zazozon zahelan zal."],
      ["yel var zazozon. vowurol."],
      ["yel zar dar vayebel. zazozon dodozel."],
      ["yel zar vowurol. zazozon ewem zahelan."],
      // A short reply as the words it said, a chain of replies each on its own.
      ["zodozer gelazem. gamezem."],
      ["yel zahelan vowurol vul. har."],
      ["yel zodozel gelazem. thomam."],
      ["zazozon vowurol. zalazun."],
      ["zazozon vowurol. har. hual."],
      // A lone vul as its denial alone, after a question, a claim, a verbless claim, a denied predicate or a joined verb.
      ["yel zahelan vowurol. vul."],
      ["zazozon vowurol. vul."],
      ["zodozer gelazem. vul."],
      ["zalazun gorel blazozon. vul."],
      ["zodozer gelazem gul. vul."],
      ["zodozer gelazem gamahum gal. vul."],
      ["zahelan vowurol veruvol val. vul."],
      // The asked `har` blank by its fill-ask gloss, first in the body, and the reply after it.
      ["yel har zahelan vowurol. hanurul."],
      ["yel har zahelan vowurol. hal."],
      ["yel hor zayan vowurol."],
      ["yel her zawan havem vowurol."],
      ["yel zahelan vowurol har.", "yel har zahelan vowurol."],
      // A reply to an asked /w/ restrictor as the restrictor word alone.
      ["yel war guzemel zazozon. wal."],
      // A stand-in for a clause an extra noun hosts as its word, the clause right after it.
      ["yel zazozon vowurol ul blar. ul blarl zalazun vezuvel."],
      ["zazozon vowurol ul blarl zalazun vezuvel."],
      // A lone /w/ reply as its /w/ word alone, the adjective it grades or restricts carried.
      ["zodozer welazem gelazem. wamezem."],
      ["zazozon guzemel. wal."],
      ["zazozon gonumul. welazem."],
      // Two /w/ words in their order: a degree word before a restrictor grades it, after it the adjective.
      ["zodozel guzemel vowurol. wal welazem."],
      ["zodozel guzemel vowurol. welazem wal."],
      ["zodozel guzemel vowurol. werulal wal."],
      ["zodozel guzemel vowurol. werulal wal welazem."],
      // Its host inside a carried noun, a carried landmark, or the hook before one; a number degree word stays on /w/.
      ["zodozel guzemel vowurol. welazem."],
      ["zodozel gonumul vowurol. wohalal."],
      ["zazozon dodozel guzemel vayebel. welazem."],
      ["zazozon vowurol el blohahal guzemel. welazem."],
      ["zazozon vowurol hewem blodozel. welazem."],
      ["zodozel guzemel vowurol. wruwul."],
      // A lone `om` + `bl-` reply as the pair alone, in place of the one before: a correction, a blank's answer, a chain.
      ["zodozel om blalazun veruvol. om blazozon."],
      ["yel zodozel om blar vowurol. om blazozon."],
      ["zodozel veruvol. zodozel om blazozon. om blalazun."],
      // The pair inside a carried landmark, and in a clause join.
      ["zazozon vowurol el blohahal om blahelan. om blazozon."],
      ["zodozel om blalazun vowurol xal zogozel vehohel. om blazozon."],
      // A blank's answer inside a clause join as the filler alone.
      ["yel zar vowurol xal zogozel vehohel. zazozon."],
      // A reply after a sentence with a dependent, which it carries whole.
      ["zazozon vowurol ul blarl zalazun vezuvel. hal."],
      ["zazozon vowurol ul blarl zalazun vezuvel. hanurul."],
      // A lone vul after a place claim, its landmark carried.
      ["zazozon el blohahal. vul."],
    ];
    for (const [text, realized = lastSentence(text)] of cases) assert.deepEqual(trip(text), { verdict: "ok", realized }, text);
  });
});
