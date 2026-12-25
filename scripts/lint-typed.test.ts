import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { splitParts } from "./lib/build-jobs.ts";
import { COMMAND_READERS_LABEL, FALLBACKS_LABEL, INVENTORY_SIDES_LABEL, LOAD_ORDER_LABEL, typedLints, UNUSED_RESULTS_LABEL } from "./lint-typed.ts";

const made: string[] = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});

const TSCONFIG = {
  compilerOptions: { target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2022"], types: [], noEmit: true, strict: true, allowImportingTsExtensions: true },
  include: ["src/**/*.ts", "scripts/**/*.ts"],
};
const GIT_RUN = `export type GitResult = { ok: boolean; out: string };
export function git(cwd: string): GitResult {
  return { ok: true, out: cwd };
}
`;

/** The two types `lint inventory sides` reads. */
const SPELLING = `declare const SIDE: unique symbol;
export type Spelling = string & { readonly [SIDE]: "spelling" };
export type Code = string & { readonly [SIDE]: "code" };
`;

/** A temp project with a tsconfig.json, the git module and the spelling module, plus `files` (path → text). */
function project(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "lint-typed-"));
  made.push(root);
  for (const [path, text] of Object.entries({ "tsconfig.json": JSON.stringify(TSCONFIG), "scripts/lib/git-run.ts": GIT_RUN, "src/forms/spelling.ts": SPELLING, ...files })) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

/** The build's view of the job: each lint's label, exit code and output. */
function asBuilt(root: string): { label: string; code: number; out: string }[] {
  const { lines, code } = typedLints(root, ["tsconfig.json"], ["scripts"]);
  return splitParts(lines.join("\n"), [FALLBACKS_LABEL, UNUSED_RESULTS_LABEL, LOAD_ORDER_LABEL, INVENTORY_SIDES_LABEL, COMMAND_READERS_LABEL], code);
}

describe("lint-typed", () => {
  it("fails each lint on its own seeded finding, under its own label, over one program", () => {
    const root = project({
      "scripts/swallow.ts": "export function f(g: () => void): void {\n  try {\n    g();\n  } catch {\n    return;\n  }\n}\n",
      "scripts/drop.ts": 'import { git } from "./lib/git-run.ts";\ngit(".");\n',
      "scripts/status.mjs": 'import { execSync } from "node:child_process";\nexport const changed = execSync("git status --short");\n',
      "src/cast.ts": 'import type { Code } from "./forms/spelling.ts";\nexport const code = "l" as Code;\n',
    });
    const [fallbacks, unused, , sides, readers] = asBuilt(root);
    assert.equal(fallbacks!.code, 1);
    assert.match(fallbacks!.out, /^scripts\/swallow\.ts:4: catch-all: /m);
    assert.doesNotMatch(fallbacks!.out, /drop\.ts/);
    assert.equal(unused!.code, 1);
    assert.match(unused!.out, /^scripts\/drop\.ts:2: a git result is thrown away unread/m);
    assert.doesNotMatch(unused!.out, /swallow\.ts/);
    assert.equal(sides!.code, 1);
    assert.match(sides!.out, /^src\/cast\.ts:2: cast: /m);
    assert.equal(readers!.code, 1);
    assert.match(readers!.out, /^scripts\/status\.mjs:2: command-reader: `git status` /m);
  });

  it("passes a lint with no finding while the other fails", () => {
    const [fallbacks, unused] = asBuilt(project({ "scripts/drop.ts": 'import { git } from "./lib/git-run.ts";\ngit(".");\n' }));
    assert.deepEqual([fallbacks!.code, fallbacks!.out], [0, "OK: no fallback hides an unexpected state."]);
    assert.equal(unused!.code, 1);
  });
});
