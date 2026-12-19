/**
 * The generated witnesses of the rows' preferences (`Preference`, src/grammar/types.ts):
 * for each construction row with a `prefer`, read as the grammar check reads it (`expandRows` with `MEMBER_JOBS`), the
 * preferred forms are every text the round trip (`tripEntry`) writes back as itself, taking each accept witness in
 * turn and then each text a `same` pair pairs it with: a preferred form that holds none of the row's slot words (an
 * implied act word, a copied noun) stands in a `same` pair with a witness, since the slot check holds every accept
 * witness to a slot word. A row has one preferred form per meaning its `prefer` decides, not one per row, since a
 * `realize` function (such as `actOrder`) picks the form by the meaning. For each field the row states, one case that
 * each preferred form trips to itself, and one for each other accept witness that it trips to the preferred form it
 * reads the same as (`sameReadings`), the first one when several do. A row with no witness in the preferred form has no
 * cases and a `problem` naming the row. The fields are the keys `prefer` holds, whatever they are, so a new field counts
 * at once.
 */
import { MEMBER_JOBS } from "../interpret/read-rows.js";
import { sameReadings } from "../interpret/equal.js";
import type { ClassifyTables } from "../parse/classify.js";
import { expandRows, witnessText } from "../grammar/expand.js";
import type { ConstructionRow, GrammarFile } from "../grammar/types.js";
import { readTurn, TurnRejected } from "./corpus.js";
import { tripEntry } from "./round-trip.js";
import { project } from "../realize/meaning.js";

/** One witness case: `text` trips to `expect` (the row's preferred form); `self` when `text` is that form. */
export type PreferCase = { file: string; row: string; field: string; kind: "self" | "toPreferred"; text: string; expect: string };

/** A row with a `prefer`: its fields, its preferred forms (each witness that trips to itself), its cases, or why it has none. */
export type PreferRow = { file: string; row: string; fields: string[]; preferred: string[]; cases: PreferCase[]; problem?: string };

/** What the round trip writes for a text: its realized spelling, or what stopped it (a gap, a skip, a parse error). */
export type Written = { realized: string } | { failed: string };

/** A text as compared: NFC, trimmed, its spaces collapsed. */
const plain = (text: string): string => text.normalize("NFC").trim().replace(/\s+/g, " ");

/** The round trip of one text (`tripEntry`, as the variant corpus runs it): what it writes, or why it writes nothing. */
export function writeBack(text: string, tables: ClassifyTables): Written {
  let readings;
  try {
    readings = readTurn(plain(text), tables);
  } catch (error) {
    if (!(error instanceof TurnRejected)) throw error;
    return { failed: `noParse: ${error.message.split("\n")[0]}` };
  }
  const trip = tripEntry({ ageben: plain(text), source: "prefer", readings, meanings: project(readings, tables) }, tables);
  if (trip.realized === undefined) return { failed: `${trip.verdict} ${trip.key}${trip.detail ? `: ${trip.detail}` : ""}` };
  return { realized: plain(trip.realized) };
}

/** Whether a case holds: its text is written back as its `expect`, and what was written when it is not. */
export function runCase(c: PreferCase, tables: ClassifyTables, written: (text: string) => Written = (text) => writeBack(text, tables)): { ok: boolean; wrote: string } {
  const out = written(c.text);
  if ("failed" in out) return { ok: false, wrote: out.failed };
  return { ok: out.realized === plain(c.expect), wrote: out.realized };
}

/** The fields a `prefer` states: every key whose value is set. */
export const preferFields = (row: ConstructionRow): string[] =>
  Object.entries(row.prefer ?? {})
    .filter(([, value]) => value !== undefined)
    .map(([key]) => key);

/** `writeBack` remembered by text, since each field repeats its row's texts. */
export function writer(tables: ClassifyTables): (text: string) => Written {
  const memo = new Map<string, Written>();
  return (text) => memo.get(plain(text)) ?? memo.set(plain(text), writeBack(text, tables)).get(plain(text))!;
}

/** Every row with a `prefer` in `files`, with its cases; `written` is the round trip of one text (`writer`). */
export function preferWitnesses(files: readonly GrammarFile[], tables: ClassifyTables, written: (text: string) => Written = writer(tables)): PreferRow[] {
  const out: PreferRow[] = [];
  for (const file of files) {
    for (const row of expandRows(file.constructions ?? [], MEMBER_JOBS)) {
      const fields = preferFields(row);
      // A row whose construction the realizer leaves as a gap (`prefer.gap`) writes nothing back, so it has no witness.
      if (!fields.length || row.prefer?.gap) continue;
      const base = { file: file.file, row: row.id };
      const accept = row.accept.map(witnessText);
      // Each accept witness in turn, then the texts its `same` pairs pair it with.
      const partners = (text: string): string[] => (row.same ?? []).flatMap(([a, b]) => (plain(a) === text ? [plain(b)] : plain(b) === text ? [plain(a)] : []));
      const candidates = [...new Set(accept.map(plain).flatMap((text) => [text, ...partners(text)]))];
      const preferred = candidates.filter((text) => {
        const out = written(text);
        return "realized" in out && out.realized === text;
      });
      if (!preferred.length) {
        const wrote = candidates.map((text) => {
          const out = written(text);
          return `\`${text}\` → ${"failed" in out ? out.failed : `\`${out.realized}\``}`;
        });
        out.push({ ...base, fields, preferred: [], cases: [], problem: `${row.id}: no accept witness trips to itself${wrote.length ? ` (${wrote.join("; ")})` : " (it has no accept witness)"}` });
        continue;
      }
      // Each other accept witness goes to the first preferred form it reads the same as; one that reads like none has no case.
      const others = accept.filter((text) => !preferred.includes(plain(text)));
      const target = new Map(others.map((text) => [text, preferred.find((form) => sameReadings(text, form, tables).verdict === "same")]));
      const cases = fields.flatMap((field): PreferCase[] =>
        preferred.flatMap((form): PreferCase[] => [
          { ...base, field, kind: "self", text: form, expect: form },
          ...others.filter((text) => target.get(text) === form).map((text): PreferCase => ({ ...base, field, kind: "toPreferred", text, expect: form })),
        ]),
      );
      out.push({ ...base, fields, preferred, cases });
    }
  }
  return out;
}

/**
 * Each row's line: its id, its fields, then `ok` (with its case count) or each failing case and what it wrote; a row
 * with no preferred form gives its problem. `run` judges one case (`runCase`).
 */
export function preferLines(rows: readonly PreferRow[], run: (c: PreferCase) => { ok: boolean; wrote: string }): { lines: string[]; failed: number } {
  let failed = 0;
  const lines = rows.map((r) => {
    const head = `${r.row} [${r.fields.join(", ")}]`;
    if (r.problem) {
      failed++;
      return `${head} FAIL ${r.problem}`;
    }
    const bad = r.cases.map((c) => ({ c, ...run(c) })).filter((x) => !x.ok);
    if (!bad.length) return `${head} ok (${r.cases.length} case(s), preferred ${r.preferred.map((form) => `\`${form}\``).join(", ")})`;
    failed++;
    return `${head} FAIL ${bad.map(({ c, wrote }) => `${c.field} ${c.kind}: \`${c.text}\` wrote \`${wrote}\`, not \`${c.expect}\``).join("; ")}`;
  });
  return { lines, failed };
}
