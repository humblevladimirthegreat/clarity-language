// The rows of list-structure.md, rank-joins.md and set-joins.md (JN3): what the engines do today.
// set-joins.md#named-phrase-n has no row: a list on `-n` has no construction id and no name reading (`NAME[…]` is
// the gloss's only, gloss-structure.ts).
//
// Four groups. The respectively rows: the `wubam` word, its slot before a `/v/` or `/ɡ/` join, and the three rules
// that hold it there (`joinDetail`, `unpickedJoin`, `respectivePartner`), none run by position yet (`listLast` has no
// site). The item hook rows: a hook + `/b/` on the item right before the join. The SHARED rows: what a word right after
// a join reads as, by the join's series (`classifySharedRole`, resolve.ts, a table in code). The join series rows: the
// class or frame key of `ao`, `ae`, `oe`, `uo` and `ue`; the `join.<series>` word rows are the set row of lists.ts.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/structure.ts",
  constructions: [
    // ---- respectively (`wubam`) ----
    {
      id: "overlay.ubam.w",
      shape: "word",
      slots: [{ letters: ["w"], set: "overlay.pairing", root: "ubam" }],
      reads: { class: "link", classKey: "overlay:pairing:w", classNote: "*Respectively*: pairs two lists' members by position" },
      solve: {
        fn: "Translator.verbJoin",
        heads: [{ term: "T[v]", over: "verb", body: ["member(ls(Id, P), X, k)"] }],
        table: {
          row: 44,
          title: "*Respectively* pairs a verb list with the subject list (R4d-10)",
          keys: "`overlay:pairing:w` (link) on a verb list",
          anchors: "`list-structure.md#respectively`",
          program: "Row 11 paired by index, the verb as the second list: per verb k, `holds(V_k(z(X), …)) :- member(ls(Id, z), X, k), on(Id).` and no list-term claim (`zazozon zalazun zal vowurol veruvol wubam val.`); the pool keeps each verb's claim on its member. An adjective list is row 11's paired `isa(X, K_k)` (`zazozon zalazun zal gelazem gamezem wubam gal.`). An exception skips its member, as row 42",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#respectively", quote: "put **`wubam`** right before the join word of one of the two lists" },
        { anchor: "list-structure.md#respectively", quote: "`wubam` can go on either list" },
        { anchor: "list-structure.md#respectively", quote: "`wubam` on both lists means the same" },
      ],
      accept: [
        { text: "zazozon zalazun zal dogozel dodozel wubam dal vayebel.", teach: true },
        { text: "zazozon zalazun wubam zal dogozel dodozel dal vayebel.", teach: true },
        { text: "zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.", teach: true },
        { text: "zazozon zalazun zahelan zal dogozel dodozel debezel wubam dal vayebel.", teach: true },
        "zazozon zalazun zam dogozel dodozel wubam dam vayebel.",
      ],
      reject: [],
      same: [
        ["zazozon zalazun zal dogozel dodozel wubam dal vayebel.", "zazozon zalazun wubam zal dogozel dodozel dal vayebel."],
        ["zazozon zalazun zal dogozel dodozel wubam dal vayebel.", "zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel."],
      ],
      differ: [
        ["zazozon zalazun zal dogozel dodozel wubam dal vayebel.", "zazozon zalazun zal dodozel dogozel wubam dal vayebel."],
        ["zazozon zalazun zal dogozel dodozel wubam dal vayebel.", "zazozon zalazun zal dogozel dodozel dal vayebel."],
      ],
    },
    {
      id: "sentence.vJoinClose.W",
      idKey: "wordFamily:joinMarker",
      shape: "placement",
      summary: "respectively /w/ before a verb join word",
      slots: [{ letters: ["w"], set: "overlay.pairing" }],
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["v"] }, min: 1 },
          { name: "pairing", slot: { letters: ["w"], set: "overlay.pairing" }, min: 1, max: 1 },
          { name: "join", slot: { letters: ["v"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      at: ["listLast"],
      status: "allowed",
      cite: { anchor: "list-structure.md#respectively", quote: "A list of adjectives or verbs pairs with the subject list the same way: put `wubam` before the join word that closes it." },
      accept: [{ text: "zazozon zalazun zal vowurol veruvol wubam val.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.gJoinClose.W",
      idKey: "wordFamily:joinMarker",
      shape: "placement",
      summary: "respectively /w/ before an adjective join word",
      slots: [{ letters: ["w"], set: "overlay.pairing" }],
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["g"] }, min: 1 },
          { name: "pairing", slot: { letters: ["w"], set: "overlay.pairing" }, min: 1, max: 1 },
          { name: "join", slot: { letters: ["g"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      at: ["listLast"],
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#respectively", quote: "A list of adjectives or verbs pairs with the subject list the same way: put `wubam` before the join word that closes it." },
        { anchor: "list-structure.md#respectively", quote: "with a list of adjectives `wubam` goes on the adjective list, not on the subject list" },
      ],
      accept: [{ text: "zazozon zalazun zal gelazem gamezem wubam gal.", teach: true }, { text: "zazozon zalazun zal gewem blagayul guzemel wubam gal.", teach: true }],
      reject: [],
      differ: [["zazozon zalazun zal gewem blagayul guzemel wubam gal.", "zazozon zalazun zal gewem blagayul guzemel."]],
    },
    // `wubam` right before the `a` join (`-l` or `-m`) of a list of two or more: the token walk (enforce.ts, not before a
    // join token), the slot walk (enforce-structure.ts, slot not `joinModifier`) and `enforceRespectively` (a `/w/`
    // before a join that is not `wubam` or an unpicked host's `wohevem`; series not `a` or fewer than two items; an
    // ending not in `parser.RESPECTIVELY_ENDINGS`). No field counts a list part's items, and no slot says *a `/w/` that
    // is none of these sets*, so the predicate names the code.
    {
      id: "joinDetail",
      shape: "partner",
      rejection: "joinDetail",
      slots: [{ letters: ["w"], set: "overlay.pairing" }],
      partner: { side: "after", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "a", endings: ["l", "m"] } },
      at: ["listLast"],
      predicate: "enforceRespectively",
      status: "allowed",
      message: "the only /w/ before a join word is respectively (`wubam`), and it goes only there, on a closed (-l) or open (-m) and-list; the one other is the unpicked marker `wohevem`, on the tie `zoem` or a hooked join on -m",
      cite: [
        { anchor: "list-structure.md#respectively", quote: "right before the `a` join word (`-l` or `-m`) of one of the two lists" },
        { anchor: "list-structure.md#respectively", quote: "`wubam` goes nowhere else, and no other `/w/` word goes before a join word except the unpicked marker `wohevem`, on the tie `zoem` or a hooked join on `-m`" },
        { anchor: "list-structure.md#respectively", quote: "Before a choice join such as `del`, `wubam` is an error." },
      ],
      accept: [{ text: "zazozon zalazun zal dogozel dodozel wubam dal vayebel.", teach: true }, { text: "zazozon zalazun zal vowurol veruvol wubam val.", teach: true }],
      reject: [
        "zazozon zalazun zal dogozel dodozel wubam del vayebel.",
        "zazozon wubam vowurol.",
        "zazozon zalazun zal dogozel wubam dal vayebel.",
        "zazozon zalazun zal dogozel dodozel wubam dan vayebel.",
        "zazozon zalazun wohalal zal vowurol.",
      ],
    },
    // `wohevem` before a join word that is neither a hooked join nor the tie `oe` (`isUnpickedJoinHost`, enforce-word.ts).
    {
      id: "unpickedJoin",
      shape: "partner",
      rejection: "unpickedJoin",
      slots: [{ letters: ["w"], set: "overlay.unpicked" }],
      partner: { side: "after", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "oe" } },
      at: ["listLast"],
      predicate: "isUnpickedJoinHost",
      status: "allowed",
      message: "before a join word the unpicked marker `wohevem` goes only on the tie `zoem` or a hooked join on -m (`zexam`), whose ending picks from a set; an and-list's or rank join's ending is never left open",
      cite: { anchor: "list-structure.md#respectively", quote: "except the unpicked marker `wohevem`, on the tie `zoem` or a hooked join on `-m`" },
      accept: [{ text: "zazozon zalazun wohevem zoem gamahum.", teach: true }],
      reject: [
        "zazozon zalazun wohevem zal vowurol.",
        { text: "zazozon zalazun wohevem zuem vowurol.", rejection: "unpickedJoin" },
        { text: "zazozon zalazun wohevem zoel gamahum.", rejection: "unpickedEnding" },
      ],
    },
    // A list marked with `wubam` needs another `a` list of the same length in its unit list (`enforceRespectively`).
    {
      id: "respectivePartner",
      shape: "partner",
      rejection: "respectivePartner",
      slots: [{ letters: ["w"], set: "overlay.pairing" }],
      count: { slot: { set: "parser.JOIN_SERIES", root: "a" }, min: 2, scope: "unitList" },
      at: ["listLast"],
      predicate: "enforceRespectively",
      status: "allowed",
      message: "a respectively list pairs with another and-list of the same length in its clause",
      cite: [
        { anchor: "list-structure.md#respectively", quote: "the two lists must have the same number of items" },
        { anchor: "list-structure.md#respectively", quote: "another `a` list in the same clause with the same number of items" },
      ],
      accept: [{ text: "zazozon zalazun zahelan zal dogozel dodozel debezel wubam dal vayebel.", teach: true }],
      reject: ["zazozon zalazun zahelan zal dogozel dodozel wubam dal vayebel.", "zazozon zalazun wubam zal vowurol."],
    },

    // ---- a hook + `/b/` on the last item ----
    // The hook and its `/b/` right after the item before the join (np-rules.ts). A hook after an earlier item is
    // `listHookNotLast` (enforce-structure.ts: the units before the hook and two after it, past its `/b/`, are noun
    // phrases in one role); its status row is `reserved.listHookNotLast` (hooks/in-clause.ts).
    {
      id: "sentence.npCoordPart.itemHook",
      idKey: "unit:hook",
      shape: "placement",
      summary: "hook on the last join item, before the join word",
      slots: [{ kind: "hook" }],
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["z", "d", "b"] }, min: 1 },
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
          { name: "landmark", slot: { letters: ["b"] }, min: 1, max: 1 },
          { name: "join", slot: { set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      at: ["listLast"],
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "Put the two right after the item, before the join word." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "Only the item just before the join word takes a hook this way." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "A hook after an earlier item of the list is not a sentence." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "A hook right after the join word is SHARED, like an adjective there, and belongs to every item." },
      ],
      accept: [{ text: "zodozel zogozel om blahelan zal vowurol.", teach: true }, { text: "zazozon zodozel om blazozor zal vowurol.", teach: true }, { text: "zodozel om blahelan zal zogozel zol garolem.", teach: true }],
      reject: [{ text: "zodozel om blahelan zogozel zal vowurol.", rejection: "listHookNotLast" }],
      differ: [["zodozel zogozel om blahelan zal vowurol.", "zodozel zogozel zal om blahelan vowurol."]],
    },
    {
      id: "sentence.npCoordPart.itemHookBound",
      idKey: "unit:hook",
      shape: "placement",
      summary: "/b/ of a hook on the last join item",
      slots: [{ letters: ["b"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
          { name: "landmark", slot: { letters: ["b"] }, min: 1, max: 1 },
        ],
      },
      at: ["hosted"],
      status: "allowed",
      cite: { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "The hook's `/b/` noun would end the list there, and the items after it would have nothing to join them." },
      accept: [{ text: "zodozel zogozel om blahelan zal vowurol.", teach: true }, { text: "zazozon zodozel om blazozor zal vowurol.", teach: true }],
      reject: [{ text: "zodozel om blahelan zogozel zal vowurol.", rejection: "listHookNotLast" }],
    },

    // ---- SHARED: a word right after the join, by the join's series (`classifySharedRole`, resolve.ts) ----
    // The series → role map is a table in code (`a` → distribute, or collective on a plural `/ɡ/`; `parser.SCALE_SERIES`
    // → scale; `oe` → equative; `parser.KIND_SERIES` → kind; any other → ordinary): the predicate names it.
    {
      id: "shared.distribute",
      shape: "partner",
      slots: [{ letters: ["g"] }],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "a" } },
      at: ["afterListJoin"],
      predicate: "classifySharedRole",
      reads: {
        class: "link",
        classKey: "shared:distribute",
        classNote: "SHARED describes each member. A hook right after a noun list's join word (\"is SHARED, like an adjective there: it belongs to every item\") is read by its `hookJob` row into the list's `sharedDetails` with role `distribute`, not into the claim's details; the parser keeps it a clause unit and gives it no `SharedRecord`, so it has no `shared` link. A hosted `/ɡ/` + `/b/` and a verb join's shared `/d/`, `/b/` or `/h/`: a detail of each member (row 14) / a part of each verb's term. A hosted relation with no `bl-` word: each member to each other member",
      },
      solve: [
        {
          fn: "Translator.sharedDetails",
          table: {
            row: 27,
            title: "SHARED details after a join (R4c-5)",
            keys: "`shared:distribute` (link)",
            anchors: "`list-structure.md#a-word-for-the-whole-list`",
            program: "After a noun join of first-mention members, a hosting `/ɡ/` word (`gegunum blahelan`), a hook (`om blahelan`, its `hookJob` detail) or a likeness with its `bl-` model is a detail of each, `detail(nm(Id, P), dt(Key, Words, Hosted, w))`, as row 14's adjective; the claim stays row 11's per member. A question with the genitive on one member (`yel zogozel om blahelan vowurol.`) fits, since `match()` reads a clause-level genitive as a detail of the `/z/` noun. After a verb join on a plain claim, a SHARED `/h/` adverb or a `/d/` or `/b/` after it (the `verbShared` link) is in each verb's term: `holds(T[v]) :- on(Id).` per verb (`zazozon vowurol veruvol val hahunom.`)",
          },
        },
        {
          fn: "Translator.asOne",
          heads: [{ term: "T[a][b]", over: "orderedPair" }],
          table: {
            row: 28,
            title: "Likeness among the members (R4c-6)",
            keys: "`shared:distribute` with `overlay:likeness:g`",
            anchors: "`relations.md` (likeness)",
            program: "Named members with no verb and a SHARED likeness with no `bl-` word (`zazozon zalazun zal gewem.`): for each ordered pair A ≠ B the term of `A gewem blB.`, `holds(T[A][B]) :- on(Id).`; no member rule. The verbless case of row 76, which derives the same terms from a claim with a verb",
          },
        },
      ],
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "A word in that spot is called **SHARED**: it describes each member of the list, so you write it once for all of them." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After an `a` join it's a property, of each item or (with `-x`) of the list as one unit." },
      ],
      accept: [{ text: "zodozel zogozel zal gamahum.", teach: true }, { text: "zodozel zogozel zal garolem.", teach: true }],
      reject: [],
    },
    {
      id: "shared.scale",
      shape: "partner",
      slots: [{ letters: ["g", "h"] }],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.SCALE_SERIES" } },
      at: ["afterListJoin"],
      predicate: "classifySharedRole",
      reads: {
        class: "link",
        classKey: "shared:scale",
        classNote: "A shared scale word after the join; one item before `o`: the superlative, `most(S, A)`, or with an ordinal on `/w/` a place, `place(S, A, N)` (D22)",
      },
      solve: [
        {
          fn: "Translator.ranked",
          heads: [{ term: "most(S, A)", over: "one" }],
          table: {
            row: 23,
            title: "Superlative: one name before `zol` (R4c-1)",
            keys: "`shared:scale` (link)",
            anchors: "`comparatives.md#superlatives`",
            program: "`holds(most(S, A)) :- on(Id).`, data as row 17. A `/w/` degree goes to `Translation.notes`; a place on the scale is row 32. With a verb (`zalazun zol hahunom vowurol.`) the act holds too",
          },
        },
        {
          fn: "Translator.ranked",
          heads: [{ term: "place(S, A, N)", over: "one" }],
          table: {
            row: 32,
            title: "A place on a scale (D22)",
            keys: "`shared:scale` (link) with an ordinal on `/w/`",
            anchors: "`comparative-arity.md#place-on-a-scale`",
            program: "`holds(place(S, A, N)) :- on(Id).` (`zahelan zol wrogel gelazem.`), N the ordinal (`rk(3)`). One member holds one place per scale, and a place below the top denies the top: `clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.` and `holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).`, so *is Ahelan the biggest?* answers *no* and row 23 clashes with it. No `more(..)` against a named member, since the set it ranks in is unstated. With a verb, or under `zuol`, it stays left",
          },
        },
      ],
      status: "allowed",
      cite: [{ anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After `oe`, `o`, `uo` or `ao` it's the scale that the items are matched, ranked or sorted on." }, { anchor: "comparatives.md#superlatives-zol-one-name", quote: "*the most ADJ* / *the ADJ-est* = one name, then `zol`, then the adjective: that one ranks highest on the quality" }, { anchor: "comparatives.md#superlatives-zol-one-name", quote: "Count the names before `zol`: one = *the most*; two = *more than*" }],
      accept: [{ text: "zodozel zogozel zol garolem.", teach: true }, "zodozel zogozel zuol garolem.", "zodozel zogozel zaol garolem.", { text: "zazozon zol gamahum.", teach: true }],
      reject: [],
      differ: [["zodozel zogozel zal garolem.", "zodozel zogozel zol garolem."]],
    },
    {
      id: "shared.equative",
      shape: "partner",
      slots: [{ letters: ["g", "h"] }],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "oe" } },
      at: ["afterListJoin"],
      predicate: "classifySharedRole",
      reads: {
        class: "link",
        classKey: "shared:equative",
        classNote: "A tie, `tie(S, A, B, E)` per ordered pair; closed `-l` clashes with rank `o` on the same scale; with a verb each member's act holds (D17)",
      },
      status: "allowed",
      cite: { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "With the tie `zoel`, `zodozel zogozel zoel garolem.` is *the dog is as heavy as the cat*." },
      accept: [{ text: "zodozel zogozel zoel garolem.", teach: true }],
      reject: [],
    },
    {
      id: "shared.ordinary",
      shape: "partner",
      slots: [{ letters: ["g"] }],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES" } },
      at: ["afterListJoin"],
      predicate: "classifySharedRole",
      reads: { class: "link", classKey: "shared:ordinary" },
      status: "allowed",
      cite: { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "When an adjective or extra noun is meant for the whole list (*both challenging*, *Azozon's dog and cat*), write it immediately after the join word." },
      accept: ["zodozel zogozel zel garolem.", { text: "zodozel zogozel zal garolem.", teach: true }],
      reject: [],
    },

    // ---- the join series of rank-joins.md and set-joins.md: class and frame keys (the word rows are lists.ts's) ----
    {
      id: "joinSeries.ao",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "ao" }],
      reads: { class: "structure", classKey: "joinSeries:ao", classNote: "A list term, in order" },
      status: "allowed",
      cite: [
        { anchor: "rank-joins.md#route-ao", quote: "write the items in that order and close the list with **`ao`**. The first item is then where the sequence starts, not the winner." },
        { anchor: "rank-joins.md#route-ao", quote: "A route does not say which item is better. With a SHARED quality it sorts the list from low to high" },
      ],
      accept: [{ text: "zazozon zalazun zahelan zaol", teach: true }, { text: "zazozon zalazun zaom", teach: true }, { text: "zragel zrazal zaol", teach: true }, { text: "zazozon zaol", teach: true }, { text: "zaol", teach: true }, { text: "zazozon zalazun zahelan zaol gamahum.", teach: true }],
      reject: [],
      differ: [["zodozel zogozel zaol garolem.", "zodozel zogozel zol garolem."]],
    },
    {
      id: "joinSeries.uo",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "uo" }],
      reads: { class: "frame:binder", family: "binder", classKey: "joinSeries:uo", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "rank-joins.md#invert-u-stacks", quote: "**`uo`** reverses a ranking" },
        { anchor: "rank-joins.md#invert-u-stacks", quote: "With plain `o` the first name ranks highest, and with `uo` it ranks last" },
      ],
      accept: [{ text: "zazozon zalazun zahelan zuol", teach: true }, { text: "zazozon zalazun zuol gamahum.", teach: true }, "zazozon zuol gamahum.", "zazozon zuom"],
      reject: [],
      differ: [["zodozel zogozel zuol garolem.", "zodozel zogozel zol garolem."]],
    },
    {
      id: "joinSeries.ue",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "ue" }],
      reads: { class: "frame:polarity", family: "polarity", classKey: "joinSeries:ue", reach: "list" },
      solve: {
        fn: "Translator.body",
        rules: [{ head: "holds(neg(T[k]))", body: ["on(Id)"], kind: "holds" }],
        table: {
          row: 25,
          title: "`ue` (*anything but*) denies each listed item (R4c-3, D7)",
          keys: "`joinSeries:ue` (frame:polarity, list reach)",
          anchors: "`set-joins.md#set-joins-with-one-item-or-none`",
          program: "Row 2 with a verb: `holds(neg(T[item])) :- on(Id).` per listed item (`zalazun dobodel duel vagedal.`); the outside item that holds adds no rule, as open `aem`. Marks the frame used. With no verb, a fragment ([the edge](#the-edge))",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "rank-joins.md#invert-u-stacks", quote: "**`ue`** offers everything outside the list" },
        { anchor: "rank-joins.md#invert-u-stacks", quote: "`ua` and `ue` both set the listed items aside. `ua` then takes all the rest, and `ue` offers the rest as a free choice" },
        { anchor: "rank-joins.md#invert-u-stacks", quote: "As two-vowel joins, these three stacks don't take `-r` ([endings on a join](/joins#join-endings))." },
      ],
      accept: [{ text: "zedudal zogudal zuel", teach: true }, { text: "zedudal zogudal zuem", teach: true }],
      reject: [{ text: "zedudal zogudal zuer", rejection: "stackedJoinResume" }],
    },
    {
      id: "joinSeries.ae",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "ae" }],
      reads: { class: "structure", classKey: "joinSeries:ae", classNote: "A list term" },
      status: "allowed",
      cite: [
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "Closed `zael` says the item is enough, and open `zaem` says *at least* that item" },
        { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "When English would allow several listed items at once (*and/or*), stack `a` then `e` (**`ae`**)." },
      ],
      accept: [{ text: "zazozon vowurol veruvol vael.", teach: true }, { text: "zedudal zogudal zaem", teach: true }, { text: "zedudal zael", teach: true }, { text: "zedudal zaem", teach: true }],
      reject: [],
      differ: [["zazozon vowurol veruvol vael.", "zazozon vowurol veruvol vel."]],
    },
    {
      id: "joinSeries.oe",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "oe" }],
      reads: {
        class: "structure",
        classKey: "joinSeries:oe",
        classNote: "A list term; with a shared scale a tie, `tie(S, A, B, E)` per ordered pair; closed `-l` clashes with rank `o` on the same scale; with a verb each member's act holds (D17)",
      },
      solve: {
        fn: "Translator.ranked",
        heads: [
          { term: "tie(S, A, B, E)", over: "orderedPair" },
          { term: "ratio(S, A, B, V)", over: "one" },
        ],
        table: {
          row: 24,
          title: "Tie: `zoel` / `zoem` (R4c-2, D17)",
          keys: "`joinSeries:oe` + `shared:equative` (link)",
          anchors: "`comparatives.md#equatives`",
          program: "`holds(tie(S, A, B, E)) :- on(Id).` for each ordered pair A ≠ B, E `l` or `m`, so three or more are tied pairwise; no `isa(X, K)` for any member. The unpicked marker before `zoem` (`knowing.md#when-unsure`) gives the bare `zoem` tie, E `m`, which D21 `sameRank` matches against a `zoem` question as it does a bare `zoem`. Closed only: `clash(tie(S, A, B, l)) :- holds(tie(S, A, B, l)), holds(more(S, A, B)).` With a verb, each member's act holds (row 11) and the tie is on the `/h/` scale. A closed tie of two with a factor (`comparative-arity.md#factor`, R4c decision 4) is `ratio(S, A, B, V)`, no tie and no clash; `hrudol` (*half as*) is the same ratio the other way round. `ratio` answers a question only with the same scale and ending, and the same factor and order or the inverse factor with the members swapped (*half as big* the other way round): `match()` compares a list's SHARED words and its ending (D21) and lets a ratio fit its inverse",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "rank-joins.md#rank-joins", quote: "use a tie: a rank join with two vowels, `o` then `e` (**`zoel`**, or open **`zoem`**)" },
        { anchor: "rank-joins.md#rank-joins", quote: "In a tie, the order of the names doesn't matter." },
        { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "*A is as ADJ as B* = both names, then the tie `zoel` (a rank join with two vowels, `o` then `e`), then the shared adjective on `/ɡ/`" },
        { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "Ending = how close the match is: closed `-l` (`zoel`) = exact; open `-m` (`zoem`) = *about as … as*" },
      ],
      accept: [{ text: "zazozon zalazun zoel gamahum.", teach: true }, { text: "zazozon zalazun zoem gamahum.", teach: true }, { text: "zoel", teach: true }, "zazozon zoen"],
      reject: [],
      same: [["zazozon zalazun zoel gamahum.", "zalazun zazozon zoel gamahum."]],
      differ: [["zazozon zalazun zoel gamahum.", "zazozon zalazun zoem gamahum."]],
    },
  ],
  prose: {
    judged: ["list-structure.md", "rank-joins.md", "set-joins.md"],
    noise: [
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After whole clauses, adverbs or stance words nothing is SHARED, since no word follows one of them to describe it.", why: "It restates which shared words the join rows admit; no row field states the general rule." },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "With no items, it names the range that the join covers.", why: "It gives a reading; no form is ruled out." },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "With no items it names the range, so `zul gogozel` is *no cat*.", why: "It gives a reading; no form is ruled out." },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "On `ua` the items are the ones left out, so a kind after it still names the range: `zodozel zual godozel` is *every dog but this one*.", why: "It gives a reading; no form is ruled out." },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "- After nouns, an `/h/` is SHARED only as a scale: after a rank join (`o` / `uo`), the tie `oe`, or `ao` (sorted low to high).", why: "It restates the shared-scale rows, which admit a shared `/h/` after a noun list only after these joins." },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "- A `/ɡ/` that hosts a `/b/` is SHARED only for legal ownership (`gegunum`, above).", why: "Advice on meaning: the form is allowed after any join; it names when to use it." },
      { anchor: "list-structure.md#fence-nesting", quote: "Only the join word's place differs: between its clauses, not after them ([clause joins](/joins#clause-joins)).", why: "It points to clause joins; it states no rule of its own." },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "Plain *Ahelan's dog and cat* is `om` after the join, as above; use `gegunum` (*ownership*) only when you mean [legal ownership](/social-ties#genitive).", why: "advice on which word to choose for legal ownership; no form is ruled out" },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "**Compare with:** a [sake word](/sakes) on `/ɡ/` already says the noun is yours, with no owner word: `guwathal` is *my … serves competence*.", why: "a pointer to sake words; no form is ruled out" },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "In `zual godozel` (*every dog*), the SHARED `/ɡ/` is the kind.", why: "the reading of an example (`zual godozel`), whose kind is universals-domains.md's" },
      { anchor: "list-structure.md#respectively", quote: "Without `wubam`, an adjective right after a noun join is [SHARED](#a-word-for-the-whole-list): it describes every noun.", why: "a reading claim (SHARED without `wubam`); no form is ruled out" },
      { anchor: "list-structure.md#respectively", quote: "You can tell from the closing join: with `gal` ending the row, every `/ɡ/` in it belongs to the list and so to the subjects.", why: "a reading claim inside a respectively list; no form is ruled out" },
      { anchor: "list-structure.md#fence-nesting", quote: "By the [grouping rule](/joins#right-close), each join sits after only the stretch it closes, so the order of the joins shows which items group together.", why: "how a nested fence reads; no form is ruled out" },
      { anchor: "list-structure.md#intermediate-english-to-ageben", quote: "(only the lollipop is hers)", why: "a practice answer's gloss" },
      { anchor: "list-structure.md#intermediate-pick-one", quote: "(only the doughnut is hers) `zahelan degodel dededel om blahelar dal vozedal.` or `zahelan degodel dededel dal om blahelar vozedal.`", why: "a practice answer's gloss" },
      { anchor: "list-structure.md#intermediate-what-changes", quote: "Each join closes only its own stretch.", why: "a recap of how a nested fence reads; no form is ruled out" },
      { anchor: "rank-joins.md#invert-u-stacks", quote: "SHARED is a word right after the join word: *every cat* is `zual gogozel`.", why: "defines SHARED and glosses an example; no form is ruled out" },
      { anchor: "rank-joins.md#invert-u-stacks", quote: "It doesn't mean *optional*, which is the reading of plain `…em` only.", why: "the reading of an ending; no form is ruled out" },
      { anchor: "rank-joins.md#invert-u-stacks", quote: "It only denies the items:", why: "the reading of plain `u`; no form is ruled out" },
      { anchor: "rank-joins.md#route-ao", quote: "The join alone is a route with no items.", why: "the reading of a standalone route; no form is ruled out" },
      { anchor: "rank-joins.md#route-ao", quote: "`zaol` is then *in no particular order* or *any order*, and `zaom` is *not sure where to start*.", why: "the reading of a standalone route; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "So one join word can say *only X matters*, *X last*, or *it's a draw*.", why: "a summary of readings; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "Rank `o` has the same pair, which you know from Beginner: `zazozon zol` is *only Azozon matters*, and `zazozon zom` is *mainly Azozon*.", why: "the readings of single-item rank joins; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "Standalone `o` says nothing is on top (no favorite; with a SHARED scale, *there is no biggest*).", why: "the reading of a standalone rank join; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "Standalone `uo` says nothing is at the bottom (no least, no veto).", why: "the reading of a standalone rank join; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "Closed `-l` states it as a fact about the set; open `-m` says only that you know of none.", why: "the reading of a standalone rank join; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "A tie with no items is `zoel`, *it's a draw*, with open `zoem` for *probably a tie* and `zoen` as the fixed phrase.", why: "the reading of a standalone rank join; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "A route with no items is `zaol`, *in no particular order*, or `zaom`, *not sure where to start*.", why: "the reading of a standalone rank join; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "`zuom` is *no objection*: you aren't naming a veto.", why: "the reading of a standalone rank join; no form is ruled out" },
      { anchor: "rank-joins.md#rank-single-standalone", quote: "`zon` is *no favorite* as a fixed phrase, and `zor` is *whatever's most important*.", why: "the reading of a standalone rank join; no form is ruled out" },
      { anchor: "rank-joins.md#intermediate-pick-one", quote: "The invert **`ue`** offers a free choice outside the list; plain **`u`** only says *not beer*.", why: "a practice answer's reading" },
      { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "Clause `/x/` joins have standalone and stand-in readings but no single-item one ([clause joins](/joins#clause-joins)).", why: "points to the single-item clause join rule (`clauseSingleItem`, D-39), anchored on joins.md" },
      { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "On plain `e` it's *(optional)*, as in Beginner, so `zedudal zem` is *tea (optional)* next to `zedudal zel`, *the only option is tea*.", why: "the reading of plain `e` on `-m`; no form is ruled out" },
      { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "`zal` is *nothing* and `zual` is *everything*; `zel` is *no options* and `zuel` is *anything goes*.", why: "a memory aid for readings; no form is ruled out" },
      { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "Open `-m` adds *as far as I know* in every group but `ue`, where `zuem` is *anything offered*.", why: "the reading of a standalone set join; no form is ruled out" },
      { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "`zul` alone is *no*.", why: "the reading of a standalone set join; no form is ruled out" },
      { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "`zun` is *No* as a fixed phrase, and `zuan` is *everyone* or *everything* as a fixed phrase.", why: "the reading of the `-n` set joins; no form is ruled out" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
