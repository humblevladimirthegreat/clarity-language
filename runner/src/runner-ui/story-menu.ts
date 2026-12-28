/**
 * The runner UI page's story menu: a backlog story's actions folded under one **⋯** button at the end of its line,
 * dropping down as a line of its own under it. It holds only the actions the story has now, each enabled: the cloud
 * button, **Resume**, **Skip retro**, the flags (`flagActions`) and **Move to** (`moveTargets`). One menu is open at a time; a press in it, a click outside it or Escape shuts it.
 * **Next**, **Last**, **Stop after** and **Build in session** are never in it: `storyQuickActions` gives them for the story's line itself.
 */
import type { BacklogItemView, BacklogStoryView } from "../lib/runner-api.ts";
import { lastBacklog, pollBacklog, renderBacklog } from "./backlog-panel.ts";
import { buildInSessionButton, cloudButton, forceNextButton, lastButton, postButton, resumeStoryButton, skipRetroButton, stopAfterButton } from "./cards.ts";
import { el } from "./dom.ts";
import { markWrites } from "./read-only.ts";
import { post } from "./server.ts";
import { lastStatus } from "./status-panel.ts";
import { flagActions, moveTargets } from "./story-menu-view.ts";

/** The story whose menu is open, null when none is; kept here, since the backlog is drawn again at every poll. */
let openMenu: string | null = null;

/** Shuts the open menu and draws the backlog again. */
function shut(): void {
  if (openMenu === null) return;
  openMenu = null;
  if (lastBacklog) renderBacklog(lastBacklog);
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (openMenu === null || !(target instanceof Element)) return;
  if (target.closest(".story-menu, .menu-toggle")) return;
  shut();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") shut();
});

/** Whether story `id`'s menu is open. */
export function menuOpen(id: string): boolean {
  return openMenu === id;
}

/** The **⋯** button that opens or shuts story `id`'s menu. */
export function menuToggle(id: string): HTMLButtonElement {
  const open = openMenu === id;
  const button = el("button", "small menu-toggle", "⋯");
  button.type = "button";
  button.title = open ? `Shut ${id}'s actions` : `${id}'s actions`;
  button.setAttribute("aria-expanded", String(open));
  button.addEventListener("click", () => {
    openMenu = open ? null : id;
    if (lastBacklog) renderBacklog(lastBacklog);
  });
  return button;
}

/** The **Move to** select: its first option names it, then each place the story can move to; a choice asks first. */
function moveSelect(story: BacklogStoryView, item: BacklogItemView, live: boolean): HTMLLabelElement | null {
  const epics = (lastBacklog?.items ?? []).filter((i) => i.kind === "epic").map((i) => i.name);
  const refill = (lastBacklog?.items ?? []).some((i) => i.refill?.open === story.id);
  const claimed = (lastStatus?.sessionBuilds ?? []).some((v) => v.id === story.id);
  const targets = moveTargets(story, item.kind === "epic" ? item.name : null, epics, { elsewhere: live || claimed, refill });
  if (targets.length === 0) return null;
  const select = markWrites(el("select", "move-to"));
  select.title = `Move ${story.id} to another epic, or make it a lone story; its file is committed on the main branch`;
  const prompt = el("option", undefined, "Move to…");
  prompt.value = "";
  prompt.disabled = true;
  prompt.selected = true;
  select.append(prompt);
  for (const [i, target] of targets.entries()) {
    const option = el("option", undefined, target.label);
    option.value = String(i);
    select.append(option);
  }
  select.addEventListener("change", () => {
    const target = targets[Number(select.value)];
    if (!target) return;
    const where = target.epic === null ? "a lone story" : `epic ${target.epic}`;
    if (!confirm(`Move ${story.id} to ${where}? Its file is committed on main.`)) {
      select.value = "";
      return;
    }
    select.disabled = true;
    openMenu = null;
    void post("move-story", { id: story.id, epic: target.epic }).then(() => pollBacklog());
  });
  // A backlog poll skipped while the select had focus is drawn once it has left.
  select.addEventListener("blur", () => setTimeout(() => lastBacklog && renderBacklog(lastBacklog)));
  return el("label", "move-label", select);
}

/**
 * Story `story`'s **Next**, **Last**, **Stop after** (on every story not `done`) and **Build in session**, those it has now and
 * enabled, shown on its line beside the **⋯**
 * rather than in its menu. `live` is whether it is under way in one of the runner's slots.
 */
export function storyQuickActions(story: BacklogStoryView, live: boolean): HTMLButtonElement[] {
  const elsewhere = live || story.cloud !== null;
  return [forceNextButton(story.id, story.status, elsewhere), lastButton(story.id, story.last, story.status, elsewhere), stopAfterButton(story.id, story.status), buildInSessionButton(story, live)].filter(
    (b): b is HTMLButtonElement => b !== null && !b.disabled,
  );
}

/**
 * Story `story`'s menu actions, in item `item`, each one it has now and enabled; none when it has none, and then it shows
 * no **⋯**. `live` is whether it is under way in one of the runner's slots.
 */
export function storyMenuActions(story: BacklogStoryView, item: BacklogItemView, live: boolean): HTMLElement[] {
  const buttons = [
    cloudButton(story),
    resumeStoryButton(story.id, story.stop !== null, story.cloud),
    skipRetroButton(story.id, story.skipRetro, story.status),
    ...flagActions(story).map((action) => postButton(action, { pressed: action.on })),
  ].filter((b): b is HTMLButtonElement => b !== null && !b.disabled);
  const move = moveSelect(story, item, live);
  return [...buttons, ...(move ? [move] : [])];
}

/** Story `id`'s open menu: `actions` on a line of their own; a press of any button in it shuts it. */
export function storyMenu(id: string, actions: HTMLElement[]): HTMLDivElement {
  const menu = el("div", "story-menu", ...actions);
  menu.setAttribute("aria-label", `${id}'s actions`);
  menu.addEventListener("click", (event) => {
    if (event.target instanceof HTMLButtonElement) shut();
  });
  return menu;
}
