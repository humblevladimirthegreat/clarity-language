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
      { anchor: "review.md#beginner-ageben-to-english", quote: "*Azozon eats candy.* *No, a cookie.*", why: "an English translation; no form is ruled out" },
      { anchor: "review.md#beginner-pick-one", quote: "**Rule:** [Leaving out who acts](no-subject.md#no-subject)", why: "a link's title; no form is ruled out" },
      { anchor: "review.md#beginner-pick-one", quote: "*Ahelan swims only at night.* `zahelan vazuvol hanurul hal.` or `zahelan vazuvol hanurul ham.`", why: "an English translation (the item's prompt); no form is ruled out" },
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
  claimedPages: ["review-advanced.md"],
  claims: [
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*." }, works: "zazozon wevum … vezuvel.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*." }, refused: "zazozon … wevum vezuvel.", by: "wNoHost", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*." }, refused: "wevum zazozon … vezuvel.", by: "wNoHost", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*." }, works: "zazozon … vezuvel thevum.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*." }, given: "zazozon guzemel … thevum.", follows: "zazozon thevum ….", fill: [{ roles: ["verb"], root: "ezuve", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*." }, given: "zazozon … vezuvel thevum.", follows: "zazozon thevum ….", fill: [{ roles: ["adjective"], notGl: true, root: "uzeme", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "On `/w/` right before the adjective, MEMORY covers only *sleepy*; **`thevum`** on `/th/` covers the whole sentence: *I remember sleepy Azozon sleeping*." }, untestable: "That on `/w/` the word covers only *sleepy* and the sleeping is said outright: the solver doesn't yet read a mood word on `/w/`, so after `zazozon wevum guzemel vezuvel.` it can't say that Azozon sleeps, or show that the sentence leaves open whether anyone remembers the sleeping (`zazozon thevum vezuvel.`). The claims try where the word goes, and that `thevum` covers the adjective and the verb alike." },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "**`vorn`** takes the next sentence as an instruction; **`varn`** would only state that Alazun cooks." }, works: "zazozon vorn zalazun ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "**`vorn`** takes the next sentence as an instruction; **`varn`** would only state that Alazun cooks." }, works: "zazozon varn zalazun ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "**`vorn`** takes the next sentence as an instruction; **`varn`** would only state that Alazun cooks." }, given: "zuwen varn zalazun ….", follows: "zalazun ….", fill: [{ roles: ["verb"], root: "uguyo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "**`vorn`** takes the next sentence as an instruction; **`varn`** would only state that Alazun cooks." }, given: "zuwen vorn zalazun ….", notFollows: "zalazun ….", answer: "unknown", yesFrom: "zalazun ….", fill: [{ roles: ["verb"], root: "uguyo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "**`vorn`** takes the next sentence as an instruction; **`varn`** would only state that Alazun cooks." }, given: "zazozon vorn zalazun ….", notFollows: "zazozon varn zalazun ….", answer: "unknown", yesFrom: "zazozon varn zalazun ….", fill: [{ roles: ["verb"], root: "uguyo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "review-advanced.md#advanced-pick-one", quote: "**`vorn`** takes the next sentence as an instruction; **`varn`** would only state that Alazun cooks." }, given: "zazozon varn zalazun ….", notFollows: "zazozon vorn zalazun ….", answer: "unknown", yesFrom: "zazozon vorn zalazun ….", fill: [{ roles: ["verb"], root: "uguyo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "review-advanced.md#advanced-what-changes", quote: "With **`um`**, Azozon only recedes from it, moving away without leaving it behind." }, works: "zazozon … vowurolum.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "review-advanced.md#advanced-what-changes", quote: "With **`um`**, Azozon only recedes from it, moving away without leaving it behind." }, works: "zazozon dezahol vowurol….", fill: [{ kind: "hook", vowels: ["close"], endings: ["abstract"] }] },
    { cite: { anchor: "review-advanced.md#advanced-what-changes", quote: "With **`um`**, Azozon only recedes from it, moving away without leaving it behind." }, given: "zazozon dezahol vowurol….", follows: "zazozon vowurol….", fill: [{ kind: "hook", vowels: ["close"], endings: ["abstract"] }] },
    { cite: { anchor: "review-advanced.md#advanced-what-changes", quote: "With **`um`**, Azozon only recedes from it, moving away without leaving it behind." }, untestable: "That Azozon moves away from the station and doesn't leave it behind: the solver links no two fused verbs, so after `zazozon dezahol vowurolum.` it doesn't yet answer *no* to `zazozon dezahol vowurolul.` (*leaves*) or to `zazozon dezahol vowuroloel.` (*heads for*)." },
  ],
  summaries: {
    texts: [],
    order: [

    ],
  },
} satisfies GrammarFile;
