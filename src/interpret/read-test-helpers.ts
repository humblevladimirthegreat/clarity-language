/**
 * Helpers the reader tests share (`read.test.ts`, `read-audit.test.ts`): the default tables, reading a morph gloss,
 * and lookups into a reading.
 */
import assert from "node:assert/strict";
import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { readText } from "./read.js";
import type { Reading, Frame, Term, StanceList } from "./types.js";

export const tables = loadDefaultTables();

export const index = bareGlossIndex(tables);

/** Readings of a sentence written as morph gloss. */
export function read(gloss: string): Reading[] {
  return readText(glossToAgeben(gloss, tables, index), tables);
}

export const families = (reading: Reading): string[] => reading.frames.map((f) => f.family);

export const orders = (reading: Reading): string[] => reading.order.map((o) => `${o.over.family}>${o.under.family} ${o.kind}`);

export const frame = (reading: Reading, family: string): Frame => reading.frames.find((f) => f.family === family)!;

/** The one reading of a one-clause gloss. */
export const one = (gloss: string): Reading => read(gloss)[0]!;

type ListTerm = Extract<Term, { kind: "list" }>;

/** The one stance list a reading has, closed by a join of this series. */
export const stanceList = (reading: Reading, series: string): StanceList => {
  const lists = reading.stanceLists?.filter((l) => l.values["series"] === series) ?? [];
  assert.equal(lists.length, 1);
  return lists[0]!;
};

export const asList = (term: Term | undefined): ListTerm => {
  assert.equal(term?.kind, "list");
  return term as ListTerm;
};
