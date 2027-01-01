/**
 * A paradigm's dimensions (docs/meta/design-search.md#dimensions): which exponent marks which value, so that whether a
 * paradigm predicts a cell can be counted. They come from the inventories (a set's members and their jobs) where the
 * jobs show them, and otherwise from a literal table beside the family's rows (`src/grammar/<family>/dimensions.ts`, or `src/grammar/<family>-dimensions.ts` for a family of one file),
 * each checked against the family's accept witnesses. A family with neither is *not searchable*.
 */
import { membersByJob } from "../../../src/forms/inventory.js";
import { memberText } from "../../../src/forms/set-jobs.js";
import { onEnding } from "../../../src/forms/word-endings.js";
import { expandFiles } from "../../../src/grammar/expand.js";
import { familyOf } from "../../../src/grammar/render-reserved.js";
import { ENDING } from "../../../src/grammar/jobs.generated.js";
import type { DimensionTable } from "../../../src/grammar/claim-types.js";
import { dimensions as pluralityDimensions } from "../../../src/grammar/plurality-dimensions.js";
import type { Design } from "./cost.js";
import { EXPONENTS, familySets, PLACES, placeIn, splitForm, type Exponent, type Exponents } from "./form-space.js";
import { bareWord } from "./letters.js";

/** Every family's literal tables, by family. */
export const DIMENSION_TABLES: Readonly<Record<string, readonly DimensionTable[]>> = { plurality: pluralityDimensions };

/** One dimension: the exponents it reads, and each value its exponents spell, in English; `job` is the job's part. */
export type Dimension = { name: string; exponents: Exponent[]; values: Record<string, { english: string; job?: string }> };

/**
 * A paradigm of a family: the sets whose members it holds, its dimensions, and the live members it does not predict.
 * `names` gives the job each tuple of values names (`tupleOf`): a jobs paradigm's stem and suffix where the set has
 * that job, a table's member whose spelling has those values. A table's member its rules do not describe departs too
 * (`strict`); a jobs paradigm's lies outside it.
 */
export type Paradigm = { family: string; name: string; sets: string[]; source: "jobs" | "table"; dimensions: Dimension[]; departs: string[]; names: Record<string, string>; strict: boolean };

/** What one family states: its paradigms, or why it is not searchable. */
export type FamilyDimensions = { family: string; paradigms: Paradigm[]; notSearchable?: string };

/** The part of a spelling a dimension reads: its exponents' spellings, run together. */
export const keyOf = (parts: Exponents, exponents: readonly Exponent[]): string => exponents.map((x) => parts[x]).join("");

/** A value's identity: its job's part where it has one (`""` the plain suffix), else its English. */
export const valueId = (v: Dimension["values"][string]): string => v.job ?? v.english;

/** The key of a tuple of values in `Paradigm.names`. */
export const tupleOf = (ids: readonly string[]): string => ids.join(" + ");

/** A camelCase job id as English words. */
export const wordsOf = (job: string): string => job.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2").toLowerCase();

/** Whether `job` is `base` and more camelCase words. */
const extends_ = (job: string, base: string): boolean => job.length > base.length && job.startsWith(base) && /\p{Lu}/u.test(job[base.length]!);

/**
 * The paradigms a set's jobs show, one per exponent that marks a job suffix: members that share the other exponents
 * form a group, the member whose job the others extend is its base, and a value of the exponent counts when two groups
 * or more give it the same suffix and most of its groups agree (`l` plain, `n` *Named*). The groups' base jobs are the
 * values of the other dimension. A member whose job its two values do not give departs.
 */
export function inferFromJobs(family: string, set: string, byJob: ReadonlyMap<string, string>): Paradigm[] {
  const members = [...byJob].flatMap(([job, form]) => {
    const parts = splitForm(form);
    return parts ? [{ job, form, parts }] : [];
  });
  const out: Paradigm[] = [];
  for (const x of EXPONENTS) {
    const rest = EXPONENTS.filter((e) => e !== x);
    const groups = new Map<string, typeof members>();
    for (const m of members) {
      const k = keyOf(m.parts, rest);
      groups.set(k, [...(groups.get(k) ?? []), m]);
    }
    const votes = new Map<string, Map<string, number>>();
    const vote = (value: string, suffix: string) => {
      const byS = votes.get(value) ?? (votes.set(value, new Map()), votes.get(value)!);
      byS.set(suffix, (byS.get(suffix) ?? 0) + 1);
    };
    for (const group of groups.values()) {
      const base = [...group].sort((a, b) => a.job.length - b.job.length).find((b) => group.some((m) => extends_(m.job, b.job)));
      if (!base) continue;
      vote(base.parts[x], "");
      for (const m of group) if (extends_(m.job, base.job)) vote(m.parts[x], m.job.slice(base.job.length));
    }
    const values: Dimension["values"] = {};
    for (const [value, byS] of votes) {
      const total = [...byS.values()].reduce((a, b) => a + b, 0);
      const [suffix, n] = [...byS].sort((a, b) => b[1] - a[1])[0]!;
      if (n >= 2 && n * 2 > total) values[value] = { english: suffix ? wordsOf(suffix) : "plain", job: suffix };
    }
    if (Object.keys(values).length < 2 || !Object.values(values).some((v) => v.job)) continue;
    const stems: Dimension["values"] = {};
    for (const [k, group] of groups) {
      for (const m of group) {
        const suffix = values[m.parts[x]]?.job;
        if (suffix === undefined || !m.job.endsWith(suffix) || (suffix && !extends_(m.job, m.job.slice(0, -suffix.length)))) continue;
        const stem = suffix ? m.job.slice(0, -suffix.length) : m.job;
        stems[k] = { english: wordsOf(stem), job: stem };
        break;
      }
    }
    const departs = members.filter((m) => {
      const stem = stems[keyOf(m.parts, rest)]?.job;
      const suffix = values[m.parts[x]]?.job;
      return stem !== undefined && suffix !== undefined && stem + suffix !== m.job;
    });
    const names: Record<string, string> = {};
    for (const stem of Object.values(stems)) for (const v of Object.values(values)) if (byJob.has(stem.job! + v.job!)) names[tupleOf([stem.job!, v.job!])] = stem.job! + v.job!;
    out.push({
      family,
      name: `${set} by ${x}`,
      sets: [set],
      source: "jobs",
      dimensions: [
        { name: rest.join(" and "), exponents: rest, values: stems },
        { name: x, exponents: [x], values },
      ],
      departs: departs.map((m) => `${set}.${m.job}`),
      names,
      strict: false,
    });
  }
  return out;
}

/** A table's value in the letters {@link keyOf} reads: an ending is named there by its job (`named`, `named plural`), any other value by its letters. A name that is no job stays, for {@link checkTable} to report. */
function valueKey({ exponents }: DimensionTable["dimensions"][number], name: string): string {
  const [, job, plural] = /^(\w+)( plural)?$/.exec(name) ?? []; // fallback: letters
  if (exponents.join() !== "ending" || !job || !Object.hasOwn(ENDING, job)) return name;
  return onEnding("", ENDING[job as keyof typeof ENDING]) + (plural ? memberText("form.pluralMark", "plural") : "");
}

/** A literal table as a paradigm: its dimensions, and the live members of its sets that some dimension gives no value. */
export function tableParadigm(design: Design, family: string, table: DimensionTable): Paradigm {
  const dimensions: Dimension[] = table.dimensions.map((d) => ({ name: d.name, exponents: [...d.exponents], values: Object.fromEntries(Object.entries(d.values).map(([k, english]) => [valueKey(d, k), { english }])) }));
  const departs: string[] = [];
  const names: Record<string, string> = {};
  for (const set of table.sets) {
    for (const [job, form] of Object.entries(membersByJob(design.inventory, set))) {
      const parts = splitForm(form);
      const vals = parts && dimensions.map((d) => d.values[keyOf(parts, d.exponents)]);
      if (!vals || vals.some((v) => !v)) departs.push(`${set}.${job}`);
      else names[tupleOf(vals.map((v) => valueId(v!)))] ??= job;
    }
  }
  return { family, name: table.paradigm, sets: [...table.sets], source: "table", dimensions, departs, names, strict: true };
}

/** One way to describe a paradigm: its rules (each dimension's values by key), and the two keys of one dimension it transposes from the base's. */
export type RuleVariant = { rules: Dimension["values"][]; swap?: { dimension: number; keys: [string, string] } };

/**
 * The descriptions a search may choose (docs/meta/design-search.md#dimensions): the paradigm's own rules, and each with
 * two keys of one dimension transposed, where the two give different values. A one-move neighbourhood needs no other:
 * an exponent swap is the move whose members follow such a transposition.
 */
export function ruleVariants(p: Paradigm): RuleVariant[] {
  const base = p.dimensions.map((d) => d.values);
  const out: RuleVariant[] = [{ rules: base }];
  p.dimensions.forEach((d, i) => {
    const keys = Object.keys(d.values).sort();
    for (let a = 0; a < keys.length; a++) {
      for (let b = a + 1; b < keys.length; b++) {
        const [k1, k2] = [keys[a]!, keys[b]!];
        if (valueId(d.values[k1]!) === valueId(d.values[k2]!)) continue;
        const rules = base.map((r, j) => (j === i ? { ...r, [k1]: r[k2]!, [k2]: r[k1]! } : r));
        out.push({ rules, swap: { dimension: i, keys: [k1, k2] } });
      }
    }
  });
  return out;
}

/** The members of a paradigm's sets that one description does not predict, as `set.job`. */
export function departuresUnder(p: Paradigm, rules: readonly Dimension["values"][], design: Design): string[] {
  const out: string[] = [];
  for (const set of p.sets) {
    for (const [job, form] of Object.entries(membersByJob(design.inventory, set))) {
      const parts = splitForm(form);
      const vals = parts && p.dimensions.map((d, i) => rules[i]![keyOf(parts, d.exponents)]);
      const described = vals !== undefined && vals.every((v) => v !== undefined);
      const predicted = described && p.names[tupleOf(vals!.map((v) => valueId(v!)))] === job;
      if (p.strict ? !predicted : described && !predicted) out.push(`${set}.${job}`);
    }
  }
  return out;
}

/**
 * A paradigm's departures in a design: the fewest over its rule variants, the paradigm (its values and the job each
 * tuple names) being the base's, so a move that breaks a pattern is never paid for it with fewer exceptions.
 */
export function departures(p: Paradigm, design: Design): { members: string[]; variant: RuleVariant } {
  let best: { members: string[]; variant: RuleVariant } | undefined;
  for (const variant of ruleVariants(p)) {
    const members = departuresUnder(p, variant.rules, design);
    if (!best || members.length < best.members.length) best = { members, variant };
  }
  return best!;
}

/**
 * What is wrong with a family's literal table: a set it names that is not a set of the family's rows, or a value no
 * member spells in an accept witness of the family's rows. The witnesses are the evidence that the value is taught.
 */
export function checkTable(design: Design, family: string, table: DimensionTable): string[] {
  const issues: string[] = [];
  const named = familySets(design).get(family) ?? [];
  for (const set of table.sets) if (!named.includes(set)) issues.push(`${family} ${table.paradigm}: ${set} is no set of the family's rows`);
  const rows = expandFiles(design.files.filter((f) => familyOf(f) === family)).flatMap((f) => f.constructions ?? []);
  const words = rows.filter((r) => r.status === "allowed").flatMap((r) => (r.accept ?? []).flatMap((a) => (typeof a === "string" ? a : a.text).split(" ").map(bareWord)));
  const witnessed = new Set<string>();
  for (const set of table.sets) {
    for (const form of Object.values(membersByJob(design.inventory, set))) if (words.some((w) => PLACES.some((p) => placeIn(w, form, p)))) witnessed.add(form);
  }
  for (const d of table.dimensions) {
    for (const value of Object.keys(d.values)) {
      const key = valueKey(d, value);
      const borne = [...witnessed].some((form) => {
        const parts = splitForm(form);
        return parts !== undefined && keyOf(parts, d.exponents) === key;
      });
      if (!borne) issues.push(`${family} ${table.paradigm}: ${d.name} \`${value}\` is spelled by no member in an accept witness of the family's rows`);
    }
  }
  return issues;
}

/** Each family's paradigms, from its sets' jobs and its literal tables; a family with none is *not searchable*. */
export function familyDimensions(design: Design): FamilyDimensions[] {
  const families = new Set(design.files.map((f) => familyOf(f)));
  const sets = familySets(design);
  return [...families].sort().map((family): FamilyDimensions => {
    // fallback: most families have no literal table.
    const paradigms = [...(sets.get(family) ?? []).flatMap((set) => inferFromJobs(family, set, new Map(Object.entries(membersByJob(design.inventory, set))))), ...(DIMENSION_TABLES[family] ?? []).map((t) => tableParadigm(design, family, t))];
    if (paradigms.length) return { family, paradigms };
    const why = (sets.get(family) ?? []).length ? `no job suffix and no literal table marks a value in its sets (${sets.get(family)!.join(", ")})` : "its rows name no inventory set";
    return { family, paradigms, notSearchable: why };
  });
}
