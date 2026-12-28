// The runner's code names no npm script of the project it runs: which check, generator or record runs is the settings'
// (`.runner/project.json`, docs/meta/project-settings.md). A command of the runner's own moves with it, so it may be named.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.js";
import { runnerCode } from "./run-queue-reload.ts";

/** The runner's own commands. */
const OWN = new Set(["backlog", "conduct", "fold-run-state", "handoff-check", "launch-driver", "optimization-ledger", "optimize", "outline", "procedure", "run-queue", "run-story", "runner-ui", "token-report"]);

/** What the runner's code reaches and yet names a script of this repo, by path, each with why it may. */
const EXEMPT: Record<string, string> = {
  "scripts/hooks/": "the hooks' texts",
  "scripts/lib/build-output.ts": "this repo's tool; the runner takes `clip` from it",
  "scripts/lib/verify.ts": "this repo's tool, which build-output.ts imports",
  "scripts/lib/test-shard-line.ts": "this repo's tool, which build-output.ts imports",
  "scripts/lint-anchors.ts": "this repo's lint; the runner takes `githubSlug` from it",
  "scripts/lib/models/adapters/openai-compatible.ts": "this repo's model calls",
  "src/": "this repo's modules",
  "scripts/lib/wave-active.ts": "refuses this repo's full runs in a unit worktree, for the scripts that start them",
  "scripts/lib/machine-load-report.ts": "sorts the memory guard's log by the names its jobs have",
  "scripts/lib/agent-decisions.ts": "the header of a tracked file",
};

/** Each npm script that `source` names outside its comments, in a string as a person types it or in a list of arguments. A regular expression that sorts a transcript's commands (token-report-parse.ts) is not read. */
function scriptsNamed(source: string): string[] {
  const code = source.replace(/^\s*(?:\/\/|\/?\*).*$/gm, "");
  const typed = [...code.matchAll(/\bnpm (?:run (?:-s |--silent )?([a-z][a-z:-]*)|(test|ci)\b)/g)].map((m) => m[1] ?? m[2]!);
  const listed = [...code.matchAll(/"npm", (?:"run", (?:"(?:-s|--silent)", )?"([a-z][a-z:-]*)"|"(test|ci)")/g)].map((m) => m[1] ?? m[2]!);
  return [...typed, ...listed];
}

describe("the runner's code", () => {
  const files = runnerCode(REPO_ROOT).filter((file) => /\.(ts|mjs)$/.test(file));
  const foreign = files.flatMap((file) => scriptsNamed(readFileSync(file, "utf8")).filter((name) => !OWN.has(name)).map((name) => ({ path: relative(REPO_ROOT, file), name })));
  const exempt = (path: string): string | undefined => Object.keys(EXEMPT).find((start) => path.startsWith(start));

  it("names no npm script of this repo", () => {
    assert.deepEqual(foreign.filter(({ path }) => exempt(path) === undefined).map(({ path, name }) => `${path}: npm run ${name}`), []);
  });

  it("needs each exemption", () => {
    const used = new Set(foreign.map(({ path }) => exempt(path)));
    assert.deepEqual(Object.keys(EXEMPT).filter((start) => !used.has(start)), []);
  });

  it("is read for both ways to name one", () => {
    assert.deepEqual(scriptsNamed('// npm run lint\nconst a = "run `npm run -s verify -- --x` or npm test"; const b = ["npm", "run", "-s", "build"];'), ["verify", "test", "build"]);
  });
});
