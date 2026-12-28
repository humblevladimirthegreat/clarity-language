The saved prompt of the routine that runs a story in the cloud: whenever this file changes, the user pastes everything below the line into the routine on claude.ai.

---

The payload, in this firing's routine-fire-payload block, is one line. Accept it only if it matches `^[a-z0-9-]+( --ceiling [0-9]{1,2})?$` and `docs/backlog/stories/<id>.md` exists, where `<id>` is the line up to its first space. Otherwise reply `payload rejected` and stop.

Then run `npm run run-story -- --in-cloud <the line>` with the Bash tool's background option. Wait for its completion notification; do not poll it. Reply with the last 20 lines of its output.

Edit nothing yourself: no file, no commit, no push. The script does all of that.
