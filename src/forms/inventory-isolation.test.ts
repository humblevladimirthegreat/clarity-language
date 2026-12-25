/**
 * Two inventories in one process: the default and a traded one, run one after the other and interleaved, each give
 * what they give alone, at the parser, the reader, the realizer and the solver. A value derived from an inventory is
 * kept per inventory (`perInventory`) or per tables object; a cache keyed by anything else would leak one inventory's
 * value into the other's run, which these orders show.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { formatReadings } from "../interpret/cli.js";
import { formatProbe, runProbeCase, type ProbeCase } from "../interpret/probe.js";
import { readText } from "../interpret/read.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ConstructionError } from "../parse/enforce.js";
import { parse, tryParse } from "../parse/index.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { parseWithTables } from "../parse/parse-core.js";
import type { ParseResult } from "../parse/types.js";
import { project } from "../realize/meaning.js";
import { warmRealizer } from "./lean-test-tables.js";
import { isPhrase, readTurn } from "../round-trip/corpus.js";
import { realizeViews } from "../round-trip/round-trip.js";
import { cycleOf, tradedMembers } from "./drill-sets.js";
import { drillContext, tradedTables } from "./drill.js";
import { memberText } from "./set-jobs.js";
import { written } from "./test-spelling.js";

// The sentence parser and the default gloss index, once per shard: setup, not this file's time.
before(warmRealizer);

const STAGES = ["parse", "read", "realize", "solve"] as const;
type Stage = (typeof STAGES)[number];
type Values = Record<Stage, string>;

/** A throw as the drill records it: a rejection's id, or the first line of the message. */
function thrown(error: unknown): string {
  if (error instanceof ConstructionError) return `reject ${error.rejection}`;
  return `error ${(error instanceof Error ? error.message : String(error)).split("\n")[0]}`;
}

/** A parse as the drill records it: its morph gloss. */
function glossOf(text: string, tables: ClassifyTables, parsed: () => ParseResult): string {
  try {
    return `accept ${morphGlossLine(text, tables, { strict: true, parsed: parsed() })}`;
  } catch (error) { // fallback: reported: a rejection is the parse value compared
    return thrown(error);
  }
}

/** The synchronous engines' value of `text` under `tables`, as `src/forms/drill.ts` calls and formats them. */
function syncValue(stage: Exclude<Stage, "solve">, text: string, tables: ClassifyTables): string {
  try {
    if (stage === "parse") return glossOf(text, tables, () => parseWithTables(text, tables));
    if (stage === "read") return formatReadings(readText(text, tables)).join("\n");
    const out = realizeViews(project(readTurn(text, tables), tables), tables, isPhrase(text));
    return "gap" in out ? `gap ${out.gap.kind} ${out.gap.key}` : `realized ${out.ageben} = ${out.gloss}`;
  } catch (error) { // fallback: reported: an engine's throw is the value compared
    return thrown(error);
  }
}

/** The solver's value of `text` under `tables`, as the drill formats it. */
async function solveValue(text: string, tables: ClassifyTables): Promise<string> {
  const probe: ProbeCase = { label: "", line: 1, turns: [{ speaker: "speaker", at: 0, text, line: 1 }], questions: [] };
  return formatProbe(await runProbeCase(probe, tables, {}), 0).slice(1).join("\n");
}

async function values(text: string, tables: ClassifyTables): Promise<Values> {
  return {
    parse: syncValue("parse", text, tables),
    read: syncValue("read", text, tables),
    realize: syncValue("realize", text, tables),
    solve: await solveValue(text, tables),
  };
}

/** Each traded set, its texts as `written` reads them, and the stages at which the traded inventory reads them otherwise than the default. */
const CASES = [
  // An act-word set: `yel` and `yal` trade jobs, so the question reads as a statement.
  { set: "closed.turn", texts: ["yel zazozon vowurol.", "yal zazozon vowurol."], differ: ["parse", "realize", "solve"] },
  // An overlay set: its senses trade, so `thevum` and `thebam` gloss and realize as another evidential (the reader's
  // value of a bar is the same under both).
  { set: "overlay.evidential", texts: ["zazozon thevum zol gelazem.", "zanal thebam zuol gagebem."], differ: ["parse", "realize"] },
  // The role letters /z/ and /d/: every root word is spelled otherwise, and the traded inventory realizes the roots
  // first, so a root form one tables object's gloss index filled and another read would show.
  { set: "form.roleLetter", cycle: [memberText("form.roleLetter", "subject"), memberText("form.roleLetter", "object")], texts: ["zazozon dohahal vayebel."], differ: ["parse", "read", "realize"] },
] as const satisfies readonly { set: string; cycle?: readonly [string, string]; texts: readonly string[]; differ: readonly Stage[] }[];

type Run = { set: string; text: string; traded: ClassifyTables; differ: readonly Stage[] };

/** The two members a case trades, both ways, or the drill's own cycle of its set. */
function caseCycle(c: (typeof CASES)[number], ctx: ReturnType<typeof drillContext>): Map<string, string> {
  if ("cycle" in c) return new Map([c.cycle, [c.cycle[1], c.cycle[0]]]);
  return cycleOf(tradedMembers(ctx.madeOf.get(c.set)!, ctx.held.filter((h) => h.set === c.set)));
}

describe("two inventories in one process", () => {
  let defaults: ClassifyTables;
  const runs: Run[] = [];
  /** Each text's values under each inventory, the first time the process computes them. */
  const first = new Map<string, { default: Values; traded: Values }>();

  before(async () => {
    const ctx = drillContext(CASES.flatMap((c) => c.texts.map((text, i) => ({ kind: "doc" as const, text: written(text), page: "p.md", line: i + 1 }))));
    defaults = ctx.tables;
    for (const c of CASES) {
      const traded = tradedTables(c.set, caseCycle(c, ctx), ctx);
      for (const text of c.texts) runs.push({ set: c.set, text: written(text), traded, differ: c.differ });
    }
    // The act-word set's texts run under the default first, the overlay and role-letter sets' under the traded one first.
    for (const run of runs) {
      const defaultFirst = run.set === "closed.turn";
      const a = await values(run.text, defaultFirst ? defaults : run.traded);
      const b = await values(run.text, defaultFirst ? run.traded : defaults);
      first.set(run.text, defaultFirst ? { default: a, traded: b } : { default: b, traded: a });
    }
  });

  it("reads each text otherwise under the traded inventory, so a leak would show", () => {
    for (const run of runs) {
      const { default: d, traded: t } = first.get(run.text)!;
      const differ = STAGES.filter((stage) => d[stage] !== t[stage]);
      assert.deepEqual(differ, run.differ, `${run.set}: ${run.text}`);
    }
  });

  it("gives the same values run again one after the other, in the other order", async () => {
    for (const run of [...runs].reverse()) {
      const expected = first.get(run.text)!;
      assert.deepEqual(await values(run.text, run.traded), expected.traded, `traded ${run.text}`);
      assert.deepEqual(await values(run.text, defaults), expected.default, `default ${run.text}`);
    }
  });

  it("gives the same values with the inventories interleaved stage by stage", () => {
    for (const stage of ["parse", "read", "realize"] as const) {
      for (const run of runs) {
        const expected = first.get(run.text)!;
        for (let i = 0; i < 2; i++) {
          assert.equal(syncValue(stage, run.text, defaults), expected.default[stage], `${stage} default ${run.text}`);
          assert.equal(syncValue(stage, run.text, run.traded), expected.traded[stage], `${stage} traded ${run.text}`);
        }
      }
    }
  });

  it("gives the same solver values with both inventories' awaits interleaved", async () => {
    const all = await Promise.all(runs.flatMap((run) => [solveValue(run.text, run.traded), solveValue(run.text, defaults)]));
    assert.deepEqual(all, runs.flatMap((run) => [first.get(run.text)!.traded.solve, first.get(run.text)!.default.solve]));
    // In alternation: each started before the other's await, awaited in the order it did not start.
    for (const run of runs) {
      const d = solveValue(run.text, defaults);
      const t = solveValue(run.text, run.traded);
      assert.equal(await t, first.get(run.text)!.traded.solve, `traded ${run.text}`);
      assert.equal(await d, first.get(run.text)!.default.solve, `default ${run.text}`);
    }
  });

  it("parses on the default tables where an entry point is given none, after a traded run", () => {
    assert.equal(loadDefaultTables(), defaults);
    for (const run of runs) {
      syncValue("parse", run.text, run.traded);
      assert.equal(glossOf(run.text, defaults, () => parse(run.text)), first.get(run.text)!.default.parse, run.text);
      assert.equal(glossOf(run.text, defaults, () => tryParse(run.text)!), first.get(run.text)!.default.parse, run.text);
    }
  });
});
