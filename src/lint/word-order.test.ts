import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { parseWithTables } from "../parse/parse-core.js";
import { drillWrongForms, lintWordOrder, orderFindings, staleMovedMarkers } from "./word-order.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const rules = (text: string) => orderFindings(parseWithTables(text, tables)).map((f) => f.rule);

describe("word order by speech act (speech-moves.md#act-word-order)", () => {
  it("passes each act's default order", () => {
    for (const text of [
      ab("zazozon dubogal vabuvul."),
      ab("yel zazozon vabuvul dubogal."),
      ab("yol vabuvul dubogal."),
      ab("yul dubogal vabuvul."),
      ab("zazozon vezuyol balazun."),
      ab("yol varal bazozon."),
      ab("zodozel hadurom vowurol."),
      ab("zazozon vowurol hadurom."),
    ]) {
      assert.deepEqual(rules(text), [], text);
    }
  });

  it("warns where the verb leaves its place", () => {
    assert.deepEqual(rules(ab("zazozon vabuvul dubogal.")), ["statement: verb late"]);
    assert.deepEqual(rules(ab("yul vabuvul dubogal.")), ["prohibition: verb late"]);
    assert.deepEqual(rules(ab("yel zazozon dubogal vabuvul.")), ["question: verb second"]);
    assert.deepEqual(rules(ab("yol dubogal vabuvul.")), ["command: verb first"]);
  });

  it("reads a soft or for-now act word by its vowel's act (firm-soft.md)", () => {
    // Each act word in a passing row is the other ending of a failing row's below.
    for (const text of [ab("yar zazozon dubogal vabuvul."), ab("yem zazozon vabuvul dubogal."), ab("yor vabuvul dubogal."), ab("yum dubogal vabuvul.")]) {
      assert.deepEqual(rules(text), [], text);
    }
    assert.deepEqual(rules(ab("yam zazozon vabuvul dubogal.")), ["statement: verb late"]);
    assert.deepEqual(rules(ab("yer zazozon dubogal vabuvul.")), ["question: verb second"]);
    assert.deepEqual(rules(ab("yom dubogal vabuvul.")), ["command: verb first"]);
    assert.deepEqual(rules(ab("yur vabuvul dubogal.")), ["prohibition: verb late"]);
  });

  it("warns on an object before the subject and a recipient before the verb", () => {
    assert.deepEqual(rules(ab("dogozel zodozel vayebel.")), ["subject before object"]);
    assert.deepEqual(rules(ab("zazozon balazun vezuyol.")), ["/b/ right after the verb"]);
  });

  it("reads the outer of two stacked act words", () => {
    assert.deepEqual(rules(ab("yol yel vabuvul dubogal zawan.")), []);
  });

  it("puts a fill-ask's blank first, then statement order", () => {
    assert.deepEqual(rules(ab("yel dar zazozon vayebel.")), []);
    assert.deepEqual(rules(ab("yel hewem blar zazozon vowurol.")), []);
    assert.deepEqual(rules(ab("yel abam zar zazozon vowurol.")), []);
    assert.deepEqual(rules(ab("yel zar vayebel dodozel.")), ["fill-ask: statement order after the blank"]);
  });

  it("reads X HOOK Y in one role as one slot, and a hook's landmark as placed anywhere", () => {
    assert.deepEqual(rules(ab("yel zazozon aor zahelan varuyol.")), []);
    assert.deepEqual(rules(ab("zazozon vowurol erom vazuvol.")), []);
    assert.deepEqual(rules(ab("zazozon vowurol el blohahal.")), []);
  });

  it("lets a measure /b/ go anywhere, like an /h/ word", () => {
    assert.deepEqual(rules(ab("zazozon bozerom gradol vowurol.")), []);
    assert.deepEqual(rules(ab("zahelan bugorum gradom vezuvel.")), []);
    assert.deepEqual(rules(ab("zalazun bazozon oel bahelan varal.")), ["/b/ right after the verb"]);
  });

  it(ab("reads a range hook in -r as a fill-ask blank, with the range it completes", "-r"), () => {
    assert.deepEqual(rules(ab("yel dorelx gragel oer grazal zazozon varal.")), []);
    assert.deepEqual(rules(ab("yel zazozon dorelx gragel oer grazal varal.")), ["fill-ask: every blank first"]);
  });

  it("leaves a stand-in and what follows it to the dependent", () => {
    assert.deepEqual(rules(ab("zahelan vezuyol balazun dorm vudurol.")), []);
  });

  it("skips a moved sentence when the page also shows it in default order", () => {
    const page = ab("> `zodozel dogozel vayebel.`\n\nSame meaning:\n\n> `dogozel zodozel vayebel.`\n\nAlso `dogozel zalazun vayebel.`\n");
    assert.deepEqual(
      lintWordOrder(page, tables).map((w) => w.text),
      [ab("dogozel zalazun vayebel.")],
    );
  });

  it("skips a sentence marked moved, and flags the marker on a sentence in default order", () => {
    const page = ab("<!-- lint: moved -->`dogozel zodozel vayebel.` and <!-- lint: moved -->`zodozel dogozel vayebel.`\n");
    assert.deepEqual(lintWordOrder(page, tables), []);
    const marked = (text: string) => ({ text, index: 0, result: parseWithTables(text, tables), moved: true });
    assert.deepEqual(
      staleMovedMarkers([marked(ab("dogozel zodozel vayebel.")), marked(ab("zodozel dogozel vayebel."))]).map((s) => s.text),
      [ab("zodozel dogozel vayebel.")],
    );
  });

  it("reads a joined verb with its own object or recipient as one verb slot (verb-and-stance-joins.md#vp-clause-forms)", () => {
    // Two verbs with a same-role word between them: the second stands right after the word (the A rule,
    // hooks.md#closed-open), so the object comes before the first verb and the recipient after the second.
    assert.deepEqual(rules(ab("zahelan davogel vowuyal erom vowurol.")), []);
    assert.deepEqual(rules(ab("zalazun vezuyol abam vowurol bahelan.")), []);
    assert.deepEqual(rules(ab("zazozon dabedal vugudol daledel vozedal val.")), []);
    // A word after the last verb is not that verb's own: it still leaves statement order.
    assert.deepEqual(rules(ab("zahelan vowurol abam vowuyal davogel.")), ["statement: verb late"]);
  });

  it("skips a drill's wrong forms: the Pick one option that is not the answer, and a Fix it error form", () => {
    const page = [
      "### Practice {#practice}",
      "",
      "#### English → Ageben {#e}",
      "",
      "#### Ageben → English {#a}",
      "",
      "#### Pick one {#p}",
      "",
      ab("**1.** *Azozon sees a stick.* `zazozon vayebel dodozel.` or `zazozon dodozel vayebel.`", "Azozon"),
      "",
      "::: details Show answer",
      ab("`zazozon dodozel vayebel.`"),
      ":::",
      "",
      "#### Fix it {#f}",
      "",
      ab("**1.** *Azozon sees a stick.* <!-- lint: error -->`zazozon vayebel dodozel.`", "Azozon"),
      "",
      "::: details Show answer",
      ab("`zazozon dodozel vayebel.`"),
      ":::",
      "",
      ab("Elsewhere `zalazun vayebel dodozel.`"),
      "",
    ].join("\n");
    assert.deepEqual(drillWrongForms(page).map((w) => w.text), [ab("zazozon vayebel dodozel."), ab("zazozon vayebel dodozel.")]);
    assert.deepEqual(lintWordOrder(page, tables).map((w) => w.text), [ab("zalazun vayebel dodozel.")]);
  });

  it("gives one warning per span, naming the sentence when the span has several", () => {
    assert.deepEqual(lintWordOrder(ab("`zazozon vayebel dogozel. zazozon vayeber dodozel.`\n"), tables).map((w) => w.detail), [
      "sentence 1: statement: verb late (z v d); sentence 2: statement: verb late (z v d)",
    ]);
    assert.deepEqual(lintWordOrder(ab("`zazozon vayebel dogozel.`\n"), tables).map((w) => w.detail), ["statement: verb late (z v d)"]);
  });

  it("throws a crash in the parser instead of skipping the sentence", () => {
    assert.throws(() => lintWordOrder(ab("`zazozon vayebel dogozel.`\n"), {} as typeof tables), TypeError);
  });
});
