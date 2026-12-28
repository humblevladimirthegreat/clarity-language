/**
 * The git scenes of `backlog-areas.ts` (`git-scene.ts`): the patches `readOwnChanges` measures, each case on a branch
 * of its own, and a backlog whose done story `alpha` was merged, for the lines `npm run backlog -- areas` prints.
 * The backlog fixture lives here, so the scene's hash covers it; the test imports it from here.
 */
import { mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

import { type Backlog, loadBacklog, type Story } from "../backlog.ts";
import { doneAreasLines, mergeCommits, readOwnChanges, storyAreasLines, storyChanges } from "../backlog-areas.ts";
import { storyFileText, storyFileSchema, type StoryFile } from "../backlog-files.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneSetup } from "../git-scene.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyId } from "../plan-paths.ts";

/** A story of the fixture backlog: todo in epic `e.md` unless the spec says otherwise. */
function story(id: string, spec: Partial<Omit<Story, "id">> = {}): Story {
  return { status: "todo", epic: "e.md", priority: null, after: [], related: [], size: 1, defer_until: null, body: "The part.\n", ...spec, id: storyId(id) };
}

/** What of `s` its file holds. */
function fileOf(s: Story): StoryFile {
  const { status, priority: _p, skipRetro: _s, created: _c, id, body, ...front } = s;
  const set = Object.fromEntries(Object.entries(front).filter(([, value]) => value !== undefined));
  return { ...storyFileSchema.parse(set), id, body, done: status === "done" };
}

/** The fixture's stories: done `alpha` (areas `workflow`, `engine`), todo `beta` (in `e.md`, its own areas), `gamma` (lone) and `nu` (in `n.md`), and done `delta`. */
export function stories(): Story[] {
  return [
    story("alpha", { status: "done", epic: null, areas: ["workflow", "engine"] }),
    story("beta", { areas: ["language"] }),
    story("gamma", { epic: null, areas: ["tooling"] }),
    story("nu", { epic: "n.md", areas: ["engine"] }),
    story("delta", { status: "done" }),
  ];
}

/** The fixture backlog's files, by path: epic `e.md` (**Areas:** `tooling`), epic `n.md` (no **Areas:** line), the files `alpha` touches, and the stories' files. */
export function fixtureFiles(): Record<string, string> {
  return {
    [join(EPICS_DIR, "e.md")]: "# E\n\n**Status:** READY\n\n**Areas:** `tooling`\n",
    [join(EPICS_DIR, "n.md")]: "# N\n\n**Status:** READY\n",
    "docs/grammar/clause.md": "# Clause\n\nText.\n",
    "scripts/tool.ts": "export const a = 1;\nconst b = 2;\n",
    ".claude/agents/worker.md": "# Worker\n",
    ...Object.fromEntries(stories().map((s) => [join(s.status === "done" ? DONE_STORIES_DIR : STORIES_DIR, `${s.id}.md`), storyFileText(fileOf(s))])),
  };
}

/** `n` lines of code, numbered from `from`. */
const code = (n: number, from = 0): string => Array.from({ length: n }, (_, i) => `const x${from + i} = ${from + i};\n`).join("");

const BASE = "const base = 0;\n";
const X_TS = "runner/src/lib/backlog-x.ts";
const X_MD = ".claude/x.md";

/** One commit of a case: its subject, the files it writes, and the paths it deletes or renames. */
type Step = { subject: string; files?: Record<string, string>; remove?: string[]; rename?: [string, string] };

/** Each case: the files a commit off `main` writes first (not measured), and the case's own commits. */
const CASES: Record<string, { prep: Record<string, string>; steps: Step[] }> = {
  overLimit: { prep: { [X_TS]: BASE }, steps: [{ subject: "a C1: x", files: { [X_TS]: BASE + code(41) } }] },
  atLimit: { prep: { [X_TS]: BASE, "runner/src/lib/run-queue-x.ts": BASE }, steps: [{ subject: "a C1: x", files: { [X_TS]: BASE + code(30), "runner/src/lib/run-queue-x.ts": BASE + code(10) } }] },
  upkeep: {
    prep: { [X_TS]: BASE, ".claude/agents/worker.md": "# Worker\n" },
    steps: [
      { subject: "a C1: x", files: { [X_TS]: BASE + code(25) } },
      { subject: "a C2: y", files: { [X_TS]: BASE + code(50) } },
      { subject: "optimization OPT-1: tip", files: { ".claude/agents/worker.md": "# Worker\n" + "line\n".repeat(90) } },
    ],
  },
  rename: { prep: { [X_MD]: "# X\n\nText that moves whole.\n" }, steps: [{ subject: "a C1: move", rename: [X_MD, "scripts/y.ts"] }] },
  delete: { prep: { "src/interpret/a.md": "text\n" }, steps: [{ subject: "a C1: drop", remove: ["src/interpret/a.md"] }] },
  heading: { prep: { [X_MD]: "# X\n" }, steps: [{ subject: "a C1: x", files: { [X_MD]: "# X\n## New\n\nText.\n" } }] },
  anchor: { prep: { [X_MD]: '# X\n<a id="old"></a>\n' }, steps: [{ subject: "a C1: x", files: { [X_MD]: '# X\n<a id="new"></a>\n' } }] },
  noShape: { prep: { [X_TS]: BASE, [X_MD]: "# X\n" }, steps: [{ subject: "a C1: x", files: { [X_TS]: `${BASE}## not a heading\n`, [X_MD]: '# X\n<a id="new"></a>\n' } }] },
  exportChanged: { prep: { [X_TS]: "export function f(a: string) {\n}\n" }, steps: [{ subject: "a C1: x", files: { [X_TS]: "export function f(a: string, b = 1) {\n}\n" } }] },
  exportRemoved: { prep: { "runner/src/hooks/h.mjs": "export const gone = 1;\nconst kept = 2;\n" }, steps: [{ subject: "a C1: x", files: { "runner/src/hooks/h.mjs": "const kept = 2;\n" } }] },
  exportAdded: { prep: { [X_TS]: BASE }, steps: [{ subject: "a C1: x", files: { [X_TS]: `${BASE}export const added = 1;\n` } }] },
  generated: {
    prep: { "src/generated/word-parser.js": "export const a = 1;\n", "src/grammar/sets.generated.ts": BASE },
    steps: [{ subject: "a C1: regenerate", files: { "src/generated/word-parser.js": code(90), "src/grammar/sets.generated.ts": BASE + code(90) } }],
  },
  testLines: { prep: { [X_TS]: BASE, "runner/src/lib/backlog-x.test.ts": BASE }, steps: [{ subject: "a C1: tests", files: { "runner/src/lib/backlog-x.test.ts": BASE + code(200), [X_TS]: BASE + code(3) } }] },
  patchHeader: { prep: { [X_MD]: "# X\n-- a/quoted\n" }, steps: [{ subject: "a C1: x", files: { [X_MD]: "# X\n++ b/quoted\n" } }] },
};

/** Builds each case: `base/<case>` off `main` with its prep commit, then `run/<case>` with its own commits. */
function buildCases({ root, git, commit }: SceneSetup): void {
  for (const [name, c] of Object.entries(CASES)) {
    git("checkout", "-q", "-b", `base/${name}`, "main");
    commit(c.prep, "prep");
    git("checkout", "-q", "-b", `run/${name}`);
    for (const step of c.steps) {
      for (const path of step.remove ?? []) rmSync(join(root, path));
      if (step.rename) {
        mkdirSync(dirname(join(root, step.rename[1])), { recursive: true });
        renameSync(join(root, step.rename[0]), join(root, step.rename[1]));
      }
      commit(step.files ?? {}, step.subject);
    }
  }
  git("checkout", "-q", "main");
}

/**
 * `main` holds the merge of `alpha`: its own commits add a heading to a grammar page, 50 lines to a workflow script
 * and change 2 lines of a tooling script; its optimize commit, left out, rewrites an agent file. The store's `tmp/`
 * is ignored.
 */
function buildAlpha({ git, commit }: SceneSetup): void {
  git("checkout", "-q", "-b", "run/alpha");
  commit({ "docs/grammar/clause.md": "# Clause\n\nText.\n\n## New\n\nMore.\n", [X_TS]: code(50) }, "alpha C1: the work");
  commit({ "scripts/tool.ts": "export const a = 1;\nconst b = 3;\n" }, "alpha C2: a fix");
  commit({ ".claude/agents/worker.md": "# Worker\n\n" + "line\n".repeat(60) }, "optimization OPT-1: a tip");
  git("checkout", "-q", "main");
  git("merge", "-q", "--no-ff", "-m", "alpha: merge run/alpha", "run/alpha");
}

/** The fixture backlog loaded from `root`, its store seeded. */
function fixtureBacklog(root: string): Backlog {
  seedRoot(mainCheckout(root), stories());
  return loadBacklog(mainCheckout(root), new Date());
}

export const SCENES = defineScenes("backlog-areas", {
  /** Each case's own changes, by case. */
  measure: {
    repo: { files: { "README.md": "cases\n" } },
    setup: buildCases,
    run: ({ root, gitRaw }) => Object.fromEntries(Object.keys(CASES).map((name) => [name, readOwnChanges(root, `base/${name}..run/${name}`, gitRaw)])),
  },
  /** What `areas` prints for `alpha` and for every done story, and `alpha`'s weights. */
  alpha: {
    repo: { files: { ...fixtureFiles(), ".gitignore": "tmp/\n" } },
    setup: buildAlpha,
    ignore: [{ path: "tmp", why: "the backlog store the run seeds: SQLite files, whose bytes differ from run to run" }],
    run: ({ root, gitRaw }) => {
      try {
        const b = fixtureBacklog(root);
        return {
          merge: gitRaw(root, "rev-parse", "main").out.trim(),
          story: storyAreasLines(root, b, "alpha", gitRaw),
          done: doneAreasLines(root, b, false, gitRaw),
          disagree: doneAreasLines(root, b, true, gitRaw),
          weights: storyChanges(root, "alpha", mergeCommits(root, gitRaw), gitRaw)!.weights,
        };
      } finally {
        forgetStore(mainCheckout(root));
      }
    },
  },
});
