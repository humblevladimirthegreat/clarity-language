/**
 * Answer links for the realizer (questions.md#fill-ask): an answer link ties a reply to the question before it;
 * reading the reply after it ties it again, so it writes no word.
 */
import { linkEntry } from "./entries.js";

/** An answer link: made again by reading the reply after its question. */
export const ANSWER_LINKS = linkEntry(["answer"], () => true);
