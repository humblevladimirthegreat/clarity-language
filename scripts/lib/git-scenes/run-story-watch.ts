/**
 * The git scenes of `run-story-watch.ts` (`git-scene.ts`): the watcher's fire of a held launch and its polls of
 * `run/w` on a bare `origin`. Each tip a session pushes is a commit off `main` holding the branch's record file and
 * log, on `origin` as `refs/tips/<name>`; the run moves `origin`'s `run/w` to the next tip before the first poll and
 * at each pause, as a session pushes. The store is in memory, so each run seeds it. The fixtures live here, so the
 * scene's hash covers them.
 */
import { renameSync } from "node:fs";

import type { StoryState } from "../backlog.ts";
import type { CloudHeld, StoryRecord } from "../backlog-record.ts";
import { branchFileText } from "../backlog-store-branch.ts";
import { storeFor } from "../backlog-store-for.ts";
import { SEED_AT, SEED_VERSION, seedCloud, seedState } from "../backlog-store-seed.ts";
import { type MainCheckout, mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, must, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { phaseName, storyId } from "../plan-paths.ts";
import { phaseStep } from "../backlog-schemas.ts";
import type { Life } from "../run-queue-life.ts";
import { watcherPid } from "../run-story-record.ts";
import { inEpic, type Known, PHASES, put, putEpic, recordFileText, type StorySpec, watchFakes } from "../run-story-watch-fakes.ts";
import { watchStory } from "../run-story-watch.ts";
import { RUN_BRANCH_DIR } from "./run-story-launch.ts";

export const FIRED = "2026-12-07T10:00:00.000Z";
export const RECORD_FILE = "docs/plans/run-state/w/record.json";
const LOG_FILE = "docs/plans/run-state/w/cloud.log";

/** A lifecycle of `w` running phase P1 of its plan, with `more` in its state. */
const running = (more: StoryState = {}): StoryState => ({ phases: PHASES, phase: "1", ...more });

/** One tip a session pushed: its record file's text (null for none) and its log's (none when left out). */
export type Tip = { record: string | null; log?: string };

/** A tip whose record is `w` running with `state`, and `log`. */
const tip = (state: StoryState, log?: string): Tip => ({ record: recordFileText("w", "running", state), ...(log === undefined ? {} : { log }) });

/** A stop recorded on the branch during the session (11:00, after the fire at 10:00). */
export const STOP = { reason: "phase P1 BLOCKED", at: "2026-12-07T11:00:00.000Z" };
/** A stop older than the fire: the lost session's. */
export const OLD_STOP = { reason: "the session ended", at: "2026-12-07T09:00:00.000Z" };

const P1 = { id: "runner-1", step: phaseStep(phaseName("1")), points: 2 };
const P2 = { id: "runner-2", step: phaseStep(phaseName("2")), points: 3 };
/** The spent entries: the branch's own (`P1`, `P2`) and one the landing added to the store. */
export const SPENT = { P1, P2, landing: { id: "watcher-1", step: "rebase" as const, points: 1 } };

/** A park by phase P1 with two decisions, one answered. */
function parkRecord(): string {
  const decisions = [
    { n: 1, text: "Which reading?", recommendation: "the first", confidence: "high" as const, answer: { text: "the first", accepted: true, at: "2026-12-07T11:10:00.000Z" } },
    { n: 2, text: "Which order?", recommendation: null, confidence: null },
  ];
  const park = { at: "2026-12-07T11:00:00.000Z", by: "phase" as const, phase: phaseName("1"), decisions };
  const life: Life = { status: "running", phases: PHASES, phase: phaseName("1"), rest: false, finished: [], park };
  return branchFileText("w", { life, priority: null, skipRetro: false, created: null, staged: {} }, SEED_VERSION);
}

/** A state that is no lifecycle of `running`: a number for a phase, a string for points. */
const INVALID = { phase: 3, spent: [{ step: "retro", points: "2" }] } as unknown as StoryState;

/** Commits each tip on a branch of its own off `main` and pushes it to `origin`'s `refs/tips/<name>`. */
export function pushTips(s: SceneSetup, tips: Record<string, Tip>): void {
  for (const [name, t] of Object.entries(tips)) {
    s.git("checkout", "-q", "-b", `tip-${name}`, "main");
    s.write({ ...(t.record === null ? {} : { [RECORD_FILE]: t.record }), ...(t.log === undefined ? {} : { [LOG_FILE]: t.log }) });
    s.git("add", "--all");
    s.git("commit", "-q", "--allow-empty", "-m", `tip ${name}`);
    s.git("push", "-q", "origin", `HEAD:refs/tips/${name}`);
    s.git("checkout", "-q", "main");
  }
}

/** The store of the scene's root as each watcher starts: `w` alone, in the cloud, fired at `FIRED`. */
export function startStore(root: string, known: Known = new Map()): MainCheckout {
  const checkout = mainCheckout(root);
  put(checkout, known, []);
  seedCloud(checkout, "w", { fired: FIRED });
  return checkout;
}

/** Story `w` held for its sibling `x` of the ready epic `e.md`, with `--ceiling 30`; `x` with `xSpec`. */
export function heldBy(root: MainCheckout, known: Known, xSpec: StorySpec = { status: "running" }): CloudHeld {
  putEpic(root);
  put(root, known, [inEpic("w"), inEpic("x", xSpec)]);
  const held = { by: ["x"], why: "same epic as x", since: "2026-12-07T09:00:00.000Z", ceiling: 30 };
  seedCloud(root, "w", { held });
  return held;
}

type FakeOptions = Omit<Parameters<typeof watchFakes>[0], "tips" | "branches" | "real">;

/**
 * Watches `w` at `checkout` with `watchFakes`' other deps on the scene's git (`git` in place of the scene's own when
 * given): `origin`'s `run/w` is at the first of `tips` (`null` for none) at the first poll, and at the next one after
 * each pause. Gives the watcher's code (`end` when the `ends`-th pause ended it), its git calls, lines, fires and
 * merges.
 */
async function watchOn(c: SceneContext, checkout: MainCheckout, tips: (string | null)[], o: FakeOptions = {}, git: GitRun = c.git) {
  let at: string | null = null;
  const moveTo = (name: string | null): void => {
    if (name === at) return;
    at = name;
    if (name === null) must(c.git(c.origin!, "update-ref", "-d", "refs/heads/run/w"));
    else must(c.git(c.origin!, "update-ref", "refs/heads/run/w", `refs/tips/${name}`));
  };
  moveTo(tips[0] ?? null);
  const onPause = (n: number): void => {
    o.onPause?.(n);
    moveTo(tips[Math.min(n, tips.length - 1)] ?? null);
  };
  const w = watchFakes({ ...o, tips: [], branches: {}, onPause, real: { git, gitRaw: c.gitRaw } });
  const code = await watchStory(checkout, "w", w.deps).then(
    (n) => n,
    (e: unknown) => {
      if (!(e instanceof Error) || e.message !== "end") throw e;
      return "end" as const;
    },
  );
  return { code, calls: w.gitCalls, lines: w.lines, fires: w.fires, merged: w.merged };
}

/** The commit of each tip in `names`, read from `origin`. */
const tipsOf = (c: SceneContext, names: string[]): Record<string, string> => Object.fromEntries(names.map((n) => [n, c.git(c.origin!, "rev-parse", `refs/tips/${n}`).out]));

/** The store's records and how many events it holds. */
export const stored = (root: string) => ({ stories: storeFor(root).dump().stories, events: storeFor(root).events().length });

const REPO = { files: { "README.md": "the repo\n" } };
/** `tmp` holds the watcher's pid file and its log, stamped with the time. */
const TMP: Ignore = { path: "tmp", why: "the watcher's log under tmp is stamped with the time" };

/** A scene on a clone of `origin` that holds `tips`, run by `run`. */
function onTips<T>(tips: Record<string, Tip>, run: (c: SceneContext) => Promise<T>) {
  return { repo: REPO, origin: true, vary: [RUN_BRANCH_DIR], ignore: [TMP], setup: (s: SceneSetup) => pushTips(s, tips), run };
}

export const SCENES = defineScenes("run-story-watch", {
  /** `w`'s held launch, its sibling done, with `main` one commit past `origin/main`: the fire, then one poll. */
  fires: {
    ...onTips({}, async (c) => {
      const known: Known = new Map();
      const checkout = startStore(c.root, known);
      heldBy(checkout, known, { status: "done" });
      return { ...(await watchOn(c, checkout, [null])), pushed: c.git(c.origin!, "rev-parse", "run/w").out };
    }),
    setup: (s: SceneSetup) => s.commit({ "ahead.md": "not pushed yet\n" }, "ahead of origin"),
  },
  /** `w`'s held launch, its sibling done, and a fire that fails. */
  fireFails: onTips({}, async (c) => {
    const known: Known = new Map();
    const checkout = startStore(c.root, known);
    heldBy(checkout, known, { status: "done" });
    return watchOn(c, checkout, [null], { ends: 5, fire: () => ({ ok: false, message: "routine fire refused: HTTP 500" }) });
  }),
  /** Fired at 11:45; no `run/w` at the first poll, then tip `aaa` (running P1) at the next three; the pid file at each pause. */
  copies: onTips({ aaa: tip(running()) }, async (c) => {
    const checkout = startStore(c.root);
    seedCloud(checkout, "w", { fired: "2026-12-07T11:45:00.000Z" });
    const before = storeFor(checkout).events().length;
    const pids: (number | null)[] = [];
    const watched = await watchOn(c, checkout, [null, "aaa", "aaa", "aaa"], { ends: 4, onPause: () => void pids.push(watcherPid(checkout, "w")) });
    return { ...watched, before, pids, pidAfter: watcherPid(checkout, "w"), tips: tipsOf(c, ["aaa"]) };
  }),
  /** Tip `aaa` with a log line, watched twice: the second watcher is started again over the store the first left. */
  again: onTips({ aaa: tip(running(), "plan written\n") }, async (c) => {
    const checkout = startStore(c.root);
    const first = await watchOn(c, checkout, ["aaa"], { ends: 2 });
    const after = stored(checkout);
    const again = await watchOn(c, checkout, ["aaa"], { ends: 2 });
    return { first, after, again, tips: tipsOf(c, ["aaa"]) };
  }),
  /** The store at tip `aaa` (phase P2, with P1 and the landing's entry spent), and tip `bbb` (P1 and P2 spent). */
  spent: onTips({ aaa: tip(running({ phase: "2", spent: [P1] })), bbb: tip(running({ phase: "2", spent: [P1, P2] })) }, async (c) => {
    const checkout = startStore(c.root);
    const tips = tipsOf(c, ["aaa", "bbb"]);
    seedState(checkout, "w", { phases: PHASES, phase: "2", spent: [P1, SPENT.landing] }, "running");
    seedCloud(checkout, "w", { fired: FIRED, tip: tips["aaa"]!, copied: SEED_AT });
    return { ...(await watchOn(c, checkout, ["bbb"], { ends: 2 })), tips };
  }),
  /** The session keeps its log's last lines: at `bbb` the first is gone, at `ccc` nothing of `bbb`'s is left, `ddd` holds no log. */
  logs: onTips(
    { aaa: tip(running(), "one\ntwo\n"), bbb: tip(running(), "two\nthree\ntwo\n"), ccc: tip(running(), "five\nsix\n"), ddd: tip(running()) },
    async (c) => ({ ...(await watchOn(c, startStore(c.root), ["aaa", "bbb", "bbb", "ccc", "ddd"], { ends: 5 })), tips: tipsOf(c, ["ddd"]) }),
  ),
  /**
   * No `run/w`, on a remote whose transport prints a warning on stderr, as ssh does: the ext transport runs this
   * command as the connection. Fired at 11:50.
   */
  sshWarning: {
    ...onTips({}, async (c) => {
      const checkout = startStore(c.root);
      seedCloud(checkout, "w", { fired: "2026-12-07T11:50:00.000Z" });
      return watchOn(c, checkout, [null], { ends: 2 });
    }),
    setup: (s: SceneSetup) => {
      s.git("config", "protocol.ext.allow", "always");
      s.git("config", "remote.origin.url", `ext::sh -c echo% Warning:% Permanently% added% 'github.com'% to% the% list% of% known% hosts.>&2;git% %s% ${s.origin}`);
    },
  },
  /** No `run/w` ever, the clock 10 minutes later at each pause. */
  neverPushed: onTips({}, async (c) => {
    let minutes = 0;
    const fired = Date.parse(FIRED);
    return watchOn(c, startStore(c.root), [null], { ends: 10, onPause: () => void (minutes += 10), now: () => new Date(fired + minutes * 60_000) });
  }),
  /** One watcher each on tip `invalid` (a record that is no lifecycle of its status), `none` (no record file) and `garbled` (no branch file). */
  badRecords: onTips({ invalid: tip(INVALID), none: { record: null }, garbled: { record: "{ not json" } }, async (c) => {
    const checkout = startStore(c.root);
    const cases: Record<string, Awaited<ReturnType<typeof watchOn>> & { record: StoryRecord | null }> = {};
    for (const name of ["invalid", "none", "garbled"]) {
      seedCloud(checkout, "w", { fired: FIRED });
      const watched = await watchOn(c, checkout, [name], { ends: 2 });
      cases[name] = { ...watched, record: storeFor(checkout).story(storyId("w")) };
    }
    return { cases, tips: tipsOf(c, ["invalid", "none", "garbled"]) };
  }),
  /** Tip `aaa`, whose first fetch finds `origin` gone (moved away for that one call, as a network drop leaves it). */
  fetchFails: onTips({ aaa: tip(running()) }, async (c) => {
    let fetches = 0;
    const flaky: GitRun = (cwd, ...args) => {
      if (args[0] !== "fetch" || ++fetches !== 1) return c.git(cwd, ...args);
      renameSync(c.origin!, `${c.origin}-away`);
      try {
        return c.git(cwd, ...args);
      } finally {
        renameSync(`${c.origin}-away`, c.origin!);
      }
    };
    return { ...(await watchOn(c, startStore(c.root), ["aaa"], { ends: 3 }, flaky)), fetches, tips: tipsOf(c, ["aaa"]) };
  }),
  /** Tip `aaa` with a stop recorded during the session. */
  stopOnBranch: onTips({ aaa: tip(running({ stop: STOP })) }, async (c) => ({ ...(await watchOn(c, startStore(c.root), ["aaa"], { ends: 5 })), tips: tipsOf(c, ["aaa"]) })),
  /** The same tip, which the store copied already, stop included: a watcher started again. */
  stopInStore: onTips({ aaa: tip(running({ stop: STOP })) }, async (c) => {
    const checkout = startStore(c.root);
    seedState(checkout, "w", { phases: PHASES, phase: "1", stop: STOP }, "running");
    seedCloud(checkout, "w", { fired: FIRED, tip: tipsOf(c, ["aaa"])["aaa"]!, copied: SEED_AT });
    return watchOn(c, checkout, ["aaa"], { ends: 5 });
  }),
  /** Tip `aaa` whose record is parked by phase P1 with two open decisions. */
  park: onTips({ aaa: { record: parkRecord() } }, async (c) => watchOn(c, startStore(c.root), ["aaa"], { ends: 5 })),
  /** Tip `aaa` with a stop older than the fire. */
  oldStop: onTips({ aaa: tip(running({ stop: OLD_STOP })) }, async (c) => ({ ...(await watchOn(c, startStore(c.root), ["aaa"], { ends: 2 })), tips: tipsOf(c, ["aaa"]) })),
});
