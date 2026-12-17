// The rows of the modifiers of clause.md (adjectives, `/w/` detail, adverbs), left-bound-adjectives.md,
// very-and-slightly.md and longer-chains.md (the clause family): what the engines do today (filled in P2 of
// grammar-tables-clause).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/clause/modifiers.ts",
  constructions: [
    // ---- adjectives: `/ɡ/` after its noun (np-rules.ts, package-rules.ts) ----
    {
      id: "sentence.npPackage.gPackage",
      shape: "placement",
      summary: "adjective on a noun (gl- before, /ɡ/ after)",
      placement: {
        scope: "clause",
        positions: [
          { name: "noun", slot: { letters: ["z", "d", "b"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { letters: ["g"] }, min: 1 },
        ],
      },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes" },
        { anchor: "clause.md#adjectives-ɡ", quote: "Since an adjective follows its noun, moving it changes which noun it describes." },
      ],
      accept: [{ text: "zodozel gonumul vowurol.", teach: true }, { text: "zodozel dogozel gonumul vayebel.", teach: true }, "zodozel gadurom vowurol.", "glonumul zodozel vowurol."],
      reject: [],
      differ: [["zodozel gonumul dogozel vayebel.", "zodozel dogozel gonumul vayebel."]],
      // The `gl-` word and the `/ɡ/` word after the noun read alike (`word.gl`); the realizer writes the usual one, after
      // the noun (left-bound-adjectives.md#left-bound-adjectives), on the side this row names, and `gl-` where a `/ɡ/` word
      // after it would be a verbless clause's predicate (`beforeNounAdjectives`, src/realize/terms-thing.ts).
      prefer: { preferSlot: "afterHost", realize: "beforeNounAdjectives" },
    },
    // The plain `/ɡ/` word of a package; a `gl-` word's traces as `word.gl` alone (construction-trace.ts `GL_PACKAGE`).
    {
      id: "sentence.gPackage.G",
      shape: "placement",
      summary: "/ɡ/ adjective",
      placement: { scope: "clause", positions: [{ name: "adjective", slot: { letters: ["g"] }, min: 1, max: 1 }] },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes" },
        { anchor: "clause.md#adjectives-ɡ", quote: "A noun can have several adjectives after it, and each one describes that noun." },
      ],
      accept: [{ text: "zodozel gonumul gowurol dogozel vayebel.", teach: true }],
      reject: [],
    },

    // ---- `/w/`: detail on the word right after it (modifier-rules.ts, package-rules.ts) ----
    {
      id: "sentence.gPackage.W",
      shape: "placement",
      summary: "/w/ detail on an adjective",
      placement: {
        scope: "clause",
        positions: [
          { name: "degree", slot: { letters: ["w"] }, min: 1 },
          { name: "adjective", slot: { letters: ["g"] }, min: 1, max: 1 },
        ],
      },
      reads: {
        class: "detail:degree",
        classKey: "slot:w",
        classNote: "A plain `/w/`; a `/w/` frame form takes its `overlay` row with adjective reach. A plain `/w/` resume the resolver binds (`welazer`, *very* again) hosts its pronoun term, with the antecedent it names (`resume-sense.md#resuming-in-a-different-role`), as a `/h/` resume does. A plain `/w/`, `/h/` or `/ɡ/` word on **-r** that resumes a relation word (`wewer`, `hewer`, `gewer` after `hewem`, *that way*; `say-people-places.md`) means that relation again, so its `values` (and a `/ɡ/` predicate term's) carry the resumed word's `gloss` (`like`), not its root's own sense on another ending",
      },
      // The realizer writes a plain `/w/` word by its read gloss, a resume by its root's label (`plainWord`, src/realize/terms.ts).
      prefer: { realize: "plainWord" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjective-detail-w", quote: "put a word marked with `/w/` immediately before the adjective." },
        { anchor: "clause.md#adjective-detail-w", quote: "It describes the adjective right after it and not the noun" },
      ],
      accept: [{ text: "zodozel welazem gonumul vowurol.", teach: true }, "zodozel wamezem gonumul vowurol.", "zazozon wewom gelazem vowurol."],
      reject: [],
      differ: [["zodozel welazem gonumul vowurol.", "zodozel gonumul vowurol."]],
    },
    {
      id: "sentence.hUnitRule.W",
      shape: "placement",
      summary: "/w/ detail on an adverb",
      placement: {
        scope: "clause",
        positions: [
          { name: "degree", slot: { letters: ["w"] }, min: 1 },
          { name: "adverb", slot: { letters: ["h", "th"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:degree", classKey: "slot:w" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjective-detail-w", quote: "put a word marked with `/w/` immediately before the adjective." },
        { anchor: "clause.md#adverbs-h", quote: "A `/w/` word goes before an adverb as it does before an adjective, so `welazem hadurom` is *very hastily*." },
      ],
      noTeaching: {
        "clause.md#adjective-detail-w": "clause.md#adjective-detail-w states the /w/ rule for adjectives; adverbs come in the next section, clause.md#adverbs-h, so no example here can put a /w/ word before an adverb.",
      },
      accept: ["zodozel welazem hadurom vowurol.", { text: "welazem hadurom", teach: true }],
      reject: [],
      differ: [["zodozel welazem hadurom vowurol.", "zodozel hadurom vowurol."]],
    },
    // A `/w/` with no `/ɡ/`, `/h/` or `/th/` after it. Raised only after the parse fails (`diagnoseParseError`,
    // enforce.ts: the `/w/` whose context target is `Other`, `mark-context.ts`), which still runs its code; `onFailure`
    // states it on the failed stream. The `/w/` is the token where the parse stopped, the one before it when `/w/` words
    // open the sentence (`welazem zodozel vowurol.`, parsed as a reply's words up to the noun), or one between a `gl-`
    // word and its noun (`glonumul welazem zodozel`, where the parse stops at the `gl-` word).
    {
      id: "wNoHost",
      shape: "predicate",
      rejection: "wNoHost",
      onFailure: { at: ["WBeforeOther"] },
      slots: [{ letters: ["w"] }],
      status: "open",
      note: "`/w/` before `/z/`, `/d/`, `/b/`, or `/v/` is not guessable: *very* on a verb could mean how intensely, how often, or how fully, and an `/h/` adverb says which (a degree word before a manner adverb); degree on a noun goes through an adjective.",
      advice: "Grade an `/h/` adverb (`zodozel welazem hadurom vowurol.`), or the noun's `/ɡ/` word (`zodozel welazem gonumul vowurol.`).",
      message: "a /w/ word grades the word right after it, such as an adjective; a noun or a verb takes none: describe a noun with /ɡ/ and the action with /h/",
      cite: [
        { anchor: "clause.md#adjective-detail-w", quote: "After `gonumul`, `welazem` would stand right before the verb `vowurol`, and a verb takes no `/w/` word, so that sentence isn't well formed." },
        { anchor: "clause.md#adjective-detail-w", quote: "A noun takes none either: to describe the dog itself, use a `/ɡ/` word." },
        { anchor: "very-and-slightly.md#grading-the-action", quote: "A `/w/` degree word can't do this job, because it grades the adjective or adverb right after it and a verb takes no `/w/` word." },
        { anchor: "clause.md#role-letters", quote: "A binder with no suitable neighbour on its side has no reading." },
      ],
      accept: [{ text: "zodozel welazem gonumul vowurol.", teach: true }, "zodozel welazem hadurom vowurol."],
      reject: [
        "zodozel welazem dogozel vayebel.",
        "zodozel welazem vowurol.",
        "zazozon daral varal welazem balazun.",
        "zazozon wewom vowurol.",
        "zazozon zol wrodol.",
        "zazozon wamezem vowurol.",
        "welazem zodozel vowurol.",
        "glonumul welazem zodozel vowurol.",
      ],
    },

    // ---- adverbs: `/h/` anywhere (modifier-rules.ts) ----
    {
      id: "sentence.unit.hCoord",
      shape: "placement",
      summary: "/h/ or stance /th/ unit",
      placement: { scope: "clause", positions: [{ name: "adverbs", slot: { letters: ["h", "th"] }, min: 1 }] },
      reads: { class: "detail:adverb", classKey: "unit:h" },
      prefer: { preferSlot: "detailsBefore" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adverbs-h", quote: "It describes the action whichever word it's next to, so you can put it anywhere in the sentence." },
        { anchor: "clause.md#adverbs-h", quote: "Several adverbs can sit together, as in `hadurom halozum` (*hastily and quietly*)." },
      ],
      accept: [{ text: "zodozel hadurom vowurol.", teach: true }, { text: "zodozel vowurol hadurom.", teach: true }, "zodozel hadurom halozum vowurol.", "zazozon honuhothel blohel vowurol.", "zazozon vowurol honuhothel blohel."],
      reject: [],
      same: [["zodozel hadurom vowurol.", "zodozel vowurol hadurom."]],
    },
    {
      id: "sentence.hCoordPart.hUnitRule",
      shape: "placement",
      summary: "adverb or stance word",
      placement: { scope: "clause", positions: [{ name: "adverb", slot: { letters: ["h", "th"] }, min: 1, max: 1 }] },
      reads: { class: "detail:adverb", classKey: "unit:h" },
      status: "allowed",
      cite: { anchor: "clause.md#adverbs-h", quote: "It describes the action whichever word it's next to, so you can put it anywhere in the sentence." },
      accept: [{ text: "zodozel hadurom vowurol.", teach: true }, "zodozel welazem hadurom vowurol."],
      reject: [],
    },
    {
      id: "sentence.hUnitRule.H",
      shape: "placement",
      summary: "/h/ or /th/ word",
      placement: { scope: "clause", positions: [{ name: "adverb", slot: { letters: ["h", "th"] }, min: 1, max: 1 }] },
      reads: { class: "detail:adverb", classKey: "unit:h" },
      // The realizer writes a plain `/h/` word by its read gloss, an `/h/` name as the name (`plainWord`, src/realize/terms.ts).
      prefer: { realize: "plainWord" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adverbs-h", quote: "Mark it with `/h/`." },
        { anchor: "clause.md#adverbs-h", quote: "Use `/h/` when the word says how the action happens." },
      ],
      accept: [{ text: "zodozel hadurom vowurol.", teach: true }, "zazozon thevemem vowurol.", "zazozon huronon vowurol."],
      reject: [],
      differ: [["zodozel hadurom vowurol.", "zodozel gadurom vowurol."]],
    },

    // ---- `gl-`: an adjective before its noun (left-bound-adjectives.md) ----
    // The lean `l` has no slot field (`LexWord.gl`, token `GGl`): the slot names the letter only (run-state R3, Fields).
    {
      id: "word.gl",
      shape: "word",
      summary: "gl- left-bound adjective",
      slots: [{ letters: ["g"] }],
      // It reads as the `/ɡ/` word after the noun (`same`), so its key's class is taught where that one is.
      reads: { class: "detail:adjective", classKey: "slot:adj", classAnchor: "clause.md#adjectives-ɡ" },
      status: "allowed",
      cite: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "add `l` as the second letter (`/ɡ/` + `l` + root + ending), and the adjective describes the *next* noun instead of the one before it." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "The extra `l` only moves the adjective, so the phrase below means the same as `zodozel gonumul`." },
      ],
      accept: [
        { text: "glonumul zodozel vowurol.", teach: true },
        { text: "glonumul zodozel gelazem vowurol.", teach: true },
        { text: "zodozel glonumul dogozel vayebel.", teach: true },
        "welazem glonumul zodozel vowurol.",
        { text: "glonumul glelazem zodozel vowurol.", teach: true },
      ],
      reject: [],
      same: [["glonumul zodozel vowurol.", "zodozel gonumul vowurol."], ["glonumul glelazem zodozel vowurol.", "zodozel gonumul gelazem vowurol."]],
      differ: [["zodozel glonumul dogozel vayebel.", "zodozel gonumul dogozel vayebel."]],
    },
    // A `gl-` adjective before a call; a reaction's is `sentence.reaction.glAdj` (src/grammar/speech/more-turns.ts).
    {
      id: "sentence.turnWord.glAdj",
      shape: "placement",
      summary: "gl- adjective before a call",
      taughtAt: "left-bound-adjectives.md#left-bound-adjectives",
      at: ["turn"],
      placement: {
        scope: "sentence",
        positions: [
          { name: "adjectives", slot: { letters: ["g"] }, min: 1 },
          { name: "call", slot: { letters: ["y"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "frame:call", classKey: "edge:vocative" },
      status: "allowed",
      cite: [
        { anchor: "speech-moves.md#vocative", quote: "The call can be the whole turn or come before a clause." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "That noun can also be a [call](speech-moves.md#vocative), the word you address someone with:" },
      ],
      noTeaching: {
        "speech-moves.md#vocative": "speech-moves.md#vocative states where a call goes before gl- adjectives are taught; a gl- adjective before a call is taught at left-bound-adjectives.md#left-bound-adjectives, which shows its witness.",
      },
      accept: [{ text: "glonumul yalazun.", teach: true }, "glonumul yalazun. zazozon vowurol.", "glonumul glelazem yalon."],
      reject: [],
    },
    // A plain `/ɡ/` that opens a clause with a verb: the clause's first predicate, noun or verb unit (past stance words,
    // hooks, linkers, spans, islands and coordinations) is an unhosted predicate, and a `vp` unit follows somewhere later.
    {
      id: "predicateBeforeNoun",
      shape: "placement",
      rejection: "predicateBeforeNoun",
      at: ["clauseStart"],
      slots: [{ unit: ["predicate"], hosts: false }],
      atOnly: {
        clauseStart: {
          skip: [{ unit: ["h", "hook", "linker", "writingSpan", "island", "clauseCoord", "gCoord"] }],
          when: { side: "after", need: "required", adjacent: false, slot: { unit: ["vp"] } },
        },
      },
      status: "open",
      note: "A plain `/ɡ/` ahead of every noun in a clause with a verb: a plain `/ɡ/` describes the noun before it, and the `gl-` word puts an adjective first.",
      advice: "To put the adjective first, use `gl-` (`glonumul zodozel vowurol.`).",
      message: "a plain /ɡ/ word describes the noun before it, so with no noun before it has no reading; to put the adjective first, use gl- (`glonumul zodozel`)",
      cite: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "A plain `/ɡ/` word describes the noun before it, so in a sentence with a verb it can't come before every noun: `gonumul` can't start `zodozel vowurol.`" },
        { anchor: "clause.md#role-letters", quote: "That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-` word with no host right before it ([extra nouns](#extra-nouns))." },
      ],
      accept: [{ text: "glonumul zodozel vowurol.", teach: true }, "gonumul zodozel."],
      reject: ["gonumul zodozel vowurol.", "yel gonumul zodozel vowurol.", "thomam gonumul zodozel vowurol."],
    },
    // A `gl-` word with no noun after it. Raised after the parse fails (`diagnoseParseError`, enforce.ts): from where it
    // stopped, forward past hosted `bl-`, amounts, joins, `/w/` and plain `/ɡ/` to a head in `LEAN_HEADS`. The parsed
    // tree's check `enforceGlLeans` is gone: a `gl-` word reaches a tree only where the grammar takes it.
    {
      id: "glNoNoun",
      shape: "predicate",
      rejection: "glNoNoun",
      predicate: "diagnoseParseError",
      slots: [{ letters: ["g"] }],
      status: "open",
      note: "A `gl-` adjective with no noun after it: it describes the next noun, and there is none.",
      advice: "An adjective on the noun before it is a plain `/ɡ/` word (`zodozel gonumul`).",
      message: "a gl- adjective describes the next noun, so a noun must follow it (`globulol zodozel`); with no noun after it, use a plain /ɡ/ word",
      cite: [
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "A noun must come after a `gl-` word." },
        { anchor: "left-bound-adjectives.md#left-bound-adjectives", quote: "With no noun after it, write a plain `/ɡ/` adjective after the noun instead (`zodozel gonumul`)." },
      ],
      accept: ["glonumul yodozel.", "glorel blazozon zagayul gorel blebayol", { text: "glonumul zodozel vowurol.", teach: true }],
      reject: ["zazozon globulol.", "zazozon dedavol globulol vayebel.", "zodozel glonumul."],
    },

    // ---- adjectives on a host's `bl-` noun (longer-chains.md): package-rules.ts `gPackageRule`, modifier-rules.ts
    // `trailingAdjRun` ----
    {
      id: "sentence.gPackage.gPackage",
      shape: "placement",
      summary: "adjective on the landmark after a /ɡ/ host",
      taughtAt: "longer-chains.md#complex-chaining",
      at: ["hosted"],
      slots: [{ letters: ["g"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { letters: ["g"] }, min: 1, max: 1 },
          { name: "landmark", slot: { letters: ["b"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { letters: ["g"] }, min: 1 },
        ],
      },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes" },
        { anchor: "longer-chains.md#complex-chaining", quote: "A plain adjective after the pair describes the extra noun, the one on `bl-`." },
        { anchor: "longer-chains.md#complex-chaining", quote: "In this phrase the second `gorel` is about Azozon, and the guard has only the first one:" },
      ],
      noTeaching: {
        "clause.md#adjectives-ɡ": "clause.md cites only the general /ɡ/ placement; an adjective on the bl- noun after a /ɡ/ host needs a hosted bl- word, taught at longer-chains.md#complex-chaining, so no example at clause.md#adjectives-ɡ can show it.",
      },
      accept: [{ text: "zagayul gorel blazozon guzemel", teach: true }, { text: "zagayul gorel blazozon gorel blebayol", teach: true }],
      reject: [],
      differ: [["zagayul gorel blazozon guzemel", "zagayul guzemel gorel blazozon"]],
    },
    {
      id: "sentence.hUnitRule.gPackage",
      shape: "placement",
      summary: "adjective on the landmark after an /h/ host",
      taughtAt: "longer-chains.md#complex-chaining",
      at: ["hosted"],
      slots: [{ letters: ["h", "th"] }],
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { letters: ["h", "th"] }, min: 1, max: 1 },
          { name: "landmark", slot: { letters: ["b"] }, min: 1, max: 1 },
          { name: "adjectives", slot: { letters: ["g"] }, min: 1 },
        ],
      },
      reads: { class: "detail:adjective", classKey: "slot:adj" },
      status: "allowed",
      cite: [
        { anchor: "clause.md#adjectives-ɡ", quote: "Mark it with `/ɡ/` and put it right after the noun it describes" },
        { anchor: "longer-chains.md#complex-chaining", quote: "The same holds after an `/h/` or `/th/` host: an adjective after its `/b/` describes that extra noun." },
      ],
      noTeaching: {
        "clause.md#adjectives-ɡ": "clause.md cites only the general /ɡ/ placement; an adjective on the bl- noun after an /h/ host needs a hosted bl- word, taught at longer-chains.md#complex-chaining, so no example at clause.md#adjectives-ɡ can show it.",
      },
      accept: [{ text: "zazozon vezuvel hewem blodozel gadamul.", teach: true }, { text: "zazozon vowurol thezem blozulul gelazem.", teach: true }],
      reject: [],
    },
  ],
  prose: {
    judged: ["left-bound-adjectives.md", "very-and-slightly.md", "longer-chains.md"],
    noise: [
      { anchor: "very-and-slightly.md#very-and-slightly", quote: "One fixed word in `/h/` grades the action itself, saying it happened only to some degree, not fully.", why: "the meaning of `haburom`; no form is ruled out" },
      { anchor: "very-and-slightly.md#grading-a-quality", quote: "With no degree word, the adjective says the quality holds and leaves how strongly unstated, as English *angry* does.", why: "what a bare adjective claims; no form is ruled out" },
      { anchor: "very-and-slightly.md#grading-a-quality", quote: "In *a dog about as big as a house*, which a later page teaches with likeness, the adjective names the scale and claims only the match: it doesn't say the dog is big.", why: "a likeness reading, taught on a later page; no form is ruled out" },
      { anchor: "very-and-slightly.md#grading-the-action", quote: "It takes `/h/`, the letter for adverbs, because it grades the verb itself: it says the action happened only to some degree, not fully.", why: "the meaning of `haburom`; no form is ruled out" },
      { anchor: "very-and-slightly.md#beginner-what-changes", quote: "The first pours the wine once more; the second only sort of pours it, a hedged pour.", why: "a practice answer's meaning; no form is ruled out" },
      { anchor: "longer-chains.md#complex-chaining", quote: "The `bl-` noun after a hook is a landmark (*in* / *at* / *for* it), and the hook has no role letter, so it is not one of the verb's `/h/` units.", why: "a pointer to the hooks page; the landmark rule is `hookPlainLandmark` of `hooks.md#extra-noun` (`zazozon vowurol al blohahal.`)" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
