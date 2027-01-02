# Page and parser: lines that need a ruling

**Status:** IDEA, 2026-12-24. Lines the stories `page-parser-differences.md` (1 to 6) `grammar-exceptions-audit.md` (7 to 9) and `claims-and-replies-follow-ups-2027-01-01.md` (10 to 16) met that the rules of [settling a difference](../../meta/grammar-tables.md#settling) leave open. Each keeps its behaviour until the user rules on it.
**Related:** [short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [existence](../../grammar/beginner/predication.md#existence), [names](../../grammar/intermediate/proper-names.md#proper-name--n), [consent](../../grammar/intermediate/permission-consent.md#consent), [rank with one item](../../grammar/intermediate/rank-joins.md#rank-single-standalone), `src/parse/enforce-structure.ts` (`enforceVerbless`).

## Lines

1. **A noun and a feeling word as a reply.** `yel zar vowurol. zalazun thawethamam.` is refused (`feelingNounNoVerb`), while `yel zar vowurol. zalazun thomam.` parses.
   - **For refusing it:** `predication.md#existence` says a noun and a feeling word with no verb is no sentence, and gives no exception for a reply.
   - **For allowing it:** `fill-ask-jobs.md#short-replies` lets a reply fill the blank with its noun and add any stance word, and a feeling word sits on `/th/` as a stance word does.
   - **Recommendation (medium):** allow it where the noun fills a blank of the question right before, and refuse it everywhere else. There the reply's noun already has its job, so the sentence can't be taken for *there is Alazun*, and a learner who can answer with *maybe* expects to answer with a feeling too.
2. **A name on `/th/`.** `zalazun vezuvel thazozon.` parses, and the reader takes `thazozon` as an attitude toward the claim, with no reading for a name there.
   - **For refusing it:** the table of `proper-names.md#proper-name--n` gives a reading for a name on every letter but `/th/` and `/x/`, and a learner who hears *Azozon* on the stance letter has at least three guesses: *according to Azozon*, *for Azozon* and *I feel the Azozon way about it*. The first has its own form, a source after a channel (`thebam blazozon`).
   - **For allowing it:** the text of the same section says a name goes on any role letter.
   - **Recommendation (medium):** refuse it as open, with the advice `thebam blazozon` for *according to Azozon*, and say *any role letter but `/th/`* in the section.
3. **A noun and a say word with no verb.** `zodozel hwuvul.` parses and reads as a claim about a dog that a rule forbids, with no action to forbid.
   - **For refusing it:** `predication.md#existence` says *a noun with no verb and no `/ɡ/` word isn't a sentence*, and names no exception for a say word. `zodozel hadurom.` and `zodozel thomam.` are refused, and a say word speaks of an act, which this sentence doesn't have.
   - **For allowing it:** *no dogs allowed* is a common sign, and `zodozel hwuvul.` is the shortest way to write one.
   - **Recommendation (medium):** allow it, teach it in `permission-consent.md` as the sign's form, *a dog is not allowed (here)*, and name it as the exception in `predication.md#existence`. A reader has no other guess.
4. **A consent word with nobody it is done to.** `zazozon vowurol hwudam.` parses: *they agreed*, on a walk that is done to no one.
   - **For refusing it:** `hwudam` is the yes of the person in `/d/`, and this clause has no `/d/` and no verb that takes one.
   - **For allowing it:** with a verb that takes an object, the object may go unsaid (`zazozon vayebel hwudam.`, *Azozon looks, and they agreed*), and the parser has no list of the verbs that never take one.
   - **Recommendation (high):** leave it as it is. The parser can't tell the two apart without a list of verbs, and the sentence says something odd and not something else.
5. **A tie of one with a shared scale.** `zazozon zoel gamahum.` and `zoel gamahum.` parse.
   - **For refusing them:** `say-amounts.md` says that with a shared scale the tie needs two or more names, since *equally challenging* compares one with another.
   - **For allowing them:** `rank-joins.md#rank-single-standalone` reads a tie of one as *X tied for*, though its examples have no shared scale; the group (`zodozelx zoel gamahum.`, *the dogs are equally challenging*) and the bar (`zazozon hwuvol zoel gohedam.`) hold more than one side and must stay.
   - **Recommendation (medium):** refuse one singular name, or none, with a shared scale and no bar, with the advice to name the other side.
6. **A resumed relation word with a noun of its own.** The story refused `hewer blodozel`, since `hewer` holds the noun of `hewem blazozon` already. `haner blazozon`, `haber blerulal`, `gulayer blazozon` and `gewer blodozel` parse the same way, and no page sentence rules them out one by one.
   - **For refusing them:** the reason is the same for each: a resume is the whole earlier word, its noun included.
   - **For allowing them:** a new noun after a resumed relation could be read as *the same relation, now to this one*, which is how a resumed verb with a new object reads (`vayeber`, *sees … too*).
   - **Recommendation (medium):** refuse them with one rule for every resumed relation word, so that `hewer` is no exception.
7. **LIVE at a snapshot.** `zazozon thugem henam bl_#22,7 vowurol.` reads as `thebam` does in its place: a LIVE channel beside a snapshot, with nothing that dates the seeing to 22 July.
   - **For the page:** `as-of.md#as-of` says every channel word but LIVE still says how you know as you speak, and `say-reasons.md` teaches this sentence as *It's 22 July, and I can see Azozon walking*. LIVE means you see it now, so with a dated *now* that is the first thing a reader guesses.
   - **For the engine as it is:** LIVE then keeps one meaning in every sentence, and `as-of.md#as-of` loses its one exception among the channel words. The sentence would say that you see now a walk stated as of 22 July, which few would want to say.
   - **Recommendation (medium):** keep the page, and have the reader date the seeing to the snapshot. A diary in the present tense needs the form, and a learner reads it that way with no rule.
8. **Any number before `x`.** `numeric-derivation.md#numeric-derivation` says any free number body may stand before `x`, and seven that parse as free numbers are refused there: `zrawamoxolamal`, `zrawubaxolamal`, `zrowadoxolamal`, `zruwagexolamal`, `zrubayoxezuyol`, `zruwugexezuyol` and `zrageyuxezuyol`. `unassigned-reserved.md` lists them as open.
   - **For the page:** one rule with no exceptions is the shortest to learn, and the family's tables could give each body a reading.
   - **For the engine:** no reading has been found for them. A kind has no band below tens, and percentage points compare two percents, so a learner who heard one could only guess.
   - **Recommendation (medium):** keep the refusals, and have the section say *any free number body but these*, naming the bodies with no reading yet. The learner then meets the gap on the page and not as an error.
9. **Pointing back to a span on `/v/`.** `spans-as-words.md#span-noun` says a span on `/v/` has no resume pronoun, and the reader takes `dwuver` back to one (`zalazun v[vezohul]. zahelan dwuver vayebel.`). Its whole-stem resume `v[=]` is refused, as the page says.
   - **For the page:** the sentence stays short, and what `dwuver` stands for here, the saying or the word said, is not taught.
   - **For the engine:** `role-parts.md` gives `dwuver` as *that event* for any verb, and a span on `/v/` is a verb: Alazun did something, and Ahelan saw it.
   - **Recommendation (medium):** keep the engine, and have the page say that `v[=]` is no word and `dwuver` points back to the event. A learner who knows `dwuver` will write it here unprompted.
10. **The marker `wohevem` before a hook.** `knowing.md#when-unsure` says the marker never goes before a word on another ending than `-m`, and the parser takes it before a hook on `-l`, `-n` or `-r` (`zazozon wohevem el blezahol vowurol.`). A `pending` claim in `src/grammar/knowing/core.ts` holds it.
   - **For the page:** one rule with no exception, and the marker says that an `-m` leaves two senses open, which a hook on another ending does not have.
   - **For the parser:** none known. No page gives the marker a meaning before a hook.
   - **Recommendation (medium):** keep the page, and refuse it as `unpickedEnding` does before other words. A learner who hears it there could only guess what is unsure.
11. **A join as the binder of a describing word's landmarks.** `scope-islands.md#scope-islands` says a binder is a scope-taking word or a join. `{ al blohahal blezahol blal }` is taken, and `zodozel { gewem blalazun blahelan blal } vowurol.` is refused (`islandBinder`). A `pending` claim in `src/grammar/spans/islands.ts` holds it.
   - **For the page:** the same join binds the same kind of list, so a learner expects both.
   - **For the parser:** the braces add nothing here, since the join closes its list without them.
   - **Recommendation (medium):** keep the page, and take the join. An exception for one kind of host is one more thing to learn and prevents no mistake.
12. **The plural of a negative label.** `digit-strings.md#plural-labels` gives `-x` to a label with digits, and the parser refuses it on a negative one (`zruemolx`, `numberPlural`). A `pending` claim in `src/grammar/numbers/core.ts` holds it.
   - **For the page:** a negative label is a label with digits, and *the minus-threes* (floors, say) is sayable in English.
   - **For the parser:** none known. No page says that a sign takes the plural away.
   - **Recommendation (medium):** keep the page, and take the plural. The rule then holds for every label with digits.
13. **Two words that both reach the whole clause, swapped.** `word-reach.md#earlier-covers-later` says that swapping two such words changes what you say, and the solver says that each order follows from the other for two say words (`hwavum hwuvam`) and for *always* beside *still* (`hual helam`). Two `pending` claims in `src/grammar/word-reach.ts` hold it.
   - **For the page:** one rule for every pair, and other pages teach the order of two say words as nesting.
   - **For the solver:** the page of *if* says that an *if* pair may come first with the same meaning, so some pairs do swap freely, and the sentence may speak too widely.
   - **Recommendation (low):** keep the page for two say words, and name *always* beside *still* as a pair whose order says the same, unless a sentence is found that tells the two apart.
14. **What a reply of `/w/` words can describe.** `fill-ask-jobs.md#short-replies` says that the reply describes the one `/ɡ/`, `/h/` or `/th/` word of the sentence before. The parser refuses it (`wReplyHostless`) when that word is a number (`yel zazozon gragel vowurol. welazem.`), a say word (`hwuvam`) or a join relation (`han blalazun`), though it takes the same `/w/` word right before each of them in a whole sentence. Four `pending` claims in `src/grammar/fill-ask.ts` hold it.
   - **For the page:** one rule for every word of the three letters, and a learner who can say `welazem hwuvam` expects to answer `welazem.`
   - **For the parser:** a `/w/` word before a number or a join relation has no taught meaning, so there is little to answer with.
   - **Recommendation (medium):** keep the page for say words, and have the sentence leave out numbers and join relations. A learner then meets the limit on the page and not as an error.
15. **A stance as-of pair after your own *no*.** `fill-ask-jobs.md#short-replies` says that a reply of `/th/` words alone after your *no* is about the *no*. The reader takes `yel zazozon vowurol. yuol thenam blozulul.` as *he walks, as of then*, where `thahum blozulul` and `thezem blozulul` in the same place are about the *no*. A `pending` claim in `src/grammar/fill-ask.ts` holds it.
   - **For the page:** one rule for every `/th/` word but `thelom`, and `as-of.md#stance-as-of` says that the pair on `/th/` dates your stance, which here is the *no*.
   - **For the reader:** the pair holds a time, and *no, as of Tuesday* can correct the time in English.
   - **Recommendation (medium):** keep the page, and read it as *no, as I saw it then*. A reply that corrects the time has `henam`, on `/h/`.
16. **A `bl-` noun before `vul`.** `fill-ask-jobs.md#short-replies` says that a noun before `vul` takes the place of the noun in the same role. After `zazozon el blohahal vowurol.`, the reader takes `el blalazun vul.` as *Azozon doesn't walk at Alazun's, at the house*: the new place is added and the old one stays. After `zazozon el blohahal.` the same reply says that he is at Alazun's and not at the house. A `pending` claim in `src/grammar/fill-ask.ts` holds it.
   - **For taking its place:** a reader who hears *At the house.* *Not at Alazun's.* takes the second place as the one denied, as with every other noun before `vul`.
   - **For the reader as it is:** a sentence may hold several hooks with a `bl-` noun each, so no hook fills a role that the sentence has only once, and every other word of a reply is added.
   - **Recommendation (medium):** let a `bl-` noun after the same hook take the old one's place before `vul`, and have the section say so. Today's reading of the place claim says the opposite of what a learner would mean.
