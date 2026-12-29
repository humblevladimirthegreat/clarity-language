/**
 * What a new worktree gets from the checkout it is made from, by the project's settings (`worktrees`,
 * runner/docs/project-settings.md): links to installed packages, copies of caches and saved state, and empty folders.
 */
import { cpSync, existsSync, lstatSync, mkdirSync, realpathSync, symlinkSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { INSTALLED } from "./checkout-root.ts";
import { matchesAny } from "./path-patterns.ts";
import { PROJECT_SETTINGS_FILE, type ProjectSettings, readProjectSettings } from "./project-settings.ts";

export type WorktreeSettings = ProjectSettings["worktrees"];

/** What the settings of the checkout at `root` say of its worktrees, and the link to an installed runner, which every worktree shares; nothing when it has no settings file. */
export function worktreeSettings(root: string): WorktreeSettings {
  // fallback: a checkout with no settings is of no project the runner runs, since it refuses to start without them
  if (!existsSync(join(root, PROJECT_SETTINGS_FILE))) return { link: [], copy: [], make: [], handBack: [], results: [], unitLeaves: [], unitIgnores: [] };
  const settings = readProjectSettings(root).worktrees;
  return INSTALLED ? { ...settings, link: [...new Set([".runner/node_modules", ...settings.link])] } : settings;
}

/**
 * Seeds a new worktree at `to` from the checkout at `from`. A link points at the real folder, so a worktree made from one
 * whose packages are links still works after that one is removed. `leaves` are the paths it does not copy.
 */
export function seedWorktree(from: string, to: string, { link, copy, make }: WorktreeSettings = worktreeSettings(from), leaves: readonly string[] = []): void {
  for (const path of link) {
    if (!existsSync(join(from, path)) || existsSync(join(to, path))) continue;
    mkdirSync(dirname(join(to, path)), { recursive: true });
    symlinkSync(realpathSync(join(from, path)), join(to, path));
  }
  const left = (source: string): boolean => {
    const path = relative(from, source);
    return matchesAny(leaves, lstatSync(source).isDirectory() ? `${path}/` : path);
  };
  for (const path of copy) if (existsSync(join(from, path))) cpSync(join(from, path), join(to, path), { recursive: true, filter: (source) => !left(source) });
  for (const path of make) mkdirSync(join(to, path), { recursive: true });
}
