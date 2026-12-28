/**
 * The runner UI's edits of a story file's frontmatter (`runner-ui.md#the-runner-ui`): moving a story to another epic or
 * making it a lone story (`moveStory`), setting or clearing one of its flags, `global`, `reload` or `cloud`
 * (`setStoryFlag`), and setting its `effort` or its `model`, or clearing its `model` (`setStoryAgent`). Each writes the story file in its canonical shape and commits that file alone on `main`
 * (`commitFiles`); a refusal writes nothing.
 */
import { readFileSync } from "node:fs";
import { relative } from "node:path";

import { type Backlog, loadBacklog, type Story } from "./backlog.ts";
import { declaredAreas } from "./backlog-areas.ts";
import { parseStoryFile, readEpicFile, storyFileText, type StoryFile } from "./backlog-files.ts";
import { storeFor } from "./backlog-store-for.ts";
import { type Checkout, mainCheckout } from "./checkouts.ts";
import type { GitRun } from "./git-run.ts";
import { commitFiles } from "./main-commit.ts";
import { epicFile, storyFile, storyId } from "./plan-paths.ts";
import type { StoryAgentKey, StoryFlag } from "./runner-api.ts";
import { EFFORTS, MODEL_CHOICES } from "./agent-words.ts";
import { isModelWord } from "./run-queue-settings.ts";

/** The git that commits (the real `git` of git-run.ts outside tests) and the clock the backlog is read at. */
export type StoryEditDeps = { git: GitRun; now: Date; pause?: (ms: number) => void };

/** What an edit did: its message and its commit (null when the file already held the value), or why it did nothing. */
export type StoryEditResult = { ok: true; message: string; commit: string | null } | { ok: false; reason: string; missing?: true };

/** Story `id` of the backlog at `root`, with that backlog, or the refusal for a story that is missing or done. */
function openStory(root: Checkout, id: string, now: Date): { story: Story; backlog: Backlog } | Extract<StoryEditResult, { ok: false }> {
  const backlog = loadBacklog(root, now);
  const story = backlog.stories.find((s) => s.id === id);
  if (!story) return { ok: false, reason: `no story named ${JSON.stringify(id)}`, missing: true };
  if (story.status === "done") return { ok: false, reason: `story ${id} is done: its file is not rewritten` };
  return { story, backlog };
}

/** Writes `file` and commits it alone on `main` with `message`; the result's message is `done` with the commit. */
function commitStory(root: Checkout, file: StoryFile, message: string, done: string, deps: StoryEditDeps): StoryEditResult {
  const main = mainCheckout(root);
  const path = relative(root, storyFile(root, file.id));
  const r = commitFiles(deps.git, main, { writes: [{ path, text: storyFileText(file) }], message, ...(deps.pause ? { pause: deps.pause } : {}) });
  if (!r.ok) return { ok: false, reason: `the commit of ${path} failed, so the file is unchanged: ${r.reason}` };
  return { ok: true, message: `${done}; committed ${r.commit.slice(0, 12)}`, commit: r.commit };
}

/** Story `id`'s file as it is on disk. */
function storyFileOf(root: Checkout, id: string): StoryFile {
  return parseStoryFile(storyId(id), readFileSync(storyFile(root, id), "utf8"), false).file;
}

/**
 * Why story `story` may not have its file rewritten by an edit that `verb`s it, or null: only a `todo` story that is
 * neither in the cloud nor claimed by a session build, so no run branch holds a copy of its file.
 */
function underWayRefusal(root: Checkout, story: Story, verb: string): Extract<StoryEditResult, { ok: false }> | null {
  const id = story.id;
  if (story.status !== "todo") return { ok: false, reason: `story ${id} is ${story.status}: only a story the runner has not taken up ${verb}` };
  const record = storeFor(root).story(storyId(id));
  if (record?.cloud) return { ok: false, reason: `story ${id} is in the cloud: it ${verb} once it is back` };
  if (record?.sessionBuild) return { ok: false, reason: `story ${id} is claimed by a session build: it ${verb} once the claim is released` };
  return null;
}

/**
 * Moves story `id` into epic `epic` (a file name, `.md` added when missing), or makes it a lone story (`epic` null),
 * and commits its file. Only a `todo` story that is neither in the cloud nor claimed by a session build moves, so no
 * run branch holds a copy of its file; a refill story never does, since it names its epic in `standing`. The target
 * is a `READY` epic. A story that takes its areas from the epic it leaves keeps them as its own, so it still has some.
 */
export function moveStory(root: Checkout, id: string, epic: string | null, deps: StoryEditDeps): StoryEditResult {
  const open = openStory(root, id, deps.now);
  if ("ok" in open) return open;
  const { story, backlog } = open;
  if (story.kind === "refill" || story.standing) return { ok: false, reason: `story ${id} is a refill story: it belongs to no epic` };
  const busy = underWayRefusal(root, story, "moves");
  if (busy) return busy;
  const target = epic === null ? null : epicFile(epic);
  const where = target === null ? "a lone story" : `in epic ${target}`;
  if ((story.epic === null ? null : epicFile(story.epic)) === target) return { ok: true, message: `runner-ui: ${id} is already ${where}; nothing to change`, commit: null };
  if (target !== null) {
    const info = readEpicFile(root, target);
    if (!info.found) return { ok: false, reason: `no epic named ${target}`, missing: true };
    if (info.status !== "READY") return { ok: false, reason: `epic ${target} is not READY: a story moves only into a ready epic` };
  }
  const file = storyFileOf(root, id);
  const areas = file.areas ?? declaredAreas(backlog, story) ?? undefined;
  const moved: StoryFile = { ...file, epic: target, ...(areas ? { areas } : {}) };
  const kept = !file.areas && areas ? ` and keeps its areas (${areas.join(", ")}) as its own` : "";
  const subject = target === null ? `${id}: made a lone story from the runner UI` : `${id}: moved into epic ${target} from the runner UI`;
  return commitStory(root, moved, subject, `runner-ui: ${id} is now ${where}${kept}`, deps);
}

/**
 * Sets (`on`) or clears story `id`'s flag `flag` and commits its file: a set flag is `true`, a cleared one left out.
 * Any story not `done` takes it; a value the file already holds commits nothing.
 */
export function setStoryFlag(root: Checkout, id: string, flag: StoryFlag, on: boolean, deps: StoryEditDeps): StoryEditResult {
  const open = openStory(root, id, deps.now);
  if ("ok" in open) return open;
  const { story } = open;
  const word = on ? "on" : "off";
  if ((story[flag] === true) === on) return { ok: true, message: `runner-ui: ${id}'s ${flag} is already ${word}; nothing to change`, commit: null };
  const { [flag]: _old, ...rest } = storyFileOf(root, id);
  const file: StoryFile = on ? { ...rest, [flag]: true } : rest;
  return commitStory(root, file, `${id}: ${flag} ${word} from the runner UI`, `runner-ui: set ${id}'s ${flag} ${word}`, deps);
}

/**
 * Sets story `id`'s `effort` or `model` (`key`) to `value` and commits its file; a `model` of null is left out, so its
 * phase owners run on the default, `OWNER_MODEL` through `modelOverrides`. An `effort` is never cleared, since a story
 * not done needs one, and is one of `EFFORTS`; a `model` is a model word (`isModelWord`). Only a story the runner has not taken up takes it
 * (`underWayRefusal`), as for a move; a value the file already holds commits nothing.
 */
export function setStoryAgent(root: Checkout, id: string, key: StoryAgentKey, value: string | null, deps: StoryEditDeps): StoryEditResult {
  const open = openStory(root, id, deps.now);
  if ("ok" in open) return open;
  const { story } = open;
  const busy = underWayRefusal(root, story, "changes its agent");
  if (busy) return busy;
  if (key === "effort" && (value === null || !(EFFORTS as readonly string[]).includes(value))) return { ok: false, reason: `effort must be one of ${EFFORTS.join(", ")}` };
  if (key === "model" && value !== null && !isModelWord(value)) return { ok: false, reason: `model must be one of ${MODEL_CHOICES.join(", ")}, one word with no \`/\`, or null for the default` };
  const shown = value ?? "the default";
  if ((story[key] ?? null) === value) return { ok: true, message: `runner-ui: ${id}'s ${key} is already ${shown}; nothing to change`, commit: null };
  const { [key]: _old, ...rest } = storyFileOf(root, id);
  const file = (value === null ? rest : { ...rest, [key]: value }) as StoryFile;
  return commitStory(root, file, `${id}: ${key} ${shown} from the runner UI`, `runner-ui: set ${id}'s ${key} to ${shown}`, deps);
}
