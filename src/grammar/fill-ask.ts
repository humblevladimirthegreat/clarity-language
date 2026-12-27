// The rows of fill-ask-roles.md and fill-ask-jobs.md (the fill-ask family): the fill-ask roles and short replies; what the engines do today (filled in P2 of
// grammar-tables-predication-questions).
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/fill-ask.ts",
  constructions: [
    // ---- the what-kind blank: the `/ɡ/` standalone join (modifier-rules.ts `adjectiveCoordPart`) ----
    // `construction-trace.ts` traces it on a `/ɡ/` join that is not `-r` closing a non-join `/ɡ/` word, and on the blank
    // `gar` itself; the sibling rows are `joins/lists.ts`'s and `joins/verbs.ts`'s.
    {
      id: "sentence.adjectiveCoordPart.standaloneJoin",
      shape: "placement",
      summary: "/ɡ/ join closing the adjective on the noun before it",
      taughtAt: "fill-ask-jobs.md#what-kind",
      placement: { scope: "list", positions: [{ name: "join", slot: { roles: ["adjective"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 }] },
      reads: { class: "structure", classKey: "wordFamily:joinMarker" },
      status: "allowed",
      cite: [
        { anchor: "joins.md#right-close", quote: "Two nouns in the same role, or two verbs, can't stand side by side without one, because the join is the only word that says how the items combine: *Azozon and Alazun walk* is `zazozon zalazun zal vowurol.`, never the two names alone." },
        { anchor: "fill-ask-jobs.md#what-kind", quote: "To ask what something is like (*What color is it?*, *What kind of dog?*), make the blank an adjective: **`gar`**." },
        { anchor: "fill-ask-jobs.md#what-kind", quote: "So `yel gur zodozel.` is *What else is the dog like?*, and with `e`, `yel ger zodozel.` asks whether the dog is like anything in particular." },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#what-kind", says: "*what kind?* / *what is it like?* = the blank on an adjective, `gar` (`yel gar zodozel.`).", name: "what-kind-what" },
        { anchor: "fill-ask-jobs.md#what-kind", says: "`gur` = what else is it like; `ger` = like anything in particular.", name: "what-else-is" },
        { anchor: "fill-ask-jobs.md#what-kind", says: "`hewem blar` (*like what?*) is the likeness blank: it asks for a model to resemble, not a property.", name: "near-miss" },
      ],
      noTeaching: {
        "joins.md#right-close": "joins.md#right-close states only why a join is needed; this /ɡ/ blank is taught at fill-ask-jobs.md#what-kind, where its teaching witnesses stand.",
      },
      accept: [{ text: "yel gar zodozel.", teach: true }, { text: "yel gur zodozel.", teach: true }, { text: "yel ger zodozel.", teach: true }, "zalazun gorel blazozon gul."],
      reject: [],
    },

    // ---- short replies (verbless.ts `verblessKind`, `sentenceBeforeReply`; enforce-structure.ts `enforceVerbless`) ----
    // A verbless body that is not a claim and not a kept reading; no slot or shape states that body kind (run-state R4,
    // Fields).
    {
      id: "reading.shortReply",
      shape: "predicate",
      summary: "a verbless body that is not a claim: a short reply that reaches back to the sentence before",
      reader: "A sentence with no `v-` verb that is not a claim (a subject plus a `g-` predicate, an IDENTITY pair, or a place hook with its `b-`), whatever its nouns' endings, is a short reply: it rebuilds the clause of the sentence right before it (skipping a call, a polar word or an interjection) and its words fill the blank, replace the one word of their kind, or are added. `y-question | h-when | z-X | v-walk . h-never` = *When does X walk? Never.* It never says that something exists: that takes `v-exist`. A lone feeling or sake word, a name said alone, and a command with no command before it stand on their own; any other short reply with no sentence before it is not well formed. A lone `v-no` is a short reply too: it says the sentence before again with the `u` join in the letter of the word it denies added where a denial said in that sentence would go: `v-no` on its verb; after a claim with no verb, `g-no` on its `g-` word or list, or `bl-no` after a place claim's landmark (`z-X | at | bl-house . v-no` = `z-X | at | bl-house | bl-no`); a denial already there is the one it replaces.",
      predicate: "verblessKind",
      reads: { class: "structure", classKey: "reading:shortReply", classNote: "A verbless body that is not a claim: it reaches back to the sentence before" },
      // The realizer writes a short reply as the reader recorded it, the parts it carries from the sentence before left
      // out (replies.ts `saidPart`).
      prefer: { implied: "carried", realize: "saidPart" },
      status: "allowed",
      cite: [
        { anchor: "fill-ask-jobs.md#short-replies", quote: "It reaches back to the sentence right before it, whoever said it, and adds its words to that sentence, so you answer without repeating the question." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "In Ageben a sentence with no verb that is not one of the [claims without a verb](predication.md) (a subject with a `/ɡ/` word, for example) is a **short reply**." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A sentence with no clause in it, such as a polar word (a word for *yes* or *no*, like `yuol` *no*), a call, or an interjection, is skipped, so a reply can follow *No*." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "It answers a yes/no question with a plain `vul` *no*, or with how often or how sure, as `har` *sometimes* does above and [MAY](knowing.md#may) (`thomam` *maybe*) does in the first example below." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A short reply says that sentence again without the words that were its speaker's own, then puts its own words in by their letters." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "The speaker's own words are the act word (the word that names a statement, question, or command) and the `/th/` words, which say how the speaker stands to the claim, as `thomam` *maybe* does." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "Person pointers, words such as *I* and *you*, keep the people they pointed to: after `zuwen vowurol.` (*I walk*), the other person's reply `hal` means *You never walk*." },
        { anchor: "holder.md#what-the-holder-covers", quote: "A reply that keeps the holder's view says a seam word of its own, as in the second:" },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "In the next example the statement has no `/b/` noun, so `balazun` is added." },
        // The reader's `underNo` (read-reply.ts).
        { anchor: "fill-ask-jobs.md#short-replies", quote: "After your own *no*, a reply of `/th/` words alone is about the *no*." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "It says the sentence before again with a denial, so the reply below says that Azozon isn't walking, and that you are glad of it." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "If the sentence before is itself a denial, your *no* takes that denial away: after `yel zazozon vowurol vul.` (*Isn't Azozon walking?*), the same reply says that he is walking, luckily." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "Only [`thelom`](already-still-yet.md) *not yet* keeps to the sentence before, because it has a *not* of its own: `yel zazozon vowurol. yuol thelom.` means *Is Azozon walking? No, not yet.*" },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A reply with any other word after your *no* corrects the sentence before: `yel zazozon vowurol. yuol hanurul.` means *Is Azozon walking? No, at night.*" },
        { anchor: "word-reach.md#past-the-period", quote: "A short reply is a piece of a sentence with no verb, such as *sometimes*, and it adds its words to the sentence before ([short replies](/fill-ask-jobs#short-replies))." },
        { anchor: "word-reach.md#past-the-period", quote: "For a short reply, a sentence with no clause in it, such as a lone *no*, is skipped." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "It says the sentence before again with a denial added where that sentence would put one: the [`u` join](joins.md#negation-u) in the letter of the word it denies." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "For a verb that denial is `vul`, so the reply answers a yes/no question as English *She doesn't* does." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "If the sentence before already has that denial, the reply's denial takes its place, so the two never cancel out and the reply agrees: `zahelan vowurol vul. vul.` means *Ahelan doesn't walk.* *She doesn't.*" },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "After a claim with no verb, the reply denies what the claim says of its subject." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "After a `/ɡ/` word or a list of `/ɡ/` words the denial is `gul`: `zodozer gelazem. vul.` means *The dog is big.* *It isn't.*, as `zodozer gelazem gul.` does." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "After a [place claim](hooks.md#extra-noun) it is `blul` after the landmark: `zazozon el blohahal. vul.` means the same as `zazozon el blohahal blul.`, *Azozon isn't at the house*." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A goodbye ends the conversation, and a quote is someone else's words, so a reply never reaches past either." },
        // A reply of `om` + `bl-` alone goes to the one `om` + `bl-` before it; with none, or several, it is `genitiveHost`'s (relations/core.ts).
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A reply of `om` and a `bl-` word alone is never added." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "`om` needs a noun on its left and the reply has none, so the reply takes the place of the `om` and `bl-` word in the sentence before." },
        { anchor: "fill-ask-jobs.md#whose", quote: "Answer with the hook and the user, keeping the `bl-` word: `yel zodozel om blar vowurol. om blazozon.` (\"Whose dog walks?\"" },
        { anchor: "fill-ask-jobs.md#where", quote: "Answer with the hook and the landmark, keeping the `bl-` word: `yel el blar zahelan vowurol. el blohahal.` (\"Where does Ahelan walk?\"" },
        { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", quote: "A *yes/no* question can also check a *named* item: put a single-item join after `yel` instead of a fill-ask blank." },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#where", saidBy: "sentence.hookUnit.ExtraNoun (src/grammar/hooks/core.ts)" },
        { anchor: "fill-ask-jobs.md#whose", says: "Reply = the hook and the user, keeping the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`yel zodozel om blar vowurol. om blazozon.`)." },
        { anchor: "fill-ask-jobs.md#short-replies", says: "short reply = a sentence with no verb that is not a claim without a verb (such as a subject with a `/ɡ/` word).", name: "short-reply-sentence" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "It reaches back to the sentence right before it, whoever said it, and adds its words to that sentence.", name: "it-reaches-back" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "A sentence with no clause (polar word, call, interjection) is skipped; a reply never reaches past a goodbye or a quote; a reply after a reply adds to the same sentence as the first reply left it.", name: "sentence-with-no" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "Three jobs: fill a blank (keeps the blank's letter, which is right after any blank: a `/b/` noun after `bar`, an `/h/` word after `har`, `yel zar vowurol. zazozon.`; after a blank that asks for a noun, such as `zar` or `bar`, one noun may be a citation instead; an `/h/` word after `bar` answers nothing); answer a yes/no question with `vul`, how often (`har`) or how sure (`thomam`); add to a statement or correct it.", name: "three-jobs-fill" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "Owner rule: the reply says the sentence before again without that speaker's own words (the act word and the `/th/` stance words), then puts its words in by letter.", name: "owner-rule-reply" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "Carried over: the verb, the nouns, the `/h/` words, a `vul` denial, and person pointers with the people they pointed to.", name: "carried-over-verb" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "The reply's own act word applies.", name: "reply-s-own" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "A lone `vul` = the sentence before with the `u`{data-form=parser.JOIN_SERIES.not} join of the denied word's letter added where a one-sentence denial goes: `vul` on its verb; after a claim without a verb, `gul` on its `/ɡ/` word or `/ɡ/` list (`zodozer gelazem. vul.` = `zodozer gelazem gul.`), `blul` on a place claim's landmark (`zazozon el blohahal. vul.` = `zazozon el blohahal blul.`, hooks#extra-noun); it takes the place of a denial already there, so the reply agrees.", name: "lone-sentence-before" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "A reply of `om` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} alone is not added: `om` needs a noun on its left, so the reply takes the place of the one `om` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} in the sentence before (it fills the blank of *whose?*, or corrects the user: `zodozel om blalazun veruvol. om blazozon.`); with none, or two or more, it is not a sentence, so say the noun again (`zodozel veruvol. zodozel om blazozon.`).", name: "reply-of-alone" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "Right after the replier's own *no*, a reply of `/th/` words alone is about the *no*: the sentence before denied, or without its denial when it was one (`yel zazozon vowurol. yuol tholezem.` = no, he isn't, luckily). `thelom` not yet has its own *not* and stays about the sentence as it was; any other word after the *no* corrects it (`yel zazozon vowurol. yuol hanurul.` = no, at night).", name: "th-words-after-no" },
        { anchor: "fill-ask-jobs.md#short-replies", says: "A denial carried from the question stays inside the reply: `yel zahelan vowurol vul. har.` = *sometimes she doesn't*; to say she sometimes does, `yuol` + the whole sentence.", name: "denial-carried-from" },
        { anchor: "holder.md#what-the-holder-covers", says: "A short reply drops the seam word with the act word, as the speaker's own (`yel zahelan vudurul theyomazozon. zalazun.` = a plain claim); to keep the holder's view the reply says its own seam word (`yel zahelan vudurul theyomazozon. zalazun theyomazozon.`)." },
        { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", says: "a yes/no question can check one named item: `yel` + a single-item join in place of a fill-ask blank; the join's ending says what you ask.", name: "yes-no-question" },
        { anchor: "polar-inventory.md#yes-no-with-single-item-standalone", says: "Single-item `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = confirm that this one item alone is meant (`zazozon vowurol. yel zazozon zal.` *Just Azozon?*); single-item `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = take up the item you offer (`yel zarx vowurol. yel zahelan zam.` *How about Ahelan?*); `…ul` / `…um` = confirm or take up a denial (`yel zarx vowurol. yel zazozon zul.` *Not Azozon?*; `zum` leaves room for more left out); standalone `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = confirm there is nothing (`yel dar zazozon vayebel. yel dal.` *Nothing?*).", name: "single-item-confirm" },
        { anchor: "word-reach.md#past-the-period", says: "**pointer**: either speaker reads it, until something newer of its kind: the latest content of each kind (a stand-in on `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}), the latest landmark (a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}), the latest word with each stem (a resume: `zazozon vowurol. zazozor vehohel.`), the latest sentence with someone in each part (a role pointer: `zazozon dalazun vayebel. zwuder veruvol.`), who each tag names (a tag on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, until the tag is given again: `zodozel zwal vowurol. zwar vehohel.`), the sentence before (a sentence linker, a discourse hook, a polar word or a short reply; ends with the next sentence: `yel zahelan vowurol. har.`; a short reply skips a sentence with no clause: `yel zahelan vowurol. yuol. hur.`)." },
      ],
      accept: [
        { text: "yel zahelan vowurol. har.", teach: true },
        { text: "zazozon vowurol. yel zazozon zal.", teach: true },
        { text: "yel zarx vowurol. yel zahelan zam.", teach: true },
        { text: "yel zarx vowurol. yel zazozon zul.", teach: true },
        { text: "yel dar zazozon vayebel. yel dal.", teach: true },
        { text: "zodozel om blalazun veruvol. om blazozon.", teach: true },
        { text: "yel zodozel om blar vowurol. om blazozon.", teach: true },
        { text: "zodozel veruvol. zodozel om blazozon.", teach: true },
        "yel zodozel om blar vowurol. om blazozon. om blalazun.",
        "yel el blar zazozon vowurol. el blohahal.",
        { text: "yel zahelan vowurol. yuol. hur.", teach: true },
        { text: "yel zodozel gelazem. thomam.", teach: true },
        { text: "zazozon vowurol. hadurom.", teach: true },
        { text: "zazozon varuyol. balazun.", teach: true },
        "zuwen vowurol. hal.",
        { text: "zahelan vowurol hal. har.", teach: true },
        { text: "zodozer welazem gelazem. wamezem.", teach: true },
        "zazozon vowurol. azozon. hanurul.",
        "zodozer welazem gelazem. wamezem gelazem.",
        "zazozon guzemel. wal.",
        "zazozon guzemel. wal guzemel.",
        { text: "yel zahelan vowurol. vul.", teach: true },
        { text: "zahelan vowurol vul. vul.", teach: true },
        { text: "zodozer gelazem. vul.", teach: true },
        { text: "zazozon el blohahal. vul.", teach: true },
        "zalazun d[zazozon vozuyel] varuyol. hal.",
        { text: "yel zahelan vudurul theyomazozon. zalazun.", teach: true },
        { text: "yel el blar zahelan vowurol. el blohahal.", teach: true },
        { text: "zahelan vowurol. yel hanurul.", teach: true },
        { text: "yel zahelan vowurol vul. har.", teach: true },
        { text: "yel zahelan vowurol vul. yuol. zahelan vowurol har.", teach: true },
        { text: "yel zahelan vudurul theyomazozon. zalazun theyomazozon.", teach: true },
      ],
      reject: [],
      same: [
        // The seam word is the speaker's own, so the reply drops it; a reply that keeps the holder's view says its own.
        ["yel zahelan vudurul theyomazozon. zalazun.", "yel zahelan vudurul theyomazozon. zalazun vudurul."],
        ["yel zahelan vudurul theyomazozon. zalazun theyomazozon.", "yel zahelan vudurul theyomazozon. zalazun theyomazozon vudurul."],
        ["zahelan vowurol. vul.", "zahelan vowurol. zahelan vowurol vul."],
        ["zazozon gamahum. vul.", "zazozon gamahum. zazozon gamahum gul."],
        ["zazozon el blohahal. vul.", "zazozon el blohahal. zazozon el blohahal blul."],
        // The reply's user stands where the one before it stood, and a hook's blank goes with its hook.
        ["zodozel om blalazun veruvol. om blazozon.", "zodozel om blalazun veruvol. zodozel om blazozon veruvol."],
        ["zodozel veruvol. zodozel om blazozon. om blalazun.", "zodozel veruvol. zodozel om blazozon. zodozel om blalazun veruvol."],
        // An added word is ordered as the full sentence orders it: `hal` is not over the quote's frame.
        ["zalazun d[zazozon vozuyel] varuyol. hal.", "zalazun d[zazozon vozuyel] varuyol. hal zalazun d[zazozon vozuyel] varuyol."],
        // A denial carried from the question stays inside the reply: `har` is *sometimes she doesn't*.
        ["yel zahelan vowurol vul. har.", "yel zahelan vowurol vul. har zahelan vowurol vul."],
      ],
      // A reply inside a quote does not reach the sentence before the quote: the quoted `hal.` is not *Azozon never walks*
      // (a short reply at the start of a quote has no sentence before it, so the quote's words stay unread).
      differ: [["zazozon vowurol. zalazun d[hal.] varuyol.", "zazozon vowurol. zalazun d[zazozon vowurol hal.] varuyol."], ["zazozon vowurol. zalazun gelazem.", "zazozon vowurol. zalazun gelazem vowurol."]],
    },
    // The reply's letters against the blank's letters in the question before (`fillAnswers`, resolve.ts): no field
    // compares letters across sentences (run-state R4, Fields).
    {
      id: "replyLetterMismatch",
      shape: "predicate",
      rejection: "replyLetterMismatch",
      predicate: "fillAnswers",
      status: "closed",
      decision: "D-79",
      advice: "A blank answer keeps its blank's letter.",
      message: "a reply that answers a question's blank keeps the blank's letter: a /w/ word for a /w/ blank, an /h/ word for an /h/ blank, a /b/ noun for a /b/ blank, a lone verb for `var`, and for a blank after a describing word that word again with a bl- noun (`hewem bladozal` for `hewem blar`)",
      cite: [
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A reply that fills a blank keeps the blank's letter." },
        { anchor: "fill-ask-jobs.md#beginner-fix-it", quote: "*When is Azozon sleepy?* *Never.* <!-- lint: error -->`yel war guzemel zazozon. hal.`" },
        { anchor: "fill-ask-jobs.md#when", quote: "The answer names the time or the case. Give it as the `/h/` word alone." },
        { anchor: "fill-ask-jobs.md#how", quote: "Answer with `hewem` and the model, keeping the `bl-` word: `yel hewem blar zazozon vowurol. hewem bladozal.` (\"How does Azozon walk?\"" },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#when", says: "Reply = the `/h/` word alone: a time (`hanurul`) or an occasion word (`hal` never, `hual` always, `huam` usually, `har` sometimes)." },
        { anchor: "fill-ask-jobs.md#how", says: "Reply = `hewem` + the model, keeping the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`yel hewem blar zazozon vowurol. hewem bladozal.`)." },
        { anchor: "fill-ask-jobs.md#short-replies", saidBy: "reading.shortReply#three-jobs-fill" },
      ],
      accept: [
        { text: "yel bar zahelan vowurol. bazozon.", teach: true },
        { text: "yel hewem blar zazozon vowurol. hewem bladozal.", teach: true },
        "yel gewem blar zazozon. gewem blalazun.",
        { text: "yel war guzemel zazozon. wal.", teach: true },
        { text: "yel zar vowurol. zazozon.", teach: true },
        { text: "yel zodozel gelazem. thomam.", teach: true },
        "yel har zahelan vowurol. hanurul.",
        "yel har zahelan vowurol. hal.",
      ],
      reject: ["yel bar zahelan vowurol. zazozon.", "yel war guzemel zazozon. hanurul.", "yel war guzemel zazozon. hal.", "yel har zahelan vowurol. gelazem.", "yel bar zahelan vowurol. hanurul.", "yel hewem blar zazozon vowurol. hadurom.", "yel hewem blar zazozon vowurol. hadowem bladozal."],
    },
    // The reply's hook against the hook before the question's `bl-` blank (`hookMismatch` in `fillAnswers`,
    // resolve.ts): no field compares hooks across sentences, as no field compares letters (`replyLetterMismatch`).
    {
      id: "replyHookMismatch",
      shape: "predicate",
      rejection: "replyHookMismatch",
      predicate: "fillAnswers",
      status: "closed",
      decision: "D-105",
      advice: "A blank answer keeps its blank's hook (`om blazozon`).",
      message: "a reply that answers a `bl-` blank after a hook keeps the blank's hook: `om` + the user for `om blar` (`om blazozon`), `el` + a place for `el blar`",
      cite: [
        { anchor: "fill-ask-jobs.md#whose", quote: "The reply keeps the blank's hook: `el blohahal` (*at home*) answers *where?*, not *whose?*, so as a reply to this question it is not well formed." },
        { anchor: "fill-ask-jobs.md#where", quote: "Answer with the hook and the landmark, keeping the `bl-` word: `yel el blar zahelan vowurol. el blohahal.` (\"Where does Ahelan walk?\"" },
        { anchor: "fill-ask-jobs.md#whose", quote: "Answer with the hook and the user, keeping the `bl-` word: `yel zodozel om blar vowurol. om blazozon.` (\"Whose dog walks?\"" },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#whose", says: "The reply keeps the blank's hook: another hook (`el blohahal`) is refused." },
      ],
      accept: [{ text: "yel zodozel om blar vowurol. om blazozon.", teach: true }, { text: "yel el blar zahelan vowurol. el blohahal.", teach: true }],
      reject: ["yel zodozel om blar vowurol. el blohahal."],
    },
    // One gradable word in the sentence before, or none to reach (`wReplyHost`, enforce-structure.ts): no field counts
    // over the sentence before (run-state R4, Fields).
    {
      id: "wReplyHostless",
      shape: "predicate",
      rejection: "wReplyHostless",
      predicate: "wReplyHost",
      status: "closed",
      decision: "D-80",
      advice: "The host is written after it (`zodozel vowurol. wal guzemel.`).",
      message: "a reply of /w/ words alone grades the blank it answers, the predicate adjective of a claim before, or the one /ɡ/, /h/ or /th/ word before; with none or several, write its host after it (`welazem gelazem.`)",
      cite: [
        { anchor: "fill-ask-jobs.md#short-replies", quote: "With no blank and no claim, the reply describes the one `/ɡ/`, `/h/` or `/th/` word in the sentence before." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "If that sentence has none, or two or more, it isn't clear which word you mean, so write the word after the `/w/` word: `welazem gelazem` *very big*." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A `/w/` reply with no sentence before it is not well formed either." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "Like any reply, it can come right after a polar word or a call: `yel zodozel gelazem. yuol wamezem.` means *Is the dog big? No, slightly.*" },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#short-replies", says: "A `/w/` reply describes one word of the sentence before: the adjective after `war`, the `/ɡ/` word of a claim, otherwise the one `/ɡ/`, `/h/` or `/th/` word (none, or two or more → write the word after the `/w/` word, `welazem gelazem`); with no sentence before it, not well formed." },
      ],
      accept: [{ text: "yel war guzemel zazozon. wal.", teach: true }, { text: "yel zodozel gelazem. welazem.", teach: true }, { text: "zodozer welazem gelazem. wamezem.", teach: true }, { text: "yel zodozel gelazem. yuol wamezem.", teach: true }, "yel zodozel gelazem. yalazun wamezem.", "zazozon gelazem. xezem wamezem."],
      reject: ["welazem.", "yel zazozon vowurol. welazem.", "yel zazozon guzemel gelazem vowurol. wal."],
    },
    // The same reply after a sentence linker or a topic word, which the body clause holds; one with no such word is
    // `sentence.sentence.fragment`'s (endings.ts).
    {
      id: "sentence.bodyClause.wReply",
      idKey: "body:fragment",
      shape: "placement",
      summary: "a run of /w/ words alone after a sentence linker or a topic word (a short reply)",
      placement: {
        scope: "sentence",
        positions: [
          { name: "linker", slot: { kind: "linker" }, min: 1, max: 1 },
          { name: "details", slot: { roles: ["nextDescriber"] }, min: 1 },
        ],
      },
      status: "allowed",
      cite: [{ anchor: "fill-ask-jobs.md#short-replies", quote: "It can also follow a [linker](speech-moves.md#continue-x): with `xezem` *however*, `zazozon gelazem. xezem wamezem.` means *Azozon is big. However, slightly.*" }],
      accept: [{ text: "zazozon gelazem. xezem wamezem.", teach: true }, "zazozon gelazem. xahom wamezem."],
      reject: [],
    },
    // A short reply with no sentence before it (`enforceVerbless` after `verblessKind` and `sentenceBeforeReply`): no
    // position names the sentence before (run-state R4, Fields). Two rows on the one rejection: this and the lone `/b/`
    // noun below. A stand-in before the verb ends its sentence there (dependents.md#dependent-clauses), so the words
    // before it are a body with no verb, which fails here (`zazozon balazun darl vezuyol …`).
    {
      id: "shortReplyNoSentence",
      shape: "predicate",
      rejection: "shortReplyNoSentence",
      predicate: "enforceVerbless",
      status: "closed",
      decision: "D-81",
      advice: "Give it the sentence it answers, a verb, or a subject + predicate.",
      message: "a body with no verb and no subject + predicate is a short reply, and a short reply needs a sentence before it to answer: write that sentence first, give the body a verb, or make it a subject + predicate (`zodozel gelazem.`)",
      cite: [
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A short reply needs that earlier sentence." },
        { anchor: "fill-ask-jobs.md#short-replies", quote: "A goodbye ends the conversation, and a quote is someone else's words, so a reply never reaches past either." },
        {
          anchor: "sentence-linkers.md#past-a-period",
          quote: "With no sentence right before, as at the start of a conversation, after a goodbye, or at the start of a quote, these words have nothing to read, so a linker, a discourse hook, or a polar word can't open a sentence there, and a short reply there is not a sentence.",
        },
        {
          anchor: "word-reach.md#past-the-period",
          quote: "The sentence before has no fallback either: with none there, a linker, a discourse hook, or a polar word can't open a sentence, and a short reply is not a sentence.",
        },
        {
          anchor: "dependents.md#dependent-clauses",
          quote: "A stand-in ends its sentence because the sentence it stands for comes right after it: the main sentence stops after `darl` (a `/ɡ/` word right after `darl` still describes it, as after any noun), and the next full sentence is the content that `darl` stands for.",
        },
        // An IDENTITY pair whose second label is a `/d/` word is no claim, so it is a short reply with no sentence.
        { anchor: "predication.md#identity", quote: "Keep the `bl-` on the second label: with `z` or `d` in its place, the word is a second subject or an object and not a label, and what you wrote is not a sentence." },
      ],
      agentText: [
        { anchor: "fill-ask-jobs.md#short-replies", says: "With nothing before it, it has nothing to join: to start a conversation, use a verb, or a subject with a `/ɡ/` word." },
        { anchor: "predication.md#identity", saidBy: "joinlessRun (src/grammar/joins/lists.ts)" },
        { anchor: "word-reach.md#past-the-period", saidBy: "linkerNoSentence#binding-table-every (src/grammar/dependents/linkers.ts)" },
      ],
      accept: [{ text: "yel zahelan vowurol. har.", teach: true }, { text: "zodozel gelazem.", teach: true }, "zazozon vowurol. azozon. hanurul.", "yohumal ol blazozon. zazozon vowurol."],
      // `zazozon ewem zahelan guzemel.`: the `/ɡ/` describes the noun right before it, so nothing is said of the subject.
      reject: ["hanurul.", "yohumal ol blazozon. hanurul.", "zazozon ewem zahelan guzemel.", "zevelal thohem blerulal.", "wal guzemel.", "zazozon vowurol. azozon. azozon. hanurul.", "zazozon balazun darl vezuyol zagayul veruvol.", "zalazun gorel dazozon."],
    },
    {
      id: "reserved.loneBNoun",
      shape: "predicate",
      rejection: "shortReplyNoSentence",
      predicate: "enforceVerbless",
      status: "open",
      note: "A lone `/b/` noun with nothing before it (as on a gift tag: *For Azozon.*) has no reading of its own yet: it is rejected as a short reply with no sentence.",
      site: "fill-ask-jobs.md#short-replies",
      accept: [],
      reject: ["bazozon."],
    },

    // ---- a blank inside a dependent (solver row 49: a reported question's blank stays open in the content) ----
    // The `e` stand-in's blank belongs to it, not to the outer act word; the solver's row-49 rule stays a kept function.
    {
      id: "standIn.whether.blank",
      shape: "word",
      slots: [{ set: "parser.STAND_IN_CONSTRUCTIONS", root: "orExactlyOne" }],
      reads: { class: "link", classKey: "lexReading:standIn" },
      solve: {
        fn: "reportedQuestion",
        table: {
          row: 49,
          title: "A reported question: a blank under `derl` stays open in the content",
          keys: "`lexReading:standIn` (series `e`) naming a clause with a blank",
          anchors: "`fill-ask-roles.md#blank-in-dependent`",
          program: "Row 1 with the content clause's blank as the constant `blank` (`zazozon vanam derl zar vowurol.`: `ana(z(azozo), d(cl(e,owuro(z(blank)))))`); a blank under `darl` keeps its other reading",
        },
      },
      truth: [
        { says: "{A} vanam derl zar {P}.", truth: { fact: "knowsWho", who: "A", claim: { any: "X", of: "people", holds: { does: "P", who: "X" } } }, cite: { anchor: "fill-ask-roles.md#blank-in-dependent", quote: "If the outer sentence has a blank of its own, that blank is the main question and the inner one stays with `derl`: `yel zar vanam derl zar vowurol.` is *Who knows who walks?* Under a statement, `derl` plus a blank is a [reported question](/questions#embedded-whether): the whole sentence is a statement, with no `yel` at its start." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "dependents.md#dependent-clauses", quote: "For English *whether*, change the stand-in's vowel to `e`: **`derl`**." },
        { anchor: "fill-ask-roles.md#blank-in-dependent", quote: "In Ageben the blank stays in the inner clause both times (it never moves to the front of the outer sentence), and the stand-in's vowel says which question it belongs to." },
        { anchor: "fill-ask-roles.md#blank-in-dependent", quote: "`derl` (*whether*) is itself question-like, so its blank belongs to it, and the outer `yel` is yes/no." },
        { anchor: "fill-ask-roles.md#blank-in-dependent", quote: "Under a statement, `derl` plus a blank is a [reported question](/questions#embedded-whether): the whole sentence is a statement, with no `yel` at its start." },
        { anchor: "questions.md#embedded-whether", quote: "Write the stand-in [`derl`](dependents.md#dependent-clauses) as the object, with the inner question right after it." },
      ],
      agentText: [
        { anchor: "questions.md#embedded-whether", says: "*whether* inside a statement = the stand-in `derl` as the object, with the inner question right after it (`zazozon vayebel derl zalazun vowurol.`)." },
        { anchor: "questions.md#embedded-whether", saidBy: "ask.none#whole-sentence-is (src/grammar/questions/core.ts)" },
        { anchor: "fill-ask-roles.md#blank-in-dependent", says: "a blank inside a dependent clause stays in the inner clause (it never moves to the front of the outer sentence); the vowel of the stand-in says which question the blank belongs to.", name: "blank-inside-dependent" },
        { anchor: "fill-ask-roles.md#blank-in-dependent", says: "`derl` (*whether*) is question-like → the blank belongs to it and the outer `yel` is yes/no: `yel zawan vanam derl zar vowurol.` = Do you know who walks?", name: "whether-is-question" },
        { anchor: "fill-ask-roles.md#blank-in-dependent", says: "`darl` (*that*) is statement-like, and you can't ask with it → the blank belongs to the outer `yel`: `yel zawan vevemel darl zar vowurol.` = Who do you think walks?; `yel zawan vanam darl zar vowurol.` = Who do you know walks?", name: "that-is-statement" },
        { anchor: "fill-ask-roles.md#blank-in-dependent", says: "Outer sentence with a blank of its own → that blank is the main question and the inner one stays with `derl`: `yel zar vanam derl zar vowurol.` = Who knows who walks?", name: "outer-sentence-with" },
        { anchor: "fill-ask-roles.md#blank-in-dependent", says: "Under a statement, `derl` + a blank = a reported question: `zazozon vanam derl zar vowurol.` = Azozon knows who walks; with `zer`, whether anyone walks; a digitless number word is such a blank too (`zalazun vanam derl dogozelx grar zazozon vayebel.` = Alazun knows how many cats Azozon sees).", name: "under-statement-blank" },
      ],
      accept: [{ text: "zazozon vanam derl zar vowurol.", teach: true }, { text: "yel zawan vanam derl zar vowurol.", teach: true }, { text: "yel zar vanam derl zar vowurol.", teach: true }, { text: "zazozon vayebel derl zalazun vowurol.", teach: true }, { text: "zazozon vanam derl zer vowurol.", teach: true }, { text: "zalazun vanam derl dogozelx grar zazozon vayebel.", teach: true }],
      reject: [],
      differ: [["yel zawan vanam derl zar vowurol.", "yel zawan vanam darl zar vowurol."]],
    },
  ],
  prose: {
    judged: ["fill-ask-roles.md", "fill-ask-jobs.md"],
    noise: [
      { anchor: "fill-ask-roles.md#who-which-and-any", quote: "How to ask for *yes* or *no*, and how to answer, is in [questions](/questions).", why: "a pointer to another page; the word *no* in *yes* or *no*" },
      { anchor: "fill-ask-roles.md#blank-in-dependent", quote: "In the first, *who* is part of the inner clause, and you ask only whether the listener knows; in the second, you ask *who* with the main question.", why: "describes the two English questions; no Ageben form is ruled out" },
      { anchor: "fill-ask-roles.md#intermediate-what-changes", quote: "With **`zer`**, Azozon knows only *whether anyone* finds it.", why: "a practice answer's English for `zer` under `derl`; no form is ruled out" },
      { anchor: "fill-ask-jobs.md#where", quote: "Occasions are times or cases, so a place never goes there.", why: "says why *where* takes a hook and `bar`, not `har`; a place-meaning `/h/` root is a lexicon matter, and no spelling is ruled out" },
      { anchor: "fill-ask-jobs.md#why", quote: "People can report only their own aims, so make the listener the subject:", why: "advice on what to ask, from the meaning of `thovam`; the parser checks no subject" },
      { anchor: "fill-ask-jobs.md#beginner-english-to-ageben", quote: "*No, slightly.*", why: "English prompt text" },
      { anchor: "fill-ask-jobs.md#beginner-ageben-to-english", quote: "y-question | z-Ahelan | g-sleepy . v-no", why: "a gloss line" },
      { anchor: "fill-ask-jobs.md#beginner-fix-it", quote: "y-question | [w-when | g-sleepy] | z-Azozon . w-never", why: "a gloss line" },
    ],
    pending: [
      { anchor: "fill-ask-jobs.md#short-replies", quote: "A word for something the sentence has only once replaces it:", why: "the replace-or-add rule is the reader's rebuild (`read-reply.ts`) and the parser's `rebuiltGradable`; no field states it" },
      { anchor: "fill-ask-jobs.md#short-replies", quote: "Every other word is added, and covers the whole sentence as if it were said first in it:", why: "the replace-or-add rule is the reader's rebuild (`read-reply.ts`); no field states it" },
    ],
  },
  claims: [
    { cite: { anchor: "fill-ask-jobs.md#why", quote: "The third row asks for a condition in the same way: `yel thohem blar zazozon vowurol.` is *Under what condition does Azozon walk?*" }, works: "yel … blar zazozon vowurol.", fill: [{ set: "overlay.clauseHinge", root: "if", roles: ["stance"], plural: false }] },
    { cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "In the same way, `yel zodozel gelazem. wamezem.` means *Is the dog big? Slightly.*" }, given: "yel zodozel gelazem. ….", follows: "zodozel … gelazem.", fill: [{ group: "degreeWord", as: "nextDescriber" }] },
    { cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "After your own *no*, a reply of `/th/` words alone is about the *no*." }, given: "yel zazozon vowurol. yuol ….", follows: "zazozon vowurol vul.", fill: [{ group: "channel" }, { group: "feelingRoot", as: "stance" }] },
    { cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "After your own *no*, a reply of `/th/` words alone is about the *no*." }, works: "yel zazozon vowurol. yuol ….", fill: [{ group: "sakeWord", as: "stance" }, { group: "openFeeling" }] },
    { cite: { anchor: "fill-ask-jobs.md#short-replies", quote: "In the same way, it corrects the user that the sentence before names: `zodozel om blalazun veruvol. om blazozon.` means *Alazun's dog runs.* *Azozon's.*" }, given: "zodozel om blalazun veruvol. om ….", follows: "zodozel om … veruvol.", fill: [{ group: "noun", as: "hosted" }, { roles: ["extraNoun"], root: "azozo", endings: ["named"], plural: false, bl: true }] },
  ],
  summaries: {
    texts: [
      { anchor: "fill-ask-jobs.md#how", says: "*how?* = the shape of *where?*: a word that says how the answer relates to the event + a blank.", kind: "noise", about: "remark", why: "an overview of the shape; its two forms, `hewem blar` and `aol blar`, are the next sentences' and backed there" },
      { anchor: "fill-ask-jobs.md#short-replies", says: "A reply word replaces what the sentence holds once (restrictor, `/ɡ/` word, blank, noun in a filled role, the degree word on the word a `/w/` reply describes: `zodozer welazem gelazem. wamezem.` = The dog is very big.", name: "reply-word-replaces", kind: "pending", why: "the replace-or-add rule is the reader's rebuild (`read-reply.ts`) and the parser's `rebuiltGradable`; no field states it" },
      { anchor: "fill-ask-jobs.md#short-replies", says: "No, slightly.), which is how to correct; every other word is added and covers the whole sentence.", name: "no-slightly-which", kind: "pending", why: "the replace-or-add rule is the reader's rebuild (`read-reply.ts`); no field states it" },
    ],
    order: [
      { anchor: "fill-ask-jobs.md#what-kind", order: ["sentence.adjectiveCoordPart.standaloneJoin#what-kind-what", "link.answer (src/grammar/questions/core.ts)", "sentence.adjectiveCoordPart.standaloneJoin#what-else-is", "sentence.adjectiveCoordPart.standaloneJoin#near-miss"] },
      { anchor: "fill-ask-jobs.md#when", order: ["restrictor.sometimes#when-in-what (src/grammar/restrictors/core.ts)", "replyLetterMismatch", "restrictor.sometimes#bare-sometimes-in (src/grammar/restrictors/core.ts)", "restrictor.period#period-asked (src/grammar/restrictors/core.ts)", "word.reading.restrictor (src/grammar/restrictors/core.ts)"] },
      { anchor: "fill-ask-jobs.md#where", order: ["token.hookHosting (src/grammar/hooks/core.ts)", "sentence.extraNounCoordPart.standaloneJoin (src/grammar/joins/lists.ts)", "sentence.hookUnit.ExtraNoun (src/grammar/hooks/core.ts)", "sentence.extraNounCoordPart.standaloneJoin#near-miss (src/grammar/joins/lists.ts)"] },
      { anchor: "fill-ask-jobs.md#whose", order: ["genitiveHost (src/grammar/relations/core.ts)", "reader hookJob.genitive (src/grammar/relations/core.ts)", "reading.shortReply", "replyHookMismatch"] },
      { anchor: "fill-ask-jobs.md#how", order: ["noise", "overlay.like.adverb (src/grammar/clause/core.ts)", "replyLetterMismatch", "word.bl (src/grammar/clause/core.ts)", "sentence.hookUnit.ExtraNoun (src/grammar/hooks/core.ts)"] },
      { anchor: "fill-ask-jobs.md#why", order: ["overlay.because.stance (src/grammar/dependents/hinges.ts)", "reader overlay.soThat.stance#what-for-asks (src/grammar/dependents/hinges.ts)", "overlay.soThat.stance#in-statement-aim (src/grammar/dependents/hinges.ts)", "choose overlay.soThat.stance#people-can-report (src/grammar/dependents/hinges.ts)", "overlay.soThat.stance#with-another-subject (src/grammar/dependents/hinges.ts)"] },
      { anchor: "fill-ask-jobs.md#short-replies", order: ["reading.shortReply#short-reply-sentence", "reading.shortReply#it-reaches-back", "shortReplyNoSentence", "reading.shortReply#sentence-with-no", "reading.shortReply#three-jobs-fill", "wReplyHostless", "reading.shortReply#owner-rule-reply", "reading.shortReply#carried-over-verb", "reading.shortReply#reply-s-own", "reading.shortReply#lone-sentence-before", "pending#reply-word-replaces", "pending#no-slightly-which", "reading.shortReply#th-words-after-no", "reading.shortReply#reply-of-alone", "reading.shortReply#denial-carried-from"] },
      { anchor: "fill-ask-roles.md#fill-ask-arity", order: ["ask.fillAsk#fill-ask-blank (src/grammar/questions/core.ts)", "ask.fillAsk#who-what-what (src/grammar/questions/core.ts)", "ask.fillAsk#contrast-which-dog (src/grammar/questions/core.ts)", "ask.fillAsk#nothing-listed-in (src/grammar/questions/core.ts)"] },
      { anchor: "fill-ask-roles.md#blank-in-dependent", order: ["standIn.whether.blank#blank-inside-dependent", "standIn.whether.blank#whether-is-question", "standIn.whether.blank#that-is-statement", "standIn.whether.blank#outer-sentence-with", "standIn.whether.blank#under-statement-blank"] },
    ],
  },
} satisfies GrammarFile;
