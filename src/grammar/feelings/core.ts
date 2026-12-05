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
      shape: "word",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "emotion" }],
      status: "allowed",
      cite: [
        { anchor: "how-you-feel.md#feeling-word", quote: "Take a [sake word](sakes.md#word-shape), which already says which need is involved and whether it is met, and add two things to its end: one vowel for the **urge**, what the feeling pulls you to do, and a last `-m`." },
        { anchor: "how-you-feel.md#feeling-word", quote: "The last ending says how long the feeling itself lasts." },
      ],
      accept: ["thudathumum.", "thawethamam.", "zobewom guwathamam.", "zonal wawethumem goyom blalazun.", "thudathumul.", "thudathumur."],
      reject: [],
      differ: [["thudathumum.", "thudathum."]],
    },
    // ---- the tail's limits (`enforceWord`, enforce-word.ts, after `sakeStackedVowel` and before `prescriptionSlot`
    // and `sakeEnding`). The guard stays in code: no slot field names an `x` family's horizon (*has an emotion tail*)
    // or its stance vowel `e`. The last ending `-n` is what a slot could state; the `the` half could not. ----
    {
      id: "emotionTail",
      shape: "predicate",
      rejection: "emotionTail",
      predicate: "enforceWord",
      status: "allowed",
      cite: [
        { anchor: "feelings.md#emotion-compose", quote: "Prescription `the` is advice, not a feeling, so it takes no urge." },
        { anchor: "sakes.md#word-shape", quote: "The ending is `-l`, `-m`, or `-r`, with the meaning from that stance's table, and never `-n`." },
      ],
      accept: ["zobewom guwathamel.", "zobewom guwathamer.", "thudathumum."],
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
      { anchor: "how-you-feel.md#urge-landmark", quote: "`a` has no landmark, because staying in a feeling points at no one.", why: "the landmark rows are feelings/more.ts's (reading.feelingLandmark): backed there when that row quotes it" },
      { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`, which has no landmark, a `bl-` word keeps that plain reading: it names whose stake the feeling is about.", why: "the stake rows are feelings/more.ts's (reading.feelingStake): backed there when that row quotes it" },
      { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "With no `bl-` word, `e`, `o`, or `u` points at the noun itself: `zonal wawethumum goyom.` is *the memo costs me connection, and I want to get away from it*.", why: "nothing fires or links the urge to the noun without a `bl-` word, and no field could state it" },
      { anchor: "how-you-feel.md#feeling-no-object", quote: "A feeling word alone on `/th/`, with no noun and no event beside it, is still a whole sentence.", why: "the engine runs it in code (`isLoneSake` in `verblessKind`), and no row field states an exemption from `shortReplyNoSentence`" },
      { anchor: "thanks-and-sorry.md#saying-sorry", quote: "You saw with [advice for a sake](ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake) that a sake word with no `/b/` is about *your* sake, and that holds here too.", why: "Whose stake a sake word serves is a reading no row states yet." },
    ],
  },
} satisfies GrammarFile;
