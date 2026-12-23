// The verdicts of the three level reviews (review.md, review-intermediate.md, review-advanced.md; the reviews family):
// a review adds no form and anchors no id. Each answer explanation that states a rule is backed by a cite on the row
// its **Rule:** link names; the rest of the absolutes are noise.
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/reviews.ts",
  constructions: [],
  prose: {
    judged: ["review.md", "review-intermediate.md", "review-advanced.md"],
    noise: [
      { anchor: "review.md#beginner-review", quote: "It mixes every page of that level, one item per page, so you meet each decision again after the pages that followed it.", why: "about the review itself; no form is ruled out" },
      { anchor: "review.md#beginner-review", quote: "Take the review once you have finished every page at that level.", why: "about the review itself; no form is ruled out" },
      { anchor: "review.md#beginner-review", quote: "Every word in a review was already met in an earlier practice, so there are no new words.", why: "about the review itself; no form is ruled out" },
      { anchor: "review.md#beginner-review", quote: "The Beginner review covers every Beginner section, from word endings to clock time.", why: "about the review itself; no form is ruled out" },
      { anchor: "review.md#beginner-ageben-to-english", quote: "z-Azozon | v-walk | [th-only-if | bl-that-clause] | z-Alazun | v-sit", why: "a morph gloss line; no form is ruled out" },
      { anchor: "review.md#beginner-ageben-to-english", quote: "*Azozon walks only if Alazun sits.*", why: "an English translation; no form is ruled out" },
      { anchor: "review.md#beginner-ageben-to-english", quote: "**Rule:** [Only if, and if and only if](causation.md#only-if)", why: "a link's title; no form is ruled out" },
      { anchor: "review.md#beginner-ageben-to-english", quote: "*No, a cookie.*", why: "an English translation; no form is ruled out" },
      { anchor: "review.md#beginner-pick-one", quote: "**Rule:** [Leaving out who acts](no-subject.md#no-subject)", why: "a link's title; no form is ruled out" },
      { anchor: "review.md#beginner-pick-one", quote: "*Ahelan swims only at night.*", why: "an English translation (the item's prompt); no form is ruled out" },
      { anchor: "review.md#beginner-pick-one", quote: "z-Ahelan | v-swim | h-night | h-only-when", why: "a morph gloss line; no form is ruled out" },
      { anchor: "review.md#beginner-pick-one", quote: "**Rule:** [Only when / never](restrictors.md#only-when-never-hal)", why: "a link's title; no form is ruled out" },
      { anchor: "review.md#beginner-pick-one", quote: "**Rule:** [Already, still, not yet, no longer](already-still-yet.md#stage-of-change)", why: "a link's title; no form is ruled out" },
      { anchor: "review-intermediate.md#intermediate-review", quote: "The Intermediate review covers every Intermediate section, from titled names to measures.", why: "about the review itself; no form is ruled out" },
      { anchor: "review-intermediate.md#intermediate-pick-one", quote: "z-Alazun | v-cry . y-question | y-no", why: "a morph gloss line; no form is ruled out" },
      { anchor: "review-intermediate.md#intermediate-pick-one", quote: "*every cookie* `zual gugedel` or `zugedel zual`", why: "an English translation (the item's prompt and its two options); no form is ruled out" },
      { anchor: "review-intermediate.md#intermediate-pick-one", quote: "**Rule:** [Every kind](universals-domains.md#universals-domains-generics)", why: "a link's title; no form is ruled out" },
      { anchor: "review-intermediate.md#intermediate-what-changes", quote: "z-Alazun | v-fight | h-night | h-always-except", why: "a morph gloss line; no form is ruled out" },
      { anchor: "review-advanced.md#advanced-review", quote: "The Advanced review covers every Advanced section, from stand-in words to numeric prefixes.", why: "about the review itself; no form is ruled out" },
      { anchor: "review-advanced.md#advanced-pick-one", quote: "**Rule:** [Every bar](stance-bars.md#who-sets-the-bar)", why: "a link's title; no form is ruled out" },
      { anchor: "review-advanced.md#advanced-pick-one", quote: "z-Azozon | h-always.open | v-sit", why: "a morph gloss line; no form is ruled out" },
    ],
    pending: [],
  },
  summaries: {
    judged: [],
    noise: [],
    pending: [],
    rendered: ["review-advanced.md"],
    order: [

    ],
  },
} satisfies GrammarFile;
