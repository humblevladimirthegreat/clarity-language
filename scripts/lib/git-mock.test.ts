import assert from "node:assert/strict";
import { test } from "node:test";

import { gitCalls, gitFail, mockGit } from "./git-mock.ts";

test("mockGit answers by the longest whole-word key, and records each command", () => {
  const git = mockGit({ "rev-parse": "short", "rev-parse HEAD": "abc\n", status: gitFail("busy", "busy"), log: (args) => args.at(-1)! });
  assert.deepEqual(git("/r", "rev-parse", "HEAD", "--verify"), { ok: true, out: "abc\n" });
  assert.deepEqual(git("/r", "rev-parse", "HEADS"), { ok: true, out: "short" });
  assert.deepEqual(git("/r", "status"), { ok: false, out: "busy", reason: "busy" });
  assert.deepEqual(git("/r", "log", "main"), { ok: true, out: "main" });
  assert.deepEqual(gitCalls(git), ["rev-parse HEAD --verify", "rev-parse HEADS", "status", "log main"]);
});

test("mockGit throws on a command it has no answer for, unless a fallback answers", () => {
  assert.throws(() => mockGit({ status: "" })("/r", "push", "origin"), /no answer for git push origin \(in \/r\)/);
  assert.deepEqual(mockGit({}, "")("/r", "push"), { ok: true, out: "" });
});
