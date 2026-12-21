**Status:** IN PROGRESS, 2026-12-21, phase 1 preflight.

**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

The Definition of Done is five checks; each holds once every cluster below is in.

- D1 (`npm run engine-diff -- --diff`): C1, C2, C3; open.
- D2 (`npm run round-trip -- --check`): C1, C2, C3; open.
- D3 (`npm test`): C1, C2, C3; open.
- D4 (`npm run build`): C1, C2, C3; open.
- D5 (`npm run verify -- --changed`): C1, C2, C3; open.

Clusters, by the story's steps:

- C1 (D1, D2, D3, D4, D5; step 5, the date exponent): landable.
- C2 (D1, D2, D3, D4, D5; steps 3, 4, 7, and step 6's `dated-channel.md` part): landable (the rows, the parser, the reader, the owning page and D-10 land together).
- C3 (D4, D5; step 6, one clause on each refused word's own section): landable.

Forecast: C1 ~10k, C2 ~60k (code ~25k with tests, `dated-channel.md` ~7k, D-10, the generators), C3 ~40k (slices of seven pages), then the style tail on the touched grammar prose and the landing. Three phases, as `size` says; no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the date exponent** (D1, D2, D3, D4, D5). A word row `number.reserved.dateExponent` beside `number.reserved.dateSpecial`: slot `{ family: ["number"], body: { markers: ["roe"], exponent: {} } }`, status `open`, its own rejection `dateExponent` with a `message`; its site after `dateSpecial`'s. One clause on the page. The `unassigned-reserved.md` entry is generated (`unassigned-rows --write`).
   - `src/grammar/numbers/special-values.ts:166-195` (beside `number.reserved.dateSpecial`)
   - `src/parse/enforce-word.ts:418-420` (the site)
   - `docs/grammar/advanced/special-values.md#special-values` (the digitless case's sentence, "A date, `roe`, takes no digitless exponent")
   - generated: `src/grammar/ids.generated.ts`, `docs/meta/unassigned-reserved.md`, section stamps
2. **C2, the offset and date allowlists** (D1, D2, D3, D4, D5).
   - `src/grammar/types.ts:372-413` (`Partner`: a new field, see Facts)
   - `src/parse/enforce-rows.ts:258-307` (`hostedFound`, `partnerFound`, `runAfterRow`, `checkAfterRow`)
   - `src/grammar/check.ts:650-690` (validation of the new field)
   - `src/grammar/expand.ts:112-128` (`writeOffset`, only if the new field needs it)
   - `src/grammar/knowing/core.ts:203-264` (`offsetHost`: comment, slots, partner, advice, message, cite, witnesses) and a new row `dateHost` after it
   - `src/parse/enforce-structure.ts:224-231` (`enforceOffsetHost`: run `dateHost` too; its comment), `:257-270` (`enforceBars`)
   - `src/interpret/read.ts:247-265` (`channelDate`: MAY and NOTIONAL date the event)
   - tests of those files, by `npm run verify -- --changed`'s `rerun:` line
   - `docs/grammar/intermediate/dated-channel.md#counting-from-now` (line 152, the list at line 227, the date sentence at 237, the section's agent summary)
   - `docs/meta/design-decisions.md:26` (D-10)
   - generated: `unassigned-rows`, `grammar-rows --render`, `page-readers`
3. **C3, the refused words' own sections** (D4, D5). One clause each where the word's `/b/` is taught, where it has one: `docs/grammar/intermediate/mirative.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/intermediate/permission-consent.md` (the say word), `docs/grammar/intermediate/because-and-iff.md` (the condition hinges and *because*), `docs/grammar/beginner/dependents.md#so-that` (and `#hinges` for *although* `thezem`), `docs/grammar/advanced/numeric-derivation.md`. Then `npm run -s lint:forward-links`.

## Open files

none.

## Facts

- **The survey** (step 2), over the grammar pages and `src` string literals with `find.mjs` (`--seq 'role=th|h' 'role=b,marker=…'`, and the same with a `/ɡ/` amount after a `/b/` noun). Outside the user's allowlist, two words take a signed time measure in `/b/` on a page: exchange `heham` (`measures-and-percent.md`: `zazozon dubodal heham blugorum gradol varal.`, a price of two hours) and WANT `thalom` (`stance-bars.md`, its agent summary: "A time offset in WANT's `/b/` says when, not whose, and is allowed: it dates the bar", `zanal thalom blugorum gragel zuol garolem.`). Both join the allowlist. Dates in `/b/` appear only on channels, PLAN, the time hinge `harum` and the as-of words. *Because* `thahum`: its page reads a *name* there as a named event or place (`because-and-iff.md:158`); a date is a number word, no name, so no page reading fills it and it is refused.
- **The parse today** (probe of the story's witnesses): every table word, `thohem`, `thoval blral`, `thezem blral`, `thebel blral`, `havem blral` and `hohahal blral` (a noun on `/h/`) parse; every date witness parses with no dating detail; `g_#5e3`, `g_#0e3`, `h_#22e3`, `h_#22,7e3`, `bl_#22,7e3` parse.
- **A time measure.** `offsetHost`'s partner today matches a bare `ra` / `ru` number in `/b/`, or a `/b/` noun with a `ra` / `ru` amount after it, whatever the noun: so a count (`thudathum blodozel grazal`, *for five dogs' sake*) reads as an offset. The user's ruling keeps a `/b/` with a non-time job, so the row's noun-plus-amount branch is narrowed to a time unit noun: the seven time units of `measures-and-percent.md#stock-units`, roots `azero` (second), `umuro` (minute), `ugoru` (hour), `azuro` (day), `ogoro` (week), `amalo` (month), `ovuva` (year), on `-m`. The bare number branch stays (`blral`, `blrul`, `bl+3`, zero). New `Partner` field (name settled in C2), read by `hostedFound`: with `amount`, the `/b/` before the amount must be one this slot picks out (`{ letters: ["b"], endings: ["m"], roots: [the seven] }`). `STOCK_UNIT_ROOTS` (`src/parse/stock-units.ts`) holds all twenty units and is no set; the row lists the seven roots.
- **The offset allowlist** as `except` pairs on `offsetHost` (`Partner.except`, `{ host, partner, offset: true }`; `runAfterRow` skips a pair whose host and partner match), the row's slot any `/th/` or `/h/` word (`{ letters: ["th", "h"] }`): channels `{ overlayKind: ["evidential"] }`, holders `{ holderKind: ["evidential", "plan"] }`, PLAN `{ overlayKind: ["plan"] }` (their signs stay `channelOffsetSign`'s), as-of `{ roots: ["ena", "uno"], endings: ["m", "r"] }` (left to `asOfOffset`, `src/grammar/relations/as-of.ts:472`), time hinges `{ letters: ["h"], set: "parser.ENFORCE_TIME_HINGES" }` (left to `hingeOffsetWarrant`), WANT `{ overlayKind: ["want"] }`, exchange `{ overlayKind: ["exchange"] }`.
- **The date row** `dateHost`, after `offsetHost`, same site: slot any `/th/` or `/h/` word, partner forbidden `{ family: ["number"], body: { markers: ["roe"] } }` (a date, `_#`), except pairs for channels, holders, PLAN, MAY `{ overlayKind: ["may"] }`, NOTIONAL `{ overlayKind: ["notional"] }`, time hinges, as-of words and WANT (its `/b/` says when). Exchange, RESIDUE, FORMER and every other word are refused.
- **The reader.** `channelDate` (`src/interpret/read.ts:258`) gives the claim a dating detail when the frame is a channel or `PLAN_KEY` (`"overlay:plan:th"`); MAY's frame key is `overlay:may:th`, NOTIONAL's `overlay:notional:th`.
- Overlay kinds (`data/lexicon-overlays.csv`): MAY `may`, NOTIONAL `notional`, RESIDUE `residue`, FORMER `former_climate`, WANT `want` (`alol`, `alom`, `alor`), exchange `exchange` (`eham`), as-of `clause_hinge` (`enam`, `unom`).
- The start baseline ran with `--harness`; `engine-diff --diff` compares against the branch's fork.

## Decisions settled

- **The survey's allowlist additions** (autonomous, Following the grammar, medium): exchange `heham` and WANT join the offset allowlist, since their pages give a time measure in their `/b/` a reading (a price, when the bar holds); WANT keeps a date too, which fills the same *when*. The user's ruling puts such a word on the allowlist.
- **`thahum` takes no date** (autonomous, Following the grammar, medium): its page reads a name in its `/b/`, and a date is no name.
- **A time measure, not any amount** (autonomous, Following the grammar, high): the user's ruling refuses only a signed time measure and leaves a `/b/` with a non-time job untouched, so the noun-plus-amount branch is narrowed to the seven time units; a bare signed number in `/b/` stays refused, as on the four words today.
