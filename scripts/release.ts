/**
 * `npm run release`: deploy the site by pushing a release tag (docs/meta/releases.md).
 *
 * The user's to run: a hook (scripts/hooks/deny-release.mjs) denies it to AI sessions.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { git as realGit, type GitRun } from "./lib/git-run.ts";
import { treeIsClean } from "./lib/git-status.ts";

const cli = defineCli({
  summary:
    "Deploy the site by pushing a release tag (docs/meta/releases.md).\n\n" +
    "A run fetches origin, pushes main when it is ahead of origin/main (not with --at), then tags the commit with the\n" +
    "next free date tag, vYYYY.MM.DD or vYYYY.MM.DD.N, annotated with the commits since the last release, and pushes\n" +
    "the tag. The release workflow then moves the release branch to the tag, and Amplify builds that branch.",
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

function main(argv: string[], run: GitRun = realGit): number {
  const git = (...args: string[]): string => {
    const r = run(process.cwd(), ...args);
    if (!r.ok) throw new Error(`git ${args.join(" ")} failed: ${r.out}`);
    return r.out;
  };
  const tryGit = (...args: string[]): string | null => {
    const r = run(process.cwd(), ...args);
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

  const dirty = !treeIsClean(process.cwd(), run, "--untracked-files=no");
  if (!at && dirty) console.log("Note: you have uncommitted changes; the release holds only what is committed.");

  const tag = nextTagName(new Date(), new Set(git("tag", "--list", "v*").split("\n").filter(Boolean)));
  const last = tryGit("describe", "--tags", "--abbrev=0", "--match", "v[0-9]*", commit);
  const log = last ? git("log", "--oneline", "--no-decorate", `${last}..${commit}`) : git("log", "--oneline", "--no-decorate", "-n", "60", commit);
  const body = tagMessage(tag, last, log);

  if (ahead) {
    console.log(`${dryRun ? "Would push" : "Pushing"} main (${ahead} commit(s) ahead of origin/main).`);
    if (!dryRun) git("push", "--quiet", "origin", "main");
  }
  console.log(`${dryRun ? "Would tag" : "Tagging"} ${commit.slice(0, 9)} as ${tag}: ${git("log", "-1", "--format=%s", commit)}`);
  if (dryRun) {
    console.log(`\n${body}`);
    return 0;
  }
  git("tag", "--annotate", tag, "--message", body, commit);
  git("push", "--quiet", "origin", `refs/tags/${tag}`);
  console.log(`Pushed ${tag}. The release workflow moves the release branch to it, and Amplify builds that branch.`);
  console.log("Watch it with `gh run watch` (the Release workflow), then in the Amplify console.");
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
  if (failed) {
    console.error(lines.join("\n"));
    fail("a git recording differs from what git answers now: run npm run record-git -- --all, check the tests, and commit the recordings first.");
  }
  return !failed;
}

/** Builds the browser solver with Vite (`scripts/lib/solve-browser-build.ts`). False, with why printed, when it does not bundle. */
async function solverBundles(): Promise<boolean> {
  const { solveBrowserBuildProblem } = await import("./lib/solve-browser-build.ts");
  const problem = await solveBrowserBuildProblem();
  if (problem) fail(`the browser solver does not bundle: ${problem}. Fix it before releasing.`);
  return !problem;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // The arguments first, so --help and a refused flag answer before the recordings and the bundle are checked.
  cli.parse(process.argv.slice(2));
  process.exitCode = (await recordingsCurrent()) && (await solverBundles()) ? main(process.argv.slice(2)) : 1;
}
