/**
 * A name's gloss label (glosses.md#round-trip): the name as written, capitalized, so it ends in the inventory's
 * spelling of the `named` ending of `parser.WORD_ENDING_CONSTRUCTIONS` (`azozo` → `Azozon`, or `Azozol` under a trade
 * of `concrete` and `named`). A trade of that ending respells every name label with it: `respellNameLabels` writes a
 * gloss, a morph line or a recorded value as the traded inventory labels its names. Uses no Node API, since the site
 * bundles the parser, which reads this.
 */
import { memberSpelling, memberText } from "./set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { AGEBEN_CONSONANTS, AGEBEN_VOWELS } from "../root-shape.js";
import type { FormInventory } from "./inventory.js";

const capitalized = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

/** A name's label: its root capitalized, with the inventory's `named` ending (`azozo` → `Azozon`). */
export function nameLabel(root: string, inventory: FormInventory): string {
  return capitalized(`${root}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named, inventory)}`);
}

/** The root of a name as a text writes it (`azozon` → `azozo`): the text less the inventory's `named` ending, or undefined when it does not end so. */
export function writtenNameRoot(text: string, inventory: FormInventory): string | undefined {
  const named = memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named, inventory);
  return text.endsWith(named) ? text.slice(0, -named.length) : undefined;
}

/** The root of one name label piece (`Azozon` → `azozo`, `named` spelled `n`), or undefined when it does not end in `named`. */
export function nameLabelStem(piece: string, named: string): string | undefined {
  const lower = piece.toLowerCase();
  return named.length > 0 && lower.length > named.length && lower.endsWith(named) ? lower.slice(0, -named.length) : undefined;
}

const NO_STEMS: ReadonlyMap<string, string> = new Map();
const VOWELS: ReadonlySet<string> = new Set(AGEBEN_VOWELS);
const LETTERS = `[${[...AGEBEN_VOWELS, ...AGEBEN_CONSONANTS].join("")}]`;

/** A capitalized run of root letters, a name label piece's shape: a vowel first, lower case after (`Azozon`, `Onurel`). */
const PIECE = new RegExp(`(?<![A-Za-z0-9_'])[${AGEBEN_VOWELS.join("").toUpperCase()}](?:${LETTERS}|th)*(?![A-Za-z0-9_'])`, "g");

/**
 * `text` with each name label piece that ends in the `from` spelling of `named` written with the `to` spelling
 * (`z-Azozon | v-walk` → `z-Azozol | v-walk`; `d-NAME.CITE.about[Onurel | Alazun]`, `←Azozon.instance`, each piece
 * of `Azozo-x-Alazun`). A piece is a capitalized run of root letters whose stem before the ending ends in a vowel, as
 * a root does; a quoted payload (`"iPhone"`) is foreign text and stays as written. A piece on a dictionary compound's stem
 * takes the stem's new spelling in `stems` (`Inventory.stems`, whose join a move of `concrete` respells: `Oheleboran` →
 * `Oheneboral`), also where `named` itself does not move.
 */
export function respellNameLabels(text: string, from: string, to: string, stems: ReadonlyMap<string, string> = NO_STEMS): string {
  if (from === to && stems.size === 0) return text;
  return text.replace(/"(?:[^"\\]|\\.)*"|[^"]+|"/g, (part) =>
    part.startsWith('"') && part.length > 1
      ? part
      : part.replace(PIECE, (piece) => {
          const stem = nameLabelStem(piece, from);
          if (stem === undefined || !VOWELS.has(stem.at(-1)!)) return piece;
          const moved = stems.get(stem);
          return (moved === undefined ? piece.slice(0, piece.length - from.length) : capitalized(moved)) + to;
        }),
  );
}

/** A label with the role letter before it, a resume's arrow between (`z-←Azozon`), and each piece of a compound's (`b-Azozo-x-Alazun`). */
const LABEL_RE = /(?<![A-Za-z-])(?:th|[gb]l|[a-z])-←?((?:[A-Za-z]+-x-)*[A-Z][a-z]+)/g; // form: the letters of any role letter

/** Each name label of `text` that still ends in the `from` spelling of `named`, where it starts. `others` are capitalized words that are no name of the kind. */
export function oldNameLabels(text: string, from: string, to: string, others: ReadonlySet<string>): { label: string; index: number }[] {
  return [...text.matchAll(LABEL_RE)].flatMap((match) => {
    const label = match[1]!;
    const isOld = label.split("-x-").some((piece) => !others.has(piece) && respellNameLabels(piece, from, to) !== piece);
    return isOld ? [{ label, index: match.index + match[0].length - label.length }] : [];
  });
}

/**
 * `text`'s name labels as the code tables write them (code-respell.ts `codeTables`): from `inventory`'s spelling of
 * `named` to the default inventory's, the code. The gloss index holds its labels so, since it glosses forms in codes;
 * a gloss written under `inventory` is read against it so.
 */
export function codeNameLabels(text: string, inventory: FormInventory): string {
  return respellNameLabels(text, memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named, inventory), memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named));
}

/** `text`'s name labels as `inventory` writes them: from the code's spelling of `named` to `inventory`'s; the inverse of {@link codeNameLabels}. */
export function spelledNameLabels(text: string, inventory: FormInventory): string {
  return respellNameLabels(text, memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named), memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named, inventory));
}
