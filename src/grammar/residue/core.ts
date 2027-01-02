// The rows of residue-and-former.md and notional.md, with the residue and notional family rows: what the engines do today (filled in P2 of grammar-tables-knowing-frames).
// RESIDUE and FORMER are solver rows 67 to 69 (translate-climate.ts): `residue(T)` beside the event, `former(T)` with no
// claim for now, and FORMER as a bar; NOTIONAL is a view with no holder (`view(notional(Id), T)`, translate-say.ts `wrapOf`).
import type { GrammarFile } from "../types.js";

export const grammar: GrammarFile = {
  file: "src/grammar/residue/core.ts",
  constructions: [
    // ---- RESIDUE (`haram`) ----
    {
      id: "overlay.residue.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.residue", root: "residue" }],
      hosted: [],
      reads: { class: "frame:residue", family: "residue", classKey: "overlay:residue:adverb", reach: "clause" },
      // Row 67 writes `residue(T)` beside row 1's `holds(T)`: the event is claimed, and the word adds that its outcome is
      // still in effect (the agent's ruling of 2026-12-16, rulings-knowing-frames item 11).
      solve: {
        fn: "climateOf",
        rules: [{ head: "holds(residue(T))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
        table: {
          row: 67,
          title: "RESIDUE: the event, and its outcome still in effect",
          keys: "`overlay:residue:adverb` (frame:residue) as the reading's only frame, or under a channel of your own (row 30)",
          anchors: "`residue-and-former.md#residue`",
          program: "Row 1's `holds(T) :- on(Id).`, the event, and `holds(residue(T)) :- on(Id).` beside it (`zalazun haram vudurul.`: `uduru(z(alazu))` and `residue(uduru(z(alazu)))`). A question without the word is answered by the event (*did Alazun leave?* is *yes*); a question with it is asked inside `residue(..)`, so the plain claim `zalazun vudurul.` leaves it *unknown*, as the page says of the sentence without `haram`. A channel of your own that covers the word (`zalazun thevum haram vudurul.`) goes to the notes as row 30's does. Any other frame beside it, a channel it covers, grounds after `blarl`, a carried holder or supposition, an ability vowel and a list claim stay left",
        },
      },
      truth: [
        { says: "{A} {P} haram.", truth: { all: [{ does: "P", who: "A" }, { fact: "lasting", claim: { does: "P", who: "A" } }] }, cite: { anchor: "residue-and-former.md#residue", quote: "RESIDUE, written `haram`, says that part: the outcome of an event is still in effect now, as with an unpaid tab or a door that is still locked." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "residue-and-former.md#residue", quote: "RESIDUE, written `haram`, says that part: the outcome of an event is still in effect now, as with an unpaid tab or a door that is still locked." },
        { anchor: "residue-and-former.md#residue", quote: "LIVE is how you know, and `haram` is what is left over, so one sentence can hold both:" },
        { anchor: "residue-and-former.md#former-climate", quote: "Put RESIDUE and FORMER on `/h/`, anywhere in the sentence." },
        // The `uom` zone takes no residue word: `zoneKind` (the contrary-to page's row) rejects it.
        { anchor: "residue-and-former.md#former-climate", quote: "Neither follows the hook `uom` *contrary to* ([contrary to](/contrary-to#channel-zone)): neither is something the event could go against." },
      ],
      agentText: [
        { anchor: "residue-and-former.md#residue", says: "RESIDUE = `haram` (the root of `zaram` *debt*, on `/h/`): the outcome of the event is still in effect now: `zalazun haram vudurul.` = Alazun has left and is still gone.", name: "residue-root-outcome" },
        { anchor: "residue-and-former.md#residue", says: "No `haram` → no claim that anything is left over.", name: "no-no-claim" },
        { anchor: "residue-and-former.md#residue", says: "It does not say when or how you know, so a channel goes beside it: `zalazun thevum vudurul.` = I remember Alazun leaving; `zalazun thevum haram vudurul.` = …and Alazun is still gone; `zalazun thugem haram vudurul.` = what is left over is in view. ≠ *after* (`halam blohel` orders two events; `haram` does not say the leaving was earlier). ≠ LIVE (how you know, not what is left over).", name: "it-does-not" },
        { anchor: "residue-and-former.md#former-climate", says: "Both `haram` and `helam`: on `/h/`, anywhere in the sentence, about the whole clause; next to another such word, the earlier covers the later, except that FORMER covers a restrictor such as `hual` though it comes after it. mood words (already-still-yet#stage-of-change): `/w/` only when the word applies to the one `/ɡ/` adjective right after it.", name: "both-and-on" },
        { anchor: "residue-and-former.md#former-climate", says: "Neither follows `uom`.", name: "neither-follows" },
        { anchor: "residue-and-former.md#former-climate", template: "hosted", name: "hosted" },
      ],
      accept: [{ text: "zalazun haram vudurul.", teach: true }, { text: "zalazun thevum haram vudurul.", teach: true }, { text: "zalazun thugem haram vudurul.", teach: true }, { text: "zalazun vudurul haram.", teach: true }],
      reject: [{ text: "zazozon vowurol uom haram.", rejection: "zoneKind" }],
      same: [["zalazun haram vudurul.", "zalazun vudurul haram."]],
      differ: [
        ["zalazun haram vudurul.", "zalazun vudurul."],
        ["zalazun thevum haram vudurul.", "zalazun thevum vudurul."],
      ],
      reader: { says: [
        { anchor: "residue-and-former.md#residue", says: "After a norm-breaking act, `haram` = the outcome is still in effect, nothing more; that the act still counts against the person = fault + a feeling.", name: "after-norm-breaking" },
      ] },
      choose: [
        { anchor: "residue-and-former.md#residue", name: "result-as-property", picks: [{ form: "an ordinary `/ɡ/` adjective, no residue word", when: "a result as a property" }] },
      ],
    },
    // ---- FORMER (`helam`) ----
    {
      id: "overlay.former.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.formerClimate", root: "former" }],
      hosted: [],
      reads: { class: "frame:residue", family: "residue", classKey: "overlay:former_climate:adverb", reach: "clause" },
      // Rows 68 and 69: `former(T)` with no `holds(T)`, and the bar `more(S, A, former(A))` (the agent's ruling of
      // 2026-12-16, rulings-knowing-frames item 13).
      solve: [
        {
          fn: "climateOf",
          rules: [{ head: "holds(former(T))", body: ["on(Id)"], kind: "holds", trace: "Id" }],
          table: {
            row: 68,
            title: "FORMER: a pattern that held, with no claim for now",
            keys: "`overlay:former_climate:adverb` (frame:residue) as the reading's only frame, over bare `hual` (`lexReading:restrictor`), or under a channel of your own (row 30)",
            anchors: "`residue-and-former.md#former-climate`",
            program: "`holds(former(T)) :- on(Id).` and no `holds(T)`: the word claims nothing for now (`zazozon vozuyel helam.`: `former(ozuye(z(azozo)))`; *does Azozon sing?* is *unknown*). Over bare `hual`, in either text order, row 15 runs inside the wrap as it does inside a holder's view: `holds(former(T))` and the marker `always(former(T))`, so *does Azozon always sing?* is *unknown*; `never(T)` clashes with it (row 72). A question with the word is asked inside `former(..)`. A channel of your own that covers the word goes to the notes as row 30's does. Any other restrictor, a listed occasion, any other frame beside it, a channel it covers, a carried holder or supposition, an ability vowel and a list claim stay left",
          },
        },
        {
          fn: "Translator.ranked",
          heads: [{ term: "more(S, A, former(A))", over: "one" }],
          table: {
            row: 69,
            title: "FORMER as a comparison bar: *than it used to be*",
            keys: "a `slot:bar` frame with the gloss FORMER on the second member of a verbless `joinSeries:rankMore` list of one name, with a shared scale word",
            anchors: "`residue-and-former.md#former-climate`, `bars.md#bars`",
            program: "`holds(more(S, A, former(A))) :- on(Id).`: row 17's rank with the bar as the name's own former level (`zazozon helam zol guzemel.`: `more(S, azozo, former(azozo))`), data that is answered only when asked as said. Any other bar, a bar with a verb, in a tie or after two names, and a holder or a `/b/` on the bar stay left (`slot:bar`)",
          },
        },
      ],
      truth: [
        { says: "{A} {P} hual helam.", line: 68, truth: { all: [{ does: "P", who: "A", when: "earlier" }, { fact: "usual", claim: { does: "P", who: "A" } }] }, cite: { anchor: "residue-and-former.md#former-climate", quote: "It says a usual pattern held, and that you aren't claiming it holds now: *Azozon always sings* as a past habit." } },
        { says: "{A} helam zol guzemel.", line: 69, truth: { more: "A", than: "A", when: "plain", thanWhen: "earlier" }, cite: { anchor: "residue-and-former.md#former-climate", quote: "FORMER also works as a [comparison bar](bars.md#bars), the value the comparison ranks against: `helam` right before the rank word ranks against how it used to be, *than it used to be*." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "residue-and-former.md#former-climate", quote: "FORMER is `helam`. It says a usual pattern held, and that you aren't claiming it holds now: *Azozon always sings* as a past habit." },
        { anchor: "residue-and-former.md#former-climate", quote: "`helam` works with LIVE and in a forecast too." },
        { anchor: "residue-and-former.md#former-climate", quote: "FORMER also works as a [comparison bar](bars.md#bars), the value the comparison ranks against: `helam` right before the rank word ranks against how it used to be, *than it used to be*." },
        { anchor: "residue-and-former.md#former-climate", quote: "Neither follows the hook `uom` *contrary to* ([contrary to](/contrary-to#channel-zone)): neither is something the event could go against." },
      ],
      agentText: [
        { anchor: "residue-and-former.md#former-climate", says: "FORMER = `helam` (the root of `zelam` *emptiness*, on `/h/`): a usual pattern held, and you are not claiming it holds now.", name: "former-root-usual" },
        { anchor: "residue-and-former.md#former-climate", says: "`zazozon hual vozuyel.` = Azozon always sings (the pattern as it stands now) vs `zazozon hual vozuyel helam.` = always used to sing, no claim about now.", name: "azozon-always-sings" },
        { anchor: "residue-and-former.md#former-climate", says: "Not a past tense and not how you know: a channel goes beside it (`thevum zazozon hual vozuyel helam.`); works with LIVE and in a forecast (`thubom blral zazozon hual vozuyel helam.`). ≠ PATTERN `thubom` (how you know, from repeated cases; does not say the pattern is over).", name: "not-past-tense" },
        { anchor: "residue-and-former.md#former-climate", says: "`helam` before `hual` also works, FORMER over *always* by text order: `zazozon helam hual vozuyel.` = `zazozon hual vozuyel helam.`; FORMER is not one of the restrictor's occasions.", name: "before-also-works" },
        { anchor: "residue-and-former.md#former-climate", says: "As a comparison bar: `helam` right before the rank word = than it used to be (`zazozon helam zol guzemel.` = sleepier than they used to be).", name: "as-comparison-bar" },
        { anchor: "residue-and-former.md#former-climate", saidBy: "overlay.residue.adverb#neither-follows" },
        { anchor: "residue-and-former.md#former-climate", says: "Both always end in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}.", name: "near-miss" },
        { anchor: "residue-and-former.md#former-climate", template: "hosted", name: "hosted" },
      ],
      accept: [
        { text: "zazozon hual vozuyel helam.", teach: true },
        { text: "zazozon helam hual vozuyel.", teach: true },
        { text: "thevum zazozon hual vozuyel helam.", teach: true },
        { text: "thubom blral zazozon hual vozuyel helam.", teach: true },
        { text: "zazozon helam zol guzemel.", teach: true },
        // with LIVE
        "thugem zazozon hual vozuyel helam.",
      ],
      reject: [{ text: "zazozon vowurol uom helam.", rejection: "zoneKind" }],
      differ: [["zazozon hual vozuyel helam.", "zazozon hual vozuyel."]],
      same: [["zazozon helam hual vozuyel.", "zazozon hual vozuyel helam."]],
    },
    // ---- NOTIONAL (`theyul`, `theyum`, `theyur`) ----
    // One set row over `overlay.notional`: `overlay.notionalRehearse.stance`, `overlay.notional.stance`, `overlay.notionalSuppose.stance`.
    {
      id: "overlay.notional.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.notional" }],
      hosted: ["anyDate"],
      eachMember: true,
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:notional", family: "notional", classKey: "overlay:notional:stance", reach: "clause" },
      // The realizer does not write a carried notional frame again (`CARRIED_FRAME_LINKS`, link-carried.ts).
      prefer: { implied: "carried" },
      solve: {
        fn: "wrapOf",
        table: {
          row: 45,
          title: "NOTIONAL: an imagined scene, never your claim (R4d decision O-6, decision 4)",
          keys: "`overlay:notional:stance` (frame:notional); the `carriedFrame` link `carry:notional`",
          anchors: "`notional.md#notional-as-if-framing`",
          program: "Holders row 1 with one holder per supposition, `notional(Id)`, `Id` the stated NOTIONAL reading's id: `holds(view(notional(Id), T)) :- on(Id).`, never `holds(T)`, the frame and its ending (`theyul`, `theyum`, `theyur`) in `Translation.notes`. A later bare sentence it carries to takes the holder of the reading its `carriedFrame` link points to, the link in the notes (`zazozon theyum vowurol. zazozon vehohel.`: *does Azozon sit?* is unknown). Holders row 4 runs inside each supposition, so its steps follow and clash inside its view (*In the imagined view …*), never with your claims or with another supposition (`zazozon theyum vowurol. zazozon theyum vowurol vul.` has no clash). A question under NOTIONAL, with a question word or without one, asks inside the view of the reading its `supposition` link (`link:supposition`) points to, the latest stated NOTIONAL reading in the log, which the reader names as a carried frame's link names its source (`yel zazozon theyum vehohel.` after the pair above is *yes*); with no `supposition` link it keeps its own holder, which nothing holds, and is unknown. MAY, a stance number or a channel of its own beside it stays left; NOTIONAL takes no holder seam ([holder](../grammar/intermediate/holder.md#naming-a-holder)), and a holder elsewhere in the clause is row 70",
        },
      },
      truth: [
        { says: "{A} {P} theyum.", truth: { fact: "pictured", claim: { does: "P", who: "A" } }, cite: { anchor: "notional.md#notional-as-if-framing", quote: "The sentence now describes an imagined scene and makes no claim that it happens, so a pretend walk still uses the ordinary verb *walk*." } },
        { says: "{A} theyum {P}. {B} {Q}.", truth: { all: [{ fact: "pictured", claim: { does: "P", who: "A" } }, { fact: "pictured", claim: { does: "Q", who: "B" } }] }, cite: { anchor: "notional.md#notional-as-if-framing", quote: "It is a **world frame**: your later claims with no channel stay in the imagined scene, and a question enters the scene when it repeats `theyum`." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "notional.md#follow-up-endings-notional", quote: "The ending on NOTIONAL says it." },
        {
          anchor: "notional.md#follow-up-endings-notional",
          quote: "With `-l` you rehearse a scene to prepare for doing it, with `-m` you picture it with no further purpose, and with `-r` you try out a *what if* for the moment.",
        },
        { anchor: "notional.md#notional-as-if-framing", quote: "This word is called **NOTIONAL**, and its default form is `theyum`." },
        // The `uom` zone takes no NOTIONAL: `zoneKind` (the contrary-to page's row) rejects it.
        { anchor: "notional.md#follow-up-endings-notional", quote: "It doesn't follow [`uom`](contrary-to.md#contrary-to-stance) *contrary to*: an imagined scene is not something the event could go against." },
        { anchor: "review-intermediate.md#intermediate-pick-one", quote: "**`-m`** pictures the walking with no further purpose; **`theyul`** would be a rehearsal, to prepare for walking." },
      ],
      agentText: [
        { anchor: "notional.md#notional-as-if-framing", says: "NOTIONAL = root `eyu` + ending as a `/th/` word (default `theyum`) beside the ordinary verb: the sentence describes an imagined scene and makes no claim that it happens (*imagine*, *as if*, *for the sake of argument*): `zazozon theyum vowurol.` vs plain `zazozon vowurol.` (a claim)." },
        { anchor: "notional.md#follow-up-endings-notional", says: "ending on NOTIONAL = what the imagining is for, on the settled-to-passing scale (as on MAY and PLAN): `theyul` rehearse a possible scene to prepare for action (`zahelan theyul vozuyel.` = practices singing); `theyum` picture it with no further purpose, the default and the one to use when unsure (`zahelan theyum vozuyel.`); `theyur` try out a *what if* for the moment (`zahelan theyur vozuyel.`, `zazozon theyur varuyol.`).", name: "ending-on-notional" },
        { anchor: "notional.md#follow-up-endings-notional", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → an ordinary name.", name: "ordinary-name" },
        { anchor: "notional.md#follow-up-endings-notional", says: "Beside a holder word, in either order, the holder's view covers the scene, so the imagining is the holder's: `zalazun theyomazozon theyum vudurul.` = going by clues, Azozon pictures Alazun leaving; no claim that Alazun left or that Azozon thinks so.", name: "beside-holder-word" },
        { anchor: "notional.md#follow-up-endings-notional", says: "As a comparison bar NOTIONAL ranks against the imagined case (*than imagined*); never after `uom`.", name: "as-comparison-bar" },
        { anchor: "notional.md#notional-as-if-framing", says: "A legend passed on as true → REPORTED (often + hand count), never NOTIONAL. ≠ likeness `hewem` (a real walk whose manner matches the model: `zazozon hewem bladozal vowurol.`); ≠ proxy `hanem` (a real telling, Azozon still the teller: `zazozon hanem blalazun vezuyol.`).", name: "legend-passed-on" },
        { anchor: "notional.md#notional-as-if-framing", template: "hosted", name: "hosted" },
      ],
      accept: [
        "zahelan th{member} vozuyel.",
        { text: "zalazun theyum vowurol.", teach: true },
        { text: "zazozon theyum vowurol.", teach: true },
        { text: "zahelan theyul vozuyel.", teach: true },
        // beside a holder word (solver row 70), and as a comparison bar
        { text: "zalazun theyomazozon theyum vudurul.", teach: true },
        "zazozon theyum zol guzemel.",
      ],
      reject: [{ text: "zazozon vowurol uom th{member}.", rejection: "zoneKind" }],
      // a holder word before or after it
      same: [["zalazun theyomazozon theyum vudurul.", "zalazun theyum theyomazozon vudurul."]],
      // each member against every other, and against the plain claim; with `-n` the word is a name
      differ: [
        ["zahelan th{member} vozuyel.", "zahelan th{other} vozuyel."],
        ["zahelan th{member} vozuyel.", "zahelan vozuyel."],
        ["zazozon theyum vowurol.", "zazozon theyun vowurol."],
      ],
      reader: { says: [
        { anchor: "notional.md#follow-up-endings-notional", says: "Under a NOTIONAL carried from an earlier sentence, a feeling word is inside the scene (`zalazun theyum vudurul. zazozon vowurol thawethumam.`); a feeling felt now goes before a `theyum` of its own (`zalazun theyum vudurul. thawethumam zazozon theyum vowurol.`)." },
      ] },
      choose: [
        { anchor: "notional.md#notional-as-if-framing", name: "could-be-may", picks: [{ form: "MAY, a guess (`zazozon thomam vowurol.`)", when: "*could be*" }] },
      ],
    },
    {
      // A later bare statement keeps the NOTIONAL frame set on an earlier one: the reader gives it a `carriedFrame` link
      // (`carry:notional`) `to` the reading that set it, never a copied frame (`CARRY_ANCHOR`, read.ts; the
      // `carriedFrame` discourse slot, src/parse/discourse-slots.ts).
      id: "resolve.carry.notional",
      shape: "binding",
      summary: "NOTIONAL carried to a later bare statement",
      dependsOn: "priorSentence",
      slots: [{ roles: ["stance"], set: "overlay.notional" }],
      reads: { class: "link", classKey: "carry:notional", classNote: "A later bare statement keeps an earlier NOTIONAL: a link `to` the reading that set it (see [links](#links))" },
      status: "allowed",
      cite: [{ anchor: "notional.md#notional-as-if-framing", quote: "So a story you make up, or a supposition you reason through, runs over several sentences." }, { anchor: "notional.md#follow-up-endings-notional", quote: "The supposition carries, so every step after it stays supposed." }],
      agentText: [
        { anchor: "notional.md#notional-as-if-framing", says: "Carries forward as a world frame (vs the ground frame of a channel or holder, evidentiality#carry-forward, which a question skips): later claims stay in the scene, a question enters it by repeating `theyum`; so a made-up story or a supposition runs over several sentences (`zazozon theyum vowurol. zazozon vehohel. zazozon vozuyel.`); *once upon a time* = NOTIONAL on the first sentence; it ends a channel carried from an earlier sentence." },
        { anchor: "notional.md#follow-up-endings-notional", says: "Reasoning from a premise you do not grant: suppose it with `theyur`; the supposition carries, so every later step stays supposed; to keep what you found, state the link with its own channel, which ends the supposition (`zazozon theyur gwozeduyol. xahol zazozon veduyol. zazozon veduyol thanam thohem blarl zazozon gwozeduyol.`)." },
      ],
      accept: [
        { text: "zazozon theyum vowurol. zazozon vehohel.", teach: true },
        { text: "zazozon theyum vowurol. zazozon vehohel. zazozon vozuyel.", teach: true },
        // NOTIONAL ends a carried channel; a channel of its own ends the supposition
        "zalazun thebam vudurul. zazozon theyum vowurol. zazozon vehohel.",
        { text: "zazozon theyur gwozeduyol. xahol zazozon veduyol. zazozon veduyol thanam thohem blarl zazozon gwozeduyol.", teach: true },
      ],
      reject: [],
    },
    {
      // A question with NOTIONAL asks inside the latest stated NOTIONAL reading still in force: the log gives it a
      // `supposition` link (`link:supposition`) `to` that reading (`suppositionLink`, src/interpret/log.ts; the
      // `supposition` discourse slot, src/parse/discourse-slots.ts).
      id: "resolve.supposition",
      shape: "binding",
      summary: "a NOTIONAL question asks inside an earlier supposition",
      dependsOn: "priorSentence",
      slots: [{ roles: ["stance"], set: "overlay.notional" }],
      reads: { class: "link", classKey: "link:supposition", classNote: "A NOTIONAL question: a link `to` the latest stated NOTIONAL reading still in force (see [links](#links))" },
      status: "allowed",
      cite: [{ anchor: "notional.md#notional-as-if-framing", quote: "Either speaker can ask inside a supposition, with NOTIONAL on the question, until the supposition ends." }],
      agentText: [
        { anchor: "notional.md#notional-as-if-framing", says: "Either speaker can ask inside a supposition, with NOTIONAL on the question, until the frame that carries it ends (`zazozon theyum vowurol. yel theyum vozuyel zazozon.` = imagine Azozon walking; in that scene, is Azozon singing?; without `theyum`, `yel vozuyel zazozon.` asks whether Azozon really sings); a question inside a quote is the quoted speaker's." },
      ],
      accept: [{ text: "zazozon theyum vowurol. yel theyum vozuyel zazozon.", teach: true }, "zazozon theyum vowurol. yel zazozon theyum vehohel."],
      reject: [],
    },
  ],
  families: [
    {
      // RESIDUE and FORMER: one family, FORMER its member `former`. The scope stage reads each pair in text order, but
      // FORMER covers an occasion (a restrictor such as `hual`) though it comes after it. No `orderCite`: the profile
      // today has no order anchor (scope-profiles.ts), and the row states it as it is.
      family: "residue",
      anchor: "residue-and-former.md#residue",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
      agentText: [
        { anchor: "word-reach.md#earlier-covers-later", says: "FORMER after the verb covers a `hual` before it (`zazozon hual vozuyel helam.`); with `helam` before `hual`, text order applies." },
      ],
      textCites: [{ cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["say", "attitude", "sake", "intention", "ability"] }],
      members: [
        {
          id: "former",
          member: "former",
          anchor: "residue-and-former.md#former-climate",
          cases: [
            {
              with: "occasion",
              order: "over",
              cites: [
                {
                  anchor: "residue-and-former.md#former-climate",
                  quote: "FORMER after it is the one exception: it is about that pattern, so it covers the restrictor even though it comes after it, as in `zazozon hual vozuyel helam`.",
                },
              ],
            },
          ],
        },
      ],
      // The `/w/` forms are taught on mood-on-one-adjective.md (a mood on one adjective).
      forms: [
        { key: "overlay:residue:adverb", reach: "clause", anchor: "residue-and-former.md#residue" },
        { key: "overlay:residue:nextDescriber", reach: "adjective", anchor: "mood-on-one-adjective.md#mood-on-one-adjective", note: "adjective reach" },
        { key: "overlay:former_climate:adverb", reach: "clause", anchor: "residue-and-former.md#former-climate" },
        { key: "overlay:former_climate:nextDescriber", reach: "adjective", anchor: "mood-on-one-adjective.md#mood-on-one-adjective", note: "adjective reach" },
      ],
      boundaryColumn: "outerFrames",
    },
    {
      // NOTIONAL: a view with no holder, one per supposition (`view(notional(Id), T)`). It is no seam host: the parser
      // takes no holder seam on it (`holderHost`; the reservation row `reserved.holderHostNotional`, knowing/holder.ts),
      // so the scope stage has no *notional (seam) over X* case. `holderSeam` is the anchor of the holder × NOTIONAL
      // pair, a holder elsewhere in the clause, whose view covers the scene (solver row 70, the pair's rule in
      // knowing/holder.ts). No `composesWith` and no `textCites`: with MAY, a stance number or a channel of its own the
      // solver leaves the reading (translate.ts, R4d O-6).
      family: "notional",
      anchor: "notional.md#notional-as-if-framing",
      traits: { reach: "clause", order: "text", layer: "ground", owner: "view", carry: "frame" },
      holderSeam: { anchor: "notional.md#follow-up-endings-notional" },
      forms: [
        { key: "overlay:notional:stance", reach: "clause", anchor: "notional.md#notional-as-if-framing" },
        // A `/w/` word is no `/th/` word, so a short reply keeps it.
        { key: "overlay:notional:nextDescriber", reach: "adjective", anchor: "mood-on-one-adjective.md#mood-on-one-adjective", inShortReply: "carried", note: "adjective reach" },
      ],
      boundaryColumn: "outerFrames",
      // The supposition carries to later claims with no channel (carry.ts), and a NOTIONAL question asks inside it: its
      // traits are the holder's (`ground`, `frame`), which carry in `carriedFrame`, so the slot is an override.
      carrySlot: {
        slot: "supposition",
        cite: { anchor: "notional.md#notional-as-if-framing", quote: "It is a **world frame**: your later claims with no channel stay in the imagined scene, and a question enters the scene when it repeats `theyum`." },
      },
      wrap: [{ kind: "view", premises: "wrapped", term: "view(notional(Id), T)" }],
    },
  ],
  prose: {
    judged: ["residue-and-former.md", "notional.md"],
    noise: [
      { anchor: "residue-and-former.md#residue-and-former", quote: "Neither word says when anything happened, so use them alongside a channel or a word that places the event in time, never as a past or present tense.", why: "a reading claim (no tense); no form is ruled out" },
      { anchor: "residue-and-former.md#residue", quote: "Without `haram`, you make no claim that anything is left over: for all the sentence says, the event is finished, or nothing remains from it.", why: "a reading claim about the sentence without the word" },
      { anchor: "residue-and-former.md#residue", quote: "When the result is a property of a thing, it can stay an ordinary `/ɡ/` adjective (`zohel galewul.` *The door is locked.*) with no residue word.", why: "advice on what to write for a result as a property" },
      { anchor: "residue-and-former.md#residue", quote: "**Compare with:** after an act that broke a norm, `haram` says only that the outcome is still in effect: the money is still owed, the window still broken.", why: "a reading claim; no form is ruled out" },
      { anchor: "residue-and-former.md#former-climate", quote: "It says a usual pattern held, and that you aren't claiming it holds now: *Azozon always sings* as a past habit.", why: "*always* is quoted English" },
      { anchor: "residue-and-former.md#former-climate", quote: "Without it, [always](/restrictors) `hual` describes the pattern as it stands now.", why: "*always* is the gloss of `hual`; a reading claim" },
      {
        anchor: "residue-and-former.md#former-climate",
        quote: "Both are [mood words](/already-still-yet#stage-of-change), so `/w/` is only for the one `/ɡ/` adjective right after it: in *Alazun has left and is still gone*, RESIDUE covers the whole clause, so it's `haram`.",
        why: "the `/w/` placement rule is clause.md#adjective-detail-w's: `zalazun waram vudurul.` fails with it",
      },
      { anchor: "residue-and-former.md#former-climate", quote: "Both words always end in `-m`.", why: "the other endings spell other roots' words (`haral` money, `helal` empty-nest); no form is ruled out" },
      { anchor: "residue-and-former.md#intermediate-english-to-ageben", quote: "*Azozon always used to sing.*", why: "an exercise prompt; *always* is quoted English" },
      { anchor: "residue-and-former.md#intermediate-english-to-ageben", quote: "z-Azozon | h-always | v-sing | h-FORMER", why: "an exercise answer's gloss" },
      { anchor: "residue-and-former.md#intermediate-english-to-ageben", quote: "*As I remember, the rabbit always used to walk.*", why: "an exercise prompt; *always* is quoted English" },
      { anchor: "residue-and-former.md#intermediate-english-to-ageben", quote: "th-MEMORY | z-rabbit | h-always | v-walk | h-FORMER", why: "an exercise answer's gloss" },
      { anchor: "residue-and-former.md#intermediate-ageben-to-english", quote: "z-Ahelan | h-always | v-sing | h-FORMER", why: "an exercise answer's gloss" },
      { anchor: "residue-and-former.md#intermediate-ageben-to-english", quote: "*Ahelan always used to sing.* (no claim about now)", why: "an exercise answer" },
      { anchor: "residue-and-former.md#intermediate-fix-it", quote: "*Azozon always used to walk.* <!-- lint: error -->`zazozon hual vowurol uom helam.`", why: "an exercise prompt; the rule its form breaks is #former-climate's `uom` reject" },
      { anchor: "residue-and-former.md#intermediate-fix-it", quote: "z-Azozon | h-always | v-walk | h-FORMER", why: "an exercise answer's gloss" },
      {
        anchor: "residue-and-former.md#intermediate-fix-it",
        quote: "A `/w/` word applies only to the `/ɡ/` adjective right after it.",
        why: "the `/w/` placement rule is clause.md#adjective-detail-w's: `zahelan waram vudurul.` fails with it",
      },
      { anchor: "notional.md#as-if", quote: "English *as if*, *imagine*, and *suppose* talk about a scene that is only imagined.", why: "a reading claim about English" },
      { anchor: "notional.md#notional-as-if-framing", quote: "English *imagine …*, *as if …*, and *for the sake of argument* introduce a scene that is only imagined.", why: "a reading claim about English" },
      { anchor: "notional.md#notional-as-if-framing", quote: "The sentence now describes an imagined scene and makes no claim that it happens, so a pretend walk still uses the ordinary verb *walk*.", why: "a reading claim; no form is ruled out" },
      { anchor: "notional.md#notional-as-if-framing", quote: "`zazozon theyum vowurol.` is no guess: the walk is only imagined.", why: "a reading claim about an example" },
      { anchor: "notional.md#notional-as-if-framing", quote: "It is a **world frame**: your later claims with no channel stay in the imagined scene, and a question enters the scene when it repeats `theyum`.", why: "describes carry forward, which the family's `carries` states" },
      { anchor: "notional.md#notional-as-if-framing", quote: "`zazozon hewem bladozal vowurol.`, *Azozon walks like a duck*, is a real walk; only its manner matches the model ([likeness](/relations#likeness) `hewem`).", why: "a reading claim about likeness" },
      { anchor: "notional.md#notional-as-if-framing", quote: "*As if they walk*, with NOTIONAL, makes no claim that the walk is real.", why: "a reading claim" },
      { anchor: "notional.md#follow-up-endings-notional", quote: "The supposition carries, so every step after it stays supposed.", why: "describes carry forward, which the family's `carries` states" },
      { anchor: "notional.md#intermediate-pick-one", quote: "NOTIONAL with **-l** is a rehearsal; **-m** only imagines the singing.", why: "an exercise answer" },
    ],
    pending: [],
  },
  claimedPages: ["notional.md", "residue-and-former.md", "mirative.md"],
  claims: [
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, works: "zazozon … bl_#22,7 vowurol.", fill: [{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, works: "zazozon theyum … vowurol.", fill: [{ group: "number", as: "hosted", only: [{ said: "a [date]", body: { markers: ["roe"], digits: { min: 1 } } }] }], leftOut: ["numberResumeUnbound"] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, works: "zazozon … blrel vowurol.", fill: [{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … vowurol.", by: "hostedJob", fill: [[{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }, { group: "noun", as: "hosted" }]] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … vowurol.", by: "hostedJob", fill: [[{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }, { group: "personPronoun", as: "hosted" }], [{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }, { group: "number", as: "hosted", only: [{ said: "Only a [date]", body: { markers: ["ra", "ru", "ro", "ruo", "rua"] } }] }]] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon theyum … vowurol.", by: "hostedJob", fill: [{ group: "landmark", only: [{ said: "Only a [date]", family: ["content", "x", "joinMarker", "tag"] }] }, { group: "number", as: "hosted", only: [{ said: "Only a [date]", body: { special: true } }] }], leftOut: ["standInHost"] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … zalazun vezuyol.", by: "standInHost", fill: [[{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }, { group: "standIn", as: "hosted" }]] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … bl_5 vowurol.", by: "hostedJob", fill: [{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon theyum … vowurol.", by: "hostedJob", fill: [{ group: "number", as: "hosted", only: [{ said: "Only a [date]", body: { markers: ["rue"] } }] }, { group: "numberLabel", as: "hosted" }] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … blodozel g+5 vowurol.", by: "hostedJob", fill: [{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }] },
    { cite: { anchor: "notional.md#notional-as-if-framing", quote: "Only a [date](dated-channel.md#counting-from-now) goes in `/b/` right after NOTIONAL, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence." }, refused: "zazozon … blugorum grugel vowurol.", by: "hostedJob", fill: [{ group: "fixedStance", only: [{ said: "NOTIONAL", overlayKind: ["notional"] }] }] },
    { cite: { anchor: "notional.md#follow-up-endings-notional", quote: "With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you rehearse a scene to prepare for doing it, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you picture it with no further purpose, and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} you try out a *what if* for the moment." }, works: "zahelan ….", fill: [[{ group: "fixedStance", only: [{ said: "With `-l` you rehearse a scene", overlayKind: ["notional"] }] }, { group: "verb" }]] },
    { cite: { anchor: "notional.md#follow-up-endings-notional", quote: "With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you rehearse a scene to prepare for doing it, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you picture it with no further purpose, and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} you try out a *what if* for the moment." }, given: "zahelan … vozuyel.", notFollows: "zahelan thanam vozuyel.", answer: "unknown", yesFrom: "zahelan thanam vozuyel.", fill: [{ group: "fixedStance", only: [{ said: "With `-l` you rehearse a scene", overlayKind: ["notional"] }] }] },
    { cite: { anchor: "notional.md#follow-up-endings-notional", quote: "With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} you rehearse a scene to prepare for doing it, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you picture it with no further purpose, and with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} you try out a *what if* for the moment." }, untestable: "What the imagining is for under each ending: the solver reads the three as one imagined scene, and no question asks what it is for." },
  ],
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "notional.md#notional-as-if-framing", order: ["overlay.notional.stance", "choose overlay.notional.stance#could-be-may", "resolve.carry.notional", "resolve.supposition", "overlay.notional.stance#legend-passed-on", "overlay.notional.stance#hosted"] },
      { anchor: "notional.md#follow-up-endings-notional", order: ["overlay.notional.stance#ending-on-notional", "overlay.notional.stance#ordinary-name", "resolve.carry.notional", "overlay.notional.stance#beside-holder-word", "sake.emotion (src/grammar/feelings/core.ts)", "reader overlay.notional.stance", "overlay.notional.stance#as-comparison-bar"] },
      { anchor: "residue-and-former.md#residue", order: ["overlay.residue.adverb#residue-root-outcome", "overlay.residue.adverb#no-no-claim", "overlay.residue.adverb#it-does-not", "choose overlay.residue.adverb#result-as-property", "reader overlay.residue.adverb#after-norm-breaking"] },
      { anchor: "residue-and-former.md#former-climate", order: ["overlay.former.adverb#former-root-usual", "overlay.former.adverb#azozon-always-sings", "overlay.former.adverb#not-past-tense", "overlay.former.adverb#before-also-works", "overlay.former.adverb#as-comparison-bar", "overlay.residue.adverb#both-and-on", "overlay.former.adverb#near-miss", "overlay.residue.adverb#neither-follows", "overlay.residue.adverb#hosted", "overlay.former.adverb#hosted"] },
    ],
  },
};
