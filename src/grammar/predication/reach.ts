// The rows of label-seams.md (the predication family): the reach vowels and label reach; what the engines do today (filled in P2 of
// grammar-tables-predication-questions).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/predication/reach.ts",
  constructions: [
    // ---- the label-reach word (`classify.ts` reads it `xFamily:scope`): root + mid-word `th` + reach vowel + ending ----
    {
      id: "word.xFamily.scope",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      reads: { class: "label", classKey: "xFamily:scope" },
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-vowels", quote: "The reach vowel says how much of a person's scenes a label such as *angry* covers, where a scene is one situation the person is in." },
        { anchor: "label-seams.md#reach-vowels", quote: "The vowel goes inside the word, after the root and a mid-word `th` and before the ending, so `onumul` *angry* with the vowel `u` is `onumuthul`." },
        { anchor: "label-seams.md#reach-vowels", quote: "The word keeps its usual role letter, so a label on `/ɡ/` is still *is ADJ*, and a verb is still the verb." },
      ],
      accept: ["zalazun gonumuthul.", "zazozon venumuthul.", "zazozon hadurothul vowurol.", "zodozethul vowurol."],
      reject: [],
    },

    // ---- the four reach vowels: trace only (`construction-trace.ts`, `scope.vowel.${stanceVowel}`); no parser rule reads them ----
    // No slot field names an `x` family's stance (reach) vowel, and `SCOPE_FEATURE_CONSTRUCTIONS` is no exported inventory, so
    // these are plain rows, one per vowel, rather than a set row.
    {
      id: "scope.vowel.a",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-vowels", quote: "Change the vowel to `a`, and the sentence is about the kind of person Alazun is:" },
        { anchor: "label-seams.md#reach-type", quote: "`tha` says you're treating someone as that type across scenes." },
        { anchor: "label-seams.md#reach-type", quote: "On a verb, the type is someone who does that act." },
      ],
      accept: ["zalazun gonumuthal.", "zalazun ganomuthal.", "zazozon venumuthal."],
      reject: [],
    },
    {
      id: "scope.vowel.e",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-vowels", quote: "From biggest to smallest, a label can cover a type across scenes, a practiced role, one relationship, or this episode." },
        { anchor: "label-seams.md#reach-relative", quote: "`the` says the label holds in one relationship: toward one other party." },
        { anchor: "label-seams.md#reach-relative", quote: "Put that party in a `bl-` word right after the word, on `/ɡ/`, `/h/`, and `/v/` alike." },
        { anchor: "label-seams.md#reach-relative", quote: "With no `bl-` word, the party is unstated:" },
      ],
      accept: ["zazozon gulayethem blalazun.", "zazozon gulayethem.", "zazozon venumuthel blalazun."],
      reject: [],
    },
    {
      id: "scope.vowel.o",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-vowels", quote: "From biggest to smallest, a label can cover a type across scenes, a practiced role, one relationship, or this episode." },
        { anchor: "label-seams.md#reach-occupation", quote: "`tho` says the label is a role the person practices." },
        { anchor: "label-seams.md#reach-occupation", quote: "On a verb, that's the act as their practice, where `thu` is one occasion." },
      ],
      accept: ["zazozon venumuthol.", "zazozon hadurothol vowurol."],
      reject: [],
    },
    {
      id: "scope.vowel.u",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-vowels", quote: "The vowel goes inside the word, after the root and a mid-word `th` and before the ending, so `onumul` *angry* with the vowel `u` is `onumuthul`." },
        { anchor: "label-seams.md#reach-occasion", quote: "`thu` keeps the label to one stretch of doing: this time, this once." },
      ],
      accept: ["zalazun gonumuthul.", "zazozon venumuthul.", "zazozon venumuthul balazun."],
      reject: [],
    },

    // ---- stacked reach: two reach vowels in a pair (trace only, as above) ----
    {
      id: "scope.vowel.ae",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-stacks", quote: "`thae` puts the label on the situation instead of the person:" },
        { anchor: "label-seams.md#reach-stacks", quote: "A `bl-` word after a `thae` word is the situation the label belongs to." },
        { anchor: "label-seams.md#reach-stacks", quote: "With no `bl-` word, the situation is the scene at hand." },
      ],
      accept: ["zalazun gonumuthael.", "zalazun gonumuthael blerulal."],
      reject: [],
    },
    {
      id: "scope.vowel.ao",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "`thao` is using the role for a purpose, and `thoe` is moving toward it:" },
      accept: ["zazozon venumuthaol."],
      reject: [],
    },
    {
      id: "scope.vowel.oe",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "`thao` is using the role for a purpose, and `thoe` is moving toward it:" },
      accept: ["zalazun venumuthoel."],
      reject: [],
    },
    {
      id: "scope.vowel.ua",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "A pair that starts with `u` reads like a join's *everything but*: `u` is every scene, and the second vowel is the one set aside, so `thua` is every time but this one:" },
      accept: ["zazozon venumuthual.", "zalazun gonumuthual."],
      reject: [],
    },
    {
      id: "scope.vowel.ue",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-stacks", quote: "With `thue`, one relationship is set aside." },
        { anchor: "label-seams.md#reach-stacks", quote: "It takes its `bl-` party the same way `the` does." },
      ],
      accept: ["zazozon gonumuthuel blalazun."],
      reject: [],
    },
    {
      id: "scope.vowel.uo",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "`thuo` sets the role aside, so the person speaks or acts as themselves:" },
      accept: ["zuwen vezuyothuol bawan."],
      reject: [],
    },

    // ---- the same vowels on a role compound, right after `w` (trace only, `role.scope.${reachVowel}`) ----
    // `role.scope.o` and `role.scope.u` are anchored on roles.md: not this file's.
    {
      id: "role.scope.a",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-type", quote: "On a [role compound](roles.md#one-time-or-a-practice) the same vowel goes after `w`: `zwazeduyol` is *a teacher type*." },
        { anchor: "label-seams.md#reach-role", quote: "A [role compound](roles.md#role-compounds) takes the same four vowels, written right after `w`." },
      ],
      accept: ["zwazeduyol veruvol."],
      reject: [],
    },
    {
      id: "role.scope.e",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "label-seams.md#reach-relative", quote: "On a [role compound](roles.md#one-time-or-a-practice) the same vowel goes after `w`: `gwezeduyol blalazun` is *is a teacher to Alazun*." },
        { anchor: "label-seams.md#reach-role", quote: "A [role compound](roles.md#role-compounds) takes the same four vowels, written right after `w`." },
      ],
      accept: ["zazozon gwezeduyol blalazun."],
      reject: [],
    },
    {
      id: "role.scope.ae",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "On a role compound the same pairs go after `w`, as the single vowels do." },
      accept: ["zazozon gwaezeduyol."],
      reject: [],
    },
    {
      id: "role.scope.ao",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "On a role compound the same pairs go after `w`, as the single vowels do." },
      accept: ["zuwen gwaozeduyol."],
      reject: [],
    },
    {
      id: "role.scope.oe",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "On a role compound the same pairs go after `w`, as the single vowels do." },
      accept: ["zalazun gwoezeduyol."],
      reject: [],
    },
    {
      id: "role.scope.ua",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "On a role compound the same pairs go after `w`, as the single vowels do." },
      accept: ["zwuazeduyol veruvol."],
      reject: [],
    },
    {
      id: "role.scope.ue",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "On a role compound the same pairs go after `w`, as the single vowels do." },
      accept: ["zazozon gwuezeduyol blalazun."],
      reject: [],
    },
    {
      id: "role.scope.uo",
      shape: "word",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-stacks", quote: "On a role compound the same pairs go after `w`, as the single vowels do." },
      accept: ["zazozon gwuozeduyol."],
      reject: [],
    },

    // ---- the pair reach's party: a hosted `/b/` after a verb with a pair reach ----
    {
      id: "sentence.vpCoordPart.B",
      shape: "placement",
      at: ["hosted"],
      slots: [{ letters: ["b"] }],
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-relative", quote: "On a verb, the `bl-` word is still the other party of the relationship." },
      accept: ["zazozon venumuthel blalazun.", "zalazun vowurethel blazozon."],
      reject: [],
    },

    // ---- where label reach goes (`enforceWord`, enforce-word.ts, on an `x` family `scope`) ----
    {
      // The letters label reach takes: the `word-slots.csv` row `label reach`, which `enforceWord` reads through `slotAllows`
      // today; the reservation row below says why each other letter takes none.
      id: "labelReachSlot",
      shape: "word",
      rejection: "labelReachSlot",
      slots: [{ letters: ["g", "z", "d", "b", "v", "h"] }],
      slotsList: "allowed",
      status: "allowed",
      cite: { anchor: "label-seams.md#reach-vowels", quote: "Mid-word `th` with a reach vowel goes on `/ɡ/`, `/z/`, `/d/`, `/b/`, `/v/`, and `/h/`, on a content root." },
      accept: [
        "zalazun gonumuthul.",
        "zodozethul vowurol.",
        "zazozon dodozethul vayebel.",
        "zazozon vowurol bodozethul.",
        "zazozon venumuthul.",
        "zazozon hadurothul vowurol.",
      ],
      reject: ["zalazun vowurol wowurothul.", "zalazun vowurol thowurothul.", "zalazun xowurothul.", "zalazun vowurol yowurothul."],
    },

    // ---- reservation rows: the hand entries of unassigned-reserved.md § Label reach and § Role compounds (label-reach half) ----
    {
      id: "reserved.labelReachSlot",
      shape: "word",
      rejection: "labelReachSlot",
      predicate: "enforceWord",
      slots: [{ letters: ["w", "th", "x", "y"], set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope" }],
      status: "open",
      note: "Label reach labels a content word, and these slots hold a degree, a stance, a topic or a call; on a sake root the `th` spot is the sake's own stance.",
      advice: "Put the reach on the content word it labels (`gonumuthul`).",
      cite: { anchor: "label-seams.md#reach-vowels", quote: "Mid-word `th` with a reach vowel goes on `/ɡ/`, `/z/`, `/d/`, `/b/`, `/v/`, and `/h/`, on a content root." },
      accept: [],
      reject: ["wowurothul", "thowurothul", "zalazun vowurol wowurothul.", "zalazun vowurol thowurothul."],
    },
    {
      // The code tests the left root against the special pronouns (`rolePronounRoots()`); no slot field names it. The first
      // cite places the row with the § Role compounds hand entry it replaces half of; the second states the rule.
      id: "reserved.labelReachStem",
      shape: "predicate",
      rejection: "labelReachStem",
      predicate: "enforceWord",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "scope", endings: ["n"] }],
      status: "open",
      note: "A special pronoun is neither an event nor a label.",
      advice: "Put the reach on a content word.",
      cite: [
        { anchor: "label-seams.md#reach-role", quote: "A [role compound](roles.md#role-compounds) takes the same four vowels, written right after `w`." },
        { anchor: "label-seams.md#reach-vowels", quote: "A [special pronoun](pronouns.md#special-pronouns) with `-n`, such as `uwen` *I*, takes none, because the seam (the mid-word `th` with its reach vowel) labels a content word." },
        { anchor: "label-seams.md#reach-vowels", quote: "Its root on `-l` is an ordinary word and takes one as usual (`zuwethul`, *a microphone, this time*)." },
      ],
      accept: ["zuwethul vowurol."],
      reject: ["zuwethun gelazem.", "zuwethun vowurol.", "zuwethun"],
    },
  ],
  prose: {
    judged: ["label-seams.md"],
    noise: [
      { anchor: "label-seams.md#how-far-a-label-reaches", quote: "Two reach vowels can also stack in a pair, for a reach like *every time but this one*.", why: "the page's preamble glosses a stacked reach; no form is ruled out" },
      { anchor: "label-seams.md#reach-vowels", quote: "A label with no reach vowel says nothing about how far it reaches:", why: "says what a bare label means; no form is ruled out" },
      { anchor: "label-seams.md#reach-vowels", quote: "To say *when* that claim counts (*only at school*, *always except when it rains*), add a [restrictor](restrictors.md), a word such as *only when* or *always* that says on which occasions the claim holds.", why: "English restrictors as examples, pointing to the restrictor page; no form is ruled out" },
      { anchor: "label-seams.md#reach-vowels", quote: "**Compare with:** `hual` / `wual` says the claim holds at every time.", why: "glosses a restrictor for comparison; no form is ruled out" },
      { anchor: "label-seams.md#reach-vowels", quote: "`wual gwozeduyol` is the practiced role at every time, and `ganomuthal` is the type-claim.", why: "glosses two forms for comparison; no form is ruled out" },
      { anchor: "label-seams.md#reach-stacks", quote: "It never means refusing the role, or *fake teacher*.", why: "a reading gloss of `thuo`; no form is ruled out" },
      { anchor: "label-seams.md#reach-stacks", quote: "It claims no cause.", why: "a reading gloss of the `bl-` word after `thae`; no form is ruled out" },
    ],
    pending: [
      { anchor: "label-seams.md#reach-role", quote: "A role word takes no `th` seam after its stem: its reach is written once, at the front.", why: "the parser gives no word for `zwazuduyethel` and raises no id; the closed § Role compounds entry is the roles batch's" },
    ],
  },
} satisfies GrammarFile;
