// The rows of list-structure.md, rank-joins.md and set-joins.md (JN3): what the engines do today.
//
// Five groups. The respectively rows: the `wubam` word, its slot before a `/v/` or `/ɡ/` join, and the three rules
// that hold it there (`joinDetail`, `unpickedJoin`, `respectivePartner`), none run by position yet (`listLast` has no
// site). The item hook rows: a hook + `/b/` on the item right before the join. The SHARED rows: what a word right after
// a join reads as, by the join's series (`classifySharedRole`, resolve.ts, a table in code). The join series rows: the
// class or frame key of `ao`, `ae`, `oe`, `uo` and `ue`; the `join.<series>` word rows are the set row of lists.ts. The
// named list row: a list on `-n` is one name over its items (`listTerm`, read-terms.ts); it has no construction id.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/structure.ts",
  constructions: [
    // ---- respectively (`wubam`) ----
    {
      id: "overlay.respectively.nextDescriber",
      shape: "word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.pairing", root: "respectively" }],
      reads: { class: "link", classKey: "overlay:pairing:nextDescriber", classNote: "*Respectively*: pairs two lists' members by position" },
      solve: {
        fn: "Translator.verbJoin",
        heads: [{ term: "T[v]", over: "verb", body: ["member(ls(Id, P), X, k)"] }],
        table: {
          row: 44,
          title: "*Respectively* pairs a verb list with the subject list (R4d-10)",
          keys: "`overlay:pairing:nextDescriber` (link) on a verb list",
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
      agentText: [
        { anchor: "list-structure.md#respectively", says: "two `a`{data-form=parser.JOIN_SERIES.and} lists in one clause don't say who goes with what (`zazozon zalazun zal dogozel dodozel dal vayebel.` could mean each saw both animals).", name: "two-lists-in" },
        { anchor: "list-structure.md#respectively", says: "`wubam` on both lists means the same (`zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.`).", name: "on-both-lists" },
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
      id: "sentence.verbJoinClose.W",
      idKey: "wordFamily:joinMarker",
      shape: "placement",
      summary: "respectively /w/ before a verb join word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.pairing" }],
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { roles: ["verb"] }, min: 1 },
          { name: "pairing", slot: { roles: ["nextDescriber"], set: "overlay.pairing" }, min: 1, max: 1 },
          { name: "join", slot: { roles: ["verb"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      at: ["listLast"],
      status: "allowed",
      cite: [{ anchor: "list-structure.md#respectively", quote: "A list of adjectives or verbs pairs with the subject list the same way: put `wubam` before the join word that closes it." }],
      agentText: [
        { anchor: "list-structure.md#respectively", says: "The lists can differ in role: adjectives (`zazozon zalazun zal gelazem gamezem wubam gal.`) or verbs (`zazozon zalazun zal vowurol veruvol wubam val.`) pair with the subject list." },
      ],
      accept: [{ text: "zazozon zalazun zal vowurol veruvol wubam val.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.adjectiveJoinClose.W",
      idKey: "wordFamily:joinMarker",
      shape: "placement",
      summary: "respectively /w/ before an adjective join word",
      slots: [{ roles: ["nextDescriber"], set: "overlay.pairing" }],
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { roles: ["adjective"] }, min: 1 },
          { name: "pairing", slot: { roles: ["nextDescriber"], set: "overlay.pairing" }, min: 1, max: 1 },
          { name: "join", slot: { roles: ["adjective"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      at: ["listLast"],
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#respectively", quote: "A list of adjectives or verbs pairs with the subject list the same way: put `wubam` before the join word that closes it." },
        { anchor: "list-structure.md#respectively", quote: "with a list of adjectives `wubam` goes on the adjective list, not on the subject list" },
      ],
      agentText: [
        { anchor: "list-structure.md#respectively", says: "Without `wubam`, a `/ɡ/` right after a noun join is SHARED; with `wubam` + `gal` the adjectives are a list of their own.", name: "without-right-after" },
        { anchor: "list-structure.md#respectively", says: "Inside such a list a plain `/ɡ/` after an item's hosted `/b/` = the next item (`zazozon zalazun zal gewem blagayul guzemel wubam gal.` = Azozon is like the guard, Alazun is sleepy); with no closing `gal` the row is not a list (`zazozon zalazun zal gewem blagayul guzemel.` = both are like the sleepy guard).", name: "inside-such-list" },
      ],
      accept: [{ text: "zazozon zalazun zal gelazem gamezem wubam gal.", teach: true }, { text: "zazozon zalazun zal gewem blagayul guzemel wubam gal.", teach: true }],
      reject: [],
      differ: [["zazozon zalazun zal gewem blagayul guzemel wubam gal.", "zazozon zalazun zal gewem blagayul guzemel."], ["zazozon zalazun zal gelazem gamezem wubam gal.", "zazozon zalazun zal gelazem gamezem gal."]],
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
      slots: [{ roles: ["nextDescriber"], set: "overlay.pairing" }],
      partner: { side: "after", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "and", endings: ["concrete", "abstract"] } },
      at: ["listLast"],
      predicate: "enforceRespectively",
      status: "allowed",
      message: "the only /w/ before a join word is respectively (`wubam`), and it goes only there, on a closed (-l) or open (-m) and-list; the one other is the unpicked marker `wohevem`, on the tie `zoem` or a hooked join on -m",
      cite: [
        { anchor: "list-structure.md#respectively", quote: "right before the `a` join word (`-l` or `-m`) of one of the two lists" },
        { anchor: "list-structure.md#respectively", quote: "`wubam` goes nowhere else, and no other `/w/` word goes before a join word except the unpicked marker `wohevem`, on the tie `zoem` or a hooked join on `-m`" },
        { anchor: "list-structure.md#respectively", quote: "Before a choice join such as `del`, `wubam` is an error." },
        { anchor: "join-limits.md#allowed-joins-by-pos", quote: "A `/w/` word goes in the [`/w/` slot](/list-structure#respectively) of another letter's join, right before the join word." },
      ],
      agentText: [
        { anchor: "list-structure.md#respectively", says: "*Respectively* = `wubam` right before the `a`{data-form=parser.JOIN_SERIES.and} join word (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) of either list: the lists pair by position (`zazozon zalazun zal dogozel dodozel wubam dal vayebel.` = `zazozon zalazun wubam zal dogozel dodozel dal vayebel.` = Azozon saw the cat, Alazun the dog; swap the two objects and the pairs swap).", name: "respectively-right-before" },
        { anchor: "list-structure.md#respectively", says: "The one `/w/` slot of a join = right before its join word, setting how it pairs or resolves; two words fill it, each with its host's limits: `wubam` (an `a`{data-form=parser.JOIN_SERIES.and} join on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) and the unpicked `wohevem` (the tie `zoem`, or a hooked join on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}); no other `/w/` word goes there.", name: "one-slot-of" },
        { anchor: "join-limits.md#allowed-joins-by-pos", says: "`/w/` has no join; its words fill another letter's `/w/` slot right before the join word (list-structure#respectively)." },
      ],
      noTeaching: {
        "join-limits.md#allowed-joins-by-pos": "The section names the `/w/` slot only to send a `/w/` word to it; list-structure.md#respectively shows `wubam` before a join word.",
      },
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
      slots: [{ roles: ["nextDescriber"], set: "overlay.unpicked" }],
      partner: { side: "after", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "equalRank" } },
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
      slots: [{ roles: ["nextDescriber"], set: "overlay.pairing" }],
      count: { slot: { set: "parser.JOIN_SERIES", root: "and" }, min: 2, scope: "unitList" },
      at: ["listLast"],
      predicate: "enforceRespectively",
      status: "allowed",
      message: "a respectively list pairs with another and-list of the same length in its clause",
      cite: [
        { anchor: "list-structure.md#respectively", quote: "the two lists must have the same number of items" },
        { anchor: "list-structure.md#respectively", quote: "another `a` list in the same clause with the same number of items" },
      ],
      agentText: [
        { anchor: "list-structure.md#respectively", says: "With a list of adjectives, `wubam` goes on the adjective list.", name: "with-list-of" },
        { anchor: "list-structure.md#respectively", says: "Partner = another `a`{data-form=parser.JOIN_SERIES.and} list in the same clause with the same number of items.", name: "partner-another-list" },
      ],
      accept: [{ text: "zazozon zalazun zahelan zal dogozel dodozel debezel wubam dal vayebel.", teach: true }],
      reject: ["zazozon zalazun zahelan zal dogozel dodozel wubam dal vayebel.", "zazozon zalazun wubam zal vowurol.", "zazozon zalazun wubam zal gelazem gamezem gal."],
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
          { name: "items", slot: { roles: ["subject", "object", "extraNoun"] }, min: 1 },
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
          { name: "landmark", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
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
      agentText: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", says: "Hook + `/b/`: right after the item just before the join = that item only (`zodozel zogozel om blahelan zal vowurol.` = the dog and Ahelan's cat); right after the join = SHARED, every item (`zodozel zogozel zal om blahelan vowurol.` = Ahelan's dog and cat); after an earlier item = not a sentence (its `/b/` would end the list), so an item with its own hook goes last; if it can't (a ranked list), close it with its own `zal` first (`zodozel om blahelan zal zogozel zol garolem.` = Ahelan's dog is heavier than the cat)." },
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
      slots: [{ roles: ["extraNoun"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
          { name: "landmark", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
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
      slots: [{ roles: ["adjective"] }],
      sharedAfter: { series: "parser.JOIN_SERIES", root: "and" },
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
            keys: "`shared:distribute` with `overlay:likeness:adjective`, or with a kin number (`lexReading:number` with a generation)",
            anchors: "`relations.md` (likeness), `generations.md#kin-generations`",
            program: "Named members with no verb and a SHARED likeness or kin number with no `bl-` word (`zazozon zalazun zal gewem.`, `zazozon zalazun zal growamol.`): for each ordered pair A ≠ B the term of `A gewem blB.` (`A growamol blB.`), `holds(T[A][B]) :- on(Id).`; no member rule. The verbless case of row 76, which derives the same terms from a claim with a verb",
          },
        },
      ],
      status: "allowed",
      cite: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "A word in that spot is called **SHARED**: it describes each member of the list, so you write it once for all of them." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After an `a` join it's a property, of each item or (with `-x`) of the list as one unit." },
      ],
      agentText: [
        { anchor: "list-structure.md#a-word-for-the-whole-list", says: "SHARED = a word right after a join word; it describes each member of the list, written once (`zodozel zogozel zal gamahum` = a challenging dog and a challenging cat).", name: "shared-word-right" },
        { anchor: "list-structure.md#a-word-for-the-whole-list", says: "A `/ɡ/` that hosts a `/b/` right after the join is SHARED too (`zodozel zogozel zam gegunum blazozon.` = the dog and cat Azozon owns), but only for legal ownership, since plain *X's A and B* is `om` after the join; a plain `/ɡ/` after that pair describes its `/b/`.", name: "that-hosts-right" },
        { anchor: "list-structure.md#a-word-for-the-whole-list", says: "Two SHARED rules: (1) what can be SHARED = any word that could go with one item, written once after the join (after nouns a `/ɡ/` or hook + `/b/`; after verbs a `/d/` object, recipient `/b/` or `/h/` adverb; after clauses, adverbs or stance words nothing); (2) what it says = with items it describes them or gives their comparison scale, with none it names the join's range.", name: "two-shared-rules" },
      ],
      accept: [{ text: "zodozel zogozel zal gamahum.", teach: true }, { text: "zodozel zogozel zal garolem.", teach: true }, { text: "zodozel zogozel zam gegunum blazozon.", teach: true }, { text: "zodozel zogozel zam gegunum blazozon guzemel", teach: true }],
      reject: [],
    },
    {
      id: "shared.scale",
      shape: "partner",
      slots: [{ roles: ["adjective", "adverb"] }],
      sharedAfter: { series: "parser.SCALE_SERIES" },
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
      cite: [{ anchor: "list-structure.md#a-word-for-the-whole-list", quote: "After `oe`, `o`, `uo` or `ao` it's the scale that the items are matched, ranked or sorted on." }, { anchor: "comparatives.md#superlatives-zol-one-name", quote: "With an adjective after the join, the sentence says who ranks highest on that quality:" }, { anchor: "rank-joins.md#rank-single-standalone", quote: "A SHARED scale right after the join makes a rank of one a superlative, and a last place of one *least*:" }, { anchor: "rank-joins.md#rank-joins", quote: "*more / most* and *less / least* use `o` / `uo` plus the same shared adjective ([comparatives](/comparatives))." }, { anchor: "comparative-arity.md#full-comparative-arity", quote: "The pattern is the names, then a rank join, then the shared adjective that names the scale." }, { anchor: "comparative-arity.md#amount-scale", quote: "Another digitless number after a rank join names the scale of its own kind: `grol` (*some rank*) ranks by placing, `grul` (*some negative amount*) by a negative amount, and `grel` (*some code*) by code." }],
      agentText: [
        { anchor: "comparatives.md#superlatives-zol-one-name", says: "*the most ADJ* / *the ADJ-est* = one name, then `zol`, then the adjective: that one ranks highest on the quality, in the group you have in mind (`zazozon zol gamahum.` = Azozon is the most challenging).", name: "most-adj-adj" },
        { anchor: "comparatives.md#superlatives-zol-one-name", says: "Count the names before `zol`: one = *the most*; two = *more than* (`zazozon zalazun zol gamahum.`).", name: "count-names-before" },
        { anchor: "comparative-arity.md#full-comparative-arity", says: "pattern = names, rank join, shared adjective naming the scale.", name: "pattern-names-rank" },
        { anchor: "comparative-arity.md#full-comparative-arity", says: "Count the names before the join: 2+ = comparative, earlier above later under `zol`, later above earlier under `zuol`; 1 = superlative (`zazozon zuol gamahum.` = the least challenging); 0 = empty superlative (`zol gamahum.` = there is no most challenging; `zuol gamahum.` = no least).", name: "count-names-before" },
        { anchor: "comparative-arity.md#amount-scale", says: "Another digitless number names the scale of its own kind: `grol` by placing (`zazozon zalazun zoel grol vavurol.` = tied for place), `grul` by a negative amount, `grel` by code." },
        { anchor: "list-structure.md#a-word-for-the-whole-list", says: "SHARED `/ɡ/` by join: `a`{data-form=parser.JOIN_SERIES.and} = property of each item (*both ADJ*), with `-x`{data-form=form.pluralMark.plural} collective (`zodozel zogozel zal garolemx.`); `oe`{data-form=parser.JOIN_SERIES.equalRank}, `o`{data-form=parser.JOIN_SERIES.rankMore} / `uo`{data-form=parser.JOIN_SERIES.rankLess}, `ao`{data-form=parser.JOIN_SERIES.inOrder} = the scale (`zodozel zogozel zol garolem.` = the dog is heavier than the cat); `ua`{data-form=parser.JOIN_SERIES.everythingBut} / `ue`{data-form=parser.JOIN_SERIES.anythingBut} = a kind (`zual godozel` every dog, `zul gogozel` no cat; with `ua`{data-form=parser.JOIN_SERIES.everythingBut} the items are the ones left out, so `zodozel zual godozel` = every dog but this one).", name: "shared-by-join" },
        { anchor: "list-structure.md#a-word-for-the-whole-list", says: "Three named exceptions: an `/h/` after nouns is SHARED only as a scale (after `o`{data-form=parser.JOIN_SERIES.rankMore} / `uo`{data-form=parser.JOIN_SERIES.rankLess}, `oe`{data-form=parser.JOIN_SERIES.equalRank}, `ao`{data-form=parser.JOIN_SERIES.inOrder}); a `/ɡ/` + `/b/` is SHARED only for legal ownership; nothing is SHARED after an adjective row (the next `/ɡ/` = the next item).", name: "three-named-exceptions" },
        { anchor: "rank-joins.md#rank-joins", says: "Near miss: plain rank `zol` in the same place ranks the first name higher (`zazozon zalazun zol gamahum.` = more challenging than).", name: "near-miss-plain" },
        { anchor: "rank-joins.md#rank-joins", says: "*More* / *most* and *less* / *least* = `o`{data-form=parser.JOIN_SERIES.rankMore} / `uo`{data-form=parser.JOIN_SERIES.rankLess} + the same shared adjective (comparatives).", name: "more-most-and" },
        { anchor: "rank-joins.md#rank-single-standalone", says: "One item: `zazozon zol` = *only Azozon matters*, `zazozon zom` = *mainly Azozon*; `zazozon zuol` = *Azozon last*, `zazozon zuom` = *mainly leave Azozon for last*; `zazozon zoel` / `zazozon zoem` = equal priority to Azozon, closed / soft; `zazozon zaol` = *start with Azozon*; `zazozon zon` = *Azozon first* (fixed phrase) / *Azozon, as usual*; `zedudal zor` = *preferably some tea*. + SHARED scale: `zol` → superlative, `zuol` → *least* (`zazozon zuol gamahum.`)." },
        { anchor: "comparative-arity.md#full-comparative-arity", says: "No shared adjective → an ordinary rank join (*A matters more than B*).", name: "no-shared-adjective" },
        { anchor: "comparative-arity.md#manner-scale", says: "Near misses: `/ɡ/` after the join with no verb = a quality of the people (`zalazun zazozon zol gahunom.` = Alazun is more intense than Azozon); `hahunom` after the verb = an ordinary *how*, ranks nothing.", name: "near-misses-after" },
      ],
      accept: ["zol gamahum.", "zuol gamahum.", "zazozon zalazun zol grol vavurol.", { text: "zodozel zogozel zol garolem.", teach: true }, "zodozel zogozel zuol garolem.", "zodozel zogozel zaol garolem.", { text: "zazozon zol gamahum.", teach: true }, "zazozon zalazun zol hahunom vowurol.", { text: "zazozon zalazun zol gamahum.", teach: true }, { text: "zazozon zuol gamahum.", teach: true }],
      reject: [],
      differ: [["zodozel zogozel zal garolem.", "zodozel zogozel zol garolem."], ["zazozon zalazun zol gamahum.", "zalazun zazozon zol gamahum."]],
    },
    {
      id: "shared.equative",
      shape: "partner",
      slots: [{ roles: ["adjective", "adverb"] }],
      sharedAfter: { series: "parser.JOIN_SERIES", root: "equalRank" },
      predicate: "classifySharedRole",
      reads: {
        class: "link",
        classKey: "shared:equative",
        classNote: "A tie, `tie(S, A, B, E)` per ordered pair; closed `-l` clashes with rank `o` on the same scale; with a verb each member's act holds (D17)",
      },
      status: "allowed",
      cite: [{ anchor: "list-structure.md#a-word-for-the-whole-list", quote: "With the tie `zoel`, `zodozel zogozel zoel garolem.` is *the dog is as heavy as the cat*." }, { anchor: "rank-joins.md#rank-joins", quote: "Write the names, then the tie, then the adjective right after it, so the adjective grades the whole list." }],
      agentText: [
        { anchor: "rank-joins.md#rank-joins", says: "*A is as ADJ as B* = the names, the tie, then the adjective right after it (`zazozon zalazun zoel gamahum.`); the adjective grades the whole list." },
      ],
      accept: [{ text: "zodozel zogozel zoel garolem.", teach: true }, { text: "zazozon zalazun zoel gamahum.", teach: true }],
      reject: [],
    },
    {
      id: "shared.ordinary",
      shape: "partner",
      slots: [{ roles: ["adjective"] }],
      sharedAfter: { series: "parser.JOIN_SERIES" },
      predicate: "classifySharedRole",
      reads: { class: "link", classKey: "shared:ordinary" },
      status: "allowed",
      cite: { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "When an adjective or extra noun is meant for the whole list (*both challenging*, *Azozon's dog and cat*), write it immediately after the join word." },
      accept: ["zodozel zogozel zel garolem.", { text: "zodozel zogozel zal garolem.", teach: true }],
      reject: [],
    },

    // ---- the join series of rank-joins.md and set-joins.md: class and frame keys (the word rows are lists.ts's) ----
    {
      id: "joinSeries.inOrder",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "inOrder" }],
      reads: { class: "structure", classKey: "joinSeries:inOrder", classNote: "A list term, in order" },
      status: "allowed",
      cite: [
        { anchor: "rank-joins.md#route-ao", quote: "write the items in that order and close the list with **`ao`**. The first item is then where the sequence starts, not the winner." },
        { anchor: "rank-joins.md#route-ao", quote: "A route does not say which item is better. With a SHARED quality it sorts the list from low to high" },
      ],
      agentText: [
        { anchor: "rank-joins.md#route-ao", says: "*A, then B* (an itinerary, a turn order, *from 3 to 5*) = the items in that order, closed with `ao`{data-form=parser.JOIN_SERIES.inOrder} (`zazozon zalazun zahelan zaol`).", name: "then-b-itinerary" },
        { anchor: "rank-joins.md#route-ao", says: "First item = where the sequence starts, not the winner; rank `o`{data-form=parser.JOIN_SERIES.rankMore} would put the first item at the top (`zazozon zalazun zahelan zol` = Azozon before Alazun before Ahelan).", name: "first-item-where" },
        { anchor: "rank-joins.md#route-ao", says: "Open `zaom` = *roughly A, then B* (`zazozon zalazun zaom`); unsure whether the order is exact → `zaom`.", name: "open-roughly-then" },
        { anchor: "rank-joins.md#route-ao", says: "A route does not say which item is better; with a SHARED quality it sorts the list from low to high (`zazozon zalazun zahelan zaol gamahum.`).", name: "route-does-not" },
        { anchor: "rank-joins.md#route-ao", says: "Two numbers in a route = two values in order (`zragel zrazal zaol` = 3, then 5).", name: "two-numbers-in" },
      ],
      accept: [{ text: "zazozon zalazun zahelan zaol", teach: true }, { text: "zazozon zalazun zaom", teach: true }, { text: "zragel zrazal zaol", teach: true }, { text: "zazozon zaol", teach: true }, { text: "zaol", teach: true }, { text: "zazozon zalazun zahelan zaol gamahum.", teach: true }],
      reject: [],
      differ: [["zodozel zogozel zaol garolem.", "zodozel zogozel zol garolem."], ["zazozon zalazun zaol", "zazozon zalazun zaom"]],
      reader: { says: [
        { anchor: "rank-joins.md#route-ao", says: "One item: `zazozon zaol` = *start with Azozon* / *from Azozon on*; `zazozon zaom` = *maybe start with Azozon*.", name: "one-item-start" },
        { anchor: "rank-joins.md#route-ao", says: "Standalone: `zaol` = *in no particular order* / *any order*; `zaom` = *not sure where to start*.", name: "standalone-in-no" },
      ] },
    },
    {
      id: "joinSeries.rankLess",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "rankLess" }],
      reads: { class: "frame:binder", family: "binder", classKey: "joinSeries:rankLess", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "rank-joins.md#invert-u-stacks", quote: "**`uo`** reverses a ranking" },
        { anchor: "rank-joins.md#invert-u-stacks", quote: "With plain `o` the first name ranks highest, and with `uo` it ranks last" },
        { anchor: "rank-joins.md#rank-single-standalone", quote: "The vowels are `o` for rank, `oe` for a tie, `ao` for a route, and `uo` for last place." },
        { anchor: "comparative-arity.md#full-comparative-arity", quote: "reverse rank **`uo`** puts the first name below the second." },
      ],
      agentText: [
        { anchor: "comparative-arity.md#full-comparative-arity", says: "Join: `zol` first name higher (`zazozon zalazun zol gamahum.` = Azozon is more challenging than Alazun); reverse rank `uo`{data-form=parser.JOIN_SERIES.rankLess}, `zuol` first name lower (`zazozon zalazun zuol gamahum.` = less challenging than)." },
        { anchor: "rank-joins.md#invert-u-stacks", says: "a leading `u`{data-form=parser.JOIN_SERIES.not} inverts the vowel after it.", name: "leading-inverts-vowel" },
        { anchor: "rank-joins.md#invert-u-stacks", says: "`zuol` + a SHARED adjective = *less … than* (`zazozon zalazun zuol gamahum.` = Azozon is less challenging than Alazun).", name: "shared-adjective-less" },
        { anchor: "rank-joins.md#rank-single-standalone", says: "Vowels: `o`{data-form=parser.JOIN_SERIES.rankMore} rank, `oe`{data-form=parser.JOIN_SERIES.equalRank} tie, `ao`{data-form=parser.JOIN_SERIES.inOrder} route, `uo`{data-form=parser.JOIN_SERIES.rankLess} last place." },
      ],
      accept: [{ text: "zazozon zalazun zahelan zuol", teach: true }, { text: "zazozon zalazun zuol gamahum.", teach: true }, { text: "zazozon zuol gamahum.", teach: true }, { text: "zazozon zuom", teach: true }, "zohahal gaen blazozon buol."],
      reject: [],
      differ: [["zodozel zogozel zuol garolem.", "zodozel zogozel zol garolem."]],
      choose: [
        { anchor: "comparative-arity.md#full-comparative-arity", name: "not-as-adj", picks: [{ form: "`zuol` (`zalazun zazozon zuol gamahum.`)", when: "*not as ADJ as*" }, { form: "the `zol` comparison + `zul` (`zalazun zazozon zol gamahum zul.`)", when: "*no more ADJ than* (below or tied)" }, { form: "`zoel`", when: "a firm tie" }] },
      ],
    },
    {
      id: "joinSeries.anythingBut",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "anythingBut" }],
      reads: { class: "frame:polarity", family: "polarity", classKey: "joinSeries:anythingBut", reach: "list" },
      solve: {
        fn: "Translator.body",
        rules: [{ head: "holds(neg(T[k]))", body: ["on(Id)"], kind: "holds" }],
        table: {
          row: 25,
          title: "`ue` (*anything but*) denies each listed item (R4c-3, D7)",
          keys: "`joinSeries:anythingBut` (frame:polarity, list reach)",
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
      agentText: [
        { anchor: "rank-joins.md#invert-u-stacks", says: "`ua`{data-form=parser.JOIN_SERIES.everythingBut} (invert add) = *everything but* the listed (`zedudal zogudal zual`); `ue`{data-form=parser.JOIN_SERIES.anythingBut} (invert menu) = *anything but* the listed, a free choice outside the list (`zedudal zogudal zuel`); `uo`{data-form=parser.JOIN_SERIES.rankLess} (invert rank) = the ranking reversed, *A after B after C*, last first (`zazozon zalazun zahelan zuol`; with `zol` the first name ranks highest).", name: "invert-add-everything" },
        { anchor: "rank-joins.md#invert-u-stacks", says: "Endings: *optional* = plain `…em` only; on `ue`{data-form=parser.JOIN_SERIES.anythingBut}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open (`zedudal zogudal zuem`).", name: "endings-optional-plain" },
        { anchor: "rank-joins.md#invert-u-stacks", says: "As two-vowel joins, the stacks take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (joins#join-endings).", name: "as-two-vowel" },
      ],
      accept: [{ text: "zedudal zogudal zuel", teach: true }, { text: "zedudal zogudal zuem", teach: true }],
      reject: [{ text: "zedudal zogudal zuer", rejection: "stackedJoinResume" }],
      differ: [["zedudal zogudal zuel", "zedudal zogudal zuem"]],
    },
    {
      id: "joinSeries.andOr",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "andOr" }],
      reads: { class: "structure", classKey: "joinSeries:andOr", classNote: "A list term" },
      status: "allowed",
      cite: [
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "Closed `zael` says the item is enough, and open `zaem` says *at least* that item" },
        { anchor: "set-joins.md#and-or-and-denying-a-whole-list", quote: "When English would allow several listed items at once (*and/or*), stack `a` then `e` (**`ae`**)." },
      ],
      agentText: [
        { anchor: "set-joins.md#and-or-and-denying-a-whole-list", says: "*and/or* (several listed items at once) = stack `a`{data-form=parser.JOIN_SERIES.and} then `e`{data-form=parser.JOIN_SERIES.orExactlyOne}: `ae`{data-form=parser.JOIN_SERIES.andOr} (`zazozon vowurol veruvol vael.`): at least one is true, without saying how many.", name: "and-or-several" },
        { anchor: "set-joins.md#and-or-and-denying-a-whole-list", says: "On `ae`{data-form=parser.JOIN_SERIES.andOr}, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open, as on an and-list: `zedudal zogudal zaem` = *tea and/or coffee (and possibly more)*; at least one of the listed items still holds.", name: "on-open-leaves" },
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", says: "Six vowel groups: `a`{data-form=parser.JOIN_SERIES.and} add, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} menu, `ua`{data-form=parser.JOIN_SERIES.everythingBut} invert-add, `ue`{data-form=parser.JOIN_SERIES.anythingBut} invert-menu, `ae`{data-form=parser.JOIN_SERIES.andOr} inclusive, `u`{data-form=parser.JOIN_SERIES.not} deny; endings: the four of joins#join-endings (link, not restated), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} here a fixed phrase (named on `zan`)." },
      ],
      accept: [{ text: "zazozon vowurol veruvol vael.", teach: true }, { text: "zedudal zogudal zaem", teach: true }, { text: "zedudal zael", teach: true }, { text: "zedudal zaem", teach: true }],
      reject: [],
      differ: [["zazozon vowurol veruvol vael.", "zazozon vowurol veruvol vel."], ["zazozon vowurol veruvol vael.", "zazozon vowurol veruvol vaem."]],
    },
    {
      id: "joinSeries.equalRank",
      shape: "word",
      slots: [{ set: "parser.JOIN_SERIES", root: "equalRank" }],
      reads: {
        class: "structure",
        classKey: "joinSeries:equalRank",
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
          keys: "`joinSeries:equalRank` + `shared:equative` (link)",
          anchors: "`comparatives.md#equatives`",
          program: "`holds(tie(S, A, B, E)) :- on(Id).` for each ordered pair A ≠ B, E `l` or `m`, so three or more are tied pairwise; no `isa(X, K)` for any member. The unpicked marker before `zoem` (`knowing.md#when-unsure`) gives the bare `zoem` tie, E `m`, which D21 `sameRank` matches against a `zoem` question as it does a bare `zoem`. Closed only: `clash(tie(S, A, B, l)) :- holds(tie(S, A, B, l)), holds(more(S, A, B)).` With a verb, each member's act holds (row 11) and the tie is on the `/h/` scale. A closed tie of two with a factor (`comparative-arity.md#factor`, R4c decision 4) is `ratio(S, A, B, V)`, no tie and no clash; `hrudol` (*half as*) is the same ratio the other way round. `ratio` answers a question only with the same scale and ending, and the same factor and order or the inverse factor with the members swapped (*half as big* the other way round): `match()` compares a list's SHARED words and its ending (D21) and lets a ratio fit its inverse",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "rank-joins.md#rank-joins", quote: "use a tie: a rank join with two vowels, `o` then `e` (**`zoel`**, or open **`zoem`**)" },
        { anchor: "rank-joins.md#rank-joins", quote: "In a tie, the order of the names doesn't matter." },
        { anchor: "comparatives.md#equatives-oe-shared-scale", quote: "Write both names, then the tie **`zoel`**, then the shared adjective (`/ɡ/`)." },
      ],
      agentText: [
        { anchor: "comparatives.md#equatives-oe-shared-scale", says: "*A is as ADJ as B* = both names, then the tie `zoel` (a rank join with two vowels, `o`{data-form=parser.JOIN_SERIES.rankMore} then `e`{data-form=parser.JOIN_SERIES.orExactlyOne}), then the shared adjective on `/ɡ/`: the two have the quality to the same degree (`zazozon zalazun zoel gamahum.`).", name: "is-as-adj" },
        { anchor: "comparatives.md#equatives-oe-shared-scale", says: "Ending = how close the match is: closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`zoel`) = exact; open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`zoem`) = *about as … as* (`zazozon zalazun zoem gamahum.`).", name: "ending-how-close" },
        { anchor: "rank-joins.md#rank-joins", says: "tie = a rank join with two vowels, `o`{data-form=parser.JOIN_SERIES.rankMore} then `e`{data-form=parser.JOIN_SERIES.orExactlyOne}: closed `zoel`, open `zoem`.", name: "tie-rank-join" },
        { anchor: "rank-joins.md#rank-joins", says: "In a tie the order of the names does not matter (`zalazun zazozon zoel gamahum.` = the same claim).", name: "in-tie-order" },
        { anchor: "rank-joins.md#rank-joins", says: "Ending: `zoel` = exact match; `zoem` = *about as … as* (`zazozon zalazun zoem gamahum.`), the open ending worked on a tie (joins#join-endings); unsure → `zoem`.", name: "ending-exact-match" },
      ],
      accept: [{ text: "zazozon zalazun zoel gamahum.", teach: true }, { text: "zazozon zalazun zoem gamahum.", teach: true }, { text: "zoel", teach: true }, "zazozon zoen"],
      reject: [],
      same: [["zazozon zalazun zoel gamahum.", "zalazun zazozon zoel gamahum."]],
      differ: [["zazozon zalazun zoel gamahum.", "zazozon zalazun zoem gamahum."]],
      reader: { says: [
        { anchor: "comparatives.md#equatives-oe-shared-scale", says: "A tie says only that the two match, not that either has the quality.", name: "tie-says-only" },
      ] },
      choose: [
        { anchor: "comparatives.md#equatives-oe-shared-scale", name: "unsure-whether-exact", picks: [{ form: "`zoem`", when: "unsure whether exact" }] },
      ],
    },

    // ---- set-joins.md#named-phrase-n: a list named by its join's `-n` ----
    {
      id: "reading.namedList",
      shape: "word",
      slots: [{ roles: ["subject", "object", "extraNoun"], set: "parser.JOIN_SERIES", endings: ["named"] }],
      reads: {
        class: "structure",
        classKey: "reading:namedList",
        classAnchor: "set-joins.md#named-phrase-n",
        classNote: "A list closed by a `/z/`, `/d/` or `/b/` join on `-n` after its items is one name over them, as a proper name is: the list term keeps its members and carries `values.title`, its role letter, as a titled hook carries `values.titleLeft` (`proper-names.md#titled-phrases`)",
      },
      status: "allowed",
      cite: [
        { anchor: "set-joins.md#named-phrase-n", quote: "With items before it, the `-n` makes the whole list one name, the way it names a person." },
        { anchor: "proper-names.md#titled-phrases", quote: "In a join, the list keeps its words, and the join word that closes it takes `-n`." },
      ],
      agentText: [
        { anchor: "proper-names.md#titled-phrases-hook-join-span", says: "a name of several words (store name, title, handle): put `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on the hook, join or span that holds the words together, and that ending names the whole phrase.", name: "name-of-several" },
        { anchor: "proper-names.md#titled-phrases-hook-join-span", says: "Join: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on the join word, `dogudal dedudal dal` coffee and tea → `dogudal dedudal dan` Coffee-and-Tea; `zen` likewise.", name: "join-on-join" },
        { anchor: "set-joins.md#named-phrase-n", says: "a familiar set phrase said as one unit (*bread and butter*) = `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on the join of the list, under `/z/`, `/d/` or `/b/`; the `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the whole list as one title, as it names a person.", name: "familiar-set-phrase" },
        { anchor: "set-joins.md#named-phrase-n", says: "Contrast: `zobodel zubudal zal` = bread and butter, an ordinary list of two things; `zobodel zubudal zan` = the familiar bundle.", name: "contrast-bread-and" },
        { anchor: "set-joins.md#named-phrase-n", says: "Members keep their usual endings unless a member is itself a name (`zalazun zahelan zan`).", name: "members-keep-their" },
      ],
      accept: [
        { text: "zobodel zubudal zan", teach: true },
        { text: "zalazun zahelan zan", teach: true },
        "zobodel zubudal zan vagedal.",
        { text: "zalazun dogudal dedudal dan vayebel.", teach: true },
      ],
      reject: [],
      differ: [["zobodel zubudal zal vagedal.", "zobodel zubudal zan vagedal."]],
      choose: [
        { anchor: "set-joins.md#named-phrase-n", picks: [{ form: "its usual join ending", when: "a list that is no set phrase" }] },
      ],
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
  summaries: {
    texts: [
      { anchor: "list-structure.md#fence-nesting", says: "fence = a list together with the join word that closes it.", kind: "noise", about: "remark", why: "defines the term fence; no form is ruled out" },
    ],
    order: [
      { anchor: "list-structure.md#a-word-for-the-whole-list", order: ["shared.distribute#shared-word-right", "sentence.subjectCoordPart.npConjunct (src/grammar/joins/lists.ts)", "joinlessRun (src/grammar/joins/lists.ts)", "sentence.npCoordPart.itemHook", "shared.distribute#that-hosts-right", "shared.distribute#two-shared-rules", "shared.scale#shared-by-join", "joinSeries.everythingBut (src/grammar/joins/clauses.ts)", "shared.scale#three-named-exceptions", "sentence.unit.adverbCoord (src/grammar/clause/modifiers.ts)"] },
      { anchor: "list-structure.md#respectively", order: ["overlay.respectively.nextDescriber#two-lists-in", "joinDetail#respectively-right-before", "overlay.respectively.nextDescriber#on-both-lists", "respectivePartner#with-list-of", "respectivePartner#partner-another-list", "joinDetail#one-slot-of", "sentence.verbJoinClose.W", "sentence.adjectiveJoinClose.W#without-right-after", "sentence.adjectiveJoinClose.W#inside-such-list"] },
      { anchor: "list-structure.md#fence-nesting", order: ["noise", "sentence.subjectCoord.subjectCoordPart#one-list-inside (src/grammar/joins/lists.ts)", "sentence.subjectCoord.subjectCoordPart#by-grouping-rule (src/grammar/joins/lists.ts)", "sentence.subjectCoordPart.npJoinClose (src/grammar/joins/lists.ts)", "sentence.adjectiveCoord.adjectiveCoordPart (src/grammar/joins/lists.ts)", "sentence.clause.midJoin (src/grammar/joins/clauses.ts)"] },
      { anchor: "rank-joins.md#rank-joins", order: ["joinSeries.equalRank#tie-rank-join", "shared.equative", "joinSeries.equalRank#in-tie-order", "joinSeries.equalRank#ending-exact-match", "shared.scale#near-miss-plain", "shared.scale#more-most-and"] },
      { anchor: "rank-joins.md#invert-u-stacks", order: ["joinSeries.rankLess#leading-inverts-vowel", "joinSeries.anythingBut#invert-add-everything", "joinSeries.rankLess#shared-adjective-less", "shared.kind (src/grammar/joins/universals.ts)", "joinSeries.anythingBut#endings-optional-plain", "joinSeries.anythingBut#as-two-vowel", "joinSeries.not (src/grammar/joins/lists.ts)"] },
      { anchor: "rank-joins.md#route-ao", order: ["joinSeries.inOrder#then-b-itinerary", "joinSeries.inOrder#first-item-where", "joinSeries.inOrder#open-roughly-then", "reader joinSeries.inOrder#one-item-start", "reader joinSeries.inOrder#standalone-in-no", "joinSeries.inOrder#route-does-not", "joinSeries.inOrder#two-numbers-in"] },
      { anchor: "rank-joins.md#rank-single-standalone", order: ["sentence.subjectCoord.subjectCoordPart (src/grammar/joins/lists.ts)", "joinSeries.rankLess", "stackedJoinResume (src/grammar/joins/verbs.ts)", "shared.scale", "reader joinSeries.rankMore#standalone-nothing-on (src/grammar/joins/clauses.ts)"] },
      { anchor: "set-joins.md#and-or-and-denying-a-whole-list", order: ["joinSeries.andOr#and-or-several", "joinSeries.orExactlyOne (src/grammar/joins/lists.ts)", "joinSeries.andOr#on-open-leaves", "joinSeries.not (src/grammar/joins/lists.ts)", "landmarkListDenial (src/grammar/joins/lists.ts)"] },
      { anchor: "set-joins.md#set-joins-with-one-item-or-none", order: ["clauseSingleItem (src/grammar/joins/clauses.ts)", "joinSeries.andOr", "reader joinSeries.and#one-item-just (src/grammar/joins/lists.ts)", "reader joinSeries.and#open-and-possibly (src/grammar/joins/lists.ts)", "reader joinSeries.and#standalone-nothing-vs (src/grammar/joins/lists.ts)"] },
      { anchor: "set-joins.md#named-phrase-n", order: ["reading.namedList#familiar-set-phrase", "reading.namedList#contrast-bread-and", "choose reading.namedList", "reading.namedList#members-keep-their", "sentence.clause.midJoin (src/grammar/joins/clauses.ts)"] },
    ],
  },
} satisfies GrammarFile;
