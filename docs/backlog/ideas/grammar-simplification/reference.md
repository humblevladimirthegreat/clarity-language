# Grammar audit: reference, binding, topic, plurality, dependents

Pages covered: pronouns, resume-sense, tag-pronouns, topic, plurality, collectives, dependents, sentence-linkers, more-hinges, stand-in-vowels, stand-in-roles, nested-dependents (agent summaries throughout, prose only where noted), plus word-reach#what-carries-past-a-period and in-clause-hooks (hook `-r`) for comparison. Tables: `src/grammar/pronouns/{pointers,resume,tags}.ts` (21 / 7 / 17 rows; 6 / 0 / 9 rejection rows), `topic.ts` (4 / 1), `plurality.ts` (12 / 3), `dependents/*` (45 / 8).

## 1. The pointing-back inventory

There are **nine** mechanisms that read an earlier part of the talk. Each one is a lookup with the same four parameters: a **key** (what it searches for), a **selector** (which match), a **window** (how far back, and what closes it), and a **fallback** (what happens with no match).

| Mechanism | Form | Key | Selector | Window / what ends it | Fallback (no match) | Speakers |
|---|---|---|---|---|---|---|
| Whole-stem resume | `zazozor`, `dodozer` | the stem | latest; own kind first, then any kind | whole conversation, across topic changes; page gives no end (goodbye and quote not stated) | lexicon word: *the one you both know*; name: none | either |
| Sense-pinned resume | `dodozerl` / `-rm` | stem + sense | latest of that sense | as resume | *the one you both know* | either |
| Role pointer | `zwuzer`, `zwudar` | part consonant (z/d/b) | vowel: `e` latest, `a` other, `o` this sentence, `u` unsaid | **topic stretch**: "only a topic change stops it" (goodbye not stated) | not a sentence | either |
| Tag | `zwal` … `zwar` | the tag letter | the assignment (not recency) | until reassigned or goodbye; topic change does not end it; a quote has its own | not a sentence | either |
| Bound tag | `zual gogozel zwal` | tag letter | each member in turn | its sentence + the sentences its stand-ins point to (D-72) | not a sentence | n/a |
| Topic pronoun | `zalen` | the topic slot | current topic | topic stretch; goodbye | not a sentence, **except** in a cite with no `/x/` inside (the quoted speaker's topic) | either |
| `-rth` stand-in | `darth`, `derth` | content kind (vowel) | latest of the kind | newer content of the kind; goodbye; inside a quote only the quoted words | not stated | either |
| Hook `-r` | `er`, `ur` | the landmark slot | latest landmark on an extra-noun hook | a new landmark; goodbye | not stated on the pages read | either |
| Sentence-before readers | linker, discourse hook, polar word, short reply | the sentence | the one right before | the next sentence | first quoted sentence: none | either |

Non-anaphoric neighbours with the same morphology: special pronouns `uwen` / `awan` / `ayan`, generic `eyen`, tag pseudonym `zwan`. All are a closed root + `-n`, "like a name".

**Finding A: the windows differ for no stated reason.** Of the three recency-keyed lookups (role pointer, `-rth`, hook `-r`), only the role pointer resets at a topic change (topic.md#what-a-topic-change-resets). The reset table there lists four states and leaves out tags, `-rth` and hook `-r`. No D-id explains the pointer reset. D-20 covers how a topic is set, not pointer anchors. The design note *Channel frames* chose **no** reset at a topic change for frames. The result is that the pointer is the only carried item a topic change ends. Because of that one reset, a second rule exists: `xazozor` while Azozon is already the topic counts as a topic change, so a speaker can use it to clear pointer anchors.

**Finding B: the fallbacks follow one principle, but only implicitly.** The lookups that spell a stem (resume, pinned resume) fall back to shared knowledge. The ones with no content of their own (pointer, tag, topic pronoun) are not a sentence without an antecedent. That is one rule: *a pointer that spells its content can fall back to the shared world; a contentless one needs an antecedent*. The rule fits every case except two: `zalen` in a cite, and `-rth` / hook `-r`, whose fallback is never stated.

**Finding C: the lifetime of the most basic pointers is underspecified.** pronouns.md never says whether a goodbye or a quote ends a resume or a role pointer. word-reach.md#what-carries-past-a-period says "most words stop at the period: seven things carry on". The seven are frame, topic, `-rth`, hook `-r`, sentence-before, the question's blank, and *you*. Whole-stem resume, role pointers and tags all carry past the period, but none of them is in that list.

## 2. Simplification candidates

| # | Current state | Proposal | Learner gains | Cost / risk | Conf. |
|---|---|---|---|---|---|
| S1 | Role pointers reset at a topic change; `-rth`, hook `-r`, tags and frames do not (topic.md#what-a-topic-change-resets, pronouns.md#role-pointers). Repeating the same topic (`xazozor`) works as an anchor-clearer. | **Drop the pointer reset.** A pointer reads "latest sentence with that part" across the whole conversation, like `-rth` and hook `-r`. | Removes the reset row, the "repeat the topic to clear anchors" rule, and one rejection class. All recency lookups get one window. | Pointers become ambiguous over long distances. The *other one* (`a`) gets harder to predict after a topic shift. No D-id conflicts. **Alternative:** make all three recency lookups reset, which is equally uniform. | med |
| S2 | Fallback policies appear per page (pronouns#resume-r, resume-sense#…sense, tag-pronouns "no 'one you both know'", topic#the-topic-pronoun, pronouns#role-pointers) | State **one** rule: a stem-spelling pointer falls back to the shared referent, and a contentless pointer needs an antecedent. Settle `-rth` and hook `-r` under the same rule (contentless, so not a sentence). Move the `zalen`-in-cite case to quote-contents as "a quote has its own unseen topic". | Five statements become one, two gaps close, and one exception moves to where quotes are taught. | `zalen` in a cite stays a real exception, but it is predicted if a quote opens its own topic window. | high |
| S3 | `-x` is taught in 9 places (plurality ×2, collectives ×6, topic#groups-as-the-topic, tag-pronouns, pronouns). Readings: associates on `-n` / `-r` / pointer / tag; indefinite set on `-l` / `-m`; collective on `/v/` / `/ɡ/`; address set on `awanx`. | One principle, already latent in collectives#every-word-that-takes-x: **`-x` = the set built on the word**. On a referent ending it means anchor + associates. On a kind ending it means some of the kind. On an event or property it means the set taken as one unit. Teach it once, and give each page only its host row. | The core rule is stated once, and the other pages stop restating it in slightly different words. | Some exceptions remain irreducible (see §3): `awanx`, a pointer over a joined list, the counted-object apiece rule. | high |
| S4 | Tag `-x` is allowed only on `-r` / `-n`. `zwalx` (placeholder group) is rejected under the share note "a group is tagged through its plural phrase" (tags.ts, open). | Let `zwalx` = *some new ones, call them A*, so that `-lx` reads as on a noun (an indefinite group). | One host exception gone. Tag endings then match noun endings exactly. | A new reading, so a decision is needed. The current note covers shares and does not justify the placeholder case. | med |
| S5 | Pseudonym `-n` has its own state machine: bare `zwan` brings a person in when the tag is free, recalls when a `zwan` holds it, and is not a sentence when a `-l` holds it (D-70). Mixed pairs are rejected (D-74), and so is a tag on a fence (D-71). Pairs on `-n` add two more cases. | Make `-n` assign the way `-l` does: `zeyel zwan` (person phrase + `zwan`) introduces, and bare `zwan` / `zwaon` only recalls. | Removes the free/held branching, D-70 and D-74 (two rejection rules), and the pair-on-`-n` table. | A bare `zwan` can no longer introduce, so an introduction costs one word (`zeyel`). The pseudonym's privacy purpose (compassion) is kept. Conflicts with D-70 / D-74 as written. | med |
| S6 | "Stand-in goes last" is stated on dependents#dependent-clauses, dependents#because-although, stand-in-roles#a-whole-sentence-as-the-subject and nested-dependents. word-reach's fixed-rule table lists "a *because* or *if* hinge keeps its clause last". stand-in-vowels#pointing-back adds that a `blarth` pair may come first. | Derive all of these from one trait, **direction**: a forward pointer (`-rl`, `-rm`, `-rn`) ends its clause because its content follows; a backward one (`-rth`, `bl-` noun) sits anywhere and follows text order. Then remove the hinge row from word-reach's fixed-rule table, since text order already predicts it. | Four restatements and one fixed-rule exception collapse into one trait. | None. This is a restatement and needs no grammar change. | high |
| S7 | dependents.md#which-noun (L31–37) teaches repeating the **same `-l` word** (`zagayul vehohel. zazozon vezuyol bagayul.` = *the guard*). pronouns.md#resume-r (L29, L90) says `-l` again = **a new one** (`zodozel … zodozel …` = a second dog). | Use `bagayur` in dependents#which-noun and point to resume `-r`. | Removes a direct contradiction on a beginner page. | None. | high |
| S8 | Inner-subject drop after a stand-in has three conditions (`dorl` / `durl` telling *not to*, filling the outer `/d/`, one plain `/b/`) and is otherwise forbidden (stand-in-vowels#stand-in-vowels). dependents#dependent-clauses says the inner sentence "names its own `/z/` even where English drops it". | Either always write the subject (`zuwen`, resume `-r`), or state the drop as a general control rule: a dropped inner `/z/` = the outer `/b/`. | One three-part exception gone, and the beginner rule then holds without exception. | Loses a short form for *tell X to …* (rule cost against brevity, not meaning). | low |
| S9 | Linker `-r` resumes a linker. With no earlier linker of the stem, `xezer` is a topic return. `xan` / `xun` at sentence start = `xevewom` (+ denial). | No change to the grammar. Tag `/x/` + `-r` as an ordinary resume whose shared-knowledge fallback is the topic return, so S2 predicts it. | One special case is explained by the general rule. | None. | med |
| S10 | Set subject + counted object: with no verb `-x`, the count goes to each member (apiece), although elsewhere no verb `-x` leaves the reading open (collectives#verbs-v-collective). | Leave apiece/total open with no `-x` here too, and let `-x` mark the total. | One exception gone. | Loses a default reading for counts, a precision cost. The rationale is not stated. | low |

## 3. Trait tagging

Trait dimensions used: **Reach**, **Order**, **Box**, **Owner**, **Carry** (from word-reach), plus four new ones that recur in this cluster:

- **Key**: what a pointing word searches for (stem / part / tag letter / slot / content kind).
- **Fallback**: `shared` (the referent both speakers know) or `none` (not a sentence).
- **Direction**: back (anaphoric) or forward (the content follows; the word ends its clause).
- **Slot class**: participant-only (`/z/ /d/ /b/`) or any role letter.

| Feature | Key | Window / Carry | Fallback | Direction | Slot class | Endings (grade meaning) | `-x` | Box | Owner |
|---|---|---|---|---|---|---|---|---|---|
| Whole-stem resume `-r` | stem | conversation | shared | back | any | `-r` same, `-rl` / `-rm` pin sense | associates | reads into dependents; quote: unstated | speaker |
| Role pointer | part | topic stretch (S1) | none | back | participant (table also allows other part letters) | `-r` same, `-l` new one, `-m` share | associates / list group; none on `-m` | reads into dependents | speaker |
| Tag | letter | until reassigned / goodbye | none | back (`-l` assigns) | participant | `-l` assign/new, `-r` recall, `-m` share, `-n` pseudonym | on `-r` / `-n` only (S4) | quote own | speaker |
| Bound tag | letter | sentence + its dependents | none | back | participant | as tag | — | crosses into stand-in content | — |
| Topic word `/x/` | (sets slot) | until next topic, `xevewom`, `xavedam`, sentence-start `xan`, goodbye | `-r` with no match → introduce reading | — | `/x/` only, sentence start | `-l/-m/-n` introduce, `-r` return | yes | never in dependent, join or aside; quote own | speaker (own act on the talk) |
| Topic pronoun `zalen` | topic slot | topic stretch | none (cite exception) | back | participant | `-n` only (`-l` / `-m` = the root *star*) | adds associates | reads into dependents | speaker |
| `-rth` stand-in | content kind | until newer content of the kind | unstated | back | participant (+ `bl-`) | — | — | quote-local | speaker |
| Forward stand-in `-rl/-rm/-rn` | — | rest of sentence | — | **forward** | participant (+ `bl-`, `/v/` for `-rn`) | `-rl` whole, `-rm` gist | — | content = its own box | holder (content not asserted) |
| Hook `-r` | landmark slot | until a new landmark | unstated | back | extra-noun hook | — | — | — | speaker |
| Hinge (`th` / `h` / `g`) | — | clause | — | forward with `blarl`, none with a `bl-` noun | `th` stance, `h` event, `g` noun | `-m` base, `-l` stricter (`thohel`, `herol`, `thoval`), `-r` share (`thahur`) | — | covered by earlier whole-claim words | `th` speaker, `h` / `g` holder |
| Sentence linker | sentence before | next sentence | `-r` → topic return | back | `/x/` start | `-m` middle, `-l` firm | none | keeps prior act | speaker |
| Specials / generic / pseudonym | — (deictic) | turn (`awan`) / none | — | — | participant | `-n` | specials yes, `eyen` no | — | speaker |

### Rules that traits fully predict, so a page can state them once

- **Position of stand-ins and hinge pairs.** *Direction = forward* places them last, and *Order = text* then makes an earlier whole-claim word cover them. `blarth` can come first because *direction = back*. (S6)
- **"Not a sentence with no antecedent"** for pointer, tag `-r` / `-m`, and topic pronoun, and **"the one you both know"** for resume. *Fallback* follows from *Key* (S2).
- **No tag, pointer or stand-in on `/ɡ/ /h/ /w/ /th/`** (tagSlot rows, pointers.ts L248, D-32). *Slot class = participant*: one rule instead of three rejection rows.
- **No `-x` on a share** (`dwamx`, `zwaemx`, pointer `-m` + `x`). A share is a part, and a part is not a set. Stated once as *`-x` needs a referent or kind*.
- **No new-one `-l` with `u` or after a special pronoun**: `-l` copies a kind, and an unsaid filler or a conversation role has none.
- **The `l` / `m` grade**: `-rl` / `-rm` on stand-ins (whole / gist), on pinned resume (concrete / abstract sense), on linkers (firm / middle), on `hewul` / `hewum` (strict / everyday), and on hinges (`thohel` / `thohem`). These are all *closed vs open*, already Ageben's general grade, so no page needs to re-teach it.
- **No tag on specials, generic, topic pronoun or a tag** (tagPronoun). Each of these already has *Key = fixed slot*, so a label would duplicate it.
- **Topic words never in a dependent, join or aside**: *Owner = speaker's own act on the talk*, and a dependent's owner is the holder (D-20).

### Irreducible exceptions (still taught per feature)

- `zalen` in a cite = the quoted speaker's unseen topic.
- `awanx` = the address set (calls add to it; with no call, everyone else), not *listener + associates*. Clusivity is the purpose, so keep it but label it an exception.
- Pointer `-x` over a joined list = the whole list.
- Pseudonym free/held branching (unless S5 lands).
- `thovam blurl` / `thohem blurl` (*so that not*, *unless*) are the only hinge pairs that take a non-`a` stand-in by default. This is predicted by the stand-in vowel (`u` = to avoid), so it is arguably not an exception, but the page frames it as one.
- `thahul` (*because*, fault) breaks the hinge `-l` = stricter pattern (`thohel`, `thebel`, `herol`, `thoval`). Low confidence: owned by fault.md.
- Closed-root `-r` as a light scale end (`thomar`, `thagor`) is not a resume.
- Counted object: apiece with no verb `-x` (S10).
- Inner-subject drop after `dorl` / `durl` (S8).

## 4. Quick wins

1. **Fix dependents.md#which-noun** to use resume `-r` (`bagayur`) and link pronouns#resume-r (S7). It currently teaches a form that pronouns.md says means *a second guard*. High confidence.
2. **One binding table**, the §1 table cut to Key / Selector / Window / Fallback, on pronouns.md (or word-reach.md#what-carries-past-a-period). Add resume, role pointers and tags to the carry list, state the goodbye and quote ends for resume and pointers, and state the fallback rule for `-rth` and hook `-r`. topic.md's reset table then becomes one column of it. This settles no new grammar except the unstated windows, which need a ruling (S2, Finding C).
3. **Retire the hinge row** from word-reach's "own rule" table: forward direction plus text order predicts it (S6).

## 5. Bold ideas

1. **One binding model with four traits.** Teach every pointing word as *key + selector + window + fallback*, with three windows only: sentence (bound tags, *every*), topic stretch, and conversation-until-goodbye. Recency keys (part, content kind, landmark) share one window (S1). The nine mechanisms then become nine short table rows instead of four pages of prose. Each page keeps only its key and selector. The selector vowels `e / a / o / u` could in principle extend to `-rth` and hook `-r` (*the other content*, *the other place*), which would give one selector system. That would mean new forms and is low confidence.
2. **Topic pronoun = a tag the `/x/` word assigns.** `zalen` already behaves like a tag recall: participant-only, takes `-x`, no `-r`, no tag on it. Teach the topic word as "assigns the topic tag" and `zalen` as its recall. The topic page then keeps only what is irreducible: position (sentence start), owner (speaker's act), the window (until the next topic change), and person topics fixed at set time. Medium confidence for teaching; no form change.
3. **Assignment-only pseudonyms** (S5): every tag letter, `-n` included, is assigned by a phrase or a bare first use, and the held/free state machine with its two D-ids goes. Medium confidence.

## 6. Follow-ups (outside the audit's scope)

- dependents.md L31–37 contradicts pronouns.md L29 / L90 (S7).
- tags.ts `tagPlural` row: the note speaks of shares, but its reject list includes the placeholder `zwalx` (L240 area), so the note does not explain that rejection.
- word-reach.md#what-carries-past-a-period omits sentence-start `xan` from the topic's ending events (sentence-linkers says it clears the topic).

## Not covered

Prose of the Practice sections. in-clause-hooks beyond the hook-`-r` summary. quote-contents and universals-domains (the bound-tag source).
