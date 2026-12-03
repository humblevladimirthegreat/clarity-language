/**
 * The grammar rows the parser enforces through enforce-rows.ts: each row's `accept` witnesses parse, and each `reject`
 * witness fails with the row's rejection id (or the one the witness names).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "../grammar/index.js";
import { createClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { enforceAt, enforceScope, SITED_POSITIONS, SITED_SCOPES, slotMatches } from "./enforce-rows.js";
import { parse } from "./index.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);

/** The rows the parser reads: the `word` rows by id (enforce-word.ts), the others by their `at` or their partner's `scope`. */
const PARSER_ROWS = ["holderHost", "holderSeamW", "holderTwice", "hookDiscourseStack", "hook.an", "hook.on", "hook.en", "hook.un", "hook.aon", "hook.aen", "hookBeforeJoin", "sameRoleSides"];

const rows = GRAMMAR_FILES.flatMap((file) => file.constructions ?? []);

function rejectionOf(text: string): string | undefined {
  try {
    parse(text, tables);
    return undefined;
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
  }
}

describe("enforce-rows: the rows' witnesses", () => {
  for (const id of PARSER_ROWS) {
    const row = rows.find((r) => r.id === id);
    // The -n hook rows (`hook.an`, …) share one rejection id.
    const rejection = id.startsWith("hook.") ? "discourseHookCall" : id;
    it(`${id}: the row exists, with its rejection`, () => assert.equal(row?.rejection, rejection));
    if (!row) continue;
    for (const text of row.accept) it(`${id} accepts ${text}`, () => assert.equal(rejectionOf(text), undefined));
    for (const reject of row.reject) {
      const text = typeof reject === "string" ? reject : reject.text;
      const expected = typeof reject === "string" ? row.rejection : reject.rejection;
      it(`${id} rejects ${text}`, () => assert.equal(rejectionOf(text), expected));
    }
  }
});

describe("enforce-rows: slotMatches", () => {
  it("reads a hook's vowels as its root and its last letter as its ending", () => {
    const word = { raw: "aor", pos: undefined, ending: "r", family: { kind: "hook", form: "aor" } } as never;
    assert.equal(slotMatches({ root: "ao", endings: ["r"] }, word), true);
    assert.equal(slotMatches({ root: "ao", endings: ["l"] }, word), false);
    assert.equal(slotMatches({ root: "oe" }, word), false);
    assert.equal(slotMatches({}, word), true);
  });
});

/** What a dispatcher call raises: the rejection id, or nothing. */
function raised(run: () => void): string | undefined {
  try {
    run();
    return undefined;
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
  }
}

describe("enforce-rows: the dispatcher", () => {
  const hook = (form: string) => ({ raw: form, pos: undefined, ending: form.at(-1), family: { kind: "hook", form } }) as never;

  it("every parser row that is no word row says where it runs, at a position or over a scope the parser has a site for", () => {
    for (const id of PARSER_ROWS) {
      const row = rows.find((r) => r.id === id)!;
      if (row.shape === "word") continue;
      const sited = (row.at ?? []).some((p) => SITED_POSITIONS.includes(p)) || (row.partner?.scope !== undefined && SITED_SCOPES.includes(row.partner.scope));
      assert.equal(sited, true, id);
    }
  });

  it("runs a row at the positions its at names, and nowhere else", () => {
    for (const position of ["leftEdge", "afterJoin", "afterLinker"] as const) {
      assert.equal(raised(() => enforceAt(position, { word: hook("an"), job: "discourse" }, tables)), "discourseHookCall", position);
      assert.equal(raised(() => enforceAt(position, { word: hook("uel"), job: "discourse" }, tables)), "hookDiscourseStack", position);
      assert.equal(raised(() => enforceAt(position, { word: hook("al"), job: "discourse" }, tables)), undefined, position);
    }
    assert.equal(raised(() => enforceAt("beforeJoin", { word: hook("an"), job: "discourse" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("clauseEnd", { word: hook("al"), job: "clause" }, tables)), undefined);
  });

  it("a position is a site only: the slot's job picks the hook", () => {
    // `an bazozon zalazun vezuvel.`: a hook with a noun after it is an extra noun, in an opening place too.
    assert.equal(raised(() => enforceAt("afterJoin", { word: hook("an"), job: "extraNoun" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("beforeJoin", { word: hook("al"), job: "clause" }, tables)), "hookBeforeJoin");
    // `zazozon vowurol xam al xam zalazun vezuvel.`: a member that is only a discourse hook.
    assert.equal(raised(() => enforceAt("beforeJoin", { word: hook("al"), job: "discourse" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("beforeJoin", { word: hook("aor"), job: "clause" }, tables)), undefined);
  });

  it("a partner row at a position reads the word before, and its predicate picks the word", () => {
    const sameRole = { raw: "abam", pos: undefined, ending: "m", reading: "sameRole", family: { kind: "content", roots: ["aba"] } } as never;
    assert.equal(raised(() => enforceAt("leftEdge", { word: sameRole, job: "discourse" }, tables)), "sameRoleSides");
    assert.equal(raised(() => enforceAt("afterJoin", { word: sameRole, job: "clause" }, tables)), undefined);
    assert.equal(raised(() => enforceAt("leftEdge", { word: sameRole, job: "discourse", before: hook("al") }, tables)), undefined);
  });

  it("runs a row over the scope its partner reads", () => {
    const holder = (raw: string) => ({ raw, pos: "th", family: { kind: "x", xFamily: "holder" } }) as never;
    const stance = { raw: "thomam", pos: "th", family: { kind: "content", roots: ["oma"] } } as never;
    assert.equal(raised(() => enforceScope("clause", [holder("theyomazozon"), holder("thebamalazun")], tables)), "holderTwice");
    assert.equal(raised(() => enforceScope("clause", [holder("theyomazozon"), stance], tables)), undefined);
    assert.equal(raised(() => enforceScope("mainClause", [holder("theyomazozon"), holder("thebamalazun")], tables)), undefined);
  });

  it("reads a hook's job only when the site gives one", () => {
    assert.equal(slotMatches({ root: "a", job: ["discourse"] }, hook("an"), "discourse"), true);
    assert.equal(slotMatches({ root: "a", job: ["discourse"] }, hook("an"), "clause"), false);
    assert.equal(slotMatches({ root: "a", job: ["discourse"] }, hook("an")), false);
  });
});
