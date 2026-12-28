/**
 * The runner UI page's parks: a parked story's or epic's decisions, each with its answer box and buttons, on its card,
 * its backlog row or its epic's head; a story's open decisions in its own file, with no park, on its backlog row; and
 * what keeps a redraw from wiping what is being typed.
 */
import type { Decision, Park } from "../lib/runner-api.ts";
import { lastBacklog, renderBacklog } from "./backlog-panel.ts";
import { postButton } from "./cards.ts";
import { el } from "./dom.ts";
import { markWrites } from "./read-only.ts";
import { lastStatus, renderStatus, clock } from "./status-panel.ts";

/** What is typed in each open decision's answer box, by `<target>#<n>`, so a redraw puts it back. */
const drafts = new Map<string, string>();

/** True while a text input or a select in `box` has focus: a poll then leaves the box as it is, so it does not wipe what is being typed. */
export function editingIn(box: HTMLElement): boolean {
  const active = document.activeElement;
  return (active instanceof HTMLInputElement || active instanceof HTMLSelectElement) && box.contains(active);
}

/** Draws the cards and the backlog again from their last polls, once focus has left the box that held it. */
function redrawSoon(): void {
  setTimeout(() => {
    if (lastStatus) renderStatus(lastStatus);
    if (lastBacklog) renderBacklog(lastBacklog);
  });
}

/** An epic's `decide` target: its file name, with `.md`. */
export function epicTarget(epic: string): string {
  return epic.endsWith(".md") ? epic : `${epic}.md`;
}

/**
 * A button that posts `decide` with the body `body` gives (none when it gives null), confirming `ask` first when given,
 * then calls `done` with whether it was done and polls the backlog. It keeps the focus where it was on a press, so the
 * answer box's blur does not redraw the card under the press.
 */
function decideButton(text: string, title: string, body: () => Record<string, unknown> | null, done: (ok: boolean) => void, ask?: string): HTMLButtonElement {
  return postButton({ text, title, confirm: ask, path: "decide", body: null }, { body, done, keepFocus: true });
}

/**
 * Decision `d` of `target`'s park: its text, its recommendation and confidence (or none), and its answer once given;
 * an open one has an answer box with **Answer** (Enter too), and **Accept recommendation** when it has one. Escape
 * clears the box.
 */
function decisionItem(target: string, d: Decision): HTMLLIElement {
  const item = el("li", d.answer ? "decision answered" : "decision", el("div", "decision-text", d.text));
  item.value = d.n;
  item.append(
    d.recommendation === null
      ? el("div", "decision-rec muted", "no recommendation")
      : el("div", "decision-rec", el("span", "muted", `recommendation${d.confidence === null ? "" : ` (${d.confidence})`}: `), d.recommendation),
  );
  if (d.answer) {
    item.append(el("div", "decision-answer", el("span", "muted", `${d.answer.accepted ? "accepted" : "answered"} ${clock(d.answer.at)}: `), d.answer.text));
    return item;
  }
  const key = `${target}#${d.n}`;
  const input = markWrites(el("input", "decision-input"));
  input.type = "text";
  input.placeholder = "Your answer";
  input.value = drafts.get(key) ?? "";
  input.addEventListener("input", () => (input.value ? drafts.set(key, input.value) : drafts.delete(key)));
  input.addEventListener("blur", redrawSoon);
  const answered = (ok: boolean): void => {
    if (!ok) return;
    drafts.delete(key);
    input.blur();
  };
  const answer = decideButton(
    "Answer",
    `Answer decision ${d.n} of ${target} with this text, written into its file and committed on the main branch`,
    () => (input.value.trim() ? { target, n: d.n, answer: input.value } : null),
    answered,
  );
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") answer.click();
    if (event.key !== "Escape") return;
    input.value = "";
    drafts.delete(key);
    input.blur();
  });
  const row = el("div", "decision-form", input, answer);
  if (d.recommendation !== null) {
    row.append(decideButton("Accept recommendation", `Answer decision ${d.n} of ${target} with its recommendation, committed on the main branch`, () => ({ target, n: d.n, accept: true }), answered));
  }
  item.append(row);
  return item;
}

/**
 * **Accept all** for `target` while `decisions` has an open one (behind `confirm()`, and disabled, titled with why, while
 * an open one has no recommendation), or null with none open.
 */
function acceptAll(target: string, decisions: readonly Decision[]): HTMLButtonElement | null {
  const open = decisions.filter((d) => d.answer === undefined);
  if (open.length === 0) return null;
  const bare = open.find((d) => d.recommendation === null);
  const all = decideButton(
    "Accept all",
    bare ? `Decision ${bare.n} has no recommendation: answer it first` : `Answer every open decision of ${target} with its recommendation, in one commit on the main branch`,
    () => ({ target, all: true }),
    () => {},
    `Accept the recommendation of each open decision of ${target} (${open.map((d) => d.n).join(", ")})?`,
  );
  all.disabled = bare !== undefined;
  return all;
}

/** A panel of `target`'s `decisions` under `head`, with **Accept all** on the head (`acceptAll`) and each decision (`decisionItem`). */
function decisionsPanel(target: string, head: HTMLElement, decisions: readonly Decision[]): HTMLElement {
  const all = acceptAll(target, decisions);
  if (all) head.append(" ", all);
  const list = el("ol", "decisions", ...decisions.map((d) => decisionItem(target, d)));
  return el("div", "park", head, list);
}

/**
 * `target`'s park (a story's id or an epic's file name): who raised it and when, then its decisions (`decisionsPanel`).
 * Each answer posts `decide`, which commits the file on `main` and records the answer.
 */
export function parkPanel(target: string, park: Park): HTMLElement {
  const raised = park.by === "phase" ? `phase${park.phase === undefined ? "" : ` ${park.phase}`}` : "the planner";
  const head = el("div", "park-head", el("span", "parked", `parked by ${raised}`), el("span", "muted", ` at ${clock(park.at)}`));
  return decisionsPanel(target, head, park.decisions);
}

/**
 * The open decisions of story `target`'s own **Open decisions**, with no park: the same answer box and buttons as a
 * park's (`decisionsPanel`). Each answer posts `decide`, which writes it into the story file and commits it on `main`.
 */
export function fileDecisionsPanel(target: string, decisions: readonly Decision[]): HTMLElement {
  const head = el("div", "park-head", el("span", "parked", "decision open"), el("span", "muted", " in its file"));
  return decisionsPanel(target, head, decisions);
}
