import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { COMMAND_OWNERS, commandPlaces } from "./lib/command-readers.ts";
import { commandReaders, commandReadersOutput } from "./lint-command-readers.ts";

const root = mkdtempSync(join(tmpdir(), "lint-command-readers-"));
after(() => rmSync(root, { recursive: true, force: true }));

const FILES: Record<string, string> = {
  "tsconfig.json": JSON.stringify({ compilerOptions: { target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2022"], types: [], strict: true, allowImportingTsExtensions: true } }),
  "scripts/lib/git-run.ts": `export type GitResult = { ok: boolean; out: string };
export declare function git(cwd: string, ...args: string[]): GitResult;
`,
  "scripts/lib/git-status.ts": `import { git } from "./git-run.ts";
export const treeIsClean = (cwd: string, ...more: string[]): boolean => git(cwd, "status", "--porcelain", ...more).out === "";
`,
  "scripts/direct.ts": 'import { git } from "./lib/git-run.ts";\nexport const dirty = git(".", "status", "--short").out !== "";\n',
  "scripts/wrapped.ts": `import { git } from "./lib/git-run.ts";
const ask = (...args: string[]): string => git(".", ...args).out;
export const dirty = ask("status") !== "";
`,
  "scripts/fine.ts": 'import { treeIsClean } from "./lib/git-status.ts";\nexport const clean = treeIsClean(".", "--untracked-files=no");\n',
};
for (const [path, text] of Object.entries(FILES)) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

describe("lint command readers", () => {
  const places = commandPlaces(root);
  const owners = { "git status": COMMAND_OWNERS["git status"]! };

  it("fails on a file that runs an owned command, straight or through a wrapper of its own, and passes one that calls the owner", () => {
    const owned = "command-reader: `git status` is read only by scripts/lib/git-status.ts: call statusEntries, changedPaths or treeIsClean";
    assert.deepEqual(commandReadersOutput(commandReaders(places, owners)), { lines: [`scripts/direct.ts:2: ${owned}`, `scripts/wrapped.ts:3: ${owned}`], code: 1 });
  });

  it("fails on a row whose module does not run its command", () => {
    const { lines, code } = commandReadersOutput(commandReaders(places, { "git tag": { module: "scripts/fine.ts", call: ["tags"] } }));
    assert.equal(code, 1);
    assert.deepEqual(lines, ["scripts/fine.ts:1: command-reader: `git tag` has this module as its owner in COMMAND_OWNERS, and it does not run it: name the module that does, or take the row out"]);
  });

  it("passes when only the owner runs its command", () => {
    const kept = places.filter((place) => place.file === "scripts/lib/git-status.ts");
    assert.equal(commandReadersOutput(commandReaders(kept, owners)).code, 0);
  });
});
