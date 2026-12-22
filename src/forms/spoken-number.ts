/**
 * Written numbers as spoken (number-markers.md#writing-preferred-shorthand): a marker's symbol, digits, exponent and
 * code letters, each spelled by its job in the inventory (`form.numberMarker`, `form.digit`, `form.numberWord`,
 * `form.letterName`). No code table row holds these spellings (code-table.ts), so a number word's builder takes them
 * here as one part the word step (`spellBuilt`) keeps as written, and reads no syllable itself. Uses no Node API, since
 * the site bundles the glosser, which reads this.
 */
import { invariant } from "../assert.js";
import { spokenOfWritten } from "../parse/number-marker.js";
import { part, type BuiltPart } from "./built.js";
import { codeOfJob, codeText, formOfJob, type FormInventory, membersByJob, perInventory } from "./inventory.js";

/** A written number (`+3e-`), its marker's symbol and its body apart. */
export type WrittenNumber = { marker: string; body: string };

/** Digit → its spoken syllable (`form.digit`, numbers.md#counts). */
const digitSyllables = perInventory((inventory): readonly string[] => Object.values(membersByJob(inventory, "form.digit")));

/** A code letter → its letter name (letter-names.md#letter-names): the letter's job in `form.letter`, as `form.letterName` spells it. */
const letterNames = perInventory((inventory) => {
  const out = new Map<string, string>();
  for (const [job, name] of Object.entries(membersByJob(inventory, "form.letterName"))) out.set(codeText(codeOfJob("form.letter", job)), name);
  return out;
});

/** A syllable of `form.numberWord` (`decimalPoint` → `ye`). */
const numberWord = (job: string, inventory: FormInventory): string => formOfJob(inventory, "form.numberWord", job);

const spokenDigits = (digits: string, inventory: FormInventory): string =>
  [...digits].map((digit) => (digit === "." ? numberWord("decimalPoint", inventory) : digitSyllables(inventory)[Number(digit)])).join("");

/** One group spoken: a digitless exponent after its mantissa (`1e` → `bawa`), exponent digits before it (`2e1` → `wabayado`). */
function spokenGroup(group: string, inventory: FormInventory): string | undefined {
  const parts = group.match(/^(\d*(?:\.\d+)?)(?:e(-?)(\d*))?(%\*|%)?$/);
  if (!parts) return undefined;
  const [, mantissa = "", minus, exponent, percent] = parts;
  const sign = numberWord(minus ? "exponentDown" : "exponentUp", inventory);
  let text = spokenDigits(mantissa, inventory);
  if (exponent) text = sign + spokenDigits(exponent, inventory) + (mantissa ? numberWord("exponentEnd", inventory) + text : "");
  else if (minus !== undefined) text += sign;
  return text + (percent === "%*" ? numberWord("percentagePoints", inventory) : percent ? numberWord("percent", inventory) : "");
}

/** One code field spoken: digits, the point `ye`, letter names, and `'` before a vowel (number-markers.md#letter-codes). */
function spokenCode(field: string, inventory: FormInventory): string | undefined {
  let text = "";
  for (let i = 0; i < field.length; i++) {
    const ch = field.startsWith("th", i) ? "th" : field[i]!;
    i += ch.length - 1;
    const syllable =
      ch === "." ? numberWord("decimalPoint", inventory)
      : /\d/.test(ch) ? digitSyllables(inventory)[Number(ch)]
      : (letterNames(inventory).get(ch) ?? (/^[uaoe]$/.test(ch) ? `'${ch}` : undefined));
    if (syllable === undefined) return undefined;
    text += syllable;
  }
  return text;
}

/**
 * A written number as spoken, one part with no role letter or ending; groups take the spoken comma `the`
 * (digitless-exponents.md#group-separator). Undefined for a body no number is written with.
 */
export function spokenPart({ marker, body }: WrittenNumber, inventory: FormInventory): BuiltPart | undefined {
  const code = marker === "_" || marker === "_#";
  const groups = body === "" ? [] : body.split(",").map((field) => (code ? spokenCode : spokenGroup)(field, inventory));
  if (groups.some((group) => group === undefined)) return undefined;
  return part("digits", spokenOfWritten(marker, inventory) + groups.join(numberWord("groupSeparator", inventory)));
}

/** A marker with plain digits, or a digitless exponent, after it, or alone, as spoken ({@link spokenPart}); throws on any other body. */
export function plainSpokenPart(marker: string, body: string, inventory: FormInventory): BuiltPart {
  const spoken = spokenPart({ marker, body }, inventory);
  invariant(spoken, () => `no number is written ${marker}${body}`);
  return spoken;
}
