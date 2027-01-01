/** Tests for scripts/inventory-jobs.ts: the generated module from fixture rows, and the committed file against the data. */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import type { ClosedWordRow } from "../src/closed-words.ts";
import { asSpelling } from "../src/forms/spelling.ts";
import type { OverlayRow } from "../src/lexicon-search.ts";
import { INVENTORY_JOBS_FILE, renderFromData, renderInventoryJobs } from "./inventory-jobs.ts";
import { ab } from "../src/ageben-marks.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const hook = (form: string, job?: string): ClosedWordRow => ({ form, english: "", kind: "discourse-hook", anchor: "", cue: "", ...(job ? { job } : {}) });
const join_ = (senseForm: string, pos: string, gloss: string, job?: string): OverlayRow =>
  ({ senseForm: asSpelling(senseForm), pos, emoji: "", kind: "join_relation", gloss, definition: "", mnemonic: "", anchor: "", ...(job ? { job } : {}) }) as OverlayRow;

/** The fixture rows' forms, by job. */
const FORMS = { add: ab("al"), reword: ab("ol"), include: ab("an"), against: ab("un") };

describe("renderInventoryJobs", () => {
  it("writes each table sorted by key, from the rows with a job", () => {
    const text = renderInventoryJobs([hook(FORMS.reword, "reword"), hook(FORMS.add, "add"), hook(ab("an"))], [join_(FORMS.against, "h", "refusing", "against"), join_(FORMS.against, "g", "against", "against"), join_(FORMS.include, "g", "including", "include")]);
    // The code lines, without the header and the doc comments.
    const code = text.split("\n").filter((line) => line && !line.startsWith("//") && !line.startsWith("/**"));
    assert.deepEqual(code, [
      "export const HOOK_JOBS = {",
      `  "${FORMS.add}": "add",`,
      `  "${FORMS.reword}": "reword",`,
      "} as const;",
      "export const HOOK_JOB_FORMS = {",
      `  "add": "${FORMS.add}",`,
      `  "reword": "${FORMS.reword}",`,
      "} as const;",
      "export const HOOK_JOB_GLOSSES = {",
      '  "add": "additionally",',
      '  "reword": "in.other.words",',
      "} as const;",
      "export const JOIN_RELATION_JOBS = {",
      `  "${FORMS.include}": "include",`,
      `  "${FORMS.against}": "against",`,
      "} as const;",
      "export const JOIN_RELATION_GLOSSES = {",
      '  "against": { adjective: "against", adverb: "refusing" },',
      '  "include": { adjective: "including" },',
      "} as const;",
    ]);
  });

  it("refuses a job shared by two forms, and leaves out the jobs of rows no reader reads by one", () => {
    assert.throws(() => renderInventoryJobs([hook(ab("al"), "add"), hook(ab("am"), "add")], []), /hook job add has two values/);
    assert.equal(renderInventoryJobs([{ ...hook(ab("xal"), "x"), kind: "linker" } as ClosedWordRow], []), renderInventoryJobs([], []));
    assert.throws(() => renderInventoryJobs([], [join_(ab("an"), "g", "including", "include"), join_(ab("en"), "g", "exclusive-for", "include")]), /join-relation job include has two values/);
  });
});

describe("the committed file", () => {
  it("is what the generator writes from data/ (run `npm run inventory-jobs -- --write`)", () => {
    assert.equal(readFileSync(join(ROOT, INVENTORY_JOBS_FILE), "utf8"), renderFromData());
  });
});
