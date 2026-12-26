/**
 * A run's episodic log (docs/meta/knowledge-store.md#runs): what the run wanted, the entries it used and what it saw,
 * as the lines of an entry file. Browser-safe: no Node APIs.
 */
import { span } from "../agent/permissions/act.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { ask } from "../interpret/ask.js";
import { buildLog, readQuestion, type Log } from "../interpret/log.js";
import { allReadings, readText } from "../interpret/read.js";
import { positive } from "../interpret/solve-questions.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { bareClaim, turnsThat } from "./claims.js";
import { parseEntries } from "./entries.js";
import { pathStanding } from "./entry-type.js";
import type { Hash } from "./hash.js";
import { PackError } from "./pack.js";
import { spellGloss } from "./spell.js";

/** What a run's log says of the store: the hash of each entry and tool it used, once each, and whether it reached its goal. */
export type Run = { uses: ReadonlySet<Hash>; reached: boolean };

/** Who says a run's log: *I* in it is the agent that ran. */
const AGENT = "agent";

const WANT = "overlay:want:stance";

/** *What do I use?* */
const USES = "y-question | z-speaker | d-wh | v-have-in-use";

/** The gloss line that says a run used the entry, or the tool, with this hash: *I use «hash»*. */
export const usedGloss = (hash: Hash): string => `z-speaker | ${span(ROLE.object, hash)} | v-have-in-use`;

const isHash = (payload: string): boolean => /^\d+\.[0-9a-f]{64}$/.test(payload);

/** The log of a run's lines, one turn for each, read alone as a pack's entries are. Throws a {@link PackError} with every line that does not read. */
function logOf(text: string, tables: ClassifyTables): Log {
  const { entries, problems } = parseEntries("the run's log", text);
  const log = buildLog([], tables, { window: 0 });
  for (const [at, { id, gloss }] of entries.entries()) {
    const spelled = spellGloss(gloss, tables);
    if ("why" in spelled) {
      problems.push(`${id}: ${spelled.why}`);
      continue;
    }
    // Its place starts its reading ids, which must differ: a log may write one id twice.
    const own = buildLog([{ speaker: AGENT, at, text: spelled.text }], tables, { window: 0, text: `run.${at}` });
    problems.push(...own.rejected.map(({ error }) => `${id}: ${error.split("\n")[0]}`));
    problems.push(...allReadings(own.readings).flatMap((r) => r.unread.map((u) => `${id}: the reader could not place ${u.construction}`)));
    log.entries.push(...own.entries);
    log.readings.push(...own.readings);
  }
  if (problems.length) throw new PackError(problems);
  return log;
}

/** Whether a sentence says that its speaker wants something, and nothing more: not what a source says, asks or doubts. */
function isGoal(reading: Reading): boolean {
  const frames = reading.frames.filter((f) => f.family !== "binder");
  return frames.length === 1 && frames[0]!.key === WANT;
}

/** Whether a gloss is a goal line, alone. */
export function saysGoal(gloss: string, tables: ClassifyTables): boolean {
  const spelled = spellGloss(gloss, tables);
  const readings = "text" in spelled ? readText(spelled.text, tables) : [];
  return readings.length === 1 && isGoal(readings[0]!);
}

/** Read a run's log. The run reached its goal when a later line states each thing it wanted, in the words it wanted it in. */
export function readRun(text: string, tables: ClassifyTables): Run {
  const log = logOf(text, tables);
  const spelled = spellGloss(USES, tables);
  if ("why" in spelled) throw new Error(`the question about what a run used does not spell: ${spelled.why}`);
  const used = ask(readQuestion(log, spelled.text, tables)[0]!, log, { lexicon: tables }).filter((m) => pathStanding(m.path).commitment === "yes");
  const uses = new Set(used.flatMap((m) => m.binding.blanks.flatMap(({ term }) => (term.kind === "literal" && isHash(term.payload) ? [term.payload] : []))));
  const goals = log.entries.flatMap((e) => e.readings.filter(isGoal).map((goal) => ({ goal, at: e.at })));
  const stated = ({ goal, at }: { goal: Reading; at: number }): boolean =>
    turnsThat(bareClaim(goal), log, positive(goal.claim).negated ? "denial" : "yes", tables, { widen: false }).some((turn) => turn > at);
  return { uses, reached: goals.length > 0 && goals.every(stated) };
}
