# Tips from forms-trade-vowel-gaps

**Status:** IDEA, 2026-12-30 (retro of `forms-trade-vowel-gaps.md`).

One phase, no subagents: 1.35M weighted tokens, $4.07, 33 minutes. The effort (`high`) fitted: the story named its gaps, and the owner chose how to close them. Savings are estimates.

## Problem

Token findings:

1. **The owner read code in wide slices and whole files while it mapped** (high confidence on the cause, low on the amount). About 230k weighted tokens of carry, where about 120k would have done: about 110k avoidable.
   - The reads are P1 calls 9, 13, 14, 16, 21, 23, 26, 28, 29, 30, 33 and 36, all by `cat` or `sed -n` in Bash, before the main code edits (calls 38 to 41).
   - The two largest: call 9 printed five files of `src/forms/` and `src/grammar/forms/` whole (8k tokens, 40k of carry), and call 14 printed long ranges of test files with other code (8k tokens, 42k of carry). The story already gave the failing line of most of those tests.
   - Declarations by name and a few lines around each failing test would have cost about half. The phase report names wide reads of test files too.

Not findings:

- **The traded tree made twice** (about 3 minutes each): the first traced gaps that the story marked *not traced*, and the second proved the changed retie, which the Definition of Done asks for.
- **The order of the heavy runs:** the oracle started after the second retie, so the traded build waited about 1 minute for its slot.
- **The scoped check** (4.7 minutes) and the full `verify` (4.8 minutes): C3 lay between them.
- **`retie.md#closed-forms`** (call 8, 31k of carry): the story's steps are there, and the owner edited it.
- **Wide greps** (calls 32, 35 and 37): about 30k of carry in all.

## Sketch

1. **For finding 1:** no new fix, since the opportunity already lists the candidates. Confidence: low on which of them works.
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 110k weighted tokens per run`

## Open questions

None beyond those of the opportunity.

## Ledger watch

- OPT-154: not exercised, no `--lints` run; the one scoped check (call 43), behind `lint:meta-docs`, passed first time
- OPT-161: not exercised, trigger not met: the full `verify` (call 58) passed
- OPT-195: not exercised, trigger not met: no list of over 100 examples was seen sorted by hand; the matches are edit scripts and small probes
- OPT-207: no effect, the `check-then-verify` warning came early in P1, and call 47 still piped `grammar-rows -- --check` to `tail` and went on to a whole build with `;`
- OPT-254: not exercised, no `verify` failed on a cite after the renders (calls 42 and 46)
- OPT-275: helped, the owner read the `--leftovers` list once (call 48, 2k tokens, 7k of carry), and it showed two cells of `terminology.md` with no tag that this trade moves, which the owner tagged; that is 2 of the 161 lines listed, one of them under *spelled as English*
- OPT-294: helped, the warning came with the traded build (call 47), and the owner took that build's end from its notice; its one wait loop after the warning (call 51, 1.7 min, on the log of an earlier call) also stopped at the task's own end, and the guard stopped no job
- OPT-307: helped, `lint:fallbacks` (call 42) and `lint:meta-docs` (call 43) ran before the scoped check, which passed; the full `verify` (call 58) passed too
- OPT-025: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-158: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-187: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-213: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
- OPT-222: not exercised, probe matched nothing
- OPT-224: not exercised, probe matched nothing
- OPT-226: not exercised, probe matched nothing
- OPT-229: not exercised, probe matched nothing
- OPT-231: not exercised, probe matched nothing
- OPT-239: not exercised, probe matched nothing
- OPT-240: not exercised, probe matched nothing
- OPT-244: not exercised, probe matched nothing
- OPT-249: not exercised, probe matched nothing
- OPT-252: not exercised, probe matched nothing
- OPT-257: not exercised, probe matched nothing
- OPT-258: not exercised, probe matched nothing
- OPT-260: not exercised, probe matched nothing
- OPT-261: not exercised, probe matched nothing
- OPT-264: not exercised, probe matched nothing
- OPT-265: not exercised, probe matched nothing
- OPT-266: not exercised, probe matched nothing
- OPT-271: not exercised, probe matched nothing
- OPT-272: not exercised, probe matched nothing
- OPT-277: not exercised, probe matched nothing
- OPT-278: not exercised, probe matched nothing
- OPT-281: not exercised, probe matched nothing
- OPT-282: not exercised, probe matched nothing
- OPT-284: not exercised, probe matched nothing
- OPT-286: not exercised, probe matched nothing
- OPT-293: not exercised, probe matched nothing
- OPT-295: not exercised, probe matched nothing
- OPT-296: not exercised, probe matched nothing
- OPT-297: not exercised, probe matched nothing
- OPT-299: not exercised, probe matched nothing
- OPT-303: not exercised, probe matched nothing
- OPT-306: not exercised, probe matched nothing
- OPT-308: not exercised, probe matched nothing
