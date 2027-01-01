/**
 * Two realizer rules that land with the reader value they read: the written `yal` that ends a carried frame (acts.ts,
 * `values.endsCarry`) and the denial a sentence-initial `xun` says (lists.ts, `values.from` = `linker`).
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { formOfJob, movedFormInventory } from "../forms/inventory.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Ending } from "../parse/types.js";
import { readTurn } from "../round-trip/corpus.js";
import { actOrder, isStatementAct } from "./acts.js";
import { project, type MeaningFrame } from "./meaning.js";
import { realizeTurn } from "./realize-turn.js";
import { warmRealizer } from "../forms/lean-test-tables.js";
import { Spelling } from "../forms/spelling.js";
import { ab } from "../ageben-marks.js";

// The sentence parser and the default gloss index, once per shard: setup, not the first test's time.
before(warmRealizer);

const tables = loadDefaultTables();

/** Each reading of a text realized in turn: its spelling, or its gap's kind. */
function realized(text: string): string[] {
  return realizeTurn(project(readTurn(text, tables), tables), tables).map((out) => ("ageben" in out ? out.ageben : `gap:${out.gap.kind}`));
}

describe(ab("acts.ts: a written yal that ends a carried frame", "yal"), () => {
  it(ab("keeps yal that ends the channel, before a stacked act word too, and leaves out a lone yal that ends nothing", "yal"), () => {
    const cases: [string, string[]][] = [
      // evidentiality.md#carry-forward
      [ab("zalazun thebam vudurul. yal zalazun vezuvel."), [ab("zalazun thebam vudurul."), ab("yal zalazun vezuvel.")]],
      [ab("zalazun thebam vudurul. yal yel zar vegemal."), [ab("zalazun thebam vudurul."), ab("yal yel zar vegemal.")]],
      // speech-moves.md#speech-act-beginner
      [ab("yal zalazun vezuvel."), [ab("zalazun vezuvel.")]],
    ];
    for (const [text, out] of cases) assert.deepEqual(realized(text), out, text);
  });

  it("keeps the statement act before a lone bare citation, which with no act word is a greeting (word-endings.md#greeting)", () => {
    const cases: [string, string[]][] = [
      [ab("zalazun veruvol. yal alazun."), [ab("zalazun veruvol."), ab("yal alazun.")]],
      [ab("zalazun veruvol. yal. uwen."), [ab("zalazun veruvol."), ab("yal uwen.")]],
      [ab("zalazun veruvol. alazun."), [ab("zalazun veruvol."), ab("alazun.")]],
    ];
    for (const [text, out] of cases) assert.deepEqual(realized(text), out, text);
  });
});

describe("acts.ts: an act word's body order and the statement act, by the act word's job", () => {
  /** The texts these tests realize under the traded inventory. */
  const TEXTS = [ab("yel zazozon vabuvul dubogal."), ab("yol vabuvul dubogal."), ab("yul zalazun vezuvel."), ab("yal zalazun vezuvel.")];
  let swapped: ClassifyTables | undefined;
  /** The default tables with `closed.turn`'s question and command trading spellings, and its statement and prohibition. */
  const traded = (): ClassifyTables => {
    if (swapped) return swapped;
    const moves = new Map<Spelling, Spelling>();
    for (const [a, b] of [["question", "command"], ["statement", "prohibition"]] as const) {
      const [x, y] = [formOfJob(tables.inventory, "closed.turn", a), formOfJob(tables.inventory, "closed.turn", b)];
      moves.set(x, y).set(y, x);
    }
    return (swapped = { ...tables, inventory: movedFormInventory(tables.inventory, "closed.turn", moves, "question and command, statement and prohibition traded") });
  };
  /** The act frame the reader records for an act word: its code, as its series' job and its ending's. */
  const act = (series: string, ending: Ending): MeaningFrame => ({ family: "force", key: "edge:force", values: { series, ending } });
  /** Each reading of a text, read and realized under `under`. */
  const realizedUnder = (text: string, under: ClassifyTables): string[] =>
    realizeTurn(project(readTurn(text, under), under), under).map((out) => ("ageben" in out ? out.ageben : `gap:${out.gap.kind}`));

  it("reads the order off the job the act word's code names", () => {
    assert.equal(actOrder([act("rankMore", ENDING.concrete)], tables), "command");
    assert.equal(actOrder([act("orExactlyOne", ENDING.concrete)], tables), "question");
  });

  it("orders the body by the job the tables' inventory gives the written word, and spells it so", () => {
    // `yel` spells the command: the realizer writes a command's order and the word as written.
    assert.deepEqual(realizedUnder(TEXTS[0]!, traded()), [ab("yel vabuvul zazozon dubogal.")]);
    assert.deepEqual(realizedUnder(TEXTS[1]!, traded()), [ab("yol dubogal vabuvul.")]);
  });

  it("tells the statement act by its job, under a traded inventory too", () => {
    assert.ok(isStatementAct(act("and", ENDING.concrete), tables));
    assert.ok(!isStatementAct(act("not", ENDING.concrete), tables));
    // `yul` spells the statement, which a turn leaves out; `yal`, the prohibition, stays.
    assert.deepEqual(realizedUnder(TEXTS[2]!, traded()), [ab("zalazun vezuvel.")]);
    assert.deepEqual(realizedUnder(TEXTS[3]!, traded()), [ab("yal zalazun vezuvel.")]);
  });
});

describe(ab("lists.ts: the denial xun says", "xun"), () => {
  it(ab("writes no vul after a sentence-initial xun, and vul after an in-sentence xun, read as xan", "vul", "xun", "xan"), () => {
    const cases: [string, string[]][] = [
      // sentence-linkers.md#continue-x
      [ab("zazozon vehohel. xun zazozor vowurol."), [ab("zazozon vehohel."), ab("xun zazozor vowurol.")]],
      // clause-sequence.md#clause-sequence
      [ab("zazozon vehohel xun zazozor vowurol."), [ab("zazozon vehohel xan zazozor vowurol vul.")]],
    ];
    for (const [text, out] of cases) assert.deepEqual(realized(text), out, text);
  });
});

describe("body-stand-in.ts: the open stand-in's /ɡ/ word", () => {
  it("writes the unpicked marker right after the stand-in word (stand-in-vowels.md#stand-in)", () => {
    assert.deepEqual(realized(ab("zazozon vezuyol darm gohevem zalazun vehohel.")), [ab("zazozon vezuyol darm gohevem zalazun vehohel.")]);
    assert.deepEqual(realized(ab("zazozon vezuyol glohevem darm zalazun vehohel.")), [ab("zazozon vezuyol darm gohevem zalazun vehohel.")]);
    assert.deepEqual(realized(ab("zazozon vezuyol darm zalazun vehohel.")), [ab("zazozon vezuyol darm zalazun vehohel.")]);
  });
});
