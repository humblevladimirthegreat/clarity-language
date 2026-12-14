import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { evidenceOf } from "./evidence.js";
import { buildLog, readQuestion, type Turn } from "./log.js";
import { framePath, readingTree } from "./match.js";
import { readText } from "./read.js";
import { askView, nameKey, view, type PartyEvidence, type ViewMatch } from "./view.js";
import { spellView, type Spelled } from "./view-spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";

const tables = loadDefaultTables();

/** The matches `party` has for *Does Ahelan walk?* (or `question`), in a log of one turn by `speaker`. */
function matches(party: string, speaker: string, text: string, witnesses?: Turn["witnesses"], question = "yel zahelan vowurol."): ViewMatch[] {
  const log = buildLog([{ speaker, at: 0, text, ...(witnesses ? { witnesses } : {}) }], tables);
  return askView(readQuestion(log, question, tables)[0]!, view(log, party), log);
}

/** The one match's spell-back. */
function spelled(...args: Parameters<typeof matches>): { match: ViewMatch; out: Spelled } {
  const found = matches(...args);
  assert.equal(found.length, 1);
  return { match: found[0]!, out: spellView(found[0]!, tables) };
}

/** A text's first reading's evidence, in short: channel, hand, source key and whose. */
function evidenceIn(text: string): [string | undefined, string | undefined, string | undefined, string][] {
  const tree = readingTree(readText(text, tables));
  return evidenceOf(framePath([...tree.keys()][0]!, tree)).map((e) => [e.channel, e.hand, e.source && nameKey(e.source), e.whose]);
}

/** The evidence a spelled line should read back to: the party's added channel, or the match's own. */
function expected(match: ViewMatch): ReturnType<typeof evidenceIn> {
  const e: PartyEvidence = match.evidence;
  if (e.kind === "added") return [[e.channel, e.hand === undefined ? undefined : `#${e.hand}`, e.source, "speaker"]];
  return evidenceOf(match.path).map((x) => [x.channel, x.hand, x.source && nameKey(x.source), x.whose]);
}

/** Asserts the line spelled, and that it reads back to the evidence the party would mark. */
function line(result: { match: ViewMatch; out: Spelled }, ageben: string): void {
  assert.ok(!("decline" in result.out), JSON.stringify(result.out));
  assert.equal(result.out.ageben, ageben);
  assert.deepEqual(evidenceIn(result.out.ageben), expected(result.match));
}

describe("spellView: the line the party would say", () => {
  it("addressed, a plain statement: REPORTED from the speaker, no hand number", () => {
    line(spelled("alazun", "azozon", "yalazun. zahelan vowurol."), "zahelan thebam blazozon vowurol.");
  });

  it("heard, a LIVE statement: REPORTED from the speaker, th#2", () => {
    line(spelled("abodun", "azozon", "zahelan thugem vowurol.", [{ party: "abodun", how: "heard" }]), "zahelan thebam blazozon throdol vowurol.");
  });

  it("heard, a REPORTED th#2 statement: REPORTED from the speaker, th#3", () => {
    const heard = spelled("abodun", "azozon", "zahelan thebam blalazun throdol vowurol.", [{ party: "abodun", how: "heard" }]);
    line(heard, "zahelan thebam blazozon throgel vowurol.");
  });

  it("said: the reading's own frames", () => {
    line(spelled("azozon", "azozon", "zahelan thugem vowurol."), "zahelan thugem vowurol.");
  });

  it("saw: MEMORY, no source", () => {
    line(spelled("abodun", "azozon", "zahelan vowurol.", [{ party: "abodun", how: "saw" }]), "zahelan thevum vowurol.");
  });
});

describe("spellView: declines", () => {
  const own: PartyEvidence = { kind: "own" };
  /** The spell-back of each reading of `text`, nested ones included, as said by its speaker. */
  const each = (text: string) => {
    const tree = readingTree(readText(text, tables));
    return [...tree.keys()].map((r) => {
      const path = framePath(r, tree);
      return [path.readings.length, spellView({ path, evidence: own }, tables)] as const;
    });
  };

  it("nested: a clause inside another sentence is not a line of its own", () => {
    const out = each("zalazun zwal vezuyol darl zahelan vowurol.");
    assert.deepEqual(
      out.map(([depth, s]) => [depth, "decline" in s ? s.decline.reason : "line"]),
      [
        [1, "line"],
        [2, "nested"],
      ],
    );
  });

  it("not a statement: a question states no fact", () => {
    assert.deepEqual(each("yel zahelan vowurol.")[0]![1], { decline: { reason: "notStatement", kinds: ["question"] } });
  });

  it("holder.md#what-the-holder-covers: a channel under a holder is the holder's", () => {
    const { out } = spelled("abodun", "azozon", "zahelan theyomalazun thugem vowurol.", [{ party: "abodun", how: "heard" }]);
    assert.deepEqual(out, { decline: { reason: "holder" } });
  });

  it("holder.md#what-the-holder-covers: a holder seam with no channel under it declines as holder too", () => {
    const { out } = spelled("abodun", "azozon", "zahelan theyomalazun vowurol.", [{ party: "abodun", how: "heard" }]);
    assert.deepEqual(out, { decline: { reason: "holder" } });
  });

  it("a source whose speaker key spells no name word", () => {
    const { out } = spelled("abodun", "narrator", "zahelan vowurol.", [{ party: "abodun", how: "heard" }]);
    assert.deepEqual(out, { decline: { reason: "source", source: "narrator" } });
  });

  it("a realizer gap, with its key: a stance word before an `el` member", () => {
    const { out } = spelled("abodun", "azozon", "zanal thebam blalazun throdol thalom el blubogal.", [{ party: "abodun", how: "heard" }], "yel zanal el blar.");
    assert.ok("decline" in out && out.decline.reason === "gap", JSON.stringify(out));
    assert.deepEqual([out.decline.kind, out.decline.key], ["noRule", "slot:newMember"]);
  });
});
