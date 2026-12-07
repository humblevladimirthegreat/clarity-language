// Runs one story of the product backlog in a cloud session instead of the local runner (run-story-in-cloud.md).
//
// Run: npm run run-story -- <id> --cloud [--again] [--ceiling N]   launch, quick, in the main checkout: check the story
//        is ready (not done, no cloud record, `todo` with a priority, its `after` stories done, no open decision) and
//        may run beside every story under way, local or in the cloud; push `main` when it is ahead of `origin/main`
//        (never pull or rebase it); fire the routine once with `<id>` (and `--ceiling N`), never retried; write the
//        story's cloud record (tmp/state/queues/cloud/<id>.json); start the story's watcher detached, and print the
//        session URL and the watcher's log path. `--again` fires a new session on a story whose session was lost:
//        it replaces the record's session and starts a watcher only when none is alive
//      npm run run-story -- --in-cloud <id> [--ceiling N]   the run, in the cloud session: the runner's steps on the
//        one story, in the clone, which is the main checkout and the run worktree at once, on `run/<id>` (from
//        `origin/run/<id>` when the branch is there, else `origin/main`); push the branch after the plan, each phase
//        and at the end; at `merging` run the audit, the retro and the optimize, push and exit 0; a stop or a park is
//        recorded, pushed, and exits 3
//      npm run run-story -- --watch <id>   the story's watcher, local, which the launch starts: poll `run/<id>` on
//        `origin` every 5 minutes and log its status, phase and any stop; land the story when it says `merging` with
//        the retro recorded (the existing `merge` under the merge lock, then push `main`, delete `origin/run/<id>`,
//        remove the cloud record, exit 0); a stop on the branch or a failed landing keeps the record and exits 3
//      npm run run-story -- <id> --land   land once with the watcher's code, without polling; refuses unless the branch
//        says `merging`
//      npm run run-story -- --status [<id>]   each story with a cloud record (one story's with an id): its session URL,
//        when it was fired, whether its watcher is alive, and the branch's status, phase and any stop
// A story in the cloud counts as under way: `next` and the runner's `pick` pass it over, and the launch's slot checks
// count it as the runner's do.
//   --ceiling  the share of the 7-day window the cloud run may fill, an integer from 1 to 99
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.js";
import { git } from "./lib/run-queue-procs.ts";
import { fireRoutine, routineEnv } from "./lib/run-story-fire.ts";
import { launch, parseStoryArgs, type StoryArgs } from "./lib/run-story-launch.ts";
import { cloudLines, cloudViews } from "./lib/run-story-record.ts";

async function main(): Promise<number> {
  let args: StoryArgs;
  try {
    args = parseStoryArgs(process.argv.slice(2));
  } catch (error) {
    console.error((error as Error).message);
    return 2;
  }
  switch (args.mode) {
    case "launch":
      return launch(REPO_ROOT, args, {
        fire: (payload, routine) => fireRoutine(payload, routine),
        git,
        spawn,
        now: () => new Date(),
        log: (line) => console.log(line),
        routine: () => routineEnv(REPO_ROOT),
      });
    case "status": {
      const views = cloudViews(REPO_ROOT);
      if (args.id === null) for (const line of cloudLines(views)) console.log(line);
      else {
        const own = views.filter((v) => v.id === args.id);
        console.log(own.length ? cloudLines(own)[0] : `cloud: ${args.id} has no cloud record`);
      }
      return 0;
    }
    case "in-cloud":
    case "watch":
    case "land":
      console.error(`run-story: --${args.mode} is not built yet`);
      return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main().then((code) => process.exit(code));
