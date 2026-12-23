/**
 * The oracle's sweep (docs/meta/design-search.md): each moved member's new spelling put into every accept witness of
 * each family whose rows name its set (its own family and each family it is a partner in), wherever a member of the set
 * stands, so a candidate is judged where its spelling would go and not only in the sentences the record holds. Each
 * placement is the witness with the moved member's old spelling there, which the oracle respells and judges as it judges
 * a recorded sentence. The sweep runs to a time budget and says how much of it ran.
 */
import { membersByJob } from "../../../src/forms/inventory.js";
import { expandFiles } from "../../../src/grammar/expand.js";
import { familyOf } from "../../../src/grammar/render-reserved.js";
import type { Design } from "./cost.js";
import { familySets, framed, placeIn, PLACES, splitForm, type Frame } from "./form-space.js";

/** One placement: a witness of a row, and that witness with a moved member's old spelling where a member of its set stands. */
export type Placement = { family: string; row: string; witness: string; set: string; from: string; to: string; text: string };

/** A witness word without the punctuation at its edges, as the form space reads it. */
const bare = (word: string): string => word.replace(/^[^a-z]+|[^a-z]+$/g, "");

/** The frame of a role letter: what a word starts with, before its first vowel, whatever follows. */
function frontFrame(witness: string, word: number, letters: readonly string[]): Frame | undefined {
  const core = bare(witness.split(" ")[word]!);
  const member = splitForm(core)?.letter;
  return member && member !== core && letters.includes(member) ? { witness, word, member, place: "word", lead: "", trail: core.slice(member.length) } : undefined;
}

/**
 * Where in a witness a member of `set` stands: each word's first match, in the order of PLACES, longest member first. A
 * role letter stands at none of them, so a word it starts is its frame.
 */
function framesIn(witness: string, set: string, members: readonly string[]): Frame[] {
  const byLength = [...members].sort((a, b) => b.length - a.length);
  const out: Frame[] = [];
  witness.split(" ").forEach((word, i) => {
    if (set === "form.roleLetter") {
      const front = frontFrame(witness, i, members);
      return void (front && out.push(front));
    }
    for (const place of PLACES) {
      for (const member of byLength) {
        const at = placeIn(bare(word), member, place);
        if (at) return void out.push({ witness, word: i, member, place, ...at });
      }
    }
  });
  return out;
}

/**
 * The sweep's placements, in file and row order: for each moved set, each accept witness of an allowed row in a family
 * whose rows name the set, at each word a member of the set stands in, with each moved member's old spelling there. A
 * moved set is any the inventory holds, the `form.*` parts a searched set's trade takes along included.
 * Each text once.
 */
export function sweepPlacements(design: Design, moves: ReadonlyMap<string, ReadonlyMap<string, string>>): Placement[] {
  const families = familySets(design, new Set(Object.keys(design.inventory.sets)));
  const out: Placement[] = [];
  const seen = new Set<string>();
  for (const [set, setMoves] of moves) {
    const members = Object.values(membersByJob(design.inventory, set));
    const named = new Set([...families].filter(([, sets]) => sets.includes(set)).map(([family]) => family));
    for (const file of expandFiles(design.files)) {
      const family = familyOf(file);
      if (!named.has(family)) continue;
      for (const row of file.constructions ?? []) {
        if (row.status !== "allowed") continue;
        for (const accept of row.accept ?? []) {
          const witness = typeof accept === "string" ? accept : accept.text;
          for (const frame of framesIn(witness, set, members)) {
            for (const [from, to] of setMoves) {
              const text = framed(frame, from);
              if (seen.has(`${set} ${text}`)) continue;
              seen.add(`${set} ${text}`);
              out.push({ family, row: row.id, witness, set, from, to, text });
            }
          }
        }
      }
    }
  }
  return out;
}

/** A sweep's run: how many placements there were, how many ran within the budget, its seconds, and each result. */
export type SweepRun<T> = { total: number; ran: number; seconds: number; budget: number; results: { placement: Placement; result: T }[] };

/** Judges the placements in order until the budget (seconds) is spent; a placement started is finished. */
export async function runSweep<T>(placements: readonly Placement[], judge: (placement: Placement) => Promise<T>, budget: number, now: () => number = () => performance.now()): Promise<SweepRun<T>> {
  const start = now();
  const results: SweepRun<T>["results"] = [];
  for (const placement of placements) {
    if ((now() - start) / 1000 >= budget) break;
    results.push({ placement, result: await judge(placement) });
  }
  return { total: placements.length, ran: results.length, seconds: (now() - start) / 1000, budget, results };
}

/** The sweep's line: how much of it ran, so a cut-short sweep never reads as a full one. */
export function sweepLine(run: Pick<SweepRun<unknown>, "total" | "ran" | "seconds" | "budget">): string {
  const share = run.total === 0 ? 100 : Math.floor((run.ran / run.total) * 100);
  const time = `${run.seconds.toFixed(1)} s of a ${run.budget} s budget`;
  if (run.ran === run.total) return `sweep: all ${run.total} placements ran (100%), ${time}`;
  return `sweep: cut short: ${run.ran} of ${run.total} placements ran (${share}%), ${time}`;
}
