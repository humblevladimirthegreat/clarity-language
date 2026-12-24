// The rows of list-verbs.md (JN6): what the engines do today.
//
// Two groups. The token row is the list verb word: a `/v/` word from the `list_verb` overlay rows (classify.ts reads
// the overlay's kind as the reading `listVerb`; `token.listVerb` → `lexReading:listVerb`, classes.ts TOKEN_TABLE). The
// set row over `overlay.listVerb` gives one row per sense form (`overlay.includes.verb`, as the parser names them), each with
// the overlay class key `overlay:list_verb:verb`. No row holds the object: the parser takes a list verb with no `/d/`
// phrase (`zazozon van.`), and no rule reads one.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/list-verbs.ts",
  constructions: [
    // ---- the list verb word ----
    {
      id: "token.listVerb",
      shape: "word",
      summary: "list verb",
      slots: [{ roles: ["verb"], endings: ["named"], set: "overlay.listVerb" }],
      reads: {
        class: "structure",
        classKey: "lexReading:listVerb",
        classNote: "A verb whose act is a join move (*includes*, *chooses*): fills `claim.verb`, a `thing` term whose `values.gloss` is the move's gloss (`includes`, `picks`) and which is not `named`, since on these verbs `-n` does not mark a name; its `/d/` is the list",
        named: false,
      },
      prefer: { realize: "verbWord" },
      status: "allowed",
      cite: [
        { anchor: "list-verbs.md#list-verbs", quote: "Ageben makes each of these moves a verb: first letter `v`, the join vowel for that move, and the ending `-n`" },
        { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r` resume." },
        { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, and that vowel with `-r` is a join word, so `var` is *does something*, not *adds it too*." },
        { anchor: "list-verbs.md#list-verbs", quote: "`-x` on the verb itself is [collective](collectives.md#verbs-v): one shared act." },
      ],
      agentText: [
        { anchor: "list-verbs.md#list-verbs", says: "list verb = `v`{data-form=form.roleLetter.verb} + join vowel + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: the act a join does to a list, done to its object = one `/d/` phrase, one thing or a group closed with a phrase join (`zazozon daledel van.`; `zazozon dalazun dahelan dal voen.`).", name: "list-verb-join" },
        { anchor: "list-verbs.md#list-verbs", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = one fixed unit of the join (joins#join-endings), here a verb that performs the move, no name.", name: "one-fixed-unit" },
        { anchor: "list-verbs.md#list-verbs", says: "Associative group → noun `-x`{data-form=form.pluralMark.plural} on the object (`zazozon dalazunx van`); `-x`{data-form=form.pluralMark.plural} on the verb = collective.", name: "associative-group-noun" },
        { anchor: "list-verbs.md#list-verbs", says: "Ordinary content verbs with no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume: the stem is only the join vowel, and that vowel + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` = *does something*); refer back by saying the verb again in full (`zazozon daledel van. zalazun daleder van.` = Alazun adds it too).", name: "ordinary-content-verbs" },
      ],
      accept: [
        { text: "zazozon daledel van.", teach: true },
        { text: "zazozon dalazun dahelan dal voen.", teach: true },
        { text: "zazozon dalazunx van.", teach: true },
        "zazozon daledel vanx.",
        { text: "zazozon daledel van. zalazun daleder van.", teach: true },
      ],
      reject: ["zazozon daledel vin."],
      differ: [
        ["zazozon daledel van. zalazun daleder van.", "zazozon daledel van. zalazun daleder var."],
        ["zazozon daledel vanx.", "zazozon daledel van."],
      ],
    },

    // ---- the inventory: one row per sense form (`lexicon-overlays.csv`, kind `list_verb`) ----
    {
      id: "overlay.listVerb.verb",
      shape: "word",
      slots: [{ roles: ["verb"], set: "overlay.listVerb" }],
      eachMember: true,
      memberId: "overlay.{member}.verb",
      reads: { class: "structure", classKey: "overlay:list_verb:verb", classNote: "as `lexReading:listVerb`" },
      status: "allowed",
      cite: [
        { anchor: "list-verbs.md#list-verbs", quote: "The four single vowels are the four join vowels, and the cues below read each as a move" },
        { anchor: "list-verbs.md#list-verbs", quote: "After `ven` the peanuts are the only pick." },
        { anchor: "list-verbs.md#list-verbs", quote: "These ten are ten different acts, so there is no fallback among them: pick by what was done." },
      ],
      agentText: [
        { anchor: "list-verbs.md#list-verbs", says: "Ten verbs: `van` includes, `ven` chooses as the one choice, `vaen` picks (more may follow), `vun` refuses, `vuan` excludes, `vuen` bars, `von` prioritizes, `vaon` starts with, `voen` ties, `vuon` deprioritizes.", name: "ten-verbs-includes" },
        { anchor: "list-verbs.md#list-verbs", says: "Contrasts: `zazozon dumudel vun.` / `zazozon dumudel vuan.`; `zazozon duwedal ven.` / `zazozon duwedal vaen.`; `zazozon durewem von.` (first by importance) / `zazozon durewem vaon.` (first in order).", name: "contrasts-first-by" },
        { anchor: "list-verbs.md#list-verbs", says: "Ten different acts, so no fallback among them when unsure: pick by what was done.", name: "ten-different-acts" },
      ],
      accept: ["zazozon duwedal v{member}.", { text: "zazozon daledel van.", teach: true }],
      reject: [],
      // each member against every other
      differ: [["zazozon duwedal v{member}.", "zazozon duwedal v{other}."]],
    },
  ],
  memberEnglish: [
    { set: "overlay.listVerb", member: "includes", form: "van", english: "includes / adds" },
    { set: "overlay.listVerb", member: "chooses", form: "ven", english: "chooses (as the one choice)" },
    { set: "overlay.listVerb", member: "picks", form: "vaen", english: "picks (more picks may follow)" },
    { set: "overlay.listVerb", member: "denies", form: "vun", english: "denies / refuses" },
    { set: "overlay.listVerb", member: "excludes", form: "vuan", english: "excludes" },
    { set: "overlay.listVerb", member: "bars", form: "vuen", english: "bars (anything but)" },
    { set: "overlay.listVerb", member: "prioritizes", form: "von", english: "prioritizes" },
    { set: "overlay.listVerb", member: "startsWith", form: "vaon", english: "starts with" },
    { set: "overlay.listVerb", member: "equates", form: "voen", english: "equates / ties" },
    { set: "overlay.listVerb", member: "deprioritizes", form: "vuon", english: "deprioritizes" },
  ],
  prose: {
    judged: ["list-verbs.md"],
    noise: [
      { anchor: "list-verbs.md#list-verbs", quote: "With one of these verbs you name the act itself instead of only joining a list.", why: "a reading claim, set against the join word; no form is ruled out" },
      {
        anchor: "list-verbs.md#list-verbs",
        quote: "Not every list verb has a clause sequence to match: prioritizing (`von`) has none, and of the two-vowel forms only `xaen` and `xuon` have one.",
        why: "restates the sequence series of clause-sequence.md (`sequenceSeries`, clauses.ts); no list verb form is ruled out",
      },
      { anchor: "list-verbs.md#intermediate-pick-one", quote: "**`van`** only adds it to the set.", why: "a drill answer's reading of one verb; no form is ruled out" },
    ],
    pending: [],
  },
  summaries: {
    texts: [
      { anchor: "list-verbs.md#list-verbs", says: "Shape: one vowel `a`{data-form=parser.JOIN_SERIES.and} add, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} choice, `u`{data-form=parser.JOIN_SERIES.not} undo, `o`{data-form=parser.JOIN_SERIES.rankMore} rank; `ua`{data-form=parser.JOIN_SERIES.everythingBut} / `ue`{data-form=parser.JOIN_SERIES.anythingBut} / `uo`{data-form=parser.JOIN_SERIES.rankLess} = undo + the second move; then `ae`{data-form=parser.JOIN_SERIES.andOr}, `ao`{data-form=parser.JOIN_SERIES.inOrder}, `oe`{data-form=parser.JOIN_SERIES.equalRank}.", kind: "noise", about: "cue", why: "A memory cue reading each vowel as a move; it states no rule.", home: "cue parser.JOIN_SERIES.and+parser.JOIN_SERIES.orExactlyOne+parser.JOIN_SERIES.not+parser.JOIN_SERIES.rankMore+parser.JOIN_SERIES.everythingBut+parser.JOIN_SERIES.anythingBut+parser.JOIN_SERIES.rankLess+parser.JOIN_SERIES.andOr+parser.JOIN_SERIES.inOrder+parser.JOIN_SERIES.equalRank" },
    ],
    order: [
      { anchor: "list-verbs.md#list-verbs", order: ["token.listVerb#list-verb-join", "token.listVerb#one-fixed-unit", "token.listVerb#associative-group-noun", "overlay.listVerb.verb#ten-verbs-includes", "noise", "overlay.listVerb.verb#contrasts-first-by", "sentence.clause.midJoin (src/grammar/joins/clauses.ts)", "sequenceSeries (src/grammar/joins/clauses.ts)", "choiceJoinOpens (src/grammar/dependents/linkers.ts)", "overlay.listVerb.verb#ten-different-acts", "token.listVerb#ordinary-content-verbs"] },
    ],
  },
} satisfies GrammarFile;
