// The two senses of a root (sense.ts): a verb or an event on `-m` is another act than on `-l`.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { clashes } from "./solve.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (text: string) => buildLog([{ speaker: "a", at: 0, text }], tables);
const answers = async (cases: readonly (readonly [string, string, string])[]): Promise<void> => {
  const got = [];
  for (const [said, asked] of cases) got.push([said, asked, (await follows(logOf(said), readText(asked, tables)[0]!, { lexicon: tables })).verdict]);
  assert.deepEqual(got, cases);
};

describe("the ending picks the sense of a verb (predication.md#in-progress)", () => {
  it("struggles does not say fights, nor the other way round, for every root with two senses", async () => {
    await answers([
      ["zazozon vuvuvum.", "zazozon vuvuvul.", "unknown"],
      ["zazozon vuvuvul.", "zazozon vuvuvum.", "unknown"],
      ["zazozon vadurom.", "zazozon vadurol.", "unknown"],
      ["zazozon vadurol.", "zazozon vadurom.", "unknown"],
      ["zazozon voyobam.", "zazozon voyobal.", "unknown"],
      ["zazozon voyobal.", "zazozon voyobam.", "unknown"],
      ["zazozon zalazun zal vuvuvum.", "zalazun vuvuvul.", "unknown"],
      ["zual vuvuvum.", "zazozon vuvuvul.", "unknown"],
    ]);
  });

  it("a denial of one leaves the other open, and the two never clash", async () => {
    await answers([["zazozon vuvuvum vul.", "zazozon vuvuvul.", "unknown"]]);
    assert.deepEqual((await clashes(logOf("zazozon vuvuvum. zazozon vuvuvul vul."), { lexicon: tables })).clashes, []);
  });

  it("a closed list of one sense shuts out the other, as any other act", async () => {
    await answers([
      ["zazozon vuvuvum val.", "zazozon vuvuvul.", "no"],
      ["zazozon vuvuvum val.", "zazozon vuvuvum.", "yes"],
      ["zazozon vuvuvul vuvuvum val.", "zazozon vuvuvul.", "yes"],
      ["zazozon vowurol val.", "zazozon vozuyel.", "no"],
    ]);
  });

  it("is struggling gives struggles alone", async () => {
    await answers([
      ["zazozon guvuvum.", "zazozon vuvuvul.", "unknown"],
      ["zazozon guvuvum.", "zazozon vuvuvum.", "yes"],
      ["zazozon guvuvum.", "zazozon guvuvul.", "unknown"],
    ]);
  });

  it("a resume has the sense of the word it resumes (resume-sense.md#resume-sense)", async () => {
    await answers([
      ["zazozon vuvuvum. zalazun vuvuvur.", "zalazun vuvuvul.", "unknown"],
      ["zazozon vuvuvum. zalazun vuvuvur.", "zalazun vuvuvum.", "yes"],
      ["zazozon guvuvum. zalazun guvuvur.", "zalazun vuvuvum.", "yes"],
      ["zazozon guvuvum. zalazun guvuvur.", "zalazun vuvuvul.", "unknown"],
      ["zazozon guvuvum. zalazun dodozel guvuvur vayebel.", "zalazun dodozel guvuvum vayebel.", "yes"],
      ["zazozon guvuvum. zalazun dodozel guvuvur vayebel.", "zalazun dodozel guvuvul vayebel.", "unknown"],
    ]);
  });

  it("the abstract sense of a root is named `R_m`, also in a role word's event", () => {
    const acts = (text: string) => [...translate(logOf(text), { lexicon: tables }).program.matchAll(/^holds\(([a-z_]+)\(z.*:- on/gm)].map((m) => m[1]);
    assert.deepEqual(acts("zazozon vuvuvum. zazozon vuvuvul. zazozon vuvuvuthum."), ["uvuvu_m", "uvuvu"]);
  });
});
