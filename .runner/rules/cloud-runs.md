# Cloud runs: this project

## The routine's name and keys
<a id="routine-names"></a>
<!-- when: adds=the-routine -->

- **Name.** The routine on claude.ai is named `ageben run-story`.
- **Repositories.** The routine has two: this one, and the queue runner's (`humblevladimirthegreat/story-runner`), which `.claude/cloud-setup-script.sh` installs from. The user adds the second on claude.ai.
- **Keys.** The routine's id and its token are in the main checkout's `.env`, under the two keys that `.env.example` lists for `run-story --in-cloud`.

## The real cloud run
<a id="real-cloud-run"></a>
<!-- when: adds=what-the-design-rests-on -->

- **Off for now.** No story has run in the cloud since the runner became a package of a private repository, and Claude Code's documentation doesn't say whether a cloud session can install from a second repository. So `cloudCap` stays 0 and no story is launched by hand, until one small story has gone from launch to landing in the cloud. A session that could not install the runner has every call blocked by the hooks.
- **Beyond the test world.** The story `cloud-push-probe` was the first real cloud run, launch to landing, since the record moved onto the branch.
