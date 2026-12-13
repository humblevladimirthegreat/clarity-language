/** The git scenes of `scripts/merge-drivers/install.mjs` (`git-scene.ts`): the merge drivers set in a checkout's config. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { DRIVERS, installDrivers } from "../../merge-drivers/install.mjs";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";

/** Runs `installDrivers` on `git`, keeping each git call's arguments and each line it logs to `console.error`. */
function install(root: string, git: GitRun, before: (args: string[]) => void = () => {}) {
  const calls: string[] = [];
  const errors: unknown[][] = [];
  const logged = console.error;
  console.error = (...args: unknown[]) => void errors.push(args);
  try {
    const changed = installDrivers(root, (cwd, ...args) => {
      before(args);
      calls.push(args.join(" "));
      return git(cwd, ...args);
    });
    return { changed, calls, errors };
  } finally {
    console.error = logged;
  }
}

export const SCENES = defineScenes("install", {
  /** A fresh checkout: every key is set, read back, and a second run changes nothing. */
  fresh: {
    run: ({ root, gitRaw }) => {
      const first = install(root, gitRaw);
      const config = Object.fromEntries(DRIVERS.flatMap((d) => [`merge.${d.name}.name`, `merge.${d.name}.driver`]).map((key) => [key, gitRaw(root, "config", "--get", key).out]));
      return { first: first.changed, config, second: install(root, gitRaw).changed };
    },
  },
  /**
   * The lexicon driver's name is already set and the sidebar's is old; another process holds the config's lock
   * (a real `.git/config.lock`, made just before it) when the sidebar driver is set.
   */
  differs: {
    setup: ({ git }) => {
      git("config", "merge.ageben-lexicon.name", DRIVERS[0]!.description);
      git("config", "merge.ageben-sidebar.name", "an old name");
    },
    run: ({ root, gitRaw }) =>
      install(root, gitRaw, (args) => {
        if (args[0] === "config" && args[1] === "merge.ageben-sidebar.driver") writeFileSync(join(root, ".git/config.lock"), "");
      }),
  },
  /** A folder that is no checkout. */
  noRepo: { repo: null, run: ({ root, gitRaw }) => install(root, gitRaw) },
});
