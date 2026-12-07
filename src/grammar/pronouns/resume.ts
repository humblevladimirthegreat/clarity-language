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
      ],
      accept: ["zazozon vowurol. zazozor vehohel.", "zodozel vowurol. zodozer vehohel.", "zodozer vowurol."],
      reject: [],
    },
    {
      // Resolve takes the most recent word with the whole stem (src/parse/resolve.ts); no field states the match.
      id: "resolve.content.bound",
      shape: "reach",
      summary: "-r binds an earlier content word",
      reach: "antecedent",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:content", classNote: "Whole-stem resume" },
      // The realizer writes a resume pinned to one sense as `←` and the root in the sense it pins, with the pin marked
      // (`dodozerl` → `d-←dog.pinned`; `pronounLeaf`, src/realize/terms-pronoun.ts).
      prefer: { realize: "pronounLeaf" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "pronouns.md#resume-r", quote: "The role letter is the word's role in the new sentence, so it doesn't have to match the antecedent's." },
        { anchor: "pronouns.md#resume-r", quote: "A word built from two roots resumes with its whole stem too." },
        { anchor: "resume-sense.md#how-english-approximates-r", quote: "Like every resume, it takes the most recent word with its stem, so after `welazem` *very*, `welazer` is *very* once more:" },
        { anchor: "resume-sense.md#how-english-approximates-r", quote: "The noun roles `/z/`, `/d/` and `/b/` count as one kind, and every other role letter is a kind of its own." },
        { anchor: "resume-sense.md#how-english-approximates-r", quote: "Every other closed root resumes with `-r` like any content root, so `thoher` after `thohem` is the same condition again:" },
        { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "To recast it, change only the first letter to the new role letter, and keep the whole stem and `-r`." },
        { anchor: "resume-sense.md#resuming-in-a-different-role", quote: "A resume reaches a word of another kind only when no word of its own kind has the stem." },
      ],
      accept: [
        "zazozon vowurol. zazozor vehohel.",
        "zodozel vowurol. zodozer vehohel.",
        "zazozon dodozel vayebel. zodozer veruvol.",
        "zazozon debahehal vayebel. zalazun debahehar vayebel.",
        "zazozon welazem gugowul. zalazun welazer gerulol.",
        "zazozon welazem gelazem. zalazun welazer gugowul.",
        "zalazun vowurol thohem blerulal. zazozon vowurol thoher.",
        "zazozon vehohel. zalazun vazozor.",
        "zodozel vowurol. zodozerl vehohel.",
      ],
      reject: [],
      differ: [
        ["zodozel vowurol. zodozer vehohel.", "zodozel vowurol. zodozel vehohel."],
        ["zazozon vehohel. zalazun vehoher.", "zazozon vehohel. zalazun vazozor."],
      ],
    },
    {
      // A resume of a lexicon stem with no earlier match: the one you both know (`isLexiconStemResume`,
      // src/parse/enforce-binding.ts).
      id: "resolve.content.unbound",
      shape: "reach",
      summary: "-r with no earlier match (the one you both know)",
      reach: "none",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:content" },
      // The realizer writes a pinned resume with no earlier word of its sense as `←` and the root in the sense it pins,
      // with the pin marked (`zodozerm` → `z-←loyalty.pinned`; `pronounLeaf`, src/realize/terms-pronoun.ts).
      prefer: { realize: "pronounLeaf" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "pronouns.md#resume-r", quote: "When nothing earlier matches, `-r` on a word from the lexicon means the one you both already know (*the dog*, meaning the household's dog)." },
        { anchor: "pronouns.md#resume-r", quote: "`debaher` is *the bed* and never points at a bedroom, and here nobody has mentioned a bed:" },
        { anchor: "resume-sense.md#resume-sense", quote: "A pinned resume with no earlier word of that sense works the way plain `-r` does when it has no earlier match: it means the one you both already know, so `zodozerm` with no loyalty mentioned earlier is *the loyalty* you both know." },
      ],
      accept: ["zodozer vowurol.", "zazozon debahehal vayebel. zalazun debaher vayebel.", "zodozerm vowurol."],
      reject: [],
    },
    // A content resume with no antecedent whose stem is no lexicon stem (a name not yet said): `enforceBindings`
    // (src/parse/enforce-binding.ts) keeps the lexicon lookup and runs this row, a content binding with no antecedent, only
    // when the lookup fails. A taught rule, so ruled.
    {
      id: "resumeUnbound",
      shape: "predicate",
      rejection: "resumeUnbound",
      bind: { kind: "content", state: "unbound" },
      status: "allowed",
      message: "an -r resume spells an earlier word's whole stem, or a lexicon stem",
      cite: { anchor: "pronouns.md#resume-r", quote: "On a name it doesn't list, `-r` needs the name earlier in the conversation." },
      accept: ["zalazun vowurol. zalazur vehohel."],
      reject: ["zabubur vowurol.", "zalazun vowurol. zelur vehohel."],
    },
    {
      // The class row of `anaphor:number`; the construction is homed on number-markers.md#number-endings.
      id: "resolve.number.bound",
      shape: "reach",
      summary: "number -r binds an earlier number",
      taughtAt: "number-markers.md#number-endings",
      reach: "antecedent",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:number", classNote: "A number resumed with `-r`" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "number-markers.md#number-endings", quote: "`-r` is a resume: it points back to a number, code, or rank you already stated." },
      ],
      accept: ["zalazun dragel vayebel. zazozon drager vayebel.", "zazozon d_7 vayebel. zalazun d=_7 vayebel."],
      reject: [],
    },
    {
      // The class row of `anaphor:role`; the constructions are homed on roles.md#role-compounds.
      id: "resolve.role.bound",
      shape: "reach",
      summary: "role -r binds an earlier role compound",
      taughtAt: "roles.md#role-compounds",
      reach: "antecedent",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:role", classNote: "Resume by role compound" },
      status: "allowed",
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "roles.md#roles", quote: "With the ending `-r`, you mean the participant of a particular earlier event (*the one teaching*)." },
      ],
      accept: ["zazozon vehohel. zwuzehoher vowurol.", "zalazun voguyol. zazozon dwudoguyor vayebel."],
      reject: [],
    },
    // ---- pronouns.md#generic-pronoun ----
    // `eye` + `-n` with `-x`, as a noun or a holder's right root (`isGenericPronoun`, src/parse/resolve.ts), in
    // `enforceWord` (src/parse/enforce-word.ts). A holder has one right root, so `rightRoots` is that root.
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
      cite: { anchor: "pronouns.md#generic-pronoun", quote: "The generic pronoun takes no number and no `-x`, because it already means people at large." },
      accept: ["zeyen vezuvel.", "zalazun theyomeyen vudurul."],
      reject: ["zeyenx vezuvel.", "xazozon zeyenx vowurol.", "zalazun theyomeyenx vudurul."],
    },
  ],
  prose: {
    judged: ["pronouns.md", "resume-sense.md"],
    noise: [
      { anchor: "pronouns.md#resume-r", quote: "Ageben has no separate article, and `-r` does that job.", why: "a comparison with English; the rule is `word.ending.r`" },
      { anchor: "pronouns.md#resume-r", quote: "**Compare with:** the lexicon doesn't list every name (a new person, a pet's name).", why: "a fact of the lexicon; the rule is the next sentence, `resumeUnbound`" },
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
      { anchor: "resume-sense.md#resume-sense", quote: "Only a content word or a compound takes `-rl` / `-rm`; a name has no sense to pin.", why: "the engine accepts a pinned name and reads it as a plain resume (`zazozon vowurol. zazozorl vayebel.`)" },
      { anchor: "pronouns.md#special-pronouns", quote: "`awa` is always the person actually listening, never *anyone at all*: English generic *you* has its own pronoun, taught in the next section.", why: "a closed word's reading, which no field states" },
    ],
  },
} satisfies GrammarFile;
