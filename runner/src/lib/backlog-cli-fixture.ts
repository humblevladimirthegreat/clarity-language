/**
 * The checkout and the command line the tests of `runner/src/backlog.ts` share (`runner/src/backlog.test.ts`,
 * `runner/src/backlog-done.test.ts`): each file runs in a process of its own, so `root` is one test file's alone.
 */
import { rmSync } from "node:fs";
import { run } from "../backlog.ts";
import { forgetStore } from "./backlog-store-for.ts";
import type { Story, StoryState } from "./backlog.ts";
import type { MainCheckout } from "./checkouts.ts";
import type { GitResult } from "./git-run.ts";
import { layCheckout } from "./git-scenes/cli-backlog.ts";
import { tempCheckout } from "./temp-checkout.ts";

export let root: MainCheckout;

/** A checkout laid by {@link layCheckout} in a new folder that is no git repository; its root. */
export function checkout(stories: Story[], states: Record<string, StoryState> = {}): string {
  root = tempCheckout("backlog-cli-");
  layCheckout(root, stories, states);
  return root;
}

/** A git no test may reach: a command that asks git anything runs in a scene of `git-scenes/cli-backlog.ts`. */
export const NO_GIT = (_cwd: string, ...args: string[]): GitResult => {
  throw new Error(`git ${args.join(" ")} was asked`);
};

/** The command line as the user runs it: no Claude Code session in the environment, and no git asked. */
export const cli = (...argv: string[]) => run(argv, root, {}, NO_GIT);

/** The command line as an agent runs it. */
export const agentCli = (...argv: string[]) => run(argv, root, { CLAUDECODE: "1" }, NO_GIT);

/** What `run` returns for a command that fails: every line is an error. */
export const refused = (lines: string[], code: number) => ({ lines, errors: lines, code });

export function cleanup(): void {
  if (root) {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  }
}
