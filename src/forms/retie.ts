/**
 * The closed-form retie (`retie-docs --forms MAP`): respells a text from the revision's inventory to the tree's, as the
 * forms map (map.ts) says. Whole words are respelled by parse with the respeller (respell.ts), read under the inventory
 * the map moves from, which still spells them; a fragment, which parses
 * as no word, by its tag (fragments.ts): a tagged fragment takes its tag's member's new spelling, one tagged `none` is
 * never touched, and an untagged one that spells a moved member is left as it is and listed for review.
 *
 * What is read as Ageben is what the lexicon retie reads (retie/markdown.ts, retie/source.ts): a code span or fence
 * line the doc lint classes as a sentence, phrase, word or template, an HTML `<code>` body read the same way, a number
 * word cited alone (`ragel`), a span after a `<!-- lint: fragment -->` marker, and an agent summary's spans. A command, or
 * English, is none of these (`isCommandText`). Any other span that would change is listed for review, never rewritten.
 * Emphasised prose is not walked. Source files and JSON are retie-source.ts's.
 */
import { invariant } from "../assert.js";
import { ENGLISH_IN_CODE } from "../english-in-code.js";
import { classifyAgebenSpan, LINT_MARKER_RE } from "../lint/ageben-docs.js";
import { fillSelf, hasSelfSlot, unfillSelfChange } from "../learner-name.js";
import { NOT_NAMES } from "../lint/stale-names.js";
import { tryParseWord } from "../parse/try-parse.js";
import { respellDerived, wordPairsOf } from "../retie/derived.js";
import { followProse } from "../retie/follow.js";
import { decodeHtmlCode, encodeValue, SOURCE_IDENTIFIERS } from "../retie/source.js";
import { transformMarkdown, type CodeSpanMeta } from "../retie/tokens.js";
import { endingMoves, listStrayEndings } from "./bare-endings.js";
import { elidedTail, gapSides, respellRoundGap, respellTail, type GapHolds } from "./elided.js";
import { tagParts } from "./form-tag.js";
import { fragmentLetters, hasNativeLetters, isBareRoot, joinTarget, memberSpelling, tagAfter, type MemberRef } from "./fragments.js";
import { mapInventory, type FormsMap } from "./map.js";
import { oldNameLabels } from "./name-labels.js";
import { UnspelledWord } from "./parts.js";
import { DEFAULT_INVENTORY, respellTextWord, respellWordAlone, sourceParser, stemOf, textWords, type Inventory } from "./respell.js";
import { memberSpelling as spellingUnder } from "./set-jobs.js";
import { DEFAULT_WORD_PARSER, type WordParser } from "./word.js";
import { ENDING } from "../grammar/jobs.generated.js";

/** How a line of the dry run weighs: `blocking` stops `--write`, `warning` and `review` are read after it. */
export type FormsRetieLevel = "blocking" | "warning" | "review";

/** One line of the dry run about a place in a text; `isSyllable` for a syllable of a moved word, named alone. */
export type FormsRetieLine = { level: FormsRetieLevel; index: number; text: string; detail: string; isSyllable?: true };

/** One respelling: `from` at `index` in the text before, written `to`. */
export type FormsRetieChange = { from: string; to: string; index: number };

/** A respelled text: the new text, each respelling, and each line for the dry run. */
export type FormsRetieResult = { text: string; changes: FormsRetieChange[]; lines: FormsRetieLine[] };

/** What a retie under one map needs, built once: the respeller's inventory and each moved member by reference. */
export type FormsRetieContext = {
  inventory: Inventory;
  /** The parser of the inventory the map moves from, which the text is spelled in. */
  source: WordParser;
  /** The tree's own parser, which reads what the retie writes. */
  tree: WordParser;
  /** Each moved member, `"<set>.<job>"` to its old and new spelling. */
  moved: ReadonlyMap<MemberRef, { from: string; to: string }>;
  /** Each removed member, `"<set>.<job>"` to its old spelling. */
  removed: ReadonlyMap<MemberRef, string>;
  /** Each old spelling of a moved member, to the members it spelled. */
  movedBySpelling: ReadonlyMap<string, MemberRef[]>;
  /** Common English words: a source literal holding one is not Ageben. */
  english: ReadonlySet<string>;
  /** In a test's text, the wrong forms that a row's reject witnesses show, as those moved (witness.ts). */
  witnesses?: WitnessMoves;
  /** What the gap of a claim's frame holds, by the claim's fill; any word when not given. */
  gap?: GapHolds;
  /** Set by what finds Ageben that no mark names (unmarked.ts): each word and ending a respeller reads is a change, to itself, whether or not the map moves it. */
  reads?: true;
};

/** Each wrong form that a reject witness shows, to its new spelling, or to undefined for one left as written: its respelling would no longer show the fault, or two rows move it apart. */
export type WitnessMoves = ReadonlyMap<string, string | undefined>;

export const REWRITE_CLASSES = new Set(["sentence", "phrase", "word", "template"]);

/** The context for `map`; `english` is the common English list a source literal is checked against, `tree` the tree's parser (the generated one), `source` that of the inventory the map moves from, for a map whose new spellings are not the tree's. */
export function formsRetieContext(map: FormsMap, english: ReadonlySet<string>, tree: WordParser = DEFAULT_WORD_PARSER, source?: WordParser): FormsRetieContext {
  const moved = new Map<MemberRef, { from: string; to: string }>();
  const removed = new Map<MemberRef, string>();
  const movedBySpelling = new Map<string, MemberRef[]>();
  for (const change of map.sets) {
    for (const member of change.moved) {
      const ref = `${change.set}.${member.job}`;
      moved.set(ref, { from: member.from, to: member.to });
      movedBySpelling.set(member.from, [...(movedBySpelling.get(member.from) ?? []), ref]);
    }
    for (const member of change.removed) removed.set(`${change.set}.${member.job}`, member.from);
  }
  const inventory = mapInventory(map, tree, source);
  return { inventory, source: sourceParser(inventory), tree, moved, removed, movedBySpelling, english };
}

/**
 * The map's own blocking lines, before any text is read: an old spelling the word grammar of the inventory
 * the map moves from cannot read (the respeller would leave every such word as it is), and a member moved onto the
 * old spelling of a member the tree removed (text that meant the removed member would read as the moved one).
 */
export function mapProblems(map: FormsMap, ctx: FormsRetieContext): string[] {
  const out: string[] = [];
  for (const [kind, place] of [["word", ctx.inventory.words], ["sense", ctx.inventory.senses]] as const) {
    for (const old of place.keys()) {
      if (tryParseWord(old, ctx.source) === undefined) out.push(`old ${kind} ${old} is no word the word grammar it moves from reads; it would be left as written`);
    }
  }
  for (const change of map.sets) {
    const removed = new Map(change.removed.map((member) => [member.from, member.job]));
    for (const member of change.moved) {
      const job = removed.get(member.to);
      if (job !== undefined) out.push(`${change.set}.${member.job} moves to ${member.to}, which spelled the removed ${change.set}.${job}`);
    }
  }
  return out;
}

/** Why a word the old grammar does not read is left for a person: it holds a moved spelling, and the tree reads it no more than that grammar does. A bare root holds no form, and a word with a letter Ageben has not, or a common English one, is no Ageben word (`npm`, `name`). */
function unreadLine(word: string, ctx: FormsRetieContext): string | undefined {
  const letters = word.replace(/[^a-z]/g, "");
  if (letters.length < 2 || !hasNativeLetters(word) || isBareRoot(word)) return undefined;
  if (ctx.english.has(letters) || ENGLISH_IN_CODE.has(letters) || tryParseWord(word, ctx.tree) !== undefined) return undefined;
  const held = [...ctx.movedBySpelling].filter(([spelling]) => word.includes(spelling));
  if (held.length === 0) return undefined;
  const moves = held.flatMap(([spelling, refs]) => refs.map((ref) => `${ref} ${spelling} → ${ctx.moved.get(ref)!.to}`));
  const shown = moves.length > 3 ? `${moves.slice(0, 3).join(", ")} and ${moves.length - 3} more` : moves.join(", ");
  return `no word before the move or after it, and it holds a moved spelling (${shown}); left as written`;
}

/** Why an English-spelled word with a mark against it (`dual:`, where {@link quotedWord} reads English) is left for a person: the map would move it. */
function markedEnglishLine(word: string, ctx: FormsRetieContext): string | undefined {
  const inner = /^["'`[({]*([a-z]{2,})["'`\])}:,.;!?|]*$/.exec(word)?.[1];
  if (inner === undefined || inner === word || !ctx.english.has(inner) || TOOL_WORDS.has(inner)) return undefined;
  const moved = respellWords(inner, ctx);
  return moved === inner ? undefined : `spelled like English, with a mark against it; left as written (${inner} → ${moved})`;
}

/** Why a resume that no earlier word of its text spells is left for a person: its stem holds a hook that the map moves (`vowurolar`, as `vowurolal` shows it), and a resume alone does not say so. */
function resumeLine(word: string, ctx: FormsRetieContext): string | undefined {
  const spelling = (ending: typeof ENDING.resume | typeof ENDING.concrete, parser: WordParser): string => spellingUnder("parser.WORD_ENDING_CONSTRUCTIONS", ending, parser.inventory);
  const resume = spelling(ENDING.resume, ctx.source);
  if (!word.endsWith(resume)) return undefined;
  const stem = word.slice(0, -resume.length);
  const resumed = stem + spelling(ENDING.concrete, ctx.source);
  if (tryParseWord(resumed, ctx.source)?.family.kind !== "content") return undefined;
  const next = respellWordAlone(resumed, DEFAULT_INVENTORY, ctx.inventory);
  return next === stem + spelling(ENDING.concrete, ctx.tree) ? undefined : `a resume with no earlier word in its text, on a stem the map may move (${resumed} → ${next}); left as written`;
}

/** Whether the old grammar reads `word`, or it is a wrong form that a row's witness shows, or a dictionary compound's bare stem that the map moves (`erulalogoba`), which is no word alone. */
export function readsBefore(word: string, ctx: FormsRetieContext): boolean {
  return ctx.witnesses?.has(word) === true || ctx.inventory.stems?.has(word) === true || tryParseWord(word, ctx.source) !== undefined;
}

/** A word that the grammar reads only without the marks a text writes against it (`"zazozon`, `[dabedal]`, `hanurul:`, `~zazozon`, a tone mark no word takes): that word, where it starts; any other word as it is. An English word in such marks is English (`then:`). */
function quotedWord(one: { word: string; start: number }, ctx: FormsRetieContext): { word: string; start: number } {
  if (tryParseWord(one.word, ctx.source)) return one;
  const [, lead, word] = /^(["'`[({~]*)([a-z]{2,})["'`\])}:,.;!?|]*$/.exec(one.word) ?? []; // fallback: other marks belong to the word
  return word && word !== one.word && !ctx.english.has(word) && tryParseWord(word, ctx.source) ? { word, start: one.start + lead!.length } : one;
}

/**
 * Each word of `text` respelled under the context's inventory as the drill's text is (`respellTextWord`: a resume, a
 * holder compound and a lateral with the word they are built on). A word that parses as no word is kept as written, and
 * so is one whose parts cannot be placed; each gets a review line when `lines` is given, the first only when it holds a
 * moved spelling and the tree does not read it either ({@link unreadLine}), or is English in marks ({@link markedEnglishLine}). An elided word (`…thal`) is respelled as the
 * words it ends (`respellTail`), a word round a gap (`d…l`) as the words the gap makes (`respellRoundGap`) and listed as a word that parses as none is when it makes none, and a capital a word starts with (`Zazozon`) is kept. A wrong form of the context's
 * `witnesses` is spelled as the witness is, and listed when that one was left. `own` spells a word by a rule of the
 * caller's instead, or gives undefined for one these rules spell.
 */
export function respellWords(text: string, ctx: FormsRetieContext, at = 0, changes: FormsRetieChange[] = [], lines?: FormsRetieLine[], own?: (word: string, index: number) => string | undefined): string {
  let out = "";
  let from = 0;
  const put = (start: number, before: string, after: string): void => {
    if (after === before && !ctx.reads) return;
    changes.push({ from: before, to: after, index: at + start });
    out += text.slice(from, start) + after;
    from = start + before.length;
  };
  const latest = new Map<string, string>(); // each stem as the trade spells it, for a resume (`respellTextWord`)
  for (const { word, start } of textWords(text, undefined, ctx.source.inventory).map((one) => quotedWord(one, ctx))) {
    // A learner-name slot (`zSELFn`) is read and spelled as the name that fills it, then given back.
    const slot = text.slice(start, start + word.length);
    const given = own?.(word, at + start);
    if (given !== undefined) {
      put(start, slot, given);
      continue;
    }
    if (ctx.witnesses?.has(word)) {
      const moved = ctx.witnesses.get(word);
      if (moved !== undefined) put(start, slot, moved);
      else lines?.push({ level: "review", index: at + start, text: word, detail: "it repeats a row's reject witness that was left as written, or that two rows respell apart; left as written, respell it by hand" });
      continue;
    }
    const filled = hasSelfSlot(slot) ? fillSelf(slot) : undefined;
    const parsed = tryParseWord(filled ?? word, ctx.source);
    if (!parsed) {
      const stem = ctx.inventory.stems?.get(word);
      if (stem !== undefined) {
        put(start, slot, stem);
        continue;
      }
      const tail = elidedTail(word);
      const respelled = tail === undefined ? undefined : respellTail(tail, ctx.inventory);
      if (respelled !== undefined) {
        put(start + word.length - tail!.length, tail!, respelled);
        continue;
      }
      const sides = gapSides(word);
      let round = sides && respellRoundGap(sides, ctx.gap ?? "word", ctx.inventory);
      // A word that nothing the gap may hold goes on (`vowurolx…`) moves as that word; an English one (`when…`) is no form.
      if (round === "unfilled" && sides!.back === "" && sides!.front.length > 2 && !ctx.english.has(sides!.front) && tryParseWord(sides!.front, ctx.source))
        round = { front: respellWordAlone(sides!.front, DEFAULT_INVENTORY, ctx.inventory), back: "" };
      if (sides && typeof round === "object") {
        // Capitals round a gap are English or a placeholder (`FILE…`).
        if (slot === word) put(start, word, `${round.front}${word.slice(sides.front.length, word.length - sides.back.length)}${round.back}`);
        continue;
      }
      const detail = lines && (unreadLine(word, ctx) ?? markedEnglishLine(word, ctx));
      if (detail) lines.push({ level: "review", index: at + start, text: word, detail });
      continue;
    }
    let next: string;
    try {
      next = respellTextWord(parsed, ctx.inventory, latest);
    } catch (error) {
      if (!(error instanceof UnspelledWord)) throw error;
      lines?.push({ level: "review", index: at + start, text: word, detail: `its parts cannot be placed, so it is not respelled: ${error.message}` });
      continue;
    }
    if (next === parsed.raw && !ctx.reads) {
      const detail = lines && resumeLine(word, ctx);
      if (detail) lines.push({ level: "review", index: at + start, text: word, detail });
      continue;
    }
    if (filled !== undefined) {
      const back = unfillSelfChange(slot, filled, next);
      invariant(back !== null, () => `a respelled name slot keeps its slot: ${slot} (${next})`);
      next = back;
    } else if (/^[A-Z]/.test(slot)) next = capitalized(next);
    put(start, slot, next);
  }
  return out + text.slice(from);
}

/**
 * A fragment by its tag: the tag's member's new spelling, `-` kept, or for a sequence tag each member part's new
 * spelling with each literal part kept; a line when its tag or its letters need a person.
 */
function respellFragment(page: string, span: string, letters: string, index: number, ctx: FormsRetieContext, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  const tag = tagAfter(page, index + span.length)?.tag;
  if (tag === undefined) {
    const refs = ctx.movedBySpelling.get(letters);
    if (refs) {
      const moves = refs.map((ref) => `${ref} ${letters} → ${ctx.moved.get(ref)!.to}`).join(", ");
      lines.push({ level: "review", index, text: span, detail: `untagged fragment spells a moved member (${moves}); left as written, tag it and respell it by hand` });
      return span;
    }
    const plural = endingMoves(ctx).get(letters);
    if (plural !== undefined) lines.push({ level: "review", index, text: span, detail: `untagged fragment spells a moved ending with the plural (${letters} → ${plural}); left as written, tag it and respell it by hand` });
    return span;
  }
  const parts = tagParts(tag);
  const refs = parts.flatMap((part) => ("ref" in part ? [part.ref] : []));
  const gone = refs.find((ref) => ctx.removed.has(ref));
  if (gone !== undefined) {
    const which = parts.length === 1 ? "which" : `whose part ${gone}`;
    lines.push({ level: "review", index, text: span, detail: `tagged ${tag}, ${which} the tree removed; left as written` });
    return span;
  }
  if (!refs.some((ref) => ctx.moved.has(ref))) return span;
  // A sequence tag (form-tag.ts): each member part takes its new spelling, a literal part is kept, in order.
  let before = "";
  let after = "";
  for (const part of parts) {
    if ("literal" in part) {
      before += part.literal;
      after += part.literal;
      continue;
    }
    const move = ctx.moved.get(part.ref);
    const form = move ? undefined : memberSpelling(part.ref);
    if (!move && form === undefined) {
      lines.push({ level: "warning", index, text: span, detail: `tagged ${tag}, whose part ${part.ref} names no member; left as written` });
      return span;
    }
    before += move ? move.from : form!;
    after += move ? move.to : form!;
  }
  const target = joinTarget(before, span, letters);
  if (before !== target) {
    lines.push({ level: "warning", index, text: span, detail: `tagged ${tag}, spelled ${before} before the move, but the span spells ${target}; left as written` });
    return span;
  }
  const next = span.replace(target, after);
  changes.push({ from: span, to: next, index });
  return next;
}

/**
 * Words that a code span holds as a tool's: the `ageben` fence tag, `npm run`, a field named `global`, a step named
 * `then`. Each is spelled like an Ageben word, but none is a word a page could cite: `then` and `global` do not stand
 * alone, and `run` names no digit.
 */
export const TOOL_WORDS: ReadonlySet<string> = new Set([...SOURCE_IDENTIFIERS, "global", "run", "then"]);

/** Text in a span that is not the sentence's own: an opaque payload with the `gl` or `bl` before it, a cite, and an aside or a call with what fronts it. */
export const PAYLOAD_RES = [/(?<![a-z])(?:gl|bl)[~@^]*(?:<[^<>]*>|\[[^[\]]*\])/g, /<[^<>]*>/g, /\[[^[\]]*\]/g, /(?<![a-z])(?:gl|bl|th|[a-z])[~@^]*\([^()]*\)/g];

/**
 * Whether a span or fence line is a command or English, though the body test may read it as Ageben (a placeholder makes
 * `npm run X -- FILE` a template, and a final period makes an error message a sentence). Its only lowercase words are a
 * tool's ({@link TOOL_WORDS}); or, of more than one word, it holds an option (`--write`), or a word that no grammar
 * reads and that is common English or has a letter Ageben has not (`npm`). Payloads are left out, since a sentence may
 * quote either (`d[tree]`), and so is a label (`bea:`), which a sentence may follow. An English word that Ageben reads
 * decides nothing: many real sentences hold one (`hal`, `gun`).
 */
function isCommandText(text: string, ctx: FormsRetieContext): boolean {
  const lower = text.match(/[A-Za-z]+/g)?.filter((word) => word === word.toLowerCase()) ?? [];
  if (lower.length > 0 && lower.every((word) => TOOL_WORDS.has(word))) return true;
  if (!/\s/.test(text.trim())) return false;
  const own = PAYLOAD_RES.reduce((rest, payload) => rest.replace(payload, " "), text);
  return own.split(/\s+/).some((chunk) => {
    if (/^--[a-z]/.test(chunk)) return true;
    const word = chunk.replace(/^["'“‘(]+|["'”’).,;!?]+$/g, "");
    if (!/^[a-z][a-z-]+$/.test(word) || word === "th") return false;
    if (!ctx.english.has(word) && hasNativeLetters(word)) return false;
    return tryParseWord(word, ctx.source) === undefined && tryParseWord(word, ctx.tree) === undefined;
  });
}

/**
 * A text of several words with each capital a word starts with lowered (`Zazozon vowurol.`, whose capital reads as its
 * lowercase letter, phonology.md#phonology), when the old grammar reads every word so and one of them is no English
 * word; any other text as it is, such as a name in English (`Azozon walks`).
 */
export function uncapitalized(text: string, ctx: FormsRetieContext): string {
  if (!/(?<![A-Za-z])[A-Z][a-z]/.test(text)) return text;
  const lowered = text.replace(/(?<![A-Za-z])[A-Z](?=[a-z])/g, (letter) => letter.toLowerCase());
  const words = lowered.match(/[A-Za-z']+/g) ?? [];
  if (words.length < 2 || words.some((word) => tryParseWord(word, ctx.source) === undefined)) return text;
  return words.some((word) => !ctx.english.has(word)) ? lowered : text;
}

/** A term of the solver in a code span (`dt("slot:adj",able(open,"guzemel"))`, `varn(z(azozo), …)`): a term inside another, or the one that holds a word. */
const TERM_RE = /(?<![a-z])(?:dt\("|[a-z]+\([a-z]+\()/;
/** A word a solver term holds: an atom in quotes, or the name of an act before the term of who does it. */
const TERM_WORD_RE = /(?<=")[a-z]{2,}(?=")|(?<![A-Za-z"])[a-z]{4,}(?=\([a-z]\()/g;

/** The words of a solver term respelled; one spelled like English is listed. */
function respellTerm(text: string, ctx: FormsRetieContext, at: number, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  return text.replace(TERM_WORD_RE, (word, offset: number) => {
    if (TOOL_WORDS.has(word) || tryParseWord(word, ctx.source) === undefined) return word;
    const next = respellWords(word, ctx);
    if (next === word) return word;
    if (ctx.english.has(word)) {
      lines.push({ level: "review", index: at + offset, text: word, detail: `spelled like English, in a solver term; not respelled (${word} → ${next})` });
      return word;
    }
    changes.push({ from: word, to: next, index: at + offset });
    return next;
  });
}

/** What a wrong form alone looks like, and a name in code does not: it starts with a role letter, or is a hook with an ending. */
export const WRONG_FORM_RE = /^(?:(?:th|[bdghvwxyz])[a-z]*[aeou][a-z]*|[aeou]{1,3}[^aeou\W\d_]{1,3})$/; // form: the letters of any role letter, vowel and ending

/** Ageben that English quotes in “ ”, less the mark a sentence closes on inside them (*the name “onuren.”*). */
const QUOTED_RE = /“([a-z][^“”`\n]*?)([.,!?]*)”/g;

/** The Ageben that a page's English quotes in “ ” respelled, when the old grammar reads its every word and one of them is no English word. */
function respellQuoted(prose: string, ctx: FormsRetieContext, at: number, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  return prose.replace(QUOTED_RE, (whole, said: string, end: string, offset: number) => {
    const words = said.split(/\s+/).map((word) => word.replace(/[.,!?]+$/, ""));
    const isAgeben = words.every((word) => /^[a-z]{2,}$/.test(word) && tryParseWord(word, ctx.source) !== undefined) && words.some((word) => word.length > 3 && !ctx.english.has(word) && !TOOL_WORDS.has(word));
    return isAgeben ? `“${respellWords(said, ctx, at + offset + 1, changes, lines)}${end}”` : whole;
  });
}

/** Lists each Ageben word that emphasised English names with no mark on it (*Denied, told by azozon*), as a tool prints it. */
function listBareWords(prose: string, ctx: FormsRetieContext, at: number, lines: FormsRetieLine[]): void {
  const blank = (text: string): string => text.replace(/[^\n]/g, " ");
  // What stands outside `*…*` and `**…**`, and a quote in “ ”, which is read above. A mark that no other closes opens nothing.
  const emphasised = prose.replace(QUOTED_RE, blank).replace(/((\*{1,3})(?=\S)[^*\n]+(?<=\S)\2)|[^*]+|\*+/g, (part, own: string | undefined) => own ?? blank(part));
  for (const { 0: word, index } of emphasised.matchAll(/(?<![A-Za-z0-9_'#/.{=-])[a-z]{5,}(?![A-Za-z0-9_'/(}=-]|\.[a-z])/g)) {
    if (ctx.english.has(word) || TOOL_WORDS.has(word) || tryParseWord(word, ctx.source) === undefined) continue;
    const next = respellWords(word, ctx);
    if (next !== word) lines.push({ level: "review", index: at + index, text: word, detail: `in English, with no mark that says it is Ageben; not respelled (${word} → ${next})` });
  }
}

/** Whether a line is a formula of a word's parts (`owurol + ul → owurolul`): words the old grammar reads, joined by `+`, with an arrow to the word they make. */
function isFormula(text: string, ctx: FormsRetieContext): boolean {
  return /\s→\s/.test(text) && text.trim().split(/\s+[+→]\s+/).every((word) => /^[a-z]+$/.test(word) && tryParseWord(word, ctx.source) !== undefined);
}

/** Whether a one-word span is a number word cited alone (`ragel`, `zre'ebal`), which the body test, made for words with a role letter and roots, does not know. */
function isLoneNumber(text: string, ctx: FormsRetieContext): boolean {
  const word = text.trim().replace(/[.?!]$/, "");
  if (/[A-Z\s]/.test(word) || ctx.english.has(word)) return false;
  return tryParseWord(word, ctx.source)?.family.kind === "number";
}

/** The respeller of a syllable hint in a text that spells no word of its own (*o-wu-ro-lul*), which is read by its letters. */
const hintedWord = (ctx: FormsRetieContext) => (letters: string): string | undefined =>
  letters.length > 3 && !ctx.english.has(letters) && readsBefore(letters, ctx) ? respellWords(letters, ctx) : undefined;

/** The syllable hints of a text with no code span, respelled. */
export function respellHints(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[]): string {
  const derived = respellDerived(text, new Map(), undefined, hintedWord(ctx));
  changes.push(...derived.fixes);
  return derived.text;
}

/**
 * A Markdown page (or a fixture written as one) respelled: each code span and fence line that reads as Ageben by its
 * words, each fragment by its tag, agent summaries with the page; a span that does not read as Ageben and would change
 * is listed for review, unless all that would change in it is a tool's word (`npm run`). `wordsSeen` collects every word a
 * respelled span holds before the retie.
 */
export function respellMarkdownForms(input: string, ctx: FormsRetieContext, wordsSeen?: Set<string>): FormsRetieResult {
  const changes: FormsRetieChange[] = [];
  const lines: FormsRetieLine[] = [];

  const asAgeben = (text: string, index: number): string => {
    if (wordsSeen) for (const { word } of textWords(text, undefined, ctx.source.inventory)) wordsSeen.add(word);
    return respellWords(text, ctx, index, changes, lines);
  };

  const line = (text: string, index: number): string => {
    if (!text.trim()) return text;
    const command = isCommandText(text, ctx);
    if (!command && (REWRITE_CLASSES.has(classifyAgebenSpan(fillSelf(uncapitalized(text, ctx)))) || isLoneNumber(text, ctx) || isFormula(text, ctx))) return asAgeben(text, index);
    const probe: FormsRetieChange[] = [];
    respellWords(text, ctx, index, probe);
    const words = probe.filter((change) => !TOOL_WORDS.has(change.from));
    if (words.length > 0) {
      const why = command ? "a command, or English" : "does not read as Ageben";
      lines.push({ level: "review", index, text, detail: `${why}; not respelled (${words.map((c) => `${c.from} → ${c.to}`).join(", ")})` });
    }
    return text;
  };

  const wrongForms = new Set<string>();
  /** Lists a wrong form alone in a span (`zragexual`, `arl`), which no grammar reads, when it holds a moved spelling; once a page. */
  const listWrongForm = (text: string, index: number): void => {
    const word = text.trim();
    if (!WRONG_FORM_RE.test(word) || TOOL_WORDS.has(word) || wrongForms.has(word)) return;
    wrongForms.add(word);
    const detail = unreadLine(word, ctx);
    if (detail) lines.push({ level: "review", index, text, detail });
  };

  /** An HTML `<code>` body, read with its entities decoded and written back with them. */
  const htmlCode = (body: string, index: number): string => {
    const decoded = decodeHtmlCode(body);
    const [changed, listed] = [changes.length, lines.length];
    const value = line(decoded.value, 0);
    const out = encodeValue(decoded, value);
    if (out === null) throw new Error(`the retie changed more than words in <code>${body}</code>: ${value}`);
    for (const place of [...changes.slice(changed), ...lines.slice(listed)]) place.index = index + decoded.at[place.index]!;
    return out;
  };

  const code = (text: string, index: number, meta: CodeSpanMeta): string => {
    listStrayEndings(text, ctx, index, lines);
    const marker = meta.marker ? LINT_MARKER_RE.exec(meta.marker)?.[1] : undefined;
    if (marker === "fragment") return asAgeben(text, index);
    if (meta.kind === "html") return htmlCode(text, index);
    if (meta.kind === "inline") {
      if (ctx.witnesses?.has(text.trim())) return asAgeben(text, index);
      const letters = fragmentLetters(text, ctx.source);
      const listed = lines.length;
      if (letters !== undefined) {
        const fragment = respellFragment(input, text, letters, index, ctx, changes, lines);
        if (fragment === text && lines.length === listed && tagAfter(input, index + text.length) === undefined) listWrongForm(text, index);
        return fragment;
      }
      if (TERM_RE.test(text)) {
        const term = respellTerm(text, ctx, index, changes, lines);
        if (term !== text) return term;
      }
      const out = line(text, index);
      if (out === text && lines.length === listed) listWrongForm(text, index);
      // A bare old spelling that reads as a root (`owal`, a sense form named alone) is no fragment and no word to move.
      const refs = out === text ? ctx.movedBySpelling.get(text.trim().replace(/^-/, "").replace(/-$/, "")) : undefined;
      if (refs) lines.push({ level: "review", index, text, detail: `spells the old form of ${refs.join(", ")} alone; left as written, respell it by hand` });
      return out;
    }
    const info = meta.info.split(/\s+/)[0] ?? "";
    if (info === "markdown" || info === "md") {
      const inner = respellMarkdownForms(text, ctx, wordsSeen);
      changes.push(...inner.changes.map((c) => ({ ...c, index: c.index + index })));
      lines.push(...inner.lines.map((l) => ({ ...l, index: l.index + index })));
      return inner.text;
    }
    let offset = 0;
    return text
      .split("\n")
      .map((one) => {
        const next = line(one, index + offset);
        offset += one.length + 1;
        return next;
      })
      .join("\n");
  };

  const prose = (text: string, index: number): string => {
    listBareWords(text, ctx, index, lines);
    const elided = text.replace(/(?<=\*)…[a-z]+(?=\*)/g, (word, at: number) => respellWords(word, ctx, index + at, changes, lines));
    return respellQuoted(elided, ctx, index, changes, lines);
  };
  const respelled = transformMarkdown(input, 0, code, prose, { summaries: true, htmlCode: true });
  // A syllable hint and an IPA copy a word's letters, so they follow it. A respelling moves no line, so each is placed by its line.
  const derived = respellDerived(respelled, wordPairsOf(changes), undefined, hintedWord(ctx));
  const [oldStarts, newStarts] = [lineStarts(input), lineStarts(respelled)];
  const placed = (index: number): number => {
    const row = newStarts.findLastIndex((start) => start <= index);
    return Math.min(oldStarts[row]! + index - newStarts[row]!, (oldStarts[row + 1] ?? input.length + 1) - 1); // fallback: the last line ends the text
  };
  changes.push(...derived.fixes.map((fix) => ({ ...fix, index: placed(fix.index) })));
  lines.push(...derived.reviews.map(({ index, text, reason }): FormsRetieLine => ({ level: "review", index: placed(index), text, detail: reason, isSyllable: true })));
  return { text: derived.text, changes, lines };
}

/** The syllables that a text names alone of a word `ctx` moves in it (*zon* beside `azozon`), listed for a text that is moved as what it quotes and so is not walked. */
export function listSyllables(text: string, ctx: FormsRetieContext): FormsRetieLine[] {
  return respellMarkdownForms(text, ctx).lines.filter((line) => line.isSyllable);
}

/** Where each line of a text starts. */
const lineStarts = (text: string): number[] => [0, ...[...text.matchAll(/\n/g)].map(({ index }) => index + 1)];

const capitalized = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * The English names the respelled words move, old to new (`zazozon` → `zazozol` gives `Azozon` → `Azozol`): a name's
 * English is the name as spelled, on every page, so it moves with the word: with the `named` ending, and with a
 * dictionary compound's join. The language's own name and an English word spelled like a name stay (`NOT_NAMES`, lint/stale-names.ts).
 */
export function nameMoves(changes: readonly FormsRetieChange[], ctx: FormsRetieContext): Map<string, string> {
  const names = new Map<string, string>();
  const kept = spellingUnder("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named, ctx.source.inventory);
  const named = ctx.moved.get(`parser.WORD_ENDING_CONSTRUCTIONS.${ENDING.named}`) ?? { from: kept, to: kept };
  for (const [word, next] of new Map(changes.map((change) => [change.from, change.to]))) {
    const parsed = tryParseWord(word, ctx.source);
    if (!parsed || (parsed.ending !== ENDING.named && parsed.ending !== ENDING.nameInstance)) continue;
    const { family } = parsed;
    let stem: string | undefined;
    if (family.kind === "content" && family.roots.length === 1) stem = family.roots[0];
    // A compound name is one name in English, spelled as the word with no role letter (`zohuxaluden` → *Ohuxaluden*).
    else if (family.kind === "x" && family.xFamily === "compound") stem = stemOf(word, ctx.source);
    if (stem === undefined || NOT_NAMES.has(capitalized(stem + named.from))) continue;
    // A dictionary compound's stem moves with its join, so the new name is spelled on the new word's stem.
    const [name, moved] = [capitalized(stem + named.from), capitalized((stemOf(next, ctx.tree) ?? stem) + named.to)];
    if (moved !== name) names.set(name, moved);
  }
  return names;
}

/** Foreign text, whose names stay as written: a payload in code (`<…>`, `&lt;…&gt;`) and in a morph line (`OPAQUE["…"]`). */
const FOREIGN_RE = /<[^<>\n]*>|&lt;[^\n]*?&gt;|OPAQUE\["[^"\n]*"\]/g;

/** The names in English that a text writes on a root or a compound's stem of `stems`, on the old `named` ending: capitalized or shouted, with an English plural or not. Each word as written, where it starts, with the name it writes. */
export function namesWritten(text: string, named: string, stems: { has(stem: string): boolean }): { word: string; name: string; stem: string; index: number }[] {
  const readable = text.replace(FOREIGN_RE, (payload) => " ".repeat(payload.length));
  return [...readable.matchAll(/(?<![A-Za-z])[A-Z](?:[a-z]+|[A-Z]+)(?![A-Za-z])/g)].flatMap(({ 0: word, index }) => {
    const lower = word.toLowerCase();
    for (const plural of ["", "s", "es"]) {
      const single = lower.slice(0, lower.length - plural.length);
      const stem = single.slice(0, -named.length);
      if (!lower.endsWith(plural) || !single.endsWith(named) || !stems.has(stem)) continue;
      const name = capitalized(single);
      return NOT_NAMES.has(name) ? [] : [{ word, name, stem, index }];
    }
    return [];
  });
}

/**
 * The names that `text` writes in English alone, old to new (*Uzozen walks.* gives `Uzozen` → `Uzozel`), which no Ageben
 * word need spell for `nameMoves` to find: a root, or a dictionary compound's stem, of `stems` on the old `named` ending.
 * One that is also a common English word or name (*Owen*) is left, since nothing tells the two apart.
 */
export function writtenNameMoves(text: string, ctx: FormsRetieContext, stems: { has(stem: string): boolean }): Map<string, string> {
  const kept = spellingUnder("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named, ctx.source.inventory);
  const { from, to } = ctx.moved.get(`parser.WORD_ENDING_CONSTRUCTIONS.${ENDING.named}`) ?? { from: kept, to: kept };
  const moves = new Map<string, string>();
  for (const { name, stem } of namesWritten(text, from, stems)) {
    const moved = capitalized((ctx.inventory.stems?.get(stem) ?? stem) + to);
    if (moved !== name && !ctx.english.has(name.toLowerCase())) moves.set(name, moved);
  }
  return moves;
}

/**
 * A page, or a Markdown string, with each name in `names` moved: in its prose, translations, word banks, morph lines and
 * agent summaries, and in its code too, where a capitalized name is a gloss label (`z-←Azozon`) or English, since native
 * text has no capitals. A payload `<…>` stays.
 */
export function followNamesInPage(page: string, names: ReadonlyMap<string, string>): { text: string; changes: FormsRetieChange[] } {
  const moves = new Map(names);
  return followProse(page, { names: moves, words: new Map(), house: moves });
}

/** A `review` line for each name label of `text` that still ends as the map's `named` ending did: of a name that no word of the pages spells, so that nothing moves it. */
export function listOldNameLabels(text: string, ctx: FormsRetieContext): FormsRetieLine[] {
  const named = ctx.moved.get(`parser.WORD_ENDING_CONSTRUCTIONS.${ENDING.named}`);
  if (!named) return [];
  return oldNameLabels(text, named.from, named.to, NOT_NAMES).map(({ label, index }) => ({ level: "review", index, text: label, detail: "a name's gloss label on the old named ending, and no page spells the name; not respelled" }));
}
