/**
 * The runner UI page's story cards and the buttons on them: one `storyCardOf` draws every card, a slot's, a cloud
 * story's and a claimed story's, and one `postButton` every button that writes; the backlog and the story viewer use
 * the same buttons and badges.
 */
import type { BacklogStoryView, BacklogView } from "../lib/runner-api.ts";
import type { Stage, StageTone } from "../lib/story-stage.ts";
import { pollBacklog, lastBacklog } from "./backlog-panel.ts";
import { openStory } from "./story-viewer.ts";
import { parkPanel, epicTarget } from "./parks.ts";
import type { CardRow } from "./card-row.ts";
import { cloudRows, cloudCardAction, cancelAction, cloudStep, cloudAction, type CloudAction } from "./cloud-view.ts";
import { type Child, cardText, el, toneClass, fields, stageBadge, badge, press } from "./dom.ts";
import { sessionBuildRows, releaseAction, sessionBuildStage, buildInSessionShown, buildInSessionPrompt, BUILD_IN_SESSION, SESSION_BADGE } from "./session-build-view.ts";
import { liveLogFor } from "./live-log-panel.ts";
import { liveRows } from "./live-stats-view.ts";
import type { LiveWhere } from "./live-stories.ts";
import type { PostAction } from "./post-action.ts";
import { markWrites } from "./read-only.ts";
import { type CloudCard, type SessionBuildCard, type RunnerSlot, post, showRefusal, errorText, type RunnerStatus } from "./server.ts";
import { storyFactRows, storyCardView, stageAge, idleWhyRow, nextEndsRow, nextNoneWhy } from "./stage-view.ts";
import { lastStatus, clock, pollStatus } from "./status-panel.ts";
import { type StopControl, stopControls, withReason } from "./stop-controls.ts";
import { type StoryMark, reloadMark, globalMark, capSplitMark, areasMark, stopAfterPressed, stopAfterBody, forceNextPressed, focusPressed } from "./story-marks.ts";

/**
 * A card for one story in the cloud, drawn as a slot's card (`storyCardOf`) under a `cloud` badge: its stage from its
 * branch (`cloudStep`), then the rows `cloudRows` gives: any stop, what a held launch waits for and since when, its
 * session, when it was fired, and its watcher. A held one carries **Cancel**, a stopped one the backlog's **Run again in
 * cloud** button.
 */
export function cloudCard(record: CloudCard): HTMLElement {
  const rows = cloudRows(record);
  // A stopped run offers the backlog row's Run again in cloud button, once the backlog has loaded.
  const action = cloudCardAction(record);
  const story = action === "again" ? backlogStory(record.id) : null;
  const button = action === "cancel" ? actionButton(cancelAction(record.id)) : story ? cloudButton(story) : null;
  return storyCardOf({ head: whereBadge("cloud"), id: record.id, stage: cloudStep(record), story: record.story, buttons: [button], rows });
}

/**
 * A card for one story a session build has claimed, drawn as a slot's card (`storyCardOf`) under a `session`
 * badge: its stage from its claim (`sessionBuildStage`), then the rows `sessionBuildRows` gives: its sessions, when it was claimed,
 * its last activity (`stale` past the threshold), its branch's tip, `forced`, `stopped` and the doctor's `stop`. A
 * stale or stopped claim carries **Release** (`releaseAction`), which confirms first; the card goes with the next poll.
 */
export function sessionBuildCard(view: SessionBuildCard): HTMLElement {
  const rows = sessionBuildRows(view, new Date());
  const action = releaseAction(view);
  return storyCardOf({ head: whereBadge(SESSION_BADGE), id: view.id, stage: sessionBuildStage(view, view.story), story: view.story, buttons: [action && postButton(action)], rows });
}

/** What `storyCardOf` draws: the card's head before the id, its stage, its story's facts, its buttons and its own rows. */
type CardParts = { head: HTMLElement; id: string; stage: Stage; story: RunnerSlot | null; buttons: Child[]; rows: CardRow[] };

/**
 * Every story card, in a slot, off one, with none, in the cloud or claimed by a session build: `head` (a slot's label, or the
 * `cloud` or `session` badge) and its id, which opens it, on one line; under them its buttons, its `reload`, `global` and `split`
 * marks and its areas; then its epic and Done items (`storyFactRows`), its stage badge as the `status` row with how
 * long it has been at that stage, and its own rows. Its edge takes its stage's tone, so a card reads the same wherever
 * its story runs.
 */
function storyCardOf(parts: CardParts): HTMLElement {
  const { story, stage } = parts;
  const drawn = (rows: CardRow[]): [string, Child][] => rows.map(([name, text]) => [name, cardText(text)]);
  const [epic, ...facts] = story ? drawn(storyFactRows(story)) : [];
  const card = el("div", `slot${toneClass(stage.tone)}`);
  card.append(
    el("div", "slot-head", parts.head, storyOpen(parts.id)),
    ...cardActions(...parts.buttons, ...(story ? [...storyMarks(story), areaBadge(story)] : [])),
    fields([...(epic ? [epic] : []), ["status", [stageBadge(stage), stageAgeText(story?.since ?? null)]], ...facts, ...drawn(parts.rows)]),
  );
  return card;
}

/** The badge a card or a backlog row carries for a story that runs off the local runner: `cloud`, `session`, `cloud, held`. */
export function whereBadge(where: Exclude<LiveWhere, "slot"> | string): HTMLSpanElement {
  const title = where === "session" ? "Claimed by a session build" : where === "cloud" ? "Runs in a cloud session" : "Held until the stories it waits for merge, then fired in a cloud session";
  return badge(where, "where", title);
}

/** What a `postButton` does besides its action: its extra class, pressed state, its body built at the press, and after. */
type PostOptions = {
  cls?: string;
  /** Set to draw it as a toggle, pressed or not. */
  pressed?: boolean;
  disabled?: boolean;
  /** The body to post, built at the press in place of the action's; null posts nothing. */
  body?: () => unknown;
  /** Keep the focus where it was on a press, so an answer box's blur does not redraw the card under it. */
  keepFocus?: boolean;
  /** Called with whether the write was done, before the poll. */
  done?: (ok: boolean) => void;
  /** What it polls once answered: the backlog unless given. */
  poll?: () => Promise<void>;
};

/**
 * Every button that writes: `action`'s text and title; a press asks `action.confirm` first when it has one, posts
 * `action.path` with its body, disabled until the answer, which `post` shows when refused; then polls (the backlog
 * unless `opts.poll`).
 */
export function postButton(action: PostAction, opts: PostOptions = {}): HTMLButtonElement {
  const button = markWrites(el("button", opts.cls ? `small ${opts.cls}` : "small", action.text));
  button.type = "button";
  button.title = action.title;
  if (opts.pressed !== undefined) press(button, opts.pressed);
  if (opts.disabled) button.disabled = true;
  if (opts.keepFocus) button.addEventListener("mousedown", (event) => event.preventDefault());
  button.addEventListener("click", () => {
    const body = opts.body ? opts.body() : action.body;
    if (body === null || (action.confirm !== undefined && !confirm(action.confirm))) return;
    button.disabled = true;
    void post(action.path, body).then((answer) => {
      button.disabled = false;
      opts.done?.(answer.ok);
      void (opts.poll ?? pollBacklog)();
    });
  });
  return button;
}

/**
 * **Build in session** on a ready backlog story's row (`buildInSessionShown`): it copies the prompt that builds the story in an
 * editor session (`buildInSessionPrompt`) to the clipboard, since the page cannot open one; no write.
 */
export function buildInSessionButton(story: BacklogStoryView, live: boolean): HTMLButtonElement | null {
  if (live || !buildInSessionShown(story, (lastStatus?.sessionBuilds ?? []).map((v) => v.id))) return null;
  const prompt = buildInSessionPrompt(story.id);
  const button = el("button", "small", BUILD_IN_SESSION);
  button.type = "button";
  button.title = `Copy “${prompt}” to the clipboard, for a new editor session`;
  button.addEventListener("click", () => {
    navigator.clipboard.writeText(prompt).then(
      () => {
        button.textContent = "Copied";
        setTimeout(() => (button.textContent = BUILD_IN_SESSION), 2000);
      },
      (error: unknown) => showRefusal({ ok: false, message: `the clipboard refused the prompt: ${errorText(error)}` }),
    );
  });
  return button;
}

/**
 * The stories drawn as the runner's cards (`storyCard`), each with its park's decisions: those in its slots while it
 * runs, and the idle ones.
 */
export function runnerCarded(status: RunnerStatus | null): RunnerSlot[] {
  return [...(status?.running ? status.stories : []), ...(status?.idle ?? [])];
}

/** The id of every story with a card: the runner's (`runnerCarded`), then each in the cloud and each claimed by a session build. */
function cardedIds(status: RunnerStatus | null): Set<string> {
  return new Set([...runnerCarded(status), ...(status?.cloud ?? []), ...(status?.sessionBuilds ?? [])].map((card) => card.id));
}

/**
 * One card per slot while the runner runs: the slot's story, its stage, its epic, phase, stop, hold and what it waits
 * for, its live readouts (`liveRows`), and last its
 * **Live log** fold (`liveLogFor`); a slot that `parallel` allows and no story fills shows as free, with why the
 * runner starts nothing in it (`slotHold`, as the runner logged it: a reload, a raised store version, a stop; or with
 * every slot empty, why it idles, `idleReason`) when it gives one. Then, whether or not the runner runs, the card of
 * each story it starts next (`nextCards`), and
 * last one card per idle story (violet, `awaiting slot`) with why it has none (`idleWhyRow`, the session builds'
 * claims counted against `parallel`), labelled `no slot`, or `next` (yellow) for one whose park is lifted.
 */
export function slotCards(status: RunnerStatus): HTMLElement {
  const box = el("div", "slots");
  // An idle story whose park is lifted is the runner's next pick (`NextView.back`), labelled `next` with its title.
  const back = (id: string): NextCase | undefined => lastBacklog?.next.find((c) => c.back && c.id === id);
  const idle = (status.idle ?? []).map((s) => {
    const next = back(s.id);
    const label = next ? el("span", "slot-label", "next") : el("span", "slot-label", "no slot");
    if (next) label.title = nextTitle([next]);
    const why = idleWhyRow(status.running, status.parallel, status.running ? status.stories.length : 0, status.sessionBuilds.length);
    // The runner's next pick stays yellow, whatever its stage's own tone.
    return storyCard(s, label, true, status.running, [why], next ? "next" : null);
  });
  const next = nextCards(status);
  if (!status.running) {
    box.append(...next, ...idle);
    return box;
  }
  const count = Math.max(status.parallel, status.stories.length);
  for (let i = 0; i < count; i++) {
    const slot = status.stories[i];
    const label = el("span", "slot-label", count > 1 ? `slot ${i + 1}` : "story");
    if (!slot) {
      const why = status.slotHold ?? status.idleReason ?? null;
      const free = el("div", "slot free", el("div", "slot-head", label, el("span", "muted", "free")));
      if (why !== null) free.append(el("div", "free-why warn", why));
      box.append(free);
      continue;
    }
    // A story in a slot has a session to follow: its card shows its live readouts and folds its live log.
    const card = storyCard(slot, label, false, true, liveRows(status.live?.[slot.id], new Date()));
    card.append(liveLogFor(slot.id));
    box.append(card);
  }
  box.append(...next, ...idle);
  return box;
}

/**
 * One card per story the runner starts next in one of `next`'s cases (`BacklogView.next`), from the last backlog poll,
 * in the order of its first case (`nextCard`). None before the backlog loads, for a case that starts nothing, or for a
 * story that already has a card (`cardedIds`); but when the pick now starts nothing for want of room (`nextNoneWhy`:
 * `parallel 0 starts no story`), one `next` card with no story says why.
 */
function nextCards(status: RunnerStatus): HTMLElement[] {
  const carded = cardedIds(status);
  const cases = lastBacklog?.next ?? [];
  const ids = [...new Set(cases.flatMap((c) => (c.id === null || carded.has(c.id) ? [] : [c.id])))];
  const none = nextNoneWhy(cases);
  const blocked = none === null ? [] : [el("div", "slot next-up", el("div", "slot-head", el("span", "slot-label", "next"), el("span", "muted", "none")), el("div", "free-why", none))];
  return [...blocked, ...ids.flatMap((id) => nextCard(id, cases.filter((c) => c.id === id)) ?? [])];
}

/**
 * The card of story `id`, which the runner starts in each of `cases`: `next` and its id, which opens it, titled with
 * those cases (`nextTitle`); its **Skip retro** and **Stop after** buttons and its marks; then its epic and its size,
 * its priority, effort and model left to its backlog row. None when the last backlog poll does not list the story.
 */
function nextCard(id: string, cases: readonly NextCase[]): HTMLElement | null {
  const backlog = lastBacklog;
  const item = backlog?.items.find((entry) => entry.stories.some((story) => story.id === id));
  const story = item?.stories.find((entry) => entry.id === id);
  if (!backlog || !item || !story) return null;
  const epic = item.kind === "epic" ? item.name : el("span", "muted", "lone story");
  const card = el("div", "slot next-up");
  card.title = nextTitle(cases);
  card.append(
    el("div", "slot-head", el("span", "slot-label", "next"), storyOpen(id)),
    ...cardActions(skipRetroButton(id, story.skipRetro, story.status), stopAfterButton(id, story.status), ...storyMarks(story), areaBadge(story)),
    fields([
      ["epic", epic],
      ["size", story.size === null ? el("span", "muted", "none") : `~${story.size}`],
    ]),
  );
  return card;
}

/**
 * A card for a story under way in the runner's care (`storyCardOf`): `label` before its id; its **Skip retro** and
 * **Stop after** buttons, then its stop controls (`stopControls`: **Pause** / **Resume**, **Pause now**, **Cut**, **Cut now**, **Abort**); its stage (`storyCardView`; an `idle` one has no slot, and `running` says whether a runner
 * runs; `tone`, when given, in place of its stage's), then its park, stop and hold, and a slot's `live` rows (`liveRows`) or an idle
 * story's `why`; last, the decisions of the park it waits on, its own or its epic's, to answer
 * there (`parkPanel`).
 */
function storyCard(slot: RunnerSlot, label: HTMLElement, idle: boolean, running: boolean, live: CardRow[] = [], tone: StageTone | null = null): HTMLElement {
  const view = storyCardView(slot, idle, running);
  const { rows } = view;
  const stage = tone === null ? view.stage : { ...view.stage, tone };
  rows.push(...live);
  // `next`'s case for this story: what the runner starts when it ends.
  const ends = lastBacklog?.next.find((c) => c.ends === slot.id);
  if (ends) rows.push(nextEndsRow(ends));
  const buttons = [skipRetroButton(slot.id, slot.skipRetro, slot.status), stopAfterButton(slot.id, slot.status), ...stopControls(slot, idle).map(stopButton)];
  const card = storyCardOf({ head: label, id: slot.id, stage, story: slot, buttons, rows });
  if (slot.park) card.append(parkPanel(slot.parkOn === "epic" && slot.epic !== null ? epicTarget(slot.epic) : slot.id, slot.park));
  return card;
}

/**
 * A stop control's button (`stopControls`): a press asks for the reason when the control needs one (`withReason`; a
 * blank or cancelled answer posts nothing), then confirms with the handoff's **Landable cut:** line, posts, and polls
 * the status. **Cut** shows pressed while the story has a cut.
 */
function stopButton(control: StopControl): HTMLButtonElement {
  const { action, ask } = control;
  const pressed = action.path === "cut" && action.text === "Cut" ? { pressed: ask === null } : {};
  const body = ask === null ? {} : { body: () => withReason(action.body, prompt(ask)) };
  return postButton(action, { poll: pollStatus, ...pressed, ...body });
}

/** How long a card's story has been at its stage, muted after the badge, with the time it entered it on hover; none with no time. */
function stageAgeText(since: string | null): HTMLElement | null {
  const age = stageAge(since, new Date());
  if (age === null || since === null) return null;
  const span = el("span", "muted stage-age", ` ${age}`);
  span.title = `at this stage since ${clock(since)}`;
  return span;
}

/**
 * **Resume** on a stopped story's row, not in the cloud (whose **Run again in cloud** resumes it): asks first, then clears
 * the stop as `npm run backlog -- resume <id>` does, so the runner takes the story up at its next pick.
 */
export function resumeStoryButton(id: string, stopped: boolean, cloud: string | null): HTMLButtonElement | null {
  if (!stopped || cloud !== null) return null;
  return postButton({
    text: "Resume",
    title: `Clear ${id}'s stop, so the runner takes it up again at its next pick`,
    confirm: `Resume ${id}? Its stop is cleared, and the runner takes it up again at its next pick.`,
    path: "resume-story",
    body: { id },
  });
}

/**
 * Story `id`'s **Skip retro** button, on its card, in its backlog row and in the story viewer, pressed while its
 * `skipRetro` is set (none for a `done` story): a press writes the other value through `POST /api/control/skip-retro`,
 * which sends the store a command and commits nothing, and shows the answer, a refusal (its retro already recorded) included.
 */
export function skipRetroButton(id: string, on: boolean, status: string | null): HTMLButtonElement | null {
  if (status === "done") return null;
  const title = on ? `${id} skips its retro and optimize; press to run them` : `Skip ${id}'s retro and optimize; refused once its retro is recorded`;
  return postButton({ text: "Skip retro", title, path: "skip-retro", body: { name: id, on: !on } }, { pressed: on });
}

/** A story mark's badge, its title shown on hover. */
function markBadge(mark: StoryMark): HTMLSpanElement {
  return badge(mark.text, null, mark.title);
}

/** One of `next`'s cases as the backlog view gives it: the story in a slot whose end starts `id`, null for a pick now. */
type NextCase = BacklogView["next"][number];

/** What a `next` badge and card say on hover: each case that starts the story, as `npm run backlog -- next` names it. */
function nextTitle(cases: readonly NextCase[]): string {
  if (cases.some((c) => c.back)) return "The runner takes this story up again at its next pick, ahead of any new story: its park is lifted";
  const when = cases.map((c) => (c.ends === null ? "now, in a free slot" : `when ${c.ends} ends`));
  return `The runner starts this story ${when.join("; or ")}, as npm run backlog -- next names it: its pick with that story merged and the others still under way`;
}

/** The `next` badge of a story the runner starts in each of `cases` (`BacklogView.next`), titled with them. */
export function nextBadge(cases: readonly NextCase[]): HTMLSpanElement {
  return badge("next", "next-up", nextTitle(cases));
}

/**
 * A story's `reload`, `global` and `split` marks as badges; none for a story without any. Its areas go in `areaBadge`.
 */
export function storyMarks(story: Parameters<typeof capSplitMark>[0] & { reload: boolean; global: boolean }): HTMLSpanElement[] {
  return [reloadMark(story), globalMark(story), capSplitMark(story)].filter((mark): mark is StoryMark => mark !== null).map(markBadge);
}

/** A story's areas mark as a badge (`areasMark`), set at the right end of its line; none for a story without one. */
export function areaBadge(story: { areas: readonly string[]; global: boolean; status: string | null }): HTMLSpanElement | null {
  const mark = areasMark(story);
  if (mark === null) return null;
  const span = markBadge(mark);
  span.classList.add("area");
  return span;
}

/**
 * Story `id`'s **Stop after** button, for a story not `done` (none for a done one): pressed while the settings'
 * `stopAfter` names it. A press posts `stop-after`, which marks the story (moving the mark off any other) or, on the
 * pressed button, clears it; the status poll that follows draws the cards and the backlog again, so every button shows
 * the mark where it now is.
 */
export function stopAfterButton(id: string, status: string | null): HTMLButtonElement | null {
  if (status === "done") return null;
  const pressed = stopAfterPressed(id, lastStatus?.settings ?? null);
  const title = pressed
    ? `The runner stops after ${id}; press to clear the mark`
    : `Stop after ${id}: once it is under way no new story starts, and the runner exits when the slots are empty`;
  // The status poll draws the backlog again when the mark moved.
  return postButton({ text: "Stop after", title, path: "stop-after", body: stopAfterBody(id, pressed) }, { cls: "stop-after", pressed, poll: pollStatus });
}

/**
 * Story `id`'s **Next** button, for a `todo` story not in the cloud or claimed (none for any other): pressed while the
 * settings' `forceNext` names it, so the runner's next start takes it ahead of every other once it is ready. A
 * press posts `force-next`, which marks the story (moving the mark off any other) or, on the pressed button, clears it.
 */
export function forceNextButton(id: string, status: string | null, elsewhere: boolean): HTMLButtonElement | null {
  if (status !== "todo" || elsewhere) return null;
  const pressed = forceNextPressed(id, lastStatus?.settings ?? null);
  const title = pressed
    ? `The runner starts ${id} next, once nothing but a priority blocks it; press to clear the mark`
    : `Start ${id} next: the runner's next start takes it ahead of priority order, with or without a priority, once nothing else blocks it; replaces any other story marked next`;
  return postButton({ text: "Next", title, path: "force-next", body: stopAfterBody(id, pressed) }, { cls: "force-next", pressed, poll: pollStatus });
}

/**
 * Epic `epic`'s **Focus** button, on its head in the backlog: pressed while the settings' `focusEpic` names it, so a
 * slot that frees takes a ready story of it before any other new story (`queues.md#standing-keys`). A press posts
 * `focus-epic`, which sets the focus (moving it off any other epic) or, on the pressed button, clears it.
 */
export function focusEpicButton(epic: string, parallel: boolean): HTMLButtonElement {
  const pressed = focusPressed(epic, lastStatus?.settings ?? null);
  const slots = parallel ? "every free slot takes one of its ready stories" : "a slot that frees takes one of its ready stories while none of it is under way";
  const title = pressed ? `The runner focuses on ${epic}: ${slots}; press to clear the focus` : `Focus on ${epic}: ${slots}, before any other new story; replaces any other focus epic`;
  return postButton({ text: "Focus", title, path: "focus-epic", body: { epic, on: !pressed } }, { cls: "focus-epic", pressed, poll: pollStatus });
}

/**
 * Story `id`'s **Last** button, for a `todo` story not in the cloud or claimed (none for any other): pressed while its
 * record marks it last (`on`), so the runner starts it only when no other story can start, even one sharing every area
 * with the stories under way (`queues.md#last-stories`). A press posts `last`, which sets the mark or takes it off.
 */
export function lastButton(id: string, on: boolean, status: string | null, elsewhere: boolean): HTMLButtonElement | null {
  if (status !== "todo" || elsewhere) return null;
  const title = on
    ? `The runner starts ${id} only when no other story can start; press to take the mark off`
    : `Start ${id} last: the runner takes it only when no other story can start, even one sharing areas with the stories under way`;
  return postButton({ text: "Last", title, path: "last", body: { name: id, on: !on } }, { cls: "last", pressed: on });
}

/** A story id as the button that opens the story in the viewer, on one line, cut with `…` when it does not fit. */
export function storyOpen(id: string): HTMLButtonElement {
  const open = el("button", "story-open", id);
  open.type = "button";
  open.title = `Open ${id} in the story viewer`;
  open.addEventListener("click", () => openStory(id));
  return open;
}

/** A card's line of buttons and marks under its head, to spread into the card; none when it has neither. */
function cardActions(...parts: Child[]): HTMLDivElement[] {
  return parts.some(Boolean) ? [el("div", "slot-actions", ...parts)] : [];
}

/**
 * The cloud button a backlog story carries, as `cloudAction` gives it: **Cancel** for a held launch, **Run in cloud**
 * or **Run again in cloud**, or none.
 */
export function cloudButton(story: BacklogStoryView): HTMLButtonElement | null {
  const action = cloudAction(story);
  return action ? actionButton(action) : null;
}

/**
 * A cloud button for `action`. It confirms first, as Start does, and shows a refusal. A launch's session link, or what
 * a held launch waits for, shows on the story's cloud card.
 */
function actionButton(action: CloudAction): HTMLButtonElement {
  return postButton(action, { cls: "cloud-run" });
}

/** The story with id `id` in the last backlog, or null when it is not open there. */
export function backlogStory(id: string): BacklogStoryView | null {
  for (const item of lastBacklog?.items ?? []) {
    const story = item.stories.find((s) => s.id === id);
    if (story) return story;
  }
  return null;
}
