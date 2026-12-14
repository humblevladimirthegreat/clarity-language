/**
 * The runner UI page's live logs: each slot's card carries a **Live log** fold (`liveLogFor`) with its story's open
 * session and its last turns, polled from `/api/live` only while at least one fold is open. The cards are drawn again
 * at each status poll, so which folds are open, the last sessions read and where each list was scrolled live here, and
 * a new fold is drawn from them.
 */
import { el } from "./dom.ts";
import { type LiveSession, liveHead, turnLine } from "./live-log-view.ts";
import { getJson } from "./server.ts";

/** The stories whose fold is open, by id. */
const openLogs = new Set<string>();

/** The sessions of the last `/api/live` that read, by story id. */
let sessions = new Map<string, LiveSession>();

/** Why the last `/api/live` failed while the server answered, null when it read. */
let liveProblem: string | null = null;

/** Where each list was scrolled up off its bottom, by story id; a list at its bottom has none and follows the newest turn. */
const scrolledUp = new Map<string, number>();

/** The inside of story `id`'s fold: the error of a failed read, its session's head and turns, or that it has none open. */
function liveBody(id: string): HTMLElement[] {
  if (liveProblem !== null) return [el("p", "error", `Cannot read /api/live: ${liveProblem}.`)];
  const s = sessions.get(id);
  if (!s) return [el("p", "muted", "No open session.")];
  const head = el("div", "live-head", liveHead(s));
  head.title = s.session ? `session ${s.session}` : "";
  const list = el("ol", "live-turns");
  list.dataset["story"] = id;
  for (const turn of s.turns) list.append(el("li", turn.error ? `${turn.kind} error` : turn.kind, turnLine(turn)));
  list.addEventListener("scroll", () => {
    const atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 4;
    if (atBottom) scrolledUp.delete(id);
    else scrolledUp.set(id, list.scrollTop);
  });
  return [head, list];
}

/** Scrolls each live list on the page where it was, or to its bottom; call once the lists are in the document. */
export function placeLiveScroll(): void {
  for (const list of document.querySelectorAll<HTMLOListElement>("ol.live-turns[data-story]")) {
    list.scrollTop = scrolledUp.get(list.dataset["story"]!) ?? list.scrollHeight;
  }
}

/** Story `id`'s **Live log** fold for its slot card, open when it was open before the card was drawn again. */
export function liveLogFor(id: string): HTMLDetailsElement {
  const box = el("div", "live-body", ...liveBody(id));
  const fold = el("details", "live-log", el("summary", undefined, "Live log"), box);
  fold.dataset["story"] = id;
  fold.open = openLogs.has(id);
  fold.addEventListener("toggle", () => {
    // Drawing a fold open fires a toggle too: only the user's changes it.
    if (fold.open === openLogs.has(id)) return;
    if (fold.open) {
      openLogs.add(id);
      void pollLive();
    } else openLogs.delete(id);
  });
  return fold;
}

/** Polls `/api/live` while any fold is open, and draws each open fold's inside again; nothing while none is open. */
export async function pollLive(): Promise<void> {
  if (openLogs.size === 0) return;
  const got = await getJson<LiveSession[]>("/api/live");
  // With no answer the banner says so and the last sessions stay; an error status shows in the folds instead of them.
  if (got.ok) {
    sessions = new Map(got.body.map((s) => [s.id, s]));
    liveProblem = null;
  } else if (got.answered) liveProblem = got.problem;
  else return;
  for (const fold of document.querySelectorAll<HTMLDetailsElement>("details.live-log[data-story]")) {
    const id = fold.dataset["story"]!;
    if (!fold.open) continue;
    fold.querySelector(".live-body")!.replaceChildren(...liveBody(id));
  }
  placeLiveScroll();
}
