<!-- retie: skip -->
# Cool Features Posts

This document contains a record of features that have been posted to the r/conlangs Cool Features You've Added thread. It does not necessarily describe the current state of the language as these are produced over time and the language could have changed in the meantime. 

Use this document to see what has already been posted and as styling examples for new posts. Before drafting, read the [style guide](#style-guide) at the end.

The sections run in this order: Ideas for future posts, Recent posts, Older posts (summaries), Style guide. Add a new post as the first `###` under Recent posts. Only the five most recent posts are kept in full. When adding a post, move the oldest full post to the top of [cool-features-archive.md](cool-features-archive.md), and add its summary as the first bullet under Older posts. The Style guide stays last; never append posts or summaries after it.

**Agents never commit this file.** Leave your changes to it uncommitted for the author to review and commit.

## Ideas for future posts

Not yet posted. Read the owning grammar page before drafting.

* **Mirative** (`mirative.md`): marks "this surprised me" as the speaker's reaction, not a claim about the world. Pairs with the *may* and future-evidentiality posts.
* **Already / still / not yet / no longer** (`already-still-yet.md`): expectation-aware aspect words that encode what you expected, not just timing.
* **Residue and former** (`residue-and-former.md`): marks what is left over from an earlier state.
* **Ability and incapability, try and fallback** (`can-and-cant.md`, `try.md`): "can't" and "won't" can't blur together. Follow-up to Revamped Intentions.
* **Rhetorical questions and quizzes** (`more-turn-words.md`): a question that doesn't ask for information is marked as such.
* **Firm and soft** (`firm-soft.md`): commands, requests and statements softened or hardened by a grammatical marker.
* **Wizard sandbox game** (`wizard-game.md`): a game whose content is written as morph gloss. About the project, not one feature.
* **Cheat sheets and the English helper**: tooling that makes the language easier to learn.

## Recent posts

### Documentation Self-Verification

Not a feature of the language itself but its development tooling. I've been making a lot of changes to my language and a lot of the features are deeply interconnected so it's easy for a change in one feature to invalidate something said in a barely related feature.

To catch these kinds of mistakes, I've decided to make certain statements backed by logical constraints that are automatically checked. That way bugs in either the docs or the parser are caught as soon as they are made.

For example, Ageben lets you set a grammatical topic ("Now, about the dog:") by putting `x-` on a noun. The docs say that a topic takes the same adjectives as any other noun. That sentence in the docs is backed by this constraint (simplified):

    docs say:        "A topic word takes the same adjectives as any noun"
    if this works:   zodozel ___ vezuvel.         (A ___ dog sleeps.)
    so must this:    xodozel ___ zalen vezuvel.   (Now, about a ___ dog: it sleeps.)
    fill ___ with:   any adjective

The checker tries different kinds of adjectives in the blank, and any that works on a normal noun must also work on a topic. This check actually revealed a bug - my parser didn't allow adjectives on topics at all even though it's supposed to. 

The constraint checking isn't visible in the learner-facing docs, but you can check out the language at: https://clarityconlang.com/grammar and join /r/claritylanguage for updates.

### Enough/Too Are Measured Against a Need

Ageben has no standalone word for "enough" or "too". In English, "the tea is too hot" sounds like a fact about the tea, but it's really your judgment about it with respect to your need/purpose. So in Ageben you compare the amount against that need instead.

The needs are the Sake words: nine psychological payoffs (autonomy, competence, understanding, purpose, relatedness, beneficence, pleasure, physical, or unspecified). You put a sake word where English would put "than…", then say whether the amount is equal to what that sake needs (enough), more than it (too much), or less (not enough).

> `zedudal thodethar zoel gohamul.`
>
> [z-tea | th-pleasure-met-immediate | z-equal-rank | g-hot]
>
> "The tea is hot enough to enjoy." (just right to sip)

> `zedudal thodethar zol gohamul.`
>
> [z-tea | th-pleasure-met-immediate | z-rank/more | g-hot]
>
> "The tea is too hot to enjoy." (give it a minute)

> `zedudal thobatham zol gohamul.`
>
> [z-tea | th-physical-met-for-a-while | z-rank/more | g-hot]
>
> "The tea is too hot to be safe." (it'll scald you)

This helps remind people that something is too much/little/enough relative to some need, rather than being a property of the object itself.

Full docs: https://clarityconlang.com/grammar/bars.html#sake-bars

### Mind Map Generator

Not a feature of the language itself but around its tooling. Ageben is syntactically and referentially unambiguous which allows tools to accurately map out sentences. As such, any passage can be rendered as a mind map.

The grammatical topic is at the root, each sentence gets a node under it, and under each sentence are who did what to whom. Anything deeper starts folded, so a long passage stays readable.

> `xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol uom thagom.`
>
> x-Azozon | z-TOPIC | d-Alazun | v-see . z-←Alazun | v-tell | b-TOPIC . z-TOPIC | v-run | [contrary-to | th-plan-itinerary]
>
> "Azozon sees Alazun. Alazun tells them. They run, which wasn't the plan."

(Azozon is a proper name derived from the word for swan, hence why the emoji is shown in the topic for easier scanning in a large map with many topics)

Note that in the English, "they" could be either person. Ageben pronouns point by role, so the code always knows who "they" is. This allows the map to always point to the correct referent.

Site: https://clarityconlang.com/grammar/inspect.html

### Tone Marks

Ageben adds punctuation that other languages don't to capture more distinctions and how the sentence should be conveyed:

* `!` strong feeling (louder)

* `?` unsure (pitch raised)

* `%` joking, not meant literally (light, smiling voice)

* `&` contrast: this one, not another (stressed and slowed)

* `;` warm, affectionate (soft)

Tone marks don't go at the end of a sentence, instead you place it before what it applies to. If it prefixes a word, then it applies to just that word. If it has a space after it, it covers the rest of the sentence. This fixes something that annoys me about English that you have to look to the end of the sentence to know how to pronounce the whole sentence.

> `? zazozon vowurol.`
>
> ? | z-Azozon | v-walk
>
> "Azozon walks, I think." (unsure about the whole sentence)

> `?zazozon vowurol.`
>
> ?z-Azozon | v-walk
>
> "Azozon, I think, walks." (unsure about just Azozon)

Note that ? doesn't necessarily indicate a question (there's a separate form for that).

Word order in Ageben doesn't add emphasis, so `&` is the only way to single out a word. It covers what English does with *It's a dog that Azozon saw*:

> `zazozon &dodozel vayebel.`
>
> z-Azozon | &d-dog | v-see
>
> "Azozon saw a *dog*." (a dog, not something else)

Doubling a mark makes it stronger, and you can mix them:

> `!! zalazun dodozel vayebel.`
>
> !! | z-Alazun | d-dog | v-see
>
> "Alazun saw a dog!!"

> `%;zalazun vowurol.`
>
> %;z-Alazun | v-walk
>
> "Good ol' Alazun walks." (teasing, but fond)

Full docs: https://clarityconlang.com/grammar/tone-marks.html

### Language Interpreter

Not a feature of the language itself but around its tooling. Ageben is syntactically unambiguous, which means that code can understand it much better than natural languages. Natural languages require LLMs (like ChatGPT) to process intelligently, which has downsides like cost and hallucinations. LLMs are required for these applications because natural language is so ambiguous that no set of coded rules can correctly account for all or even most cases of how language is used. The design of Ageben is such that LLMs aren't required to accomplish many of the applications we currently use LLMs for.

I don't have a decent demo yet but I've been building the interpretation engine that will allow some very cool applications down the road. Such as:

* **Mind map view**: turns a passage into a collapsible mind map of topics with items and how items relate to each other.

* **Structural search**: search a text using an Ageben sentence as the query, matching what was claimed instead of which words appear. A search for "the drug causes harm" won't also return "the drug doesn't cause harm" or "does it cause harm?".

* **Generic UI**: control applications by typing Ageben commands. Each participating app describes its own functions in Ageben and the interpreter executes those functions based on the Ageben you typed.

* **Text adventure**: a text adventure game where you just type Ageben to interact with the world. There's no AI: the parser and hand-written rules respond, and characters reply in Ageben generated from the state of the world.

* **Ageben agent**: an agent that carries out tasks from an Ageben prompt without a language model. Every belief, goal and plan it holds is an Ageben sentence stored in a knowledge base or derived from said knowledge. This means it can explain each step it takes, it asks when it doesn't know something, and the steps can be fixed and debugged in the code or knowledge base instead of adding "Don't make this mistake" into the system prompt and hoping it gets followed.

This will enable an exciting new direction for AI that hasn't been really explored! Albeit it will only be able to understand things written in Ageben.

### Thanks and Sorry Built From What Happened

Ageben has no set phrase for "thanks" or "sorry". Instead it builds it from the Sake words: nine psychological payoffs (autonomy, competence, understanding, purpose, relatedness, beneficence, pleasure, physical, or unspecified).

To thank someone, you say which of your sakes they met and whether it is a short term or long term benefit.

> `thuwathal.`
>
> th + uwa + tha + l
>
> th-competence-met-lasting
>
> "Thanks, that sets me up for the long run." (e.g. someone taught you a skill)

> `thobathar.`
>
> th + oba + tha + r
>
> th-physical-met-immediate
>
> "Thanks, that got me through." (e.g. someone handed you water mid-hike)

To apologize, you use the unmet form with how long the damage lasts, followed by whose sake was hurt.

> `thawethum blawan.`
>
> th + awe + thu + m | bl + awan
>
> th-relatedness-unmet-modifiable | bl-listener
>
> "I'm sorry; that hurt your sense of connection." (e.g. you forgot their birthday)

> `thunathur blawan.`
>
> th + una + thu + r | bl + awan
>
> th-autonomy-unmet-passing | bl-listener
>
> "My bad; that took the choice away from you." (e.g. you ordered for them)

You can't thank or apologize in Ageben without indicating which need was involved, and the other person hears exactly what their help (or your mistake) did. This helps foster compassion and understanding.

Full docs: https://clarityconlang.com/grammar/thanks-and-sorry.html

## Older posts (summaries)

Full text is in [cool-features-archive.md](cool-features-archive.md). Newest first.

* **Evidentials Required for Other People's Minds**: talking about what's in someone else's mind needs an evidential saying how you know (`theyomalazun` I gather it from clues, about Alazun); leaving it off makes the sentence first person, so the evidential is both required and meaningful. Targets "mind reading".

* **Finger Code**: a two-handed manual alphabet: the dominant hand counts the consonant's alphabet position (thumb adds five, hooked fingers past ten) while the other hand shows the vowel; digit names follow alphabet order (*ba* one, *do* two), for a word or two across a loud room or by tapping.

* **The last four letters of a stem carry distinct meanings**: in a VCVCVC stem the second vowel is size, the second consonant kind, the third vowel job, and the last consonant concrete / abstract / proper (`amahul` mountain, `amahum` challenge; `agebel` glasses, `ageben` the language's name).

* **Command vs Prohibition Redundancy via Word-Order**: each act word has its own word order (statement and prohibition verb last, question verb second, command verb first), so a misheard `yul` can never turn "don't eat it" into "eat it"; `yul yul` stresses the prohibition.
* **Labels Say How Far They Reach**: an infix before a label's ending marks how essential the trait is: `tha` this one occasion, `the` a pattern with exceptions, `tho` true in one relationship, `thu` a name only.
* **Collective Verbs and Adjectives Use Plural**: `-x` on a verb or adjective means the group does or has it collectively (`vezehelx` sing together, `garagamx` collectively heavy), independent of whether the noun is plural.
* **May Says If You're Finding Out**: stance `ovu` (*may*) takes an ending saying whether you'll find out (`-m` plain possibility, `-l` I'll find out, `-r` who knows).
* **Greetings and Goodbyes Set Conversation Length**: name greeting suffixes `-xan/-xen/-xon/-xun` set open-ended / brief / quick / passing; at departure the same forms say how soon you leave. The lower level wins.
* **Pronouns Point by Role**: pronouns point by role in a recent event (doer, one it happened to, extra party), with no gender or animacy; older referents resume the whole stem plus `-r`.
* **Single-Item and Standalone Conjunctions**: `zal`/`zol`/`zul` (and, or, not) on one or zero items mean *only X*, *nothing*, *the only choice*, *no*; `u` complements the set (`zual` everything).
* **Egocentric Directions Require Viewpoint**: no bare left/right; compass word + reference point (west-you = your left). Up arrow means ahead, double up arrow means up a level.
* **Span Markers**: cite, mention, opaque, aside; opening marks `~` paraphrase and `@` proper noun; closing marks `#` sic and `-` cut off; nestable, with a pronoun for a prior span.
* **Value Judgments Made Explicit (draft)**: neutral vocabulary with explicit value judgments. Unfinished.
* **Numeric Derivations**: number words with infinity and exponents give prefixes: infinitesimal, smallest ordinal, annihilate (0^inf), paradox (0^0), gazillion (1^inf).
* **Ranked Conjunctions**: items listed in priority order with fallbacks (*burger, else chicken, else hot dog*), with open and closed forms.
* **Mindfulness Noting**: attitude verbs (think, doubt, worry, fear) need a short noting marker, prompting a Noting-style check against rumination.
* **Required Denominator for Percentages**: percentages must state what they are a percentage of, curbing base-rate errors.
* **Attribution Causality (draft)**: verbs marked for internal (intended, with a sake) or external (caused, default) locus, so credit and blame become choices. Unfinished.
* **Emotions based on activation, locus, need**: feelings built from activation, locus, need and met/unmet, each implying what to do. Unfinished.
* **Criterion for Features**: a feature must help the language goals, address a common bias, be easy to use, avoid shame, and remind only where needed. Exhaustive Or is the model case.
* **Long Perspective Marker**: a one-syllable particle for the longer-term effect (safety, contentment, excitement) alongside the immediate one.
* **Modifiers Decline By Comparison**: adjectives and adverbs mark the basis of comparison (average, own typical, personal standard, social presentation, professional, everyone).
* **Revamped Intentions**: first-person actions carry a particle for the value sought, simplified to safety, contentment, excitement, unknown.
* **Negative Judgments Require Explicit Comparisons**: no word for *bad*; say *worse than...*.
* **Future Evidentiality**: future tense marks why you believe it: prediction, intention, potential, each graded.
* **Introducing Claritish**: modified English for journaling with letter codes and punctuation marking which value an event fulfilled or violated.
* **Grammatical Number uses actual numbers for precision**: a pre-noun particle (`ya-`, `ye-`, `yo-`) means at least, exactly, at most, with an optional number.
* **Habitual Tenses**: frequent, schedule and trigger tenses make you think about how a habit is set up.
* **Ambiguity Checking**: plan to test written and spoken unambiguity by generating many sentences and removing spaces.
* **Numbers use Scientific Notation**: numbers are spoken as digit groups with exponents, replacing metric prefixes (40e3 grams). Includes a pronunciation guide.
* **Built-in Number Mneumonics**: vocabulary is built so each three-digit number has a near-homophone word, aiding memory.
* **Brainstorming Reminders using Numbers (draft)**: *idea*, *problem*, *goal*, *solution* require a number suffix to encourage several. Unfinished.
* **First Person Emotional Intention**: the first-person subject is replaced by the need the action serves.
* **Intention Greeting and Gratitude Goodbyes**: a heart salute plus a stated intention on greeting; a stated gratitude on goodbye.
* **General Statement Justification**: general claims use a verb for the kind of generalization, with the subject giving the justification.
* **Generalization Counterexample Prompt**: *always* and *never* split into "none can exist" and "I can't think of any".
* **Discouraged Labeling**: no personality-judgment adjectives; describe the behavior instead.
* **Phonotactic Grammar Hints**: wrong part-of-speech use of a word (like a mental-state word as a verb) is deliberately awkward to pronounce.
* **Silver Lining Conjunction**: disliking something requires a conjunction that adds something good after it.
* **Need Fulfillment Intention**: an Intention part of speech states the need the speaker wants met.
* **Unstated Premises**: conclusions use a conjunction that forces the major premise to be stated.
* **Exhaustive Or**: *or* splits into exhaustive and inexhaustive, flagging false dichotomies.
* **Consider Other Side**: liking or disliking requires a balance conjunction with a like and a dislike slot.

## Style guide {#style-guide}

Posts are casual first-person Reddit comments for conlangers who have never seen Ageben. Every post under Recent posts was edited by hand, so treat them all as models.

### Voice

* **Write as the author.** Use first person, with opinions and plain enthusiasm: "This fixes something that annoys me about English", "some very cool applications", "This will enable an exciting new direction". A dry aside is welcome ("and hoping it gets followed").
* **Be honest about limits that matter.** Say what isn't done, or what the feature won't do when readers would otherwise assume it does more, casually: "I don't have a decent demo yet", "This isn't meant to be a proper sign language as it's probably too slow", "Albeit it will only be able to understand things written in Ageben", "I'm still iterating on the design for that". Don't list how it handles edge cases.
* **Use plain, conversational wording.** Write "doesn't add emphasis", not "carries no emphasis". Write "you can mix them", not "stacking two mixes them". Informal touches are fine: "Good ol' Alazun", "My bad".
* **State a consequence once, briefly.** After the point that explains something, say what it allows in one short sentence ("This allows the map to point to the referent."). Don't describe again what the example already shows.

### Opening

* **Open with the feature or with the bias it targets.** A mechanical feature opens with what Ageben does ("Ageben adds punctuation that other languages don't…", "Ageben has no set phrase for 'thanks' or 'sorry'"). A feature built against a cognitive distortion opens with that distortion in an everyday English example and its name in quotes ("In English it's easy to say things like 'He thinks I'm bad'… Psychologists call [it] 'mind reading'"). Don't open with a generic communication problem, such as texts losing tone.
* **Flag a post that isn't about grammar.** For a tooling post, say so in the first sentence: "Not a feature of the language itself but around its tooling."
* **Open a tooling post with what makes it possible.** After that line, name the property of Ageben the tool relies on ("Ageben is syntactically and referentially unambiguous which allows tools to accurately map out sentences."). Don't refer back to earlier posts, since readers haven't seen them, and don't walk through the interface (which page, which button).

### Content

* **Cover the core and stop.** Pick the two or three ideas that make the feature interesting. Leave out secondary rules (scopes inside quotes, overrides, edge cases), even when they're neat. The docs link covers the rest. A tooling post shows one idea: what the tool does and why Ageben makes it possible. Leave out the tool's other features.
* **Leave out internal terms.** Don't name forms or concepts the reader hasn't been shown, such as act words, `yel` or spans. If a contrast matters, say it in plain words: "there's a separate form for that". If the post needs an Ageben term, define it on first use with its members in parentheses: "the Sake words: nine psychological payoffs (autonomy, competence, …)". If a grammar term is also an everyday word (topic, subject, mood), write "grammatical topic" so it isn't read in its everyday sense.
* **Say what the reader would see, not how it works inside.** A mind map "of topics with items and how items relate to each other", not one "of who did what, under which condition". Give tools generic names ("Text adventure"), not project names ("Wizard adventure").
* **Start from what the reader expects.** For example: "Tone marks don't go at the end of a sentence, instead…".
* **Show why the feature can't be skipped, when that's true.** Evidentials: leaving the evidential off makes the sentence first person, so it's both required and meaningful.
* **Give concrete, everyday uses.** "communicating across a loud room ('get margarita')", "someone handed you water mid-hike". Make the uses specific and a little playful.
* **Give mnemonics when there are any.** Finger Code explains why the numbers are easy to remember (*ba* is one: first consonant, first vowel).
* **End on the payoff when there is one.** A psychology feature closes with one plain line on what it does for people ("This helps foster compassion and understanding."). A tooling post can close with excitement and a caveat. A purely mechanical post can end on its last point.

### Examples

* **Each example shows the claim just before it.** If the sentence says doubling makes a mark stronger, the example doubles a mark. Don't use a more exotic mix.
* **Use contrasting pairs.** Two examples per point that differ in one thing, such as `? zazozon` vs `?zazozon`, met vs unmet, or lasting vs immediate.
* **Put caveats and explanations after the example.** A short "Note that…" line, or a paragraph unpacking the gloss (as in Evidentials), goes after the example it qualifies, never before it.
* **Explain anything unexpected in an example.** If an example or a drawing shows something the post hasn't introduced (an emoji, a symbol, an odd spelling), add one parenthetical after it saying what it is and why it's there, as Mind Map Generator does for the swan emoji.
* **Translate naturally and add a scene.** The English is what a person would really say ("Thanks, that got me through."). Then add a parenthetical with the reading or a situation: "(unsure about the whole sentence)", "(e.g. you ordered for them)".

### Format

* **Title** is in Title Case and states the feature as a claim where it can: "Evidentials Required for Other People's Minds", "Thanks and Sorry Built From What Happened". A tooling post is titled with the tool's plain name instead: "Language Interpreter", "Mind Map Generator".
* **Bullets** have a blank line between items. A list of options or applications uses a bold label and a colon: `* **Structural search**: …`.
* **Each example** is a blockquote: the Ageben in backticks, then (for a word built from parts) a segmentation line `th + uwa + tha + l`, then the morph gloss line, then the quoted English. Separate the lines with empty `>` lines.
* **Last line** is a link on clarityconlang.com: `Full docs: <url>` for a grammar page, with the section anchor when the feature is one section of a page, or `Site: <url>` for a tool page.
