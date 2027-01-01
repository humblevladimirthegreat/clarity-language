/** Tests for src/forms/retie.ts: whole words respelled by parse, fragments by their tags, source literals. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { lintWordBankMarkdown } from "../lint/word-bank-docs.js";
import { respellPageEndings } from "./bare-endings.js";
import { drillContext, tradedTables } from "./drill.js";
import type { FormsMap } from "./map.js";
import { type FormsRetieLine, formsRetieContext, listOldNameLabels, mapProblems, nameMoves, followNamesInPage, respellMarkdownForms, respellWords, writtenNameMoves } from "./retie.js";
import { respellSourceForms } from "./retie-source.js";
import { memberText } from "./set-jobs.js";
import { written } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";

const [CONCRETE, ABSTRACT, NAMED, RESUME] = [onEnding("", ENDING.concrete), onEnding("", ENDING.abstract), onEnding("", ENDING.named), onEnding("", ENDING.resume)];

type Spell = (text: string) => string;
/** A text as the tree spells it, before a test's map moves anything. */
const before: Spell = (text) => written(text);
/** A text as it reads after `MAP`, and one as it reads after `ENDINGS`. */
const afterMap: Spell = (text) => written(text, ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "abstract"]);
const afterEndings: Spell = (text) => written(text, ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"]);
/** `text` with each backtick span spelled by `spell`, and the English around the spans as it is. */
const inSpans = (text: string, spell: Spell): string => text.replace(/`([^`]+)`/g, (_, code: string) => `\`${spell(code)}\``);

// The concrete and abstract endings trade places.
const MAP: FormsMap = {
  rev: "HEAD",
  commit: "0".repeat(40),
  sets: [
    {
      set: "parser.ENDINGS",
      madeOf: { kind: "slot", slot: "ending" },
      moved: [
        { job: "concrete", from: CONCRETE, to: ABSTRACT },
        { job: "abstract", from: ABSTRACT, to: CONCRETE },
      ],
      added: [],
      removed: [{ job: "gone", from: NAMED }],
    },
  ],
};
const CTX = formsRetieContext(MAP, new Set(["the"]));

// `concrete` and `named` of the word endings trade places.
const ENDINGS: FormsMap = {
  rev: "HEAD",
  commit: "0".repeat(40),
  sets: [
    {
      set: "parser.WORD_ENDING_CONSTRUCTIONS",
      madeOf: { kind: "slot", slot: "ending" },
      moved: [
        { job: "concrete", from: CONCRETE, to: NAMED },
        { job: "named", from: NAMED, to: CONCRETE },
      ],
      added: [],
      removed: [],
    },
  ],
};

const PAGE = [
  `# The ending \`-${CONCRETE}\`{data-form=parser.ENDINGS.concrete} {#ending}`,
  "",
  `<!-- Agent summary: \`-${CONCRETE}\`{data-form=parser.ENDINGS.concrete} names a concrete thing. -->`,
  "",
  `In prose, \`-${ABSTRACT}\`{data-form=parser.ENDINGS.abstract} and \`${before("vawalal")}\` and \`-${CONCRETE}\`, and \`-${CONCRETE}\`{data-form=none} as a sound.`,
  "",
  "| Ending | Job |",
  "|--------|-----|",
  `| \`-${CONCRETE}\`{data-form=parser.ENDINGS.concrete} | concrete |`,
  `| \`-${RESUME}\`{data-form=parser.ENDINGS.concrete} | stale |`,
  "",
].join("\n");

describe("respellMarkdownForms", () => {
  const result = respellMarkdownForms(PAGE, CTX);
  const lines = result.text.split("\n");

  it("respells a tagged fragment in a heading, an agent summary, prose and a table cell, and a word by parse", () => {
    assert.equal(lines[0], `# The ending \`-${ABSTRACT}\`{data-form=parser.ENDINGS.concrete} {#ending}`);
    assert.equal(lines[2], `<!-- Agent summary: \`-${ABSTRACT}\`{data-form=parser.ENDINGS.concrete} names a concrete thing. -->`);
    assert.equal(lines[4], `In prose, \`-${CONCRETE}\`{data-form=parser.ENDINGS.abstract} and \`${afterMap("vawalam")}\` and \`-${CONCRETE}\`, and \`-${CONCRETE}\`{data-form=none} as a sound.`);
    assert.equal(lines[8], `| \`-${ABSTRACT}\`{data-form=parser.ENDINGS.concrete} | concrete |`);
  });

  it("leaves an untagged fragment and a stale tag as written, each with its line", () => {
    assert.equal(lines[9], `| \`-${RESUME}\`{data-form=parser.ENDINGS.concrete} | stale |`);
    assert.deepEqual(
      result.lines.map((line) => [line.level, line.text]),
      [
        ["review", `-${CONCRETE}`],
        ["warning", `-${RESUME}`],
      ],
    );
    assert.match(result.lines[0]!.detail, new RegExp(`untagged fragment spells a moved member \\(parser\\.ENDINGS\\.concrete ${CONCRETE} → ${ABSTRACT}\\)`));
  });
});
describe("respellMarkdownForms on sequence tags", () => {
  const [JOINER, EXTRA_NOUN] = [memberText("form.roleLetter", "joiner"), memberText("form.roleLetter", "extraNoun")];
  const SEQUENCES = [
    `Moved parts: \`-${CONCRETE}${ABSTRACT}\`{data-form=parser.ENDINGS.concrete+parser.ENDINGS.abstract}, \`-${CONCRETE}${JOINER}\`{data-form=parser.ENDINGS.concrete+form.roleLetter.joiner}, \`-${CONCRETE}th\`{data-form=parser.ENDINGS.concrete+'th'}.`,
    `None moved: \`${EXTRA_NOUN}l-\`{data-form=form.roleLetter.extraNoun+'l'}.`,
    `Stale and removed: \`-${RESUME}x\`{data-form=parser.ENDINGS.concrete+'x'}, \`-${NAMED}x\`{data-form=parser.ENDINGS.gone+'x'}.`,
  ];
  const result = respellMarkdownForms(SEQUENCES.join("\n"), CTX);
  const lines = result.text.split("\n");

  it("respells each member part, a moved one or one the map leaves, and keeps each literal part", () => {
    assert.equal(lines[0], `Moved parts: \`-${ABSTRACT}${CONCRETE}\`{data-form=parser.ENDINGS.concrete+parser.ENDINGS.abstract}, \`-${ABSTRACT}${JOINER}\`{data-form=parser.ENDINGS.concrete+form.roleLetter.joiner}, \`-${ABSTRACT}th\`{data-form=parser.ENDINGS.concrete+'th'}.`);
    assert.equal(lines[1], SEQUENCES[1]);
  });

  it("leaves a sequence whose parts joined spell other letters, or one with a removed part, as written with its line", () => {
    assert.equal(lines[2], SEQUENCES[2]);
    assert.deepEqual(
      result.lines.map((line) => [line.level, line.text, line.detail]),
      [
        ["warning", `-${RESUME}x`, `tagged parser.ENDINGS.concrete+'x', spelled ${CONCRETE}x before the move, but the span spells ${RESUME}x; left as written`],
        ["review", `-${NAMED}x`, "tagged parser.ENDINGS.gone+'x', whose part parser.ENDINGS.gone the tree removed; left as written"],
      ],
    );
  });

  it("respells a sequence whose written parts spell the span's hyphens, the span as written their joined spelling", () => {
    const [minus, down] = [memberText("form.writtenMarker", "minus"), memberText("form.writtenExponent", "exponentDown")];
    // `o-` spells no member: the exponent moves to a spelling of its own.
    const exponent: FormsMap = { ...MAP, sets: [{ set: "form.writtenExponent", madeOf: { kind: "none" }, moved: [{ job: "exponentDown", from: down, to: "o-" }], added: [], removed: [] }] };
    const page = (spelled: string) => `Just short is \`${minus}${spelled}\`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}.`;
    const out = respellMarkdownForms(page(down), formsRetieContext(exponent, new Set()));
    assert.equal(out.text, page("o-"));
    assert.deepEqual(out.lines, []);
  });
});
describe("respellSourceForms", () => {
  it("respells a sentence literal and a one-word literal, in a test by their marks and out of one", () => {
    const plain = (word: string, sentence: string) => `const a = "${word}";\nconst b = "${sentence}";\n`;
    const marked = (word: string, sentence: string) => `const a = ab("${word}");\nconst b = ab("${sentence}");\n`;
    for (const [file, source] of [["x.ts", plain], ["x.test.ts", marked]] as const) {
      assert.equal(respellSourceForms(source(before("vawalal"), before("zazawan vawalal.")), file, CTX).text, source(afterMap("vawalam"), afterMap("zazawan vawalam.")), file);
    }
  });

  it("respells a claim's frames around their gap, and the forms its quote names", () => {
    const claim = (spell: Spell, topic: string, hook: string, noun: string, verb: string, form: string) =>
      [
        `  { cite: { anchor: "topic.md#topic", quote: "It takes any hook, as in \`${spell(`${topic} ${hook} blazozon`)}\`." }, worksIn: "${spell(`${noun} … ${verb}.`)}", soWorksIn: "${spell(`${topic} … zalen ${verb}.`)}", fill: [{ kind: "hook" }] },`,
        `  { cite: { anchor: "topic.md#topic", quote: "It ends a clause." }, works: "${spell(`… ${form}.`)}", fill: [{ roles: ["subject"] }] },`,
      ].join("\n");
    const { text } = respellSourceForms(claim(before, "xodozel", "al", "zodozel", "vezuvel", "vowurol"), "src/grammar/topic.ts", CTX);
    assert.equal(text, claim(afterMap, "xodozem", "am", "zodozem", "vezuvem", "vowurom"));
  });

  it("respells the closed words of a truth rule's pattern around its gaps", () => {
    const rules = (spell: Spell, ...says: string[]) => `truth: [${says.map((text) => `{ says: "${spell(text)}", truth: { does: "P", who: "A" } }`).join(", ")}],\n`;
    const { text } = respellSourceForms(rules(before, "{A} {B} zal {P}.", "{A} {P} vul.", "zual {K} {P}. ul {A}."), "src/grammar/joins/lists.ts", CTX);
    assert.equal(text, rules(afterMap, "{A} {B} zam {P}.", "{A} {P} vum.", "zuam {K} {P}. um {A}."));
  });

  it("respells a summary sentence a grammar file owns, tagged fragments included, as the page's summary line", () => {
    const says = (text: string) => `agentText: [{ anchor: "p.md#x", says: ${JSON.stringify(text)} }],\n`;
    const line = (text: string) => `<!-- Agent summary: ${text} -->\n`;
    const summary = (concrete: string, abstract: string, sentence: string) => `Ends in \`-${concrete}\`{data-form=parser.ENDINGS.concrete}, never \`-${abstract}\`{data-form=parser.ENDINGS.abstract}: \`${sentence}\` = "a claim".`;
    const text = summary(CONCRETE, ABSTRACT, before("zazawan vawalal."));
    const expected = summary(ABSTRACT, CONCRETE, afterMap("zazawan vawalam."));
    assert.equal(respellSourceForms(says(text), "src/grammar/x.ts", CTX).text, says(expected));
    assert.equal(respellMarkdownForms(line(text), CTX).text, line(expected));
  });
});

describe("respellWords", () => {
  it("spells a resume as its antecedent is spelled, as the drill's text is", () => {
    const moved = [{ job: "however", from: memberText("closed.linker", "however"), to: memberText("closed.linker", "onTheContrary") }];
    const linker: FormsMap = { ...MAP, sets: [{ set: "closed.linker", madeOf: { kind: "words" }, moved, added: [], removed: [] }] };
    const text = before("zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.");
    assert.equal(respellWords(text, formsRetieContext(linker, new Set())), before("zalazun veruvol. xugohul zazozon vehohel. xugohur zahelan vowurol."));
  });
});

describe("respellMarkdownForms on a trade of concrete and named", () => {
  const ctx = formsRetieContext(ENDINGS, new Set(["run", "story", "cloud", "ceiling", "id", before("hal"), "bea"]));

  it("respells a hook compound at its cited ending and its hook's", () => {
    const page = inSpans("`owurolul` *leave*: `zazozon dezahol vowurolul.` and `zazozon dabowum vowuroluel.` and `zalazun guoxowurolul.`", before);
    assert.equal(respellMarkdownForms(page, ctx).text, inSpans("`owuronun` *leave*: `zazozol dezahon vowuronun.` and `zazozol dabowum vowuronuen.` and `zalazul guoxowuronun.`", afterEndings));
  });

  it("leaves a command and English as written, in a heading, in prose, in a fence and in a string", () => {
    // English that holds a word spelled as a hook on the named ending (*on*), which the trade would move.
    const english = `the story goes ${memberText("parser.HOOK_EXTRA_NOUN", "forNamed")} at run`;
    const commands = ["npm run run-story -- <id> --cloud [--ceiling N]", "npm run retie-docs -- --forms MAP --write", "run NAME FILE…", "npm run X", english, "global", "then", "ageben"];
    const page = ["### 2. Launch: `npm run run-story -- <id> --cloud [--ceiling N]` {#launch}", "", ...commands.map((text) => `Run \`${text}\`.`), "", "```sh", "npm run forms -- --map REV", "```", ""].join("\n");
    const result = respellMarkdownForms(page, ctx);
    assert.equal(result.text, page);
    // A tool's word is nothing to read; any other word that would move is listed.
    assert.deepEqual(result.lines.map((line) => [line.level, line.text]), [["review", english]]);
    const source = `const usage = ${JSON.stringify("Next: `npm run forms -- --map REV`, then `npm run build`.")};\n`;
    assert.deepEqual(respellSourceForms(source, "x.ts", ctx), { text: source, changes: [], lines: [], witnesses: new Map() });
  });

  it("respells what a page quotes in “ ” and the hint and IPA of a word it moves, and leaves English", () => {
    const [old, next] = [before("azozon"), afterEndings("azozol")];
    const page = (word: string): string => [`*Azun dislikes the name “${word}.”* The word “then” stays, and so does *ice-cold*.`, "", `\`${word}\` = *a-zo-zo${word.at(-1)}*`, ""].join("\n");
    const { text, lines } = respellMarkdownForms(page(old), ctx);
    assert.equal(text, page(next));
    assert.deepEqual(lines, []);
  });

  it("moves a hint whose word the page does not spell, and lists a bare ending with the plural and one after a payload or a gloss label", () => {
    const [concrete, named] = (["concrete", "named"] as const).map((job) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", job));
    const page = (ending: string | undefined): string => `Speech: the left ending starts the hook's syllable (*o-wu-ro-${ending}u${ending}*).\n`;
    assert.equal(respellMarkdownForms(page(concrete), ctx).text, page(named));
    const stray = [`-${named}x`, `z<Sam>${named} vowurom.`, `PoS<…>${named}`, `z-ugobo(speaker)-${named}`, `z-speaker-${named}`];
    const text = [...stray, `-${named}y`, "z<Sam>", "z-Sam", "z-speaker"].map((span) => `A \`${span}\`.\n`).join("\n");
    const result = respellMarkdownForms(text, ctx);
    assert.equal(result.text, text);
    assert.deepEqual(result.lines.map((line) => line.text), stray);
  });

  it("moves a bare ending that is a link's text or a part of it, and leaves one of English", () => {
    const [concrete, named] = (["concrete", "named"] as const).map((job) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", job));
    const page = (ending: string | undefined): string => `Another one ([-${ending}](/pronouns#a-new-one)), [Resume with -${ending}](/pronouns#resume-r), [pro-${concrete}](/x), -${concrete} alone.\n`;
    const changes: { from: string; to: string; index: number }[] = [];
    const lines: FormsRetieLine[] = [];
    assert.equal(respellPageEndings(page(concrete), ctx, changes, lines), page(named));
    assert.deepEqual(changes.map(({ from, index }) => page(concrete).slice(index, index + from.length)), [`-${concrete}`, `-${concrete}`]);
    assert.deepEqual(lines.map(({ text, index }) => [text, index]), [[`-${concrete}`, page(concrete).indexOf(" alone") - 2]]);
  });

  it("moves a bare ending in a heading and in bold, its id and code spans left, and an elided word in bold", () => {
    const [concrete, named] = (["concrete", "named"] as const).map((job) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", job));
    const page = (one: string | undefined, other: string | undefined): string =>
      `### A new one (-${one}) {#a-new-${concrete}}\n\nChoose **-${one}** (new), **contact -${one} / -m / -${other}**, or **-${one}x**. \`-${concrete}\`{data-form=none} and **pro-${concrete}** stay.\n<!-- **-${concrete}** -->\n`;
    const lines: FormsRetieLine[] = [];
    assert.equal(respellPageEndings(page(concrete, named), ctx, [], lines), page(named, concrete));
    assert.deepEqual(lines, []);
    const inCode = (ending: string | undefined): string => `Never tag \`(**-${ending}**)\`, nor \`-${concrete}\`{data-form=none}.\n`;
    assert.equal(respellPageEndings(inCode(concrete), ctx, [], lines), inCode(named));
    const option = `Count them with wc -${concrete} first.\n`;
    assert.equal(respellPageEndings(option, ctx, [], lines), option);
    assert.deepEqual(lines, []);
    const elided = (ending: string | undefined): string => `Here **…u${ending}** denies the box.\n`;
    assert.equal(respellMarkdownForms(elided(concrete), ctx).text, elided(named));
  });

  it("lists a syllable named alone, an Ageben word in emphasised English, and a wrong form once", () => {
    const old = before("azozon");
    const syllable = `*zo${old.at(-1)}*`;
    const wrong = `zragexua${memberText("parser.WORD_ENDING_CONSTRUCTIONS", "concrete")}`;
    const page = [`\`${old}\` ends in ${syllable}.`, "", `It prints *told by ${old}*. \`${wrong}\` has no reading, nor \`${wrong}\`.`, ""].join("\n");
    const { text, lines } = respellMarkdownForms(page, ctx);
    assert.equal(text, page.replace(`\`${old}\``, `\`${afterEndings("azozol")}\``));
    assert.deepEqual(lines.map((line) => line.text).sort(), [old, syllable, wrong].sort());
  });

  it("lists a word in emphasis after bold on its line, and none between two emphases", () => {
    const old = before("alazun");
    const page = `- **An open ending names what it waits on:** such as *by hearsay from ${old}*, so the two know. ${old} is *not marked*.\n`;
    const { text, lines } = respellMarkdownForms(page, ctx);
    assert.equal(text, page);
    assert.deepEqual(lines.map((line) => [line.text, line.index]), [[old, page.indexOf(old)]]);
  });

  it("lists a resume of a hook compound that no earlier word of its text spells", () => {
    const verb = before("vowurolal");
    const resume = verb.slice(0, -CONCRETE.length) + RESUME;
    assert.deepEqual(respellMarkdownForms(`\`${before("zazozon")} ${resume}.\``, ctx).lines.map((line) => line.text), [resume]);
    assert.deepEqual(respellMarkdownForms(`\`${before("zazozon")} ${verb}. ${before("zalazun")} ${resume}.\``, ctx).lines, []);
  });

  it("lists an Ageben word a command holds, and leaves it", () => {
    const page = `\`node scripts/reading.mjs solve FILE '${before("yel zuwen vowurol.")}'\``;
    const result = respellMarkdownForms(page, ctx);
    assert.equal(result.text, page);
    assert.match(result.lines[0]!.detail, new RegExp(`^a command, or English; not respelled \\(.*${before("zuwen")} → ${afterEndings("zuwel")}`));
  });

  it("respells a sentence whose words are in the English list, whose payload is English, or that a label opens", () => {
    const page = ["### Only when / never (`hal`)", "", "`zazozon vowurol hal.` and `zazozon d[story] vezuyol.` and `zazozon vowurol th(story).` and `bea: zahelan vowurol vul.`", ""].map((line) => inSpans(line, before)).join("\n");
    const lines = respellMarkdownForms(page, ctx).text.split("\n");
    assert.equal(lines[0], inSpans("### Only when / never (`han`)", afterEndings));
    assert.equal(lines[2], inSpans("`zazozol vowuron han.` and `zazozol d[story] vezuyon.` and `zazozol vowuron th(story).` and `bea: zahelal vowuron vun.`", afterEndings));
  });

  it("respells a sentence in an HTML <code> body as a backtick span is, its payload and entities as written", () => {
    const pageOf = (spell: Spell, name: string, verb: string, amp: string, walks: string, d: string, inner: string, outer: string) =>
      [
        `> <code>${spell(name)} d&lt;kimchi&gt; ${spell(verb)} &amp;${spell(amp)}</code>`,
        "",
        `<!-- Agent summary: \`${spell(walks)}\` and <code>${spell(d)} d[ ${spell(inner)} d&lt;npm run&gt; ] ${spell(outer)}</code> are \`${spell(name)}\`. -->`,
        "",
        "Write `<code>` around it: <code>&lt;…&gt;</code>, <code>npm run X -- &lt;id&gt;</code>.",
      ].join("\n");
    const page = pageOf(before, "zazozon", "vayebel.", "zalazun dwudel vayebel.", "zazozon vowurol.", "zalazun", "varuyol", "vezuyol.");
    const result = respellMarkdownForms(page, ctx);
    assert.equal(result.text, pageOf(afterEndings, "zazozol", "vayeben.", "zalazul dwuden vayeben.", "zazozol vowuron.", "zalazul", "varuyon", "vezuyon."));
    assert.deepEqual(result.lines, []);
    for (const change of result.changes) assert.ok(page.startsWith(change.from, change.index), `${change.from} at ${change.index}`);
  });

  it("respells a number word cited alone by its parts", () => {
    const page = (ending: string) => `**\`rage${ending}\`** is *three*, \`rage${ending}.\` \`rodo${ending}\` \`rabado${ending}\` (🔊 \`zre'eba${ending}\`) \`zrevebu'a${ending}\` \`ra${RESUME}\`, and \`run\` and \`+eN\` are none.`;
    assert.equal(respellMarkdownForms(page(CONCRETE), ctx).text, page(NAMED));
  });
});

describe("a name's English under a trade of concrete and named", () => {
  const ctx = formsRetieContext(ENDINGS, new Set());
  const moves = (page: string, under = ctx) => nameMoves(respellMarkdownForms(page, under).changes, under);
  /** One name's English before the trade and after it. */
  const [NAME, MOVED] = [before("Azozon"), afterEndings("Azozol")];

  it("moves each name a respelled word spells, a compound name whole, and neither the language's name nor an English word", () => {
    // `zageben` and `zeven` stay as they are on any tree: the names nameMoves leaves are kept by their letters (NOT_NAMES).
    const page = `${inSpans("`zazozon vowurol.` `dalazunx` `zohuxaluden`", before)} \`zageben\` \`zeven\` ${inSpans("`zodozel` `zaloxolowonx`", before)}`;
    const compounds = [["Alazun", "Alazul"], ["Ohuxaluden", "Ohuxaludel"], ["Aloxolowon", "Aloxolowol"]] as const;
    assert.deepEqual([...moves(page)], [[NAME, MOVED], ...compounds.map(([from, to]) => [before(from), afterEndings(to)])]);
    assert.deepEqual(moves(inSpans("`zazozon vowurol.`", before), formsRetieContext(MAP, new Set())), new Map());
  });

  it("moves it in prose, a gloss and a string's English, and leaves a foreign payload", () => {
    const names = moves(inSpans("`zazozon vowurol.`", before));
    const page = (name: string) => `${name}'s two ${name}s.\n\n> z-${name} | v-walk\n>\n> "${name} walks."\n\n<!-- Agent summary: *${name}* and \`z@<${NAME}>\`. -->\n`;
    assert.equal(followNamesInPage(page(NAME), names).text, page(MOVED));
    const source = (name: string, word: string) => `const a = ["${name} walks to z@<${NAME}>.", "Say \`${word}\` for *${name}*."];\n`;
    assert.equal(respellSourceForms(source(NAME, before("zazozon")), "x.ts", ctx, names).text, source(MOVED, afterEndings("zazozol")));
  });

  it("moves a name that only English writes on a root, shouted or plural too, and no payload, unknown root, English name or the language's own", () => {
    const text = (name: string) => `${name} walks. Two ${name}s, ${name.toUpperCase()}.`;
    const roots = new Set(["azozo", "onure", "owe", "agebe", "ohelebora"]);
    // `Ageben` keeps its letters on any tree, so it is no name on the traded one either.
    const owen = `Owe${NAMED}`;
    const english = `${text(NAME)} ${owen} and Ageben see z<${before("Onuren")}> and ${before("Alazun")}.`;
    const names = writtenNameMoves(english, formsRetieContext(ENDINGS, new Set([owen.toLowerCase()])), roots);
    assert.deepEqual([...names], [[NAME, MOVED]]);
    assert.equal(followNamesInPage(text(NAME), names).text, text(MOVED));
    assert.deepEqual(writtenNameMoves(english, formsRetieContext(MAP, new Set()), roots), new Map());
  });

  it("moves it in any code span and in a table cell, a resumed label alone too, and lists a label whose name no page spells", () => {
    const names = moves(inSpans("`zazozon vowurol.`", before));
    const page = (name: string) => `A resume is \`z-←${name}\`, a call \`y-${name}\`, in English \`*${name}*\`.\n\n| Ageben | Morph |\n|---|---|\n| \`x\` | \`z-${name} \\| v-walk\` |\n\n\`d<${NAME}>\`\n`;
    assert.equal(followNamesInPage(page(NAME), names).text, page(MOVED));
    const labels = `\`z-${MOVED}\` and \`b-${before("Onuren")}-x-${MOVED}\`, \`z-Ageben\`, e-Mail`;
    assert.deepEqual(listOldNameLabels(labels, ctx).map((line) => [line.level, line.text]), [["review", `${before("Onuren")}-x-${MOVED}`]]);
  });

  it("leaves a word bank its check accepts under the trade", () => {
    const page = ["### Practice {#practice}", "", "**Review:**", "", "| English | Ageben |", "|---------|--------|", `| *${NAME}* | \`${before("azozon")}\` |`, `| *dog* | \`${before("odozel")}\` |`, "", "#### English → Ageben {#drill}", ""].join("\n");
    const words = respellMarkdownForms(page, ctx).text;
    const cycle = new Map([[CONCRETE, NAMED], [NAMED, CONCRETE]]);
    const tables = tradedTables("parser.WORD_ENDING_CONSTRUCTIONS", cycle, drillContext([{ kind: "accept", text: before("zazozon vowurol."), row: "x", file: "x" }]));
    assert.deepEqual(lintWordBankMarkdown(words, tables).map((finding) => finding.english), [NAME]);
    assert.deepEqual(lintWordBankMarkdown(followNamesInPage(words, moves(page)).text, tables), []);
  });
});
describe("mapProblems", () => {
  it("blocks a member moved onto a removed member's old spelling", () => {
    const map: FormsMap = { ...MAP, sets: [{ ...MAP.sets[0]!, removed: [{ job: "gone", from: ABSTRACT }] }] };
    assert.deepEqual(mapProblems(map, formsRetieContext(map, new Set())), [`parser.ENDINGS.concrete moves to ${ABSTRACT}, which spelled the removed parser.ENDINGS.gone`]);
  });
});
