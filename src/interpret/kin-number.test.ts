/**
 * Kin numbers (generations.md): a rank with a generation is a relative, by generation and closeness, on `/ɡ/` and the
 * noun letters, and counts members on `/x/`, `/h/`, `/v/` and `/y/`; the kin noun, its endings, and what is refused.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { isGenerationCount, kinNumber } from "../parse/kin-number.js";
import { parseWithTables } from "../parse/parse-core.js";
import { flattenWords } from "../find/query.js";
import { sameReadings } from "./equal.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import type { SolveOptions } from "./solve.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import type { Reading, Term } from "./types.js";
import { termValue } from "./value.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const tables = loadDefaultTables();
const read = (text: string): Reading[] => readText(text, tables);
const subject = (text: string): Term => read(text)[0]!.claim.roles.subject!;
const wordOf = (text: string, raw: string) => flattenWords(parseWithTables(text, tables), text.split(/[ .]+/).filter(Boolean)).map((w) => w.word).find((w) => w.raw === raw)!;
const base: SolveOptions = { lexicon: tables };
const verdict = async (said: string, question: string): Promise<string> =>
  (await follows(buildLog([{ speaker: "Bea", at: 0, text: said }], tables), read(question)[0]!, base)).verdict;

describe("kin numbers: closeness", () => {
  it("generations.md#kin-generations: the fifteen words of the table, by generation and closeness", () => {
    const table: [string, number, number][] = [
      [ab("growudol"), -2, 1], [ab("growudoyadol"), -2, 2], [ab("growudoyagel"), -2, 3],
      [ab("growubal"), -1, 1], [ab("growubayadol"), -1, 2], [ab("growubayagel"), -1, 3],
      [ab("growamol"), 0, 1], [ab("growamoyadol"), 0, 2], [ab("growamoyagel"), 0, 3],
      [ab("growabal"), 1, 1], [ab("growabayadol"), 1, 2], [ab("growabayagel"), 1, 3],
      [ab("growadol"), 2, 1], [ab("growadoyadol"), 2, 2], [ab("growadoyagel"), 2, 3],
    ];
    for (const [word, generation, closeness] of table) {
      const detail = (subject(ab(`zeyel ${word} blazozon vowurol.`)) as Extract<Term, { kind: "thing" }>).details[0]!;
      assert.equal(detail.values["generation"], String(generation), word);
      assert.equal(detail.values["closeness"], String(closeness), word);
      assert.equal(detail.values["number"], undefined, word);
    }
  });

  it("no digit is the closest, but on `/x/` the first of a level is not the level", () => {
    const same = (a: string, b: string): boolean => sameReadings(a, b, tables).verdict === "same";
    assert.ok(same(ab("zeyel growubayabal blazozon vowurol."), ab("zeyel growubal blazozon vowurol.")));
    assert.ok(same(ab("zrowubayabal vowurol."), ab("zrowubal vowurol.")));
    assert.ok(!same(ab("x#1e-1 zalazun veruvol."), ab("x#e-1 zalazun veruvol.")));
  });

  it(ab("the letter picks the job: closeness on `/ɡ/ /z/ /d/ /b/` and `/y/` with `-n`, a count elsewhere", "-n"), () => {
    const kin: [string, string][] = [[ab("zeyel g#2e1 vowurol."), "g#2e1"], [ab("z#2e1 vowurol."), "z#2e1"], [ab("zalazun d#2e1 vayebel."), "d#2e1"], [ab("zazozon vezuyol b#2e1."), "b#2e1"], ["y@#2e1.", "y@#2e1"]];
    for (const [text, raw] of kin) assert.deepEqual(kinNumber(wordOf(text, raw)), { generation: 1, closeness: 2 }, text);
    const counts: [string, string][] = [[ab("x#2e1 zalazun veruvol."), "x#2e1"], [ab("h#2e1 zazozon vowurol."), "h#2e1"], [ab("zazozon v#2e1."), "v#2e1"], ["y#2e1.", "y#2e1"], [ab("x#-1e2 zalazun veruvol."), "x#-1e2"]];
    for (const [text, raw] of counts) {
      assert.equal(kinNumber(wordOf(text, raw)), undefined, text);
      assert.ok(isGenerationCount(wordOf(text, raw)), text);
    }
    for (const raw of ["g#2,3e1", "g#1.5e1", "g#2", "g#e"]) assert.equal(kinNumber(wordOf(ab(`zeyel ${raw} vowurol.`), raw)), undefined, raw);
  });

  it("keeps whose relative it is, and how close", async () => {
    const said = ab("zeyel growubal blazozon vowurol.");
    assert.equal(await verdict(said, ab("yel zeyel growubayabal blazozon vowurol.")), "yes");
    assert.equal(await verdict(said, ab("yel zeyel growubal blalazun vowurol.")), "unknown");
    assert.equal(await verdict(said, ab("yel zeyel growubayadol blazozon vowurol.")), "unknown");
  });
});

describe("kin numbers: the noun and its endings", () => {
  it("generations.md#kin-nouns: a relative on a noun letter is a new thing, and a plain number an amount", () => {
    const relatives: [string, "subject" | "object" | "extraNoun"][] = [[ab("zrowubal vowurol."), "subject"], [ab("zalazun drowubal vayebel."), "object"], [ab("zazozon vezuyol browubal."), "extraNoun"]];
    for (const [text, role] of relatives) {
      const reading = read(text)[0]!;
      const term = reading.claim.roles[role]!;
      assert.equal(term.kind, "thing", text);
      assert.deepEqual(termValue(term), { kind: "kin", generation: -1, closeness: 1 }, text);
      assert.ok(reading.frames.some((f) => f.key === "slot:newMember" && f.hosted === term), text);
    }
    const amount = read(ab("zragel vezuvel."))[0]!;
    assert.equal(amount.claim.roles.subject!.kind, "number");
    assert.deepEqual(termValue(amount.claim.roles.subject!), { kind: "scalar", value: 3 });
    assert.ok(!amount.frames.some((f) => f.key === "slot:newMember"));
  });

  it(ab("`-m` is someone in that place, not that relative", "-m"), async () => {
    assert.equal(await verdict(ab("zalazun growamom blazozon."), ab("yel zalazun growamom blazozon.")), "yes");
    assert.equal(await verdict(ab("zalazun growamom blazozon."), ab("yel zalazun growamol blazozon.")), "unknown");
  });

  it(ab("`-n` is a name: one person on every letter, a title after a name", "-n"), async () => {
    const mom = subject(ab("zrowuban vowurol."));
    assert.ok(mom.kind === "thing" && mom.named);
    assert.equal(await verdict(ab("zrowuban vowurol."), ab("yel zrowubayaban vowurol.")), "yes");
    assert.equal(await verdict(ab("zrowuban vowurol."), ab("yel zrowubal vowurol.")), "unknown");
    assert.equal(await verdict(ab("zalazun growubayadon vowurol."), ab("yel zalazun vowurol.")), "yes");
  });

  it(ab("on `/y/` with `-n` it calls the relative, who is then *you*; with `-l` it is a shouted place", "-n", "-l"), async () => {
    const frames = (text: string): string[] => read(text)[0]!.frames.map((f) => f.key);
    assert.ok(frames(ab("yrowuban zazozon vowurol.")).includes("edge:vocative"));
    assert.equal(await verdict(ab("yrowuban zawan vowurol."), ab("yel zrowuban vowurol.")), "yes");
    assert.equal(kinNumber(wordOf(ab("yrowubal."), ab("yrowubal"))), undefined);
    assert.ok(!frames(ab("yrowubal.")).includes("edge:vocative"));
  });

  it(ab("`-r` resumes the relative, with or without the digit", "-r"), async () => {
    assert.equal(await verdict(ab("zrowubal vowurol. zrowubar vehohel."), ab("yel zrowubal vehohel.")), "yes");
    assert.equal(await verdict(ab("zrowubayabal vowurol. zrowubar vehohel."), ab("yel zrowubal vehohel.")), "yes");
  });
});

describe("kin numbers: refused", () => {
  const message = (text: string): string => {
    try {
      parseWithTables(text, tables);
    } catch (error) {
      return (error as Error).message;
    }
    return "";
  };

  it("a kin noun hosts no `bl-` word, and the message says whose with a noun first", () => {
    assert.match(message(ab("zrowubal blazozon vowurol.")), ab(/zeyel growubal blazozon/));
    assert.match(message(ab("zazozon drowubayadol blazozon vayebel.")), ab(/zeyel growubal blazozon/));
  });

  it("no count from the end and no zero on a kin number; both stay on `/x/`", () => {
    assert.match(message(ab("zalazun g#-1e0 blazozon vowurol.")), /ordinary rank before the kin number/);
    assert.match(message(ab("zalazun g#0e0 blazozon vowurol.")), /leave the digit out/);
    for (const text of [ab("x#-1e2 zalazun veruvol."), ab("x#0e0 zalazun veruvol.")]) assert.equal(message(text), "", text);
  });
});
