# B1: generated blocks beside the hand-written summaries

Each heading of the three pilot pages that has rows: its hand-written summary (`npm run outline -- FILE --summaries`), the block `npm run grammar-rows -- --render PAGE` writes for it (`src/grammar/render.ts`), and what the summary says that the block does not (what stays hand-written). Under each list, what the block says that the summary does not. No page is edited.

## join-relations.md

### join-relations.md#join-relations

> join-relation = adjective `g` or adverb `h` + join vowel (same ten as the list verbs) + `-n`, then right away one `/b/` word (a `bl-` word) naming the extra thing; keep the pair together. `gan` + `/b/` describes a noun (`zugedal gan bluwedal.`); `han` + `/b/` = one adverb (`zazozon han blalazun vowurol.`), placed wherever an adverb goes, the `bl-` word right after `han` (`zazozon vowurol han blalazun.` = the same). Any join-relation can stand with no `/b/` word; the extra thing is then left unstated (`zugedal gan`; `zazozon han vowurol.`). The pair is optional: unsure which of the ten fits → leave it out. `-n` here marks no name; associative group → noun `-x` on the `/b/` word. Several members → a phrase join inside the `/b/` phrase (`zazozon han blalazun blahelan bal vowurol.`); unnamed member or none → a standalone `/b/` join (`zugedal gan blar.`, `zugedal guan blal.`). Ten pairs: `gan` / `han` including, with; `gen` / `hen` exclusive for; `gaen` / `haen` open to, among options; `gun` / `hun` against, refusing; `guan` / `huan` without; `guen` / `huen` anything but; `gon` / `hon` prioritizing; `gaon` / `haon` starting with; `goen` / `hoen` on a par with, tying; `guon` / `huon` deprioritizing. Close pairs: `zugedal gun blumudel.` / `zugedal guan blumudel.`; `zugedal guan bluwedal.` / `zugedal guen bluwedal.`; `zuhunam gen blazozon.` / `zuhunam gaen blazozon.`; `zobeval gon blurewem.` / `zobeval gaon blurewem.` Near misses: a tool = hook `aol` + `/b/` (`zazozon vuruyel aol bohowel.`), not `han`; *on behalf of* = proxy `hanem`, not `hen`; *against* a party = hook `uol`, not `hun`; adjective joins `gal` / `gam` / `gar` close a list and take no `/b/` word; *including* as an afterthought = hook `al` between same-role phrases (`zuhunam al zazozon vowurol.`); *like* = `gewem` / `hewem`, not `goen` / `hoen`.

```md
<!-- generated:grammar-rows -->
rows: 26 (src/grammar/join-relations.ts)
form gan / han = including | job include | set overlay.joinRelation
form gon / hon = prioritizing | job prioritize | set overlay.joinRelation
form gaon / haon = starting-with | job startWith | set overlay.joinRelation
form gun = against | job against | set overlay.joinRelation
form guan / huan = without | job without | set overlay.joinRelation
form guon / huon = deprioritizing | job deprioritize | set overlay.joinRelation
form gen / hen = exclusive-for | job soleFor | set overlay.joinRelation
form gaen / haen = open-to | job openTo | set overlay.joinRelation
form goen / hoen = on-a-par | job onAPar | set overlay.joinRelation
form guen / huen = anything-but | job anythingBut | set overlay.joinRelation
form hun = refusing | job against | set overlay.joinRelation
row token.joinRelationG | word | allowed
  slot: g {overlay.joinRelation} -n
  partner: after b [optional, adjacent, max 1]
  reads: detail:relation | edge lexReading:joinRelation | job from the word's row
  compare: bySpelling
  solve: takes lexReading:joinRelation | no rule of its own
  accept: zugedal gan bluwedal.
  reject: zugedal gin bluwedal.
row token.joinRelationH | word | allowed
  slot: h {overlay.joinRelation} -n
  partner: after b [optional, adjacent, max 1]
  reads: detail:relation | edge lexReading:joinRelation | job from the word's row
  compare: bySpelling
  prefer: slot beforeVerb
  solve: takes lexReading:joinRelation | no rule of its own
  accept: zazozon han blalazun vowurol.
  reject: zazozon han vowurol blalazun. (blNoHost)
row sentence.hUnitRule.boundJoinTail | placement | allowed
  slot: h|th
  template: [list] host:h|th first:b members:b* join:(b {parser.JOIN_SERIES})
  accept: zazozon han blalazun blahelan bal vowurol.
  reject: zazozon han blalazun blahelan vowurol. (blNoHost)
row sentence.gPackage.boundJoinTail | placement | allowed
  slot: g
  template: [list] host:g first:b members:b* join:(b {parser.JOIN_SERIES})
  accept: zugedal gan bluwedal blugedam bal.
  reject: zugedal gan bluwedal blugedam. (blNoHost)
row sentence.boundJoinTail.B | placement | allowed
  template: [list] members:b*
  accept: zugedal gan bluwedal blugedam bal.
  reject: zazozon han blalazun bahelan bal vowurol. (blListItem)
row sentence.boundJoinTail.JoinB | placement | allowed
  template: [list] join:(b {parser.JOIN_SERIES})
  accept: zugedal gan bluwedal bal.
  reject: zugedal gan bluwedal blugedam. (blNoHost)
row overlay.an.g | word | allowed
  slot: g root an {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:include | key overlay:join_relation:g
  accept: zugedal gan bluwedal.
row overlay.an.h | word | allowed
  slot: h root an {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:include | key overlay:join_relation:h
  accept: zazozon han blalazun vowurol.
row overlay.on.g | word | allowed
  slot: g root on {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:prioritize | key overlay:join_relation:g
  accept: zugedal gon bluwedal.
row overlay.on.h | word | allowed
  slot: h root on {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:prioritize | key overlay:join_relation:h
  accept: zazozon hon blalazun vowurol.
row overlay.aon.g | word | allowed
  slot: g root aon {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:startWith | key overlay:join_relation:g
  accept: zugedal gaon bluwedal.
row overlay.aon.h | word | allowed
  slot: h root aon {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:startWith | key overlay:join_relation:h
  accept: zazozon haon blalazun vowurol.
row overlay.un.g | word | allowed
  slot: g root un {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:against | key overlay:join_relation:g
  accept: zugedal gun bluwedal.
row overlay.un.h | word | allowed
  slot: h root un {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:against | key overlay:join_relation:h
  accept: zazozon hun blalazun vowurol.
row overlay.uan.g | word | allowed
  slot: g root uan {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:without | key overlay:join_relation:g
  accept: zugedal guan bluwedal.
row overlay.uan.h | word | allowed
  slot: h root uan {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:without | key overlay:join_relation:h
  accept: zazozon huan blalazun vowurol.
row overlay.uon.g | word | allowed
  slot: g root uon {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:deprioritize | key overlay:join_relation:g
  accept: zugedal guon bluwedal.
row overlay.uon.h | word | allowed
  slot: h root uon {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:deprioritize | key overlay:join_relation:h
  accept: zazozon huon blalazun vowurol.
row overlay.en.g | word | allowed
  slot: g root en {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:soleFor | key overlay:join_relation:g
  accept: zugedal gen bluwedal.
row overlay.en.h | word | allowed
  slot: h root en {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:soleFor | key overlay:join_relation:h
  accept: zazozon hen blalazun vowurol.
row overlay.aen.g | word | allowed
  slot: g root aen {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:openTo | key overlay:join_relation:g
  accept: zugedal gaen bluwedal.
row overlay.aen.h | word | allowed
  slot: h root aen {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:openTo | key overlay:join_relation:h
  accept: zazozon haen blalazun vowurol.
row overlay.oen.g | word | allowed
  slot: g root oen {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:onAPar | key overlay:join_relation:g
  accept: zugedal goen bluwedal.
row overlay.oen.h | word | allowed
  slot: h root oen {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:onAPar | key overlay:join_relation:h
  accept: zazozon hoen blalazun vowurol.
row overlay.uen.g | word | allowed
  slot: g root uen {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:anythingBut | key overlay:join_relation:g
  accept: zugedal guen bluwedal.
row overlay.uen.h | word | allowed
  slot: h root uen {overlay.joinRelation}
  reads: detail:relation | edge lexReading:joinRelation | job:anythingBut | key overlay:join_relation:h
  accept: zazozon huen blalazun vowurol.
<!-- /generated -->
```

**In the summary, not in the block** (stays hand-written):

- usage: `gan` + `/b/` describes a noun, `han` + `/b/` is one adverb (no `Reads` field says where the detail attaches)
- usage: the `han` pair goes wherever an adverb goes, and those placements read the same (the block shows no `same` pair, and `prefer: slot beforeVerb` reads as a preference the summary does not state)
- when unsure which of the ten fits: leave the pair out
- `-n` here marks no name (the engine marks `(named)` on a `g` join-relation without a verb: p3-rows.md R1 difference 1)
- an associative group: noun `-x` on the `/b/` word
- an unnamed member or none: a standalone `/b/` join (`blar`, `blal`)
- the second English senses (`with`, `among options`, `tying`, `headed by`); the inventory gives one gloss per sense form
- the four close pairs (the rows' `differ` pairs, not rendered)
- near miss: a tool is hook `aol` + `/b/`, not `han`
- near miss: *on behalf of* is proxy `hanem`, not `hen`
- near miss: *against* a party is hook `uol`, not `hun`
- near miss: adjective joins `gal` / `gam` / `gar` close a list and take no `/b/` word (a reject witness past the first)
- near miss: *including* as an afterthought is hook `al` between same-role phrases
- near miss: *like* is `gewem` / `hewem`, not `goen` / `hoen`

**In the block, not in the summary:**

- the job id of each sense form (`include`, `soleFor`, `openTo`, …)
- the matcher and solver compare a join-relation by spelling
- the solver writes no rule of its own for either token row
- the reading part: class `detail:relation`, edge `lexReading:joinRelation`
- the realizer's preferred slot for `han`: before the verb
- a `/th/` word hosts the bound join tail too, and any `/g/` packages a list the same way (not only a join-relation)
- the rejection ids of the witnesses (`blNoHost`, `blListItem`)

## discourse-hooks.md

### discourse-hooks.md#discourse

> discourse hook = a hook at the front of a sentence that ties it to what was said before. `-l`: `al` *Additionally*, `ol` *In other words*, `el` *Instead*, `ul` *Except*. `-m` = this sentence is one of several you could say there: `am` *Among other things* (one more point among others), `om` *To put it one way* (one way to reword), `em` *Instead, for instance* (one possible replacement), `um` *Except, among other exceptions* (one exception among others). `-r` = points back to an earlier stretch of talk, not just the last sentence: `er` *Anyway* (back to the main line after a side topic), `or` *As I said* (say an earlier point again), `ar` *Going back to that* (add to an earlier point, not the last one), `ur` *Never mind that* (drop the last point). `el …` replaces the last claim; `er …` leaves the side topic standing and leaves the topic alone → full return `er xazozor …`. Back to a person or thing, not a line of talk → return to it as the topic (`xazozor`).

```md
<!-- generated:grammar-rows -->
rows: 16 (src/grammar/discourse-hooks.ts)
form al = additionally | job add | set closed.discourseHook
form am = among other things | job addOpen | set closed.discourseHook
form ol = in other words | job reword | set closed.discourseHook
form om = to put it one way | job rewordOpen | set closed.discourseHook
form el = instead, actually | job replace | set closed.discourseHook
form em = instead, for instance | job replaceOpen | set closed.discourseHook
form ul = except | job except | set closed.discourseHook
form um = except, among other exceptions | job exceptOpen | set closed.discourseHook
form ar = going back to that | job addToEarlier | set closed.discourseHook
form or = as I said | job restate | set closed.discourseHook
form er = anyway | job backToMain | set closed.discourseHook
form ur = never mind that | job dropLast | set closed.discourseHook
form an = (no English) | no job | no inventory row
form on = (no English) | no job | no inventory row
form en = (no English) | no job | no inventory row
form un = (no English) | no job | no inventory row
row hook.al | word | allowed
  slot: root al {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job:add
  solve: takes edge:hook | no rule of its own
  accept: al zalazun vowurol.
row hook.am | word | allowed
  slot: root am {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job:addOpen
  solve: takes edge:hook | no rule of its own
  accept: am zazozon vowurol.
row hook.ol | word | allowed
  slot: root ol {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job:reword
  solve: takes edge:hook | no rule of its own
  accept: ol zazozon vowurol.
row hook.om | word | allowed
  slot: root om {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job:rewordOpen
  solve: takes edge:hook | no rule of its own
  accept: om zazozon vowurol.
row hook.el | word | allowed
  slot: root el {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:replace
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  accept: el zazozon vowurol.
row hook.em | word | allowed
  slot: root em {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:replaceOpen
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  accept: em zazozon vowurol.
row hook.ul | word | allowed
  slot: root ul {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:except
  solve: fn excepted
  accept: ul zazozon vowurol.
row hook.um | word | allowed
  slot: root um {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:exceptOpen
  solve: fn excepted
  accept: um zazozon vowurol.
row hook.ar | word | allowed
  slot: root ar {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:addToEarlier
  solve: takes edge:hook | no rule of its own
  accept: ar zalazun vezuvel.
row hook.or | word | allowed
  slot: root or {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:restate
  solve: takes edge:hook | no rule of its own
  accept: or zazozon vowurol.
row hook.er | word | allowed
  slot: root er {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:backToMain
  solve: takes edge:hook | no rule of its own
  accept: er zazozon vowurol.
row hook.ur | word | allowed
  slot: root ur {closed.discourseHook}
  reach: priorSentence
  reads: link | edge edge:hook | job:dropLast
  solve: takes edge:hook | no rule of its own | withdraws on(@to)
  accept: ur zalazun vezuvel.
row hook.an | word | open
  slot: root an
  reads: link | edge edge:hook
  accept: an zalazun vezuvel.
row hook.on | word | open
  slot: root on
  reads: link | edge edge:hook
  accept: on zalazun vezuvel.
row hook.en | word | open
  slot: root en
  reads: link | edge edge:hook
  accept: en zalazun vezuvel.
row hook.un | word | open
  slot: root un
  reads: link | edge edge:hook
  accept: un zalazun vezuvel.
<!-- /generated -->
```

**In the summary, not in the block** (stays hand-written):

- what each ending adds: `-m` one of several things you could say there; `-r` back to an earlier stretch of talk, not just the last sentence
- per-hook usage beyond the English gloss (back to the main line after a side topic; add to an earlier point, not the last one; drop the last point)
- the hook ties the sentence to what was said before (the block has `reach`, not the sentence-front role)
- `er …` leaves the side topic standing and the topic alone; a full return is `er xazozor …`
- near miss: back to a person or thing, not a line of talk: return to it as the topic (`xazozor`)

**In the block, not in the summary:**

- the job id of each hook
- each hook's reach (`none` for `al am ol om`, `priorSentence` for the rest)
- the solver's action: `el em ur` withdraw the earlier claim, `ul um` stay code (`excepted`), the rest write no rule
- the four `-n` hooks (`an on en un`) are rows with status `open`: accepted, a link with no job (p3-rows.md R2 difference 2)
- the reading part: class `link`, edge `edge:hook`

### discourse-hooks.md#stacked-discourse

> two-vowel hook at the front of a sentence, with no `/b/` right after it: `aol …` = *In fact* / *What's more*, adds a point that goes further than what came before (cue: `ao` ≈ add, ranked upward); `ael …` = *For example*, this sentence is one case of what you just said (cue: `ae` ≈ add one sample). With `-m`: `aem …` adds *among others*, `aom …` adds *in fact, and maybe more*. No other two-vowel hook opens a sentence: *next*, *by the way*, *on the contrary* → a linker. `al …` adds a separate point next to the last one; `ael …` gives an instance of it; `aol …` goes further. Inside a clause, *such as* = `am`.

```md
<!-- generated:grammar-rows -->
rows: 7 (src/grammar/discourse-hooks.ts)
form oe = (no English) | no job | no inventory row
form ua = (no English) | no job | no inventory row
form uo = (no English) | no job | no inventory row
form ue = (no English) | no job | no inventory row
form ao = (no English) | no job | no inventory row
form ae = (no English) | no job | no inventory row
form aol = in fact, what's more | job goFurther | set closed.discourseHook
form aom = in fact, and maybe more | job goFurtherOpen | set closed.discourseHook
form ael = for example | job instance | set closed.discourseHook
form aem = for example, among others | job instanceOpen | set closed.discourseHook
form aon = (no English) | no job | no inventory row
form aen = (no English) | no job | no inventory row
row hookDiscourseStack | placement | allowed | rejects hookDiscourseStack
  slot: root oe ; root ua ; root uo ; root ue ; root ao -r ; root ae -r
  accept: aol zalazun vezuvel.
  reject: oel zalazun vezuvel.
row hook.aol | word | allowed
  slot: root aol {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job:goFurther
  solve: takes edge:hook | no rule of its own
  accept: aol zalazun vezuvel.
row hook.aom | word | allowed
  slot: root aom {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job:goFurtherOpen
  solve: takes edge:hook | no rule of its own
  accept: aom zalazun vezuvel.
row hook.ael | word | allowed
  slot: root ael {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job:instance
  solve: takes edge:hook | no rule of its own
  accept: ael zalazun vowurol.
row hook.aem | word | allowed
  slot: root aem {closed.discourseHook}
  reach: none
  reads: link | edge edge:hook | job:instanceOpen
  solve: takes edge:hook | no rule of its own
  accept: aem zalazun vowurol.
row hook.aon | word | open
  slot: root aon
  reads: link | edge edge:hook
  accept: aon zalazun vezuvel.
row hook.aen | word | open
  slot: root aen
  reads: link | edge edge:hook
  accept: aen zalazun vezuvel.
<!-- /generated -->
```

**In the summary, not in the block** (stays hand-written):

- the vowel cues (`ao` ≈ add, ranked upward; `ae` ≈ add one sample)
- only with no `/b/` right after the hook (a hook plus `/b/` is another construction; no field holds it)
- near miss: *next*, *by the way*, *on the contrary* are linkers
- usage: `al` adds a separate point, `ael` gives an instance of it, `aol` goes further
- near miss: inside a clause, *such as* is `am`

**In the block, not in the summary:**

- the job ids (`goFurther`, `goFurtherOpen`, `instance`, `instanceOpen`)
- the rejected roots by name (`oe ua uo ue` on any ending, `ao` / `ae` on `-r`) and the rejection `hookDiscourseStack`
- `aon` and `aen` are rows with status `open`: accepted with no job, against the summary's *no other two-vowel hook* (p3-rows.md R2 difference 2)
- the solver writes no rule of its own for these hooks

### discourse-hooks.md#discourse-placements

> a discourse hook keeps its spellings and vowel meanings in four placements: `HOOK BODY` before a default-statement body (implied `yal`; the Beginner placement); `HOOK yal BODY` or `yal HOOK BODY` next to a written turn marker, after any vocatives and interjections (`yazozon al zalazun vowurol.`; `yal al …` = `al yal …`); `… JOIN HOOK BODY` on a later clause, right after a clause `/x/` join and before that clause's body (`A xam al B` = A and additionally B); `HOOK LINKER BODY` before an `/x/` linker, applying to the linker and the rest of the sentence together (`al xahom …` = Additionally, therefore …). One connective enough → plain `al …` or plain `xahom …`. A sentence opening can take a second discourse hook after the first (`er al zalazun vowurol.` = Anyway, additionally, Alazun walks). A hook later in the body, after a turn marker, is an in-clause hook. Packaging a list = prefixed joins (`zal` / `zam` / `val`).

```md
<!-- generated:grammar-rows -->
rows: 2 (src/grammar/discourse-hooks.ts)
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
  template: [sentence] call:y* polar:{closed.polar}? detail:w* hook:{closed.discourseHook}* act:y{0,2} detailAfterAct:w* hookAfterAct:{closed.discourseHook}* body:…*
  reads: link | edge edge:hook | job from the word's row
  prefer: slot hook
  same-as: HOOK yal BODY = yal HOOK BODY
  accept: al zalazun vowurol.
row sentence.hookUnit.Hook | placement | allowed
  slot: {closed.discourseHook}
  template: [clause] join:x hook:{closed.discourseHook} body:…*
  reads: link | edge hookJob:discourse | job from the word's row
  predicate: hookJob (kept as code)
  accept: zazozon vowurol xam al zalazun vezuvel.
<!-- /generated -->
```

**In the summary, not in the block** (stays hand-written):

- a hook before a default-statement body implies `yal` (no `prefer.implied` on the row)
- the linker placement `HOOK LINKER BODY`, the hook applying to the linker and the rest together (no row)
- when unsure: one connective is enough, plain `al …` or plain `xahom …`
- a hook later in the body, after a turn marker, is an in-clause hook
- near miss: packaging a list is a prefixed join (`zal` / `zam` / `val`)

**In the block, not in the summary:**

- the whole left-edge template: calls, one polar word, `/w/` details and up to two act words, in the realizer's order
- which job a hook after a join gets stays code (`hookJob`)
- the reading parts: `edge:hook` at the front, `hookJob:discourse` after a join
- the realizer's preferred slot: the hook position before the act word

### same-role-words.md#before-and-after (rows resting on another page)

```md
<!-- generated:grammar-rows -->
rows: 1 (src/grammar/discourse-hooks.ts)
rests on: same-role-words.md#before-and-after
row sameRoleSides | partner | allowed | rejects sameRoleSides
  partner: before * [required, adjacent]
  accept: zazozon abam zahelan vowurol.
  reject: abam zahelan zazozon vowurol.
<!-- /generated -->
```

**In the block, not in the summary:**

- `sameRoleSides`: a same-role word needs a phrase right before it, so it cannot follow a hook at the front

## holder.md

### holder.md#naming-a-holder

> holder = whose view the sentence gives: their name joined onto a channel or MAY after that word's own last letter (the seam: `-l` / `-m` / `-r`): `theyom` + `azozon` → `theyomazozon`. `zalazun theyomazozon vudurul.` = I gather Azozon thinks Alazun left, vs no holder `zalazun theyom vudurul.` (your own claim). The only way to name a holder, so a report of someone's view always says how you know it. Other hosts: `zalazun thebamazozon vudurul.` (I hear), `zalazun thomamazozon vudurul.` (maybe). Holder ≠ source: `zalazun thebam blazozon vudurul.` = according to Azozon, the claim stays yours. The seam letter keeps its meaning: evidence strength on a channel (`theyolazozon` strong clues, `thebarazozon` rumor; `-m` when unsure of the strength), follow-up ending on MAY (`thomarazozon`); the name keeps its `-n`, never a seam. A holder carries forward like a channel until a new frame; on MAY the holder carries, the MAY covers only its own sentence. Holder word ending: `-n` a name; `-r` someone already named (`zazozon vowurol. zalazun theyomazozor vudurul.`); `-x` after the ending = the person and their associates (`theyomazozonx`); `-lx` on a kind of person = some people of that kind (`theyomeyelx`); unnamed holder = the kind of person (`theyomeyel` someone). No tag in the seam. The topic pronoun (`theyomalen`) and the generic pronoun (`theyomeyen`, no `-x`) can be the holder.

```md
<!-- generated:grammar-rows -->
rows: 4 (src/grammar/holder.ts)
form evidential = (no English: a parser set member) | no job | set parser.HOLDER_HOST_KINDS
form may = (no English: a parser set member) | no job | set parser.HOLDER_HOST_KINDS
form notional = (no English: a parser set member) | no job | set parser.HOLDER_HOST_KINDS
family holder | seat body | order covers | forms xFamily:holder/clause
  covers: view (premises wrapped)
  composes with: force, polarity, hinge, binder, occasion, say
  carries: carriedFrame
  in a short reply: dropped
  asks: changes what a question asks
  boundary: holder
row word.xFamily.holder | word | allowed
  slot: th {parser.HOLDER_HOST_KINDS} -l|m|r +x
  reads: frame:holder | family holder | reach clause | key xFamily:holder
  compare: byRoot
  prefer: slot afterRoles | implied when absent: carried
  predicate: orderPair (kept as code)
  solve: takes xFamily:holder, carry:holder | holds(view(H, T)) :- on(Id).
  accept: zalazun theyomazozon vudurul.
  reject: theyomeyenx zalazun vudurul.
row holderSeamW | word | allowed | rejects holderSeamW
  slot: th {parser.HOLDER_HOST_KINDS} -l|m|r
  predicate: isHolderSeamW (kept as code)
  accept: zalazun theyomeyel vudurul.
  reject: zalazun theyomwar vudurul.
pair stance.channel over holder: data-driven
<!-- /generated -->
```

**In the summary, not in the block** (stays hand-written):

- the contrast with no holder (your own claim); the rows' `differ` pairs are not rendered
- the seam is the only way to name a holder, so a report of a view always says how you know it
- the host forms (`theyom`, `thebam`, `thomam`): the slot names host kinds (`evidential may notional`), not forms
- near miss: holder ≠ source (`thebam blazozon`: according to Azozon, the claim stays yours)
- the seam letter keeps its meaning: evidence strength on a channel, follow-up ending on MAY; `-m` when unsure of the strength
- the name keeps its `-n`, never a seam
- on MAY the holder carries, and the MAY covers only its own sentence
- the holder word's endings: `-n` a name, `-r` someone already named, `-x` with associates, `-lx` some people of a kind, an unnamed kind
- no tag in the seam
- the topic pronoun and the generic pronoun (no `-x`) can be the holder

**In the block, not in the summary:**

- the family's seat, order and wrap (`view`, premises wrapped)
- the families it composes with (`force polarity hinge binder occasion say`)
- a holder is dropped in a short reply
- a holder changes what a question asks
- the matcher compares a holder by root
- the realizer's slot (after the roles) and that a carried holder is not written again
- the solver rule `holds(view(H, T)) :- on(Id).`
- the order of a holder over its host stays code (`orderPair`)
- a `w`-initial name in the seam is rejected (`holderSeamW`, kept as code `isHolderSeamW`)
- a channel as the seam word is data beside the view (`via`), not a term
- NOTIONAL is a host kind, against *only the seven channels and MAY* (p3-rows.md R3 difference 1)

### holder.md#holder-plans-and-motives

> someone else's plan = a holder + PLAN: `zazozon thagom vowurol.` (I plan for Azozon to walk) vs `zazozon thebamazozon thagom vowurol.` (I hear Azozon plans to walk); the seam word says how you know what they plan; the holder and the one who acts can differ (`zazozon theyomalazun thagom vowurol.`). The seam word keeps its `/b/` source like any channel; a schedule = a plan known from a record, not a forecast, the record in `/b/`: `zazozon thebalazozon blagorol thagom vezuyol.` Aim: `thovam` alone = your aim (`zazozon vowurol thovam blarl zazozon vehohel.`); with a holder in the clause it is the holder's, wherever the hinge sits: `zazozon thebamazozon vowurol thovam blarl zazozon vehohel.` Motive word alone = what the act serves for you, not why the actor does it (`zazozon vezuyol thawethom.`); with a holder, the holder's motive, before or after the seam word: `zazozon vezuyol thawethom theyomazozon.`

```md
<!-- generated:grammar-rows -->
rows: 1 (src/grammar/holder.ts)
pair holder over intention: no solver row
<!-- /generated -->
```

**In the summary, not in the block** (stays hand-written):

- someone else's plan is a holder plus PLAN; the seam word says how you know what they plan
- the holder and the one who acts can differ
- the seam word keeps its `/b/` source; a schedule is a plan known from a record, the record in `/b/`
- aim: `thovam` alone is your aim; with a holder in the clause it is the holder's, wherever the hinge sits
- motive: the motive word alone is what the act serves for you, not why the actor does it
- with a holder, the motive is the holder's, before or after the seam word
- the contrast `thagom` alone (your plan for someone) against a holder with `thagom`

**In the block, not in the summary:**

- the solver has no row for a holder over an intention

### holder.md#what-the-holder-covers

> the seam word is yours wherever it sits: it says how you know the holder's view (inferred, heard, guessed), with no claim that the holder is right and none about your own view. The rest of the clause, before or after the seam word, is the holder's: the event (you do not assert it); MAY, CAUSE hinges (`zahelan thebamazozon vozumul thahum blarl zalazun vabuvul.`), *so that*, PLAN, prescription (`zahelan vozuyel thobathel blwuzor theyomazozon.`); sake and feeling words with their endings; a `/ɡ/` sake's *my* reading (`zanal guwatham theyomazozon.`); another channel = how the holder knows (`zalazun theyomazozon thugem vudurul.`); a standalone stance join such as `thul` (`zazozon vowurol thul thevumazozon.`; your own *no judgment* → a sentence of its own, no holder); the grounds after another channel's `blarl` (the holder's, not asserted by you: `zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.`). Grounds after `blarl` on the seam word itself = yours, and you assert them (`zalazun vabuvul theyomazozon blarl zahelan vozumul.`). MAY joined to the name = your guess (`zalazun thomamazozon vudurul.`) vs MAY as its own word under the holder = the holder's guess (`zalazun theyomazozon thomam vudurul.`). Exception: a holder right before `thezem` gives the holder only the hinge's expectation; the event and the obstacle stay your claim (`zazozon vowurol theyomalazun thezem blerulal.`). Interlocutors as holder = a view you claim you both share, on any host (`zayan theyomayan thagom vowurol.`); on MEMORY, a sweeping *never* / *always* covers only the times you both remember (`zawan vebal hal thevumayan.`). Stay yours: pronouns (`uwen`), speech moves, speaker attitudes (`theguyom`). You are never the holder. Someone else's hope = the holder with WANT (want-and-decide.md#whose-intention), never `theguyom`. The holder's view is their view now. A channel with a holder still takes its own `/b/`: with `blral` the event is later, the view is now (`zalazun thebamazozon blral vudurul.` = I hear Azozon expects Alazun to leave). One holder per clause: it covers the clause and any dependent sentence inside it, except grounds on the seam word (yours); a new `/x/` sentence is yours again unless it has its own seam word; a dependent with its own seam word switches holder for that sentence only. Only the seven channels and MAY take a holder; their own words → a cite. Near misses: upset *for* someone = your feeling about their stake (`thunathulam blazozon.`); *on behalf of* = proxy `hanem`; a `/b/` on permission or consent = who granted or agreed openly; a dictionary compound = a listed word.

```md
<!-- generated:grammar-rows -->
rows: 12 (src/grammar/holder.ts)
form evidential = (no English: a parser set member) | no job | set parser.HOLDER_HOST_KINDS
form may = (no English: a parser set member) | no job | set parser.HOLDER_HOST_KINDS
form notional = (no English: a parser set member) | no job | set parser.HOLDER_HOST_KINDS
row holderSeamSpeaker | word | allowed | rejects holderSeamSpeaker
  slot: th {parser.HOLDER_HOST_KINDS} -l|m|r +x
  accept: zalazun theyomazozonx vudurul.
  reject: zalazun theyomuwen vudurul.
pair stance.may over holder: { holds(view(H, T)) } :- on(Id). holds(may(view(H, T))) :- on(Id).
pair holder over stance.may: holds(view(H, may(T))) :- on(Id).
pair holder over stance.channel: no solver row
pair holder over sake: no solver row
pair attitude over holder: no solver row
pair holder over mirative: no solver row
pair holder over contrary: no solver row
pair holder over ability: no solver row
pair holder over phase: no solver row
pair holder over residue: no solver row
pair holder over holder: no solver row
<!-- /generated -->
```

**In the summary, not in the block** (stays hand-written):

- the seam word is yours wherever it sits: how you know the holder's view
- no claim that the holder is right, and none about your own view
- the rest of the clause, before or after the seam word, is the holder's; you do not assert the event
- under the holder: MAY and CAUSE hinges, *so that*, PLAN, prescription
- sake and feeling words with their endings give the holder's stake and feeling (the pair row says only *no solver row*)
- a `/ɡ/` sake's *my* reading is the holder's
- another channel is how the holder knows
- a standalone stance join such as `thul` is the holder's; your own *no judgment* is a sentence of its own
- grounds after another channel's `blarl` are the holder's, not asserted by you
- grounds after `blarl` on the seam word itself are yours, and you assert them
- exception: a holder right before `thezem` gives the holder only the hinge's expectation
- interlocutors as holder: a view you claim you both share
- on MEMORY, a sweeping *never* / *always* covers only the times you both remember
- pronouns, speech moves and speaker attitudes stay yours
- someone else's hope is the holder with WANT, never `theguyom`
- the holder's view is their view now; a channel's `/b/` (`blral`) still times the event
- one holder per clause, covering dependent sentences; a new `/x/` sentence is yours again; a dependent with its own seam word switches holder (the engine accepts two seam words: p3-rows.md R3 difference 2)
- only the seven channels and MAY take a holder; for their own words, a cite
- near miss: upset *for* someone is your feeling about their stake
- near miss: *on behalf of* is proxy `hanem`
- near miss: a `/b/` on permission or consent is who granted or agreed openly
- near miss: a dictionary compound is a listed word

**In the block, not in the summary:**

- the solver rules for MAY over and under the holder (`{ holds(view(H, T)) }` and `holds(may(view(H, T)))`; `holds(view(H, may(T)))`)
- the pairs with no solver row: a channel, sake, attitude, mirative, contrary, ability, phase, residue, a second holder
- the rejection id for the speaker as holder (`holderSeamSpeaker`)

### notional.md#follow-up-endings-notional (rows resting on another page)

```md
<!-- generated:grammar-rows -->
rows: 1 (src/grammar/holder.ts)
rests on: notional.md#follow-up-endings-notional
pair holder over notional: no solver row
<!-- /generated -->
```

**In the block, not in the summary:**

- the solver has no row for a holder over NOTIONAL

## Counts

- Headings with a block: 7 on the pages (join-relations.md 1, discourse-hooks.md 3, holder.md 3), plus 2 blocks for rows resting on other pages.
- Facts in summaries, not in blocks: 68.
- Facts in blocks, not in summaries: 37.
