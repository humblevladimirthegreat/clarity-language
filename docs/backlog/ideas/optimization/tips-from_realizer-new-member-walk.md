# Tips from realizer-new-member-walk

**Status:** IDEA, 2026-12-23 (retro of `realizer-new-member-walk.md`).

One phase, one phase owner (`8eeb1967`), no subagents: 29 tool calls, 17 API calls, 628k weighted, $2.15, 24 min. The story's size and effort (`high`) fitted. No token cause reaches the threshold.

## Problem

1. **`engine-diff` and the full verify waited for the shared heavy slot**: **8.8 critical-path minutes** of the phase's 24, with nothing running beside them. `HEAVY_SLOTS` was 1.
   - Call 19, `engine-diff -- --diff`: waited 4.9 min and ran for 1.0, behind a build of `forms-composed-members` and then one of `wizard-tools`.
   - Call 28, the phase's one full `verify`: its build waited 3.9 min and ran for 3.3, behind the start baseline of `wizard-place-query`.

   With the slot free, both waits would have been near zero. Neither run was a repeat, and the procedure asks for both.

## Open questions

1. Should `heavy-slot-wait` stay `done`? Its fix has merged, yet later retros still add to it, and a `done` opportunity is never notified again.
   - (a) leave it `done` and accept the wait as the price of parallel stories
   - (b) set it back to `open`, so a refill looks for a fix that covers an owner's own `engine-diff` and full verify

   **Recommendation:** (b), medium: this run's waits were the owner's own runs, which the merged fix does not touch.
