import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { isNormal, normalize } from "./normalize.js";
import { readText } from "./read.js";
import type { Detail, Reading, Term } from "./types.js";

const tables = loadDefaultTables();
const normal = (text: string): Reading[] => normalize(readText(text, tables));
const thing = (term: Term | undefined): Extract<Term, { kind: "thing" }> => {
  assert.equal(term?.kind, "thing");
  return term as Extract<Term, { kind: "thing" }>;
};
/** A detail's meaning: its key and values, and each frame's family, key and values. */
const shape = (d: Detail) => ({ key: d.key, values: d.values, frames: d.frames?.map((f) => ({ family: f.family, key: f.key, values: f.values })) });

describe("normalize", () => {
  it("copies, never changes its input, and passes a normal reading through", () => {
    const written = readText("zazozon gozuyexal. zwuzer vowurol.", tables);
    const before = JSON.stringify(written.map((r) => r.claim), (k, v) => (k === "source" ? undefined : v));
    const out = normalize(written);
    assert.notEqual(out[0], written[0]);
    assert.equal(JSON.stringify(written.map((r) => r.claim), (k, v) => (k === "source" ? undefined : v)), before);
    assert.ok(isNormal(out[0]!) && !isNormal(written[0]!));
    assert.deepEqual(normalize(out), out);
    assert.equal(normalize(written)[1], out[1]);
    // A pronoun's antecedent in another reading is that reading's copy.
    const pronoun = out[1]!.claim.roles.subject;
    assert.equal(pronoun?.kind === "pronoun" ? pronoun.antecedent : undefined, out[0]!.claim.roles.subject);
  });

  it("writes *can* on an adjective as the vowel built into it, `oda` on /w/ alike (can-and-cant.md#ability-fallback)", () => {
    const built = thing(normal("zazozon dogozel guzemexal vayebel.")[0]!.claim.roles.object).details[0]!;
    const oda = thing(normal("zazozon dogozel wodaxal guzemel vayebel.")[0]!.claim.roles.object).details[0]!;
    assert.deepEqual(shape(built), { key: "slot:adj", values: { ending: "concrete", root: "uzeme" }, frames: [{ family: "ability", key: "xFamily:ability", values: { stanceVowel: "open" } }] });
    assert.deepEqual(shape(oda), shape(built));
    const role = thing(normal("zalazun gwuzaruyoxam.")[0]!.claim.predicate[0]);
    assert.equal(role.values?.["stanceVowel"], undefined);
    assert.deepEqual(shape(role.details[0]!), shape(thing(normal("zalazun wodaxam gwuzaruyom.")[0]!.claim.predicate[0]).details[0]!));
  });

  it("writes a verbless claim's one quality with *can* as the verb with the vowel (can-and-cant.md#can-xa)", () => {
    for (const text of ["zazozon gozuyexal.", "zazozon wodaxal gozuyel."]) {
      const { claim } = normal(text)[0]!;
      assert.deepEqual(claim.predicate, [], text);
      const verb = thing(claim.verb);
      assert.deepEqual([verb.root, verb.details, verb.frames?.map((f) => [f.key, f.values])], ["ozuye", [], [["xFamily:ability", { ending: "concrete", pos: "verb", stanceVowel: "open" }]]], text);
    }
    assert.equal(normal("zalazun gwuzaruyoxam.")[0]!.claim.verb, undefined);
  });

  it("writes a closed *iff* hinge as the plain one, as a /ɡ/ predicate too (because-and-iff.md#closed-hinges)", () => {
    const plain = thing(normal("zerulal gewum blugalal.")[0]!.claim.predicate[0]);
    for (const text of ["zerulal gohel blugalal.", "zerulal gebel blugalal."]) {
      const closed = thing(normal(text)[0]!.claim.predicate[0]);
      assert.deepEqual([closed.root, closed.values, closed.details[0]!.values], [plain.root, plain.values, plain.details[0]!.values], text);
      assert.deepEqual(closed.details[0]!.frames?.[0]?.values, { gloss: "iff", ending: "abstract" }, text);
    }
  });

  it("writes a closed `gal` after a row of adjectives as the row's own (joins.md#unspecified-member-r-phrase)", () => {
    const row = thing(normal("zodozel gonumul gelazem gal vowurol.")[0]!.claim.roles.subject).details.map(shape);
    assert.deepEqual(row, thing(normal("zodozel gonumul gelazem vowurol.")[0]!.claim.roles.subject).details.map(shape));
  });

  it("writes a sentence-initial `xan` or `xun` as `xevewom`, `xun` over the denied clause, and in a command as `xan` (sentence-linkers.md#sentence-linkers)", () => {
    const second = (text: string) => {
      const { claim, links } = normal(text)[1]!;
      const link = links.find((l) => l.kind === "linker");
      return { link: link?.values, words: link?.words.map((w) => w.raw), denial: claim.verb?.kind === "list" ? claim.verb.frames?.map((f) => f.values) : undefined };
    };
    const next = second("zazozon vowurol. xevewom zalazun vowurol vul.");
    assert.deepEqual(second("zazozon vowurol. xan zalazun vowurol."), { link: next.link, words: ["xan"], denial: undefined });
    assert.deepEqual(second("zazozon vowurol. xun zalazun vowurol."), { ...next, words: ["xun"] });
    // The command loop stops a command by this word, which `xevewom` does not do.
    const then = second("yol vehohel. xan vowurol vul.");
    assert.equal(then.link?.["gloss"], "and-then");
    assert.deepEqual(second("yol vehohel. xun vowurol."), { ...then, words: ["xun"] });
  });
});
