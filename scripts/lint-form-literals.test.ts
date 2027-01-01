import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { countsByLength, endingFindings, endingLists, endingSpellings, fileFindings, formLiteralsOutput, grammarFindings, isRead, patternWordFindings, patternWords, report, spellingMembers, WORD_GRAMMAR } from "./lint-form-literals.ts";
import { defaultFormInventory } from "../src/forms/inventory.js";
import { memberText } from "../src/forms/set-jobs.js";
import { asSetForms } from "../src/forms/spelling.js";
import { onEnding } from "../src/forms/word-endings.js";
import { ENDING } from "../src/grammar/jobs.generated.js";
import { ab } from "../src/ageben-marks.js";

const MEMBERS = spellingMembers({ name: "test", sets: { "closed.turn": asSetForms({ question: ab("yel"), statement: ab("yal") }), "parser.SERIES": asSetForms({ either: "ae", one: "a" }) } });

/** The findings of one file's text, as `line value` (a bare marker as `line bare`). */
function lint(text: string, minLength = 3): string[] {
  return fileFindings("src/parse/x.ts", text, MEMBERS, minLength).map((f) => `${f.line} ${f.marker ?? f.value}`);
}

describe("lint-form-literals", () => {
  it("finds a string literal, a template without substitutions and a literal type that spell a member", () => {
    const text = ab('const a = "yel";\nconst b = `yal`;\ntype T = "yel" | "other";\nconst c = "yelp";\n', "yel");
    assert.deepEqual(lint(text), [ab("1 yel"), ab("2 yal"), ab("3 yel")]);
  });

  it("checks no member shorter than the length, and the shorter ones once the length is lowered", () => {
    const text = 'const s = series === "ae" || series === "a";\n';
    assert.deepEqual(lint(text), []);
    assert.deepEqual(lint(text, 2), ["1 ae"]);
    assert.deepEqual(lint(text, 1), ["1 ae", "1 a"]);
  });

  it("passes a line marked `// form: <reason>`, fails a bare marker, and skips module paths", () => {
    const text = ab('const ipa = { yel: "yel" }; // form: the IPA table quotes the turn word\nconst q = "yal"; // form:\nimport x from "yel";\n', "yel", "yal");
    assert.deepEqual(lint(text), [ab("2 yal"), "2 bare"]);
  });

  it("reports each finding with its sets and counts matches by length", () => {
    const findings = fileFindings("src/parse/x.ts", ab('f("yel", "ae");\n', "yel"), MEMBERS, 1);
    const { lines, code } = formLiteralsOutput(findings);
    assert.equal(code, 1);
    assert.match(lines[0]!, ab(/^src\/parse\/x\.ts:1: form-literal: "yel" spells closed\.turn\.question;/, "yel"));
    assert.deepEqual(countsByLength(findings), ["length 2: 1 literals in 1 files", "length 3: 1 literals in 1 files"]);
    assert.deepEqual(formLiteralsOutput([]), { lines: ["OK: no engine literal spells a closed form."], code: 0 });
  });
});

describe("lint-form-literals on a list of word endings", () => {
  const spellings = endingSpellings(defaultFormInventory());
  /** The findings of one line of code, as the list each names. */
  const lists = (code: string): string[] => endingFindings("src/x.ts", code, spellings).map((f) => f.value);

  it("finds a class or a group of ending letters in a regular expression", () => {
    assert.deepEqual(lists("/[lr]$/.test(form);"), ["[lr]"]);
    assert.deepEqual(lists("/^[aeiou][lmr]$/.exec(form);"), ["[lmr]"]);
    const group = `(?:${[ENDING.nameInstance, ENDING.concrete].map((job) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", job)).join("|")})`;
    assert.deepEqual(lists(`/[aeou]${group}x?$/.test(form);`), [group]);
    assert.deepEqual(lists("/[a-z]{2,}[nlrx]$/.test(form);"), ["[nlrx]"]);
  });

  it("reads the text given to RegExp, and no other text", () => {
    assert.deepEqual(lists("new RegExp(`^${front}[aeiou]+[lmr]$`);"), ["[lmr]"]);
    assert.deepEqual(lists('RegExp("[lr]$");'), ["[lr]"]);
    assert.deepEqual(lists('const help = "an ending, [lr]";'), []);
  });

  it("passes a class with another letter, and a line marked with its reason", () => {
    assert.deepEqual(lists("/[bdgvzmnhwylr]+[aeou]x[l]/.test(root);"), []);
    assert.deepEqual(lists("/[lm]r/.test(root); // form: a root's own letters"), []);
    assert.deepEqual(lists("/[lm]r/.test(root); // form:"), ["[lm]"]);
  });

  it("finds one ending alone that a pattern wants at the end, and passes one after a letter, an escape or a class's range", () => {
    const [instance, concrete] = [ENDING.nameInstance, ENDING.concrete].map((job) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", job));
    assert.deepEqual(lists(`/${instance}$/.test(text);`), [`${instance}$`]);
    assert.deepEqual(lists(`/x.*${instance}$/.test(text);`), [`${instance}$`]);
    assert.deepEqual(lists(`/^z.*${concrete}(?=x?$)/.test(text);`), [`${concrete}(?=x?$`]);
    assert.deepEqual(lists("/\\.jsonl$/.test(file) || /done\\n$/.test(out) || /[^a-z]$/.test(text) || /(barStandIn)$/.test(name);"), []);
  });

  it("finds an ending that `endsWith` looks for, in a test too, and passes any other text", () => {
    const [concrete, instance] = [ENDING.concrete, ENDING.nameInstance].map((job) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", job));
    const code = `words.find((w) => w.endsWith("${concrete}"));`;
    assert.deepEqual([lists(code), endingFindings("src/x.test.ts", code, spellings).map((f) => f.value)], [[concrete], [concrete]]);
    assert.deepEqual(lists(`word?.endsWith('${instance}x');`), [`${instance}x`]);
    assert.deepEqual(lists(`word.endsWith("x") || word.endsWith("ing") || word.endsWith("") || word.startsWith("${concrete}") || word.endsWith(onEnding("", ENDING.concrete));`), []);
    assert.deepEqual(lists(`file.endsWith("${concrete}"); // form: a file's own suffix`), []);
  });

  it("says how to name the endings", () => {
    assert.match(report(endingFindings("src/x.ts", "/[lr]$/.test(form);", spellings))[0]!, /^src\/x\.ts:1: form-literal: `\[lr\]` names word endings by their letters; name them by job/);
  });
});

describe("lint-form-literals on a closed word in a pattern", () => {
  const members = spellingMembers(defaultFormInventory());
  const words = (code: string): string[] => patternWordFindings("src/truth-check/x.ts", code, members).map((f) => `${f.line} ${f.value}`);
  // A denial, a stand-in and a hinge, each by its jobs, so the patterns spell closed words whatever the tree spells them.
  const letter = (job: "joiner" | "verb" | "stance"): string => memberText("form.roleLetter", job);
  const not = onEnding(`${letter("joiner")}${memberText("parser.JOIN_SERIES", "not")}`, ENDING.concrete);
  const isFalse = onEnding(`${letter("verb")}${memberText("parser.JOIN_SERIES", "rankLess")}`, ENDING.standInNamed);
  const because = `${letter("stance")}${memberText("overlay.clauseHinge", "because")}`;

  it("finds each closed word of a regular expression, a literal's or the text given to RegExp, an overlay's sense form too", () => {
    assert.deepEqual(words(`const DENIES = / (?:${not}|${isFalse}) /;\nconst BECAUSE = new RegExp(" ${because} ");`), [`1 ${not}`, `1 ${isFalse}`, `2 ${because}`]);
  });

  it("passes a root's word, English, an escape, any other string, and a line marked with its reason", () => {
    assert.deepEqual(words(`/ ${onEnding("azozo", ENDING.named)} /; / the /; /\\b${not.slice(0, 2)}/; const a = "${not}"; \nconst b = / ${not} /; // form: a message's own text`), []);
  });

  it("finds none in the tree, and says how to write the word", () => {
    assert.deepEqual(patternWords(process.cwd(), members), []);
    assert.match(report(patternWordFindings("src/truth-check/x.ts", `const NOT = / ${not} /;`, members))[0]!, /a pattern spells the closed word .*; write it by its jobs/);
  });
});

describe("lint-form-literals on an ending written after a root", () => {
  const spellings = endingSpellings(defaultFormInventory());
  const at = (code: string, file = "src/x.ts"): string[] => endingFindings(file, code, spellings).map((f) => `${f.line} ${f.value}`);
  /** A template literal of `parts` around a hole that holds `expr`. */
  const template = (expr: string, after: string, before = ""): string => `const word = \`${before}\${${expr}}${after}\`;`;
  const [concrete, named, plural] = [memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete), memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named), memberText("form.pluralMark", "plural")];

  it("finds an ending, and one in the plural, after a root, a stem, a form or a name", () => {
    assert.deepEqual(at(template("root", named)), [`1 ${named}`]);
    assert.deepEqual(at(template("root.form", concrete)), [`1 ${concrete}`]);
    assert.deepEqual(at(template("oldRoot", concrete, "z")), [`1 ${concrete}`]);
    assert.deepEqual(at(template("DEFAULT_SELF_ROOT", named)), [`1 ${named}`]);
    assert.deepEqual(at(template("rootOf(emoji)!", `${named})`)), [`1 ${named}`]);
    assert.deepEqual(at(template("name", `${named} ${"${act}"}.`)), [`1 ${named}`]);
    assert.deepEqual(at(template("stem", `${concrete}${plural}`)), [`1 ${concrete}${plural}`]);
  });

  it("passes a unit, an English plural, a word that only begins so, and a line marked with its reason", () => {
    assert.deepEqual(at("const t = `${min}m ${x}k ${n}s ${name}s ${hours}h`;"), []);
    assert.deepEqual(at(template("root", `${named}ew`)), []);
    assert.deepEqual(at(template("root", `-${named}`)), []);
    assert.deepEqual(at(`${template("root", named)} // form: the name keeps its letter`), []);
  });

  it("counts a hole of any name in a test, and reads the tests but those that hold both spellings of a trade", () => {
    assert.deepEqual(at(template("CLOSED.swan", named), "src/x.ts"), []);
    assert.deepEqual(at(template("CLOSED.swan", named), "src/x.test.ts"), [`1 ${named}`]);
    const root = mkdtempSync(join(tmpdir(), "form-literals-"));
    for (const file of ["src/a.ts", "src/a.test.ts", "src/forms/b.test.ts", "scripts/lib/retie-forms.test.ts"]) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), template("root", named));
    }
    assert.deepEqual(endingLists(root, defaultFormInventory(), ["src", "scripts"]).map((f) => f.file).sort(), ["src/a.test.ts", "src/a.ts"]);
    rmSync(root, { recursive: true });
  });

  it("reads the script and the template of a Vue component, by the file's own lines", () => {
    const vue = `<template>\n  <i :title="\`\${root}${named}\`" />\n</template>\n<script setup lang="ts">\n${template("root", named)}\n</script>\n`;
    assert.deepEqual(at(vue, "docs/x.vue"), [`2 ${named}`, `5 ${named}`]);
  });

  it("finds one in a Vue template's bound attribute over several lines, after a `{{ root }}` and in a gap, and none in its text, a comment or a style", () => {
    const vue = (body: string): string => `<script setup lang="ts">\nconst a = 1\n</script>\n\n<template>\n${body}\n</template>\n\n<style>\n.name { color: red; }\n</style>\n`;
    assert.deepEqual(at(vue(`  <i\n    v-if="a"\n    :title="ban(row) ?? \`Use \${row.root}${named} as my name\`"\n    @click="use(row)"\n  >{{ row.root }}</i>`), "docs/x.vue"), [`8 ${named}`]);
    assert.deepEqual(at(vue(`  <b>{{ row.root }}${named}</b>`), "docs/x.vue"), [`6 ${named}`]);
    assert.deepEqual(at(vue(`  <b>{{ row.root }}{{ row.named ? '${named}' : '${concrete}' }}</b>`), "docs/x.vue"), [`6 ${named} / ${concrete}`]);
    assert.deepEqual(at(vue(`  <!-- {{ root }}${named} -->\n  <b title="root${named}">{{ min }}m {{ root }} ${named}</b>`), "docs/x.vue"), []);
  });

  it("finds an ending that a gap chooses, and passes a gap that chooses anything else", () => {
    assert.deepEqual(at(template(`e.name ?? e.root}\${e.name ? '${named}' : '${concrete}'`, "")), [`1 ${named} / ${concrete}`]);
    assert.deepEqual(at(template(`word}\${isPlural ? "${concrete}${plural}" : ""`, "")), [`1 ${concrete}${plural}`]);
    assert.deepEqual(at(template('n === 1 ? "" : "s"', "")), []);
    assert.deepEqual(at(template(`isNamed ? "${named}" : other`, "")), []);
  });

  it("leaves out the temp bundle that a site build running beside it writes in `.vitepress`", () => {
    assert.deepEqual(["config.ts", "config.ts.timestamp-1798486053800-e05e89408fddc.mjs", "NameChip.vue"].filter((file) => isRead(file)), ["config.ts", "NameChip.vue"]);
  });

  it("says how to write the ending", () => {
    assert.match(report(endingFindings("src/x.ts", template("root", named), spellings))[0]!, /after or in a `\$\{…\}` writes a word ending by its letters; write it by job \(`onEnding`/);
  });
});

describe("lint-form-literals on the word grammar", () => {
  const grammar = readFileSync(join(import.meta.dirname, "..", WORD_GRAMMAR), "utf8");
  /** The findings of the grammar with `from` replaced by `to`, as `line marker`. */
  const lintGrammar = (from: string, to: string): string[] => {
    assert.ok(grammar.includes(from), from);
    return grammarFindings("w.peggy", grammar.replace(from, to)).map((f) => `${f.marker} ${f.value}`);
  };
  const payload = 'ForeignPayload\n  = chars:$( (!">" .)* ) { return chars; }';

  it("finds nothing in the tree's grammar", () => {
    assert.deepEqual(grammarFindings(WORD_GRAMMAR, grammar), []);
  });

  it("finds a letter written in a rule outside a generated block, unless its line gives a reason", () => {
    assert.deepEqual(lintGrammar(payload, 'ForeignPayload\n  = "x" { return true; }'), ['letter = "x" { return true; }']);
    assert.deepEqual(lintGrammar(payload, "ForeignPayload\n  = [wx] { return true; }"), ["letter = [wx] { return true; }"]);
    assert.deepEqual(lintGrammar(payload, 'ForeignPayload\n  = "x" { return true; } // form: a test'), []);
    assert.deepEqual(lintGrammar(payload, 'ForeignPayload\n  = "x" { return true; } // form:'), ['letter = "x" { return true; } // form:', "bare "]);
  });

  it("finds a generated block that differs from what the form tables write, and says how to write it", () => {
    const findings = grammarFindings("w.peggy", grammar.replace('  / "w" { return "w"; }', '  / "w" { return "v"; }'));
    assert.deepEqual(findings.map((f) => f.marker), ["stale"]);
    assert.match(report(findings)[0]!, /the generated block \w+ is stale; Fix: npm run grammar-sets -- --write/);
  });

  it("finds the shape rules stale when they differ from what the shape rows write", () => {
    const findings = grammarFindings("w.peggy", grammar.replace("body:RoleCompound\n", "body:RolePointer\n"));
    assert.deepEqual(findings.map((f) => `${f.marker} ${f.value}`), ["stale shapes"]);
  });
});
