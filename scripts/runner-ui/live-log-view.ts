/**
 * The runner UI page's live log helpers, with no DOM: the shapes `/api/live` answers (scripts/lib/live-log.ts) and the
 * text of a session's head and of each turn. `page.ts` draws what these return, polling `/api/live` only while the
 * **Live log** part is open; the tests import this module directly.
 */

/** One turn of a session, as `/api/live` gives it. */
export type LiveTurn = { at: string | null; kind: "text" | "tool" | "result"; text: string; error?: boolean };

/** A slot's live session, as `/api/live` gives it. */
export type LiveSession = { id: string; role: string | null; phase: string | null; session: string | null; start: string | null; turns: LiveTurn[]; note: string | null };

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
