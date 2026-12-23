---
{
  "epic": "agent-ideas.md",
  "after": [
    "wizard-place-query"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Gives the permission check real words for *read*, *run a program* and *command*, in place of the three stand-in roots it says them with today. *Read* is in the dictionary already; the other two are for you to choose.

It waits on `wizard-place-query`, which edits `docs/meta/generic-ui.md`, as `wizard-tools` before it does with `src/generic-ui/mcp-apps.test.ts`.

**Ideas:**

- `permission-sense-roots.md`, *Roots for the permission check's tool words*:

  > The permission check says each tool call as an Ageben claim. It picks the call's verb from `ACTION_SENSES` (`check.ts:27`) and the payload's noun from `KIND_SENSES` (`check.ts:36`), each by the concrete sense of a published root. The cause is that the published lexicon has no roots for computer work. So under decision 10 of [the closed epic *agent-tool-permissions*], each class whose sense has no root takes the nearest root, and each gap got its own follow-up:
  >
  > - **read** takes *eye* (`ayebe`, its verb *see*);
  > - **run a program** takes *play-button* (`uyugo`, *it begins the action*), while the root named *run* (`eruvo`) means the running of legs;
  > - **command** (a line a shell runs) takes *program* (`ebuyo`).
  >
  > All three are stand-ins for one missing piece of vocabulary, and the next class or kind the agent needs (*delete*, *fetch*, *a URL*) will hit the same gap. [agent-permissions.md](../../meta/agent-permissions.md) lines 39 to 50 show the stand-ins to the reader.

**State at the refill (2026-12-22):** holds, and the idea is wrong about *read*. The tables have moved: `ACTION_SENSES` is `src/agent/permissions/act.ts:23` and `KIND_SENSES` is line 32 (`fbf67c580`). `docs/meta/agent-permissions.md` shows the stand-ins (lines 37-50) and says that *a follow-up puts each missing root before the user*.

| Class or kind | Root today | What it says |
|---------------|-----------|--------------|
| read | *eye* `ayebe` | *see* |
| run | *play-button* `uyugo` | *press play* |
| command | *program* `ebuyo` | *program*; its picture is a person programming |
| write, send, file, folder | `aruyo`, `oboha`, `avona`, `ovona` | *write*, *send*, *file*, *folder*: no stand-in |

**Ageben has a word for *read*:** the dictionary compound `analayebe` (*book* and *eye*), which `roles.md#role-compounds`, `permission-consent.md` and `say-people-places.md` use. `yol d<notes/today.txt> vanalayebel.` parses, glosses `v-read`, and the reader gives its verb the root `analayebe`. The check misses it because it looks its words up among the published roots only (`rootOf`, `src/realize/words.ts:108`).

**Cases so far:** `08b4927e5` (`agent-permissions-core` C1: read, run) and `49797e248` (`agent-permissions-sets` C3: command). Each was one table cell, and each left a follow-up asking for one root.

**Cases still open:** the three. No class or kind was added since, and no code or story asks for *delete*, *fetch* or *a URL*.

**Open stories it would trim:** none. No grant is stored outside tests, so moving the table strands nothing.

## Open decisions

1. **One review, or one word at a time.**
   - (a) Settle all three words now, and let the check use dictionary compounds, which all three need. One phase.
   - (b) Carry on: a follow-up and a table cell for each word, when someone asks.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). *Azozon may run the command …* uses two of the words in one sentence, so they are best chosen side by side.

   **User decision (2026-12-23):** (a). *Azozon may run the command …* uses two of the words in one sentence, so they are best chosen side by side.

2. **The verb *read*.** `yol d<notes/today.txt> vayebel.` says *see notes/today.txt*.
   - (a) The dictionary's own word: `yol d<notes/today.txt> vanalayebel.`
   - (b) Keep *eye*, *see*.

   **Class:** review later, Meanings.
   **Recommendation (high):** (a). It is the word a learner is taught for *read*, so a person who asks an agent to read a file will write it, and today the check does not see that as the read class.

   **User decision (2026-12-23):** (a). It is the word a learner is taught for *read*, so a person who asks an agent to read a file will write it, and today the check does not see that as the read class.

3. **The verb *run a program*.** `vuyugol` says *press play*.
   - (a) A new dictionary compound, *program* on *play-button*: to start a program.
   - (b) A verb sense on *program*. `vebuyol` already reads as *to program*, which is writing one.
   - (c) Keep *play-button*, whose abstract sense is *commencement*.

   **Class:** review later, New learning.
   **Recommendation (medium):** (a). Both parts are roots a learner can picture, and it cannot be taken for playing a song or for writing code. The cost is one more word to learn.

   **User decision (2026-12-23):** (a). Both parts are roots a learner can picture, and it cannot be taken for playing a song or for writing code. The cost is one more word to learn.

4. **The noun *command*,** a line you give a shell.
   - (a) A new dictionary compound, *laptop* on *traffic-light* read as its abstract sense *directive*: what you tell a computer to do. Several entries read their head so (*payday* reads *sunrise* as *day*).
   - (b) A new root, its picture a prompt line on a screen.
   - (c) Keep *program*.

   **Class:** review later, New learning.
   **Recommendation (medium):** (a). It needs no new root, and *program* names the thing a command starts, not the command. (b) is better if you expect to use the word often, since a root is shorter.

   **User decision (2026-12-23):** (a). It needs no new root, and *program* names the thing a command starts, not the command. (b) is better if you expect to use the word often, since a root is shorter.

5. **Words for what may come next** (*delete*, *fetch*, *a URL*).
   - (a) Only the three words in use.
   - (b) Those as well, chosen now.

   **Class:** autonomous, Lexicon detail.
   **Recommendation (medium):** (a). Nothing would say them yet, and a word chosen with no sentence to use it in is easily the wrong one.

   **User decision (2026-12-23):** (a). Nothing would say them yet, and a word chosen with no sentence to use it in is easily the wrong one.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The compounds.** Add the two rows to `data/lexicon-compounds.csv` by `npm run -s procedure -- lexicon add-compound`, which has the test each must pass and the choice of head. If one fails it, take the next option of its decision and say so in the handoff.
3. **The lookup.** `senseLeaf` in `src/agent/permissions/act.ts` takes a published root's concrete sense. Let it take a dictionary compound's gloss as well, through one function that `src/agent/permissions/readback.ts:42` and `src/generic-ui/host.ts:408` also use, since both look a word up the same way and would miss a compound. It throws when nothing has the sense, as now.
4. **The tables.** *read* takes *read*, *run* and *command* take the new entries, and both comments lose their stand-in sentence.
5. **What is written by hand.** `src/generic-ui/fixtures/filesystem.txt` (lines 5, 9 and 13) spells the read verb `vayebel`, and its English says *sees*. Move it with the table, with the lines in the tests that mean the class.
6. **The pages.** `docs/meta/agent-permissions.md` lines 37-50 and its examples, and `docs/meta/generic-ui.md` line 169 and the example after it.

`vayebel` then names no action class, so a grant to *see* a file no longer covers reading it. Say so where the page lists the classes.

**Files:** `data/lexicon-compounds.csv` and what a new row regenerates, `src/agent/permissions/act.ts`, `src/agent/permissions/readback.ts`, `src/agent/permissions/canonical.test.ts`, `src/agent/permissions/check.test.ts`, `src/agent/permissions/question.test.ts`, `src/agent/permissions/readback.test.ts`, `src/generic-ui/host.ts`, `src/generic-ui/fixtures/filesystem.txt`, `src/generic-ui/filesystem.test.ts`, `src/generic-ui/mcp-apps.test.ts`, `docs/meta/agent-permissions.md`, `docs/meta/generic-ui.md`.

## Definition of Done

- `npm test -- src/agent/permissions src/generic-ui`, with a grant to *read* a file that allows the read call, and one to *see* it that does not
- `git grep -n -e vayebel -e vuyugol -- src/agent src/generic-ui docs/meta/agent-permissions.md docs/meta/generic-ui.md` finds only lines that mean seeing or pressing play
- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- `npm run verify -- --changed`
