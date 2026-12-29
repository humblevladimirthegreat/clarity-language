/**
 * `npm run release`: deploy the site by pushing a release tag (docs/meta/releases.md).
 *
 * The user's to run: a hook (scripts/hooks/deny-release.mjs) denies it to AI sessions.
 */
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { parsePasses, PASSES_LIMIT_DAYS, type PassesAge, passesAge, PassesFileError, passesOverdue, passesWords } from "../.runner/node_modules/story-runner/src/exports/passes.ts";
import { PASSES_REL } from "./lib/full-check-passes.ts";
import { git as realGit, type GitRun } from "./lib/git-run.ts";
import { treeIsClean } from "./lib/git-status.ts";
import { REPO_ROOT } from "../src/repo-paths.ts";

const cli = defineCli({
  summary:
    "Deploy the site by pushing a release tag (docs/meta/releases.md).\n\n" +
    "A run fetches origin, pushes main when it is ahead of origin/main (not with --at), then tags the commit with the\n" +
    "next free date tag, vYYYY.MM.DD or vYYYY.MM.DD.N, annotated with the commits since the last release, and pushes\n" +
    "the tag. The release workflow then moves the release branch to the tag, and Amplify builds that branch.\n\n" +
    "It also prints how old the last pass of npm run full-check is by the passes the commit holds, as a warning when a\n" +
    `check never passed or the oldest pass is more than ${PASSES_LIMIT_DAYS} days old, and goes on.`,
  flags: {
    at: {
      type: "string",
      value: "REF",
      help: "tag REF, a commit of origin/main, such as an older one to roll back to\n(default: HEAD, which must be main and not behind origin/main)",
    },
    "dry-run": { type: "boolean", help: "print what it would do, and the tag message, and change nothing" },
  },
  exits: {
    0: "the tag pushed, or with --dry-run what it would do printed",
    1: [
      "HEAD is not main (without --at), or main is behind origin/main",
      "REF is not a commit, or not on origin/main",
      "the commit's message holds a skip marker such as [skip-cd] or [skip ci]",
      "the commit has no .github/workflows/release.yml",
      "a git command failed (fetch, push, tag)",
      "a git recording differs from what git answers now (npm run record-git -- --all --check)",
      "the browser solver does not bundle with Vite (scripts/lib/solve-browser-build.ts)",
    ],
  },
});

/** Commit-message markers that would keep the deploy from happening: Amplify's skip, and GitHub's skip of the workflow. */
const SKIP_MARKERS = ["[skip-cd]", "[skip ci]", "[ci skip]", "[no ci]", "[skip actions]", "[actions skip]"];

/** The first marker in a commit message that would stop the release from deploying, or null. */
export function blockingMarker(message: string): string | null {
  const lower = message.toLowerCase();
  return SKIP_MARKERS.find((m) => lower.includes(m)) ?? null;
}

/** The release tag for `date` that `existing` does not hold yet: `vYYYY.MM.DD`, then `.2`, `.3`, and so on. */
export function nextTagName(date: Date, existing: ReadonlySet<string>): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const base = `v${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
  if (!existing.has(base)) return base;
  for (let n = 2; ; n++) if (!existing.has(`${base}.${n}`)) return `${base}.${n}`;
}

/** The annotated tag's message: the tag, then the commits since the last release when it is an ancestor. */
export function tagMessage(tag: string, since: string | null, log: string): string {
  const lines = log.split("\n").filter(Boolean);
  const shown = lines.length > 60 ? [...lines.slice(0, 60), `… and ${lines.length - 60} more`] : lines;
  const head = since ? `Changes since ${since}:` : "Changes:";
  return lines.length ? `Release ${tag}\n\n${head}\n${shown.join("\n")}\n` : `Release ${tag}\n`;
}

/**
 * The release's line on the full check (docs/meta/full-check.md): the age of its passes on ISO day `today`, in the words
 * the runner's `--status` shows, from the text of the passes file as the tagged commit holds it (null when it holds none). A
 * warning when it is overdue or the file cannot be read, never a refusal: a fault that is live already may be why the
 * user releases.
 */
export function fullCheckLine(text: string | null, today: string): { line: string; warning: boolean } {
  if (text === null) return { line: `Warning: full check: the commit has no ${PASSES_REL}, so nothing says when its checks last passed.`, warning: true };
  let age: PassesAge;
  try {
    age = passesAge(parsePasses(text, PASSES_REL), today);
  } catch (e) {
    if (!(e instanceof PassesFileError)) throw e;
    return { line: `Warning: full check: ${e.message}.`, warning: true };
  }
  if (!passesOverdue(age)) return { line: `Full check: ${passesWords(age)}.`, warning: false };
  const why = age.never.length ? "" : `, over the limit of ${PASSES_LIMIT_DAYS}`;
  return { line: `Warning: full check: ${passesWords(age)}${why}. The release may hold a fault that only npm run full-check finds.`, warning: true };
}

/** What a release runs on: the checkout, its git, the time, and where its lines and warnings go. */
export type ReleaseDeps = { root: string; run: GitRun; now: Date; say: (line: string) => void; warn: (line: string) => void };

/** Releases as `argv` says, once the recordings and the bundle are checked. Gives the exit code. */
export function release(argv: string[], deps: ReleaseDeps): number {
  const { root, run, now, say, warn } = deps;
  const fail = (message: string): number => {
    warn(`release: ${message}`);
    return 1;
  };
  const git = (...args: string[]): string => {
    const r = run(root, ...args);
    if (!r.ok) throw new Error(`git ${args.join(" ")} failed: ${r.out}`);
    return r.out;
  };
  const tryGit = (...args: string[]): string | null => {
    const r = run(root, ...args);
    // A git that ran and exited non-zero is the answer no; one that could not run at all is an error.
    if (!r.ok && r.reason === "spawn") throw new Error(`git ${args.join(" ")} failed: ${r.out}`);
    return r.ok ? r.out : null;
  };
  const { flags } = cli.parse(argv);
  const dryRun = flags["dry-run"];
  const at = flags.at;

  git("fetch", "--quiet", "--tags", "origin", "main");

  let ahead = 0;
  if (!at) {
    const branch = git("rev-parse", "--abbrev-ref", "HEAD");
    if (branch !== "main") return fail(`on ${branch}: release from main, or name a commit of origin/main with --at.`);
    const counts = git("rev-list", "--left-right", "--count", "origin/main...HEAD").split(/\s+/).map(Number);
    const behind = counts[0] ?? 0;
    if (behind) return fail(`main is ${behind} commit(s) behind origin/main: pull first.`);
    ahead = counts[1] ?? 0;
  }

  const ref = at ?? "HEAD";
  const commit = tryGit("rev-parse", "--verify", `${ref}^{commit}`);
  if (!commit) return fail(`${ref} is not a commit.`);
  const onMain = at ? tryGit("merge-base", "--is-ancestor", commit, "origin/main") !== null : true;
  if (!onMain) return fail(`${ref} is not on origin/main: release only what main holds.`);

  const message = git("log", "-1", "--format=%B", commit);
  const marker = blockingMarker(message);
  if (marker) {
    return fail(
      `the commit ${commit.slice(0, 9)} has ${marker} in its message, so Amplify or GitHub would skip the deploy. ` +
        "Release a commit without it, or add one (for example an empty commit) and release that.",
    );
  }
  // A tag push runs the workflow as the tagged commit holds it.
  if (tryGit("cat-file", "-e", `${commit}:.github/workflows/release.yml`) === null) {
    return fail(`the commit ${commit.slice(0, 9)} has no .github/workflows/release.yml, so pushing its tag would deploy nothing.`);
  }

  const dirty = !treeIsClean(root, run, "--untracked-files=no");
  if (!at && dirty) say("Note: you have uncommitted changes; the release holds only what is committed.");

  const tag = nextTagName(now, new Set(git("tag", "--list", "v*").split("\n").filter(Boolean)));
  const last = tryGit("describe", "--tags", "--abbrev=0", "--match", "v[0-9]*", commit);
  const log = last ? git("log", "--oneline", "--no-decorate", `${last}..${commit}`) : git("log", "--oneline", "--no-decorate", "-n", "60", commit);
  const body = tagMessage(tag, last, log);

  const fullCheck = fullCheckLine(tryGit("show", `${commit}:${PASSES_REL}`), now.toISOString().slice(0, 10));
  (fullCheck.warning ? warn : say)(fullCheck.line);

  if (ahead) {
    say(`${dryRun ? "Would push" : "Pushing"} main (${ahead} commit(s) ahead of origin/main).`);
    if (!dryRun) git("push", "--quiet", "origin", "main");
  }
  say(`${dryRun ? "Would tag" : "Tagging"} ${commit.slice(0, 9)} as ${tag}: ${git("log", "-1", "--format=%s", commit)}`);
  if (dryRun) {
    say(`\n${body}`);
    return 0;
  }
  git("tag", "--annotate", tag, "--message", body, commit);
  git("push", "--quiet", "origin", `refs/tags/${tag}`);
  say(`Pushed ${tag}. The release workflow moves the release branch to it, and Amplify builds that branch.`);
  say("Watch it with `gh run watch` (the Release workflow), then in the Amplify console.");
  return 0;
}

function fail(message: string): number {
  console.error(`release: ${message}`);
  return 1;
}

/**
 * Records every git scene again in memory (`npm run record-git -- --all --check`, docs/meta/testing.md#lean-tests), so a
 * new git that answers a scene otherwise is caught before a deploy. False, with each difference printed, when one differs.
 */
async function recordingsCurrent(): Promise<boolean> {
  const { recordModules, sceneModules } = await import("./lib/git-record.ts");
  const { lines, failed } = await recordModules(sceneModules(), true);
  // The runner's scenes are its own, and its own command records them.
  const runner = spawnSync("npm", ["--prefix", "runner", "run", "-s", "record-git", "--", "--all", "--check"], { cwd: REPO_ROOT, encoding: "utf8" });
  const stale = failed || runner.status !== 0;
  if (stale) {
    console.error([...lines, runner.stdout, runner.stderr].join("\n"));
    fail("a git recording differs from what git answers now: run npm run record-git -- --all or npm --prefix runner run record-git -- --all, check the tests, and commit the recordings first.");
  }
  return !stale;
}

/** Builds the browser solver with Vite (`scripts/lib/solve-browser-build.ts`). False, with why printed, when it does not bundle. */
async function solverBundles(): Promise<boolean> {
  const { solveBrowserBuildProblem } = await import("./lib/solve-browser-build.ts");
  const problem = await solveBrowserBuildProblem();
  if (problem) fail(`the browser solver does not bundle: ${problem}. Fix it before releasing.`);
  return !problem;
}

/** The command: the recordings and the bundle checked, then the release. Gives the exit code. */
async function main(argv: string[]): Promise<number> {
  // The arguments first, so --help and a refused flag answer before the recordings and the bundle are checked.
  cli.parse(argv);
  if (!(await recordingsCurrent()) || !(await solverBundles())) return 1;
  return release(argv, { root: process.cwd(), run: realGit, now: new Date(), say: console.log, warn: console.error });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Never a top-level await: recordingsCurrent imports every scene file, and git-scenes/release.ts imports this module,
  // which would then wait for itself (exit 13). release.test.ts holds it.
  void main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
