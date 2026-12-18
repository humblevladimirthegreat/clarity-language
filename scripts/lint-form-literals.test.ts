import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { countsByLength, fileFindings, formLiteralsOutput, spellingMembers } from "./lint-form-literals.ts";

const MEMBERS = spellingMembers({ name: "test", sets: { "closed.turn": { question: "yel", statement: "yal" }, "parser.SERIES": { either: "ae", one: "a" } } });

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
