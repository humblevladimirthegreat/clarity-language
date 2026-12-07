# Grammar audit: speech moves, questions, spans

Scope: speech-moves, firm-soft, more-turn-words, speech-manner, tone-marks (intermediate; the claritish bonus page was only skimmed), questions, polar-inventory, fill-ask-roles, fill-ask-jobs, spans, spans-as-words, quote-contents, scope-islands, span-nesting. I read the agent summaries for all of them, plus prose where a summary left a question open. I also used the grammar tables under `src/grammar/{speech,questions,spans}/` and `fill-ask.ts`, the cheat sheet `vowels.md`, and `design-decisions.md`.

Complexity signal from the tables (row `status` counts): speech 38 allowed / 5 closed / 4 open; questions 12 / 4 / 2; fill-ask 3 / 3 / 1; spans 26 / 0 / 5. About 155 `reject` lines in total. The open rows here are mostly reservations with a stated *no job yet* note, not real exceptions.

## 1. Simplification candidates

| # | Current state | Proposal | Learner gains | Cost / risk | Conf. |
|---|---|---|---|---|---|
| S1 | **`?` has two definitions.** In tone-marks#showing-your-tone, `?` means *unsure* ("`yel` asks; `?` sounds unsure"; the table says "Raised, tentative"). In questions#question-tone, `?` is "the raised voice of a question", and the page recommends it. The engine reads both as one row, `tone.mark.unsure` (attitude family). The guidance also conflicts: tone-marks says a mark "adds nothing when the words already say the tone", while questions recommends `?` even though `yel` already makes the question. | Define `?` once as **rising voice: open, not settled**. On a claim that reads as *unsure*; under a question word it is simply how asking sounds. Then the placement rule follows from reach: the whole asked claim gets a free-standing `?` (`yel ? zazozon vowurol.`), and an asked blank gets `?` attached (`yel ?zar vowurol.`). | One meaning in place of two. The placement table on questions becomes a consequence of tone reach plus *what is asked*. | None found. Does not touch D-23. | high |
| S2 | **Intensity on `/y/` words uses four different devices.** You double an act word (`yul yul`, allowed by D-59). A polar word takes `!!` (`!!yael`), but `yaol yaol` is rejected (`polarOrder`, D-31). A reaction takes a degree word (`welazem yemem`). A call takes none (`turnWordModifier`). A degree word before an act or polar word is reserved (`reserved.wOnActOrPolar`, "ending already grades"). | One rule for the closed `/y/` words (act and polar): **say it twice to insist**. That means allowing `yuol yuol` / `!!yuol` the way `yul yul` / `!yul` both exist. The degree word stays for open-root reactions, which are content words. | One intensity rule for closed `/y/` words, and no polar-only exception. | D-31 forbids "two in a row"; its reason ("one answer") holds for *different* polar words (`yael yuel`) but not for the same word repeated. Needs a D-31 amendment. Doubling and `!!` would be two ways to insist, which is acceptable. | med |
| S3 | **The order of opening `/y/` words is spread over six pages.** A call, reaction or hook goes before the first act word (speech-moves#vocative, firm-soft, more-turn-words#stacked-acts). At most 2 act words, nothing between them (D-59). A polar word opens a body with no act word after it (D-31). A `/y/` span opens the turn before the act word (spans#calls). The hook sits "immediately before the first act word". A `/y/` word after the body starts a new turn. | One **turn-edge template**, taught once on speech-moves and cited elsewhere: `[call/reaction/y-span]* [hook] ( act [act] \| polar ) body`. Each later page adds only its own slot filler. | About 6 placement statements become one template. Most existing `Fix it` drills then test a single rule. | None; this is a teaching change only. | high |
| S4 | **Stacked act words are taught as 4 sections** (#stacked-acts, #rhetorical, #quiz, #stacked-questions), plus #doubled-act. The parser splits them by the `stackKind` predicate (emphatic / rhetorical / quiz / stack). Every special property is already predicted by the general rule (*first word = real act, second = how it sounds; each ending grades its own word; the body takes the first word's order*): the rhetorical question owes no reply because its real act is a statement; the quiz expects an answer because its real act is a question; written `yal` must appear because otherwise the second word becomes the act; the doubled word is a stack whose sound is the act itself, so it reads as insistence. | Teach **one rule plus a 4×4 table** of named combinations (rhetorical, quiz, *Must you?*, house rule…). Keep the English names as vocabulary. The `?` rule on stacks ("when either word is a question word") follows from S1, since `?` marks the sound of asking. | 5 sections become 1 rule and 1 table. The extra `?`-on-stack rule goes away. | No distinction is lost: every pair keeps its reading. | high |
| S5 | **The polar vowels have two mnemonics that disagree.** The summary and prose say *first vowel = family (`u` not, `a` add, `o` pass), second = target (`o` claim/order, `e` option, `a` premise)*. The Cue column in polar-inventory#the-six-polar-words instead glosses join cues (`o` ≈ command, `o` ≈ rank, `a` ≈ add, "undo what the question added"). Under the family reading, `o` means *pass* as a first vowel but *the claim* as a second vowel, and neither matches the act series, where a claim is `a`. | Keep the family/target reading, which the Stacked-vowels decision ("A polar particle reads by its first vowel") already chose, and rewrite the Cue column to match it. Say once why the target vowel for a claim is `o`: an `aa` stack does not exist, and only the six standard stacks are allowed (D Stacked vowels). | One mnemonic instead of two competing ones. | None. | high |
| S6 | **Box behavior is restated on each span page in different words.** quote-contents ("Nothing else in your sentence reaches into the cite"), spans#asides ("self-contained… nothing else crosses"), spans-as-words ("a tag assigned inside a cite or an aside does not hold outside", "a pointer outside never reaches a word inside"), quote-contents#topics (topic never carries in or out), and word-reach#what-gets-into-a-box (the full matrix). | Make word-reach's box matrix the single source. Each span page states its box's **trait values** (Table B) and cites the matrix. | 5 restatements become 1 matrix row each. A new box type only needs a row. | Low. Each page must keep its own exceptions (§2). | high |
| S7 | **The mention marker changes meaning next to a span.** `glegol` directly before a span means *the word as spelling*; anywhere else the same spelling is the ordinary adjective *lettered* (spans-as-words#mention). | Teach it as the ordinary adjective read literally: *lettered "odoze"* already means *the word odoze as spelled*. That removes the "only directly before a span" clause. | One fewer context-dependent reading. | The parser may still need the adjacency to choose the reading. Check that `glegol zodozel` (*lettered dog*) and `glegol z[odoze]` really compose the same way. | med-low |
| S8 | **Short replies are one of the largest rule sets here** (fill-ask-jobs#short-replies, about 2,600 tokens): carried items (verb, nouns, `/h/`, `vul`, pointers), items not carried (act word, `/th/`), replace-vs-add, `/w/` targeting, skipping clause-less sentences. | State the carry rule with the **Owner** trait: the reply re-says the sentence before it, with **speaker-owned words dropped** (act word, remarks, stance) and holder/claim words kept. Then the slots are matched by letter. | "Not carried: act word and `/th/`" follows from owner instead of being listed. | `/th/` holder-seam words (a holder's stance) would be *carried* under this rule. Check whether that is wanted; it would be a change in reading. | med |
| S9 | **Reply-opening `yul` gets a reply-only meaning.** After a fill-ask it "rules that one out and fills nothing; anywhere else it bans" (questions#fill-ask). Polar `yuel` *not that* covers similar ground. | Either derive it ("prohibit counting X as the filler") or route the job through `yuel` + citation. Needs a decision; flag only. | One fewer context-split meaning. | `yuel` before a body may already have a different reading. Not checked. | low |
| S10 | **Endings on `/y/` words have two meanings.** On act and polar words, `-l`/`-m`/`-r` are the firm/soft/for-now holding scale. On reactions they are the root's ordinary sense (`yemel` everyday, `yemem` abstract), and `-n` makes a call. | Keep, but state the split once: *closed vowel words grade how you hold the act; root words keep their root endings.* | Learners get the reason instead of meeting the split three times. | Irreducible. | high (as a teaching fix) |
| S11 | **speech-manner is a separate page for two stance words** (`thagebem`, `thavewom`) and introduces no rule of its own: it is the ordinary `/th/` vs `/h/` contrast. | Fold it into the stance page as a vocabulary row. | One fewer page; no rule lost. | Loses a convenient landing page for *frankly*. | med |

## 2. Trait tagging

### Table A: turn words, tone and questions

| Feature | Reach | Order | Box permeability | Owner | Carry | Host / grade | Stack | Position |
|---|---|---|---|---|---|---|---|---|
| Call `y…n` | own turn | commutes (family `call`) | does not enter a quote (the quote starts empty) | speaker | *you* until the next call or a goodbye | `-n` (span: `@`) | several allowed before the act word | left edge |
| Reaction `y…l/m` | own turn (no clause) | — | — | speaker | none | root endings (lexical) | — | left edge; `gl-` before, `/ɡ/` after, `/w/` before |
| Act word `yal…yur` | rest of sentence, every clause of a join | fixed: first in the turn | in: joined clauses; out of: dependents, quote, aside (each has its own) | speaker | written `yal/yam/yar` ends a frame | vowel = act series; ending = holding scale `l/m/r` | 2 max (D-59); same word twice = insist | left edge; sets the default order |
| Polar `yaol…yoel` | answers the sentence before | fixed: no act word after it | — | speaker | reads the sentence before | stack vowels: family + target; holding scale `l/m/r` | 1 only (D-31) | alone, or before a body |
| Check-back `yel`+polar | the sentence before | — | — | asks the listener | reads the sentence before | — | — | own turn |
| Linker / continue `/x/` | — | — | — | speaker | inherits the act of the sentence before | — | 1 `/x/` per sentence (D-32) | sentence start |
| Tone mark | word / box / rest up to the next free mark | its own rule | inside a box: the quoted speaker's | speaker (inside a quote: the quoted speaker) | stops at the period | punctuation; ×2 max (D-23) | free mixing | before its target |
| Speech manner `th…` | clause | text order | stance-word rules | speaker (a remark outside what is asked) | — | `/th/` root | stance stack | anywhere; start usual |
| Fill-ask blank `…r` | one word | — | in a dependent: belongs to `derl`, else to the outer `yel` | the one asked | until the next sentence | join vowel series; count 0/1/2+ | several (fill-all), `-x` | first in the body |
| Short reply | merges into the sentence before | — | never past a goodbye or a quote | replier | reads the sentence before | — | reply after reply | own sentence |

### Table B: boxes (fences)

| Box | Role letter | Inside read as Ageben | In | Out | Own act / topic / tone | Pointer to the whole box | Nest | Spoken | Count limit |
|---|---|---|---|---|---|---|---|---|---|
| Cite `x[…]` | all letters except `th` | yes | nothing (starts empty) | nothing | yes / yes / yes | yes (an ordinary noun) | yes | no (written only, D Spans) | — |
| Opaque `x<…>` | all except `th` | no | nothing | nothing | — | yes | inside a cite | no | — |
| Aside `x(…)` | `g w h th` only | yes | pointers back, `zawan` | nothing | yes (default statement) / no topic word / yes | **no** | yes | no | — |
| Island `{…}` | **none** | yes | everything that reaches the clause | binder stays inside | no / no / tone before the brace | — | **no** | **yes (breaks)** | **1 per clause, ≤ 1 phrase** |
| Dependent (stand-in) | stand-in's letter | yes | holder, *every*, tags, channel | act, outer stance | stance belongs to the inner clause | stand-in | yes | yes | — |
| Clause in a join | — | yes | act, *every*, tags, channel | stance, holder | — | — | — | yes | — |

Shared marks: `~` approximate, `@` name (≈ `-n`), `^@` one instance (≈ `-ln`), `#` editorial, `|` close-all, `gl` before the opener for a pre-noun `/ɡ/` span, and a tone mark before the opener for the whole box. Six boxes, four bracket types, seven marks.

### Proposed new trait dimensions

- **Grade meaning**: the holding scale (`l` firm / `m` soft / `r` for now) on closed vowel words, vs the root sense on root words. It recurs across act, polar and (probably) say-words.
- **Answer owed**: yes (question, quiz, `yel yol`), no (rhetorical, `yul yel`), confirm (check-back). Today stacked acts restate this for each pair.
- **Intensifier**: doubling / `!!` / degree word / none (see S2).
- **Slot vs comment**: the box fills a verb role (cite, opaque) or comments (aside). This predicts the role-letter sets in Table B: a comment box takes only the modifier letters `g w h th`, and a slot box takes the role letters.
- **Spoken edge**: written only (spans) vs voiced (island breaks, period rest).

### Rules that traits fully predict (state once, cite)

1. The act word reaches every joined clause but not quotes, asides or dependents (Reach + Box).
2. Speaker stance in a question is not asked (Owner); a channel in a question asks about the listener's grounds (Owner = the one asked).
3. A quote keeps its own act word, tone and topic, and stance words stop at the bracket (Box closed both ways). quote-contents#act-words and #topics restate this.
4. An aside's question is wondered aloud, and a reply answers the outer sentence (Box: nothing reaches out).
5. A tone mark before a bracket or brace covers the box (tone reach "attached = its target", target = box).
6. `?` placement in questions (S1).
7. All stacked-act readings, written `yal` in stacks, and doubling (S4).
8. A blank in a dependent belongs to `derl` and not to `darl`: the stand-in vowel is the act series, and `e` = question. This is a good example of the vowel series doing real work.
9. Short-reply carry (S8, if accepted).
10. Span `/y/` call vs reaction by `@`, parallel to `-n` vs `-l/-m` (Grade).

### Irreducible exceptions

- Island: no role letter, one per clause, no nesting, at most one phrase, spoken by breaks. The reason is in scope-islands (a missed closing break costs at most part of a phrase), so this is a justified exception.
- Aside: `zawan` crosses in; an aside gives pointers nothing to point back to; no topic words (D-20).
- A channel carries into every box except a quote (word-reach).
- A citation reply is allowed only for `zar`/`dar` (D-65, D-79).
- `/b/` after a `/y/` word opens the body instead of being hosted (D-43).
- A call is never graded (`turnWordModifier`).
- Polar target `o` = claim: a stack-order constraint (D Stacked vowels), not a meaning choice.
- Prohibition uses the statement's verb-late order, so a missed `yul` is not recoverable from order (D-44, D-59). Doubling is the stated remedy.

## 3. The reusable vowel series: consistency check

| Series in this cluster | Follows | Consistent? |
|---|---|---|
| Act `a/o/e/u` = statement/command/question/prohibition | join series (grows / rank / choice / not) | yes |
| Stand-in `darl/dorl/derl/durl` | act series | yes, and it predicts blank ownership |
| Fill-ask `…ar/or/er/ur`, with item count | join series + the single-item count | yes |
| Discourse glue `al/ol/el/ul`, resume `ar/or/er/ur` | join / hook series | yes |
| Polar two-vowel stacks | family + target, own reading | **partly**: second-vowel meanings do not match the act series, and the page's cue column uses a third reading (S5) |
| Act / polar endings `l/m/r` | holding scale | yes; reactions differ (S10) |
| Span marks `@` / `^@` | ending `-n` / `-ln` | yes (only the `^@` page says so; it could be a table) |

The series is reused consistently everywhere except the polar stacks. Teaching order varies: pages list acts as `a e o u`, while the vowels cheat sheet columns run `a o e u`. That is minor, but a learner meets two orders.

## 4. Quick wins

1. **S1, one `?`**: one definition (rising, open voice) on tone-marks. questions#question-tone then becomes a derived placement note, and the "recommended / adds nothing" conflict is settled.
2. **S5, polar cue column**: rewrite the six Cue cells to the family/target reading that the design decision already chose.
3. **S3, turn-edge template**: one slot template on speech-moves that every other `/y/` page cites.

## 5. Bold ideas

1. **One box grammar.** Every fence is `[letter][marks]open … [#][|]close`, and its behavior is a row of Table B traits (role-letter set from *slot vs comment*, in/out permeability, own act/topic/tone, pointer target, nesting, spoken). The span pages shrink to trait rows plus the island's justified exceptions. Open questions: does `|` close an open island too, and should `#` work on islands? Neither is stated anywhere I read.
2. **Closed `/y/` words share one grammar.** Act and polar words are both closed vowel words with the holding-scale endings. Give them one shared rule set: double to insist, first word = real move and second = how it sounds, ending grades its own word. This allows polar pairs where a reading exists (for example `yaol yael`-type combinations are currently rejected). It needs D-31 revisited. The gain: one stacking rule and one intensity rule for all closed turn words. The risk: an answer that "sounds like" another answer may have weak psychological payoff, so start with doubling only.
3. **Short replies by owner.** Recast short replies as *re-say the previous claim minus speaker-owned words, then slot the reply's words in by letter*. This could replace much of the 2,600-token section with one principle plus the citation exception. Check first whether holder `/th/` words should carry, which would be a change in reading.

## Not covered

claritish/tone-marks (skimmed only: English bonus, out of grammar scope); Practice sections of every page; the full prose of fill-ask-jobs#short-replies and spans#asides beyond their summaries; whether `|` / `#` apply to islands.
