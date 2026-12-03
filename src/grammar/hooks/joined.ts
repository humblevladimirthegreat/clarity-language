// The rows of hook-compounds.md and hooked-joins.md (HK4): what the engines do today.
//
// None of these rows is run by the parser's dispatcher: the word rules and partners stay in enforce-word.ts and
// enforce-structure.ts, so no row here names a sited position or `scope: "clause"`. The word grammar (`HookPrefix`,
// `hookedJoin`, word.peggy) raises no rejection id for a spelling outside its shape: those reservations are `noWord`
// word rules. No slot field picks out the hook part or the join part inside one word; a slot's `seam` (`x`, `mx`, `rx`)
// and `vowels` say the hook part, and its `set` the part the rule reads (`run-state/…/hk4.md` § Fields).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/hooks/joined.ts",
  wordRules: [
    // ---- reservations (unassigned-reserved.md § Hook compounds, § Hook prefixes, § Hooked joins) ----
    {
      // D-50: a three-letter root + -l / -m + hook spells a five-letter root and its ending, so the parser reads that.
      id: "reserved.hookCompound.threeLetterRoot",
      feature: "a three-letter root + -l / -m + an extra-noun hook",
      status: "closed",
      decision: "D-50",
      site: "hook-compounds.md#hook-compounds",
      advice: "A three-letter root takes the free hook as its own word (`ul banal`).",
      noWord: true,
      accept: ["zazozon dezahol vowurolul."],
      reject: ["zazozon vanalul."],
    },
    {
      id: "reserved.hookPrefix.noHookVowels",
      feature: "a vowel pair that is no hook before x or mx",
      status: "open",
      note: "No hook to read.",
      site: "hook-compounds.md#hook-prefixes",
      noWord: true,
      accept: ["zazozon guoxuvuvul."],
      reject: ["zazozon geaxavuvul.", "zazozon gouxavuvul."],
    },
    {
      id: "reserved.hookPrefix.n",
      feature: "n between hook vowels and the seam",
      status: "open",
      note: "It would need a job of the hook's **-n** inside a word.",
      site: "hook-compounds.md#hook-prefixes",
      noWord: true,
      accept: ["zazozon gemxohahal."],
      reject: ["zazozon guenxavuvul."],
    },
    {
      id: "reserved.hookPrefix.r",
      feature: "r between hook vowels and the seam",
      status: "closed",
      decision: "design-decisions.md#hooked-joins",
      site: "hook-compounds.md#hook-prefixes",
      noWord: true,
      accept: ["zazozon gexohahal."],
      reject: ["zazozon gorxawahal."],
    },
    {
      id: "reserved.hookPrefix.lx",
      feature: "lx after hook vowels",
      status: "closed",
      decision: "D-57",
      site: "hook-compounds.md#hook-prefixes",
      advice: "Plain `x` already spells the hook's `-l` reading (`guoxuvuvul`).",
      noWord: true,
      accept: ["zazozon guoxuvuvul."],
      reject: ["zazozon guelxavuvul."],
    },
    {
      id: "reserved.hookPrefix.nested",
      feature: "a hook prefix inside a larger word: a piece of an ordinary compound, a role-compound stem, or ability after its stem",
      status: "open",
      note: "Not guessable which piece the hook would cover.",
      site: "hook-compounds.md#hook-prefixes",
      advice: "A separate `/ɡ/` word says it.",
      noWord: true,
      accept: ["zazozon guoxuvuvul."],
      reject: ["zazozon gaxawahaxal."],
    },
    {
      id: "reserved.hookedJoin.nEnding",
      feature: "join -n or hook -n on a hooked join, and a stand-in coda after the join",
      status: "open",
      note: "A named bounded set, or a named hook inside a word, has no job yet.",
      site: "hooked-joins.md#hooked-joins",
      noWord: true,
      accept: ["zexual blohahal vezuvel."],
      reject: ["zoxuan blohahal vezuvel.", "zonxual blohahal vezuvel.", "zoxarl blohahal vezuvel."],
    },
    {
      id: "reserved.hookedJoin.lx",
      feature: "l before the seam of a hooked join",
      status: "closed",
      decision: "D-57",
      site: "hooked-joins.md#hooked-joins",
      advice: "Plain `x` already spells the hook's `-l` reading (`zoxual`).",
      noWord: true,
      accept: ["zexual blohahal vezuvel."],
      reject: ["zolxual blohahal vezuvel."],
    },
    {
      // The hand entry that no row held: the parser gives no word, with no rejection id.
      id: "reserved.hookedJoin.roleCompoundStem",
      feature: "a role-compound stem before x + a join",
      status: "closed",
      decision: "design-decisions.md#hooked-joins",
      site: "hooked-joins.md#hooked-joins",
      advice: "A role compound after a join is a SHARED `/ɡ/` word (`zual gwuzeduyol`).",
      noWord: true,
      accept: ["zexual blohahal vezuvel."],
      reject: ["zwazuduyexual zalazun vezuvel."],
    },
  ],
  constructions: [
    // ---- hook compounds (hook-compounds.md#hook-compounds) ----
    // The parser reads a hook compound from the lexicon (`readHookCompound`, hook-compounds.ts): a published
    // five-letter root, its -l / -m, then a hook. No field says *five letters* or *published*.
    {
      id: "word.family.hookCompound",
      shape: "word",
      placement: {
        scope: "word",
        positions: [
          { name: "ROOT", root: true, min: 1, max: 1 },
          { name: "ending", spell: ["l", "m"], min: 1, max: 1 },
          { name: "HOOK", slot: { set: "parser.HOOK_EXTRA_NOUN" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "label", classKey: "wordFamily:hookCompound" },
      status: "allowed",
      cite: { anchor: "hook-compounds.md#hook-compounds", quote: "The left word is always a five-letter root from the dictionary." },
      accept: ["zazozon dezahol vowurolul.", "zazozon dezahol vowurolum.", "zazozon vowurolul."],
      reject: [],
    },
    // ---- hook prefixes (hook-compounds.md#hook-prefixes) ----
    {
      id: "word.xFamily.hookPrefix",
      shape: "word",
      placement: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["g", "z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "reach", spell: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"], min: 0, max: 1 },
          { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      reads: { class: "label", classKey: "xFamily:hookPrefix" },
      status: "allowed",
      cite: [
        { anchor: "hook-compounds.md#hook-prefixes", quote: "The stem is the hook's landmark, and the word names something that stands in that relation to it." },
        { anchor: "hook-compounds.md#hook-prefixes", quote: "Plain `x` spells the hook's `-l` reading." },
      ],
      accept: [
        "zazozon guoxuvuvul.",
        "zazozon gexohahal.",
        "zazozon gemxohahal.",
        "zuoxuvuvul vowurol.",
        "zazozon vowurol hoexohahal.",
        "zuoxuvuvul vowurol. zuoxuvuvur vezuvel.",
      ],
      reject: [],
      differ: [["zazozon gexohahal.", "zazozon gemxohahal."]],
    },
    {
      // A hook prefix on /v/ /w/ /th/ /x/ /y/ (unassigned-reserved.md § Hook prefixes): the letters come from
      // `word-slots.csv` (the `hook prefix` row), which no parser set holds.
      id: "hookPrefixSlot",
      shape: "word",
      rejection: "hookPrefixSlot",
      slots: [{ letters: ["g", "z", "d", "b", "h"] }],
      status: "open",
      note: "No reading yet. A hook prefix names a stance toward its stem, and on `/v/` the verb would have to say which act carries that stance (opposing, campaigning, refusing), which the hook does not tell; the others have no guess yet (a degree of opposition? a stance word for *as an opponent*? a topic or call by stance?).",
      cite: { anchor: "hook-compounds.md#hook-prefixes", quote: "The role letter gives the word's role, as on any content word:" },
      accept: ["zazozon guoxuvuvul.", "zuoxuvuvul vowurol.", "zazozon vowurol hoexohahal."],
      reject: ["zazozon vuoxuvuvul.", "zazozon wuoxuvuvul.", "zazozon thuoxuvuvul.", "zazozon xuoxuvuvul.", "yuoxuvuvul."],
    },
    // ---- hooked joins (hooked-joins.md) ----
    {
      id: "word.hookedJoin",
      shape: "word",
      placement: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "hookEnd", spell: ["m", "r"], min: 0, max: 1 },
          { name: "seam", spell: ["x"], min: 1, max: 1 },
          { name: "JOIN", slot: { set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
          { name: "ending", spell: ["l", "m", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      status: "allowed",
      cite: { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." },
      accept: ["zexual blohahal vezuvel.", "zemxual blohahal vezuvel.", "zuoxual bluwen vezuvel.", "zaxual bluzahal vezuvel el bohahal."],
      reject: [],
      differ: [["zexual blohahal vezuvel.", "zemxual blohahal vezuvel."]],
    },
    {
      // The landmark: the `bl-` word right after the hooked join (np-rules.ts, `joinLandmark`). No slot field picks out
      // a hosted `bl-` word (`notBl` is its negation only).
      id: "sentence.npJoinClose.joinLandmark",
      shape: "partner",
      slots: [{ letters: ["z", "d", "b", "h"], seam: "x" }, { letters: ["z", "d", "b", "h"], seam: "mx" }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      reads: { class: "detail:bound", classKey: "word:hookedJoin" },
      status: "allowed",
      cite: { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." },
      accept: ["zexual blohahal vezuvel.", "zemxual blohahal vezuvel.", "zuoxual bluwen vezuvel."],
      reject: [],
    },
    {
      // A hooked join on /ɡ/ /v/ /w/ /th/ /x/ /y/ or as a hosted `bl-` word (word-slots.csv, the `hooked join` row).
      id: "hookedJoinSlot",
      shape: "word",
      rejection: "hookedJoinSlot",
      slots: [{ letters: ["z", "d", "b", "h"], notBl: true }],
      status: "open",
      note: "An adjective, act, stance, clause, or call has no set a landmark could bound.",
      cite: { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." },
      accept: ["zexual blohahal vezuvel."],
      reject: ["zazozon gexual vezuvel.", "zazozon blexual vezuvel.", "zazozon vexual."],
    },
    {
      // On -l / -m the hooked join needs its landmark right after it (enforceHookedJoinLandmark: word, join and
      // hUnit sites, anywhere a hooked join stands).
      id: "hookedJoinLandmark",
      shape: "partner",
      rejection: "hookedJoinLandmark",
      slots: [{ letters: ["z", "d", "b", "h"], seam: "x" }, { letters: ["z", "d", "b", "h"], seam: "mx" }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      status: "allowed",
      cite: { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "A hooked join with `r` needs a landmark that has already been named, and every other hooked join needs its `bl-` word." },
      accept: ["zexual blohahal vezuvel.", "zemxual blohahal vezuvel."],
      reject: ["zexual vezuvel.", "zemxual vezuvel."],
    },
    // ---- point back (hooked-joins.md#hooked-joins-point-back) ----
    {
      // `r` before the seam only on a hook whose free -r points back (parser.POINT_BACK_HOOKS).
      id: "hookedJoinPointBack",
      shape: "word",
      rejection: "hookedJoinPointBack",
      slots: [{ seam: "rx", vowels: ["a", "ao", "e", "u", "ue", "o", "ae"] }],
      status: "open",
      note: "Those hooks' **-r** is a range.",
      cite: { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "The hooks that point back on their own are the ones that take `r` here." },
      accept: ["zazozon vehohel el bohahal. zerxual vezuvel."],
      reject: ["zoerxual vezuvel."],
    },
    {
      id: "hookedJoinPointBackLandmark",
      shape: "partner",
      rejection: "hookedJoinPointBackLandmark",
      slots: [{ seam: "rx" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: {} },
      status: "allowed",
      cite: { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "To do the same, write `r` before the seam and leave out the `bl-` word." },
      accept: ["zazozon vehohel el bohahal. zerxual vezuvel."],
      reject: ["zerxual blohahal vezuvel."],
    },
    {
      // A binding rule (enforce-binding.ts, bind kind `landmark`): the landmark in play is the latest one named; on
      // /h/ a time one. No field holds *in play*.
      id: "hookedJoinUnbound",
      shape: "reach",
      rejection: "hookedJoinUnbound",
      reach: "antecedent",
      slots: [{ seam: "rx" }],
      status: "allowed",
      cite: { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "A hooked join with `r` needs a landmark that has already been named, and every other hooked join needs its `bl-` word." },
      accept: ["zazozon vehohel el bohahal. zerxual vezuvel.", "zazozon vowurol halam blozulul. zawan vebal hurxal."],
      reject: ["zerxual vezuvel."],
    },
    {
      id: "resolve.landmark.bound",
      shape: "reach",
      reach: "antecedent",
      slots: [{ seam: "rx" }],
      reads: { class: "link", classKey: "anaphor:landmark" },
      status: "allowed",
      cite: { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "When more than one has been named, the latest one counts:" },
      accept: ["zazozon vehohel el bohahal. zerxual vezuvel."],
      reject: [],
    },
    // ---- a time (hooked-joins.md#hooked-joins-time) ----
    {
      // The join part on /h/ is a bare restrictor (parser.TIME_JOINS: series + ending). `set` names the join part.
      id: "hookedJoinRestrictor",
      shape: "word",
      rejection: "hookedJoinRestrictor",
      slots: [{ letters: ["h"], set: "parser.TIME_JOINS" }],
      status: "open",
      note: "Another join bounded by a time has no reading yet.",
      cite: { anchor: "hooked-joins.md#hooked-joins-time", quote: "On `/h/`, the join part of a hooked join is a bare" },
      accept: ["zawan vebal huxam blozulul.", "zawan vebal huxal blarl zayan vavobol al bohahal."],
      reject: ["zawan vebal huxoel blozulul.", "zawan vebal huxel blozulul."],
    },
    {
      // The hook part on /h/ has a time reading (parser.TIME_HOOKS: the hook with its ending). `set` names the hook part.
      id: "hookedJoinTime",
      shape: "word",
      rejection: "hookedJoinTime",
      slots: [{ letters: ["h"], set: "parser.TIME_HOOKS" }],
      status: "open",
      note: "*Away from*, *by way of*, or *over* a time has no reading a reader could guess.",
      cite: { anchor: "hooked-joins.md#hooked-joins-time", quote: "A time landmark bounds which times it covers, so the restrictor still says how often, and the hook says over which stretch." },
      accept: ["zawan vebal huxam blozulul.", "zazozon vowurol halam blozulul. zawan vebal hurxal."],
      reject: ["zawan vebal hoxal blozulul.", "zawan vebal humxal blozulul.", "zawan vebal huemxal blozulul."],
    },
    // ---- a clause (hooked-joins.md#hooked-joins-clause) ----
    {
      // Two sites today (enforce-structure.ts: the landmark is a stand-in and the join is not /h/; enforceLocks: a `bl-`
      // stand-in after a hooked join that took no host): one row.
      id: "hookedJoinClause",
      shape: "partner",
      rejection: "hookedJoinClause",
      slots: [{ letters: ["z", "d", "b"], seam: "x" }, { letters: ["z", "d", "b"], seam: "mx" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { kind: "standIn" } },
      status: "open",
      note: "No reading for a set bounded by a clause yet.",
      cite: { anchor: "hooked-joins.md#hooked-joins-clause", quote: "put the stand-in `blarl` after an `/h/` hooked join" },
      accept: ["zawan vebal huxal blarl zayan vavobol al bohahal."],
      reject: ["zexual blarl zazozon vowurol.", "zoxual blarl zazozon vowurol."],
    },
  ],
} satisfies GrammarFile;
