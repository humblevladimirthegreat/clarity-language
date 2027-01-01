/**
 * The accounting guard (docs/meta/solver.md): every frame, link, SHARED detail and blank of a reading in the program
 * was used by a row; a reading with anything unused is in `left` with reason `unused`. The sweep runs every grammar
 * example the reading pass in `src/find/` reads through `translate()`, so the next silent drop fails here.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { type Walk, walkAccounting } from "./accounting-walk.js";
import { buildLog } from "./log.js";
import { translate } from "./translate.js";
import { ab } from "../ageben-marks.js";

// test-shard-group: doc-example-index

const tables = loadDefaultTables();
const logOf = (texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const program = (...texts: string[]) => translate(logOf(texts), { lexicon: tables });

describe("accounting guard: grammar examples", () => {
  let walked: Walk | undefined;
  const walkOnce = () => (walked ??= walkAccounting(tables));

  it("translate() never throws, and every reading in the program used all its parts; the rest are left as unused", () => {
    const walk = walkOnce();
    assert.deepEqual(walk.unnamed, [], "unused names its parts");
    assert.ok(walk.kept > 1000, `the sweep reads the grammar examples (kept ${walk.kept})`);
    assert.deepEqual(walk.silent.slice(0, 20), [], `${walk.silent.length} silent drop(s)`);
  });

  it("a frame the reader carried is used by a row or named in left, never left unused (interpreter.md#discourse-slots)", () => {
    const dropped = walkOnce().left.filter((l) => l.reason === "unused" && l.unused.some((part) => part.startsWith("link carry:")));
    assert.deepEqual(dropped.map((l) => `${l.file}: ${l.text}: ${l.unused.join(", ")}`), []);
  });
});

describe("accounting guard: the drops it catches", () => {
  const left = (...texts: string[]) => program(...texts).left.map((l) => `${l.reason} ${l.key ?? l.construction}`);

  it("each construction's parts are used, or the reading is left with the reason", () => {
    const cases: [string[], string[]][] = [
      // A plain and list, a hinge, and a resumed pronoun are kept.
      [[ab("zazozon zalazun zal vowurol.")], []],
      [[ab("zual gogozel vowurol.")], []],
      [[ab("zazozon vowurol."), ab("zazozorx vehohel.")], []],
      // Row 30: a channel carried to a sentence with a restrictor is used there, as on a bare one.
      [[ab("zalazun thevum vudurul."), ab("zazozon hual vozuyel.")], []],
      // R4a-11: a say word over an and list uses the list, a rule for each member whatever its answer.
      [[ab("zazozon zalazun zal vowurol hwuval.")], []],
      [[ab("zazozon zalazun zal vowurol hwuvul.")], []],
      // Row 62: a group of any job as an item of `xel` or `xul` is kept, as `grp(Id, K)`.
      [[ab("zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.")], []],
      [[ab("zalazun veruvol xal zahelan vezuvel xel zazozon vowurol.")], []],
      [[ab("zazozon vehohel xan zalazun vowurol xel zahelan veruvol.")], []],
      [[ab("zalazun veruvol xal zahelan vezuvel xul zazozon vowurol.")], []],
      [[ab("zazozon vowurol xel { zalazun veruvol xael zahelan vezuvel }.")], []],
      [[ab("zazozon vehohel xun zalazun vowurol xel zahelan veruvol.")], []],
      [[ab("zazozon vehohel xan { zalazun veruvol xal zahelan vezuvel xel zazozon vowurol }.")], []],
      // R4c-1, R4c-2: a tie and a superlative use their SHARED word; a denied tie, an open tie with a factor and a
      // place from the bottom stay left; D22, a place uses it.
      [[ab("zazozon zalazun zoel gamahum.")], []],
      [[ab("zahelan zol guzemel.")], []],
      [[ab("zazozon zalazun zoel gamahum thul.")], ["unused shared:equative"]],
      [[ab("zazozon zalazun zoem gelazem hradol.")], ["unused shared:equative"]],
      [[ab("zahelan zol wrogel gelazem.")], []],
      [[ab("zahelan zuol wrodol gelazem.")], ["noRow joinSeries:rankLess"]],
      // R4b-16, R4b-17: a resume pronoun under a universal hinge is the member; a denied one stays left (R4e decision 2).
      [[ab("zual geyel gwozeduyol thewum blarl zeyer veduyol.")], []],
      [[ab("zual gogozel vezuvel thohem thul blarl zogozer guzemel.")], ["noRow overlay:clause_hinge:stance"]],
      // R4e-7, R4b-8 (D15): a person as a /ɡ/ hinge's outcome, or of `gahum` or the `gebem gahum` stack, is left.
      [[ab("zazozon gohem blerulal.")], ["noRow overlay:clause_hinge:adjective"]],
      [[ab("zazozon gahum blerulal.")], ["noRow overlay:clause_hinge:adjective"]],
      [[ab("zazozon gebem gahum blerulal.")], ["noRow overlay:clause_hinge:adjective"]],
      // R4c-5: a hosting /ɡ/ word and a hook after a noun join, and a verb join's /h/ or /d/, use their SHARED parts.
      [[ab("zalazun degodel dededel dal gegunum blahelan vozedal.")], []],
      [[ab("zodozel zogozel zal om blahelan vowurol.")], []],
      [[ab("zazozon vowurol veruvol val hahunom.")], []],
      [[ab("zazozon vozedal vayebel val dobodel.")], []],
      // R4d-9: a verb list is a part; a closed val list and an open vam list claim each verb.
      [[ab("zazozon vowurol veruvol val.")], []],
      [[ab("zazozon zalazun zal vowurol veruvol wubam val.")], []],
      [[ab("zazozon vowurol veruvol vam.")], []],
      [[ab("zazozon dabedal vugudol vehohel val.")], []],
      // Two verbs' own first mentions are nm(Id, d1) and nm(Id, d2); a verb whose own object is a list of first
      // mentions has no row yet.
      [[ab("zazozon dabedal vugudol daledel vozedal val.")], []],
      [[ab("zazozon zalazun zal dogozel dodozel dal vayebel vozedal val.")], ["unused joinSeries:and"]],
      // R4c-8: a carried channel is used on a bare sentence.
      [[ab("zalazun thebam throgel vudurul."), ab("zalazun vudurul vul.")], []],
      // R4d-1: lk6, a linker on a question keeps the question's act, so both readings stay left only for edge:force;
      // R4d-2: a verdict on a fill question stays unused.
      [[ab("yel zawan vowurol. xahom zawan veruvol.")], ["noRow edge:force", "noRow edge:force"]],
      [[ab("yel zar vowurol."), ab("yaol.")], ["noRow edge:force", "unused edge:polar"]],
      // B6b: a hook alone after a sentence reads that sentence, so it is used.
      [[ab("zalazun veruvol."), ab("ul ul.")], []],
    ];
    assert.deepEqual(
      cases.map(([texts]) => left(...texts)),
      cases.map(([, want]) => want),
    );
  });

  it("a range end with no value does not order (open-ranges.md), and translate() does not throw", () => {
    assert.doesNotThrow(() => program(ab("zazozon dugavalx grodol oel growal vayebel.")));
  });

  it("B6b: a table fragment, the period form of a hinge condition, or a hook alone, with no sentence before is not well formed", () => {
    const texts = [ab("herom blarl."), ab("huxal blarl."), ab("zarx ar."), ab("thohem blarl. zalazun vezuyol."), ab("ul ul.")];
    assert.deepEqual(
      texts.map((text) => logOf([text]).rejected.length),
      [1, 1, 1, 1, 1],
    );
  });

  it("a fill question's blank is unused (the solver strips the force frame, as here)", () => {
    const readings = logOf([ab("yel zar vowurol.")]).readings.map((r) => ({ ...r, frames: r.frames.filter((f) => f.key !== "edge:force") }));
    const t = translate({ readings }, { lexicon: tables });
    assert.deepEqual(
      t.left.map((l) => [l.reason, l.key]),
      [["unused", "blank"]],
    );
  });
});
