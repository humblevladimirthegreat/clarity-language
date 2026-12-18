<!-- retie: skip -->
# Cool Features Archive

Full text of older posts to the r/conlangs Cool Features You've Added thread, moved out of [cool-features.md](cool-features.md) to save context. Newest first. Spellings and details may be out of date.

### Evidentials Required for Other People's Minds

In English it's easy to say things like "He thinks I'm bad" even when they haven't told you. Psychologists call the habit of treating your guess about someone's thoughts as fact "mind reading", and it's one of the classic cognitive distortions.

In Ageben you can only talk about what's going on in someone else's mind by adding an evidential word. That means you can't report someone's view without also saying how you know about it.

> `thuwathuruer theyomalazun.`
>
> th-anxious | th-CLUES-Alazun
>
> "I gather Alazun is anxious."

The CLUES evidential is attached to Alazun (proper name) so you are saying that you are inferring from hints (e.g. body language) that Alazun is anxious, as opposed to Alazun telling you that he is anxious. Without `theyomalazun` the sentence fragment would just mean that you (the speaker) are anxious, which needs no evidential because you are the authority on your own thoughts. This also ensures the evidential is used, since omitting the evidential means it is first person, so third person evidential for views is not only grammatically necessary but would mean something different if you don't use it.

Full docs: https://clarityconlang.com/grammar/holder.html#holder

### Finger Code

Ageben's relatively small alphabet (14 consonants and 4 vowels) and fairly consistent CV syllable structure allows for an easy-to-learn two-handed manual phonology.

You use your dominant hand to spell consonants by raising the number of fingers for the letter's position in the alphabet. Your thumb represents adding five. Once you get to 11, you hook the fingers to keep counting.

At the same time as the right hand, you use your left hand to spell one of the four vowels for the syllable, simply raising the number of fingers for the vowel.

It is easy to remember each letter's number position because the digit names also go in alphabetical order: *ba* means one, *b* is the first consonant and *a* is the first vowel. *do* means two, *d* is the second consonant and *o* is the second vowel, etc.

This isn't meant to be a proper sign language as it's probably too slow for consistent use, but it should work well as an easy-to-use system everyone can learn for signing a couple of words. Example uses:

* communicating across a loud room ("get margarita")

* surreptitious communication by tapping someone's body using the same code ("let's go")

* mute/deaf/hard-of-hearing communication when one party isn't fluent in sign language

The finger code can also be applied to music though I'm still iterating on the design for that.

full docs: https://clarityconlang.com/grammar/finger-code.html

### The last four letters of a stem carry distinct meanings

Most stems in Ageben have six letters of the form VCVCVC. Everything but the first two letters have a meaning loosely applied to help you remember what the word is. The first vowel and consonant are used to disambiguate between similar words.

The second vowel indicates how big the object is. The second consonant defines its "kind". The third vowel is the "job" (kind and job are explained in the linked documentation). The final consonant indicates whether you are using the concrete, abstract, or proper name sense of the word.

`amahul` *mountain* is person-sized-or-bigger (`a`), a place (`h`) that works against you (`u`) and is concrete (`l`). Its abstract form `amahum` is *challenge*:  something hard to face.

`agebel` *glasses* is hand-sized (`e`), something worn on the body (`b`) that is one compact thing (`e`) and is concrete (`l`). Its abstract form `agebem` is *clarity*, seeing clearly. The language's name comes from the proper form `ageben` *Clarity* / *Glasses*.

You can't tell what an uknown word is from these letter cues alone, but it should greatly aid in recognition especially in the context of a sentence.

Full docs: https://clarityconlang.com/grammar/root-tails.html

### Command vs Prohibition Redundancy via Word-Order

Sentences in Ageben start with a speech act word: yal for statements (usually omitted), yol for questions, yel for commands, and yul for prohibitions. Being only a single vowel apart can lead to mishearing though, so each act also has its own usual word order for redundancy:

* statement - verb last
* question - verb second
* command - verb first (after the act word)
* prohibition - verb last (like a statement)

Prohibitions use the same word order as statements because that is less dangerous to confuse than sharing the same word order as a command. In the third and fourth examples below, note that even if you miss or mistake the first word, the word order means that you can't confuse "Don't eat the mushroom" with "Eat the mushroom." At worst you hear "(Someone) eats the mushroom" a description rather than an instruction.

> `(yal) zazawan damahul vagadel.`
>
> /(ˈjäl) ˈzä.zä.wän ˈdä.mä.ɦʉl ˈvä.ɡä.de̞l/
>
> z-Azawan | d-mushroom | v-eat
>
> "Azawan eats the mushroom."

> `yel zazawan vagadel damahul.`
>
> /ˈjo̞l ˈzä.zä.wän ˈvä.ɡä.de̞l ˈdä.mä.ɦʉl/
>
> y-question | z-Azawan | v-eat | d-mushroom
>
> "Does Azawan eat the mushroom?"

> `yol vagadel damahul.`
>
> /ˈje̞l ˈvä.ɡä.de̞l ˈdä.mä.ɦʉl/
>
> y-command | v-eat | d-mushroom
>
> "Eat the mushroom."

> `yul damahul vagadel.`
>
> /ˈjʉl ˈdä.mä.ɦʉl ˈvä.ɡä.de̞l/
>
> y-prohibition | d-mushroom | v-eat
>
> "Don't eat the mushroom."

When you want to be extra sure that *don't* isn't missed, you can also say yul twice for emphasis.

> `yul yul damahul vagadel.`
>
> /ˈjʉl ˈjʉl ˈdä.mä.ɦʉl ˈvä.ɡä.de̞l/
>
> y-prohibition | y-prohibition | d-mushroom | v-eat
>
> "Don't eat the mushroom. Seriously, don't."

Full docs: https://clarityconlang.com/grammar/speech-moves.html#act-word-order

### Labels Say How Far They Reach

Judging a person's character from one action is a common cognitive distortion (the fundamental attribution error), and treating that character as a fixed essence (Essentialism) makes it worse. Both make us less compassionate towards others.

Ageben lets any label mark how essential we treat the behavior with an infix before the ending letter:

- **tha** — this one occasion: `gozovothul` "lazy this time" (one slow day is not a trait)
- **the** — a pattern with exceptions: `gozovothol` "tends to be lazy" (as opposed to being a consistently lazy person)
- **tho** — true in one relationship: `gozovothem blalahen` "lazy as far as Alahen is concerned" (Alahen's opinion, not a confirmed trait)
- **thu** — a name only, not an explanation: `gozovothal` "what gets called lazy" (society's view is not a confirmed trait)

It's an optional efficient way to express a more charitable view of someone's trait.

You can learn more here: https://main.d2xds94zsgwptg.amplifyapp.com/grammar/label-seams.html#label-reach

### Collective Verbs and Adjectives Use Plural

I already have the associative meaning of plural on nouns and I've decided to define plurality for verbs and adjectives, because why not. 

On a verb or adjective, -x says the group does or has it collectively. This is not agreement with the noun - a plural verb/adjective can apply to a singular noun and vice versa.

> `zazawanx vezehel.`
>
> z-Azawan-x | v-sing
>
> "Azawan and associates sing (separately)."

Who counts as an "associate" is context dependent but usually means the people you came with. In this case, it is likely Azawan's karaoke friends each singing their own song.

> `zazawanx vezehelx.`
>
> z-Azawan-x | v-sing-x
>
> "Azawan and associates sing together." (i.e. singing the same song at the same time)

It works even with a single subject - the collective verb means others shared the act, even if they aren't named:

> `zazawan vezehelx.`
>
> z-Azawan | v-sing-x
>
> "Azawan sings with others." (i.e. Azawan was singing a popular karaoke song and everyone sings along)

Adjectives work the same way:

> `zavabalx garagam.`
>
> z-box-x | g-heavy
>
> "The boxes are (each) heavy."

> `zavabalx garagamx.`
>
> z-box-x | g-heavy-x
>
> "The boxes are collectively heavy." (but not necessarily individually)

Full docs: https://clarityconlang.com/grammar/plurality.html#verbs-v

### *May* Says If You're Finding Out

When we're unsure about something, we often just keep turning it over in our heads - *maybe he's mad at me, maybe he isn't* - which feels like figuring it out but never actually checks. Ageben makes you say whether you're going to find out.

A possibility is marked with the stance word `ovu` (*may*), and its ending says what you're doing about it:

* `thovum` - *may* (just a possibility, the default)
* `thovul` - *may - I'll find out* / *let's find out*
* `thovur` - *may - who knows* (you're not checking, or can't)

None of these is the "right" one. Letting something go with *who knows* is fine. The point is that you notice which one you're doing, so a worry you're never going to check gets called what it is.

> `zalahen thovum vedabal dahaben.`
>
> z-Alahen | th-may | v-leave | d-Ahaben
>
> "Alahen may be leaving Ahaben."

> `zalahen thovul vabahel dazawan.`
>
> z-Alahen | th-may-find-out | v-punch | d-Azawan
>
> "Alahen may be punching Azawan - I'll find out."

> `zahaben thovur vagahul.`
>
> z-Ahaben | th-may-who-knows | v-cry
>
> "Ahaben may be crying - who knows."

Full docs: https://main.d2xds94zsgwptg.amplifyapp.com/grammar/knowing.html#may

### Greetings and Goodbyes Set Conversation Length

The name-based greeting can set an expected conversation length. At departure, the same form with a reduced level says how soon you are leaving.

The basic greeting is your name, with an optional ending that says how much time you have:

-xan /ʒɑn/: open-ended - "Let's talk!"

-xen /ʒe̞n/: brief chat - "Got a few minutes?"

-xon /ʒon/: quick question - "Hey, got a sec?"

-xun /ʒʌn/: just passing - "Hey." (acknowledge then continue on)

At departure, use the reduced level: **-xen** means *leaving soon*, **-xon** means *about to leave*, and **-xun** means *leaving right now*.

The person responds likewise with their name and the suffix for their own preferred level of conversation. The lower level wins - if the initiator wants -xan but is responded to with -xen then they know to keep it brief.

Full docs: https://main.d2xds94zsgwptg.amplifyapp.com/grammar/compounds.html#conversation-length

### Pronouns Point by Role

English pronouns are often ambiguous as to what the antecedent is, especially *it*. Ageben pronouns point by the part someone played in a recent event, so the form itself tells you who or what you mean. There is no gender for pronouns, and not even animacy.

The first letter is the part of speech in this sentence (`z-` subject, `d-` object, …). Then **`w`**, a reach vowel (`u` this episode), a part consonant (`z` the doer, `d` the one it happened to, `b` the extra party), a pointer vowel (`e` the latest, `a` the other one, `o` this same sentence), and -r.

> `zazawan dalahen vemedul. zwuder dwuzer vabahel.`

> z-Azawan | d-Alahen | v-middle-finger . z-←episode-patient.same | d-←episode-agent.same | v-punch

> "Azawan flips off Alahen. He (Alahen) punches them (Azawan)."

`zwuder` is *the one it just happened to* (Alahen), now the subject; `dwuzer` is *the one who just did it* (Azawan), now the object. The roles swap and the pronouns still point the right way.

For anything further back, copy the earlier word's whole stem and end it with -r: `zodogar` is *the dog*. 

If there are two of the same word, you use an adjective to differentiate them:

> `zodogal gubuhel vowogal. zodogal geredal varahal. zodogar gubuhel vehahel.`

> z-dog | g-blue | v-walk | z-dog | g-red | v-run | z←dog | g-blue | v-sit

> "A blue dog walks. A red dog runs. The blue one sits."

A pronoun from dog would pick the red dog (the most recent match) so we clarify by adding the blue modifier. Also note that I translated with the definite *the*. Pronouns are the only way to declare definiteness - nouns are indefinite by default.

Full docs: https://main.d2xds94zsgwptg.amplifyapp.com/grammar/pronouns.html#resume-r

### Single-Item and Standalone Conjunctions

I've defined sensible meanings for conjunctions when used on lists with only one or even zero items.

*   `dog cat zal` — a dog and a cat

*   `dog zal` — *just* a dog / *only* a dog

*   `zal` — *nothing* / *nobody*

Essentially, zal means nothing plus the items in the list.

**Same for *or***:

*   `tea coffee zol` — tea or coffee

*   `coffee zol` — *has to be* coffee / *the only choice* is coffee

*   `zel` — *no options* / we’re stuck

Zol basically means your options are restricted to the list.

**Same for *not***

*   `tea coffee zul` — none of tea or coffee

*   `tea zul` — *not* tea

*   `zul` — *no*

Zul means you are negating the list.

**Complements**

You can combine the u with the others to invert the set:

*   `dog cat zual` — everything but a dog and a cat

*   `dog zual` — everything but a dog

*   `zual` — *everything* / *everyone*

*   `tea coffee zuol` — anything but tea or coffee

*   `coffee zuol` — anything but coffee

*   `zuel` — *anything*

Full Docs and real examples: [https://main.d2xds94zsgwptg.amplifyapp.com/grammar/joins.html\#single-item-phrase](https://main.d2xds94zsgwptg.amplifyapp.com/grammar/joins.html#single-item-phrase)

### Egocentric Directions Require Viewpoint

The egocentric direction terms (left/right/ahead/behind) are ambiguous because they are relative to some reference point that is usually omitted. We have all had to say or at least heard “No, the other left\!” because of a mismatched viewpoint where you meant your left but the addressee assumed their left. Ageben fixes this by requiring the viewpoint.

There is no word that simply means “left.” Instead, you use the word for “west” compounded with the point of reference. west-you, west-me, west-John means your left, my left, and John’s left respectively. Ditto for all other compass directions. This removes ambiguity and will probably also improve people’s sense of direction \- if compass directions are the default you’ll likely get better at knowing which way is North (like the Guugu Yimithirr tribe whose language does not have left/right at all and they only use compass directions).

You can learn the actual words and compound process here: [https://main.d2xds94zsgwptg.amplifyapp.com/grammar/roles.html\#viewpoint-laterals-dir-%C3%97-anchor](https://main.d2xds94zsgwptg.amplifyapp.com/grammar/roles.html#viewpoint-laterals-dir-%C3%97-anchor) 

Also related, if you’ve been in a mall you might have been confused as to whether an up arrow ⬆️means ahead or up a level. Canonically in my language, the ⬆️icon means ahead and ⏫means up a level.

### Span Markers

r/ClarityLanguage has different types of quotation:

* \[cite\]: attributed speech / cited wording (including title strings and proverbs)  
* mention: the word or form itself (the word/phrase X), marked by a word before the span  
* \<opaque\>: used for foreign words (including code)  
* (aside): a digression, parenthetical.

I’ve avoided using quotation marks “” because it is less clear when they begin or end, especially when nested. 

There are extra markers on the opening span that have additional meaning:

* \~ means that it is a paraphrase rather than an exact quote  
* @ indicates a proper noun/phrase

There are extra markers on the closing span that have additional meaning:

* \# means an editorial *sic* (original mistakes were preserved)  
* \- means that the quote was cut off 

They can be nested:

\`John said \~\[I hate @{\<Les Miserable\>\#}, it is so hard to-\]\`

\*\*John said (paraphrased) “I hate the title ‘Les Miserable’ (*sic*), it is so hard to–” (but not necessarily the work itself. Also indicates that the title is foreign and that the mistakes in the title were preserved.)\*\*

You can refer to previous spans as a pronoun:

\`John said \[=\]?\!\`

\*\*John said that?\!*\*\**

Spans are a written form: read aloud, you say the words inside. Braces `{ }` mark scope islands instead. You can read the draft documentation here:  
https://main.d2xds94zsgwptg.amplifyapp.com/grammar/spans.html

### Value Judgments Made Explicit (draft)

The vocabulary of r/ClarityLanguage is going to be as neutral as possible. Instead of value judgments being embedded into the word, an explicit value judgment 

### Numeric Derivations

/r/ClarityLanguage has a number system that has easy ways to indicate exponents and infinity, which creates fun ways to derive prefixes or words based on them. My favorites are:

rawux-  \`+e-\` \= infinitesimal of root, e.g. grain of truth

rebu \`\#1/∞\` \= the smallest ordinal, e.g. prototype/original

vrazuba \`0^∞\` \= to annihilate

razubazu \`0^0\` \= paradox

rawoba \`1^∞\` \= gazillion (hyperbolically large but finite amount)

### Ranked Conjunctions

I’ve invented the Ranked Conjunction for /r/ClarityLanguage. It means that the conjoined items are listed in order of rank/preference/priority.

\>buy burger, chicken, \*\*oem\*\* hot dog

\*Buy the burger. If they don’t have it, buy the chicken instead. If they don’t have that, then buy the hot dog. If none are available, then just buy something.\*

If it were a normal \*\*or\*\**,* it would mean \*Buy the burger, the chicken, or the hot dog (I don’t care which).\*

If it used the closed form \*\*oel\*\*, it would mean \*... if none are available, then don’t buy anything.\*

For all of the forms and a bunch of examples, see \[this post\](https://www.reddit.com/r/ClarityLanguage/comments/1v68oxr/ranked\_conjunctions/).

### Mindfulness Noting

There is a meditation practice called Noting where you briefly label whatever sense is most present right now among sight, hearing, touch, taste, smell, thinking. This is to help you be in the present moment rather than getting lost in thoughts. 

/r/ClarityLanguage now embeds this practice by requiring attitude verbs (think, doubt, worry, fear, etc.) to be affixed with a short noting marker. This should help reduce rumination by reminding you to do the noting exercise whenever you are likely overthinking.

### Required Denominator for Percentages

Statistical reasoning can be hard to get right because it is often vague what percentages refer to. If a cancer test is 95% accurate and you tested positive, you would intuitively believe that there’s a good chance you have cancer. In reality, because only 1% of the population has cancer and there’s a significant false positive rate of 20%, there’s a much lower chance you really have cancer. 

r/ClarityLanguage fixes this and related errors by requiring the denominator to be stated in these cases. Instead of saying “The test is 95% accurate” you would have to say something like 95% of people *with cancer* test positive. This makes it clearer what the percentage refers to and reminds you to ask about the percentage for other groups (what percentage of people *without cancer* test positive?)

### Attribution Causality (draft)

subject stated intention (which were?), believed due to internal factors (like what?), believed due to external factors (like what?), accidental/non-conscious agent. If you don’t know, then give the benefit of the doubt \- bad outcomes are due to external factors, good outcomes are due to internal factors. Make into causality.

/r/ClarityLanguage conjugates verbs based on attribution \- whether the speaker believes that the subject performed the verb due to an intention (internal locus), or whether it was automatically / mindlessly / caused by the environment (external locus; default). If internal, what sake was being filled. If external, what was the cause.

This serves multiple purposes. When referring to your own actions, you consider whether you are acting with intention and whether you are blaming yourself (for successes or failures). When referring to other people, you consider whether you credit them for their successes or failures. 

When someone makes a mistake, the external locus is a charitable interpretation, which is good for fostering good will and compassion. If they make a mistake and you assign internal locus, it prompts you for wondering what sake it was they wanted to fill, which can help you understand. 

If someone does something good, external locus means that you credit it with luck. Internal focus means you recognize their agency. 

### Emotions based on activation, locus, need

I’ve come up with a new feeling categorization system for r/claritylanguage. Emotions have four components to them:

1. Activation (high, neutral, low) \- does the feeling cause you to have high, low, or no change in your energy?  
2. Locus (internal, external, circumstantial) \-  was the emotion triggered by something that changed in yourself, others, or random/environmental factors?  
3. Need (various) \- which of your needs (in the [NVC sense](https://www.nycnvc.org/needs/)) are involved?   
4. Satisfaction (met, unmet) \- is the sake being met or unmet?

There would be single words to represent the 9 combinations of activation \+ locus. Each need would be a noun with an affix that signifies met/unmet. 

Each component also implies what should be done. High activation implies you should discharge that energy. Medium activation means you can think about it. Low activation means you need to rest. Internal locus means to change something entirely within your control. External locus means you should change how you interact with somebody/something else. Circumstantial locus means you should either accept, adapt, or remove yourself from the circumstances. A met sake suggests you should double-down on the locus. Unmet need means you should drop defenses.

High-Activation \+ Circumstantial-Locus \+ Unmet Need: Consistency \= **Anxiety**  
The high activation implies you need to dissipate the energy. Circumstantial locus means you can’t change what’s causing this. Unmet need means you 

Low-Activation \+ Internal-Locus \+ Unmet Need: Physical Safety \= 

Medium-Activation \+ External-Locus \+ Met Need: Intellectual Stimulation \= 

Examples:

High-Activation \+ Circumstantial-Locus \+ Unmet Need: Consistency \= **Anxiety**

High-Activation \+ External-Locus \+ Unmet Need: Physical Safety \= **Terror**

Low-Activation \+ Circumstantial-Locus \+ Unmet Need: Belonging \= **Loneliness**

High-Activation \+ External-Locus \+ Unmet Need: Fairness \= **Resentment**

### Criterion for Features

The goal of r/claritylanguage is to help foster compassion, rationality, and empowerment in its speakers, using language design techniques described in [Language as a Cognitive Framework](https://docs.google.com/document/d/1HWMBb0a_fZEbWdYmjFCSINbC0mcN2xQnUIh3Q0nWU6Q/edit?usp=sharing). I’ve decided to formalize requirements for adding new features to the language.

**Helps with Language Goals**. The feature should help the speaker be more compassionate, rational, and/or empowered. Ideally there should be research to support that framing the language in this way helps, However, given the innovative nature of this language, research can be scarce, so user testing would be used instead. 

**Addresses a Common Problem.** The feature should address cognitive bias(es) that happen in the majority of people. Implementing features for rarely-occurring problems makes the language more cumbersome for relatively little benefit.

**Easy to use**. The feature should be explainable with a single paragraph and a couple of examples. The feature should be usable in sentences with at most two extra seconds of thought (after you’ve practiced it).

**Avoids shame.** Features should avoid giving the impression that one option for the feature is generally more socially acceptable than another. Each feature option has cases where they should be used. Otherwise, a part of the feature might be avoided entirely, which would defeat the purpose.

**Reminders where they are needed.** Ideally, the feature should encourage compassion, rationality, and/or empowerment only in cases where that is relevant \- i.e. when we are tempted to act uncompassionately, irrationally, and/or disempowered. There will be many false positives, but the feature should strive to minimize pointless applications.

EXAMPLE

An existing feature that fits these criteria is the Exhaustive Or. The conjunctive "or" is split into two forms \- the exhaustive and inexhaustive. "Exhaustive or" means that the listed options are the only ones possible, and "inexhaustive or" means that other unlisted options are possible. This distinction makes it much easier to spot the False Dichotomy logical fallacy (asserting that only the given options are possible), because both the listener and speaker upon hearing "exhaustive or" will be reminded to consider whether the given options truly are exhaustive. So saying "You are either with us exhaustive-or against us" will prompt the listener and maybe even the speaker to wonder whether there are other options.

This feature helps people be more rational by addressing a common bias. By placing this feature on the conjunction *or* it is only used in cases where the bias is likely to come up (when listing options). With only two forms, this feature is pretty easy to use. It also avoids disuse from shame because there are cases where the Exhaustive Or is entirely appropriate \- “Your burger comes with fries exhaustive-or salad (we have no other side options).” 

### Long Perspective Marker

One of the ways to have a better perspective on things is to consider how you will feel about something longer term (the exact length of time depends on context). For that reason, r/Claritylanguage now distinguishes between short and long term consequences.

Claritish already has easy ways of expressing whether an action has the immediate effect of providing safety, contentment, or excitement so I am expanding on that feature so you also specify whether the long term also provides safety, contentment, or excitement.

For example, when saying “I withdraw from the conversation with my friend that bothers me (with the immediate effect of providing safety)” you would additionally specify the long term feeling “I expect to feel less contentment in the longer term” (due to less intimacy). The particle to express these are just a single syllable.

### Modifiers Decline By Comparison 

I've revised how modifiers (adjectives and adverbs) work in r/claritylanguage. They now decline based on the basis for comparison:

1. Average  
2. That person's typical performance  
3. Personal standard  
4. Social presentation   
5. Professional standard  
6. Everybody else (superlative)

So if you want to say you were bad at singing, you would need to specify whether you are worse than the average person, worse than your own usual performance, bad by your personal standards, worse than what you've seen on social media or other superficial interaction, worse than professional singers, or literally the worst singer in the world. 

By specifying this, the speaker might realize they are applying unfair standards, such as comparing to professionals or curated media. 

### Revamped Intentions

I'm revamping how so-called Intentions work in r/claritylanguage. Whenever you use the first person pronoun, you add a particle that shows what value the speaker seeks to meet with this action. This helps the speaker be more mindful about why they are doing actions.

EDIT: I have now decided to scrap the domain dimension and just stick to the states of safety, contentment, excitement, and unknown. Safety means you are trying to protect yourself from a threat by asserting a boundary, avoiding danger, accumulating resources, etc (most ego based actions relate to safety). Contentment means being happy with what you have and being in a peaceful state. Excitement is doing something new or arousing. Unknown means you aren't sure why you did the action, or did it accidentally. 

Currently, it can be difficult to find the right intention among my current list of 25, so I am recategorizing the values so that it forms a grid where one dimension is the emotional state \[safety, contentment, excitement\] and the other is domain \[physical, mind, spirit\]. Spirituality in this sense refers to your connection to things/virtues greater than yourself.

So for examples, physical excitement would mean arousal (both sexual and nonsexual) like a rollercoaster, mental contentment could mean playing a zen type game to calm yourself, and spiritual safety could mean avoiding something that goes against your values like refusing to kill an insect. 

### Negative Judgments Require Explicit Comparisons

Negative judgments are often based on implicit comparisons. For example, if you think you’re “bad” at writing, that is often because you are comparing yourself to professional writers. r/ClarityLanguage makes this comparison explicit by not having a word for “bad” and instead you must say “worse than...” This helps the speaker recognize when they place an unrealistic expectation on themselves or others.   
 

### Future Evidentiality

I'm planning to add an evidentiality system to r/ClarityLanguage for the future tense. We cannot know for certain what will happen, and I want to grammaticize why we believe something will come to pass.

There are three distinct categories for the future tense:

\* Prediction: we expect something to happen based on models and/or past extrapolation. Conjugates based on how well established the pattern is \- speculation, never happened before, sometimes happens, usually happens, always happens. This prompts the speaker to consider how likely the prediction is to come true.  
   
\* Intention: someone has expressed the desire to make something happen. Conjugates based on how much planning was done to ensure the outcome \- no planning, basic plan, plan that accounts for contingencies. This prompts the speaker to consider additional planning if warranted.

\* Potential: we speculate something might happen in the future. We are not asserting it will actually come to pass, simply stating our hopes/fears. Conjugates based on how actionable it is \- can’t do anything to affect outcome, have some control over outcome, have large control over outcome. This prompts the speaker to consider how useful it is to be thinking about the future. 

revisions: make intention first-person only. Add speculation and actionable to prediction and remove potential.

### Introducing Claritish \- modified English for journaling

I’ve decided to create a proof-of-concept language to more quickly test and iterate on the features of /r/ClarityLanguage. To that end, I’ve created Claritish \- a modified version of written English for use in journaling to foster clearer thought. 

The first feature I’ve added is *emotional values*, which uses letter codes and punctuation to indicate how something has fulfilled or violated a value. This improves emotional intelligence (among other things).

**Example passage**  
*Today, I+e went to a party in my+c neighborhood. The host, who is a teacher, asked me+l about the schools in the area. I+g enjoyed growing up and going to school, even if some of the teachers were rude to me-l+d. She?-j+l worries whether her”+l kid will be able to adjust to changing schools. I+k assured her?+o that the kid would be fine.*  

**“Translation”**  
*Today, I (for excitement), went to a party in my (comforting) neighborhood. The host, who is a teacher, asked (which I bonded over) me about the schools in the area. I (gratefully) enjoyed growing up and going to school, even if some of the teachers were rude to me (which was disconnecting but increased determination). She worries (which probably decreases joy but demonstrates love) whether her kid (whom she said she loves) will be able to adjust to changing schools. I (out of kindness) assured her (which hopefully improved her optimism) that the kid would be fine.*

For more details about the language, rules, and rationale, see [this post](https://www.reddit.com/r/ClarityLanguage/comments/14zzywg/introducing_claritish_modified_english_for/).

### Grammatical Number uses actual numbers for precision

Grammatical number in /r/ClarityLanguage is marked by a particle that goes in front of the noun. This word optionally takes a number as a suffix, allowing for more precise number marking.

**yam** \- at least two (plural)  
**ya\[number\]** \- at least \[number\]  
**yem** \- exactly one (default)  
**ye\[number\]** \- exactly \[number\]  
**yom** \- at most zero (none)  
**yo\[number\]** \- at most \[number\]

Generally if you specify the number, you just give the order of magnitude rather than a precise number.   
**`yebehum`** \- at least 100 (hundreds)

## **Habitual Tenses**

### I’ve been learning how to stick to new habits and one of the keys is making sure you do it at a specific time (when possible), or if it’s a reactive habit that relies on external circumstances (being more polite with other people) then having specific triggers for when you’re going to perform your habit.

### I’m planning to encode that into my r/ClarityLanguage by having different tenses for those types of habits to encourage thinking about it.

### Frequent Tense: Doing the action irregularly. “I go on walks **occasionally** (when I feel like it)”

### Schedule Tense: Doing the action at a scheduled interval “I go on walks **regularly** (e.g. after lunch)”

### Trigger Tense: Doing the action in response to certain events “I go on walks in certain situations (e.g. when I’m stressed).

### You aren’t required to specify the exact schedule or trigger, but the idea is that by needing to specify the type every time, it will encourage thinking about what specific schedules or triggers you are using to instill your habit.

### Ambiguity Checking

Nothing to demo this week, but I’m planning to prove that the latest version of /r/ClarityLanguage is syntactically unambiguous. While in general, it is mathematically impossible to prove that a given grammar is completely unambiguous, there is software that can give you reasonable confidence by generating a massive number of sentences using your grammar and checking if there are any conflicts. 

In addition to written unambiguity, I’m also striving for spoken unambiguity (no confusion about word boundaries), which I’ll test by removing all spaces and punctuation from the sentences and ensure there’s still no ambiguity. I’m not worried about phonetic ambiguity because I chose distinct vowels and I don’t have a voiced/unvoiced distinction, which are the most common problems with mishearing words. I expect speech-to-text to have near-perfect accuracy for my language.

### Numbers use Scientific Notation

Numbers with more than three digits are pronounced (and sometimes written) using scientific notation, except the exponent is usually a multiple of 3\. For example, 27,000,000 is written as 27e6 (27 followed by 6 zeros) and pronounced “two-seven-e-six.” 

For numbers with many digits, you can still write out each digit as normal but you pronounce it broken down into “digit groups.” A digit group has at most three digits and (if the value is more than 999\) includes an exponent followed by a number (usually divisible by three).

So 1,000,265,004 is broken into the digit groups 1e9, 265e3, and 4\. It is pronounced “one-e-nine, two-six-five-e-three, four.” Each digit group is phonotactically like a compound word, so it’s unambiguous in ClarityLanguage the difference between “one-e-three-four” and “one-e-three, four”

This format makes metric prefixes unnecessary. Instead of 40 kilograms, it is simply 40e3 grams. Instead of 12 nanometers, it is 12e-9 meters.

For more details and examples with IPA, [see this post.](https://www.reddit.com/r/ClarityLanguage/comments/115ht6a/numbers_use_scientific_notation_and_other_number/)

#### Pronunciation Guide

You add an *a* at the beginning of the number group if it’s positive, or a *u* if it’s negative. You add an *m* at the end of the digit group. For single-digit numbers, the stress is on the second syllable.   
\-For numbers between 10 and 999, stress goes on the left-most digit.  
\-If there is an exponent, positive e is *ba.* Stress goes on the left-most exponent digit.  
\-You can specify just the order of magnitude by only stating the exponent part.  
\-Decimals are pronounced with the negative exponent *bu.* In non-exponent form, commas separate the number digits like they do for non-decimal numbers. For the exponent form, remember to add zeros if needed so that the exponent is divisible by three.  
\-If you have many digits, break it out into digit groups.  
\-For dollar amounts, the cents part is an instance where you don’t use an exponent divisible by three, because there’s no such thing as a thousandth of a dollar.  
\-Ordinal numbers are written with a \# and start with *o*.  
\-If you are listing a series of digits (such as a phone number), each group starts with *e*. Each digit group is still a compound word, but you omit the exponents. Groups of three are strongly preferred. Stress is on the first digit of each group.  
\-When used in a sentence, the part-of-speech prefix is added to every digit group.   
\-In scientific contexts, you might use proper scientific notation instead. The first digit and the decimal point is in the first group, but you still break the rest into groups of three, but you save the exponent for the end. The decimal point (*ya*) indicates that scientific notation is being used and is always stressed.

### Built-in Number Mneumonics

The [Mnemonic major system](https://en.wikipedia.org/wiki/Mnemonic_major_system) is a mnemonic device that aids in remembering numbers by associating them with words. Each digit has a specific set of consonants assigned to it, so you can convert a word into a number by looking at their consonants. However it takes time to become familiar with the consonant mappings and it takes time to find a word that corresponds to a number. I have designed my vocabulary to make this process automatic.

In /r/ClarityLanguage, each digit is one syllable, and numbers are typically grouped by three digits. When generating vocabulary, I prioritize creating words that have almost the same pronunciation as a three-digit number (they won’t be confused because numbers always end with *m*, whereas non-numbers always end in *n* or *l*). 

Eventually, every number from 0 to 999 will have a word that only differs by the ending letter (and possibly the beginning vowel). If the number has more than 3 digits, then you break it down into groups of 3 and create a phrase from the words. 

For example, to memorize the pin code 262768, *262* (edugudum) sounds like the word for *dictionary* (udugudul) and *768* (eleguham) sounds like the word for *laughter* (aleguhan), so you can imagine a laughing dictionary next to whereever you use this pin and it’ll be much easier to remember\!

Easily mapping words onto numbers has other potential applications I might explore. You could have an easy (albeit primitive) hand-sign where you raise a number of fingers to spell out a word. Digits can also be assigned to musical notes, and by extension words can form musical phrases.

### Brainstorming Reminders using Numbers (draft)

Research into creativity shows that it is generally much better to look at a problem from many different angles and come up with multiple solutions rather than just stopping after one. r/ClarityLanguage reminds speakers of this by having the words for *idea, problem, goal*, and *solution* all have a required number suffix.

So there is no word for just “idea” but rather “idea1”, “idea2”, “idea3”, etc. This is enforced phonotactically \- “idea” is unpronouncable on its own but the numbers all start with vowels so they can be easily tacked on. The same is true for “problem”, “goal”, and “solution”. Whenever someone uses “solution1”, it is more likely that either the speaker or listener will remember to look for more solutions. 

Problems: the number doesn’t actually matter, hard to keep track. Might forget.  
? Are there better ideas here? Maybe use a conjunction instead?

### First Person Emotional Intention

In /r/ClarityLanguage I’ve replaced the subject form of the first person pronoun with intention words. Whenever you would use the first person pronoun as a subject (indicating you are performing some action) you instead indicate which emotional need you intend to fulfill with your action. So instead of  “I am about to apologize to him” you might say “\[To fulfill my sake for peace, I\] am about to apologize to him.” 

For more details and an example, see [this post](https://www.reddit.com/r/ClarityLanguage/comments/10zc9ry/first_person_emotional_intention/).

### Intention Greeting and Gratitude Goodbyes

In /r/ClarityLanguage, the way you greet someone is you perform a *beharaduzelol* /ɣɛ.ɣa.ɰa.dʌ.ʑɛ.ʟɑʟ/ “heart salute” ❤️🫡 (make eye contact, place one or both hands on your heart, take a deep breath, relax, smile) and state your emotional intention going into this conversation. If you want to acknowledge the person but are unable/unwilling to speak right now, then you use the emotional intention *bajugaron*, meaning autonomy.

To say goodbye, you do a heart salute and state something about the conversation you are grateful for. This is usually but not necessarily an emotional need that was fulfilled (which may or may not be the intention you stated in your greeting).

For a detailed example, see [this post](https://www.reddit.com/r/ClarityLanguage/comments/10zc8l4/intention_greeting_and_gratitude_goodbyes/).

### General Statement Justification

I’ve revamped how general statements are made in /r/ClarityLanguage to require a justification.  
A general statement is making a claim not about a specific thing that happened, but a property that holds true for all things of a certain type. Examples include:

* class membership: something is included in a class of objects. "Cats are animals."  
* attribution (labeling): asserting that certain objects/people always behave in certain ways. "John is selfish (John always acts selfishly)."  
* causation: something is a necessary and/or sufficient condition for another. "Clouds are necessary for rain."  
* judgment: advocating for/against general actions/beliefs. “People should clean up after themselves.”

To make a general statement, you use a special verb for the type of generalization. The direct object of the verb is the general statement (expressed using special conjunctions), and the subject of the verb is the justification for why the general statement is true. Example justifications include:

* true by definition (cats are defined as animals)  
* the previously made general statement leads to this conclusion (as in the major premise of a [syllogism](https://en.wikipedia.org/wiki/Syllogism))  
* the speaker wishes it to be true (“hard work *should* be sufficient to get a promotion”)  
* a particular source asserts it is true (“according to the New York Times…”)  
* a list of evidence supports the generalization (without significant counterexamples) “these events establish the following pattern…”

#### Example

*Bewelon rel hwaroron naezawon ralerol rereguven zolen naubaledol.*  
*/bɛ.wɛ.ʟɑŋ ɰɛʟ ɣwa.ɰɑ.ɰɑŋ ŋa.ɛ.ʑa.wɑŋ ɰa.ʟɛ.ɰɑʟ ɰɛ.ɰɛ.gʌ.vɛŋ ʑɑ.ʟɛŋ ŋa.ʌ.ba.ʟɛ.dɑʟ/*

*bewelon* (subject) \= long-standing desire  
*rel* (modifier) \= mine (1st person possessive)  
*hwaroron* (verb) \= introduces a general statement of causation  
*naezawon* (direct object) \= effort  
*ralerol* (modifier) \= large  
*rereguven* (modifier) \= mine, which I am grateful for  
*zolen* (conjunction) \= the entity on the left logically entails the entity on the right (for causation, this means it is a sufficient condition)  
*naubaledol* (direct object) \= promotion

Literal translation: My long-standing desire asserts that my large effort (which I am grateful for) is a sufficient condition for a promotion.

Loose translation: My hard work should earn me a promotion.

The literal translation makes it clear that the general rule of hard work leading to a promotion is not a universal law but rather your preference (a reasonable one). Understanding that the rule is your desire but is not guaranteed results in less extreme emotional reactions when the rule gets violated (this is a key tenet of [Rational Emotive Behavior Therapy](https://en.wikipedia.org/wiki/Rational_emotive_behavior_therapy)).

### Generalization Counterexample Prompt

A common cognitive distortion is [overgeneralization](https://cogbtherapy.com/cbt-blog/cognitive-distortions-overgeneralizing) \- making a broad assumption based on little evidence. For example, if you get rejected from a job, then you will never be able to find a job. The words *always* and *never* are often signs of overgeneralization. One of the ways to overcome overgeneralization is to consider the evidence for and against the generalization.

To facilitate evidence consideration, /r/ClarityLanguage splits the words for *always* and *never* into two forms each. One form means “No counterexamples can logically exist” (because the statement is always true by definition, or logically follows from another argument, etc) and the other form means “I cannot think of any counterexamples.” Regardless of which form the speaker chooses, they and the listener will be prompted to consider whether there are any counterexamples to the generalization. As for evidence that supports the generalization, Clarity already has an evidentiality system, which I intend to expand on in a future update.

### Discouraged Labeling

Labeling, or ascribing (usually negative) qualities to a person based on their behavior, is a common cognitive distortion that can cause a lot of [personal and interpersonal issues](https://cogbtherapy.com/cbt-blog/cognitive-distortions-labeling). For example, thinking that you are a failure because you failed at a particular task. It’s better to simply focus on the particular event or behavior rather than making general statements about yourself or others.

/r/ClarityLanguage helps avoid this by not having adjectives related to human behavior/personality (mean, stingy, failure, etc). Instead you are encouraged to describe the specific behavior that you don’t like. “He spoke curtly to me.” The closest thing to labeling is to use a construction that means something like “I always fail” or “he always interacts meanly” and thanks to the Generalization Counterexample Prompt, using these constructions prompts the speaker to consider whether there are counterexamples of this. I’ll probably also discourage positive labeling, like *good* or *nice*, though I haven’t decided yet.

### Example 

(due to some words not having a direct translation, I define each word rather than produce a gloss)

*huzedon vadalol relz zunon volonol*  
/ɣʌ.ʑɛ.dɑŋ va.da.ʟɑʟ ɰɛʟʑ ʑʌ.ŋɑŋ vɑ.ʟɑ.ŋɑʟ/

*huzedon*: (verb) introduce a universal statement with no known counterexamples (speaker is implied subject)

`vabewalol`: (direct object)  conversation

*relz*: (modifier) our (1st person plural posessive)

*zunon*: (conjunction) the intersection of the class of objects before and after this conjunction

`vadadel`: (direct object) longness

Literal: I can think of no examples where our conversations are long.

Loose: We always speak abruptly. 

### Phonotactic Grammar Hints

I’ve changed up the phonotactics of /r/ClarityLanguage to introduce phonotactical hints for grammar rules. ClarityLanguage now uses prefixes to determine part of speech, but there are certain words that are grammatically incorrect to use in certain parts of speech, even if it arguably makes semantic sense. 

For example, the word for *thought/belief* is *laburon*. You generally use this word in the Mood part of speech to indicate that the sentence reflects the speaker’s thoughts “I think that…” People might be tempted to use *laburon* as a verb so they can say “he thinks that…” but ClarityLanguage does not support this usage because you cannot know what someone is thinking unless they told you (there is a construction for expressing that). Believing you do know what someone thinks often causes problems (the “[mind-reading](https://cogbtherapy.com/cbt-blog/common-cognitive-distortions-mind-reading)” cognitive distortion).  
   
The prefix for verbs is h-  and using it with *laburon* produces the awkward-sounding *hlaburon* /ɣʟa.bʌ.ɰɑŋ/. Its unusual and difficult pronunciation is a powerful reminder about how the word is supposed to be used. All “mental state” words start with *l* so speakers can easily spot the pattern.

### Silver Lining Conjunction

Often, self-destructive emotions are caused by thinking that someone/something/some-event/everything is completely bad/evil. A common technique for overcoming this type of thinking is to think of something positive about that thing. 

In ClarityLanguage, in order to express your dislike for something, you must use a special “silver lining” conjunction that means “I dislike the previous thing; but at least there’s this following thing” and you put the thing you dislike before it and something you (at least somewhat) like after it. Examples:

*  “I missed the bus \[silver lining\] I can enjoy the air while I wait for the next one.”    
* “The other politician won the election \[silver lining\] they support this one position I like.”  
* “My partner dumped me \[silver lining\] I still have my friends.”

While you can get around this by using a word like “nothing” as the silver lining, the conjunction serves as a powerful reminder to look on the brighter side. Even if things are bad, it is never all bad, which you prove to yourself by coming up with one good thing.

### Need Fulfillment Intention

/r/ClarityLanguage has the Intention part of speech, which explains why the speaker is talking. The most common usage for this is to state what (usually emotional) need the speaker wants fulfilled. Examples include “to spread joy”, “to uphold my integrity”, “to foster connection.” 

When speaking, this is helpful so that the listener knows what sake the speaker wants fulfilled so the listener can help fulfill it (if desired). It also acts as a way for the speaker to make sure they are saying something they really want to (instead of reacting out of anger). When thinking (with your inner monologue), the intention word helps the thinker consider why they are doing something, and to do so with intention.

### Unstated Premises

Many logical fallacies are hard to detect because of unstated premises. For example, “This statement must be true, everyone says so.” has the implied premise “Every popular belief is correct.” The missing premise is usually a “major premise” \- a universal statement about an entire class of things like “every popular opinion…” This is in contrast to the “minor premise” which indicates that a given object is a member of the major premise class “This statement is a popular opinion.”

[r/ClarityLanguage](https://www.reddit.com/r/ClarityLanguage/) forces implied premises to be stated by using conjunctions. In order to state a conclusion (inferring something to be true based on premises), you must use the conclusive conjunction which means “the previous conclusion is true because of the following major premise:” You then state the universal statement that is justification for your conclusion, and afterwards you can also state the minor premise (though leaving it implied is fine because the minor premise is usually obvious from context and rarely fallacious). So our example would be “This statement must be true \[conclusive conjunction\] every popular belief is correct (this statement is a popular belief).” The listener is more likely to spot the fallacy when the major premise is explicitly stated.

### Exhaustive Or

For [r/claritylanguage](https://www.reddit.com/r/claritylanguage/), I'm splitting the conjunctive "or" into two forms \- the exhaustive and inexhaustive. "Exhaustive or" means that the listed options are the only ones possible, and "inexhaustive or" means that other unlisted options are possible. This distinction should make it much easier to spot the False Dichotomy logical fallacy (asserting that only the given options are possible), because both the listener and speaker upon hearing "exhaustive or" will be reminded to consider whether the given options truly are exhaustive. So saying "You are either with us \[exhaustive or\] against us" will prompt the listener and maybe even the speaker to wonder whether there are other options.

### Consider Other Side

Many cognitive biases and logical fallacies are due to failing to consider the opposite side \- thinking something is either all good or all bad. [r/ClarityLanguage](https://www.reddit.com/r/ClarityLanguage/) combats this bias by requiring judgments to be balanced.

To say you like or dislike something, you must use the conjunction that means “I dislike the previous thing; I like the following thing” and you put the thing you dislike before it and the thing you like after it. Example: “The new marketing proposal may alienate some customers \[balance\] it will increase sales at our company. On the whole, we should adopt this proposal.”

The balance conjunction prompts both listener and speaker to consider both the upsides and downsides of something. While somewhat tedious, it reduces mistakes caused by ignoring the other side.

You can avoid balance by putting the word for “nothing” in the like or dislike slot, but doing so makes your bias obvious, reminding the listener to consider the opposite side. You might use “nothing” for trivial matters \- you claim to your friends that the movie you just saw has no redeeming qualities.

Some potentially funny things to include on the dislike slot “he farts” 
