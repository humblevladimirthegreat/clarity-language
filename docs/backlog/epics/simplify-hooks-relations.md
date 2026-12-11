# Simplify hooks, relations and restrictors

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` and the audit `grammar-simplification/hooks-relations.md`. Decided 2026-12-07 (user): [landmark marking](#od-landmark-marking) (a), `bl-` for every landmark; [likeness `-l`](#od-likeness-l) (b), *exactly like* is `wuhuram` + `hewem` / `gewem` / `wewem` and `-l` on a relation word is closed; [as-of carry](#od-asof-carry) (b), as-of resumes carry like every other resume. Decided 2026-12-07 (user, recommendations applied): [page merges](#od-page-merges) (a), falling back to (c) for a page `learning-levels.md` keeps above beginner; [relation grid](#od-relation-grid) (b); [hook time](#od-hook-time) (b), hook + `blarl`. Decided 2026-12-11 (user, on the restate story's probes): the hook and same-role-word A rules differ (a hook pairs with the phrase right before it and, in a chain, with the chain's first phrase; a same-role word with the nearest phrase of B's letter, past other phrases), so the between-pair box on hooks states the hook rule and same-role-words names the split, unifying them left to a follow-up; a hooked join's point-back carries past a goodbye (free point-back hooks do not), and hooked-joins states that as today's reading. Decided 2026-12-11 (user, on the merges story's gate check): abstract landmarks passes the Beginner gate and merges ((a)); its *about* example, whose word is homed at Intermediate, is cut to prose. Decided by agent (`simplify-hooks-relations-landmarks`): a hook's landmark list writes every member `bl-`; a hooked join as a hook's landmark takes `bl-`; a hook + plain `/b/` at the front or after a linker is glue + recipient; the rejection is `hookPlainLandmark` (closed, D-22). No open decisions.


**Related:** hooks ([hooks](../../grammar/beginner/hooks.md), [extra-noun hooks](../../grammar/beginner/extra-noun-hooks.md), [in-clause hooks](../../grammar/intermediate/in-clause-hooks.md), [ranges](../../grammar/intermediate/ranges.md), [abstract landmarks](../../grammar/beginner/extra-noun-hooks.md#abstract-landmarks), [hook compounds](../../grammar/advanced/hook-compounds.md), [hooked joins](../../grammar/advanced/hooked-joins.md), [discourse hooks](../../grammar/intermediate/discourse-hooks.md), [here and there](../../grammar/beginner/here-there.md)); relations ([relations](../../grammar/beginner/relations.md), [of-relations](../../grammar/intermediate/of-relations.md), [exactly like](../../grammar/beginner/relations.md#exactly-like), [landmark relations](../../grammar/intermediate/locative-relations.md), [social ties](../../grammar/beginner/social-ties.md), [as-of](../../grammar/advanced/as-of.md), [same-role words](../../grammar/intermediate/same-role-words.md)); restrictors ([restrictors](../../grammar/beginner/restrictors.md), [more occasions](../../grammar/intermediate/more-occasions.md)); [design-decisions.md](../../meta/design-decisions.md) (D-22, D-51, D-57, D-66, D-67, [Hooked joins](../../meta/design-decisions.md#hooked-joins), *Hooks and relations*); code: the hook job picker [hook-jobs.ts](../../../src/parse/hook-jobs.ts) (`hookJob`, `endsInLandmark`, `genitiveHost`, `closesFromTo`), the tables in [src/grammar/hooks/](../../../src/grammar/hooks/), [src/grammar/relations/](../../../src/grammar/relations/), [src/grammar/restrictors/](../../../src/grammar/restrictors/).

**Depends on:** `ending-grades.md`, `vowel-series.md`.

**Areas:** `language`

**Design authority:** Stories `simplify-hooks-relations-restate` and `simplify-hooks-relations-merges` restate and move teaching with **no reading change**: every form keeps its reading and the parser's accept / reject set does not change. The other two stories change these forms and readings, as the user decided under [Open decisions](#open-decisions):

- **Landmarks** (`simplify-hooks-relations-landmarks`): every hook landmark and the model of `wewem` / `wewel` is a `bl-` word (`al blohahal`, `wewel bladozal`); a plain `/b/` after a hook or `wewem` / `wewel` is then the recipient or not a sentence, and the *including* reading after a recipient goes. Relation roots stay as they are and are taught beside the hooks (no form change).
- **Readings** (`simplify-hooks-relations-readings`): any extra-noun hook + `blarl` takes that hook's `/h/` hooked-join time reading (`ul blarl` *since*, and `el`, `oel`, `al`, `uel` + `blarl`, today reserved); `henar` / `genar` / `wenar` / `thenar` and `hunor` / `gunor` / `wunor` / `thunor` resume the latest as-of pair of their letter across sentences, until a new pair or a goodbye, and with no pair before them are rejected; `hewel` / `gewel` / `wewel` read `-l` as closed (B the only model), and *exactly like* is `wuhuram` + `hewem` / `gewem` / `wewem`.

## Problem

The hook and relation pages teach the same few rules many times in different words, and hide the few real exceptions among them. "A plain `/b/` with no relation word before it is the recipient" is restated about 12 times on relations alone and on 6 other pages. The `-l` / `-m` closed vs open reading is taught separately on same-role hooks, same-role words, glue hooks, ranges, hooked joins and restrictors (in-clause-hooks alone mentions it 12 times), and how A is found in *A x B* is taught three ways (hooks, same-role words, ranges). A hook's `-r` has five readings by position, though they are one rule with two cases. The hook `-m` is taught as *zone* with three irregular cells (`om`, `aom`, `uom`).

Two families mark a landmark two ways: a hook takes a plain `/b/` ("never a `bl-` word"), every relation word and hooked join takes `bl-`, and `wewem` / `wewel` takes plain `/b/` again. So the hook test must tell a landmark from a recipient, with an "after a recipient, `al` is *including*" exception (`endsInLandmark`, `genitiveHost`). Two pages (abstract-landmarks, exactly-like) restate a rule another page already owns, and `ul barl` (*since*) sits in tension with the design-decisions *Hooked joins* bullet on free-hook time readings.

## Goals

1. Each family page glosses the ending principle of `ending-grades.md` and the vowel series of `vowel-series.md` instead of re-teaching them, keeping only its own vowel or root table and named exceptions.
2. The pairing rule for *A x B* (between-pair), the hook `-r` rule and the landmark test are each stated once, with the other pages linking to them.
3. The page count drops where a page only restates another (with the user's word).
4. The user decides the landmark marking (bold idea 7), relation roots on the hook grid (bold idea 10(d)), and the `ul barl` tension, each with a measured write-up.

## Non-goals

- The ending and vowel principles themselves: `ending-grades.md` and `vowel-series.md` own them. This epic regularizes no exception on their lists (`aor`, hook `om`, likeness `-l`) except through its own open decisions.
- The attachment / hosting rule ("binds left / binds right / free / head", "a word hosts `bl-` iff it is relational and not a noun"): story `simplify-clause-words-attachment` owns it on `clause.md`; this epic cites it.
- Scope wording (reach, carry, layer): `scope-traits.md` owns `word-reach.md`. A page here links its glossary where it exists and adds no scope table of its own.
- Contrary-to (`uom` + stance) and the discourse reading programs in `src/grammar/hooks/discourse.ts`.
- The `/b/`-after-a-hook page errors already taken by `simplify-page-fixes`.

## Design

### Restatement (no reading change) {#restate}

Story `simplify-hooks-relations-restate`. Every item keeps each form's reading.

- **Between-pair box** (S7, quick win 1). One box on [hooks](../../grammar/beginner/hooks.md) under *Closed and open endings* (give it the anchor `{#closed-open}`): no role letter; B keeps A's role letter; A is the nearest phrase with B's letter; `-l` = B is the whole of it, `-m` = maybe more (gloss of `ending-grades.md`). A same-role hook changes who fills the role, a same-role word keeps both members, a range spans the members between. In-clause-hooks#in-clause, #parallel-chains, same-role-words#same-role-words, ranges#ranges and restrictors keep only their vowel or root tables and link the box. The story first probes that the hook's A rule and the same-role word's A rule agree in parallel chains (`A am B ul C` and a same-role-word chain); if they differ, it stops and reports, since unifying them would change a reading.
- **Hook `-r` as one rule** (S4, quick win 2). On in-clause-hooks#hook-resume: `-r` = a member not spelled out here, read like any `-r` (`ending-grades.md`): an indefinite member when there is a set (range `oer`, `uor`; restrictor `har`, `hor`; like a join's `zar`), the definite resume of what is in play when there is none (point-back `er`, `ar`; at the sentence front the thing in play is a stretch of talk: glue `er`, `or`, `ar`, `ur`). `aor` *whose turn* is the one named exception, as on `ending-grades.md`'s list. Hooked-joins#hooked-joins-point-back states its ban on `oe` / `ua` / `uo` + `r` as "no set inside a word".
- **Hook `-m` as loose / indirect** (S3). On hooks#extra-noun and extra-noun-hooks: `-m` is the open grade of `ending-grades.md`, read as a loose version of the `-l` relation; *zone* is its place case. *Near* is a loose *at*, `aom` *by* (the channel) a loose *using*, `uom` *contrary to* a loose *against*. Hook `om` (*B's*, with its own host rules, social-ties#genitive) stays the one vowel-specific job, named as on `ending-grades.md`'s list. Row glosses in `src/grammar/hooks/` follow the wording only where they say *zone*; no form or job changes.
- **Vowels as the join series** (gloss of `vowel-series.md`). Extra-noun-hooks and ranges cite the join-series bridges for the stacked vowels, state the `u`-first stacks as compositional, and name range `uol` as the one memorised cell. Restrictors#restrictors and more-occasions state "restrictor vowels and grades are the join's" once, linking `vowel-series.md`'s home section.
- **One landmark test** (the recipient restatements). Hooks#extra-noun keeps the one statement of the landmark-vs-recipient test (today's rule, unchanged); relations#likeness, #exchange, #proxy, extra-noun-hooks, ranges, locative-relations and the rest link it instead of restating it. `closesFromTo` (`ul bX … oel bY`) is taught on ranges#number-ranges as a corollary of "a hook right after a landmark nests on it" (design-decisions *Hooks and relations*).
- **Carry of point-back** (S9, restatement half). In-clause-hooks#hook-resume and hooked-joins#hooked-joins-point-back state one carry rule with a kind parameter: the latest landmark of its kind (place, or a structurally marked time), until a new one or a goodbye. The story first checks that the time register carries exactly as the place register does; any difference stays as written and is reported.
- **Here and there as two grids** (S8). Here-there keeps its page (beginner value) and says once that *here* / *somewhere* are the hook grid × the join grid × the content `-m`.
- Learner-facing names (*between-pair*, *loose*) come from [terminology.md](../../grammar/terminology.md); a new name there is a review-later decision for the plan.

### Page merges {#merges}

Story `simplify-hooks-relations-merges`, as settled in [page merges](#od-page-merges) (a). No reading change. The story first checks `docs/meta/learning-levels.md`: a page whose reading it keeps above beginner is not merged, and is instead cut to a line and a link (option (c)).

- **Abstract landmarks** (S8, quick win 3) becomes a section of extra-noun-hooks, stated as "the landmark's own content grade, as on any noun" (the content scale of `ending-grades.md`).
- **Exactly like** (S5 merge, quick win 3) becomes one section of relations#likeness, moved as it stands; the readings story then rewrites it for [likeness `-l`](#od-likeness-l) (b).
- Each removed page leaves a redirect; inbound links are retargeted with `retie-docs`.

### Landmark marking and hosting {#landmarks}

Story `simplify-hooks-relations-landmarks`, after `simplify-clause-words-attachment`. Carries out [landmark marking](#od-landmark-marking) and [relation grid](#od-relation-grid) (b): locative-relations teaches each relation root beside the hook a learner would guess for it (the contrasts in that decision's research), and teaches S10 once: "a relation with a role letter names its host by letter; a hook names it by position", citing the attachment rule on `clause.md`. S1 is accepted ([landmark marking](#od-landmark-marking) (a)): hook landmarks take `bl-`, plain `/b/` is only the recipient, `hookJob` asks *what is on the right* (`bl-` → landmark pair; a same-role phrase → between-pair; nothing → `-r` resume) and *what is on the left* (edge → glue; landmark → nests; noun → describes it), and `endsInLandmark` and the recipient branch of `genitiveHost` go. Its footprint reaches past this cluster: every page, cheat sheet and data example with a hook landmark (count with `node scripts/find.mjs` first), `docs/meta/design-decisions.md` (D-22 exception, the *Hooked joins* bullets) and `docs/meta/unassigned-reserved.md`, batched at the story's end.

### Time and carry readings {#readings}

Story `simplify-hooks-relations-readings`, after the landmark and merge stories. Carries out [hook time](#od-hook-time), [as-of carry](#od-asof-carry) and [likeness `-l`](#od-likeness-l) on hooks#since, hooked-joins#hooked-joins-time, as-of#as-of and relations#likeness, with the matching `design-decisions.md` edits. Hook time (decided (b)): hooks#since and hooked-joins#hooked-joins-time teach one rule, hook + `blarl` = that hook's time reading on the `/h/` join; the *Hooked joins* bullet "Time readings only on the `/h/` hooked join" is reworded (`blarl` marks the event in the syntax), and the reserved hook + `barl` line in `unassigned-reserved.md` keeps only the hooks with no `/h/`-join time reading. As-of carry (decided (b)): as-of#as-of teaches the resume as every resume, the latest pair of its letter until a new one or a goodbye, the parser gains the antecedent check (a resume with no earlier pair is rejected, with its reservation row), and the restate story's one carry rule then has no as-of exception. Likeness (decided (b)): relations#likeness teaches *exactly like* as `wuhuram` + `hewem` / `gewem` / `wewem`, and `hewel` / `gewel` / `wewel` read `-l` as closed, B the only model, as `ewel` does; the story probes each `-l` cell's closed reading first, and a cell with no sensible one becomes a reserved spelling instead.

## Open decisions

### Page merges (S8, S5) {#od-page-merges}

Folding a page removes a public page name and URL. Abstract-landmarks and exactly-like are intermediate pages; their homes (extra-noun-hooks, relations) are beginner pages. Options: (a) merge both, the content as the last section of the beginner page; (b) merge exactly-like only; (c) keep both pages, cut their restatement to a line and a link.

**Recommendation:** (medium) (a), as long as `docs/meta/learning-levels.md` lets both readings sit at beginner; for any that it does not, (c). Each page teaches no rule of its own, and a learner who meets `hewel` beside `hewem` sees the one real irregularity instead of finding it on a separate page.

**Decided 2026-12-07 (user, the recommendation):** (a), and (c) for any page whose reading `learning-levels.md` keeps above beginner. Under [likeness `-l`](#od-likeness-l) (b) exactly-like no longer holds an irregularity; it merges as the *exactly like* line of relations#likeness.

### Landmark marking: `bl-` for every landmark (S1, S2, S10, bold idea 7) {#od-landmark-marking}

A hook's landmark is a plain `/b/`, so the learner must tell it from a recipient ("no recipient `/b/` right before the hook; after one, `al` is *including*"), and the front-of-sentence test (glue vs extra noun) asks "is `/b/` next?". Relation words and hooked joins already take `bl-` (`zexual blohahal`); `wewem` / `wewel` take plain `/b/`, and D-22 forbids `bl-` after `/w/`. No D-id says why hook landmarks are plain `/b/`; D-51 rejected positional hosting for lettered hosts because a recipient sat one misplaced word away from a complement, the same hazard the hook test has. Options:

- (a) `bl-` for every landmark: hooks and `wewem` / `wewel` (a named D-22 exception, as the hooked join is). Plain `/b/` is then only the recipient; one sentence replaces about 20 restatements; the recipient test and the *including* exception go. Cost: one letter on the commonest construction (`al blohahal`, no extra syllable), a large respelling, `bl-` taught before hooks in the beginner order, and collisions to check (`el bar` *somewhere* → `el blar`, where `blar` / `blarl` already have hinge readings; `ul barl` → `ul blarl`).
- (b) Only `wewem` / `wewel` take `bl-` (S2), so every relation's partner is `bl-`; hooks keep plain `/b/`.
- (c) No change; teach the one host rule (S10) and the one landmark test (#restate).

**Recommendation:** (medium) (a), with the story's first phase measuring the affected examples with `find.mjs` and probing each collision, and returning here if a collision has no clean reading. It removes a test, an exception and many restatements that every learner meets at the beginner stage, and it extends `bl-` rather than conflicting with D-51, since a hook has no role letter. (b) if the respelling's size or a collision rules out (a).

**Decided 2026-12-07 (user):** (a), with the recommendation's first phase: measure, probe each collision, and return here if one has no clean reading.

### Relation roots on the hook grid (bold idea 10(d)) {#od-relation-grid}

*In, on, at, from, toward, through, near* are hooks; *between, across, around, past, along, opposite, beyond* are relation roots (`hedam` …), split by the hook inventory, not by meaning. Options: (a) no change; (b) teach the relation roots as "hooks spelled with a root" beside the hook grid on locative-relations, sharing the grade meanings (`-l` exact, `-m` loose, `-r` resume) and the abstract-landmark rule, with no respelling; (c) respell the landmark-relation roots onto hook-grid vowels.

**Research (2026-12-07):** the extra-noun hook grid has no free cell. All ten join-series vowels already carry an extra-noun hook on `-l` and `-m` (`al` / `am`, `ael` / `aem`, `el` / `em`, `oel` / `oem`, `ul` / `um`, `ual` / `uam`, `uel` / `uem`, `aol` / `aom`, `uol` / `uom`, `ol` with `om` *B's*), `-r` is the point-back, and `-n` is a named phrase (`zazozon vehohel aen bohahal.` parses as a name). The vowel cues applied to each relation root land on a taken cell with another meaning: *between* → `uol`, already range *strictly between* on an ordered line; *across* → `uel` *through*; *around* and *past* → `em` *near*; *opposite* → `uol` *against*; *beyond* → `ual` *out of*; *along* gives no cue. Locative-relations already teaches most of these as contrasts (`hohom` vs `uel`, `hevam` vs `em`, `hegalom` vs `em`). So (c) would have to displace a hook or add a vowel stack, and is out.

**Recommendation:** (high) (b): teach each relation root beside the hook a learner would guess for it, as the page's contrasts already do. With [landmark marking](#od-landmark-marking) (a) both take `bl-`, so what is left to teach is the host rule (letter vs position, S10) and that only hooks fuse.

**Decided 2026-12-07 (user, the recommendation):** (b).

### Hook time: `ul barl` and the *Hooked joins* time bullet (S6) {#od-hook-time}

The audit's "D-197" is line 197 of `design-decisions.md`, the *Hooked joins* bullet "Time readings only on the `/h/` hooked join": on a free hook a time reading would depend on whether the landmark noun names a time, so a free hook keeps only `ul` *since*. Yet `ul bozulul` *since the thunderstorm* is that kind of reading, and `ul barl` is "the only hook that takes `barl`". Options: (a) keep, and reword the bullet: `ul` + a time noun is plain *from* (open-ended, so still true now), and `barl` marks the event structurally; (b) any extra-noun hook may take `barl`, with the hook's `/h/`-hooked-join time reading (`e` at, `u` from, `oe` until, `a` within, `ue` throughout); (c) move *since* into the time-hinge family (a new hinge + `blarl`).

**Recommendation:** (medium) (b), worded as "hook + `barl` = that hook's time reading on the `/h/` join", so the learner has one time-by-hook rule instead of a free `ul` and an `/h/` join; `barl` marks the event in the syntax, which answers the bullet's reason. [Landmark marking](#od-landmark-marking) took (a), so this is hook + `blarl`; the landmarks story's collision probe covers `ul blarl` against the as-of `blarl` snapshot.

**Decided 2026-12-07 (user, the recommendation):** (b), as hook + `blarl`.

### As-of resume across sentences (S9) {#od-asof-carry}

`henar` / `thenar` resume only on a following `/x/` clause after a clause with `henam` + `/b/`, and islands block them, while the point-back hook's landmark carries until a new one or a goodbye. No D-id gives the reason. Options: (a) keep the limit and record its reason in `design-decisions.md` (a whose-now shift carried past the period could leave later claims misdated); (b) let as-of carry like every other resume.

**Recommendation:** (medium) (a). The as-of pages exist to keep claims dated to the right holder's now, and a silent carry would undo that for the learner who forgets it is in force; the record turns an unexplained exception into a stated one.

**Research (2026-12-07):** the limit is taught but not parsed. As-of#as-of says `henar` resumes "in a following `/x/` clause", only after a clause with `henam` + `/b/`, and every example's next sentence opens with a topic word (`xazozon henar`); the one reject row, `asOfResumeBound`, refuses only `henar` + `/b/`. The parser accepts `henar` in a plain next sentence, two sentences later, after `xavedam`, and with no as-of pair before it at all (`zazozon haram henar vowurol.`). So "`/x/` clause" may describe the examples rather than state a rule. The reason given for (a) also needs restating: `henar` is written on every clause it covers, so nothing carries silently; the risk is only which snapshot a `henar` far from its pair picks up. Every option needs an antecedent check in the parser to match its page.

**A date as topic (user's idea, 2026-12-07):** a topic stretch has the bounds a carried whose-now wants: one visible start, an end at any introduce, return, clear or goodbye, and it already resets role-pointer anchors (topic#what-a-topic-change-resets). Against making a date the topic: `/x/` + a number is a cited label (`x_#22,7` parses as agenda item *22,7*, number-roles, marker `re`), so a date topic needs another spelling (an event noun works: `xozulul` parses as a topic); there is one topic at a time, so a dated passage could not also keep a person topic for `zalen`; *as for 22 July* reads as the event's date (`h_#…`), not whose-now; and the claimed / unclaimed split (`henam` / `hunom`) has no topic counterpart. A narrower option takes only the bound: (c) `henar` resumes the latest as-of pair in the current topic stretch, across periods, and a topic change or a goodbye ends it, as it ends role-pointer anchors. That serves (b)'s dated passage, keeps `henar` on each clause, and keeps a stated bound for (a)'s reason.

**Decided 2026-12-07 (user):** (b). One carry rule for every resume, and the form a learner would guess; `henar` is written on each clause it covers, so the carry is never silent. A date as the topic and the topic-stretch window (c) were weighed and not taken: the first carries with no mark on the clause and costs the person topic, and the second ends the snapshot at the topic change a dated passage makes when it turns to another person. The parser gains the antecedent check either way.

### Likeness `-l` (S5 change) {#od-likeness-l}

`ewel` = like B, and B alone (closed set); `hewel` / `gewel` / `wewel` = *exactly* like: same root, same ending, another axis. Options: (a) keep `hewel` as the named irregular cell on `ending-grades.md`'s list, made visible by the merge; (b) read `-l` on relation words as "B is the only one", and give *exactly like* a new form.

**Recommendation:** (medium) (a). *Exactly like* is a common need with a short form now, and (b) adds a form to remove an irregularity the merge already shows plainly.

**Research (2026-12-07):** (b) needs no new form. A degree word before `hewem` grades the likeness (relations#likeness), and `wuhuram` *completely* is one of the six degree words (very-and-slightly#grading-a-quality): `zazozon wuhuram hewem bladozal vowurol.` parses as *completely like a duck*, as do `zazozon wuhuram gewem bladozal.` and `zodozel wuhuram wewem bohahal gelazem vowurol.` *Exactly like* becomes one word longer, built from two rules the learner already has, and the recommendation's objection falls away.

**Decided 2026-12-07 (user):** (b). *Exactly like* is `wuhuram` + `hewem` / `gewem` / `wewem`; `hewel` / `gewel` / `wewel` read `-l` as closed, B the only model, as `ewel` does. The readings story probes each `-l` cell's closed reading, and a cell with no sensible one becomes a reserved spelling.
