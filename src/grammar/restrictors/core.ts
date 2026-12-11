// The rows of restrictors.md (the restrictors family): the restrictors and the occasion family row;
// what the engines do today (filled in P2 of grammar-tables-sakes-restrictors).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/restrictors/core.ts",
  families: [
    {
      // The profile in full (scope-profiles.ts), so it can become `{ fromRows: "occasion" }`. The occasion list
      // (`restrictorOccasions`, scope.ts) and `hinge-occasion` stay code (run-state R4, Fields).
      family: "occasion",
      anchor: "restrictors.md#only-when-never-hal",
      seat: "body",
      order: "text",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["attitude", "intention", "ability"] }],
      // The two forms of `FRAME_KEY_TABLE` (scope.ts): the `/h/` restrictor reaches the clause, the `/w/` one its adjective.
      forms: [
        { key: "lexReading:restrictor", reach: "clause", anchor: "restrictors.md#only-when-never-hal", note: "`/h/` limits the whole clause; `/w/` limits one adjective (`restrictors.md#on-the-following-adjective-w`). An `/h/` restrictor's frame holds its occasions in text order (`occasions`): the unbroken run of occasion words on `/h/` right before it, which the resolve stage marks (`ScopeFrame.occasions`). An `/h/` word with a frame reading of its own (FORMER `helam`, RESIDUE `haram`) or an as-of word ends the run and keeps its own reading, so it pairs with the restrictor by text order (`residue-and-former.md#former-climate`). An earlier restrictor ends the run too, since an occasion is one simple content word (`restrictors.md#listed-occasions-open`) or an `/h/` word with its `/b/` (`zahelan vozuyel halam blozulul hal.`, `more-occasions.md#occasions-vs-a-dependent-when`), and never a restrictor with its own list. Each occasion stays a `unit:h` detail of the claim; the frame points at it, and it is no frame of its own" },
        { key: "lexReading:restrictor:w", reach: "adjective", anchor: "restrictors.md#on-the-following-adjective-w" },
      ],
      boundaryColumn: "outerFrames",
      // An `/h/` or `/w/` word, so a short reply keeps it (read-reply.ts `carries`).
      inShortReply: "carried",
      // No wrap and no composesWith: the solver's restrictor branch (translate.ts) stays code.
    },
  ],
  constructions: [
    // ---- the restrictor reading (classify.ts `isRestrictor`, over `RESTRICTOR_CORE`: a list of series + ending pairs,
    // `-n` never). No slot names the list, which is no exported set (run-state R4, Fields). ----
    {
      id: "word.reading.restrictor",
      shape: "word",
      summary: "restrictor",
      reads: { class: "frame:occasion", family: "occasion", classKey: "lexReading:restrictor", reach: "clause" },
      // The realizer writes a restrictor right after its occasions, after the verb (`occasionFrame`, frames-occasion.ts).
      prefer: { preferSlot: "restrictors" },
      solve: [
        {
          fn: "Translator.body",
          rules: [
            { head: "holds(T)", body: ["on(Id)"], kind: "holds", when: "hual" },
            { head: "always(T)", body: ["on(Id)"], kind: "always", when: "hualMark" },
            { head: "holds(neg(T))", body: ["on(Id)"], kind: "holds", when: "hal" },
            { head: "never(T)", body: ["on(Id)"], kind: "never", when: "halMark" },
            { head: "{ holds(T[X]) }", body: ["holds(isa(X, K))", "not holds(neg(T[X]))", "on(Id)"], kind: "choice", when: "huam" },
            { head: "holds(T[X])", body: ["holds(isa(X, K))", "not holds(neg(T[X]))", "switch(defaults)", "on(Id)"], kind: "holds", when: "huam" },
            { head: "{ holds(T) }", body: ["on(Id)"], kind: "choice", when: "hualMay" },
            { head: "holds(may(T))", body: ["on(Id)"], kind: "holds", when: "hualMay" },
            { head: "always(may(T))", body: ["on(Id)"], kind: "always", when: "hualMay" },
            { head: "clash(always(may(T)))", body: ["never(T)", "on(Id)"], kind: "clash", when: "hualMay" },
            { head: "clash(always(may(T)))", body: ["never(P)", "fits(P, T)", "on(Id)"], kind: "clash", when: "hualMay" },
          ],
          table: {
            row: 15,
            title: "Bare *always* / *never*",
            keys: "`lexReading:restrictor` (`hual`, `hal`, `huam`)",
            anchors: "`restrictors.md#always-hual`, `restrictors.md#only-when-never-hal`",
            program: "Bare `hual` + P: row 1 plus the marker `always(P)`; bare `hal`: row 2 plus `never(P)`; open `huam`: row 10's choice rule. With listed exceptions or occasions, only the marker: `zazozon vowurol herulal hual.` claims nothing about the rainy times, so walking in the rain is neither entailed nor denied",
          },
        },
        {
          fn: "Translator.body",
          rules: [
            { head: "always(T)", body: ["on(Id)"], kind: "always", when: "hualMark" },
            { head: "never(T)", body: ["on(Id)"], kind: "never", when: "halMark" },
          ],
          table: {
            row: 38,
            title: "A restrictor's occasion clause (R4d-6)",
            keys: "`lexReading:standIn` (link) on a restrictor's `blarl` (`huxal blarl …`)",
            anchors: "`restrictors.md#only-when-never-hal`",
            program: "Row 15 with listed occasions: only the marker, `never(P)` / `always(P)`, with the occasion's nested reading in the marker's data (`zawan vebal huxal blarl zayan vavobol al blohahal.`). The stand-in is used",
          },
        },
      ],
      status: "allowed",
      cite: [
        { anchor: "restrictors.md#only-when-never-hal", quote: "In Ageben you name each of those times with an **occasion** word, a time or case word on the adverb letter `h`, and then end the list with the restrictor **`hal`**." },
        { anchor: "restrictors.md#restrictors", quote: "On the letter `w`, right before an adjective, a restrictor limits that adjective instead of the whole clause." },
        { anchor: "restrictors.md#on-the-following-adjective-w", quote: "To limit one adjective instead, as in *never sleepy* or *sometimes sleepy*, use the same vowels and endings on the letter `w`, and put the word right before the adjective." },
      ],
      accept: ["zazozon vowurol herulal hal.", "zahelan vozuyel hual.", "zalazun veruvol har.", "zazozon wal guzemel.", "zazozon werulal wal guzemel."],
      reject: [],
    },

    // ---- the restrictor groups (`RESTRICTOR_CONSTRUCTIONS`, construction-trace.ts `restrictorIds`). Written out, one
    // per member, since their cites differ. A word's id comes from its series alone (`RESTRICTOR_GROUP`): `a` onlyWhen
    // (so `har` *sometimes* too), `ua` always, `u` sometimes, `e` `ae` `ue` set (run-state R4, Differences).
    // `restrictor.ranked` is more-occasions.md's (restrictors/occasions.ts). ----
    {
      id: "restrictor.onlyWhen",
      idKey: "lexReading:restrictor",
      shape: "word",
      summary: "hal only when / never",
      slots: [{ set: "parser.RESTRICTOR_CONSTRUCTIONS", root: "onlyWhen" }],
      status: "allowed",
      cite: [
        { anchor: "restrictors.md#only-when-never-hal", quote: "English *only when it rains* names the times when a claim is true and rules out every other time." },
        { anchor: "restrictors.md#only-when-never-hal", quote: "The list of times is empty and still closed, so there's no time when the claim holds, and bare `hal` means *never*:" },
        { anchor: "restrictors.md#on-the-following-adjective-w", quote: "On `w`, *never* is about *sleepy*." },
        { anchor: "restrictors.md#listed-occasions-open", quote: "Open `-m` leaves room for occasions you didn't list, so the claim no longer means *only when*." },
        { anchor: "restrictors.md#listed-occasions-open", quote: "With no occasion before it, `ham` is the open form of *never*:" },
        { anchor: "review.md#beginner-pick-one", quote: "Closed **`hal`** says night is the only time; open **`ham`** leaves room for other times." },
      ],
      accept: [
        "zazozon vowurol herulal hal.",
        "zalazun vowurol hal.",
        "zalazun vowurol ham.",
        "zazozon vezuvel herulal hanurul hal.",
        "zazozon vezuvel herulal hanurul ham.",
        "zazozon wal guzemel.",
        "zazozon werulal wal guzemel.",
        "zalazun veruvol har.",
      ],
      reject: [],
      differ: [
        ["zodozel wal guzemel veruvol.", "zodozel guzemel veruvol hal."],
        ["zazozon vezuvel herulal hanurul hal.", "zazozon vezuvel herulal hanurul ham."],
      ],
    },
    {
      id: "restrictor.always",
      idKey: "lexReading:restrictor",
      shape: "word",
      summary: "hual always",
      slots: [{ set: "parser.RESTRICTOR_CONSTRUCTIONS", root: "always" }],
      status: "allowed",
      cite: [
        { anchor: "restrictors.md#always-hual", quote: "To say a claim holds at every time, use **`hual`**, the restrictor with the two vowels `u` then `a`." },
        { anchor: "restrictors.md#always-hual", quote: "It works like the join `zual` *everything* ([everything](joins.md#everything-ua)): on its own it covers every time, and items before it are the ones left out." },
        { anchor: "restrictors.md#always-hual", quote: "Closed `-l` leaves no room for exceptions you haven't listed." },
        { anchor: "restrictors.md#always-hual", quote: "The next sentence has the same words as *Azozon walks only when it rains*, with `hual` in place of `hal`, and the rainy times are now the ones the claim leaves out:" },
        { anchor: "restrictors.md#listed-occasions-open", quote: "The table's second row is the same choice for [always](#always-hual): closed `hual`, with or without exceptions, and open `huam`, which leaves room for exceptions you haven't listed." },
        { anchor: "more-occasions.md#more-occasions", quote: "`hual` you know: it's *always except when…*, every time minus the exceptions you list." },
        { anchor: "review-intermediate.md#intermediate-what-changes", quote: "With **`hual`**, Alazun fights at every time except at night." },
      ],
      accept: ["zahelan vozuyel hual.", "zahelan vozuyel huam.", "zazozon vowurol herulal hual.", "zazozon vowurol herulal huam.", "zalazun wual guzemel."],
      reject: [],
      differ: [
        ["zahelan vozuyel hual.", "zahelan vozuyel huam."],
        ["zazozon vowurol herulal hal.", "zazozon vowurol herulal hual."],
      ],
    },
    {
      // `hur` *some other time*; `hul` / `hum` (more-occasions.md) trace it too.
      id: "restrictor.sometimes",
      idKey: "lexReading:restrictor",
      shape: "word",
      summary: "sometimes / anytime / some other time",
      slots: [{ set: "parser.RESTRICTOR_CONSTRUCTIONS", root: "sometimes" }],
      status: "allowed",
      cite: [
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "`hur` is about an occasion outside the times already under discussion." },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "With occasion words before it, `hur` means a time other than the listed ones, so you can also name the occasion yourself:" },
        { anchor: "more-occasions.md#more-occasions", quote: "`hul`, `hual` and `huel` start with `u`, and the listed times are taken out: `hul` is *not when* those times, `hual` is every time but those, and `huel` is any time but those." },
      ],
      accept: ["zahelan vowurol hur.", "yuol. zahelan vowurol hur.", "zahelan vowurol herulal hur.", "zahelan wur guzemel.", "zazozon vowurol herulal hul.", "zazozon vowurol herulal hum."],
      reject: [],
      differ: [["zazozon vowurol herulal hul.", "zazozon vowurol herulal hual."]],
    },
    {
      // `her` *anytime*; the set words of more-occasions.md (`hel`, `hael`, `huel`) trace it too.
      id: "restrictor.set",
      idKey: "lexReading:restrictor",
      shape: "word",
      summary: "set / invert / inclusive restrictor",
      slots: [{ set: "parser.RESTRICTOR_CONSTRUCTIONS", root: "set" }],
      status: "allowed",
      cite: [
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "`her` says any one particular time will do, whichever you pick, and the claim about every time is `hual`:" },
        { anchor: "more-occasions.md#more-occasions", quote: "Open `hem` also allows *or never*." },
        { anchor: "more-occasions.md#more-occasions", quote: "The *anytime* is the one you know from `her`: any one time will do, whichever you pick, where *always* is every time." },
        { anchor: "more-occasions.md#more-occasions", quote: "`hul`, `hual` and `huel` start with `u`, and the listed times are taken out: `hul` is *not when* those times, `hual` is every time but those, and `huel` is any time but those." },
        { anchor: "more-occasions.md#more-occasions", quote: "Each row pairs a closed `-l` word with an open `-m` word, and the table gives the open word's English where it has its own: `ham` is *when…, among other occasions* (bare, *never, as far as I know*), `hem` also allows *or never*, `hum` is *not when…, for one*, and bare `huam` is *usually*." },
        { anchor: "more-occasions.md#more-occasions", quote: "`/w/` uses that same map on the next adjective or prefix-less hook: `wal`, `wam`, `wual`, `wuam`, `war`, `wer` and `wur`, which you know, and now every row of the table." },
      ],
      accept: [
        "zahelan vowurol her.",
        "zalazun wer guzemel.",
        "zazozon vowurol herulal hanurul hel.",
        "zazozon vowurol herulal hanurul hem.",
        "zalazun vezuvel herulal hozulal hael.",
        "zalazun vezuvel herulal hozulal haem.",
        "zazozon vowurol herulal huel.",
        "zazozon vowurol herulal huem.",
        "zazozon werulal wanurul wael guzemel.",
        "zazozon werulal wanurul wel guzemel.",
      ],
      reject: [],
      differ: [
        ["zahelan vowurol her.", "zahelan vowurol hual."],
        ["zazozon vowurol herulal hanurul hel.", "zazozon vowurol herulal hanurul hem."],
        ["zazozon vowurol herulal hual.", "zazozon vowurol herulal huel."],
      ],
    },

    // ---- reservations (§ Restrictors) ----
    {
      // `wubam` before `-r` / `-n` (joins/structure.ts's `joinDetail` rule). Placed under § Restrictors, where its hand
      // entry stood (plan Open decision 3 (a)).
      id: "reserved.joinDetail",
      shape: "word",
      rejection: "joinDetail",
      status: "open",
      note: "*Respectively something* has no reading.",
      site: "list-structure.md#respectively",
      accept: [],
      reject: [
        "zazozon zalazun zal gelazem gamezem wubam gar.",
        "zazozon zalazun zal gelazem gamezem wubam gan.",
        "zazozon zalazun zal vowurol veruvol wubam var.",
        "zazozon zalazun zal vowurol veruvol wubam van.",
      ],
    },
  ],
  prose: {
    judged: ["restrictors.md"],
    noise: [
      { anchor: "restrictors.md#restrictors", quote: "Use a **restrictor** when you want to say *when* a claim counts: *only when it rains*, *never*, *always*.", why: "a summary of the uses; the absolutes are English glosses" },
      { anchor: "restrictors.md#only-when-never-hal", quote: "English *only* has another use that isn't about time.", why: "about English *only*; no form is ruled out" },
      { anchor: "restrictors.md#only-when-never-hal", quote: "*Only Azozon walks* limits who walks, and for that you put a join after the one name, where closed `-l` says that this one item is the whole list ([how many items](joins.md#standalone-phrase)):", why: "the single-item join, whose rows are joins'" },
      { anchor: "restrictors.md#always-hual", quote: "That's *always, as far as I know*, which English usually says as *usually* or *as a rule*:", why: "an English gloss of `huam`" },
      { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "It's the usual word for English *sometimes*, alongside *never* and *always*, and it doesn't mean *often*.", why: "a contrast with English words; no form is ruled out" },
      { anchor: "restrictors.md#again", quote: "It's an ordinary adverb on `/h/`: it describes the action itself, so no occasion words come before it, and like any adverb it can go anywhere in the sentence.", why: "`herugom` is no restrictor; the adverb's rows are clause's" },
      // Practice
      { anchor: "restrictors.md#beginner-english-to-ageben", quote: "*Azozon swims only when it rains.*", why: "a practice prompt" },
      { anchor: "restrictors.md#beginner-english-to-ageben", quote: "z-Azozon | v-swim | h-rain | h-only-when :::", why: "a practice gloss" },
      { anchor: "restrictors.md#beginner-english-to-ageben", quote: "*Alazun never swims.*", why: "a practice prompt" },
      { anchor: "restrictors.md#beginner-english-to-ageben", quote: "z-Alazun | v-swim | h-never :::", why: "a practice gloss" },
      { anchor: "restrictors.md#beginner-english-to-ageben", quote: "*Ahelan always swims, except at night.*", why: "a practice prompt" },
      { anchor: "restrictors.md#beginner-english-to-ageben", quote: "z-Ahelan | v-swim | h-night | h-always-except :::", why: "a practice gloss" },
      { anchor: "restrictors.md#beginner-ageben-to-english", quote: "::: details Show answer z-Ahelan | v-sit | h-always.open", why: "a practice gloss" },
      { anchor: "restrictors.md#beginner-ageben-to-english", quote: "::: details Show answer z-Alazun | [w-always | g-angry]", why: "a practice gloss" },
      { anchor: "restrictors.md#beginner-ageben-to-english", quote: "*Alazun is always angry.* :::", why: "a practice answer" },
      { anchor: "restrictors.md#beginner-ageben-to-english", quote: "::: details Show answer z-Ahelan | [w-night | w-only-when | g-sleepy]", why: "a practice gloss" },
      { anchor: "restrictors.md#beginner-ageben-to-english", quote: "*Ahelan is sleepy only at night.* :::", why: "a practice answer" },
      { anchor: "restrictors.md#beginner-pick-one", quote: "*Alazun always runs.*", why: "a practice prompt" },
      { anchor: "restrictors.md#beginner-pick-one", quote: "z-Alazun | v-run | h-always", why: "a practice gloss" },
      { anchor: "restrictors.md#beginner-pick-one", quote: "Bare **`hual`** is *always*; bare **`hal`**, an empty list of times, is *never*. :::", why: "a practice answer; restates the `hal` and `hual` sections" },
      { anchor: "restrictors.md#beginner-fix-it", quote: "Closed **`hal`** says *only* when it rains; open **`ham`** leaves room for other times. :::", why: "a practice answer; restates the open list" },
    ],
    pending: [
      { anchor: "restrictors.md#only-when-never-hal", quote: "What makes an `/h/` word an occasion is the restrictor after it. [Adverbs](clause.md#adverbs-h) on `/h/` normally say how the action happens, and two in a row with no restrictor both describe the walk:", why: "the occasion list is the scope stage's (`restrictorOccasions`, scope.ts), and no row field states a run of words that a frame word ends (run-state R4, Fields)" },
      { anchor: "restrictors.md#always-hual", quote: "It covers every time, including whatever time a plain sentence is about, so *Ahelan always sings* and *Ahelan doesn't sing* can't both be true.", why: "a solver clash (the restrictor branch of translate.ts); no row field states one (run-state R4, Fields)" },
      { anchor: "restrictors.md#always-hual", quote: "So put `hual` first to say the thing is possible on every occasion: `hual zazozon vowurol thomam.` is *Azozon may walk any time*.", why: "MAY under `hual` is the solver's (translate.ts, R4b-23); no row field states it (run-state R4, Fields)" },
      { anchor: "restrictors.md#always-hual", quote: "That can't be true together with *Azozon never walks* (`zazozon vowurol hal.`).", why: "a solver clash (the restrictor branch of translate.ts); no row field states one (run-state R4, Fields)" },
      { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "Bare `hur` says only that some such other occasion exists.", why: "the solver has no row for an `-r` restrictor (`noRow`, translate.ts), so nothing states what bare `hur` claims (run-state R4, Fields)" },
    ],
  },
} satisfies GrammarFile;
