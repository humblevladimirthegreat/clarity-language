# Simplify speech moves, questions and spans

**Status:** READY, 2026-12-07. Drawn from the idea `grammar-simplification.md` and the audit `grammar-simplification/speech-questions-spans.md`. Decided 2026-12-07 (user): decision 1 (c), two polar words in a row, the same word or two different ones (*yes and no* is a real answer); decisions 2, 3, 4 and 5 (a), recommendations applied. No open decisions. *Decided by agent* (`simplify-speech-spans-boxes`, review later, 2026-12-12): the span pages before `word-reach.md` (`spans`, `spans-as-words`, `quote-contents`, `scope-islands`, `tone-marks`) state their box's traits in words and link the closed box at `spans.md#writing`, not `word-reach.md#boxes`, which comes later on the reading path and so fails the forward-link lint the story's Definition of Done requires; only `span-nesting.md` (Advanced) links `word-reach.md#boxes`. No `word-reach.md` row was added: the opaque span and the span as a noun are the cite's closed box, and nesting adds no box.


**Related:** grammar [speech-moves](../../grammar/beginner/speech-moves.md), [firm-soft](../../grammar/beginner/firm-soft.md), [more-turn-words](../../grammar/intermediate/more-turn-words.md), [speech-manner](../../grammar/intermediate/speech-manner.md), [tone-marks](../../grammar/intermediate/tone-marks.md), [questions](../../grammar/beginner/questions.md), [polar-inventory](../../grammar/intermediate/polar-inventory.md), [fill-ask-roles](../../grammar/intermediate/fill-ask-roles.md), [fill-ask-jobs](../../grammar/beginner/fill-ask-jobs.md), [spans](../../grammar/beginner/spans.md), [spans-as-words](../../grammar/intermediate/spans-as-words.md), [quote-contents](../../grammar/intermediate/quote-contents.md), [scope-islands](../../grammar/intermediate/scope-islands.md), [span-nesting](../../grammar/advanced/span-nesting.md); the reach glossary [word-reach](../../grammar/intermediate/word-reach.md#boxes); meta [design-decisions.md](../../meta/design-decisions.md) (D-31, D-59, D-23), [site-redirects.md](../../meta/site-redirects.md), [grammar-tables.md](../../meta/grammar-tables.md); code [speech tables](../../../src/grammar/speech/more-turns.ts) (with `turns.ts`, `tone.ts`, `frames.ts`), [question tables](../../../src/grammar/questions/polar.ts) (with `core.ts`), [span tables](../../../src/grammar/spans/core.ts) (with `words.ts`, `islands.ts`), [fill-ask.ts](../../../src/grammar/fill-ask.ts), [site-redirects.json](../../../scripts/site-redirects.json), [reading-order.ts](../../grammar/.vitepress/lib/reading-order.ts).

**Depends on:** `ending-grades.md`, `vowel-series.md`, `scope-traits.md`.

**Areas:** `language`

**Design authority:** Restatements with no reading change: the turn-edge template ([turn-edge](#turn-edge)), stacked act words as one rule and table ([stacked-acts](#stacked-acts)), the intensity table for `/y/` words ([intensity](#intensity), its restating half), the `/y/` endings split ([endings-split](#endings-split)), reply-opening `yul` ([reply-yul](#reply-yul)), the span pages in the box traits ([boxes](#boxes)), the mention marker's adjacency taught with its reason ([mention](#mention)), short replies stated by owner ([short-replies](#short-replies)), and `speech-manner.md` folded into `tone-marks.md` behind a redirect ([fold-manner](#fold-manner)). One change of form and reading: two polar words in a row become well formed, with D-31 amended ([polar-doubling](#polar-doubling)): the same word twice (`yaol yaol`, `yuol yuol`) reads as insisting; two different words read as stacked acts, the first the answer and the second qualifying it (`yaol yuol` *yes, but partly no*; `yaol yuel` *true, but no thanks*). No other form or reading changes, and the parser's accept / reject behavior changes only there.

## Problem

The closed `/y/` words (calls, reactions, act words, polar words) are taught across six pages, and each page restates where its word goes at the turn's edge, how to insist on it and what its ending means. A learner meets about six placement statements, four intensity devices and two meanings of the `/y/` endings, and can't tell which parts are one rule and which are true exceptions. Stacked act words take five sections on `more-turn-words.md`, though every pair's reading follows from one rule (the first word is the real act, the second how it sounds). The span pages each describe their box's permeability in their own words, while `word-reach.md` holds the full matrix. A few spots carry a context-split meaning (the mention marker, reply-opening `yul`) or a page with no rule of its own (`speech-manner.md`).

## Goals

1. One turn-edge template on `speech-moves.md`; every later `/y/` page adds only its own slot filler.
2. Stacked act words taught as one rule plus one table of named pairs; no pair loses its reading.
3. Intensity on `/y/` words stated once, as a table, with the polar exception either removed or given its reason.
4. The `/y/` ending split stated once, as a gloss of epic A's principle.
5. Each span page states its box by the trait values of epic C's glossary and cites it, keeping only its own exceptions.
6. The open items (polar doubling, mention marker, short-reply carry, the speech-manner page) put to the user with a recommendation.

## Non-goals

- `?` defined twice (S1) and the polar-inventory Cue column (S5): lone story `simplify-page-fixes`.
- The `stacked-acts` pair exception in `src/parse/scope-profiles.ts` and the box-kind names: epic `scope-traits.md`. This epic restates its pages in those terms only.
- The ending and vowel principles themselves: epics `ending-grades.md` and `vowel-series.md`. This epic glosses them on its pages.
- The claritish `tone-marks.md` track.
- A degree word on act or polar words (`reserved.wOnActOrPolar` stays).
- Routing reply-opening `yul` through `yuel`: it would take a reading from `yul`, and nobody has checked what `yuel` before a body already means.
- Aligning every family's `inShortReply` with layer (parent question 5(d)); the holder row is weighed only under [short replies](#short-replies).
- Whether `|` or `#` closes an island (the audit's open question): no page states it; a later idea.

## Design

### Turn edge, stacked acts, intensity, endings, `yul` (story `simplify-speech-spans-turn-words`)

#### One turn-edge template {#turn-edge}

Audit S3; no reading change. [speech-moves](../../grammar/beginner/speech-moves.md#vocative) gains one template: `[call / reaction / y-span]* [hook] (act [act] | polar) body`, with the rule that a `/y/` word after the body starts a new turn. It states D-59 (at most two act words, nothing between them) and D-31 (a polar word takes no act word after it) as two of its slots. The beginner page shows only the slots a beginner has met; [firm-soft](../../grammar/beginner/firm-soft.md#firm-or-soft-act), [more-turn-words#stacked-acts](../../grammar/intermediate/more-turn-words.md#stacked-acts), [polar-inventory](../../grammar/intermediate/polar-inventory.md#the-six-polar-words) and [spans#y-spans](../../grammar/beginner/spans.md#y-spans) each add their slot and cite the template, in place of their own placement sentences. The forward-link lint decides which slots the template names on the beginner page. Each page's `Fix it` drills then test one rule.

#### Stacked act words as one rule {#stacked-acts}

Audit S4; no reading change. On `more-turn-words.md`, #stacked-acts, #rhetorical, #quiz and #stacked-questions become one section: the rule (first word = the real act and sets the body's order; second word = how it sounds; each ending grades its own word; a written `yal` is required because otherwise the second word becomes the act) and one 4×4 table of pairs, each cell with its English name (rhetorical, quiz, *Must you?*, house rule, …) and whether an answer is owed. #doubled-act stays as the table's diagonal and is cross-linked from [intensity](#intensity). The extra `?`-on-stack rule goes once S1 has landed in `simplify-page-fixes`; until then it stays. Retired heading ids get their inbound links retargeted (pages, the `src/grammar/speech/more-turns.ts` anchors, `scripts/lib/test-doc-reads.json`), with no silent `<a id>` kept.

#### Intensity on `/y/` words, one table {#intensity}

Audit S2, parent idea 10(a). The restating half needs no decision: one table on `more-turn-words.md` (cited from speech-moves and polar-inventory) lists each `/y/` word kind and how it insists: act word doubled (`yul yul`) or `!`; polar word `!!` (`!!yael`); reaction a degree word (`welazem yemem`), since it is a content word; call none (`turnWordModifier`). The polar row then either gains doubling or keeps D-31's ban with its reason; that is open decision 1, carried out in story `simplify-speech-spans-replies`.

#### The `/y/` endings split, stated once {#endings-split}

Audit S10; no reading change. Epic A's exception list names the `/y/` root-word endings and `/y/` + `-n` calls. [firm-soft](../../grammar/beginner/firm-soft.md#firm-or-soft-act) states once that closed vowel words (act, polar) grade how you hold the act with `-l` / `-m` / `-r`, while root words (reactions) keep their root's endings and `-n` makes a call, citing epic A's home section; [polar-inventory#polar-endings](../../grammar/intermediate/polar-inventory.md#polar-endings) and speech-moves' reaction section cite it in place of their own tables.

#### Reply-opening `yul` {#reply-yul}

Audit S9; no reading change. [questions](../../grammar/beginner/questions.md#fill-ask-r) states `yul` + a citation as one reading, *don't let it be X* for whatever is at hand: after a fill-ask, what is at hand is filling the blank, so it rules X out and fills nothing; anywhere else, it is doing something with X. The two-case sentence becomes one rule with two examples.

### Spans in the box traits (story `simplify-speech-spans-boxes`)

#### Each box states its traits {#boxes}

Audit S6 and Table B; no reading change. Once epic C's glossary lands, each span page states its box's trait values in C's terms and cites C's box section (today [word-reach#boxes](../../grammar/intermediate/word-reach.md#boxes)): the cite and opaque span in [spans#writing](../../grammar/beginner/spans.md#writing) and [spans#loans](../../grammar/beginner/spans.md#loans), the aside in [spans#asides-th](../../grammar/beginner/spans.md#asides-th), the quote in [quote-contents](../../grammar/intermediate/quote-contents.md#quote-acts) (#quote-acts and #topic-quotes restate the closed box and shrink to its exceptions), the span as a noun in [spans-as-words#span-noun](../../grammar/intermediate/spans-as-words.md#span-noun), the island in [scope-islands](../../grammar/intermediate/scope-islands.md#scope-islands), nesting in [span-nesting#nesting](../../grammar/advanced/span-nesting.md#nesting). Kept as named exceptions, each with its stated reason: the island's no letter, one per clause, no nesting, one phrase and spoken breaks; the aside's `zawan`, no pointer back to it and no topic word (D-20); the channel carrying into every box but a quote; a citation reply only for `zar` / `dar` (D-65). The *slot vs comment* note (a box that fills a role takes role letters; an aside takes only `g w h th`) is stated on spans#pos as the reason for the letter sets. [tone-marks](../../grammar/intermediate/tone-marks.md#showing-your-tone) states a mark before a bracket or brace as covering the box, by tone reach. `spans-as-words#one-of-a-title` shows `@` / `^@` beside `-n` / `-ln` as a two-row table. Any trait row a span family needs goes into `src/grammar/spans/` only as epic C's row fields define it.

### Grammar changes (stories `simplify-speech-spans-replies` and `simplify-speech-spans-fold-manner`)

#### Polar doubling {#polar-doubling}

Per open decision 1 (c): two polar words may stand in a row, as two act words may (D-59), with nothing between them and at most two. The same word twice (`yaol yaol`, `yuol yuol`) reads as insisting, like `yul yul`, and the intensity table's polar row gains it beside `!!`. Per open decision 5 (a), two different words (`yaol yuol`, `yael yuel`, `yaol yuel`) read as stacked acts do: the first word is the answer, the one a check-back asks about and a later turn holds the speaker to; the second qualifies it, pulling the other way on the same point (`yaol yuol` *yes, but partly no*; `yuol yaol` *no, but partly yes*) or answering another point (`yaol yuel` *true, but no thanks*; `yuol yual` *no, and the question doesn't apply anyway*). Each ending grades its own word. D-31 keeps only its ban on a polar word before an act word (*an answer and then a question are two turns*) and on a topic-only question. `src/grammar/questions/polar.ts` (`polarOrder`), its parser rule, the reader's polar answer and D-31's entry change; `questions#polar-particle` and `polar-inventory` teach it, and the check-back section says which word of a pair a check-back asks about.

#### Mention marker {#mention}

Audit S7; [spans-as-words#mention](../../grammar/intermediate/spans-as-words.md#mention); no reading change. Per open decision 2 (a): the reading and the *only directly before a span* clause stay, and the section gives the reason: the *letters* adjective on a span, which is already a string of letters, can only pick out its spelling, while on any other noun it means *lettered* (`glegol zodozel`, a dog with letters on it). `glegon` follows the same reason for a name. The `overlay.mention` rows in `src/grammar/spans/words.ts` stay; only their notes and anchors change.

#### Short replies by owner {#short-replies}

Audit S8 and bold idea 3; [fill-ask-jobs#short-replies](../../grammar/beginner/fill-ask-jobs.md#short-replies). The carry list becomes one rule in epic C's **owner** trait: a short reply re-says the sentence before it with the speaker's own words dropped (act word, remarks, stance), then slots its words in by letter; replace-vs-add, `/w/` targeting, the skip over clause-less sentences and the citation exception stay as stated. No reading change. Per open decision 3 (a), the owner rule is the one `word-reach.md#whose-it-is` states: a holder's seam word is **speaker**-owned (it says how the speaker knows the holder's view), so it is dropped like the act word, as today, with no named exception; a reply that keeps the holder's frame says a seam word of its own (`yel zahelan theyomazozon vudurul. zalazun theyomazozon.`). The section shows that pair. `src/grammar/knowing/holder.ts` (`inShortReply: "dropped"`) and the reply code do not change.

#### Fold speech-manner {#fold-manner}

Audit S11; no reading change. Per open decision 4. Under (a), `speech-manner.md`'s one section moves to `tone-marks.md` as *Saying your tone in words* (ids kept as `speech-manner`), its practice items merge into the tone-marks practice, the page is deleted, `scripts/site-redirects.json` gains a `pageMoves` row (`/grammar/speech-manner.html` → `/grammar/tone-marks.html#speech-manner`), the sidebar item in `reading-order.ts` goes, and every link retargets: `cheat-sheets/talking.md`, `say-reasons.md`, `review-intermediate.md`, `advanced/numeric-derivation.md`, the anchors in `src/grammar/speech/more-turns.ts` and `src/grammar/feelings/more.ts`, the cites in `src/realize/`, `src/interpret/`, `src/parse/scope.ts`, and `scripts/lib/test-doc-reads.json`.

## Open decisions

1. **Polar doubling (D-31)**: Act words insist by doubling (`yul yul`, D-59), but polar words cannot (`yaol yaol` is rejected by `polarOrder`); they insist only with `!!`. D-31's reason, *a polar word is one answer*, holds for two different polar words (`yael yuel`) but not for the same word repeated. Options: (a) allow the same polar word twice, read as insisting, and amend D-31 to ban only two different polar words; `!!yael` stays as a second way; (b) keep the ban and add D-31's reason to the intensity table's polar row; (c) also allow pairs of different polar words, read like stacked acts (bold idea 2).
   **Recommendation:** (medium) (a). One rule, *say a closed `/y/` word twice to insist*, covers act and polar words alike, and *no, no* is how a speaker already insists; it adds no new reading, only the act words' own. (c) would give answers that sound like other answers, a payoff nobody has shown. Contradiction class: it amends D-31.
   **Decided 2026-12-07 (user):** (c). *Yes and no* is a real answer, so two different polar words are allowed as well as the same word twice. How a different pair reads is decision 5.

2. **Mention marker**: `glegol` directly before a span means *the word as spelled*; anywhere else it is the ordinary adjective *lettered*. Options: (a) keep the reading and the adjacency, and teach why: the *letters* adjective on a span, which is already a string of letters, picks out its spelling; (b) drop the clause, so `glegol` is always the ordinary adjective and *lettered "odoze"* is the mention by composition (the `overlay.mention` rows in `src/grammar/spans/words.ts` go); (c) leave the page as it is.
   **Recommendation:** (low) (a). It gives the learner the reason with no change. (b) holds only if `glegol zodozel` (*lettered dog*) and `glegol z[odoze]` really compose alike, and the audit did not check it; a parse of both, and a look at what the reader makes of `glegol zodozel`, would settle it.
   **Parsed 2026-12-07:** `glegol z[odoze]` parses as `gl-MENTION` (the overlay), `glegol zodozel` as `gl-letters`; *lettered* on a dog means letters on it, so (b) would need a reader rule for *letters + span* and only moves the adjacency. Away from a span `glegon` parses as a name adjective (`gl-Egon`), so (b) would also lose the name mention. (a) firms to medium.
   **Decided 2026-12-07 (user):** (a).

3. **Short replies: does a holder's `/th/` word carry?** Today every `/th/` word is dropped from what a short reply carries (`inShortReply: "dropped"` on the holder rows). Under the owner rule, a holder's seam word is not the speaker's, so it would carry. Options: (a) owner rule, with holder `/th/` words kept as a named exception (no reading change); (b) owner rule with no exception: a reply after a holder sentence keeps the holder's frame (*Does Azozon think Ahelan left? Alazun.* = Azozon thinks Alazun left); (c) keep the list as written.
   **Recommendation:** (low) (b). It matches how an English speaker hears such a reply and leaves the rule with no exception; but it changes what existing replies mean. A `find.mjs` count of short replies after a holder sentence, and their English glosses, would settle it; if no example depends on the drop, (b) is free.
   **Revised 2026-12-07:** the premise above is out of date. The owner glossary landed by `scope-traits.md` (`word-reach.md#whose-it-is`) makes the seam word itself **speaker**-owned (it says how the speaker knows the holder's view), so the owner rule drops it with no exception, as today: (a) needs no named exception. The reader confirms today's drop (`yel zahelan theyomazozon vudurul. zalazun.` reads the reply as the plain claim *Alazun left*), and that a reply keeps the frame by saying its own seam word (`… zalazun theyomazozon.` reads under Azozon's view). (b) would split the seam word against the glossary and change readings. Recommendation now (medium) (a).
   **Decided 2026-12-07 (user):** (a), as revised.

4. **Fold `speech-manner.md`**: The page holds two stance words (`thagebem`, `thavewom`) and no rule of its own: it is the ordinary `/th/` vs `/h/` contrast, and its one contrast is with tone marks. Folding changes a public URL and the sidebar. Options: (a) fold it into `tone-marks.md` with a redirect; (b) fold it into `feelings.md#speaker-attitude`, where plain `/th/` speaker attitude is taught (a page of the feelings cluster, so that epic must land first); (c) keep the page.
   **Recommendation:** (medium) (a). The learner reaches *frankly* from the voice-vs-words contrast that the page already draws, on a page of this cluster, and the redirect keeps old links working. (b) is defensible as the mechanism's home but puts a speech-manner section among the feelings roots.
   **Decided 2026-12-07 (user):** (a).

5. **How two different polar words read** (opened by decision 1 (c)): `yaol yuol`, `yael yuel`, `yaol yuel` and the like are now well formed. Options: (a) as stacked acts: the first word is your answer, the one a check-back asks about and a later turn holds you to; the second qualifies it, pulling the other way on the same point (`yaol yuol` *yes, but partly no*; `yuol yaol` *no, but partly yes*) or answering another point (`yaol yuel` *true, but no thanks*; `yuol yual` *no, and the question doesn't apply anyway*); order matters; (b) as two equal answers: `yaol yuol` = *yes and no*, partly true and partly false, with no lean; order is free, so `yuol yaol` is a second spelling of the same answer; (c) allow only the two opposite pairs on one point (`yaol` / `yuol`, `yael` / `yuel`, either order), read as (b), and reject other mixes.
   **Recommendation:** (medium) (a). It is bold idea 2's one rule for closed `/y/` words, so a learner who knows stacked acts already knows it; order gets a meaning instead of being a free variant; and the lean it adds is what English speakers add when they say *yes and no* and go on to explain (*yes and no: mostly yes, but…*). (b) leaves half the pairs as duplicates, and (c) rejects mixes such as *true, but no thanks* that have an obvious reading.
   **Decided 2026-12-07 (user):** (a).
