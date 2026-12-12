/**
 * The runner UI page's **Live log** part: each slot's open session and its last turns, polled from `/api/live` only
 * while the part is open.
 */
import { byId, el } from "./dom.ts";
import { type LiveSession, liveHead, turnLine } from "./live-log-view.ts";
import { getJson } from "./server.ts";

/** The **Live log** part, polled only while open. */
export const liveLog = byId<HTMLDetailsElement>("live-log");

const liveBox = byId<HTMLDivElement>("live");

/** The **Live log** part: each slot's open session, its head and then its last turns, newest at the bottom. */
function renderLive(sessions: LiveSession[]): void {
  // A list scrolled up off its bottom stays where it is; one at its bottom follows the newest turn.
  const kept = new Map<string, number | null>();
  for (const list of liveBox.querySelectorAll<HTMLOListElement>("ol[data-story]")) {
    const atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 4;
    kept.set(list.dataset["story"]!, atBottom ? null : list.scrollTop);
  }
  liveBox.replaceChildren();
  if (sessions.length === 0) {
    const none = document.createElement("p");
    none.className = "muted";
    none.textContent = "No story in a slot.";
    liveBox.append(none);
    return;
  }
  for (const s of sessions) {
    const head = document.createElement("div");
    head.className = "live-head";
    head.textContent = liveHead(s);
    head.title = s.session ? `session ${s.session}` : "";
    const list = document.createElement("ol");
    list.className = "live-turns";
    list.dataset["story"] = s.id;
    for (const turn of s.turns) {
      const item = document.createElement("li");
      item.className = turn.error ? `${turn.kind} error` : turn.kind;
      item.textContent = turnLine(turn);
      list.append(item);
    }
    liveBox.append(head, list);
    list.scrollTop = kept.get(s.id) ?? list.scrollHeight;
  }
}

/** Polls `/api/live` and draws it while the **Live log** part is open; nothing while it is shut. */
export async function pollLive(): Promise<void> {
  if (!liveLog.open) return;
  const got = await getJson<LiveSession[]>("/api/live");
  // With no answer the banner says so and the last sessions stay; an error status shows here instead of them.
  if (got.ok) renderLive(got.body);
  else if (got.answered) liveBox.replaceChildren(el("p", "error", `Cannot read /api/live: ${got.problem}.`));
}
