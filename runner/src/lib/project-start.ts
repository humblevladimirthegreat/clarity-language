/**
 * What `story-runner init` writes in a repository that has no runner yet (runner/docs/project-settings.md#starting): the
 * settings with the questions it can't answer marked, the pin, the folders of the backlog and what git ignores. It keeps
 * every file that is there, so a second run only adds what is missing. No CLI.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

import { INSTALLED, INSTALLED_DIR, PIN_FILES, PROJECT_SETTINGS_FILE } from "./checkout-root.ts";
import { cleanGit } from "./git-run.ts";
import { FOLDER_DEFAULTS } from "./settings-defaults.ts";
import { firstSettings, QUESTION } from "./settings-questions.ts";

/** This runner's own folder. */
const PACKAGE = join(import.meta.dirname, "..", "..");

/** The package's name, as a project's pin has it. */
export const PACKAGE_NAME = basename(INSTALLED_DIR);

/** What a project has git ignore. The runner's packages have no slash after them, since a worktree has a link there. */
export const IGNORED: readonly string[] = ["tmp/", ".claude/worktrees/", ...(INSTALLED ? [dirname(INSTALLED_DIR)] : [])];

/** The address and commit that npm installed this runner from, by the record npm keeps beside it; null without one. */
function installedFrom(): string | null {
  const record = join(dirname(PACKAGE), ".package-lock.json");
  if (!existsSync(record)) return null;
  const { packages } = JSON.parse(readFileSync(record, "utf8")) as { packages?: Record<string, { resolved?: string }> };
  return packages?.[`node_modules/${PACKAGE_NAME}`]?.resolved ?? null;
}

const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

/** Writes what the project at `root` lacks to start with; the files written, in order. */
export function startProject(root: string): string[] {
  const written: string[] = [];
  const write = (file: string, text: string): void => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
    written.push(file);
  };
  const add = (file: string, text: string): void => {
    if (!existsSync(join(root, file))) write(file, text);
  };
  const branch = cleanGit.git(root, "symbolic-ref", "--short", "HEAD");
  // fallback: a checkout with a detached HEAD names no branch, so the settings get the default
  const mainBranch = branch.ok ? branch.out : "main";
  add(PROJECT_SETTINGS_FILE, json(firstSettings({ name: basename(root), mainBranch, npmLock: existsSync(join(root, "package-lock.json")) })));
  if (INSTALLED) add(PIN_FILES[0]!, json({ private: true, dependencies: { [PACKAGE_NAME]: installedFrom() ?? `${QUESTION}the runner's Git address, then # and a full commit` } }));
  // Git keeps no empty folder.
  for (const folder of ["epics", "ideas", "stories"]) add(`${FOLDER_DEFAULTS.backlog}/${folder}/.gitkeep`, "");
  const ignore = join(root, ".gitignore");
  const old = existsSync(ignore) ? readFileSync(ignore, "utf8") : "";
  const missing = IGNORED.filter((line) => !old.split("\n").includes(line));
  if (missing.length > 0) write(".gitignore", `${old}${old === "" || old.endsWith("\n") ? "" : "\n"}${missing.join("\n")}\n`);
  return written;
}
