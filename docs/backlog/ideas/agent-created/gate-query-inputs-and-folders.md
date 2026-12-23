# What the gate knows of a folder

**Status:** IDEA, 2026-12-23. Written by the follow-ups refill `follow-ups-refill-2026-12-23` from one follow-up item of `generic-ui-filesystem`.

**Related:** [the generic UI's gate](../../../meta/generic-ui.md#the-gate), [the permissions check's sets](../../../meta/agent-permissions.md#sets), [the filesystem server](../../../meta/generic-ui.md#filesystem), [`src/generic-ui/host.ts`](../../../../src/generic-ui/host.ts) (`gate`, `queryCall`).

## Problem

A ban that names a folder is missed in silence by the generic UI, in two ways:

- **A file in the folder.** Under `zezuyon dual gwedovonal bl<notes> vayebel hwuvul.` (*Ezuyon may not see anything that notes holds*), `yol d<notes/a.txt> vayebel.` still reads the file, and so does a file that a list found. The check can hold the ban when it is given the path's `folders`, and `gate` gives none.
- **The folder itself, when a query lists it.** `yel dar z<notes> vovonal.` has the folder on `/z/`. The check puts the host there, as the one who calls, so the act asked about is *Ezuyon holds*, with no folder in it. No rule can say that the host may not list `notes`: the verb has no other role for it. The wizard's *what does the guard hold?* loses its input the same way.

A path also has several spellings: `notes/a.txt` and `/home/me/notes/a.txt` are one file, and a rule may use either.

## Sketch

- An adapter may say what folders a path sits in, in every spelling a person may use: relative to each folder the server was given, and absolute. `connectFilesystem` knows those folders. The host asks it for each value whose `resource` is a file or a folder, and passes the answer as `folders`.
- A query whose input sits on `/z/` is asked about by a second act that has a place for that input, as question 1 decides.

The noun of an input in any other role is a small fix of its own, which the same refill groups with the gate's other items.

## Open questions

1. **How is a rule about listing a folder said?**
   - (a) As *seeing* the folder, the check's class *read*: `zezuyon d<notes> vayebel hwuvul.` The host asks about that act beside the query's own, and either ban holds the call back.
   - (b) By a field in the binding file that names the action class and the role for each query's input, so each application says what its query does.
   - (c) Not at all: a query is allowed or banned by its verb, and the page says so.

   **Recommendation:** (b), with (a) as what the filesystem's binding says. It needs no guess about what a query does, and the wizard's *hold* is no reading of a file. Confidence: medium.
2. **Which spellings count as one path?**
   - (a) The host gives the check each spelling of each folder as a fact, and leaves the payload as the person wrote it. A ban on one exact file then holds only for the spelling it uses.
   - (b) The adapter turns every path into one spelling before the call and the check, and rules are read in that spelling too.
   - (c) As (a), and the check is asked once for each spelling of the payload, with a ban on any of them holding.

   **Recommendation:** (c). It changes no rule's words and no call, and it closes the exact-file case. Confidence: medium.
3. **Are links between folders followed?** (a) No, only the path's own text counts; (b) yes, by the real path, which the host can read only for a server on the same machine. **Recommendation:** (a), said on the page as a limit. The server already refuses a path that leads out of its folders. Confidence: low.
