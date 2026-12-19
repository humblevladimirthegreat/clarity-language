# Engine readings that wait on a ruling

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` from six follow-up items: each is a sentence the parser takes today with a reading no grammar page states, so the fix is a ruling first and code second.

**Related:** [fill-ask jobs, *whose?*](../../../grammar/beginner/fill-ask-jobs.md#whose), [questions](../../../grammar/beginner/questions.md#question), [restrictors](../../../grammar/beginner/restrictors.md#only-when-never-hal), [ability words](../../../grammar/beginner/can-and-cant.md#ability-fallback), [special values](../../../grammar/advanced/special-values.md#special-values), [dated channel](../../../grammar/intermediate/dated-channel.md), [contrary-to zone](../../../grammar/intermediate/contrary-to.md); code `src/parse/resolve.ts` (`fillAnswers`), `src/parse/scope.ts` (`restrictorOccasions`, the `hookJob:zone` frame at about line 547), `src/realize/details.ts` (`zoneStance`).

## Problem

Each sentence below parses, and the reader or the realizer then does something no page says it should. Probes of 2026-12-18 (`node scripts/parse.mjs`, `npm run -s realize -- view`):

1. **A reply with another hook after *whose?*** `yel zodozel om blar vowurol. el blohahal.` The reply is tied to the blank as its answer, since `fillAnswers` (`src/parse/resolve.ts`) compares only the letter (`b`): the reader adds `el` of the house to the dog and leaves `om` of the blank open. `fill-ask-jobs.md#whose` says to answer with the hook and the user, and says nothing of a reply with another hook.
2. **`-n` on the hostless ability word.** `zazozon hodaxan.` parses and glosses as `hodaxal` does (`h-ABIL-able`), so the trip is `different` (`overlay:ability:h`, path `0.frames.0.values.ending`); `-m` and `-r` are marked in the gloss, and no page says what `-n` means there.
3. **An exponent of digits on a date.** `zazozon g_#5e3 vayebel.`, `zazozon vayebel h_#22,7e3.` and `g_#0e3` parse and gloss (`g-_#5e3`), and the realizer cannot spell the gloss (`gap:noSpell`). No page says what an exponent scales in a date's fields; only the digitless exponent on a date is reserved (`number.reserved.dateSpecial`).
4. **A date on a channel or PLAN after `uom`.** `zazozon vowurol uom thevum bl_#22,7.` and `… uom thagom bl_#22,7.` are realized without the date and the trip is still `ok` (`hookJob:zone`): the reader's zone frame holds only the stance word, so equal readings cannot see the date either. `dated-channel.md` says a date after a channel dates the event, and `contrary-to.md#channel-zone` says the channel after `uom` says nothing about how you know the claim; neither says what a date there dates.
5. **A question with no final period at the end of a text.** `yel zazozon vowurol` parses as a question.
6. **A `/w/` word before `hal` with nothing after it.** `zazozon vowurol werulal hal.` parses as `[w-rain | h-only-when]`; the reader marks the turn unread with an empty occasion frame, and the realizer writes `zazozon vowurol hal.` (`h-never`), dropping `werulal`.

## Sketch

One ruling per sentence, written on its page by the grammar workflow; then a story per ruling's code: a reject witness and a rejection id where the ruling refuses the form, or the reading, its gloss and its realizer path where it reads it. Items 3 and 4 may each reserve the form instead (a `reserved` row, as `number.reserved.dateSpecial` does), which needs no realizer work.

## Open questions

1. *Whose?* answered with another hook: (a) the reply is no answer, and is `replyLetterMismatch`'s or a new rejection; (b) the answer link needs the blank's own hook, and the reply is read as a new statement about the house; (c) it answers, and the reader moves the blank to the reply's hook. **Recommendation:** (a), since the page teaches the answer as the hook with the user and a refusal says so; confidence medium.
2. `-n` on `hodaxal`: (a) reserve it (a `reserved` row and a reject witness); (b) give it the reading `-n` has on other `/h/` words and mark it in the gloss. **Recommendation:** (a), as no page gives `-n` a meaning there; confidence low.
3. A digit exponent on a date: (a) reserve it beside `number.reserved.dateSpecial`; (b) rule what it scales (the year, the last field, the whole date). **Recommendation:** (a); confidence medium.
4. A date after `uom` + channel: (a) it dates the event, as after any channel, and the zone frame keeps it as the channel's hosted word; (b) it dates what the event goes against; (c) it is refused. No basis to choose from the pages; (a) is the nearest to `dated-channel.md`; confidence low.
5. A question's final period at the end of a text: (a) a question ends as a statement does there, whatever the pages say of a statement; (b) a question needs its period. **Recommendation:** (a); confidence low.
6. `werulal hal`: (a) refused, as a `/w/` word with no `/w/` restrictor or host after it; (b) `werulal` is `hal`'s occasion, as an `/h/` word before it would be; (c) `werulal` modifies `hal`. **Recommendation:** (a), since no page reads a `/w/` word on an `/h/` restrictor; confidence low.
