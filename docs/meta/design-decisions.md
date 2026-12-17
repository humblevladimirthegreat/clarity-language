# Design decisions

Editors only — not linked from grammar pages. This page answers **why the language does not do X**, or **why this reading over another**, when no teaching page shows it. Do not re-raise these as gaps or inconsistencies.

**What belongs here:**

- **A deliberate omission with its reason.** The reason must say what a reading would cost: it would collide with a live reading or spelling, break a stated invariant (one parse, one topic position, a warrant for others' views), or work against the project's aims.
- **A rejected alternative and why**, when the grammar page presents only the current choice.

**Two ways to say one thing are fine.** Repeating another route is not a cost. When a form is intuitive and would arise naturally (a learner builds it from rules they already know, for a job they have), allow it even if another form says the same thing. Banning it would be the counterintuitive choice, so it needs a cost from the list above.

**What does not:**

- **A rule a grammar page already teaches.** That includes omissions the page states (*there is no X; use Y*). Delete the entry.
- **A settled reading.** Once a reading is settled, teach it on its owning grammar page in the same change. Never park it here.
- **A spelling that just has no good reading.** *No English job*, *no guessable reading*, or *no learner would reach for it* is not a decision. Those forms are **open** in [unassigned-reserved.md](unassigned-reserved.md), even when the parser rejects them. *Another route already covers it* is no reason to keep a form out at all (above).
- **Spelling inventories.** One example per entry at most. Every closed spelling is listed in [unassigned-reserved.md](unassigned-reserved.md) with its D-id.
- **An English job with a route and no omitted form.** That goes on the [recipe track](grammar-docs.md#recipe-track).

IDs are stable (code and other meta pages cite them). Retired IDs are not reused.

## By design

| ID | Decision | Reason | Owning page |
|----|----------|--------|-------------|
| D-10 | Every offset from now sits on an evidential, a forecast (channel + `bl+`) or a `/th/` PLAN (`+` only); a wrong sign on a one-way channel is not a sentence. A signed offset in a time hinge's `/b/` needs a command, a request, a PLAN, or a channel. In as-of `/b/` it is allowed only on stance as-of (`thenam` / `thunom`), which dates the stance; `henam` / `hunom`, `genam` and `wenam` keep dates, event nouns and `blarl` clauses. Absolute dates need no channel | a bare *earlier* / *now* / *later* would date an event without saying how you know it, which is the job verbs without tense leave to the channels | knowing.md |
| D-16 | No root for a bare evaluative (*good*, *bad*, *nice*, *great*, *terrible*, *quality*, *effective*, *practical*, …) | a bare evaluative hides **whose** need it serves and **what bar** it is measured against, which the language wants audible. Applies to bare evaluatives only: a root whose sense is a quality (delight, beauty, anguish, safety) stays, and scale adjectives (*expensive*, *thick*) take a bar. When a learner needs a new quality, add a root for that quality, not for the evaluation | sakes.md, say-reasons.md |
| D-18 | No *he* / *she* / *it* (a short resuming pronoun split by gender or animacy) | a single *it* would give up mechanical matching, and a gender split conflicts with the project's aims. Short reference is a role pointer or a tag the speaker assigns. | pronouns.md |
| D-20 | The topic is set only by an overt `/x/` word, never inferred from salience, first mention, or subjecthood, and there is no topic stack: every return is spelled out (`xazozor`). Topic words never sit in a dependent, after a clause join, or in an aside; a quote keeps its own topic and tags | every tool computes the same topic at every point, from the words alone | topic.md |
| D-22 | A `bl-` word after `/z/` / `/d/` / `/w/` (other than the model of `wewem`), or after a `/v/` word with no pair reach (other than a [hooked join](/hooked-joins#hooked-joins)); a hook's landmark as a plain `/b/` word inside a clause (`hookPlainLandmark`); a dropped subject read as the topic | a word hosts `bl-` when it names a relation of its own and is not a noun ([which words host](/clause#role-letters)). A plain verb relates only its own nouns, so it names no relation for a `bl-` word to complete and has none (`blNoHost`); the recipient is a plain `/b/`. A `/v/` word with pair reach `the` names one, so it hosts its party (`zazozon venumuthel blalazun.`, [pair reach](/label-seams#reach-relative)). A noun stays barred even with pair reach, which keeps a `bl-` word from completing the wrong neighbour (D-51). Two named exceptions host by position: a hook, which has no role letter, takes its landmark as a `bl-` word (`al blohahal`, [landmark rule](/hooks#landmark-test)), and `wewem` / `wewel`, the one `/w/` pair, take their model as one (`wewem blohahal gelazem`). Plain `/b/` is then only the recipient. A plain landmark used to be told from the recipient only by whether a recipient stood right before the hook (*including* there), the one-word hazard D-51 names, so a hook + plain `/b/` inside a clause has no reading; at the front of a sentence, or after a linker, the hook is glue and the `/b/` the recipient. A dropped subject stays unmentioned, and the topic doer is written `zalen` (D-20) | clause.md, topic.md, hooks.md, relations.md |
| D-23 | `~` as a tone mark; a third copy of a mark (`!!!`, `???`) | `~` is the opaque marker. Marks stack freely, but two of a kind is the most: a third level would need a voice difference a listener can hear, and none is named yet. Parser: `toneStack` | speech-moves.md |
| D-24 | A role pointer or a tag pronoun on `/y/` or `/x/` (`ywuzer`, `xwuzer`, `ywar`, `xwar`) | a call or a topic return names the stem (`yazozor`, `xazozor`), so the listener and every tool read one topic from the words alone (D-20) | pronouns.md, topic.md |
| D-31 | A topic-only question (`yel xazozon.`); a polar word before an act word (`yael yal`), a third polar word, or a word between two (`yaol yuol yaol`, `yaol yalazun yuol`) | `yel xazozon.` would reset the topic for a throwaway *And you?*, which `yel zazozon zam.` says without side effects (D-20). An answer and then a question are two turns. Two polar words side by side are allowed, as two act words are (D-59): the same word twice insists, and in two different ones the first is the answer and the second qualifies it ([polar pairs](../grammar/intermediate/polar-inventory.md#polar-pairs)). Parser: `topicOnlyQuestion`, `polarOrder` | questions.md |
| D-32 | A stand-in on `/ɡ/` (`garl`); a linker and a topic word in one sentence (`xezem xazozon …`) | a stand-in on `/ɡ/` would let a clause modify a noun, against the [which-noun](/dependents#which-noun) rule; *the fact that* is a predicate with a `/z/` stand-in, or two sentences. One `/x/` word opens a sentence, so every tool reads the topic from one position (D-20). Parser: `standInRole` | dependents.md |
| D-33 | A bare `/ɡ/` right after the verb as a depictive or resultative (`zalazun vudurul gadamul.`); `goren` / `gorer` as identity | after an object noun a trailing `/ɡ/` is that noun's own adjective, so the rule could only be subject-only and asymmetrical. `goren` / `gorer` are the ordinary root *coin* as a name / resume. Parser: `predicateAfterVerb` | predication.md |
| D-34 | A social tie on `/h/` (*as a friend of Azozon* as `hamayam blazozon`) | `/h/` already means manner, so it would share a spelling with the manner word (*companionably*). A slot-part role compound on `/h/` is acting as, the role the act is done in (`hwozeduyol` *as a teacher*), which a person-as-adverb cannot mean; a social tie has no such split | relations.md |
| D-35 | A mirative overlay on `/w/` (`wemel`); PLAN, DECISION, ATTEMPT or WANT on `/w/`; a clause hinge on `/w/` or `/h/` (`wohem`, `hohem` as *in case*) | on `/w/` those spellings are their roots' ordinary words (`wemem` *surprisingly*, `wagom` *as planned*, `wogem` *decidedly*, `wowam` *tentatively*, `walom` *wishfully*, `wohem` *opportunely*). A hinge needs a `/b/`, and `/w/` takes none; an intention mood is about an act, and an adjective names none, so on `/w/` it would also split its holder between the clause and that adjective's noun. *In case of rain* is `thohem blerulal` | knowing.md, intention.md, causation.md |
| D-36 | **-n** on a sake word (`gawethan`) | `gawethawer` would read as a viewpoint lateral | sakes.md |
| D-37 | **-x** on a `/th/` stance word (`thomamx` as *we may*) | it would hand the stance to the speaker's associates without saying how you know they hold it. Someone else's view goes through a holder, whose host is that warrant (`theyomazozonx`). Parser: `pluralOnPos` | plurality.md, knowing.md |
| D-38 | `th#1` as *first-hand* (`throbal`) | first-hand is a live look or a memory, and the channels keep those apart because a memory can be wrong; a bare *first-hand* would claim the warrant without saying which | knowing.md, numbers.md |
| D-39 | A single-item clause join (`A xul` *not the case that A*) | said aloud, `A xul.` before a new sentence `B` sounds like `A xul B` (*neither A nor B*) when the pause is missed, which flips the next claim. Deny or single out the verb or noun (`vowurol vul`, `zazozon zal`). Parser: `clauseSingleItem` | joins.md |
| D-40 | A bare role compound is not a kind or occupation (`zwuzeduyol` is *someone who teaches*; *a teacher* is `zwozeduyol`) | a kind reading by default turns one act into a claim about someone's nature (*one fight makes a fighter*), the shortcut label reach exists to slow down. The practiced role takes **`tho`**, so the trait is chosen, not implied. Rejected: kind by default with reach only to narrow it, and a kind reading only on `/ɡ/` (the same word would then reach differently by slot) | roles.md |
| D-41 | `th#N` after LIVE or MEMORY (`thugem throdol`) | the number counts hands between the event and you, and these channels are first-hand by definition (same reason as D-38), so the pair contradicts itself. The count is of hands on the evidence, never reasoning steps (CLUES) and never reliability (the channel ending). Parser: `handDepthChannel` | knowing.md, numbers.md |
| D-42 | `/th/` on the record or scroll root (`thegem`, `thonom`) | either would be read as a channel, and each bundles jobs the channels keep apart: footage is your own senses (LIVE / MEMORY, and footage you watched can be misremembered), a document is someone else's word (REPORTED), a schedule is a PLAN, and a tale is NOTIONAL when made up or REPORTED when passed on as true. A stance word on these roots would blur exactly those lines. Parser: `retiredChannelRoot` | knowing.md |
| D-43 | A `bl-` word hosted by a call or reaction (`yohumal blazozon` as *hooray for Azozon*) | a plain `/b/` right after a `/y/` word opens the body as the person who receives (*Alazun, tell Azozon …*), a natural order after a call; a second, hosted reading of the same spot would add a job with no gain. A reaction's target already has hook + `/b/` (`yohumal ol bazozon`). A `gl-` adjective before the call or reaction still hosts its own `bl-` word | speech-moves.md |
| D-44 | Word order carries no meaning beyond the speech act's default order, inside a verb join which verb a word goes with (D-47), and which of two scope-taking words covers the other (the earlier covers the later): no information focus by fronting, and the default order is never required. Rejected: verb first in yes/no questions and prohibitions | the default orders are redundancy for a missed act word, so order is spent on that one job. Focus by fronting would make every reordered statement sound like another act; contrast already has `&`, and plain new information is clear from context. Only a command starts with its verb, so a lost `yel` / `yul` falls back to a statement, never to an order to act. A bare-verb body (`yul vowurol`) has no order to vary; `yul yul` covers it. Which of two scope-taking words covers the other is part of what each word means, not a stress on either: the two orders are two scopes | speech-moves.md, questions.md, clause.md, word-reach.md |
| D-46 | `/th/` is what is in a mind (the speaker's, or a holder's through the seam); what someone did, can do, or said that others could check is on `/h/`: ATTEMPT, hostless ability, a say word (permission, prohibition, requirement, consent), and the books words RESIDUE and FORMER. WANT, PLAN, DECISION, motive and purpose (`thovam`, D-64) are `/th/`. WANT, PLAN and DECISION take no `bl-` person (`thalom blalazun`, `thagom blalazun`); a plain `/b/` after them is the verb's recipient; someone else's goes through a holder (`thebamazozon thagom`, and after `uom` the holder then the stance). PLAN's `bl-` word is only a forward offset; DECISION takes no `bl-` word at all, since it carries no time (date it with `thenam`). Parser: `intentionHost`, `retiredDeonticRoot` | a stance letter that also held facts about the subject made *the subject's own plan* and *my doubt* look alike, and a `bl-` owner let a word state another person's wish, plan or choice with no grounds, against the warrant-for-others'-views invariant. A plan or a decision is not something others can watch: they see an announcement or behavior, and how firm a choice is or whether backups exist is in the planner's mind. Reading intentions into others is a classic bias, so it needs a channel. A try, an ability, a grant, a ban, a demand and a yes are acted or said openly. The say words stay one family on one letter, so the rule, person and custom endings stay together; a bare **`v`** keeps the speaker as its default owner (*you may go* is a performative), so in a statement whose speaker is a participant it has no reading: the speaker's say over their own act is their part (`hwuzom`), and *I have to* must say whether the rules, a person, custom, or the speaker requires it (`saySpeaker`) | clause.md, intention.md, knowing.md, sakes.md |
| D-45 | A `bl-` word right after a measure amount (`bugorum grugel blahelan`) or an equative's factor (`gelazem hradol blahelan`). Parser: `slotlessHost` | hosting there would need a reading with no job: the amount already counts the unit, and the equative's other item is already in its list. A plain `/b/` there is the clause's recipient | measures-and-percent.md, comparatives.md |
| D-47 | A shared object or recipient on a joined verb that has its own (`dabedal vugudol vozedal val daledel`: two objects for *cook*). Scope by position: the words between the subject and the first verb are the first verb's, and words before the subject or after the join are every verb's. A from–to pair that straddles a verb join (`ul X` before the first verb, `oel Y` after the join) is not paired across it. Parser: `verbSharedOwn` | a verb takes one object and one recipient, so a second would have to read as a list, which a join already says. The first item starts at the subject so a learner's *popcorn cook* is *cook popcorn*, as in English, and so one clause can give the first verb alone an object; before the subject stays free for scene-setting words and a verb-late shared object (English shares a fronted object too). Rejected: words before the first verb cover every verb (no one-clause way to give the first verb its own object). The straddling halves stay apart because pairing them would reach across the join's items; each half reads by its own position | verb-and-stance-joins.md, measures-and-percent.md |
| D-48 | `/h/` on the map or check root (`hagom`, `hogem`, any ending but **-n**) | the ordinary `/h/` reading (*as planned*, *decidedly*) would state that the subject intends or chose the act with no channel, the exact claim D-46 moves to `/th/`, and it would sit one letter from PLAN and DECISION. `/w/` `wagom` / `wogem` stay ordinary (D-35). Parser: `retiredIntentionRoot` | intention.md |
| D-49 | `uom` before a say word that says yes (answer **`a`**): permission, and a participant's yes, on yourself or from someone in the act (`uom hwuvam`, `zazozon dalazun vayebel uom hwudam` *against Alazun's withdrawn yes*, `uom hwuzal` *breaking my promise*). Parser: `zoneKind` | a listener who misses `uom` hears the plain word, and after a yes that is *they agreed*: a consent violation turns into a claim of consent, and *breaking my promise* into *I promise*. After a refusal a missed `uom` still says no (`uom hwudum` → `hwudum`). Each reading it would carry already has an exact form that cannot flip: a yes taken back is a no (`uom hwudum`), an act past the agreed terms is the consent bar (`hwudam` before a rank join), and a broken promise is `thezem blarl` + a sentence with `hwuzal`. Rejected: allowing it only on yourself, for a broken promise, since the flip is the same | sakes.md |
| D-50 | A hook compound on a three-letter root (*map* + *from*): only a five-letter root fuses with an extra-noun hook. Parser: `parseHookCompoundCite` | a three-letter root + ending + a one-vowel hook spells the same letters as a five-letter root with **l / m** second + its ending (`VCV` + m + `ul` = `VCVmu` + **-l**). Allowing both would make placement keep every nature and mind root off a three-letter onset, or make the reader know the roots to split the word. Three-letter roots are overlay hosts, nearly all nouns, and hooks fuse onto motion and speech verbs, so no fused word is lost; the two-word form (`… ul …`) stays | hooks.md |
| D-51 | Hosting by position (any `/b/` right after a `/ɡ/`, `/h/` or `/th/` word completes it). For a hosted number or tag: a one-onset `brl-` / `bwl-` / `blr-` / `blw-`, a written vowel (`blo-` / `ble-`), a schwa (written `i` or unwritten), or leaving numbers and tags positional. A mark on the host instead (`hlewom`) | position put a recipient one misplaced adjective or adverb away from a complement, and made words with no relation (*angry*) take one anyway; D-44 spends order on a short list of jobs and hosting a recipient is not on it, so order cannot carry this job. Two approximants in one onset get a vowel slipped in, so the cited sound would not be the spoken one; `blo` + `r…` reads as `bl` + a root in `or…`; a schwa adds a fifth vowel; tags are pronouns, so a positional tag recipient keeps the same accident; two host marks are easy to mix. The beat is written: syllabic `l` | clause.md, phonology.md |
| D-56 | A tag in a holder seam (`theyomwar`). Parser: `holderSeamW` | the seam letter before `w` would end a syllable mid-word, which the singable shape allows only for the `m` before a prefix's `x` and the `m` or `r` before a hooked join's `x`. A holder you don't name is a kind of person (`theyomeyel` *someone*, `theyomeyelx` *some people*) | knowing.md, phonology.md |
| D-52 | `we` / `wo` in a number body | `w` is the exponent sign and uses only `a` / `u`. `we` is a hard confusion pair with digit 7 `re` (r/w), and `wo` with digit 6 `vo` (v/w), so a misheard digit would land on a valid-looking filler. Parser: `SpeechDigitSyllable` | numbers.md |
| D-57 | An `lx` seam after hook vowels or a number body (`guelxavuvul`, `zolxual`, `zragelxezuyel`). Parser: no word | plain **`x`** already spells the hook's **-l** reading (on a hook prefix and a hooked join) and an exact number, so `lx` would add nothing but a syllable-final `l` mid-word, against the [singable shape](/singability#word-shapes-that-are-easy-to-sing), on the commonest prefixes. The **-m** zone and an approximate number need their `m` (`uomx`, `ragemx`), because plain **`x`** is taken | hooks.md, numeric-derivation.md |
| D-58 | The root-first numeric shape: root, **-l** / **-m**, then a number body (`zolamalrawal`). Parser: no word | the word is a kind of its root, and in every other compound the kind comes last; root first was the one compound a learner read backward, against English *quasi-*, *proto-*, *multi-*, *tri-*. The join before **`r`** also closed a syllable mid-word on every such word, against the [singable shape](/singability#word-shapes-that-are-easy-to-sing). Number first on the **`x`** seam keeps each piece of meaning on one letter: the root's sense moves to the final ending, as on any **`x`** compound, and *approximate* moves to the seam (`mx`) | numeric-derivation.md, phonology.md |
| D-59 | A third opening act word (`yul yul yul`), anything between two stacked act words (`yel al yol`), and a body in the inner act's default order as a rule | two words already say both the real act and how it sounds; a third has no layer left to name. The outer word is the real act, so the body keeps its order: a lost outer `yul` still falls back to a statement, never to an order to act (D-44), and a sarcastic `yul yol` keeps its verb late. Parser: `turnMidSentence`, and `actStackThird` for a third act word | speech-moves.md |
| D-60 | `x` as a code character (`_1xzy`) | a code takes numeric prefixes, and the parser reads `zrebaxezuyul` as `_1` + `x` + `ezuyu`; with `x` (`xe`) a character, the same spelling would also be the code `_1xzy`, for every root that starts with `e`. In shorthand, `x` after a code is already plural (`z_90x`). No root contains `x`, so leaving it out never blocks an initial. Parser: `CodeLetter`, `SpeechCodeLetter` | measures-and-percent.md |
| D-61 | An exponent or percent on `_` (`_e`, `_1e`, `_5e3`, `_5%`); the old infinite / landmark labels (`_exROOT`) are retired; a digitless exponent on the label below zero (`_-e`, `_-e-`, `_-0e`, `_-1e`: `gruewal`, `xruewal`) | letters made each of those syllables a code character: `e` is the vowel letter, `wa` the letter `w`, `yu` the letter `y`. The decimal `ye` names no character and stays. A code has no magnitude, so an exponent had little to scale. The label below zero takes no letters (D-62), so there `e` is neither a code character nor an exponent, and the word is rejected. Parser: `WritingCodeBody`, `SpeechCodeBody`, `specialValueMarker` | measures-and-percent.md |
| D-62 | Letters on any marker but `_` (counts, ranks, signs, stacks, dates) | on those markers `wa` / `wu` are exponents and `yo` / `yu` percent, so the letters `w` and `y` would collide with live number syllables; a date's fields are day, month, and year | measures-and-percent.md |
| D-63 | A range between two numbers of different kinds (`zragel oel zrodol`, an amount through a rank; `zrodol oel zrawal`, a rank through +∞). The check applies only when both ends are numbers: a name or other non-number end pairs with any number (`zazozon oel zrogel`). ±∞ counts as an amount, first / last place as a rank. Parser: `rangeEndpointKind` | a range needs one ordered line, and an amount and a rank are not one line: *three through 2nd* names no stretch. Ranks and labels are positions that named members share a line with, so a non-number end is left free | ranges.md, measures-and-percent.md, open-ranges.md |
| D-64 | `/h/` on the goal root as the purpose hinge (`hovam`, with `blarl`, `blurl`, `blar`, or a `bl-` noun), and a letterless same-role `ovam`. Purpose is `thovam`: bare, the speaker's own aim; in a question, the listener's; someone else's aim goes through a holder. `govam` on a noun is the speaker's aim for the thing. Parser: `retiredPurposeHinge` | an act has a purpose only because someone holds an aim for it, so an aim is in a mind and takes `/th/` under D-46. A bare `/h/` purpose (*Azozon walks in order to sit*) would state the actor's intention with no channel, the claim D-46 removes from WANT and PLAN, and it would undo motive's rule that a motive is never read as the actor's own. Keeping `/h/` with an *as the speaker sees it* reading still lets the speaker state a guess at another's aim. A `/th/` relation has no letterless same-role form, because its letter is its meaning: dropping it would drop whose aim it is | dependents.md, holder.md, for-a-sake.md |
| D-65 | A word with no role letter inside a clause (`zazozon vowurol azozol.`), other than a listed same-role word (D-66), and a bare fragment of more than one phrase (`azozon ewem ahelan.`, `azozon ahelan al.`, `azozon odozel.`). A bare answer is one noun phrase, with its adjectives or a full name; a longer reply keeps its letters (existence, a lone object). Parser: `citationInClause`, `citationFragmentOnePhrase` | dropping the letter erases the lines the grammar draws: the join `zal` would become the vowel hook `al`, `hewem` would lose the letter that makes it a relation, and a string of bare words could be a list, a relation, or a name. The same-role test (B keeps A's letter) means nothing when neither side has one. A lone lettered noun is already a short reply that reaches back to the sentence before, so a lettered reply costs one letter per noun | questions.md, predication.md |
| D-66 | A same-role word (`abam`, `alam`, `erom`, `ewem` and their **-l** forms) without a phrase of B's role on each side (`zazozon abam vowurol.`), at the front of a body with anything but the blank it asks for (`abam zahelan zazozon vowurol.`), as discourse glue (`… xal abam zahelan vowurol.`), or followed by `/b/` (`zazozon vowurol abam bahelan.`, `bazozon abam bahelan.`). A lone listed word is the root's own citation (`abam.`). Parser: `sameRoleSides`, `sameRoleExtraNoun` | the word relates two co-members of one role, so with one side missing there is nothing to relate; glue stays with the `/x/` linkers and the fronted vowel hooks. A `/b/` after it would be a third spelling of the landmark relation (`habam blohahal`) and sit beside the short answer `el bohahal.`, so the extra-noun job stays with `/h/` / `/ɡ/` + `bl-` | same-role-words.md |
| D-67 | No same-role word beyond the four (D-66). Unlisted: `ahom` (from `hahom` *so*), `arum` (`harum` *until*), `anem` (`hanem` *on behalf of*), `ezem` (`thezem` *despite*); the landmark relations (`edam` from `hedam` *between*, and *across*, *around*, gravity, origin); exchange (`eham`); as-of, deadline and the `/th/` relations (`ovam` is D-64); the join-relations. Each is a citation in a clause (D-65). Parser: `citationInClause` | a same-role word needs B to fill A's role in the same event, the same meaning as its `/h/` relation, a common English need, and no clash with an existing form. `ahom` would slip a causal claim between two verbs that the causation pages keep explicit, and *runs and so sleeps* is rare. In *until* B is a time landmark, already the ordered ranges and `harum bl-`. In *on behalf of* B does not act; `hanem bl-` is one word longer. `ezem` would shift from *despite* to *unlike* and shut B out of the role. A landmark is a fixed point, not a co-member, and a letterless form would be a third spelling of `hedam bl-`. The exchange counter-item does not fill A's role. As-of, deadline and *because* have no same-role reading. A `/th/` letter says whose view the word gives, so dropping it drops the meaning. A join-relation without its letter is already a vowel hook | same-role-words.md |
| D-68 | The speaker in a holder seam (`theyomuwen`, `theyomuwenx`). Parser: `holderSeamSpeaker` | your own view needs no holder: a bare claim, and a bare WANT, PLAN or DECISION, are already yours, and the seam word says how you know someone else's mind. Exclusive *we* is your own stance with the group as subject (`zuwenx thalom vowurol.`); the others' view names them as holder (`theyomazozonx`) | holder.md, want-and-decide.md |
| D-69 | No special pronoun *someone*: **-n** on the neutral root (`umen`, `zumen`, `zumenx`, `xumen`) has no reading; `umel` *neutral* keeps its sense. Parser: `retiredSomeone` | `zeyel zar` (*some person, unknown or unsaid who*) and the tag `zwal` (*someone; call them A*, when you will return to them) already say *someone*. `umen` committed to nothing either lacks, yet cost a closed slot and two rejections of its own (no **-x**, never a topic) | joins.md, tag-pronouns.md |
| D-71 | A tag **-n** right after a `zual` / `zuam` / `zul` fence (`zual gogozel zwan`). Parser: `tagConstantBound` | a tag on such a fence binds: it names each member in turn, a variable. A pseudonym is one real person, a constant, and a constant cannot be bound; `zual gogozel zwal` binds, and `zeyel zwan` names one person | universals-domains.md |
| D-72 | A recall of a tag after its bound reach ended with no earlier holder (`zual gogozel zwal vezuvel. zwar guzemel.`), and assigning a tag that a fence bound while it is live (`zual gogozel zwal vayebel thohem blarl zodozel zwal vezuvel.`). Parser: `tagBoundExpired`, `tagBoundRebind` | a bound tag is a variable whose scope is its sentence plus the sentences its stand-ins point to. Outside that scope it names nothing, and tags never fall back to *the one you both know*, so the recall would be a guess; English *Every farmer owns a donkey. He is happy.* fails the same way. Reassigning it inside its scope would end the variable early and silently change what every later recall means; a second variable takes another tag | universals-domains.md |
| D-73 | A tag on the `zul` that denies a `zual` fence (`zual gogozel zul zwal`). Parser: `tagNegatedEvery` | *not every cat* denies the whole claim and picks out no member, so there is nothing for the tag to name. The member reading, *some cat A does not …*, is `zogozel zwal … vul` | universals-domains.md |
| D-75 | No root sense, `english_by_pos` lemma, or alias states an unstated mind of someone other than the speaker (intent, knowledge, a want, contempt), or adds only a verdict (*wrong*, *a bad person*) to a describable act or kind. | A bare verb would assert another person's mind with no warrant, which the holder seam exists to prevent (D-46), and a bare verdict hides its bar (D-16). A feeling root keeps its sense; whose feeling it is follows the owner rules. When a learner needs the English word, add a recipe, not a root. | lexicon.md, say-reasons.md |
| D-76 | A word whose meaning includes an expectation is `/th/`: MIRATIVE, ALTHOUGH (`thezem`), NOT YET (`thelom`). `/h/` `helo-` and `/h/` `hezem` + a `bl-` noun have no reading (Parser: `retiredDespiteHinge`, `retiredNotYet`); `/h/` `hezem blarl` is *whereas*, a contrast with no expectation. | An expectation is in a mind. On `/h/` it reads as part of what happened and can't take a holder or MAY, and a *not yet* ending would be a forecast with no grounds. Purpose moved the same way (D-64). ALREADY, STILL and NO LONGER stay `/h/`: each can be watched. `gezem` on a noun stays `/ɡ/`, the speaker's expectation, as `govam` is the speaker's aim. | dependents.md, already-still-yet.md |
| D-77 | On the clause of a command, request or prohibition (`yol`, `yom`, `yor`, `yul`, `yum`, `yur`): MIRATIVE (`themem`, `themel`, `themer`), MAY (`thomam`, `thomal`, `thomar`), and every channel but REPORTED (LIVE, MEMORY, PATTERN, CLUES, DEDUCED, INTUITION, any strength). REPORTED is a relayed order (`yol vowurol thebam.` *I'm told you should walk*); a holder's stance on a command is someone else's word and is not covered. Parser: `directiveMirative`, `directiveMay`, `directiveChannel` | an order is not a claim, so it has no grounds for a channel to name and nothing for MAY to leave open, and it is not news, so MIRATIVE has nothing to overturn (as for a bar). A hedged or surprised reading would only soften the order, and softening an order is the soft act word's job (firm-soft.md). REPORTED is the one channel with a reading: it says whose order you pass on | mirative.md, evidentiality.md, knowing.md |
| D-78 | A participant's say word (`z` / `d` / `b`) names only the holder of that role in its clause, whatever the holder is. It never passes to someone tied to the holder: an `om` user (`dugaval om blawan`, *your car*), a person inside the holder's phrase, or an owner. Their yes is `v` with a `bl-` word, by default pair reach `e` (`hwevam blawan`, *fine as far as you're concerned*), or a recast that gives them a role (`zawan dugaval vageral buwen hwuzem`). So no `bl-` word follows a participant's say without pair reach `e` (`hwudam blalazun`). Parser: `sayHost` | which letter resolves must not depend on what a root names (a person, an animal, a thing, a time), so *if the `d` is a thing, its owner consents* is out. Passing the say through `om` alone makes adding *Alazun's* to a sentence silently change whose yes `hwudam` reports, and leaves the dog in *I walk Alazun's dog* no way to say its own yes. Reaching every `/b/` word reaches places and tools too. A `bl-` word naming someone else after `hwudam` lets a listener who misses one syllable hear the touched person's own yes where an outsider's was meant (as with `uom`, D-49), puts a parent's yes in a child's consent slot (`hwudam bluwen` on *my son*), and reads opposite to `hwedam blX` (the `d`'s yes given to X). A dedicated letter for *has a stake* was rejected: it adds a form whose only gain over `hwevam blX` is telling a stake from an authority limited to its own part | permission-consent.md |
| D-79 | A reply that fills a question's blank keeps the blank's letter: a `/b/` noun for `bar`, an `/h/` word for `har`, a `/w/` word for `war`, a lone verb for `var` (`yel var zazozon. vowurol.`). A short reply after a fill-ask whose lettered words match no blank, other than a `/th/` stance word, is rejected, and the message names the letter. Parser: `replyLetterMismatch` | the letter is what ties a reply word to the blank, since a short reply rebuilds the question and puts each word where its letter goes. A word of another letter would either replace a word the question already holds or add one it never asked for, so `hanurul` after a `war` blank answers a question nobody asked. Naming the letter turns the error into the fix | fill-ask-jobs.md |
| D-80 | A reply of `/w/` words alone (`wal.`, `welazem.`) grades, in order: the host of the `/w/` blank it answers (`yel war guzemel zazozon. wal.`), the predicate adjective of a verbless claim before (`yel zodozel gelazem. welazem.`), or the one `/ɡ/`, `/h/` or `/th/` word in the sentence it reaches back to. With nothing before, no such word, or two or more, it is rejected, and the message says to write the host after it, in the reply (`zodozel vowurol. welazem gelazem.`). Parser: `wReplyHostless` | a `/w/` word only grades; it says how much of something, and the reply must find that something without a guess. A blank and a claim's predicate each name one word; otherwise only a single gradable word is unambiguous. With two, *very* could raise either, and the listener cannot tell which | fill-ask-jobs.md |
| D-81 | A short reply with no sentence before it is rejected: a body with no verb that is not a claim (a subject plus a predicate) or a kept reading (a lone feeling or sake word, a citation, a command with no command before it) needs the sentence it reaches back to (`hanurul.` alone, `zevelal thohem blerulal.`). A lone `/b/` noun with nothing before (`bazozon.`) is rejected the same way, and a reading of its own is left open. Parser: `shortReplyNoSentence` | a short reply rebuilds the clause before it and puts its words into that clause. With no clause to rebuild it says nothing: `hanurul` names no event that happens *at night*. A reading that guessed an event would be a second, unmarked way to state a claim, and the claim forms (a `/ɡ/` predicate, `vuzuvem` for existence) already say it | fill-ask-jobs.md |
| D-82 | No stand-in on `/x/` or `/y/`: no forward one on `/x/` (`xarl`, `xorl`, `xerl`, `xurl`, and the `-rm` forms; parser: `standInClause`), no back or named one on `/x/` (`xarth`, `xarn`), and no stand-in ending on `/y/` (`yarl`, `yarm`, `yarth`, `yarn`; parser: `standInRole`) | a stand-in fills a role in the main sentence (subject, object, or the `bl-` word after a hinge), and `/x/` and `/y/` mark no role, so the clause would have nowhere to sit, and a back stand-in would stand for content in no role. Clause *and* is a clause join (`xal` / `xan`), an act word is `yal`, and *so* or *that* is a stand-in on `/z/` `/d/` `/b/` (`darth`) | stand-in-vowels.md |
| D-83 | No `/w/` word between a tie (`zoel` / `zoem`) and its shared adjective (`zazozon zalazun zoel wohalal gamahum.`). Parser: `tieDegree` | inside a rank fence the `/w/` slot is about the comparison: after `zol` it sizes the gap. A tie has no gap to size; its size goes on `/h/` as a factor (`zoel gelazem hradol`), and how close the match is is the tie's ending. Grading the quality there would make a tie claim the quality, which a bare tie does not. *Both very challenging* is `zazozon zalazun zal welazem gamahum.` | comparatives.md |
| D-84 | A hook + `/b/` on a list item follows only the last item, right before the join word; after an earlier item it is not a sentence (`zodozel om blahelan zogozel zal vowurol.`). Parser: `listHookNotLast` | the hook would end the list there, leaving the items after it with nothing to join them. Letting the list go on past the hook's `/b/` noun would make a `/b/` list ambiguous (`om blahelan blogozel bal`: is `bogozel` a list item or part of the landmark?). Put the item with the hook last | list-structure.md |
| D-85 | The unpicked marker `wohevem` never goes before a `/y/` act word (`zazozon wohevem yamul.`), nor before a noun or verb. Parser: `unpickedHost` | how firmly you hold your own act is yours to set: the speaker always knows it, so there is no pick to leave unclaimed. A noun or verb has no ending chosen from a stance set. The marker sits before a `/th/`, `/h/`, `/ɡ/` or `/w/` word (`zahelan wohevem thomam vagamul.`) | knowing.md |
| D-86 | The unpicked marker never goes before an ordinary noun or adjective, even on `-m` (`zalazun wohevem welazem gonumul.`, `zalazun wohevem gonumum.`). Parser: `unpickedContent` | there the ending picks a sense of the word, not a stance, and a sense left open would leave the listener without the word's meaning. Leave an optional word out instead (`zalazun gonumul.`) | knowing.md |
| D-87 | The unpicked marker goes only before a word on `-m`; before `-l` or `-r` it is not a sentence (`zahelan wohevem thomal vagamul.`). Parser: `unpickedEnding` | the marker sits on the placeholder member, the `-m` a speaker says when unsure. On `-l` or `-r` the speaker has picked a member, and the marker would deny the pick the word states. Say the picked form without the marker (`thomal`) | knowing.md |
| D-88 | Before a join word the unpicked marker goes only on the tie `zoem` or a hooked join on `-m`; before an and-list, a rank join or any other join it is not a sentence (`zazozon zalazun wohevem zom gamahum.`). Parser: `unpickedJoin` | only the tie and a hooked join pick their ending from a set the speaker may be unsure of: how closely the two match, or whether anyone else counts. An and-list's or a rank join's ending closes the list and states no such pick. Say the join bare (`zazozon zalazun zom gamahum.`) | comparatives.md |
| D-89 | On a stand-in the unpicked marker is the `/ɡ/` word (`gohevem` right after it, `glohevem` right before it), never `wohevem` (`zazozon vezuyol wohevem darm zalazun vehohel.`); and `gohevem` beside any word but a stand-in is not a sentence (`zazozon gohevem.`). Parser: `unpickedStandIn` | a stand-in is a noun, and the words that sit on a noun are `/ɡ/`. Beside an ordinary noun the `/ɡ/` marker would leave a sense of the word open, as D-86 rules out. Say `darm gohevem` (`zazozon vezuyol darm gohevem zalazun vehohel.`) | stand-in-vowels.md |
| D-90 | No `e` clause join (`xel`, `xem`, `xer`, `xen`) and no `xaen` starts a sentence (`zazozon vowurol. xel zalazun veruvol.`, `zazozon vowurol. xen zazozor veruvol.`). Parser: `choiceJoinOpens` | a finished, asserted sentence can't become one of the options: the period has already said it holds. `xan`, `xun` and `xuon` only add a clause after it, so they may start one. Join the clauses in one sentence: an `e` join's group goes first, since a set join ignores order (`zahelan veruvol xel zazozon vayebel derl zalazun vowurol.`), or into an island (`zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.`) | sentence-linkers.md, joins.md, stand-in-vowels.md |
| D-91 | In a count's run of digit groups with no exponent, each group after the first has exactly three digits, and each such group but the last counts in thousands, as English commas do (`g+5,860` is 5860); `g+1,5` is not a number. A numeric prefix's count body inherits the rule (`zragethegexezuyol` is no word). Parser: `thousandsGroup` | a short group after a comma reads as a decimal comma (*1,5* for *1.5* in many languages), which the language writes `g+1.5`; a group with an exponent (`g+5e3,860`) and the commas of ranks and codes keep their own readings | digitless-exponents.md |
| D-92 | The stack `#_` for a label below zero (`g#_1`); the label is written `_-` (`g_-1`), spoken `rue` | a stack writes its base marker first and `-` second (`+-`, `#-`, `_-`), and `#_` would near-mirror the calendar ordinal `_#`, whose meaning is unrelated | stacked-markers.md |
| D-93 | An exponent set by the conversation: every number reads from its own word, so `g+5` is five even after numbers written with `e3` | a silent ×1000 that no word shows works against honest precision: the reader cannot tell from the text whether it is in force. The cost is writing `e3` on each number | digitless-exponents.md |
| D-94 | A null special to one scale: every `±0eK` reads literally, as zero measured to the 10^K place (`g+0e-1` is zero, measured to tenths) | *zero, measured to tenths* already carries honest precision with no special rule, and a reading kept for one exponent would leave the others reserved for no reason | special-values.md |
| D-95 | An island of clauses is a whole item of its clause join: nothing of the clause outside its braces (`zazozon { zalazun veruvol xel zahelan vezuvel } vayebel.`), no stand-in's dependent inside (`zazozon vowurol xol { zahelan vayebel derl zalazun vowurol xel zahelan veruvol }.`) and no island inside (`zazozon vowurol xol { zalazun { hogugem dodozel } vayebel xel zahelan vezuvel }.`). Parser: `islandClauseWhole`, `islandClauseStandIn`, `islandClauseNested` | the island exists to put a group of clauses on the right of a join, its join the binder. A clause partly outside the braces has no join to read the rest by; a dependent runs to the end of its sentence, so a brace can't end it; and one island per clause keeps the edges easy to hear. Put the stand-in's clause first, outside the braces, or start a new sentence | scope-islands.md |
| D-96 | A wiped amount as a list label: a zero with a digitless exponent on `ra` or `ru` under `/x/` (`xramowal`, `xrumowal`, `xramowul`, `xrumowul`). Parser: `discourseZeroAmount` | under `/x/`, `ra` and `ru` say how item N stands toward the other points, and a wiped amount is no N, so it numbers no item. The struck point is the rank annihilated, `xromowal`, and a zero with exponent digits (`x+0e-1`) still reads as `x+0` does, with its place stated | special-values.md |
| D-97 | An amount landmark as a list label: plus or minus infinity and the hair over under `/x/` (`xrawal`, `xruwal`, `xrawul`). Parser: `discourseAmountLandmark` | a list label places one point, and an unbounded or hair-over amount places none. The last point is `xrowal`, the starting point `xrowul`, the joke late point `x#1e`, and `xruwul` (*just before that:*) stays the one amount landmark under `/x/`, a step back in the telling | special-values.md |
| D-98 | A restrictor with no occasion before it, other than the eight bare ones (`hal`, `ham`, `hual`, `huam`, `har`, `her`, `hur`, `hor`, and the same eight on `/w/`): bare `hel` / `hem`, `hael` / `haem`, `hul` / `hum`, `huel` / `huem`, `hol` / `hom`, `haol` / `haom`, `hoel` / `hoem` and `huol` / `huom`, on `/h/` or `/w/` (`zazozon vowurol hol.`, `zazozon wel guzemel.`). Parser: `bareRestrictor` | with no occasions two readings compete: the restrictor's empty list, as bare `hal` is *never* and bare `hual` *always*, and the matching standalone join (`zel` *no options*, `zael` *nothing more needed*, `zuel` *anything goes*, `zol` *no favorite*, `zaol` *in no particular order*), so a listener can't tell which is meant. Each sense a speaker would want has its word: `hal` *never*, `hual` *always*, `her` *anytime*, `hor` *at the preferred time* | more-occasions.md |

## Rejected alternatives

### Comparison bars

**No named -n bars.** A closed list of standards (root + **-n** under `/z/` `/d/` `/b/`) repeated what the stance words already say. It also hid *how you know* the standard, and it needed a placement rule to keep sake bars apart from judgment bars. Each old bar maps onto a stance:

| Old bar | Say instead |
|---------|-------------|
| Typical, Average, Social / Professional, Everyone | PATTERN `thubom` (population in `/b/` when needed), REQUIRE for a custom or rule, or a superlative |
| my standard | REQUIRE `hwuvom`, or the attitude `theguyom` |
| Best-effort | ABIL `hodaxal` |
| the nine sake bars | the met sake word (`thudatham`, `thobatham`, …) |

### Contrary to a stance (`uom`)

The stance after `uom` must have content the event can contradict: a norm, an intention, a wish, a hope, a report, or an expectation. Of the speaker attitudes only hope is taught there (`uom theguyom`, *against my hopes*): it names an outcome that was still open, and the solver writes it as it writes a plan. The parser rejects other stances (`zoneKind`). Those cells, the other speaker attitudes among them, are open in [unassigned-reserved](unassigned-reserved.md).

### Whose plan or decision

Someone else's plan or decision goes through a holder seam (`thebamazozon thagom`), like a want (D-46). Rejected:

- **A `/b/` owner after PLAN or DECISION** (`thagom blalazun`). It names whose plan it is without saying how you know, and it made PLAN's one `/b/` hold either the owner or the date, so a dated plan with an owner needed a time hinge. With the holder, PLAN's `/b/` is only the date.
- **PLAN and DECISION as one word.** At their soft defaults both said only *intends to*, but preparation (do backups exist?) and firmness (can it still change?) are separate questions, and each guards a different failure: not anticipating setbacks, and locking in a choice. One word has room for one ending scale. They stay two words, with PLAN on a later act and DECISION carrying no time.
- **`-m` read as a firm claim for your own plan.** `-m` stays *unstated* everywhere, DECISION's `thogem` included. On your own word it carries only an implicature, because you know the answer: for PLAN, *no backups yet* (else `thagol`); for DECISION, *can still change* (else `thogel`). How long a want lasts is a self-prediction, so no implicature is taught for WANT.

### Stand-in dependents

A dependent runs to the end of the written sentence, so `dorl P xol Q` is *whether P or Q*. Rejected: a join that closes everything before it, main clause included. That left *whether P or Q* with different subjects no route except asking the question and pointing back with `derth`.

### Channel frames

- **No reset at every turn.** A bare answer, a check-back, a call, an interjection, and a narrator's own question all sit inside a story. A question or command already keeps the frame off its own body (a channel in a question is the listener's grounds), so it needs no reset to stay clear of it.
- **No reset at a topic change.** A story moves from one person to the next; topics keep no stack, so a return could not restore the frame; and `xevewom` *next* is how a narrative sequences. Only `xavedam` *by the way*, a digression, ends it.
- **No frame shared across speakers.** A frame is one speaker's evidence. A reply that ended it would cut off a story the first speaker is still telling, and a reply that inherited it would claim evidence the replier does not have.
- **No carried frame for a time hinge's offset.** A signed offset on a hinge still needs a channel in its own clause, so each clause shows its warrant to a reader who starts there.

### Deduction

- **No negative DEDUCED channel** for *that doesn't follow*. A channel says how you know a claim; a "does not follow" channel would deny a link instead, its endings would need a second meaning, and it would cover deduction only. A stance join between the hinge and `blarl` (`thanam thohem thul blarl`) denies the link and also gives *not because P* for any clause grounds.

### Holders

- **No free holder word or hosted `/b/` holder.** Fusing the holder onto a warrant makes a warrant-less attribution unwritable, even where no parser checks it.
- **No `th` seam (`theyothazozon`).** It drops the grade. A consonant + `th` cluster (`thevemthazawan`) is illegal mid-word.
- **No text order between the seam word and anything the holder owns.** A motive or feeling word before the seam word would cover it, making the holder's motive the reason for your own access to their view, and the usual sentence-final seam word would read as how you know a claim that already sits under the holder's stake. The same holds for every other word the holder owns: *not*, *never*, MAY, a hinge or the holder's surprise before the seam word would read as scoping over your own access to the holder's view. The seam word is yours and marks where the holder's view begins, so it covers every word the holder owns, wherever it sits (decided 2026-11-25, widening the sake-only rule). Two words of one mind, both yours or both the holder's, still follow their own rows.
- **Recognition by spelling.** A `/th/` word that begins with a closed host root, then `l` / `m` / `r`, then a vowel, is a holder. This is safe only while no published root has that shape: respell a new root of that shape rather than add a special case.

### General claims

- **No universality moods** (COMMON, UNCOUNTERED, FORMAL, NATURAL, RULE: `ogulu` / `ebebu` / `ale` / `alede` / `abedu` on `/th/`). Each mixed two jobs the language keeps apart: how far a claim reaches is the fence or restrictor, and what it rests on is a channel.
- **Open -m never asserts an amount.** Rejected: *just about everything* / *hardly anything* for the empty forms (`zam`, `zuam`, `ham`, …). Those readings assert an amount -m never states, and they made the counting forms read unlike deny, menu, and rank. Ageben does not split *I have not checked* from *I know of exceptions but am not listing them*.
- **The kind itself is `zuan` + SHARED kind.** Rejected:
  - `zalenem` + kind: it names the label or category, not the lineage (*the cat category was domesticated* is wrong).
  - **-n** on the kind root: `zogozen` is a creature named Cat.
  - **-nx**: a named team.
  - Recipes alone: *domesticated*, *invented* and *evolved* do not reduce to claims about members.
- **The kind itself takes no collective `-x`.** In a clause whose subject is `zuan` + kind, the verb and its adjectives stay singular (`zuan gogozel vezuvelx.` and `zuan gogozel gedozemx.` are not sentences). The kind is one individual, so there are no members acting together. *All the cats together* is `zual gogozel` with `-x` on the verb.

### Kind indefinites

Role letter + `w` + knowledge vowel + kind letter + a standalone join (`zwayer` *someone; I don't know who*, `zweyual` *everyone we know*, `hweral` *never, in the times we both know*) is retired.

- **The kind letter** mostly made one word of what two already say (`zeyel zar`, `zul geyel`). It also made a root tail, otherwise a memory aid, into grammar.
- **The knowledge vowel** was optional, and plain `zar` stayed the default. A route with an extra clause is just as optional, so nothing is lost on how often people mark who knows which one, only length. A real question is plain `yel … bar`; *remind me* takes MEMORY on the question, and a choice PLAN; *I know who* is its own sentence (`zuwen vanam derl zar.`); *you know the one* is a resume with no antecedent (`zeyer`); *nobody I'll name* as a source is `thebam bleyel blar` plus that sentence; a shared-history *never* is the holder seam (`hal thevumayan`); *everyone we know* bounds the join with pair reach (`zual gwedanam blayan`). The quiz is a stacked question over a statement ([quiz](/more-turn-words#stacked-acts)).
- **The shape is wanted elsewhere.** Role letter + `w` + vowel + consonant is the shape of [role compounds and pointers](/roles#role-compounds).
- **Hooked joins tighten three of them.** *Everyone here* is `zemxual bluwen`, *people anywhere* `zexuam blual`, and *never, over a stretch the speaker names* `huxal blarl` ([hooked joins](/hooked-joins#hooked-joins)).

### Hooked parts and the result

A role compound names a participant that sat in `/z/`, `/d/`, or `/b/`. Retired:

- **The scene, tool, goal, source, path, and bearer** (`doxezuvel`, `daoxaruyol`, `doexeruvol`, `duaxobuvur`, `duexowurol`, `zuoxarozum`). A hooked landmark sits in `/b/` behind its hook, so naming it from the slot would need the hook vowel too, which collides with the recipient (no hook) and with label reach. Every fix tried (a separate recipient part, merging the recipient into the goal) cost more than the forms are worth. Losses: a short form for an unnamed landmark (*wherever it happened*), and person nouns for the bearer and the beneficiary (*a theft victim*). A kind of place, tool, or time is an ordinary compound with a head root; a named landmark is resumed or pointed back to with its hook.
- **A separate result** (`daexoguyol`). What an event makes sits in `/d/` (*builds a house*), so the undergoer names it. Whether a verb's `/d/` is acted on or brought into being is a fact about the verb, and a verb rarely has both; a second spelling would make the learner pick between two parts for one slot. Loss: no spelling marks *this did not exist before*; the stem carries it.

### Role reach at the front {#role-reach-at-the-front}

A role word writes its label reach right after **`w`** (`zwuzeduyol`, `zwozeduyol`), and every role word picks one.

- **Reach is required.** A single fight gives *someone who fought* (`zwuzuvuvul`); calling someone *a fighter* (`zwozuvuvul`) is a separate, visible choice. Beginner opens with episode **`u`**, then practiced role **`o`**. Type **`a`** stays Intermediate, so the wide claim is never the first reading.
- **Written once.** A **`th`** reach after the stem (`zwuzuduyethel`) has no reading, so a role word never carries two reaches. Ordinary roots keep the **`th`** seam, so label reach is taught in two places: after **`th`** on other words, at the front of a role word.
- **Reach and ability combine.** With reach at the front, the ability vowel after the stem no longer competes for the same spot (`gwozeduyoxal` *can be a teacher, as a practice*).

### Stacked reach readings {#stacked-reach-readings}

A **`u`** reach pair reads like a join's *everything but* (**`u`** every scene, the second vowel set aside), and the other pairs read like extra-noun hooks, so **`ae`** is *over*: the label belongs to the situation, not the person ([predication](/label-seams#reach-stacks)).

- **`ae` is not *this time, toward this one*.** That reading was plain **`u`** + **`e`**, the only non-**`u`-first** pair that ignored its hook. The situation reading targets the commonest labeling bias (character blamed for what the circumstances did), which **`thu`** only limits in time. Loss: *this once, to Alazun* takes **`thu`** with a plain recipient, or two words.
- **`uo` is off duty, not refusal.** Setting the role aside presumes it; refusing it denies it, and one spelling cannot do both. Denying a label is **`gul`** after it.
- Rejected: **`ae`** as *on paper* / *by title* (the hook's footing reading), which reads oddly on adjectives (*officially angry*).

### Hook prefixes {#hook-prefixes}

A hook prefix (`guoxuvuvul` *anti-fighting*, [hooks.md](/hook-compounds#hook-prefixes)) takes the role letter + vowels + **`x`** shape that role compounds left when they moved to **`w`**.

- **Reach stays optional** on a person noun (`zuoxuvuvul` *an opponent of fighting*), unlike a role word (D-40). A role word names a part in an event, so a bare one would turn one act into a trait. A hook prefix names a stance toward its stem, not a part someone played, so there is no single act for the label to inflate. The **`th`** seam after the stem still says the reach (`zuoxuvuvuthol` *a committed opponent*, `zuoxuvuvuthul` *against fighting this time*). Rejected: required reach at the front, as on role words, which would put two vowel slots before the seam and spend a letter on every prefix word.
- **The -m zones get `mx`.** Leaving the zones without prefixes would lose *contra-*, *inter-* (*amid*), and *para-* (*near*). The **`m`** is the letter that marks the zone on the free hook (`uol` → `uom`), so `uomx` reads without a new rule. Cost: a syllable-final `m` mid-word, the same one an approximate [numeric prefix](#numeric-prefixes) uses (D-57 for why not `lx`).
- **Slots.** A prefix word fills `/ɡ/`, `/z/` `/d/` `/b/`, and `/h/`. `/v/`, `/w/`, `/th/`, `/x/`, and `/y/` have no reading yet ([unassigned-reserved](unassigned-reserved.md#hook-prefixes)). A hook prefix names a stance toward its stem, and a verb would have to say which act carries that stance (opposing, campaigning, refusing), which the hook does not tell.

### Hooked joins {#hooked-joins}

A hooked join (`zexual blohahal` *everyone at the house*, [hooks.md](/hooked-joins#hooked-joins)) takes role letter + hook vowels + **`x`** + a join, the slot role pointers left when they moved to **`w`** and that hook prefixes leave open (a prefix stem is a root).

- **Hook first, as on a hook prefix.** The hook comes before the seam and its **-l** goes unwritten, so a learner who reads `guoxuvuvul` already knows where the hook is. The two read their right side differently: a root after **`x`** is the prefix's landmark, and a join after **`x`** is the word's head, with the landmark in `bl-` after it. The shape after the seam tells them apart. Rejected: the join first (`zualxol`), which would make the join a left piece of a compound, the opposite of every other **`x`** word, where the head comes last.
- **Only extra-noun readings.** The same vowels also mean *including*, *rather*, *instead*, and *except*, but those are set operations the join series already has (`zazozon zual` *everyone but Azozon*, `zur` *someone else*). Reading them inside a hooked join would make one spelling ambiguous between a bound and a set operation, a cost, not just a second route.
- **`a` and `u` stay spatial.** `zaxual bluvayal` is everyone inside the family's space and `zuxual blanaham` everyone who came from the town. Membership and origin as identity are of-relations (`gobom`, `gaham`), which already bound a join as SHARED. Reading `a` as membership or `u` as origin would give one hook two pictures, chosen by the landmark's meaning, which the parser and the learner cannot see.
- **Time readings come from the `/h/` hooked join, and `blarl` marks the time.** On the `/h/` join they bound which times a restrictor covers, and the time reading is fixed by the slot. A free hook takes that reading only with the stand-in `blarl`: the eight hooks with an `/h/`-join time reading (`al`, `uel`, `el`, `ul`, `oel`, `am`, `em`, `oem`) take `blarl` with it, and the next sentence names the time ([hook on a time](/hooks#since), [bounding a time](/hooked-joins#hooked-joins-time)). With a `bl-` noun a free hook keeps its own reading, since whether a noun names a time is something the syntax cannot see; the event's own time takes the time hinges. For the same reason a time point-back takes only structurally marked time landmarks (a time hinge's `bl-` word, an `/h/` hooked join's landmark, a `blarl` in either).
- **A hooked join may be a hook's landmark.** As the landmark of a hook it takes `bl-` like any landmark (`zodozel vezuvel al blaexar bledohel.` *in something on a table*); anywhere else a hooked join is never a hosted `bl-` word, since nothing else hosts one by position (D-22).
- **Point-back by the hook's own -r.** `r` before the seam is allowed only on the hooks whose free **-r** points back (`ar`, `aor`, `er`, `ur`, `uer`, `or`, `aer`), so the reading is the one the learner already has. A hook prefix takes no `r` before its seam (`gorxawahal`): its stem is the landmark, so nothing is left unsaid to point back to.
- **Only hooks fuse with a join.** A number body or a role-compound stem before **`x`** + a join (`zragexual`, `zwazuduyexual`) has no reading. A free number or a role compound after a join is already a SHARED `/ɡ/` with one reading (`zarx gragel` *some three people*, `zual gwuzeduyol` *everyone who teaches*), so there is no clause-extra reading to escape, which is the hooked join's only job. Their meanings also do not carry over: a numeric prefix describes the kind named by its root, and a join has no root; a role compound has no seam, and a join after its stem would become the head, giving mid-word **`x`** a third reading.
- **Mid-word `r` before `x`.** It widens the singable-shape exception from the `m` before **`x`** to the `m` or `r` before **`x`**. Accepted: point-back stays one short word, and `rx` is already said at the end of a word (`zarx`), so the sound is not new. The word break against `zarx ar` is carried by first-syllable stress, as for hook compounds.

### Numeric prefixes {#numeric-prefixes}

A numeric prefix (`zragexezuyol` *a three-part dialogue*, [numeric-derivation.md](/numeric-derivation)) puts the number body before **`x`** and the root; D-58 closes the root-first shape.

- **The seam marks approximate.** Plain **`x`** is exact and **`mx`** is approximately that number, as **-m** is on a free number (`gragem`). The final ending is then free to pick the root's sense, as on every **`x`** compound. Rejected: approximate on the final **-m** (the old reading), which would leave the root's sense nowhere but a mid-word join letter.
- **One prefix family.** With hook prefixes, the left of the seam says what kind of prefix it is: hook vowels name a relation to the stem (an *anti-war* stance is not a war), a number body names what kind of stem it is (*a tri-dialogue* is a dialogue). Both use **`x`**, and both use **`mx`** for their **-m**. A number body starts with **`r`**, which no root, hook vowel, or role marker does, so the two never collide.

### Pointers in a seam {#pointers-in-a-seam}

A role pointer is no holder and no viewpoint lateral's facing anchor. Its stem opens with **`w`**: after a holder's grade letter that `w` ends a syllable mid-word (D-56, as for a tag), and after a lateral's **`th`** it makes a `thw` cluster. A resume of the person says the same (`theyomazozor`, `hewuhothazozor`), at the cost of spelling their stem.

### Pointer and number letters {#pointer-and-number-letters}

After a role letter, **`w`** opens the closed-word family (pointers, tags, role compounds, say words) and **`r`** opens a number word. Rejected: swapping them, so that `r` would match the resume **-r** in pronoun words (`zruzer`) and numbers would take `w` (`gwagel`). No role letter is `r`, so a number never collides with another word, even as a citation. With `w`, a number on `/w/` would start with a doubled `ww`, and a number citation would read as a `/w/` word: `rar` *some number* would become `war`, the restrictor *sometimes*. The swap would also move the most frequent pointers onto the hard `zr` cluster.

### Names and their instances

One of a name is **-ln** (span `^@`). Rejected:

- **-l:** on a native root it is already the root's own sense (`dazozol` *a swan*).
- **-nx:** it is *name and associates*.
- **`dar` + `/ɡ/`:** under `yel` the join **-r** becomes a fill-ask blank.

### First person

Plain *I* is `uwen`, not your own name. A name for *I* left *I* and *you* unmatched (an example cannot know the listener's name), mixed name and pronoun in one sentence (`zSELFn … om buwen`), and modeled a habit that sounds childish or grandiose to most learners. The name stays where it is the form: a greeting, a conversation-length bid, introducing yourself, and a mention that must keep meaning you outside this conversation.

### Multipart names

A full name is the given name plus a family name on `/ɡ/` + **-n** ([word-endings.md](/proper-names#multipart-names)). Rejected:

- **`/v/`, `/h/`, `/w/` or `/th/` + -n as a name part:** each works on the whole clause and already has its own **-n** reading (a titled event, a named standard, a named scale), so a name like *Oguda Owoga* on `/v/` would read as *Oguda performs Owoga*. Names with grammar inside are titled phrases or spans.
- **`/ɡ/` + -m for belonging to a family:** **-m** is a root's published abstract sense, so a family-name root on **-m** could not be told from that sense. Belonging uses *whose* (`om` + the family).
- **`/ɡ/` + -n never hosts a `/b/`:** hosting is decided by position alone. An exception for one ending would fix only this case while every trailing adjective keeps the same trap; the recipient's usual place after the verb avoids it.
- **The length bid on the family name:** **`x`** + vowel on `/ɡ/` is ability, so the bid goes on the given name.

### Spans

**A span is written only.** The spoken open, close and resume served only speech-to-text, which does not exist, and they cost the TYPE and EDGE vowels, three close words and a spoken `/y/` span. Revisit only with real speech-to-text.

### Stacked vowels

Only the six standard stacks exist (`ua` `uo` `ue` `ao` `ae` `oe`), always in the order **u**, **a**, **o**, **e**. A reversed or extra pair is too easy to confuse by ear with its standard twin (`eo` vs `oe`).

**Stacks have their own order, not pitch order.** Each vowel keeps its pitch in a stack, so every stack is a small melody, and stacks are worth telling apart by ear. In pitch order (`u e o a`) every stack falls, and `ue`, `eo` and `oa` are all one-step falls that differ only in height. Contrast needs falls and rises mixed, so the order must go down in pitch and back up. All six orders that keep **u** first (the `u` stacks carry **u**-first readings) were scored by close pairs: two stacks whose start and end are each within one pitch step.

| Stack order | Stacks | Close pairs | Falls exactly on the **u** stacks |
|-------------|--------|-------------|------------------------------------|
| `u e o a` (pitch order: all falls) | `ua uo ue ea oa eo` | 10 | no |
| `u e a o` | `ua uo ue ea eo ao` | 8 | no |
| `u a e o` | `ua uo ue ae ao eo` | 6 | no |
| **`u a o e`** | `ua uo ue ao ae oe` | **5** | **yes** |
| `u o e a` | `ua uo ue oe oa ea` | 5 | no |
| `u o a e` | `ua uo ue oa ae oe` | 3 | no |

The ranking is the same in semitones (0 / 3 / 5 / 7) as in steps. An order with **o** before **u** (`ua ou ue ae oa eo`) has no two stacks one step apart at either end, but its preferences run in a circle, so learners would memorize six pairs instead of one order. The alphabet's vowels follow the same order, so a stack is always in alphabetical order.

**A fall marks the u stacks.** `u a o e` is the only order that puts the three other vowels in rising pitch (`a`, `o`, `e`), so every **u** stack falls and every other stack rises. A **u** stack is the undo or set-aside member of its family, so the contour's direction, the pitch cue that best survives quick or flat speech, carries polarity ([phonology](/phonotactics#phonotactics)).

**Direction outranks the close-pair count.** `u o a e` scores best (3 close pairs to 5), and it differs from `u a o e` in one stack only: a small low fall `oa` (3 → 0 semitones) where `u a o e` has a small low rise `ao` (0 → 3). Of the five pairs that stack is in, three become clearer and two less clear:

- **Clearer:** against `ua`, `uo` and `ue`, the stack now runs the other way. The count missed the worst of the old pairs: `oa` and `uo` (7 → 3) have the same shape, a fall of 3 to 4 semitones, only about 3.5 semitones apart in height. That pair crosses the **u** line, so a slip flips the meaning: *sure* heard as *not that*, *picks* as *bars*, *on this pair* as *except this pair*.
- **Less clear:** `ao` against `ae` (same start, ends 2 semitones apart) and against `oe` (rises of 3 and 2 semitones, about 2.5 apart in height). `ao` and `oe` are now the closest pair in the system, and the three rises crowd together, more so for a speaker who flattens the low end of the range, where `ao` starts. Both pairs stay on one side of the **u** line, so the worst slip keeps the polarity: *sure* heard as *true* or *I won't answer*, *on* as *using* or *toward*.

Vowel sound still separates every pair, so the crowded rises cost something only when the vowels are also half-heard. Removing a same-shape pair that crosses the **u** line, and giving polarity the strongest pitch cue, was judged worth two close pairs inside the non-**u** side.

**A polar particle reads by its first vowel.** Alphabet order matches the family ranking (undo, then accept, then pass), so the first vowel of a polar pair names its family ([questions](/polar-inventory#the-six-polar-words)). Under `u o a e`, *sure* could not start with its accept vowel, and a pair would have to be read by which vowels it has.

**e comes last, not o.** In a rank join stack the last vowel names the move and the first adjusts it, so every rank join ends in **e** (`e` `ae` `ue` `oe`). Spelling the tie `eo` would make it the one rank join that does not end in **e**. With **u** as /ʉ/, `oe` vs `ue` is a clear contrast, so the sound gives no reason to move **o** last.

### Closed-root endings

- **-r on a closed root** is the family's own **-r** where it defines one (a settled-to-passing grade, or the *because* share). Everywhere else it is the whole-stem resume (`thoher` *in that case*), so giving such a family an **-r** grade would take away a live reading.
- **-n on a mood root** is an ordinary proper name. There is no named-mood overlay.
- **-n on `/y/`** calls someone, so the act and polar series have no named-formula interjection.
- **-r on the act series** is the *for now* act (`yar` *as things stand*), so no `/y/` word is a fill-ask blank for the act itself (*are you asking or telling?*).

### Hooks and relations

- **One range series on every ordered line.** `oel` *through*, `uel` *through, B left out*, `ual` *outside*, `uol` *strictly between* and `aol` *in turn* range people, days, chapters and numbers alike. Between numbers `al` / `ul` keep *including* / *except* (*apply option 3, including option 5* is a real use for labels). Rejected:
  - **Teach a number-only family beside the range hooks** (`al` *through*, `ul` *B left out* between two numbers, as before). `ul` is *from* as an extra noun, so *from 3 to 5* guessed as `zragel ul zrazal` parsed and silently meant *3 up to but not 5*; one spelling read two ways by whether both ends were numbers; and only numbers had a half-open range.
  - **Add `uel` but keep `al` / `ul` as number twins of `oel` / `uel`.** That fixes the half-open gap but keeps the silent *from* misread and the two readings of `al`.
  - Cost accepted: extra-noun `uel` is *through*, so a learner who writes *Azozon through Ahelan* as `zazozon uel zahelan` gets a half-open range. The other range hooks split the same way (`oel` *toward* / *through*), and the page has a Compare-with line.
- **Range `ual` is *outside* and `uol` *strictly between*** (with their **-m** / **-r** / **-n**). Extra-noun `ual` is *out of*, which invites *outside* as the range guess; the other way round, that guess parsed and named the inside. Extra-noun `uol` *against* suggests neither, so it takes the reading left over.
- **A hook right after a landmark is always an extra noun on it, never a range** (`al blohahal oel blobewol` is *in the house toward the pencil*). Rejected: letting the range vowels make a range there, as the parser once did. The reading then hung on the vowel, and the learner could not tell until hearing it; the one taught rule covers every vowel. The role letter after the hook decides: a `/ɡ/` number there ranges the landmark's own number (`al blurahal g_3 oel g_5` is *in rooms 3 through 5*), since `g_5` is `/ɡ/`, not `bl-`. A range of named landmarks is open in [unassigned-reserved](unassigned-reserved.md); *from X to Y* is `ul blX oel blY`.
- **No `ol` / `om` / `or` possession series by time horizon** (`rejected/el-em-er-possession.md`).
- **No co-agent, opponent, or beneficiary part:** those were not given a part consonant. Co-agent is rare as a kind and the join-relation *with* covers it; an opponent is usually the undergoer; a beneficiary overlaps recipient, and *for* is the hook `ol`.

### Sake inventory

- **Understanding is its own sake, not part of competence.** Boredom with an easy task is competence met and understanding unmet, and the two call for different help. Novelty for its own sake stays under pleasure.
- **Surprise is not a sake.** It is the MIRATIVE (`themem`), a closed `/th/` mood apart from the eight channels: it says nothing about how you know and stacks with a channel.

### Feeling words

The tail of a feeling word is an urge and a duration ([feeling word](../grammar/beginner/how-you-feel.md#feeling-word)). Rejected alternatives:

- **A placement vowel (where the feeling sits).** Every feeling is inside you, so a slot for *inside* versus *around you* says little; the vowel is better spent on which way the feeling pulls. The mood of a situation is said by making the situation the stimulus.
- **A motion ending (still, flowing, surging).** The last ending says how long the feeling lasts instead. That suggests what to do (wait it out, or give it attention), and it reuses the settled-to-passing scale every other sake ending uses. A wave is **-r** FLEETING.
- **An arousal or sensation slot.** Strength stays on the degree word, and a body sensation is ordinary noun and adjective grammar.
- **A vicarious urge (feeling on someone else's behalf).** It said the same thing as whose stake, and it competed with whose stake for the one `/b/`.
- **Two `bl-` words on one feeling word.** A feeling word takes one: the landmark after an urge that moves you, whose stake after STAYING, HELD, or UNPLACED. Someone else's stake with a landmark urge takes two sentences (`thunathul blazozon. thudathumoem blazozon.`), which keeps what happened to them apart from what you feel. A second `bl-` has no host (D-22).

### Experiencer adjectives

No adjective for someone else's feeling: it would bypass the holder warrant. A noun with a lone feeling and no verb is no sentence; *uneasy that Alazun is here* is the existence clause `zalazun vuzuvem thuwathuruer`. Someone else's objectless feeling goes through a holder (`thuwathuruer theyomalazun`).

**No default reading of a motive as the actor's own.** A motive word on someone else's act stays your stake, as every sake word does. Reading it as the actor's reason would state what is in their mind without a warrant. Someone else's motive goes through a holder (`thawethom theyomazozon`), as their feelings do. The same holds for prescription: plain `the` is advice for your stake, and advice for the advisee's own good names them in `/b/`.

### Young and sexed animals {#young-and-sexed-animals}

*Puppy*, *mare* and *ewe* are the animal's root plus a `/ɡ/` adjective (`zodozel gohoyol`, `zohazol guvugel`), taught in [young, male and female animals](../grammar/say-people-places.md#young-animals). Two alternatives were rejected:

- **A live `x` compound** (`zohoyoxodozel`, *child* + *dog*). A compound's left root narrows the head without saying how. The dictionary's *baby* + *room* is a room **for** a baby, so *child* + *dog* reads as *a dog for children* just as easily as *a young dog*. The adjective says the dog **is** young. The compound stays legal, but it is not what the recipe teaches.
- **A dictionary row per English word** (*puppy*, *mare*, *gelding*, *cygnet*). Age and sex are properties of one animal, not kinds of it: a puppy becomes a dog. Rule 1 of [when a compound earns a row](procedures/lexicon.md#when-a-compound-earns-a-row) keeps out a thing plus a property. Rows would also add hundreds of English-specific words that one pattern already covers, and the [kin words](../grammar/say-people-places.md#kin-words) say sex with the same adjectives.

### Denying a list

A **u** join after a closed list denies the list as a whole: it is single-item *not X*, with the list as X (`val vul` *not both*). The rejected reading denied each item and kept the list's vowel. It made `val vul` a second *neither*, it made `vol vul` say the same as plain `vel`, and it left *not both* with no form.

### A say word over a list

A say word over a list or an *every* applies to each member, whatever its answer ([say reach](../grammar/intermediate/permission-consent.md#say-reach)): `zazozon zalazun zal vowurol hwuvul.` forbids each walk. *Not both* is a requirement over a whole-list denial (`zazozon zalazun zal zul vowurol hwuvol.`). Rejected:

- **A ban over the joint act.** The say word covers the whole listed thought, and forbidding *both walk* only forbids that both do, so a joint ban is sound as scope logic, and it is how the solver first read it. It was a learner trap: an English speaker reads *Azozon and Alazun may not walk* as a ban on each, and the list rule had one exception, for one answer.
- **Every say word reads a list jointly**, each member only through an *every* fence. It makes permission over a list stricter than any English speaker expects, and a named list can't take the fence.

### A speaker attitude and the holder

A speaker attitude (`theguyom`, `thewemum`) stays yours inside a holder's clause, where every other `/th/` mind word is the holder's (D-46): it is a remark on the whole claim, as a speech move is, while a holder's mind is content inside the claim. Rejected: **an attitude through the seam**, so that `theguyom theyomazozon` would be *Azozon hopes*. Someone else's hope is their want, so the holder with WANT already says it, and a holder clause already leaves the event unasserted. The rejected reading would lose your own attitude on a clause that reports someone else's view (`theyomazozon … theguyom` *I gather Azozon thinks so, and I hope so*), which would then take a second sentence, and it would make an attitude word mean two things by what came earlier in the clause. [Speaker attitude](../grammar/intermediate/feelings.md#speaker-attitude) states the reason, and [what the holder covers](../grammar/intermediate/holder.md#what-the-holder-covers) cites the holder with WANT, since the path teaches both after the attitude.

### A sake word as yours

A sake word on `/ɡ/` also says the noun is yours, and a noun that is not yours takes the `/w/` sake word with `goyom` ([personal possession](../grammar/beginner/sakes.md#personal-possession)). Rejected: **a sake word that says only that the noun serves the sake**, with ownership by `gegunum` as for any noun. Tying a sake word to what is yours points the evaluation at your own things: gratitude for what you have (a met sake) and minimalism about it (an unmet sake), rather than judgments of others' things. It also keeps an evaluation of someone else's belongings marked as your reaction, not stated as a fact about the thing, the same guard against a hidden evaluator as D-16.

### Fault on the *because* hinge

`thahul` is fault, and the *because* endings are graded by their traits ([fault](../grammar/beginner/fault.md#fault)): `-l` the firmest claim about the reason, `-m` plain cause, `-r` one share. *Only because* is the hinge stack `thebem thahum` (`hingeStack`). Rejected:

- **`thahul` as *only because***, with fault said another way (a stance on the reason plus a could-have-done-otherwise marker, which would need its own design). It makes the hinge's endings match the other hinges', but it moves fault from one ending away from the plain cause to a longer form, which makes the two-part fault test, the guard against hindsight and blaming the person, harder to apply; and *only because* gains nothing the stack lacks.
- **`thahul` as a listed exception to the ending grades.** The grade reading already covers it, so a learner keeps one rule for the ending.

### *Make* with a person

CAUSE with no hinge takes the causer, a person, as its own `bl-` word (`zalazun vezuyol thewom blazozon.`, [make](../grammar/intermediate/cause.md#make)), although after a *because* hinge the cause is the act, not the person. Rejected: ***make* only as `thewom thahum blarl`** + what the causer did, with no person after `thewom`. Naming who makes someone act is honest about agency and claims no fault; the act-not-person guard belongs to the *because* hinge and fault, which keep it.

### An adjective resumed as a noun

`zerulor` after `gerulol` is the property as a thing, *that quality* (`zarowel gerulol. zalazun derulor vayebel.` *A radio is red. Alazun sees that red.*), not *the red one*. Reading it as the one that has the quality was rejected:

- every recast table follows one rule, that a recast keeps the referent and changes only the role, and this reading would break it for adjectives alone
- *that quality* would be left with no form that points back to it
- it would need a rule for which bearer is meant when two things have the quality

*The red one* is `zar` with the adjective resumed on `/ɡ/`: `zarowel gerulol. zar gerulor vozumul.` *A radio is red. The red one screams.* ([resuming in a different role](../grammar/intermediate/resume-sense.md#resuming-in-a-different-role)). The cost is a word that parses and means something other than what a learner may reach for, so the recipe page shows both forms side by side ([cross-role inventory](../grammar/say-people-places.md#cross-role-inventory)).

### Left fences

Joins once opened their list: the join came first and the items after it. The listener then had to find where the list ended to know how many items it had, and the join's meaning depends on that count. One item under a negation join is *not X* and none is *nobody*; one item under a rank join is a superlative and two are a comparison; a list is something else again. With the join at the end, the count is known when the join arrives, so the join is read once. The listener also needs no marker for where a list starts: nouns of one role and verbs never stand side by side outside a list, so a second one starts it, and only stacking words (adjectives, adverbs, stance words) and lists of one wait for the join. No left-bound *not* and no bar marker were added for the same reason. Grammar pages teach only the right-close fence; this history stays here.

### Digit syllables

The digit table is built from two rules, consonant blocks and a vowel cycle that climbs the [vowel pitches](/phonology#vowel-pitch), rather than English cues (*one*, *duo*, *zero*), which left 4, 6, 7 and 8 with no cue and caught none of the likeliest mishearings.

- **Consonant blocks:** the stops `b d g` (1–3), the breathy sounds `h z v` (4–6), and the four word endings `r l n m` (7–0).
- **Scale cycle:** digit vowels run `a o e u` from 1, lowest pitch to highest, as scale degrees do. 1 is the lowest note, 5 starts the next round, and 0 counts as the tenth digit. Letter names keep the opposite-vowel rule, so they walk the scale down.

**Confusion test.** Each digit consonant has one vowel, so 30 of the 40 consonant + vowel pairs are not digits. A consonant pair that is easy to mishear must not share a vowel, so the mistake lands on a non-digit:

- **Hard pairs** (must differ): m/n, d/g, b/d, b/v, l/r, b/g, v/w, r/w, l/n, v/z, v/h. Place of articulation is the weakest cue in noise (Miller & Nicely 1955). Common second-language merges: l/r (Japanese, Korean), b/v (Spanish), v/w (German, Hindi), l/n (some Chinese varieties).
- **Soft pairs** (avoid when free): d/l, d/n, d/z, b/m, g/h, l/y, r/y.

The test covers digit pairs and digit–filler pairs. The exponent filler is checked on `a` / `u`, and the points filler `y` on all four vowels. The table passes every hard pair and every soft pair between digits. `y` still shares vowels with `l` and `r`, which no filler that uses all four vowels can avoid. A unit test pins the pairs (`src/tts/numbers.test.ts`).

**Fillers `w` + `y`.** Inside a number word, digits avoid `th` (the group separator) and `x` (the seam and plural). That leaves twelve letters for ten digits and two fillers. Keeping `y` keeps the points syllables. `w` and `y` are the two rarest first consonants of ordinary roots, so the [number pegs](../grammar/pegs.md) keep every 00–99 cell filled.

**Consonant order.** With a scale cycle from 1, digits 4 and 8 take `u`. `v` and `r` cannot sit there: `vu` and `ru` are hard pairs (v/w, r/w) with the exponent filler `wu`, and `ru` is also the negative marker. So `v` takes 6 (`vo`) and `r` takes 7 (`re`), which leaves `h` on 4 and `l` on 8 and keeps `m` on 0, clear of the soft d/l, d/n and b/m clashes. Within the stops each digit moves further back in the mouth; within the breathy sounds each moves further forward.

| Design | Hard pairs | Soft pairs | Pitch gap on test pairs (sum) |
|---|---|---|---|
| `u a o e` from 1, `b d g v z h l r n m` | pass | pass | 27 |
| `a o e u` from 1, `b d g v z h l r n m` | fails v/w, r/w; 8 is the negative marker `ru` | pass | — |
| **`a o e u` from 1, `b d g h z v r l n m`** | pass | pass | 19 |

The pitch gap is lower because a scale puts neighbouring digits on neighbouring pitches, and neighbouring digits are the most confusable consonant pairs (`b`/`d`, `d`/`g`, `m`/`n`). Their vowels still always differ, which is what the confusion test requires; only the pitch backup on top of it is smaller.

**Rejected:**

| Alternative | Why not |
|-------------|---------|
| Vowel cycle `u a o e` from 1 | It climbs from 2 to 5 and from 6 to 9, but 1 is the top note, so digits are not scale degrees |
| Exponent filler `we` / `wo`, so `vu` and `ru` could stay digits | Loses the *add* / *undo* cue of `wa` / `wu`, and digit 8 would be the negative marker `ru` |
| Counting down the scale (`u e o a` from 1) | Counts, ranks and scale degrees all go up |
| `b` + `y` fillers, the other letters reordered | Passes digit–digit pairs but not the filler: the exponent vs a `g` digit on the same vowel. No order that follows one principle passes both. |
| Base 5 (five consonants; a rounded vowel for 1–5, `a` for +5) | A misheard vowel gives a valid digit off by five, and nothing in the syllable catches it. |
| `r` as the exponent (`ra` / `ru`) | The exponent follows the marker, so about 30% of number words would open with a repeated syllable (`grara…`). Dropping one gives a valid number with the wrong order of magnitude. |
| `n` + `y` fillers | `na` / `nu` is a hard pair with `m` and `l`, and every passing assignment then puts `r` on `ra` or `ru`. |
| `h` + `y` fillers | `h` is the weakest consonant for an exponent, and the best order has no rule. |
| `m` + `n` fillers | The two fillers would be confusable with each other (`na` / `ma`). |
| Place walk on `w` / `y` (`mu ba vo re lu za do ne gu ha`) | Puts `m`, the thinnest first consonant, on 1, the most frequent leading digit. Back to front puts `h` there. |
| Marker harmony (each digit copies the marker vowel) | Leaves no vowel redundancy to catch a misheard consonant. |

**Accepted costs.** `r` still sounds like a marker (7 is `re`, so *the 7th* is `grorel`); the marker always comes straight after the role letter, and taking `r` off the digits would make it the exponent. Neighbouring digits sit on neighbouring pitches, so the pitch backup between them is small. `wa` / `wu` is a weaker sign than a stop, and `wu` does not exist in Japanese. The weights come from published phonetics, not from tests with Ageben listeners.

### Letter names

A digit letter's name is its digit syllable with the opposite vowel, so the ten names walk the vowel scale down (`u e o a`). The four other consonants have no digit, so their names are chosen to carry on that walk: after `m` the cycle reaches `o a u e`, so the four names use each vowel once, and that fixes their alphabet order (`th w y x`). Which letter takes which vowel follows the confusion test above, applied to spelling aloud: a letter does not share a vowel with the letter it is most often misheard as.

- **`w` takes `a`.** `wu` blurs into one sound, and `we` / `wo` would pair with `ve` (v/w) and `ro` (r/w), both hard pairs.
- **`th` takes `o`.** /ð/ is misheard as /v/ and /z/, so `the` and `thu` would pair with `ve` and `zu`.
- **`x` takes `e`.** /ʃ/ against unvoiced /s/ is *shoe* against *sue*, so `xu` would pair with `zu`.
- **`y` takes `u`.** No confusable letter is left on `u`, and `yu` is the English *you*, the `u` cue.

| Alternative | Why not |
|-------------|---------|
| `we ya tho xu` in order `w y th x` | Breaks the walk after `m`, and keeps the v/w and z/x pairs (`we` / `ve`, `xu` / `zu`) |
| `wo tha yu xe` in order `w th y x` | Fits the walk, but pairs `wo` with `ro` (r/w) |
| `xu we tho ya` in order `x w th y`, the cycle starting over at `x` | Fits only by restarting the cycle, and keeps `xu` / `zu` |
| A syllable for each of the four in the digit direction (`the yu xa wo`) | They are not digits and are said nowhere; three are already other words (`the`, `yu`, `xa`) |

**Accepted cost.** Like every consonant + vowel syllable, the names overlap grammar words (`wa` the exponent, `yu` points, `tho` motive, `xe` *can't, for now*); a name is said only when spelling aloud or as a mention.

### Finger code

The [finger code](../grammar/finger-code.md) gives each letter a shape counted on the fingers, with a separate piano form and its own guitar strings.

**Handedness.** The hands follow dominance, not left and right: the consonant hand holds fourteen shapes, including the hooked runs and grace shapes, and the vowel hand holds four. Sign languages split the work the same way. Piano is the exception (the bass is always on the left, so the left hand plays vowels). A left-handed guitar mirrors the instrument, so the picking hand still carries consonants.

**Vowel hand sideways.** Four fingers is a shape on both hands (`u` and `h`), and a run from the pinky is hard to tell from a run from the index at a distance, so the vowel hand's fingers point toward the other hand. A sideways palm was rejected: seen edge-on, the raised fingers hide behind each other.

**Two forms (shape and piano).** In the air most people can't raise the ring finger alone, and a lone middle finger is rude, so shapes keep to runs. On piano, whole runs make clusters that blur by ear, so the keys strike the run's end. A run is fully described by its last finger, so the two forms carry the same letters. Hooking means nothing on a key, so the vowel hand's thumb marks it.

**Vowel shapes count up the pitches.** The vowel hand's shapes are runs of 1 to 4 fingers from the pinky, in pitch order from the lowest (`a o e u`), the way the digits count. Signing, touch, piano and guitar then share one rule, *more fingers, higher vowel*, and the left hand keeps its natural layout (pinky on D♯3, index on A♯3) with the struck key climbing as the run grows. The consonant hand counts from the index, so the only shape on both hands is four fingers, and its spares *pinky alone* and *middle + ring + pinky* stay unassigned because they look like vowels. The cost is pinky + ring for `o`, the hardest of the four shapes; the thumb holds the index and middle down.

| Alternative | Why not |
|-------------|---------|
| Vowel runs from the index | On the left hand the index plays the highest key, so a one-finger `a` would strike A♯3 and the piano would fall as the count rose. It would need either *fewer fingers, higher vowel* (shapes that count against the digits) or vowels on the right hand (consonants below them and a new piano layout) |
| Vowel shapes in alphabet order (`u a o e`) | The piano's finger-to-key layout would no longer match the vowel pitches |

| Alternative | Why not |
|-------------|---------|
| Frequency hand (single fingers for `z b g d h`, the next easiest pairs for the next letters) | Faster to play, but loses the count logic and must be learned as a table |
| One form everywhere: the piano layout | Raised in the air it gave `l`, `v`, `y` and `x` hard shapes, made `d` a lone middle finger and `a` a lone ring finger. Pressed into a palm, the receiver had to tell which single fingertip landed, which touch does poorly at speed |
| One form everywhere: whole runs on piano | About 2.7 notes per consonant; a quarter of consonants become four- or five-note clusters, and a listener can't tell four notes from five. `e` in the bass is a cluster around D♯3 |
| Separate shapes for `b y th x` (hooked index, crossed fingers, thumb–index circle, thumb + index + pinky) | Four unrelated shapes, and two failed by touch: crossed fingertips land like `d`, and the circle's pinch lands where the index would, so `th` felt like `v`. The plain-finger fixes made `th` / `g` and `x` / `l` differ only by which end of the hand the dots sit at |

**Piano.** Two keys a step apart sound harsh together, and on the black keys neighboring fingers are always a step apart, so no piano form presses two neighboring fingers; `v` is `z` + hook for that reason. The right thumb sits on F♯, the tonic of the black-key pentatonic: `z` is about 30% of onsets and the codas `-l` and `-n` about 75% of codas, so the thumb's key is about a third of all notes. The left hand starts on D♯, the only start where no beat sounds a second or a ninth. Tried by ear and rejected:

| Alternative | Why not |
|-------------|---------|
| Hooked runs as the run's end plus the next finger up, `v` as thumb + index, `x` as 2 + 4 | Three of the four neighbor pairs are whole steps |
| The same pairs with the upper key flicked | The step is still harsh, even briefly |
| Each beat's notes played one after another | Striking together sounds better |
| Consonants in the left hand, vowels in the right | Can be clash-free (consonants from G♯, vowels from A♯), but consonants on top sound clearer |
| Vowels from F♯ | Puts `e a u` on the tonic chord, but the hook mark then sits a step above `u` |

**Guitar.** The finger shapes don't carry over: a pentatonic scale puts two notes on each string, so some pairs would need one string to sound two notes. Open G keeps every consonant shape inside a G major chord. Standard tuning was tried first (consonants on open D G B E, vowels G2 A2 B2 D3): its open D and E are a ninth apart, it clashed on `r`, `n` and `x` and on many vowel pairs, and no four fretted bass vowels avoid a step with the treble strings. The vowels are E2 G2 B2 D3 in pitch order, not the piano's intervals (0 / 3 / 5 / 7, which would make `e` A2): no set at those intervals avoids a second or a ninth against the open G, B and D strings, and A2 sounds a ninth under every consonant on B. The guitar keeps the vowels' order; the piano is the pitch reference.

### Vowel pitch and the voice

[Vowel pitch](/phonology#vowel-pitch) gives each vowel a fixed pitch as backup to its sound. Once vowels own pitch, any other use of pitch competes with them, so each dial of the voice has one job: **pitch** carries vowel pitch and the `?` mark (a raised word); **loudness** carries word stress, the words never said quietly, `!` and `;`; **time** carries equal beats, held endings, rests at sentence edges, and `&`. The finger code already splits the work this way: beats and rests carry the edges, and a stronger beat carries stress.

**Sentence edges are rests.** Almost every edge is already a word the listener hears, so only the period (a rest) and a scope island (a break before and after) keep a voice cue, and that cue is time.

| Alternative | Why not |
|-------------|---------|
| Edges as register shifts (tone-language style: a period lowers the whole range, a turn resets it) | English-speaking learners would produce them as contours, a fall on the last syllable, which bends that syllable's vowel pitch. Pitch edges vanish in song and in the finger code; rests survive both. Every edge but two is already a word |
| A level pitch on list items before the join | A second word with the same role letter already says a list is under way |

**Stress is loudness.** Pitch belongs to the vowels and length to the beats: equal syllables are what make a rest countable. Rejected: stress by a pitch peak or a longer vowel (the English pattern), which would bend a stressed low `a` toward a higher vowel.

**Syllabic `l` has a fixed pitch** (+4 semitones, between `o` and `e`). Rejected: copying a neighbor's pitch. In `blral` the beat after it is the number marker's vowel; copying that pitch would blur the `l` into a long vowel and hide the extra beat that tells `blral` from `bral`.

**Rising stacks are not question-like.** A yes/no question is spelled with `yel`, and `?` raises a whole word's range; no contour means *question*, so a rising `ae` or `oe` is never heard as one.

### Letter codes

Letters in a `_` code are spoken one syllable each, and initials take each title root's first consonant ([letter codes](/number-markers#letter-codes), [initials](/initials#initials)). Rejected:

- **A separator per marker** (`tha`, `thu`, `the`, `tho`). `tho` is now the letter `th`. One `the` means *next group* in every number, with no choice to make on a stacked marker. The cost is that a hearer who missed the start of a long negative number no longer hears the sign at each break; long grouped negatives are rare in speech, and the sign is still said at the start. Keeping `thu` on negatives only would cost two separator syllables.
- **Leaving `th` out of codes and keeping `tho`.** This works, but `the` everywhere frees `th` and drops a per-marker choice.
- **A handle harvested from the title's consonants** (first vowel + two consonants + last vowel as a place-name root, `zanlun`). Over all pairs of published roots it needed a fallback 10% of the time (doubled consonants, and the `l` / `m` + `r` seam), made a weak cluster (`h`, `w`, or `y`) 24% of the time, and had only 2,304 possible handles, so collisions would be routine.
- **Letter names as a root** (`anula`). A root needs a vowel first, and many published roots are already a vowel plus letter-name syllables (`alazu` among them).
- **Doubled consonants in a root.** The length contrast is weak for English speakers and lost in song (`anna` → `ana`, an ordinary root shape).
- **Vowels without a break.** Same-vowel neighbors merge (`bu` + `u`), and `ro` + `e` reads as the date stack `roe`.
- **A carrier consonant for vowels** (`y` + vowel). It would give `y` a special meaning in codes, and no consonant is spare.
- **A silent comma.** Fields carry content (`h_15,30` is not `h_1530`).
