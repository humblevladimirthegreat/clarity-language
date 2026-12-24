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
      ["growudol", -2, 1], ["growudoyadol", -2, 2], ["growudoyagel", -2, 3],
      ["growubal", -1, 1], ["growubayadol", -1, 2], ["growubayagel", -1, 3],
      ["growamol", 0, 1], ["growamoyadol", 0, 2], ["growamoyagel", 0, 3],
      ["growabal", 1, 1], ["growabayadol", 1, 2], ["growabayagel", 1, 3],
      ["growadol", 2, 1], ["growadoyadol", 2, 2], ["growadoyagel", 2, 3],
    ];
    for (const [word, generation, closeness] of table) {
      const detail = (subject(`zeyel ${word} blazozon vowurol.`) as Extract<Term, { kind: "thing" }>).details[0]!;
      assert.equal(detail.values["generation"], String(generation), word);
      assert.equal(detail.values["closeness"], String(closeness), word);
      assert.equal(detail.values["number"], undefined, word);
    }
  });

  it("no digit is the closest, but on `/x/` the first of a level is not the level", () => {
    const same = (a: string, b: string): boolean => sameReadings(a, b, tables).verdict === "same";
    assert.ok(same("zeyel growubayabal blazozon vowurol.", "zeyel growubal blazozon vowurol."));
    assert.ok(same("zrowubayabal vowurol.", "zrowubal vowurol."));
    assert.ok(!same("x#1e-1 zalazun veruvol.", "x#e-1 zalazun veruvol."));
  });

  it("the letter picks the job: closeness on `/ɡ/ /z/ /d/ /b/` and `/y/` with `-n`, a count elsewhere", () => {
    const kin: [string, string][] = [["zeyel g#2e1 vowurol.", "g#2e1"], ["z#2e1 vowurol.", "z#2e1"], ["zalazun d#2e1 vayebel.", "d#2e1"], ["zazozon vezuyol b#2e1.", "b#2e1"], ["y@#2e1.", "y@#2e1"]];
    for (const [text, raw] of kin) assert.deepEqual(kinNumber(wordOf(text, raw)), { generation: 1, closeness: 2 }, text);
    const counts: [string, string][] = [["x#2e1 zalazun veruvol.", "x#2e1"], ["h#2e1 zazozon vowurol.", "h#2e1"], ["zazozon v#2e1.", "v#2e1"], ["y#2e1.", "y#2e1"], ["x#-1e2 zalazun veruvol.", "x#-1e2"]];
    for (const [text, raw] of counts) {
      assert.equal(kinNumber(wordOf(text, raw)), undefined, text);
      assert.ok(isGenerationCount(wordOf(text, raw)), text);
    }
    for (const raw of ["g#2,3e1", "g#1.5e1", "g#2", "g#e"]) assert.equal(kinNumber(wordOf(`zeyel ${raw} vowurol.`, raw)), undefined, raw);
  });

  it("keeps whose relative it is, and how close", async () => {
    const said = "zeyel growubal blazozon vowurol.";
    assert.equal(await verdict(said, "yel zeyel growubayabal blazozon vowurol."), "yes");
    assert.equal(await verdict(said, "yel zeyel growubal blalazun vowurol."), "unknown");
    assert.equal(await verdict(said, "yel zeyel growubayadol blazozon vowurol."), "unknown");
  });
});

describe("kin numbers: the noun and its endings", () => {
  it("generations.md#kin-nouns: a relative on a noun letter is a new thing, and a plain number an amount", () => {
    const relatives: [string, "subject" | "object" | "extraNoun"][] = [["zrowubal vowurol.", "subject"], ["zalazun drowubal vayebel.", "object"], ["zazozon vezuyol browubal.", "extraNoun"]];
    for (const [text, role] of relatives) {
      const reading = read(text)[0]!;
      const term = reading.claim.roles[role]!;
      assert.equal(term.kind, "thing", text);
      assert.deepEqual(termValue(term), { kind: "kin", generation: -1, closeness: 1 }, text);
      assert.ok(reading.frames.some((f) => f.key === "slot:newMember" && f.hosted === term), text);
    }
    const amount = read("zragel vezuvel.")[0]!;
    assert.equal(amount.claim.roles.subject!.kind, "number");
    assert.deepEqual(termValue(amount.claim.roles.subject!), { kind: "scalar", value: 3 });
    assert.ok(!amount.frames.some((f) => f.key === "slot:newMember"));
  });

  it("`-m` is someone in that place, not that relative", async () => {
    assert.equal(await verdict("zalazun growamom blazozon.", "yel zalazun growamom blazozon."), "yes");
    assert.equal(await verdict("zalazun growamom blazozon.", "yel zalazun growamol blazozon."), "unknown");
  });

  it("`-n` is a name: one person on every letter, a title after a name", async () => {
    const mom = subject("zrowuban vowurol.");
    assert.ok(mom.kind === "thing" && mom.named);
    assert.equal(await verdict("zrowuban vowurol.", "yel zrowubayaban vowurol."), "yes");
    assert.equal(await verdict("zrowuban vowurol.", "yel zrowubal vowurol."), "unknown");
    assert.equal(await verdict("zalazun growubayadon vowurol.", "yel zalazun vowurol."), "yes");
  });

  it("on `/y/` with `-n` it calls the relative, who is then *you*; with `-l` it is a shouted place", async () => {
    const frames = (text: string): string[] => read(text)[0]!.frames.map((f) => f.key);
    assert.ok(frames("yrowuban zazozon vowurol.").includes("edge:vocative"));
    assert.equal(await verdict("yrowuban zawan vowurol.", "yel zrowuban vowurol."), "yes");
    assert.equal(kinNumber(wordOf("yrowubal.", "yrowubal")), undefined);
    assert.ok(!frames("yrowubal.").includes("edge:vocative"));
  });

  it("`-r` resumes the relative, with or without the digit", async () => {
    assert.equal(await verdict("zrowubal vowurol. zrowubar vehohel.", "yel zrowubal vehohel."), "yes");
    assert.equal(await verdict("zrowubayabal vowurol. zrowubar vehohel.", "yel zrowubal vehohel."), "yes");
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
    assert.match(message("zrowubal blazozon vowurol."), /zeyel growubal blazozon/);
    assert.match(message("zazozon drowubayadol blazozon vayebel."), /zeyel growubal blazozon/);
  });

  it("no count from the end and no zero on a kin number; both stay on `/x/`", () => {
    assert.match(message("zalazun g#-1e0 blazozon vowurol."), /ordinary rank before the kin number/);
    assert.match(message("zalazun g#0e0 blazozon vowurol."), /leave the digit out/);
    for (const text of ["x#-1e2 zalazun veruvol.", "x#0e0 zalazun veruvol."]) assert.equal(message(text), "", text);
  });
});
