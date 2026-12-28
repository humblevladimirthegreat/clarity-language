import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { DoctorLine } from "./backlog-doctor.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/backlog-doctor.ts";
import { DONE_STORIES_DIR, EPICS_DIR, EPICS_READY_DIR, STORIES_DIR } from "./plan-paths.ts";

/** Each line's check, subject, severity and fix. */
const brief = (lines: readonly DoctorLine[]): string[][] => lines.map((l) => [l.check, l.subject, l.severity, l.fix]);

describe("backlog doctor", () => {
  const { tips, lines } = replay(SCENES, "cases").result;
  const short = (name: string): string => tips[name]!.slice(0, 12);

  it("finds nothing when parks, cloud runs and the backup agree with the files, origin and the watchers", () => {
    assert.deepEqual(lines.agree, []);
  });

  it("settles a park's answer the file has and the store lacks, and stops on one the file lacks", () => {
    const parks = lines.parks;
    assert.deepEqual(brief(parks), [
      ["decision", "filed", "note", "npm run backlog -- decide filed 1 --accept"],
      ["decision", "filed", "note", 'npm run backlog -- decide filed 2 "only on Sundays"'],
      ["decision", "stored", "stop", 'npm run backlog -- decide stored 2 "later"'],
      ["decision", "e.md", "note", 'npm run backlog -- decide e.md 2 "drop it"'],
    ]);
    assert.deepEqual(
      parks.map((l) => l.settle),
      [
        { kind: "decision-answered", subject: { kind: "story", id: "filed" }, n: 1, text: "yes", accepted: true, at: "2026-12-03T00:00:00.000Z" },
        { kind: "decision-answered", subject: { kind: "story", id: "filed" }, n: 2, text: "only on Sundays", accepted: false, at: "2026-12-03T00:00:00.000Z" },
        undefined,
        { kind: "decision-answered", subject: { kind: "epic", id: "e.md" }, n: 2, text: "drop it", accepted: false, at: "2026-12-03T00:00:00.000Z" },
      ],
    );
  });

  it("notes a cloud story's branch gone from origin, a cloud story with no watcher, and a watcher of a story not in the cloud", () => {
    const cloud = lines.cloud;
    assert.deepEqual(brief(cloud), [
      ["watcher", "ahead", "note", "npm run run-story -- --watch ahead"],
      ["cloud", "gone", "note", `git push origin ${tips["c-gone"]}:refs/heads/run/gone`],
      ["watcher", "todo1", "note", "kill 102"],
    ]);
    assert.match(cloud[0]!.problem, new RegExp(`run/ahead on origin is at ${short("c-new")}, past the copied ${short("c-old")}`));
  });

  it("stops on a claim whose worktree or branch is missing, until its landing has merged", () => {
    const claims = lines.claims;
    assert.deepEqual(brief(claims), [
      ["branch", "neither", "stop", "git branch run/neither <commit> (the claim's last commit, from `git reflog`), or npm run run-story -- neither --release"],
      ["worktree", "neither", "stop", "git worktree add .claude/worktrees/neither run/neither"],
      ["branch", "nobr", "stop", "git -C .claude/worktrees/nobr switch -c run/nobr"],
      ["worktree", "nowt", "stop", "git worktree add .claude/worktrees/nowt run/nowt"],
    ]);
    assert.match(claims[2]!.problem, /nobr is claimed by a session build, and there is no branch run\/nobr/);
  });

  it("notes a claim with no transcript activity past STALE_MS, by the clock it is given", () => {
    const stale = lines.stale;
    assert.deepEqual(brief(stale), [
      ["claim", "idle", "note", "resume one of its sessions (s-idle), or npm run run-story -- idle --release"],
      ["claim", "silent", "note", "resume one of its sessions (s-silent), or npm run run-story -- silent --release"],
    ]);
    assert.match(stale[0]!.problem, /idle is claimed by a session build since 2026-12-11T00:00:00Z, and its sessions are stale \(active 6 h ago, stale\)/);
    assert.match(stale[1]!.problem, /\(no activity seen, stale\)/);
  });

  it("notes the backup's distance from the store", () => {
    assert.deepEqual(
      lines.backupBehind.map((l) => [l.check, l.subject, l.severity, l.fix, l.problem, l.behind]),
      [["backup", "store", "note", "npm run backlog -- backup", "the store's last event is 51, and the backup's 1: 50 events are not backed up, the oldest from 2026-12-11T10:00:00Z", 50]],
    );
    assert.deepEqual(lines.backupFew, [], "49 events behind, all of them new, is no note");
    assert.deepEqual(lines.backupOld.map((l) => [l.problem, l.behind]), [["the store's last event is 4, and the backup's 1: 3 events are not backed up, the oldest from 2026-12-10T10:00:00Z", 3]]);
    assert.deepEqual(lines.backupYoung, [], "a backup that trails by under a day is no note");
    assert.deepEqual(lines.backupNone.map((l) => [l.check, l.fix, l.behind]), [["backup", "npm run backlog -- backup", undefined]]);
    assert.deepEqual(lines.backupEmpty, [], "an empty store needs no backup");
    assert.deepEqual(lines.backupAhead.map((l) => [l.check, l.fix, l.behind]), [["backup", "npm run backlog -- state-log", undefined]]);
    assert.deepEqual(lines.backupUnread.map((l) => [l.check, l.problem]), [["backup", "the backup could not be read: no cat-file"]]);
  });

  it("stops on each merge driver .gitattributes names that git's config lacks, and not on git's own", () => {
    assert.deepEqual(brief(lines.driversSome), [
      ["merge-driver", "ageben-lexicon", "stop", "git config merge.ageben-lexicon.driver '<command> %O %A %B'"],
      ["merge-driver", "other", "stop", "git config merge.other.driver '<command> %O %A %B'"],
    ]);
    assert.deepEqual(lines.driversPrepared!.map((l) => l.fix), ["npm run prepare", "npm run prepare"]);
    assert.deepEqual(lines.driversAll, []);
  });

  it("gives one line for each mismatch, naming its check and its fix", () => {
    const mismatch = lines.mismatch;
    const gone = mismatch.find((l) => l.subject === "gone")!;
    assert.match(gone.fix, new RegExp(`^git checkout .*-- ${STORIES_DIR}/gone\\.md$`));
    assert.deepEqual(
      mismatch.map((l) => [l.check, l.subject, l.severity, l === gone ? "" : l.fix]),
      [
        ["folder", "folder", "note", `git mv ${STORIES_DIR}/folder.md ${DONE_STORIES_DIR}/folder.md`],
        ["story-file", "gone", "stop", ""],
        ["journal", "journal", "stop", "git merge --no-ff run/journal"],
        ["branch", "nobranch", "stop", "git -C .claude/worktrees/nobranch switch -c run/nobranch"],
        ["worktree", "nowt", "stop", "git worktree add .claude/worktrees/nowt run/nowt"],
      ],
    );
  });

  it("stops on a run branch that still has an epic in an old folder, with the git mv that settles it", () => {
    assert.deepEqual(
      lines.oldEpic.map((l) => [l.check, l.subject, l.severity, l.problem, l.fix]),
      [["epic-folder", "old1", "stop", `run/old1 has the epic ${EPICS_READY_DIR}/e.md in an old folder`, `git -C .claude/worktrees/old1 mv ${EPICS_READY_DIR}/e.md ${EPICS_DIR}/e.md && git -C .claude/worktrees/old1 commit -m "old1: ${EPICS_DIR}/e.md in the one epic folder"`]],
    );
  });

  it("reads a journal entry against git: a merge main holds early, a branch moved or lost, and a merge landed past it", () => {
    assert.deepEqual(brief(lines.journal), [
      ["journal", "early", "note", "npm run run-queue"],
      ["folder", "folded", "note", "npm run run-queue"],
      ["folder", "folder2", "note", "npm run run-queue"],
      ["journal", "lost", "stop", `git branch run/lost ${tips["lost"]}`],
      ["journal", "moved", "note", "npm run run-queue"],
    ]);
  });

  it("stays quiet on a moved branch or an early merge while a live runner is in the journal's step, the lock's merge spanning the rebase", () => {
    assert.deepEqual(
      lines.live.map((l) => [l.check, l.subject]),
      [
        ["journal", "landed"],
        ["journal", "other"],
      ],
    );
  });
});
