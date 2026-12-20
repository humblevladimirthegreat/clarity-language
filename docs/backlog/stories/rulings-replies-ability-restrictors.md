---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Asks the user three rulings the parser takes today with no page behind them (a reply to *whose?* with another hook, `-n` on the hostless ability word, a `/w/` word before `hal` with nothing after it), then makes each a row change with its page.

**Ideas:**

- `engine-readings-awaiting-rulings.md`, *Engine readings that wait on a ruling*, its items 1, 2 and 6 (item 3 went to `rulings-time-on-stance-words.md`, item 4 to `rulings-zone-stance-words.md`, item 5 to `rulings-bare-acts-and-questions.md`). The idea's opening:

  > Each sentence below parses, and the reader or the realizer then does something no page says it should. Probes of 2026-12-18 (`node scripts/parse.mjs`, `npm run -s realize -- view`):
  >
  > 1. **A reply with another hook after *whose?*** `yel zodozel om blar vowurol. el blohahal.` The reply is tied to the blank as its answer, since `fillAnswers` (`src/parse/resolve.ts`) compares only the letter (`b`): the reader adds `el` of the house to the dog and leaves `om` of the blank open. `fill-ask-jobs.md#whose` says to answer with the hook and the user, and says nothing of a reply with another hook.
  > 2. **`-n` on the hostless ability word.** `zazozon hodaxan.` parses and glosses as `hodaxal` does (`h-ABIL-able`), so the trip is `different` (`overlay:ability:h`, path `0.frames.0.values.ending`); `-m` and `-r` are marked in the gloss, and no page says what `-n` means there.
  > 6. **A `/w/` word before `hal` with nothing after it.** `zazozon vowurol werulal hal.` parses as `[w-rain | h-only-when]`; the reader marks the turn unread with an empty occasion frame, and the realizer writes `zazozon vowurol hal.` (`h-never`), dropping `werulal`.

**State at the refill (2026-12-19):** all three hold. Item 1: the reading ties the reply to the blank (`link answer answer:answer "blar" -> t:0.0`), the probe leaves `left t:1.0 unused answer:answer`, and `? yel zodozel el blohahal vowurol.` is *unknown*; the letter test is `src/parse/resolve.ts:1172-1176` (`fillAnswers` at 1126). Item 2: `zazozon hodaxan.` and `zazozon hodaxal.` both gloss `z-Azozon | h-ABIL-able`. Item 6: `zazozon vowurol werulal hal.` → `z-Azozon | v-walk | [w-rain | h-only-when]`, probe `left t:0.0 unplaced slot:w`, realized as `zazozon vowurol hal.` (`trip: skipped:unread`). Page text: `fill-ask-jobs.md#whose` says "Answer with the hook and the user, keeping the `bl-` word", and nothing of another hook; `can-and-cant.md#ability` gives the ability word "the word's usual ending (`-l` concrete, `-m` abstract, `-n` name, `-r` resume; the ending does not change the kind of can)", but no page says what `-n` means on `oda`; `restrictors.md` reads only `/h/` words from a lexicon root as `hal`'s occasions.

**Open decisions:**

1. ***Whose?* answered with another hook.** (a) The reply is no answer, refused under `replyLetterMismatch` or a new rejection; (b) the answer link needs the blank's own hook, and the reply is read as a new statement about the house; (c) it answers, and the reader moves the blank to the reply's hook. **Recommended:** (a), medium: the page teaches the answer as the hook with the user, and a refusal tells a learner so.

   **User decision (2026-12-20):** (a), refused under a rejection of its own (such as `replyHookMismatch`), not `replyLetterMismatch`: that row's message says the reply keeps the blank's letter, which `blohahal` does, so it would mislead; the new row's advice: keep the blank's hook (`om blazozon`). The opposite case, an `om` reply to *where?*, is already refused under `genitiveHost`.

2. **`-n` on `hodaxal`.** (a) Reserve it (a `reserved` row and a reject witness); (b) give it the reading `-n` has on other `/h/` words and mark it in the gloss. **Recommended:** (a), low: no page gives `-n` a meaning there, and `can-and-cant.md#ability`'s ending list is about the host word, not the hostless one.

   **User decision (2026-12-20):** (a), on all three letters `oda` takes: `hodaxan`, `vodaxan` and `wodaxan` each gloss today as the `-l` form does (`h-ABIL-able`, `v-ABIL-able`, `w-ABIL-able`), so the reserved row covers `h`, `v` and `w`, with a reject witness for each.

3. **`werulal hal`.** (a) Refused, as a `/w/` word with no `/w/` restrictor or host after it; (b) `werulal` is `hal`'s occasion, as an `/h/` word before it would be; (c) `werulal` modifies `hal`. **Recommended:** (a), low: no page reads a `/w/` word on an `/h/` restrictor, and today's realizer drops the word, so a learner's sentence is silently lost.

   **User decision (2026-12-20):** (a), under the existing `wNoHost` and for any `/h/` restrictor, not `hal` alone (`zazozon vowurol werulal hual.` and `... werulal har.` read today too): only a `/w/` restrictor takes `/w/` occasion words, so the stray `/w/` word falls to `wNoHost`, as `zazozon werulal vowurol hal.` already does, and its advice already points to `/h/`; no new row in `occasions.ts`.

**The change.** Written for the user's picks (2026-12-20).

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The *whose?* reply** (decision 1). In `fillAnswers` (`src/parse/resolve.ts:1126`; the letter refusal at 1185), when a reply's `bl-` word fills a blank, compare its hook with the blank's as well as its letter, and refuse a mismatch under a new rejection row beside `replyLetterMismatch` (`src/grammar/fill-ask.ts:144`), such as `replyHookMismatch`, with its own message (the reply keeps the blank's hook) and advice (`om blazozon`), its decision in `design-decisions.md` beside `replyLetterMismatch`'s D-79, and the reject witness `yel zodozel om blar vowurol. el blohahal.`. Leave `replyLetterMismatch` as it is: its message is about the letter, which this reply keeps. The opposite direction, `yel el blar zahelan vowurol. om blazozon.`, is already refused under `genitiveHost`; leave it there. One sentence on `docs/grammar/beginner/fill-ask-jobs.md#whose` that the reply keeps the blank's hook.
3. **`-n` on `oda`** (decision 2). A reserved row beside `reserved.odaSlot` (`src/grammar/intention/ability.ts:285`; the `overlay.odam.h`, `.w` and `.v` rows at 136, 188 and 202) refusing `-n` on the hostless ability word on all three letters it takes, with the reject witnesses `zazozon hodaxan.`, `zazozon vodaxan.` and `zazozon dogozel wodaxan guzemel vayebel.` (each glosses today as its `-l` form does), and a line for it in `unassigned-reserved.md`; one clause on `docs/grammar/beginner/can-and-cant.md#ability-fallback` naming the endings `oda` takes (`-l`, `-m`, `-r`).
4. **A `/w/` occasion word before an `/h/` restrictor** (decision 3). `werulal hal` is not read through the occasion run (`restrictorOccasions`, `src/parse/scope.ts:527`, takes only `/h/` words): it parses because a `/w/` word binds the next `/ɡ/`, `/h/` or `/th/` word, and `hal` is an `/h/` word. Stop a `/w/` word made from a lexicon root from taking an `/h/` restrictor as its host, so that the parse fails and `wNoHost` (`src/grammar/clause/modifiers.ts:143`, raised on failure from `WBeforeOther`; the `/w/` target heads are `W_TARGET_HEADS`, `src/parse/mark-context.ts:450`) names it, as it does for `zazozon werulal vowurol hal.`. Add to `wNoHost`'s row the reject witnesses `zazozon vowurol werulal hal.`, `zazozon vowurol werulal hual.` and `zazozon vowurol werulal har.`, and a cite of the page clause below. Keep accepted: `zazozon werulal wal guzemel.` (the `/w/` occasion before a `/w/` restrictor), `zazozon vowurol herulal hal.`, and a `/w/` word on an `/h/` word that is not a restrictor (`zazozon vowurol welazem hadurom.`). A degree word on a restrictor (`zazozon vowurol welazem hual.`, `… wamezem hal.`, which parse today and which no page reads) is outside this story: leave it as it parses. One clause on `docs/grammar/beginner/restrictors.md#on-the-following-adjective-w`, where `/w/` occasion words are taught, that they go before a `/w/` restrictor only, and before `hal` the occasion is on `/h/`.
5. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/parse/resolve.ts`, `src/grammar/fill-ask.ts`, `src/grammar/intention/ability.ts`, `src/grammar/clause/modifiers.ts`, `src/parse/mark-context.ts` (or wherever the `/w/` binder picks its host), `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/beginner/restrictors.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
