- Outcome: BLOCKED. The plan ends P1 on blocking decisions, as it says it will.
- Phase: P1 is finished: all units are merged, the plan is consolidated with K1's, W1's and P1's tables in Findings, and the stop is recorded on the Status line. P2 waits on the answers below.
- Commits: b1ef65a0f (A1), b58153b26 (E1), 7187dc0b2 (L1), c2a6f6b19 (P1), cba20860e (registry), 93cbeb184 (test-doc-reads), 0fe17638c (consolidation)
- Decided by agent: no review-later decisions. Four autonomous ones are on the Status line: number pairing, the *list* label, the `theyul` call shape, and *tell* = talk.
- Blocked: the say row text; withdrawal under *no longer*; a tacit ban against a stated grant; a ban then a grant from one source; a person's requirement against another person's ban; the `e` say; hinge standing; negation; first-mention nouns; bare `ham`; the kinds the list leaves out.
- Checks: `verify: PASS, 0 new, 0 resolved, 0 baseline still open`. The plan has no recall check.
- Units: 6 (4 code, 2 research).
- Inefficient: classifier outages cost several retries across workers. L1 surveyed frame values over every doc example. The `unit-worktree add` warning about a stale engine-diff record does not apply, since this plan has no harness diff.

## Open decisions

1. **The changed say row (item 6 of `solver.md#holders-and-say-words`).** Adding a row needs the user to confirm its text. W1's draft: "Say words from different sources, reaches or endings never clash, but on a fitting act `sayStands(log, act)` ranks them (`permission-consent.md#say-precedence`). A later say with the opposite answer and the same `Who`, `Part`, `Reach` and `Ending` withdraws the earlier one, and so does the say repeated under `huvu-`. Then a ban beats a permission. Where a requirement meets a ban, the rules beat a person. A tacit say never outranks a stated one." The rules (`say.withdrawn`, `say.beats.ban`, `say.beats.rule`) are in the plan's Findings.
   - (a) Confirm it as drafted.
   - (b) Confirm it as amended by decisions 2 to 6.
   - (c) Rewrite it.

   **Recommendation:** (b) (high). The draft is right on the cases decision 8 orders, and decisions 2 to 6 fill the cases it leaves open.
2. **Withdrawal under *no longer*.** `zazozon huvum vowurol hwuvam.` parses, and the phase word covers the say word, as decision 3 needs. But the solver has no row for the phase frame, so it leaves the reading out and `sayStands` never sees the withdrawal.
   - (a) A pair row for a phase word over a say word, where only `huvu-` writes a withdrawal.
   - (b) `sayStands` reads the frames itself, outside the rules.

   It is also open whether `huvur` (*paused*) withdraws.

   **Recommendation:** (a), with `huvur` not withdrawing (high for (a), since decision 5 wants one implementation; low on `huvur`, which needs a reading on already-still-yet.md).
3. **A tacit ban (`hwuvur`) against a stated grant.** Test 1 (ban beats permission) says the ban wins. The tacit clause says the stated grant wins.
   - (a) The ban wins.
   - (b) Apply the tacit clause first, so a tacit say counts only when no stated say fits the act.

   **Recommendation:** (b) (medium). The page reads `-r` as "a *no* that nobody said aloud", which a spoken yes should override.
4. **One source bans, then grants.** Read literally, test 1 says the ban still wins.
   - (a) The ban wins.
   - (b) Withdrawal comes before ranking, so the later grant withdraws the ban.

   **Recommendation:** (b) (high). Otherwise a source could never lift its own ban.
5. **One person requires an act and another person bans it.** No test of decision 8 orders this pair.
   - (a) The ban wins (fails closed).
   - (b) The result is unsettled.
   - (c) The later one wins.

   **Recommendation:** (a) (medium). It is the same direction as "a ban beats a permission".
6. **An `e` say (*their call*, `hwuvel`) against a ban or a requirement.**
   - (a) Count it as a permission.
   - (b) Never rank it.
   - (c) Count it as a permission against a ban, and leave it unranked against a requirement.

   **Recommendation:** (c) (low). It needs a reading of `-e` on permission-consent.md.
7. **Hinge standing.** The epic says a hinge's condition is *supposed*. The pages say `thahum` asserts its condition as the reason, and `thezem blarl` takes the obstacle as a fact. The outcomes of because, although, so-that and even-if have no row.
   - (a) Keep the epic's rule.
   - (b) Follow the pages: the conditions of because, only-because and although are transparent, even-if's condition is supposed, and all of those outcomes are transparent.

   **Recommendation:** (b) (high).
8. **Negation.** A standalone `thul` leaves the claim untouched, and verb `vul` and verb-internal ability are not on the frame path.
   - (a) `standingOf` also reads the claim's verb term, and standalone `/th/` joins are transparent.
   - (b) The reader lifts them into frames.

   **Recommendation:** (a) (medium).
9. **First-mention noun.** Every lone first-mention noun is `slot:newMember`, so "a dog walks" would read as *scoped*.
   - (a) All of them are scoped.
   - (b) A singular one is transparent, and a plural or numbered one is scoped.

   **Recommendation:** (b) (medium).
10. **Bare `ham` (never, as far as I know) and `zexual blezahol` (a hook-narrowed closed universal).** No page states their standing.
    - (a) `ham` is scoped, like `zuam`.
    - (b) `ham` is denied, like bare *never*.

    **Recommendation:** (a) (medium). For `zexual blezahol`, **Recommendation:** transparent (low).
11. **Kinds the list leaves out.** This covers a plain statement with no channel; MAY, plan, attempt, `theyur` and `theyum`; and two kinds' frames meeting in one reading.
    - (a) A plain statement is `fact`; MAY, plan, attempt, `theyur` and `theyum` are `other`; and when two kinds meet, the order is force, then say, decision or want, rehearse, and fact last.
    - (b) Add a kind for each.

    **Recommendation:** (a) (medium).
