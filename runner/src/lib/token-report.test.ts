// Runs runner/src/token-report.mjs on small synthetic transcript folders (no real transcripts), in this process, through
// its tokenReport export. A report that asks git runs in a scene of git-scenes/token-report.ts, replayed here; one that
// asks it nothing gets a git that throws. Its one spawn, in a real `git init` repo, is token-report-script.test.ts.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { before, describe, it } from "node:test";

import { CliRefusal } from "./define-cli.mjs";
import { REPO_ROOT } from "./repo-paths.js";
import { cli } from "../token-report.mjs";
import { replayAsync } from "./git-replay.ts";
import { bash, report, runKey, SCENES, transcript, type FireLog, type Report } from "./git-scenes/token-report.ts";

/** Git for a report that asks it nothing: a call throws, naming it. */
const noGit = (_cwd: string, ...args: string[]): never => {
  throw new Error(`token-report: this report should ask git nothing, but ran git ${args.join(" ")}`);
};
const NO_GIT = { git: noGit, gitRaw: noGit, gitInput: noGit };

/** A report's stdout, after checking that it exited 0. */
function ok(r: Report): string {
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

/** The report a scene's run keyed `key`; a key it lacks is a run to add to the scene. */
function keyed(reports: Readonly<Record<string, Report>>, key: string): Report {
  const r = reports[key];
  if (!r) throw new Error(`no report "${key}": add its run to git-scenes/token-report.ts, then npm run record-git -- token-report`);
  return r;
}

describe("token-report", () => {
  let units: Record<string, Report> = {};
  before(async () => {
    units = (await replayAsync(SCENES, "units")).result;
  });

  const reported = (log: FireLog, ...args: string[]) => keyed(units, runKey(log, args));
  const runWith = async (log: FireLog, ...args: string[]) => ok(reported(log, ...args));
  const run = (...args: string[]) => runWith("none", ...args);

  it("--agent picks subagents by description text or id prefix", async () => {
    assert.match(await run("--agent", "unit b2"), /0 sessions, 1 subagents/);
    assert.match(await run("--agent", "b3b3"), /0 sessions, 1 subagents/);
    assert.match(await run("--agent", "nothing like it"), /No transcript .* matches --agent nothing like it/);
  });

  it("--session picks that session and its subagents; with --agent only the matching subagents", async () => {
    assert.match(await run("--session", "aaaa"), /1 sessions, 3 subagents/);
    assert.match(await run("--session", "aaaa", "--agent", "B1"), /0 sessions, 1 subagents/);
    const none = reported("none", "--session", "zzzz");
    assert.deepEqual([none.status, none.stderr], [1, "no transcript for session zzzz\n"]);
  });

  it("--calls prints one line per tool call with the repo's kinds", async () => {
    const out = await run("--agent", "Unit B1", "--calls");
    const lines = out.slice(out.indexOf("## Tool calls")).split("\n").filter((l) => /^ +\d+ /.test(l));
    assert.deepEqual(
      lines.map((l) => l.trim().split(/\s{2,}|\s+(?=\d+k)/)[0]?.replace(/^\d+\s+/, "")),
      ["scripted edit", "one-off tool", "exploration", "exploration", "check"],
    );
    assert.match(lines[0] ?? "", /^\s+1 scripted edit\s+0k\s+1k\s+\d+k\s+\d+k\s+[\d.]+%  Bash: cat > tmp\/scratch\/unit-b1-sweep\.ts/);
    assert.match(lines[4] ?? "", /^\s+5 check .* 5k /);
  });

  const callRows = (out: string) => out.slice(out.indexOf("## Tool calls")).split("\n").filter((l) => /^ +\d+ /.test(l));

  it("--calls shows each API call's cost once, and a cache expiry as one large cost", async () => {
    const rows = callRows(await run("--session", "aaaa", "--calls"));
    // input 10 + read 200 + output 500 = 710; then 10 + 40000 × 1.25 + 500 = 50510
    assert.match(rows[0] ?? "", /^\s+1 exploration\s+0k\s+2k\s+1k\s/);
    assert.match(rows[1] ?? "", /^\s+2 exploration\s+0k\s+2k\s+"\s/);
    assert.match(rows[2] ?? "", /^\s+3 exploration\s+0k\s+40k\s+51k\s/);
  });

  it("--agent main picks the main transcripts only, so --calls lists the calls --show main addresses", async () => {
    const out = await run("--session", "aaaa", "--agent", "main", "--calls");
    assert.match(out, /1 sessions, 0 subagents/);
    assert.match(out, /## Subagents[^\n]*\n  none \(--agent main/);
    const calls = out.slice(out.indexOf("## Tool calls"), out.indexOf("## Cache writes"));
    assert.match(calls, /aaaa1111 main \(3 tool calls/);
    assert.doesNotMatch(calls, / sub |unit-b|zorp/);
    assert.deepEqual(callRows(calls).map((l) => l.trim().split(/\s+/)[0]), ["1", "2", "3"]);
    assert.match(callRows(calls)[0] ?? "", /Bash: ls docs/);
    assert.match(callRows(calls)[2] ?? "", /Read: docs\/a\.md/);
    assert.match(await run("--agent", "MAIN"), /1 sessions, 0 subagents/);
    assert.match(await run("--session", "aaaa", "--agent", "nobody"), /No transcript .* matches --session aaaa --agent nobody/);
    const sub = await run("--session", "aaaa", "--agent", "b1b1", "--calls");
    assert.match(sub, /0 sessions, 1 subagents/);
    const subCalls = sub.slice(sub.indexOf("## Tool calls"), sub.indexOf("## Cache writes"));
    assert.doesNotMatch(subCalls, /aaaa1111 main|ls docs/);
    assert.equal(callRows(subCalls).length, 5);
  });

  it("--top keeps the costliest rows per transcript, in call order, and counts the rest", async () => {
    const out = await run("--session", "aaaa", "--calls", "--top", "2");
    const calls = out.slice(out.indexOf("## Tool calls"));
    const main = /aaaa1111 main[^\n]*\n((?: {4}[^\n]*\n)*)/.exec(calls)?.[1] ?? "";
    assert.deepEqual(main.split("\n").filter((l) => /^ +\d+ /.test(l)).map((l) => l.trim().split(" ")[0]), ["1", "3"]);
    assert.match(main, /… 1 rows left out \(--top 2\)/);
  });

  it("--show prints the text before each call, its input, and its result's size, never the body", async () => {
    const out = await run("--session", "aaaa", "--show", "main:1-2");
    assert.match(out, /^## Tool calls 1-2 of aaaa1111 main/);
    assert.match(out, /1 exploration {2}cost 1k .*\n {4}text: Looking at the docs folder first\.\n {4}input: ls docs\n {4}result: 13 chars/);
    assert.match(out, /2 exploration {2}cost " \(API call shared with the call before; 1k\).*\n {4}input: ls src\n {4}result: 720 chars, ~0k tokens/);
    assert.doesNotMatch(out, /SECRET-BODY|## Spend|text: Looking.*\n.*\n.*\n.*\n {4}text/);
    assert.match(await run("--show", "b2b2:1-1"), /sub b2b2b2 Unit B2[\s\S]*input: cat > tmp\/scratch\/unit-b2-sweep\.ts/);
  });

  it("a listing over 200 rows prints each transcript's 10 costliest and saves the rest under tmp/logs", async () => {
    const big = mkdtempSync(join(tmpdir(), "runner-token-report-big-"));
    try {
      writeFileSync(join(big, "cccc3333.jsonl"), transcript(Array.from({ length: 205 }, (_, i) => bash(`ls dir${i}`))));
      const out = ok(await report(["--dir", big, "--since", "2020-01-01", "--calls"], big, {}, NO_GIT));
      assert.match(out, /205 rows: each transcript's 10 costliest here; the full listing is in tmp\/logs\/token-report-calls\.txt/);
      assert.equal(callRows(out).length, 10);
      assert.match(out, /… 195 rows left out \(see tmp\/logs\/token-report-calls\.txt\)/);
      const saved = readFileSync(join(REPO_ROOT, "tmp/logs/token-report-calls.txt"), "utf8");
      assert.equal(callRows(saved).length, 205);
    } finally {
      rmSync(big, { recursive: true, force: true });
    }
  });

  it("--meta-reads prints a share row per agent type and each type's meta pages", () => {
    const out = ok(keyed(units, "meta"));
    assert.match(out, /## Meta reads by agent type/);
    assert.match(out, /\n\s+session\s+1\s+\d+k\s+\d+k\s+[\d.]+%/);
    assert.match(out, /\n\s+worker\s+1\s+\d+k\s+\d+k\s+[\d.]+%/);
    // The main session read the page whole, the worker a range of it.
    assert.match(out, /session: page[^\n]*\n\s+docs\/meta\/code-layout\.md\s+1\s+1\s+0\s+0\s/);
    assert.match(out, /worker: page[^\n]*\n\s+docs\/meta\/code-layout\.md\s+1\s+0\s+1\s+0\s/);
    assert.match(out, /docs\/meta\/code-layout\.md\s+session, worker/);
    assert.doesNotMatch(out, /## Spend/);
  });

  it("lists shapes that recur in 3 or more subagents, with the unit stem replaced", async () => {
    const out = await run();
    assert.match(out, /1 sessions, 3 subagents/, "the whole folder by default");
    const shapes = out.slice(out.indexOf("## Recurring shapes"), out.indexOf("## Skills"));
    assert.match(shapes, /3\s+3\s+write scratch\/\*-sweep\.ts/);
    assert.match(shapes, /3\s+3\s+run scratch\/\*-sweep\.ts/);
    assert.match(shapes, /3\s+3\s+grep zorp quux/);
    assert.doesNotMatch(shapes, /probe|verify/);
  });

  it("with --session, counts the selected sessions' hook fires per hook and kind, then per agent", async () => {
    const out = await runWith("fires", "--session", "aaaa");
    const section = out.slice(out.indexOf("## Hook fires"), out.indexOf("## Skills"));
    assert.ok(out.indexOf("## Recurring shapes") < out.indexOf("## Hook fires"));
    assert.match(section, /4 in the selected sessions/);
    assert.match(section, /2\s+read-guard\s+deny/);
    assert.match(section, /2\s+call-counter\s+nudge/);
    assert.match(section, /3\s+b1b1b1 Unit B1\s+read-guard 2, call-counter 1/);
    assert.match(section, /1\s+main aaaa1111\s+call-counter 1/);
    assert.doesNotMatch(section, /c9c9c9/);
    assert.doesNotMatch(await runWith("fires", "--session", "aaaa", "--agent", "nothing like it"), /## Hook fires/);
    assert.doesNotMatch(await runWith("fires"), /## Hook fires/);
    assert.doesNotMatch(await run("--session", "aaaa"), /## Hook fires/);
    assert.doesNotMatch(await runWith("other", "--session", "aaaa"), /## Hook fires/);
  });
});

describe("token-report --gaps and Flags", () => {
  let flags: Record<string, Report> = {};
  before(async () => {
    flags = (await replayAsync(SCENES, "flags")).result;
  });

  const run = async (...args: string[]) => ok(keyed(flags, runKey("none", args)));

  it("--gaps 2 lists the 3- and 4-minute gaps with the calls around them, not the 1-minute one, and marks the background build", async () => {
    const out = await run("--session", "gggg", "--gaps", "2");
    const section = out.slice(out.indexOf("## Gaps over 2 min"));
    assert.match(section, /^## Gaps over 2 min between calls \(2\)/);
    assert.match(section, /\n {2}3\.0 min {2}2026-01-01 10:00 {2}main gggg7777 {2}background running: Bash 1\n {4}before: 1 check {2}Bash: npm run build\n {4}after: {2}2 exploration {2}Read: docs\/a\.md\n/);
    assert.match(section, /\n {2}4\.0 min {2}2026-01-01 10:04 {2}main gggg7777\n {4}before: 2 exploration {2}Read: docs\/a\.md\n {4}after: {2}3 exploration {2}Bash: ls docs/);
    assert.doesNotMatch(section, /1\.0 min/);
    assert.doesNotMatch(await run("--session", "gggg"), /## Gaps over/);
    assert.match(await run("--session", "gggg", "--gaps", "5"), /## Gaps over 5 min between calls \(0\)[^\n]*\n {2}none/);
  });

  it("the Flags section lists one row per candidate kind, and not a check rerun after an edit", async () => {
    const out = await run("--session", "ffff");
    const section = out.slice(out.indexOf("## Flags"), out.indexOf("## Subagents"));
    const rows = section.split("\n").filter((l) => /^ {2}\S/.test(l));
    const row = (kind: string, calls: string) => rows.find((l) => l.startsWith(`  ${kind.padEnd(14)} sub w1w1w1 Unit W1  calls ${calls}  `));
    assert.match(section, /^## Flags: kind, transcript, calls, weighted tokens, what \(7 candidates: rerun 2, heavy-in-unit 1, big-read 1, saved-output 1, timeout 1, continuation 1\)/);
    assert.match(row("rerun", "1, 2") ?? "", /npm run verify -- --changed, after a failure$/);
    assert.match(row("rerun", "2, 3") ?? "", /npm run verify -- --changed, after a pass$/);
    assert.match(row("heavy-in-unit", "6") ?? "", /\d+k {2}npm test$/);
    assert.match(row("big-read", "7") ?? "", /22k tokens: docs\/big\.md$/);
    assert.match(row("saved-output", "8, 9") ?? "", /read whole: \/tmp\/claude\/tool-results\/abc\.txt$/);
    assert.match(row("timeout", "11") ?? "", /sleep 999$/);
    assert.match(row("continuation", "12") ?? "", /Unit W1 continuation$/);
    assert.equal(rows.length, 7);
    assert.doesNotMatch(section, /calls (4, 5|5)\b/);
  });

  it("flags no heavy run outside a worker, and says none when nothing is flagged", async () => {
    assert.match(await run("--session", "gggg"), /## Flags: kind, transcript, calls, weighted tokens, what \(0 candidates\)\n {2}none/);
  });
});

describe("token-report --story and --retro", () => {
  let story: { story: Report; retro: Report };
  before(async () => {
    story = (await replayAsync(SCENES, "story")).result;
  });

  it("refuses --retro without --story", async () => {
    const out = await report(["--retro"], REPO_ROOT, {}, NO_GIT);
    assert.equal(out.status, 2);
    assert.match(out.stderr, /--retro needs --story/);
  });

  it("--story finds the story's transcripts in a worktree's folder and prints Steps and Phases after the header", () => {
    const out = ok(story.story);
    assert.match(out, /^Token report for story demo\n1 sessions, 0 subagents/);
    assert.match(out, /## Steps\n\nphase 1: 2 pts\n {2}c1000000 phase-owner 1: \$\S+ \(recorded \$1\.00\)/);
    assert.match(out, /No transcript: gone0000-1/);
    assert.ok(out.indexOf("## Steps") < out.indexOf("## Phases") && out.indexOf("## Phases") < out.indexOf("## Spend by component"));
  });

  it("--story --retro prints the compact view in its order", () => {
    const out = ok(story.retro);
    const order = ["## Steps", "## Phases", "## Gaps over 2 min", "## The 1 costliest transcripts", "## Flags", "## Recurring shapes", "## Hook fires", "## Phase reports"].map((h) => out.indexOf(h));
    assert.ok(order.every((i, n) => i >= 0 && (n === 0 || i > order[n - 1]!)), String(order));
    assert.doesNotMatch(out, /## Spend by component|## Skipped since/);
  });
});

describe("token-report --story under the session transport", () => {
  let driver: Record<"story" | "retro" | "byId" | "byRole" | "nobody", Report>;
  before(async () => {
    driver = (await replayAsync(SCENES, "driver")).result;
  });

  it("finds a driver's subagent's transcript, with the agents it started and no other launch's", () => {
    const out = ok(driver.story);
    assert.match(out, /^Token report for story drive\n1 sessions, 1 subagents/);
    assert.match(out, /\n {2}aowner01 phase-owner 1: \$\? \(recorded \$1\.00\) · 4k weighted · 9 min · exit 0 · owner model \? · effort \?\n {4}under it: worker \$\?\n/);
    assert.doesNotMatch(out, /No transcript|no transcript|ls other/);
  });

  it("--agent picks the story's phase owner by its id or its role, with the agents it started, and no other launch's", () => {
    for (const out of [ok(driver.byId), ok(driver.byRole)]) {
      assert.match(out, /\n1 sessions, 1 subagents/);
      assert.match(out, /\n## Gaps over 1 min between calls/);
    }
    assert.match(ok(driver.nobody), /^No transcript of story drive matches --agent aother01/);
  });

  it("--retro counts the hook fires of the agents under it, not the driver's own", () => {
    const out = ok(driver.retro);
    assert.match(out, /## Hook fires \(1 in the selected sessions\)/);
    assert.match(out, /fire-aleaf01/);
    assert.doesNotMatch(out, /fire-driver/);
  });
});

describe("token-report --session without --dir", () => {
  let sessions: { both: Report; unpriced: Report; meta: Report };
  let root = "";
  before(async () => {
    ({ result: sessions, root } = await replayAsync(SCENES, "sessions"));
  });

  it("reads every folder of the repo, so a conductor's transcript in a worktree's folder is found", () => {
    const out = sessions.both;
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /^Token report[^\n]*\n2 sessions, 0 subagents/);
    assert.doesNotMatch(out.stderr, /warning/);
    // The scene's repo has no commit: git finds no branch main, and no commit on any ref for Cluster growth.
    assert.match(out.stdout, /\(no branch main in the main checkout: commits not counted\)/);
    assert.match(out.stdout, /## Cluster growth[^\n]*\n {2}no cluster commits\n/);
  });

  it("names the API calls it could not price beside the weighted tokens", () => {
    const out = sessions.unpriced;
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /2 API calls, 0\.0M weighted tokens, 1 unpriced\n/);
  });

  it("--meta-reads with no API calls names the count of the repo's folders, not their paths", () => {
    const out = sessions.meta;
    assert.equal(out.status, 0, out.stderr);
    assert.equal(out.stdout.trim(), `No API calls in 2 project folders of ${root} between 2099-01-01 and 9999.`);
  });
});

describe("token-report refuses a bad window", () => {
  const run = (...args: string[]) => report(args, REPO_ROOT, {}, NO_GIT);

  it("refuses a --since or --until value that is not a date, with one line naming it", async () => {
    for (const flag of ["--since", "--until"]) {
      const out = await run(flag, "notadate");
      assert.equal(out.status, 2, out.stderr);
      assert.equal(out.stderr, `token-report: ${flag} wants a date such as 2026-12-01, not "notadate" (see --help)\n`);
    }
  });

  it("refuses a --top, --gaps or --show value it cannot read, naming what it wanted", () => {
    for (const [args, wanted] of [
      [["--calls", "--top", "0"], /--top wants a whole number of rows/],
      [["--top", "1.5"], /--top wants a whole number of rows/],
      [["--gaps", "soon"], /--gaps wants a number of minutes/],
      [["--gaps", "-1"], /--gaps/],
      [["--show", "a1b2:12"], /--show wants <agent id prefix/],
      [["--show", "a1b2:s1:1-2"], /--show wants <agent id prefix/],
    ] as const) {
      assert.throws(() => cli.read([...args]), (e: unknown) => e instanceof CliRefusal && wanted.test(e.message), args.join(" "));
    }
    const flags = cli.read(["--top", "15", "--gaps", "0.5", "--show", "main:ab:3-4"]).flags as Record<string, unknown>;
    assert.deepEqual([flags["top"], flags["gaps"], flags["show"]], ["15", "0.5", "main:ab:3-4"]);
  });

  it("refuses --around with a flag of another view, and --minutes without --around", async () => {
    for (const [args, wanted] of [
      [["--around", "2026-12-13T17:44:55Z", "--since", "2026-12-13", "--calls"], "--around prints only its own view: give it without --since, --calls"],
      [["--minutes", "5"], "--minutes needs --around <time>"],
    ] as const) {
      const out = await run(...args);
      assert.deepEqual([out.status, out.stderr], [2, `token-report: ${wanted} (see --help)\n`], args.join(" "));
    }
  });

  it("refuses --meta-reads --agent with no --since, since it would read every date of every folder", async () => {
    const out = await run("--meta-reads", "--agent", "main");
    assert.equal(out.status, 2, out.stderr);
    assert.match(out.stderr, /^token-report: --meta-reads --agent reads every folder of the repo: give it --since \(see --help\)$/m);
  });
});
