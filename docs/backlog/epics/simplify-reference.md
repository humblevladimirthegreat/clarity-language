# Simplify reference: one binding model, one `-x`, one fallback rule

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` (open question 6) and the audit `grammar-simplification/reference.md`. Decided 2026-12-07 (user; decision 6 by choice, the rest recommendations applied): (1) (a) the role-pointer reset at a topic change goes; (2) (b) one fallback rule keyed by what the lookup searches for, so `darth` and `er` with nothing before them read *that / there, as we both know*, and a name resume falls back like any resume; (3) (a) every pointing word ends at a goodbye and a quote opens its own windows; (4) (a) `zwalx` = *some new ones, call them A*; (5) (a) pseudonym `-n` introduces only after a person phrase, D-70 and D-74 retired; (6) (b) the inner-subject drop restated as one control rule; (7) (a) a counted object with a set subject leaves apiece or total open, verb `-x` marks the total, and a per-member count is taught. *Decided by agent* (`simplify-reference-forms`): S1 (review later, meanings): bare `zwan` / `zwaon` / `zwanx` recall whatever holds the tag, as `zwar` does, a `-l` holder included, and are unbound over a free tag; alternative: bare `-n` recalls only a pseudonym, so `zodozel zwal vowurol. zwan vayebel.` stays rejected. S2 (review later, new learning): `zwalx` alone is *some new ones, call them A*; after a phrase a tag `-l` takes no `-x` (`zodozelx zwal`). S3 (review later, band): the per-member count (`hrubal` + `bl-` the member's kind) is taught on `number-roles.md#number-as-adverb-by-marker`, the first section with `h-N`, and collectives states only apiece or total open. S4 (autonomous): decision 6 changes prose only; the pending rows stay pending. S5 (autonomous, lint-forced): the review Pick one item tests the collective total (`vuguyolx`) against the open plain verb, since a Pick one item must keep the same content words and the review needs a collectives rule link.


**Related:** grammar [pronouns](../../grammar/beginner/pronouns.md), [plurality](../../grammar/beginner/plurality.md), [dependents](../../grammar/beginner/dependents.md), [sentence-linkers](../../grammar/intermediate/sentence-linkers.md), [more-hinges](../../grammar/intermediate/more-hinges.md), [stand-in-vowels](../../grammar/intermediate/stand-in-vowels.md), [topic](../../grammar/intermediate/topic.md), [resume-sense](../../grammar/intermediate/resume-sense.md), [tag-pronouns](../../grammar/intermediate/tag-pronouns.md), [collectives](../../grammar/intermediate/collectives.md), [stand-in-roles](../../grammar/advanced/stand-in-roles.md), [nested-dependents](../../grammar/advanced/nested-dependents.md); for comparison [in-clause-hooks](../../grammar/intermediate/in-clause-hooks.md) (hook `-r`) and [word-reach](../../grammar/intermediate/word-reach.md#past-the-period); [design-decisions.md](../../meta/design-decisions.md) (D-20, D-32, D-70, D-71, D-72, D-74, the *Channel frames* note); code [pointers.ts](../../../src/grammar/pronouns/pointers.ts), [resume.ts](../../../src/grammar/pronouns/resume.ts), [tags.ts](../../../src/grammar/pronouns/tags.ts), [topic.ts](../../../src/grammar/topic.ts), [plurality.ts](../../../src/grammar/plurality.ts), `src/grammar/dependents/`, the carry slots [discourse-slots.ts](../../../src/parse/discourse-slots.ts).

**Depends on:** `ending-grades.md`, `vowel-series.md`, `scope-traits.md`.

**Areas:** `language`

**Design authority:** the [restatements](#restate) and the [binding table](#binding) change no reading. These readings change, as the decisions settled them: (1) role pointers (`zwuzer`, `zwuzar`, `zwuder`) reach across a topic change, and `xazozor` while Azozon is the topic no longer clears anything; (2) `darth` (and the other `-rth` stand-ins, `blarth` included) and hook `-r` (`er`, `ar`, `ur`, `or`) with nothing before them read as the claim or place you both know, and a resume of a name not in the lexicon with no earlier mention (`zamananur`) reads as the person you both know instead of being rejected (`resumeUnbound` goes); (3) whole-stem resume and role pointers end at a goodbye and do not reach into or out of a quote, a resume after a goodbye falling back per (2); (4) `zwalx` becomes accepted, *some new ones, call them A*; (5) bare `zwan` / `zwaon` only recall, a pseudonym is introduced only after a person phrase (`zeyel zwan`), and D-70, D-74 and the pair-on-`-n` table go; (6) no reading change; (7) a set subject with a counted object and no verb `-x` leaves apiece or total open, verb `-x` keeps the total of one shared act, and apiece is said with a per-member count, `hrubal` + `bl-` the member's kind (`zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.`, *three cats per person*).

## Problem

Nine mechanisms read an earlier part of the talk: whole-stem resume, sense-pinned resume, role pointers, tags, bound tags, the topic pronoun, `-rth` stand-ins, hook `-r`, and the sentence-before readers (linkers, short replies). Each is a lookup with the same four parameters (a key, a selector, a window, a fallback), but each page states its own in its own words, and several cells are stated nowhere. Only role pointers reset at a topic change, and no D-id says why; that one reset brings a second rule (`xazozor` while Azozon is the topic clears pointer anchors). The fallbacks follow one principle, but no page states it, and `-rth` and hook `-r` state none. No page says whether a goodbye or a quote ends a resume or a role pointer, and the carry list on word-reach leaves out resume, pointers and tags.

The same pattern repeats for groups: `-x` is taught in nine places with slightly different wording, though collectives already lists one principle. "A stand-in goes last" is restated on four pages, and tags and pseudonyms carry host exceptions (`zwalx` rejected, a three-state `zwan`) that the noun endings do not have.

## Goals

1. One binding model: every pointing word is taught as *key + selector + window + fallback*, collected in one table, with each page keeping only its key and selector.
2. One fallback rule and stated windows for every pointing word, with the pointer reset either retired or given its reason.
3. `-x` taught once as *the set built on the word*; each other page keeps its host row and its labelled exceptions.
4. The reference pages' ending and vowel tables read as glosses of `ending-grades.md`'s and `vowel-series.md`'s principles, and their scope statements cite `scope-traits.md`'s glossary.
5. The tag and group exceptions the user chooses to retire are retired.

## Non-goals

- The ending-grade principle, the vowel series and the scope-trait glossary themselves: those epics state them; this one restates its own pages in their terms.
- The `bagayul` repeat on dependents (S7): `simplify-page-fixes` takes it.
- Hinge order at its content's place on word-reach, and the hinge row of word-reach's fixed-rule table: `scope-traits.md` restates them.
- New selector vowels on `-rth` or hook `-r` (*the other content*, *the other place*), from the audit's first bold idea: new forms, left as an idea.
- `thahul` (fault) and the hinge template: owned by `feelings-sakes-causation`.
- quote-contents and universals-domains (the bound-tag source) beyond a cited row.

## Design

### Restate the reference pages {#restate}

No reading change. Story `simplify-reference-restate`.

- **Ending and vowel tables as glosses.** On pronouns, resume-sense, tag-pronouns, topic and sentence-linkers, each ending table becomes a gloss of the principle `ending-grades.md` states: resume `-r` and tag recall `-r` as displaced (already in play), pointer `-l` as a new one of the kind, linker `-l` / `-m` as firm / middle, stand-in `-rl` / `-rm` as whole / gist. Its named exceptions (share `zwuzem`, sense-pinned `-rm`, `xan`) cite that list instead of re-arguing it. The pointer-vowel cues ([pronouns#role-pointers](../../grammar/beginner/pronouns.md#role-pointers) and its `o` / `a` / `u` sections) are restated in the join-series labels that `vowel-series.md` gives them in phonology; the tag vowels stay "only a label".
- **`-x` taught once** (audit S3). [plurality#associative](../../grammar/beginner/plurality.md#associative) states the principle where `-x` first appears: `-x` is the set built on the word, on a referent ending the anchor and associates, on a kind ending some of the kind. [collectives#where-x-sits](../../grammar/intermediate/collectives.md#where-x-sits) adds the event and property hosts (the set taken as one unit) and stays the one host table. pronouns, topic#topic-groups and tag-pronouns keep only their host row and link back. The irreducible cases are labelled as exceptions where they are taught: `awanx` (the address set), pointer `-x` over a joined list (the whole list), and the counted-object apiece rule (unless [decision 7](#od-apiece) retires it). "No `-x` on a share" is stated once, as *a share is a part, not a set*.
- **One slot rule.** "No tag, pointer or stand-in on `/ɡ/ /h/ /w/ /th/`" is stated once, as *these words point at participants*, on pronouns#role-pointers; tag-pronouns and stand-in-vowels cite it. The rejection rows stay.
- **"Stand-in goes last" from direction** (S6). [dependents#dependent-clauses](../../grammar/beginner/dependents.md#dependent-clauses) states once that a forward stand-in (`-rl`, `-rm`, `-rn`) ends its clause because its content follows. [stand-in-vowels#stand-in-back](../../grammar/intermediate/stand-in-vowels.md#stand-in-back) states the contrast: a backward one (`-rth`) sits anywhere, so a `blarth` pair may come first. [stand-in-roles#sentence-as-subject](../../grammar/advanced/stand-in-roles.md#sentence-as-subject), [nested-dependents](../../grammar/advanced/nested-dependents.md#nested-dependents) and more-hinges cite it and drop their own restatements. Order statements cite `scope-traits.md`'s order trait.
- **Linker `-r` as an ordinary resume** (S9). On [sentence-linkers](../../grammar/intermediate/sentence-linkers.md#sentence-linkers) and topic#topic-return, `xezer` is taught as resume `-r` whose fallback, with no earlier linker of the stem, is the topic return.
- **The topic pronoun is a recall** (audit bold idea 2, teaching only). tag-pronouns#naming-with-a-tag notes that `zalen` behaves as the recall of a tag the `/x/` word assigns (participant only, takes `-x`, no `-r`, no tag on it). topic.md, which comes earlier, is unchanged by this.

### The binding table {#binding}

No reading change beyond the cells decisions 1 to 3 settle. Story `simplify-reference-binding`.

- **The table.** The audit's §1 table, cut to the columns *Key*, *Selector*, *Window* and *Fallback*, one row per mechanism, goes into the carry section of `word-reach.md` once `scope-traits.md` has restructured it (that page sits after every mechanism in the reading order, so no row links forward). The windows are three: the sentence (bound tags), the topic stretch, and the conversation until a goodbye; a quote opens its own. This is the one edit to a `scope-traits.md` file, and the story names it.
- **The carry list.** word-reach's carry list gains whole-stem resume, role pointers and tags, and sentence-start `xan` among the topic's ending events (audit follow-up). The carry slots in `discourse-slots.ts` gain the matching rows, each cell citing its anchor or marked unstated as today.
- **Each page keeps its row in words.** pronouns#resume-r, pronouns#role-pointers, tag-pronouns#naming-with-a-tag, topic#topic-pronoun, stand-in-vowels#stand-in-back and the linker section each state their key, selector, window and fallback in one sentence; the table collects them.
- **One fallback rule** (S2), worded per [decision 2](#od-fallback). topic#topic-pronoun's `zalen`-in-a-cite case is restated as predicted by *a quote has its own windows*, not as an exception.
- **The topic reset** (S1), per [decision 1](#od-reset) (a): [topic#topic-resets](../../grammar/intermediate/topic.md#topic-resets) loses the pointer row and the "repeat the topic to clear anchors" rule, topic#topic-dependents stops speaking of the current stretch for pointers, and pronouns#role-pointers drops "only a topic change stops it". The parser and the carry slots stop clearing pointer anchors at an `/x/` word.
- **The name fallback** (decision 2): pronouns#resume-r states the fallback for any stem, a name included; the `resumeUnbound` row and its check in `src/parse/enforce-binding.ts` go, and the reader links an antecedent-less name resume, `darth` and `er` the way it links `zodozer` today (`anaphor:content`, or a key of its own stated on the row).
- **The windows** (decision 3): a goodbye ends whole-stem resume and role pointers, and a quote opens its own windows for them, in the parser and the carry slots as on the pages.

### Tags, pseudonyms and groups {#groups}

Grammar changes, each only as its decision settles it. Story `simplify-reference-forms`.

- **`zwalx`** (S4), per [decision 4](#od-zwalx), on tag-pronouns#naming-with-a-tag and the `tagPlural` row of `tags.ts`.
- **Pseudonym `-n`** (S5), per [decision 5](#od-pseudonym), on tag-pronouns#naming-with-a-tag and [tag-pronouns#tag-pairs](../../grammar/intermediate/tag-pronouns.md#tag-pairs), the `tagNameHeld` and `tagPairMixed` rows, D-70 and D-74.
- **Inner-subject drop** (S8), per [decision 6](#od-drop), on [stand-in-vowels#stand-in](../../grammar/intermediate/stand-in-vowels.md#stand-in) and dependents#dependent-clauses.
- **Counted object** (S10), per [decision 7](#od-apiece), on [collectives#verbs-v](../../grammar/intermediate/collectives.md#verbs-v).

## Open decisions

### 1. The role-pointer reset at a topic change {#od-reset}

Role pointers stop at a topic change ([topic#topic-resets](../../grammar/intermediate/topic.md#topic-resets)); `-rth`, hook `-r`, tags and frames do not, and no D-id gives the reason (D-20 covers how a topic is set; *Channel frames* chose no reset for frames). The reset brings its own rule: `xazozor` while Azozon is the topic counts as a change, to clear pointer anchors.

- (a) Drop the reset: a pointer reads the latest sentence with that part across the whole conversation, until a goodbye, like `-rth` and hook `-r`.
- (b) Make every recency lookup reset (role pointers, `-rth`, hook `-r`): equally uniform, at the cost of two new resets.
- (c) Keep it, and record its reason in design-decisions.

**Recommendation:** (medium) (a). The learner loses a reset row, the anchor-clearing rule and one rejection class, and every recency lookup gets one window. The cost is that `zwuzar` (*the other one*) is harder to predict after a long shift; a name or `-r` resume does that job, as it does across any distance now. (b) adds rules to remove one.

**Decided 2026-12-07 (user):** (a).

### 2. One fallback rule, and `-rth` and hook `-r` with nothing before them {#od-fallback}

The pages state fallbacks one by one: resume falls back to *the one you both know*; pointers, tags and `zalen` are not a sentence with no antecedent. `-rth` and hook `-r` state none, and the parser accepts both with nothing before them (`zazozon vezuyol darth.` and `zalazun vehohel er.` as a first sentence, checked 2026-12-07).

- (a) The audit's rule: a pointer that spells its content falls back to the shared world, a contentless one needs an antecedent. `-rth` and hook `-r` are contentless, so `darth` and `er` with nothing before them become not a sentence: a parser change and a new rejection.
- (b) Key by key: a key the shared world can hold (a stem's referent, a place, a claim both know) falls back to it; a key only the talk sets (a part in an earlier sentence, a tag, the topic slot) needs an antecedent. `darth` and `er` keep today's parse, read as *that, as we both know* and *there, the place we both know*.

**Recommendation:** (medium) (b). It is still one rule, it explains every current fallback, and it rejects nothing a learner can say today. (a) is as short, but it takes away an opening *there* and *so* that the parser accepts, and gains the learner nothing they can feel.

**Research (2026-12-07):** both rules agree on every case the pages state (resume and pinned resume fall back; pointers, tags, `zalen` and the sentence-before readers need an antecedent) and differ only on `-rth` and hook `-r`. Both also predict a fallback for a resume of a name, which the page and parser forbid: `zamananur vowurol.` as a first sentence is rejected under `resumeUnbound` ("On a name it doesn't list, `-r` needs the name earlier"), with no reason on record; the house cast resumes (`zazozor`) pass only because their stems are lexicon roots. The reader links `darth` and `er` with nothing before them to nothing today, where `zodozer` gets `anaphor:content`. `er`'s fallback (shared memory) does not compete with here-there's *there* (`em bawan`, `um bayan`, placed by the conversation's people).

**Decided 2026-12-07 (user):** (b), with the name case settled the same way: a name resume with no antecedent falls back to the person you both know, and `resumeUnbound` goes. That makes the one rule hold with no exception and is what decision 3 (a) assumes.

### 3. Resume and pointers at a goodbye and inside a quote {#od-windows}

No page says whether a goodbye ends whole-stem resume or role pointers, or whether they reach into a quote. Tags, the topic, `-rth`, hook `-r` and the addressees all end at a goodbye, and a quote keeps its own tags and topic.

- (a) Every pointing word ends at a goodbye and a quote opens its own windows. After a goodbye, `zazozor` falls back like any resume (decision 2): the one you both know, which for a name means the person.
- (b) Pointers end at a goodbye; resume reaches across it as the explicit way back; both blocked by a quote.
- (c) Whatever the engine does today, stated as is (the carry slots record it).

**Recommendation:** (medium) (a). The binding table then has one conversation window, and resume loses nothing in practice, because its shared-knowledge fallback already finds a known person. Where the engine's behavior today differs, the story states the change in its commit.

**Decided 2026-12-07 (user):** (a).

### 4. `zwalx`, a placeholder group {#od-zwalx}

Tag `-x` is allowed only on `-r` and `-n`. `zwalx` is rejected under the `tagPlural` note "a group is tagged through its plural phrase", which speaks of shares and does not explain the placeholder case.

- (a) Give `zwalx` the reading *some new ones, call them A*, so tag endings take `-x` exactly as noun endings do.
- (b) Keep the rejection, and rewrite the note to give the placeholder's own reason.

**Recommendation:** (medium) (a). One host exception goes, and a learner who knows `zodozelx` predicts `zwalx`. (b) keeps a rule whose only stated reason does not apply.

**Decided 2026-12-07 (user):** (a).

### 5. Pseudonym `-n` assigns like `-l` {#od-pseudonym}

Bare `zwan` brings a person in while tag A is free, recalls while a `zwan` holds it, and is not a sentence while a `-l` holds it (D-70); a pair on `-n` with one tag of each kind is rejected (D-74), with its own table on tag-pronouns#tag-pairs.

- (a) Assignment only: `zeyel zwan` introduces, as a phrase + `zwal` does; bare `zwan` and `zwaon` only recall. D-70 and D-74 are retired, and the pair table goes. Contradicts D-70 and D-74 as written.
- (b) Keep the state machine, labelled as an exception on the binding table.

**Recommendation:** (medium) (a). The learner drops a three-way branch and two rejection rules, and every tag letter is assigned the same way. An introduction costs one word (`zeyel`), and the pseudonym's purpose, keeping a real person's name back, is untouched.

**Decided 2026-12-07 (user):** (a).

### 6. The inner-subject drop after `dorl` / `durl` {#od-drop}

The inner subject may be dropped after a stand-in in three conditions (`dorl` / `durl`, filling the outer `/d/`, one plain `/b/`) and nowhere else; dependents says the inner sentence names its own `/z/`.

- (a) Always write the inner subject (`zuwen`, a resume): the drop goes.
- (b) Keep the drop and restate it as one control rule: an instruction stand-in's dropped subject is the one told. Same three conditions, no reading change; dependents keeps its rule, and stand-in-vowels states this as its one exception.
- (c) Widen it: any dropped inner `/z/` is the outer `/b/`.

**Recommendation:** (low) (b). *Tell X to …* is frequent, and the short form keeps it short; the restated rule is one clause a learner can apply. What would settle it: how often the drop appears in the examples (`find.mjs`) and whether learners misread it.

**Decided 2026-12-07 (user):** (b). Story `simplify-reference-forms` carries it.

### 7. Counted object with a set subject {#od-apiece}

With no verb `-x`, a set subject and a counted object read apiece, while everywhere else no verb `-x` leaves together or separately open ([collectives#verbs-v](../../grammar/intermediate/collectives.md#verbs-v)). No page gives the reason.

- (a) Leave apiece or total open with no `-x` here too, and let verb `-x` mark the total.
- (b) Keep the apiece default, and give the rule its reason on collectives.

**Research (2026-12-07):** no reason is on record. The default began as a gap fill: gap G-G27 (*apiece* / *each* with a count, no per-member count marker; commit `ed9faaed7`) offered a per-member count marker or a distributive reading on the count, and commit `0b825d3fb` took the second and deleted the row with no reason; design-decisions, solver.md, interpreter.md, the proposals and TODO.md say nothing. Findings:

- **Forcing apiece without the default.** No taught short form. What parses: `zual` + a kind with a plain verb (*one by one*, universals-domains), over a kind only, never named people; `wubam` (*respectively*) with the counted object repeated, which the solver reads as a true apiece but is clunky; two clauses; and `zazozon zalazun zal dogozelx gragel hrubal bleyel vayebel.` (*three cats per person*), which parses but is untaught: `hrubal` is taught only after an `/h/` count (`say-amounts.md#per-unit`).
- **A total, done separately.** No form today: the plain verb is apiece, verb `-x` one shared act. Under (a) the plain verb covers it.
- **Examples.** Seven have a list subject and a counted object. Four rely on apiece (collectives.md:174 and :523, review-intermediate.md:378 and :381, the last a Pick-one built on the contrast); three use `-x` for the total.
- **Code.** No grammar row encodes the rule. The solver gives apiece by accident: `Translator.members` (translate.ts) writes per-member claims for any and-list with a plain verb, so under (a) it needs a guard for a counted object.
- **Other docs.** No cheat sheet, recipe or Claritish page depends on it.

**Recommendation:** (medium-low) (a), together with teaching a per-member count (G-G27's other fix, for instance the `hrubal bleyel` form that already parses), so that verb `-x` keeps one rule and apiece keeps a form. Without a marker, (b) narrowed to and-lists, with the gap fill and the and-list per-member reading of a plain verb as its reason.

**Decided 2026-12-07 (user):** (a), with the per-member count taught: `hrubal` + `bl-` the member's kind after the counted object (`hrubal bleyel`, *per person*), which parses today. No grammar stage page teaches `hrubal` yet (only the recipe `say-amounts.md#per-unit`), so the story places it where the reading order allows, on collectives#verbs-v or a page before it. The solver's member rule (`Translator.members`) gets a guard so a counted object with a plain verb no longer yields per-member claims, and the four apiece examples (collectives and the intermediate review's Pick one) are rewritten.
