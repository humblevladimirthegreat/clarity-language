import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { antecedentTurns, appendTurn, buildLog, readQuestion, saidBy, sentenceSpeakers, speakerId, turnPersons, type Log } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parseWithTables } from "../parse/parse-core.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const spell = (...glosses: string[]): string => glosses.map((g) => glossToAgeben(g, tables, index) + ".").join(" ");

const TURNS = [
  { speaker: "A", at: 0, text: spell(ab("z-Azozon | v-walk", "Azozon"), ab("z-Alazun | v-run", "Alazun")) },
  { speaker: "B", at: 1, text: spell(ab("z-←Azozon | v-sleep", "Azozon")) },
];

const summary = (log: Log): unknown =>
  log.entries.map((e) => ({ speaker: e.speaker, sentences: e.sentences, ids: e.readings.map((r) => r.id) }));

describe("saidBy: who says each sentence of a text", () => {
  // What `speakers` keeps apart: a carried channel and a call, what a goodbye ends, a stand-in and the sentence it points back to.
  const texts = [
    [ab("zexual blohahal vezuvel. zexal blohahal vezuvel."), 2],
    [ab("yahelan zazozon hwudam vowurol. zalazun veruvol."), 2],
    [ab("zazozon vowurol. zalazun vanam darl."), 2],
    [ab("zazozon vezuyol darl. zalazun vowurol. veruvol val."), 3],
  ] as const;
  const parseCount = () => { let count = 0; const parse: typeof parseWithTables = (...args) => { count++; return parseWithTables(...args); }; return { parse, count: () => count }; };

  it("one speaker's parse is the parse with none and `resolve.speakers`, with nothing parsed again", () => {
    for (const [text, sentences] of texts) {
      const speakers = Array<string>(sentences).fill("A");
      const { parse, count } = parseCount();
      assert.deepEqual(saidBy(text, parseWithTables(text, tables), speakers, tables, parse), parseWithTables(text, tables, { speakers }), text);
      assert.equal(count(), 0);
    }
  });

  it("two speakers' text is parsed again", () => {
    for (const [text, sentences] of texts) {
      const speakers = Array.from({ length: sentences }, (_, i) => (i ? "B" : "A"));
      const { parse, count } = parseCount();
      assert.deepEqual(saidBy(text, parseWithTables(text, tables), speakers, tables, parse), parseWithTables(text, tables, { speakers }), text);
      assert.equal(count(), 1);
    }
  });

  it("a turn, and a question by the same speaker, take one parse each, by the log's own", () => {
    const { parse, count } = parseCount();
    const log = buildLog([{ speaker: "A", at: 0, text: ab("zazozon vowurol.") }], tables, { parse });
    assert.equal(count(), 1);
    assert.deepEqual(readQuestion(log, ab("zazozor veruvol."), tables, { speaker: "A" }), readQuestion(buildLog([{ speaker: "A", at: 0, text: ab("zazozon vowurol.") }], tables), ab("zazozor veruvol."), tables, { speaker: "A" }));
    assert.equal(count(), 2);
  });
});

describe("speakerId: a label that spells a name word is that person (solver-encoding.md#words-times-and-people)", () => {
  it("the word is tested, not its last letter", () => {
    assert.deepEqual([ab("ahelan"), ab("azozon")].map(speakerId), ["ahela", "azozo"]);
    // No name word, a plural, one of a name, a stand-in, and the pronouns' own words.
    for (const label of ["a", "policy", "Bea", "admin", ab("ahelanx"), ab("odozeln"), "warn", ab("uwen"), ab("awan")]) assert.equal(speakerId(label), `sp(${JSON.stringify(label)})`);
  });

  it("the speaker, the listener and *we* are the names their labels spell", () => {
    const log = buildLog([{ speaker: ab("ahelan"), at: 0, text: ab("zazozon vowurol.") }, { speaker: ab("azozon"), at: 1, text: ab("zuwen veruvol.") }], tables);
    assert.deepEqual(turnPersons(log.entries[1], 1), { speaker: "azozo", listener: "ahela", we: "we(ahela,azozo)" });
  });

  it("*I walk* is the speaker's own walking, by name", async () => {
    const said: { speaker: string; at: number; text: string }[] = [{ speaker: ab("ahelan"), at: 0, text: ab("zuwen vowurol.") }];
    const ask = async (turns: typeof said, question: string) => (await follows(buildLog(turns, tables), readText(question, tables)[0]!, { lexicon: tables })).verdict;
    assert.equal(await ask(said, ab("zahelan vowurol.")), "yes");
    assert.equal(await ask(said, ab("zalazun vowurol.")), "unknown");
    assert.equal(await ask([{ ...said[0]!, speaker: "policy" }], ab("zahelan vowurol.")), "unknown");
    const denied = buildLog([...said, { speaker: "bea", at: 1, text: ab("zahelan vowurol vul.") }], tables);
    assert.deepEqual((await clashes(denied, { lexicon: tables })).clashes.map((c) => c.readings), [["t:0.0", "t:0.1"]]);
  });
});

describe("log", () => {
  it("holds each turn's readings with its speaker; a turn's range counts sentences", () => {
    const log = buildLog(TURNS, tables);
    assert.deepEqual(summary(log), [
      { speaker: "A", sentences: { first: 0, count: 2 }, ids: ["t:0.0", "t:0.1"] },
      { speaker: "B", sentences: { first: 2, count: 1 }, ids: ["t:0.2"] },
    ]);
    assert.deepEqual(
      sentenceSpeakers(log).map((s) => s.speaker),
      ["A", "A", "B"],
    );
  });

  it("reads each turn with the transcript before it, so a pronoun binds across turns", () => {
    const log = buildLog(TURNS, tables);
    const who = log.entries[1]!.readings[0]!.claim.roles.subject!;
    assert.ok(who.kind === "pronoun" && who.antecedent?.kind === "thing" && who.antecedent.root === "azozo");
  });

  it("antecedentTurns: the turns that hold a reading's pronoun antecedents, by each turn's word range", () => {
    const log = buildLog([...TURNS, { speaker: "B", at: 2, text: spell(ab("z-←Azozon | v-run", "Azozon")) }], tables);
    assert.deepEqual(
      log.entries.map((e) => e.words),
      [
        { first: 0, count: 4 },
        { first: 4, count: 2 },
        { first: 6, count: 2 },
      ],
    );
    assert.deepEqual(log.entries[0]!.readings.map((r) => antecedentTurns(log, r)), [[], []]);
    assert.deepEqual(antecedentTurns(log, log.entries[1]!.readings[0]!), [0]);
    // A pronoun bound to a pronoun: each turn on the chain.
    assert.deepEqual(antecedentTurns(log, log.entries[2]!.readings[0]!), [0, 1]);
  });

  it("antecedentTurns: a turn outside the window has no word range, so no antecedent maps to it", () => {
    const log = buildLog([TURNS[0]!, { speaker: "B", at: 1, text: spell(ab("z-Alazun | v-run", "Alazun")) }, { speaker: "B", at: 2, text: spell(ab("z-←Azozon | v-sleep", "Azozon")) }], tables, { window: 1 });
    assert.equal(log.entries[0]!.words, undefined);
    assert.deepEqual(antecedentTurns(log, log.entries[2]!.readings[0]!), []);
  });

  it("a turn that does not parse adds nothing and is reported", () => {
    const log = buildLog(TURNS, tables);
    const after = appendTurn(log, { speaker: "A", at: 2, text: "zzz qq." }, tables);
    assert.equal(after.entries, log.entries);
    assert.equal(after.readings, log.readings);
    assert.deepEqual(
      after.rejected.map((r) => [r.at, r.error.slice(0, 9)]),
      [[2, "Expected "]],
    );
    assert.deepEqual(appendTurn(log, { speaker: "A", at: 3, text: "  " }, tables).rejected, [
      { speaker: "A", at: 3, text: "  ", error: "the turn holds no sentence" },
    ]);
  });

  it("a parse that fails through a bug throws instead of rejecting the turn", () => {
    const broken = new Proxy(tables, {
      get() {
        throw new TypeError("stub tables");
      },
    });
    assert.throws(() => appendTurn(buildLog(TURNS, tables), { speaker: "A", at: 2, text: "zzz qq." }, broken), TypeError);
  });

  it("a host window reads only the last turns; earlier turns keep their text", () => {
    const log = buildLog([...TURNS, { speaker: "A", at: 2, text: spell(ab("z-Ahelan | v-sing", "Ahelan")) }], tables, { window: 1 });
    assert.deepEqual(
      log.entries.map((e) => e.readings.length),
      [0, 1, 1],
    );
    assert.equal(log.entries[0]!.text, TURNS[0]!.text);
  });

  it("a window never starts on a turn that leans on the one before it", () => {
    const asked = { speaker: "A", text: spell(ab("y-question | z-Azozon | v-walk", "Azozon")) };
    const turns = [asked, { speaker: "B", text: ab("yaol.") }, asked, { speaker: "B", text: ab("yuol.") }, { speaker: "A", text: spell(ab("z-Ahelan | v-sing", "Ahelan")) }].map((t, at) => ({ ...t, at }));
    const log = buildLog(turns, tables, { window: 1 });
    assert.deepEqual([log.rejected, log.entries.map((e) => !!e.leans)], [[], [false, true, false, true, false]]);
    // The last turn is read after *no*, and so after the question it answers.
    assert.deepEqual(log.entries.map((e) => e.readings.length), [0, 0, 1, 1, 1]);
  });

  it("a turn that left the window has no sentence range; the parse's speakers and a question skip it", () => {
    const log = buildLog([...TURNS, { speaker: "A", at: 2, text: spell(ab("z-Ahelan | v-sing", "Ahelan")) }], tables, { window: 1 });
    assert.equal(log.entries[0]!.sentences, undefined);
    assert.deepEqual(
      sentenceSpeakers(log).map((s) => s.speaker),
      ["B", "A"],
    );
    assert.equal(readQuestion(log, spell(ab("z-←Ahelan | v-run", "Ahelan")), tables).length, 1);
  });

  it("a short reply says who said each person term it carries from another speaker's turn", () => {
    const log = buildLog([{ speaker: "n", at: 0, text: ab("zawan dohel vayebel.") }, { speaker: "A", at: 1, text: ab("deboral.") }], tables);
    const reply = log.entries[1]!.readings[0]!;
    assert.equal(reply.claim.roles[ROLE.subject]?.kind, "listener");
    assert.equal(reply.saidBy?.get(reply.claim.roles[ROLE.subject]!), "n");
    const asked = readQuestion(buildLog([log.entries[0]!], tables), ab("deboral."), tables, { speaker: "A" })[0]!;
    assert.equal(asked.saidBy?.get(asked.claim.roles[ROLE.subject]!), "n");
  });

  // evidentiality.md#carry-forward: the frame is yours; another speaker's reply neither takes nor ends it.
  it("a reply between a hearsay statement and a bare one neither takes nor ends the frame", () => {
    const log = buildLog(
      [
        { speaker: "A", at: 0, text: spell(ab("z-Alazun | th-REPORTED | v-departure", "Alazun")) },
        { speaker: "B", at: 1, text: spell(ab("z-Azozon | v-sleep", "Azozon")) },
        { speaker: "A", at: 2, text: spell(ab("z-Alazun | v-run", "Alazun")) },
      ],
      tables,
    );
    const carried = (entry: number): string[] =>
      log.entries[entry]!.readings[0]!.links.filter((l) => l.kind === "carriedFrame").map((l) => `${l.to}`);
    assert.deepEqual(carried(1), []);
    assert.deepEqual(carried(2), [log.entries[0]!.readings[0]!.id]);
  });

  it("the replier's own frame stays theirs", () => {
    const log = buildLog(
      [
        { speaker: "A", at: 0, text: spell(ab("z-Alazun | th-REPORTED | v-departure", "Alazun")) },
        { speaker: "B", at: 1, text: spell(ab("z-Azozon | th-REPORTED | v-sleep", "Azozon")) },
        { speaker: "A", at: 2, text: spell(ab("z-Alazun | v-run", "Alazun")) },
      ],
      tables,
    );
    const to = log.entries[2]!.readings[0]!.links.filter((l) => l.kind === "carriedFrame").map((l) => l.to);
    assert.deepEqual(to, [log.entries[0]!.readings[0]!.id]);
  });

  // D16 of `solver-coverage.md`: a turn is for its calls; else its speaker's last call; else, with two speakers, the other.
  it("a turn carries its addressees from its calls, carried forward", () => {
    const who = (log: Log): string[] =>
      log.entries.map((e) =>
        e.addressees
          ? `${e.addressees.by} ${e.addressees.to.map((a) => (a.kind === "speaker" ? a.speaker : `${a.party.kind === "thing" ? a.party.root : a.party.kind}@${a.turn}`)).join(",")}`
          : "-",
      );
    const three = buildLog(
      [
        { speaker: "A", at: 0, text: ab("yalazun zawan vowurol.") },
        { speaker: "A", at: 1, text: ab("zawan vezuvel.") },
        { speaker: "B", at: 2, text: ab("zawan vowurol.") },
        { speaker: "C", at: 3, text: ab("zawan vowurol.") },
        { speaker: "B", at: 4, text: ab("yazozon. zawan vezuvel.") },
        { speaker: "A", at: 5, text: ab("zawan vowurol.") },
      ],
      tables,
    );
    assert.deepEqual(who(three), ["call alazu@0", "lastCall alazu@0", "otherSpeaker A", "-", "call azozo@4", "lastCall alazu@0"]);
    // A log told who takes part names the other one before they speak; a third speaker still leaves no one named.
    const told = { participants: ["A", "B"] };
    const first = buildLog([{ speaker: "A", at: 0, text: ab("zayan vowurol.") }], tables, told);
    assert.deepEqual(who(first), ["otherSpeaker B"]);
    const both = buildLog([{ speaker: "A", at: 0, text: ab("zayan vowurol.") }, { speaker: "B", at: 1, text: ab("zayan vowurol.") }], tables, told);
    assert.equal(turnPersons(both.entries[0], 0).we, turnPersons(both.entries[1], 1).we);
    assert.deepEqual(who(buildLog([{ speaker: "C", at: 0, text: ab("zayan vowurol.") }], tables, told)), ["-"]);
    // The addressees stay with a turn that leaves the window.
    const windowed = buildLog(
      [
        { speaker: "A", at: 0, text: ab("yalazun zawan vowurol.") },
        { speaker: "B", at: 1, text: ab("zawan vowurol.") },
        { speaker: "A", at: 2, text: ab("zawan vezuvel.") },
      ],
      tables,
      { window: 1 },
    );
    assert.deepEqual(who(windowed), ["call alazu@0", "otherSpeaker A", "lastCall alazu@0"]);
    // A goodbye by anyone ends every speaker's last call (speech-moves.md#vocative); the turn after it is for no one named.
    const bye = buildLog(
      [
        { speaker: ab("Azozon", "Azozon"), at: 0, text: ab("azozon. yalazun.") },
        { speaker: ab("Azozon", "Azozon"), at: 1, text: ab("zawan vehohel.") },
        { speaker: ab("Azozon", "Azozon"), at: 2, text: ab("azozon.") },
        { speaker: ab("Azozon", "Azozon"), at: 3, text: ab("zawan vowurol.") },
      ],
      tables,
    );
    assert.deepEqual(who(bye), ["call alazu@0", "lastCall alazu@0", "-", "-"]);
    // A `yawanx` call calls the people already addressed (collectives.md#vocatives-y): it is no call of the turn's own.
    const all = buildLog(
      [
        { speaker: "A", at: 0, text: ab("yalazun zawan vowurol.") },
        { speaker: "A", at: 1, text: ab("yawanx. zawanx vezuvel.") },
      ],
      tables,
    );
    assert.deepEqual(who(all), ["call alazu@0", "lastCall alazu@0"]);
  });

  // A call reaches only its own turn (sentence-linkers.md#past-a-period): another speaker's bare body, which the parse
  // puts in the call's utterance, takes no call frame and is not addressed by the call.
  it("a call does not carry onto another speaker's turn in the same utterance", () => {
    const log = buildLog(
      [
        { speaker: ab("Ahelan", "Ahelan"), at: 0, text: ab("yazozon zawan d<src/b.ts> varuyol hwuvam.") },
        { speaker: "Policy", at: 1, text: ab("zazozon varuyol d<src/a.ts> hwuval.") },
      ],
      tables,
    );
    const calls = log.entries.map((e) => e.readings.map((r) => r.frames.filter((f) => f.key === "edge:vocative").length));
    assert.deepEqual(calls, [[1], [0]]);
    assert.deepEqual(
      log.entries.map((e) => e.addressees && `${e.addressees.by} ${e.addressees.to.map((a) => (a.kind === "speaker" ? a.speaker : `call@${a.turn}`)).join(",")}`),
      ["call call@0", ab("otherSpeaker Ahelan", "Ahelan")],
    );
  });
});

describe("readQuestion: the question is its own turn", () => {
  it("never takes the left edge of a log turn whose utterance it continues", () => {
    // A bare body continues the utterance before it (speech-moves.md#turn-y), so the joined parse frames it with that
    // turn's call; the question drops those frames.
    const log = buildLog([{ speaker: "A", at: 0, text: ab("yalazun zawan vowurol.") }], tables);
    const question = readQuestion(log, ab("zalazun vowurol."), tables)[0]!;
    assert.deepEqual(question.frames.map((f) => f.key), []);
    assert.equal(readQuestion(log, ab("yel zalazun vowurol."), tables)[0]!.frames.some((f) => f.key === "edge:vocative"), false);
  });
});

describe("readQuestion: a link to the log names the log's reading", () => {
  const TEXTS = [ab("zahelan vowurol."), ab("zalazun vehohel."), ab("zazozon vezuyol darth."), ab("zalazun vehohel.")];
  const backTo = (log: Log, text: string) => readQuestion(log, text, tables)[0]!.links.find((l) => l.kind === "standInBack")?.to;
  it("a stand-in pointing back, with the whole log in the window or part of it", () => {
    for (const window of [undefined, 1, 2]) {
      const log = buildLog(TEXTS.map((text, at) => ({ speaker: "A", at, text })), tables, window === undefined ? {} : { window });
      assert.equal(backTo(log, ab("yel zazozon vezuyol darth.")), log.entries.at(-1)!.readings[0]!.id, String(window));
    }
  });
  it("keeps what follows the sentence in the id, and a link inside the question", () => {
    const log = buildLog([{ speaker: "A", at: 0, text: ab("zazozon vezuyol balazun durl vehohel.") }], tables);
    assert.equal(backTo(log, ab("yel zalazun valom durth.")), `${log.readings[0]!.id}/d`);
    const said = readQuestion(log, ab("zahelan vowurol. zazozon vezuyol darth."), tables);
    assert.equal(said[1]!.links.find((l) => l.kind === "standInBack")?.to, said[0]!.id);
  });
});

describe("readQuestion: a NOTIONAL question's supposition link (reader-solver boundary B5)", () => {
  const supposition = (texts: string[], question: string) => {
    const log = buildLog(texts.map((text, at) => ({ speaker: "A", at, text })), tables);
    const links = readQuestion(log, question, tables)[0]!.links.filter((l) => l.kind === "supposition");
    return links.map((l) => [l.key, l.to, l.frame?.family]);
  };
  it("links to the latest stated NOTIONAL reading in the log", () => {
    const texts = [ab("zazozon theyum vowurol."), ab("zazozon vehohel."), ab("zazozon theyum vowurol vul."), ab("zazozon vehohel.")];
    const log = buildLog(texts.map((text, at) => ({ speaker: "A", at, text })), tables);
    assert.deepEqual(supposition(texts, ab("yel zazozon theyum vowurol.")), [["link:supposition", log.readings[2]!.id, "notional"]]);
  });
  it("has no link with no NOTIONAL reading in the log, or no NOTIONAL frame on the question", () => {
    assert.deepEqual(supposition([ab("zazozon vowurol.")], ab("yel zazozon theyum vowurol.")), []);
    assert.deepEqual(supposition([ab("zazozon theyum vowurol.")], ab("yel zazozon vowurol.")), []);
  });

  // The supposition ends with its owner's NOTIONAL frame, and stays shared (notional.md#notional-as-if-framing,
  // interpreter.md#discourse-slots).
  const SUPPOSE = ab("z-Azozon | th-NOTIONAL-suppose | g-role-agent-teach", "Azozon");
  const ASK = spell(ab("y-question | z-Azozon | th-NOTIONAL-suppose | v-teach", "Azozon"));
  /** The reading index the question's supposition link points to, or undefined with no link. */
  const linkedTo = (turns: [string, string][], asker = "B"): number | undefined => {
    const log = buildLog(turns.map(([speaker, gloss], at) => ({ speaker, at, text: spell(gloss) })), tables);
    const links = readQuestion(log, ASK, tables, { speaker: asker })[0]!.links.filter((l) => l.kind === "supposition");
    assert.ok(links.length <= 1);
    return links[0] && log.readings.findIndex((r) => r.id === links[0]!.to);
  };
  it("links to another speaker's supposition, and to the owner's after another speaker's statement word", () => {
    assert.equal(linkedTo([["A", SUPPOSE]]), 0);
    assert.equal(linkedTo([["A", SUPPOSE]], "A"), 0);
    assert.equal(linkedTo([["A", SUPPOSE], ["B", ab("y-statement | z-Azozon | v-teach", "Azozon")]]), 0);
    assert.equal(linkedTo([["A", SUPPOSE], ["B", ab("z-Alazun | th-REPORTED | v-departure", "Alazun")]]), 0);
    assert.equal(linkedTo([["A", SUPPOSE], ["B", ab("x-by-the-way | z-Alazun | v-sleep", "Alazun")]]), 0);
  });
  it("links to the latest supposition still in force, by either speaker", () => {
    assert.equal(linkedTo([["A", SUPPOSE], ["B", ab("z-Alazun | th-NOTIONAL-suppose | v-teach", "Alazun")]]), 1);
    assert.equal(linkedTo([["A", SUPPOSE], ["A", ab("z-Alazun | th-NOTIONAL-suppose | v-teach", "Alazun")]]), 1);
    assert.equal(linkedTo([["A", SUPPOSE], ["B", ab("z-Alazun | th-NOTIONAL-suppose | v-teach", "Alazun")], ["B", ab("y-statement | z-Alazun | v-teach", "Alazun")]]), 0);
  });
  it("has no link once the owner's frame ends: a new channel, a written statement word, by the way, anyone's goodbye", () => {
    assert.equal(linkedTo([["A", SUPPOSE], ["A", ab("z-Alazun | th-REPORTED | v-departure", "Alazun")]]), undefined);
    for (const act of ["y-statement", "y-soft-statement", "y-provisional-statement"])
      assert.equal(linkedTo([["A", SUPPOSE], ["A", ab(`${act} | z-Azozon | v-teach`, "Azozon")]]), undefined, act);
    assert.equal(linkedTo([["A", SUPPOSE], ["A", ab("x-by-the-way | z-Alazun | v-sleep", "Alazun")]]), undefined);
    assert.equal(linkedTo([["A", ab("Alazun", "Alazun")], ["A", SUPPOSE]]), 1);
    assert.equal(linkedTo([["A", ab("Alazun", "Alazun")], ["A", SUPPOSE], ["B", ab("Alazun", "Alazun")]]), undefined);
    assert.equal(linkedTo([["A", ab("Alazun", "Alazun")], ["A", SUPPOSE], ["A", ab("Alazun", "Alazun")]]), undefined);
  });
});
