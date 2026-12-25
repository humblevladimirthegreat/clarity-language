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
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["attitude", "intention", "ability"] }],
      // The two forms of `FRAME_KEY_TABLE` (scope.ts): the `/h/` restrictor reaches the clause, the `/w/` one its adjective.
      forms: [
        { key: "lexReading:restrictor", reach: "clause", anchor: "restrictors.md#only-when-never-hal", note: "`/h/` limits the whole clause; `/w/` limits one adjective (`restrictors.md#on-the-following-adjective-w`). An `/h/` restrictor's frame holds its occasions in text order (`occasions`): the unbroken run of occasion words on `/h/` right before it, which the resolve stage marks (`ScopeFrame.occasions`). An `/h/` word with a frame reading of its own (FORMER `helam`, RESIDUE `haram`) or an as-of word ends the run and keeps its own reading, so it pairs with the restrictor by text order (`residue-and-former.md#former-climate`). An earlier restrictor ends the run too, since an occasion is one simple content word (`restrictors.md#listed-occasions-open`) or an `/h/` word with its `/b/` (`zahelan vozuyel halam blozulul hal.`, `more-occasions.md#occasions-vs-a-dependent-when`), and never a restrictor with its own list. Each occasion stays a `unit:adverb` detail of the claim; the frame points at it, and it is no frame of its own. A `/w/` restrictor's frame holds its occasions the same way, the unbroken run of plain `/w/` words right before it, which the reader marks (`zazozon werulal wal guzemel.`); a degree word right before it grades it instead (`restrictor.degree`), and a degree word ends the run. Each stays a `slot:nextDescriber` detail of the adjective" },
        { key: "lexReading:restrictor:nextDescriber", reach: "adjective", anchor: "restrictors.md#on-the-following-adjective-w" },
      ],
      boundaryColumn: "outerFrames",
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
      truth: [
        { says: "{A} {P} {T} hal.", truth: { all: [{ does: "P", who: "A", when: "T" }, { every: "W", of: "times", but: ["T"], holds: { not: { does: "P", who: "A", when: "W" } } }] }, cite: { anchor: "restrictors.md#only-when-never-hal", quote: "It comes last, the way a [join](joins.md) word comes after its items, and its closed `-l` means what it means on a join: the list is complete, so these are all the times the claim holds." } },
        { says: "{A} {P} hal.", truth: { every: "W", of: "times", holds: { not: { does: "P", who: "A", when: "W" } } }, cite: { anchor: "restrictors.md#only-when-never-hal", quote: "The list of times is empty and still closed, so there's no time when the claim holds, and bare `hal` means *never*:" } },
        { says: "{A} {P} hual.", truth: { every: "W", of: "times", holds: { does: "P", who: "A", when: "W" } }, cite: { anchor: "restrictors.md#always-hual", quote: "It covers every time, including whatever time a plain sentence is about, so *Ahelan always sings* and *Ahelan doesn't sing* can't both be true." } },
        { says: "{A} {P} {T} hual.", truth: { every: "W", of: "times", but: ["T"], holds: { does: "P", who: "A", when: "W" } }, cite: { anchor: "restrictors.md#always-hual", quote: "The excepted times are left out, not denied: the sentence claims nothing about rainy days, so whether Azozon walks in the rain is left open." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "restrictors.md#only-when-never-hal", quote: "In Ageben you name each of those times with an **occasion** word, a time or case word on the adverb letter `h`, and then end the list with the restrictor **`hal`**." },
        { anchor: "restrictors.md#restrictors", quote: "On the letter `w`, right before an adjective, a restrictor limits that adjective instead of the whole clause." },
        { anchor: "restrictors.md#on-the-following-adjective-w", quote: "To limit one adjective instead, as in *never sleepy* or *sometimes sleepy*, use the same vowels and endings on the letter `w`, and put the word right before the adjective." },
        { anchor: "restrictors.md#always-hual", quote: "It covers every time, including whatever time a plain sentence is about, so *Ahelan always sings* and *Ahelan doesn't sing* can't both be true." },
        { anchor: "restrictors.md#always-hual", quote: "So put `hual` first to say the thing is possible on every occasion: `hual zazozon vowurol thomam.` is *Azozon may walk any time*." },
        { anchor: "restrictors.md#always-hual", quote: "That can't be true together with *Azozon never walks* (`zazozon vowurol hal.`)." },
        { anchor: "fill-ask-jobs.md#when", quote: "To ask when one adjective holds, put `war` right before that adjective instead, the same place an [`/w/` restrictor](restrictors.md#on-the-following-adjective-w) goes." },
        { anchor: "label-seams.md#reach-vowels", quote: "add a [restrictor](restrictors.md), a word such as *only when* or *always* that says on which occasions the claim holds. Put it on `/w/` immediately before a `/ɡ/` word with a reach vowel" },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#when", says: "To ask when one adjective holds: `war` right before that adjective (`yel war guzemel zahelan.`)." },
        { anchor: "label-seams.md#reach-vowels", says: "When the claim counts: a restrictor on `/w/` immediately before the `/ɡ/` word (`zalazun wanurul wal gwozeduyol.`); on `/h/` it limits the whole sentence." },
        { anchor: "restrictors.md#always-hual", says: "Occasion words before it = the exceptions, *always except when…* (`zazozon vowurol herulal hual.`; the same words with `hal` = *only when it rains*); the excepted times are left out, not denied (walking in the rain is neither claimed nor denied).", name: "occasion-words-before" },
        { anchor: "restrictors.md#always-hual", says: "Bare `hual` covers the time of any plain sentence, so it cannot be true together with the plain denial; with listed exceptions or `huam` it can.", name: "bare-covers-time" },
        { anchor: "restrictors.md#always-hual", says: "`hual` before MAY = possible on every occasion (`hual zazozon vowurol thomam.`): cannot be true with `zazozon vowurol hal.`, can with `zazozon vowurol vul.`", name: "before-may-possible" },
        { anchor: "restrictors.md#on-the-following-adjective-w", says: "a restrictor on `w`{data-form=form.roleLetter.nextDescriber} right before an adjective limits when that adjective holds, with the same vowels and endings as on `h`{data-form=form.roleLetter.adverb}: `wal` never, `wual` always, `war` sometimes, `wer` anytime, `wur` some other time (`zazozon wal guzemel.`)." },
      ],
      accept: [{ text: "zazozon vowurol herulal hal.", teach: true }, { text: "zahelan vozuyel hual.", teach: true }, { text: "zalazun veruvol har.", teach: true }, { text: "zazozon wal guzemel.", teach: true }, { text: "zazozon werulal wal guzemel.", teach: true }, { text: "zalazun wanurul wal gwozeduyol.", teach: true }, { text: "yel war guzemel zahelan.", teach: true }, { text: "hual zazozon vowurol thomam.", teach: true }],
      reject: [],
    },

    // ---- the restrictor groups (`RESTRICTOR_CONSTRUCTIONS`, construction-trace.ts `restrictorIds`). Written out, one
    // per member, since their cites differ. A word's id comes from its series and its ending: on `-l` / `-m`, `a` onlyWhen
    // and `ua` always (`RESTRICTOR_GROUP`); on `-r`, `a` `e` `u` sometimes (`RESTRICTOR_BLANK_GROUP`).
    // `restrictor.set` and `restrictor.ranked` are more-occasions.md's (restrictors/occasions.ts). ----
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
        { anchor: "more-occasions.md#occasions-vs-a-dependent-when", quote: "A restrictor comes after a list of occasions, and each occasion in the list is an adverb: `herulal` *when it rains*, `hanurul` *at night*." },
        { anchor: "more-occasions.md#more-occasions", quote: "`hal`, `hel` and `hael` list times when the claim holds: all of them with `a`, one of them with `e`, any of them with `ae`." },
        { anchor: "join-limits.md#allowed-joins-by-pos", quote: "A `/ɡ/` or `/h/` join uses the vowels and endings you know from restrictors, as in `zazozon vowurol herulal hanurul hal.` *Azozon walks only when it rains and at night.*" },
      ],
      agentText: [
        { anchor: "restrictors.md#only-when-never-hal", says: "*only when X* = occasion words (times or cases, each on `/h/` and made from a lexicon root, not a grammar word), then the restrictor `hal` last, as a join closes its list: `zazozon vowurol herulal hal.` Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = the listed occasions are all the times the claim holds.", name: "only-when-x" },
        { anchor: "restrictors.md#only-when-never-hal", says: "No occasion → empty closed list → *never*: `zalazun vowurol hal.` The list = the whole run of `/h/` words made from a lexicon root right before the restrictor; with no restrictor after them, `/h/` words are manner adverbs (`zazozon vowurol hadurom halozum.` = quickly and quietly).", name: "no-occasion-empty" },
        { anchor: "restrictors.md#on-the-following-adjective-w", says: "Its occasion words take `w`{data-form=form.roleLetter.nextDescriber} too, right before the restrictor (`zazozon werulal wal guzemel.` = sleepy only when it rains).", name: "its-occasion-words" },
        { anchor: "restrictors.md#on-the-following-adjective-w", says: "An `/h/` restrictor limits the whole clause: `zodozel wal guzemel veruvol.` (never sleepy, runs) vs `zodozel guzemel veruvol hal.` (sleepy, never runs).", name: "restrictor-limits-whole" },
        { anchor: "restrictors.md#listed-occasions-open", says: "open `ham` in place of closed `hal` = *when X, among other times*: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves room for unlisted occasions, so not *only when* (`zazozon vezuvel herulal hanurul hal.` vs `zazozon vezuvel herulal hanurul ham.`).", name: "open-in-place" },
        { anchor: "restrictors.md#listed-occasions-open", says: "Bare `ham` = *never, as far as I know* (`zalazun vowurol ham.`).", name: "bare-never-as" },
        { anchor: "more-occasions.md#occasions-vs-a-dependent-when", says: "occasion = an adverb word → restrictor list (`zahelan vozuyel herulal hal.`)." },
        { anchor: "more-occasions.md#more-occasions", says: "`a`{data-form=parser.JOIN_SERIES.and} listed times: `hal` *only when…* / bare *never*, `ham` *when…, among other occasions* (`zazozon vowurol herulal hanurul hal.`)." },
        { anchor: "join-limits.md#allowed-joins-by-pos", says: "`/ɡ/` `/h/` joins: the restrictor vowels and endings (`zazozon vowurol herulal hanurul hal.`)." },
      ],
      accept: [
        { text: "zazozon vowurol herulal hal.", teach: true },
        { text: "zalazun vowurol hal.", teach: true },
        { text: "zalazun vowurol ham.", teach: true },
        { text: "zazozon vezuvel herulal hanurul hal.", teach: true },
        { text: "zazozon vezuvel herulal hanurul ham.", teach: true },
        { text: "zazozon wal guzemel.", teach: true },
        { text: "zazozon werulal wal guzemel.", teach: true },
        { text: "zahelan vazuvol hanurul hal.", teach: true },
        { text: "zahelan vozuyel herulal hal.", teach: true },
        { text: "zazozon vowurol herulal hanurul hal.", teach: true },
      ],
      reject: [],
      differ: [
        ["zodozel wal guzemel veruvol.", "zodozel guzemel veruvol hal."],
        ["zazozon vezuvel herulal hanurul hal.", "zazozon vezuvel herulal hanurul ham."],
        // An occasion takes its restrictor's letter: before `wal`, `herulal` is a plain adverb of the clause.
        ["zazozon werulal wal guzemel.", "zazozon herulal wal guzemel."],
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
        { anchor: "label-reach.md#how-firmly-a-kind-holds", quote: "To say the kind holds at every time, add `hual` (*always*) after the kind word:" },
      ],
      agentText: [
        { anchor: "restrictors.md#always-hual", says: "*always* = bare `hual` (vowels `u`{data-form=parser.JOIN_SERIES.not} then `a`{data-form=parser.JOIN_SERIES.and}, as in `zual` *everything*): the claim holds at every time (`zahelan vozuyel hual.`).", name: "always-bare-vowels" },
        { anchor: "restrictors.md#always-hual", saidBy: "word.reading.restrictor#occasion-words-before" },
        { anchor: "restrictors.md#always-hual", says: "Listed exception + `huam` = one exception among possibly others (`zazozon vowurol herulal huam.` = as a rule walks, except when it rains).", name: "listed-exception-one" },
        { anchor: "restrictors.md#always-hual", says: "Open `huam` leaves room for unlisted exceptions = *always, as far as I know* ≈ *usually* / *as a rule* (`zahelan vozuyel huam.`).", name: "open-leaves-room" },
        { anchor: "restrictors.md#listed-occasions-open", says: "Same ending choice on `hual` / `huam`." },
        { anchor: "label-reach.md#how-firmly-a-kind-holds", says: "`hual` after the kind word = the kind holds at every time (`zazozon godozel hual.` = always a dog)." },
        { anchor: "more-occasions.md#more-occasions", says: "Every time minus the listed exceptions: `hual` / `huam` *always except when…*, bare *always* / *usually* (`zazozon vowurol herulal hual.`)." },
      ],
      accept: [{ text: "zahelan vozuyel hual.", teach: true }, { text: "zahelan vozuyel huam.", teach: true }, { text: "zazozon vowurol herulal hual.", teach: true }, { text: "zazozon vowurol herulal huam.", teach: true }, "zalazun wual guzemel.", { text: "zalazun vuvuvul hanurul hual.", teach: true }, { text: "zalazun vowurol hanurul huam.", teach: true }, { text: "zazozon godozel hual.", teach: true }],
      reject: [],
      differ: [
        ["zahelan vozuyel hual.", "zahelan vozuyel huam."],
        ["zazozon vowurol herulal hal.", "zazozon vowurol herulal hual."],
      ],
    },
    {
      // The three `-r` words of one section: `har` *sometimes*, `her` *anytime*, `hur` *some other time*.
      id: "restrictor.sometimes",
      idKey: "lexReading:restrictor",
      shape: "word",
      summary: "sometimes / anytime / some other time",
      slots: [{ set: "parser.RESTRICTOR_CONSTRUCTIONS", root: "sometimes" }],
      status: "allowed",
      cite: [
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "To say *sometimes*, *anytime* or *some other time*, you don't name an occasion at all. Put the ending `-r` on the restrictor: `har`, `her`, `hur`." },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "`har` says there is some occasion when Alazun runs, the way *something* says there is some thing." },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "`her` says any one particular time will do, whichever you pick, and the claim about every time is `hual`:" },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "`hur` is about an occasion outside the times already under discussion." },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "With occasion words before it, `hur` means a time other than the listed ones, so you can also name the occasion yourself:" },
        { anchor: "fill-ask-jobs.md#when", quote: "Under `yel` it's the blank, and in a statement the same word says *sometimes*" },
        { anchor: "restrictors.md#again", quote: "`hur` *some other time* is about an occasion outside the times already under discussion." },
        { anchor: "digitless-exponents.md#how-big", quote: "`har` is a [restrictor](/restrictors), the word for *sometimes*, and in a question it asks *when?*:" },
        { anchor: "more-occasions.md#unspecified-member-r", quote: "With `-r`, a restrictor says the claim holds at some time without saying which." },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#when", says: "*when?* / *in what case?* = the blank `har` on `/h/`, the role that names an occasion (`yel har zahelan vowurol.`).", name: "when-in-what" },
        { anchor: "fill-ask-jobs.md#when", says: "Bare `har` / `war` = *sometimes* in a statement, *when?* / *in what case?* under a question.", name: "bare-sometimes-in" },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", says: "no occasion named = ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on the restrictor, some time you aren't naming, as `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a join makes *something*; learn alongside `zar` / `zer` / `zur` (vowels are the join's, stated in the page lead).", name: "no-occasion-named" },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", says: "`har` = *sometimes*: there is some occasion, not *often* (`zalazun veruvol har.`).", name: "sometimes-there-is" },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", says: "`her` = *anytime*: any one particular time will do, whichever you pick; not *at all times*, which is `hual` (`zahelan vowurol her.` vs `zahelan vowurol hual.`).", name: "anytime-any-one" },
        { anchor: "restrictors.md#sometimes-anytime-some-other-time", says: "`hur` = *some other time*: an occasion outside the times under discussion; bare = other than the times the conversation is about (`zahelan vowurol hur.` as a reply), with occasion words before it = other than the listed ones (`zahelan vowurol herulal hur.`).", name: "some-other-time" },
        { anchor: "restrictors.md#again", says: "Near miss: `hur` *some other time* = an occasion outside the times under discussion, with nothing about a repeat (`zodozel hur veruvol.`)." },
        { anchor: "digitless-exponents.md#how-big", says: "`har` ≠ that blank: a restrictor, not a number, *sometimes*, or *when?* in a question (`yel har zodozel veruvol.`)." },
        { anchor: "more-occasions.md#unspecified-member-r", says: "`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a restrictor = the claim holds at some time, without saying which; bare or with occasions before it.", name: "on-restrictor-claim" },
        { anchor: "more-occasions.md#unspecified-member-r", saidBy: "restrictor.ranked (src/grammar/restrictors/occasions.ts)" },
        { anchor: "more-occasions.md#unspecified-member-r", says: "These are statement readings; under a question bare `har` asks *when?*, and `hor` asks which time ranks first, *When's best?* (`yel hor zayan vowurol.`); with occasions before it, the listener picks the one they prefer (`yel heyaham hanurul hor zayan vowurol.`).", name: "these-are-statement" },
      ],
      accept: [
        { text: "zalazun veruvol har.", teach: true },
        { text: "zahelan vowurol her.", teach: true },
        { text: "zahelan vowurol hur.", teach: true },
        { text: "yel zahelan vowurol herulal. yuol. zahelan vowurol hur.", teach: true },
        { text: "zahelan vowurol herulal hur.", teach: true },
        { text: "zodozel hur veruvol.", teach: true },
        "zahelan wur guzemel.",
        "zalazun wer guzemel.",
        { text: "yel har zahelan vowurol.", teach: true },
        { text: "yel har zodozel veruvol.", teach: true },
      ],
      reject: [],
      differ: [
        ["zahelan vowurol her.", "zahelan vowurol hual."],
        ["zalazun veruvol har.", "zalazun veruvol her."],
      ],
      reader: { says: [
        { anchor: "more-occasions.md#unspecified-member-r", says: "Glossed as the set case of the hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} rule (in-clause-hooks#hook-resume): a member not spelled out, picked from the set of times.", name: "glossed-as-set" },
      ] },
    },
    {
      // A degree word or a special number right before a restrictor grades it as it grades an adverb: the restrictor's
      // claim stands, its occasion frame holding the degree detail (read.ts `frameDetails`, read-terms.ts `modifier`), and
      // the restrictor reads bare. Any other `/w/` word before an `/h/` restrictor is `wNoHost`'s (mark-context.ts
      // `isOccasionBeforeH`); before a `/w/` restrictor it is an occasion word.
      id: "restrictor.degree",
      idKey: "slot:nextDescriber",
      shape: "placement",
      summary: "a degree word on a restrictor",
      placement: {
        scope: "clause",
        positions: [
          { name: "degree", slot: { roles: ["nextDescriber"] }, min: 1, max: 1 },
          { name: "restrictor", slot: { roles: ["adverb", "nextDescriber"] }, min: 1, max: 1 },
        ],
      },
      status: "allowed",
      cite: [
        { anchor: "very-and-slightly.md#grading-a-quality", quote: "A degree word also goes right before a [restrictor](restrictors.md#only-when-never-hal), on `/h/` or on `/w/`, and grades it as it grades an adverb: the restrictor's claim stands, and the degree word says how strongly." },
        { anchor: "very-and-slightly.md#grading-a-quality", quote: "So `zazozon vowurol wamezem hal.` still says Azozon never walks, and `zazozon wamezem wal guzemel.` still says Azozon is never sleepy." },
        { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "The pair also goes right before a [restrictor](restrictors.md#only-when-never-hal), as a degree word does" },
      ],
      agentText: [
        { anchor: "very-and-slightly.md#grading-a-quality", says: "Before a restrictor (`/h/` or `/w/`) it grades the restrictor as it grades an adverb: the restrictor's claim stands (`welazem hual` = always, very much so; `wamezem hal` still = never)." },
      ],
      accept: [
        { text: "zazozon vowurol welazem hual.", teach: true },
        { text: "zazozon vowurol wamezem hal.", teach: true },
        "zazozon vowurol welazem har.",
        { text: "zazozon wamezem wal guzemel.", teach: true },
        { text: "zazozon vowurol wruwul hual.", teach: true },
        { text: "zazozon vowurol wrawul har.", teach: true },
      ],
      reject: [],
      differ: [
        ["zazozon vowurol welazem hual.", "zazozon vowurol hual."],
        ["zazozon wamezem wal guzemel.", "zazozon werulal wal guzemel."],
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
      { anchor: "restrictors.md#sometimes-anytime-some-other-time", quote: "Bare `hur` says only that some such other occasion exists.", why: "the solver has no row for an `-r` restrictor (`noRow`, translate.ts), so nothing states what bare `hur` claims (run-state R4, Fields)" },
    ],
  },
  claims: [
    { cite: { anchor: "restrictors.md#always-hual", quote: "When there may be some, use open **`huam`**, since `-m` leaves this list open as it does any other." }, works: "zahelan vozuyel ….", fill: [{ set: "parser.JOIN_SERIES", root: "everythingBut", roles: ["adverb"], endings: ["abstract"], plural: false }] },
    { cite: { anchor: "restrictors.md#always-hual", quote: "When there may be some, use open **`huam`**, since `-m` leaves this list open as it does any other." }, works: "zahelan zazozon zalazun … vozuyel.", fill: [{ group: "joinWord", as: "subject", only: [{ said: "`-m`", endings: ["abstract"] }] }] },
    { cite: { anchor: "restrictors.md#always-hual", quote: "When there may be some, use open **`huam`**, since `-m` leaves this list open as it does any other." }, untestable: "That there may be exceptions is what the open list does not say, and a claim says only what follows from it." },
    { cite: { anchor: "restrictors.md#always-hual", quote: "The next sentence has the same words as *Azozon walks only when it rains*, with `hual` in place of `hal`, and the rainy times are now the ones the claim leaves out:" }, works: "zazozon vowurol herulal ….", fill: [{ group: "restrictor", as: "adverb", only: [{ set: "parser.JOIN_SERIES", roots: ["and", "everythingBut"], endings: ["concrete"] }] }] },
    { cite: { anchor: "restrictors.md#always-hual", quote: "The next sentence has the same words as *Azozon walks only when it rains*, with `hual` in place of `hal`, and the rainy times are now the ones the claim leaves out:" }, untestable: "That it leaves the rainy times out is what does not follow from it, and a claim says only what does." },
    { cite: { anchor: "restrictors.md#always-hual", quote: "With exceptions listed, as in `yol vowurol herulal hual.` (*walk at all times except when it rains*), the order stands in the same way and doesn't cover the rainy times." }, works: "yol … herulal hual.", fill: [{ group: "verb" }, { roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "restrictors.md#always-hual", quote: "With exceptions listed, as in `yol vowurol herulal hual.` (*walk at all times except when it rains*), the order stands in the same way and doesn't cover the rainy times." }, works: "yol vowurol … hual.", fill: [{ group: "occasion", as: "adverb" }] },
    { cite: { anchor: "restrictors.md#always-hual", quote: "With exceptions listed, as in `yol vowurol herulal hual.` (*walk at all times except when it rains*), the order stands in the same way and doesn't cover the rainy times." }, works: "yol vowurol herulal … hual.", fill: [{ group: "occasion", as: "adverb" }] },
    { cite: { anchor: "restrictors.md#always-hual", quote: "With exceptions listed, as in `yol vowurol herulal hual.` (*walk at all times except when it rains*), the order stands in the same way and doesn't cover the rainy times." }, untestable: "That the order stands at the other times and leaves the rainy ones out: an order states nothing the solver could answer from." },
    { cite: { anchor: "restrictors.md#again", quote: "It's an ordinary adverb on `/h/`: it describes the action itself, so no occasion words come before it, and like any adverb it can go anywhere in the sentence." }, given: "zazozon dodozel vayebel ….", follows: "… zazozon dodozel vayebel.", fill: [{ group: "adverb" }, { roles: ["adverb"], root: "erugo", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "restrictors.md#again", quote: "It's an ordinary adverb on `/h/`: it describes the action itself, so no occasion words come before it, and like any adverb it can go anywhere in the sentence." }, given: "zazozon dodozel vayebel ….", follows: "zazozon … dodozel vayebel.", fill: [{ group: "adverb" }, { roles: ["adverb"], root: "erugo", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "restrictors.md#again", quote: "It's an ordinary adverb on `/h/`: it describes the action itself, so no occasion words come before it, and like any adverb it can go anywhere in the sentence." }, given: "zazozon dodozel vayebel ….", follows: "zazozon dodozel … vayebel.", fill: [{ group: "adverb" }, { roles: ["adverb"], root: "erugo", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "restrictors.md#listed-occasions-open", quote: "Each listed occasion is one simple content word, and each takes the same role letter as the restrictor: `h`, or `w` before an adjective." }, works: "zazozon vowurol … hal.", fill: [{ group: "occasion", as: "adverb" }], leftOut: ["resumeSenseName"] },
    { cite: { anchor: "restrictors.md#listed-occasions-open", quote: "Each listed occasion is one simple content word, and each takes the same role letter as the restrictor: `h`, or `w` before an adjective." }, worksIn: "zazozon … gelazem vowurol.", soWorksIn: "zazozon … wal gelazem vowurol.", fill: [{ group: "occasion", as: "nextDescriber" }], firstLeavesOut: ["resumeSenseName"] },
    { cite: { anchor: "restrictors.md#listed-occasions-open", quote: "Each listed occasion is one simple content word, and each takes the same role letter as the restrictor: `h`, or `w` before an adjective." }, refused: "zazozon vowurol … hal.", by: "wNoHost", fill: [{ group: "occasion", as: "nextDescriber" }] },
    { cite: { anchor: "restrictors.md#listed-occasions-open", quote: "Each listed occasion is one simple content word, and each takes the same role letter as the restrictor: `h`, or `w` before an adjective." }, works: "zazozon vowurol herulal … hal.", fill: [{ group: "occasion", as: "adverb" }], leftOut: ["resumeSenseName"] },
    { cite: { anchor: "restrictors.md#listed-occasions-open", quote: "Each listed occasion is one simple content word, and each takes the same role letter as the restrictor: `h`, or `w` before an adjective." }, untestable: "That it is one simple word on the restrictor's letter: the parser takes a compound, a phrase or a word on the other letter there as one of its own beside the restrictor." },
  ],
  summaries: {
    texts: [
      { anchor: "restrictors.md#always-hual", says: "Command + `hual` (bare or with exceptions) = standing order: stays in force, done again after each turn (`yol vowurol hual.`); a later *don't* of the same act ends it (`yul vowurol.`).", kind: "pending", why: "the interpreter keeps the order and a later prohibition withdraws it (standing-orders.ts `isStanding`, `withdraws`), but no grammar row field states a standing order or its withdrawal" },
      { anchor: "restrictors.md#sometimes-anytime-some-other-time", says: "Bare `hur` says only that some such occasion exists, not that the claim holds at other times in general.", kind: "pending", why: "the solver leaves an `-r` restrictor unread (`noRow lexReading:restrictor`, translate.ts), so no row states what bare `hur` claims" },
      { anchor: "restrictors.md#listed-occasions-open", says: "Each listed occasion = one simple content word with the restrictor's role letter (`/h/`, or `/w/` before an adjective).", name: "each-listed-occasion", kind: "pending", why: "the scope stage takes the occasions as the run of words from a lexicon root right before the restrictor (`restrictorOccasions`, scope.ts), and no row field states what an occasion is or a run that a frame word ends (run-state R4, Fields)" },
      { anchor: "restrictors.md#listed-occasions-open", says: "Command + listed occasions = standing order, done each time an occasion comes (`yol vowurol herulal hal.`); a later *don't* of the same act ends it.", name: "command-listed-occasions", kind: "pending", why: "the interpreter runs the order at each listed occasion and a later prohibition withdraws it (standing-orders.ts `triggerOf`, `withdraws`), but no grammar row field states a standing order or its withdrawal" },
    ],
    order: [
      { anchor: "restrictors.md#only-when-never-hal", order: ["restrictor.onlyWhen#only-when-x", "restrictor.onlyWhen#no-occasion-empty", "joinSeries.and (src/grammar/joins/lists.ts)"] },
      { anchor: "restrictors.md#always-hual", order: ["restrictor.always#always-bare-vowels", "word.reading.restrictor#occasion-words-before", "restrictor.always#listed-exception-one", "restrictor.always#open-leaves-room", "word.reading.restrictor#bare-covers-time", "word.reading.restrictor#before-may-possible", "pending"] },
      { anchor: "restrictors.md#sometimes-anytime-some-other-time", order: ["restrictor.sometimes#no-occasion-named", "restrictor.sometimes#sometimes-there-is", "restrictor.sometimes#anytime-any-one", "restrictor.sometimes#some-other-time", "pending"] },
      { anchor: "restrictors.md#again", order: ["sentence.unit.adverbCoord (src/grammar/clause/modifiers.ts)", "restrictor.sometimes"] },
      { anchor: "restrictors.md#on-the-following-adjective-w", order: ["word.reading.restrictor", "restrictor.onlyWhen#its-occasion-words", "wNoHost (src/grammar/clause/modifiers.ts)", "restrictor.onlyWhen#restrictor-limits-whole", "sentence.adjectivePackage.W (src/grammar/clause/modifiers.ts)"] },
      { anchor: "restrictors.md#listed-occasions-open", order: ["restrictor.onlyWhen#open-in-place", "restrictor.onlyWhen#bare-never-as", "pending#each-listed-occasion", "restrictor.always", "pending#command-listed-occasions"] },
    ],
  },
} satisfies GrammarFile;
