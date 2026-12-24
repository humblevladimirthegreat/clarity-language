# Page and parser: lines that need a ruling

**Status:** IDEA, 2026-12-24. Lines the story `page-parser-differences.md` met that the rules of [settling a difference](../../meta/grammar-tables.md#settling) leave open. Each keeps its behaviour until the user rules on it.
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
