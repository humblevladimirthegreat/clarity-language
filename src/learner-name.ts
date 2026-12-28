/**
 * The learner's own Ageben name: one published root + **-n**, filling `SELF` slots
 * in grammar examples. Unset → the speaker special (microphone + **-n**).
 */
import { CLOSED, namedEnglish } from "./closed-roots.js";
import { stripFlagSuffix } from "./flag-label.js";
import type { OverlayRow, PublishedRow } from "./lexicon-search.js";
import { onEnding } from "./forms/word-endings.js";
import { ENDING } from "./grammar/jobs.generated.js";

/** Root shown in `SELF` slots when the learner has not chosen a name (the speaker special). */
export const DEFAULT_SELF_ROOT = CLOSED.microphone;

/** The name a slot shows when the learner has not chosen one, as a word with no role letter. */
export const DEFAULT_SELF_NAME = onEnding(DEFAULT_SELF_ROOT, ENDING.named);

/** Gloss English for the default (the speaker overlay's gloss). */
const DEFAULT_SELF_GLOSS = "speaker";

/** Discourse-role specials: with **-n** they already mean a role, not a person. */
const ROLE_WORDS: Record<string, string> = {
  [CLOSED.microphone]: "whoever is speaking",
  [CLOSED.headphones]: "whoever is listening",
  [CLOSED.handshake]: "inclusive we",
};
/** House-cast people: a learner of the same name would collide with them in examples. */
const HOUSE_CAST: Record<string, string> = Object.fromEntries(
  [CLOSED.swan, CLOSED.lion, CLOSED.hibiscus].map((root) => [root, namedEnglish(root)]),
);
/** The language's own name. */
const LANGUAGE_ROOT = CLOSED.glasses;

/**
 * Hand-picked names the helper suggests at random (both senses read well as a name), by emoji
 * so they follow a lexicon retie. The lexicon's "Use as my name" allows any root that is not
 * {@link nameBanReason banned}.
 */
export const SUGGESTED_EMOJI = [
  // feelings and character
  "😀", "😊", "😂", "🥰", "🤩", "😌", "🤞", "🙏", "🫂", "🤸",
  // animals
  "🐈", "🐕", "🦦", "🐦", "🕊️", "🦅", "🦉", "🪲",
  // nature and sky
  "🌻", "🌱", "🌳", "🪺", "🌄", "🌊", "⚡", "🌹",
  // objects and craft
  "⚓", "🏮", "📖", "🔑", "🌉", "🪉", "🎵", "🖌️", "🧑‍🎨",
];

export type LearnerNameOption = {
  root: string;
  /** The **-n** citation (`egevan`). */
  name: string;
  emoji: string;
  concrete: string;
  abstract: string;
  mnemonic: string;
};

/** Regional-indicator flag emoji: country rows, where **-n** names the country. */
const FLAG_RE = /[\u{1F1E6}-\u{1F1FF}]/u;

/**
 * Why a root cannot be a learner's name, or null when it can. Only names that would be
 * confusing (read as something other than a person) are banned, not ones that are merely unflattering.
 */
export function nameBanReason(row: PublishedRow, overlays: OverlayRow[] = []): string | null {
  const root = row.root;
  const name = onEnding(root, ENDING.named);
  if (root === CLOSED.neutral) return `${name} is left unused in Ageben; it is not a word.`;
  if (ROLE_WORDS[root]) return `${name} already means ${ROLE_WORDS[root]}, not a person.`;
  if (HOUSE_CAST[root]) return `${HOUSE_CAST[root]} is a character in the examples; your name would clash with theirs.`;
  if (root === LANGUAGE_ROOT) return `${name} is the name of the language.`;
  const overlay = overlays.find((o) => o.senseForm === name);
  if (overlay) return `${name} is already a grammar word (${overlay.gloss}).`;
  if (FLAG_RE.test(row.emoji)) return `${name} is the name of the country (${stripFlagSuffix(row.concrete)}).`;
  return null;
}

function toOption(row: PublishedRow): LearnerNameOption {
  return {
    root: row.root,
    name: onEnding(row.root, ENDING.named),
    emoji: row.emoji,
    concrete: row.concrete,
    abstract: row.abstract,
    mnemonic: row.mnemonic === "REVIEW" ? "" : row.mnemonic,
  };
}

/** Every published root a learner may take as a name (not {@link nameBanReason banned}). */
export function eligibleNames(rows: PublishedRow[], overlays: OverlayRow[] = []): LearnerNameOption[] {
  const seen = new Set<string>();
  const out: LearnerNameOption[] = [];
  for (const row of rows) {
    if (!row.root || seen.has(row.root) || nameBanReason(row, overlays)) continue;
    seen.add(row.root);
    out.push(toOption(row));
  }
  return out;
}

/** The helper's suggestions ({@link SUGGESTED_EMOJI}), in list order. */
export function suggestedNames(rows: PublishedRow[]): LearnerNameOption[] {
  const byEmoji = new Map(rows.map((row) => [row.emoji, row]));
  return SUGGESTED_EMOJI.flatMap((emoji) => {
    const row = byEmoji.get(emoji);
    return row ? [toOption(row)] : [];
  });
}

/** English name for a gloss line (`z-Ugurun`), per the glosses names rule. */
export function selfGlossEnglish(root: string): string {
  if (root === DEFAULT_SELF_ROOT) return DEFAULT_SELF_GLOSS;
  const name = onEnding(root, ENDING.named);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** `SELF` standing alone in a morph-gloss line (`z-SELF`, or a bare citation's `SELF`). */
const GLOSS_SLOT_RE = /(?<![A-Za-z0-9])SELF(?![A-Za-z0-9])/g;
/** `SELF` inside an Ageben word (`zSELFn`, `SELFn.`). */
const WORD_SLOT_RE = /SELF(?=[a-z])/g;

/** True when the text has a `SELF` slot. */
export function hasSelfSlot(text: string): boolean {
  return /SELF(?=[a-z])|(?<![A-Za-z0-9])SELF(?![A-Za-z0-9])/.test(text);
}

/**
 * Fill `SELF` slots with a root: words get the root (`zSELFn` → `zeman`),
 * a free-standing `SELF` (gloss lines) gets the English name (`z-SELF` → `z-speaker` / `z-Ugurun`).
 */
export function fillSelf(text: string, root: string = DEFAULT_SELF_ROOT): string {
  return text.replace(GLOSS_SLOT_RE, selfGlossEnglish(root)).replace(WORD_SLOT_RE, root);
}

/**
 * Inverse of {@link fillSelf} on one Ageben word whose filled form moved from `from` to `to`.
 * `SELFxen` filled as `uwoxen` and spliced to `uwoxon` writes back `SELFxon`.
 */
export function unfillSelfChange(
  sourceCore: string,
  from: string,
  to: string,
  root: string = DEFAULT_SELF_ROOT,
): string | null {
  if (!hasSelfSlot(sourceCore) || fillSelf(sourceCore, root) !== from) return null;
  const slot = /SELF(?=[a-z])/.exec(sourceCore);
  if (!slot || slot.index === undefined) return null;
  const idx = slot.index;
  if (from.slice(idx, idx + root.length) !== root) return null;
  if (to.slice(idx, idx + root.length) !== root) return null;
  return `${sourceCore.slice(0, idx)}SELF${to.slice(idx + root.length)}`;
}
