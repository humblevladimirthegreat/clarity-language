/**
 * The two types a word part's letters have (docs/meta/grammar-tables.md#code-table): a `Spelling` is read against an
 * inventory (`ClassifyTables.inventory`), a `Code` against the code inventory (inventory.ts). Under the default
 * inventory the two are the same letters, so only a trade shows one read as the other; the types make that a compile
 * error. Each passes where a plain `string` is wanted, and neither where the other is.
 *
 * This module holds every cast to either type: a cast to one elsewhere fails `lint inventory sides`
 * (scripts/lint-inventory-sides.ts). `asSpelling` and `asCode` start a type on text whose side its reader knows, and
 * refuse a value already typed, so neither turns one type into the other. `formJob`, `readCode` and `spellCode`
 * (src/parse/word-codes.ts) do that, through a member's job. Uses no Node API, since the site bundles the parser.
 */

declare const SIDE: unique symbol;

/** Letters as an inventory spells them: a word as written, a set's member, an overlay row's sense form. */
export type Spelling = string & { readonly [SIDE]: "spelling" };

/** A job's code: its spelling in the default inventory, as the word grammar gives a part and `readCode` returns one. */
export type Code = string & { readonly [SIDE]: "code" };

/** Text of no known side: `never` for a value already typed as a spelling or a code. */
type Unsided<T extends string> = T extends { readonly [SIDE]: string } ? never : T;

/** Text its reader knows an inventory spells: a word as written, a column of a data file. */
export function asSpelling<T extends string>(text: Unsided<T>): Spelling {
  return text as string as Spelling;
}

/** Letters their reader knows are a code: a part the word grammar gives, a value of a reading, a piece of a longer code. */
export function asCode<T extends string>(text: Unsided<T>): Code {
  return text as string as Code;
}

/** Codes written one after another, as one code: a series and an ending (`al`). */
export function joinCodes(...codes: readonly Code[]): Code {
  return codes.join("") as Code;
}

/**
 * A `sense` or `rootEnding` member as its set holds it, to be looked up in an inventory: its stem as written, its ending
 * as a code (no such set's spelling moves with an ending), and any plural `-x`.
 */
export function heldSpelling(stem: string, ending: Code | undefined, plural = false): Spelling {
  return `${stem}${ending ?? ""}${plural ? "x" : ""}` as Spelling;
}

/** The default inventory's spelling of a code, which is its own letters: for tables built on that inventory, and for a code no set holds. */
export function defaultSpelling(code: Code): Spelling {
  return code as string as Spelling;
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

/** `T` with each spelling in it a code: what a table built from an inventory holds when it is built from the code inventory. */
export type Coded<T> = T extends Spelling
  ? Code
  : T extends string | number | boolean | undefined | null
    ? T
    : T extends ReadonlyMap<infer K, infer V>
      ? ReadonlyMap<Coded<K>, Coded<V>>
      : T extends ReadonlySet<infer E>
        ? ReadonlySet<Coded<E>>
        : T extends readonly (infer E)[]
          ? readonly Coded<E>[]
          : { readonly [K in keyof T as K extends Spelling ? Code : K]: Coded<T[K]> };

/** A value built from the default inventory, its spellings read as the codes they are there; only inventory.ts calls it. */
export function coded<T>(built: T): Coded<T> {
  return built as unknown as Coded<T>;
}
