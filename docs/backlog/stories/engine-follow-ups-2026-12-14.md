---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "other",
  "audit": "review",
  "effort": "xhigh"
}
---
Fixes small faults across the language engine and its CLIs (the CLI helper and `find`, the reader, glosses, the round trip, the wizard, the solver, a grammar lint, the site theme), led by an urgent item: the English helper's recall check fails on `main`, which hides a real regression and blocks turning the check back on in runs.

Parts, in order: 1. The English helper's recall baseline; 2. The CLI helper (`defineCli`); 3. find-cli-flags; 4. The find pass: rejected gloss pairs; 5. The reader: short replies; 6. Glosses: a `/w/` restrictor after an `/h/` word; 7. The round trip: readings always project; 8. Solver: a say word over a whole-list denial; 9. The wizard: one *Sure.* per actor; 10. The grammar lints: absolutes in link URLs; 11. The grammar site theme: a same-page hash redirect.

## Part 1: The English helper's recall baseline

**Items:**

- 2026-12-12 (retro of `fail-loudly-find-realize.md`): `npm run english-helper-recall -- --check` fails on `main` with 5 metrics past tolerance: prompt chars median up about 24% on every set (doc 22356 to 27651, checkpoint 22243 to 27460, wild 22704 to 28393), *checkpoint construction recall page* 48.1 to 46.1, and *checkpoint verify precision* 91.6 to 90.9. The baseline in `src/generated/english-helper-baseline.json` dates from 2026-12-03 (`56042a4bc`), and the check has been paused in runs since 2026-12-07 (`recall-check-in-runs.md`). Find the commit that raised the prompt size, then fix it or rewrite the baseline with `-- --write-baseline` on `main`. Until then, every branch's check fails, and telling that apart from a regression takes a second run on `main`.

**State at the refill:** holds: the baseline's last commit is still `56042a4bc`. Since then, `src/english-helper/llm-prompt.ts` changed in three commits; `c1af0b1f8` (agent-summaries S5, 2026-12-07) added the *Section rules* section to the prompt, on by default (49 lines in `llm-prompt.ts`), which accounts for a rise of that size. The other two (`e9de06e6a`, `3790f3c3d`) changed what the helper rejects. The idea `helper-summaries-effect.md` keeps the section rules on by default.

**The change.**
1. On the run branch (it carries `main`), run `npm run english-helper-recall -- --check` and record the five failing metrics.
2. Confirm the prompt rise is `c1af0b1f8`'s: check out its parent and the commit itself in a temp worktree (`git worktree add`) and run the check in each; the prompt chars median rises by about 24% across it. That rise is intended (the section rules are on by default), so it is not a regression to fix.
3. For the two recall metrics (*checkpoint construction recall page*, *checkpoint verify precision*), read the sentences the check lists as moving them; when each is explained by an intended change since `56042a4bc` (the section rules crowding out examples, or a reader change), go on; when one shows a helper bug, fix it in `src/english-helper/` and rerun.
4. `npm run english-helper-recall -- --check --write-baseline`, and name in the handoff each metric that moved and the commit that moved it.

**Files:** `src/generated/english-helper-baseline.json`, and files under `src/english-helper/` only if step 3 finds a bug.

## Part 2: The CLI helper (`defineCli`)

**Items:**

- 2026-12-11 (`cli-spec-bundled.md`): `cli.refuse(message)` (`src/define-cli.mjs`) takes no command, so a refusal a script finds after parsing a subcommand's line prints as `reading: --actions needs --as` rather than `reading ask: …`; give `refuse` an optional command and pass it from `src/interpret/cli.ts`.
- 2026-12-11 (`cli-spec-bundled.md`): the in-process CLI tests (`src/interpret/cli.test.ts`, `src/spec/cli.test.ts`) cannot capture `defineCli`'s refusal lines unless the CLI's `main` passes an `io` through, as `src/spec/cli.ts` now does; `reading`'s `main` takes none, so its refusal lines reach the test run's real stderr and only exit codes are checked.
- 2026-12-11 (`cli-spec-doc-tools.md`): `defineCli` (`src/define-cli.mjs`) runs a string flag's `check` on every word its `more` test takes, not on its value alone, so `cheat-sheet-blocks --print SOURCE key=value…` cannot check SOURCE in the spec and checks it after parsing with `cli.refuse`; run `check` on the first word only, and move that check into the spec.

**State at the refill:** all three hold. `src/define-cli.mjs` L316 `refuseWith(context, message, command)` already takes a command, but L333 `refuse: (message, io = {}) => refuseWith(runContext(io), message)` passes none; `npm run -s reading -- ask nosuch.log 'zazozon hodaxol.' --actions y` prints `reading: --actions needs --as (see --help)`. `src/interpret/cli.ts` calls `cli.refuse` at L313 (in `conversation`, L307, which has `line.command`) and L555. Its `main` (L531) is `main(raw = process.argv.slice(2))` with no `io`; `src/spec/cli.ts` L117 takes `io: CliIo = {}` and passes it on. In `readLine`, L203 runs `checked(open.flag, open.label, token.value)` on every word `more` takes. `scripts/cheat-sheet-blocks.ts` L460-465 (`print`, `more: /^[\w-]+=/`) has no `check`, and L527 refuses a bad SOURCE after `cli.parse`. The one other flag with both `more` and `check` is `seq` in `src/find/cli-args.ts` L68-74 (`more: isSeqWord`, `check: isSeqWord`): a word `more` takes there already passes `check`, so checking only the first word changes nothing for it.

**The change.**
1. `src/define-cli.mjs` L333: `refuse: (message, io = {}, command) => refuseWith(runContext(io), message, command)`, and the parameter in `src/define-cli.d.mts`. A trailing optional `command` keeps every caller as it is.
2. `src/interpret/cli.ts`: `main(raw, io: CliIo = {})` (L531) passes `io` to `cli.parse(raw, io)` and to each `cli.refuse`; `conversation` (L307) takes the `io` and refuses with `cli.refuse("--actions needs --as", io, line.command)`, so the line reads `reading ask: --actions needs --as (see --help)`.
3. `src/interpret/cli.test.ts`: the in-process runner (about L38-50, which swaps `console` and `process.exit` today) passes an `io` that captures `err` and `exit`, as `src/spec/cli.test.ts` does, and the refusal tests assert the line, `reading ask: --actions needs --as` among them.
4. `src/define-cli.mjs` L203: push a word `more` takes unchecked (`open.value.push(token.value)`); the flag's own value (L234) is still checked. Say so on the `more` field in `src/define-cli.d.mts`.
5. `scripts/cheat-sheet-blocks.ts`: give `print` a `check` that SOURCE is a key of `SOURCES`, naming them in its message, and drop the `cli.refuse` at L527.
6. `src/define-cli.test.ts`: a test that `refuse` with a command names it, and one that a `more` flag's `check` runs on its first word only.

**Files:** `src/define-cli.mjs`, `src/define-cli.d.mts`, `src/define-cli.test.ts`, `src/interpret/cli.ts`, `src/interpret/cli.test.ts`, `scripts/cheat-sheet-blocks.ts`.

## Part 3: find-cli-flags

**Items:**

- 2026-12-11 (`cli-spec-bundled.md`): `defineCli` refuses an empty string value for every string flag, so `node scripts/find.mjs … --replace ''` (replace each matched word with nothing), which the old hand parser took, is now refused; decide whether `--replace` should accept an empty template (a flag-level `empty: true`) or the refusal stands beside `--delete`.
- 2026-12-11 (`cli-spec-bundled.md`): `find`'s `--over F --under G` pairing reads `given`, which holds flags only, so `--over a PATH --under b` is now one pair where the old parser made two queries; harmless in practice, but `given` could record positionals' places if order across them ever matters.

**State at the refill:**
- Item 24: `defineCli` refuses an empty string for every string flag with `needs a value` (`src/define-cli.mjs:234`), and `--replace` (`src/find/cli-args.ts:111-115`) has no way out.
- Item 25: `src/find/pass.ts:263-264` makes the queries from `given` in command-line order, and `given` holds flags only (`src/define-cli.mjs:177`). A positional between `--over a` and `--under b` does not split the pair, which is harmless today.

**The change.**
1. Item 24. Pick: `--replace` accepts an empty template. Reason: `--replace ''` drops each matched word for any query, which `--delete N` cannot do without a `--seq` term number, and the old parser took it. Add a flag-level `empty: true` to `defineCli`: the check at line 234 lets such a flag take `''`. Set it on `--replace`.
   - First check that an empty `to` in the edit pass (`src/find/edits.ts`) removes one separator as `--delete` does, rather than leaving two side by side. If it does not, keep the refusal for `--replace` and add `use --delete N to remove a term` to its message instead.
   - Test it in `src/define-cli.test.ts` and `src/find/edit-pass.test.ts`.
2. Item 25: no behaviour change. Add a comment at `src/find/pass.ts:263`: since `given` holds flags only, a positional between `--over` and `--under` does not split their pair.

**Files:** `src/define-cli.mjs`, `src/define-cli.test.ts`, `src/find/cli-args.ts`, `src/find/pass.ts`, `src/find/edit-pass.test.ts`, maybe `src/find/edits.ts`.

## Part 4: The find pass: rejected gloss pairs

**Items:**

- 2026-12-12 (`fail-loudly-data-site`): `src/find/rewrite.ts` drops `ReglossResult.rejected` (the gloss pairs that do not parse) after its regloss; report them with its `unplacedGloss`.

**State at the refill:** holds. `src/regloss.ts` L26-27 return `rejected: ReglossRejected[]` (`{ line, ageben }`, 0-based line). `src/find/rewrite.ts` `FileRewrite` (L387-393) has `unplacedGloss` and no field for rejected pairs; `rewriteMarkdownSpans` (L425-434) maps `regloss.unplaced` and drops `regloss.rejected`, and its no-op branch (L427) builds a result with no `rejected`. `rewritePlainSpans` returns `unplacedGloss: []` (L461). `src/find/pass.ts` L485-487 files each unplaced gloss as a review (`unplaced gloss → …`).

**The change.**
1. `src/find/rewrite.ts`: add `rejectedGloss: { ageben: string; line: number }[]` to `FileRewrite`; `rewriteMarkdownSpans` fills it from `regloss.rejected` (L427's empty branch gives `[]`), `rewritePlainSpans` gives `[]`. Keep the line as `unplacedGloss` does (`edit.line`, 0-based as `regloss` gives it).
2. `src/find/pass.ts` beside L485: each rejected pair is a review too, `{ file: rel, line, raw: ageben, message: "gloss pair not reglossed: the parser rejects its Ageben" }`.
3. `src/find/edits.test.ts` (it calls `rewriteMarkdownSpans`, L54 and L186): a test whose rewritten span leaves a gloss pair whose Ageben the parser rejects, and that `rejectedGloss` names it.

**Files:** `src/find/rewrite.ts`, `src/find/pass.ts`, `src/find/edits.test.ts`.

## Part 5: The reader: short replies

**Items:**

- 2026-12-14 (`ability-solver-row`, session build): a verbless sentence after one with the same `/h/` ability word reads the frame twice, its own and one carried as into a short reply (`zazozon hodaxol.` twice: `t:0.1` has two `overlay:ability:h` frames, `order overlay:ability:h > overlay:ability:h`; `node scripts/reading.mjs log` on the two lines), so the second is left `noRow`; a reply's own ability word should take the carried one's place.

**State at the refill:** holds. `node scripts/reading.mjs log` on a file of two `zazozon hodaxol.` lines gives `t:0.1` two `frame ability overlay:ability:h "hodaxol"` lines and `order overlay:ability:h > overlay:ability:h (rule)`. In `src/interpret/read-reply.ts`, the merge drops a base frame (L173-178) only when a blank is in it, when the reply has a restrictor and the frame is one (`restricts`, L170), or when its host is replaced; every other base frame is carried (L179) and put under each of the reply's frames (L182). Row 61's `abilityOf` (`src/interpret/translate-ability.ts` L49) then refuses the reading (`noRow`) since it has two ability frames and a `carriedFrame` link (L55).

**The change.**
1. `src/interpret/read-reply.ts` L170-178: as a reply's restrictor replaces a carried restrictor, a reply's ability frame replaces a carried one: `const ables = new Set(reply.frames.filter((f) => f.family === "ability").map((f) => f.key))`, and a base frame whose family is `ability` and whose key is in `ables` goes to `gone`. Cite the anchor the restrictor case cites, and say in the comment that a reply's own ability word takes the carried one's place.
2. `src/interpret/read-reply.test.ts`: a test that the second of two `zazozon hodaxol.` turns has one `overlay:ability:h` frame and no `carriedFrame` link for it.
3. `npm run engine-diff -- --diff`: only readings with two same-key ability frames change; name each changed key in the handoff.

**Files:** `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`.

## Part 6: Glosses: a `/w/` restrictor after an `/h/` word

**Items:**

- 2026-12-12 (`engine-small-fixes`): the reply `zazozon huvum wal guzemel.` glosses `wal` as `w-only-when` after `huvum` and leaves a `gap:noSpell` in `npm run realize -- view`.

**State at the refill:** holds. `npm run realize -- view 'zazozon huvum wal guzemel.'` gives the gloss `z-Azozon | h-no-longer | [w-only-when | g-sleepy]` and `gap:noSpell overlay:phasal:h` (the realizer writes `[w-never | g-sleepy]`). `zazozon hual wal guzemel.` glosses `w-only-when` too. The reader gives `wal` no occasions in either (`npm run -s reading`: `occasion lexReading:restrictor:w "wal"` on the adjective, alone), and the page writes a `/w/` restrictor's occasions as `/w/` words inside the adjective's bracket (`[w-rain | w-only-when | g-sleepy]`, restrictors.md L301; L510). The cause is the word-level fallback in `src/parse/morph-gloss.ts` L425-428: a restrictor is `listed` when the word before it is on `/h/`, `/th/` or `/w/`, whatever the restrictor's own letter. `listedRestrictorIndexes` (L354) overrides it only for `/h/` restrictors (`restrictorOccasions`, `unlistedAfterFrameWord` in `src/parse/scope.ts` L470-500). No doc gloss has an `/h/` or `/th/` word before a `[w-only-when`, `[w-always-except` or `[w-when.open` (grep), so no page gloss changes.

**The change.**
1. `src/parse/morph-gloss.ts` L425-428: a `/w/` restrictor is listed only when the word before it is on `/w/` (its occasions sit in the adjective's bracket); an `/h/` or `/th/` word before it lists only an `/h/` restrictor, as today. Reason: the gloss then agrees with the reader and the realizer, which give `wal` no occasions after `huvum` or `hual`.
2. `src/parse/morph-gloss.test.ts`: `zazozon huvum wal guzemel.` and `zazozon hual wal guzemel.` gloss `[w-never | g-sleepy]`, and `[w-rain | w-only-when | g-sleepy]` still does (restrictors.md L301's sentence).
3. Update the round trip's ratchet if the trip of a doc example rises to `ok` (`npm run round-trip` names it).

**Files:** `src/parse/morph-gloss.ts`, `src/parse/morph-gloss.test.ts`, the round trip's ratchet file if a trip rises.

## Part 7: The round trip: readings always project

**Items:**

- 2026-12-12 (`fail-loudly-find-realize`): `corpus()` (`src/round-trip/corpus.ts`) keeps a reading that does not project as `failures` (marked `// fallback:`, reported as `skipped:project`, and failed by `src/realize/meaning.test.ts`); `src/spec/ir.ts` already assumes readings always project, so the field and the verdict could go and `project` throw.

**State at the refill:** holds. `src/round-trip/corpus.ts` L24 types `Corpus` with `failures: string[]`; L78-84 catch any error of `project` into it under a `// fallback:` marker. `src/round-trip/round-trip.ts` L17 has `SkipReason = "noParse" | "unread" | "project"` and L133-137 turn each failure into a `skipped:project` trip. `src/realize/meaning.test.ts` L187-189 asserts `failures` is empty. `src/spec/ir.ts` L63 already says a throw from `project` is a bug and calls it bare (L73, L83). `src/spec/ir.test.ts` names the case too (grep `project`).

**The change.**
1. `src/round-trip/corpus.ts`: drop `failures` from `Corpus` (L24, L69) and the try/catch and marker at L78-84, so `project`'s throw passes through `corpus()` with the example's source: wrap it as `throw new Error(\`${example.source} ${example.ageben}: …\`, { cause })` so the failing example is named.
2. `src/round-trip/round-trip.ts`: drop `"project"` from `SkipReason` (L17) and the `failures` line (L133, L137).
3. `src/realize/meaning.test.ts` L187-189: drop the `failures` assertion; `corpus()` throwing fails the test the same way.
4. Grep `skipped:project` and `failures` in `src/`, `scripts/` and `docs/meta/` and fix what still names them (`src/spec/ir.test.ts`).

**Files:** `src/round-trip/corpus.ts`, `src/round-trip/round-trip.ts`, `src/realize/meaning.test.ts`, `src/spec/ir.test.ts` if it names the verdict.

## Part 8: Solver: a say word over a whole-list denial

**Items:**

- 2026-12-14 (`simplify-feelings-sakes-decided-changes`, session build): a say word over a whole-list denial has no solver row: `zazozon zalazun zal zul vowurol hwuvol.` (*not both*, taught on `permission-consent.md#say-reach`) is left `noRow joinSeries:u` (`src/interpret/translate.ts`, the row-4 whole-list denial returns `noRow` under any wrap but a plain view); row 4 wrapped in the say word would read it.

**State at the refill:** still holds. `npm run -s reading -- stands` on a one-turn log of `zazozon zalazun zal zul vowurol hwuvol.` prints `left t:0.0 join.u: noRow`. The reader gives it the frame `say wordFamily:say "hwuvol"` with order `wordFamily:say > joinSeries:u`. The page teaches it at `docs/grammar/intermediate/permission-consent.md` line 404 (*The rules say Azozon and Alazun can't both walk.*). The cause is `Translator.body` in `src/interpret/translate.ts`: the row-4 branch (*Whole-list denial (row 4)*, lines 817 to 828) returns `noRow` at line 820 when `ctx.wrap && !plainView(ctx.wrap)` (`plainView`, `src/interpret/translate-helpers.ts` line 146, admits only a view with no MAY and no say). A say wrap is the R4a-11 case (lines 800 to 806), which already wraps a universal in the say word with `this.w(ctx, …)`.

**The change.**

1. In `src/interpret/translate.ts` line 820, let a say wrap through: the `noRow` condition becomes `(ctx.wrap && !plainView(ctx.wrap) && ctx.wrap.kind !== "say")`, so row 4 runs with `wrap: (t) => this.w(ctx, t)` (line 826), which writes the head and each held item inside the say word. That is the same way row 4 runs inside a plain view (R4a-2). Reason: the say word reaches the whole denied list as one act (`permission-consent.md#say-reach`: *Not both* is a requirement over a whole-list denial). Wrapping row 4 says exactly that, and adds no new row to the translation table. Keep the `hinge`, `because`, `zone` and `restrictor` exclusions.
2. Extend the R4a-11 test in `src/interpret/solve.test.ts` (line 514) with the say-reach example. Under `hwuvol` over *not both*, a log that also says both walked is a clash, and a log that says only Azozon walked follows. Pick the questions with `npm run -s reading -- solve` on a scratch conversation file. Add the example to the probe labels that file uses, if it uses them.
3. Run `npm run engine-diff -- --diff`. The only reading change should be this sentence moving from `noRow` to read, plus any doc example of the same shape (a say word over `zal zul`).

**Files:** `src/interpret/translate.ts`, `src/interpret/solve.test.ts` (and the probe or log fixture it reads, if a label is added).

## Part 9: The wizard: one *Sure.* per actor

**Items:**

- 2026-12-09 (`evaluator-wizard-fixes.md` P1): the wizard's *Sure.* flag (`Ctx.saidSure`, `src/game/context.ts`) is one per turn, not per actor, so a turn that commands two different actors has only the first say *Sure.*; key it by speaker if each addressee should answer.

**State at the refill:** holds. `src/game/context.ts` L20 `saidSure?: boolean`; `speakFixed` (L45-52) skips a `sure` when `ctx.saidSure` and sets it after the first, whoever `who` is. `src/game/engine.ts` L275-277 resets it once per turn in `perform`. `src/game/compose.test.ts` L71-75 checks one *Sure.* for a three-step sequence (one actor).

**The change.** Key it by speaker (the item's choice): each addressee told to act answers for itself, and one actor still says it once however many steps it has.
1. `src/game/context.ts` L20: `saidSure?: Set<EntityId>`; `speakFixed` skips a `sure` when `ctx.saidSure?.has(who)`, and adds `who` after speaking. Update its doc comment (L44).
2. `src/game/engine.ts` L276-277: reset with `ctx.saidSure = new Set()`, and the comment to *one Sure. per actor per turn*.
3. `src/game/compose.test.ts`: beside L71, a turn that commands two actors has each say *Sure.* once; the three-step test stays.

**Files:** `src/game/context.ts`, `src/game/engine.ts`, `src/game/compose.test.ts`.

## Part 10: The grammar lints: absolutes in link URLs

**Items:**

- 2026-12-12 (`grammar-wording`): `src/lint/grammar-absolutes.ts` (`absolutes()`, about lines 68 and 219) also scans link URLs, so a link to `#always-hual` or `#only-if` counts as an absolute and draws a *no verdict*; it should read only the visible text.

**State at the refill:** holds. `ABSOLUTE` (L67) is `/\b(always|never|only|every|no)\b/gi`; `absolutes(sentence)` (L216-220) masks inline code (`maskCode`, L187-188) and matches the rest, a Markdown link's `](url)` included.

**The change.**
1. `src/lint/grammar-absolutes.ts` `absolutes` (L216-220): drop each link target before matching, `.replace(/\]\([^)]*\)/g, "]")`, after `maskCode`, so only the link's visible text is read. Offsets are not used past this function, so the replace may shorten the text.
2. `src/lint/grammar-absolutes.test.ts`: a sentence whose only absolute is in a link URL (`[the rule](restrictors.md#always-hual)`) has no finding; one with *always* in the link's text still has one.

**Files:** `src/lint/grammar-absolutes.ts`, `src/lint/grammar-absolutes.test.ts`.

## Part 11: The grammar site theme: a same-page hash redirect

**Items:**

- 2026-12-12 (`engine-small-fixes` phase 1): a same-page hash redirect in `docs/grammar/.vitepress/theme/Layout.vue` scrolls with a bare `scrollIntoView()`, so in headless Chromium `/grammar/spans.html#exact-paraphrase-proper` leaves its new heading 49 px above the viewport top, under the nav, where a cross-page redirect lands it 87 px below; scroll with the theme's heading offset as VitePress does on load.

**State at the refill:** holds. `docs/grammar/.vitepress/theme/Layout.vue` L50-53, in the hash watch (L41-58): `if (target) target.scrollIntoView()`. VitePress exports `getScrollOffset` from `vitepress` (`node_modules/vitepress/dist/client/index.d.ts` L119), and its own `scrollTo` (`dist/client/app/router.js` L194-217) scrolls to `scrollY + rect.top - getScrollOffset() + paddingTop`.

**The change.**
1. `Layout.vue` L3: import `getScrollOffset` from `vitepress` too.
2. L52: replace `target.scrollIntoView()` with the router's sum, `window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top - getScrollOffset() + parseInt(getComputedStyle(target).paddingTop, 10))`, so a same-page redirect lands where a cross-page one does.

**Files:** `docs/grammar/.vitepress/theme/Layout.vue`.

## Definition of Done

- Part 1: `npm run english-helper-recall -- --check`
- Part 1: `npm test -- src/english-helper/llm-prompt.test.ts`
- Part 2: `npm test -- src/define-cli.test.ts`
- Part 2: `npm test -- src/interpret/cli.test.ts`
- Part 2: `npm run -s reading -- ask nosuch.log 'zazozon hodaxol.' --actions y 2>&1 | grep -c '^reading ask: --actions needs --as'` prints 1
- Part 2: `npm run -s cheat-sheet-blocks -- --print nosuch 2>&1 | grep -c 'print'` prints 1
- Part 3: `npm test -- src/define-cli.test.ts src/find/edit-pass.test.ts`
- Part 3: a dry run of `node scripts/find.mjs --word <query> --replace ''` lists its replacements as `<word> → ∅`, or refuses with the `--delete` hint
- Part 4: `npm test -- src/find/edits.test.ts`
- Part 5: `npm test -- src/interpret/read-reply.test.ts`
- Part 5: `printf 'zazozon hodaxol.\nzazozon hodaxol.\n' > tmp/scratch/twice.log && node scripts/reading.mjs log tmp/scratch/twice.log | grep -c 'overlay:ability:h "hodaxol"'` prints 2 (one per turn; 3 today)
- Part 5: `npm run engine-diff -- --diff`
- Part 6: `npm test -- src/parse/morph-gloss.test.ts`
- Part 6: `npm run -s realize -- view 'zazozon huvum wal guzemel.' | grep -c 'trip: ok'` prints 1
- Part 6: `npm run engine-diff -- --diff`
- Part 7: `npm test -- src/realize/meaning.test.ts`
- Part 7: `npm test -- src/round-trip/round-trip-ratchet.test.ts`
- Part 7: `grep -rn 'skipped:project' src scripts docs/meta | wc -l` prints 0
- Part 8: `npm test -- src/interpret/solve.test.ts`
- Part 8: `npm test -- src/interpret/translate-rows.test.ts`
- Part 8: `npm run engine-diff -- --diff`
- Part 9: `npm test -- src/game/compose.test.ts`
- Part 9: `npm test -- src/game/engine.test.ts`
- Part 10: `npm test -- src/lint/grammar-absolutes.test.ts`
- Part 11: `npm run verify -- --changed` (runs `tsc vitepress`)
- Part 11: By hand, in the dev site (`npm run dev`): open `/grammar/spans.html#exact-paraphrase-proper`; the redirected heading sits below the nav, at the same height as after a cross-page redirect.
- `npm run verify -- --changed`
