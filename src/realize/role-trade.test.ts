// test-process: own
/**
 * The realizer under a trade of role letters committed to the tree (form-tables.md#code-table): `subject` and
 * `object`, and `extraNoun` and `adjective`, trade spellings in the form table of `form.roleLetter`, and in the role
 * column of the lexicon that a retie respells with it, before anything reads them. Each text below is a doc example
 * spelled as the trade spells it, and its readings realize to it again, so no writer names a leaf's front by a letter:
 * one left behind (a `b-` turned to `bl-` by its letters) writes a word of another role. `role-letters.test.ts` trades an
 * inventory beside the default one instead, where the codes stay. The file runs in a process of its own, since the
 * trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ROLE_LETTER_FORMS } from "../grammar/forms/role-letter.js";
import { ab } from "../ageben-marks.js";

// The trade, before any module that reads the form tables is loaded: each import below runs after it.
const TRADED: Readonly<Record<string, string>> = { z: "d", d: "z", b: "g", g: "b" };
const trade = (code: string): string => TRADED[code] ?? code;
for (const member of ROLE_LETTER_FORMS.members as { job: string; form: string }[]) member.form = trade(member.form);

const { defaultFormInventory } = await import("../forms/inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("../forms/word-grammar.js");
const { readData } = await import("../repo-paths.js");
const { isPhrase, readTurn } = await import("../round-trip/corpus.js");
const { realizeViews } = await import("../round-trip/round-trip.js");
const { project } = await import("./meaning.js");

const inventory = defaultFormInventory();
const tables = createClassifyTables(
  readData("lexicon-published.csv").replace(/(?<=[,"; .])[zdbg](?=:[a-z])/g, trade),
  readData("lexicon-overlays.csv").replace(/^([a-z]*,)([zdbg])(?=,)/gm, (_, form: string, code: string) => `${form}${trade(code)}`),
  readData("lexicon-compounds.csv"),
  inventory,
  builtWordParser(inventory),
);

/** `text` as the trade spells it: each word's role letter, and the part letter of a role word (`zwuder`) or a say word (`hwuzom`). */
const spelled = (text: string): string =>
  text.replace(/[a-z_#,0-9]+/g, (word) => word.replace(/^[zdbg]/, trade).replace(/^([a-z]l?w[aeiou]{1,2})([zdbg])/, (_, front: string, part: string) => `${front}${trade(part)}`));

// Each text as the tree spells it, by what its words exercise.
const TEXTS: [what: string, text: string][] = [
  ["a list landmark, each member hosted and the join on the extra noun", ab("zobol om blodozel blazozon baol")],
  ["a likeness on the next describer and its landmark", ab("zodozel wewem blohahal gelazem vowurol.")],
  ["an adjective before its noun", ab("glonumul zodozel")],
  ["a span before its noun", ab("gl<rouge> zodozel vowurol.")],
  ["a name mention before a cite", ab("zazozon glegon d[onuren] vegugum.")],
  ["a scale word after a rank join", ab("zeyelx thubom zol gral.")],
  ["a sake as the predicate", ab("zanal guwathal.")],
  ["a hinge's clause as its stand-in word", ab("herom blarl")],
  ["a clause in a role as its stand-in word", ab("gamahum zarl zazozon vowurol.")],
  ["a role pointer", ab("zazozon dwuzor vayebel.")],
  ["a role compound", ab("zwuzeduyol veruvol.")],
  ["a say word", ab("zuwen vowurol hwuzom.")],
  ["a holder on its seam", ab("zalazun theyomazozon vudurul.")],
  ["a range as a name", ab("z+13 oen z+19")],
  ["a range on a noun's count", ab("zodozel gragel oel grazal vowurol.")],
  ["a pairing marker in a predicate list", ab("zazozon zalazun zal gelazem gamezem wubam gal.")],
  ["a named same-role hook", ab("dedudal en dogudal")],
  ["a hooked join and its landmark", ab("zexar blohahal")],
  ["a tag beside the term it names", ab("zual zwal")],
  ["a join relation", ab("zugedal gan")],
  ["a scope island", ab("zazozon { zalazun zal } zam")],
  ["a shared adjective after a join", ab("zazozon zalazun zal gewem.")],
];

describe("the realizer after a trade of role letters committed to the tree", () => {
  it("spells the texts with the traded letters", () => {
    assert.equal(spelled(ab("zazozon hwuzom gamahum bluwen.")), ab("dazozon hwudom bamahum gluwen."));
  });

  for (const [what, text] of TEXTS) {
    it(`writes ${what} with its traded letters: ${text}`, () => {
      const traded = spelled(text);
      const realized = realizeViews(project(readTurn(traded, tables), tables), tables, isPhrase(traded));
      assert.equal("ageben" in realized ? realized.ageben : JSON.stringify(realized), traded);
    });
  }
});
