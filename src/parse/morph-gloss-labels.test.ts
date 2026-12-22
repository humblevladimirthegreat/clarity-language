import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "./default-tables.js";
import { hookedJoinHookLabel, hookLabel, joinMarkerLabel, rootSense, xPieces } from "./morph-gloss-labels.js";
import { labelOf, pointerFront, roleFront, UnknownWordError } from "./morph-gloss-tables.js";
import type { LexWord } from "./types.js";
import { hookMembersOfCode } from "./hook-members.js";
import { ROLE } from "./role-jobs.js";
import { asCode, asSpelling } from "../forms/spelling.js";

const tables = loadDefaultTables();
const ROOT = [...tables.published.keys()][0]!;

/** A word the classifier would never build, to feed a label builder a state it was not written for. */
const word = (raw: string, rest: Record<string, unknown>): LexWord => ({ raw, ...rest }) as never;

describe("morph-gloss labels fail loudly on a closed-table miss (code-layout.md#fail-loudly)", () => {
  it("labelOf returns a row and throws on a missing key, never a placeholder", () => {
    assert.equal(labelOf({ a: "one" }, "a", "test"), "one");
    assert.throws(() => labelOf({ a: "one" }, "b", "test"), /no test gloss label for "b"/);
    assert.throws(() => labelOf({ a: "one" }, undefined, "test"), /no test gloss label for undefined/);
    assert.throws(() => labelOf({ a: "one" }, "constructor", "test"), /no test gloss label/);
  });

  it("a hook form no table holds is an unknown word, and a known hook with no row for its job throws", () => {
    assert.throws(() => hookLabel("qqq", { hookJob: "span" }, tables.inventory), UnknownWordError);
    assert.throws(() => hookLabel("al", { hookJob: "span" }, tables.inventory), /no range hook gloss label for "al"/);
    assert.throws(() => hookLabel("oel", { hookJob: "bogus" as never }, tables.inventory), /hook job/);
    assert.throws(() => hookedJoinHookLabel(asSpelling("qqq"), ROLE.subject, tables.inventory), /hooked-join hook/);
  });

  it("a hook glossed alone, with no job, takes a label from whichever table holds it", () => {
    assert.equal(hookLabel("aor", {}, tables.inventory), "with.it");
  });

  it("a role front with an unknown reach or part throws", () => {
    assert.throws(() => roleFront("q", ROLE.subject), /label reach/);
    assert.throws(() => pointerFront("a", undefined), /role part/);
  });

  it("a join word with a series no table holds throws", () => {
    const join = (reading: string, series: string, extra: Record<string, unknown> = {}) =>
      word("x", { reading, pos: "z", ending: "l", family: { kind: "joinMarker", series }, ...extra });
    assert.throws(() => joinMarkerLabel(join("listVerb", "qq"), {}, tables.inventory), /list verb/);
    assert.throws(() => joinMarkerLabel(join("joinRelation", "qq"), {}, tables.inventory), /join-relation/);
    assert.throws(() => joinMarkerLabel(join("standInNamed", "qq"), {}, tables.inventory), /named stand-in/);
    assert.throws(() => joinMarkerLabel(join("standInBack", "qq"), {}, tables.inventory), /stand-in back/);
    assert.throws(() => joinMarkerLabel(join("restrictor", "qq"), {}, tables.inventory), /restrictor/);
    assert.throws(() => joinMarkerLabel(join("join", "qq"), {}, tables.inventory), /no join series gloss label/);
    assert.throws(() => joinMarkerLabel(word("x", { family: { kind: "content", roots: [] } }), {}, tables.inventory), /joinMarkerLabel on a content word/);
  });

  it("an x word with a stance, hook or host no table holds throws", () => {
    const x = (fields: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
      word("x", { pos: "z", ending: "l", family: { kind: "x", leftRoots: [ROOT], ...fields }, ...extra });
    assert.throws(() => xPieces(x({ xFamily: "hookPrefix", rightRoots: [ROOT], hook: "qqq" }), tables), /qqq/);
    assert.throws(() => xPieces(x({ xFamily: "scope" }), tables), /scope reach/);
    assert.throws(() => xPieces(x({ xFamily: "ability", stanceVowel: "q" }, { reading: "ability" }), tables), /ability stance/);
    assert.throws(() => xPieces(x({ xFamily: "sake", stanceVowel: "q" }, { reading: "greeting" }), tables), /greeting stance/);
    assert.throws(() => xPieces(x({ xFamily: "sake", stanceVowel: "q" }, { reading: "sake" }), tables), /sake stance/);
    assert.throws(() => xPieces(x({ xFamily: "sake", leftRoots: [] }, { reading: "sake" }), tables), /no host root/);
    assert.throws(() => xPieces(x({ xFamily: "numeric" }), tables), /no number stem/);
    assert.throws(() => xPieces(x({ xFamily: "holder", leftRoots: ["qqqq"], rightRoots: [ROOT] }), tables), /no holder overlay row/);
    assert.throws(() => xPieces(word("x", { family: { kind: "hook", members: hookMembersOfCode(asCode("oel")) } }), tables), /xPieces on a hook word/);
  });

  it("a root with no lexicon row is an unknown word, and a row with no English throws", () => {
    assert.throws(() => rootSense("qqqq", "concrete", tables), UnknownWordError);
    assert.throws(() => rootSense("qqqq", "named", tables, { citationEtymology: true }), UnknownWordError);
    const row = tables.published.get(ROOT)!;
    const bare = { ...tables, published: new Map([[ROOT, { ...row, concrete: "", abstract: "", posEnglish: { concrete: {}, abstract: {} } }]]) };
    assert.throws(() => rootSense(ROOT, "concrete", bare as never), /has no English/);
  });
});
