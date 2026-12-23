/**
 * The types a word part has (docs/meta/grammar-tables.md#code-table): a `Spelling` is letters, read against an
 * inventory (`ClassifyTables.inventory`); a `Code` names a set's member and is opaque, so no string operation takes
 * one and it passes where no `string` is wanted. Its value is its member's set and job (`closed.turn:command`), which
 * no inventory spells a member as. A code compares by `===` and keys a `Map`. Its letters in the tree's own spelling,
 * for an atom, a key or a message, are a `CodeText` (`codeText`, inventory.ts).
 *
 * This module holds every cast to either type: a cast to one elsewhere fails `lint inventory sides`
 * (scripts/lint-inventory-sides.ts). `asSpelling` starts a spelling on text whose side its reader knows, and refuses a
 * value already typed; a code is only looked up (`codeOfJob`, inventory.ts), never made of text. `formJob`, `readCode`
 * and `spellCode` (src/forms/word-codes.ts) turn a spelling into a code and back, through a member's job. Uses no Node
 * API, since the site bundles the parser.
 */

declare const SIDE: unique symbol;

/** Letters as an inventory spells them: a word as written, a set's member, an overlay row's sense form. */
export type Spelling = string & { readonly [SIDE]: "spelling" };

/** What a parsed word keeps of its letters, for the type of `LexWord` (src/parse/types.ts): itself as written, and its overlay row's sense form. */
export type WrittenLetters = { readonly raw: Spelling; readonly senseForm: Spelling };

/** A member's code, as `codeOfJob` and `readCode` return one: its set and job, opaque, with no letters to read. */
export type Code = { readonly [SIDE]: "code" };

/**
 * A code's letters in the tree's own spelling, as text to print or to key by (`codeText`, inventory.ts): the solver's
 * atom, a match path, a reading's value, a message. No trade in memory moves it, so it is never read as a word's
 * letters; what reads one back finds its job (`jobOfText`).
 */
export type CodeText = string & { readonly [SIDE]: "text" };

/** Text of no known side: `never` for a value already typed as a spelling or a code's text. */
type Unsided<T extends string> = T extends { readonly [SIDE]: string } ? never : T;

/** Text its reader knows an inventory spells: a word as written, a column of a data file. */
export function asSpelling<T extends string>(text: Unsided<T>): Spelling {
  return text as string as Spelling;
}

/** The code of a set's job, its value the two; only inventory.ts calls it, for the set that spells the member itself. */
export function codeNamed(set: string, job: string): Code {
  return `${set}:${job}` as unknown as Code;
}

/** The set and job a code names; only inventory.ts calls it. */
export function namedBy(code: Code): { set: string; job: string } {
  const value = code as unknown as string;
  const at = value.indexOf(":");
  return { set: value.slice(0, at), job: value.slice(at + 1) };
}

/** Letters typed as a code's text; only inventory.ts calls it. */
export function asCodeText(letters: string): CodeText {
  return letters as CodeText;
}

/** A set's spelling by job: `closed.turn` → `{ command: "yol", … }`. */
export type SetForms = Readonly<Record<string, Spelling>>;

/** A set's code by job. */
export type SetCodes = Readonly<Record<string, Code>>;

/** A form table's or a data set's spellings by job, typed as an inventory holds them. */
export function asSetForms(forms: Readonly<Record<string, string>>): SetForms {
  return forms as SetForms;
}

/** Moves of a set's members, each spelling to its new one, as `movedFormInventory` takes them. */
export function spellingMoves(moves: Iterable<readonly [string, string]>): Map<Spelling, Spelling> {
  return new Map(moves) as Map<string, string> as Map<Spelling, Spelling>;
}
