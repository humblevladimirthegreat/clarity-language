/** Tests for src/forms/retie-source.ts: what a trade of two endings moves in a source file, a JSON file and a text file, one case of each kind. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormsMap } from "./map.js";
import { quotesOf } from "./moved-text.js";
import { formsRetieContext, respellWords, type FormsRetieLine } from "./retie.js";
import { respellSourceForms, respellTextForms } from "./retie-source.js";
import { memberText } from "./set-jobs.js";
import { written, type JobTrade } from "./test-spelling.js";

/** `concrete` and `named` of the word endings trade places. */
const TRADE: JobTrade = ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"];
/** The two endings as the tree spells them: after the trade, a word's concrete ending is `NAMED` and its named one `CONCRETE`. */
const [CONCRETE, NAMED] = [memberText("parser.WORD_ENDING_CONSTRUCTIONS", "concrete"), memberText("parser.WORD_ENDING_CONSTRUCTIONS", "named")];

/** An ending made of others, as a map moves it with its parts. */
const composed = (job: "nameInstance" | "standInLocked" | "standInNamed"): { job: string; from: string; to: string } => {
  const from = memberText("parser.WORD_ENDING_CONSTRUCTIONS", job);
  return { job, from, to: [...from].map((letter) => (letter === CONCRETE ? NAMED : letter === NAMED ? CONCRETE : letter)).join("") };
};

const MAP: FormsMap = {
  rev: "HEAD",
  commit: "0".repeat(40),
  sets: [
    {
      set: "parser.WORD_ENDING_CONSTRUCTIONS",
      madeOf: { kind: "slot", slot: "ending" },
      moved: [
        { job: "concrete", from: CONCRETE, to: NAMED },
        { job: "named", from: NAMED, to: CONCRETE },
        ...(["nameInstance", "standInLocked", "standInNamed"] as const).map(composed),
      ],
      added: [],
      removed: [],
    },
  ],
};

/** A text whose Ageben stands in `«…»`, as the tree spells it before the trade or after it. What stands outside is English or code, though it may be spelled like a word; `‹…›` is the text's own `« »`. */
const spelled = (text: string, ...trades: readonly JobTrade[]): string => text.replace(/«([^»]*)»/g, (_, ageben: string) => written(ageben, ...trades)).replace(/‹/g, "«").replace(/›/g, "»");
const before = (text: string): string => spelled(text);
const after = (text: string): string => spelled(text, TRADE);

/** English words that are spelled like Ageben ones, and those Ageben words as the tree spells them. */
const HOMOGRAPHS = ["on", "an", "al", "hal", "dal", "val", "van", "xun"];
const ENGLISH = ["the", ...HOMOGRAPHS, ...HOMOGRAPHS.map((word) => written(word)), "then", "warn", "eval", "dual", written("dual"), "barrel", "global", "never", "call", "ending", "takes", "even", "or", "digits", "words", "denial", "list"];
const ctx = formsRetieContext(MAP, new Set(ENGLISH));
const NAMES = new Map([[before("«Azozon»"), after("«Azozol»")]]);

/** Each line of a source file before the retie to the line after it, their Ageben in `«…»`. */
const moves = (file: string, pairs: readonly (readonly [string, string])[], names = NAMES, quotes?: Parameters<typeof respellSourceForms>[4]): void => {
  const result = respellSourceForms(pairs.map(([old]) => before(old)).join("\n"), file, ctx, names, quotes);
  assert.deepEqual(result.text.split("\n"), pairs.map(([, next]) => after(next)));
};

describe("respellSourceForms by the kind of literal", () => {
  it("reads a sentence whose words the old grammar reads as Ageben, though some are English words too", () => {
    moves("src/x.ts", [
      ['const a = "«zazozon dodozel dal vayebel.»";', 'const a = "«zazozol dodozen dan vayeben.»";'],
      ['const b = "the first call, then the last on hold";', 'const b = "the first call, then the last on hold";'],
    ]);
  });

  it("reads a lone word that is no English word in any file, and one spelled as English by the Ageben around it", () => {
    const lone = 'const forms = ["«yel»", "«azozon»"];';
    const moved = 'const forms = ["«yen»", "«azozol»"];';
    moves("src/x.ts", [[lone, moved], ['const tone = "hal";', 'const tone = "hal";']]);
    moves("src/x.test.ts", [
      [lone, moved],
      ['assert.equal(word, "«hal»");', 'assert.equal(word, "«han»");'],
      ['assert.equal(text, "on");', 'assert.equal(text, "on");'],
      ['assert.deepEqual(hooks("«zazozon vowurol.»"), ["«on»"]);', 'assert.deepEqual(hooks("«zazozol vowuron.»"), ["«ol»"]);'],
      ['log("warn", "«zazozon vowurol.»");', 'log("warn", "«zazozol vowuron.»");'],
    ]);
  });

  it("leaves a job spelled as a hook is, an HTML tag and a setting", () => {
    moves("src/grammar/x.ts", [['const row = { jobs: ["on", "in"], accept: ["«zazozon vowurol.»"] };', 'const row = { jobs: ["on", "in"], accept: ["«zazozol vowuron.»"] };']]);
    moves("scripts/x.ts", [
      ['const list = el("ul");', 'const list = el("ul");'],
      ["const text = `\\`${a}\\` on \\`${b}\\``;", "const text = `\\`${a}\\` on \\`${b}\\``;"],
    ]);
  });

  it("moves a name in a gloss, and the Ageben words a text of another kind quotes", () => {
    moves("src/x.test.ts", [
      ['const gloss = "z-«Azozon» | v-walk";', 'const gloss = "z-«Azozol» | v-walk";'],
      ['const row = "Asserted | «azozon» | «zwuzel»→«zazozon»";', 'const row = "Asserted | «azozol» | «zwuzen»→«zazozol»";'],
      ['const at = "page.md#before-barl";', 'const at = "page.md#before-barl";'],
    ]);
  });

  it("moves a row's quote with its page", () => {
    const quotes = quotesOf([
      {
        before: before(`Closed **\`-${CONCRETE}\`{data-form=x.y}** says that\n*«Azozon»* is listed.`),
        after: after(`Closed **\`-${NAMED}\`{data-form=x.y}** says that\n*«Azozol»* is listed.`),
      },
    ]);
    const cite = (quote: string) => `const cite = { anchor: "page.md#list", quote: "${quote}" };`;
    moves("src/grammar/x.ts", [[cite(`Closed \`-${CONCRETE}\` says that *«Azozon»* is`), cite(`Closed \`-${NAMED}\` says that *«Azozol»* is`)]], new Map(), {
      page: (page, quote) => (page === "page.md" ? quotes(quote) : undefined),
      message: () => undefined,
    });
  });

  it("lists a syllable that a row's quote names alone, which its page lists too", () => {
    const [old, next] = [before("«azozon»"), after("«azozol»")];
    const quoteOf = (word: string): string => `a listener hears \`${word}\` stop at the end of *zo${old.at(-1)}*`;
    const quotes = { page: () => quoteOf(next), message: () => undefined };
    const row = (quote: string): string => `const cite = { anchor: "phonology.md#word-edges", quote: "${quote}" };`;
    const { text, lines } = respellSourceForms(row(quoteOf(old)), "src/grammar/x.ts", ctx, NAMES, quotes);
    assert.equal(text, row(quoteOf(next)));
    assert.deepEqual(lines.map((line) => line.text), [`*zo${old.at(-1)}*`]);
  });

  it("moves a word that starts with a capital, kept, in a text that is Ageben, and leaves English around a name", () => {
    const capital = (text: string): string => text.replace(/\^./g, (mark) => mark[1]!.toUpperCase());
    const line = (sentence: string) => `const row = { same: [["${sentence}", "x"]] };`;
    const old = capital(before("^«zazozon vowurol.»"));
    const next = capital(after("^«zazozol vowuron.»"));
    moves("src/grammar/x.ts", [[line(old), line(next)], [line("Barrel walks."), line("Barrel walks.")]]);
  });

  it("moves a claim's `said` with the quote it repeats, and leaves one of a quote that stays", () => {
    const claim = (quote: string, said: string) => `const claim = { cite: { anchor: "page.md#list", quote: "${quote}" }, fill: [{ group: "standIn", only: [{ said: "${said}" }] }] };`;
    const [old, next] = [`A stand-in on \`-r${CONCRETE}\` closes.`, `A stand-in on \`-r${NAMED}\` closes.`];
    moves("src/grammar/x.ts", [
      [claim(old, `stand-in on \`-r${CONCRETE}\``), claim(next, `stand-in on \`-r${NAMED}\``)],
      [claim(old, "A stand-in"), claim(next, "A stand-in")],
      [claim("Any word.", "Any"), claim("Any word.", "Any")],
    ], new Map(), { page: (page, quote) => (page === "page.md" && quote === old ? next : undefined), message: () => undefined });
  });

  it("moves the bare endings of a row's message, and a test's pattern on that message", () => {
    const row = before(`const row = { message: "takes -${CONCRETE} / -m / -r, never the call ending -${NAMED} (\`«yel»\`)" };`);
    const { text, messages } = respellSourceForms(row, "src/grammar/x.ts", ctx);
    assert.equal(text, after(`const row = { message: "takes -${NAMED} / -m / -r, never the call ending -${CONCRETE} (\`«yen»\`)" };`));
    const quotes = { page: () => undefined, message: quotesOf(messages) };
    moves("src/x.test.ts", [
      [`assert.throws(read, /never the call ending -${NAMED}/);`, `assert.throws(read, /never the call ending -${CONCRETE}/);`],
      ['run("ls", "-l");', 'run("ls", "-l");'],
    ], NAMES, quotes);
  });

  it("moves the words of a truth rule's pattern, one inside an aside alone, and the ending a gap gives its word", () => {
    moves("src/grammar/x.ts", [
      ['const a = { says: "{A} {P} «hual»." };', 'const a = { says: "{A} {P} «huan»." };'],
      ['const b = { says: "{A} {P} th(«yel» {B} {Q})." };', 'const b = { says: "{A} {P} th(«yen» {B} {Q})." };'],
      ['const c = { says: "{A} {P:v:«thul»}." };', 'const c = { says: "{A} {P:v:«thun»}." };'],
      [`const d = { says: "{B:x} {A:z:${NAMED}} {K:z:r}." };`, `const d = { says: "{B:x} {A:z:${CONCRETE}} {K:z:r}." };`],
    ]);
  });

  it("moves a heading id with the heading that a literal of the file holds", () => {
    moves("src/x.test.ts", [
      ['const ids = pageIds("## Rather (`«uel»`)");', 'const ids = pageIds("## Rather (`«uen»`)");'],
      ['assert.deepEqual(ids, ["rather-«uel»"]);', 'assert.deepEqual(ids, ["rather-«uen»"]);'],
    ]);
  });

  it("reads a word that a text writes marks against, a number word, and the words a test's message quotes", () => {
    moves("src/x.test.ts", [
      ['const a = "«azozon: zazozon vowurol.»";', 'const a = "«azozol: zazozol vowuron.»";'],
      ['const b = `["«zazozon dezahol.»"]`;', 'const b = `["«zazozol dezahon.»"]`;'],
      ['const c = ["g+3", "«gragel»"];', 'const c = ["g+3", "«gragen»"];'],
      [
        `assert.match(report, /\`«zazozon vowurol»\\.\`: no word «dezahol», ends in \`-${CONCRETE}\`/);`,
        `assert.match(report, /\`«zazozol vowuron»\\.\`: no word «dezahon», ends in \`-${NAMED}\`/);`,
      ],
    ]);
  });

  it("respells what stands in guillemets in an English text as a sentence, an English-spelled word of it too", () => {
    const line = (count: string, dual: string) => `assert.equal(last, "At most 1 call, and 1 ${count} for each of ‹${dual}› (2 now).");`;
    moves("src/x.test.ts", [
      [line("dual", "«dual godozel»"), line("dual", "«duan godozen»")],
      [line("call", "«dual»"), line("call", "«duan»")],
      [line("call", "a dual «godozel»"), line("call", "a dual «godozen»")],
      ["assert.match(all, /^For ‹«dual godozel»›: \d+/);", "assert.match(all, /^For ‹«duan godozen»›: \d+/);"],
      ['const said = "`x`: ‹«dual godozel»› waits";', 'const said = "`x`: ‹«duan godozen»› waits";'],
    ]);
    moves("src/x.ts", [['const said = "`x`: ‹«dual godozel»› waits";', 'const said = "`x`: ‹«duan godozen»› waits";']]);
  });

  it("respells a template's text around a payload's gap as the same text in a plain string, an English-spelled word of it too", () => {
    const pairs: [string, string][] = [
      ["«yol dual gavonal gwedovonal» bl<${folder}> «vanalayebel».", "«yon duan gavonan gwedovonan» bl<${folder}> «vananayeben»."],
      ["«dual gwedovonal» bl<${join(folder, 'notes')}>", "«duan gwedovonan» bl<${join(folder, 'notes')}>"],
      ["«dual gwedovonal» bl[${folder}/${name}/al] «dual vowurol».", "«duan gwedovonan» bl[${folder}/${name}/al] «duan vowuron»."],
      ["Say \\`«yol dual gwedovonal» bl<${folder}> «dual vowurol».\\` on ${day}.", "Say \\`«yon duan gwedovonan» bl<${folder}> «duan vowuron».\\` on ${day}."],
      ["the dual of p<${folder}> on ${day}", "the dual of p<${folder}> on ${day}"],
    ];
    moves("src/x.test.ts", pairs.map(([old, next]) => [`say(\`${old}\`);`, `say(\`${next}\`);`]));
    const plain = (text: string): string => `say("${text.replace(/\$\{[^{}]*\}/g, "notes").replaceAll("\\`", "`")}");`;
    moves("src/x.test.ts", pairs.map(([old, next]) => [plain(old), plain(next)]));
  });

  it("respells a text whose only words stand in guillemets as a sentence, a template's part too", () => {
    const pairs: [string, string][] = [
      ["const a = `  it waits until ${when}: ‹«blazurom grabal»›`;", "const a = `  it waits until ${when}: ‹«blazurom graban»›`;"],
      ['const b = "‹«dual godozel»›";', 'const b = "‹«duan godozen»›";'],
    ];
    moves("src/x.test.ts", pairs);
    moves("src/x.ts", pairs);
  });

  it("respells a sentence after a label or `=`, and the words between signs, an English-spelled word of each too", () => {
    moves("src/x.test.ts", [
      ['const a = "give: «zezuyon dual vewal hwuvul.»";', 'const a = "give: «zezuyol duan vewan hwuvun.»";'],
      ['const b = "«tholezem > hal», «tholezem» > joinSeries:not, joinSeries:not > «hal»";', 'const b = "«tholezem > han», «tholezem» > joinSeries:not, joinSeries:not > «han»";'],
      ['const c = "=«yol velobal dual dual gebogal.»";', 'const c = "=«yon veloban duan duan gebogan.»";'],
      ['const d = "@ go.gives\\n«zwal al blwel thewom thohem.»\\n";', 'const d = "@ go.gives\\n«zwan an blwen thewom thohem.»\\n";'],
      ['const e = "never: even Azozon, or an ending on hold";', 'const e = "never: even Azozon, or an ending on hold";'],
    ], new Map());
  });

  it("respells the hooks and sentences a row's text writes bare, and none that a `<code>` holds twice", () => {
    moves("src/grammar/x.ts", [
      ['const a = { message: "a two-vowel hook («oel uel ual uol aol») goes between two ends (`«oel» …`), the plain («al el ol ul») never" };', 'const a = { message: "a two-vowel hook («oen uen uan uon aon») goes between two ends (`«oen» …`), the plain («an en on un») never" };'],
      ['const b = { message: "a landmark is a bl- word («al blohahal»); «wewel» has no reading" };', 'const b = { message: "a landmark is a bl- word («an blohahan»); «wewen» has no reading" };'],
      ['const c = { why: "its example, «yol yel vabuvul dubogal zawan.», stands there" };', 'const c = { why: "its example, «yon yen vabuvun dubogan zawal.», stands there" };'],
      ['const d = { says: "`«yel»`: <code>«zazozon vowurol. zalazun vowurol.»</code>" };', 'const d = { says: "`«yen»`: <code>«zazozol vowuron. zalazul vowuron.»</code>" };'],
    ]);
  });

  it("lists an English-spelled or short word it leaves beside Ageben, and no word of a text that is English", () => {
    const listed = (file: string, literal: string): string[] => respellSourceForms(`const a = ${JSON.stringify(before(literal))};`, file, ctx).lines.map((line) => line.text);
    assert.deepEqual(listed("src/x.test.ts", "takes «dual godozel» there"), [before("«dual»")]);
    assert.deepEqual(listed("src/x.test.ts", "«dual»: «zazozon»"), [before("«dual»:")]);
    assert.deepEqual(listed("src/x.ts", "takes «yel» or «zazozon»"), [before("«yel»")]);
    assert.deepEqual(listed("src/x.test.ts", "the dual, or an ending on hold: never"), []);
  });

  it("lists a hook of two letters alone in engine code, a pattern's too, and leaves it", () => {
    const hook = before("«el»");
    const source = [`const a = / ${hook} /.test(says);`, `const b = says.includes(" ${hook} ");`, `const c = make("${hook}");`].join("\n");
    const { text, lines } = respellSourceForms(source, "src/x.ts", ctx);
    assert.equal(text, source);
    assert.deepEqual(lines.map((line) => [line.level, line.text]), [["review", ` ${hook} `], ["review", ` ${hook} `], ["review", hook]]);
    moves("src/x.test.ts", [["assert.match(says, / «el» /);", "assert.match(says, / «en» /);"]]);
  });

  it("moves an ending alone in a test by the word beside it, and leaves any other letter", () => {
    moves("src/x.test.ts", [
      [`const a = tag("«zwal»", "${CONCRETE}");`, `const a = tag("«zwan»", "${NAMED}");`],
      [`const b = { raw: "«zazozon»", ending: "${NAMED}" };`, `const b = { raw: "«zazozol»", ending: "${CONCRETE}" };`],
      [`const c = lookup("bank", "${NAMED}");`, `const c = lookup("bank", "${NAMED}");`],
    ]);
    moves("src/x.ts", [[`const a = tag("«zwal»", "${CONCRETE}");`, `const a = tag("«zwan»", "${CONCRETE}");`]]);
  });

  it("moves a hook spelled as English where the file writes other Ageben words", () => {
    moves("src/x.test.ts", [
      ['check(hook("«ul»"), hook("«on»"));', 'check(hook("«un»"), hook("«ol»"));'],
      ['const cell = { spelling: "«yel»" };', 'const cell = { spelling: "«yen»" };'],
      ['found.some((one) => one.spelling === "«on»");', 'found.some((one) => one.spelling === "«ol»");'],
      ['emitter("on");', 'emitter("on");'],
    ]);
  });

  it("moves a test's object key that is an Ageben word, with what reads it, and leaves a field's name", () => {
    moves("src/x.test.ts", [
      ['const gifts = { «azozon»: ["book"], rel: "in" };', 'const gifts = { «azozol»: ["book"], rel: "in" };'],
      ["assert.equal(gifts.«azozon», gifts.rel);", "assert.equal(gifts.«azozol», gifts.rel);"],
    ]);
    const field = before("const gifts = { «azozon»: 1 };");
    moves("src/x.ts", [[field, field]]);
  });

  it("moves a bare ending in JSON's English, and the spelling a candidate's trade takes from a moved member", () => {
    const candidate = (one: string, other: string): string =>
      `{ "why": "One of a name on -${one} is new.", "set": { "nameInstance": "${CONCRETE}" }, "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "nameInstance": "${one}", "abstract": "${other}", "resume": "b" } } }`;
    const { text, lines } = respellSourceForms(candidate(CONCRETE, NAMED), "data/x.json", ctx, NAMES);
    assert.deepEqual([text, lines], [candidate(NAMED, CONCRETE), []]);
  });

  it("moves a name in JSON, and leaves a key and a function's name", () => {
    moves("src/x.json", [['{ "application": "«azozon»", "functions": { "burn": { "tool": "eval" } } }', '{ "application": "«azozol»", "functions": { "burn": { "tool": "eval" } } }']]);
    moves("lib/reading-order.json", [['{ "text": "Whose: «Azozon»\'s" }', '{ "text": "Whose: «Azozol»\'s" }']]);
  });
});

describe("a word with more than its last ending to move", () => {
  it("moves a name slot's ending, a holder's host with its anchor, and the words before a hosted payload", () => {
    assert.equal(respellWords(before(`«zSELFn vowurol.» SELFxa${NAMED}.`), ctx), after(`«zSELFl vowuron.» SELFxa${CONCRETE}.`));
    assert.equal(respellWords(before("«zahelan thebalazozon theyomazozon vudurul.»"), ctx), after("«zahelal thebanazozol theyomazozol vudurun.»"));
    moves("a.test.ts", [['const a = "«zazozon dual gwedovonal bl<src> varuyol.»";', 'const a = "«zazozol duan gwedovonan bl<src> varuyon.»";']]);
  });
});

describe("respellSourceForms on a word written round a gap", () => {
  /** A claim with the frame, before the retie or after it. */
  const claim = (frame: string): string => `const claim = { refused: "${frame}", fill: [{ kind: "hook", endings: ["resume"] }] };`;
  /** A set row whose witness has its member's gap in a word. */
  const row = (witness: string): string => `const row = { id: "x", eachMember: true, accept: ["${witness}"] };`;

  it("moves the letters before a claim's gap and after it with the words of its frame", () => {
    moves("src/grammar/x.ts", [
      [claim(`«zazozon vezuyol» d…${CONCRETE} «zalazun vehohel.»`), claim(`«zazozol vezuyon» d…${NAMED} «zalazul vehohen.»`)],
      [claim(`z…${NAMED}x «gunugem.»`), claim(`z…${CONCRETE}x «gunugem.»`)],
      [claim("x…th «zazozon vowurol.»"), claim("x…th «zazozol vowuron.»")],
      [claim("«zazozon vezuyol thudathel»…."), claim("«zazozol vezuyon thudathen»….")],
      [claim("«zazozon vowurol hewem» bl…."), claim("«zazozol vowuron hewem» bl….")],
    ]);
  });

  it("moves the letters after a set row's gap", () => {
    moves("src/grammar/x.ts", [
      [row(`«zazozon vezuyol» d{member}r${CONCRETE} «zalazun vehohel.» «zalazun valom» d{member}rth.`), row(`«zazozol vezuyon» d{member}r${NAMED} «zalazul vehohen.» «zalazul valom» d{member}rth.`)],
      [row(`«zazozon zalazun» z{other}${CONCRETE} «vowurol.»`), row(`«zazozol zalazul» z{other}${NAMED} «vowuron.»`)],
    ]);
  });

  it("moves the front of a hook compound before a gap of hooks, and a front that is a word by itself", () => {
    const hooks = (frame: string, group = "gridHook"): string => claim(frame).replace('kind: "hook", endings: ["resume"]', `group: "${group}"`);
    moves("src/grammar/x.ts", [
      [hooks("«zazozon dezahol vowurol»…."), hooks("«zazozol dezahon vowuron»….")],
      [hooks("«owurol»…."), hooks("«owuron»….")],
      [hooks("«zazozon dezahol vowuron»….", "stackedHook"), hooks("«zazozol dezahon vowurol»….", "stackedHook")],
      [hooks("«zazozon dezahol vowurolx»…."), hooks("«zazozol dezahon vowuronx»….")],
    ]);
  });

  it("lists a front with a moved form that nothing in the gap makes a word of, and no English one", () => {
    const { text, lines } = respellSourceForms(claim(before("zv«owurol»… «vezuvel».")), "src/grammar/x.ts", ctx);
    assert.equal(text, claim(before("zv«owurol»…") + after(" «vezuven».")));
    assert.deepEqual(lines.map((line) => line.text), [before("zv«owurol»…")]);
    const kept: FormsRetieLine[] = [];
    assert.equal(respellWords("warn… when… hold…", formsRetieContext(MAP, new Set([...ENGLISH, "when", "hold"])), 0, [], kept), "warn… when… hold…");
    assert.deepEqual(kept, []);
  });

  it("lists letters that could be of two forms: a feeling's ending before a hook, or the start of a root", () => {
    const anyWord = (frame: string): string => claim(frame).replace('kind: "hook"', 'group: "word"');
    const { text, lines } = respellSourceForms(anyWord(before("«zazozon vezuyol thudathel»….")), "src/grammar/x.ts", ctx);
    assert.equal(text, anyWord(after("«zazozol vezuyon» ") + before("«thudathel»….")));
    assert.deepEqual(lines.map((line) => line.text), [before("«thudathel»…")]);
  });
});

describe("respellSourceForms on a form with only English or a term around it", () => {
  /** The words of the lines a file gives, with its text unchanged. */
  const listed = (file: string, source: string): string[] => {
    const { text, lines } = respellSourceForms(before(source), file, ctx);
    assert.equal(text, before(source));
    return lines.map((line) => line.text);
  };

  it("moves the words of a solver term in a row's program, and lists one spelled like English", () => {
    moves("src/grammar/x.ts", [
      ['const a = { program: "On an adjective: `dt(\\"slot:adj\\",able(open,\\"«guzemel»\\"))`." };', 'const a = { program: "On an adjective: `dt(\\"slot:adj\\",able(open,\\"«guzemen»\\"))`." };'],
      ['const b = { program: "The verb: `«varn»(z(azozo), d(cl(ehohe(z(alazu)))))`." };', 'const b = { program: "The verb: `«varl»(z(azozo), d(cl(ehohe(z(alazu)))))`." };'],
    ]);
    assert.deepEqual(listed("src/grammar/x.ts", 'const c = { program: "The hook: `dt(\\"hookJob:extraNoun\\",\\"«al»\\",ohaha,w)`." };'), [before("«al»")]);
  });

  it("moves the form a row's summary starts with, an ending too", () => {
    moves("src/grammar/x.ts", [
      ['const a = { summary: "«el» instead" };', 'const a = { summary: "«en» instead" };'],
      ['const b = { summary: "«hal» only when / never" };', 'const b = { summary: "«han» only when / never" };'],
      [`const c = { summary: "-r${CONCRETE} stand-in" };`, `const c = { summary: "-r${NAMED} stand-in" };`],
      ['const d = { summary: "on the call" };', 'const d = { summary: "on the call" };'],
    ]);
    // `on` and `an` there may be the row's hook or English, on whichever tree.
    assert.deepEqual(listed("src/grammar/x.ts", 'const e = { summary: "an including" };'), ["an"]);
  });

  it("moves a name's gloss label in a code span of a Markdown string, and lists one that no name moves", () => {
    const line = (name: string): string => `const a = "\`←X\` refers back to X: \`z-←«${name}»\` = «${name}» again.";`;
    moves("src/x.ts", [[line("Azozon"), line("Azozol")]]);
    assert.deepEqual(listed("src/x.ts", 'const a = "Say `z-←«Onuren»` again.";'), [before("«Onuren»")]);
  });

  it("moves a word that quote marks stand against, or that English makes own something", () => {
    moves("src/x.ts", [["const a = \"digits, or words, e.g. '«zudozol dabedol varuvel»': the digits\";", "const a = \"digits, or words, e.g. '«zudozon dabedon varuven»': the digits\";"]]);
    moves("src/x.test.ts", [
      ["const a = \"node scripts/reading.mjs '«yalazun.»' 2>&1\";", "const a = \"node scripts/reading.mjs '«yalazul.»' 2>&1\";"],
      ["const b = \"node scripts/reading.mjs '«zodozel g(gerulol) vowurol.»'\";", "const b = \"node scripts/reading.mjs '«zodozen g(gerulon) vowuron.»'\";"],
      ['const c = "all of «zazozon»\'s denial, which don\'t move";', 'const c = "all of «zazozol»\'s denial, which don\'t move";'],
    ]);
  });

  it("lists a wrong form alone in a message, a resume with no earlier word, a comment's word, and a list of bare endings", () => {
    const wrong = `zragelxezuye${CONCRETE}`;
    assert.deepEqual(listed("src/x.ts", `const a = "the rows whose witnesses spell FORM (a word, such as ${wrong}), a boolean";`), [wrong]);
    const resume = before("«vowurolal»").slice(0, -CONCRETE.length) + memberText("parser.WORD_ENDING_CONSTRUCTIONS", "resume");
    assert.deepEqual(listed("src/x.test.ts", `const a = "${resume}.";`), [resume]);
    assert.deepEqual(listed("src/x.test.ts", 'const a = "<!-- `«zububun»` -->";'), [before("«zububun»")]);
    assert.deepEqual(listed("src/x.ts", `const a = "ending   the word ending: ${CONCRETE}, ${NAMED}, r${CONCRETE}";`), [`${CONCRETE}, ${NAMED}, r${CONCRETE}`]);
    assert.deepEqual(listed("src/x.ts", `const a = "x, ${NAMED}, y and ${NAMED}, ${NAMED}";`), []);
  });

  it("lists a form that a test's title names in English, and one after a rewrite's gap", () => {
    assert.deepEqual(listed("src/x.test.ts", 'it("clashes with «hal» on the first call", () => {});'), [before("«hal»")]);
    assert.deepEqual(listed("src/x.test.ts", 'it("a closed «val» verb list claims each verb", () => {});'), [before("«val»")]);
    assert.deepEqual(listed("src/x.test.ts", 'it("finds list verb overlay «van» without a row", () => {});'), [before("«van»")]);
    assert.deepEqual(listed("src/x.test.ts", `it("an in-sentence «xun»'s denial has no mark", () => {});`), [before("«xun»")]);
    assert.deepEqual(listed("src/x.test.ts", 'const a = spec({ replace: "{pos}«al»" });'), [before("«al»")]);
    assert.deepEqual(listed("src/x.ts", 'const a = "clashes with «hal» on the first call";'), []);
  });

  it("moves a witness's word under a mark no word takes, and lists the wrong forms a row's text names", () => {
    moves("src/grammar/x.ts", [['const a = { id: "x", reject: ["~«zazozon vowurol.»"] };', 'const a = { id: "x", reject: ["~«zazozol vowuron.»"] };']]);
    const forms = [`zragexu${"a"}${CONCRETE}`, `ar${CONCRETE}`];
    assert.deepEqual(listed("src/grammar/x.ts", `const b = { pending: "the parser refuses \`${forms[0]}\` and \`${forms[1]}\`" };`), forms);
  });

  it("moves the syllable hint of a word in a row's example", () => {
    const hint = (last: string): string => `const a = { examples: ["\`azozo${last}\` = *a-zo-zo${last}*"] };`;
    // The second row's text spells no word, in a code span or out of one.
    const alone = (last: string): string => `const b = { says: "Speech: the left ending starts the hook's syllable (*o-wu-ro-${last}u${last}*), *pro-policy*." };`;
    moves("src/grammar/x.ts", [[hint(NAMED), hint(CONCRETE)], [alone(CONCRETE), alone(NAMED)]]);
  });
});

describe("respellSourceForms on text that repeats a form elsewhere", () => {
  it("moves a bare ending with the plural in a row's message, and lists one in its other texts", () => {
    moves("src/grammar/x.ts", [[`const a = { message: "a verb takes no -${NAMED}x here" };`, `const a = { message: "a verb takes no -${CONCRETE}x here" };`]]);
    const why = `const a = { why: "the solver takes no verb on \`-${NAMED}x\` for the same deed" };`;
    const { text, lines } = respellSourceForms(why, "src/grammar/x.ts", ctx);
    assert.equal(text, why);
    assert.deepEqual(lines.map((line) => line.text), [`-${NAMED}x`]);
  });

  it("lists the English-spelled hook that a row line a test quotes sets beside another hook, and none that English sets there", () => {
    const { lines } = respellSourceForms(`const held = ["${before("form «on» / «en» = as-said | job asSaid")}", "come on / off the page"];`, "src/x.test.ts", ctx);
    assert.deepEqual(lines.map((line) => line.text), [before("«on»")]);
  });

  it("moves a bare ending in a test's title, and leaves an option of a command", () => {
    const title = (ending: string): string => `it("marks a join -r as a blank, and a join -${ending} as none", () => {`;
    moves("src/x.test.ts", [
      [title(CONCRETE), title(NAMED)],
      ['  read("«zazozon vowurol.»", ["ls -l", "cb"]);', '  read("«zazozol vowuron.»", ["ls -l", "cb"]);'],
      ["});", "});"],
    ]);
    const count = `it("matches wc -${CONCRETE} for a trailing newline", () => {});`;
    moves("src/x.test.ts", [[count, count]]);
  });

  it("moves a bare ending in the product's messages, a title of a file with no Ageben and a row's own English, and lists one in a tool's text", () => {
    const refuse = (ending: string): string => `throw noRule("a hook on -${ending} that names a clause, or close the list (-${ending})");`;
    moves("src/x.ts", [[refuse(CONCRETE), refuse(NAMED)], [`f(["wc", "-${CONCRETE}"], "count with wc -${CONCRETE} first");`, `f(["wc", "-${CONCRETE}"], "count with wc -${CONCRETE} first");`]]);
    const title = (ending: string): string => `it("makes a name of a hook on -${ending}", () => {});`;
    moves("src/x.test.ts", [[title(CONCRETE), title(NAMED)]]);
    const feature = (ending: string): string => `const a = { feature: "a root + -${ending} + a hook" };`;
    moves("src/grammar/x.ts", [[feature(CONCRETE), feature(NAMED)]]);
    const tool = `const key = "\`-${CONCRETE}|m|n\`: one of these endings";`;
    const { text, lines } = respellSourceForms(tool, "scripts/x.ts", ctx);
    assert.equal(text, tool);
    assert.ok(lines.some((line) => line.text === `-${CONCRETE}`));
  });

  it("moves a test's quote of a message of the code with the message", () => {
    const message = (ending: string): string => `: an open list, or close it (-${ending})`;
    const { messages } = respellSourceForms(`const say = (id: string) => \`\${id}${message(CONCRETE)}\`;`, "src/x.ts", ctx);
    assert.deepEqual(messages, [{ before: message(CONCRETE), after: message(NAMED) }]);
    const quote = (ending: string): string => `assert.equal(said, "an open list, or close it (-${ending})");`;
    moves("src/x.test.ts", [[quote(CONCRETE), quote(NAMED)]], NAMES, { page: () => undefined, message: quotesOf(messages) });
  });

  it("lists an ending after a payload in a test, though the literal is one word", () => {
    const { text, lines } = respellSourceForms(`assert.equal(isWord("z<Sam>${NAMED}"), true);\nassert.equal(isWord("z<Sam>"), "${before("«zazozon»")}");`, "src/x.test.ts", ctx);
    assert.ok(text.includes(`"z<Sam>${NAMED}"`));
    assert.deepEqual(lines.map((line) => line.text), [`z<Sam>${NAMED}`]);
  });

  it("moves the bare endings of a word group's phrases", () => {
    moves("src/grammar/word-groups.ts", [
      [`const NO = ["no \`-${NAMED}\`", "no \`-r${CONCRETE}\`", "no \`-x\`", "all"];`, `const NO = ["no \`-${CONCRETE}\`", "no \`-r${NAMED}\`", "no \`-x\`", "all"];`],
      [`const group = { phrases: ["\`-${CONCRETE}${NAMED}\` word"] };`, `const group = { phrases: ["\`-${NAMED}${CONCRETE}\` word"] };`],
    ]);
  });

  it("moves a foreign payload that repeats an Ageben word of its own claim or pair, and leaves any other", () => {
    moves("src/grammar/x.ts", [
      ['const a = { given: "«zazozon glegon» d[«onuren»] ….", follows: "«zazozon glegon» d<«onuren»> …." };', 'const a = { given: "«zazozol glegol» d[«onurel»] ….", follows: "«zazozol glegol» d<«onurel»> …." };'],
      ['const b = { given: "«zazozon» d<«ogozel»> ….", notFollows: "«zazozon dogozel» …." };', 'const b = { given: "«zazozol» d<«ogozen»> ….", notFollows: "«zazozol dogozen» …." };'],
      ['const c = [["«zazozon» d[«azozon»] «vezuyol».", "«zazozon» d<«azozon»> «vezuyol»."]];', 'const c = [["«zazozol» d[«azozol»] «vezuyon».", "«zazozol» d<«azozol»> «vezuyon»."]];'],
    ]);
    const name = before("«onuren»");
    moves("src/grammar/x.ts", [[`const d = { given: "«zazozon» d<${name}> «vezuyol».", follows: "«zazozon» d<Azozon> «vezuyol»." };`, `const d = { given: "«zazozol» d<${name}> «vezuyon».", follows: "«zazozol» d<Azozon> «vezuyon»." };`]], new Map());
  });

  it("lists a test's array of bare endings that holds one the map moves", () => {
    const listed = (literal: string): string[] => respellSourceForms(`const a = ${literal};`, "src/x.test.ts", ctx).lines.map((line) => line.text);
    assert.deepEqual(listed(`["${CONCRETE}", "m", "${NAMED}", "r", "r${CONCRETE}"]`), [`${CONCRETE}, m, ${NAMED}, r, r${CONCRETE}`]);
    assert.deepEqual(listed('["m", "r"]'), []);
    assert.deepEqual(listed(`["${CONCRETE}", "z"]`), []);
  });
});

describe("respellTextForms", () => {
  it("moves a pack's glosses by their names, and a TSV's Ageben cell by its words", () => {
    const { text } = respellTextForms(before("z-«Azozon» | v-walk\n= «Azozon» walks.\n«Azozon» walks.\t«zazozon vowurol.»\n"), ctx, NAMES);
    assert.equal(text, after("z-«Azozol» | v-walk\n= «Azozol» walks.\n«Azozol» walks.\t«zazozol vowuron.»\n"));
  });

  it("moves a hook in a code span of a TSV's English cell, and lists a short word no span marks", () => {
    const { text, lines } = respellTextForms(before("where\t*where?* is `«el blar»`\n*at most* keeps five in with `«oel»`\t«yel» asks, as «zazozon» does\n"), ctx, NAMES);
    assert.equal(text, after("where\t*where?* is `«en blar»`\n*at most* keeps five in with `«oen»`\t") + before("«yel»") + after(" asks, as «zazozol» does\n"));
    assert.deepEqual(lines.map((line) => line.text), [before("«yel»")]);
  });

  it("lists a hook spelled as English that stands alone in a code span of a TSV's English cell", () => {
    const { text, lines } = respellTextForms(before("a number range\tthe range hook, never *including* `«al»`\n"), ctx, NAMES);
    assert.equal(text, before("a number range\tthe range hook, never *including* `«al»`\n"));
    assert.deepEqual(lines.map((line) => line.text), [before("«al»")]);
  });

  it("moves a JSON form with the sentence of its object that uses it, and a hook alone in backticks", () => {
    const alone = before('{ "form": "«on»" }');
    const { text } = respellSourceForms(before(`[{ "row": "\`«on» …\`", "form": "«on»", "sentence": "«on zalazun vowurol.»", "spellings": ["«on»"] }, ${alone}]`), "items.json", ctx, NAMES);
    assert.equal(text, after(`[{ "row": "\`«ol» …\`", "form": "«ol»", "sentence": "«ol zalazul vowuron.»", "spellings": ["«ol»"] }, ${alone}]`));
  });
});
