/**
 * The runner's side of the cut at the phase cap (docs/meta/procedures/final-phase.md#cap-cut), and of a user's cut
 * (stops.md#cutting-a-story): a final phase's `DONE` with a `- Split:` field taken or refused, the split's story
 * marked `capSplit` and its priority staged, the split added to the `after` of each story that waits on its parent
 * before the merge, and the merge's note. Their log lines and commits say *cut by the user* for a split of a user's cut,
 * read from the parent's cut mark, which stays on its record until its merge is done (`merge`), and *at the phase cap*
 * otherwise. `runner/src/lib/run-queue-phases.ts` and `runner/src/lib/run-queue-stop-now.ts` call them, with the `QueueRun`
 * passed as `tr`.
 */
import type { QueueRun } from "../run-queue.ts";
import { loadFiles, type StoryFile, storyFileText } from "./backlog-files.ts";
import { storeFor } from "./backlog-store-for.ts";
import type { Checkout, RunCheckout } from "./checkouts.ts";
import { type PhaseName, runBranch, STORIES_DIR, storyId } from "./plan-paths.ts";
import { type BranchChange, commitChanges } from "./run-queue-branch-files.ts";
import type { Outcome } from "./run-queue-state.ts";
import { type CutMark, readCut } from "./story-cut.ts";
import { stop } from "./run-queue-taken-up.ts";

/**
 * A phase report's `- Split:` field as the runner checks it: the phase, its outcome, whether it was the final phase
 * (`PhaseLaunch.final`), the story it names, and the user's cut that made the phase final (null at the phase cap).
 */
export type SplitClaim = { phase: PhaseName; outcome: Outcome; final: boolean; split: string; cut: CutMark | null };

/** Why a split was made, as its log lines and commits say it: a user's cut, or the phase cap. */
const CAUSE = { user: "cut by the user", cap: "at the phase cap" } as const;

/** `split from <from>` with its cause: `split from x at the phase cap`, or `split from x, cut by the user`. */
const splitFrom = (from: string, cause: string): string => (cause === CAUSE.user ? `split from ${from}, ${cause}` : `split from ${from} ${cause}`);

/**
 * The cause of story `id`'s splits at its merge: the user's when its record still holds a cut mark, else the phase cap.
 * A mark that does not read counts as none, since these steps only word the log and a commit.
 */
function splitCause(tr: QueueRun, id: string): string {
  try {
    return readCut(tr.deps.root, id) === null ? CAUSE.cap : CAUSE.user;
  } catch { // fallback: optional data: an unreadable mark only changes the wording, and the next boundary stops on it
    return CAUSE.cap;
  }
}

/**
 * The priority the runner stages for a split's story: its parent's plus 0.001, so it ranks right after its parent's
 * place; null, none, when the parent has none.
 */
export function splitPriority(parent: number | null): number | null {
  return parent === null ? null : Number((parent + 0.001).toFixed(9));
}

/** The story files of the checkout at `root` that are not done, or the problems of those that do not read. */
function openStoryFiles(root: Checkout, now: Date): { stories: StoryFile[]; problems: string[] } {
  const files = loadFiles(root, now);
  return { stories: files.stories.filter((s) => !s.done), problems: files.problems };
}

/**
 * Takes or refuses the `- Split:` field of story `id`'s phase report (`claim`), read in its run worktree `cwd`. It is
 * taken only on a `DONE` from the final phase, naming a story file on the run branch, not done, whose `from` names `id`.
 * A split taken gets `"capSplit": true` in its file and `id`'s `cloud` (`backlog.md#frontmatter-fields`), whatever its
 * owner wrote, committed on the run branch, and its priority staged on `id`'s
 * record (`priority-staged`, as the runner), which becomes its own once `id` is done: `splitPriority` of `id`'s, none
 * when `id` has none. Returns why a split is refused, which stops the story; null when it is taken.
 */
export function acceptSplit(tr: QueueRun, id: string, cwd: RunCheckout, claim: SplitClaim): string | null {
  const { phase, outcome, final, split, cut } = claim;
  const cause = cut === null ? CAUSE.cap : CAUSE.user;
  const field = split === "" ? "a `- Split:` field that names no story" : `a \`- Split: ${split}\` field`;
  if (outcome !== "DONE") return `phase ${phase} reports ${outcome} with ${field}: a split comes only with DONE (final-phase.md#cap-cut)`;
  if (!final) return `phase ${phase} is not the last the phaseCap allows, but its report has ${field}: only the phase cap cuts a story (final-phase.md#cap-cut)`;
  if (cut !== null && cut.rest !== "story") return `phase ${phase}'s report has ${field}, but the user's cut ${cut.rest === "idea" ? "cuts the rest back to an idea" : "drops the rest"} in place of a new story (\`backlog cut --rest ${cut.rest}\`)`;
  if (split === "") return `phase ${phase}'s report has ${field}`;
  if (split === id) return `phase ${phase}'s report has ${field}, which names the story itself`;
  const rel = `${STORIES_DIR}/${split}.md`;
  const files = loadFiles(cwd, tr.deps.now());
  const { problems } = files;
  const file = files.stories.find((s) => s.id === split && !s.done);
  const parent = files.stories.find((s) => s.id === id);
  if (file === undefined) {
    const problem = problems.find((p) => p.startsWith(`story \`${split}\`:`));
    return `phase ${phase}'s report has ${field}, but ${problem ?? `the run branch has no story file \`${rel}\``}`;
  }
  if (file.from !== id) return `phase ${phase}'s report has ${field}, but that story's \`from\` is ${file.from ? `\`${file.from}\`` : "unset"}, not \`${id}\``;
  const marked: BranchChange = { kind: "write", path: rel, content: storyFileText({ ...file, capSplit: true, ...(parent?.cloud === undefined ? {} : { cloud: parent.cloud }) }) };
  const failed = commitChanges((at, ...args) => tr.deps.git(at, ...args), cwd, [marked], `${split}: ${splitFrom(id, cause)}, marked capSplit by the runner`);
  if (failed !== null) return `committing the capSplit mark on ${rel} on ${runBranch(id)} failed: ${failed}`;
  const value = splitPriority(tr.get(id).spec.priority);
  if (value !== null) tr.apply({ kind: "priority-staged", id, story: split, value });
  const priority = value === null ? `with no priority, since ${id} has none` : `at priority ${value} once ${id} is done`;
  tr.deps.log(`run-queue: ${id} phase ${phase} DONE, ${cut === null ? "split at the phase cap" : cause}: ${split} takes the rest, ${priority}`);
  return null;
}

/**
 * Before story `id`'s merge, after its last rebase onto `main`: each story split from it at the phase cap (`capSplit`,
 * `from` naming `id`) joins the `after` of every story not done whose `after` names `id`, in `id`'s epic or not, in one
 * commit on the run branch, so a story that waited on the whole of `id` still waits on the whole of it. A dependent the
 * split already waits on, through its own `after` or a path of `after` links, the links added here counted, is skipped
 * and logged, since the link would close a cycle. Commits nothing when there is no split or each dependent names it
 * already or is skipped, so a resumed merge can run it again. A story file that does not read, or a commit git
 * refuses, stops the story.
 */
export async function addSplitDependents(tr: QueueRun, id: string): Promise<void> {
  const cwd = tr.deps.worktree(id);
  const files = loadFiles(cwd, tr.deps.now());
  const { problems } = files;
  const stories = files.stories.filter((s) => !s.done);
  const splits = stories.filter((s) => s.capSplit === true && s.from === id).map((s) => s.id);
  if (!splits.length) return;
  const cause = splitCause(tr, id);
  if (problems.length) return stop(tr, id, `${splits.join(", ")}, ${splitFrom(id, cause)}, could not be added to the after of the stories that wait on ${id}: ${problems.join("; ")}`, "story");
  // Every story's `after`, done ones included, as the cycle check reads them (`validateFiles`), with each link added below.
  const after = new Map(files.stories.map((s) => [s.id, [...s.after]]));
  const changes: BranchChange[] = [];
  const dependents: string[] = [];
  for (const story of stories) {
    if (splits.includes(story.id) || !story.after.includes(id)) continue;
    const added: string[] = [];
    for (const split of splits) {
      if (story.after.includes(split)) continue;
      const path = afterPath(after, split, story.id);
      if (path !== null) {
        tr.deps.log(`run-queue: ${id}: ${split}, ${splitFrom("it", cause)}, not added to the after of ${story.id}, which it waits on (${path.join(" -> ")}): the link would close a cycle`);
        continue;
      }
      after.get(story.id)!.push(split);
      added.push(split);
    }
    if (!added.length) continue;
    changes.push({ kind: "write", path: `${STORIES_DIR}/${story.id}.md`, content: storyFileText({ ...story, after: [...story.after, ...added] }) });
    dependents.push(story.id);
  }
  if (!changes.length) return;
  const message = `${id}: ${splits.join(", ")}, ${splitFrom("it", cause)}, added to the after of ${dependents.join(", ")}`;
  const failed = commitChanges((at, ...args) => tr.deps.git(at, ...args), cwd, changes, message);
  if (failed !== null) return stop(tr, id, `committing the after of ${dependents.join(", ")} on ${runBranch(id)} failed, so nothing is merged: ${failed}`, "story");
  tr.deps.log(`run-queue: ${message}`);
}

/** The `after` path from story `from` to story `to` (`from` waits on `to`, directly or through others), from first to last; null when there is none. */
export function afterPath(after: ReadonlyMap<string, readonly string[]>, from: string, to: string): string[] | null {
  const seen = new Set<string>();
  const walk = (at: string): string[] | null => {
    if (at === to) return [at];
    if (seen.has(at)) return null;
    seen.add(at);
    for (const next of after.get(at) ?? []) {
      const rest = walk(next);
      if (rest !== null) return [at, ...rest];
    }
    return null;
  };
  return from === to ? null : walk(from);
}

/**
 * After story `id`'s merge, a `note` line for each story split from it at the phase cap, read on `main`: the priority
 * staged for it, which becomes its own once `id` is done, or that it has none and waits on one. It stops nothing.
 */
export function logSplitNotes(tr: QueueRun, id: string): void {
  const { stories } = openStoryFiles(tr.deps.root, tr.deps.now());
  const splits = stories.filter((s) => s.capSplit === true && s.from === id);
  if (!splits.length) return;
  const staged = storeFor(tr.deps.root).story(storyId(id))?.staged ?? {};
  const cause = splitCause(tr, id);
  const was = cause === CAUSE.user ? "was cut by the user" : "was split at the phase cap";
  for (const split of splits) {
    const value = staged[split.id]?.value;
    const priority = value === undefined ? "with no priority, so it waits on one" : `at priority ${value}, the runner's, once ${id} is done`;
    tr.deps.log(`run-queue: note: ${id} ${was}: ${split.id} takes the rest, ${priority}`);
  }
}
