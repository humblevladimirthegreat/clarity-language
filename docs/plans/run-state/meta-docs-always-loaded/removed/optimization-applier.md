# Removed from `optimization-applier.md`

Old lines are of `.claude/agents/optimization-applier.md` at `18991fb91`. Lines in `optimizations.md` are of the page as this unit leaves it.

| Old line | Text | Carrier |
|----------|------|---------|
| `optimization-applier.md:16` | Unlabeled sketches. Give each sketch with no Tier: line its tier | `docs/meta/procedures/optimizations.md#applier`, line 218 (labels at `#tiers`, lines 28-33) |
| `optimization-applier.md:16` | Note the label; step 6 writes it into the tips file. | `docs/meta/procedures/optimizations.md#applier`, lines 218 and 231 |
| `optimization-applier.md:17` | Unattended sketches. Take them one at a time. Note the commit | `docs/meta/procedures/optimizations.md#applier`, line 219 |
| `optimization-applier.md:17` | Re-check the envelope against the code as it stands now | `docs/meta/procedures/optimizations.md#applier`, line 219; the envelope's parts at `#unattended`, lines 42-55 (the `restated` finding) |
| `optimization-applier.md:17` | A sketch that fails any of them is needs-user, with the reason. | `docs/meta/procedures/optimizations.md#applier`, line 219 |
| `optimization-applier.md:17` | Check that the fix is not already in place; when it is | `docs/meta/procedures/optimizations.md#applier`, line 219 (its *step 5* is the tips-file step, 6 here) |
| `optimization-applier.md:18` | make the edit and the test the sketch names, nothing more | `docs/meta/procedures/optimizations.md#applier`, line 220 |
| `optimization-applier.md:19` | run npm test -- <file> for each test file the edit | `docs/meta/procedures/optimizations.md#applier`, line 221 |
| `optimization-applier.md:20` | commit the fix alone: optimization OPT-NNN: <title>, with the next free id | `docs/meta/procedures/optimizations.md#applier`, line 222; the next id at `#ledger-entries`, line 125 |
| `optimization-applier.md:21` | add its ledger entry, with the fix commit's short hash | `docs/meta/procedures/optimizations.md#applier`, line 223 |
| `optimization-applier.md:21` | Run npm run -s optimization-ledger -- --check, which names a malformed probe | `docs/meta/procedures/optimizations.md#applier`, line 223; malformed probes at `#probe`, line 168 |
| `optimization-applier.md:21` | A revert of the fix then keeps the record. | `docs/meta/procedures/optimizations.md#applier`, line 223 |
| `optimization-applier.md:23` | When the fix fails its check and you cannot fix it | `docs/meta/procedures/optimizations.md#applier`, line 225 |
| `optimization-applier.md:24` | Deferred sketches. Add each as a ledger entry with Status: deferred | `docs/meta/procedures/optimizations.md#applier`, line 226 |
| `optimization-applier.md:24` | Give it a Probe: as in step 2. | `docs/meta/procedures/optimizations.md#applier`, line 226 |
| `optimization-applier.md:24` | Leave the sketch in the tips file. | `docs/meta/procedures/optimizations.md#applier`, line 226 |
| `optimization-applier.md:25` | Watch lines. For each line under the tips file's Ledger watch | `docs/meta/procedures/optimizations.md#applier`, line 227 |
| `optimization-applier.md:25` | Set the statuses of the page's lifecycle that need no change | `docs/meta/procedures/optimizations.md#applier`, line 227; the conditions at `#lifecycle`, lines 94-95 |
| `optimization-applier.md:25` | Then run npm run -s optimization-ledger -- --dormant: it marks dormant | `docs/meta/procedures/optimizations.md#applier`, line 227; the rule at `#lifecycle`, line 99 |
| `optimization-applier.md:25` | Never set or clear dormant by hand, and never mark an entry | `docs/meta/procedures/optimizations.md#applier`, line 227; no probe, never dormant at `#lifecycle`, line 99 |
| `optimization-applier.md:25` | Run npm run -s optimization-ledger -- --check, and commit the ledger edits | `docs/meta/procedures/optimizations.md#applier`, line 227 |
| `optimization-applier.md:25` | Then, one entry at a time, starting from a clean tree: | `docs/meta/procedures/optimizations.md#applier`, line 227 |
| `optimization-applier.md:26` | a revert, after one harm on an unattended entry, or three | `docs/meta/procedures/optimizations.md#applier`, line 228; the conditions at `#lifecycle`, lines 95-96 |
| `optimization-applier.md:26` | When the revert conflicts (git revert --abort) or fails its check | `docs/meta/procedures/optimizations.md#applier`, line 228 |
| `optimization-applier.md:26` | Commit the ledger alone: optimization-ledger: OPT-NNN <new status>. | `docs/meta/procedures/optimizations.md#applier`, line 228 |
| `optimization-applier.md:27` | promote: apply the deferred entry as in step 2, from its sketch | `docs/meta/procedures/optimizations.md#applier`, line 229 |
| `optimization-applier.md:27` | When it lands, its Applied: takes the fix commit | `docs/meta/procedures/optimizations.md#applier`, line 229 |
| `optimization-applier.md:27` | Commit the ledger alone, as in step 2. | `docs/meta/procedures/optimizations.md#applier`, line 229 |
| `optimization-applier.md:28` | Opportunities. For each opportunity sketch, add or update the ledger's opportunity | `docs/meta/procedures/optimizations.md#applier`, line 230; the **Estimate:** shape at `#ledger-opportunities`, line 114 |
| `optimization-applier.md:28` | Mark it to notify when the total first passes the page's bar | `docs/meta/procedures/optimizations.md#opportunities`, line 187; **Notified:** at `#applier`, line 230 |
| `optimization-applier.md:28` | Run npm run -s optimization-ledger -- --check, then commit the ledger alone | `docs/meta/procedures/optimizations.md#applier`, line 230 |
| `optimization-applier.md:29` | Tips file. Remove from it each sketch you applied | `docs/meta/procedures/optimizations.md#applier`, line 231 |
| `optimization-applier.md:29` | Write the labels steps 1 and 2 noted onto the sketches | `docs/meta/procedures/optimizations.md#applier`, line 231 |
| `optimization-applier.md:29` | When nothing but the header is left, delete the file | `docs/meta/procedures/optimizations.md#applier`, line 231 |
| `optimization-applier.md:29` | Commit: optimization: trim <tips file>. | `docs/meta/procedures/optimizations.md#applier`, line 231 |
| `optimization-applier.md:30` | Result. Write the result file your prompt names, as JSON | `docs/meta/procedures/optimizations.md#applier`, line 232 |
| `optimization-applier.md:30` | applied holds the ids that landed in step 2 or a promote | `docs/meta/procedures/optimizations.md#applier`, line 232 |
| `optimization-applier.md:34` | Never apply a needs-user sketch, or one whose tier you are unsure of | `docs/meta/procedures/optimizations.md#applier`, line 234 |
| `optimization-applier.md:35` | Never edit src/, data/, docs/grammar/, AGENTS.md, the permissions | `docs/meta/procedures/optimizations.md#applier`, line 234 |
| `optimization-applier.md:36` | Edit the ledger only as these steps say. | `docs/meta/procedures/optimizations.md#applier`, line 234 |
| `optimization-applier.md:36` | Never set an opportunity to queued or dismissed: only the user does. | `docs/meta/procedures/optimizations.md#ledger-opportunities`, line 120 |
| `optimization-applier.md:40` | You start without AGENTS.md; these are the parts of it | deleted: the generated rules block replaces the section's own intro |
| `optimization-applier.md:42` | Never link to a file under docs/backlog/ or docs/plans/ | rules file `no-backlog-links` |
| `optimization-applier.md:43` | Scratch scripts go in tmp/scratch/. | rules file `scratch-tmp-tiers` |
| `optimization-applier.md:43` | List a long file's headings with npm run -s outline | rules file `outline-long-files` |
| `optimization-applier.md:43` | Grep with -l or -c first. | rules file `grep-l-first` |
| `optimization-applier.md:44` | Tests: npm test -- FILE, never a bare tsx --test | rules file `npm-test-only` |
| `optimization-applier.md:44` | npm test ends with a failure footer (file:line, the fix | rules file `failure-footer` |
| `optimization-applier.md:45` | Checks: npm run verify -- --changed, never the full npm run verify | rules file `verify-quiet` |
| `optimization-applier.md:45` | npm run verify -- --last prints the last run's new errors | rules file `verify-quiet` |
| `optimization-applier.md:46` | A hook that denies or nudges calls logFire from scripts/hooks/fire-log.mjs | rules file `hook-fire-log` |
| `optimization-applier.md:47` | Never run prettier (a hook denies it): match the surrounding code's | rules file `no-prettier` |
| `optimization-applier.md:48` | Commit only the paths you changed: git add <paths> and git commit | rules file `commit-own-paths` |
| `optimization-applier.md:48` | Never commit files under tmp/. | rules file `commit-own-paths` |
| `optimization-applier.md:49` | If a Bash call fails because the auto-mode classifier gave no verdict | rules file `classifier-retry` (its fallback stays under *Stop and report*) |
