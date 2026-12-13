import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { commitSnapshot, dumpToFiles, filesToDump, SNAPSHOT_REF, type SnapshotDump, type SnapshotGit } from "./backlog-snapshot.ts";
import { replay } from "./git-replay.ts";
import { DUMP, LATER, ODD_FILES, SCENES } from "./git-scenes/backlog-snapshot.ts";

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
  const REF_LIST = ["for-each-ref", "--format=%(refname) %(objectname)", SNAPSHOT_REF];
  const REFSPEC = `${SNAPSHOT_REF}:${SNAPSHOT_REF}`;

  it("writes the files as blobs and a tree per folder, commits on the ref's commit or none, and makes no commit for the tree it holds", () => {
    const { result: r } = replay(SCENES, "commits");
    assert.deepEqual(r.none, [null, null, false]);
    assert.deepEqual([r.first, r.same, r.later], [{ ok: true, commit: r.parent, made: true }, { ok: true, commit: r.parent, made: false }, { ok: true, commit: r.head, made: true }]);
    const tree = (calls: string[][]): string => calls.find((a) => a[0] === "commit-tree")![1]!;
    assert.deepEqual(r.firstCalls, [
      REF_LIST,
      ["hash-object", "-w", "--no-filters", "--stdin-paths"],
      ...Array.from({ length: 3 }, () => ["mktree", "-z"]),
      ["commit-tree", tree(r.firstCalls), "-m", "backlog snapshot 1"],
      ["update-ref", SNAPSHOT_REF, r.parent, "0".repeat(40)],
    ]);
    assert.deepEqual(r.sameCalls.map((a) => a[0]), ["for-each-ref", "rev-parse", "hash-object", "mktree", "mktree", "mktree"]);
    assert.deepEqual(r.laterCalls.slice(-2), [["commit-tree", tree(r.laterCalls), "-p", r.parent, "-m", "backlog snapshot 2"], ["update-ref", SNAPSHOT_REF, r.head, r.parent]]);
    assert.ok(r.scratchGone, "the scratch folder is outside the checkout, and removed");
    assert.deepEqual(r.status, "", "the checkout's status stays clean");
  });

  it("reads the ref's tree byte for byte, its events alone in seq order, and the ref alone for hasSnapshot", () => {
    const { result: r } = replay(SCENES, "commits");
    assert.deepEqual(r.odd, ODD_FILES);
    assert.deepEqual(r.files, dumpToFiles(LATER));
    assert.deepEqual(r.events, LATER.events);
    assert.deepEqual(r.eventTree, ["ls-tree", "-r", "-z", "--full-tree", r.head, "--", "events/"]);
    assert.equal(r.has, true);
  });

  it("fails on any failed command, the ref unmoved and the scratch folder removed, and throws on a blob the store lacks", () => {
    const { result: r, root } = replay(SCENES, "fails");
    assert.deepEqual([r.onBlob.ref, r.onTree.ref, r.locked.ref], [r.blob, r.tree, ""]);
    assert.match(r.onBlob.result.ok ? "" : r.onBlob.result.out, new RegExp(`^git rev-parse failed in ${root} \\(no-such-ref\\): error: ${r.blob}\\^\\{tree\\}`));
    assert.deepEqual(r.onTree.result, { ok: false, out: `git commit-tree failed in ${root} (other): fatal: ${r.tree} is not a valid 'commit' object` });
    assert.match(r.locked.result.ok ? "" : r.locked.result.out, new RegExp(`^git update-ref failed in ${root} \\(other\\): fatal: update_ref failed for ref '${SNAPSHOT_REF}'`));
    assert.equal(r.made.ok, true);
    assert.match(r.missing, new RegExp(`^git cat-file in ${root}: unexpected header "[0-9a-f]{40} missing"$`));
    assert.ok(r.scratchGone);
  });

  it("fails every read and the commit in a folder that is no repo, on the ref's read", () => {
    const { result: r, root } = replay(SCENES, "noRepo");
    const out = `git for-each-ref failed in ${root} (other): fatal: not a git repository (or any of the parent directories): .git`;
    assert.deepEqual(r, { commit: { ok: false, out }, read: out, has: out, calls: [REF_LIST, REF_LIST, REF_LIST] });
  });

  it("throws on a path a tree cannot hold, and runs no git", () => {
    const git: SnapshotGit = { run: () => assert.fail("git ran"), input: () => assert.fail("git ran") };
    for (const path of ["../out.json", "/abs.json", "a//b.json", "stories/", ".git/config", "a/./b.json"]) {
      assert.throws(() => commitSnapshot("/repo", new Map([[path, "{}\n"]]), "bad", git), /not a path a tree can hold/, path);
    }
    assert.throws(() => commitSnapshot("/repo", new Map([["a", "1"], ["a/b", "2"]]), "bad", git), /is under a file/);
    assert.throws(() => commitSnapshot("/repo", new Map([["a/b", "2"], ["a", "1"]]), "bad", git), /is there twice/);
  });

  it("pushes and fetches the ref never forced, reading a refusal that is not a fast-forward from git's message", () => {
    const { result: r } = replay(SCENES, "remote");
    assert.deepEqual(r.calls, [["fetch", "--no-tags", "origin", REFSPEC], ["push", "origin", REFSPEC]]);
    assert.deepEqual([r.before, r.pushed], [{ ok: true, found: false }, { push: { ok: true }, fetch: { ok: true, found: true } }]);
    assert.deepEqual([r.diverged.push.ok || r.diverged.push.reason, r.diverged.fetch.ok || r.diverged.fetch.reason], ["not-fast-forward", "not-fast-forward"]);
    assert.notEqual(r.head, r.originRef, "origin's ref is left as it was");
    assert.deepEqual([r.gone.push.ok || r.gone.push.reason, r.gone.fetch.ok || r.gone.fetch.reason], ["other", "other"]);
  });
});
