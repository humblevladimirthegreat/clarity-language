/**
 * The bare gloss index glosses a root's forms when a lookup first names the root (`bareGlossIndex`,
 * src/parse/gloss-inverse.ts). Over tables that hold a sample of each kind of root, under the default inventory and
 * under a role-letter trade, it answers every key as `buildGlossIndex` does, its forms and roots in the same order,
 * and a walk over it is the eager index.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { builtText, type BuiltWord } from "../forms/built.js";
import { defaultFormInventory, type FormInventory, membersByJob, movedFormInventory } from "../forms/inventory.js";
import { parseCompoundCsv } from "../lexicon-compounds.js";
import { parseOverlayCsv, parsePublishedCsv } from "../lexicon-search.js";
import { readData } from "../repo-paths.js";
import { createClassifyTablesFromRows, type ClassifyTables } from "./classify.js";
import { loadDefaultTables } from "./default-tables.js";
import { bareGlossIndex, buildGlossIndex, type GlossIndex } from "./gloss-inverse.js";
import { wordParserFor } from "../forms/word-grammar.js";
import { endsOn } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { spellingMoves } from "../forms/spelling.js";

const published = parsePublishedCsv(readData("lexicon-published.csv"));
const overlays = parseOverlayCsv(readData("lexicon-overlays.csv"));
const compounds = parseCompoundCsv(readData("lexicon-compounds.csv"));
const defaults = loadDefaultTables();

/** The first two and the last of `items`: a sample that reaches both ends of a row file. */
function sample<T>(items: readonly T[]): T[] {
  return [...new Set([...items.slice(0, 2), ...items.slice(-1)])];
}

const roots = published.map((row) => row.root);
const senseForms = overlays.map((row) => row.senseForm);
const pronouns = Object.values(membersByJob(defaults.inventory, "closed.pronoun"));
/** Each kind of root, sampled from the rows: the kinds the index glosses on lookup and those it glosses at once. */
const KINDS: Record<string, string[]> = {
  "five-letter": sample(roots.filter((root) => root.length === 5)),
  "three-letter": sample(roots.filter((root) => root.length === 3)),
  compound: sample(compounds.filter((row) => !endsOn(row.stem, [ENDING.concrete, ENDING.abstract, ENDING.named])).map((row) => row.stem)),
  "listed compound": sample(compounds.filter((row) => endsOn(row.stem, [ENDING.concrete, ENDING.abstract, ENDING.named])).map((row) => row.stem)),
  "hostless ability": [defaults.hostlessAbilityRoot!],
  sake: sample([...defaults.sakeGloss.keys()]),
  "overlay host": sample(roots.filter((root) => senseForms.some((form) => form.startsWith(root)))),
  "compound after an overlay": sample(compounds.filter((row) => senseForms.some((form) => row.stem.startsWith(form))).map((row) => row.stem)),
  pronoun: sample(roots.filter((root) => pronouns.some((form) => form.startsWith(root)))),
};

/** Tables over the sampled roots' rows (a compound's first root too) and every overlay, under `inventory`. */
function sampleTables(inventory: FormInventory): ClassifyTables {
  const stems = new Set(Object.values(KINDS).flat());
  const kept = compounds.filter((row) => stems.has(row.stem));
  for (const row of kept) stems.add(row.left);
  return createClassifyTablesFromRows(published.filter((row) => stems.has(row.root)), overlays, kept, inventory, wordParserFor(inventory));
}

/** Roots or built words, as text. */
const names = (entries: readonly (string | BuiltWord)[]): string => entries.map((one) => (typeof one === "string" ? one : builtText(one))).join(" ");

/** Each key of the eager index that the lazy one, asked first, answers otherwise: `part key: lazy | eager`. */
function differences(lazy: GlossIndex, eager: GlossIndex): string[] {
  return (["forms", "roots"] as const).flatMap((part) =>
    [...eager[part]].flatMap(([key, set]) => {
      const got = [...(lazy[part].get(key) ?? [])];
      return names(got) === names([...set]) ? [] : [`${part} ${key}: ${names(got)} | ${names([...set])}`];
    }),
  );
}

/** A whole map as a walk lists it. */
const walk = (map: Map<string, Set<string>> | Map<string, Set<BuiltWord>>) => [...map].map(([key, set]) => [key, [...set]]);

describe("bareGlossIndex: root forms filled on lookup", () => {
  it("samples every kind of root", () => {
    assert.deepEqual(Object.entries(KINDS).filter(([, kind]) => kind.length === 0), []);
  });

  const inventories: [string, FormInventory][] = [
    ["the default inventory", defaults.inventory],
    ["role letters z and d traded", movedFormInventory(defaultFormInventory(), "form.roleLetter", spellingMoves([["z", "d"], ["d", "z"]]), "role letters z and d traded")],
  ];
  for (const [label, inventory] of inventories) {
    it(`answers each key as buildGlossIndex does, under ${label}`, () => {
      const tables = sampleTables(inventory);
      const lazy = bareGlossIndex(tables);
      const eager = buildGlossIndex(tables);
      assert.deepEqual(differences(lazy, eager), []);
      assert.equal(lazy.forms.get("no-such-gloss"), undefined);
      assert.deepEqual([walk(lazy.forms), walk(lazy.roots)], [walk(eager.forms), walk(eager.roots)]);
    });
  }
});
