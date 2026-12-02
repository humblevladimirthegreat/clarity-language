/** Solver tests: a noun written as its kind keeps its details, `kd(K, w(..))` (docs/meta/solver.md#encoding, Things). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, follows, type SolveOptions } from "./solve.js";
import { translate } from "./translate.js";
import type { Reading } from "./types.js";

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = join(here, "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const said = (texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "Bea", at, text })), tables);
const clashing = async (texts: string[]) => (await clashes(said(texts), base)).clashes.map((c) => c.readings);
const verdict = async (texts: string[], question: string) => (await follows(said(texts), q(question), base)).verdict;

// The act: Azozon reads a book, big (`gelazem`), black (`gubulel`), Alazun's or Ahelan's (`om b…`), 3 or 5 (`g_3`).
const allow = (book: string, who = "zazozon") => `${who} ${book} vanalayebel hwuval.`;
const forbid = (book: string, who = "zazozon") => `${who} ${book} vanalayebel hwuvul.`;

describe("solve: a noun's details under a say word", () => {
  it("two descriptions of a book are two acts: no clash", async () => {
    for (const [a, b] of [
      ["danal gelazem", "danal gubulel"],
      ["danal om balazun", "danal om bahelan"],
      ["danal g_3", "danal g_5"],
    ]) {
      assert.deepEqual(await clashing([allow(a!), forbid(b!)]), [], `${a} / ${b}`);
    }
  });

  it("the term keeps the details, in the order said, and two orders still meet", async () => {
    const t = translate(said([allow("danal gelazem gubulel")]), base);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /d\(kd\(ana,w\(dt\("slot:adj","gelazem"\),dt\("slot:adj","gubulel"\)\)\)\)/);
    assert.deepEqual(await clashing([allow("danal gelazem gubulel"), forbid("danal gubulel gelazem")]), [["t:0.0", "t:0.1"]]);
  });

  it("a ban on a book meets a permission for Alazun's book, never the other way", async () => {
    assert.deepEqual(await clashing([forbid("danal"), allow("danal om balazun")]), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashing([forbid("danal om balazun"), allow("danal")]), []);
    assert.equal(await verdict([forbid("danal")], allow("danal gubulel")), "no");
    assert.equal(await verdict([forbid("danal gubulel")], allow("danal gubulel")), "no");
    assert.equal(await verdict([forbid("danal gubulel")], allow("danal")), "unknown");
    assert.equal(await verdict([forbid("danal gubulel")], allow("danal gelazem")), "unknown");
  });

  it("a list's members keep theirs", async () => {
    assert.deepEqual(await clashing([allow("danal gelazem danal gubulel dal"), forbid("danal gubulel")]), [["t:0.0", "t:0.1"]]);
  });

  it("your book is the called person's book (permission-consent.md#consent)", async () => {
    const doc = translate(said(["yazozon. zuwen danal om bawan vanalayebel hwevar blawan."]), base);
    assert.deepEqual(doc.left, []);
    assert.match(doc.program, /d\(kd\(ana,w\(dt\("hookJob:genitive","om",azozo,w\)\)\)\)/);
    const log = ["yazozon. zalazun danal om bawan vanalayebel hwuval.", forbid("danal om bazozon", "zalazun")];
    assert.equal((await clashing(log)).length, 1);
  });

  it("a pronoun resumes the same book after another call", async () => {
    const first = "yazozon. zalazun danal om bawan vanalayebel hwuval.";
    for (const next of ["zalazun danar vanalayebel hwuvul.", "yahelan. zalazun danar vanalayebel hwuvul."]) {
      const log = said([first, next]);
      const found = (await clashes(log, base)).clashes;
      assert.equal(found.length, 1, next);
      assert.match(found[0]!.atom, /"om",azozo,w/, next);
      assert.doesNotMatch(translate(log, base).program, /ahela/, next);
    }
  });
});

describe("solve: a noun's details in a view, a content clause, a denial and a hinge", () => {
  it("a holder's two views of two books do not clash", async () => {
    const log = ["zalazun danal gelazem vanalayebel theyomazozon.", "zalazun danal gubulel vanalayebel vul theyomazozon."];
    assert.deepEqual(await clashing(log), []);
    assert.equal(await verdict(log, "zalazun danal gelazem vanalayebel theyomazozon."), "yes");
    assert.equal(await verdict(log, "zalazun danal gubulel vanalayebel theyomazozon."), "no");
    assert.equal(await verdict(log, "zalazun danal vanalayebel theyomazozon."), "yes");
  });

  it("knowing one and not knowing the other do not clash", async () => {
    assert.deepEqual(await clashing(["zalazun vanam darl zazozon danal gelazem vanalayebel.", "zalazun vanam vul darl zazozon danal gubulel vanalayebel."]), []);
  });

  it("each denial is matched by its own claim", async () => {
    const black = "zazozon danal gubulel vanalayebel vul.";
    const big = "zazozon danal gelazem vanalayebel vul.";
    assert.deepEqual(await clashing([black, big, "zazozon danal gelazem vanalayebel."]), [["t:0.1", "t:0.2"]]);
    assert.deepEqual(await clashing([black, "zazozon danal gelazem vanalayebel."]), []);
  });

  it("a hinge's outcome keeps its details against a denial", async () => {
    const log = ["zazozon danal gubulel vanalayebel vul.", "zazozon danal gelazem vanalayebel thohem blarl zalazun vezuyol.", "zalazun vezuyol."];
    assert.deepEqual(await clashing(log), []);
    assert.equal(await verdict(log, "zazozon danal gelazem vanalayebel."), "yes");
    assert.equal(await verdict(log, "zazozon danal gubulel vanalayebel."), "no");
  });
});
