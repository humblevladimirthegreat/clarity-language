---
band: intermediate
checkpoint:
  path: 50
  status: exists
  setting: a detective interview
  introduces: >-
    Fuller polar inventory; confirming a negative; yes/no with single-item/standalone; check-backs
  notes: >-
    Rhetorical questions, quizzes, and stacked questions are Intermediate on `more-turn-words.md`
movedFrom:
  - from: /questions.html#intermediate
  - from: /polar-inventory.html#polar-particle-fuller-inventory
    to: the-six-polar-words
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (4): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #yes-no-and-not-that: 2 grammar row cites (src/grammar/)
- #the-six-polar-words: 1 construction home, 3 closed words, 17 grammar row cites (src/grammar/)
- #polar-endings: 9 closed words, 3 grammar row cites (src/grammar/)
- #answer-command: 8 grammar row cites (src/grammar/)
- #polar-pairs: 7 grammar row cites (src/grammar/)
- #check-backs: 1 rejection, 17 grammar row cites (src/grammar/)
- #confirming-a-negative: 4 grammar row cites (src/grammar/)
- #yes-no-with-single-item-standalone: 7 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 2 grammar row cites (src/grammar/)
- #intermediate-ageben-to-english: 2 grammar row cites (src/grammar/)
- #intermediate-pick-one: 3 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- polar-inventory.md
-->

# Yes, no, and not that {#yes-no-and-not-that}

This page completes the short answer words. Six polar words let you agree, deny, take up or turn down an option, reject a loaded question, or decline to answer, each firmly, softly, or for now, and they answer a command as well as a claim. Every polar word also works as a check-back, a short turn after your sentence that asks the listener for that answer. A question that already contains *not* is answered about that negative claim. A yes/no question can also check one named item with a join.

### The six polar words {#the-six-polar-words}
<!-- Agent summary: six polar words = `y`{data-form=form.roleLetter.act} + two vowels + ending. First vowel = family: `u`{data-form=form.forceVowel.not} not, `a`{data-form=form.forceVowel.and} add, `o`{data-form=form.forceVowel.rankMore} pass; second = what you answer: `o`{data-form=form.forceVowel.rankMore} the claim or the order, `e`{data-form=form.forceVowel.orExactlyOne} this option, `a`{data-form=form.forceVowel.and} the question's own premise (a claim takes `o`{data-form=form.forceVowel.rankMore} because there is no `aa`{data-form=none} stack: only `ua`{data-form=parser.JOIN_SERIES.everything-but} `uo`{data-form=parser.JOIN_SERIES.rank/less} `ue`{data-form=parser.JOIN_SERIES.anything-but} `ao`{data-form=parser.JOIN_SERIES.in-order} `ae`{data-form=parser.JOIN_SERIES.and/or} `oe`{data-form=parser.JOIN_SERIES.equal-rank}); the three `u`{data-form=form.forceVowel.not} words fall, the others rise. New here: `yuel` reject this option (*not that*), partner of `yael`; `yual` reject the question's premise (*the question doesn't apply*; with it you judge the question, you don't refuse to answer; `yuol` says only that the claim is false); `yoel` decline to answer (no denial, no judgment of the question). Endings on the settled-to-passing scale: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} firm, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} soft, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for now (provisional, you expect to revisit it): `yuol` / `yuom` / `yuor`; `yaor` accepts a claim for now without committing (≠ agreement); `yuor` holds off on the claim, `yuar` on what the question took for granted; `yoem` *I'd rather not say*, `yoer` *pass, for now*. Command (`yol`) or request (`yom`) → the same words say whether you will do it: after a flat command `yaol` *will do* / `yuol` *I won't*; after a request the `e`{data-form=form.forceVowel.orExactlyOne} words fit better (`yael`, `yaer`, `yuel`, `yuer`); `yual` *that can't be done*; `yoel` *I won't say*. Two stacked act words → answer the first, the real act: `yol yel vowurol zawan. yael.` Stronger stance = tone mark `!!` on the same word (`!!yael`, `!!yuel`), or the same word twice. Placement: alone (`yaol`), before a body (`yaol zazozon vowurol`), or as a check-back in the next turn; after polar word + body continue with `/x/`; another polar word after the body only in a new turn. Thinking aloud: `yuol` a correction, `yael` the next step, `yaol` a point you settle. *not* inside the clause = `zul` / `vul`. Turn-edge slot (speech-moves#turn-edge): a polar word comes last, right before the body (in an answer where the act word would go; after `yel` in a check-back); no act word follows it (an answer and then a question are two turns). Endings: a closed vowel word, so the ending grades how you hold it, as on an act word. Two polar words (#polar-pairs), side by side, at most two: the same word twice insists (`yom vowurol zawan. yuel yuel.` *No, no thanks!*), like a doubled act word; two different words read as stacked act words: the first is the answer (the one a check-back asks about and a later turn holds you to), the second qualifies it, pulling the other way on the same point (`yaol yuol` *yes, but partly no*; `yuol yaol` *no, but partly yes*) or answering another point (`yaol yuel` *true, but no thanks*; `yuol yual` *no, and the question doesn't apply anyway*); each ending grades its own word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #the-six-polar-words | rows f790570c1c87 | prose 09a64a56aad4 | confirmed by agent 2026-12-17, prose changed
rows: 1 (src/grammar/questions/polar.ts)
form fuller | set parser.POLAR_CONSTRUCTIONS
row polar.fuller | word | allowed
  slot: root fuller {parser.POLAR_CONSTRUCTIONS}
  also cites: polar-inventory.md#the-six-polar-words
  accept: yom vowurol zayan. yuel.
  teach: yom vowurol zayan. yuel. ; yol vowurol zawan. yual. ; yel zalazun vezuvel. yoel. ; yel zazozon vowurol ul blohahal. yuar. ; yoem
-->

English answers a yes/no question with more than *yes* and *no*: *not that one*, *the question doesn't apply*, *I'd rather not say*. Beginner already used *yes* / *true* (`yaol`), *no* / *false* (`yuol`), and *sure* (`yael`). Three more polar words reject an option (`yuel`), reject the question itself (`yual`), and decline to answer (`yoel`), so you can turn down an option or a loaded question, or not answer, without saying *no*.

To learn the six, read the two vowels one at a time. The first vowel names the family: `u`{data-form=form.forceVowel.not} not, `a`{data-form=form.forceVowel.and} add, `o`{data-form=form.forceVowel.rankMore} pass. The second vowel says what you are answering: `o`{data-form=form.forceVowel.rankMore} the claim or the order, `e`{data-form=form.forceVowel.orExactlyOne} this option, `a`{data-form=form.forceVowel.and} the question's own premise. You can also hear the family. Each vowel has its own pitch and `u`{data-form=form.forceVowel.not} is the highest, so the three words of the *not* family [fall](phonotactics.md#phonotactics) and the other three rise.

To say *yes* to a claim you might take the *add* vowel `a`{data-form=form.forceVowel.and} twice and say `yaal`{data-form=none}, but `yaal`{data-form=none} is not a word. A claim takes `o`{data-form=form.forceVowel.rankMore}, not `a`{data-form=form.forceVowel.and}, as its second vowel, so *yes* is `yaol`: the six stacks in the table are the whole set of vowel stacks (`ua`{data-form=parser.JOIN_SERIES.everything-but} `uo`{data-form=parser.JOIN_SERIES.rank/less} `ue`{data-form=parser.JOIN_SERIES.anything-but} `ao`{data-form=parser.JOIN_SERIES.in-order} `ae`{data-form=parser.JOIN_SERIES.and/or} `oe`{data-form=parser.JOIN_SERIES.equal-rank}, each in the order `u`{data-form=form.forceVowel.not}, `a`{data-form=form.forceVowel.and}, `o`{data-form=form.forceVowel.rankMore}, `e`{data-form=form.forceVowel.orExactlyOne}), and `aa`{data-form=none} is not one of them.

<!-- table-source: closed.polar+parser.JOIN_SERIES column=Ageben -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`ao`{data-form=parser.JOIN_SERIES.in-order}** (`yaol`) | the claim matches, or *got it*; comply with an order | *true* · *will do* | `a`{data-form=form.forceVowel.and} add + `o`{data-form=form.forceVowel.rankMore} the claim or order (judged in line) |
| **`uo`{data-form=parser.JOIN_SERIES.rank/less}** (`yuol`) | flip / mismatch; refuse an order | *false* · *I won't* | `u`{data-form=form.forceVowel.not} not + `o`{data-form=form.forceVowel.rankMore} the claim or order (judged out of line) |
| **`ae`{data-form=parser.JOIN_SERIES.and/or}** (`yael`) | take up an offered option | *sure* | `a`{data-form=form.forceVowel.and} add + `e`{data-form=form.forceVowel.orExactlyOne} this option |
| **`ue`{data-form=parser.JOIN_SERIES.anything-but}** (`yuel`) | reject this option | *not that* | `u`{data-form=form.forceVowel.not} not + `e`{data-form=form.forceVowel.orExactlyOne} this option |
| **`ua`{data-form=parser.JOIN_SERIES.everything-but}** (`yual`) | reject the question's premise | *neither: the question doesn't apply* | `u`{data-form=form.forceVowel.not} not + `a`{data-form=form.forceVowel.and} the question's own premise |
| **`oe`{data-form=parser.JOIN_SERIES.equal-rank}** (`yoel`) | decline to answer | *I won't answer* | `o`{data-form=form.forceVowel.rankMore} pass + `e`{data-form=form.forceVowel.orExactlyOne} this option (decline to answer) |

`yuel` turns down an option that someone puts to you, such as a suggestion made with the request word `yom`. It's the *not* partner of `yael`, which takes the option up:

> `yom vowurol zayan. yael.`
>
> y-request | v-walk | z-interlocutors . y-sure
>
> "Let's walk." "Sure."

> `yom vowurol zayan. yuel.`
>
> y-request | v-walk | z-interlocutors . y-refuse-option
>
> "Let's walk." "Not that."

`yual` answers a question that assumes something false. *Have you stopped saying untrue things?* has no honest *yes* or *no* if you never did. `yual` says so in one word, and you don't have to accept what the question assumed.

> `yel zazozon vowurol ul blohahal. yual.`
>
> y-question | z-Azozon | v-walk | [from | bl-house] . y-reject-frame
>
> "Did Azozon walk away from the house?" "The question doesn't apply." (Azozon was never at the house)

`yuol` after the same question says only that the claim is false:

> `yel zazozon vowurol ul blohahal. yuol.`
>
> y-question | z-Azozon | v-walk | [from | bl-house] . y-no
>
> "Did Azozon walk away from the house?" "No."

With `yual` you judge the question. It isn't a refusal to answer: for that, use `yoel` (below).

#### Three endings {#polar-endings}

Each polar word takes one of three endings. A polar word is a closed vowel word, as an [act word](/firm-soft#firm-or-soft-act) is, so its ending says how you hold the word. The endings follow the [settled-to-passing scale](/knowing#settled-to-passing) that you met on MAY, where `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is the settled end, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} the middle and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the passing end. On a polar word, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is the firm form and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the soft one. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} marks a stance you hold only *for now*: it's provisional, and you expect to revisit it.

<!-- table-source: closed.polar column=2 -->
<!-- cheat-sheet: talking -->
| | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} firm | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} soft | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for now |
|--|-------------|-------------|--------------------|
| `ao`{data-form=parser.JOIN_SERIES.in-order} | `yaol` *true* | `yaom` *I think so* | `yaor` *true, for now* / *I'll take that on board for now* |
| `uo`{data-form=parser.JOIN_SERIES.rank/less} | `yuol` *false* | `yuom` *I don't think so* | `yuor` *not so, for now* (I'm holding off, and may reconsider) |
| `ae`{data-form=parser.JOIN_SERIES.and/or} | `yael` *sure* | `yaem` *okay* | `yaer` *fine, for now* / *let's try it* |
| `ue`{data-form=parser.JOIN_SERIES.anything-but} | `yuel` *not that* | `yuem` *nah* | `yuer` *not that, for now* / *not right now* |
| `ua`{data-form=parser.JOIN_SERIES.everything-but} | `yual` *the question doesn't apply* | `yuam` *it's more complicated than that* | `yuar` *it doesn't apply, for now* (the premise fails at the moment) |
| `oe`{data-form=parser.JOIN_SERIES.equal-rank} | `yoel` *I won't answer* | `yoem` *I'd rather not say* | `yoer` *pass, for now* |

Here's *no* with each ending, as an answer to the same question:

> `yel zalazun vezuvel. yuol.`
>
> y-question | z-Alazun | v-sleep . y-no
>
> "Is Alazun asleep?" "No."

> `yel zalazun vezuvel. yuom.`
>
> y-question | z-Alazun | v-sleep . y-no-soft
>
> "Is Alazun asleep?" "I don't think so."

> `yel zalazun vezuvel. yuor.`
>
> y-question | z-Alazun | v-sleep . y-no-for-now
>
> "Is Alazun asleep?" "Not so, for now."

**`yaor`** accepts a claim for now without committing to it. English *oh, I see* often sounds like agreement, but `yaor` is not agreement. You can restate the claim after the polar word:

> `zazozon vowurol. yaor zazozon vowurol.`
>
> z-Azozon | v-walk . y-yes-for-now | z-Azozon | v-walk
>
> "Azozon walks." "All right, so Azozon walks, for now."

Compare the firm `yaol zazozon vowurol` *Yes, Azozon walks.*

The option words take the endings too. `yaem` is *okay*, and `yaer` is *fine, for now* or *let's try it*. On the other side, `yuem` is *nah* and `yuer` is *not right now*.

The `ua`{data-form=parser.JOIN_SERIES.everything-but} words reject what the question assumes, and they take the same three endings. `yuam` is the soft form:

> `yel zazozon vowurol ul blohahal. yuam.`
>
> y-question | z-Azozon | v-walk | [from | bl-house] . y-reject-frame-soft
>
> "Is Azozon walking away from the house?" "It's more complicated than that."

**`yuar`** says the question's premise fails at the moment, though it may hold later. With `yuor` you hold off on the claim, and with `yuar` you hold off on what the question took for granted.

> `yel zazozon vowurol ul blohahal. yuar.`
>
> y-question | z-Azozon | v-walk | [from | bl-house] . y-reject-frame-for-now
>
> "Is Azozon walking away from the house?" "The question doesn't apply, for now." (Azozon isn't at the house yet)

`yoel`, `yoem` and `yoer` decline to answer without saying *no* and without judging the question. `yoel` is the firm *I won't answer*, `yoem` is the softer *I'd rather not say*, and `yoer` is a pass for now:

> `yel zalazun vezuvel. yoel.`
>
> y-question | z-Alazun | v-sleep . y-decline-to-answer
>
> "Is Alazun asleep?" "I won't answer."

> `yel zalazun vezuvel. yoer.`
>
> y-question | z-Alazun | v-sleep . y-decline-to-answer-for-now
>
> "Is Alazun asleep?" "I'll pass for now."

#### Answering a command or request {#answer-command}

A command (`yol`) or request (`yom`) is not a claim, so *true* and *false* do not fit it. The same polar words answer it, but now they say whether you will do what was asked. The `o`{data-form=form.forceVowel.rankMore} in `yaol` / `yuol` is the command vowel of `yol` itself.

<!-- table-source: closed.polar column=2 -->
| Stance | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} firm | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} soft | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for now |
|--------|-------------|-------------|----------------|
| `ao`{data-form=parser.JOIN_SERIES.in-order} accept the order | `yaol` *will do* | `yaom` *okay, I'll try* | `yaor` *will do, for now* |
| `uo`{data-form=parser.JOIN_SERIES.rank/less} refuse the order | `yuol` *I won't* | `yuom` *I'd rather not* | `yuor` *I won't, for now* |
| `ae`{data-form=parser.JOIN_SERIES.and/or} take it up as an offer | `yael` *sure, I'll take that on* | `yaem` *okay, fine* | `yaer` *fine, for now* |
| `ue`{data-form=parser.JOIN_SERIES.anything-but} reject this option | `yuel` *not that* | `yuem` *nah* | `yuer` *not that, for now* |
| `ua`{data-form=parser.JOIN_SERIES.everything-but} reject the premise | `yual` *that can't be done* | `yuam` *it's more complicated than that* | `yuar` *it doesn't apply, for now* |
| `oe`{data-form=parser.JOIN_SERIES.equal-rank} decline to answer | `yoel` *I won't say* | `yoem` *I'd rather not say* | `yoer` *pass, for now* |

After a flat command, `yaol` says you will do it and `yuol` says you won't:

> `yol vowurol zawan. yaol.`
>
> y-command | v-walk | z-listener . y-yes
>
> "Walk." "Will do."

> `yol vowurol zawan. yuol.`
>
> y-command | v-walk | z-listener . y-no
>
> "Walk." "I won't."

After a request (`yom`), the `e`{data-form=form.forceVowel.orExactlyOne} words fit better, because you are choosing whether to take it on:

> `yom vowurol zawan. yaer.`
>
> y-request | v-walk | z-listener . y-sure-for-now
>
> "Please walk." "Fine, for now."

> `yom vowurol zawan. yuer.`
>
> y-request | v-walk | z-listener . y-refuse-option-for-now
>
> "Please walk." "Not right now."

`yual` rejects the premise of the order, which in English is *that can't be done*:

> `yol vowurol zawan. yual.`
>
> y-command | v-walk | z-listener . y-reject-frame
>
> "Walk." "That can't be done."

The `oe`{data-form=parser.JOIN_SERIES.equal-rank} words still decline to answer, and `yoel` here is *I won't say*.

After [two stacked act words](more-turn-words.md#stacked-acts), answer the first one, the act the speaker really does. The second word only says how the turn sounds. A request that sounds like a question (`yol yel …`) takes `yael` / `yuel`, not a *yes* or *no* about whether you could.

> `yol yel vowurol zawan. yael.`
>
> y-command | y-question | v-walk | z-listener . y-sure
>
> "Could you walk?" "Sure."

For a stronger stance, keep the word and put the [tone mark](tone-marks.md#showing-your-tone) `!!` in front of it. That is one way a polar word [insists](more-turn-words.md#insisting), and saying it twice is the other. `!!yael` is *Absolutely!* / *Yes, please!*, and `!!yuel` is *Hell no!*

> `yom vowurol zawan. !!yael.`
>
> y-request | v-walk | z-listener . !!y-sure
>
> "Please walk." "Absolutely!"

> `yom vowurol zawan. !!yuel.`
>
> y-request | v-walk | z-listener . !!y-refuse-option
>
> "Please walk." "Hell no!"

This table sums up which words answer which kind of turn:

<!-- table-source: closed.polar column=2 -->
| Ask flavor | Firm (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) | Soft (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) |
|------------|----------------|----------------|
| *Is it so?* / confirm the claim | `yaol`, deny with `yuol` | `yaom`, deny with `yuom` |
| *Want this?* / offer | `yael`, reject-this with `yuel` | `yaem`, reject-this with `yuem` |
| Command (`yol`) | `yaol`, refuse with `yuol` | `yaom`, refuse with `yuom` |
| Loaded question | `yual` | `yuam` |
| Declined question | `yoel` | `yoem` |

In the [opening of a turn](/speech-moves#turn-edge), a polar word comes last, right before the body: where the act word would go in an answer, and after `yel` in a check-back. No act word follows it, because an answer and then a question are two turns.

A polar word can stand alone (`yaol`), sit before a body (`yaol zazozon vowurol`), or come as a confirming check-back in the next turn after `.`. After a polar word plus a body, continue with `/x/`, and write another polar word only in a new turn. After `yuol`, as after `yaol`, the body is your own claim: restate the denial (`yuol zalazun vezuvel vul` *No, Alazun isn't asleep*), or say what holds instead (`yuol zalazun vehohel` *No, Alazun is sitting*). When you think aloud on your own, `yuol` can mark a correction, `yael` the next step, and `yaol` a point you settle.

**Compare with:** *not* inside the clause uses `zul` / `vul`. Polar `yuol` / `yuel` answer a *yes* / *no* or an offer.

#### Two polar words in a row {#polar-pairs}

Two polar words can stand side by side, with nothing between them, as [two act words](more-turn-words.md#stacked-acts) can. A third would start a new turn.

The same word twice insists, as a [doubled act word](more-turn-words.md#doubled-act) does:

> `yom vowurol zawan. yuel yuel.`
>
> y-request | v-walk | z-listener . y-refuse-option | y-refuse-option
>
> "Please walk." "No, no thanks!"

Two different words read as stacked act words do. The first is your answer: it is the word a check-back asks about, and the one a later turn holds you to. The second qualifies it. It can pull the other way on the same point: `yaol yuol` is *yes, but partly no*, and `yuol yaol` is *no, but partly yes*.

> `yel zazozon vowurol. yuol yaol.`
>
> y-question | z-Azozon | v-walk . y-no | y-yes
>
> "Does Azozon walk?" "No, but partly yes."

Or the second word can answer another point: `yaol yuel` is *true, but no thanks*, and `yuol yual` says the claim is false and the question doesn't fit anyway.

> `yel zawan venumul huvum. yuol yual.`
>
> y-question | z-listener | v-misstate | h-no-longer . y-no | y-reject-frame
>
> "Have you stopped misstating things?" "No, and the question doesn't apply anyway."

Each word takes its own ending, so the answer in `yel zazozon vowurol. yaol yuom.` is a firm *yes* with a soft *but maybe partly not*.

### Check-backs: asking for an answer {#check-backs}
<!-- Agent summary: check-back = an act word (most often `yel`) + a polar word as a turn of its own, after your sentence and its period; with `yel` it asks the listener for that answer, so name the answer you want to make easy to give. After a claim: `yel yaol` *…, right?* (leans toward agreement), `yel yuol` *…, or am I wrong?* (invites a correction), `yel yaor` *…, can we go with that for now?* After a request or a suggestion: `yel yael` *…, okay?* / *…, deal?*, `yel yuel` *…, or would you rather not?* After a question: `yel yoem` *…, or would you rather not say?* Soft `yem` asks more gently (`yom vowurol zayan. yem yael.` *…, if that's okay?*); the other polar words and endings make check-backs the same way. After two stacked act words the check-back asks about the first, the real act: `yol yem vowurol zawan. yel yael.` is an order; `yom vowurol zawan. yel yael.` is a real request the listener may turn down. Two polar words in a check-back (`yel yaol yuol`): it asks about the first. Polar word alone (`yael`) = the answer itself; `yel` first = asks for that answer. Any act word opens a check-back and does its usual act to the answer the polar word names: `yel` / `yem` ask for it; `yal` states it yourself (`zazozon vowurol. yal yaol.` *surely that's true*, stronger than `yaol` alone, which backs your statement up); `yol` orders the listener to give it (`yom vowurol zayan. yol yael.` *say yes!*); `yul` forbids them to give it (`yom vowurol zayan. yul yuel.` *don't say no*). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #check-backs | rows 3cc8a149d849 | prose 135ee82e60b6 | confirmed by agent 2026-12-17, prose changed
rows: 1 (src/grammar/questions/polar.ts)
form fuller / starter | set parser.POLAR_CONSTRUCTIONS
row checkBackBody | predicate | open | rejects checkBackBody
  slot: {parser.POLAR_CONSTRUCTIONS}
  on failure: after Force, Polar…
  note: The check-back asks about the sentence before it and is a turn of its own; a body after it would be a second move in the same turn, and no question has asked for one.
  advice: End the check-back with a period (`zazozon vowurol. yel yaol.`).
  also cites: polar-inventory.md#yes-no-and-not-that, questions.md#polar-particle
  accept: zazozon vowurol. yel yaol.
  teach: zazozon vowurol. yel yaol.
  reject: yol yael zazozon vowurol.
-->

English adds a short tag to ask for an answer: *…, right?*, *…, okay?*, *…, or am I wrong?* Beginner closed a claim with the check-back `yel yaol` (*…, right?*). Every polar word works as a check-back the same way: finish your sentence with its period, then write `yel` and the polar word as a turn of their own. The check-back asks the listener for that answer. Naming an answer makes it easy to give, so pick the one you want to make easy.

After a claim, `yel yaol` leans toward agreement. **`yel yuol`** asks *or am I wrong?*, which invites a correction:

> `zazozon vowurol. yel yaol.`
>
> z-Azozon | v-walk . y-question | y-yes
>
> "Azozon walked, right?"

> `zazozon vowurol. yel yuol.`
>
> z-Azozon | v-walk . y-question | y-no
>
> "Azozon walked, or am I wrong?"

After a request or a suggestion, **`yel yael`** asks *okay?*: will they take it up? **`yel yuel`** asks *or would you rather not?*, which makes turning it down the easy answer.

> `yom vowurol zayan. yel yael.`
>
> y-request | v-walk | z-interlocutors . y-question | y-sure
>
> "Let's walk, okay?"

> `yom vowurol zawan. yel yuel.`
>
> y-request | v-walk | z-listener . y-question | y-refuse-option
>
> "Please walk, or would you rather not?"

<!-- cheat-sheet: talking -->
| Ageben | Use | English |
|--------|-----|---------|
| `yel yaol` | ask them to confirm a claim | *…, right?* |
| `yel yuol` | invite a correction | *…, or am I wrong?* |
| `yel yael` | ask them to take up a request or an offer | *…, okay?* / *…, deal?* |
| `yel yuel` | offer them the refusal | *…, or would you rather not?* |
| `yel yaor` | ask them to accept it for now | *…, can we go with that for now?* |
| `yel yoem` | after a question, offer them a pass | *…, or would you rather not say?* |

The last two rows work the same way. `yel yaor` asks the listener to accept your claim for now:

> `zazozon vowurol. yel yaor.`
>
> z-Azozon | v-walk . y-question | y-yes-for-now
>
> "Azozon walks, can we go with that for now?"

`yel yoem` goes after a question of yours and offers the listener the choice not to answer it:

> `yel zalazun vezuvel. yel yoem.`
>
> y-question | z-Alazun | v-sleep . y-question | y-decline-to-answer-soft
>
> "Is Alazun asleep, or would you rather not say?"

Soft `yem` asks more gently (`yom vowurol zayan. yem yael.` *Let's walk, if that's okay?*), and the other polar words and endings make check-backs the same way.

> `yom vowurol zayan. yem yael.`
>
> y-request | v-walk | z-interlocutors . y-soft-question | y-sure
>
> "Let's walk, if that's okay?"

After [two stacked act words](more-turn-words.md#stacked-acts), a check-back asks about the first one, the real act. A command that sounds gentle is still a command, so *okay?* after it asks about an order:

> `yol yem vowurol zawan. yel yael.`
>
> y-command | y-soft-question | v-walk | z-listener . y-question | y-sure
>
> "Would you maybe walk? Okay?" (it is an order)

**Compare with:** `yom vowurol zawan. yel yael.` is a real request, which the listener is free to turn down.

A check-back can hold [two polar words](#polar-pairs) as well, and it asks about the first one, as an answer's first word is the answer:

> `zazozon vowurol. yel yaol yuol.`
>
> z-Azozon | v-walk . y-question | y-yes | y-no
>
> "Azozon walks, right? Or partly not?"

**Compare with:** the answer itself is the polar word alone (`yael` *sure*). The check-back puts `yel` first, so it asks for that answer instead of giving it.

Any [act word](speech-moves.md#speech-act-beginner) can open a check-back, and it does its usual act to the answer the polar word names. With `yel` or `yem` you ask the listener for that answer, with `yal` you state it yourself, with `yol` you order the listener to give it, and with `yul` you forbid them to give it.

In `zazozon vowurol. yal yaol.`, the check-back after your own statement says *surely that's true*. It is stronger than `yaol` alone, which backs the statement up.

> `zazozon vowurol. yal yaol.`
>
> z-Azozon | v-walk . y-statement | y-yes
>
> "Azozon walks. Surely that's true."

After a request, the check-back in `yom vowurol zayan. yol yael.` presses the listener to accept it, and the one in `yom vowurol zayan. yul yuel.` tells them not to turn it down:

> `yom vowurol zayan. yol yael.`
>
> y-request | v-walk | z-interlocutors . y-command | y-sure
>
> "Let's walk. Say yes!"

> `yom vowurol zayan. yul yuel.`
>
> y-request | v-walk | z-interlocutors . y-prohibition | y-refuse-option
>
> "Let's walk. Don't say no."

### Confirming a negative {#confirming-a-negative}
<!-- Agent summary: question that already contains *not* → `yaol` / `yuol` still say whether that negative claim matches: `yaol` confirms the denial (*true: they didn't*), `yuol` says the denial is false (*they did*). Contrast: `yel zazozon veruvol vul. yaol.` vs `yel zazozon veruvol vul. yuol.` Restate the body after the polar word to make the answer unmistakable (`yel zazozon veruvol vul. yaol veruvol vul.`). Offer words `yael` / `yuel` still answer *take this?*, not true/false. -->

When the question already contains *not* (*Didn’t Azozon run?*), *yes* and *no* still say whether *that claim* matches. `yaol` confirms the denial (*true: they didn’t*). `yuol` says the denial is false (*they did*).

> `yel zazozon veruvol vul. yaol.`
>
> y-question | z-Azozon | [v-run | v-not] . y-yes
>
> "Didn’t Azozon run?" "True, Azozon didn’t."

> `yel zazozon veruvol vul. yuol.`
>
> y-question | z-Azozon | [v-run | v-not] . y-no
>
> "Didn’t Azozon run?" "False, Azozon did."

Restate the body after the polar word to make the answer unmistakable:

> `yel zazozon veruvol vul. yaol veruvol vul.`
>
> y-question | z-Azozon | [v-run | v-not] . y-yes | [v-run | v-not]
>
> "Didn’t Azozon run?" "True, they didn’t run."

Offer words (`yael` / `yuel`) still answer *take this?*, not true/false.

### Checking one guess (*Just Azozon?*) {#yes-no-with-single-item-standalone}
<a id="yes-no-single-item-standalone"></a>
<a id="under-question"></a>
<!-- Agent summary: a yes/no question can check one named item: `yel` + a single-item join in place of a fill-ask blank; the join's ending says what you ask. Single-item `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = confirm that this one item alone is meant (`zazozon vowurol. yel zazozon zal.` *Just Azozon?*); single-item `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = take up the item you offer (`yel zarx vowurol. yel zahelan zam.` *How about Ahelan?*); `…ul` / `…um` = confirm or take up a denial (`yel zarx vowurol. yel zazozon zul.` *Not Azozon?*; `zum` leaves room for more left out); standalone `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = confirm there is nothing (`yel dar zazozon vayebel. yel dal.` *Nothing?*). *who* / *which* still uses join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (fill-ask): a blank to fill, not a yes/no check. -->

English checks one guess with a short question: *Just Azozon?*, *How about Ahelan?*, *Nothing?* A *yes/no* question can also check a *named* item: put a single-item join after `yel` instead of a fill-ask blank. A single-item join is a join after one item (`zazozon zal` *just Azozon*), and a standalone join has no items before it (`dal` *nothing*). The join's ending says what you ask:

| Join after the question | Asks the listener to | Example |
|-------------------------|----------------------|---------|
| Single-item `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | confirm that this one item alone is meant | *Just Azozon?*, *Has to be Azozon?* |
| Single-item `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | take up the item you offer | *How about Ahelan?* |
| `…ul` / `…um` | confirm or take up a denial | *Not Azozon?* |
| Standalone `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | confirm there is nothing | *Nothing?*, *Got nothing?* |

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, you ask the listener to confirm that this one item alone is meant:

> `zazozon vowurol. yel zazozon zal.`
>
> z-Azozon | v-walk . y-question | [z-Azozon | z-and]
>
> "Azozon walks." "Just Azozon?"

With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, you offer an item for the listener to take up. Watch the join's ending in this pair:

> `yel zarx vowurol. yel zahelan zam.`
>
> y-question | z-wh-x | v-walk . y-question | [z-Ahelan | z-and.open]
>
> "Who all walks?" "How about Ahelan?"

> `yel zarx vowurol. yel zahelan zal.`
>
> y-question | z-wh-x | v-walk . y-question | [z-Ahelan | z-and]
>
> "Who all walks?" "Just Ahelan?"

A join with the vowel `u`{data-form=form.forceVowel.not} denies its item (`zazozon zul` *not Azozon*), so the question checks a denial:

> `yel zarx vowurol. yel zazozon zul.`
>
> y-question | z-wh-x | v-walk . y-question | [z-Azozon | z-not]
>
> "Who all walks?" "Not Azozon?"

With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} in place of `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, the question leaves room for others to leave out too: `yel zarx vowurol. yel zazozon zum.` *Not Azozon, for one?*

A standalone join checks that there is nothing:

> `yel dar zazozon vayebel. yel dal.`
>
> y-question | d-wh | z-Azozon | v-see . y-question | d-none
>
> "What does Azozon see?" "Nothing?"

**Compare with:** *who* / *which* still uses join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} ([fill-ask](/questions#fill-ask-r)). There the join is a blank for the listener to fill, and here it names the item and asks only for *yes* or *no*.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a detective interview

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *phone* | `ovewel` | 📱 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *walk* | `vowurol` |
| *listener* | `awan` |
| *attest* | `vugel` |
| *tell* | `vezuyol` |
| *misstate* | `venumul` |
| *see* | `vayebel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Didn’t Azozon tell?* *True, Azozon didn’t.* (confirm the negative)

::: details Show answer
`yel zazozon vezuyol vul. yaol.`

y-question | z-Azozon | [v-tell | v-not] . y-yes
:::

**2.** *Please attest, okay?*

::: details Show answer
`yom vugel zawan. yel yael.`

y-request | v-attest | z-listener . y-question | y-sure
:::

**3.** *Azozon walks.* *Just Azozon?*

::: details Show answer
`zazozon vowurol. yel zazozon zal.`

z-Azozon | v-walk . y-question | [z-Azozon | z-and]
:::

**4.** *Did Azozon see the phone?* *I'd rather not say.*

::: details Show answer
`yel zazozon dovewel vayebel. yoem.`

y-question | z-Azozon | d-phone | v-see . y-decline-to-answer-soft
:::

**5.** *Doesn’t Alazun tell?* *No, sometimes Alazun does.*

::: details Show answer
`yel zalazun vezuyol vul. yuol. zalazun vezuyol har.`

y-question | z-Alazun | [v-tell | v-not] . y-no . z-Alazun | v-tell | h-sometimes

The short reply **`yel zalazun vezuyol vul. har.`** would carry the question's **`vul`** (*sometimes Alazun doesn't*), so restate the body to say *sometimes Alazun does*.
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon dovewel vayebel. yel dovewel der.`

::: details Show answer
z-Azozon | d-phone | v-see . y-question | [d-phone | d-any]

*Azozon saw a phone.* *Any phone?* (name one; any will do)
:::

**2.** `yel zazozon dovewel vayebel. yoer.`

::: details Show answer
y-question | z-Azozon | d-phone | v-see . y-decline-to-answer-for-now

*Did Azozon see the phone?* *I'll pass for now.*
:::

**3.** `zazozon venumul. yel yuol.`

::: details Show answer
z-Azozon | v-misstate . y-question | y-no

*Azozon said something untrue, or am I wrong?*
:::

**4.** `yom vugel zawan. !!yuel.`

::: details Show answer
y-request | v-attest | z-listener . !!y-refuse-option

*Please attest.* *Hell no!*
:::

**5.** `zazozon vayebel. yaor zazozon vayebel.`

::: details Show answer
z-Azozon | v-see . y-yes-for-now | z-Azozon | v-see

*Azozon sees.* *All right, so Azozon sees, for now.*
:::

**6.** `yel zalazun vezuyol vul. har.`

::: details Show answer
y-question | z-Alazun | [v-tell | v-not] . h-sometimes

*Doesn’t Alazun tell?* *Sometimes Alazun doesn’t.* (the short reply keeps the question's *not*)
:::

#### Pick one {#intermediate-pick-one}

**1.** *False, Alazun did say something untrue.* (answering *Didn’t Alazun say something untrue?*) `yel zalazun venumul vul. yuol.` or `yel zalazun venumul vul. yaol.`

::: details Show answer
`yel zalazun venumul vul. yuol.`

y-question | z-Alazun | [v-misstate | v-not] . y-no

The answer says whether the denial matches: **`yuol`** says it does not, so Alazun did say something untrue.
:::

**2.** *Did you stop saying untrue things?* (you never did) `yel zawan venumul huvum. yual.` or `yel zawan venumul huvum. yuol.`

::: details Show answer
`yel zawan venumul huvum. yual.`

y-question | z-listener | v-misstate | h-no-longer . y-reject-frame

**`yual`** rejects the question's premise; **`yuol`** would accept it and say you still do.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon saw the phone, right?* <!-- lint: error -->`zazozon dovewel vayebel. yaol.`

::: details Show answer
`zazozon dovewel vayebel. yel yaol.`

z-Azozon | d-phone | v-see . y-question | y-yes

Alone, **`yaol`** gives the answer; the check-back puts **`yel`** first to ask for it.
:::
