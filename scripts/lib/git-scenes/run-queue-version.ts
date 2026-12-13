/**
 * The git scenes of the runner's store version (`run-queue-version.test.ts`) (`git-scene.ts`): the reloaded child's
 * side of a merge that raised the store's version, on a clone with nothing to move. Its store is made in the run, in
 * `.git/backlog/`, which neither the recording's tree nor its hashes read.
 */
import { migrateToStore } from "../backlog-migration-views.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { forgetStore, storeFor } from "../backlog-store-for.ts";
import { type PrepareDeps, prepareStore } from "../backlog-store-startup.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

/** The version the child's code speaks: one above the store's. */
export const RAISED = STORE_VERSION + 1;

export const SCENES = defineScenes("run-queue-version", {
  /**
   * A clone with nothing to move gets an empty store at this code's version, the lower one; then `prepareStore` with
   * no step (nothing to do), with the step to the raised version twice (one upgrade), and with no step again (behind).
   */
  upgrade: {
    run: (c) => {
      const git = snapshotGit(c);
      const root = mainCheckout(c.root);
      const did = migrateToStore(root, { git: c.gitRaw }).did;
      storeFor(root, { git: c.gitRaw }).close();
      forgetStore(root);
      const logged: string[] = [];
      let stepped = 0;
      const deps = (more: Partial<PrepareDeps> = {}): PrepareDeps => ({
        log: (line) => logged.push(line),
        migrate: () => {
          throw new Error("a clone with a store is not migrated");
        },
        git,
        ...more,
      });
      const step = { version: RAISED, steps: { [STORE_VERSION]: () => void stepped++ } };
      const lines = [prepareStore(root, deps()), prepareStore(root, deps(step))];
      const upgraded = { stepped, logged: [...logged] };
      lines.push(prepareStore(root, deps(step)), prepareStore(root, deps()));
      forgetStore(root);
      return { did, lines, upgraded, stepped, logged };
    },
  },
});
