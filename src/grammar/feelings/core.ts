// The rows of how-you-feel.md and thanks-and-sorry.md (the feelings family): the feeling word and its tail;
// what the engines do today (filled in P2 of grammar-tables-feelings-topic).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/feelings/core.ts",
  constructions: [
    // ---- the feeling word: a sake word with an urge vowel and a last ending (`construction-trace.ts`, the
    // `family.horizon` test). No urge vowel and no last ending has a trace id of its own; the sake word's stance and
    // mid-word ending fire the sakes family's rows (`sake.stance.*`, `sake.ending.*`). ----
    {
      id: "sake.emotion",
      idKey: "lexReading:sake",
      shape: "word",
      summary: "emotion tail (urge vowel + duration ending)",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "emotion" }],
      status: "allowed",
      cite: [
        { anchor: "how-you-feel.md#feeling-word", quote: "Take a [sake word](sakes.md#word-shape), which already says which need is involved and whether it is met, and add two things to its end: one vowel for the **urge**, what the feeling pulls you to do, and a last `-m`." },
        { anchor: "how-you-feel.md#feeling-word", quote: "The last ending says how long the feeling itself lasts." },
        // A feeling word beside NOTIONAL on one clause: text order (the `sake` × `notional` pair row, whose text cite
        // in sakes/core.ts is the first of these sentences), and a `/w/` feeling word sits inside the claim.
        { anchor: "notional.md#follow-up-endings-notional", quote: "With NOTIONAL first, the feeling is part of the imagined scene, and you don't claim to feel it:" },
        { anchor: "notional.md#follow-up-endings-notional", quote: "With the feeling word first, you have the feeling now, and it is about the scene you imagine:" },
        { anchor: "notional.md#follow-up-endings-notional", quote: "A feeling word on `/w/` before [`goyom`](how-you-feel.md#feeling-about-a-thing) is part of what the sentence says about its noun, so NOTIONAL covers it wherever it sits" },
        { anchor: "how-you-feel.md#feeling-word", quote: "feeling word = sake word (sake root + `tha` met / `thu` unmet + ending) + urge vowel + last `-m`" },
        { anchor: "how-you-feel.md#feeling-word", quote: "`thudathum` + `u` + `-m` = `thudathumum`." },
        { anchor: "how-you-feel.md#feeling-word", quote: "Contrast: `thudathum.` (a need of mine is unmet) vs `thudathumum.` (… and I want to get away)." },
        { anchor: "how-you-feel.md#feeling-word", quote: "The sake word's ending sits mid-word and keeps its meaning; last ending = how long the feeling lasts, `-m` *lingering* (stays a while, then passes)." },
        { anchor: "how-you-feel.md#feeling-word", quote: "Can't tell which need → `uda`; naming it changes nothing else (`thunathumum`)." },
        { anchor: "how-you-feel.md#urges", quote: "urge vowel = vowel of a one-vowel hook, read as a movement: `a` STAYING (*in*: stay in it), `e` AIMED (*at*: act on a target), `o` GIVING (*for*: do something for someone), `u` AWAY (*from*: move off)." },
        { anchor: "how-you-feel.md#urges", quote: "Contrasts: `thawethamam.` / `thawethamem.`; `thewathumom.` / `thewathumum.`" },
        { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "feeling word goes on a noun as a plain sake word does; the noun is what the feeling is about." },
        { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "Your own thing: feeling word on `/ɡ/` after it (`zobewom guwathamam.`)" },
        { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "Not yours: feeling word on `/w/` right before `goyom` *as stimulus* (`zonal wawethumem goyom blalazun.`)." },
        { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "Contrast `zonal gawethumem blalazun.` (my memo) vs `zonal wawethumem goyom blalazun.` (a memo you only react to)." },
        { anchor: "how-you-feel.md#feeling-no-object", quote: "Feeling word on a clause → about the clause's event (`zalazun vowurol thawethamam.`; English *moved that …*, *glad that …*)." },
        { anchor: "how-you-feel.md#predicted-feeling", quote: "prediction (fear, worry, hope) → MAY `thomam` beside the feeling word; the sake word then says what the event may cost or pay off, not what it has." },
        { anchor: "how-you-feel.md#predicted-feeling", quote: "Contrast: `thomam thobathumum.` (may be in danger) vs `thobathumum.` (the danger is real)." },
      ],
      accept: [
        { text: "thudathumum.", teach: true },
        { text: "thawethamam.", teach: true },
        { text: "zobewom guwathamam.", teach: true },
        { text: "zonal wawethumem goyom blalazun.", teach: true },
        "zonal gawethumem blalazun.",
        { text: "thunathumum.", teach: true },
        { text: "zalazun vowurol thawethamam.", teach: true },
        { text: "thomam thobathumum.", teach: true },
        "thudathumul.",
        "thudathumur.",
        { text: "zalazun theyum vudurul thawethumam.", teach: true },
        { text: "thawethumam zalazun theyum vudurul.", teach: true },
        { text: "zalazun theyum wawethumam goyom.", teach: true },
      ],
      reject: [],
      // The feeling word under NOTIONAL and over it read apart; after the verb it still covers a later NOTIONAL.
      differ: [
        ["thudathumum.", "thudathum."],
        ["zalazun theyum vudurul thawethumam.", "thawethumam zalazun theyum vudurul."],
        ["thudathumum.", "thudathumul."],
        ["thawethamam.", "thawethamem."],
        ["thewathumom.", "thewathumum."],
        ["zonal gawethumem blalazun.", "zonal wawethumem goyom blalazun."],
        ["thomam thobathumum.", "thobathumum."],
      ],
      same: [["zalazun theyum wawethumam goyom.", "zalazun wawethumam goyom theyum."]],
    },
    // ---- the tail's limits (`enforceWord`, enforce-word.ts, after `sakeStackedVowel` and before `prescriptionSlot`
    // and `sakeEnding`): a tail after the stance vowel `e`, or a tail with the last ending `-n`. The slots hold on any
    // x family; the site runs them on a sake word only. ----
    {
      id: "emotionTail",
      shape: "word",
      rejection: "emotionTail",
      slots: [{ horizon: true, stanceVowel: ["e"] }, { horizon: true, endings: ["n"] }],
      slotsList: "rejected",
      status: "allowed",
      message: "the emotion tail goes on tha / tho / thu and ends in -r / -m / -l",
      messageAt: "how-you-feel.md#feeling-word",
      cite: [
        { anchor: "feelings.md#emotion-compose", quote: "Prescription `the` is advice, not a feeling, so it takes no urge." },
        { anchor: "sakes.md#word-shape", quote: "The ending is `-l`, `-m`, or `-r`, on the one scale of how long the effect lasts, and never `-n`." },
      ],
      noTeaching: {
        "sakes.md#word-shape": "Its sakes.md#word-shape cite states the sake ending; the emotion tail is taught later, at how-you-feel.md#feeling-word, so that section can show no feeling word.",
      },
      accept: ["zobewom guwathamel.", "zobewom guwathamer.", "thudathumum.", { text: "zobewom guwathamoem.", teach: true }],
      reject: ["zobewom guwathemol.", "zobewom guwathamon.", "thudathemem.", "thudathumun.", "thudathumen."],
    },
    // ---- reservation: a second `bl-` word after a feeling word (`enforceLocks`, enforce-word.ts: a `bl-` word with
    // no host). Beside `reserved.blNoHost` (clause/core.ts), which states the rule for every `bl-` word. ----
    {
      id: "reserved.feelingSecondBl",
      shape: "predicate",
      rejection: "blNoHost",
      predicate: "enforceLocks",
      status: "closed",
      decision: "design-decisions.md#feeling-words",
      note: "The one `bl-` is the landmark or whose stake.",
      advice: "Say someone else's stake in a sentence of its own, on a plain sake word, then your feeling (`thunathul blazozon. thudathumoem blazozon.`).",
      accept: ["thunathul blazozon. thudathumoem blazozon.", "thudathumem blazozon."],
      reject: ["thudathumem blazozon blalazun.", "thawethamam blazozon blalazun."],
    },
  ],
  prose: {
    judged: ["how-you-feel.md", "thanks-and-sorry.md"],
    noise: [
      { anchor: "how-you-feel.md#body-sensation", quote: "Say it as a [property](predication.md#classification-property) sentence, the pattern for *X is Y*: the body part, then a `/ɡ/` word that says what it's like, with no verb for *is*.", why: "points to the property sentence, whose rule is predication.md's rows" },
      { anchor: "how-you-feel.md#body-sensation", quote: "English says *my chest*, but here you name no owner.", why: "usage advice; no rule rejects an owner" },
      { anchor: "how-you-feel.md#feeling-label", quote: "That leaves three labels with no partner in the table, `gonumul` *angry*, `gewemul` *worried* and `gadamul` *tired*, to learn on their own.", why: "a vocabulary list" },
      { anchor: "how-you-feel.md#feeling-word", quote: "That's the most common case, which is why every feeling word on this page ends in it.", why: "a remark on this page's examples; `-l` and `-r` are accepted (`thudathumul.`, `thudathumur.`)" },
      { anchor: "how-you-feel.md#urges", quote: "No urge is the correct one to have.", why: "usage advice" },
      { anchor: "how-you-feel.md#urge-landmark", quote: "With no `bl-` word, the urge points at someone unnamed: `thunathumem.` is *my say was taken, and I want to take it up with someone*.", why: "a reading claim; no form is ruled out, and the reader adds no link" },
      { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "For something of yours, put the feeling word on `/ɡ/` after the noun, where it also says the thing is yours, with no separate word for *my* ([personal possession](sakes.md#personal-possession)).", why: "restates sakes.md#personal-possession, which the sake rows cite" },
      { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "So when the thing is someone else's or no one's, like a coworker's memo or the weather, keep the feeling word off `/ɡ/`.", why: "usage advice; no rule can tell whose a thing is" },
      { anchor: "thanks-and-sorry.md#saying-thanks", quote: "Ageben has no set phrase like *thank you*.", why: "a gap in vocabulary; no form is ruled out" },
      { anchor: "thanks-and-sorry.md#saying-sorry", quote: "With `-l` the harm can't be undone as far as you can tell, and with `-r` it has no lasting impact:", why: "restates the changeability readings of sake.ending.u.l and sake.ending.u.r (cite sakes.md)" },
    ],
    pending: [
      { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "With no `bl-` word, a [directed](#urges) urge, `e`, `o`, or `u`, points at the noun itself: `zonal wawethumum goyom.` is *the memo costs me connection, and I want to get away from it*.", why: "nothing fires or links the urge to the noun without a `bl-` word, and no field could state it" },
      { anchor: "how-you-feel.md#feeling-no-object", quote: "A feeling word alone on `/th/`, with no noun and no event beside it, is still a whole sentence.", why: "the engine runs it in code (`isLoneSake` in `verblessKind`), and no row field states an exemption from `shortReplyNoSentence`" },
      { anchor: "thanks-and-sorry.md#saying-sorry", quote: "You saw with [advice for a sake](ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake) that a sake word with no `/b/` is about *your* sake, and that holds here too.", why: "Whose stake a sake word serves is a reading no row states yet." },
    ],
  },
  summaries: {
    judged: ["thanks-and-sorry.md", "how-you-feel.md"],
    noise: [
      { anchor: "thanks-and-sorry.md#saying-thanks", quote: "No set phrase for *thank you*.", why: "a gap in vocabulary; no form is ruled out" },
      { anchor: "thanks-and-sorry.md#saying-thanks", quote: "Pick the sake actually served: `thawetham.` (relatedness) vs `thuwatham.` (competence).", why: "advice on which sake root to pick, with the roots' glosses; no form is ruled out" },
      { anchor: "thanks-and-sorry.md#saying-thanks", quote: "Endings = the met sake word's own, how long the effect lasts (sakes#time-horizon-endings-on-met)", why: "restates the time-horizon readings of the met endings (sake.ending.a.l, .a.m, .a.r, citing sakes.md) and the call before a clause (speech-moves.md#vocative); no form is ruled out" },
      { anchor: "thanks-and-sorry.md#saying-sorry", quote: "Endings = the unmet sake word's own, changeability, how long the harm lasts (sakes#sake-changeability)", why: "restates the root's sake and the changeability readings of sake.ending.u.l, .u.m and .u.r (citing sakes.md); no form is ruled out" },
      { anchor: "how-you-feel.md#body-sensation", quote: "body sensation = property sentence: body-part noun, then a `/ɡ/` word, no verb (`zobal gegewal.`, `zadedum garolem.`).", why: "points to the property sentence, whose rule is predication.md's rows" },
      { anchor: "how-you-feel.md#body-sensation", quote: "The `/ɡ/` word: a quality (`garolem` *heavy*) or a thing the part is like (`gegewal` *clamp*).", why: "a gloss of what the `/ɡ/` word may name (predication.md's rows); no form is ruled out" },
      { anchor: "how-you-feel.md#body-sensation", quote: "Name no owner: in a feeling sentence the body is yours.", why: "usage advice; no rule rejects an owner" },
      { anchor: "how-you-feel.md#body-sensation", quote: "Needs no interpretation: say it before you know what the feeling is.", why: "usage advice; no form is ruled out" },
      { anchor: "how-you-feel.md#feeling-label", quote: "label = English emotion word as a property root on `/ɡ/` after `zuwen`: `zuwen gonumul.` *I am angry*.", why: "points to the property sentence (predication.md's rows) with an emotion root from the lexicon; no form is ruled out" },
      { anchor: "how-you-feel.md#feeling-label", quote: "Names the feeling only: no need, no urge; use when that is all you can tell or want to share.", why: "what a label says and when to use it; no form is ruled out" },
      { anchor: "how-you-feel.md#feeling-label", quote: "Body sentence (`zobal gegewal.`) is about a body part; label (`zuwen gevemul.`) is about you and names the feeling.", why: "a gloss of two sentences' meanings; no form is ruled out" },
      { anchor: "how-you-feel.md#feeling-label", quote: "Table shape, a memory aid", why: "a memory aid for the labels' roots (the lexicon); the `-l` / `-m` senses are word-endings.md's rule" },
      { anchor: "how-you-feel.md#feeling-word", quote: "Four-ways table: body → label → feeling word with `uda` → named sake; stop where what you can tell stops.", why: "advice on which of the page's four ways to use; no form is ruled out" },
      { anchor: "how-you-feel.md#urges", quote: "No urge is correct; *Belongs when* lists fits.", why: "usage advice" },
      { anchor: "how-you-feel.md#urges", quote: "Two pulls mix → name the stronger.", why: "advice on choosing an urge, not a rule of form" },
      { anchor: "how-you-feel.md#urges", quote: "Unsure: `uda` for the sake, `a` when nothing pulls you to move.", why: "advice on what to pick when unsure; no form is ruled out" },
      { anchor: "how-you-feel.md#urge-landmark", quote: "No `bl-` → someone unnamed (`thunathumem.`).", why: "a reading claim; no form is ruled out, and the reader adds no link" },
      { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "Never `/ɡ/` for a thing that is not yours.", why: "usage advice: `/ɡ/` says the thing is yours, and no rule can tell whose a thing is" },
      { anchor: "how-you-feel.md#predicted-feeling", quote: "Lets you say you are afraid without claiming the danger is real.", why: "restates the contrast before it as what it lets you say; no form is ruled out" },
      { anchor: "how-you-feel.md#predicted-feeling", quote: "MAY keeps its follow-up endings: `thomal thobathumum.` = … and I will find out whether it is real.", why: "a pointer to MAY's follow-up endings (knowing.md#follow-up-endings-may), which knowing/may.ts's MAY row states" },
    ],
    pending: [
      { anchor: "thanks-and-sorry.md#saying-thanks", quote: "Thanks = a lone `/th/` sake word with stance vowel `a` (a met word): a whole sentence saying your sake is met, said to the one who acted.", why: "a lone sake word as a whole sentence runs in code (`isLoneSake` in `verblessKind`) and no row field states an exemption from `shortReplyNoSentence`; whose stake a sake word serves is a reading no row states yet, and the solver leaves a sake word with no claim unread (row 58)" },
      { anchor: "thanks-and-sorry.md#saying-sorry", quote: "Sorry = a `/th/` sake word with stance vowel `u` (an unmet word) + a `bl-` word right after it naming whose sake was hurt; the person you're talking to = `blawan`: `thawethum blawan.` No `bl-` word → your own sake unmet: `thawethum.` (that hurt my sense of connection).", why: "whose stake a sake word serves is a reading no row states yet: the reader gives the `bl-` word as the sake frame's `party`, and the solver leaves a sake word with no claim (`thawethum blawan.`) unread (row 58)" },
      { anchor: "thanks-and-sorry.md#saying-sorry", quote: "The `bl-` word can name anyone: `thawethum blalazun.` = a harm to Alazun, even told to someone else.", why: "whose stake a sake word serves is a reading no row states yet: the reader gives `blalazun` as the sake frame's `party`, and the solver leaves a sake word with no claim unread (row 58)" },
      { anchor: "thanks-and-sorry.md#saying-sorry", quote: "Met word + `bl-` person ≠ thanks: `thawetham blalazun.` = the act met Alazun's sake (*Alazun appreciated it*).", why: "whose stake a sake word serves is a reading no row states yet: the reader gives `blalazun` as the sake frame's `party`, and the solver leaves a sake word with no claim unread (row 58)" },
      { anchor: "how-you-feel.md#feeling-word", quote: "In a command it still says how the speaker feels; the command asks only for the act (`yol vowurol thudathumum.`).", why: "the sake family row's `remark` (sakes/core.ts) states it and the reader puts the feeling word over the force (`lexReading:sake > edge:force`), but a family row's cite backs no sentence and no construction row states it" },
      { anchor: "how-you-feel.md#feeling-no-object", quote: "feeling word alone on `/th/`, no noun or event beside it = whole sentence; the feeling is about nothing you can point to (`thawethumum.`); add the noun or event once you find it.", why: "the engine runs it in code (`isLoneSake` in `verblessKind`), and no row field states an exemption from `shortReplyNoSentence`" },
      { anchor: "how-you-feel.md#feeling-no-object", quote: "Near miss: feeling word on a `vuzuvem` clause = about the noun being there (`zalazun vuzuvem thudathumum.` ≠ *Alazun feels that something is off*).", why: "the feeling is the speaker's by the sake family's `feeling` member trait (`owner: speaker`), a family row field, whose cite backs no sentence; no construction row states it" },
    ],
  },
} satisfies GrammarFile;
