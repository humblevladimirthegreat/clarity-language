/**
 * The dry run of the backlog store's upgrade: `npm run backlog -- migrate`, with no `--write`, on a clone that has a
 * store. It copies the store with `openUpgradedCopy` (`backlog-store.ts`), whose `VACUUM INTO` reads through the
 * WAL file, so the copy holds every commit, even one not yet checkpointed into `store.db`; a `cp` of `store.db` would
 * not. It upgrades the copy, has `backlogRules` read every record of it, and prints what the upgrade would change.
 * It writes nothing: the store's files and every file of the checkout stay as they were, and the copy goes when the
 * read ends. It only reads, so it runs beside a live runner; `migrate --write` keeps its refusal
 * (`backlog-migrate.ts`). A clone with no store gets the files' dry run instead (`migrateDryRun`).
 */
import { existsSync } from "node:fs";

import { CHECKOUT_STEPS, type CheckoutSteps } from "./backlog-checkout-steps.ts";
import { type Command, backlogRules } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import {
  openUpgradedCopy,
  type Store,
  type StoreDump,
  StoreRecordError,
  STORE_VERSION,
  StoreVersionError,
  storePath,
  storeVersion,
  type UpgradeResult,
  type UpgradeSteps,
} from "./backlog-store.ts";
import type { Checkout } from "./checkouts.ts";
import { git, type GitRun } from "./git-run.ts";
import { epicFile, storyId } from "./plan-paths.ts";

/** For a test: the steps to run, the version this code speaks, the checkout steps to name, the old settings file, and git. */
export type UpgradeDryRunOptions = { steps?: UpgradeSteps; version?: number; checkoutSteps?: CheckoutSteps; settingsFile?: string | null; git?: GitRun };

/** What the dry run printed: its lines, those of them that go to stderr, and its exit code. */
export type UpgradeDryRun = { lines: string[]; errors: string[]; code: number };

/** The record kinds and their groups in a dump, in the order the report counts them. */
const KINDS = [
  ["story", "stories"],
  ["epic", "epics"],
  ["settings", "settings"],
] as const;

/**
 * The dry run of the store's upgrade on the checkout at `root`, or `null` when the clone has no store, or `root` is in
 * no git repository and so has no clone (the caller runs the files' dry run then). A store at the code's version, or
 * newer than it, gets one line.
 */
export function upgradeDryRun(root: Checkout, opts: UpgradeDryRunOptions = {}): UpgradeDryRun | null {
  const run = opts.git ?? git;
  if (!run(root, "rev-parse", "--git-common-dir").ok) return null;
  const file = storePath(root, run);
  if (!existsSync(file)) return null;
  const to = opts.version ?? STORE_VERSION;
  const from = storeVersion(file);
  if (from === to) return { lines: [`the backlog store is at version ${from}, the code's; nothing to upgrade`], errors: [], code: 0 };
  if (from > to) {
    const line = new StoreVersionError(from, to).message;
    return { lines: [line], errors: [line], code: 1 };
  }
  const header = `dry run of the store upgrade from version ${from} to ${to}; nothing is written`;
  const failed = (why: string[]): UpgradeDryRun => ({ lines: [header, ...why], errors: why, code: 1 });
  const upgrade = { ...(opts.steps ? { steps: opts.steps } : {}), version: to, ...(opts.settingsFile === undefined ? {} : { settingsFile: opts.settingsFile }) };

  // Two copies, each read through the WAL: the original at its own version (no step runs), and the upgraded one.
  // A commit made between the two shows as a change the upgrade did not make.
  const before = dumpOf(openUpgradedCopy(file, backlogRules, { version: from, ...(opts.settingsFile === undefined ? {} : { settingsFile: opts.settingsFile }) }));
  const seen: { result?: UpgradeResult } = {};
  let copy: Store<StoryRecord, EpicRecord, Command>;
  try {
    copy = openUpgradedCopy(file, backlogRules, { ...upgrade, upgraded: (r) => (seen.result = r) });
    // fallback: a step that throws is user-facing output, reported with its message and exit 1
  } catch (e) {
    return failed([`an upgrade step failed, so \`migrate --write\` would leave the store as it is: ${(e as Error).message}`]);
  }
  try {
    const result = seen.result;
    if (!result) throw new Error("openUpgradedCopy returned a copy without reporting its upgrade");
    const unread = unreadRecords(copy);
    if (unread.length) return failed([`${unread.length} record(s) of the upgraded copy do not read:`, ...unread.map((line) => `  ${line}`)]);
    const after = copy.dump();
    return {
      lines: [
        header,
        ...result.lines.map((line) => `  ${line}`),
        ...checkoutStepLines(from, to, opts.checkoutSteps ?? CHECKOUT_STEPS),
        ...countLines(before, after),
        "every record of the upgraded copy reads",
      ],
      errors: [],
      code: 0,
    };
  } finally {
    copy.close();
  }
}

/** The dump of a store opened by `openUpgradedCopy`, which is closed, its copy removed. */
function dumpOf(store: Store<StoryRecord, EpicRecord, Command>): StoreDump {
  try {
    return store.dump();
  } finally {
    store.close();
  }
}

/** Each record of `store` that the rules refuse, as the store's error names it: its kind, its id and why. */
function unreadRecords(store: Store<StoryRecord, EpicRecord, Command>): string[] {
  const out: string[] = [];
  const read = (run: () => unknown): void => {
    try {
      run();
      // fallback: a record the rules refuse is reported by kind and id, and the dry run exits 1
    } catch (e) {
      if (!(e instanceof StoreRecordError)) throw e;
      out.push(e.message);
    }
  };
  const { stories, epics } = store.dump();
  for (const id of Object.keys(stories)) read(() => store.story(storyId(id)));
  for (const id of Object.keys(epics)) read(() => store.epic(epicFile(id)));
  read(() => store.settings());
  return out;
}

/** The checkout steps `migrate --write` runs before the store's own, from `from` up to `to`, named and not run. */
function checkoutStepLines(from: number, to: number, steps: CheckoutSteps): string[] {
  const named: string[] = [];
  for (let version = from; version < to; version++) {
    const step = steps[version];
    if (step) named.push(`  from version ${version}: ${step.name}`);
  }
  return named.length ? ["checkout steps `migrate --write` runs first, not run here:", ...named] : ["no checkout step"];
}

/**
 * The counts before and after, and how many records and events of each kind the steps rewrote: a record whose stored
 * JSON differs, or an event whose command or writer does. A record or event on one side only is counted as added or
 * removed.
 */
function countLines(before: StoreDump, after: StoreDump): string[] {
  const size = (dump: StoreDump, group: (typeof KINDS)[number][1]): number => Object.keys(dump[group] ?? {}).length;
  const counts = [...KINDS.map(([, group]) => `${group === "settings" ? "settings rows" : group} ${size(before, group)} → ${size(after, group)}`), `events ${before.events.length} → ${after.events.length}`];
  const records = KINDS.map(([kind, group]) => {
    const was = before[group] ?? {};
    const now = after[group] ?? {};
    const rewritten = Object.keys(now).filter((id) => id in was && JSON.stringify(was[id]) !== JSON.stringify(now[id])).length;
    return `${kind} ${rewritten}${change(Object.keys(now).filter((id) => !(id in was)).length, Object.keys(was).filter((id) => !(id in now)).length)}`;
  });
  const wasEvents = new Map(before.events.map((e) => [e.seq, e]));
  const nowSeqs = new Set(after.events.map((e) => e.seq));
  const events = KINDS.map(([kind]) => {
    const mine = after.events.filter((e) => e.subject.kind === kind);
    const rewritten = mine.filter((e) => {
      const was = wasEvents.get(e.seq);
      return was !== undefined && (was.by !== e.by || JSON.stringify(was.command) !== JSON.stringify(e.command));
    }).length;
    const added = mine.filter((e) => !wasEvents.has(e.seq)).length;
    const removed = before.events.filter((e) => e.subject.kind === kind && !nowSeqs.has(e.seq)).length;
    return `${kind} ${rewritten}${change(added, removed)}`;
  });
  return [`before → after: ${counts.join(", ")}`, `records rewritten: ${records.join(", ")}`, `events rewritten: ${events.join(", ")}`];
}

/** ` (added N, removed M)` for a count with records or events on one side only, or nothing. */
function change(added: number, removed: number): string {
  const parts = [...(added ? [`added ${added}`] : []), ...(removed ? [`removed ${removed}`] : [])];
  return parts.length ? ` (${parts.join(", ")})` : "";
}
