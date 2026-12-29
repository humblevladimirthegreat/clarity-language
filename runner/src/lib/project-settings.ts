/**
 * The project's settings (runner/docs/project-settings.md): what the queue runner may not take for granted about the repo
 * it runs, in one tracked file, `.runner/project.json`, held to `settingsSchema`. The runner's own settings (`parallel`,
 * `ceiling` and the rest) are in the store (`run-queue-settings.ts`), since they change while it runs.
 *
 * The runner reads the main checkout's file, never that of a branch it checks, so no branch changes its own gate. A file
 * of an older `version` goes through `UPGRADES` as it is read; one that is newer than this code is refused. A runner
 * already up reads the file again with the code it started on, so a setting that code lacks stands in
 * `ADDED_SETTINGS_FILE` until no such runner is left.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

import { FOLDER_DEFAULTS, LEDGER_DEFAULT } from "./settings-defaults.ts";
import { openQuestions } from "./settings-questions.ts";

import { ADDED_SETTINGS_FILE, PROJECT_SETTINGS_FILE, withAdded } from "./checkout-root.ts";

/** Where the settings are, from a checkout's root. */
export { ADDED_SETTINGS_FILE, PROJECT_SETTINGS_FILE };

/** The version of the settings' shape that this code reads. Raise it with a step in `UPGRADES` when a setting is renamed or dropped. */
export const SETTINGS_VERSION = 1;

/** What a command line may hold for the runner to fill in, each as one argument (`fillCommand`, project-checks.ts). */
export const PLACEHOLDERS = {
  main: "the main branch's name",
  worktree: "the folder of the checkout the command runs in",
  since: "the commit to check from",
  files: "each file, as an argument of its own; it stands alone in its argument",
  log: "the file with the output of the run that failed",
  result: "where the command may write what it found",
} as const;
export type Placeholder = keyof typeof PLACEHOLDERS;

/** The placeholders in one argument of a command line. */
export const placeholdersIn = (arg: string): string[] => [...arg.matchAll(/\{([A-Za-z]+)\}/g)].map((m) => m[1]!);

/** A command line whose placeholders are among `allowed`: a list of arguments, which no shell reads. */
function command(allowed: readonly Placeholder[]) {
  return z
    .array(z.string())
    .min(1)
    .superRefine((args, ctx) => {
      if (args[0] === "" || (args[0] !== undefined && placeholdersIn(args[0]).length)) ctx.addIssue({ code: "custom", message: "its first argument is the program to run" });
      for (const arg of args) {
        for (const name of placeholdersIn(arg)) {
          if (!(allowed as readonly string[]).includes(name)) ctx.addIssue({ code: "custom", message: `\`{${name}}\` is not filled in here; ${allowed.map((a) => `\`{${a}}\``).join(", ")} may be used` });
          else if (name === "files" && arg !== "{files}") ctx.addIssue({ code: "custom", message: "`{files}` stands alone in its argument, since each file becomes one" });
        }
      }
    });
}

const SMALL = ["main", "worktree"] as const;
const WHOLE = [...SMALL, "result"] as const;

/** A variable's value, whose placeholders are among `allowed`; it is one value, so never `{files}`. */
const variable = (allowed: readonly Placeholder[]) =>
  z.string().superRefine((value, ctx) => {
    for (const name of placeholdersIn(value)) if (!(allowed as readonly string[]).includes(name)) ctx.addIssue({ code: "custom", message: `\`{${name}}\` is not filled in here; ${allowed.map((a) => `\`{${a}}\``).join(", ")} may be used` });
  });

/** How any check runs, besides its command line: `allowed` are the placeholders its variables may hold. */
const runs = (allowed: readonly Placeholder[] = SMALL) => ({
  weight: z.enum(["light", "heavy"]).default("light").describe("`heavy` takes one of the machine's slots for heavy runs. A command that takes a slot itself is `light`."),
  minutes: z.number().positive().default(120).describe("The time limit."),
  env: z.record(z.string(), variable(allowed)).default({}).describe("Variables added to the command's environment, their placeholders filled in."),
});

const paths = z.array(z.string().min(1));
const folder = z.string().regex(/^[^/\s].*[^/]$/, "a folder from the root, with no slash at either end");

const checksSchema = z.strictObject({
  setup: z
    .strictObject({
      command: command(SMALL),
      inputs: z.array(z.string().regex(/^[^*]*[^*/]$/, "a file, not a pattern or a folder")).default([]).describe("The files whose change means that the packages are out of step, so the setup runs again. Without any, it runs once in each checkout."),
      installs: z.string().optional().describe("The folder the setup fills. A worktree's link to the main checkout's is removed before a setup of its own."),
      ...runs(),
    })
    .optional()
    .describe("Sets up a new worktree. Without it, nothing is set up."),
  quick: z.strictObject({ command: command(SMALL), ...runs() }).optional().describe("What a phase owner checks a cluster with. Without it, the owner runs `full`."),
  full: z
    .strictObject({
      command: command(WHOLE).describe("The whole check, which the merge runs."),
      gate: z.array(command(WHOLE)).min(1).optional().describe("What the gate after a phase runs in place of `command`: each in turn, until a result says `complete`."),
      since: command([...WHOLE, "since"]).optional().describe("A narrower check of what changed since `{since}`, for a merge whose earlier round passed the whole check, and for `land`. Without it, `command` runs."),
      ignores: paths.default([]).describe("The paths that this check does not read: a rebase that brings changes to these alone needs no new check."),
      ...runs(WHOLE),
    })
    .describe("What a branch must pass: the gate after a phase, and the merge."),
  failures: z.strictObject({ command: command([...SMALL, "log"]), ...runs() }).optional().describe("After a failed `full`, prints what failed, one a line: a file, or a file, a tab and the test's name. Without it, the whole failure is one item."),
  rerun: z.strictObject({ command: command([...SMALL, "files"]), ...runs() }).optional().describe("Runs the failed files again, on the branch and on the main branch's commit. Without it, `full` runs on the main branch's commit."),
  extra: z
    .array(z.strictObject({ name: z.string().min(1), command: command(WHOLE), paths: paths.min(1), ...runs(WHOLE) }))
    .default([])
    .describe("Checks the merge runs after `full`, each when the branch changes a path it names."),
}).refine((checks) => checks.rerun === undefined || checks.failures !== undefined, { path: ["failures"], message: "`rerun` needs it, to know which files to run again" });

const commands = z.array(z.string().min(1)).default([]);

const generatorSchema = z.strictObject({
  command: command(SMALL),
  paths: paths.optional().describe("Runs only when one of these changed. Without it, always."),
  writes: paths.optional().describe("The files it writes, which are committed alone. Without it, every tracked file it changed."),
});

/** The settings, each with its default. A key with no default and no `optional` is required. */
export const settingsSchema = z.strictObject({
  version: z.literal(SETTINGS_VERSION),
  name: z.string().min(1).describe("The project's name."),
  mainBranch: z.string().min(1).default("main").describe("The branch that stories merge into."),
  push: z.boolean().default(true).describe("Whether the runner pushes the main branch to `origin` after each merge."),
  attribution: z.string().regex(/^[\w-]+: \S/, "a trailer: its key, a colon, a space and how its value starts").default("Co-Authored-By: Claude").describe("How the line starts that ends the message of an agent's commit."),
  folders: z
    .strictObject({
      backlog: folder.default(FOLDER_DEFAULTS.backlog),
      plans: folder.default(FOLDER_DEFAULTS.plans),
      runState: folder.default(FOLDER_DEFAULTS.runState),
      notes: folder.default(FOLDER_DEFAULTS.notes),
      procedures: folder.default(FOLDER_DEFAULTS.procedures),
    })
    .prefault({})
    .describe("The folders of the backlog, of the handoffs, of the stories' run state, of the project's notes, and of its own procedure pages."),
  notes: z
    .strictObject({
      ledger: z.string().regex(/^[\w./-]+\.md$/, "a Markdown file").default(LEDGER_DEFAULT).describe("The optimization ledger."),
      records: paths.default([]).describe("The notes that are records and not guidance, beside the ledger: no list of the notes' pages has them."),
    })
    .prefault({}),
  areas: z
    .record(z.string().regex(/^[a-z][a-z0-9-]*$/, "lowercase letters, digits and hyphens"), paths)
    .default({ all: ["**"] })
    .refine((areas) => Object.keys(areas).length > 0, "at least one area")
    .describe("Each area with its path patterns: `/` at the end makes a folder, `*` matches any characters but `/`, and `**` any at all. A path that two areas match belongs to the more specific pattern."),
  shared: z
    .strictObject({
      noArea: paths.default([]).describe("The paths that belong to no area."),
      mergeSafe: paths.default([]).describe("The files that two runs may both change, besides those `.gitattributes` merges by a driver."),
      hubs: paths.default([]).describe("The paths that a tool rewrites across the repo, so that two runs that touch one overlap."),
      generated: paths.default([]).describe("The files a tool writes, whose changed lines do not count toward an area."),
      tests: paths.default([]).describe("The test files, whose changed lines do not count toward an area."),
    })
    .prefault({}),
  worktrees: z
    .strictObject({
      link: paths.default([]).describe("What a new worktree links from the main checkout."),
      copy: paths.default([]).describe("What it copies."),
      make: paths.default([]).describe("The empty folders it gets."),
      handBack: paths.default([]).describe("The files that a story's merge copies from its worktree to the main checkout, where newer: what a check keeps for its next run, which only saves time and names no file by its absolute path."),
      results: paths.default([]).describe("The folders of results that cost money to make again, such as a paid model's replies: at a run's end, merged or cut, each `.jsonl` file's new lines are added to the main checkout's, and any other file is copied where newer."),
      unitLeaves: paths.default([]).describe("What a leaf's worktree does not copy, and reads from its parent checkout."),
      unitIgnores: paths.default([]).describe("The files whose uncommitted change does not keep a leaf's worktree from being made."),
    })
    .prefault({}),
  checks: checksSchema,
  machine: z
    .strictObject({ folder: z.string().regex(/^(~\/|\/)/, "an absolute path, or one from ~/").optional().describe("The folder that every project on the machine shares its limits through, in place of the user's own.") })
    .prefault({}),
  hooks: z
    .strictObject({ bash: paths.default([]).describe("The project's own rules about a Bash call: files that export `rule`, which the runner's one Bash hook asks beside its own."),
      advice: paths.default([]).describe("The project's own advice at an edit or a Bash call: files that export `WARNINGS`, `notes` or both, which the runner's edit-time hook gives beside its own."),
      folders: z.array(z.string().regex(/^[\w.-]+$/)).default([]).describe("The top folders, beside `docs` and `runner`, in which a path that a Bash call writes counts as an edit."),
      agents: z.array(z.string().min(1)).default([]).describe("The project's own agents, beside the runner's: the hooks treat each as a leaf, and count the idle calls of one that `wholePages` does not name."),
      longScripts: z.array(z.string().min(1)).default([]).describe("The npm scripts that take minutes, beside `test`: a subagent may not chain two of them in one call."),
      wholePages: z.array(z.string().min(1)).default([]).describe("The project's agents that may read a long page whole, beside the phase owner."),
    })
    .prefault({}),
  report: z
    .strictObject({
      queries: commands.describe("The commands that only look something up."),
      probes: commands.describe("The commands that try one case."),
      checks: commands.describe("The commands that run a check, beside `build`, `verify`, `test` and each `lint`."),
      reruns: commands.describe("The commands whose second run with no edit between counts as a rerun, beside `build`, `verify` and `test`."),
      lineKinds: z.record(z.string().regex(/^[a-z][a-z-]*$/, "lowercase letters and hyphens"), paths).default({}).describe("The project's own kinds of file for the counts of changed lines, each with its path patterns, tried in this order after tests and code."),
    })
    .prefault({})
    .describe("What the reports on a run know of the project. A command is an npm script by its name or a script file by its path, with the words that must follow it, if any."),
  generators: z
    .strictObject({
      afterUnitMerge: z.array(generatorSchema).default([]).describe("Run in this order once a leaf's commits are on the story's branch, the output of each committed alone."),
      afterRebase: z.array(generatorSchema).default([]).describe("Run by `land` after its rebase and before its check, the output of each committed alone."),
    })
    .prefault({}),
});

export type ProjectSettings = z.infer<typeof settingsSchema>;
export type ProjectChecks = ProjectSettings["checks"];
export type Generator = z.infer<typeof generatorSchema>;
/** How a check runs, besides its command line: its weight, its time limit and its environment. */
export type RunSpec = Pick<ProjectChecks["full"], "weight" | "minutes" | "env">;

type Raw = Record<string, unknown>;

/** `UPGRADES[n]` turns the settings of version `n + 1` into those of the next version. A setting renamed or dropped has a step here. */
export const UPGRADES: readonly ((old: Raw) => Raw)[] = [];

/** Settings `raw` brought to the version that follows the last of `steps`; as they are when they name no older version. */
export function upgraded(raw: Raw, steps: readonly ((old: Raw) => Raw)[] = UPGRADES): Raw {
  const from = raw["version"];
  if (typeof from !== "number" || !Number.isInteger(from) || from < 1) return raw;
  return steps.slice(from - 1).reduce<Raw>((old, step, i) => ({ ...step(old), version: from + i + 1 }), raw);
}

/** Settings that cannot be used, the message naming the file and each setting that is missing or wrong; `faults` has each alone. */
export class ProjectSettingsError extends Error {
  readonly faults: readonly string[];
  constructor(message: string, faults: readonly string[] = [message]) {
    super(message);
    this.faults = faults;
  }
}

/** The value at `path` in `raw`; undefined when a step of it is missing. */
const valueAt = (raw: unknown, path: readonly PropertyKey[]): unknown =>
  path.reduce<unknown>((at, key) => (typeof at === "object" && at !== null ? (at as Record<PropertyKey, unknown>)[key] : undefined), raw);

/** The JSON of the settings file `name`, whose text is `text`. */
function jsonOf(name: string, text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new ProjectSettingsError(`${name} is not JSON: ${(error as Error).message}`);
  }
}

/** The settings in `text`, the text of a settings file, with those in `added`, the text of `ADDED_SETTINGS_FILE`; throws a `ProjectSettingsError` that names each fault. */
export function parseProjectSettings(text: string, added: string | null = null): ProjectSettings {
  let raw = jsonOf(PROJECT_SETTINGS_FILE, text);
  if (added !== null) {
    try {
      raw = withAdded(raw as Raw, jsonOf(ADDED_SETTINGS_FILE, added) as Raw);
    } catch (error) {
      throw new ProjectSettingsError((error as Error).message);
    }
  }
  const isObject = typeof raw === "object" && raw !== null && !Array.isArray(raw);
  if (isObject && typeof (raw as Raw)["version"] === "number" && ((raw as Raw)["version"] as number) > SETTINGS_VERSION) {
    throw new ProjectSettingsError(`${PROJECT_SETTINGS_FILE} is of version ${(raw as Raw)["version"]}, and this runner reads up to ${SETTINGS_VERSION}: update the runner`);
  }
  const current = isObject ? upgraded(raw as Raw) : raw;
  const parsed = settingsSchema.safeParse(current);
  const open = openQuestions(current);
  if (parsed.success && open.length === 0) return parsed.data;
  // A question in the place of an answer is of another shape too, which says nothing more.
  const wrong = (parsed.error?.issues ?? []).filter((issue) => !open.some(({ path }) => path === issue.path.map(String).join(".")));
  const faults = [
    ...open.map(({ path, question }) => `\`${path}\` has no answer yet: ${question}`),
    ...wrong.map((issue) => {
      const name = issue.path.map(String).join(".") || "the file";
      return issue.path.length && valueAt(current, issue.path) === undefined ? `\`${name}\` is missing` : `\`${name}\`: ${issue.message}`;
    }),
  ];
  throw new ProjectSettingsError(`${PROJECT_SETTINGS_FILE}: ${faults.join("; ")}`, faults);
}

/** The settings of the project whose checkout is at `root`; throws a `ProjectSettingsError` when there are none, or they are wrong. */
export function readProjectSettings(root: string): ProjectSettings {
  const file = join(root, PROJECT_SETTINGS_FILE);
  if (!existsSync(file)) throw new ProjectSettingsError(`${PROJECT_SETTINGS_FILE} is missing in ${root}: the runner needs the project's settings, \`checks.full\` at least`);
  const added = join(root, ADDED_SETTINGS_FILE);
  return parseProjectSettings(readFileSync(file, "utf8"), existsSync(added) ? readFileSync(added, "utf8") : null);
}

/** Why the runner may not start on the settings at `root`, or null when it may. */
export function settingsRefusal(root: string): string | null {
  try {
    readProjectSettings(root);
    return null;
  } catch (error) {
    if (!(error instanceof ProjectSettingsError)) throw error;
    return `the project's settings can't be used: ${error.message}`;
  }
}
