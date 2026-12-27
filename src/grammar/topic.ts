// The rows of topic.md (the topic family): the topic pronoun, its binding and the topic overlay;
// what the engines do today (filled in P2 of grammar-tables-feelings-topic).
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/topic.ts",
  constructions: [
    // ---- the topic pronoun (`#topic-pronoun`) ----
    {
      // Resolve binds the topic pronoun to the `/x/` word that set the current topic (`bindTopic`, src/parse/resolve.ts;
      // `isTopicPronoun`). No field states which word set it. A person topic word (`xuwen`, `xawan`, `xayan`) is the
      // speaker, listener or *we* of the turn that set it (`personTopicTerm`, src/interpret/read-topic-person.ts), so the
      // other speaker's `zalen` is that person too; `xeyen` stays the generic one. The holder form (`theyomalen`) binds too, but no slot names
      // a holder's right root, so the slot covers `/z/ /d/ /b/` only.
      id: "resolve.topic.bound",
      shape: "binding",
      summary: "topic pronoun: the one the talk is about now",
      anaphor: { kind: "topic", side: "bound" },
      slots: [{ roles: ["subject", "object", "extraNoun"], root: { pronoun: "topic" }, endings: ["named"] }],
      reads: {
        class: "link",
        classNote: "A person topic word (`xuwen`, `xawan`, `xayan`) binds the topic to the person its role names in the turn that sets it, whoever speaks the pronoun later",
      },
      status: "allowed",
      cite: [
        { anchor: "topic.md#topic-pronoun", quote: "Ageben has one topic pronoun: **`ale`** *star* with `-n`, in `/z/`, `/d/`, or `/b/`." },
        { anchor: "topic.md#topic-pronoun", quote: "Only the role letter changes: `zalen` is the topic as subject, `dalen` as object, and `balen` as extra noun." },
        { anchor: "topic.md#topic-pronoun", quote: "The missing subject is never read as the topic." },
        { anchor: "topic.md#topic-pronoun", quote: "Only an `/x/` word does." },
        {
          anchor: "topic.md#topic-pronoun",
          quote: "With Azozon as the topic, *Azozon sees themself* is `xazozon zalen dalen vayebel.` (`dwuzor` still works), and *Azozon's dog walks* is `xazozon zodozel om blalen vowurol.` For *the topic's*, the word after `om` is always `blalen`, whatever role the owned thing has.",
        },
        { anchor: "topic.md#topic", quote: "That's the only way to set one." },
        { anchor: "topic.md#topic", quote: "A topic word marks the change of topic by itself, and no other word is needed for that." },
        { anchor: "topic.md#topic-return", quote: "For kinds, only the return reaches the earlier thing." },
        { anchor: "topic.md#topic-question", quote: "Only `/x/` sets the topic:" },
        { anchor: "topic.md#topic-dependents", quote: "You can still refer to the topic from inside a dependent: `zalen` inside the content is your current topic." },
        { anchor: "topic.md#topic-groups", quote: "`-x` on the pronoun (`zalenx`) makes that one word a group, and the topic stays as it was." },
        { anchor: "universals-domains.md#generic-neighbors", quote: "As a topic, `xeyen` (*now, about people in general*) makes the [topic pronoun](topic.md#topic-pronoun) mean *one*." },
      ],
      agentText: [
        { anchor: "topic.md#topic", says: "Person topics `xuwen`, `xawan`, `xayan`, `xeyen`: fixed to that person (or the address set) when set.", name: "person-topics-fixed" },
        { anchor: "topic.md#topic", says: "Topic word needs no voice of its own; speech move unchanged.", name: "topic-word-needs" },
        { anchor: "topic.md#topic-pronoun", says: "topic pronoun = `ale` *star* + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} in `/z/` / `/d/` / `/b/`: `zalen` topic as subject, `dalen` as object, `balen` as extra noun; one word for *he* / *her* / *it*, only the role letter changes; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = designated, the topic as one unit; a thing topic works the same.", name: "topic-pronoun-star" },
        { anchor: "topic.md#topic-pronoun", says: "Topic sees itself: `xazozon zalen dalen vayebel.` (`dwuzor` still works); the topic's: `xazozon zodozel om blalen vowurol.`, always `blalen` after `om`, whatever role the owned thing has.", name: "topic-sees-itself" },
        { anchor: "topic.md#topic-pronoun", says: "After `xawan`, both speakers say `zalen` for the same person.", name: "after-both-speakers" },
        { anchor: "topic.md#topic-pronoun", says: "Dropped subject is never the topic: `xazozon dalazun vayebel.` leaves out who sees → write `zalen` when the topic is the doer (`xazozon zalen dalazun vayebel.`).", name: "dropped-subject-is" },
        { anchor: "topic.md#topic-return", says: "both set the topic; they differ as displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (already in play) vs a first mention (new).", name: "both-set-topic" },
        { anchor: "topic.md#topic-return", says: "Kinds: `xodozel` = a dog new to the talk, `xodozer` = the dog from before; only the return reaches the earlier thing (`zazozon dodozel vayebel. xodozer zalen veruvol.` = that dog runs; `zazozon dodozel vayebel. xodozel zalen veruvol.` = a new dog runs).", name: "kinds-dog-new" },
        { anchor: "topic.md#topic-groups", says: "On the pronoun (`zalenx`) that one word is a group, the topic stays the same (`xazozon zalenx vowurol.` = Azozon and associates walk, topic still Azozon)." },
        { anchor: "topic.md#topic-dependents", says: "Reading the topic inside a dependent is fine: `zalen` there resolves to your current topic." },
        { anchor: "topic.md#topic-question", says: "Natural answer = a lone `/x/` introduce or return (`xodozel`, `xazozor`), which sets the topic for both speakers." },
        { anchor: "universals-domains.md#generic-neighbors", says: "`xeyen` as a topic makes the topic pronoun mean *one*." },
      ],
      noTeaching: {
        "topic.md#topic": "topic.md#topic and #topic-question state what sets the topic; the topic pronoun this row binds is taught in #topic-pronoun, whose examples are the row's witnesses, and #topic comes before it.",
        "topic.md#topic-question": "topic.md#topic and #topic-question state what sets the topic; the topic pronoun this row binds is taught in #topic-pronoun, whose examples are the row's witnesses, and #topic comes before it.",
        "universals-domains.md#generic-neighbors": "universals-domains.md#generic-neighbors names `xeyen` in one sentence with no example; the topic pronoun is taught at topic.md#topic-pronoun, whose examples are the row's witnesses.",
      },
      accept: [
        { text: "xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol.", teach: true },
        { text: "xodozel zazozon dalen vayebel. zalen veruvol. zazozor vehohel.", teach: true },
        { text: "xazozon zalen vowurol. zalazun veruvol. zalen vehohel.", teach: true },
        { text: "xazozon zalen dalen vayebel.", teach: true },
        { text: "xazozon zodozel om blalen vowurol.", teach: true },
        // Not *the topic's*: `om` between two `/z/` phrases is the same-role hook *or rather* (in-clause-hooks.md#in-clause).
        "xazozon zodozel om zalen vowurol.",
        { text: "xazozon zalenx vowurol.", teach: true },
        "xazozonx zalen vowurol.",
        { text: "zazozon dodozel vayebel. xodozer zalen veruvol.", teach: true },
        { text: "xalazun zazozon vezuyol darl zalen vowurol.", teach: true },
        "zazozon vezuyol. yel hehugom blar. xodozel. zalen veruvol.",
        "xeyen zalen vezuvel.",
        // A person topic is the person its role names when it is set: here the one called (solve.test.ts, *a person topic*).
        "yalazun. xawan zalen vowurol.",
        "xuwen zalen vowurol.",
        "yalazun. xayan zalen vowurol.",
      ],
      reject: [],
      differ: [
        ["xazozon dalazun vayebel.", "xazozon zalen dalazun vayebel."],
        ["zazozon dodozel vayebel. xodozer zalen veruvol.", "zazozon dodozel vayebel. xodozel zalen veruvol."],
      ],
      choose: [
        { anchor: "topic.md#topic-return", picks: [{ form: "`xazozon`", when: "the listener should hear something new" }, { form: "`xazozor`, which picks the same person", when: "the listener should hear a way back" }] },
      ],
    },
    {
      // A topic pronoun with no topic set: a topic binding with no antecedent. `enforceBindings` (src/parse/enforce-binding.ts)
      // skips the row in a cite, where it is the quoted speaker's unshown topic. A taught rule, so allowed.
      id: "topicUnbound",
      shape: "predicate",
      anaphor: { kind: "topic", side: "unbound" },
      status: "allowed",
      message: "the topic pronoun needs a topic set by an /x/ word in the current talk",
      cite: [
        { anchor: "topic.md#topic-pronoun", quote: "A topic pronoun with no topic set is not a sentence." },
        { anchor: "topic.md#topic-pronoun", quote: "In short, the topic pronoun looks for the topic, takes the current one, lasts until the topic changes or is cleared, and with no topic set isn't a sentence." },
        { anchor: "topic.md#topic-pronoun", quote: "Quoted words follow from that, and a later page covers them: a quote keeps its own topic, so in a cite with no `/x/` word inside the brackets, `zalen` is the quoted speaker's own topic, which the cite doesn't show, and never yours." },
        { anchor: "topic.md#topic", quote: "**No topic at the start.**" },
        { anchor: "topic.md#topic", quote: "Being named first, being the subject, and [*as for*](/clause#adverbs-h) do not set one, so a listener or a tool can tell at every point what the topic is." },
        { anchor: "topic.md#topic", quote: "After either there is no topic until the next introduce or return." },
        { anchor: "topic.md#topic", quote: "Naming Azozon first, as the subject, sets no topic." },
        { anchor: "topic.md#topic", quote: "A conversation that opens with the first sentence still has no topic after it." },
        { anchor: "topic.md#topic", quote: "The middle sentence has no topic." },
        { anchor: "topic.md#topic", quote: "Every return is explicit: only one topic is held at a time, so ending a side topic or a new frame doesn't bring the old one back." },
        { anchor: "topic.md#topic-return", quote: "On a linker's stem, `-r` is an ordinary resume of the latest earlier [sentence linker](sentence-linkers.md#sentence-linkers) with that stem (`xahor` after `xahom`) and sets no topic; the topic return is its fallback when there is no such linker." },
        { anchor: "topic.md#topic-return", quote: "A return makes no claim by itself, but it does set the topic, so leaving it out changes who `zalen` is, or leaves `zalen` with no topic, which is not a sentence." },
        { anchor: "topic.md#topic-return", quote: "In the next run no topic is set before the return, so without `xazozor` the `zalen` would have none:" },
        { anchor: "sentence-linkers.md#sentence-linkers", quote: "Two of the linkers also clear the topic: after one of them the talk has no topic until a topic word introduces one or returns to one." },
        { anchor: "topic.md#topic-dependents", quote: "A quote is someone else's talk, so it keeps its own topic, which does not carry over into yours." },
        { anchor: "topic.md#topic-question", quote: "Only `/x/` sets the topic:" },
      ],
      agentText: [
        { anchor: "sentence-linkers.md#sentence-linkers", says: "`xahom` therefore (moves forward from the last claim; the last claim is why it holds, as with because), `xezem` however (contrasts), `xugorom` meanwhile (holds at the same time), `xevewom` next (the next frame; also opens a new frame like turn-initial so: talk moves on, topic cleared), `xugohum` but (against the continuation the last claim led you to expect; harder push-back than however), `xavedam` by the way (opens a side topic, topic cleared)." },
        { anchor: "topic.md#topic", says: "topic = set only by an `/x/` word opening a sentence (`/x/` + noun + its ending); named first, subject, *as for* set none (`zazozon vowurol.` sets none, `xazozon zazozon vowurol.` sets Azozon).", name: "topic-set-only" },
        { anchor: "topic.md#topic", says: "Conversation starts with none.", name: "conversation-starts-with" },
        { anchor: "topic.md#topic", saidBy: "reserved.topicOnlyQuestion (src/grammar/questions/polar.ts)" },
        { anchor: "topic.md#topic", says: "Return: `/x/` + whole stem of an earlier word + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`xazozor`, `xwuzeduyor`), the displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} of knowing.md#ending-traits (already in play); the earlier word need not be a noun: after a verb, adjective, `/w/` word or adverb the return makes that doing, quality, degree or manner the topic (`zazozon vowurol. zalazun veruvol. xowuror zazozon dodozel vayebel.` = back to that walk).", name: "return-whole-stem" },
        { anchor: "topic.md#topic", says: "Clear: `xevewom` / `xavedam` → no topic until the next introduce or return.", name: "clear-no-topic" },
        { anchor: "topic.md#topic", says: "Persists through clause joins, other linkers, agenda numbering; a goodbye clears.", name: "persists-through-clause" },
        { anchor: "topic.md#topic", says: "One topic at a time: ending a side topic or new frame doesn't restore the old one → return with `xazozor`.", name: "one-topic-at" },
        { anchor: "topic.md#topic-pronoun", says: "No topic set → `zalen` is not a sentence; a quote keeps its own topic, so in a cite with no `/x/` word inside it is the quoted speaker's unshown topic, never yours (quote-contents.md#topic-quotes).", name: "no-topic-set" },
        { anchor: "topic.md#topic-pronoun", says: "One line: key = the topic, selector = the current one, window = the topic stretch, fallback = none.", name: "one-line-key" },
        { anchor: "topic.md#topic-pronoun", says: "Another subject leaves the topic alone (`xazozon zalen vowurol. zalazun veruvol. zalen vehohel.`); `xavedam` clears it → `xazozor` before the next `zalen`.", name: "another-subject-leaves" },
        { anchor: "topic.md#topic-return", says: "`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a linker stem = ordinary resume of the latest earlier linker of that stem (`xahor` after `xahom`), sets no topic; topic return only as its fallback with no such linker (sentence-linkers.md#sentence-linkers).", name: "on-linker-stem" },
        { anchor: "topic.md#topic-return", says: "A return makes no claim but sets the topic: leave it out → `zalen` is someone else, or has no topic (not a sentence).", name: "return-makes-no" },
        { anchor: "topic.md#topic-dependents", says: "A quote keeps its own topic, which does not carry into yours." },
        { anchor: "topic.md#topic-question", says: "English *topic* jobs: the discourse topic → `/x/` (only `/x/` sets the topic); setting the scene for one sentence → `hehugom` *as for*; contrasting one phrase → `&`; ranking among others → `zal` / `zom` / `zol`." },
      ],
      noTeaching: {
        "topic.md#topic": "topic.md#topic states when no topic is set, before the topic pronoun is taught (#topic-pronoun), so no sentence there can show the pronoun this row checks; its witnesses stand in #topic-pronoun and #topic-return.",
        "topic.md#topic-dependents": "topic.md#topic-dependents states that a quote's topic does not carry into yours with no quote among its examples; quote-contents.md#topic-quotes shows quotes, and the row's witnesses stand in #topic-pronoun and #topic-return.",
        "topic.md#topic-question": "topic.md#topic-question compares the forms English *topic* covers, and none of its examples holds the topic pronoun this row checks; its witnesses stand in #topic-pronoun and #topic-return.",
        "sentence-linkers.md#sentence-linkers": "sentence-linkers.md#sentence-linkers states which linkers clear the topic, before the topic pronoun is taught (topic.md#topic-pronoun), so no sentence there can show the pronoun this row checks; its witnesses stand in #topic-pronoun and #topic-return.",
      },
      accept: [
        { text: "xazozon zalen vowurol.", teach: true },
        { text: "zazozon vowurol. zalazun veruvol. xazozor zalen vehohel.", teach: true },
        "zalazun d[zalen gamezem] vezuyol.",
        "zalazun d[xodozel zalen gamezem] vezuyol.",
        // Introduce on any ending and with any compound or hook, and a return to a verb, set the topic; clause joins, other
        // linkers and agenda numbering leave it set.
        "xazozoln zalen vowurol.",
        "xwuzeduyol zalen vowurol.",
        "xewuhothazozon zanal gelazem.",
        "xodozel om blazozon zalen vowurol.",
        "zazozon vowurol. zalazun veruvol. xowuror zalen vehohel.",
        "xazozon zalen vowurol xen zalen veruvol.",
        "xazozon zalen vowurol. xezem zalen veruvol.",
        "xazozon zalen vowurol. x#2 zalen veruvol.",
      ],
      reject: [
        { text: "hehugom blazozon zalazun vowurol. zalen veruvol.", rejection: "topicUnbound" },
        { text: "azozon. xazozon zalen vowurol. azozon. zalen veruvol.", rejection: "topicUnbound" },
        { text: "zalazun d[xodozel zalen gamezem] vezuyol. zalen veruvol.", rejection: "topicUnbound" },
        { text: "zalen vowurol.", rejection: "topicUnbound" },
        { text: "zazozon vowurol. zalazun veruvol. zalen vehohel.", rejection: "topicUnbound" },
        { text: "xazozon zalen vowurol. xavedam zodozel veruvol. zalen vehohel.", rejection: "topicUnbound" },
        { text: "xazozon zalen vowurol. xevewom zodozel veruvol. zalen vehohel.", rejection: "topicUnbound" },
        { text: "zazozon vowurol. xahom zalazun veruvol. xahor zalen vehohel.", rejection: "topicUnbound" },
        { text: "xahom zalen vowurol.", rejection: "topicUnbound" },
      ],
    },
    {
      // The star root on a noun letter with `-r`, or on `/x/` with `-n`: one slot per shape. The slots state the whole test
      // of `enforceWord` (src/parse/enforce-word.ts); `word.ending` carries no `-x`, so `xalenx` and `zalerx` match too.
      id: "topicOfTopic",
      shape: "word",
      rejection: "topicOfTopic",
      slots: [
        { roles: ["subject", "object", "extraNoun", "joiner"], root: { pronoun: "topic" }, endings: ["resume"] },
        { roles: ["joiner"], root: { pronoun: "topic" }, endings: ["named"] },
      ],
      slotsList: "rejected",
      status: "open",
      note: "The topic pronoun is the topic itself, so there is nothing to set or return to.",
      advice: "To set the same topic afresh, name it again with `xazozor`; for the topic in a role write `zalen`, `dalen` or `balen`.",
      message: "the topic pronoun is the topic itself: it is never its own topic word or a resume (`zalen`, never `xalen` or `zaler`)",
      cite: [{ anchor: "topic.md#topic-pronoun", quote: "The topic pronoun means the topic itself, so it is never a topic word or a resume: `xalen`, `xaler` and `zaler` are not sentences." }, { anchor: "tag-pronouns.md#naming-with-a-tag", quote: "It names a participant, takes `-x` (`zalenx`), and takes neither `-r` nor a tag." }],
      agentText: [
        { anchor: "tag-pronouns.md#naming-with-a-tag", saidBy: "tagPronoun#topic-pronoun-topic (src/grammar/pronouns/tags.ts)" },
        { anchor: "topic.md#topic-pronoun", says: "Never a topic word or a resume: `xalen`, `xaler`, `zaler` are not sentences; same topic afresh → `xazozor`.", name: "never-topic-word" },
        { anchor: "topic.md#topic-pronoun", says: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} keep the ordinary senses: `zalel` a star, `zalem` visibility.", name: "keep-ordinary-senses" },
      ],
      accept: ["zalel vowurol.", "xazozon zalem gugowul.", "xalel zazozon dalen vayebel.", "xalem zazozon vowurol.", "xazozon zalenx vowurol."],
      reject: [
        { text: "xalen.", rejection: "topicOfTopic" },
        { text: "xaler.", rejection: "topicOfTopic" },
        { text: "zaler vowurol.", rejection: "topicOfTopic" },
        { text: "xazozon zaler vowurol.", rejection: "topicOfTopic" },
        { text: "xazozon daler vayebel.", rejection: "topicOfTopic" },
        { text: "xazozon zalen baler vayebel.", rejection: "topicOfTopic" },
      ],
    },
    // ---- topic words and dependents (`#topic-dependents`) ----
    {
      // The one `/h/` of-relation this family anchors, with the `reads` of the five in relations/of-and-locative.ts.
      id: "overlay.about.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.ofRelation", root: "about" }],
      hosted: ["partner"],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:adverb" },
      status: "allowed",
      cite: [
        { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
        { anchor: "topic.md#topic-dependents", quote: "Change the topic before the outer sentence, or set the scene for one clause with *as for*:" },
        { anchor: "topic.md#topic-dependents", quote: "In the next run *as for* sets the scene for the clause Azozon reports." },
        { anchor: "topic.md#topic-question", quote: "With an act of saying, `hehugom` tells what the saying is about, so here it reads *about* rather than *as for*." },
      ],
      agentText: [
        { anchor: "of-relations.md#of-relations", says: "The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = what follows English *of* / *about*, not a recipient; a recipient (plain `/b/`, hooks#landmark-test linked, not restated) can follow the complete pair (`zazozon vezuyol hehugom blalazun bahelan.`).", name: "word-what-follows" },
        { anchor: "of-relations.md#of-relations", says: "On an event, the `/h/` pair goes anywhere an adverb may, usually right before the verb (`zazozon hobom bleguval vudurol`); `hadam` = what the act puts in as the filling, `huvam` = what the act makes a picture of, `hehugom` = what the clause concerns → *about* with a say, know or make act (`zazozon vezuyol hehugom blalazun`), *as for* with any other act (`hehugom blalazun zodozel veruvol.`); two `hehugom` in one clause can't say which sets the scene → `/x/`.", name: "on-event-pair" },
        { anchor: "topic.md#topic-dependents", says: "Instead: content about X in one sentence → `hehugom` + `/b/` *as for* inside the dependent (scene for that clause only, no reset); change the topic, then report → the `/x/` word first (`xalazun zazozon vezuyol darl zalen vowurol.`); report someone's own topic change → quote their wording." },
        { anchor: "topic.md#topic-question", says: "ask *about what?* = `hehugom` + fill-ask blank `blar`: `zazozon vezuyol. yel hehugom blar.`; with a say act `hehugom` reads *about*, not *as for*." },
      ],
      accept: [{ text: "xazozon zalen vezuyol darl hehugom blalazun zodozel veruvol. zalen vehohel.", teach: true }, { text: "zazozon vezuyol. yel hehugom blar.", teach: true }, { text: "zazozon vezuyol hehugom blalazun bahelan.", teach: true }, "hehugom blalazun zodozel veruvol."],
      reject: [],
    },
  ],
  prose: {
    judged: ["topic.md"],
    noise: [
      { anchor: "topic.md#topic-pronoun", quote: "A sentence with a [dropped subject](/no-subject#no-subject) has no `/z/` word, and it says nothing about who acted.", why: "describes the dropped subject, whose rule is no-subject.md's" },
      { anchor: "topic.md#intermediate-fix-it", quote: "A dropped subject is never the topic: write **`zalen`** when the topic is the one who sees.", why: "a practice answer" },
    ],
    pending: [
      { anchor: "topic.md#topic-resets", quote: "A topic change sets only the topic.", why: "a summary of the table under it; each row's rule is its own section's (pronouns.md#role-pointers, pronouns.md#resume-r)" },
    ],
  },
  claims: [
    { cite: { anchor: "topic.md#topic", quote: "Any [compound](/compounds) works the same way: a hyphenated name (`xazozoxalazun`), a noun pair (`xuwedaxubudal` *now, about peanut butter*), or a [role compound](/roles#role-compounds) (`xwuzeduyol` *now, about people who teach*; `xwuzeduyor` returns to it)." }, works: "… zazozon dalen vayebel.", fill: [{ group: "compound", as: "joiner" }, { group: "roleCompound", as: "joiner" }, { roles: ["joiner"], leftRoots: ["azozo"], rightRoots: ["alazu"], family: ["x"], endings: ["named"], plural: false }, { roles: ["joiner"], leftRoots: ["uweda"], rightRoots: ["ubuda"], family: ["x"], endings: ["concrete"], plural: false }] },
    { cite: { anchor: "topic.md#topic", quote: "Any [compound](/compounds) works the same way: a hyphenated name (`xazozoxalazun`), a noun pair (`xuwedaxubudal` *now, about peanut butter*), or a [role compound](/roles#role-compounds) (`xwuzeduyol` *now, about people who teach*; `xwuzeduyor` returns to it)." }, works: "xwuzeduyol zazozon vowurol. zalazun veruvol. xwuzeduyor zalen ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "topic.md#topic", quote: "A topic word takes the same adjectives and hooks as any noun (`xodozel om blazozon` *now, about Azozon's dog*)." }, worksIn: "zodozel … vezuvel.", soWorksIn: "xodozel … zalen vezuvel.", fill: [{ group: "adjective", as: "adjective" }, [{ group: "hook" }, { group: "landmark" }]], pending: "A topic word takes a hook and no adjective of any kind (`xodozel gadamul zalen vezuvel.`: `predicateBeforeNoun`), nor a hook with a stand-in clause (`xodozel ul blarl`: `shortReplyNoSentence`), where the subject takes both. *Now, about the tired dog* is natural, so the parser may be the side to change." },
    { cite: { anchor: "topic.md#topic", quote: "A topic word takes the same adjectives and hooks as any noun (`xodozel om blazozon` *now, about Azozon's dog*)." }, worksIn: "zodozel … vezuvel.", soWorksIn: "xodozel … zalen vezuvel.", fill: [[{ group: "hook" }, { group: "noun", as: "hosted" }], [{ kind: "hook", endings: ["abstract"], vowels: ["back"] }, { roles: ["extraNoun"], bl: true, root: "azozo", endings: ["named"], plural: false }]], firstLeavesOut: ["hookResumeNoun"] },
    { cite: { anchor: "topic.md#topic", quote: "`/x/` takes the speaker, listener, interlocutors, or people in general like any noun: `xuwen` *now, about me*, `xawan` *now, about you*, `xayan` *now, about the two of us*, `xeyen` *now, about people in general*." }, works: "… zalazun vezuyol.", fill: [{ group: "personPronoun", as: "joiner" }] },
    { cite: { anchor: "topic.md#topic", quote: "`/x/` takes the speaker, listener, interlocutors, or people in general like any noun: `xuwen` *now, about me*, `xawan` *now, about you*, `xayan` *now, about the two of us*, `xeyen` *now, about people in general*." }, works: "x… zalazun vezuyol.", fill: [{ group: "noun", as: "bare" }], leftOut: ["linkerNoSentence", "pluralOnPos", "labelReachSlot"] },
    { cite: { anchor: "topic.md#topic", quote: "`/x/` takes the speaker, listener, interlocutors, or people in general like any noun: `xuwen` *now, about me*, `xawan` *now, about you*, `xayan` *now, about the two of us*, `xeyen` *now, about people in general*." }, given: "xuwen zalen ….", follows: "zuwen ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "topic.md#topic-pronoun", quote: "A thing works as a topic the same way, here with `dalen`:" }, given: "x… zazozon dalen vayebel.", follows: "zazozon d… vayebel.", fill: [{ group: "noun", as: "bare" }], leftOut: ["pluralOnPos", "topicUnbound", "labelReachSlot"] },
    { cite: { anchor: "topic.md#topic-pronoun", quote: "A thing works as a topic the same way, here with `dalen`:" }, given: "x… zazozon dalen vayebel. zalen veruvol.", follows: "z… veruvol.", fill: [{ group: "noun", as: "bare" }], leftOut: ["pluralOnPos", "topicUnbound", "labelReachSlot"] },
    { cite: { anchor: "topic.md#topic-return", quote: "They differ as any displaced `-r` differs from a first mention: the return picks up something already in play, and the introduce brings in something new." }, given: "zodozel …. xodozer zalen vehohel.", follows: "zodozel … vehohel vam.", fill: [{ group: "verb" }], unanswered: [{ root: "uzuve", endings: ["abstract"], why: "*exists* is no act the solver joins to another" }] },
    { cite: { anchor: "topic.md#topic-return", quote: "They differ as any displaced `-r` differs from a first mention: the return picks up something already in play, and the introduce brings in something new." }, given: "zodozel …. zodozer vehohel.", follows: "zodozel … vehohel vam.", fill: [{ group: "verb" }], unanswered: [{ root: "uzuve", endings: ["abstract"], why: "*exists* is no act the solver joins to another" }] },
    { cite: { anchor: "topic.md#topic-return", quote: "They differ as any displaced `-r` differs from a first mention: the return picks up something already in play, and the introduce brings in something new." }, given: "zodozel …. xodozel zalen vehohel.", follows: "zodozel vehohel.", fill: [{ group: "verb" }] },
    { cite: { anchor: "topic.md#topic-return", quote: "They differ as any displaced `-r` differs from a first mention: the return picks up something already in play, and the introduce brings in something new." }, untestable: "That the introduce brings in something new: asked whether one dog does both, the solver says *yes* after the introduce too, which is wrong, so its answer does not tell the introduce from the return." },
  ],
  summaries: {
    texts: [
      { anchor: "topic.md#topic-resets", says: "introduce, return, clear each start a new topic stretch = the sentences from that change to the next one; the change sets only the topic.", kind: "noise", about: "remark", why: "defines the topic stretch; what a change leaves alone is the next sentence's rule" },
    ],
    order: [
      { anchor: "topic.md#topic", order: ["topicUnbound#topic-set-only", "topicUnbound#conversation-starts-with", "reserved.topicOnlyQuestion (src/grammar/questions/polar.ts)", "topicUnbound#return-whole-stem", "topicUnbound#clear-no-topic", "topicUnbound#persists-through-clause", "linkerMidSentence (src/grammar/dependents/linkers.ts)", "topicUnbound#one-topic-at", "resolve.topic.bound#person-topics-fixed", "resolve.topic.bound#topic-word-needs"] },
      { anchor: "topic.md#topic-pronoun", order: ["resolve.topic.bound#topic-pronoun-star", "resolve.topic.bound#topic-sees-itself", "resolve.topic.bound#after-both-speakers", "resolve.topic.bound#dropped-subject-is", "topicOfTopic#never-topic-word", "topicUnbound#no-topic-set", "topicUnbound#one-line-key", "topicOfTopic#keep-ordinary-senses", "topicUnbound#another-subject-leaves"] },
      { anchor: "topic.md#topic-resets", order: ["noise", "pointerUnbound (src/grammar/pronouns/pointers.ts)"] },
      { anchor: "topic.md#topic-return", order: ["resolve.topic.bound#both-set-topic", "choose resolve.topic.bound", "resolve.topic.bound#kinds-dog-new", "topicUnbound#on-linker-stem", "topicUnbound#return-makes-no"] },
      { anchor: "topic.md#topic-groups", order: ["word.plural.joiner (src/grammar/plurality.ts)", "resolve.topic.bound"] },
      { anchor: "topic.md#topic-dependents", order: ["linkerMidSentence#topic-word-cannot (src/grammar/dependents/linkers.ts)", "overlay.about.adverb", "topicUnbound", "asideTopic (src/grammar/spans/words.ts)", "resolve.topic.bound", "linkerMidSentence#clause-join-dependent (src/grammar/dependents/linkers.ts)"] },
      { anchor: "topic.md#topic-question", order: ["overlay.about.adverb", "resolve.topic.bound", "topicUnbound"] },
    ],
  },
} satisfies GrammarFile;
