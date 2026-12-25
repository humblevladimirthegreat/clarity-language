/**
 * The backlog's tracked files, read with no store and no git: each story file's frontmatter and body, and the epics the
 * stories name. A story file holds what a person writes (its epic, its links, its size, its flags); its status, its
 * priority and `skipRetro` are in the store's record of it (`backlog-record.ts`), and `joinBacklog` puts the two
 * together as the `Backlog` the rest of the code reads (`backlog.ts`). `validateFiles` holds the checks that need the
 * files only, so they run in a clone that has no store.
 *
 * A file written before the store existed still has `status`, `priority` or `skipRetro` in its frontmatter, and an epic
 * a **Priority:** line. Those are read past, and `loadFiles` lists each such file under `legacy`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import type { Checkout } from "./checkouts.ts";

import { type Backlog, epicDependencies, type EpicInfo, parseStoryText, type Story, type StoryAudit } from "./backlog.ts";
import type { BacklogRecords } from "./backlog-commands.ts";
import { epicStanding, REFILL_KIND } from "./backlog-standing.ts";
import { epicStatus } from "./epic-status.ts";
import { DONE_STORIES_DIR, type EpicFile, epicFile, epicFiles, findEpic, STORIES_DIR, STORY_DIRS, type StoryId, storyId } from "./plan-paths.ts";
import { MODEL_CHOICES } from "./agent-words.ts";
import { isModelWord } from "./run-queue-settings.ts";
import { EFFORTS, PLAN_ID } from "./run-queue-state.ts";
import { AREAS, epicAreasLine } from "./story-areas.ts";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** A cause key of the optimization ledger: an H3 of its `## Opportunities`, lowercase words joined by `-`. */
const CAUSE_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const AUDITS = ["auto", "review"] as const satisfies readonly StoryAudit[];

/**
 * The frontmatter of a story file: every key it may hold, and no other. A left-out link list reads as `[]`, a left-out
 * `size` or `defer_until` as null; a flag is left out when it is not set. `effort` and `cloud` are left out only on a
 * done story, which `validateFiles` checks.
 */
export const storyFileSchema = z.strictObject({
  /** The epic's file name (`name.md`), or null for a lone story. */
  epic: z.string().refine((name) => name.trim() !== "").nullable(),
  /** The stories that block this one, of any epic. */
  after: z.array(z.string()).default(() => []),
  /** Stories that bear on this one and never block it. */
  related: z.array(z.string()).default(() => []),
  supersedes: z.array(z.string()).exactOptional(),
  /** The story a carryover came from. */
  from: z.string().nullable().exactOptional(),
  /** `true` marks the story the runner split off its `from` at the phase cap (`final-phase.md#cap-cut`), which writes it. */
  capSplit: z.boolean().exactOptional(),
  /** The effort every phase owner of the story runs at (`planning.md#choosing-effort`); required on a story not done, which `validateFiles` checks. */
  effort: z.enum(EFFORTS).exactOptional(),
  /**
   * The model every phase owner of the story runs on, over `modelOverrides` (`backlog.md#frontmatter-fields`): a model
   * word (`isModelWord`). Left out, `OWNER_MODEL` through `modelOverrides`.
   */
  model: z.string().refine(isModelWord).exactOptional(),
  /** The forecast in phases. */
  size: z.number().min(0).nullable().default(null),
  /** An ISO date before which the story is not ready. */
  defer_until: z.string().regex(ISO_DATE).nullable().default(null),
  /** `true` has the runner reload on its new code after this story merges. */
  reload: z.boolean().exactOptional(),
  /**
   * `true` marks the story safe to run in a cloud session, `false` one that is not (`backlog.md#frontmatter-fields`);
   * required on a story not done, which `validateFiles` checks.
   */
  cloud: z.boolean().exactOptional(),
  /** `true` marks a story whose change reaches across much of the repo, so it runs alone. */
  global: z.boolean().exactOptional(),
  /** The areas of the repo it changes (`story-areas.ts`); left out, its epic's **Areas:** line gives them. */
  areas: z.array(z.enum(AREAS)).exactOptional(),
  /** The kind of story, a row of a standing epic's `## Kinds` table, or `refill`. */
  kind: z.string().refine((kind) => kind.trim() !== "").exactOptional(),
  /** A refill story's standing epic, its file name. */
  standing: z.string().refine((name) => name.endsWith(".md")).exactOptional(),
  /** A refill story's scope: `urgent` for an urgent refill, which takes only the tagged items; left out for a full refill. */
  scope: z.literal("urgent").exactOptional(),
  /** Whether the story may run unattended (`auto`) or waits for the user's review first. */
  audit: z.enum(AUDITS).exactOptional(),
  /** The optimization ledger's cause key the story acts on. */
  opportunity: z.string().regex(CAUSE_KEY).exactOptional(),
});

type StoryFileFront = z.infer<typeof storyFileSchema>;
type FrontKey = keyof StoryFileFront;

/** A story file: its frontmatter, its id (the file name without `.md`), its body, and whether it sits in `done/`. */
export type StoryFile = StoryFileFront & { id: StoryId; body: string; done: boolean };

/** The keys a story file held before the store did, which are read past. */
export const LEGACY_KEYS = ["status", "priority", "skipRetro"] as const;

/**
 * The subject of the one commit `migrate --write` makes (`backlog-migrate.ts`). That commit cuts those keys from every
 * story file and the **Priority:** line from every epic at once, so it says nothing of when a story or an epic was
 * last worked on, and a reader of last-edit dates passes it over (`lastEdits`, `backlog-refine.ts`).
 */
export const MIGRATION_SUBJECT = "backlog: migrate --write, the stories' state and the epics' priorities are in the store";

/**
 * The subject of the one commit the store's upgrade to version 5 makes (`backlog-epic-move.ts`), moving every epic into
 * the one epic folder. Like the migration's, it says nothing of when an epic was last worked on.
 */
export const EPIC_MOVE_SUBJECT = "backlog: every epic in one folder, ready or refining by its Status keyword";

/** The keys in the order a story file writes them; the optional ones only when set. */
const FRONT_KEYS = ["epic", "after", "related", "supersedes", "from", "capSplit", "effort", "model", "size", "defer_until", "reload", "cloud", "global", "areas", "kind", "standing", "scope", "audit", "opportunity"] as const satisfies readonly FrontKey[];
const OPTIONAL_KEYS: readonly FrontKey[] = ["supersedes", "from", "capSplit", "effort", "model", "reload", "cloud", "global", "areas", "kind", "standing", "scope", "audit", "opportunity"];

/** What is wrong with a key's value, in the words a story's author reads. */
const KEY_PROBLEMS: Record<FrontKey, string> = {
  epic: "`epic` must be an epic's file name or null",
  after: "`after` must be a list of story ids",
  related: "`related` must be a list of story ids",
  supersedes: "`supersedes` must be a list of story ids",
  from: "`from` must be a story id or null",
  capSplit: "`capSplit` must be true or false, or left out",
  effort: `\`effort\` must be one of ${EFFORTS.join(", ")}`,
  model: `\`model\` must be one of ${MODEL_CHOICES.join(", ")}, one word with no \`/\`, or left out`,
  size: "`size` must be a number of units or null",
  defer_until: "`defer_until` must be an ISO date or null",
  reload: "`reload` must be true or false, or left out",
  cloud: "`cloud` must be true or false",
  global: "`global` must be true or false, or left out",
  areas: `\`areas\` must be a list of area names (${AREAS.join(", ")}), or left out`,
  kind: "`kind` must be a kind's name, or left out",
  standing: "standing must be an epic file name",
  scope: "`scope` must be `urgent`, or left out",
  audit: `\`audit\` must be one of ${AUDITS.join(", ")}, or left out`,
  opportunity: "`opportunity` must be a ledger cause key, or left out",
};


/** The problems of a frontmatter object the schema refused: one per key at fault, and one per key a story file does not hold. */
function frontProblems(issues: readonly z.core.$ZodIssue[]): string[] {
  const out: string[] = [];
  for (const issue of issues) {
    if (issue.code === "unrecognized_keys") out.push(...issue.keys.map((key) => `\`${key}\` is not a key of a story file`));
    else {
      const key = String(issue.path[0] ?? "");
      out.push(Object.hasOwn(KEY_PROBLEMS, key) ? KEY_PROBLEMS[key as FrontKey] : `${issue.path.map(String).join(".") || "frontmatter"}: ${issue.message}`);
    }
  }
  return [...new Set(out)];
}

/** `front` checked against the schema; throws an Error listing the problems. */
function checkedFront(front: Record<string, unknown>): StoryFileFront {
  const parsed = storyFileSchema.safeParse(front);
  if (!parsed.success) throw new Error(frontProblems(parsed.error.issues).join("; "));
  return parsed.data;
}

/**
 * A story file's text as story `id`'s file, with the old-format keys it holds (`LEGACY_KEYS`), which are read past
 * whatever their values. A frontmatter `id` is read past too (`validateFiles` checks it against the file name). Throws
 * an Error naming the problems: text that is not a frontmatter block and a body, a value the schema refuses, or a key a
 * story file does not hold.
 */
export function parseStoryFile(id: StoryId, text: string, done: boolean): { file: StoryFile; legacy: string[] } {
  const { front, body } = parseStoryText(text);
  const legacy = LEGACY_KEYS.filter((key) => Object.hasOwn(front, key));
  const skipped: readonly string[] = [...LEGACY_KEYS, "id"];
  const kept = Object.fromEntries(Object.entries(front).filter(([key]) => !skipped.includes(key)));
  return { file: { ...checkedFront(kept), id, body, done }, legacy };
}

/** A story file's text in its one canonical shape: the frontmatter as `JSON.stringify(front, null, 2)` with the keys in one order, then the body. */
export function storyFileText(file: StoryFile): string {
  const front: Record<string, unknown> = {};
  for (const key of FRONT_KEYS) {
    const value = file[key];
    if (OPTIONAL_KEYS.includes(key) && (value === undefined || value === null)) continue;
    front[key] = value ?? (key === "after" || key === "related" ? [] : null);
  }
  const checked = checkedFront(front);
  const body = file.body.endsWith("\n") || file.body === "" ? file.body : `${file.body}\n`;
  return `---\n${JSON.stringify(checked, null, 2)}\n---\n${body}`;
}

/**
 * Writes a story that is not done as its file in `stories/`, in the canonical shape and with only the keys a story
 * file holds; returns the file's path. Throws an Error naming the story for a value the schema refuses and for a done
 * story, whose file is in `done/`.
 */
export function writeStoryFile(root: Checkout, file: StoryFile): string {
  if (file.done) throw new Error(`story \`${file.id}\`: a done story's file is in \`${DONE_STORIES_DIR}/\` and is not rewritten`);
  let text: string;
  try {
    text = storyFileText(file);
  } catch (e) {
    throw new Error(`story \`${file.id}\`: ${(e as Error).message}`);
  }
  const path = join(root, STORIES_DIR, `${file.id}.md`);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  return path;
}

// ---------------------------------------------------------------------------
// Loading

/**
 * An epic as its file gives it: its folder (`null` when no epic folder has it), its **Depends on:** names, its
 * **Standing:** line (null for an epic that is not standing, or not READY), its **Areas:** names as written (null
 * with no such line), and the word on its **Parallel:** line (null with none).
 */
export type EpicDoc = Omit<EpicInfo, "priority" | "created">;

/** The backlog's files in the checkout at `root`. */
export type BacklogFiles = {
  root: Checkout;
  stories: StoryFile[];
  /** Each epic a story names, and each standing epic, by file name with `.md`. */
  epics: Map<EpicFile, EpicDoc>;
  /** Story files that did not parse, as `validateFiles` messages. */
  problems: string[];
  /** Ids of story files that did not parse, so links to them are not reported twice. */
  unparsed: string[];
  /** Today's ISO date, for `defer_until`. */
  today: string;
  /** The files with old-format fields, relative to `root`: a story file with one of `LEGACY_KEYS`, an epic with a **Priority:** line. */
  legacy: string[];
};

/** Epic `epic`'s file in the checkout at `root`, read as `loadFiles` reads it: its **Status:** keyword, not its folder, says whether it is ready. */
export function readEpicFile(root: Checkout, epic: string): EpicDoc {
  const name = epicFile(epic);
  const file = findEpic(root, name);
  const text = file === null ? null : readFileSync(file, "utf8");
  const status = text === null ? null : epicStatus(text);
  const standing = text !== null && status === "READY" ? epicStanding(text) : null;
  return { name, found: file !== null, status, dependsOn: epicDependencies(root, name), standing, areas: text === null ? null : epicAreasLine(text), parallel: text === null ? null : epicParallelLine(text) };
}

/** The word on epic text `text`'s **Parallel:** line, as written (`yes` is the one valid word); null with no such line. */
export function epicParallelLine(text: string): string | null {
  const m = /^\*\*Parallel:\*\*[ \t]*(\S*)/m.exec(text);
  return m ? m[1]! : null;
}

const mdFiles = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).sort() : []);

/**
 * The backlog's files in the checkout at `root`: every story file of both story folders, each epic a story names, and
 * each standing epic. Never throws on content: a file that does not parse is a problem. Reads no store and runs no git.
 */
export function loadFiles(root: Checkout, now: Date): BacklogFiles {
  const files: BacklogFiles = { root, stories: [], epics: new Map(), problems: [], unparsed: [], today: now.toISOString().slice(0, 10), legacy: [] };
  const seen = new Map<string, string>();
  for (const folder of STORY_DIRS) {
    for (const name of mdFiles(join(root, folder))) {
      const id = name.slice(0, -3);
      const twin = seen.get(id);
      if (twin !== undefined) {
        files.problems.push(`story \`${id}\`: a file in both \`${twin}/\` and \`${folder}/\``);
        continue;
      }
      seen.set(id, folder);
      // A file name `storyId` refuses has no story; `validateFiles` names it as an id that is no plan file name.
      let key: StoryId;
      try {
        key = storyId(id);
        // fallback: a file name that is no story id is reported by `validateFiles`
      } catch {
        files.unparsed.push(id);
        continue;
      }
      try {
        const { file, legacy } = parseStoryFile(key, readFileSync(join(root, folder, name), "utf8"), folder === DONE_STORIES_DIR);
        files.stories.push(file);
        if (legacy.length) files.legacy.push(`${folder}/${name}`);
        // fallback: a story file that does not parse is reported as a problem naming it
      } catch (e) {
        files.problems.push(`story \`${id}\`: ${(e as Error).message}`);
        files.unparsed.push(id);
      }
    }
  }
  // One order by file name across both folders, as a single folder's listing gives (`alpha-rest.md` before `alpha.md`).
  const fileName = (s: StoryFile): string => `${s.id}.md`;
  files.stories.sort((a, b) => (fileName(a) < fileName(b) ? -1 : fileName(a) > fileName(b) ? 1 : 0));
  for (const story of files.stories) {
    if (story.epic === null) continue;
    const name = epicFile(story.epic);
    if (!files.epics.has(name)) files.epics.set(name, readEpicFile(root, name));
  }
  const epics = epicFiles(root);
  for (const { name } of epics) {
    if (files.epics.has(name)) continue;
    const info = readEpicFile(root, name);
    if (info.standing) files.epics.set(name, info);
  }
  // Every epic file is asked for its old-format line, whether or not a story names it.
  for (const { rel } of epics) if (/^\*\*Priority:\*\*/m.test(readFileSync(join(root, rel), "utf8"))) files.legacy.push(rel);
  return files;
}

// ---------------------------------------------------------------------------
// The join

/**
 * The backlog as the rest of the code reads it: each story file with its record's status, priority, `skipRetro` and
 * `created`, and each epic with its record's priority and `created`. A file with no record is `todo` with no priority,
 * and an epic with none has no priority. `skipRetro` is set only when the record's is true. A record with no file is
 * left out.
 */
export function joinBacklog(files: BacklogFiles, records: BacklogRecords): Backlog {
  const stories = files.stories.map((file): Story => {
    const { done: _done, ...front } = file;
    const record = Object.hasOwn(records.stories, file.id) ? records.stories[file.id]! : null;
    const story: Story = { ...front, status: record?.life.status ?? "todo", priority: record?.priority?.value ?? null, created: record?.created ?? null };
    if (record?.skipRetro) story.skipRetro = true;
    if (record?.last) story.last = true;
    if (record?.cut) story.cut = record.cut;
    if (record?.paused) story.paused = record.paused;
    return story;
  });
  const epics = new Map<EpicFile, EpicInfo>();
  for (const [name, epic] of files.epics) {
    const record = Object.hasOwn(records.epics, name) ? records.epics[name]! : null;
    epics.set(name, { ...epic, priority: record?.priority?.value ?? null, created: record?.created ?? null });
  }
  return { root: files.root, stories, epics, problems: [...files.problems], unparsed: [...files.unparsed], today: files.today };
}

// ---------------------------------------------------------------------------
// Checks

/**
 * The problems the files alone show, as messages (`docs/meta/procedures/backlog.md#commands-and-checks`): a file that
 * does not parse, an id that is not a plan file name or not unique, a frontmatter `id` that is not the file name, a
 * link to no story, an open story with no `effort` or no `cloud`, an open story whose epic is in no epic folder or with no areas, the
 * refill rules, and a cycle of `after` links. A
 * story counts as done when its file sits in `done/`.
 */
export function validateFiles(files: BacklogFiles): string[] {
  const out = [...files.problems];
  const known = new Set([...files.stories.map((s) => s.id), ...files.unparsed]);
  const lower = new Map<string, string>();
  for (const id of [...known].sort()) {
    if (!PLAN_ID.test(id)) out.push(`story \`${id}\`: the id is not a plan file name (lowercase letters, digits, \`-\` and \`_\`)`);
    const twin = lower.get(id.toLowerCase());
    if (twin) out.push(`story \`${id}\`: the id is not unique (\`${twin}\`)`);
    lower.set(id.toLowerCase(), id);
  }
  const epicOf = (name: string): EpicDoc => files.epics.get(epicFile(name)) ?? readEpicFile(files.root, name);
  for (const s of files.stories) {
    const raw = readFrontId(files.root, s);
    if (raw !== undefined && raw !== s.id) out.push(`story \`${s.id}\`: frontmatter \`id\` \`${String(raw)}\` does not match the file name`);
    const links: [string, string[]][] = [
      ["after", s.after],
      ["related", s.related],
      ["supersedes", s.supersedes ?? []],
      ["from", s.from ? [s.from] : []],
    ];
    for (const [key, ids] of links) for (const id of ids) if (!known.has(id)) out.push(`story \`${s.id}\`: \`${key}\` names \`${id}\`, no story`);
    if (s.done) continue;
    if (s.effort === undefined) out.push(`story \`${s.id}\`: no \`effort\`, one of ${EFFORTS.join(", ")} (\`backlog.md#frontmatter-fields\`, \`planning.md#choosing-effort\`)`);
    if (s.cloud === undefined) out.push(`story \`${s.id}\`: no \`cloud\`, true when it is safe to run in the cloud and false when it is not (\`backlog.md#frontmatter-fields\`)`);
    const epic = s.epic === null ? null : epicOf(s.epic);
    if (s.epic !== null && !epic!.found) out.push(`story \`${s.id}\`: epic \`${epicFile(s.epic)}\` is in no epic folder`);
    else if (s.epic !== null && epic!.status === null) out.push(`story \`${s.id}\`: epic \`${epicFile(s.epic)}\` has no **Status:** keyword (READY or REFINING)`);
    // A refill story writes only backlog files, which no area owns; a story whose epic is at fault above is reported once.
    else if (s.kind !== REFILL_KIND && !s.areas && !epic?.areas) out.push(`story \`${s.id}\`: no \`areas\`, its own or its epic's **Areas:** line (\`backlog.md#frontmatter-fields\`)`);
  }
  for (const [name, epic] of files.epics) {
    for (const area of epic.areas ?? []) if (!(AREAS as readonly string[]).includes(area)) out.push(`epic \`${name}\`: **Areas:** names \`${area}\`, no area (${AREAS.join(", ")})`);
    if (epic.parallel != null && epic.parallel !== "yes") out.push(`epic \`${name}\`: **Parallel:** says \`${epic.parallel}\`; write \`yes\`, or leave the line out (\`planning.md#what-an-epic-holds\`)`);
  }
  out.push(...refillChecks(files, epicOf));
  out.push(...afterCycles(files));
  return out;
}

/**
 * The refill rules: no story but a refill has `scope`; on each story that is not done, a refill story has no epic and
 * names a standing epic that is `READY`, no other story has `standing`, and a standing epic has at most one refill story
 * not done of each scope, full or `urgent` (`standing-epics.md#refill`).
 */
function refillChecks(files: BacklogFiles, epicOf: (name: string) => EpicDoc): string[] {
  const out: string[] = [];
  for (const s of files.stories) if (s.kind !== "refill" && s.scope !== undefined) out.push(`story \`${s.id}\`: only a refill story has scope`);
  const open = files.stories.filter((s) => !s.done);
  for (const s of open) {
    if (s.kind !== "refill") {
      if (s.standing !== undefined) out.push(`story \`${s.id}\`: only a refill story has standing`);
      continue;
    }
    if (s.epic !== null) out.push(`story \`${s.id}\`: a refill story has no epic`);
    if (s.standing === undefined) out.push(`story \`${s.id}\`: a refill story names its standing epic`);
    else if (!epicOf(s.standing).standing) out.push(`story \`${s.id}\`: standing names no standing epic that is READY`);
  }
  const openRefills = open.filter((s) => s.kind === "refill" && s.standing !== undefined);
  for (const epic of [...new Set(openRefills.map((s) => s.standing!))]) {
    for (const scope of [undefined, "urgent"] as const) {
      const ids = openRefills.filter((s) => s.standing === epic && s.scope === scope).map((s) => s.id);
      const what = scope ? "urgent refill story" : "refill story";
      if (ids.length > 1) out.push(`story \`${ids[0]}\`: standing epic \`${epic}\` has more than one ${what} not done: ${ids.map((id) => `\`${id}\``).join(", ")}`);
    }
  }
  return out;
}

/**
 * The `id` key of a story file's frontmatter, which no file needs; undefined when it has none or the file is gone (a
 * story given without its file). Throws naming the file on any other read error and on a file that does not parse.
 */
function readFrontId(root: Checkout, file: StoryFile): unknown {
  const path = join(root, file.done ? DONE_STORIES_DIR : STORIES_DIR, `${file.id}.md`);
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw e;
  }
  try {
    return parseStoryText(text).front["id"];
  } catch (e) {
    throw new Error(`${path}: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
  }
}

/** One message per cycle of `after` links, naming its stories in order. */
function afterCycles(files: BacklogFiles): string[] {
  const after = new Map<string, string[]>(files.stories.map((s) => [s.id, s.after]));
  const state = new Map<string, "open" | "closed">();
  const out: string[] = [];
  const visit = (id: string, path: string[]): void => {
    if (state.get(id) === "closed" || !after.has(id)) return;
    if (state.get(id) === "open") {
      const cycle = path.slice(path.indexOf(id));
      out.push(`story \`${id}\`: \`after\` links form a cycle: ${[...cycle, id].join(" -> ")}`);
      return;
    }
    state.set(id, "open");
    for (const dep of after.get(id)!) visit(dep, [...path, id]);
    state.set(id, "closed");
  };
  for (const id of [...after.keys()].sort()) visit(id, []);
  return out;
}
