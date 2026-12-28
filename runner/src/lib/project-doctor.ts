/**
 * What is missing or wrong in a project before the runner can build its stories, each with what settles it
 * (`story-runner doctor`, runner/docs/project-settings.md#starting). It changes nothing in the checkout: a worktree's
 * setup is tried in a throwaway one. The modules that need the project's settings end a program that has none, so they
 * are loaded only once the settings can be used. No CLI.
 */
import { accessSync, constants, existsSync, lstatSync, readFileSync, unlinkSync } from "node:fs";
import { delimiter, join } from "node:path";

import { INSTALLED, PIN_FILES, PROJECT_SETTINGS_FILE } from "./checkout-root.ts";
import { cleanGit } from "./git-run.ts";
import { commandText } from "./project-checks.ts";
import { type ProjectSettings, ProjectSettingsError, readProjectSettings } from "./project-settings.ts";
import { IGNORED, PACKAGE_NAME } from "./project-start.ts";
import { commandLine, inProjectForm } from "./runner-commands.ts";
import { setupChanges } from "./runner-setup.ts";

/** One thing missing or wrong, and what settles it: a command, or an edit. */
export type Fault = { what: string; settle: string };

const { git } = cleanGit;

/** The settings of the project at `root`, or each fault that keeps them from being used. */
function settingsOf(root: string): { settings: ProjectSettings } | { faults: Fault[] } {
  if (!existsSync(join(root, PROJECT_SETTINGS_FILE))) return { faults: [{ what: `there is no ${PROJECT_SETTINGS_FILE}`, settle: `\`${commandLine(root, "init")}\`` }] };
  try {
    return { settings: readProjectSettings(root) };
  } catch (error) {
    if (!(error instanceof ProjectSettingsError)) throw error;
    return { faults: error.faults.map((what) => ({ what: `${PROJECT_SETTINGS_FILE}: ${what}`, settle: `edit ${PROJECT_SETTINGS_FILE}` })) };
  }
}

/** What is wrong with the repository itself: who commits, a first commit, the branch, and what git ignores. */
function repositoryFaults(root: string, mainBranch: string): Fault[] {
  const faults: Fault[] = [];
  if (!git(root, "var", "GIT_COMMITTER_IDENT").ok) faults.push({ what: "Git has no name for who commits", settle: "`git config user.name NAME && git config user.email ADDRESS`" });
  if (!git(root, "rev-parse", "--verify", "--quiet", "HEAD").ok) faults.push({ what: "nothing is committed, and a story starts from a commit", settle: "`git add --all && git commit --message=\"Start the runner\"`, once the rest is settled" });
  const branch = git(root, "symbolic-ref", "--short", "HEAD");
  const on = branch.ok ? branch.out : "no branch";
  // A worktree is on a branch of its own.
  if (on !== mainBranch && lstatSync(join(root, ".git")).isDirectory()) faults.push({ what: `the checkout is on ${on}, and stories merge into \`${mainBranch}\``, settle: `\`git switch ${mainBranch}\`, or \`mainBranch\` in ${PROJECT_SETTINGS_FILE}` });
  for (const path of IGNORED.filter((line) => line !== ".claude/worktrees/")) {
    const rule = git(root, "check-ignore", "--verbose", path);
    // The rule is between the second colon and the tab. One that ends in a slash passes over the link a worktree has there.
    const wrong = !rule.ok || (!path.endsWith("/") && rule.out.split("\t")[0]!.endsWith("/"));
    if (wrong) faults.push({ what: `Git does not ignore \`${path}\`${rule.ok ? " where it is a link, as in a worktree" : ""}`, settle: `\`${commandLine(root, "init")}\`, which adds the line to .gitignore` });
  }
  return faults;
}

/** What is wrong with the pin, which says what runner every checkout and machine of the project gets. */
function pinFaults(root: string): Fault[] {
  if (!INSTALLED) return [];
  const [manifest, lock] = PIN_FILES as [string, string];
  if (!existsSync(join(root, manifest))) return [{ what: `there is no ${manifest}, the runner's pin`, settle: `\`${commandLine(root, "init")}\`` }];
  const { dependencies } = JSON.parse(readFileSync(join(root, manifest), "utf8")) as { dependencies?: Record<string, string> };
  const pin = dependencies?.[PACKAGE_NAME];
  const install = `\`npm install --prefix .runner '<the runner's Git address>#<full commit>'\``;
  if (pin === undefined || !/#[0-9a-f]{40}$/.test(pin)) return [{ what: `${manifest} names no full commit of ${PACKAGE_NAME} (${pin ?? "it is not there"})`, settle: install }];
  return existsSync(join(root, lock)) ? [] : [{ what: `there is no ${lock}`, settle: "`npm install --prefix .runner`" }];
}

/** Each command line the settings name, with the setting that names it. */
function commandsOf({ checks, generators }: ProjectSettings): [string, readonly string[]][] {
  const { setup, quick, full, failures, rerun, extra } = checks;
  return [
    ...Object.entries({ setup, quick, full, failures, rerun }).flatMap(([name, check]): [string, readonly string[]][] => (check === undefined ? [] : [[`checks.${name}`, check.command]])),
    ...(full.gate ?? []).map((command): [string, readonly string[]] => ["checks.full.gate", command]),
    ...(full.since === undefined ? [] : [["checks.full.since", full.since] as [string, readonly string[]]]),
    ...extra.map(({ name, command }): [string, readonly string[]] => [`checks.extra (${name})`, command]),
    ...Object.entries(generators).flatMap(([name, list]) => list.map(({ command }): [string, readonly string[]] => [`generators.${name}`, command])),
  ];
}

function runs(file: string): boolean {
  try {
    accessSync(file, constants.X_OK);
    return true;
    // fallback: the caller asks whether the file can be run, and one that is not there cannot
  } catch {
    return false;
  }
}

/** Programs whose first argument is a script. */
const READS_SCRIPT = /^(?:sh|bash|dash|zsh|node|tsx|python3?|ruby|perl|php)$/;

/** What command line `argv` names that is not there, in words; null when all of it is that can be told without running it. */
export function missingPart(root: string, argv: readonly string[], path = process.env["PATH"] ?? ""): string | null {
  const [program, ...args] = argv as [string, ...string[]];
  const found = program.includes("/") ? runs(join(program.startsWith("/") ? "/" : root, program)) : path.split(delimiter).some((dir) => runs(join(dir, program)));
  if (!found) return `there is no program \`${program}\`${program.includes("/") ? "" : " on the PATH"}`;
  const first = args[0];
  if (READS_SCRIPT.test(program) && first !== undefined && /^[^-{][^{]*$/.test(first)) return existsSync(first.startsWith("/") ? first : join(root, first)) ? null : `there is no file \`${first}\``;
  if (program !== "npm") return null;
  const words = args.filter((arg) => arg !== "-s" && arg !== "--silent");
  const script = words[0] === "run" ? words[1] : words[0] === "test" ? "test" : undefined;
  if (script === undefined || script.startsWith("-")) return null;
  const manifest = join(root, "package.json");
  const scripts = existsSync(manifest) ? (JSON.parse(readFileSync(manifest, "utf8")) as { scripts?: Record<string, string> }).scripts : undefined;
  return scripts?.[script] === undefined ? `package.json has no script \`${script}\`` : null;
}

function commandFaults(root: string, settings: ProjectSettings): Fault[] {
  return commandsOf(settings).flatMap(([setting, command]) => {
    const missing = missingPart(root, command);
    return missing === null ? [] : [{ what: `\`${setting}\` runs \`${commandText(command)}\`, and ${missing}`, settle: `add it, or name another command in ${PROJECT_SETTINGS_FILE}` }];
  });
}

/** The agents and hooks that `setup` has not written, or that differ from what it writes. */
function agentFaults(root: string): Fault[] {
  let files: string[];
  try {
    files = setupChanges(root).map(({ file }) => file);
    // fallback: user input that is reported: the message names the source at fault, as a launch's refusal does
  } catch (error) {
    return [{ what: `the runner's agents and hooks can't be put together: ${error instanceof Error ? error.message : String(error)}`, settle: "mend the file it names" }];
  }
  return files.length === 0 ? [] : [{ what: `the runner's agents and hooks are not as it writes them (${files.length > 2 ? `${files.slice(0, 2).join(", ")} and ${files.length - 2} more` : files.join(", ")})`, settle: `\`${commandLine(root, "setup")}\`` }];
}

/** What the project's worktrees would lack, since a worktree has only what is committed. */
function uncommittedFaults(root: string): Fault[] {
  if (!git(root, "rev-parse", "--verify", "--quiet", "HEAD").ok) return [];
  const paths = [".runner", ".claude/agents", ".claude/settings.json", ".gitignore"];
  const status = git(root, "status", "--porcelain", "--", ...paths);
  if (!status.ok) throw new Error(`git status failed in ${root}: ${status.out}`);
  return status.out === "" ? [] : [{ what: `not committed, so no worktree has it: ${status.out.split("\n").map((line) => line.slice(3)).join(", ")}`, settle: "`git add` and `git commit`" }];
}

/** The backlog's store, by the reason it can't be opened. */
async function storeFaults(root: string): Promise<Fault[]> {
  const { CloneStoreError, openClone } = await import("./backlog-store-clone.ts");
  try {
    openClone(root, { readOnly: true }).close();
    return [];
  } catch (error) {
    if (!(error instanceof CloneStoreError)) throw error;
    return [{ what: inProjectForm(root, error.message), settle: `\`${commandLine(root, `backlog -- ${error.problem === "snapshot" ? "restore" : "migrate --write"}`)}\`` }];
  }
}

/** The end of the throwaway worktree's name, apart from that of the gate's. */
const TRIAL = ".doctor.baseline";

/**
 * Runs `checks.setup` in a throwaway worktree of the last commit, which gets what a story's gets. The folder that the
 * setup fills is not linked there, so the setup runs whether or not the main checkout is in step.
 */
async function setupFaults(root: string, { checks: { setup } }: ProjectSettings): Promise<Fault[]> {
  if (setup === undefined) return [];
  const [{ makeSnapshot, removeSnapshot }, { realSetup, setupLog, syncCheckout }] = await Promise.all([import("./snapshot-worktree.ts"), import("./setup-sync.ts")]);
  const worktree = makeSnapshot(root, "HEAD", cleanGit.gitRaw, TRIAL);
  try {
    const filled = setup.installs === undefined ? null : join(worktree, setup.installs);
    if (filled !== null && lstatSync(filled, { throwIfNoEntry: false })?.isSymbolicLink() === true) unlinkSync(filled);
    const log = setupLog(root, "doctor");
    const synced = await syncCheckout({ log: () => {}, project: () => readProjectSettings(root), setup: realSetup }, "doctor:", worktree, log);
    return synced.ok ? [] : [{ what: `\`checks.setup\` fails in a new worktree: ${synced.reason}`, settle: `mend it, or \`checks.setup\` in ${PROJECT_SETTINGS_FILE}, and commit` }];
  } finally {
    removeSnapshot(root, cleanGit.gitRaw, TRIAL);
  }
}

/** Each thing missing or wrong in the project at `root`; `trySetup` false leaves out the trial of a worktree's setup, which may take minutes. */
export async function projectFaults(root: string, { trySetup = true }: { trySetup?: boolean } = {}): Promise<Fault[]> {
  const read = settingsOf(root);
  const settings = "settings" in read ? read.settings : null;
  const claude = missingPart(root, ["claude"]);
  const faults = [
    ...("faults" in read ? read.faults : []),
    ...pinFaults(root),
    ...(claude === null ? [] : [{ what: `${claude}, which the runner starts for every phase`, settle: "install Claude Code" }]),
    ...repositoryFaults(root, settings?.mainBranch ?? git(root, "symbolic-ref", "--short", "HEAD").out),
    ...agentFaults(root),
    ...uncommittedFaults(root),
  ];
  if (settings === null) return faults;
  const commands = commandFaults(root, settings);
  const committed = git(root, "rev-parse", "--verify", "--quiet", "HEAD").ok;
  const tried = trySetup && committed && !commands.some(({ what }) => what.startsWith("`checks.setup`"));
  return [...faults, ...commands, ...(await storeFaults(root)), ...(tried ? await setupFaults(root, settings) : [])];
}
