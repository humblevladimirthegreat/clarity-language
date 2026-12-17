// The rows of residue-and-former.md and notional.md, with the residue and notional family rows: what the engines do today (filled in P2 of grammar-tables-knowing-frames).
// The solver has no row for RESIDUE or FORMER (`zalazun haram vudurul.` is left `noRow overlay:residue:h`), so their
// rows carry no `solve`; NOTIONAL is a view with no holder (`view(notional(Id), T)`, translate-say.ts `wrapOf`).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/residue/core.ts",
  constructions: [
    // ---- RESIDUE (`haram`) ----
    {
      id: "overlay.aram.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.residue", root: "aram" }],
      reads: { class: "frame:residue", family: "residue", classKey: "overlay:residue:h", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "residue-and-former.md#residue", quote: "RESIDUE, written `haram`, says that part: the outcome of an event is still in effect now" },
        { anchor: "residue-and-former.md#residue", quote: "LIVE is how you know, and `haram` is what is left over, so one sentence can hold both" },
        { anchor: "residue-and-former.md#former-climate", quote: "Put RESIDUE and FORMER on `/h/`, anywhere in the sentence." },
        // The `uom` zone takes no residue word: `zoneKind` (the contrary-to page's row) rejects it.
        { anchor: "residue-and-former.md#former-climate", quote: "Neither follows the hook `uom`" },
      ],
      accept: ["zalazun haram vudurul.", "zalazun thevum haram vudurul.", "zalazun thugem haram vudurul.", "zalazun vudurul haram."],
      reject: [{ text: "zazozon vowurol uom haram.", rejection: "zoneKind" }],
      same: [["zalazun haram vudurul.", "zalazun vudurul haram."]],
      differ: [
        ["zalazun haram vudurul.", "zalazun vudurul."],
        ["zalazun thevum haram vudurul.", "zalazun thevum vudurul."],
      ],
    },
    // ---- FORMER (`helam`) ----
    {
      id: "overlay.elam.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.formerClimate", root: "elam" }],
      reads: { class: "frame:residue", family: "residue", classKey: "overlay:former_climate:h", reach: "clause" },
      status: "allowed",
      cite: [
        { anchor: "residue-and-former.md#former-climate", quote: "FORMER is `helam`. It says a usual pattern held, and that you aren't claiming it holds now" },
        { anchor: "residue-and-former.md#former-climate", quote: "`helam` works with LIVE and in a forecast too." },
        { anchor: "residue-and-former.md#former-climate", quote: "`helam` right before the rank word ranks against how it used to be, *than it used to be*." },
        { anchor: "residue-and-former.md#former-climate", quote: "Neither follows the hook `uom`" },
      ],
      accept: [
        "zazozon hual vozuyel helam.",
        "zazozon helam hual vozuyel.",
        "thevum zazozon hual vozuyel helam.",
        "thubom blral zazozon hual vozuyel helam.",
        "zazozon helam zol guzemel.",
      ],
      reject: [{ text: "zazozon vowurol uom helam.", rejection: "zoneKind" }],
      differ: [["zazozon hual vozuyel helam.", "zazozon hual vozuyel."]],
      same: [["zazozon helam hual vozuyel.", "zazozon hual vozuyel helam."]],
    },
    // ---- NOTIONAL (`theyul`, `theyum`, `theyur`) ----
    // One set row over `overlay.notional`: `overlay.eyul.th`, `overlay.eyum.th`, `overlay.eyur.th`.
    {
      id: "overlay.notional.th",
      shape: "word",
      slots: [{ letters: ["th"], set: "overlay.notional" }],
      eachMember: true,
      memberId: "overlay.{member}.th",
      reads: { class: "frame:notional", family: "notional", classKey: "overlay:notional:th", reach: "clause" },
      // The realizer does not write a carried notional frame again (`CARRIED_FRAME_LINKS`, link-carried.ts).
      prefer: { implied: "carried" },
      solve: {
        fn: "wrapOf",
        table: {
          row: 45,
          title: "NOTIONAL: an imagined scene, never your claim (R4d decision O-6, decision 4)",
          keys: "`overlay:notional:th` (frame:notional); the `carriedFrame` link `carry:notional`",
          anchors: "`notional.md#notional-as-if-framing`",
          program: "Holders row 1 with one holder per supposition, `notional(Id)`, `Id` the stated NOTIONAL reading's id: `holds(view(notional(Id), T)) :- on(Id).`, never `holds(T)`, the frame and its ending (`theyul`, `theyum`, `theyur`) in `Translation.notes`. A later bare sentence it carries to takes the holder of the reading its `carriedFrame` link points to, the link in the notes (`zazozon theyum vowurol. zazozon vehohel.`: *does Azozon sit?* is unknown). Holders row 4 runs inside each supposition, so its steps follow and clash inside its view (*In the imagined view …*), never with your claims or with another supposition (`zazozon theyum vowurol. zazozon theyum vowurol vul.` has no clash). A question (told by its force frame, which `prepare` passes on as `TranslateOptions.question` before stripping it) under NOTIONAL asks inside the view of the reading its `supposition` link (`link:supposition`) points to, the latest stated NOTIONAL reading in the log, which the reader names as a carried frame's link names its source (`yel zazozon theyum vehohel.` after the pair above is *yes*); with no `supposition` link it keeps its own holder, which nothing holds, and is unknown. MAY, a stance number or a channel of its own beside it stays left; NOTIONAL takes no holder ([holder](../grammar/intermediate/holder.md#naming-a-holder))",
        },
      },
      status: "allowed",
      cite: [
        { anchor: "notional.md#follow-up-endings-notional", quote: "The ending on NOTIONAL says it." },
        {
          anchor: "notional.md#follow-up-endings-notional",
          quote: "With `-l` you rehearse a scene to prepare for doing it, with `-m` you picture it with no further purpose, and with `-r` you try out a *what if* for the moment.",
        },
        { anchor: "notional.md#notional-as-if-framing", quote: "This word is called **NOTIONAL**, and its default form is `theyum`." },
        // The `uom` zone takes no NOTIONAL: `zoneKind` (the contrary-to page's row) rejects it.
        { anchor: "notional.md#follow-up-endings-notional", quote: "an imagined scene is not something the event could go against" },
        { anchor: "review-intermediate.md#intermediate-pick-one", quote: "**`-m`** pictures the walking with no further purpose; **`theyul`** would be a rehearsal, to prepare for walking." },
      ],
      accept: ["zahelan th{member} vozuyel."],
      reject: [{ text: "zazozon vowurol uom th{member}.", rejection: "zoneKind" }],
      // each member against every other, and against the plain claim
      differ: [
        ["zahelan th{member} vozuyel.", "zahelan th{other} vozuyel."],
        ["zahelan th{member} vozuyel.", "zahelan vozuyel."],
      ],
    },
    {
      // A later bare statement keeps the NOTIONAL frame set on an earlier one: the reader gives it a `carriedFrame` link
      // (`carry:notional`) `to` the reading that set it, never a copied frame (`CARRY_ANCHOR`, read.ts; the
      // `carriedFrame` discourse slot, src/parse/discourse-slots.ts).
      id: "resolve.carry.notional",
      shape: "reach",
      summary: "NOTIONAL carried to a later bare statement",
      reach: "priorSentence",
      slots: [{ letters: ["th"], set: "overlay.notional" }],
      reads: { class: "link", classKey: "carry:notional", classNote: "A later bare statement keeps an earlier NOTIONAL: a link `to` the reading that set it (see [links](#links))" },
      status: "allowed",
      cite: { anchor: "notional.md#notional-as-if-framing", quote: "So a story you make up, or a supposition you reason through, runs over several sentences." },
      accept: ["zazozon theyum vowurol. zazozon vehohel.", "zazozon theyum vowurol. zazozon vehohel. zazozon vozuyel."],
      reject: [],
    },
    {
      // A question with NOTIONAL asks inside the latest stated NOTIONAL reading still in force: the log gives it a
      // `supposition` link (`link:supposition`) `to` that reading (`suppositionLink`, src/interpret/log.ts; the
      // `supposition` discourse slot, src/parse/discourse-slots.ts).
      id: "resolve.supposition",
      shape: "reach",
      summary: "a NOTIONAL question asks inside an earlier supposition",
      reach: "priorSentence",
      slots: [{ letters: ["th"], set: "overlay.notional" }],
      reads: { class: "link", classKey: "link:supposition", classNote: "A NOTIONAL question: a link `to` the latest stated NOTIONAL reading still in force (see [links](#links))" },
      status: "allowed",
      cite: { anchor: "notional.md#notional-as-if-framing", quote: "Either speaker can ask inside a supposition, with NOTIONAL on the question, until the supposition ends." },
      accept: ["zazozon theyum vowurol. yel theyum vozuyel zazozon.", "zazozon theyum vowurol. yel zazozon theyum vehohel."],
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
      seat: "body",
      order: "text",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view" },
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
                  quote: "FORMER after it is the one exception: it is about that pattern, so it covers the restrictor even though it comes after it",
                },
              ],
            },
          ],
        },
      ],
      // The `/w/` forms are taught on mood-on-one-adjective.md (a mood on one adjective).
      forms: [
        { key: "overlay:residue:h", reach: "clause", anchor: "residue-and-former.md#residue" },
        { key: "overlay:residue:w", reach: "adjective", anchor: "mood-on-one-adjective.md#mood-on-one-adjective", note: "adjective reach" },
        { key: "overlay:former_climate:h", reach: "clause", anchor: "residue-and-former.md#former-climate" },
        { key: "overlay:former_climate:w", reach: "adjective", anchor: "mood-on-one-adjective.md#mood-on-one-adjective", note: "adjective reach" },
      ],
      boundaryColumn: "outerFrames",
      // An `/h/` word, so a short reply keeps it (read-reply.ts `carries`).
      inShortReply: "carried",
    },
    {
      // NOTIONAL: a view with no holder, one per supposition (`view(notional(Id), T)`). It is no seam host: the parser
      // takes no holder seam on it (`holderHost`; the reservation row `reserved.holderHostNotional`, knowing/holder.ts),
      // so the scope stage has no *notional (seam) over X* case. `holderSeam` is the anchor of the holder × NOTIONAL
      // pair, a holder elsewhere in the clause. No `composesWith` and no `textCites`: with a holder, MAY, a stance
      // number or a channel of its own the solver leaves the reading (translate.ts, R4d O-6), and holder.md's notional
      // pairs stay `noRow`.
      family: "notional",
      anchor: "notional.md#notional-as-if-framing",
      seat: "body",
      order: "text",
      traits: { reach: "clause", order: "text", layer: "ground", owner: "view", carry: "frame" },
      holderSeam: { anchor: "notional.md#follow-up-endings-notional" },
      forms: [
        { key: "overlay:notional:th", reach: "clause", anchor: "notional.md#notional-as-if-framing" },
        // A `/w/` word is no `/th/` word, so a short reply keeps it.
        { key: "overlay:notional:w", reach: "adjective", anchor: "mood-on-one-adjective.md#mood-on-one-adjective", inShortReply: "carried", note: "adjective reach" },
      ],
      boundaryColumn: "outerFrames",
      // The supposition carries to later claims with no channel (carry.ts), and a NOTIONAL question asks inside it.
      carries: {
        slot: "supposition",
        cite: { anchor: "notional.md#notional-as-if-framing", quote: "your later claims with no channel stay in the imagined scene, and a question enters the scene when it repeats `theyum`" },
      },
      // A `/th/` word, so a short reply drops it (read-reply.ts `carries`).
      inShortReply: "dropped",
      asks: true,
      wrap: [{ kind: "view", premises: "wrapped", term: "view(notional(Id), T)" }],
    },
  ],
  prose: {
    judged: ["residue-and-former.md", "notional.md"],
    noise: [
      { anchor: "residue-and-former.md#residue-and-former", quote: "so use them alongside a channel or a word that places the event in time, never as a past or present tense", why: "a reading claim (no tense); no form is ruled out" },
      { anchor: "residue-and-former.md#residue", quote: "Without `haram`, you make no claim that anything is left over", why: "a reading claim about the sentence without the word" },
      { anchor: "residue-and-former.md#residue", quote: "with no residue word", why: "advice on what to write for a result as a property" },
      { anchor: "residue-and-former.md#residue", quote: "`haram` says only that the outcome is still in effect", why: "a reading claim; no form is ruled out" },
      { anchor: "residue-and-former.md#former-climate", quote: "Azozon always sings as a past habit", why: "*always* is quoted English" },
      { anchor: "residue-and-former.md#former-climate", quote: "`hual` describes the pattern as it stands now", why: "*always* is the gloss of `hual`; a reading claim" },
      {
        anchor: "residue-and-former.md#former-climate",
        quote: "Both are [mood words](/already-still-yet#stage-of-change), so `/w/` is only for the one `/ɡ/` adjective right after it",
        why: "the `/w/` placement rule is clause.md#adjective-detail-w's: `zalazun waram vudurul.` fails with it",
      },
      { anchor: "residue-and-former.md#former-climate", quote: "Both words always end in `-m`.", why: "the other endings spell other roots' words (`haral` money, `helal` empty-nest); no form is ruled out" },
      { anchor: "residue-and-former.md#intermediate-english-to-ageben", quote: "always used to", why: "an exercise prompt; *always* is quoted English" },
      { anchor: "residue-and-former.md#intermediate-english-to-ageben", quote: "h-always | v-", why: "an exercise answer's gloss" },
      { anchor: "residue-and-former.md#intermediate-ageben-to-english", quote: "h-always | v-sing | h-FORMER", why: "an exercise answer's gloss" },
      { anchor: "residue-and-former.md#intermediate-ageben-to-english", quote: "Ahelan always used to sing.", why: "an exercise answer" },
      { anchor: "residue-and-former.md#intermediate-ageben-to-english", quote: "(no claim about now)", why: "an exercise answer" },
      { anchor: "residue-and-former.md#intermediate-fix-it", quote: "Azozon always used to walk.", why: "an exercise prompt; the rule its form breaks is #former-climate's `uom` reject" },
      { anchor: "residue-and-former.md#intermediate-fix-it", quote: "h-always | v-walk | h-FORMER", why: "an exercise answer's gloss" },
      {
        anchor: "residue-and-former.md#intermediate-fix-it",
        quote: "A `/w/` word applies only to the `/ɡ/` adjective right after it.",
        why: "the `/w/` placement rule is clause.md#adjective-detail-w's: `zahelan waram vudurul.` fails with it",
      },
      { anchor: "notional.md#as-if", quote: "talk about a scene that is only imagined", why: "a reading claim about English" },
      { anchor: "notional.md#notional-as-if-framing", quote: "introduce a scene that is only imagined", why: "a reading claim about English" },
      { anchor: "notional.md#notional-as-if-framing", quote: "The sentence now describes an imagined scene and makes no claim that it happens", why: "a reading claim; no form is ruled out" },
      { anchor: "notional.md#notional-as-if-framing", quote: "is no guess: the walk is only imagined", why: "a reading claim about an example" },
      { anchor: "notional.md#notional-as-if-framing", quote: "your later claims with no channel stay in the imagined scene, and a question enters the scene when it repeats `theyum`", why: "describes carry forward, which the family's `carries` states" },
      { anchor: "notional.md#notional-as-if-framing", quote: "is a real walk; only its manner matches the model", why: "a reading claim about likeness" },
      { anchor: "notional.md#notional-as-if-framing", quote: "makes no claim that the walk is real", why: "a reading claim" },
      { anchor: "notional.md#follow-up-endings-notional", quote: "The supposition carries, so every step after it stays supposed.", why: "describes carry forward, which the family's `carries` states" },
      { anchor: "notional.md#intermediate-pick-one", quote: "only imagines the singing", why: "an exercise answer" },
    ],
    pending: [],
  },
} satisfies GrammarFile;
