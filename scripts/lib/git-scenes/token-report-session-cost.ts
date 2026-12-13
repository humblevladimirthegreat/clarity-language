/** The git scenes of `token-report-session-cost.ts` (`git-scene.ts`): the commits of a ref, their dates and sizes. */
import { defineScenes } from "../git-scene.ts";
import { mainCommits } from "../token-report-session-cost.ts";

/**
 * Run by the setup's rebase after each commit: its committer date is its author date, but for `early`, whose commit
 * date is 11:15 (rebased after `until`).
 */
const COMMIT_DATES = `case "$(git log -1 --format=%s)" in early*) d=2026-01-01T11:15:00Z ;; *) d=$(git log -1 --format=%aI) ;; esac; GIT_COMMITTER_DATE=$d git commit --amend -q --no-edit --allow-empty`;

/** The run's thrown error's message, or its value; a throw that is no `Error` is thrown again. */
function caught<T>(f: () => T): T | string {
  try {
    return f();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return error.message;
  }
}

export const SCENES = defineScenes("token-report-session-cost", {
  /**
   * `main`: the first commit at midnight; `early` authored 10:00 and committed 11:15 (2 lines); `late` authored and
   * committed 11:30 (1 line). Read since 09:00 until 11:00, then all with and without sizes, then a ref that is not there.
   */
  history: {
    repo: { files: { "a.txt": "1\n2\n3\n" }, message: "first" },
    setup: ({ git, write }) => {
      write({ "a.txt": "1\n2\nthree\n" });
      git("commit", "-q", "-am", "early: rebased later", "--date=2026-01-01T10:00:00Z");
      write({ "b.txt": "b\n" });
      git("add", "b.txt");
      git("commit", "-q", "-m", "late: after the sessions", "--date=2026-01-01T11:30:00Z");
      git("rebase", "-q", "--root", "--exec", COMMIT_DATES);
    },
    run: ({ root, git, gitRaw, gitInput }) => {
      const opts = { run: gitRaw, runInput: gitInput };
      return {
        dates: git(root, "log", "--format=%s: authored %aI, committed %cI", "main").out,
        window: mainCommits(root, new Date("2026-01-01T09:00:00Z"), { ...opts, until: new Date("2026-01-01T11:00:00Z") }),
        noSizes: mainCommits(root, null, { ...opts, sizes: false }),
        all: mainCommits(root, null, opts),
        missing: mainCommits(root, null, { ...opts, ref: "nope" }),
      };
    },
  },
  /** A folder that is no repo, read on `main` (probed) and on `--all` (not probed). */
  noRepo: {
    repo: null,
    run: ({ root, gitRaw, gitInput }) => ({
      main: caught(() => mainCommits(root, null, { run: gitRaw, runInput: gitInput })),
      all: caught(() => mainCommits(root, null, { ref: "--all", run: gitRaw, runInput: gitInput })),
    }),
  },
});
