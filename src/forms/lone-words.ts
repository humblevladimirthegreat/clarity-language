/**
 * The Ageben words of a text that the old grammar doesn't read whole, since it holds a label, a sign or English
 * (retie-source.ts): each stretch between two signs is read by itself, and what the letters leave open is listed.
 */
import { fillSelf } from "../learner-name.js";
import { classifyAgebenSpan } from "../lint/ageben-docs.js";
import { tryParseWord } from "../parse/try-parse.js";
import { TOOL_WORDS, WRONG_FORM_RE, type FormsRetieContext, uncapitalized, PAYLOAD_RES, readsBefore, REWRITE_CLASSES, type FormsRetieChange, type FormsRetieLine, respellWords } from "./retie.js";
import { endsOn, PLAIN_ENDINGS } from "./word-endings.js";

/** Names in code that read as an Ageben word but are none: a tool's words, a tone, the solver's say test, a manifest's function, a relation's field; two that look like a wrong form of one, and English words that no page uses as a form. */
export const CODE_WORDS: ReadonlySet<string> = new Set([...TOOL_WORDS, "warn", "ban", "burn", "bunx", "eval", "rel", "boolean", "demonym", "another", "holder", "doer", "over", "under", "order", "error", "anger", "warm"]);

/** The two hooks that are English function words as well: a file that holds Ageben may hold them as English. */
export const ENGLISH_HOOKS: ReadonlySet<string> = new Set(["on", "an"]); // form: the English words, whatever hook they spell

/** A gap of a truth rule's pattern, with the role and the ending it gives its word (`{A}`, `{K:z:r}`, `{P:v:thul}`). */
export const GAP_RE = /\{[A-Z](?::[a-z]*)*\}/;

/** What a text's words say of it: `ageben` when the old grammar reads each and one is no English word, `spelledSo` when it reads each and all are English too. */
export type Reading = { kind: "ageben" | "spelledSo"; words: string[] } | undefined;

export function readingOf(value: string, ctx: FormsRetieContext): Reading {
  const wordsOf = (text: string): string[] => (text.replace(/\{[^{}]*\}/g, " ").match(/(?<![A-Za-z])[a-z][a-z']+(?![A-Za-z])/g) ?? []).filter((word) => word !== "th");
  const whole = fillSelf(uncapitalized(value, ctx));
  let own = PAYLOAD_RES.reduce((rest, payload) => rest.replace(payload, " "), whole);
  // A pattern with gaps may say its one word inside an aside or a quote (`{A} {P} th(yel {B} {Q}).`).
  if (GAP_RE.test(own) && wordsOf(own).length === 0) own = whole.replace(/<[^<>]*>/g, " ");
  if (/[A-Z][a-z]/.test(own.replace(/\{[^{}]*\}/g, " "))) return undefined;
  const words = wordsOf(own);
  if (words.length === 0 || words.some((word) => CODE_WORDS.has(word) || !readsBefore(word, ctx))) return undefined;
  // The body test, made for words with a role letter and roots, does not know a number word (`gragel`).
  const holdsNumber = words.some((word) => !ctx.english.has(word) && tryParseWord(word, ctx.source)?.family.kind === "number");
  if (!holdsNumber && !REWRITE_CLASSES.has(classifyAgebenSpan(whole))) return undefined;
  return { kind: words.some((word) => !ctx.english.has(word)) ? "ageben" : "spelledSo", words };
}

/** A word of one letter with no payload after it (*a*, not `d<a file>`), which is English. */
const LONE_LETTER_RE = /(?<![A-Za-z<])[a-z](?![A-Za-z<[(~@^])/;

/** What stands between two stretches of a text: a mark no Ageben sentence holds, an HTML tag, a comma, a label's colon, or a sign with a space on each side. */
const SIGN_RE = /<[^<>\n]*>|[=|;"“”`→↔—…()[\]\t\n]|[,:](?=\s|$)|(?<=\s)[<>+/–-](?=\s)/g;
/** Where a stretch that isn't read whole is cut again: after the end of a sentence. */
const PAUSE_RE = /(?<=[.?!])(?=\s)/;
/** A payload, an aside or a cite with its front: no sign inside one ends a stretch. */
const FRONTED_RE = /(?<![A-Za-z])(?:gl|bl|th|[a-z])[~@^]*(?:<[^<>\n]*>|\[[^[\]]*\]|\([^()]*\))/g;
/** What no Ageben sentence holds: a path, a heading id, an option (`page.md#before-barl`), words with a mark and no space between them (`yol.yol`), and a letter alone, which is English (*a*). */
const NOT_WHOLE_RE = /[a-z]-[a-z]|--|[a-z.]\/|#[a-z]|[a-z)\]][.,:][a-z]|(?<![A-Za-z<])[a-z](?=[\s,.?!]|$)/;
/** A payload, or a word that is no part of a name (`z-Azozon`, `#only-when-never-hal`) or of a longer word (`zre'ebal`, *don't*); a quote mark may stand on each side of it (`'yalazun.'`), and English may make it own something (*xun's denial*). */
export const WORD_RE = /<[^<>\n]*>|(?<![A-Za-z#/-]|[A-Za-z]')[a-z]+(?![A-Za-z-]|'(?!s(?![A-Za-z]))[A-Za-z])/g;

/** A stretch of a text between two signs, where it starts, and whether it is a code span. */
type Stretch = { text: string; at: number; sign: string; isCode: boolean };

function stretchesOf(text: string): Stretch[] {
  const masked = text.replace(FRONTED_RE, (payload) => "_".repeat(payload.length));
  const out: Stretch[] = [];
  let from = 0;
  for (const sign of masked.matchAll(SIGN_RE)) {
    out.push({ text: text.slice(from, sign.index), at: from, sign: sign[0], isCode: sign[0] === "`" && out.at(-1)?.sign === "`" });
    from = sign.index + sign[0].length;
  }
  return [...out, { text: text.slice(from), at: from, sign: "", isCode: false }];
}

/** Whether a word is Ageben by its letters alone: the old grammar reads it, and it is no English word nor one of code. */
const isCertain = (word: string, ctx: FormsRetieContext): boolean => word.length > 2 && !CODE_WORDS.has(word) && !ctx.english.has(word) && readsBefore(word, ctx);

/** The words of the closed grammar that English prose uses as its own words. */
const ENGLISH_FORMS: ReadonlySet<string> = new Set(["on", "an", "or", "am", "um", "er", "hen", "her", "then", "than", "when", "den", "dan", "gun", "won", "wan", "yen", "yam", "bar", "bun", "ban", "dual", "war", "ham", "hum", "dam", "gum", "dim", "wham", "them", "ben", "yarn", "don"]); // form: the English words, whatever form they spell

/** Whether a word is one of the closed grammar, and none that code uses as its own. */
const isClosedWord = (word: string, ctx: FormsRetieContext): boolean => {
  const kind = CODE_WORDS.has(word) ? undefined : tryParseWord(word, ctx.source)?.family.kind;
  return kind !== undefined && kind !== "content" && kind !== "number";
};

/** Whether a word spelled like English, or a hook of two letters, names a form for certain (`hal`, `ul`): the closed grammar has it, and English prose does not use it. */
export const namesForm = (word: string, ctx: FormsRetieContext): boolean => (ctx.english.has(word) || word.length <= 2) && !ENGLISH_FORMS.has(word) && isClosedWord(word, ctx);

/** The hooks that English writes side by side (*or an*, *am on*). */
const ENGLISH_PAIRED: ReadonlySet<string> = new Set([...ENGLISH_HOOKS, "or", "am", "um", "er"]); // form: the English words, whatever hook they spell

/** Whether words are a list of hooks (`al el ol ul`), though each may be an English word too. */
const isHookList = (words: readonly string[], ctx: FormsRetieContext): boolean =>
  words.length > 1 && words.some((word) => !ENGLISH_PAIRED.has(word)) && words.every((word) => tryParseWord(word, ctx.source)?.family.kind === "hook");

/**
 * The Ageben of a text that is not Ageben as a whole (a gloss, a table row a test expects, `zwuzer→zazozon`, a sentence
 * after a label). Each stretch between two signs is read by itself, and respelled as a sentence, an English-spelled or
 * short word of it too, when the old grammar reads its every word and one of these holds:
 *
 * - a word of it is no English word (`give: zazozon dual vowurol.`), of `least` letters or more when it stands alone (two in a code span);
 * - its words are a list of hooks (`(al el ol ul)`);
 * - it is one word of the closed grammar that `>` or `/` sets beside Ageben (`tholezem > hal`).
 *
 * In any other stretch each word of `least` letters that is no English word is respelled alone. The marks `« »` quote
 * Ageben, so a text between them is respelled whole when the old grammar reads its every word. A foreign payload stays,
 * and so does a heading id, which moves with its heading.
 *
 * What stays though the map would move it is a `review` line, when `whole`, the text that `text` is a part of, holds
 * other Ageben: a stretch of English-spelled words only, a short word, and an English-spelled word right beside an
 * Ageben one. So is a form that only English stands beside, in a code span, and with `namesForms`, for a test or a row,
 * anywhere (*clashes with hal*), one that `/` or `>` sets beside such a form (`form on / en`), and a wrong form that no grammar reads.
 */
export function respellLoneWords(text: string, ctx: FormsRetieContext, least: number, changes: FormsRetieChange[], lines: FormsRetieLine[], at = 0, whole = text, namesForms = false): string {
  const besideAgeben = (whole.match(WORD_RE) ?? []).some((word) => isCertain(word, ctx));

  const besideForm = new Set<string>();

  /** Lists each word at its place that the map would move. */
  const list = (words: readonly { word: string; at: number; isForm?: boolean }[]): void => {
    const probe: FormsRetieChange[] = [];
    for (const one of words) {
      // What only finds Ageben (`reads`) takes a word that names a form, and lists any other.
      const isFound = ctx.reads && (one.isForm || namesForm(one.word.trim(), ctx));
      if (besideAgeben || one.isForm || isFound) respellWords(one.word, ctx, one.at, isFound ? changes : probe);
    }
    if (probe.length === 0) return;
    if (ctx.reads) return void lines.push(...probe.map(({ from, index }) => ({ level: "review" as const, index, text: from, detail: "spelled like English beside Ageben" })));
    const moves = [...new Set(probe.map(({ from, to }) => `${from} → ${to}`))].join(", ");
    lines.push({ level: "review", index: probe[0]!.index, text: probe[0]!.from, detail: `spelled like English, or too short to tell, beside Ageben in a text that is not read whole; not respelled (${moves})` });
  };

  /** A stretch that is not read whole, word by word. */
  const byWord = (stretch: string, start: number, shortest: number, isCode: boolean): string => {
    const found = [...stretch.matchAll(WORD_RE)].map((match) => ({ word: match[0], at: match.index, reads: !match[0].startsWith("<") && !CODE_WORDS.has(match[0]) && readsBefore(match[0], ctx) }));
    const kept: { word: string; at: number; isForm?: boolean }[] = [];
    let out = "";
    let from = 0;
    for (const [i, one] of found.entries()) {
      if (!one.reads) {
        // A wrong form that no grammar reads (`zragelxezuyel`), which respellWords lists when it holds a moved spelling.
        if (one.word.length > 4 && WRONG_FORM_RE.test(one.word) && endsOn(one.word, PLAIN_ENDINGS, ctx.source.inventory) && !CODE_WORDS.has(one.word)) respellWords(one.word, ctx, start + one.at, [], lines);
        continue;
      }
      if (one.word.length >= shortest && !ctx.english.has(one.word)) {
        out += stretch.slice(from, one.at) + respellWords(one.word, ctx, start + one.at, changes, ctx.witnesses?.has(one.word) ? lines : undefined);
        from = one.at + one.word.length;
        continue;
      }
      // The words right beside it, up to one that no grammar reads or a mark.
      const joined = (a: number, b: number): boolean => found[a]?.reads === true && found[b]?.reads === true && /^\s+$/.test(stretch.slice(found[a].at + found[a].word.length, found[b].at));
      let [first, last] = [i, i];
      while (joined(first - 1, first)) first -= 1;
      while (joined(last, last + 1)) last += 1;
      // A form that a test's title or a row's text names, and one a rewrite's gap stands before (`{pos}ol`).
      const isForm = (isCode && isClosedWord(one.word, ctx)) || (namesForms && (namesForm(one.word, ctx) || besideForm.has(one.word) || /\{[a-z]+\}$/.test(stretch.slice(0, one.at))));
      if (isForm) kept.push({ word: one.word, at: start + one.at, isForm });
      else if (!ctx.english.has(one.word) || found.slice(first, last + 1).some(({ word }) => isCertain(word, ctx))) kept.push({ word: one.word, at: start + one.at });
    }
    list(kept);
    return out + stretch.slice(from);
  };

  /** Whether a stretch the old grammar reads is Ageben. A capital is a name's in English (`even Azozon`), so then a word with none has to say so. */
  const isSentence = (stretch: string, { words }: NonNullable<Reading>, shortest: number): boolean => {
    const own = /[A-Z][a-z]/.test(stretch) ? (stretch.match(WORD_RE) ?? []) : words;
    if (isHookList(words, ctx)) return true;
    return own.some((word) => !ctx.english.has(word) && (word.length >= shortest || (words.length > 1 && word.length > 2)));
  };

  const respellStretch = (stretch: string, start: number, shortest: number, linked: ReadonlySet<string>, isCode: boolean): string => {
    const reading = NOT_WHOLE_RE.test(stretch) ? undefined : readingOf(stretch, ctx);
    if (reading && (isSentence(stretch, reading, shortest) || linked.has(stretch.trim()))) return respellWords(stretch, ctx, start, changes, lines);
    if (reading?.kind === "spelledSo") {
      list([{ word: stretch, at: start, isForm: reading.words.some((word) => (isCode && isClosedWord(word, ctx)) || (namesForms && (namesForm(word, ctx) || besideForm.has(word)))) }]);
      return stretch;
    }
    const parts = stretch.split(PAUSE_RE);
    if (parts.length === 1) return byWord(stretch, start, shortest, isCode);
    let index = start;
    return parts
      .map((part) => {
        const next = respellStretch(part, index, shortest, linked, isCode);
        index += part.length;
        return next;
      })
      .join("");
  };

  return text.replace(/«([^«»\n]*)»|[^«»]+/g, (part, quoted: string | undefined, index: number) => {
    if (quoted !== undefined) {
      const inner = at + index + 1;
      const isAgeben = !LONE_LETTER_RE.test(quoted) && readingOf(quoted, ctx) !== undefined;
      return `«${isAgeben ? respellWords(quoted, ctx, inner, changes, lines) : respellLoneWords(quoted, ctx, least, changes, lines, inner, whole, namesForms)}»`;
    }
    const stretches = stretchesOf(part);
    const linked = linkedWords(stretches, ctx, (one, other) => isCertain(other, ctx) && readsBefore(one, ctx) && tryParseWord(one, ctx.source)?.family.kind !== "content");
    for (const word of linkedWords(stretches, ctx, (one, other) => namesForm(other, ctx) && isClosedWord(one, ctx))) besideForm.add(word);
    return stretches.map((one) => respellStretch(one.text, at + index + one.at, one.isCode ? 2 : least, linked, one.isCode) + one.sign).join("");
  });
}

/** The words spelled as English that `>` or `/` sets beside another word and that `links` takes by it (`tholezem > hal`): each is Ageben wherever it stands alone in the text. */
function linkedWords(stretches: readonly Stretch[], ctx: FormsRetieContext, links: (one: string, other: string) => boolean): ReadonlySet<string> {
  const linked = new Set<string>();
  for (const [i, { text, sign }] of stretches.entries()) {
    if (sign !== ">" && sign !== "/") continue;
    const [left, right] = [/(?<![A-Za-z'-])[a-z]+(?=\s*$)/.exec(text)?.[0], /(?<=^\s*)[a-z]+(?=[\s.]|$)/.exec(stretches[i + 1]!.text)?.[0]];
    if (left === undefined || right === undefined) continue;
    for (const [one, other] of [[left, right], [right, left]] as const) {
      if (ctx.english.has(one) && !CODE_WORDS.has(one) && links(one, other)) linked.add(one);
    }
  }
  return linked;
}
