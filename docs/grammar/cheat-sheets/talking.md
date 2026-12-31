---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/talking.md
-->

<PrintButton />

# Talking cheat sheet {#talking-cheat-sheet}

This sheet summarizes [speech moves](/speech-moves), [questions](/questions), and [fill-ask roles](/fill-ask-roles). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## Starting a turn {#turns}

A `/y/` word starts a new turn and goes before the body of the clause. A `/y/` word after a finished body starts the next turn.

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Call someone](/speech-moves#vocative): `/y/` + name (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}) | `yalazun.` | *Alazun!* | B |
| [Call a kind](/speech-moves#vocative): `/y/` + kind with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | `yagayun` | *Guard!* (come here) | B |
| [Reaction](/speech-moves#interjections-reactions): `/y/` + root with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `yemel.` / `yemem.` | *What a surprise!* / *Amazing!* | B |
| [Reaction, not a call](/speech-moves#interjections-reactions): `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} vs `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | `yagayul` | *Guard!* (an alarm) | B |
| [Call a group](/collectives#vocatives-y) | `yawanx` | *hey, you all* | I |

## Speech acts {#acts}

The vowel picks the act: `a`{data-form=parser.JOIN_SERIES.and} statement, `o`{data-form=parser.JOIN_SERIES.rankMore} command, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} question, `u`{data-form=parser.JOIN_SERIES.not} prohibition. A period already marks a statement, so `yal` is usually left out.

| Act | Firm `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | Soft `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | For now `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | Stage |
|-----|-------------|-------------|----------------|-------|
| statement | [`yal`](/speech-moves#speech-act-beginner) *(often omitted)* | [`yam`](/firm-soft#firm-or-soft-act) *for what it's worth* | [`yar`](/firm-soft#act-for-now) *as things stand* | B |
| question | [`yel`](/speech-moves#speech-act-beginner) | [`yem`](/firm-soft#firm-or-soft-act) *I wonder* | [`yer`](/firm-soft#act-for-now) *just checking* | B |
| command | [`yol`](/speech-moves#speech-act-beginner) | [`yom`](/firm-soft#firm-or-soft-act) *please* | [`yor`](/firm-soft#act-for-now) *for now* | B |
| prohibition | [`yul`](/speech-moves#speech-act-beginner) | [`yum`](/firm-soft#firm-or-soft-act) *please don't* | [`yur`](/firm-soft#act-for-now) *hold off* | B |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Command](/speech-moves#speech-act-beginner) | `yol vowurol.` | *Walk!* | B |
| [Request with *let's*](/firm-soft#firm-or-soft-act) | `yom vowurol zayan.` | *Let's walk.* | B |
| [Soft prohibition with *let's not*](/firm-soft#firm-or-soft-act) | `yum zayan vezuvel.` | *Let's not sleep.* | B |
| [Provisional statement](/firm-soft#act-for-now) | `yar zazozon vowurol.` | *As things stand, Azozon walks.* | B |
| [Doubled act word](/more-turn-words#doubled-act): repeat only the opening act word | `yul yul vozuyul.` | *Don't sneak. I mean it.* | I |
| [Insisted statement](/more-turn-words#doubled-act) | `yal yal` | *I'm telling you, …* | I |
| [Pressing question](/more-turn-words#doubled-act) | `yel yel` | *I really need to know: …?* | I |
| [Urgent command](/more-turn-words#doubled-act) | `yol yol` | *Do it. Now.* | I |
| [Insistent plea](/more-turn-words#doubled-act) | `yom yom` | *please, please…* | I |

<PageBreak />

### Stacked act words {#stacked}

The [first act word](/more-turn-words#stacked-acts) is what you really do, the second how it sounds. The body takes the first word's order.

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Request that sounds like a question](/more-turn-words#stacked-acts) | `yol yel vabuvul dubogal zawan.` | *Could you punch the box?* | I |
| [Directive that sounds like a description](/more-turn-words#stacked-acts) | `yol yal` | *Passengers remain seated.* | I |
| [Teasing: sounds like *don't*, means *do*](/more-turn-words#stacked-acts) | `yol yul` | *Don't you dare finish those cookies.* | I |
| [Prohibition that sounds like a norm](/more-turn-words#stacked-acts) | `yul yal zayan dubogal vabuvul.` | *We don't punch the box.* | I |
| [Discouraging question](/more-turn-words#stacked-acts) | `yul yel` | *Must you?* | I |
| [Sarcastic dare](/more-turn-words#stacked-acts) | `yul yol dubogal vabuvul.` | *Go ahead, punch the box.* (don't) | I |
| [Claim as an instruction to notice](/more-turn-words#stacked-acts) | `yal yol` | *Mark my words.* | I |
| [Saying it while claiming you won't](/more-turn-words#stacked-acts) | `yal yul` | *I won't even mention that he lied.* | I |
| [Soft request that sounds like a question](/more-turn-words#stacked-acts) | `yom yel` | *Would you mind…?* | I |
| [Firm command that sounds like a gentle ask](/more-turn-words#stacked-acts) | `yol yem` | *Would you maybe…?* (not optional) | I |
| [Command with a *please* that is not optional](/more-turn-words#stacked-acts) | `yol yom` | *Please do it.* | I |
| [Offer that sounds like a command](/more-turn-words#stacked-acts) | `yom yol vehohel.` | *Sit, sit!* | I |
| [Rule for now](/more-turn-words#stacked-acts) | `yor yal` | *For now, everyone stays inside.* | I |
| [Soft norm](/more-turn-words#stacked-acts) | `yum yal` | *We'd rather people didn't…* | I |
| [Firm *no* that sounds like *not yet*](/more-turn-words#stacked-acts) | `yul yur` | *Let's hold off for now.* (never) | I |

<PageBreak />

## Tone marks {#tone-marks}

A [tone mark](/tone-marks#showing-your-tone) changes your voice only, never the speech act. Double a mark for more; stack different marks to mix (no spaces, any order, each at most twice).

<!-- cheat-sheet: talking -->
| Mark | Feeling | Cue | Stage |
|------|---------|-----|-------|
| `!` | strong feeling | English *!* | I |
| `?` | rising voice: unsure on a claim, asking on a question | English *…, I think*; an English question's rise | I |
| `%` | joking, teasing | a wink | I |
| `&` | contrast: this one, not another | *and* not the other | I |
| `;` | warm, affectionate | a soft pause | I |

| Where you write it | Colors | Example | Stage |
|--------------------|--------|---------|-------|
| [Attached to a word](/tone-marks#showing-your-tone) | that word | `zazozon ?dodozel vayebel.` | I |
| [Attached to a span](/tone-marks#showing-your-tone) | the span | `!d[ … ]` | I |
| [Alone, then a space](/tone-marks#showing-your-tone) | the rest, to the period | `! zazozon vowurol.` | I |
| [Doubled](/tone-marks#showing-your-tone) | stronger | `zazozon !!vowurol.` | I |
| [Stacked](/tone-marks#showing-your-tone) | mixed | `?! zalazun dodozel vayebel.` | I |

`yel` asks; `?` only raises your voice: it raises the whole word, and the word's vowel pitches keep their order inside it. A third copy (`!!!`) is not a mark.

## Speech manner {#manner}

A stance word says in words how you are speaking, where a tone mark only changes your voice.

| Ageben | English | Stage |
|--------|---------|-------|
| [`thagebem`](/tone-marks#speech-manner) | *to be clear* / *to put it plainly* | I |
| [`thavewom`](/tone-marks#speech-manner) | *frankly* / *honestly* | I |

<PageBreak />

## Asking {#asking}

### Yes/no and fill-in {#ask}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Yes/no question](/questions#question) | `yel zazozon vowurol.` | *Does Azozon walk?* | B |
| [Gentler](/questions#question) | `yem zalazun vezuvel.` | *Is Alazun sleeping, I wonder?* | B |
| [No body: ask about what was just said](/questions#question) | `yel.` | *Huh?* | B |
| [Fill one blank](/questions#fill-ask-r): join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in the slot | `yel zar vowurol.` | *Who walks?* | B |
| [Fill every blank](/questions#fill-all) | `yel zar dar vayebel.` | *Who sees what?* | B |
| [One blank, one known](/questions#fill-all) | `yel zar dodozel vayebel.` | *Who sees a dog?* | B |
| [Rise on the blank](/questions#question-tone) | `yel ?zar vowurol.` | *Who walks?* | B |
| [Rise on the whole question](/questions#question-tone) | `yel ? zazozon vowurol.` | *Does Azozon walk?* | B |
| [Check one named item](/polar-inventory#yes-no-single-item-standalone) | `zazozon vowurol. yel zazozon zal.` | *Azozon walks. Just Azozon?* | I |
| [Offer one named item](/polar-inventory#yes-no-single-item-standalone) | `yel zarx vowurol. yel zahelan zam.` | *Who all walks? How about Ahelan?* | I |

The reply to a fill-ask is the fill as a [citation](/word-endings#citation-forms), or a full sentence with role letters. The sentence still ends in a period.

### Which blank {#which-blank}

| You want | Write | English | Stage |
|----------|-------|---------|-------|
| [What kind?](/fill-ask-jobs#what-kind) | `yel gar zodozel.` | *What is the dog like?* | B |
| [When?](/fill-ask-jobs#when) | `yel har zahelan vowurol.` | *When does Ahelan walk?* | B |
| [Where?](/fill-ask-jobs#where) | `yel el blar zahelan vowurol.` | *Where does Ahelan walk?* | B |
| [Whose?](/fill-ask-jobs#whose) | `yel zodozel om blar vowurol.` | *Whose dog walks?* | B |
| [How?](/fill-ask-jobs#how) | `yel hewem blar zazozon vowurol.` | *How does Azozon walk?* | B |
| [Why?](/fill-ask-jobs#why) | `yel thahum blar zazozon vowurol.` | *Why does Azozon walk?* | B |
| [What for?](/fill-ask-jobs#why) | `yel thovam blar zawan vowurol.` | *What do you walk for?* | B |

<!-- cheat-sheet: talking -->
| Blank | Means | Stage |
|-------|-------|-------|
| [`gar`](/fill-ask-jobs#what-kind) / `ger` / `gur` | *what is it like?* / *like anything?* / *what else is it like?* | B |
| [`el blar`](/fill-ask-jobs#where) / `al blar` / `ul blar` / `ol blar` | *where (at)?* / *in what?* / *where from?* / *for what?* | B |
| [`el bler`](/fill-ask-jobs#where) / `el blur` | *anywhere?* / *where else?* | B |
| [`yel thahum blar`](/fill-ask-jobs#why) | *why?* | B |
| [`yel thovam blar`](/fill-ask-jobs#why) | *what for?* | B |
| [`yel thohem blar`](/fill-ask-jobs#why) | *under what condition?* | B |

<PageBreak />

### Fill-ask by vowel and count {#arity}

The blank `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} takes a vowel; the count is how many items you listed before it ([fill-ask vowels and how many items you list](/fill-ask-roles#fill-ask-arity)).

<!-- cheat-sheet: talking -->
| Items listed | `…ar` | `…er` | `…or` | `…ur` | Stage |
|--------------|---------|---------|---------|---------|-------|
| **0** | *who/what?* | *anything?* | *what's the priority?* | *what else?* | I |
| **1** | *which X?* | *any X?* | *which X is first?* | *what else besides X?* | I |
| **2+** | *which of these?* | *any of these?* | *which ranks highest?* | *other than these?* | I |

### Several answers {#several}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Who all, any kind](/questions#fill-all) | `yel zarx vowurol.` | *Who all walks?* | B |

### Questions inside other clauses {#embedded}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Report a question](/questions#embedded-whether) | `zazozon vayebel derl zalazun vowurol.` | *Azozon sees whether Alazun walks.* | B |
| [Blank belongs to *whether*](/fill-ask-roles#blank-in-dependent) | `yel zawan vanam derl zar vowurol.` | *Do you know who walks?* | I |
| [Blank belongs to the outer question](/fill-ask-roles#blank-in-dependent) | `yel zawan vevemel darl zar vowurol.` | *Who do you think walks?* | I |
| [Question you don't want answered](/more-turn-words#stacked-acts): `yal` before `yel` | `yal yel ?zar vegemal.` | *Who cares?* (nobody) | I |
| [Musing](/more-turn-words#stacked-acts) | `yam yel ?zar vegemal.` | *Who really cares, though?* | I |
| [Rhetorical for now](/more-turn-words#stacked-acts) | `yar yel` | *Surely, as things stand…?* | I |
| [Sounds like idle wondering](/more-turn-words#stacked-acts) | `yal yem` | *I wonder who cares…* | I |
| [Sounds like a check](/more-turn-words#stacked-acts) | `yal yer` | *Just checking, it's Tuesday, right?* | I |
| [Quiz](/more-turn-words#stacked-acts): `yel` before `yal`, you know the answer | `yel yal ?zar dubogal vabuvul.` | *So who punched the box?* | I |
| [Gentle quiz](/more-turn-words#stacked-acts) | `yem yal` | *I think you know this one…* | I |
| [Question demanded as an order](/more-turn-words#stacked-acts) | `yel yol` | *Tell me where you were.* | I |
| [Question that hopes for *no*](/more-turn-words#stacked-acts) | `yel yul ? zawan vudurul.` | *You're not leaving, are you?* | I |

<PageBreak />

## Answering {#answering}

Write `y`{data-form=form.roleLetter.act}, two vowels, then an ending. A turn holds one polar word; an answer followed by a question is two turns.

<!-- cheat-sheet: talking -->
| Stance | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} firm | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} soft | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for now | Stage |
|--------|-------------|-------------|----------------|-------|
| [`ao`{data-form=parser.JOIN_SERIES.inOrder}](/polar-inventory#polar-endings) accept, match | `yaol` *yes* / *will do* | `yaom` *I think so* | `yaor` *true, for now* | B / I |
| [`uo`{data-form=parser.JOIN_SERIES.rankLess}](/polar-inventory#polar-endings) refuse, mismatch | `yuol` *no* / *I won't* | `yuom` *I don't think so* | `yuor` *not so, for now* | B / I |
| [`ae`{data-form=parser.JOIN_SERIES.andOr}](/polar-inventory#polar-endings) take up an option | `yael` *sure* | `yaem` *okay* | `yaer` *fine, for now* | B / I |
| [`ue`{data-form=parser.JOIN_SERIES.anythingBut}](/polar-inventory#polar-endings) reject this option | `yuel` *not that* | `yuem` *nah* | `yuer` *not that, for now* | I |
| [`ua`{data-form=parser.JOIN_SERIES.everythingBut}](/polar-inventory#polar-endings) reject the premise | `yual` *the question doesn't apply* | `yuam` *it's more complicated* | `yuar` *it doesn't apply, for now* | I |
| [`oe`{data-form=parser.JOIN_SERIES.equalRank}](/polar-inventory#polar-endings) decline to answer | `yoel` *I won't answer* | `yoem` *I'd rather not say* | `yoer` *pass, for now* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Answer with a sentence after](/questions#polar-particle): no `yal` | `yaol` + body | *yes, …* | B |
| [Back up your own claim](/questions#polar-particle) | `zazozon vowurol. yaol.` | *Azozon walks. Yes.* | B |
| [Answer a command or request](/polar-inventory#answer-command) | `yaol` / `yuol` | *will do* / *I won't* | I |

### Check-backs: asking for an answer {#check-backs}

After your sentence, write `yel` and a polar word as a turn of its own. It asks for that answer, so pick the one you want to make easy.

<!-- cheat-sheet: talking -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`yel yaol`](/polar-inventory#check-backs) | confirm a claim | *…, right?* | B |
| [`yel yuol`](/polar-inventory#check-backs) | invite a correction | *…, or am I wrong?* | I |
| [`yel yael`](/polar-inventory#check-backs) | take up a request or offer | *…, okay?* | I |
| [`yel yuel`](/polar-inventory#check-backs) | offer the refusal | *…, or would you rather not?* | I |
| [`yel yaor`](/polar-inventory#check-backs) | accept for now | *…, can we go with that for now?* | I |
| [`yel yoem`](/polar-inventory#check-backs) | after a question, offer a pass | *…, or would you rather not say?* | I |

## Don't mix up {#dont-mix-up}

| This | vs | That |
|------|----|------|
| `yalazun` *Alazun!* ([a call, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}](/speech-moves#vocative)) | | `zalazun vowurol` *Alazun walks* ([a subject](/speech-moves#vocative)) |
| `yagayun` *Guard!* ([call the guard](/speech-moves#interjections-reactions)) | | `yagayul` *Guard!* ([an alarm](/speech-moves#interjections-reactions)) |
| `yel` *question* ([asks](/questions#question)) | | `?` *unsure voice* ([only raises the voice](/tone-marks#showing-your-tone)) |
| `yul` *don't* ([prohibition](/speech-moves#speech-act-beginner)) | | `yuol` *no, false* ([answers a claim](/questions#polar-particle)) |
| `yel yaol` *…, right?* ([a check-back asks](/polar-inventory#check-backs)) | | `yaol` *yes* ([an answer gives](/questions#polar-particle)) |
| `thahum blar` *why?* ([the cause](/fill-ask-jobs#why)) | | `hewem blar` *like what?* ([a model to resemble](/fill-ask-jobs#how)) |
