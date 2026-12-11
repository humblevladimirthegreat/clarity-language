---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Smooth the three rough edges of `npm run move-decl` that two runner splits met: a class with a `private` member, a moved method left without `export`, and an import added for a name the target declares.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-switch.md` P1): `npm run move-decl` refuses a move into the file that declares a type the moved code imports (*Import declaration conflicts with local declaration of `NextResult`*, moving `passedOverLines` from `scripts/run-queue.ts` to `scripts/lib/backlog.ts`); `scripts/move-decl.ts` should drop the import of a name the target file declares.
- 2026-12-10 (`backlog-store-parks.md` P1): `npm run move-decl` has three rough edges met moving `QueueRun` methods to `scripts/lib/run-queue-park.ts` and `reloadCheck` to `scripts/lib/run-queue-reload.ts`: it refuses a class with any `private` member even when the moved methods read none (S1 dropped `private` on four members for the move and put it back); it writes a method moved out as a function without `export` though the source file calls it; and it adds an import to the target for a name the target already declares ("Import declaration conflicts with local declaration of 'StoreVersions'"), so M1 fell back to a copy by script.

**The change.**

1. In `scripts/move-decl.ts`, when it adds the imports the moved code needs to the target file, skip each name the target file declares itself (a type, an interface, a function, a class or a const at the top level), so the move gives no *Import declaration conflicts with local declaration* error. Test it with a fixture where the moved code imports a type the target declares.
2. When it moves a method out of a class as a function, export the function whenever the source file still calls it (it always does, since the method's callers stay), and import it in the source.
3. Refuse a class's private member only when a moved method reads it: check the moved methods' bodies for `this.<name>` of each `private` member, and name the member in the refusal. A move whose methods read none goes through.
4. Add each case to `scripts/move-decl.test.ts`, and update `docs/meta/code-layout.md#splitting-a-file` if it names one of these limits.

**Files:** `scripts/move-decl.ts`, `scripts/move-decl.test.ts`, `docs/meta/code-layout.md` if it names a limit.

## Definition of Done

- `npm test -- scripts/move-decl.test.ts`
- `npm run verify -- --changed`
