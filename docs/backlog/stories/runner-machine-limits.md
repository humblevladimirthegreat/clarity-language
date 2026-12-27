---
{
  "epic": "separate-runner.md",
  "after": [
    "runner-own-folder"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "reload": true,
  "cloud": false
}
---
Builds `separate-runner.md#machine`: runners of several projects on one machine share its slots and its memory.

Its effort is `xhigh` because it changes locks that several processes wait on. It can't run in the cloud, since it is measured on this machine.

## Definition of Done

- The heavy slots, the test slots, the free-memory floor and the load samples are in one folder for the user, or in the one the settings name.
- Two clones of different projects never hold more heavy slots together than the machine's setting allows. A test starts both.
- A waiting check says which project and command holds the slot, and a holder that died frees it, in whichever project it was.
- A checkout on the version before this story and one after it, side by side, don't both take a heavy slot. If they can't be made to agree, the page says how to switch over safely.
- Two containers that mount the same folder share the slots, tried in this machine's dev container and beside it, and the page says what the mount needs.
- The status and the runner page list the other runners on the machine by project, with what each is at.
- `docs/meta/` or the runner's pages say what is shared and what isn't, the usage limit included.
- `npm run verify -- --changed` passes.
