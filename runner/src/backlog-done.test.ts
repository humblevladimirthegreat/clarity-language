// test-process: own
/** The backlog command line (`runner/src/backlog.ts`) on a story that ends or stops: `done`, `cut`, `pause`, `abort` and `remove`. */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { CLOUD_OWNED, SESSION_OWNED } from "./lib/backlog-commands.ts";
import { storeFor } from "./lib/backlog-store-for.ts";
import { seedCloud, seedSessionBuild } from "./lib/backlog-store-seed.ts";
import { DONE_STORIES_DIR, STORIES_DIR, storyFile, storyId } from "./lib/plan-paths.ts";
import { holderOf } from "./lib/live-process.mjs";
import { writeLock } from "./lib/runner-lock.ts";
import { replay } from "./lib/git-replay.ts";
import { ABORT_AT, FIRE, RUN_STATE, HANDOFF, LEDGER_REL, lone, SCENES, story } from "./lib/git-scenes/cli-backlog.ts";
import { root, checkout, cli, refused, cleanup, agentCli } from "./lib/backlog-cli-fixture.ts";

/** What `cut`, `pause` and `abort` say of story `id` in the cloud, and claimed by a session build. */
const cloudRefusal = (id: string, what: string) => `story ${id}: ${what} refused: ${CLOUD_OWNED}; stop that session from its URL and let its watcher land or stop it (\`cloud-runs.md\`), or end a launch that never fired with \`npm run run-story -- ${id} --cancel\`, then ${what} it here`;
const sessionRefusal = (id: string, what: string) => `story ${id}: ${what} refused: ${SESSION_OWNED}; have that session stop (\`npm run run-story -- ${id} --session --stop\`) or hand the story to the runner (\`--session --release\`), then ${what} it here`;

/** A live runner holding `stories`: this process's pid in the checkout's lock. */
const liveRunner = (...stories: string[]) => writeLock(root, { ...holderOf(process.pid), started: null, merged: [], stories });

// ── Done and removed stories ──

describe("backlog: done", () => {
  afterEach(cleanup);

  const FROM = `${STORIES_DIR}/a.md`;
  const TO = `${DONE_STORIES_DIR}/a.md`;
  /** The commands of `commitFiles`'s commit of `paths` with `message`. */
  const committed = (paths: string[], message: string): string[] => [...paths.map((path) => `ls-files -s -z -- ${path}`), `add --all -- ${paths.join(" ")}`, `commit --only --quiet -m ${message} -- ${paths.join(" ")}`, "rev-parse HEAD"];
  /** The commit a `done` line names. */
  const commitOf = (line: string): string => /^ {2}committed ([0-9a-f]{12}):/.exec(line)![1]!;

  it("sets the story's ledger opportunity to done in the same commit, and says so when the ledger refuses", () => {
    const r = replay(SCENES, "doneLedger").result;
    assert.deepEqual(r.a, ["story a is done, by user: built by hand", `  committed ${commitOf(r.a[1]!)}: ${FROM} → ${TO}, deleted ${HANDOFF}, ledger opportunity slow-scan set to done`]);
    assert.match(r.ledger, /- \*\*Status:\*\* done\n/);
    assert.deepEqual(r.aCalls, [
      "ls-files -z -- docs/plans/run-state/a",
      ...committed([TO, LEDGER_REL, FROM, HANDOFF], `a: done by hand, its story file moved to ${DONE_STORIES_DIR}/ and its handoff deleted and its ledger opportunity slow-scan set to done`),
      "rev-parse --verify --quiet refs/heads/run/a",
    ]);
    assert.equal(r.b.code, 0, r.b.lines.join("\n"));
    assert.match(r.b.lines.at(-1)!, /^ {2}could not set its ledger opportunity no-such-key to done \(.*no opportunity no-such-key\): set it by hand with `npm run -s optimization-ledger -- --set no-such-key done`$/);
    assert.equal(r.bStatus, "done");
  });

  it("makes no commit for a story whose file is in done/ already, and names a finished epic", () => {
    const r = replay(SCENES, "doneInDone").result;
    assert.deepEqual(r.out, {
      lines: ["story e1 is done, by agent: merged by hand", `  no commit: its file is in ${DONE_STORIES_DIR}/ and it has no handoff`, "  epic e.md is finished: close it with `npm run backlog -- close-epic e.md`"],
      errors: [],
      code: 0,
    });
    assert.deepEqual(r.calls, ["ls-files -z -- docs/plans/run-state/e1", "rev-parse --verify --quiet refs/heads/run/e1"]);
    assert.equal(r.status, "done");
  });

  it("deletes the run state in its commit, folds the worktree's run state, and removes the worktree and its merged branch, or keeps one git refuses to remove, with git's first line, still marking the story done", () => {
    const { result: r, root: at } = replay(SCENES, "doneRun");
    const dir = join(at, ".claude/worktrees/a");
    assert.deepEqual(r.out.slice(1), [
      `  committed ${commitOf(r.out[1]!)}: ${FROM} → ${TO}, deleted ${HANDOFF}, deleted docs/plans/run-state/a/`,
      "  fold-run-state: full-runs.jsonl 0 → 0, rate-limits.jsonl 0 → 0, hook-fires.jsonl 0 → 1, 0 phase reports copied",
      "  removed worktree .claude/worktrees/a",
      "  deleted branch run/a",
    ]);
    assert.equal(r.fires, `${FIRE}\n`);
    assert.equal(r.runState, false, "the run state's folder, left empty, goes");
    assert.deepEqual(r.calls.slice(-4), ["rev-parse HEAD", `worktree remove ${dir}`, "rev-parse --verify --quiet refs/heads/run/a", "branch -d run/a"]);
    assert.match(r.calls.find((c) => c.startsWith("commit"))!, /its handoff deleted and its run state deleted -- .* docs\/plans\/run-state\/a\/state\.json$/);
    const kept = replay(SCENES, "doneKept");
    assert.deepEqual(kept.result.out.slice(3), [
      `  kept worktree .claude/worktrees/a: git worktree remove refused: fatal: '${join(kept.root, ".claude/worktrees/a")}' contains modified or untracked files, use --force to delete it`,
      `  kept branch run/a: git branch -d refused: error: cannot delete branch 'run/a' used by worktree at '${join(kept.root, ".claude/worktrees/a")}'`,
    ]);
    assert.equal(kept.result.status, "done");
  });

  it("refuses `--by user` in a Claude Code session and a story it does not have, writing nothing; moves the story file to done/, deletes its handoff, commits those alone, and records it done with the reason", () => {
    checkout([lone("a")]);
    assert.deepEqual(agentCli("done", "a", "r", "--by", "user"), refused(["backlog: `--by user` is refused in a Claude Code session (`CLAUDECODE` is set): an agent marks a story done as `agent`"], 2));
    assert.deepEqual(cli("done", "zz", "r"), refused(["backlog: no story `zz`"], 2));
    assert.equal(storeFor(root).events().filter((e) => e.command.kind === "marked-done").length, 0);
    const r = replay(SCENES, "donePlain").result;
    assert.deepEqual(r.out, { lines: ["story a is done, by user: built and merged by hand", `  committed ${commitOf(r.out.lines[1]!)}: ${FROM} → ${TO}, deleted ${HANDOFF}`], errors: [], code: 0 });
    assert.deepEqual(r.files, [true, false, false]);
    assert.deepEqual(r.calls, [
      "ls-files -z -- docs/plans/run-state/a",
      ...committed([TO, FROM, HANDOFF], `a: done by hand, its story file moved to ${DONE_STORIES_DIR}/ and its handoff deleted`),
      "rev-parse --verify --quiet refs/heads/run/a",
    ]);
    assert.equal(r.status, "done");
    assert.deepEqual(r.event, [{ kind: "marked-done", id: "a", reason: "built and merged by hand" }, "user"]);
    assert.deepEqual(r.again, refused(["backlog: story `a` is done already"], 2));
  });
});

describe("backlog: cut", () => {
  afterEach(cleanup);

  it("refuses a story not started, merging, done, in the cloud or claimed, an unknown id, a clear with no cut, and a reason missing or given with --clear, and writes nothing", () => {
    checkout([story("t"), story("f", { status: "finishing" }), story("d", { status: "done" }), story("c", { status: "running" }), story("s", { status: "running" }), story("r", { status: "running" })]);
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    const cases: [string[], string, number][] = [
      [["t", "no"], "story `t` has not started: drop it with `remove` or `turn-down` instead", 2],
      [["f", "no"], "story `f` is merging already: its phases are done", 2],
      [["d", "no"], "story `d` is done", 2],
      [["c", "no"], cloudRefusal("c", "cut"), 2],
      [["s", "no"], sessionRefusal("s", "cut"), 2],
      [["zz", "no"], "no story `zz`", 2],
      [["r", "--clear"], "story `r` has no cut to clear", 2],
      [["r"], "give a reason for the cut", 2],
      [["r", "no", "--clear"], "--clear takes no reason", 2],
    ];
    for (const [argv, line, code] of cases) assert.deepEqual(agentCli("cut", ...argv), refused([`backlog: ${line}`], code), argv.join(" "));
    assert.equal(storeFor(root).events().filter((e) => e.command.kind.startsWith("cut-")).length, 0);
  });

  it("writes the cut mark of a story under way, replaces it on a second cut, and takes it off with --clear", () => {
    checkout([story("r", { status: "running" })]);
    const cutOf = () => storeFor(root).story(storyId("r"))?.cut;
    assert.deepEqual(agentCli("cut", "r", "scope grew"), { lines: ["story r is cut, by agent: scope grew", "  recorded in the store: its next phase runs as its final one, and a new story takes the rest"], errors: [], code: 0 });
    const mark = cutOf()!;
    assert.deepEqual([mark.reason, mark.rest, mark.by, mark.phase], ["scope grew", "story", "agent", undefined]);
    storeFor(root).apply({ kind: "cut-set", id: "r", mark: { ...mark, phase: "2" } }, "runner");
    assert.equal(agentCli("cut", "r", "again", "--rest", "story").lines[0], "story r is cut, by agent: again (replacing its cut at phase 2)");
    assert.equal(cutOf()?.phase, undefined);
    assert.deepEqual(agentCli("cut", "r", "--clear").lines, ["story r's cut is taken off, by agent: it runs on from its next phase"]);
    assert.equal(cutOf(), undefined);
  });

  it("with --now, refuses a story no live runner holds and one whose handoff on its branch names no landable cluster, and records a cut now that first says what it throws away", () => {
    checkout([story("r", { status: "running" })]);
    const other = 'plain `npm run backlog -- cut r "<reason>"` runs its next phase as its final one, and `abort` lands nothing';
    assert.deepEqual(agentCli("cut", "r", "stop", "--now"), refused([`backlog: story \`r\` has no phase under way in a live runner, so \`--now\` has nothing to end: ${other}`], 2));
    assert.deepEqual(agentCli("cut", "r", "--clear", "--now"), refused(["backlog: --clear and --now do not go together"], 2));
    const r = replay(SCENES, "cutNow").result;
    assert.deepEqual(r.a.lines, ["backlog: story `a`'s handoff on run/a names no landable cut (`none (C2 is half made)`), so `--now` has nothing to land: plain `npm run backlog -- cut a \"<reason>\"` runs its next phase as its final one, and `abort` lands nothing"]);
    assert.deepEqual(r.b, {
      lines: [
        "uncommitted work in .claude/worktrees/b is thrown away: the live runner ends the phase under way now and resets run/b to C1's last commit",
        "story b is cut now, by agent: stop",
        "  recorded in the store: the branch lands at its landable cut once the gate passes, and the rest is cut back to an idea",
      ],
      errors: [],
      code: 0,
    });
    assert.deepEqual(r.mark, { reason: "stop", rest: "idea", by: "agent", at: ABORT_AT, now: true });
  });
});

describe("backlog: pause", () => {
  afterEach(cleanup);

  it("refuses a story not started, merging, done, in the cloud or claimed, an unknown id, and an unpause with no pause, and writes nothing", () => {
    checkout([story("t"), story("f", { status: "finishing" }), story("d", { status: "done" }), story("c", { status: "running" }), story("s", { status: "running" }), story("r", { status: "running" })]);
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    const cases: [string[], string][] = [
      [["pause", "t"], "story `t` has not started, so it has nothing to pause: `priority t none` or `last t on` holds a story back"],
      [["pause", "f"], "story `f` is merging: a merge once begun runs on"],
      [["pause", "d"], "story `d` is done"],
      [["pause", "c"], cloudRefusal("c", "pause")],
      [["pause", "s"], sessionRefusal("s", "pause")],
      [["pause", "zz"], "no story `zz`"],
      [["unpause", "r"], "story `r` is not paused"],
    ];
    for (const [argv, line] of cases) assert.deepEqual(agentCli(...argv), refused([`backlog: ${line}`], 2), argv.join(" "));
    assert.equal(storeFor(root).events().filter((e) => e.command.kind === "pause-set").length, 0);
  });

  it("pauses a story a live runner holds, refuses a second pause, and takes the pause off", () => {
    checkout([story("r", { status: "running" })]);
    liveRunner("r");
    assert.deepEqual(agentCli("pause", "r").lines, [
      "story r is paused, by agent: it holds at its next step boundary, with no stop recorded and its slot freed; `npm run backlog -- unpause r` takes it up again",
      "  the live runner holds it once the step under way ends; a runner launched before `backlog pause` existed needs a reload (`npm run run-queue -- --reload`)",
    ]);
    const paused = storeFor(root).story(storyId("r"))!.paused!;
    assert.equal(paused.by, "agent");
    assert.deepEqual(agentCli("pause", "r"), refused([`backlog: story \`r\` is paused already, by agent at ${paused.at}`], 2));
    assert.deepEqual(agentCli("unpause", "r").lines, ["story r's pause is taken off, by agent: the runner takes it up again at its next pick"]);
    assert.equal(storeFor(root).story(storyId("r"))?.paused, undefined);
  });

  it("pauses now a story a live runner holds, raising a plain pause and refusing a second pause now, and pauses now a story at its end steps before the merge", () => {
    checkout([story("r", { status: "running" }), story("f", { status: "finishing" }), story("c", { status: "running" }), story("s", { status: "running" })]);
    liveRunner("r");
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    agentCli("pause", "r");
    assert.deepEqual(agentCli("pause", "r", "--now").lines, [
      "story r is paused now, by agent: the step under way ends at once, its work kept, with no stop recorded and its slot freed; `npm run backlog -- unpause r` takes it up again, a phase going on as its rest",
      "  the live runner ends its step within 15 seconds; a runner launched before `backlog pause --now` existed needs a reload (`npm run run-queue -- --reload`), and holds it only once the step ends",
    ]);
    const paused = storeFor(root).story(storyId("r"))!.paused!;
    assert.equal(paused.now, true);
    assert.deepEqual(agentCli("pause", "r", "--now"), refused([`backlog: story \`r\` is paused already now, by agent at ${paused.at}`], 2));
    assert.deepEqual(agentCli("pause", "r"), refused([`backlog: story \`r\` is paused already now, by agent at ${paused.at}`], 2));
    assert.deepEqual(agentCli("pause", "c", "--now"), refused([`backlog: ${cloudRefusal("c", "pause")}`], 2));
    assert.deepEqual(agentCli("pause", "s", "--now"), refused([`backlog: ${sessionRefusal("s", "pause")}`], 2));
    assert.equal(agentCli("pause", "f", "--now").code, 0);
    assert.equal(storeFor(root).story(storyId("f"))!.paused!.now, true);
  });
});

describe("backlog: abort", () => {
  afterEach(cleanup);

  it("refuses a story not started or done, in the cloud or claimed, merging in the live runner, named in after, an outcome that would be refused, an unknown id and two outcomes, and writes nothing", () => {
    checkout([story("t"), story("d", { status: "done" }), story("c", { status: "running" }), story("s", { status: "running" }), story("f", { status: "finishing" }), story("a", { status: "running" }), story("b", { after: ["a"] }), lone("l", { status: "running" })]);
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    liveRunner("f");
    mkdirSync(join(root, "docs/backlog/ideas"), { recursive: true });
    writeFileSync(join(root, "docs/backlog/ideas/l.md"), "# L\n");
    const cases: [string[], string][] = [
      [["t", "no"], "story `t` has not started, so it has no run to abort: `remove` or `turn-down` drops it"],
      [["d", "no"], "story `d` is done"],
      [["c", "no"], cloudRefusal("c", "abort")],
      [["s", "no"], sessionRefusal("s", "abort")],
      [["f", "no"], "story `f` is merging in the live runner: a merge once begun runs on"],
      [["a", "no"], "story `a` is named in `after` by b: `--force` aborts it all the same"],
      [["l", "no", "--turn-down"], "story `l` is a lone story: only a standing epic's story is turned down"],
      [["l", "no", "--to-idea"], "docs/backlog/ideas/l.md exists already, so story `l` cannot be cut back to it"],
      [["zz", "no"], "no story `zz`"],
      [["a", "no", "--remove", "--to-idea"], "give one of --requeue, --remove, --turn-down and --to-idea, not --remove and --to-idea"],
    ];
    for (const [argv, line] of cases) assert.deepEqual(agentCli("abort", ...argv), refused([`backlog: ${line}`], 2), argv.join(" "));
    assert.deepEqual(storeFor(root).events(), []);
  });

  it("records the abort of a story the live runner holds, or one with --retro, for the runner, first saying what it throws away", () => {
    checkout([story("r", { status: "running" }), story("q", { status: "running" }), story("b", { after: ["q"] }), story("p", { status: "running" })]);
    liveRunner("r");
    assert.deepEqual(agentCli("abort", "r", "wrong design", "--remove").lines, [
      "uncommitted work in .claude/worktrees/r is thrown away, and run/r is deleted once its tip is tagged `aborted/r/<date>`",
      "story r is aborted, by agent: wrong design; it is left removed",
      "  recorded in the store: the live runner ends its phase under way at once, then carries it out; a runner launched before `backlog abort` existed needs a reload (`npm run run-queue -- --reload`)",
    ]);
    assert.deepEqual(agentCli("abort", "q", "later", "--retro", "--force").lines.slice(1), ["story q is aborted, by agent: later; it is left todo again with its priority", "  b still names it in `after`", "  recorded in the store: the live runner, at its next pick, runs its retro and carries it out"]);
    rmSync(join(root, "tmp/state/queues/runner.lock"));
    assert.equal(agentCli("abort", "p", "later", "--retro", "--to-idea").lines.at(-1), "  recorded in the store: no runner is live, so the abort waits for the runner's next start, which runs its retro and carries it out");
    const marks = ["r", "q", "p"].map((id) => {
      const { at: _at, ...mark } = storeFor(root).story(storyId(id))!.abort!;
      return mark;
    });
    assert.deepEqual(marks, [
      { reason: "wrong design", then: "remove", by: "agent" },
      { reason: "later", then: "requeue", force: true, retro: true, by: "agent" },
      { reason: "later", then: "to-idea", retro: true, by: "agent" },
    ]);
    assert.equal(storeFor(root).story(storyId("r"))!.life.status, "running");
  });

  it("tags the branch tip, removes the run worktree and branch, deletes the handoff and run state in a commit, and requeues the story with its priority", () => {
    const r = replay(SCENES, "abortRequeue").result;
    const commit = /^ {2}committed ([0-9a-f]{12}):/.exec(r.out.lines[6]!)![1]!;
    assert.deepEqual(r.out.lines, [
      "uncommitted work in .claude/worktrees/a is thrown away, and run/a is deleted once its tip is tagged `aborted/a/<date>`",
      "story a is aborted, by agent: wrong design; it is left todo again with its priority",
      "  tagged run/a's tip aborted/a/2026-12-19",
      "  fold-run-state: full-runs.jsonl 0 → 0, rate-limits.jsonl 0 → 0, hook-fires.jsonl 0 → 1, 0 phase reports copied",
      "  removed worktree .claude/worktrees/a, its uncommitted work with it",
      "  deleted branch run/a",
      `  committed ${commit}: deleted ${HANDOFF}, docs/plans/run-state/a/`,
      "  story a is todo again, priority 3",
    ]);
    assert.deepEqual(r.calls.filter((c) => /^(tag|worktree|branch|commit) /.test(c)).map((c) => c.replace(/ \S*\.claude/, " .claude")), [
      "tag aborted/a/2026-12-19 refs/heads/run/a",
      "worktree remove --force .claude/worktrees/a",
      "branch -D run/a",
      `commit --only --quiet -m a: aborted (wrong design), its handoff and its run state deleted -- ${HANDOFF} ${RUN_STATE}`,
    ]);
    assert.deepEqual([r.left, r.record, r.events], [[false, false], { status: "todo", priority: 3 }, [["agent", { kind: "aborted", id: "a" }]]]);
  });

  it("is refused, as `done` is, when git cannot say which run state it tracks, and the store is unchanged", () => {
    const { result: r, root: at } = replay(SCENES, "noIndex");
    const git = "fatal: not a git repository (or any of the parent directories): .git";
    assert.deepEqual(r.done, refused([`backlog: git ls-files failed in ${at} (other): ${git}`], 2));
    assert.deepEqual(r.abort, refused([`backlog: git ls-files of docs/plans/run-state/b failed: ${git}`], 2));
    assert.deepEqual(r.statuses, ["todo", "running"]);
  });

  it("with --to-idea, cuts the story back to an idea in its own commit and removes its record", () => {
    const r = replay(SCENES, "abortToIdea").result;
    assert.match(r.out.lines.at(-1)!, /^ {2}committed [0-9a-f]{12}: docs\/backlog\/stories\/a\.md → docs\/backlog\/ideas\/a\.md, cut back to an idea$/);
    assert.equal(r.idea, "# A\n\n**Status:** IDEA (2026-12-19). Cut back from story `a`, aborted: not now.\n\n## Problem\n\nThe part.\n\n## Sketch\n\n### Definition of Done\n\n- The part is done.\n\n## Open questions\n\nNone recorded.\n");
    assert.deepEqual([r.story, r.record], [false, null]);
  });
});

describe("backlog: remove", () => {
  afterEach(cleanup);

  it("refuses a story started, one in the cloud or claimed, one named in after, an unknown id, and a --merged-into naming no story or itself, and writes nothing", () => {
    checkout([story("p", { status: "planned" }), story("c"), story("s"), story("a"), story("b", { after: ["a"] }), story("t")]);
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    const cases: [string[], string][] = [
      [["p", "no"], 'story `p` is planned: only a story that has not started is removed; one under way is removed through `npm run backlog -- abort p "<reason>" --remove`'],
      [["c", "no"], `story c: removed refused: ${CLOUD_OWNED}`],
      [["s", "no"], `story s: removed refused: ${SESSION_OWNED}`],
      [["a", "no"], "story `a` is named in `after` by b"],
      [["zz", "no"], "no story `zz`"],
      [["t", "no", "--merged-into", "zz"], "`--merged-into`: no story `zz`"],
      [["t", "no", "--merged-into", "t"], "`--merged-into` names `t` itself"],
    ];
    for (const [argv, line] of cases) assert.deepEqual(agentCli("remove", ...argv), refused([`backlog: ${line}`], 2), argv.join(" "));
    for (const id of ["p", "c", "s", "a", "t"]) assert.ok(existsSync(storyFile(root, id)) && storeFor(root).story(storyId(id)), id);
    assert.deepEqual(storeFor(root).events(), []);
  });

  it("deletes the story file in its own commit and removes its record, with no Turned down line; --merged-into gives its priority to a story with none and leaves one that has one", () => {
    const r = replay(SCENES, "remove").result;
    const commit = (id: string, reason: string) => {
      const path = `${STORIES_DIR}/${id}.md`;
      return [`ls-files -s -z -- ${path}`, `add --all -- ${path}`, `commit --only --quiet -m ${id}: removed (${reason}) -- ${path}`, "rev-parse HEAD"];
    };
    const hash = (i: number) => /^ {2}committed ([0-9a-f]{12}):/.exec(r.runs[i]!.out.lines[1]!)![1]!;
    assert.deepEqual(
      r.runs.map((x) => x.out),
      [
        { lines: ["story a is removed, by agent: not needed", `  committed ${hash(0)}: deleted ${STORIES_DIR}/a.md`], errors: [], code: 0 },
        { lines: ["story x is removed, by agent: merged into b", `  committed ${hash(1)}: deleted ${STORIES_DIR}/x.md`, "  story b takes its priority, 5"], errors: [], code: 0 },
        { lines: ["story y is removed, by agent: merged into c", `  committed ${hash(2)}: deleted ${STORIES_DIR}/y.md`, "  story c keeps its priority, 2"], errors: [], code: 0 },
      ],
    );
    assert.deepEqual(r.runs.map((x) => x.calls), [commit("a", "not needed"), commit("x", "merged into b"), commit("y", "merged into c")]);
    assert.deepEqual(r.files, [false, false, false, true, true]);
    const removedEvent = (id: string) => ["agent", { kind: "removed", subject: { kind: "story", id } }];
    assert.deepEqual(r.events, [removedEvent("a"), removedEvent("x"), ["agent", { kind: "priority-set", subject: { kind: "story", id: "b" }, value: 5 }], removedEvent("y")]);
    assert.deepEqual(r.priorities, [5, 2]);
    assert.deepEqual(r.again, refused(["backlog: no story `a`"], 2));
  });
});
