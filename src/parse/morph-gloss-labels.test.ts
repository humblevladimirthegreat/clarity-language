import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "./default-tables.js";
import { hookedJoinHookLabel, hookLabel, joinMarkerLabel, rootSense, xPieces } from "./morph-gloss-labels.js";
import { labelOf, pointerFront, roleFront, UnknownWordError } from "./morph-gloss-tables.js";
import type { LexWord } from "./types.js";
import { memberJobs, membersOfText, memberText } from "../forms/set-jobs.js";
import { morphGlossLine } from "./morph-gloss.js";
import { unlessRejected } from "./try-parse.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { HOOK_MEMBER_SETS } from "../forms/hook-members.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const ROOT = [...tables.published.keys()][0]!;

/** A word the classifier would never build, to feed a label builder a state it was not written for. */
const word = (raw: string, rest: Record<string, unknown>): LexWord => ({ raw, ...rest }) as never;

/** Where a hook can stand: at the front, after a join or a linker, between two ends, before a landmark, pointing back, and beside another hook. */
const HOOK_PLACES: ((hook: string) => string)[] = [
  (hook) => ab(`${hook} zazozon vowurol.`),
  (hook) => ab(`${hook} blohahal zazozon vowurol.`),
  (hook) => ab(`zazozon vowurol xam ${hook} zalazun vezuvel.`),
  (hook) => ab(`zahelan veruvol. xahom ${hook} zalazun vezuvel.`),
  (hook) => ab(`zazozon ${hook} zalazun vowurol.`),
  (hook) => ab(`zazozon vowurol h_9 ${hook} h_17.`),
  (hook) => ab(`zazozon vowurol ${hook} blohahal.`),
  (hook) => ab(`zazozon vowurol el blohahal ${hook} blowodel.`),
  (hook) => ab(`zazozon vowurol ${hook}.`),
  (hook) => ab(`zazozon vowurol ${hook} al blohahal.`),
  (hook) => ab(`zazozon vowurol el blohahal ${hook} el blezahol.`),
  (hook) => ab(`zazozon vowurol hual ${hook} al blohahal.`),
];

describe("each hook the parser accepts has a gloss (hooks.md)", () => {
  it("glosses every hook in every place the parser takes it, and takes each in some place", () => {
    const unplaced = memberJobs("parser.HOOK_EXTRA_NOUN").filter((job) => {
      const hook = memberText("parser.HOOK_EXTRA_NOUN", job);
      // Strict: a rejected sentence throws its rejection, and a hook with no label throws a GlossLabelError, which fails here.
      return !HOOK_PLACES.map((place) => unlessRejected(() => morphGlossLine(place(hook), tables, { strict: true }))).some((line) => line !== undefined);
    });
    assert.deepEqual(unplaced, []);
  });
});

describe("morph-gloss labels fail loudly on a closed-table miss (code-layout.md#fail-loudly)", () => {
  it("labelOf returns a row and throws on a missing key, never a placeholder", () => {
    assert.equal(labelOf({ a: "one" }, "a", "test"), "one");
    assert.throws(() => labelOf({ a: "one" }, "b", "test"), /no test gloss label for "b"/);
    assert.throws(() => labelOf({ a: "one" }, undefined, "test"), /no test gloss label for undefined/);
    assert.throws(() => labelOf({ a: "one" }, "constructor", "test"), /no test gloss label/);
  });

  it("a hook with no row for its job throws", () => {
    const add = memberText("closed.discourseHook", "add");
    assert.throws(() => hookLabel(membersOfText(HOOK_MEMBER_SETS, add), { hookJob: "span" }), new RegExp(`no range hook gloss label for "${add}"`));
    assert.throws(() => hookLabel(membersOfText(HOOK_MEMBER_SETS, ab("oel")), { hookJob: "bogus" as never }), /hook job/);
    assert.throws(() => hookedJoinHookLabel(undefined, ROLE.subject), /hooked-join hook/);
  });

  it("a hook glossed alone, with no job, takes a label from whichever table holds it", () => {
    assert.equal(hookLabel(membersOfText(HOOK_MEMBER_SETS, ab("aor")), {}), "with.it");
  });

  it("a role front with an unknown reach or part throws", () => {
    assert.throws(() => roleFront("q" as never, ROLE.subject), /label reach/);
    assert.throws(() => pointerFront("open", undefined), /role part/);
  });

  it("a join word with a series no table holds throws", () => {
    const join = (reading: string, series: string, extra: Record<string, unknown> = {}) =>
      word("x", { reading, pos: "z", ending: ENDING.concrete, family: { kind: "joinMarker", series }, ...extra });
    assert.throws(() => joinMarkerLabel(join("listVerb", "qq"), {}), /list verb/);
    assert.throws(() => joinMarkerLabel(join("joinRelation", "qq"), {}), /join-relation/);
    assert.throws(() => joinMarkerLabel(join("standInNamed", "qq"), {}), /named stand-in/);
    assert.throws(() => joinMarkerLabel(join("standInBack", "qq"), {}), /stand-in back/);
    assert.throws(() => joinMarkerLabel(join("restrictor", "qq"), {}), /restrictor/);
    assert.throws(() => joinMarkerLabel(join("join", "qq"), {}), /no join series gloss label/);
    assert.throws(() => joinMarkerLabel(word("x", { family: { kind: "content", roots: [] } }), {}), /joinMarkerLabel on a content word/);
  });

  it("an x word with a stance, hook or host no table holds throws", () => {
    const x = (fields: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
      word("x", { pos: "z", ending: ENDING.concrete, family: { kind: "x", leftRoots: [ROOT], ...fields }, ...extra });
    assert.throws(() => xPieces(x({ xFamily: "hookPrefix", rightRoots: [ROOT], hook: "qqq" }), tables), /qqq/);
    assert.throws(() => xPieces(x({ xFamily: "scope" }), tables), /scope reach/);
    assert.throws(() => xPieces(x({ xFamily: "ability", stanceVowel: "q" }, { reading: "ability" }), tables), /ability stance/);
    assert.throws(() => xPieces(x({ xFamily: "sake", stanceVowel: "q" }, { reading: "greeting" }), tables), /greeting stance/);
    assert.throws(() => xPieces(x({ xFamily: "sake", stanceVowel: "q" }, { reading: "sake" }), tables), /sake stance/);
    assert.throws(() => xPieces(x({ xFamily: "sake", leftRoots: [] }, { reading: "sake" }), tables), /no host root/);
    assert.throws(() => xPieces(x({ xFamily: "numeric" }), tables), /no number stem/);
    assert.throws(() => xPieces(x({ xFamily: "holder", leftRoots: ["qqqq"], rightRoots: [ROOT] }), tables), /no holder overlay row/);
    assert.throws(() => xPieces(word("x", { family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, ab("oel")) } }), tables), /xPieces on a hook word/);
  });

  it("a root with no lexicon row is an unknown word, and a row with no English throws", () => {
    assert.throws(() => rootSense("qqqq", "concrete", tables), UnknownWordError);
    assert.throws(() => rootSense("qqqq", "named", tables, { citationEtymology: true }), UnknownWordError);
    const row = tables.published.get(ROOT)!;
    const bare = { ...tables, published: new Map([[ROOT, { ...row, concrete: "", abstract: "", posEnglish: { concrete: {}, abstract: {} } }]]) };
    assert.throws(() => rootSense(ROOT, "concrete", bare as never), /has no English/);
  });
});
