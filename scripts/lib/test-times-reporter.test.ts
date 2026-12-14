import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs reporter, with no types
import testTimes from "./test-times-reporter.mjs";

type Event = { type: string; data: { nesting: number; file: string; name: string; details?: { duration_ms: number; type?: string } } };

/** One test event of `file`, at `nesting`, taking `ms`; a suite when `suite`. */
function event(type: "test:pass" | "test:fail", file: string, name: string, nesting: number, ms: number, suite = false): Event {
  return { type, data: { nesting, file: join(process.cwd(), file), name, details: { duration_ms: ms, ...(suite ? { type: "suite" } : {}) } } };
}

/** The reporter's one JSON object for `events`. */
async function report(events: Event[]): Promise<{ files: Record<string, number>; tests: Record<string, number>; failed: string[] }> {
  async function* source() {
    yield* events;
  }
  const out: string[] = [];
  for await (const chunk of testTimes(source())) out.push(chunk);
  const [line, ...more] = out;
  assert.ok(line !== undefined && more.length === 0, "one JSON object");
  return JSON.parse(line);
}

describe("test-times-reporter", () => {
  it("counts and times each file's tests apart when two files' events interleave in one stream", async () => {
    const a = "scripts/a.test.ts";
    const b = "scripts/b.test.ts";
    const times = await report([
      event("test:pass", a, "a one", 1, 10),
      event("test:pass", b, "b one", 1, 20),
      event("test:pass", a, "a two", 1, 30),
      event("test:fail", b, "b two", 1, 40),
      event("test:pass", a, "a suite", 0, 50, true),
      event("test:pass", b, "b three", 0, 60),
      event("test:fail", b, "b suite", 0, 70, true),
      event("test:pass", a, "a three", 0, 80),
    ]);
    const count = (file: string) => Object.keys(times.tests).filter((key) => key.startsWith(`${file} :: `)).length;
    assert.equal(count(a), 3);
    assert.equal(count(b), 3);
    assert.deepEqual(times.tests, {
      [`${a} :: a one`]: 0.01,
      [`${b} :: b one`]: 0.02,
      [`${a} :: a two`]: 0.03,
      [`${b} :: b two`]: 0.04,
      [`${b} :: b three`]: 0.06,
      [`${a} :: a three`]: 0.08,
    });
    assert.deepEqual(times.files, { [a]: 0.13, [b]: 0.13 });
    assert.deepEqual(times.failed, [b]);
  });
});
