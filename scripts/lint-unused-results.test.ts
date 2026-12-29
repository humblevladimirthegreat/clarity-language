import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { unusedResults } from "./lint-unused-results.ts";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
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
    allowImportingTsExtensions: true,
  },
  include: ["src/**/*.ts", "scripts/**/*.ts"],
};

/** The git module as the type change leaves it: `GitResult`, and `Git` kept as its alias. */
const GIT_RUN = `export type GitFailure = "conflict" | "other";
export type GitResult = { ok: true; out: string } | { ok: false; out: string; reason: GitFailure };
export type Git = GitResult;
export function git(cwd: string, ...args: string[]): Git {
  return { ok: true, out: cwd + args.join(" ") };
}
export function gitResult(cwd: string): GitResult {
  return git(cwd);
}
`;

const DEPS = `import type { Git } from "./lib/git-run.ts";
export type Deps = {
  git(cwd: string, ...args: string[]): Git;
  other(cwd: string): Promise<boolean>;
};
`;

/** A temp project with its own tsconfig.json, the git module and `Deps`, plus `files` (path → text). */
function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "lint-unused-results-"));
  made.push(root);
  const all: Record<string, string> = { "tsconfig.json": JSON.stringify(TSCONFIG), "scripts/lib/git-run.ts": GIT_RUN, "scripts/deps.ts": DEPS, ...files };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

/** The findings in `scripts/use.ts` of a project holding `body`, as `line: kind` strings. */
function findings(body: string, extra: Record<string, string> = {}): string[] {
  const head = `import { git, gitResult } from "./lib/git-run.ts";\nimport type { Deps } from "./deps.ts";\n`;
  const root = project({ "scripts/use.ts": head + body, ...extra });
  return unusedResults(root).map((f) => `${f.file}:${f.line}: ${f.message.startsWith("a `void`") ? "void" : f.message.match(/a (git) result/)![1]}`);
}

describe("unusedResults", () => {
  it("finds a discarded git result, through `Git` or `GitResult`, called directly or through `Deps`", () => {
    const body = `export function f(deps: Deps): void {
  git(".", "fetch");
  gitResult(".");
  deps.git(".", "rebase", "--abort");
}
`;
    assert.deepEqual(findings(body), ["scripts/use.ts:4: git", "scripts/use.ts:5: git", "scripts/use.ts:6: git"]);
  });

  it("passes a `void` discard with a comment on the line above, and refuses one without", () => {
    const body = `export async function f(deps: Deps): Promise<void> {
  // The abort only cleans up; the rebase's own failure is what is reported.
  void deps.git(".", "rebase", "--abort");
  /* Best effort: the next fetch gets what this one missed. */
  void git(".", "fetch");
  void git(".", "fetch");
}
`;
    assert.deepEqual(findings(body), ["scripts/use.ts:8: void"]);
  });

  it("passes a result that is assigned, returned or tested", () => {
    const body = `export async function f(deps: Deps): Promise<boolean> {
  const r = git(".", "fetch");
  if (!r.ok) return false;
  return (await deps.other(".")) && deps.git(".", "status").ok;
}
export function g(): ReturnType<typeof git> {
  return git(".", "status");
}
export const h = (deps: Deps) => deps.git(".", "status");
`;
    assert.deepEqual(findings(body), []);
  });

  it("matches the git module's declaration, not the name: a look-alike `Git` elsewhere, or a discard outside scripts/, passes", () => {
    const body = `type Git = { ok: boolean; out: string };
function own(): Git {
  return { ok: true, out: "" };
}
export function f(): void {
  own();
}
`;
    const extra = { "src/other.ts": `import { git } from "../scripts/lib/git-run.ts";\nexport function f(): void {\n  git(".", "fetch");\n}\n` };
    assert.deepEqual(findings(body, extra), []);
  });

  it("prints `file:line: message` and a count, and exits 1 on a finding", () => {
    const root = project({ "scripts/use.ts": `import { git } from "./lib/git-run.ts";\ngit(".", "fetch");\n` });
    const run = spawnSync(process.execPath, ["--import", "tsx", join(repo, "scripts/lint-unused-results.ts"), root], { cwd: repo, encoding: "utf8" });
    assert.equal(run.status, 1, run.stderr);
    assert.match(run.stdout, /^scripts\/use\.ts:2: a git result is thrown away unread/m);
    assert.match(run.stdout, /^1 finding: /m);
  });

  describe("the dropped-promise rule", () => {
    /** The messages in `src/use.ts` holding `body`, as `line: message` strings. */
    const dropped = (body: string): string[] => {
      const root = project({ "src/use.ts": body });
      return unusedResults(root).map((f) => `${f.file}:${f.line}: ${f.message}`);
    };
    const ASYNC = `async function work(): Promise<number> {\n  return 1;\n}\n`;

    it("finds a promise dropped under src/: a call, `.then(onFulfilled)`, `.finally` and a promise-valued expression", () => {
      const body = `${ASYNC}export function f(p: Promise<void> | undefined, ok: boolean): void {
  work();
  work().then((n) => n + 1);
  work().finally(() => undefined);
  ok && work();
  p;
}
`;
      assert.deepEqual(dropped(body), [
        "src/use.ts:5: the promise of work is dropped; await it, return it or write `void ...`",
        "src/use.ts:6: the promise of work().then is dropped; await it, return it or write `void ...`",
        "src/use.ts:7: the promise of work().finally is dropped; await it, return it or write `void ...`",
        "src/use.ts:8: a promise is dropped; await it, return it or write `void ...`",
        "src/use.ts:9: a promise is dropped; await it, return it or write `void ...`",
      ]);
    });

    it("passes a promise awaited, returned, assigned, `void`-ed with no comment, or handled by `.catch` or a two-handler `.then`", () => {
      const body = `${ASYNC}let held: Promise<number> | undefined;
export async function f(): Promise<number> {
  await work();
  held = work();
  void work();
  work().catch(() => undefined);
  work().then(() => undefined, () => undefined).finally(() => undefined);
  work().catch(() => 0).finally(() => undefined);
  const n = work();
  return n;
}
`;
      assert.deepEqual(dropped(body), []);
    });

    it("finds a promise the callee's type does not settle: an optional call, an overload that returns a promise, and a generic function returning its argument", () => {
      const body = `${ASYNC}function load(id: string): void;
function load(id: number): Promise<void>;
function load(id: string | number): void | Promise<void> {
  return typeof id === "number" ? Promise.resolve() : undefined;
}
function same<T>(value: T): T {
  return value;
}
export function f(maybe: (() => Promise<void>) | undefined, held: { run?(): Promise<void> }): void {
  maybe?.();
  held.run?.();
  load(1);
  load("a");
  same(work());
  same(1);
}
`;
      assert.deepEqual(
        dropped(body).map((l) => l.replace(/ is dropped.*/, "")),
        ["src/use.ts:13: the promise of maybe", "src/use.ts:14: the promise of held.run", "src/use.ts:15: the promise of load", "src/use.ts:17: the promise of same"],
      );
    });
  });
});
