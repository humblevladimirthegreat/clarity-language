/**
 * Solver tests: a noun written as its kind keeps its details, `kd(K, w(..))` (docs/meta/solver-encoding.md#nouns-and-their-kinds); a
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
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const said = (texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "Bea", at, text })), tables);
const clashing = async (texts: string[]) => (await clashes(said(texts), base)).clashes.map((c) => c.readings);
const verdict = async (texts: string[], question: string) => (await follows(said(texts), q(question), base)).verdict;

// The act: Azozon reads a book, big (`gelazem`), black (`gubulel`), Alazun's or Ahelan's (`om b…`), 3 or 5 (`g_3`).
const allow = (book: string, who: string = ab("zazozon")) => ab(`${who} ${book} vanalayebel hwuval.`);
const forbid = (book: string, who: string = ab("zazozon")) => ab(`${who} ${book} vanalayebel hwuvul.`);

describe("solve: a noun's details under a say word", () => {
  it("two descriptions of a book are two acts: no clash", async () => {
    for (const [a, b] of [
      [ab("danal gelazem"), ab("danal gubulel")],
      [ab("danal om blalazun"), ab("danal om blahelan")],
      [ab("danal g_3"), ab("danal g_5")],
    ]) {
      assert.deepEqual(await clashing([allow(a!), forbid(b!)]), [], `${a} / ${b}`);
    }
  });

  it("the term keeps the details, in the order said, and two orders still meet", async () => {
    const t = translate(said([allow(ab("danal gelazem gubulel"))]), base);
    assert.deepEqual(t.left, []);
    assert.match(t.program, ab(/d\(kd\(ana,w\(dt\("slot:adj","gelazem"\),dt\("slot:adj","gubulel"\)\)\)\)/, "gelazem", "gubulel"));
    assert.deepEqual(await clashing([allow(ab("danal gelazem gubulel")), forbid(ab("danal gubulel gelazem"))]), [["t:0.0", "t:0.1"]]);
  });

  it(ab("a ban on a book meets a permission for Alazun's book, never the other way", "Alazun"), async () => {
    assert.deepEqual(await clashing([forbid(ab("danal")), allow(ab("danal om blalazun"))]), [["t:0.0", "t:0.1"]]);
    assert.deepEqual(await clashing([forbid(ab("danal om blalazun")), allow(ab("danal"))]), []);
    assert.equal(await verdict([forbid(ab("danal"))], allow(ab("danal gubulel"))), "no");
    assert.equal(await verdict([forbid(ab("danal gubulel"))], allow(ab("danal gubulel"))), "no");
    assert.equal(await verdict([forbid(ab("danal gubulel"))], allow(ab("danal"))), "unknown");
    assert.equal(await verdict([forbid(ab("danal gubulel"))], allow(ab("danal gelazem"))), "unknown");
  });

  it("a list's members keep theirs", async () => {
    assert.deepEqual(await clashing([allow(ab("danal gelazem danal gubulel dal")), forbid(ab("danal gubulel"))]), [["t:0.0", "t:0.1"]]);
  });

  it("your book is the called person's book (permission-consent.md#consent)", async () => {
    const doc = translate(said([ab("yazozon. zuwen danal om blawan vanalayebel hwevar blawan.")]), base);
    assert.deepEqual(doc.left, []);
    assert.match(doc.program, ab(/d\(kd\(ana,w\(dt\("hookJob:genitive","om",azozo,w\)\)\)\)/, "om"));
    const log = [ab("yazozon. zalazun danal om blawan vanalayebel hwuval."), forbid(ab("danal om blazozon"), ab("zalazun"))];
    assert.equal((await clashing(log)).length, 1);
  });

  it("a pronoun resumes the same book after another call", async () => {
    const first = ab("yazozon. zalazun danal om blawan vanalayebel hwuval.");
    for (const next of [ab("zalazun danar vanalayebel hwuvul."), ab("yahelan. zalazun danar vanalayebel hwuvul.")]) {
      const log = said([first, next]);
      const found = (await clashes(log, base)).clashes;
      assert.equal(found.length, 1, next);
      assert.match(found[0]!.atom, ab(/"om",azozo,w/, "om"), next);
      assert.doesNotMatch(translate(log, base).program, /ahela/, next);
    }
  });
});

describe("solve: a noun's details in a view, a content clause, a denial and a hinge", () => {
  it("a holder's two views of two books do not clash", async () => {
    const log = [ab("zalazun danal gelazem vanalayebel theyomazozon."), ab("zalazun danal gubulel vanalayebel vul theyomazozon.")];
    assert.deepEqual(await clashing(log), []);
    assert.equal(await verdict(log, ab("zalazun danal gelazem vanalayebel theyomazozon.")), "yes");
    assert.equal(await verdict(log, ab("zalazun danal gubulel vanalayebel theyomazozon.")), "no");
    assert.equal(await verdict(log, ab("zalazun danal vanalayebel theyomazozon.")), "yes");
  });

  it("knowing one and not knowing the other do not clash", async () => {
    assert.deepEqual(await clashing([ab("zalazun vanam darl zazozon danal gelazem vanalayebel."), ab("zalazun vanam vul darl zazozon danal gubulel vanalayebel.")]), []);
  });

  it("each denial is matched by its own claim", async () => {
    const black = ab("zazozon danal gubulel vanalayebel vul.");
    const big = ab("zazozon danal gelazem vanalayebel vul.");
    assert.deepEqual(await clashing([black, big, ab("zazozon danal gelazem vanalayebel.")]), [["t:0.1", "t:0.2"]]);
    assert.deepEqual(await clashing([black, ab("zazozon danal gelazem vanalayebel.")]), []);
  });

  it("a hinge's outcome keeps its details against a denial", async () => {
    const log = [ab("zazozon danal gubulel vanalayebel vul."), ab("zazozon danal gelazem vanalayebel thohem blarl zalazun vezuyol."), ab("zalazun vezuyol.")];
    assert.deepEqual(await clashing(log), []);
    assert.equal(await verdict(log, ab("zazozon danal gelazem vanalayebel.")), "yes");
    assert.equal(await verdict(log, ab("zazozon danal gubulel vanalayebel.")), "no");
  });
});

describe("solve: who a say word names, an adjective on a named thing under a wrap, an empty verb list", () => {
  it("a say word's filler is a first mention, shared by Who and the act: two readings of a dog are two dogs", async () => {
    assert.deepEqual(await clashing([ab("zodozel vowurol hwuzal."), ab("zodozel vowurol hwuzul.")]), []);
    assert.deepEqual(await clashing([ab("zodozel gelazem vowurol hwuzal."), ab("zodozel vowurol hwuzul.")]), []);
    const t = translate(said([ab("zodozel vowurol hwuzal.")]), base);
    assert.match(t.program, /holds\(say\(nm\("t:0\.0",z\),z,close,open,concrete,owuro\(z\(nm\("t:0\.0",z\)\)\)\)\)/);
    assert.match(t.program, /holds\(isa\(nm\("t:0\.0",z\),odoze\)\)/);
  });

  it("a pronoun resumes the same party, and a question matches by kind and details", async () => {
    assert.equal((await clashing([ab("zodozel vowurol hwuzal."), ab("zodozer vowurol hwuzul.")])).length, 1);
    assert.equal(await verdict([ab("zodozel gelazem vowurol hwuzal.")], ab("zodozel vowurol hwuzal.")), "yes");
    assert.equal(await verdict([ab("zodozel gelazem vowurol hwuzal.")], ab("zodozel gubulel vowurol hwuzal.")), "unknown");
    assert.equal(await verdict([ab("zodozel vowurol hwuzul.")], ab("zodozel vowurol hwuzal.")), "no");
  });

  it("a say word under a holder keeps its filler as the kind", () => {
    const t = translate(said([ab("zodozel vowurol hwuzal theyomalazun.")]), base);
    assert.doesNotMatch(t.program, /nm\(/);
  });

  it("an adjective on a named thing goes into the holder's view, and writes nothing under a say word alone", async () => {
    const held = translate(said([ab("zazozon gelazem vowurol theyomalazun.")]), base);
    assert.match(held.program, /holds\(view\(alazu,isa\(azozo,elaze_m\)\)\)/);
    assert.doesNotMatch(held.program, /holds\(isa\(azozo/);
    assert.match(translate(said([ab("zazozon gelazem vowurol hwuval theyomalazun.")]), base).program, /holds\(view\(alazu,isa\(azozo,elaze_m\)\)\)/);
    assert.doesNotMatch(translate(said([ab("zazozon gelazem vowurol hwuval.")]), base).program, /elaze/);
    assert.equal(await verdict([ab("zazozon gelazem vowurol theyomalazun.")], ab("zazozon gelazem theyomalazun.")), "yes");
    assert.equal(await verdict([ab("zazozon gelazem vowurol theyomalazun.")], ab("zazozon gelazem.")), "unknown");
  });

  it("whose a named thing is stays with it, a fact a set of the owner's takes (social-ties.md#genitive)", async () => {
    const his = ab("zahelan godozel om blazozon.");
    const all = ab("zual godozel om blazozon vowurol.");
    assert.deepEqual(translate(said([his]), base).left, []);
    assert.equal(await verdict([his, all], ab("yel zahelan vowurol.")), "yes");
    assert.equal(await verdict([ab("zahelan godozel om blalazun."), all], ab("yel zahelan vowurol.")), "unknown");
    assert.equal(await verdict([ab("zahelan godozel."), all], ab("yel zahelan vowurol.")), "unknown");
  });

  it("a verbless question about a named thing with an owner asks its property, never brings it", async () => {
    const ASKED = ab("yel zahelan godozel om blazozon.");
    assert.equal(await verdict([ab("zahelan godozel om blazozon.")], ASKED), "yes");
    assert.equal(await verdict([ab("zahelan godozel om blazozon vowurol.")], ASKED), "yes");
    for (const other of [ab("zalazun vehohel."), ab("zahelan godozel."), ab("zahelan godozel om blalazun.")]) assert.equal(await verdict([other], ASKED), "unknown", other);
  });

  it("an empty verb list is left out, not kept writing nothing", () => {
    const t = translate(said([ab("zazozon godozel vul.")]), base);
    assert.deepEqual(t.readings, []);
    assert.deepEqual(t.left.map((l) => [l.reason, l.key]), [["noRow", "joinSeries:not"]]);
    // An empty list in a role has no member to deny, so the reading is kept and its claim is reported dropped.
    assert.deepEqual(translate(said([ab("zazozon dur vayebel.")]), base).left.flatMap((l) => [l.reason, ...(l.unused ?? [])]), ["dropped", ab('claim joinSeries:not "zazozon dur vayebel"', "zazozon dur vayebel")]);
  });
});

describe("solve: an adjective before its noun", () => {
  it("says what the one after it does (left-bound-adjectives.md#left-bound-adjectives)", async () => {
    assert.equal(await verdict([ab("glonumul zodozel vowurol.")], ab("zodozel gonumul vowurol.")), "yes");
    assert.equal(await verdict([ab("zodozel gonumul gelazem vowurol.")], ab("glonumul glelazem zodozel vowurol.")), "yes");
    assert.equal(await verdict([ab("glonumul zodozel vowurol.")], ab("zodozel gelazem vowurol.")), "unknown");
  });
});

describe("solve: what a question asks beside a held claim", () => {
  it("a holder's view that is held could be so, and nothing else could (holder.md#naming-a-holder)", async () => {
    const asked = ab("yel zazozon vowurol thomamalazun.");
    assert.equal(await verdict([ab("zazozon vowurol theyomalazun.")], asked), "yes");
    assert.equal(await verdict([ab("zazozon vowurol thomamalazun.")], asked), "yes");
    assert.equal(await verdict([ab("zazozon vowurol theyomahelan.")], asked), "unknown");
    assert.equal(await verdict([ab("zazozon vowurol.")], asked), "unknown");
    assert.equal(await verdict([ab("zazozon vowurol thomamalazun.")], ab("yel zazozon vowurol theyomalazun.")), "unknown");
  });

  it("MAY right before a hinge hedges only the link of a question (contrary-to.md#contrary-to-holder)", async () => {
    for (const hinge of [ab("thezem"), ab("thahum")]) {
      const link = ab(`zazozon vowurol ${hinge} blarl zalazun vozuyel.`);
      const hedged = ab(`zazozon vowurol thomam ${hinge} blarl zalazun vozuyel.`);
      for (const asked of [hedged, ab(`yel ${hedged}`)]) {
        assert.equal(await verdict([hedged], asked), "yes", asked);
        assert.equal(await verdict([link], asked), "yes", asked);
        assert.equal(await verdict([ab("zazozon vowurol. zalazun vozuyel.")], asked), "unknown", asked);
        assert.equal(await verdict([ab("zalazun vozuyel vul.")], asked), "no", asked);
      }
      assert.equal(await verdict([hedged], link), "unknown", link);
    }
  });

  it("*respectively* asks each pair, whatever the log's own pairs (list-structure.md#respectively)", async () => {
    const log = [ab("zazozon zalazun zam vowurol vozuyel wubam vam.")];
    assert.equal(await verdict(log, ab("zazozon zalazun zam vowurol vozuyel wubam vam.")), "yes");
    assert.equal(await verdict(log, ab("zalazun zazozon zam vozuyel vowurol wubam vam.")), "yes");
    assert.equal(await verdict(log, ab("zazozon zahelan zam vowurol vozuyel wubam vam.")), "unknown");
    assert.equal(await verdict(log, ab("zalazun zazozon zam vowurol vozuyel wubam vam.")), "unknown");
  });

  it("a question with a dropped part is no *yes* by the rest of it alone", async () => {
    assert.equal(await verdict([ab("zual vowurol.")], ab("zazozon gan vowurol.")), "unknown");
    assert.equal(await verdict([ab("zual vowurol.")], ab("zazozon vowurol.")), "yes");
    assert.equal(await verdict([ab("zual vowurol vul.")], ab("zazozon gan vowurol.")), "no");
    assert.equal(await verdict([ab("zazozon gan vowurol.")], ab("zazozon gan vowurol.")), "yes");
  });
});

describe("solve: two statements that differ in a detail alone", () => {
  it("holds both, in either order (docs/meta/truth-check.md#laws)", async () => {
    for (const [a, b] of [
      [ab("zazozon gluzemel dahelan vayebel."), ab("zazozon guzemel dahelan vayebel.")],
      [ab("zazozon vozuyel thahum blarl zalazun vowurol."), ab("zazozon vozuyel herom blarl zalazun vowurol.")],
      [ab("zazozon haburom vowurol."), ab("zazozon gonumul haburom vowurol.")],
      [ab("verulal."), ab("zazozon vowurol thahum blerulal.")],
    ] as const) {
      for (const texts of [[a, b], [b, a]]) for (const asked of [a, b]) assert.equal(await verdict(texts, ab(`yel ${asked}`)), "yes", `${texts.join(" ")} ? ${asked}`);
    }
  });

  it("holds the detail of the statement that says it, and no other", async () => {
    assert.equal(await verdict([ab("zazozon vowurol."), ab("zazozon guzemel dahelan vayebel.")], ab("yel zazozon gluzemel dahelan vayebel.")), "unknown");
  });

  it("fills a blank from the second statement", async () => {
    const answer = await fill(said([ab("zazozon gluzemel dahelan vayebel."), ab("zazozon guzemel dahelan vayebel.")]), q(ab("yel zar guzemel dahelan vayebel.")), base);
    assert.deepEqual(answer.fillers.map(({ term }) => term), [[ab("zazozon")]]);
  });
});
