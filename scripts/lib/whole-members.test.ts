/** Tests for scripts/lib/whole-members.ts: a form table member spelled whole that other members spell together. */
// retie: skip
// The tables are made up, and spell their joins of their own letters; the last case takes the tree's join by its jobs.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { memberText } from "../../src/forms/set-jobs.ts";
import { FORM_TABLES } from "../../src/forms/tables.ts";
import { DATA_FORMS } from "../../src/grammar/data-forms.generated.ts";
import type { FormTable } from "../../src/grammar/claim-types.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";
import { joinedOf, spelledBy, tableSources, wholeErrors, type TableSource } from "./whole-members.ts";

const LETTERS: FormTable = { name: "form.letter", members: [{ job: "openVowel", form: "a" }, { job: "lateral", form: "l" }] };
const VOWELS: FormTable = { name: "form.vowel", members: [{ job: "open", same: "form.letter.openVowel" }, { job: "close", form: "u" }] };
const ENDINGS: FormTable = { name: "parser.ENDINGS", members: [{ job: "concrete", form: "l" }] };

/** The errors of `table` beside the three above, its source being `lines` of members. */
function errorsOf(table: FormTable, lines: readonly string[]): string[] {
  const source = (name: string, text: string): [string, TableSource] => [name, { file: `${name}.ts`, text }];
  const others = [LETTERS, VOWELS, ENDINGS];
  return wholeErrors([...others, table], {}, new Map([...others.map((one) => source(one.name, "")), source(table.name, lines.join("\n"))]));
}

describe("a form table member spelled whole", () => {
  it("names the fewest members that spell it together, one that owns its spelling before one that names another's", () => {
    const series: FormTable = { name: "parser.A_SERIES", members: [{ job: "not", same: "form.vowel.close" }, { job: "pair", form: "ua" }] };
    const spelled = spelledBy([series, LETTERS, VOWELS, ENDINGS], {});
    assert.deepEqual(joinedOf("uual", spelled), ["form.vowel.close", "parser.A_SERIES.pair", "parser.ENDINGS.concrete"]);
    assert.equal(joinedOf("ua", spelled)?.length, 2, "a member is no join of itself alone");
    assert.equal(joinedOf("u", spelled), undefined);
    assert.equal(joinedOf("uz", spelled), undefined);
  });

  it("fails a literal that is a join of others, and passes it by its parts or with a reason on its line", () => {
    const literal: FormTable = { name: "parser.TIMES", members: [{ job: "never", form: "al" }] };
    assert.deepEqual(errorsOf(literal, ['    { job: "never", form: "al" },']), [
      "parser.TIMES.never (parser.TIMES.ts): al is spelled whole, and is form.vowel.open + parser.ENDINGS.concrete; state it by its parts, or say on its line why it is no join (// whole: <reason>)",
    ]);
    assert.deepEqual(errorsOf(literal, ['    { job: "never", form: "al" }, // whole: a word of its own']), []);
    const byParts: FormTable = { name: "parser.TIMES", members: [{ job: "never", parts: ["form.vowel.open", "parser.ENDINGS.concrete"] }] };
    assert.deepEqual(errorsOf(byParts, ['    { job: "never", parts: ["form.vowel.open", "parser.ENDINGS.concrete"] },']), []);
  });

  it("fails a mark with no reason, and one on a line that spells no join", () => {
    const literal: FormTable = { name: "parser.TIMES", members: [{ job: "never", form: "al" }, { job: "once", form: "zo" }] };
    assert.deepEqual(errorsOf(literal, ['    { job: "never", form: "al" }, // whole:', '    { job: "once", form: "zo" }, // whole: a word of its own', "    // whole: nothing"]), [
      "parser.TIMES.ts:1: a // whole: mark with no reason",
      "parser.TIMES.ts:2: a // whole: mark on a line that spells no join of other members; drop it",
      "parser.TIMES.ts:3: a // whole: mark on a line that spells no join of other members; drop it",
    ]);
  });

  it("leaves the tree's own tables with no such member, each join spelled by its parts or marked", () => {
    const sources = tableSources(REPO_ROOT);
    assert.deepEqual(wholeErrors(FORM_TABLES, DATA_FORMS, sources), []);
    const never = memberText("parser.TIME_JOINS", "never");
    // A time join written out again, as it stood before its parts, is caught.
    const tables = FORM_TABLES.map((table) => (table.name === "parser.TIME_JOINS" ? { ...table, members: table.members.map((m) => (m.job === "never" ? { job: "never", form: never } : m)) } : table));
    assert.match(wholeErrors(tables, DATA_FORMS, sources).join("\n"), new RegExp(`^parser\\.TIME_JOINS\\.never .*${never} is spelled whole, and is form\\.vowelSeries\\.open \\+ `));
  });
});
