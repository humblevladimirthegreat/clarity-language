import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { baselineText, compare, countsOf, fallbacks, lowered, WRITE_BASELINE, type Counts, type Rule } from "./lint-fallbacks.ts";

const made: string[] = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});

const TSCONFIG = {
  compilerOptions: {
    target: "ES2022",
    module: "NodeNext",
    moduleResolution: "NodeNext",
    lib: ["ES2022"],
    types: [],
    noEmit: true,
    strict: true,
    noUncheckedIndexedAccess: true,
    allowImportingTsExtensions: true,
  },
  include: ["src/**/*.ts", "scripts/**/*.ts"],
};

const ASSERT = `export function assertNever(value: never): never {
  throw new Error(String(value));
}
declare global {
  var process: { exit(code?: number): never; exitCode?: number };
}
`;

/** The findings of a temp project holding `files` (path → text) beside `src/assert.ts`, as `line rule` per file. */
function lint(files: Record<string, string>): string[] {
  const root = mkdtempSync(join(tmpdir(), "lint-fallbacks-"));
  made.push(root);
  const all: Record<string, string> = { "tsconfig.json": JSON.stringify(TSCONFIG), "src/assert.ts": ASSERT, "scripts/keep.ts": "export {};\n", ...files };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return fallbacks(root, ["tsconfig.json"], ["scripts"]).map((f) => `${f.file}:${f.line} ${f.rule}`);
}

describe("lint-fallbacks: catch-all", () => {
  it("finds a catch that neither rethrows nor narrows, and passes one that does", () => {
    const text = `class Rejected extends Error {}
export function a(run: () => number): number | undefined {
  try {
    return run();
  } catch {
    return undefined;
  }
}
export function b(run: () => number): number | undefined {
  try {
    return run();
  } catch (error) {
    if (error instanceof Rejected) return undefined;
    throw error;
  }
}
export function c(run: () => number): number {
  try {
    return run();
  } catch (error) {
    process.exit(1);
  }
}
export function d(run: () => number): number {
  try {
    return run();
  } catch (error) {
    const later = () => { throw error; };
    void later;
    return 0;
  }
}
`;
    assert.deepEqual(lint({ "src/a.ts": text }), ["src/a.ts:5 catch-all", "src/a.ts:27 catch-all"]);
  });

  it("passes a catch whose call returns never", () => {
    const text = `function fail(error: unknown): never {
  throw error;
}
export function a(run: () => number): number {
  try {
    return run();
  } catch (error) {
    fail(error);
  }
}
`;
    assert.deepEqual(lint({ "src/a.ts": text }), []);
  });
});

describe("lint-fallbacks: hook-exit-zero", () => {
  const hook = `try {
  run();
} catch {
  process.exit(0);
}
`;
  it("finds a hook's catch that exits 0, and only under scripts/hooks/", () => {
    assert.deepEqual(lint({ "scripts/hooks/guard.mjs": hook, "scripts/other.mjs": hook }), [
      "scripts/hooks/guard.mjs:3 catch-all",
      "scripts/hooks/guard.mjs:4 hook-exit-zero",
      "scripts/other.mjs:3 catch-all",
    ]);
  });
});

describe("lint-fallbacks: switch-default", () => {
  it("finds a default over a closed union that gives a value, and passes assertNever, a throw and an open type", () => {
    const text = `import { assertNever } from "./assert.ts";
type Kind = "a" | "b" | "c";
export function one(k: Kind): number {
  switch (k) {
    case "a": return 1;
    default: return 0;
  }
}
export function two(k: Kind): number {
  switch (k) {
    case "a": case "b": case "c": return 1;
    default: return assertNever(k);
  }
}
export function three(k: Kind): number {
  switch (k) {
    case "a": return 1;
    default: throw new Error(k);
  }
}
export function four(k: string): number {
  switch (k) {
    case "a": return 1;
    default: return 0;
  }
}
export function five(k: Kind): number {
  let n = 0;
  switch (k) {
    case "a": n = 1; break;
    default: n = 2;
  }
  return n;
}
`;
    assert.deepEqual(lint({ "src/a.ts": text }), ["src/a.ts:6 switch-default", "src/a.ts:31 switch-default"]);
  });
});

describe("lint-fallbacks: literal-default", () => {
  it("finds a literal default on a constant table or a closed key, and passes optional entries, open tables and accumulators", () => {
    const text = `type Vowel = "a" | "e";
const NAMES: Record<string, string> = { a: "one" };
const MAP = new Map([["a", 1]]);
export function one(v: string): string {
  return NAMES[v] ?? "?";
}
export function two(table: Record<Vowel, { name: string }>, v: Vowel): string {
  return table[v]?.name ?? "";
}
export function three(counts: Partial<Record<Vowel, number>>, v: Vowel): number {
  return counts[v] ?? 0;
}
export function four(text: string): string {
  return /x(y)/.exec(text)?.[1] ?? "";
}
export function five(k: string): number {
  return (MAP.get(k) ?? 0) + 1;
}
export function six(k: string): number {
  return MAP.get(k) ?? 0;
}
export function seven(env: Record<string, string>): string {
  return env["HOME"] || "/";
}
`;
    assert.deepEqual(lint({ "src/a.ts": text }), ["src/a.ts:5 literal-default", "src/a.ts:8 literal-default", "src/a.ts:20 literal-default"]);
  });
});

describe("lint-fallbacks: the marker", () => {
  it("passes a hit marked with a reason, on its line or the line above, and finds a marker with no reason", () => {
    const text = `export function a(run: () => void): void {
  try {
    run();
  } catch { // fallback: best-effort cleanup
  }
  try {
    run();
    // fallback: a stale lock is already gone
  } catch {
  }
  try {
    run();
  } catch { // fallback:
  }
}
`;
    assert.deepEqual(lint({ "src/a.ts": text }), ["src/a.ts:13 catch-all", "src/a.ts:13 bare-marker"]);
  });
});

describe("lint-fallbacks: the baseline", () => {
  const finding = (file: string, line: number, rule: Rule) => ({ file, line, rule, message: "m" });
  const baseline: Counts = { "src/a.ts": { "catch-all": 2 }, "src/b.ts": { "switch-default": 1 } };

  it("passes counts equal to the baseline", () => {
    const findings = [finding("src/a.ts", 1, "catch-all"), finding("src/a.ts", 9, "catch-all"), finding("src/b.ts", 4, "switch-default")];
    assert.deepEqual(compare(findings, baseline), []);
  });

  it("fails a count that rises, naming the file, the rule, each hit and the rewrite command", () => {
    const findings = [finding("src/a.ts", 1, "catch-all"), finding("src/a.ts", 9, "catch-all"), finding("src/a.ts", 12, "catch-all"), finding("src/b.ts", 4, "switch-default")];
    const lines = compare(findings, baseline);
    assert.equal(lines.length, 4);
    assert.match(lines[0]!, /^src\/a\.ts: catch-all: 3 hits, baseline 2; .*npm run lint:fallbacks -- --write-baseline/);
    assert.deepEqual(lines.slice(1), ["  src/a.ts:1: catch-all: m", "  src/a.ts:9: catch-all: m", "  src/a.ts:12: catch-all: m"]);
  });

  it("fails a count that falls, and a file with no hits left, until the baseline is lowered", () => {
    const findings = [finding("src/a.ts", 1, "catch-all")];
    assert.deepEqual(compare(findings, baseline), [
      `src/a.ts: catch-all: 1 hits, baseline 2; lower the baseline with \`${WRITE_BASELINE}\``,
      `src/b.ts: switch-default: 0 hits, baseline 1; lower the baseline with \`${WRITE_BASELINE}\``,
    ]);
    const next = lowered(baseline, countsOf(findings));
    assert.deepEqual(compare(findings, next), []);
    assert.equal(baselineText(next), `${JSON.stringify({ "src/a.ts": { "catch-all": 1 } }, null, 2)}\n`);
  });

  it("never raises an entry or adds one when lowering", () => {
    const findings = [finding("src/a.ts", 1, "catch-all"), finding("src/a.ts", 2, "catch-all"), finding("src/a.ts", 3, "catch-all"), finding("src/c.ts", 1, "literal-default")];
    assert.deepEqual(lowered(baseline, countsOf(findings)), { "src/a.ts": { "catch-all": 2 }, "src/b.ts": { "switch-default": 0 } });
  });
});
