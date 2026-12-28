// Who may commit. Under runner/src/, outside test files and git scenes, a git call whose verb is `commit` or `add` sits only in the files
// named below, each beside the checkout it acts on; the module that commits the user's acts is the only one on `main`.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { checkoutRoot } from "./checkout-root.ts";

const ROOT = checkoutRoot();
const MAIN_COMMIT = "runner/src/lib/main-commit.ts";
const SCENES_DIR = "runner/src/lib/git-scenes/";

/** The checkout a listed file's `commit` and `add` act on. */
type Checkout = "main" | "run worktree" | "landing worktree" | "throwaway worktree" | "temp repo" | "conductor's checkout";

/** Every file that may run git's `commit` or `add`, with the checkout it runs them in. */
const COMMITTERS: Readonly<Record<string, Checkout>> = {
  // The main checkout: `commitFiles`, the one way the user's acts reach `main`.
  [MAIN_COMMIT]: "main",
  // The run worktree: a lifecycle step's file changes, committed on the run's branch.
  "runner/src/lib/run-queue-branch-files.ts": "run worktree",
  // The run worktree: `carryDecision`'s restart note and `moveRunState`'s stopped run state.
  "runner/src/lib/run-queue-park.ts": "run worktree",
  // The run worktree: `landLeftoverPlan`, the plan a last phase left behind.
  "runner/src/lib/run-queue-phases.ts": "run worktree",
  // The run worktree: `planRefill`'s refill plan.
  "runner/src/lib/run-queue-planning.ts": "run worktree",
  // The run worktree: `commitRunFiles`, a cloud run's record and log.
  "runner/src/lib/run-queue-store.ts": "run worktree",
  // The run worktree: `worktreeFor`, a claimed refill's pruned source (`run-story --session`).
  "runner/src/lib/run-story-session.ts": "run worktree",
  // The run worktree: `removeRunState`, the run-state folder taken off the branch before the merge.
  "runner/src/lib/run-story-land.ts": "run worktree",
  // The landing branch's own worktree (a session's, or `opt/<name>`): `recordReads`, the changed tests' doc-reads record, before the merge.
  "runner/src/lib/land-branch.ts": "landing worktree",
  // A throwaway worktree with no checkout, whose commit is pushed as a story's branch.
  "runner/src/lib/run-story-branch.ts": "throwaway worktree",
  // A temp repo made under the system's temp folder: the legacy backlog's fixture.
  "runner/src/lib/backlog-legacy-fixture.ts": "temp repo",
  // A temp repo made under the system's temp folder: a sample project (`runner/samples/`).
  "runner/src/lib/sample-project.ts": "temp repo",
  // A temp repo made under the system's temp folder: the project the runner's own tests run in.
  "runner/src/test.mjs": "temp repo",
  // A temp repo made under the system's temp folder: the tests' real repos (`testRepo`).
  "runner/src/lib/test-repo.ts": "temp repo",
  // A temp repo made under the system's temp folder: a git scene's, which `npm run record-git` builds and records.
  "runner/src/lib/git-record.ts": "temp repo",
  // A temp repo made under the system's temp folder: a scene's, in which the tests' run-queue world commits each phase's work.
  "runner/src/lib/run-queue-world.ts": "temp repo",
  // The conductor's checkout: `runGenerators`, the generators' output after a unit's merge.
  "runner/src/unit-worktree.ts": "conductor's checkout",
};

type SourceFile = { path: string; text: string };

/** Lines that only comment, which may name git's verbs freely. */
function code(text: string): string {
  return text
    .split("\n")
    .filter((line) => !/^\s*(?:\/\/|\/\*|\*)/.test(line))
    .join("\n");
}

/**
 * The git verbs `commit` and `add` that a text passes as an argument: a quoted word opening a list or a call's
 * arguments, or following a comma. `worktree add` is not a write, so an `add` after `"worktree",` is passed over.
 */
function gitWrites(text: string): string[] {
  const out = new Set<string>();
  const body = code(text);
  for (const match of body.matchAll(/([[(,])\s*(["'])(commit|add)\2/g)) {
    if (match[1] === "," && /["']worktree["']\s*$/.test(body.slice(0, match.index))) continue;
    out.add(match[3]!);
  }
  return [...out].sort();
}

/** One line per file that commits or stages and is not listed, and per listed file that no longer does. */
function findings(files: readonly SourceFile[]): string[] {
  const out: string[] = [];
  for (const { path, text } of files) {
    // A git scene's setup and run act only in the temp repo `npm run record-git` builds, as a test's do in its own.
    if (/\.test\.(?:ts|mjs)$/.test(path) || path.startsWith(SCENES_DIR)) continue;
    const verbs = gitWrites(text);
    const listed = Object.hasOwn(COMMITTERS, path);
    if (verbs.length && !listed) out.push(`${path} runs git ${verbs.join(" and ")}: only the files COMMITTERS names may, and ${MAIN_COMMIT} alone on main`);
    if (!verbs.length && listed) out.push(`${path} is in COMMITTERS but runs no git commit or add: take it off the list`);
  }
  return out;
}

/** The `.ts` and `.mjs` files under `dir`, a path from the repo's root, with their text; `node_modules` is passed over. */
function sources(dir: string): SourceFile[] {
  const out: SourceFile[] = [];
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules") out.push(...sources(path));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".mjs")) {
      out.push({ path, text: readFileSync(join(ROOT, path), "utf8") });
    }
  }
  return out;
}

describe("git's commit and add in the runner", () => {
  it("sit only in the listed files, and the module that commits the user's acts is the only one on main", () => {
    const files = sources("runner/src");
    for (const path of Object.keys(COMMITTERS)) assert.ok(files.some((file) => file.path === path), `${path} is among the ${files.length} files read`);
    // The module on main does stage and commit, so a pass below is not the scan missing its calls.
    assert.deepEqual(gitWrites(files.find((file) => file.path === MAIN_COMMIT)!.text), ["add", "commit"]);
    assert.deepEqual(
      Object.entries(COMMITTERS).filter(([, checkout]) => checkout === "main").map(([path]) => path),
      [MAIN_COMMIT],
    );
    assert.deepEqual(findings(files), []);
  });

  it("finds a commit or an add outside the list, and a listed file that has neither", () => {
    const made: SourceFile[] = [
      { path: MAIN_COMMIT, text: `const add = gitRetry(git, root, pause, ["add", "--all", "--", ...staged]);\n` },
      { path: "runner/src/lib/run-queue-store.ts", text: `const commit = git(cwd, "commit", "-m", message);\n` },
      { path: "runner/src/unit-worktree.ts", text: `git(checkout, ['commit', "--quiet", "-m", message]);\n` },
      // Not git writes: a comment, `worktree add`, a comparison, a word in a backtick string, and a test file.
      { path: "runner/src/lib/plain.ts", text: `// git(cwd, "commit", "-m", message)\n * \`git add\` stages\nconst added = git(root, "worktree", "add", "-b", branch);\nif (args[0] === "commit") commits.push(args[2]);\nlog(\`add\`);\n` },
      { path: "runner/src/lib/plain.test.ts", text: `git(dir, "commit", "-m", "seed");\n` },
      // Git writes outside the list: in a list, as a call's argument, and after a commented line.
      { path: "runner/src/lib/direct.ts", text: `git(["add", "-A"]);\n` },
      { path: "runner/src/hooks/staged.mjs", text: `// stages the file\nrun("git", ["add", file]);\nrun("git", ["commit", "-m", msg]);\n` },
      { path: "runner/src/backlog-decide.ts", text: `const commit = deps.git(root,\n  "commit", "-m", "decided");\n` },
      // Listed, but nothing left that stages or commits.
      { path: "runner/src/lib/run-story-land.ts", text: `const removed = git(cwd, "rm", "-r", "-q", "--", dir);\n` },
    ];
    assert.deepEqual(findings(made), [
      `runner/src/lib/direct.ts runs git add: only the files COMMITTERS names may, and ${MAIN_COMMIT} alone on main`,
      `runner/src/hooks/staged.mjs runs git add and commit: only the files COMMITTERS names may, and ${MAIN_COMMIT} alone on main`,
      `runner/src/backlog-decide.ts runs git commit: only the files COMMITTERS names may, and ${MAIN_COMMIT} alone on main`,
      "runner/src/lib/run-story-land.ts is in COMMITTERS but runs no git commit or add: take it off the list",
    ]);
  });
});
