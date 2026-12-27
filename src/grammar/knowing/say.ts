// The family row of the say words (the `say` frame family): what the engines do today (filled in P5a of the extended pilot).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/knowing/say.ts",
  constructions: [
    // ---- the say word ----
    {
      // The trace id from `WORD_FAMILY_CONSTRUCTIONS.say`; the word grammar is `sayWord` (word.peggy). The slot states
      // the letter, the family and the ending; the reach vowel, the part letter (`z d b v`) and the answer vowel
      // (`a e o u`) stay the word grammar's (no slot field states them).
      id: "word.family.say",
      shape: "word",
      summary: "say word (h + w + reach + whose say + answer + ending): permission, a ban, a requirement, consent",
      slots: [{ roles: ["adverb"], set: "parser.WORD_FAMILY_CONSTRUCTIONS", root: "say", endings: ["concrete", "abstract", "resume"] }],
      hosted: [{ when: { family: ["say"] }, jobs: ["sayer"] }],
      reads: { class: "frame:say", family: "say", classKey: "wordFamily:say", reach: "clause" },
      // The realizer writes the say words after the outcome, in the order they cover each other (`placeSays`,
      // frames-say.ts), and leaves out the speaker a bare `v` on `-m` stands for (`hwuvam`).
      prefer: { preferSlot: "says", implied: "speaker" },
      status: "allowed",
      cite: [
        { anchor: "permission-consent.md#say-words", quote: "A say word is built in a fixed order." },
        {
          anchor: "permission-consent.md#say-words",
          quote: "A say word needs no channel (no word for how you know it), because a grant, a ban, a demand, or a yes is said openly.",
        },
        { anchor: "permission-consent.md#consent", quote: "Put `v` in the second sentence, and the yes is no longer Alazun's." },
        { anchor: "permission-consent.md#consent", quote: "None of these sentences says that the act takes place, because a say word states the say only." },
        { anchor: "permission-consent.md#consent", quote: "*No answer yet* needs no vowel: ask it (`yem zazozon vayebel dalazun hwudam.`)." },
        {
          anchor: "permission-consent.md#consent",
          quote: "The role letter names whoever holds that role in this clause, and the say never passes to anyone else.",
        },
        {
          anchor: "permission-consent.md#consent",
          quote: "The book is the one it's done to, and you appear only inside its phrase (`om blawan`), so `hwudam` there would say the book agreed.",
        },
        { anchor: "permission-consent.md#consent", quote: "By the same rule, a parent's yes is never the child's." },
        // Two say words in one clause: each its own say on the act, so they clash, and rank, as across two turns.
        {
          anchor: "permission-consent.md#say-reach",
          quote: "Two say words about the same act contradict each other only when one allows or requires it and the other forbids it, and they share everything else: the same source (the same \`bl-\` word, or none), whose say, reach, and ending.",
        },
        {
          anchor: "permission-consent.md#say-reach",
          quote: "A different person, part, ending, or reach never clashes, so you can give a standing permission (\`hwovam\`) and a ban on this one walk (\`hwuvum\`) together, as in \`zazozon vowurol hwovam hwuvum.\`",
        },
        // The act word covers the say word (clause.md#which-covers-which), so the reader gives such a sentence no say.
        { anchor: "permission-consent.md#say-words", quote: "In the same way, a say word under a command or a prohibition states no say." },
        { anchor: "permission-consent.md#permission", quote: "Ageben marks that say with `v`, and the ending says which of the three it is." },
      ],
      agentText: [
        { anchor: "permission-consent.md#say-words", says: "say word = one `/h/` word for who has a say over an act and what they say.", name: "say-word-one" },
        { anchor: "permission-consent.md#say-words", says: "Shape, in order: `h`{data-form=form.roleLetter.adverb} + `w`{data-form=form.wordMark.roleMarker} (closed word, no root) + reach vowel (`u`{data-form=form.vowelSeries.close} this stretch of doing) + whose say (`v`{data-form=form.roleLetter.verb} someone over the act and outside it; `z`{data-form=form.roleLetter.subject} the doer; `d`{data-form=form.roleLetter.object} the one it's done to; `b`{data-form=form.roleLetter.extraNoun} the recipient) + answer (`a`{data-form=form.vowelSeries.open} yes, allow; `u`{data-form=form.vowelSeries.close} no, forbid; `o`{data-form=form.vowelSeries.back} require, ask for; `e`{data-form=form.vowelSeries.front} their call) + ending (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} a rule or a binding agreement; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} a person said so; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} nobody said: tolerated, assumed, customary): the pinned / open / displaced traits of knowing#ending-traits; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} takes the left-unsaid reading, not the passing end (custom `hwuvor` can last).", name: "shape-in-order" },
        { anchor: "permission-consent.md#say-words", says: "`zazozon vowurol hwuvam.` = Azozon may walk, I'm allowing it; `zazozon vowurol hwuvum.` = may not, I'm forbidding it.", name: "azozon-may-walk" },
        { anchor: "permission-consent.md#say-words", says: "A say word states the say, not the act: `hwuvam` allows the walk and leaves open whether Azozon walks.", name: "say-word-states" },
        { anchor: "permission-consent.md#say-words", says: "Needs no channel; covers the whole clause (reach clause, clause#which-covers-which), like an intention adverb.", name: "needs-no-channel" },
        { anchor: "permission-consent.md#say-words", says: "Beside an if / because / maybe / contrary to in the clause, the earlier of the two covers the later.", name: "beside-if-because" },
        { anchor: "permission-consent.md#say-words", says: "Say word first → it allows or forbids the whole thought, and says nothing about a part of it alone (`hwuvam zazozon vowurol thohem blerulal.` = I allow this: Azozon walks if it rains).", name: "say-word-first" },
        { anchor: "permission-consent.md#say-words", says: "Say word after → the other word covers it (`zazozon vowurol thohem blerulal hwuvam.` = if it rains, Azozon may walk; `zazozon thomam vowurol hwuvam.` = maybe Azozon is allowed to walk).", name: "say-word-after" },
        { anchor: "permission-consent.md#say-words", says: "An act word covers the say word too: under ask it asks for a say (`yem zuwen vehohel hwuvam.` = May I sit?); under a command or a prohibition, stacked or not, it states no say (`yul yal zahelan vehohel hwuval.` grants and bans nothing by the rules). A rule = a plain statement with its say word: `zahelan vehohel hwuvul.`", name: "say-under-act" },
        { anchor: "permission-consent.md#permission", says: "`v`{data-form=form.roleLetter.verb} = the say of someone outside the act: a rule (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, pinned), a person with the standing to decide (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, open), custom (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, displaced: nobody said).", name: "say-of-someone" },
        { anchor: "permission-consent.md#permission", says: "On `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} that person is the speaker, unless a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after names someone else: `zazozon vowurol hwuvam blalazun.` = Alazun lets Azozon walk.", name: "on-that-person" },
        { anchor: "permission-consent.md#permission", says: "Answers × endings: `hwuval` / `hwuvam` / `hwuvar` allow; `hwuvul` / `hwuvum` / `hwuvur` forbid; `hwuvol` / `hwuvom` / `hwuvor` require (`hwuvor` = is supposed to); `hwuvel` / `hwuvem` / `hwuver` optional, up to you.", name: "answers-endings-allow" },
        { anchor: "permission-consent.md#consent", says: "`zazozon dalazun vayebel hwudam.` = Alazun agreed to Azozon looking at them; `zazozon dalazun vayebel hwuvam.` = the speaker allows it, from outside.", name: "alazun-agreed-to" },
        { anchor: "permission-consent.md#consent", says: "The say word states the say, not the act; to state the act as well, say the plain sentence first: `zazozon dalazun vayebel. zazozon dalazun vayebel hwudam.` Answers: `hwudam` agreed, `hwudum` refused, `hwudom` at their request, `hwudem` their call; `z`{data-form=form.roleLetter.subject}: `hwuzam` lets themself (suggests a reluctance overcome), `hwuzum` won't let themself, `hwuzom` makes themself, `hwuzem` own free choice; `b`{data-form=form.roleLetter.extraNoun} likewise (`hwubam`).", name: "say-word-states" },
        { anchor: "permission-consent.md#consent", says: "`e`{data-form=form.vowelSeries.front} = up to them, neither allowed, forbidden nor required; no answer yet → no vowel, ask: `yem zazozon vayebel dalazun hwudam.` Ending = how binding, by its trait (knowing#ending-traits): pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} binding agreement, signed on in advance, withdrawing has terms (`hwudal`, `hwudol` owed it, `hwudel`); open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} a yes they can take back at any time; displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} a yes nobody said, assumed (`hwudar`, `hwudor` they'd want it, `hwuzer`).", name: "up-to-them" },
        { anchor: "permission-consent.md#consent", says: "Check in: `yem zuwen vezuyol bawan hwubam.` The letter names whoever holds that role in this clause; the say never passes on: an owner or the person a work is about, inside a phrase (`om blawan`), has no role → `v`{data-form=form.roleLetter.verb} + pair reach `e`{data-form=form.vowelSeries.front} + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `hwevam blawan` (`hweval` signed on, `hwevar` assumed); both yeses can be said: `zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.` A parent's yes ≠ the child's: `hwudam` the son's, `hwuvam blalazun` the parent's.", name: "check-in-letter" },
        { anchor: "permission-consent.md#consent", says: "Verb that puts the owner in the clause (`vageral`) → their own letter.", name: "verb-that-puts" },
        { anchor: "permission-consent.md#say-reach", says: "reach vowel after `w`{data-form=form.wordMark.roleMarker} = label reach, the vowels that follow `th`{data-form=form.wordMark.reachSeam} on a label; not the say word's reach in the sentence, which is the clause (clause#which-covers-which).", name: "reach-vowel-after" },
        { anchor: "permission-consent.md#say-reach", says: "`u`{data-form=form.vowelSeries.close} this act: `hwudam` = a yes to this act (consent is asked each time).", name: "this-act-yes" },
        { anchor: "permission-consent.md#say-reach", says: "`o`{data-form=form.vowelSeries.back} standing: `hwodam` generally fine with this, `hwovam` you may any time, `hwovom` standing duty, `hwozom` a discipline; standing ≠ binding, only `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} binds.", name: "standing-generally-fine" },
        { anchor: "permission-consent.md#say-reach", says: "`a`{data-form=form.vowelSeries.open} a type across scenes: `hwadam`, `hwavom`; the inferences consent and fairness warn against.", name: "type-across-scenes" },
        { anchor: "permission-consent.md#say-reach", says: "Pairs compose as on a label: `hwuovam`.", name: "pairs-compose-as" },
        { anchor: "permission-consent.md#say-reach", says: "Two say words on one act contradict only when one allows or requires, the other forbids, and source, whose say, reach and ending all match: `hwuval` vs `hwuvul` clash; `zazozon vowurol hwovam hwuvum.` does not.", name: "two-say-words" },
        { anchor: "permission-consent.md#say-reach", says: "*Not both* = a requirement over a whole-list denial: `zazozon zalazun zal zul vowurol hwuvol.`", name: "not-both-requirement" },
        { anchor: "permission-consent.md#permission", says: "Not prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} (ought, for a named sake), not a command `yol` (the speaker telling the listener now), not ability; *Can I sit?* asking leave = say word under ask.", name: "near-miss" },
      ],
      accept: [
        { text: "zazozon vowurol hwuvam.", teach: true },
        { text: "zalazun vezuvel hwuzam.", teach: true },
        { text: "zazozon dalazun vayebel hwudam.", teach: true },
        { text: "yem zazozon vayebel dalazun hwudam.", teach: true },
        { text: "zazozon vowurol hwovam hwuvum.", teach: true },
        { text: "zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.", teach: true },
        // Each answer and each ending on `v` (permission-consent.md#say-words, #permission).
        { text: "zazozon vowurol hwuvum.", teach: true },
        { text: "zahelan vehohel hwuval.", teach: true },
        { text: "zahelan vehohel hwuvar.", teach: true },
        { text: "zahelan vehohel hwuvul.", teach: true },
        { text: "zalazun vezuvel hwuvor.", teach: true },
        { text: "zahelan vehohel hwuvel.", teach: true },
        { text: "zazozon vowurol hwuvam blalazun.", teach: true },
        { text: "zuwen vowurol hwuvom blalazun.", teach: true },
        // Whose say: the role letter, and the owner put in the clause by the verb (permission-consent.md#consent).
        { text: "zazozon dalazun vayebel hwuvam.", teach: true },
        { text: "yem zuwen vezuyol bawan hwubam.", teach: true },
        { text: "zawan dugaval vageral buwen hwuzem.", teach: true },
        // The reach vowels and a pair of them (permission-consent.md#say-reach).
        { text: "zazozon dalazun vayebel hwodam.", teach: true },
        "zazozon dalazun vayebel hwadam.",
        "zazozon vowurol hwuovam.",
        { text: "zazozon zalazun zal vowurol hwuvul.", teach: true },
        { text: "zazozon zalazun zal zul vowurol hwuvol.", teach: true },
        // Beside *if* or MAY, the earlier word covers the later (permission-consent.md#say-words).
        { text: "hwuvam zazozon vowurol thohem blerulal.", teach: true },
        { text: "zazozon vowurol thohem blerulal hwuvam.", teach: true },
        { text: "zazozon thomam vowurol hwuvam.", teach: true },
        "hwuvam zazozon thomam vowurol.",
        // Under a prohibition the say word states no say (permission-consent.md#say-words).
        { text: "yul yal zahelan vehohel hwuval.", teach: true },
      ],
      reject: [],
      // Two say words in either order: each is a say on the one act (permission-consent.md#say-reach).
      same: [["zazozon vowurol hwovam hwuvum.", "zazozon vowurol hwuvum hwovam."]],
      differ: [
        ["zalazun vezuvel hwuzam.", "zalazun vezuvel hwuvam."],
        ["zuwen dodozel om blalazun vowurol hwudam.", "zuwen dodozel om blalazun vowurol hwuvam blalazun."],
        ["zazozon vowurol hwuvam.", "zazozon vowurol hwuvum."],
        ["zahelan vehohel hwuval.", "zahelan vehohel hwuvar."],
        ["zazozon vowurol hwuvam.", "zazozon vowurol hwuvam blalazun."],
        ["zazozon dalazun vayebel hwudam.", "zazozon dalazun vayebel hwuvam."],
        ["zazozon dalazun vayebel hwudam.", "zazozon dalazun vayebel hwodam."],
        ["zazozon dalazun vayebel hwudam.", "zazozon dalazun vayebel hwadam."],
        ["zazozon zalazun zal zul vowurol hwuvol.", "zazozon zalazun zal vowurol hwuvul."],
        ["hwuvam zazozon vowurol thohem blerulal.", "zazozon vowurol thohem blerulal hwuvam."],
        ["zazozon thomam vowurol hwuvam.", "hwuvam zazozon thomam vowurol."],
        ["zazozon vowurol hwuvam thahum blerulal.", "zazozon vowurol thahum blerulal hwuvam."],
        ["zazozon vowurol hwuvam uom blerulal.", "zazozon vowurol uom blerulal hwuvam."],
      ],
      reader: { says: [
        { anchor: "permission-consent.md#consent", says: "`hwuzor` = unspoken should; `hwuzol` = self-set rule, a policy toward yourself, not a promise; `hwuzal` = vow, said to someone a promise: `zuwen vowurol hwuzal.`; `hwuzam` = I'll do it, can back out; `hwuzar` no promise." },
      ] },
      choose: [
        { anchor: "permission-consent.md#say-words", picks: [{ form: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}", when: "the ending is unknown" }] },
        { anchor: "permission-consent.md#say-reach", picks: [{ form: "`u`{data-form=form.vowelSeries.close}, this act only: the smallest reach claims the least", when: "the reach is unknown" }] },
      ],
    },
    // ---- reservations: the say-word spellings with no reading ----
    {
      // `/th/` on the green, no-entry or memo root (`CLOSED.green`, `CLOSED.noEntry`, `CLOSED.memo`), any ending but
      // `-n`. The parser runs this row in `enforceWord` (enforce-word.ts), after `retiredIntentionRoot`.
      id: "retiredDeonticRoot",
      shape: "word",
      retired: true,
      status: "closed",
      decision: "D-46",
      advice: "Permission, a ban and a requirement are say words on `/h/` (`hwuvam`, `hwuvul`, `hwuvom`).",
      site: "permission-consent.md#say-words",
      accept: ["zazozon vowurol hwuvam.", "zazozon vowurol hwuvum.", "zazozon tholon vowurol."],
      reject: ["zazozon tholom vowurol.", "zazozon thegul vowurol.", "zazozon thonam vowurol."],
    },
    {
      // A bare `v` say word on `-m` in a statement whose speaker is a participant. No slot field says *the say family's
      // `v` part*, and no scope or position says *a statement with the speaker in the clause*, so the rule stays code
      // (enforceSaySpeaker, src/parse/enforce-structure.ts). Under ask (`yem`) the say word asks the listener.
      id: "saySpeaker",
      shape: "predicate",
      rejection: "saySpeaker",
      slots: [{ roles: ["adverb"], endings: ["abstract"] }],
      predicate: "enforceSaySpeaker",
      status: "closed",
      decision: "D-46",
      advice:
        "The speaker's own say is their part (`hwuzom`); else name whose say it is: the rules (`hwuvol`), a person (`hwuvom` with a `bl-` word), or custom (`hwuvor`).",
      message: "a bare v say word on -m is the speaker saying so, so in a statement where the speaker is a participant name whose say it is: the rules (hwuvol), a person (hwuvom bl-), custom (hwuvor), or the speaker's own part (hwuzom)",
      cite: [{
        anchor: "permission-consent.md#permission",
        quote: "When the speaker is in the clause, the speaker's own say is written with the letter for their part in the act, not with `v`, so a bare `v` on `-m` has no reading there.",
      }],
      agentText: [
        { anchor: "permission-consent.md#permission", says: "Speaker in the clause: the speaker's own say is their part, not `v`{data-form=form.roleLetter.verb}, so a bare `v`{data-form=form.roleLetter.verb} on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} has no reading; name whose demand: `zuwen vowurol hwuvol.` (rules), `zuwen vowurol hwuvom blalazun.` (a person), `zuwen vowurol hwuvor.` (custom), `zuwen vowurol hwuzom.` (yourself).", name: "speaker-in-clause" },
        { anchor: "permission-consent.md#permission", says: "Ask permission under ask, where the speaker may be in the clause: `yem zuwen vehohel hwuvam.`; grant with `yael`.", name: "ask-permission-under" },
      ],
      accept: [{ text: "zazozon vowurol hwuvam.", teach: true }, { text: "zuwen vowurol hwuzom.", teach: true }, { text: "zuwen vowurol hwuvol.", teach: true }, { text: "yem zuwen vehohel hwuvam.", teach: true }, "zuwen vowurol hwuvom blalazun.", "zuwen vowurol hwuvor."],
      reject: ["zuwen vowurol hwuvam."],
    },
    {
      // A `bl-` word after a participant's say (`z`, `d`, `b`) without pair reach `e`. No slot field says *the say
      // family's part* or *its reach*, so the rule stays code (enforceSayHost, src/parse/enforce-structure.ts).
      id: "sayHost",
      shape: "predicate",
      rejection: "sayHost",
      slots: [{ roles: ["adverb"] }],
      predicate: "enforceSayHost",
      status: "closed",
      decision: "D-78",
      advice: "The yes of someone who holds no role is `v` with a `bl-` word (`hwevam blalazun`).",
      message: "a bl- word after a say word names someone over the act (v), or the one party under pair reach e; a participant's say needs no bl- word",
      messageAt: "permission-consent.md#permission",
      cite: [
        { anchor: "permission-consent.md#consent", quote: "They are already in the clause, so the say word needs no `bl-` word." },
        { anchor: "permission-consent.md#say-reach", quote: "Only `v` and pair reach `e` take a `bl-` word." },
        {
          anchor: "permission-consent.md#consent",
          quote: "Write `v`, give it pair reach `e` (their say covers only their own part; more in the next section), and name them in a `bl-` word.",
        },
        {
          anchor: "permission-consent.md#consent",
          quote: "Because the letter never passes on, the yes of the one it's done to and the yes of the one it belongs to stay apart, and you can say both:",
        },
        {
          anchor: "permission-consent.md#say-reach",
          quote: "On `d` or `b`, it is a yes given to that party alone, and it covers no one else who acts: `zahelan dalazun vayebel hwedam blazozon.` is *the yes to Ahelan looking at Alazun is one Alazun gave Azozon*, not one Alazun gave Ahelan.",
        },
      ],
      agentText: [
        { anchor: "permission-consent.md#consent", says: "consent = the say of someone in the act; write their role letter in the clause: `d`{data-form=form.roleLetter.object} the one it's done to, `b`{data-form=form.roleLetter.extraNoun} the recipient, `z`{data-form=form.roleLetter.subject} the doer; no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word." },
        { anchor: "permission-consent.md#say-reach", says: "`e`{data-form=form.vowelSeries.front} toward one party, named in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `zuwen vowurol hwezal blahelan.` = vow toward Ahelan, I promise Ahelan I'll walk; on `d`{data-form=form.roleLetter.object} / `b`{data-form=form.roleLetter.extraNoun} a yes given to that party alone, covering no one else who acts: `zahelan dalazun vayebel hwedam blazozon.`; on `v`{data-form=form.roleLetter.verb} the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is still who has the say and `e`{data-form=form.vowelSeries.front} limits it to their own part: `hwevam blalazun` = fine as far as Alazun is concerned, others may still object; bare `hwevam` = fine by me.", name: "toward-one-party" },
        { anchor: "permission-consent.md#say-reach", says: "Only `v`{data-form=form.roleLetter.verb} and pair reach `e`{data-form=form.vowelSeries.front} take a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word.", name: "only-and-pair" },
      ],
      accept: [
        "zazozon vowurol hwevam blalazun.",
        { text: "zazozon vowurol hwuvam blalazun.", teach: true },
        { text: "zahelan dalazun vayebel hwedam blazozon.", teach: true },
        { text: "zazozon dalazun vayebel hwudam.", teach: true },
        { text: "zuwen danal om blawan vanalayebel hwevar blawan.", teach: true },
        { text: "zuwen dodozel om blalazun vowurol hwudar hwevam blalazun.", teach: true },
        // Pair reach `e` on the doer's vow takes the party's `bl-` word (permission-consent.md#say-reach).
        "zuwen vowurol hwezal blahelan.",
      ],
      reject: ["zazozon vowurol hwudam blalazun."],
    },
    {
      // `-x` on a say word. The rejection is the one for every `-x` on `/h/` (`pluralOnPos`, enforce-word.ts); no slot
      // field says *the say family* or *a group ending*, so the slot names the letter only.
      id: "reserved.sayPlural",
      shape: "word",
      rejection: "pluralOnPos",
      slots: [{ roles: ["adverb"] }],
      slotsList: "rejected",
      status: "open",
      note: "A group's say comes from a group in the clause, and no other reading is guessable.",
      cite: [{ anchor: "permission-consent.md#consent", quote: "A say word takes no group ending `-x`: a group's say comes from a group in the clause." }],
      agentText: [
        { anchor: "permission-consent.md#consent", says: "No `-x`{data-form=form.pluralMark.plural}: a group's say comes from a group in the clause." },
      ],
      accept: [],
      reject: ["zazozon vowurol hwuvamx.", "zazozon vowurol hwudamx."],
    },
    {
      // `-n` on a say word: the say word takes `-l`, `-m` or `-r` only, so the parser finds no word.
      id: "reserved.sayN",
      shape: "word",
      slots: [{ roles: ["adverb"], endings: ["named"] }],
      status: "open",
      note: "`-n` on a say word has no reading yet, as on other closed families.",
      site: "permission-consent.md#say-words",
      noWord: true,
      // The say word's order (`sayWord`, word.peggy): `h`, `w`, reach, whose say, answer, then `-n`.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["adverb"] },
          { name: "say", set: "form.wordMark", jobs: ["roleMarker"] },
          { name: "reach", set: "form.vowelSeries" },
          { name: "part", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "verb"] },
          { name: "answer", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["named"] },
        ],
      },
      accept: [],
      reject: ["zazozon vowurol hwuvan."],
    },
  ],
  families: [
    {
      family: "say",
      anchor: "permission-consent.md#say-words",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      orderCite: { anchor: "permission-consent.md#say-words", quote: "When the clause also has an *if*, a *because*, a *maybe* or a *contrary to*, the earlier of the two words covers the later ([which word covers which](/clause#which-covers-which))." },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["attitude", "sake", "intention", "ability", "occasion"] }],
      forms: [{ key: "wordFamily:say", reach: "clause", anchor: "permission-consent.md#say-words", note: "Covers the whole clause. Fixed by word shape: reach, whose say (`party`), answer, ending are `values` (`permission-consent.md#say-reach`)" }],
      boundaryColumn: "outerFrames",
      // The head only: the say term wraps the head, and the premises (the kind, a hinge's condition) stay bare.
      wrap: [{ kind: "say", premises: "bare" }],
      // The holder's view over a say word gives `view(H, say(.., T))` (the holder's row lists the pair too). MAY over a
      // say word is row 15 on the say term (MAY 17, R4b-20); a say word over MAY is data (below).
      composesWith: ["holder", "stance.may"],
      // Two say words in one clause are each a say on the one act, so neither covers the other: the solver writes each
      // with its own `say` term, as across two turns (rules 6 and 7 of grammar-tables.md#settling).
      self: { commutes: { anchor: "permission-consent.md#say-reach", quote: "A different person, part, ending, or reach never clashes, so you can give a standing permission (\`hwovam\`) and a ban on this one walk (\`hwuvum\`) together, as in \`zazozon vowurol hwovam hwuvum.\`" } },
    },
  ],
  pairExceptions: [
    {
      // R4a-12: a say word over a hinge, *because* or MAY is data, `holds(say(W, P, R, A, E, D)) :- on(Id).`, no rules.
      over: "say",
      under: "hinge",
      rules: "data",
      cite: { anchor: "solver.md#holders-and-say-words", quote: "No part holds, no MAY choice, no hinge rule." },
    },
    {
      over: "say",
      under: "stance.may",
      rules: "data",
      cite: { anchor: "solver.md#holders-and-say-words", quote: "No part holds, no MAY choice, no hinge rule." },
    },
    {
      // A say word over *contrary to* is data: today the order is set by position (`sayOver`, with `frames.zone`,
      // translate.ts), not by this row.
      over: "say",
      under: "contrary",
      rules: "data",
      cite: { anchor: "contrary-to.md#contrary-to-say" },
    },
  ],
  prose: {
    judged: ["permission-consent.md"],
    noise: [
      { anchor: "permission-consent.md#say-words", quote: "You can then say who allows or demands an act, not only that it is allowed.", why: "the page's motivation; it states no rule" },
      {
        anchor: "permission-consent.md#say-words",
        quote: "Here the answer is `u` where the first example had `a`, the same two vowels as in `yaol` (*yes*) and `yuol` (*no*):",
        why: "*no* is the word `yuol`, not an absolute",
      },
      { anchor: "permission-consent.md#permission", quote: "`hwuvur`, for example, is a *no* that nobody said aloud: *people won't like it*.", why: "*no* is a gloss of the answer vowel" },
      {
        anchor: "permission-consent.md#permission",
        quote: "**Compare with:** [prescription](/ought-for-a-sake#sake-force) `the` says the act *ought* to serve a named sake, which is a reason you can check, and a say word says only who allows or demands it.",
        why: "a contrast with another page's form, not a rule",
      },
      { anchor: "permission-consent.md#say-reach", quote: "`hwodam` can still be taken back, and only `-l` binds.", why: "glosses the ending's meaning, a value the reader passes on" },
      { anchor: "permission-consent.md#say-reach", quote: "The same say word said again after `huvum` (*no longer*) takes the earlier one back too.", why: "*no longer* is the gloss of `huvum`, not an absolute" },
      { anchor: "permission-consent.md#intermediate-english-to-ageben", quote: "*No one's stopping Azozon from hugging.*", why: "an English exercise prompt" },
      {
        anchor: "permission-consent.md#intermediate-fix-it",
        quote: "When the speaker is in the clause, a bare **`v`** on **-m** has no reading; **`hwuzom`** is a demand you put on yourself.",
        why: "a Practice answer restating #permission (row saySpeaker)",
      },
    ],
    pending: [
      {
        anchor: "permission-consent.md#say-reach",
        quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:",
        why: "the solver runs it (`members`, translate.ts), but no field states the spread over a list's members",
      },
      {
        anchor: "permission-consent.md#say-reach",
        quote: "A say nobody said (`-r`) counts only when no say word with `-l` or `-m` fits the act, so a person's `hwuvam` holds over a tacit `hwuvur`.",
        why: "the solver runs it (`say.cand.tacit`, src/grammar/every-program.ts), a row with no example to back it",
      },
    ],
  },
  claims: [
    { cite: { anchor: "permission-consent.md#say-words", quote: "Under *ask*, a say word asks for a say and gives none: `yem zuwen vehohel hwuvam.` is *May I sit?* In the same way, a say word under a command or a prohibition states no say." }, works: "yem zuwen vehohel ….", fill: [{ group: "sayWord" }] },
    { cite: { anchor: "permission-consent.md#say-words", quote: "Under *ask*, a say word asks for a say and gives none: `yem zuwen vehohel hwuvam.` is *May I sit?* In the same way, a say word under a command or a prohibition states no say." }, works: "yul zahelan vehohel ….", fill: [{ group: "sayWord" }] },
    { cite: { anchor: "permission-consent.md#say-words", quote: "Under *ask*, a say word asks for a say and gives none: `yem zuwen vehohel hwuvam.` is *May I sit?* In the same way, a say word under a command or a prohibition states no say." }, works: "yol zahelan vehohel ….", fill: [{ group: "sayWord" }] },
    { cite: { anchor: "permission-consent.md#say-words", quote: "Under *ask*, a say word asks for a say and gives none: `yem zuwen vehohel hwuvam.` is *May I sit?* In the same way, a say word under a command or a prohibition states no say." }, untestable: "That a say word under a question asks for a say, and that one under a question, an order or a ban states none: the solver leaves all three out of what is said, so its *unknown* shows nothing." },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "The other letters and answers take `o` the same way: `hwovam` is standing permission (*you may, any time*), `hwovom` a standing duty, and `hwozom` a discipline." }, works: "zahelan vehohel ….", fill: [{ group: "sayWord" }] },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "The other letters and answers take `o` the same way: `hwovam` is standing permission (*you may, any time*), `hwovom` a standing duty, and `hwozom` a discipline." }, untestable: "That each is a permission, a duty or a discipline, and that `o` makes it a standing one: no question of the solver asks what kind of say it is." },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:" }, given: "zazozon zalazun zal vowurol ….", follows: "zazozon vowurol ….", fill: [{ group: "sayWord" }], unanswered: [{ part: ["object", "extraNoun"], why: "it asks the say of someone the sentence does not name" }] },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:" }, given: "zazozon zalazun zal dodozel vayebel ….", follows: "zazozon dodozel vayebel ….", fill: [{ group: "sayWord" }], unanswered: [{ part: ["extraNoun"], why: "it asks the say of someone the sentence does not name" }] },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:" }, given: "zazozon zalazun zal bahelan vezuyol ….", follows: "zazozon bahelan vezuyol ….", fill: [{ group: "sayWord" }], unanswered: [{ part: ["object"], why: "it asks the say of someone the sentence does not name" }] },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:" }, given: "zazozon zalazun zal vowurol ….", follows: "zalazun vowurol ….", fill: [{ group: "sayWord" }], unanswered: [{ part: ["object", "extraNoun"], why: "it asks the say of someone the sentence does not name" }] },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:" }, given: "zazozon zalazun zal dodozel vayebel ….", follows: "zalazun dodozel vayebel ….", fill: [{ group: "sayWord" }], unanswered: [{ part: ["extraNoun"], why: "it asks the say of someone the sentence does not name" }] },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:" }, given: "zazozon zalazun zal bahelan vezuyol ….", follows: "zalazun bahelan vezuyol ….", fill: [{ group: "sayWord" }], unanswered: [{ part: ["object"], why: "it asks the say of someone the sentence does not name" }] },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:" }, works: "zual vowurol ….", fill: [{ group: "sayWord" }] },
    { cite: { anchor: "permission-consent.md#say-reach", quote: "When a say word covers a list or an *every*, it applies to each member, whatever its answer: `zazozon zalazun zal vowurol hwuval.` lets each of them walk, and a ban works the same way:" }, untestable: "That a say under an *every* reaches each member: the solver names no members of everyone." },
  ],
  summaries: {
    texts: [
      { anchor: "permission-consent.md#permission", says: "A requirement gives permission (`hwuvol` → `hwuval`; same for `hwuvom`, `hwuvor`); a ban takes it away (`hwuvul` → not `hwuval`).", kind: "pending", why: "the solver runs it (`requires` and `bans`, every-program.ts), but an every-program row has no witness and backs no sentence, and no construction row states the inference" },
      { anchor: "permission-consent.md#say-reach", says: "Which one holds, in order: a later say with the opposite answer and the same source, whose say, reach and ending replaces the earlier, and so does the same say again after `huvum` (`huvur` does not); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} counts only when no `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} say fits the act; a ban holds over an allow from any source (`e`{data-form=form.vowelSeries.front} counts as an allow), so `zazozon vowurol hwovam hwuvum.` → not this walk; requirement vs ban → the rules hold over a person, two people → the ban.", name: "which-one-holds", kind: "pending", why: "the solver runs the steps (`say.withdrawn.*`, `say.cand.*`, `say.beats.*`, every-program.ts), but an every-program row has no witness and backs no sentence, and no construction row states the precedence" },
      { anchor: "permission-consent.md#say-reach", says: "`zazozon vowurol hwuvul.` then `zazozon vowurol hwuvam blalazun.` (either order) → the ban holds.", name: "then-either-order", kind: "pending", why: "the solver runs it (`say.beats.ban`, every-program.ts), but an every-program row has no witness and backs no sentence, and no construction row states the precedence across two turns" },
      { anchor: "permission-consent.md#say-reach", says: "Over a list or an every: the say word applies to each member, whatever its answer, a ban included (`zazozon zalazun zal vowurol hwuvul.` forbids each walk).", name: "over-list-or", kind: "pending", why: "the solver runs it (`members`, translate.ts), but no field states the spread over a list's members" },
    ],
    order: [
      { anchor: "permission-consent.md#say-words", order: ["word.family.say#say-word-one", "word.family.say#shape-in-order", "word.family.say#azozon-may-walk", "word.family.say#say-word-states", "choose word.family.say", "word.family.say#needs-no-channel", "word.family.say#beside-if-because", "word.family.say#say-word-first", "word.family.say#say-word-after", "word.family.say#say-under-act"] },
      { anchor: "permission-consent.md#permission", order: ["word.family.say#say-of-someone", "word.family.say#on-that-person", "word.family.say#answers-endings-allow", "pending", "saySpeaker#speaker-in-clause", "saySpeaker#ask-permission-under", "word.family.say#near-miss", "hostedJob (src/grammar/knowing/core.ts)"] },
      { anchor: "permission-consent.md#consent", order: ["sayHost", "word.family.say#alazun-agreed-to", "word.family.say#say-word-states", "word.family.say#up-to-them", "reader word.family.say", "word.family.say#check-in-letter", "word.family.say#verb-that-puts", "reserved.sayPlural"] },
      { anchor: "permission-consent.md#say-reach", order: ["word.family.say#reach-vowel-after", "word.family.say#this-act-yes", "choose word.family.say", "word.family.say#standing-generally-fine", "sayHost#toward-one-party", "word.family.say#type-across-scenes", "word.family.say#pairs-compose-as", "sayHost#only-and-pair", "word.family.say#two-say-words", "pending#which-one-holds", "pending#then-either-order", "pending#over-list-or", "word.family.say#not-both-requirement"] },
    ],
  },
} satisfies GrammarFile;
