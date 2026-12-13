/**
 * The git scenes of `scripts/backlog.ts` (`git-scene.ts`), the command line: `doctor`, `new` and `priority` in a
 * folder that is no git repository (every command fails), a priority staged from a run branch, and `follow-ups-prune
 * --stale` naming the commit that deleted a path. The checkout fixture lives here, so the scene's hash covers it; the
 * test builds its own checkouts with it.
 */
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { run } from "../../backlog.ts";
import type { Story, StoryState } from "../backlog.ts";
import { type StoryFile, storyFileSchema, storyFileText } from "../backlog-files.ts";
import { forgetStore, storeFor } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { type Checkout, mainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { DONE_STORIES_DIR, EPICS_DIR, epicFile, STORIES_DIR, storyId } from "../plan-paths.ts";

export type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in epic `e.md` unless `epic: null`; ready by default (todo, priority 1). */
export function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

/** A lone story, in area `tooling` as the fixture epics are, unless `areas` says otherwise. */
export const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, areas: ["tooling"], body: "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n", ...spec });

/** What of `s` its file holds: every field but the record's. */
export function fileOf(s: Story): StoryFile {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, id, body, ...front } = s;
  const set = Object.fromEntries(Object.entries(front).filter(([, value]) => value !== undefined));
  return { ...storyFileSchema.parse(set), id, body, done: status === "done" };
}

/** The least a record of a planned or a running story holds. */
export const STARTED: StoryState = { phases: ["1"], phase: "1" };

/** The checkout's files, by path: epics `e.md` and `f.md` READY, `r.md` REFINING, each in area `tooling`, and each story's file in the folder for its status. */
export function checkoutFiles(stories: Story[]): Record<string, string> {
  const files: Record<string, string> = {};
  for (const [name, status] of [["e.md", "READY"], ["f.md", "READY"], ["r.md", "REFINING"]]) files[`${EPICS_DIR}/${name}`] = `# ${name}\n\n**Status:** ${status}\n\n**Areas:** \`tooling\`\n\n## Problem\n`;
  for (const s of stories) files[`${s.status === "done" ? DONE_STORIES_DIR : STORIES_DIR}/${s.id}.md`] = storyFileText(fileOf(s));
  return files;
}

/**
 * Lays the checkout at `root`: {@link checkoutFiles}, both story folders, and a seeded store holding each story's
 * status and priority with its state in `states` (a planned or running story with none gets `STARTED`), and the
 * epics' priorities (`e.md` p1, `f.md` p2, `r.md` p3).
 */
export function layCheckout(root: Checkout, stories: Story[], states: Record<string, StoryState> = {}): void {
  for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) mkdirSync(join(root, dir), { recursive: true });
  for (const [rel, text] of Object.entries(checkoutFiles(stories))) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  const seeded: Record<string, StoryState> = {};
  for (const s of stories) {
    const state = states[s.id] ?? (s.status === "planned" || s.status === "running" ? STARTED : undefined);
    if (state) seeded[s.id] = state;
  }
  seedRoot(root, stories, seeded, { "e.md": 1, "f.md": 2, "r.md": 3 });
}

/** The standing epic `follow-ups-prune` reads, its Source file, and the stories that quote its items. */
export const SOURCE = "docs/backlog/follow-ups.md";
export const ITEMS_LINE = "**Items** (`docs/backlog/follow-ups.md`):";
export const FOLLOW_UPS_EPIC = `# Follow-ups\n\n**Status:** READY\n**Standing:** stories 40\n**Source:** \`${SOURCE}\`\n\n## Problem\n`;
export const pruneStories = (): Story[] => [
  story("d", { status: "done", body: `The part.\n\n${ITEMS_LINE}\n\n- 2026-12-05 (\`a.md\` P1): "fix the dead link in \`y.md\`"\n\n**Definition of Done:** it passes.\n` }),
  story("t", { body: `The part.\n\n${ITEMS_LINE}\n\n- 2026-12-06 (retro of \`b.md\`): “a long item continued here”\n\nThen a paragraph.\n\n- 2026-12-07 (user): "quoted only outside a list"\n` }),
];

/** The Source's items `--stale` reads: two naming a deleted path, two naming a kept one, and repeats. */
export const STALE_ITEMS = [
  "## Items",
  "",
  "- 2026-12-01 (`a.md` P1): `scripts/brief.ts` misreads a plan",
  "- 2026-12-01 (`a.md` P2): `docs/x.md` still cites `scripts/brief.ts`",
  "- 2026-12-02 (`b.md` P1): `scripts/kept.ts` is 1,600 lines, past the ceiling",
  "- 2026-12-03 (`c.md` P1): `view-spell.test.ts:113` fails",
  "- 2026-12-04 (`d.md` P1): `scripts/kept.ts` is 1600 lines",
  "- 2026-12-05 (`e.md` P1): again `view-spell.test.ts:113` fails",
  "",
];

/** The command line in the checkout at `root` on `git`, as the user runs it (no Claude Code session) or as an agent does. */
function clis(root: string, git: GitRun) {
  return { cli: (...argv: string[]) => run(argv, root, {}, git), agentCli: (...argv: string[]) => run(argv, root, { CLAUDECODE: "1" }, git) };
}

/** Each event of the store at `root`, as its writer and its command. */
const written = (root: Checkout) => storeFor(root).events().map((e) => [e.by, e.command]);

/** `build`'s result in `root`, each case of it laying a fresh checkout with `lay`: the files under `docs/` removed and the store forgotten first. */
function cases<T>(root: string, build: (lay: (stories: Story[], states?: Record<string, StoryState>) => Checkout) => T): T {
  const at = mainCheckout(root);
  const fresh = (): void => {
    forgetStore(at);
    rmSync(join(root, "docs"), { recursive: true, force: true });
  };
  try {
    return build((stories, states) => {
      fresh();
      layCheckout(at, stories, states);
      return at;
    });
  } finally {
    fresh();
  }
}

/** A folder that is no git repository, with the empty `.git` folder a main checkout has: every git command fails. */
const NO_REPO = { repo: null, setup: ({ root }: { root: string }) => mkdirSync(join(root, ".git")) };

/** The doctor's printed lines less the backup's note and its fix: the checkout has no backup. */
function doctorLines(out: { lines: string[]; code: number }): { lines: string[]; code: number } {
  const at = out.lines.findIndex((l) => l.startsWith("note backup store: "));
  return { lines: at < 0 ? out.lines : out.lines.filter((_, i) => i !== at && i !== at + 1), code: out.code };
}

export const SCENES = defineScenes("cli-backlog", {
  /** `doctor` on a clean backlog, on a done story whose file is in `stories/`, and on a running story with no branch. */
  doctor: {
    ...NO_REPO,
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const { cli } = clis(root, git);
        lay([story("a"), story("b", { status: "done" })]);
        const clean = doctorLines(cli("doctor"));
        lay([story("d", { status: "done" })]);
        renameSync(join(root, DONE_STORIES_DIR, "d.md"), join(root, STORIES_DIR, "d.md"));
        const folder = doctorLines(cli("doctor"));
        lay([story("r", { status: "running" })]);
        return { clean, folder, running: cli("doctor") };
      }),
  },
  /**
   * `new` with a priority, `--after` and a part, its record and events, and `next --count 2` before and after its Done
   * list; then `new` as an agent with a priority.
   */
  newPriority: {
    ...NO_REPO,
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const { cli, agentCli } = clis(root, git);
        const at = lay([story("a")]);
        const out = cli("new", "b", "--epic", "e", "--priority", "1.5", "--after", "a", "--part", "The second part.");
        const record = storeFor(at).story(storyId("b"));
        const events = written(at);
        const before = cli("next", "--count", "2").lines;
        const path = join(root, STORIES_DIR, "b.md");
        const text = readFileSync(path, "utf8");
        writeFileSync(path, `${text}\n## Definition of Done\n\n- The second part holds.\n`);
        const after = cli("next", "--count", "2").lines;
        const agentAt = lay([]);
        const agent = agentCli("new", "c", "--epic", "e", "--priority", "2");
        return { out, text, record, events, before, after, agent: { code: agent.code, priority: storeFor(agentAt).story(storyId("c"))?.priority } };
      }),
  },
  /**
   * `priority` set, taken away and set again on a story and an epic, by each writer; refused for `--by user` and `--by
   * ui` as an agent, for a story or epic with no file, and for a writer that is none.
   */
  priority: {
    ...NO_REPO,
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const { cli, agentCli } = clis(root, git);
        let at = lay([story("a")]);
        const set = [cli("priority", "a", "2.5"), storeFor(at).story(storyId("a"))?.priority, cli("priority", "f.md", "none"), storeFor(at).epic(epicFile("f.md"))?.priority, cli("priority", "a", "none"), storeFor(at).story(storyId("a"))?.priority, written(at)];
        at = lay([story("a")]);
        const by = (): string | undefined => storeFor(at).story(storyId("a"))?.priority?.by;
        const writers = [
          [cli("priority", "a", "2").code, by()],
          [agentCli("priority", "a", "3"), by()],
          [cli("priority", "a", "4", "--by", "ui").code, by()],
          [cli("priority", "a", "5", "--by", "agent").code, by()],
          [agentCli("priority", "a", "6", "--by", "auditor").code, by()],
          [agentCli("priority", "e.md", "7").code, storeFor(at).epic(epicFile("e.md"))?.priority],
          written(at).length,
        ];
        at = lay([story("a")]);
        const asAgent = ["user", "ui"].flatMap((who) => ["a", "e.md"].map((subject) => agentCli("priority", subject, "9", "--by", who)));
        const agentRefused = { asAgent, written: written(at), value: storeFor(at).story(storyId("a"))?.priority?.value };
        at = lay([story("a")]);
        const noFile = {
          story: cli("priority", "zz", "1"),
          dotted: cli("priority", "../a", "1"),
          epic: cli("priority", "zz.md", "1"),
          nobody: cli("priority", "a", "1", "--by", "nobody"),
          written: written(at),
          records: [storeFor(at).story(storyId("zz")), storeFor(at).epic(epicFile("zz.md"))],
        };
        return { set, writers, agentRefused, noFile };
      }),
  },
  /**
   * Running story `a`'s file and the epics on `main`, and the checkout on `run/a`: `new c`, its priority as an agent,
   * `a`'s, and `new d` with a priority; then, back on `main`, `c`'s priority.
   */
  staged: {
    repo: { files: checkoutFiles([story("a", { status: "running" })]) },
    setup: ({ git }) => void git("checkout", "-q", "-b", "run/a"),
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const calls: string[] = [];
        const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
        const { cli, agentCli } = clis(root, logged);
        const at = lay([story("a", { status: "running" })]);
        const newC = cli("new", "c", "--epic", "e").code;
        const stagedC = agentCli("priority", "c", "2");
        const records = { c: storeFor(at).story(storyId("c")), staged: storeFor(at).story(storyId("a"))?.staged };
        const setA = agentCli("priority", "a", "3");
        const newD = cli("new", "d", "--epic", "e", "--priority", "4").lines.slice(1);
        const events = written(at);
        git(root, "checkout", "-q", "main");
        const onMain = cli("priority", "c", "5");
        return { newC, stagedC, records, setA, newD, events, onMain, calls, c: storeFor(at).story(storyId("c"))?.priority };
      }),
  },
  /** `scripts/brief.ts` committed, then deleted in `main`'s last commit; `scripts/kept.ts` on disk, and the Source's items naming both. */
  stale: {
    repo: { files: { "scripts/brief.ts": "// a brief\n" } },
    setup: ({ git }) => {
      git("rm", "-q", "scripts/brief.ts");
      git("commit", "-q", "-m", "drop the brief");
    },
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const calls: string[] = [];
        const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
        lay(pruneStories());
        writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), FOLLOW_UPS_EPIC);
        mkdirSync(join(root, "scripts"), { recursive: true });
        writeFileSync(join(root, "scripts/kept.ts"), "// here\n");
        writeFileSync(join(root, SOURCE), STALE_ITEMS.join("\n"));
        const out = run(["follow-ups-prune", "--stale"], root, {}, logged);
        const source = readFileSync(join(root, SOURCE), "utf8");
        const deleted = git(root, "rev-parse", "--short", "HEAD").out;
        rmSync(join(root, "scripts/kept.ts"));
        return { out, calls, source, deleted };
      }),
  },
});
