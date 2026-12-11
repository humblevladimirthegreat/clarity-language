/**
 * An epic's state, from the keyword on its **Status:** line (`backlog-store.md#epics-in-one-folder`): `READY` when no
 * user decision is open, `REFINING` while one is. The one parser of that keyword: `next --explain`, the refinement
 * report and the runner UI read an epic's block through it, and none reads a folder for it.
 */
import { z } from "zod";

/** The keywords an epic's **Status:** line may open with. */
export const epicStatusSchema = z.enum(["READY", "REFINING"]);
export type EpicStatus = z.infer<typeof epicStatusSchema>;

/** The block an epic whose keyword is `REFINING` puts on its stories. */
export const EPIC_REFINING = "epic refining";

/** The keyword of epic text `text`: the first word after `**Status:**`, null when the line is missing or names another. */
export function epicStatus(text: string): EpicStatus | null {
  const m = /^\*\*Status:\*\*\s*([A-Za-z-]+)/m.exec(text);
  const parsed = epicStatusSchema.safeParse(m?.[1]);
  return parsed.success ? parsed.data : null;
}
