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
        { anchor: "tag-pronouns.md#tag-pairs", quote: "To refer to two tagged people or things together (*A and O*) in one word, stack their two tag vowels." },
      ],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", saidBy: "tagSlot" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "Vowels `a`{data-form=form.vowelSeries.open} `o`{data-form=form.vowelSeries.back} `e`{data-form=form.vowelSeries.front} `u`{data-form=form.vowelSeries.close} = tags A O E U; assign in that order by default, skipping allowed; the vowel is only a label.", name: "vowels-tags-o" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "Tag = only vowels after `w`{data-form=form.wordMark.roleMarker} (`zwur`); role pointer = `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close} + consonant (`zwuzer`).", name: "tag-only-vowels" },
        { anchor: "tag-pronouns.md#tag-pairs", says: "pair = role letter + the tag mark + two stacked tag vowels + ending (`zwaor` = A and O): one word for two tagged people or things together.", name: "pair-role-letter" },
        { anchor: "tag-pronouns.md#tag-pairs", says: "Six stacks, one spelling each whichever tag you name first: `zwaor` A+O (the everyday pair), `zwaer` A+E, `zwoer` O+E, `zwuar` U+A, `zwuor` U+O, `zwuer` U+E (`u`{data-form=form.vowelSeries.close} first, otherwise `a`{data-form=form.vowelSeries.open} before `o`{data-form=form.vowelSeries.back} before `e`{data-form=form.vowelSeries.front}).", name: "six-stacks-one" },
      ],
      accept: [{ text: "zwal vowurol.", teach: true }, "zodozel zwal vowurol. zwar veruvol.", "zwal vowurol. bwul.", { text: "zeyel zwan deyel dwon vezuyol. zwaon vowurol.", teach: true }, "zwel vowurol. zwer veruvol."],
      // A pair has one spelling: `zwoar` is no word (word.peggy).
      reject: ["zodozel zwal zogozel zwol zam vowurol. zwoar veruvol."],
      choose: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", name: "leave-it-out", picks: [{ form: "no tag", when: "a name does the job (`zazozor` resumes from anywhere)" }, { form: "a tag", when: "something with no name, a long compound stem, two of the same kind, or where a role pointer would pick someone newer" }] },
      ],
    },
    // A tag `-l`, or a single tag `-n` with no plural (`tokens.ts`, `TAG_BY_POS`), standing on its own or after its
    // phrase; `classes.ts` maps `tagAssign` to `wordFamily:tag`. A bare `-n` only recalls (resolve.ts, `considerTag`).
    // No slot field says *not plural* or *one tag vowel*.
    {
      id: "token.tagAssign",
      shape: "placement",
      summary: "tag -l or -n: names the phrase before it; a bare -l, a new referent",
      slots: [{ roles: ["subject", "object", "extraNoun"], endings: ["concrete", "named"] }],
      reads: { class: "link", classKey: "wordFamily:tag" },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Write the role letter, `w`, a tag vowel, and an ending." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "With no phrase before it, a tag with `-l` brings in someone new as a placeholder, as in *suppose A tells O*:" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-l` right after a phrase in the same role names that phrase." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "With no phrase before it, `zwalx` brings in a group as a placeholder, as `-lx` does on a noun: *some new ones, call them A*." },
      ],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} with no phrase = a placeholder, someone new, no one in particular: `zwal vezuyol bwol. zwor dugedel vozedal.` `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} recalls = whole-stem resume of the latest `zwal`; it stays on its referent where a role pointer picks the latest: `zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwar vowurol.` = the dog walks; `zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwuzer vowurol.` = the cat walks." },
      ],
      accept: [{ text: "zwal vezuyol bwol. zwor dugedel vozedal.", teach: true }, { text: "zeyel zwan vezuyol beyel bwon. zwon dugedel vozedal.", teach: true }, { text: "zodozel zwal vowurol.", teach: true }, { text: "zwalx vowurol.", teach: true }],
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
          { name: "phrase", slot: { roles: ["subject", "object", "extraNoun"] }, min: 1, max: 1 },
          { name: "tag", slot: { roles: ["subject", "object", "extraNoun"] }, min: 1, max: 1 },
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
      truth: [
        { says: "{K:z} zwal {P}.", truth: { any: "X", of: "K", holds: { does: "P", who: "X" } }, cite: { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-l` right after a phrase in the same role names that phrase." }, granted: { truth: { any: "X", of: "K", holds: { isA: "K", who: "X" } }, cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "Whoever asks about *a cat* speaks of it as being there, so after *every cat sits* the answer to *does a cat sit?* is *yes*, and once the talk says that there is no cat, it's *no*." } } },
        { says: "{A} zwal {P}. zwar {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "A" }] }, cite: { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "With `-l` after a phrase you assign the tag, and with `-r` you bring the tagged one back." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-l` right after a phrase in the same role names that phrase." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "You assign it the way you assign `-l`, right after a person phrase in the same role (`zeyel`, or a kin or role noun), so `zeyel zwan` is *a person, call her A*." },
        // A pseudonym on a thing is odd for what the word means, which no lexical class tells apart, so the form parses.
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "On a company, a town, or a dog, `zwan` is odd: `zodozel zwan` treats the dog as someone with a name to keep back." },
      ],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} right after a same-role phrase (noun + `/ɡ/` describers, name, resume, role pointer) assigns: `zodozel zwal`; a resume too (`dodozer dwol`).", name: "right-after-same" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = pseudonym: one real person, name kept back; for people; on a thing it is odd, the thing treated as someone with a name to keep back (`zodozel zwan`), so company, town, dog → `zwal`.", name: "pseudonym-one-real" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "Assigned like `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, after a person phrase (`zeyel zwan` = a person, call her A); bare `zwan` only recalls, like `zwar` (no assignment earlier = not a sentence); `zwar` recalls a pseudonym too; `zwan` is never a name.", name: "assigned-like-after" },
      ],
      accept: [
        { text: "zodozel zwal vowurol.", teach: true },
        { text: "zeyel zwan vowurol.", teach: true },
        "zodozel zwan vowurol.",
        { text: "zazozon zwal vowurol. zwarx veruvol.", teach: true },
        "zodozelx zwal vowurol.",
        "zodozel guzemel zwal vowurol.",
        "zodozel vowurol. zogozel dodozer dwol vayebel.",
        "zodozel vowurol. zwuzer zwal veruvol.",
      ],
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
          { name: "items", slot: { roles: ["subject", "object", "extraNoun"] }, min: 1 },
          { name: "join", slot: { set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
          { name: "tag", slot: { roles: ["subject", "object", "extraNoun"] }, min: 1, max: 1 },
        ],
      },
      reads: { class: "link", classKey: "slot:tag" },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-l` right after a phrase in the same role names that phrase." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "After an ordinary list's join word, a tag names the whole group: `zodozel zogozel zam zwal` is *a dog and a cat, call them A*." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag that brings in someone new goes first when it's listed with something else, because after an item it would name that item: `zwal zodozel zam` is *A and a dog*." },
        { anchor: "universals-domains.md#bound-tags", quote: "After an ordinary list, a tag still names the whole group (`zodozel zogozel zam zwal` is *a dog and a cat, call them A*), and *all of them together* stays [collective `-x`](/plurality) on the verb." },
      ],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "Lists: inside a join fence a tag names the item right before it (`zodozel zwal zogozel zwol zam`); after an ordinary list's join word, the whole group (`zodozel zogozel zam zwal`); after a `zual`, `zuam`, or `zul` fence, each member in turn, lasting to the end of its sentence and the sentences its stand-ins point to; a new tag in a list goes first (`zwal zodozel zam`)." },
        { anchor: "universals-domains.md#bound-tags", saidBy: "tagConstantBound#after-ordinary-list (src/grammar/joins/universals.ts)" },
      ],
      accept: ["zodozel zogozel zam zwal vowurol.", "zwal zodozel zam vowurol.", "zodozel zwal zogozel zwol zam vowurol.", { text: "zodozel zogozel zam zwal", teach: true }],
      reject: [],
    },
    // A recall binds to the latest assignment of its tag (resolve.ts, `ctx.tags`); a bare `-n` recalls as `-r` does.
    {
      id: "resolve.tag.bound",
      shape: "binding",
      summary: "tag pronoun: assigned to a phrase, or recalling or sharing an assigned one",
      anaphor: { kind: "tag", side: "bound" },
      reads: { class: "link" },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "`zwar` resumes `zwal`, so it picks the latest `zwal`, which is the one that assigned the tag." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "After that, `zwan` alone recalls her, the way `zwar` does:" },
        { anchor: "tag-pronouns.md#tag-pairs", quote: "On `-n`, `zwaon` recalls two people you named with `-n`, both together, as `zwaor` does." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "`zwar` recalls a pseudonym too." },
      ],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", saidBy: "token.tagAssign" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "A newer `zwal`, or a phrase + `zwan`, reassigns A.", name: "newer-or-phrase" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", saidBy: "sentence.npPackage.tag#assigned-like-after" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = share: A's part in the latest earlier sentence where A filled a part, any role; `zwam` picks the event by who, `zwuzem` by role: `zazozon zwal dalazun vabuvul. zahelan vowurol. zalazun dwam vayebel.` = what A did (the punch) vs `zazozon zwal dalazun vabuvul. zahelan vowurol. zalazun dwuzem vayebel.` = what Ahelan did.", name: "share-s-part" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "A tag lasts until reassigned or a goodbye: distance, a topic change and a dependent don't end it; a quote keeps its own tags.", name: "tag-lasts-until" },
        { anchor: "tag-pronouns.md#tag-pairs", says: "`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = both together: `zodozel zwal zogozel zwol zam vowurol. zwaor veruvol.` says what `zodozel zwal zogozel zwol zam vowurol. zwar zwor zam veruvol.` says.", name: "both-together-says" },
        { anchor: "tag-pronouns.md#tag-pairs", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`zwaon`) = recalls two pseudonyms together, as `zwaor` does (`zeyel zwan deyel dwon vezuyol. zwaon vowurol.`); both tags must already be assigned.", name: "recalls-two-pseudonyms" },
      ],
      accept: [
        { text: "zodozel zwal vowurol. zogozel zwal veruvol. zwar vehohel.", teach: true },
        { text: "zeyel zwan vowurol. zwanx vehohel. zwan dodozel vayebel.", teach: true },
        { text: "zeyel zwan deyel dwon vezuyol. zwaon vowurol.", teach: true },
        "zodozel zwal vowurol. zwan vayebel.",
        { text: "zwalx vowurol. zwar veruvol.", teach: true },
        { text: "zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwar vowurol.", teach: true },
        { text: "zodozel zwal zogozel zwol zam vowurol. zwaor veruvol.", teach: true },
        "zodozel zwal vowurol. zeyel zwan veruvol. zwar vehohel.",
        "zeyel zwan vowurol. zwar veruvol.",
        "zazozon zwal dalazun vabuvul. zahelan vowurol. zalazun dwam vayebel.",
        "zwal vowurol. zodozel vehohel. zogozel veruvol. zwar vezuvel.",
        "zwal vowurol. xazozon zalen veruvol. zwar vezuvel.",
        "zazozon vayebel darl zodozel zwal vowurol. zwar veruvol.",
        "zodozel zwal zogozel zwol zam vowurol. zwar zwor zam veruvol.",
      ],
      reject: [],
    },
    // A tag `-r`, `-m` or a bare `-n` with no assignment earlier in the conversation (`enforceBindings`, enforce-binding.ts, on
    // resolve's antecedent): `bind` reads the binding, and an unbound `-l` assigns.
    {
      id: "tagUnbound",
      shape: "binding",
      anaphor: { kind: "tag", side: "unbound" },
      dependsOn: "antecedent",
      slots: [{ notEndings: ["concrete"] }],
      status: "allowed",
      message: "a tag -r, -m or a bare -n needs that tag assigned earlier in the conversation (`zodozel zwal`, `zwal` alone, or `zeyel zwan` for a pseudonym); -m also needs an earlier event it took part in (for a pair, one event both took part in)",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag has no reading like that." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-r` or `-m` and no assignment earlier in the conversation is not a sentence." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A bare `zwan` never brings anyone in: like `zwar`, it is not a sentence with no assignment earlier in the conversation." },
        { anchor: "spans-as-words.md#span-noun", quote: "A [tag](tag-pronouns.md#naming-with-a-tag), the label you choose for a person or thing, does not hold outside a cite or an aside it was assigned in, and a pointer outside never reaches a word inside one." },
        { anchor: "tag-pronouns.md#tag-pairs", quote: "On every ending, both tags must already be assigned." },
      ],
      agentText: [
        { anchor: "spans-as-words.md#span-noun", saidBy: "pointerUnbound#tag-assigned-inside (src/grammar/pronouns/pointers.ts)" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "Tag `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} with no assignment earlier in the conversation = not a sentence (no \"one you both know\" reading)." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", saidBy: "sentence.npPackage.tag#assigned-like-after" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", saidBy: "resolve.tag.bound#tag-lasts-until" },
        { anchor: "tag-pronouns.md#tag-pairs", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`zwaom`) = their parts in the latest earlier event both took part in.", name: "their-parts-in" },
        { anchor: "tag-pronouns.md#tag-pairs", says: "On `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} both tags must already be assigned.", name: "on-and-both" },
      ],
      noTeaching: {
        "spans-as-words.md#span-noun": "The section states in prose that a tag assigned inside a cite or an aside does not hold outside it, with no tag among its examples; tag-pronouns.md#naming-with-a-tag shows the row's witnesses.",
      },
      accept: [
        "zwal vowurol. zwar veruvol.",
        { text: "zazozon zwal dalazun vabuvul. zahelan dwam vayebel.", teach: true },
        { text: "zodozel zwal zogozel zwol zam vowurol. zwaor veruvol.", teach: true },
        "zodozel zwal zogozel zwol zam vowurol. zazozon dwaom vayebel.",
      ],
      reject: [
        "zazozon d[zodozel zwal vowurol] vezuyol. zwar veruvol.",
        "zazozon vowurol th(zodozel zwal vezuvel). zwar veruvol.",
        "zwar vowurol.",
        "zwam vowurol.",
        "zwan vowurol.",
        "zwaon vowurol.",
        "zwal vowurol. zwaor veruvol.",
        "zwal vowurol. dwaom vayebel.",
        "zodozel zwal vowurol. zogozel zwol veruvol. zazozon dwaom vayebel.",
        "azozon. zwal vowurol. azozon. zwar veruvol.",
      ],
    },
    // ---- the tag word (`enforceTag`, enforce-word.ts, runs these two rows in this order) ----
    // The letters a tag fills; a `gl-` word has the letter `g`, and a word with no letter is rejected too.
    {
      id: "tagSlot",
      shape: "word",
      rejection: "tagSlot",
      seats: ["subject", "object", "extraNoun"],
      status: "allowed",
      message: "a tag pronoun fills /z/, /d/, or /b/; to call someone or return to them as the topic, use their name",
      cite: [{ anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Tags fill `/z/`, `/d/`, and `/b/` only." }],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "tag = role letter + `w`{data-form=form.wordMark.roleMarker} + tag vowel + ending, in `/z/`, `/d/`, `/b/` only, the role-pointer reason (pronouns#role-pointers: it points at a participant, and only those slots hold one)." },
      ],
      accept: ["zwal vowurol. dwar vayebel.", "zwal vowurol. bwul.", { text: "zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwar vowurol.", teach: true }],
      reject: ["zwal vowurol. vwar.", "zwal vowurol. glwar.", "ywar vowurol."],
    },
    // The endings a tag takes. The word grammar gives a tag no other ending than these and the stand-in endings
    // `-rl` / `-rm` / `-rn` (word.peggy).
    {
      id: "tagEnding",
      shape: "word",
      rejection: "tagEnding",
      endings: ["concrete", "resume", "abstract", "named"],
      status: "allowed",
      message: "a tag pronoun takes -l (assign), -r (recall), -m (share), or -n (a pseudonym)",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Write the role letter, `w`, a tag vowel, and an ending." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "The ending says what you're doing with the tag." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "`-m` is the exception, as on a pointer: instead of following its trait, it makes a [share](/pronouns#share).", exceptionTo: "knowing.md#ending-traits" },
      ],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "Endings read by their traits (knowing#ending-traits): `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} pinned, fixes a new tag; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} displaced, the one tagged, already in play; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} designated, one real person; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} reads against its trait, a share, the same exception as on pointers (pronouns#share)." },
      ],
      accept: ["zwal vowurol. zwar veruvol.", "zwal vowurol. zwam veruvol.", "zeyel zwan vowurol. zwanx veruvol.", { text: "zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwar vowurol.", teach: true }],
      reject: ["zwal vowurol. zwarl veruvol.", "zwal vowurol. zwarn veruvol."],
    },
    // ---- reservations: the tag word ----
    // Why each other letter takes no tag: the two hand statuses take a row each.
    {
      id: "reserved.tagSlot.yx",
      shape: "word",
      complementOf: "tagSlot",
      slots: [{ roles: ["act", "joiner"] }],
      slotsList: "rejected",
      status: "closed",
      decision: "D-24",
      advice: "To call someone, use their name (`yalazun`).",
      cite: [{ anchor: "tag-pronouns.md#naming-with-a-tag", quote: "Tags fill `/z/`, `/d/`, and `/b/` only." }],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "To call someone → their name (`yalazun`)." },
      ],
      accept: [{ text: "yalazun.", teach: true }, "zwal vowurol. bwul."],
      reject: ["ywar vowurol.", "xwar."],
    },
    {
      id: "reserved.tagSlot.other",
      shape: "word",
      complementOf: "tagSlot",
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
      complementOf: "tagEnding",
      slots: [{ endings: ["standInLocked", "standInOpen"] }],
      slotsList: "rejected",
      status: "open",
      note: "No job yet.",
      advice: "Use `-l`, `-r`, `-m` or `-n`.",
      site: "tag-pronouns.md#naming-with-a-tag",
      accept: ["zwal vowurol. zwar veruvol."],
      reject: ["zwal vowurol. zwarl veruvol.", "zwal vowurol. zwarm veruvol.", "zeyel zwan vowurol. zwarn veruvol."],
    },
    // `-x` on a tag `-m` (`enforceTag`, a tag family, runs this row); `-x` on a `-l` right after the phrase or list it
    // names is the same rejection, raised by `enforceTagHost` (enforce-structure.ts), which has the phrase.
    {
      id: "tagPlural",
      shape: "word",
      rejection: "tagPlural",
      slots: [{ endings: ["abstract"], plural: true }],
      slotsList: "rejected",
      status: "open",
      note: "A share is a part, not a set; after a phrase, the phrase already says how many.",
      advice: "Write the share with no `-x`; to tag a group, tag its plural phrase (`zodozelx zwal`).",
      message: "a tag takes -x as a noun does, but never on -m (a share is a part, not a set), and a -l or -n right after the phrase it names takes none (the phrase says how many: `zodozelx zwal`, `zeyelx zwan`); a bare `zwalx` brings in some new ones",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag takes `-x` as a noun does, on every ending but `-m`." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "After a phrase the tag takes no `-x`, because the phrase already says how many." },
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A share is a part, not a set, so `-m` takes no `-x`." },
        { anchor: "tag-pronouns.md#tag-pairs", quote: "With `-x` after `-r`, `zwaorx` is *A, O, and associates*." },
      ],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "`-x`{data-form=form.pluralMark.plural} as on a noun, on every ending but `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `zwarx`, `zwanx` = A and associates (plurality#associative; then `zwan`, `zwar` = that one person); bare `zwalx` = some new ones, call them A; after a phrase the tag takes no `-x`{data-form=form.pluralMark.plural} → tag the plural phrase (`zodozelx zwal`).", name: "as-on-noun" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} takes no `-x`{data-form=form.pluralMark.plural} (a share is a part, not a set).", name: "takes-no-share" },
        { anchor: "tag-pronouns.md#tag-pairs", says: "`zwaorx` = A, O, and associates." },
      ],
      accept: ["zodozelx zwal vowurol.", "zodozel zwal vowurol. zwarx veruvol.", "zeyel zwan vowurol. zwanx veruvol.", { text: "zwalx vowurol.", teach: true }, "zodozel zwal zogozel zwol zam vowurol. zwaorx veruvol."],
      reject: ["zazozon zwal vowurol. zahelan dwamx vayebel.", "zodozelx zwalx vowurol.", "zodozel zogozel zam zwalx vowurol."],
    },
    // `-x` on a tag pair `-m` (`enforceTag`, as for one tag).
    {
      id: "reserved.tagPairPlural",
      shape: "word",
      rejection: "tagPlural",
      slots: [{ endings: ["abstract"], tagVowels: 2, plural: true }],
      slotsList: "rejected",
      status: "open",
      note: "As on any share: a share is a part, not a set.",
      advice: "Write the pair's share with no `-x` (`zwaom`).",
      cite: { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A share is a part, not a set, so `-m` takes no `-x`." },
      accept: ["zodozel zwal zogozel zwol zam vowurol. zazozon dwaom vayebel."],
      reject: ["zodozel zwal zogozel zwol zam vowurol. zwaomx veruvol."],
    },
    // A tag on a word that is already a fixed pronoun (`enforceTagHost`, enforce-structure.ts): the host is the
    // package head, not the adjacent word, and no slot names a topic pronoun or a tag, so the predicate names the code.
    {
      id: "tagPronoun",
      shape: "partner",
      rejection: "tagPronoun",
      slots: [{ roles: ["subject", "object", "extraNoun"] }],
      predicate: "enforceTagHost",
      partner: { side: "before", need: "forbidden", adjacent: false, slot: { set: "closed.pronoun" } },
      status: "open",
      note: "It already has one short form, and a second label for the same pronoun would only rename it.",
      advice: "Leave the pronoun untagged; a resume or a role pointer takes a tag.",
      message: "a tag names a phrase that is not already a fixed pronoun: never a special (uwen, awan, ayan), generic, or topic pronoun, or another tag; a resume or role pointer takes one",
      cite: [{ anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A word that is already a pronoun with one fixed form takes no tag: the [special pronouns](/pronouns#special-pronouns), which name people by their part in this conversation, the generic pronoun, a topic pronoun, and a tag itself." }],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "No tag on a special pronoun, the generic pronoun, a topic pronoun, or a tag; a resume and a role pointer take one.", name: "no-tag-on" },
        { anchor: "tag-pronouns.md#naming-with-a-tag", says: "Topic pronoun `zalen` (topic#topic-pronoun) = the recall of a tag the `/x/` word assigns: a participant only, takes `-x`{data-form=form.pluralMark.plural} (`zalenx`), no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, no tag.", name: "topic-pronoun-topic" },
      ],
      accept: ["zodozel vowurol. zodozer zwol veruvol."],
      reject: ["zuwen zwal vowurol.", "zalen zwal vowurol.", "zwal vowurol. zwar zwel vowurol.", "zeyen zwal vowurol."],
    },
    // ---- two tags at once (tag-pronouns.md#tag-pairs) ----
    // A tag pair on `-l` (`enforceTag`): `tagVowels` counts the tag vowels.
    {
      id: "tagPairAssign",
      shape: "word",
      rejection: "tagPairAssign",
      slots: [{ endings: ["concrete"], tagVowels: 2 }],
      slotsList: "rejected",
      status: "open",
      note: "After a two-item list it could tag the items in order or the group as one, so neither reading is guessable.",
      advice: "Assign each tag on its own (`zodozel zwal zogozel zwol zam`).",
      message: "a tag pair never names a phrase: on -r or -m it recalls or shares two tags already assigned (`zwaor`), and on -n it recalls two pseudonyms (`zwaon`); assign each tag on its own (`zodozel zwal zogozel zwol zam`)",
      cite: [
        { anchor: "tag-pronouns.md#tag-pairs", quote: "On every ending, both tags must already be assigned." },
        { anchor: "tag-pronouns.md#tag-pairs", quote: "A pair never names a phrase: to tag two things, tag each one (`zodozel zwal zogozel zwol zam`), or tag the group as one (`zodozel zogozel zam zwal`)." },
      ],
      agentText: [
        { anchor: "tag-pronouns.md#tag-pairs", says: "A pair never names a phrase → tag each item (`zodozel zwal zogozel zwol zam`) or the group as one (`zodozel zogozel zam zwal`)." },
      ],
      accept: [{ text: "zodozel zwal zogozel zwol zam vowurol. zwaor veruvol.", teach: true }],
      reject: ["zodozel zogozel zam zwael vowurol."],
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
    pending: [],
  },
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "tag-pronouns.md#naming-with-a-tag", order: ["tagSlot", "tagEnding", "word.family.tag#vowels-tags-o", "sentence.npPackage.tag#right-after-same", "token.tagAssign", "word.family.tag#tag-only-vowels", "resolve.tag.bound#newer-or-phrase", "tagUnbound", "sentence.npPackage.tag#pseudonym-one-real", "sentence.npPackage.tag#assigned-like-after", "tagPlural#as-on-noun", "sentence.npCoordPart.groupTag", "resolve.tag.bound#share-s-part", "tagPronoun#no-tag-on", "tagPlural#takes-no-share", "tagPronoun#topic-pronoun-topic", "reserved.tagSlot.yx", "resolve.tag.bound#tag-lasts-until", "choose word.family.tag#leave-it-out"] },
      { anchor: "tag-pronouns.md#tag-pairs", order: ["word.family.tag#pair-role-letter", "word.family.tag#six-stacks-one", "resolve.tag.bound#both-together-says", "tagUnbound#their-parts-in", "tagPlural", "tagUnbound#on-and-both", "tagPairAssign", "resolve.tag.bound#recalls-two-pseudonyms"] },
    ],
  },
} satisfies GrammarFile;
