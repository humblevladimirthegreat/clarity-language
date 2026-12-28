/**
 * Real git repositories for the tests that need one ([lean tests](../../../docs/meta/testing.md#lean-tests)), each a copy
 * of a template: the first `testRepo` in a process runs one `git init` and writes its identity and settings into the
 * config file, and the first with given files writes and commits them once; every later call with the same files is
 * a `cpSync`, with no process. `testClone` adds a bare `origin` the repo tracks, and `builtRepo` copies a longer
 * history a test file builds once. The templates and every copy are removed when the process exits.
 */
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { type GitEnv, gitWithEnv } from "./git-run.ts";

/** The identity every repo commits as. */
export const TEST_AUTHOR = { name: "test", email: "test@example.com" } as const;

/** What `git init` leaves out of the config: who commits, no signing, and no repack in the background, in the template or a copy. */
const CONFIG = [
  "[user]",
  `\tname = ${TEST_AUTHOR.name}`,
  `\temail = ${TEST_AUTHOR.email}`,
  "[commit]",
  "\tgpgsign = false",
  "[gc]",
  "\tauto = 0",
  "[maintenance]",
  "\tauto = false",
  "",
].join("\n");

/** What to put in a repo: files committed in one commit, its message and environment (`GIT_AUTHOR_DATE`), and a remote. */
export type TestRepoOptions = {
  /** Files to write, repo-relative path to text, and commit; with none and a `message`, the commit is empty. */
  files?: Readonly<Record<string, string>>;
  /** The commit's message: `base` when `files` are given; with neither, the repo has no commit. */
  message?: string;
  /** Variables for the commit's git, such as its dates. */
  env?: GitEnv;
  /** The URL of a remote named `origin`, written into the copy's config. */
  origin?: string;
  /** The start of the copy's folder name. */
  prefix?: string;
};

/** Every folder this module made, removed when the process exits. */
const made: string[] = [];

/** A new folder under the system's temp folder, its real path, removed at exit. */
function tempDir(prefix: string): string {
  if (made.length === 0) process.once("exit", () => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
  const dir = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  made.push(dir);
  return dir;
}

/** Runs git in `cwd`; throws with its message when it fails. */
function must(cwd: string, args: string[], env: GitEnv = {}): void {
  const r = gitWithEnv(env).git(cwd, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")} failed in ${cwd} (${r.reason}): ${r.out}`);
}

/** The templates by what they hold: `""` and `"bare"` the empty ones, else the options' files, message and env as JSON. */
const templates = new Map<string, string>();

/** The empty template: a repo on `main` with the config above, and no hooks or samples (`--template=`). */
function emptyTemplate(bare: boolean): string {
  const key = bare ? "bare" : "";
  let root = templates.get(key);
  if (root === undefined) {
    root = tempDir(bare ? "test-repo-bare-" : "test-repo-");
    must(root, ["init", "-q", "-b", "main", "--template=", ...(bare ? ["--bare"] : [])]);
    appendFileSync(join(root, bare ? "config" : ".git/config"), CONFIG);
    templates.set(key, root);
  }
  return root;
}

/** A copy of `from` in a new temp folder named from `prefix`. */
function copyOf(from: string, prefix: string): string {
  const root = tempDir(prefix);
  cpSync(from, root, { recursive: true, preserveTimestamps: true });
  return root;
}

/** Writes `files` under `root`, making their folders. */
export function writeFiles(root: string, files: Readonly<Record<string, string>>): void {
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
}

/**
 * Writes `files` under `root` and commits everything in the worktree (`git add -A`, then `git commit`): two processes.
 * With no files it only commits what is staged already, one process: a message-only commit stages nothing.
 */
export function commitFiles(root: string, files: Readonly<Record<string, string>>, message = "edit", env: GitEnv = {}): void {
  writeFiles(root, files);
  if (Object.keys(files).length > 0) must(root, ["add", "-A"], env);
  must(root, ["commit", "-q", "--allow-empty", "-m", message], env);
}

/**
 * A new git repository on `main` in a temp folder, with {@link TEST_AUTHOR} as its identity, and `opts.files`
 * committed when given. The same files, message and env give the same commit in every copy.
 */
export function testRepo(opts: TestRepoOptions = {}): string {
  const message = opts.message ?? (opts.files ? "base" : undefined);
  let from = emptyTemplate(false);
  if (message !== undefined) {
    const key = JSON.stringify([opts.files ?? {}, message, opts.env ?? {}]);
    const ready = templates.get(key);
    if (ready === undefined) {
      const root = copyOf(from, "test-repo-");
      commitFiles(root, opts.files ?? {}, message, opts.env);
      templates.set(key, root);
      from = root;
    } else from = ready;
  }
  const root = copyOf(from, opts.prefix ?? "test-repo-");
  if (opts.origin !== undefined) appendFileSync(join(root, ".git/config"), `[remote "origin"]\n\turl = ${opts.origin}\n\tfetch = +refs/heads/*:refs/remotes/origin/*\n`);
  return root;
}

/** A new bare repository on `main` in a temp folder, with no commit: a remote for a {@link testRepo}'s `origin`. */
export function testBareRepo(prefix = "test-remote-"): string {
  return copyOf(emptyTemplate(true), prefix);
}

/** The commit `main` names in the repo at `root`: read from its loose ref, as no command here packs refs. */
function mainTip(root: string): string {
  return readFileSync(join(root, ".git/refs/heads/main"), "utf8").trim();
}

/**
 * A {@link testRepo} and a bare `origin` holding its commit, as `git clone` leaves them: `main` tracks `origin/main`,
 * which names the same commit, and `origin/HEAD` points at it. Made with no process once the templates are built: the
 * bare repo is a copy of the repo's git folder, and the remote's config and refs are written as files.
 */
export function testClone(opts: TestRepoOptions & { files: Readonly<Record<string, string>> }): { root: string; origin: string } {
  const origin = tempDir("test-origin-");
  const root = testRepo({ ...opts, origin });
  cpSync(join(root, ".git"), origin, { recursive: true, preserveTimestamps: true });
  rmSync(join(origin, "index"), { force: true });
  writeFileSync(join(origin, "config"), readFileSync(join(origin, "config"), "utf8").replace(/\tbare = false\n/, "\tbare = true\n").replace(/\[remote "origin"\][^[]*/, ""));
  mkdirSync(join(root, ".git/refs/remotes/origin"), { recursive: true });
  writeFileSync(join(root, ".git/refs/remotes/origin/main"), `${mainTip(root)}\n`);
  writeFileSync(join(root, ".git/refs/remotes/origin/HEAD"), "ref: refs/remotes/origin/main\n");
  appendFileSync(join(root, ".git/config"), '[branch "main"]\n\tremote = origin\n\tmerge = refs/heads/main\n');
  return { root, origin };
}

/**
 * A copy of the repo `build` made from a new {@link testRepo} the first time this process asked for `name`: for a
 * history of several commits or branches that each test of a file starts from. `name` must say what `build` makes.
 */
export function builtRepo(name: string, build: (root: string) => void, prefix = "test-repo-"): string {
  const key = `built:${name}`;
  let from = templates.get(key);
  if (from === undefined) {
    from = testRepo();
    build(from);
    templates.set(key, from);
  }
  return copyOf(from, prefix);
}
