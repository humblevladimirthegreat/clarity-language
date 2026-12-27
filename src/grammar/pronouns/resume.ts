// The rows of pronouns.md's resume part and resume-sense.md (the pronouns family): resume, special and generic pronouns; what the engines do today (filled in P2 of
// grammar-tables-compounds-pronouns).
//
// The binding a resume makes is resolve's (src/parse/resolve.ts): no field states which earlier word a resume takes, so
// the `resolve.*` rows state the reach and the reading, and the rejections that read the binding stay named predicates.
// `anaphor:number` and `anaphor:role` have their hand anchor on pronouns.md#resume-r, so their class rows are here,
// though `resolve.number.bound` is homed on number-markers.md and `resolve.role.*` on roles.md.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/pronouns/resume.ts",
  constructions: [
    // ---- pronouns.md#resume-r ----
    {
      id: "word.ending.resume",
      shape: "word",
      summary: "-r resume",
      slots: [{ endings: ["resume"] }],
      reads: { class: "link", classKey: "ending:resume" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "pronouns.md#resume-r", quote: "Write the role letter for the role the new word has, then the antecedent's **whole stem** (everything between its role letter and its ending), then `-r`." },
        { anchor: "universals-domains.md#not-every", quote: "A [resumed noun](/pronouns#resume-r), the noun with `-r` that points back to one already mentioned, is one cat already in the conversation:" },
      ],
      agentText: [
        { anchor: "pronouns.md#resume-r", says: "resume = role letter (role in the new sentence) + antecedent's whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; means the most recent word with that stem (`zazozon vowurol. zazozor vehohel.`); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = the content is not in this word, it was said earlier." },
        { anchor: "universals-domains.md#not-every", says: "A resumed noun = one cat already in the conversation (`zogozel vowurol. zogozer guzemel.`)." },
      ],
      accept: [
        { text: "zazozon vowurol. zazozor vehohel.", teach: true },
        { text: "zodozel vowurol. zodozer vehohel.", teach: true },
        { text: "zodozer vowurol.", teach: true },
        { text: "zogozel vowurol. zogozer guzemel.", teach: true },
      ],
      reject: [],
      choose: [
        { anchor: "resume-sense.md#how-english-approximates-r", picks: [{ form: "the role pointer `dwuder`, not whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}", when: "*that* pointing at a quoted title, proverb or aside" }] },
        { anchor: "resume-sense.md#resume-sense", picks: [{ form: "plain `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, since pinning is optional", when: "one sense has come up, or the latest one is the one meant" }] },
        { anchor: "resume-sense.md#resuming-in-a-different-role", name: "english-one-black", picks: [{ form: "that pointer + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, the new property on `/ɡ/` (`zazozon dodozel gerulol vayebel. zalazun dwudel gubulel vayebel.`)", when: "English *one* (*a black one*) for a noun a role pointer reaches" }, { form: "`dar` + the noun resumed as a kind on `/ɡ/` + the new property (`zazozon dodozel gerulol vayebel. zalazun dar godozer gubulel vayebel.`, or `xodozel zazozon dar godozer gubulel vayebel.` with the dog as a topic), every `/ɡ/` right after `dar` describing it, as after a plain noun", when: "*one* for a noun no pointer reaches (a topic, a noun inside a quote, a hook landmark with no part consonant)" }] },
        { anchor: "resume-sense.md#resuming-in-a-different-role", name: "resume-works-for", picks: [{ form: "`dar` + `/ɡ/` resume", when: "any noun" }, { form: "`dwudel`, the shorter", when: "a noun a pointer reaches" }] },
      ],
    },
    {
      // Resolve takes the most recent word with the whole stem (src/parse/resolve.ts); no field states the match.
      id: "resolve.content.bound",
      shape: "binding",
      summary: "-r binds an earlier content word",
      anaphor: { kind: "content", side: "bound" },
      slots: [{ endings: ["resume"] }],
      reads: { class: "link", classNote: "Whole-stem resume" },
      // The realizer writes a resume pinned to one sense as `←` and the root in the sense it pins, with the pin marked
      // (`dodozerl` → `d-←dog.pinned`; `pronounLeaf`, src/realize/terms-pronoun.ts).
      prefer: { realize: "pronounLeaf" },
      // Two recasts read past the resume's own stem (read-recast.ts marks them, translate-recast.ts writes them): a noun on
      // `/v/` is the action of the sentence that holds the noun, with the noun's referent taking part in no role the page
      // names; a verb on `/ɡ/` keeps the event root's `isa` and is that same event.
      solve: [
        {
          fn: "recastActionOf",
          rules: [{ head: "holds(involving(T, E))", body: ["holds(T)", "on(Id)"], kind: "holds" }],
          table: {
            row: 82,
            title: "A noun recast on `/v/` is the same action again, now involving that entity",
            keys: "`anaphor:content`, a `/v/` resume whose antecedent is a noun",
            anchors: "`resume-sense.md#resuming-in-a-different-role`",
            program:
              "The claim's functor is the verb of the reading whose claim holds the noun, so T is that action with this clause's own roles (`zazozon vehohel. zalazun vazozor.`: `ehohe(z(alazu))`), and `holds(involving(T, E)) :- holds(T), on(Id).`, E the noun's referent (`azozo`), in no role, since the page names none (*do the same to / with it*). An action that is an *and* list of plain verbs is taken again verb by verb, on an open join, and after *instead* the verb is the one after the hook. Left: an antecedent sentence with no verb, and the recast under a denial, a universal, a holder's view or a say word, or in a rank list or a verb join",
          },
        },
        {
          fn: "recastUnderwayOf",
          rules: [
            { when: "event", head: "holds(sameevent(T, E))", body: ["holds(T)", "on(Id)"], kind: "holds" },
            // "On `/ɡ/`, such a root says the noun is in the middle of that event, as the one doing it" (predication.md#in-progress).
            { when: "act", head: "holds(M)", body: ["holds(T)", "on(Id)"], kind: "holds" },
          ],
          table: {
            row: 83,
            title: "A verb recast on `/ɡ/` is in the middle of that same event",
            keys: "`anaphor:content`, a `/ɡ/` resume whose antecedent is a verb",
            anchors: "`resume-sense.md#resuming-in-a-different-role`",
            program:
              "T stays the event root on `/ɡ/`, `isa(X, K)` (predication.md#in-progress), and `holds(sameevent(T, E)) :- holds(T), on(Id).`, E the resumed verb's own plain claim term (`zalazun vowurol. zazozon gowuror.`: `sameevent(isa(azozo,owuro),owuro(z(alazu)))`). `holds(M) :- holds(T), on(Id).` beside it, `M` the act with this clause's doer (`owuro(z(azozo))`): who is in the middle of it does it, unless a word grades the `/ɡ/` word. With a list of people each member has both rules, and a list closed on `-l` denies the act of everyone else. Left: a resumed reading with no plain claim term, and the recast under a denial, a universal, a holder's view or a say word, or in a rank list or a verb join",
          },
        },
      ],
      truth: [
        { says: "{A} {P}. {B} {A:v:r}.", line: 82, truth: { all: [{ does: "P", who: "A" }, { does: "P", who: "B" }, { fact: "involves", who: "A", claim: { does: "P", who: "B" } }] }, cite: { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "English uses a longer phrase for this (*do the same with him*, *of that kind*) instead of *he* / *him*." } },
        { says: "{A} {P}. {B} {P:g:r}.", line: 83, truth: { all: [{ does: "P", who: "A" }, { does: "P", who: "B" }, { fact: "underWay", claim: { does: "P", who: "B" } }] }, cite: { anchor: "predication.md#in-progress", quote: "On `/ɡ/`, such a root says the noun is in the middle of that event, as the one doing it." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "pronouns.md#resume-r", quote: "The role letter is the word's role in the new sentence, so it doesn't have to match the antecedent's." },
        { anchor: "pronouns.md#resume-r", quote: "Quoted words are kept apart the same way, so a resume inside a quote finds only what the quote says, and one outside it never finds a word inside it." },
        { anchor: "pronouns.md#resume-r", quote: "A word built from two roots resumes with its whole stem too." },
        { anchor: "resume-sense.md#how-english-approximates-r", quote: "Like every resume, it takes the most recent word with its stem, so after `welazem` *very*, `welazer` is *very* once more:" },
        { anchor: "resume-sense.md#how-english-approximates-r", quote: "The noun roles `/z/`, `/d/` and `/b/` count as one kind, and every other role letter is a kind of its own." },
        { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "To recast it, change only the first letter to the new role letter, and keep the whole stem and `-r`." },
        { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "A resume reaches a word of another kind only when no word of its own kind has the stem." },
        { anchor: "proper-names.md#multipart-names", quote: "A resume repeats the given name’s stem, so `zalor` points back to Alon Olowon, and you can drop the family name once the person is known." },
        { anchor: "resume-sense.md#resume-sense", quote: "The two words share one whole stem, and you write a resume from the stem, so plain `-r` means the most recent word with that stem, whichever sense it had." },
        { anchor: "resume-sense.md#resume-sense", quote: "When both senses are in the conversation, you can pin the one you mean: `-rl` resumes the concrete sense and `-rm` the abstract sense." },
        { anchor: "collectives.md#reciprocal", quote: "`zazozon zalazun zal dazozor vayebel.` is *Azozon and Alazun see Azozon*, because `dazozor` means Azozon again." },
      ],
      agentText: [
        { anchor: "pronouns.md#resume-r", saidBy: "word.ending.resume" },
        { anchor: "pronouns.md#resume-r", says: "Common noun: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} again = a new one (`zodozel vowurol. zodozel vehohel.` = a second dog), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = the same one, English *the* (`zodozel vowurol. zodozer vehohel.`); no separate article.", name: "common-noun-again" },
        { anchor: "pronouns.md#resume-r", says: "Role letter may differ from the antecedent's (`dodozel`, then `zodozer`).", name: "role-letter-may" },
        { anchor: "pronouns.md#resume-r", says: "*The guard who sits* (which one, by a clause) → the clause as its own sentence, then resume the noun with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in its role there (`zagayul vehohel. zazozon vezuyol bagayur.` = Azozon talks to the guard who sits); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} again = a second guard, so the pair says nothing about which one; no *who / that / which* word.", name: "guard-who-sits" },
        { anchor: "pronouns.md#resume-r", says: "Two-root word resumes with its whole stem: `debahehar` the bedroom; `debaher` = the bed, never a bedroom.", name: "two-root-word" },
        { anchor: "pronouns.md#resume-r", says: "Reaches back across topic changes to the last goodbye (`word-endings.md#greeting`), never past it; quoted words neither reach out nor are reached.", name: "reaches-back-across" },
        { anchor: "collectives.md#reciprocal", says: "No resume in `/d/`: `dazozor` = Azozon again (`zazozon zalazun zal dazozor vayebel.`)." },
        { anchor: "proper-names.md#multipart-names", says: "A resume repeats the given name's stem (`zalor` = Alon Olowon); drop the family name once the person is known." },
        { anchor: "resume-sense.md#how-english-approximates-r", says: "same-role resume (the antecedent's role letter + whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) → English by role: `/z/` *he / she / it / they*, *that one*; `/d/` *him / her / it / them*, *that one*; `/b/` *him / her / it / them* as recipient or as a relation's argument; `/v/` *do so / do that*; `/ɡ/` *such / that / so* (`zazozon gugowul. zalazun gugowur.` = so is Alazun); `/w/` *that* degree or frame (`zazozon welazem gugowul. zalazun welazer gerulol.` = very red too; roots differ, so `welazer` reaches `welazem`); same kind first: a resume takes the most recent word of its own kind with the stem (`/z/` `/d/` `/b/` one kind, every other role letter its own), else the most recent of any kind (`zazozon welazem gelazem. zalazun welazer gugowul.` = `welazer` is *very*, not *big*); `/h/` *thus / so / that way / then* (`zazozon vowurol hugowul. zalazun veruvol hugowur.` = runs that way); `/th/` *if so / in that case*; `/x/` = that linker again (`zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.` = a second *however*); `/y/` = call the same person again (`yazozon … yazozor`), or repeat the exclamation (`yemel. yemer.`).", name: "same-role-resume" },
        { anchor: "resume-sense.md#how-english-approximates-r", says: "Closed roots resume the same way (`zalazun vowurol thohem blerulal. zazozon vowurol thoher.` = in that case Azozon walks too), except a few where `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a meaning of its own, the light end of a scale: `thomar`, `thagor` ≠ resume.", name: "closed-roots-resume" },
        { anchor: "resume-sense.md#how-english-approximates-r", says: "*too / also* → resume the action: new subject + resumed verb (`zalazun vowurol. zazozon vowuror.` = Azozon does too); same subject + new object + resumed verb (`zazozon dogozel vayebel. zazozon dodozel vayeber.` = sees a dog too).", name: "too-also-resume" },
        { anchor: "resume-sense.md#resume-sense", says: "a root with two senses (concrete on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, abstract on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `odozel` dog, `odozem` loyalty) has one whole stem for both → plain `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = the most recent word with that stem, whichever sense it had.", name: "root-with-two" },
        { anchor: "resume-sense.md#resume-sense", says: "Pin when both senses are in the conversation: `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} = the concrete sense, `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} = the abstract sense (this `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = the content scale's abstract reading, against the open trait of knowing.md#ending-traits); role letter, whole stem and most-recent-match as for any resume (`zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel.` = Azozon sees the dog; plain `dodozer` there = the loyalty).", name: "pin-when-both" },
        { anchor: "resume-sense.md#resume-sense", says: "A resume counts as the most recent word: after `dodozerl`, plain `dodozer` = the dog.", name: "resume-counts-as" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "recast = the antecedent's whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} under a role letter of another kind; change only the first letter.", name: "recast-antecedent-s" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "Reaches another kind only when no word of the resume's own kind has the stem.", name: "reaches-another-kind" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "Noun antecedent → `/v/`: the same action again, now involving that entity, *do the same to / with it* (`zazozon vehohel. zalazun vazozor.` = does the same with Azozon; vs same-role `zazozon vehohel. zalazun vehoher.` = Alazun sits too).", name: "noun-antecedent-same" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "Noun → `/ɡ/`: *of that kind*, not possession.", name: "noun-of-that" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "Verb → noun: *that action / event*, the same event with its participants, the doing not the doer (`zalazun vowurol. zazozon dowuror vayebel.` = sees that walk); agent, place, patient, recipient = role compounds.", name: "verb-noun-that" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "Verb → `/h/`: *by doing so / thereby* (`zalazun vowurol. zalazur dodozel vayebel howuror.`).", name: "verb-by-doing" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "Verb → `/ɡ/`: *is doing so*, in the middle of that same event, as the one doing it.", name: "verb-is-doing" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "Adjective → noun: always *that quality*, the property as a thing (`zazozon gugowul. zalazun dugowur vayebel.` = sees that quiet), never the one who has it; *the quiet one* = `dar` + the adjective resumed on `/ɡ/` (`zalazun dar gugowur vayebel.`).", name: "adjective-noun-always" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "`/d/` resume + property = the same dog, now black.", name: "resume-property-same" },
      ],
      noTeaching: {
        "proper-names.md#multipart-names": "The section shows the resume `zalor` in prose and a table only, with no sentence before it to resume.",
      },
      accept: [
        { text: "zazozon vowurol. zazozor vehohel.", teach: true },
        { text: "zodozel vowurol. zodozer vehohel.", teach: true },
        { text: "zazozon dodozel vayebel. zodozer veruvol.", teach: true },
        { text: "zazozon debahehal vayebel. zalazun debahehar vayebel.", teach: true },
        { text: "zazozon welazem gugowul. zalazun welazer gerulol.", teach: true },
        { text: "zazozon welazem gelazem. zalazun welazer gugowul.", teach: true },
        { text: "zalazun vowurol thohem blerulal. zazozon vowurol thoher.", teach: true },
        { text: "zazozon vehohel. zalazun vazozor.", teach: true },
        "zodozel vowurol. zodozerl vehohel.",
        { text: "zagayul vehohel. zazozon vezuyol bagayur.", teach: true },
        "zazozon vowurol. xodozel. zazozor vehohel.",
        { text: "zalazun vowurol. zazozon vowuror.", teach: true },
        { text: "zazozon dogozel vayebel. zazozon dodozel vayeber.", teach: true },
        { text: "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel.", teach: true },
        { text: "zazozon dodozel gerulol vayebel. zalazun dar godozer gubulel vayebel.", teach: true },
        { text: "zalazun vowurol. zazozon dowuror vayebel.", teach: true },
        { text: "zalazun vowurol. zalazur dodozel vayebel howuror.", teach: true },
        "zalazun vowurol. zazozon gowuror.",
        { text: "zazozon gugowul. zalazun dugowur vayebel.", teach: true },
        "zazozon dodozel gerulol vayebel. zalazun dodozer gubulel vayebel.",
        "zalon golowon vowurol. zalor vayebel.",
        { text: "zazozon zalazun zal dazozor vayebel.", teach: true },
      ],
      reject: [],
      // A `/th/` resume of a hinge is that hinge again, with its condition: `thoher` after `thohem blerulal` reads as a
      // second `thohem blerulal` (`resumedHinge`, src/interpret/read-resumed-frame.ts).
      same: [["zalazun vowurol thohem blerulal. zazozon vowurol thoher.", "zalazun vowurol thohem blerulal. zazozon vowurol thohem blerulal."]],
      differ: [
        ["zodozel vowurol. zodozer vehohel.", "zodozel vowurol. zodozel vehohel."],
        ["zazozon vehohel. zalazun vehoher.", "zazozon vehohel. zalazun vazozor."],
        // Plain `-r` takes the latest word with the stem, whichever sense; a pin takes its sense; a pinned resume is then the latest word.
        ["zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozer vayebel.", "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel."],
        [
          "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozer vayebel.",
          "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel.",
        ],
      ],
    },
    {
      // A resume with no earlier match, a name's included: the one you both know (`enforceBindings` lets it pass,
      // src/parse/enforce-binding.ts).
      id: "resolve.content.unbound",
      shape: "binding",
      summary: "-r with no earlier match (the one you both know)",
      anaphor: { kind: "content", side: "unbound" },
      slots: [{ endings: ["resume"] }],
      reads: { class: "link" },
      // The realizer writes a pinned resume with no earlier word of its sense as `←` and the root in the sense it pins,
      // with the pin marked (`zodozerm` → `z-←loyalty.pinned`), and a built word's by its whole word (`zuoxuvuvur` →
      // `z-←against-x-fight`; `pronounLeaf`, src/realize/terms-pronoun.ts).
      prefer: { realize: "pronounLeaf" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "pronouns.md#resume-r", quote: "When nothing earlier matches, `-r` means the one you both already know (*the dog*, meaning the household's dog)." },
        { anchor: "pronouns.md#resume-r", quote: "A name works the same way, even one the lexicon doesn't list, such as a new person's or a pet's." },
        { anchor: "pronouns.md#resume-r", quote: "A resume looks back through the whole conversation, across any change of topic, but never past a [goodbye](word-endings.md#greeting): after one, it finds only what was said since, or else the one you both know." },
        { anchor: "pronouns.md#resume-r", quote: "`debaher` is *the bed* and never points at a bedroom, and here nobody has mentioned a bed:" },
        { anchor: "resume-sense.md#resume-sense", quote: "A pinned resume with no earlier word of that sense works the way plain `-r` does when it has no earlier match: it means the one you both already know, so `zodozerm` with no loyalty mentioned earlier is *the loyalty* you both know." },
      ],
      agentText: [
        { anchor: "pronouns.md#resume-r", saidBy: "resolve.content.bound#two-root-word" },
        { anchor: "pronouns.md#resume-r", says: "No earlier match → the one you both know (`zodozer vowurol.`; a name too, even one the lexicon doesn't list), so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can open a conversation.", name: "no-earlier-match" },
        { anchor: "pronouns.md#resume-r", saidBy: "resolve.content.bound#reaches-back-across" },
        { anchor: "pronouns.md#resume-r", says: "One line: key = the stem, selector = the latest word with it, window = the conversation since the last goodbye, fallback = the one you both know.", name: "one-line-key" },
        { anchor: "resume-sense.md#resume-sense", says: "Pinned resume with no earlier word of that sense → the one you both know (`zodozerm` = the loyalty you both know)." },
      ],
      // Past a goodbye (the same speaker's second greeting), and from outside a quote, a resume finds no earlier word.
      accept: [
        { text: "zodozer vowurol.", teach: true },
        { text: "zazozon debahehal vayebel. zalazun debaher vayebel.", teach: true },
        "zodozerm vowurol.",
        "zamananur vowurol.",
        "zalazun vowurol. zelur vehohel.",
        { text: "zazozon vowurol. zazozor dodozerm vayebel.", teach: true },
        "azozon. zazozon vowurol. azozon. zazozor vehohel.",
        "alazuxan. zazozon vowurol. yaol alazuxun. zazozor vehohel.",
        "zuoxuvuvur vezuvel.",
      ],
      reject: [],
    },
    {
      // The class row of `anaphor:number`; the construction is homed on number-markers.md#number-endings.
      id: "resolve.number.bound",
      shape: "binding",
      summary: "number -r binds an earlier number",
      taughtAt: "number-markers.md#number-endings",
      anaphor: { kind: "number", side: "bound" },
      slots: [{ endings: ["resume"] }],
      reads: { class: "link", classNote: "A number resumed with `-r`" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "number-markers.md#number-endings", quote: "`-r` is a resume: it points back to a number, code, or rank you already stated." },
      ],
      noTeaching: {
        "pronouns.md#resume-r": "The class row of a number resume: pronouns.md#resume-r states the resume rule every -r shares, before numbers are taught; a number resume is taught at number-markers.md#number-endings, which shows its witnesses.",
      },
      accept: [{ text: "zalazun dragel vayebel. zazozon drager vayebel.", teach: true }, { text: "zazozon d_7 vayebel. zalazun d=_7 vayebel.", teach: true }],
      reject: [],
    },
    {
      // The class row of `anaphor:role`; the constructions are homed on roles.md#role-compounds.
      id: "resolve.role.bound",
      shape: "binding",
      summary: "role -r binds an earlier role compound",
      taughtAt: "roles.md#role-compounds",
      anaphor: { kind: "role", side: "bound" },
      slots: [{ endings: ["resume"] }],
      reads: { class: "link", classNote: "Resume by role compound" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "roles.md#roles", quote: "With the ending `-r`, you mean the participant of a particular earlier event (*the one teaching*)." },
      ],
      noTeaching: {
        "pronouns.md#resume-r": "The class row of a role resume: pronouns.md#resume-r states the resume rule every -r shares, before role compounds are taught; a role resume is taught at roles.md#role-compounds, whose sections show its witnesses.",
      },
      accept: [{ text: "zazozon vehohel. zwuzehoher vowurol.", teach: true }, { text: "zalazun voguyol. zazozon dwudoguyor vayebel.", teach: true }],
      reject: [],
    },
    // ---- *I* links to the reading that says its words (`buildHeadTerm`, read-terms.ts; `pointBackLinks`, read.ts) ----
    // No field names *`uwe` on `-n` in any role*, as for `link.listener` (speech/turns.ts).
    {
      id: "link.speaker",
      shape: "predicate",
      slots: [{ set: "closed.pronoun", root: "speaker" }],
      predicate: "buildHeadTerm",
      reads: {
        class: "link",
        classKey: "slot:speaker",
        classAnchor: "pronouns.md#special-pronouns",
        classNote: "*I* (`zuwen`, `uwe` on `-n` in any role), whoever says the words it is in: inside a cite span to the reading that tells the quote, whose teller is the speaker there; anywhere else, after `darl` too, no `to`, the turn's speaker",
      },
      status: "allowed",
      cite: [
        { anchor: "here-there.md#deixis", quote: "In reported speech, the speaker is still whoever says the whole sentence." },
      ],
      agentText: [
        { anchor: "here-there.md#deixis", says: "With an object, `vavobol` moves something else (`zazozon dehohel vavobol.`); the mover goes along → `velobal` *carry*: *bring* = `zazozon dubogal velobal oel bluwen.`, *take* = `zazozon dubogal velobal ul bluwen.` Reported speech: after `darl`, the speaker is whoever says the whole sentence (`zalazun vezuyol darl zodozel vehohel em bluwen.` = near the reporter); inside a cite span, the quoted person (`zalazun d[zodozel vehohel em bluwen] vezuyol.` = near Alazun)." },
      ],
      // A cite span's words are no words of the outer parse, which the slot check reads, so the cite form is a `differ`
      // witness only.
      accept: [{ text: "zalazun vezuyol darl zodozel vehohel em bluwen.", teach: true }, "zuwen vowurol."],
      reject: [],
      differ: [["zalazun vezuyol darl zodozel vehohel em bluwen.", "zalazun d[zodozel vehohel em bluwen] vezuyol."]],
      reader: { says: [
        { anchor: "pronouns.md#special-pronouns", says: "`uwe` speaker = *I* (`zuwen`), `awa` listener = *you* (`zawan` / `dawan`), `aya` interlocutors = speaker and addressees together, inclusive *we* (`zayan`).", name: "speaker-i-listener" },
        { anchor: "pronouns.md#special-pronouns", says: "`zuwen dawan vayebel.` = I see you; `zawan duwen vayebel.` = you see me.", name: "i-see-you" },
      ] },
      choose: [
        { anchor: "here-there.md#deixis", name: "prefer-name-as", picks: [{ form: "the name (`em blazozon`)", when: "the landmark has a name you know" }, { form: "speaker or listener", when: "the conversation role matters, or there is no name" }, { form: "`el blar` *somewhere*", when: "which place is left unsaid" }] },
        { anchor: "pronouns.md#special-pronouns", name: "own-name-where", picks: [{ form: "your own name: `uwen` changes with each turn, a name does not", when: "the name is the point (greeting, self-introduction, a mention that must mean you outside this conversation)" }] },
        { anchor: "pronouns.md#special-pronouns", name: "i-and-my", picks: [{ form: "`-x`{data-form=form.pluralMark.plural}, not `aya`", when: "*I and my people*, *you all*, *X and associates*" }] },
      ],
    },
    // ---- pronouns.md#generic-pronoun ----
    // `eye` + `-n` with `-x`, as a noun or a holder's right root (`isGenericPronoun`, src/parse/resolve.ts), in
    // `enforceWord` (src/parse/enforce-word.ts). A holder has one right root, so `rightRoots` is that root.
    {
      // A pin on a name: resolve marks a `-rl` / `-rm` resume that finds no word of its sense while a name (`-n`) with its
      // stem is in reach (`bindContent`, src/parse/resolve-anaphor.ts), and `enforceBindings` runs this row on it. A taught
      // rule, so allowed. With no such name the pin reads as the one you both know (`resolve.content.unbound`).
      id: "resumeSenseName",
      shape: "predicate",
      rejection: "resumeSenseName",
      bind: { kind: "content", state: "pinnedName" },
      status: "allowed",
      message: "a name has no sense to pin: -rl / -rm resumes a content word or a compound, and plain -r resumes a name",
      cite: [
        { anchor: "resume-sense.md#resume-sense", quote: "Only a content word or a compound takes `-rl` / `-rm`; a name has no sense to pin." },
        { anchor: "resume-sense.md#resume-sense", quote: "So after a name, a pin with no earlier word of its sense is not a sentence: for Azozon, write plain `zazozor`, not `zazozorl` or `zazozorm`." },
      ],
      agentText: [
        { anchor: "resume-sense.md#resume-sense", says: "Reach = plain `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}'s: the whole conversation, either speaker, until a goodbye; a quote starts over.", name: "reach-plain-s" },
        { anchor: "resume-sense.md#resume-sense", says: "Only a content word or a compound takes `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen}; a name has no sense to pin: after a name (`zazozon`), a pin with no earlier word of its sense is not a sentence (`zazozorl`, `zazozorm`; plain `zazozor` resumes the name). ≠ stand-in (`darl`): a vowel and no root.", name: "only-content-word" },
      ],
      // A pin looks back as far as plain `-r`: past a goodbye (the same speaker's second greeting), or inside a quote, the
      // name is out of reach and the pin is the one you both know.
      accept: [
        "zazozon vowurol. zazozor vayebel.",
        "zazozon dodozel vayebel. zodozen vowurol. zodozerl vehohel.",
        "zodozerm vayebel.",
        { text: "zazozon vowurol. zazozor dodozerm vayebel.", teach: true },
        "azozon. zazozon vowurol. azozon. zazozorl vayebel.",
        "zazozon vowurol. zalazun d[zazozorl vayebel] vezuyol.",
      ],
      reject: [
        "zazozon vowurol. zazozorl vayebel.",
        "zazozon vowurol. zazozorm vayebel.",
        "zodozen vowurol. zodozerl vayebel.",
        "zazozon vowurol. zalazun veruvol. zahelan vehohel. zazozorl vayebel.",
      ],
    },
    {
      // A place recast on `/h/`: a content resume on `/h/` whose antecedent is a noun of one root with lexicon kind
      // `place`. No slot field reads the antecedent's lexicon kind, so the rule stays code (enforceRecastPlace,
      // src/parse/enforce-recast.ts).
      id: "recastPlaceOnH",
      shape: "predicate",
      rejection: "recastPlaceOnH",
      slots: [{ roles: ["adverb"], endings: ["resume"] }],
      predicate: "enforceRecastPlace",
      status: "closed",
      decision: "D-102",
      advice: "To say *there* of a place already named, write the hook that says where and resume the place in `/b/` (`al blohahar`).",
      message: "/h/ names when or how, so a place is not recast on /h/: for there, write the hook and resume the place in /b/ (al blohahar)",
      messageAt: "resume-sense.md#resuming-in-a-different-role",
      cite: [
        { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "A place doesn't go on `/h/`." },
        { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "To say *there* of a place already named, write the hook that says where and resume the place in `/b/`: after `dohahal`, `al blohahar` is *in that house*." },
      ],
      agentText: [
        { anchor: "resume-sense.md#resuming-in-a-different-role", says: "Noun → `/h/`: the occasion it names, *then / on that day* (`zanurul gugowul. zazozon vowurol hanurur.`); a place takes a hook and a `/b/` resume (`al blohahar`), never `/h/`." },
      ],
      accept: [{ text: "zanurul gugowul. zazozon vowurol hanurur.", teach: true }, "zazozon dohahal vayebel. zalazun vowurol al blohahar."],
      reject: ["zazozon dohahal vayebel. zalazun vowurol hohahar."],
    },
    {
      id: "genericPlural",
      shape: "word",
      rejection: "genericPlural",
      slotsList: "rejected",
      slots: [
        { roles: ["subject", "object", "extraNoun"], root: { pronoun: "generic" }, endings: ["named"], plural: true },
        { seam: "x", rightRoots: [{ pronoun: "generic" }], endings: ["named"], plural: true },
      ],
      status: "allowed",
      message: "the generic pronoun already means people at large, so it takes no -x",
      cite: [{ anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }],
      agentText: [
        { anchor: "pronouns.md#generic-pronoun", says: "generic pronoun = `eye` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} in `/z/`, `/d/` or `/b/` (`zeyen`): any person, as a rule, exceptions allowed; English *one*, generic *you*, *people*.", name: "generic-pronoun-in" },
        { anchor: "pronouns.md#generic-pronoun", says: "No number except a kin number, no `-x`{data-form=form.pluralMark.plural}; how many people → `eyel`.", name: "no-number-no" },
      ],
      accept: [{ text: "zeyen vezuvel.", teach: true }, "zalazun theyomeyen vudurul."],
      reject: ["zeyenx vezuvel.", "xazozon zeyenx vowurol.", "zalazun theyomeyenx vudurul."],
    },
    {
      // A `/ɡ/` number in the pronoun's own noun phrase, an adjective before it or not. A kin number names a relative and
      // counts nobody (`zeyen growubal`), and a number that is the claim itself describes and doesn't count (`zeyen grodol.`
      // *one is second*); no slot field says either, so the test is code (`enforceGenericNumber`).
      id: "genericNumber",
      shape: "partner",
      rejection: "genericNumber",
      slots: [{ roles: ["adjective"], family: ["number"] }],
      predicate: "enforceGenericNumber",
      partner: { side: "before", need: "forbidden", adjacent: false, slot: { roles: ["subject", "object", "extraNoun"], root: { pronoun: "generic" }, endings: ["named"] } },
      status: "closed",
      decision: "D-104",
      note: "The generic pronoun already means people at large.",
      advice: "Count people with `eyel` *person* (`zeyel gradol`).",
      message: "the generic pronoun already means people at large, so it takes no number except a kin number (zeyen growubal); to count people, use eyel (zeyel gradol)",
      messageAt: "pronouns.md#generic-pronoun",
      cite: [
        { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." },
        { anchor: "pronouns.md#generic-pronoun", quote: "To say how many people, use `eyel` *a person* instead." },
      ],
      agentText: [
        { anchor: "pronouns.md#generic-pronoun", saidBy: "genericPlural#no-number-no" },
      ],
      accept: ["zeyel gradol vowurol.", "zeyen growubal vowurol.", "zeyen gelazem vowurol.", "zeyen grodol."],
      reject: ["zeyen gradol vowurol.", "zeyen gelazem gradol vowurol.", "zazozon deyen grodol vayebel."],
    },
  ],
  prose: {
    judged: ["pronouns.md", "resume-sense.md"],
    noise: [
      { anchor: "pronouns.md#resume-r", quote: "Ageben has no separate article, and `-r` does that job.", why: "a comparison with English; the rule is `word.ending.resume`" },
      { anchor: "pronouns.md#generic-pronoun", quote: "English *one* and generic *you* (*one never knows*, *you feel awful when that happens*) say something about people in general, not about the person listening.", why: "describes English" },
      { anchor: "pronouns.md#beginner-fix-it", quote: "Generic *you* is **`eyen`**; **`awan`** is always the person actually listening.", why: "a practice answer" },
      { anchor: "resume-sense.md#resume-further", quote: "These sections take the whole-stem resume from Beginner further: the English it stands for in each role, how to refer back to one sense of a root that has two, and how to change only the role letter to recast the same thing as a doing, a kind, or a manner.", why: "a page overview" },
      { anchor: "resume-sense.md#how-english-approximates-r", quote: "English has no single word for that, and uses a different one in each role: *he* for a subject, *him* for an object, *do so* for an action.", why: "describes English" },
      { anchor: "resume-sense.md#how-english-approximates-r", quote: "The two `/y/` rows have no English word of their own: you call the same person again, or repeat the same exclamation.", why: "English glosses" },
      { anchor: "resume-sense.md#how-english-approximates-r", quote: "In every other row English can use a short phrase with *so* or *that*.", why: "English glosses" },
      { anchor: "resume-sense.md#resume-sense", quote: "Write plain `-r` when only one sense has come up, or when the latest one is the one you mean.", why: "usage advice: plain and pinned `-r` both parse" },
      { anchor: "resume-sense.md#resume-sense", quote: "**Compare with:** a [stand-in](stand-in-vowels.md#stand-in) such as `darl` ends in the same letters, but it's a different word: it has a vowel and no root, and it holds a place for the sentence that follows it.", why: "compares a different word, whose rows are the stand-in vowels'" },
      { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "For a noun no pointer reaches (a topic, a noun inside a quote, a hook landmark with no part consonant), write the unspecified **`dar`** *something* and resume the noun as a kind on `/ɡ/`, then add the new property.", why: "advice on what to write" },
      { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "Every `/ɡ/` word right after `dar` describes it, as after a plain noun, so both `godozer` and `gubulel` are about the new thing:", why: "`/ɡ/` attachment is the clause rows' rule" },
      { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "With the dog as a [topic](topic.md#topic), which no pointer reaches, it is the only way: `xodozel zazozon dar godozer gubulel vayebel.` is *now, about dogs: Azozon sees a black one*.", why: "a consequence of the advice before it" },
    ],
    pending: [
      { anchor: "pronouns.md#special-pronouns", quote: "`awa` is always the person actually listening, never *anyone at all*: English generic *you* has its own pronoun, taught in the next section.", why: "a closed word's reading, which no field states" },
    ],
  },
  claims: [
    { cite: { anchor: "pronouns.md#resume-r", quote: "`debaher` is *the bed* and never points at a bedroom, and here nobody has mentioned a bed:" }, given: "zazozon debahel vayebel. … debaher vayebel.", follows: "… debahel vayebel.", fill: [{ roles: ["subject"], root: "alazu", endings: ["named"], plural: false }] },
    { cite: { anchor: "pronouns.md#resume-r", quote: "`debaher` is *the bed* and never points at a bedroom, and here nobody has mentioned a bed:" }, given: "zazozon debahehal vayebel. … debaher vayebel.", notFollows: "… debahehar vayebel.", answer: "unknown", yesFrom: "zazozon debahehal vayebel. … debahehar vayebel.", fill: [{ roles: ["subject"], root: "alazu", endings: ["named"], plural: false }] },
    { cite: { anchor: "pronouns.md#resume-r", quote: "`debaher` is *the bed* and never points at a bedroom, and here nobody has mentioned a bed:" }, works: "zazozon debahehal vayebel. … debaher vayebel.", fill: [{ roles: ["subject"], root: "alazu", endings: ["named"], plural: false }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "`zeyen` claims nothing about any other particular individual either, so a speaker has to choose between reporting their own experience and making a general claim." }, given: "zeyen vowurol.", notFollows: "… vowurol.", answer: "unknown", yesFrom: "… vowurol.", fill: [{ group: "name", as: "subject" }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "`zeyen` claims nothing about any other particular individual either, so a speaker has to choose between reporting their own experience and making a general claim." }, given: "zeyen ….", notFollows: "zuwen ….", answer: "unknown", yesFrom: "zuwen ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "`zeyen` claims nothing about any other particular individual either, so a speaker has to choose between reporting their own experience and making a general claim." }, given: "zeyen ….", notFollows: "zawan ….", answer: "unknown", yesFrom: "zawan ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "`zeyen` claims nothing about any other particular individual either, so a speaker has to choose between reporting their own experience and making a general claim." }, given: "zuwen ….", notFollows: "zeyen ….", answer: "unknown", yesFrom: "zeyen ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "zeyen … vowurol.", by: "genericNumber", fill: [{ group: "number", as: "adjective", only: [{ said: "no number that counts or ranks", body: { markers: ["ra", "ru", "ruo", "roe"] } }] }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "zeyen … vowurol.", by: "genericNumber", fill: [{ group: "number", as: "adjective", only: [{ said: "no number that counts or ranks", body: { markers: ["ro"], plain: true } }] }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "zeyen … vowurol.", by: "genericNumber", fill: [{ group: "number", as: "adjective", only: [{ said: "no number that counts or ranks", body: { markers: ["ro"], tails: ["mowa", "mowu", "bawa", "bawu"] } }] }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "zeyen … vowurol.", by: "genericNumber", fill: [{ group: "limitNumber", as: "adjective" }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "zeyen … vowurol.", by: "genericNumber", fill: [{ group: "emptyNumber", as: "adjective", only: [{ said: "no number that counts or ranks", body: { markers: ["ra", "ru", "ro", "ruo", "roe"] } }] }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "zeyen … vowurol.", by: "genericNumber", fill: [{ group: "hyperbole", as: "adjective" }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, works: "zeyen … vowurol.", fill: [{ group: "generation", as: "adjective" }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "z…x vowurol.", by: "genericPlural", fill: [{ roles: [], root: { pronoun: "generic" }, endings: ["named"], plural: false }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "zazozon d…x vayebel.", by: "genericPlural", fill: [{ roles: [], root: { pronoun: "generic" }, endings: ["named"], plural: false }] },
    { cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number that counts or ranks, and no `-x`, because it already means people at large." }, refused: "zazozon vezuyol b…x.", by: "genericPlural", fill: [{ roles: [], root: { pronoun: "generic" }, endings: ["named"], plural: false }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, given: "zalazun vowurol thohem …. zazozon vowurol thoher.", follows: "zazozon vowurol thohem ….", fill: [{ group: "noun", as: "hosted" }], unanswered: [{ endings: ["named"], why: "a name alone is no condition the solver reads" }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "zazozon vowurol ….", fill: [{ group: "closedRoot", as: "adverb", only: [{ said: "Every other closed root", reading: ["ordinary"] }, { said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "zazozon … vowurol.", fill: [{ group: "closedRoot", as: "stance", only: [{ said: "Every other closed root", reading: ["ordinary"] }, { said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "zodozel … vowurol.", fill: [{ group: "closedRoot", as: "adjective", only: [{ said: "Every other closed root", reading: ["ordinary"] }, { said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "zazozon … gelazem vowurol.", fill: [{ group: "closedRoot", as: "nextDescriber", only: [{ said: "Every other closed root", reading: ["ordinary"] }, { said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "… vowurol.", fill: [{ group: "contentWord", as: "subject", only: [{ said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "… vowurol.", fill: [{ group: "closedRoot", as: "subject", only: [{ said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "zazozon vowurol. … zalazun vehohel.", fill: [{ group: "closedRoot", as: "joiner", only: [{ said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "zazozon ….", fill: [{ group: "closedRoot", as: "verb", only: [{ said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, works: "zazozon vowurol henam blohahal. zodozel veruvol hunom blohahal. zalazun vehohel ….", fill: [{ group: "closedRoot", as: "adverb", only: [{ said: "Every other closed root", overlayKind: ["clause_hinge"] }, { said: "resumes with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" }, untestable: "That each one means its earlier word again: the solver says so of every one as a noun, but a frame has one gap for a whole word, and here the root stands in two (`zowal`, then `zowar`), so it is asked of `thoher` alone." },
  ],
  summaries: {
    texts: [
      { anchor: "pronouns.md#role-pointers", says: "Shorter than a resume.", name: "shorter-than-resume", kind: "noise", about: "remark", why: "compares the two forms' length; it states no rule" },
      { anchor: "pronouns.md#special-pronouns", says: "`awa` = the person actually listening, never anyone at all (generic *you* → `eyen`).", kind: "pending", why: "a closed word's reading, which no field states" },
    ],
    order: [
      { anchor: "pronouns.md#resume-r", order: ["word.ending.resume", "resolve.content.bound#common-noun-again", "resolve.content.bound#role-letter-may", "resolve.content.bound#guard-who-sits", "resolve.content.bound#two-root-word", "resolve.content.unbound#no-earlier-match", "resolve.content.bound#reaches-back-across", "resolve.content.unbound#one-line-key"] },
      { anchor: "pronouns.md#role-pointers", order: ["word.xFamily.pointer#role-pointer-role (src/grammar/pronouns/pointers.ts)", "noise#shorter-than-resume", "choose word.xFamily.pointer#resume-usual-form (src/grammar/pronouns/pointers.ts)", "pointer.vowel.front#vowel-latest-sentence (src/grammar/pronouns/pointers.ts)", "resolve.pointer.bound (src/grammar/pronouns/pointers.ts)", "pointer.vowel.front#sentence-with-nobody (src/grammar/pronouns/pointers.ts)", "pointerUnbound#looks-back-across (src/grammar/pronouns/pointers.ts)", "pointerUnbound#one-line-key (src/grammar/pronouns/pointers.ts)", "pointerUnbound#only-sentences-count (src/grammar/pronouns/pointers.ts)", "word.xFamily.pointer#takes-associative-like (src/grammar/pronouns/pointers.ts)", "pointerUnbound#no-earlier-sentence (src/grammar/pronouns/pointers.ts)", "reserved.pointerSlot (src/grammar/pronouns/pointers.ts)", "reader word.xFamily.pointer#resume-says (src/grammar/pronouns/pointers.ts)"] },
      { anchor: "pronouns.md#themself", order: ["pointer.vowel.back#pointer-vowel-this (src/grammar/pronouns/pointers.ts)", "pointer.vowel.back#other-role-letters (src/grammar/pronouns/pointers.ts)", "pointerOwnSlot (src/grammar/pronouns/pointers.ts)"] },
      { anchor: "pronouns.md#the-other-one", order: ["pointer.vowel.open#pointer-vowel-skip (src/grammar/pronouns/pointers.ts)", "pointer.vowel.open#it-skips-person (src/grammar/pronouns/pointers.ts)", "pointer.vowel.open#all-three-part (src/grammar/pronouns/pointers.ts)"] },
      { anchor: "pronouns.md#whoever-it-was", order: ["pointer.vowel.close#pointer-vowel-latest (src/grammar/pronouns/pointers.ts)", "pointer.vowel.close#does-not-ask (src/grammar/pronouns/pointers.ts)", "pointer.vowel.close#once-used-fills (src/grammar/pronouns/pointers.ts)", "pointer.vowel.close#same-three-part (src/grammar/pronouns/pointers.ts)"] },
      { anchor: "pronouns.md#a-new-one", order: ["pointer.new#pointer-first-mention (src/grammar/pronouns/pointers.ts)", "pointer.new#alazun-sees-one (src/grammar/pronouns/pointers.ts)", "pointer.new#copies-only-noun (src/grammar/pronouns/pointers.ts)", "pointer.new#same-meaning-in (src/grammar/pronouns/pointers.ts)", "pointer.new#vowels-and-every (src/grammar/pronouns/pointers.ts)", "pointer.new#after-name-new (src/grammar/pronouns/pointers.ts)", "pointer.new#common-noun-writing (src/grammar/pronouns/pointers.ts)"] },
      { anchor: "pronouns.md#share", order: ["pointer.share#pointer-share-participant (src/grammar/pronouns/pointers.ts)", "pointer.share#ahelan-sees-them (src/grammar/pronouns/pointers.ts)", "pointer.share#doing-what-it (src/grammar/pronouns/pointers.ts)", "pointer.share#vowels-as-before (src/grammar/pronouns/pointers.ts)"] },
      { anchor: "pronouns.md#special-pronouns", order: ["word.ending.named (src/grammar/endings.ts)", "reader link.speaker#speaker-i-listener", "reader link.speaker#i-see-you", "pending", "choose link.speaker#own-name-where", "choose link.speaker#i-and-my"] },
      { anchor: "pronouns.md#generic-pronoun", order: ["genericPlural#generic-pronoun-in", "reader link.listener#claims-nothing-about (src/grammar/speech/turns.ts)", "choose link.listener#speaker-chooses-between (src/grammar/speech/turns.ts)", "genericPlural#no-number-no", "reader link.listener#other-endings-keep (src/grammar/speech/turns.ts)"] },
      { anchor: "resume-sense.md#how-english-approximates-r", order: ["resolve.content.bound#same-role-resume", "resolve.content.bound#closed-roots-resume", "hostedJob (src/grammar/knowing/core.ts)", "resolve.content.bound#too-also-resume", "choose word.ending.resume"] },
      { anchor: "resume-sense.md#resume-sense", order: ["resolve.content.bound#root-with-two", "resolve.content.bound#pin-when-both", "resolve.content.bound#resume-counts-as", "resumeSenseName#reach-plain-s", "choose word.ending.resume", "resolve.content.unbound", "resumeSenseName#only-content-word", "reserved.pinnedEnding#own-meaning-no-pin (src/grammar/endings.ts)"] },
      { anchor: "resume-sense.md#resuming-in-a-different-role", order: ["resolve.content.bound#recast-antecedent-s", "resolve.content.bound#reaches-another-kind", "resolve.content.bound#noun-antecedent-same", "resolve.content.bound#noun-of-that", "recastPlaceOnH", "resolve.content.bound#verb-noun-that", "resolve.content.bound#verb-by-doing", "resolve.content.bound#verb-is-doing", "resolve.content.bound#adjective-noun-always", "choose word.ending.resume#english-one-black", "choose word.ending.resume#resume-works-for", "resolve.content.bound#resume-property-same"] },
    ],
  },
} satisfies GrammarFile;
