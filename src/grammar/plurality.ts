// The rows of plurality.md and collectives.md (the plurality family): what the engines do today (filled in P3 of
// grammar-tables-compounds-pronouns).
import type { GrammarFile } from "./types.js";

// The associative `-x` on a word, by its letter (`word.plural.${pos}`, construction-trace.ts). No slot field says *the
// word carries `-x`* (the parser reads `word.plural`), so each row's slot names the letter only (run-state R5, Fields).
// Every row reads `word:plural`, whose hand anchor is plurality.md#associative: each cites it first. On `/x/` only a
// topic word takes `-x`, and on `/th/` only a holder: `enforceWord` rejects any other (`pluralOnPos`, below).
// The key's one note states what the reader's values say of the set: `group` on a first mention of a kind
// (`termValues`, read-context.ts) and `coAgents` on a collective verb (`coAgents`, read.ts).

export const grammar = {
  file: "src/grammar/plurality.ts",
  constructions: [
    // ---- the associative `-x` on each letter that takes it (parser.WORD_PLURAL_CONSTRUCTIONS) ----
    {
      id: "word.plural.z",
      shape: "word",
      summary: "-x on /z/",
      slots: [{ letters: ["z"] }],
      reads: {
        class: "label",
        classKey: "word:plural",
        classNote:
          "On a first mention of a kind (`-lx`, `-mx`) the set is an indefinite group, `values.group`. On a verb it is collective (`collectives.md#verbs-v`), and where its subject names one, others the clause leaves unnamed share the act, `values.coAgents`. On a role pointer whose part held a joined list the set is that whole list as one group, with no associates, `values.group` `list`",
      },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "plurality.md#associative", quote: "With `-x` after the ending, it means that one, called the **anchor**, plus the **associates** around them: family, coworkers, a unit, a household, and so on." },
        { anchor: "plurality.md#associative", quote: "With `-x` added, they introduce an **indefinite group**: a set of that kind in this situation, with no anchor and no associates." },
        { anchor: "plurality.md#associative", quote: "no `-x` → one person or thing; `-x` after the ending = the set built on the word." },
        { anchor: "plurality.md#associative", quote: "On a referent (name, resume, role pointer) = the anchor + its associates; on a kind (first mention `-lx` / `-mx`) = some of the kind." },
        { anchor: "plurality.md#associative", quote: "Name `-nx` = the anchor + nearby associates (family, coworkers, unit, household), unlisted, set by the conversation and situation" },
        { anchor: "plurality.md#associative", quote: "A group with its own name (*Team Alpha*) = one named thing → plain `-n`; `-nx` = that group as anchor + the people around it." },
        { anchor: "plurality.md#associative", quote: "Resume `-rx` = the earlier one as anchor: a prior group, or a prior person + associates (`zazozor` Azozon alone, `zazozorx` Azozon and associates); role pointer `-x` the same (`zazozon vowurol. zwuzerx vehohel.`)." },
        { anchor: "plurality.md#associative", quote: "Exception: a pointer `-x` over a part that held a joined list = the whole list as one group." },
        { anchor: "plurality.md#associative", quote: "Kind `-lx` / `-mx` = indefinite group: a set of that kind in this situation, no anchor, no associates" },
        { anchor: "plurality.md#person-role-x", quote: "`-x` on the speaker and listener roots; each root's place in the conversation fixes who is in the set, so the word says whether the listener is in it (clusivity)." },
        { anchor: "plurality.md#person-role-x", quote: "`uwenx` follows the rule = the speaker + the speaker's people, listener out (`zuwenx vehohel.`)." },
        { anchor: "plurality.md#person-role-x", quote: "`ayanx` = both + their shared people beyond this conversation (`zayanx vowurol.`)." },
      ],
      accept: [
        { text: "zazozonx vowurol.", teach: true },
        { text: "zogozelx vehohel.", teach: true },
        { text: "zazozorx vehohel.", teach: true },
        { text: "zazozon vowurol. zwuzerx vehohel.", teach: true },
        { text: "zuwenx vehohel.", teach: true },
        { text: "zayanx vowurol.", teach: true },
        "zazozon zalazun zal vowurol. zwuzerx vehohel.",
      ],
      reject: [],
      differ: [
        ["zogozel vehohel.", "zogozelx vehohel."],
        ["zazozon vowurol.", "zazozonx vowurol."],
        ["zazozon zalazun zal vowurol. zwuzer vehohel.", "zazozon zalazun zal vowurol. zwuzerx vehohel."],
      ],
    },
    {
      id: "word.plural.d",
      shape: "word",
      summary: "-x on /d/",
      slots: [{ letters: ["d"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [{ anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." }, { anchor: "plurality.md#associative", quote: "You put `-x` on the word whose group it is, whatever its role." }, { anchor: "plurality.md#person-role-x", quote: "Role letter as usual: direct object `duwenx`, `dawanx`, `dayan`." }],
      accept: [
        { text: "zazozon dodozelx vayebel.", teach: true },
        { text: "zazozon dobevamx vayebel.", teach: true },
        { text: "zazozon duwenx vayebel.", teach: true },
        { text: "zazozon dawanx vayebel.", teach: true },
      ],
      reject: [],
    },
    {
      id: "word.plural.b",
      shape: "word",
      summary: "-x on /b/",
      slots: [{ letters: ["b"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [{ anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." }, { anchor: "plurality.md#associative", quote: "You put `-x` on the word whose group it is, whatever its role." }, { anchor: "plurality.md#associative", quote: "`-x` goes on the word whose group it is, in any role (`balazunx`)." }],
      accept: [{ text: "zazozon vezuyol balazunx.", teach: true }],
      reject: [],
    },
    {
      id: "word.plural.v",
      shape: "word",
      summary: "collective -x on /v/",
      taughtAt: "collectives.md#verbs-v",
      slots: [{ letters: ["v"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "collectives.md#verbs-v", quote: "Put `-x` on the verb, after its ending, when the event is one shared act (a **collective** act)." },
        { anchor: "collectives.md#verbs-v", quote: "That's why `-x` on the verb adds no associates to a plain name:" },
        { anchor: "collectives.md#verbs-v", quote: "Azozon is the only one named here, and still this is no solo, because unnamed others share the act." },
        { anchor: "collectives.md#verbs-v", quote: "So a plain `-r` resume after a collective verb resumes the action only, and leaves open whether the new subject sang together or separately:" },
        { anchor: "collectives.md#intermediate-fix-it", quote: "**-x** on the noun says who is in the group; on the verb it only says Ahelan sang jointly." },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a verb is taught later at collectives.md#verbs-v, which shows its witnesses.",
      },
      accept: [{ text: "zazozonx vozuyelx.", teach: true }, { text: "zazozon vozuyelx.", teach: true }, { text: "zuvayal vowurolx.", teach: true }, { text: "zahelan vozuyelx.", teach: true }],
      reject: [],
      differ: [
        ["zazozon vozuyelx. zalazun vozuyer.", "zazozon vozuyelx. zalazun vozuyerx."],
        ["zazozon vozuyel.", "zazozon vozuyelx."],
      ],
    },
    {
      id: "word.plural.g",
      shape: "word",
      summary: "collective -x on /ɡ/",
      taughtAt: "collectives.md#adjectives-g",
      slots: [{ letters: ["g"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "collectives.md#adjectives-g", quote: "Put `-x` on the adjective, after its ending, when the property holds of the noun's group as one unit." },
        { anchor: "collectives.md#adjectives-g", quote: "With `-x`, a pile can be heavy when no single box is." },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on an adjective is taught later at collectives.md#adjectives-g, which shows its witness.",
      },
      accept: [{ text: "zavonalx garolemx.", teach: true }],
      reject: [],
      differ: [["zavonalx garolem.", "zavonalx garolemx."]],
    },
    {
      id: "word.plural.y",
      shape: "word",
      summary: "-x on a vocative",
      taughtAt: "collectives.md#vocatives-y",
      slots: [{ letters: ["y"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "collectives.md#vocatives-y", quote: "To call a group at the start of a turn, put `-x` on the call word (the vocative, `/y/`) after its ending, the same way you mark associates on a noun." },
        { anchor: "collectives.md#vocatives-y", quote: "When you have no name to use, **`yawanx`** calls the people you are addressing now:" },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a call is taught later at collectives.md#vocatives-y, which shows its witnesses.",
      },
      accept: [{ text: "yazozonx.", teach: true }, { text: "yogozenx.", teach: true }, { text: "yawanx.", teach: true }, { text: "yazozon. yazozorx.", teach: true }],
      reject: [],
    },
    {
      id: "word.plural.x",
      shape: "word",
      summary: "-x on a topic word",
      taughtAt: "topic.md#topic-groups",
      slots: [{ letters: ["x"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "topic.md#topic-groups", quote: "`-x` on the topic word makes the [group](/plurality#associative) the topic (`xazozonx`, `xodozelx`), and `xazozorx` returns to the group." },
        { anchor: "collectives.md#where-x-sits", quote: "A topic word and a holder take `-x` as a noun does: `xazozonx` makes Azozon and associates the topic, and a holder with `-x` gives the view of a person and their associates." },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a topic word is taught later at topic.md#topic-groups, which shows its witness.",
        "collectives.md#where-x-sits": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a topic word is taught later at topic.md#topic-groups, which shows its witness.",
      },
      accept: ["xazozonx zazozon vowurol.", { text: "xodozelx zazozon dalen vayebel.", teach: true }, "xazozonx zalen vowurol. xazozorx zalen vehohel."],
      reject: [],
    },
    {
      id: "word.plural.th",
      shape: "word",
      summary: "-x on a holder",
      taughtAt: "holder.md#naming-a-holder",
      slots: [{ letters: ["th"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "holder.md#naming-a-holder", quote: "The holder word ends the way a noun for that person would:" },
        { anchor: "collectives.md#where-x-sits", quote: "A topic word and a holder take `-x` as a noun does: `xazozonx` makes Azozon and associates the topic, and a holder with `-x` gives the view of a person and their associates." },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a holder is taught later at holder.md#naming-a-holder, which shows its witnesses.",
        "collectives.md#where-x-sits": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a holder is taught later at holder.md#naming-a-holder, which shows its witnesses.",
      },
      accept: [{ text: "zalazun theyomazozonx vudurul.", teach: true }, { text: "zalazun theyomeyelx vudurul.", teach: true }],
      reject: [],
    },

    // ---- SHARED `/ɡ/` with `-x` after an `a` join: the list as one unit (`classifySharedRole`, resolve.ts) ----
    // The row sits on collectives.md#adjectives-g, the section that teaches it, so the class's anchor is that section.
    // No slot field says *plural `-x`*, so the predicate names the code.
    {
      id: "shared.collective",
      shape: "partner",
      slots: [{ letters: ["g"] }],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "a" } },
      at: ["afterListJoin"],
      predicate: "classifySharedRole",
      reads: {
        class: "link",
        classKey: "shared:collective",
        classNote: "The list acts as one. On a `/ɡ/` adjective, the list as one, `isa(ls(..), K)`; no member facts",
      },
      prefer: { preferSlot: "afterHost" },
      solve: {
        fn: "Translator.asOne",
        heads: [{ term: "isa(ls(Id, z), K)", over: "one" }],
        table: {
          row: 29,
          title: "Collective SHARED adjective (R4c-7)",
          keys: "`shared:collective` (link)",
          anchors: "`collectives.md#adjectives-g`",
          program: "`holds(isa(ls(Id, z), K)) :- on(Id).` (`zobonol zadorol zal garolemx.`): the list as one unit, with no `member` facts and no `isa` per member, as row 11 for a collective verb",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "collectives.md#adjectives-g", quote: "With `-x`, it applies to the list as one unit: `zavonal zuwal zal garolemx.` is *the file-box and the tool are heavy together*." },
        { anchor: "collectives.md#verbs-v", quote: "Noun `-x` says who is in the group, and verb `-x` says they did it as one act." },
        { anchor: "collectives.md#intermediate-pick-one", quote: "A plain adjective after an *and*-list applies to each member; **-x** would make them heavy only together." },
      ],
      noTeaching: {
        "collectives.md#verbs-v": "collectives.md#verbs-v states the noun and verb -x contrast before the row's form, -x on an adjective after a list, is taught in #adjectives-g, which shows its witness.",
      },
      accept: [{ text: "zavonal zuwal zal garolemx.", teach: true }, { text: "zadorol zehorol zal garolemx.", teach: true }],
      reject: [],
      differ: [["zavonal zuwal zal garolem.", "zavonal zuwal zal garolemx."]],
    },

    // ---- `awanx`: everyone this turn addresses (`buildHeadTerm`, read-terms.ts). No field says *plural* ----
    // A `yawanx` call names no one: its party is the listener term, with this link (`copyScope`, read-context.ts), and
    // no *you* resolves to it (`pointBackLinks`, read.ts).
    {
      id: "link.addressees",
      shape: "predicate",
      slots: [{ set: "closed.pronoun", root: "awanx" }],
      predicate: "buildHeadTerm",
      reads: {
        class: "link",
        classKey: "slot:addressees",
        classNote:
          "Plural *you* (`zawanx`, `awanx` in any role, and the party of a `yawanx` call) to each call that names someone it covers; a `yawanx` call names no one (see [links](#links))",
      },
      status: "allowed",
      cite: [
        { anchor: "collectives.md#addressing-several-people", quote: "Ageben does: one addressee is `awa`, and the listener root plus associative `-x` (`awanx`) names everyone this turn addresses." },
        { anchor: "collectives.md#addressing-several-people", quote: "If you have called no one, `awanx` is everyone else in the conversation." },
        { anchor: "plurality.md#person-role-x", quote: "English *you and yours* looks like a case for `awanx`, but `awanx` means only the address set, the people you're talking to." },
        { anchor: "collectives.md#vocatives-y", quote: "When you have no name to use, **`yawanx`** calls the people you are addressing now:" },
        { anchor: "plurality.md#person-role-x", quote: "Exception to the set built on the word (#associative): `awanx` = address set, everyone you are talking to right now, speaker out, not the listener's associates" },
        { anchor: "plurality.md#person-role-x", quote: "*You and yours* (one listener + that person's people) → `-x` on the listener's name (`zalazunx vehohel.`); `awanx` = only the address set." },
      ],
      accept: [{ text: "zawanx vehohel.", teach: true }, { text: "yazozon yalazun zawanx vehohel.", teach: true }, { text: "yazozon. zawan vowurol. yalazun. zawanx vehohel.", teach: true }, "yazozon. yawanx. zawanx vehohel.", { text: "zawanx vowurol.", teach: true }, { text: "yawanx.", teach: true }],
      reject: [],
    },

    // ---- rejections: `-x` where the word names no group (`enforceWord`, enforce-word.ts) ----
    // `pluralOnPos` is a letter test with two exceptions no field holds (a holder, and an `/x/` topic word that is not a
    // published linker): `enforceWord` skips those two and runs this row on any other word with `-x` and a letter. The
    // reservation rows say why each other letter takes none, and name the code. The say words' `/h/` row is
    // `reserved.sayPlural` (knowing/say.ts); `-x` on a join word is `joinPlural` (joins/clauses.ts).
    {
      id: "pluralOnPos",
      shape: "word",
      rejection: "pluralOnPos",
      slots: [{ letters: ["z", "d", "b", "v", "g", "y"] }],
      slotsList: "allowed",
      status: "allowed",
      message: "-x is unused on /w/, /h/, /th/, and the published /x/ linkers",
      messageAt: "plurality.md#associative",
      cite: [
        { anchor: "collectives.md#where-x-sits", quote: "The table adds the rest of the words that take it:" },
        { anchor: "collectives.md#where-x-sits", quote: "On a verb or an adjective, `-x` doesn't say who is in the group." },
      ],
      accept: ["zazozonx vowurol.", "zazozon vowurolx.", "zodozelx garolemx.", { text: "yogozenx.", teach: true }, "xazozonx zazozon vowurol.", "zalazun theyomazozonx vudurul."],
      reject: ["zazozon vowurol hurolx.", "zazozon wowurolx vowurol.", "zazozon thomamx vowurol."],
    },
    {
      id: "reserved.pluralOnPos",
      shape: "word",
      rejection: "pluralOnPos",
      slotsList: "rejected",
      slots: [{ letters: ["h", "w"] }, { letters: ["x"], set: "parser.LINKER_ENGLISH" }],
      status: "open",
      note: "An adverb, a degree word, or a linker names no group.",
      advice: "Put `-x` on the noun whose group it is, or on the `/v/` or `/ɡ/` word for a collective act or property.",
      cite: { anchor: "collectives.md#associate-set-resolution", quote: "The six [sentence linkers](sentence-linkers.md#sentence-linkers) take no `-x`." },
      accept: ["xazozonx zazozon vowurol."],
      reject: ["zazozon vowurol hurolx.", "zazozon wowurolx vowurol.", "xahomx zazozon vowurol."],
    },
    {
      // A holder on `/th/` takes `-x` (`theyomazozonx`): the code's `holder` exception, which no field holds.
      id: "reserved.pluralStance",
      shape: "word",
      rejection: "pluralOnPos",
      predicate: "enforceWord",
      slots: [{ letters: ["th"] }],
      status: "closed",
      decision: "D-37",
      advice: "Put the group on the holder (`theyomazozonx`), or on the subject.",
      site: "plurality.md#associative",
      accept: ["zalazun theyomazozonx vudurul."],
      reject: ["zazozon thomamx vowurol."],
    },
    {
      // `-x` on a `/y/` interjection (`-l` / `-m`); the site (`enforceWord`) runs this row after `joinPlural` and
      // `numberPlural`, which raise first on a plural `/y/` join or number word; a `/y/` writing span takes no `-x`.
      id: "pluralInterjection",
      shape: "word",
      rejection: "pluralInterjection",
      slots: [{ letters: ["y"], endings: ["l", "m"], plural: true }],
      slotsList: "rejected",
      status: "open",
      note: "An interjection addresses no one.",
      advice: "Turn the kind into a title in `-n` and call it (`yogozenx`).",
      message: "-x on /y/ goes on a vocative (-n / -r), not an interjection",
      cite: { anchor: "collectives.md#vocatives-y", quote: "An interjection (`-l` / `-m`) calls no one, so it takes no `-x`." },
      accept: [{ text: "yogozenx.", teach: true }],
      reject: ["yogozelx.", "yogozemx."],
    },
  ],
  prose: {
    judged: ["plurality.md", "collectives.md"],
    noise: [
      { anchor: "plurality.md#person-role-x", quote: "It means *you and I* with no `-x`.", why: "a lexicon gloss of `ayan`" },
      { anchor: "collectives.md#groups-further", quote: "It covers who counts when you leave the group open; the same ending on a verb for one shared act, and on an adjective for a property of the whole group; how to say *each other*; how to address several people, in a sentence and in a call; and a table of every word that takes the ending.", why: "a page overview" },
      { anchor: "collectives.md#verbs-v", quote: "**Related form:** *three times* uses a [number](/numbers) under `/h/`; *always* uses `hual`.", why: "points to other pages' forms" },
      { anchor: "collectives.md#reciprocal", quote: "`-m` is the everyday *each other* / *one another*, where it only has to go both ways in general.", why: "a lexicon sense of `ewum`; no plurality rule" },
      { anchor: "collectives.md#reciprocal", quote: "With `-l`, **`hewul`** is strictly pairwise: every one of them does it to every other one.", why: "a lexicon sense of `ewul`; no plurality rule" },
      { anchor: "collectives.md#reciprocal", quote: "**Compare with:** `thewum blarl` on `/th/` is *if and only if* ([causation](/causation#only-if)).", why: "compares another page's form" },
      { anchor: "collectives.md#reciprocal", quote: "On `/h/` with no `/b/`, the same root is *each other*.", why: "the overlay family's reading of the root" },
      { anchor: "collectives.md#adjectives-g", quote: "A character trait is likewise a plain `/ɡ/` word, plus `hual` *always*.", why: "usage advice: no form is ruled out" },
      { anchor: "collectives.md#where-x-sits", quote: "An [opaque](/spans#loans) span is taken exactly as spelled, so its inside isn't read as Ageben words and has no `-x` to read.", why: "the spans family's rule" },
      { anchor: "collectives.md#intermediate-pick-one", quote: "`zahelanx` only names Ahelan and associates; it calls no one.", why: "a practice answer" },
    ],
    pending: [],
  },
  summaries: {
    judged: ["plurality.md"],
    noise: [
      { anchor: "plurality.md#associative", quote: "Cue: `-x` ≈ the set built on the word.", why: "a memory cue restating the first sentence's rule" },
      { anchor: "plurality.md#person-role-x", quote: "English *we*: listener in → `ayan` / `ayanx`; listener out → `uwenx`.", why: "advice on rendering English *we*; the readings of these forms are the rules of the sentences before it" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
