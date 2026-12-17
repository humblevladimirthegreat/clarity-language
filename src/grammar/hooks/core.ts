// The rows of hooks.md and extra-noun-hooks.md (HK2): what the engines do today.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/hooks/core.ts",
  constructions: [
    // A hook word: a vowel part and an ending `l`, `m`, `n` or `r`, with no part-of-speech letter (`HookForm`,
    // word.peggy). No set lists the forms, so the slot names the kind.
    {
      id: "word.family.hook",
      shape: "word",
      summary: "hook",
      slots: [{ kind: "hook" }],
      reads: { class: "structure", classKey: "wordFamily:hook", classNote: "Read by its `hookJob`" },
      status: "allowed",
      cite: [
        { anchor: "hooks.md#including-am-al", quote: "A hook starts with a vowel" },
        { anchor: "hooks.md#hooks", quote: "Ageben does this with **hooks**: short words with no role letter (no `z` / `v` / `g` / …), only a vowel or two and an ending." },
      ],
      accept: [{ text: "zuvayal al zazozon vowurol.", teach: true }, "zazozon vowurol oel blohahal.", "zahelan veruvol. al zalazun vowurol."],
      reject: [],
    },
    // Every hook is one token kind; `markContext` retypes it as hosting when a `/b/` word (or, after `uom`, a stance)
    // follows (`hostsAhead`, mark-context.ts). What it does is the hook-job pass's (`hookJob`).
    {
      id: "token.hook",
      shape: "word",
      summary: "prefix-less hook",
      slots: [{ kind: "hook" }],
      reads: { class: "structure", classKey: "wordFamily:hook" },
      status: "allowed",
      cite: [
        { anchor: "hooks.md#including-am-al", quote: "A hook starts with a vowel" },
        { anchor: "hooks.md#hooks", quote: "You tell them apart by what comes right *after* the hook, and by whether the hook starts the sentence." },
      ],
      accept: [{ text: "zuvayal al zazozon vowurol.", teach: true }, { text: "zodozel vezuvel al blohahal.", teach: true }, "zahelan veruvol. al zalazun vowurol."],
      reject: [],
    },
    // A hook with a `/b/` word right after it is hosting (`HookHosting`, `hostsAhead` in mark-context.ts): the token
    // types `B`, `JoinB`, `OdoB`, `TagB` and `WritingSpanB` are the `/b/` words. The loose hook `uom` + a stance stays
    // code: no slot names the stance token `HTh` (the `/th/` words other than joins and stand-ins, plus the `/h/` clause adverbs).
    // No `reads`: the hook token keeps the class `token.hook` gives it.
    {
      id: "token.hookHosting",
      shape: "partner",
      slots: [{ kind: "hook" }],
      partner: { side: "after", need: "required", adjacent: true, slot: { letters: ["b"], bl: true } },
      status: "allowed",
      cite: [
        { anchor: "hooks.md#discourse-hooks", quote: "With a `bl-` word right after it, even the stand-in `blarl`, it is an extra-noun hook instead." },
        { anchor: "hooks.md#extra-noun", quote: "So an extra-noun hook's landmark is always a `bl-` word." },
      ],
      accept: [{ text: "zodozel vezuvel al blohahal.", teach: true }, { text: "al blohahal zazozon vowurol.", teach: true }, "zazozon vowurol ul blarl zalazun vezuvel.", "zazozon vowurol el blar."],
      reject: [],
    },
    // A hook unit inside a clause's unit list: any `/w/` details, then the hook (`hookUnitRule`, modifier-rules.ts).
    // The parser also takes a hook with nothing after it (`zazozon vowurol bazozon al.`); see the run-state file.
    {
      id: "sentence.unit.hookUnit",
      shape: "placement",
      summary: "in-clause hook",
      slots: [{ kind: "hook" }],
      placement: {
        scope: "clause",
        positions: [
          { name: "detail", slot: { letters: ["w"] }, min: 0 },
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:hook", classNote: "Read by its `hookJob` row" },
      // A hook on a term: the realizer writes the hook's label and its `b-` phrase right after the noun, in one unit.
      prefer: { preferSlot: "afterHost", realize: "termHook" },
      status: "allowed",
      cite: [{ anchor: "hooks.md#including-am-al", quote: "You've named something, A, and you want to add what English adds with *including B*." }],
      accept: [{ text: "zuvayal al zazozon vowurol.", teach: true }, "zazozon gadamul ol guzemel.", "zazozon vezuyol buvayal al balazun.", "zodozel om blazozor zal vowurol."],
      reject: [],
    },
    // An in-clause hook (job `clause`) pairs two phrases in the same role: the word before it and the word after it,
    // each skipping `/w/`, share a part-of-speech letter (`enforceSameRole`, enforce-structure.ts). The parser skips the
    // test when a side is missing or the unit before is a clause join (`xual ul …`): no field holds that exception, so
    // the predicate names the code.
    {
      id: "hookSameRole",
      shape: "partner",
      rejection: "hookSameRole",
      slots: [{ kind: "hook", job: ["clause"] }],
      predicate: "enforceSameRole",
      partner: { side: "both", need: "optional", adjacent: true, slot: {}, skip: ["w"], agree: "letter", scope: "unitList" },
      status: "open",
      note: "A hook between two phrases of different roles has no reading: *including*, *rather*, *instead* and *except* each add to, restate, replace or take from a phrase in the same role.",
      message: "an in-clause hook goes between two phrases in the same clause role (A HOOK B)",
      cite: [
        { anchor: "hooks.md#including-am-al", quote: "Put a hook between the two phrases, which must play the same role in the clause (both subjects, both objects, both adjectives, …)." },
        // The one A rule of a word between two phrases: a same-role word follows it too (`token.sameRole`, relations/same-role.ts).
        { anchor: "hooks.md#closed-open", quote: "A is the phrase right before the hook, and it plays the same role as B." },
      ],
      accept: [{ text: "zuvayal al zazozon vowurol.", teach: true }, "zazozon gadamul ol guzemel.", "zazozon vezuyol buvayal al balazun."],
      reject: ["zazozon al gadamul vowurol.", "zazozon ol vowurol.", "zazozon vowurol ael zalazun."],
    },
    // Reserved (unassigned-reserved.md, Hooks — in-clause): `ae` on any ending as an in-clause hook (job `clause`).
    // The parser tests the vowels `ae` only (`enforceHookSlot`); `aer` there takes the job `resume`, not this one.
    {
      id: "hookSameRoleStack",
      shape: "placement",
      rejection: "hookSameRoleStack",
      slots: [{ kind: "hook", vowels: ["ae"], job: ["clause"] }],
      status: "open",
      note: "The candidates (*throughout*, *next to*, *wrapping*, *midway*, *for example*, *namely*) have no guessable cue, and *somewhere between* is already `oer` / `uor`; extra-noun and discourse uses are unaffected.",
      advice: "For *such as*, use `am`.",
      message: "between same-role words only the plain hooks (al el ol ul) and the range hooks (oel uel ual uol aol) have a reading; for such as, use am",
      messageAt: "hooks.md#including-am-al",
      accept: ["zazozon vehohel ael blehohel.", "zahelan veruvol. ael zalazun vowurol.", "zazozon vehohel aem bledohel."],
      reject: ["zazozon ael zalazun vowurol.", "zazozon aem zalazun vowurol.", "zazozon aen zalazun vowurol."],
    },
    // Reserved (unassigned-reserved.md, Hooks — in-clause): a hook + a `/b/` stand-in right after it. A hook with a
    // time reading on the `/h/` hooked join takes the stand-in of series `a` (`blarl`) with that reading: the exact
    // `al` `uel` `el` `ul` `oel` and the loose `am` `em` `oem`, the partner's two `except` pairs. The loose hook `uom`
    // with a stance after it is the site's case, not this row's: `enforceUnitList` (enforce-structure.ts) runs the row
    // only on a hook other than `uom` + a stance.
    {
      id: "hookStandIn",
      shape: "partner",
      rejection: "hookStandIn",
      slots: [{ kind: "hook" }],
      partner: {
        side: "after",
        need: "forbidden",
        adjacent: true,
        slot: { kind: "standIn" },
        except: [
          { host: { kind: "hook", vowels: ["a", "ue", "e", "u", "oe"], endings: ["l"] }, partner: { kind: "standIn", root: "a" } },
          { host: { kind: "hook", vowels: ["a", "e", "oe"], endings: ["m"] }, partner: { kind: "standIn", root: "a" } },
        ],
      },
      status: "open",
      note: "A hook with no time reading on the `/h/` hooked join (`ol`, `om`, `ael`, `um` …) has no guess with `blarl` (*to that…*), and no job has turned up for `uom blarl`.",
      advice: "Use a hook with a time reading (`el blarl` at the moment when, `ul blarl` since); for *contrary to* an event, use `thezem blarl`.",
      message: "only a hook with a time reading takes a stand-in, and only `blarl` (al uel el ul oel am em oem); contrary to an event is `thezem blarl`",
      cite: [
        { anchor: "hooks.md#since", quote: "A hook that has a time reading takes the stand-in `blarl`, and the sentence after it names the time." },
        { anchor: "hooks.md#since", quote: "`ol` has no time reading, so it takes no `blarl`." },
        { anchor: "hooks.md#since", quote: "Without `blarl`, a hook takes a `bl-` noun, or `blar` when you ask (`el blar` *where?*), and never a sentence." },
        { anchor: "hooked-joins.md#hooked-joins-time", quote: "Every other hook, and every other stand-in, takes no sentence." },
      ],
      accept: [
        { text: "zazozon vowurol ul blarl zalazun vezuvel.", teach: true },
        { text: "yel zazozon vowurol ul blar. ul blarl zalazun vezuvel.", teach: true },
        "zazozon vowurol el blarl zalazun vezuvel.",
        "zazozon vowurol al blarl zalazun vezuvel.",
        { text: "zazozon vowurol oel blarl zalazun vezuvel.", teach: true },
        "zazozon vowurol em blarl zalazun vezuvel.",
      ],
      reject: [
        "zazozon vowurol ol blarl zalazun vezuvel.",
        "zazozon vowurol uom blarl zalazun vezuvel.",
        "zazozon vowurol ul blerl zalazun vezuvel.",
        "zazozon vowurol um blarl zalazun vezuvel.",
        "ol blarl zalazun vezuvel.",
      ],
    },
    // A hook + a plain `/b/` that is no between-pair (the job `plainLandmark`, `hookJob` in hook-jobs.ts), raised by
    // `enforceUnitList` (enforce-structure.ts): a landmark is `bl-`, and a plain `/b/` is only the recipient.
    {
      id: "hookPlainLandmark",
      shape: "placement",
      rejection: "hookPlainLandmark",
      slots: [{ kind: "hook", job: ["plainLandmark"] }],
      reads: { class: "structure", classKey: "hookJob:plainLandmark", classAnchor: "hooks.md#extra-noun", classNote: "Rejected by enforce; never reaches a reading" },
      status: "closed",
      decision: "D-22",
      advice: "Spell the landmark with `bl-` (`al blohahal`).",
      message: "a hook's landmark is a bl- word (al blohahal); a plain /b/ after a hook is a recipient, which needs a recipient right before the hook",
      messageAt: "hooks.md#extra-noun",
      accept: [],
      reject: ["zazozon vowurol al bohahal.", "zazozon al bohahal vowurol.", "zazozon vowurol al blohahal em buwen.", "zodozel om blazozon vezuvel ol bohahal."],
    },
    // The extra-noun job: a hook with a `bl-` landmark right after it, on the clause or, right after a noun, on that
    // noun. `hookJob` (hook-jobs.ts) picks the job, first match wins; the order has no field, so the predicate names
    // the code.
    {
      id: "sentence.hookUnit.ExtraNoun",
      shape: "placement",
      // The set holds the `-l` and `-m` hooks; a titling `-n` hook (`aon`, `proper-names.md#titled-phrases`) is the
      // same hook on the name ending, with the same job.
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", job: ["extraNoun"] }, { kind: "hook", job: ["extraNoun"], endings: ["n"] }],
      placement: {
        scope: "clause",
        positions: [
          { name: "hook", slot: { set: "parser.EXTRA_NOUN_HOOKS", job: ["extraNoun"] }, min: 1, max: 1 },
          { name: "landmark", slot: { letters: ["b"] }, min: 1, max: 1 },
        ],
      },
      predicate: "hookJob",
      reads: {
        class: "detail:place",
        classKey: "hookJob:extraNoun",
        classNote: "On, through, using, near: a landmark for the clause or a hosted landmark; `hooks.md#since` is the time case. Right after a landmark `/b/` it describes that landmark (`extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m`), so it is a detail of the landmark's term, with `values.onLeft`. On `-n` it titles the unit before it together with its landmark (`proper-names.md#titled-phrases`), named by `values.titleLeft`: that unit's role letter, `v` a verb, `g` a predicate, `h` a stance",
      },
      // The realizer writes an extra-noun hook and its landmark after the verb, after any plain extra noun; a from-to
      // pair as one bracket; on `-n` the hook, its landmark and the unit before it as one name. Of two hooks the first
      // goes after the subject and object, and a titled `-n` hook right after its unit: second places (run-state R2).
      prefer: { preferSlot: "detailsAfter", realize: "extraNounDetail" },
      status: "allowed",
      cite: [
        {
          anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m",
          quote: "They follow the same [landmark rule](hooks.md#landmark-test): the hook, then its landmark in a `bl-` word.",
        },
        {
          anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m",
          quote: "A hook and its `bl-` word right after a `/b/` noun (another landmark, or the recipient) describe that noun and no longer the clause, as in *the house near me*.",
        },
        { anchor: "hooks.md#extra-noun", quote: "The hook hosts it by position, the way a relation word such as *like* hosts its `bl-` word, and a plain `/b/` word is only ever the recipient." },
        { anchor: "hooks.md#extra-noun", quote: "A recipient is different: it receives what the verb passes on, and it takes no hook (`zazozon vezuyol balazun` *tells Alazun*)." },
        {
          anchor: "hooks.md#extra-noun",
          quote: "Anywhere else inside a clause, a hook with a plain `/b/` word after it isn't well formed: spell the landmark with `bl-` (`al blohahal` *in a house*).",
        },
        { anchor: "hooks.md#extra-noun", quote: "To say where something is (*a dog is in a house*), write the noun with no verb, then the hook and its `bl-` word." },
        { anchor: "hooks.md#discourse-hooks", quote: "A hook at the front is glue only when the next word is not a `bl-` word." },
      ],
      accept: [
        { text: "zodozel vezuvel al blohahal.", teach: true },
        { text: "zazozon vowurol oel blohahal.", teach: true },
        { text: "zodozel al blohahal.", teach: true },
        { text: "al blohahal zazozon vowurol.", teach: true },
        { text: "zazozon vowurol al blohahal em bluwen.", teach: true },
        { text: "zazozon al blohahal vowurol em bluwen.", teach: true },
        "zazozon vowurol ul bl_9 oel bl_17.",
        "zazozon ul bl_9 oel bl_17 vowurol.",
        "zazozon vozuyel aon bledudal.",
      ],
      reject: [],
      differ: [
        ["zahelan veruvol. al blohahal zazozon vowurol.", "zahelan veruvol. al zazozon vowurol."],
        ["zazozon vowurol al blohahal em bluwen.", "zazozon al blohahal vowurol em bluwen."],
        ["zazozon daral varal ol blalazun.", "zazozon daral varal balazun."],
        ["zazozon vehohel el bledohel.", "zazozon vehohel em bledohel."],
      ],
    },
    // A `u` join closing a verbless place claim's landmark: the reading keeps the join on the landmark's list term, and
    // the translator denies the place claim, each landmark on its own (`deniableTerms`, translate-helpers.ts). No
    // parse emits the id, so the row is no registry id (no `summary`): its witnesses run through the `u` join's rows.
    {
      id: "reading.placeDenial",
      shape: "placement",
      placement: {
        scope: "clause",
        positions: [
          { name: "hook", slot: { set: "parser.EXTRA_NOUN_HOOKS", job: ["extraNoun"] }, min: 1, max: 1 },
          { name: "landmark", slot: { letters: ["b"] }, min: 1 },
          { name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES", root: "u" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "frame:polarity", family: "polarity", reach: "list", classKey: "joinSeries:u" },
      solve: [
        { fn: "Translator.body",
          rules: [{ head: "holds(neg(T[k]))", body: ["on(Id)"], kind: "holds" }],
          table: {
            row: 75,
            title: "A denied place claim: each landmark denied, nothing said of where the thing is",
            keys: "`joinSeries:u` on the landmark list of a verbless claim's first place detail (frame:polarity, list reach)",
            anchors: "`hooks.md#extra-noun`",
            program: "`holds(neg(T[landmark])) :- on(Id).` for each landmark, as row 2 for a term (`zazozon el blohahal blul.`, `zazozon el blohahal blezahol blul.`); over a closed landmark list as its one item, row 4 (`zazozon el blohahal blezahol blal blul.`)",
          },
        },
      ],
      status: "allowed",
      cite: [
        { anchor: "hooks.md#extra-noun", quote: "`blul` is the [`u` join](joins.md#negation-u) on a `bl-` word, and it denies the place as `gul` denies a `/ɡ/` word." },
        { anchor: "hooks.md#extra-noun", quote: "This is a plain denial: the thing isn't at that place, and the sentence says nothing about where it is." },
        { anchor: "hooks.md#extra-noun", quote: "With two landmarks before `blul`, you deny both, as with any `u` join" },
      ],
      accept: [
        { text: "zazozon el blohahal blul.", teach: true },
        { text: "zazozon el blohahal blezahol blul.", teach: true },
        "zazozon el blohahal al blezahol blul.",
        "zazozon el blohahal blezahol blal blul.",
      ],
      reject: [],
      differ: [["zazozon el blohahal blul.", "zazozon el blohahal blur."]],
    },
    // The eight two-vowel extra-noun hooks with no discourse job, each as an extra noun. No row gives them a class
    // key: a `hook.*` row's `reads.classKey` would be the key of every job of the form (`constructionKey`), and the
    // form is a range hook too (ranges.md), so each keeps `wordFamily:hook`.
    {
      id: "hook.oel",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "oel toward / through",
      reader: "Range hooks between two same-role words: `through` A, B and all between; `through-excluding` A up to B, B (the end said second) left out; `outside` only what lies beyond the A–B band; `strictly-between` only what lies between; `taking-turns` A through B one after another. `.approx` softens the ends, `.named` names the band, `some.` is one unnamed member. A hook + `b-` right after a landmark always describes that landmark, never a range.",
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", root: "oel", job: ["extraNoun"] }],
      status: "allowed",
      cite: { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "`oel` names where a path *ends*" },
      accept: [{ text: "zazozon vowurol oel blohahal.", teach: true }],
      reject: [],
    },
    {
      id: "hook.oem",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "oem",
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", root: "oem", job: ["extraNoun"] }],
      status: "allowed",
      cite: [
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "In the same way, `oem blohahal` is *in the direction of a house*" },
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "Open `-m` makes the hook a looser version of its `-l` relation." },
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "With `-m`, the landmark of a path hook is only the setting of the path" },
      ],
      accept: ["zazozon vowurol oem blohahal.", { text: "oem blohahal", teach: true }],
      reject: [],
      differ: [["zazozon vowurol oem blohahal.", "zazozon vowurol oel blohahal."]],
    },
    {
      id: "hook.ual",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "ual out of / outside",
      reader: "`A | outside | B` between two values is everything beyond the band: `z-two | outside | z-nine` = below 2 or above 9.",
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", root: "ual", job: ["extraNoun"] }],
      status: "allowed",
      cite: { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "`ual` is not in, *out of*" },
      accept: [{ text: "zazozon vowurol ual blohahal.", teach: true }],
      reject: [],
    },
    {
      id: "hook.uam",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "uam",
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", root: "uam", job: ["extraNoun"] }],
      status: "allowed",
      cite: { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "`uam bluvayal` is *out from among the family*" },
      accept: ["zazozon vowurol uam bluvayal.", { text: "uam bluvayal", teach: true }],
      reject: [],
      differ: [["zazozon vowurol uam bluvayal.", "zazozon vowurol ual bluvayal."]],
    },
    {
      id: "hook.uol",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "uol against / strictly-between",
      reader: "`A | strictly-between | B` is only what lies between the ends, both ends left out: `z-two | strictly-between | z-nine` = above 2 and below 9.",
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", root: "uol", job: ["extraNoun"] }],
      status: "allowed",
      cite: { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "In the third group, `aol` names the tool and `uol` names the opponent" },
      accept: [{ text: "zazozon uol blagayul vuvuvul.", teach: true }],
      reject: [],
    },
    {
      id: "hook.uom",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "uom contrary-to",
      reader: "`[contrary-to | th-…]` = against that one stance (my plan, my wishes). A holder first makes it that person's, as one stance: `[contrary-to | th-CLUES-X | th-plan-itinerary]` = against X's plan, as far as I can tell.",
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", root: "uom", job: ["extraNoun"] }],
      status: "allowed",
      cite: { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "`uom` names something the act is contrary to, which English often says with *despite*" },
      accept: [{ text: "zazozon vowurol uom blerulal.", teach: true }],
      reject: [],
    },
    {
      id: "hook.uel",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "uel through / through-excluding",
      reader: "`A | through-excluding | B` = from A up to B, the end said second left out: `z-3 | through-excluding | z-5` = 3 up to but not including 5; `z-5 | through-excluding | z-3` leaves 3 out.",
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", root: "uel", job: ["extraNoun"] }],
      status: "allowed",
      cite: { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "Path: `oel` *toward*, `ul` *from*, `ual` *out of*, `uel` *through*." },
      accept: [{ text: "zazozon vowurol uel blohahal.", teach: true }],
      reject: [],
    },
    {
      id: "hook.uem",
      idKey: "wordFamily:hook",
      shape: "word",
      summary: "uem by-way-of",
      slots: [{ set: "parser.EXTRA_NOUN_HOOKS", root: "uem", job: ["extraNoun"] }],
      status: "allowed",
      cite: [
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "`uem blohahal` is *by way of a house*" },
        { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "With `-m`, the landmark of a path hook is only the setting of the path" },
      ],
      accept: ["zazozon vowurol uem blohahal.", { text: "uem blohahal", teach: true }],
      reject: [],
      differ: [["zazozon vowurol uem blohahal.", "zazozon vowurol uel blohahal."]],
    },
  ],
  prose: {
    judged: ["hooks.md", "extra-noun-hooks.md"],
    noise: [
      { anchor: "hooks.md#including-am-al", quote: "With `al` there's no list: the family is the subject, and Azozon is added in that same role.", why: "It reads the example above; it states no rule on forms." },
      { anchor: "hooks.md#rather-ol", quote: "B is a better way to say A, and both words describe the *same* thing, so `ol` adds no extra member the way `al` does.", why: "It gives the meaning of `ol`; it states no rule on forms." },
      { anchor: "hooks.md#discourse-hooks", quote: "It takes out only the people or things it names, in the same role as in that claim, and the rest of the claim still stands.", why: "It gives the meaning of `ul` at the front; it states no rule on forms." },
      { anchor: "hooks.md#discourse-hooks", quote: "Everyone else in the family still walks, so the two sentences never contradict each other.", why: "It reads the example; it states no rule on forms." },
      { anchor: "hooks.md#discourse-hooks", quote: "A hook at the front only adds, rephrases, replaces, or takes out.", why: "It sums up the four meanings, against the linkers; it states no rule on forms." },
      { anchor: "hooks.md#extra-noun", quote: "Here `ol` describes the act and names no one's aim.", why: "It gives the meaning of `ol` with a thing; it states no rule on forms." },
      { anchor: "hooks.md#since", quote: "English *after* is close in meaning, but [`halam`](dependents.md#time-hinges) *after* only places the event later than the storm:", why: "It gives the meaning of `halam`; it states no rule on forms." },
      { anchor: "hooks.md#since", quote: "That meaning is `thahum blarl`, and `ul` gives only the time meaning.", why: "It gives the meaning of `ul`; it states no rule on forms." },
      { anchor: "hooks.md#beginner-pick-one", quote: "Open **-m** leaves room for more exceptions; **`ul`** says Alazun is the only one.", why: "A practice answer's meaning; it states no rule on forms." },
      { anchor: "hooks.md#beginner-pick-one", quote: "**`blul`** denies only that Alazun is at the table; **`blur`** would say Alazun is somewhere other than the table.", why: "A practice answer's meaning; it states no rule on forms." },
      { anchor: "extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m", quote: "**Compare with:** not every English preposition is a hook.", why: "It compares with English; it states no rule on forms." },
      { anchor: "extra-noun-hooks.md#abstract-landmarks", quote: "Ageben does the same, so you need no new word for *in a crisis* or *out of debt*.", why: "says the existing hooks serve; no form is ruled out" },
      { anchor: "extra-noun-hooks.md#abstract-landmarks", quote: "A zone hook ends in `-m`, and its landmark is only the general surroundings of the act", why: "names the hooks' `-m`, a looser relation, and its reading for a place; no form is ruled out" },
      { anchor: "extra-noun-hooks.md#abstract-landmarks", quote: "With `uom`, the policy is no longer what Azozon opposes.", why: "the reading of `uom` against `uol`; no form is ruled out" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
