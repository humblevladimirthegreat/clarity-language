---
{
  "epic": "ageben-plan.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
Decision 1 of `ageben-plan.md#open-decisions`, as `ageben-plan.md#a-failed-step` works it out: on the grammar page that teaches a sentence starting with `xan`, in its rows, and in the loop. Effort is `xhigh` because it changes a reading's row with its page, and a loop that stops too much or too little answers wrongly with no other check failing.

Today the loop runs each sentence of a turn by itself. Reproduction, with the toy host of `src/interpret/evaluate.test.ts` refusing the first call: `run('yol davonal dwol vumewel. yol xan dwor vobohal balazun.')` calls the send handler after the find was refused.

No doc example has a command that starts with `xan` or `xun` (counted 2026-12-23 for `yol`, `yom` and `yor`), so no example changes.

## Definition of Done

- Decision 1 of `ageben-plan.md#open-decisions` is built as its User decision says.
- `sentence-linkers.md#sentence-linkers` teaches it with one example of its own, and its agent summary states it: a command that starts with `xan` or `xun` is not done when the command before it was not done, and a step already done stays done.
- The same section says that `xevewom` stops nothing, so it no longer says without a limit that a sentence starting with `xan` reads as one starting with `xevewom`; each other page, cheat sheet and row that repeats that sentence agrees.
- The grammar row that owns the reading states it, and the interpreter and solver rows it reaches are settled from `npm run grammar-rows -- --impact` on it.
- `run` does not call the handler of a stopped command, and the turn's result names the sentence as not done and which one stopped it. Tests cover a chain of three, a question between two commands, `xun`, a command with no linker after a refused one (still done), a refused step that a `xen` backup catches (nothing stops), and a condition that does not hold (nothing stops).
- A command stopped because the one before it waits on the person's answer runs once the answer lets that one finish.
- `plan`, the evaluator's dry run, and `docs/meta/interpreter-hosts.md` say the same.
- `npm run engine-diff -- --diff` shows no reading changed but those this rule names.
- `npm run round-trip -- --check` and `npm run verify -- --changed` pass.
