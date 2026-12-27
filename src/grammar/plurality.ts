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
        { anchor: "collectives.md#where-x-sits", quote: "`-x` and a count can combine (`zogozelx gragel`)." },
        { anchor: "plurality.md#person-role-x", quote: "In Ageben you put `-x` on the speaker and listener roots, `uwe` (*I*) and `awa` (*you*), and each root's place in the conversation decides who is in the set, so the word says whether the listener is in it." },
        { anchor: "collectives.md#associate-set-resolution", quote: "Ageben [`-x`](/plurality#associative) on a name is the same: who counts as an associate is **open** unless you say." },
        { anchor: "collectives.md#adjectives-g", quote: "For *red books*, put `-x` on the noun and leave the color word plain, since each book is red on its own:" },
      ],
      agentText: [
        { anchor: "plurality.md#associative", says: "no `-x`{data-form=form.pluralMark.plural} → one person or thing; `-x`{data-form=form.pluralMark.plural} after the ending = the set built on the word.", name: "no-one-person" },
        { anchor: "plurality.md#associative", says: "On a referent (name, resume, role pointer) = the anchor + its associates; on a kind (first mention `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural}) = some of the kind.", name: "on-referent-name" },
        { anchor: "plurality.md#associative", says: "Name `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} = the anchor + nearby associates (family, coworkers, unit, household), unlisted, set by the conversation and situation: `zazozon vowurol.` = Azozon walks; `zazozonx vowurol.` = Azozon and associates walk.", name: "name-anchor-nearby" },
        { anchor: "plurality.md#associative", says: "A group with its own name (*Team Alpha*) = one named thing → plain `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} = that group as anchor + the people around it.", name: "group-with-its" },
        { anchor: "plurality.md#associative", says: "Resume `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} = the earlier one as anchor: a prior group, or a prior person + associates (`zazozor` Azozon alone, `zazozorx` Azozon and associates); role pointer `-x`{data-form=form.pluralMark.plural} the same (`zazozon vowurol. zwuzerx vehohel.`).", name: "resume-earlier-one" },
        { anchor: "plurality.md#associative", says: "Exception: a pointer `-x`{data-form=form.pluralMark.plural} over a part that held a joined list = the whole list as one group.", name: "exception-pointer-over" },
        { anchor: "plurality.md#associative", says: "Kind `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural} = indefinite group: a set of that kind in this situation, no anchor, no associates (`zogozel vehohel.` = a cat sits; `zogozelx vehohel.` = some cats sit; `zazozon dobevamx vayebel.` = sees some problems); never the kind in general.", name: "kind-indefinite-group" },
        { anchor: "plurality.md#person-role-x", says: "`-x`{data-form=form.pluralMark.plural} on the speaker and listener roots; each root's place in the conversation fixes who is in the set, so the word says whether the listener is in it (clusivity).", name: "on-speaker-and" },
        { anchor: "plurality.md#person-role-x", says: "`uwenx` follows the rule = the speaker + the speaker's people, listener out (`zuwenx vehohel.`).", name: "follows-rule-speaker" },
        { anchor: "plurality.md#person-role-x", says: "Listener in → `ayan`, you and I, no `-x`{data-form=form.pluralMark.plural} (`zayan vowurol.`); `ayanx` = both + their shared people beyond this conversation (`zayanx vowurol.`).", name: "listener-in-you" },
        { anchor: "collectives.md#associate-set-resolution", says: "`-x`{data-form=form.pluralMark.plural} leaves membership open unless said.", name: "leaves-membership-open" },
        { anchor: "collectives.md#associate-set-resolution", says: "Else the listener guesses in order: a group already named in the conversation → the obvious group in the scene (this meeting, this household) → open, the listener may or may not be in it.", name: "else-listener-guesses", pending: "a name's `-x` binds to an earlier joined list that holds the name (`resolve.group.bound`); with none its associates stay unbound, and no input the engine models names *the obvious group in the scene*, so no row states the scene step before the open one" },
        { anchor: "collectives.md#associate-set-resolution", says: "Wrong reading would matter → say so: *you and I* = `aya` or a join; *not you* = speaker `-x`{data-form=form.pluralMark.plural} (`zuwenx vowurol.`) or the *except* hook `ul` (`zazozonx ul zawan vowurol.`).", name: "wrong-reading-would" },
        { anchor: "collectives.md#adjectives-g", says: "Who is in the set = `-x`{data-form=form.pluralMark.plural} on the noun." },
        { anchor: "collectives.md#where-x-sits", says: "A count = a number on `/ɡ/` (digitless `gral` = more than one; `gragel` = three); `-x`{data-form=form.pluralMark.plural} and a count can combine (`zogozelx gragel`)." },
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
      choose: [
        { anchor: "plurality.md#person-role-x", picks: [{ form: "`ayan` / `ayanx`", when: "*we*, the listener in" }, { form: "`uwenx`", when: "*we*, the listener out" }] },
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
        { anchor: "collectives.md#associate-set-resolution", quote: "A list you joined earlier is a group already named." },
      ],
      agentText: [
        { anchor: "collectives.md#associate-set-resolution", saidBy: "word.plural.subject#else-listener-guesses" },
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
      cite: [{ anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." }, { anchor: "plurality.md#associative", quote: "You put `-x` on the word whose group it is, whatever its role." }, { anchor: "plurality.md#person-role-x", quote: "As a direct object they are `duwenx`, `dawanx` and `dayan`." }],
      agentText: [
        { anchor: "plurality.md#person-role-x", says: "Role letter as usual: direct object `duwenx`, `dawanx`, `dayan`." },
      ],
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
      cite: [{ anchor: "plurality.md#associative", quote: "Without `-x`, a word means one person or thing." }, { anchor: "plurality.md#associative", quote: "You put `-x` on the word whose group it is, whatever its role." }],
      agentText: [
        { anchor: "plurality.md#associative", says: "`-x`{data-form=form.pluralMark.plural} goes on the word whose group it is, in any role (`balazunx`)." },
      ],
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
        { anchor: "universals-domains.md#universals-domains-generics", quote: "When they all act together, put [collective `-x`](/plurality) on the verb, the ending that marks one shared act: `zual gogozel vehohelx.` is *all the cats sit together*." },
      ],
      agentText: [
        { anchor: "collectives.md#verbs-v", says: "`-x`{data-form=form.pluralMark.plural} on a verb, after its ending = collective: one shared act.", name: "on-verb-after" },
        { anchor: "collectives.md#verbs-v", says: "No verb `-x`{data-form=form.pluralMark.plural} → a group subject leaves open together or separately (`zazozonx vozuyel.` vs `zazozonx vozuyelx.`), with a counted object too.", name: "no-verb-group" },
        { anchor: "collectives.md#verbs-v", says: "Noun `-x`{data-form=form.pluralMark.plural} = who is in the group; verb `-x`{data-form=form.pluralMark.plural} = they did it as one act.", name: "noun-who-is" },
        { anchor: "collectives.md#verbs-v", says: "Named person + verb `-x`{data-form=form.pluralMark.plural} = joint doing, unnamed others share the act, not a solo (`zazozon vozuyelx.`); it adds no associates to the name.", name: "named-person-verb" },
        { anchor: "collectives.md#verbs-v", says: "Group-kind singular + verb `-x`{data-form=form.pluralMark.plural} = the group acts as one unit (`zuvayal vowurolx.`).", name: "group-kind-singular" },
        { anchor: "collectives.md#verbs-v", says: "Set subject + counted object, same rule: no verb `-x`{data-form=form.pluralMark.plural} → apiece or total left open (`zazozon zalazun zal dogozelx gragel vayebel.`); verb `-x`{data-form=form.pluralMark.plural} → the count is the total for one shared act (`zazozon zalazun zal dogozelx gragel vayebelx.`).", name: "set-subject-counted" },
        { anchor: "collectives.md#verbs-v", says: "A resume drops the marking after the stem, so a plain `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} after a collective verb resumes the action only and leaves together or separately open (`zazozon vozuyelx. zalazun vozuyer.` = Alazun sings too); `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} on `/v/` keeps it collective (`zazozon vozuyelx. zalazun vozuyerx.` = still as one shared act).", name: "resume-drops-marking" },
        { anchor: "universals-domains.md#universals-domains-generics", says: "Plain verb = one by one (`zual gogozel vehohel.` = each cat sits); all together = collective `-x`{data-form=form.pluralMark.plural} on the verb (`zual gogozel vehohelx.`)." },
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
      choose: [
        { anchor: "collectives.md#verbs-v", picks: [{ form: "a number under `/h/`", when: "*three times*" }, { form: "`hual`", when: "*always*" }] },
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
      ],
      agentText: [
        { anchor: "collectives.md#adjectives-g", says: "`-x`{data-form=form.pluralMark.plural} on an adjective, after its ending = collective: the property holds of the noun's group as one unit, so a pile can be heavy when no single box is.", name: "on-adjective-after" },
        { anchor: "collectives.md#adjectives-g", says: "No `-x`{data-form=form.pluralMark.plural} → open whether it holds of each member or of the whole pile (`zavonalx garolem.` vs `zavonalx garolemx.`).", name: "no-open-whether" },
        { anchor: "collectives.md#adjectives-g", says: "`-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} on `/ɡ/` resumes a prior collective adjective.", name: "on-resumes-prior" },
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
      choose: [
        { anchor: "collectives.md#adjectives-g", name: "red-books-on", picks: [{ form: "`-x`{data-form=form.pluralMark.plural} on the noun, the color plain (`zanalx gerulol.`)", when: "*red books*" }, { form: "plain `/ɡ/` + `hual`, no `-x`{data-form=form.pluralMark.plural} (`zazozon gugowul hual.` = Azozon is always quiet)", when: "a character trait" }] },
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
      ],
      agentText: [
        { anchor: "collectives.md#vocatives-y", says: "group call at the start of a turn = `-x`{data-form=form.pluralMark.plural} on the call word (vocative, `/y/`) after its ending, as on a noun; it names who you are talking to as the set built on the call word (plurality#associative; `yazozon.` vs `yazozonx.`).", name: "group-call-at" },
        { anchor: "collectives.md#vocatives-y", says: "`-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} = a name, or a kind as a title, and associates; `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} = as on a resume, prior addressee and associates (`yazozon. yazozorx.`); `yawanx` = current addressees, no name.", name: "name-or-kind" },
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
      ],
      agentText: [
        { anchor: "topic.md#topic-groups", says: "`-x`{data-form=form.pluralMark.plural} as in plurality.md#associative: on the topic word the group is the topic (`xazozonx`, `xodozelx`; `xazozorx` returns to the group); `zalen` then = the group (`xazozonx zalen vowurol.`)." },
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
      truth: [
        { says: "{A} {B} zal {K}x.", truth: { all: [{ fact: "together", claim: { all: [{ isA: "K", who: "A" }, { isA: "K", who: "B" }] } }, { fact: "together", claim: { all: [{ isA: "K", who: "B" }, { isA: "K", who: "A" }] } }] }, cite: { anchor: "collectives.md#adjectives-g", quote: "With `-x`, it applies to the list as one unit: `zavonal zuwal zal garolemx.` is *the file-box and the tool are heavy together*." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "collectives.md#adjectives-g", quote: "With `-x`, it applies to the list as one unit: `zavonal zuwal zal garolemx.` is *the file-box and the tool are heavy together*." },
        { anchor: "collectives.md#intermediate-pick-one", quote: "A plain adjective after an *and*-list applies to each member; **-x** would make them heavy only together." },
        { anchor: "collectives.md#adjectives-g", quote: "**Related form:** who is in the set uses [`-x` on the noun](/plurality#associative)." },
      ],
      agentText: [
        { anchor: "collectives.md#adjectives-g", says: "After nouns joined into a list with `a`{data-form=parser.JOIN_SERIES.and}: one plain `/ɡ/` word applies to each member; with `-x`{data-form=form.pluralMark.plural} it applies to the list as one unit (`zavonal zuwal zal garolem.` vs `zavonal zuwal zal garolemx.`)." },
      ],
      accept: [{ text: "zavonal zuwal zal garolemx.", teach: true }, { text: "zadorol zehorol zal garolemx.", teach: true }],
      reject: [],
      differ: [["zavonal zuwal zal garolem.", "zavonal zuwal zal garolemx."]],
      reader: { says: [
        { anchor: "collectives.md#adjectives-g", says: "`zuvayal gagalam` = the family is vast, group-level size with no `-x`{data-form=form.pluralMark.plural}.", name: "family-is-vast" },
      ] },
    },

    // ---- *each other*: root `ewu` on `/h/` after a joined subject (`eachOtherRelations`, read-units.ts; row 78) ----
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
            "A derived claim M holds wherever the claim's own term T does, as row 76's do. After a joined subject of names, with a verb and no object: `hewul` (`zazozon zalazun zahelan zal vayebel hewul.`) gives, for each ordered pair A ≠ B, M the clause with A as its subject and B as its object, without the word (`zazozon dalazun vayebel.`); `hewum` gives the same for two members (`zazozon zalazun zal vayebel hewum.`) and no pair for three or more, whose claim keeps the word in its term. `hewul` also answers a question on `hewum` with *yes*, and never the other way round (`match()`). Not written under a denial, a universal, a holder's view or a say word, or for a rank list or a verb join",
        },
      },
      truth: [
        { says: "{A} {B} zam {P} hewum.", truth: { all: [{ does: "P", who: "A", to: "B" }, { does: "P", who: "B", to: "A" }] }, cite: { anchor: "collectives.md#reciprocal", quote: "`-m` is the everyday *each other* / *one another*, where it only has to go both ways in general." } },
        { says: "{A} {B} zam {P} hewul.", truth: { all: [{ does: "P", who: "A", to: "B" }, { does: "P", who: "B", to: "A" }, { fact: "pairwise", who: "A", to: "B", claim: { does: "P", who: "A" } }, { fact: "pairwise", who: "B", to: "A", claim: { does: "P", who: "B" } }] }, cite: { anchor: "collectives.md#reciprocal", quote: "With `-l`, **`hewul`** is strictly pairwise: every one of them does it to every other one." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "collectives.md#reciprocal", quote: "For *each other*, join the people in `/z/` and add **`hewum`** after the verb." },
        { anchor: "collectives.md#reciprocal", quote: "The root is `ewu` *reciprocity*: each one does it to the others." },
        { anchor: "collectives.md#reciprocal", quote: "`-m` is the everyday *each other* / *one another*, where it only has to go both ways in general." },
        { anchor: "collectives.md#reciprocal", quote: "With `-l`, **`hewul`** is strictly pairwise: every one of them does it to every other one." },
      ],
      agentText: [
        { anchor: "collectives.md#reciprocal", says: "*each other* = join the people in `/z/` + `hewum` after the verb (`zazozon zalazun zal vayebel hewum.`); root `ewu` *reciprocity*: each one does it to the others.", name: "each-other-join" },
        { anchor: "collectives.md#reciprocal", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} `hewum` = everyday *each other* / *one another*, it only has to go both ways in general; `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} `hewul` = strictly pairwise, every one of them does it to every other one.", name: "everyday-each-other" },
        { anchor: "collectives.md#reciprocal", says: "`thewum blarl` on `/th/` = *if and only if*; on `/h/` with no `/b/` the same root = *each other*.", name: "near-miss" },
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
        { anchor: "plurality.md#person-role-x", quote: "This is an exception to the [set built on the word](#associative): `awanx` is the people you address, not the listener and that person's associates.", exceptionTo: "word.plural.subject" },
      ],
      agentText: [
        { anchor: "plurality.md#person-role-x", says: "Exception to the set built on the word (#associative): `awanx` = address set, everyone you are talking to right now, speaker out, not the listener's associates (`zawan vowurol.` = you walk; `zawanx vowurol.` = you all walk).", name: "exception-to-set" },
        { anchor: "plurality.md#person-role-x", says: "*You and yours* (one listener + that person's people) → `-x`{data-form=form.pluralMark.plural} on the listener's name (`zalazunx vehohel.`); `awanx` = only the address set.", name: "you-and-yours" },
        { anchor: "collectives.md#addressing-several-people", says: "English *you* → one addressee = `awa` (`zawan vehohel.`); listener root + associative `-x`{data-form=form.pluralMark.plural} = `awanx`, everyone this turn addresses = everyone the turn's calls named + anyone you were already addressing (`zawanx vehohel.`; `yazozon yalazun zawanx vehohel.`); a later call adds, never replaces (`yazozon. zawan vowurol. yalazun. zawanx vehohel.` = Azozon and Alazun); no call at all → everyone else in the conversation; as for `awa`, anyone's goodbye ends it, an aside keeps the outer addressees, a quote has the quoted person's." },
      ],
      accept: [{ text: "zawanx vehohel.", teach: true }, { text: "yazozon yalazun zawanx vehohel.", teach: true }, { text: "yazozon. zawan vowurol. yalazun. zawanx vehohel.", teach: true }, "yazozon. yawanx. zawanx vehohel.", { text: "zawanx vowurol.", teach: true }, { text: "yawanx.", teach: true }],
      reject: [],
      choose: [
        { anchor: "collectives.md#addressing-several-people", picks: [{ form: "`aya`", when: "*you and I*" }, { form: "the name + `-x`{data-form=form.pluralMark.plural}", when: "*Azozon and associates*" }] },
      ],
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
          program: "The claim is written with the speaker's own term in the place of *we*, by the row that writes it with `zuwen`, and `may(T)` stands beside it, `T` the claim with *we* as `zayan` writes it (`zayam vowurol.`, said by `a` to Azozon: `owuro(z(sp(\"a\")))` and `may(owuro(z(we(azozo,sp(\"a\")))))`). So *do I walk?* is *yes* and *do we walk?* is *unknown*. A denied claim is denied of the speaker, `neg(T)` in both. In a question the word is `zayan`, and it is denied where the act is denied of the speaker. Left, as `noRow word:softWe`: the word beside a frame other than MAY, under a holder or a say word, and in a sentence that is a term (after `darl`, in an *or* sentence)",
        },
      },
      truth: [
        { says: "zayam {P}.", truth: { does: "P", who: "S" }, cite: { anchor: "collectives.md#addressing-several-people", quote: "It's a claim about you and a guess about the listener: you do walk, and whether they walk too stays open." }, asks: { truth: { all: [{ does: "P", who: "S" }, { count: "X", of: "people", is: { atLeast: 2 }, holds: { does: "P", who: "X" } }] }, cite: { anchor: "collectives.md#addressing-several-people", quote: "*Shall we*, which includes the listener, is still `aya`, and soft **`zayam`** hedges whether you really share the act." } } },
      ],
      status: "allowed",
      cite: [
        { anchor: "collectives.md#addressing-several-people", quote: "It's a claim about you and a guess about the listener: you do walk, and whether they walk too stays open." },
        { anchor: "collectives.md#addressing-several-people", quote: "*Shall we*, which includes the listener, is still `aya`, and soft **`zayam`** hedges whether you really share the act." },
      ],
      agentText: [
        { anchor: "collectives.md#addressing-several-people", says: "Inclusive *shall we* is still `aya`; soft `zayam` hedges whether you really share the act.", name: "inclusive-shall-we" },
        { anchor: "collectives.md#addressing-several-people", says: "`zayam vowurol.` → that you walk is claimed, that the listener walks too is left open (`zayan vowurol.` claims both).", name: "that-you-walk" },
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
      ],
      agentText: [
        { anchor: "collectives.md#where-x-sits", says: "all `-x`{data-form=form.pluralMark.plural} hosts; on each, `-x`{data-form=form.pluralMark.plural} = the set built on the word (plurality#associative).", name: "all-hosts-on" },
        { anchor: "collectives.md#where-x-sits", says: "The word stands for the set: nouns `/z/` `/d/` `/b/` (anchor + associates on a name / resume / role pointer; some of the kind on `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural}, `zodozelx` = some dogs), a topic word `/x/` (`xazozonx`, the group is the topic) and a holder (the view of a person and their associates), which take it as a noun does, vocatives `/y/` (group address), person-role specials (`uwenx` speaker's people, `awanx` address set, an exception), join `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} (`zarx vowurol.` = some of them walk).", name: "word-stands-for" },
        { anchor: "collectives.md#where-x-sits", says: "Does not say who is in the group, takes the set as one unit: `/v/`…`-x`{data-form=form.pluralMark.plural} = collective event, one shared act; `/ɡ/`…`-x`{data-form=form.pluralMark.plural} = collective property, the set as one pile.", name: "does-not-say" },
        { anchor: "collectives.md#where-x-sits", says: "Inner words of a non-opaque span take `-x`{data-form=form.pluralMark.plural} for a group reference inside the span; an opaque span's inside is not read as Ageben words.", name: "inner-words-of" },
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
      cite: [{ anchor: "collectives.md#associate-set-resolution", quote: "The six [sentence linkers](sentence-linkers.md#sentence-linkers) take no `-x`." }],
      agentText: [
        { anchor: "collectives.md#associate-set-resolution", says: "A topic word takes `-x`{data-form=form.pluralMark.plural} like any noun (`xazozonx`); the published linkers take none." },
      ],
      accept: ["xazozonx zazozon vowurol."],
      reject: ["zazozon vowurol hurolx.", "zazozon wowurolx vowurol.", "xahomx zazozon vowurol."],
    },
    {
      // A resume of a published linker, or of an earlier resume of one, is that linker again (`considerLinker`,
      // src/parse/resolve.ts); its own letters are a topic word's, which takes `-x`, so only the binding shows it.
      id: "reserved.pluralLinkerAgain",
      shape: "predicate",
      complementOf: "pluralOnPos",
      slots: [{ roles: ["joiner"], family: ["content"], plural: true }],
      bind: { kind: "content", state: "linkerGroup" },
      status: "open",
      note: "A linker's resume is the linker again, and it names no group.",
      advice: "Write it without the `-x`: `xahor` for `xahorx`.",
      cite: { anchor: "collectives.md#associate-set-resolution", quote: "A linker's resume takes none either: after `xahom`, write `xahor`, not `xahorx`." },
      agentText: [
        { anchor: "collectives.md#associate-set-resolution", says: "A linker's resume takes no `-x`{data-form=form.pluralMark.plural}: `xahor` after `xahom`, not `xahorx`.", name: "resume-no-group" },
      ],
      accept: ["zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.", "xazozonx zazozon vowurol. zalazun vezuvel. xazozorx zahelan vehohel."],
      reject: ["zalazun vuvuvul. xahom zazozon veruvol. xahorx zahelan vehohel.", "zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel. xahorx zalazun vezuvel."],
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
      cite: [{ anchor: "collectives.md#vocatives-y", quote: "An interjection (`-l` / `-m`) calls no one, so it takes no `-x`." }],
      agentText: [
        { anchor: "collectives.md#vocatives-y", says: "A call ends in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (or resumes with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) → a kind you address takes `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} as a title (`yogozenx.` = hey, cats).", name: "call-ends-in" },
        { anchor: "collectives.md#vocatives-y", says: "An interjection (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) calls no one → no `-x`{data-form=form.pluralMark.plural}.", name: "interjection-calls-no" },
      ],
      accept: [{ text: "yogozenx.", teach: true }],
      reject: ["yogozelx.", "yogozemx."],
    },
  ],
  prose: {
    judged: ["plurality.md", "collectives.md"],
    noise: [
      { anchor: "collectives.md#where-x-sits", quote: "person-role specials | speaker’s people / address set (an [exception](/plurality#person-role-x)) | *I and my people*; *you all*", why: "restates the address set, whose row cites plurality.md#person-role-x" },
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
  claimedPages: ["plurality.md"],
  claims: [
    { cite: { anchor: "plurality.md#associative", quote: "With `-x` added, they introduce an **indefinite group**: a set of that kind in this situation, with no anchor and no associates." }, works: "… vehohel.", fill: [{ group: "noun", as: "subject", only: [{ said: "With `-x` added", plural: true }, { said: "they introduce", endings: ["concrete", "abstract"] }] }] },
    { cite: { anchor: "plurality.md#associative", quote: "With `-x` added, they introduce an **indefinite group**: a set of that kind in this situation, with no anchor and no associates." }, given: "z…x vehohel.", follows: "z… vehohel.", fill: [{ group: "noun", as: "bare", only: [{ said: "they introduce", endings: ["concrete", "abstract"] }] }] },
    { cite: { anchor: "plurality.md#associative", quote: "With `-x` added, they introduce an **indefinite group**: a set of that kind in this situation, with no anchor and no associates." }, given: "z… vehohel.", notFollows: "z…x vehohel.", answer: "unknown", yesFrom: "z…x vehohel.", fill: [{ group: "noun", as: "bare", only: [{ said: "they introduce", endings: ["concrete", "abstract"] }] }] },
    { cite: { anchor: "plurality.md#associative", quote: "With `-x` added, they introduce an **indefinite group**: a set of that kind in this situation, with no anchor and no associates." }, given: "z… gerulol vowurol. z…x vehohel.", notFollows: "z… gerulol vehohel.", answer: "unknown", yesFrom: "z… gerulol vehohel.", fill: [{ group: "noun", as: "bare", only: [{ said: "they introduce", endings: ["concrete", "abstract"] }] }] },
    { cite: { anchor: "plurality.md#associative", quote: "With `-x` added, they introduce an **indefinite group**: a set of that kind in this situation, with no anchor and no associates." }, untestable: "That the set has no associates: no question of the solver asks who else is in a group." },
    { cite: { anchor: "plurality.md#associative", quote: "An abstract word works the same way with `-mx`:" }, works: "zazozon … vayebel.", fill: [{ group: "noun", as: "object", only: [{ said: "An abstract word works the same way with `-mx`", endings: ["abstract"], plural: true }] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "In Ageben you put `-x` on the speaker and listener roots, `uwe` (*I*) and `awa` (*you*), and each root's place in the conversation decides who is in the set, so the word says whether the listener is in it." }, works: "… vowurol.", fill: [{ group: "personPronoun", as: "subject", only: [{ said: "put `-x` on the speaker and listener roots", set: "closed.pronoun", roots: ["meAndMine", "youAll"] }] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "In Ageben you put `-x` on the speaker and listener roots, `uwe` (*I*) and `awa` (*you*), and each root's place in the conversation decides who is in the set, so the word says whether the listener is in it." }, given: "… vowurol.", follows: "zuwen vowurol.", fill: [{ set: "closed.pronoun", root: "meAndMine", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "In Ageben you put `-x` on the speaker and listener roots, `uwe` (*I*) and `awa` (*you*), and each root's place in the conversation decides who is in the set, so the word says whether the listener is in it." }, given: "… vowurol.", notFollows: "zawan vowurol.", answer: "unknown", yesFrom: "zawan vowurol.", fill: [{ set: "closed.pronoun", root: "meAndMine", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "In Ageben you put `-x` on the speaker and listener roots, `uwe` (*I*) and `awa` (*you*), and each root's place in the conversation decides who is in the set, so the word says whether the listener is in it." }, given: "… vowurol.", follows: "zawan vowurol.", fill: [{ set: "closed.pronoun", root: "youAll", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "In Ageben you put `-x` on the speaker and listener roots, `uwe` (*I*) and `awa` (*you*), and each root's place in the conversation decides who is in the set, so the word says whether the listener is in it." }, given: "… vowurol.", notFollows: "zuwen vowurol.", answer: "unknown", yesFrom: "zuwen vowurol.", fill: [{ set: "closed.pronoun", root: "youAll", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "If they aren't, use `uwenx`, which leaves the listener out in the same way that `awanx` leaves the speaker out." }, given: "… vowurol.", follows: "zuwen vowurol.", fill: [{ set: "closed.pronoun", root: "meAndMine", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "If they aren't, use `uwenx`, which leaves the listener out in the same way that `awanx` leaves the speaker out." }, works: "… vowurol.", fill: [{ group: "personPronoun", as: "subject", only: [{ set: "closed.pronoun", roots: ["meAndMine", "youAll"] }] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "If they aren't, use `uwenx`, which leaves the listener out in the same way that `awanx` leaves the speaker out." }, given: "… vowurol.", notFollows: "zawan vowurol.", answer: "unknown", yesFrom: "zawan vowurol.", fill: [{ set: "closed.pronoun", root: "meAndMine", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "If they aren't, use `uwenx`, which leaves the listener out in the same way that `awanx` leaves the speaker out." }, given: "… vowurol.", follows: "zawan vowurol.", fill: [{ set: "closed.pronoun", root: "youAll", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "If they aren't, use `uwenx`, which leaves the listener out in the same way that `awanx` leaves the speaker out." }, given: "… vowurol.", notFollows: "zuwen vowurol.", answer: "unknown", yesFrom: "zuwen vowurol.", fill: [{ set: "closed.pronoun", root: "youAll", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "English *you and yours* looks like a case for `awanx`, but `awanx` means only the address set, the people you're talking to." }, given: "… vehohel.", follows: "zawan vehohel.", fill: [{ set: "closed.pronoun", root: "youAll", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "English *you and yours* looks like a case for `awanx`, but `awanx` means only the address set, the people you're talking to." }, given: "yazozon. … vehohel.", follows: "zazozon vehohel.", fill: [{ set: "closed.pronoun", root: "youAll", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "English *you and yours* looks like a case for `awanx`, but `awanx` means only the address set, the people you're talking to." }, given: "… vehohel.", notFollows: "zalazunx vehohel.", answer: "unknown", yesFrom: "zalazunx vehohel.", fill: [{ set: "closed.pronoun", root: "youAll", roles: ["subject"] }] },
    { cite: { anchor: "plurality.md#person-role-x", quote: "English *you and yours* looks like a case for `awanx`, but `awanx` means only the address set, the people you're talking to." }, given: "yazozon. … vehohel.", notFollows: "zazozonx vehohel.", answer: "unknown", yesFrom: "zazozonx vehohel.", fill: [{ set: "closed.pronoun", root: "youAll", roles: ["subject"] }], pending: "after a call the solver takes `awanx` for the one called and that one's associates" },
    { cite: { anchor: "collectives.md#associate-set-resolution", quote: "**Compare with:** a [topic word](topic.md#topic-groups) takes `-x` like any noun (`xazozonx`, *now, about Azozon and associates*)." }, worksIn: "z… vowurol.", soWorksIn: "x… zalazun vezuyol.", fill: [{ group: "noun", as: "bare", only: [{ said: "takes `-x`", plural: true }] }], leftOut: ["pluralOnPos"] },
    { cite: { anchor: "collectives.md#associate-set-resolution", quote: "**Compare with:** a [topic word](topic.md#topic-groups) takes `-x` like any noun (`xazozonx`, *now, about Azozon and associates*)." }, works: "… zalazun vezuyol.", fill: [{ roles: ["joiner"], root: "azozo", endings: ["named"], plural: true }] },
    { cite: { anchor: "collectives.md#verbs-v", quote: "A `/v/` join word is a verb too, so it takes the same `-x`: `zayan varx.` is *we do something together*, and `zayan valx.` is *we do nothing together*." }, worksIn: "zayan ….", soWorksIn: "zayan …x.", fill: [{ group: "joinWord", as: "verb" }] },
    { cite: { anchor: "collectives.md#verbs-v", quote: "A `/v/` join word is a verb too, so it takes the same `-x`: `zayan varx.` is *we do something together*, and `zayan valx.` is *we do nothing together*." }, works: "zayan ….", fill: [{ group: "joinWord", as: "verb", only: [{ set: "parser.JOIN_SERIES", roots: ["and"], endings: ["concrete", "resume"], plural: true }] }] },
    { cite: { anchor: "collectives.md#adjectives-g", quote: "`-x` on `gorel` ([identity](/predication#identity)) works the same way: the group as one unit is the one that the `bl-` word names." }, worksIn: "zalazun … blagayul.", soWorksIn: "zalazun zazozon zal …x blagayulx.", fill: [{ set: "overlay.identity", root: "identity", roles: ["adjective"], plural: false, notGl: true }] },
    { cite: { anchor: "collectives.md#adjectives-g", quote: "`-x` on `gorel` ([identity](/predication#identity)) works the same way: the group as one unit is the one that the `bl-` word names." }, worksIn: "zazozon vowurol al ….", soWorksIn: "zalazun zazozon zal gorelx ….", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "collectives.md#adjectives-g", quote: "`-x` on `gorel` ([identity](/predication#identity)) works the same way: the group as one unit is the one that the `bl-` word names." }, untestable: "That it names the group and not each member: the solver has no reading of `-x` on `gorel` after a list yet, so what it says of a member shows nothing." },
    { cite: { anchor: "collectives.md#vocatives-y", quote: "To call a group at the start of a turn, put `-x` on the call word (the vocative, `/y/`) after its ending, the same way you mark associates on a noun." }, worksIn: "z… vowurol.", soWorksIn: "y… zalazun vezuyol.", fill: [{ group: "name", as: "bare", only: [{ said: "put `-x` on the call word", plural: true }] }] },
    { cite: { anchor: "collectives.md#where-x-sits", quote: "A call addresses a group the same way (`yogozenx`)." }, worksIn: "y… zalazun vezuyol.", soWorksIn: "y…x zalazun vezuyol.", fill: [{ group: "name", as: "bare" }], firstLeavesOut: ["labelReachSlot"] },
    { cite: { anchor: "collectives.md#where-x-sits", quote: "A call addresses a group the same way (`yogozenx`)." }, works: "… vowurol zalazun.", fill: [{ roles: ["act"], root: "ogoze", endings: ["named"], plural: true }] },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "plurality.md#associative", order: ["word.plural.subject#no-one-person", "word.plural.subject#on-referent-name", "word.plural.subject#name-anchor-nearby", "word.plural.subject#group-with-its", "word.plural.subject#resume-earlier-one", "word.plural.subject#exception-pointer-over", "word.plural.subject#kind-indefinite-group", "word.plural.extraNoun"] },
      { anchor: "plurality.md#person-role-x", order: ["word.plural.subject#on-speaker-and", "link.addressees#exception-to-set", "word.plural.subject#follows-rule-speaker", "word.plural.subject#listener-in-you", "word.plural.object", "choose word.plural.subject", "link.addressees#you-and-yours"] },
      { anchor: "collectives.md#associate-set-resolution", order: ["word.plural.subject#leaves-membership-open", "joinSeries.and (src/grammar/joins/lists.ts)", "word.plural.subject#else-listener-guesses", "word.plural.subject#wrong-reading-would", "reserved.pluralOnPos", "reserved.pluralLinkerAgain#resume-no-group"] },
      { anchor: "collectives.md#verbs-v", order: ["word.plural.verb#on-verb-after", "word.plural.verb#no-verb-group", "word.plural.verb#noun-who-is", "word.plural.verb#named-person-verb", "word.plural.verb#group-kind-singular", "join.plural.verb (src/grammar/joins/clauses.ts)", "word.plural.verb#set-subject-counted", "word.plural.verb#resume-drops-marking", "choose word.plural.verb"] },
      { anchor: "collectives.md#reciprocal", order: ["reciprocal.each#each-other-join", "resolve.content.bound (src/grammar/pronouns/resume.ts)", "reciprocal.each#everyday-each-other", "reciprocal.each#near-miss"] },
      { anchor: "collectives.md#adjectives-g", order: ["word.plural.adjective#on-adjective-after", "word.plural.adjective#no-open-whether", "shared.collective", "overlay.identity.adjective (src/grammar/predication/core.ts)", "reader shared.collective#family-is-vast", "word.plural.adjective#on-resumes-prior", "choose word.plural.adjective#red-books-on", "word.plural.subject"] },
      { anchor: "collectives.md#addressing-several-people", order: ["link.addressees", "word.softWe#inclusive-shall-we", "word.softWe#that-you-walk", "choose link.addressees"] },
      { anchor: "collectives.md#vocatives-y", order: ["word.plural.act#group-call-at", "pluralInterjection#call-ends-in", "word.plural.act#name-or-kind", "pluralInterjection#interjection-calls-no"] },
      { anchor: "collectives.md#where-x-sits", order: ["pluralOnPos#all-hosts-on", "pluralOnPos#word-stands-for", "pluralOnPos#does-not-say", "pluralOnPos#inner-words-of", "word.plural.subject"] },
    ],
  },
} satisfies GrammarFile;
