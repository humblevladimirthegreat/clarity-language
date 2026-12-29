/**
 * Published roots the tooling names directly: house cast, discourse-role specials, `/x/` linkers,
 * compass arrows, sake roots, the language's own root, greeting, and template sample fillers. Each entry is
 * tied to its published row by emoji, so a lexicon retie cannot leave it stale:
 * `npm run retie-docs -- --write` resyncs every `root` here from `data/lexicon-published.csv`
 * ({@link resyncClosedRootsSource}), and `closed-roots.test.ts` fails when one drifts from its row.
 *
 * Code outside this file never spells a root as a string literal; it reads {@link CLOSED}.
 * No Node imports (the grammar site bundles this).
 */

import { memberText } from "./forms/set-jobs.js";
import { ENDING } from "./grammar/jobs.generated.js";

type ClosedRow = { emoji: string; root: string };

const CLOSED_ROWS = {
  // house cast
  swan: { emoji: "🦢", root: "azozo" },
  lion: { emoji: "🦁", root: "alazu" },
  hibiscus: { emoji: "🌺", root: "ahela" },
  // discourse-role specials (**-n**)
  microphone: { emoji: "🎤", root: "uwe" },
  headphones: { emoji: "🎧", root: "awa" },
  handshake: { emoji: "🤝", root: "aya" },
  neutral: { emoji: "😐", root: "ume" },
  // topic pronoun (`zozan`, topic.md#topic-pronoun) and generic pronoun (`zoben`)
  star: { emoji: "⭐", root: "ale" },
  person: { emoji: "🧑", root: "eye" },
  // the language's own name
  glasses: { emoji: "👓", root: "agebe" },
  // greeting turn (`yeweval`)
  wave: { emoji: "👋", root: "owuya" },
  // *during* (`huwem`): its `/b/` can be a role pointer's scene
  gemini: { emoji: "♊", root: "ero" },
  // *each other* (`hewum`, `hewul`) after a joined subject (collectives.md#reciprocal)
  lockAndKey: { emoji: "🔐", root: "ewu" },
  // writing something down, with `record`: an instruction to do it for each step asks for no step of a plan
  write: { emoji: "✍️", root: "aruyo" },
  camcorder: { emoji: "📹", root: "ogewe" },
  // `/x/` linkers
  zebra: { emoji: "🦓", root: "eze" },
  clock: { emoji: "🕰️", root: "ugoro" },
  film: { emoji: "🎞️", root: "evewo" },
  construction: { emoji: "🚧", root: "ugohu" },
  fries: { emoji: "🍟", root: "aveda" },
  // compass arrows (east is also *therefore*)
  north: { emoji: "⬆️", root: "onuho" },
  northeast: { emoji: "↗️", root: "unuho" },
  east: { emoji: "➡️", root: "aho" },
  southeast: { emoji: "↘️", root: "ozuho" },
  south: { emoji: "⬇️", root: "azuho" },
  southwest: { emoji: "↙️", root: "uzuho" },
  west: { emoji: "⬅️", root: "ewuho" },
  northwest: { emoji: "↖️", root: "anuho" },
  // no channel on `/th/` (evidentiality.md#evidentiality): a record is REPORTED, a tale NOTIONAL
  record: { emoji: "⏺️", root: "ege" },
  scroll: { emoji: "📜", root: "ono" },
  // no intention on `/h/` (intention.md#plan): PLAN and DECISION are `/th/` stances
  map: { emoji: "🗺️", root: "ago" },
  check: { emoji: "✅", root: "oge" },
  // *possibly* on `/h/` (scope-islands.md#scope-islands), which says of the whole sentence what MAY says
  questionMark: { emoji: "❓", root: "oguge" },
  // no purpose on `/h/` (dependents.md#so-that): an aim is in a mind, so the purpose hinge is `/th/`
  goal: { emoji: "🥅", root: "ova" },
  // no NOT YET on `/h/` (already-still-yet.md#stage-of-change): it waits on an expectation, so it is `/th/`
  seedling: { emoji: "🌱", root: "elo" },
  // no deontic on `/th/` (permission-consent.md#say-words): permission, a ban, and a requirement are say words on `/h/`
  green: { emoji: "🟢", root: "olo" },
  noEntry: { emoji: "⛔", root: "egu" },
  memo: { emoji: "📝", root: "ona" },
  // the one speaker attitude after `uom` (contrary-to.md#contrary-to-stance): hope, `theguyom`
  crossedFingers: { emoji: "🤞", root: "eguyo" },
  // template sample filler
  walk: { emoji: "🚶", root: "owuro" },
  // the nine sake roots (sakes.md#sake-inventory); knot, tool and ballot are also template sample fillers
  ballot: { emoji: "🗳️", root: "una" },
  tool: { emoji: "🧰", root: "uwa" },
  lightbulb: { emoji: "💡", root: "owe" },
  compass: { emoji: "🧭", root: "uro" },
  knot: { emoji: "🪢", root: "awe" },
  present: { emoji: "🎁", root: "ewa" },
  strawberry: { emoji: "🍓", root: "ode" },
  lungs: { emoji: "🫁", root: "oba" },
  egg: { emoji: "🥚", root: "uda" },
} as const satisfies Record<string, ClosedRow>;

export type ClosedName = keyof typeof CLOSED_ROWS;

/** Current spelling of each closed root, by name (`CLOSED.swan` = the swan house name's root). */
export const CLOSED: Record<ClosedName, string> = Object.fromEntries(
  Object.entries(CLOSED_ROWS).map(([name, row]) => [name, row.root]),
) as Record<ClosedName, string>;

/** Every closed entry with its emoji (for the drift test and the resync). */
export const CLOSED_ENTRIES: ReadonlyArray<{ name: ClosedName } & ClosedRow> = Object.entries(CLOSED_ROWS).map(
  ([name, row]) => ({ name: name as ClosedName, ...row }),
);

/** The house cast: the three single-root names examples use for people (grammar-docs.md#house-cast). */
export const HOUSE_CAST: readonly ClosedName[] = ["swan", "lion", "hibiscus"];

const CLOSED_NAMES = Object.keys(CLOSED_ROWS) as ClosedName[];

/** Bumped whenever {@link CLOSED} is respelled, so values built from it are rebuilt. */
let version = 0;
/** The lexicon whose spellings {@link CLOSED} holds right now, when one was given. */
let activeLexicon: object | undefined;

/**
 * A value built from {@link CLOSED} (a set of roots, a gloss table), rebuilt after
 * {@link withLexiconClosedRoots} respells it. Never copy a closed root into a module constant.
 */
export function closedDerived<T>(build: () => T): () => T {
  let builtAt = -1;
  let value: T;
  return () => {
    if (builtAt !== version) {
      value = build();
      builtAt = version;
    }
    return value;
  };
}

const NAME_BY_ROOT: ReadonlyMap<string, ClosedName> = new Map(CLOSED_NAMES.map((name) => [CLOSED_ROWS[name].root, name]));

/** A root of the tree as {@link CLOSED} spells it now: a closed root in the lexicon being read, any other root as it is. */
export function closedRootNow(root: string): string {
  const name = NAME_BY_ROOT.get(root);
  return name === undefined ? root : CLOSED[name];
}

type LexiconRows = ReadonlyMap<string, { emoji: string; root: string }>;

const ROOTS_BY_LEXICON = new WeakMap<object, Record<ClosedName, string>>();

/**
 * Closed roots as a lexicon spells them, by emoji. An entry whose emoji the lexicon lacks
 * (a test fixture) keeps this file's spelling.
 */
export function closedRootsIn(published: LexiconRows): Record<ClosedName, string> {
  let roots = ROOTS_BY_LEXICON.get(published);
  if (!roots) {
    const byEmoji = new Map<string, string>();
    for (const row of published.values()) if (row.emoji) byEmoji.set(row.emoji, row.root);
    roots = Object.fromEntries(
      CLOSED_NAMES.map((name) => [name, byEmoji.get(CLOSED_ROWS[name].emoji) ?? CLOSED_ROWS[name].root]),
    ) as Record<ClosedName, string>;
    ROOTS_BY_LEXICON.set(published, roots);
  }
  return roots;
}

/**
 * Run `fn` with {@link CLOSED} spelled as `published` spells it. Parse, gloss and classify entry
 * points call this with their tables, so text read against another lexicon (the pre-retie side of
 * a retie) reads its house cast, pronouns and arrows with that lexicon's spellings.
 */
export function withLexiconClosedRoots<T>(published: LexiconRows, fn: () => T): T {
  if (activeLexicon === published) return fn();
  const roots = closedRootsIn(published);
  const previous = activeLexicon;
  const saved = CLOSED_NAMES.some((name) => CLOSED[name] !== roots[name]) ? { ...CLOSED } : undefined;
  activeLexicon = published;
  if (saved) {
    Object.assign(CLOSED, roots);
    version += 1;
  }
  try {
    return fn();
  } finally {
    activeLexicon = previous;
    if (saved) {
      Object.assign(CLOSED, saved);
      version += 1;
    }
  }
}

/**
 * English name of a named root: the root with the `named` ending, capitalised (`azawa` → *Azawan*), as the word spells it.
 * A trade of that ending moves the name in English prose too (forms/retie.ts `nameMoves`). In a gloss a name is a label,
 * spelled under the inventory in use: `nameLabel` (forms/name-labels.ts).
 */
export function namedEnglish(root: string): string {
  return `${root.charAt(0).toUpperCase()}${root.slice(1)}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}`;
}

const ENTRY_RE = /(\{ emoji: ")([^"]+)(", root: ")([a-z]+)(" \})/g;

/**
 * This file's source with every `root` respelled to the published root of its emoji.
 * `rootByEmoji` is the published lexicon (emoji → root). Returns the new source, the
 * respellings made, and any emoji with no published row (the caller must stop on those).
 */
export function resyncClosedRootsSource(
  source: string,
  rootByEmoji: ReadonlyMap<string, string>,
): { text: string; changes: Array<{ emoji: string; from: string; to: string }>; missing: string[] } {
  const changes: Array<{ emoji: string; from: string; to: string }> = [];
  const missing: string[] = [];
  const text = source.replace(ENTRY_RE, (whole, open: string, emoji: string, mid: string, root: string, close: string) => {
    const next = rootByEmoji.get(emoji);
    if (next === undefined) {
      missing.push(emoji);
      return whole;
    }
    if (next === root) return whole;
    changes.push({ emoji, from: root, to: next });
    return `${open}${emoji}${mid}${next}${close}`;
  });
  return { text, changes, missing };
}
