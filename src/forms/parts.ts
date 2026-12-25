/**
 * A parsed word laid out as its located parts: each field of the `MorphWord` found at its place in `raw`, so the
 * parts' letters joined give the word back exactly. The respeller (respell.ts) spells a word from these parts.
 */
import { assertNever } from "../assert.js";
import { writtenEndingOf } from "./word-reads.js";
import { firstMemberKey, type JobSet, type MemberJob, memberJobs, memberSpelling } from "./set-jobs.js";
import { writtenHookForm } from "../parse/written-forms.js";
import { tryParseWord } from "../parse/try-parse.js";
import type { MorphWord, NumberStem } from "../parse/types.js";
import { vowelOfParts } from "./vowel-parts.js";
import { HOOK_MEMBER_SETS, type HookMembers } from "./hook-members.js";
import { DEFAULT_WORD_PARSER, type WordParser } from "./word.js";
import { ENDING } from "../grammar/jobs.generated.js";

/**
 * Where a part's letters come from: the `MorphWord` field that records them.
 *
 * - `pos`: the role letter (`th` is one letter).
 * - `bound`: the `l` after the role letter of a `gl-` (left-bound) or `bl-` (hosted) word.
 * - `root`: one content root (each root of a compound, left and right of an `x` word).
 * - `seam`: a seam's letters: `x` or `mx` mid-word, `th` before a stance, reach or lateral anchor, `w` after the role letter.
 * - `series`: a join word's series vowels.
 * - `hook`: a hook word's form, a hooked join's or hook prefix's hook (as written: `uo` for `uol`), a hook compound's hook.
 * - `stance`: the stance vowel of a sake or ability seam, or of a role compound's ability tail.
 * - `reach`: the label reach vowel(s) of a role pointer, role compound, say word or hook prefix.
 * - `part`: the part consonant of a role pointer, role compound or say word.
 * - `pointer`: a role pointer's pointer vowel.
 * - `horizon`: an emotion compose's horizon letter.
 * - `locus`: an emotion compose's urge hook vowel(s).
 * - `answer`: a say word's answer vowel.
 * - `tag`: a tag pronoun's tag vowel(s).
 * - `marker`: a number stem's marker as written (`+`, `_#`, `ra`, `roe`).
 * - `leftEnding`: a hook compound's cited left word's ending.
 * - `ending`: the word's ending as written: a content word's **-rl** / **-rm** whole, the composed ending the parser
 *   reads as **-r** and a resume sense, so a trade that holds the composed endings back keeps it as written.
 * - `plural`: the plural `x`.
 * - `endingMark`: a written mark that stands for the ending (`~`, `@`, `=` on a number; `@`, `^@`, `~` on a span).
 * - `digits`: opaque: a number stem's body after its marker (digits, syllables, exponent, code fields).
 * - `span`: opaque: a writing span's payload with its brackets.
 * - `foreign`: opaque: a foreign word's payload with its angle brackets.
 */
export type PartSlot =
  | "pos"
  | "bound"
  | "root"
  | "seam"
  | "series"
  | "hook"
  | "stance"
  | "reach"
  | "part"
  | "pointer"
  | "horizon"
  | "locus"
  | "answer"
  | "tag"
  | "marker"
  | "leftEnding"
  | "ending"
  | "plural"
  | "endingMark"
  | "digits"
  | "span"
  | "foreign";

/** The slots whose letters are no tradeable field: kept as written by every inventory. */
export const OPAQUE_SLOTS: ReadonlySet<PartSlot> = new Set<PartSlot>(["digits", "span", "foreign"]);

/**
 * One located part of a word: its slot, its letters as written in `raw`, and the field's value. The value is the
 * letters but for a hook written short (`uo` for the hook `uol`, whose **-l** is the `x` seam).
 */
export type WordPart = { slot: PartSlot; letters: string; value: string };

/** A word whose fields cannot all be placed in its letters, or whose letters no field explains. */
export class UnspelledWord extends Error {
  readonly word: string;
  readonly reason: string;
  constructor(word: string, reason: string) {
    super(`cannot spell "${word}" from its parts: ${reason}`);
    this.name = "UnspelledWord";
    this.word = word;
    this.reason = reason;
  }
}

/** Lays parts left to right, checking each at its offset in `raw`, each member spelled as the parser that read the word spells it. */
class Layout {
  readonly parts: WordPart[] = [];
  at = 0;
  constructor(readonly raw: string, readonly parser: WordParser) {}

  /** A member's letters, as the inventory the word is written in spells it. */
  spell<S extends JobSet>(set: S, job: MemberJob<S>): string {
    return memberSpelling(set, job, this.parser.inventory);
  }

  /** A hook word's letters: its member's in the first hook set holding it. */
  spellHook(members: HookMembers): string {
    if (Object.keys(members).length === 0) this.fail("a hook that is a member of no hook set");
    const key = firstMemberKey(HOOK_MEMBER_SETS, members);
    return this.spell(HOOK_MEMBER_SETS[key], members[key]!);
  }

  /** A hook as written before an `x` seam (`writtenHookForm`). */
  hookBeforeSeam(hook: string): string {
    return writtenHookForm(hook, this.spell("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete));
  }

  /** The word's ending as its letters, or none. */
  writtenEnding(word: MorphWord): string {
    const ending = writtenEndingOf(word);
    return ending === undefined ? "" : this.spell("parser.WORD_ENDING_CONSTRUCTIONS", ending);
  }

  fail(reason: string): never {
    throw new UnspelledWord(this.raw, `${reason} (at ${this.at}: "${this.raw.slice(this.at)}")`);
  }

  take(slot: PartSlot, letters: string, value: string = letters): void {
    if (letters.length === 0) this.fail(`empty ${slot}`);
    if (!this.raw.startsWith(letters, this.at)) this.fail(`${slot} "${letters}" is not written here`);
    this.parts.push({ slot, letters, value });
    this.at += letters.length;
  }

  /** Opaque letters from here up to `end`. */
  takeTo(slot: PartSlot, end: number): void {
    if (end <= this.at || end > this.raw.length) this.fail(`no letters for ${slot}`);
    this.take(slot, this.raw.slice(this.at, end));
  }

  /** Roots joined by `x` seams. */
  roots(roots: readonly string[]): void {
    roots.forEach((root, i) => {
      if (i > 0) this.take("seam", "x");
      this.take("root", root);
    });
  }

  /** The written length of the tail `ending` + resume sense + plural `x`. */
  tailLength(word: MorphWord): number {
    return this.writtenEnding(word).length + (word.plural ? 1 : 0);
  }

  /** The word's ending, with its resume sense as the composed ending written, and its plural `x`, which close the word. */
  tail(word: MorphWord): void {
    if (word.ending) this.take("ending", this.writtenEnding(word));
    if (word.plural) this.take("plural", "x");
  }

  done(): WordPart[] {
    if (this.at !== this.raw.length) this.fail("letters left that no field explains");
    return this.parts;
  }
}

/** The role letter, and the `l` of a `gl-` / `bl-` word. */
function prefix(layout: Layout, word: MorphWord): void {
  if (!word.pos) return;
  layout.take("pos", layout.spell("form.roleLetter", word.pos));
  if (word.gl || word.bl) layout.take("bound", "l");
}

const WRITING_MARKERS = ["_-", "+-", "#-", "_#", "#", "+", "-", "_"] as const;

/** A number stem's marker as written at `at`: a writing glyph, or speech `r` + its vowels. */
function markerAt(raw: string, at: number, stem: NumberStem): string | undefined {
  for (const marker of WRITING_MARKERS) {
    if (!raw.startsWith(marker, at)) continue;
    if (marker === "_#" && !stem.calendarOrdinal) continue;
    return marker;
  }
  return /^r[aeou]+/.exec(raw.slice(at))?.[0];
}

function isWritingMarker(marker: string): boolean {
  return !marker.startsWith("r");
}

/** A number word: role letter, ending mark, marker, opaque body, then the written ending if any. */
function numberParts(layout: Layout, word: MorphWord, stem: NumberStem, mark: string | undefined): void {
  prefix(layout, word);
  if (mark) layout.take("endingMark", mark);
  const marker = markerAt(layout.raw, layout.at, stem) ?? layout.fail("no number marker");
  layout.take("marker", marker);
  const plural = word.plural ? 1 : 0;
  const bodyEnd = layout.raw.length - plural;
  // A writing number may leave its **-l** unwritten, and a mark stands for the ending: then the body runs to the end,
  // but for a composed ending the word grammar also takes after a mark (`bl@reyevodozarm`).
  const endingWritten = !mark && endingIsWritten(layout, word, stem, isWritingMarker(marker));
  const ending = mark ? endingAfterMark(layout, word, stem, isWritingMarker(marker)) : endingWritten && word.ending ? layout.spell("parser.WORD_ENDING_CONSTRUCTIONS", word.ending) : "";
  if (bodyEnd - ending.length > layout.at) layout.takeTo("digits", bodyEnd - ending.length);
  if (ending) layout.take("ending", ending);
  if (word.plural) layout.take("plural", "x");
}

/**
 * Whether a number word writes its ending. A speech number always does; a writing one does when the letters before
 * the plural end in the ending and the word without them parses to the same stem (so a code letter `l` stays a digit).
 */
function endingIsWritten(layout: Layout, word: MorphWord, stem: NumberStem, writing: boolean): boolean {
  if (!writing) return true;
  const ending = word.ending ? layout.spell("parser.WORD_ENDING_CONSTRUCTIONS", word.ending) : "";
  const body = word.plural ? layout.raw.slice(0, -1) : layout.raw;
  if (!ending || !body.endsWith(ending)) return false;
  return stemDiffers(body.slice(0, -ending.length), stem, layout.parser) === false;
}

/**
 * The ending a number word writes beside its ending mark, which names the word's ending itself: the longest its letters
 * end in, which a speech number always writes, and a writing one only when the letters without it give the same stem
 * (so a code's `rn` stays digits); empty when it writes none.
 */
function endingAfterMark(layout: Layout, word: MorphWord, stem: NumberStem, writing: boolean): string {
  const body = word.plural ? layout.raw.slice(0, -1) : layout.raw;
  const endings = memberJobs("parser.WORD_ENDING_CONSTRUCTIONS").map((job) => layout.spell("parser.WORD_ENDING_CONSTRUCTIONS", job));
  return endings.sort((a, b) => b.length - a.length).find((ending) => body.endsWith(ending) && (!writing || stemDiffers(body.slice(0, -ending.length), stem, layout.parser) === false)) ?? "";
}

/** Whether `raw` parses to a number with a stem other than `stem`; undefined when it is no word. */
function stemDiffers(raw: string, stem: NumberStem, parser: WordParser): boolean | undefined {
  const word = tryParseWord(raw, parser);
  if (!word) return undefined;
  return word.family.kind !== "number" || JSON.stringify(word.family.stem) !== JSON.stringify(stem);
}

const SPAN_CLOSE = { "[": "]", "(": ")", "<": ">" } as const;

/**
 * The word's located parts, left to right; their letters joined are `word.raw`. `parser` is the one that read the
 * word, whose inventory spells it (the default inventory's when none is given). Throws {@link UnspelledWord} when a field cannot be placed at its offset, or letters are left that no field explains.
 */
export function wordParts(word: MorphWord, parser: WordParser = DEFAULT_WORD_PARSER): WordPart[] {
  const layout = new Layout(word.raw, parser);
  const { family } = word;
  switch (family.kind) {
    case "content":
      prefix(layout, word);
      layout.roots(family.roots);
      layout.tail(word);
      break;
    case "foreign":
      prefix(layout, word);
      layout.take("foreign", `<${family.payload}>`);
      layout.tail(word);
      break;
    case "writingSpan":
      prefix(layout, word);
      if (family.marks.length > 0) layout.take("endingMark", family.marks.join(""));
      layout.take("span", `${family.bracket}${family.payload}${SPAN_CLOSE[family.bracket]}`);
      break;
    case "number":
      numberParts(layout, word, family.stem, family.writingEndingMark);
      break;
    case "hook":
      layout.take("hook", layout.spellHook(family.members));
      break;
    case "hookCompound":
      prefix(layout, word);
      layout.take("root", family.leftRoot);
      layout.take("leftEnding", layout.spell("parser.WORD_ENDING_CONSTRUCTIONS", family.leftEnding));
      layout.take("hook", layout.spell("parser.HOOK_EXTRA_NOUN", family.hook));
      if (word.plural) layout.take("plural", "x");
      break;
    case "joinMarker":
      prefix(layout, word);
      if (family.hook) {
        layout.take("hook", layout.hookBeforeSeam(layout.spellHook(family.hook)), layout.spellHook(family.hook));
        layout.take("seam", "x");
      }
      layout.take("series", layout.spell("parser.JOIN_SERIES", family.series));
      layout.tail(word);
      break;
    case "tag":
      prefix(layout, word);
      layout.take("seam", "w");
      layout.take("tag", layout.spell("form.vowelSeries", vowelOfParts(family.vowels)));
      layout.tail(word);
      break;
    case "say":
      prefix(layout, word);
      layout.take("seam", "w");
      layout.take("reach", layout.spell("form.vowelSeries", family.reach));
      layout.take("part", layout.spell("form.roleLetter", family.part));
      layout.take("answer", layout.spell("form.vowelSeries", family.answer));
      layout.tail(word);
      break;
    case "x":
      xParts(layout, word, family);
      break;
    default:
      return assertNever(family, "word family");
  }
  return layout.done();
}

type XWordFamily = Extract<MorphWord["family"], { kind: "x" }>;

function xParts(layout: Layout, word: MorphWord, family: XWordFamily): void {
  prefix(layout, word);
  const right = family.rightRoots ?? [];
  switch (family.xFamily) {
    case "pointer":
    case "role":
      layout.take("seam", "w");
      layout.take("reach", layout.spell("form.vowelSeries", family.reachVowel ?? layout.fail("no reach vowel")));
      layout.take("part", layout.spell("form.roleLetter", family.part ?? layout.fail("no part consonant")));
      if (family.xFamily === "pointer") layout.take("pointer", layout.spell("form.vowelSeries", family.pointerVowel ?? layout.fail("no pointer vowel")));
      else {
        layout.roots(right);
        if (family.stanceVowel) {
          layout.take("seam", "x");
          layout.take("stance", layout.spell("form.vowelSeries", family.stanceVowel));
        }
      }
      break;
    case "hookPrefix": {
      const hook = layout.spell("parser.HOOK_EXTRA_NOUN", family.hook ?? layout.fail("no hook"));
      layout.take("hook", layout.hookBeforeSeam(hook), hook);
      layout.take("seam", "x");
      layout.roots(right);
      if (family.reachVowel) {
        layout.take("seam", "th");
        layout.take("reach", layout.spell("form.vowelSeries", family.reachVowel));
      }
      break;
    }
    case "sake":
      layout.roots(family.leftRoots);
      layout.take("seam", "th");
      layout.take("stance", layout.spell("form.vowelSeries", family.stanceVowel ?? layout.fail("no stance vowel")));
      if (family.horizon) layout.take("horizon", layout.spell("parser.WORD_ENDING_CONSTRUCTIONS", family.horizon));
      if (family.locus) layout.take("locus", layout.spell("form.vowelSeries", family.locus));
      break;
    case "lateral":
      layout.roots(family.leftRoots);
      layout.take("seam", "th");
      layout.roots(right);
      break;
    case "ability":
      layout.roots(family.leftRoots);
      layout.take("seam", "x");
      layout.take("stance", layout.spell("form.vowelSeries", family.stanceVowel ?? layout.fail("no stance vowel")));
      break;
    case "numeric": {
      const stem = family.numberStem ?? layout.fail("no number stem");
      layout.take("marker", markerAt(layout.raw, layout.at, stem) ?? layout.fail("no number marker"));
      // Number syllables hold no `x`, so the first `x` after the marker is the seam.
      const seam = layout.spell("form.wordMark", family.approx ? "approximateSeam" : "compoundSeam");
      const x = layout.raw.indexOf("x", layout.at);
      if (x < 0) layout.fail("no numeric seam");
      const seamAt = x + 1 - seam.length;
      if (seamAt > layout.at) layout.takeTo("digits", seamAt);
      layout.take("seam", seam);
      layout.roots(right);
      break;
    }
    case "compound":
      layout.roots(family.leftRoots);
      layout.take("seam", "x");
      layout.roots(right);
      break;
    case "scope":
    case "holder":
      // The word grammar gives neither: classify.ts reads them from a parsed word.
      layout.fail(`x family ${family.xFamily} comes from classify, not from the word grammar`);
      break;
    default:
      return assertNever(family.xFamily, "x family");
  }
  layout.tail(word);
}
