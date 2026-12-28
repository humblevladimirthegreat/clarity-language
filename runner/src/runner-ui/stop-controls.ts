/**
 * The runner UI page's stop controls, with no DOM (`stops.md#cutting-a-story`): the **Pause** / **Resume**, **Pause now**, **Cut**,
 * **Cut now** and **Abort** buttons a story card under way carries, each a write that confirms first and shows the
 * handoff's **Landable cut:** line, so the user sees what would land. `cards.ts` draws each through `postButton`, asking
 * for the reason a cut or an abort needs (`withReason`); the tests import this module directly.
 */
import type { CutView } from "../lib/runner-api.ts";
import type { RunStep } from "../lib/story-stage.ts";
import type { PostAction } from "./post-action.ts";

/**
 * What the stop controls read of a story card: its id, its file's status, the step the runner lock says it is in (null
 * with none), its pause and whether it has `now`, its cut and its handoff's **Landable cut:** line.
 */
export type StopSlot = { id: string; status: string | null; step: RunStep | null; paused?: boolean | undefined; pauseNow?: boolean | undefined; cut?: CutView | null | undefined; landable?: string | null | undefined };

/** A stop control: its write, and the question that asks for its reason (null for one that needs none). */
export type StopControl = { action: PostAction; ask: string | null };

/** The line every stop control's question shows: the handoff's **Landable cut:** line, or that it has none. */
export function landableLine(slot: StopSlot): string {
  return slot.landable ? `Landable cut: ${slot.landable}` : "Its handoff has no Landable cut: line yet, so nothing on the branch would land.";
}

/** Whether `landable` names a cluster whose commits a cut now lands (`C3: …`), as `backlog cut --now` asks. */
export function namesCluster(landable: string | null | undefined): boolean {
  return /^C\d+\b/.test(landable ?? "");
}

/**
 * A story's **Pause** (or, while paused, **Resume**) control: pausing holds it at its next step boundary with its slot
 * freed and no stop; resuming lets the runner take it up again. None for a story not under way (`running`), unless it
 * is paused, which can always be resumed.
 */
export function pauseControl(slot: StopSlot): StopControl | null {
  const { id } = slot;
  if (slot.paused) {
    const action = { text: "Resume", title: `${id} is paused; resume it, so the runner takes it up again at its next pick`, confirm: `Resume ${id}? The runner takes it up again at its next pick.`, path: "pause", body: { id, on: false } };
    return { action, ask: null };
  }
  if (slot.status !== "running") return null;
  const confirm = `Pause ${id}? It holds at its next step boundary, its slot freed and no stop recorded, until you resume it.\n\n${landableLine(slot)}`;
  return { action: { text: "Pause", title: `Hold ${id} at its next step boundary, its slot freed, until it is resumed`, confirm, path: "pause", body: { id, on: true } }, ask: null };
}

/**
 * A story's **Pause now** control: pauses it as **Pause** does, and ends its step under way at once (`backlog pause
 * --now`), or raises a plain pause to one with `now`. None for a story neither under way (`running`) nor finishing
 * before its merge, nor for one whose pause has `now` already. A finishing story is before its merge while its step is
 * none, the audit, the retro or the optimize (`beforeMerge` here), the rule `backlog pause --now` keeps (`beforeMerge`
 * in `runner/src/backlog.ts`): change the two together. The plain **Pause** stays off a finishing story, which `backlog
 * pause` refuses.
 */
export function pauseNowControl(slot: StopSlot): StopControl | null {
  const { id } = slot;
  if (slot.pauseNow || !(slot.status === "running" || (slot.status === "finishing" && beforeMerge(slot.step)))) return null;
  const what = "Its step under way ends at once (a take-up, a rebase or a merge runs on to its end), its slot freed and no stop recorded, until you resume it";
  const confirm = `Pause ${id} now? ${what}.\n\n${landableLine(slot)}`;
  return { action: { text: "Pause now", title: `End ${id}'s step under way now and hold it, its slot freed, until it is resumed`, confirm, path: "pause", body: { id, on: true, now: true } }, ask: null };
}

/** Whether a finishing story at `step` has not reached its merge: no step, or the audit, the retro or the optimize. */
function beforeMerge(step: RunStep | null): boolean {
  return step === null || step === "audit" || step === "retro" || step === "optimize";
}

/**
 * A story's **Cut** control: its next phase runs as its final one and lands at a landable cut, the rest a new story;
 * pressed while it has a cut, when a press takes the cut off. None for a story not under way.
 */
export function cutControl(slot: StopSlot): StopControl | null {
  const { id } = slot;
  if (slot.cut) {
    const confirm = `Take ${id}'s cut off (${slot.cut.reason})? It runs on from its next phase.`;
    return { action: { text: "Cut", title: `${id} is cut: ${slot.cut.reason}; press to take the cut off`, confirm, path: "cut", body: { id, clear: true } }, ask: null };
  }
  if (slot.status !== "running") return null;
  const confirm = `Cut ${id}? Its next phase runs as its final one and lands at a landable cut; the rest becomes a new story.\n\n${landableLine(slot)}`;
  const ask = `Why cut ${id}? Its next phase runs as its final one.\n\n${landableLine(slot)}`;
  return { action: { text: "Cut", title: `Run ${id}'s next phase as its final one, landing at a landable cut`, confirm, path: "cut", body: { id } }, ask };
}

/**
 * A slot story's **Cut now** control: ends its phase under way at once, throwing away uncommitted work, and lands the
 * branch at its handoff's landable cut. Only for a story in a slot (not `idle`) under way, with no cut now already,
 * whose **Landable cut:** line names a cluster (`namesCluster`).
 */
export function cutNowControl(slot: StopSlot, idle: boolean): StopControl | null {
  const { id } = slot;
  if (idle || slot.status !== "running" || slot.cut?.now || !namesCluster(slot.landable)) return null;
  const what = `Its phase under way ends at once, uncommitted work in its worktree is thrown away, and the branch lands at ${slot.landable}`;
  const action = { text: "Cut now", title: `End ${id}'s phase now and land its landable cut`, confirm: `Cut ${id} now? ${what}; the rest becomes a new story.`, path: "cut", body: { id, now: true } };
  return { action, ask: `Why cut ${id} now? ${what}.` };
}

/**
 * A story's **Abort** control: lands nothing, tags its branch's tip, removes its run, and leaves it `todo` with its
 * priority; a phase under way ends at once. None for a story not under way.
 */
export function abortControl(slot: StopSlot): StopControl | null {
  const { id } = slot;
  if (slot.status !== "running") return null;
  const what = `It lands nothing: its branch's tip is tagged, its worktree, branch, handoff and run state go, uncommitted work is thrown away, and it is left todo with its priority.\n\n${landableLine(slot)}`;
  return { action: { text: "Abort", title: `Abort ${id}: land nothing and leave it todo`, confirm: `Abort ${id}? ${what}`, path: "abort", body: { id } }, ask: `Why abort ${id}? ${what}` };
}

/** Each stop control a story card carries, in order: **Pause** / **Resume**, **Pause now**, **Cut**, **Cut now**, **Abort**. */
export function stopControls(slot: StopSlot, idle: boolean): StopControl[] {
  return [pauseControl(slot), pauseNowControl(slot), cutControl(slot), cutNowControl(slot, idle), abortControl(slot)].filter((c): c is StopControl => c !== null);
}

/** A control's body with the reason the user gave, trimmed; null (post nothing) for a cancelled or blank answer. */
export function withReason(body: unknown, answer: string | null): unknown {
  const reason = answer?.trim() ?? "";
  return reason === "" ? null : { ...(body as Record<string, unknown>), reason };
}
