/**
 * Character-level scans over surface text that the tokenizer, word parser and doc tools share: lowercasing native
 * text, finding where a written span or tone mark ends, and splitting text into word chunks.
 */
import { defaultFormInventory, type FormInventory, formOfJob, membersByJob, perInventory } from "../forms/inventory.js";

/**
 * The fronts a written span opens with in an inventory, longest first: each role letter (`form.roleLetter`), and the
 * left-bound `gl-` and hosted `bl-` (the adjective's and the extra noun's letter, then the hosted mark), since a span is
 * a `bl-` word's body or a `gl-` adjective (spans.md#pos).
 */
const spanFronts = perInventory((inventory): readonly string[] => {
  const letter = (job: string): string => formOfJob(inventory, "form.roleLetter", job);
  const hosted = formOfJob(inventory, "form.wordMark", "hosted");
  const fronts = [...Object.values(membersByJob(inventory, "form.roleLetter")), letter("adjective") + hosted, letter("extraNoun") + hosted];
  return fronts.sort((a, b) => b.length - a.length);
});
const OPEN_CLOSE: Record<string, string> = {
  "[": "]",
  "(": ")",
  "<": ">",
};

/**
 * Native text is unicase lowercase (phonology.md#vowels), so read any capital as its lowercase letter.
 * Opaque payloads (`<…>`) keep their spelling (spans.md#loans). Same length as the input, so offsets hold.
 */
export function lowerNative(text: string): string {
  let out = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "<") {
      const gt = text.indexOf(">", i + 1);
      const end = gt < 0 ? text.length : gt + 1;
      out += text.slice(i, end);
      i = end;
      continue;
    }
    const lt = text.indexOf("<", i);
    const end = lt < 0 ? text.length : lt;
    out += text.slice(i, end).replace(/[A-Z]/g, (c) => c.toLowerCase());
    i = end;
  }
  return out;
}

/** Index just after a paired span starting at `openAt` (the opening bracket). */
export function scanPairedEnd(text: string, openAt: number): number | undefined {
  const open = text[openAt];
  if (!open) return undefined;
  const close = OPEN_CLOSE[open];
  if (!close) return undefined;

  if (open === "<") {
    const gt = text.indexOf(">", openAt + 1);
    return gt < 0 ? undefined : gt + 1;
  }

  let depth = 1;
  // Spans of the other bracket pair still open inside.
  let otherDepth = 0;
  let i = openAt + 1;
  while (i < text.length) {
    const c = text[i]!;
    if (c === "<") {
      const inner = scanPairedEnd(text, i);
      if (inner === undefined) return undefined;
      i = inner;
      continue;
    }
    if (c === open) {
      depth += 1;
      i += 1;
      continue;
    }
    if (c === close) {
      depth -= 1;
      i += 1;
      // A close-all `|` just inside the bracket closes every span still open, so the span ends here at any depth
      // (span-nesting.md#close-forms-complete-editorial-close-all).
      if (depth === 0 || text[i - 2] === "|") return i;
      continue;
    }
    if (c === "[" || c === "(") otherDepth += 1;
    else if ((c === "]" || c === ")") && otherDepth > 0) {
      // The close-all closes this span too when it is written on an inner span of the other pair
      // (`d[ azozon th(hugowul |)`).
      if (text[i - 1] === "|") return i + 1;
      otherDepth -= 1;
    }
    i += 1;
  }
  return undefined;
}

/** The marks written just inside a span's closing bracket: editorial `#`, close-all `|`, or both as `#|`. */
const CLOSE_MARKS = /(?:^|\s|(?<=[a-z]))(#?\|?)$/;

/**
 * A span's inside as the text to read, and its close marks (span-nesting.md#close-forms-complete-editorial-close-all).
 * A close-all `|` closes every span still open inside, so with `closeOpen` each of them gets its closing bracket before
 * the inside is read (`d[ azozon th(hugowul |]` reads `azozon th(hugowul)`, span-nesting.md#nesting).
 */
export function spanInside(payload: string, closeOpen = true): { text: string; close: string } {
  const trimmed = payload.trim();
  const close = trimmed.match(CLOSE_MARKS)?.[1] ?? "";
  const text = close ? trimmed.slice(0, -close.length).trim() : trimmed;
  if (!closeOpen || !close.endsWith("|")) return { text, close };
  const open: string[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i]!;
    if (c === "<") {
      // An opaque payload keeps its spelling, brackets and all (spans.md#loans).
      const gt = text.indexOf(">", i + 1);
      if (gt < 0) break;
      i = gt;
    } else if (c === "[" || c === "(") open.push(OPEN_CLOSE[c]!);
    else if (c === open.at(-1)) open.pop();
  }
  return { text: text + open.reverse().join(""), close };
}

/**
 * Length of a leading tone mark at `i`, or 0. A mark is a stack of `! ? % & ;` in any order, each
 * at most twice (`!!`, `?!`, `&;`, `%?!`); the longest such prefix of the run counts.
 */
export function toneMarkLength(text: string, i: number): number {
  const seen = new Map<string, number>();
  let j = i;
  for (; j < text.length && "!?%&;".includes(text[j]!); j += 1) {
    const count = (seen.get(text[j]!) ?? 0) + 1;
    if (count > 2) break;
    seen.set(text[j]!, count);
  }
  return j - i;
}

/** Length of the run of tone-mark characters at `i` (valid mark or not), or 0. */
export function toneRunLength(text: string, i: number): number {
  let j = i;
  while (j < text.length && "!?%&;".includes(text[j]!)) j += 1;
  return j - i;
}

function skipMarks(text: string, i: number): number {
  // `^` only opens the instance mark `^@` (spans.md#when-required).
  while (i < text.length && (text[i] === "@" || text[i] === "~" || text.startsWith("^@", i))) i += text[i] === "^" ? 2 : 1;
  return i;
}

/** The span front at `i` as `inventory` spells it (`spanFronts`): the longest the text opens with there, or undefined. */
export function spanFrontAt(text: string, i: number, inventory: FormInventory = defaultFormInventory()): string | undefined { // default inventory: a caller that names none reads the tree's words
  return spanFronts(inventory).find((front) => text.startsWith(front, i));
}

/**
 * If `start` begins a writing-span atom (`d[…]`, `th(…)`, `z@<Sam>`, `@<Sam>`), its front a role letter as `inventory` spells it,
 * return the index after the closing bracket.
 */
export function writingSpanEnd(text: string, start: number, inventory: FormInventory = defaultFormInventory()): number | undefined { // default inventory: a caller that names none reads the tree's words
  let i = start;
  if (i >= text.length) return undefined;

  // The longest front the text opens with, as the inventory spells it (`spanFronts`).
  const posLen = spanFrontAt(text, i, inventory)?.length ?? 0;
  if (posLen > 0 && i + posLen < text.length) {
    i += posLen;
    i = skipMarks(text, i);
    if (text[i] && text[i]! in OPEN_CLOSE) {
      return scanPairedEnd(text, i);
    }
    return undefined;
  }

  i = skipMarks(text, start);
  if (i > start && text[i] === "<") {
    return scanPairedEnd(text, i);
  }
  if (text[start] === "<") {
    return scanPairedEnd(text, start);
  }
  return undefined;
}

function peelPunct(chunk: string): string {
  if (chunk.length > 1 && ".?!".includes(chunk.at(-1)!)) return chunk.slice(0, -1);
  return chunk;
}

/** Word tokens: writing spans stay whole (found as `inventory` spells them); island edges skipped; trailing `.?!` peeled. */
export function scanWordTokens(text: string, inventory: FormInventory = defaultFormInventory()): string[] { // default inventory: a caller that names none reads the tree's words
  const trimmed = lowerNative(text.trim());
  if (!trimmed) return [];
  const tokens: string[] = [];
  let i = 0;
  while (i < trimmed.length) {
    while (i < trimmed.length && /\s/.test(trimmed[i]!)) i += 1;
    if (i >= trimmed.length) break;
    if (trimmed[i] === "{" || trimmed[i] === "}") {
      i += 1;
      continue;
    }
    const tone = toneMarkLength(trimmed, i);
    if (tone) {
      i += tone;
      continue;
    }
    const spanEnd = writingSpanEnd(trimmed, i, inventory);
    if (spanEnd !== undefined) {
      tokens.push(trimmed.slice(i, spanEnd));
      i = spanEnd;
      // A sentence mark right after the span is peeled, as it is after any other word.
      let mark = i;
      while (mark < trimmed.length && ".?!".includes(trimmed[mark]!)) mark += 1;
      if (mark > i && (mark >= trimmed.length || /\s/.test(trimmed[mark]!))) i = mark;
      continue;
    }
    let j = i;
    while (j < trimmed.length && !/\s/.test(trimmed[j]!) && trimmed[j] !== "{" && trimmed[j] !== "}") j += 1;
    const word = peelPunct(trimmed.slice(i, j));
    if (word) tokens.push(word);
    i = j;
  }
  return tokens;
}

/**
 * Whitespace-separated chunks of an utterance, with each written span kept whole (a span may hold spaces; found as `inventory` spells them)
 * and any leading tone mark or trailing sentence mark left on its chunk.
 */
export function scanChunks(text: string, inventory: FormInventory = defaultFormInventory()): { text: string; start: number }[] { // default inventory: a caller that names none reads the tree's words
  text = lowerNative(text);
  const chunks: { text: string; start: number }[] = [];
  let i = 0;
  while (i < text.length) {
    if (/\s/.test(text[i]!)) {
      i += 1;
      continue;
    }
    const start = i;
    let j = i + toneRunLength(text, i);
    const spanEnd = writingSpanEnd(text, j, inventory);
    if (spanEnd !== undefined) j = spanEnd;
    while (j < text.length && !/\s/.test(text[j]!)) j += 1;
    chunks.push({ text: text.slice(start, j), start });
    i = j;
  }
  return chunks;
}
