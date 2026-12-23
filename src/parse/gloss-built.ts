/** Built words spelled from their glosses ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)): hook, numeric and role prefixes before an `x` seam. */
import { built, frontPartsOf, part, TH_SEAM, W_SEAM, X_SEAM, type BuiltPart, type BuiltWord, codePart, endingPart, vowelPart } from "../forms/built.js";
import { type GlossIndex, stemOn } from "./gloss-inverse.js";
import { REACH_BY_LABEL, ROLE_FRONT, partCode } from "./gloss-labels.js";
import { abilityTail } from "./gloss-leaf-ability.js";
import { spokenNumberStems } from "./gloss-leaf-number-label.js";
import { spokenPart } from "../forms/spoken-number.js";
import { numberOfLabel, chainStems } from "./gloss-numbers.js";
import { type FormInventory } from "../forms/inventory.js";
import { leafPattern } from "../forms/leaf-front.js";
import { HOOK_EXTRA_NOUN_GLOSS } from "./morph-gloss-tables.js";
import { memberCode, type MemberJob, membersIn, memberText } from "../forms/set-jobs.js";

/** Hook prefix label → the hooks it labels, by job (`contrary-to` → `contraryTo`). */
const HOOKS_BY_LABEL: ReadonlyMap<string, readonly MemberJob<"parser.HOOK_EXTRA_NOUN">[]> = Map.groupBy(
  Object.keys(HOOK_EXTRA_NOUN_GLOSS) as MemberJob<"parser.HOOK_EXTRA_NOUN">[],
  (hook) => HOOK_EXTRA_NOUN_GLOSS[hook]!,
);

/** A numeric prefix's digitless kind label → its written body, marker and digitless exponent (numeric-derivation.md). */
const NUMERIC_KIND: Record<string, { marker: string; body: string }> = {
  infinity: { marker: "+", body: "e" },
  grain: { marker: "+", body: "e-" },
  void: { marker: "-", body: "e" },
  quasi: { marker: "-", body: "e-" },
  origin: { marker: "#", body: "e-" },
  telos: { marker: "#", body: "e" },
  poly: { marker: "+", body: "" },
  de: { marker: "-", body: "" },
};

/** A numeric prefix's zero × exponent label and its wiped rank → the shorthand body (numeric-derivation.md#zero-exponent-derivation). */
const ZERO_EXPONENT_BODY: Record<string, string> = {
  "total-null": "+0e",
  "null-grain": "+0e-",
  "absolute-residue": "-0e",
  "micro-residue": "-0e-",
  disqualified: "#0e",
};

/** A count in a prefix label → its digits (`three` → `3`, `20` → `20`). */
function digitsOf(count: string | undefined): string | undefined {
  if (count === undefined) return "1";
  const number = numberOfLabel(count);
  return number?.marker === "+" ? number.digits : undefined;
}

/**
 * A prefix label of a body with a digit or an exponent → its shorthand body, marker and rest apart (morph-gloss-labels.ts
 * `numericBodyLabel`): `quasi-two` → `-e-2`, `gazillion` → `+1e`, `umpteenth-first` → `#1e-`, `magnitude-three` →
 * `+e3`, `five-e-minus-one` → `+5e-1`, `three-percent` → `+3%`.
 */
function numericBodyOfLabel(label: string): { marker: string; body: string } | undefined {
  const zero = ZERO_EXPONENT_BODY[label];
  if (zero) return { marker: zero[0]!, body: zero.slice(1) };
  const sign = (minus: string | undefined) => (minus ? "-" : "+");
  const quasi = label.match(/^quasi-(.+)$/);
  if (quasi) return withDigits("-", (d) => `e-${d}`, quasi[1]);
  const band = label.match(/^(minus-)?magnitude-(minus-)?(.+)$/);
  if (band) return withDigits(sign(band[1]), (d) => `e${band[2] ? "-" : ""}${d}`, band[3]);
  const amount = label.match(/^(minus-)?(?:(.+)-)?gazillion(th)?$/);
  if (amount) return withDigits(sign(amount[1]), (d) => `${d}e${amount[3] ? "-" : ""}`, amount[2]);
  const rank = label.match(/^(?:(.+)-)?umpteenth(-first)?$/);
  if (rank) return withDigits("#", (d) => `${d}e${rank[2] ? "-" : ""}`, rank[1]);
  const power = label.match(/^(minus-)?(.+)-e-(minus-)?(.+)$/);
  if (power) {
    const exponent = digitsOf(power[4]);
    return exponent === undefined ? undefined : withDigits(sign(power[1]), (d) => `${d}e${power[3] ? "-" : ""}${exponent}`, power[2]);
  }
  const percent = label.match(/^(minus-)?(.+)-percent$/);
  return percent ? withDigits(sign(percent[1]), (d) => `${d}%`, percent[2]) : undefined;
}

/** A marker and the body its count's digits give, or nothing when the count is not one. */
function withDigits(marker: string, body: (digits: string) => string, count: string | undefined): { marker: string; body: string } | undefined {
  const digits = digitsOf(count);
  return digits === undefined ? undefined : { marker, body: body(digits) };
}

/** A numeric prefix's number as spoken before its seam: `two` → `rado`, `1st` → `roba`, `_1` → `reba`, `quasi` → `ruwu`, `total-null` → `ramowa`. */
function numericStem(label: string, inventory: FormInventory): BuiltPart | undefined {
  const kind = NUMERIC_KIND[label];
  if (kind) return spokenPart(kind, inventory);
  const body = numericBodyOfLabel(label);
  if (body) return spokenPart(body, inventory);
  const source = label.match(/^_(\d+)$/);
  const number = source ? { marker: "_", digits: source[1]! } : numberOfLabel(label);
  if (!number) return spokenNumberStems(label, inventory)[0];
  return spokenPart({ marker: number.marker, body: number.digits }, inventory);
}

const REACH_LABELS = [...REACH_BY_LABEL.keys()].join("|");

const LABEL_SEAM = new RegExp(`^(.+)-th-(${REACH_LABELS})$`);

/**
 * The stems (no role letter, no ending) a built word's gloss body names (glosses.md#round-trip): a role word
 * (`episode-agent-teach` → `wuzeduyo`), a hook prefix (`against-x-fight` → `uoxuvuvu`), a numeric prefix
 * (`three.about-x-speech` → `ragemxezuyo`), or any of these or a plain sense with a label seam (`misstate-th-role` →
 * `enumutho`). The caller adds the ending; the re-gloss check keeps the one whose ending gives these senses.
 */
export function builtStems(body: string, index: GlossIndex): BuiltWord[] {
  const seam = body.match(LABEL_SEAM);
  if (seam) {
    const bases = [...chainStems(seam[1]!, index), ...builtStems(seam[1]!, index)];
    return bases.map((base) => [...base, TH_SEAM, vowelPart("reach", REACH_BY_LABEL.get(seam[2]!)!)]);
  }
  const role = body.match(ROLE_FRONT);
  if (role?.[3]!.startsWith("-")) {
    // A role word with an ability tail keeps it after its own `x` seam (`episode-agent-authorship-able` → `wuzaruyoxa`).
    const ability = abilityTail(role[3]!.slice(1));
    const tail = ability ? [X_SEAM, vowelPart("stance", ability.vowel)] : [];
    return chainStems(ability?.host ?? role[3]!.slice(1), index).map(
      (stem) => [W_SEAM, vowelPart("reach", REACH_BY_LABEL.get(role[1]!)!), codePart("part", partCode(role[2]!)), ...stem, ...tail],
    );
  }
  const at = body.indexOf("-x-");
  if (at < 0) return [];
  const [front, rest] = [body.slice(0, at), body.slice(at + 3)];
  const stems = chainStems(rest, index);
  const hooks = (HOOKS_BY_LABEL.get(front) ?? []).map((hook): BuiltWord => [codePart("hook", memberCode("parser.HOOK_EXTRA_NOUN", hook)), X_SEAM]);
  const about = front.endsWith(".about");
  const number = numericStem(about ? front.slice(0, -".about".length) : front, index.inventory);
  const fronts: BuiltWord[] = [...hooks, ...(number ? [[number, about ? part("seam", memberText("form.wordMark", "approximateSeam")) : X_SEAM]] : [])];
  return fronts.flatMap((head) => stems.map((stem) => [...head, ...stem]));
}

/** A built word on **-l**, **-m** or **-n** (`z-episode-agent-teach` → `zwuzeduyol`). */
export function builtCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const leaf = leafPattern(String.raw`([a-z0-9_#+][a-z0-9_.,#+-]*[a-z])`).exec(core);
  if (!leaf) return [];
  const front = frontPartsOf(leaf[1]);
  return builtStems(leaf[2]!, index).flatMap((stem) => membersIn("parser.ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS").map((ending) => built(front, stemOn(stem, endingPart(ending), index.tables))));
}
