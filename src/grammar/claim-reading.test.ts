import assert from "node:assert/strict";
import { test } from "node:test";
import { loadDefaultTables } from "../parse/default-tables.js";
import { claimReading } from "./claim-reading.js";
import { namedRoots } from "./claim-words.js";
import { isTried, parserOutcome, tryClaim } from "./claims.js";
import { GRAMMAR_FILES } from "./index.js";
import type { Claim } from "./claim-types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const cite = { anchor: "topic.md#topic", quote: "A." };
/** The reading of a claim after its words are tried, the count of them left out, since a new kind of word changes it. */
const read = (claim: Claim): string => claimReading(claim, isTried(claim) ? tryClaim(claim, { tables, roots: namedRoots(GRAMMAR_FILES) }, { parse: parserOutcome(tables) }) : undefined).replace(/\b\d+ tried, such as .*?\.(?= |$)/, "N tried.");

test("a claim of each kind reads as plain English, with the words left out by rule and an example of each", () => {
  assert.equal(
    read({ cite, works: ab("x… zalazun vezuyol."), fill: [{ group: "contentWord", as: "bare" }], leftOut: ["linkerNoSentence", "topicOfTopic", "pluralOnPos"] }),
    ab("Every content word works in `x… zalazun vezuyol.`. Left out: words that `linkerNoSentence` refuses, such as `xahol`; words that `topicOfTopic` refuses, such as `xaler`; words that `pluralOnPos` refuses, such as `xaholx`. N tried."),
  );
  assert.equal(
    read({ cite, refused: ab("zazozon vowurol. … zalazun vezuyol."), by: "choiceJoinOpens", fill: [{ group: "joinWord", as: "joiner", only: [{ said: ab("on `-l`", "-l"), root: "orExactlyOne", endings: ["concrete"], plural: false }] }] }),
    ab('The parser refuses `zazozon vowurol. … zalazun vezuyol.` with every join under `/x/`, limited to "on `-l`" (root orExactlyOne -l !plural), by `choiceJoinOpens`. N tried.', "-l"),
  );
  assert.equal(
    read({ cite, worksIn: ab("zodozel … vezuvel."), soWorksIn: ab("zodozel vezuvel …."), fill: [[{ group: "hook" }, { group: "noun", as: "hosted" }]], pending: "a reason" }),
    ab("What works in `zodozel … vezuvel.` works in `zodozel vezuvel ….` too, for every hook followed by every noun as a `bl-` word. N tried. False today, and waits for the user: a reason"),
  );
  assert.equal(
    read({ cite, given: ab("zazozon … vowurol."), follows: ab("zazozon vowurol."), fill: [{ group: "adverb" }], unanswered: [{ root: "aburo", why: "no row" }] }),
    ab("Whoever says `zazozon … vowurol.` says that `zazozon vowurol.`, with every adverb. Left out: words the solver can't answer for (no row). N tried."),
  );
  assert.equal(
    read({ cite, given: ab("zazozon valom dorl …."), notFollows: ab("zazozon …."), answer: "unknown", yesFrom: ab("zazozon …."), fill: [{ group: "verb" }], unanswered: [{ root: "alo", why: "no row" }] }),
    ab("Whoever says `zazozon valom dorl ….` leaves open whether `zazozon ….`, which does follow from `zazozon ….`, with every verb. Left out: words the solver can't answer for (no row). N tried."),
  );
  assert.equal(
    read({ cite, given: ab("zazozon dolamax… vayebel.", "zazozon", "vayebel"), follows: ab("zazozon d… vayebel."), widen: true, fill: [{ roles: [], root: "ezuyo", endings: ["concrete"], plural: false }] }),
    ab("Whoever says `zazozon dolamax… vayebel.` says that `zazozon d… vayebel.`, with the one word root ezuyo -l !plural. The solver is asked with its `widen` switch on: a compound, or a root with a numeric prefix that keeps the kind, also counts as the kind its last root names. N tried.", "-l"),
  );
  // The gap may stand in what does not follow alone.
  assert.equal(
    read({ cite, given: ab("zeyen vowurol."), notFollows: ab("… vowurol."), answer: "no", yesFrom: ab("… vowurol."), fill: [{ group: "name", as: "subject" }] }),
    ab("Whoever says `zeyen vowurol.` rules out that `… vowurol.`, which does follow from `… vowurol.`, with every name under `/z/`. N tried."),
  );
  // A word at fault is named as the frame writes it, once a run finds it.
  const none: Claim = { cite, refused: ab("zazozon g~+m …."), by: "noWord", fill: [{ group: "verb" }] };
  assert.equal(read(none), ab("The parser refuses `zazozon g~+m ….` with every verb, since `g~+m` is no word. N tried."));
  assert.equal(claimReading(none), ab("The parser refuses `zazozon g~+m ….` with every verb, since one word of it is no word."));
  assert.equal(
    read({ cite, refused: ab("zl… vowurol.", "vowurol"), by: "noWord", fill: [{ group: "contentWord", as: "bare" }] }),
    ab("The parser refuses `zl… vowurol.` with every content word, since `zl…` is no word, whichever of these stands in the gap. N tried."),
  );
  assert.equal(read({ cite, refused: ab("zovemem …."), by: "notInDictionary", fill: [{ group: "verb" }] }), ab("The parser refuses `zovemem ….` with every verb, since the dictionary lacks `zovemem`. N tried."));
  assert.equal(read({ cite, untestable: "It is advice." }), "Not tried: It is advice.");
});
