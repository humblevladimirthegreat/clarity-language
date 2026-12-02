/** Tests for scripts/inventory-jobs.ts: the generated module from fixture rows, and the committed file against the data. */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import type { ClosedWordRow } from "../src/closed-words.ts";
import type { OverlayRow } from "../src/lexicon-search.ts";
import { INVENTORY_JOBS_FILE, renderFromData, renderInventoryJobs } from "./inventory-jobs.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const hook = (form: string, job?: string): ClosedWordRow => ({ form, english: "", kind: "discourse-hook", anchor: "", cue: "", ...(job ? { job } : {}) });
const join_ = (senseForm: string, pos: string, gloss: string, job?: string): OverlayRow =>
  ({ senseForm, pos, emoji: "", kind: "join_relation", gloss, definition: "", mnemonic: "", anchor: "", ...(job ? { job } : {}) }) as OverlayRow;

describe("renderInventoryJobs", () => {
  it("writes each table sorted by key, from the rows with a job", () => {
    const text = renderInventoryJobs([hook("ol", "reword"), hook("al", "add"), hook("an")], [join_("un", "h", "refusing", "against"), join_("un", "g", "against", "against"), join_("an", "g", "including", "include")]);
    assert.match(text, /HOOK_JOBS = \{\n {2}"al": "add",\n {2}"ol": "reword",\n\} as const;/);
    assert.match(text, /HOOK_JOB_FORMS = \{\n {2}"add": "al",\n {2}"reword": "ol",\n\} as const;/);
    assert.match(text, /JOIN_RELATION_JOBS = \{\n {2}"an": "include",\n {2}"un": "against",\n\} as const;/);
    assert.match(text, /"against": \{ g: "against", h: "refusing" \},/);
    assert.doesNotMatch(text, /HOOK_JOBS = \{[^}]*"an"/);
  });

  it("refuses a job shared by two forms, and a job on a row no reader reads by one", () => {
    assert.throws(() => renderInventoryJobs([hook("al", "add"), hook("am", "add")], []), /hook job add has two values/);
    assert.throws(() => renderInventoryJobs([{ ...hook("xal", "x"), kind: "linker" } as ClosedWordRow], []), /only discourse hooks/);
    assert.throws(() => renderInventoryJobs([], [join_("an", "g", "including", "include"), join_("en", "g", "exclusive-for", "include")]), /join-relation job include has two values/);
  });
});

describe("the committed file", () => {
  it("is what the generator writes from data/ (run `npm run inventory-jobs -- --write`)", () => {
    assert.equal(readFileSync(join(ROOT, INVENTORY_JOBS_FILE), "utf8"), renderFromData());
  });
});
