# Writing claims: what every writer of this story needs

You write **claims** for rule sentences of grammar pages: typed data in a grammar file that says what a sentence says of the grammar, tried by the build on every word the sentence speaks of. A claim that says less than its sentence passes every check, so your care is the only guard. Work only in your worktree `<wt>`.

## Read first

1. `sed -n '201,331p' docs/meta/grammar-tables.md` (the rules of claims), whole.
2. The `Claim`, `WordSlot`, `GroupPick`, `WordGroup` types: `sed -n '1330,1456p' src/grammar/types.ts`.
3. The groups you need, by `grep` in `src/grammar/word-groups.ts` (`npm run -s outline` lists them). Its lines are long: `cut -c1-600`.
4. Ten or so claims beside yours for the style: `grep -n 'cite: { anchor: "PAGE' FILE | head | cut -c1-700`; any claimed page will do.
5. Your sentences: `npm run -s grammar-rows -- --claims PAGE.md… --unclaimed` writes them to `tmp/logs/grammar-rows-claims.txt` in seconds, each marked `NO CLAIM`, with the rows that quote it, their witnesses and rejection ids. Read the page's section around each one (`npm run -s outline -- PAGE.md`, then the range), since *it*, *here* and *the same way* point to the lines before.

## Write

- **Draft in a file and insert it with the tool:** `npx --no-install tsx tmp/scratch/put-claims.ts src/grammar/FILE.ts tmp/scratch/draft-PAGE.txt`. It finds the sentence, writes its whole quote into each claim, and takes the place of the claims that sentence had, so rerun it after each change of the draft. A draft:
  ```
  @ scope-islands.md#scope-islands | - Empty `{ }` has no
  { refused: "… { } vayebel.", by: "emptyIsland", fill: [{ group: "name", as: "subject" }] }
  { untestable: "…" }
  !scope-islands.md
  ```
  `@` takes the anchor and the first words of the sentence, enough to be unique. `!page.md` lists the page as claimed (`claimedPages`): add it once every sentence of the page has claims. Write no other tool for this.
- **Claim every part of the sentence:** each *only*, *never*, *no*, *every*; each clause, reason and aside; both what holds and what is ruled out. For an *only* or a *never*, claim that the other letters, endings and members are refused.
- **Start from the row.** Where a row refuses a sentence, write `refused` by that id, with the group in place of the one word.
- **A sentence about one form gets a claim on that form,** with the group in the slot beside it that makes the claim worth trying (*any verb*, *any name*).
- **Keep the solver's claims cheap.** Each word a `given` claim tries costs 3 to 5 ms, and the build's time is a Done item of this story. Take a group in a solver's claim only where the sentence speaks of a whole group; otherwise a slot for one word (`{ roles: ["v"], root: "owuro" … }`), or a small group. Aim at 4 to 8 claims a sentence, no more than half of them for the solver. The parser's claims are cheap.
- **Ask the solver before you write that it can't answer.** Put all of a page's questions in one file for `npm run -s reading -- probe FILE`: a `--- label` line, then the turn, then `? question` lines. Check that forms parse with one `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …`.
- **A refusal with no rejection id** is no reason for `untestable`: when one word of the text is at fault, claim `by: "noWord"` (no such shape) or `by: "notInDictionary"`. The rows' lists say `refuses by no id` for these.
- **`untestable`** is only for a part left over beside other claims, and its reason says what about it no tool can check. Never because a claim was hard to write.
- **`noise` verdict:** only for a sentence that states no rule at all, with a `why` that says so. The three stories before this one, with 529 sentences, gave none. Prefer a claim.
- **A new word group or phrase** goes in `src/grammar/word-groups.ts`, a new line for each, never an edit of a long shared line, since other writers edit that file too. The nouns and phrases that name no group are already listed.

## When a sentence is false

First ask whether a reader of the sentence would try the words that break it. If they would, the sentence is false:

- **The wording is wrong:** change the sentence on the page, as little as it takes, for a learner of that stage; then every row `quote`, `message`, `agentText` or verdict that quotes or says the same (`grep -rn "a short piece" src docs`), so that they say it too. Plain words, no new form, no change of what parses or how it reads.
- **The parser or solver looks wrong** (the page says the sensible thing): keep the claim, with `pending: "<reason>"`, and add a second claim that guards the words that do hold. Never change the parser, the solver or a check.
- Never reword a sentence only because its claim is hard to write.

## Read back

Run `npm run grammar-rows -- --claims PAGE.md` (its list goes to `tmp/logs/grammar-rows-claims.txt`) and read each sentence against its claims in plain English. Ask the three questions under *Reading and comparing a claim*. Fix what is missing now: a fresh reader compares them next, and there are only two rounds.

## Check

Each alone in its message, with a Bash timeout of 175000 ms, waiting in the foreground:

1. `npm run -s typecheck`
2. `npm run -s claims 2>&1 | tail -40`
3. `npm run -s claims -- --solver 2>&1 | tail -40`
4. `npm run -s grammar-rows -- --check 2>&1 | tail -40`: claims to compare or stamp, and section stamps, are expected and not yours. Everything else is.
5. When you changed a grammar page or a row's quote or message: `npm run verify -- --changed --allow-generate`. With only claims added, skip it.

Then write the reader's files: `npm run -s grammar-rows -- --claims PAGE.md#ID … --brief tmp/scratch/brief1`, naming each section you claimed (and `group:ID` for each group you added or changed). When you changed a group, add to `tmp/scratch/brief1/groups.md` what each phrase under *Phrases with no section* means, and what the group leaves out where it says *not known*.

Never commit, never stamp (`--confirm-claims`), never run a full verify, build or bare `npm test`.

## Report

Write `tmp/scratch/found.md` in your worktree, for the epic and the follow-ups:

- `## False`: for each sentence that was false, `page.md#id` | what the sentence said | what was wrong | what it says now
- `## Pending`: for each `pending` claim, `page.md#id` | what the page says | what the parser or solver does (with the sentence you tried)
- `## Follow-ups`: what the solver can't answer yet though it should, and what the parser takes or refuses beside these that looks wrong, a line each with the sentence tried
- `## Notes`: anything else the owner must know

Your final message is short: how many sentences and claims, how many false, pending and `noise`, each check's result in a word, the files you changed, and anything that stopped you.
