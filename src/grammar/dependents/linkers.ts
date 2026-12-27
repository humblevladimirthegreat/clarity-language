// The rows of sentence-linkers.md (the dependents family): the sentence linkers; what the engines do today (filled in P3 of
// grammar-tables-speech-dependents). The linker itself (`sentence.bodyClause.Linker`, `token.linker`, class key
// `unit:linker`) is speech/turns.ts's.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/dependents/linkers.ts",
  constructions: [
    // ---- where a linker stands: a rule on tokens, before any word exists ----
    // A `Linker` token after a token that is no linker must follow `.`, or a word of branch force, polar, yVocative,
    // yInterjection, greeting or hook, or a mention (`enforceTokens`, enforce.ts). No sited position states *the word
    // before* (run-state R7, Fields).
    {
      id: "linkerMidSentence",
      shape: "predicate",
      rejection: "linkerMidSentence",
      predicate: "enforceTokens",
      slots: [{ kind: "linker" }],
      status: "allowed",
      message: "a sentence linker or topic word comes only at the start of a sentence",
      cite: [
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence." },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "They never follow a [clause join](/joins#clause-joins), and they never open the sentence after a [stand-in](/dependents#dependent-clauses), because that sentence belongs to the dependent." },
        { anchor: "topic.md#topic", quote: "It never follows a clause join and never sits inside a dependent or an aside." },
        { anchor: "more-hinges.md#result-hinge", quote: "`xahom` starts a new sentence after a finished one, so with it the same two events take two sentences:" },
        { anchor: "topic.md#topic-dependents", quote: "A topic word can't sit inside one: a topic change is something you yourself do to the conversation, but the content of a dependent is not something you assert yourself." },
      ],
      agentText: [
        { anchor: "more-hinges.md#result-hinge", says: "Near misses: `thovam` *so that* = only your aim, outcome not claimed (`zazozon welazem hadurom vowurol thovam blarl zalazun veruvol.`); `xahom` *therefore* = same root, a linker that starts a new sentence after a finished one (`zazozon welazem hadurom vowurol. xahom zalazun veruvol.`)." },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "Placement: start of a sentence only; before them only `/y/` turn words or a fronted discourse hook; never after a clause join; never opening the sentence after a stand-in (it belongs to the dependent).", name: "placement-start-of" },
        { anchor: "sentence-linkers.md#sentence-linkers", says: "New turn with its own act word: act word first, linker starts the body (`zazozon vehohel. yem xevewom zawan vowurol.`, `zalazun veruvol. yel xavedam zawan vebal.`).", name: "new-turn-with" },
        { anchor: "topic.md#topic", says: "Place: sentence start in your own talk or a quote; never after a clause join, in a dependent or an aside." },
        { anchor: "topic.md#topic-dependents", says: "a topic word cannot sit inside a dependent (the sentence after a stand-in `darl`, `derl`, `dorl`, `durl`, `barl`): a topic change is your own act on the conversation, dependent content is not asserted by you.", name: "topic-word-cannot" },
        { anchor: "topic.md#topic-dependents", says: "Clause join ≠ dependent, but no topic word after one either → change the topic after a period.", name: "clause-join-dependent" },
      ],
      accept: [
        "zalazun veruvol. xezem zazozon vowurol.",
        "zalazun veruvol. al xezem zazozon vowurol.",
        { text: "zalazun veruvol. yel xavedam zawan vebal.", teach: true },
        { text: "xazozon. xezem zalazun veruvol.", teach: true },
        { text: "zazozon welazem hadurom vowurol. xahom zalazun veruvol.", teach: true },
        { text: "xazozon zazozon vowurol.", teach: true },
        { text: "xalazun zazozon vezuyol darl zalen vowurol.", teach: true },
      ],
      reject: [
        "zazozon xezem vowurol.",
        "zazozon vowurol xezem zalazun veruvol.",
        "zazozon vowurol xam xezem zalazun veruvol.",
        "zazozon vowurol hahom blarl xezem zalazun veruvol.",
        // A topic word after a clause join, and one inside a dependent (topic.md#topic-dependents).
        "zazozon vowurol xen xalazun zalen veruvol.",
        "zalazun vezuyol darl xazozon zalen vowurol.",
      ],
    },

    // ---- what a sentence that opens with a linker needs: rules on the parsed result (`enforceResult`, enforce.ts) ----
    // A body with a linker and no units, when the linker clears no topic or is a sequence join (`xan`, `xun`). No count
    // gives a body a minimum of units, and no field names the linker's topic effect (run-state R7, Fields).
    {
      id: "linkerAlone",
      shape: "predicate",
      rejection: "linkerAlone",
      predicate: "enforceResult",
      slots: [{ kind: "linker" }],
      status: "open",
      note: "A linker with no clause after it: a linker joins the last sentence to the one it starts, so alone it links to nothing, and *however* as a reply of its own has not come up. The clearing linkers `xevewom` and `xavedam` stand alone, since clearing the topic is a move of its own.",
      advice: "Follow the linker with the clause it links (`zalazun veruvol. xezem zazozon vowurol.`).",
      message: "a sentence linker joins the last sentence to the one it starts, so a clause follows it (`xezem zalazun veruvol.`)",
      cite: [
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "A linker reaches back to one sentence: the one that ends at the period before it." },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "Two of the linkers also clear the topic: after one of them the talk has no topic until a topic word introduces one or returns to one." },
      ],
      accept: ["zalazun veruvol. xevewom.", "zalazun veruvol. xavedam.", "zalazun veruvol. xezem zazozon vowurol."],
      reject: ["zalazun veruvol. xezem.", "zalazun veruvol. xrodol."],
    },
    // A sentence linker, a discourse hook at the front of a sentence or a polar word with no sentence right before it
    // (`enforceVerbless`, enforce-structure.ts, after `readsSentenceBefore` and `sentenceRightBefore`, verbless.ts): no
    // position names the sentence before (run-state R4, Fields). A topic word on `/x/` reads no sentence, so it opens a
    // conversation. A quote's words are a text of their own, which the reader parses (`ParseOptions.cite`): its first
    // sentence is rejected there and the sentence around the quote still parses, as with a short reply in a quote
    // (`reading.shortReply`'s `differ` pair, fill-ask.ts), so the witnesses for a quote are its words.
    {
      id: "linkerNoSentence",
      shape: "predicate",
      rejection: "linkerNoSentence",
      predicate: "enforceVerbless",
      status: "closed",
      decision: "D-81",
      advice: "Say the sentence it reads first (`zalazun veruvol. yaol.`), or leave the word out.",
      message: "a sentence linker, a discourse hook at the front of a sentence, or a polar word reads the sentence right before it, and none stands there (a conversation's or a quote's first sentence, or the sentence after a goodbye): say that sentence first, or leave the word out",
      cite: [
        {
          anchor: "sentence-linkers.md#past-a-period",
          quote: "With no sentence right before, as at the start of a conversation, after a goodbye, or at the start of a quote, these words have nothing to read, so a linker, a discourse hook, or a polar word can't open a sentence there, and a short reply there is not a sentence.",
        },
        { anchor: "sentence-linkers.md#past-a-period", quote: "A conversation can't open with *yes* or with *however*." },
        { anchor: "sentence-linkers.md#past-a-period", quote: "Inside a [quote](/spans#writing), the sentence before is one of the quoted sentences, and the first sentence in a quote has none." },
        { anchor: "sentence-linkers.md#past-a-period", quote: "`yaol` before a goodbye still reads the sentence before it, so the reply in the example below agrees and leaves at once." },
        {
          anchor: "word-reach.md#past-the-period",
          quote: "The sentence before has no fallback either: with none there, a linker, a discourse hook, or a polar word can't open a sentence, and a short reply is not a sentence.",
        },
      ],
      agentText: [
        { anchor: "sentence-linkers.md#past-a-period", says: "Sentence linker, discourse hook, polar word, short reply read the sentence right before them, whoever said it (`zalazun veruvol. xezem zazozon vehohel.`, `zalazun veruvol. yaol.`); a written statement word before a linker changes nothing; *by the way* is itself a linker and reads it too.", name: "sentence-linker-discourse" },
        { anchor: "sentence-linkers.md#past-a-period", says: "After a goodbye: no sentence before to read; `yaol` before a goodbye still reads the one before it (`zalazun veruvol. yaol. SELFn.` = agrees and leaves).", name: "after-goodbye-no" },
        { anchor: "sentence-linkers.md#past-a-period", says: "In a quote: the sentence before = a quoted sentence; the first quoted sentence has none.", name: "in-quote-sentence" },
        { anchor: "sentence-linkers.md#past-a-period", says: "No sentence right before (start of a conversation, after a goodbye, start of a quote) → nothing to read, so a sentence that opens with a linker, a discourse hook or a polar word there = not a sentence, as a short reply there is not: a conversation can't open with *yes* or *however*.", name: "no-sentence-right" },
        { anchor: "word-reach.md#past-the-period", says: "Shared rules, once: a goodbye ends all four (the goodbye sentence itself still reads the sentence before, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} and a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `alazuxan. yel zazozon vowurol. yaol alazuxun.`); a quote begins with nothing carried in; a written statement word (`yal`, `yam`, `yar`) ends a *frame* and nothing else (`zalazun thebam vudurul. yal zalazun vezuvel.` = the sleeping no longer rests on the report), and a reply that opens with one still fills the blank (`yel zar vowurol. yam azozon.`).", name: "shared-rules-once" },
        { anchor: "word-reach.md#past-the-period", says: "Binding table: every word that points back (resume, pinned resume, role pointer, tag, bound tag, topic pronoun, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}, hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the sentence-before readers) = a lookup with a key (what it searches for), a selector (which match), a window (how far back, what ends it) and a fallback (no match); one fallback rule: a key the shared world can hold (a stem's referent, a claim, a place) → the one you both know (`zodozer vowurol.` can open a conversation); a key only the talk sets (a part, a tag, the topic) needs an earlier mention, else not a sentence; no sentence before → a sentence that opens with a linker, a discourse hook or a polar word is not a sentence, and neither is a short reply; a quote opens its own windows, nothing carried in or out.", name: "binding-table-every" },
      ],
      accept: [
        "zalazun veruvol. yaol.",
        "zalazun veruvol. xezem zazozon vehohel.",
        "zalazun veruvol. om zazozon vehohel.",
        "zalazun veruvol. yuol. xezem zazozon vehohel.",
        "alazuxan. yel zazozon vowurol. yaol alazuxun.",
        "azozon. zalazun veruvol. azozon. zazozon vehohel. yaol.",
        "xodozel zodozer vowurol.",
      ],
      reject: [
        "yaol.",
        "yuol zazozon vowurol.",
        "xezem zazozon vehohel.",
        "om zazozon vehohel.",
        "er al zazozon vehohel.",
        "yel xavedam zawan vebal.",
        "xan zazozon vowurol.",
        "azozon. zalazun veruvol. azozon. yaol.",
        "azozon. zalazun veruvol. azozon. xezem zazozon vehohel.",
        "azozon. zalazun veruvol. azozon. al zazozon vehohel.",
      ],
    },
    // Firm `-l` on the three linkers that claim no link. Each spelling parses, as the topic word `-l` makes of any other
    // root (`xugorol` = `x-clock`), so the reservation is of a reading, with no spelling (as `reserved.roleHookedPart`,
    // roles/core.ts).
    {
      id: "reserved.firmLinker",
      shape: "word",
      noSpelling: true,
      noWord: true,
      status: "open",
      note: "Firm `-l` on *meanwhile*, *next* and *by the way*. Not guessable: firmness fits a link that can hold more or less surely (*it follows that*, *nevertheless*, *on the contrary*), and these three claim no such link. Their `-l` spellings (`xugorol`, `xevewol`, `xavedal`) are topic words, as `-l` is on any other root",
      advice: "Keep `-m` on these three (`xugorom`, `xevewom`, `xavedam`).",
      cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Three of the linkers, *therefore*, *however* and *but*, also take `-l` for a **firm** link." },
      accept: [],
      reject: [],
    },
    // An `e` clause join opening a sentence (`xel`, `xem`, `xer`, `xen`) or `xaen`: a join's series `e` with any
    // ending, or `ae` with `-n`, so a content linker never matches. The clause join between two clauses is joins'.
    {
      id: "choiceJoinOpens",
      shape: "placement",
      rejection: "choiceJoinOpens",
      at: ["sentenceStart"],
      slots: [
        { roles: ["joiner"], set: "parser.JOIN_SERIES", roots: ["orExactlyOne"] },
        { roles: ["joiner"], set: "parser.JOIN_SERIES", roots: ["andOr"], endings: ["named"] },
      ],
      status: "closed",
      decision: "D-90",
      advice: "Join the clauses in one sentence with `xel`, `xem`, `xen` or `xaen`, the joined clause first when a stand-in comes before: `zahelan veruvol xel zazozon vowurol.`",
      message: "`xel`, `xem`, `xer`, `xen` and `xaen` can't open a sentence: a finished sentence can't become one of the options, so join the clauses in one sentence with `xel`, `xem`, `xen` or `xaen` (`zazozon vowurol xel zalazun veruvol.`)",
      cite: [
        { anchor: "sentence-linkers.md#continue-x-overview", quote: "The `e` joins `xel`, `xem`, `xer` and `xen` can't start a sentence.", exceptionTo: "sentence-linkers.md#continue-x-overview" },
        { anchor: "sentence-linkers.md#continue-x-overview", quote: "The sentence before is finished and asserted, so it can't become one of the options." },
        { anchor: "joins.md#clause-joins", quote: "An `e` join such as `xel` can't start a sentence: the sentence before is finished and asserted, so it can't become one of the options." },
        { anchor: "joins.md#clause-joins", quote: "With an `e` join, move the group to the front instead." },
        { anchor: "list-verbs.md#list-verbs", quote: "`xaen` can't start a sentence, and neither can an `e` clause join such as `xen`." },
        { anchor: "stand-in-vowels.md#stand-in", quote: "An `e` join such as `xel` can't start a sentence, though." },
        { anchor: "scope-islands.md#clause-groups", quote: "An `e` join such as `xel` can't start a sentence, but it can take an island:" },
      ],
      agentText: [
        { anchor: "joins.md#clause-joins", says: "An `e`{data-form=parser.JOIN_SERIES.orExactlyOne} join (`xel`) can't start a sentence (a finished, asserted sentence can't become one of the options), so with an `e`{data-form=parser.JOIN_SERIES.orExactlyOne} join the group moves to the front, which set joins `a`{data-form=parser.JOIN_SERIES.and} / `e`{data-form=parser.JOIN_SERIES.orExactlyOne} / `u`{data-form=parser.JOIN_SERIES.not} allow since they ignore order (`zalazun veruvol xal zahelan vezuvel xel zazozon vowurol.`)." },
        { anchor: "list-verbs.md#list-verbs", says: "Sentence-initial `xuon` = *before that*; `xaen` can't start a sentence, and neither can an `e`{data-form=parser.JOIN_SERIES.orExactlyOne} clause join such as `xen`." },
        { anchor: "scope-islands.md#clause-groups", saidBy: "sentence.islandUnit.midJoin#one-sentence-where (src/grammar/spans/islands.ts)" },
        { anchor: "sentence-linkers.md#continue-x-overview", says: "Clause join + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = sequence (`xan` and then), between two clauses of one sentence; `xan` / `xun` may also start a sentence, linking it to the one before like a linker (`zazozon vehohel. xan zazozor vowurol.`); the `e`{data-form=parser.JOIN_SERIES.orExactlyOne} joins (`xel`, `xem`, `xer`, `xen`) may not (a finished, asserted sentence can't become one of the options: join the clauses in one sentence, `zazozon vowurol xen zazozor veruvol.`)." },
        { anchor: "stand-in-vowels.md#stand-in", says: "The sentence after a stand-in runs to the end of the written sentence → a clause join inside it stays in the dependent; to join a clause to the main sentence, end the sentence and start the next one with the join; an `e`{data-form=parser.JOIN_SERIES.orExactlyOne} join can't start a sentence, so a set join reaches the main sentence by going first (`zahelan veruvol xel zazozon vayebel derl zalazun vowurol.`)." },
      ],
      accept: [{ text: "zazozon vowurol xen zazozor veruvol.", teach: true }, { text: "zazozon vehohel. xan zazozor vowurol.", teach: true }, "zazozon vowurol. xael zalazun veruvol.", "zahelan veruvol xel zazozon vayebel derl zalazun vowurol."],
      reject: ["zazozon vowurol. xel zalazun veruvol.", "zazozon vowurol. xem zalazun veruvol.", "zazozon vowurol. xer zalazun veruvol.", "zazozon vowurol. xen zazozor veruvol.", "zazozon vowurol. xaen zazozor veruvol.",
        // After a linker or a topic word the join still opens the sentence (`BodyClause.joinAfterLinker`).
        "zazozon vehohel. xahom xen zazozor vowurol.", "zazozon vehohel. xodozel xel zalen veruvol."],
    },
  ],
  prose: {
    judged: ["sentence-linkers.md"],
    noise: [
      { anchor: "sentence-linkers.md#continue-x-overview", quote: "It has no first letter, and it uses the hook endings.", why: "the form of a discourse hook, which hooks.md's rows state; no form is ruled out here" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "After a rest, a new `/y/` turn word (*yes*, *no*, a call, or an act word) starts a new act.", why: "a reading (which act a sentence after a rest has); no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "A bare body, with no `/y/` word and no linker, is a statement, whatever came before it.", why: "a reading (the act of a bare body); no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "A clause join is a different case, because there's no period and no rest before it.", why: "a reading (a clause join keeps its sentence's act); no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "A call, a *yes* or *no*, or an interjection that you close with a period is a whole move, and it reaches only its own turn.", why: "a reading (how far a closed call or reply reaches); no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "That's so when the call opens the same turn, with no period after it.", why: "a reading (a call in the same turn); no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "A *yes* or *no* and an interjection stop at the period in the same way: in `yel zalazun vezuvel. yaol. zazozon veruvol.` (*Is Alazun sleeping?", why: "a reading (a closed *yes* does not reach the claim after it); no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "They are a sentence linker (the next section), a [discourse hook](/hooks#discourse-hooks) at the front of a sentence, a [polar word](/questions#polar-particle) such as `yaol` *yes*, and a [short reply](/fill-ask-jobs#short-replies), the answer with no verb that adds its words to the sentence before.", why: "a list of the words that read the sentence before; no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "A [goodbye](/word-endings#greeting) ends the conversation, so the sentence after a goodbye has no sentence before it to read.", why: "a reading (a goodbye ends the conversation); no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "*Soft* is the `-m` form of an act word or of *yes* / *no*.", why: "a definition of *soft*, whose forms firm-soft.md's rows state" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "A firm *yes* or *no* implies `yal` for its turn and a soft one implies `yam`, and since the `-m` is heard in the word, a soft statement needs nothing extra in speech.", why: "a reading (the act a firm or soft reply implies); no form is ruled out" },
      { anchor: "sentence-linkers.md#past-a-period", quote: "The clause can come right after the stand-in with no rest, and then the period goes after the whole stretch, once the last dependent is finished, as it does with a clause join.", why: "where a stand-in's clause goes is dependents.md's (the stand-in rows); a pointer, no form is ruled out here" },
      { anchor: "sentence-linkers.md#sentence-linkers", quote: "Use it when the link holds with no room for doubt, and keep `-m` otherwise.", why: "advice on when to say a firm link; no form is ruled out" },
      { anchor: "sentence-linkers.md#sentence-linkers", quote: "On a topic word, `-l`, `-m` and `-n` keep their content jobs (`xodozel` *the dog*, `xodozem` *loyalty*, `xazozon` *Azozon*); only `-r` changes what the word does.", why: "a reading (the endings on a topic word); no form is ruled out" },
      { anchor: "sentence-linkers.md#sentence-linkers", quote: "With no earlier linker of that stem, `-r` falls back to the topic return (`xezer` *back to the zebra*).", why: "a reading (`-r` with no earlier linker); no form is ruled out" },
      { anchor: "sentence-linkers.md#intermediate-pick-one", quote: "(the contrast holds no matter what) `zahelan veruvol. xezel zalazun vehohel.` or `zahelan veruvol. xezem zalazun vehohel.`", why: "a practice question on firm `xezel` against `xezem`; no form is ruled out" },
      { anchor: "sentence-linkers.md#intermediate-pick-one", quote: "Firm **-l** says the contrast holds no matter what; **`xezem`** is plain *however*.", why: "a practice answer's meaning; no form is ruled out" },
    ],
    pending: [
      { anchor: "sentence-linkers.md#sentence-linkers", quote: "No other root makes a linker.", why: "the six linker roots are a parser inventory no row lists; firm `-l` on *meanwhile*, *next* and *by the way* reads as a topic word, a reading `reserved.firmLinker` reserves" },
    ],
  },
  claims: [
    { cite: { anchor: "sentence-linkers.md#continue-x-overview", quote: "Any other content word under `/x/` is a topic word: it names what you're about to talk about." }, works: "x… zalazun vezuyol.", fill: [{ group: "contentWord", as: "bare" }], leftOut: ["linkerNoSentence", "pluralOnPos", "topicOfTopic", "labelReachSlot"] },
    { cite: { anchor: "sentence-linkers.md#continue-x-overview", quote: "Any other content word under `/x/` is a topic word: it names what you're about to talk about." }, given: "x… zalen vezuvel.", follows: "z… vezuvel.", fill: [{ group: "contentWord", as: "bare" }], leftOut: ["pluralOnPos", "topicOfTopic", "topicUnbound", "labelReachSlot"] },
    { cite: { anchor: "sentence-linkers.md#past-a-period", quote: "A *yes* or *no* and an interjection stop at the period in the same way: in `yel zalazun vezuvel. yaol. zazozon veruvol.` (*Is Alazun sleeping? Yes. Azozon runs.*), the *yes* doesn't reach the claim about Azozon." }, given: "yel zalazun vezuvel. …. zazozon veruvol.", follows: "zazozon veruvol.", fill: [{ group: "polarWord" }, { group: "noun", as: "act" }] },
    { cite: { anchor: "sentence-linkers.md#past-a-period", quote: "A stand-in with no hinge works the same way: in `zazozon vezuyol balazun darl. zodozel veruvol.`, the next sentence, *the dog runs*, is what Azozon tells Alazun." }, given: "zazozon vezuyol balazun darl. zodozel ….", follows: "zazozon vezuyol balazun darl zodozel ….", fill: [{ group: "verb" }, { roles: ["verb"], root: "eruvo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "sentence-linkers.md#past-a-period", quote: "A stand-in with no hinge works the same way: in `zazozon vezuyol balazun darl. zodozel veruvol.`, the next sentence, *the dog runs*, is what Azozon tells Alazun." }, given: "zazozon vezuyol balazun …. zodozel veruvol.", follows: "zazozon vezuyol balazun … zodozel veruvol.", fill: [{ group: "standIn", as: "object" }], unanswered: [{ kind: "standIn", endings: ["standInOpen"], why: "open `-rm` says the next sentence gives only the gist" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Any other `/x/` content word is a topic word, as the overview showed." }, works: "x… zalazun vezuyol.", fill: [{ group: "contentWord", as: "bare" }], leftOut: ["linkerNoSentence", "pluralOnPos", "topicOfTopic", "labelReachSlot"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Any other `/x/` content word is a topic word, as the overview showed." }, given: "x… zalen vezuvel.", follows: "z… vezuvel.", fill: [{ group: "contentWord", as: "bare" }], leftOut: ["pluralOnPos", "topicOfTopic", "topicUnbound", "labelReachSlot"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." }, works: "zodozel vowurol. … zogozel veruvol.", fill: [{ group: "linker" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." }, refused: "… zogozel veruvol.", by: "linkerNoSentence", fill: [{ group: "linker", only: [{ said: "six **sentence linkers**", endings: ["concrete", "abstract"] }] }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." }, works: "x… zogozel veruvol.", fill: [{ group: "contentWord", as: "bare" }], leftOut: ["linkerNoSentence", "pluralOnPos", "topicOfTopic", "labelReachSlot"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." }, works: "… zogozel veruvol.", fill: [{ group: "contentWord", as: "adverb", only: [{ said: "six **sentence linkers**", roots: ["aho", "eze", "ugohu", "ugoro", "evewo", "aveda"], endings: ["abstract"], plural: false }] }, { group: "contentWord", as: "stance", only: [{ said: "six **sentence linkers**", roots: ["aho", "eze", "ugohu", "ugoro", "evewo", "aveda"], endings: ["abstract"], plural: false }] }, { group: "contentWord", as: "act", only: [{ said: "six **sentence linkers**", roots: ["aho", "eze", "ugohu", "ugoro", "evewo", "aveda"], endings: ["abstract"], plural: false }] }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." }, given: "zodozel vowurol. … zogozel veruvol.", follows: "zogozel veruvol thahum blarl zodozel vowurol.", fill: [{ kind: "linker", root: "aho", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." }, untestable: "How the other five tie the second sentence to the first: the solver takes both sentences as said, and the only tie it reads is the reason that *therefore* gives." },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Ageben has six **sentence linkers** for this job, all of them `/x/` words, including the *therefore* you used in Beginner." }, untestable: "That you used *therefore* in Beginner, which is about the course and not about a sentence." },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins)." }, given: "zazozon … xul zalazun veruvol.", notFollows: "zazozon ….", answer: "no", yesFrom: "zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins)." }, given: "zazozon vowurol xul zalazun ….", notFollows: "zalazun ….", answer: "no", yesFrom: "zalazun ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins)." }, given: "zazozon vowurol xul zalazun … xul zahelan vezuvel.", notFollows: "zazozon vowurol.", answer: "no", yesFrom: "zazozon vowurol.", fill: [{ roles: ["verb"], root: "eruvo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins)." }, given: "zazozon vowurol xul zalazun … xul zahelan vezuvel.", notFollows: "zalazun ….", answer: "no", yesFrom: "zalazun ….", fill: [{ roles: ["verb"], root: "eruvo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins)." }, given: "zazozon vowurol xul zalazun … xul zahelan vezuvel.", notFollows: "zahelan vezuvel.", answer: "no", yesFrom: "zahelan vezuvel.", fill: [{ roles: ["verb"], root: "eruvo", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, works: "zalazun veruvol. … xezem zazozon vowurol.", fill: [{ group: "yWord" }, { group: "discourseHook" }], leftOut: ["numberResumeUnbound", "turnSeriesCall"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, works: "zalazun veruvol. … xodozel zazozon vowurol.", fill: [{ group: "yWord" }, { group: "discourseHook" }], leftOut: ["numberResumeUnbound", "turnSeriesCall"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, works: "zalazun veruvol. yalazun … xezem zazozon vowurol.", fill: [{ group: "actWord" }, { group: "polarWord" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, works: "zalazun veruvol. yel … zazozon vowurol.", fill: [{ group: "linker" }, { group: "contentWord", as: "joiner" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, works: "zalazun veruvol. al … zazozon vowurol.", fill: [{ group: "linker" }, { group: "contentWord", as: "joiner" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … xezem zazozon vowurol.", by: "linkerMidSentence", fill: [{ group: "word", as: "subject" }, { group: "word", as: "object" }, { group: "word", as: "extraNoun" }, { group: "word", as: "hosted" }, { group: "word", as: "verb" }, { group: "word", as: "adjective" }, { group: "word", as: "beforeNoun" }, { group: "word", as: "adverb" }, { group: "word", as: "stance" }, { group: "word", as: "nextDescriber" }, { group: "joinWord", as: "joiner" }], leftOut: ["degreeNumber", "wJoinRelation", "unpickedStandIn", "unpickedHost"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … xodozel zazozon vowurol.", by: "linkerMidSentence", fill: [{ group: "word", as: "subject" }, { group: "word", as: "object" }, { group: "word", as: "extraNoun" }, { group: "word", as: "hosted" }, { group: "word", as: "verb" }, { group: "word", as: "adjective" }, { group: "word", as: "beforeNoun" }, { group: "word", as: "adverb" }, { group: "word", as: "stance" }, { group: "word", as: "nextDescriber" }, { group: "joinWord", as: "joiner" }], leftOut: ["degreeNumber", "wJoinRelation", "unpickedStandIn", "unpickedHost"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … xezem zazozon vowurol.", by: "hookDiscourseStack", fill: [{ group: "hook", only: [{ said: "Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks)", notSet: "closed.discourseHook" }] }], leftOut: ["discourseHookCall"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … xezem zazozon vowurol.", by: "discourseHookCall", fill: [{ group: "hook", only: [{ said: "Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks)", notSet: "closed.discourseHook" }] }], leftOut: ["hookDiscourseStack"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … xodozel zazozon vowurol.", by: "hookDiscourseStack", fill: [{ group: "hook", only: [{ said: "Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks)", notSet: "closed.discourseHook" }] }], leftOut: ["discourseHookCall"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … xodozel zazozon vowurol.", by: "discourseHookCall", fill: [{ group: "hook", only: [{ said: "Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks)", notSet: "closed.discourseHook" }] }], leftOut: ["hookDiscourseStack"] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … blazozon xezem zazozon vowurol.", by: "linkerMidSentence", fill: [{ group: "hook" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … blazozon xodozel zazozon vowurol.", by: "linkerMidSentence", fill: [{ group: "hook" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. zodozel … zazozon vowurol.", by: "linkerMidSentence", fill: [{ group: "linker" }, { group: "contentWord", as: "joiner" }] },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … xezem zazozon vowurol.", by: "linkerMidSentence", fill: [{ group: "linker" }, { group: "contentWord", as: "joiner" }], pending: "the parser refuses each of these sentences, but names no rule when it does, so the learner is not told why" },
    { cite: { anchor: "sentence-linkers.md#sentence-linkers", quote: "Linkers and topic words come only at the start of a sentence. Only `/y/` turn words or a [fronted discourse hook](/hooks#discourse-hooks) may come before them." }, refused: "zalazun veruvol. … xodozel zazozon vowurol.", by: "linkerMidSentence", fill: [{ group: "linker" }, { group: "contentWord", as: "joiner" }], pending: "the parser refuses each of these sentences, but names no rule when it does, so the learner is not told why" },
    { cite: { anchor: "sentence-linkers.md#continue-x-overview", quote: "The `e`{data-form=parser.JOIN_SERIES.orExactlyOne} joins `xel`, `xem`, `xer` and `xen` can't start a sentence." }, refused: "zazozon vowurol. … zalazun vezuyol.", by: "choiceJoinOpens", fill: [{ group: "joinWord", as: "joiner", only: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyOne"], endings: ["concrete", "abstract", "named", "resume"], plural: false }] }] },
    { cite: { anchor: "sentence-linkers.md#continue-x-overview", quote: "Join the clauses in one sentence with `xel`, `xem` or `xen` instead: `zazozon vowurol xen zazozor veruvol.` *Azozon walks, or else Azozon runs.*" }, works: "zazozon vowurol … zazozor veruvol.", fill: [{ group: "joinWord", as: "joiner", only: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyOne"], endings: ["concrete", "abstract", "named"], plural: false }] }] },
  ],
  summaries: {
    texts: [
      { anchor: "sentence-linkers.md#continue-x-overview", says: "on an `/x/` word, root + ending = what the word does (on a content word the ending says how to take the meaning).", name: "on-word-root", kind: "noise", about: "remark", why: "an overview of the section's table, whose rows the later sentences state; no form is ruled out" },
      { anchor: "sentence-linkers.md#sentence-linkers", says: "Then Azozon doesn't walk.).", name: "then-azozon-doesn", kind: "noise", about: "remark", why: "the second sentence of the example's English gloss; no rule" },
      { anchor: "sentence-linkers.md#sentence-linkers", says: "The roots keep ordinary content readings under other role letters.", name: "roots-keep-ordinary", kind: "noise", about: "lexicon", why: "the linker roots read as any root does under the other letters; no form is ruled out" },
      { anchor: "sentence-linkers.md#sentence-linkers", says: "No other root makes a linker: any other `/x/` content word is a topic word (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} keep their content jobs, `xodozel` the dog, `xodozem` loyalty, `xazozon` Azozon; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} returns); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a linker stem = ordinary resume of the latest earlier linker of that stem, the same linker again, likewise (`zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.`); with no earlier linker of that stem, its fallback = the topic return (`xezer`).", kind: "pending", why: "the six linker roots are a parser inventory no row lists: a linker and a topic word share `token.linker`, and firm `-l` on *meanwhile*, *next* and *by the way* reads as a topic word, a reading `reserved.firmLinker` reserves with no witness" },
    ],
    order: [
      { anchor: "sentence-linkers.md#continue-x-overview", order: ["noise#on-word-root", "token.linker#one-of-six (src/grammar/speech/turns.ts)", "token.linker#any-other-content (src/grammar/speech/turns.ts)", "choiceJoinOpens", "sentence.bodyClause.Linker#discourse-hook-no (src/grammar/speech/turns.ts)"] },
      { anchor: "sentence-linkers.md#past-a-period", order: ["sentenceEndMark#period-closes-sentence (src/grammar/speech/tone.ts)", "sentenceEndMark#act-word-sets (src/grammar/speech/tone.ts)", "sentence.bodyClause.Linker (src/grammar/speech/turns.ts)", "word.reading.standIn (src/grammar/dependents/stand-ins.ts)", "link.listener (src/grammar/speech/turns.ts)", "linkerNoSentence#sentence-linker-discourse", "linkerNoSentence#after-goodbye-no", "linkerNoSentence#in-quote-sentence", "linkerNoSentence#no-sentence-right", "reader sentence.leftEdge.Force (src/grammar/speech/turns.ts)"] },
      { anchor: "sentence-linkers.md#sentence-linkers", order: ["token.linker#six-sentence-linkers (src/grammar/speech/turns.ts)", "topicUnbound (src/grammar/topic.ts)", "sentence.bodyClause.Linker#sentence-starting-with (src/grammar/speech/turns.ts)", "noise#then-azozon-doesn", "sentence.bodyClause.Linker#command-starting-with (src/grammar/speech/turns.ts)", "noise#roots-keep-ordinary", "sentence.bodyClause.Linker#sentence-starting-with-not (src/grammar/speech/turns.ts)", "sentence.bodyClause.Linker#linker-reaches-back (src/grammar/speech/turns.ts)", "token.linker#firm-on-three (src/grammar/speech/turns.ts)", "pending", "linkerMidSentence#placement-start-of", "sentence.bodyClause.Linker#linker-and-topic (src/grammar/speech/turns.ts)", "linkerMidSentence#new-turn-with"] },
    ],
  },
} satisfies GrammarFile;
