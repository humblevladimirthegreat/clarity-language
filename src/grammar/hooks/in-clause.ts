// The rows of in-clause-hooks.md and ranges.md (HK3): what the engines do today.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/hooks/in-clause.ts",
  constructions: [
    // A `/w/` detail on a hook at the front of a sentence: the left-edge slot (`sentence.leftEdge.Hook`) takes it before
    // each hook.
    {
      id: "sentence.leftEdge.W",
      idKey: "edge:hook",
      shape: "placement",
      summary: "/w/ on a left-edge hook",
      slots: [{ letters: ["w"] }],
      placement: {
        scope: "sentence",
        positions: [
          { name: "detail", slot: { letters: ["w"] }, min: 1 },
          { name: "hook", slot: { set: "closed.discourseHook" }, min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      status: "allowed",
      cite: { anchor: "in-clause-hooks.md#hook-w", quote: "A discourse hook (a hook at the front of a sentence that ties it to what was said before) takes `/w/` the same way" },
      accept: [{ text: "welazem al zazozon vowurol", teach: true }, "zahelan veruvol. wemem al zalazun vowurol."],
      reject: [],
    },
    // A `/w/` detail on a hook inside a clause: the `/w/` words right before the hook describe the hook, whatever its job.
    {
      id: "sentence.hookUnit.W",
      idKey: "unit:hook",
      shape: "placement",
      summary: "/w/ on an in-clause hook",
      slots: [{ letters: ["w"] }],
      placement: {
        scope: "clause",
        positions: [
          { name: "detail", slot: { letters: ["w"] }, min: 1 },
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      // The realizer writes the `/w/` word right before the hook's label, in one unit with it.
      prefer: { preferSlot: "beforeHost" },
      status: "allowed",
      cite: [
        { anchor: "in-clause-hooks.md#hook-w", quote: "put a `/w/` word right before the hook" },
        { anchor: "in-clause-hooks.md#hook-w", quote: "An `/h/` word in the clause still describes the verb." },
        { anchor: "in-clause-hooks.md#hook-w", quote: "There, `/w/` goes before the hook and the `bl-` word still comes right after it." },
        { anchor: "in-clause-hooks.md#hook-w", quote: "A `/w/` word always describes the word *right after* it, and a hook takes one the same way a `/ɡ/` or `/h/` word does." },
      ],
      accept: [{ text: "zuvayal wuzugom ul zazozon vuguyol.", teach: true }, { text: "zalazun wemem al zazozon vowurol.", teach: true }, { text: "zodozel vezuvel wal al blohahal.", teach: true }, { text: "wal al blohahal zodozel vezuvel.", teach: true }, "zuvayal wal ul zazozon vuguyol."],
      reject: [],
      differ: [
        ["zuvayal wuzugom ul zazozon vuguyol.", "zuvayal ul zazozon huzugom vuguyol."],
        ["zalazun wemem al zazozon vowurol.", "zalazun al zazozon vowurol."],
      ],
    },
    // The job `clause` (hook-jobs.ts): a hook between two phrases in one role. Its reading is a detail on the hook.
    {
      id: "hookJob.clause",
      shape: "word",
      slots: [{ kind: "hook", job: ["clause"] }],
      reads: { class: "detail:hook", classKey: "hookJob:clause", classNote: "Including, rather, instead, except on a phrase of the clause" },
      // The realizer writes the hook and B right after A, between two `/ɡ/` words right after the first; on `-n` it
      // writes A, the hook and B as one name, the hook as on `-l`.
      prefer: { preferSlot: "afterFirstPhrase", realize: "rangeDetail" },
      status: "allowed",
      cite: [
        { anchor: "in-clause-hooks.md#in-clause", quote: "each follows the one [rule for a hook between two phrases](/hooks#closed-open), including what its `-l` and `-m` say about B" },
        { anchor: "in-clause-hooks.md#in-clause", quote: "The hook `ul`, with no role letter, always takes a B out of A" },
        { anchor: "ranges.md#number-ranges", quote: "`al` is the ordinary [*including* hook](/hooks#including), which adds B in A's role, and it names no range." },
        { anchor: "hooks.md#including-am-al", quote: "`al` = *including*: B is added in A's role, and A and B are not a two-item list" },
        { anchor: "hooks.md#including-am-al", quote: "A list of two is a join, not a hook" },
        { anchor: "hooks.md#rather-ol", quote: "`ol` between two same-role phrases = *A, or rather B*" },
        { anchor: "hooks.md#instead-el", quote: "`A el B` = *B instead of A*: A (left) is what you named or expected first, B (right) is what really belongs in that role" },
        { anchor: "hooks.md#instead-el", quote: "`ol` vs `el`: with `ol` B is the same thing, better worded; with `el` B is a different thing in A's place" },
        { anchor: "hooks.md#except-ul", quote: "`A ul B` = *A except B*: what you say holds for A with B taken out" },
        { anchor: "hooks.md#except-ul", quote: "The four vowels between two phrases: `a` add a member (*including*), `o` a better wording (*rather*), `e` swap the item (*instead*), `u` take out an exception (*except*)." },
        { anchor: "hooks.md#closed-open", quote: "Closed `-l` (`al` / `ol` / `el` / `ul`) = like plain *including B* or *except B*" },
        { anchor: "hooks.md#closed-open", quote: "Open `-m` (`am` / `om` / `em` / `um`) = *and maybe more*" },
      ],
      accept: [
        "zalazun al zazozon vowurol.",
        { text: "zuvayal ul zazozon vuguyol.", teach: true },
        "zuvayal ul zodozel vowurol.",
        "zragel al zrazal vezuvel.",
        { text: "zazozon gadamul el guzemel.", teach: true },
        "zazozon dedudal en dogudal vayebel.",
        { text: "zuvayal al zazozon vowurol.", teach: true },
        { text: "zragel al zrazal", teach: true },
        { text: "zazozon gadamul ol guzemel.", teach: true },
        { text: "zuvayal um zazozon", teach: true },
      ],
      reject: [],
      differ: [
        ["zragel al zrazal vezuvel.", "zragel oel zrazal vezuvel."],
        ["zuvayal al zazozon vowurol.", "zuvayal zazozon zal vowurol."],
        ["zazozon gadamul ol guzemel.", "zazozon gadamul el guzemel."],
        ["zuvayal ul zazozon vuguyol.", "zuvayal al zazozon vuguyol."],
        ["zuvayal ul zazozon", "zuvayal um zazozon"],
      ],
    },
    // The job `resume` (hook-jobs.ts): a hook on `-r` that is not right after a clause join and is not a range hook
    // between two words. It points back to the landmark in play; the solver copies that landmark's detail
    // (`resumedDetails`, translate-links.ts), which no field holds.
    {
      id: "hookJob.resume",
      shape: "word",
      slots: [{ set: "parser.POINT_BACK_HOOKS", job: ["resume"] }],
      reads: { class: "link", edge: "hookJob:resume", classKey: "hookJob:resume", classNote: "`-r` hook: points back to a landmark (see [links](#links))" },
      // The realizer writes a point-back hook after the verb, where an extra noun goes. In a body with no verb, last after
      // the predicate, the parser rejects it (`zazozon guzemel ar.`, though in-clause-hooks.md#hook-resume puts it after
      // the predicate), so the realizer moves it before the predicate (`PLACEMENT_FALLBACKS`, body-order.ts).
      prefer: { preferSlot: "resumes" },
      solve: {
        fn: "resumedDetails",
        table: {
          row: 39,
          title: "A point-back hook takes the landmark it points to (R4d-7)",
          keys: "`hookJob:resume` (link) on `er`, `ur`, `ar`, `aor`, `aer`, `uer` after the verb",
          anchors: "`in-clause-hooks.md#hook-resume`",
          program: "The resolve stage finds the landmark in the one store a hooked join's point-back reads too (`ResolveInfo.pointBacks`): the latest landmark, whatever named it (stacked vowels: the latest an extra-noun hook with the same vowels named, first). The reader's `to` is the sentence that names it, `Link.resumed` the detail that hosts it: the extra-noun hook's, or this hook's own where no extra-noun hook named it (a hooked join's landmark, a hosted `bl-` word). The clause gains `dt(\"hookJob:extraNoun\", V, L, w)`, V this hook's vowels with the resumed hook's ending (`-l` on its own detail) and L the resumed landmark's own term (its constant, `nm(R, b)` for a first mention), so *there* is the same house. Under a denial the detail stays inside the denied term. With no landmark in play (the place you both know), the reading stays `unused`",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "in-clause-hooks.md#hook-resume", quote: "after the verb, the hook points back to a landmark already named" },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "Each vowel keeps the meaning it has before a `bl-` word" },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "Naming a new landmark replaces the one in play." },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "With no landmark in play, a hook with `-r` means the place you both already know, the way [resume](/pronouns#resume-r) `-r` with no earlier word means the one you both know." },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "In short, a hook with `-r` looks for a landmark, whatever named it, takes the latest one, looks back as far as the last goodbye, and with none means the place you both know." },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "A landmark is the `bl-` word after an extra-noun hook, or any other `bl-` word that [completes the word before it](/clause#extra-nouns)." },
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "A hooked join's landmark is in play for a later free hook with `-r` too" },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "For the hooks on this page, every landmark is of their kind, whatever named it and whoever said it." },
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "Every landmark is of a hooked join's kind, as it is of a free hook's." },
      ],
      accept: [
        { text: "zazozon vehohel el blohahal. zalazun vehohel er.", teach: true },
        { text: "zodozel vezuvel al blohahal. zodozer veruvol ur.", teach: true },
        { text: "zodozel vezuvel al blohahal. zogozel vezuvel ar.", teach: true },
        { text: "zazozon vuguyol ol bluvayal. zalazun vuguyol or.", teach: true },
        { text: "zazozon vehohel el blohahal. zalazun vehohel el bledohel. zahelan vehohel er.", teach: true },
        { text: "zalazun vehohel er.", teach: true },
        "zahelan vezuvel hewem blogozel. zazozon vuguyol or.",
        "zexual blohahal vezuvel. zalazun vehohel er.",
      ],
      reject: [],
    },
    // The three stacked point-back hooks, each in the job `resume`. No `reads`: a `hook.*` row's `reads.classKey` would
    // become the id's table key (classes.ts), and today these ids keep `wordFamily:hook`.
    {
      id: "hook.aer",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "aer resume hook (on it)",
      slots: [{ root: "ae", endings: ["r"], job: ["resume"] }],
      status: "allowed",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "A stacked hook with `-r`, such as `aer`, looks first for the latest landmark that a hook with its own vowels named." },
      accept: [{ text: "zazozon vehohel ael blehohel. zalazun vehohel aer.", teach: true }, "zazozon grazal vayebel aer."],
      reject: [],
    },
    {
      id: "hook.aor",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "aor resume hook (with it)",
      slots: [{ root: "ao", endings: ["r"], job: ["resume"] }],
      status: "allowed",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "with `-r` you leave the landmark out" },
      accept: [{ text: "zazozon danal aol blabewol varuyol. zalazun varuyol aor.", teach: true }],
      reject: [],
    },
    {
      id: "hook.uer",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "uer resume hook (through there)",
      slots: [{ root: "ue", endings: ["r"], job: ["resume"] }],
      status: "allowed",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "with `-r` you leave the landmark out" },
      accept: [{ text: "zazozon vowurol uel blohahal. zalazun vowurol uer.", teach: true }, "zazozon vowurol uer."],
      reject: [],
    },
    // A resume hook takes no noun phrase right after it. The job carries the position: right after a clause join a hook
    // on `-r` + /b/ keeps `resume`, as at the front (hook-jobs.ts).
    {
      id: "hookResumeNoun",
      shape: "partner",
      rejection: "hookResumeNoun",
      slots: [{ kind: "hook", endings: ["r"], job: ["resume"] }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { letters: ["z", "d", "b"] } },
      status: "open",
      note: "A hook with `-r` points back to a landmark already named; with a noun on its right it has no reading.",
      message: "a resume hook (-r) points back and takes no noun on its right",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "A hook with `-r` has no noun on its right" },
      accept: [{ text: "zodozel vezuvel al blohahal. zodozer veruvol ur.", teach: true }],
      reject: ["ur blazozon zalazun vezuvel.", "zazozon vowurol ar blohahal.", "zazozon ur blazozon vowurol.", "xahom ur blazozon zalazun vezuvel.", "zazozon vowurol xam ur blazozon zalazun vezuvel."],
    },
    // A stacked hook on `-r` that is not a range hook (only `ae` is left), right after a phrase, with no verb before it
    // and a verb after it. The `beforeVerb` site (enforce-structure.ts) finds the verb test, with the predicate standing
    // for the verb in a clause with no verb; *right after a phrase* is the `atOnly` condition on the word before.
    {
      id: "stackedPointBackBeforeVerb",
      shape: "placement",
      rejection: "stackedPointBackBeforeVerb",
      slots: [{ kind: "hook", vowels: ["ae"], endings: ["r"], job: ["resume"] }],
      at: ["beforeVerb"],
      atOnly: { beforeVerb: { when: { side: "before", need: "required", adjacent: true, slot: { notKind: ["hook", "linker"] } } } },
      status: "open",
      note: "A point-back hook comes after the verb with no phrase on its left, and only a range hook with `-r` stands for one value between two phrases; `aer` there would be *somewhere on*, *on some …*, or a point-back before the verb, with no guess between them.",
      advice: "Say it after the verb (`zazozon grazal vayebel aer.`).",
      message: "a stacked hook with -r that is not a range hook (`aer`) points back only after the verb, with no phrase on its left; right after a phrase before the verb it has no reading (only a range hook with -r stands for one value there, open-ranges.md#named-ranges)",
      cite: [
        { anchor: "in-clause-hooks.md#hook-resume", quote: "and no phrase on its left to pair with (it is not a same-role hook)" },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "In a sentence with no verb, the predicate stands for the verb" },
      ],
      accept: ["zazozon grazal vayebel aer.", { text: "zazozon vehohel ael blehohel. zalazun vehohel aer.", teach: true }, "zazozon ul aer grazal vayebel."],
      reject: ["zazozon aer grazal vayebel.", "zazozon dodozel zalazun aer vayebel.", "zazozon dogozelx gragel aer grazal vayebel.", "zazozon gelazem aer gamezem.", "zazozon aer gamezem."],
    },
    // The job `span` (hook-jobs.ts `isSpanHook`): a hook with range vowels between two words with the same letter, not
    // an extra noun and not right after a clause join.
    {
      id: "hookJob.span",
      shape: "word",
      slots: [{ kind: "hook", vowels: ["oe", "ue", "ua", "uo", "ao"], job: ["span"] }],
      reads: {
        class: "detail:range",
        classKey: "hookJob:span",
        classNote: "A hook between two endpoints of one kind: the first end fills the role and the detail hosts the second (`zragel oel zrazal`). On a counted noun (`ranges.md#number-ranges`, `open-ranges.md#rays`: \"put the endpoints on the counted noun\"), a span between the noun's number and a second number (`zodozel gragel oel grazal`, `dodozel grawal uel gragel`) is a detail of that number detail, with both ends there: the first end is that detail's own word, and the range hosts the second as a `number` term. A landmark a hook holds takes the same span on its own number (`al blurahal g_3 oel g_5`, `al blurahal gragel oel grazal`): the `/ɡ/` after the hook is the second end, not an extra noun, since only a `/b/` there is one. No second number is read as the clause's predicate",
      },
      // The realizer writes the hook and its second end right after the first phrase it joins; a range on a noun's
      // count it lifts out of the count and writes after the noun's phrase, as it reads.
      prefer: { preferSlot: "afterFirstPhrase", realize: "liftRanges" },
      status: "allowed",
      cite: [
        { anchor: "ranges.md#ranges", quote: "To say one, put a stacked hook, one with two vowels, between two words in the same role: `A HOOK B`." },
        { anchor: "ranges.md#ranges", quote: "With `oel`, `uol` and `ual` the two ends are treated alike, so either order names the same members." },
        { anchor: "ranges.md#ranges", quote: "Only `uel` and `aol` depend on which end you say first." },
        { anchor: "ranges.md#number-ranges", quote: "That's the whole range: no join word closes it, and no extra word names the scale." },
        { anchor: "ranges.md#number-ranges", quote: "Put the range hook and the second label after it to name every room from 3 through 5" },
        { anchor: "review-intermediate.md#intermediate-pick-one", quote: "**`oel`** names the range; **`zal`** is only the two ends." },
        // `-m` on a range hook keeps the vowel's claim on each end and blurs only where the end falls: `oem` keeps its
        // ends in, as `oel` does, and `uem` still leaves its end out (the user's ruling of 2026-12-15).
        { anchor: "ranges.md#ranges", quote: "Azozon and Ahelan are still in, as with `oel`: `-m` blurs only where each end falls." },
        { anchor: "ranges.md#ranges", quote: "When you aren't sure exactly where a range stops, soften it with `oem`: its ends stay in, but only roughly placed." },
        { anchor: "ranges.md#number-ranges", quote: "`-m` on the hook keeps what its vowel says about each end and only blurs where the end falls: `oem` keeps both ends in, and `uem` still leaves the 5 out." },
        { anchor: "open-ranges.md#rays", quote: "As on any range, the 5 stays in and only its place is rough: `zrazal oem zrawal` is *about 5 or more*." },
      ],
      accept: [
        { text: "zazozon oel zahelan vowurol.", teach: true },
        { text: "zazozon uel zahelan vowurol.", teach: true },
        { text: "zazozon ual zahelan vowurol.", teach: true },
        "zazozon uol zahelan vowurol.",
        "zazozon aol zahelan vowurol.",
        "zazozon oen zahelan vezuvel.",
        "zragel oel zrazal vezuvel.",
        { text: "zazozon al blurahal g_3 oel g_5 vowurol.", teach: true },
        { text: "zodozel gragel oel grazal vowurol.", teach: true },
        { text: "zazozon oem zahelan vowurol.", teach: true },
        "zragel oem zrazal vezuvel.",
        "zrazal oem zrawal vezuvel.",
        { text: "zrazal oem zrawal", teach: true },
        { text: "zazozon oel zahelan vehohel.", teach: true },
      ],
      reject: [],
      same: [
        ["zazozon oel zahelan vowurol.", "zahelan oel zazozon vowurol."],
        ["zazozon uol zahelan vowurol.", "zahelan uol zazozon vowurol."],
        ["zazozon ual zahelan vowurol.", "zahelan ual zazozon vowurol."],
        ["zragel oel zrazal vezuvel.", "zrazal oel zragel vezuvel."],
        ["zazozon al blurahal g_3 oel g_5 vowurol.", "zazozon al blurahal g_5 oel g_3 vowurol."],
        ["zragel oem zrazal vezuvel.", "zrazal oem zragel vezuvel."],
      ],
      differ: [
        ["zazozon uel zahelan vowurol.", "zahelan uel zazozon vowurol."],
        ["zazozon aol zahelan vowurol.", "zahelan aol zazozon vowurol."],
        ["zragel oem zrazal vezuvel.", "zragel uem zrazal vezuvel."],
        ["zragel oem zrazal vezuvel.", "zragel oel zrazal vezuvel."],
      ],
    },
    // A range hook on `-r` stands for one member: a set row over the five (`rangeMember.<form>` in the parser's trace).
    {
      id: "rangeMember",
      shape: "word",
      memberEntries: { oer: { summary: "oer some member, A through B" }, uer: { summary: "uer some member, A up to B, B left out", reader: "`A | some.through-excluding | B` = some one member from A up to B, B left out." }, uar: { summary: "uar some member outside A–B" }, uor: { summary: "uor some member strictly between A and B" }, aor: { summary: "aor the current one, whose turn it is", reader: "`A | some.taking-turns | B` = the current one, whose turn it is, on the walk from A through B (the ones before it have had their turn); under a question it asks which one now (whose turn? which chapter are you on?)." } },
      slots: [{ set: "parser.RANGE_MEMBER_CONSTRUCTIONS", job: ["span"] }],
      eachMember: true,
      reads: { class: "detail:range", classKey: "word:rangeMember" },
      status: "allowed",
      cite: { anchor: "ranges.md#ranges", quote: "`-r` stands in for one member you are not naming" },
      accept: ["zazozon {member} zahelan vezuvel.", { text: "zazozon uor zahelan vezuvel.", teach: true }],
      reject: [],
    },
    // A stacked hook on `-r` needs a word on each side with the same letter (`/w/` passed over before the hook only),
    // but for `ao`, `ae` and `ue` (`parser.STACKED_R_EXEMPT_VOWELS`), whose `-r` also points back. The parser checks it
    // in the token walk.
    {
      id: "stackedHookResume",
      shape: "partner",
      rejection: "stackedHookResume",
      slots: [{ kind: "hook", vowels: ["oe", "ua", "uo"], endings: ["r"] }],
      partner: { side: "both", need: "required", adjacent: true, skip: ["w"], skipSide: "before", agree: "letter", slot: {} },
      status: "open",
      note: "A range hook on `-r` stands for one member between two ends; with no word on a side it names no range, and `oe`, `ua` and `uo` on `-r` have no point-back reading.",
      message: "stacked range hook -r (oer / uar / uor) needs same-role words on both sides",
      cite: [
        { anchor: "ranges.md#ranges", quote: "A range hook on `-r` always has a word on each side." },
        { anchor: "ranges.md#ranges", quote: "With nothing on its right, a hook such as `uer` is the [point-back hook](in-clause-hooks.md#hook-resume) *through there*" },
      ],
      accept: ["zazozon oer zahelan vezuvel.", "zazozon vowurol uer.", "zazozon wemem oer zahelan vezuvel."],
      reject: ["oer zalazun vezuvel.", "zazozon oer vezuvel.", "zazozon vowurol oer.", "zazozon oer wemem zahelan vezuvel."],
    },
    // The two number ends of a range share one line (`parser.SPAN_ENDPOINT_KIND` by marker); a non-number end pairs
    // with any number.
    {
      id: "rangeEndpointKind",
      shape: "partner",
      rejection: "rangeEndpointKind",
      slots: [{ kind: "hook", job: ["span"] }],
      partner: { side: "both", need: "required", adjacent: true, skip: ["w"], agree: "endpointKind", slot: {} },
      status: "closed",
      decision: "D-63",
      message: "two number ends of a range share one line: amounts (and ±∞), ranks (and first / last place), or labels; an amount through a rank has no reading",
      messageAt: "ranges.md#ranges",
      cite: [
        { anchor: "ranges.md#number-ranges", quote: "Both ends are the same kind of number." },
        { anchor: "ranges.md#number-ranges", quote: "Two ordinals are on one line, so `zrogel oel zrozal` is *3rd through 5th*, but an amount through an ordinal (*three through 2nd*) has no reading." },
        { anchor: "ranges.md#number-ranges", quote: "A name pairs with any number" },
        { anchor: "open-ranges.md#rays", quote: "Both ends of a range are the same kind of number." },
        { anchor: "open-ranges.md#rays", quote: "A number with no digits is still an end, and it is still an amount or a rank." },
      ],
      accept: ["zragel oel zrazal vezuvel.", "zrogel oel zrozal vezuvel.", "zazozon oel zrogel vezuvel."],
      reject: ["zragel oel zrogel vezuvel.", "zragel oel zrodol vowurol.", "zragel oel zrodol", "zrodol oel zrawal"],
    },
    // *From X to Y*: an extra-noun hook that closes a from-to pair (hook-jobs.ts `closesFromTo`) gets the value `fromTo`.
    // A hook and a `/b/` right after a landmark describe that landmark: the job order puts the extra noun first.
    {
      id: "hookJob.fromTo",
      shape: "word",
      slots: [{ kind: "hook", job: ["extraNoun"] }],
      reads: { class: "detail:range", classKey: "reading:fromTo" },
      status: "allowed",
      cite: [
        { anchor: "ranges.md#ranges", quote: "After an `ul` extra on the clause, `oel` and a `bl-` word right after its landmark X describe X, so `ul` X `oel` Y reads as one extra, *from X, on to Y*" },
        { anchor: "ranges.md#ranges", quote: "A hook and its `bl-` word right after a landmark describe that landmark, never a range" },
      ],
      accept: ["zazozon vowurol ul blohahal oel blohowel.", "zazozon vowurol al blohahal oel blohowel.", { text: "zazozon ul bl_9 oel bl_17 vowurol.", teach: true }],
      reject: [],
      differ: [["zazozon vowurol ul blohahal oel blohowel.", "zazozon vowurol al blohahal oel blohowel."]],
    },
    // Reservations of `unassigned-reserved.md` § Hooks — in-clause on pages no hooks unit owns (list-structure.md,
    // contrary-to.md): the rule rows are the later batch's.
    {
      id: "reserved.listHookNotLast",
      shape: "partner",
      rejection: "listHookNotLast",
      status: "closed",
      decision: "D-84",
      advice: "Put the item with the hook last.",
      message: "a hook + `/b/` on a list item follows the last item, right before the join word: put the item with the hook last (`zogozel zodozel om blahelan zal`)",
      messageAt: "list-structure.md#a-word-for-the-whole-list",
      accept: [],
      reject: ["zodozel om blahelan zogozel zal vowurol.", "zodozel aol blohowel zogozel zal vowurol."],
    },
    {
      id: "reserved.zoneKind",
      shape: "partner",
      rejection: "zoneKind",
      status: "open",
      note: "`uom` before a stance with no content an event can contradict: a say word's *their call* (`hwuvem`; it sets nothing), MIRATIVE (it already says *against expectation*), MAY, NOTIONAL, RESIDUE, FORMER, sake words, clause hinges, CAUSE, ATTEMPT, ability, and stance numbers. There is nothing for the event to go against.",
      advice: "For NOTIONAL use INTUITION, for *unlike before* a PATTERN frame, and for *against Alazun's interest* `thudathum blalazun`.",
      message: "the stance after uom says what the event goes against: a channel, PLAN, DECISION, WANT, a ban, a requirement, a refusal, or hope (theguyom)",
      messageAt: "contrary-to.md#contrary-to-stance",
      accept: [],
      reject: ["zazozon vowurol uom hwuvem."],
    },
    {
      id: "reserved.zoneKindAttitude",
      shape: "partner",
      rejection: "zoneKind",
      status: "open",
      note: "`uom` before a speaker attitude other than hope: luck, worry, anger or a plain label's root (`tholezem`, `thewemum`, `thonumum`, `thodebem`). Hope names an outcome that was still open, which the event can go against; no natural reading has been settled for the others yet, so a later decision may admit one, such as worry (*against my fears*).",
      advice: "For *against my hopes* use `uom theguyom`.",
      accept: [],
      reject: ["zazozon vowurol uom tholezem.", "zazozon vowurol uom thewemum.", "zazozon vowurol uom thonumum.", "zazozon vowurol uom thodebem."],
    },
    {
      id: "reserved.zoneKindSayYes",
      shape: "partner",
      rejection: "zoneKind",
      status: "closed",
      decision: "D-49",
      accept: [],
      reject: ["zamozal dobedol vozedal uom hwuvam.", "zazozon vowurol uom hwudam.", "zazozon vowurol uom hwuzal."],
    },
  ],
  prose: {
    judged: ["in-clause-hooks.md", "ranges.md"],
    noise: [
      { anchor: "in-clause-hooks.md#in-clause", quote: "English *no dog* and *not X* sound close to *except*, but they use a prefixed [join](/joins#join-series-ending-shared)", why: "a comparison with English and with a join taught on joins.md; no hook form is ruled out" },
      { anchor: "in-clause-hooks.md#parallel-chains", quote: "In Ageben, C never applies to B alone", why: "a reading claim about which phrase `ul` takes C out of; no form is ruled out" },
      { anchor: "ranges.md#ranges", quote: "`ual` keeps only what lies outside the stretch from A to B", why: "the reading of one range hook; no form is ruled out" },
      { anchor: "ranges.md#ranges", quote: "On `oel` it asks only *which one*.", why: "the reading of a range hook under a question; no form is ruled out" },
      { anchor: "ranges.md#ranges", quote: "`zazozon zahelan zal` is *Azozon and Ahelan*, the two ends only.", why: "a comparison with an *and*-join taught on joins.md; no form is ruled out" },
      { anchor: "ranges.md#ranges", quote: "`zazozon zahelan zaol` is *Azozon, then Ahelan*, an order that names every member.", why: "a comparison with a series join taught on joins.md; no form is ruled out" },
      { anchor: "ranges.md#number-ranges", quote: "`zragel zrazal zaol` is *3, then 5*, two values in order with no range between them.", why: "a comparison with a series join taught on joins.md; no form is ruled out" },
      { anchor: "ranges.md#intermediate-fix-it", quote: "An *and*-join names only the two ends; a range of people puts **`oel`** between them.", why: "a fix-it answer restating ranges.md#ranges; no new rule" },
      { anchor: "ranges.md#intermediate-fix-it", quote: "An *and*-join names only the two ends; a range of numbers puts **`oel`** between them.", why: "a fix-it answer restating ranges.md#number-ranges; no new rule" },
    ],
    pending: [
      { anchor: "in-clause-hooks.md#hook-w", quote: "With a `bl-` word right after it, a hook at the front is still an extra-noun hook", why: "the engines agree (`wal al blohahal zodozel vezuvel.` on `sentence.hookUnit.W`), but the job selection order (`hookJob`, first match) has no field" },
      { anchor: "in-clause-hooks.md#hook-resume", quote: "a hook with `-r` after one never points to a landmark named before it", why: "the reader agrees (read.test.ts, interpreter.md#discourse-slots), but no field states how far back a point-back hook looks" },
      { anchor: "in-clause-hooks.md#hook-resume", quote: "Inside a [quote](/spans#writing), a point-back hook looks only within the quoted words, never at a landmark named before the quote.", why: "the reader agrees (read.test.ts), but no field states how far back a point-back hook looks" },
      { anchor: "ranges.md#ranges", quote: "With a `bl-` word right after them, by the [landmark rule](/hooks#landmark-test), they are [extra-noun hooks](/hooks#extra-noun)", why: "the engines agree (`zalazun varal bazozon oel bahelan.` is a range, `zazozon vowurol ul blohahal oel blohowel.` extra nouns), but the job selection order (`hookJob`, first match) has no field" },
    ],
  },
} satisfies GrammarFile;
