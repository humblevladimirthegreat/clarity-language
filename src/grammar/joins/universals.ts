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
      slots: [{ roles: ["adjective"] }],
      sharedAfter: { series: "parser.KIND_SERIES" },
      reads: { class: "link", classKey: "shared:kind", classNote: "The kind after a `ua` / `uo` fence, or after a *no K* `zul` fence (`joinSeries:not:kind`)" },
      // Row 89 reads the shared word's shape: a role compound in the kind's place names the set by its event.
      solve: {
        fn: "Translator.body",
        rules: [
          { when: "member", head: "holds(T[X])", body: ["holds(C[X])", "on(Id)"], kind: "holds" },
          // Whoever the log calls by the same label is in the set: "Once the set is named, the listener can name someone in it".
          { when: "label", head: "holds(C[X])", body: ["holds(L[X])", "on(Id)"], kind: "holds" },
        ],
        table: {
          row: 89,
          title: "*Everyone we know*: closed every bounded by a role compound",
          keys: "`joinSeries:everythingBut` + `shared:kind` on a role compound, step `universalDomain`",
          anchors: "`universals-domains.md#kind-domains`, `universals-domains.md#not-every`, `roles.md#role-compounds`, `roles.md#the-undergoer-d`",
          program: "`holds(T[X]) :- holds(C[X]), on(Id).`, `C[X]` the claim *PARTY VERB X* as a plain claim writes it: the verb the compound's stem, `X` on its part's role. Pair reach `e` on part `d` with its `bl-` word on `/z/` (`zual gwedanam blayan vezuvel.`: `ana(z(we(0)),d(X))`); reach `u` on part `z` or `d` with no `bl-` word (*whoever*, `zual gwuzowurol vezuvel.`: `owuro(z(X))`). `holds(C[X]) :- holds(L[X]), on(Id).` beside it, `L[X]` the set's own label said of X (`zalazun gwedanam blazozon.`): whoever is in the role is in the event that names it. That rule is also written where a label of reach `u` is itself claimed (`zalazun gwuzowurol.`). Each leftover adds `X != x` and the head is denied as row 8's is. Under a say word that covers it, the whole is `T[every(set(P, C))]`, `P` the part and `C` the claim without the member, with leftovers `T[every(set(P, C), but(x, ..))]`. Only on a plain claim or a say word, as row 88",
        },
      },
      truth: [
        { says: "zual gwedanam {A:bl} {P}.", truth: { every: "X", of: "people", holds: { some: [{ not: { fact: "knownTo", who: "X", to: "A" } }, { does: "P", who: "X" }] } }, cite: { anchor: "universals-domains.md#kind-domains", quote: "To name the set a claim covers, put a SHARED word after the join that bounds it." } },
        { says: "zual gwedanam {A:bl} {P}. {B} gwedanam {A:bl}.", truth: { all: [{ every: "X", of: "people", holds: { some: [{ not: { fact: "knownTo", who: "X", to: "A" } }, { does: "P", who: "X" }] } }, { fact: "knownTo", who: "B", to: "A" }] }, cite: { anchor: "universals-domains.md#kind-domains", quote: "Once the set is named, the listener can name someone in it, which an unbounded *everyone* never allows." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "universals-domains.md#universals-domains-generics", quote: "For English *every cat*, write the *everything* join `zual` and put the kind right after it, as an adjective on `/ɡ/`." },
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "Put a kind right after `zuel` on `/ɡ/`, as after `zual`, and `zuel gogozel` is *any cat (goes)*: a free choice over the kind, where every cat is an acceptable pick." },
        { anchor: "rank-joins.md#invert-u-stacks", quote: "Which things *everything* or *anything* covers comes from context, or from a [SHARED](list-structure.md#a-word-for-the-whole-list) `/ɡ/` that names the kind." },
        { anchor: "universals-domains.md#not-every", quote: "For English *whoever* / *whatever*, put a bare [role compound](/roles#role-compounds) after `zual` as the kind." },
        { anchor: "universals-domains.md#kind-domains", quote: "To name the set a claim covers, put a SHARED word after the join that bounds it." },
        { anchor: "universals-domains.md#universals-domains-generics", quote: "*Every cat sits* doesn't tell you whether there is a cat, and neither does *everyone sits*." },
        { anchor: "universals-domains.md#universals-domains-generics", quote: "Whoever asks about *a cat* speaks of it as being there, so after *every cat sits* the answer to *does a cat sit?* is *yes*, and once the talk says that there is no cat, it's *no*." },
      ],
      agentText: [
        { anchor: "rank-joins.md#invert-u-stacks", says: "What *everything* / *anything* ranges over = context, or a SHARED `/ɡ/` that names the kind (`zual gogozel` = every cat)." },
        { anchor: "universals-domains.md#universals-domains-generics", says: "*every K* = `zual` + the kind right after it on `/ɡ/` (`zual gogozel` = every cat); an item before the join is the leftover, *everything but X* (`zogozel zual`); the same `ua`{data-form=parser.JOIN_SERIES.everythingBut} join does both.", name: "every-k-kind" },
        { anchor: "universals-domains.md#universals-domains-generics", says: "`zuam` + kind = open, *every K, as far as I know* ≈ *K in general*; `zuan` + kind = the kind itself.", name: "kind-open-every" },
        { anchor: "universals-domains.md#universals-domains-generics", says: "*every K* and *everyone* don't say that there is a K: *is there a K?* (`yel zogozel vuzuvem.`) stays open after them. Any other question about a new K takes one for granted: after `zual gogozel vehohel.`, `yel zogozel vehohel.` = *yes*, and *no* once the talk leaves no such K.", name: "asked-of-a-kind" },
        { anchor: "universals-domains.md#not-every", says: "*Whoever* / *whatever* = `zual` + bare role compound: doer (part consonant `z`{data-form=form.roleLetter.subject}, `zual gwuzowurol`) / undergoer (part consonant `d`{data-form=form.roleLetter.object}, `zual gwudayebel`)." },
        { anchor: "universals-domains.md#kind-domains", says: "name the set a claim covers = a SHARED word after the join that bounds it.", name: "name-set-claim" },
        { anchor: "universals-domains.md#kind-domains", says: "*Everyone we know* = `zual gwedanam blayan`: the undergoer role compound of *know* with pair reach, the other party in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`gwedanam blayan` = known to the two of us; `blayan` = the two of you together).", name: "everyone-we-know" },
        { anchor: "universals-domains.md#kind-domains", says: "Change the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word to change the set: `zual gwedanam bluwen` = everyone I know.", name: "change-word-to" },
        { anchor: "universals-domains.md#not-every", says: "Plural `-x`{data-form=form.pluralMark.plural} = an anchor plus nearby associates ≠ *every K*.", name: "plural-anchor-plus" },
        { anchor: "universals-domains.md#generic-neighbors", says: "Neighbors: `awan` = the person listening; `zeyel zar` = some person who exists; `zuam geyel` = people in general, as far as I know; `zual geyel` = every person, no exceptions (`zual geyel vezuvel.` = everyone sleeps); `zuan geyel` = humankind as a kind.", name: "neighbors-person-listening" },
      ],
      accept: [
        "zual gogozel vezuvel.",
        "zuam gogozel guzemel.",
        "zuel gogozel vezuvel.",
        { text: "yol duel gogozel vohurol.", teach: true },
        { text: "zual gogozel vehohel.", teach: true },
        "zuan gedozel gedozem.",
        { text: "zual gwuzowurol vozuyel.", teach: true },
        "zual gwudayebel vowurol.",
        { text: "zual gwedanam blayan vezuvel.", teach: true },
        { text: "zual gwedanam bluwen vezuvel.", teach: true },
        { text: "zual gogozel", teach: true },
      ],
      reject: [],
      reader: { says: [
        { anchor: "universals-domains.md#generic-neighbors", says: "*one*, generic *you*, *people* as a rule = generic pronoun `eyen` (`zeyen vezuvel.` = one sleeps): any person, as a rule, exceptions allowed ≈ a one-word `zuam geyel`; claims nothing about everyone or about the listener.", name: "one-generic-you" },
        { anchor: "universals-domains.md#kind-domains", says: "Plain `zual geyel` = the people in this situation.", name: "plain-people-in" },
        { anchor: "universals-domains.md#kind-domains", says: "A named set lets the listener name someone in it.", name: "named-set-lets" },
      ] },
      choose: [
        { anchor: "universals-domains.md#not-every", name: "free-choice-any", picks: [{ form: "`zer`", when: "free choice, *any K will do*" }] },
        { anchor: "universals-domains.md#not-every", name: "always", picks: [{ form: "`hual`", when: "*always*" }] },
        { anchor: "universals-domains.md#generic-neighbors", name: "everyone-no-exceptions", picks: [{ form: "`zual geyel`", when: "*everyone, no exceptions*" }] },
      ],
    },
    // The shared `/ɡ/` word after a join in parser.KIND_SERIES takes no plural `-x` (`enforceShared`,
    // enforce-structure.ts). The `afterListJoin` site hands over each shared `/ɡ/` with the list's join word `before`
    // it; that site does not read rows yet, so the code still raises.
    {
      id: "pluralKindAfterUniversal",
      shape: "partner",
      rejection: "pluralKindAfterUniversal",
      slots: [{ roles: ["adjective"], plural: true }],
      at: ["afterListJoin"],
      partner: { side: "before", need: "forbidden", adjacent: true, slot: { set: "parser.KIND_SERIES" } },
      status: "allowed",
      message: "the kind word after a universal join (`zual` / `zuam` / `zuan`, `zuel` / `zuem`) takes no -x; the less-than join `zuol` and the denial `zul` take it",
      cite: [
        { anchor: "universals-domains.md#universals-domains-generics", quote: "The kind word after the `ua` join takes no `-x`, because *every cat* already covers every member." },
        { anchor: "set-joins.md#set-joins-with-one-item-or-none", quote: "The kind word takes no `-x`, because *any cat* offers the cats one pick at a time, so the kind stays singular." },
      ],
      agentText: [
        { anchor: "universals-domains.md#universals-domains-generics", says: "The kind word after the `ua`{data-form=parser.JOIN_SERIES.everythingBut} join takes no `-x`{data-form=form.pluralMark.plural}." },
      ],
      accept: ["zual gogozel vezuvel.", "zul gogozelx vezuvel.", "zuol gogozelx vezuvel.", { text: "zual gogozel vehohel.", teach: true }, { text: "yol duel gogozel vohurol.", teach: true }],
      reject: ["zual gogozelx vezuvel.", "zuam gogozelx vezuvel.", "zuan gogozelx gedozem.", "zuel gogozelx vezuvel.", "yol duel gogozelx vohurol."],
    },
    // *No K*: closed `zul` with no items + a shared `/ɡ/` kind binds as *every K* does; its denial rides in the binder
    // (`isNoKindFence`, ast-walk.ts; the frame `scope.ts`; the reader's `noKindBinder`, read-joins.ts).
    {
      id: "scope.joinSeries.not.kind",
      shape: "partner",
      slots: [{ root: "not", endings: ["concrete"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { roles: ["adjective"] } },
      reads: { class: "frame:binder", family: "binder", reach: "clause", classKey: "joinSeries:not:kind" },
      solve: {
        fn: "Translator.body",
        rules: [{ head: "clash(none(Id))", body: ["holds(isa(X, K))", "on(Id)"], kind: "clash" }],
        table: {
          row: 9,
          title: "*No K* with no verb: the kind is denied",
          keys: "`joinSeries:not:kind` + `shared:kind`",
          anchors: "`universals-domains.md#universals-domains-generics`",
          program: "`clash(none(Id)) :- holds(isa(X, K)), on(Id).` (`zul godozel vuzuvem.`)",
        },
      },
      truth: [
        { says: "zul {K} {P}.", truth: { every: "X", of: "K", holds: { not: { does: "P", who: "X" } } }, cite: { anchor: "universals-domains.md#universals-domains-generics", quote: "*No cat* has the same shape, with the denying join `zul` in the place of `zual`:" } },
      ],
      status: "allowed",
      cite: [{ anchor: "universals-domains.md#universals-domains-generics", quote: "*No cat* has the same shape, with the denying join `zul` in the place of `zual`:" }, { anchor: "universals-domains.md#not-every", quote: "With `zul`, the property reading and the *there is* reading say the same thing: `zul godozel gubulel.` is both *no dog is black* and *there is no black dog*." }],
      agentText: [
        { anchor: "universals-domains.md#universals-domains-generics", says: "*No K* = `zul` + kind (`zul gogozel vehohel.`); with `vuzuvem` = *there is no K* (`zul godozel vuzuvem.`)." },
        { anchor: "universals-domains.md#not-every", says: "Where the denial goes: `zul gogozel vezuvel.` = none sleeps; `zual gogozel vezuvel vul.` = each one does not; `zual gogozel zul vezuvel.` = not all; `zogozel vezuvel vul.` = some cat doesn't (one case of *not every*).", name: "where-denial-goes" },
        { anchor: "universals-domains.md#not-every", says: "`zul` + kind + `/ɡ/`: *no K is ADJ* = *there is no ADJ K* (`zul godozel gubulel.`).", name: "kind-no-k" },
      ],
      accept: [
        { text: "zul gogozel vehohel.", teach: true },
        { text: "zul godozel vuzuvem.", teach: true },
        "zul gogozel zwal vezuvel.",
        { text: "zul gogozel vezuvel.", teach: true },
        { text: "zul godozel gubulel.", teach: true },
        // Hosted by a relation or a hinge, as in a role.
        "zohahal gaen blul gazurom.",
      ],
      reject: [],
      differ: [["zul gogozel vezuvel.", "zual gogozel zul vezuvel."]],
    },
    // ---- the kind itself (universals-domains.md#kind-reference) ----
    // Standalone `zuan` + the kind on shared `/ɡ/` (`isKindReference`, ast-walk.ts; traced `reading.kind`). It binds
    // nothing (scope.ts); the reader writes a named `thing` on the kind word with `values.reading: "kind"` for the key
    // `reading:kind` (`kindReference`, read-terms.ts), and the solver writes it `kind(R)`.
    {
      id: "reading.kind",
      shape: "partner",
      summary: "zuan + kind: the kind itself, not its members",
      slots: [{ root: "everythingBut", endings: ["named"] }],
      partner: { side: "after", need: "required", adjacent: true, slot: { roles: ["adjective"] } },
      reads: {
        class: "structure",
        classKey: "reading:kind",
        classNote: "A named `thing` term on the kind word naming the kind itself (`values.reading: \"kind\"`); no binder",
      },
      status: "allowed",
      cite: [{ anchor: "universals-domains.md#kind-reference", quote: "Write **`zuan`** and put the kind after it on `/ɡ/`, as you do after `zual`." }],
      agentText: [
        { anchor: "universals-domains.md#kind-reference", says: "the kind itself = `zuan` + the kind after it on `/ɡ/` (`zuan gedozel gedozem.` = the dodo is extinct; `zar duan gamowol vebuyom.`): neither one member nor every member, one individual (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} as on a person's name).", name: "kind-itself-kind" },
        { anchor: "universals-domains.md#kind-reference", says: "Table: `zual gogozel` every cat, no exceptions; `zuam gogozel` cats in general; `zuan gogozel` the cat as a species; `zual gogozel` + collective `-x`{data-form=form.pluralMark.plural} on the verb = all the cats together; `zual gogozel zul` = not every cat.", name: "table-every-cat" },
        { anchor: "universals-domains.md#kind-reference", says: "A cause or condition on a `zuan` clause is about the kind, not each member.", name: "cause-or-condition" },
      ],
      accept: [
        { text: "zuan gedozel gedozem.", teach: true },
        { text: "zar duan gamowol vebuyom.", teach: true },
        { text: "zuan guwozul guyazum.", teach: true },
        "zuan gedozel gedozem thohem blarl zar duan gedozel vozedal.",
      ],
      reject: [],
      choose: [
        { anchor: "universals-domains.md#kind-reference", name: "no-rare-extinct", picks: [{ form: "`zual` / `zuam` (`zuam guwozul guzemel.`)", when: "one member could have the property (sleepy)" }, { form: "`zuan` (`zuan guwozul guyazum.`)", when: "no one member could (rare, extinct, invented)" }] },
      ],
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
      cite: [{ anchor: "universals-domains.md#kind-reference", quote: "Because the kind is one individual, its verb and adjectives stay singular, and the kind word takes no `-x`." }],
      agentText: [
        { anchor: "universals-domains.md#kind-reference", says: "Verb and adjectives stay singular; kind word takes no `-x`{data-form=form.pluralMark.plural}; a further `/ɡ/` = property claim, never *there is …*." },
      ],
      accept: ["zuan gogozel vezuvel.", "zuan gogozel gedozem.", "zar duan gamowol vebuyomx.", "zuan gogozel vezuvel dodozelx.", "zual gogozel vezuvelx."],
      reject: ["zuan gogozel vezuvelx.", "zuan gogozel gedozemx.", "zuan gogozel gedozemx vezuvel.", "zuan gogozel gedozem gubulelx.", "zuan gogozel vezuvel vayebel valx."],
    },
    // ---- bound tags (universals-domains.md#bound-tags) ----
    // A tag right after a quantifier fence (`ua` not on `-n`, or `u`) binds each member in turn (resolve.ts, traced
    // `resolve.tag.each`). No set lists the fences (`isQuantifierFence`) and no word kind names a tag pronoun.
    {
      id: "resolve.tag.each",
      shape: "binding",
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
      agentText: [
        { anchor: "universals-domains.md#bound-tags", says: "a tag right after a `zual`, `zuam` or `zul` phrase, with or without the kind, binds = names each member in turn, not the group: `zual gogozel zwal` = every cat, each one A; a `zwar` after it = whichever cat is up.", name: "tag-right-after" },
        { anchor: "universals-domains.md#bound-tags", says: "Table: `zogozel zwal` a cat A; `zual gogozel zwal`; `zul gogozel zwal` no cat A; `zual zwal` everything, each one A; `zuam gogozel zwal`; `zwan` or a name = one fixed one.", name: "table-cat-no" },
        { anchor: "universals-domains.md#bound-tags", says: "A pair (`zwaor`) recalls two bound tags inside their reach.", name: "pair-recalls-two" },
      ],
      noTeaching: {
        "tag-pronouns.md#naming-with-a-tag": "tag-pronouns.md#naming-with-a-tag only points ahead to a tag after a zual / zuam / zul fence; that bound tag is taught at universals-domains.md#bound-tags, which shows its witnesses.",
      },
      accept: [
        { text: "zual gogozel zwal vezuvel thohem blarl zwar guzemel.", teach: true },
        { text: "zual gogozel zwal dual gogozel dwol vayebel.", teach: true },
        "zuam gogozel zwal vezuvel.",
        "zual zwal vezuvel.",
        "zul gogozel zwal vezuvel.",
        { text: "zual godozel zwal dual gogozel dwol vayebel thohem blarl zwaor vowurol.", teach: true },
      ],
      reject: [],
    },
    // A tag `-n` (a constant) right after a quantifier fence (`enforceFenceTag`, enforce-structure.ts). The fence set
    // (`ua` not on `-n`, or `u` not on `-r`) is no one partner slot, so the predicate names the code; not live.
    {
      id: "tagConstantBound",
      shape: "partner",
      rejection: "tagConstantBound",
      slots: [{ endings: ["named"] }],
      at: ["afterListJoin"],
      predicate: "enforceFenceTag",
      partner: { side: "before", need: "forbidden", adjacent: true, slot: { root: "everythingBut", notEndings: ["named"] } },
      status: "closed",
      decision: "D-71",
      advice: "Use `-l` (`zual gogozel zwal`).",
      message: "a tag -n after a `zual` / `zuam` / `zul` fence (`zual gogozel zwan`) has no reading: a pseudonym is one real person, a constant, and a tag on such a fence binds each member in turn; use -l (`zual gogozel zwal`)",
      cite: [{ anchor: "universals-domains.md#bound-tags", quote: "A constant can't be bound: `zwan` after `zual gogozel` is not a sentence." }],
      agentText: [
        { anchor: "universals-domains.md#bound-tags", says: "After an ordinary list a tag names the whole group (`zodozel zogozel zam zwal`), and after `zuan` it names the kind as one individual (`zuan gogozel zwan`; a later sentence's `zwar` still recalls it); *all together* stays collective `-x`{data-form=form.pluralMark.plural} on the verb.", name: "after-ordinary-list" },
        { anchor: "universals-domains.md#bound-tags", says: "A constant `zwan` after `zual gogozel` = not a sentence; no tag on the `zul` that denies a `zual` phrase (*some cat A does not sleep* = `zogozel zwal vezuvel vul.`).", name: "constant-after-not" },
      ],
      accept: [{ text: "zual gogozel zwal vezuvel.", teach: true }, "zuan gogozel zwan gedozem.", "zuan gogozel zwan gedozem. zwar guyazum.", "zur zwan vowurol. zwar vehohel."],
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
      partner: { side: "before", need: "forbidden", adjacent: true, slot: { root: "not", endings: ["concrete"] } },
      status: "closed",
      decision: "D-73",
      advice: "For *some cat A does not …*, write `zogozel zwal … vul`.",
      message: "a tag on the `zul` that denies a `zual` fence (`zual gogozel zul zwal`, not every cat) has no member to name; *some cat A does not …* is `zogozel zwal … vul`",
      cite: [
        { anchor: "universals-domains.md#bound-tags", quote: "A tag also can't go on the `zul` that denies a `zual` phrase." },
        { anchor: "universals-domains.md#bound-tags", quote: "In `zual gogozel zul` (*not every cat*), the denial leaves no member for A to name." },
      ],
      agentText: [
        { anchor: "universals-domains.md#bound-tags", saidBy: "tagConstantBound#constant-after-not" },
      ],
      accept: [{ text: "zogozel zwal vezuvel vul.", teach: true }, "zul gogozel zwal vezuvel."],
      reject: ["zual gogozel zul zwal vezuvel."],
    },
    // A recall of a bound tag after its reach (`enforceBindings`, enforce-binding.ts, on the flag resolve sets): the
    // reach is the scope `talk`; `bind` reads resolve's `expired` state, set only on a binding left with no antecedent.
    {
      id: "tagBoundExpired",
      shape: "binding",
      rejection: "tagBoundExpired",
      dependsOn: "fence",
      bind: { kind: "tag", state: "expired" },
      status: "closed",
      decision: "D-72",
      advice: "Keep the recall inside the reach (`zual gogozel zwal vezuvel thohem blarl zwar guzemel`).",
      message: "a tag bound by a `zual` / `zuam` / `zul` fence, or assigned inside its reach, expires at the end of that sentence (plus the sentences its stand-ins point to); a recall after that with no earlier holder is out of scope (`zual gogozel zwal vezuvel. zwar guzemel.`), tags never fall back; keep the recall inside the reach (`… thohem blarl zwar guzemel.`) or tag a plain phrase",
      cite: [
        { anchor: "universals-domains.md#bound-tags", quote: "At the end of that sentence it expires, and a recall after that is not a sentence." },
        { anchor: "universals-domains.md#bound-tags", quote: "After `zur` *something else* a tag names that one thing, so `zur zwal vowurol. zwar vehohel.` is *Something else walks. It sits.*" },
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
      agentText: [
        { anchor: "universals-domains.md#bound-tags", says: "Reach: from the assigning phrase to the end of its sentence, plus every sentence a stand-in in that stretch points to (`blarl`, `darl`, nested); then it expires and a later recall is not a sentence, while a tag on a plain phrase, or on `zur` *something else*, carries on (`zogozel zwal vezuvel. zwar guzemel.`, `zur zwal vowurol. zwar vehohel.`).", name: "reach-from-assigning" },
        { anchor: "universals-domains.md#bound-tags", says: "A tag assigned inside the reach expires with it.", name: "tag-assigned-inside" },
        { anchor: "universals-domains.md#bound-tags", says: "Shadowing: a live bound A hides an earlier A; after expiry A is its earlier holder again, or free; assigning A again while bound and live = not a sentence.", name: "shadowing-live-bound" },
        { anchor: "universals-domains.md#bound-tags", says: "Order: a tag assigned later is inside the reach of every bound tag before it; for wider scope move the phrase earlier in the clause or into an earlier sentence.", name: "order-tag-assigned" },
        { anchor: "universals-domains.md#bound-tags", says: "Connectives: *and* / *or* = set joins, *not* = `vul` / `zul`, *if* / *only if* / *iff* = condition hinges inside the reach, *x is y* = identity.", name: "connectives-and-or" },
        { anchor: "word-reach.md#reach-sizes", saidBy: "slot.newMember (src/grammar/joins/clauses.ts)" },
        { anchor: "word-reach.md#past-the-period", says: "most words stop at the period: an *every* phrase and a bound tag end with their sentence (they still reach into the sentences a stand-in in that stretch points to); a call closed by a period reaches only its own turn (`yalazun. zazozon veruvol.`)." },
      ],
      accept: [
        { text: "zual gogozel zwal vezuvel thohem blarl zwar guzemel.", teach: true },
        { text: "zogozel zwal vezuvel. zwar guzemel.", teach: true },
        { text: "zodozel zwal vowurol. zual gogozel zwal vezuvel. zwar guzemel.", teach: true },
        "zual gogozel zwal vayebel darl zwar vowurol.",
        { text: "zur zwal vowurol. zwar vehohel.", teach: true },
      ],
      reject: [
        "zual gogozel zwal vezuvel. zwar guzemel.",
        "zual godozel zwal dogozel dwol vayebel. dwor guzemel.",
        "zual gogozel zwal vayebel darl zwar vowurol. zwar guzemel.",
        "zual zwal vezuvel. zwar guzemel.",
      ],
    },
    // Assigning a bound tag again while it is live (`enforceBindings`, on resolve's `rebind` state); scope `talk`, not live.
    {
      id: "tagBoundRebind",
      shape: "binding",
      rejection: "tagBoundRebind",
      dependsOn: "fence",
      bind: { kind: "tag", state: "rebind" },
      status: "closed",
      decision: "D-72",
      advice: "Use another tag (`zual gogozel zwal dual gogozel dwol vayebel`).",
      message: "a tag bound by a `zual` / `zuam` / `zul` fence is not assigned again while it is live, which would end the variable early; use another tag (`zwol`)",
      cite: [{ anchor: "universals-domains.md#bound-tags", quote: "Assigning A again while it's bound and live is not a sentence either, since that would end the variable early." }],
      agentText: [
        { anchor: "universals-domains.md#bound-tags", saidBy: "tagBoundExpired#shadowing-live-bound" },
        { anchor: "universals-domains.md#bound-tags", says: "Two variables of one kind → two tags (`zual gogozel zwal dual gogozel dwol vayebel.`)." },
      ],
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
      slots: [{ roles: ["stance"], set: "parser.JOIN_SERIES", endings: ["named"] }],
      slotsList: "rejected",
      status: "open",
      note: "Join-relations frame a noun or an event, and a stance is neither, so no reading composes.",
      advice: "Close a `/th/` join with `-l`, `-m` or `-r` (`thal`).",
      message: "a /th/ join takes -l, -m or -r; it has no -n form",
      cite: [{ anchor: "join-limits.md#allowed-joins-by-pos", quote: "A `/th/` join takes no `-n`." }],
      agentText: [
        { anchor: "join-limits.md#allowed-joins-by-pos", says: "a join has at most two vowels; its role letter sets its endings (table).", name: "join-has-at" },
        { anchor: "join-limits.md#allowed-joins-by-pos", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} stated here once (other pages gloss and link): a fixed unit of its letter's kind: `/z/` `/d/` `/b/` a name for the package (`dogudal dedudal dal` → `dogudal dedudal dan`; standalone `zan` null); `/v/` a verb that performs the operation = list verb (`zazozon daledel van.`); `/ɡ/` `/h/` a relation word = join-relation (`gan`, `han` + one `/b/` word); the one override `/x/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = sequence on five vowels (`xan`, `xen`, `xun`, `xaen`, `xuon`; `zazozon vowurol xan zalazun veruvol.`); a `/th/` join takes no `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; standalone `zon` / `zoen` = fixed twins of `zol` no favorite / `zoel` a draw.", name: "stated-here-once" },
      ],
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
        { key: "joinSeries:everythingBut", reach: "clause", anchor: "joins.md#everything-ua", note: "*Every K* / *everything but X* (`universals-domains.md#universals-domains-generics`); reaches from where it stands to the end of its sentence. The list a relation or a hinge hosts binds too, hosting that list (`gaen blazozon blual`, `gaen blual gragel`). On `/th/` after stance words (`thual`, *every ground but these*), it sits in their [stance list](#terms) (`verb-and-stance-joins.md#stance-joins`)" },
        { key: "joinSeries:not:kind", reach: "clause", anchor: "universals-domains.md#universals-domains-generics", note: "*No K*: a `zul` fence (any role level) with no items and the kind on shared `/ɡ/`, \"the same shape with `u`\" as *every K* (`zul gogozel vehohel.`; with no verb, *there is no K*: `zul godozel vuzuvem.`). The fence binds as `ua` does and hosts its list; the `u` denial is the frame's `inner` (a `joinSeries:not` polarity frame on the same word), not a frame on the list term. Its shared word is `shared:kind`" },
        { key: "slot:newMember", reach: "clause", anchor: "joins.md#everything-ua", note: "**Added.** A `/z/`, `/d/` or plain `/b/` phrase that brings in a new member (decided 2026-11-17): a lone first-mention noun, concrete `-l` or abstract `-m` (`word-endings.md#concrete-l`, `#abstract-m`), a root or an `x` compound, a tag may name it, or a \"new one\" pointer in `-l` (`pronouns.md#a-new-one`; settled 2026-11-19, `joins.md#new-member-in-a-statement`: it stands for the noun it copies written out, and after a name it is a new thing the name applies to; `sameReadings` spells the frame's word as the antecedent's head written out), and its adjectives (a number among them, `numbers.md`) sit inside the phrase; an and-list of such nouns, fenced or not, scoped as one phrase at its position; a phrase whose join is the unspecified member `-r` on any one-vowel join, `a`, `e`, `o` or `u` (`zar`, `zer`, `zor`, `zur`, and `-rx` groups; `joins.md#unspecified-member-r-phrase`; the `e`, `o`, `u` joins settled 2026-12-17, the page's table counting every join in `-r`). A hook's landmark counts (*at a house*). Not a new member (decided 2026-11-17): a fill-ask blank, which asks (`questions.md#fill-ask`; the resolve stage's ask gaps, so two blanks make no pair), a measure phrase, an `-m` unit noun carrying a `/ɡ/` number, which gives an amount (`measures-and-percent.md#units`; a counted `-l` noun and an `-m` noun with no number keep the frame), and the phrases on either side of a titling `-n` hook, a name's wording (`proper-names.md#titled-phrases`). A role phrase of a verb-list item is one of that item's reading, in the item's own scope record; one every verb shares is the clause's. The frame keeps the phrase's first word and hosts its term (the role's, or the hook's landmark). An earlier clause-join member's frame reaches each later member (a binder reaches to the end of its sentence): the later member's reading holds it too, hosting the term the earlier member read, the same object. No construction id (see [construction ids](#construction-ids)): the scope stage gives the key from the phrase" },
        { key: "joinSeries:rankLess", reach: "clause", anchor: "rank-joins.md#invert-u-stacks", note: "Ranked counterpart of `ua`, also in a hosted list; frame by default. On `/th/` after stance words, it sits in their [stance list](#terms) (`verb-and-stance-joins.md#stance-joins`)" },
      ],
      boundaryColumn: "binder",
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
      { anchor: "join-limits.md#constraints", quote: "One standalone join has a reading that its vowel and its ending don't give: `zaol` *any order* ([rank](/rank-joins#rank-single-standalone)).", why: "It names a fixed reading the rank page gives; no form is ruled out." },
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
      { anchor: "universals-domains.md#intermediate-ageben-to-english", quote: "[z-no | g-dress] | g-small", why: "A practice answer's gloss." },
      { anchor: "universals-domains.md#intermediate-ageben-to-english", quote: "*No dress is small.*", why: "A practice answer." },
      { anchor: "universals-domains.md#intermediate-ageben-to-english", quote: "*not every veil*", why: "A practice answer." },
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
      { anchor: "join-limits.md#advanced-fix-it", quote: "Every item shares the join's role letter: the box is an object, so `dubogal`, not `zubogal`.", why: "A practice answer restating `leftFence` (joins.md)." },
    ],
    pending: [],
  },
  summaries: {
    texts: [
      { anchor: "universals-domains.md#bound-tags", says: "Bound tag = explicit form of the resume-after-`blarl` rule.", kind: "noise", about: "remark", why: "a pointer relating the bound tag to the resume-after-`blarl` reading of #not-every; no form rule" },
      { anchor: "join-limits.md#constraints", says: "limits on every join = a trait legend (table) + the exceptions no trait predicts (list).", name: "limits-on-every", kind: "noise", about: "remark", why: "an overview of the section's table and list; the next sentences state the rules" },
    ],
    order: [
      { anchor: "universals-domains.md#universals-domains-generics", order: ["shared.kind#every-k-kind", "joinSeries.everythingBut (src/grammar/joins/clauses.ts)", "shared.kind#kind-open-every", "pluralKindAfterUniversal", "word.plural.verb (src/grammar/plurality.ts)", "sentence.hookUnit.ExtraNoun (src/grammar/hooks/core.ts)", "scope.joinSeries.not.kind", "shared.kind#asked-of-a-kind", "joinSeries.not (src/grammar/joins/lists.ts)"] },
      { anchor: "universals-domains.md#not-every", order: ["joinSeries.not (src/grammar/joins/lists.ts)", "scope.joinSeries.not.kind#where-denial-goes", "joinSeries.everythingBut#kind-further-property (src/grammar/joins/clauses.ts)", "joinSeries.everythingBut#same-claim-exceptions (src/grammar/joins/clauses.ts)", "word.ending.resume (src/grammar/pronouns/resume.ts)", "overlay.if.stance (src/grammar/causation/core.ts)", "scope.joinSeries.not.kind#kind-no-k", "overlay.identity.adjective (src/grammar/predication/core.ts)", "shared.kind", "choose shared.kind#free-choice-any", "choose shared.kind#always", "shared.kind#plural-anchor-plus"] },
      { anchor: "universals-domains.md#kind-reference", order: ["reading.kind#kind-itself-kind", "pluralKindReference", "choose reading.kind#no-rare-extinct", "reading.kind#table-every-cat", "reading.kind#cause-or-condition"] },
      { anchor: "universals-domains.md#generic-neighbors", order: ["reader shared.kind#one-generic-you", "shared.kind#neighbors-person-listening", "choose shared.kind#everyone-no-exceptions", "resolve.topic.bound (src/grammar/topic.ts)"] },
      { anchor: "universals-domains.md#kind-domains", order: ["shared.kind#name-set-claim", "shared.kind#everyone-we-know", "sentence.npJoinClose.sharedAfterJoin (src/grammar/joins/lists.ts)", "shared.kind#change-word-to", "reader shared.kind#plain-people-in", "reader shared.kind#named-set-lets"] },
      { anchor: "universals-domains.md#bound-tags", order: ["resolve.tag.each#tag-right-after", "tagConstantBound#after-ordinary-list", "resolve.tag.each#table-cat-no", "tagConstantBound#constant-after-not", "tagBoundExpired#reach-from-assigning", "tagBoundExpired#tag-assigned-inside", "tagBoundExpired#shadowing-live-bound", "tagBoundExpired#order-tag-assigned", "tagBoundExpired#connectives-and-or", "tagBoundRebind", "resolve.tag.each#pair-recalls-two", "noise"] },
      { anchor: "join-limits.md#allowed-joins-by-pos", order: ["stanceJoinNamed#join-has-at", "stackedJoinResume (src/grammar/joins/verbs.ts)", "join.plural.verb (src/grammar/joins/clauses.ts)", "stanceJoinNamed#stated-here-once", "restrictor.onlyWhen (src/grammar/restrictors/core.ts)", "joinDetail (src/grammar/joins/structure.ts)"] },
      { anchor: "join-limits.md#constraints", order: ["noise#limits-on-every", "joinlessRun (src/grammar/joins/lists.ts)", "stackedJoinResume (src/grammar/joins/verbs.ts)", "choose token.join#other-tools-verbs (src/grammar/joins/lists.ts)", "word.family.hook (src/grammar/hooks/core.ts)", "choose token.join#because-if (src/grammar/joins/lists.ts)"] },
      { anchor: "join-limits.md#rare-arities-and-edge-readings", order: ["sentence.subjectCoord.subjectCoordPart#any-join-can (src/grammar/joins/lists.ts)", "reader sentence.subjectCoord.subjectCoordPart#same-sense-at (src/grammar/joins/lists.ts)", "reader sentence.subjectCoord.subjectCoordPart#standalone-no-items (src/grammar/joins/lists.ts)", "sentence.subjectCoord.subjectCoordPart#near-forms-person (src/grammar/joins/lists.ts)", "reader sentence.subjectCoord.subjectCoordPart#any-of-tea (src/grammar/joins/lists.ts)", "choose sentence.subjectCoord.subjectCoordPart#except-hook-with (src/grammar/joins/lists.ts)", "sentence.subjectCoord.subjectCoordPart#rare-mix-nest (src/grammar/joins/lists.ts)"] },
    ],
  },
} satisfies GrammarFile;
