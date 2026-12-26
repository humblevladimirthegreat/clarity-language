/**
 * The runner UI page's **Backlog** column: each item with its badges, priority and stories, the epics folded or not, the
 * items with no priority under their divider, drawn from each `/api/backlog` poll, which holds the last backlog
 * (`lastBacklog`) the other parts read.
 */
import { passesWords } from "../lib/check-passes.ts";
import type { BacklogItemView, BacklogView } from "../lib/runner-api.ts";
import { focusEpicButton, postButton, runnerCarded, whereBadge, nextBadge, storyMarks, storyOpen, storyCopy, areaBadge } from "./cards.ts";
import { numberOrNull } from "./controls.ts";
import { byId, el, badge, toneText, type Child } from "./dom.ts";
import { liveStories } from "./live-stories.ts";
import { agentCell } from "./agent-selects.ts";
import { agentEditable } from "./agent-options-view.ts";
import { editingIn, fileDecisionsPanel, parkPanel } from "./parks.ts";
import { post, getJson } from "./server.ts";
import { itemReadiness, epicSummary, kindChip, statusCell, shownBlocks, stopText } from "./stage-view.ts";
import { lastStatus, renderStatus } from "./status-panel.ts";
import { menuOpen, menuToggle, storyMenu, storyMenuActions, storyQuickActions } from "./story-menu.ts";
import { shownStory, renderStoryActions } from "./story-viewer.ts";
import { applyReadOnly, markWrites } from "./read-only.ts";

const backlogBox = byId<HTMLDivElement>("backlog");

/**
 * An input that sets the priority of story or epic `name` when it changes (Enter or leaving it): empty is none, which
 * makes the item not ready. Escape puts the saved value back.
 */
function priorityInput(kind: "story" | "epic", name: string, priority: number | null): HTMLInputElement {
  const input = markWrites(el("input", "priority"));
  input.type = "number";
  input.step = "any";
  // Empty, it shows `set` in a dashed warn border (style.css), the one mark of a missing priority on the page.
  input.placeholder = "set";
  input.value = priority === null ? "" : String(priority);
  input.title = `The priority of ${kind} ${name}, lower first; empty for none (not ready)`;
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    input.value = priority === null ? "" : String(priority);
    input.blur();
  });
  // A poll skipped while this had focus is drawn once focus has left the backlog.
  input.addEventListener("blur", () => setTimeout(() => lastBacklog && renderBacklog(lastBacklog)));
  input.addEventListener("change", () => {
    const value = numberOrNull(input);
    if (value === priority) return;
    void post("priority", { kind, name, priority: value }).then(() => {
      input.blur();
      void pollBacklog();
    });
  });
  return input;
}

const COLLAPSED_KEY = "runner-ui.collapsed-epics";

/** The items (epics and lone stories) shown collapsed, by name; kept in localStorage so a reload keeps them. */
const collapsed = new Set<string>(readCollapsed());

function readCollapsed(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((name): name is string => typeof name === "string") : [];
  } catch (error) {
    // Storage refused (a `DOMException`) or a saved value that is not JSON: no item starts folded.
    if (!(error instanceof DOMException || error instanceof SyntaxError)) throw error;
    return [];
  }
}

function saveCollapsed(): void {
  try {
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...collapsed]));
  } catch (error) {
    // Storage refused (private mode, quota): the state lasts only for this page.
    if (!(error instanceof DOMException)) throw error;
  }
}

/** Folds (`shut`) or opens the items `names`, keeps the choice, and draws the backlog again. */
export function setCollapsed(names: string[], shut: boolean): void {
  for (const name of names) {
    if (shut) collapsed.add(name);
    else collapsed.delete(name);
  }
  saveCollapsed();
  if (lastBacklog) renderBacklog(lastBacklog);
}

/** The names of the items in the last backlog, epics and lone stories. */
export function itemNames(): string[] {
  return (lastBacklog?.items ?? []).map((item) => item.name);
}

const NO_PRIORITY_KEY = "runner-ui.no-priority-collapsed";

/** Whether the items with no priority are folded under their divider; kept in localStorage as the epics' state is. */
let noPriorityShut = readNoPriorityShut();

function readNoPriorityShut(): boolean {
  try {
    return localStorage.getItem(NO_PRIORITY_KEY) === "true";
  } catch (error) {
    // Storage refused: the items with no priority start shown.
    if (!(error instanceof DOMException)) throw error;
    return false;
  }
}

/** The divider above the items with no priority, which `next` never picks: it folds or shows them all. */
function noPriorityDivider(count: number): HTMLElement {
  const toggle = el(
    "button",
    "toggle",
    el("span", "chevron", noPriorityShut ? "▸" : "▾"),
    el("span", undefined, `No priority · the runner never picks these (${count})`),
  );
  toggle.type = "button";
  toggle.title = noPriorityShut ? "Show the items with no priority" : "Fold the items with no priority";
  toggle.setAttribute("aria-expanded", String(!noPriorityShut));
  toggle.addEventListener("click", () => {
    noPriorityShut = !noPriorityShut;
    try {
      localStorage.setItem(NO_PRIORITY_KEY, String(noPriorityShut));
    } catch (error) {
      // Storage refused: the state lasts only for this page.
      if (!(error instanceof DOMException)) throw error;
    }
    if (lastBacklog) renderBacklog(lastBacklog);
  });
  return el("div", "no-priority-divider", toggle);
}

/** An item's readiness badge (`itemReadiness`): its kinds' label in the most urgent one's colour; none for null. */
function readinessBadge(readiness: ReturnType<typeof itemReadiness>): HTMLSpanElement | null {
  return readiness === null ? null : badge(readiness.text, readiness.tone, readiness.title);
}

/** The id of story `id`'s row in the backlog column. */
function storyRowId(id: string): string {
  return `story-row-${id}`;
}

/** The **open** link to refill `id`'s row, `what` naming it in the title (`open refill`, `open urgent refill`). */
function refillOpenLink(epic: string, id: string, what: string): HTMLAnchorElement {
  const link = el("a", "refill-open", `open ${id}`);
  link.href = `#${storyRowId(id)}`;
  link.title = `${id}, ${epic}'s ${what}`;
  link.addEventListener("click", (event) => {
    // A row folded under **No priority** is not drawn: unfold the items with no priority first.
    if (document.getElementById(storyRowId(id)) !== null || !noPriorityShut) return;
    event.preventDefault();
    noPriorityShut = false;
    if (lastBacklog) renderBacklog(lastBacklog);
    document.getElementById(storyRowId(id))?.scrollIntoView({ block: "center" });
  });
  return link;
}

/**
 * Standing epic `epic`'s refill controls on its head (`standing-epics.md#refill`): the **New refill** button, disabled and
 * titled with the reason while a new refill is refused; for an epic with a **Passes:** line, how old its checks' last
 * full pass is (`passesWords`); its tagged items as an orange `N urgent, oldest D days`, when it has any; the open refill as an **open** link to its row; for an epic with a **Source:** line, the **New urgent
 * refill** button and its open urgent refill the same way; and the last refill's outcome. A press posts `refill`
 * (`urgent: true` for an urgent one), then polls the backlog, where the new story shows under **No priority**.
 */
function refillControls(epic: string, refill: NonNullable<BacklogItemView["refill"]>): Node[] {
  const title = refill.refusal ?? `Write ${epic}'s refill story, with no priority, and commit it`;
  const button = postButton({ text: "New refill", title, path: "refill", body: { epic } }, { cls: "refill", disabled: refill.refusal !== null });
  const parts: Node[] = [button];
  if (refill.passes !== null) {
    const { oldest } = refill.passes;
    parts.push(badge(passesWords(refill.passes), null, oldest === null ? `None of ${epic}'s checks has passed` : `${epic}'s oldest pass is ${oldest.check}'s, of ${oldest.date}`));
  }
  if (refill.urgent !== null) {
    const { count, oldest, days } = refill.urgent;
    const words = `${count} urgent, oldest ${days} day${days === 1 ? "" : "s"}`;
    parts.push(badge(words, "warn", `${epic}'s source holds ${count} item${count === 1 ? "" : "s"} tagged urgent, the oldest from ${oldest}`));
  }
  if (refill.open !== null) parts.push(refillOpenLink(epic, refill.open, "open refill"));
  const urgent = refill.urgentRefill;
  if (urgent !== null) {
    const urgentTitle = urgent.refusal ?? `Write ${epic}'s urgent refill story, over its urgent items only, with no priority, and commit it`;
    parts.push(postButton({ text: "New urgent refill", title: urgentTitle, path: "refill", body: { epic, urgent: true } }, { cls: "refill", disabled: urgent.refusal !== null }));
    if (urgent.open !== null) parts.push(refillOpenLink(epic, urgent.open, "open urgent refill"));
  }
  if (refill.last !== null) {
    parts.push(el("span", "muted", `last refill ${refill.last.at.slice(0, 10)}: ${refill.last.written} written, ${refill.last.auto} auto`));
  }
  return parts;
}

/** The **Backlog** column from `view`: first, when the last poll failed with the server answering, why (`backlogProblem`); then each item's head (badges, priority, summary, park), then its stories, each a status and id line, its open menu's line, a line of its menu toggle, **Next**, **Stop after** and **Build in session**, then, at the right, effort and model (selects for a story not taken up), size and (in an epic) priority, then its stop or blocks, and its park or the open decisions in its file; then the open opportunities. */
export function renderBacklog(view: BacklogView): void {
  if (editingIn(backlogBox)) return;
  const parts: Node[] = [];
  if (backlogProblem !== null) parts.push(el("p", "error", `Cannot read /api/backlog: ${backlogProblem}; the backlog shown is from before.`));
  if (view.items.length === 0) parts.push(el("p", "muted", "No open items."));
  const slots = liveStories(lastStatus);
  // The items with no priority come last (the server sorts them there), under a divider that collapses them.
  const unprioritized = view.items.filter((item) => item.priority === null).length;
  let divided = false;
  for (const item of view.items) {
    if (item.priority === null && !divided) {
      parts.push(noPriorityDivider(unprioritized));
      divided = true;
    }
    if (item.priority === null && noPriorityShut) continue;
    const epic = item.kind === "epic";
    const shut = collapsed.has(item.name);
    const underWay = item.stories.some((story) => slots.some((slot) => slot.id === story.id));
    const stopped = item.stories.some((story) => story.stop !== null);
    const parked = item.park !== null || item.stories.some((story) => story.park !== null);

    // An epic and a lone story both fold to their head.
    const title = el("button", "toggle", el("span", "chevron", shut ? "▸" : "▾"), el("span", "item-name", item.name));
    title.type = "button";
    title.title = shut ? `Expand ${item.name}` : `Collapse ${item.name}`;
    title.setAttribute("aria-expanded", String(!shut));
    title.addEventListener("click", () => setCollapsed([item.name], !shut));
    const badges = el(
      "span",
      "badges",
      badge(item.kind, epic ? "kind-epic" : "kind-story"),
      item.parallel && badge("parallel", "kind-epic", "Parallel epic: its stories may run in slots at once"),
      readinessBadge(itemReadiness(item)),
      underWay && badge("under way", "ok"),
      stopped && badge("stopped", "bad"),
      parked && badge("parked", "parked", "A park awaits your decisions"),
    );
    if (epic) badges.append(focusEpicButton(item.name, item.parallel));
    if (item.refill) badges.append(...refillControls(item.name, item.refill));
    const label = el("label", "priority-label", "priority ", priorityInput(item.kind, item.name, item.priority));
    const head = el("div", "item-head", el("div", "item-title", title, badges), label);
    if (epic) head.append(el("div", "item-summary muted", epicSummary(item.stories, slots, item.spent)));
    // An epic's park holds every story of the epic: its decisions show on its head, folded or not.
    if (epic && item.park) head.append(parkPanel(item.name, item.park));

    const card = el("article", `item ${epic ? "epic" : "lone"}${shut ? " collapsed" : ""}${underWay ? " under-way-item" : ""}`, head);
    parts.push(card);
    if (shut) continue;
    if (item.stories.length === 0) {
      card.append(el("p", "muted item-empty", "No open stories."));
      continue;
    }
    // A story parked with no runner card (one parked before it is under way, or in the cloud or claimed by a session build) answers
    // its decisions in its row.
    const carded = new Set(runnerCarded(lastStatus).map((slot) => slot.id));
    const table = el("table");
    // Each story takes a line of its own for its status and id, across the table, then a line under it: its menu's
    // toggle at the left, in a column that takes the room left, so these columns sit at the right end.
    const heads = ["", "effort", "model", "size", ...(epic ? ["priority"] : [])];
    table.append(el("tr", undefined, ...heads.map((h, i) => el("th", i === 0 ? "story-lead" : "story-col", h))));
    for (const story of item.stories) {
      // A story under way takes its status from the runner's status, polled more often than the backlog; a cloud
      // story's is its branch's as the watcher last read it. Its stage word gives its phase, `P2 of ~3`.
      // An idle story (off its slot) shows its stage, `awaiting slot at P2`, but is not drawn as running.
      const shown = slots.find((slot) => slot.id === story.id) ?? null;
      const live = shown?.where === "idle" ? null : shown;
      // A story under way shows its stage word, titled with its file's status; any other its file's status. A held
      // cloud launch has not fired, so its story keeps its own status, with `in cloud, held` after it.
      // A waiting story, `todo` and nowhere else, shows no status word: the backlog is made of them.
      // A story the runner starts next in one of `next`'s cases has a `next` badge, titled with each case, and a
      // yellow edge on each of its lines; a waiting stage of its own (pink or violet) shows yellow too.
      const cases = view.next.filter((c) => c.id === story.id);
      const next = cases.length > 0;
      const parkedOn = [story.park, item.park].some((park) => park !== null && park.lifted === undefined);
      const cell = statusCell(story, shown, story.cloud, parkedOn);
      const quiet = !shown && cell.word === "todo" && cell.where === null;
      const tone = next && (cell.tone === "park" || cell.tone === "queued") ? "next" : cell.tone;
      const word = !quiet && badge(cell.word, toneText(tone), cell.title);
      const where = cell.where !== null && whereBadge(cell.where);
      const parts: Child[] = [word, word && where && " ", where];
      for (const mark of [next && nextBadge(cases), ...storyMarks(story)]) if (mark) parts.push(parts.some(Boolean) && " ", mark);
      const status = parts.some(Boolean) && el("span", "story-status", ...parts);
      // The shown story and a story under way are highlighted on each of their lines.
      const marks = [story.id === shownStory && "shown", live && "live", next && "next-up"].filter(Boolean);
      const line = (kind: string, ...cells: Child[]): HTMLTableRowElement => {
        const tr = el("tr", [kind, ...marks].join(" "), ...cells);
        if (live) tr.title = "under way";
        return tr;
      };
      // The status first, never wrapped, then the id, cut with `…` in what room is left, then the areas badge, if any.
      // The **⋯** of its menu (`story-menu.ts`) starts the story's second line, then **Next**, **Stop after** and **Build in session**
      // when it has them, never folded into the menu.
      const actions = storyMenuActions(story, item, live !== null);
      // Its effort and model are selects only while the runner has not taken it up (`agentEditable`).
      const claimed = (lastStatus?.sessionBuilds ?? []).some((v) => v.id === story.id);
      const editable = agentEditable(story, live !== null, claimed);
      const toggle = actions.length > 0 && menuToggle(story.id);
      const name = el("td", "story-name", el("span", "story-name-line", status, storyOpen(story.id), storyCopy(story.id), areaBadge(story)));
      name.colSpan = heads.length;
      const nameRow = line("story-name-row", name);
      // The anchor a standing epic's **open** link points at.
      nameRow.id = storyRowId(story.id);
      table.append(nameRow);
      // An open menu drops down as a line of its own under the story's first line.
      if (toggle && menuOpen(story.id)) {
        const cell = el("td", undefined, storyMenu(story.id, actions));
        cell.colSpan = heads.length;
        table.append(line("story-data-row", cell));
      }
      table.append(
        line(
          "story-data-row",
          el("td", "story-lead", el("span", "story-quick", toggle, ...storyQuickActions(story, live !== null))),
          agentCell(story, "effort", editable),
          agentCell(story, "model", editable),
          el("td", story.size === null ? "story-col muted" : "story-col", story.size === null ? "none" : `~${story.size}`),
          epic && el("td", "story-col", priorityInput("story", story.id, story.priority)),
        ),
      );
      // A third line, when there is one: a stopped story's stop, in red, in the place of the block line; else the
      // blocks of a story not ready.
      const blocks = story.ready ? [] : shownBlocks(story.blocks);
      const more = story.stop ? el("td", "bad", `stop: ${stopText(story.stop)}`) : blocks.length > 0 ? el("td", "blocks", ...blocks.map((b) => el("div", "block-line", badge(kindChip(b.kind).text, kindChip(b.kind).tone), ` ${b.text}`))) : null;
      if (more) {
        more.colSpan = heads.length;
        table.append(line("story-data-row", more));
      }
      // A story with a decision open in its own file and no park answers it in its row the same way.
      const decide = story.park ? (carded.has(story.id) ? null : parkPanel(story.id, story.park)) : story.decisions.length > 0 ? fileDecisionsPanel(story.id, story.decisions) : null;
      if (decide) {
        const cell = el("td", undefined, decide);
        cell.colSpan = heads.length;
        table.append(line("story-data-row", cell));
      }
    }
    card.append(el("div", "item-body", table));
  }
  parts.push(el("h3", undefined, "Open opportunities"));
  if (view.opportunities.length === 0) parts.push(el("p", "muted", "none"));
  else {
    const list = el("ul");
    for (const line of view.opportunities) list.append(el("li", undefined, line));
    parts.push(list);
  }
  backlogBox.replaceChildren(...parts);
  renderStoryActions();
  applyReadOnly();
}

/**
 * Polls `/api/backlog` and draws it, keeping the last backlog. A failure while the server answers (an error status)
 * shows above the last backlog until a poll reads; with no answer the banner says so.
 */
export async function pollBacklog(): Promise<void> {
  const got = await getJson<BacklogView>("/api/backlog");
  if (!got.ok) {
    if (!got.answered) return;
    backlogProblem = got.problem;
    if (lastBacklog) renderBacklog(lastBacklog);
    else if (!editingIn(backlogBox)) backlogBox.replaceChildren(el("p", "error", `Cannot read /api/backlog: ${got.problem}.`));
    return;
  }
  const view = got.body;
  backlogProblem = null;
  lastBacklog = view;
  renderBacklog(view);
  // A stopped cloud card's button comes from the backlog: draw the status again so it shows without waiting a poll.
  if (lastStatus) renderStatus(lastStatus);
}

/** The last backlog polled, null before the first answer; the cards and the story viewer read it. */
export let lastBacklog: BacklogView | null = null;

/** Why the last `/api/backlog` poll failed while the server answered, null when it read. */
let backlogProblem: string | null = null;
