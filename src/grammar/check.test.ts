import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "./jobs.generated.js";
import type { OverlayPhasalJob } from "./sets.generated.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { acceptedWith, badPlaceholders, checkGrammarFiles, checkTableRows, checkTraitRows, coverage, missesLexicon, rejectionStatuses, wordFailure, type CoverageRegistries } from "./check.js";
import { normalizeQuote, sectionQuoteText } from "./cites.js";
import { checkShapeWitnesses, wordShapeCoverage } from "./check-word-shape.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "./index.js";
import { pageSections } from "../lint/learning-order.js";
import { grammar as holder } from "./knowing/holder.js";
import { grammar as knowingCore } from "./knowing/core.js";
import type { ConstructionRow, GrammarFile, Partner, SetName, WordShape } from "./types.js";
import type { EveryProgramRule, FamilyRow, HeldBy, TranslationRow } from "./solver-types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** A copy of a fixture with the given fields left out. */
function omit<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Omit<T, K> {
  const out = { ...obj };
  for (const key of keys) delete out[key];
  return out;
}

const PAGE = ["# Fixture", "", "## Ends {#ends}", "", "A sentence *ends* in a", "period.", "", "## Other", "", "Nothing here.", ""].join("\n");
const DECISIONS = ["# Decisions", "", "## Ruled out {#ruled-out}", "", "No.", "", "| ID | Decision |", "|----|----------|", "| D-7 | No. |", ""].join("\n");
const readPage = (page: string) => (page === "fixture.md" ? PAGE : page === "design-decisions.md" ? DECISIONS : undefined);

/** The member rows of a set row over `parser.DIRECTIVE_ACTS`, sorted by id: a finding comes in the order of the act words' spellings. */
const MEMBER_ROWS = ["turn.command", "turn.please", "turn.untilToldOtherwise", "turn.prohibition", "turn.pleaseDont", "turn.holdOff"].sort();
/** Two number words the grammar has no reading for: a `ro` body and a `ra` body, each with a root behind the seam. */
const RO_WORD = onEnding("zrowamoxolama", ENDING.concrete);
const RA_WORD = onEnding("zrawamoxolama", ENDING.concrete);

const base: ConstructionRow = {
  id: "sentenceEndMark",
  shape: "word",
  status: "allowed",
  cite: { anchor: "fixture.md#ends", quote: "A sentence ends in a period." },
  accept: [ab("zazozon vowurol.")],
  reject: [ab("zazozon vowurol?")],
};

const fileWith = (...constructions: ConstructionRow[]): GrammarFile => ({ file: "src/grammar/fixture.ts", constructions });
const check = (...rows: ConstructionRow[]) => checkGrammarFiles([fileWith(...rows)], { tables, readPage });


/** The coverage rule's finding on a `noWord` row whose failing reject words no row's shape matches. */
const UNCOVERED = "no row's wordShape matches every word of its plain rejects that fails, so the failed-word pass names no row: give this row a wordShape";
describe("grammar row check", () => {
  it("passes a row whose witnesses, pairs and cite hold", () => {
    const row: ConstructionRow = { ...base, same: [[ab("zahelan dazozon vayebel."), ab("yal zahelan dazozon vayebel.")]] };
    assert.deepEqual(check(row), { rows: 1, findings: [] });
  });

  it("reports nothing on no files", () => {
    assert.deepEqual(checkGrammarFiles([], { tables, readPage }), { rows: 0, findings: [] });
  });

  it("holds a cite's exceptionTo to a row, a family or a section, and to a quote", () => {
    const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
    const to = (exceptionTo: string) => check({ ...base, cite: { ...cite, exceptionTo } }).findings.map((f) => f.message);
    for (const rule of ["polarOrder", "family holder", "fixture.md#ends"]) assert.deepEqual(to(rule), [], rule);
    assert.deepEqual(to("sentenceEndMark"), ["fixture.md#ends: exceptionTo sentenceEndMark names its own row: name the rule it departs from"]);
    assert.match(to("noSuchRow").join(), /exceptionTo noSuchRow names no row/);
    assert.match(to("fixture.md#gone").join(), /exceptionTo fixture\.md#gone: .*no such anchor/);
    const bare = checkGrammarFiles([{ ...fileWith(), families: holder.families!.map((f) => ({ ...f, ownerCite: { anchor: "fixture.md#ends", exceptionTo: "polarOrder" } })) }], { tables, readPage }).findings.map((f) => f.message);
    assert.ok(bare.includes("fixture.md#ends: exceptionTo polarOrder has no quote: quote the sentence that states the exception"));
  });

  it("reports a reject that fails with another rejection id", () => {
    // The message's tail is polarOrder's own message, which its row states.
    const { findings } = check({ ...base, reject: [ab("yael yal.")] });
    assert.deepEqual(findings.map((f) => `${f.kind}: ${f.message.split(": ")[0]}`), [ab("reject: `yael yal.` fails with polarOrder, not sentenceEndMark")]);
  });

  it("takes a reject's own rejection id over the row's", () => {
    assert.deepEqual(check({ ...base, reject: [{ text: ab("yael yal."), rejection: "polarOrder" }] }).findings, []);
  });

  it("reports an accept that does not parse and a reject that parses", () => {
    const kinds = check({ ...base, accept: [ab("zazozon vowurol?")], reject: [ab("zazozon vowurol.")] }).findings.map((f) => f.kind);
    assert.deepEqual(kinds, ["accept", "reject"]);
  });

  it("reports a cite quote the section no longer holds, and an anchor that resolves nowhere", () => {
    const cited = (anchor: string, quote: string) => check({ ...base, cite: { anchor, quote } }).findings.map((f) => `${f.kind}: ${f.message}`);
    assert.deepEqual(cited("fixture.md#ends", "A sentence ends in a comma."), ['cite: fixture.md#ends: the section no longer holds "A sentence ends in a comma."']);
    assert.deepEqual(cited("fixture.md#gone", "x"), ["cite: fixture.md#gone: no such anchor on fixture.md"]);
    // The quote is looked for in the anchor's section only.
    assert.deepEqual(cited("fixture.md#other", "A sentence ends in a period."), ['cite: fixture.md#other: the section no longer holds "A sentence ends in a period."']);
  });

  it("reports a cite that names no page, since a row's first cite is the page it sits on", () => {
    for (const anchor of ["ends", "#ends"]) {
      const { findings } = check({ ...base, cite: { anchor, quote: "A sentence ends in a period." } });
      assert.deepEqual(findings.map((f) => f.message), [`${anchor}: names no page; write page.md#ends`]);
    }
  });

  it("compares a quote with whitespace and emphasis removed", () => {
    assert.equal(normalizeQuote("A *sentence*\n ends _here_."), "Asentenceendshere.");
  });

  it("normalizes a section's text as a quote, once per section", () => {
    const markdown = "# Page\n\n### Ends {#ends}\nA *sentence*\n ends _here_.\n";
    const sections = { ...pageSections("page.md", markdown), markdown };
    const section = sections.anchors.get("ends")!;
    const first = sectionQuoteText(sections, section);
    assert.equal(first, normalizeQuote(markdown.slice(section.offset, section.end)));
    assert.equal(sectionQuoteText(sections, section), first);
  });

  it("reports a same pair that reads differently, and a differ pair that reads the same", () => {
    const same = check({ ...base, same: [[ab("zazozon vowurol. zwozer vehohel."), ab("zazozon vowurol. zwuzer vehohel.")]] }).findings;
    assert.deepEqual(same.map((f) => f.kind), ["same"]);
    const differ = check({ ...base, differ: [[ab("zahelan dazozon vayebel."), ab("dazozon vayebel zahelan.")]] }).findings;
    assert.deepEqual(differ.map((f) => f.kind), ["differ"]);
  });

  it("reports a solver template token shaped like a placeholder that the list lacks", () => {
    const solve = { takes: ["edge:hook"], rules: [{ head: "holds(c(Id), T[X])", body: ["fits(o(Id,Y), T@to)", "q(P1, …k)", "r(T[q])"], kind: "holds" as const }] };
    const { findings } = check({ ...base, solve });
    assert.deepEqual(findings.map((f) => f.message.split("`")[1]), ["o(Id,Y)", "T[q]"]);
  });

  it("checks every entry of a solve list", () => {
    const rules = (head: string) => ({ takes: ["edge:hook"], rules: [{ head, body: ["on(Id)"], kind: "holds" as const }] });
    const { findings } = check({ ...base, solve: [rules("holds(T)"), { fn: "excepted", takes: ["edge:hook"] }, rules("holds(T[q])")] });
    assert.deepEqual(findings.map((f) => f.message.split("`")[1]), ["T[q]"]);
  });

  it("checks a kept function's rules and heads as it checks a template's", () => {
    const solve = {
      fn: "Translator.body",
      rules: [
        { head: "holds(T)", body: ["on(Id)"], kind: "holds" as const, when: ab("hual") },
        { head: "never(T[q])", body: ["on(Id)"], kind: "never" as const, when: ab("hal") },
        { head: "via(Id, Channel)", body: ["on(Id)"], kind: "via" as const },
      ],
      heads: [
        { term: "more(S, A, B)", over: "pair" as const },
        { term: "isa(ls(Id, z), K)", over: "one" as const, body: ["member(ls(Id, P), X, k)", "r(c(Id,Y))"] },
        { term: "tie(S, A, B, E)", over: "every" as unknown as "each" },
      ],
    };
    const { findings } = check({ ...base, solve });
    assert.deepEqual(findings.map((f) => f.message.split("`")[1]), ["T[q]", "c(Id,Y)", "every"]);
  });

  it("holds a marker with a wrapper to say what holds it, or that nothing does (solver.md#translation-table)", () => {
    const marks = (head: string, heldBy?: HeldBy, kind: "always" | "never" | "holds" = "always") =>
      check({ ...base, solve: { fn: "Translator.body", rules: [{ head, body: ["on(Id)"], kind, ...(heldBy === undefined ? {} : { heldBy }) }] } }).findings.map((f) => `${f.kind}: ${f.message}`);
    for (const [head, heldBy] of [["always(T)"], ["always(T[X])"], ["always(except(T, O))", "always(T)"], ["always(except(each(T, D), O))", "always(each(T, D))"], ["always(sake(T, S))", { nothing: "It says why." }]] as const) assert.deepEqual(marks(head, heldBy), [], head);
    assert.match(marks("always(except(T, O))").join(), /^field: `always\(except\(T, O\)\)` has a wrapper and does not say what holds it/);
    assert.match(marks("never(within(T, O))", undefined, "never").join(), /does not say what holds it/);
    assert.match(marks("always(M)").join(), /hides its wrapper behind `M`/);
    assert.match(marks("always(sake(T, S))", { nothing: " " }).join(), /does not say why/);
    for (const wrong of ["always(except(T, O))", "always(P)", "holds(T)", "T"]) assert.match(marks("always(except(T, O))", wrong).join(), /over a part of `except\(T,O\)`/, wrong);
    for (const [head, kind] of [["always(T)", "always"], ["holds(may(T))", "holds"]] as const) assert.match(marks(head, "always(T)", kind).join(), /and no wrapper/);
  });

  it("leaves logic variables and the listed placeholders alone", () => {
    assert.deepEqual(badPlaceholders("holds(P, Q) :- c(Id,X), i(Id,k), T[a][b], N, G, Cond, Say"), []);
    assert.deepEqual(badPlaceholders("x(c( Id ))"), []);
    assert.deepEqual(badPlaceholders("y(Id@to, …j)"), ["Id@to", "…j"]);
    assert.deepEqual(badPlaceholders("on(@to), holds(T@to)"), []);
  });

  it("checks a list of cites cite by cite", () => {
    const good = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
    assert.deepEqual(check({ ...base, cite: [good, { anchor: "design-decisions.md#ruled-out", quote: "No." }] }).findings, []);
    const { findings } = check({ ...base, cite: [good, { anchor: "fixture.md#ends", quote: "A sentence ends in a comma." }] });
    assert.deepEqual(findings.map((f) => f.kind), ["cite"]);
  });

  it("fails a quote that stops inside its sentence, and gives the whole one", () => {
    const { findings } = check({ ...base, cite: { anchor: "fixture.md#ends", quote: "A sentence ends in a" } });
    assert.deepEqual(findings.map((f) => `${f.kind} ${f.message}`), ['cite fixture.md#ends: "A sentence ends in a" is no whole sentence, table row or list item of the section: quote "A sentence *ends* in a period."']);
  });

  it("checks a set row as its member rows, each with its own witnesses", () => {
    const row: ConstructionRow = { ...base, id: "turn", slots: [{ set: "parser.DIRECTIVE_ACTS" }], eachMember: true, accept: [ab("{member} zazozon vowurol.", "zazozon vowurol")], reject: [] };
    assert.deepEqual(check(row), { rows: 6, findings: [] });
    const bad = check({ ...row, accept: [ab("{member} zazozon vowurol?", "zazozon vowurol")] }).findings;
    assert.deepEqual(bad.map((f) => f.row).sort(), MEMBER_ROWS);
  });

  it("holds each accept witness of an allowed row with slots to a word a slot picks out, a set row's shared witness to any member", () => {
    const missed = (text: string) => `\`${text}\` holds no word that one of the row's slots picks out: restate the slots as the parser reads them, or give a witness that uses the row (grammar-tables.md#settling)`;
    const row: ConstructionRow = { ...base, id: "fixture.act", slots: [{ set: "parser.DIRECTIVE_ACTS" }], accept: [ab("yol zazozon vowurol."), ab("zazozon vowurol.")], reject: [] };
    assert.deepEqual(check(row).findings.map((f) => [f.row, f.kind, f.message]), [["fixture.act", "accept", missed(ab("zazozon vowurol."))]]);
    // `yum zazozon vowurol.`, written with no {member}, is every member's: any member's word holds it.
    const set: ConstructionRow = { ...row, id: "turn", eachMember: true, accept: [ab("{member} zazozon vowurol.", "zazozon vowurol"), ab("yum zazozon vowurol.")] };
    assert.deepEqual(check(set).findings, []);
    assert.deepEqual(check({ ...set, accept: [ab("{member} zazozon vowurol.", "zazozon vowurol"), ab("zazozon vowurol.")] }).findings.map((f) => f.row).sort(), MEMBER_ROWS);
  });

  it("holds a slot's number body to a family, and a prefixTwin to a numeric prefix row with the same bodies", () => {
    const body = { markers: ["ro"] };
    const prefix: GrammarFile = { file: "src/grammar/numeric-prefixes.ts", constructions: [{ ...base, id: "numeric.fixture", slots: [{ body, family: ["x"] }], accept: [] }] };
    const word: ConstructionRow = { ...base, id: "number.fixture", slots: [{ body, family: ["number"] }], accept: [], prefixTwin: "numeric.fixture" };
    const rules = (...rows: ConstructionRow[]) =>
      checkGrammarFiles([prefix, fileWith(...rows)], { tables, readPage }).findings.filter((f) => f.kind === "field").map((f) => `${f.file} ${f.row}: ${f.message}`);
    assert.deepEqual(rules(word), []);
    assert.deepEqual(rules({ ...word, slots: [{ body }] }), [
      "src/grammar/fixture.ts number.fixture: a slot states a number body and no family: say which family it picks out (`family: [\"number\"]` for a number word, `[\"x\"]` for a numeric prefix), since a body alone picks out both",
    ]);
    assert.deepEqual(rules({ ...word, slots: [{ body: { markers: ["ra"] }, family: ["number"] }] }), [
      "src/grammar/fixture.ts number.fixture: its slots' bodies ({\"markers\":[\"ra\"]}) are not those of its prefixTwin numeric.fixture ({\"markers\":[\"ro\"]})",
    ]);
    assert.deepEqual(rules({ ...word, prefixTwin: "sentenceEndMark" }, base), ["src/grammar/fixture.ts number.fixture: prefixTwin sentenceEndMark is no row of src/grammar/numeric-prefixes.ts"]);
  });
});

describe("grammar row statuses", () => {
  const open: ConstructionRow = { id: "sentenceEndMark", shape: "word", status: "open", note: "no reading yet", accept: [], reject: [ab("zazozon vowurol?")] };
  const statusOf = (row: ConstructionRow) => check(row).findings.map((f) => `${f.kind}: ${f.message}`);

  it("passes an open row with a note and a closed row whose decision is an anchor of design-decisions.md", () => {
    assert.deepEqual(statusOf(open), []);
    assert.deepEqual(statusOf({ ...omit(open, "note"), status: "closed", decision: "ruled-out" }), []);
    assert.deepEqual(statusOf({ ...open, status: "closed", decision: "D-7" }), []);
    assert.deepEqual(statusOf({ ...open, status: "closed", decision: "D-8" }), ["status: decision D-8: no such row in the design-decisions.md table"]);
  });

  it("reports an open row with no note, a closed row with no decision, and a decision that is no anchor", () => {
    assert.deepEqual(statusOf(omit(open, "note")), ["status: an open row needs a note"]);
    assert.deepEqual(statusOf({ ...open, status: "closed" }), ["status: a closed row needs a decision"]);
    assert.deepEqual(statusOf({ ...open, status: "closed", decision: "gone" }), ["status: decision design-decisions.md#gone: no such anchor on design-decisions.md"]);
    assert.deepEqual(statusOf({ ...open, status: "closed", decision: "fixture.md#ends" }), ["status: decision fixture.md#ends: not an anchor of design-decisions.md"]);
  });

  it("holds a rejection row to a rejected witness, unless it has no spelling", () => {
    assert.deepEqual(statusOf({ ...open, reject: [] }), ["reject: a rejection row with status open needs a rejected witness, or noSpelling"]);
    assert.deepEqual(statusOf({ ...open, reject: [], noSpelling: true }), []);
    assert.deepEqual(statusOf({ ...open, noSpelling: true }), ["status: a row with noSpelling has no witness"]);
    assert.deepEqual(statusOf({ ...open, reject: [ab("zazozon vowurol.")] }), [ab("reject: `zazozon vowurol.` parses; it should fail with sentenceEndMark")]);
  });

  it("keeps open and closed for rejection rows, and a cite on every other row", () => {
    assert.deepEqual(statusOf({ ...open, id: "token.fixture" }), ["status: status open is for a rejection row, and this row has no rejection id or noWord"]);
    assert.deepEqual(statusOf(omit(base, "cite")), ["cite: a row with status allowed needs a cite"]);
    assert.deepEqual(statusOf({ ...base, status: "unruled", note: "x" }), ["status: note goes on an open or closed row, not status unruled"]);
    assert.deepEqual(statusOf({ ...base, status: "unruled" }), []);
  });

  it("checks a word rule's status and its exceptions", () => {
    const rule = { id: "rule", feature: "f", rejection: "sentenceEndMark" as const, accept: [], reject: [ab("zazozon vowurol?")] };
    const file = (wordRule: NonNullable<GrammarFile["wordRules"]>): GrammarFile => ({ file: "src/grammar/fixture.ts", wordRules: wordRule });
    const run = (wordRule: NonNullable<GrammarFile["wordRules"]>) => checkGrammarFiles([file(wordRule)], { tables, readPage }).findings.map((f) => `${f.row} ${f.kind}`);
    assert.deepEqual(run([{ ...rule, status: "open", note: "no reading yet" }]), []);
    assert.deepEqual(run([{ ...rule }]), ["rule cite"]);
    const exceptions = [
      { id: "plural", status: "closed" as const, slot: { plural: true }, decision: "gone" },
      { id: ab("dual"), status: "closed" as const, slot: { plural: true }, decision: "ruled-out" },
    ];
    assert.deepEqual(run([{ ...rule, status: "open", note: "n", exceptions }]), ["rule exception plural status"]);
  });

  it("reports two word rules with one id or one feature, across files", () => {
    const rule = { id: "rule", feature: "f", rejection: "sentenceEndMark" as const, status: "open" as const, note: "n", accept: [], reject: [ab("zazozon vowurol?")] };
    const file = (name: string, wordRules: NonNullable<GrammarFile["wordRules"]>): GrammarFile => ({ file: `src/grammar/${name}.ts`, wordRules });
    const run = (...files: GrammarFile[]) => checkGrammarFiles(files, { tables, readPage }).findings.map((f) => `${f.file} ${f.row} ${f.kind} ${f.message}`);
    assert.deepEqual(run(file("a", [rule, { ...rule, id: "other", feature: "g" }])), []);
    assert.deepEqual(run(file("a", [rule]), file("b", [{ ...rule, feature: "g" }])), ["src/grammar/b.ts rule field word rule id rule: also a word rule of src/grammar/a.ts"]);
    assert.deepEqual(run(file("a", [rule, { ...rule, id: "other" }])), ["src/grammar/a.ts other field word rule feature f: also a word rule of src/grammar/a.ts"]);
  });

  it("holds a no-word row's witnesses to giving no word", () => {
    const rule = { id: "noWordRule", feature: "f", status: "open" as const, note: "n", noWord: true as const, accept: [ab("zazozon dragemxezuyol vayebel.")] };
    const run = (reject: string[]) => checkGrammarFiles([{ file: "src/grammar/fixture.ts", wordRules: [{ ...rule, reject }] }], { tables, readPage }).findings.map((f) => f.message);
    // With no row's shape over its failing word, the coverage rule names the row.
    assert.deepEqual(run([ab("zalazun zragelxezuyel vudurul.")]), [UNCOVERED]);
    assert.deepEqual(run([ab("aor zazozon vowurol.")]), [ab("`aor zazozon vowurol.` fails with hookDiscourseStack, not as no word"), UNCOVERED]);
    assert.deepEqual(run([ab("zazozon dragemxezuyol vayebel.")]), [ab("`zazozon dragemxezuyol vayebel.` parses; it should fail as no word"), UNCOVERED]);
    const ruled = { id: "ruled", feature: "f", noWord: true as const, cite: { anchor: "fixture.md#ends", quote: "A sentence ends in a period." }, accept: [], reject: [ab("aor zazozon vowurol.")] };
    const ruledRun = checkGrammarFiles([{ file: "src/grammar/fixture.ts", wordRules: [ruled] }], { tables, readPage }).findings.map((f) => `${f.kind}: ${f.message}`);
    assert.deepEqual(ruledRun, [ab("reject: `aor zazozon vowurol.` fails with hookDiscourseStack, not as no word"), `reject: ${UNCOVERED}`]);
  });

  it("counts a reject witness that parses only as an unlisted compound as rejected", () => {
    assert.deepEqual(check({ ...base, reject: [{ text: ab("zalazun theguyomazozon vudurul."), rejection: "holderHost" }] }).findings, []);
    const noWord = { id: "noWordRule", feature: "f", status: "open" as const, note: "n", noWord: true as const, accept: [], reject: [ab("zalazun theguyomazozon vudurul.")] };
    assert.deepEqual(checkGrammarFiles([{ file: "src/grammar/fixture.ts", wordRules: [noWord] }], { tables, readPage }).findings.map((f) => f.message), [UNCOVERED]);
  });

  it("holds a wordShape to the shape terms: sets and jobs that exist, bodies, bounds, fields and named functions", () => {
    const shape: WordShape = {
      parts: [
        { name: "PoS", set: "form.roleLetter", jobs: ["subject", "adjective"] },
        { choice: [
          { name: "NUM", body: { markers: ["ra"], digit: { max: 0 }, exponent: { sign: "+", value: { max: 0 } } } },
          { name: "NUM", body: { markers: ["ro"], groupCount: { max: 0 }, exponent: {} } },
        ] },
        { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] },
        { repeat: { seq: [{ name: "ROOT", root: true }, { name: "x", glyph: ["x"] }] }, min: 0 },
        { name: "ROOT", root: true },
        { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete"] },
      ],
      fields: { pos: { text: "PoS" }, ending: { job: "ending" }, kind: { constant: "number" } },
      priority: 1,
    };
    const bad: WordShape = {
      parts: [
        { name: "PoS", set: "form.roleLetter", jobs: ["subject", "none"] },
        { optional: { name: "NUM", body: { digit: { min: 2, max: 1 }, plain: true, value: { max: 3 }, exponent: { sign: "*" as "+", value: {}, digits: { min: 3, max: 2 } } } } },
        { name: "seam", glyph: [] },
        { name: "hook", set: "form.none" },
        { name: "digit", letters: "digit", jobs: ["zero"] },
        { repeat: { name: "x", glyph: ["x"] }, min: 3, max: 2 },
        { name: "other", shape: "fixture.none" },
        { check: "noFn" },
        { check: "numericBodyOk", of: ["other", "later"] },
        { name: "later", glyph: ["x"] },
      ],
      fields: { pos: { text: "PoS" }, lost: { present: "none" }, computed: { fn: "noFn", of: ["PoS"] }, twin: { carried: "PoS", from: "form.none" } },
      inherit: ["missing"],
    };
    // `zrowamoxolamal` has the shape's ro body, so the witness check passes it.
    const rule = { id: "noWordRule", feature: "f", status: "open" as const, note: "n", noWord: true as const, accept: [], reject: [ab(`zalazun ${RO_WORD} vudurul.`)] };
    const run = (wordShape: WordShape) => checkGrammarFiles([{ file: "src/grammar/fixture.ts", wordRules: [{ ...rule, wordShape }] }], { tables, readPage }).findings.map((f) => `${f.kind}: ${f.message}`);
    assert.deepEqual(run(shape), []);
    assert.deepEqual(run(bad), [
      "field: wordShape PoS names the job none, which form.roleLetter has no member with",
      "field: wordShape NUM body digit min 2 is above its max 1",
      "field: wordShape NUM body exponent sign * is not + or -",
      "field: wordShape NUM body exponent value bounds nothing: give it a min, a max or both",
      "field: wordShape NUM body exponent digits min 3 is above its max 2",
      "field: wordShape NUM body exponent never holds with plain: true, since a plain body has no exponent",
      "field: wordShape NUM body value reads a plain body only, so it never holds with an exponent; use digit",
      "field: wordShape seam glyph names no spelling",
      "field: wordShape hook names the set form.none, which is neither a form table nor a data set",
      "field: wordShape digit names jobs of the glyph class digit, which has none",
      "field: wordShape repeat min 3 is above its max 2",
      "field: wordShape other names the shape fixture.none, which is no shape given and no hand-written rule of WORD_SHAPE_FNS",
      "field: wordShape check noFn is no key of WORD_SHAPE_FNS with a test",
      "field: wordShape check numericBodyOk takes later, which no part read before it names",
      "field: wordShape field lost reads the part none, which the shape does not name",
      "field: wordShape field computed names the function noFn, which is no key of WORD_SHAPE_FNS",
      "field: wordShape field twin names the set form.none, which is neither a form table nor a data set",
      "field: wordShape inherit names the part missing, which the shape does not name",
    ]);
    // A reject with its own rejection id is no plain string, so no shape is laid over it.
    assert.deepEqual(check({ ...base, wordShape: shape, reject: [{ text: ab("zazozon vowurol?"), rejection: "sentenceEndMark" }] }).findings, []);
    assert.deepEqual(check({ ...base, wordShape: { parts: [{ name: "PoS", set: "form.roleLetter", jobs: [] }] } }).findings.map((f) => `${f.row} ${f.kind}: ${f.message}`), [
      "sentenceEndMark field: wordShape PoS jobs names no job; omit it",
    ]);
    // wordShapeMiss says where a wordShape is laid, so it comes with one.
    const miss = (fields: { wordShape?: WordShape; wordShapeMiss: true }) =>
      checkGrammarFiles([{ file: "src/grammar/fixture.ts", wordRules: [{ ...rule, ...fields }] }], { tables, readPage }).findings.map((f) => `${f.kind}: ${f.message}`);
    assert.deepEqual(miss({ wordShape: shape, wordShapeMiss: true }), []);
    assert.deepEqual(miss({ wordShapeMiss: true }), ["field: wordShapeMiss without a wordShape: it says where a wordShape is laid, so give the row one", `reject: ${UNCOVERED}`]);
  });

  it("refuses at load a wordShape the matcher cannot read", () => {
    const rule = { id: "noWordRule", feature: "f", status: "open" as const, note: "n", noWord: true as const, accept: [], reject: [ab(`zalazun ${RO_WORD} vudurul.`)] };
    const run = (parts: WordShape["parts"]) =>
      checkGrammarFiles([{ file: "src/grammar/fixture.ts", wordRules: [{ ...rule, wordShape: { parts } }] }], { tables, readPage }).findings.map((f) => `${f.kind}: ${f.message}`);
    const rest = { name: "rest", rest: true as const };
    const cases: [WordShape["parts"][number], string][] = [
      // An atom of two kinds.
      [{ name: "PoS", glyph: ["z"], set: "form.roleLetter" } as never, "field: wordShape PoS: one of set, letters, glyph, shape, root, body, rest, joined (has set, glyph)"],
      // An atom of no kind.
      [{ name: "PoS" } as never, "field: wordShape PoS: one of set, letters, glyph, shape, root, body, rest, joined (has none)"],
      // Both jobs and notJobs.
      [{ name: "PoS", set: "form.roleLetter", jobs: ["subject"], notJobs: ["verb"] }, "field: wordShape PoS names both jobs and notJobs; give one"],
    ];
    assert.deepEqual(cases.map(([part]) => run([part, rest])), cases.map(([, finding]) => [finding]));
    assert.deepEqual(run([]), ["field: wordShape names no part"]);
  });

  it("lays another row's wordShapeMiss shape only over a word that misses the lexicon", () => {
    const zWord: WordShape = { parts: [{ name: "PoS", set: "form.roleLetter", jobs: ["subject"] }, { name: "rest", rest: true }] };
    const own = { id: "own", wordShape: zWord, reject: [ab("zazozon zelezel.")] };
    const missRow = { id: "miss", wordShape: zWord, wordShapeMiss: true as const, reject: [] };
    const run = (missesLexicon?: (word: string) => boolean): string[] => {
      const found: string[] = [];
      checkShapeWitnesses(own, [own, missRow], (message) => found.push(message), missesLexicon);
      return found;
    };
    assert.deepEqual(run(), [ab("`zazozon zelezel.`: its word `zazozon` matches the wordShape of miss"), ab("`zazozon zelezel.`: its word `zelezel` matches the wordShape of miss")]);
    assert.deepEqual(run(() => false), []);
    assert.deepEqual(run((word) => word === ab("zelezel")), [ab("`zazozon zelezel.`: its word `zelezel` matches the wordShape of miss")]);
  });

  it("holds each plain reject of a shaped row to its own shape and to no other row's", () => {
    // The ones-band shape of numeric.reserved.onesBand: a `ra` body with no group and the exponent e0.
    const onesBand: WordShape = {
      parts: [
        { name: "PoS", set: "form.roleLetter", jobs: ["subject", "adjective"] },
        { name: "NUM", body: { markers: ["ra"], groupCount: { max: 0 }, exponent: { sign: "+", value: { max: 0 } } } },
        { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] },
        { name: "ROOT", root: true },
        { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete"] },
      ],
    };
    const rankExponent: WordShape = { parts: onesBand.parts.map((p) => ("name" in p && p.name === "NUM" ? { name: "NUM", body: { markers: ["ro", "ruo"], groupCount: { max: 0 }, exponent: {} } } : p)) };
    const rule = { feature: "f", status: "open" as const, note: "n", noWord: true as const, accept: [] };
    const run = (...rules: { id: string; reject: string[]; wordShape?: WordShape }[]) =>
      checkGrammarFiles([{ file: "src/grammar/fixture.ts", wordRules: rules.map((r, i) => ({ ...rule, ...r, feature: `f${i}` })) }], { tables, readPage }).findings.map((f) => `${f.row} ${f.kind}: ${f.message}`);
    assert.deepEqual(run({ id: "ones", reject: [ab(`zalazun ${RA_WORD} vudurul.`)], wordShape: onesBand }, { id: "rank", reject: [RO_WORD], wordShape: rankExponent }), []);
    assert.deepEqual(run({ id: "ones", reject: [ab("zalazun zragelxezuyel vudurul.")], wordShape: onesBand }), [
      ab("ones reject: `zalazun zragelxezuyel vudurul.`: no word of it matches the row's own wordShape"),
    ]);
    assert.deepEqual(run({ id: "ones", reject: [RO_WORD], wordShape: onesBand }, { id: "rank", reject: [RO_WORD], wordShape: rankExponent }), [
      `ones reject: \`${RO_WORD}\`: no word of it matches the row's own wordShape`,
      `ones reject: \`${RO_WORD}\`: its word \`${RO_WORD}\` matches the wordShape of rank`,
    ]);
    // Two rows whose shapes both match a reject: each names the other. A row with no shape that shares the reject is not compared.
    assert.deepEqual(run({ id: "ones", reject: [RA_WORD], wordShape: onesBand }, { id: "twin", reject: [RA_WORD], wordShape: onesBand }, { id: "plain", reject: [RA_WORD] }), [
      `ones reject: \`${RA_WORD}\`: its word \`${RA_WORD}\` matches the wordShape of twin`,
      `twin reject: \`${RA_WORD}\`: its word \`${RA_WORD}\` matches the wordShape of ones`,
    ]);
    // The coverage rule: a shapeless row is covered when some row's shape matches every failing word of its plain rejects.
    assert.deepEqual(wordShapeCoverage([{ id: "ones", reject: [RA_WORD], noWord: true, wordShape: onesBand }, { id: "shared", reject: [RA_WORD], noWord: true }, { id: "plain", reject: [RA_WORD, "zragelxezuyel"], noWord: true }, { id: "tagged", reject: [{ text: "x", rejection: "holderHost" }], noWord: true }, { id: "rejection", reject: ["zragelxezuyel"] }]), ["plain"]);
    const fails = (word: string) => (word === ab("zalazun") ? undefined : "grammar" as const);
    assert.deepEqual(wordShapeCoverage([{ id: "ones", reject: [RA_WORD], noWord: true, wordShape: onesBand }, { id: "sentence", reject: [ab(`zalazun ${RA_WORD}.`)], noWord: true }, { id: "parses", reject: [ab("zalazun.")], noWord: true }], fails), ["parses"]);
    // A `wordShapeMiss` shape covers only a word that misses the lexicon.
    const miss = [{ id: "miss", reject: [RA_WORD], noWord: true as const, wordShape: onesBand, wordShapeMiss: true as const }, { id: "plain", reject: [RA_WORD], noWord: true as const }];
    assert.deepEqual(wordShapeCoverage(miss), ["plain"]);
    assert.deepEqual(wordShapeCoverage(miss, () => "miss"), []);
  });

  it("lists each rejection id with the status a row gives it", () => {
    const files = [fileWith(open, { ...base, id: "polar", rejection: "polarOrder", reject: [] }, { ...base, id: "polarBare", rejection: "genitiveHost", status: "unruled" })];
    assert.deepEqual(rejectionStatuses(files, ["sentenceEndMark", "polarOrder", "genitiveHost", "blNoHost"]), [
      { id: "sentenceEndMark", status: "open" },
      { id: "polarOrder", status: "ruled" },
      { id: "genitiveHost", status: "noStatus" },
      { id: "blNoHost", status: "noRow" },
    ]);
    const uncited = [fileWith({ ...omit(base, "cite"), id: "polar", rejection: "polarOrder" })];
    assert.deepEqual(rejectionStatuses(uncited, ["polarOrder"]), [{ id: "polarOrder", status: "noStatus" }]);
  });

  it("holds a family row's boundary cells to the boundary table", () => {
    const family = holder.families.find((f) => f.family === "holder")!;
    const cite = { anchor: "fixture.md#ends" };
    const run = (boundaryCells: NonNullable<FamilyRow["boundaryCells"]>) =>
      checkGrammarFiles([{ file: "src/grammar/fixture.ts", families: [{ ...family, boundaryCells }] }], { tables, readPage }).findings.filter((f) => f.kind === "boundary");
    assert.deepEqual(run([{ nested: "member", verdict: "blocks", cite }, { nested: "grounds", verdict: "passes", via: "link", cite }]), []);
    const wrong = run([{ nested: "member", verdict: "passes", via: "copy", cite }, { nested: "grounds", verdict: "passes", via: "nesting", cite }]);
    assert.deepEqual(wrong.map((f) => f.message), [
      "holder into member: the row says passes (copy), the boundary table blocks",
      "holder into grounds: the row says passes (nesting), the boundary table passes (link)",
    ]);
  });

  it("derives a member's caseCites from every family deps.families holds, else from the checked files' own", () => {
    // The stance channel's caseCites name attitude, mirative and sake, whose families sit in other files.
    const stance = knowingCore.families.find((f) => f.family === "stance")!;
    const run = (families?: readonly FamilyRow[]) =>
      checkGrammarFiles([{ file: "src/grammar/fixture.ts", families: [stance] }], { tables, readPage, ...(families && { families }) }).findings.filter((f) => f.message.startsWith("caseCites")).map((f) => `${f.row}: ${f.message}`);
    assert.deepEqual(run(GRAMMAR_FILES.flatMap((file) => file.families ?? [])), []);
    assert.deepEqual(run(), ["attitude", "mirative", "sake"].map((family) => `family stance member channel: caseCites cites a case with ${family}, which its traits derive no case with`));
  });

  it("reports English for a member its set does not have", () => {
    const file: GrammarFile = {
      ...fileWith(base),
      memberEnglish: [
        { set: "parser.HOLDER_HOST_KINDS", member: "may", form: ab("thebam"), english: "maybe" },
        { set: "parser.HOLDER_HOST_KINDS", member: "gone", english: "x" },
      ],
    };
    assert.deepEqual(checkGrammarFiles([file], { tables, readPage }).findings.map((f) => `${f.kind}: ${f.message}`), ["member: gone is not a member of parser.HOLDER_HOST_KINDS"]);
  });
});

describe("grammar row class fields", () => {
  const reads = { class: "structure", classKey: "unit:fixture" };
  const family = holder.families.find((f) => f.family === "holder")!;
  const withNote = (key: string): FamilyRow => ({ ...family, forms: [{ ...family.forms[0]!, key, note: "A form's note" }] });
  const run = (rows: ConstructionRow[], families: FamilyRow[] = []) =>
    checkGrammarFiles([{ ...fileWith(...rows), families }], { tables, readPage }).findings.filter((f) => f.kind === "field").map((f) => `${f.row}: ${f.message}`);

  it("passes an idKey, a set row's idKey template, a class anchor to a section or a page, and one note per key", () => {
    const set: ConstructionRow = { ...base, id: "turn", slots: [{ set: "parser.DIRECTIVE_ACTS" }], eachMember: true, accept: [ab("{member} zazozon vowurol.", "zazozon vowurol")], reject: [], idKey: "turn:{member}" };
    const rows: ConstructionRow[] = [
      { ...base, idKey: "unit:fixture" },
      set,
      { ...base, id: "a", reads: { ...reads, classAnchor: "fixture.md#ends", classNote: "The row's note" } },
      { ...base, id: "b", reads: { ...reads, classKey: "unit:paged", classAnchor: "fixture.md" } },
    ];
    assert.deepEqual(run(rows, [withNote("unit:formed")]), []);
  });

  it("reports an idKey beside a classKey, and a {member} idKey on a row that is no set row", () => {
    assert.deepEqual(run([{ ...base, reads, idKey: "unit:fixture" }]), ["sentenceEndMark: idKey goes on a row that states no reads.classKey, which names the key itself"]);
    assert.deepEqual(run([{ ...base, idKey: "turn:{member}" }]), ["sentenceEndMark: idKey has {member}, but the row is no set row (eachMember)"]);
  });

  it("reports a classAnchor or a classNote with no classKey", () => {
    const bare = { class: "structure" };
    assert.deepEqual(run([{ ...base, reads: { ...bare, classAnchor: "fixture.md#ends" } }]), ["sentenceEndMark: classAnchor goes with a reads.classKey"]);
    assert.deepEqual(run([{ ...base, reads: { ...bare, classNote: "A note" } }]), ["sentenceEndMark: classNote goes with a reads.classKey"]);
  });

  it("reports a classAnchor that names no page, no such page, or no such section", () => {
    const at = (classAnchor: string) => run([{ ...base, reads: { ...reads, classAnchor } }]);
    assert.deepEqual(at("ends"), ["sentenceEndMark: classAnchor ends: names no page; write page.md#ends"]);
    assert.deepEqual(at("gone.md"), ["sentenceEndMark: classAnchor gone.md: no page gone.md"]);
    assert.deepEqual(at("fixture.md#gone"), ["sentenceEndMark: classAnchor fixture.md#gone: no such anchor on fixture.md"]);
  });

  it("reads a family form's empty anchor as no cite, and its other anchors as cites", () => {
    const cites = (anchor: string) =>
      checkGrammarFiles([{ ...fileWith(), families: [{ ...family, forms: [{ ...family.forms[0]!, anchor }] }] }], { tables, readPage }).findings.filter((f) => f.kind === "cite" && f.message.startsWith(`${anchor}: `)).map((f) => `${f.row}: ${f.message}`);
    assert.deepEqual(cites(""), []);
    assert.deepEqual(cites("ends"), ["family holder: ends: names no page; write page.md#ends"]);
  });

  it("reports two notes for one key, from two rows or from a row and a form", () => {
    const noted = (id: string): ConstructionRow => ({ ...base, id, reads: { ...reads, classNote: `${id}'s note` } });
    assert.deepEqual(run([noted("a"), noted("b")]), ["b: the note of class key unit:fixture is given twice: src/grammar/fixture.ts a gives it first"]);
    assert.deepEqual(run([noted("a")], [withNote("unit:fixture")]), ["family holder: the note of class key unit:fixture is given twice: src/grammar/fixture.ts a gives it first"]);
  });
});

describe("grammar row word-kind traits", () => {
  const kind: ConstructionRow = { ...base, id: "kindSlot", rejection: "pointerSlot", seats: ["subject", "object", "extraNoun"] };
  const reserved: ConstructionRow = { id: "reserved.kindSlot", shape: "word", status: "open", note: "n", accept: [], reject: [] };
  const run = (...rows: ConstructionRow[]) => checkTraitRows([fileWith(...rows)]).map((f) => `${f.row}: ${f.message}`);

  it("passes a word kind with its seats, its complement and a closed retired root, and the repo's files as written", () => {
    assert.deepEqual(run(kind, { ...reserved, complementOf: "kindSlot" }, { ...reserved, id: "retiredNotYet", status: "closed", decision: "D-76", retired: true }), []);
    assert.deepEqual(checkTraitRows(GRAMMAR_SOURCES), []);
  });

  it("reports a word kind's roles or endings written as slots, a reserved twin with its own rejection, and an open retired root", () => {
    assert.deepEqual(run({ ...base, id: "letters", rejection: "pointerSlot", slots: [{ roles: ["subject"] }], slotsList: "allowed" }, { ...base, id: "ends", rejection: "tagEnding", slots: [{ endings: ["concrete"] }], slotsList: "allowed" }), [
      "letters: the roles or endings a word kind takes are its seats: write `seats`, not slots",
      "ends: the roles or endings a word kind takes are its endings: write `endings`, not slots",
    ]);
    assert.deepEqual(run(kind, { ...reserved, rejection: "pointerSlot" }), ['reserved.kindSlot: a reserved row of the word kind kindSlot: write `complementOf: "kindSlot"` in place of its rejection']);
    assert.deepEqual(run({ ...reserved, retired: true }), ["reserved.kindSlot: a retired root is closed"]);
  });
});

describe("grammar row shared-table traits", () => {
  const run = (...rows: ConstructionRow[]) => checkTraitRows([fileWith(...rows)]).map((f) => `${f.row}: ${f.message}`);
  const link = (kind: string) => ({ class: "link", classKey: `anaphor:${kind}` });
  const shared: Partner = { side: "before", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "and" } };
  const number = { family: ["number" as const] };
  // A phasal overlay row by its member's job (`alreadyLasting`), its witness spelled with the member's letters.
  const overlay = (member: OverlayPhasalJob, extra: Partial<ConstructionRow> = {}): ConstructionRow => ({
    ...base,
    id: `overlay.${member}.adverb`,
    slots: [{ roles: ["adverb"], set: "overlay.phasal", root: member }],
    accept: [ab(`h${memberText("overlay.phasal", member)} zazozon.`)],
    ...extra,
  });

  it("reports a row each shared trait would write field for field", () => {
    assert.deepEqual(
      run(
        { ...base, id: "resolve.tag.bound", shape: "binding", dependsOn: "antecedent", reads: link("tag") },
        { ...base, id: "resolve.pointer.bound", reads: link("pointer") },
        { ...base, id: "resolve.role.unbound", shape: "binding", dependsOn: "none", reads: link("role") },
        { ...base, id: "topicUnbound", shape: "predicate", rejection: "topicUnbound", bind: { kind: "topic", state: "unbound" } },
      ),
      [
        'resolve.tag.bound: the fields of an anaphor row, kind tag and side bound, are its kind\'s (ANAPHORS): write `anaphor: { kind: "tag", side: "bound" }`, not its classKey and dependsOn',
        'resolve.pointer.bound: the fields of an anaphor row, kind pointer and side bound, are its kind\'s (ANAPHORS): write `anaphor: { kind: "pointer", side: "bound" }`, not its classKey',
        'resolve.role.unbound: the fields of an anaphor row, kind role and side unbound, are its kind\'s (ANAPHORS): write `anaphor: { kind: "role", side: "unbound" }`, not its classKey and dependsOn',
        'topicUnbound: a rejected unbound topic anaphor\'s rejection and bind are its kind\'s (ANAPHORS): write `anaphor: { kind: "topic", side: "unbound" }`, not its rejection and bind',
      ],
    );
    assert.deepEqual(run({ ...base, id: "shared.distribute", shape: "partner", partner: shared, at: ["afterListJoin"] }), [
      'shared.distribute: an item shared after a list join: write `sharedAfter: { series: "parser.JOIN_SERIES", root: "and" }`, not its partner and at',
    ]);
    assert.deepEqual(
      run({
        ...base,
        id: "offsetRow",
        shape: "partner",
        partner: { side: "after", need: "required", adjacent: true, slot: number, amount: number },
      }),
      ["offsetRow: a partner whose amount is its slot is an offset: write `offset: true`, not its amount"],
    );
    assert.deepEqual(run(overlay("alreadyLasting"), overlay("alreadyForNow"), overlay("stillLasting", { summary: "s" })), [
      'overlay.alreadyLasting.adverb: overlay.alreadyLasting.adverb, overlay.alreadyForNow.adverb, overlay.stillLasting.adverb differ only in their member: fold them in one row with `memberId: "overlay.{member}.adverb"` and `members`',
    ]);
    const folded: ConstructionRow = { ...overlay("alreadyLasting"), id: "overlay.phasal.adverb", memberId: "overlay.{member}.adverb", slots: [{ roles: ["adverb"], set: "overlay.phasal" }] };
    assert.deepEqual(run({ ...folded, members: { alreadyLasting: {}, [ab("zezel")]: {} } }, { ...folded, members: { alreadyLasting: {} } }), [
      ab("overlay.phasal.adverb: members key zezel is no member of overlay.phasal", "zezel"),
      "overlay.phasal.adverb: a folded group names two or more members: write a lone member's row as written, not `members`",
    ]);
  });

  it("passes rows that differ from what the trait writes, and rows that use it", () => {
    assert.deepEqual(
      run(
        { ...base, id: "resolve.tag.each", shape: "binding", dependsOn: "fence", reads: link("tag") },
        { ...base, id: "hookedJoinUnbound", shape: "predicate", rejection: "hookedJoinUnbound" },
        { ...base, id: "hookedJoinUnbound", shape: "predicate", rejection: "hookedJoinUnbound", bind: { kind: "landmark", state: "unbound" } },
        { ...base, id: "resolve.tag.bound", shape: "binding", anaphor: { kind: "tag", side: "bound" }, reads: { class: "link" } },
        { ...base, id: "sharedSkip", shape: "partner", partner: { ...shared, skip: ["subject"] }, at: ["afterListJoin"] },
        { ...base, id: "sharedAlso", shape: "partner", partner: shared, at: ["afterListJoin", "afterJoin"] },
        { ...base, id: "standIn", shape: "partner", partner: { side: "after", need: "required", adjacent: true, slot: { roles: ["extraNoun"] }, amount: number } },
        overlay("alreadyLasting"),
        { ...base, id: "between" },
        overlay("alreadyForNow"),
        overlay("stillLasting", { reads: { class: "structure" } }),
        { ...overlay("notYetSure"), id: "overlay.notYetSure.stance" },
      ),
      [],
    );
  });
});

describe("grammar row translation table", () => {
  const table = (row: number, title = `Row ${row}`): TranslationRow => ({ row, title, keys: "`unit:vp`", anchors: "`clause.md#who-acts`", program: "`holds(T) :- on(Id).`" });
  const solved = (id: string, ...rows: TranslationRow[]): ConstructionRow => ({ ...base, id, solve: rows.map((t) => ({ takes: ["unit:vp"], rules: [], noRule: true as const, table: t })) });
  const rule = (id: string, t?: TranslationRow): EveryProgramRule => ({ id, rule: { head: "clash(P)", body: ["holds(P)", "holds(neg(P))"], kind: "clash" }, cite: { anchor: "fixture.md#ends" }, ...(t ? { table: t } : {}) });
  const run = (constructions: ConstructionRow[], everyProgram: EveryProgramRule[] = []) =>
    checkTableRows([{ file: "src/grammar/fixture.ts", constructions, everyProgram }]).map((f) => `${f.row}: ${f.message}`);

  it("passes one number per entry, a row with several, and two every-program rules that give one row alike", () => {
    assert.deepEqual(run([solved("a", table(1), table(2)), { ...base, id: "b", solve: { fn: "excepted", table: table(4) } }], [rule("clash", table(3)), rule("clash.fits", table(3)), rule("widen")]), []);
  });

  it("reports a number two entries give, on one row, on two rows, or on a row and an every-program rule", () => {
    assert.deepEqual(run([solved("a", table(1), table(1))]), ["a: table row 1 is given twice: src/grammar/fixture.ts a gives it first"]);
    assert.deepEqual(run([solved("a", table(1)), solved("b", table(1))]), ["b: table row 1 is given twice: src/grammar/fixture.ts a gives it first"]);
    assert.deepEqual(run([solved("a", table(3))], [rule("clash", table(3))]), ["clash: table row 3 is given twice: src/grammar/fixture.ts a gives it first"]);
  });

  it("reports two every-program rules that give one row different cells, and a number that is no whole number from 1", () => {
    assert.deepEqual(run([], [rule("clash", table(3)), rule("clash.fits", table(3, "A clash"))]), ["clash.fits: table row 3: title differ from src/grammar/fixture.ts clash, which gives the row too"]);
    assert.deepEqual(run([solved("a", table(0), table(2.5))]), ["a: table row 0 is not a whole number from 1", "a: table row 2.5 is not a whole number from 1"]);
  });

  it("reads a set row once, as written", () => {
    const set: ConstructionRow = { ...solved("turn", table(5)), slots: [{ set: "closed.turn" }], eachMember: true, accept: [ab("{member} zazozon vowurol.", "zazozon vowurol")], reject: [] };
    assert.deepEqual(run([set]), []);
  });
});

describe("grammar row fields", () => {
  const partner: ConstructionRow = {
    ...base,
    shape: "partner",
    partner: { side: "after", need: "forbidden", adjacent: false, scope: "clause", slot: { kind: "hook", endings: ["named"] } },
  };
  const open: ConstructionRow = { id: "sentenceEndMark", shape: "word", status: "open", note: "no reading yet", accept: [], reject: [ab("zazozon vowurol?")] };

  it("holds every family row to stating its traits", () => {
    const familyFields = (files: readonly GrammarFile[]) =>
      checkGrammarFiles(files.map((f) => ({ file: f.file, families: f.families ?? [] })), { tables, readPage }).findings.filter((f) => f.kind === "field");
    const family = holder.families.find((f) => f.family === "holder")!;
    const bare = familyFields([{ file: "src/grammar/fixture.ts", families: [omit(family, "traits") as unknown as FamilyRow] }]);
    assert.deepEqual(bare.map((f) => [f.row, f.message]), [
      ["family holder", "a family row states its traits: reach, order, layer and owner; see the glossary (clause.md#which-covers-which) and src/grammar/traits.ts"],
    ]);
    assert.deepEqual(familyFields(GRAMMAR_FILES), []);
  });
  const fieldsOf = (row: ConstructionRow) => check(row).findings.filter((f) => f.kind === "field").map((f) => f.message);

  it("passes positions, scopes, a count key and a word kind from the closed lists", () => {
    const row: ConstructionRow = {
      ...partner,
      at: ["afterJoin", "afterLinker"],
      atOnly: { afterJoin: { run: { max: 1 } }, afterLinker: { when: { side: "after", need: "forbidden", adjacent: true, slot: { roles: ["extraNoun"] } } } },
      count: { slot: {}, max: 1, key: "perRole", scope: "unitList" },
    };
    assert.deepEqual(check(row), { rows: 1, findings: [] });
    assert.deepEqual(fieldsOf({ ...partner, notAt: ["afterJoin"] }), []);
  });

  it("reports a position, a scope, a count key or a word kind that is not in its list", () => {
    const bad = {
      ...partner,
      at: ["afterJoin", "afterNoun"],
      partner: { ...partner.partner!, scope: "paragraph", slot: { kind: "particle" } },
      count: { slot: {}, max: 1, key: "perWord", scope: "page" },
    } as unknown as ConstructionRow;
    assert.deepEqual(fieldsOf(bad), [
      "at afterNoun is not in POSITIONS",
      "partner scope paragraph is not in SCOPES",
      "partner slot kind particle is not in WORD_KINDS",
      "count scope page is not in SCOPES",
      "count key perWord is not in COUNT_KEYS",
    ]);
  });

  it("reports a count that bounds nothing, and one whose min is above its max", () => {
    const counted = (count: object) => fieldsOf({ ...partner, count } as ConstructionRow);
    assert.deepEqual(counted({ slot: {}, scope: "island" }), ["count bounds nothing: give it a min, a max or both"]);
    assert.deepEqual(counted({ slot: {}, min: 2, max: 1, scope: "island" }), ["count min 2 is above its max 1"]);
    assert.deepEqual(counted({ slot: {}, min: 1, max: 1, scope: "island" }), []);
    assert.deepEqual(counted({ slot: {}, min: 1, scope: "island" }), []);
  });

  it("reads onFailure: token names of tokens.ts, the depth alone, on a row with a rejection and no predicate", () => {
    const failing = (onFailure: object, extra: object = {}) => fieldsOf({ ...partner, rejection: "wNoHost", onFailure, ...extra } as ConstructionRow);
    assert.deepEqual(failing({ at: ["WBeforeOther"], before: [{ tokens: ["Force"], not: true }, {}] }), []);
    assert.deepEqual(failing({ depth: "below" }), []);
    assert.deepEqual(failing({}), ["onFailure names no token, run or depth"]);
    assert.deepEqual(failing({ at: ["Wobble"] }), ["onFailure at token Wobble is not a token type (tokens.ts)"]);
    assert.deepEqual(failing({ depth: "open", at: ["Period"] }), ["onFailure depth reads the whole stream: no at or before beside it"]);
    assert.deepEqual(failing({ before: [] }), ["onFailure before names no token; omit it"]);
    assert.deepEqual(failing({ past: ["W"], before: [{}] }), ["onFailure past leads to the token at names: it needs an at"]);
    assert.deepEqual(failing({ at: ["Period"] }, { predicate: "diagnoseParseError" }), ["onFailure goes on a row with no predicate: the reader reads the pattern, not the code"]);
  });

  it("reads whenAct: it names something, its slots read a word, and agree is in ACT_AGREES", () => {
    const acting = (whenAct: object) => fieldsOf({ ...partner, whenAct } as ConstructionRow);
    assert.deepEqual(acting({ act: { set: "parser.DIRECTIVE_ACTS" } }), []);
    assert.deepEqual(acting({ act: { roles: ["act"] }, notAct: { roots: ["a", "e", "u"] } }), []);
    assert.deepEqual(acting({ inner: {}, agree: "word" }), []);
    assert.deepEqual(acting({}), ["whenAct names no act, notAct, inner or agree"]);
    assert.deepEqual(acting({ inner: {}, agree: "ending" }), ["whenAct agree ending is not in ACT_AGREES"]);
    assert.deepEqual(acting({ act: { unit: ["np"] } }), ["whenAct act reads an act word, not a unit: no unit or hosts"]);
    assert.deepEqual(acting({ notAct: { roots: [] } }), ["whenAct notAct roots names no root; omit it"]);
  });

  it("reads a count's when as a slot that names something", () => {
    const counted = (when: object) => fieldsOf({ ...partner, count: { slot: { unit: ["adverb"] }, min: 1, scope: "clause", when } } as ConstructionRow);
    assert.deepEqual(counted({ unit: ["np"], roles: ["subject"] }), []);
    assert.deepEqual(counted({}), ["count when is {}, which every unit picks out: omit it"]);
    assert.deepEqual(counted({ unit: ["clause"] }), ["count when unit clause is not in UNIT_KINDS"]);
  });

  it("reads a slot's notKind against WORD_KINDS, with a kind at least and not the slot's own kind", () => {
    const slotted = (slot: object) => fieldsOf({ ...partner, partner: { ...partner.partner!, slot } } as ConstructionRow);
    assert.deepEqual(slotted({ notKind: ["hook", "linker"] }), []);
    assert.deepEqual(slotted({ kind: "standIn", notKind: ["linker"] }), []);
    assert.deepEqual(slotted({ notKind: ["particle"] }), ["partner slot notKind particle is not in WORD_KINDS"]);
    assert.deepEqual(slotted({ notKind: [] }), ["partner slot notKind names no kind; omit it"]);
    assert.deepEqual(slotted({ kind: "hook", notKind: ["hook"] }), ["partner slot kind hook is also in its notKind"]);
  });

  it("reads a slot's roots and bracket as lists that name one at least, and roots not beside root", () => {
    const slotted = (slot: object) => fieldsOf({ ...partner, partner: { ...partner.partner!, slot } } as ConstructionRow);
    assert.deepEqual(slotted({ roots: ["azo", "ulo"], bracket: ["[", "("] }), []);
    assert.deepEqual(slotted({ roots: [] }), ["partner slot roots names no root; omit it"]);
    assert.deepEqual(slotted({ root: "azo", roots: ["ulo"] }), ["partner slot names both root and roots; give the one root in roots, or roots alone"]);
    assert.deepEqual(slotted({ bracket: [] }), ["partner slot bracket names no bracket; omit it"]);
  });

  it("reads a slot's reading, answer, overlay and holder kinds, family and notSet, and a body's groupCount", () => {
    const slotted = (slot: object) => fieldsOf({ ...partner, partner: { ...partner.partner!, slot } } as ConstructionRow);
    assert.deepEqual(slotted({ reading: ["sake"], answer: ["open"], overlayKind: ["plan"], holderKind: ["evidential"], family: ["say"], notSet: "parser.LINKER_ENGLISH", body: { groupCount: { max: 0 } } }), []);
    assert.deepEqual(slotted({ answer: [] }), ["partner slot answer names nothing; omit it"]);
    assert.deepEqual(slotted({ overlayKind: ["plans"] }), ["partner slot overlay kind plans is not in OVERLAY_KINDS"]);
    assert.deepEqual(slotted({ set: "parser.LINKER_ENGLISH", notSet: "parser.LINKER_ENGLISH" }), ["partner slot names parser.LINKER_ENGLISH in both set and notSet; no word is both"]);
    assert.deepEqual(slotted({ body: { groupCount: {} }, family: ["number"] }), ["partner slot body groupCount bounds nothing: give it a min, a max or both"]);
    assert.deepEqual(slotted({ body: { groupCount: { min: 2, max: 1 } }, family: ["number"] }), ["partner slot body groupCount min 2 is above its max 1"]);
  });

  it("reads a slot's x-family parts and bl: lists that name one at least, a count of 0 to 2, and bl not beside notBl", () => {
    const slotted = (slot: object) => fieldsOf({ ...partner, partner: { ...partner.partner!, slot } } as ConstructionRow);
    assert.deepEqual(slotted({ stanceVowel: ["open"], horizon: false, leftRoots: ["uwe"], rightRoots: ["eye"], bl: true }), []);
    assert.deepEqual(slotted({ root: { pronoun: "topic" }, rightRoots: [{ pronoun: "generic" }] }), []);
    assert.deepEqual(slotted({ root: { pronoun: "topic" }, set: "parser.LINKER_ENGLISH" }), ["partner slot names the root of the pronoun topic beside the set parser.LINKER_ENGLISH: a set's member is named by its job in root, and a pronoun's root goes with no set"]);
    assert.deepEqual(slotted({ stanceVowel: 2 }), []);
    assert.deepEqual(slotted({ stanceVowel: [] }), ["partner slot stanceVowel names no vowel; omit it"]);
    assert.deepEqual(slotted({ stanceVowel: 3 }), ["partner slot stanceVowel count 3 is not 0, 1 or 2"]);
    assert.deepEqual(slotted({ leftRoots: [], rightRoots: [] }), ["partner slot leftRoots names no root; omit it", "partner slot rightRoots names no root; omit it"]);
    assert.deepEqual(slotted({ bl: true, notBl: true }), ["partner slot names both bl and notBl; no word is both"]);
  });

  it("reads a slot's pointer vowel, part and tag count: lists that name one at least, and a count of 1 or 2", () => {
    const slotted = (slot: object) => fieldsOf({ ...partner, partner: { ...partner.partner!, slot } } as ConstructionRow);
    assert.deepEqual(slotted({ pointerVowel: ["back"], part: ["adjective", "nextDescriber"], tagVowels: 2 }), []);
    assert.deepEqual(slotted({ pointerVowel: [], part: [] }), ["partner slot pointerVowel names no vowel; omit it", "partner slot part names no part; omit it"]);
    assert.deepEqual(slotted({ tagVowels: 3 }), ["partner slot tagVowels 3 is not 1 or 2"]);
    assert.deepEqual(slotted({ unit: ["predicate", "adverb"], hosts: false }), []);
    assert.deepEqual(slotted({ unit: [] }), ["partner slot unit names no kind; omit it"]);
    assert.deepEqual(slotted({ unit: ["clause" as never] }), ["partner slot unit clause is not in UNIT_KINDS"]);
    assert.deepEqual(slotted({ unit: ["np"], hosts: true }), ["partner slot hosts is read on a predicate or adverb unit: name it in unit"]);
    assert.deepEqual(slotted({ hosts: true }), ["partner slot hosts is read on a predicate or adverb unit: name it in unit"]);
  });

  it("reads a row's bind: a kind and state from the lists, the state on its kind, on a binding or predicate row with a rejection and no predicate", () => {
    const bound: ConstructionRow = { id: "tagBoundRebind", shape: "binding", rejection: "tagBoundRebind", bind: { kind: "tag", state: "rebind" }, status: "open", note: "no reading", accept: [], reject: [] };
    assert.deepEqual(fieldsOf(bound), []);
    // Its id is not its rejection, so it is no rejected unbound anaphor row (that row writes `anaphor`).
    assert.deepEqual(fieldsOf({ ...bound, id: "numberUnbound.fixture", shape: "predicate", bind: { kind: "number", state: "unbound" } }), []);
    assert.deepEqual(fieldsOf({ ...bound, bind: { kind: "topic", state: "ownSlot" } }), ["bind state ownSlot is a pointer binding's, not a topic binding's"]);
    assert.deepEqual(fieldsOf({ ...bound, bind: { kind: "tag", state: "lost" } } as unknown as ConstructionRow), ["bind state lost is not in BIND_STATES"]);
    assert.deepEqual(fieldsOf({ ...bound, bind: { kind: "noun" } } as unknown as ConstructionRow), ["bind kind noun is not in BIND_KINDS"]);
    assert.deepEqual(fieldsOf({ ...bound, shape: "partner" }), ["bind goes on a binding or predicate row, not shape partner"]);
    assert.deepEqual(fieldsOf({ ...bound, predicate: "enforceBindings" }), ["bind goes on a row with no predicate: the reader reads the condition, not the code"]);
    assert.deepEqual(fieldsOf(omit(bound, "rejection")), ["bind goes on a row with a rejection: the reader raises it"]);
  });

  it("reads a slot's number body: bounds that bound, tails apart from notTails, and a value on a plain body", () => {
    const bodied = (body: object) => fieldsOf({ ...partner, partner: { ...partner.partner!, slot: { body, family: ["number"] } } } as ConstructionRow);
    assert.deepEqual(bodied({ markers: ["ro"], digits: { min: 1 }, plain: false, value: { max: 1 } }), ["partner slot body value reads a plain body only, so it never holds with plain: false"]);
    assert.deepEqual(bodied({ markers: ["ro"], digits: { min: 0, max: 0 }, special: true, notTails: ["wu"], value: { min: 2 } }), []);
    assert.deepEqual(bodied({ digits: { min: 2, max: 1 } }), ["partner slot body digits min 2 is above its max 1"]);
    assert.deepEqual(bodied({ value: {} }), ["partner slot body value bounds nothing: give it a min, a max or both"]);
    assert.deepEqual(bodied({ value: { min: 3, max: 2 } }), ["partner slot body value min 3 is above its max 2"]);
    assert.deepEqual(bodied({ notTails: [] }), ["partner slot body notTails names no tail; omit it"]);
    assert.deepEqual(bodied({ tails: ["wa", "wu"], notTails: ["wu"] }), ["partner slot body tail wu is in both tails and notTails"]);
  });

  it("keeps at on a placement or partner row, notAt on a row that runs anywhere, and atOnly to the row's positions", () => {
    assert.deepEqual(fieldsOf({ ...base, at: ["turn"] }), ["at, notAt and atOnly go on a placement or partner row, not shape word"]);
    assert.deepEqual(fieldsOf({ ...partner, at: [] }), ["at names no position; omit it for anywhere"]);
    assert.deepEqual(fieldsOf({ ...partner, at: ["turn"], notAt: ["afterJoin"] }), ["notAt goes on a row that runs anywhere (no at, or at with anywhere)"]);
    assert.deepEqual(fieldsOf({ ...partner, notAt: ["anywhere"] }), ["notAt names a position, not anywhere"]);
    assert.deepEqual(fieldsOf({ ...partner, at: ["turn"], atOnly: { afterJoin: { run: {} } } }), ["atOnly afterJoin is not one of the row's at"]);
    const when = { side: "before", need: "forbidden", adjacent: true, slot: { kind: "hook" } } as const;
    assert.deepEqual(fieldsOf({ ...partner, at: ["clauseEnd"], atOnly: { clauseEnd: { when } } }), []);
    const loose = "atOnly clauseEnd when is an adjacent partner or one on a later unit, required or forbidden";
    assert.deepEqual(fieldsOf({ ...partner, at: ["clauseEnd"], atOnly: { clauseEnd: { when: { ...when, adjacent: false } } } }), [loose]);
    assert.deepEqual(fieldsOf({ ...partner, at: ["clauseEnd"], atOnly: { clauseEnd: { when: { ...when, need: "optional" } } } }), [loose]);
    // A condition on any later unit, and the units a position passes over.
    const later = { side: "after" as const, need: "required" as const, adjacent: false, slot: { unit: ["vp" as const] } };
    assert.deepEqual(fieldsOf({ ...partner, at: ["clauseStart"], atOnly: { clauseStart: { when: later, skip: [{ unit: ["adverb", "hook"] }] } } }), []);
    assert.deepEqual(fieldsOf({ ...partner, at: ["afterVerb"], atOnly: { afterVerb: { skip: [] } } }), ["atOnly afterVerb skip names no slot; omit it"]);
    assert.deepEqual(fieldsOf({ ...partner, at: ["afterVerb"], atOnly: { afterVerb: { skip: [{ kind: "particle" as never }] } } }), ["atOnly afterVerb skip kind particle is not in WORD_KINDS"]);
  });

  it("keeps except to a row's adjacent partner after the word", () => {
    const sides: ConstructionRow = { ...partner, partner: { side: "both", need: "required", adjacent: true, skip: ["nextDescriber"], agree: "letter", slot: {} } };
    const afterExcept: NonNullable<Partner["except"]> = [{ host: { kind: "hook", vowels: ["close"], endings: ["concrete"] }, partner: { kind: "standIn", root: "and" } }];
    const after: ConstructionRow = {
      ...partner,
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { kind: "standIn" }, except: afterExcept },
    };
    assert.deepEqual(fieldsOf(sides), []);
    assert.deepEqual(fieldsOf(after), []);
    const except = "partner except goes on a row's adjacent partner after the word, required or forbidden, with no scope";
    assert.deepEqual(fieldsOf({ ...after, partner: { ...after.partner!, scope: "unitList" } }), [except]);
    assert.deepEqual(fieldsOf({ ...after, partner: { ...after.partner!, need: "optional" } }), [except]);
    assert.deepEqual(fieldsOf({ ...sides, partner: { ...sides.partner!, except: afterExcept } }), [except]);
    assert.deepEqual(fieldsOf({ ...after, partner: { ...after.partner!, except: [] } }), ["partner except names no pair; omit it"]);
    // A hosted partner's amount, on the word after the host only.
    const hosted = { ...after.partner!, amount: { body: { sign: ["+" as const] }, family: ["number" as const] } };
    assert.deepEqual(fieldsOf({ ...after, partner: hosted }), []);
    assert.deepEqual(fieldsOf({ ...sides, partner: { ...sides.partner!, amount: { body: {}, family: ["number"] } } }), [
      "partner amount goes on a row's adjacent partner after the word, required or forbidden, with no scope",
    ]);
    assert.deepEqual(fieldsOf({ ...after, partner: { ...hosted, amount: { body: { sign: [] }, family: ["number"] } } }), ["partner amount body sign names no sign; omit it"]);
    const when = { ...after.partner!, slot: { roles: ["extraNoun" as const] } };
    assert.deepEqual(fieldsOf({ ...partner, at: ["afterLinker"], atOnly: { afterLinker: { when } } }), [
      "atOnly afterLinker when except goes on a row's adjacent partner after the word, required or forbidden, with no scope",
    ]);
    const bad = { ...after, partner: { ...after.partner!, except: [{ host: { kind: "particle" }, partner: {} }] } } as unknown as ConstructionRow;
    assert.deepEqual(fieldsOf(bad), ["partner except host kind particle is not in WORD_KINDS"]);
  });

  it("holds a site to an anchor of its page, and keeps a site and advice for an open or closed row", () => {
    assert.deepEqual(check({ ...open, site: "fixture.md#ends", advice: "Write a period." }).findings, []);
    assert.deepEqual(fieldsOf({ ...open, site: "fixture.md#nowhere" }), ["site fixture.md#nowhere: no such anchor on fixture.md"]);
    assert.deepEqual(
      check({ ...base, site: "fixture.md#ends", advice: "Write a period." }).findings.map((f) => f.message),
      ["advice goes on an open or closed row, not status allowed", "site goes on an open or closed row, not status allowed"],
    );
  });

  it("requires slotsList on a word row with a rejection, slots and no predicate, and refuses it on any other row", () => {
    const listed: ConstructionRow = { ...open, rejection: "sentenceEndMark", slots: [{ roles: ["adverb"] }] };
    const need = "a word row with a rejection, slots and no predicate says how its slots read: slotsList allowed or rejected";
    const refuse = "slotsList goes only on a word row with a rejection, slots and no predicate";
    assert.deepEqual(fieldsOf(listed), [need]);
    assert.deepEqual(fieldsOf({ ...listed, slots: [{ roles: ["adverb"], endings: ["abstract"] }], slotsList: "allowed" }), []);
    assert.deepEqual(fieldsOf({ ...listed, slotsList: "rejected" }), []);
    assert.deepEqual(fieldsOf({ ...listed, slotsList: "rejected", predicate: "isNonHostSeam" }), [refuse]);
    assert.deepEqual(fieldsOf({ ...listed, slots: [], slotsList: "allowed" }), [refuse]);
    assert.deepEqual(fieldsOf({ ...open, slots: [{ roles: ["adverb"] }], slotsList: "allowed" }), [refuse]);
    assert.deepEqual(fieldsOf({ ...partner, slots: [{ roles: ["adverb"] }], rejection: "sentenceEndMark", slotsList: "rejected" }), [refuse]);
  });

  it("passes a preferSlot that is a body position, an opening position or a host slot, and reports any other", () => {
    const preferred = (preferSlot: string) => fieldsOf({ ...base, prefer: { preferSlot } } as ConstructionRow);
    assert.deepEqual(preferred("detailsBefore"), []);
    assert.deepEqual(preferred("front"), []);
    assert.deepEqual(preferred("onSeam"), []);
    assert.deepEqual(preferred("beforeVerb"), ["prefer preferSlot beforeVerb is no BODY_POSITIONS or OPENING_POSITIONS key (body-order.ts) and not in HOST_SLOTS"]);
  });

  it("reports a realizer gap whose kind is no GapKind or whose why is not one sentence", () => {
    const gapped = (kind: string, why: string) => fieldsOf({ ...base, prefer: { gap: { kind, why } } } as ConstructionRow);
    assert.deepEqual(gapped("noRule", "The realizer writes no rule for this key yet."), []);
    assert.deepEqual(gapped("noWord", "No rule yet."), ["prefer gap kind noWord is not a GapKind"]);
    assert.deepEqual(gapped("noRule", ""), ["prefer gap why is one sentence"]);
    assert.deepEqual(gapped("noRule", "No rule yet. The view lacks a value."), ["prefer gap why is one sentence"]);
  });

  it(ab("passes reads named false only on a row with a slot that may end in -n or -ln", "-n", "-ln"), () => {
    const reads = { class: "detail:relation", named: false as const };
    const refuse = ab(`reads named false goes on a row with a slot that may end in ${onEnding("-", ENDING.named)} or ${onEnding("-", ENDING.nameInstance)}`, "or");
    assert.deepEqual(fieldsOf({ ...base, slots: [{ roles: ["adverb"], endings: ["named"] }], reads }), []);
    assert.deepEqual(fieldsOf({ ...base, slots: [{ roles: ["adverb"] }], reads }), []);
    assert.deepEqual(fieldsOf({ ...base, slots: [{ roles: ["adverb"], endings: ["concrete", "abstract"] }], reads }), [refuse]);
    assert.deepEqual(fieldsOf({ ...base, reads }), [refuse]);
  });
});

describe("grammar row coverage", () => {
  const registries: CoverageRegistries = {
    construction: [
      { id: "join.and", anchors: ["fixture.md#ends"] },
      { id: "join.b", anchors: ["elsewhere.md#x"] },
    ],
    rejection: [{ id: "sentenceEndMark", anchors: ["fixture.md#ends"] }],
    class: [
      { id: "joinSeries:and", anchors: ["fixture.md#ends"] },
      { id: "joinSeries:and", anchors: ["fixture.md#other"] },
    ],
    pair: [{ id: "hinge×say", anchors: ["elsewhere.md#y", "fixture.md#other"] }],
  };

  it("lists every id anchored on the page, once, with whether a row names it", () => {
    const file: GrammarFile = { ...fileWith(base), pairExceptions: [{ over: { anyOf: ["say", "sake"] }, under: "hinge", rules: "noRow", cite: [{ anchor: "fixture.md#other" }] }] };
    assert.deepEqual(coverage("fixture.md", [file], registries), [
      { kind: "construction", id: "join.and", named: false },
      { kind: "rejection", id: "sentenceEndMark", named: true },
      { kind: "class", id: "joinSeries:and", named: false },
      { kind: "pair", id: "hinge×say", named: true },
    ]);
  });

  it("names a family's text-order pairs from its textCites", () => {
    const family: FamilyRow = holder.families.find((f) => f.family === "holder")!;
    const cites = [{ anchor: "fixture.md#ends" }];
    const named = (textCites: FamilyRow["textCites"]) => {
      const pairs = ["hinge×holder", "holder×say", "binder×holder", "holder×holder"].map((id) => ({ id, anchors: ["fixture.md#other"] }));
      const items = coverage("fixture.md", [{ file: "src/grammar/fixture.ts", families: [{ ...omit(family, "composesWith", "members", "textCites"), ...(textCites && { textCites }) }] }], { ...registries, pair: pairs });
      return items.filter((i) => i.kind === "pair" && i.named).map((i) => i.id);
    };
    assert.deepEqual(named(undefined), []);
    assert.deepEqual(named([{ cites, with: ["hinge"] }]), ["hinge×holder"]);
    assert.deepEqual(named([{ cites, except: ["binder"] }]), ["hinge×holder", "holder×say", "holder×holder"]);
  });
});

describe("grammar row check: a crash is never a verdict", () => {
  /** Parser tables whose every read throws a TypeError: a parser bug, not a rejection. */
  const crashing = new Proxy(tables, {
    get() {
      throw new TypeError("boom");
    },
  });

  it("rethrows a crash in a witness's parse instead of reporting it as does not parse or as rejected", () => {
    assert.throws(() => checkGrammarFiles([fileWith(base)], { tables: crashing, readPage }), /boom/);
    assert.throws(() => checkGrammarFiles([fileWith({ ...base, accept: [] })], { tables: crashing, readPage }), /boom/);
  });

  it("counts a rejection as not accepted and rethrows a crash", () => {
    assert.equal(acceptedWith(tables)(ab("zazozon vowurol?")), false);
    assert.equal(acceptedWith(tables)(ab("zazozon vowurol.")), true);
    assert.throws(() => acceptedWith(crashing)(ab("zazozon vowurol.")), /boom/);
  });

  it("sees a word grammar failure and a lexicon miss, and rethrows a crash", () => {
    assert.equal(wordFailure(ab("zazozon"), tables), undefined);
    assert.equal(wordFailure("qqq", tables), "grammar");
    assert.equal(missesLexicon("qqq", tables), false);
    assert.throws(() => missesLexicon(ab("zazozon"), crashing), /boom/);
    assert.throws(() => wordFailure(ab("zazozon"), crashing), /boom/);
  });

  it("throws on a decision row when the decisions page cannot be read", () => {
    const open: ConstructionRow = { id: "sentenceEndMark", shape: "word", status: "closed", decision: "D-7", accept: [], reject: [ab("zazozon vowurol?")] };
    const noDecisions = (page: string) => (page === "fixture.md" ? PAGE : undefined);
    assert.throws(() => checkGrammarFiles([fileWith(open)], { tables, readPage: noDecisions }), /design-decisions\.md: no such page/);
  });

  it("throws on member English for a set that does not exist", () => {
    const file: GrammarFile = { ...fileWith(base), memberEnglish: [{ set: "parser.NO_SUCH_SET" as SetName, member: "may", english: "maybe" }] };
    assert.throws(() => checkGrammarFiles([file], { tables, readPage }), /no grammar set parser\.NO_SUCH_SET/);
  });
});

describe("word shape witnesses: a matcher crash is never a finding", () => {
  it("throws on a shape the matcher cannot read instead of reporting it", () => {
    const unreadable: WordShape = { parts: [{ name: "x", set: "parser.NO_SUCH_SET" }] };
    const row = { ...base, id: "shape.fixture", wordShape: unreadable, reject: [ab("zazozon")] };
    assert.throws(() => checkShapeWitnesses(row, [row], () => {}), /NO_SUCH_SET is neither a form table nor a data set/);
  });
});

describe("a fragment tag in a cited quote", () => {
  it("reads as the untagged text", () => {
    assert.equal(normalizeQuote("The `-m`{data-form=a.b} word"), normalizeQuote(ab("The `-m` word", "-m")));
  });
});
