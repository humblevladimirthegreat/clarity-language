/**
 * Word-by-word inspection of a text, for the browser inspector and the agent: each token's gloss, chips, morph
 * rows and why-line (the grammar page that explains the word), plus the join and island groups the sentence parse
 * finds. A word that fails to parse becomes an error token; a sentence that fails leaves the word tokens and a warning.
 */

import { classify, markMentions, type ClassifyTables } from "./classify.js";
import { assertNever } from "../assert.js";
import { morphGlossBrackets } from "./morph-gloss.js";
import { senseLabel } from "./morph-gloss-labels.js";
import type { WordBrackets } from "./gloss-structure.js";
import { visitResult, type Visitor } from "./ast-walk.js";
import { parseWithTables } from "./parse-core.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { firstMemberText, memberJob, memberSpelling, memberText } from "../forms/set-jobs.js";
import { ENDING, VOWEL } from "../grammar/jobs.generated.js";
import type { SingleVowelJob } from "../forms/vowel-parts.js";
import type { AnaphorBind, Ending, LexWord, MorphWordFamily, ParseResult, Pos, PunctKind, Series, SharedRecord, SharedRole } from "./types.js";
import { scanChunks } from "../forms/span-scan.js";
import { parseWord, WordParseError } from "../forms/word.js";
import { shapeMissApplies, withShape, wordShapeHit, type WordShapeHit } from "../forms/word-shape-rows.js";
import { isParseRejection } from "./try-parse.js";
import { shownExpected } from "./expected-list.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { HOOK_MEMBER_SETS } from "../forms/hook-members.js";
import { frontOf, frontSpelling } from "../forms/leaf-front.js";

/** A join's series as a word card shows it: the default inventory's spelling. */
const spellSeries = (series: Series): string => memberSpelling("parser.JOIN_SERIES_CONSTRUCTIONS", series, defaultFormInventory()); // default inventory: the tree's spelling, as the word card shows it
/** A role and an ending as a word card shows them. */
const shownRole = (role: Pos): string => memberSpelling("form.roleLetter", role, defaultFormInventory()); // default inventory: the tree's spelling, as the word card shows it
const shownEnding = (ending: Ending): string => memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, defaultFormInventory()); // default inventory: the tree's spelling, as the word card shows it

/** Why a word failed to parse: the message, with the word-shape row when one matches. */
export type InspectError = {
  message: string;
  /** The first few things the word grammar expected at the failure point, joined with commas. */
  expected?: string | undefined;
};

/** A one-line name for what kind of word this is, with the grammar page (an `.html` href) that explains it. */
export type InspectWhy = {
  line: string;
  href: string;
};

/** A link from a word token to another token: an anaphor's antecedent, the anaphor it binds, or a join mate. */
export type InspectRelated = {
  /** What the link is: `antecedent`, `anaphor`, `join mate`, or `no prior match`. */
  label: string;
  /** The other token's surface text. */
  raw: string;
  tokenIndex: number;
};

/** A group of tokens the sentence parse puts together: the words a join coordinates, or an adjunct island. */
export type InspectConstruction = {
  kind: "join" | "island";
  label: string;
  /** Indexes into `InspectResult.tokens` of every token in the group. */
  tokenIndices: number[];
  /** The tokens that make the group: the join words, or the island's two braces. */
  triggerIndices: number[];
};

/** A token that parsed as a word, with its classified word and what the inspector shows for it. */
export type InspectWordToken = {
  kind: "word";
  raw: string;
  /** Character offset in the text where the token starts. */
  start: number;
  /** Character offset just past the token. */
  end: number;
  word: LexWord;
  /** Short sense label (`glossFor`). */
  gloss: string;
  /** Morphology tags for the word card (`chipsFor`). */
  chips: string[];
  /** Morph-gloss phrase brackets opening before / closing after this word. */
  brackets?: WordBrackets;
  /** What kind of word this is and where the grammar explains it (`whyFor`). */
  why?: InspectWhy;
  /** Links to other tokens: anaphor binding and join mates; set only when the sentence parses. */
  related?: InspectRelated[];
};

/** A chunk that did not parse as a word, with the reason. */
export type InspectErrorToken = {
  kind: "error";
  raw: string;
  start: number;
  end: number;
  error: InspectError;
};

/** A sentence-final punctuation mark split off the end of a chunk. */
export type InspectPunctToken = {
  kind: "punct";
  raw: string;
  start: number;
  end: number;
  punct: PunctKind;
};

/** A brace that opens or closes an adjunct island. */
export type InspectIslandToken = {
  kind: "island";
  raw: "{" | "}";
  start: number;
  end: number;
};

/** One token of the inspected text, in surface order. */
export type InspectToken =
  | InspectWordToken
  | InspectErrorToken
  | InspectPunctToken
  | InspectIslandToken;

/** The tokens of an inspected text and the groups its sentence parse finds. */
export type InspectResult = {
  tokens: InspectToken[];
  /** Join and island groups; empty when a word or the sentence fails to parse. */
  constructions: InspectConstruction[];
  /** The sentence parse's error message, when every word parsed but the sentence did not. */
  sentenceWarning?: string;
  /** The text's parse, when it parsed: consumers read it rather than parse again. */
  parsed?: ParseResult;
};

const PUNCT: Record<string, PunctKind> = {
  ".": "period",
  "?": "qmark",
  "!": "bang",
};

const ENDING_SENSE: Record<Ending, string> = {
  concrete: "exact",
  abstract: "abstract",
  named: "named",
  nameInstance: "named instance",
  resume: "anaphor",
  standInLocked: "stand-in",
  standInOpen: "stand-in.open",
  standInNamed: "stand-in lexicalized",
  standInBack: "stand-in backward",
};

const JOIN_ENDING_SENSE: Record<Ending, string> = {
  concrete: "closed",
  abstract: "open",
  named: "named",
  nameInstance: "named instance",
  resume: "unspecified member",
  standInLocked: "stand-in locked",
  standInOpen: "stand-in open",
  standInNamed: "stand-in lexicalized",
  standInBack: "stand-in backward",
};

const GREETING_BID_GLOSS: Record<SingleVowelJob, string> = {
  [VOWEL.open]: "presence",
  [VOWEL.back]: "a few minutes",
  [VOWEL.front]: "one ask",
  [VOWEL.close]: "passing",
};

/**
 * Returns the sense name of a word's ending (such as `concrete` or `stand-in locked`), which depends on the word's reading.
 */
export function endingSense(ending: Ending | undefined, word?: LexWord): string | undefined {
  if (!ending) return undefined;
  if (word?.reading === "standInNamed") return "stand-in lexicalized";
  if (word?.reading === "standInBack") return "stand-in backward";
  if (word?.reading === "standIn") {
    if (ending === ENDING.standInLocked) return "stand-in locked";
    if (ending === ENDING.standInOpen) return "stand-in open";
    return shownEnding(ending);
  }
  if (word?.reading === "join") return JOIN_ENDING_SENSE[memberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending)];
  if (word?.reading === "number") {
    const number: Record<Ending, string> = {
      concrete: "exact",
      abstract: "fuzzy",
      named: "named",
      nameInstance: "named instance",
      resume: "resume",
      standInLocked: "stand-in",
      standInOpen: "stand-in.open",
      standInNamed: "stand-in lexicalized",
      standInBack: "stand-in backward",
    };
    return number[memberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending)];
  }
  if (word?.reading === "ordinary" || word?.reading === "unknown") {
    const content: Record<Ending, string> = {
      concrete: "concrete",
      abstract: "abstract",
      named: "named",
      nameInstance: "named instance",
      resume: "anaphor",
      standInLocked: "stand-in",
      standInOpen: "stand-in.open",
      standInNamed: "stand-in lexicalized",
      standInBack: "stand-in backward",
    };
    return content[memberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending)];
  }
  return ENDING_SENSE[memberJob("parser.WORD_ENDING_CONSTRUCTIONS", ending)];
}

/**
 * The row a failed parse's word shape matches (after-the-tables.md#words): a word or sentence error's `shape`. Every
 * word error comes from `parseWord`, which sets it where it throws, so no pass runs here.
 */
export function errorShape(error: unknown): WordShapeHit | undefined {
  if (error instanceof WordParseError) return error.shape;
  return error instanceof SentenceParseError ? error.shape : undefined;
}

/**
 * Turns a thrown word or sentence parse error into an `InspectError`, adding the word-shape row and the expected list.
 */
export function inspectErrorFrom(error: unknown): InspectError {
  if (error instanceof WordParseError) {
    return {
      message: withShape(error.message, errorShape(error)),
      expected: shownExpected(error.peggyError.expected),
    };
  }
  if (error instanceof SentenceParseError) return { message: withShape(error.message, error.shape) };
  if (error instanceof Error) return { message: error.message };
  return { message: String(error) };
}

/**
 * Returns a word's short sense label; an unknown root reads `unknown root`, with any likely compounds and shape row.
 * Without tables it falls back to the root gloss the word carries.
 */
export function glossFor(word: LexWord, tables?: ClassifyTables): string {
  if (word.reading === "unknown" && !word.overlay) {
    const shape = wordShapeHit(word.raw, { miss: shapeMissApplies(word) });
    if (word.potentialCompounds?.length) {
      return withShape(`unknown root (maybe ${word.potentialCompounds.map((c) => c.gloss).join(" / ")})`, shape);
    }
    return withShape("unknown root", shape);
  }
  if (!tables) {
    return senseLabelFallback(word);
  }
  return senseLabel(word, tables);
}

function senseLabelFallback(word: LexWord): string {
  if (word.overlay) return word.overlay.gloss;
  if (word.reading === "greeting") {
    const family = word.family;
    if (family.kind === "x" && family.stanceVowel && family.stanceVowel in GREETING_BID_GLOSS) {
      return GREETING_BID_GLOSS[family.stanceVowel as keyof typeof GREETING_BID_GLOSS];
    }
    return "greeting";
  }
  if (word.reading === "number") return "number";
  if (word.reading === "join") return word.rootGloss?.concrete ?? "join";
  if (word.ending === ENDING.abstract) {
    return word.rootGloss?.abstract ?? word.rootGloss?.concrete ?? word.reading;
  }
  if (word.ending === ENDING.named || word.ending === ENDING.nameInstance) {
    if (word.family.kind === "foreign") return word.family.payload;
    if (word.family.kind === "writingSpan") return word.family.payload || "proper";
    return word.rootGloss?.concrete ?? "proper";
  }
  if (word.ending === ENDING.resume) return "anaphor";
  return word.rootGloss?.concrete ?? word.rootGloss?.abstract ?? word.reading;
}

function familyChips(family: MorphWordFamily): string[] {
  switch (family.kind) {
    case "content": {
      const chips = family.roots.map((root) => `stem ${root}`);
      return chips;
    }
    case "number": {
      const chips = [`number ${family.stem.marker}`];
      if (family.writingEndingMark) chips.push(`mark ${family.writingEndingMark}`);
      if (family.stem.digitlessExp) chips.push(`exp ${family.stem.digitlessExp}`);
      return chips;
    }
    case "x": {
      const chips = [`x ${family.xFamily}`];
      if (family.leftRoots.length) chips.push(`host ${family.leftRoots.join("+")}`);
      if (family.rightRoots?.length) chips.push(`right ${family.rightRoots.join("+")}`);
      if (family.reachVowel) chips.push(`reach ${memberText("form.vowelSeries", family.reachVowel)}`);
      if (family.part) chips.push(`part ${shownRole(family.part)}`);
      if (family.hook) chips.push(`hook ${memberText("parser.HOOK_EXTRA_NOUN", family.hook)}`);
      if (family.stanceVowel) chips.push(`stance ${memberText("form.vowelSeries", family.stanceVowel)}`);
      if (family.numberStem) chips.push(`num ${family.numberStem.marker}${family.approx ? " mx" : ""}`);
      return chips;
    }
    case "hook":
      return [`hook ${firstMemberText(HOOK_MEMBER_SETS, family.members)}`];
    case "hookCompound":
      return [`hook-compound ${memberText("parser.HOOK_EXTRA_NOUN", family.hook)}`, `stem ${family.leftRoot}`];
    case "joinMarker":
      return family.hook ? [`hook ${firstMemberText(HOOK_MEMBER_SETS, family.hook)}`, `join ${spellSeries(family.series)}`] : [`join ${spellSeries(family.series)}`];
    case "writingSpan": {
      const marks = family.marks.length ? family.marks.join("") : "";
      return [`writing ${family.bracket}${marks}`];
    }
    case "foreign":
      return ["foreign", family.payload];
    case "tag":
    case "say":
      return [];
    default:
      return assertNever(family, "word family");
  }
}

/** A bound word's front as the tree spells it (`gl-`, `bl-`), or undefined for any other word. */
function boundFront(word: LexWord): string | undefined {
  // default inventory: the tree's spelling, as the word card shows it
  return word.gl || word.bl ? `${frontSpelling(frontOf(word)!, defaultFormInventory())}-` : undefined;
}

/**
 * Returns the morphology tags for a word card: PoS, ending and its sense, bound prefixes, plural, family parts, reading.
 */
export function chipsFor(word: LexWord): string[] {
  const chips: string[] = [];
  if (word.pos) chips.push(`/${shownRole(word.pos)}/`);
  if (word.ending) chips.push(`-${shownEnding(word.ending)} ${endingSense(word.ending, word)}`);
  const bound = boundFront(word);
  if (bound) chips.push(bound);
  if (word.plural) chips.push("-x");
  if ((word.reading === "standIn" || word.reading === "standInNamed" || word.reading === "standInBack") && word.family.kind === "joinMarker") {
    chips.push(`stand-in ${spellSeries(word.family.series)}`);
  } else {
    chips.push(...familyChips(word.family));
  }
  if (word.hookCompound) chips.push(`hook ${memberText("parser.HOOK_EXTRA_NOUN", word.hookCompound.hook)}`);
  if (word.potentialCompounds?.length) chips.push("potential compound");
  chips.push(word.reading);
  return chips;
}

/**
 * Returns the label and value rows of a word's full morphology: surface, reading, ending, family fields, overlay and glosses.
 */
export function morphDetails(word: LexWord): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [
    { label: "surface", value: word.raw },
    { label: "reading", value: word.reading },
  ];
  if (word.pos) rows.push({ label: "PoS", value: shownRole(word.pos) });
  if (word.ending) {
    rows.push({ label: "ending", value: `-${shownEnding(word.ending)} (${endingSense(word.ending, word)})` });
  }
  const bound = boundFront(word);
  if (bound) rows.push({ label: "bound", value: bound });
  if (word.plural) rows.push({ label: "plural", value: "-x associative" });
  rows.push({ label: "family", value: word.family.kind });

  const family = word.family;
  if (family.kind === "content") {
    rows.push({ label: "roots", value: family.roots.join(" · ") });
  }
  if (word.hookCompound) {
    rows.push({ label: "hook compound", value: word.hookCompound.stem });
    rows.push({ label: "fused hook", value: memberText("parser.HOOK_EXTRA_NOUN", word.hookCompound.hook) });
  }
  for (const candidate of word.potentialCompounds ?? []) {
    rows.push({
      label: "potential compound",
      value: `${candidate.left} · ${candidate.join} · ${candidate.right} (${candidate.gloss})`,
    });
  }
  if (family.kind === "x") {
    rows.push({ label: "x family", value: family.xFamily });
    if (family.leftRoots.length) rows.push({ label: "host", value: family.leftRoots.join(" · ") });
    if (family.rightRoots?.length) {
      rows.push({ label: "right", value: family.rightRoots.join(" · ") });
    }
    if (family.reachVowel) rows.push({ label: "reach", value: memberText("form.vowelSeries", family.reachVowel) });
    if (family.part) rows.push({ label: "part", value: shownRole(family.part) });
    if (family.hook) rows.push({ label: "hook", value: memberText("parser.HOOK_EXTRA_NOUN", family.hook) });
    if (family.stanceVowel) rows.push({ label: "stance", value: memberText("form.vowelSeries", family.stanceVowel) });
  } else if (family.kind === "number") {
    rows.push({ label: "marker", value: String(family.stem.marker) });
    if (family.stem.digitlessExp) rows.push({ label: "exponent", value: family.stem.digitlessExp });
  } else if (family.kind === "hook") {
    rows.push({ label: "form", value: firstMemberText(HOOK_MEMBER_SETS, family.members) });
  } else if (family.kind === "hookCompound") {
    rows.push({ label: "left", value: family.leftRoot + family.leftEnding });
    rows.push({ label: "fused hook", value: memberText("parser.HOOK_EXTRA_NOUN", family.hook) });
  } else if (family.kind === "joinMarker") {
    if (family.hook) rows.push({ label: "hook", value: firstMemberText(HOOK_MEMBER_SETS, family.hook) });
    rows.push({
      label: word.reading === "standIn" || word.reading === "standInNamed" ? "stand-in" : "series",
      value: spellSeries(family.series),
    });
  } else if (family.kind === "foreign") {
    rows.push({ label: "foreign", value: family.payload });
  } else if (family.kind === "writingSpan") {
    rows.push({ label: "payload", value: family.payload });
  }

  if (word.overlay) {
    rows.push({ label: "overlay", value: `${word.overlay.senseForm} + ${word.overlay.pos}` });
    rows.push({ label: "kind", value: word.overlay.kind });
    rows.push({ label: "gloss", value: word.overlay.gloss });
    rows.push({ label: "definition", value: word.overlay.definition });
  }
  if (word.rootGloss?.concrete) rows.push({ label: "concrete", value: word.rootGloss.concrete });
  if (word.rootGloss?.abstract) {
    rows.push({ label: "abstract", value: word.rootGloss.abstract });
  }

  return rows;
}

/**
 * Returns what kind of word this is and the grammar page that explains it, checking the most specific form first.
 * A join marker's shared role (`scale` or `equative`) makes it a rank join.
 */
export function whyFor(word: LexWord, sharedRole?: SharedRole): InspectWhy {
  const family = word.family;

  if (family.kind === "joinMarker" && family.hook) {
    return { line: `hooked join ${firstMemberText(HOOK_MEMBER_SETS, family.hook)} + ${spellSeries(family.series)}`, href: "hooked-joins.html#hooked-joins" };
  }
  if (family.kind === "x" && family.xFamily === "sake") {
    return { line: "sakes (sake + th)", href: "sakes.html" };
  }
  if (family.kind === "x" && family.xFamily === "lateral" && family.landmark) {
    return { line: "landmark lateral (the /b/ landmark's own facing)", href: "viewpoint.html#landmark-facing" };
  }
  if (family.kind === "x" && family.xFamily === "holder") {
    return { line: "holder (whose view the clause reports)", href: "holder.html#naming-a-holder" };
  }
  if (family.kind === "x" && family.xFamily === "lateral") {
    return { line: "viewpoint lateral", href: "viewpoint.html#a-side-of-a-facing-person" };
  }
  if (family.kind === "x" && family.xFamily === "ability") {
    if (word.reading === "greeting") {
      return { line: "greeting bid, not ability", href: "conversation-length.html#conversation-length" };
    }
    return { line: "ability, not sakes", href: "can-and-cant.html#ability" };
  }
  if (family.kind === "x" && family.xFamily === "role") {
    return { line: "role compound", href: "roles.html#role-compounds" };
  }
  if (family.kind === "x" && family.xFamily === "pointer") {
    return { line: "role pointer", href: "pronouns.html#role-pointers" };
  }
  if (family.kind === "x" && family.xFamily === "hookPrefix") {
    return { line: `hook prefix ${family.hook ? memberText("parser.HOOK_EXTRA_NOUN", family.hook) : ""}`.trim(), href: "hook-compounds.html#hook-prefixes" };
  }
  if (family.kind === "writingSpan") {
    return { line: "span fence", href: "spans.html" };
  }
  if (family.kind === "x" && family.xFamily === "numeric") {
    return { line: `numeric prefix${family.approx ? " (approximate)" : ""}`, href: "numeric-derivation.html#numeric-derivation" };
  }
  if (word.hookCompound) {
    return { line: "hook compound", href: "hook-compounds.html#hook-compounds" };
  }
  if (word.dictionaryCompound) {
    return { line: "dictionary compound", href: "compounds.html#dictionary-compounds" };
  }
  if (word.potentialCompounds?.length) {
    return { line: "dictionary compound (unlisted)", href: "compounds.html#dictionary-compounds" };
  }
  if (family.kind === "x" && family.xFamily === "compound") {
    return { line: "ordinary compound", href: "compounds.html#two-roots-one-word" };
  }
  if (family.kind === "x") {
    return { line: "mid-word x family", href: "compounds.html#two-roots-one-word" };
  }
  if (family.kind === "joinMarker") {
    if (sharedRole === "scale" || sharedRole === "equative") {
      return { line: `rank join ${spellSeries(family.series)}`, href: "comparatives.html" };
    }
    return { line: `join ${spellSeries(family.series)}`, href: "joins.html" };
  }
  if (family.kind === "hook") {
    return { line: "hook", href: "hooks.html" };
  }
  if (family.kind === "number" || word.reading === "number") {
    return { line: "number stem", href: "numbers.html" };
  }
  if (word.reading === "overlay") {
    const kind = word.overlay?.kind;
    if (kind === "locative") return { line: "locative relation", href: "locative-relations.html#locative-relations" };
    if (kind === "of_relation") return { line: "of relation", href: "of-relations.html#of-relations" };
    if (kind === "likeness") return { line: "likeness", href: "relations.html#likeness" };
    if (kind === "exchange") return { line: "exchange", href: "relations.html#exchange" };
    if (kind === "proxy") return { line: "proxy", href: "relations.html#proxy" };
    if (kind === "stimulus") return { line: "sake stimulus", href: "sakes.html#stimulus" };
    if (kind === "plan" || kind === "predict" || kind === "decision" || kind === "attempt" || kind === "want") {
      return { line: "closed mood", href: "intention.html" };
    }
    if (kind === "mirative" || kind === "residue" || kind === "former_climate" || kind === "notional" || kind === "phasal") {
      return { line: "closed mood", href: "residue-and-former.html" };
    }
    if (kind === "cause") return { line: "cause", href: "cause.html#mechanism" };
    if (kind === "clause_hinge") return { line: "clause hinge", href: "dependents.html#hinges" };
    if (kind === "identity") return { line: "identity", href: "predication.html#identity" };
    if (kind === "pairing") return { line: "pairing", href: "list-structure.html#respectively" };
    if (kind === "mention") return { line: "mention", href: "spans-as-words.html#mention" };
    return { line: "closed mood", href: "knowing.html" };
  }
  if (word.reading === "listVerb" || word.reading === "joinRelation") {
    return { line: "join-series form", href: word.reading === "listVerb" ? "list-verbs.html" : "join-relations.html" };
  }
  if (word.reading === "sameRole") {
    return { line: "same-role word", href: "same-role-words.html" };
  }
  if (word.ending === ENDING.resume && word.reading !== "sake" && word.reading !== "ability" && word.reading !== "greeting") {
    return { line: "anaphor", href: "pronouns.html" };
  }
  if (word.plural) {
    return { line: "associative plural", href: "plurality.html#associative" };
  }

  return { line: "word form", href: "clause.html" };
}

type Cursor = {
  tokens: InspectToken[];
  used: boolean[];
  /** Word position (`LexWord.at`) to token index. */
  byAt: Map<number, number>;
};

function makeCursor(tokens: InspectToken[]): Cursor {
  const byAt = new Map<number, number>();
  tokens.forEach((token, i) => {
    if (token.kind === "word" && token.word.at !== undefined) byAt.set(token.word.at, i);
  });
  return { tokens, used: tokens.map(() => false), byAt };
}

function takeWord(cursor: Cursor, word: LexWord): number | undefined {
  if (word.at === undefined) return undefined;
  const i = cursor.byAt.get(word.at);
  if (i === undefined || cursor.used[i]) return undefined;
  cursor.used[i] = true;
  return i;
}

function takeCaret(cursor: Cursor): number | undefined {
  for (let i = 0; i < cursor.tokens.length; i++) {
    if (cursor.used[i]) continue;
    if (cursor.tokens[i]!.kind === "island") {
      cursor.used[i] = true;
      return i;
    }
  }
  return undefined;
}

function pushIndex(into: number[], index: number | undefined) {
  if (index !== undefined) into.push(index);
}

function joinLabel(joins: LexWord[], shared: Map<LexWord["raw"], SharedRole>): string {
  const first = joins[0];
  const series = first?.family.kind === "joinMarker" ? spellSeries(first.family.series) : "join";
  const role = first ? shared.get(first.raw) : undefined;
  if (role === "scale") return `rank join ${series}`;
  if (role === "equative") return `equative join ${series}`;
  if (role === "distribute") return `distribute join ${series}`;
  return `join ${series}`;
}

type ConstructionFrame = { indices: number[]; triggers: number[]; joins: LexWord[]; open?: number | undefined; close?: number | undefined };

/** Join / span / island constructions as a handler set over the AST walk ([ast-walk.ts](./ast-walk.ts)). */
function constructionVisitor(
  cursor: Cursor,
  constructions: InspectConstruction[],
  sharedRoles: Map<LexWord["raw"], SharedRole>,
): Visitor {
  const newFrame = (): ConstructionFrame => ({ indices: [], triggers: [], joins: [] });
  const stack: ConstructionFrame[] = [newFrame()];
  const top = () => stack[stack.length - 1]!;
  const close = (): ConstructionFrame => {
    const frame = stack.pop()!;
    top().indices.push(...frame.indices);
    return frame;
  };
  return {
    word(word, slot) {
      const idx = takeWord(cursor, word);
      pushIndex(top().indices, idx);
    },
    join(join) {
      const idx = takeWord(cursor, join);
      pushIndex(top().indices, idx);
      pushIndex(top().triggers, idx);
      top().joins.push(join);
    },
    enter(node) {
      if (node.kind === "np" || node.kind === "g" || node.kind === "vp" || node.kind === "clauseCoord") {
        stack.push(newFrame());
      }
      if (node.kind === "island") {
        stack.push(newFrame());
        const start = takeCaret(cursor);
        pushIndex(top().indices, start);
        top().open = start;
      }
    },
    exit(node) {
      if (node.kind === "np" || node.kind === "g" || node.kind === "vp" || node.kind === "clauseCoord") {
        const frame = close();
        if (frame.triggers.length > 0) {
          constructions.push({
            kind: "join",
            label: joinLabel(frame.joins, sharedRoles),
            tokenIndices: frame.indices,
            triggerIndices: frame.triggers,
          });
        }
      } else if (node.kind === "island") {
        const end = takeCaret(cursor);
        pushIndex(top().indices, end);
        top().close = end;
        const frame = close();
        constructions.push({
          kind: "island",
          label: "adjunct island",
          tokenIndices: frame.indices,
          triggerIndices: [frame.open, frame.close].filter((i): i is number => i !== undefined),
        });
      }
    },
  };
}

function findWordIndex(tokens: InspectToken[], word: LexWord): number | undefined {
  if (word.at === undefined) return undefined;
  const i = tokens.findIndex((token) => token.kind === "word" && token.word.at === word.at);
  return i < 0 ? undefined : i;
}

function addRelated(token: InspectWordToken, item: InspectRelated) {
  token.related ??= [];
  if (token.related.some((rel) => rel.tokenIndex === item.tokenIndex && rel.label === item.label)) {
    return;
  }
  token.related.push(item);
}

function attachRelated(
  tokens: InspectToken[],
  constructions: InspectConstruction[],
  anaphors: AnaphorBind[],
) {
  for (const bind of anaphors) {
    const pronounIdx = findWordIndex(tokens, bind.pronoun);
    if (pronounIdx === undefined) continue;
    const token = tokens[pronounIdx];
    if (token?.kind !== "word") continue;
    if (!bind.antecedent) {
      addRelated(token, { label: "no prior match", raw: "—", tokenIndex: pronounIdx });
      continue;
    }
    const antIdx = findWordIndex(tokens, bind.antecedent);
    if (antIdx === undefined) continue;
    addRelated(token, { label: "antecedent", raw: bind.antecedent.raw, tokenIndex: antIdx });
    const ant = tokens[antIdx];
    if (ant?.kind === "word") {
      addRelated(ant, { label: "anaphor", raw: bind.pronoun.raw, tokenIndex: pronounIdx });
    }
  }

  for (const group of constructions) {
    if (group.kind === "join") {
      for (const idx of group.tokenIndices) {
        const token = tokens[idx];
        if (token?.kind !== "word") continue;
        for (const other of group.tokenIndices) {
          if (other === idx) continue;
          const mate = tokens[other];
          if (!mate) continue;
          addRelated(token, { label: "join mate", raw: mate.raw, tokenIndex: other });
        }
      }
    }
  }
}

function attachWhy(tokens: InspectToken[], sharedRecords: SharedRecord[]) {
  const roleByRaw = new Map<LexWord["raw"], SharedRole>();
  for (const rec of sharedRecords) roleByRaw.set(rec.join.raw, rec.role);

  for (const token of tokens) {
    if (token.kind !== "word") continue;
    const role =
      token.word.family.kind === "joinMarker" ? roleByRaw.get(token.word.raw) : undefined;
    token.why = whyFor(token.word, role);
  }
}

function constructionsFromParse(
  tokens: InspectToken[],
  parsed: ParseResult,
): InspectConstruction[] {
  const constructions: InspectConstruction[] = [];
  const sharedRoles = new Map<LexWord["raw"], SharedRole>();
  for (const rec of parsed.resolve?.shared ?? []) sharedRoles.set(rec.join.raw, rec.role);
  visitResult(parsed, constructionVisitor(makeCursor(tokens), constructions, sharedRoles));
  return constructions;
}

/** Per-word inspect stream. Sentence AST is optional; word cards do not require it. */
export function inspectText(text: string, tables: ClassifyTables): InspectResult {
  const tokens: InspectToken[] = [];
  let allWordsOk = true;
  let wordCount = 0;

  for (const { text: chunk, start: chunkStart } of scanChunks(text, tables.inventory)) {

    if (chunk === "{" || chunk === "}") {
      tokens.push({ kind: "island", raw: chunk, start: chunkStart, end: chunkStart + 1 });
      continue;
    }

    const last = chunk.slice(-1);
    const punct = PUNCT[last];
    const wordText = punct ? chunk.slice(0, -1) : chunk;

    if (wordText) {
      const start = chunkStart;
      const end = chunkStart + wordText.length;
      try {
        const word = { ...classify(parseWord(wordText, tables.wordParser), tables), at: wordCount };
        wordCount += 1;
        tokens.push({
          kind: "word",
          raw: word.raw,
          start,
          end,
          word,
          gloss: glossFor(word, tables),
          chips: chipsFor(word),
        });
        // fallback: user-typed input; the inspector shows the error on its token.
      } catch (error) {
        allWordsOk = false;
        tokens.push({
          kind: "error",
          raw: wordText,
          start,
          end,
          error: inspectErrorFrom(error),
        });
      }
    }

    if (punct) {
      const start = chunkStart + wordText.length;
      tokens.push({
        kind: "punct",
        raw: last,
        start,
        end: start + 1,
        punct,
      });
    }
  }

  const wordTokens = tokens.filter((token): token is InspectWordToken => token.kind === "word");
  const marked = markMentions(wordTokens.map((token) => token.word), tables);
  wordTokens.forEach((token, i) => {
    if (marked[i] === token.word) return;
    token.word = marked[i]!;
    token.gloss = glossFor(token.word, tables);
    token.chips = chipsFor(token.word);
  });

  attachWhy(tokens, []);
  if (allWordsOk) attachBrackets(tokens, text, tables);

  if (!allWordsOk || !tokens.some((token) => token.kind === "word")) {
    return { tokens, constructions: [] };
  }

  try {
    const parsed = parseWithTables(text, tables);
    const constructions = constructionsFromParse(tokens, parsed);
    attachRelated(tokens, constructions, parsed.resolve?.anaphors ?? []);
    attachWhy(tokens, parsed.resolve?.shared ?? []);
    return { tokens, constructions, parsed };
    // fallback: user-typed input; the inspector shows the error as the sentence warning.
  } catch (error) {
    const sentenceWarning =
      error instanceof SentenceParseError
        ? error.message
        : error instanceof Error
          ? error.message
          : String(error);
    return { tokens, constructions: [], sentenceWarning };
  }
}

/** Phrase brackets per word token, in surface order (glosses.md § Phrase brackets). */
function attachBrackets(tokens: InspectToken[], text: string, tables: ClassifyTables): void {
  let brackets: WordBrackets[];
  try {
    brackets = morphGlossBrackets(text, tables);
  } catch (error) {
    if (isParseRejection(error)) return;
    throw error;
  }
  let k = 0;
  for (const token of tokens) {
    if (token.kind !== "word") continue;
    const marks = brackets[k++];
    if (marks && (marks.open.length || marks.close.length)) token.brackets = marks;
  }
}
