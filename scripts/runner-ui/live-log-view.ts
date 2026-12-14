/**
 * The runner UI page's live log helpers, with no DOM: the shapes `/api/live` answers (scripts/lib/runner-api.ts) and the
 * text of a session's head and of each turn. `live-log-panel.ts` draws what these return in each slot card's **Live log**
 * fold, polling `/api/live` only while one is open; the tests import this module directly.
 */

import type { LiveSession, LiveTurn } from "../lib/runner-api.ts";

/** A slot's live session and one of its turns, as `/api/live` gives them: the API's (scripts/lib/runner-api.ts). */
export type { LiveSession, LiveTurn };

/** The mark a turn's line starts with, by kind. */
const MARK: Record<LiveTurn["kind"], string> = { text: "›", tool: "⚙", result: "↳" };

/** A session's head: its story, its role (a phase owner by its phase) and, when there is one, the note on its turns. */
export function liveHead(s: LiveSession): string {
  const role = s.role === "phase" && s.phase ? `phase ${s.phase}` : (s.role ?? "");
  return [s.id, role, s.note ?? ""].filter((part) => part !== "").join(" · ");
}

/** A turn's line: its time of day (HH:MM:SS, local), its mark and its text. */
export function turnLine(turn: LiveTurn): string {
  const at = turn.at ? new Date(turn.at).toLocaleTimeString([], { hour12: false }) : "";
  return `${at} ${MARK[turn.kind]} ${turn.text}`.trim();
}
