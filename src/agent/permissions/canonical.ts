/**
 * The canonical text (docs/meta/agent-permissions.md#canonical-text): the whole state as one text, one in-force say
 * record per line in the solver fixture's line format (`Speaker: text`), the text written by the realizer from the
 * record's meaning view, so two spellings of one record print as one. Lines go by ending (rules, a person, nobody),
 * then speaker, then text. The text holds which records are in force; which one holds on an act is the check's.
 */
import { inForce } from "../../interpret/in-force.js";
import type { Turn } from "../../interpret/log.js";
import type { ClassifyTables } from "../../parse/classify.js";
import { project, type MeaningReading } from "../../realize/meaning.js";
import { realize } from "../../realize/realize.js";
import { readTurns } from "./check.js";
import { ENDING } from "../../grammar/jobs.generated.js";

/** The say word's endings in the text's order: the rules, a person, nobody. */
const ENDING_ORDER: string[] = [ENDING.concrete, ENDING.abstract, ENDING.resume];

/** A call rides on a say record: it names who is addressed, not the act (docs/meta/agent-permissions.md#canonical-text). */
const RIDERS = { frame: (f: { family: string }) => f.family === "call" };

/**
 * The view without its calls, unless the claim says *you*, which the call names: a line keeps a call only where the
 * record needs it, so a call the log carries onto a later turn does not print.
 */
function withoutCalls(view: MeaningReading): MeaningReading {
  if (Object.values(view.claim.roles).some((t) => t?.kind === "listener")) return view;
  const kept = view.frames.flatMap((f, i) => (f.family === "call" ? [] : [i]));
  if (kept.length === view.frames.length) return view;
  const at = (i: number): number => kept.indexOf(i);
  const out: MeaningReading = {
    ...view,
    frames: kept.map((i) => view.frames[i]!),
    order: view.order.filter((o) => at(o.over) >= 0 && at(o.under) >= 0).map((o) => ({ ...o, over: at(o.over), under: at(o.under) })),
    unordered: view.unordered.filter(([a, b]) => at(a) >= 0 && at(b) >= 0).map(([a, b]) => [at(a), at(b)]),
  };
  if (view.termOrder) out.termOrder = view.termOrder.filter((t) => at(t.over) >= 0).map((t) => ({ ...t, over: at(t.over) }));
  return out;
}

type Line = { ending: number; speaker: string; text: string; gap?: string };

const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** The state of the log's turns as its canonical text, one line per in-force say record, ending in a newline when not empty. */
export function canonicalText(turns: readonly Turn[], options: { tables: ClassifyTables }): string {
  const { tables } = options;
  const { log } = readTurns(turns, tables);
  const lines: Line[] = [];
  for (const reading of inForce(log, (r) => r.frames.some((f) => f.family === "say"), { riders: RIDERS })) {
    const entry = log.entries.find((e) => e.readings.includes(reading));
    if (!entry) throw new Error(`no turn of the log holds the reading ${reading.id}`);
    const say = reading.frames.find((f) => f.family === "say")!;
    const ending = ENDING_ORDER.indexOf(say.values["ending"]!);
    if (ending < 0) throw new Error(`the say word of ${reading.id} has the ending ${say.values["ending"]}`);
    const out = realize(withoutCalls(project([reading], tables)[0]!), tables);
    lines.push("gap" in out ? { ending, speaker: entry.speaker, text: entry.text, gap: out.gap.key } : { ending, speaker: entry.speaker, text: out.ageben });
  }
  lines.sort((a, b) => a.ending - b.ending || compare(a.speaker, b.speaker) || compare(a.text, b.text));
  return lines.map((l) => `${l.gap ? `# gap ${l.gap}\n` : ""}${l.speaker}: ${l.text}\n`).join("");
}
