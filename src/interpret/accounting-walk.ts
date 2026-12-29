/**
 * The translation accounting walk (docs/meta/solver.md): every grammar example the reading pass in `src/find/` reads,
 * through `translate()`, checking that each reading in the program used all its parts. `accounting.test.ts` asserts on
 * its result and `npm run sweep` (`scripts/sweep.ts`) counts it, so both run the same walk. Not the reader coverage
 * sweep (`sweep.test.ts`).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { CORPUS_PARSER, type Example } from "../find/examples.js";
import { passFiles } from "../find/pass.js";
import { collectFileSpans } from "../find/walk.js";
import type { ClassifyTables } from "../parse/classify.js";
import { tmpPath, tmpRel } from "../tmp-paths.js";
import type { WholeExample } from "./self-answer.js";
import { normalize } from "./normalize.js";
import { solverForm } from "./solver-form.js";
import { allReadings } from "./read.js";
import { translate } from "./translate.js";
import { leftWhole } from "./translate-types.js";
import type { Frame, Reading, Term } from "./types.js";

/** The parts of a reading, walked apart from the translator's own inventory: frames (and their inner frames), links, SHARED details, blanks. */
export function walked(reading: Reading): object[] {
  const out: object[] = [];
  const frame = (f: Frame): void => {
    out.push(f);
    f.inner?.forEach(frame);
  };
  reading.frames.forEach(frame);
  reading.stanceLists?.forEach((l) => l.inner?.forEach(frame));
  out.push(...reading.links);
  const term = (t: Term | undefined): void => {
    if (t?.kind === "list") {
      out.push(...(t.sharedDetails ?? []));
      t.members.forEach(term);
    }
    if (t?.kind === "blank") out.push(t);
  };
  [reading.claim.verb, reading.claim.roles.subject, reading.claim.roles.object, reading.claim.roles.extraNoun, ...reading.claim.predicate].forEach(term);
  return out;
}

/** A reading left out of a program, with the example it came from. `key` is the frame key; `unused` the parts a reading of reason `unused` left. */
export type WalkLeft = { file: string; text: string; reading: string; reason: string; key: string; unused: string[] };

/** What the accounting walk found over every grammar example: readings kept, readings left out, and each silent drop. */
export type Walk = {
  /** Readings the programs kept. */
  kept: number;
  /** One line per silent drop: a throw, a reading with no accounting, a part the inventory misses, a kept reading with an unused part. */
  silent: string[];
  /** Examples where `translate()` threw. */
  threw: { file: string; text: string; message: string }[];
  /** Readings of reason `unused` that name no part. */
  unnamed: string[];
  /** Every reading left out, by example. */
  left: WalkLeft[];
  /** The examples of one reading the translator took whole, which the self-answer check of `npm run sweep` asks about (`self-answer.ts`). */
  whole: WholeExample[];
};

/** What a walk reads of a page's Markdown, when not all of it (scripts/lib/example-view.ts). */
export type PageView = (markdown: string) => string;

/** Each grammar example under `docs/grammar` that has readings, with its file: the walk `npm run sweep` and `npm run scope-report` share. */
export function forEachExample(tables: ClassifyTables, visit: (file: string, example: Example) => void, view: PageView = (page) => page): void {
  for (const file of passFiles(["docs/grammar"])) {
    for (const example of collectFileSpans(file, view(readFileSync(file, "utf8")), tables, CORPUS_PARSER).examples) {
      if (example.readings.length) visit(file, example);
    }
  }
}

/** A snapshot saved under `tmp/state/` by `--save`, or undefined when none is saved. */
export function readSnapshot<T>(name: string): T | undefined {
  const path = tmpPath("state", name);
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as T) : undefined;
}

/** Write a `--save` snapshot under `tmp/state/`; returns its repo-relative path. */
export function writeSnapshot(name: string, data: unknown): string {
  const path = tmpPath("state", name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  return tmpRel("state", name);
}

/**
 * Walk the grammar examples under `docs/grammar` through `translate()`. Each example's readings are walked in the normal
 * form the translator reads (normalize.ts), so its parts are the objects the translator used.
 */
export function walkAccounting(tables: ClassifyTables, view?: PageView): Walk {
  const walk: Walk = { kept: 0, silent: [], threw: [], unnamed: [], left: [], whole: [] };
  forEachExample(tables, (file, example) => {
    const readings = normalize(example.readings, solverForm);
    let t: ReturnType<typeof translate>;
    try {
      t = translate({ readings }, { lexicon: tables });
      // fallback: a translate() throw is reported, in walk.threw and walk.silent, which the accounting guard test fails on and the sweep counts
    } catch (e) {
      const message = (e as Error).message;
      walk.threw.push({ file, text: example.text, message });
      walk.silent.push(`${file}: ${example.text}: translate() threw ${message}`);
      return;
    }
    // What an aside states is a reading of the program too (row 65), nested in its sentence.
    const byId = new Map(allReadings(readings).map((r) => [r.id, r]));
    for (const id of t.readings) {
      walk.kept++;
      const reading = byId.get(id);
      const account = t.accounting.get(id);
      if (!reading || !account) {
        walk.silent.push(`${file}: ${example.text}: ${id} has no accounting`);
        continue;
      }
      const inventory = new Set(account.parts.map((p) => p.of));
      const missed = walked(reading).filter((p) => !inventory.has(p));
      const unused = account.parts.filter((p) => !account.used.has(p.of)).map((p) => p.text);
      if (missed.length) walk.silent.push(`${file}: ${example.text}: ${id} has ${missed.length} part(s) the inventory misses`);
      if (unused.length) walk.silent.push(`${file}: ${example.text}: ${id} kept with ${unused.join(", ")}`);
    }
    for (const l of t.left) {
      const key = l.key ?? l.construction;
      walk.left.push({ file, text: example.text, reading: l.reading, reason: l.reason, key, unused: l.unused ?? [] });
      if (l.reason === "unused" && !l.unused?.length) walk.unnamed.push(`${file}: ${example.text}: unused names its parts`);
    }
    const only = readings.length === 1 ? readings[0] : undefined;
    if (only && !t.left.some(leftWhole) && t.readings.includes(only.id)) walk.whole.push({ file, text: example.text, reading: only });
  });
  return walk;
}
