# Standing epics: this project

## The standing epics here
<a id="project-standing-epics"></a>
<!-- when: adds=story-fields -->

The standing epics are `optimization.md`, `follow-ups.md`, `hygiene.md`, `agent-ideas.md` and `full-check.md` ([follow-ups](../node_modules/story-runner/docs/backlog.md#follow-ups)).

## Their files
<a id="project-epic-files"></a>
<!-- when: adds=the-epic-file -->

- **The left-out list.** `optimization.md` keeps a `## Left out` section.
- **The passes line.** `full-check.md` has a **Passes:** line, which names `scripts/lib/full-check-passes.json`.

## The backlog's tests
<a id="project-refill-tests"></a>
<!-- when: adds=refill, passes-age -->

- **The command.** The tests that check for a second open refill of one scope, and for a passes file that is missing or does not parse, are part of `npm test`.

## Old passes and a release
<a id="project-release-passes"></a>
<!-- when: adds=passes-age -->

- **At a release.** [A release](../../docs/meta/releases.md#releasing) prints the age of the last passes in the same words as the epic's views, and warns past 14 days.

## How each epic's refill finds its work
<a id="project-refill-work"></a>
<!-- when: adds=refill-work -->

- **They group.** The refills of `follow-ups.md` and `agent-ideas.md` group items and ideas that were written earlier, and do not check whether one still holds.
- **They measure.** The refills of `optimization.md` and `hygiene.md` find their work by measuring the code as it stands.
- **It runs checks.** The refill of `full-check.md` finds its work by running the checks too slow for a build.
- **Scouts.** The epic whose refill searches with scouts and a synthesizer is `optimization.md`.

## What the auditor leaves alone here
<a id="project-auditor"></a>
<!-- when: adds=auditor -->

- **Quoted items and ideas.** The epics whose refills only group are `follow-ups.md` and `agent-ideas.md`. The auditor does not check an item or idea that one of their stories quotes, and fails no story because one is out of date.
- **`xhigh` it may set.** `agent-ideas.md#kinds` lets the auditor set `xhigh` for the kinds `ruling` and `root-cause`.

## Kinds here
<a id="project-kinds"></a>
<!-- when: adds=kinds -->

- **Also always review:** a change to `data/` or `docs/grammar/`.
- **Taken off the list.** `agent-ideas.md#kinds` takes its `ruling` and `root-cause` stories off part of the always-review list.
- **Proof of a refactor.** A `refactor` story under `src/` must run `engine-diff --diff`, `round-trip -- --check` and `npm test`.
