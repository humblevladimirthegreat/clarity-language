---
band: intermediate
checkpoint:
  path: 80
  status: exists
  setting: a newsroom
  introduces: >-
    In-clause **-l** / **-m** grid; parallel chains; detail on the hook (`/w/`); point back (`er` / `ar` / `ur` /
    `or`, stacked `aer` / `aor` / `uer` / `oer` / `uar` / `uor`)
  notes: >-
    Top up the existing checkpoint: parallel chains and point back moved here from `discourse-hooks.md` (one item each
    came with them), and the discourse items left with the *Discourse* H3, so it is one decision item short and has no
    stacked **-r** item. `review-intermediate.md` has no item for this page (both hook items now link
    `discourse-hooks.md`): add one. Ranges are on `ranges.md`. Extra-noun stacks and abstract landmarks are Beginner on
    `extra-noun-hooks.md`, and whose (`om`) on `social-ties.md`
movedFrom:
  - from: /ending-grids.html
    note: Public URL after renaming ending-grids.md to in-clause-hooks.md.
  - from: /hooks.html#intermediate
  - from: /discourse-hooks.html#parallel-chains
    to: parallel-chains
  - from: /discourse-hooks.html#hook-resume
    to: hook-resume
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (4): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (3): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #in-clause: 1 interpreter class, 26 grammar row cites (src/grammar/)
- #parallel-chains: 15 grammar row cites (src/grammar/)
- #hook-w: 2 construction homes, 31 grammar row cites (src/grammar/)
- #hook-resume: 10 construction homes, 2 rejections, 10 closed words, 1 interpreter class, 8 discourse slot cells, 96 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- in-clause-hooks.md
-->

# Hooks inside the clause {#hooks-inside-the-clause}

Inside a clause, a hook ties B to A, or names a landmark. The first section collects the four hooks with closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, which say how complete B is, and shows how to turn a whole hooked phrase into a name. The next three let you say more than one thing about the same A, add detail to the hook itself, and point back, with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, to a landmark already named.

### Four hooks between phrases, closed and open {#in-clause}
<!-- Agent summary: same-role hooks (`A HOOK B`, both phrases in one role) with both endings: `al` including B / `am` including B, and maybe more; `ol` or rather B / `om` or rather B, and maybe more; `el` B in place of A / `em` B instead of A, B one of several possible replacements; `ul` except B / `um` except B, and maybe more. Hook with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = the whole `A HOOK B` phrase is a name (`dedudal en dogudal`); otherwise `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}; the two sides keep their usual endings. Near miss: *no dog* / *not X* = prefixed join (`zodozel zul`); hook `ul`, no role letter, always takes a B out of A. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #in-clause | rows 350156c4f637 | prose 9c383209d46b | confirmed by agent 2026-12-26, prose unchanged
rows: 1 (src/grammar/hooks/in-clause.ts)
row hookJob.clause | word | allowed
  slot: hook job clause
  reads: detail:hook | key hookJob:clause
  prefer: slot afterFirstPhrase | realizer rangeDetail
  solve: fn hookedClaims
  also cites: in-clause-hooks.md#in-clause, ranges.md#number-ranges, in-clause-hooks.md#parallel-chains, hooks.md#instead-el, hooks.md#except-ul, hooks.md#including-am-al, hooks.md#rather-ol, hooks.md#closed-open, hooks.md#closed-open
  accept: zalazun al zazozon vowurol.
  teach: zuvayal ul zazozon vuguyol. ; zazozon gadamul el guzemel. ; zuvayal al zazozon vowurol. ; zragel al zrazal ; zazozon gadamul ol guzemel. ; zuvayal um zazozon ; zuvayal am zazozon vowurol. ; zuvayal am zazozon ul zalazun ; zuvayal ul zazozon ul zalazun vowurol. ; zuvayal al zazozon al zalazun vowurol. ; zuvayal al zazozon zalazun zal vowurol. ; zodozel el zogozel zebezel zam
-->

Beginner taught four hooks that sit between two phrases in the same role, `A HOOK B`: *including*, *rather*, *instead*, and *except*. These are the **same-role hooks**, and each follows the one [rule for a hook between two phrases](/hooks#closed-open), including what its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} say about B. Here are all four with both endings.

<!-- table-source: closed@hooks.md#discourse-hooks column=2 complete -->
<!-- cheat-sheet: joins-hooks -->
| | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} |
|--|--------|--------|
| `a`{data-form=form.vowelSeries.open} (*including*) | `al`: including B | `am`: including B, and maybe more |
| `o`{data-form=form.vowelSeries.back} (*rather*) | `ol`: or rather B | `om`: or rather B, and maybe more |
| `e`{data-form=form.vowelSeries.front} (*instead*) | `el`: instead (B in place of A) | `em`: B instead of A, B being one of several possible replacements |
| `u`{data-form=form.vowelSeries.close} (*except*) | `ul`: except B | `um`: except B, and maybe more |

Here is *including* with each ending:

> `zuvayal al zazozon vowurol.`
>
> z-family | including | z-Azozon | v-walk
>
> "The family, including Azozon, walks."

> `zuvayal am zazozon vowurol.`
>
> z-family | including.open | z-Azozon | v-walk
>
> "The family, including Azozon and maybe more, walks."

The other three vowels take the two endings the same way. `zuvayal ul zazozon` is *the family except Azozon*, and `zuvayal um zazozon` leaves room for other exceptions. In `zazozon dodozel el dogozel vayebel`, Azozon sees a cat in place of a dog, and with `em` the cat is one of several possible replacements for the dog. `dodozel ol dogozel` is *a dog, or rather a cat*, and `om` adds *and maybe more*.

To make a whole `A HOOK B` phrase into a name (a store, a title, a handle), give the hook `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} ([titled phrases](proper-names.md#titled-phrases)). The two sides keep their usual endings (kinds `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, abstracts `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, a name `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}).

> `dedudal en dogudal`
>
> NAME[d-tea | instead | d-coffee]
>
> "Coffee-Instead-of-Tea" (a cafe name)

With `el` in place of `en`, `dedudal el dogudal` is the ordinary phrase *coffee instead of tea*. When the phrase isn't a name, use `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}.

**Compare with:** English *no dog* and *not X* sound close to *except*, but they use a prefixed [join](/joins#join-series-ending-shared), which has a role letter and comes after its item (`zodozel zul`). The hook `ul`, with no role letter, always takes a B out of A: `zuvayal ul zodozel` is *the family except a dog*.

> `zodozel zul`
>
> [z-dog | z-not]
>
> "no dog"

### Parallel chains {#parallel-chains}
<!-- Agent summary: more than one thing about the same A → keep adding hooks after B: `A HOOK₁ B HOOK₂ C`. The chain case of the box's A rule (hooks#closed-open, linked): each later hook pairs with the chain's first A, never with the B before it; each has its own vowel and ending (`zuvayal am zazozon ul zalazun` = the family, including Azozon and maybe more, except Alazun; also `A am B am C`, `A al B al C`, `A ul B ul C`). C never applies to B alone: no *including (B except C)*. A list join after the hook is finished first → the whole list is B (`zodozel el zogozel zebezel zam` = a cat and a bird, and possibly more, instead of a dog; `zuvayal al zazozon zalazun zal vowurol.`). -->

To say more than one thing about the *same* A (*including B but except C*, or two *including*s), keep adding hooks after B: `A HOOK₁ B HOOK₂ C`. Each later hook pairs with the chain's first A, not with the B before it: in a chain, that first phrase is the [hook's A](/hooks#closed-open) for each hook. Each hook has its own vowel and ending.

> `zuvayal am zazozon ul zalazun`
>
> z-family | including.open | z-Azozon | except | z-Alazun
>
> "The family, including Azozon and maybe more, except Alazun."

English *including B except C* can also be read as *including (B except C)*, with C taken out of B. In Ageben, C never applies to B alone: here `ul zalazun` takes Alazun out of the family.

| Chain | English |
|-------|---------|
| `A am B am C` | A including B and including C, and maybe more |
| `A al B al C` | A including B and including C |
| `A am B ul C` | A including B, and maybe more, except C |
| `A ul B ul C` | A except B and except C |

Two hooks with the same vowel chain the same way. In the last row, each *except* applies to the same A:

> `zuvayal ul zazozon ul zalazun vowurol.`
>
> z-family | except | z-Azozon | except | z-Alazun | v-walk
>
> "The family, except Azozon and except Alazun, walks."

**Compare with:** a [list join](/joins) after the hook is finished first, and the whole list becomes B: `zodozel el zogozel zebezel zam` is *a cat and a bird (and possibly more) instead of a dog*. Compare two hooks, each with its own B, with one hook whose B is a list:

> `zuvayal al zazozon al zalazun vowurol.`
>
> z-family | including | z-Azozon | including | z-Alazun | v-walk
>
> "The family, including Azozon and including Alazun, walks."

> `zuvayal al zazozon zalazun zal vowurol.`
>
> z-family | including | [z-Azozon | z-Alazun | z-and] | v-walk
>
> "The family, including Azozon and Alazun, walks."

### Detail on the hook (`/w/`) {#hook-w}
<!-- Agent summary: detail on the hook itself → a `/w/` word right before the hook (a `/w/` word describes the word right after it); a restrictor works there too; the hook's right-hand piece follows as usual. Same-role hook: the detail describes the *except* / *including* / *rather* / *instead* (`zuvayal wuzugom ul zazozon`, `zuvayal wal ul zazozon`); an `/h/` word in the clause still describes the verb (`zuvayal ul zazozon huzugom vuguyol.` = cooks hesitantly). Between two people, plain `al` adds the second in the first's role (`zalazun al zazozon vowurol.` = Alazun walks, and Azozon does too); `wemem al` = *even*: adds B and says B is the one nobody expected (`zalazun wemem al zazozon vowurol.`). Extra-noun hook: `/w/` before the hook, its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} landmark still right after it (`zodozel vezuvel wal al blohahal.`); a `/ɡ/` word after the landmark still describes the landmark. Discourse hook takes `/w/` the same way (`welazem al zazozon vowurol`). `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} right after a hook at the front → still an extra-noun hook (`wal al blohahal zodozel vezuvel.`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hook-w | rows 54d8fa7b61b0 | prose 12503eed9c49 | confirmed by agent 2026-12-26, prose unchanged
rows: 2 (src/grammar/hooks/in-clause.ts)
row sentence.leftEdge.W | placement | allowed
  slot: w
  template: [sentence] detail:w+ hook:{closed.discourseHook} body:…*
  accept: welazem al zazozon vowurol
  teach: welazem al zazozon vowurol
row sentence.hookUnit.W | placement | allowed
  slot: w
  template: [clause] detail:w+ hook:hook body:…*
  prefer: slot beforeHost
  also cites: in-clause-hooks.md#hook-w, in-clause-hooks.md#hook-w, in-clause-hooks.md#hook-w, ranges.md#ranges, in-clause-hooks.md#hook-w
  exception to: sentence.leftEdge.W
  accept: zuvayal wuzugom ul zazozon vuguyol.
  teach: zuvayal wuzugom ul zazozon vuguyol. ; zalazun wemem al zazozon vowurol. ; zodozel vezuvel wal al blohahal. ; wal al blohahal zodozel vezuvel. ; zazozon wemem oel zahelan vowurol.
-->

To add detail to the hook itself (*hesitantly excepting*, *never excepting*), put a `/w/` word right before the hook. A `/w/` word always describes the word *right after* it, and a hook takes one the same way a `/ɡ/` or `/h/` word does. A [restrictor](/restrictors) works there too. The hook's right-hand piece follows as usual.

On a same-role hook, the detail describes the *except* (or *including*, *rather*, *instead*).

> `zuvayal wuzugom ul zazozon`
>
> z-family | [w-hesitation | except] | z-Azozon
>
> "The family, hesitantly excepting Azozon."

> `zuvayal wal ul zazozon`
>
> z-family | [w-never | except] | z-Azozon
>
> "The family, never excepting Azozon."

An `/h/` word in the clause still describes the verb. Compare hesitation on the hook with hesitation on the verb:

> `zuvayal wuzugom ul zazozon vuguyol.`
>
> z-family | [w-hesitation | except] | z-Azozon | v-cook
>
> "The family, hesitantly excepting Azozon, cooks."

> `zuvayal ul zazozon huzugom vuguyol.`
>
> z-family | except | z-Azozon | h-hesitation | v-cook
>
> "The family, except Azozon, cooks hesitantly."

Between two people, `al` adds the second one in the first one's role. A surprise word on that hook gives English *even*.

> `zalazun al zazozon vowurol.`
>
> z-Alazun | including | z-Azozon | v-walk
>
> "Alazun walks, and Azozon does too."

In **`wemem al`**, the `al` adds B as usual, and `wemem`, the detail on it, says that B is the one nobody expected.

> `zalazun wemem al zazozon vowurol.`
>
> z-Alazun | [w-amazement | including] | z-Azozon | v-walk
>
> "Alazun walks, and even Azozon does."

An extra-noun hook is the hook right before a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} landmark, as in `al blohahal` *in a house*. There, `/w/` goes before the hook and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word still comes right after it. A `/ɡ/` word after the landmark still describes the landmark.

> `zodozel vezuvel wal al blohahal.`
>
> z-dog | v-sleep | [[w-never | in] | bl-house]
>
> "A dog sleeps, never in a house."

A discourse hook (a hook at the front of a sentence that ties it to what was said before) takes `/w/` the same way: `welazem al zazozon vowurol` is *Additionally, very much so, Azozon walks.* With a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it, a hook at the front is still an extra-noun hook: `wal al blohahal zodozel vezuvel` is *a dog sleeps, never in a house*.

### Point back (`er` / `ar` / `ur` / `or`) {#hook-resume}
<!-- Agent summary: extra-noun hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, after the verb = points back to the landmark in play: `ar` in there / in it, `er` there, `ur` from there, `or` for that / for it (`zazozon vehohel el blohahal. zalazun vehohel er.`). No noun on its right, no phrase on its left to pair with (not a same-role hook). The one hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} rule (the home every later hook page links): `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = a member not spelled out in the hook, read like `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on any word that refers (knowing#ending-traits); with a set to pick from, one unnamed member (like join `zar`, restrictor `har`); with nothing listed to pick from, the definite resume of what is in play (like resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a noun); after the verb there is no set, so it resumes the landmark. No verb: the hook comes after the predicate, and subject + predicate + hook is a claim, not a short reply (`zazozon vowurol al blohahal. zalazun guzemel ar.`). Right before the verb or the predicate the hook reads the same (`zalazun ar guzemel.`), except `aer`, which goes after the verb. A verb after it still needs its join (`zazozon vowurol veruvol val er.`). The one carry rule: the landmark in play is the latest one of the hook's kind; a new landmark replaces it. For these free hooks every landmark is of their kind, whatever named it and whoever said it: the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after an extra-noun hook, whichever hook (`zodozel vezuvel al blohahal. zodozer veruvol ur.`), or any other `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word that completes the word before it (`zahelan vezuvel hewem blogozel. zazozon vuguyol or.` = cooks for the cat). A written `yal` or a *by the way* in between leaves it in play; a goodbye takes it out of play (a hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} after one never points to a landmark named before it). In the goodbye sentence itself it still takes the landmark in play. No landmark in play → the place you both already know, as resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with no earlier word (`zalazun vehohel er.` as a first sentence). One line: key = a landmark (a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a hook or after the word it completes), selector = the latest (stacked: the latest a hook with its vowels named, first), window = the conversation since the last goodbye (a quote its own), fallback = the place you both know. Stacked: `aer` on it, `aor` with it, `uer` through there, `oer` toward it (*there* with a verb of going: `er` = where it happens, `oer` = where it's headed), `uar` out of there, `uor` against it, so every extra-noun hook points back; a stacked hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} looks first for the latest landmark that a hook with its own vowels named. Inside a quote: looks only within the quoted words. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hook-resume | rows 7dc28a335b4a | prose 6128f752aa45 | confirmed by agent 2026-12-26, prose unchanged
rows: 9 (src/grammar/hooks/in-clause.ts)
form aer / aor / ar / er / oer / or / uar / uer / uor / ur | set parser.POINT_BACK_HOOKS
form aer = on it | job onIt | set closed.pointBackHook
form aor = with it | job withIt | set closed.pointBackHook
form uer = through there | job throughThere | set closed.pointBackHook
form oer = toward it | job towardThere | set closed.pointBackHook
form uar = out of there | job outOfThere | set closed.pointBackHook
form uor = against it | job againstThere | set closed.pointBackHook
row hookJob.resume | word | allowed
  slot: {parser.POINT_BACK_HOOKS} job resume
  reads: link | edge hookJob:resume
  prefer: slot resumes
  solve: fn resumedDetails
  also cites: in-clause-hooks.md#hook-resume, in-clause-hooks.md#hook-resume, in-clause-hooks.md#hook-resume, in-clause-hooks.md#hook-resume, in-clause-hooks.md#hook-resume, in-clause-hooks.md#hook-resume, hooked-joins.md#hooked-joins-point-back, in-clause-hooks.md#hook-resume, hooked-joins.md#hooked-joins-point-back, in-clause-hooks.md#hook-resume, in-clause-hooks.md#hook-resume, in-clause-hooks.md#hook-resume
  exception to: in-clause-hooks.md#hook-resume
  accept: zazozon vowurol al blohahal. zalazun guzemel ar.
  teach: zazozon vowurol al blohahal. zalazun guzemel ar. ; zazozon vehohel el blohahal. zalazun vehohel er. ; zodozel vezuvel al blohahal. zodozer veruvol ur. ; zodozel vezuvel al blohahal. zogozel vezuvel ar. ; zazozon vuguyol ol bluvayal. zalazun vuguyol or. ; zazozon vehohel el blohahal. zalazun vehohel el bledohel. zahelan vehohel er. ; zalazun vehohel er.
row hook.onIt | word | allowed
  slot: root onIt {closed.pointBackHook} job resume
  accept: zazozon vehohel ael blehohel. zalazun vehohel aer.
  teach: zazozon vehohel ael blehohel. zalazun vehohel aer.
row hook.withIt | word | allowed
  slot: root withIt {closed.pointBackHook} job resume
  accept: zazozon danal aol blabewol varuyol. zalazun varuyol aor.
  teach: zazozon danal aol blabewol varuyol. zalazun varuyol aor.
row hook.throughThere | word | allowed
  slot: root throughThere {closed.pointBackHook} job resume
  accept: zazozon vowurol uel blohahal. zalazun vowurol uer.
  teach: zazozon vowurol uel blohahal. zalazun vowurol uer.
row hook.towardThere | word | allowed
  slot: root towardThere {closed.pointBackHook} job resume
  also cites: in-clause-hooks.md#hook-resume
  accept: zazozon vowurol oel blohahal. zalazun vowurol oer.
  teach: zazozon vowurol oel blohahal. zalazun vowurol oer.
row hook.outOfThere | word | allowed
  slot: root outOfThere {closed.pointBackHook} job resume
  accept: zazozon veruvol ual blohahal. zalazun veruvol uar.
  teach: zazozon veruvol ual blohahal. zalazun veruvol uar.
row hook.againstThere | word | allowed
  slot: root againstThere {closed.pointBackHook} job resume
  accept: zazozon vuvuvul uol blagayul. zalazun vuvuvul uor.
  teach: zazozon vuvuvul uol blagayul. zalazun vuvuvul uor.
row hookResumeNoun | partner | open | rejects hookResumeNoun
  slot: hook -r job resume
  partner: after z|d|b [forbidden, adjacent]
  note: A hook with `-r` points back to a landmark already named; with a noun on its right it has no reading.
  accept: zodozel vezuvel al blohahal. zodozer veruvol ur.
  teach: zodozel vezuvel al blohahal. zodozer veruvol ur.
  reject: ur blazozon zalazun vezuvel.
row stackedPointBackBeforeVerb | placement | open | rejects stackedPointBackBeforeVerb
  slot: hook vowels openFront -r job resume
  at: beforeVerb (when before not hook|linker [required, adjacent])
  note: Right after a phrase before the verb, `aer` would be *somewhere on*, *on some …*, or a point-back, with no guess between them: only a range hook with `-r` stands for one value between two phrases.
  advice: Say it after the verb (`zazozon grazal vayebel aer.`).
  also cites: in-clause-hooks.md#hook-resume, in-clause-hooks.md#hook-resume
  exception to: hookJob.resume
  accept: zazozon grazal vayebel aer.
  teach: zazozon vehohel ael blehohel. zalazun vehohel aer.
  reject: zazozon aer grazal vayebel.
-->

English *there*, *from there*, and *for it* point back to a place or thing already named. In Ageben, give the extra-noun hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and leave out the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: after the verb, the hook points back to a landmark already named. A hook that points back with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} has no noun on its right, and no phrase on its left to pair with (it is not a same-role hook). So you can say *there* or *from there* without naming the landmark again.

`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a hook follows one rule. A hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stands for a member that isn't spelled out in the hook, as `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} does on [any word that refers](/knowing#ending-traits). When there's a set to pick a member from, it's one member you aren't naming, as on a join (`zar`, [*something*](/joins#unspecified-member-r-phrase)) or a restrictor (`har`, [*sometimes*](/restrictors#sometimes-anytime-some-other-time)). When there's nothing listed to pick a member from, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes what is in play, the way [resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/pronouns#resume-r) on a noun means the same one as before. After the verb, nothing is listed for a hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} to pick from, so it resumes the landmark in play.

<!-- table-source: closed.pointBackHook complete -->
<!-- cheat-sheet: joins-hooks -->
| Ageben | Points back to | English |
|--------|----------------|---------|
| `ar` | inside the place already named | *in there* / *in it* |
| `er` | the place already named | *there* |
| `ur` | the place already named, as a source | *from there* |
| `or` | the one already named, as a goal | *for that* / *for it* |

Each vowel keeps the meaning it has before a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `al` *in*, `el` *at*, `ul` *from*, `ol` *for*.

> `zazozon vehohel el blohahal. zalazun vehohel er.`
>
> z-Azozon | v-sit | [at | bl-house] . z-Alazun | v-sit | there
>
> "Azozon sits at the house. Alazun sits there too."

In a sentence with no verb, the predicate stands for the verb: the hook comes after the piece English would put after *is*.

> `zazozon vowurol al blohahal. zalazun guzemel ar.`
>
> z-Azozon | v-walk | [in | bl-house] . z-Alazun | g-sleepy | in.there
>
> "Azozon walks in the house. Alazun is sleepy in there."

The hook may also come right before the verb or that piece, with the same meaning: `zalazun ar guzemel.` is *Alazun is sleepy in there* too.

A sentence with no verb that has a subject, a predicate and a hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} after them is a claim of its own, not a [short reply](/fill-ask-jobs#short-replies): it borrows no verb from the sentence before, so it can start a conversation too. A verb after a hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is still a second verb of the clause, so it still needs its join: *Azozon walks and runs there* is `zazozon vowurol veruvol val er.`

Which landmark is in play follows one rule: it's the latest landmark of the hook's kind. A landmark is the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after an extra-noun hook, or any other `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word that [completes the word before it](/clause#extra-nouns). For the four hooks above, every landmark is of their kind, whatever named it and whoever said it. So the vowel of the hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can differ from the vowel that named the landmark. Here the house is named with `al` and pointed back to with `ur`:

> `zodozel vezuvel al blohahal. zodozer veruvol ur.`
>
> z-dog | v-sleep | [in | bl-house] . z-←dog | v-run | from.there
>
> "The dog sleeps in the house. It runs from there."

`ar` and `or` point back the same way:

> `zodozel vezuvel al blohahal. zogozel vezuvel ar.`
>
> z-dog | v-sleep | [in | bl-house] . z-cat | v-sleep | in.there
>
> "A dog sleeps in a house. A cat sleeps in there too."

> `zazozon vuguyol ol bluvayal. zalazun vuguyol or.`
>
> z-Azozon | v-cook | [for | bl-family] . z-Alazun | v-cook | for.that
>
> "Azozon cooks for a family. Alazun cooks for it too."

A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word that completes a relation word is a landmark too. Here the cat completes `hewem` *like*, and `or` points back to it:

> `zahelan vezuvel hewem blogozel. zazozon vuguyol or.`
>
> z-Ahelan | v-sleep | [h-like | bl-cat] . z-Azozon | v-cook | for.that
>
> "Ahelan sleeps like a cat. Azozon cooks for it."

Naming a new landmark replaces the one in play. In the next example the table comes after the house, so `er` is the table:

> `zazozon vehohel el blohahal. zalazun vehohel el bledohel. zahelan vehohel er.`
>
> z-Azozon | v-sit | [at | bl-house] . z-Alazun | v-sit | [at | bl-table] . z-Ahelan | v-sit | there
>
> "Azozon sits at the house. Alazun sits at a table. Ahelan sits there too."

A written statement word such as `yal`, or a [*by the way*](sentence-linkers.md#sentence-linkers) in between, leaves the landmark in play. A [goodbye](/word-endings#greeting) ends the conversation and takes it out of play: a hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} after one never points to a landmark named before it. In the goodbye sentence itself, a hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} still points back to the landmark in play.

With no landmark in play, a hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} means the place you both already know, the way [resume](/pronouns#resume-r) `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with no earlier word means the one you both know. As the first sentence of a conversation, this is Alazun sitting at a place you both know:

> `zalazun vehohel er.`
>
> z-Alazun | v-sit | there
>
> "Alazun sits there." (the place you both know)

In short, a one-vowel hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} looks for a landmark, whatever named it, takes the latest one, looks back as far as the last goodbye, and with none means the place you both know.

A stacked extra-noun hook, one with two vowels, points back the same way: its vowels keep the meaning they have before a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`ael` *on*, `aol` *using*, `uel` *through*), and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} you leave the landmark out. With the four one-vowel hooks above, that makes ten: every extra-noun hook points back. A stacked hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, such as `aer`, looks first for the latest landmark that a hook with its own vowels named. A stacked hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} may come before the verb too, except `aer`: put that one after the verb. Inside a [quote](/spans#writing), a point-back hook looks only within the quoted words, never at a landmark named before the quote.

<!-- table-source: closed.pointBackHook complete -->
<!-- cheat-sheet: joins-hooks -->
| Ageben | Points back to | English |
|--------|----------------|---------|
| `aer` | the face already named | *on it* |
| `aor` | the means already named | *with it* |
| `uer` | the path already named | *through there* |
| `oer` | the place already named, as a destination | *toward it* / *there* |
| `uar` | the place already named, as what you come out of | *out of there* / *out of it* |
| `uor` | the one already named, as an opponent | *against it* |

> `zazozon vehohel ael blehohel. zalazun vehohel aer.`
>
> z-Azozon | v-sit | [on | bl-chair] . z-Alazun | v-sit | on.it
>
> "Azozon sits on a chair. Alazun sits on it too."

> `zazozon danal aol blabewol varuyol. zalazun varuyol aor.`
>
> z-Azozon | d-book | [using | bl-pen] | v-write . z-Alazun | v-write | with.it
>
> "Azozon writes a book with a pen. Alazun writes with it too."

> `zazozon vowurol uel blohahal. zalazun vowurol uer.`
>
> z-Azozon | v-walk | [through | bl-house] . z-Alazun | v-walk | through.there
>
> "Azozon walks through the house. Alazun walks through there too."

> `zazozon vowurol oel blohahal. zalazun vowurol oer.`
>
> z-Azozon | v-walk | [toward | bl-house] . z-Alazun | v-walk | toward.there
>
> "Azozon walks toward the house. Alazun walks there too."

English uses *there* for both `er` and `oer`. `er` is where something happens, and `oer` is where it's headed: `zalazun vowurol er.` has Alazun already at the house, walking around in it.

> `zazozon veruvol ual blohahal. zalazun veruvol uar.`
>
> z-Azozon | v-run | [out-of | bl-house] . z-Alazun | v-run | out-of.there
>
> "Azozon runs out of the house. Alazun runs out of there too."

> `zazozon vuvuvul uol blagayul. zalazun vuvuvul uor.`
>
> z-Azozon | v-fight | [against | bl-guard] . z-Alazun | v-fight | against.it
>
> "Azozon fights against a guard. Alazun fights against him too."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a newsroom

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *policy* | `onam` | 📝 from *memo* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *family* | `uvayal` |
| *newspaper* | `unonal` |
| *radio* | `arowel` |
| *surprise* | `emel` |
| *write* | `varuyol` |
| *see* | `vayebel` |
| *sit* | `vehohel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *The family, even Azozon, writes.*

::: details Show answer
`zuvayal wemem al zazozon varuyol.`

z-family | [w-amazement | including] | z-Azozon | v-write
:::

**2.** *The family, except Azozon, writes.*

::: details Show answer
`zuvayal ul zazozon varuyol.`

z-family | except | z-Azozon | v-write
:::

**3.** *Ahelan sees the newspaper, or rather the policy.*

::: details Show answer
`zahelan dunonal ol donam vayebel.`

z-Ahelan | d-newspaper | rather | d-policy | v-see
:::

**4.** *The family, including Azozon and maybe more, except Alazun, sits.*

::: details Show answer
`zuvayal am zazozon ul zalazun vehohel.`

z-family | including.open | z-Azozon | except | z-Alazun | v-sit
:::

**5.** *Azozon writes on the newspaper. Ahelan writes on it too.*

::: details Show answer
`zazozon varuyol ael blunonal. zahelan varuyol aer.`

z-Azozon | v-write | [on | bl-newspaper] . z-Ahelan | v-write | on.it
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan dunonal em darowel vayebel.`

::: details Show answer
z-Ahelan | d-newspaper | instead.open | d-radio | v-see

*Ahelan sees the radio instead of the newspaper.* (one possible replacement)
:::

**2.** `zuvayal am zazozon vayebel.`

::: details Show answer
z-family | including.open | z-Azozon | v-see

*The family sees, Azozon included, and maybe more besides.*
:::

**3.** `zalazun vehohel er.`

::: details Show answer
z-Alazun | v-sit | there

*Alazun sits there.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *The family writes, except Azozon and maybe others.* `zuvayal um zazozon varuyol.` or `zuvayal ul zazozon varuyol.`

::: details Show answer
`zuvayal um zazozon varuyol.`

z-family | except.open | z-Azozon | v-write

Open **-m** leaves room for more exceptions; **`ul`** excepts Azozon alone.
:::

#### What changes {#intermediate-what-changes}

**1.** `zuvayal varuyol al blunonal. zalazun varuyol ar.` / `zuvayal varuyol al blunonal. zalazun varuyol ur.`

::: details Show answer
z-family | v-write | [in | bl-newspaper] . z-Alazun | v-write | in.there

z-family | v-write | [in | bl-newspaper] . z-Alazun | v-write | from.there

**`ar`** points back into the newspaper: Alazun writes in it too. **`ur`** points back to it as a source: Alazun writes from it.
:::
