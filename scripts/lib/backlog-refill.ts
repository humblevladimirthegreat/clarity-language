/**
 * The refill writer (`standing-epics.md#refill`): on demand, adds standing epic `<epic>`'s refill story as a lone story with
 * `standing` naming the epic, and commits that file alone with `refill <id>: written for <epic>`. The file holds no
 * status and no priority, and the writer sends the store nothing, so the story reads as `todo` with no priority. The
 * story's body names the epic and copies its **Design authority:** line, so it meets a lone story's Definition of Ready
 * once someone gives it a priority; its phase owner works from the epic's `## Refill` section.
 * `npm run backlog -- refill <epic>` and the runner UI's **New refill** button call it.
 */
import { readFileSync } from "node:fs";

import { loadBacklog } from "./backlog.ts";
import { type StoryFile, storyFileText } from "./backlog-files.ts";
import { REFILL_COMMIT_PREFIX, refillEffort, refillFileFront, refillId, refillRefusal } from "./backlog-standing.ts";
import { type Checkout, mainCheckout } from "./checkouts.ts";
import { commitFiles } from "./main-commit.ts";
import { epicFile, findEpic, STORIES_DIR, storyId } from "./plan-paths.ts";
import { git, type GitRun } from "./git-run.ts";

/** What `writeRefill` takes beyond the epic: the date of the id (the backlog's today by default), who asked, and the git that commits (the real one by default). */
export type RefillOptions = { today?: string; via?: string; git?: GitRun };

/** The story `writeRefill` wrote and committed, its file relative to the root; or why it wrote none. */
export type RefillResult = { ok: true; id: string; file: string } | { ok: false; reason: string };


/** The body of standing epic `epic`'s refill story: one sentence, then the epic's **Design authority:** line when it has one. */
function refillBody(epic: string, epicText: string): string {
  const authority = epicText.match(/^\*\*Design authority:\*\*.*$/m)?.[0];
  const sentence = `A refill of standing epic \`${epic}\`: its work is the epic's \`## Refill\` section, with \`{story}\` read as this story's id.`;
  return `${[sentence, ...(authority ? [authority] : [])].join("\n\n")}\n`;
}

/**
 * Writes standing epic `epic`'s refill story and commits it alone (`refill <id>: written for <epic>`, with ` (<via>)`
 * when `via` is given). Refuses as `refillRefusal` does. The write and the commit are one `commitFiles` call, so a
 * refused commit leaves no file and no staged path.
 */
export function writeRefill(root: Checkout, epic: string, opts: RefillOptions = {}): RefillResult {
  const name = epicFile(epic);
  const backlog = loadBacklog(root, new Date());
  const refusal = refillRefusal(backlog, name);
  if (refusal !== null) return { ok: false, reason: refusal };
  const id = refillId(name.slice(0, -3), opts.today ?? backlog.today, [...backlog.stories.map((s) => s.id), ...backlog.unparsed]);
  const epicText = readFileSync(findEpic(root, name)!, "utf8");
  const file: StoryFile = { ...refillFileFront(name, null, refillEffort(epicText)), id: storyId(id), body: refillBody(name, epicText), done: false };
  const message = `${REFILL_COMMIT_PREFIX}${id}: written for ${name}${opts.via ? ` (${opts.via})` : ""}`;
  const path = `${STORIES_DIR}/${id}.md`;
  const r = commitFiles(opts.git ?? git, mainCheckout(root), { writes: [{ path, text: storyFileText(file) }], message });
  return r.ok ? { ok: true, id, file: path } : { ok: false, reason: `the commit of ${path} failed: ${r.reason.trim()}` };
}
