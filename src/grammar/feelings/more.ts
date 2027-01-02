// The rows of feelings.md (the feelings family): the stacked urges, whose stake, and the speaker's attitude with the
// `attitude` family row; what the engines do today (filled in P2 of grammar-tables-feelings-topic).
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
  file: "src/grammar/feelings/more.ts",
  families: [
    {
      family: "attitude",
      anchor: "feelings.md#speaker-attitude",
      traits: { reach: "clause", order: "text", layer: "remark", owner: "speaker", doubling: "free" },
      agentText: [
        { anchor: "word-reach.md#doubling", says: "**free**: the two commute: calls, and remarks with each other." },
        { anchor: "word-reach.md#layer", says: "**remark**: your comment on the claim, yours and outside what is asked, though the act word comes first: an attitude, MIRATIVE, a met, unmet or motive sake word on the clause, `uom` with its stance (`yel zazozon vowurol thobatham.` asks only about the walking)." },
        { anchor: "feelings.md#speaker-attitude", says: "So it stays the speaker's in a question: `yel theguyom vowurol zazozon.` asks only about the claim." },
      ],
      // `attitude × force` is derived from this remark (`derive`, scope-profiles.ts), not a pair exception.
      layerCite: { anchor: "feelings.md#speaker-attitude", quote: "An attitude is one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim:" },
      ownerCite: { anchor: "holder.md#what-the-holder-covers" },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["notional"] }],
      members: [
        { id: "speaker-attitude", keys: ["slot:stance"], escapes: ["carried"], anchor: "evidentiality.md#carry-forward" },
        // The attitudes about something still open, which claim nothing. A root belongs here when you can't feel it *that*
        // something is so while you know it is (feelings.md#speaker-attitude): hope, doubt, uncertainty, suspicion,
        // expectancy, wishfulness, optimism, faith, trust, craving, aspiration, possibility. Worry and apprehension are not
        // here: you can be worried that something is so and know that it is.
        {
          id: "open-attitude",
          keys: ["slot:stance"],
          member: "openAttitude",
          // On the ending for the concrete sense the root names the thing and not the feeling (`thevemel`, *thinking*). A word
          // built on the root (a number before it, two roots) is none of them.
          word: { roots: ["eguyo", "eveme", "uhame", "ozemu", "ubaya", "ehaye", "ezala", "ehaha", "egowo", "uduma", "ugove", "oguge"], notEndings: ["concrete"] },
          claims: false,
          anchor: "evidentiality.md#carry-forward",
        },
        // A tone mark doubled is stronger (`tone-marks.md#showing-your-tone`: "Doubling a mark makes it stronger").
        { id: "tone", keys: ["edge:tone"], traits: { doubling: "intensify" }, anchor: "tone-marks.md#showing-your-tone" },
      ],
      // The three forms of `FRAME_KEY_TABLE` (scope.ts), each with its reach and anchor there.
      forms: [
        { key: "slot:stance", reach: "clause", anchor: "feelings.md#speaker-attitude", note: "**Added.** A plain `/th/` word on an ordinary root: speaker attitude (*hopefully*; a feeling root such as *angry*, \"Any feeling root works the same way\", `feelings.md#speaker-attitude`) and speech manner (`tone-marks.md#speech-manner`). Whole clause; solver rows 54 (on your claim) and 55 (over a holder whose seam word is a channel) put the frame in the notes. No construction id (see [construction ids](#construction-ids)): the scope stage gives the key from the word's letter and root" },
        { key: "edge:interjection", reach: "clause", anchor: "speech-moves.md#interjections-reactions", note: "A reaction" },
        { key: "edge:tone", reach: "clause", anchor: "tone-marks.md#showing-your-tone", note: "Voice only, never the act. Reach by `tone.scope.*` (the resolve stage's `ToneRecord`): a word or span tone is a frame on that word's term, detail or frame (its `inner`), or on the link a polar word, a linker or an opening hook carries (`Link.frames`); an island tone, on the island's reading; a free-standing tone that colors its whole sentence (`ToneRecord.initial`: it opens the sentence or follows only its `/y/` turn words, no later free-standing mark cuts it short, and no word after it has a mark of its own), a whole-clause frame of the clause its first colored body word sits in, placed just before that word; any other free-standing tone, a frame on each word it colors (up to the period or the next free-standing mark, less each word with a mark of its own), with no clause reach. No word carries a tone: its frame's `words` is empty, and `values` hold `mark`, `names` and `scope`" },
      ],
      // A free-standing tone mark crosses by the `tone` column instead (scope.ts `copied`: `frame.tone`).
      boundaryColumn: "outerFrames",
    },
  ],
  constructions: [
    // ---- whose stake (`addFeelingHost`, construction-trace.ts) ----
    // A `bl-` after a feeling word: whose stake when the urge has no landmark (`a`, `ae`, `ue`; `STAKE_URGES`), else the
    // landmark. No slot field holds the urge (`family.locus`) or the package's hosted `bl-` (run-state R2, Fields).
    {
      id: "reading.feelingStake",
      shape: "predicate",
      summary: "a bl- word after a STAYING, HELD, or UNPLACED feeling: whose stake it is",
      reader: "After a feeling with the urge STAYING, HELD, or UNPLACED, a `bl-` word says whose stake it is: the payoff is that person's, and the feeling is still the speaker's. `th-autonomy-unmet-irreversible-STAYING-LINGERING | bl-X` = X lost their say for good, and I'm sitting with that.",
      predicate: "addFeelingHost",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "emotion" }],
      reads: {
        class: "structure",
        classKey: "reading:feelingStake",
        classNote: "No frame of its own: the `bl-` is the `party` of the feeling word's sake frame (`lexReading:sake`), \"the need is theirs, and the feeling is yours\"",
      },
      status: "allowed",
      cite: [
        { anchor: "feelings.md#feeling-whose-stake", quote: "After the three urges that aren't [directed](/how-you-feel#urges), `a`, `ae`, and `ue`, a `bl-` word keeps that reading: the need is theirs, and the feeling is yours." },
        { anchor: "feelings.md#emotion-compose", quote: "`ae` and `ue` have no landmark, like `a`: holding still and not knowing which way to go point at no one." },
        { anchor: "how-you-feel.md#urge-landmark", quote: "`a` has no landmark, because staying in a feeling points at no one." },
        { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`, which has no landmark, a `bl-` word keeps that plain reading: it names whose stake the feeling is about." },
        { anchor: "how-you-feel.md#urges", quote: "`a`, like *in*, keeps you where you are, in the feeling. The other three are **directed**: they move you in relation to someone or something, `e` at them, `o` for them, and `u` away from them." },
      ],
      agentText: [
        { anchor: "how-you-feel.md#urges", says: "Directed column: `a`{data-form=form.vowelSeries.open} no, keeps you where you are; `e`{data-form=form.vowelSeries.front} `o`{data-form=form.vowelSeries.back} `u`{data-form=form.vowelSeries.close} yes, move you relative to someone or something (the landmark, #urge-landmark)." },
        { anchor: "how-you-feel.md#urge-landmark", says: "`a`{data-form=form.vowelSeries.open} takes none: staying points at no one." },
        { anchor: "feelings.md#emotion-compose", says: "Directed column, as for the four (how-you-feel#urges): `oe`{data-form=form.vowelSeries.backFront} `uo`{data-form=form.vowelSeries.closeBack} `ua`{data-form=form.vowelSeries.closeOpen} `ao`{data-form=form.vowelSeries.openBack} directed, move you relative to someone → landmark in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`thunathumuom blalazun.` vs `thunathumuam blalazun.`); `ae`{data-form=form.vowelSeries.openFront} `ue`{data-form=form.vowelSeries.closeFront} not directed, take none, like `a`{data-form=form.vowelSeries.open}." },
        { anchor: "feelings.md#feeling-whose-stake", says: "after `a`{data-form=form.vowelSeries.open}, `ae`{data-form=form.vowelSeries.openFront}, `ue`{data-form=form.vowelSeries.closeFront} (the urges that are not directed, Directed column of how-you-feel#urges, so no landmark) a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = whose stake, as on a plain sake word: the need is theirs, the feeling is yours (`thunathulam blazozon.`, `zonal wawethumam goyom blazozon.`)." },
      ],
      noTeaching: {
        "how-you-feel.md#urge-landmark": "The feelings.md#emotion-compose and how-you-feel.md#urge-landmark sentences say an urge takes no landmark, which needs no bl- word; a bl- word after it naming whose stake is taught later, at feelings.md#feeling-whose-stake, so those sections can show none.",
        "feelings.md#emotion-compose": "The feelings.md#emotion-compose and how-you-feel.md#urge-landmark sentences say an urge takes no landmark, which needs no bl- word; a bl- word after it naming whose stake is taught later, at feelings.md#feeling-whose-stake, so those sections can show none.",
        "how-you-feel.md#urges": "The how-you-feel.md#urges summary says which urges are directed; the bl- word after a feeling word is taught next, at how-you-feel.md#urge-landmark, so #urges shows none.",
      },
      accept: [
        { text: "thunathulam blazozon.", teach: true },
        { text: "zonal wawethumam goyom blazozon.", teach: true },
        // `ae` and `ue` take no landmark either (feelings.md#emotion-compose): the `bl-` says whose stake.
        "thunathulaem blazozon.",
        "thunathuluem blazozon.",
      ],
      reject: [],
      differ: [["thunathulam blazozon.", "thunathulem blazozon."]],
    },
    {
      id: "reading.feelingLandmark",
      shape: "predicate",
      summary: "a bl- word after a feeling whose urge moves you: what the urge moves you toward, at, or away from",
      reader: {
        prompt: "After a feeling with the urge AIMED, TOWARD, GIVING, RESISTING, AWAY, RELEASING, or PLACATING, a `bl-` word names who or what the pull is about: `th-relatedness-unmet-modifiable-AIMED-SETTLED | bl-X` = I resent X. With no `bl-` it is about the `g-stimulus` noun, if there is one.",
        says: [
          { anchor: "how-you-feel.md#urge-landmark", says: "No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} → someone unnamed (`thunathumem.`)." },
        ],
      },
      taughtAt: "how-you-feel.md#urge-landmark",
      predicate: "addFeelingHost",
      slots: [{ set: "parser.SAKE_FEATURE_CONSTRUCTIONS", root: "emotion" }],
      reads: {
        class: "structure",
        classKey: "reading:feelingLandmark",
        classNote: "The `bl-` is the urge's landmark, the `hosted` term of the feeling word's sake frame (`lexReading:sake`), not its `party` (`thewathumum blalazun.`, how-you-feel.md#urge-landmark)",
      },
      solve: [
        {
          fn: "wrapOf",
          takes: ["slot:stance"],
          rules: [{ head: "holds(feels(Root, T))", body: ["on(Id)"], kind: "holds", when: "open" }],
          table: {
            row: 54,
            title: "An attitude or speech manner on your claim",
            keys: "`slot:stance` (frame:attitude)",
            anchors: "`feelings.md#speaker-attitude`, `tone-marks.md#speech-manner`",
            program: "Row 1, with the attitude word in `Translation.notes`. An attitude about something still open (the `open-attitude` member of the `attitude` family: `theguyom`, `thevemem`) claims nothing: `holds(feels(Root, T)) :- on(Id).` and no `holds(T)` (`zazozon theguyom vowurol.`: `feels(eguyo,owuro(z(azozo)))`), so a question about T is *unknown* and a denial of T no clash; a new noun before it is still claimed (`dadal thevemem vumewel.`), and a question keeps it outside what is asked. Either way when no frame carries to it and it is the reading's only frame (`zazozon theguyom vowurol.`, `thagebem zazozon vowurol.`) or has only MIRATIVE (row 71), your own motive word (row 58, `zazozon theguyom vowurol thudathum blalazun.`) or `uom` and its stance (row 63, `zazozon theguyom vowurol uom thagom.`) beside it. Beside any other frame it stays left",
          },
        },
        {
          takes: ["slot:stance", "xFamily:holder"],
          rules: [],
          noRule: true,
          table: {
            row: 55,
            title: "An attitude over a holder",
            keys: "`slot:stance` (frame:attitude) over `xFamily:holder` whose seam word is a channel",
            anchors: "`holder.md#what-the-holder-covers`",
            program: "*Holders* row 1 with `via`; the attitude is yours, outside the view, in `Translation.notes`, in either word order (`zalazun theguyom theyomazozon vudurul.`). The holder's `composesWith` lists `attitude`. Beside any other frame it stays left",
          },
        },
      ],
      truth: [
        { says: "{A} {P} thawethamem blawan.", line: 54, truth: { does: "P", who: "A" }, cite: { anchor: "feelings.md#speaker-attitude", quote: "*Luckily*, *worryingly*, and *infuriatingly* are about something that is so, and the sentence claims it: `zazozon tholezem vowurol.` says that Azozon is walking." } },
        { says: "{A} {P} tholezem.", line: 54, truth: { does: "P", who: "A" }, cite: { anchor: "feelings.md#speaker-attitude", quote: "*Luckily*, *worryingly*, and *infuriatingly* are about something that is so, and the sentence claims it: `zazozon tholezem vowurol.` says that Azozon is walking." } },
        { says: "{A} {P} theguyom.", line: 54, truth: { fact: "hoped", claim: { does: "P", who: "A" } }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "feelings.md#speaker-attitude", quote: "An attitude is one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim:" } }, cite: { anchor: "feelings.md#speaker-attitude", quote: "*Hopefully* and *I doubt* are about something still open, and the sentence claims nothing about it." } },
        { says: "{A} {P} thevemem.", line: 54, truth: { fact: "doubted", claim: { does: "P", who: "A" } }, asks: { truth: { does: "P", who: "A" }, cite: { anchor: "feelings.md#speaker-attitude", quote: "An attitude is one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim:" } }, cite: { anchor: "feelings.md#speaker-attitude", quote: "*Hopefully* and *I doubt* are about something still open, and the sentence claims nothing about it." } },
        { says: "{A} {P} thawethamem blawan theyom{B:}.", line: 55, truth: { all: [{ fact: "holds", who: "B", claim: { does: "P", who: "A" } }, { fact: "clues", claim: { fact: "holds", who: "B", claim: { does: "P", who: "A" } } }] }, asks: { truth: { fact: "holds", who: "B", claim: { does: "P", who: "A" } }, cite: { anchor: "evidentiality.md#forecast", quote: "In a [question](/questions#question), the channel asks what the listener's answer rests on: *going by the pattern you see, will it rain?* The listener answers with that channel or names a different one." } }, cite: { anchor: "holder.md#what-the-holder-covers", quote: "It says how you know about the holder's view: you inferred it, heard it, or guess it. You claim nothing about whether the holder is right, and nothing about your own view." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "feelings.md#feeling-whose-stake", quote: "After a directed urge it is the landmark, so it cannot also name whose stake it is." },
        { anchor: "how-you-feel.md#urge-landmark", quote: "That person or thing is the urge's **landmark**, and you name it in a `bl-` word right after the feeling word." },
        { anchor: "how-you-feel.md#feeling-about-a-thing", quote: "The landmark still comes last, after `goyom`." },
        { anchor: "feelings.md#emotion-compose", quote: "The four directed urges take a landmark, as `e`, `o`, and `u` do ([who the urge points at](/how-you-feel#urge-landmark)): a `bl-` word right after the feeling word names that someone." },
      ],
      agentText: [
        { anchor: "how-you-feel.md#urge-landmark", says: "a directed urge (the Directed column of #urges: `e`{data-form=form.vowelSeries.front} / `o`{data-form=form.vowelSeries.back} / `u`{data-form=form.vowelSeries.close}) has a landmark = `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the feeling word: who you want to take it up with / make it up to / get away from.", name: "directed-urge-directed" },
        { anchor: "how-you-feel.md#urge-landmark", says: "Contrast: `thewathumom blalazun.` (make it right with Alazun) vs `thewathumum blalazun.` (get away from Alazun).", name: "contrast-make-it" },
        { anchor: "how-you-feel.md#urge-landmark", says: "Near miss: on a plain sake word `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = whose sake (`thawetham blalazun.` = the act met Alazun's sake); after a directed urge (`e`{data-form=form.vowelSeries.front} `o`{data-form=form.vowelSeries.back} `u`{data-form=form.vowelSeries.close}) the sake is yours and `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} is the landmark (`thawethamem blalazun.` = I want to thank Alazun); after `a`{data-form=form.vowelSeries.open} (not directed, no landmark) `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} keeps the plain reading, whose stake it is (taught later, on feelings about others).", name: "near-miss-on" },
        { anchor: "how-you-feel.md#feeling-about-a-thing", says: "Landmark `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} last, after `goyom`; no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} → a directed urge (`e`{data-form=form.vowelSeries.front} `o`{data-form=form.vowelSeries.back} `u`{data-form=form.vowelSeries.close}) points at the noun (`zonal wawethumum goyom.`)." },
        { anchor: "feelings.md#emotion-compose", saidBy: "reading.feelingStake" },
        { anchor: "feelings.md#feeling-whose-stake", saidBy: "reserved.feelingSecondBl#feeling-word-takes (src/grammar/feelings/core.ts)" },
      ],
      accept: [
        { text: "thunathulem blazozon.", teach: true },
        { text: "thewathumum blalazun.", teach: true },
        { text: "thunathumuom blalazun.", teach: true },
        // The other directed two-vowel urges (feelings.md#emotion-compose): `ua`, `ao`, `oe`.
        { text: "thunathumuam blalazun.", teach: true },
        "thomam thobathumaom blalazun.",
        "thudathumoem blazozon.",
        "zonal wawethumel goyom blalazun.",
        { text: "thewathumom blalazun.", teach: true },
        { text: "thawethamem blalazun.", teach: true },
        { text: "zonal wawethumem goyom blalazun.", teach: true },
      ],
      reject: [{ text: "zonal wawethumem blalazun goyom.", rejection: "blNoHost" }],
      differ: [["thewathumom blalazun.", "thewathumum blalazun."]],
    },
  ],
  prose: {
    judged: ["feelings.md"],
    noise: [
      { anchor: "feelings.md#speaker-attitude", quote: "That way a hope never passes for a fact.", why: "why the reading is so (row 54's truth rules state it), not a rule of form" },
      { anchor: "feelings.md#speaker-attitude", quote: "Once you know it, you no longer hope for it, doubt it, suspect it, or expect it.", why: "the test that tells the open feelings from the rest (the `open-attitude` member's roots), not a rule of form" },
      { anchor: "feelings.md#emotion-compose", quote: "As with the four, no urge is the correct one to have, and the urge names the stronger pull when two mix.", why: "advice on choosing an urge, not a rule of form" },
      { anchor: "feelings.md#emotion-compose", quote: "For the bare noun *emotion*, with no need to name, use the compound `zabelohalal` (the water of the heart).", why: "a lexicon pointer, not a rule of form" },
      { anchor: "feelings.md#feeling-whose-stake", quote: "On a plain sake word, a `bl-` word right after it names [whose stake](/for-a-sake#whose-stake) it is: with no `bl-` word the sake is yours, and with one it's that person's.", why: "restates for-a-sake.md#whose-stake for a plain sake word, whose twin sakes/stances.ts judges" },
      { anchor: "feelings.md#feeling-strength", quote: "With no degree word, strength is unstated: `zonal wawethumem goyom blalazun.` is *The memo costs me connection, and I want to take it up with Alazun*.", why: "no word, so no reading to state" },
    ],
    pending: [
      { anchor: "feelings.md#emotion-compose", quote: "Six more name pulls the four have no vowel for: turning to someone, pushing back, letting go, keeping the peace, holding still, and not knowing yet.", why: "the ten urge vowels come from the word grammar (`family.locus`); no field names a sake word's urge" },
      { anchor: "feelings.md#emotion-compose", quote: "Prescription `the` is advice, not a feeling, so it takes no urge.", why: "the `emotionTail` row (feelings/core.ts) backs it once it cites this sentence" },
      { anchor: "feelings.md#speaker-attitude", quote: "The `/th/` word is always the speaker's attitude, never the subject's.", why: "states `slot:stance`'s reading; the word traces `word.reading.ordinary`, and a family row's `forms` entry carries no quote" },
      { anchor: "feelings.md#speaker-attitude", quote: "An attitude is one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim:", why: "the `attitude` family row's `remark` states it (`force × attitude`, derived); a family row's cite backs no sentence, though `PROFILE_TABLE` now reads the profile from that row" },
    ],
  },
  claimedPages: ["feelings.md"],
  claims: [
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "`a`{data-form=form.vowelSeries.open} has no landmark, because staying in a feeling points at no one." }, given: "thunathulam ….", notFollows: "thunathulam.", answer: "unknown", yesFrom: "thunathulam.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "`a`{data-form=form.vowelSeries.open} has no landmark, because staying in a feeling points at no one." }, untestable: "That staying in a feeling points at no one: it is the reason for the rule, and no rule a tool can try." },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`{data-form=form.vowelSeries.open}, which has no landmark, a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps that plain reading: it names whose stake the feeling is about." }, worksIn: "thawetham ….", soWorksIn: "thawethamam ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`{data-form=form.vowelSeries.open}, which has no landmark, a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps that plain reading: it names whose stake the feeling is about." }, worksIn: "thunathum ….", soWorksIn: "thunathumam ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`{data-form=form.vowelSeries.open}, which has no landmark, a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps that plain reading: it names whose stake the feeling is about." }, given: "thunathulam ….", follows: "thunathul ….", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`{data-form=form.vowelSeries.open}, which has no landmark, a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps that plain reading: it names whose stake the feeling is about." }, given: "thunathulam ….", follows: "thunathul ….", fill: [{ group: "landmark" }], leftOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"], unanswered: [{ endings: ["resume"], why: "a word on `-r` points back, and in this frame nothing before it has named anyone; the claim with `zalazun vowurol.` before it tries one that does" }, { endings: ["nameInstance"], why: "the solver does not yet read an `-ln` word as whose sake it is" }, { set: "parser.JOIN_SERIES", why: "the solver does not yet read a join standing alone (`blual` *everyone*, `blal` *no one*) as whose sake it is" }, { set: "closed.pronoun", endings: ["abstract"], why: "`blayam` is soft *we*, whom the solver does not read as whose sake it is" }, { family: ["tag"], why: "the solver does not yet read a tag as whose sake it is" }] },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`{data-form=form.vowelSeries.open}, which has no landmark, a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps that plain reading: it names whose stake the feeling is about." }, given: "zalazun dazozon vayebel thunathulam ….", follows: "zalazun dazozon vayebel thunathul ….", fill: [{ roles: ["extraNoun"], bl: true, part: ["subject"], pointerVowel: ["back"], endings: ["resume"], plural: false }, { roles: ["extraNoun"], bl: true, part: ["object"], pointerVowel: ["back"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`{data-form=form.vowelSeries.open}, which has no landmark, a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps that plain reading: it names whose stake the feeling is about." }, given: "zalazun vowurol. thunathulam ….", follows: "thunathul ….", fill: [{ roles: ["extraNoun"], bl: true, root: "alazu", endings: ["resume"], plural: false, pinned: false }] },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`{data-form=form.vowelSeries.open}, which has no landmark, a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps that plain reading: it names whose stake the feeling is about." }, worksIn: "thunathum bluwen blalazun ….", soWorksIn: "thunathumam bluwen blalazun ….", fill: [{ group: "joinWord", as: "hosted" }] },
    { cite: { anchor: "how-you-feel.md#urge-landmark", quote: "After `a`{data-form=form.vowelSeries.open}, which has no landmark, a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word keeps that plain reading: it names whose stake the feeling is about." }, untestable: "Whose stake it is when the `bl-` words are a list: the parser takes `thunathumam bluwen blalazun blal.`, and the solver leaves the list out." },
    { cite: { anchor: "feelings.md#speaker-attitude", quote: "Any feeling root works the same way, including the roots of the [plain labels](/how-you-feel#feeling-label), the English emotion words such as *angry*: `thonumum` from *angry*, `thodebem` from *sad*." }, given: "zazozon … vowurol.", follows: "zazozon vowurol.", fill: [{ group: "feelingRoot", as: "stance" }] },
    { cite: { anchor: "feelings.md#speaker-attitude", quote: "Any feeling root works the same way, including the roots of the [plain labels](/how-you-feel#feeling-label), the English emotion words such as *angry*: `thonumum` from *angry*, `thodebem` from *sad*." }, works: "zazozon … vowurol.", fill: [{ group: "openFeeling" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathamam …. thunathamam …. thuwathamam …. thowethamam …. thurothamam …. thawethamam …. thewathamam …. thodethamam …. thobathamam ….", soWorksIn: "thudathamaem …. thunathamaem …. thuwathamaem …. thowethamaem …. thurothamaem …. thawethamaem …. thewathamaem …. thodethamaem …. thobathamaem …. thudathamuem …. thunathamuem …. thuwathamuem …. thowethamuem …. thurothamuem …. thawethamuem …. thewathamuem …. thodethamuem …. thobathamuem ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathamaem …. thunathamaem …. thuwathamaem …. thowethamaem …. thurothamaem …. thawethamaem …. thewathamaem …. thodethamaem …. thobathamaem ….", soWorksIn: "thudathamam …. thunathamam …. thuwathamam …. thowethamam …. thurothamam …. thawethamam …. thewathamam …. thodethamam …. thobathamam ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathamuem …. thunathamuem …. thuwathamuem …. thowethamuem …. thurothamuem …. thawethamuem …. thewathamuem …. thodethamuem …. thobathamuem ….", soWorksIn: "thudathamam …. thunathamam …. thuwathamam …. thowethamam …. thurothamam …. thawethamam …. thewathamam …. thodethamam …. thobathamam ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathumam …. thunathumam …. thuwathumam …. thowethumam …. thurothumam …. thawethumam …. thewathumam …. thodethumam …. thobathumam ….", soWorksIn: "thudathumaem …. thunathumaem …. thuwathumaem …. thowethumaem …. thurothumaem …. thawethumaem …. thewathumaem …. thodethumaem …. thobathumaem …. thudathumuem …. thunathumuem …. thuwathumuem …. thowethumuem …. thurothumuem …. thawethumuem …. thewathumuem …. thodethumuem …. thobathumuem ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathumaem …. thunathumaem …. thuwathumaem …. thowethumaem …. thurothumaem …. thawethumaem …. thewathumaem …. thodethumaem …. thobathumaem ….", soWorksIn: "thudathumam …. thunathumam …. thuwathumam …. thowethumam …. thurothumam …. thawethumam …. thewathumam …. thodethumam …. thobathumam ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathumuem …. thunathumuem …. thuwathumuem …. thowethumuem …. thurothumuem …. thawethumuem …. thewathumuem …. thodethumuem …. thobathumuem ….", soWorksIn: "thudathumam …. thunathumam …. thuwathumam …. thowethumam …. thurothumam …. thawethumam …. thewathumam …. thodethumam …. thobathumam ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathomam …. thunathomam …. thuwathomam …. thowethomam …. thurothomam …. thawethomam …. thewathomam …. thodethomam …. thobathomam ….", soWorksIn: "thudathomaem …. thunathomaem …. thuwathomaem …. thowethomaem …. thurothomaem …. thawethomaem …. thewathomaem …. thodethomaem …. thobathomaem …. thudathomuem …. thunathomuem …. thuwathomuem …. thowethomuem …. thurothomuem …. thawethomuem …. thewathomuem …. thodethomuem …. thobathomuem ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathomaem …. thunathomaem …. thuwathomaem …. thowethomaem …. thurothomaem …. thawethomaem …. thewathomaem …. thodethomaem …. thobathomaem ….", soWorksIn: "thudathomam …. thunathomam …. thuwathomam …. thowethomam …. thurothomam …. thawethomam …. thewathomam …. thodethomam …. thobathomam ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, worksIn: "thudathomuem …. thunathomuem …. thuwathomuem …. thowethomuem …. thurothomuem …. thawethomuem …. thewathomuem …. thodethomuem …. thobathomuem ….", soWorksIn: "thudathomam …. thunathomam …. thuwathomam …. thowethomam …. thurothomam …. thawethomam …. thewathomam …. thodethomam …. thobathomam ….", fill: [{ group: "landmark" }], firstLeavesOut: ["hostedJob", "numberResumeUnbound", "tagUnbound", "standInHost", "topicUnbound"] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, given: "thunathulaem ….", notFollows: "thunathulaem.", answer: "unknown", yesFrom: "thunathulaem.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, given: "thunathuluem ….", notFollows: "thunathuluem.", answer: "unknown", yesFrom: "thunathuluem.", fill: [{ group: "noun", as: "hosted" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "`ae`{data-form=form.vowelSeries.openFront} and `ue`{data-form=form.vowelSeries.closeFront} have no landmark, like `a`{data-form=form.vowelSeries.open}: holding still and not knowing which way to go point at no one." }, untestable: "That holding still and not knowing which way to go point at no one: it is the reason for the rule, and no rule a tool can try." },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, works: "zazozon vezuyol ….", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "Prescription `the`", stanceVowel: ["front"] }] }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, given: "zazozon vezuyol ….", notFollows: "zazozon vezuyol.", answer: "unknown", yesFrom: "zazozon vezuyol.", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "Prescription `the`", stanceVowel: ["front"] }] }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thudathem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thunathem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thuwathem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thowethem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thurothem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thawethem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thewathem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thodethem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thobathem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zobewom guwathem….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thudathel….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, refused: "zazozon vezuyol thudather….", by: "emotionTail", fill: [{ group: "hook" }] },
    { cite: { anchor: "feelings.md#emotion-compose", quote: "Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is advice, not a feeling, so it takes no urge." }, given: "zazozon vowurol ….", notFollows: "thudathumum.", answer: "unknown", yesFrom: "thudathumum.", fill: [{ group: "sakeWord", as: "stance", only: [{ said: "Prescription `the`", stanceVowel: ["front"] }] }] },
  ],
  summaries: {
    texts: [
      { anchor: "feelings.md#emotion-compose", says: "Bare noun *emotion*: `zabelohalal`.", name: "bare-noun-emotion", kind: "noise", about: "lexicon", why: "a lexicon pointer, not a rule of form" },
      { anchor: "feelings.md#feeling-suggests", says: "each part of a feeling word suggests something to do.", name: "each-part-of", kind: "noise", about: "remark", why: "introduces the table of suggestions; it states no rule" },
      { anchor: "feelings.md#feeling-suggests", says: "Sake → what to ask for.", name: "sake-what-to", kind: "noise", about: "remark", why: "advice on what to do with a feeling; no form is ruled out" },
      { anchor: "feelings.md#feeling-suggests", says: "Sake ending on unmet → work on it (can be changed) or make room for it (for good).", name: "sake-ending-on", kind: "noise", about: "remark", why: "advice on what to do with a feeling; the endings' readings are sakes.md's rows, and no form is ruled out" },
      { anchor: "feelings.md#feeling-suggests", says: "Urge → a pull named before it is followed: follow it or not.", name: "urge-pull-named", kind: "noise", about: "remark", why: "advice on what to do with a feeling; no form is ruled out" },
      { anchor: "feelings.md#feeling-suggests", says: "Sake + urge → whether the pull serves the need (`thawethumum`: connection is missing and I want to hide, so the pull works against the need).", name: "sake-urge-whether", kind: "noise", about: "remark", why: "advice on reading a feeling word, with a gloss of one; no form is ruled out" },
      { anchor: "feelings.md#feeling-suggests", says: "Last ending → `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} wait it out, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} it needs attention of its own.", name: "last-ending-wait", kind: "noise", about: "remark", why: "advice on what to do with a feeling; the endings' readings are backed at #feeling-duration, and no form is ruled out" },
      { anchor: "feelings.md#feeling-suggests", says: "Sake ending against last ending → a settled feeling over a cost that has passed needs a second look.", name: "sake-ending-against", kind: "noise", about: "remark", why: "advice on what to do with a feeling; no form is ruled out" },
      { anchor: "feelings.md#speaker-attitude", says: "The listener's hope → hope as the verb: `yel zawan veguyom darl zazozon vowurol.` Someone else's hope is their want, a view in their mind, not a remark of yours: not `theguyom`.", kind: "pending", why: "the attitude is the speaker's by the `attitude` family's `owner: speaker` trait, a family row field whose cite backs no sentence; no construction row states whose it is" },
    ],
    order: [
      { anchor: "feelings.md#emotion-compose", order: ["sake.emotion#six-two-vowel (src/grammar/feelings/core.ts)", "reading.feelingStake", "reader sake.emotion#met-sake-want (src/grammar/feelings/core.ts)", "sake.emotion#staying-put-three (src/grammar/feelings/core.ts)", "choose sake.emotion#no-urge-is (src/grammar/feelings/core.ts)", "emotionTail (src/grammar/feelings/core.ts)", "noise#bare-noun-emotion"] },
      { anchor: "feelings.md#feeling-duration", order: ["sake.emotion#last-ending-of (src/grammar/feelings/core.ts)", "sake.emotion#contrast-vs-how (src/grammar/feelings/core.ts)", "sake.emotion#word-uses-scale (src/grammar/feelings/core.ts)"] },
      { anchor: "feelings.md#feeling-whose-stake", order: ["reading.feelingStake", "reserved.feelingSecondBl#feeling-word-takes (src/grammar/feelings/core.ts)", "reserved.feelingSecondBl#someone-else-s (src/grammar/feelings/core.ts)"] },
      { anchor: "feelings.md#feeling-strength", order: ["sake.emotion#strength-degree-word (src/grammar/feelings/core.ts)", "choose sake.emotion (src/grammar/feelings/core.ts)", "sake.emotion#strength-is-chosen (src/grammar/feelings/core.ts)"] },
      { anchor: "feelings.md#feeling-suggests", order: ["noise#each-part-of", "noise#sake-what-to", "noise#sake-ending-on", "noise#urge-pull-named", "noise#sake-urge-whether", "noise#last-ending-wait", "noise#sake-ending-against", "sake.emotion (src/grammar/feelings/core.ts)"] },
      { anchor: "feelings.md#speaker-attitude", order: ["sentence.hUnitRule.H#speaker-attitude-feeling (src/grammar/clause/modifiers.ts)", "reader sake.emotion#stance-word-speaker (src/grammar/feelings/core.ts)", "sentence.hUnitRule.H#hopefully-you-want (src/grammar/clause/modifiers.ts)", "sentence.hUnitRule.H#never-subject-s (src/grammar/clause/modifiers.ts)", "hostedJob#hope-no-channel (src/grammar/knowing/core.ts)", "sake.emotion#label-claim-about (src/grammar/feelings/core.ts)", "slot.newMember (src/grammar/joins/clauses.ts)", "family attitude", "pending", "hostedJob#attitude-no-b (src/grammar/knowing/core.ts)"] },
    ],
  },
};
