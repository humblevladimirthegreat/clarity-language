/**
 * The pins (docs/meta/design-search.md#pins): what no candidate may move, as data in `data/design-search-pins.json`,
 * so adding or lifting one is a one-line change. A pin names a rule block of the program (`phonotactics`,
 * `orthography`, `closed`) or a source of pinned members and spellings: the role letters, the root the language's
 * name is tied to, and every form a Claritish lesson drops into English, read from `data/claritish-keywords.csv`.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { parseCsv } from "../../../src/csv.js";
import { FORM_TABLES, formsOf } from "../../../src/forms/tables.js";
import { memberText } from "../../../src/parse/set-jobs.js";
import { ENDING } from "../../../src/grammar/jobs.generated.js";
import { parsePublishedCsv } from "../../../src/lexicon-search.js";
import { REPO_ROOT } from "../../../src/repo-paths.js";
import type { Design } from "./cost.js";
import { PLACES, placeIn } from "./form-space.js";

export const PINS_FILE = "data/design-search-pins.json";

/** The rule blocks a pin turns on. */
export const RULE_PINS = ["phonotactics", "orthography", "closed"] as const;
export type RulePin = (typeof RULE_PINS)[number];

export type Pin =
  | { pin: RulePin; why: string }
  | { pin: "roleLetters"; why: string }
  | { pin: "nameRoot"; sense: string; why: string }
  | { pin: "claritish"; file: string; column: string; why: string };

/** What the pins hold once resolved: the rule blocks on, the members that keep their spelling, the spellings no other job takes. */
export type Pinned = { rules: Set<RulePin>; jobs: { set: string; job: string; why: string }[]; forms: { form: string; why: string }[] };

/** Reads and checks the pins file. */
export function readPins(file = join(REPO_ROOT, PINS_FILE)): Pin[] {
  const value = JSON.parse(readFileSync(file, "utf8")) as { pins?: Pin[] };
  if (!Array.isArray(value.pins)) throw new Error(`${file}: no "pins" list`);
  for (const p of value.pins) {
    if (typeof p.why !== "string" || !p.why) throw new Error(`${file}: pin ${JSON.stringify(p)} has no "why"`);
    const known = (RULE_PINS as readonly string[]).includes(p.pin) || ["roleLetters", "nameRoot", "claritish"].includes(p.pin);
    if (!known) throw new Error(`${file}: unknown pin ${JSON.stringify(p.pin)}`);
  }
  return value.pins;
}

/** The pins resolved against a design: each pinned member by set and job, and each pinned spelling. */
export function resolvePins(design: Design, pins: readonly Pin[]): Pinned {
  const out: Pinned = { rules: new Set(), jobs: [], forms: [] };
  for (const p of pins) {
    switch (p.pin) {
      case "phonotactics":
      case "orthography":
      case "closed":
        out.rules.add(p.pin);
        break;
      case "roleLetters": {
        const letters = FORM_TABLES.find((t) => t.name === "form.roleLetter");
        if (!letters) throw new Error("no form table form.roleLetter");
        for (const form of formsOf(letters)) out.forms.push({ form, why: p.why });
        for (const t of FORM_TABLES) for (const m of t.members) if ("same" in m && m.same.startsWith("form.roleLetter.") && design.sets.has(t.name)) out.jobs.push({ set: t.name, job: m.job, why: p.why });
        break;
      }
      case "nameRoot": {
        const row = parsePublishedCsv(readFileSync(join(REPO_ROOT, "data/lexicon-published.csv"), "utf8")).find((r) => r.concrete === p.sense);
        if (!row) throw new Error(`${PINS_FILE}: no published root with the sense ${p.sense}`);
        out.forms.push({ form: row.root, why: p.why }, { form: `${row.root}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}`, why: p.why });
        break;
      }
      case "claritish": {
        const { rows } = parseCsv(readFileSync(join(REPO_ROOT, p.file), "utf8"), p.file, { requireCols: [p.column] });
        const words = rows.flatMap((r) => r[p.column]!.split(/[\s,/]+/).filter(Boolean));
        for (const form of words) out.forms.push({ form, why: `${p.why}: ${form}` });
        for (const [set, byJob] of design.sets) {
          for (const [job, form] of byJob) {
            const word = words.find((w) => PLACES.some((place) => placeIn(w, form, place)));
            if (word) out.jobs.push({ set, job, why: `${p.why}: ${word}` });
          }
        }
        break;
      }
    }
  }
  return out;
}
