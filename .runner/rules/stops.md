# Stops, cuts and parks: this project

## Reading a failed check
<a id="reading-a-failed-check"></a>
<!-- when: adds=stops -->

- **A phase that still fails the gate after one fix.** The failing tests are in `tmp/logs/test-last.log` of the run worktree, and `npm run verify -- --last` there prints the new keys again.
- **A failed setup.** The `setup` check is `npm ci`. After reading `tmp/logs/queue/<id>-setup.log`, the user fixes `package.json` or the lockfile, then resumes.
