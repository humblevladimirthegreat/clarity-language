/**
 * The word endings that the closed-form retie (retie.ts) finds with no word to read them by: written bare (`-l`, `-nx`),
 * joined to a series by a `+` (`a+n`), or after a payload or a gloss label, where no word takes one.
 */
import type { FormsRetieChange, FormsRetieContext, FormsRetieLine } from "./retie.js";
import { transformMarkdown } from "../retie/tokens.js";
import { setForms } from "./word-shape.js";

const ENDINGS = "parser.WORD_ENDING_CONSTRUCTIONS";
const PLURALS = "form.pluralMark";
const SERIES = "parser.JOIN_SERIES";

/** The members of a set that the map moves, old spelling to new. */
const movesOf = (set: string, ctx: FormsRetieContext): Map<string, string> => new Map([...ctx.moved].flatMap(([ref, { from, to }]) => (ref.startsWith(`${set}.`) ? [[from, to]] : [])));

/** The word endings, as the old grammar spells them. */
export const endingSpellings = (ctx: FormsRetieContext): ReadonlySet<string> => new Set(Object.values(setForms(ENDINGS, ctx.source.inventory)));

/** The word endings that the map moves, alone and with the plural after them (`n`, `nx`), old spelling to new. */
export function endingMoves(ctx: FormsRetieContext): ReadonlyMap<string, string> {
  const [endings, plurals] = [movesOf(ENDINGS, ctx), movesOf(PLURALS, ctx)];
  const moves = new Map(endings);
  for (const ending of endingSpellings(ctx)) {
    if (ctx.reads) moves.set(ending, ending);
    for (const plural of Object.values(setForms(PLURALS, ctx.source.inventory))) {
      const to = `${endings.get(ending) ?? ending}${plurals.get(plural) ?? plural}`; // fallback: a part the map leaves keeps its spelling
      if (to !== `${ending}${plural}` || ctx.reads) moves.set(`${ending}${plural}`, to);
    }
  }
  return moves;
}

/** The bare endings of a text that carries no tag to read them by (`-l / -m / -r`, `` `-nx` ``), as the map moves the word endings. */
export function respellBareEndings(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[]): string {
  const moves = endingMoves(ctx);
  return text.replace(/(?<![A-Za-z0-9-])-([a-z]+)(?![A-Za-z{-])/g, (whole, letters: string, index: number) => {
    const next = moves.get(letters);
    if (next === undefined) return whole;
    changes.push({ from: whole, to: `-${next}`, index });
    return `-${next}`;
  });
}

/** `text` with its code spans, fences, HTML comments, link targets and attributes (`{#a-new-one}`) blanked, every other character in its place. */
function maskCode(text: string): string {
  const blank = (part: string): string => part.replace(/[^\n]/g, " ");
  return transformMarkdown(text, 0, blank, (prose) => prose).replace(/<!--[\s\S]*?-->|(?<=\]\()[^)\n]*(?=\))|\{[^{}\n]*\}/g, blank);
}

/** A command that takes options (`wc -l`, `git tag -l`), up to a stop or a quote mark: a letter after `-` there is an option. */
const COMMAND_RE = /\b(?:wc|ls|rg|sed|awk|head|tail|flock|e?grep|git(?: [a-z-]+)?)(?: +[^\s`"',.;:]+)* +-[a-z]*$/;

/** Whether the `-` and letters that end at `end` are an option of a command that `text` writes before them on their line. */
export const isOption = (text: string, end: number): boolean => COMMAND_RE.test(text.slice(text.lastIndexOf("\n", end - 1) + 1, end));

/** Where a page's English names an ending and nothing else can stand: a heading, bold text and a link's text. */
const ENDING_PLACES_RE = /^#{1,6} .*$|\*\*[^*\n]+\*\*|(?<=\[)[^[\]\n]+(?=\]\()/gm;

/** An ending in bold inside a code span, which shows the page's own Markdown (`` `(**-l**)` ``). */
const BOLD_IN_CODE_RE = /(?<=\*\*)-[a-z]+(?=\*\*)/g;

/** `page` as `maskCode` blanks it, with the endings in bold inside its code spans left in their places. */
function maskPage(page: string): string {
  let out = maskCode(page);
  for (const { 0: span, index } of page.matchAll(/(?<!`)`[^`\n]+`(?!`)/g)) {
    for (const bold of span.matchAll(BOLD_IN_CODE_RE)) {
      const at = index + bold.index - 2;
      const text = `**${bold[0]}**`;
      if (out.slice(at, at + text.length).trim() === "") out = `${out.slice(0, at)}${text}${out.slice(at + text.length)}`;
    }
  }
  return out;
}

/**
 * The bare endings of a page's English, which carry no code span and so no tag: moved in a heading (`### A new one (-l)`),
 * in bold (`**-l** is exact`), inside a code span too, and in a link's text (`[Resume with -r](/pronouns#resume-r)`), and listed anywhere else.
 */
export function respellPageEndings(page: string, ctx: FormsRetieContext, changes: FormsRetieChange[], lines: FormsRetieLine[]): string {
  const found: FormsRetieChange[] = [];
  const masked = maskPage(page);
  respellBareEndings(masked, ctx, found);
  const places = [...masked.matchAll(ENDING_PLACES_RE)].map(({ 0: whole, index }) => ({ start: index, end: index + whole.length }));
  let out = page;
  for (const change of found.reverse()) {
    const end = change.index + change.from.length;
    if (isOption(masked, end)) continue;
    if (places.some((place) => change.index >= place.start && end <= place.end)) {
      changes.push(change);
      out = out.slice(0, change.index) + change.to + out.slice(end);
    } else lines.push({ level: "review", index: change.index, text: change.from, detail: `a bare ending in a page's English; not respelled (${change.from} → ${change.to})` });
  }
  return out;
}

/** The bare endings that a text of the code writes outside its code spans (`a new one ends in -l`), as the map moves the word endings; an option of a command stays. */
export function respellTextEndings(text: string, ctx: FormsRetieContext, changes: FormsRetieChange[]): string {
  const found: FormsRetieChange[] = [];
  const masked = maskCode(text);
  respellBareEndings(masked, ctx, found);
  let out = text;
  for (const change of found.reverse()) {
    const end = change.index + change.from.length;
    if (isOption(masked, end)) continue;
    changes.push(change);
    out = out.slice(0, change.index) + change.to + out.slice(end);
  }
  return out;
}

/** Lists each bare ending of a tool's text (`` `-l|m|n`: one of these endings ``), where `-n` may be an option of a command that the text does not name. */
export function listTextEndings(text: string, ctx: FormsRetieContext): FormsRetieLine[] {
  const found: FormsRetieChange[] = [];
  respellBareEndings(text, ctx, found);
  return found.filter(({ index, from }) => !isOption(text, index + from.length)).map(({ index, from, to }) => ({ level: "review", index, text: from, detail: `a bare ending in a tool's text, or an option of a command; not respelled (${from} → ${to})` }));
}

/**
 * The word endings of `endings` that stand on each line of a text with nothing to read them by: after a `-`, alone
 * between quote marks or backticks, and right after a template's gap. `readable` is the text with what no trade moves
 * blanked (a comment, code outside its literals), every character in its place. A tagged one is settled by its tag.
 */
export function endingsAlone(text: string, readable: string, endings: ReadonlySet<string>, isCode: boolean): string[][] {
  return lineSpans(text).map(({ start, end }) =>
    [...readable.slice(start, end).matchAll(/(?<![A-Za-z])[a-z]+(?![A-Za-z])/g)].flatMap(({ 0: letters, index }) => {
      const [from, to] = [start + index, start + index + letters.length];
      const [before, after] = [text[from - 1] ?? "", text[to] ?? ""]; // fallback: the text's own start and end
      if (!endings.has(letters) || /^`?\{/.test(text.slice(to, to + 2))) return [];
      const isAfterDash = before === "-" && !/[A-Za-z0-9#-]/.test(text[from - 2] ?? "") && after !== "-" && !isOption(text, to); // fallback: the text's start
      const isQuoted = /["'`]/.test(before) && before === after;
      return isAfterDash || isQuoted || (isCode && before === "}") ? [letters] : [];
    }),
  );
}

/** Where each line of a text starts and ends. */
function lineSpans(text: string): { start: number; end: number }[] {
  let start = 0;
  return text.split("\n").map((line) => {
    const span = { start, end: start + line.length };
    start = span.end + 1;
    return span;
  });
}

/** The set whose vowels a note names alone in a code span (`` `ao` ≈ add ``): the join series, or the vowel series a hook's column is of. */
export type NoteVowels = "parser.JOIN_SERIES" | "form.vowelSeries";

/**
 * The bare endings of a dictionary row's note, the parts of a join written as its series and its ending (`set join a+n as verb`),
 * and with `vowels`, each member of that set alone in a code span, as the map moves each.
 */
export function respellNote(text: string, ctx: FormsRetieContext, vowels?: NoteVowels): string {
  const [endings, series] = [endingMoves(ctx), movesOf(SERIES, ctx)];
  const [isSeries, isEnding] = [new Set(Object.values(setForms(SERIES, ctx.source.inventory))), endingSpellings(ctx)];
  const alone = vowels === undefined ? new Map<string, string>() : movesOf(vowels, ctx);
  return respellBareEndings(text, ctx, []).replace(/(?<=`)[a-z]+(?=`)/g, (span) => alone.get(span) ?? span).replace(/(?<![A-Za-z+-])([a-z]+)\+([a-z]+)(?![A-Za-z+-])/g, (whole, join: string, ending: string) =>
    isSeries.has(join) && isEnding.has(ending) ? `${series.get(join) ?? join}+${endings.get(ending) ?? ending}` : whole, // fallback: a part the map leaves keeps its spelling
  );
}

/** Letters right after a payload's closing `>` (`z<Sam>n`), where nothing is written. */
const AFTER_PAYLOAD_RE = /(?<=[A-Za-z]<[^<>\n]*>)[a-z]+(?![A-Za-z<])/g;
/** Letters that end a gloss label (`z-speaker-n`, `z-ugobo(speaker)-n`), where a label names the meaning alone. */
const AFTER_LABEL_RE = /(?<=(?<![A-Za-z-])[a-z]{1,2}-[A-Za-z][^\s`-]*-)[a-z]+(?![A-Za-z(-])/g;

/** Lists each ending that the map moves where no word takes one: after a payload or a gloss label, a wrong form that a page may show on purpose. */
export function listStrayEndings(text: string, ctx: FormsRetieContext, at: number, lines: FormsRetieLine[]): void {
  const moves = endingMoves(ctx);
  for (const [re, where] of [[AFTER_PAYLOAD_RE, "a payload"], [AFTER_LABEL_RE, "a gloss label"]] as const) {
    for (const { 0: ending, index } of text.matchAll(re)) {
      if (moves.has(ending)) lines.push({ level: "review", index: at + index, text, detail: `an ending after ${where}, where none is written; not respelled (${ending} → ${moves.get(ending)!})` });
    }
  }
}
