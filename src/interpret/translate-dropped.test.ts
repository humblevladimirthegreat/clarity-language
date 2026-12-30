/** The parts a written reading's program does not hold, reported beside it (docs/meta/solver.md#dropped-parts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
/** The parts reported dropped, every reading being in the program. */
const dropped = (text: string): string[] => {
  const t = tr(text);
  assert.deepEqual([t.readings, t.left.filter((l) => l.reason !== "dropped")], [["t:0.0"], []], text);
  return t.left.flatMap((l) => l.unused ?? []);
};
const ask = (text: string, question: string) => follows(logOf(text), readText(question, tables)[0]!, { lexicon: tables });

describe("translate: a part the program does not hold is reported, and its reading stays", () => {
  it("names each dropped part by its words", () => {
    const cases: [string, string[]][] = [
      // A detail of a name, a call or a landmark, and a landmark or a degree on a thing's own word.
      ["zalazun gaham blazahol vowurol.", ['detail overlay:of_relation:adjective "gaham blazahol"']],
      ["yalazun guzemel.", ['detail slot:adj "guzemel"']],
      ["zodozel om blazozon gelazem vezuvel.", ['detail slot:adj "gelazem"']],
      ["zazozon venumuthel blalazun.", ['detail slot:hosted "blalazun"']],
      ["zededel wegeron gabedul.", ['detail slot:nextDescriber "wegeron"']],
      // How far a cause goes: the cause and what it brought about stay claimed.
      ["zahelan vudurul wuhuram thahum blerulal.", ['detail slot:nextDescriber "wuhuram"']],
      // A stage on a name's adjective: the quality is written, and *already* is not.
      ["zazozon dahelan wawum guzemel vayebel.", ['frame overlay:phasal:nextDescriber "wawum"']],
      // A number that counts nothing, and a set's kind written as its root alone.
      ["zodozel growal vowurol.", ['detail lexReading:number "growal"']],
      ["zual gaham blanaham vowurol.", ['detail overlay:of_relation:adjective "gaham blanaham"']],
      // A list no row reads the members of, its hook's landmark with it.
      ["zazozon dam vayebel.", ['list joinSeries:and "dam"']],
      ["zazozon zexal blohahal vowurol.", ['list joinSeries:and "zazozon zexal blohahal"']],
      ["zalazun hedam bledavol blezahol bal vehohel.", ['list joinSeries:and "bledavol blezahol bal"']],
      // A denial with no items denies no member, so nothing of the claim is written.
      ["zazozon dur vayebel.", ['claim joinSeries:not "zazozon dur vayebel"']],
      // A join whose job the rows read as another's.
      ["zazozon zalazun zom gamahum.", ['join joinSeries:rankMore "zom"']],
    ];
    for (const [text, parts] of cases) assert.deepEqual(dropped(text), parts, text);
  });

  it("reports nothing of a part a row writes by its own path, nor of a word the claim is the same without", () => {
    for (const text of [
      "zazozon gelazem vowurol.",
      "zazozon dogozelx grazal oel grawal vayebel.",
      "zazozon thevum blazurom grubal vowurol.",
      "zazozon vozuyel herom blarl zalazun vowurol.",
      "zerulal gebem gahum blugalal.",
      "zual gwedanam blayan vezuvel.",
      "zexual blohahal vezuvel.",
      "zazozon vowurol wruwul hual.",
      "zazozon zalazun zol gamahum.",
      "vowurol veruvol val vul.",
      "zazozon dal vayebel.",
      "zazedal gerulol gamezem gul gelazem gal.",
      "zazedal gerulol gamezem gul gelazem gel.",
      "zahelan wohevem thomam vagamul.",
      "glegol z[odoze] gamezem.",
    ])
      assert.deepEqual(dropped(text), [], text);
  });

  it("changes no answer: the rest of the sentence answers, and a question with a dropped part is asked", async () => {
    const said = await ask("zalazun gaham blazahol vowurol.", "zalazun vowurol.");
    assert.deepEqual([said.verdict, said.left.map((l) => l.reason)], ["yes", ["dropped"]]);
    // Not `beyond`, as a question left out whole is: the matcher finds no claim that says as much.
    const asked = await ask("zalazun vowurol.", "zalazun gaham blazahol vowurol.");
    assert.deepEqual([asked.verdict, asked.left.map((l) => [l.reading, l.reason])], ["unknown", [["?t:0.0", "dropped"]]]);
  });

  it("leaves out a reading whose opening or point-back hook is graded, and names the word: no page says what the graded hook claims (in-clause-hooks.md#hook-w)", async () => {
    const left = (...texts: string[]): string[] => tr(...texts).left.flatMap((l) => (l.reason === "unused" ? (l.unused ?? []) : []));
    assert.deepEqual(left("zazozon vowurol el blohahal.", "zogozel vezuvel wal ar."), ['grade lexReading:restrictor:nextDescriber "wal"']);
    assert.deepEqual(left("zazozon vowurol.", "wur al wamezem er zalazun vowurol."), ['grade lexReading:restrictor:nextDescriber "wur"', 'grade slot:nextDescriber "wamezem"']);
    // *Never there* is no *there*: the plain hook answers, the graded one does not.
    const sleeps = async (hook: string): Promise<string> => (await follows(logOf("zazozon vowurol el blohahal.", `zogozel vezuvel ${hook}.`), readText("zogozel vezuvel.", tables)[0]!, { lexicon: tables })).verdict;
    assert.deepEqual([await sleeps("ar"), await sleeps("wal ar")], ["yes", "unknown"]);
  });
});
