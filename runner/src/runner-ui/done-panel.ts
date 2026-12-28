/**
 * The runner UI page's **Done** panel, under the Story pane: the stories most recently done, read from `/api/done` with
 * each backlog poll, one card each, drawn as the backlog draws its items: a head with its chevron, its id
 * and its copy button (`storyCopy`), its badges (where it ran, its epic, its stops, a context warning), its done time and its **Open** button, then a short summary
 * line (`doneFacts`: cost, elapsed, phases, waits, lock held, lines per dollar). Clicking a card's head expands it
 * into its breakdown (its other facts, `detailFacts`: changes, model and effort, peak context; its lines by kind and its steps), and clicking again collapses it; several may be open,
 * and an open card stays open across polls, by story id. A card's **Open** button loads the story into the Story pane,
 * as a backlog click does, and brings the pane into view.
 */
import type { DoneBody, DoneRow } from "../lib/runner-api.ts";
import { badge, byId, el, fields } from "./dom.ts";
import { type Cell, detailFacts, doneCells, doneFacts, kindRows, stepLines } from "./done-view.ts";
import { storyCopy } from "./cards.ts";
import { getJson } from "./server.ts";
import { openStory } from "./story-viewer.ts";

const doneBox = byId<HTMLDivElement>("done");

/** The ids of the rows open now. */
const openRows = new Set<string>();

/** The last answer drawn, and its JSON, so a poll that brings nothing new does not redraw. */
let lastDone: DoneBody | null = null;
let lastKey: string | null = null;

/** A cell's or a part's element: its text in its tone's class, its title on hover. */
function cellNode(tag: "td" | "span", part: Cell): HTMLElement {
  const node = el(tag, part.tone ?? undefined, part.text);
  if (part.title) node.title = part.title;
  return node;
}

/** The breakdown of an open card: its other facts under their names, its lines by kind as a table when its merge recorded them, then its step lines. */
function breakdown(row: DoneRow): HTMLElement {
  const box = el("div", "item-body done-breakdown");
  box.append(el("div", "done-details", fields(detailFacts(row).map(({ head, cell }) => [head, cellNode("span", cell)]))));
  const kinds = kindRows(row.changes?.lines ?? null);
  if (kinds.length > 0) {
    const head = el("tr", undefined, ...["kind", "added", "removed", "moved"].map((h) => el("th", undefined, h)));
    const body = kinds.map(([kind, ...counts]) => el("tr", undefined, el("td", undefined, kind), ...counts.map((n) => el("td", "num", n.toLocaleString("en-US")))));
    box.append(el("table", "done-kinds", el("thead", undefined, head), el("tbody", undefined, ...body)));
  }
  const list = el("ul", "done-steps");
  for (const line of stepLines(row)) {
    const parts = line.parts.flatMap((part) => [el("span", "muted", " · "), cellNode("span", part)]);
    list.append(el("li", undefined, el("span", "done-step", line.name), ...parts));
  }
  box.append(list);
  return box;
}

/** A card's summary line: each fact's word (muted) and value, its head in the title, ` · ` between them. */
function factsLine(row: DoneRow): HTMLDivElement {
  const line = el("div", "item-summary done-facts");
  doneFacts(row).forEach(({ word, head, cell }, i) => {
    const value = cellNode("span", cell);
    value.classList.add("done-value");
    const fact = el("span", "done-fact", word === null ? null : el("span", "muted", `${word} `), value);
    if (!cell.title) fact.title = head;
    if (i > 0) line.append(el("span", "muted", " · "));
    line.append(fact);
  });
  return line;
}

/**
 * A card's badges: where it ran (`refill`, `cloud`, `session`), its epic, its stops in red and a peak context that
 * crossed the threshold in orange; none it has no cause for.
 */
function doneBadges(row: DoneRow): HTMLElement {
  const box = el("span", "badges");
  if (row.label !== null) box.append(badge(row.label, "where"));
  if (row.epic !== null) box.append(badge(row.epic, "kind-epic", "its epic"));
  if (row.stops > 0) box.append(badge(`${row.stops} stop${row.stops === 1 ? "" : "s"}`, "bad", "stops recorded on its run"));
  if (row.warned) box.append(badge("context", "warn", "a phase owner's context crossed the threshold"));
  return box;
}

/** One story's card: its head (chevron, id, badges, done time, **Open**) and summary line, then its breakdown while open. */
function cardOf(row: DoneRow): HTMLElement {
  const open = openRows.has(row.id);
  const [story, , done] = doneCells(row);
  const id = cellNode("span", story!);
  id.className = "item-name done-story";
  const title = el("div", "item-title", el("span", "chevron", open ? "▾" : "▸"), id, storyCopy(row.id), doneBadges(row));
  const button = el("button", "small", "Open");
  button.type = "button";
  button.title = "Open the story in the Story pane";
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    openStory(row.id);
  });
  const when = el("div", "done-when", cellNode("span", done!), button);
  when.firstElementChild!.classList.add("muted");
  const head = el("div", "item-head done-head", title, when, factsLine(row));
  head.setAttribute("aria-expanded", String(open));
  head.addEventListener("click", () => {
    if (openRows.has(row.id)) openRows.delete(row.id);
    else openRows.add(row.id);
    if (lastDone) renderDone(lastDone);
  });
  const card = el("article", `item done-item${open ? "" : " collapsed"}`, head);
  card.dataset["story"] = row.id;
  if (open) card.append(breakdown(row));
  return card;
}

/** Draws the panel from `rows`. */
export function renderDone(rows: DoneBody): void {
  lastDone = rows;
  if (rows.length === 0) {
    doneBox.replaceChildren(el("p", "muted", "No story done yet."));
    return;
  }
  doneBox.replaceChildren(...rows.map(cardOf));
}

/** Reads `/api/done` and draws it, unless it is the answer drawn last. */
export async function pollDone(): Promise<void> {
  const got = await getJson<DoneBody>("/api/done");
  if (!got.ok) {
    lastKey = null;
    doneBox.replaceChildren(el("p", "error", `Cannot read the done stories: ${got.problem}.`));
    return;
  }
  const key = JSON.stringify(got.body);
  if (key === lastKey) return;
  lastKey = key;
  renderDone(got.body);
}
