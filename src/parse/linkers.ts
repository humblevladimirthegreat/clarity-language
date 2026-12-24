/**
 * The closed set of `/x/` sentence linkers ([dependents.md § Sentence linkers](../../docs/grammar/intermediate/sentence-linkers.md#sentence-linkers)).
 * Each is a root and an ending, read by its job in `parser.LINKER_ENGLISH`: **-m** is the default link (the root's abstract sense), **-l** a firm link
 * where one is taught. Every other `/x/` content word sets the topic (topic.md#topic): **-l** / **-m** / **-n**
 * introduce it and **-r** returns to it, so none of those is listed.
 */
import type { FormInventory } from "../forms/inventory.js";
import { listHolds } from "../forms/job-lists.js";
import { rootEndingJob } from "../forms/word-reads.js";
import { labelOf } from "./morph-gloss-tables.js";
import type { LexWord, XFamily } from "./types.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";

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

/** The `x` compounds that name a thing: a role compound, an ordinary compound, a numeric prefix, and a side of someone (`xewuhothazozon` *west of Azozon*). */
const TOPIC_COMPOUNDS: ReadonlySet<XFamily> = new Set(["role", "compound", "numeric", "lateral"]);

/** An `x` compound used as a topic word. */
export function isTopicCompound(word: LexWord): boolean {
  const family = word.family;
  if (word.pos !== ROLE.joiner || family.kind !== "x" || word.overlay) return false;
  return TOPIC_COMPOUNDS.has(family.xFamily);
}

/** English tag of a published linker, or undefined when this `/x/` word is not one. */
export function linkerEnglish(word: LexWord, inventory: FormInventory): string | undefined {
  const job = word.pos === ROLE.joiner ? rootEndingJob("parser.LINKER_ENGLISH", word, inventory) : undefined;
  return job === undefined ? undefined : labelOf(LINKER_TAG, job, "linker");
}

/** A sequence join a sentence may open with (`xan`, `xun`): it links as *next* does, and in a command it stops with the one before (sentence-linkers.md#sentence-linkers). */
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
  // A sentence-initial `xan` or `xun` clears the topic too, as *next* (`xevewom`) does (sentence-linkers.md#sentence-linkers).
  if (isSequenceLinker(word)) return "clear";
  if (word.family.kind !== "content") return "none";
  const linker = rootEndingJob("parser.LINKER_ENGLISH", word, inventory);
  // *Next* and *by the way* each open a new frame (topic.md#topic).
  if (linker !== undefined && listHolds("parser.CLEARING_LINKERS", "parser.LINKER_ENGLISH", linker)) return "clear";
  if (linkerEnglish(word, inventory)) return "none";
  return word.ending === ENDING.resume ? "return" : "introduce";
}
