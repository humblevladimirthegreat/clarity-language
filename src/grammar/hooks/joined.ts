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
      cite: [
        { anchor: "hook-compounds.md#hook-compounds", quote: "A three-letter root leaves you no choice: it takes the free hook, the hook written as its own word." },
        { anchor: "hook-compounds.md#hook-compounds", quote: "Three-letter roots never fuse, so a word that starts with one is never a hook compound." },
        { anchor: "hook-compounds.md#hook-compounds", quote: "`anal` *book* has a three-letter root, so *from a book* is always the two words, `ul blanal`." },
      ],
      agentText: [
        { anchor: "hook-compounds.md#hook-compounds", says: "Three-letter roots never fuse (*from a book* = `ul blanal`)." },
      ],
      advice: "A three-letter root takes the free hook as its own word (`ul blanal`).",
      // The letters also spell a five-letter root and its ending (`vanalul` is v + analu + l), so the shape is laid
      // only over a word that misses the lexicon.
      wordShape: {
        parts: [
          { optional: { name: "PoS", set: "form.roleLetter" } },
          { name: "V", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] },
          { name: "onset", set: "form.letter", notJobs: ["openVowel", "frontVowel", "backVowel", "closeVowel", "dentalFricative", "postalveolarFricative"] },
          { name: "V", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract"] },
          { name: "HOOK", set: "parser.EXTRA_NOUN_HOOKS" },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      wordShapeMiss: true,
      noWord: true,
      accept: [{ text: "zazozon dezahol vowurolul.", teach: true }],
      reject: ["zazozon vanalul.", "analul."],
    },
    {
      // The row above on a stacked hook: seven letters or more spell no other word, so the word grammar gives no parse and
      // the shape is laid over a word error, which never sees a `wordShapeMiss` row.
      id: "reserved.hookCompound.threeLetterRootStackedHook",
      feature: "a three-letter root + -l / -m + a stacked extra-noun hook",
      status: "closed",
      decision: "D-50",
      site: "hook-compounds.md#hook-compounds",
      cite: [
        { anchor: "hook-compounds.md#hook-compounds", quote: "A three-letter root leaves you no choice: it takes the free hook, the hook written as its own word." },
        { anchor: "hook-compounds.md#hook-compounds", quote: "Three-letter roots never fuse, so a word that starts with one is never a hook compound." },
        { anchor: "hook-compounds.md#hook-compounds", quote: "`anal` *book* has a three-letter root, so *from a book* is always the two words, `ul blanal`." },
      ],
      advice: "A three-letter root takes the free hook as its own word (`ul blanal`).",
      wordShape: {
        parts: [
          { optional: { name: "PoS", set: "form.roleLetter" } },
          { name: "V", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] },
          { name: "onset", set: "form.letter", notJobs: ["openVowel", "frontVowel", "backVowel", "closeVowel", "dentalFricative", "postalveolarFricative"] },
          { name: "V", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract"] },
          { name: "HOOK", set: "parser.EXTRA_NOUN_HOOKS", jobs: ["on", "over", "using", "by", "toward", "inTheDirectionOf", "outOf", "outFromAmong", "through", "byWayOf", "against", "contraryTo"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      noWord: true,
      accept: [],
      reject: ["zazozon vabamuel.", "zazozon vabaluel."],
    },
    {
      id: "reserved.hookPrefix.noHookVowels",
      feature: "a vowel pair that is no hook before x or mx",
      status: "open",
      note: "No hook to read.",
      site: "hook-compounds.md#hook-prefixes",
      // word.xFamily.hookPrefix with a vowel pair that HookPrefixVowels does not hold.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adjective", "adverb"] },
          { name: "VOWELS", glyph: ["aa", "au", "ea", "ee", "eo", "eu", "oa", "oo", "ou", "uu"] },
          { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] },
          { name: "ROOT", root: true },
          { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 },
          { optional: { name: "reach", glyph: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"] } },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      noWord: true,
      accept: ["zazozon guoxuvuvul."],
      reject: ["zazozon geaxavuvul.", "zazozon gouxavuvul."],
    },
    {
      id: "reserved.hookPrefix.named",
      feature: "n between hook vowels and the seam",
      status: "open",
      note: "It would need a job of the hook's **-n** inside a word.",
      site: "hook-compounds.md#hook-prefixes",
      // word.xFamily.hookPrefix with n before the seam; a root after it, so not a hooked join.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adjective", "adverb"] },
          { name: "HOOK", set: "form.vowelSeries" },
          { name: "n", set: "form.letter", jobs: ["alveolarNasal"] },
          { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] },
          { name: "ROOT", root: true },
          { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 },
          { optional: { name: "reach", glyph: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"] } },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      noWord: true,
      accept: ["zazozon gemxohahal."],
      reject: ["zazozon guenxavuvul."],
    },
    {
      id: "reserved.hookPrefix.resume",
      feature: "r between hook vowels and the seam",
      status: "closed",
      decision: "design-decisions.md#hooked-joins",
      site: "hook-compounds.md#hook-prefixes",
      // word.xFamily.hookPrefix with r before the seam; a root after it, so not a hooked join (which keeps r).
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adjective", "adverb"] },
          { name: "HOOK", set: "form.vowelSeries" },
          { name: "r", set: "form.letter", jobs: ["approximant"] },
          { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] },
          { name: "ROOT", root: true },
          { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 },
          { optional: { name: "reach", glyph: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"] } },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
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
      // word.xFamily.hookPrefix with l before x; a root after it, so not a hooked join.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adjective", "adverb"] },
          { name: "HOOK", set: "form.vowelSeries" },
          { name: "l", set: "form.letter", jobs: ["lateral"] },
          { name: "seam", set: "form.wordMark", jobs: ["compoundSeam"] },
          { name: "ROOT", root: true },
          { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 },
          { optional: { name: "reach", glyph: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"] } },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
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
      // The three of the feature: a prefix after a compound's first root; a prefix as a role compound's stem (`w`,
      // reach, part letter); a prefix with ability (`x` + vowel) after its stem.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adjective", "adverb"] },
          { choice: [{ seq: [{ name: "ROOT", root: true }, { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 }, { name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "HOOK", set: "form.vowelSeries" }, { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] }, { name: "ROOT", root: true }, { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 }] }, { seq: [{ name: "w", set: "form.wordMark", jobs: ["roleMarker"] }, { name: "reach", set: "form.vowelSeries" }, { name: "part", set: "form.roleLetter", notJobs: ["verb"] }, { name: "HOOK", set: "form.vowelSeries" }, { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] }, { name: "ROOT", root: true }, { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 }] }, { seq: [{ name: "HOOK", set: "form.vowelSeries" }, { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] }, { name: "ROOT", root: true }, { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 }, { name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ability", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] }] }] },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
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
      cite: [{ anchor: "hooked-joins.md#hooked-joins-endings", quote: "so it takes every [join ending](/joins#standalone-phrase) with its usual reading, under any hook ending, except `-n`: neither the join nor the hook takes it" }],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins-endings", says: "the join part takes every join ending but `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} with its usual reading, under any hook ending, and the hook takes no `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} there either; the hook's ending sits before `x`{data-form=form.wordMark.compoundSeam} and the join's at the end of the word, chosen separately (`zemxuam bluwen` = everyone around here, as far as I know)." },
      ],
      // word.hookedJoin with -n on the join, n before the seam, or a stand-in coda (`rl`, `rm`, `rn`) after the join.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adverb"] },
          { name: "HOOK", set: "form.vowelSeries" },
          { choice: [{ seq: [{ optional: { name: "hookEnd", set: "form.letter", jobs: ["labialNasal", "approximant"] } }, { name: "seam", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "JOIN", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["named", "standInLocked", "standInOpen", "standInNamed"] }] }, { seq: [{ name: "n", set: "form.letter", jobs: ["alveolarNasal"] }, { name: "seam", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "JOIN", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] }] }] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      noWord: true,
      accept: ["zexual blohahal vezuvel."],
      reject: ["zoxuan blohahal vezuvel.", "zonxual blohahal vezuvel.", "zoxarl blohahal vezuvel."],
    },
    {
      id: "reserved.hookedJoin.lx", cite: [{ anchor: "hooked-joins.md#hooked-joins-hooks", quote: "To spell one, take the free hook, leave off its `-l`, and write what's left before the `x`: `el` *at* gives `zexual`." }], agentText: [{ anchor: "hooked-joins.md#hooked-joins-hooks", saidBy: "word.hookedJoin#spelling-free-hook" }],
      feature: "l before the seam of a hooked join",
      status: "closed",
      decision: "D-57",
      site: "hooked-joins.md#hooked-joins",
      advice: "Plain `x` already spells the hook's `-l` reading (`zoxual`).",
      // word.hookedJoin with l before the seam.
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adverb"] },
          { name: "HOOK", set: "form.vowelSeries" },
          { name: "l", set: "form.letter", jobs: ["lateral"] },
          { name: "seam", set: "form.wordMark", jobs: ["compoundSeam"] },
          { name: "JOIN", set: "parser.JOIN_SERIES" },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "resume"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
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
      // A role compound's stem (`w`, reach, part letter, roots), then x and a join. The join is a vowel pair: x and one
      // vowel after a role compound's stem is ability (`gwezuduyexal`).
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adverb"] },
          { name: "w", set: "form.wordMark", jobs: ["roleMarker"] },
          { name: "reach", set: "form.vowelSeries" },
          { name: "part", set: "form.roleLetter", notJobs: ["verb"] },
          { name: "ROOT", root: true },
          { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 },
          { name: "seam", set: "form.wordMark", jobs: ["compoundSeam"] },
          { name: "JOIN", set: "parser.JOIN_SERIES", notJobs: ["and", "rankMore", "not", "orExactlyOne"] },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "resume"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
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
      summary: "fused extra-noun hook compound",
      placement: {
        scope: "word",
        positions: [
          { name: "ROOT", root: true, min: 1, max: 1 },
          { name: "ending", endings: ["concrete", "abstract"], min: 1, max: 1 },
          { name: "HOOK", slot: { set: "parser.HOOK_EXTRA_NOUN" }, min: 1, max: 1 },
        ],
      },
      reads: { class: "label", classKey: "wordFamily:hookCompound" },
      // The realizer labels a listed hook compound's stem by the compound's own row, also under a hook prefix
      // (`guoxowurolul`, `g-against-x-leave`).
      prefer: { realize: "stemLabel" },
      status: "allowed",
      cite: [
        { anchor: "hook-compounds.md#hook-compounds", quote: "The left word is always a five-letter root from the dictionary." },
        { anchor: "hook-compounds.md#hook-compounds", quote: "Every hook in the extra-noun grid can fuse this way." },
        { anchor: "hook-compounds.md#hook-compounds", quote: "There's no `x` in the middle of the word." },
        { anchor: "hook-compounds.md#hook-compounds", quote: "The left word is the citation, with no role letter" },
        { anchor: "hook-compounds.md#hook-compounds", quote: "The left word keeps its own ending inside the fused verb, so you can always find the two pieces" },
        { anchor: "hook-compounds.md#hook-compounds", quote: "same-role *including* / *rather* / *instead* / *except* never fuse." },
        { anchor: "hook-compounds.md#hook-compounds", quote: "They are always separate hook words." },
        { anchor: "review-advanced.md#advanced-what-changes", quote: "With **`um`**, Azozon only recedes from it, moving away without leaving it behind." },
        { anchor: "hook-compounds.md#hook-prefixes", quote: "The stem doesn't have to be a single root. It may be an ordinary compound (`guoxohahaxowurol` *against walking in houses*) or a [hook compound](#hook-compounds) citation:" },
      ],
      agentText: [
        { anchor: "hook-compounds.md#hook-compounds", says: "hook compound = a five-letter dictionary citation (root + its own `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) with an extra-noun hook fused on the end, no mid-word `x`{data-form=form.wordMark.compoundSeam} → one verb: *walk* + `ul` → `owurolul` = leave.", name: "hook-compound-five" },
        { anchor: "hook-compounds.md#hook-compounds", says: "Every hook in the extra-noun grid fuses; the hook keeps its own ending (`owurolul` leave vs `owurolum` recede).", name: "every-hook-in" },
        { anchor: "hook-compounds.md#hook-compounds", says: "In a clause add a role letter (`vowurolul`); the extra participant is an ordinary object `/d/`, not `/b/` (after a verb `/b/` is still a recipient): `zazozon dezahol vowurolul.` = Azozon leaves a station; the two words still say *walks from a station* (`zazozon vowurol ul blezahol.`).", name: "in-clause-add" },
        { anchor: "hook-compounds.md#hook-compounds", says: "The fused word always splits as root (five letters) + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} + hook (`owuro` + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} + `ul`).", name: "fused-word-always" },
        { anchor: "hook-compounds.md#hook-compounds", says: "An abstract `/d/` keeps the hook's picture (`zazozon dabowum vowuroluel.` = gets through the crisis).", name: "abstract-keeps-hook" },
        { anchor: "hook-compounds.md#hook-compounds", says: "Same-role *including* / *rather* / *instead* / *except* never fuse.", name: "same-role-including" },
        { anchor: "hook-compounds.md#hook-prefixes", says: "Stem may be an ordinary compound (`guoxohahaxowurol`) or a hook-compound citation (`guoxowurolul`)." },
      ],
      accept: [
        { text: "zazozon dezahol vowurolul.", teach: true },
        { text: "zazozon dezahol vowurolum.", teach: true },
        "zazozon vowurolul.",
        { text: "zalazun guoxowurolul.", teach: true },
        { text: "zazozon dabowum vowuroluel.", teach: true },
      ],
      reject: [],
      choose: [
        { anchor: "hook-compounds.md#hook-compounds", name: "which-to-use", picks: [{ form: "two words", when: "the verb is still *walk* and the station is an extra" }, { form: "one fused word, the verb you look up (*leave*, not *walk from*)", when: "the place or thing is what the act is done to, so it is the object" }] },
      ],
    },
    // ---- hook prefixes (hook-compounds.md#hook-prefixes) ----
    {
      id: "word.xFamily.hookPrefix",
      shape: "word",
      summary: "hook prefix",
      reader: {
        prompt: "`HOOK-x-STEM` is a hook prefix, one word like English *anti-*, *pro-*, *in-*, *trans-*, *-ward*: something that stands in that hook's relation to the stem. On `g-` it is a property, on `z-` `d-` `b-` someone or something with it, on `h-` how the clause stands to the stem. `g-against-x-fight` = anti-fighting; `z-against-x-fight` = an opponent of fighting; `g-in-x-house` = indoor; `g-through-x-ocean` = transoceanic; `g-using-x-water` = water-powered; `h-toward-x-house` = toward the house. A hook's `-m` (`amid`, `near`, `contrary-to`, `over`, …) is a looser version of its relation and makes the stem the setting: `g-amid-x-catastrophe` = crisis-era; `g-contrary-to-x-memo` = off-policy. An abstract stem keeps the hook's picture: `in` a state, `on` a plan, `out-of` a condition (`g-out-of-x-debt` = debt-free).",
        says: [
          { anchor: "hook-compounds.md#hook-prefixes", says: "Free hook keeps the landmark as its own word, which a later word can point back to (`zeyel zar uol bloduvul vowurol.`); the prefix makes one word for a kind, with no landmark to point back to (`zuoxoduvul vowurol.`).", name: "free-hook-keeps" },
        ],
      },
      placement: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { roles: ["adjective", "subject", "object", "extraNoun", "adverb"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "reach", spell: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"], min: 0, max: 1 },
          { name: "ending", endings: ["concrete", "abstract", "named", "resume"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      reads: { class: "label", classKey: "xFamily:hookPrefix" },
      status: "allowed",
      cite: [
        { anchor: "hook-compounds.md#hook-prefixes", quote: "The stem is the hook's landmark, and the word names something that stands in that relation to it." },
        { anchor: "hook-compounds.md#hook-prefixes", quote: "Plain `x` spells the hook's `-l` reading." },
      ],
      agentText: [
        { anchor: "hook-compounds.md#hook-prefixes", says: "hook prefix = role letter + an extra-noun hook's vowels + `x`{data-form=form.wordMark.compoundSeam} + stem + ending → one word for something that stands in that relation to the stem (the hook's landmark): `guoxuvuvul` = anti-fighting, `gaoxowulal` = water-powered.", name: "hook-prefix-role" },
        { anchor: "hook-compounds.md#hook-prefixes", says: "Plain `x`{data-form=form.wordMark.compoundSeam} = the hook's `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} reading; `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} right before `x`{data-form=form.wordMark.compoundSeam} = its `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, a looser version of the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} relation (for a place, the zone; extra-noun-hooks) (`gexohahal` at the house vs `gemxohahal` near the house; `guomxawulol` = contrary to the wind).", name: "plain-hook-s" },
        { anchor: "hook-compounds.md#hook-prefixes", says: "Stem ending = the stem's own sense: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} concrete, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract (`gomxegayal` group-owned vs `gomxegayam` community-held).", name: "stem-ending-stem" },
        { anchor: "hook-compounds.md#hook-prefixes", saidBy: "word.family.hookCompound" },
        { anchor: "hook-compounds.md#hook-prefixes", says: "Label reach goes after the stem (`guoxuvuvuthul`); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes the whole word (`zuoxuvuvul vowurol. zuoxuvuvur vezuvel.`).", name: "label-reach-goes" },
      ],
      accept: [
        { text: "zazozon guoxuvuvul.", teach: true },
        { text: "zazozon gexohahal.", teach: true },
        { text: "zazozon gemxohahal.", teach: true },
        { text: "zuoxuvuvul vowurol.", teach: true },
        { text: "zazozon vowurol hoexohahal.", teach: true },
        { text: "zuoxuvuvul vowurol. zuoxuvuvur vezuvel.", teach: true },
        "zahaval gomxegayam.",
        "zazozon guoxohahaxowurol.",
        { text: "zalazun guoxuvuvuthul.", teach: true },
      ],
      reject: [],
      differ: [["zazozon gexohahal.", "zazozon gemxohahal."]],
      choose: [
        { anchor: "hook-compounds.md#hook-prefixes", name: "which-to-use", picks: [{ form: "the free hook", when: "the landmark needs anything of its own (a describing word, a number, a later word pointing back to it)" }, { form: "the prefix", when: "the bare stem says enough and the relation should be one word" }] },
      ],
    },
    {
      // A hook prefix on /v/ /w/ /th/ /x/ /y/ (unassigned-reserved.md § Hook prefixes): the parser reads the letters
      // from this row (`enforceWordRow`), since no parser set holds them.
      id: "hookPrefixSlot",
      shape: "word",
      rejection: "hookPrefixSlot",
      seats: ["adjective", "subject", "object", "extraNoun", "adverb"],
      status: "open",
      note: "No reading yet. A hook prefix names a stance toward its stem, and on `/v/` the verb would have to say which act carries that stance (opposing, campaigning, refusing), which the hook does not tell; the others have no guess yet (a degree of opposition? a stance word for *as an opponent*? a topic or call by stance?).",
      message: "a hook prefix goes on /ɡ/, /z/, /d/, /b/, or /h/; not on /v/, /w/, /th/, /x/, or /y/",
      cite: [{ anchor: "hook-compounds.md#hook-prefixes", quote: "The role letter gives the word's role, as on any content word:" }],
      agentText: [
        { anchor: "hook-compounds.md#hook-prefixes", says: "One word → describes a noun, fills any noun role, can be a dictionary word.", name: "one-word-describes" },
        { anchor: "hook-compounds.md#hook-prefixes", says: "Role letter as on any content word: `/ɡ/` a property, `/z/` `/d/` `/b/` someone or something in that relation (`zuoxuvuvul` = an opponent of fighting), `/h/` how the clause stands to the stem (`hoexohahal` = houseward).", name: "role-letter-as" },
      ],
      accept: [{ text: "zazozon guoxuvuvul.", teach: true }, { text: "zuoxuvuvul vowurol.", teach: true }, { text: "zazozon vowurol hoexohahal.", teach: true }, "zazozon duoxuvuvul vayebel."],
      reject: ["zazozon vuoxuvuvul.", "zazozon wuoxuvuvul.", "zazozon thuoxuvuvul.", "zazozon xuoxuvuvul.", "yuoxuvuvul."],
    },
    // ---- hooked joins (hooked-joins.md) ----
    {
      id: "word.hookedJoin",
      idKey: "word:hookedJoin",
      shape: "word",
      summary: "hooked join: role letter + hook + x + join, bounded by the bl- landmark after it",
      reader: "`z-HOOK-x-JOIN | bl-LANDMARK` is one join whose set is bounded by the landmark: the members that stand in that hook's relation to it, not where the event happens. `[z-at-x-everything | bl-house] | v-sleep` = everyone at the house sleeps; `[z-near-x-everything | bl-speaker]` = everyone here; `[d-for-x-wh | bl-speaker]` under a question = what is there for me?; `[z-against-x-everything | bl-speaker]` = everyone against me. Items before it are the whole list within that set: `[z-X | z-at-x-and | bl-house]` = of everyone at the house, only X. `.open` on the join = as far as I know. A point-back hook (`thero`, `from.there`, `on.it`) has no `bl-` word: the landmark is the place already named (`z-there-x-everything` = everyone there). On `h-` it bounds a time word: `[h-from-x-never | bl-storm]` = never since the storm, `[h-toward-x-always | bl-…]` = always, until …, `[h-near-x-always | bl-…]` = always around the time of …, `[h-in-x-always | bl-…]` = always, during …; `h-since.then-x-never` = never since then; with `bl-that-clause` the next sentence names the time.",
      placement: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { roles: ["subject", "object", "extraNoun", "adverb"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "hookEnd", endings: ["abstract", "resume"], min: 0, max: 1 },
          { name: "seam", spell: ["x"], min: 1, max: 1 },
          { name: "JOIN", slot: { set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
          { name: "ending", endings: ["concrete", "abstract", "resume"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      status: "allowed",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." },
        { anchor: "hooked-joins.md#hooked-joins-hooks", quote: "works here, with the reading it has as a free hook." },
        { anchor: "hooked-joins.md#hooked-joins-hooks", quote: "it keeps its `m` before the seam: `em` *near* gives `zemxual`." },
        { anchor: "hooked-joins.md#hooked-joins-endings", quote: "The hook's ending and the join's ending are separate choices, written in separate places" },
        { anchor: "hooked-joins.md#hooked-joins-clause", quote: "You can tell the two apart by what follows `x`, which is a root in a prefix and only vowels and an ending in a hooked join." },
      ],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins", says: "hooked join = role letter (`/z/`, `/d/`, `/b/`, `/h/`) + extra-noun hook vowels (the hook's `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} unwritten; optional `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the hook's looser relation, or `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point back) + seam `x`{data-form=form.wordMark.compoundSeam} + standalone join (vowels + ending), then the landmark right after as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `zexual blohahal vezuvel.` = everyone at the house sleeps.", name: "hooked-join-role" },
        { anchor: "hooked-joins.md#hooked-joins", says: "A sweeping claim names its bound: `zuoxual bluwen` closed = every one of them, `zuoxuam` open = as far as I know.", name: "sweeping-claim-names" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "every hook of the extra-noun grid works, with its free-hook reading, holding between each member and the landmark.", name: "every-hook-of" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "Spelling: the free hook minus `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, before `x`{data-form=form.wordMark.compoundSeam} (`el` at → `zexual`); a hook on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} keeps its `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`em` near → `zemxual`).", name: "spelling-free-hook" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "No letter before the seam = the exact relation, `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = the hook's `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, a looser version of it (extra-noun-hooks; for a place, the zone): `zexar bledohel vehohel.` (someone at the table) vs `zemxar bledohel vehohel.` (someone near the table).", name: "no-letter-before" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "Each hook's two readings, bare / with `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Place: `a`{data-form=form.vowelSeries.open} in / amid, `ae`{data-form=form.vowelSeries.openFront} on / over, `e`{data-form=form.vowelSeries.front} at / near.", name: "place-in-amid" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "Path: `oe`{data-form=form.vowelSeries.backFront} toward / in the direction of, `u`{data-form=form.vowelSeries.close} from / away from, `ua`{data-form=form.vowelSeries.closeOpen} out of / out from among, `ue`{data-form=form.vowelSeries.closeFront} through / by way of.", name: "path-toward-in" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "Purpose, means, opposition: `o`{data-form=form.vowelSeries.back} for / used by, `ao`{data-form=form.vowelSeries.openBack} using / by, `uo`{data-form=form.vowelSeries.closeBack} against / contrary to.", name: "purpose-means-opposition" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "An abstract landmark reads the same way (`zaxual blabowum` = everyone in crisis, `zuoxual blonam` = everyone against the policy).", name: "abstract-landmark-reads" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "A person landmark gives here / there: `zemxual bluwen` everyone here, `zemxual blawan` everyone there by you, `zumxual blayan` everyone over there, `zexual bluwen` everyone right where I am.", name: "person-landmark-gives" },
        { anchor: "hooked-joins.md#hooked-joins-hooks", says: "Near miss: belonging and origin are of-relations (`zual gobom bluvayal` everyone in the family, `zual gaham blanaham` everyone from the town); `zaxual bluvayal` = everyone inside the family's space, `zuxual blanaham` = everyone who came from the town.", name: "near-miss-belonging" },
        { anchor: "hooked-joins.md#hooked-joins-endings", saidBy: "reserved.hookedJoin.nEnding" },
        { anchor: "hooked-joins.md#hooked-joins-endings", says: "`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} joins: `zexar` someone, `zexer` anyone, `zexur` someone else, `zexor` whoever ranks highest, `zexarx` some people; under `yel` they ask: `doxar bluwen vuzuvem.` (there is something for me) vs `yel doxar bluwen vuzuvem.` (what is there for me?).", name: "joins-someone-anyone" },
        { anchor: "hooked-joins.md#hooked-joins-endings", says: "Closed / open: `zexal` nobody, `zexam` nobody as far as I know, `zexual` everyone, no exceptions, `zexuam` everyone as far as I know; closed vs open = the choice on any join (joins#join-endings).", name: "closed-open-nobody" },
        { anchor: "hooked-joins.md#hooked-joins-endings", says: "A standalone join as the landmark names the widest bound: `zexual blual` everyone, anywhere, no exceptions; `zexuam blual` people anywhere, in general.", name: "standalone-join-as" },
        { anchor: "hooked-joins.md#hooked-joins-clause", says: "Near miss, the hook prefix (`guoxuvuvul` = anti-fighting): a root after `x`{data-form=form.wordMark.compoundSeam} → a prefix, and the stem is its landmark; only vowels and an ending after `x`{data-form=form.wordMark.compoundSeam} → a hooked join, the join is the head and the landmark is the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zuoxual bluwen` = everyone against me).", name: "near-miss-hook" },
        { anchor: "hooked-joins.md#hooked-joins-clause", says: "Prefix for a kind of member that can enter the dictionary (`zual gexohahal` everyone at-home); hooked join for one landmark (`zexual blohahal` everyone at that house), which may be a name, a special pronoun, a resume, a standalone join or a clause, and may be pointed back to.", name: "prefix-for-kind" },
      ],
      accept: [
        { text: "zexual blohahal vezuvel.", teach: true },
        "zemxual blohahal vezuvel.",
        "zuoxual bluwen vezuvel.",
        { text: "zaxual bluzahal vezuvel el blohahal.", teach: true },
        { text: "zawan vebal huxal blarl zayan vavobol al blohahal.", teach: true },
        { text: "doxar bluwen vuzuvem.", teach: true },
        { text: "zexar bledohel vehohel.", teach: true },
        { text: "zemxar bledohel vehohel.", teach: true },
        "zuoxuam bluwen vezuvel.",
        "daexar bledohel vuzuvem.",
        "zuexar blohahal vehohel.",
        "zuamxar blegayal vehohel.",
        "zaoxual blanewul vezuvel.",
        "zaxual blabowum vezuvel.",
        "zemxual blawan vezuvel.",
        "zumxual blayan vezuvel.",
        "zaxual bluvayal vezuvel.",
        "zemxuam bluwen vezuvel.",
        { text: "yel doxar bluwen vuzuvem.", teach: true },
        "zexer blohahal vezuvel.",
        "zexarx blohahal vezuvel.",
        "zexam blohahal vezuvel.",
        "zexual blual vezuvel.",
      ],
      reject: [],
      differ: [
        ["zexual blohahal vezuvel.", "zemxual blohahal vezuvel."],
        ["zuoxual bluwen vezuvel.", "zuoxuam bluwen vezuvel."],
        ["zual gobom bluvayal vezuvel.", "zaxual bluvayal vezuvel."],
      ],
      choose: [
        { anchor: "hooked-joins.md#hooked-joins-time", picks: [{ form: "`hemxual`", when: "a loose bound is the honest one, as it often is" }] },
      ],
    },
    {
      // The landmark: the `bl-` word right after the hooked join (np-rules.ts, `joinLandmark`). No slot field picks out
      // a hosted `bl-` word (`notBl` is its negation only).
      id: "sentence.npJoinClose.joinLandmark",
      shape: "partner",
      summary: "a hooked join's bl- landmark",
      slots: [{ roles: ["subject", "object", "extraNoun", "adverb"], seam: "lx" }, { roles: ["subject", "object", "extraNoun", "adverb"], seam: "mx" }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      reads: {
        class: "detail:bound",
        classKey: "word:hookedJoin",
        classNote: "\"the hook now says which members count: the ones that stand in that relation to the landmark\": the list term's `bound`, or the blank's detail",
      },
      // Row 92 reads the bound of a closed `zual`: the members in the hook's relation to the landmark.
      solve: {
        fn: "Translator.body",
        rules: [{ head: "holds(T[X])", body: ["holds(B[X])", "on(Id)"], kind: "holds" }],
        table: {
          row: 92,
          title: "*Everyone at the house*, *everyone there*: closed every bounded by a hook's landmark",
          keys: "`joinSeries:everythingBut` with a `word:hookedJoin` bound, step `universalBound`",
          anchors: "`hooked-joins.md#hooked-joins`, `hooked-joins.md#hooked-joins-point-back`",
          program: "`holds(T[X]) :- holds(B[X]), on(Id).`, `B[X]` the verbless claim *X is HOOK LANDMARK* as a plain claim writes it (`zexual blohahal vezuvel.`: `be(z(X),w(dt(\"hookJob:extraNoun\",\"el\",ohaha,w)))`). A point-back hook (`zerxual vezuvel.`) takes the landmark its `anaphor:landmark` link binds, the latest one in play, and its relation on `-l` (`er` → `el`). The head is denied as row 8's is. Only on a plain claim, its list in a `/z/`, `/d/` or `/b/` role, with no items before the join and no SHARED kind after the landmark",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." },
        { anchor: "hooked-joins.md#hooked-joins", quote: "comes after the landmark: `zexual blohahal gogozel` is *every cat at the house*." },
        { anchor: "hooked-joins.md#hooked-joins-endings", quote: "With a closed or open ending, the join then lists the whole set within the bound:" },
        { anchor: "hooked-joins.md#hooked-joins-endings", quote: "On `-r`, the join stands for one of the items, and the hook says which one: the item in that relation to the landmark." },
      ],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins", says: "The hook bounds the join's own set (the members in that relation to the landmark); the join keeps its meaning and ending.", name: "hook-bounds-join" },
        { anchor: "hooked-joins.md#hooked-joins", says: "Near miss: a free hook after a join is an extra of the whole clause, `zual vezuvel el blohahal.` = everyone sleeps at the house; both in one clause: `zaxual bluzahal vezuvel el blohahal.` Landmark = any `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: name `blazozon`, content word `blohahal`, special pronoun `bluwen`, resume `blohahar`, standalone join; a SHARED `/ɡ/` comes after the landmark (`zexual blohahal gogozel` = every cat at the house).", name: "near-miss-free" },
        { anchor: "hooked-joins.md#hooked-joins-endings", says: "Items before a closed or open hooked join → the whole set within the bound (`zazozon zexal blohahal vowurol.` = of everyone at the house, only Azozon walks); before `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} → the join stands for one of the items, the one in that relation (`yel zodozel zogozel zexar blohahal vuzuvem.`)." },
      ],
      accept: [
        { text: "zexual blohahal vezuvel.", teach: true },
        "zemxual blohahal vezuvel.",
        "zuoxual bluwen vezuvel.",
        "zemxual blazozon vezuvel.",
        "zazozon vehohel el blohahal. zexual blohahar vezuvel.",
        "zexual blual vezuvel.",
        "zexual blohahal gogozel vezuvel.",
        { text: "zazozon zexal blohahal vowurol.", teach: true },
        { text: "yel zodozel zogozel zexar blohahal vuzuvem.", teach: true },
      ],
      reject: [],
    },
    {
      // A hooked join on /ɡ/ /v/ /w/ /th/ /x/ /y/ or as a hosted `bl-` word. A hook's landmark may be a `bl-` hooked
      // join (`al blaexar bledohel`): `enforceHookedJoinWord` (enforce-word.ts) skips the row right after a hook.
      id: "hookedJoinSlot",
      shape: "word",
      rejection: "hookedJoinSlot",
      slots: [{ roles: ["subject", "object", "extraNoun", "adverb"], notBl: true }],
      slotsList: "allowed",
      status: "open",
      note: "An adjective, act, stance, clause, or call has no set a landmark could bound.",
      message: "a hooked join goes on /z/, /d/, /b/, or /h/; not on /ɡ/, /v/, /w/, /th/, /x/, or /y/, and never as a hosted bl- word other than a hook's landmark",
      cite: [{ anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." }, { anchor: "hooked-joins.md#hooked-joins-endings", quote: "A hooked join goes wherever a join with its role letter goes." }, { anchor: "hooked-joins.md#hooked-joins-endings", quote: "Right after an extra-noun hook, it is that hook's landmark, so it takes `bl-` like any landmark:" }],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins-endings", says: "Position: wherever a join of its role letter goes; a plain `/b/` one = recipient (`zazozon vezuyol bexar blohahal.`); right after an extra-noun hook = that hook's landmark, spelled `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} (`zodozel vezuvel al blaexar bledohel.`)." },
      ],
      accept: [{ text: "zexual blohahal vezuvel.", teach: true }, "zazozon vezuyol bexar blohahal.", "zodozel vezuvel al blaexar bledohel."],
      reject: ["zazozon gexual vezuvel.", "zazozon blexual vezuvel.", "zazozon vexual."],
    },
    {
      // On -l / -m the hooked join needs its landmark right after it (enforceHookedJoinLandmark: word, join and
      // hUnit sites, anywhere a hooked join stands).
      id: "hookedJoinLandmark",
      shape: "partner",
      rejection: "hookedJoinLandmark",
      slots: [{ roles: ["subject", "object", "extraNoun", "adverb"], seam: "lx" }, { roles: ["subject", "object", "extraNoun", "adverb"], seam: "mx" }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      status: "allowed",
      message: "a hooked join on hook -l or -m takes its landmark: the bl- word right after it",
      messageAt: "hooked-joins.md#hooked-joins",
      cite: [{ anchor: "hooked-joins.md#hooked-joins-point-back", quote: "A hooked join with `r` needs a landmark that has already been named, and every other hooked join needs its `bl-` word." }, { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "every other hooked join needs its `bl-` word." }, { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." }, { anchor: "hooked-joins.md#hooked-joins", quote: "A [SHARED](/list-structure#a-word-for-the-whole-list) `/ɡ/` word, such as *cat* in *every cat*, comes after the landmark: `zexual blohahal gogozel` is *every cat at the house*." }],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins", saidBy: "sentence.npJoinClose.joinLandmark#near-miss-free" },
        { anchor: "hooked-joins.md#hooked-joins-point-back", says: "A hooked join with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} needs a landmark already in play; every other hooked join needs its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word." },
      ],
      accept: [{ text: "zexual blohahal vezuvel.", teach: true }, "zemxual blohahal vezuvel."],
      reject: ["zexual vezuvel.", "zemxual vezuvel.", "zexual gogozel blohahal vezuvel."],
    },
    // ---- point back (hooked-joins.md#hooked-joins-point-back) ----
    {
      id: "hookedJoinPointBackLandmark",
      shape: "partner",
      rejection: "hookedJoinPointBackLandmark",
      slots: [{ seam: "rx" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: {} },
      status: "allowed",
      message: "a hooked join on hook -r points back to the landmark in play, so no bl- word follows it",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "To do the same, write `r` before the seam and leave out the `bl-` word." },
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "Every extra-noun hook points back on its own, so every one takes `r` here." },
      ],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins-point-back", says: "`r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} before the seam and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → the hook points back to the landmark already in play, as the free hook `er` does on its own: `zerxual` = everyone there (`zazozon vehohel el blohahal. zerxual vezuvel.`).", name: "r-before-seam" },
        { anchor: "hooked-joins.md#hooked-joins-point-back", says: "Every extra-noun hook takes it, since every one points back on its own: place `zarxual` everyone in there, `zerxual` everyone there, `zaerxual` everyone on it; path `zoerxual` everyone headed there, `zurxual` everyone from there, `zuarxual` everyone out of there, `zuerxual` everyone passing through there; purpose, means and opposition `zorxual` everyone it was for, `zaorxual` everyone using it, `zuorxual` everyone against it.", name: "every-hook-takes" },
      ],
      accept: [
        { text: "zazozon vehohel el blohahal. zerxual vezuvel.", teach: true },
        "zazozon vowurol oel blohahal. zoerxual vezuvel.", "zazozon veruvol ual blohahal. zuarxual vezuvel.", "zazozon vowurol uol blozulul. zuorxual vezuvel.",
      ],
      reject: ["zerxual blohahal vezuvel.", "zoerxual blohahal vezuvel."],
    },
    {
      // A binding rule (enforce-binding.ts, bind kind `landmark`): the landmark in play is the latest one named since
      // the last goodbye; on /h/ a time one, which a free hook's `blarl` is under a time reading (`noteHookLandmarks`,
      // resolve.ts). No field holds *in play*.
      id: "hookedJoinUnbound",
      shape: "binding",
      rejection: "hookedJoinUnbound",
      dependsOn: "antecedent",
      slots: [{ seam: "rx" }],
      status: "allowed",
      message: "a hooked join on hook -r needs a landmark in play (on /h/, a time landmark)",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "A hooked join with `r` needs a landmark that has already been named, and every other hooked join needs its `bl-` word." },
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "After a goodbye, a hooked join with `r` needs a landmark that has been named since, and until one is named it is not a sentence." },
        { anchor: "hooked-joins.md#hooked-joins-time", quote: "The `blarl` of a free hook with a time reading is a time landmark too, so after `ul blarl` *since*, `hurxal` is *never since then*." },
      ],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins-point-back", saidBy: "hookedJoinLandmark" },
        { anchor: "hooked-joins.md#hooked-joins-point-back", says: "A goodbye takes the landmarks out of play, for a hooked join's `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as for a free hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: after one, a hooked join with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} needs a landmark named since, and until then it is not a sentence." },
        { anchor: "hooked-joins.md#hooked-joins-time", says: "Point back: with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, `ar`, `er`, `ur` also point back, by the same carry rule with time as the kind (#hooked-joins-point-back), to the latest time landmark = the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word of a time hinge (`herom`, `habam`, `halam`, `harum`, `huvahum`), the landmark of an earlier `/h/` hooked join, a `blarl` in either, or the `blarl` of a free hook with a time reading (`ul blarl` since); a place landmark does not count (`zazozon vowurol halam blozulul. zawan vebal hurxal.` = never since then)." },
      ],
      accept: [
        { text: "zazozon vehohel el blohahal. zerxual vezuvel.", teach: true },
        { text: "zazozon vowurol halam blozulul. zawan vebal hurxal.", teach: true },
        "zazozon vowurol ul blarl zalazun vezuvel. zahelan hurxal vowurol.",
        "azozon. zazozon vehohel el blohahal. azozon. zalazun vehohel el bluzahal. zerxual vezuvel.",
      ],
      reject: ["zerxual vezuvel.", "azozon. zazozon vehohel el blohahal. azozon. zerxual vezuvel.", "zazozon vowurol ul blohahal. zahelan hurxal vowurol."],
    },
    {
      id: "resolve.landmark.bound",
      shape: "binding",
      summary: "a hooked join's point-back binds the landmark already in play",
      anaphor: { kind: "landmark", side: "bound" },
      slots: [{ seam: "rx" }],
      reads: { class: "link", classNote: "A hooked join's landmark pointing back" },
      status: "allowed",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "When more than one has been named, the latest one counts:" },
      ],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins-point-back", says: "Carry: the one rule of in-clause-hooks#hook-resume (the latest landmark of the hook's kind), linked; every landmark is of a hooked join's kind, as of a free hook's = a free hook's landmark, any other hosted `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, or an earlier hooked join's landmark, which a later free hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} takes too (after `zexual blohahal vezuvel.`, the `er` of `zalazun vehohel er.` = the house); the latest one counts (`zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zerxual vezuvel.` → there = the school)." },
      ],
      accept: [
        { text: "zazozon vehohel el blohahal. zerxual vezuvel.", teach: true },
        { text: "zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zerxual vezuvel.", teach: true },
      ],
      reject: [],
    },
    // ---- a time (hooked-joins.md#hooked-joins-time) ----
    {
      // The join part on /h/ is a bare restrictor (parser.TIME_JOINS: series + ending). `set` names the join part.
      id: "hookedJoinRestrictor",
      shape: "word",
      rejection: "hookedJoinRestrictor",
      slots: [{ roles: ["adverb"], set: "parser.TIME_JOINS" }],
      slotsList: "allowed",
      status: "open",
      note: "Another join bounded by a time has no reading yet.",
      message: "an /h/ hooked join's join is a bare restrictor (`al` `am` `ual` `uam` `ar` `or` `ur` `er`)",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins-time", quote: "On `/h/`, the join part of a hooked join is a bare" },
        { anchor: "hooked-joins.md#hooked-joins-time", quote: "Its spelling is what follows the `h` of `hal` *never*, `ham`, `hual` *always*, `huam`, `har` *sometimes*, `her`, `hur`, or `hor`." },
        { anchor: "hooked-joins.md#hooked-joins-time", quote: "Here `huxam` is the open *never*, `ham`, with the hook `u` and the seam `x` written after its `h`." },
      ],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins-time", says: "on `/h/`, the join of a hooked join is a bare restrictor, spelled as after the `h`{data-form=form.roleLetter.adverb} of `hal` never, `ham`, `hual` always, `huam`, `har` sometimes, `her`, `hur`, `hor`; the restrictor says how often, the hook + time landmark say over which stretch (`zawan vebal huxam blozulul.` = you haven't listened since the thunderstorm, as far as I know)." },
      ],
      accept: [{ text: "zawan vebal huxam blozulul.", teach: true }, "zawan vebal huxal blarl zayan vavobol al blohahal."],
      reject: ["zawan vebal huxoel blozulul.", "zawan vebal huxel blozulul."],
    },
    {
      // The hook part on /h/ has a time reading (parser.TIME_HOOKS: the hook with its ending). `set` names the hook part.
      id: "hookedJoinTime",
      shape: "word",
      rejection: "hookedJoinTime",
      slots: [{ roles: ["adverb"], set: "parser.TIME_HOOKS" }],
      slotsList: "allowed",
      status: "open",
      note: "*Away from*, *by way of*, or *over* a time has no reading a reader could guess.",
      message: "an /h/ hooked join takes a hook with a time reading: `a` `e` `u` `oe` `ue`, the looser `-m` hooks `am` `em` `oem`, or point-back `ar` `er` `ur`",
      cite: [{ anchor: "hooked-joins.md#hooked-joins-time", quote: "A time landmark bounds which times it covers, so the restrictor still says how often, and the hook says over which stretch." }],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins-time", says: "Exact bounds: `a`{data-form=form.vowelSeries.open} within the landmark's span (`haxual` always, during), `ue`{data-form=form.vowelSeries.closeFront} every part of the span (`huexual` always, throughout), `e`{data-form=form.vowelSeries.front} at that moment (`hexar` at some point at), `u`{data-form=form.vowelSeries.close} from that point on (`huxal` never since), `oe`{data-form=form.vowelSeries.backFront} up to that point (`hoexual` always, until).", name: "exact-bounds-within" },
        { anchor: "hooked-joins.md#hooked-joins-time", says: "Loose (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) bounds: `am` the busiest part of the span (`hamxual` in the thick of), `em` around that moment (`hemxual` around the time of), `oem` the stretch leading up to it (`hoemxual` in the run-up to).", name: "loose-bounds-busiest" },
        { anchor: "hooked-joins.md#hooked-joins-time", says: "Near misses: time hinges `harum` until and `habam` before place the event itself, where `hoexual` and `hoemxual` bound the always; `haxual` counts the times within the span, `huexual` says they fill every part of it, `hamxual` keeps to its busiest part.", name: "near-misses-time" },
      ],
      accept: [
        { text: "zawan vebal huxam blozulul.", teach: true },
        { text: "zazozon vowurol halam blozulul. zawan vebal hurxal.", teach: true },
        "zazozon vowurol hoexual blozulul.",
        "zazozon vozuyel hemxual blozulul.",
      ],
      reject: ["zawan vebal hoxal blozulul.", "zawan vebal humxal blozulul.", "zawan vebal huemxal blozulul."],
      differ: [["zazozon vowurol harum blozulul.", "zazozon vowurol hoexual blozulul."]],
    },
    // ---- a clause (hooked-joins.md#hooked-joins-clause) ----
    {
      // One row, run by two sites through `enforceAfterRow` (enforce-structure.ts: the landmark is a stand-in and the
      // join is not /h/; enforceLocks: a `bl-` stand-in after a hooked join that took no host).
      id: "hookedJoinClause",
      shape: "partner",
      rejection: "hookedJoinClause",
      slots: [{ roles: ["subject", "object", "extraNoun"], seam: "lx" }, { roles: ["subject", "object", "extraNoun"], seam: "mx" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { kind: "standIn" } },
      status: "open",
      note: "No reading for a set bounded by a clause yet.",
      message: "only an /h/ hooked join takes blarl: the time the next sentence names",
      cite: [{ anchor: "hooked-joins.md#hooked-joins-clause", quote: "put the stand-in `blarl` after an `/h/` hooked join" }],
      agentText: [
        { anchor: "hooked-joins.md#hooked-joins-clause", says: "a sentence as the time bound: the stand-in `blarl` after an `/h/` hooked join, then the sentence that names the time (as a free time hook takes one, #hooked-joins-time); that sentence runs to the period, so the hooked join comes last in the main clause: `zawan vebal huxal blarl zayan vavobol al blohahal.` = you haven't listened since we moved into the house." },
      ],
      accept: [{ text: "zawan vebal huxal blarl zayan vavobol al blohahal.", teach: true }],
      reject: ["zexual blarl zazozon vowurol.", "zoxual blarl zazozon vowurol."],
    },
  ],
  prose: {
    judged: ["hook-compounds.md", "hooked-joins.md"],
    noise: [
      { anchor: "hook-compounds.md#hook-compounds", quote: "the two words always mean only the verb plus the hook", why: "a reading claim about the lexicon entry against the two-word version; no form is ruled out" },
      { anchor: "hook-compounds.md#hook-compounds", quote: "so no consonant closes a syllable mid-word", why: "pronunciation of the fused word" },
      { anchor: "hook-compounds.md#hook-prefixes", quote: "A common hook prefix can enter the dictionary as a citation, with no role letter", why: "how the dictionary lists a prefix word; no form is ruled out" },
      { anchor: "hook-compounds.md#hook-prefixes", quote: "with no landmark to point back to", why: "a reading claim: the stem names a kind, not a referent; the parser accepts any later `-r` word, bound or not" },
      { anchor: "hooked-joins.md#hook-plus-a-join", quote: "The last two put the same shape on `/h/`", why: "the page's summary of its sections" },
      { anchor: "hooked-joins.md#hooked-joins", quote: "doesn't narrow it, because a free hook is an extra of the whole clause", why: "the reading of a free hook after a join, taught on another page" },
      { anchor: "hooked-joins.md#hooked-joins", quote: "`zexual` has no third piece.", why: "describes the example; the optional piece is in the template" },
      { anchor: "hooked-joins.md#hooked-joins", quote: "`zuoxual` is *every one of them*", why: "an English gloss of the example; no form is ruled out" },
      { anchor: "hooked-joins.md#hooked-joins-endings", quote: "A standalone join as the landmark states the widest bound", why: "the reading of a join landmark; no form is ruled out" },
      { anchor: "hooked-joins.md#hooked-joins-time", quote: "English *never since …* and *always, until …* bound how often something happens by a stretch of time.", why: "about English" },
      { anchor: "hooked-joins.md#hooked-joins-time", quote: "`hoexual` bounds the *always*.", why: "an English gloss of the example; no form is ruled out" },
      { anchor: "hooked-joins.md#hooked-joins-time", quote: "`hoemxual` bounds the *always* to the stretch leading up to the landmark.", why: "an English gloss of the example; no form is ruled out" },
      { anchor: "hooked-joins.md#hooked-joins-time", quote: "A loose bound is often the honest one", why: "advice on choosing a hook" },
      { anchor: "hooked-joins.md#hooked-joins-time", quote: "`huexual` says they fill every part of it", why: "an English gloss of the example; no form is ruled out" },
      { anchor: "hooked-joins.md#hooked-joins-clause", quote: "A noun landmark names the stretch with a thing", why: "an English gloss of the example; no form is ruled out" },
      { anchor: "hooked-joins.md#advanced-english-to-ageben", quote: "*Everyone on the boat always walks in the run-up to the storm.*", why: "a practice prompt in English" },
      { anchor: "hooked-joins.md#advanced-english-to-ageben", quote: "[z-on-x-everything | bl-boat] | v-walk | [h-in-the-direction-of-x-always | bl-storm]", why: "a practice answer gloss" },
      { anchor: "hooked-joins.md#advanced-english-to-ageben", quote: "*The guard always walks, throughout the storm.*", why: "a practice prompt in English" },
      { anchor: "hooked-joins.md#advanced-english-to-ageben", quote: "z-guard | v-walk | [h-through-x-always | bl-storm]", why: "a practice answer gloss" },
      { anchor: "hooked-joins.md#advanced-ageben-to-english", quote: "z-guard | v-walk | [h-amid-x-always | bl-storm]", why: "a practice answer gloss" },
      { anchor: "hooked-joins.md#advanced-ageben-to-english", quote: "*The guard always walks in the thick of the storm.*", why: "a practice answer in English" },
    ],
    pending: [],
  },
  summaries: {
    texts: [
      { anchor: "hook-compounds.md#hook-compounds", says: "The dictionary lists the citation (`owurolul`).", name: "dictionary-lists-citation", kind: "noise", about: "lexicon", why: "how the dictionary lists the fused verb; no form is ruled out" },
      { anchor: "hook-compounds.md#hook-compounds", says: "Speech: the left ending starts the hook's syllable (*o-wu-ro-lul*).", name: "speech-left-ending", kind: "noise", about: "sound", why: "a rule of sound: the parser reads written forms, so no written form is ruled out" },
      { anchor: "hook-compounds.md#hook-prefixes", says: "Dictionary citation has no role letter (`uoxuvuvul`).", name: "dictionary-citation-has", kind: "noise", about: "lexicon", why: "how the dictionary lists a prefix word; no form is ruled out" },
      { anchor: "hook-compounds.md#hook-prefixes", says: "Speech: `x`{data-form=form.wordMark.compoundSeam} starts the stem's first syllable (*guo-xu-vu-vul*); in `mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.wordMark.compoundSeam} the `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} closes the hook's syllable (*guem-xo-hol*).", name: "speech-starts-stem", kind: "noise", about: "sound", why: "a rule of sound: the parser reads written forms, so no written form is ruled out" },
      { anchor: "hooked-joins.md#hooked-joins", says: "Speech: `x`{data-form=form.wordMark.compoundSeam} starts the join's syllable, `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} closes the hook's; one stressed beat in `zarxar` (someone in there) vs a fresh beat on `ar` in `zarx ar` (some people, in there).", kind: "noise", about: "sound", why: "a rule of sound: the parser reads written forms, so no written form is ruled out" },
    ],
    order: [
      { anchor: "hook-compounds.md#hook-compounds", order: ["word.family.hookCompound#hook-compound-five", "word.family.hookCompound#every-hook-in", "word.family.hookCompound#in-clause-add", "choose word.family.hookCompound#which-to-use", "word.family.hookCompound#fused-word-always", "word.family.hookCompound#abstract-keeps-hook", "reserved.hookCompound.threeLetterRoot", "word.family.hookCompound#same-role-including", "noise#dictionary-lists-citation", "noise#speech-left-ending"] },
      { anchor: "hook-compounds.md#hook-prefixes", order: ["word.xFamily.hookPrefix#hook-prefix-role", "word.xFamily.hookPrefix#plain-hook-s", "word.xFamily.hookPrefix#stem-ending-stem", "hookPrefixSlot#one-word-describes", "hookPrefixSlot#role-letter-as", "word.family.hookCompound", "word.xFamily.hookPrefix#label-reach-goes", "noise#dictionary-citation-has", "noise#speech-starts-stem", "reader word.xFamily.hookPrefix#free-hook-keeps", "choose word.xFamily.hookPrefix#which-to-use"] },
      { anchor: "hooked-joins.md#hooked-joins", order: ["word.hookedJoin#hooked-join-role", "sentence.npJoinClose.joinLandmark#hook-bounds-join", "sentence.npJoinClose.joinLandmark#near-miss-free", "word.hookedJoin#sweeping-claim-names", "noise"] },
      { anchor: "hooked-joins.md#hooked-joins-hooks", order: ["word.hookedJoin#every-hook-of", "word.hookedJoin#spelling-free-hook", "word.hookedJoin#no-letter-before", "word.hookedJoin#place-in-amid", "word.hookedJoin#path-toward-in", "word.hookedJoin#purpose-means-opposition", "word.hookedJoin#abstract-landmark-reads", "word.hookedJoin#person-landmark-gives", "word.hookedJoin#near-miss-belonging"] },
      { anchor: "hooked-joins.md#hooked-joins-endings", order: ["reserved.hookedJoin.nEnding", "word.hookedJoin#joins-someone-anyone", "word.hookedJoin#closed-open-nobody", "word.hookedJoin#standalone-join-as", "sentence.npJoinClose.joinLandmark", "hookedJoinSlot"] },
      { anchor: "hooked-joins.md#hooked-joins-point-back", order: ["hookedJoinPointBackLandmark#r-before-seam", "hookedJoinPointBackLandmark#every-hook-takes", "resolve.landmark.bound", "hookedJoinLandmark", "hookedJoinUnbound"] },
      { anchor: "hooked-joins.md#hooked-joins-time", order: ["hookedJoinRestrictor", "hookedJoinTime#exact-bounds-within", "hookedJoinTime#loose-bounds-busiest", "choose word.hookedJoin", "hookStandIn (src/grammar/hooks/core.ts)", "hookedJoinTime#near-misses-time", "hookedJoinUnbound"] },
      { anchor: "hooked-joins.md#hooked-joins-clause", order: ["hookedJoinClause", "word.hookedJoin#near-miss-hook", "word.hookedJoin#prefix-for-kind"] },
    ],
  },
} satisfies GrammarFile;
