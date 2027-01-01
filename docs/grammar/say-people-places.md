<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: a recipe table has an Ageben column of code-span forms and an English or Reading column, italic English, for the design search's long recipes (scripts/lib/design-search/gaps.ts)
- tables: a recipe row has its English in italics and its Ageben in code spans, for the English helper's prompt (src/english-helper/load.ts)
Inbound links: npm run page-refs -- say-people-places.md
-->

# People and places

Recipes for English *about* and *as for*, *whose*, *different from*, official titles, and pointing back across roles. Every form here is taught on a grammar page; each recipe links what it needs.

## Talking about someone {#someone}

### About and as for (`hehugom`) {#as-for}
<!-- Agent summary: `hehugom` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} X right after it. After a verb of saying, knowing or making = *about X*, what the act is about (`zazozon vezuyol hehugom blalazun.`). With any other verb = *as for X*; the rest keeps its free order (`hehugom blazozon zalazun dogozel vayebel.`). A thing about X: `gehugom` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} right after the noun, an of relation (`zazozon danal gehugom blalazun vayebel.` = sees a book about Alazun). Covers one sentence; the talk's topic from here on is `xazozon`. -->

**Needs:** [Adverbs](/clause#adverbs-h) · [Extra nouns](/clause#extra-nouns) · [Of relations](/of-relations#of-relations)

English *about X*, *regarding X* and *as for X* say what a sentence concerns, even when X is not its subject or object. In Ageben, write **`hehugom`** *about* in `/h/` and put X in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it (cue: same root as `ehugol` *hash*: a hashtag marks what a post is about). How the pair reads depends on the verb. With a verb of saying, knowing or making, it is what the act is about, so after *talk* `hehugom blalazun` is *about Alazun*:

> `zazozon vezuyol hehugom blalazun.`
>
> z-Azozon | v-tell | [h-about | bl-Alazun]
>
> "Azozon talks about Alazun."

With any other verb, the same two words read as *as for*, and the rest of the sentence keeps its free order:

> `hehugom blazozon zalazun dogozel vayebel.`
>
> [h-about | bl-Azozon] | z-Alazun | d-cat | v-see
>
> "As for Azozon, Alazun sees a cat."

A thing can be about X too, as in *a book about Alazun*. For that, put the same root on `/ɡ/` right after the noun: **`gehugom`** + a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, one of the [of relations](/of-relations#of-relations).

> `zazozon danal gehugom blalazun vayebel.`
>
> z-Azozon | [d-book | [g-about | bl-Alazun]] | v-see
>
> "Azozon sees a book about Alazun."

**Compare with:** `hehugom` covers this one sentence and doesn't change the topic of the talk. English *now, about Azozon* sets the [topic](/topic#topic) from here on (`xazozon`).

### Which noun, with resume and kinds
<a id="which-noun-intermediate"></a>
<!-- Agent summary: *who / that / which* → two sentences: name the noun, then resume it with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zagayul vehohel. zazozon vezuyol bagayur.`). Place, tool or *of* relation on the noun → extra-noun hook or hosted `/ɡ/` + `/b/`. One-place role → role compound on `/ɡ/`, non-resume ending (`zazozon dagayul gwuzehohel vayebel.` = a guard who sits); reach `u`{data-form=form.vowelSeries.close} = no claim about how often, reach `o`{data-form=form.vowelSeries.back} = practiced role (`gwozeduyol`); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on the compound = this instance, not the occupation. Noun mid-act → plain event root on `/ɡ/` (`gowurol`). *Whose* → `om` + the resumed person in the second sentence (`zagayul vehohel. zodozel om blagayur veruvol.`); `gegunum` when the point is legal ownership. *Who* that picks out which one → the above; *who* that only adds information → aside `g(…)` right after the noun (`zazozon g(zazozor vowurol) vozuyel.`). `gehohel` = chair / position, not sitting. -->

**Needs:** [Which person or thing](/dependents#which-noun) · [Resume](/pronouns#resume-r) · [Role compounds](/roles#role-compounds) · [Asides](/spans#asides-th)

English *who*, *that* and *which* pick out a noun with a clause inside the sentence. Ageben uses two sentences, as at Beginner. Name the noun in the first, then point back at it in the second with [resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/pronouns#resume-r), so the second sentence says more about that same noun.

> `zagayul vehohel. zazozon vezuyol bagayur.`
>
> z-guard | v-sit . z-Azozon | v-tell | b-←guard
>
> "A guard sits. Azozon talks to that guard."

> `zazozon dodozel vayebel al blabahal. zodozer veruvol.`
>
> z-Azozon | d-dog | v-see | [in | bl-bank] . z-←dog | v-run
>
> "Azozon sees a dog in a bank. The dog runs."

Some English clauses on a noun don't need the second sentence. A place, a tool or an *of* relation on the noun is still an extra-noun [hook](/hooks#extra-noun) or a hosted `/ɡ/` + `/b/` pair (*the guard [in](/hooks#extra-noun) a bank*, *a book written [with a hammer](/hooks#extra-noun)*). A one-place role (*a guard who sits*, *a place where someone sleeps*) is a [role compound](/roles#role-compounds) on `/ɡ/` with a non-resume ending:

> `zazozon dagayul gwuzehohel vayebel.`
>
> z-Azozon | [d-guard | g-episode-agent-sit] | v-see
>
> "Azozon sees a guard who sits."

The reach vowel in `gwuzehohel` is `u`{data-form=form.vowelSeries.close}, which makes no claim about how often the guard sits. Use reach `o`{data-form=form.vowelSeries.back} for a practiced role (*a teacher*), the same pattern as *is a teacher*: `gwozeduyol`. Resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on the compound is *this instance* (*the one teaching*), not the occupation. A noun in the middle of an act (*a fighting guard*) takes neither vowel: it is the plain event root on `/ɡ/` ([in progress](/predication#in-progress)), as `gowurol` is in *Azozon is walking*.

For English *whose*, use the [whose hook **`om`**](/social-ties#genitive), which says a thing is in someone's use. Name the person in the first sentence, then resume that person after `om` in the second. Use **`gegunum`** instead when the point is that the guard legally owns it.

> `zagayul vehohel. zodozel om blagayur veruvol.`
>
> z-guard | v-sit . [z-dog | [used-by | bl-←guard]] | v-run
>
> "A guard sits. The guard's dog runs."

English can say this in one sentence: *The guard whose dog runs sits.*

With `gegunum`, the owner goes in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it:

> `zagayul vehohel. zodozel gegunum blagayur veruvol.`
>
> z-guard | v-sit . [z-dog | [g-ownership | bl-←guard]] | v-run
>
> "A guard sits. The dog that guard owns runs."

English uses the same *who* clause for two jobs. When it picks out *which* one (*the guard who sits*, not the other guard), use the two-sentence pattern or a role compound, as above. When it only adds extra information about someone already known (*Azozon, who walks, sings*), put that information in a noun [aside](/spans#asides-th) **`g(…)`** right after the noun.

> `zazozon g(zazozor vowurol) vozuyel.`
>
> [z-Azozon | g-ASIDE[z-←Azozon | v-walk]] | v-sing
>
> "Azozon, who walks, sings."

**Compare with:** ordinary `gehohel` is *chair* / *position* as a property, not *sitting*: the root's everyday sense is a chair, not an event, so it has no [in-progress](/predication#in-progress) reading. For *sitting*, use the role word `gwuzehohel`. [Restrictors](/restrictors) say when a *claim* counts (*never*, *only when it rains*), not which noun. Two hosted `/ɡ/` + `/b/` pairs on the *same* first noun still need another sentence ([complex chaining](/longer-chains#complex-chaining)).

### Stacked owners (*Azozon's dog's bone*) {#stacked-owners}
<!-- Agent summary: Stacked possessives → one `om`, every owner a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, closed by the route join `baol`. Nearest owner first: the first `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word uses the host, each later `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps the one before it (`zobol om blodozel blazozon baol` = Azozon's dog's bone). Set join in the same slot (`om blodozel blazozon bal`) = both use the bone directly. -->

**Needs:** [Whose (`om`)](/social-ties#genitive) · [Route `ao`{data-form=parser.JOIN_SERIES.inOrder}](/rank-joins#route-ao)

When English stacks possessives, keep one **`om`** and list every owner as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, then close the list with the route join **`baol`**. Put the *nearest* owner first. The first `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word uses the host (the noun right before `om`), and each later `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps the one before it, so here the dog uses the bone and Azozon keeps the dog:

> `zobol om blodozel blazozon baol`
>
> [z-bone | [used-by | [bl-dog | bl-Azozon | b-in-order]]]
>
> "Azozon's dog's bone"

**Compare with:** a set join in the same slot (`om blodozel blazozon bal`) says both use the bone directly. Only the route says *the dog's bone, and Azozon's dog*.

### *The day when …* {#day-when}
<!-- Agent summary: *the day when* / *the place where* → two sentences: name the time or place, then point back at it. A time: resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in `/h/`, the role that names an occasion = *on that day* (`zalazun dazurom vayebel. zazozon vowurol hazuror.` = Alazun sees the day when Azozon walks). A place: resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in `/b/` after the hook that says where = *in that house* (`zalazun dohahal vayebel. zazozon vezuvel al blohahar.` = Alazun sees the house where Azozon sleeps); a place never goes on `/h/`. -->

**Needs:** [Adverbs](/clause#adverbs-h) · [Resume](/pronouns#resume-r) · [Extra noun](/hooks#extra-noun) · [When?](/fill-ask-jobs#when)

English *the day when …* and *the place where …* take two sentences in Ageben. Name the time or place in the first. For a time, point back at it with resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in `/h/`, the role that names an occasion, so `hazuror` here is *on that day*:

> `zalazun dazurom vayebel. zazozon vowurol hazuror.`
>
> z-Alazun | d-day | v-see . z-Azozon | v-walk | h-←day
>
> "Alazun sees the day when Azozon walks."

A place never goes on `/h/`. Point back at it in `/b/`, after the hook that says where, so `al blohahar` is *in that house*:

> `zalazun dohahal vayebel. zazozon vezuvel al blohahar.`
>
> z-Alazun | d-house | v-see . z-Azozon | v-sleep | [in | bl-←house]
>
> "Alazun sees the house where Azozon sleeps."

### Different from {#different}
<!-- Agent summary: *unlike* / *different from* → likeness `gewem` + model in `/b/`, closed by the negating join `gul`: the match to the model is denied (`zazozon gewem blalazun gul.`). Without `gul`, `gewem blalazun` = similar to Alazun. -->

**Needs:** [Likeness](/relations#likeness) · [Negation `u`{data-form=parser.JOIN_SERIES.not}](/joins#negation-u)

English *unlike* and *different from* deny a likeness. Start with [likeness](/relations#likeness) **`gewem`** and the model in `/b/`: by itself, `gewem blalazun` is *similar to Alazun*. Then close it with a negating join **`gul`**, and the match to the model is denied:

> `zazozon gewem blalazun gul.`
>
> z-Azozon | [[g-like | bl-Alazun] | g-not]
>
> "Azozon is different from Alazun."

### *What someone did* {#free-relative-what}
<!-- Agent summary: *what* naming the thing an event happened to → state the event, then point back at its undergoer: role compound with reach `u`{data-form=form.vowelSeries.close}, part `d`{data-form=form.roleLetter.object}, the verb's stem, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zazozon varuyol. zalazun dwudaruyor vayebel.` = Alazun sees what Azozon writes). Keep the two verbs different: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} points at the latest matching event. `dar` = something new and unnamed, not the thing from an event already said. -->

**Needs:** [The undergoer (`d`{data-form=form.roleLetter.object})](/roles#the-undergoer-d) · [This instance (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume})](/roles#this-instance-r)

English *what* in *Alazun sees what Azozon writes* names the thing an event happened to, with no noun for it. State that event first. Then point back at its undergoer with a role compound: reach `u`{data-form=form.vowelSeries.close}, part `d`{data-form=form.roleLetter.object}, the verb's stem and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, so `dwudaruyor` is *the thing written*.

> `zazozon varuyol. zalazun dwudaruyor vayebel.`
>
> z-Azozon | v-write . z-Alazun | d-←episode-patient-write | v-see
>
> "Alazun sees what Azozon writes."

Keep the two verbs different, because `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} points at the latest matching event: `zalazun vayebel dwudayeber` would point at Alazun's own seeing.

**Compare with:** `dar` is *something* (a new, unnamed thing), not the thing from an event already said.

### *Someone's act* (*Azozon's walk*) {#someones-act}
<!-- Agent summary: *'s* on an act → not `om` (things in someone's use). Say the act as a sentence, then resume its verb root with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zazozon vowurol. zalazun dowuror vayebel.` = Alazun sees Azozon's walk). Act denied with `vul` → the resume points at the act as denied, the not-doing (`zazozon dalazun vevum vul. zevur gubedem.`). A thing that only comes from B → origin `gaham` + `/b/` (`zalazun dadowel gaham bladoralx vebal.` = hears the sound of the drums). -->

**Needs:** [Which person or thing](/dependents#which-noun) · [Resume](/pronouns#resume-r) · [Of relations](/of-relations#of-relations) · [Negation](/joins#negation-u)

English *'s* on an act (*Azozon's walk*, *the monkey's tricks*) names who did it. The whose hook `om` is for things in someone's use, and an act isn't one, so it doesn't fit here. Say the act as its own sentence first, then resume its verb root with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in the next sentence, which reads as *that walk*:

> `zazozon vowurol. zalazun dowuror vayebel.`
>
> z-Azozon | v-walk . z-Alazun | d-←walk | v-see
>
> "Alazun sees Azozon's walk."

When the act was denied (`vul`), the resume points at the act *as denied*: the not-doing. That is how English *the forgetting* or *the failure to call* comes back after *did not remember* or *did not call*.

> `zazozon dalazun vevum vul. zevur gubedem.`
>
> z-Azozon | d-Alazun | [v-memory | v-not] . z-←memory | g-mishap
>
> "Azozon didn't remember Alazun. The forgetting was a mishap."

When the thing only comes *from* the other noun (*the sound of the drums*), use origin **`gaham`** + `/b/` instead.

> `zalazun dadowel gaham bladoralx vebal.`
>
> z-Alazun | [d-audio | [g-origin | bl-drum-x]] | v-hear
>
> "Alazun hears the sound of the drums."

### Named handles {#named-handles}
<!-- Agent summary: Long official title → handle = one published root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, used like any proper name, first mention included (`zanan vezuyol.`); the default. Long title = hyphenated name, full legal / ceremonial name (`zanaxalazun`). Initials = each title root's first consonant as a letter code (`z@_nl`). Resume: whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zanar`). A mention is the word, not the office; a foreign code is a letter code when Ageben has all its letters (`z_v16`), else an opaque span. -->

**Needs:** [Proper name `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}](/proper-names#proper-name--n) · [Multipart names](/proper-names#multipart-names) · [Initials](/initials#initials)

A long official title (a bureau, an act, a titled group) may have a **handle**: one published root plus `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. Use the handle like any proper name, on first mention too:

> `zanan vezuyol.`
>
> z-Anan | v-tell
>
> "Anan announces." (Anan is an office, named here for the first time)

The same office has two more names. The long title is a hyphenated name (`ROOT x ROOT` … + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}), for the full legal or ceremonial name. The initials take each title root's first consonant as a letter code, so `zanaxalazun` gives `z@_nl`. Use the handle by default.

| Ageben | Use | English |
|--------|-----|---------|
| `zanan` | handle: one root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | default talk, including first mention |
| `zanaxalazun` | long title: hyphenated name (`ROOT x ROOT` … + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}) | full legal / ceremonial name of the same office |
| `z@_nl` | initials: each title root's first consonant, as a letter code | short name of the same office, like *FBI* |

> `zanaxalazun`
>
> z-Ana-x-Alazun
>
> "Book-Courage" (the office's full title)

Resume the handle like any name: its whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zanar`).

**Compare with:** a [mention](/spans-as-words#mention) is the *word* (`glegol z[ana]` = *the word “ana”*). A foreign code whose letters all have Ageben letters is a native [letter code](/number-markers#letter-codes) (`z_v16` *F-16*); one with a letter Ageben lacks stays an opaque span (<code>z@&lt;FBI&gt;</code>).

### An English name as Ageben {#english-name}
<!-- Agent summary: Place with a published root → that root as a name (`zalazun dazabanan vayebel.` = Alazun sees Japan). A person's English name → a published root picked as a name, a respelling that follows the English sound (lexicon respell), or an opaque span that keeps the letters. A learner's name in the examples is a published root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, not a respelling. -->

**Needs:** [Named `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}](/word-endings#named-n-beginner) · [Countries](/proper-names#countries-traditions) · [Opaque](/spans#loans) · [Respell](lexicon.md#respell)

A place like *Japan* already has a published root, so write `azabanan`. A person's name like *Sam* can go three ways: a published root you pick as a name, a respelling that follows the English sound, or a span that keeps the original letters.

> `zalazun dazabanan vayebel.`
>
> z-Alazun | d-Azabanan | v-see
>
> "Alazun sees Japan."

To keep *Sam* as English spelling, write the span. To see the Ageben sound-spelling, type the name in the [lexicon](lexicon.md#respell).

> <code>z@&lt;Sam&gt; vowurol.</code>
>
> z-NAME.OPAQUE["Sam"] | v-walk
>
> "Sam walks."

**Compare with:** a learner’s name in the examples is a published root plus `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, chosen on [word endings](/word-endings#named-n-beginner), not a respelling of their English name.

### Who does it: *student*, *singer*, *manager* {#agent-nouns}
<!-- Agent summary: Person named by what they do → person letter + `w`{data-form=form.wordMark.roleMarker} + reach + part + event root + ending. Reach `o`{data-form=form.vowelSeries.back} = practiced role (`zwozozuyel` a singer; on `/ɡ/` `gwozozuyel` = is one); reach `u`{data-form=form.vowelSeries.close} = one event is enough (`zwuzozuyel` someone who sings; `zwuzevuyol` winner). Part `z`{data-form=form.roleLetter.subject} doer; `d`{data-form=form.roleLetter.object} the one acted on (`zwudunal` candidate, `zwudenemul` victim); `b`{data-form=form.roleLetter.extraNoun} the extra `/b/` party (`zwobaralomuyal` employer, `zwubehal` customer). The stem takes the root's verb sense, even when the root as a plain noun names a thing (`zayebel` an eye → `zwuzayebel` someone who sees); one stem often covers several English jobs. Plural `-x`{data-form=form.pluralMark.plural} (`zwuzebalx`). Job noun goes in the stem (`zwozodozexowurol` a dog walker). *As a teacher* = `hwozeduyol`; `hwuozeduyol` = not as a teacher; *like a teacher* = likeness (`hewem blwozeduyol`). *Boss* → tie form (`zalazun gegobom blazozon`). -->

**Needs:** [Role compounds (the doer)](/roles#role-compounds) · [One time or a practice](/roles#one-time-or-a-practice) · [Saying someone is a teacher](/roles#saying-someone-is-a-teacher) · [Acting as](/role-parts#acting-as)

English names a person by what they usually do (*a singer*, *a manager*). Ageben builds that noun from the event root: a person or thing letter, `w`{data-form=form.wordMark.roleMarker}, the practiced-role reach `o`{data-form=form.vowelSeries.back}, the doer `z`{data-form=form.roleLetter.subject}, the root, then the ending ([one time or a practice](/roles#one-time-or-a-practice)). So `zwozozuyel` is *a singer*, from `ozuyel` *sing*, and on `/ɡ/` (`gwozozuyel`) it says someone is one. With reach `u`{data-form=form.vowelSeries.close}, one act is enough: `zwuzozuyel` is only *someone who sings*.

> `zwozeluyol varuyol.`
>
> z-role-agent-learn | v-write
>
> "A student writes."

The stem takes the root's verb sense, even when the same root as a plain noun names a thing: `zayebel` is *an eye*, but `zwuzayebel` is *someone who sees*. One stem often covers several English jobs.

| Ageben | English | Same root as |
|--------|---------|--------------|
| `zwozeluyol` | *student* / *pupil* | `eluyol` *learn* |
| `zwozeduyol` | *teacher* / *professor* / *coach* | `eduyol` *teach* |
| `zwozuruyol` | *researcher* | `uruyol` *research* |
| `zwozanalayebel` | *reader* | `analayebel` *read* |
| `zwozugavalanewel` | *driver* | `ugavalanewel` *drive* |
| `zwozehorolezuyol` | *poet* | `ehorolezuyol` *poetry* |
| `zwozaralabolel` | *investor* | `aralabolel` *investment* |
| `zwozaralomuyal` | *employee* | `aralomuyal` *employment* |
| `zwobaralomuyal` | *employer* (the one the work is done for) | `aralomuyal` *employment* |
| `zwuzayal` | *participant* | `ayal` *handshake* |
| `zwozegobol` | *leader* / *chairman* / *president* | `egobol` *crown* |
| `zwozurol` | *director* | `urol` *compass* |
| `zwozuduyol` | *manager* / *executive* / *operator* | `uduyol` *administrate* |
| `zwozolowol` | *adviser* / *consultant* | `olowol` *lantern* |
| `zwuzunal` | *voter* | `unal` *ballot* |
| `zwozuhuyol` | *critic* | `uhuyol` *judge* |
| `zwozomuyal` | *maker* / *producer* / *manufacturer* | `omuyal` *manufacture* |
| `zwozunonal` | *reporter* / *journalist* | `unonal` *newspaper* |
| `zwuzugel` | *witness* / *reference* (one who vouches) | `ugel` *attest* |
| `zwozaruyol` | *writer* | `aruyol` *write* |
| `zwozeburol` | *analyst* | `eburol` *bar-chart* |
| `zwozaguyel` | *designer* | `aguyel` *craft* |
| `zwozoguyol` | *engineer* | `oguyol` *construct* |
| `zwozebebul` | *doctor* | `ebebul` *pill* |
| `zwozozuyel` | *singer* | `ozuyel` *sing* |
| `zwozehorol` | *musician* | `ehorol` *sheet-music* |
| `zwozeyul` | *actor* | `eyul` *theater* |
| `zwuzelahal` | *player* | `elahal` *playground* |
| `zwozozuval` | *athlete* | `ozuval` *sport* |
| `zwuzowunal` | *competitor* | `owunal` *water-polo* |
| `zwuzevuyol` | *winner* | `evuyol` *victory* |
| `zwozagobol` | *supporter* / *sponsor* | `agobol` *crutch* |
| `zwozolamal` | *lover* | `olamal` *love* |
| `zwozebodal` | *servant* / *server* / *assistant* | `ebodal` *plate* |
| `zwozuzubal` | *worker* | `uzubal` *sweat* |
| `zwozehal` | *dealer* | `ehal` *currency-exchange* |
| `zwuzemahol` | *immigrant* | `emahol` *immigration* |
| `zwuzebal` | *audience* (those who hear) | `ebal` *ear* |
| `zwozogayul` | *terrorist* | `ogayul` *ogre* |
| `zwuzahavam` | *tourist* | `ahaval` *ship* |
| `zwozohaham` | *neighbor* (add `em bluwen` for *near me*) | `ohahal` *house* |
| `zwozebayol` | *officer* (police) | `ebayol` *police* |
| `zwozogahom` | *official* / *minister* | `ogahom` *institution* |
| `zwozahalogahol` | *politician* | `ahalogahol` *government* |
| `zwozenal` | *secretary* (keeps the ledger) | `enal` *ledger* |
| `zwozubewom` | *artist* | `ubewom` *artistry* |
| `zwuzegunum` | *owner* | `egunum` *ownership* |
| `zwozonol` | *historian* | `onol` *scroll* |
| `zwozogowam` | *consumer* | `ogowam` *consumption* |
| `zwuzebaval` | *passenger* / *rider* (of a bus) | `ebaval` *bus* |
| `zwozuzubalx` | *staff* / *personnel* (workers as a set) | `uzubal` *sweat* |
| `zwudunal` | *candidate* (the one voted for) | `unal` *ballot* |
| `zwubehal` | *customer* / *purchaser* (the other party of a trade) | `ehal` *currency-exchange* |
| `zwubabulom` | *host* (the other party of a hospitality tie) | `abulom` *hospitality* |

The three letters after the first letter sort the table. Most rows have `woz`{data-form=form.wordMark.roleMarker+form.vowelSeries.back+form.roleLetter.subject}, the practiced doer. A smaller group has `wuz`{data-form=form.wordMark.roleMarker+form.vowelSeries.close+form.roleLetter.subject}, the doer in one event: *participant*, *voter*, *witness*, *player*, *competitor*, *winner*, *immigrant*, *audience*, *tourist*, *owner* and *passenger*. Those name a part in one event, so reach `u`{data-form=form.vowelSeries.close} is enough.

The other four rows name someone who isn't the doer. Part `b`{data-form=form.roleLetter.extraNoun} is the extra `/b/` party: *employer*, *customer* and *host*. Part `d`{data-form=form.roleLetter.object} is the one acted on: `zwudunal` is *a candidate* (the one voted for), and `zwudenemul` is *a victim* (the one harmed). A plural audience or staff takes plural `-x`{data-form=form.pluralMark.plural} (`zwuzebalx`).

A noun that specifies the job goes in the stem: `zwozodozexowurol` is *a dog walker*. The noun's part in the job is as open as in English.

English *as a teacher, I …* puts the practiced-role compound on `/h/`: `hwozeduyol` is *as a teacher* ([acting as](/role-parts#acting-as)). `hwuozeduyol` is *not as a teacher*, speaking off duty.

**Compare with:** *like a teacher* is [likeness](/relations#likeness) (`hewem blwozeduyol`).

*Shareholder* is *owner* of a part: `zwuzegunum gobom blohahal` (owner of a part of the house). *Colleague* is a worker tied to you: `zwozuzubal gohuyam bluwen`. *Relative* is a person who is part of the family: `zeyel gobom bluvayal`.

**Compare with:** for *boss* or *chief*, the tie form names whom they lead: `zalazun gegobom blazozon` is *Alazun is Azozon's boss* ([social relations](/social-ties#social-relations)).

### Kin words {#kin-words}
<!-- Agent summary: Kin word = `zawayol` woman / `zamayol` man / `zeyel` person + one kin number + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} person whose relative it is, right after the number (`zawayol growubayadol blazozon` = Azozon's aunt). No digit = the closest of that generation: `growudol` grandparent, `growubal` parent, `growamol` sibling, `growabal` child, `growadol` grandchild; digit 2 = the next ones out: `growubayadol` aunt / uncle, `growamoyadol` cousin, `growabayadol` niece / nephew; digit 3 = one further (`growamoyagel` second cousin). After a name → no *person* word (`zalazun growamol blazozon`). Birth order → ordinary rank right before the kin number (`zohoyol grodol growabal blazozon` 2nd child, `gruobal` youngest, `grobal` eldest). `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} → step-parent (`zeyel growubam blazozon`). In-law → through the spouse (`zawayol growubal blovobuyel gohuyam blazozon`). `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → what you call them: `zrowuban` Mom / Dad, `yrowuban` the call, `zalazun growubayadon` Aunt / Uncle Alazun. -->

**Needs:** [Kin](/generations#kin-generations) · [Adjectives `/ɡ/`](/clause#adjectives-ɡ) · [Counts](/numbers#counts)

English *sister*, *aunt* and *grandmother* each say two things at once: that the relative is a woman, and what her place in the family is. Ageben says them one at a time. Start with `zawayol` *woman*, `zamayol` *man* or `zeyel` *person*, then add the kin number for the place in the family. The person whose relative it is follows the number in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. One number covers each place, so *aunt* and *uncle* differ only in the first word.

> `zawayol growubayadol blazozon`
>
> z-woman | [g-#2e-1.spelled | bl-Azozon]
>
> "Azozon's aunt"

| English | Ageben |
|---------|--------|
| *mom* / *mother* | `zawayol growubal blazozon` |
| *dad* / *father* | `zamayol growubal blazozon` |
| *parents* | `zeyelx growubal blazozon` |
| *sister* | `zawayol growamol blazozon` |
| *brother* | `zamayol growamol blazozon` |
| *sibling* | `zeyel growamol blazozon` |
| *son* | `zamayol growabal blazozon` |
| *daughter* | `zawayol growabal blazozon` |
| *grandmother* | `zawayol growudol blazozon` |
| *grandfather* | `zamayol growudol blazozon` |
| *grandchildren* | `zeyelx growadol blazozon` |
| *aunt* | `zawayol growubayadol blazozon` |
| *uncle* | `zamayol growubayadol blazozon` |
| *cousin* | `zeyel growamoyadol blazozon` |
| *second cousin* | `zeyel growamoyagel blazozon` |
| *niece* | `zawayol growabayadol blazozon` |
| *nephew* | `zamayol growabayadol blazozon` |
| *step-parent* | `zeyel growubam blazozon` |
| *mother-in-law* (the mother of a spouse) | `zawayol growubal blovobuyel gohuyam blazozon` |
| *eldest* (*Alazun, Azozon's eldest sibling*) | `zalazun grobal growamol blazozon` |
| *eldest child* | `zohoyol grobal growabal blazozon` |
| *youngest child* | `zohoyol gruobal growabal blazozon` |
| *little sister* / *younger sister* (*Azozon's sister is younger*) | `zawayol growamol blazozon zazozon zuol guburom.` |
| *only child* (Azozon has no siblings) | `zeyel growamol blazozon vuzuvem vul.` |
| *twins* | `zerolx` |
| *2nd child* (birth order) | `zohoyol grodol growabal blazozon` |
| *Mom* / *Dad* (the name you call a parent by) | `zrowuban` |
| *generation* | the kin number itself: `growubal` parents, `growamol` siblings, `growabal` children |

A kin number with no digit names the closest relatives of its generation, such as a parent or a sibling. With the digit 2 it names the next ones out: the parent's sibling in `growubayadol`, the first cousin in `growamoyadol`, the sibling's child in `growabayadol`. The digit 3 goes one step further out, so `growamoyagel` is a second cousin. When you have the relative's name, it takes the place of the word for *person*: `zalazun growamol blazozon` is *Alazun, Azozon's sibling*.

Birth order is an ordinary rank, said right before the kin number, and it counts only the relatives that number names. So `grodol growabal` is the second among someone's children, `grobal` in the same place is the eldest, and `gruobal` is the youngest.

With `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the number is for someone who has that place in the family without strictly being that relative. `zeyel growubam blazozon` is a step-parent or a foster parent, and `zawayol growubam blazozon` is a stepmother. An in-law is a relative of the spouse, so the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after the number is `blovobuyel` *spouse*, and `gohuyam` with its own `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word says whose spouse that is.

> `zalazun growubal blovobuyel gohuyam blazozon.`
>
> z-Alazun | [g-#-e-1 | [bl-spouse | [g-partnership | bl-Azozon]]]
>
> "Alazun is the parent of Azozon's spouse."

With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the number is the name you call a relative by. `zrowuban` is both *Mom* and *Dad*, so use `zawayol growubal` or `zamayol growubal` when it matters which one you mean. To call out to a parent, say `yrowuban`. After a name, the number is a title, and `growubayadon` is both *Aunt* and *Uncle*.

> `zrowuban vowurol.`
>
> z-#-e-1.named | v-walk
>
> "Mom walks." / "Dad walks."

> `zalazun growubayadon vowurol.`
>
> [z-Alazun | g-#2e-1.named.spelled] | v-walk
>
> "Aunt Alazun walks." / "Uncle Alazun walks."

### Young, male and female animals {#young-animals}
<!-- Agent summary: Young or sexed animal → the animal's root + adjective: `gohoyol` young, `geboyol` newborn, `guvugel` female, `gemugel` male (`zodozel gohoyol` puppy, `zohazol guvugel` mare). Adjectives stack (`zazozon duhozal gohoyol guvugel vayebel.` = sees a female lamb). Use the animal's own root where one exists: `zehezol` chick, `zurozol` rooster, `zubezolabezul` caterpillar. -->

**Needs:** [Adjectives `/ɡ/`](/clause#adjectives-ɡ)

English *puppy*, *kitten*, *mare* and *ewe* each name an animal together with its age or sex. Ageben says the animal's root, then an adjective: **`gohoyol`** *young* (the child root), **`geboyol`** *newborn* (the baby root), **`guvugel`** *female*, **`gemugel`** *male*.

> `zodozel gohoyol vowurol.`
>
> [z-dog | g-child] | v-walk
>
> "A puppy walks."

Adjectives stack, so a female lamb is sheep, young, female.

> `zazozon duhozal gohoyol guvugel vayebel.`
>
> z-Azozon | [d-sheep | g-child | g-female] | v-see
>
> "Azozon sees a female lamb."

| English | Ageben |
|---------|--------|
| *puppy* | `zodozel gohoyol` |
| *kitten* | `zogozel gohoyol` |
| *lamb* | `zuhozal gohoyol` |
| *foal* | `zohazol gohoyol` |
| *duckling* | `zadozal gohoyol` |
| *newborn calf* | `zugazal geboyol` |
| *mare* | `zohazol guvugel` |
| *stallion* | `zohazol gemugel` |
| *ewe* | `zuhozal guvugel` |
| *lioness* | `zalazul guvugel` |
| *hen* | `zahozal guvugel` |

Some young and some males already have a root of their own. Use it: `zehezol` *chick* and `zurozol` *rooster*. A young animal that looks like a different creature has its own dictionary word too, such as `zubezolabezul` *caterpillar*.

### Buying and selling {#buy-sell}
<!-- Agent summary: *buy* / *sell* = one trading verb `veham`; `heham` names what is given in return; what changes hands in `/d/`, what it is swapped for in `/b/`. Money in `/d/` → buy (`zazozon daral heham blanal veham.`); goods in `/d/` → sell (`zazozon danal heham blaral veham.`). *Sale*, *purchase*, *trade* → say the sentence, then point back to it. -->

**Needs:** [Exchange](/relations#exchange)

English *buy* and *sell* are two views of one swap. Ageben has one trading verb, `veham`, and **`heham`** names what is given in return. Put what changes hands in `/d/` and what it is swapped for in `/b/`. Money in `/d/` and the goods in `/b/` is *buy*; the goods in `/d/` and money in `/b/` is *sell*.

| English | Ageben | Reading |
|---------|--------|---------|
| *buy* / *purchase* | `zazozon daral heham blanal veham.` | trades money for a book |
| *sell* | `zazozon danal heham blaral veham.` | trades a book for money |

> `zazozon daral heham blanal veham.`
>
> z-Azozon | d-money | [h-in-exchange-for | bl-book] | v-convertibility
>
> "Azozon buys a book."

> `zazozon danal heham blaral veham.`
>
> z-Azozon | d-book | [h-in-exchange-for | bl-money] | v-convertibility
>
> "Azozon sells a book."

*Sale*, *purchase* and *trade* name the same swap as a noun. Say it as the sentence, then [point back](/pronouns#resume-r) to it.

### Give, get, lend, earn, owe {#give-get}
<!-- Agent summary: One giving verb `vewal`: the thing in `/d/`, the one who gets it in plain `/b/` after the verb; *give* and *get* are the same sentence (`zazozon danal vewal balazun.`). Parties: `zwuzewal` giver, `zwubewal` recipient, `zwubewar` this recipient of the latest giving. *Lend* / *borrow* → same on `vageral`; `zwubageral` borrower. *Distribute* → joined recipients (`zazozon danal vewal balazun bahelan bal.`). Not a handing-over, each its own recipe: *earn* → act + `heham` + money: work when no act is named (`zazozon varalomuyal heham blaral.`), else the act's own verb (`zazozon varuyol heham blaral.`). *Owe* → `garam` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} (`zazozon garam blalazun.`). *Get* as go after → hook `ol` (`zazozon vowurol ol blanal.`). *Contribute to* (a share in the cause) → `thahur blarl`. `ol` = meant to reach B; `om` = already in B's use. -->

**Needs:** [The extra `/b/` party (`b`{data-form=form.roleLetter.extraNoun})](/roles#the-extra-b-party-b) · [Extra noun (`ol`, `om`)](/hooks#extra-noun) · [Exchange](/relations#exchange) · [Coordinated lists](/list-structure#respectively) · [Fault](/fault#fault)

English *give*, *get*, *receive*, *provide*, *lend* and *borrow* are several views of one handing-over. Ageben has one giving verb, `vewal` (*present*), and the view comes from where you put the people. The thing goes in `/d/`, and the one who gets it goes in plain `/b/` after the verb ([recipient](/clause#extra-nouns)). That one sentence is both *give* and *get*.

To name the parties from the verb itself, use the [role compounds](/roles#role-compounds): **`zwuzewal`** is the giver (*supplier*, *provider*) and **`zwubewal`** is the recipient (*receiver*). `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zwubewar`) is *this* recipient of the latest giving. *Lend* and *borrow* work the same way on `vageral` (*credit*, with the *lend* sense): the borrower is the recipient.

| English | Ageben | Reading |
|---------|--------|---------|
| *give* / *provide* / *contribute* / *submit* / *hand in* | `zazozon danal vewal balazun.` | the book goes to Alazun |
| *get* / *receive* / *acquire* (a thing handed over) | the same sentence | the receiver is the `/b/` |
| *giver* / *supplier* / *provider* | `zwuzewal` | doer of the giving |
| *receiver* | `zwubewal` | the one given to |
| *lend* / *borrow* | `zazozon danal vageral balazun.` | the book is lent to Alazun |
| *borrower* | `zwubageral` | the one lent to |
| *distribute* | `zazozon danal vewal balazun bahelan bal.` | the book goes to each of them |
| *earn* (money, for work) | `zazozon varalomuyal heham blaral.` | works in exchange for money |
| *earn* (by an act you name) | `zazozon varuyol heham blaral.` | writes in exchange for money |
| *owe* | `zazozon garam blalazun.` | in debt to Alazun |
| *get* (go after something) | `zazozon vowurol ol blanal.` | walk for the book |
| *contribute money* | `zazozon daral vewal ol bluvayal.` | give money for a family's sake |
| *contribute to* (be part of the cause) | `zazozon vudurul thahur blarl zalazun vezuyol.` | Alazun's speaking is part of why Azozon left |

*Earn*, *owe* and *get* as *go after something* aren't a handing-over, and each takes its own recipe. *Earn* is an act done in exchange for money, with `heham`. When you don't name the act, it is work, `varalomuyal`.

*Owe* is the debt relation `garam` with the other person in `/b/`. *Get* as *go after something* is an act with the hook `ol` on the thing. *Contribute money* is the giving verb again, with `ol` on the one whose sake it is for.

*Contribute to* as *be part of the cause* isn't a giving at all: it is the *because* hinge with the share ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, `thahur` ([fault](/fault#fault)).

> `zazozon danal vewal balazun.`
>
> z-Azozon | d-book | v-give | b-Alazun
>
> "Azozon gives Alazun a book." / "Alazun gets a book from Azozon."

> `zazozon varalomuyal heham blaral.`
>
> z-Azozon | v-employment | [h-in-exchange-for | bl-money]
>
> "Azozon earns money."

> `zazozon varuyol heham blaral.`
>
> z-Azozon | v-write | [h-in-exchange-for | bl-money]
>
> "Azozon earns money by writing."

> `zazozon garam blalazun.`
>
> z-Azozon | [g-debt | bl-Alazun]
>
> "Azozon owes Alazun."

> `zazozon danal vewal balazun bahelan bal.`
>
> z-Azozon | d-book | v-give | [b-Alazun | b-Ahelan | b-and]
>
> "Azozon gives a book to Alazun and Ahelan."

**Compare with:** *buy* and *sell* are the [swap](#buy-sell). *For* as a *get meant to reach someone* is the hook `ol`, and `om` says it has already reached them and is in their use.

### Join, belong, comprise, replace, represent, prefer, involve, agree {#relating-verbs}
<!-- Agent summary: English verb that says how two things stand to each other → hosted relation word or hook + the other thing in `/b/`, or a list verb when someone acts on a thing; keep the ordinary verb for the activity. `han` come along (`zazozon vowurol han blalazun.`); `vaen` admit into a set; `om` belong to; `gulom` made of; `gobom` part of; `gewem` match; `hanem` act for; `am` involve; `aol` use a tool. `von` prefer one thing (`zazozon danal von.`); `vol` over two verbs = would rather (`zazozon vowurol veruvol vol.`). *Replace* = the swap with `heham`; *enable* = `thewom` + the one who makes it happen; *agree* = `vanumol`, + `vul` for disagree. *Or rather* = revision hook `ol`; legal ownership = `gegunum`. -->

**Needs:** [Rank joins](/rank-joins#rank-joins) · [List verbs](/list-verbs#list-verbs) · [Join-relations](/join-relations#join-relations) · [Of relations](/of-relations#of-relations) · [Whose](/social-ties#genitive) · [Exchange](/relations#exchange) · [Proxy](/relations#proxy) · [Likeness](/relations#likeness)

Many English verbs (*join*, *belong*, *consist*, *replace*, *represent*, *prefer*) say how two things *stand to each other* more than what anyone does. Ageben says it with a relation word or a hook, with the other thing in `/b/`, or with a list verb when someone really acts on a thing. Pick the relation, and keep the ordinary verb for the activity.

| English | Ageben | Reading |
|---------|--------|---------|
| *join* / *associate with* (come along) | `zazozon vowurol han blalazun.` | walks in company with Alazun |
| *join* / *admit* (take into a set) | `zazozon dugedam vaen.` | admits the object; more may follow |
| *belong to* | `zanal om blalazun` | in Alazun's use |
| *consist of* / *made of* | `zohahal gulom blulol.` | material |
| *comprise* / *constitute* / *is part of* | `zohowel gobom blohahal.` | a piece of the whole |
| *match* / *correspond to* / *fit* (alike) | `zohahal gewem blodozel.` | like (likeness) |
| *replace* / *substitute* | `zazozon danal heham blohowel veham.` | swaps one for the other |
| *represent* (act for) | `zazozon hanem blalazun vezuyol.` | tells on behalf of Alazun |
| *prefer* | `zazozon danal von.` | ranks the object first |
| *would rather X than Y* / *prefer doing X to Y* | `zazozon vowurol veruvol vol.` | walking outranks running |
| *lack* / *miss* (a need) | `zazozon vebem.` | needs |
| *fill* / *complete* | `zazozon danal vuhuram.` | makes complete |
| *recognize* / *acknowledge* | `zazozon dalazun vowuyam.` | acknowledges Alazun |
| *distinguish* / *classify* | `zazozon dalazun valenem.` | sorts Alazun by kind |
| *cope* / *survive* | `zazozon vagezum.` | is resilient |
| *enable* | `zalazun vowuroxal thewom blazozon.` | Alazun can walk, Azozon makes that happen |
| *assist* / *help* (as a servant) | `zazozon dalazun vebodal.` | serves Alazun |
| *consult* | `zazozon dalazun vezuyolalobal.` | talks with the expert |
| *shoot* | `zazozon vagevul.` | uses the gun root |
| *involve* / *include* (among others) | `zazozon vowurol am blalazun.` | walks, Alazun among those involved |
| *apply* / *use* (a tool) | `zazozon vowurol aol blohowel.` | walks using the hammer |
| *agree* / *agree with* | `zazozon dalazun vanumol.` | nods to Alazun |
| *disagree* / *disagree with* | `zazozon dalazun vanumol vul.` | does not nod to Alazun |

Three shapes cover most of the table. A relation word or a hook with the other thing in `/b/` does *join* as *come along* (`han`), *belong to* (`om`), *consist of* (`gulom`), *comprise* (`gobom`), *match* (`gewem`), *represent* (`hanem`), *involve* (`am`) and *apply* (`aol`). A [list verb](/list-verbs#list-verbs) does *join* as *admit* (`vaen`) and *prefer* (`von`), and a rank join over two verbs does *would rather* (`vol`). An ordinary verb, alone or with the other thing in `/d/`, does *lack*, *fill*, *recognize*, *distinguish*, *cope*, *assist*, *consult*, *shoot*, *agree* and *disagree* (with `vul`). That leaves *replace*, which is the [swap](#buy-sell) with `heham`, and *enable*, which adds `thewom` and the one who makes it happen.

> `zazozon vowurol han blalazun.`
>
> z-Azozon | v-walk | [h-including | bl-Alazun]
>
> "Azozon walks with Alazun."

*Prefer* with one thing ranks it first, and *would rather* lists two acts so that the first outranks the second:

> `zazozon danal von.`
>
> z-Azozon | d-book | v-prioritizes
>
> "Azozon prefers the book."

> `zazozon vowurol veruvol vol.`
>
> z-Azozon | [v-walk | v-run | v-rank/more]
>
> "Azozon would rather walk than run."

**Compare with:** *or rather* (correcting what you just said) is the revision hook [`ol`](/hooks#rather-ol), not a preference. *Belong to* as legal ownership is `gegunum` ([whose](/social-ties#genitive)). *Represent* as *stand for* a symbol is not proxy, and has no recipe here.

### Piece, species, gender, patient, function, size, way {#thing-nouns}
<!-- Agent summary: Part → relation to its whole (`zohowel gobom blohahal.`). Kind → classification root `zalenem`; the species itself `zuan gedozel`. Role → role compound on the verb (`zwudahemul` patient). Manner → adverb on `/h/` (`zazozon vowurol hadurom.` = walks in a hasty way). Category with open members → open join (`zuvugem zemugem zam` gender). Lack → the opposite + `gul` (`zuzuvel gul` absence). Also `zual` everybody, `zamayam` friendship, `ael` opening the sentence = for example. -->

**Needs:** [Of relations](/of-relations#of-relations) · [Role compounds](/roles#role-compounds) · [Universals](/universals-domains#universals-domains-generics) · [Joins](/joins) · [Adjectives](/clause#adjectives-ɡ) · [Equatives](/comparatives#equatives) · [Adverbs](/clause#adverbs-h) · [Stacked discourse hooks](/discourse-hooks#stacked-discourse)

English makes nouns for a part, a kind, a role, and a manner. Ageben has no separate noun for most of them. A part is a relation to its whole, a kind is the classification root, a role is a role compound on the verb, and a manner is an adverb. Pick the job and write that.

| English | Ageben | Reading |
|---------|--------|---------|
| *piece* / *fragment* / *feature* | `zohowel gobom blohahal.` | a part of the whole |
| *cluster* / *bunch* | the kind with `-x`{data-form=form.pluralMark.plural}: `zodozelx` | a set here ([group words](say-amounts.md#group-words)) |
| *species* / *kind* (the category) | `zalenem` | classification |
| *the dodo* / *the wolf* (the species itself) | `zuan gedozel` | [the kind itself](/universals-domains#kind-reference) |
| *gender* / *sex* (the category) | `zuvugem zemugem zam` | the open pair female, male |
| *sex* (the act) | `zelemam` | sexuality |
| *patient* (being treated) | `zwudahemul` | the one who undergoes healing |
| *scene* (where it happens) | `zazozon vowurol el blohahal. zalazun vehohel er.` | the place already named: *there* |
| *function* (purpose) | `zanal guwathom.` | the book's purpose is competence |
| *size* (how big) | `zanal zohowel zoel gelazem.` | same size as the hammer |
| *way* / *method* / *style* / *mode* | the manner adverb on `/h/` | `zazozon vowurol hadurom.` |
| *instance* / *for example* | `ael …` opens the sentence | one case of what you said |
| *everybody* | `zual` | every member |
| *absence* | `zuzuvel gul` | not present |
| *poverty* | `zazozon gamumam gul.` | not wealthy |
| *weakness* | `zazozon gabobem gul.` | not strong |
| *friendship* | `zamayam` | companionship |
| *event* / *incident* / *occurrence* | `zagowem` | something that happens |

> `zuvugem zemugem zam`
>
> [z-feminine | z-masculine | z-and.open]
>
> "gender" (the feminine, the masculine, and any others)

> `zazozon vowurol hadurom.`
>
> z-Azozon | v-walk | h-haste
>
> "Azozon walks in a hasty way."

Three rows name a lack by denying its opposite with `gul`: *absence* is *not present*, *poverty* is *not wealthy* and *weakness* is *not strong*.

**Compare with:** *piece of* as a fragment of a text is the same part relation with the text in `/b/`. A story character is an ordinary person noun (`zeyel`), not this.

### Case, deal, figure, board and other several-sense nouns {#sense-nouns}
<!-- Agent summary: English noun with several jobs → decide the job, then write that job's word; a job that is a whole clause (*in that case*, *a deal*) is a clause. Lookup table by English sense; the parenthesis or the Reading column names each row's job, e.g. *case*: `thohem blarl` if / `zuhuyolobeval` lawsuit / `zubogal` container; *object*: `zar` thing / `zoval` goal / `/d/`; *board*: `zuhunal` committee / `zulol` plank; *offer*: `zazozon daral vewal heham blanal.`; *reduce*: `zazozon danal v-3.` by an amount / `zazozon danal vagowul.` cut down. -->

**Needs:** [Dependent clauses](/dependents#dependent-clauses) · [Exchange](/relations#exchange) · [Between](/locative-relations#locative-relations) · [Number as verb](/number-roles#number-as-verb-by-marker) · [Role pointers](/pronouns#role-pointers) · [Consent](/permission-consent#consent) · [Joins](/joins) · [Role letters](/clause#role-letters)

An English noun like *case* or *board* covers several jobs, and Ageben has a different word for each. Decide which job you mean first, then write that word. Where a job is a whole clause (*in that case*, *a deal*), the recipe is a clause, not a noun.

| English | Ageben | Reading |
|---------|--------|---------|
| *case* (*in that case*) | `thohem blarl` | if |
| *case* (lawsuit) | `zuhuyolobeval` | a problem put before a judge |
| *case* (container) | `zubogal` | a package |
| *deal* / *bargain* (a swap) | `zazozon danal heham blaral veham.` | trades a book for money |
| *deal* (*a great deal*) | `thubom zol gral` | more than the usual amount |
| *bid* / *offer* (a price) | `zazozon daral vewal heham blanal.` | offers money in exchange for the book |
| *contract* (agreement) | `hwudal` on the clause | they signed on: a binding yes |
| *figure out* / *find out* | `zazozon danal vumewel.` | finds the object |
| *figure* (shape) | `zevogal` | a frame |
| *object* (a thing) | `zar` | an unnamed thing |
| *object* (a goal) | `zoval` | a goal |
| *object* (grammatical) | `/d/` | done to ([role letters](/clause#role-letters)) |
| *board* (committee) | `zuhunal` | a team |
| *board* (plank) | `zulol` | wood |
| *series* / *round* (a cycle) | `zarugom` | cycle |
| *operation* (an activity) | `zezobam` | activity |
| *operation* (arithmetic) | `zaborom` | calculation |
| *do* + a noun (*do the dishes*) | `zazozon debodalx vababal.` | the act itself in the verb slot: washes the plates |
| *do something* | `zazozon var.` | an unnamed act |
| *What is Azozon doing?* | `yel var zazozon.` | a [fill-ask](/questions#fill-ask) for the act |
| *application* (use) | hook `aol` + tool | `zazozon vowurol aol blohowel.` |
| *application* (software) | `zubogal` | a package |
| *campaign* | `zazozon vuvuvum herom blozulul.` | struggles during a period |
| *behavior* | `zezobam` | the activity, or a manner adverb |
| *population* | `zeyelx gaham blahal` | people of the country |
| *reference* (point back) | `dwuder` | a role pointer to the last thing done to |
| *principle* | `zonam` | a policy |
| *furniture* | `zehohel zebahel zam` | chair, bed, and maybe more |
| *emotion* / *feeling* (in general) | `zabelohalal` | the water of the heart |
| *emotional* | `gabelohalal` | of the heart's water |
| *verb* | `zezuyolezobal` | the word for an action |
| *noun* | `zezuyolanenel` | the word that names a thing |
| *density* | `zuhazelogoral` | bulk packed into an extent |
| *afternoon* | `zazurolunurul` | the late part of the day |
| *popular* | `golamaluhazel` | loved by the many |
| *user* | `zwuzahebal` | doer with the hand |
| *sentence* (a punishment) / *punishment* / *penalty* | `zebayomenemul` | harm from authority |
| *punish* | `zazozon debayomenemul vewal balazun.` | gives Alazun a penalty ([give](#give-get)) |
| *set* (a group of things) | `zanalx` | books as a group ([group words](say-amounts.md#group-words)) |
| *abortion* | `zubayalogahal` | a pregnancy ended |
| *available* | `gwubewaxal` | can be the recipient of a gift |
| *independent* | `zazozon vowurol thebem blarl zalazun dazozon vagobol thul.` | walks, and does not need Alazun's support to |
| *independent* (of everyone) | `zazozon vowurol thebem blarl dazozon vagobol thul.` | walks, and needs no one's support to |
| *straight* (direct) | `gurom` | direction |
| *straight* / *straight ahead* (keep going the way you face) | `yol vowurol huvuhol.` | walks forward |
| *hang* | `zazozon dalazun vawuloduhol.` | holds Alazun from above |
| *editor* | `zwuzobewoluruyel` | doer of the editing |
| *closely* | `zazozon vayebel huzavom hul.` | looks, not at a distance |
| *briefly* | `zazozon vowurol bazerom gram.` | walks for about five seconds |
| *wherever* | `el blual gohahal` | everywhere houses are |
| *alone* (without company) | `zazozon vowurol huan blur.` | walks without any other |
| *single* (unmarried) | `zazozon guwuram gul.` | not in union |
| *income* / *revenue* | `zaralanonal` | money incoming |
| *definition* / *meaning* | `zezuyolomal` | the meaning |
| *mood* | `zabelohalal` | the heart's water |
| *apply* (put on, as lotion) | `zazozon dazozon volubal.` | tends to self |
| *attribute* / *characterize* | `zazozon dalazun valenem.` | sorts Alazun by kind |
| *various* / *diverse* | `gurulom` | diversity |
| *regular* | `gerugom` | repeating |
| *suffer* | `zazozon vagamum.` | feels anguish |
| *undergo* (treatment, a change) | `dazozon vahemul.` | Azozon is the one healed; the doer stays unnamed |
| *reality* / *fact* | `zunugem` | the fact |
| *real* / *actual* | `gunugem` | factual |
| *variation* / *distinction* | the [different-from](#different) sentence | says how they differ |
| *distinct* / *separate* / *apart* | `gozewum` | separated |
| *distinguish* / *tell apart* | `zazozon dalazun vozewum.` | separates Alazun out |
| *tendency* | `huam` on the verb | usually, as a rule |
| *cent* | `zuderel g-100` | a hundredth of a dollar |
| *middle* / *central* | `zabel gobom blorahol` | the heart of the road |
| *international* | `zohahal gedam blahal blahal bal` | between two countries |
| *dependent on* | `zazozon vowurol thebem thahum blarl zalazun dazozon vagobol.` | walks only because Alazun supports Azozon |
| *favorite* | `zolamalugulol` | the one loved first |
| *count* / *total up* | `zazozon vaborom.` | calculates |
| *total* / *sum* (the amount) | `zeburam` | the addition |
| *qualify* | `zazozon valobam.` | is expert enough |
| *criticize* | `zazozon dalazun vuhuyom.` | judges Alazun |
| *critical* (fault-finding) | `guhuyom` | judging |
| *ride* (a bus) | `zazozon vebaval.` | rides the bus |
| *environment* / *surroundings* | `zohahamogugal` | the world seen as the home around you |
| *efficiency* | `zuvahamuzubal` | output for the effort |
| *holder* (a thing that holds) | `zahebaloyobal` | what holds in the hand |
| *holder* (a person who bears) | `zwuzoyobal` | doer of the bearing |
| *intervention* | `zazozon vavobol hedam blalazun blahelan bal.` | comes between the two |
| *reduce* | `zazozon danal v-3.` | decreases the object by three |
| *reduce* (cut down) | `zazozon danal vagowul.` | cuts it |
| *rough* (approximate) | `gram` | about five |
| *rough* (texture) | `gabedel gul` | not smooth |

Where an English word has several rows, they are next to each other, and the parenthesis or the Reading column says which job each row is for (*case*, *object*, *board*, *operation*, *holder*, *reduce*, *rough*). Most cells in the Ageben column are one of three things: a word to put in your own sentence (`zuhuyolobeval`, `gurom`), a whole sentence to copy with your own people and things (`zazozon danal vumewel.`), or a piece that goes on another word or clause, as the cell says (`huam` on the verb, `hwudal` on the clause).

A *bid* or *offer* is the giving verb with the price in `/d/` and the thing it is for after `heham`:

> `zazozon daral vewal heham blanal.`
>
> z-Azozon | d-money | v-give | [h-in-exchange-for | bl-book]
>
> "Azozon offers money for the book."

*Reduce* depends on the sense. Lowering an amount is a number in the verb slot, as in `zazozon danal v-3.` (decreases the object by three). Cutting something down is the verb `vagowul`:

> `zazozon danal vagowul.`
>
> z-Azozon | d-book | v-axe
>
> "Azozon cuts the book down."

### Contribution, acquisition, murder, comparison and other act nouns {#act-nouns}
<!-- Agent summary: Act noun → by what it names. The act itself: verb stem on a thing letter, no `w`{data-form=form.wordMark.roleMarker}, no part consonant (`zewal` a giving). The thing the act happens to: role compound with part `d`{data-form=form.roleLetter.object} (`zwudewal`). An act already said: resume it with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zalazun danal vewal bazozon. zazozon dewar vayebel.` = sees that giving; `dwudewar` = what it passed on). Wrongness or pattern = the hinge or label on the act, not a different noun (`zalazun vuzobul thahul blarl zazozon vagevul.` murder; `zenumuthal` a tendency; `zwazenumul` liar). *Compare A with B* → `vezem` (`zazozon dalazun vezem bahelan.`); a ranking is the rank join, not `vezem`. -->

**Needs:** [The event itself](/roles#the-event-itself) · [Role compounds](/roles#role-compounds) · [Someone's act](#someones-act) · [Fault](/fault#fault) · [Label reach](/label-seams#reach-vowels) · [Proxy](/relations#proxy) · [Exchange](/relations#exchange)

English turns many acts into nouns (*contribution*, *acquisition*, *murder*, *comparison*). Ageben has no separate noun for them, and what you write depends on what the noun names. For the act itself, put the verb stem on a thing letter with no `w`{data-form=form.wordMark.roleMarker} and no part consonant: `zewal` is *a giving*. For the thing the act happens to, write the role compound with part `d`{data-form=form.roleLetter.object}: `zwudewal`. For an act that was already said as a sentence, resume it with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `dewar`.

A wrongness (*murder*) or a pattern (*tendency*) isn't a different noun. The wrongness is in the hinge, the word that names the link between two sentences, and the pattern is in the label on the act.

| English | Ageben | Reading |
|---------|--------|---------|
| *contribution* / *acquisition* (the act) | `zewal` | a giving, seen as a whole |
| *contribution* (what is given) / *acquisition* (what is got) | `zwudewal` | the thing the giving happens to |
| *that contribution* / *that acquisition* | `dewar` / `dwudewar` | the latest giving, or what it passed on |
| *contribution* (a share in a cause) | `thahur blarl` | one share among several causes |
| *representation* (acting for someone) | `zazozon ganem blalazun` | Azozon, on behalf of Alazun |
| *reaction* / *response* | `zegewom` | the answer to what unlocked it |
| *react to* | `zazozon derulal vegewom.` | answers the rain |
| *murder* (a wrongful killing) | `zalazun vuzobul thahul blarl zazozon vagevul.` | a death, and the fault is Azozon's shooting |
| *comparison* / *contrast* (setting two against each other) | `zezem` | contrast |
| *compare A with B* | `zazozon dalazun vezem bahelan.` | sets Alazun against Ahelan |
| *preference* (the one preferred) | `zolamalugulol` | the one loved first |
| *tendency* (a type across scenes) | `zenumuthal` | misstating as a type: a tendency to say untrue things |
| *liar* (the person) | `zwazenumul` | someone who says untrue things, as a type; whether they knew takes a holder ([lie](say-reasons.md#accusation-words)) |
| *tends to* / *often says untrue things* | `zazozon venumul huam.` | usually misstates |
| *a liar type* | `zazozon venumuthal.` | the type-claim |
| *introduction* (the act) | `zalazun dazozon veluyol thewom blahelan.` | Alazun learns Azozon, Ahelan makes it happen |
| *introduction* (opening of a text) | `zugulol gobom blanal` | the first part of a book |
| *unemployment* | `zazozon garalomuyal gul.` | not in paid production |

> `zalazun danal vewal bazozon. zazozon dewar vayebel.`
>
> z-Alazun | d-book | v-give | b-Azozon . z-Azozon | d-←give | v-see
>
> "Alazun gave Azozon a book. Azozon sees that gift." (the giving, not the book)

With `dwudewar` in place of `dewar`, Azozon would see what the giving passed on, the book.

> `zazozon derulal vegewom.`
>
> z-Azozon | d-rain | v-solution
>
> "Azozon reacts to the rain."

> `zalazun vuzobul thahul blarl zazozon vagevul.`
>
> z-Alazun | v-die | [th-because.fault | bl-that-clause] | z-Azozon | v-gun
>
> "Azozon murdered Alazun." (shot dead; the death is Azozon's fault)

> `zazozon dalazun vezem bahelan.`
>
> z-Azozon | d-Alazun | v-contrast | b-Ahelan
>
> "Azozon compares Alazun with Ahelan."

**Compare with:** a ranking (*Azozon is more challenging than Alazun*) is the [rank join](/comparatives#comparatives), not `vezem`, which only sets two things side by side. *Acquisition* as a company buying another is [buy](#buy-sell). *Preference* as a general taste is a [sake](/for-a-sake#sake-preference); `zolamalugulol` names the one chosen. *Often* / *usually* is a [restrictor](/restrictors) (`huam`, `war`). A type across scenes is [label reach](/label-seams#reach-type) `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open}.

### Fair, keep, public, ride, admit and other leftover senses {#leftover-senses}
<!-- Agent summary: Second or third sense of an English word → look it up first: a published root usually carries it as a synonym; choose the right ending (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract), or a relation word or hook for a second noun (`gaen`, `aol`). Lookup table, e.g. `vegem` keep (`zazozon danal vegem.`); ride a horse or bike = travel + `aol` (`zazozon vahavam aol blohazol.`), a bus trip = `vebaval`; *live* in a place = `vohaham` + a place hook (`zazozon vohaham al blanaham.`); *have* = existence + a relation word (`zohel gobom blohahal vuzuvem.` a part, `zodozel om blazozon vuzuvem.` in use); *old* meaning *former* = `huvum`; `venenom` look for; *work* = `varalomuyal` have a job / `vuzubam` put in effort / `gelahum gul` a device functions; `valayolunuvel` retire; `gulurom` fair; `gogaham` final; `zehohem` side / address; `vuyugom` start; `vezohul` stop. -->

**Needs:** [Word endings](/word-endings#abstract-m) · [Join-relations](/join-relations#join-relations) · [Hooks](/hooks#extra-noun) · [Starting and stopping](say-reasons.md#phase-verbs)

Some English words have a second or third sense that a published root already has as a synonym. Look the sense up first. Most of these need no new word, only the right ending (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the abstract sense, as in *fair* and *last*), or a relation word or hook that brings in a second noun (*public* with `gaen`, *ride* with `aol`).

| English | Ageben | Reading |
|---------|--------|---------|
| *just* / *fair* (even-handed) | `zazozon gulurom.` | fair |
| *last* (final) | `zazozon gogaham.` | final |
| *apply* / *application* (a request) | `zazozon danal vobemom.` | pleads for the object |
| *keep* / *retain* (an object) | `zazozon danal vegem.` | preserves the book |
| *experience* (skill) | `zuwam` | readiness |
| *side* (position, location) | `zehohem` | a position |
| *address* (a location) | `zehohem` | where it is |
| *public* (open to everyone) | `zohahal gaen blual.` | a house open to all |
| *character* (a trait) | `zevebem` | trace |
| *special* (dear to one person) | `zazozon golamam.` | cherished |
| *fit* (healthy) | `zazozon gewedem.` | in health |
| *fit* (suits) | `guwatham` | a met need ([sake words](say-reasons.md#sake-words)) |
| *match* (a contest) | `zenaham` | a contest |
| *ride* (a horse, a bike) | `zazozon vahavam aol blohazol.` | travels using the horse |
| *admit* (acknowledge a fault) | `zazozon doyobal vowuyam.` | acknowledges the harm |
| *directly* (without a go-between) | `gurom` | straight |
| *live* (in a place) | `zazozon vohaham al blanaham.` | has a home there |
| *have* (a part: *the house has a door*) | `zohel gobom blohahal vuzuvem.` | there is a door that is part of the house |
| *have* (a thing in your use) | `zodozel om blazozon vuzuvem.` | there is a dog in Azozon's use |
| *look for* / *search for* | `zazozon degewol venenom.` | searches for the key |
| *leave* (a thing behind) | `zazozon vudurul huan blovewel.` | leaves without the phone |
| *well* (skillfully) | `zazozon vozuyel halobam.` | sings with expertise |
| *well* (for water) | `zowulalohohul` | a hole dug down to water |
| *next door* | `zawahal em blohahal om bluwen` | a shop beside my house |
| *former* / *old boss* / *old job* (no longer so) | `zazozon huvum gegobom blalazun.` | is no longer Alazun's boss |
| *work* (have a job) | `zazozon varalomuyal.` | is in paid production |
| *work* (put in effort) | `zazozon vuzubam.` | makes an effort |
| *work* (a device: it functions) | `zovewel gelahum gul.` | is not broken down |
| *retire* (from working life) | `zazozon valayolunuvel.` | goes into retirement |
| *set off* / *start* | `vuyugom` | [starts](say-reasons.md#phase-verbs) |
| *turn off* / *stop* | `vezohul` | [stops](say-reasons.md#phase-verbs) |

> `zazozon danal vegem.`
>
> z-Azozon | d-book | v-preservation
>
> "Azozon keeps the book."

*Ride* depends on what you ride. On a horse or a bike, you travel using it, with `aol`:

> `zazozon vahavam aol blohazol.`
>
> z-Azozon | v-voyage | [using | bl-horse]
>
> "Azozon rides the horse."

*Have* is existence, with the one who has it after a relation word. For a part, the relation is `gobom` *part of*. For something a person uses, it is `om`:

> `zohel gobom blohahal vuzuvem.`
>
> [z-door | [g-part-of | bl-house]] | v-exist
>
> "The house has a door."

> `zodozel om blazozon vuzuvem.`
>
> [z-dog | [used-by | bl-Azozon]] | v-exist
>
> "Azozon has a dog."

*Former* isn't about age, and neither is *old* in *my old boss*. It says the tie is over, so the sentence takes `huvum` *no longer*.

*Live* in a place is the root for *house* as a verb, in its abstract sense, *home*. Put the place after a hook such as `al` *in* or `em` *near*:

> `zazozon vohaham al blanaham.`
>
> z-Azozon | v-live | [in | bl-town]
>
> "Azozon lives in a town."

*Work* covers three jobs. Having a job is the verb `varalomuyal`, from the word for *employment*. Putting in effort, paid or not, is `vuzubam`. A device that works is one that isn't broken down:

> `zovewel gelahum gul.`
>
> z-phone | [g-breakdown | g-not]
>
> "The phone works."

**Compare with:** *ride* as a bus trip is `vebaval` ([sense nouns](#sense-nouns)). *Special* as *unusual* is a rank above the bar ([bar words](say-amounts.md#bar-words)). *Fair* in *a fair price* is `gulurom`, and *fairly* as *quite* is `wadowem`.

### Other, another, different {#other-different}
<!-- Agent summary: *another* / *the other one* → `zur` (something else) after the kind, same role letter (`zazozon dodozel dur vayebel.` = sees another dog). *Similar to* = `gewem` + `/b/`; *similarly* = `hewem` + `/b/`; plain *like* stays `gewem` / `hewem`; `wuhuram gewem` / `wuhuram hewem` = the match is exact (*exactly like*, *just like*); `gewel` / `hewel` = like that model and nothing else. Denied: `gewem blalazun gul` different, `hewem blalazun hul` differently, `zazozon zalazun zal gewem gul` differ. How much they differ → measured differential. -->

**Needs:** [Unspecified member](/joins#unspecified-member-r-phrase) · [Likeness](/relations#likeness) · [Exactly like](/relations#exactly-like) · [Like the model and nothing else](/relations#like-nothing-else) · [Different from](#different)

English *another dog* and *the other one* name something other than the ones you were already talking about. Put **`zur`** (*something else*) after the kind: `zodozel zur` is *another dog*. Both words carry the same role letter, so in `/d/` they are `dodozel dur`:

> `zazozon dodozel dur vayebel.`
>
> z-Azozon | [d-dog | d-something-else] | v-see
>
> "Azozon sees another dog."

Resemblance is likeness: `gewem` + `/b/` is *similar to*, and `hewem` is *similarly*. Deny it for *different* and *differently*, closing the `gewem` phrase with **`gul`** and the `hewem` phrase with **`hul`**. Plain *like* says only that they resemble, so it stays `hewem` / `gewem`. Put *completely*, `wuhuram`, before either one to say the match is exact, for *exactly like* and *just like*. The `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} forms `hewel` / `gewel` say something else: the model is the only one, as in *like Alazun and no one else*.

| English | Ageben |
|---------|--------|
| *similar* (*similar to Alazun*) | `gewem blalazun` |
| *similarly* (*walks like Alazun*) | `hewem blalazun` |
| *exactly like* / *just like* (*walks exactly like Alazun*) | `wuhuram hewem blalazun`; on a noun, `wuhuram gewem blalazun` |
| *like … and no one else* (*walks like Alazun and no one else*) | `hewel blalazun`; on a noun, `gewel blalazun` |
| *different* (*different from Alazun*) | `gewem blalazun gul` |
| *differently* | `hewem blalazun hul` |
| *differ* (*Azozon and Alazun differ*) | `zazozon zalazun zal gewem gul` |

For *how much* they differ, use a [measured differential](say-amounts.md#measured-differentials).

## Pointing back across roles {#pointing-back}

### *Himself*, *herself*, *themselves* {#reflexive}
<!-- Agent summary: *himself / herself / itself / themself* = the subject's resume (role letter + whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) in `/d/`: `zazozon dazozor vayebel.` = Azozon sees themself; no sex or number in the resume. `-x`{data-form=form.pluralMark.plural} on the subject and the resume = *themselves* (`zodozelx dodozerx vayebel.`); inclusive *we* `zayan` = *ourselves* (`zayan dayar vebal.`). A role pointer with `o`{data-form=form.vowelSeries.back} says the same: `zazozon dwuzor vayebel.` ≠ *each other*: join the people + `hewum` after the verb (`zazozon zalazun zal vayebel hewum.`); a `/d/` resume there = that one person again (`zazozon zalazun zal dazozor vayebel.` = they see Azozon). -->

**Needs:** [Resume](/pronouns#resume-r)

English *himself*, *herself*, *itself* and *themself* say the object is the same one as the subject. A resume is a role letter, the earlier word's whole stem and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and it means that same one again, so put the subject's resume in `/d/`. Ageben does not mark sex or number in the resume, so one form covers all four English words.

> `zazozon dazozor vayebel.`
>
> z-Azozon | d-←Azozon | v-see
>
> "Azozon sees themself."

With plural `-x`{data-form=form.pluralMark.plural} on the subject and the resume it is *themselves*, and with the inclusive *we* (`zayan`) it is *ourselves*:

> `zodozelx dodozerx vayebel.`
>
> z-dog-x | d-←dog-x | v-see
>
> "The dogs see themselves."

> `zayan dayar vebal.`
>
> z-interlocutors | d-←interlocutors | v-hear
>
> "We hear ourselves." (you and I)

A [role pointer](/pronouns#themself) with the vowel `o`{data-form=form.vowelSeries.back} is a second way to say it: `zazozon dwuzor vayebel.` is also *Azozon sees themself*.

**Compare with:** *each other* is a different recipe. For *Azozon and Alazun see each other*, join the people and put `hewum` after the verb ([each other](/collectives#reciprocal)):

> `zazozon zalazun zal vayebel hewum.`
>
> [z-Azozon | z-Alazun | z-and] | v-see | h-reciprocity
>
> "Azozon and Alazun see each other."

A resume in `/d/` doesn't give that meaning. `zazozon zalazun zal dazozor vayebel.` is *Azozon and Alazun see Azozon*, because `dazozor` means Azozon again.

### Cross-role inventory {#cross-role-inventory}
<!-- Agent summary: point back in another role = the antecedent's whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} under the new role letter (`zodozel vowurol. zowuror gelazem.` = that walk is big; same role: `zodozel vowurol. zodozer gelazem.` = the dog is big). A resume reaches a word of another kind only when no word of its own kind has the stem. Six tables by the antecedent's role, rows by the pronoun's role. Patterns: the antecedent's own kind = the same thing again (*he / she / it*, *do so*, *such*, *thus*); `/z/` `/d/` `/b/` after a verb, adjective, `/w/` word or adverb = it as a thing (*that action*, *that quality*, *that degree*, *that time* or *that manner*); `/y/` = a call after a noun, an exclamation about it after the other four; `/x/` = *going back to …*, a return that sets the topic in each of the first five tables (after a noun, that person or thing again; after a verb, adjective, `/w/` word or adverb, it as a thing). -->

**Needs:** [Resume](/pronouns#resume-r) · [Resuming in a different role](/resume-sense#resuming-in-a-different-role)

English points back from one role at a word said in another: *A dog walks. That walk is big.* In Ageben the word pointed back to is the **antecedent**, and the word that points back is the **pronoun**. The pronoun is a resume, the antecedent's whole stem with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. To point back in another role, keep the stem and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and write the new role letter in front.

Compare *The dog is big* with *That walk is big* after the same first sentence. With the noun's stem, `zodozel vowurol. zodozer gelazem.` is *A dog walks. The dog is big.* With the verb's stem, the same `/z/` place holds the walk:

> `zodozel vowurol. zowuror gelazem.`
>
> z-dog | v-walk . z-←walk | g-big
>
> "A dog walks. That walk is big."

A resume takes a word of its own kind with that stem when there is one, and reaches a word of another kind only when there is none ([cross-role recast](/resume-sense#resuming-in-a-different-role)). No noun in the first sentence has the stem `owuro`, so `zowuror` reaches the verb.

Each table below starts from the antecedent's role, and its rows give the pronoun's role. The mechanism is the same `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in every row. Learn the rows by three patterns that run through the tables:

- The row for the antecedent's own kind is the same thing again: *he* / *she* / *it* after a noun, *do so* after a verb, *such* after an adjective, *thus* after an adverb.
- After a verb, an adjective, a `/w/` word or an adverb, the `/z/` `/d/` `/b/` row names it as a thing: *that action*, *that quality*, *that degree*, *that time* or *that manner*.
- The `/y/` row calls the antecedent after a noun (*Hey, Azozon!*), and in those other four tables it's an exclamation about the antecedent (*Azozon did that?!*). The `/x/` row is *going back to …* in each of the first five tables, and in each it sets the [topic](/topic#topic): the noun again, or the doing, quality, degree or manner as a thing.

#### Antecedent was a noun (`/z/`, `/d/`, or `/b/`)
<!-- Agent summary: noun antecedent + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `/z/` `/d/` `/b/` = *he / she / it / they* (`zazozon vemowul. zalazun dazozor vayebel.`); `/v/` = do the same to / with it (`zazozon duzewel vemowul. zalazun vuzewer.`); `/ɡ/` = of that kind, not possession (`zarowel gelazem. zuzewel garower.`); `/w/` = that degree or frame (`zarowel welazem gelazem. zuzewel warower gelazem.`); `/h/` = the occasion it names, *then / on that day* (`zanurul gugowul. zalazun hanurur vemowul.`); a place = hook + `/b/` resume; `/y/` = call it (`zazozon vemowul. yazozor.`); `/x/` = return, sets the topic again (`zazozon vemowul. zalazun vabuvul. xazozor vozumul.`). -->

After a noun, a resume under `/z/`, `/d/` or `/b/` is the ordinary *he*, *she*, *it* or *they*. Under any other letter the same stem still points at that person or thing, in the role the letter names.

| Ageben | Use | English |
|--------|-----|---------|
| `/z/` `/d/` `/b/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | ordinary 3rd-person slot | *he / she / it / they*; *that (one)* (`/b/` still follows the host relation) |
| `/v/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the same action again, now involving that entity | *do the same to / with it* |
| `/ɡ/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | of that entity’s kind (not possession) | *of that kind* |
| `/w/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | degree or frame on a property of that entity | *that* degree / frame |
| `/h/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the occasion that noun names, a time or a case | *then* / *on that day* (a place takes a hook and `/b/`: `al blohahar` *in that house*) |
| `/y/` vocative … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | address that entity | vocative |
| `/x/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | return: sets the [topic](/topic#topic) again | *Going back to subject X* |

Watch the `/ɡ/` row. In the third example below, `garower` after `zarowel` says the mic is of the radio's kind. It doesn't say that the mic belongs to the radio.

Examples:

> `zazozon vemowul. zalazun dazozor vayebel.`
>
> z-Azozon | v-mute . z-Alazun | d-←Azozon | v-see
>
> "Azozon hits mute. Alazun sees Azozon."

> `zazozon duzewel vemowul. zalazun vuzewer.`
>
> z-Azozon | d-studio-mic | v-mute . z-Alazun | v-←studio-mic
>
> "Azozon mutes a studio mic. Alazun does the same to it."

> `zarowel gelazem. zuzewel garower.`
>
> z-radio | g-big . z-studio-mic | g-←radio
>
> "A radio is big. A studio mic is of that kind." (the radio's kind)

> `zarowel welazem gelazem. zuzewel warower gelazem.`
>
> z-radio | [w-very | g-big] . z-studio-mic | [w-←radio | g-big]
>
> "A radio is very big. A studio mic is that big too."

> `zanurul gugowul. zalazun hanurur vemowul.`
>
> z-night | g-quiet . z-Alazun | h-←night | v-mute
>
> "A night is quiet. Alazun hits mute that night."

> `zazozon vemowul. yazozor.`
>
> z-Azozon | v-mute . y-←Azozon
>
> "Azozon hits mute. Hey, Azozon!"

> `zazozon vemowul. zalazun vabuvul. xazozor vozumul.`
>
> z-Azozon | v-mute . z-Alazun | v-punch . x-←Azozon | v-scream
>
> "Azozon hits mute. Alazun throws a punch. Going back to Azozon, Azozon screams."

#### Antecedent was a verb (`/v/`)
<!-- Agent summary: verb antecedent + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `/z/` `/d/` `/b/` = the doing as a noun, *that action / event*, not the doer (`zazozon vemowul. zemowur gelazem.`; the doer = a role compound, `zwuzemowul`); `/v/` = do so (`zazozon vemowul. zalazun vemowur.`); `/ɡ/` = in the middle of that same doing, as the one doing it, *is doing so* (`zodozel vowurol. zazozon gowuror.`); `/w/` = frame on an adjective about that doing (`zazozon vemowul. zarowel wemowur gelazem.`); `/h/` = by doing so (`zazozon varowem. zalazun harower vemowul.`); `/y/` = *they did that?!* (`zazozon vemowul. yemowur.`); `/x/` = return, sets the topic: that doing as a thing (`zazozon vemowul. zalazun vabuvul. xemowur zahelan vozumul.`). -->

After a verb, the stem under `/v/` is *do so*, and under `/z/`, `/d/` or `/b/` it's the doing itself.

| Ageben | Use | English |
|--------|-----|---------|
| `/z/` `/d/` `/b/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the doing as a noun | *that action / event / doing* (not the agent/place/patient/recipient; use [role compounds](/roles#role-compounds)) |
| `/v/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | same action again | *do so* / *do that* |
| `/ɡ/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | in the middle of that same doing, as the one doing it | *is doing so* / *is doing that* |
| `/w/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | frame on an adjective about that doing | that frame |
| `/h/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | manner of acting | *by doing so* / *thereby* / *in that manner of acting* |
| `/y/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | vocative/interjection on that named act | *They did that?!* |
| `/x/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | return: sets the [topic](/topic#topic), that doing as a thing | *Going back to that (doing / event)* |

`zemowur` in the first example below is the muting, not the person who mutes. To name the doer, use a [role compound](/roles#role-compounds), one word that names a participant from an event: `zwuzemowul` is *someone who mutes*.

The `/x/` row works as the noun table's does. After a noun, `xazozor` sets Azozon as the topic again. After a verb, `xemowur` sets the muting as the topic, as `zemowur` makes it a subject.

Examples:

> `zazozon vemowul. zemowur gelazem.`
>
> z-Azozon | v-mute . z-←mute | g-big
>
> "Azozon hits mute. That muting is big."

> `zazozon vemowul. zalazun vemowur.`
>
> z-Azozon | v-mute . z-Alazun | v-←mute
>
> "Azozon hits mute. Alazun does so too."

> `zodozel vowurol. zazozon gowuror.`
>
> z-dog | v-walk . z-Azozon | g-←walk
>
> "A dog walks. Azozon is walking too."

> `zazozon vemowul. zarowel wemowur gelazem.`
>
> z-Azozon | v-mute . z-radio | [w-←mute | g-big]
>
> "Azozon hits mute. A radio is big as far as muting goes."

> `zazozon varowem. zalazun harower vemowul.`
>
> z-Azozon | v-broadcast . z-Alazun | h-←broadcast | v-mute
>
> "Azozon broadcasts. By doing so, Alazun hits mute."

> `zazozon vemowul. yemowur.`
>
> z-Azozon | v-mute . y-←mute
>
> "Azozon hits mute. Azozon did that?!"

> `zazozon vemowul. zalazun vabuvul. xemowur zahelan vozumul.`
>
> z-Azozon | v-mute . z-Alazun | v-punch . x-←mute | z-Ahelan | v-scream
>
> "Azozon hits mute. Alazun throws a punch. Going back to the muting, Ahelan screams."

#### Antecedent was an adjective (`/ɡ/`)
<!-- Agent summary: adjective antecedent + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `/z/` `/d/` `/b/` = the property as a thing, *that quality*, not the one that has it (`zarowel gerulol. zalazun derulor vayebel.`; *the red one* = `zar` + the `/ɡ/` resume, `zarowel gerulol. zar gerulor vozumul.`); `/v/` = be / do that (`zahelan gerulol. zazozon verulor.`); `/ɡ/` = the same property again, *such* (`zarowel gerulol. zuzewel gerulor.`); `/w/` = that degree (`zarowel welazem gerulol. zuzewel werulor gerulol.`); `/h/` = in that way (`zarowel gerulol. zazozon herulor varowem.`); `/y/` = *it was that?!* (`zarowel gerulol. yerulor.`); `/x/` = return, sets the topic: that quality as a thing (`zarowel gerulol. zalazun vabuvul. xerulor zazozon vozumul.`). -->

After an adjective, the stem under `/ɡ/` is the same property again, and under another letter it's that property in the role the letter names.

| Ageben | Use | English |
|--------|-----|---------|
| `/z/` `/d/` `/b/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the property as a thing | *that quality* (*the … one* is `zar`, `dar` or `bar` + the `/ɡ/` resume) |
| `/v/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | act characterized by the property | *be/do that* |
| `/ɡ/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | same property again | *such* / *that* |
| `/w/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | degree of the property | *that* degree |
| `/h/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | manner from the property | *in that way* / *so* |
| `/y/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | named category as a call | *It was that?!* |
| `/x/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | return: sets the [topic](/topic#topic), that quality as a thing | *Going back to that (property / category)* |

The `/z/` `/d/` `/b/` row is the property itself, not the thing that has it. For *the red one*, write `zar` *something* and resume the adjective on `/ɡ/` ([the quiet one](/resume-sense#resuming-in-a-different-role)):

> `zarowel gerulol. zar gerulor vozumul.`
>
> z-radio | g-red . [z-something | g-←red] | v-scream
>
> "A radio is red. The red one screams."

Examples:

> `zarowel gerulol. zalazun derulor vayebel.`
>
> z-radio | g-red . z-Alazun | d-←red | v-see
>
> "A radio is red. Alazun sees that red."

> `zahelan gerulol. zazozon verulor.`
>
> z-Ahelan | g-red . z-Azozon | v-←red
>
> "Ahelan is red. Azozon goes red too."

> `zarowel gerulol. zuzewel gerulor.`
>
> z-radio | g-red . z-studio-mic | g-←red
>
> "A radio is red. A studio mic is red too."

> `zarowel welazem gerulol. zuzewel werulor gerulol.`
>
> z-radio | [w-very | g-red] . z-studio-mic | [w-←red | g-red]
>
> "A radio is very red. A studio mic is just as red."

> `zarowel gerulol. zazozon herulor varowem.`
>
> z-radio | g-red . z-Azozon | h-←red | v-broadcast
>
> "A radio is red. Azozon broadcasts that way."

> `zarowel gerulol. yerulor.`
>
> z-radio | g-red . y-←red
>
> "A radio is red. Red?!"

> `zarowel gerulol. zalazun vabuvul. xerulor zazozon vozumul.`
>
> z-radio | g-red . z-Alazun | v-punch . x-←red | z-Azozon | v-scream
>
> "A radio is red. Alazun throws a punch. Going back to the redness, Azozon screams."

#### Antecedent was an adjective extra (`/w/`)
<!-- Agent summary: adjective extra = a `/w/` word, a detail such as a degree on the adjective right after it. `/w/` antecedent (here `welazem` *very*) + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `/z/` `/d/` `/b/` = that degree, scale or criterion as a thing (`zarowel welazem gerulol. zalazun delazer vayebel.`); `/ɡ/` = the host property under that frame again (`zarowel welazem gerulol. zuzewel gelazer.` = very red too, not *big*); `/w/` = the same degree word again, on any adjective (`zarowel welazem gerulol. zuzewel welazer gelazem.` = very big too); `/v/` `/h/` = act or clause framed by that degree (`zarowel welazem gerulol. zazozon helazer varowem.`); `/y/` = *that much?!* (`zarowel welazem gerulol. yelazer.`); `/x/` = return, sets the topic: that degree as a thing (`zarowel welazem gerulol. zalazun vabuvul. xelazer zazozon vozumul.`). -->

An **adjective extra** is a `/w/` word: it adds a detail, such as a degree, to the adjective right after it ([extra detail on an adjective](/clause#adjective-detail-w)). The antecedent in these examples is `welazem` *very*. Its resume points back at that degree.

| Ageben | Use | English |
|--------|-----|---------|
| `/z/` `/d/` `/b/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the degree / scale / criterion as a thing | *that degree / scale / criterion* |
| `/ɡ/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | host property under that frame again | that property |
| `/w/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the same degree word again | the same degree |
| `/v/` `/h/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | act or clause framed by that degree/criterion | framed doing / occasion |
| `/y/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | vocative on that frame | *In that manner?!* |
| `/x/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | return: sets the [topic](/topic#topic), that degree as a thing | *Going back to that (scale / criterion)* |

Compare the `/ɡ/` row with the `/w/` row in the second and third examples below. `gelazer` is *very red too*: under `/ɡ/` the resume is the property that `welazem` applied to, red, with the same degree. It doesn't mean *big*, though `gelazem` does. No `/ɡ/` word before it has the stem `elaze`, so it reaches `welazem`. `welazer` is the degree word alone, so a different adjective can follow it, and `welazer gelazem` is *very big too*.

Examples:

> `zarowel welazem gerulol. zalazun delazer vayebel.`
>
> z-radio | [w-very | g-red] . z-Alazun | d-←very | v-see
>
> "A radio is very red. Alazun sees that degree."

> `zarowel welazem gerulol. zuzewel gelazer.`
>
> z-radio | [w-very | g-red] . z-studio-mic | g-←very
>
> "A radio is very red. A studio mic is very red too."

> `zarowel welazem gerulol. zuzewel welazer gelazem.`
>
> z-radio | [w-very | g-red] . z-studio-mic | [w-←very | g-big]
>
> "A radio is very red. A studio mic is very big too."

> `zarowel welazem gerulol. zazozon helazer varowem.`
>
> z-radio | [w-very | g-red] . z-Azozon | h-←very | v-broadcast
>
> "A radio is very red. Azozon broadcasts to that degree."

> `zarowel welazem gerulol. yelazer.`
>
> z-radio | [w-very | g-red] . y-←very
>
> "A radio is very red. That much?!"

> `zarowel welazem gerulol. zalazun vabuvul. xelazer zazozon vozumul.`
>
> z-radio | [w-very | g-red] . z-Alazun | v-punch . x-←very | z-Azozon | v-scream
>
> "A radio is very red. Alazun punches. Going back to that degree, Azozon screams."

#### Antecedent was an adverb (`/h/`)
<!-- Agent summary: adverb antecedent (here `hewem blazozon` *like Azozon*) + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = the stem alone, no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it: `/z/` `/d/` `/b/` = that time, place, manner or reason as a noun (`zalazun hewem blazozon vemowul. zahelan dewer vayebel.`); `/v/` = act under that occasion (`zalazun hewem blazozon vemowul. zahelan vewer.`); `/ɡ/` = property as of that occasion (`zalazun hewem blazozon vemowul. zuzewel gewer.`); `/w/` = that frame on an adjective (`zalazun hewem blazozon vemowul. zarowel wewer gelazem.`); `/h/` = the same adverb again, *thus / so / then / that way* (`zalazun hewem blazozon vemowul. zahelan hewer varowem.`); `/y/` = *like that?!* (`zalazun hewem blazozon vemowul. yewer.`); `/x/` = return, sets the topic: that manner as a thing (`zalazun hewem blazozon vemowul. zazozon vabuvul. xewer zahelan vozumul.`). -->

The adverb in these examples is `hewem blazozon` *like Azozon*. Its resume is the stem `ewe` with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word follows it: `hewer` alone is *that way*.

| Ageben | Use | English |
|--------|-----|---------|
| `/z/` `/d/` `/b/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the time, place, manner or reason as a noun | *that time / place / manner / reason* |
| `/v/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | act under that occasion | that doing |
| `/ɡ/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | property as of that occasion | that property |
| `/w/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | adjective-level echo of that frame | that frame |
| `/h/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | same adverb again | *thus* / *so* / *then* / *that way* |
| `/y/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | vocative on that occasion | *On that occasion?!* |
| `/x/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | return: sets the [topic](/topic#topic), that manner as a thing | *Going back to that (occasion / framing)* |

Examples:

> `zalazun hewem blazozon vemowul. zahelan dewer vayebel.`
>
> z-Alazun | [h-like | bl-Azozon] | v-mute . z-Ahelan | d-←like | v-see
>
> "Alazun hits mute like Azozon. Ahelan sees that way of doing it."

> `zalazun hewem blazozon vemowul. zahelan vewer.`
>
> z-Alazun | [h-like | bl-Azozon] | v-mute . z-Ahelan | v-←like
>
> "Alazun hits mute like Azozon. Ahelan does it that way."

> `zalazun hewem blazozon vemowul. zuzewel gewer.`
>
> z-Alazun | [h-like | bl-Azozon] | v-mute . z-studio-mic | g-←like
>
> "Alazun hits mute like Azozon. A studio mic is that way."

> `zalazun hewem blazozon vemowul. zarowel wewer gelazem.`
>
> z-Alazun | [h-like | bl-Azozon] | v-mute . z-radio | [w-←like | g-big]
>
> "Alazun hits mute like Azozon. A radio is big in that way."

> `zalazun hewem blazozon vemowul. zahelan hewer varowem.`
>
> z-Alazun | [h-like | bl-Azozon] | v-mute . z-Ahelan | h-←like | v-broadcast
>
> "Alazun hits mute like Azozon. Ahelan broadcasts that way."

> `zalazun hewem blazozon vemowul. yewer.`
>
> z-Alazun | [h-like | bl-Azozon] | v-mute . y-←like
>
> "Alazun hits mute like Azozon. Like that?!"

> `zalazun hewem blazozon vemowul. zazozon vabuvul. xewer zahelan vozumul.`
>
> z-Alazun | [h-like | bl-Azozon] | v-mute . z-Azozon | v-punch . x-←like | z-Ahelan | v-scream
>
> "Alazun hits mute like Azozon. Azozon throws a punch. Going back to that manner, Ahelan screams."

#### Antecedent was `/y/` or `/x/`
<!-- Agent summary: `/y/` or `/x/` antecedent + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: same class = the same call, exclamation or linker again (`yazozon. yazozor.`; `zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.` = a second *however*); `/x/` + a noun's stem = return, sets the topic again (`zazozon vemowul. zalazun vabuvul. xazozor vozumul.`); a noun, verb, adjective or adverb letter = the called name or label as an ordinary referent (`yalazun. zalazur vozumul.`). -->

A call or a linker can be the antecedent too. Under the same letter its resume repeats it: `yazozor` calls Azozon again, and after `xezem` *however*, `xezer` is a second *however* (`zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.`). Under a noun letter the name you called is an ordinary participant, as `zalazur` is in the last example below.

| Ageben | Use | English |
|--------|-----|---------|
| same class (`/y/` or `/x/`) … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | repeat that vocative, interjection, or linker | same call or glue again |
| `/x/` … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} from a noun antecedent | return: sets the [topic](/topic#topic) again | *Going back to subject X* |
| noun / verb / adjective / adverb … `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | recast the named formula or discourse label | ordinary referent (common for `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} titles) |

Examples:

> `yazozon. yazozor.`
>
> y-Azozon . y-←Azozon
>
> "Azozon! Azozon!"

> `zazozon vemowul. zalazun vabuvul. xazozor vozumul.`
>
> z-Azozon | v-mute . z-Alazun | v-punch . x-←Azozon | v-scream
>
> "Azozon hits mute. Alazun throws a punch. Going back to Azozon, Azozon screams."

> `yalazun. zalazur vozumul.`
>
> y-Alazun . z-←Alazun | v-scream
>
> "Alazun! Alazun screams."

## Talk moves and quoting {#talk-quoting}

### Compass directions as moves in the talk {#arrow-roots-as-talk-moves}
<!-- Agent summary: *east* / *west* / *southwest* as a move in the talk, not a map point = the published arrow root bare (no `th`{data-form=form.wordMark.reachSeam} + facing person); the table's forms are on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `ahom` progress (the talk moves on; linker `xahom` therefore: `zazozon vowurol. xahom zalazun veruvol.`), `ewuhom` return (the talk comes back: `zazozon vezuyol. zalazun vewuhom.` = Azozon talks, Alazun comes back to it), `uzuhom` retreat (the talk pulls back: `zazozon vezuyol. zalazun vuzuhom.` = Alazun pulls back); these two are ordinary words. The same root as a map heading: `yol vowurol hahol.` = walk east. `urol` = a heading in general, *compass / direction* (root `uro`). Ahead / back / left / right from a body still take `th`{data-form=form.wordMark.reachSeam} + the facing person (`yol vowurol honuhothawan.` = walk ahead). -->

**Needs:** [The eight arrow roots](/viewpoint#the-eight-arrow-roots) · [Linking sentences](/sentence-linkers#sentence-linkers)

English uses direction words for where a talk is going: it *moves on*, *comes back*, *pulls back*. Ageben does this with three of the arrow roots, the ones for *east*, *west* and *southwest*. When one of them names a move in the talk and not a point on a map, write the published root *bare*: no `th`{data-form=form.wordMark.reachSeam} after it, and no person whose facing counts.

Compare *Walk east* with *Therefore Alazun runs*. Both use the root `aho`. In the first it's a compass heading:

> `yol vowurol hahol.`
>
> y-command | v-walk | h-east
>
> "Walk east."

In the second it's the linker `xahom` *therefore*, where the talk moves forward from the last claim:

> `zazozon vowurol. xahom zalazun veruvol.`
>
> z-Azozon | v-walk . x-therefore | z-Alazun | v-run
>
> "Azozon walks. Therefore Alazun runs."

| Ageben | Use | English |
|--------|-----|---------|
| **`ahom`** (bare) | talk moves on | *progress*; discourse **`xahom`** *therefore* |
| **`ewuhom`** (bare) | talk comes back | *return* |
| **`uzuhom`** (bare) | talk pulls back | *retreat* |
| **`urol`** | heading in general | *compass* / *direction* |

The three talk words in the table all end in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. `ewuhom` is the talk coming back and `uzuhom` is the talk pulling back, built on the *west* and *southwest* roots the way `ahom` is built on *east*. The generic heading is **`uro`** (*direction*): `urol` is a heading in general, English *compass* or *direction*.

`ewuhom` and `uzuhom` are ordinary words. After Azozon talks, `vewuhom` is Alazun coming back to it and `vuzuhom` is Alazun pulling back:

> `zazozon vezuyol. zalazun vewuhom.`
>
> z-Azozon | v-tell . z-Alazun | v-return
>
> "Azozon talks. Alazun comes back to it."

> `zazozon vezuyol. zalazun vuzuhom.`
>
> z-Azozon | v-tell . z-Alazun | v-retreat
>
> "Azozon talks. Alazun pulls back."

**For *therefore*, use:** the [linker](/sentence-linkers#sentence-linkers) **`xahom`**.

Directions from a body are a different recipe. *Ahead*, *back*, *left* and *right* still need `DIR th ANCHOR`: the arrow root, then `th`{data-form=form.wordMark.reachSeam}, then the person whose facing counts. `yol vowurol honuhothawan.` is *Walk ahead*, the way the listener faces.

### Literal content (fence words / fence marks)
<a id="literal-content"></a>
<a id="escape"></a>
<!-- Agent summary: a fence glyph (`[` `]` `(` `)` `<` `>` `{` `}` `=` `|` `#`) or a tone mark (`!` `?`) as content = that one token alone in an opaque span, whose inside is taken exactly as spelled; so a cite of a word then a literal `]` wraps the `]` alone in its own opaque span inside the cite, and so does a cite of a single `|`. The wrapper is packaging, not cited words. Inside a cite or an aside `#` is an editorial closer only right before `]` `)` `|`, so a cite ending in a literal `#` = `d[ vezuyol d<#> ]`. A hyphen before a closer = ordinary content. An opaque span closes on the first `>`; a blob containing `>` → a cite, which closes on the first `]`: the `>` stands bare, and each foreign word or digit beside it keeps its own opaque span. `|` = close-all. Ordinals = number words with `#`. -->

**Needs:** [Opaque and loan words](/spans#loans)

When a fence glyph (`[` / `]` / `(` / `)` / `<` / `>` / `{` / `}` / `=` / `|` / `#`) or a [tone mark](/tone-marks#showing-your-tone) (`!` / `?`) must appear *as content*, wrap that one token in an opaque `<…>` span. The inside of an opaque span is taken exactly as spelled, so there the mark is only a character. A span around the wrapper then takes what's inside the wrapper as its wording: the `d<` and `>` around the mark are packaging, not extra cited words.

```ageben
d[ varuyol d<]> ]
d[ d<|> ]
d[ vezuyol d<#> ]
```

The first line cites the word `varuyol` and then a literal `]`. Without the wrapper, that `]` would close the cite. The second line cites a single `|`.

`d[ vezuyol d<#> ]` is a whole cite whose last content character is `#` (a bare `#]` would be an editorial closer). A hyphen before a closer is ordinary content.

Opaque `d<…>` closes on the first `>`. If the content *contains* `>`, write it as a cite instead, which closes on the first `]`. Only the `>` stands bare there. A foreign word or a digit beside it keeps its own `d<…>`, as in any cite:

```ageben
zahelan d[ d<count> > d<1> ] vezuyol.
```

**For *ordinals*, use:** [number words](/numbers) with `#`. Inside a cite or an aside, `#` is an editorial closer only when it sits immediately before `]` / `)` / `|`. `|` is close-all. A `#` or `|` anywhere else among a span's words is not a sentence.

### Role, title, address {#role-title-address}
<!-- Agent summary: *role* (the function someone plays) = a kind on `/ɡ/`; a practiced role = a role compound with reach `o`{data-form=form.vowelSeries.back} there (`zalazun gwozeduyol.` = Alazun is a teacher; `zwozeduyol` a teacher vs reach `u`{data-form=form.vowelSeries.close} `zwuzeduyol` someone who teaches, one act is enough). *title*: the name of a work = a cite with `@` (`d@[onuren alazun]`); a claim to own = `zegunum` *ownership* (`zanal gegunum blazozon.` = the book is Azozon's). *address*: speak to someone = `/y/` + their name (`yalazun.`); to a group = `/y/` + the kind as a title + `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} (`yeyenx.`); a speech = `vezuyol`, the telling. Street address = an ordinary named place on `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, no separate form. -->

**Needs:** [Role compounds](/roles#role-compounds) · [Kind / role](/predication#classification) · [Cite](/spans#writing) · [Call someone](/speech-moves#vocative) · [Vocatives](/collectives#vocatives-y)

These three English nouns cover one, two and three jobs, so decide which one you mean before you pick a row. *Role* is the function someone plays. Say it as a kind on `/ɡ/`, and for a practiced role such as a job, make that kind a role compound with the reach vowel `o`{data-form=form.vowelSeries.back}. *Title* is either the name of a work or a claim to own something. *Address* is either speaking to someone or a speech.

| English | Ageben | Reading |
|---------|--------|---------|
| *role* (the function someone plays) | `zalazun gwozeduyol.` | the practiced role: role compound with reach `o`{data-form=form.vowelSeries.back} on `/ɡ/` |
| *title* (the name of a work) | `d@[onuren alazun]` | cite with `@` |
| *title* (a claim to own) | `zegunum` | *ownership*, the abstract sense of `egunu` |
| *address* (speak to someone) | `yalazun.` | call them with `/y/` + their name |
| *address* (speak to a group) | `yeyenx.` | `/y/` + the kind as a title, `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} |
| *address* (a speech) | `vezuyol` | the telling itself |

> `zalazun gwozeduyol.`
>
> z-Alazun | g-role-agent-teach
>
> "Alazun is a teacher." / "Alazun's role is teacher."

With reach `o`{data-form=form.vowelSeries.back} the word names a practiced role: `zwozeduyol` is *a teacher*. With `u`{data-form=form.vowelSeries.close} in its place, `zwuzeduyol` is *someone who teaches*, and one act is enough for it ([one time or a practice](/roles#one-time-or-a-practice)).

The two *title* rows are for different English sentences. *Ahelan sang “Onuren Alazun”* names a work, so the title is a cite with `@`, the mark for a name or title: `zahelan d@[onuren alazun] vozuyel.` *Azozon has title to the book* is a claim to own, and it uses the root `egunu`, as in `zanal gegunum blazozon.` *The book is Azozon's.*

For *address*, `yalazun.` calls one person by name. For a group, call the kind as a title with `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural}, the way `yogozenx.` is *Hey, cats!* When *address* means the speech itself, it's the telling, `vezuyol`.

**Compare with:** a street address is an ordinary named place (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}), with no separate form.

### Sentence, phrase, word {#words-about-words}
<!-- Agent summary: *the word … / the phrase … / the sentence …* = a mention: the marker `glegol` directly before a span; the span is a cite of the Ageben, and its role letter = what the mention does in the clause (`glegol z[odoze] gamezem.` = the word "odoze" is small; `glegol z[zalazun vezuyol] gamezem.` = the sentence is small). About the letters, not their meaning: `zodozel gamezem.` = a dog is small. A name as spelling = `glegon` (`zazozon glegon d[onuren] vegugum.` = dislikes the name). -->

**Needs:** [Mention](/spans-as-words#mention)

To talk about a word, a phrase or a whole sentence as a thing in itself, use a mention: the marker **`glegol`**, then the span. English *the word …*, *the phrase …* and *the sentence …* all use the same frame. The span is a cite of the Ageben, and its role letter still says what the mention does in the clause.

> `glegol z[odoze] gamezem.`
>
> [gl-MENTION | z-CITE["odoze"]] | g-small
>
> "The word “odoze” is small."

> `glegol z[zalazun vezuyol] gamezem.`
>
> [gl-MENTION | z-CITE[z-Alazun | v-tell]] | g-small
>
> "The sentence “zalazun vezuyol” is small."

A mention is about the letters and not about what they mean. Without the marker and the span, `zodozel gamezem.` is *A dog is small*, which is about the animal. For a name as a spelling the marker is `glegon`: `zazozon glegon d[onuren] vegugum.` is *Azozon dislikes the name “onuren.”*

## Practice {#practice}

### Pointing back across roles {#people-pointing-back-practice}

Short drills for these recipes. Try each item before opening **Show answer**.

**Setting:** a radio booth

**Roots used here:**

| English | Ageben | Same root as | Cue |
|---------|--------|--------------|-----|
| *Azozon* | `azozon` | | |
| *Alazun* | `alazun` | | |
| *Ahelan* | `ahelan` | | |
| *mute* | `vemowul` | `emowul` *mute* | 🔇: cutting the live sound |
| *broadcast* | `varowem` | `arowel` *radio* | 📻: sending the show out |
| *radio* | `arowel` | | |
| *studio mic* | `uzewel` | | |
| *red* | `erulol` | | |
| *big* | `elazem` | `elazel` *elephant* | 🐘: the huge animal |
| *punch* | `vabuvul` | | |
| *scream* | `vozumul` | | |
| *see* | `vayebel` | | |

#### English → Ageben {#people-pointing-back-english-to-ageben}

**1.** *Azozon hits mute. Alazun does the same with them.*

::: details Show answer
`zazozon vemowul. zalazun vazozor.`

z-Azozon | v-mute . z-Alazun | v-←Azozon
:::

**2.** *Alazun broadcasts. That broadcast is big.*

::: details Show answer
`zalazun varowem. zarower gelazem.`

z-Alazun | v-broadcast . z-←broadcast | g-big
:::

**3.** *Azozon broadcasts. By doing so, Alazun hits mute.*

::: details Show answer
`zazozon varowem. zalazun harower vemowul.`

z-Azozon | v-broadcast . z-Alazun | h-←broadcast | v-mute
:::

**4.** *A radio is red. The red one screams.*

::: details Show answer
`zarowel gerulol. zar gerulor vozumul.`

z-radio | g-red . [z-something | g-←red] | v-scream
:::

**5.** *Alazun throws a punch. That punch is big.*

::: details Show answer
`zalazun vabuvul. zabuvur gelazem.`

z-Alazun | v-punch . z-←punch | g-big
:::

#### Ageben → English {#people-pointing-back-ageben-to-english}

**1.** `zarowel gelazem. zuzewel garower.`

::: details Show answer

z-radio | g-big . z-studio-mic | g-←radio

*A radio is big. A studio mic is of that kind.*
:::

**2.** `zalazun vabuvul. zazozon habuvur vemowul.`

::: details Show answer

z-Alazun | v-punch . z-Azozon | h-←punch | v-mute

*Alazun throws a punch. By doing so, Azozon hits mute.*
:::

**3.** `zazozon duzewel vemowul. zalazun vuzewer.`

::: details Show answer

z-Azozon | d-studio-mic | v-mute . z-Alazun | v-←studio-mic

*Azozon mutes a studio mic. Alazun does the same to it.*
:::

**4.** `zarowel gelazem. zalazun delazer vayebel.`

::: details Show answer

z-radio | g-big . z-Alazun | d-←big | v-see

*A radio is big. Alazun sees that bigness.*
:::

**5.** `zahelan gerulol. zazozon verulor.`

::: details Show answer

z-Ahelan | g-red . z-Azozon | v-←red

*Ahelan is red. Azozon goes red too.*
:::

### About and as for {#people-as-for-practice}

Short drills for these recipes. Try each item before opening **Show answer**.

**Setting:** a waiting room

**Roots used here:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *ticket* | `odenol` |
| *see* | `vayebel` |
| *tell* | `vezuyol` |
| *about*, *as for* | `hehugom` |

#### English → Ageben {#people-as-for-english-to-ageben}

**1.** *As for Azozon, Alazun sees a ticket.*

::: details Show answer
`hehugom blazozon zalazun dodenol vayebel.`

[h-about | bl-Azozon] | z-Alazun | d-ticket | v-see
:::

#### Ageben → English {#people-as-for-ageben-to-english}

**1.** `hehugom blahelan zazozon vezuyol balazun.`

::: details Show answer

[h-about | bl-Ahelan] | z-Azozon | v-tell | b-Alazun

*Azozon tells Alazun about Ahelan.*
:::

### Office handles {#people-handles-practice}

Short drills for these recipes. Try each item before opening **Show answer**.

**Setting:** a hospital ward

**Roots used here:**

| English | Ageben | Same root as |
|---------|--------|--------------|
| *Azozon* | `azozon` | |
| *Ahelan* | `ahelan` | |
| *Azobon* (office handle) | `azobon` | |
| *diagnosis-hospital* (office full title) | `azoboxuhahan` | |
| *see* | `vayebel` | `ayebel` *eye* |

#### English → Ageben {#people-handles-english-to-ageben}

**1.** *Azobon sees Ahelan.* (Azobon is an office, named here for the first time)

::: details Show answer
`zazobon dahelan vayebel.`

z-Azobon | v-see | d-Ahelan
:::

#### Ageben → English {#people-handles-ageben-to-english}

**1.** `zazoboxuhahan dazozon vayebel.`

::: details Show answer

z-Azobo-x-Uhahan | v-see | d-Azozon
*Diagnosis-Hospital sees Azozon.* (that office’s full title)
:::

### Quoting literal marks {#people-literal-practice}

Short drills for these recipes. Try each item before opening **Show answer**.

**Setting:** a code review

**Roots used here:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *tell* | `vezuyol` |
| *write* | `varuyol` |

#### English → Ageben {#people-literal-english-to-ageben}

**1.** *Azozon said “write ]”.*

::: details Show answer
<code>zazozon d[ varuyol d&lt;]&gt; ] vezuyol.</code>

z-Azozon | d-CITE[v-write | d-OPAQUE["]"]] | v-tell
:::

**2.** *Ahelan said “count > 1.”* (the quote holds a greater-than sign)

::: details Show answer
<code>zahelan d[ d&lt;count&gt; &gt; d&lt;1&gt; ] vezuyol.</code>

z-Ahelan | d-CITE[d-OPAQUE["count"] > d-OPAQUE["1"]] | v-tell

A cite, because an angle-bracket fence would close on the first `>`. The `>` stands bare, and the two foreign pieces beside it keep their own fences.
:::

#### Ageben → English {#people-literal-ageben-to-english}

**1.** <code>zazozon d[ d&lt;ciao&gt; ] vezuyol.</code>

::: details Show answer

z-Azozon | d-CITE[d-OPAQUE["ciao"]] | v-tell

*Azozon said “ciao.”*
:::

**2.** <code>zalazun d[ varuyol d&lt;#&gt; ] vezuyol.</code>

::: details Show answer
*Alazun said “write #.”*
:::
