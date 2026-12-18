// The rows of topic.md (the topic family): the topic pronoun, its binding and the topic overlay;
// what the engines do today (filled in P2 of grammar-tables-feelings-topic).
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/topic.ts",
  constructions: [
    // ---- the topic pronoun (`#topic-pronoun`) ----
    {
      // Resolve binds the topic pronoun to the `/x/` word that set the current topic (`bindTopic`, src/parse/resolve.ts;
      // `isTopicPronoun`). No field states which word set it. The holder form (`theyomalen`) binds too, but no slot names
      // a holder's right root, so the slot covers `/z/ /d/ /b/` only.
      id: "resolve.topic.bound",
      shape: "reach",
      summary: "topic pronoun: the one the talk is about now",
      dependsOn: "antecedent",
      slots: [{ letters: ["z", "d", "b"], root: "ale", endings: ["n"] }],
      reads: { class: "link", classKey: "anaphor:topic" },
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
      ],
      noTeaching: {
        "topic.md#topic": "topic.md#topic and #topic-question state what sets the topic; the topic pronoun this row binds is taught in #topic-pronoun, whose examples are the row's witnesses, and #topic comes before it.",
        "topic.md#topic-question": "topic.md#topic and #topic-question state what sets the topic; the topic pronoun this row binds is taught in #topic-pronoun, whose examples are the row's witnesses, and #topic comes before it.",
      },
      accept: [
        { text: "xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol.", teach: true },
        { text: "xodozel zazozon dalen vayebel. zalen veruvol. zazozor vehohel.", teach: true },
        { text: "xazozon zalen vowurol. zalazun veruvol. zalen vehohel.", teach: true },
        { text: "xazozon zalen dalen vayebel.", teach: true },
        { text: "xazozon zodozel om blalen vowurol.", teach: true },
        // Not *the topic's*: `om` between two `/z/` phrases is the same-role hook *or rather* (in-clause-hooks.md#in-clause).
        "xazozon zodozel om zalen vowurol.",
        "xazozon zalenx vowurol.",
        "xazozonx zalen vowurol.",
        { text: "zazozon dodozel vayebel. xodozer zalen veruvol.", teach: true },
      ],
      reject: [],
      differ: [
        ["xazozon dalazun vayebel.", "xazozon zalen dalazun vayebel."],
        ["zazozon dodozel vayebel. xodozer zalen veruvol.", "zazozon dodozel vayebel. xodozel zalen veruvol."],
      ],
    },
    {
      // A topic pronoun with no topic set: a topic binding with no antecedent. `enforceBindings` (src/parse/enforce-binding.ts)
      // skips the row in a cite, where it is the quoted speaker's unshown topic. A taught rule, so allowed.
      id: "topicUnbound",
      shape: "predicate",
      rejection: "topicUnbound",
      bind: { kind: "topic", state: "unbound" },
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
      ],
      noTeaching: {
        "topic.md#topic": "topic.md#topic states when no topic is set, before the topic pronoun is taught (#topic-pronoun), so no sentence there can show the pronoun this row checks; its witnesses stand in #topic-pronoun and #topic-return.",
      },
      accept: [
        { text: "xazozon zalen vowurol.", teach: true },
        { text: "zazozon vowurol. zalazun veruvol. xazozor zalen vehohel.", teach: true },
        "zalazun d[zalen gamezem] vezuyol.",
        "zalazun d[xodozel zalen gamezem] vezuyol.",
      ],
      reject: [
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
        { letters: ["z", "d", "b", "x"], root: "ale", endings: ["r"] },
        { letters: ["x"], root: "ale", endings: ["n"] },
      ],
      slotsList: "rejected",
      status: "open",
      note: "The topic pronoun is the topic itself, so there is nothing to set or return to.",
      advice: "To set the same topic afresh, name it again with `xazozor`; for the topic in a role write `zalen`, `dalen` or `balen`.",
      message: "the topic pronoun is the topic itself: it is never its own topic word or a resume (`zalen`, never `xalen` or `zaler`)",
      cite: { anchor: "topic.md#topic-pronoun", quote: "The topic pronoun means the topic itself, so it is never a topic word or a resume: `xalen`, `xaler` and `zaler` are not sentences." },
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
      id: "overlay.ehugom.h",
      shape: "word",
      slots: [{ letters: ["h"], set: "overlay.ofRelation", root: "ehugom" }],
      reads: { class: "detail:relation", classKey: "overlay:of_relation:h" },
      status: "allowed",
      cite: [
        { anchor: "of-relations.md#of-relations", quote: "Start the relation word with `/h/`, and the pair goes with the act." },
        { anchor: "topic.md#topic-dependents", quote: "Change the topic before the outer sentence, or set the scene for one clause with *as for*:" },
        { anchor: "topic.md#topic-dependents", quote: "In the next run *as for* sets the scene for the clause Azozon reports." },
        { anchor: "topic.md#topic-question", quote: "With an act of saying, `hehugom` tells what the saying is about, so here it reads *about* rather than *as for*." },
      ],
      accept: [{ text: "xazozon zalen vezuyol darl hehugom blalazun zodozel veruvol. zalen vehohel.", teach: true }, { text: "zazozon vezuyol. yel hehugom blar.", teach: true }, { text: "zazozon vezuyol hehugom blalazun bahelan.", teach: true }],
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
      { anchor: "topic.md#topic", quote: "It never follows a clause join and never sits inside a dependent or an aside.", why: "the rule is `linkerMidSentence` (dependents/linkers.ts), another family's row, which rejects both shapes (`zazozon vowurol xen xalazun zalen veruvol.`); a further cite on that row backs it" },
      { anchor: "topic.md#topic-resets", quote: "A topic change sets only the topic.", why: "a summary of the table under it; each row's rule is its own section's (pronouns.md#role-pointers, pronouns.md#resume-r)" },
      { anchor: "topic.md#topic-dependents", quote: "An aside uses your stretch and never changes the topic.", why: "the scope stage's aside cell (`asidePasses(ASIDE_TOPIC)`, discourse-slots.ts) runs it, and no row field states a slot's cells" },
    ],
  },
} satisfies GrammarFile;
