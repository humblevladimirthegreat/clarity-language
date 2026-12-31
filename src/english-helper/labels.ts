/** The gloss labels a lexicon suggestion's word has on a front (`v` + *leave* → `v-leave`), for the prompt's word list and the speller's hints. */
import { frontText, HOSTED, LEFT_BOUND, refront, type LeafFront } from "../forms/leaf-front.js";
import { memberText } from "../forms/set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { isParseRejection } from "../parse/try-parse.js";
import type { HelperData } from "./analyze.js";
import { lookupLexicon, sideEnding, type LexiconSuggestion } from "./lexicon.js";
import { lookupWordnet } from "./wordnet-index.js";

/** The front a root is glossed on to read its label there: a noun's on the subject, since a `bl-` or `b-` word alone is no sentence. */
const GLOSSED_ON: Partial<Record<LeafFront, LeafFront>> = { [ROLE.object]: ROLE.subject, [ROLE.extraNoun]: ROLE.subject, [HOSTED]: ROLE.subject, [LEFT_BOUND]: ROLE.adjective };

/** The glosses of a root's words on a front, one per side the suggestion can mean. */
export function labelsOn(front: LeafFront, s: LexiconSuggestion, tables: ClassifyTables): string[] {
  const letter = frontText(GLOSSED_ON[front] ?? front);
  const sides = s.side ? [s.side] : (["concrete", "abstract"] as const);
  return sides.flatMap((side) => {
    if (!s.side && s.senses && !s.senses[side]) return [];
    try {
      return [refront(morphGlossLine(`${letter}${s.form}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", sideEnding(side)!)}`, tables, { strict: true }), front)];
    } catch (error) {
      // A front a root's side does not take has no label, so it is no suggestion.
      if (!isParseRejection(error)) throw error;
      return [];
    }
  });
}

/** The roots an English label may mean, best first: a lexicon sense, a listed compound, then a search word or a WordNet neighbor. */
export function rootsFor(label: string, data: HelperData): { sense: LexiconSuggestion[]; leads: LexiconSuggestion[] } {
  const words = [label, label.replace(/-/g, " "), label.replace(/-/g, "")];
  const hits = lookupLexicon(data.lexicon, words);
  const sense = hits.filter((s) => (s.tier === "root" || s.tier === "compound") && s.side);
  const leads = [...hits.filter((s) => s.tier === "alias"), ...(data.wordnet ? lookupWordnet(data.wordnet, data.lexicon, words) : [])];
  return { sense, leads };
}
