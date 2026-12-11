// The help test (docs/meta/code-layout.md#script-arguments): every package.json script but the five that are not
// repo CLIs reads its arguments with defineCli, and answers `--help` with exit 0 within the time limit, writing no
// file in the repo. That shows nothing the script loads does work before defineCli reads the line; what the help
// says, and `<command> --help`, are the helper's, which src/define-cli.test.ts covers. The scripts run side by side,
// as npm would run them but without npm's own start-up, and a `tsx FILE` script as one node process under tsx's
// loader rather than the tsx CLI's two; scripts/lib/no-write-guard.mjs refuses and logs any write under the repo root.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, describe, it } from "node:test";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { loadCommandInputs } from "./lib/meta-docs-commands.js";
import { scriptEntries } from "./lib/script-specs.js";

/** The commands that are not repo CLIs: third-party tools and a test runner (the epic's non-goals). */
const NOT_REPO_CLIS = new Set(["generate:word", "dev", "typecheck", "docs:preview", "metaphor-assign-test"]);

/** How long one `--help` may take, start-up included, on a machine busy with the rest of the test run: a hang, not a slow start. */
const LIMIT_MS = 15000;

const { scripts, read } = loadCommandInputs(REPO_ROOT);
/** Every script but the non-goals, each with whether its entry (for a bundled CLI, its `src/<name>/cli.ts`) reads its arguments with defineCli. */
const all = Object.entries(scripts)
  .filter(([name]) => !NOT_REPO_CLIS.has(name))
  .map(([name, value]) => ({ name, value, defined: scriptEntries(value, read).some((file) => read(file)?.includes("defineCli(")) }));
/** The scripts that are run here; one with no defineCli is not, since `--help` could start its work. */
const covered = all.filter((script) => script.defined).map(({ name, value }) => [name, value] as const);

const dir = mkdtempSync(join(tmpdir(), "script-help-"));
const guard = pathToFileURL(join(REPO_ROOT, "scripts", "lib", "no-write-guard.mjs")).href;

interface Ran {
  code: number | null;
  stdout: string;
  stderr: string;
  ms: number;
}

/** The write guard's log for one script's runs. */
const logOf = (name: string) => join(dir, `${name.replace(/[^\w-]/g, "_")}.log`);

/** Runs a script's command with `extra` appended, as `npm run NAME -- …` would, under the write guard. */
function runScript(name: string, value: string, extra: string[]): Promise<Ran> {
  const env = {
    ...process.env,
    PATH: [join(REPO_ROOT, "node_modules", ".bin"), process.env["PATH"] ?? ""].join(delimiter),
    INIT_CWD: REPO_ROOT,
    npm_lifecycle_event: name,
    npm_lifecycle_script: value,
    NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --import=${guard}`.trim(),
    NO_WRITE_ROOT: REPO_ROOT,
    NO_WRITE_LOG: logOf(name),
  };
  const start = Date.now();
  return new Promise((done, fail) => {
    const command = value.replace(/^tsx /, `"${process.execPath}" --import tsx `);
    const child = spawn("sh", ["-c", `${command} "$@"`, "sh", ...extra], { cwd: REPO_ROOT, env, timeout: LIMIT_MS * 2 });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => void (stdout += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => void (stderr += chunk.toString()));
    child.on("error", fail);
    child.on("close", (code) => done({ code, stdout, stderr, ms: Date.now() - start }));
  });
}

/** What the write guard refused in `name`'s runs: one line per write, with its pid, call and path. */
function writes(name: string): string {
  try {
    return readFileSync(logOf(name), "utf8");
  } catch {
    return "";
  }
}

function checkHelp(label: string, ran: Ran): void {
  assert.equal(ran.code, 0, `${label} exited ${ran.code}:\n${ran.stderr.slice(0, 2000)}`);
  assert.ok(ran.ms < LIMIT_MS, `${label} took ${ran.ms} ms, over the ${LIMIT_MS} ms limit`);
}

describe("every script answers --help", { concurrency: Math.max(2, Math.floor(availableParallelism() / 2)) }, () => {
  after(() => rmSync(dir, { recursive: true, force: true }));

  it("covers every script: each reads its arguments with defineCli", () => {
    assert.deepEqual(
      all.filter((script) => !script.defined).map((script) => script.name),
      [],
      "these package.json scripts do not read their arguments with defineCli (docs/meta/code-layout.md#script-arguments)",
    );
  });

  for (const [name, value] of covered) {
    it(name, async () => {
      checkHelp(`npm run ${name} -- --help`, await runScript(name, value, ["--help"]));
      assert.equal(writes(name), "", `npm run ${name} wrote under the repo during --help (pid, call, path):\n${writes(name)}`);
    });
  }
});
