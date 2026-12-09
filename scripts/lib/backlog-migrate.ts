/**
 * The backlog's move out of its files, as a dry run: `migrateDryRun` reads today's files and history (`readLegacy`,
 * `backlog-legacy.ts`), makes the record each story and each epic with a priority would have, has the store's rules
 * parse each one, and fills a store in memory with them. It returns that store, a short report and an exit code. It
 * writes no database and changes no file. The CLI is `npm run backlog -- migrate` (`scripts/backlog.ts`).
 */
import { existsSync } from "node:fs";
import { relative } from "node:path";

import { type Command, backlogRules } from "./backlog-commands.ts";
import { type LegacyBy, type LegacyPriority, type LegacySubject, readLegacy } from "./backlog-legacy.ts";
import type { EpicRecord, Priority, StoryRecord } from "./backlog-record.ts";
import { type Store, type StoreDump, memoryStore, STORE_VERSION } from "./backlog-store.ts";
import { clip } from "./build-output.ts";
import { storyFile, storyStateFile } from "./plan-paths.ts";

/** The clock the migration reads once: a priority git has no commit for is dated by it. */
export type MigrateOptions = { now?: () => Date };

/** What a dry run gives: the store in memory (the caller closes it), the report's lines, and the exit code. */
export type Migration = {
  store: Store<StoryRecord, EpicRecord, Command>;
  lines: string[];
  /** 1 when a value could not be carried over, else 0. */
  code: number;
};

const posix = (path: string): string => path.replace(/\\/g, "/");

/** The statuses in a story's order through its life, then how a story with no run that parsed is counted. */
const STATUS_ORDER = ["todo", "planned", "running", "finishing", "done", "not read"];
const BY_ORDER: readonly LegacyBy[] = ["user", "ui", "agent", "runner-carryover", "auditor"];

/** `counts` as `name N, name N`, the names of `order` first and in that order, any other after them by name; a zero count is left out. */
function tally(counts: ReadonlyMap<string, number>, order: readonly string[]): string {
  const names = [...order.filter((name) => counts.has(name)), ...[...counts.keys()].filter((name) => !order.includes(name)).sort()];
  return names.map((name) => `${name} ${counts.get(name)}`).join(", ");
}

function count(counts: Map<string, number>, name: string): void {
  counts.set(name, (counts.get(name) ?? 0) + 1);
}

/** ` (text)` to follow a count, or nothing when there is no text. */
const paren = (text: string): string => (text ? ` (${text})` : "");

/**
 * The dry run of the migration on the checkout at `root`. Every story gets a record: the life its story file and
 * state file gave, its priority with who set it and when, its `skipRetro` and its first commit's time. An epic gets
 * one only when it has a priority. A priority no commit dates gets the clock's time and is still reported as undated.
 * A story whose run did not parse, a record the rules refuse and a story file that did not parse get no record, and a
 * file found in a second folder is not read: each is a line `file: issue` of the report and makes the code 1. Throws
 * only when a git command fails (`readLegacy`).
 */
export function migrateDryRun(root: string, opts: MigrateOptions = {}): Migration {
  const now = (opts.now ?? (() => new Date()))().toISOString();
  const legacy = readLegacy(root);
  const dump: StoreDump = { version: STORE_VERSION, stories: {}, epics: {}, events: [] };
  const lost: string[] = [];
  const priority = (p: LegacyPriority | null): Priority | null => (p === null ? null : { value: p.value, by: p.by, at: p.at ?? now });
  /** The rules' refusal without the subject it starts with, since the line names the file. */
  const refusal = (e: unknown, subject: string): string => {
    const message = e instanceof Error ? e.message : String(e);
    return message.startsWith(`${subject}: `) ? message.slice(subject.length + 2) : message;
  };

  const statuses = new Map<string, number>();
  const folders = new Map<string, number>();
  const storyBy = new Map<string, number>();
  let stateFiles = 0;
  let skipRetro = 0;
  let unprioritized = 0;
  const created = { filled: 0, missing: 0 };
  for (const story of legacy.stories) {
    count(statuses, story.run.ok ? story.run.run.life.status : "not read");
    count(folders, story.folder);
    if (existsSync(storyStateFile(root, story.id))) stateFiles++;
    if (story.priority) count(storyBy, story.priority.by);
    else unprioritized++;
    if (story.skipRetro) skipRetro++;
    created[story.created === null ? "missing" : "filled"]++;
    if (!story.run.ok) {
      lost.push(`${posix(story.run.problem.file)}: ${story.run.problem.issues.join("; ")}`);
      continue;
    }
    const record = { life: story.run.run.life, priority: priority(story.priority), skipRetro: story.skipRetro, created: story.created, staged: {} };
    try {
      dump.stories[story.id] = backlogRules.story(story.id, record);
    } catch (e) {
      lost.push(`${story.folder}/${story.id}.md: ${refusal(e, `story ${story.id}`)}`);
    }
  }

  const epicBy = new Map<string, number>();
  const epicCreated = { filled: 0, missing: 0 };
  let bare = 0;
  for (const epic of legacy.epics) {
    if (epic.priority === null) {
      bare++;
      continue;
    }
    count(epicBy, epic.priority.by);
    epicCreated[epic.created === null ? "missing" : "filled"]++;
    try {
      dump.epics[epic.file] = backlogRules.epic(epic.file, { priority: priority(epic.priority), created: epic.created });
    } catch (e) {
      lost.push(`${epic.folder}/${epic.file}: ${refusal(e, `epic ${epic.file}`)}`);
    }
  }

  // A story file that did not parse is in no list but the ids; the backlog's problems hold why, as "story `id`: why".
  const problems = [...legacy.problems];
  for (const id of legacy.unparsed) {
    const prefix = `story \`${id}\`: `;
    const at = problems.findIndex((p) => p.startsWith(prefix));
    const why = at < 0 ? "the story file did not parse" : problems.splice(at, 1)[0]!.slice(prefix.length);
    lost.push(`${posix(relative(root, storyFile(root, id)))}: ${why}`);
  }

  // A second file of a story or an epic was not read, so whatever it holds is in no record.
  for (const twin of legacy.twins) lost.push(`${twin.file}: not read, so its values are dropped: the ${twin.kind} was read from ${twin.kept}`);

  const store = memoryStore(backlogRules, dump, { now: () => new Date(now) });
  const subjects = (list: readonly LegacySubject[]): string[] => list.map((s) => `${s.kind} ${s.id}`);
  const storyPriorities = legacy.stories.length - unprioritized;
  const withPriority = legacy.epics.length - bare;
  const { cloud, branches } = legacy.blocking;
  const lines = [
    `stories: ${legacy.stories.length}${paren(tally(statuses, STATUS_ORDER))}`,
    ...[...folders.keys()].sort().map((folder) => `stories in ${folder}/: ${folders.get(folder)}`),
    `state files read: ${stateFiles}`,
    `story priorities: ${storyPriorities}${paren(tally(storyBy, BY_ORDER))}; stories with none: ${unprioritized}`,
    `epic priorities: ${withPriority}${paren(tally(epicBy, BY_ORDER))}`,
    `undated priorities, given the time of this run: ${legacy.undated.length}${paren(subjects(legacy.undated).join(", "))}`,
    `stories with skipRetro: ${skipRetro}`,
    `epics: ${legacy.epics.length} (with a priority ${withPriority}; without ${bare}, which get no record)`,
    `created, stories: filled ${created.filled}, missing ${created.missing}`,
    `created, epics with a priority: filled ${epicCreated.filled}, missing ${epicCreated.missing}`,
    `records: ${Object.keys(dump.stories).length} stories, ${Object.keys(dump.epics).length} epics`,
    `could not carry over: ${lost.length}`,
    ...lost.map((line) => `  ${clip(line)}`),
    `backlog problems, not counted above: ${problems.length}`,
    ...problems.map((line) => `  ${clip(line)}`),
    `migrate --write would refuse on: ${cloud.length} cloud record(s)${paren(cloud.join(", "))}, ${branches.length} origin/run/* branch(es)${paren(branches.join(", "))}`,
    "dry run: no database was written and no file changed",
  ];
  return { store, lines, code: lost.length ? 1 : 0 };
}
