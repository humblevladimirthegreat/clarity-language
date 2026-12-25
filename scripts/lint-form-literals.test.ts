import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { countsByLength, endingFindings, endingSpellings, fileFindings, formLiteralsOutput, grammarFindings, report, spellingMembers, WORD_GRAMMAR } from "./lint-form-literals.ts";
import { defaultFormInventory } from "../src/forms/inventory.js";
import { memberText } from "../src/forms/set-jobs.js";
import { asSetForms } from "../src/forms/spelling.js";
import { ENDING } from "../src/grammar/jobs.generated.js";

const MEMBERS = spellingMembers({ name: "test", sets: { "closed.turn": asSetForms({ question: "yel", statement: "yal" }), "parser.SERIES": asSetForms({ either: "ae", one: "a" }) } });

/** The findings of one file's text, as `line value` (a bare marker as `line bare`). */
function lint(text: string, minLength = 3): string[] {
  return fileFindings("src/parse/x.ts", text, MEMBERS, minLength).map((f) => `${f.line} ${f.marker ?? f.value}`);
}

describe("lint-form-literals", () => {
  it("finds a string literal, a template without substitutions and a literal type that spell a member", () => {
    const text = 'const a = "yel";\nconst b = `yal`;\ntype T = "yel" | "other";\nconst c = "yelp";\n';
    assert.deepEqual(lint(text), ["1 yel", "2 yal", "3 yel"]);
  });

  it("checks no member shorter than the length, and the shorter ones once the length is lowered", () => {
    const text = 'const s = series === "ae" || series === "a";\n';
    assert.deepEqual(lint(text), []);
    assert.deepEqual(lint(text, 2), ["1 ae"]);
    assert.deepEqual(lint(text, 1), ["1 ae", "1 a"]);
  });

  it("passes a line marked `// form: <reason>`, fails a bare marker, and skips module paths", () => {
    const text = 'const ipa = { yel: "yel" }; // form: the IPA table quotes the turn word\nconst q = "yal"; // form:\nimport x from "yel";\n';
    assert.deepEqual(lint(text), ["2 yal", "2 bare"]);
  });

  it("reports each finding with its sets and counts matches by length", () => {
    const findings = fileFindings("src/parse/x.ts", 'f("yel", "ae");\n', MEMBERS, 1);
    const { lines, code } = formLiteralsOutput(findings);
    assert.equal(code, 1);
    assert.match(lines[0]!, /^src\/parse\/x\.ts:1: form-literal: "yel" spells closed\.turn\.question;/);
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

  it("passes a class with another letter, one ending alone, and a line marked with its reason", () => {
    assert.deepEqual(lists("/[bdgvzmnhwylr]+[aeou]x[l]/.test(root);"), []);
    assert.deepEqual(lists("/[lm]r/.test(root); // form: a root's own letters"), []);
    assert.deepEqual(lists("/[lm]r/.test(root); // form:"), ["[lm]"]);
  });

  it("says how to name the endings", () => {
    assert.match(report(endingFindings("src/x.ts", "/[lr]$/.test(form);", spellings))[0]!, /^src\/x\.ts:1: form-literal: `\[lr\]` lists word endings by their letters; name them by job/);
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
