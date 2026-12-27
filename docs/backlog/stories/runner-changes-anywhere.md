---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-repository"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": false
}
---
Builds `separate-runner.md#changes`: a story of any project can change the runner, and the change lands in the runner's repository.

Its effort is `xhigh` because it lands in two repositories, and a mistake between the two would leave one ahead of the other unseen. It can't run in the cloud, since the runner's clone is on this machine.

## Definition of Done

- A story with `"target": "runner"` gets a worktree of the runner's clone beside its own, and its phase owner is told which is which. A machine with no such clone gets a refusal that names the setting.
- The changed runner can rehearse a story of the project before it lands, and the runner under way stays on its pin.
- The landing goes in the order of `separate-runner.md#changes`. A test stops it after each step, and a second try goes on from there with nothing landed twice.
- Two projects that land runner changes at the same time go one after the other, and the second is rebased and checked again. A test does it.
- The runner's own checks run the three sample projects and every recording, and a change that breaks one of them doesn't land.
- A story that needs a push that is refused, because it has no access or the branch moved, stops with that reason and keeps its work.
- A setting added by such a story has a default, and a project on the version before it updates with no edit to its settings. A test keeps an older settings file for this.
- An optimization from a retro lands in the runner's repository when it changes the runner, with its entry in the runner's ledger, and in the project otherwise. The ledger's present entries are sorted between the two.
- A real change to the runner, one of this repo's open follow-ups, has landed this way.
- `npm run verify -- --changed` passes.
