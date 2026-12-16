/** The git scenes of `scripts/hooks/procedure-at-edit.mjs` (`git-scene.ts`): the checkout a call edits in, and the tracked pages whose sections it delivers. */
import { join } from "node:path";

import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { loadMetaPages } from "../meta-docs-pages.ts";
import { matchSections, parsePage, selectIds } from "../procedure-sections.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { callOf, decide } from "../../hooks/procedure-at-edit.mjs";

/** The one tagged meta page: a section tagged for `src/things/**` and `things-check`, with a subsection, and one untagged. */
export const PAGE = [
  "# Things",
  "",
  "The core.",
  "",
  "## Editing things",
  "<!-- when: edits=src/things/**; runs=things-check -->",
  "",
  "Run the things check.",
  "",
  "### A detail",
  "",
  "Mind the detail.",
  "",
  "## Untagged",
  "",
  "Never matched.",
  "",
].join("\n");

const REPO = {
  files: {
    "docs/meta/procedures/things.md": PAGE,
    "src/things/a.ts": "x\n",
    "src/other.ts": "x\n",
    "src/x.test.ts": "x\n",
    "data/a.json": "x\n",
    "docs/grammar/a.md": "x\n",
  },
};

/** An Edit of `rel` under `root`, in session `s1` unless `extra` says otherwise. */
export const edit = (root: string, rel: string, extra: object = {}) => ({ session_id: "s1", tool_name: "Edit", tool_input: { file_path: join(root, rel) }, ...extra });

/** A Bash call running `command` in `root`, in session `s1`. */
export const bash = (root: string, command: string) => ({ session_id: "s1", tool_name: "Bash", cwd: root, tool_input: { command } });

/** A sed and grep line that writes 4 pages and reads more. */
export const SED =
  "sed -i -E 's#more-turn-words(\\.md)?\\#(rhetorical|quiz|stacked-questions)\\)#more-turn-words\\1\\#stacked-acts)#g' docs/grammar/cheat-sheets/talking.md docs/grammar/intermediate/review-intermediate.md docs/meta/design-decisions.md docs/grammar/say-questions.md; grep -rnE \"more-turn-words(\\.md)?#(rhetorical|quiz|stacked-questions)\" docs src scripts data | grep -v \"^docs/backlog\" | cut -c1-200; sed -n 403p docs/grammar/say-questions.md | cut -c1-600; sed -n 664,667p docs/grammar/intermediate/review-intermediate.md | cut -c1-300";

/** A heredoc script that writes one page, then a script run. */
export const SCRIPT =
  "cat > tmp/scratch/c2b.mjs <<'EOF'\nimport fs from \"node:fs\";\nconst f = \"docs/grammar/beginner/firm-soft.md\";\nlet t = fs.readFileSync(f, \"utf8\");\nfs.writeFileSync(f, t);\nEOF\nnode tmp/scratch/c2b.mjs && npm run -s page-readers -- --write | tail -1";

/** `run`, keeping the folder of each call relative to `root`. */
function seen(run: GitRun, root: string): { run: GitRun; folders: string[] } {
  const folders: string[] = [];
  return {
    folders,
    run: (cwd, ...args) => {
      folders.push(cwd.slice(root.length + 1));
      return run(cwd, ...args);
    },
  };
}

export const SCENES = defineScenes("procedure-at-edit", {
  /** `callOf` on Edits and Bash calls in the checkout, keeping the folders git ran in. */
  calls: {
    repo: REPO,
    run: ({ root, git }) => {
      const { run, folders } = seen(git, root);
      const of = (input: object) => callOf(input, run);
      return {
        newFile: of(edit(root, "src/things/new/b.ts")),
        read: of({ tool_name: "Read", tool_input: { file_path: join(root, "src/other.ts") } }),
        ls: of(bash(root, "ls")),
        asked: [...folders],
        sed: of(bash(root, SED)),
        script: of(bash(root, SCRIPT)),
        append: of(bash(root, `echo x >> ${root}/docs/grammar/a.md`)),
        reads: of(bash(root, "sed -n 403p docs/grammar/say-questions.md; grep -c x docs/grammar/a.md > /dev/null 2>&1")),
      };
    },
  },
  /**
   * `decide` in a checkout whose package.json has `lint:meta-docs` and `build`: a Bash call to a script it lacks gets
   * a note on every call, in block mode too, and one to a script it has gets none.
   */
  missingScript: {
    repo: { files: { ...REPO.files, "package.json": JSON.stringify({ scripts: { "lint:meta-docs": "x", build: "x" } }) } },
    run: async ({ root, git, gitRaw }) => {
      const lib = async () => ({ loadMetaPages: (top: string) => loadMetaPages(top, gitRaw), parsePage, matchSections, selectIds });
      const at = (command: string, mode = "context") => decide(bash(root, command), join(root, "state"), mode, lib, git);
      return {
        missing: [await at("npm run -s lint-meta-docs 2>&1 | tail -5"), await at("npm run -s lint-meta-docs"), await at("npm run lint-meta-docs", "block")],
        present: await at("npm run -s build"),
      };
    },
  },
  /**
   * `callOf` on the calls of a phase owner that runs as a subagent: its session's folder is the main checkout, and it
   * works in the run worktree `.claude/worktrees/r` by a leading `cd` or an absolute path.
   */
  worktree: {
    repo: { files: { ...REPO.files, ".gitignore": ".claude/worktrees/\n" } },
    setup: ({ git }) => void git("worktree", "add", "-q", "--detach", ".claude/worktrees/r"),
    run: ({ root, git }) => {
      const wt = join(root, ".claude", "worktrees", "r");
      return {
        sed: callOf(bash(root, `cd ${wt} && sed -i s/x/y/ ${wt}/docs/grammar/a.md`), git),
        script: callOf(bash(root, `cd ${wt} && npm run -s things-check`), git),
        edit: callOf(edit(wt, "src/things/a.ts"), git),
      };
    },
  },
  /** An Edit in a folder that is no checkout. */
  outside: { repo: null, run: ({ root, git }) => callOf(edit(root, "src/other.ts"), git) },
  /**
   * `decide` in context and block mode, each case with a state folder of its own under `state/`, on the pages git
   * tracks (`loadMetaPages` on the run's git).
   */
  decide: {
    repo: REPO,
    run: async ({ root, git, gitRaw }) => {
      const lib = async () => ({ loadMetaPages: (top: string) => loadMetaPages(top, gitRaw), parsePage, matchSections, selectIds });
      const at = (input: object, state: string, mode = "context") => decide(input, join(root, "state", state), mode, lib, git);
      return {
        once: [
          await at(edit(root, "src/things/a.ts"), "once"),
          await at(edit(root, "src/things/a.ts"), "once"),
          await at(bash(root, "npm run -s things-check"), "once"),
          await at(edit(root, "src/things/a.ts", { session_id: "s2" }), "once"),
          await at(edit(root, "src/things/a.ts", { agent_id: "w1" }), "once"),
          await at(edit(root, "notes/other.md", { session_id: "s3" }), "once"),
        ],
        script: await at(bash(root, "npm run -s things-check"), "script"),
        warn: [
          await at(edit(root, "src/x.test.ts"), "warn"),
          await at(edit(root, "src/x.test.ts"), "warn"),
          await at(bash(root, "npm run -s engine-diff -- --diff"), "warn"),
          await at(bash(root, "npm run engine-diff -- --save"), "warn"),
          await at(bash(root, "npm run -s outline -- src/x.test.ts"), "warn"),
          await at(edit(root, "data/a.json"), "warn"),
          await at(edit(root, "docs/grammar/a.md"), "warn"),
        ],
        block: [await at(edit(root, "src/things/a.ts"), "block", "block"), await at(edit(root, "src/things/a.ts"), "block", "block")],
      };
    },
  },
});
