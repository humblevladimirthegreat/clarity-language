---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "solver-interpreter-follow-ups-2026-12-24"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "ruling",
  "audit": "review"
}
---
Makes six rulings on what a person's rule says to the permissions check and to the generic UI's gate: a rule over a folder, a path spelled another way, and a rule that opens with two act words. Then it builds them, so that a ban is not missed.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

**Ideas:**

- `gate-query-inputs-and-folders.md`, *What the gate knows of a folder*:

  > **Problem.**
  >
  > A ban that names a folder is missed in silence by the generic UI, in two ways:
  >
  > - **A file in the folder.** Under `zezuyon dual gwedovonal bl<notes> vayebel hwuvul.` (*Ezuyon may not see anything that notes holds*), `yol d<notes/a.txt> vayebel.` still reads the file, and so does a file that a list found. The check can hold the ban when it is given the path's `folders`, and `gate` gives none.
  > - **The folder itself, when a query lists it.** `yel dar z<notes> vovonal.` has the folder on `/z/`. The check puts the host there, as the one who calls, so the act asked about is *Ezuyon holds*, with no folder in it. No rule can say that the host may not list `notes`: the verb has no other role for it. The wizard's *what does the guard hold?* loses its input the same way.
  >
  > A path also has several spellings: `notes/a.txt` and `/home/me/notes/a.txt` are one file, and a rule may use either.
  >
  > **Sketch.**
  >
  > - An adapter may say what folders a path sits in, in every spelling a person may use: relative to each folder the server was given, and absolute. `connectFilesystem` knows those folders. The host asks it for each value whose `resource` is a file or a folder, and passes the answer as `folders`.
  > - A query whose input sits on `/z/` is asked about by a second act that has a place for that input, as question 1 decides.
  >
  > The noun of an input in any other role is a small fix of its own, which the same refill groups with the gate's other items.

- `stacked-rule-in-the-gate.md`, *What a stacked rule says to the permissions check*:

  > **Problem.**
  >
  > A rule that starts with `yul yal` or `yol yal` never reaches the permissions check:
  >
  > - `yul yal zazozon davonal vobohal hwovul.` holds a say word. The solver leaves the sentence out, since an act word other than the statement word has no row. The question *is Azozon forbidden to send a file?* is *unknown*; without `yul yal`, or after `yal yal`, it is *yes*.
  > - `yul yal zazozon davonal vobohal.`, the same house rule with no say word, is left out the same way.
  >
  > The generic UI names each such rule under `unreadRules` on a call that the rule did not hold back, so the miss is not silent. The call still runs.
  >
  > The pages do not agree on what the first sentence says:
  >
  > - `more-turn-words.md#stacked-acts`: the first word is the real act, and the second only says how it sounds. So `yul yal` forbids and states nothing.
  > - `clause.md#which-covers-which`: the act word covers the rest of its sentence, the say word too. The reader orders them this way. Read strictly, the sentence forbids a ban.
  > - `ageben-spec.md#statement-kinds`: a sentence with both is a norm *and* a requirement, and both are allowed.
  >
  > **Sketch.**
  >
  > Question 1 decides what a say word under a command or prohibition word says, and `permission-consent.md` gets a sentence for it. Question 2 decides whether the act word itself is a say. If it is, the solver writes a stacked rule as the say term it amounts to, and the check, `unreadRules` and the spec's kinds follow.

**Probes at the refill (2026-12-24).** Every form below parses.

| Log | Asked of | Answer |
|-----|----------|--------|
| `yul yal zazozon davonal vobohal hwovul.` | the solver: `zazozon davonal vobohal hwovul.` | *unknown*, left as `noRow edge:force` |
| `yul yal zazozon davonal vobohal hwoval.` | the solver: `zazozon davonal vobohal hwoval.` | *unknown*, left the same way |
| `yol yal zazozon davonal vobohal hwovol.` | the solver: `zazozon davonal vobohal hwovol.` | *unknown*, left the same way |
| `yul zazozon davonal vobohal hwovul.`, one act word | the solver: `zazozon davonal vobohal hwovul.` | *unknown*, left the same way |
| `yal yal zazozon davonal vobohal hwovul.` | the solver: `zazozon davonal vobohal hwovul.` | *yes* |
| `yul yal zazozon davonal vobohal hwovul.` | the check: a send of `x.txt` | *deny*, by silence; the rule is under `unread` as `token.force (noRow)` |
| `zazozon dual gwedovonal bl<notes> vanalayebel hwuvul.` (*read*) | the check: a read of `notes/a.txt` with the folder `notes` | *deny*, forbidden |
| the same | the same call with no folder | *deny*, by silence, so a person's own command would run |
| `zazozon dual gwedovonal bl<notes> vayebel hwuvul.` (*see*) | the same call with the folder | *deny*, by silence: a rule over *seeing* does not reach *reading* |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`). Decisions 1 to 3 are the first idea's questions, and 4 to 6 the second's.

1. **How a rule about listing a folder is said.** The check puts the host on `/z/`, so *Ezuyon holds* has no place for the folder that `yel dar z<notes> vovonal.` lists.
   - (a) As reading the folder, for every application: the host asks about that act beside the query's own.
   - (b) By a field in the binding file, which names the act class and the role for a query's input. Each application says what its query does.
   - (c) Not at all: a query is allowed or banned by its verb, and the page says so.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (b), and the filesystem's binding says that its list reads the folder. A person can then ban listing one folder, which (c) leaves them no words for, and the wizard's *hold* is not called reading, as (a) would. The rule is `zezuyon d<notes> vanalayebel hwuvul.` (*Ezuyon may not read notes*). The idea wrote it with *see* (`vayebel`), which the check does not take for reading (`agent-permissions.md#the-act`).
2. **Which spellings of a path count as one path.** `notes/a.txt` and `/home/me/notes/a.txt` are one file.
   - (a) The host gives the check every spelling of each folder, and the file's own path as the person wrote it. A ban on one exact file holds only for the spelling it uses.
   - (b) The adapter turns every path into one spelling before the call and the check, and reads the rules in it too.
   - (c) As (a), and the check is asked once for each spelling of the file's path. A ban on any of them holds.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (c). A person's ban holds however the path is written, and their words and the call stay as they wrote them. (a) misses a ban on one exact file, and (b) rewrites what a rule says.
3. **Whether a link to a folder or a file counts as a path to it.**
   - (a) No: only the path's text counts, and the page says so as a limit.
   - (b) Yes, for a server the host starts on its own machine: the real path is one more spelling, given with the others of decision 2. A path that does not resolve adds none.

   **Class:** review later, Meanings. **Confidence:** medium. The idea leaned to (a) at low confidence, because the server refuses a path that leads out of its folders.
   **Pick:** (b). The server follows a link that stays inside its folders (`validatePath` in the package's `dist/lib.js` compares the real path with the allowed folders alone), so under (a) a link beside `notes` reads a file in it past a ban. The one adapter with paths, `connectFilesystem`, starts its server on the same machine.
4. **Whether a say word under `yul yal` or `yol yal` still states its say.**
   - (a) No: the act word covers it, so no say is stated.
   - (b) Yes, whatever the act word. `yul yal … hwoval`, a prohibition with *may* in it, is then a permission.
   - (c) Yes, but only where the two agree: `yul yal` with a ban, `yol yal` with a requirement.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). `clause.md#which-covers-which` already says that the act word covers the words that are not remarks, and `more-turn-words.md#stacked-acts` that the first act word is the real act. It is also how a learner already reads a say word under *ask*: `yem zuwen vehohel hwuvam.` asks for leave and states none. (b) turns a prohibition into a permission, and (c) adds a rule for two pairs of words.
5. **Whether a stacked rule with no say word counts as a say in the check.**
   - (a) No: a rule for the check needs a say word, and the report tells the writer so.
   - (b) Yes, as the speaker's own standing say: `yul yal S` as `S hwovum`, `yol yal S` as `S hwovom`.
   - (c) As (b), for every command and prohibition, with the reach of this one act when no `yal` follows.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). `permission-consent.md#permission` keeps a command, the speaker telling the listener now, apart from a say word, and a say word also gives the source and the reach that (b) would have to guess.
6. **Whether the report says how to write the rule.**
   - (a) No: the rule's text alone, as today.
   - (b) Yes: `unread` gives the reason, *a command or prohibition states no say*, and the page says to write the plain statement with its say word.

   **Class:** autonomous. **Confidence:** high.
   **Pick:** (b). Under decisions 4 and 5 such a rule never holds, so the writer has to learn how to write one that does.

**The change.**

- **Folders and spellings** (decisions 2 and 3). An adapter says every spelling of a path and of each folder it sits in: relative to each folder the server was given, absolute, and real. The host passes the folders to the check, and asks it once for each spelling of the path. A `forbidden` for any spelling holds the call back.
- **A query's input** (decision 1). A query's binding may name an act class and a role for its input. The host then asks about that act too. A ban on either act holds the query back, and a grant for either is enough for a query the person did not ask for. With no such field, the query's own verb decides, as today, and `generic-ui.md#the-gate` says so.
- **Stacked rules** (decisions 4 to 6). `permission-consent.md#say-words` says in a sentence, with an example, that a say word under a command or a prohibition states no say. `statementKind` gives such a sentence *norm* alone, and `ageben-spec.md#statement-kinds`, the spec fixture and the comment on `statementKind` follow. The solver goes on leaving the sentence out, and the check and `unreadRules` give the reason. The page's grammar row holds the reading.

Not in this story: how a later rule takes back a norm with two act words, which `solver-interpreter-follow-ups-2026-12-24` has.

**Files:** `src/generic-ui/host.ts`, `src/generic-ui/adapter.ts`, `src/generic-ui/values.ts`, `src/generic-ui/manifest.ts`, `src/generic-ui/filesystem.ts`, `src/generic-ui/filesystem.test.ts`, `src/generic-ui/host.test.ts`, `src/generic-ui/fixtures/filesystem.json`, `src/agent/permissions/check.ts`, `src/interpret/kinds.ts`, `src/spec/fixtures/ir.spec.ab`, `docs/meta/generic-ui.md`, `docs/meta/agent-permissions.md`, `docs/meta/ageben-spec.md`, `docs/grammar/intermediate/permission-consent.md`, `docs/grammar/intermediate/more-turn-words.md`

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason
- Tests over the filesystem server hold back a read of a file in a banned folder when the file is named by its relative path, by its absolute path, through a link, and as a file that a list found
- Tests hold back `yel dar z<notes> vovonal.` under a ban on reading `notes` and under a ban on the query's own verb, and run it under neither
- A test shows that `yul yal zazozon davonal vobohal hwovul.` gives the statement kind *norm* alone and is named with its reason under the check's `unread` and the host's `unreadRules`
- `permission-consent.md#say-words` states decision 4 with an example, its grammar row holds the reading, and `ageben-spec.md#statement-kinds` agrees with it
- Each review-later decision has its own commit and its line of the agent decisions ledger
- `npm run engine-diff -- --diff` changes only the statement kinds of sentences with a say word under a command or prohibition word
- `npm run round-trip -- --check`
- `npm run build`
- `npm test`
- `npm run verify -- --changed`

**Audit:** moved to review: its `areas` leave out `tooling`, which owns `src/generic-ui/` and `docs/meta/generic-ui.md`; the story changes the adapter's exported type and the binding file's format there (decisions 1 to 3), a major change by `backlog.md#areas`. The probes in its table that were run again reproduce.
