import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it, mock, type Mock } from "node:test";

import { commitSnapshot, dumpToFiles, fetchSnapshot, filesToDump, hasSnapshot, pushSnapshot, readSnapshot, readSnapshotEvents, SNAPSHOT_REF, type SnapshotDump, type SnapshotGit } from "./backlog-snapshot.ts";
import { gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import { gitInput, type GitInputRun, gitRaw, type GitResult } from "./git-run.ts";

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
  const REF_LIST = `for-each-ref --format=%(refname) %(objectname) ${SNAPSHOT_REF}`;
  const BLOB_A = "a".repeat(40);
  const BLOB_B = "b".repeat(40);

  /** A mocked `input` call: each command's stdout from `answers` by its first word, given the text on its stdin. */
  const mockInput = (answers: Record<string, (input: string) => string | GitResult>) =>
    mock.fn<GitInputRun>((cwd, input, ...args) => {
      const answer = answers[args[0]!];
      if (!answer) throw new Error(`no answer for git ${args.join(" ")} (in ${cwd})`);
      const given = answer(input);
      return typeof given === "string" ? { ok: true, out: given } : given;
    });

  /** The scratch files each hash-object was given, read while they are on disk. */
  let hashed: { path: string; text: string }[] = [];
  /** Git for `commitSnapshot` of `version.json` and `stories/s.json`: blob ids by file, a tree id by folder, commit `c1`. */
  const committing = (refList: string, over: Record<string, GitResult> = {}): SnapshotGit & { run: GitMock; input: Mock<GitInputRun> } => {
    hashed = [];
    return {
      run: mockGit({ [REF_LIST]: refList, "rev-parse --verify": "tree-root\n", "commit-tree": "c1\n", "update-ref": "", ...over }),
      input: mockInput({
        "hash-object": (input) => {
          hashed = input.split("\n").filter(Boolean).map((path) => ({ path, text: readFileSync(path, "utf8") }));
          return over["hash-object"] ?? `${BLOB_A}\n${BLOB_B}\n`;
        },
        mktree: (input) => over["mktree"] ?? (input.includes("\tstories\0") ? "tree-root\n" : "tree-stories\n"),
      }),
    };
  };
  const FILES = new Map([["version.json", "{}\n"], ["stories/s.json", "naïve\r\n"]]);
  const inputCalls = (git: { input: Mock<GitInputRun> }): [string, string][] => git.input.mock.calls.map((c) => [c.arguments.slice(2).join(" "), c.arguments[1]]);

  it("writes the files as blobs and a tree per folder, commits it with no parent and moves the ref from nothing", () => {
    const git = committing("");
    // The tree holds `tree-root`, so the ref's own tree is changed by a commit with no parent.
    assert.deepEqual(commitSnapshot("/repo", FILES, "backlog snapshot 1", git), { ok: true, commit: "c1", made: true });
    assert.deepEqual(gitCalls(git.run), [REF_LIST, "commit-tree tree-root -m backlog snapshot 1", `update-ref ${SNAPSHOT_REF} c1 00`]);
    assert.deepEqual(inputCalls(git), [
      ["hash-object -w --no-filters --stdin-paths", hashed.map((f) => `${f.path}\n`).join("")],
      ["mktree -z", `100644 blob ${BLOB_B}\ts.json\0`],
      ["mktree -z", `040000 tree tree-stories\tstories\u0000100644 blob ${BLOB_A}\tversion.json\0`],
    ]);
    assert.deepEqual(hashed.map((f) => f.text), ["{}\n", "naïve\r\n"]);
    assert.ok(hashed.every((f) => !f.path.startsWith("/repo") && !existsSync(dirname(f.path))), "the scratch folder is outside the checkout, and removed");
  });

  it("builds on the ref's commit, and makes no commit when the tree is the one it holds", () => {
    const changed = committing(`${SNAPSHOT_REF} p1\n`, { "rev-parse --verify": { ok: true, out: "tree-old\n" } });
    assert.deepEqual(commitSnapshot("/repo", FILES, "next", changed), { ok: true, commit: "c1", made: true });
    assert.deepEqual(gitCalls(changed.run), [REF_LIST, "rev-parse --verify p1^{tree}", "commit-tree tree-root -p p1 -m next", `update-ref ${SNAPSHOT_REF} c1 p1`]);
    const same = committing(`${SNAPSHOT_REF} p1\n`);
    assert.deepEqual(commitSnapshot("/repo", FILES, "again", same), { ok: true, commit: "p1", made: false });
    assert.deepEqual(gitCalls(same.run), [REF_LIST, "rev-parse --verify p1^{tree}"]);
  });

  it("fails on any failed command, the ref unmoved and the scratch folder removed", () => {
    const no = (what: string): GitResult => gitFail(`no ${what}`);
    for (const fail of [REF_LIST, "rev-parse --verify", "hash-object", "mktree", "commit-tree", "update-ref"]) {
      const git = committing(`${SNAPSHOT_REF} p1\n`, { "rev-parse --verify": { ok: true, out: "tree-old\n" }, [fail]: no(fail) });
      const r = commitSnapshot("/repo", FILES, "never", git);
      const word = fail.split(" ")[0]!;
      assert.deepEqual(r, { ok: false, out: `git ${word} failed in /repo (other): no ${fail}` });
      assert.ok(hashed.every((f) => !existsSync(dirname(f.path))), fail);
    }
    const short = committing("", { "hash-object": { ok: true, out: `${BLOB_A}\n` } });
    assert.deepEqual(commitSnapshot("/repo", FILES, "never", short), { ok: false, out: "git hash-object failed in /repo: 2 files gave 1 object ids" });
  });

  it("throws on a path a tree cannot hold, and runs no git", () => {
    const git = { run: mockGit(), input: mockInput({}) };
    for (const path of ["../out.json", "/abs.json", "a//b.json", "stories/", ".git/config", "a/./b.json"]) {
      assert.throws(() => commitSnapshot("/repo", new Map([[path, "{}\n"]]), "bad", git), /not a path a tree can hold/, path);
    }
    assert.throws(() => commitSnapshot("/repo", new Map([["a", "1"], ["a/b", "2"]]), "bad", git), /is under a file/);
    assert.throws(() => commitSnapshot("/repo", new Map([["a/b", "2"], ["a", "1"]]), "bad", git), /is there twice/);
    assert.equal(git.run.mock.callCount() + git.input.mock.callCount(), 0);
  });

  it("pushes and fetches the ref never forced, reading a refusal that is not a fast-forward from git's message", () => {
    const REFSPEC = `${SNAPSHOT_REF}:${SNAPSHOT_REF}`;
    const rejected = gitFail(` ! [rejected]        ${REFSPEC} (fetch first)\nerror: failed to push`);
    const outcomes = (answer: string | GitResult) => {
      const run = mockGit({ push: answer, fetch: answer });
      const out = [pushSnapshot("/repo", { run, input: mockInput({}) }), fetchSnapshot("/repo", { run, input: mockInput({}) })];
      assert.deepEqual(gitCalls(run), [`push origin ${REFSPEC}`, `fetch --no-tags origin ${REFSPEC}`]);
      return out;
    };
    assert.deepEqual(outcomes(""), [{ ok: true }, { ok: true, found: true }]);
    assert.deepEqual(outcomes(rejected), [{ ok: false, reason: "not-fast-forward", out: rejected.out }, { ok: false, reason: "not-fast-forward", out: rejected.out }]);
    assert.deepEqual(outcomes(gitFail("fatal: no such remote")), [{ ok: false, reason: "other", out: "fatal: no such remote" }, { ok: false, reason: "other", out: "fatal: no such remote" }]);
    // A fetch of a ref origin does not have says origin has no snapshot.
    assert.deepEqual(fetchSnapshot("/repo", { run: mockGit({ fetch: gitFail("couldn't find remote ref", "no-such-ref") }), input: mockInput({}) }), { ok: true, found: false });
  });

  it("reads the ref's tree with one cat-file for every blob, its events alone in seq order, and the ref alone for hasSnapshot", () => {
    const event = (seq: number, at: string) => ({ seq, at, by: "user", subject: { kind: "story", id: "s" }, command: { n: seq } });
    const nov = `${JSON.stringify([event(1, "2026-11-01T00:00:00Z"), event(3, "2026-11-02T00:00:00Z")])}\n`;
    const dec = `${JSON.stringify([event(2, "2026-12-01T00:00:00Z")])}\n`;
    const text = "naïve\r\n";
    const tree = `100644 blob ${BLOB_A}\tevents/2026-11.json\u0000100644 blob ${BLOB_B}\tevents/2026-12.json\u0000100644 blob ${"c".repeat(40)}\tnotes/é.json\0`;
    const batch = (blobs: [string, string][]): string => blobs.map(([id, body]) => `${id} blob ${Buffer.byteLength(body)}\n${body}\n`).join("");
    const reading = (catFile: (input: string) => string | GitResult = () => batch([[BLOB_A, nov], [BLOB_B, dec], ["c".repeat(40), text]])) => ({
      run: mockGit({ [REF_LIST]: `${SNAPSHOT_REF} c1\n`, "ls-tree": (args) => (args.includes("events/") ? tree.split("\0").slice(0, 2).join("\0") + "\0" : tree) }),
      input: mockInput({ "cat-file": catFile }),
    });
    const all = reading();
    assert.deepEqual(readSnapshot("/repo", all), new Map([["events/2026-11.json", nov], ["events/2026-12.json", dec], ["notes/é.json", text]]));
    assert.deepEqual(gitCalls(all.run), [REF_LIST, "ls-tree -r -z --full-tree c1"]);
    assert.deepEqual(inputCalls(all), [["cat-file --batch", `${BLOB_A}\n${BLOB_B}\n${"c".repeat(40)}\n`]]);

    const events = reading(() => batch([[BLOB_A, nov], [BLOB_B, dec]]));
    assert.deepEqual(readSnapshotEvents("/repo", events)?.map((e) => e.seq), [1, 2, 3]);
    assert.deepEqual(gitCalls(events.run), [REF_LIST, "ls-tree -r -z --full-tree c1 -- events/"]);

    assert.throws(() => readSnapshot("/repo", reading(() => `${BLOB_A} missing\n`)), /git cat-file in \/repo: unexpected header/);
    assert.throws(() => readSnapshot("/repo", reading(() => gitFail("no cat-file"))), /git cat-file failed in \/repo \(other\): no cat-file/);

    const none = { run: mockGit({ [REF_LIST]: "" }), input: mockInput({}) };
    assert.deepEqual([readSnapshot("/repo", none), readSnapshotEvents("/repo", none), hasSnapshot("/repo", none)], [null, null, false]);
    const one = { run: mockGit({ [REF_LIST]: `${SNAPSHOT_REF} c1\n` }), input: mockInput({}) };
    assert.equal(hasSnapshot("/repo", one), true);
    assert.deepEqual(gitCalls(one.run), [REF_LIST], "no tree or blob is read");
  });

  describe("in a real repository", () => {
    let repo: string;
    before(() => {
      repo = mkdtempSync(join(tmpdir(), "backlog-snapshot-"));
    });
    after(() => rmSync(repo, { recursive: true, force: true }));

    it("commits a snapshot, reads back its files and its events, and leaves the checkout's status clean", () => {
      const init = gitRaw(repo, "init", "-q", "--template=");
      assert.ok(init.ok, init.out);
      const first = commitSnapshot(repo, dumpToFiles(DUMP), "backlog snapshot 1");
      assert.ok(first.ok && first.made, JSON.stringify(first));
      assert.deepEqual(commitSnapshot(repo, dumpToFiles(LATER), "backlog snapshot 2", { run: gitRaw, input: gitInput }), { ok: true, commit: gitRaw(repo, "rev-parse", SNAPSHOT_REF).out.trim(), made: true });
      assert.deepEqual(readSnapshot(repo), dumpToFiles(LATER));
      assert.deepEqual(readSnapshotEvents(repo), LATER.events);
      assert.deepEqual(gitRaw(repo, "status", "--porcelain=v1"), { ok: true, out: "" });
    });
  });
});
