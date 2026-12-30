/**
 * Letter breakdowns for flashcard backs (flashcards.md#letters): where each letter of a root, closed word or
 * overlay word comes from. Root letters come from the row's `kind`, `shape`, `size` and `onset` cells, read
 * against the learner tables on root-tails.md; a word's pieces come from `parseWord`. A root's first vowel
 * only keeps it apart from its neighbors, and a letter that breaks the rule it should follow (an onset or
 * size vowel given up in a full cell) is not explained wrongly: each such letter gets a filler line.
 */
import { ENDING, VOWEL } from "./grammar/jobs.generated.js";
import { isSingleVowel, type SingleVowelJob, VOWEL_PARTS } from "./forms/vowel-parts.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { stripFormTags } from "./forms/form-tag.js";
import { invariant } from "./assert.js";
import { SCALE_ENDING_KINDS } from "./flashcards.js";
import type { CompoundRow } from "./lexicon-compounds.js";
import type { PublishedRow } from "./lexicon-search.js";
import { parseWord } from "./parse/index.js";
import { onlyPage, roleLetterTable, rootTailTables } from "./page-contracts.js";
import { GRAMMAR_DIR } from "./repo-paths.js";
import { KIND_LETTERS, PLACE_KIND, SHAPE_VOWELS, SIZE_VOWELS, UNSIZED_KINDS, type Kind, type Size } from "./root-tails.js";
import { defaultFormInventory } from "./forms/inventory.js";
import { firstMemberText, type JobSet, type MemberJob, memberPart, memberSpelling, memberText } from "./forms/set-jobs.js";
import type { Ending } from "./parse/types.js";
import { HOOK_MEMBER_SETS } from "./forms/hook-members.js";

/** One explained piece: the letters, and what they say, with `*…*` for an English word. */
export type LetterLine = { letters: string; text: string; /** The line naming the host root, shown apart from the letters. */ host?: true };

/** Learner wording for each letter job, from the grammar pages ({@link loadLetterTables}). */
export type LetterTables = {
  /** Tail consonant → kind (root-tails.md). */
  kind: ReadonlyMap<string, string>;
  /** Last vowel → job (root-tails.md). */
  job: ReadonlyMap<string, string>;
  /** Middle vowel → size (root-tails.md). */
  size: ReadonlyMap<string, string>;
  /** Role letter (`th` as one) → job (consonants cheat sheet, role letters). */
  role: ReadonlyMap<string, string>;
};


/** Rows of the first Markdown table whose header starts with `first`: each row's cells, trimmed. */
function tableRows(markdown: string, first: string): string[][] {
  const lines = markdown.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`| ${first} |`));
  if (start < 0) throw new Error(`no table headed "${first}"`);
  const rows: string[][] = [];
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith("|")) break;
    rows.push(line.split("|").slice(1, -1).map((cell) => cell.trim()));
  }
  return rows;
}

/** The letter in a cell's first code span (`` `z` ``, `` [`/th/`](…) ``); the IPA `ɡ` reads as `g`. */
function cellLetter(cell: string): string {
  const code = /`\/?([^`/]+)\/?`/.exec(stripFormTags(cell))?.[1];
  if (!code) throw new Error(`no letter in table cell ${cell}`);
  return code.replace("ɡ", "g");
}

/** A cell's wording up to its first colon or semicolon, without Markdown. */
function cellText(cell: string): string {
  return stripFormTags(cell).split(/[:;]/)[0]!.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").trim();
}

/** The tables from the grammar pages; `pageText` reads a stage page by name. */
export function loadLetterTables(pageText: (page: string) => string): LetterTables {
  // The tails page through `pageText`; the role-letter cheat sheet from disk, since it lists `/y/` and `/x/` too.
  const tails = pageText(onlyPage(rootTailTables));
  const table = (markdown: string, first: string) => new Map(tableRows(markdown, first).map((cells) => [cellLetter(cells[0]!), cellText(cells[1]!)]));
  const tables: LetterTables = {
    kind: table(tails, "Second consonant"),
    job: table(tails, "Last vowel"),
    size: table(tails, "Middle vowel"),
    role: table(readFileSync(join(GRAMMAR_DIR, onlyPage(roleLetterTable)), "utf8"), "Letter"),
  };
  const missing = [
    ...Object.values(KIND_LETTERS).filter((c) => !tables.kind.has(c)),
    ...Object.values(SHAPE_VOWELS).filter((v) => !tables.job.has(v)),
    ...Object.values(SIZE_VOWELS).filter((v) => !tables.size.has(v)),
  ];
  if (missing.length > 0) throw new Error(`${onlyPage(rootTailTables)} tables lack letters ${missing.join(" ")}`);
  return tables;
}

const loaded = new WeakMap<(page: string) => string, LetterTables>();

/** {@link loadLetterTables}, once per `pageText` reader. */
export function letterTablesFor(pageText: (page: string) => string): LetterTables {
  let tables = loaded.get(pageText);
  if (!tables) loaded.set(pageText, (tables = loadLetterTables(pageText)));
  return tables;
}

/** A flag or place label as its name: `ascension-island-flag` → `ascension island`. */
function placeName(concrete: string): string {
  return concrete.replace(/-flag$/, "").replace(/-/g, " ");
}

/** The stand-in line for a root letter no rule explains. */
export const FILLER_TEXT = "(differentiates similar words)";
const filler = (letters: string): LetterLine => ({ letters, text: FILLER_TEXT });

/**
 * A root's letters. A letter that carries no rule (the first vowel, an onset or size vowel given up) gets {@link FILLER_TEXT}. A place-name root is spelled from the English sound as a whole.
 * On a five-letter root the first consonant is explained only when it is the `onset`, and the middle
 * vowel only when it is the size's (a `mind` row has no size, so its middle vowel is free).
 */
export function rootLetters(row: Pick<PublishedRow, "root" | "concrete" | "kind" | "shape" | "size" | "onset">, tables: LetterTables): LetterLine[] {
  const { root } = row;
  if (row.kind === PLACE_KIND) return [{ letters: root, text: `spelled from the English sound of *${placeName(row.concrete)}*` }];
  const tail = (consonant: string, vowel: string): LetterLine[] => [
    { letters: consonant, text: `kind: ${tables.kind.get(consonant) ?? ""}` },
    { letters: vowel, text: `job: ${tables.job.get(vowel) ?? ""}` },
  ];
  if (root.length === 3) return [filler(root[0]!), ...tail(root[1]!, root[2]!)];
  if (root.length !== 5) return [];
  const lines: LetterLine[] = [filler(root[0]!)];
  lines.push(row.onset && root[1] === row.onset ? { letters: root[1]!, text: `echoes the first sound of *${row.concrete}*` } : filler(root[1]!));
  const size = row.size as Size | "";
  lines.push(size && !UNSIZED_KINDS.has(row.kind as Kind) && SIZE_VOWELS[size] === root[2] ? { letters: root[2]!, text: `size: ${tables.size.get(root[2]!) ?? ""}` } : filler(root[2]!));
  return [...lines, ...tail(root[3]!, root[4]!)];
}

/**
 * A dictionary compound's pieces (compounds.md#words-you-look-up-not-build): the left root, the join letter
 * (its everyday or abstract sense), and the right root or a tail suffix (kind + job, tail-suffixes.md).
 * Undefined when a piece is neither, such as an extra-noun hook: the card then keeps the plain parts line.
 */
export function compoundLetters(row: Pick<CompoundRow, "left" | "join" | "right">, published: ReadonlyMap<string, PublishedRow>, tables: LetterTables): LetterLine[] | undefined {
  const left = published.get(row.left);
  if (!left) return undefined;
  const lines: LetterLine[] = [{ letters: row.left, text: `left piece: *${left.concrete}*` }];
  if (row.join === ENDING.concrete) lines.push({ letters: shown(ENDING.concrete), text: "join: the left piece in its everyday sense" });
  else if (row.join === ENDING.abstract) lines.push({ letters: shown(ENDING.abstract), text: left.abstract ? `join: the left piece in its abstract sense, *${left.abstract}*` : "join: the left piece in its abstract sense" });
  else if (row.join) return undefined;
  const right = published.get(row.right);
  if (right) return [...lines, { letters: row.right, text: `kind of thing: *${right.concrete}*` }];
  if (row.join || row.right.length !== 2 || !tables.kind.has(row.right[0]!) || !tables.job.has(row.right[1]!)) return undefined;
  return [
    ...lines,
    { letters: row.right[0]!, text: `kind: ${tables.kind.get(row.right[0]!)!}` },
    { letters: row.right[1]!, text: `job: ${tables.job.get(row.right[1]!)!}` },
  ];
}

// ── Word pieces ──

/** Act vowels on `/y/` (speech-moves.md#speech-act-beginner): one vowel is the act. */
const ACT_VOWELS: Readonly<Record<SingleVowelJob, string>> = { [VOWEL.open]: "statement", [VOWEL.back]: "command", [VOWEL.front]: "question", [VOWEL.close]: "prohibition" };
/** Polar words stack two vowels (polar-inventory.md): the first names the family, the second what you answer. */
const POLAR_FAMILY: Readonly<Partial<Record<SingleVowelJob, string>>> = { [VOWEL.close]: "not", [VOWEL.open]: "add", [VOWEL.back]: "pass" };
const POLAR_ANSWERS: Readonly<Partial<Record<SingleVowelJob, string>>> = { [VOWEL.back]: "the claim or the order", [VOWEL.front]: "this option", [VOWEL.open]: "the question's own premise" };
/** Endings on `/y/` words (firm-soft.md, polar-inventory.md#polar-endings). */
const ACT_ENDINGS: Readonly<Record<string, string>> = { [ENDING.concrete]: "firm", [ENDING.abstract]: "soft", [ENDING.resume]: "for now" };
/** Join vowels (joins.md#join-type-vowel-series): how much list is left. */
const JOIN_VOWELS: Readonly<Record<SingleVowelJob, string>> = { [VOWEL.open]: "*and* (grows)", [VOWEL.back]: "rank (stays)", [VOWEL.front]: "choice (one)", [VOWEL.close]: "*not* (gone)" };
/** A hook member's vowels: its code without the ending it is spelled with. */
function hookVowels<S extends JobSet>(set: S, member: MemberJob<S>, ending: Ending): string {
  const code = memberText(set, member);
  const end = memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending);
  invariant(code.endsWith(end), `${set} ${member} does not end in ${end}`);
  return code.slice(0, -end.length);
}
/** Discourse hooks at the front of a sentence (hooks.md#discourse-hooks, discourse-hooks.md): the vowel, then the ending. */
const HOOK_MEMBER_GLOSSES: readonly [MemberJob<"closed.discourseHook">, string][] = [
  ["add", "add"], ["reword", "still A (say it another way)"], ["replace", "replaced"], ["except", "undo (take out)"], ["goFurther", "add, ranked upward"], ["instance", "add one sample"],
];
const HOOK_VOWELS: Readonly<Record<string, string>> = Object.fromEntries(HOOK_MEMBER_GLOSSES.map(([member, gloss]) => [hookVowels("closed.discourseHook", member, ENDING.concrete), gloss]));
const HOOK_ENDINGS: Readonly<Record<string, string>> = { [ENDING.concrete]: "one point", [ENDING.abstract]: "one of several you could say there", [ENDING.resume]: "points back to an earlier stretch of talk" };
/** An extra-noun hook's vowels, as before a `bl-` word, which a point-back hook keeps (in-clause-hooks.md#hook-resume). */
const POINT_BACK_GLOSSES: readonly [MemberJob<"closed.pointBackHook">, string][] = [
  ["inThere", "in"], ["there", "at"], ["fromThere", "from"], ["forThat", "for"], ["onIt", "on"], ["withIt", "using"], ["throughThere", "through"],
  ["towardThere", "toward"], ["outOfThere", "out of"], ["againstThere", "against"],
];
const POINT_BACK_VOWELS: Readonly<Record<string, string>> = Object.fromEntries(POINT_BACK_GLOSSES.map(([member, gloss]) => [hookVowels("closed.pointBackHook", member, ENDING.resume), gloss]));
/** Mid-word letter + stance vowel after a host (vowels cheat sheet; sakes.md#word-shape, can-and-cant.md#ability). */
const STANCE_SERIES: Readonly<Record<string, { name: string; vowels: Readonly<Record<SingleVowelJob, string>> }>> = {
  sake: { name: "sake stance", vowels: { [VOWEL.open]: "met / serves", [VOWEL.back]: "motive", [VOWEL.front]: "prescription", [VOWEL.close]: "unmet / detracts" } },
  ability: { name: "ability", vowels: { [VOWEL.open]: "can", [VOWEL.back]: "can't right now", [VOWEL.front]: "can't yet", [VOWEL.close]: "never" } },
};
const STANCE_LETTER: Readonly<Record<string, string>> = { sake: "th", ability: "x" };
/** The settled-to-passing scale (knowing.md#settled-to-passing). */
const SCALE_ENDS: Readonly<Record<string, string>> = { [ENDING.concrete]: "settled end of the settled-to-passing scale", [ENDING.resume]: "passing end of the settled-to-passing scale" };
/** Overlay kinds whose `-l` / `-r` forms sit on the settled-to-passing scale, as their pages teach. */
function onScale(kind: string): boolean {
  return SCALE_ENDING_KINDS.has(kind) || ["may", "plan", "notional"].includes(kind);
}

/** What a word is, for its ending: a closed word, or an overlay word of one kind. */
/** `pointBack`: the word is a point-back hook, whose vowels are an extra-noun hook's, not a discourse hook's. */
export type WordContext = { overlayKind?: string; pointBack?: true };

/** An ending as a learner sees it. */
const shown = (ending: Ending): string => memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, defaultFormInventory()); // default inventory: the tree's spelling, as the card shows it

/** The ending's line, or none when no rule covers it. */
function endingLine(ending: Ending, pos: string | undefined, host: Pick<PublishedRow, "abstract"> | undefined, context: WordContext): LetterLine | undefined {
  const abstract = () => ({ letters: shown(ENDING.abstract), text: host?.abstract ? `abstract ending: *${host.abstract}*` : "abstract ending" });
  if (context.overlayKind !== undefined) {
    if (ending === ENDING.abstract) return abstract();
    return onScale(context.overlayKind) && SCALE_ENDS[ending] ? { letters: shown(ending), text: SCALE_ENDS[ending]! } : undefined;
  }
  if (pos === "y") return ACT_ENDINGS[ending] ? { letters: shown(ending), text: ACT_ENDINGS[ending]! } : undefined;
  if (pos === "x") {
    if (ending === ENDING.abstract) return abstract();
    if (ending === ENDING.concrete) return { letters: shown(ENDING.concrete), text: "firm: the link holds" };
    return undefined;
  }
  if (!pos && ending === ENDING.named) return { letters: shown(ENDING.named), text: `these pronouns end in \`-${shown(ENDING.named)}\`, like a name` };
  // Soft *we*, `ayam` (collectives.md#addressing-several-people).
  if (!pos && ending === ENDING.abstract) return { letters: shown(ENDING.abstract), text: "soft: hedges whether you really share the act" };
  return undefined;
}

/** The gloss of `key` in a closed vowel table; a vowel the table lacks throws, naming the table. */
function vowelGloss(table: Readonly<Record<string, string>>, key: string, what: string): string {
  const gloss = table[key];
  invariant(gloss !== undefined, `${what} vowel \`${key}\` has no gloss`);
  return gloss;
}

/** Vowel lines of a `/y/` word or a join word: a letter each, and what the vowel it stands for says, by its job. */
function seriesLines(series: MemberJob<"parser.JOIN_SERIES">, pos: string | undefined): LetterLine[] {
  const column = memberPart("parser.JOIN_SERIES", series, "form.vowelSeries");
  invariant(column !== undefined, () => `the join series ${series} is made of no member of form.vowelSeries`);
  const letters = [...memberText("parser.JOIN_SERIES", series)];
  const vowels = VOWEL_PARTS[column].map((vowel, i) => ({ vowel, letters: letters[i]! }));
  invariant(vowels.length === letters.length, () => `the join series ${series} has ${letters.length} letters for ${vowels.length} vowels`);
  if (pos !== "y") return vowels.map(({ vowel, letters }) => ({ letters, text: `join: ${vowelGloss(JOIN_VOWELS, vowel, "join")}` }));
  const [first, second] = vowels;
  if (second === undefined) return [{ letters: first!.letters, text: `act: ${vowelGloss(ACT_VOWELS, first!.vowel, "act")}` }];
  return [
    { letters: first!.letters, text: `family: ${vowelGloss(POLAR_FAMILY, first!.vowel, "polar family")}` },
    { letters: second.letters, text: `answering: ${vowelGloss(POLAR_ANSWERS, second.vowel, "polar answering")}` },
  ];
}

/**
 * Pieces of a closed word or an overlay word (role letter + sense form), from its parse: the role letter,
 * the root's letters and its concrete sense, or the stacked vowels, then the ending where a rule covers it.
 */
export function wordLetters(word: string, published: ReadonlyMap<string, PublishedRow>, tables: LetterTables, context: WordContext = {}): LetterLine[] {
  const parsed = parseWord(word);
  const pos = parsed.pos === undefined ? undefined : memberText("form.roleLetter", parsed.pos);
  const lines: LetterLine[] = [];
  if (pos && parsed.gl) lines.push({ letters: "gl", text: "role: adjective before the noun" });
  else if (pos) {
    const role = tables.role.get(pos);
    if (role) lines.push({ letters: pos, text: `role: ${role}` });
  }
  let host: PublishedRow | undefined;
  const hostLines = (root: string) => {
    host = published.get(root);
    if (host) lines.push(...rootLetters(host, tables), { letters: root, text: `${context.overlayKind === undefined ? "root" : "host"}: *${host.concrete}*`, host: true });
  };
  const { family } = parsed;
  let stanceEnding = false;
  if (family.kind === "content" && family.roots.length === 1) hostLines(family.roots[0]!);
  else if (family.kind === "joinMarker") lines.push(...seriesLines(family.series, pos));
  else if (family.kind === "hook" && !pos && parsed.ending && HOOK_ENDINGS[parsed.ending]) {
    const vowels = firstMemberText(HOOK_MEMBER_SETS, family.members).slice(0, -memberText("parser.WORD_ENDING_CONSTRUCTIONS", parsed.ending).length);
    if (context.pointBack && parsed.ending === ENDING.resume) {
      lines.push({ letters: vowels, text: `hook: ${vowelGloss(POINT_BACK_VOWELS, vowels, "point-back hook")}` }, { letters: shown(ENDING.resume), text: "points back to the landmark already named" });
      return lines;
    }
    lines.push({ letters: vowels, text: `hook: ${vowelGloss(HOOK_VOWELS, vowels, "hook")}` }, { letters: shown(parsed.ending), text: HOOK_ENDINGS[parsed.ending]! });
    return lines;
  }
  else if (family.kind === "x" && family.leftRoots.length === 1 && isSingleVowel(family.stanceVowel) && STANCE_SERIES[family.xFamily]) {
    // A stance word's ending comes from its stance's own table, so only the host and the stance are explained.
    const series = STANCE_SERIES[family.xFamily]!;
    hostLines(family.leftRoots[0]!);
    lines.push({ letters: `${STANCE_LETTER[family.xFamily]}${memberText("form.vowelSeries", family.stanceVowel)}`, text: `${series.name}: ${vowelGloss(series.vowels, family.stanceVowel, series.name)}` });
    stanceEnding = true;
  }
  const ending = parsed.ending && !stanceEnding ? endingLine(parsed.ending, pos, host, context) : undefined;
  if (ending) lines.push(ending);
  // `-x` after the ending (plurality.md#associative).
  if (parsed.plural) lines.push({ letters: "x", text: "the set built on the word" });
  return lines;
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** A word's lines split into the host-root line (shown after the definition) and the letter lines (shown last). */
export function splitHostLine(lines: readonly LetterLine[]): { root: LetterLine[]; letters: LetterLine[] } {
  return { root: lines.filter((l) => l.host), letters: lines.filter((l) => !l.host) };
}

/** A word's host-root line and its letter lines, each as HTML (two fields, because the card shows them apart). */
export function wordLetterHtml(word: string, published: ReadonlyMap<string, PublishedRow>, tables: LetterTables, context: WordContext = {}): { root: string; letters: string } {
  const { root, letters } = splitHostLine(wordLetters(word, published, tables, context));
  return { root: lettersHtml(root), letters: lettersHtml(letters) };
}

/** Markdown inline text as HTML: `*…*` as italics, `` `…` `` as code, everything else escaped. */
export function inlineHtml(text: string): string {
  return escapeHtml(text).replace(/\*([^*]+)\*/g, "<i>$1</i>").replace(/`([^`]+)`/g, "<code>$1</code>");
}

/** Letter lines as HTML: one `.letter` line each, the letters in `<code>` beside the text in a `<span>` (two columns, so a long line wraps under its text), `*…*` as italics and `` `…` `` as code. */
export function lettersHtml(lines: readonly LetterLine[]): string {
  return lines
    .map(({ letters, text }) => {
      return `<div class="letter"><code>${escapeHtml(letters)}</code><span>${inlineHtml(text)}</span></div>`;
    })
    .join("");
}
