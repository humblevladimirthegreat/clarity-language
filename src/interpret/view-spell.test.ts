import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { evidenceOf } from "./evidence.js";
import { buildLog, readQuestion, type Turn } from "./log.js";
import { framePath, readingTree } from "./match.js";
import { readText } from "./read.js";
import { askView, nameKey, view, type PartyEvidence, type ViewMatch } from "./view.js";
import { spellView, type Spelled } from "./view-spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** The matches `party` has for *Does Ahelan walk?* (or `question`), in a log of one turn by `speaker`. */
function matches(party: string, speaker: string, text: string, witnesses?: Turn["witnesses"], question: string = ab("yel zahelan vowurol.")): ViewMatch[] {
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
function line(result: { match: ViewMatch; out: Spelled }, ageben: string, what: string): void {
  assert.equal("decline" in result.out ? JSON.stringify(result.out) : result.out.ageben, ageben, what);
  assert.deepEqual(evidenceIn(ageben), expected(result.match), what);
}

describe("spellView: the line the party would say", () => {
  it("spells each access, and the line reads back to the evidence the party would mark", () => {
    const heard = [{ party: ab("abodun"), how: "heard" as const }];
    const rows: [string, Parameters<typeof matches>, string][] = [
      ["addressed, a plain statement: REPORTED from the speaker, no hand number", [ab("alazun"), ab("azozon"), ab("yalazun. zahelan vowurol.")], ab("zahelan thebam blazozon vowurol.")],
      ["heard, a LIVE statement: REPORTED from the speaker, th#2", [ab("abodun"), ab("azozon"), ab("zahelan thugem vowurol."), heard], ab("zahelan thebam blazozon throdol vowurol.")],
      ["heard, a REPORTED th#2 statement: REPORTED from the speaker, th#3", [ab("abodun"), ab("azozon"), ab("zahelan thebam blalazun throdol vowurol."), heard], ab("zahelan thebam blazozon throgel vowurol.")],
      ["said: the reading's own frames", [ab("azozon"), ab("azozon"), ab("zahelan thugem vowurol.")], ab("zahelan thugem vowurol.")],
      ["saw: MEMORY, no source", [ab("abodun"), ab("azozon"), ab("zahelan vowurol."), [{ party: ab("abodun"), how: "saw" }]], ab("zahelan thevum vowurol.")],
    ];
    for (const [what, args, ageben] of rows) line(spelled(...args), ageben, what);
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
    const out = each(ab("zalazun zwal vezuyol darl zahelan vowurol."));
    assert.deepEqual(
      out.map(([depth, s]) => [depth, "decline" in s ? s.decline.reason : "line"]),
      [
        [1, "line"],
        [2, "nested"],
      ],
    );
  });

  it("not a statement: a question states no fact", () => {
    assert.deepEqual(each(ab("yel zahelan vowurol."))[0]![1], { decline: { reason: "notStatement", kinds: ["question"] } });
  });

  it("holder.md#what-the-holder-covers: a holder, with or without a channel under it; a source that spells no name word; a realizer gap, with its key", () => {
    const heard = [{ party: ab("abodun"), how: "heard" as const }];
    const rows: [Parameters<typeof matches>, Spelled][] = [
      [[ab("abodun"), ab("azozon"), ab("zahelan theyomalazun thugem vowurol."), heard], { decline: { reason: "holder" } }],
      [[ab("abodun"), ab("azozon"), ab("zahelan theyomalazun vowurol."), heard], { decline: { reason: "holder" } }],
      [[ab("abodun"), "narrator", ab("zahelan vowurol."), heard], { decline: { reason: "source", source: "narrator" } }],
      // A stance word before an `el` member.
      [
        [ab("abodun"), ab("azozon"), ab("zanal thebam blalazun throdol thalom el blubogal."), heard, ab("yel zanal el blar.")],
        { decline: { reason: "gap", kind: "noRule", key: "slot:newMember", detail: "slot:newMember: a stance word between two framed nouns" } },
      ],
    ];
    assert.deepEqual(
      rows.map(([args]) => spelled(...args).out),
      rows.map(([, out]) => out),
    );
  });
});
