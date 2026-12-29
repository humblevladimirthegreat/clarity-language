/**
 * The real runs `npm run record-runs -- --real` records (runner/docs/run-recordings.md#real-runs). The store logs each
 * change of a story's record, and no more, so each run is played again in the test world: the log says how each phase,
 * rebase and verify ended, when, and what others wrote meanwhile. The world gives those answers, and today's runner must
 * make the same changes in the same order, or there is no recording. Names, texts, ids and costs are the world's own.
 */
import { join } from "node:path";

import type { Command } from "./backlog-commands.ts";
import type { BacklogStore } from "./backlog-store-for.ts";
import { runCheckout } from "./checkouts.ts";
import { putStanding, REFILL_STORY, written } from "./git-scenes/run-queue-standing.ts";
import { type StoryId, storyFile, storyId } from "./plan-paths.ts";
import type { Who } from "./backlog-record.ts";
import { sendCommand } from "./run-queue-store.ts";
import { world, writeStoryFileOf } from "./run-queue-world.ts";
import { record } from "./run-recorder.ts";
import { DECISION, failed, isGit } from "./run-recording-scene-parts.ts";
import type { RunRecording } from "./run-recording-schema.ts";

/** Each real run by its recording's name: the story it is of in this clone's store, and what it shows. */
export const REAL_RUNS: Record<string, { story: string; shows: string }> = {
  parked: { story: "claims-intermediate-first", shows: "Phase 1 parks the story on a decision, the user answers it half an hour later, and the phase goes on and ends the story." },
  refill: { story: "optimization-refill-2026-12-25", shows: "A refill writes five stories, its auditor gives one a priority, and the refill lands." },
  "merge-conflict": { story: "round-trip-keep-turn-parses", shows: "The rebase before the merge meets a conflict, which the run merger settles, and the verify after it passes." },
  "stopped-resumed": { story: "summaries-owned-text", shows: "Main moves past the branch in each of three rounds of the merge, which stops the story. The user resumes it an hour later, and it lands." },
};

const LEFT_OUT = [
  "Replaced by made-up ones: the names of stories, the words of a decision, a reason or a file, and the session and commit ids.",
  "Left out: the costs, and each answer of git or a check that changed nothing in the story's record, which the store does not log.",
];

type Logged = ReturnType<BacklogStore["events"]>[number];
/** One field of a logged command. */
const field = (e: Logged | undefined, name: string): unknown => (e?.command as Record<string, unknown> | undefined)?.[name];
/** What a change of the record is matched by: its kind, and the step it is of. */
const keyOf = (command: Command): string => {
  const { kind, step, spent } = command as { kind: string; step?: string; spent?: { step: string } };
  return [kind, step ?? spent?.step].filter((word) => word !== undefined).join(" ");
};

/**
 * A logged change as today's runner makes it. An older runner wrote the owner's spend of a handoff on its `phase-ended`,
 * where today's writes it by itself, before the gate. A `moved` is left out, as from every recording: an older runner
 * wrote none.
 */
const asToday = (e: Logged): Logged[] => {
  const c = e.command;
  if (c.kind === "moved") return [];
  if (c.kind !== "phase-ended" || c.spent === undefined || c.finished === undefined || c.next === null) return [e];
  const { spent, ...ended } = c;
  return [{ ...e, command: { kind: "spend-recorded", id: c.id, spent } }, { ...e, command: ended }];
};

/** Plays the run `name` again from its story's `events`, and records it. Throws when today's runner changes the record otherwise. */
export async function recordReal(name: string, events: readonly Logged[]): Promise<RunRecording> {
  const { shows } = REAL_RUNS[name]!;
  const log = events.slice(events.findIndex((e) => e.command.kind === "taken-up")).flatMap(asToday);
  const refill = log.some((e) => e.command.kind === "refill-recorded");
  const id: StoryId = refill ? REFILL_STORY.id : storyId("alpha");
  const w = world(refill ? [] : [id]);
  if (refill) putStanding(w.root);
  const wt = join(w.root, "wt", id);
  w.deps.now = () => new Date(log[0]!.at);

  /** The next logged change, and the runner's next, sessions passed over. */
  let next = 0;
  const own = (from = next): Logged | undefined => log.slice(from).find((e) => e.by === "runner" && e.command.kind !== "session-added");
  const session = (): boolean => log[next]?.command.kind === "session-added";
  let rebasedAt = -1;
  /** Whether main has moved past the branch: the runner's next change is a rebase's. */
  const moved = (): boolean => {
    const e = own()?.command.kind === "park-cleared" ? own(log.indexOf(own()!) + 1) : own();
    if (e === undefined || rebasedAt === next) return false;
    // A later round's rebase leaves no change of its own: its verify comes with no rebase begun just before.
    const later = keyOf(e.command) === "step-begun verify" && !log.slice(0, next).findLast((l) => l.command.kind !== "session-added")!.command.kind.startsWith("step-begun");
    return later || keyOf(e.command) === "step-begun rebase" || keyOf(e.command).startsWith("spend-recorded rebase before") || String(field(e, "reason")).startsWith("main moved past");
  };
  let conflict = false;
  w.gitHook = (_cwd, args) => {
    if (isGit(args, "merge-base", "--is-ancestor", "main", `run/${id}`)) return moved() ? failed("") : null;
    if (isGit(args, "merge-base", "main", "HEAD")) return { ok: true, out: "base\n" };
    if (isGit(args, "diff", "--name-only", "-z", "base", "main")) return { ok: true, out: keyOf(own()!.command) === "step-begun verify" ? "src/a.txt\0" : "docs/a.md\0" };
    if (args[0] === "diff" && args.includes("--diff-filter=A")) return { ok: true, out: added.map((s) => `${storyFile(runCheckout(wt), s.id).slice(wt.length + 1)}\0`).join("") };
    if (!isGit(args, "rebase", "main")) return null;
    rebasedAt = next;
    conflict = session();
    return conflict ? failed("CONFLICT (content): Merge conflict in src/a.txt", "conflict") : null;
  };
  w.npmHook = (_cwd, script) => (script === "verify" && session() ? 1 : null);
  w.usageAt = () => {
    const spent = field(log.slice(next).find((e) => field(e, "spent") !== undefined), "spent") as { after: { used: number; resets_at: string } | null } | undefined;
    return spent?.after ? { used: spent.after.used, resetsAt: Date.parse(spent.after.resets_at) / 1000 } : null;
  };
  const counts = log.find((e) => e.command.kind === "refill-recorded");
  const added = Array.from({ length: Number(field(counts, "written") ?? 0) }, (_, i) => written(`opt-${i + 1}`, i < Number(field(counts, "auto")) ? "auto" : "review"));
  w.onPhase = (cwd) => {
    for (const s of added) writeStoryFileOf(runCheckout(cwd), s);
    return undefined;
  };

  return await record(w, name, shows, async (r) => {
    let mine = false;
    let staged = 0;
    let differs: string | null = null;
    /** What others wrote next in the log, written again in their name. */
    const others = (send: (command: Command, by: Who) => void): void => {
      for (let e = log[next]; e !== undefined && e.by !== "runner"; e = log[next]) {
        r.time(e.at);
        const command = { ...e.command, id, ...("subject" in e.command ? { subject: { kind: "story", id } } : {}), ...("reason" in e.command ? { reason: "made up" } : {}), ...("text" in e.command ? { text: "(a)" } : {}), ...("story" in e.command ? { story: `opt-${++staged}` } : {}) } as Command;
        if ("subject" in command) delete (command as { id?: string }).id;
        next++;
        mine = true;
        send(command, e.by as Who);
        mine = false;
      }
    };
    const meanwhile = (): void => {
      others((command, by) => void sendCommand(w.root, command, by));
      const e = log[next];
      if (e) r.time(e.at);
    };
    const apply = w.store.apply;
    w.store.apply = (command, by) => {
      const result = apply(command, by);
      const about = "subject" in command ? command.subject.id : (command as { id?: string }).id;
      if (mine || !result.ok || about !== id || differs !== null || command.kind === "moved") return result;
      const e = log[next];
      if (!e || keyOf(e.command) !== keyOf(command)) differs = `change ${next + 1}: the store has ${e ? keyOf(e.command) : "nothing"}, and the runner made ${keyOf(command)}`;
      else next++;
      return result;
    };
    // The recorder keeps the world's own calls, which these stand before.
    const { phase, agent, check, runLogged } = r.stands;
    r.stands.phase = (cwd, story, n, launch) => {
      meanwhile();
      const after = own(log.findIndex((e, i) => i >= next && e.command.kind === "phase-ended") + 1);
      const parks = after?.command.kind === "parked";
      w.outcomes = [parks ? "PARKED" : after?.command.kind === "finishing" ? "DONE" : "HANDOFF"];
      w.reportBody = parks ? DECISION : "";
      return phase(cwd, story, n, launch);
    };
    r.stands.agent = async (launch) => {
      meanwhile();
      const run = await agent(launch);
      return launch.role === "run-merger" ? { ...run, result: { outcome: conflict ? "rebased" : "fixed" } } : run;
    };
    r.stands.check = (...args) => (meanwhile(), check(...args));
    r.stands.runLogged = (...args) => (meanwhile(), runLogged(...args));

    const run = r.launch();
    let ended = false;
    void run.then(() => (ended = true));
    const idles = (): Promise<void> => r.reached((a) => a.act === "waiting" && a.for === "idle" && a.on);
    let idle = idles();
    for (;;) {
      await Promise.race([run, idle]);
      if (ended || differs !== null || log[next] === undefined || log[next]!.by === "runner") break;
      idle = idles();
      others((command, by) => r.command(command, by));
      await r.poll("slots");
    }
    if (!ended && differs === null) {
      r.signal();
      await r.poll("slots");
      await run;
    }
    if (differs === null && next < log.length) differs = `change ${next + 1}: the store has ${keyOf(log[next]!.command)}, and the runner made none`;
    if (differs !== null) throw new Error(`${name}: today's runner does not repeat this run: ${differs}`);
  }, { from: "store", left_out: LEFT_OUT });
}
