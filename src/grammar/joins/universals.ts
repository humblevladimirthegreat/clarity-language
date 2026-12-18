// The rows of universals-domains.md and join-limits.md (JN4): what the engines do today.
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/joins/universals.ts",
  constructions: [
    // ---- every kind (universals-domains.md#universals-domains-generics) ----
    // The word after a join in parser.KIND_SERIES (`ua`, `ue`) is the shared kind (`classifySharedRole`, resolve.ts):
    // the reader links it `shared:kind` (read-terms.ts).
    {
      id: "shared.kind",
      shape: "partner",
      slots: [{ letters: ["g"] }],
      at: ["afterListJoin"],
      partner: { side: "before", need: "required", adjacent: true, slot: { set: "parser.KIND_SERIES" } },
      reads: { class: "link", classKey: "shared:kind", classNote: "The kind after a `ua` / `uo` fence, or after a *no K* `zul` fence (`joinSeries:u:kind`)" },
      status: "allowed",
      cite: [
        { anchor: "universals-domains.md#universals-domains-generics", quote: "For English *every cat*, write the *everything* join `zual` and put the kind right after it, as an adjective on `/ɡ/`." },
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "Put a kind right after `zuel` on `/ɡ/`, as after `zual`, and `zuel gogozel` is *any cat (goes)*: a free choice over the kind, where every cat is an acceptable pick." },
      ],
      accept: ["zual gogozel vezuvel.", "zuam gogozel guzemel.", "zuel gogozel vezuvel.", { text: "yol duel gogozel vohurol.", teach: true }, { text: "zual gogozel vehohel.", teach: true }],
      reject: [],
    },
    // The shared `/ɡ/` word after a join in parser.KIND_SERIES takes no plural `-x` (`enforceShared`,
    // enforce-structure.ts). The `afterListJoin` site hands over each shared `/ɡ/` with the list's join word `before`
    // it; that site does not read rows yet, so the code still raises.
    {
      id: "pluralKindAfterUniversal",
      shape: "partner",
      rejection: "pluralKindAfterUniversal",
      slots: [{ letters: ["g"], plural: true }],
      at: ["afterListJoin"],
      partner: { side: "before", need: "forbidden", adjacent: true, slot: { set: "parser.KIND_SERIES" } },
      status: "allowed",
      message: "the kind word after a universal join (`zual` / `zuam` / `zuan`, `zuel` / `zuem`) takes no -x; the less-than join `zuol` and the denial `zul` take it",
      cite: [
        { anchor: "universals-domains.md#universals-domains-generics", quote: "The kind word after the `ua` join takes no `-x`, because *every cat* already covers every member." },
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "The kind word takes no `-x`, because *any cat* offers the cats one pick at a time, so the kind stays singular." },
      ],
      accept: ["zual gogozel vezuvel.", "zul gogozelx vezuvel.", "zuol gogozelx vezuvel.", { text: "zual gogozel vehohel.", teach: true }, { text: "yol duel gogozel vohurol.", teach: true }],
      reject: ["zual gogozelx vezuvel.", "zuam gogozelx vezuvel.", "zuan gogozelx gedozem.", "zuel gogozelx vezuvel.", "yol duel gogozelx vohurol."],
    },
    // *No K*: closed `zul` with no items + a shared `/ɡ/` kind binds as *every K* does; its denial rides in the binder
    // (`isNoKindFence`, ast-walk.ts; the frame `scope.ts`; the reader's `noKindBinder`, read-joins.ts).
    {
      id: "scope.joinSeries.u.kind",
      shape: "partner",
      slots: [{ root: "u", endings: ["l"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { letters: ["g"] } },
      reads: { class: "frame:binder", family: "binder", reach: "clause", classKey: "joinSeries:u:kind" },
      solve: {
        fn: "Translator.body",
        rules: [{ head: "clash(none(Id))", body: ["holds(isa(X, K))", "on(Id)"], kind: "clash" }],
        table: {
          row: 9,
          title: "*No K* with no verb: the kind is denied",
          keys: "`joinSeries:u:kind` + `shared:kind`",
          anchors: "`universals-domains.md#universals-domains-generics`",
          program: "`clash(none(Id)) :- holds(isa(X, K)), on(Id).` (`zul godozel vuzuvem.`)",
        },
      },
      status: "allowed",
      cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "*No cat* has the same shape, with the denying join `zul` in the place of `zual`:" },
      accept: [{ text: "zul gogozel vehohel.", teach: true }, { text: "zul godozel vuzuvem.", teach: true }, "zul gogozel zwal vezuvel."],
      reject: [],
    },
    // ---- the kind itself (universals-domains.md#kind-reference) ----
    // Standalone `zuan` + the kind on shared `/ɡ/` (`isKindReference`, ast-walk.ts; traced `reading.kind`). It binds
    // nothing (scope.ts); the reader writes a named `thing` on the kind word with `values.reading: "kind"` for the key
    // `reading:kind` (`kindReference`, read-terms.ts), and the solver writes it `kind(R)`.
    {
      id: "reading.kind",
      shape: "partner",
      summary: "zuan + kind: the kind itself, not its members",
      slots: [{ root: "ua", endings: ["n"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { letters: ["g"] } },
      reads: {
        class: "structure",
        classKey: "reading:kind",
        classNote: "A named `thing` term on the kind word naming the kind itself (`values.reading: \"kind\"`); no binder",
      },
      status: "allowed",
      cite: { anchor: "universals-domains.md#kind-reference", quote: "Write **`zuan`** and put the kind after it on `/ɡ/`, as you do after `zual`." },
      accept: [{ text: "zuan gedozel gedozem.", teach: true }, { text: "zar duan gamowol vebuyom.", teach: true }, { text: "zuan guwozul guyazum.", teach: true }],
      reject: [],
    },
    // Collective `-x` on the verb or a predicate `/ɡ/` word of a clause whose subject is the kind itself
    // (`enforceKindSingular`, enforce-structure.ts): the subject, the verb and the predicate are units of one clause,
    // which no partner or placement field relates, so the predicate names the code. `-x` on another role's word stays.
    {
      id: "pluralKindReference",
      shape: "predicate",
      rejection: "pluralKindReference",
      predicate: "enforceKindSingular",
      status: "closed",
      decision: "design-decisions.md#general-claims",
      message: "the kind itself (`zuan` + its kind) is one individual: the verb and adjectives of a clause it is the subject of take no collective -x",
      cite: { anchor: "universals-domains.md#kind-reference", quote: "Because the kind is one individual, its verb and adjectives stay singular, and the kind word takes no `-x`." },
      accept: ["zuan gogozel vezuvel.", "zuan gogozel gedozem.", "zar duan gamowol vebuyomx.", "zuan gogozel vezuvel dodozelx.", "zual gogozel vezuvelx."],
      reject: ["zuan gogozel vezuvelx.", "zuan gogozel gedozemx.", "zuan gogozel gedozemx vezuvel.", "zuan gogozel gedozem gubulelx.", "zuan gogozel vezuvel vayebel valx."],
    },
    // ---- bound tags (universals-domains.md#bound-tags) ----
    // A tag right after a quantifier fence (`ua` not on `-n`, or `u`) binds each member in turn (resolve.ts, traced
    // `resolve.tag.each`). No set lists the fences (`isQuantifierFence`) and no word kind names a tag pronoun.
    {
      id: "resolve.tag.each",
      shape: "reach",
      summary: "a tag right after a `zual` / `zuam` / `zul` fence binds: each member in turn, to the end of its sentence and the sentences its stand-ins point to",
      reader: "A tag letter right after a bracket closed by `everything` or `not` (`[[z-everything | g-cat] | z-tag.A]`) is a variable over the members, each one in turn, not a name for the group: *every cat, each one A*; `[[z-no | g-cat] | z-tag.A]` = *no cat A*. It lasts to the end of its sentence, plus any sentence a `bl-that-clause` / `d-that-clause` in that stretch points to; a tag set later in that stretch is inside it (`[[z-everything | g-dog] | z-tag.A] | [d-cat | d-tag.O]` = each dog may see a different cat). After that, the letter means what it meant before, or nothing.",
      taughtAt: "universals-domains.md#bound-tags",
      dependsOn: "fence",
      reads: { class: "link", classKey: "anaphor:tag", classNote: "A bound tag names each member in turn (`universals-domains.md#bound-tags`)" },
      status: "allowed",
      cite: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag after a `zual`, `zuam`, or `zul` fence is different: it names each member in turn, and lasts only to the end of its sentence and the sentences its stand-ins point to." },
        { anchor: "universals-domains.md#bound-tags", quote: "`zual gogozel zwal` is *every cat, each one A*, and a `zwar` after it is the cat named on that turn." },
        { anchor: "universals-domains.md#bound-tags", quote: "Tags follow [scope by order](/joins#everything-ua), the rule that a phrase like *every dog* reaches from where it stands to the end of its sentence." },
      ],
      noTeaching: {
        "tag-pronouns.md#naming-with-a-tag": "tag-pronouns.md#naming-with-a-tag only points ahead to a tag after a zual / zuam / zul fence; that bound tag is taught at universals-domains.md#bound-tags, which shows its witnesses.",
      },
      accept: [{ text: "zual gogozel zwal vezuvel thohem blarl zwar guzemel.", teach: true }, { text: "zual gogozel zwal dual gogozel dwol vayebel.", teach: true }, "zuam gogozel zwal vezuvel."],
      reject: [],
    },
    // A tag `-n` (a constant) right after a quantifier fence (`enforceFenceTag`, enforce-structure.ts). The fence set
    // (`ua` not on `-n`, or `u` on any ending) is no one partner slot, so the predicate names the code; not live.
    {
      id: "tagConstantBound",
      shape: "partner",
      rejection: "tagConstantBound",
      slots: [{ endings: ["n"] }],
      at: ["afterListJoin"],
      predicate: "enforceFenceTag",
      partner: { side: "before", need: "forbidden", adjacent: true, slot: { root: "ua", notEndings: ["n"] } },
      status: "closed",
      decision: "D-71",
      advice: "Use `-l` (`zual gogozel zwal`).",
      message: "a tag -n after a `zual` / `zuam` / `zul` fence (`zual gogozel zwan`) has no reading: a pseudonym is one real person, a constant, and a tag on such a fence binds each member in turn; use -l (`zual gogozel zwal`)",
      cite: { anchor: "universals-domains.md#bound-tags", quote: "A constant can't be bound: `zwan` after `zual gogozel` is not a sentence." },
      accept: [{ text: "zual gogozel zwal vezuvel.", teach: true }, "zuan gogozel zwan gedozem."],
      reject: ["zual gogozel zwan vezuvel.", "zuam gogozel zwan vezuvel.", "zul gogozel zwan vezuvel."],
    },
    // A tag on the `zul` that denies a `zual` fence (`enforceFenceTag`): it reads the previous list part's join and
    // this part's empty items, which no partner holds; not live.
    {
      id: "tagNegatedEvery",
      shape: "partner",
      rejection: "tagNegatedEvery",
      slots: [{}],
      at: ["afterListJoin"],
      predicate: "enforceFenceTag",
      partner: { side: "before", need: "forbidden", adjacent: true, slot: { root: "u", endings: ["l"] } },
      status: "closed",
      decision: "D-73",
      advice: "For *some cat A does not …*, write `zogozel zwal … vul`.",
      message: "a tag on the `zul` that denies a `zual` fence (`zual gogozel zul zwal`, not every cat) has no member to name; *some cat A does not …* is `zogozel zwal … vul`",
      cite: [
        { anchor: "universals-domains.md#bound-tags", quote: "A tag also can't go on the `zul` that denies a `zual` phrase." },
        { anchor: "universals-domains.md#bound-tags", quote: "In `zual gogozel zul` (*not every cat*), the denial leaves no member for A to name." },
      ],
      accept: [{ text: "zogozel zwal vezuvel vul.", teach: true }, "zul gogozel zwal vezuvel."],
      reject: ["zual gogozel zul zwal vezuvel."],
    },
    // A recall of a bound tag after its reach (`enforceBindings`, enforce-binding.ts, on the flag resolve sets): the
    // reach is the scope `talk`; `bind` reads resolve's `expired` state, set only on a binding left with no antecedent.
    {
      id: "tagBoundExpired",
      shape: "reach",
      rejection: "tagBoundExpired",
      dependsOn: "fence",
      bind: { kind: "tag", state: "expired" },
      status: "closed",
      decision: "D-72",
      advice: "Keep the recall inside the reach (`zual gogozel zwal vezuvel thohem blarl zwar guzemel`).",
      message: "a tag bound by a `zual` / `zuam` / `zul` fence, or assigned inside its reach, expires at the end of that sentence (plus the sentences its stand-ins point to); a recall after that with no earlier holder is out of scope (`zual gogozel zwal vezuvel. zwar guzemel.`), tags never fall back; keep the recall inside the reach (`… thohem blarl zwar guzemel.`) or tag a plain phrase",
      cite: [
        { anchor: "universals-domains.md#bound-tags", quote: "At the end of that sentence it expires, and a recall after that is not a sentence." },
        { anchor: "universals-domains.md#bound-tags", quote: "It also holds through every sentence that a [stand-in](/dependents#hinges) in that stretch points to: a `blarl` condition, a `darl` content, and so on, as deep as they nest." },
        {
          anchor: "universals-domains.md#bound-tags",
          quote:
            "After *Every farmer owns a donkey*, a second sentence *He is happy* fails, and so does a `zwar` in the sentence after `zual gogozel zwal vezuvel.` After *A farmer owns a donkey*, *He is happy* works, and so does `zogozel zwal vezuvel. zwar guzemel.`, where the tag is on a plain phrase.",
        },
        { anchor: "universals-domains.md#bound-tags", quote: "A tag assigned inside that reach expires with it, even one on a plain phrase: under *every dog*, *a cat O* is a different cat for each dog." },
        { anchor: "universals-domains.md#bound-tags", quote: "When the bound A expires, A is its earlier holder again, and with no earlier holder, A is free." },
        { anchor: "universals-domains.md#bound-tags", quote: "A tag assigned later is inside the reach of every bound tag before it." },
        { anchor: "universals-domains.md#bound-tags", quote: "*If*, *only if*, and *iff* are [condition hinges](/causation): `thohem blarl` plus its condition sentence, which falls inside the reach." },
        { anchor: "word-reach.md#reach-sizes", quote: "Here `blarl` points to the next sentence, so the *every* phrase still reaches it, and `zogozer` there is each cat in turn:" },
        { anchor: "word-reach.md#boxes", quote: "An *every* phrase and a bound tag reach into the sentence a stand-in points to as well ([bound tags](universals-domains.md#bound-tags))." },
        { anchor: "word-reach.md#past-the-period", quote: "An *every* phrase and a bound tag end with their sentence, though they reach on into the sentences a stand-in in that stretch points to." },
      ],
      accept: [
        { text: "zual gogozel zwal vezuvel thohem blarl zwar guzemel.", teach: true },
        { text: "zogozel zwal vezuvel. zwar guzemel.", teach: true },
        { text: "zodozel zwal vowurol. zual gogozel zwal vezuvel. zwar guzemel.", teach: true },
      ],
      reject: ["zual gogozel zwal vezuvel. zwar guzemel.", "zual godozel zwal dogozel dwol vayebel. dwor guzemel."],
    },
    // Assigning a bound tag again while it is live (`enforceBindings`, on resolve's `rebind` state); scope `talk`, not live.
    {
      id: "tagBoundRebind",
      shape: "reach",
      rejection: "tagBoundRebind",
      dependsOn: "fence",
      bind: { kind: "tag", state: "rebind" },
      status: "closed",
      decision: "D-72",
      advice: "Use another tag (`zual gogozel zwal dual gogozel dwol vayebel`).",
      message: "a tag bound by a `zual` / `zuam` / `zul` fence is not assigned again while it is live, which would end the variable early; use another tag (`zwol`)",
      cite: { anchor: "universals-domains.md#bound-tags", quote: "Assigning A again while it's bound and live is not a sentence either, since that would end the variable early." },
      accept: [{ text: "zual gogozel zwal dual gogozel dwol vayebel.", teach: true }],
      reject: [
        "zual gogozel zwal dogozel dwal vayebel.",
        "zual godozel zwal dual gogozel dwal vayebel.",
        "zual gogozel zwal vayebel thohem blarl zodozel zwal vezuvel.",
      ],
    },
    // ---- join limits (join-limits.md#allowed-joins-by-pos) ----
    // Reserved (unassigned-reserved.md, Joins): `-n` on a `/th/` join (`enforceStanceJoinEnding`, enforce-word.ts).
    // A word rule with no position: the parser runs it on every word.
    {
      id: "stanceJoinNamed",
      shape: "word",
      rejection: "stanceJoinNamed",
      slots: [{ letters: ["th"], set: "parser.JOIN_SERIES", endings: ["n"] }],
      slotsList: "rejected",
      status: "open",
      note: "Join-relations frame a noun or an event, and a stance is neither, so no reading composes.",
      advice: "Close a `/th/` join with `-l`, `-m` or `-r` (`thal`).",
      message: "a /th/ join takes -l, -m or -r; it has no -n form",
      cite: { anchor: "join-limits.md#allowed-joins-by-pos", quote: "A `/th/` join takes no `-n`." },
      accept: ["zazozon vowurol thomam thelom thal.", "zazozon vowurol thomam thelom thar."],
      reject: ["zazozon vowurol thomam thelom than."],
    },
  ],
  families: [
    {
      // The scope stage's binder profile (scope-profiles.ts, by hand until E3 moves it to `fromRows`): text order, one
      // binder scoping over another, and itself. The forms are the four `FRAME_KEYS` rows (scope.ts), each to the end
      // of its clause. Its words are not `/th/`, so a short reply carries them (read-reply.ts `carries`).
      family: "binder",
      anchor: "joins.md#everything-ua",
      seat: "body",
      order: "text",
      traits: { reach: "onward", order: "text", layer: "claim", owner: "view", doubling: "nest" },
      self: true,
      textCites: [
        {
          cites: [{ anchor: "joins.md#everything-ua", quote: "That's the order rule a stance word follows too ([which word covers which](clause.md#which-covers-which)): when a clause has two such phrases, or one and a stance word, the earlier covers the later, and moving a phrase to the front chooses which." }],
          with: ["binder"],
        },
        {
          cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }],
          with: ["polarity", "mirative", "attitude", "sake", "contrary", "say", "intention", "ability", "phase", "residue", "occasion"],
        },
      ],
      forms: [
        { key: "joinSeries:ua", reach: "clause", anchor: "joins.md#everything-ua", note: "*Every K* / *everything but X* (`universals-domains.md#universals-domains-generics`); reaches from where it stands to the end of its sentence. On `/th/` after stance words (`thual`, *every ground but these*), it sits in their [stance list](#terms) (`verb-and-stance-joins.md#stance-joins`)" },
        { key: "joinSeries:u:kind", reach: "clause", anchor: "universals-domains.md#universals-domains-generics", note: "*No K*: a `zul` fence (any role level) with no items and the kind on shared `/ɡ/`, \"the same shape with `u`\" as *every K* (`zul gogozel vehohel.`; with no verb, *there is no K*: `zul godozel vuzuvem.`). The fence binds as `ua` does and hosts its list; the `u` denial is the frame's `inner` (a `joinSeries:u` polarity frame on the same word), not a frame on the list term. Its shared word is `shared:kind`" },
        { key: "slot:newMember", reach: "clause", anchor: "joins.md#everything-ua", note: "**Added.** A `/z/`, `/d/` or plain `/b/` phrase that brings in a new member (decided 2026-11-17): a lone first-mention noun, concrete `-l` or abstract `-m` (`word-endings.md#concrete-l`, `#abstract-m`), a root or an `x` compound, a tag may name it, or a \"new one\" pointer in `-l` (`pronouns.md#a-new-one`; settled 2026-11-19, `joins.md#new-member-in-a-statement`: it stands for the noun it copies written out, and after a name it is a new thing the name applies to; `sameReadings` spells the frame's word as the antecedent's head written out), and its adjectives (a number among them, `numbers.md`) sit inside the phrase; an and-list of such nouns, fenced or not, scoped as one phrase at its position; a phrase whose join is the unspecified member `-r` on any one-vowel join, `a`, `e`, `o` or `u` (`zar`, `zer`, `zor`, `zur`, and `-rx` groups; `joins.md#unspecified-member-r-phrase`; the `e`, `o`, `u` joins settled 2026-12-17, the page's table counting every join in `-r`). A hook's landmark counts (*at a house*). Not a new member (decided 2026-11-17): a fill-ask blank, which asks (`questions.md#fill-ask`; the resolve stage's ask gaps, so two blanks make no pair), a measure phrase, an `-m` unit noun carrying a `/ɡ/` number, which gives an amount (`measures-and-percent.md#units`; a counted `-l` noun and an `-m` noun with no number keep the frame), and the phrases on either side of a titling `-n` hook, a name's wording (`proper-names.md#titled-phrases`). A role phrase of a verb-list item is one of that item's reading, in the item's own scope record; one every verb shares is the clause's. The frame keeps the phrase's first word and hosts its term (the role's, or the hook's landmark). An earlier clause-join member's frame reaches each later member (a binder reaches to the end of its sentence): the later member's reading holds it too, hosting the term the earlier member read, the same object. No construction id (see [construction ids](#construction-ids)): the scope stage gives the key from the phrase" },
        { key: "joinSeries:uo", reach: "clause", anchor: "rank-joins.md#invert-u-stacks", note: "Ranked counterpart of `ua`; frame by default. On `/th/` after stance words, it sits in their [stance list](#terms) (`verb-and-stance-joins.md#stance-joins`)" },
      ],
      boundaryColumn: "binder",
      inShortReply: "carried",
    },
  ],
  prose: {
    judged: ["universals-domains.md", "join-limits.md"],
    noise: [
      { anchor: "join-limits.md#constraints", quote: "The table gathers them, and the list after it names what no trait predicts.", why: "It introduces the table and the list; it states no rule of its own." },
      { anchor: "join-limits.md#constraints", quote: "In `zodozel gerulol { gamezem gul } gal vowurol.`, *a dog that is red and not small walks*, the scope island, in braces, holds *not small*, so `gul` applies only to *small*.", why: "It reads the island example; it states no rule on forms." },
      { anchor: "join-limits.md#constraints", quote: "`-r` goes on a one-vowel join only.", why: "It names the `-r` limit of the table above, which its rows back; this list only gathers it." },
      { anchor: "join-limits.md#constraints", quote: "After nouns, an `/h/` is SHARED only as the scale of a rank join, the tie or `ao`; a `/ɡ/` with a `/b/` is SHARED only for legal ownership; and nothing is SHARED after a row of adjectives ([a word for the whole list](/list-structure#a-word-for-the-whole-list)).", why: "It names the SHARED exceptions list-structure.md teaches; this list only gathers them." },
      { anchor: "join-limits.md#constraints", quote: "`wubam` goes only on an `a` join on `-l` or `-m`, and `wohevem` only on the tie `zoem` or a hooked join on `-m` ([the `/w/` slot](/list-structure#respectively)).", why: "It names `joinDetail` and `unpickedJoin`, whose rows cite list-structure.md; this list only gathers them." },
      { anchor: "join-limits.md#constraints", quote: "A clause join never sits on one clause alone inside a sentence ([clause joins](/joins#clause-joins)).", why: "It names the single-item clause join rejection, whose row cites joins.md; this list only gathers it." },
      { anchor: "join-limits.md#constraints", quote: "The `e` clause joins (`xel`, `xem`, `xer`, `xen`) and `xaen` never start a sentence ([continue](/sentence-linkers#continue-x)).", why: "It names `choiceJoinOpens`, whose row cites sentence-linkers.md; this list only gathers it." },
      { anchor: "join-limits.md#constraints", quote: "Some standalone joins are fixed phrases: `zael` *all set*, `zaol` *any order*, `zun` *No*, `zan` *null* ([set joins](/set-joins#set-joins-with-one-item-or-none), [rank](/rank-joins#rank-single-standalone)).", why: "It names fixed readings the set and rank pages give; no form is ruled out." },
      // universals-domains.md
      { anchor: "universals-domains.md#talking-about-a-whole-kind", quote: "For *every cat* and *no cat*, you put the kind after the *everything* join or the *no* join.", why: "The page's overview; the rows cite the rule where it is taught." },
      { anchor: "universals-domains.md#talking-about-a-whole-kind", quote: "Closing that *everything* phrase with a denial gives *not every cat*.", why: "The page's overview of a meaning; it states no rule on forms." },
      { anchor: "universals-domains.md#universals-domains-generics", quote: '<a id="generics"></a> <a id="every-k"></a>', why: "Anchor markup, not a sentence." },
      { anchor: "universals-domains.md#universals-domains-generics", quote: "The same `ua` join is in both *every cat* and *everything but the cat*, so watch which side of it the cat is on:", why: "It sets up the example pair; it states no rule on forms." },
      { anchor: "universals-domains.md#universals-domains-generics", quote: "It says *every cat, as far as I know*, which English often puts as *cats in general*.", why: "It gives the meaning of `zuam`; it states no rule on forms." },
      { anchor: "universals-domains.md#universals-domains-generics", quote: "*Every cat* covers the cats the situation is about.", why: "It gives the meaning of the phrase; it states no rule on forms." },
      { anchor: "universals-domains.md#universals-domains-generics", quote: "English *every cat at the house* can mean only the cats that are there, and the Ageben sentence below doesn't.", why: "It compares a meaning with English; it states no rule on forms." },
      { anchor: "universals-domains.md#universals-domains-generics", quote: "With `vuzuvem` *presence*, this shape says there is none of that kind (*there is no …*), because `vuzuvem` says that a thing [exists](/predication#existence):", why: "It gives the meaning of the example; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "English *not every cat* and *not all cats* deny *every cat* as a whole.", why: "It gives English meanings; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "The last two come to the same thing: if not every cat sleeps, some cat stays awake.", why: "It reads the table's meanings; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "*Not every* denies the general claim, and the last row names one case of the denial.", why: "It reads the table's meanings; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "After `zual` or `zuam` and its kind, one more `/ɡ/` word is a [property](/predication#classification-property) of every member: *every K is ADJ*.", why: "It gives the reading of a further `/ɡ/` word; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "The listener can already pick out *every fire*, so the clause doesn't say *there is …*.", why: "It gives a meaning; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "Open `zuam` makes the same claim and leaves the list of exceptions open, the way `-m` leaves any list open: *every cat, as far as I know*.", why: "It gives the meaning of `zuam`; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "You aren't saying that you know of exceptions, only that you don't rule them out.", why: "It gives the meaning of `zuam`; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "Use closed `zual` plus kind when the claim allows no exceptions, and open `zuam` plus kind when you leave the exceptions open.", why: "Advice on choosing between two forms that both parse; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "In the sentence after a `blarl` on a general claim, a resume of the kind means the same member, one at a time: `zual gogozel vezuvel thohem blarl zogozer guzemel.` is *every cat sleeps if it is sleepy*, each cat with its own sleepiness.", why: "It gives the reading of a resume; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "With `zul`, the property reading and the *there is* reading say the same thing: `zul godozel gubulel.` is both *no dog is black* and *there is no black dog*.", why: "It gives a meaning; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "When a joined subject shares one thing marked `gorel` with no `bl-` label, the members are compared with each other: they all have *the same one*.", why: "It gives the reading of `gorel` with no label; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "Two English forms close to *every* are said another way.", why: "It introduces English neighbours; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "Free-choice *any cat will do* uses `zer`, and for *always* you use `hual`, [the bare habitual](/restrictors).", why: "It points English meanings to other forms; it states no rule on forms." },
      { anchor: "universals-domains.md#not-every", quote: "Plural `-x` ([plurality](/plurality)) isn't *every K* either: it names an anchor plus nearby associates.", why: "It gives the meaning of plural `-x`; it states no rule on forms." },
      { anchor: "universals-domains.md#kind-reference", quote: "English *the dodo is extinct* and *someone invented the megaphone* are not about any one dodo or megaphone, or about every one.", why: "It gives English meanings; it states no rule on forms." },
      { anchor: "universals-domains.md#kind-reference", quote: "How do you choose between `zuan` and the every-kind joins?", why: "A question that introduces advice; it states no rule on forms." },
      { anchor: "universals-domains.md#kind-reference", quote: "If none could, the claim is about the kind: no single wolf is rare, extinct, or invented.", why: "Advice on choosing a meaning; it states no rule on forms." },
      { anchor: "universals-domains.md#kind-reference", quote: "Its last two rows are the forms you met in the sections above: collective `-x` on the verb for one shared act, and `zul` closing the phrase for *not every*.", why: "It describes the table; it states no rule on forms." },
      { anchor: "universals-domains.md#generic-neighbors", quote: "You can say that with the open every-kind phrase `zuam geyel`, and Ageben also has a pronoun for it.", why: "It names two forms for one meaning; it states no rule on forms." },
      { anchor: "universals-domains.md#generic-neighbors", quote: "For *everyone, no exceptions*, use `zual geyel`.", why: "Advice on a meaning; it states no rule on forms." },
      { anchor: "universals-domains.md#generic-neighbors", quote: "`eyen` and `zuam geyel` are about people as a rule, `zual geyel` is every person, and `zuan geyel` is humankind as one kind.", why: "It gives meanings; it states no rule on forms." },
      { anchor: "universals-domains.md#kind-domains", quote: "The first row has plain `geyel` and no bounding word, so it covers the people in this situation.", why: "It reads the table's meaning; it states no rule on forms." },
      { anchor: "universals-domains.md#kind-domains", quote: "Once the set is named, the listener can name someone in it, which an unbounded *everyone* never allows.", why: "It gives a meaning; it states no rule on forms." },
      { anchor: "universals-domains.md#bound-tags", quote: "In English *Every cat sleeps if it's sleepy*, the word *it* stands for each cat in turn.", why: "It describes English; it states no rule on forms." },
      { anchor: "universals-domains.md#bound-tags", quote: "You already know a shorter way to say some of this: [after `blarl` on a general claim](#not-every), a resume of the kind means the same member.", why: "It points back to a reading taught above; it states no rule on forms." },
      { anchor: "universals-domains.md#intermediate-english-to-ageben", quote: "*Azozon sees every dress.*", why: "A practice prompt." },
      { anchor: "universals-domains.md#intermediate-ageben-to-english", quote: "::: details Show answer [z-no | g-dress] | g-small", why: "A practice answer's gloss." },
      { anchor: "universals-domains.md#intermediate-ageben-to-english", quote: "*No dress is small.* :::", why: "A practice answer." },
      { anchor: "universals-domains.md#intermediate-ageben-to-english", quote: "*not every veil* :::", why: "A practice answer." },
      { anchor: "universals-domains.md#intermediate-ageben-to-english", quote: "*Every person A sees a dress O.*", why: "A practice answer." },
      { anchor: "universals-domains.md#intermediate-pick-one", quote: "*every ring* `zual gorebel` or `zorebel zual`", why: "A practice prompt." },
      // join-limits.md
      { anchor: "join-limits.md#join-limits", quote: "A join's role letter decides which endings it can take, and a short list of limits holds for every join, whatever its role.", why: "The page's overview; the rules are in its sections." },
      { anchor: "join-limits.md#allowed-joins-by-pos", quote: "`/w/` has no join of its own.", why: "It restates `joinDetail` and `unpickedJoin`, whose rows sit with their anchor on list-structure.md; `/w/` has no join word to reject." },
      { anchor: "join-limits.md#allowed-joins-by-pos", quote: "- `-r` goes on a one-vowel join ([endings on a join](/joins#join-endings)).", why: "It restates `stackedJoinResume`, whose row sits with its anchor on joins.md#unspecified-member-r-phrase." },
      { anchor: "join-limits.md#allowed-joins-by-pos", quote: "On `/ɡ/` and `/h/` it's a relation word: `gan` and `han` are [join-relations](/join-relations#join-relations), each followed by one `/b/` word that names the extra thing.", why: "It restates the join-relation reading, whose rows cite join-relations.md." },
      { anchor: "join-limits.md#allowed-joins-by-pos", quote: "On `/v/` it's a verb that performs the operation, a [list verb](/list-verbs#list-verbs), as in `zazozon daledel van.` *Azozon adds an apple.*", why: "It restates the list-verb reading, whose rows cite list-verbs.md." },
      { anchor: "join-limits.md#allowed-joins-by-pos", quote: "A `/ɡ/` or `/h/` join uses the vowels and endings you know from restrictors, as in `zazozon vowurol herulal hanurul hal.` *Azozon walks only when it rains and at night.*", why: "It restates the restrictor forms, whose rows cite the restrictor pages." },
      { anchor: "join-limits.md#allowed-joins-by-pos", quote: "On a rank join with nothing before it, `zon` and `zoen` are the fixed twins of `zol` *no favorite* and `zoel` *it's a draw*.", why: "It glosses fixed readings the rank page gives; *no* is part of a gloss, and no form is ruled out." },
      { anchor: "join-limits.md#rare-arities-and-edge-readings", quote: "A join on `u` alone denies: standalone it's *no*, with one item *not X*, and with several *none of*.", why: "It glosses the deny join's readings; *no* is part of a gloss, and no form is ruled out." },
      { anchor: "join-limits.md#constraints", quote: "These limits apply to every join.", why: "It introduces the table; it states no rule of its own." },
      { anchor: "join-limits.md#constraints", quote: "Several manner words under `/h/` or `/w/` take no join.", why: "Advice on which tool to use: under `/h/` a join-shaped word reads as a restrictor (`hal` *only when*), so no form breaks it." },
      { anchor: "join-limits.md#constraints", quote: "**Compare with:** a word with no role letter (`al` / `am` / …) is a [hook](/hooks).", why: "It points to hooks; it states no rule on joins." },
      { anchor: "join-limits.md#advanced-fix-it", quote: "Every item shares the join's role letter: the box is an object, so `dubogal`, not `zubogal`. :::", why: "A practice answer restating `leftFence` (joins.md)." },
    ],
    pending: [],
  },
} satisfies GrammarFile;
