/** The parts a written reading's program does not hold, reported beside it (docs/meta/solver.md#dropped-parts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { ab } from "../ageben-marks.js";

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
      [ab("zalazun gaham blazahol vowurol."), [ab('detail overlay:of_relation:adjective "gaham blazahol"', "gaham blazahol")]],
      [ab("yalazun guzemel."), [ab('detail slot:adj "guzemel"', "guzemel")]],
      [ab("zodozel om blazozon gelazem vezuvel."), [ab('detail slot:adj "gelazem"', "gelazem")]],
      [ab("zazozon venumuthel blalazun."), [ab('detail slot:hosted "blalazun"', "blalazun")]],
      [ab("zededel wegeron gabedul."), [ab('detail slot:nextDescriber "wegeron"', "wegeron")]],
      // How far a cause goes: the cause and what it brought about stay claimed.
      [ab("zahelan vudurul wuhuram thahum blerulal."), [ab('detail slot:nextDescriber "wuhuram"', "wuhuram")]],
      // A stage on a name's adjective: the quality is written, and *already* is not.
      [ab("zazozon dahelan wawum guzemel vayebel."), [ab('frame overlay:phasal:nextDescriber "wawum"', "wawum")]],
      // A number that counts nothing, and a set's kind written as its root alone.
      [ab("zodozel growal vowurol."), [ab('detail lexReading:number "growal"', "growal")]],
      [ab("zual gaham blanaham vowurol."), [ab('detail overlay:of_relation:adjective "gaham blanaham"', "gaham blanaham")]],
      // A list no row reads the members of, its hook's landmark with it.
      [ab("zazozon dam vayebel."), ['list joinSeries:and "dam"']],
      [ab("zazozon zexal blohahal vowurol."), [ab('list joinSeries:and "zazozon zexal blohahal"', "zazozon zexal blohahal")]],
      [ab("zalazun hedam bledavol blezahol bal vehohel."), [ab('list joinSeries:and "bledavol blezahol bal"', "bledavol blezahol bal")]],
      // A denial with no items denies no member, so nothing of the claim is written.
      [ab("zazozon dur vayebel."), [ab('claim joinSeries:not "zazozon dur vayebel"', "zazozon dur vayebel")]],
      // A join whose job the rows read as another's.
      [ab("zazozon zalazun zom gamahum."), [ab('join joinSeries:rankMore "zom"', "zom")]],
    ];
    for (const [text, parts] of cases) assert.deepEqual(dropped(text), parts, text);
  });

  it("reports nothing of a part a row writes by its own path, nor of a word the claim is the same without", () => {
    for (const text of [
      ab("zazozon gelazem vowurol."),
      ab("zazozon dogozelx grazal oel grawal vayebel."),
      ab("zazozon thevum blazurom grubal vowurol."),
      ab("zazozon vozuyel herom blarl zalazun vowurol."),
      ab("zerulal gebem gahum blugalal."),
      ab("zual gwedanam blayan vezuvel."),
      ab("zexual blohahal vezuvel."),
      ab("zazozon vowurol wruwul hual."),
      ab("zazozon zalazun zol gamahum."),
      ab("vowurol veruvol val vul."),
      ab("zazozon dal vayebel."),
      ab("zazedal gerulol gamezem gul gelazem gal."),
      ab("zazedal gerulol gamezem gul gelazem gel."),
      ab("zahelan wohevem thomam vagamul."),
      ab("glegol z[odoze] gamezem."),
    ])
      assert.deepEqual(dropped(text), [], text);
  });

  it("changes no answer: the rest of the sentence answers, and a question with a dropped part is asked", async () => {
    const said = await ask(ab("zalazun gaham blazahol vowurol."), ab("zalazun vowurol."));
    assert.deepEqual([said.verdict, said.left.map((l) => l.reason)], ["yes", ["dropped"]]);
    // Not `beyond`, as a question left out whole is: the matcher finds no claim that says as much.
    const asked = await ask(ab("zalazun vowurol."), ab("zalazun gaham blazahol vowurol."));
    assert.deepEqual([asked.verdict, asked.left.map((l) => [l.reading, l.reason])], ["unknown", [["?t:0.0", "dropped"]]]);
  });

  it("leaves out a reading whose opening or point-back hook is graded, and names the word: no page says what the graded hook claims (in-clause-hooks.md#hook-w)", async () => {
    const left = (...texts: string[]): string[] => tr(...texts).left.flatMap((l) => (l.reason === "unused" ? (l.unused ?? []) : []));
    assert.deepEqual(left(ab("zazozon vowurol el blohahal."), ab("zogozel vezuvel wal ar.")), [ab('grade lexReading:restrictor:nextDescriber "wal"', "wal")]);
    assert.deepEqual(left(ab("zazozon vowurol."), ab("wur al wamezem er zalazun vowurol.")), [ab('grade lexReading:restrictor:nextDescriber "wur"', "wur"), ab('grade slot:nextDescriber "wamezem"', "wamezem")]);
    // *Never there* is no *there*: the plain hook answers, the graded one does not.
    const sleeps = async (hook: string): Promise<string> => (await follows(logOf(ab("zazozon vowurol el blohahal."), ab(`zogozel vezuvel ${hook}.`)), readText(ab("zogozel vezuvel."), tables)[0]!, { lexicon: tables })).verdict;
    assert.deepEqual([await sleeps(ab("ar")), await sleeps(ab("wal ar"))], ["yes", "unknown"]);
  });
});
