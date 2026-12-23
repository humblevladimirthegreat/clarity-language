/**
 * The mention marker on a topic span for the realizer (spans-as-words.md#mention: `glegol x[odoze] zalen gamezem.`,
 * `[gl-MENTION | x-CITE["odoze"]]`): the `gl-` word right before the span, which the reader records as a `topic` link
 * with the marker's gloss. It is written with the topic word the linker link wrote (link-linker.ts), the one word it
 * stands directly before.
 */
import { linkEntry } from "./entries.js";
import { linkWordsAt } from "./link-linker.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { frontLeaf, LEFT_BOUND, splitLeaf } from "../parse/leaf-front.js";

/**
 * A `topic` link: its `gl-` marker joined to the topic span written before it, in the position its row places the
 * marker (`sentence.bodyClause.topicMarker`), else unwritten (a gap).
 */
export const TOPIC_MARKER_LINKS = linkEntry(["topic"], (link, words) => {
  const gloss = link.values?.["gloss"];
  const list = words[linkWordsAt("sentence.bodyClause.topicMarker")];
  const span = list.at(-1);
  // The marker stands directly before a span (spans-as-words.md#mention), so a topic word that is not one has none.
  if (!gloss || !span || splitLeaf(span).front !== ROLE.joiner || !span.includes("[")) return false;
  list[list.length - 1] = `[${frontLeaf(LEFT_BOUND, gloss)} | ${span}]`;
  return true;
});
