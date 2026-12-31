/**
 * Spells a gloss a model or a person wrote (`z-dog | v-walk` → `zodozel vowurol.`), more leniently than
 * `glossToAgeben`, which takes only the exact gloss of a line: here a label may be an English word that leads to
 * one root (`v-march` for `v-walk`), and plain brackets may be missing or in the wrong place, since the words
 * and their order alone fix the sentence. The result carries the gloss the Ageben really has, so a caller can show
 * where that differs from what was written. An error names each label no word has, with labels that may be meant.
 */
import { GlossSpellError, assemble, spelledLines } from "../forms/gloss-assemble.js";
import { frontLeaf, frontText, HOSTED, LEAF_FRONTS, splitLeaf, type LeafFront } from "../forms/leaf-front.js";
import { memberText } from "../forms/set-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { GlossIndex } from "../parse/gloss-inverse.js";
import { leafCandidates } from "../parse/gloss-leaf.js";
import { GlossBracketError, GlossReader, type Node } from "../parse/gloss-tree.js";
import { normalizeMorphLine } from "../parse/morph-gloss-blocks.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { isParseRejection } from "../parse/try-parse.js";
import type { HelperData } from "./analyze.js";
import { labelsOn, rootsFor } from "./labels.js";
import { spanGloss } from "./reference.js";

/** A label the lexicon resolved: what was written, and the label of the root it names. */
export type Relabeled = { from: string; to: string };
export type Spelled =
  | {
      ageben: string;
      /** The gloss the Ageben has. */
      gloss: string;
      relabeled: Relabeled[];
      /**
       * What the line may say against the writer's meaning, said for the writer: a word its place attaches to a `bl-`
       * noun the writer bracketed it apart from, or a word that reads as another one there.
       */
      warning?: string;
      /** The Ageben's gloss differs from what was written in more than its relabeled words: `words`, or only the `groups`. */
      differs?: "words" | "groups";
    }
  | { error: string };

/** Whether a draft is a gloss, not Ageben: it has a `|` between words, or one word with a front and a hyphen. */
export function isGlossDraft(draft: string): boolean {
  return / \| /.test(draft) || (!/\s/.test(draft.trim()) && splitLeaf(draft.trim()).front !== undefined);
}

/** A gloss as written by hand or by a model, in the layout the reader takes: single spaces, ` | ` and ` . ` spaced, no code marks or final period. */
function tidy(line: string): string {
  return line
    .replace(/`/g, "")
    .replace(/<-/g, "←")
    .replace(/\s*\|\s*(?=\S)/g, " | ")
    .replace(/\[\s+/g, "[")
    .replace(/\s+\]/g, "]")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\| | \|$/g, "")
    .replace(/\s*\.$/, "");
}

/** The line with its plain brackets taken out; a labeled bracket (`d-CITE[…]`) is a word's own and stays. */
export function withoutGroups(line: string): string {
  const open: boolean[] = [];
  let quoted = false;
  let out = "";
  for (let k = 0; k < line.length; k++) {
    const ch = line[k]!;
    if (ch === '"') quoted = !quoted;
    if (!quoted && ch === "[") {
      const labeled = /[A-Z](?:\.[a-z]+)*$/.test(out);
      open.push(labeled);
      if (!labeled) continue;
    }
    if (!quoted && ch === "]" && !open.pop()) continue;
    out += ch;
  }
  return tidy(out);
}

const leavesOf = (nodes: readonly Node[]): string[] => nodes.flatMap((n) => (n.t === "leaf" ? [n.text] : n.t === "group" ? leavesOf(n.kids) : []));

/** A leaf no word glosses as: the one label its English can mean, or the labels it may. */
function resolveLeaf(leaf: string, tables: ClassifyTables, index: GlossIndex, data: HelperData): { to: string } | { hints: string[] } {
  const { front, label } = splitLeaf(leaf);
  const moved = otherFronts(label, index);
  if (front === undefined || moved.length) return { hints: moved.slice(0, 6) };
  const { sense, leads } = rootsFor(label, data);
  const letter = frontText(front);
  // The word's own part of speech decides between two roots of one English word (`v-leave`, not the leaf).
  const own = sense.filter((s) => !s.roles?.length || s.roles.some((r) => memberText("form.roleLetter", r) === letter));
  const meant = [...new Set([...(own.length ? own : sense), ...leads].flatMap((s) => labelsOn(front, s, tables)))];
  return meant.length === 1 ? { to: meant[0]! } : { hints: meant.slice(0, 6) };
}

/** The line without the brackets that pair with none: a model often closes a group it never opened, or the other way round. */
function paired(line: string): string {
  const open: number[] = [];
  const lone = new Set<number>();
  let quoted = false;
  for (let k = 0; k < line.length; k++) {
    if (line[k] === '"') quoted = !quoted;
    if (quoted) continue;
    if (line[k] === "[") open.push(k);
    if (line[k] === "]" && open.pop() === undefined) lone.add(k);
  }
  for (const k of open) lone.add(k);
  return tidy(line.split("").filter((_, k) => !lone.has(k)).join(""));
}

/** For each leaf in order, the `bl-` noun before it in its group or in one around it, if any. */
function hosts(nodes: readonly Node[], host?: string): (string | undefined)[] {
  let head = host;
  return nodes.flatMap((n) => {
    if (n.t === "group") return hosts(n.kids, head);
    if (n.t !== "leaf") return [];
    if (splitLeaf(n.text).front !== HOSTED) return [head];
    head = n.text;
    return [undefined];
  });
}

/** What the line attaches to a `bl-` noun against the writer's own brackets: the classic slip of a claim put last (`… | [used-by | bl-speaker] | g-big`). */
function attachedAgainst(written: string, gloss: string): string | undefined {
  const mine = hosts(new GlossReader(paired(written)).seq(false));
  const real = hosts(new GlossReader(gloss).seq(false));
  const leaves = leavesOf(new GlossReader(gloss).seq(false));
  const k = mine.length === real.length && written.includes("[") ? real.findIndex((host, i) => host !== undefined && mine[i] === undefined) : -1;
  if (k < 0) return undefined;
  return `\`${leaves[k]}\` comes right after \`${real[k]}\`, so it describes that noun; to say it of another word, put it right after that word, before the relation`;
}

/** The words that read as others where they stand (*something* in a question: `wh`). `←person` read as `←←person`, the same one again, is no change. */
function shiftedWords(want: readonly string[], gloss: string): string | undefined {
  const got = leavesOf(new GlossReader(withoutGroups(gloss)).seq(false));
  if (got.length !== want.length) return `the line reads as \`${gloss}\``;
  const shifts = want.flatMap((leaf, k) => (leaf.replace(/←+/, "←") === got[k]!.replace(/←+/, "←") ? [] : [`\`${leaf}\` reads as \`${got[k]}\` in this place`]));
  return shifts.length ? shifts.join(", and ") : undefined;
}

/** The label under the fronts that do take it, for a label written on one that does not (`h-last` for `g-last`). */
function otherFronts(label: string, index: GlossIndex): string[] {
  return ["", ...LEAF_FRONTS].map((front) => (front === "" ? label : frontLeaf(front as LeafFront, label))).filter((leaf) => leafCandidates(leaf, index, false).length);
}

/** A parser message with each Ageben word it names given as its gloss, for a reader who wrote glosses. */
function glossedMessage(message: string, spelled: string, gloss: string[], tables: ClassifyTables): string {
  const words = spelled.split(/\s+/).map((w) => w.replace(/[.?!]+$/, ""));
  const byWord = new Map(words.length === gloss.length ? words.map((w, k) => [w, gloss[k]!]) : []);
  return message
    .replace(/`([^`]+)`/g, (span, form: string) => `\`${spanGloss(form, tables, "extraNoun") ?? form}\``)
    .replace(/[a-zθɡ+#_~@=^-]+/g, (w) => byWord.get(w) ?? w);
}

/** A draft box's text, line by line: a gloss spelled, with or without the `GLOSS:` a reply puts before it, and any other line as it is. */
export function spellDraft(text: string, tables: ClassifyTables, index: () => GlossIndex, data: HelperData): { written: string; spelled?: Spelled }[] {
  return text.split("\n").flatMap((line) => {
    const written = line.replace(/^\W*(?:\d+\W+)?(?:\*\*)?GLOSS:(?:\*\*)?/, "").replace(/`/g, "").trim();
    if (!written) return [];
    return [isGlossDraft(written) ? { written, spelled: spellGloss(written, tables, index(), data) } : { written }];
  });
}

/** What the speller did, as lines for a person: the Ageben, then what it changed or how it reads apart from what was written. */
export function spellReport(written: string, s: Spelled): string[] {
  if ("error" in s) return [`gloss: ${written}`, `  not spelled: ${s.error}`];
  return [
    `gloss: ${written}`,
    `  spelled: ${s.ageben}`,
    ...s.relabeled.map((r) => `  took \`${r.from}\` as \`${r.to}\``),
    ...(s.warning ? [`  check: ${s.warning}`] : []),
    ...(s.differs === "words" ? [`  reads as: ${s.gloss}`] : []),
  ];
}

/** Spell a gloss line. `index` is a bare gloss index of `tables` (`bareGlossIndex`). */
export function spellGloss(line: string, tables: ClassifyTables, index: GlossIndex, data: HelperData): Spelled {
  const written = tidy(line);
  const flat = withoutGroups(written);
  let nodes: Node[];
  try {
    nodes = new GlossReader(flat).seq(false);
  } catch (error) {
    // Only a labeled bracket can still be open here: the writer has to close it.
    if (!(error instanceof GlossBracketError)) throw error;
    return { error: `the brackets of a quoted, named or scoped part do not pair: ${written}` };
  }
  const relabeled: Relabeled[] = [];
  const unknown: string[] = [];
  for (const leaf of new Set(leavesOf(nodes))) {
    if (leaf.startsWith('"') || leafCandidates(leaf, index, false).length || leafCandidates(leaf, index, true).length) continue;
    const found = resolveLeaf(leaf, tables, index, data);
    if ("to" in found) relabeled.push({ from: leaf, to: found.to });
    else unknown.push(`no word has the label \`${leaf}\`${found.hints.length ? `; it may be ${found.hints.map((h) => `\`${h}\``).join(" or ")}` : "; say it with a label from the vocabulary"}`);
  }
  if (unknown.length) return { error: unknown.join(". ") };
  const labels = new Map(relabeled.map((r) => [r.from, r.to]));
  const target = normalizeMorphLine(withLabels(flat, labels));
  let pieces;
  try {
    pieces = assemble(new GlossReader(target).seq(false), index, tables);
  } catch (error) {
    if (!(error instanceof GlossSpellError)) throw error;
    const moved = error.leaf === undefined ? [] : otherFronts(splitLeaf(error.leaf).label, index).filter((leaf) => leaf !== error.leaf);
    return { error: moved.length ? `${error.message}; it may be ${moved.slice(0, 6).map((h) => `\`${h}\``).join(" or ")}` : error.message };
  }
  const want = leavesOf(new GlossReader(target).seq(false));
  let best: { ageben: string; gloss: string; same: number } | undefined;
  let rejection: string | undefined;
  for (const ageben of spelledLines(pieces)) {
    let gloss: string;
    try {
      gloss = morphGlossLine(ageben, tables, { strict: true });
    } catch (error) {
      if (!isParseRejection(error)) throw error;
      rejection ??= glossedMessage(error.message, ageben, want, tables);
      continue;
    }
    const got = leavesOf(new GlossReader(withoutGroups(gloss)).seq(false));
    const same = got.filter((leaf, k) => leaf === want[k]).length;
    if (!best || same > best.same) best = { ageben, gloss, same };
    if (same === want.length && got.length === want.length) break;
  }
  if (!best) return { error: rejection ?? "no spelling of these words is a sentence" };
  const ageben = /[.?!]$/.test(best.ageben) ? best.ageben : `${best.ageben}.`;
  const asWritten = normalizeMorphLine(withLabels(written, labels));
  const differs = normalizeMorphLine(best.gloss) === asWritten ? undefined : best.same === want.length ? "groups" : "words";
  const warning = differs === "groups" ? attachedAgainst(asWritten, best.gloss) : differs === "words" ? shiftedWords(want, best.gloss) : undefined;
  return { ageben, gloss: best.gloss, relabeled, ...(differs ? { differs } : {}), ...(warning ? { warning } : {}) };
}

/** The line with each leaf of `labels` renamed. */
function withLabels(line: string, labels: ReadonlyMap<string, string>): string {
  return labels.size ? line.replace(/[^\s|[\]]+/g, (leaf) => labels.get(leaf) ?? leaf) : line;
}
