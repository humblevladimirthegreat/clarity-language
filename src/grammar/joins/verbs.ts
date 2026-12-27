// The rows of verb-and-stance-joins.md (JN5): what the engines do today.
//
// Five groups. The verb-list rows are the parser's item units (vp-rules.ts, verb-items.ts): an item ends at its verb,
// and words after the join are shared. The two `reading.verb*` rows are trace marks (construction-trace.ts), set by a
// tree test no field holds. The stance-list rows are the `/h/` list rules the `/th/` stance lists use (modifier-rules.ts).
// The ten `joinSeries.<member>.standalone` class rows are the frame keys of a `/th/` join that closes no stance words
// (scope.ts frame table): `u` is polarity, the other nine stance, so each member's key is a class row of its own. The
// `polarity` family row states the text-order cites the scope stage's polarity profile reads (scope-profiles.ts); the
// profile is not `fromRows`, so the row is not read yet. The two rejection rows are reservations (unassigned-reserved.md).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/verbs.ts",
  constructions: [
    // ---- verb lists: items end at their verb (vp-rules.ts, verb-items.ts) ----
    // An item after the first verb: its `/d/`, `/b/`, `/h/` words or hook before its verb (`vpItemUnit.*`). The first
    // item's words, between the subject and the first verb, are clause units the trace marks `reading.verbFirstItem`.
    {
      id: "sentence.vpCoordPart.vpItemUnit",
      shape: "placement",
      summary: "words before a later verb of a /v/ list",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { roles: ["object", "extraNoun", "adverb"] }, min: 1 },
          { name: "verb", slot: { roles: ["verb"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      prefer: { realize: "itemOrder" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A verb's [head side](/joins#right-close) is before it, so one rule places every word: a word before a verb belongs to that verb." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "An `/h/`, `/d/`, or `/b/` word, or a hook with its `/b/`, between two joined verbs belongs to the verb after it." },
        // A stance word or intention adverb among the items leaves them for the clause (verb-items.ts `liftClaimWords`).
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Two kinds of word are never item words, wherever they sit: a [stance](/clause#stance-th) `/th/` word, which says how you stand toward the whole claim, and an [intention adverb](/can-and-cant#intention-adverbs), an `/h/` word that is also about the whole claim." },
      ],
      agentText: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "Items: an item = a verb + its words and ends at its verb; a word before a verb belongs to that verb (a verb's head side is before it, joins#right-close); an `/h/`, `/d/` or `/b/` word, or a hook with its `/b/`, between two joined verbs → the verb after it (`zazozon vowurol dahelan vayebel val.` = walks, and sees Ahelan; `vowurol hadurom veruvol val` = hastily is on run).", name: "items-item-verb" },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "A `/th/` stance word and an intention adverb are never item words; a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after an `/h/`, `/ɡ/` or `/th/` word still completes that word.", name: "stance-word-and" },
      ],
      accept: [{ text: "zazozon vowurol dahelan vayebel val.", teach: true }, { text: "zazozon vowurol bahelan vezuyol val.", teach: true }, "zazozon vowurol hadurom veruvol val.", { text: "zazozon vowurol al blahaham vezuvel val.", teach: true }],
      reject: [],
      same: [
        ["zazozon vowurol thevemem veruvol val.", "zazozon thevemem vowurol veruvol val."],
        ["zazozon vowurol hodaxol veruvol val.", "zazozon hodaxol vowurol veruvol val."],
      ],
      differ: [["zazozon vugudol dabedal vozedal val.", "zazozon vugudol vozedal val dabedal."]],
      reader: { says: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "Vowel and ending keep their phrase-list meanings: `val` listed acts only, `vam` and possibly more, `var` an act not named; `vol` rank = earlier act preferred (would rather walk than run); `vaol` = steps in order, the first item is the start; `vel` exactly one; `vul` neither." },
      ] },
    },
    {
      id: "sentence.vpItemUnit.objectCoord",
      shape: "placement",
      summary: "/d/ phrase inside a verb item",
      placement: { scope: "list", positions: [{ name: "items", slot: { roles: ["object"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      // The realizer writes a clause in a verb list as its `/d/` item word and verb (`clauseVerb`, src/realize/terms-clause-verb.ts).
      prefer: { realize: "clauseVerb" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "So an object or a `/b/` party between two verbs goes only with the second verb:" },
      accept: [{ text: "zazozon vowurol dahelan vayebel val.", teach: true }, { text: "dabedal vugudol daledel vozedal val.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.vpItemUnit.extraNounCoord",
      shape: "placement",
      summary: "/b/ phrase inside a verb item",
      placement: { scope: "list", positions: [{ name: "items", slot: { roles: ["extraNoun"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Each verb takes its own recipient the same way, so one clause can name two:" },
      accept: [{ text: "zazozon vowurol bahelan vezuyol val.", teach: true }, { text: "zalazun bahelan vezuyol bazozon varal val.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.vpItemUnit.adverbCoord",
      shape: "placement",
      summary: "/h/ unit inside a verb item",
      placement: { scope: "list", positions: [{ name: "items", slot: { roles: ["adverb"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "An adverb follows the same rule, and here English word order can mislead you." },
      accept: ["zazozon vowurol hadurom veruvol val.", { text: "vowurol hadurom veruvol val", teach: true }],
      reject: [],
    },
    {
      id: "sentence.vpItemUnit.hookUnit",
      shape: "placement",
      summary: "extra-noun hook inside a verb item",
      placement: {
        scope: "list",
        positions: [
          { name: "hook", slot: { kind: "hook" }, min: 1, max: 1 },
          { name: "noun", slot: { roles: ["extraNoun"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A hook with its `/b/`, the pair Ageben uses where English has a preposition and its noun, is an item word too:" },
      accept: [{ text: "zazozon vowurol al blahaham vezuvel val.", teach: true }],
      reject: [],
    },
    // Shared words after the join (`verbJoinClose.sharedAfterJoin`, vp-rules.ts): an `/h/` adverb is a unit of the join's
    // close; a shared `/d/` or `/b/` is a clause unit the trace marks `reading.verbSharedNoun`.
    {
      id: "sentence.verbJoinClose.sharedAfterJoin",
      shape: "placement",
      summary: "shared /h/ after a verb join (covers every verb)",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { roles: ["object", "extraNoun", "adverb"] }, min: 1 }] },
      reads: { class: "structure", classKey: "unit:vp", classAnchor: "clause.md#who-acts-and-the-action" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Words that every verb shares go in one of two places: after the join, or before the subject." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "After the join, a `/d/` object, a recipient `/b/`, or an `/h/` adverb is SHARED, which means every verb takes it." },
      ],
      agentText: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "SHARED (every verb takes it; the words that could go with one verb, list-structure#a-word-for-the-whole-list) = after the join (`/d/` object, recipient `/b/`, `/h/` adverb: `zazozon vugudol vozedal val dabedal.`; the join counts as the verb, so a recipient right after it is in its usual place) or before the subject (scene-setting words; a shared object when the verbs should come last: `dabedal zazozon vugudol vozedal val.`)." },
      ],
      accept: [{ text: "zazozon vowurol veruvol val hahunom.", teach: true }, { text: "zazozon vugudol vozedal val dabedal.", teach: true }, { text: "zalazun vezuyol varal val bazozon hahunom.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.sharedAfterJoin.hUnitRule",
      shape: "placement",
      summary: "shared /h/ after a join",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { roles: ["adverb"] }, min: 1, max: 1 }] },
      reads: {
        class: "detail:adverb",
        classKey: "unit:adverb",
        classAnchor: "clause.md#adverbs-h",
        classNote: "Default for a plain `/h/` word. An `/h/` word with a restrictor, ability, or overlay reading takes that word's row first; an occasion on a restrictor's list is this row (`restrictors.md#only-when-never-hal`), and a word with a frame reading of its own ends that list. A plain `/h/` resume the resolver binds (`hazuror`, *on that day*) hosts its pronoun term, with the antecedent it names (`pronouns.md#resume-r`)",
      },
      // The realizer writes a plain `/h/` word by its read gloss, a resume by its root's label (`plainWord`, src/realize/terms.ts).
      prefer: { realize: "plainWord" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "An adverb after the join is shared the same way:" },
      accept: [{ text: "zazozon vowurol veruvol val hahunom.", teach: true }],
      reject: [],
    },
    // Trace marks (construction-trace.ts): the first part's item units include its first verb; a part has shared `np`
    // or `h` units. No field holds a trace test; the slots say what each mark picks out.
    {
      id: "reading.verbFirstItem",
      shape: "placement",
      summary: "words between the subject and the first joined verb: that verb's own",
      at: ["listFirst"],
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { roles: ["object", "extraNoun", "adverb"] }, min: 1 },
          { name: "verb", slot: { roles: ["verb"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "structure", classKey: "reading:verbFirstItem" },
      prefer: { preferSlot: "detailsFront", realize: "bodyPieces" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "The first item starts at the subject: the words between the subject and the first verb belong to the first verb." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "With no subject in the clause, the first item reaches back to the start of the clause." },
      ],
      agentText: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "The first item starts at the subject, or at the start of the clause with no subject." },
      ],
      accept: [{ text: "zazozon dabedal vugudol vehohel val.", teach: true }, { text: "zazozon hadurom vugudol veruvol val.", teach: true }, { text: "dabedal vugudol daledel vozedal val.", teach: true }, "hadurom zazozon vowurol veruvol val.", { text: "dabedal zazozon vugudol vozedal val.", teach: true }],
      reject: [],
    },
    {
      id: "reading.verbSharedNoun",
      shape: "placement",
      summary: "/d/, /b/ or /h/ right after a verb join: every verb's",
      at: ["afterListJoin"],
      placement: { scope: "list", positions: [{ name: "shared", slot: { roles: ["object", "extraNoun"] }, min: 1 }] },
      reads: { class: "link", classKey: "reading:verbSharedNoun", classNote: "An argument or adverb shared by joined verbs" },
      prefer: { preferSlot: "afterHost" },
      status: "allowed",
      cite: [{ anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "With no subject, a statement with a shared object starts with its verbs (`vugudol vozedal val dabedal`), and that is also the default order for a command." }],
      agentText: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "No subject + shared object: the statement starts with its verbs (`vugudol vozedal val dabedal`) = the default order of a command → name the subject when the act could be misheard." },
      ],
      accept: [{ text: "zazozon vugudol vozedal val dabedal.", teach: true }, { text: "vugudol vozedal val dabedal.", teach: true }, { text: "zalazun vezuyol varal val bazozon hahunom.", teach: true }],
      reject: [],
    },
    // Reserved (unassigned-reserved.md, Joins): a joined verb with its own `/d/` (or `/b/`) and a shared one, before the
    // subject or after the join (`doubledVerbSlot`, verb-items.ts; `enforceUnitList`, enforce-structure.ts). The count
    // is per verb item, which no `count` scope names (`unitList` is the nearest).
    {
      id: "verbSharedOwn",
      shape: "placement",
      rejection: "verbSharedOwn",
      count: { slot: { roles: ["object", "extraNoun"] }, max: 1, key: "perWordRole", scope: "unitList" },
      predicate: "doubledVerbSlot",
      status: "closed",
      decision: "D-47",
      advice: "Put the second object in its own verb's item (`dabedal vugudol daledel vozedal val`), or share it and drop the item's own.",
      message: "a joined verb with its own object or recipient takes no shared one: say it in that verb's item, or share it and drop the item's own",
      cite: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A verb that has its own object takes no shared object, and a verb that has its own recipient takes no shared recipient." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Before the subject, a word covers every verb." },
      ],
      agentText: [
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "A verb with its own object takes no shared object, and one with its own recipient no shared recipient; put the second object in its own verb's item (`dabedal vugudol daledel vozedal val`)." },
      ],
      accept: [{ text: "dabedal vugudol daledel vozedal val.", teach: true }, { text: "dabedal zazozon vugudol vozedal val.", teach: true }, "zazozon vezuyol varal val bazozon."],
      reject: [
        "dabedal vugudol vozedal val daledel.",
        "dabedal zazozon vugudol daledel vozedal val.",
        "zazozon vugudol daledel vozedal val dabedal.",
        "zalazun bahelan vezuyol varal val bazozon.",
      ],
    },
    // Reserved (unassigned-reserved.md, Joins): `-r` on a two-vowel join on `z d b v x g h w` (`parser.STACKED_JOIN_R_POS`,
    // run by `enforceWord`, enforce-word.ts), and on `/th/` outside a question (`pushGap`, resolve.ts). No slot field says
    // *not in a set* (the slots list the six two-vowel series) or *under a question*, so the slots list only the
    // `z d b v x g h w` half; the `/th/` half stays code in `pushGap` (the `/th/` fill-asks are accept witnesses).
    {
      id: "stackedJoinResume",
      shape: "word",
      rejection: "stackedJoinResume",
      slots: [
        { roles: ["subject", "object", "extraNoun", "verb", "joiner", "adjective", "adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "inOrder", endings: ["resume"] },
        { roles: ["subject", "object", "extraNoun", "verb", "joiner", "adjective", "adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "everythingBut", endings: ["resume"] },
        { roles: ["subject", "object", "extraNoun", "verb", "joiner", "adjective", "adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "rankLess", endings: ["resume"] },
        { roles: ["subject", "object", "extraNoun", "verb", "joiner", "adjective", "adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "andOr", endings: ["resume"] },
        { roles: ["subject", "object", "extraNoun", "verb", "joiner", "adjective", "adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "equalRank", endings: ["resume"] },
        { roles: ["subject", "object", "extraNoun", "verb", "joiner", "adjective", "adverb", "nextDescriber"], set: "parser.JOIN_SERIES", root: "anythingBut", endings: ["resume"] },
      ],
      slotsList: "rejected",
      status: "open",
      note: "No statement wants a stacked blank, and no question has asked for one on these joins; on `/th/` the stacked `-r` words are fill-asks only.",
      advice: "For a blank, use a one-vowel `-r` join (`var`, `zur`); a two-vowel `-r` stance join is a question word (`yel thaer zazozon vowurol.`).",
      message: "stacked join vowels take no -r on /z/ /d/ /b/ /v/ /x/ /ɡ/ /h/ /w/ /th/ (only a / o / e / u do); the one exception is a /th/ stance join under a question, the fill-ask for the grounds",
      cite: [
        { anchor: "joins.md#unspecified-member-r-phrase", quote: "Here `-r` goes only on a join with one vowel (`a` / `o` / `e` / `u`), so a two-vowel join such as `ua` can't take it.", exceptionTo: "joins.md#join-endings" },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Those cells say *none* because `-r` goes on a one-vowel join under `/v/` and `/x/` ([endings on a join](/joins#join-endings))." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Only a stance join has a two-vowel `-r`, and only as a question word." },
        { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "Outside a question, only the single-vowel `-r` cells are words." },
        { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "Every vowel takes `-r` there." },
        { anchor: "more-occasions.md#unspecified-member-r", quote: "`-r` goes only on a restrictor with one vowel, so a two-vowel restrictor such as `hael` or `hual` can't take it." },
        { anchor: "rank-joins.md#rank-single-standalone", quote: "In these tables, `-n` makes a fixed phrase on `o` and `oe`, and `-r` goes on `o`." },
        { anchor: "verb-and-stance-joins.md#stance-joins", quote: "Outside a question, only the single-vowel `-r` cells are words." },
        { anchor: "join-limits.md#allowed-joins-by-pos", quote: "`-r` goes on a one-vowel join ([endings on a join](/joins#join-endings)). The one exception is a `/th/` stance join in a question: `thuar` is *What's your overall take?*" },
        { anchor: "join-limits.md#constraints", quote: "`-r` goes on a one-vowel join only. The one exception is a `/th/` stance join in a question: `thuar` is *What's your overall take?* ([table above](#allowed-joins-by-pos))." },
      ],
      agentText: [
        { anchor: "joins.md#unspecified-member-r-phrase", says: "*Endings on a join* box (#join-endings), the ending traits on a join: pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = the claim exact and the list complete (`zazozon zalazun zal` both and nobody else, `zazozon zalazun zel` one of the two and nobody else); open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = exactness or completeness dropped, *(and possibly more)*, the one to say when unsure (`zom` mainly X; standalone `zam` nothing, as far as I know); displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = one unnamed member, one-vowel joins only, `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} a group; designated `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = the join as one fixed unit; exception: plain `zem` *optional*.", name: "endings-on-join" },
        { anchor: "rank-joins.md#rank-single-standalone", says: "Endings: the four of joins#join-endings (link, not restated); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a fixed phrase on `o`{data-form=parser.JOIN_SERIES.rankMore} and `oe`{data-form=parser.JOIN_SERIES.equalRank}, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on `o`{data-form=parser.JOIN_SERIES.rankMore}." },
        { anchor: "verb-and-stance-joins.md#vp-clause-forms", says: "A two-vowel join takes no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} under `/v/` or `/x/`; a two-vowel `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} exists only on a stance join, in a question." },
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "Standalone (no stance word before it) = how to take the claim, claim untouched: `thul` no judgment, `thal` at face value, `thual` all things considered (table: 10 vowels × `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = the open version of `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}; one-vowel `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = a reason not named (`thar`, `thor`, `thur`, `ther`); a two-vowel `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a word only under a question.", name: "standalone-no-stance" },
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "Under a question a standalone `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stance join = fill-ask for the grounds, every vowel (`yel thar zazozon vowurol.` = on what grounds do you say Azozon walks; table of ten).", name: "under-question-standalone" },
        { anchor: "join-limits.md#allowed-joins-by-pos", says: "`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: on a one-vowel join only (joins#join-endings); exception: a `/th/` stance join in a question (`thuar`)." },
        { anchor: "join-limits.md#constraints", says: "Exceptions: the clause join goes between its clauses; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on one vowel only, except a stance join in a question (`thuar`); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on `/x/` = sequence (`xan`); plain `zem` = optional and standalone `zuem` = anything offered; the SHARED exceptions (scale `/h/` after rank joins only, `/ɡ/` + `/b/` only for legal ownership, nothing after an adjective row); `wubam` only on an `a`{data-form=parser.JOIN_SERIES.and} join (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}), `wohevem` only on `zoem` or a hooked join on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}; no single-item clause join; the `e`{data-form=parser.JOIN_SERIES.orExactlyOne} clause joins (`xel`, `xem`, `xer`, `xen`) and `xaen` never start a sentence; standalone idiom `zaol` any order; one scope island per clause, none nested." },
        { anchor: "joins.md#unspecified-member-r-phrase", template: "slots", name: "slots" },
      ],
      accept: ["yel thaer zazozon vowurol.", "yel thuor zazozon vowurol.", "yel thuar zazozon vowurol.", "zazozon vowurol veruvol var.", "zazozon vowurol har."],
      reject: [
        "zazozon vowurol thaer.",
        "zazozon vowurol thuor.",
        "thuar zazozon vowurol.",
        "yel zazozon vowurol vaer.",
        "yel zuar vowurol.",
        "zazozon vowurol veruvol vaor.",
        "zazozon vowurol xuar zalazun veruvol.",
        "zuburol gaor buwedal.",
        "zazozon vowurol haer.",
        "zazozon vowurol huar.",
        "zazozon waer guzemel.",
        "zazozon zoer",
      ],
    },

    // ---- stance lists: the `/h/` list rules, on `/th/` stance words (modifier-rules.ts) ----
    {
      id: "sentence.adverbCoord.adverbCoordPart",
      shape: "placement",
      summary: "/h/ phrase parts",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { roles: ["stance"] }, min: 0 },
          { name: "join", slot: { roles: ["stance"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:adverb", classKey: "unit:adverb", classAnchor: "clause.md#adverbs-h" },
      status: "allowed",
      cite: [{ anchor: "verb-and-stance-joins.md#stance-joins", quote: "The join is about the run of stance words it attaches to, so it takes no part in which word covers which in the clause." }],
      agentText: [
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "a `/th/` join word after stance words is about that stance run only (the word or run it attaches to) and takes no part in which word covers which, as a `u`{data-form=parser.JOIN_SERIES.not} list join is about its list and a `/w/` word about the adjective after it: the claim stands and its grounds are denied or weighed (`zazozon vowurol thahum blerulal thul.` = walks, but not because of the rain; it also denies `thahur` partly because and `thahul` to blame).", name: "join-word-after" },
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "One rule: a join denies or weighs what it attaches to → after stance words the grounds, on the verb the event (`zazozon vowurol vul thahum blerulal.` = doesn't walk, because of the rain), standalone the whole claim (how to take it).", name: "one-rule-join" },
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "Nothing SHARED after an `/h/` or `/th/` join.", name: "nothing-shared-after" },
      ],
      accept: [{ text: "zazozon vowurol thahum blerulal thul.", teach: true }, { text: "zazozon vowurol thahum blerulal thohem blalazun thol.", teach: true }, { text: "zazozon vowurol thahum blerulal thal.", teach: true }],
      // Nothing is shared after the join: a `bl-` word there has no host (verb-and-stance-joins.md#stance-joins).
      reject: [{ text: "zazozon vowurol thahum thul blerulal.", rejection: "blNoHost" }],
      differ: [["zazozon vowurol thahum blerulal thul.", "zazozon vowurol vul thahum blerulal."]],
    },
    {
      id: "sentence.adverbCoordPart.adverbJoinClose",
      shape: "placement",
      summary: "/h/ join after its adverbs",
      taughtAt: "verb-and-stance-joins.md#stance-joins",
      at: ["listLast"],
      placement: { scope: "list", positions: [{ name: "join", slot: { roles: ["stance"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker", classAnchor: "joins.md#right-close" },
      // The realizer writes a stance list last in the body, its join right after its stance words (`slots.stanceList`, src/realize/claim.ts bodyPieces).
      prefer: { preferSlot: "stanceList" },
      status: "allowed",
      cite: [{ anchor: "verb-and-stance-joins.md#stance-join-reach", quote: "A `/th/` join attaches only to the stance words right before it, with nothing between them and the join, and that run is what it denies or weighs." }, { anchor: "verb-and-stance-joins.md#stance-joins", quote: "A `/th/` join attaches only to the stance words right before it, with nothing between them and the join, and that run is what it denies or weighs." }, { anchor: "verb-and-stance-joins.md#stance-joins", quote: "Nothing is SHARED after an `/h/` or `/th/` join.", exceptionTo: "shared.distribute" }],
      agentText: [
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "Reach: a join attaches to the stance words right before it with nothing between (a hinge's `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word doesn't count); a stance word with other words between it and the join is a stance of its own, and the join is standalone (`zazozon vowurol thomam thul.` = walks, and not just maybe; `thomam zazozon vowurol thul.` = may walk, no judgment; the earlier covers the later)." },
      ],
      accept: ["zazozon vowurol thahum blerulal thul.", { text: "zazozon vowurol thomam thul.", teach: true }],
      reject: [],
      differ: [
        ["zazozon vowurol thomam thul.", "thomam zazozon vowurol thul."],
        ["zazozon vowurol thahum blerulal thohem blalazun thol.", "zazozon vowurol thahum blerulal thohem blalazun thuol."],
      ],
      reader: { says: [
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "Vowels as on a phrase list: `thal` these grounds and no others (`zazozon vowurol thahum blerulal thohem blalazun thal.`; open `tham` = *(and possibly more)*), `thel` one of these grounds, not both, `thael` at least one of them (*and/or*), `thol` first ground is the main one, `thuol` first is the weakest, `thaol` the order the grounds arose, `thual` every ground but these, `thuel` any ground but these, `thoel` equal weight.", name: "vowels-as-on" },
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "One ground + `thal` closes the list of grounds (`zazozon vowurol thahum blerulal thal.` = because of the rain, and for no other reason); *only because* = `thebem thahum`, the claim needs the ground.", name: "one-ground-closes" },
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "`thar` asks for the speaker's grounds; what caused the event = `thahum blar`.", name: "asks-for-speaker" },
      ] },
    },
    {
      id: "sentence.adverbJoinClose.JoinH",
      shape: "word",
      summary: "/h/ join fence",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES" }],
      reads: { class: "structure", classKey: "wordFamily:joinMarker", classAnchor: "joins.md#right-close" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#stance-joins", quote: "In Ageben, put a `/th/` join word after the [stance](/clause#stance-th) words, the words that say how you stand toward the claim, such as why it holds." },
      accept: [{ text: "zazozon vowurol thahum blerulal thul.", teach: true }, { text: "zazozon vowurol thul.", teach: true }],
      reject: [],
    },
    // A `/th/` join between a hinge and `blarl` (`LateOdo`, a token switch in mark-context.ts; `lateBound`,
    // modifier-rules.ts). The limit to a hinge with no `/b/` yet is held by other pages' rules (clause.md#extra-nouns,
    // dependents.md#dependent-clauses), so the reject witnesses carry no id of this page.
    {
      id: "sentence.adverbCoordPart.lateBound",
      shape: "placement",
      summary: "stance join between a hinge and its blarl",
      placement: {
        scope: "list",
        positions: [
          { name: "hinge", slot: { roles: ["stance"] }, min: 1, max: 1 },
          { name: "join", slot: { roles: ["stance"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
          { name: "standIn", slot: { kind: "standIn" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:adverb", classKey: "unit:adverb", classAnchor: "clause.md#adverbs-h" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#stance-join-before-barl", quote: "Put the join word between the hinge and `blarl` instead." },
        { anchor: "verb-and-stance-joins.md#stance-join-before-barl", quote: "Only one join fits there, and only when the last stance word before it is a hinge with no `/b/` yet." },
        { anchor: "verb-and-stance-joins.md#stance-join-before-barl", quote: "The same works for every join vowel and every hinge." },
        { anchor: "verb-and-stance-joins.md#stance-joins", quote: "Put the join word between the hinge and `blarl` instead." },
      ],
      agentText: [
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "Clause as grounds: the join goes between the hinge and `blarl` (`zazozon vowurol thahum thul blarl zalazun veruvol.`); one join only, and only when the last stance word before it is a hinge with no `/b/` yet; every join vowel, every hinge." },
      ],
      accept: [{ text: "zazozon vowurol thahum thul blarl zalazun veruvol.", teach: true }, "zazozon vowurol thahum thal blarl zalazun veruvol.", "zazozon vowurol thohem thul blarl zalazun veruvol."],
      reject: [
        "zazozon vowurol thahum blerulal thul blarl zalazun veruvol.",
        "zazozon vowurol thahum thul thal blarl zalazun veruvol.",
        "zazozon vowurol thomam thul blarl zalazun veruvol.",
      ],
    },

    // ---- standalone stance joins: a `/th/` join that closes no stance words ----
    {
      id: "sentence.adverbCoordPart.standaloneJoin",
      shape: "placement",
      summary: "standalone stance /th/ join",
      placement: { scope: "list", positions: [{ name: "join", slot: { roles: ["stance"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker", classAnchor: "joins.md#right-close" },
      status: "allowed",
      cite: [
        { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "When English would say how to take a claim without naming any grounds (*at face value*, *no judgment*, *all things considered*), put a `/th/` join with no stance words before it." },
        { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A standalone stance join is optional." },
        { anchor: "verb-and-stance-joins.md#stance-joins", quote: "A standalone stance join is optional." },
        { anchor: "join-limits.md#allowed-joins-by-pos", quote: "The one exception is a `/th/` stance join in a question: `thuar` is *What's your overall take?*", exceptionTo: "stackedJoinResume" },
      ],
      agentText: [
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "A standalone stance join is optional: unsure which one fits → leave it out; vowel known, ending unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`zazozon vowurol thum.`)." },
      ],
      noTeaching: {
        "join-limits.md#allowed-joins-by-pos": "names the word the limit leaves out; the standalone stance joins section shows it",
      },
      accept: [{ text: "zazozon vowurol thul.", teach: true }, { text: "zazozon vowurol thal.", teach: true }, { text: "zazozon vowurol thual.", teach: true }, { text: "zazozon vowurol thum.", teach: true }, "thomam zazozon vowurol thul.", "yel zazozon vowurol thuar."],
      reject: [],
      differ: [["zazozon vowurol thul.", "zazozon vowurol thal."]],
    },
    // The frame key of a standalone `/th/` join, by series (scope.ts frame table; not given to a blank `-r` under a
    // question). `u` is polarity; the other nine are stance. No field gives a set row's members a family each.
    {
      id: "joinSeries.not.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "not" }],
      reads: { class: "frame:polarity", family: "polarity", reach: "clause", classKey: "joinSeries:not:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "`thul` says outright that you give none: after `zazozon vowurol thul.` the listener shouldn't read a cause, a likelihood or a value into *Azozon walks*." },
      agentText: [
        { anchor: "verb-and-stance-joins.md#stance-joins", says: "No stance word = your stance is unsaid and the listener may guess one; `thul` says outright that you give none (no cause, likelihood or value to read into the claim); a *no chance* stance number is a stance that the claim is false." },
      ],
      accept: [{ text: "zazozon vowurol thul.", teach: true }, { text: "zazozon vowurol thum.", teach: true }, "zazozon vowurol thur."],
      reject: [],
    },
    {
      id: "joinSeries.and.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "and" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:and:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "It works like standalone `zal` *nothing*: the list of stance words is empty, and the join says what that empty stance means." },
      accept: [{ text: "zazozon vowurol thal.", teach: true }, "zazozon vowurol tham.", "zazozon vowurol thar."],
      reject: [],
    },
    {
      id: "joinSeries.rankMore.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "rankMore" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:rankMore:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "As a statement `thor` says *for one main reason, not named*, and under `yel` it asks for that reason." },
      accept: ["zazozon vowurol thol.", "zazozon vowurol thom.", "zazozon vowurol thor.", { text: "thor", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.inOrder.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "inOrder" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:inOrder:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thaol.", "zazozon vowurol thaom.", { text: "thaol", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.everythingBut.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "everythingBut" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:everythingBut:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: [{ text: "zazozon vowurol thual.", teach: true }, "zazozon vowurol thuam."],
      reject: [],
    },
    {
      id: "joinSeries.rankLess.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "rankLess" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:rankLess:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thuol.", "zazozon vowurol thuom.", { text: "thuol", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.orExactlyOne.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "orExactlyOne" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:orExactlyOne:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thel.", "zazozon vowurol them.", "zazozon vowurol ther.", { text: "thel", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.andOr.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "andOr" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:andOr:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thael.", "zazozon vowurol thaem.", { text: "thael", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.equalRank.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "equalRank" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:equalRank:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thoel.", "zazozon vowurol thoem.", { text: "thoel", teach: true }],
      reject: [],
    },
    {
      id: "joinSeries.anythingBut.standalone",
      shape: "word",
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", root: "anythingBut" }],
      reads: { class: "frame:stance", family: "stance", reach: "clause", classKey: "joinSeries:anythingBut:standalone" },
      prefer: { preferSlot: "stanceList", realize: "standaloneJoinFrame" },
      status: "allowed",
      cite: { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "A different vowel says a different thing about how to take the same claim:" },
      accept: ["zazozon vowurol thuel.", "zazozon vowurol thuem.", { text: "thuel", teach: true }],
      reject: [],
    },
  ],
  families: [
    {
      // The scope stage's polarity profile (scope-profiles.ts, not `fromRows` yet): text order, a standalone `u` with
      // every family but the binder, a `u` list with the eight families a `/th/` join reaches. The solver notes a
      // standalone frame and never asks `pairRule` about polarity (jn5.md, Fields).
      family: "polarity",
      anchor: "joins.md#negation-u",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      textCites: [
        {
          cites: [{ anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "The claim itself is untouched." }],
          except: ["binder"],
        },
        {
          cites: [{ anchor: "verb-and-stance-joins.md#stance-join-reach", quote: "A stance word with other words between it and the join is a stance of its own, and the join after it is standalone." }],
          with: ["stance", "intention", "hinge", "sake", "attitude", "notional", "mirative", "contrary"],
        },
      ],
      forms: [
        { key: "joinSeries:not", reach: "list", anchor: "joins.md#negation-u", note: "List reach: a list join denies only its items, so it nests in its list term (rule 2) and does not pair. On `/v/` it denies the verb (`verb-and-stance-joins.md#vp-clause-forms`); on `/th/` the stance words right before it, its operand, so it sits in their [stance list](#terms) (`verb-and-stance-joins.md#stance-joins`, `verb-and-stance-joins.md#stance-join-reach`). A standalone `/th/` join (`thul`, `thum`, `thur`) has no stance words right before it and says how to take the whole claim, so it pairs (`verb-and-stance-joins.md#standalone-stance-joins`). A standalone `/th/` join of any other series (`thal`, `thol`, `thual`, `ther`, …) is a `stance` frame under `joinSeries:S:standalone` (`S` its series), whatever its row above says of the series; it leaves the claim untouched, so the program reads it as a standalone note, as it reads `thul`. Under a question a standalone `-r` join of any series (`yel thar …`, `yel thuar …`) is a fill-ask for the grounds (`questions.md#fill-ask`): a blank, with no frame, read as an adverb detail under its series' key before that series' row, since \"Every vowel takes `-r` there\" (`verb-and-stance-joins.md#standalone-stance-joins`). A `zul` fence with no items and a shared kind is `u:kind`. Two `u` lists in one clause: every pairing denied, `neg(T[a][b])` (D9)" },
        { key: "joinSeries:not:standalone", reach: "clause", anchor: "verb-and-stance-joins.md#standalone-stance-joins", inShortReply: "dropped" },
        { key: "joinSeries:anythingBut", reach: "list", anchor: "rank-joins.md#invert-u-stacks", note: "List reach, as `u`; frame by default. Row 2 on each item; nothing for the outside item (D7). With no verb, a fragment" },
      ],
      boundaryColumn: "outerFrames",
    },
  ],
  prose: {
    judged: ["verb-and-stance-joins.md"],
    noise: [
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Nothing is SHARED after a clause (`/x/`) join, since no word could go with a whole clause, and each clause carries its own words.", why: "It restates that no clause-join row admits a shared word; no row field states the general rule." },
      { anchor: "verb-and-stance-joins.md#joins-on-verbs-and-stances", quote: "A stance join denies or weighs the grounds you give for a claim, or, with no grounds before it, says how to take the claim.", why: "It introduces the page; the rows of its H3s state the rules." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "You can read every word in the table below in three parts.", why: "It introduces the table; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "So `val` means the listed acts and no others, `vam` adds *and possibly more*, and `var` stands for an act you aren't naming (`zazozon var` *Azozon does something*).", why: "It gives the readings of the endings on `/v/`; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Standalone **`xaol`**, with no clause before it, says the steps can go in any order.", why: "It gives the reading of standalone `xaol`; the clause-join rows are joins.md's (clauses.ts)." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A clause join with no clause before it is standalone, like `zal` *nothing*: `xal` means *nothing happened*, and open `xam` adds *as far as I know*.", why: "It gives the readings of a standalone clause join; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "(cue: same vowels as every other join.)", why: "A memory cue; it states no rule." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "`a`, `e` and `ae` say how many of the listed grounds hold: all of them and no others, one and not both, or at least one.", why: "It groups the vowels' readings; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "`ua` and `ue` are about the grounds you didn't list, every one of them or any one of them.", why: "It groups the vowels' readings; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "Closed `thal` says the grounds you list are the only ones:", why: "It gives the reading of `thal`; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "Change `thal` to `thel` and only one of the two grounds holds", why: "It gives the reading of `thel`; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "with one ground, closed `thal` says the ground you give is the only one", why: "It gives the one-ground reading of `thal`; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#stance-joins", quote: "English *only because* is the hinge pair `thebem thahum`, which says the walk needs the rain", why: "It points to another form for *only because*; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "When English would say how to take a claim without naming any grounds (*at face value*, *no judgment*, *all things considered*), put a `/th/` join with no stance words before it.", why: "It says when to use the form the `sentence.adverbCoordPart.standaloneJoin` row cites; the *no* is in the English." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "Each `-m` word is the open version of the `-l` word beside it, and most of them say so with *I think* or *that I know of*", why: "A way to learn the table's readings; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "As a memory aid for the rows, start from what the vowel does on any join", why: "A memory aid; it states no rule." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "To learn a two-vowel question, pair it with the `-l` word of the same vowel where the two match", why: "A memory aid; it states no rule." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "with no stance word, the sentence leaves your stance unsaid, and the listener may still guess one.", why: "It gives the reading of a clause with no stance word; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "`thul` *no judgment* gives no stance at all, while a *no chance* stance number is a stance that the claim is false.", why: "It contrasts two readings; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#intermediate-english-to-ageben", quote: "No judgment.*", why: "A practice prompt in English; it states no rule." },
      { anchor: "verb-and-stance-joins.md#intermediate-what-changes", quote: "**`thul`** withholds any stance: no judgment.", why: "A summary of a reading; no form is ruled out." },
      { anchor: "verb-and-stance-joins.md#intermediate-what-changes", quote: "**`thol`** says there are no decisive grounds, or ranks an empty list.", why: "A summary of a reading; no form is ruled out." },
    ],
    pending: [
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Any `/y/` word goes before the first clause only, and the later clauses take the same act and leave `/y/` out.", why: "The engine agrees (`yol vehohel xan yol vowurol.` is rejected by the turn rule of speech-moves.md#turn-y), but no row of this family states it." },
    ],
  },
  claims: [
    { cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Any `/y/` word goes before the first clause only, and the later clauses take the same act and leave `/y/` out." }, works: "yel zazozon vehohel ul blohahal. … zazozon vowurol xan zalazun veruvol.", fill: [{ group: "yWord" }], leftOut: ["turnSeriesCall", "numberResumeUnbound", "resumeSenseName"] },
    { cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Any `/y/` word goes before the first clause only, and the later clauses take the same act and leave `/y/` out." }, refused: "zazozon vowurol xan … zalazun veruvol.", by: "turnMidSentence", fill: [{ group: "yWord" }] },
    { cite: { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Any `/y/` word goes before the first clause only, and the later clauses take the same act and leave `/y/` out." }, untestable: "That the later clauses take the act: a question, an order or a ban states nothing the solver could answer from." },
    { cite: { anchor: "verb-and-stance-joins.md#stance-joins", quote: "A `u` join on a list of nouns is about that list in the same way ([negation](/joins#negation-u)), as a `/w/` word is about the adjective after it ([extra detail on an adjective](/clause#adjective-detail-w))." }, given: "zazozon … thahum blerulal thul.", follows: "zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "verb-and-stance-joins.md#stance-joins", quote: "A `u` join on a list of nouns is about that list in the same way ([negation](/joins#negation-u)), as a `/w/` word is about the adjective after it ([extra detail on an adjective](/clause#adjective-detail-w))." }, worksIn: "zazozon zalazun zal ….", soWorksIn: "zazozon zalazun zul ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "verb-and-stance-joins.md#stance-joins", quote: "A `u` join on a list of nouns is about that list in the same way ([negation](/joins#negation-u)), as a `/w/` word is about the adjective after it ([extra detail on an adjective](/clause#adjective-detail-w))." }, given: "zazozon welazem ….", follows: "zazozon ….", fill: [{ group: "adjective", as: "adjective" }] },
    { cite: { anchor: "verb-and-stance-joins.md#stance-joins", quote: "A `u` join on a list of nouns is about that list in the same way ([negation](/joins#negation-u)), as a `/w/` word is about the adjective after it ([extra detail on an adjective](/clause#adjective-detail-w))." }, given: "zazozon zalazun zul ….", follows: "zazozon … vul.", fill: [{ group: "verb" }] },
    { cite: { anchor: "verb-and-stance-joins.md#stance-joins", quote: "A `u` join on a list of nouns is about that list in the same way ([negation](/joins#negation-u)), as a `/w/` word is about the adjective after it ([extra detail on an adjective](/clause#adjective-detail-w))." }, given: "zazozon dodozel dogozel dul ….", follows: "zazozon dodozel … vul.", fill: [{ group: "verb" }] },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", order: ["clauseSingleItem (src/grammar/joins/clauses.ts)", "reader sentence.vpCoordPart.vpItemUnit", "stackedJoinResume", "sentence.vpCoordPart.vpItemUnit#items-item-verb", "reading.verbFirstItem", "sentence.verbJoinClose.sharedAfterJoin", "verbSharedOwn", "sentence.vpCoordPart.vpItemUnit#stance-word-and", "reading.verbSharedNoun", "sentence.clause.midJoin (src/grammar/joins/clauses.ts)"] },
      { anchor: "verb-and-stance-joins.md#stance-joins", order: ["sentence.adverbCoord.adverbCoordPart#join-word-after", "sentence.adverbCoord.adverbCoordPart#one-rule-join", "reader sentence.adverbCoordPart.adverbJoinClose#vowels-as-on", "reader sentence.adverbCoordPart.adverbJoinClose#one-ground-closes", "sentence.adverbCoord.adverbCoordPart#nothing-shared-after", "sentence.adverbCoordPart.lateBound", "stackedJoinResume#standalone-no-stance", "stackedJoinResume#under-question-standalone", "sentence.adverbCoordPart.standaloneJoin", "joinSeries.not.standalone", "reader sentence.adverbCoordPart.adverbJoinClose#asks-for-speaker", "sentence.adverbCoordPart.adverbJoinClose"] },
    ],
  },
} satisfies GrammarFile;
