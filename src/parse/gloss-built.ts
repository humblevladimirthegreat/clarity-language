/** Built words spelled from their glosses ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)): hook, numeric and role prefixes before an `x` seam. */
import { type GlossIndex, ENDINGS } from "./gloss-inverse.js";
import { REACH_BY_LABEL, ROLE_FRONT, PART_BY_LABEL } from "./gloss-labels.js";
import { abilityTail } from "./gloss-leaf-ability.js";
import { spokenNumberStems } from "./gloss-leaf-number-label.js";
import { numberOfLabel, MARKER_VOWEL, DIGIT_SYLLABLE, chainStems } from "./gloss-numbers.js";
import { HOOK_EXTRA_NOUN } from "./morph-gloss-tables.js";

/** Hook prefix label → the hook as it stands before the `x` seam (`against` → `uo`, `contrary-to` → `uom`). */
const HOOK_BY_LABEL = Object.entries(HOOK_EXTRA_NOUN).reduce((map, [hook, label]) => {
  const front = hook.endsWith("l") ? hook.slice(0, -1) : hook;
  return map.set(label, [...(map.get(label) ?? []), front]);
}, new Map<string, string[]>());

/** A numeric prefix's digitless kind label → its marker vowel and spoken exponent (numeric-derivation.md). */
const NUMERIC_KIND: Record<string, string> = {
  infinity: "awa",
  grain: "awu",
  void: "uwa",
  quasi: "uwu",
  origin: "owu",
  telos: "owa",
  poly: "a",
  de: "u",
};

/** A numeric prefix's number as spoken before its seam: `two` → `rado`, `1st` → `roba`, `_1` → `reba`, `quasi` → `ruwu`. */
function numericStem(label: string): string | undefined {
  const kind = NUMERIC_KIND[label];
  if (kind) return `r${kind}`;
  const source = label.match(/^_(\d+)$/);
  const number = source ? { marker: "_", digits: source[1]! } : numberOfLabel(label);
  const vowel = number && (number.marker === "_" ? "e" : MARKER_VOWEL[number.marker]);
  if (!number || !vowel) return spokenNumberStems(label)[0];
  return `r${vowel}${[...number.digits].map((digit) => DIGIT_SYLLABLE[Number(digit)]).join("")}`;
}

const REACH_LABELS = Object.keys(REACH_BY_LABEL).join("|");

const LABEL_SEAM = new RegExp(`^(.+)-th-(${REACH_LABELS})$`);

/**
 * The stems (no role letter, no ending) a built word's gloss body names (glosses.md#round-trip): a role word
 * (`episode-agent-teach` → `wuzeduyo`), a hook prefix (`against-x-fight` → `uoxuvuvu`), a numeric prefix
 * (`three.about-x-speech` → `ragemxezuyo`), or any of these or a plain sense with a label seam (`misstate-th-role` →
 * `enumutho`). The caller adds the ending; the re-gloss check keeps the one whose ending gives these senses.
 */
export function builtStems(body: string, index: GlossIndex): string[] {
  const seam = body.match(LABEL_SEAM);
  if (seam) {
    const bases = [...chainStems(seam[1]!, index), ...builtStems(seam[1]!, index)];
    return bases.map((base) => `${base}th${REACH_BY_LABEL[seam[2]!]}`);
  }
  const role = body.match(ROLE_FRONT);
  if (role?.[3]!.startsWith("-")) {
    // A role word with an ability tail keeps it after its own `x` seam (`episode-agent-authorship-able` → `wuzaruyoxa`).
    const ability = abilityTail(role[3]!.slice(1));
    const tail = ability ? `x${ability.vowel}` : "";
    return chainStems(ability?.host ?? role[3]!.slice(1), index).map(
      (stem) => `w${REACH_BY_LABEL[role[1]!]}${PART_BY_LABEL[role[2]!]}${stem}${tail}`,
    );
  }
  const at = body.indexOf("-x-");
  if (at < 0) return [];
  const [front, rest] = [body.slice(0, at), body.slice(at + 3)];
  const stems = chainStems(rest, index);
  const hooks = HOOK_BY_LABEL.get(front) ?? [];
  const about = front.endsWith(".about");
  const number = numericStem(about ? front.slice(0, -".about".length) : front);
  const fronts = [...hooks, ...(number ? [`${number}${about ? "m" : ""}`] : [])];
  return fronts.flatMap((head) => stems.map((stem) => `${head}x${stem}`));
}

/** A built word on **-l**, **-m** or **-n** (`z-episode-agent-teach` → `zwuzeduyol`). */
export function builtCandidates(core: string, index: GlossIndex): string[] {
  const leaf = core.match(/^((?:th|gl|bl|[zdbvgwhxy])-)?([a-z0-9_#+][a-z0-9_.#+-]*[a-z])$/);
  if (!leaf) return [];
  const pos = (leaf[1] ?? "").replace(/-$/, "");
  return builtStems(leaf[2]!, index).flatMap((stem) => ENDINGS.map((ending) => `${pos}${stem}${ending}`));
}
