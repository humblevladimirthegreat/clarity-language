/**
 * The git scene of the commands at reload (`reload-commands.test.ts`) (`git-scene.ts`): a clone with one linked
 * worktree, from which a session sets, lists and takes back a command that waits in the main checkout, as it does from
 * the main checkout itself.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, type Ignore } from "../git-scene.ts";
import { mainCheckoutRoot } from "../heavy-lock.mjs";
import { askAtReload, waitingCommands, type WaitingCommand } from "../reload-commands.ts";

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the waiting commands' files, which hold the time each was set" },
  { path: "wt", why: "the worktree git checks out, which the run only reads the root of" },
];

const ENV = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "me" };

export const SCENES = defineScenes("reload-commands", {
  /** The set, the list and the take-back from each checkout: the messages, and what waited in the main checkout between. */
  checkouts: {
    repo: { files: { ".gitignore": "wt/\ntmp/\n" } },
    ignore: IGNORE,
    setup: (s) => void s.git("worktree", "add", "-q", "-b", "side", "wt/side"),
    run: async ({ root, git }) => {
      // A replay checks no worktree out, and `mainCheckoutRoot` asks git only about a folder that is there.
      mkdirSync(join(root, "wt/side"), { recursive: true });
      const opts = { env: ENV, git, standing: () => "open" as const, denial: async () => null };
      const from = async (checkout: string): Promise<{ set: boolean; listed: WaitingCommand[]; taken: string; left: number }> => {
        const set = await askAtReload(checkout, { atReload: { command: "echo hi", reason: "to greet", after: null } }, opts);
        const listed = waitingCommands(mainCheckoutRoot(checkout, git)!);
        const taken = await askAtReload(checkout, { atReloadRemove: listed[0]!.n }, opts);
        return { set: set.ok, listed, taken: taken.message, left: waitingCommands(root).length };
      };
      return { main: await from(root), worktree: await from(join(root, "wt/side")) };
    },
  },
});
