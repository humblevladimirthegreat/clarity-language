/** Tests for src/forms/retie.ts: whole words respelled by parse, fragments by their tags, source literals. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { lintWordBankMarkdown } from "../lint/word-bank-docs.js";
import { drillContext, tradedTables } from "./drill.js";
import type { FormsMap } from "./map.js";
import { formsRetieContext, mapProblems, nameMoves, respellEnglishNames, respellMarkdownForms, respellWords } from "./retie.js";
import { respellSourceForms } from "./retie-source.js";

// The concrete and abstract endings trade places: `l` ↔ `m`.
const MAP: FormsMap = {
  rev: "HEAD",
  commit: "0".repeat(40),
  sets: [
    {
      set: "parser.ENDINGS",
      madeOf: { kind: "slot", slot: "ending" },
      moved: [
        { job: "concrete", from: "l", to: "m" },
        { job: "abstract", from: "m", to: "l" },
      ],
      added: [],
      removed: [{ job: "gone", from: "n" }],
    },
  ],
};
const CTX = formsRetieContext(MAP, new Set(["the"]));

// `concrete` and `named` of the word endings trade places: `l` ↔ `n`.
const ENDINGS: FormsMap = {
  rev: "HEAD",
  commit: "0".repeat(40),
  sets: [
    {
      set: "parser.WORD_ENDING_CONSTRUCTIONS",
      madeOf: { kind: "slot", slot: "ending" },
      moved: [
        { job: "concrete", from: "l", to: "n" },
        { job: "named", from: "n", to: "l" },
      ],
      added: [],
      removed: [],
    },
  ],
};

const PAGE = [
  "# The ending `-l`{data-form=parser.ENDINGS.concrete} {#ending}",
  "",
  "<!-- Agent summary: `-l`{data-form=parser.ENDINGS.concrete} names a concrete thing. -->",
  "",
  "In prose, `-m`{data-form=parser.ENDINGS.abstract} and `vawalal` and `-l`, and `-l`{data-form=none} as a sound.",
  "",
  "| Ending | Job |",
  "|--------|-----|",
  "| `-l`{data-form=parser.ENDINGS.concrete} | concrete |",
  "| `-r`{data-form=parser.ENDINGS.concrete} | stale |",
  "",
].join("\n");

describe("respellMarkdownForms", () => {
  const result = respellMarkdownForms(PAGE, CTX);
  const lines = result.text.split("\n");

  it("respells a tagged fragment in a heading, an agent summary, prose and a table cell, and a word by parse", () => {
    assert.equal(lines[0], "# The ending `-m`{data-form=parser.ENDINGS.concrete} {#ending}");
    assert.equal(lines[2], "<!-- Agent summary: `-m`{data-form=parser.ENDINGS.concrete} names a concrete thing. -->");
    assert.equal(lines[4], "In prose, `-l`{data-form=parser.ENDINGS.abstract} and `vawalam` and `-l`, and `-l`{data-form=none} as a sound.");
    assert.equal(lines[8], "| `-m`{data-form=parser.ENDINGS.concrete} | concrete |");
  });

  it("leaves an untagged fragment and a stale tag as written, each with its line", () => {
    assert.equal(lines[9], "| `-r`{data-form=parser.ENDINGS.concrete} | stale |");
    assert.deepEqual(
      result.lines.map((line) => [line.level, line.text]),
      [
        ["review", "-l"],
        ["warning", "-r"],
      ],
    );
    assert.match(result.lines[0]!.detail, /untagged fragment spells a moved member \(parser\.ENDINGS\.concrete l → m\)/);
  });
});

describe("respellMarkdownForms on sequence tags", () => {
  const SEQUENCES = [
    "Moved parts: `-lm`{data-form=parser.ENDINGS.concrete+parser.ENDINGS.abstract}, `-lx`{data-form=parser.ENDINGS.concrete+form.roleLetter.joiner}, `-lth`{data-form=parser.ENDINGS.concrete+'th'}.",
    "None moved: `bl-`{data-form=form.roleLetter.extraNoun+'l'}.",
    "Stale and removed: `-rx`{data-form=parser.ENDINGS.concrete+'x'}, `-nx`{data-form=parser.ENDINGS.gone+'x'}.",
  ].join("\n");
  const result = respellMarkdownForms(SEQUENCES, CTX);
  const lines = result.text.split("\n");

  it("respells each member part, a moved one or one the map leaves, and keeps each literal part", () => {
    assert.equal(lines[0], "Moved parts: `-ml`{data-form=parser.ENDINGS.concrete+parser.ENDINGS.abstract}, `-mx`{data-form=parser.ENDINGS.concrete+form.roleLetter.joiner}, `-mth`{data-form=parser.ENDINGS.concrete+'th'}.");
    assert.equal(lines[1], "None moved: `bl-`{data-form=form.roleLetter.extraNoun+'l'}.");
  });

  it("leaves a sequence whose parts joined spell other letters, or one with a removed part, as written with its line", () => {
    assert.equal(lines[2], "Stale and removed: `-rx`{data-form=parser.ENDINGS.concrete+'x'}, `-nx`{data-form=parser.ENDINGS.gone+'x'}.");
    assert.deepEqual(
      result.lines.map((line) => [line.level, line.text, line.detail]),
      [
        ["warning", "-rx", "tagged parser.ENDINGS.concrete+'x', spelled lx before the move, but the span spells rx; left as written"],
        ["review", "-nx", "tagged parser.ENDINGS.gone+'x', whose part parser.ENDINGS.gone the tree removed; left as written"],
      ],
    );
  });

  it("respells a sequence whose written parts spell the span's hyphens, the span as written their joined spelling", () => {
    const written: FormsMap = { ...MAP, sets: [{ set: "form.writtenExponent", madeOf: { kind: "none" }, moved: [{ job: "exponentDown", from: "e-", to: "o-" }], added: [], removed: [] }] };
    const out = respellMarkdownForms("Just short is `-e-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}.", formsRetieContext(written, new Set()));
    assert.equal(out.text, "Just short is `-o-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}.");
    assert.deepEqual(out.lines, []);
  });
});

describe("respellSourceForms", () => {
  it("respells a sentence literal and a one-word literal, in a test and out of one", () => {
    const source = 'const a = "vawalal";\nconst b = "zazawan vawalal.";\n';
    assert.equal(respellSourceForms(source, "x.ts", CTX).text, 'const a = "vawalam";\nconst b = "zazawan vawalam.";\n');
    assert.equal(respellSourceForms(source, "x.test.ts", CTX).text, 'const a = "vawalam";\nconst b = "zazawan vawalam.";\n');
  });

  it("respells a claim's frames around their gap, and the forms its quote names", () => {
    const claim = (topic: string, noun: string, verb: string, form: string) =>
      [
        `  { cite: { anchor: "topic.md#topic", quote: "It takes any hook, as in \`${topic} al blazozon\`." }, worksIn: "${noun} … ${verb}.", soWorksIn: "${topic} … zalen ${verb}.", fill: [{ kind: "hook" }] },`,
        `  { cite: { anchor: "topic.md#topic", quote: "It ends a clause." }, works: "… ${form}.", fill: [{ roles: ["subject"] }] },`,
      ].join("\n");
    const { text } = respellSourceForms(claim("xodozel", "zodozel", "vezuvel", "vowurol"), "src/grammar/topic.ts", CTX);
    assert.equal(text, claim("xodozem", "zodozem", "vezuvem", "vowurom").replace(" al ", " am "));
  });

  it("respells the closed words of a truth rule's pattern around its gaps", () => {
    const rules = (...says: string[]) => `truth: [${says.map((text) => `{ says: "${text}", truth: { does: "P", who: "A" } }`).join(", ")}],\n`;
    const { text } = respellSourceForms(rules("{A} {B} zal {P}.", "{A} {P} vul.", "zual {K} {P}. ul {A}."), "src/grammar/joins/lists.ts", CTX);
    assert.equal(text, rules("{A} {B} zam {P}.", "{A} {P} vum.", "zuam {K} {P}. um {A}."));
  });

  it("respells a summary sentence a grammar file owns, tagged fragments included, as the page's summary line", () => {
    const says = (text: string) => `agentText: [{ anchor: "p.md#x", says: ${JSON.stringify(text)} }],\n`;
    const line = (text: string) => `<!-- Agent summary: ${text} -->\n`;
    const text = 'Ends in `-l`{data-form=parser.ENDINGS.concrete}, never `-m`{data-form=parser.ENDINGS.abstract}: `zazawan vawalal.` = "a claim".';
    const expected = 'Ends in `-m`{data-form=parser.ENDINGS.concrete}, never `-l`{data-form=parser.ENDINGS.abstract}: `zazawan vawalam.` = "a claim".';
    assert.equal(respellSourceForms(says(text), "src/grammar/x.ts", CTX).text, says(expected));
    assert.equal(respellMarkdownForms(line(text), CTX).text, line(expected));
  });
});

describe("respellWords", () => {
  it("spells a resume as its antecedent is spelled, as the drill's text is", () => {
    const linker: FormsMap = {
      ...MAP,
      sets: [{ set: "closed.linker", madeOf: { kind: "words" }, moved: [{ job: "however", from: "xezem", to: "xugohul" }], added: [], removed: [] }],
    };
    const text = "zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.";
    assert.equal(respellWords(text, formsRetieContext(linker, new Set())), "zalazun veruvol. xugohul zazozon vehohel. xugohur zahelan vowurol.");
  });
});

describe("respellMarkdownForms on a trade of concrete and named", () => {
  const ctx = formsRetieContext(ENDINGS, new Set(["run", "story", "cloud", "ceiling", "id", "hal", "bea"]));

  it("respells a hook compound at its cited ending and its hook's", () => {
    const page = "`owurolul` *leave*: `zazozon dezahol vowurolul.` and `zazozon dabowum vowuroluel.` and `zalazun guoxowurolul.`";
    assert.equal(respellMarkdownForms(page, ctx).text, "`owuronun` *leave*: `zazozol dezahon vowuronun.` and `zazozol dabowum vowuronuen.` and `zalazul guoxowuronun.`");
  });

  it("leaves a command and English as written, in a heading, in prose, in a fence and in a string", () => {
    const commands = ["npm run run-story -- <id> --cloud [--ceiling N]", "npm run retie-docs -- --forms MAP --write", "run NAME FILE…", "npm run X", "the story goes on at run", "global", "then", "ageben"];
    const page = ["### 2. Launch: `npm run run-story -- <id> --cloud [--ceiling N]` {#launch}", "", ...commands.map((text) => `Run \`${text}\`.`), "", "```sh", "npm run forms -- --map REV", "```", ""].join("\n");
    const result = respellMarkdownForms(page, ctx);
    assert.equal(result.text, page);
    // A tool's word is nothing to read; any other word that would move is listed.
    assert.deepEqual(result.lines.map((line) => [line.level, line.text]), [["review", "the story goes on at run"]]);
    const source = `const usage = ${JSON.stringify("Next: `npm run forms -- --map REV`, then `npm run build`.")};\n`;
    assert.deepEqual(respellSourceForms(source, "x.ts", ctx), { text: source, changes: [], lines: [], messages: [] });
  });

  it("lists an Ageben word a command holds, and leaves it", () => {
    const page = "`node scripts/reading.mjs solve FILE 'yel zuwen vowurol.'`";
    const result = respellMarkdownForms(page, ctx);
    assert.equal(result.text, page);
    assert.match(result.lines[0]!.detail, /^a command, or English; not respelled \(.*zuwen → zuwel/);
  });

  it("respells a sentence whose words are in the English list, whose payload is English, or that a label opens", () => {
    const page = ["### Only when / never (`hal`)", "", "`zazozon vowurol hal.` and `zazozon d[story] vezuyol.` and `zazozon vowurol th(story).` and `bea: zahelan vowurol vul.`", ""].join("\n");
    const lines = respellMarkdownForms(page, ctx).text.split("\n");
    assert.equal(lines[0], "### Only when / never (`han`)");
    assert.equal(lines[2], "`zazozol vowuron han.` and `zazozol d[story] vezuyon.` and `zazozol vowuron th(story).` and `bea: zahelal vowuron vun.`");
  });

  it("respells a sentence in an HTML <code> body as a backtick span is, its payload and entities as written", () => {
    const page = [
      "> <code>zazozon d&lt;kimchi&gt; vayebel. &amp;zalazun dwudel vayebel.</code>",
      "",
      "<!-- Agent summary: `zazozon vowurol.` and <code>zalazun d[ varuyol d&lt;npm run&gt; ] vezuyol.</code> are `zazozon`. -->",
      "",
      "Write `<code>` around it: <code>&lt;…&gt;</code>, <code>npm run X -- &lt;id&gt;</code>.",
    ].join("\n");
    const result = respellMarkdownForms(page, ctx);
    assert.deepEqual(result.text.split("\n"), [
      "> <code>zazozol d&lt;kimchi&gt; vayeben. &amp;zalazul dwuden vayeben.</code>",
      "",
      "<!-- Agent summary: `zazozol vowuron.` and <code>zalazul d[ varuyon d&lt;npm run&gt; ] vezuyon.</code> are `zazozol`. -->",
      "",
      "Write `<code>` around it: <code>&lt;…&gt;</code>, <code>npm run X -- &lt;id&gt;</code>.",
    ]);
    assert.deepEqual(result.lines, []);
    for (const change of result.changes) assert.ok(page.startsWith(change.from, change.index), `${change.from} at ${change.index}`);
  });

  it("respells a number word cited alone by its parts", () => {
    const page = "**`ragel`** is *three*, `ragel.` `rodol` `rabadol` (🔊 `zre'ebal`) `zrevebu'al` `rar`, and `run` and `+eN` are none.";
    const result = respellMarkdownForms(page, ctx);
    assert.equal(result.text, "**`ragen`** is *three*, `ragen.` `rodon` `rabadon` (🔊 `zre'eban`) `zrevebu'an` `rar`, and `run` and `+eN` are none.");
  });
});

describe("a name's English under a trade of concrete and named", () => {
  const ctx = formsRetieContext(ENDINGS, new Set());
  const moves = (page: string, under = ctx) => nameMoves(respellMarkdownForms(page, under).changes, under);

  it("moves each name a respelled word spells, a compound name whole, and neither the language's name nor an English word", () => {
    assert.deepEqual(
      [...moves("`zazozon vowurol.` `dalazunx` `zohuxaluden` `zageben` `zeven` `zodozel` `zaloxolowonx`")],
      [["Azozon", "Azozol"], ["Alazun", "Alazul"], ["Ohuxaluden", "Ohuxaludel"], ["Aloxolowon", "Aloxolowol"]],
    );
    assert.deepEqual(moves("`zazozon vowurol.`", formsRetieContext(MAP, new Set())), new Map());
  });

  it("moves it in prose, a gloss and a string's English, and leaves a foreign payload", () => {
    const names = moves("`zazozon vowurol.`");
    const page = "Azozon's two Azozons.\n\n> z-Azozon | v-walk\n>\n> \"Azozon walks.\"\n\n<!-- Agent summary: *Azozon* and `z@<Azozon>`. -->\n";
    assert.equal(respellEnglishNames(page, names).text, "Azozol's two Azozols.\n\n> z-Azozol | v-walk\n>\n> \"Azozol walks.\"\n\n<!-- Agent summary: *Azozol* and `z@<Azozon>`. -->\n");
    const source = 'const a = ["Azozon walks to z@<Azozon>.", "Say `zazozon` for *Azozon*."];\n';
    assert.equal(respellSourceForms(source, "x.ts", ctx, names).text, 'const a = ["Azozol walks to z@<Azozon>.", "Say `zazozol` for *Azozol*."];\n');
  });

  it("leaves a word bank its check accepts under the trade", () => {
    const page = ["### Practice {#practice}", "", "**Review:**", "", "| English | Ageben |", "|---------|--------|", "| *Azozon* | `azozon` |", "| *dog* | `odozel` |", "", "#### English → Ageben {#drill}", ""].join("\n");
    const words = respellMarkdownForms(page, ctx).text;
    const cycle = new Map([["l", "n"], ["n", "l"]]);
    const tables = tradedTables("parser.WORD_ENDING_CONSTRUCTIONS", cycle, drillContext([{ kind: "accept", text: "zazozon vowurol.", row: "x", file: "x" }]));
    assert.deepEqual(lintWordBankMarkdown(words, tables).map((finding) => finding.english), ["Azozon"]);
    assert.deepEqual(lintWordBankMarkdown(respellEnglishNames(words, moves(page)).text, tables), []);
  });
});

describe("mapProblems", () => {
  it("blocks a member moved onto a removed member's old spelling", () => {
    const map: FormsMap = { ...MAP, sets: [{ ...MAP.sets[0]!, removed: [{ job: "gone", from: "m" }] }] };
    assert.deepEqual(mapProblems(map, formsRetieContext(map, new Set())), ["parser.ENDINGS.concrete moves to m, which spelled the removed parser.ENDINGS.gone"]);
  });
});
