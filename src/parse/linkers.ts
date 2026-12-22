/**
 * The closed set of `/x/` sentence linkers ([dependents.md § Sentence linkers](../../docs/grammar/intermediate/sentence-linkers.md#sentence-linkers)).
 * Keyed by root + ending: **-m** is the default link (the root's abstract sense), **-l** a firm link
 * where one is taught. Every other `/x/` content word sets the topic (topic.md#topic): **-l** / **-m** / **-n**
 * introduce it and **-r** returns to it, so none of those is listed.
 */
import { type FormInventory, membersByJob, perInventory } from "../forms/inventory.js";
import { labelOf } from "./morph-gloss-tables.js";
import { formSet } from "./series.js";
import type { LexWord } from "./types.js";
import { ENDING, endingCode } from "./ending-jobs.js";
import { SERIES } from "./series-jobs.js";
import { ROLE } from "./role-jobs.js";
import { heldSpelling } from "../forms/spelling.js";

/** Each linker's English tag by its job in `parser.LINKER_ENGLISH`. */
const LINKER_TAG: Record<string, string> = {
  therefore: "therefore",
  itFollows: "it-follows",
  however: "however",
  nevertheless: "nevertheless",
  meanwhile: "meanwhile",
  next: "next",
  but: "but",
  onTheContrary: "on-the-contrary",
  byTheWay: "by-the-way",
};

/** The published sentence linkers in the given inventory, root + ending to their English tag (sentence-linkers.md#sentence-linkers). */
export const linkerEnglishOf = perInventory((inventory): Readonly<Record<string, string>> =>
  Object.fromEntries(
    Object.entries(membersByJob(inventory, "parser.LINKER_ENGLISH")).map(([job, form]) => [form, labelOf(LINKER_TAG, job, "linker")]),
  ),
);

/** An `x` compound (role compound, ordinary compound, numeric prefix) used as a topic word. */
export function isTopicCompound(word: LexWord): boolean {
  const family = word.family;
  if (word.pos !== ROLE.joiner || family.kind !== "x" || word.overlay) return false;
  return family.xFamily === "role" || family.xFamily === "compound" || family.xFamily === "numeric";
}

/** English tag of a published linker, or undefined when this `/x/` word is not one. */
export function linkerEnglish(word: LexWord, inventory: FormInventory): string | undefined {
  if (word.pos !== ROLE.joiner || word.family.kind !== "content" || word.family.roots.length !== 1) return undefined;
  return linkerEnglishOf(inventory)[word.family.roots[0]! + (word.ending === undefined ? "" : endingCode(word.ending))];
}

/** The two published linkers that clear the topic (*next*, *by the way*): each opens a new frame (topic.md#topic). */
export const clearingLinkers = formSet("parser.CLEARING_LINKERS");

/** A sequence join a sentence may open with, read as *next* (`xan`, `xun`; sentence-linkers.md#continue-x). */
export function isSequenceLinker(word: LexWord): boolean {
  return word.pos === ROLE.joiner && word.family.kind === "joinMarker" && word.ending === ENDING.named && (word.family.series === SERIES.and || word.family.series === SERIES.not);
}

/** What a `/x/` content word does to the topic (topic.md#topic); `none` for the other published linkers. */
export type TopicEffect = "introduce" | "return" | "clear" | "none";

/** An `/x/` cite or opaque span as a topic word (`x@<Sam>`, `x<odoga>`, quote-contents.md#topic-quotes). */
export function isTopicSpan(word: LexWord): boolean {
  if (word.pos !== ROLE.joiner) return false;
  const { family } = word;
  return family.kind === "writingSpan" && (family.bracket === "<" || family.bracket === "[");
}

/**
 * The topic effect of a `/x/` content word read on its own. A **-r** word is `return` here; the resolver
 * downgrades it to `none` when it resumes a published linker (`xodur` after `xodum`: *likewise*).
 */
export function topicEffect(word: LexWord, inventory: FormInventory): TopicEffect {
  if (word.pos !== ROLE.joiner) return "none";
  if (isTopicSpan(word)) return "introduce";
  // A role compound or any other `x` compound is an ordinary noun, so it sets a topic like one (`xaxedehol`, topic.md#topic).
  if (isTopicCompound(word)) return word.ending === ENDING.resume ? "return" : "introduce";
  // A sentence-initial `xan` or `xun` reads as *next* (`xevewom`), so it clears the topic too (sentence-linkers.md#continue-x).
  if (isSequenceLinker(word)) return "clear";
  if (word.family.kind !== "content") return "none";
  const root = word.family.roots.length === 1 ? word.family.roots[0]! : undefined;
  if (root !== undefined && word.ending !== undefined && clearingLinkers(inventory).has(heldSpelling(root, endingCode(word.ending)))) return "clear";
  if (linkerEnglish(word, inventory)) return "none";
  return word.ending === ENDING.resume ? "return" : "introduce";
}
