---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
Written at the user's request of 2026-12-24. The audit of unassigned forms met places where a page and the parser disagree, and words the parser reads with a letter ignored. User decision, 2026-12-24: one story settles them all; a form with an ignored letter is refused and listed as open, which is no ban; the other forms that parse and that no page teaches stay as they are until the user's own pass over forms for intuitiveness.

**Design authority:** the forms in the tables below and no others, each settled on its grammar row by [settling a difference](../../meta/grammar-tables.md#settling).

Effort is `xhigh` because each line is a grammar row change with its page, its engine and its records.

## Problem

Each line was run on 2026-12-24 with `node scripts/parse.mjs --rejections`. A line may be a fault of the page, of the parser, or of neither, so read the page first.

### Refused, though a page or a close neighbour allows it
<a id="refused"></a>

| Refused | Rejection | Beside |
|---|---|---|
| `zazozon havem hodaxol.`, and with `hawum`, `thabem` or `thomal` | `shortReplyNoSentence` | `zazozon hodaxol.` and `zuwen havem vodaxal.` parse; `can-and-cant.md` treats `/h/` and `/v/` alike |
| `yohumal ol blazozon. zazozon vowurol.` | `shortReplyNoSentence` | each sentence parses alone |
| `zodozel gelazem xam zogozel guzemel.`, `zazozon guzemel xam zalazun gonumul.` | `shortReplyNoSentence` | `zodozel gelazem.` is a sentence, and `xam` joins clauses |
| `zazozon ewem zahelan guzemel.` | `shortReplyNoSentence` | `zazozon zahelan zal guzemel.` parses |
| `zazozon vowurol thahum blarl hwuvol.`, and with `thevemem` | `dependentStanceOnly` | both parse with a period before the last word, and `dependents.md` calls the second no sentence |
| `zuvayal gelazem ul zazozon vezuvel.`, `zexual blohahal ul zazozon vezuvel.` | `hookSameRole` | `hooks.md` |
| `zazozon zalazun { zahelan zal } zam vowurol.` | `joinlessRun` | `zam` closes the list |
| `yel zar vowurol. zalazun thawethamam.` | `feelingNounNoVerb` | the short replies of `fill-ask-jobs.md` |
| `yel hewem blar zazozon vowurol. hewem bladozal.` | `replyLetterMismatch` | the reply repeats the asked word |
| `zar vowurol. zwuzer vezuvel.` | `pointerUnbound` | `zeyel zar vowurol. zwuzer vezuvel.` parses |
| `zur zwal vowurol. zwar vehohel.` | `tagBoundExpired` | the tag names one unnamed doer |
| `zazozon gelazem. xezem wamezem.` | `wNoHost` | a reply that grades the word before |
| `xewuhothazozon zanal gelazem.` | `citationInClause` | `xewuhothazozon.` parses |
| `zuwethun vowurol.`, `zwuzuwen vezuvel.` | `labelReachStem`, `roleCompoundStem` | `zuwethur gadamul.`, `zeyethun vowurol.`, `zwuzuwer vezuvel.` parse |

### Accepted, though a page rules it out or gives no such use
<a id="accepted"></a>

| Accepted | The page |
|---|---|
| `zazozon vehohel. xahom xen zazozor vowurol.` | an `e` join can't start a sentence (`sentence-linkers.md`, D-90) |
| `zalazun hadurom blazozon varal.` | `clause.md` calls it wrong |
| `zodozel gonumul blazozon vowurol.` | *angry* is no relation, so it hosts no `bl-` word |
| `zeyen gradol vowurol.` | `pronouns.md` takes no number on `zeyen` |
| `zahelan hewer blodozel vowurol.` | `say-people-places.md` puts no `bl-` word after `hewer` |
| `th+e2`, `th+e3` | a likelihood runs from 0 to 100 percent |
| `zazozon vowurol th(tree).`, `th(yul)` | an aside holds ordinary Ageben (`spans.md`), and `yul.` alone is refused |
| `zalazun vezuvel thazozon.` | `proper-names.md` gives a name on `/th/` no meaning |
| `zodozel hwuvul.`, `zazozon vowurol hwudam.` | `predication.md`; no `/d/` for the say word to speak of |
| a scaled tie with one name or none | `say-amounts.md` asks for two |

### Pages that disagree with a page or a row
<a id="pages"></a>

- `pronouns.md` says a role pointer always uses `u`, and `role-parts.md` teaches `zwozer` and `dwozem`.
- `fill-ask-jobs.md` says every short reply rebuilds the sentence before it. A command does not (`zazozon vowurol. yol hanurul.`), which only D-81 and the code say.
- The row `reserved.joinNameInstance` says joins name nothing, and `proper-names.md` and `set-joins.md` teach `dan` and `zan` as names.
- `sentence-linkers.md` says `xugohul` blocks the last claim, and its example follows a denial it supports.
- Pages differ on whether a command may name its doer.

### A letter the parser ignores
<a id="ignored"></a>

| Accepted | Read as |
|---|---|
| `-rn` on a content root: `zodozern`, `zazozorn`, `vozuyern`, `vozuyexarn` | the same word without the letters |
| `-rl` and `-rm` on a whole-claim word: `thomarl`, `thomarm`, `thagorl` | `thomar`, `thagor` |
| `-x` on a linker: `xahorx` after `xahom` | `xahor` |

## Goals

- For each line, the page, the row and the parser say the same.
- A typing slip that adds a letter is refused, not read as another word.

## Design

- **The rules of settling decide.** Where a page rules a form out, the form becomes a `reject` witness. Where the form is intuitive and reads naturally, the page changes and the row allows it, since a second way to say something is no cost.
- **A line the rules leave open stays as it is.** It keeps its behaviour, gets a `pending` verdict where a page sentence is false, and goes in the idea file with both sides and a recommendation, for the user to rule on. No line parks the story.
- **An ignored letter** is refused by a row with status `open`, whose advice names the word without the letter, and is listed in `unassigned-reserved.md`. Search for others of the kind before writing the row: a word that parses with an ending its row's readings never use.
- **An untaught form that keeps all its letters** (`dwuhem`, `hanurul huxal blozulul`, `thebem thahum.`) is not this story's.

## Definition of Done

- Every line of `#refused`, `#accepted` and `#pages` is settled on its row with its page, its engine and a witness, or is in `docs/backlog/ideas/page-parser-rulings.md` with both sides and a recommendation.
- Every form of `#ignored`, and every other the search finds, is refused with advice that names the word without the letter, and is in `docs/meta/unassigned-reserved.md` as open.
- `docs/meta/design-decisions.md` has an entry for each form refused for a reason beyond having no reading yet.
- `npm run engine-diff -- --diff` changes only texts that hold a form of the tables, or one the search found.
- No doc example breaks, or each that does is rewritten in the same change.
- `npm run round-trip -- --check` and `npm run build` pass.
- `npm run verify -- --since origin/main` passes.
