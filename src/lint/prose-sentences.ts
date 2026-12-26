// The sentences and table rows of a grammar page, which its rows and claims quote (`src/grammar/cites.ts`) and the prose
// check judges (grammar-absolutes.ts).
import { stripFormTags } from "../forms/form-tag.js";
import { BADGE_START, BADGE_END } from "../grammar/trait-badge.js";

type Span = { start: number; end: number };

/** The page's prose lines and its table rows: the lines outside front matter, comments, fences, block quotes and headings, less the marks of a `:::` box and the lines that hold only an anchor. */
function pageLines(markdown: string): { prose: Span[]; rows: Span[] } {
  const prose: Span[] = [];
  const rows: Span[] = [];
  let at = 0;
  let fence = false;
  let comment = false;
  let badge = false;
  let front = markdown.startsWith("---\n");
  let first = true;
  for (const line of markdown.split("\n")) {
    const start = at;
    at += line.length + 1;
    const trimmed = line.trim();
    if (front) {
      if (!first && trimmed === "---") front = false;
      first = false;
      continue;
    }
    if (comment) {
      if (trimmed.includes("-->")) comment = false;
      continue;
    }
    if (badge || trimmed === BADGE_START) {
      badge = trimmed !== BADGE_END;
      continue;
    }
    if (trimmed.startsWith("<!--")) {
      comment = !trimmed.includes("-->");
      continue;
    }
    if (/^(```|~~~)/.test(trimmed)) {
      fence = !fence;
      continue;
    }
    if (fence || trimmed === "" || /^(#|>|:::)/.test(trimmed) || /^<a id="[^"]*"><\/a>$/.test(trimmed)) continue;
    (trimmed.startsWith("|") ? rows : prose).push({ start, end: start + line.length });
  }
  return { prose, rows };
}

/** Inline code masked with `x`, so a sentence never splits inside it; the offsets stay. */
export const maskCode = (text: string) => text.replace(/`[^`\n]*`/g, (m) => "`" + "x".repeat(m.length - 2) + "`");

/** An italic run on one line, `*…*` or `_…_` (never bold `**…**`, nor a `_` inside a word). */
const ITALIC = /(?<!\*)\*(?![\s*])[^*\n]*?(?<!\s)\*(?!\*)|(?<![_\w])_(?![\s_])[^_\n]*?(?<!\s)_(?![_\w])/g;

/** Sentence ends (`.`, `?`, `!`) inside italics masked with `x`, after {@link maskCode}; the offsets stay. The last one stays an end when a capital follows, as in `is *Azozon walks.* The verb…`. */
const maskItalics = (text: string) =>
  text.replace(ITALIC, (m, at: number) => {
    const ends = /^[)"”]*\s+[A-Z]/.test(text.slice(at + m.length)) ? m.length - 2 : m.length;
    return m.slice(0, ends).replace(/[.?!]/g, "x") + m.slice(ends);
  });

/**
 * The sentences of one run of text, with their offsets in it: split after `.`, `?`, `!` (and a closing mark) before a
 * space and a capital, an emphasis mark, a backtick, a paren or a quote, never inside inline code or italics or after
 * *e.g.* or *i.e.*, and before a list item on a line of its own. `→`, `≈` and `;` split nothing. A sentence whose last
 * mark sits inside italics ends there only before a capital (`*A trace remains!* Next.`): before a backtick, a paren or
 * more italics the rest often belongs to it (`*A trace remains!* (said of rain)`).
 */
export function splitSentences(raw: string): { start: number; text: string }[] {
  return splitTagged(raw).map((s) => ({ start: s.start, text: stripFormTags(s.text) }));
}

/** The sentences of {@link splitSentences} with their fragment tags kept, as a grammar file owns them. */
export function splitTagged(raw: string): { start: number; text: string }[] {
  const out: { start: number; text: string }[] = [];
  const masked = maskItalics(maskCode(raw));
  let from = 0;
  const cut = /(?<!\b(?:e\.g|i\.e))[.?!][*_)"”]*\s+(?=[A-Z*_`("“])|\n\s*(?=[-*+] |\d+\. )/g;
  for (let m = cut.exec(masked); ; m = cut.exec(masked)) {
    const to = m ? m.index + m[0].length : raw.length;
    const text = raw.slice(from, to).trim();
    if (text) out.push({ start: from + (raw.slice(from, to).length - raw.slice(from, to).trimStart().length), text });
    if (!m) break;
    from = to;
  }
  return out;
}

/** The sentences of a paragraph run, with their offsets ({@link splitSentences}). */
function sentences(markdown: string, spans: Span[]): { start: number; text: string }[] {
  const out: { start: number; text: string }[] = [];
  // Join the lines of one paragraph: consecutive spans whose gap is one newline.
  const runs: Span[] = [];
  for (const s of spans) {
    const last = runs[runs.length - 1];
    if (last && s.start === last.end + 1) last.end = s.end;
    else runs.push({ ...s });
  }
  for (const run of runs) for (const s of splitSentences(markdown.slice(run.start, run.end))) out.push({ start: run.start + s.start, text: s.text });
  return out;
}

/** Every prose sentence of a page, with its offset: what the prose check reads (`grammarAbsolutes`, `formTriggers`). */
export const proseSentences = (markdown: string): { start: number; text: string }[] => sentences(markdown, pageLines(markdown).prose);

/** Every table row of a page, with its offset. */
export const tableRows = (markdown: string): { start: number; text: string }[] => pageLines(markdown).rows.map(({ start, end }) => ({ start, text: stripFormTags(markdown.slice(start, end)) }));
