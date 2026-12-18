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
      advice: "A three-letter root takes the free hook as its own word (`ul blanal`).",
      // The letters also spell a five-letter root and its ending (`vanalul` is v + analu + l), so the shape is laid
      // only over a word that misses the lexicon.
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "x", "th", "y"] }, min: 0, max: 1 },
          { name: "V", spell: ["a", "e", "o", "u"], min: 1, max: 1 },
          { name: "onset", spell: ["h", "w", "d", "y", "b", "g", "z", "m", "n", "v", "l", "r"], min: 1, max: 1 },
          { name: "V", spell: ["a", "e", "o", "u"], min: 1, max: 1 },
          { name: "ending", spell: ["l", "m"], min: 1, max: 1 },
          {
            name: "HOOK",
            spell: ["ael", "aem", "aol", "aom", "oel", "oem", "ual", "uam", "uel", "uem", "uol", "uom", "al", "am", "el", "em", "ol", "om", "ul", "um"],
            min: 1,
            max: 1,
          },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      wordShapeMiss: true,
      noWord: true,
      accept: [{ text: "zazozon dezahol vowurolul.", teach: true }],
      reject: ["zazozon vanalul.", "analul."],
    },
    {
      id: "reserved.hookPrefix.noHookVowels",
      feature: "a vowel pair that is no hook before x or mx",
      status: "open",
      note: "No hook to read.",
      site: "hook-compounds.md#hook-prefixes",
      // word.xFamily.hookPrefix with a vowel pair that HookPrefixVowels does not hold.
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["g", "z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "VOWELS", spell: ["aa", "au", "ea", "ee", "eo", "eu", "oa", "oo", "ou", "uu"], min: 1, max: 1 },
          { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "reach", spell: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"], min: 0, max: 1 },
          { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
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
      // word.xFamily.hookPrefix with n before the seam; a root after it, so not a hooked join.
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["g", "z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "n", spell: ["n"], min: 1, max: 1 },
          { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "reach", spell: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"], min: 0, max: 1 },
          { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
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
      // word.xFamily.hookPrefix with r before the seam; a root after it, so not a hooked join (which keeps r).
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["g", "z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "r", spell: ["r"], min: 1, max: 1 },
          { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "reach", spell: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"], min: 0, max: 1 },
          { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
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
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["g", "z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "l", spell: ["l"], min: 1, max: 1 },
          { name: "seam", spell: ["x"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "reach", spell: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"], min: 0, max: 1 },
          { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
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
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["g", "z", "d", "b", "h"] }, min: 1, max: 1 },
          {
            choice: [
              {
                group: [
                  { name: "ROOT", root: true, min: 1, max: 1 },
                  { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
                  { name: "x", spell: ["x"], min: 1, max: 1 },
                  { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
                  { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
                  { name: "ROOT", root: true, min: 1, max: 1 },
                  { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
                ],
              },
              {
                group: [
                  { name: "w", spell: ["w"], min: 1, max: 1 },
                  { name: "reach", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
                  { name: "part", slot: { letters: ["th", "z", "d", "b", "h", "g", "y", "w", "x"] }, min: 1, max: 1 },
                  { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
                  { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
                  { name: "ROOT", root: true, min: 1, max: 1 },
                  { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
                ],
              },
              {
                group: [
                  { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
                  { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
                  { name: "ROOT", root: true, min: 1, max: 1 },
                  { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
                  { name: "x", spell: ["x"], min: 1, max: 1 },
                  { name: "ability", spell: ["a", "e", "o", "u"], min: 1, max: 1 },
                ],
              },
            ],
          },
          { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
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
      cite: { anchor: "hooked-joins.md#hooked-joins-endings", quote: "so it takes every [join ending](/joins#standalone-phrase) with its usual reading, under any hook ending, except `-n`: neither the join nor the hook takes it" },
      // word.hookedJoin with -n on the join, n before the seam, or a stand-in coda (`rl`, `rm`, `rn`) after the join.
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          {
            choice: [
              {
                group: [
                  { name: "hookEnd", spell: ["m", "r"], min: 0, max: 1 },
                  { name: "seam", spell: ["x"], min: 1, max: 1 },
                  { name: "JOIN", spell: ["a", "ae", "ao", "e", "o", "oe", "u", "ua", "ue", "uo"], min: 1, max: 1 },
                  { name: "ending", spell: ["n", "rl", "rm", "rn"], min: 1, max: 1 },
                ],
              },
              {
                group: [
                  { name: "n", spell: ["n"], min: 1, max: 1 },
                  { name: "seam", spell: ["x"], min: 1, max: 1 },
                  { name: "JOIN", spell: ["a", "ae", "ao", "e", "o", "oe", "u", "ua", "ue", "uo"], min: 1, max: 1 },
                  { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
                ],
              },
            ],
          },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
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
      // word.hookedJoin with l before the seam.
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "HOOK", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "l", spell: ["l"], min: 1, max: 1 },
          { name: "seam", spell: ["x"], min: 1, max: 1 },
          { name: "JOIN", spell: ["a", "ae", "ao", "e", "o", "oe", "u", "ua", "ue", "uo"], min: 1, max: 1 },
          { name: "ending", spell: ["l", "m", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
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
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["z", "d", "b", "h"] }, min: 1, max: 1 },
          { name: "w", spell: ["w"], min: 1, max: 1 },
          { name: "reach", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "part", slot: { letters: ["th", "z", "d", "b", "h", "g", "y", "w", "x"] }, min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "seam", spell: ["x"], min: 1, max: 1 },
          { name: "JOIN", spell: ["ae", "ao", "oe", "ua", "ue", "uo"], min: 1, max: 1 },
          { name: "ending", spell: ["l", "m", "r"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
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
          { name: "ending", spell: ["l", "m"], min: 1, max: 1 },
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
      ],
      accept: [{ text: "zazozon dezahol vowurolul.", teach: true }, { text: "zazozon dezahol vowurolum.", teach: true }, "zazozon vowurolul.", "zalazun guoxowurolul."],
      reject: [],
    },
    // ---- hook prefixes (hook-compounds.md#hook-prefixes) ----
    {
      id: "word.xFamily.hookPrefix",
      shape: "word",
      summary: "hook prefix",
      reader: "`HOOK-x-STEM` is a hook prefix, one word like English *anti-*, *pro-*, *in-*, *trans-*, *-ward*: something that stands in that hook's relation to the stem. On `g-` it is a property, on `z-` `d-` `b-` someone or something with it, on `h-` how the clause stands to the stem. `g-against-x-fight` = anti-fighting; `z-against-x-fight` = an opponent of fighting; `g-in-x-house` = indoor; `g-through-x-ocean` = transoceanic; `g-using-x-water` = water-powered; `h-toward-x-house` = toward the house. A hook's `-m` (`amid`, `near`, `contrary-to`, `over`, …) is a looser version of its relation and makes the stem the setting: `g-amid-x-catastrophe` = crisis-era; `g-contrary-to-x-memo` = off-policy. An abstract stem keeps the hook's picture: `in` a state, `on` a plan, `out-of` a condition (`g-out-of-x-debt` = debt-free).",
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
        { text: "zazozon guoxuvuvul.", teach: true },
        { text: "zazozon gexohahal.", teach: true },
        { text: "zazozon gemxohahal.", teach: true },
        { text: "zuoxuvuvul vowurol.", teach: true },
        { text: "zazozon vowurol hoexohahal.", teach: true },
        { text: "zuoxuvuvul vowurol. zuoxuvuvur vezuvel.", teach: true },
      ],
      reject: [],
      differ: [["zazozon gexohahal.", "zazozon gemxohahal."]],
    },
    {
      // A hook prefix on /v/ /w/ /th/ /x/ /y/ (unassigned-reserved.md § Hook prefixes): the parser reads the letters
      // from this row (`enforceWordRow`), since no parser set holds them.
      id: "hookPrefixSlot",
      shape: "word",
      rejection: "hookPrefixSlot",
      slots: [{ letters: ["g", "z", "d", "b", "h"] }],
      slotsList: "allowed",
      status: "open",
      note: "No reading yet. A hook prefix names a stance toward its stem, and on `/v/` the verb would have to say which act carries that stance (opposing, campaigning, refusing), which the hook does not tell; the others have no guess yet (a degree of opposition? a stance word for *as an opponent*? a topic or call by stance?).",
      message: "a hook prefix goes on /ɡ/, /z/, /d/, /b/, or /h/; not on /v/, /w/, /th/, /x/, or /y/",
      cite: { anchor: "hook-compounds.md#hook-prefixes", quote: "The role letter gives the word's role, as on any content word:" },
      accept: [{ text: "zazozon guoxuvuvul.", teach: true }, { text: "zuoxuvuvul vowurol.", teach: true }, { text: "zazozon vowurol hoexohahal.", teach: true }],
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
      cite: [
        { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." },
        { anchor: "hooked-joins.md#hooked-joins-hooks", quote: "works here, with the reading it has as a free hook." },
        { anchor: "hooked-joins.md#hooked-joins-hooks", quote: "it keeps its `m` before the seam: `em` *near* gives `zemxual`." },
        { anchor: "hooked-joins.md#hooked-joins-endings", quote: "The hook's ending and the join's ending are separate choices, written in separate places" },
        { anchor: "hooked-joins.md#hooked-joins-clause", quote: "You can tell the two apart by what follows `x`, which is a root in a prefix and only vowels and an ending in a hooked join." },
      ],
      accept: [{ text: "zexual blohahal vezuvel.", teach: true }, "zemxual blohahal vezuvel.", "zuoxual bluwen vezuvel.", { text: "zaxual bluzahal vezuvel el blohahal.", teach: true }, { text: "zawan vebal huxal blarl zayan vavobol al blohahal.", teach: true }, { text: "doxar bluwen vuzuvem.", teach: true }, { text: "zexar bledohel vehohel.", teach: true }],
      reject: [],
      differ: [["zexual blohahal vezuvel.", "zemxual blohahal vezuvel."]],
    },
    {
      // The landmark: the `bl-` word right after the hooked join (np-rules.ts, `joinLandmark`). No slot field picks out
      // a hosted `bl-` word (`notBl` is its negation only).
      id: "sentence.npJoinClose.joinLandmark",
      shape: "partner",
      summary: "a hooked join's bl- landmark",
      slots: [{ letters: ["z", "d", "b", "h"], seam: "lx" }, { letters: ["z", "d", "b", "h"], seam: "mx" }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      reads: {
        class: "detail:bound",
        classKey: "word:hookedJoin",
        classNote: "\"the hook now says which members count: the ones that stand in that relation to the landmark\": the list term's `bound`, or the blank's detail",
      },
      status: "allowed",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." },
        { anchor: "hooked-joins.md#hooked-joins", quote: "comes after the landmark: `zexual blohahal gogozel` is *every cat at the house*." },
      ],
      accept: [{ text: "zexual blohahal vezuvel.", teach: true }, "zemxual blohahal vezuvel.", "zuoxual bluwen vezuvel."],
      reject: [],
    },
    {
      // A hooked join on /ɡ/ /v/ /w/ /th/ /x/ /y/ or as a hosted `bl-` word. A hook's landmark may be a `bl-` hooked
      // join (`al blaexar bledohel`): `enforceHookedJoinWord` (enforce-word.ts) skips the row right after a hook.
      id: "hookedJoinSlot",
      shape: "word",
      rejection: "hookedJoinSlot",
      slots: [{ letters: ["z", "d", "b", "h"], notBl: true }],
      slotsList: "allowed",
      status: "open",
      note: "An adjective, act, stance, clause, or call has no set a landmark could bound.",
      message: "a hooked join goes on /z/, /d/, /b/, or /h/; not on /ɡ/, /v/, /w/, /th/, /x/, or /y/, and never as a hosted bl- word other than a hook's landmark",
      cite: { anchor: "hooked-joins.md#hooked-joins", quote: "Write the role letter, then the vowels of an extra-noun hook, then `x`, then the join, and put the hook's landmark right after the word as a `bl-` word." },
      accept: [{ text: "zexual blohahal vezuvel.", teach: true }],
      reject: ["zazozon gexual vezuvel.", "zazozon blexual vezuvel.", "zazozon vexual."],
    },
    {
      // On -l / -m the hooked join needs its landmark right after it (enforceHookedJoinLandmark: word, join and
      // hUnit sites, anywhere a hooked join stands).
      id: "hookedJoinLandmark",
      shape: "partner",
      rejection: "hookedJoinLandmark",
      slots: [{ letters: ["z", "d", "b", "h"], seam: "lx" }, { letters: ["z", "d", "b", "h"], seam: "mx" }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      status: "allowed",
      message: "a hooked join on hook -l or -m takes its landmark: the bl- word right after it",
      messageAt: "hooked-joins.md#hooked-joins",
      cite: { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "A hooked join with `r` needs a landmark that has already been named, and every other hooked join needs its `bl-` word." },
      accept: [{ text: "zexual blohahal vezuvel.", teach: true }, "zemxual blohahal vezuvel."],
      reject: ["zexual vezuvel.", "zemxual vezuvel."],
    },
    // ---- point back (hooked-joins.md#hooked-joins-point-back) ----
    {
      // `r` before the seam only on a hook whose free -r points back (parser.POINT_BACK_HOOKS).
      id: "hookedJoinPointBack",
      shape: "word",
      rejection: "hookedJoinPointBack",
      slots: [{ seam: "rx", vowels: ["a", "ao", "e", "u", "ue", "o", "ae"] }],
      slotsList: "allowed",
      status: "open",
      note: "Those hooks' **-r** is a range.",
      message: "r before the seam is a hook that points back on its own (`ar` `aor` `or` `ur` `uer` `er` `aer`)",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "The hooks that point back on their own are the ones that take `r` here." },
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "Inside a word there's no set, so those three take no `r` before the seam." },
      ],
      accept: [{ text: "zazozon vehohel el blohahal. zerxual vezuvel.", teach: true }],
      reject: ["zoerxual vezuvel.", "zuarxual vezuvel.", "zuorxual vezuvel."],
    },
    {
      id: "hookedJoinPointBackLandmark",
      shape: "partner",
      rejection: "hookedJoinPointBackLandmark",
      slots: [{ seam: "rx" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: {} },
      status: "allowed",
      message: "a hooked join on hook -r points back to the landmark in play, so no bl- word follows it",
      cite: { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "To do the same, write `r` before the seam and leave out the `bl-` word." },
      accept: [{ text: "zazozon vehohel el blohahal. zerxual vezuvel.", teach: true }],
      reject: ["zerxual blohahal vezuvel."],
    },
    {
      // A binding rule (enforce-binding.ts, bind kind `landmark`): the landmark in play is the latest one named since
      // the last goodbye; on /h/ a time one, which a free hook's `blarl` is under a time reading (`noteHookLandmarks`,
      // resolve.ts). No field holds *in play*.
      id: "hookedJoinUnbound",
      shape: "reach",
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
      shape: "reach",
      summary: "a hooked join's point-back binds the landmark already in play",
      dependsOn: "antecedent",
      slots: [{ seam: "rx" }],
      reads: { class: "link", classKey: "anaphor:landmark", classNote: "A hooked join's landmark pointing back" },
      status: "allowed",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins", quote: "the hook's `-m`, a looser relation, or its `-r` point back" },
        { anchor: "hooked-joins.md#hooked-joins-point-back", quote: "When more than one has been named, the latest one counts:" },
      ],
      noTeaching: {
        "hooked-joins.md#hooked-joins": "#hooked-joins only names the -r piece in its table; the point-back is taught at hooked-joins.md#hooked-joins-point-back, where its teaching witness stands.",
      },
      accept: [{ text: "zazozon vehohel el blohahal. zerxual vezuvel.", teach: true }],
      reject: [],
    },
    // ---- a time (hooked-joins.md#hooked-joins-time) ----
    {
      // The join part on /h/ is a bare restrictor (parser.TIME_JOINS: series + ending). `set` names the join part.
      id: "hookedJoinRestrictor",
      shape: "word",
      rejection: "hookedJoinRestrictor",
      slots: [{ letters: ["h"], set: "parser.TIME_JOINS" }],
      slotsList: "allowed",
      status: "open",
      note: "Another join bounded by a time has no reading yet.",
      message: "an /h/ hooked join's join is a bare restrictor (`al` `am` `ual` `uam` `ar` `or` `ur` `er`)",
      cite: [
        { anchor: "hooked-joins.md#hooked-joins-time", quote: "On `/h/`, the join part of a hooked join is a bare" },
        { anchor: "hooked-joins.md#hooked-joins-time", quote: "Its spelling is what follows the `h` of `hal` *never*, `ham`, `hual` *always*, `huam`, `har` *sometimes*, `her`, `hur`, or `hor`." },
        { anchor: "hooked-joins.md#hooked-joins-time", quote: "Here `huxam` is the open *never*, `ham`, with the hook `u` and the seam `x` written after its `h`." },
      ],
      accept: [{ text: "zawan vebal huxam blozulul.", teach: true }, "zawan vebal huxal blarl zayan vavobol al blohahal."],
      reject: ["zawan vebal huxoel blozulul.", "zawan vebal huxel blozulul."],
    },
    {
      // The hook part on /h/ has a time reading (parser.TIME_HOOKS: the hook with its ending). `set` names the hook part.
      id: "hookedJoinTime",
      shape: "word",
      rejection: "hookedJoinTime",
      slots: [{ letters: ["h"], set: "parser.TIME_HOOKS" }],
      slotsList: "allowed",
      status: "open",
      note: "*Away from*, *by way of*, or *over* a time has no reading a reader could guess.",
      message: "an /h/ hooked join takes a hook with a time reading: `a` `e` `u` `oe` `ue`, the looser `-m` hooks `am` `em` `oem`, or point-back `ar` `er` `ur`",
      cite: { anchor: "hooked-joins.md#hooked-joins-time", quote: "A time landmark bounds which times it covers, so the restrictor still says how often, and the hook says over which stretch." },
      accept: [{ text: "zawan vebal huxam blozulul.", teach: true }, { text: "zazozon vowurol halam blozulul. zawan vebal hurxal.", teach: true }],
      reject: ["zawan vebal hoxal blozulul.", "zawan vebal humxal blozulul.", "zawan vebal huemxal blozulul."],
    },
    // ---- a clause (hooked-joins.md#hooked-joins-clause) ----
    {
      // One row, run by two sites through `enforceAfterRow` (enforce-structure.ts: the landmark is a stand-in and the
      // join is not /h/; enforceLocks: a `bl-` stand-in after a hooked join that took no host).
      id: "hookedJoinClause",
      shape: "partner",
      rejection: "hookedJoinClause",
      slots: [{ letters: ["z", "d", "b"], seam: "lx" }, { letters: ["z", "d", "b"], seam: "mx" }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { kind: "standIn" } },
      status: "open",
      note: "No reading for a set bounded by a clause yet.",
      message: "only an /h/ hooked join takes blarl: the time the next sentence names",
      cite: { anchor: "hooked-joins.md#hooked-joins-clause", quote: "put the stand-in `blarl` after an `/h/` hooked join" },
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
} satisfies GrammarFile;
