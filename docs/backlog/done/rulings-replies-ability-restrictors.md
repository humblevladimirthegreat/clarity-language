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
Asks the user three rulings the parser takes today with no page behind them (a reply to *whose?* with another hook, `-n` on the hostless ability word, a `/w/` word before `hal` with nothing after it), then makes each a row change with its page; it also gives a degree word on a restrictor, which the user ruled allowed, a row and a page sentence.

**Ideas:**

- `engine-readings-awaiting-rulings.md`, *Engine readings that wait on a ruling*, its items 1, 2 and 6 (item 3 went to `rulings-time-on-stance-words.md`, item 4 to `rulings-zone-stance-words.md`, item 5 to `rulings-bare-acts-and-questions.md`). The idea's opening:

  > Each sentence below parses, and the reader or the realizer then does something no page says it should. Probes of 2026-12-18 (`node scripts/parse.mjs`, `npm run -s realize -- view`):
  >
  > 1. **A reply with another hook after *whose?*** `yel zodozel om blar vowurol. el blohahal.` The reply is tied to the blank as its answer, since `fillAnswers` (`src/parse/resolve.ts`) compares only the letter (`b`): the reader adds `el` of the house to the dog and leaves `om` of the blank open. `fill-ask-jobs.md#whose` says to answer with the hook and the user, and says nothing of a reply with another hook.
  > 2. **`-n` on the hostless ability word.** `zazozon hodaxan.` parses and glosses as `hodaxal` does (`h-ABIL-able`), so the trip is `different` (`overlay:ability:h`, path `0.frames.0.values.ending`); `-m` and `-r` are marked in the gloss, and no page says what `-n` means there.
  > 6. **A `/w/` word before `hal` with nothing after it.** `zazozon vowurol werulal hal.` parses as `[w-rain | h-only-when]`; the reader marks the turn unread with an empty occasion frame, and the realizer writes `zazozon vowurol hal.` (`h-never`), dropping `werulal`.

**State at the refill (2026-12-19):** all three hold. Item 1: the reading ties the reply to the blank (`link answer answer:answer "blar" -> t:0.0`), the probe leaves `left t:1.0 unused answer:answer`, and `? yel zodozel el blohahal vowurol.` is *unknown*; the letter test is `src/parse/resolve.ts:1172-1176` (`fillAnswers` at 1126). Item 2: `zazozon hodaxan.` and `zazozon hodaxal.` both gloss `z-Azozon | h-ABIL-able`. Item 6: `zazozon vowurol werulal hal.` → `z-Azozon | v-walk | [w-rain | h-only-when]`, probe `left t:0.0 unplaced slot:w`, realized as `zazozon vowurol hal.` (`trip: skipped:unread`). Page text: `fill-ask-jobs.md#whose` says "Answer with the hook and the user, keeping the `bl-` word", and nothing of another hook; `can-and-cant.md#ability` gives the ability word "the word's usual ending (`-l` concrete, `-m` abstract, `-n` name, `-r` resume; the ending does not change the kind of can)", but no page says what `-n` means on `oda`; `restrictors.md` reads only `/h/` words from a lexicon root as `hal`'s occasions.

**Items** (`docs/backlog/follow-ups.md`, added 2026-12-20 at the user's word, after the decisions):

- 2026-12-20 (user, review of `rulings-replies-ability-restrictors`): a `/w/` degree word right before an `/h/` restrictor (`zazozon vowurol welazem hual.` → `[w-very | h-always-except]`, `… wamezem hal.` → `[w-small | h-only-when]`) parses only because a `/w/` word grades any `/h/` word after it (`clause.md#adjective-detail-w`); no page teaches it and no row reads it (`very-and-slightly.md` teaches degree words on an adjective or an adverb, and *often* / *rarely* go through `thubom zol hral`, `vague-amounts.md`). The user rules it allowed: give it a row and a page sentence (`restrictors.md`, or `very-and-slightly.md`), with what each degree word says on a restrictor (`wamezem hal`, `welazem hual`) and accept witnesses, and keep it accepted when `rulings-replies-ability-restrictors` stops a `/w/` word made from a lexicon root from taking an `/h/` restrictor.

**Open decisions:**

1. ***Whose?* answered with another hook.** (a) The reply is no answer, refused under `replyLetterMismatch` or a new rejection; (b) the answer link needs the blank's own hook, and the reply is read as a new statement about the house; (c) it answers, and the reader moves the blank to the reply's hook. **Recommended:** (a), medium: the page teaches the answer as the hook with the user, and a refusal tells a learner so.

   **User decision (2026-12-20):** (a), refused under a rejection of its own (such as `replyHookMismatch`), not `replyLetterMismatch`: that row's message says the reply keeps the blank's letter, which `blohahal` does, so it would mislead; the new row's advice: keep the blank's hook (`om blazozon`). The opposite case, an `om` reply to *where?*, is already refused under `genitiveHost`.

2. **`-n` on `hodaxal`.** (a) Reserve it (a `reserved` row and a reject witness); (b) give it the reading `-n` has on other `/h/` words and mark it in the gloss. **Recommended:** (a), low: no page gives `-n` a meaning there, and `can-and-cant.md#ability`'s ending list is about the host word, not the hostless one.

   **User decision (2026-12-20):** (a), on all three letters `oda` takes: `hodaxan`, `vodaxan` and `wodaxan` each gloss today as the `-l` form does (`h-ABIL-able`, `v-ABIL-able`, `w-ABIL-able`), so the reserved row covers `h`, `v` and `w`, with a reject witness for each.

3. **`werulal hal`.** (a) Refused, as a `/w/` word with no `/w/` restrictor or host after it; (b) `werulal` is `hal`'s occasion, as an `/h/` word before it would be; (c) `werulal` modifies `hal`. **Recommended:** (a), low: no page reads a `/w/` word on an `/h/` restrictor, and today's realizer drops the word, so a learner's sentence is silently lost.

   **User decision (2026-12-20):** (a), under the existing `wNoHost` and for any `/h/` restrictor, not `hal` alone (`zazozon vowurol werulal hual.` and `... werulal har.` read today too): only a `/w/` restrictor takes `/w/` occasion words, so the stray `/w/` word falls to `wNoHost`, as `zazozon werulal vowurol hal.` already does, and its advice already points to `/h/`; no new row in `occasions.ts`.

4. **What a degree word says on a restrictor** (the follow-up; the user ruled the form allowed). A degree word right before an `/h/` restrictor, or a `/w/` one before an adjective, parses as grading it (`zazozon vowurol welazem hual.` → `[w-very | h-always-except]`, `zazozon wamezem wal guzemel.` → `[w-small | w-only-when | g-sleepy]`), and the reader leaves the degree word unread (`unread slot:w "welazem" (unplaced)`). The six words and their order, weakest to strongest, are `very-and-slightly.md#grading-a-quality`'s.
   - (a) **As on any adverb.** The degree word grades the restrictor as it grades any adverb, and the restrictor's claim stands: `zazozon vowurol welazem hual.` claims *always* and `zazozon vowurol wamezem hal.` claims *never*, each with the degree as detail on the restrictor, as `zazozon vowurol welazem hadurom.` writes `w(dt("slot:w","welazem"))` inside the adverb's term today and entails `zazozon vowurol hadurom.`. *Almost always* and *hardly ever* keep their own route, the special numbers before a restrictor (`zazozon vowurol wruwul hual.`, `zazozon vowurol wrawul har.`), which step 5 reads too.
   - (b) **How often, on the vague-amount scale.** The degree word moves the restrictor along how often the claim holds, as *often* and *rarely* are built (`zazozon thubom zol hral vowurol.`): `wamezem hal` = hardly ever, `welazem har` = very often.
   - (c) **Loosens to the open ending.** A weaker word (`wamezem`, `wadowem`, `waburom`) reads as the restrictor's open ending (`wamezem hual` as `huam`, `wamezem hal` as `ham`); a stronger one as the bare form.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). It is the reading `very-and-slightly.md#grading-a-quality` already gives every degree word, "a degree word keeps the claim that the quality holds", so a learner learns nothing new, and the solver writes it the way it already writes a degree word on an adverb. (b) and (c) break that rule for the weaker words alone: `wamezem hal` would deny *never*, where `wamezem gonumul` still claims *angry*. (b) also has no solver reading to borrow, since *often* and *rarely* are `left noRow slot:bar` today, and (c) maps `wamezem hal` onto `ham`, which is `left noRow lexReading:restrictor`. The meaning (b) and (c) reach for, a shortfall from *always* or *never*, is what `wruwul` and `wrawul` already say (`special-values.md#special-number-as-verb-and-adverb`), and before a restrictor they are left unplaced in the same slot (`left unplaced lexReading:number`), so step 5 reads them as well.

   **User decision (2026-12-20):** (a). It is the reading `very-and-slightly.md#grading-a-quality` already gives every degree word, "a degree word keeps the claim that the quality holds", so a learner learns nothing new, and the solver writes it the way it already writes a degree word on an adverb. (b) and (c) break that rule for the weaker words alone: `wamezem hal` would deny *never*, where `wamezem gonumul` still claims *angry*. (b) also has no solver reading to borrow, since *often* and *rarely* are `left noRow slot:bar` today, and (c) maps `wamezem hal` onto `ham`, which is `left noRow lexReading:restrictor`. The meaning (b) and (c) reach for, a shortfall from *always* or *never*, is what `wruwul` and `wrawul` already say (`special-values.md#special-number-as-verb-and-adverb`), and before a restrictor they are left unplaced in the same slot (`left unplaced lexReading:number`), so step 5 reads them as well.

**The change.** Written for the user's picks (2026-12-20). Step 5 is the follow-up, under decision 4.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The *whose?* reply** (decision 1). In `fillAnswers` (`src/parse/resolve.ts:1126`; the letter refusal at 1185), when a reply's `bl-` word fills a blank, compare its hook with the blank's as well as its letter, and refuse a mismatch under a new rejection row beside `replyLetterMismatch` (`src/grammar/fill-ask.ts:144`), such as `replyHookMismatch`, with its own message (the reply keeps the blank's hook) and advice (`om blazozon`), its decision in `design-decisions.md` beside `replyLetterMismatch`'s D-79, and the reject witness `yel zodozel om blar vowurol. el blohahal.`. Leave `replyLetterMismatch` as it is: its message is about the letter, which this reply keeps. The opposite direction, `yel el blar zahelan vowurol. om blazozon.`, is already refused under `genitiveHost`; leave it there. One sentence on `docs/grammar/beginner/fill-ask-jobs.md#whose` that the reply keeps the blank's hook.
3. **`-n` on `oda`** (decision 2). A reserved row beside `reserved.odaSlot` (`src/grammar/intention/ability.ts:285`; the `overlay.odam.h`, `.w` and `.v` rows at 136, 188 and 202) refusing `-n` on the hostless ability word on all three letters it takes, with the reject witnesses `zazozon hodaxan.`, `zazozon vodaxan.` and `zazozon dogozel wodaxan guzemel vayebel.` (each glosses today as its `-l` form does), and a line for it in `unassigned-reserved.md`; one clause on `docs/grammar/beginner/can-and-cant.md#ability-fallback` naming the endings `oda` takes (`-l`, `-m`, `-r`).
4. **A `/w/` occasion word before an `/h/` restrictor** (decision 3). `werulal hal` is not read through the occasion run (`restrictorOccasions`, `src/parse/scope.ts:527`, takes only `/h/` words): it parses because a `/w/` word binds the next `/ɡ/`, `/h/` or `/th/` word, and `hal` is an `/h/` word. Stop a `/w/` word made from a lexicon root from taking an `/h/` restrictor as its host, so that the parse fails and `wNoHost` (`src/grammar/clause/modifiers.ts:143`, raised on failure from `WBeforeOther`; the `/w/` target heads are `W_TARGET_HEADS`, `src/parse/mark-context.ts:450`) names it, as it does for `zazozon werulal vowurol hal.`. Add to `wNoHost`'s row the reject witnesses `zazozon vowurol werulal hal.`, `zazozon vowurol werulal hual.` and `zazozon vowurol werulal har.`, and a cite of the page clause below. Keep accepted: `zazozon werulal wal guzemel.` (the `/w/` occasion before a `/w/` restrictor), `zazozon vowurol herulal hal.`, and a `/w/` word on an `/h/` word that is not a restrictor (`zazozon vowurol welazem hadurom.`). A degree word on a restrictor (`zazozon vowurol welazem hual.`, `… wamezem hal.`) stays accepted, and so does one before a `/w/` restrictor (`zazozon welazem wual guzemel.`): step 5 gives it its reading. Every degree word is built on a lexicon root, three as `m.w` overlays (`welazem`, `wadowem`, `wuhuram`) and three as plain senses (`wamezem`, `wohalal`, `waburom`), so the new refusal exempts the six by the list on `very-and-slightly.md#grading-a-quality` (a set in `src/grammar/forms/` if none holds them yet), never by overlay. The special numbers `wruwul` and `wrawul` are no lexicon root, so the refusal leaves them; keep both accepted before `hual` and `har`. One clause on `docs/grammar/beginner/restrictors.md#on-the-following-adjective-w`, where `/w/` occasion words are taught, that they go before a `/w/` restrictor only, and before `hal` the occasion is on `/h/`.
5. **A degree word on a restrictor** (the follow-up, decision 4). A row for it beside the restrictor rows (`src/grammar/restrictors/core.ts`, the `always` and `onlyWhen` forms), with its classification key, the reading decision 4 settles, and the accept witnesses `zazozon vowurol welazem hual.`, `zazozon vowurol wamezem hal.`, `zazozon vowurol welazem har.` and `zazozon wamezem wal guzemel.`, each also a keep-accepted case of step 4's new refusal. The reader places the degree word on the restrictor's occasion frame instead of leaving it unread. One sentence on `docs/grammar/beginner/very-and-slightly.md#grading-a-quality`, with an example: that page comes after `restrictors.md` in reading order (`docs/grammar/.vitepress/lib/reading-order.json`), so both forms are taught there; update its agent summary. Under decision 4's (a), the reader also places `wruwul` and `wrawul` before a restrictor on its occasion frame, read as they are before an adverb (a hair short of, a hair over), with the accept witnesses `zazozon vowurol wruwul hual.` (*almost always*) and `zazozon vowurol wrawul har.` (*hardly ever*), and one sentence on `docs/grammar/advanced/special-values.md#special-number-as-verb-and-adverb`, beside the `/w/` pair, with a link back to `restrictors.md`.

6. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `src/parse/resolve.ts`, `src/grammar/fill-ask.ts`, `src/grammar/intention/ability.ts`, `src/grammar/clause/modifiers.ts`, `src/parse/mark-context.ts` (or wherever the `/w/` binder picks its host), `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/beginner/restrictors.md`, `src/grammar/restrictors/core.ts`, the reader file that places the degree word, `docs/grammar/beginner/very-and-slightly.md`, `docs/grammar/advanced/special-values.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
