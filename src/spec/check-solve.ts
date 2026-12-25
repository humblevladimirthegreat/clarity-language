/**
 * The checks the solver answers (ageben-spec.md#checks): `clash`, `tension` and `left`. Each is a solver job on the
 * spec's log, read back as findings: `clashes` and `giveUp` for what cannot all hold, `sayStands` on each reading with a
 * say word for which say word holds (docs/meta/solver.md#holders-and-say-words, row 6; docs/meta/solver-jobs.md). No
 * check ranks say words or reads a say frame's values: the verdict, the test and the entries are `sayStands`'s.
 */
import type { SayEntry, SayStanding, SayTest } from "../interpret/solve-say.js";
import { sayStands } from "../interpret/solve-say.js";
import { clashes, giveUp, type ClashResult } from "../interpret/solve.js";
import type { LeftOut } from "../interpret/translate-types.js";
import type { Reading } from "../interpret/types.js";
import { sentenceOf } from "./file.js";
import type { Check, Finding, SpecFile } from "./types.js";

/** One spec's `clashes` result, run once for `clash` and `left`. */
const clashRuns = new WeakMap<SpecFile, Promise<ClashResult>>();
const clashesOf = (spec: SpecFile): Promise<ClashResult> => {
  let run = clashRuns.get(spec);
  if (!run) clashRuns.set(spec, (run = clashes(spec.log, { lexicon: spec.tables })));
  return run;
};

/** Each reading with a say frame, with what `sayStands` gives on it as the act. */
type Standing = { reading: Reading; standing: SayStanding };

/** One spec's standings, run once for `clash` and `tension`. */
const standingRuns = new WeakMap<SpecFile, Promise<Standing[]>>();
const standingsOf = (spec: SpecFile): Promise<Standing[]> => {
  let run = standingRuns.get(spec);
  if (!run) {
    const withSay = spec.log.readings.filter((r) => r.frames.some((f) => f.family === "say"));
    run = Promise.all(withSay.map(async (reading) => ({ reading, standing: await sayStands(spec.log, reading, { lexicon: spec.tables }) })));
    standingRuns.set(spec, run);
  }
  return run;
};

/** The sentence ids behind reading ids, in file order, without repeats. */
function idsOf(spec: SpecFile, readings: readonly string[]): string[] {
  const sentences = new Set(readings.map((r) => sentenceOf(spec, r)).filter((s) => s !== undefined));
  return [...sentences].sort((a, b) => a.turn - b.turn).map((s) => s.id);
}

const idOf = (spec: SpecFile, reading: string): string => sentenceOf(spec, reading)?.id ?? reading;

/** The solver's English with each reading id it names spelled as its sentence id. */
function inSentenceIds(spec: SpecFile, english: string, readings: readonly string[]): string {
  const ids = [...new Set(readings)].sort((a, b) => b.length - a.length);
  if (!ids.length) return english;
  const pattern = new RegExp(`(${ids.map((id) => id.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|")})(?![\\d])`, "g");
  return english.replace(pattern, (id) => idOf(spec, id));
}

const refusedNote = (check: Finding["check"], job: string, why: string, ids: string[] = []): Finding => ({
  check,
  level: "note",
  ids,
  message: `The solver refused the \`${job}\` job: ${why}`,
});

/** What a say word says, from its entry's answer. */
const SAYS: Record<SayEntry["answer"], string> = { open: "allows", close: "forbids", back: "requires", front: "leaves it to them" };

const said = (spec: SpecFile, entry: SayEntry): string => `${idOf(spec, entry.reading)} (${SAYS[entry.answer]})`;

/** Why the test set a say word aside (permission-consent.md#say-precedence). */
const TESTS: Record<SayTest, string> = {
  withdrawn: "a later say word withdrew it",
  ban: "a ban beats a permission",
  "rule-over-person": "the rules beat a person",
  "stated-over-tacit": "a stated say word beats a tacit one",
};

/** Standings of one act given once: two readings on the same act get the same say words. */
function distinct(standings: Standing[]): Standing[] {
  const seen = new Set<string>();
  return standings.filter(({ standing }) => {
    const key = JSON.stringify([standing.fitting.map((e) => e.reading), standing.holds.map((e) => e.reading), standing.verdict]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * `clash` (fail): each clash of the log, naming every sentence behind it, with the smallest set to give up as a note;
 * each act whose say words disagree with no test to order them (`sayStands` gives `unsettled`); and, as a note, each act
 * the solver cannot ask about (`beyond`, as a universal's own act), whose say words it never ranked.
 */
export const clash: Check = async (spec) => {
  const out: Finding[] = [];
  const result = await clashesOf(spec);
  if (result.refused) out.push(refusedNote("clash", "clashes", result.refused));
  for (const c of result.clashes) out.push({ check: "clash", level: "fail", ids: idsOf(spec, c.readings), message: inSentenceIds(spec, c.english, c.readings) });
  if (result.clashes.length) {
    const given = await giveUp(spec.log);
    if (given.refused) out.push(refusedNote("clash", "giveUp", given.refused));
    else if (given.giveUp.length) {
      const english = given.english ?? `Giving up ${given.giveUp.join(", ")} resolves every clash.`;
      out.push({ check: "clash", level: "note", ids: idsOf(spec, given.giveUp), message: inSentenceIds(spec, english, given.giveUp) });
    }
  }
  for (const { reading, standing } of distinct(await standingsOf(spec))) {
    if (standing.refused) out.push(refusedNote("clash", "sayStands", standing.refused, idsOf(spec, [reading.id])));
    else if (standing.verdict === "beyond") {
      const what = standing.left.length ? `it leaves ${standing.left.map((l) => `\`${l.construction}\``).join(", ")}` : "it is NOTIONAL with no supposition";
      out.push({ check: "clash", level: "note", ids: idsOf(spec, [reading.id]), message: `The solver cannot rank the say words on this act: ${what}.` });
    } else if (standing.verdict === "unsettled") {
      out.push({
        check: "clash",
        level: "fail",
        ids: idsOf(spec, standing.readings),
        message: `No test orders the say words on one act: ${standing.holds.map((e) => said(spec, e)).join(", ")}.`,
      });
    }
  }
  return out;
};

/**
 * `tension` (warn): an act where a say word holds and another was set aside, withdrawn or with another answer, naming
 * the say word that holds and the test that set the other aside.
 */
export const tension: Check = async (spec) => {
  const out: Finding[] = [];
  for (const { standing } of distinct(await standingsOf(spec))) {
    if (standing.refused || !standing.holds.length) continue;
    const answers = new Set(standing.holds.map((h) => h.answer));
    const withdrawn = new Set(standing.withdrawn.map((w) => w.entry.reading));
    const aside = standing.fitting.filter((e) => withdrawn.has(e.reading) || (!standing.holds.includes(e) && !answers.has(e.answer)));
    if (!aside.length) continue;
    const test = standing.test ? `, by the test \`${standing.test}\`: ${TESTS[standing.test]}` : "";
    out.push({
      check: "tension",
      level: "warn",
      ids: idsOf(spec, [...standing.holds, ...aside].map((e) => e.reading).concat(standing.withdrawn.map((w) => w.by))),
      message: `${standing.holds.map((e) => said(spec, e)).join(", ")} ${standing.holds.length > 1 ? "hold" : "holds"} over ${aside.map((e) => said(spec, e)).join(", ")}${test}.`,
    });
  }
  return out;
};

/** Why the solver left a reading out, in words. */
function leftWhy(left: LeftOut): string {
  const what = `\`${left.construction}\`${left.key && left.key !== left.construction ? ` (\`${left.key}\`)` : ""}`;
  if (left.reason === "noRow") return `the solver has no row for ${what}`;
  if (left.reason === "unused") return `the rows for ${what} leave ${(left.unused ?? []).map((u) => `\`${u}\``).join(", ") || "a part"} unused`;
  if (left.reason === "fragment") return "it is a fragment, not a claim";
  if (left.reason === "dropped") return `the program does not hold ${(left.unused ?? []).map((u) => `\`${u}\``).join(", ")}`;
  return `${what}: ${left.reason}`;
}

/** `left` (note): each reading the solver leaves out, so the checks above cannot tell what it adds. */
export const left: Check = async (spec) => {
  const seen = new Set<string>();
  return (await clashesOf(spec)).left.flatMap((l): Finding[] => {
    const key = JSON.stringify([l.reading, l.construction, l.key, l.reason, l.unused]);
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ check: "left", level: "note", ids: idsOf(spec, [l.reading]), message: `Cannot tell what ${idOf(spec, l.reading)} adds: ${leftWhy(l)}.` }];
  });
};
