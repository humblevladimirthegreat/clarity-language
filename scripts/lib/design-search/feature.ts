/**
 * Feature mode (docs/meta/design-search.md#feature): given a feature spec, the ways to implement it, cheapest first.
 * The routes are, in their fixed order, already sayable (the English helper's suggestions, each confirmed by the parser
 * and the reader), a paradigm hole whose predicted reading matches the job, and a fill or an eviction from the moves
 * search. Each route carries what it adds to the ranked terms, and the routes sort by those in the cost order, the
 * fixed order breaking a tie. The report ends with the feature criteria, unanswered. No step calls a model.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { invariant } from "../../../src/assert.js";
import { membersByJob } from "../../../src/forms/inventory.js";
import { analyzeEnglish, suggestionLinks, type Analysis, type HelperData } from "../../../src/english-helper/analyze.js";
import { loadHelperData } from "../../../src/english-helper/load.js";
import { verifyDraft } from "../../../src/english-helper/verify.js";
import { allReadings, readText } from "../../../src/interpret/read.js";
import { BANDS, type Band } from "../../../src/lint/learning-order.js";
import type { ClassifyTables } from "../../../src/parse/classify.js";
import { loadDefaultTables } from "../../../src/parse/default-tables.js";
import { isParseRejection } from "../../../src/parse/try-parse.js";
import { REPO_ROOT } from "../../../src/repo-paths.js";
import { designCost, RANKED_TERMS, syllables, treeDesign, type Design } from "./cost.js";
import { familyDimensions, tupleOf, valueId, type Paradigm } from "./dimensions.js";
import { familySpace } from "./form-space.js";
import { keyBands, median, readFrequency, treeRates, type FrequencyRow, type KeyBand, type RateTable } from "./frequency.js";
import { findHoles, type Hole } from "./holes.js";
import { familyInput, searchMoves, type Found, type MoveInput, type Ranked } from "./moves.js";
import { checkCandidate } from "./program.js";

export const CRITERIA_PAGE = "docs/meta/feature-criteria.md";

// ── The spec ──

/** A feature spec: the English job in a sentence, its band, three or more English examples, and optionally the values it contrasts, the families a fill may go in, and its estimated rate. */
export type FeatureSpec = {
  job: string;
  band: Band;
  examples: string[];
  /** The values it contrasts, when it is a paradigm, in English. */
  values: string[];
  /** The families the fill and eviction routes search; every searchable one when empty. */
  families: string[];
  /** Its rate per 1,000 sentences, from `npm run job-frequency -- --job`. */
  rate?: { rate: number; low: number; high: number };
};

/** A spec that lacks a part or has one in the wrong shape: the message names each problem. */
export class SpecError extends Error {}

const KEYS = ["job", "band", "examples", "values", "families", "rate"] as const;
const MIN_EXAMPLES = 3;
const NUM = String.raw`\d+(?:\.\d+)?`;
const RATE = new RegExp(`^(${NUM})(?:\\s*\\(low (${NUM}), high (${NUM})\\))?$`);

const list = (s: string): string[] =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

/**
 * Reads a spec (docs/meta/procedures/design-search.md#feature-search): `key: value` lines, `examples:` followed by
 * its `- ` lines, `#` lines and blank lines skipped. Throws a `SpecError` naming every part that is missing or wrong.
 */
export function parseSpec(text: string, file: string): FeatureSpec {
  const problems: string[] = [];
  const seen = new Map<string, string>();
  const examples: string[] = [];
  let inExamples = false;
  for (const [i, raw] of text.split("\n").entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("- ")) {
      if (inExamples) examples.push(line.slice(2).trim());
      else problems.push(`line ${i + 1}: a "- " line outside examples:`);
      continue;
    }
    const m = /^(\p{Ll}+):\s*(.*)$/u.exec(line);
    if (!m) {
      problems.push(`line ${i + 1}: not a "key: value" line or a "- " example: ${line}`);
      continue;
    }
    const [, key, value] = m as unknown as [string, string, string];
    inExamples = key === "examples";
    if (!(KEYS as readonly string[]).includes(key)) problems.push(`line ${i + 1}: unknown key ${key} (the keys are ${KEYS.join(", ")})`);
    else if (seen.has(key)) problems.push(`line ${i + 1}: ${key} given twice`);
    else seen.set(key, value);
    if (key === "examples" && value) problems.push(`line ${i + 1}: examples: takes its examples on "- " lines below it`);
  }
  const job = seen.get("job");
  if (!job) problems.push("no job: the English job in a sentence");
  const band = seen.get("band");
  if (!band) problems.push(`no band: one of ${BANDS.join(", ")}`);
  else if (!(BANDS as readonly string[]).includes(band)) problems.push(`band ${band} is not one of ${BANDS.join(", ")}`);
  if (!seen.has("examples")) problems.push(`no examples: ${MIN_EXAMPLES} or more English examples on "- " lines`);
  else if (examples.length < MIN_EXAMPLES) problems.push(`examples: ${examples.length}, a spec needs ${MIN_EXAMPLES} or more`);
  let rate: FeatureSpec["rate"];
  const rateText = seen.get("rate");
  if (rateText !== undefined) {
    const r = RATE.exec(rateText);
    if (!r) problems.push(`rate: ${rateText} is not a number with an optional "(low L, high H)"`);
    else {
      const [x, low, high] = [Number(r[1]), Number(r[2] ?? r[1]), Number(r[3] ?? r[1])];
      if (!(low <= x && x <= high)) problems.push(`rate: ${rateText} needs low <= rate <= high`);
      rate = { rate: x, low, high };
    }
  }
  if (problems.length) throw new SpecError(`${file}: the spec ${problems.length === 1 ? "has a problem" : `has ${problems.length} problems`}:\n${problems.map((p) => `  ${p}`).join("\n")}`);
  return { job: job!, band: band as Band, examples, values: list(seen.get("values") ?? ""), families: list(seen.get("families") ?? ""), ...(rate ? { rate } : {}) };
}

// ── The rate ──

/** The job's rate: the spec's, or its band's median over the frequency file (the band prior). */
export type JobRate = { rate: number; low: number; high: number; source: "spec" | "band" };

const thousandth = (n: number): number => Math.round(n * 1000) / 1000;

/** The job's rate from the spec, else the median of its band's rows, else of every row, else 1 (no row at all). */
export function jobRate(spec: FeatureSpec, rows: readonly FrequencyRow[] = readFrequency(), bands: ReadonlyMap<string, KeyBand> = keyBands()): JobRate {
  if (spec.rate) return { ...spec.rate, source: "spec" };
  const own = rows.filter((r) => bands.get(r.key) === spec.band).map((r) => r.rate);
  const all = rows.map((r) => r.rate);
  // fallback: optional data: a band with no row takes every row's median, and before the first run each form counts once.
  const rate = thousandth(own.length ? median(own) : all.length ? median(all) : 1);
  return { rate, low: rate, high: rate, source: "band" };
}

// ── Routes ──

export type RouteKind = "sayable" | "hole" | "fill" | "evict";
const ROUTE_ORDER: readonly RouteKind[] = ["sayable", "hole", "fill", "evict"];

/** One route: its kind, a line naming it, what it adds to each ranked term, and the lines under it. */
export type Route = { kind: RouteKind; name: string; terms: Ranked; lines: string[] };

const round = (n: number): number => Math.round(n * 100) / 100;
const zero = (): Ranked => ({ exceptions: 0, rules: 0, inventory: 0, speaker: 0 });

/** A sentence's syllables: its words', punctuation left out. */
export const sentenceSyllables = (s: string): number =>
  s
    .split(/\s+/)
    .map((w) => w.replace(/[.,?!;:]/g, ""))
    .filter(Boolean)
    .reduce((n, w) => n + syllables(w), 0);

/** A candidate sentence the helper suggests, with the sections that teach it. */
export type Candidate = { ageben: string; sections: string[] };

/** A form the helper gives is a whole sentence: it ends in `.`, `?` or `!` and is no pattern (` / `, ` + `, a bare piece). */
const isSentence = (form: string): boolean => /[.?!]$/.test(form) && !/ \/ | \+ /.test(form) && !/^[-/]/.test(form);

const ENGLISH_ARTICLES: ReadonlySet<string> = new Set("a an the".split(" "));

/** An English sentence's words, lowercase, with no article. */
const englishWords = (s: string): string[] =>
  s
    .toLowerCase()
    .split(/[^\p{Ll}\d']+/u)
    .filter((w) => w && !ENGLISH_ARTICLES.has(w));

/** Whether a doc example's English says every word of the analysed English (*Thank you.* in *Thank you, that meant a lot to me.*). */
const saysAll = (example: string, english: string): boolean => {
  const has = new Set(englishWords(example));
  return englishWords(english).every((w) => has.has(w));
};

/**
 * Every whole sentence an analysis suggests for its English: each suggestion's form that is one (a recipe row's
 * sentence), and each doc example whose English says every word of the analysed English. Another doc example only
 * shows its section's pattern with other words, so it is no candidate. Sections merged.
 */
export function candidates(analysis: Analysis, english: string): Candidate[] {
  const out = new Map<string, Set<string>>();
  const add = (ageben: string, sections: readonly string[]) => out.set(ageben, new Set([...(out.get(ageben) ?? []), ...sections]));
  for (const clause of analysis.clauses) {
    for (const s of [...clause.detectors, ...clause.slots.flatMap((slot) => slot.suggestions)]) {
      if ("form" in s && typeof s.form === "string" && isSentence(s.form)) add(s.form, suggestionLinks(s));
      if ("example" in s && s.example && saysAll(s.example.english, english)) add(s.example.form, [s.example.link]);
    }
  }
  return [...out].map(([ageben, sections]) => ({ ageben, sections: [...sections] }));
}

/**
 * Why a candidate is not confirmed for its English, or undefined when it is: the parser takes it, every word is in the
 * lexicon, the helper's check finds no content word the English did not suggest and no missing holder, and the reader
 * reads it with nothing unread.
 */
export function unconfirmed(english: string, ageben: string, tables: ClassifyTables, data: HelperData, analysis: Analysis): string | undefined {
  const v = verifyDraft(english, ageben, tables, data, analysis);
  if (v.error) return `does not parse: ${v.error}`;
  if (v.unknown.length) return `not in the lexicon: ${v.unknown.map((u) => u.raw).join(", ")}`;
  const checks = (v.words ?? []).filter((w) => w.check);
  if (checks.length) return `the English did not suggest ${checks.map((w) => w.raw).join(", ")}`;
  if (v.missingHolder?.length) return `someone else's stance with no holder: ${v.missingHolder.join(", ")}`;
  try {
    const unread = allReadings(readText(ageben, tables)).flatMap((r) => r.unread);
    if (unread.length) return `the reader leaves ${unread.length} unread`;
  } catch (error) {
    // Only the reader's rejection is the candidate's; anything else is a bug and throws.
    if (!isParseRejection(error)) throw error;
    return `the reader refuses it: ${error.message}`;
  }
  return undefined;
}

/** One example of the sayable route: the shortest candidate the parser and the reader confirm, and how many were tried. */
export type SayableExample = { english: string; tried: number; confirmed?: Candidate & { syllables: number } };

/** The sayable route's examples: every candidate of each example's analysis confirmed in one pass over the examples. */
export function sayableExamples(spec: FeatureSpec, data: HelperData = loadHelperData(), tables: ClassifyTables = loadDefaultTables()): SayableExample[] {
  return spec.examples.map((english) => {
    const analysis = analyzeEnglish(data, english);
    const all = candidates(analysis, english);
    const ok = all
      .filter((c) => unconfirmed(english, c.ageben, tables, data, analysis) === undefined)
      .map((c) => ({ ...c, syllables: sentenceSyllables(c.ageben) }))
      .sort((a, b) => a.syllables - b.syllables || a.ageben.localeCompare(b.ageben));
    return { english, tried: all.length, ...(ok[0] ? { confirmed: ok[0] } : {}) };
  });
}

/** The sayable route, when an example is confirmed: no exception, rule or inventory, and the speaker the median confirmed syllables times the rate. */
export function sayableRoute(examples: readonly SayableExample[], rate: number): Route | undefined {
  const ok = examples.flatMap((e) => (e.confirmed ? [e.confirmed] : []));
  if (!ok.length) return undefined;
  return {
    kind: "sayable",
    name: `already sayable, for ${ok.length} of ${examples.length} examples: a recipe, no form`,
    terms: { ...zero(), speaker: round(median(ok.map((c) => c.syllables)) * rate) },
    lines: examples.map((e) => (e.confirmed ? `"${e.english}" -> \`${e.confirmed.ageben}\` (${e.confirmed.syllables} syllables; ${e.confirmed.sections.join(", ")})` : `"${e.english}": no confirmed suggestion of ${e.tried} tried`)),
  };
}

const lower = (s: string): string => s.toLowerCase();
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whether a hole's predicted reading matches the job: each of its values but `plain` is one of the spec's values, or words of its job sentence. */
export function holeMatches(hole: Hole, spec: FeatureSpec): boolean {
  const values = hole.reading.split(", ").filter((v) => v !== "plain");
  const given = new Set(spec.values.map(lower));
  return values.length > 0 && values.every((v) => given.has(lower(v)) || new RegExp(`\\b${escape(lower(v))}\\b`).test(lower(spec.job)));
}

/** A hole route: the predicted cell, no exception, rule or inventory, and its syllables times the job's rate. */
export function holeRoute(h: Hole, rate: number): Route {
  return {
    kind: "hole",
    name: `hole: ${h.family} ${h.set} \`${h.spelling}\` (${h.state}${h.row ? ` ${h.row}` : ""}, ${h.position}): "${h.reading}"${h.job ? ` (${h.job})` : ""}`,
    terms: { ...zero(), speaker: round(syllables(h.spelling) * rate) },
    lines: [`predicted by ${h.paradigm}`],
  };
}

/**
 * A fill or eviction route: the move, and what it adds to each ranked term of its family. When the family's terms
 * count no member of the fill's set (`namedSets`), the job's own syllables times its rate are added to the speaker
 * term, so the route weighs the job as a hole route does.
 */
export function moveRoute(f: Found, fill: { set: string; job: string }, rate: JobRate, counted: boolean): Route {
  invariant(f.kind === "fill" || f.kind === "evict", () => `design search: a feature route from a ${f.kind} move`);
  const terms = Object.fromEntries(RANKED_TERMS.map((t) => [t, round(f.after[t] - f.before[t])])) as Ranked;
  const form = f.candidate.trade?.[fill.set]?.[fill.job];
  invariant(form !== undefined, () => `design search: ${f.name} gives the job ${fill.job} no spelling`);
  if (!counted) terms.speaker = round(terms.speaker + syllables(form) * rate.rate);
  return { kind: f.kind, name: f.name, terms, lines: [`at the job's rate ${rate.rate}${counted ? "" : "; its set counts under no family's speaker term, so the job's own syllables are added"}`, ...(f.why ?? [])] };
}

/** A route's terms as additions: `exceptions +0, rules +0, inventory +1, speaker +2.5`. */
export const termsLine = (t: Ranked): string => RANKED_TERMS.map((k) => `${k} ${t[k] < 0 ? "" : "+"}${t[k]}`).join(", ");

/** The routes in the cost order: the first ranked term that differs decides, then the fixed order. */
export function sortRoutes(routes: readonly Route[]): Route[] {
  const cmp = (a: Route, b: Route): number => {
    for (const t of RANKED_TERMS) if (a.terms[t] !== b.terms[t]) return a.terms[t] - b.terms[t];
    return ROUTE_ORDER.indexOf(a.kind) - ROUTE_ORDER.indexOf(b.kind);
  };
  return [...routes].sort(cmp);
}

// ── Fill and eviction ──

/** A set a fill may go in: its family, and the tuple its paradigm names the job by when the spec's values give one. */
export type FillTarget = { family: string; set: string; tuple?: string; job: string };

/** The tuple of a paradigm the spec's values give: each dimension's value among them, else its plain value; undefined when none is among them. */
export function specTuple(p: Paradigm, values: readonly string[]): string | undefined {
  const given = new Set(values.map(lower));
  let matched = false;
  const ids: string[] = [];
  for (const d of p.dimensions) {
    const hit = Object.values(d.values).find((v) => given.has(lower(v.english)));
    const plain = Object.values(d.values).find((v) => v.job === "");
    const v = hit ?? plain;
    if (!v) return undefined;
    matched ||= hit !== undefined;
    ids.push(valueId(v));
  }
  return matched ? tupleOf(ids) : undefined;
}

/**
 * The sets the fill and eviction routes search, one search each: with values, the sets of each paradigm they give a
 * tuple in; else, or when they give none, every set of the families that can move. A set two families share is searched
 * under the first. A tuple the paradigm already names is no fill, and is noted.
 */
export function fillTargets(inputs: readonly MoveInput[], spec: FeatureSpec, notes: string[]): FillTarget[] {
  const seen = new Set<string>();
  const all: FillTarget[] = [];
  const tupled: FillTarget[] = [];
  for (const input of inputs) {
    const family = input.families[0]!;
    for (const set of new Set(input.spaces.filter((s) => s.cells.length).map((s) => s.set))) {
      if (seen.has(set)) continue;
      seen.add(set);
      const jobs = membersByJob(input.design.inventory, set);
      let job = "feature";
      for (let n = 2; Object.hasOwn(jobs, job); n++) job = `feature${n}`;
      all.push({ family, set, job });
      for (const p of input.paradigms.filter((x) => x.sets.includes(set))) {
        const tuple = spec.values.length ? specTuple(p, spec.values) : undefined;
        if (tuple === undefined) continue;
        if (p.names[tuple] !== undefined) notes.push(`${set} already spells ${tuple} as ${p.names[tuple]}: no fill`);
        else tupled.push({ family, set, tuple, job: tuple.split(" + ").every((id) => /^\p{L}*$/u.test(id)) ? tuple.split(" + ").join("") || job : job });
      }
    }
  }
  return tupled.length ? tupled : all;
}

// ── The run ──

export type FeatureReport = { spec: FeatureSpec; rate: JobRate; routes: Route[]; examples: SayableExample[]; notes: string[]; criteria: string[] };

/** A spec's families that the run refuses: one not in the rows, or one not searchable. */
export class FeatureRefusal extends Error {}

/** The feature criteria's titles, from their page's `##` headings. */
export function featureCriteria(page: string = readFileSync(join(REPO_ROOT, CRITERIA_PAGE), "utf8")): string[] {
  const titles = [...page.matchAll(/^## (.+)$/gm)].map((m) => m[1]!.replace(/\s*\{#[^}]*\}\s*$/, "").trim());
  invariant(titles.length, () => `design search: ${CRITERIA_PAGE} has no ## criterion`);
  return titles;
}

export type FeatureOptions = { limit?: number; data?: HelperData; tables?: ClassifyTables; design?: Design; table?: RateTable };

/** Runs every route of a spec and sorts them: the report of `--feature`. */
export async function runFeature(spec: FeatureSpec, options: FeatureOptions = {}): Promise<FeatureReport> {
  const design = options.design ?? treeDesign();
  const table = options.table ?? treeRates();
  const rate = jobRate(spec);
  const notes: string[] = [];
  if (rate.source === "band") notes.push(`rate: ${rate.rate}, the ${spec.band} median (the band prior); estimate the job with npm run job-frequency -- --job "${spec.job}" --band ${spec.band} and give it as rate:`);
  const examples = sayableExamples(spec, options.data, options.tables);
  const routes: Route[] = [];
  const sayable = sayableRoute(examples, rate.rate);
  if (sayable) routes.push(sayable);
  const dims = familyDimensions(design);
  const unknown = spec.families.filter((f) => !dims.some((d) => d.family === f));
  if (unknown.length) throw new FeatureRefusal(`no family ${unknown.join(", ")}`);
  const unsearchable = dims.filter((d) => spec.families.includes(d.family) && d.notSearchable);
  if (unsearchable.length) throw new FeatureRefusal(unsearchable.map((d) => `${d.family} is not searchable: ${d.notSearchable}`).join("; "));
  const chosen = dims.filter((d) => !d.notSearchable && (!spec.families.length || spec.families.includes(d.family)));
  const spaces = new Map(chosen.map((d) => [d.family, familySpace(design, d.family, { table })]));
  const holes = findHoles(chosen, spaces, table).filter((h) => holeMatches(h, spec));
  routes.push(...holes.map((h) => holeRoute(h, rate.rate)));
  const cost = designCost(design, table);
  const inputs = chosen.map((d) => familyInput([d.family], { design, table, cost }));
  const targets = fillTargets(inputs, spec, notes);
  notes.push(`fill and eviction: searched ${targets.length} set${targets.length === 1 ? "" : "s"} of ${chosen.length} ${chosen.length === 1 ? "family" : "families"}${targets.some((t) => t.tuple) ? ", each at the tuple the values give" : ", the job unpredicted"}`);
  for (const target of targets) {
    const base = inputs.find((i) => i.families[0] === target.family)!;
    const fill = { set: target.set, job: target.job, rate: thousandth(rate.rate), ...(target.tuple !== undefined ? { tuple: target.tuple } : {}) };
    const input: MoveInput = { ...base, fill };
    const r = await searchMoves(input, { check: (c) => checkCandidate(design, c, input.pins, { table }), limit: options.limit ?? 3, fillsOnly: true });
    const counted = Object.values(base.named).some((sets) => sets.includes(target.set));
    // A fill into a matched hole's cell is that hole's route, listed once.
    const atHole = (f: Found) => f.kind === "fill" && holes.some((h) => h.set === target.set && h.spelling === f.candidate.trade?.[target.set]?.[target.job]);
    routes.push(...r.fills.filter((f) => !atHole(f)).map((f) => moveRoute(f, fill, rate, counted)));
    notes.push(...r.notes);
  }
  return { spec, rate, routes: sortRoutes(routes), examples, notes, criteria: featureCriteria() };
}

/** The report's lines: the job and its rate, each route cheapest first with its terms, the notes, and the feature criteria unanswered. */
export function featureLines(r: FeatureReport): string[] {
  const lines = [
    `feature: ${r.spec.job} (${r.spec.band})`,
    `rate: ${r.rate.rate} per 1,000 sentences${r.rate.low !== r.rate.high ? ` (low ${r.rate.low}, high ${r.rate.high})` : ""}, ${r.rate.source === "spec" ? "from the spec" : "estimated by band"}`,
    `${r.routes.length} route${r.routes.length === 1 ? "" : "s"}, cheapest first by the cost order:`,
  ];
  r.routes.forEach((route, i) => lines.push(`${i + 1}. ${route.name}`, `   ${termsLine(route.terms)}`, ...route.lines.map((l) => `   ${l}`)));
  if (!r.routes.some((x) => x.kind === "sayable")) lines.push("not sayable: no example has a helper suggestion the parser and the reader confirm", ...r.examples.map((e) => `   "${e.english}": ${e.tried} tried`));
  if (r.notes.length) lines.push("notes:", ...r.notes.map((n) => `  ${n}`));
  lines.push(`feature criteria (${CRITERIA_PAGE}), unanswered: the user's to judge`, ...r.criteria.map((c) => `- [ ] ${c}`));
  return lines;
}
