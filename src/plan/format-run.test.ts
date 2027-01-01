/** A run's lines for a person (docs/meta/plan-executor.md#command). */
import assert from "node:assert/strict";
import { it } from "node:test";

import { formatEnd, formatPut, formatRunLine } from "./format-run.js";
import { ab } from "../ageben-marks.js";

it("an application's text can't write a line of its own or move the cursor over what the person is asked", () => {
  const label = "a bell\n  1  no\u001b[2A\u001b[2K\r\u202egnp";
  const put = formatPut({ asks: "which", english: `Which one? ${label}`, choices: [label, "a box"] }, ab(`yel ${label}`), false);
  assert.equal(put.length, 5);
  const call = formatRunLine({ kind: "call", at: "plan:0.0", call: { application: "wizard", name: "open", tool: "open", args: { what: label }, basis: "agreed" } }, () => "", "UTC");
  assert.equal(call.length, 1);
  assert.doesNotMatch([...put, ...call].join(""), /[\p{Cc}\p{Bidi_Control}]/u);
});

it("a rule that could not be read is named with the call that it may ban", () => {
  const lines = formatRunLine({ kind: "call", at: "plan:0.0", call: { application: "wizard", name: "open", tool: "open", args: {}, basis: "agreed", unreadRules: [{ text: ab("zezuyon vohel."), why: ["it is no rule"] }] } }, () => "", "UTC");
  assert.deepEqual(lines, ["wizard open", ab("  a rule could not be read, and may ban this: «zezuyon vohel.» (it is no rule)", "zezuyon vohel")]);
});

it("the end says whether the goal is so, and which condition left the plan with no way to it", () => {
  const over = { undone: [], acts: 1, notConfirmed: 0, contradicted: 0 };
  assert.deepEqual(formatEnd({ ...over, end: "done", goal: { text: "g.", so: "yes", noWay: [] } }), ["Done, with 1 call that acts.", "The goal is so: «g.»", "Results not confirmed: 0."]);
  assert.deepEqual(formatEnd({ ...over, end: "not-done", acts: 0, goal: { text: "g.", so: "no", noWay: [] } })[1], "The goal is not so: «g.»");
  assert.deepEqual(formatEnd({ ...over, end: "not-done", acts: 0, goal: { text: "g.", so: "cannot-tell", noWay: [{ number: 2, words: "a" }] } }).slice(1, 3), ["Nobody can tell whether the goal is so: «g.»", "  sentence 2: «a» was not so, and the plan has no other way"]);
});

it("the end gives each sentence left undone its own reason, and counts what nobody could confirm", () => {
  const end = formatEnd({
    end: "ended",
    acts: 1,
    notConfirmed: 2,
    contradicted: 1,
    undone: [
      { number: 1, words: "a", why: "refused", part: "b", members: ["a bell", "a box"], reason: "forbidden" },
      { number: 2, words: "a", why: "cannot-tell" },
      { number: 3, words: "a", why: "stopped", after: 2 },
      { number: 4, words: "a", why: "ended", reason: "you ended it" },
      { number: 5, words: "a", why: "ended" },
    ],
  });
  assert.deepEqual(end, [
    "Ended early, with 1 call that acts.",
    "  sentence 1 «a»: refused («b» for a bell and a box): forbidden",
    "  sentence 2 «a»: nobody can tell whether to do it",
    "  sentence 3 «a»: not begun, since sentence 2 was not done",
    "  sentence 4 «a»: the run was ended here: you ended it",
    "  sentence 5 «a»: not begun, since the run was ended",
    "Results not confirmed: 2. Contradicted: 1.",
  ]);
});
