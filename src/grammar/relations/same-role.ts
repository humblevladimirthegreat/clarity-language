// The rows of same-role-words.md (the relations family): the same-role words and their pair;
// what the engines do today (filled in P3 of grammar-tables-comparatives-relations).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/relations/same-role.ts",
  constructions: [
    // ---- the same-role word and its fill-ask pair; all read `lexReading:sameRole` (classes.ts) ----
    // The pair: the same-role word and the fill-ask blank as one unit at the front of a body. No slot field names a
    // same-role word (`isSameRoleWord` picks it out) or the fill-ask blank, so the positions hold no slot.
    {
      id: "sentence.unit.sameRolePair",
      shape: "placement",
      summary: "same-role word + fill-ask blank as one unit (`abam zar`); fronted, it takes A from the same-role phrase after it",
      reader: "A prefix-less `before`, `after`, `while` or `like` word right before a blank (`before.open | z-wh`) at the start of a question asks for the right-hand member, and the left one is the phrase with the blank's prefix after the pair: `y-question | before.open | z-wh | z-X | v-walk` = Before whom does X walk? (X walks ahead of someone, who walks too).",
      placement: {
        scope: "clause",
        positions: [
          { name: "word", min: 1, max: 1 },
          { name: "blank", min: 1, max: 1 },
        ],
      },
      reads: { class: "detail:time", classKey: "lexReading:sameRole" },
      status: "allowed",
      cite: [
        { anchor: "same-role-words.md#before-and-after", quote: "To ask for B, put the word and the [fill-ask](/questions#fill-ask) blank first." },
        { anchor: "same-role-words.md#before-and-after", quote: "A is then the nearest phrase with the blank's role letter after the pair:" },
      ],
      agentText: [
        { anchor: "same-role-words.md#before-and-after", says: "Ask for B → the word and the fill-ask blank first; A = the nearest phrase with the blank's role letter after the pair (`yel abam zar zazozon vowurol.` = who does Azozon walk ahead of?)." },
        { anchor: "same-role-words.md#before-and-after", says: "Route join `zazozon zahelan zaol` lists every member in order; ordered range `zazozon aol zahelan` takes in everyone between; `zazozon abam zahelan` relates just the two, B as background.", name: "route-join-lists" },
        { anchor: "same-role-words.md#same-role-while", says: "Closed hinges close the same way: `herol` = during B and at no other time (`zazozon vowurol herol blozulul.`); closing *if* keeps *enough* and adds *no other route* → `thohel` = *if and only if*; a condition that is only needed, *only if* = `thebem`.", name: "near-miss" },
      ],
      accept: [{ text: "yel abam zar zazozon vowurol.", teach: true }],
      reject: [],
      choose: [
        { anchor: "same-role-words.md#before-and-after", name: "landmark-that-stays", picks: [{ form: "`gazuhothel blohahal` *behind the house*", when: "a landmark that stays put" }, { form: "`alam`", when: "behind someone who is moving too" }] },
      ],
    },
    {
      id: "sentence.sameRolePair.Hook",
      shape: "placement",
      summary: "the same-role word of a pair",
      placement: { scope: "clause", positions: [{ name: "word", min: 1, max: 1 }] },
      reads: { class: "detail:time", classKey: "lexReading:sameRole" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "To ask for B, put the word and the [fill-ask](/questions#fill-ask) blank first." },
      accept: [{ text: "yel abam zar zazozon vowurol.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.sameRolePair.Blank",
      shape: "placement",
      summary: "the fill-ask blank a same-role word relates",
      placement: { scope: "clause", positions: [{ name: "blank", min: 1, max: 1 }] },
      reads: { class: "detail:time", classKey: "lexReading:sameRole" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "To ask for B, put the word and the [fill-ask](/questions#fill-ask) blank first." },
      accept: [{ text: "yel abam zar zazozon vowurol.", teach: true }],
      reject: [],
    },
    // A bare word on a same-role root, no role letter (tokens.ts); no slot field names a same-role word.
    {
      id: "token.sameRole",
      shape: "word",
      summary: "listed citation between two phrases of one role (`zazozon abam zahelan vowurol.`): a same-role relation word",
      reader: "A word with no prefix glossed `before`, `after`, `while` or `like` (`.open` or `.closed`) between two phrases of the same prefix relates them: both fill that role in the same event, and the right one is the background. `z-X | before.open | z-Y | v-walk` = X walks before (ahead of) Y, and Y walks too; `z-X | v-walk | before.open | v-swim` = X walks before swimming; `after` = after or behind; `while` = at the same time; `z-X | like.open | z-Y | v-walk` = X, like Y, walks. The left phrase is the one right before the word. In a chain (`z-X | before.open | z-Y | before.open | z-W | v-walk`) each word relates its right phrase to the first phrase: X walks before Y and before W. `.open` leaves room for others (*and maybe others*); `.closed` says the right one is the whole of it: `while.closed` = only while, `like.closed` = like that one alone (not *exactly like*).",
      reads: {
        class: "detail:time",
        classKey: "lexReading:sameRole",
        classNote: "`A CITE B`: before, after, while between two phrases of one role. The detail hosts B, a second member of A's role in the same event: `values.role` `member`, the role's letter in `values.part` (`v` for two verbs). A is the phrase that fills that role, the one right before the word; in a chain each word's detail is the claim's, so each B relates to the chain's first phrase, as each hook of a hook chain does",
      },
      solve: {
        fn: "memberClaimsOf",
        rules: [
          { when: "plain", head: "holds(M)", body: ["holds(T)", "on(Id)"], kind: "holds" },
          { when: "view", head: "holds(view(H, M))", body: ["holds(view(H, T))", "on(Id)"], kind: "holds" },
        ],
        table: {
          row: 76,
          title: "Member claims: a same-role word's B, and each pair of members under a relation with no model",
          keys: "`lexReading:sameRole`, `overlay:likeness:cite` (role `member`); `overlay:likeness:adverb`, `overlay:exchange:adverb`, `overlay:proxy:adverb`, and `shared:distribute` with `overlay:likeness:adjective` or a kin number (role `distribute`)",
          anchors: "`same-role-words.md#same-role-words`, `relations.md#likeness`, `holder.md#what-the-holder-covers`, `predication.md#existence`",
          program: "A derived claim M holds wherever the claim's own term T does, so it is not read from a denied T and under MAY it holds in the worlds that hold T. A same-role word's B (`zazozon abam zahelan vowurol.`, `zazozon vowurol abam vazuvol.`): M is the clause with B in the role `values.part` names, or as its verb, without the same-role details (`zahelan vowurol.`, `zazozon vazuvol.`); in a chain each B has its own M. *Before* and *after* also give M with the other word on A (`zazozon abam zahelan vowurol.`: the term of `zahelan alam zazozon vowurol.`), and a closed `-l` one gives the open one. A name as B is written as a hosted phrase is; a new noun is a first mention of its own, at the role's letter and its number after A, `isa(nm(Id, z2), ogoze)` (`zodozel abam zogozel vowurol.`), and inside a holder's view its kind, as A is there. A hosted relation on `/h/` with no `bl-` word after a joined subject of names (`zazozon zalazun zal hewem vowurol.`): for each ordered pair A ≠ B, M is the clause with A as its subject and B as the word's model (`zazozon hewem blalazun vowurol.`). A SHARED `/ɡ/` likeness or kin number there (`zazozon zalazun zal gewem vowurol.`, `zazozon zalazun zal growamol vowurol.`): M is row 28's term of `A gewem blB.`. Inside a holder's view M is the holder's, as T is (`zazozon abam zahelan theyomalazun vowurol.`). A same-role word's M also holds from each other claim a row writes with the word on it: a list member's, an *or* item's, each verb's of a verb list, a universal's over its set, and the second clause of a hinge, a channel or a speech-act verb. Words on two roles give each B of the one with each B of the other. *Almost* or *barely* on the clause is in the shared part, so A's claim and each M have their own row 94. A denial of the shared part, by a list in no role the word relates (`zazozon abam zahelan vowurol vul.`) or by *not yet* or *no longer*, denies each M wherever it denies T: the rule has `neg(M)` and `neg(T)`, for each B's M and for A's own claim without the word, since a denied T says nothing of a claim with less in it, and row 72 writes the stage of each. *Never*, a denial reply and a denying say word deny the claim as a whole, and give no `neg(M)`. Nothing is written under a say word, for a rank list, or for a B that is a list or a clause",
        },
      },
      truth: [
        { says: "{A} abam {B} {P}.", truth: { event: [{ does: "P", who: "A" }, { does: "P", who: "B" }, { fact: "inTurn", who: "A", to: "B", claim: { does: "P", who: "A" } }] }, cite: { anchor: "same-role-words.md#same-role-words", quote: "B is a second member of A's role, in the same event: in *Azozon walks ahead of Ahelan*, Ahelan walks too." } },
        { says: "{A} alam {B} {P}.", truth: { event: [{ does: "P", who: "A" }, { does: "P", who: "B" }, { fact: "inTurn", who: "B", to: "A", claim: { does: "P", who: "B" } }] }, cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." } },
        { says: "{A} {P} abam {Q}.", truth: { event: [{ does: "P", who: "A" }, { does: "Q", who: "A" }, { fact: "then", from: { does: "P", who: "A" }, claim: { does: "Q", who: "A" } }] }, cite: { anchor: "same-role-words.md#before-and-after", quote: "Between two verbs, the word puts two acts of the same doer in order." } },
        { says: "{A} abam {B} {P} thelom.", truth: { all: [{ not: { does: "P", who: "A" } }, { not: { does: "P", who: "B" } }, { fact: "expected", claim: { does: "P", who: "A" } }, { fact: "expected", claim: { does: "P", who: "B" } }, { fact: "expected", claim: { fact: "inTurn", who: "A", to: "B", claim: { does: "P", who: "A" } } }] }, cite: { anchor: "same-role-words.md#same-role-words", quote: "Whatever the sentence says of that shared part, it says of each of the two. So when it denies the part, or says *almost* or *not yet*, neither of them does it: *Azozon, ahead of Ahelan, doesn't walk yet* says that Azozon doesn't walk yet, and that Ahelan doesn't either." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "same-role-words.md#before-and-after", quote: "B fills the same role, so in a line of walkers both walk." },
        { anchor: "same-role-words.md#same-role-words", quote: "The word itself has no role letter, like a hook." },
        { anchor: "same-role-words.md#same-role-words", quote: "B is a second member of A's role, in the same event: in *Azozon walks ahead of Ahelan*, Ahelan walks too." },
        { anchor: "same-role-words.md#before-and-after", quote: "When B is a new noun, it brings its own thing in, as [any new noun](/predication#existence) does." },
        { anchor: "same-role-words.md#before-and-after", quote: "When the sentence gives someone else's view, B's part is [in that view](/holder#what-the-holder-covers) too:" },
        { anchor: "same-role-words.md#before-and-after", quote: "The walking is what the two share, so when you deny it, or say [*not yet* or *no longer*](/already-still-yet#stage-of-change), you say so of both walkers:" },
        // The one A rule of a word between two phrases, a hook or a same-role word (`hookSameRole`, hooks/core.ts, cites the same sentence).
        { anchor: "hooks.md#closed-open", quote: "A is the phrase right before the hook, and it plays the same role as B." },
        { anchor: "same-role-words.md#same-role-words", quote: "In a chain `A WORD₁ B WORD₂ C`, each later word still relates its phrase to A, as each later hook does in a chain of hooks ([parallel chains](/in-clause-hooks#parallel-chains))." },
      ],
      agentText: [
        { anchor: "same-role-words.md#same-role-words", says: "same-role word = a relation word with its role letter dropped (`habam` → `abam`), put between two phrases of one role (two subjects, two objects, two verbs): A WORD B.", name: "same-role-word" },
        { anchor: "same-role-words.md#same-role-words", says: "Shares the box of hooks#closed-open: no role letter on the word; B, right after it, keeps A's role letter and is a second member of A's role in the same event; the ending reads as on that box (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} B the whole of it, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} maybe more; unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}).", name: "shares-box-of" },
        { anchor: "same-role-words.md#same-role-words", says: "The part the two share is said once, and what the sentence says of it, it says of each of the two: denied, or with *almost* or *not yet*, neither does it (*Azozon, ahead of Ahelan, doesn't walk yet* = nor does Ahelan); a hinge (`habam blarl`) relates two whole events instead.", name: "part-two-share" },
        { anchor: "same-role-words.md#same-role-words", says: "Four words, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: `abam` / `abal` *before*, *ahead of*; `alam` / `alal` *after*, *behind*; `erom` / `erol` *while*, *at the same time as*; `ewem` / `ewel` *like*.", name: "four-words-open" },
        { anchor: "same-role-words.md#same-role-words", says: "A same-role hook sits in the same place (`zuvayal am zazozon`) but changes who fills the role; a same-role word keeps both members and says how B relates to A.", name: "same-role-hook" },
        { anchor: "same-role-words.md#same-role-words", says: "One A rule for both: in a chain `A WORD₁ B WORD₂ C` each later word relates its phrase to the first A, as each later hook does (in-clause-hooks#parallel-chains), never to the B before it; a chain is no line (A to B, B to C).", name: "one-rule-for" },
        { anchor: "same-role-words.md#before-and-after", says: "B fills the same role (`zazozon abam zahelan vowurol.` = Azozon walks ahead of Ahelan, and Ahelan walks too; `zazozon alam zahelan vowurol.` = behind Ahelan).", name: "b-fills-same" },
        { anchor: "same-role-words.md#before-and-after", says: "A new noun as B brings its own thing in (predication#existence: `zodozel abam zogozel vowurol.` = a dog and a cat, and `zogozer` resumes the cat).", name: "new-noun-as" },
        { anchor: "same-role-words.md#before-and-after", says: "Under a holder, B's part is the holder's too (`zazozon abam zahelan theyomalazun vowurol.` = Alazun thinks Ahelan walks too).", name: "under-holder-b" },
        { anchor: "same-role-words.md#before-and-after", says: "A denial, *not yet* or *no longer* on the shared act is said of both (`zazozon abam zahelan thelom vowurol.` = neither has walked yet); *never* is about the times (`zazozon abam zahelan vowurol hal.` = at no time does Azozon walk ahead of Ahelan; each may still walk).", name: "denied-share" },
        { anchor: "same-role-words.md#before-and-after", says: "A chain relates each B to the first A (`zazozon abam zahelan abam zalazun vowurol.` = Azozon walks ahead of Ahelan and ahead of Alazun; nothing on Ahelan and Alazun's order); three in a line → the route join `zazozon zahelan zalazun zaol`.", name: "chain-relates-each" },
        { anchor: "same-role-words.md#before-and-after", says: "Between two verbs = two acts of the same doer in order, A = the verb right before the word (`zazozon vowurol abam vazuvol.` = walks before swimming; `zazozon vowurol alam vazuvol.` = walks after swimming).", name: "between-two-verbs" },
        { anchor: "same-role-words.md#before-and-after", says: "Blank as A → nothing moves (`yel zar abam zazozon vowurol.`).", name: "blank-as-nothing" },
      ],
      noTeaching: {
        "hooks.md#closed-open": "hooks.md#closed-open and same-role-words.md#same-role-words come before the first same-role word is taught (same-role-words.md#before-and-after, which shows it); they state the A rule it shares with hooks",
        "same-role-words.md#same-role-words": "hooks.md#closed-open and same-role-words.md#same-role-words come before the first same-role word is taught (same-role-words.md#before-and-after, which shows it); they state the A rule it shares with hooks",
      },
      accept: [{ text: "zazozon abam zahelan vowurol.", teach: true }, { text: "zazozon vowurol alam vazuvol.", teach: true }, "zazozon ewel zahelan vowurol.", "zazozon ewem zalazun vowurol.", "zazozon abam zahelan abam zalazun vowurol.", { text: "zazozon abam zahelan theyomalazun vowurol.", teach: true }, { text: "zazozon abam zahelan thelom vowurol.", teach: true }, "zazozon abam zahelan vowurol hal.", "zodozel abam zogozel vowurol.", "zazozon abam zahelan dodozel vayebel.", "yel zar abam zazozon vowurol."],
      reject: [],
    },

    // ---- the eight same-role words (`lexicon-overlays.csv`, `pos` `cite`): a hinge pair of one key in one row (`members`), the likeness words plain ----
    // The hinge words' overlay key would be the gloss override (`overlay:clause_hinge:*`, classes.ts), which the rows of
    // dependents/hinges.ts state with their own anchors; so no `classKey` here.
    {
      id: "overlay.clauseHinge.cite.before",
      memberId: "overlay.{member}.cite",
      idKey: "overlay:clause_hinge:*:before",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." },
      accept: [],
      reject: [],
      members: {
        before: {
          cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." },
          agentText: [
            { anchor: "same-role-words.md#before-and-after", says: "`abam` = A comes before B, in time or in a moving line (*before*, *ahead of*); `alam` = A comes after B (*after*, *behind*)." },
          ],
          accept: [{ text: "zazozon abam zahelan vowurol.", teach: true }, { text: "zazozon vowurol abam vazuvol.", teach: true }],
        },
        sameRoleBefore: {
          cite: { anchor: "same-role-words.md#before-and-after", quote: "With `-l`, Ahelan is the only one:" },
          agentText: [
            { anchor: "same-role-words.md#before-and-after", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: B may not be the only one; `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: B is the only one A is ahead of or behind (`zazozon abal zahelan vowurol.`, `zazozon alal zahelan vowurol.`)." },
          ],
          accept: [{ text: "zazozon abal zahelan vowurol.", teach: true }],
        },
      },
    },
    {
      id: "overlay.clauseHinge.cite.after",
      memberId: "overlay.{member}.cite",
      idKey: "overlay:clause_hinge:*:after",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." },
      accept: [],
      reject: [],
      members: {
        after: {
          cite: { anchor: "same-role-words.md#before-and-after", quote: "Use `abam` when A comes before B, in time or in a moving line, and `alam` when A comes after B." },
          agentText: [
            { anchor: "same-role-words.md#before-and-after", saidBy: "overlay.before.cite" },
          ],
          accept: [{ text: "zazozon alam zahelan vowurol.", teach: true }, { text: "zazozon vowurol alam vazuvol.", teach: true }],
        },
        sameRoleAfter: { accept: [{ text: "zazozon alal zahelan vowurol.", teach: true }] },
      },
    },
    {
      id: "overlay.clauseHinge.cite.while",
      memberId: "overlay.{member}.cite",
      idKey: "overlay:clause_hinge:*:while",
      shape: "word",
      slots: [{ set: "overlay.clauseHinge" }],
      reads: { class: "detail:time" },
      status: "allowed",
      cite: { anchor: "same-role-words.md#same-role-while", quote: "Use `erom` when A and B happen at the same time." },
      accept: [],
      reject: [],
      members: {
        while: {
          cite: [],
          agentText: [
            { anchor: "same-role-words.md#same-role-while", says: "`erom` = A and B happen at the same time.", name: "and-b-happen" },
            { anchor: "same-role-words.md#same-role-while", says: "Most often B is a second verb of the same doer (`zazozon vowurol erom vozuyel.` = Azozon walks while singing); between two subjects = *at the same time as* (`zazozon erom zahelan vozuyel.`).", name: "most-often-b" },
          ],
          accept: [{ text: "zazozon vowurol erom vozuyel.", teach: true }, { text: "zazozon erom zahelan vozuyel.", teach: true }, { text: "zazozon vezuyol erom vowurol.", teach: true }],
        },
        whileOnly: {
          cite: { anchor: "same-role-words.md#same-role-while", quote: "With `-l`, `erol` keeps the reading of *while* and adds that B is the whole of it: A happens during B and at no other time." },
          agentText: [
            { anchor: "same-role-words.md#same-role-while", says: "`erol` keeps *while* and adds that B is the whole of it: A happens during B and at no other time = *only while* (`zazozon vezuyol erol vowurol.` = talks only while walking; `zazozon vezuyol erom vowurol.` = talks while walking, and B may not be the only time)." },
          ],
          accept: [{ text: "zazozon vezuyol erol vowurol.", teach: true }],
        },
      },
    },
    {
      id: "overlay.like.cite",
      shape: "word",
      slots: [{ set: "overlay.likeness", root: "like" }],
      reads: {
        class: "detail:likeness",
        classKey: "overlay:likeness:cite",
        classNote: "the same-role word *like*, `A CITE B`: the detail hosts B, the case A matches and a second member of A's role (`values.role` `member`, the role's letter in `values.part`)",
      },
      status: "allowed",
      cite: [
        { anchor: "same-role-words.md#same-role-like", quote: "Use `ewem` between the two, with the case to match as B." },
        { anchor: "same-role-words.md#same-role-like", quote: "B is a second member of the same role, so Ahelan walks too." },
      ],
      agentText: [
        { anchor: "same-role-words.md#same-role-like", says: "`ewem` between two phrases of one role = A, like B: B is a second member of the same role (B does it too) and the case held up for A to match (`zazozon ewem zahelan vowurol.` = Azozon, like Ahelan, walks).", name: "between-two-phrases" },
        { anchor: "same-role-words.md#same-role-like", says: "A fill-ask reply may use the word; as in any reply of more than one noun, both members keep the blank's role letter (`yel zar vowurol. zazozon ewem zahelan.`).", name: "fill-ask-reply" },
        { anchor: "same-role-words.md#same-role-like", says: "A `/ɡ/` likeness word limits who counts (`zual gewem blazozon vowurol.` = everyone like Azozon walks); `ewem` limits nothing and relates two members.", name: "likeness-word-limits" },
      ],
      accept: [{ text: "zazozon ewem zahelan vowurol.", teach: true }, { text: "yel zar vowurol. zazozon ewem zahelan.", teach: true }],
      reject: [],
      choose: [
        { anchor: "same-role-words.md#same-role-like", picks: [{ form: "the hook `am` (`zuvayal am zazozon vowurol.` = the family, such as Azozon, walks)", when: "B is one example of A, so part of A" }, { form: "`ewem`", when: "B stands beside A" }] },
      ],
    },
    {
      id: "overlay.likeClosed.cite",
      shape: "word",
      slots: [{ set: "overlay.likeness", root: "likeClosed" }],
      reads: { class: "detail:likeness", classKey: "overlay:likeness:cite" },
      status: "allowed",
      cite: [
        { anchor: "same-role-words.md#same-role-like", quote: "Use `ewem` between the two, with the case to match as B." },
        { anchor: "same-role-words.md#same-role-like", quote: "`ewel` has no role letter, and the phrase after it keeps A's role letter, here `z`." },
      ],
      agentText: [
        { anchor: "same-role-words.md#same-role-like", says: "`ewel` = like B, and B alone (`zazozon ewel zahelan vowurol.`)." },
      ],
      accept: [{ text: "zazozon ewel zahelan vowurol.", teach: true }],
      reject: [],
    },

    // ---- reservation rows (§ Role-letter structure of unassigned-reserved.md) ----
    // `sameRoleSides` is ruled by the `allowed` row of hooks/discourse.ts; this row is its hand entry.
    {
      id: "reserved.sameRoleSides",
      shape: "word",
      rejection: "sameRoleSides",
      status: "closed",
      decision: "D-66",
      advice: "Put a phrase of B's role on each side of the word, A right before it and B right after it; a lone listed word is the root's own citation (`abam.`).",
      site: "same-role-words.md#before-and-after",
      cite: [{ anchor: "same-role-words.md#same-role-words", quote: "A phrase in another role can't stand between A and the word." }, { anchor: "same-role-words.md#same-role-while", quote: "Use `erom` when the two share the rest of the sentence, so it is said once." }],
      agentText: [
        { anchor: "same-role-words.md#same-role-words", says: "A = the phrase right before the word, in B's role, the box's A rule: a phrase of another role between A and the word is an error; B a verb → A is the verb right before the word, not the subject.", name: "phrase-right-before" },
        { anchor: "same-role-words.md#same-role-words", says: "Alone as a one-word reply the word is its root's citation (`abal` = *backpack*).", name: "alone-as-one" },
        { anchor: "same-role-words.md#same-role-while", says: "Two events with their own doers and verbs → the hinge, each event its own sentence after `blarl` (`zazozon vowurol herom blarl zahelan vozuyel.`); `erom` when the two share the rest of the sentence." },
      ],
      accept: ["zazozon abam zahelan vowurol.", "abam.", "abal.", "zazozon abam zahelan dodozel vayebel.", "zahelan davogel vowuyal erom vowurol."],
      reject: [
        "zazozon abam vowurol.",
        // A phrase of another role between A and the word: A is the phrase right before it (hooks.md#closed-open).
        "zazozon dodozel abam zahelan vayebel.",
        "zahelan vowuyal davogel erom vowurol.",
        "zazozon vowurol huzugom abam vazuvol.",
        "zazozon vowurol abam zahelan.",
        "zazozon abam.",
        "abam zahelan zazozon vowurol.",
        "yel abam zahelan zazozon vowurol.",
        "zazozon vowurol xal abam zahelan vowurol.",
        // Two events with their own doers and verbs: the *while* hinge (`herom blarl`), not `erom`.
        "zazozon vowurol erom zahelan vozuyel.",
      ],
    },
    // A same-role word given the hook job `extraNoun`, `genitive` or `stray` (this row), or followed by a `/b/` phrase
    // (`.b`): `enforceSameRoleWord` (enforce-structure.ts, from `enforceUnitList`) raises both, before `sameRoleSides`.
    {
      id: "reserved.sameRoleExtraNoun",
      shape: "placement",
      rejection: "sameRoleExtraNoun",
      slots: [{ kind: "hook", reading: ["sameRole"], job: ["extraNoun", "genitive", "stray"] }],
      status: "closed",
      decision: "D-66",
      advice: "A landmark goes on the `/h/` relation (`habam blahelan`).",
      message: "a same-role word takes no /b/ after it: B keeps A's /z/, /d/ or /v/; a landmark goes on the /h/ relation with bl- (`habam blohahal`)",
      site: "same-role-words.md#before-and-after",
      accept: ["zazozon vowurol habam blahelan.", "zazozon vowurol al blahelan."],
      reject: ["zazozon vowurol abam bahelan.", "bazozon abam bahelan.", "zazozon vowurol ewem bahelan."],
    },
    {
      id: "reserved.sameRoleExtraNoun.extraNoun",
      shape: "partner",
      rejection: "sameRoleExtraNoun",
      slots: [{ kind: "hook", reading: ["sameRole"] }],
      partner: { side: "after", need: "forbidden", adjacent: true, slot: { roles: ["extraNoun"] } },
      status: "closed",
      decision: "D-66",
      site: "same-role-words.md#before-and-after",
      accept: ["zazozon vowurol habam blahelan.", "zazozon abam zahelan vowurol."],
      reject: ["zazozon vowurol abam bahelan.", "bazozon abam bahelan.", "zazozon vowurol ewem bahelan."],
    },
    // A same-role form of a relation word other than the four: the root's citation in a clause, a questions-family id.
    {
      id: "reserved.sameRoleOtherRelation", cite: [{ anchor: "same-role-words.md#same-role-words", quote: "Four relation words have a same-role form." }], agentText: [{ anchor: "same-role-words.md#same-role-words", saidBy: "token.sameRole#four-words-open" }],
      shape: "word",
      rejection: "citationInClause",
      status: "closed",
      decision: "D-67",
      site: "same-role-words.md#before-and-after",
      accept: [],
      reject: [
        { text: "zazozon vowurol ahom vezuvel.", rejection: "citationInClause" },
        { text: "zazozon arum zahelan vowurol.", rejection: "citationInClause" },
        { text: "zazozon anem zahelan vowurol.", rejection: "citationInClause" },
        { text: "zazozon ezem zahelan vowurol.", rejection: "citationInClause" },
        { text: "zazozon edam zahelan vowurol.", rejection: "citationInClause" },
        { text: "zazozon eham zahelan vowurol.", rejection: "citationInClause" },
      ],
    },
    // **-n** / **-r** on a same-role root in a sentence that has a clause (`enforceSameRoleEndings`, enforce-word.ts): no
    // field holds *the sentence has a clause*, and no set holds the four same-role roots.
    {
      id: "reserved.sameRoleEnding",
      shape: "predicate",
      rejection: "sameRoleEnding",
      predicate: "enforceSameRoleEndings",
      status: "open",
      note: "No reading yet: **-m** is open and **-l** closed.",
      message: "a same-role word ends in -m (open) or -l (closed); -n and -r have no reading",
      site: "same-role-words.md#before-and-after",
      accept: ["aban.", "ewer."],
      reject: [
        "zazozon aban zahelan vowurol.",
        "zazozon ewer zahelan vowurol.",
        "zazozon alan zahelan vowurol.",
        "zazozon eror zahelan vowurol.",
        "zazozon ewen zalazun vowurol.",
      ],
    },
  ],
  prose: {
    judged: ["same-role-words.md"],
    noise: [
      { anchor: "same-role-words.md#before-and-after", quote: "Both of these end in `-m`, so Ahelan may not be the only one Azozon walks ahead of or behind.", why: "the meaning of the open ending in the examples" },
      { anchor: "same-role-words.md#before-and-after", quote: "With `-l`, Ahelan is the only one:", why: "the meaning of the closed ending in the examples" },
      { anchor: "same-role-words.md#before-and-after", quote: "[*Never*](/restrictors#only-when-never-hal) is about the times instead.", why: "the meaning of `hal`, a word of restrictors/core.ts, beside a same-role word" },
      { anchor: "same-role-words.md#before-and-after", quote: "`zazozon abam zahelan vowurol hal.` says that there is no time when Azozon walks ahead of Ahelan, and each of them may still walk.", why: "the meaning of `hal` in the example, not a rule of form" },
      { anchor: "same-role-words.md#before-and-after", quote: "`zazozon zahelan zaol` lists every member in order (*Azozon, then Ahelan*).", why: "a compare-with on rank joins, taught on their own page" },
      { anchor: "same-role-words.md#before-and-after", quote: "`zazozon abam zahelan` relates only the two, with Ahelan as the background.", why: "the meaning of `abam` against the joins, not a rule of form" },
      { anchor: "same-role-words.md#same-role-while", quote: "With `-l`, `erol` keeps the reading of *while* and adds that B is the whole of it: A happens during B and at no other time.", why: "the meaning of `erol`, not a rule of form" },
      { anchor: "same-role-words.md#same-role-while", quote: "English says *only while*.", why: "the English for `erol`" },
      { anchor: "same-role-words.md#same-role-while", quote: "With `erom`, the walking may not be the only time Azozon talks.", why: "the meaning of `erom` in the example" },
      { anchor: "same-role-words.md#same-role-while", quote: "The *while* hinge `herol` is *during B and at no other time* (`zazozon vowurol herol blozulul.` *Azozon walks only while the thunderstorm lasts.*).", why: "a compare-with on a closed hinge, a word of causation/because.ts" },
      { anchor: "same-role-words.md#same-role-while", quote: "Closing *if* keeps *enough* and adds *no other route*, so `thohel` is *if and only if*.", why: "a compare-with on a closed hinge, a word of another family" },
      { anchor: "same-role-words.md#same-role-while", quote: "A condition that is only needed, English *only if*, is `thebem`.", why: "a compare-with on a hinge, a word of another family" },
      { anchor: "same-role-words.md#intermediate-english-to-ageben", quote: "*Alazun claps only while walking.*", why: "an exercise prompt in English" },
      { anchor: "same-role-words.md#intermediate-ageben-to-english", quote: "(Alazun alone, no others)", why: "an answer's gloss" },
      { anchor: "same-role-words.md#intermediate-pick-one", quote: "*Azozon sings only while dancing.*", why: "an exercise prompt in English" },
      { anchor: "same-role-words.md#intermediate-pick-one", quote: "*Only while* says dancing is the whole of it, so the word takes **-l**; with **-m**, Azozon might also sing at other times.", why: "a practice answer's meaning, not a rule of form" },
      { anchor: "same-role-words.md#intermediate-what-changes", quote: "The **-m** form leaves room for others besides Azozon; the **-l** form says Azozon is the only one.", why: "a practice answer's meaning, not a rule of form" },
    ],
    pending: [],
  },
  summaries: {
    texts: [
      { anchor: "same-role-words.md#same-role-words", says: "Tell from a hook by length: a whole root + ending (four letters or more).", kind: "noise", about: "remark", why: "a way to tell the two apart by sight; the hooks and the same-role words are listed words, so their length rules out no form" },
    ],
    order: [
      { anchor: "same-role-words.md#same-role-words", order: ["token.sameRole#same-role-word", "token.sameRole#shares-box-of", "reserved.sameRoleSides#phrase-right-before", "token.sameRole#part-two-share", "noise", "token.sameRole#four-words-open", "reserved.sameRoleSides#alone-as-one", "token.sameRole#same-role-hook", "token.sameRole#one-rule-for"] },
      { anchor: "same-role-words.md#before-and-after", order: ["overlay.before.cite", "token.sameRole#b-fills-same", "token.sameRole#new-noun-as", "token.sameRole#under-holder-b", "overlay.sameRoleBefore.cite", "token.sameRole#denied-share", "token.sameRole#chain-relates-each", "token.sameRole#between-two-verbs", "sentence.unit.sameRolePair", "token.sameRole#blank-as-nothing", "sentence.unit.sameRolePair#route-join-lists", "choose sentence.unit.sameRolePair#landmark-that-stays"] },
      { anchor: "same-role-words.md#same-role-while", order: ["overlay.while.cite#and-b-happen", "overlay.while.cite#most-often-b", "overlay.whileOnly.cite", "reserved.sameRoleSides", "sentence.unit.sameRolePair#near-miss"] },
      { anchor: "same-role-words.md#same-role-like", order: ["overlay.like.cite#between-two-phrases", "overlay.likeClosed.cite", "overlay.likeClosed.adverb#model-has-same (src/grammar/relations/core.ts)", "overlay.likeClosed.adverb#neither-is-exactly (src/grammar/relations/core.ts)", "overlay.like.cite#fill-ask-reply", "choose overlay.like.cite", "overlay.like.cite#likeness-word-limits"] },
    ],
  },
} satisfies GrammarFile;
