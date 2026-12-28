import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parsePasses, passesAge, passesOverdue, passesWords } from "./check-passes.ts";

const pass = (date: string) => ({ commit: "c", date });

describe("check-passes", () => {
  it("gives the oldest pass's age in whole days, or the checks that never passed, and is overdue past 14 days", () => {
    const on = (today: string, passes: Parameters<typeof passesAge>[0]) => {
      const age = passesAge(passes, today);
      return [age.oldest?.check ?? null, passesWords(age), passesOverdue(age)];
    };
    const all = { a: pass("2026-12-20"), b: pass("2026-12-01"), c: pass("2026-12-20") };
    assert.deepEqual(on("2026-12-10", { b: pass("2026-12-10") }), ["b", "last full pass today", false]);
    assert.deepEqual(on("2026-12-02", { b: pass("2026-12-01") }), ["b", "last full pass 1 day ago", false]);
    assert.deepEqual(on("2026-12-15", all), ["b", "last full pass 14 days ago", false]);
    assert.deepEqual(on("2026-12-16", all), ["b", "last full pass 15 days ago", true]);
    assert.deepEqual(on("2026-12-02", { ...all, d: null, e: null }), ["b", "never passed: d, e", true]);
    assert.deepEqual(on("2026-12-02", { d: null }), [null, "never passed: d", true]);
  });

  it("refuses a file that does not parse, naming it", () => {
    assert.deepEqual(parsePasses('{ "a": { "commit": "c", "date": "2026-12-01" }, "b": null }', "p.json"), { a: pass("2026-12-01"), b: null });
    assert.throws(() => parsePasses("<<<<<<< HEAD\n{}", "p.json"), /^Error: p\.json is not JSON: /);
    for (const text of ["{}", "[]", "null", '"a"']) assert.throws(() => parsePasses(text, "p.json"), { message: "p.json holds no check's pass" });
    for (const one of ['{ "commit": "c" }', '{ "commit": "c", "date": "2026-13-01" }', '{ "date": "2026-12-01" }', '"2026-12-01"']) {
      assert.throws(() => parsePasses(`{ "a": ${one} }`, "p.json"), { message: "p.json gives a neither null nor a pass, which is a commit and a day (YYYY-MM-DD)" });
    }
  });
});
