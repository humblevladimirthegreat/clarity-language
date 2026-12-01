
redirects settings: https://us-east-2.console.aws.amazon.com/amplify/apps/d2xds94zsgwptg/redirects
copy redirects from dist/amplify-redirects.json

my name: obuyen (innovation) gageben (clarity)

discord invite:
https://discord.gg/CAMGw2Akhc

# TODO
-contact form / about me
-cheat sheet for reading a word?
-should any other cheat sheets be added?
-speed reading view becomes outline mode?
-syntax highlighting should cover scoping/carry rules
-cheat sheet distinguish cue vs exact match
-change llms.txt to download the reader instead of parser?
-English to abegen cards
-WordNet rerun, outside a cloud session (its proxy blocks en-word.net): `open-cell-readings.md` P1 and P3 changed the lexicon but only recomputed the inputs hash of `src/generated/english-wordnet.json`, so the index is stale. Run `npm run english-helper-wordnet`, commit the output, then `npm test -- src/english-helper/` and `npm run english-helper-recall -- --check`

save for near end of limit resets:
-review published-lexicon for consistency - are there conflicts with special forms, or do some words mean the same as another? Revise as needed. Don't modify roots used by lexicon-overlays.
-review published-lexicon for psychology - are there any abstract roots that are prone to cognitive biases that would benefit from special attention such as carefully choosing the concrete or promoting to grammar?


Finger code (experimental, docs/grammar/finger-code.md; remove the warning once tested):
-piano on a real instrument, with a player controlling the timing: do the held coda and the one-beat word rest read at speed, is the hook mark easy to hear, do `n` (a sixth) and `e` + hook (a seventh) sound smooth
-guitar on a real instrument: can `z` / `g` (D3 / D4) be told apart by ear, are hammered vowels loud enough under plucked strings
-signed legibility: film real sentences at a normal syllable rate. Check one-finger pairs (`b` / `d`, `u` / `a`, `o` / `e`), hooked vs straight (a hooked index can pass for pointing; hooked fingers look shorter from the front), the claw (`x`) vs a fist, and hooked `th` with the pinky folded. If the claw fails, `x` falls back to thumb + middle + ring + pinky
-touch legibility: palm press and tapping at a normal syllable rate; knuckle vs fingertip with light fast presses; the many-dot shapes (`v`, `e`, `n`); whether the lift-off word gap is clear. If hooked runs fail by touch, a brush across the palm marks `b y th x`
-the `r` shape (thumb + three, pinky folded) is the one awkward run; fallback is the thumb touching the pinky tip with the other three raised
-sideways vowel hand: comfortable over a long conversation? Fallback: fingers diagonal
-gesture meanings: the raised thumb (`z`) and horns (`m`) are rude in some regions; check before teaching widely
-spares and free layers: vowel-hand thumb; consonant-hand pinky alone, middle + ring + pinky, thumb + index + pinky, thumb + a hooked run; piano 2 + 4 and 3 + 5; white keys; hand location, wrist movement, the face. Candidates: the period, `/y/` turns, tone marks, span fences
-speech edges (phonology.md#speech-edges): the finger code has its word and sentence rests, but no channel renders the scope-island break (the next beat half a beat late, before and after the island)
-render parsed doc examples through the finger code (the site player covers typed text only)

Grammar gaps (points the lesson rewrites left out because no grammar page states them; state each on its owning page, then teach it):
-wants and plans: whether a want word or a plan word is the default when the English does not say which (docs/grammar/claritish/wants-and-plans.md)
-wants and plans: what a plan word (PLAN) means in a question (docs/grammar/claritish/wants-and-plans.md)
-decisions: whether the drop-in is left off when the English already says how settled the decision is (*for now*, *for good*) (docs/grammar/claritish/decisions-and-tries.md)
-feelings: whether an English strength word (*a little*) stays in the sentence beside a feeling word (docs/grammar/claritish/feelings.md)
-tone marks: whether the mark is left off when the words make the tone plain; the journal editor's *laughing* cue offers a mark there (docs/grammar/claritish/tone-marks.md)
-clause.md: a plain sentence with no `/th/` word states the claim as so
-clause.md: whether a name, like a new noun, changes which word an adjective covers
-how-you-feel.md: what a `bl-` word after an `a` feeling word means
-how-you-feel.md: what the last-letter difference between `guremel` and `guremem` means
-how-you-feel.md: whether a feeling word always reports the speaker's own feeling
-reader: `reading.mjs` reads `thewathumum blalazun.` with `blalazun` as a whose-sake party, not the landmark the urge section teaches
-firm-soft.md: which ending (`-l`, `-m`, `-r`) to use on a turn word when unsure
-firm-soft.md: the default word order for soft and for-now acts (the examples follow the vowel's act; `src/lint/word-order.ts` maps only the four `-l` words)
-firm-soft.md: whether `yam` and MAY combine
-word-endings.md: what `-m` means on a root with no published abstract sense
-word-endings.md: which ending to use when unsure
-no-subject.md: whether leaving out `/z/` also covers not knowing who acted
-phonology.md: that Ageben has no letters *p*, *k*, *s*, *f* (the page states only that there is no `t`)
-phonology.md: that the consonant table is in alphabet order (stated only in an editor comment)
-phonology.md: the lead says each letter has one pronunciation, beside the voiced and unvoiced variants in Consonants
-tooling: `parse.mjs --check-lexicon --at word-endings.md#abstract-m` prints a learning-order line for every bare citation, because the citation construction's home is `#greeting`, later on the same page
-dependents.md: an example for *a stance word alone does not fill `blarl`* (the parser's error text names exceptions the page does not teach)
-dependents.md: how to say time-sense *since*
-dependents.md: a default between `darl` and `derl`
-root-tails.md: example roots for the feeling and action directions; *along a standing `o`* is opaque to a newcomer (the lexicon procedure says *toward a standing or what comes next*)
-root-tails.md: an example of a tail-less country name; why whale and horse take their job vowels
-pronouns.md: which to prefer, a resume or a role pointer (the page says only that the pointer is shorter)
-pronouns.md: what `wu` adds beyond its table cell
-interpreter: `edge:force` has no classification row, so `reading.mjs` gives *unknown* for `yam` / `yar` statements
-plurality.md: what plain `-r` means after a `-nx` group
-plurality.md: which form to use when unsure whether to add `-x`
-predication.md: what `zazozon gazabanan.` means (it parses as `g-Azabanan`), so the `-m` / `-n` contrast has one example
-left-bound-adjectives.md: which order is the default, `gl-` first or plain `/ɡ/` after
-left-bound-adjectives.md: what a plain `/ɡ/` word at the start of a sentence means (`gonumul zodozel vowurol.` parses)
-label-seams.md: the reading of a reach vowel on a `/z/`, `/d/`, `/b/` or `/h/` content word beyond `zuwethul`
-joins.md: what a closed adjective list (`… gal`) means against a bare row of adjectives
-joins.md: why a group has to come last in a clause join, and the `-n` on `xan` in the existing example (`xan` is taught later, on clause-sequence.md)
-spans.md: when a cite and not an opaque span goes under `/y/`
-spans.md: how `th(…)` and `h(…)` differ in one sentence, beyond *the action itself, not your claim*
-spans.md: whether a name defaults to a span or to an Ageben respelling
-spans.md: how a span is said aloud
-fault.md: whether the fault endings `-l`, `-m`, `-r` sit on the settled-to-passing scale that knowing.md says later endings reuse
-fault.md: which fault ending to use when unsure
-fault.md: what `thahul` with a thing noun in the `bl-` word means (`thahul blalazun` parses; the page's *never* is a usage rule)
-joins.md: what a join in `-l` or `-m` with no items covers (A5 dropped *covers every member*, which no page states and `dal` *nothing* contradicts)
-parser: the error for a `/ɡ/` word right after the verb links to predication.md#classification; the rule is taught under #classification-property
-realizer: an opaque span under `/y/` with no `@` (`y<Wow>.`) stops at `gap:missingValue edge:interjection`; spans.md shows it inline, not as an example, until it round-trips
-spans.md: what `th(hugowul)` (Practice E→A 6 and the `#asides-th` example) adds over a plain `hugowul`, which the H3 says a one-word comment needs
-sakes.md: an example of `gegunum` with a `/b/` word (`zanal gegunum bazozon.` is not a sentence; social-ties.md, which teaches the genitive, comes later)
-sakes.md: a default ending for a `the` word
-restrictors.md: whether *always except when it rains* entails not walking in the rain (the page says only that the claim leaves those times out)
-restrictors.md: what `huam` means with listed exceptions
-parser: `hookStandIn` in `src/parse/constructions.ts` gives *contrary to an event* as `thezem blarl`, while the comment at `src/parse/invalid-forms.test.ts:352` says `hezom barl`
-clause-sequence.md: what `xen` means beyond *or maybe* / *failing that* (the fallback rule is stated only on try.md, later)
-clause-sequence.md: what `xun` denies (only the table's *and then not…* and the gloss `x-and-then-not` state it)
-clause-sequence.md: which clause join to use when unsure, and whether `-n` goes on other join vowels
-fill-ask-jobs.md: what kind of question or offer `yael` answers (the page says only *take up an offered option*, with no example)
-questions.md / fill-ask-jobs.md: whether a one-noun reply that keeps its letter (`zazozon.` after `zar`) is wrong; questions.md says a one-noun reply is a citation, fill-ask-jobs.md says a noun without its `/b/` after `bar` answers nothing
-fill-ask-jobs.md: why `hewem` takes `blar` while hooks take `bar`
-causation.md: which of the three hinges (`thohem`, `derl`, `thewum`) to use when unsure; no page states a default
-causation.md: the *X is enough* near miss (*a book will do*) has no example; the inclusive join is taught on set-joins.md, later, and the link goes to joins.md#single-item-phrase, which does not teach it
-comparatives.md: a form for *slightly more*; the Degree heading promises *slightly*, `zazozon zalazun zol wamezem gamahum.` parses, but no page states its reading and `wamezem` is taught on very-and-slightly.md, later
-comparatives.md: which tie ending to use when unsure (`zoel` or `zoem`), whether name order matters in a tie, and whether a `/w/` word can go with a tie
-relations.md: how *for* / *on behalf of* differ from the benefit hook `ol`, and what `geham` / `ganem` mean on a noun beyond the inline gloss
-relations.md: *as if* has no example (not taught by this point); the H1's job line lists *between*, *part of*, *as of*, which the page does not teach
-realizer: causation.md's new `thohem blarl` examples stop at `gap:noRule overlay:clause_hinge:th`, and the `derl` one at `gap:noRule lexReading:standIn`
-very-and-slightly.md: the order of the five degree words from weakest to strongest, which one is the default, whether leaving out a degree word leaves strength unstated, and where `haburom` may stand in the sentence
-sentence-linkers.md: whether a topic word's `-l` / `-m` / `-n` is the word's own content ending; what `-r` on a linker means (`xahor` glosses `x-←east`); `yaol` with a goodbye has no example
-sentence-linkers.md: a period-closed call leaves the addressee "up to the conversation", while speech-moves.md says `zawan` is the one called until the next call; reconcile
-because-and-iff.md: "when unsure, keep `-m`" is stated for hooks only (hooks.md), not for hinges
-because-and-iff.md / parser: `zerulal gebem gahum blugalal.` parses as one noun phrase with no predicate, unlike `zerulal gahum blugalal.`, though the table lists `gebem gahum` as the after-a-noun form of *only because*: a parser gap or a table row to settle
-causation.md: the English test for *whether* (swap in *if*; same meaning means `derl`) is stated on no owning page
-realizer: the new clause-hinge examples on because-and-iff.md and the clause-join example on sentence-linkers.md stop at `gap:noRule overlay:clause_hinge:th` and the clause-join gap
-evidentiality.md: a default channel, or when to leave the channel out; what DEDUCED or INTUITION mean with `th#N`; how `thror` reads under `yel` (no example); `th_N` has no example
-ranges.md: whether `ual` keeps or drops the two ends themselves; what `-n` on a range hook translates to (no example); what "a number with no digits" is; no default range hook when unsure
-exactly-like.md / relations.md#likeness: which of `hewem` / `hewel` to use when unsure (no default stated)
-very-and-slightly.md: the near miss that English *kind of angry* takes a `/w/` degree word (`wamezem`, `wadowem`) follows from the quality / action split but no page states it
-special-values.md: who or what changes with the `/v/` forms (`vrawal`, `vramowal`) (no sentence example); no default ending for hyperbole; `parse.mjs --check-lexicon 'g+3e'` glosses as `g-plus-infinity.short` and `g#3e` as `g-last-place.short`, dropping the mantissa 3
-hooked-joins.md: no default between the closed and open join endings; Fix it 1's wrong sentence uses `uel` (*through*) where *against* is `uol`, a second error beside the one the item teaches; hook-compounds.md's syllable italics swap `e` and `o` (*gue-xa-vu-vul* beside `guoxuvuvul`), as hooked-joins.md's did before H5
-word-reach.md: how to doubt the inner sentence of a dependent (a stance word inside it); a holder versus no-holder contrast for a sake word; an example of a channel in a question
-here-there.md: no default between `em` and `el`; whether the place phrase's position separates *this* from *here*; `el ber` *anywhere* is stated only in a Fix it note
-already-still-yet.md: how `huvul` *never again* differs from `hal` *never*
-numbers.md / digit-strings.md: `-r` on a code or time has no in-reach example (`drerer` alone fails to parse); the written shorthand for `-n`, `-m`, `-r` on codes is not taught (`d_7@`, `h_15,30~`, `d_7=` do not parse); whether `oe` replaces or follows `re` in a date
-digit-strings.md: the table row "put that noun in `/b/` after `herom`" has no example: `herom bovuvam g_1962` parses ungrouped and `herom blovuvam g_1962` is taught later (longer-chains.md#complex-chaining); the row may need to say `bl-`
-word-reach.md: the holder row's example `zalazun theyomazozon vudurul.` comes from holder.md#naming-a-holder, but the row's Taught-in link is #what-the-holder-covers (where the rule is)
-social-ties.md: the tables say `gegunum` + `/b/` (as does sakes.md), but the parser reads `gegunum bazozon` as a recipient and takes the owner as a `bl-` word (`gegunum blazozon`); how to point back to an act (*Azozon's walk*) has no owner (the link goes to dependents.md#which-noun, which teaches only repeating a noun); why `zodozel om buwen gelazem` fails as a sentence; *`om` + `/b/` is not a sentence at the start of a sentence* sits beside the short reply `om bazozon.` on fill-ask-jobs.md
-roles.md: no default for when unsure between the role vowels; what `-r` means when no matching event exists; what `w` itself marks; no `-l` undergoer of *see* (`zwudayebel` glosses as `episode-patient-eye`); `#role-compounds` uses `/ɡ/` and `/y/` before the page teaches `/ɡ/`; `zwuzodozexowurol` uses an `x` compound, taught later on compounds.md; *Azozon sits. The one who sat walks.* mixes tenses
-compounds.md: what a dictionary word with an empty join is (bedroom, `ebahe` + `ha` in data/lexicon-compounds.csv); what a hand-built `x` spelling means when a dictionary word exists (`zohexeboral`); no example of an `-n` or `-r` join (the lexicon has none)
- can-and-cant.md: `#ability-fallback` states the fallback for an activity of more than one root and for a *can* over the whole sentence, but no page gives either a reading or an example. intention.md: the rejection of `/h/` on a map root (`retiredIntentionRoot`, cited at `#plan`) is not taught; its fix goes through a holder, taught later.
- phonotactics.md: what `ru` marks is only listed (number-markers.md teaches it later); `bral` / `blral` have no meaning on any page (the parser glosses `b-later` / `bl-later`). compounds.md: its H3 2 says the left root's ending is always the join, but `zebahehal` *bedroom* has none (predates the rewrite; A9).
- proper-names.md: the Titled phrases table's hook row names an *extra-noun `-n`* that no page explains; `/w/` + `-n` and `/h/` + `-n` have no Ageben example (none in the docs, besides the Practice sound names for `/h/`). `zebahel gazozon.` is now a block example in `#proper-name--n` and also the answer to Practice English → Ageben 2 (I2).
- more-turn-words.md and speech-manner.md: their Compare-with text names the tone mark `!`, which tone-marks.md teaches later (unlinked; predates the rewrite). more-turn-words.md: the near miss of an act word after the body (`yul vozuyul yul.`, which does not parse) is in prose only (I4). tone-marks.md: the Fix it answer says *before what it colors*, a word the rewritten prose no longer uses (I5). phonotactics.md: `zrebu'ul` is explained by *the name of `b` is `bu`*, which letter-names.md, the next page, teaches (A10).
- label-reach.md: which `/w/` words besides `waburom` count as a hedge before a kind word; whether a hedge, `hual` and `gul` combine on one kind word; whether `gorem` takes `gul`, or works with no `bl-` word. longer-chains.md: the *another sentence* route for two relations has no example (I3). polar-inventory.md: `#yes-no-with-single-item-standalone`'s *(or usual `-n`)* and how `…um` / `…un` differ from `…ul` are unexplained in prose; what a body after `yuol` means; `yoel.` stays inline because its gloss `y-decline` spells back as `yoduhom` (realizer). fill-ask-roles.md: no page gives a default fill-ask vowel; `zazozon vanam derl zar vowurol.` glosses its blank as `z-something`, so the reported-question sentence has no example (I6). stand-in-vowels.md: no default between `-rl` and `-rm` when unsure; *Stand-ins are not joins.* gives no reason; `src/interpret/read.test.ts:557` is titled `stand-in-vowels.md:126`, an example now on line 259 (I8). more-turn-words.md: the `?` placement rule says `?` follows any two stacked act words when either asks, but the rhetorical `yal yel` examples have no `?` and `yel yal ? zar …` sets a free `?` where questions.md writes `?zar` (predates the rewrite; A11 leans, low, to scoping it to stacks whose first word asks). Solver: `zalazun dazozoln vayebel.` entails `zalazun dazozon vayebel.`, though `-ln` names a thing the name applies to (A11).
- more-hinges.md: whether `hahom` needs a degree word (the parser accepts `zazozon vowurol hahom blarl …` without one); when to choose `xahom` over `hahom blarl` beyond one sentence against two; whether `hahom` takes a `bl-` noun; whose aim `govam` names (I7). resume-sense.md: when an adjective's `-r` noun is *the … one* and when *that quality* (`dugowur` shows both); no example for the `/w/`, `/y/` and `/x/` resume rows; whether `dar` + `/g/` resume is also right when a pointer does reach the noun; plain `dodozer` stays inline (its gloss spells back as `dodozerl` / `dodozerm`); `zodozerm vowurol.` and `zodozerl vowurol.` both gloss `z-←dog`, though the page says `zodozerm` alone is *the loyalty* you both know (I10). topic.md: no example for *a topic word keeps the prior speech act* (the probe gave no verdict) (I9). Solver: *tired Azozon* before the verb did not give `zazozon gadamul` (unknown), and both answers to a negative question left the polar edge unused (A12).
- tag-pronouns.md: the old *Tags do not measure how much person is in* is dropped, since no page says what it denies (I11). collectives.md: no example for `zayam` (only this page names it), for `-rx` on `/v/` or `/ɡ/` (the parser glosses `vozuyerx` as `v-←sing-x-x`, a doubled `-x`), or for the character trait + `hual` line; `zavonal zuwal zal garolemx.` stays inline (a block stops the round trip at `slot:newMember`) (I12). list-structure.md: the parser brackets a hook after a non-final list item with that item (`[z-dog | [used-by | b-Ahelan]] | [z-cat | z-and]`), while the page calls it an extra noun of the clause; the parser accepts `wubam` on the earlier list (`zazozon zalazun wubam zal dogozel dodozel dal vayebel.`), while the table puts it on the later list; no default between `om` and `gegunum` + `bl-` for *X's A and B* (I13). resume-sense.md Practice Pick one 2 picks the `dar` form for a teapot a pointer could reach, which rests on the open `dar` + `/g/` question (A13).

Dictionary entries (open lexicon / concepts, not the closed list above):
-unconditional self acceptance
-apology
-Inner why?
-how inner self protects
-planning has importance value, consider numbered alternates
-pleasure now vs glad afterwards
-types of resistance: thoughts, behavior, attention

assertiveness rights: Ground yourself in the idea that you’re allowed to:
-say “no”
-express opinions
-make mistakes
-be treated with basic respect and be heard
-change your mind
-ask for what you need
-feel whatever emotions arise
-take time to decide
-make decisions without explaining yourself
-say “I don’t know” / “I don’t understand”
-end conversations

setback responses:
-not change yet
-not worth it, begin again
-accept
-this is training(difficult)
-be at peace anyway
-curiosity
-defusion
-distancing

git stats:
echo "Commits: $(git rev-list --count main)" && git log main --numstat --format= | awk '$1!="-"{a+=$1;d+=$2} END{print "Added: "a"\nDeleted: "d"\nTotal changed: "a+d"\nCurrent lines: "a-d}'
