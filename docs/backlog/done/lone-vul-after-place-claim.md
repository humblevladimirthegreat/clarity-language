---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ]
}
---
Written at the user's request of 2026-12-16 from the idea `lone-vul-after-verbless-claim.md` (a follow-up of story `rulings-predication-questions`, phase 3), which this story replaces. User decisions, 2026-12-16: a place claim is denied with `blul` on its landmark; a lone `vul` reply denies it the same way; the gaps found while settling that (the shared-`/ɡ/` list reply, and whole-list denial of a landmark list) are fixed in this story.

**Design authority:** the grammar pages: [short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) for what a lone `vul` reply does, [extra noun](../../grammar/beginner/hooks.md#extra-noun) for place claims, [denying with a join](../../grammar/beginner/joins.md) for the `u` join, and [denying a whole list](../../grammar/intermediate/set-joins.md#and-or-and-denying-a-whole-list) for *not both*. How a row holds a rule is [grammar-tables.md](../../meta/grammar-tables.md#changing)'s.

## Problem

[Short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) teaches a lone `vul` after a claim with a verb (the verb is denied) and after a claim with a `/ɡ/` word (the `/ɡ/` word is denied). After a place claim (noun, no verb, hook plus `bl-` landmark: `zazozon el blohahal.` *Azozon is at the house*) it says nothing, and no page teaches how to deny a place claim in one sentence at all. The reader leaves the reply unread, with no error:

- `node scripts/reading.mjs "zazozon el blohahal. vul."` → the reply reads `claim verb list vul()`, with nothing carried. `rebuildReplies` in [`src/interpret/read-reply.ts`](../../../src/interpret/read-reply.ts) returns when the claim before has no verb and not exactly one predicate, and a place claim keeps its hook as a `detail place`, not in `claim.predicate`.

The same early return drops a claim the page already covers, a list whose members share a `/ɡ/` word:

- `node scripts/reading.mjs "zoledel zagedal zal gerulol. vul."` → the reply reads `claim verb list vul()`. `verblessClaim` in [`src/parse/verbless.ts`](../../../src/parse/verbless.ts) counts the claim as one with a `/ɡ/` word, so the page says the reply denies it, but its `/ɡ/` word is the list's shared word, not a `claim.predicate`.

Denying a whole landmark list (*not both the house and the station*) fails when the list's join is bare, though a bare join is how a landmark list is taught to close:

- `node scripts/parse.mjs --rejections "zazozon el blohahal blezahol bal blul."` → `ERROR [blNoHost] blul: a bl- word completes the /ɡ/ /h/ or /th/ word right before it, …` (row `reserved.blNoHost`, [`src/grammar/clause/core.ts`](../../../src/grammar/clause/core.ts)). With a `bl-` join it parses: `zazozon el blohahal blezahol blal blul.` reads `blul(blal(blohahal, blezahol))`.

## Goals

- A place claim is denied in one sentence by a `u` join on its landmark, `blul`, as a `/ɡ/` claim is by `gul`.
- A lone `vul` reply has one rule: it adds the `u` join of the predicate's own letter to the sentence before. After a verb it adds `vul`, after a `/ɡ/` word or `/ɡ/` list `gul`, and after a place claim `blul` on its landmark, exactly as the one-sentence form places it.
- A verbless claim always has exactly one predicate for the reply to deny, and a test fails if one ever has none or several, instead of the reader dropping the reply.

## Design

- **The one-sentence form.** `zazozon el blohahal blul.` *Azozon isn't at the house.* It parses today as `el of list blul(blohahal)`; only its teaching and its reading (decision 1) are new. `blul` closes the whole top-level landmark phrase, with any hook hosted on the landmark: `zazozon el blohahal al blezahol blul.` reads `blul(blohahal {al of blezahol})`, *not at the house at the station*. Two landmarks before it are *neither … nor* (`zazozon el blohahal blezahol blul.`), as any `u` list is.
- **The reply.** `zazozon el blohahal. vul.` = `zazozon el blohahal blul.` A denial already on the landmark is replaced, so the reply agrees, as for `vul` and `gul`. After a landmark list the reply denies the list as a whole: `zazozon el blohahal blezahol bal. vul.` = `zazozon el blohahal blezahol bal blul.` *not both*, as `zazozon gadamul guzemel gal. vul.` reads `vul(gal(…))` today.
- **One predicate per verbless claim.** The predicate the reply denies is one of: a `/ɡ/` word, a `/ɡ/` list, an IDENTITY pair, a shared `/ɡ/` after a list's join, or a place claim's top-level landmark phrase. The parser never gives a verbless claim two of these: a `/ɡ/` word beside a place phrase describes a noun (`zazozon gadamul el blohahal.` = *tired Azozon is at the house*), and a second hook goes with the first landmark (`zazozon el blohahal al blezahol.`). So no rule for two candidates is taught; the `predicate.length !== 1` return is replaced by an invariant a test holds. A future construction that gives two is settled with that construction, by the D-80 way (the reply is unclear; name the word).
- **Whole-list landmark denial.** `bal blul` closes a landmark list as `blal blul` does: a `bl-` `u` join right after a landmark list's join, bare or `bl-`, is hosted by that list. The set-joins section teaches it with one example.
- **Where each piece is taught.** In reading order: `joins.md` (the `u` join) < `hooks.md` (place claims, and now their denial) < `fill-ask-jobs.md` (the reply) < `set-joins.md` (*not both*). The reply's teaching names only beginner forms; the landmark-list reply example goes on the set-joins section.

## Not in scope

- `zazozon el blohahal gul.` and `zazozon el blohahal vul.`: each parses today with an empty standalone join (`gul()`, `vul()`). Their readings are not changed here.
- The existence verb (`zazozon vuzuvem vul el blohahal.`) and the hook prefix (`zazozon gexohahal gul.`): both already deny and reply correctly, and stay as they are.
- A place claim inside a dependent or a quote.

## Measured breakage

The story rejects nothing. `node scripts/find.mjs --word 'raw=blu[lm]' --count` gives 0 examples, so the reading decision 1 gives `blul` on a landmark changes no doc example. Code that cites the reply rule: `src/interpret/read-reply.ts`, `src/grammar/fill-ask.ts` (row `reading.shortReply`), `src/interpret/solve-claims.test.ts` (the lone `vul` after IDENTITY).

## Open decisions

1. **What `blul` on a place claim's landmark claims.** By the join rule a `u` join reaches only its list and the rest of the sentence stands. For a place claim the rest is *Azozon is at …*, so the form could also say Azozon is somewhere else.
   - (a) Plain denial: `zazozon el blohahal blul.` *Azozon isn't at the house*, with nothing said about where Azozon is. *Somewhere other than the house* stays `blur` (`zazozon el blohahal blur.`, which parses today). The lone `vul` reply reads the same.
   - (b) Correction: *Azozon is at some place, but not the house*; the place relation stands and only the landmark is denied.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). A lone `vul` after a verb or a `/ɡ/` claim is a plain denial, and the reply after a place claim should read the same way; `joins.md` glosses `zazozon zul vowurol.` as *Azozon isn't one who walks*, with no claim that someone else walks, and `blur` already gives (b) its own form.

   **User decision (2026-12-17):** (a) Plain denial: `zazozon el blohahal blul.` *Azozon isn't at the house*, with nothing said about where Azozon is. *Somewhere other than the house* stays `blur` (`zazozon el blohahal blur.`, which parses today). The lone `vul` reply reads the same.

## Definition of Done

- `hooks.md#extra-noun` teaches denying a place claim with `blul` on its landmark: prose, the agent summary, one example with its gloss, and a `#### Fix it` or `#### Pick one` item; a row holds the form with `zazozon el blohahal blul.` and `zazozon el blohahal al blezahol blul.` among its accepts.
- Decision 1 is built as its User decision says, on the row of the previous item and in the reader.
- Row `reading.shortReply` and `fill-ask-jobs.md#short-replies` state the one rule: a lone `vul` adds the `u` join of the predicate's letter (`vul`, `gul`, `blul` on a place claim's landmark), replacing a denial already there. The agent summary is updated and `zazozon el blohahal. vul.` is among the row's accepts and the section's examples.
- `node scripts/reading.mjs "zazozon el blohahal. vul."` reads the reply as the claim with `blul` on `blohahal`, and `trace` shows `reading.shortReply`.
- `node scripts/reading.mjs "zoledel zagedal zal gerulol. vul."` reads the reply as the claim with its shared `/ɡ/` denied.
- `node scripts/reading.mjs "zazozon el blohahal blezahol bal. vul."` reads the reply as the claim with `blul` on the whole landmark list.
- `rebuildReplies` no longer returns silently on a verbless claim with no single predicate; a test over each predicate kind of the Design's one-predicate list (a `/ɡ/` word, a `/ɡ/` list, IDENTITY, a shared `/ɡ/`, a place claim, a place claim with a nested landmark, a landmark list) finds exactly one predicate and a rebuilt reply for each.
- `zazozon el blohahal blezahol bal blul.` and `zodozel vezuvel al blohahal blezahol bal blul.` parse, read as *not both*, and are accepts of the row that hosts a `bl-` join after a landmark list; `reserved.blNoHost` keeps its other rejects.
- `set-joins.md#and-or-and-denying-a-whole-list` teaches the landmark-list denial with one example, and the lone `vul` reply after a landmark list with a second.
- The solver gives `yes` to `zazozon el blohahal blul.` after `["zazozon el blohahal.", "vul."]` and after `["yel zazozon el blohahal.", "vul."]`, as `solve-claims.test.ts` does for IDENTITY, and `npm run sweep -- --diff` shows no new `noRow`.
- The grammar row of each new or changed construction states its classification key ([classification table](../../meta/interpreter.md#classification-table)), and the coverage test passes.
- `npm run grammar-rows -- --render --write` has re-stamped each changed section, and `npm run grammar-rows -- --check`, `npm test` and `npm run build` pass.
- `npm run engine-diff -- --diff` shows changes only for the forms the items above name.
