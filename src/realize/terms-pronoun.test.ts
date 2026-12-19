/**
 * The pronoun term entry (terms-pronoun.ts): it loads on its own, the term table (`termRealizers` in terms.ts) writes
 * its kinds with it, and a sentence with a pronoun term in a role spells as it reads.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

// The entry file loads first, before its consumer, so a load-time read across the cycle fails here.
import { PRONOUN_TERMS } from "./terms-pronoun.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { termRealizers, type TermRealizer } from "./terms.js";

const tables = loadDefaultTables();

/** Each sentence of a text realized (its spelling, or its gap's detail), and the term kinds the table wrote. */
function realized(text: string): { out: string[]; kinds: Set<string> } {
  const table = termRealizers() as Record<string, TermRealizer>;
  const kinds = new Set<string>();
  const saved = { ...table };
  for (const [kind, realizer] of Object.entries(saved)) {
    table[kind] = (...args) => {
      kinds.add(kind);
      return realizer(...args);
    };
  }
  try {
    const out = project(readTurn(text, tables), tables).map((view) => {
      const result = realize(view, tables);
      return "ageben" in result ? result.ageben : result.gap.detail;
    });
    return { out, kinds };
  } finally {
    Object.assign(table, saved);
  }
}

describe("realizer: the pronoun term entry", () => {
  it("is the term table's realizer for each of its kinds", () => {
    assert.deepEqual(PRONOUN_TERMS.keys, ["pronoun"]);
    assert.equal(termRealizers()["pronoun"], PRONOUN_TERMS.value);
  });

  it("spells a pronoun term in a role as it reads, through this entry", () => {
    for (const text of ["zodozel vowurol. zodozer vehohel.","zazozon vowurol. zazozor vehohel."]) {
      const { out, kinds } = realized(text);
      assert.equal(out.join(" "), text, text);
      assert.ok(kinds.has("pronoun"), text);
    }
  });

  it("writes each pointer as it reads, each line after the lines realized before it", () => {
    for (const text of [
      // A house name's resume with no antecedent, by the name (glosses.md#house-cast).
      "zazozor vehohel.",
      "zazozorx vehohel.",
      // A role pointer back to a cite, and a new one on -l after a literal span, as the pointer (spans-as-words.md#span-noun).
      "zalazun d[azozon] vezuyol. zahelan dwuder varuyol.",
      "zazozon d<kimchi> vayebel. zalazun dwudel vayebel.",
      // A new one after a name, as the pointer, since a name has no noun to copy (pronouns.md#a-new-one).
      "zazozon vowurol. zwuzel veruvol.",
      // An unbound role compound, as the built word (roles.md#role-compounds).
      "zwuzoguyor vowurol.",
      // A new one of a part the pointer names of its event, as the pointer (role-parts.md#content-of-the-event).
      "zazozon vowurol. zahelan dwuhel vayebel.",
      // A role pointer as the pointer, with its reach (role-parts.md#reach) and an unsaid part (pronouns.md#whoever-it-was).
      "zazozon vowurol. zwozer vehohel.",
      "zazozon vowurol. zwuzer vehohel.",
      "zazozon vowurol. zahelan dwozem vayebel.",
      "dugedel vayebel. zwuzur veruvol.",
      "dugedel vayebel. zwuzur veruvol. zwuzer vehohel.",
      // A role pointer whose antecedent is a resume, followed back to the noun it resumes.
      "zazozon dodozel vayebel xan zazozor dodozel vowurol xan zazozor dwuder voboham.",
    ]) {
      const context: Extract<ReturnType<typeof realize>, { ageben: string }>[] = [];
      for (const view of project(readTurn(text, tables), tables)) {
        const result = realize(view, tables, { context: [...context] });
        assert.ok("ageben" in result, `${text}: ${JSON.stringify(result)}`);
        context.push(result);
      }
      assert.equal(context.map((line) => line.ageben).join(" "), text, text);
    }
  });
});
