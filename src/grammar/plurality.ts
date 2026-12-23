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
      id: "word.plural.subject",
      shape: "word",
      summary: "-x on /z/",
      slots: [{ roles: ["subject"] }],
      reads: {
        class: "label",
        classKey: "word:plural",
        classNote:
          "On a first mention of a kind (`-lx`, `-mx`) the set is an indefinite group, `values.group`. On a verb it is collective (`collectives.md#verbs-v`), and where its subject names one, others the clause leaves unnamed share the act, `values.coAgents`. On a role pointer whose part held a joined list the set is that whole list as one group, with no associates, `values.group` `list`. On a name that an earlier `a`-joined list in the conversation holds, the associates are that group, so the set is the list (`anaphor:group`)",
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
        { anchor: "collectives.md#associate-set-resolution", quote: "`-x` leaves membership open unless said." },
        { anchor: "collectives.md#associate-set-resolution", quote: "*not you* = speaker `-x` (`zuwenx vowurol.`)" },
        { anchor: "collectives.md#associate-set-resolution", quote: "Else the listener guesses in order: a group already named in the conversation" },
        { anchor: "collectives.md#adjectives-g", quote: "Who is in the set = `-x` on the noun." },
        { anchor: "collectives.md#where-x-sits", quote: "`-x` and a count can combine (`zogozelx gragel`)." },
        { anchor: "plurality.md#person-role-x", quote: "In Ageben you put `-x` on the speaker and listener roots, `uwe` (*I*) and `awa` (*you*), and each root's place in the conversation decides who is in the set" },
        { anchor: "collectives.md#associate-set-resolution", quote: "Ageben [`-x`](/plurality#associative) on a name is the same: who counts as an associate is **open** unless you say." },
        { anchor: "collectives.md#adjectives-g", quote: "For *red books*, put `-x` on the noun and leave the color word plain, since each book is red on its own:" },
      ],
      accept: [
        { text: "zazozonx vowurol.", teach: true },
        { text: "zogozelx vehohel.", teach: true },
        { text: "zazozorx vehohel.", teach: true },
        { text: "zazozon vowurol. zwuzerx vehohel.", teach: true },
        { text: "zuwenx vehohel.", teach: true },
        { text: "zayanx vowurol.", teach: true },
        "zazozon zalazun zal vowurol. zwuzerx vehohel.",
        "zazozon zalazun zal vowurol. zazozonx veruvol.",
        { text: "zanalx gerulol.", teach: true },
        { text: "zogozelx gragel", teach: true },
      ],
      reject: [],
      differ: [
        ["zogozel vehohel.", "zogozelx vehohel."],
        ["zazozon vowurol.", "zazozonx vowurol."],
        ["zazozon zalazun zal vowurol. zwuzer vehohel.", "zazozon zalazun zal vowurol. zwuzerx vehohel."],
      ],
    },
    // ---- a name's `-x` bound to a group already named that holds the name (`bindNamedGroup`, resolve.ts) ----
    // The resolve stage binds the name to the latest earlier `a`-joined list with the name among its members, by its
    // join word; the reader reads it as the pointer `-x` over that list (`pronoun`, read-terms.ts).
    {
      id: "resolve.group.bound",
      shape: "word",
      summary: "name -x binds its associates to a joined list already named that holds the name",
      anaphor: { kind: "group", side: "bound" },
      slots: [{ roles: ["subject", "object", "extraNoun"], endings: ["named"], plural: true }],
      reads: {
        class: "link",
        classNote: "A name's `-x` whose associates are a group already named in the conversation: the latest earlier `a`-joined list that holds the name, as one group with the name in it, `values.group` `list`. With no such list the associates stay open",
      },
      status: "allowed",
      cite: [
        { anchor: "collectives.md#associate-set-resolution", quote: "Else the listener guesses in order: a group already named in the conversation" },
        { anchor: "collectives.md#associate-set-resolution", quote: "A list you joined earlier is a group already named." },
      ],
      accept: [{ text: "zazozon zalazun zal vowurol. zazozonx veruvol.", teach: true }, "zazozon zalazun zal vowurol. zahelan dazozonx vayebel."],
      reject: [],
    },
    {
      id: "word.plural.object",
      shape: "word",
      summary: "-x on /d/",
      slots: [{ roles: ["object"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [{ anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." }, { anchor: "plurality.md#associative", quote: "You put `-x` on the word whose group it is, whatever its role." }, { anchor: "plurality.md#person-role-x", quote: "Role letter as usual: direct object `duwenx`, `dawanx`, `dayan`." }, { anchor: "plurality.md#person-role-x", quote: "As a direct object they are `duwenx`, `dawanx` and `dayan`." }],
      accept: [
        { text: "zazozon dodozelx vayebel.", teach: true },
        { text: "zazozon dobevamx vayebel.", teach: true },
        { text: "zazozon duwenx vayebel.", teach: true },
        { text: "zazozon dawanx vayebel.", teach: true },
      ],
      reject: [],
    },
    {
      id: "word.plural.extraNoun",
      shape: "word",
      summary: "-x on /b/",
      slots: [{ roles: ["extraNoun"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [{ anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." }, { anchor: "plurality.md#associative", quote: "You put `-x` on the word whose group it is, whatever its role." }, { anchor: "plurality.md#associative", quote: "`-x` goes on the word whose group it is, in any role (`balazunx`)." }],
      accept: [{ text: "zazozon vezuyol balazunx.", teach: true }],
      reject: [],
    },
    {
      id: "word.plural.verb",
      shape: "word",
      summary: "collective -x on /v/",
      taughtAt: "collectives.md#verbs-v",
      slots: [{ roles: ["verb"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "collectives.md#verbs-v", quote: "Put `-x` on the verb, after its ending, when the event is one shared act (a **collective** act)." },
        { anchor: "collectives.md#verbs-v", quote: "That's why `-x` on the verb adds no associates to a plain name:" },
        { anchor: "collectives.md#verbs-v", quote: "Azozon is the only one named here, and still this is no solo, because unnamed others share the act." },
        { anchor: "collectives.md#verbs-v", quote: "So a plain `-r` resume after a collective verb resumes the action only, and leaves open whether the new subject sang together or separately:" },
        { anchor: "collectives.md#intermediate-fix-it", quote: "**-x** on the noun says who is in the group; on the verb it only says Ahelan sang jointly." },
        { anchor: "collectives.md#verbs-v", quote: "`-x` on a verb, after its ending = collective: one shared act." },
        { anchor: "collectives.md#verbs-v", quote: "No verb `-x` → a group subject leaves open together or separately (`zazozonx vozuyel.` vs `zazozonx vozuyelx.`), with a counted object too." },
        { anchor: "collectives.md#verbs-v", quote: "Noun `-x` = who is in the group; verb `-x` = they did it as one act." },
        { anchor: "collectives.md#verbs-v", quote: "Named person + verb `-x` = joint doing, unnamed others share the act, not a solo (`zazozon vozuyelx.`); it adds no associates to the name." },
        { anchor: "collectives.md#verbs-v", quote: "Group-kind singular + verb `-x` = the group acts as one unit (`zuvayal vowurolx.`)." },
        { anchor: "collectives.md#verbs-v", quote: "Set subject + counted object, same rule: no verb `-x` → apiece or total left open (`zazozon zalazun zal dogozelx gragel vayebel.`); verb `-x` → the count is the total for one shared act (`zazozon zalazun zal dogozelx gragel vayebelx.`)." },
        { anchor: "collectives.md#verbs-v", quote: "A resume drops the marking after the stem, so a plain `-r` after a collective verb resumes the action only and leaves together or separately open (`zazozon vozuyelx. zalazun vozuyer.` = Alazun sings too); `-rx` on `/v/` keeps it collective (`zazozon vozuyelx. zalazun vozuyerx.` = still as one shared act)." },
        { anchor: "universals-domains.md#universals-domains-generics", quote: "Plain verb = one by one (`zual gogozel vehohel.` = each cat sits); all together = collective `-x` on the verb (`zual gogozel vehohelx.`)." },
        { anchor: "universals-domains.md#universals-domains-generics", quote: "When they all act together, put [collective `-x`](/plurality) on the verb, the ending that marks one shared act: `zual gogozel vehohelx.` is *all the cats sit together*." },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a verb is taught later at collectives.md#verbs-v, which shows its witnesses.",
      },
      accept: [
        { text: "zazozonx vozuyelx.", teach: true },
        { text: "zazozon vozuyelx.", teach: true },
        { text: "zuvayal vowurolx.", teach: true },
        { text: "zahelan vozuyelx.", teach: true },
        { text: "zazozon zalazun zal dogozelx gragel vayebel.", teach: true },
        { text: "zazozon zalazun zal dogozelx gragel vayebelx.", teach: true },
        { text: "zual gogozel vehohelx.", teach: true },
      ],
      reject: [],
      differ: [
        ["zazozon vozuyelx. zalazun vozuyer.", "zazozon vozuyelx. zalazun vozuyerx."],
        ["zazozon vozuyel.", "zazozon vozuyelx."],
        ["zazozonx vozuyel.", "zazozonx vozuyelx."],
        ["zazozonx vozuyel.", "zazozon vozuyelx."],
        ["zazozon zalazun zal dogozelx gragel vayebel.", "zazozon zalazun zal dogozelx gragel vayebelx."],
      ],
    },
    {
      id: "word.plural.adjective",
      shape: "word",
      summary: "collective -x on /ɡ/",
      taughtAt: "collectives.md#adjectives-g",
      slots: [{ roles: ["adjective"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "collectives.md#adjectives-g", quote: "Put `-x` on the adjective, after its ending, when the property holds of the noun's group as one unit." },
        { anchor: "collectives.md#adjectives-g", quote: "With `-x`, a pile can be heavy when no single box is." },
        { anchor: "collectives.md#adjectives-g", quote: "`-x` on an adjective, after its ending = collective: the property holds of the noun's group as one unit, so a pile can be heavy when no single box is." },
        { anchor: "collectives.md#adjectives-g", quote: "No `-x` → open whether it holds of each member or of the whole pile (`zavonalx garolem.` vs `zavonalx garolemx.`)." },
        { anchor: "collectives.md#adjectives-g", quote: "`-rx` on `/ɡ/` resumes a prior collective adjective." },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on an adjective is taught later at collectives.md#adjectives-g, which shows its witness.",
      },
      accept: [{ text: "zavonalx garolemx.", teach: true }, "zavonalx garolemx. zanalx garolerx."],
      reject: [],
      differ: [
        ["zavonalx garolem.", "zavonalx garolemx."],
        ["zavonalx garolemx. zanalx garoler.", "zavonalx garolemx. zanalx garolerx."],
      ],
    },
    {
      id: "word.plural.act",
      shape: "word",
      summary: "-x on a vocative",
      taughtAt: "collectives.md#vocatives-y",
      slots: [{ roles: ["act"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "collectives.md#vocatives-y", quote: "To call a group at the start of a turn, put `-x` on the call word (the vocative, `/y/`) after its ending, the same way you mark associates on a noun." },
        { anchor: "collectives.md#vocatives-y", quote: "When you have no name to use, **`yawanx`** calls the people you are addressing now:" },
        { anchor: "collectives.md#vocatives-y", quote: "group call at the start of a turn = `-x` on the call word (vocative, `/y/`) after its ending, as on a noun; it names who you are talking to as the set built on the call word (plurality#associative; `yazozon.` vs `yazozonx.`)." },
        { anchor: "collectives.md#vocatives-y", quote: "`-nx` = a name, or a kind as a title, and associates; `-rx` = as on a resume, prior addressee and associates (`yazozon. yazozorx.`); `yawanx` = current addressees, no name." },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a call is taught later at collectives.md#vocatives-y, which shows its witnesses.",
      },
      accept: [{ text: "yazozonx.", teach: true }, { text: "yogozenx.", teach: true }, { text: "yawanx.", teach: true }, { text: "yazozon. yazozorx.", teach: true }],
      reject: [],
      differ: [["yazozon.", "yazozonx."]],
    },
    {
      id: "word.plural.joiner",
      shape: "word",
      summary: "-x on a topic word",
      taughtAt: "topic.md#topic-groups",
      slots: [{ roles: ["joiner"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "topic.md#topic-groups", quote: "`-x` on the topic word makes the [group](/plurality#associative) the topic (`xazozonx`, `xodozelx`), and `xazozorx` returns to the group." },
        { anchor: "topic.md#topic-groups", quote: "`-x` as in plurality.md#associative: on the topic word the group is the topic (`xazozonx`, `xodozelx`; `xazozorx` returns to the group); `zalen` then = the group (`xazozonx zalen vowurol.`)." },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a topic word is taught later at topic.md#topic-groups, which shows its witness.",
      },
      accept: ["xazozonx zazozon vowurol.", { text: "xodozelx zazozon dalen vayebel.", teach: true }, "xazozonx zalen vowurol. xazozorx zalen vehohel."],
      reject: [],
    },
    {
      id: "word.plural.stance",
      shape: "word",
      summary: "-x on a holder",
      taughtAt: "holder.md#naming-a-holder",
      slots: [{ roles: ["stance"] }],
      reads: { class: "label", classKey: "word:plural" },
      status: "allowed",
      cite: [
        { anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." },
        { anchor: "holder.md#naming-a-holder", quote: "The holder word ends the way a noun for that person would:" },
      ],
      noTeaching: {
        "plurality.md#associative": "plurality.md#associative states the base rule every -x row shares (no -x means one); -x on a holder is taught later at holder.md#naming-a-holder, which shows its witnesses.",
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
      slots: [{ roles: ["adjective"] }],
      sharedAfter: { series: "parser.JOIN_SERIES", root: "and" },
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
        { anchor: "collectives.md#intermediate-pick-one", quote: "A plain adjective after an *and*-list applies to each member; **-x** would make them heavy only together." },
        { anchor: "collectives.md#adjectives-g", quote: "After nouns joined into a list with `a`: one plain `/ɡ/` word applies to each member; with `-x` it applies to the list as one unit (`zavonal zuwal zal garolem.` vs `zavonal zuwal zal garolemx.`)." },
        { anchor: "collectives.md#adjectives-g", quote: "**Related form:** who is in the set uses [`-x` on the noun](/plurality#associative)." },
      ],
      accept: [{ text: "zavonal zuwal zal garolemx.", teach: true }, { text: "zadorol zehorol zal garolemx.", teach: true }],
      reject: [],
      differ: [["zavonal zuwal zal garolem.", "zavonal zuwal zal garolemx."]],
    },

    // ---- *each other*: root `ewu` on `/h/` after a joined subject (`eachOtherRelations`, read.ts; row 78) ----
    // The detail stays a `unit:adverb` adverb of the claim; the reader marks it `values.role` `reciprocal`.
    {
      id: "reciprocal.each",
      shape: "word",
      slots: [{ roles: ["adverb"], root: "ewu", endings: ["abstract", "concrete"], plural: false, notBl: true }],
      reads: {
        class: "detail:adverb",
        classKey: "reading:reciprocal",
        classNote:
          "After a subject joined with `a`, with no `bl-` word: the act runs between the members, `values.role` `reciprocal` on the `unit:adverb` detail. `-l` every ordered pair of distinct members; `-m` both ways in general, which for two members is each to the other",
      },
      solve: {
        fn: "reciprocalOf",
        rules: [{ head: "holds(M)", body: ["holds(T)", "on(Id)"], kind: "holds" }],
        table: {
          row: 78,
          title: "Each other: each ordered pair of a joined subject's members",
          keys: "`reading:reciprocal` (`unit:adverb`, role `reciprocal`)",
          anchors: "`collectives.md#reciprocal`",
          program:
            "A derived claim M holds wherever the claim's own term T does, as row 76's do. After a joined subject of names, with a verb and no object: `hewul` (`zazozon zalazun zahelan zal vayebel hewul.`) gives, for each ordered pair A ≠ B, M the clause with A as its subject and B as its object, without the word (`zazozon dalazun vayebel.`); `hewum` gives the same for two members (`zazozon zalazun zal vayebel hewum.`) and no pair for three or more, whose claim keeps the word in its term. Not written under a denial, a universal, a holder's view or a say word, or for a rank list or a verb join",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "collectives.md#reciprocal", quote: "For *each other*, join the people in `/z/` and add **`hewum`** after the verb." },
        { anchor: "collectives.md#reciprocal", quote: "The root is `ewu` *reciprocity*: each one does it to the others." },
        { anchor: "collectives.md#reciprocal", quote: "`-m` is the everyday *each other* / *one another*, where it only has to go both ways in general." },
        { anchor: "collectives.md#reciprocal", quote: "With `-l`, **`hewul`** is strictly pairwise: every one of them does it to every other one." },
        { anchor: "collectives.md#reciprocal", quote: "*each other* = join the people in `/z/` + `hewum` after the verb (`zazozon zalazun zal vayebel hewum.`); root `ewu` *reciprocity*: each one does it to the others." },
        { anchor: "collectives.md#reciprocal", quote: "`-m` `hewum` = everyday *each other* / *one another*, it only has to go both ways in general; `-l` `hewul` = strictly pairwise, every one of them does it to every other one." },
      ],
      accept: [
        { text: "zazozon zalazun zal vayebel hewum.", teach: true },
        { text: "zazozon zalazun zahelan zal vayebel hewum.", teach: true },
        { text: "zazozon zalazun zahelan zal vayebel hewul.", teach: true },
      ],
      reject: [],
      differ: [["zazozon zalazun zahelan zal vayebel hewum.", "zazozon zalazun zahelan zal vayebel hewul."]],
    },

    // ---- `awanx`: everyone this turn addresses (`buildHeadTerm`, read-terms.ts). No field says *plural* ----
    // A `yawanx` call names no one: its party is the listener term, with this link (`copyScope`, read-context.ts), and
    // no *you* resolves to it (`pointBackLinks`, read.ts).
    {
      id: "link.addressees",
      shape: "predicate",
      slots: [{ set: "closed.pronoun", root: "youAll" }],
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
        { anchor: "collectives.md#addressing-several-people", quote: "listener root + associative `-x` = `awanx`, everyone this turn addresses = everyone the turn's calls named + anyone you were already addressing (`zawanx vehohel.`; `yazozon yalazun zawanx vehohel.`); a later call adds, never replaces (`yazozon. zawan vowurol. yalazun. zawanx vehohel.` = Azozon and Alazun)" },
      ],
      accept: [{ text: "zawanx vehohel.", teach: true }, { text: "yazozon yalazun zawanx vehohel.", teach: true }, { text: "yazozon. zawan vowurol. yalazun. zawanx vehohel.", teach: true }, "yazozon. yawanx. zawanx vehohel.", { text: "zawanx vowurol.", teach: true }, { text: "yawanx.", teach: true }],
      reject: [],
    },

    // ---- soft *we*: the handshake root on `-m` in a noun role (`isSoftWe`, classify.ts; `buildHeadTerm`, read-terms.ts) ----
    // The reader gives the turn's *we*, as `zayan`, with the hedge as a value; never a first mention of a kind.
    {
      id: "word.softWe",
      shape: "word",
      slots: [{ roles: ["subject", "object", "extraNoun"], set: "closed.pronoun", root: "softWe" }],
      reads: {
        class: "label",
        classKey: "word:softWe",
        classNote: "The turn's *we*, as `zayan` reads, with `values.hedge` `share`: the speaker hedges whether the listener really shares the act",
        values: { hedge: "share" },
      },
      solve: {
        fn: "softWeRows",
        rules: [{ head: "holds(may(T))", body: ["on(Id)"], kind: "holds" }],
        table: {
          row: 95,
          title: "Soft *we* claims your own part",
          keys: "`word:softWe` (label), the `we` term with `values.hedge` `share` (`zayam`, `dayam`, `bayam`)",
          anchors: "`collectives.md#addressing-several-people`",
          program: "The claim is written with the speaker's own term in the place of *we*, by the row that writes it with `zuwen`, and `may(T)` stands beside it, `T` the claim with *we* as `zayan` writes it (`zayam vowurol.`, said by `a` to Azozon: `owuro(z(sp(\"a\")))` and `may(owuro(z(we(azozo,sp(\"a\")))))`). So *do I walk?* is *yes* and *do we walk?* is *unknown*. A denied claim is denied of the speaker, `neg(T)` in both. In a question the word is `zayan`. Left, as `noRow word:softWe`: the word beside a frame other than MAY, under a holder or a say word, and in a sentence that is a term (after `darl`, in an *or* sentence)",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "collectives.md#addressing-several-people", quote: "It's a claim about you and a guess about the listener: you do walk, and whether they walk too stays open." },
        { anchor: "collectives.md#addressing-several-people", quote: "`zayam vowurol.` → that you walk is claimed, that the listener walks too is left open (`zayan vowurol.` claims both)." },
        { anchor: "collectives.md#addressing-several-people", quote: "*Shall we*, which includes the listener, is still `aya`, and soft **`zayam`** hedges whether you really share the act." },
        { anchor: "collectives.md#addressing-several-people", quote: "Inclusive *shall we* is still `aya`; soft `zayam` hedges whether you really share the act." },
      ],
      accept: [{ text: "zayam vowurol.", teach: true }, "zazozon dayam vayebel."],
      reject: [],
      differ: [["zayan vowurol.", "zayam vowurol."]],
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
      seats: ["subject", "object", "extraNoun", "verb", "adjective", "act"],
      status: "allowed",
      message: "-x is unused on /w/, /h/, /th/, and the published /x/ linkers",
      messageAt: "plurality.md#associative",
      cite: [
        { anchor: "collectives.md#where-x-sits", quote: "The table adds the rest of the words that take it:" },
        { anchor: "collectives.md#where-x-sits", quote: "On a verb or an adjective, `-x` doesn't say who is in the group." },
        { anchor: "collectives.md#where-x-sits", quote: "on each, `-x` = the set built on the word (plurality#associative)." },
        { anchor: "collectives.md#where-x-sits", quote: "The word stands for the set: nouns `/z/` `/d/` `/b/` (anchor + associates on a name / resume / role pointer; some of the kind on `-lx` / `-mx`, `zodozelx` = some dogs), a topic word `/x/` (`xazozonx`, the group is the topic) and a holder (the view of a person and their associates), which take it as a noun does, vocatives `/y/` (group address), person-role specials (`uwenx` speaker's people, `awanx` address set, an exception), join `-rx` (`zarx vowurol.` = some of them walk)." },
        { anchor: "collectives.md#where-x-sits", quote: "Does not say who is in the group, takes the set as one unit: `/v/`…`-x` = collective event, one shared act; `/ɡ/`…`-x` = collective property, the set as one pile." },
        { anchor: "collectives.md#where-x-sits", quote: "Inner words of a non-opaque span take `-x` for a group reference inside the span" },
      ],
      accept: ["zazozonx vowurol.", "zazozon vowurolx.", "zodozelx garolemx.", { text: "yogozenx.", teach: true }, "xazozonx zazozon vowurol.", "zalazun theyomazozonx vudurul.", "zarx vowurol.", "zazozon vezuyol d[zazozonx vowurol.]"],
      reject: ["zazozon vowurol hurolx.", "zazozon wowurolx vowurol.", "zazozon thomamx vowurol."],
    },
    {
      id: "reserved.pluralOnPos",
      shape: "word",
      complementOf: "pluralOnPos",
      slotsList: "rejected",
      slots: [{ roles: ["adverb", "nextDescriber"] }, { roles: ["joiner"], set: "parser.LINKER_ENGLISH" }],
      status: "open",
      note: "An adverb, a degree word, or a linker names no group.",
      advice: "Put `-x` on the noun whose group it is, or on the `/v/` or `/ɡ/` word for a collective act or property.",
      cite: [{ anchor: "collectives.md#associate-set-resolution", quote: "The six [sentence linkers](sentence-linkers.md#sentence-linkers) take no `-x`." }, { anchor: "collectives.md#associate-set-resolution", quote: "A topic word takes `-x` like any noun (`xazozonx`); the published linkers take none." }],
      accept: ["xazozonx zazozon vowurol."],
      reject: ["zazozon vowurol hurolx.", "zazozon wowurolx vowurol.", "xahomx zazozon vowurol."],
    },
    {
      // A holder on `/th/` takes `-x` (`theyomazozonx`): the code's `holder` exception, which no field holds.
      id: "reserved.pluralStance",
      shape: "word",
      complementOf: "pluralOnPos",
      predicate: "enforceWord",
      slots: [{ roles: ["stance"] }],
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
      slots: [{ roles: ["act"], endings: ["concrete", "abstract"], plural: true }],
      slotsList: "rejected",
      status: "open",
      note: "An interjection addresses no one.",
      advice: "Turn the kind into a title in `-n` and call it (`yogozenx`).",
      message: "-x on /y/ goes on a vocative (-n / -r), not an interjection",
      cite: [{ anchor: "collectives.md#vocatives-y", quote: "An interjection (`-l` / `-m`) calls no one, so it takes no `-x`." }, { anchor: "collectives.md#vocatives-y", quote: "A call ends in `-n` (or resumes with `-r`) → a kind you address takes `-n` as a title (`yogozenx.` = hey, cats)." }, { anchor: "collectives.md#vocatives-y", quote: "An interjection (`-l` / `-m`) calls no one → no `-x`." }],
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
      { anchor: "collectives.md#reciprocal", quote: "**Compare with:** `thewum blarl` on `/th/` is *if and only if* ([causation](/causation#only-if)).", why: "compares another page's form" },
      { anchor: "collectives.md#reciprocal", quote: "On `/h/` with no `/b/`, the same root is *each other*.", why: "the overlay family's reading of the root" },
      { anchor: "collectives.md#adjectives-g", quote: "A character trait is likewise a plain `/ɡ/` word, plus `hual` *always*.", why: "usage advice: no form is ruled out" },
      { anchor: "collectives.md#where-x-sits", quote: "An [opaque](/spans#loans) span is taken exactly as spelled, so its inside isn't read as Ageben words and has no `-x` to read.", why: "the spans family's rule" },
      { anchor: "collectives.md#intermediate-pick-one", quote: "`zahelanx` only names Ahelan and associates; it calls no one.", why: "a practice answer" },
    ],
    pending: [],
  },
  summaries: {
    judged: ["plurality.md", "collectives.md"],
    noise: [
      { anchor: "plurality.md#associative", quote: "Cue: `-x` ≈ the set built on the word.", why: "a memory cue restating the first sentence's rule" },
      { anchor: "plurality.md#person-role-x", quote: "English *we*: listener in → `ayan` / `ayanx`; listener out → `uwenx`.", why: "advice on rendering English *we*; the readings of these forms are the rules of the sentences before it" },
      { anchor: "collectives.md#verbs-v", quote: "*Three times* = a number under `/h/`; *always* = `hual`.", why: "points to other pages' forms (a count under `/h/` on numbers.md, `hual` on restrictors.md); no `-x` form is ruled out" },
      { anchor: "collectives.md#reciprocal", quote: "`thewum blarl` on `/th/` = *if and only if*; on `/h/` with no `/b/` the same root = *each other*.", why: "a compare-with pointer to causation.md#only-if; the `/h/` reading is this section's first sentence" },
      { anchor: "collectives.md#adjectives-g", quote: "`zuvayal gagalam` = the family is vast, group-level size with no `-x`.", why: "the plain predicate rule (`sentence.unit.predicate`) on a noun that names one group; it rules out no form" },
      { anchor: "collectives.md#adjectives-g", quote: "*Red books* = `-x` on the noun, color plain (`zanalx gerulol.`); a character trait = plain `/ɡ/` + `hual`, no `-x` (`zazozon gugowul hual.` = Azozon is always quiet).", why: "advice on rendering *red books* and a character trait with the plain noun `-x` and adjective forms; it rules out no form" },
      { anchor: "collectives.md#addressing-several-people", quote: "*You and I* = `aya`; *Azozon and associates* = name + `-x`.", why: "a compare-with pointer: `aya` and name + `-x` are the rules of plurality.md#person-role-x and plurality.md#associative, which `word.plural.subject` backs" },
    ],
    pending: [
      { anchor: "collectives.md#associate-set-resolution", quote: "→ the obvious group in the scene (this meeting, this household) → open, the listener may or may not be in it.", why: "a name's `-x` binds to an earlier joined list that holds the name (`resolve.group.bound`); with none its associates stay unbound, and no input the engine models names *the obvious group in the scene*, so no row states the scene step before the open one" },
    ],
  },
} satisfies GrammarFile;
