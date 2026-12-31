/**
 * English → Ageben prompt, by the gloss route: the model writes a morph gloss (`z-dog | v-walk`), which the gloss
 * speller (spell.ts) spells, so the model picks words by their English and never writes Ageben. Two parts. The
 * reference (`referenceText`) is the same for every input: writing rules, how a gloss reads, every closed word and
 * pattern, and the whole vocabulary, all built from the docs and the lexicon (reference.ts). The task (`taskText`)
 * holds what is looked up for the input: the words its English may map to, recipe rows, and doc examples.
 *
 * Pure: the data comes in from the caller, so the CLI, the Inspect page and the eval build the same prompt.
 */
import { assertNever } from "../assert.js";
import { frontText, type LeafFront } from "../forms/leaf-front.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { BANDS, type Band } from "../lint/bands.js";
import type { ClassifyTables } from "../parse/classify.js";
import { renderCore, type ExamplePair, type PromptContext } from "../parse/llm-prompt.js";
import { analyzeEnglish, type Analysis, type AnalyzeOptions, type HelperData, type Slot, type Suggestion } from "./analyze.js";
import { labelsOn, rootsFor } from "./labels.js";
import { spanGloss, stems, type ReferenceRow, type ReferenceTable, type TranslationReference } from "./reference.js";

export type HelperInput = { english: string; analysis: Analysis };
/** What a prompt is built from: the analyzer's data, the doc examples, the reference, and the tables that gloss a suggestion. */
export type PromptSources = { data: HelperData; context: PromptContext; reference: TranslationReference; tables: ClassifyTables };
export type HelperPromptOptions = {
  /** Doc examples to show (default {@link EXAMPLES}; 0 for none). */
  examples?: number;
  /** The words the vocabulary lists: all of them (default), or only those looked up for the inputs. */
  vocabulary?: "all" | "found";
};

/** Doc examples shown for one input. */
const EXAMPLES = 12;
/** Recipe rows shown for one input, best first. */
const RECIPES = 14;
/** Words listed for one English word, best first. */
const WORDS_PER_SLOT = 6;
/** Patterns listed for one English word or cue. */
const PATTERNS_PER_SLOT = 3;

/**
 * How to write a gloss. Each rule restates its section: order and the `g-` predicate (clause.md), the adjective
 * after its noun (clause.md, left-bound-adjectives.md), the join after its items (joins.md#right-close), a rank join
 * before the shared adjective (comparatives.md), a restrictor after its occasions (restrictors.md), no tense mark
 * (english.md, say-tense.md), a resume with no earlier mention (pronouns.md#resume-with--r), whose
 * (social-ties.md), this and that (here-there.md), leaving out who acts (no-subject.md). A test spells every gloss here.
 */
export const WRITING_RULES: readonly string[] = [
  "One gloss word per Ageben word: a prefix for its job, then a label. `z-` subject, `d-` direct object, `b-` who receives, `v-` verb, `g-` adjective, `gl-` adjective before its noun, `h-` adverb, `w-` degree, `th-` the speaker's stance, `y-` turn word, `x-` link to the sentence before. A label takes any prefix: `z-walk` *a walk*, `v-walk` *walks*. A hook (`in`, `used-by`) has no prefix. The noun a relation or hook points at takes `bl-` and comes right after it: `z-Azozon | v-sleep | [in | bl-house]`.",
  "Order: subject, direct object, verb, then who receives: `z-Azozon | d-book | v-give | b-Alazun`. An adjective follows its noun. A `w-` word comes right before the word it grades.",
  "A join comes after all its items: `[z-Azozon | z-Alazun | z-and] | v-walk`. A comparison is both items, the rank join, then the shared adjective: `[z-Azozon | z-Alazun | z-rank/more | g-big]`. A restrictor (*only when*, *never*) comes after its occasions.",
  "Brackets `[ … | … ]` only show which words belong together. The program reads the grouping from the order, so order matters and brackets do not.",
  "*Is* has no word: an adjective or a noun label on `g-` is the whole predicate. `z-Azozon | g-sleepy` *Azozon is sleepy*, `z-Azozon | g-dog` *Azozon is a dog*.",
  "Articles, tense and gender have no word: *the dog walked*, *a dog walks* and *the dog will walk* are all `z-dog | v-walk`. Mark a time, a plan or a plural (`-x`) only when the English makes a point of it.",
  "*He*, *she*, *they* or *it* for someone the English has not named: `←` before the noun for its kind, *the one you know*: `z-←person | v-walk`, `d-←book`. When you can't tell what *it* is, leave it out. In a second sentence, `←` before a word of the first one points back to it: `z-dog | v-walk . z-←dog | v-run`.",
  "*I*, *you* and *you and I* are `z-speaker`, `z-listener`, `z-interlocutors`; *we* without the listener is `z-speaker-x`.",
  "*My X*, *Azozon's X*: `used-by` after the noun and its adjectives: `[z-car | g-red | [used-by | bl-speaker]]`. A person tied to a person (kin, friend, boss) takes a tie word instead: `[z-woman | [g-#-e0 | bl-speaker]]` *my sister*.",
  "A word right after a `bl-` noun describes that noun. So what you say about the subject goes before its relation, and with no verb it is the claim: `[z-dog | g-big | [used-by | bl-speaker]]` *my dog is big*, never `g-big` last. `used-by` goes before any other relation: `y-question | [z-dog | [used-by | bl-wh]] | [near | bl-speaker]` *whose dog is this?*",
  "A `th-` word is the speaker's own feeling, wish, plan or view, so it needs no `z-speaker`: `th-MAY | v-rain` *I'm not sure, it may rain*. Someone else's feeling is a `g-` word: `z-Alazun | g-angry` *Alazun is angry*. Someone else's wish or plan names them on how you know it: `z-Azozon | th-REPORTED-Azozon | th-WANT-these-days | v-walk` *I hear Azozon wants to walk*.",
  "*This X*, *that X*: `z-dog | [near | bl-speaker]`, `z-dog | [near | bl-listener]`.",
  "Nobody named as acting (*the dog was seen*): leave out the subject and keep the object: `d-dog | v-see`.",
  "Separate sentences with ` . ` and leave out the last period. Names (Azozon, Alazun, Ahelan) are labels as they are.",
  "Use the most direct label for the English, and pick by meaning: the words in parentheses in the vocabulary only help you find a root, and may fit just one of its two senses. When no label means it, say the same thing with labels that exist.",
];

const upTo = (stage: Band | undefined) => (row: ReferenceRow) => !stage || !row.band || BANDS.indexOf(row.band) <= BANDS.indexOf(stage);

function tableLines(tables: readonly ReferenceTable[], keep: (row: ReferenceRow) => boolean): string[] {
  const out: string[] = [];
  let page = "";
  for (const table of tables) {
    const rows = table.rows.filter(keep);
    if (!rows.length) continue;
    if (table.page !== page) out.push("", `## ${table.page}`);
    page = table.page;
    out.push(`### ${table.heading}`, ...rows.map((r) => `- ${r.text}`));
  }
  return out;
}

/** The part of the prompt that is the same for every input. `roots` limits the vocabulary to those forms. */
export function referenceText(reference: TranslationReference, options: { stage?: Band | undefined; roots?: ReadonlySet<string> } = {}): string {
  const { stage, roots } = options;
  const vocabulary = reference.vocabulary.filter((v) => !roots || roots.has(v.form));
  return [
    "You translate English into Ageben, a constructed language. You write each sentence as a one-line gloss, and a program spells the Ageben from it: you choose words by their English labels and put them in order. Only the labels below can be spelled.",
    "",
    "# How to write the gloss",
    "",
    ...WRITING_RULES.map((rule) => `- ${rule}`),
    "",
    renderCore().replace(/^## /gm, "# "),
    "",
    "# Closed words and patterns",
    "",
    "Each line is one row of a table: glosses in backticks, with what they mean. `+` and `…` stand for a word you put there.",
    ...tableLines(reference.closed, upTo(stage)),
    "",
    "## Words shown by an example",
    "",
    ...reference.more.filter(upTo(stage)).map((r) => `- ${r.text}`),
    "",
    "# Vocabulary",
    "",
    "Each line is one root: its everyday sense / its abstract sense [labels it has only on one prefix] (search words, not labels). Use a sense as the label, on any prefix.",
    "",
    ...vocabulary.map((v) => v.line),
  ].join("\n");
}

/** The front a content word's class gives its labels. */
const CLASS_FRONT: Partial<Record<Slot["cls"], LeafFront>> = { noun: ROLE.subject, verb: ROLE.verb, adjective: ROLE.adjective, adverb: ROLE.adverb };

/** The roots a suggestion builds on, by form. */
function rootsOf(s: Suggestion): string[] {
  switch (s.kind) {
    case "lexicon":
      return [s.form];
    case "role":
      return [s.root, ...(s.modifier ? [s.modifier.root] : [])];
    case "live":
      return s.parts.map((p) => p.form);
    case "class":
      return [s.animal, s.qualifier].flatMap((r) => (r ? [r.form] : []));
    case "job":
    case "entry":
    case "detector":
      return [];
    default:
      return assertNever(s, "suggestion kind");
  }
}

/** A suggestion as glosses, and whether they are a word's own sense (`exact`), only related, or a grammar pattern. */
function suggestionGloss(s: Suggestion, slot: Slot, tables: ClassifyTables): { glosses: string[]; fit: "exact" | "related" | "pattern" } {
  const spelled = (form: string | undefined, fit: "exact" | "related" | "pattern") => ({ glosses: form ? [spanGloss(form, tables, "extraNoun")].flatMap((g) => g ?? []) : [], fit });
  switch (s.kind) {
    case "lexicon": {
      if (s.name) return spelled(s.word, "exact");
      const labels = labelsOn(CLASS_FRONT[slot.cls] ?? ROLE.subject, s, tables);
      // A search word more often leads to a root's abstract sense (*stay*: rest, not in-bed), so that label comes first.
      return s.tier === "root" || s.tier === "compound" ? { glosses: labels, fit: "exact" } : { glosses: labels.reverse(), fit: "related" };
    }
    case "role":
    case "live":
      return spelled(s.form, "related");
    case "class":
      return spelled(s.phrase, "related");
    case "job":
    case "entry":
      return spelled(s.phrase ?? s.form, "pattern");
    case "detector":
      return spelled(s.form ?? s.example?.form, "pattern");
    default:
      return assertNever(s, "suggestion kind");
  }
}

/** What the analyzer found for each English word: its labels, then the patterns its cue may call for. */
export function wordLines(analysis: Analysis, tables: ClassifyTables, data: HelperData): string[] {
  return analysis.clauses.flatMap((clause) =>
    clause.slots.flatMap((slot) => {
      if (slot.skipped) return [];
      const by = { exact: new Set<string>(), related: new Set<string>(), pattern: new Set<string>() };
      for (const s of slot.suggestions) {
        const { glosses, fit } = suggestionGloss(s, slot, tables);
        for (const g of glosses) by[fit].add(g);
      }
      // The analyzer looks a word up by its own class; a word with no root gets the leads of any class.
      if (!by.exact.size && !by.related.size && slot.cls in CLASS_FRONT) {
        for (const s of rootsFor(slot.lemma, data).leads) for (const g of labelsOn(CLASS_FRONT[slot.cls]!, s, tables).reverse()) by.related.add(g);
      }
      const list = (glosses: Iterable<string>, count: number) => [...glosses].slice(0, count).map((g) => `\`${g}\``).join(", ");
      const parts = [
        by.exact.size ? list(by.exact, WORDS_PER_SLOT) : "",
        by.related.size ? `related, only if the sense fits: ${list([...by.related].filter((g) => !by.exact.has(g)), WORDS_PER_SLOT)}` : "",
        by.pattern.size ? `patterns: ${list(by.pattern, PATTERNS_PER_SLOT)}` : "",
      ].filter(Boolean);
      return parts.length ? [`- *${slot.text}*: ${parts.join("; ")}`] : slot.suggestions.length ? [] : [`- *${slot.text}*: no word of its own; say it another way`];
    }),
  );
}

/** Rarity of each stem over a set of texts, so a shared *the* counts for nothing and a shared *borrow* for much. */
function rarity(sets: readonly ReadonlySet<string>[]): (stem: string) => number {
  const df = new Map<string, number>();
  for (const set of sets) for (const s of set) df.set(s, (df.get(s) ?? 0) + 1);
  return (s) => (df.has(s) ? Math.log(sets.length / df.get(s)!) : 0);
}

/** The recipe rows whose English shares the most, rarest first, with an input; a row that shares nothing is never shown. */
export function recipeRows(english: string, recipes: readonly ReferenceTable[], stage?: Band, count = RECIPES): ReferenceRow[] {
  const rows = recipes.flatMap((t) => t.rows).filter(upTo(stage));
  const sets = rows.map((r) => new Set(r.cues));
  const weight = rarity(sets);
  const wanted = new Set(stems(english));
  return rows
    .map((row, k) => ({ row, score: [...sets[k]!].reduce((sum, s) => sum + (wanted.has(s) ? weight(s) : 0), 0) / Math.sqrt(4 + sets[k]!.size) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((r) => r.row);
}

/**
 * Doc examples for an input, picked one at a time: each next one shares the most with the input, by rarity, in its
 * English stems and in the labels the analyzer found, less for what the ones before already show.
 */
export function selectHelperExamples(english: string, labels: ReadonlySet<string>, index: readonly ExamplePair[], count: number): ExamplePair[] {
  const same = english.trim().toLowerCase();
  const pool = index.filter((p) => p.sentence.trim().toLowerCase() !== same);
  const sets = pool.map((p) => new Set([...stems(p.sentence), ...(p.gloss.match(/[^\s|[\]]+/g) ?? []).map((leaf) => `=${bareLabel(leaf)}`)]));
  const weight = rarity(sets);
  const wanted = new Set([...stems(english), ...[...labels].map((l) => `=${bareLabel(l)}`)]);
  const shown = new Map<string, number>();
  const picked: ExamplePair[] = [];
  const left = new Set(pool.keys());
  while (picked.length < count) {
    let best = -1;
    let top = 0;
    for (const k of left) {
      let score = -0.02 * sets[k]!.size;
      for (const s of sets[k]!) if (wanted.has(s)) score += weight(s) / (1 + 1.5 * (shown.get(s) ?? 0));
      if (score > top) [best, top] = [k, score];
    }
    if (best < 0) break;
    left.delete(best);
    picked.push(pool[best]!);
    for (const s of sets[best]!) shown.set(s, (shown.get(s) ?? 0) + 1);
  }
  return picked;
}

const FRONTS = [ROLE.verb, ROLE.adjective, ROLE.adverb, ROLE.subject].map(frontText);
/** A gloss word without a role prefix, so an example with `z-walk` counts for *walks*. */
const bareLabel = (leaf: string): string => {
  const front = FRONTS.find((f) => leaf.startsWith(`${f}-`));
  return front ? leaf.slice(front.length + 1) : leaf;
};

/** The part of the prompt that is about the inputs: what was looked up for each, and what to reply. */
export function taskText(inputs: readonly HelperInput[], sources: PromptSources, options: HelperPromptOptions = {}): string {
  const { reference, context, tables, data } = sources;
  const several = inputs.length > 1;
  const out: string[] = ["# Task", "", "Write the gloss for the English. Keep who does what, negation and the speaker's stance; add nothing the English does not say. What follows was looked up by matching words, not meaning: take what fits and leave the rest.", ""];
  const seen = new Set<string>();
  const fresh = (line: string) => !seen.has(line) && Boolean(seen.add(line));
  inputs.forEach(({ english, analysis }, k) => {
    out.push(`## ${several ? `${k + 1}. ` : ""}${english}`, "");
    const words = wordLines(analysis, tables, data);
    if (words.length) out.push("Words:", "", ...words, "");
    const recipes = recipeRows(english, reference.recipes, analysis.stage).map((r) => `- ${r.text}`).filter(fresh);
    if (recipes.length) out.push("Ways to say it:", "", ...recipes, "");
    const labels = new Set(words.flatMap((line) => [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]!)));
    const examples = selectHelperExamples(english, labels, context.index, options.examples ?? EXAMPLES)
      .map((p) => `- "${p.sentence}" = \`${p.gloss}\``)
      .filter(fresh);
    if (examples.length) out.push("Sentences from the grammar:", "", ...examples, "");
  });
  const shape = "GLOSS: …";
  out.push(
    several
      ? `Think briefly about each, then end with one line per English line, starting with its number: \`1 ${shape}\`.`
      : `Think briefly, then end with exactly one line: \`${shape}\``,
    "",
    ...inputs.map(({ english }, k) => (several ? `${k + 1} English: "${english}"` : `English: "${english}"`)),
  );
  return out.join("\n");
}

/** The glosses a reply gives, by input: the last `GLOSS:` line, or for several inputs the last one with each number. */
export function replyGlosses(reply: string, count: number): (string | undefined)[] {
  const lines = reply.split("\n").flatMap((line) => {
    const m = /^\W*(\d+)?\W*GLOSS:\W*(.*)$/.exec(line.replace(/\*\*/g, ""));
    return m ? [{ k: m[1] ? Number(m[1]) : undefined, gloss: m[2]!.replace(/`/g, "").trim() }] : [];
  });
  return Array.from({ length: count }, (_, k) => lines.filter((l) => count === 1 || l.k === k + 1).at(-1)?.gloss);
}

/** The message that sends a gloss back when it does not spell, or may not say what its writer meant (`Spelled.warning`). */
export function retryText(gloss: string, error: string): string {
  return `Your last reply was \`GLOSS: ${gloss}\`. The program says: ${error}.\nFix it (or, if it only says how a part reads and you mean that, keep it), and reply again in the same format.`;
}

/** The whole prompt for `inputs`. */
export function buildHelperPrompt(inputs: readonly HelperInput[], sources: PromptSources, options: HelperPromptOptions = {}): string {
  const stage = inputs.find((i) => i.analysis.stage)?.analysis.stage;
  const roots = options.vocabulary === "found" ? new Set(inputs.flatMap((i) => i.analysis.clauses.flatMap((c) => c.slots.flatMap((s) => s.suggestions.flatMap(rootsOf))))) : undefined;
  return `${referenceText(sources.reference, { stage, ...(roots ? { roots } : {}) })}\n\n${taskText(inputs, sources, options)}\n`;
}

/** Analyze each English line, then build the prompt: shared by the CLI and the Inspect page. */
export function promptForEnglish(texts: readonly string[], sources: PromptSources, options: HelperPromptOptions & AnalyzeOptions = {}): string {
  const { stage, ...prompt } = options;
  return buildHelperPrompt(texts.map((english) => ({ english, analysis: analyzeEnglish(sources.data, english, { stage }) })), sources, prompt);
}
