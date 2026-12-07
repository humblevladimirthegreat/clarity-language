---
{
  "status": "merging",
  "epic": "shared-interpretation.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 4,
  "defer_until": null
}
---
All of it. A plan written before the runner sits where the plan of this story goes, `docs/plans/ready/shared-interpretation.md`: read it as a draft, recheck it against the code as it stands, and write over it. Its last phase rewrites the epics and plans it names; the stories of `mind-map-view.md`, `bounded-evaluator.md`, `who-knows-what.md` and `ageben-spec.md` wait for this one, so their plans start from what it leaves.

## Open decisions

1. **The changed say row (item 6 of `solver.md#holders-and-say-words`).** Adding a row needs the user to confirm its text. W1's draft: "Say words from different sources, reaches or endings never clash, but on a fitting act `sayStands(log, act)` ranks them (`permission-consent.md#say-precedence`). A later say with the opposite answer and the same `Who`, `Part`, `Reach` and `Ending` withdraws the earlier one, and so does the say repeated under `huvu-`. Then a ban beats a permission. Where a requirement meets a ban, the rules beat a person. A tacit say never outranks a stated one." The rules (`say.withdrawn`, `say.beats.ban`, `say.beats.rule`) are in the plan's Findings.
   - (a) Confirm it as drafted.
   - (b) Confirm it as amended by decisions 2 to 6.
   - (c) Rewrite it.

   **Recommendation:** (b) (high). The draft is right on the cases decision 8 orders, and decisions 2 to 6 fill the cases it leaves open.

   **User decision (2026-12-07):** (b), the draft confirmed as amended by decisions 2 to 6.
2. **Withdrawal under *no longer*.** `zazozon huvum vowurol hwuvam.` parses, and the phase word covers the say word, as decision 3 needs. But the solver has no row for the phase frame, so it leaves the reading out and `sayStands` never sees the withdrawal.
   - (a) A pair row for a phase word over a say word, where only `huvu-` writes a withdrawal.
   - (b) `sayStands` reads the frames itself, outside the rules.

   It is also open whether `huvur` (*paused*) withdraws.

   **Recommendation:** (a), with `huvur` not withdrawing (high for (a), since decision 5 wants one implementation; low on `huvur`, which needs a reading on already-still-yet.md).

   **User decision (2026-12-07):** (a), a pair row for a phase word over a say word where only `huvu-` writes a withdrawal; `huvur` does not withdraw.
3. **A tacit ban (`hwuvur`) against a stated grant.** Test 1 (ban beats permission) says the ban wins. The tacit clause says the stated grant wins.
   - (a) The ban wins.
   - (b) Apply the tacit clause first, so a tacit say counts only when no stated say fits the act.

   **Recommendation:** (b) (medium). The page reads `-r` as "a *no* that nobody said aloud", which a spoken yes should override.

   **User decision (2026-12-07):** (b), the tacit clause applies first, so a tacit say counts only when no stated say fits the act.
4. **One source bans, then grants.** Read literally, test 1 says the ban still wins.
   - (a) The ban wins.
   - (b) Withdrawal comes before ranking, so the later grant withdraws the ban.

   **Recommendation:** (b) (high). Otherwise a source could never lift its own ban.

   **User decision (2026-12-07):** (b), withdrawal comes before ranking, so the later grant withdraws the ban.
5. **One person requires an act and another person bans it.** No test of decision 8 orders this pair.
   - (a) The ban wins (fails closed).
   - (b) The result is unsettled.
   - (c) The later one wins.

   **Recommendation:** (a) (medium). It is the same direction as "a ban beats a permission".

   **User decision (2026-12-07):** (a), the ban wins (fails closed).
6. **An `e` say (*their call*, `hwuvel`) against a ban or a requirement.**
   - (a) Count it as a permission.
   - (b) Never rank it.
   - (c) Count it as a permission against a ban, and leave it unranked against a requirement.

   **Recommendation:** (c) (low). It needs a reading of `-e` on permission-consent.md.

   **User decision (2026-12-07):** (c), an `e` say counts as a permission against a ban and stays unranked against a requirement.
7. **Hinge standing.** The epic says a hinge's condition is *supposed*. The pages say `thahum` asserts its condition as the reason, and `thezem blarl` takes the obstacle as a fact. The outcomes of because, although, so-that and even-if have no row.
   - (a) Keep the epic's rule.
   - (b) Follow the pages: the conditions of because, only-because and although are transparent, even-if's condition is supposed, and all of those outcomes are transparent.

   **Recommendation:** (b) (high).

   **User decision (2026-12-07):** (b), follow the pages.
8. **Negation.** A standalone `thul` leaves the claim untouched, and verb `vul` and verb-internal ability are not on the frame path.
   - (a) `standingOf` also reads the claim's verb term, and standalone `/th/` joins are transparent.
   - (b) The reader lifts them into frames.

   **Recommendation:** (a) (medium).

   **User decision (2026-12-07):** (a), `standingOf` also reads the claim's verb term, and standalone `/th/` joins are transparent.
9. **First-mention noun.** Every lone first-mention noun is `slot:newMember`, so "a dog walks" would read as *scoped*.
   - (a) All of them are scoped.
   - (b) A singular one is transparent, and a plural or numbered one is scoped.

   **Recommendation:** (b) (medium).

   **User decision (2026-12-07):** (b), a singular first-mention noun is transparent, and a plural or numbered one is scoped.
10. **Bare `ham` (never, as far as I know) and `zexual blezahol` (a hook-narrowed closed universal).** No page states their standing.
    - (a) `ham` is scoped, like `zuam`.
    - (b) `ham` is denied, like bare *never*.

    **Recommendation:** (a) (medium). For `zexual blezahol`, **Recommendation:** transparent (low).

    **User decision (2026-12-07):** (a), `ham` is scoped like `zuam`, and `zexual blezahol` is transparent.
11. **Kinds the list leaves out.** This covers a plain statement with no channel; MAY, plan, attempt, `theyur` and `theyum`; and two kinds' frames meeting in one reading.
    - (a) A plain statement is `fact`; MAY, plan, attempt, `theyur` and `theyum` are `other`; and when two kinds meet, the order is force, then say, decision or want, rehearse, and fact last.
    - (b) Add a kind for each.

    **Recommendation:** (a) (medium).

    **User decision (2026-12-07):** (a), a plain statement is `fact`; MAY, plan, attempt, `theyur` and `theyum` are `other`; and where two kinds meet, the order is force, then say, decision or want, rehearse, and fact last.
