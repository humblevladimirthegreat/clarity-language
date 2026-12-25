/**
 * English → Ageben prompt: the analyzer's skeleton for each input, short writing rules, the gloss core of the Ageben → English prompt (so the
 * model can read the examples), reader notes for the sections the analyzer points at, and doc
 * examples picked by the roots, forms, constructions and English words they share with the
 * input, and the cheat sheet tables of the subsystems it reaches (closed forms). Pure: the analyzer
 * data and the example index come in from the caller, so the CLI and the Inspect page build the
 * same prompt.
 */
import { assertNever, invariant } from "../assert.js";
import { BANDS } from "../lint/learning-order.js";
import { GLOSS_READER, renderCore, type ExamplePair, type PromptContext } from "../parse/llm-prompt.js";
import { analyzeEnglish, type Analysis, type AnalyzeOptions, type HelperData, type Suggestion } from "./analyze.js";
import { analysisLines } from "./describe.js";
import { writtenRole } from "./detectors.js";
import { paradigmLines, type ParadigmBlock } from "./paradigms.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { onEnding } from "../forms/word-endings.js";

export type HelperInput = { english: string; analysis: Analysis };
export type HelperPromptOptions = {
  /** Doc examples to show (default 6; 0 for none). */
  examples?: number;
  /** The section-rules section: each linked section's agent summary and form lines (default on; off gives the prompt without it). */
  summaries?: boolean;
};

/** Leads are guesses, so a doc example sharing one counts for less. */
const LEAD_TIERS = new Set(["alias", "synonym", "broader", "route", "live"]);
/** An English word counts for less than a root or construction: the doc sentences are short and share many. */
const ENGLISH_WEIGHT = 0.5;
/** Score lost per character an example adds: its Ageben and the reader notes it brings that are not shown yet. Tuned with the weights below. */
const LENGTH_COST = 0.005;
/** Shown even when nothing new is covered, so the model sees more than one sentence (when two share anything). */
const MIN_EXAMPLES = 2;
/**
 * A construction some doc example uses in a section the analysis links, or in the section of a shown
 * closed-forms row: wanted at these weights, since the analysis reaches a construction through its
 * page more often than through its home anchor. Tuned on *frame shown* against prompt size
 * (english-helper.md, free metrics); they choose examples but never add one.
 */
const TAUGHT_WEIGHT = 0.25;
const BLOCK_TAUGHT_WEIGHT = 0.1;
/**
 * Characters of cheat sheet lines the closed-forms section may hold. The bound on that section,
 * rather than characters per self-contained sentence (english-helper.md, decisions).
 */
export const PARADIGM_CAP = 6000;
/** Characters of summary and form lines the section-rules section may hold, the sibling of {@link PARADIGM_CAP}. */
export const SUMMARY_CAP = 6000;

/** Every root stem a suggestion builds on (`root:`), and every grammar-row word it spells (`word:`). */
function suggestionFeatures(s: Suggestion): [string, number][] {
  const lead = LEAD_TIERS.has(s.tier) ? 0.5 : 1;
  const words = (form: string): [string, number][] =>
    form
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 3)
      .map((w) => [`word:${w}`, 1]);
  switch (s.kind) {
    case "lexicon":
      return [[`root:${s.form}`, lead]];
    case "role":
      return [[`root:${s.root}`, lead], ...(s.modifier ? [[`root:${s.modifier.root}`, lead] as [string, number]] : [])];
    case "live":
      return s.parts.map((p) => [`root:${p.form}`, lead]);
    case "class":
      return [s.animal, s.qualifier].filter((r) => r != null).map((r) => [`root:${r.form}`, lead]);
    case "job":
    case "entry":
      return words(s.form);
    case "detector":
      return [];
  }
}

/** The sections a suggestion points at, without the role-letter link every noun and verb carries. */
function suggestionLinks(s: Suggestion): string[] {
  switch (s.kind) {
    case "lexicon":
      return s.anchor ? [s.anchor] : [];
    case "class":
    case "detector":
      return s.links;
    case "role":
    case "live":
    case "job":
    case "entry":
      return [s.link];
    default:
      return assertNever(s, "suggestion kind");
  }
}

const CONTENT = new Set(["noun", "verb", "adjective", "adverb"]);

/** The sections (`page.md#slug`) that enclose a doc example, from its `page.md:line` source. */
function exampleSections(pair: ExamplePair, data: HelperData): string[] {
  const colon = pair.source.lastIndexOf(":");
  const page = pair.source.slice(0, colon);
  const line = Number(pair.source.slice(colon + 1));
  invariant(colon > 0 && Number.isInteger(line), `example source is not page.md:line: ${pair.source}`);
  return (data.sectionLines?.get(page) ?? []).filter(([, start, end]) => line >= start && line < end).map(([slug]) => `${page}#${slug}`);
}

/**
 * What the input asks of an example: feature → how much it counts (before rarity). With `data` and
 * `pool`, it also wants the constructions the pool's examples use in a linked section, and (less) in
 * the section of a shown closed-forms row, links compared in canonical form.
 */
function inputFeatures(
  inputs: readonly HelperInput[],
  anchors: ReadonlyMap<string, string>,
  data?: HelperData,
  pool: readonly ExamplePair[] = [],
): { wanted: Map<string, number>; links: Set<string>; secondary: Set<string> } {
  const wanted = new Map<string, number>();
  const want = (feature: string, weight: number) => wanted.set(feature, Math.max(weight, wanted.get(feature) ?? 0));
  const links = new Set<string>();
  for (const { analysis } of inputs) {
    for (const clause of analysis.clauses) {
      const suggestions = [...clause.detectors, ...clause.slots.flatMap((slot) => slot.suggestions)];
      for (const s of suggestions) {
        for (const [feature, weight] of suggestionFeatures(s)) want(feature, weight);
        for (const link of suggestionLinks(s)) links.add(link);
      }
      for (const slot of clause.slots) {
        if (!slot.skipped && CONTENT.has(slot.cls) && slot.lemma.length >= 3) want(`on:${slot.lemma.toLowerCase()}`, ENGLISH_WEIGHT);
      }
    }
  }
  const canonical = data?.canonical ?? new Map<string, string>();
  const canon = (link: string) => canonical.get(link) ?? link;
  const linked = new Set([...links].map(canon));
  for (const [id, anchor] of anchors) if (linked.has(canon(anchor))) want(`c:${id}`, 1);
  // Wanted only to choose among examples: they never add one past what the features above call for.
  const secondary = new Set<string>();
  if (data?.sectionLines && pool.length) {
    const blockLinks = new Set(shownBlockRows(inputs, data).flatMap((row) => row.links));
    for (const pair of pool) {
      const sections = exampleSections(pair, data);
      const weight = sections.some((s) => linked.has(s)) ? TAUGHT_WEIGHT : sections.some((s) => blockLinks.has(s)) ? BLOCK_TAUGHT_WEIGHT : 0;
      if (weight === 0) continue;
      for (const id of pair.constructions) {
        const feature = `c:${id}`;
        if (!wanted.has(feature)) secondary.add(feature);
        want(feature, weight);
      }
    }
  }
  return { wanted, links, secondary };
}

/** The sections the analysis links (`page.md#id`), without the role-letter link every noun and verb carries. */
export function promptLinks(inputs: readonly HelperInput[]): Set<string> {
  return inputFeatures(inputs, new Map()).links;
}

/**
 * The closed-forms lines: the cheat sheet tables of the sheets a linked section reaches, nearest
 * first (a table with a row that links a linked section, then the other tables on the linked
 * pages, then the rest of those sheets), smallest first within each, up to {@link PARADIGM_CAP}.
 * A staged analysis keeps only the rows of its band and below.
 */
export function closedFormLines(inputs: readonly HelperInput[], data: HelperData): string[] {
  return closedForms(inputs, data).lines;
}

/** The rows of the closed-forms section, with their links (canonical sections). */
function shownBlockRows(inputs: readonly HelperInput[], data: HelperData): ParadigmBlock["rows"] {
  const { lines, blocks } = closedForms(inputs, data);
  const shown = new Set(lines);
  return blocks.flatMap((b) => b.rows.filter((r) => shown.has(r.lean)));
}

function closedForms(inputs: readonly HelperInput[], data: HelperData): { lines: string[]; blocks: ParadigmBlock[] } {
  if (!data.paradigms?.length) return { lines: [], blocks: [] };
  const canonical = data.canonical ?? new Map<string, string>();
  const links = [...promptLinks(inputs)].map((l) => canonical.get(l) ?? l);
  const bands = inputs.flatMap(({ analysis }) => (analysis.stage ? [BANDS.indexOf(analysis.stage)] : []));
  const max = bands.length ? Math.min(...bands) : BANDS.length;
  const blocks = data.paradigms
    .map((b) => ({ ...b, rows: b.rows.filter((r) => !r.band || BANDS.indexOf(r.band) <= max) }))
    .filter((b) => b.rows.length);
  return { lines: paradigmLines(blocks, links, "sheet", "lean", PARADIGM_CAP, "nearest"), blocks };
}

/**
 * The section-rules lines: for each section the analysis links that has an agent summary, in
 * {@link promptLinks} order, its anchor and summary, then its row blocks' `form` and `family` lines
 * indented. A section reached by two of its ids is shown once; a section that does not fit under
 * {@link SUMMARY_CAP} is left out and the later ones still tried, as the closed forms do.
 */
export function summaryLines(inputs: readonly HelperInput[], data: HelperData): string[] {
  if (!data.summaries?.size) return [];
  const canonical = data.canonical ?? new Map<string, string>();
  const out: string[] = [];
  const shown = new Set<string>();
  let used = 0;
  for (const link of promptLinks(inputs)) {
    const anchor = canonical.get(link) ?? link;
    const entry = data.summaries.get(link) ?? data.summaries.get(anchor);
    if (!entry || shown.has(anchor)) continue;
    shown.add(anchor);
    const lines = [`- \`${anchor}\`: ${entry.summary}`, ...entry.forms.map((form) => `  ${form}`)];
    const size = lines.reduce((n, line) => n + line.length + 1, 0);
    if (used + size > SUMMARY_CAP) continue;
    used += size;
    out.push(...lines);
  }
  return out;
}

type Indexed = { pair: ExamplePair; words: Set<string>; english: string[]; constructions: Set<string> };

function indexed(pair: ExamplePair): Indexed {
  return {
    pair,
    words: new Set(pair.ageben.toLowerCase().split(/[^a-z]+/).filter(Boolean)),
    english: pair.sentence.toLowerCase().split(/[^a-z']+/).filter(Boolean),
    constructions: new Set(pair.constructions),
  };
}

/** Whether an example has a feature. An English lemma matches its inflections (*walk* → *walks*, *walked*). */
function has(example: Indexed, feature: string): boolean {
  const colon = feature.indexOf(":");
  const kind = feature.slice(0, colon);
  const value = feature.slice(colon + 1);
  switch (kind) {
    case "root":
      return [...example.words].some((w) => w.includes(value));
    case "word":
      return example.words.has(value);
    case "c":
      return example.constructions.has(value);
    case "en":
      return example.english.some((w) => w === value || (w.startsWith(value) && w.length - value.length <= 3));
    default:
      return false;
  }
}

/** A table cell that is a phrase, not a sentence (`homam blarl` *until*): no closing punctuation. */
function fragment(pair: ExamplePair): boolean {
  return !/[.?!]$/.test(pair.ageben.trim());
}

/**
 * Greedy pick: each next example covers the most input features not already covered, weighted by
 * rarity across the index, less a small cost for length. Stops when nothing new is covered, once
 * {@link MIN_EXAMPLES} are in; an example that shares no feature with the input is never picked.
 * A fragment counts only the features no whole sentence has, so it shows a form only when no
 * sentence can. A `secondary` feature counts toward which examples are picked, but not how many:
 * that is the number the other features alone would pick. `notes` gives the reader notes an example
 * brings into the prompt; a note not yet shown counts toward its length.
 */
export function selectHelperExamples(
  wanted: ReadonlyMap<string, number>,
  index: readonly ExamplePair[],
  count: number,
  secondary: ReadonlySet<string> = new Set(),
  notes: (pair: ExamplePair) => readonly string[] = () => [],
): ExamplePair[] {
  if (count <= 0 || index.length === 0) return [];
  if (secondary.size > 0) {
    const primary = new Map([...wanted].filter(([f]) => !secondary.has(f)));
    return selectHelperExamples(wanted, index, selectHelperExamples(primary, index, count, new Set(), notes).length, new Set(), notes);
  }
  const pool = index.map(indexed);
  const hits = new Map<Indexed, string[]>();
  const df = new Map<string, number>();
  const inSentence = new Set<string>();
  for (const example of pool) {
    const found = [...wanted.keys()].filter((f) => has(example, f));
    hits.set(example, found);
    for (const f of found) df.set(f, (df.get(f) ?? 0) + 1);
    if (!fragment(example.pair)) for (const f of found) inSentence.add(f);
  }
  for (const example of pool) if (fragment(example.pair)) hits.set(example, hits.get(example)!.filter((f) => !inSentence.has(f)));
  const weight = (f: string) => (wanted.get(f) ?? 0) * Math.log(pool.length / (df.get(f) ?? pool.length));
  const covered = new Set<string>();
  const gain = (example: Indexed) => hits.get(example)!.reduce((sum, f) => sum + (covered.has(f) ? 0 : weight(f)), 0);
  const total = (example: Indexed) => hits.get(example)!.reduce((sum, f) => sum + weight(f), 0);
  const picked: Indexed[] = [];
  const shownNotes = new Set<string>();
  const length = (example: Indexed) =>
    example.pair.ageben.length + [...new Set(notes(example.pair))].reduce((sum, note) => sum + (shownNotes.has(note) ? 0 : note.length), 0);
  while (picked.length < count) {
    let top: Indexed | undefined;
    let topScore = -Infinity;
    for (const example of pool) {
      // An example that shares nothing with the input is never shown, even to fill the minimum.
      if (picked.includes(example) || hits.get(example)!.length === 0) continue;
      const g = gain(example);
      if (picked.length >= MIN_EXAMPLES && g <= 0) continue;
      // Past the new features, what the example repeats breaks ties; near-ties go to the shorter sentence.
      const score = g + 0.1 * total(example) - LENGTH_COST * length(example);
      if (score > topScore) {
        top = example;
        topScore = score;
      }
    }
    if (!top) break;
    picked.push(top);
    for (const f of hits.get(top)!) covered.add(f);
    for (const note of notes(top.pair)) shownNotes.add(note);
  }
  return picked.map((example) => example.pair);
}

/** One spelled suggestion taken apart (`role letter + root + ending`), so the rules point at the input's own words. */
function illustration(inputs: readonly HelperInput[]): string | undefined {
  for (const { analysis } of inputs) {
    for (const s of analysis.clauses.flatMap((clause) => clause.slots.flatMap((slot) => slot.suggestions))) {
      if (s.kind !== "lexicon" || !s.word || !s.role || s.name) continue;
      const letter = writtenRole(s.role);
      if (!s.word.startsWith(letter + s.form)) continue;
      const ending = s.word.slice(letter.length + s.form.length);
      if (ending.length !== 1) continue;
      return `\`${s.word}\` = role letter \`${letter}\` + root \`${s.form}\` (${JSON.stringify(s.sense)}) + ending \`-${ending}\``;
    }
  }
  return undefined;
}

/**
 * How to write a word and a clause (clause.md#who-acts-and-the-action, word-endings.md#concrete-l).
 * Plain English: a fixed Ageben word here would count as shown for every input. The order clauses
 * restate their pages: clause.md#adverbs-h and #stance-th (an `h` or `th` word sits anywhere),
 * joins.md#joins (the join after its items), comparatives.md#comparatives (both names, the rank
 * join, then the shared adjective), restrictors.md#restrictors (occasions
 * first, the restrictor last; its occasions are the run of `h` words right before it; a `w`
 * restrictor right before its adjective), comparative-arity.md#factor (the factor right after the
 * adjective).
 */
function writingRules(inputs: readonly HelperInput[]): string[] {
  const example = illustration(inputs);
  return [
    "## How to write Ageben",
    "",
    `- Each word of a sentence is one lowercase word: role letter + root + ending, with no hyphen or space${example ? ` (${example})` : ""}. The role letter is the word's job, and it is the same as the gloss prefix described below: \`z\` subject, \`d\` direct object, \`b\` extra noun that receives, \`bl\` extra noun that completes the word before it, \`v\` verb, \`g\` adjective, \`gl\` adjective before its noun, \`w\` degree, \`h\` adverb, \`th\` stance, \`y\` turn word, \`x\` link. \`th\` is one letter.`,
    `- The ending: \`${onEnding("-", ENDING.concrete)}\` for a first mention in the root's everyday, concrete sense; \`${onEnding("-", ENDING.abstract)}\` for the root's abstract sense; \`${onEnding("-", ENDING.named)}\` for a name.`,
    "- A root line in the analysis gives the root, its sense, and (after `→`) the whole word when the analyzer could build it. It guesses the role letter and ending from the English, so change them to fit your sentence.",
    "- An `alias` line is a search word for the root, not one of its senses. It spells the word both ways, `-l` with the concrete sense and `-m` with the abstract one: use the word whose sense means what the English says (*lucky* is the abstract *luck*, not the concrete *ladybug*).",
    "- A grammar line gives an English cue, the form the teaching section writes for that job (in backticks), and the section. When the form is a pattern, or the line names no form, the `e.g.` line under it is a doc sentence that uses the job: copy its shape. The examples below show many more of these forms in sentences.",
    "- Default order: subject, direct object, verb, then the extra noun that receives (who is given or told). An adjective goes right after its noun; a `w` word goes right before the word it grades; a plain `h` or `th` word may go anywhere. A relation's object takes `bl` and goes right after its `g`, `h` or `th` word (`hewem blazozon`, like Azozon); a plain `b` word is always the recipient.",
    "- Fixed places: a join comes after all its items (in a comparison: both items, then the rank join, then their shared adjective). A restrictor (*only when*, *never*, *always*) comes after its occasions, which are the whole run of `h` words right before it; with none, *only when* is *never*. A factor (*twice as*) follows the shared adjective.",
    "- End each statement with a period. Words the analysis marks as having no word of their own (articles, bare auxiliaries) are not written.",
    "",
    ...commonMistakes(),
  ];
}

/**
 * Syntax errors model drafts made with the form in the prompt (docs/meta/procedures/english-helper.md, model eval).
 * Joins: joins.md#right-close. Punctuation: sentence-linkers.md#past-a-period, digit-strings.md.
 */
function commonMistakes(): string[] {
  return [
    "### Common mistakes",
    "",
    "- A join is a whole word (role letter + vowel + ending) after its items, never its vowel on its own.",
    "- `+` and slashes (`/b/`, `w+2`) are notation for a shape: build the word, never write the notation.",
    "- No commas between words; a comma appears only inside a digit code.",
  ];
}

/**
 * Reader notes for the constructions the shown examples use. A section the analysis links can
 * home many constructions the input never needs, so the notes follow the glosses on the page.
 */
function readerNotes(examples: readonly ExamplePair[], context: PromptContext): string[] {
  const ids = new Set<string>();
  for (const pair of examples) for (const id of pair.constructions) ids.add(id);
  const out = new Set<string>();
  for (const id of [...ids].sort()) {
    const reader = context.readers.get(id);
    if (reader) out.add(reader);
  }
  return [...out];
}

function legend(examples: readonly ExamplePair[], context: PromptContext): string[] {
  const out: string[] = [];
  const labels = [...new Set(examples.flatMap((pair) => pair.labels))].sort();
  for (const label of labels) {
    const text = GLOSS_READER.labels[label] ?? context.labelGlosses.get(label);
    if (text) out.push(`- \`${label}\`: ${text}`);
  }
  const shown = examples.map((pair) => pair.gloss).join(" ");
  for (const [tail, text] of Object.entries(GLOSS_READER.tails)) {
    if (new RegExp(`[A-Za-z]\\${tail}(?![A-Za-z-])`).test(shown)) out.push(`- \`${tail}\` after a word: ${text}`);
  }
  return out;
}

/** The doc sentences the analysis shows under its lines (`e.g.`), as indexed pairs with their gloss. */
function inlineExamples(inputs: readonly HelperInput[], index: readonly ExamplePair[]): ExamplePair[] {
  const forms = new Set<string>();
  for (const { analysis } of inputs) {
    for (const clause of analysis.clauses) {
      for (const s of [...clause.detectors, ...clause.slots.flatMap((slot) => slot.suggestions)]) {
        if ((s.kind === "detector" || s.kind === "job" || s.kind === "entry") && s.example) forms.add(s.example.form);
      }
    }
  }
  return [...forms].flatMap((form) => index.find((pair) => pair.ageben === form) ?? []);
}

/** The whole prompt for `inputs` (one numbered English line each when there are several). */
export function buildHelperPrompt(
  inputs: readonly HelperInput[],
  data: HelperData,
  context: PromptContext,
  options: HelperPromptOptions = {},
): string {
  const several = inputs.length > 1;
  const englishInputs = new Set(inputs.map((input) => input.english.trim().toLowerCase()));
  const pool = context.index.filter((pair) => !englishInputs.has(pair.sentence.trim().toLowerCase()));
  const { wanted, secondary } = inputFeatures(inputs, context.anchors ?? new Map(), data, pool);
  const notes = (pair: ExamplePair) => pair.constructions.flatMap((id) => context.readers.get(id) ?? []);
  const picked = selectHelperExamples(wanted, pool, options.examples ?? 6, secondary, notes);
  // The analysis's own `e.g.` sentences follow, glossed, so the model can read the shape it copies.
  const examples = options.examples === 0 ? picked : [...picked, ...inlineExamples(inputs, pool).filter((pair) => !picked.includes(pair))];

  const out: string[] = [];
  out.push(
    several
      ? "Translate the numbered English lines below into Ageben, a constructed language you have not seen. An analyzer has looked up each English word in the Ageben lexicon and grammar; its suggestions follow. Take the words from them."
      : "Translate the English below into Ageben, a constructed language you have not seen. An analyzer has looked up each English word in the Ageben lexicon and grammar; its suggestions follow. Take the words from them.",
  );
  out.push("", ...writingRules(inputs));
  out.push("", renderCore());
  out.push("", "In the examples, each gloss word is one Ageben word, in the same order, and its prefix is that word's role letter.");

  const tags = [...legend(examples, context), ...readerNotes(examples, context).map((reader) => `- ${reader}`)];
  if (tags.length > 0) out.push("", "## Tags and constructions used here", "", ...tags);

  const closed = closedFormLines(inputs, data);
  if (closed.length > 0) {
    out.push(
      "",
      "## Closed forms",
      "",
      "The tables of closed words for the grammar the analysis points at, from the cheat sheets. Each line is one row: its forms in backticks, then their English. When the analysis names a job but not the word, take the word from here.",
      "",
      ...closed,
    );
  }

  const rules = options.summaries === false ? [] : summaryLines(inputs, data);
  if (rules.length > 0) {
    out.push(
      "",
      "## Section rules",
      "",
      "The rules of the grammar sections the analysis points at, one line each: the section, then its summary. Indented under it are the `form` and `family` lines of its grammar rows, where it has them.",
      "",
      ...rules,
    );
  }

  out.push("", "## Analysis", "");
  out.push(
    "Each slot is an English word: its word class, then one line per suggestion. A root line starts with its tier: `root` (a lexicon sense), `compound` (a dictionary compound), `overlay`, or a lead that may not fit: `alias` (a search word, not a sense), `synonym` / `broader` (WordNet: same meaning, or a kind of), `route` (built from a pattern the docs teach), `live` (a compound built on the spot). Lines under `N jobs [pick one]` are alternatives: pick by meaning. A `gap` has no suggestion.",
    "",
  );
  inputs.forEach(({ english, analysis }, k) => {
    out.push(several ? `### ${k + 1}. ${english}` : `### ${english}`, "", "```", ...analysisLines(data, analysis), "```", "");
  });
  out.pop();

  if (examples.length > 0) {
    out.push("", "## Examples", "");
    for (const pair of examples) {
      out.push(`AGEBEN: ${pair.ageben}`, `Gloss: ${pair.gloss}`, `English: "${pair.sentence}"${pair.note ? ` (${pair.note})` : ""}`, "");
    }
    out.pop();
  }

  out.push("", "## Task", "");
  out.push(
    "- Take every root and grammar form from the analysis. Never make up a root or a spelling.",
    "- The analyzer matches words, not meanings. Choosing between suggestions, and rephrasing by meaning, is your job: for a gap, say the same thing with suggested roots if you can (*a room for sleeping* for a word with no root), or leave it out and name it in the note.",
    "- Leads are guesses: use one only when its sense fits the sentence.",
    "- Keep who does what to whom, negation, and the speaker's stance. Do not add what the English does not say.",
    "- If you can run commands in the Ageben repository, check each draft before you reply: `node scripts/english-helper.mjs '<english>' --verify '<draft>'` shows the parse error, or the word-by-word gloss, any word the lexicon does not know, and under `senses:` the sense each word's ending picks beside the English word it came from. Fix every error, and every sense line marked to check. Then run `node scripts/parse.mjs --llm-prompt '<draft>'`, answer that prompt, and compare its English with the input. Revise when the meaning differs.",
  );
  const shape = "AGEBEN: <sentence> (<note>)";
  out.push(
    "",
    several
      ? `Reply with exactly one line per English line, starting with its number: \`1 ${shape}\`. The note is optional: name any English word you could not translate, or a choice the reader should know about. Nothing else.`
      : `Reply with exactly one line: \`${shape}\`. The note is optional: name any English word you could not translate, or a choice the reader should know about. Nothing else.`,
  );

  out.push("", several ? "## English lines" : "## English", "");
  inputs.forEach(({ english }, k) => out.push(several ? `${k + 1} ${english}` : english));
  return out.join("\n") + "\n";
}

/** Analyze each English line, then build the prompt: shared by the CLI and the Inspect page. */
export function promptForEnglish(
  texts: readonly string[],
  data: HelperData,
  context: PromptContext,
  options: HelperPromptOptions & AnalyzeOptions = {},
): string {
  const { examples, summaries, ...analyze } = options;
  const inputs = texts.map((english) => ({ english, analysis: analyzeEnglish(data, english, analyze) }));
  return buildHelperPrompt(inputs, data, context, {
    ...(examples === undefined ? {} : { examples }),
    ...(summaries === undefined ? {} : { summaries }),
  });
}
