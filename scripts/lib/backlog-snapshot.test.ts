import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { commitSnapshot, dumpToFiles, fetchSnapshot, filesToDump, hasSnapshot, pushSnapshot, readSnapshot, readSnapshotEvents, SNAPSHOT_REF, type SnapshotDump, type SnapshotGit } from "./backlog-snapshot.ts";
import { gitInput, gitRaw } from "./git-run.ts";

// test-process: own

/** A dump with its keys out of order, text outside ASCII, and events in two months. */
const DUMP: SnapshotDump = {
  version: 3,
  stories: {
    "b-story": { state: "ready", priority: { value: 2, by: "user", at: "2026-11-30T10:00:00.000Z" }, id: "b-story" },
    "a-story": { z: 1, a: [{ y: true, b: null }, []], note: "naïve — two\nlines", empty: {} },
  },
  epics: { "some-epic.md": { priority: null, created: "2026-10-30" } },
  events: [
    { seq: 1, at: "2026-11-30T23:59:59.000Z", by: "user", subject: { kind: "story", id: "a-story" }, command: { type: "add", id: "a-story" } },
    { seq: 2, at: "2026-12-01T00:00:00.000Z", by: "runner", subject: { kind: "epic", id: "some-epic.md" }, command: { type: "prioritize", value: 1 } },
    { seq: 3, at: "2026-12-09T08:30:00.000Z", by: "ui", subject: { kind: "story", id: "b-story" }, command: { type: "prioritize", value: 2 } },
  ],
};

/** `DUMP` after one more event and a change to one story. */
const LATER: SnapshotDump = {
  ...DUMP,
  stories: { ...DUMP.stories, "b-story": { id: "b-story", state: "done" } },
  events: [...DUMP.events, { seq: 4, at: "2026-12-09T09:00:00.000Z", by: "runner", subject: { kind: "story", id: "b-story" }, command: { type: "finish" } }],
};

describe("backlog-snapshot: the tree's files", () => {
  it("lays a dump out as a version, the stories, the epics and the events by month, and reads it back", () => {
    const files = dumpToFiles(DUMP);
    assert.deepEqual([...files.keys()].sort(), ["epics/some-epic.md.json", "events/2026-11.json", "events/2026-12.json", "stories/a-story.json", "stories/b-story.json", "version.json"]);
    assert.equal(files.get("version.json"), '{\n  "version": 3\n}\n');
    assert.equal(
      files.get("stories/a-story.json"),
      ["{", '  "a": [', "    {", '      "b": null,', '      "y": true', "    },", "    []", "  ],", '  "empty": {},', '  "note": "naïve — two\\nlines",', '  "z": 1', "}", ""].join("\n"),
    );
    assert.deepEqual((JSON.parse(files.get("events/2026-11.json")!) as { seq: number }[]).map((e) => e.seq), [1]);
    assert.deepEqual((JSON.parse(files.get("events/2026-12.json")!) as { seq: number }[]).map((e) => e.seq), [2, 3]);
    assert.deepEqual(filesToDump(files), DUMP);
    assert.deepEqual([...dumpToFiles(filesToDump(files))], [...files]);
  });

  it("lays the runner's settings out as one file beside the version, and reads them back; none when the store holds none", () => {
    const settings = { ceiling: 90, parallel: 2, reload: true, owner: null };
    const withSettings: SnapshotDump = { ...DUMP, settings };
    const files = dumpToFiles(withSettings);
    assert.ok(files.has("settings.json"));
    assert.deepEqual(JSON.parse(files.get("settings.json")!), settings);
    assert.deepEqual(filesToDump(files), withSettings);
    assert.equal(dumpToFiles(DUMP).has("settings.json"), false);
    assert.throws(() => filesToDump(new Map([...files, ["settings.json", "[]\n"]])));
  });

  it("gives equal files for equal dumps, whatever order their keys are in", () => {
    const shuffled: SnapshotDump = {
      events: DUMP.events.map((e) => ({ command: e.command, subject: { id: e.subject.id, kind: e.subject.kind }, by: e.by, at: e.at, seq: e.seq })),
      epics: DUMP.epics,
      stories: { "a-story": DUMP.stories["a-story"], "b-story": { id: "b-story", priority: { at: "2026-11-30T10:00:00.000Z", by: "user", value: 2 }, state: "ready" } },
      version: 3,
    };
    assert.deepEqual([...dumpToFiles(shuffled)], [...dumpToFiles(DUMP)]);
  });

  it("sorts keys by code unit, a number-like key among the others", () => {
    const files = dumpToFiles({ version: 1, stories: { s: { b: 1, "10": 2, "9": 3, B: 4 } }, epics: {}, events: [] });
    assert.deepEqual([...files.keys()], ["version.json", "stories/s.json"]);
    assert.equal(files.get("stories/s.json"), '{\n  "10": 2,\n  "9": 3,\n  "B": 4,\n  "b": 1\n}\n');
    assert.deepEqual(filesToDump(files), { version: 1, stories: { s: { b: 1, "10": 2, "9": 3, B: 4 } }, epics: {}, events: [] });
  });

  it("puts the events back in seq order when a later one has an earlier month", () => {
    const event = (seq: number, at: string): SnapshotDump["events"][number] => ({ seq, at, by: "user", subject: { kind: "story", id: "s" }, command: { n: seq } });
    const dump: SnapshotDump = { version: 1, stories: {}, epics: {}, events: [event(1, "2026-12-01T00:00:00Z"), event(2, "2026-11-30T00:00:00Z"), event(3, "2026-12-02T00:00:00Z")] };
    assert.deepEqual(filesToDump(dumpToFiles(dump)), dump);
  });

  it("refuses an event with no month, and files that are not a snapshot's", () => {
    const bad: SnapshotDump = { ...DUMP, events: [{ ...DUMP.events[0]!, at: "yesterday" }] };
    assert.throws(() => dumpToFiles(bad), /event 1 has no month/);
    const files = dumpToFiles(DUMP);
    assert.throws(() => filesToDump(new Map([...files].filter(([path]) => path !== "version.json"))), /no version\.json/);
    assert.throws(() => filesToDump(new Map([...files, ["version.json", "{}\n"]])), /no version number/);
    assert.throws(() => filesToDump(new Map([...files, ["README.md", "hello\n"]])), /unexpected file README\.md/);
    assert.throws(() => filesToDump(new Map([...files, ["stories/a-story.json", "{ nope"]])), /stories\/a-story\.json is not JSON/);
    assert.throws(() => filesToDump(new Map([...files, ["events/2026-12.json", '{"seq": 1}']])), /not a list of events/);
  });
});

describe("backlog-snapshot: the ref", () => {
  const real: SnapshotGit = { run: gitRaw, input: gitInput };
  /** A folder holding a bare origin and a clone of it with one commit pushed, built once and copied into each test's `dir`. */
  let template: string;
  let dir: string;
  let origin: string;
  let clone: string;

  const must = (cwd: string, ...args: string[]): string => {
    const r = spawnSync("git", args, { cwd, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };

  /** A clone of `origin` under the test's folder, with a local identity and no hooks. */
  function cloneOrigin(name: string): string {
    const root = join(dir, name);
    // `--config` writes each setting into the new clone's own config, as `git config` there would; no sample hooks to copy.
    const config = [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]].flatMap(([k, v]) => ["--config", `${k}=${v}`]);
    must(dir, "clone", "-q", "--template=", ...config, origin, root);
    return root;
  }

  /** The commit the snapshot ref names in `repo` (a clone or the bare origin), or null. */
  const tip = (repo: string): string | null => must(repo, "for-each-ref", "--format=%(objectname)", SNAPSHOT_REF) || null;

  /** Everything a snapshot must leave alone in a checkout: HEAD, the branches, the index, the status and the files. */
  const checkout = (repo: string): string[] => [
    must(repo, "rev-parse", "HEAD"),
    must(repo, "for-each-ref", "refs/heads", "refs/remotes"),
    must(repo, "ls-files", "-s"),
    must(repo, "status", "--porcelain=v1", "--untracked-files=all"),
    readdirSync(repo).sort().join(" "),
  ];

  const snapshot = (repo: string, dump: SnapshotDump, message = "snapshot"): string => {
    const r = commitSnapshot(repo, dumpToFiles(dump), message);
    assert.ok(r.ok, r.ok ? "" : r.out);
    return r.commit;
  };

  before(() => {
    dir = template = mkdtempSync(join(tmpdir(), "backlog-snapshot-template-"));
    origin = join(dir, "origin.git");
    must(dir, "init", "-q", "--bare", "-b", "main", "--template=", origin);
    clone = cloneOrigin("clone");
    must(clone, "checkout", "-q", "-B", "main");
    writeFileSync(join(clone, "a.txt"), "a\n");
    must(clone, "add", "-A");
    must(clone, "commit", "-q", "-m", "fixture");
    must(clone, "push", "-q", "origin", "main");
  });

  after(() => rmSync(template, { recursive: true, force: true }));

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "backlog-snapshot-test-"));
    cpSync(template, dir, { recursive: true });
    origin = join(dir, "origin.git");
    clone = join(dir, "clone");
    // The copy's clone still names the template's origin.
    must(clone, "remote", "set-url", "origin", origin);
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("commits a snapshot and leaves the status clean, the working tree and the index untouched", () => {
    const clean = checkout(clone);
    assert.equal(must(clone, "status", "--porcelain=v1"), "");
    const first = commitSnapshot(clone, dumpToFiles(DUMP), "backlog snapshot 1");
    assert.ok(first.ok && first.made);
    assert.deepEqual(checkout(clone), clean);
    assert.equal(must(clone, "status", "--porcelain=v1"), "");
    assert.equal(tip(clone), first.commit);
    assert.equal(must(clone, "log", "-1", "--format=%s|%P", SNAPSHOT_REF), "backlog snapshot 1|");
    assert.equal(
      must(clone, "ls-tree", "-r", "--name-only", SNAPSHOT_REF),
      ["epics/some-epic.md.json", "events/2026-11.json", "events/2026-12.json", "stories/a-story.json", "stories/b-story.json", "version.json"].join("\n"),
    );
    assert.deepEqual(readSnapshot(clone), dumpToFiles(DUMP));
    assert.equal(must(clone, "fsck", "--no-dangling", "--strict"), "");

    // A checkout with a staged change, an unstaged one and an untracked file keeps all three.
    writeFileSync(join(clone, "staged.txt"), "staged\n");
    must(clone, "add", "staged.txt");
    writeFileSync(join(clone, "a.txt"), "changed\n");
    writeFileSync(join(clone, "untracked.txt"), "new\n");
    const dirty = checkout(clone);
    assert.ok(commitSnapshot(clone, dumpToFiles(LATER), "backlog snapshot 2").ok);
    assert.deepEqual(checkout(clone), dirty);
  });

  it("stores text byte for byte, whatever line-ending rule the clone has", () => {
    must(clone, "config", "core.autocrlf", "true");
    const files = new Map([["notes/a b.json", '"one\\r\\n"\r\n'], ["notes/deep/é.json", "{}\n"], ["top.json", ""]]);
    assert.ok(commitSnapshot(clone, files, "odd names").ok);
    assert.deepEqual(readSnapshot(clone), files);
  });

  it("builds a second snapshot on the first, and pushes it as a fast-forward", () => {
    const first = snapshot(clone, DUMP);
    assert.deepEqual(pushSnapshot(clone), { ok: true });
    assert.equal(tip(origin), first);
    const second = snapshot(clone, LATER);
    assert.notEqual(second, first);
    assert.equal(must(clone, "rev-parse", `${SNAPSHOT_REF}^`), first);
    assert.equal(must(clone, "rev-list", "--count", SNAPSHOT_REF), "2");
    assert.deepEqual(pushSnapshot(clone), { ok: true });
    assert.equal(tip(origin), second);
    assert.deepEqual(pushSnapshot(clone), { ok: true }, "a push with nothing new");
    assert.deepEqual(filesToDump(readSnapshot(clone)!), LATER);
  });

  it("makes no commit for an unchanged dump", () => {
    const first = snapshot(clone, DUMP);
    const again = commitSnapshot(clone, dumpToFiles(structuredClone(DUMP)), "again");
    assert.deepEqual(again, { ok: true, commit: first, made: false });
    assert.equal(tip(clone), first);
    assert.equal(must(clone, "rev-list", "--count", SNAPSHOT_REF), "1");
  });

  it("says a clone and an origin have no snapshot before the first one", () => {
    assert.equal(readSnapshot(clone), null);
    assert.deepEqual(fetchSnapshot(clone), { ok: true, found: false });
    assert.equal(tip(clone), null);
    const push = pushSnapshot(clone);
    assert.ok(!push.ok && push.reason === "other", JSON.stringify(push));
  });

  it("says whether a clone has a snapshot from its ref alone", () => {
    const calls: string[] = [];
    const counting: SnapshotGit = { run: (cwd, ...args) => (calls.push(args[0]!), gitRaw(cwd, ...args)), input: (cwd, input, ...args) => (calls.push(args[0]!), gitInput(cwd, input, ...args)) };
    assert.equal(hasSnapshot(clone, counting), false);
    snapshot(clone, DUMP);
    assert.equal(hasSnapshot(clone, counting), true);
    assert.deepEqual(calls, ["for-each-ref", "for-each-ref"], "no tree or blob is read");
  });

  it("reads the snapshot's events alone, from every month, in seq order", () => {
    const blobs: string[] = [];
    const counting: SnapshotGit = {
      run: gitRaw,
      input: (cwd, input, ...args) => (args[0] === "cat-file" && blobs.push(...input.trim().split("\n")), gitInput(cwd, input, ...args)),
    };
    assert.equal(readSnapshotEvents(clone, counting), null);
    // A later event with an earlier month: its seq is the last, though its file is not the newest.
    const late = { seq: 5, at: "2026-11-02T00:00:00.000Z", by: "user", subject: { kind: "story" as const, id: "a-story" }, command: { type: "late" } };
    snapshot(clone, { ...LATER, events: [...LATER.events, late] });
    const events = readSnapshotEvents(clone, counting)!;
    assert.deepEqual(events.map((e) => e.seq), [1, 2, 3, 4, 5]);
    assert.deepEqual(events.at(-1), late);
    const ids = (path: string): string => must(clone, "rev-parse", `${SNAPSHOT_REF}:${path}`);
    assert.deepEqual(blobs.sort(), [ids("events/2026-11.json"), ids("events/2026-12.json")].sort(), "only the events files' blobs are read");
    snapshot(clone, { ...DUMP, events: [] });
    assert.deepEqual(readSnapshotEvents(clone), [], "a snapshot with no events");
  });

  it("fetches the snapshot into a second clone that has none, and reads the same files", () => {
    snapshot(clone, DUMP);
    const pushed = snapshot(clone, LATER);
    assert.deepEqual(pushSnapshot(clone), { ok: true });
    const other = cloneOrigin("other");
    assert.equal(tip(other), null, "a plain clone does not bring the ref");
    assert.equal(readSnapshot(other), null);
    assert.deepEqual(fetchSnapshot(other), { ok: true, found: true });
    assert.equal(tip(other), pushed);
    assert.deepEqual(readSnapshot(other), dumpToFiles(LATER));
    assert.deepEqual(filesToDump(readSnapshot(other)!), LATER);
    assert.deepEqual(fetchSnapshot(other), { ok: true, found: true }, "a fetch with nothing new");
    assert.equal(must(other, "status", "--porcelain=v1"), "");
  });

  it("refuses the push of a clone that committed a snapshot without fetching, and leaves origin's ref", () => {
    const pushed = snapshot(clone, DUMP);
    assert.deepEqual(pushSnapshot(clone), { ok: true });
    const other = cloneOrigin("other");
    const own = snapshot(other, LATER);
    assert.notEqual(own, pushed);
    const push = pushSnapshot(other);
    assert.ok(!push.ok, "the push is refused");
    assert.equal(push.reason, "not-fast-forward", push.out);
    assert.match(push.out, /rejected/);
    assert.equal(tip(origin), pushed);
    assert.equal(tip(other), own);

    // A fetch does not replace the diverged snapshot either, and a push after it is still refused.
    const fetch = fetchSnapshot(other);
    assert.ok(!fetch.ok && fetch.reason === "not-fast-forward", JSON.stringify(fetch));
    assert.equal(tip(other), own);
    const again = pushSnapshot(other);
    assert.ok(!again.ok && again.reason === "not-fast-forward", JSON.stringify(again));
    assert.equal(tip(origin), pushed);
  });

  it("does not move the ref back when a clone is ahead of origin", () => {
    snapshot(clone, DUMP);
    assert.deepEqual(pushSnapshot(clone), { ok: true });
    const ahead = snapshot(clone, LATER);
    const fetch = fetchSnapshot(clone);
    assert.ok(!fetch.ok && fetch.reason === "not-fast-forward", JSON.stringify(fetch));
    assert.equal(tip(clone), ahead);
  });

  it("reports a push that fails for another reason as other", () => {
    snapshot(clone, DUMP);
    must(clone, "remote", "set-url", "origin", join(dir, "gone.git"));
    const push = pushSnapshot(clone);
    assert.ok(!push.ok && push.reason === "other" && push.out.length > 0, JSON.stringify(push));
    const fetch = fetchSnapshot(clone);
    assert.ok(!fetch.ok && fetch.reason === "other" && fetch.out.length > 0, JSON.stringify(fetch));
  });

  it("fails, keeping the other writer's commit, when the ref moves while a snapshot is built", () => {
    const first = snapshot(clone, DUMP);
    let theirs = "";
    // Another writer commits its own snapshot after this one read the ref and before it moves it.
    const racing: SnapshotGit = {
      input: gitInput,
      run: (cwd, ...args) => {
        if (args[0] === "update-ref") theirs = snapshot(cwd, { ...LATER, version: 4 }, "theirs");
        return gitRaw(cwd, ...args);
      },
    };
    const r = commitSnapshot(clone, dumpToFiles(LATER), "mine", racing);
    assert.ok(!r.ok, "the second writer fails");
    assert.match(r.out, /git update-ref failed/);
    assert.notEqual(theirs, first);
    assert.equal(tip(clone), theirs);
    assert.equal(must(clone, "log", "-1", "--format=%s", SNAPSHOT_REF), "theirs");
  });

  it("fails when the first snapshot finds a ref another writer just made", () => {
    let theirs = "";
    const racing: SnapshotGit = {
      input: gitInput,
      run: (cwd, ...args) => {
        if (args[0] === "update-ref") theirs = snapshot(cwd, DUMP, "theirs");
        return gitRaw(cwd, ...args);
      },
    };
    const r = commitSnapshot(clone, dumpToFiles(LATER), "mine", racing);
    assert.ok(!r.ok && /git update-ref failed/.test(r.out), JSON.stringify(r));
    assert.equal(tip(clone), theirs);
  });

  it("reads every git result: a failed command is a failure, and the scratch folder is removed either way", () => {
    const scratch: string[] = [];
    const watching = (fail: string | null): SnapshotGit => ({
      run: (cwd, ...args) => (args[0] === fail ? { ok: false, out: `no ${fail}`, reason: "other" } : gitRaw(cwd, ...args)),
      input: (cwd, input, ...args) => {
        if (args[0] === "hash-object") {
          const first = input.split("\n")[0]!;
          assert.ok(existsSync(first), "the files are on disk while git hashes them");
          scratch.push(dirname(first));
        }
        return args[0] === fail ? { ok: false, out: `no ${fail}`, reason: "other" } : gitInput(cwd, input, ...args);
      },
    });
    for (const fail of ["for-each-ref", "hash-object", "mktree", "commit-tree", "update-ref"]) {
      const r = commitSnapshot(clone, dumpToFiles(DUMP), "never", watching(fail));
      assert.ok(!r.ok && r.out.includes(`git ${fail} failed`) && r.out.includes(`no ${fail}`), `${fail}: ${JSON.stringify(r)}`);
      assert.equal(tip(clone), null, fail);
    }
    assert.ok(commitSnapshot(clone, dumpToFiles(DUMP), "first", watching(null)).ok);
    const parentTree = commitSnapshot(clone, dumpToFiles(LATER), "never", watching("rev-parse"));
    assert.ok(!parentTree.ok && parentTree.out.includes("git rev-parse failed"), JSON.stringify(parentTree));
    assert.equal(scratch.length, 5, "every call that reached hash-object");
    for (const folder of scratch) {
      assert.ok(!folder.startsWith(clone), "the scratch folder is outside the checkout");
      assert.ok(!existsSync(folder), `${folder} is removed`);
    }
    for (const fail of ["for-each-ref", "ls-tree", "cat-file"]) {
      assert.throws(() => readSnapshot(clone, watching(fail)), new RegExp(`git ${fail} failed.*no ${fail}`), fail);
      assert.throws(() => readSnapshotEvents(clone, watching(fail)), new RegExp(`git ${fail} failed.*no ${fail}`), fail);
    }
    assert.deepEqual(readSnapshot(clone, real), dumpToFiles(DUMP));
  });

  it("throws on a path a tree cannot hold, and writes nothing", () => {
    for (const path of ["../out.json", "/abs.json", "a//b.json", "stories/", ".git/config", "a/./b.json"]) {
      assert.throws(() => commitSnapshot(clone, new Map([[path, "{}\n"]]), "bad"), /not a path a tree can hold/, path);
    }
    assert.throws(() => commitSnapshot(clone, new Map([["a", "1"], ["a/b", "2"]]), "bad"), /is under a file/);
    assert.throws(() => commitSnapshot(clone, new Map([["a/b", "2"], ["a", "1"]]), "bad"), /is there twice/);
    assert.equal(tip(clone), null);
  });
});
