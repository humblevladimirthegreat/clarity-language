/**
 * Solver tests: a noun written as its kind keeps its details, `kd(K, w(..))` (docs/meta/solver.md#encoding); a
 * say word's filler is a first mention, an adjective on a named thing goes into a holder's view, an empty verb list is left.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, fill, type SolveOptions } from "./solve.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import type { Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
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
      ["danal om blalazun", "danal om blahelan"],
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
    assert.deepEqual(await clashing([forbid("danal"), allow("danal om blalazun")]), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashing([forbid("danal om blalazun"), allow("danal")]), []);
    assert.equal(await verdict([forbid("danal")], allow("danal gubulel")), "no");
    assert.equal(await verdict([forbid("danal gubulel")], allow("danal gubulel")), "no");
    assert.equal(await verdict([forbid("danal gubulel")], allow("danal")), "unknown");
    assert.equal(await verdict([forbid("danal gubulel")], allow("danal gelazem")), "unknown");
  });

  it("a list's members keep theirs", async () => {
    assert.deepEqual(await clashing([allow("danal gelazem danal gubulel dal"), forbid("danal gubulel")]), [["t:0.0", "t:0.1"]]);
  });

  it("your book is the called person's book (permission-consent.md#consent)", async () => {
    const doc = translate(said(["yazozon. zuwen danal om blawan vanalayebel hwevar blawan."]), base);
    assert.deepEqual(doc.left, []);
    assert.match(doc.program, /d\(kd\(ana,w\(dt\("hookJob:genitive","om",azozo,w\)\)\)\)/);
    const log = ["yazozon. zalazun danal om blawan vanalayebel hwuval.", forbid("danal om blazozon", "zalazun")];
    assert.equal((await clashing(log)).length, 1);
  });

  it("a pronoun resumes the same book after another call", async () => {
    const first = "yazozon. zalazun danal om blawan vanalayebel hwuval.";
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

describe("solve: who a say word names, an adjective on a named thing under a wrap, an empty verb list", () => {
  it("a say word's filler is a first mention, shared by Who and the act: two readings of a dog are two dogs", async () => {
    assert.deepEqual(await clashing(["zodozel vowurol hwuzal.", "zodozel vowurol hwuzul."]), []);
    assert.deepEqual(await clashing(["zodozel gelazem vowurol hwuzal.", "zodozel vowurol hwuzul."]), []);
    const t = translate(said(["zodozel vowurol hwuzal."]), base);
    assert.match(t.program, /holds\(say\(nm\("t:0\.0",z\),z,close,open,concrete,owuro\(z\(nm\("t:0\.0",z\)\)\)\)\)/);
    assert.match(t.program, /holds\(isa\(nm\("t:0\.0",z\),odoze\)\)/);
  });

  it("a pronoun resumes the same party, and a question matches by kind and details", async () => {
    assert.equal((await clashing(["zodozel vowurol hwuzal.", "zodozer vowurol hwuzul."])).length, 1);
    assert.equal(await verdict(["zodozel gelazem vowurol hwuzal."], "zodozel vowurol hwuzal."), "yes");
    assert.equal(await verdict(["zodozel gelazem vowurol hwuzal."], "zodozel gubulel vowurol hwuzal."), "unknown");
    assert.equal(await verdict(["zodozel vowurol hwuzul."], "zodozel vowurol hwuzal."), "no");
  });

  it("a say word under a holder keeps its filler as the kind", () => {
    const t = translate(said(["zodozel vowurol hwuzal theyomalazun."]), base);
    assert.doesNotMatch(t.program, /nm\(/);
  });

  it("an adjective on a named thing goes into the holder's view, and writes nothing under a say word alone", async () => {
    const held = translate(said(["zazozon gelazem vowurol theyomalazun."]), base);
    assert.match(held.program, /holds\(view\(alazu,isa\(azozo,elaze_m\)\)\)/);
    assert.doesNotMatch(held.program, /holds\(isa\(azozo/);
    assert.match(translate(said(["zazozon gelazem vowurol hwuval theyomalazun."]), base).program, /holds\(view\(alazu,isa\(azozo,elaze_m\)\)\)/);
    assert.doesNotMatch(translate(said(["zazozon gelazem vowurol hwuval."]), base).program, /elaze/);
    assert.equal(await verdict(["zazozon gelazem vowurol theyomalazun."], "zazozon gelazem theyomalazun."), "yes");
    assert.equal(await verdict(["zazozon gelazem vowurol theyomalazun."], "zazozon gelazem."), "unknown");
  });

  it("whose a named thing is stays with it, a fact a set of the owner's takes (social-ties.md#genitive)", async () => {
    const his = "zahelan godozel om blazozon.";
    const all = "zual godozel om blazozon vowurol.";
    assert.deepEqual(translate(said([his]), base).left, []);
    assert.equal(await verdict([his, all], "yel zahelan vowurol."), "yes");
    assert.equal(await verdict(["zahelan godozel om blalazun.", all], "yel zahelan vowurol."), "unknown");
    assert.equal(await verdict(["zahelan godozel.", all], "yel zahelan vowurol."), "unknown");
  });

  it("a verbless question about a named thing with an owner asks its property, never brings it", async () => {
    const ASKED = "yel zahelan godozel om blazozon.";
    assert.equal(await verdict(["zahelan godozel om blazozon."], ASKED), "yes");
    assert.equal(await verdict(["zahelan godozel om blazozon vowurol."], ASKED), "yes");
    for (const other of ["zalazun vehohel.", "zahelan godozel.", "zahelan godozel om blalazun."]) assert.equal(await verdict([other], ASKED), "unknown", other);
  });

  it("an empty verb list is left out, not kept writing nothing", () => {
    const t = translate(said(["zazozon godozel vul."]), base);
    assert.deepEqual(t.readings, []);
    assert.deepEqual(t.left.map((l) => [l.reason, l.key]), [["noRow", "joinSeries:not"]]);
    // An empty list in a role has no member to deny, so the reading is kept and its claim is reported dropped.
    assert.deepEqual(translate(said(["zazozon dur vayebel."]), base).left.flatMap((l) => [l.reason, ...(l.unused ?? [])]), ["dropped", 'claim joinSeries:not "zazozon dur vayebel"']);
  });
});

describe("solve: an adjective before its noun", () => {
  it("says what the one after it does (left-bound-adjectives.md#left-bound-adjectives)", async () => {
    assert.equal(await verdict(["glonumul zodozel vowurol."], "zodozel gonumul vowurol."), "yes");
    assert.equal(await verdict(["zodozel gonumul gelazem vowurol."], "glonumul glelazem zodozel vowurol."), "yes");
    assert.equal(await verdict(["glonumul zodozel vowurol."], "zodozel gelazem vowurol."), "unknown");
  });
});

describe("solve: what a question asks beside a held claim", () => {
  it("a holder's view that is held could be so, and nothing else could (holder.md#naming-a-holder)", async () => {
    const asked = "yel zazozon vowurol thomamalazun.";
    assert.equal(await verdict(["zazozon vowurol theyomalazun."], asked), "yes");
    assert.equal(await verdict(["zazozon vowurol thomamalazun."], asked), "yes");
    assert.equal(await verdict(["zazozon vowurol theyomahelan."], asked), "unknown");
    assert.equal(await verdict(["zazozon vowurol."], asked), "unknown");
    assert.equal(await verdict(["zazozon vowurol thomamalazun."], "yel zazozon vowurol theyomalazun."), "unknown");
  });

  it("MAY right before a hinge hedges only the link of a question (contrary-to.md#contrary-to-holder)", async () => {
    for (const hinge of ["thezem", "thahum"]) {
      const link = `zazozon vowurol ${hinge} blarl zalazun vozuyel.`;
      const hedged = `zazozon vowurol thomam ${hinge} blarl zalazun vozuyel.`;
      for (const asked of [hedged, `yel ${hedged}`]) {
        assert.equal(await verdict([hedged], asked), "yes", asked);
        assert.equal(await verdict([link], asked), "yes", asked);
        assert.equal(await verdict(["zazozon vowurol. zalazun vozuyel."], asked), "unknown", asked);
        assert.equal(await verdict(["zalazun vozuyel vul."], asked), "no", asked);
      }
      assert.equal(await verdict([hedged], link), "unknown", link);
    }
  });

  it("*respectively* asks each pair, whatever the log's own pairs (list-structure.md#respectively)", async () => {
    const log = ["zazozon zalazun zam vowurol vozuyel wubam vam."];
    assert.equal(await verdict(log, "zazozon zalazun zam vowurol vozuyel wubam vam."), "yes");
    assert.equal(await verdict(log, "zalazun zazozon zam vozuyel vowurol wubam vam."), "yes");
    assert.equal(await verdict(log, "zazozon zahelan zam vowurol vozuyel wubam vam."), "unknown");
    assert.equal(await verdict(log, "zalazun zazozon zam vowurol vozuyel wubam vam."), "unknown");
  });

  it("a question with a dropped part is no *yes* by the rest of it alone", async () => {
    assert.equal(await verdict(["zual vowurol."], "zazozon gan vowurol."), "unknown");
    assert.equal(await verdict(["zual vowurol."], "zazozon vowurol."), "yes");
    assert.equal(await verdict(["zual vowurol vul."], "zazozon gan vowurol."), "no");
    assert.equal(await verdict(["zazozon gan vowurol."], "zazozon gan vowurol."), "yes");
  });
});

describe("solve: two statements that differ in a detail alone", () => {
  it("holds both, in either order (docs/meta/truth-check.md#laws)", async () => {
    for (const [a, b] of [
      ["zazozon gluzemel dahelan vayebel.", "zazozon guzemel dahelan vayebel."],
      ["zazozon vozuyel thahum blarl zalazun vowurol.", "zazozon vozuyel herom blarl zalazun vowurol."],
      ["zazozon haburom vowurol.", "zazozon gonumul haburom vowurol."],
      ["verulal.", "zazozon vowurol thahum blerulal."],
    ] as const) {
      for (const texts of [[a, b], [b, a]]) for (const asked of [a, b]) assert.equal(await verdict(texts, `yel ${asked}`), "yes", `${texts.join(" ")} ? ${asked}`);
    }
  });

  it("holds the detail of the statement that says it, and no other", async () => {
    assert.equal(await verdict(["zazozon vowurol.", "zazozon guzemel dahelan vayebel."], "yel zazozon gluzemel dahelan vayebel."), "unknown");
  });

  it("fills a blank from the second statement", async () => {
    const answer = await fill(said(["zazozon gluzemel dahelan vayebel.", "zazozon guzemel dahelan vayebel."]), q("yel zar guzemel dahelan vayebel."), base);
    assert.deepEqual(answer.fillers.map(({ term }) => term), [["zazozon"]]);
  });
});
