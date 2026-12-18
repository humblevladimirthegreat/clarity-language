/**
 * The runner UI page's **Done** panel, under the Story pane: the stories most recently done, read from `/api/done` with
 * each backlog poll, one row each: its id and label on its first line with its **Open** button, its facts on a second
 * line that wraps in the panel's width (`doneFacts`), so nothing needs a sideways scroll. Clicking a row expands it
 * into its breakdown, and clicking again collapses it; several may be open, and an open row stays open across polls,
 * by story id. A row's **Open** button loads the story into the Story pane, as a backlog click does, and brings the
 * pane into view.
 */
import type { DoneBody, DoneRow } from "../lib/runner-api.ts";
import { badge, byId, el } from "./dom.ts";
import { type Cell, doneCells, doneFacts, kindRows, stepLines } from "./done-view.ts";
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

/** The breakdown of an open row: its lines by kind as a table, when its merge recorded them, then its step lines. */
function breakdown(row: DoneRow): HTMLElement {
  const box = el("div", "done-breakdown");
  const kinds = kindRows(row.changes?.lines ?? null);
  if (kinds.length > 0) {
    const head = el("tr", undefined, ...["kind", "added", "removed", "moved"].map((h) => el("th", undefined, h)));
    const body = kinds.map(([kind, ...counts]) => el("tr", undefined, el("td", undefined, kind), ...counts.map((n) => el("td", "num", n.toLocaleString("en-US")))));
    box.append(el("table", "done-kinds", el("thead", undefined, head), el("tbody", undefined, ...body)));
  }
  const list = el("ul", "done-steps");
  for (const line of stepLines(row)) {
    const parts = line.parts.flatMap((part) => [" · ", cellNode("span", part)]);
    list.append(el("li", undefined, el("span", "done-step", line.name), ...parts));
  }
  box.append(list);
  return box;
}

/** A row's facts line: each fact's word (muted) and value, its head in the title, ` · ` between them. */
function factsLine(row: DoneRow): HTMLDivElement {
  const line = el("div", "done-facts");
  doneFacts(row).forEach(({ word, head, cell }, i) => {
    const value = cellNode("span", cell);
    const fact = el("span", "done-fact", word === null ? null : el("span", "muted", `${word} `), value);
    if (!cell.title) fact.title = head;
    if (i > 0) line.append(el("span", "muted", " · "));
    line.append(fact);
  });
  return line;
}

/** One story's row: its id and label, then its facts line; its **Open** button last; and its breakdown's row under it while open. */
function rowNodes(row: DoneRow): HTMLTableRowElement[] {
  const open = openRows.has(row.id);
  const [story] = doneCells(row);
  const id = cellNode("span", story!);
  id.className = "done-story";
  const head = el("div", "done-head", id);
  if (row.label !== null) head.append(" ", badge(row.label, "where"));
  const button = el("button", "small", "Open");
  button.type = "button";
  button.title = "Open the story in the Story pane";
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    openStory(row.id);
  });
  const tr = el("tr", open ? "done-row open" : "done-row", el("td", "done-main", head, factsLine(row)), el("td", "done-open", button));
  tr.dataset["story"] = row.id;
  tr.setAttribute("aria-expanded", String(open));
  tr.addEventListener("click", () => {
    if (openRows.has(row.id)) openRows.delete(row.id);
    else openRows.add(row.id);
    if (lastDone) renderDone(lastDone);
  });
  if (!open) return [tr];
  const detail = el("td", undefined, breakdown(row));
  detail.colSpan = 2;
  return [tr, el("tr", "done-detail", detail)];
}

/** Draws the panel from `rows`. */
export function renderDone(rows: DoneBody): void {
  lastDone = rows;
  if (rows.length === 0) {
    doneBox.replaceChildren(el("p", "muted", "No story done yet."));
    return;
  }
  doneBox.replaceChildren(el("table", "done-table", el("tbody", undefined, ...rows.flatMap(rowNodes))));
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
