/**
 * Text that quotes a text the closed-form retie respelled (retie.ts), such as a row's `quote` of a page or a test's
 * pattern on a row's message, moved as the quoted text moved: the retie respells letter runs and adds or drops none, so
 * run for run the text before is the text after. A quote is found as the row check finds it (cites.ts `citeProblem`):
 * without form tags, spaces, `*` and `_`.
 */
import { stripFormTags } from "./form-tag.js";

const RUN_RE = /[A-Za-z]+/g;
/** A letter run, or a form tag whole: a quote keeps its tags as they are, since a tag names a member by its job. */
const RUN_OR_TAG_RE = /(?<=`)\{data-form=[^\s{}]+\}|[A-Za-z]+/g;

type Quotable = { before: string; after: string };
/** A text's letter runs before and after, its normalized form before, and for each character of that the run it is in or the next one. */
type Aligned = { from: readonly string[]; to: readonly string[]; plain: string; runAt: readonly number[] };

function align({ before, after }: Quotable): Aligned {
  const old = stripFormTags(before);
  const from = old.match(RUN_RE) ?? [];
  const to = stripFormTags(after).match(RUN_RE) ?? [];
  if (from.length !== to.length) throw new Error(`a retie changed more than words: ${from.length} letter runs before, ${to.length} after, in ${JSON.stringify(old.slice(0, 80))}`);
  let plain = "";
  const runAt: number[] = [];
  let run = -1;
  let letters = false;
  for (const char of old) {
    const letter = /[A-Za-z]/.test(char);
    if (letter && !letters) run += 1;
    letters = letter;
    if (/[\s*_]/.test(char)) continue;
    plain += char;
    for (let unit = 0; unit < char.length; unit++) runAt.push(letter ? run : run + 1);
  }
  return { from, to, plain, runAt };
}

/** A reader of quotes of `texts`, each a text before and after the retie: a quote with its letter runs moved, or undefined when no text holds it or it holds nothing that moved. */
export function quotesOf(texts: readonly Quotable[]): (quote: string) => string | undefined {
  const aligned = texts.filter(({ before, after }) => before !== after).map(align);
  return (quote) => {
    const plain = stripFormTags(quote).replace(/[\s*_]+/g, "");
    if (plain === "") return undefined;
    for (const { from, to, plain: whole, runAt } of aligned) {
      const at = whole.indexOf(plain);
      if (at < 0) continue;
      let run = runAt[at]!;
      let told = true;
      const moved = quote.replace(RUN_OR_TAG_RE, (word) => {
        if (word.startsWith("{")) return word;
        const [old, next] = [from[run], to[run]];
        run += 1;
        if (old === word) return next!;
        told &&= old === next; // the quote cuts this word short, so only a word that stays is told
        return word;
      });
      if (told) return moved === quote ? undefined : moved;
    }
    return undefined;
  };
}
