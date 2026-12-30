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
        { anchor: "list-verbs.md#list-verbs", quote: "Ageben makes each of these moves a verb: first letter `v`, the join vowel for that move, and the ending `-n` (`van`, `ven`, …)." },
        { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r` resume." },
        { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, so `-r` can't point back to it: one vowel with `-r` is a join word (`var` is *does something*, not *adds it too*), and two vowels [take no `-r`](/joins#unspecified-member-r-phrase)." },
        { anchor: "list-verbs.md#list-verbs", quote: "`-x` on the verb itself is [collective](collectives.md#verbs-v): one shared act." },
      ],
      agentText: [
        { anchor: "list-verbs.md#list-verbs", says: "list verb = `v`{data-form=form.roleLetter.verb} + join vowel + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: the act a join does to a list, done to its object = one `/d/` phrase, one thing or a group closed with a phrase join (`zazozon daledel van.`; `zazozon dalazun dahelan dal voen.`).", name: "list-verb-join" },
        { anchor: "list-verbs.md#list-verbs", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = one fixed unit of the join (joins#join-endings), here a verb that performs the move, no name.", name: "one-fixed-unit" },
        { anchor: "list-verbs.md#list-verbs", says: "Associative group → noun `-x`{data-form=form.pluralMark.plural} on the object (`zazozon dalazunx van`); `-x`{data-form=form.pluralMark.plural} on the verb = collective.", name: "associative-group-noun" },
        { anchor: "list-verbs.md#list-verbs", says: "Ordinary content verbs with no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume: the stem is only the join vowel; one vowel + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` = *does something*), and two take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; refer back by saying the verb again in full (`zazozon daledel van. zalazun daleder van.` = Alazun adds it too).", name: "ordinary-content-verbs" },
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
        { anchor: "list-verbs.md#list-verbs", quote: "The four single vowels are the four join vowels, and the cues below read each as a move: `a` add, `e` choice, `u` undo, `o` rank." },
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
      { anchor: "list-verbs.md#intermediate-pick-one", quote: "**`von`** ranks it first; **`van`** only adds it to the set.", why: "a drill answer's reading of one verb; no form is ruled out" },
    ],
    pending: [],
  },
  claimedPages: ["list-verbs.md"],
  claims: [
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, works: "zazozon ….", fill: [{ group: "listVerb" }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, works: "yol duwedal ….", fill: [{ group: "listVerb" }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, works: "yel zazozon duwedal ….", fill: [{ group: "listVerb" }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, works: "zazozon duwedal … vul.", fill: [{ group: "listVerb" }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, works: "zazozon duwedal … vayebel val.", fill: [{ group: "listVerb" }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, works: "zazozon hanurul duwedal ….", fill: [{ group: "listVerb" }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, given: "zazozon duwedal …. zalazun duwedar vayeber.", follows: "zalazun duwedal ….", fill: [{ roles: ["verb"], family: ["content"], root: "ayebe", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, given: "zazozon duwedal van. zalazun duwedar ….", notFollows: "zalazun duwedal van.", answer: "unknown", yesFrom: "zalazun duwedal van.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["verb"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, works: "zazozon duwedal van. zalazun duwedar ….", fill: [{ group: "joinWord", as: "verb", only: [{ said: "`-r` resume", endings: ["resume"] }] }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, refused: "zazozon duwedal v….", by: "stackedJoinResume", fill: [{ group: "stackedHook", only: [{ said: "`-r` resume", endings: ["resume"] }] }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "List verbs are ordinary content verbs, with one difference: they have no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume." }, untestable: "That `ver`, `vur` and `vor` don't say the list verb over again either: the solver doesn't yet read these three after an object that points back, so the claims try only `var`." },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can't point back to it: one vowel with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` is *does something*, not *adds it too*), and two vowels [take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/joins#unspecified-member-r-phrase)." }, works: "zazozon duwedal v….", fill: [{ group: "hook", only: [{ said: "only its join vowel", endings: ["named"] }] }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can't point back to it: one vowel with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` is *does something*, not *adds it too*), and two vowels [take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/joins#unspecified-member-r-phrase)." }, works: "zazozon vowurol veruvol ….", fill: [{ group: "joinWord", as: "verb", only: [{ said: "one vowel with `-r`", endings: ["resume"] }] }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can't point back to it: one vowel with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` is *does something*, not *adds it too*), and two vowels [take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/joins#unspecified-member-r-phrase)." }, given: "zazozon ….", follows: "zazozon var.", fill: [{ group: "verb" }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can't point back to it: one vowel with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` is *does something*, not *adds it too*), and two vowels [take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/joins#unspecified-member-r-phrase)." }, given: "zazozon duwedal van. zalazun duwedar ….", notFollows: "zalazun duwedal van.", answer: "unknown", yesFrom: "zalazun duwedal van.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["verb"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can't point back to it: one vowel with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` is *does something*, not *adds it too*), and two vowels [take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/joins#unspecified-member-r-phrase)." }, refused: "zazozon duwedal v….", by: "stackedJoinResume", fill: [{ group: "stackedHook", only: [{ said: "two vowels", endings: ["resume"] }] }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can't point back to it: one vowel with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` is *does something*, not *adds it too*), and two vowels [take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/joins#unspecified-member-r-phrase)." }, untestable: "That the bare vowel is why `-r` can't point back: it is the reason for a rule, and the claims try the vowel and the rule." },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "A list verb's stem is only its join vowel, so `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} can't point back to it: one vowel with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a join word (`var` is *does something*, not *adds it too*), and two vowels [take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/joins#unspecified-member-r-phrase)." }, untestable: "That `ver`, `vur` and `vor` don't say the list verb over again either: the solver doesn't yet read these three after an object that points back, so the claims try only `var`." },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "The four single vowels are the four join vowels, and the cues below read each as a move: `a`{data-form=parser.JOIN_SERIES.and} add, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} choice, `u`{data-form=parser.JOIN_SERIES.not} undo, `o`{data-form=parser.JOIN_SERIES.rankMore} rank." }, works: "zazozon duwedal ….", fill: [{ group: "listVerb", only: [{ said: "The four single vowels", set: "overlay.listVerb", roots: ["includes", "chooses", "denies", "prioritizes"] }] }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "The four single vowels are the four join vowels, and the cues below read each as a move: `a`{data-form=parser.JOIN_SERIES.and} add, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} choice, `u`{data-form=parser.JOIN_SERIES.not} undo, `o`{data-form=parser.JOIN_SERIES.rankMore} rank." }, works: "zazozon vowurol veruvol ….", fill: [{ group: "joinWord", as: "verb", only: [{ said: "the four join vowels", set: "parser.JOIN_SERIES", roots: ["and", "orExactlyOne", "not", "rankMore"] }] }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "The four single vowels are the four join vowels, and the cues below read each as a move: `a`{data-form=parser.JOIN_SERIES.and} add, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} choice, `u`{data-form=parser.JOIN_SERIES.not} undo, `o`{data-form=parser.JOIN_SERIES.rankMore} rank." }, untestable: "How each cue reads its vowel, as `a` for adding: a cue is a memory aid for what the verb does." },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "After `ven` the peanuts are the only pick." }, works: "zazozon duwedal ….", fill: [{ set: "overlay.listVerb", root: "chooses", plural: false }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "After `ven` the peanuts are the only pick." }, given: "zazozon … dogudal dal ven.", notFollows: "zazozon … ven.", answer: "unknown", yesFrom: "zazozon … ven.", fill: [{ roles: ["object"], root: "uweda", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "After `ven` the peanuts are the only pick." }, untestable: "That Azozon picks the peanuts, and nothing but the peanuts: the solver doesn't yet say what a list verb does to a list. After `zazozon duwedal ven.` it doesn't say yes to *Azozon picks the peanuts* in any other words, or no to *Azozon picks the coffee* (`zazozon dogudal vaen.`)." },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "Ageben makes each of these moves a verb: first letter `v`{data-form=form.roleLetter.verb}, the join vowel for that move, and the ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`van`, `ven`, …)." }, works: "zazozon duwedal ….", fill: [{ group: "listVerb" }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "Ageben makes each of these moves a verb: first letter `v`{data-form=form.roleLetter.verb}, the join vowel for that move, and the ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`van`, `ven`, …)." }, given: "zazozon duwedal ….", notFollows: "zazozon duwedal van.", answer: "unknown", yesFrom: "zazozon duwedal van.", fill: [{ set: "parser.JOIN_SERIES", root: "and", roles: ["verb"], endings: ["resume"], plural: false }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "Ageben makes each of these moves a verb: first letter `v`{data-form=form.roleLetter.verb}, the join vowel for that move, and the ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`van`, `ven`, …)." }, given: "zazozon duwedal ….", notFollows: "zazozon duwedal ven.", answer: "unknown", yesFrom: "zazozon duwedal ven.", fill: [{ set: "overlay.listVerb", root: "includes", plural: false }] },
    { cite: { anchor: "list-verbs.md#list-verbs", quote: "Ageben makes each of these moves a verb: first letter `v`{data-form=form.roleLetter.verb}, the join vowel for that move, and the ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`van`, `ven`, …)." }, untestable: "Which move each verb makes, as `van` includes and `ven` chooses: the solver tells the ten verbs apart, and can't yet say what one of them does to a list." },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "list-verbs.md#list-verbs", order: ["token.listVerb#list-verb-join", "token.listVerb#one-fixed-unit", "token.listVerb#associative-group-noun", "overlay.listVerb.verb#ten-verbs-includes", "overlay.listVerb.verb#contrasts-first-by", "sentence.clause.midJoin (src/grammar/joins/clauses.ts)", "sequenceSeries (src/grammar/joins/clauses.ts)", "choiceJoinOpens (src/grammar/dependents/linkers.ts)", "overlay.listVerb.verb#ten-different-acts", "token.listVerb#ordinary-content-verbs"] },
    ],
  },
} satisfies GrammarFile;
