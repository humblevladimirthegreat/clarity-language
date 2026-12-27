// The rows of tone-marks.md (the speech family): the tone marks; what the engines do today (filled in P2 of
// grammar-tables-speech-dependents).
//
// The marks are tokens, not words: `enforceTones` (enforce-word.ts) reads them off the token stream before any word
// exists, names each stack (`toneStack`, from the non-exported `TONE_MARKS` chars) and records its scope. No slot
// picks a mark token and no parser set holds the mark names, so each `tone.mark.*` is its own `word` row with no slot,
// and the three rejections are `predicate` rows (run-state R3, Fields). `classKeyOf` reads every `tone.*` id as
// `edge:tone` (classes.ts), a clause-reach frame of the attitude family (`FRAME_KEYS`, scope.ts).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/speech/tone.ts",
  constructions: [
    // ---- the five marks, each single and doubled (`!` strong, `?` unsure, `%` joking, `&` contrast, `;` warm) ----
    {
      id: "tone.mark.strong",
      shape: "word",
      summary: "! strong feeling",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "A free-standing mark at the start applies to the whole sentence, because every word comes after it:" },
        { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." },
      ],
      agentText: [
        { anchor: "tone-marks.md#showing-your-tone", says: "tone mark = `!` strong feeling, `?` rising voice, open and not settled (unsure on a claim; in a question, how asking sounds), `%` joking, `&` contrast, `;` warm.", name: "tone-mark-strong" },
        { anchor: "tone-marks.md#showing-your-tone", says: "Voice only: never changes the speech act (`yel` asks; `?` only raises the voice), and the sentence still ends in a period.", name: "voice-only-never" },
      ],
      accept: [{ text: "! zazozon vowurol.", teach: true }, { text: "!yel zazozon vowurol.", teach: true }, { text: "! zazozon ?vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "tone.mark.strong2",
      shape: "word",
      summary: "!! stronger feeling",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Doubling a mark makes it stronger, and combining two marks mixes their tones:" },
      ],
      accept: [{ text: "zazozon !!vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "tone.mark.unsure2",
      shape: "word",
      summary: "?? very unsure",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Doubling a mark makes it stronger, and combining two marks mixes their tones:" },
        { anchor: "word-reach.md#doubling", quote: "A doubled tone mark is a stronger tone, so `??` in `zazozon ??dodozel vayebel.` is very unsure about the dog ([tone marks](tone-marks.md#showing-your-tone))." },
      ],
      agentText: [
        { anchor: "word-reach.md#doubling", says: "**intensify**: the same word twice is stronger, and the two commute: an act word (`yul yul vozuyul.` = don't sneak, I mean it; still forbids), a tone mark (`zazozon ??dodozel vayebel.` = very unsure about the dog)." },
      ],
      accept: [{ text: "zazozon ??dodozel vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "tone.mark.joking",
      shape: "word",
      summary: "% joking, not literal",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "A later one applies only to the words after it, so two of them divide the sentence into two stretches:" },
      ],
      agentText: [
        { anchor: "tone-marks.md#showing-your-tone", saidBy: "tone.mark.strong#tone-mark-strong" },
      ],
      accept: [{ text: "% zazozon vowurol.", teach: true }, { text: "! zazozon % dodozel vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "tone.mark.joking2",
      shape: "word",
      summary: "%% broadly joking",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Doubling a mark makes it stronger, and combining two marks mixes their tones:" },
      ],
      accept: [{ text: "%% zazozon vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "tone.mark.contrast",
      shape: "word",
      summary: "& contrastive focus",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." },
        { anchor: "tone-marks.md#emphasis-and-clefts", quote: "If it sets one person or thing against others (*Azozon, not someone else*), put `&` on that word." },
      ],
      agentText: [
        { anchor: "tone-marks.md#showing-your-tone", saidBy: "tone.mark.strong#tone-mark-strong" },
        { anchor: "tone-marks.md#showing-your-tone", says: "`&` = the only way to single out a word." },
        { anchor: "tone-marks.md#emphasis-and-clefts", says: "English emphasis that sets one person or thing against others → `&` on that word: subject `&zazozon dogozel vayebel.`, object `zazozon &dogozel vayebel.`, act `zazozon dogozel &vayebel.` English emphasis that only puts the new part first (answering *what?*) → the plain sentence `zazozon dogozel vayebel.`; what came before shows which part is new." },
      ],
      accept: [{ text: "zazozon &dodozel vayebel.", teach: true }, { text: "&zazozon dogozel vayebel.", teach: true }, { text: "zazozon &dogozel vayebel.", teach: true }, { text: "zazozon dogozel &vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "tone.mark.contrast2",
      shape: "word",
      summary: "&& strong contrast",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Doubling a mark makes it stronger, and combining two marks mixes their tones:" },
      ],
      accept: [{ text: "zazozon &&dodozel vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "tone.mark.warm",
      shape: "word",
      summary: "; warm, affectionate",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "The last two marks, `%` and `;`, go in the same places:" },
      ],
      agentText: [
        { anchor: "tone-marks.md#showing-your-tone", saidBy: "tone.mark.strong#tone-mark-strong" },
      ],
      accept: [{ text: ";zalazun dodozel vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "tone.mark.warm2",
      shape: "word",
      summary: ";; very warm",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Doubling a mark makes it stronger, and combining two marks mixes their tones:" },
      ],
      accept: [{ text: ";;zalazun dodozel vayebel.", teach: true }],
      reject: [],
    },
    // Two different marks in one stack (`?!`, `%;`, `&!`). The order they are written in does not matter: `enforceTones`
    // records every stack in one order (`TONE_MARKS`, enforce-word.ts), the order of the page's own stacks.
    {
      id: "tone.mark.stack",
      shape: "word",
      summary: "two or more marks combined (`?!`, `&;`)",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Doubling a mark makes it stronger, and combining two marks mixes their tones:" },
        { anchor: "tone-marks.md#showing-your-tone", quote: "To mix tones on one word, stack them there: `! zazozon ?!vowurol.` makes the walking both strong and unsure." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Marks written together with no space between them are a stack, and their order doesn't matter: `?!` and `!?` sound the same." },
      ],
      agentText: [
        { anchor: "tone-marks.md#showing-your-tone", says: "Stack = marks with no space, any order (`?!` = `!?`), each at most twice: doubled → stronger, two marks → mixed; `!!!` and marks separated by a space are rejected." },
      ],
      accept: [{ text: "?! zalazun dodozel vayebel.", teach: true }, { text: "%;zalazun vowurol.", teach: true }, { text: "&!zalazun vowurol.", teach: true }, { text: "! zazozon ?!vowurol.", teach: true }, "!?zalazun dodozel vayebel."],
      reject: [],
      same: [["?!zalazun dodozel vayebel.", "!?zalazun dodozel vayebel."]],
    },
    // A mark before a span's role letter colors the whole span (`isWritingSpan`, enforce-word.ts).
    {
      id: "tone.scope.span",
      shape: "word",
      summary: "mark attached to a span",
      reads: { class: "frame:attitude", family: "attitude", classKey: "edge:tone", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "A mark in front of the role letter applies to all of the span:" },
      ],
      accept: [{ text: "zazozon ?d[azozon] vezuyol.", teach: true }],
      reject: [],
    },

    // ---- where a mark may stand: rules on tokens, before any word exists ----
    // A `?` or `!` token anywhere (`enforceTokens`, enforce.ts): the sentence ends in a period.
    {
      id: "sentenceEndMark",
      shape: "predicate",
      rejection: "sentenceEndMark",
      predicate: "enforceTokens",
      status: "allowed",
      message: "a sentence ends in `.`; `?` / `!` are tone-mark prefixes",
      cite: [{ anchor: "tone-marks.md#showing-your-tone", quote: "It never changes the speech act, because the act word sets that, and the sentence still ends in a period." }, { anchor: "dependents.md#dependent-clauses", quote: "The outer sentence is still a statement, so the whole stretch ends with a period." }, { anchor: "questions.md#question", quote: "End a written question with a period, like any sentence." }, { anchor: "questions.md#question-tone", quote: "Here it comes before the words it applies to, and the sentence still ends in a period." }, { anchor: "sentence-linkers.md#past-a-period", quote: "In writing, a **period** closes the sentence body, whatever the speech act." }],
      agentText: [
        { anchor: "dependents.md#dependent-clauses", says: "Outer sentence stays a statement → period, also after `derl`." },
        { anchor: "questions.md#question", saidBy: "finalPeriod (src/grammar/speech/turns.ts)" },
        { anchor: "questions.md#question-tone", says: "The sentence still ends in a period." },
        { anchor: "sentence-linkers.md#past-a-period", says: "period `.` closes the sentence body whatever the speech act; spoken = a rest, one silent beat.", name: "period-closes-sentence" },
        { anchor: "sentence-linkers.md#past-a-period", says: "The act word sets question / command, not the punctuation; `?` and `!` = tone marks, before the words they apply to.", name: "act-word-sets" },
        { anchor: "tone-marks.md#showing-your-tone", saidBy: "tone.mark.strong#voice-only-never" },
      ],
      accept: [{ text: "zazozon vowurol.", teach: true }, { text: "! zazozon vowurol.", teach: true }, { text: "zazozon vayebel derl zalazun vowurol.", teach: true }, { text: "yel zodozel vowurol. zogozel veruvol.", teach: true }],
      reject: ["zazozon vowurol!", "yel zazozon vowurol?", "zazozon vayebel derl zalazun vowurol?"],
    },
    // A mark before `.`, `?`, `!` or the end, or on a closing `}` (`enforceTones`, enforce-word.ts).
    {
      id: "toneTarget",
      shape: "predicate",
      rejection: "toneTarget",
      predicate: "enforceTones",
      status: "allowed",
      message: "a tone mark goes before a word, an island open {, or a span",
      cite: [{ anchor: "tone-marks.md#showing-your-tone", quote: "Write the mark *before* what it applies to, so you see the tone before you say the words." }],
      agentText: [
        { anchor: "tone-marks.md#showing-your-tone", says: "Written before what it applies to." },
      ],
      accept: ["zazozon !vowurol.", { text: "! zazozon vowurol.", teach: true }],
      reject: ["zazozon vowurol !.", "zazozon vowurol ?."],
      prefer: { preferSlot: "beforeHost" },
    },
    // A char outside `! ? % & ;` in a stack, a mark more than twice, marks with a space between them, or a free-standing
    // `!` before an attached mark (`enforceTones`, enforce-word.ts). D-23 rules out the third copy.
    {
      id: "toneStack",
      shape: "predicate",
      rejection: "toneStack",
      predicate: "enforceTones",
      status: "closed",
      decision: "D-23",
      advice: "Write a mark at most twice.",
      message: "a tone mark stack uses ! ? % & ; in any order, each at most twice; a space between marks is not a stack",
      cite: [
        { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." },
        { anchor: "tone-marks.md#showing-your-tone", quote: "Marks in a row with a space between them (`! !`) aren't one either." },
      ],
      agentText: [
        { anchor: "tone-marks.md#showing-your-tone", saidBy: "tone.mark.stack" },
      ],
      accept: [{ text: "zazozon !!vowurol.", teach: true }, { text: "?! zalazun dodozel vayebel.", teach: true }],
      reject: ["!!! zazozon vowurol.", "zazozon ???dodozel vayebel.", "! ! zazozon vowurol."],
    },

    // ---- reservations: no other mark ----
    {
      // `~` is the opaque marker: the word grammar gives no word for `~zazozon`.
      id: "reserved.toneTilde",
      shape: "word",
      noWord: true,
      // `~` in a tone mark's place, before the word.
      wordShape: {
        parts: [
          { name: "mark", glyph: ["~"] },
          { name: "word", rest: true },
        ],
      },
      status: "closed",
      decision: "D-23",
      advice: "Use one of `! ? % & ;`.",
      cite: { anchor: "tone-marks.md#showing-your-tone", quote: "In Ageben you write a **tone mark** in front of a word or a sentence to show that voice." },
      accept: [],
      reject: ["~zazozon vowurol."],
    },
    {
      id: "reserved.newToneMark",
      shape: "word",
      noSpelling: true,
      noWord: true,
      status: "open",
      note: "A new tone mark (whisper, sarcasm, …): no voice job is left, since `;`, `%` and `?` already cover quiet, sarcasm and hesitation.",
      advice: "Use `;`, `%` or `?`: they cover quiet, sarcasm and hesitation.",
      cite: { anchor: "tone-marks.md#showing-your-tone", quote: "In Ageben you write a **tone mark** in front of a word or a sentence to show that voice." },
      accept: [],
      reject: [],
    },
  ],
  prose: {
    judged: ["tone-marks.md"],
    noise: [
      { anchor: "tone-marks.md#speech-manner", quote: "A tone mark cannot do that, because it changes only your voice.", why: "contrasts what a tone mark means with a speech-manner stance; no form is ruled out" },
      { anchor: "tone-marks.md#tone-marks-sitting", quote: "To single out one word, as English does by stressing it or moving it, you mark that word only when you set it against others, because Ageben word order carries no emphasis.", why: "a summary of `&` (`tone.mark.contrast`) and of free word order (speech-moves.md); no form is ruled out" },
      { anchor: "tone-marks.md#showing-your-tone", quote: "When you speak, your voice shows how you feel and which word you stress, and English writing has only *!* and italics for that.", why: "*only* is about English writing; no form is ruled out" },
      { anchor: "tone-marks.md#showing-your-tone", quote: "A mark is never required, and it adds nothing when the words already say the tone.", why: "a sentence with no mark is plain; no form is ruled out" },
      { anchor: "tone-marks.md#showing-your-tone", quote: "`?` is the only mark that uses pitch: it raises the whole word it applies to.", why: "how `?` is said; no form is ruled out" },
      { anchor: "tone-marks.md#showing-your-tone", quote: "Here `!` applies to `zazozon`, and `vowurol` is only unsure:", why: "the reading of one example (`! zazozon ?vowurol.`, a `tone.mark.strong` witness); no form is ruled out" },
      { anchor: "tone-marks.md#showing-your-tone", quote: "**Compare with:** `yel` asks a question; `?` only raises the voice.", why: "a contrast of meanings; the rule is `sentenceEndMark` and `edge:tone` (voice only, never the act)" },
      { anchor: "tone-marks.md#showing-your-tone", quote: "A mark adds no syllables in speech: you say the words it applies to in that voice.", why: "how a mark is said; no form is ruled out" },
      { anchor: "tone-marks.md#emphasis-and-clefts", quote: "The [speech act](/speech-moves#act-word-order) sets a default order, and a sentence in any other order means the same, so word order carries no emphasis.", why: "word order is speech-moves.md's (`act-word-order`); a pointer, no form is ruled out here" },
      { anchor: "tone-marks.md#emphasis-and-clefts", quote: "- If it only puts the new part first, with nothing to set it against (answering *What does Azozon see?* with *It's a cat that Azozon sees*), write the plain sentence.", why: "advice on translating an English cleft; no form is ruled out" },
      { anchor: "tone-marks.md#intermediate-pick-one", quote: "`?` only raises the voice; **`yem`** makes the whole turn a soft question.", why: "a practice answer's meaning; no form is ruled out" },
    ],
    pending: [],
  },
  claims: [
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Marks written together with no space between them are a stack, and their order doesn't matter: `?!` and `!?` sound the same." }, works: "!?… vowurol. ?!… vowurol. !%… vowurol. %!… vowurol. !&… vowurol. &!… vowurol. !;… vowurol. ;!… vowurol. ?%… vowurol. %?… vowurol. ?&… vowurol. &?… vowurol. ?;… vowurol. ;?… vowurol. %&… vowurol. &%… vowurol. %;… vowurol. ;%… vowurol. &;… vowurol. ;&… vowurol.", fill: [{ group: "word", as: "subject" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Marks written together with no space between them are a stack, and their order doesn't matter: `?!` and `!?` sound the same." }, works: "!? zazozon …. ?! zazozon …. !% zazozon …. %! zazozon …. !& zazozon …. &! zazozon …. !; zazozon …. ;! zazozon …. ?% zazozon …. %? zazozon …. ?& zazozon …. &? zazozon …. ?; zazozon …. ;? zazozon …. %& zazozon …. &% zazozon …. %; zazozon …. ;% zazozon …. &; zazozon …. ;& zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Marks written together with no space between them are a stack, and their order doesn't matter: `?!` and `!?` sound the same." }, refused: "! ?… vowurol.", by: "toneStack", fill: [{ group: "word", as: "subject" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Marks written together with no space between them are a stack, and their order doesn't matter: `?!` and `!?` sound the same." }, refused: "? !… vowurol.", by: "toneStack", fill: [{ group: "word", as: "subject" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Marks written together with no space between them are a stack, and their order doesn't matter: `?!` and `!?` sound the same." }, untestable: "That `?!` and `!?` sound the same: it is about how the voice sounds, and the solver has no reading of a tone mark yet." },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, works: "!… vowurol. !!… vowurol. ?… vowurol. ??… vowurol. %… vowurol. %%… vowurol. &… vowurol. &&… vowurol. ;… vowurol. ;;… vowurol.", fill: [{ group: "word", as: "subject" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, works: "! zazozon …. !! zazozon …. ? zazozon …. ?? zazozon …. % zazozon …. %% zazozon …. & zazozon …. && zazozon …. ; zazozon …. ;; zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, works: "!?!… vowurol. !!??%%&&;;… vowurol.", fill: [{ group: "word", as: "subject" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "!!!… vowurol.", by: "toneStack", fill: [{ group: "word", as: "subject" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "!!! zazozon ….", by: "toneStack", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "???… vowurol.", by: "toneStack", fill: [{ group: "word", as: "subject" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "??? zazozon ….", by: "toneStack", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "%%%… vowurol.", by: "toneStack", fill: [{ group: "word", as: "subject" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "%%% zazozon ….", by: "toneStack", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "&&&… vowurol.", by: "toneStack", fill: [{ group: "word", as: "subject" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "&&& zazozon ….", by: "toneStack", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: ";;;… vowurol.", by: "toneStack", fill: [{ group: "word", as: "subject" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: ";;; zazozon ….", by: "toneStack", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Each mark can appear at most twice, so `!!!` isn't a mark." }, refused: "!?!!… vowurol.", by: "toneStack", fill: [{ group: "word", as: "subject" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "… vowurol.", soWorksIn: "!… vowurol. ?… vowurol. %… vowurol. &… vowurol. ;… vowurol.", fill: [{ group: "word", as: "subject" }], firstLeavesOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon … vayebel.", soWorksIn: "zazozon !… vayebel. zazozon ?… vayebel. zazozon %… vayebel. zazozon &… vayebel. zazozon ;… vayebel.", fill: [{ group: "word", as: "object" }], firstLeavesOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon vezuyol ….", soWorksIn: "zazozon vezuyol !…. zazozon vezuyol ?…. zazozon vezuyol %…. zazozon vezuyol &…. zazozon vezuyol ;….", fill: [{ group: "word", as: "extraNoun" }], firstLeavesOut: ["numberResumeUnbound", "tagUnbound", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon ol … vowurol.", soWorksIn: "zazozon ol !… vowurol. zazozon ol ?… vowurol. zazozon ol %… vowurol. zazozon ol &… vowurol. zazozon ol ;… vowurol.", fill: [{ group: "word", as: "hosted" }], firstLeavesOut: ["numberResumeUnbound", "tagUnbound", "hookStandIn", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zodozel veruvol. … zazozon vowurol.", soWorksIn: "zodozel veruvol. !… zazozon vowurol. zodozel veruvol. ?… zazozon vowurol. zodozel veruvol. %… zazozon vowurol. zodozel veruvol. &… zazozon vowurol. zodozel veruvol. ;… zazozon vowurol.", fill: [{ group: "word", as: "joiner" }], firstLeavesOut: ["numberResumeUnbound", "clauseJoinSeries", "choiceJoinOpens"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zahelan vowurol. … zodozel veruvol.", soWorksIn: "zahelan vowurol. !… zodozel veruvol. ?… zodozel veruvol. %… zodozel veruvol. &… zodozel veruvol. ;… zodozel veruvol.", fill: [{ group: "word", as: "act" }], firstLeavesOut: ["numberResumeUnbound", "turnSeriesCall"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon ….", soWorksIn: "zazozon !…. zazozon ?…. zazozon %…. zazozon &…. zazozon ;….", fill: [{ group: "word", as: "verb" }], firstLeavesOut: ["numberResumeUnbound", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon … vowurol.", soWorksIn: "zazozon !… vowurol. zazozon ?… vowurol. zazozon %… vowurol. zazozon &… vowurol. zazozon ;… vowurol.", fill: [{ group: "word", as: "adjective" }], firstLeavesOut: ["numberResumeUnbound", "asOfIntroduceBound", "asOfResumeUnbound", "unpickedStandIn", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon … vowurol.", soWorksIn: "zazozon !… vowurol. zazozon ?… vowurol. zazozon %… vowurol. zazozon &… vowurol. zazozon ;… vowurol.", fill: [{ group: "word", as: "adverb" }], firstLeavesOut: ["numberResumeUnbound", "bareRestrictor", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon … vowurol.", soWorksIn: "zazozon !… vowurol. zazozon ?… vowurol. zazozon %… vowurol. zazozon &… vowurol. zazozon ;… vowurol.", fill: [{ group: "word", as: "stance" }], firstLeavesOut: ["numberResumeUnbound", "stackedJoinResume", "asOfIntroduceBound", "asOfResumeUnbound", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon … gelazem vowurol.", soWorksIn: "zazozon !… gelazem vowurol. zazozon ?… gelazem vowurol. zazozon %… gelazem vowurol. zazozon &… gelazem vowurol. zazozon ;… gelazem vowurol.", fill: [{ group: "word", as: "nextDescriber" }], firstLeavesOut: ["degreeNumber", "bareRestrictor", "wJoinRelation", "degreePlaceShape", "asOfIntroduceBound", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "likenessIntroduceModel", "joinDetail", "unpickedContent"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zodozel veruvol … zazozon vowurol.", soWorksIn: "zodozel veruvol !… zazozon vowurol. zodozel veruvol ?… zazozon vowurol. zodozel veruvol %… zazozon vowurol. zodozel veruvol &… zazozon vowurol. zodozel veruvol ;… zazozon vowurol.", fill: [{ group: "joinWord", as: "joiner" }], firstLeavesOut: ["clauseJoinSeries"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "zazozon … blahelan vowurol.", soWorksIn: "zazozon !… blahelan vowurol. zazozon ?… blahelan vowurol. zazozon %… blahelan vowurol. zazozon &… blahelan vowurol. zazozon ;… blahelan vowurol.", fill: [{ group: "hook", as: "bare" }], firstLeavesOut: ["hookResumeNoun"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, worksIn: "… zazozon vowurol.", soWorksIn: "!… zazozon vowurol. ?… zazozon vowurol. %… zazozon vowurol. &… zazozon vowurol. ;… zazozon vowurol.", fill: [{ group: "adjective", as: "beforeNoun" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, given: "!yel zazozon …. yaol.", follows: "zazozon ….", fill: [{ group: "verb" }], unanswered: [{ endings: ["named"], plural: true, why: "the solver does not yet draw a verb on `-nx` from a *yes* to a question, marked or not" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, given: "!yel zazozon …. yuol.", notFollows: "zazozon ….", answer: "no", yesFrom: "!yel zazozon …. yaol.", fill: [{ group: "verb" }], unanswered: [{ endings: ["named"], plural: true, why: "the solver does not yet draw a verb on `-nx` from a *yes* to a question, marked or not" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "A mark can go on any word, including an act word, and the act stays the same: `!yel zazozon vowurol.` is still that question, with the louder voice on `yel`." }, untestable: "That a marked command still commands and a marked statement still states: the solver leaves out what a tone mark stands on, so it draws nothing from either yet. How `yel` sounds is no question of any tool." },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." }, given: "zazozon … vayebel.", follows: "… vayebel zazozon.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." }, given: "… vayebel zazozon.", follows: "zazozon … vayebel.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." }, given: "zazozon ….", follows: "… zazozon.", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." }, given: "… zazozon.", follows: "zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." }, works: "&… vowurol.", fill: [{ group: "word", as: "subject" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." }, works: "zazozon &… vayebel.", fill: [{ group: "word", as: "object" }], leftOut: ["numberResumeUnbound", "tagUnbound", "shortReplyNoSentence", "topicUnbound", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." }, works: "zazozon &….", fill: [{ group: "word", as: "verb" }], leftOut: ["numberResumeUnbound", "resumeSenseName"] },
    { cite: { anchor: "tone-marks.md#showing-your-tone", quote: "Moving a word adds no stress, so `&` is the only way to single out one word." }, untestable: "That a moved word is said with no more stress, that `&` singles a word out, and that nothing else does: stress is how a sentence sounds, and the solver has no reading of a tone mark yet." },
  ],
  summaries: {
    texts: [
      { anchor: "tone-marks.md#showing-your-tone", says: "Never required; adds nothing when the words already say the tone.", name: "never-required-adds", kind: "noise", about: "remark", why: "a sentence with no mark is plain; no form is ruled out" },
      { anchor: "tone-marks.md#showing-your-tone", says: "Speech: no added syllables; `?` raises the whole word's pitch and its vowel pitches keep their order; `!` louder, `;` soft, `&` stressed and slowed, `%` voice quality.", name: "speech-no-added", kind: "noise", about: "sound", why: "a rule of sound: the parser reads written forms, so no written form is ruled out" },
      { anchor: "tone-marks.md#emphasis-and-clefts", says: "Ageben in an unusual order → a plain English sentence.", kind: "noise", about: "remark", why: "advice on translating into English; no form is ruled out" },
    ],
    order: [
      { anchor: "tone-marks.md#showing-your-tone", order: ["tone.mark.strong#tone-mark-strong", "tone.mark.strong#voice-only-never", "noise#never-required-adds", "toneTarget", "tone.scope.rest (src/grammar/questions/core.ts)", "tone.scope.word (src/grammar/questions/core.ts)", "tone.mark.stack", "tone.mark.contrast", "noise#speech-no-added"] },
      { anchor: "tone-marks.md#emphasis-and-clefts", order: ["sentence.unit.objectCoord (src/grammar/clause/core.ts)", "tone.mark.contrast", "noise"] },
      { anchor: "tone-marks.md#speech-manner", order: ["sentence.hUnitRule.H#speech-manner-stance (src/grammar/clause/modifiers.ts)", "reader tone.scope.word (src/grammar/questions/core.ts)", "sentence.unit.adverbCoord (src/grammar/clause/modifiers.ts)", "hostedJob (src/grammar/knowing/core.ts)", "sentence.hUnitRule.H#your-way-of (src/grammar/clause/modifiers.ts)"] },
    ],
  },
} satisfies GrammarFile;
