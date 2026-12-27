// The rows of the modifiers of clause.md (adjectives, `/w/` detail, adverbs), left-bound-adjectives.md,
// very-and-slightly.md and longer-chains.md (the clause family): what the engines do today (filled in P2 of
// grammar-tables-clause).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/clause/modifiers.ts",
  constructions: [
    // ---- adjectives: `/ɡ/` after its noun (np-rules.ts, package-rules.ts) ----
    {
      id: "sentence.npPackage.adjectivePackage",
      shape: "placement",
      summary: "adjective on a noun (gl- before, /ɡ/ after)",
      placement: {
        scope: "clause",
        positions: [
          { name: "noun", slot: { roles: ["subject", "object", "extraNoun"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { roles: ["adjective"] }, min: 1 },
        ],
      },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes: for *an angry dog*, say the dog first and *angry* after it." },
        { anchor: "clause.md#adjectives-ɡ", quote: "Since an adjective follows its noun, moving it changes which noun it describes." },
        { anchor: "compounds.md#one-thing-or-two", quote: "*A blue dog* is one thing with a property, and a property is an adjective after the noun: `zodozel gobulol`." },
        { anchor: "dependents.md#which-noun", quote: "A description that is one word is an [adjective](clause.md#adjectives-ɡ), a `/ɡ/` word right after its noun:" },
        { anchor: "joins.md#right-close", quote: "For a noun that side is after it, so an adjective between two nouns stays on the earlier noun: `zodozel gerulol zogozel zal` is *a red dog and a cat*." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "In the terms of the [attachment table](clause.md#role-letters), a plain `/ɡ/` word binds left and a `gl-` word binds right, to the noun after it." },
        { anchor: "predication.md#property-is-adj", quote: "With more of a sentence after them, they're a noun and its adjective:" },
        { anchor: "predication.md#in-progress", quote: "After a noun in a longer sentence, the word works like any adjective." },
        { anchor: "label-reach.md#identity-endings", quote: "After a noun inside a longer sentence, the pair describes that noun, as any adjective does." },
      ],
      agentText: [
        { anchor: "clause.md#adjectives-ɡ", says: "adjective (property of a noun) = `/ɡ/`, right after the noun it describes; several may stack after one noun.", name: "adjective-property-of" },
        { anchor: "clause.md#adjectives-ɡ", says: "Position picks the noun: `zodozel gonumul dogozel vayebel.` = an angry dog sees a cat; `zodozel dogozel gonumul vayebel.` = a dog sees an angry cat.", name: "position-picks-noun" },
        { anchor: "compounds.md#one-thing-or-two", says: "A property is an adjective after the noun, not a second root (`zodozel gobulol` = a blue dog)." },
        { anchor: "dependents.md#which-person-or-thing-who-that-which", says: "One-word description = `/ɡ/` adjective right after the noun, no second sentence (`bagayul gonumul` = an angry guard; English *a guard who is angry* is the same adjective)." },
        { anchor: "joins.md#right-close", says: "Head side: an item's own words go after a noun, so an adjective between two nouns stays on the earlier (`zodozel gerulol zogozel zal`)." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "The plain `/ɡ/` word after the noun is the usual form; use `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} for meter or emphasis, or to free the spot after the noun for another adjective (`glonumul zodozel gelazem`)." },
        { anchor: "predication.md#property-is-adj", says: "The same two words inside a longer sentence = the phrase *challenging Azozon*." },
        { anchor: "predication.md#in-progress", says: "After a noun in a longer sentence it works like any adjective, and the event is under way at the time the sentence talks about." },
        { anchor: "label-reach.md#identity-endings", says: "Inside a noun phrase the pair describes the noun (`zeyel gorel blazozon` = the person who is Azozon)." },
        { anchor: "dependents.md#which-person-or-thing-who-that-which", says: "English relative clause (*the guard who sits*): Ageben has no *who / that / which* word.", name: "english-relative-clause" },
        { anchor: "dependents.md#which-person-or-thing-who-that-which", says: "Near miss: *tells Alazun that a dog runs* → what is told, not a description of a noun = dependent clause.", name: "near-miss-tells" },
      ],
      accept: [{ text: "zodozel gonumul vowurol.", teach: true }, { text: "zodozel dogozel gonumul vayebel.", teach: true }, "zodozel gadurom vowurol.", { text: "glonumul zodozel vowurol.", teach: true }, { text: "zodozel gobulol", teach: true }, { text: "zazozon gamahum dodozel vayebel.", teach: true }, { text: "zazozon dodozel gowurol vayebel.", teach: true }, { text: "zodozel gerulol zogozel zal", teach: true }, { text: "zazozon vezuyol bagayul gonumul.", teach: true }, { text: "zeyel gorel blazozon vehohel.", teach: true }],
      reject: [],
      differ: [["zodozel gonumul dogozel vayebel.", "zodozel dogozel gonumul vayebel."]],
      // The `gl-` word and the `/ɡ/` word after the noun read alike (`word.gl`); the realizer writes the usual one, after
      // the noun (left-bound-adjectives.md#left-bound-adjectives), on the side this row names, and `gl-` where a `/ɡ/` word
      // after it would be a verbless clause's predicate (`beforeNounAdjectives`, src/realize/terms-thing.ts).
      prefer: { preferSlot: "afterHost", realize: "beforeNounAdjectives" },
      reader: { says: [
        { anchor: "clause.md#adjectives-ɡ", says: "Event root in `/ɡ/` → the noun is in the middle of the event (`gowurol` on a dog = a walking dog)." },
        { anchor: "predication.md#in-progress", says: "event root (*walk*, *fight*, *sing*) on `/ɡ/` = the noun is in the middle of that event, as the one doing it (`zazozon gowurol.` = Azozon is walking).", name: "event-root-walk" },
        { anchor: "predication.md#in-progress", says: "The same root as the verb reports the event without saying it is under way (`zazozon vowurol.` = Azozon walks).", name: "same-root-as" },
        { anchor: "predication.md#in-progress", says: "Ending picks the sense as always: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday event, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} its abstract sense (`guvuvum` = struggling).", name: "ending-picks-sense" },
        { anchor: "how-you-feel.md#body-sensation", says: "body sensation = property sentence: body-part noun, then a `/ɡ/` word, no verb (`zobal gegewal.`, `zadedum garolem.`).", name: "body-sensation-property" },
        { anchor: "how-you-feel.md#body-sensation", says: "The `/ɡ/` word: a quality (`garolem` *heavy*) or a thing the part is like (`gegewal` *clamp*).", name: "word-quality-heavy" },
        { anchor: "how-you-feel.md#feeling-label", says: "label = English emotion word as a property root on `/ɡ/` after `zuwen`: `zuwen gonumul.` *I am angry*.", name: "label-english-emotion" },
        { anchor: "how-you-feel.md#feeling-label", says: "Names the feeling only: no need, no urge; use when that is all you can tell or want to share.", name: "names-feeling-only" },
      ] },
      choose: [
        { anchor: "dependents.md#which-person-or-thing-who-that-which", name: "description-that-is", picks: [{ form: "a sentence of its own", when: "a description that is a clause (*the guard who sits*)" }] },
      ],
    },
    // The plain `/ɡ/` word of a package; a `gl-` word's traces as `word.gl` alone (construction-trace.ts `GL_PACKAGE`).
    {
      id: "sentence.adjectivePackage.G",
      shape: "placement",
      summary: "/ɡ/ adjective",
      placement: { scope: "clause", positions: [{ name: "adjective", slot: { roles: ["adjective"] }, min: 1, max: 1 }] },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes: for *an angry dog*, say the dog first and *angry* after it." },
        { anchor: "clause.md#adjectives-ɡ", quote: "A noun can have several adjectives after it, and each one describes that noun." },
        { anchor: "measures-and-percent.md#measure-phrases", quote: "The third row puts the unit in `/ɡ/` after another noun (`zodozel gozerom g+2`, *a two-meter dog*), and that is rare." },
      ],
      agentText: [
        { anchor: "clause.md#adjectives-ɡ", saidBy: "sentence.npPackage.adjectivePackage#adjective-property-of" },
        { anchor: "measures-and-percent.md#measure-phrases", says: "Role letter on the unit: `/b/` extra noun (`bozerom g+2`), subject / object (`zazerom g+3`; `zazozon duberem grazal vayebel.` = sees five grams); `/ɡ/` unit after a noun (`zodozel gozerom g+2` = a two-meter dog) = modifier, rare → prefer `/b/` or a freestanding noun phrase." },
      ],
      accept: [{ text: "zodozel gozerom g+2", teach: true }, { text: "zodozel gonumul gowurol dogozel vayebel.", teach: true }],
      reject: [],
    },

    // ---- `/w/`: detail on the word right after it (modifier-rules.ts, package-rules.ts) ----
    {
      id: "sentence.adjectivePackage.W",
      shape: "placement",
      summary: "/w/ detail on an adjective",
      placement: {
        scope: "clause",
        positions: [
          { name: "degree", slot: { roles: ["nextDescriber"] }, min: 1 },
          { name: "adjective", slot: { roles: ["adjective"] }, min: 1, max: 1 },
        ],
      },
      reads: {
        class: "detail:degree",
        classKey: "slot:nextDescriber",
        classNote: "A plain `/w/`; a `/w/` frame form takes its `overlay` row with adjective reach. A plain `/w/` resume the resolver binds (`welazer`, *very* again) hosts its pronoun term, with the antecedent it names (`resume-sense.md#resuming-in-a-different-role`), as a `/h/` resume does. A plain `/w/`, `/h/` or `/ɡ/` word on **-r** that resumes a relation word (`wewer`, `hewer`, `gewer` after `hewem`, *that way*; `say-people-places.md`) means that relation again, so its `values` (and a `/ɡ/` predicate term's) carry the resumed word's `gloss` (`like`), not its root's own sense on another ending. A `/w/` degree word right before a `/th/` or `/h/` frame word (`wuhuram thahum blerulal`, `wuhuram thebam`) is a degree detail of that word's frame (`details`), whichever frame it is; right before a `/w/` feeling word it is one of the feeling's sake frame, not of the stimulus `goyom` (`feelings.md#feeling-strength`)",
      },
      // The realizer writes a plain `/w/` word by its read gloss, a resume by its root's label (`plainWord`, src/realize/terms.ts).
      prefer: { realize: "plainWord" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjective-detail-w", quote: "To say how strongly a property holds (*very* angry), put a word marked with `/w/` immediately before the adjective." },
        { anchor: "clause.md#adjective-detail-w", quote: "It describes the adjective right after it and not the noun: `zodozel gonumul vowurol.` already says the dog is angry, and `welazem` says how angry." },
        { anchor: "comparatives.md#degree-much-slightly", quote: "In a comparison, the degree word goes between `zol` and the shared adjective." },
        { anchor: "restrictors.md#on-the-following-adjective-w", quote: "**Compare with:** an ordinary `/w/` word adds detail to the adjective after it ([extra detail on an adjective](clause.md#adjective-detail-w)), as `welazem` *very* does in `zazozon welazem guzemel.` (*Azozon is very sleepy*)." },
        { anchor: "very-and-slightly.md#grading-a-quality", quote: "In Ageben such a degree word takes `/w/` and goes right before the adjective or adverb it grades." },
        { anchor: "longer-chains.md#complex-chaining", quote: "A `/w/` word that grades the relation goes right before the relation word, as usual, so the pair stays together:" },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "To soften the kind (*sort of*), add a softening `/w/` word right before the kind word." },
        { anchor: "for-a-sake.md#attachment-sites", quote: "A `/w/` word before a sake word on `/ɡ/` grades that adjective, as the [degree word](/clause#adjective-detail-w) `welazem` *very* does in `zewal welazem gawethal`." },
      ],
      agentText: [
        { anchor: "clause.md#adjective-detail-w", says: "`/w/` = detail on the word right after it, such as how strongly an adjective holds: `zodozel welazem gonumul` = a very angry dog; `welazem` describes `gonumul` only, not the dog." },
        { anchor: "comparatives.md#degree-much-slightly", says: "size of the gap, without a number (*far more* / *much more*, *slightly more*) = a degree word (very-and-slightly.md#grading-a-quality) immediately before the shared adjective, after `zol`; after a comparative it sizes the gap: `zazozon zalazun zol wohalal gamahum.` = Azozon is far more challenging than Alazun (`wohalal` *extremely* → *far* / *much*); `zazozon zalazun zol wamezem gamahum.` = slightly more challenging." },
        { anchor: "restrictors.md#on-the-following-adjective-w", says: "Near miss: an ordinary `/w/` word adds detail to the adjective (`zazozon welazem guzemel.` = very sleepy), not when it holds." },
        { anchor: "very-and-slightly.md#grading-a-quality", says: "degree word = `/w/`, right before the adjective or adverb it grades; it grades the word right after it.", name: "degree-word-right" },
        { anchor: "very-and-slightly.md#grading-a-quality", says: "Before an adjective → how much of the quality (`welazem gonumul` = very angry); before an adverb → how something is done (`welazem hadurom` = very hastily).", name: "before-adjective-how" },
        { anchor: "for-a-sake.md#attachment-sites", says: "A `/w/` word before a sake word on `/ɡ/` is not the sake: it grades that adjective (`zewal welazem gawethal`, very relatedness-serving)." },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", says: "Softening `/w/` word right before the kind word = soft / hedged class (`zazozon waburom godozel.` = something of a dog / a dog, sort of); any `/w/` degree word grades how well the kind fits (`welazem godozel` = very much a dog)." },
        { anchor: "longer-chains.md#complex-chaining", says: "relation word (host) in `/ɡ/`, `/h/` or `/th/` + its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = one unit; a `/w/` word grading the relation goes right before the host (`zagayul welazem gorel blazozon`)." },
        { anchor: "very-and-slightly.md#grading-a-quality", says: "A degree word keeps the claim that the quality holds; grading against a model (*about as big as a house*, taught later on relations.md#likeness) does not: there the adjective names the scale and claims only the match.", name: "degree-word-keeps" },
      ],
      accept: [
        { text: "zodozel welazem gonumul vowurol.", teach: true },
        { text: "zodozel wamezem gonumul vowurol.", teach: true },
        "zazozon wewom gelazem vowurol.",
        // Where it stands picks what it grades (very-and-slightly.md#grading-a-quality): on the adverb, `sentence.hUnitRule.W`.
        { text: "zodozel welazem gonumul hadurom vowurol.", teach: true },
        { text: "zazozon welazem guzemel.", teach: true },
        { text: "zazozon zalazun zol wohalal gamahum.", teach: true },
        // A `/w/` before a `/ɡ/` relation word grades the relation, and its `bl-` word stays after it (longer-chains.md#complex-chaining).
        { text: "zagayul welazem gorel blazozon", teach: true },
        // A softening `/w/` before a kind word on `/ɡ/` (label-reach.md#how-firmly-a-kind-holds).
        { text: "zazozon waburom godozel.", teach: true },
        { text: "zewal welazem gawethal.", teach: true },
      ],
      reject: [],
      differ: [["zodozel welazem gonumul vowurol.", "zodozel gonumul vowurol."], ["zodozel welazem gonumul hadurom vowurol.", "zodozel gonumul welazem hadurom vowurol."]],
      reader: { says: [
        { anchor: "very-and-slightly.md#grading-a-quality", says: "Four, weakest to strongest: `wamezem` slightly, `wadowem` quite / fairly, `welazem` very, `wohalal` extremely; `wuhuram` completely = the quality holds in full; `waburom` sort of = hedges, the quality fits in part (the `/w/` twin of `haburom`).", name: "four-weakest-to" },
        { anchor: "comparatives.md#degree-much-slightly", says: "Without the degree word, the sentence says who ranks higher and not by how much." },
      ] },
      choose: [
        { anchor: "very-and-slightly.md#grading-a-quality", name: "no-degree-word", picks: [{ form: "no degree word", when: "the quality holds, its strength unstated (like English *angry*)" }], unsure: "leave the degree word out" },
      ],
    },
    {
      id: "sentence.hUnitRule.W",
      shape: "placement",
      summary: "/w/ detail on an adverb",
      placement: {
        scope: "clause",
        positions: [
          { name: "degree", slot: { roles: ["nextDescriber"] }, min: 1 },
          { name: "adverb", slot: { roles: ["adverb", "stance"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:degree", classKey: "slot:nextDescriber" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjective-detail-w", quote: "To say how strongly a property holds (*very* angry), put a word marked with `/w/` immediately before the adjective." },
        { anchor: "clause.md#adverbs-h", quote: "A `/w/` word goes before an adverb as it does before an adjective, so `welazem hadurom` is *very hastily*." },
        { anchor: "very-and-slightly.md#grading-a-quality", quote: "In Ageben such a degree word takes `/w/` and goes right before the adjective or adverb it grades." },
      ],
      agentText: [
        { anchor: "clause.md#adverbs-h", says: "A `/w/` word goes right before an `/h/` word too (`welazem hadurom` = very hastily)." },
        { anchor: "very-and-slightly.md#grading-a-quality", saidBy: "sentence.adjectivePackage.W#before-adjective-how" },
      ],
      noTeaching: {
        "clause.md#adjective-detail-w": "clause.md#adjective-detail-w states the /w/ rule for adjectives; adverbs come in the next section, clause.md#adverbs-h, so no example here can put a /w/ word before an adverb.",
      },
      accept: [{ text: "zodozel welazem hadurom vowurol.", teach: true }, { text: "welazem hadurom", teach: true }, "zodozel gonumul welazem hadurom vowurol.", "zahelan vudurul wuhuram thahum blerulal."],
      reject: [],
      differ: [["zodozel welazem hadurom vowurol.", "zodozel hadurom vowurol."]],
      reader: { says: [
        { anchor: "very-and-slightly.md#grading-the-action", says: "`haburom` (`/h/`) = kind of / sort of: grades the verb itself, the action happened only to some degree, not fully.", name: "kind-of-sort" },
      ] },
      choose: [
        { anchor: "very-and-slightly.md#grading-the-action", name: "english-kind-of", picks: [{ form: "a `/w/` degree word such as `wamezem` or `wadowem`", when: "English *kind of angry*, which grades a quality" }] },
      ],
    },
    // A `/w/` with no `/ɡ/`, `/h/` or `/th/` after it. Raised only after the parse fails (`diagnoseParseError`,
    // enforce.ts: the `/w/` whose context target is `Other`, `mark-context.ts`), which still runs its code; `onFailure`
    // states it on the failed stream. The `/w/` is the token where the parse stopped, the one before it when `/w/` words
    // open the sentence (`welazem zodozel vowurol.`, parsed as a reply's words up to the noun), or one between a `gl-`
    // word and its noun (`glonumul welazem zodozel`, where the parse stops at the `gl-` word).
    {
      id: "wNoHost",
      shape: "predicate",
      rejection: "wNoHost",
      onFailure: { at: ["WBeforeOther"] },
      slots: [{ roles: ["nextDescriber"] }],
      status: "open",
      note: "`/w/` before `/z/`, `/d/`, `/b/`, or `/v/` is not guessable: *very* on a verb could mean how intensely, how often, or how fully, and an `/h/` adverb says which (a degree word before a manner adverb); degree on a noun goes through an adjective.",
      advice: "Grade an `/h/` adverb (`zodozel welazem hadurom vowurol.`), or the noun's `/ɡ/` word (`zodozel welazem gonumul vowurol.`).",
      message: "a /w/ word grades the word right after it, such as an adjective; a noun or a verb takes none: describe a noun with /ɡ/ and the action with /h/",
      cite: [
        { anchor: "clause.md#adjective-detail-w", quote: "After `gonumul`, `welazem` would stand right before the verb `vowurol`, and a verb takes no `/w/` word, so that sentence isn't well formed." },
        { anchor: "clause.md#adjective-detail-w", quote: "A noun takes none either: to describe the dog itself, use a `/ɡ/` word." },
        { anchor: "very-and-slightly.md#grading-the-action", quote: "A `/w/` degree word can't do this job, because it grades the adjective or adverb right after it and a verb takes no `/w/` word." },
        { anchor: "clause.md#role-letters", quote: "A binder with no suitable neighbour on its side has no reading." },
        { anchor: "digitless-exponents.md#how-big", quote: "To ask how much of a quality in Ageben, put the same digitless `-r` blank on `/w/` immediately before the adjective or adverb: **`wrar`**." },
        { anchor: "restrictors.md#on-the-following-adjective-w", quote: "An occasion takes `/w/` only before a `/w/` restrictor: before `hal` the occasion is on `/h/`, as in `herulal hal`." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "A `/w/` word still goes immediately before it (`welazem glonumul zodozel`, *a very angry dog*), and a `bl-` word that completes the adjective still follows it." },
        { anchor: "very-and-slightly.md#grading-a-quality", quote: "In Ageben such a degree word takes `/w/` and goes right before the adjective or adverb it grades." },
      ],
      agentText: [
        { anchor: "clause.md#adjective-detail-w", says: "Goes immediately before its word; before a noun or a verb a `/w/` word is rejected (`welazem` after `gonumul` would land before the verb)." },
        { anchor: "clause.md#role-letters", says: "Describers: `/ɡ/` a noun (right after it), `/w/` the next `/ɡ/`, `/h/` or `/th/` word, `/h/` the action (anywhere), `/th/` the speaker's stance on the claim (anywhere).", name: "describers-noun-right" },
        { anchor: "clause.md#role-letters", says: "Attach column: head `/z/`, `/d/`, `/v/`; free `/h/`, `/th/`, plain `/b/`; binds left `/ɡ/` (the noun before it), `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} (its host right before it); binds right `/w/` (the next `/ɡ/`, `/h/` or `/th/` word).", name: "attach-column-head" },
        { anchor: "clause.md#role-letters", says: "A binder with no suitable neighbour on its side has no reading (`/ɡ/` ahead of every noun, `/w/` before a noun or verb, `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} with no host).", name: "binder-with-no" },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "A `/w/` word still goes immediately before it (`welazem glonumul zodozel`); a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word it hosts still follows it." },
        { anchor: "restrictors.md#on-the-following-adjective-w", says: "A `/w/` occasion goes before a `/w/` restrictor only; before `hal` the occasion is on `/h/` (`herulal hal`)." },
        { anchor: "very-and-slightly.md#grading-a-quality", saidBy: "sentence.adjectivePackage.W#degree-word-right" },
        { anchor: "very-and-slightly.md#grading-the-action", says: "Like any adverb it may stand anywhere: `zazozon vowurol haburom.` = `zazozon haburom vowurol.` A `/w/` degree word grades the adjective or adverb after it and never the verb: `wamezem gonumul` = slightly angry, `zazozon gonumul haburom vowurol.` = an angry Azozon kind of walks." },
        { anchor: "digitless-exponents.md#how-big", says: "how much of a quality = the same blank on `/w/`, `wrar`, immediately before the adjective or adverb: `yel wrar gelazem zodozel.` *how big?*; `yel wrar hadurom zodozel veruvol.` *how fast?* Other role letters take the same blank (marker, no digits, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}): `hrar` *how many times?* (`yel hrar zodozel veruvol.`)." },
      ],
      accept: [{ text: "zodozel welazem gonumul vowurol.", teach: true }, "zodozel welazem hadurom vowurol."],
      reject: [
        "zodozel welazem dogozel vayebel.",
        "zodozel welazem vowurol.",
        "zazozon daral varal welazem balazun.",
        "zazozon wewom vowurol.",
        "zazozon zol wrodol.",
        "zazozon wamezem vowurol.",
        "welazem zodozel vowurol.",
        "glonumul welazem zodozel vowurol.",
        // A `/w/` occasion word before an `/h/` restrictor: it goes before a `/w/` restrictor only (`isOccasionBeforeH`, mark-context.ts).
        "zazozon vowurol werulal hal.",
        "zazozon vowurol werulal hual.",
        "zazozon vowurol werulal har.",
      ],
    },

    // ---- adverbs: `/h/` anywhere (modifier-rules.ts) ----
    {
      id: "sentence.unit.adverbCoord",
      shape: "placement",
      summary: "/h/ or stance /th/ unit",
      placement: { scope: "clause", positions: [{ name: "adverbs", slot: { roles: ["adverb", "stance"] }, min: 1 }] },
      reads: { class: "detail:adverb", classKey: "unit:adverb" },
      // Right before the verb, but after a join word, where a word is the list's SHARED word (list-structure.md,
      // rank-joins.md#rank-joins: a SHARED scale), the realizer moves an `/h/` word after the verb and a `/th/` word last
      // (`PLACEMENT_FALLBACKS`, body-order.ts).
      prefer: { preferSlot: "detailsBefore" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adverbs-h", quote: "It describes the action whichever word it's next to, so you can put it anywhere in the sentence." },
        { anchor: "clause.md#adverbs-h", quote: "Several adverbs can sit together, as in `hadurom halozum` (*hastily and quietly*)." },
        { anchor: "clause.md#which-covers-which", quote: "A name doesn't bring anyone new in, so it takes no part: `zazozon thevemem vowurol.` and `thevemem zazozon vowurol.` say the same." },
        { anchor: "clause.md#which-covers-which", quote: "An ordinary adverb (how, when, or where) never takes part, so it can sit anywhere, before or after a stance word." },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "Either order says the kind is denied at every time, a second way to say `hal` (*never*):" },
        { anchor: "clause.md#stance-th", quote: "Mark it with `/th/` (`th` counts as one letter, [phonology](phonology.md#consonants)), and place it as freely as an `/h/` word." },
        { anchor: "restrictors.md#again", quote: "It's an ordinary adverb on `/h/`: it describes the action itself, so no occasion words come before it, and like any adverb it can go anywhere in the sentence." },
        { anchor: "longer-chains.md#complex-chaining", quote: "A verb can take several `/h/` or `/th/` units. Each plain word counts as one unit, and so does a host with its `/b/` (plus any `/w/` before it)." },
        { anchor: "tone-marks.md#speech-manner", quote: "Like any stance word, each one may go anywhere in the sentence, and the start is the usual place." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After nouns, any other `/h/` is an ordinary adverb on the verb, as `hahunom` is after `zal` here:", exceptionTo: "shared.distribute" },
        { anchor: "word-reach.md#earlier-covers-later", quote: "Under *text* order, the earlier word **covers** the later one: it's about the later word and the claim together." },
        { anchor: "word-reach.md#earlier-covers-later", quote: "An ordinary adverb of how, when, or where never takes part." },
        { anchor: "word-reach.md#doubling", quote: "Two stance words nest, so the earlier one covers the later:" },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After whole clauses, adverbs or stance words nothing is SHARED, since no word follows one of them to describe it.", exceptionTo: "shared.distribute" },
      ],
      agentText: [
        { anchor: "clause.md#adverbs-h", says: "adverb (how, when or where the action happens) = `/h/`, anywhere in the sentence; moving it changes nothing (`zodozel hadurom vowurol.` = `zodozel vowurol hadurom.`).", name: "adverb-how-when" },
        { anchor: "clause.md#adverbs-h", says: "Several may sit together (`hadurom halozum` = hastily and quietly).", name: "several-may-sit" },
        { anchor: "clause.md#stance-th", says: "stance word = `/th/`: how the speaker stands toward the whole claim (how sure, how known, why it holds, only imagined); place it as freely as `/h/`." },
        { anchor: "clause.md#which-covers-which", says: "With two such words, the earlier covers the later: it is about the later word and the claim together, so swapping them changes the meaning (`thewemum thevemem …` = the doubt worries you; `thevemem thewemum …` = the walking would worry you).", name: "with-two-such" },
        { anchor: "clause.md#which-covers-which", says: "A name brings nobody new in, so it takes no part (`zazozon thevemem vowurol.` = `thevemem zazozon vowurol.`).", name: "name-brings-nobody" },
        { anchor: "clause.md#which-covers-which", says: "With one such word, its place changes nothing.", name: "with-one-such" },
        { anchor: "clause.md#which-covers-which", says: "Ordinary `/h/` adverbs never take part.", name: "ordinary-adverbs-never" },
        { anchor: "restrictors.md#again", says: "*again* = the fixed word `herugom`, an ordinary `/h/` adverb: it describes the action itself, takes no occasion words before it, and goes anywhere in the sentence (`zodozel herugom veruvol.`)." },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", says: "Placement follows attachment (clause.md#role-letters): `/w/` binds right (just before the kind word), `gul` is `/ɡ/` and binds left (right after the kind word), `hual` is a free `/h/` word (`zazozon hual godozel.` = `zazozon godozel hual.`).", name: "placement-follows-attachment" },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", says: "`gul` has operand reach (clause.md#which-covers-which), so `hual` covers it wherever it sits: `zazozon godozel gul hual.` = `zazozon hual godozel gul.` = never a dog, a second way to say `hal`.", name: "has-operand-reach" },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", says: "English can put all three before *a dog*; here the `/w/` word goes before the kind word, `gul` right after it, `hual` on either side.", name: "english-can-put" },
        { anchor: "list-structure.md#a-word-for-the-whole-list", says: "Any other `/h/` after a join = an ordinary adverb on the verb (`zazozon zalazun zal hahunom vowurol.`)." },
        { anchor: "longer-chains.md#complex-chaining", says: "A verb takes several `/h/` or `/th/` units: a plain word = one unit; a host + its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (+ any `/w/` before the host) = one unit." },
        { anchor: "tone-marks.md#speech-manner", says: "Like any stance word it may sit anywhere in the sentence; the start is usual (`thagebem zazozon vowurol.` = `zazozon thagebem vowurol.`)." },
        { anchor: "word-reach.md#earlier-covers-later", saidBy: "slot.newMember (src/grammar/joins/clauses.ts)" },
        { anchor: "word-reach.md#earlier-covers-later", says: "**none**: an ordinary adverb (how, when, where), a name, an *operand* word." },
        { anchor: "word-reach.md#doubling", says: "**nest**: the earlier covers the later, as in text order: stance words, intentions, binders (`thevemem thomam zazozon vowurol.` = the doubt covers the maybe)." },
      ],
      accept: [
        { text: "thevemem thomam zazozon vowurol.", teach: true },
        { text: "zodozel hadurom vowurol.", teach: true },
        { text: "zodozel vowurol hadurom.", teach: true },
        "zodozel hadurom halozum vowurol.",
        "zazozon honuhothel blohel vowurol.",
        "zazozon vowurol honuhothel blohel.",
        // A `/th/` stance word stands as freely (clause.md#stance-th); two of them, the earlier covers the later, and
        // with a name and no other such word its place changes nothing (clause.md#which-covers-which).
        { text: "thevemem zodozel vowurol.", teach: true },
        "zodozel vowurol thevemem.",
        { text: "thewemum thevemem zodozel vowurol.", teach: true },
        { text: "thevemem thewemum zodozel vowurol.", teach: true },
        { text: "zazozon thevemem vowurol.", teach: true },
        { text: "thevemem zazozon vowurol.", teach: true },
        { text: "zodozel herugom veruvol.", teach: true },
        // A host and its `bl-` word count as one unit beside a plain `/h/` word (longer-chains.md#complex-chaining).
        { text: "zazozon hadurom hewem blodozel vowurol.", teach: true },
        // `hual` on either side of the kind word, and over `gul` wherever it sits (label-reach.md#how-firmly-a-kind-holds).
        { text: "zazozon godozel hual.", teach: true },
        { text: "zazozon hual godozel.", teach: true },
        { text: "zazozon godozel gul hual.", teach: true },
        { text: "zazozon hual godozel gul.", teach: true },
        // A speech-manner stance word, usually first (tone-marks.md#speech-manner).
        { text: "thagebem zazozon vowurol.", teach: true },
        { text: "zazozon thagebem vowurol.", teach: true },
        // An `/h/` word after a join is an adverb on the verb (list-structure.md#a-word-for-the-whole-list).
        { text: "zazozon zalazun zal hahunom vowurol.", teach: true },
      ],
      reject: [],
      same: [
        ["zodozel hadurom vowurol.", "zodozel vowurol hadurom."],
        ["zazozon thevemem vowurol.", "thevemem zazozon vowurol."],
        ["hadurom thevemem zazozon vowurol.", "thevemem hadurom zazozon vowurol."],
        ["zazozon hual godozel.", "zazozon godozel hual."],
        ["zazozon godozel gul hual.", "zazozon hual godozel gul."],
        ["zazozon godozel gul hual.", "zazozon godozel hal."],
        ["thagebem zazozon vowurol.", "zazozon thagebem vowurol."],
      ],
      differ: [["thewemum thevemem zodozel vowurol.", "thevemem thewemum zodozel vowurol."], ["thevemem thomam zazozon vowurol.", "thomam thevemem zazozon vowurol."]],
      reader: { says: [
        { anchor: "clause.md#stance-th", says: "`/th/` = what is in a mind; with nothing else marked, the speaker's mind, now, as they speak." },
        { anchor: "clause.md#which-covers-which", says: "a `/th/` stance word is about the whole claim, as are some words taught later (*always*, *I plan*).", name: "stance-word-is" },
      ] },
    },
    {
      id: "sentence.adverbCoordPart.hUnitRule",
      shape: "placement",
      summary: "adverb or stance word",
      placement: { scope: "clause", positions: [{ name: "adverb", slot: { roles: ["adverb", "stance"] }, min: 1, max: 1 }] },
      reads: { class: "detail:adverb", classKey: "unit:adverb" },
      status: "allowed",
      cite: [{ anchor: "clause.md#adverbs-h", quote: "It describes the action whichever word it's next to, so you can put it anywhere in the sentence." }],
      accept: [{ text: "zodozel hadurom vowurol.", teach: true }, "zodozel welazem hadurom vowurol."],
      reject: [],
    },
    {
      id: "sentence.hUnitRule.H",
      shape: "placement",
      summary: "/h/ or /th/ word",
      placement: { scope: "clause", positions: [{ name: "adverb", slot: { roles: ["adverb", "stance"] }, min: 1, max: 1 }] },
      // The words with no row of their own: an attitude (any root on `/th/`) or a number word has no job for a `/b/`, and an
      // ordinary `/h/` word's `/b/` is its landmark.
      hosted: [
        { when: { roles: ["stance"] }, jobs: [] },
        // `hewer`, the resume of `hewem` *like*, already holds the thing `hewem` took (resume-sense.md#how-english-approximates-r).
        { when: { roles: ["adverb"], endings: ["resume"], roots: ["ewe"] }, jobs: [], anchor: "resume-sense.md#how-english-approximates-r" },
        { when: { roles: ["adverb"] }, jobs: ["landmark"] },
      ],
      reads: { class: "detail:adverb", classKey: "unit:adverb" },
      // The realizer writes a plain `/h/` word by its read gloss, an `/h/` name as the name (`plainWord`, src/realize/terms.ts).
      prefer: { realize: "plainWord" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adverbs-h", quote: "Mark it with `/h/`." },
        { anchor: "clause.md#adverbs-h", quote: "Use `/h/` when the word says how the action happens." },
        { anchor: "clause.md#stance-th", quote: "So where English says *I doubt*, use `/th/`, and where it says *doubtfully*, use `/h/`." },
        { anchor: "tone-marks.md#speech-manner", quote: "**Compare with:** the stance word describes your way of saying the claim, not the action. `/h/` on the same root (`hagebem`) would describe how the action itself is done." },
        { anchor: "feelings.md#speaker-attitude", quote: "In Ageben, put the content root for that feeling on `/th/` with `-m`." },
      ],
      agentText: [
        { anchor: "clause.md#adverbs-h", says: "Same root in `/ɡ/` describes the noun instead (`zodozel gadurom` = a hasty dog)." },
        { anchor: "clause.md#stance-th", says: "Same root in `/h/` describes the action instead (`zodozel hevemem vowurol.` = a dog walks doubtfully)." },
        { anchor: "feelings.md#speaker-attitude", says: "speaker attitude = a feeling's content root on `/th/` with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: how the speaker feels about the whole claim.", name: "speaker-attitude-feeling" },
        { anchor: "feelings.md#speaker-attitude", says: "`theguyom` hopefully (you want it, still open), `thevemem` I doubt (you don't think so, still open), `tholezem` luckily (went well by chance), `thewemum` worryingly, `thonumum` infuriatingly; any feeling root works, the plain labels' roots too (`thodebem`).", name: "hopefully-you-want" },
        { anchor: "feelings.md#speaker-attitude", says: "Never the subject's feeling: the subject's manner → `/h/` (`zazozon theguyom vowurol.` vs `zazozon heguyom vowurol.`).", name: "never-subject-s" },
        { anchor: "tone-marks.md#speech-manner", says: "speech manner = a stance word (`/th/`) built on an ordinary root, saying in words how you are speaking: `thagebem` to be clear / to put it plainly (root *clarity*), `thavewom` frankly / honestly / to tell the truth (root *revelation*).", name: "speech-manner-stance" },
        { anchor: "tone-marks.md#speech-manner", says: "`/th/` = your way of saying the claim, not the action; `/h/` on the same root = how the action itself is done: `thagebem zazozon vowurol.` = To be clear, Azozon walks vs `zazozon vowurol hagebem.` = Azozon walks clearly.", name: "your-way-of" },
      ],
      accept: [
        { text: "zodozel hadurom vowurol.", teach: true },
        "zazozon thevemem vowurol.",
        "zazozon huronon vowurol.",
        { text: "zodozel hevemem vowurol.", teach: true },
        { text: "thagebem zazozon vowurol.", teach: true },
        { text: "zazozon vowurol hagebem.", teach: true },
        // A speaker attitude: a feeling root on `/th/` (feelings.md#speaker-attitude).
        { text: "zazozon theguyom vowurol.", teach: true },
        { text: "zazozon tholezem vowurol.", teach: true },
        { text: "zazozon thewemum vowurol.", teach: true },
        { text: "zazozon thonumum vowurol.", teach: true },
        "zazozon thodebem vowurol.",
        { text: "zazozon heguyom vowurol.", teach: true },
      ],
      reject: [],
      differ: [
        ["zodozel hadurom vowurol.", "zodozel gadurom vowurol."],
        ["zodozel hevemem vowurol.", "zodozel thevemem vowurol."],
        ["thagebem zazozon vowurol.", "zazozon vowurol hagebem."],
        ["zazozon theguyom vowurol.", "zazozon heguyom vowurol."],
      ],
    },

    // ---- `gl-`: an adjective before its noun (left-bound-adjectives.md) ----
    // The lean `l` has no slot field (`LexWord.gl`, token `GGl`): the slot names the letter only (run-state R3, Fields).
    {
      id: "word.gl",
      shape: "word",
      summary: "gl- left-bound adjective",
      slots: [{ roles: ["adjective"] }],
      // It reads as the `/ɡ/` word after the noun (`same`), so its key's class is taught where that one is.
      reads: { class: "detail:adjective", classKey: "slot:adj", classAnchor: "clause.md#adjectives-ɡ" },
      status: "allowed",
      cite: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "You can do that in Ageben too: add `l` as the second letter (`/ɡ/` + `l` + root + ending), and the adjective describes the *next* noun instead of the one before it." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "The extra `l` only moves the adjective, so the phrase below means the same as `zodozel gonumul`." },
        { anchor: "spans-as-words.md#gl-spans", quote: "It can also come before its noun, the way a [`gl-` adjective](/left-bound-adjectives#left-bound-adjectives) does: write **`gl`** before the bracket." },
        { anchor: "singability.md#word-shapes-that-are-easy-to-sing", quote: "`gl-` | Left-hanging" },
      ],
      agentText: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective = `/ɡ/` + `l`{data-form=form.wordMark.hosted} + root + ending; it describes the next noun, not the one before, and means the same as the plain `/ɡ/` word after the noun (`glonumul zodozel` = `zodozel gonumul` = an angry dog).", name: "adjective-root-ending" },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", saidBy: "sentence.npPackage.adjectivePackage" },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "Several `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} words can stand before one noun, each describing it (`glonumul glelazem zodozel` = `zodozel gonumul gelazem`).", name: "several-words-can" },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "Between two nouns the `l`{data-form=form.wordMark.hosted} decides which noun is described: `zodozel gonumul dogozel vayebel.` = an angry dog sees a cat; `zodozel glonumul dogozel vayebel.` = a dog sees an angry cat.", name: "between-two-nouns" },
        { anchor: "spans-as-words.md#gl-spans", says: "a span on `/ɡ/` can come before its noun, the way a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective does: write `gl`{data-form=form.roleLetter.adjective+form.wordMark.hosted} before the bracket.", name: "span-on-can" },
        { anchor: "spans-as-words.md#gl-spans", says: "Works for a loan adjective, a cite and a noun aside.", name: "works-for-loan" },
        { anchor: "spans-as-words.md#gl-spans", says: "Aside before the noun keeps the spot after the noun free for a plain adjective that picks out which one: `gl(gerulol) zodozel gamezem vowurol.` = the small dog (it is red) walks.", name: "aside-before-noun" },
        { anchor: "singability.md#word-shapes-that-are-easy-to-sing", says: "Word-start clusters: `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} (`glonumul zodozel`), `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, role letter + `r`{data-form=none} (number word: `zragel`), role letter + `w`{data-form=form.wordMark.roleMarker} (`zwan`); word-end and mid-word ones → the phonotactics word-edge table." },
        { anchor: "spans-as-words.md#gl-spans", says: "Not the mention marker: that is a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word before a span (`glegol z[odoze]`), not `gl`{data-form=form.roleLetter.adjective+form.wordMark.hosted} on the span itself.", name: "near-miss" },
      ],
      accept: [
        { text: "glonumul zodozel vowurol.", teach: true },
        { text: "glonumul zodozel gelazem vowurol.", teach: true },
        { text: "zodozel glonumul dogozel vayebel.", teach: true },
        "welazem glonumul zodozel vowurol.",
        { text: "glonumul glelazem zodozel vowurol.", teach: true },
        { text: "gl<rouge> zodozel vowurol.", teach: true },
        "gl[odoze] zodozel vowurol.",
        { text: "gl(gerulol) zodozel gamezem vowurol.", teach: true },
        { text: "glonumul zodozel", teach: true },
      ],
      reject: [],
      same: [["glonumul zodozel vowurol.", "zodozel gonumul vowurol."], ["glonumul glelazem zodozel vowurol.", "zodozel gonumul gelazem vowurol."]],
      differ: [["zodozel glonumul dogozel vayebel.", "zodozel gonumul dogozel vayebel."]],
    },
    // A `gl-` adjective before a call; a reaction's is `sentence.reaction.glAdj` (src/grammar/speech/more-turns.ts).
    {
      id: "sentence.turnWord.glAdj",
      shape: "placement",
      summary: "gl- adjective before a call",
      taughtAt: "left-bound-adjectives.md#left-bound-adjectives",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "adjectives", slot: { roles: ["adjective"] }, min: 1 },
          { name: "call", slot: { roles: ["act"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "The call can be the whole turn or come before a clause." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "That noun can also be a [call](speech-moves.md#vocative), the word you address someone with:" },
      ],
      agentText: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "The noun may be a call (`glonumul yalazun.`)." },
      ],
      noTeaching: {
        "speech-moves.md#vocative": "speech-moves.md#vocative states where a call goes before gl- adjectives are taught; a gl- adjective before a call is taught at left-bound-adjectives.md#left-bound-adjectives, which shows its witness.",
      },
      accept: [{ text: "glonumul yalazun.", teach: true }, "glonumul yalazun. zazozon vowurol.", "glonumul glelazem yalon."],
      reject: [],
    },
    // A plain `/ɡ/` that opens a clause with a verb: the clause's first predicate, noun or verb unit (past stance words,
    // hooks, linkers, spans, islands and coordinations) is an unhosted predicate, and a `vp` unit follows somewhere later.
    {
      id: "predicateBeforeNoun",
      shape: "placement",
      rejection: "predicateBeforeNoun",
      at: ["clauseStart"],
      slots: [{ unit: ["predicate"], hosts: false }],
      atOnly: {
        clauseStart: {
          skip: [{ unit: ["adverb", "hook", "linker", "writingSpan", "island", "clauseCoord", "adjectiveCoord"] }],
          when: { side: "after", need: "required", adjacent: false, slot: { unit: ["vp"] } },
        },
      },
      status: "open",
      note: "A plain `/ɡ/` ahead of every noun in a clause with a verb: a plain `/ɡ/` describes the noun before it, and the `gl-` word puts an adjective first.",
      advice: "To put the adjective first, use `gl-` (`glonumul zodozel vowurol.`).",
      message: "a plain /ɡ/ word describes the noun before it, so with no noun before it has no reading; to put the adjective first, use gl- (`glonumul zodozel`)",
      cite: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "A plain `/ɡ/` word describes the noun before it, so in a sentence with a verb it can't come before every noun: `gonumul` can't start `zodozel vowurol.` To put the adjective first, add the `l`:" },
        { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." },
      ],
      agentText: [
        { anchor: "clause.md#role-letters", saidBy: "wNoHost#describers-noun-right" },
        { anchor: "clause.md#role-letters", saidBy: "wNoHost#attach-column-head" },
        { anchor: "clause.md#role-letters", saidBy: "wNoHost#binder-with-no" },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "Near miss: in a sentence with a verb, a plain `/ɡ/` word before every noun has no reading; put the adjective first with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} (`glonumul zodozel vowurol.`).", name: "near-miss-in" },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "Attachment (clause.md#role-letters): plain `/ɡ/` binds left, `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} binds right, to the next noun; its `l`{data-form=form.wordMark.hosted} = bound by position, like `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}'s but toward the next word.", name: "attachment-clause-md" },
      ],
      accept: [{ text: "glonumul zodozel vowurol.", teach: true }, "gonumul zodozel."],
      reject: ["gonumul zodozel vowurol.", "yel gonumul zodozel vowurol.", "thomam gonumul zodozel vowurol."],
    },
    // A `gl-` word with no noun after it. Raised after the parse fails (`diagnoseParseError`, enforce.ts): from where it
    // stopped, forward past hosted `bl-`, amounts, joins, `/w/` and plain `/ɡ/` to a head in `LEAN_HEADS`. The parsed
    // tree's check `enforceGlLeans` is gone: a `gl-` word reaches a tree only where the grammar takes it.
    {
      id: "glNoNoun",
      shape: "predicate",
      rejection: "glNoNoun",
      predicate: "diagnoseParseError",
      slots: [{ roles: ["adjective"] }],
      status: "open",
      note: "A `gl-` adjective with no noun after it: it describes the next noun, and there is none.",
      advice: "An adjective on the noun before it is a plain `/ɡ/` word (`zodozel gonumul`).",
      message: "a gl- adjective describes the next noun, so a noun must follow it (`globulol zodozel`); with no noun after it, use a plain /ɡ/ word",
      cite: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "A noun must come after a `gl-` word." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "With no noun after it, write a plain `/ɡ/` adjective after the noun instead (`zodozel gonumul`)." },
        { anchor: "spans-as-words.md#gl-spans", quote: "It then describes the next noun, so a noun must follow it." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "A `/w/` word still goes immediately before it (`welazem glonumul zodozel`, *a very angry dog*), and a `bl-` word that completes the adjective still follows it." },
      ],
      agentText: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", saidBy: "predicateBeforeNoun#attachment-clause-md" },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", saidBy: "wNoHost" },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", says: "A noun must follow: with none, use a plain `/ɡ/` word after the noun." },
        { anchor: "spans-as-words.md#gl-spans", says: "It describes the next noun, so a noun must follow it." },
      ],
      accept: ["glonumul yodozel.", "glorel blazozon zagayul gorel blebayol", { text: "glonumul zodozel vowurol.", teach: true }, "glewem blazozon zodozel vowurol."],
      reject: ["zazozon globulol.", "zazozon dedavol globulol vayebel.", "zodozel glonumul.", "zodozel gl<rouge>.", "zazozon vowurol gl<rouge>.", { text: "glewem zodozel blazozon vowurol.", rejection: "blNoHost" }],
    },

    // ---- adjectives on a host's `bl-` noun (longer-chains.md): package-rules.ts `adjectivePackageRule`, modifier-rules.ts
    // `trailingAdjRun` ----
    {
      id: "sentence.adjectivePackage.adjectivePackage",
      shape: "placement",
      summary: "adjective on the landmark after a /ɡ/ host",
      taughtAt: "longer-chains.md#complex-chaining",
      at: ["hosted"],
      slots: [{ roles: ["adjective"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { roles: ["adjective"] }, min: 1, max: 1 },
          { name: "landmark", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { roles: ["adjective"] }, min: 1 },
        ],
      },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes: for *an angry dog*, say the dog first and *angry* after it." },
        { anchor: "longer-chains.md#complex-chaining", quote: "A plain adjective after the pair describes the extra noun, the one on `bl-`." },
        { anchor: "longer-chains.md#complex-chaining", quote: "In this phrase the second `gorel` is about Azozon, and the guard has only the first one:" },
      ],
      agentText: [
        { anchor: "longer-chains.md#complex-chaining", says: "A plain adjective after the unit describes the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun (`zagayul gorel blazozon guzemel` = a guard who is the same person as sleepy Azozon); before the unit it describes the first noun (`zagayul guzemel gorel blazozon`).", name: "plain-adjective-after" },
        { anchor: "longer-chains.md#complex-chaining", says: "A second relation word after the unit attaches to the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun → no two relation words after one noun: put one before the noun with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}, its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word still after it (`glorel blazozon zagayul gorel blebayol`), or use another sentence.", name: "second-relation-word" },
      ],
      noTeaching: {
        "clause.md#adjectives-ɡ": "clause.md cites only the general /ɡ/ placement; an adjective on the bl- noun after a /ɡ/ host needs a hosted bl- word, taught at longer-chains.md#complex-chaining, so no example at clause.md#adjectives-ɡ can show it.",
      },
      accept: [{ text: "zagayul gorel blazozon guzemel", teach: true }, { text: "zagayul gorel blazozon gorel blebayol", teach: true }],
      reject: [],
      differ: [["zagayul gorel blazozon guzemel", "zagayul guzemel gorel blazozon"]],
    },
    {
      id: "sentence.hUnitRule.adjectivePackage",
      shape: "placement",
      summary: "adjective on the landmark after an /h/ host",
      taughtAt: "longer-chains.md#complex-chaining",
      at: ["hosted"],
      slots: [{ roles: ["adverb", "stance"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { roles: ["adverb", "stance"] }, min: 1, max: 1 },
          { name: "landmark", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { roles: ["adjective"] }, min: 1 },
        ],
      },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes: for *an angry dog*, say the dog first and *angry* after it." },
        { anchor: "longer-chains.md#complex-chaining", quote: "The same holds after an `/h/` or `/th/` host: an adjective after its `/b/` describes that extra noun." },
        { anchor: "stance-bars.md#who-sets-the-bar", quote: "An adjective after that `/b/` describes it, as after any [host](/longer-chains#complex-chaining), so it narrows the population." },
      ],
      agentText: [
        { anchor: "longer-chains.md#complex-chaining", says: "Same after an `/h/` or `/th/` host (`zazozon vezuvel hewem blodozel gadamul.` = sleeps like a tired dog); a label or rank on the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun likewise (`zazozon vowurol herom blovuvam g_1962.` = during the year 1962; `zazozon vowurol herom blamalom grogel.` = during March)." },
        { anchor: "stance-bars.md#who-sets-the-bar", says: "An adjective after that `/b/` describes it and narrows the population (`zazozon thubom blwozeluyolx guzemel zol gozuyel.`)." },
      ],
      noTeaching: {
        "clause.md#adjectives-ɡ": "clause.md cites only the general /ɡ/ placement; an adjective on the bl- noun after an /h/ host needs a hosted bl- word, taught at longer-chains.md#complex-chaining, so no example at clause.md#adjectives-ɡ can show it.",
      },
      accept: [
        { text: "zazozon vezuvel hewem blodozel gadamul.", teach: true },
        { text: "zazozon vowurol thezem blozulul gelazem.", teach: true },
        // A label or a rank on the `bl-` noun stands in the same spot.
        { text: "zazozon vowurol herom blovuvam g_1962.", teach: true },
        { text: "zazozon vowurol herom blamalom grogel.", teach: true },
        { text: "zazozon thubom blwozeluyolx guzemel zol gozuyel.", teach: true },
      ],
      reject: [],
    },
  ],
  prose: {
    judged: ["left-bound-adjectives.md", "very-and-slightly.md", "longer-chains.md"],
    noise: [
      { anchor: "very-and-slightly.md#very-and-slightly", quote: "One fixed word in `/h/` grades the action itself, saying it happened only to some degree, not fully.", why: "the meaning of `haburom`; no form is ruled out" },
      { anchor: "very-and-slightly.md#grading-a-quality", quote: "With no degree word, the adjective says the quality holds and leaves how strongly unstated, as English *angry* does.", why: "what a bare adjective claims; no form is ruled out" },
      { anchor: "very-and-slightly.md#grading-a-quality", quote: "In *a dog about as big as a house*, which a later page teaches with likeness, the adjective names the scale and claims only the match: it doesn't say the dog is big.", why: "a likeness reading, taught on a later page; no form is ruled out" },
      { anchor: "very-and-slightly.md#grading-the-action", quote: "It takes `/h/`, the letter for adverbs, because it grades the verb itself: it says the action happened only to some degree, not fully.", why: "the meaning of `haburom`; no form is ruled out" },
      { anchor: "very-and-slightly.md#beginner-what-changes", quote: "The first pours the wine once more; the second only sort of pours it, a hedged pour.", why: "a practice answer's meaning; no form is ruled out" },
      { anchor: "very-and-slightly.md#beginner-english-to-ageben", quote: "*Ahelan never drinks the wine at all.*", why: "a practice prompt; no form is ruled out" },
      { anchor: "very-and-slightly.md#beginner-english-to-ageben", quote: "z-Ahelan | d-wine | v-drink | [w-completely | h-never]", why: "a practice gloss; no form is ruled out" },
      { anchor: "longer-chains.md#complex-chaining", quote: "The `bl-` noun after a hook is a landmark (*in* / *at* / *for* it), and the hook has no role letter, so it is not one of the verb's `/h/` units.", why: "a pointer to the hooks page; the landmark rule is `hookPlainLandmark` of `hooks.md#extra-noun` (`zazozon vowurol al blohahal.`)" },
    ],
    pending: [],
  },
  claims: [
    { cite: { anchor: "very-and-slightly.md#grading-the-action", quote: "Like any adverb, `haburom` may stand anywhere in the sentence: `zazozon vowurol haburom.` means the same as `zazozon haburom vowurol.`" }, given: "zazozon vowurol ….", follows: "zazozon … vowurol.", fill: [{ group: "adverb" }, { roles: ["adverb"], root: "aburo", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "very-and-slightly.md#grading-the-action", quote: "Like any adverb, `haburom` may stand anywhere in the sentence: `zazozon vowurol haburom.` means the same as `zazozon haburom vowurol.`" }, given: "zazozon … vowurol.", follows: "zazozon vowurol ….", fill: [{ group: "adverb" }, { roles: ["adverb"], root: "aburo", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "very-and-slightly.md#grading-the-action", quote: "Like any adverb, `haburom` may stand anywhere in the sentence: `zazozon vowurol haburom.` means the same as `zazozon haburom vowurol.`" }, given: "zazozon vowurol ….", follows: "… zazozon vowurol.", fill: [{ group: "adverb" }, { roles: ["adverb"], root: "aburo", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "spans-as-words.md#gl-spans", quote: "A span on `/ɡ/` follows its noun, like any adjective." }, works: "… g<rouge> vowurol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans-as-words.md#gl-spans", quote: "A span on `/ɡ/` follows its noun, like any adjective." }, works: "zodozel g[…] vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#gl-spans", quote: "A span on `/ɡ/` follows its noun, like any adjective." }, works: "zodozel … vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "spans-as-words.md#gl-spans", quote: "A span on `/ɡ/` follows its noun, like any adjective." }, works: "zodozel g(…) vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#gl-spans", quote: "A cite goes before the noun the same way, and so does a noun aside (`gl(…)`)." }, works: "gl[azozon] … vowurol.", fill: [{ group: "noun", as: "subject" }] },
    { cite: { anchor: "spans-as-words.md#gl-spans", quote: "A cite goes before the noun the same way, and so does a noun aside (`gl(…)`)." }, works: "gl[…] zodozel vowurol.", fill: [{ group: "noun", as: "bare" }] },
    { cite: { anchor: "spans-as-words.md#gl-spans", quote: "A cite goes before the noun the same way, and so does a noun aside (`gl(…)`)." }, works: "gl(…) zodozel gamezem vowurol.", fill: [{ group: "adjective", as: "adjective" }] },
  ],
  summaries: {
    texts: [
      { anchor: "very-and-slightly.md#grading-a-quality", says: "Six fixed words.", name: "six-fixed-words", kind: "noise", about: "remark", why: "counts the degree words the table lists; they are lexicon roots, and it rules out no form" },
      { anchor: "very-and-slightly.md#grading-the-action", says: "The one fixed word for this.", name: "one-fixed-word", kind: "noise", about: "remark", why: "says `haburom` is the only word the page gives for this job; it rules out no form" },
    ],
    order: [
      { anchor: "left-bound-adjectives.md#left-bound-adjectives", order: ["word.gl#adjective-root-ending", "sentence.npPackage.adjectivePackage", "word.gl#several-words-can", "word.gl#between-two-nouns", "predicateBeforeNoun#near-miss-in", "predicateBeforeNoun#attachment-clause-md", "wNoHost", "glNoNoun", "sentence.turnWord.glAdj", "reserved.blNoHost (src/grammar/clause/core.ts)"] },
      { anchor: "very-and-slightly.md#grading-a-quality", order: ["sentence.adjectivePackage.W#degree-word-right", "noise#six-fixed-words", "reader sentence.adjectivePackage.W#four-weakest-to", "choose sentence.adjectivePackage.W#no-degree-word", "sentence.adjectivePackage.W#degree-word-keeps", "sentence.adjectivePackage.W#before-adjective-how", "restrictor.degree (src/grammar/restrictors/core.ts)"] },
      { anchor: "very-and-slightly.md#grading-the-action", order: ["reader sentence.hUnitRule.W#kind-of-sort", "noise#one-fixed-word", "wNoHost", "choose sentence.hUnitRule.W#english-kind-of"] },
      { anchor: "longer-chains.md#complex-chaining", order: ["sentence.adjectivePackage.W", "overlay.because.stance#hedge-on-link (src/grammar/dependents/hinges.ts)", "sentence.adjectivePackage.adjectivePackage#plain-adjective-after", "sentence.hUnitRule.adjectivePackage", "sentence.adjectivePackage.adjectivePackage#second-relation-word", "sentence.unit.adverbCoord", "hookPlainLandmark (src/grammar/hooks/core.ts)"] },
    ],
  },
} satisfies GrammarFile;
