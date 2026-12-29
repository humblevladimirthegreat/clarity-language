/**
 * The word endings that the closed-form retie (retie.ts) finds with no word to read them by: written bare (`-l`, `-nx`),
 * joined to a series by a `+` (`a+n`), or after a payload or a gloss label, where no word takes one.
 */
import type { FormsRetieChange, FormsRetieContext, FormsRetieLine } from "./retie.js";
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
    for (const plural of Object.values(setForms(PLURALS, ctx.source.inventory))) {
      const to = `${endings.get(ending) ?? ending}${plurals.get(plural) ?? plural}`; // fallback: a part the map leaves keeps its spelling
      if (to !== `${ending}${plural}`) moves.set(`${ending}${plural}`, to);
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

/** The bare endings of a page's link texts (`[-l](/pronouns#a-new-one)`, `[Resume with -r](/pronouns#resume-r)`), which carry no code span and so no tag. */
export function respellLinkEndings(page: string, ctx: FormsRetieContext, changes: FormsRetieChange[]): string {
  return page.replace(/(?<=\[)[^[\]`\n]+(?=\]\()/g, (label, index: number) => {
    const own: FormsRetieChange[] = [];
    const next = respellBareEndings(label, ctx, own);
    changes.push(...own.map((change) => ({ ...change, index: index + change.index })));
    return next;
  });
}

/** The bare endings of a dictionary row's note, and the parts of a join written as its series and its ending (`set join a+n as verb`), as the map moves each. */
export function respellNote(text: string, ctx: FormsRetieContext): string {
  const [endings, series] = [endingMoves(ctx), movesOf(SERIES, ctx)];
  const [isSeries, isEnding] = [new Set(Object.values(setForms(SERIES, ctx.source.inventory))), endingSpellings(ctx)];
  return respellBareEndings(text, ctx, []).replace(/(?<![A-Za-z+-])([a-z]+)\+([a-z]+)(?![A-Za-z+-])/g, (whole, join: string, ending: string) =>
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
