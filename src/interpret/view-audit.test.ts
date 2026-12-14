import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { readActions } from "./actions.js";
import { evidenceText } from "./cli-view.js";
import { buildLog, readQuestion } from "./log.js";
import { parseProbe, type ProbeCase } from "./probe.js";
import { askView, view, type ViewMatch } from "./view.js";
import { spellView } from "./view-spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";

/**
 * The who-knows-what audit (A1): conversations in `fixtures/view-cases.txt`, each party's answers checked against the
 * epic's design and decisions (interpreter.md#knowledge-views), then the spell-back of chosen matches.
 */

const tables = loadDefaultTables();
const actions = readActions(readFileSync(new URL("./fixtures/actions-wizard.txt", import.meta.url), "utf8"), tables);
const cases = parseProbe(readFileSync(new URL("./fixtures/view-cases.txt", import.meta.url), "utf8"));
const PARTIES = ["azozon", "alazun", "ahelan", "abodun", "narrator"];

/** The case whose label starts with `label`. */
function caseOf(label: string): ProbeCase {
  const found = cases.filter((c) => c.label.startsWith(label));
  assert.equal(found.length, 1, `one case labelled ${label}`);
  return found[0]!;
}

/** Each party's matches for each of the case's questions. */
function answers(label: string): Map<string, ViewMatch[][]> {
  const c = caseOf(label);
  const log = buildLog(c.turns.map(({ speaker, at, text, witnesses }) => ({ speaker, at, text, ...(witnesses ? { witnesses } : {}) })), tables);
  assert.deepEqual(log.rejected, [], `${label}: every turn reads`);
  const questions = c.questions.map((q) => readQuestion(log, q.text, tables)[0]!);
  return new Map(PARTIES.map((party) => [party, questions.map((q) => askView(q, view(log, party, { actions }), log, { lexicon: tables }))]));
}

/** Every match of a case in short, `party ?N id [turn] access from P, evidence E[, unseen T]`, in party order. */
function summary(label: string): string[] {
  const out: string[] = [];
  for (const [party, perQuestion] of answers(label)) {
    perQuestion.forEach((ms, i) => {
      for (const m of ms) {
        const unseen = m.unseen?.length ? `, unseen ${m.unseen.join(" ")}` : "";
        out.push(`${party} ?${i + 1} ${m.reading.id} [${m.turn}] ${m.access} from ${m.from}, evidence ${evidenceText(m.evidence)}${unseen}`);
      }
    });
  }
  return out;
}

/** The one match `party` has for question `n` (from 1) of the case, of those with `access` when it is given. */
function matchOf(label: string, party: string, n: number, access?: ViewMatch["access"]): ViewMatch {
  const ms = answers(label).get(party)![n - 1]!.filter((m) => !access || m.access === access);
  assert.equal(ms.length, 1, `${label}: ${party} has one match for question ${n}`);
  return ms[0]!;
}

describe("view audit: dialogue access", () => {
  it("call: each call's claim reaches only the party called", () => {
    assert.deepEqual(summary("call:"), [
      "azozon ?1 t:1.0 [0] said from azozon, evidence own",
      "azozon ?2 t:3.0 [1] said from azozon, evidence own",
      "alazun ?1 t:1.0 [0] addressed from azozon, evidence REPORTED from azozon",
      "ahelan ?2 t:3.0 [1] addressed from azozon, evidence REPORTED from azozon",
    ]);
  });

  it("carried call: past a period and into the speaker's next turn", () => {
    assert.deepEqual(summary("carried call"), [
      "azozon ?1 t:1.1 [0] said from azozon, evidence own",
      "azozon ?2 t:1.2 [1] said from azozon, evidence own",
      "alazun ?1 t:1.1 [0] addressed from azozon, evidence REPORTED from azozon",
      "alazun ?2 t:1.2 [1] addressed from azozon, evidence REPORTED from azozon",
    ]);
  });

  it("two speakers, no call: the first turn is no one's but its speaker's, then each turn goes to the other", () => {
    assert.deepEqual(summary("two speakers"), [
      "azozon ?1 t:0.0 [0] said from azozon, evidence own",
      "azozon ?2 t:0.1 [1] addressed from alazun, evidence REPORTED from alazun",
      "azozon ?3 t:0.2 [2] said from azozon, evidence own",
      "alazun ?2 t:0.1 [1] said from alazun, evidence own",
      "alazun ?3 t:0.2 [2] addressed from azozon, evidence REPORTED from azozon",
    ]);
  });

  it("three speakers, no call: the third speaker's turn is theirs alone", () => {
    assert.deepEqual(summary("three speakers"), ["ahelan ?1 t:0.2 [2] said from ahelan, evidence own"]);
  });

  it("group call: the named party is addressed; an associate has only what the host lists them as hearing", () => {
    assert.deepEqual(summary("group call"), [
      "azozon ?1 t:1.0 [0] addressed from alazun, evidence REPORTED from alazun",
      "azozon ?2 t:1.1 [1] addressed from alazun, evidence REPORTED from alazun",
      "alazun ?1 t:1.0 [0] said from alazun, evidence own",
      "alazun ?2 t:1.1 [1] said from alazun, evidence own",
      "abodun ?2 t:1.1 [1] heard from alazun, evidence REPORTED from alazun",
    ]);
  });

  it("witnesses: heard a LIVE claim is REPORTED th#2, saw is MEMORY", () => {
    assert.deepEqual(summary("witnesses"), [
      "azozon ?1 t:1.0 [0] said from azozon, evidence own",
      "alazun ?1 t:1.0 [0] addressed from azozon, evidence REPORTED from azozon #2",
      "ahelan ?1 t:1.0 [0] saw from azozon, evidence MEMORY",
      "abodun ?1 t:1.0 [0] heard from azozon, evidence REPORTED from azozon #2",
    ]);
  });

  it("channel chain: each retelling is one hand deeper", () => {
    assert.deepEqual(summary("channel chain"), [
      "azozon ?1 t:1.0 [0] said from azozon, evidence own",
      "azozon ?1 t:3.0 [1] said from azozon, evidence own",
      "alazun ?1 t:1.0 [0] addressed from azozon, evidence REPORTED from azozon #2",
      "alazun ?1 t:3.0 [1] said from alazun, evidence own",
      "alazun ?1 t:5.0 [2] said from alazun, evidence own",
      "ahelan ?1 t:3.0 [1] addressed from alazun, evidence REPORTED from alazun #3",
      "ahelan ?1 t:5.0 [2] said from ahelan, evidence own",
      "abodun ?1 t:5.0 [2] addressed from ahelan, evidence REPORTED from ahelan #4",
    ]);
  });

  it("carried channel: a carried LIVE counts as LIVE; a reply does not inherit it", () => {
    assert.deepEqual(summary("carried channel"), [
      "azozon ?1 t:1.1 [0] said from azozon, evidence own",
      "azozon ?2 t:1.2 [1] addressed from alazun, evidence REPORTED from alazun",
      "azozon ?3 t:1.3 [2] said from azozon, evidence own",
      "alazun ?1 t:1.1 [0] addressed from azozon, evidence REPORTED from azozon #2",
      "alazun ?2 t:1.2 [1] said from alazun, evidence own",
      "alazun ?3 t:1.3 [2] addressed from azozon, evidence REPORTED from azozon #2",
    ]);
  });

  it("false belief: the holder's view and the holder claims are apart; a holder's channel adds no hand", () => {
    assert.deepEqual(summary("false belief"), [
      "azozon ?1 t:1.0 [0] said from azozon, evidence own",
      "azozon ?2 t:3.0 [1] addressed from abodun, evidence REPORTED from abodun",
      "azozon ?3 t:3.1 [2] addressed from abodun, evidence REPORTED from abodun",
      "alazun ?1 t:1.0 [0] addressed from azozon, evidence REPORTED from azozon",
      "abodun ?2 t:3.0 [1] said from abodun, evidence own",
      "abodun ?3 t:3.1 [2] said from abodun, evidence own",
    ]);
  });

  it("unseen: the reply's pronoun keeps the log's binding, marked with the missed turn", () => {
    assert.deepEqual(summary("unseen"), [
      "azozon ?1 t:3.0 [1] said from azozon, evidence own",
      "alazun ?1 t:3.0 [1] addressed from azozon, evidence REPORTED from azozon, unseen 0",
    ]);
  });
});

describe("view audit: the access the text states", () => {
  it("told: a telling's darl clause reaches its receiver, the teller has it as said", () => {
    assert.deepEqual(summary("told: a telling with a darl"), [
      "azozon ?1 t:0.0/d [0] said from azozon, evidence own",
      "alazun ?1 t:0.0/d [0] told from azozon, evidence REPORTED from azozon",
      "narrator ?1 t:0.0/d [0] said from narrator, evidence own",
    ]);
  });

  it("told: a quoted telling reaches its receiver", () => {
    assert.deepEqual(summary("told: a telling with a quote"), [
      "azozon ?1 t:0.0/q1:0.0 [0] said from azozon, evidence own",
      "alazun ?1 t:0.0/q1:0.0 [0] told from azozon, evidence REPORTED from azozon",
      "narrator ?1 t:0.0/q1:0.0 [0] said from narrator, evidence own",
    ]);
  });

  it("told counter-cases: a denied, MAY, NOTIONAL or asked telling, or a denied quote, gives no one access", () => {
    // The denied quote's reading id carries the quote's number, which moves with the case file: match it by shape.
    const rows = summary("told counter");
    assert.deepEqual(
      rows.filter((row) => !row.startsWith("narrator ?5 ")),
      [
        "narrator ?1 t:0.0/d [0] said from narrator, evidence own",
        "narrator ?2 t:0.1/d [1] said from narrator, evidence own",
        "narrator ?3 t:0.2/d [2] said from narrator, evidence own",
        "narrator ?4 t:1.0/d [3] said from narrator, evidence own",
      ],
    );
    const quote = matchOf("told counter", "narrator", 5);
    assert.deepEqual([quote.turn, quote.access, quote.from, evidenceText(quote.evidence)], [4, "said", "narrator", "own"]);
    assert.match(quote.reading.id, /^t:\d+\.\d+\/q\d+:/);
  });

  it("REPORTED source: the source has the claim as said; not under MAY or a holder", () => {
    assert.deepEqual(summary("REPORTED source"), [
      "azozon ?1 t:0.0 [0] said from azozon, evidence own",
      "narrator ?1 t:0.0 [0] said from narrator, evidence own",
      "narrator ?2 t:0.1 [1] said from narrator, evidence own",
      "narrator ?3 t:0.2 [2] said from narrator, evidence own",
    ]);
  });

  it("see: the seer saw the content (MEMORY); a denied seeing gives nothing", () => {
    assert.deepEqual(summary("see"), [
      "azozon ?1 t:0.0/d [0] saw from narrator, evidence MEMORY",
      "narrator ?1 t:0.0/d [0] said from narrator, evidence own",
      "narrator ?2 t:0.1/d [1] said from narrator, evidence own",
    ]);
  });
});

describe("view audit: spell-back", () => {
  /** The spelled line, or the decline's reason. */
  const spell = (label: string, party: string, n: number, access?: ViewMatch["access"]): string => {
    const out = spellView(matchOf(label, party, n, access), tables);
    return "decline" in out ? `decline ${out.decline.reason}` : out.ageben;
  };

  it("a carried call, addressed: REPORTED from the speaker", () => {
    assert.equal(spell("carried call", "alazun", 2), "zalazun thebam blazozon vozuyel.");
  });

  it("witnesses: heard LIVE is th#2, saw is MEMORY", () => {
    assert.equal(spell("witnesses", "abodun", 1), "zahelan thebam blazozon throdol vowurol.");
    assert.equal(spell("witnesses", "ahelan", 1), "zahelan thevum vowurol.");
  });

  it("channel chain: the retold th#2 spells as th#3 from the reteller", () => {
    assert.equal(spell("channel chain", "ahelan", 1, "addressed"), "zahelan thebam blalazun throgel vowurol.");
  });

  it("carried channel: the carried LIVE spells as th#2", () => {
    assert.equal(spell("carried channel", "alazun", 3), "zalazun thebam blazozon throdol vozuyel.");
  });

  it("declines: a holder claim, a told content (nested)", () => {
    assert.equal(spell("false belief", "azozon", 2), "decline holder");
    assert.equal(spell("told: a telling with a darl", "alazun", 1), "decline nested");
  });

  it("more spelled lines: th#4 at the chain's end, said keeps its own frames, a reply to the other speaker, an unseen pronoun", () => {
    assert.equal(spell("channel chain", "abodun", 1), "zahelan thebam blahelan throhul vowurol.");
    assert.equal(spell("REPORTED source", "azozon", 1), "zalazun thebam blazozon vudurul.");
    assert.equal(spell("two speakers", "azozon", 2), "zodozel thebam blalazun veruvol.");
    assert.equal(spell("unseen", "alazun", 1), "zogozer thebam blazozon vubulel.");
  });

  it("declines: a seen content (nested)", () => {
    assert.equal(spell("see", "azozon", 1), "decline nested");
  });
});
