// The named functions of the word shapes (shape-rows.md#shape-terms): what a shape's `check` part tests, a `fn`
// field value computes and a `rewrite` makes of an analysis, where no part or field can state it, and the rules of the
// word grammar that stay hand-written, held as the functions that stay are (grammar-tables.md#functions-that-stay): a
// key, its code, and one line on why it stays code. A shape names a key; the shape check
// (src/grammar/check-word-shape.ts) fails a name that is no key.
import { membersIn } from "./set-jobs.js";
import { FORM_TABLES, formsByJob } from "./tables.js";
import { DEFAULT_WORD_PARSER } from "./word.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { memberOfTextIn } from "./set-jobs.js";


/** The parts a shape has read so far, by name: where each began and ended (the last time, in a repeat). */
export type PartSpans = Readonly<Record<string, { from: number; to: number }>>;

/**
 * A named function, `why` it stays code, and what it does:
 * - `test`, for a `check` part: whether the word goes on, given the word, the place reached and the parts read so far;
 * - `ends`, for a rule of `src/forms/word.peggy` that stays hand-written, which a `shape` part names by the rule's own
 *   name (the key): where the rule, started at `from`, ends; and `samples`, texts of it for the strings drawn from a
 *   shape;
 * - neither, for a field's `fn` or a shape's `rewrite`: the code of the word grammar's template computes it.
 */
export type WordShapeFn = {
  why: string;
  test?: (text: string, at: number, parts: PartSpans) => boolean;
  ends?: (text: string, from: number) => number[];
  samples?: readonly string[];
};

/** peggy's library mode: the rule's value and where it stopped, with no error built and no end of input required. */
type LibraryRead = { peg$result: unknown; peg$currPos: number; peg$FAILED: unknown };

// The reads of the hand-written rules, by rule, place and word: the matcher tries a rule at one place many times.
const reads = new Map<string, { value: unknown; end: number } | null>();
const READ_MEMO_CAP = 50_000;

/**
 * What a rule of the default word grammar reads from `from`: its value and its end, or undefined when it fails there.
 * The rule must be one of `generate:word`'s start rules (package.json).
 */
export function grammarRead(rule: string, text: string, from: number): { value: unknown; end: number } | undefined {
  const key = `${rule}\u0000${from}\u0000${text}`;
  let read = reads.get(key);
  if (read === undefined) {
    const out = DEFAULT_WORD_PARSER.grammar.parse(text.slice(from), { startRule: rule, peg$library: true } as { startRule: string }) as LibraryRead;
    read = out.peg$result === out.peg$FAILED ? null : { value: out.peg$result, end: from + out.peg$currPos };
    if (reads.size >= READ_MEMO_CAP) reads.clear();
    reads.set(key, read);
  }
  return read ?? undefined;
}

/** Where a hand-written rule of the default grammar, started at `from`, ends: its one end, or none when it fails there. */
function ruleEnds(rule: string, text: string, from: number): number[] {
  const read = grammarRead(rule, text, from);
  return read ? [read.end] : [];
}

/** The analysis a named part's rule gives, read where the part began; undefined when the rule reads another extent there. */
function partValue<T>(rule: string, text: string, parts: PartSpans, name: string): T | undefined {
  const span = parts[name];
  if (!span) throw new Error(`word shape check: no part ${name} has been read`);
  const read = grammarRead(rule, text, span.from);
  return read && read.end === span.to ? (read.value as T) : undefined;
}

/** The parsed number stem a check reads, as the template's predicates do. */
type Stem = { marker: string; groups: Record<string, string | boolean | undefined>[]; digitlessExp?: string; calendarOrdinal?: true };

/** A prefixed word's body as `bodyPosOk` and `blBodyOk` read it. */
type Body = { ending?: string; family: { kind: string; xFamily?: string; stanceVowel?: string } };

/** A written number has a body after its marker: a digit group or a digitless exponent. */
const hasBody = (stem: Stem): boolean => stem.groups.length > 0 || !!stem.digitlessExp;

/** The text a part read. */
const partText = (text: string, parts: PartSpans, name: string): string | undefined => {
  const span = parts[name];
  return span && text.slice(span.from, span.to);
};

// A numeric prefix's body (numeric-derivation.md, unassigned-reserved.md#numeric-prefixes): the template's
// `numericBodyOk`, ported as it stands, so the rows check over the grammar (shape-rows.test.ts) holds the two together.
function numericBodyOk(stem: Stem): boolean {
  if (stem.groups.some((g) => g["percent"] === "yu")) return false;
  const { marker } = stem;
  const rank = marker === "#" || marker === "#-";
  if (rank && (stem.groups.some((g) => g["exponentDigits"] !== undefined) || /e-?\d/.test(stem.digitlessExp ?? ""))) return false;
  if (rank && !stem.digitlessExp && stem.groups.some((g) => g["decimal"] || g["percent"])) return false;
  if (marker === "-" && stem.groups.some((g) => g["percent"])) return false;
  if (stem.groups.length === 0) {
    const exp = stem.digitlessExp ?? "";
    if (marker === "+" && (exp === "e0" || /^e-\d+$/.test(exp))) return false;
    if (marker === "-" && /^e\d+$/.test(exp)) return false;
    if (marker === "-" && /^e-\d+$/.test(exp) && (Number(exp.slice(2)) === 0 || Number(exp.slice(2)) >= 3)) return false;
    return true;
  }
  const only = stem.groups.length === 1 ? stem.groups[0]! : null;
  if (!only || only["mantissa"] === undefined || !only["exponentSign"]) return true;
  const keys = Object.keys(only).filter((k) => k !== "hasJa");
  if (keys.length !== 3) return true;
  const expZero = only["exponentDigits"] === "0" && (only["exponentSign"] === "wa" || only["mantissa"] === "0");
  return !((marker === "+" || marker === "-") && expZero);
}

/** A form table's spellings by job; a table that does not exist throws. */
function tableForms(name: string): Readonly<Record<string, string>> {
  const table = FORM_TABLES.find((t) => t.name === name);
  if (!table) throw new Error(`word shape fns: no form table ${name}`);
  return formsByJob(table);
}

// The endings a join takes under hosted `bl-`, by job: a resume, a concrete or abstract one, or a stand-in coda.
const BL_JOIN_ENDINGS: readonly string[] = [ENDING.resume, ENDING.concrete, ENDING.abstract, ENDING.standInLocked, ENDING.standInOpen, ENDING.standInNamed, ENDING.standInBack];

/** The written label, which opens a written code (`_b`); a code body after anything else is spoken. */
const WRITTEN_LABEL = tableForms("form.writtenMarker")["label"]!;

/** The whitespace the frame's `WS` reads, as the template writes it. */
const WHITESPACE = /^[ \t\n\r]+/;

/** The named functions, by key. */
export const WORD_SHAPE_FNS: Readonly<Record<string, WordShapeFn>> = {
  EOF: { why: "the end of input, a rule of the template's frame that no row states: a number body or a code may stop before a plural at the end of input, which the word's end (`WordEnd`) is not", samples: [""], ends: (text, from) => (from === text.length ? [from] : []) },
  WS: { why: "whitespace, a rule of the template's frame that no row states: a number body or a code may stop before a space, as a word in a run of words does", samples: [" "], ends: (text, from) => {
    const run = WHITESPACE.exec(text.slice(from));
    return run ? [from + run[0].length] : [];
  } },
  BracketedPayload: { why: "a span's payload is opaque text: any character, nested by bracket pairs, skipping `<>` islands, closed by a close-all `|`, which needs any-character matching and lookahead over character sequences that no part is", samples: ["[azozon]", "(hugowul)", "<Bob>", "[a [b]]", "[a <]> b]", "[azozon |]", "(a |]"], ends: (text, from) => ruleEnds("BracketedPayload", text, from) },
  ForeignPayload: { why: "a foreign payload is any text up to `>`, which needs any-character matching that no part is", samples: ["Bob", "", "New York"], ends: (text, from) => ruleEnds("ForeignPayload", text, from) },
  hookCompound: { why: "the root's end is found by trying each extra-noun hook from the word's end (`splitHookCompound`), and a root part is greedy, so no sequence of parts finds it; the analysis is what the function returns", samples: ["erulalal", "erulamuel", "erulalalx"], ends: (text, from) => ruleEnds("hookCompound", text, from) },
  GeneratedHookedJoinHook: { why: "a hooked join's written hooks: a block the generator writes from every hook set's hooks on -l, -m or -r, an -l hook without its l (word-blocks.ts), which no one set holds", samples: membersIn("parser.POINT_BACK_HOOKS", "parser.HOOK_EXTRA_NOUN").map((job) => tableForms("parser.HOOK_EXTRA_NOUN")[job]!), ends: (text, from) => ruleEnds("GeneratedHookedJoinHook", text, from) },
  spanNotBlank: {
    why: "a `[]` or `()` span whose payload is `=` alone is no word: a test of the payload's text",
    test: (text, _at, parts) => {
      const bracketed = partValue<{ bracket: string; payload: string }>("BracketedPayload", text, parts, "bracketed");
      return !!bracketed && (!(bracketed.bracket === "[" || bracketed.bracket === "(") || bracketed.payload.trim() !== "=");
    },
  },
  spanEnding: { why: "a span's ending is picked by rank from its run of marks (`^@` before `@` before `~`, else `l`)" },
  lastLetter: { why: "a hook's ending is the last letter of its form, which the form's rule gives as text" },
  endingAfterBody: {
    why: "a written number takes an ending only after a body: a test that ties two parts' presence",
    test: (text, _at, parts) => {
      if (!parts["ending"]) return true;
      const stem = partValue<Stem>("WritingNumberStem", text, parts, "stem");
      return !!stem && hasBody(stem);
    },
  },
  citedNumberHasBody: {
    why: "a cited written number with no body is a word only with the blank mark `=`: a test of the parsed stem and the mark",
    test: (text, _at, parts) => {
      const stem = partValue<Stem>("WritingNumberStem", text, parts, "stem");
      return !!stem && (hasBody(stem) || partText(text, parts, "mark") === "=");
    },
  },
  codeFieldsOk: {
    why: "a separator stands only between two digits or two letters, so it compares the characters on either side of each separator",
    // The code body as the default grammar reads it: written after the written label, else spoken; the check passes
    // where the rule, with its own `codeFieldsOk`, reads the part's whole span.
    test: (text, _at, parts) => {
      const span = parts["fields"];
      if (!span) throw new Error("word shape check: codeFieldsOk reads the part fields, which has not been read");
      const rule = text.slice(span.from - WRITTEN_LABEL.length, span.from) === WRITTEN_LABEL ? "WritingCodeBody" : "SpeechCodeBody";
      return grammarRead(rule, text, span.from)?.end === span.to;
    },
  },
  foldDigitlessTail: { why: "a `0` or `1` mantissa, or a hyperbole's mantissa, folds into the digitless exponent, which rewrites the analysis by its values" },
  foldBareExponent: { why: "a lone exponent group becomes the digitless-exponent body" },
  numericBodyOk: {
    why: "refuses the open cells of the numeric-prefix body (marker against exponent, decimal and percent): a test across several fields of the parsed stem",
    test: (text, _at, parts) => {
      const stem = partValue<Stem>("PoslessNumberStem", text, parts, "stem");
      return !!stem && numericBodyOk(stem);
    },
  },
  bodyPosOk: {
    why: "a pointer body takes no `/h/`, and a role compound with an ability tail only `/ɡ/`: a filter on the PoS by which body row matched",
    test: (text, _at, parts) => {
      const code = partText(text, parts, "pos");
      const role = code === undefined ? undefined : memberOfTextIn("form.roleLetter", code);
      const f = partValue<Body>("PrefixedBody", text, parts, "body")?.family;
      if (!f) return false;
      if (f.kind === "x" && f.xFamily === "pointer" && role === ROLE.adverb) return false;
      return !(f.kind === "x" && f.xFamily === "role" && f.stanceVowel) || role === ROLE.adjective;
    },
  },
  blBodyOk: {
    why: "hosted `bl-` takes no hook compound, no role compound with an ability tail, and a join only with the endings it lists: a filter by the body row and its ending",
    test: (text, _at, parts) => {
      const body = partValue<Body>("PrefixedBody", text, parts, "body");
      if (!body || body.family.kind === "hookCompound") return false;
      // An ability is a property of somebody, so its role compound goes on `/ɡ/` only, as `bodyPosOk` says of a plain letter.
      if (body.family.kind === "x" && body.family.xFamily === "role" && body.family.stanceVowel) return false;
      return body.family.kind !== "joinMarker" || BL_JOIN_ENDINGS.includes(body.ending ?? "");
    },
  },
  clusterRootOk: {
    why: "a place-name root has a consonant cluster somewhere and no `l` or `m` before `r`: a test of the root's letters as a whole",
    test: (text, _at, parts) => {
      const root = partText(text, parts, "root") ?? "";
      return /[^aeou]{2}/.test(root) && !/[lm]r/.test(root); // form: a root's own letters, which no trade of the endings moves
    },
  },
};
