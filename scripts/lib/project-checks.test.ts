import assert from "node:assert/strict";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { CheckResultError, commandText, CHECK_TIMED_OUT, fillCommand, readCheckResult, runCheck } from "./project-checks.ts";
import { tempCheckout } from "./temp-checkout.ts";

const root = tempCheckout("project-checks-");
const SPEC = { weight: "light", minutes: 1, env: {} } as const;
/** Paths a shell would split, expand or run. */
const ODD = ["with a space.txt", `both"quotes'.txt`, "$HOME.txt", "$(touch made).txt", "`id`.txt", "a;b&&c|d>e.txt", "back\\slash.txt", "{main}.txt", "$&.txt", "*.txt", "new\nline.txt"];

it("writes a command line as a person would type it", () => {
  assert.equal(commandText(["npm", "run", "-s", "verify", "--", "--since", "main"]), "npm run -s verify -- --since main");
  assert.equal(commandText(["sh", "-c", "it's $1", "a b", ""]), `sh -c 'it'\\''s $1' 'a b' ''`);
});

describe("a check of the project", () => {
  after(() => rmSync(root, { recursive: true, force: true }));

  it("gets each path of {files} as one argument, whatever the path holds", async () => {
    // The command is `sh`, no Node program: it prints each argument it got, with its number.
    const log = join(root, "log", "args.txt");
    const command = ["sh", "-c", `n=0; for a in "$@"; do n=$((n+1)); printf '%s<%s>\\n' "$n" "$a"; done`, "sh", "--from={main}", "{files}", "last"];
    assert.equal(await runCheck(command, SPEC, { cwd: root, values: { main: "trunk", files: ODD }, log }), 0);
    const args = ["--from=trunk", ...ODD, "last"];
    assert.equal(readFileSync(log, "utf8"), args.map((a, i) => `${i + 1}<${a}>\n`).join(""));
  });

  it("is refused when a placeholder has no value", () => {
    assert.deepEqual(fillCommand(["make", "{files}"], { files: [] }), ["make"]);
    assert.throws(() => fillCommand(["make", "{files}"], {}), /names \{files\}, and no files are given/);
    assert.throws(() => fillCommand(["make", "{log}"], { main: "main" }), /names \{log\}, which has no value here: make \{log\}/);
  });

  it("ends with its exit code, with 127 when it does not start, and at its time limit", async () => {
    const run = { cwd: root, log: join(root, "out.txt") };
    assert.equal(await runCheck(["sh", "-c", "exit $CODE"], { ...SPEC, env: { CODE: "3" } }, run), 3);
    assert.equal(await runCheck(["sh", "-c", 'test "$MAIN" = "a \'b\'"'], { ...SPEC, env: { MAIN: "{main}" } }, { ...run, values: { main: "a 'b'" } }), 0);
    assert.equal(await runCheck(["no-such-program"], SPEC, run), 127);
    assert.equal(await runCheck(["sleep", "30"], { ...SPEC, minutes: 0.001 }, run), CHECK_TIMED_OUT);
  });

  it("of weight heavy runs through the machine's slots, its time limit counted by them", async () => {
    // HEAVY_LOCK_HELD: this run is already under a slot, so it waits for none.
    const log = join(root, "heavy.txt");
    const heavy = { ...SPEC, weight: "heavy", env: { HEAVY_LOCK_HELD: "1" } } as const;
    assert.equal(await runCheck(["sh", "-c", `printf '%s %s' "$HEAVY_RUN_TIMEOUT_MS" "$1"; exit 4`, "sh", "{main}"], heavy, { cwd: root, values: { main: "a b" }, log }), 4);
    assert.equal(readFileSync(log, "utf8"), "60000 a b");
  });

  it("leaves a result, never an earlier run's", async () => {
    const result = join(root, "result.json");
    const run = { cwd: root, log: join(root, "out.txt"), values: { result } };
    const errors = [{ message: "a is wrong", files: ["a.txt"] }, { message: "b is not recorded", files: ["b.txt"], always: true }];
    assert.equal(await runCheck(["sh", "-c", `printf '%s' "$1" > "$2"; exit 1`, "sh", JSON.stringify({ errors }), "{result}"], SPEC, run), 1);
    assert.deepEqual(readCheckResult(result), { errors: [{ ...errors[0], always: false, later: false }, { ...errors[1], later: false }], reused: null, complete: false });
    assert.equal(await runCheck(["true", "{result}"], SPEC, run), 0);
    assert.equal(readCheckResult(result), null);
    writeFileSync(result, `{"error": []}`);
    assert.throws(() => readCheckResult(result), (e: unknown) => e instanceof CheckResultError && /the check's result at .*result\.json is not one: /.test(e.message));
    writeFileSync(result, `{"errors": [`);
    assert.throws(() => readCheckResult(result), CheckResultError);
  });

  it("puts its stdout in a file of its own when asked, apart from what it says on stderr", async () => {
    const [stdout, log] = [join(root, "listed.txt"), join(root, "said.txt")];
    assert.equal(await runCheck(["sh", "-c", "echo a.test.ts; echo a warning >&2"], SPEC, { cwd: root, stdout, log }), 0);
    assert.deepEqual([readFileSync(stdout, "utf8"), readFileSync(log, "utf8")], ["a.test.ts\n", "a warning\n"]);
  });
});
