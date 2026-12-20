# Roots for the permission check's tool words

**Status:** IDEA, 2026-12-20. From the follow-ups refill `follow-ups-refill-2026-12-20`: three follow-up items that name `src/agent/permissions/check.ts`, each asking for one missing root.

**Related:** [`src/agent/permissions/check.ts`](../../../../src/agent/permissions/check.ts), [`src/agent/permissions/readback.ts`](../../../../src/agent/permissions/readback.ts), [agent-permissions.md](../../../meta/agent-permissions.md), [`data/lexicon-published.csv`](../../../../data/lexicon-published.csv).

## Problem

The permission check says each tool call as an Ageben claim. It picks the call's verb from `ACTION_SENSES` (`check.ts:27`) and the payload's noun from `KIND_SENSES` (`check.ts:36`), each by the concrete sense of a published root. The cause is that the published lexicon has no roots for computer work. So under decision 10 of `agent-tool-permissions.md#open-decisions`, each class whose sense has no root takes the nearest root, and each gap got its own follow-up:

- **read** takes *eye* (`ayebe`, its verb *see*);
- **run a program** takes *play-button* (`uyugo`, *it begins the action*), while the root named *run* (`eruvo`) means the running of legs;
- **command** (a line a shell runs) takes *program* (`ebuyo`).

All three are stand-ins for one missing piece of vocabulary, and the next class or kind the agent needs (*delete*, *fetch*, *a URL*) will hit the same gap. [agent-permissions.md](../../../meta/agent-permissions.md) lines 39 to 50 show the stand-ins to the reader.

## Sketch

Bring the tool vocabulary to the user in one review, not one root at a time: one candidate for each of *read*, *run a program* and *command*, plus whatever the next class or kind will need, each spelled by `npm run convert-word`. Where an existing root already covers the sense, the candidate is a new verb sense on that root (`english_by_pos`, the way *eye* carries `v:see`): *page* (`obono`, aliases *document*, *text*) could carry *read*. Once the user picks, each sense table entry moves onto its root in one change. `readback.ts:39` finds the class by `ACTION_SENSES`, so it follows the table, and the rows of agent-permissions.md change to match.

## Open questions

1. **A new root, or a new verb sense on an existing root?** (a) A new root for each sense; (b) a verb sense on the nearest existing root (*page* for *read*; *program* for *run a program*, used as a verb); (c) keep the stand-ins and only document them. **Recommendation (medium):** (b) where a root's concrete sense already holds the thing acted on, (a) for *command*, since no root is a shell line.
2. **Do stored grants change?** A grant the user wrote with the stand-in verb (`vayebel` for *read*) would stop matching once the table moves. Options: (a) take both verbs for one release; (b) move at once, since no grant is stored outside tests yet. **Recommendation (low):** (b), once `git grep` over the tests confirms it.
3. **Which open stories would this trim?** None today: no open story edits `src/agent/permissions/`. The change ends the follow-up items this idea came from.
