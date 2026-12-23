---
band: beginner
checkpoint:
  path: 21
  status: exists
  setting: a restaurant pass
  introduces: >-
    Prefix-less **hooks** (**`al`/`am`/`el`/`ul`/`ol`**); in-clause `A HOOK B`; discourse **`al`** *additionally*;
    extra-noun **`al`/`el`/`ul`/`ol`** + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} (**in** / **at** / **from** / **for**)
  notes: >-
    Not a join (`zam` vs `am`). Not stacked extra-noun (`ael` / `aol`). Not **`xrowul` / `xrowal`**
movedFrom:
  - from: /revisers.html
    note: Public URL after renaming revisers.md to hooks.md.
  - from: /hooks.html#beginner
  - from: /hooks.html#closed-and-open-endings
    to: closed-open
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (3): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (2): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #hooks: 2 grammar row cites (src/grammar/)
- #including-am-al: 6 construction homes, 2 rejections, 2 interpreter classes, 11 grammar row cites (src/grammar/)
- #including: 1 grammar row cite (src/grammar/)
- #rather-ol: 1 construction home, 5 grammar row cites (src/grammar/)
- #instead-el: 1 construction home, 7 grammar row cites (src/grammar/)
- #except-ul: 1 construction home, 6 grammar row cites (src/grammar/)
- #closed-open: 3 construction homes, 9 grammar row cites (src/grammar/)
- #discourse-hooks: 1 construction home, 4 closed words, 2 interpreter classes, 1 discourse slot cell, 21 grammar row cites (src/grammar/)
- #extra-noun: 1 rejection, 25 grammar row cites (src/grammar/)
- #since: 1 rejection, 13 grammar row cites (src/grammar/)
- #beginner-pick-one: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- hooks.md
-->

# Hooks {#hooks}


English uses small words such as *including*, *instead*, *in*, and *for* to attach one piece of a sentence to another. Ageben does this with **hooks**: short words with no role letter (no `z`{data-form=form.roleLetter.subject} / `v`{data-form=form.roleLetter.verb} / `g`{data-form=form.roleLetter.adjective} / …), only a vowel or two and an ending. A hook attaches the piece on its right to something already said: a phrase in the same role, the sentence before, or the clause itself, where the piece is an extra noun.

Call the earlier piece A and the piece on the hook's right B. The hook's vowel says how B relates to A: B is added to A, B says A another way, B replaces A, or B is taken out of A. You've seen these four vowels in the [join](joins.md#join-type-vowel-series) series, where `a`{data-form=parser.JOIN_SERIES.and} means all the items together, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} one of them, `u`{data-form=parser.JOIN_SERIES.not} none of them, and `o`{data-form=parser.JOIN_SERIES.rank/more} the same items ranked. On a hook too, they change who belongs in A's role, and they don't say how much of A there is.

The same spellings work in all three places. You tell them apart by what comes right *after* the hook, and by whether the hook starts the sentence.

### Including (`am` / `al`)
<a id="including"></a>
<!-- Agent summary: a hook goes between two phrases in the same clause role (both subjects, both objects, both adjectives, …): A, hook, B. `al` = *including*: B is added in A's role, and A and B are not a two-item list (`zuvayal al zazozon` = the family, including Azozon). B comes after the hook: a hook that ends its clause, with no B on its right, is not a sentence. A list of two is a join, not a hook (`zuvayal zazozon zal vowurol.` = the family and Azozon walk; `zodozel zogozel zam`). Sound: a hook starts with a vowel, so the last consonant of the word before may start the hook's syllable; they are still two words. Cue: `a`{data-form=form.vowelSeries.open} ≈ add. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #including-am-al | rows e01ca6c46812 | prose 100d122271a3 | confirmed by agent 2026-12-22, prose unchanged
rows: 4 (src/grammar/hooks/core.ts)
row word.family.hook | word | allowed
  slot: hook
  reads: structure | key wordFamily:hook
  also cites: hooks.md#hooks, hooks.md#including-am-al, join-limits.md#constraints, join-limits.md#constraints
  accept: zuvayal al zazozon vowurol.
  teach: zuvayal al zazozon vowurol. ; zuvayal ul zazozon
row token.hook | word | allowed
  slot: hook
  reads: structure | key wordFamily:hook
  also cites: hooks.md#hooks
  accept: zuvayal al zazozon vowurol.
  teach: zuvayal al zazozon vowurol. ; zodozel vezuvel al blohahal.
row sentence.unit.hookUnit | placement | allowed
  slot: hook
  template: [clause] detail:w* hook:hook
  reads: structure | key unit:hook
  prefer: slot afterHost | realizer termHook
  accept: zuvayal al zazozon vowurol.
  teach: zuvayal al zazozon vowurol.
row hookSameRole | partner | open | rejects hookSameRole
  slot: hook job clause
  partner: both * [optional, adjacent, skipping w, sides agree in letter] in unitList
  predicate: enforceSameRole (kept as code)
  note: A hook between two phrases of different roles has no reading: *including*, *rather*, *instead* and *except* each add to, restate, replace or take from a phrase in the same role.
  also cites: hooks.md#closed-open, hooks.md#including-am-al, hooks.md#instead-el, hooks.md#except-ul, hooks.md#closed-open, hooks.md#extra-noun, hooks.md#instead-el, hooks.md#except-ul, hooks.md#extra-noun
  accept: zuvayal al zazozon vowurol.
  teach: zuvayal al zazozon vowurol.
  reject: zazozon al gadamul vowurol.
-->

You've named something, A, and you want to add what English adds with *including B*. Put a hook between the two phrases, which must play the same role in the clause (both subjects, both objects, both adjectives, …). B comes after the hook, so a hook that ends its clause, with no B on its right, is not a sentence. For everyday *including*, the hook is **`al`**, which adds B in A's role. (cue: think of `a`{data-form=form.vowelSeries.open} as *add*)

```text
A HOOK B
```

> `zuvayal al zazozon`
>
> z-family | including | z-Azozon
>
> "The family, including Azozon"

That isn't the same as listing two things. For a list, English says *and*, and Ageben puts a [join](joins.md) after the items, as in `zodozel zogozel zam` *a dog and a cat*. Compare the two subjects here:

> `zuvayal al zazozon vowurol.`
>
> z-family | including | z-Azozon | v-walk
>
> "The family, including Azozon, walks."

> `zuvayal zazozon zal vowurol.`
>
> [z-family | z-Azozon | z-and] | v-walk
>
> "The family and Azozon walk."

With `zal`, the subject is a list of two items. With `al` there's no list: the family is the subject, and Azozon is added in that same role.

A hook starts with a vowel, so when you speak or sing, the [last consonant](phonology.md#word-edges) of the word before it can be said as the start of the hook's syllable: <!-- lint: fragment -->`zuvayal al` can sound like *zu-va-ya-lal*. You may say it that way. They are still two words, and a listener can still tell where the hook starts.

### Rather (`ol`)
<a id="rather"></a>
<!-- Agent summary: `ol` between two same-role phrases = *A, or rather B*: B is a better way to say A, and both describe the same thing, so B is not an extra member (`zazozon gadamul ol guzemel.` = Azozon is tired, or rather, sleepy). `ol` fixes a word already said; a thinking sound fills the pause before you find a word. Cue: still A. -->

When the word you used isn't quite right, English corrects it with *A, or rather B*. Ageben uses the same `A HOOK B` shape with the vowel `o`{data-form=form.vowelSeries.back}: **`ol`**. B is a better way to say A, and both words describe the *same* thing, so `ol` adds no extra member the way `al` does. (cue: it's still A)

> `zazozon gadamul ol guzemel.`
>
> [z-Azozon | g-tired] | rather | g-sleepy
>
> "Azozon is tired, or rather, sleepy."

Use `ol` after you've said the word you want to fix. If you're still looking for the word, that's a different job: a [thinking sound](phonology.md#thinking-sounds) fills the pause until you find it.

### Instead (`el`)
<a id="instead"></a>
<!-- Agent summary: `A el B` = *B instead of A*: A (left) is what you named or expected first, B (right) is what really belongs in that role; the reverse of the English order (`dedudal el dogudal` = coffee instead of tea). A and B can play any role, as long as it is the same one, even verbs (`zazozon veruvol el vowurol.` = Azozon walks instead of running). `ol` vs `el`: with `ol` B is the same thing, better worded; with `el` B is a different thing in A's place (`zazozon gadamul el guzemel.` = sleepy instead of tired). *On behalf of* is not `el`: nobody is replaced. Cue: B replaces A. -->

For English *B instead of A*, use the same shape with the vowel `e`{data-form=form.vowelSeries.front}: `A el B`. A, on the left, is what you named or expected first, and B, on the right, is what really belongs in that role. That's the reverse of the English order, so say the replaced thing first. (cue: B replaces A)

> `dedudal el dogudal`
>
> d-tea | instead | d-coffee
>
> "Coffee instead of tea"

A and B can play any role, as long as both play the same one. They can even be verbs:

> `zazozon veruvol el vowurol.`
>
> z-Azozon | v-run | instead | v-walk
>
> "Azozon walks instead of running."

`el` and `ol` both give a second word for one role, so ask whether B is the same thing as A. With `ol` it is, and B is a better word for it. With `el`, B is a different thing in A's place:

> `zazozon gadamul ol guzemel.`
>
> [z-Azozon | g-tired] | rather | g-sleepy
>
> "Azozon is tired, or rather, sleepy."

> `zazozon gadamul el guzemel.`
>
> [z-Azozon | g-tired] | instead | g-sleepy
>
> "Azozon is sleepy instead of tired."

**Compare with:** in `zalazun el zazozon vezuyol.` (*Azozon tells instead of Alazun*), Azozon replaces Alazun as the teller. *Azozon tells on behalf of Alazun* is a different job: Azozon is the teller, and nobody is replaced.

### Except (`ul`)
<a id="except"></a>
<!-- Agent summary: `A ul B` = *A except B*: what you say holds for A with B taken out (`zuvayal ul zazozon` = the family except Azozon; `zuvayal ul zazozon vuguyol.` vs `zuvayal al zazozon vuguyol.`). The left side can be `xual` *everything*; the right side is then a clause (`xual ul zazozon vowurol.` = everything happened except that Azozon walked). The four vowels between two phrases: `a`{data-form=form.vowelSeries.open} add a member (*including*), `o`{data-form=form.vowelSeries.back} a better wording (*rather*), `e`{data-form=form.vowelSeries.front} swap the item (*instead*), `u`{data-form=form.vowelSeries.close} take out an exception (*except*). Cue: `u`{data-form=form.vowelSeries.close} ≈ undo. -->

For English *A except B*, use the vowel `u`{data-form=form.vowelSeries.close}: `A ul B`. What you say about A then holds for A with B taken out. (cue: think of `u`{data-form=form.vowelSeries.close} as *undo*)

> `zuvayal ul zazozon`
>
> z-family | except | z-Azozon
>
> "The family except Azozon"

Put `al` and `ul` in the same sentence, and watch whether the cooking is said of Azozon:

> `zuvayal al zazozon vuguyol.`
>
> z-family | including | z-Azozon | v-cook
>
> "The family, including Azozon, cooks."

> `zuvayal ul zazozon vuguyol.`
>
> z-family | except | z-Azozon | v-cook
>
> "The family except Azozon cooks."

A can also be everything that happened. The left side is then **`xual`** *everything*, a join with the `x`{data-form=form.roleLetter.joiner} that [joins whole clauses](joins.md#clause-joins), and the right side is a clause:

> `xual ul zazozon vowurol.`
>
> x-everything | except | z-Azozon | v-walk
>
> "Everything happened except that Azozon walked."

Here are the four vowels side by side:

<!-- cheat-sheet: vowels -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `a`{data-form=form.vowelSeries.open} | add a member in the same role | *including*: A, including B | bigger: B is added |
| `o`{data-form=form.vowelSeries.back} | offer a better wording | *rather*: A, or rather B | same: still A |
| `e`{data-form=form.vowelSeries.front} | swap the item | *instead*: B in place of A | one: B replaces A |
| `u`{data-form=form.vowelSeries.close} | subtract an exception | *except*: A except B | none of B |

### Closed and open endings {#closed-open}
<!-- Agent summary: the one rule for every hook between two phrases (the box): the hook has no role letter; B, right after it, has A's role letter; A is the phrase right before the hook, in the same role as B; `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = B is the whole of it, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = there may be more than B, the pinned and open endings of knowing#ending-traits. Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`al` / `ol` / `el` / `ul`) = like plain *including B* or *except B* (`zuvayal ul zazozon`). Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`am` / `om` / `em` / `um`) = *and maybe more* (`zuvayal um zazozon` = the family except Azozon, and maybe others; `zuvayal am zazozon`; `dedudal em dogudal`). Unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (#when-unsure). Cue: `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ≈ locked, `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ≈ maybe more. -->

English adds *and maybe more* when B may not be the whole list. In Ageben, the ending of a hook between two phrases (`A HOOK B`) says whether B is complete. The four hooks you've met share one rule:

::: tip A hook between two phrases
- B, right after the hook, has A's role letter. The hook itself takes none.
- A is the phrase right before the hook, and it plays the same role as B.
- With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, B is the whole of it. With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, there may be more than B. These are the pinned and open endings of the [ending traits](knowing.md#ending-traits).
:::

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the hook reads like plain English *including B* or *except B*. When you're unsure whether B is complete, use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the same advice as for any ending chosen from a set ([when you're not sure](knowing.md#when-unsure)).

<!-- cheat-sheet: joins-hooks -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`al` / `ol` / `el` / `ul`) | B is the whole story you stand behind | unmarked (*including B*, *except B*, …) | `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ≈ locked |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`am` / `om` / `em` / `um`) | B is not the only one | *and maybe more* | `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ≈ maybe more |

Here is *except* with each ending. With `ul`, Azozon is the one exception you stand behind, and with `um` there may be others:

> `zuvayal ul zazozon`
>
> z-family | except | z-Azozon
>
> "The family except Azozon"

> `zuvayal um zazozon`
>
> z-family | except.open | z-Azozon
>
> "The family except Azozon, and maybe others"

*Including* works the same way:

> `zuvayal am zazozon`
>
> z-family | including.open | z-Azozon
>
> "The family, including Azozon and maybe more"

So do `em` and `om`. For example, `dedudal em dogudal` is coffee, and maybe something more, instead of tea.

### Glue this sentence to prior talk {#discourse-hooks}
<!-- Agent summary: a hook at the front of a sentence = glue: it says how the sentence connects to what was said before. What was already said = A, the whole new sentence = B; the vowels keep their meanings. `al …` = *Additionally* (another claim you stand behind), `ol …` = *In other words* (the last claim another way), `el …` = *Instead* / *Actually* (this claim replaces the last one; also corrects what someone expected), `ul …` = *Except* (takes out only the people or things it names, in the same role as in the claim before; the rest of that claim stands: in `zuvayal vowurol. ul zalazun vowurol vul.` the second sentence takes out Alazun alone). Glue only when the next word is not a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word; with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, even `blarl`, the hook is an extra-noun hook; a plain `/b/` word after it is the recipient, as anywhere in a sentence. *However* / *therefore* = continue linkers, not hooks. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #discourse-hooks | rows 4325d4ff53fd | prose 8c753f797cd4 | confirmed by agent 2026-12-22, prose unchanged
rows: 9 (src/grammar/hooks/discourse.ts)
form al = additionally | job add | set closed.discourseHook
form ol = in other words | job reword | set closed.discourseHook
form el = instead, actually | job replace | set closed.discourseHook
form ul = except | job except | set closed.discourseHook
form am = among other things | job addOpen | set closed.discourseHook
form om = to put it one way | job rewordOpen | set closed.discourseHook
form em = instead, for instance | job replaceOpen | set closed.discourseHook
form um = except, among other exceptions | job exceptOpen | set closed.discourseHook
form er = anyway | job backToMain | set closed.discourseHook
form or = as I said | job restate | set closed.discourseHook
form ar = going back to that | job addToEarlier | set closed.discourseHook
form ur = never mind that | job dropLast | set closed.discourseHook
form aol = in fact, what's more | job goFurther | set closed.discourseHook
form aom = in fact, and maybe more | job goFurtherOpen | set closed.discourseHook
form ael = for example | job instance | set closed.discourseHook
form aem = for example, among others | job instanceOpen | set closed.discourseHook
row sentence.leftEdge.Hook | placement | allowed
  slot: {closed.discourseHook}
  template: [sentence] (((((call:y - act - {closed.polar}) | (detail:w* hook:{closed.discourseHook})))* (polar:{closed.polar} - root wonder {closed.polar}) (((call:y - act - {closed.polar}) | (detail:w* hook:{closed.discourseHook})))*) | ((((call:y - act - {closed.polar}) | (detail:w* hook:{closed.discourseHook})))* ((act:act)){0,2} ((detailAfterAct:w* hookAfterAct:{closed.discourseHook}))*)) body:…*
  reads: link | edge edge:hook | job from the word's row
  prefer: slot front
  same-as: HOOK yal BODY = yal HOOK BODY
  also cites: discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements, hooks.md#discourse-hooks, firm-soft.md#firm-or-soft-act, discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements, firm-soft.md#firm-or-soft-act
  accept: al zalazun vowurol
  teach: al zalazun vowurol ; al ; al yal zalazun vowurol ; yal al zalazun vowurol ; zahelan vowurol. yazozon al zalazun vowurol. ; al yazozon zalazun vowurol ; zazozon vezuvel. er al zalazun vowurol. ; al xahom zalazun vezuvel
  reject: yaol yal zalazun vowurol.
row sentence.hookUnit.Hook | placement | allowed
  slot: {closed.discourseHook}
  template: [clause] join:x hook:{closed.discourseHook} body:…*
  at: afterJoin (run), afterLinker (run; when after b bl [forbidden, adjacent])
  reads: link | edge hookJob:discourse | job from the word's row
  predicate: hookJob (kept as code)
  solve: fn clauseList
  also cites: discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements
  accept: zazozon vowurol xam al zalazun vezuvel.
  teach: zazozon vowurol xam al zalazun vezuvel. ; zazozon vowurol xam al el zalazun vezuvel. ; xahom al zalazun vezuvel ; al blohahal zazozon vowurol.
row sentence.hookUnit.SecondHook | placement | allowed
  slot: {closed.discourseHook}
  template: [clause] join:x hook:{closed.discourseHook} secondHook:{closed.discourseHook} body:…*
  reads: link | edge hookJob:discourse | job from the word's row
  predicate: hookJob (kept as code)
  also cites: discourse-hooks.md#discourse-placements, discourse-hooks.md#discourse-placements
  accept: zazozon vowurol xam al el zalazun vezuvel.
  teach: zazozon vowurol xam al el zalazun vezuvel.
row hook | word | allowed | each member of closed.discourseHook
  slot: {closed.discourseHook}
  depends on: none
  reads: link | edge edge:hook | job from the word's row | to by member addToEarlier:sentenceBefore, restate:sentenceBefore, backToMain:sentenceBefore
  compare: bySpelling
  solve: takes edge:hook | no rule of its own
  also cites: discourse-hooks.md#discourse, discourse-hooks.md#discourse, discourse-hooks.md#discourse, discourse-hooks.md#stacked-discourse, discourse-hooks.md#stacked-discourse, discourse-hooks.md#stacked-discourse, discourse-hooks.md#discourse, discourse-hooks.md#discourse, discourse-hooks.md#discourse, hooks.md#discourse-hooks, hooks.md#discourse-hooks, discourse-hooks.md#discourse, discourse-hooks.md#discourse, discourse-hooks.md#discourse, discourse-hooks.md#discourse, discourse-hooks.md#stacked-discourse, discourse-hooks.md#stacked-discourse, discourse-hooks.md#stacked-discourse
  accept: zahelan veruvol. {member} zalazun vowurol.
  teach: zazozon vezuvel. aol zalazun vezuvel. ; zalazun vezuvel. al zazozon vowurol. ; zalazun vowurol. al zazozon vowurol.
row hook.replace | word | allowed
  slot: root replace {closed.discourseHook}
  depends on: priorSentence
  reads: link | edge edge:hook | job:replace | to sentenceBefore
  compare: bySpelling
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  also cites: discourse-hooks.md#discourse, discourse-hooks.md#discourse
  accept: zalazun vezuvel. el zazozon vowurol.
  teach: zalazun vezuvel. el zazozon vowurol. ; zazozon vowurol. el zalazun vezuvel.
row hook.replaceOpen | word | allowed
  slot: root replaceOpen {closed.discourseHook}
  depends on: priorSentence
  reads: link | edge edge:hook | job:replaceOpen | to sentenceBefore
  compare: bySpelling
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  also cites: discourse-hooks.md#discourse
  accept: zahelan veruvol. em zazozon vowurol.
  teach: zalazun vezuvel. em zazozon vowurol.
row hook.except | word | allowed
  slot: root except {closed.discourseHook}
  depends on: priorSentence
  reads: link | edge edge:hook | job:except | to sentenceBefore
  compare: bySpelling
  solve: fn excepted
  also cites: discourse-hooks.md#discourse, hooks.md#discourse-hooks
  accept: zahelan veruvol. ul zazozon vowurol.
  teach: zuvayal vowurol. ul zalazun vowurol vul.
row hook.exceptOpen | word | allowed
  slot: root exceptOpen {closed.discourseHook}
  depends on: priorSentence
  reads: link | edge edge:hook | job:exceptOpen | to sentenceBefore
  compare: bySpelling
  solve: fn excepted
  also cites: discourse-hooks.md#discourse
  accept: zahelan veruvol. um zazozon vowurol.
  teach: zuvayal vowurol. um zalazun vowurol vul.
row hook.dropLast | word | allowed
  slot: root dropLast {closed.discourseHook}
  depends on: priorSentence
  reads: link | edge edge:hook | job:dropLast | to sentenceBefore
  compare: bySpelling
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  also cites: discourse-hooks.md#discourse
  accept: zazozon vowurol. ur zalazun vezuvel.
  teach: zazozon vowurol. ur zalazun vezuvel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #discourse-hooks | rows 3fb4b4f80a72 | prose 8c753f797cd4 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/hooks/core.ts)
row token.hookHosting | partner | allowed
  slot: hook
  partner: after b bl [required, adjacent]
  also cites: hooks.md#extra-noun, hooks.md#discourse-hooks, hooks.md#extra-noun, fill-ask-jobs.md#where, fill-ask-jobs.md#where
  accept: zodozel vezuvel al blohahal.
  teach: zodozel vezuvel al blohahal. ; al blohahal zazozon vowurol. ; yel el blar zahelan vowurol.
-->

English can open a sentence with *Additionally*, *In other words*, *Instead*, or *Except* to say how it connects to what was said before. Ageben puts a hook at the front of the sentence, and a hook in that place is called *glue*. What was already said plays A's role and the whole new sentence is B, so the vowels keep their meanings: add, say another way, replace, take out.

<!-- table-source: closed@hooks.md#discourse-hooks column=Ageben -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `al …` | add another claim you stand behind | *Additionally, …* | `a`{data-form=form.vowelSeries.open} ≈ add |
| `ol …` | say the last claim another way | *In other words, …* | `o`{data-form=form.vowelSeries.back} ≈ still A |
| `el …` | this claim replaces the last one | *Instead, …* / *Actually, …* | `e`{data-form=form.vowelSeries.front} ≈ replaced |
| `ul …` | an exception to what was just said | *Except, …* | `u`{data-form=form.vowelSeries.close} ≈ undo |

> `zalazun vowurol. al zazozon vowurol.`
>
> z-Alazun | v-walk . additionally | z-Azozon | v-walk
>
> "Alazun walks. Additionally, Azozon walks."

The vowel says whether the new sentence adds to the last claim or replaces it. Here the sentence before is *Azozon walks*. Compare two ways to go on:

> `zazozon vowurol. al zalazun vezuvel.`
>
> z-Azozon | v-walk . additionally | z-Alazun | v-sleep
>
> "Azozon walks. Additionally, Alazun sleeps."

> `zazozon vowurol. el zalazun vezuvel.`
>
> z-Azozon | v-walk . instead | z-Alazun | v-sleep
>
> "Azozon walks. Instead, Alazun sleeps."

After `al` you stand behind both claims. After `el` the new claim replaces the old one, so use the same `el …` for *actually* when you correct what someone expected.

`ol …` says the last claim again in other words:

> `zahelan vodozel. ol zahelan godozel.`
>
> z-Ahelan | v-bark . in.other.words | z-Ahelan | g-dog
>
> "Ahelan barks. In other words, Ahelan is a dog."

`ul …` makes an exception to the claim before it. It takes out only the people or things it names, in the same role as in that claim, and the rest of the claim still stands. In `zuvayal vowurol. ul zalazun vowurol vul.`, the second sentence takes out Alazun alone. Everyone else in the family still walks, so the two sentences never contradict each other.

A hook at the front is glue only when the next word is not a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. With a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, even the stand-in `blarl`, it is an extra-noun hook instead. A plain `/b/` word after the glue is the recipient, as anywhere else in a sentence.

> `al blohahal zazozon vowurol.`
>
> [in | bl-house] | z-Azozon | v-walk
>
> "In a house, Azozon walks."

**Compare with:** *however* and *therefore* aren't hooks. They use the [continue](speech-moves.md#continue-x) linkers, which add a sentence to the statement, question, or command you've already started. A hook at the front only adds, rephrases, replaces, or takes out.

### Extra noun (`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} after the hook) {#extra-noun}
<!-- Agent summary: a hook right before a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = an English preposition: the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun is the landmark (place, source or goal) and the vowel says how the act relates to it. `al` = *in* (`zodozel vezuvel al blohahal.`), `el` = *at*, `ul` = *from*, `ol` = *for*: who or what the act is meant for; with a person or group, who it is meant to benefit (`zazozon vuguyol ol blalazun.`); with a thing, what it is meant to get (`zazozon vowurol ol blanal.` = walks for a book). Memory aid from the join series: `a`{data-form=parser.JOIN_SERIES.and} included (*in*), `u`{data-form=parser.JOIN_SERIES.not} taken out (*from*), `e`{data-form=parser.JOIN_SERIES.or-exactly-one} one point (*at*), `o`{data-form=parser.JOIN_SERIES.rank/more} ranked first, meant for (*for*). `ol` describes the act and names no one's aim, which is `thovam`. These hooks take `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (pinned, knowing#ending-traits): the exact place, point, source or goal. *Where?* = `blar` after the hook (`el blar`, `ul blar`). A recipient takes no hook (`zazozon daral varal balazun.` = pays Alazun money; `zazozon daral varal ol blalazun.` = pays money for Alazun). The landmark rule (#landmark-test, the one statement every later hook page links): a hook's landmark is always a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, hosted by the hook right before it, as a relation word such as *like* hosts one; plain `/b/` is only ever the recipient. A hook between the recipient and another plain `/b/` word is same-role *including* (`zazozon vezuyol buvayal al balazun.`); inside a clause, a hook with a plain `/b/` after it and no recipient before it is not a sentence (write `al blohahal`). Where something is = the noun, no verb, then the hook and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, in place of a `/ɡ/` word (`zodozel al blohahal.` = a dog is in a house). Several landmarks after one hook = a list closed with `blal`, and the sentence holds for each, with a verb or without (`zazozon vowurol el blohahal blezahol blal.` = walks at the house and at the station). Deny a place claim = `blul`, the `u`{data-form=parser.JOIN_SERIES.not} join, on its landmark (`zazozon el blohahal blul.` = Azozon isn't at the house), a plain denial that says nothing about where Azozon is; two landmarks before it = *neither … nor* (`zazozon el blohahal blezahol blul.`); *somewhere other than the house* = `blur` (`zazozon el blohahal blur.`). At the front of a sentence: next word `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} → extra-noun hook (`al blohahal zazozon vowurol.`), otherwise glue (`al zazozon vowurol`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #extra-noun | rows f6a4f255b57d | prose 277ab3d8ccc4 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/hooks/core.ts)
row hookPlainLandmark | placement | closed | rejects hookPlainLandmark
  slot: hook job plainLandmark
  reads: structure | key hookJob:plainLandmark
  decision: D-22
  advice: Spell the landmark with `bl-` (`al blohahal`).
  also cites: hooks.md#extra-noun, longer-chains.md#complex-chaining, hooks.md#extra-noun, longer-chains.md#complex-chaining
  reject: zazozon vowurol al bohahal.
row reading.placeDenial | placement | allowed
  template: [clause] hook:({parser.EXTRA_NOUN_HOOKS} job extraNoun) landmark:b+ join:(b root not {parser.JOIN_SERIES})
  reads: frame:polarity | family polarity | reach list | key joinSeries:not
  solve: fn Translator.body | holds(neg(T[k])) :- on(Id).
  also cites: hooks.md#extra-noun, hooks.md#extra-noun, hooks.md#extra-noun
  accept: zazozon el blohahal blul.
  teach: zazozon el blohahal blul. ; zazozon el blohahal blezahol blul.
-->

English prepositions such as *in*, *at*, *from*, and *for* add a place, a source, or someone who benefits. Ageben says this with a hook right before a [`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word](clause.md#extra-nouns): a word on `/b/`, the letter of an extra noun, with the `l`{data-form=form.wordMark.hosted} that locks it to the word before it. The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun is the place, source, or goal, called the *landmark*, and the hook's vowel says how the act relates to it. The four one-vowel hooks name the everyday extras, and as a memory aid, each cue in the table explains the preposition by the hook's meaning between two phrases, such as *in* as *including* a place:

<!-- table-source: parser.EXTRA_NOUN_HOOKS column=Ageben -->
<!-- cheat-sheet: joins-hooks -->
| Ageben | English | Use | Cue |
|--------|---------|-----|-----|
| **`al`** | *in* | containment | including a place (a volume) |
| **`el`** | *at* | coincidence with a point | instead a point |
| **`ul`** | *from* | source of a path | except that landmark |
| **`ol`** | *for* | who or what the act is meant for | rather this aim |

With these, one clause can say where something happens, where it comes from, and who it is for.

> `zodozel vezuvel al blohahal.`
>
> z-dog | v-sleep | [in | bl-house]
>
> "A dog sleeps in a house."

> `zalazun vehohel el bledohel.`
>
> z-Alazun | v-sit | [at | bl-table]
>
> "Alazun sits at a table."

> `zazozon dowudal vobuvul ul bledodal.`
>
> z-Azozon | d-wine | v-pour | [from | bl-teapot]
>
> "Azozon pours wine from a teapot."

> `zazozon vuguyol ol bluvayal.`
>
> z-Azozon | v-cook | [for | bl-family]
>
> "Azozon cooks for a family."

A second memory aid comes from the [join series](joins.md#join-series), the four vowels' meanings in a join (`a`{data-form=parser.JOIN_SERIES.and} add, `o`{data-form=parser.JOIN_SERIES.rank/more} rank, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} pick one, `u`{data-form=parser.JOIN_SERIES.not} undo). With `a`{data-form=form.vowelSeries.open} the landmark includes the act, so `al` is *in*, and with `u`{data-form=form.vowelSeries.close} the act is taken out of the landmark, so `ul` is *from*. With `e`{data-form=form.vowelSeries.front} one point is picked for the act, so `el` is *at*, and with `o`{data-form=form.vowelSeries.back} the landmark is ranked first, as what the act is meant for, so `ol` is *for*. The series is there to help your memory, and the English preposition is still the cue to learn.

These hooks take `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, the pinned ending of the [ending traits](knowing.md#ending-traits): the landmark is the exact place, point, source, or goal. To ask *where?*, put `blar`, the blank that asks the listener to fill it in, after the hook (`el blar` *where?*, `ul blar` *where from?*).

When the landmark is a person or group, `ol` names who the act is meant to benefit, as in *cooks for Alazun*: what the act brings is meant to reach them.

> `zazozon vuguyol ol blalazun.`
>
> z-Azozon | v-cook | [for | bl-Alazun]
>
> "Azozon cooks for Alazun."

When the landmark is a thing, `ol` names what the act is meant for, as in *walks for a book*: the walking is meant to get the book.

> `zazozon vowurol ol blanal.`
>
> z-Azozon | v-walk | [for | bl-book]
>
> "Azozon walks for a book."

Here `ol` describes the act and names no one's aim. An aim is something a person has in mind, and the word for it is [`thovam`](dependents.md#so-that).

A recipient is different: it receives what the verb passes on, and it takes no hook (`zazozon vezuyol balazun` *tells Alazun*). Compare who is paid here:

> `zazozon daral varal balazun.`
>
> z-Azozon | d-money | v-pay | b-Alazun
>
> "Azozon pays Alazun money."

> `zazozon daral varal ol blalazun.`
>
> z-Azozon | d-money | v-pay | [for | bl-Alazun]
>
> "Azozon pays money for Alazun."

In the second sentence the paying is meant to benefit Alazun, and nobody is named as the one paid.

<a id="landmark-test"></a>
So an extra-noun hook's landmark is always a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. The hook hosts it by position, the way a relation word such as *like* hosts its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, and a plain `/b/` word is only ever the recipient. A hook between the recipient and another plain `/b/` word is the same-role *including* (`bazozon al balazun`), as here:

> `zazozon vezuyol buvayal al balazun.`
>
> z-Azozon | v-tell | b-family | including | b-Alazun
>
> "Azozon tells the family, including Alazun."

Anywhere else inside a clause, a hook with a plain `/b/` word after it isn't well formed: spell the landmark with `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} (`al blohahal` *in a house*).

To say where something is (*a dog is in a house*), write the noun with no verb, then the hook and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. Together they take the place of a `/ɡ/` word: they say where the thing is, as a [property](predication.md#classification-property) says what it is like. With a new noun such as `zodozel`, the sentence introduces a dog and says where it is.

> `zodozel al blohahal.`
>
> z-dog | [in | bl-house]
>
> "A dog is in a house."

One hook can take several landmarks. Close the list with `blal`, the [*and* join](joins.md#and-lists-a) on a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, and the sentence holds for each landmark, with a verb or without one.

> `zazozon vowurol el blohahal blezahol blal.`
>
> z-Azozon | v-walk | [at | [bl-house | bl-station | bl-and]]
>
> "Azozon walks at the house and at the station."

To deny a place claim, put `blul` right after its landmark. `blul` is the [`u`{data-form=parser.JOIN_SERIES.not} join](joins.md#negation-u) on a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, and it denies the place as `gul` denies a `/ɡ/` word. This is a plain denial: the thing isn't at that place, and the sentence says nothing about where it is.

> `zazozon el blohahal blul.`
>
> z-Azozon | [at | [bl-house | bl-not]]
>
> "Azozon isn't at the house."

With two landmarks before `blul`, you deny both, as with any `u`{data-form=parser.JOIN_SERIES.not} join: `zazozon el blohahal blezahol blul.` is *Azozon is neither at the house nor at the station*. To say that Azozon is somewhere else, not at the house, use `blur` *something else* instead: `zazozon el blohahal blur.` is *Azozon is somewhere other than the house*.

**Compare with:** at the front of a sentence, look at the word after the hook. `al blohahal zazozon vowurol.` is *In a house, Azozon walks*. In `al zazozon vowurol` (*Additionally, Azozon walks*), the next word is *not* a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, so the hook is glue.

### Since, while, at the moment when (a hook on a time) {#since}
<!-- Agent summary: *since* (from a starting point, and still true now) = `ul` *from* with a time in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zazozon vehohel ul blozulul.` = has been sitting since the thunderstorm). `halam` *after* only places the event later (`zazozon vehohel halam blozulul.`). One rule when the time is an event: a hook that has a time reading takes the stand-in `blarl`, and the sentence after it names the time: `ul blarl` since, `el blarl` at the moment when, `al blarl` while / during (`zazozon vowurol ul blarl zalazun vezuvel.`, `zazozon vehohel al blarl zalazun vowurol.`). The pair goes after the main clause, because the sentence after `blarl` runs to the period; as a short answer, the pair and the event can stand alone. `ol` has no time reading and takes no `blarl`; without `blarl`, a hook takes a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun, or `blar` to ask, never a sentence. *Since* meaning *because* = `thahum blarl`. Cue: `u`{data-form=form.vowelSeries.close} ≈ undo: leave the starting point behind. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #since | rows 75ffd748696e | prose 8dc64c7a53a3 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/hooks/core.ts)
row hookStandIn | partner | open | rejects hookStandIn
  slot: hook
  partner: after standIn [forbidden, adjacent, except hook vowels open|closeFront|front|close|backFront -l + standIn root and, except hook vowels open|front|backFront -m + standIn root and]
  note: A hook with no time reading on the `/h/` hooked join (`ol`, `om`, `ael`, `um` …) has no guess with `blarl` (*to that…*), and no job has turned up for `uom blarl`.
  advice: Use a hook with a time reading (`el blarl` at the moment when, `ul blarl` since); for *contrary to* an event, use `thezem blarl`.
  also cites: hooks.md#since, hooks.md#since, hooked-joins.md#hooked-joins-time, hooks.md#since, hooks.md#since, hooks.md#since, hooked-joins.md#hooked-joins-time
  accept: zazozon vowurol ul blarl zalazun vezuvel.
  teach: zazozon vowurol ul blarl zalazun vezuvel. ; yel zazozon vowurol ul blar. ul blarl zalazun vezuvel. ; zazozon vowurol oel blarl zalazun vezuvel.
  reject: zazozon vowurol ol blarl zalazun vezuvel.
-->

English *since* names a starting point and says the event is still true now. Use `ul` *from* with a time where a place would go: *from the thunderstorm on*. (cue: think of `u`{data-form=form.vowelSeries.close} as *undo*: you leave the starting point behind)

> `zazozon vehohel ul blozulul.`
>
> z-Azozon | v-sit | [from | bl-storm]
>
> "Azozon has been sitting since the thunderstorm."

`ul` says the event has gone on from that point until now. English *after* is close in meaning, but [`halam`](dependents.md#time-hinges) *after* only places the event later than the storm:

> `zazozon vehohel halam blozulul.`
>
> z-Azozon | v-sit | [h-after | bl-storm]
>
> "Azozon sits after the thunderstorm."

When the time is an event, English puts a sentence after the small word: *since Alazun fell asleep*, *while Alazun walks*. Ageben uses one rule for the hooks that can be read as a time (hooks with a *time reading*). A hook that has a time reading takes the stand-in `blarl`, and the sentence after it names the time. Three hooks on this page have one:

| Hook + `blarl` | Reading |
|----------------|---------|
| `ul blarl` | *since*: from that event on, and still true now |
| `el blarl` | *at the moment when* |
| `al blarl` | *while*, *during* |

> `zazozon vowurol ul blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [from | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon has been walking since Alazun fell asleep."

> `zazozon vehohel al blarl zalazun vowurol.`
>
> z-Azozon | v-sit | [in | bl-that-clause] | z-Alazun | v-walk
>
> "Azozon sits while Alazun walks."

`ol` has no time reading, so it takes no `blarl`. Without `blarl`, a hook takes a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun, or `blar` when you ask (`el blar` *where?*), and never a sentence.

English often puts the time first (*Since Alazun fell asleep, Azozon has been walking*). In Ageben, the hook and `blarl` stay after the main clause, because the sentence after `blarl` runs to the period. As a short answer to a question, the pair and the event can stand alone:

> `yel zazozon vowurol ul blar. ul blarl zalazun vezuvel.`
>
> y-question | z-Azozon | v-walk | [from | bl-wh] . [from | bl-that-clause] | z-Alazun | v-sleep
>
> "Since when has Azozon been walking?" "Since Alazun fell asleep."

**Compare with:** English *since* can also mean *because*. That meaning is `thahum blarl`, and `ul` gives only the time meaning.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a restaurant pass

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *table* | `edohel` | 𓊲 |
| *family* | `uvayal` | 👪 |
| *teapot* | `edodal` | 🫖 |
| *beer* | `obudal` | 🍺 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *cook* | `vuguyol` |
| *cookie* | `ugedel` |
| *wine* | `owudal` |
| *sandwich* | `edal` |
| *sit* | `vehohel` |
| *pour* | `vobuvul` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *The family, including Azozon, cooks.*

::: details Show answer
`zuvayal al zazozon vuguyol.`

z-family | including | z-Azozon | v-cook
:::

**2.** *Alazun pours wine instead of beer.*

::: details Show answer
`zalazun dobudal el dowudal vobuvul.`

z-Alazun | d-beer | instead | d-wine | v-pour

**Also correct:** `zalazun vobuvul dobudal el dowudal.`
:::

**3.** *Azozon cooks a cookie for Ahelan.*

::: details Show answer
`zazozon dugedel vuguyol ol blahelan.`

z-Azozon | d-cookie | v-cook | [for | bl-Ahelan]
:::

**4.** *Azozon sits. Additionally, Ahelan sits.*

::: details Show answer
`zazozon vehohel. al zahelan vehohel.`

z-Azozon | v-sit . additionally | z-Ahelan | v-sit
:::

**5.** *There is a family at a table.*

::: details Show answer
`zuvayal el bledohel.`

z-family | [at | bl-table]
:::

**6.** *The family, except Alazun, sits.*

::: details Show answer
`zuvayal ul zalazun vehohel.`

z-family | except | z-Alazun | v-sit
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zazozon dugedel vuguyol ol bluvayal.`

::: details Show answer
z-Azozon | d-cookie | v-cook | [for | bl-family]

*Azozon cooks a cookie for a family.*
:::

**2.** `zalazun dowudal vobuvul. el zalazun dobudal vobuvul.`

::: details Show answer
z-Alazun | d-wine | v-pour . instead | z-Alazun | d-beer | v-pour

*Alazun pours wine. Instead, Alazun pours beer.*
:::

**3.** `zowudal al bledodal.`

::: details Show answer
z-wine | [in | bl-teapot]

*There is wine in a teapot.*
:::

**4.** `zuvayal am zalazun vehohel.`

::: details Show answer
z-family | including.open | z-Alazun | v-sit

*The family, including Alazun and maybe more, sits.*
:::

**5.** `zahelan dedal ol dugedel vuguyol.`

::: details Show answer
z-Ahelan | d-sandwich | rather | d-cookie | v-cook

*Ahelan cooks a sandwich, or rather a cookie.*
:::

**6.** `zalazun vehohel ul blarl zazozon vuguyol.`

::: details Show answer
z-Alazun | v-sit | [from | bl-that-clause] | z-Azozon | v-cook

*Alazun has been sitting since Azozon cooked.*
:::

#### Pick one {#beginner-pick-one}

**1.** *The family except Alazun, and maybe others, cooks.* `zuvayal um zalazun vuguyol.` or `zuvayal ul zalazun vuguyol.`

::: details Show answer
`zuvayal um zalazun vuguyol.`

z-family | except.open | z-Alazun | v-cook

Open **-m** leaves room for more exceptions; **`ul`** says Alazun is the only one.
:::

**2.** *Alazun isn't at the table.* `zalazun el bledohel blul.` or `zalazun el bledohel blur.`

::: details Show answer
`zalazun el bledohel blul.`

z-Alazun | [at | [bl-table | bl-not]]

**`blul`** denies only that Alazun is at the table; **`blur`** would say Alazun is somewhere other than the table.
:::

#### Fix it {#beginner-fix-it}

**1.** *Alazun cooks for the family.* <!-- lint: error -->`zalazun vuguyol el duvayal.`

::: details Show answer
`zalazun vuguyol ol bluvayal.`

z-Alazun | v-cook | [for | bl-family]

The noun after a *for* hook is its landmark, so it takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, not `/d/`.
:::
## See also

- List joins (*and* / *or*): [Joins](joins.md)
- Hosted leftover relations (*like*, *between*, *of*): [Relations](relations.md)
- *When* this hook counts: [Restrictors](restrictors.md)
- Stacked discourse, *here* / *there*, and resume hooks: [In fact and anyway](/discourse-hooks)
- Prefix-less citation: [Writing a citation](word-endings.md#citation-forms)
- Titled phrases: [Titled phrases (hook, join, span)](/proper-names#titled-phrases)
- Dictionary compounds without **`x`{data-form=form.wordMark.compoundSeam}**: [Words you look up, not build](compounds.md#dictionary-compounds)
