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
      id: "word.ending.r",
      shape: "word",
      summary: "-r resume",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "ending:r" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "pronouns.md#resume-r", quote: "Write the role letter for the role the new word has, then the antecedent's **whole stem** (everything between its role letter and its ending), then `-r`." },
        { anchor: "pronouns.md#resume-r", quote: "resume = role letter (role in the new sentence) + antecedent's whole stem + `-r`" },
      ],
      accept: [{ text: "zazozon vowurol. zazozor vehohel.", teach: true }, { text: "zodozel vowurol. zodozer vehohel.", teach: true }, { text: "zodozer vowurol.", teach: true }],
      reject: [],
    },
    {
      // Resolve takes the most recent word with the whole stem (src/parse/resolve.ts); no field states the match.
      id: "resolve.content.bound",
      shape: "reach",
      summary: "-r binds an earlier content word",
      dependsOn: "antecedent",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:content", classNote: "Whole-stem resume" },
      // The realizer writes a resume pinned to one sense as `←` and the root in the sense it pins, with the pin marked
      // (`dodozerl` → `d-←dog.pinned`; `pronounLeaf`, src/realize/terms-pronoun.ts).
      prefer: { realize: "pronounLeaf" },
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
        { anchor: "pronouns.md#resume-r", quote: "means the most recent word with that stem (`zazozon vowurol. zazozor vehohel.`)" },
        { anchor: "pronouns.md#resume-r", quote: "Common noun: `-l` again = a new one (`zodozel vowurol. zodozel vehohel.` = a second dog), `-r` = the same one, English *the* (`zodozel vowurol. zodozer vehohel.`)" },
        { anchor: "pronouns.md#resume-r", quote: "Role letter may differ from the antecedent's (`dodozel`, then `zodozer`)." },
        { anchor: "pronouns.md#resume-r", quote: "the clause as its own sentence, then resume the noun with `-r` in its role there (`zagayul vehohel. zazozon vezuyol bagayur.` = Azozon talks to the guard who sits)" },
        { anchor: "pronouns.md#resume-r", quote: "Two-root word resumes with its whole stem: `debahehar` the bedroom" },
        { anchor: "pronouns.md#resume-r", quote: "quoted words neither reach out nor are reached." },
      ],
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
      ],
      reject: [],
      differ: [
        ["zodozel vowurol. zodozer vehohel.", "zodozel vowurol. zodozel vehohel."],
        ["zazozon vehohel. zalazun vehoher.", "zazozon vehohel. zalazun vazozor."],
      ],
    },
    {
      // A resume with no earlier match, a name's included: the one you both know (`enforceBindings` lets it pass,
      // src/parse/enforce-binding.ts).
      id: "resolve.content.unbound",
      shape: "reach",
      summary: "-r with no earlier match (the one you both know)",
      dependsOn: "none",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:content" },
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
        { anchor: "pronouns.md#resume-r", quote: "`debaher` = the bed, never a bedroom." },
        { anchor: "pronouns.md#resume-r", quote: "No earlier match → the one you both know (`zodozer vowurol.`; a name too, even one the lexicon doesn't list), so `-r` can open a conversation." },
        { anchor: "pronouns.md#resume-r", quote: "Reaches back across topic changes to the last goodbye (`word-endings.md#greeting`), never past it" },
        { anchor: "pronouns.md#resume-r", quote: "One line: key = the stem, selector = the latest word with it, window = the conversation since the last goodbye, fallback = the one you both know." },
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
      shape: "reach",
      summary: "number -r binds an earlier number",
      taughtAt: "number-markers.md#number-endings",
      dependsOn: "antecedent",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:number", classNote: "A number resumed with `-r`" },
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
      shape: "reach",
      summary: "role -r binds an earlier role compound",
      taughtAt: "roles.md#role-compounds",
      dependsOn: "antecedent",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:role", classNote: "Resume by role compound" },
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
      slots: [{ set: "closed.pronoun", root: "uwen" }],
      predicate: "buildHeadTerm",
      reads: {
        class: "link",
        classKey: "slot:speaker",
        classAnchor: "pronouns.md#special-pronouns",
        classNote: "*I* (`zuwen`, `uwe` on `-n` in any role), whoever says the words it is in: inside a cite span to the reading that tells the quote, whose teller is the speaker there; anywhere else, after `darl` too, no `to`, the turn's speaker",
      },
      status: "allowed",
      cite: [
        { anchor: "here-there.md#deixis", quote: "Reported speech: after `darl`, the speaker is whoever says the whole sentence" },
      ],
      // A cite span's words are no words of the outer parse, which the slot check reads, so the cite form is a `differ`
      // witness only.
      accept: [{ text: "zalazun vezuyol darl zodozel vehohel em bluwen.", teach: true }, "zuwen vowurol."],
      reject: [],
      differ: [["zalazun vezuyol darl zodozel vehohel em bluwen.", "zalazun d[zodozel vehohel em bluwen] vezuyol."]],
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
      accept: ["zazozon vowurol. zazozor vayebel.", "zazozon dodozel vayebel. zodozen vowurol. zodozerl vehohel.", "zodozerm vayebel.", { text: "zazozon vowurol. zazozor dodozerm vayebel.", teach: true }],
      reject: ["zazozon vowurol. zazozorl vayebel.", "zazozon vowurol. zazozorm vayebel.", "zodozen vowurol. zodozerl vayebel."],
    },
    {
      id: "genericPlural",
      shape: "word",
      rejection: "genericPlural",
      slotsList: "rejected",
      slots: [
        { letters: ["z", "d", "b"], root: "eye", endings: ["n"], plural: true },
        { seam: "x", rightRoots: ["eye"], endings: ["n"], plural: true },
      ],
      status: "allowed",
      message: "the generic pronoun already means people at large, so it takes no -x",
      cite: [{ anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number and no `-x`, because it already means people at large." }, { anchor: "pronouns.md#generic-pronoun", quote: "generic pronoun = `eye` + `-n` in `/z/`, `/d/` or `/b/` (`zeyen`)" }, { anchor: "pronouns.md#generic-pronoun", quote: "No number, no `-x`." }],
      accept: [{ text: "zeyen vezuvel.", teach: true }, "zalazun theyomeyen vudurul."],
      reject: ["zeyenx vezuvel.", "xazozon zeyenx vowurol.", "zalazun theyomeyenx vudurul."],
    },
  ],
  prose: {
    judged: ["pronouns.md", "resume-sense.md"],
    noise: [
      { anchor: "pronouns.md#resume-r", quote: "Ageben has no separate article, and `-r` does that job.", why: "a comparison with English; the rule is `word.ending.r`" },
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
  summaries: {
    judged: ["pronouns.md"],
    noise: [
      { anchor: "pronouns.md#resume-r", quote: "Cue: `r` ≈ resume.", why: "a memory cue; it states no rule" },
      { anchor: "pronouns.md#role-pointers", quote: "Shorter than a resume.", why: "compares the two forms' length; it states no rule" },
      { anchor: "pronouns.md#role-pointers", quote: "Resume = the usual form; role pointer = a run of sentences about the same people, and *the other one* (`a`).", why: "advice on when to use which form; both parse" },
      { anchor: "pronouns.md#role-pointers", quote: "Vowel cues: `e` pick the one (the latest), `a` add another (the other one), `o` own (this sentence), `u` not said (unsaid); `-r` = who it is isn't in this word.", why: "memory cues; each vowel's and the ending's rule is its own sentence" },
      { anchor: "pronouns.md#themself", quote: "Cue: `o` = own (this sentence).", why: "a memory cue; it states no rule" },
      { anchor: "pronouns.md#the-other-one", quote: "Cue: `a` = add another (the other one).", why: "a memory cue; it states no rule" },
      { anchor: "pronouns.md#whoever-it-was", quote: "Cue: `u` = not said (unsaid).", why: "a memory cue; it states no rule" },
      { anchor: "pronouns.md#special-pronouns", quote: "`uwe` speaker = *I* (`zuwen`), `awa` listener = *you* (`zawan` / `dawan`), `aya` interlocutors = speaker and addressees together, inclusive *we* (`zayan`).", why: "glosses the three closed roots' senses; no form rule" },
      { anchor: "pronouns.md#special-pronouns", quote: "`zuwen dawan vayebel.` = I see you; `zawan duwen vayebel.` = you see me.", why: "two examples glossed; the rule they show (an ordinary role letter) is the first sentence's" },
      { anchor: "pronouns.md#special-pronouns", quote: "Own name where the name is the point (greeting, self-introduction, a mention that must mean you outside this conversation): `uwen` changes with each turn, a name does not.", why: "advice on when to use your own name; both forms parse" },
      { anchor: "pronouns.md#special-pronouns", quote: "*I and my people* / *you all* / *X and associates* → `-x`, not `aya`.", why: "points to associative `-x` (plurality.md) for meanings `aya` lacks; no form rule of its own" },
      { anchor: "pronouns.md#generic-pronoun", quote: "Claims nothing about a particular individual or about the listener: `zeyen vezuvel.` = one sleeps vs `zawan vezuvel.` = you, the person listening, sleep.", why: "glosses the generic sense against `awa`'s; no form rule" },
      { anchor: "pronouns.md#generic-pronoun", quote: "The speaker chooses between a general claim (`zeyen`) and their own experience.", why: "advice on what to say; no form rule" },
      { anchor: "pronouns.md#generic-pronoun", quote: "Other endings keep their own senses: `eyel` a person (`zeyel vezuvel.` = a person sleeps), `eyem` humanity.", why: "glosses `eyel` and `eyem`, whose `-l` and `-m` senses are word-endings.md's rows'" },
      { anchor: "pronouns.md#generic-pronoun", quote: "Cue: same root as `eyel` *person*.", why: "a memory cue; it states no rule" },
    ],
    pending: [
      { anchor: "pronouns.md#special-pronouns", quote: "`awa` = the person actually listening, never anyone at all (generic *you* → `eyen`).", why: "a closed word's reading, which no field states" },
    ],
  },
} satisfies GrammarFile;
