// The rows of in-clause-hooks.md, ranges.md and abstract-landmarks.md (HK3): what the engines do today.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/hooks/in-clause.ts",
  constructions: [
    // A `/w/` detail on a hook at the front of a sentence: the left-edge slot (`sentence.leftEdge.Hook`) takes it before
    // each hook.
    {
      id: "sentence.leftEdge.W",
      shape: "placement",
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
      accept: ["welazem al zazozon vowurol.", "wemem al zalazun vowurol."],
      reject: [],
    },
    // A `/w/` detail on a hook inside a clause: the `/w/` words right before the hook describe the hook, whatever its job.
    {
      id: "sentence.hookUnit.W",
      shape: "placement",
      slots: [{ letters: ["w"] }],
      placement: {
        scope: "clause",
        positions: [
          { name: "detail", slot: { letters: ["w"] }, min: 1 },
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      status: "allowed",
      cite: [
        { anchor: "in-clause-hooks.md#hook-w", quote: "put a `/w/` word right before the hook" },
        { anchor: "in-clause-hooks.md#hook-w", quote: "An `/h/` word in the clause still describes the verb." },
        { anchor: "in-clause-hooks.md#hook-w", quote: "There, `/w/` goes before the hook and `/b/` still comes right after it." },
      ],
      accept: ["zuvayal wuzugom ul zazozon vuguyol.", "zalazun wemem al zazozon vowurol.", "zodozel vezuvel wal al bohahal.", "wal al bohahal zodozel vezuvel."],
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
      reads: { class: "detail:hook", classKey: "hookJob:clause" },
      status: "allowed",
      cite: { anchor: "in-clause-hooks.md#in-clause", quote: "The ending of the hook says whether B is complete: with closed `-l`, B is the whole of it, and with open `-m` there may be more than B." },
      accept: ["zalazun al zazozon vowurol.", "zuvayal ul zazozon vuguyol."],
      reject: [],
    },
    // The job `resume` (hook-jobs.ts): a hook on `-r` that is not right after a clause join and is not a range hook
    // between two words. It points back to the landmark in play; the solver copies that landmark's detail
    // (`resumedDetails`, translate-links.ts), which no field holds.
    {
      id: "hookJob.resume",
      shape: "word",
      slots: [{ set: "parser.POINT_BACK_HOOKS", job: ["resume"] }],
      reads: { class: "link", edge: "hookJob:resume", classKey: "hookJob:resume" },
      status: "allowed",
      cite: [
        { anchor: "in-clause-hooks.md#hook-resume", quote: "after the verb, the hook points back to a landmark already named" },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "Each vowel keeps the meaning it has before a `/b/` word" },
        { anchor: "in-clause-hooks.md#hook-resume", quote: "Naming a new landmark replaces the one in play." },
      ],
      accept: [
        "zazozon vehohel el bohahal. zalazun vehohel er.",
        "zodozel vezuvel al bohahal. zodozer veruvol ur.",
        "zodozel vezuvel al bohahal. zogozel vezuvel ar.",
        "zazozon vuguyol ol buvayal. zalazun vuguyol or.",
        "zazozon vehohel el bohahal. zalazun vehohel el bedohel. zahelan vehohel er.",
      ],
      reject: [],
    },
    // The three stacked point-back hooks, each in the job `resume`. No `reads`: a `hook.*` row's `reads.classKey` would
    // become the id's table key (classes.ts), and today these ids keep `wordFamily:hook`.
    {
      id: "hook.aer",
      shape: "word",
      slots: [{ root: "ae", endings: ["r"], job: ["resume"] }],
      status: "allowed",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "A stacked hook with `-r`, such as `aer`, looks first for the latest landmark named with its own vowels." },
      accept: ["zazozon vehohel ael behohel. zalazun vehohel aer.", "zazozon grazal vayebel aer."],
      reject: [],
    },
    {
      id: "hook.aor",
      shape: "word",
      slots: [{ root: "ao", endings: ["r"], job: ["resume"] }],
      status: "allowed",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "with `-r` you leave the landmark out" },
      accept: ["zazozon danal aol babewol varuyol. zalazun varuyol aor."],
      reject: [],
    },
    {
      id: "hook.uer",
      shape: "word",
      slots: [{ root: "ue", endings: ["r"], job: ["resume"] }],
      status: "allowed",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "with `-r` you leave the landmark out" },
      accept: ["zazozon vowurol uel bohahal. zalazun vowurol uer.", "zazozon vowurol uer."],
      reject: [],
    },
    // A resume hook takes no noun phrase right after it. The job carries the position: right after a clause join a hook
    // on `-r` is not given `resume` (hook-jobs.ts), so `xam ur bazozon` parses as an extra noun (a known difference).
    {
      id: "hookResumeNoun",
      shape: "partner",
      rejection: "hookResumeNoun",
      slots: [{ kind: "hook", endings: ["r"], job: ["resume"] }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { letters: ["z", "d", "b"] } },
      status: "open",
      note: "A hook with `-r` points back to a landmark already named; with a noun on its right it has no reading.",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "A hook with `-r` has no noun on its right" },
      accept: ["zodozel vezuvel al bohahal. zodozer veruvol ur.", "zazozon vowurol xam ur bazozon zalazun vezuvel."],
      reject: ["ur bazozon zalazun vezuvel.", "zazozon vowurol ar bohahal.", "zazozon ur bazozon vowurol.", "xahom ur bazozon zalazun vezuvel."],
    },
    // A stacked hook on `-r` that is not a range hook (only `ae` is left), right after a phrase, with no verb before it
    // and a verb after it. "Right after a phrase" is a predicate no field holds (the previous unit is not a hook or a
    // linker); `beforeVerb` has no site yet.
    {
      id: "stackedPointBackBeforeVerb",
      shape: "placement",
      rejection: "stackedPointBackBeforeVerb",
      slots: [{ kind: "hook", vowels: ["ae"], endings: ["r"], job: ["resume"] }],
      at: ["beforeVerb"],
      status: "open",
      note: "A point-back hook comes after the verb with no phrase on its left, and only a range hook with `-r` stands for one value between two phrases; `aer` there would be *somewhere on*, *on some …*, or a point-back before the verb, with no guess between them.",
      advice: "Say it after the verb (`zazozon grazal vayebel aer.`).",
      cite: { anchor: "in-clause-hooks.md#hook-resume", quote: "and no phrase on its left to pair with (it is not a same-role hook)" },
      accept: ["zazozon grazal vayebel aer.", "zazozon vehohel ael behohel. zalazun vehohel aer."],
      reject: ["zazozon aer grazal vayebel.", "zazozon dodozel zalazun aer vayebel.", "zazozon dogozelx gragel aer grazal vayebel."],
    },
    // The job `span` (hook-jobs.ts `isSpanHook`): a hook with range vowels between two words with the same letter, not
    // an extra noun and not right after a clause join.
    {
      id: "hookJob.span",
      shape: "word",
      slots: [{ kind: "hook", vowels: ["oe", "ue", "ua", "uo", "ao"], job: ["span"] }],
      reads: { class: "detail:range", classKey: "hookJob:span" },
      status: "allowed",
      cite: [
        { anchor: "ranges.md#ranges", quote: "To say one, put a stacked hook, one with two vowels, between two words in the same role: `A HOOK B`." },
        { anchor: "ranges.md#number-ranges", quote: "That's the whole range: no join word closes it, and no extra word names the scale." },
      ],
      accept: [
        "zazozon oel zahelan vowurol.",
        "zazozon uel zahelan vowurol.",
        "zazozon ual zahelan vowurol.",
        "zazozon uol zahelan vowurol.",
        "zazozon aol zahelan vowurol.",
        "zazozon oen zahelan vezuvel.",
        "zragel oel zrazal vezuvel.",
      ],
      reject: [],
      differ: [["zazozon uel zahelan vowurol.", "zahelan uel zazozon vowurol."]],
    },
    // A range hook on `-r` stands for one member: a set row over the five (`rangeMember.<form>` in the parser's trace).
    {
      id: "rangeMember",
      shape: "word",
      slots: [{ set: "parser.RANGE_MEMBER_CONSTRUCTIONS", job: ["span"] }],
      eachMember: true,
      reads: { class: "detail:range", classKey: "word:rangeMember" },
      status: "allowed",
      cite: { anchor: "ranges.md#ranges", quote: "`-r` stands in for one member you are not naming" },
      accept: ["zazozon {member} zahelan vezuvel."],
      reject: [],
    },
    // A stacked hook on `-r` needs a word on each side with the same letter (`/w/` passed over), but for `ao`, `ae` and
    // `ue` (`parser.STACKED_R_EXEMPT_VOWELS`), whose `-r` also points back. The parser checks it in the token walk.
    {
      id: "stackedHookResume",
      shape: "partner",
      rejection: "stackedHookResume",
      slots: [{ kind: "hook", vowels: ["oe", "ua", "uo"], endings: ["r"] }],
      partner: { side: "both", need: "required", adjacent: true, skip: ["w"], agree: "letter", slot: {} },
      status: "open",
      note: "A range hook on `-r` stands for one member between two ends; with no word on a side it names no range, and `oe`, `ua` and `uo` on `-r` have no point-back reading.",
      cite: [
        { anchor: "ranges.md#ranges", quote: "A range hook on `-r` always has a word on each side." },
        { anchor: "ranges.md#ranges", quote: "With nothing on its right, a hook such as `uer` is the [point-back hook](in-clause-hooks.md#hook-resume) *through there*" },
      ],
      accept: ["zazozon oer zahelan vezuvel.", "zazozon vowurol uer."],
      reject: ["oer zalazun vezuvel.", "zazozon oer vezuvel.", "zazozon vowurol oer."],
    },
    // The two number ends of a range share one line (`parser.SPAN_ENDPOINT_KIND` by marker); a non-number end pairs
    // with any number.
    {
      id: "rangeEndpointKind",
      shape: "partner",
      rejection: "rangeEndpointKind",
      slots: [{ kind: "hook", job: ["span"] }],
      partner: { side: "both", need: "required", adjacent: true, agree: "endpointKind", slot: {} },
      status: "closed",
      decision: "D-63",
      cite: [
        { anchor: "ranges.md#number-ranges", quote: "Both ends are the same kind of number." },
        { anchor: "ranges.md#number-ranges", quote: "A name pairs with any number" },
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
        { anchor: "ranges.md#ranges", quote: "For *from X to Y*, use `ul` … `oel` with a `/b/` after each" },
        { anchor: "ranges.md#ranges", quote: "A hook and a `/b/` right after a landmark describe that landmark, never a range" },
      ],
      accept: ["zazozon vowurol ul bohahal oel bohowel.", "zazozon vowurol al bohahal oel bohowel."],
      reject: [],
      differ: [["zazozon vowurol ul bohahal oel bohowel.", "zazozon vowurol al bohahal oel bohowel."]],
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
      accept: [],
      reject: ["zodozel om bahelan zogozel zal vowurol.", "zodozel aol bohowel zogozel zal vowurol."],
    },
    {
      id: "reserved.zoneKind",
      shape: "partner",
      rejection: "zoneKind",
      status: "open",
      note: "`uom` before a stance with no content an event can contradict: a say word's *their call* (`hwuvem`; it sets nothing), MIRATIVE (it already says *against expectation*), MAY, NOTIONAL, RESIDUE, FORMER, sake words, clause hinges, CAUSE, ATTEMPT, ability, and stance numbers. There is nothing for the event to go against.",
      advice: "For NOTIONAL use INTUITION, for *unlike before* a PATTERN frame, and for *against Alazun's interest* `thudathum blalazun`.",
      accept: [],
      reject: ["zazozon vowurol uom hwuvem."],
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
} satisfies GrammarFile;
