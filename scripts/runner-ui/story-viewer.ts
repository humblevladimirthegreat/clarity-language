/**
 * The runner UI page's story viewer: the story opened from a card or a backlog row, its Markdown body rendered with raw
 * HTML escaped, its facts, its buttons, and its retro report folded under the body, read from `/api/story` when opened and with
 * each backlog poll.
 */
import { Marked } from "marked";
import type { StoryBody as StoryView, StoryRetro } from "../lib/runner-api.ts";
import { lastBacklog, renderBacklog } from "./backlog-panel.ts";
import { backlogStory, cloudButton, stopAfterButton, skipRetroButton, storyMarks } from "./cards.ts";
import { byId, safeUrl, type Child, el, fields } from "./dom.ts";
import { getJson } from "./server.ts";
import { applyReadOnly } from "./read-only.ts";

const storyBox = byId<HTMLDivElement>("story");

/** The story viewer's close button. */
export const storyClose = byId<HTMLButtonElement>("story-close");

/** The id of the story the viewer shows, null with none. */
export let shownStory: string | null = null;

/** The last story answer rendered, as JSON. */
let shownKey: string | null = null;

/** Escapes text for HTML, for the Markdown renderer's raw-HTML and link overrides. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

const markdown = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const url = safeUrl(href);
      if (url === null) return `<span class="muted" title="${escapeHtml(href)}">${text}</span>`;
      const titled = title ? ` title="${escapeHtml(title)}"` : "";
      return `<a href="${escapeHtml(url)}"${titled} target="_blank" rel="noopener noreferrer">${text}</a>`;
    },
    image({ href, text }) {
      return `<span class="muted" title="${escapeHtml(href)}">[image: ${escapeHtml(text)}]</span>`;
    },
  },
});

function factValue(value: unknown): Child {
  if (value === null || value === undefined) return el("span", "muted", "none");
  if (Array.isArray(value)) return value.length === 0 ? el("span", "muted", "none") : value.map(String).join(", ");
  return typeof value === "string" ? value : JSON.stringify(value);
}

/** How the checkout's copy of a retro stands, as the retro section's note says it. */
const RETRO_NOW: Record<StoryRetro["now"], string> = {
  same: "as the retro wrote it",
  trimmed: "as the retro wrote it; the optimizer has since trimmed the file",
  deleted: "as the retro wrote it; the optimizer has since applied it all and deleted the file",
  uncommitted: "not committed yet",
};

/** The retro report, folded: its path, commit and note on the summary line, its Markdown inside. */
function retroSection(retro: StoryRetro): HTMLDetailsElement {
  const box = el("details", "story-retro");
  const summary = el("summary", undefined, el("strong", undefined, "Retro"), " ", el("span", "muted", `${retro.path}${retro.commit ? ` @ ${retro.commit.slice(0, 9)}` : ""}, ${RETRO_NOW[retro.now]}`));
  const body = el("div", "markdown");
  body.innerHTML = markdown.parse(retro.body, { async: false });
  box.append(summary, body);
  return box;
}

/** Whether the shown story's retro section is open, kept across re-renders of the same story. */
let retroOpen = false;

function renderStory(story: StoryView): void {
  const { id, ...front } = story.front;
  const rows: [string, Child][] = Object.entries(front).map(([key, value]) => [key, factValue(value)]);
  const body = el("div", "markdown");
  body.innerHTML = markdown.parse(story.body, { async: false });
  storyActions = el("div", "buttons story-actions");
  const retro = story.retro ? retroSection(story.retro) : null;
  if (retro) {
    retro.open = retroOpen;
    retro.addEventListener("toggle", () => (retroOpen = retro.open));
  }
  storyBox.replaceChildren(el("h3", undefined, String(id)), el("p", "story-path muted", story.path), storyActions, el("div", "story-facts", fields(rows)), body, ...(retro ? [retro] : []));
  renderStoryActions();
}

/**
 * The shown story's actions: its `reload`, `global` and `split` marks, its cloud button, its **Skip retro** button and its **Stop after**
 * button; drawn again
 * with each backlog render, since the backlog holds its state. None for a story not open in the backlog.
 */
let storyActions: HTMLDivElement | null = null;

export function renderStoryActions(): void {
  if (!storyActions || !storyBox.contains(storyActions)) return;
  const story = shownStory === null ? null : backlogStory(shownStory);
  const button = story ? cloudButton(story) : null;
  const stopAfter = story ? stopAfterButton(story.id, story.status) : null;
  const noRetro = story ? skipRetroButton(story.id, story.skipRetro, story.status) : null;
  const actions: Node[] = story ? [...storyMarks(story), ...[button, noRetro, stopAfter].filter((b): b is HTMLButtonElement => b !== null)] : [];
  storyActions.replaceChildren(...actions);
  storyActions.hidden = actions.length === 0;
  applyReadOnly();
}

export async function pollStory(): Promise<void> {
  const id = shownStory;
  if (id === null) return;
  const got = await getJson<StoryView>(`/api/story?id=${encodeURIComponent(id)}`);
  if (id !== shownStory) return;
  // Re-rendered only when the file changed, so a poll does not disturb the reader.
  const key = got.ok ? JSON.stringify(got.body) : null;
  if (key !== null && key === shownKey) return;
  shownKey = key;
  if (got.ok) renderStory(got.body);
  else storyBox.replaceChildren(el("p", "error", `Cannot read story ${id}: ${got.problem}.`));
}

/** Where the right column was scrolled to when a story opened over the Done panel, so Close puts it back. */
let doneScroll = 0;

/**
 * Shows story `id` in the Story pane, or none with null. The pane shows only while a story is open, and then takes the
 * whole right column: the Done panel under it is hidden, and the column scrolls back to its top. Close hides the pane
 * and shows the panel again where it was scrolled, its open cards still open.
 */
export function openStory(id: string | null): void {
  const column = byId<HTMLElement>("right-column");
  const done = byId<HTMLElement>("done-part");
  if (shownStory === null && id !== null) doneScroll = column.scrollTop;
  if (id !== shownStory) retroOpen = false;
  shownStory = id;
  shownKey = null;
  storyClose.hidden = id === null;
  byId<HTMLElement>("story-part").hidden = id === null;
  done.hidden = id !== null;
  if (lastBacklog) renderBacklog(lastBacklog);
  if (id === null) {
    storyBox.replaceChildren();
    column.scrollTop = doneScroll;
  } else {
    storyBox.replaceChildren(el("p", "muted", "Loading…"));
    column.scrollTop = 0;
    void pollStory();
  }
}
