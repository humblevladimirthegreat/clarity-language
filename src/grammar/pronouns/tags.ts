// The rows of tag-pronouns.md (the pronouns family): the tag pronouns; what the engines do today (filled in P2 of
// grammar-tables-compounds-pronouns). The four bound-tag rejections (`tagConstantBound`, `tagBoundExpired`,
// `tagBoundRebind`, `tagNegatedEvery`) are rows of joins/universals.ts, anchored on universals-domains.md#bound-tags.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/pronouns/tags.ts",
  constructions: [
    // ---- naming with a tag (tag-pronouns.md#naming-with-a-tag) ----
    // A tag word: role letter + `w` + tag vowels + ending (word.peggy, family `tag`); the reader keys it
    // `wordFamily:tag` (read-context.ts). The word's shape is the word grammar's: the row states the reading.
    {
      id: "word.family.tag",
      shape: "word",
      summary: "tag pronoun (role letter + w + tag vowel)",
      reads: { class: "link", classKey: "wordFamily:tag", classNote: "Assigns a tag, or recalls one through `anaphor:tag`" },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Write the role letter, `w`, a tag vowel, and an ending." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A role pointer has a consonant after `wu` (`zwuzer`), and a tag has only vowels between `w` and its ending (`zwur`)." },
      ],
      accept: ["zwal vowurol.", "zodozel zwal vowurol. zwar veruvol.", "zwal vowurol. bwul.", "zwaon vowurol."],
      reject: [],
    },
    // A tag `-l`, or a single tag `-n` with no plural (`tokens.ts`, `TAG_BY_POS`), standing on its own or after its
    // phrase; `classes.ts` maps `tagAssign` to `wordFamily:tag`. No slot field says *not plural* or *one tag vowel*.
    {
      id: "token.tagAssign",
      shape: "placement",
      summary: "bare tag -l or -n: names the phrase before it, or a new referent",
      slots: [{ letters: ["z", "d", "b"], endings: ["l", "n"] }],
      reads: { class: "link", classKey: "wordFamily:tag" },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Write the role letter, `w`, a tag vowel, and an ending." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "With no phrase before it, a tag with `-l` brings in someone new as a placeholder, as in *suppose A tells O*:" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-l` right after a phrase in the same role names that phrase." },
      ],
      accept: ["zwal vezuyol bwol. zwor dugedel vozedal.", "zwan vezuyol bwon. zwon dugedel vozedal.", "zodozel zwal vowurol."],
      reject: [],
    },
    // A tag right after the phrase it names, in one package (`package-rules.ts`, `LABEL: "tag"`; the `Tag` and
    // `NounTagged` variants, np-rules.ts); the reader links it `slot:tag` (read-terms.ts).
    {
      id: "sentence.npPackage.tag",
      shape: "placement",
      summary: "tag -l, or a pseudonym -n, naming the noun before it",
      placement: {
        scope: "clause",
        positions: [
          { name: "phrase", slot: { letters: ["z", "d", "b"] }, min: 1, max: 1 },
          { name: "tag", slot: { letters: ["z", "d", "b"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "link", classKey: "slot:tag", classNote: "After a `zual` / `zuam` / `zul` fence it binds (`universals-domains.md#bound-tags`)" },
      solve: {
        takes: ["slot:tag"],
        rules: [],
        noRule: true,
        table: {
          row: 36,
          title: "Tags (R4d-4)",
          keys: "`slot:tag` (link)",
          anchors: "`tag-pronouns.md#naming-with-a-tag`, `universals-domains.md#bound-tags`",
          program: "The tagged phrase takes its own row (a name, a first mention, a list term, row 8's template); a recall binds through its anaphor link. The tag goes to the notes once the reading is written",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-l` right after a phrase in the same role names that phrase." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "After a person phrase in the same role (`zeyel`, or a kin or role noun), `zwan` assigns the way `zwal` does, so `zeyel zwan` is *a person, call her A*:" },
      ],
      accept: ["zodozel zwal vowurol.", "zeyel zwan vowurol.", "zazozon zwal vowurol. zwarx veruvol.", "zodozelx zwal vowurol."],
      reject: [],
    },
    // A tag after an ordinary list's join word names the whole group (`np-rules.ts`, `groupTag`, the `Tagged` end);
    // a new tag listed first is an item of its own.
    {
      id: "sentence.npCoordPart.groupTag",
      shape: "placement",
      summary: "tag -l naming a closed list",
      placement: {
        scope: "list",
        positions: [
          { name: "items", slot: { letters: ["z", "d", "b"] }, min: 1 },
          { name: "join", slot: { set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
          { name: "tag", slot: { letters: ["z", "d", "b"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "link", classKey: "slot:tag" },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-l` right after a phrase in the same role names that phrase." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "After an ordinary list's join word, a tag names the whole group: `zodozel zogozel zam zwal` is *a dog and a cat, call them A*." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag that brings in someone new goes first when it's listed with something else, because after an item it would name that item: `zwal zodozel zam` is *A and a dog*." },
      ],
      accept: ["zodozel zogozel zam zwal vowurol.", "zwal zodozel zam vowurol.", "zodozel zwal zogozel zwol zam vowurol."],
      reject: [],
    },
    // A recall binds to the latest assignment of its tag (resolve.ts, `ctx.tags`); a `-n` recalls while a `zwan`
    // holds the tag, and each letter of a free pair on `-n` then recalls its own person.
    {
      id: "resolve.tag.bound",
      shape: "reach",
      summary: "tag pronoun: assigned to a phrase, or recalling or sharing an assigned one",
      reach: "antecedent",
      reads: { class: "link", classKey: "anaphor:tag" },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "`zwar` resumes `zwal`, so it picks the latest `zwal`, which is the one that assigned the tag." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A name means the same one every time, so the same word brings the person in and recalls them." },
        { anchor: "tag-pronouns.md#tag-pairs", quote: "Every pair does this, and each letter then recalls its own person:" },
      ],
      accept: [
        "zodozel zwal vowurol. zogozel zwal veruvol. zwar vehohel.",
        "zwanx vowurol. zwan dodozel vayebel.",
        "zwaon vowurol. zwan dwon vayebel.",
        "zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwar vowurol.",
        "zodozel zwal zogozel zwol zam vowurol. zwaor veruvol.",
      ],
      reject: [],
    },
    // A tag `-r` or `-m` with no assignment earlier in the conversation (`enforceBindings`, enforce-binding.ts, on
    // resolve's antecedent): `bind` reads the binding, and an unbound `-l` assigns.
    {
      id: "tagUnbound",
      shape: "reach",
      rejection: "tagUnbound",
      reach: "antecedent",
      bind: { kind: "tag", state: "unbound" },
      slots: [{ notEndings: ["l"] }],
      status: "allowed",
      message: "a tag -r or -m needs that tag assigned earlier in the conversation (`zodozel zwal`, or `zwal` alone); -m also needs an earlier event it took part in (for a pair, one event both took part in)",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag has no reading like that." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-r` or `-m` and no assignment earlier in the conversation is not a sentence." },
      ],
      accept: ["zwal vowurol. zwar veruvol.", "zazozon zwal dalazun vabuvul. zahelan dwam vayebel."],
      reject: ["zwar vowurol.", "zwam vowurol.", "zwal vowurol. zwaor veruvol.", "zwal vowurol. dwaom vayebel."],
    },
    // A bare tag `-n`, a pair or `-x` on `-n`, over a tag a `-l` holds (`enforceBindings`, on resolve's
    // `placeholderHeld`).
    {
      id: "tagNameHeld",
      shape: "reach",
      rejection: "tagNameHeld",
      reach: "antecedent",
      bind: { kind: "tag", state: "nameHeld" },
      status: "closed",
      decision: "D-70",
      advice: "Assign with a phrase (`zeyel zwan`), or recall with `-r`.",
      message: "a bare tag -n (`zwan`, and `zwaon`, `zwanx`) introduces a pseudonym on a free tag and recalls one a `zwan` holds, so it cannot stand where a -l assignment holds the tag; to move the tag to a real person, assign with a phrase (`zeyel zwan`), or recall with -r",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "While a `-l` holds A, bare `zwan` is not a sentence, so it never reads as a recall of someone else." },
        { anchor: "tag-pronouns.md#tag-pairs", quote: "While a `-l` holds either tag, a pair on `-n` is not a sentence either, like a bare `zwan`." },
      ],
      accept: ["zodozel zwal vowurol. zeyel zwan vayebel.", "zodozel zwal vowurol. zwar vayebel."],
      reject: ["zodozel zwal vowurol. zwan vayebel.", "zodozel zwal vowurol. zwaon vayebel.", "zodozel zwal vowurol. zwanx veruvol."],
    },
    // ---- the tag word (`enforceTag`, enforce-word.ts, runs these two rows in this order) ----
    // The letters a tag fills; a `gl-` word has the letter `g`, and a word with no letter is rejected too.
    {
      id: "tagSlot",
      shape: "word",
      rejection: "tagSlot",
      slots: [{ letters: ["z", "d", "b"] }],
      slotsList: "allowed",
      status: "allowed",
      message: "a tag pronoun fills /z/, /d/, or /b/; to call someone or return to them as the topic, use their name",
      cite: { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Tags fill `/z/`, `/d/`, and `/b/` only." },
      accept: ["zwal vowurol. dwar vayebel.", "zwal vowurol. bwul."],
      reject: ["zwal vowurol. vwar.", "zwal vowurol. glwar.", "ywar vowurol."],
    },
    // The endings a tag takes. The word grammar gives a tag no other ending than these and the stand-in endings
    // `-rl` / `-rm` / `-rn` (word.peggy).
    {
      id: "tagEnding",
      shape: "word",
      rejection: "tagEnding",
      slots: [{ endings: ["l", "r", "m", "n"] }],
      slotsList: "allowed",
      status: "allowed",
      message: "a tag pronoun takes -l (assign), -r (recall), -m (share), or -n (a pseudonym)",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Write the role letter, `w`, a tag vowel, and an ending." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "The ending says what you're doing with the tag." },
      ],
      accept: ["zwal vowurol. zwar veruvol.", "zwal vowurol. zwam veruvol.", "zwanx vowurol."],
      reject: ["zwal vowurol. zwarl veruvol.", "zwal vowurol. zwarn veruvol."],
    },
    // ---- reservations: the tag word ----
    // Why each other letter takes no tag: the two hand statuses take a row each.
    {
      id: "reserved.tagSlot.yx",
      shape: "word",
      rejection: "tagSlot",
      slots: [{ letters: ["y", "x"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-24",
      advice: "To call someone, use their name (`yalazun`).",
      cite: { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Tags fill `/z/`, `/d/`, and `/b/` only." },
      accept: ["yalazun.", "zwal vowurol. bwul."],
      reject: ["ywar vowurol.", "xwar."],
    },
    {
      id: "reserved.tagSlot.other",
      shape: "word",
      rejection: "tagSlot",
      slots: [{ letters: ["v", "g", "h", "w", "th"] }],
      slotsList: "rejected",
      status: "open",
      note: "As for a role pointer: a tag points at a participant, and only `/z/`, `/d/`, `/b/` hold one.",
      advice: "Put the tag on `/z/`, `/d/` or `/b/`.",
      cite: { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Tags fill `/z/`, `/d/`, and `/b/` only." },
      accept: ["zwal vowurol. dwar vayebel."],
      reject: ["zwal vowurol. vwar.", "zwal vowurol. gwar.", "zwal vowurol. hwar.", "zwal vowurol. wwar.", "zwal vowurol. thwar.", "zwal vowurol. glwar."],
    },
    // The stand-in endings `-rl` / `-rm` on a tag; no sentence of the page states the four endings as the only ones.
    {
      id: "reserved.tagEnding",
      shape: "word",
      rejection: "tagEnding",
      slots: [{ endings: ["rl", "rm"] }],
      slotsList: "rejected",
      status: "open",
      note: "No job yet.",
      advice: "Use `-l`, `-r`, `-m` or `-n`.",
      site: "tag-pronouns.md#naming-with-a-tag",
      accept: ["zwal vowurol. zwar veruvol."],
      reject: ["zwal vowurol. zwarl veruvol.", "zwal vowurol. zwarm veruvol."],
    },
    // `-x` on a tag `-l` or `-m`; the site (`enforceTag`, a tag family) chooses the word and runs this row.
    {
      id: "tagPlural",
      shape: "word",
      rejection: "tagPlural",
      slots: [{ endings: ["l", "m"], plural: true }],
      slotsList: "rejected",
      status: "open",
      note: "A share is a part, not a set; a group is tagged through its plural phrase.",
      advice: "Tag the plural phrase (`zodozelx zwal`).",
      message: "a tag takes -x only on -r or -n (`zwarx`, `zwanx`, A and associates); to tag a group, tag its plural phrase (`zodozelx zwal`)",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "`-x` goes only on `-r` and `-n`." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A share is a part, not a set, so `-m` takes no `-x`." },
      ],
      accept: ["zodozelx zwal vowurol.", "zodozel zwal vowurol. zwarx veruvol.", "zwanx vowurol."],
      reject: ["zwalx vowurol.", "zazozon zwal vowurol. zahelan dwamx vayebel."],
    },
    // `-x` on a tag pair `-m` (`enforceTag`, as for one tag).
    {
      id: "reserved.tagPairPlural",
      shape: "word",
      rejection: "tagPlural",
      slots: [{ endings: ["m"], tagVowels: 2, plural: true }],
      slotsList: "rejected",
      status: "open",
      note: "As on any share: a share is a part, not a set.",
      advice: "Write the pair's share with no `-x` (`zwaom`).",
      cite: { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A share is a part, not a set, so `-m` takes no `-x`." },
      accept: ["zodozel zwal zogozel zwol zam vowurol. zazozon dwaom vayebel."],
      reject: ["zodozel zwal zogozel zwol zam vowurol. zwaemx veruvol."],
    },
    // A tag on a word that is already a fixed pronoun (`enforceTagHost`, enforce-structure.ts): the host is the
    // package head, not the adjacent word, and no slot names a topic pronoun or a tag, so the predicate names the code.
    {
      id: "tagPronoun",
      shape: "partner",
      rejection: "tagPronoun",
      slots: [{ letters: ["z", "d", "b"] }],
      predicate: "enforceTagHost",
      partner: { side: "before", need: "forbidden", adjacent: false, slot: { set: "closed.pronoun" } },
      status: "open",
      note: "It already has one short form, and a second label for the same pronoun would only rename it.",
      advice: "Leave the pronoun untagged; a resume or a role pointer takes a tag.",
      message: "a tag names a phrase that is not already a fixed pronoun: never a special (uwen, awan, ayan), generic, or topic pronoun, or another tag; a resume or role pointer takes one",
      cite: { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A word that is already a pronoun with one fixed form takes no tag: the [special pronouns](/pronouns#special-pronouns), which name people by their part in this conversation, the generic pronoun, a topic pronoun, and a tag itself." },
      accept: ["zodozel vowurol. zodozer zwol veruvol."],
      reject: ["zuwen zwal vowurol.", "zalen zwal vowurol.", "zwal vowurol. zwar zwel vowurol."],
    },
    // ---- two tags at once (tag-pronouns.md#tag-pairs) ----
    // A tag pair on `-l` (`enforceTag`): `tagVowels` counts the tag vowels.
    {
      id: "tagPairAssign",
      shape: "word",
      rejection: "tagPairAssign",
      slots: [{ endings: ["l"], tagVowels: 2 }],
      slotsList: "rejected",
      status: "open",
      note: "After a two-item list it could tag the items in order or the group as one, so neither reading is guessable.",
      advice: "Assign each tag on its own (`zodozel zwal zogozel zwol zam`).",
      message: "a tag pair never names a phrase: on -r or -m it recalls or shares two tags already assigned (`zwaor`), and on -n it brings in or recalls two pseudonyms (`zwaon`); assign each tag on its own (`zodozel zwal zogozel zwol zam`)",
      cite: { anchor: "tag-pronouns.md#tag-pairs", quote: "A pair never names a phrase: to tag two things, tag each one (`zodozel zwal zogozel zwol zam`), or tag the group as one (`zodozel zogozel zam zwal`)." },
      accept: ["zodozel zwal zogozel zwol zam vowurol. zwaor veruvol."],
      reject: ["zodozel zogozel zam zwael vowurol."],
    },
    // A pair on `-n` with one tag free and one held by a `zwan` (`enforceBindings`, on resolve's `pairMixed`).
    {
      id: "tagPairMixed",
      shape: "reach",
      rejection: "tagPairMixed",
      reach: "antecedent",
      bind: { kind: "tag", state: "pairMixed" },
      status: "closed",
      decision: "D-74",
      advice: "Recall the one and tag the other (`zwan zeyel zwon zam`).",
      message: "a pair on -n (`zwaon`) introduces two people when both tags are free and recalls two when a `zwan` holds each; with one tag held and one free the listener cannot tell which, so name the new person alone (`zeyel zwon`) and recall the other (`zwan`)",
      cite: { anchor: "tag-pronouns.md#tag-pairs", quote: "The two tags of a pair on `-n` must be in the same state." },
      accept: ["zwan zeyel zwon zam vowurol.", "zwaon vowurol. zwaon veruvol."],
      reject: ["zeyel zwan vowurol. zwaon veruvol.", "zwan vowurol. zwaon veruvol."],
    },
  ],
  prose: {
    judged: ["tag-pronouns.md"],
    noise: [
      { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "The vowels work differently too: in a role pointer the vowel says where to look, and in a tag it's only the label you chose.", why: "It gives the meaning of the vowels; it states no rule on forms." },
      { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Roots start with a vowel, so a consonant right after the role letter, or after the `l` of a [hosted](/clause#extra-nouns) `bl-` word, is always a marker: `r` starts a [number word](/numbers), and `w` followed by vowels and an ending is a tag.", why: "The word grammar's shape (word.peggy), which no row of this batch states." },
      { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Use a tag when the person or thing has no name, when its stem is a long compound, when you're talking about two of the same kind, or when a role pointer would pick someone newer.", why: "Usage advice; it states no rule on forms." },
      { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "An ordinary resume with no earlier match can mean the one you both know, which is why `zodozer` can open a conversation.", why: "It contrasts plain resumes, whose rows are on pronouns.md." },
      { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A placeholder stands for no one in particular: `zwal` is *suppose A*, a variable.", why: "It gives a meaning; it states no rule on forms." },
      { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "And `zwan` is always the tag and never someone's name, as no root begins with `w`.", why: "The word grammar's shape (word.peggy), which no row of this batch states." },
    ],
    pending: [
      { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A pseudonym names people only.", why: "The engine accepts `-n` on a non-person phrase (`zodozel zwan vowurol.`), and no reading class marks a person phrase." },
    ],
  },
} satisfies GrammarFile;
