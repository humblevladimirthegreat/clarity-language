/**
 * Sentence linkers and topic words for the realizer: a linker is its `/x/` word starting the sentence's body, after the
 * `/y/` turn words and a fronted discourse hook (the `linker` opening position, body-order.ts,
 * sentence-linkers.md#sentence-linkers), which links the sentence to the one before it again when read; its link
 * carries its gloss, a linker resumed on `-r` the gloss it resumes (`x-←however`). A topic word (topic.md#topic) is
 * an `/x/` noun the reader records on the same link kind with its root and ending, written in the same position: a
 * sentence takes one `/x/` word.
 */
import { CLOSED, HOUSE_CAST } from "../closed-roots.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import { builtLeaf } from "./built.js";
import { linkEntry } from "./entries.js";
import type { MeaningDetail, MeaningLink } from "./meaning.js";
import { preferOf } from "./rows.js";
import { adjectives, leafOf, noRule, resumeLeaf, stemLabel, unit, withPlural } from "./terms.js";
import { isPlainEnding, leaf } from "./words.js";
import { linkerNumberLeaf } from "./numbers.js";
import { payloadGloss } from "./terms-literal.js";
import { frontLeaf, leafLabel } from "../forms/leaf-front.js";

/**
 * A topic word's leaf (topic.md#topic): an introduce on `-l`, `-m` or `-n` as the noun on its ending (`x-dog`,
 * `x-Azozon`), one of a name on `-ln` marked `.instance` (proper-names.md#name-instance--ln), a built noun as its
 * built word (`x-episode-agent-teach`), and a return on `-r` as `←` and the noun's label, a house name's by the name
 * (glosses.md#house-cast: `x-←Azozon`); each with its own plural `-x`.
 */
export function topicLeaf(link: Pick<MeaningLink, "values" | "resumes">, tables: ClassifyTables): string {
  const values = link.values ?? {};
  const { root, ending, built } = values;
  if (!root || !ending) throw noRule("a topic word with no root or ending");
  const name = (): string => leaf(ROLE.joiner, root, ENDING.named, tables) ?? frontLeaf(ROLE.joiner, `${root.charAt(0).toUpperCase()}${root.slice(1)}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}`);
  let head: string;
  if (ending === ENDING.resume) {
    if (built) throw noRule("a built topic word on -r");
    // The label of the word it resumes; one that resumes nothing takes its root's as a noun, a linker's too (`xahor`,
    // `x-←east`, where `xahol` is `x-it-follows`).
    const known = (): string => HOUSE_CAST.some((house) => CLOSED[house] === root) ? name() : leafOf(ROLE.subject, root, ENDING.concrete, tables);
    head = resumeLeaf(link, ROLE.joiner) ?? frontLeaf(ROLE.joiner, `←${leafLabel(known())}`);
  } else if (ending === ENDING.nameInstance) {
    if (built) throw noRule("a built topic word on -ln");
    head = `${name()}.instance`;
  } else if (!isPlainEnding(ending)) {
    throw noRule(`a topic word on -${ending}`);
  } else if (built) {
    head = builtLeaf(values, ROLE.joiner, stemLabel(root.split("x"), built, ROLE.joiner, ending, tables));
  } else {
    head = leafOf(ROLE.joiner, root, ending, tables);
  }
  return withPlural(head, values);
}

/** The link words' lists, each by the opening or body position it fills (body-order.ts). */
type LinkWordList = "front" | "resumes" | "polar" | "linkers";
const LINK_WORD_LISTS: Readonly<Record<string, LinkWordList>> = { front: "front", resumes: "resumes", polar: "polar", linker: "linkers" };

/**
 * The link words' list that holds the word of row `id`'s construction: the one for the position its `preferSlot` names.
 * Throws, naming the row, when that position is none a link writes in.
 */
export function linkWordsAt(id: string): LinkWordList {
  const slot = preferOf(id).preferSlot;
  const list = slot === undefined ? undefined : LINK_WORD_LISTS[slot];
  if (!list) throw new Error(`realizer rows: ${id} places its word in ${slot ?? "no position"}, which no link writes in`);
  return list;
}

/**
 * A linker link with its gloss, written as its `/x/` word at the start of the body; a topic word, in the same place, with
 * its adjectives after it in one bracket, and then each hook on it with its landmark (topic.md#topic: `xodozel om blazozon`).
 */
export const LINKER_LINKS = linkEntry(["linker"], (link, words, tables) => {
  const values = link.values;
  const isHook = (detail: MeaningDetail): boolean => detail.key === "hookJob:genitive";
  const topic = (word: string): string[] => [unit([word, ...adjectives(link.details?.filter((d) => !isHook(d)), tables)]), ...adjectives(link.details?.filter(isHook), tables)];
  // A linker resumed on -r (`xezer`, sentence-linkers.md#sentence-linkers) links back to the sentence it resumes and
  // carries the gloss of the one it resumes: `x-←however`.
  if (values?.["gloss"]) {
    words[linkWordsAt("sentence.bodyClause.Linker")].push(values["ending"] === ENDING.resume ? frontLeaf(ROLE.joiner, `←${values["gloss"]}`) : frontLeaf(ROLE.joiner, values["gloss"]));
    return true;
  }
  // A topic span (spans.md#pos: `x[odoze]`, `x@[onuren alazun]`), by its payload, in the place its row names.
  if (values?.["payload"] !== undefined && values["bracket"]) {
    words[linkWordsAt("token.linker")].push(...topic(payloadGloss(ROLE.joiner, values, tables)));
    return true;
  }
  // A number word as a linker (special-values.md#special-number-as-discourse: `xrowal`, *finally*), by its number. In
  // a later sentence it links to the one before (`to`) as any linker does
  // (number-roles.md#number-as-discourse-marker-by-marker: `xrobal …. xrodol …`), and the read-back of the sentence in
  // its place makes that link again: it is written the same.
  if (values?.["number"] !== undefined) {
    words[linkWordsAt("sentence.bodyClause.Linker")].push(linkerNumberLeaf(values["number"], values["ending"]));
    return true;
  }
  // A topic word in a later sentence links to the one before it (`to`) as a linker does; it is written the same.
  if (!values?.["root"]) return false;
  words[linkWordsAt("token.linker")].push(...topic(topicLeaf(link, tables)));
  return true;
});
