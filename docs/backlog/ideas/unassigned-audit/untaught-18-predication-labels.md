# Unassigned forms: Predication and labels

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. "Reach" is how far a label goes: `tha` a type, `tho` a practiced role, `the` one relationship, `thu` this time.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yel zagayul gorel blar` | *who is the guard?* (`zagayul gorel blur`: *the guard is someone else*) | strong |
| `zebodam vuzuvem bawan` | *there is help for you* (`zazozon vuzuvem balazun`: *Azozon is there for Alazun*) | strong |
| `zahelan gorethul blazozon` | *Ahelan is Azozon this time* (in a play or a game) | strong |
| `zalazun gonumuthual bluburol` | *Alazun is an angry type, except on a birthday* | strong |
| `zazozon gowurothal` | *Azozon is the walking type*, whether or not a walk is going on now | possible |
| `zalazun horem blazozon vezuyol` | *Alazun talks the same way as Azozon* | possible |
| `zalazun gonumuthuol blagayul` | *Alazun is angry as herself, not as the guard* (`gonumuthol blagayul`: *angry in the role of guard*) | possible |
| `zazozothuon` | *Azozon as himself, off duty* (`zazozothun`: *Azozon, this time*) | possible |

## Who is the guard?

**Forms:** `yel zagayul gorel blar.`, `yel zagayul gorel blur.`, `zagayul gorel blur.`, `zagayul gorel bler thomam.` (untaught)

**Today:** The parser prints *question, guard, [IDENTITY, wh]*, and *something-else* for `blur` in a statement. No published example puts a blank or an unnamed one after `gorel`. After `zagayul gorel blazozon.` the solver answers `beyond` to `yel zagayul gorel blar.`, which means it has no way to fill that blank. It does fill the other direction: `yel zar gorel blagayul.` gives `zagayul`, the label it was asked about, and not Azozon.

**Parts:** `gorel` and a `bl-` word say that two labels are one person (`zagayul gorel blazozon.` *The guard is Azozon*). Under `yel`, `ar` is a blank to fill, on `bl-` too (`hewem blar` *like what?*). In a statement, `ur` is another one (`zur` *someone else*) and `er` is any one.

**Meanings considered:**

1. *Who is the guard?* and *the guard is someone else*: each part does its usual job.
2. *Is the guard someone?* (yes or no): the statement meaning, asked about. `ar` after `yel` is always a blank, so this guess loses.

**Best:** *who is X?*, *who else is X?*, *X is someone else*. Example: `yel zagayul gorel blar.` "Who is the guard?" Answer: `zagayul gorel blazozon.` "The guard is Azozon." A correction: `zagayul gorel blazozon gul. zagayul gorel blur.` "The guard is not Azozon. The guard is someone else." With `bler`: `zagayul gorel bler thomam.` "The guard may be any one of them." Today you can ask `yel zar gagayul.` *Who is a guard?*, which asks who is in the kind and not which person the guard is.

**Clashes:** `yel zar gagayul` asks about the kind, and `yel zagayul gorel bluwen` is a yes/no question (*Is the guard me?*). None found. The reply needs the full sentence or a `bl-` word that has its host: `blazozon.` alone is rejected (`blNoHost`).

**Rating:** strong, because a learner who knows `gorel` and the blanks builds it unaided. It's a very common question. *Someone else* also serves honest claims: you can say a guess is wrong without having a better one. The `bler` form is the least sure of the four.

## There is help for you

**Forms:** `zebodam vuzuvem bawan.`, `zazozon vuzuvem balazun.`, `yol vuzuvem balazun.`, `zal vuzuvem buwen.` (untaught)

**Today:** The parser prints *service, exist, listener*. No published example gives `vuzuvem` a receiver. The solver keeps the receiver: after `zazozon vuzuvem balazun.` it fills `yel zar vuzuvem balazun.` with Azozon, and says *unknown* for `buwen`.

**Parts:** `vuzuvem` is *there is*, *is here* (`zodozel vuzuvem.` *There is a dog*). Its everyday picture is standing. A plain `/b/` word is the one who receives what the verb gives (`balazun`, *to Alazun*).

**Meanings considered:**

1. *It is there for them*: the presence is what they receive. A thing is there to have or use, and a person is there to count on. English *there for you* covers both in the same way.
2. *They own it* (*Azozon has a dog*): many languages say *have* like this. But `gegunum` already says *owned by*, and being there for someone claims less than that.
3. *It appears to them*: they notice it. Nothing in the parts says noticing.

**Best:** *is there for*. Examples: `zebodam vuzuvem bawan.` "There is help for you." `zazozon vuzuvem balazun.` "Azozon is there for Alazun." `yol vuzuvem balazun.` "Be there for Alazun." With thanks: `zazozon vuzuvem buwen thawetham.` "Azozon is there for me, and I'm grateful for the connection." Today you say it with the hook *for* (`doxar bluwen vuzuvem.` *There is something for me*). For a person who stands by you there is no short way.

**Clashes:** `zodozel gegunum blazozon vuzuvem.` is *there is a dog Azozon owns*. `zazozon vuzuvethem blalazun.` (one relationship) would be *with Alazun, Azozon is present*, which sits close and doesn't conflict. `zodozel vuzuvem blazozon.` is rejected, so the plain `b` can't be mixed up with `bl-`. None found. The page should say that this is not ownership.

**Rating:** strong, because *there is* plus *to someone* gives it directly, and the closest rival (*has*) is a special case of it. It serves gratitude: it names the people and things that are there for you.

## Being someone, this time

**Forms:** `zahelan gorethul blazozon.`, `zahelan gorethaol blazozon.`, `zahelan gorethoel blazozon.`, `zahelan gorethol blazozon.`, `zalazun gorethum blalazun gul.`, and the same with `gorethuol`, `gorethal`, `gorethel`, `gorethuel`, `gorethael` (untaught)

**Today:** The parser prints *[coin, this episode, Azozon]*. The name IDENTITY is lost as soon as a reach vowel goes in, so the gloss says *coin*. The solver treats `gorethul blazozon` and `gorel blazozon` as unrelated: from the first it says *unknown* for the second, and finds no clash between the first and *Ahelan is not Azozon*. That is what this meaning needs, though by accident.

**Parts:** `gorel blazozon` is *is Azozon*, and `gorem` is *basically the same*. The seam on `/ɡ/` says how far the label reaches: `gonumuthul` *angry this time*, `thao` *using it for a purpose*, `thoe` *becoming*, `tho` *as a practice*.

**Meanings considered:**

1. *Is Azozon this time*: for this stretch, the two labels go together. That is what a player or a stand-in does. `zodozethul` is already *something acting as a dog on this occasion*.
2. *Is the same person, and we're only talking about today*: two names for one person don't come apart from day to day, so nobody would need to say it.

**Best:** *is X this time*, and the other vowels in step. Examples: `zahelan gorethul blazozon hanurul.` "At night, Ahelan is Azozon." (in the play) `zahelan gorethaol blazozon.` "Ahelan is passing as Azozon." (for a purpose) `zahelan gorethoel blazozon.` "Ahelan is turning into Azozon." `zahelan gorethol blazozon.` "Ahelan plays Azozon as a regular part." With `-m`, `gul` and a person's own name: `zalazun gorethum blalazun gul.` "Alazun isn't herself this time." No page shows a way to say any of these today; the nearest is the full claim, `zahelan gorel blazozon.`

**Clashes:** `gorel` stays the full claim, true at every time. Three vowels don't work here. `gorethel`, `gorethuel` and `gorethael` each want their own `bl-` word (the other party, or the situation), and `gorel` has already used that place for the second label, so leave them out. `gorethal` (*is an Azozon type*) and `gorethuol` say little. As ordinary words these would be *coin* with a reach, which only `zorethul` (*serving as a coin*) needs, and that is on `/z/`.

**Rating:** strong for `thu`, because each part does its taught job and the rival has no use. `thao`, `thoe` and `tho` follow it. It also serves careful labels: *isn't herself this time* keeps a bad day from becoming who she is.

## An angry type, except then

**Forms:** `zalazun gonumuthual bluburol.`, `zalazun gugomathuam blerulal.`, `zazozon gwuazeduyol bluburol.`, `zazozon hadurothual blerulal vowurol.` (untaught)

**Today:** The parser ties the `bl-` word to the label: *[angry, except this episode, birthday]*. The solver keeps the sentence and draws nothing from the exception.

**Parts:** `thua` is a type *except this episode* (`venumuthual`). Its two neighbours already take a `bl-` word that names what their vowel points at: `gonumuthuel blalazun` *an angry type, except with Alazun*, and `gonumuthael blerulal` *angry, but it's the rain*.

**Meanings considered:**

1. *Except on that occasion*: `thue` sets one person aside and the `bl-` word names the person. `thua` sets one occasion aside, so the `bl-` word names the occasion.
2. *An angry type about birthdays, except this time*: the `bl-` word as what the anger is about. The two neighbours never read it so.

**Best:** *a type, except when it's that*. Examples: `zalazun gonumuthual bluburol.` "Alazun is an angry type, except on a birthday." `zalazun gugomathuam blerulal.` "Alazun is a cheerful type, except when it rains." `zazozon gwuazeduyol bluburol.` "Azozon is a teacher type, except on a birthday." With no `bl-` word, it stays *except this time*. Today you need an *always except when* restrictor on `/w/`, which claims *always* and not *as a type*.

**Clashes:** `gonumuthuel` + person and `gonumuthael` + situation differ by one vowel, as the taught pairs do. A person after `thua` (`gonumuthual blalazun`) has no sense, and `thue` is the form for that. On a verb it is rejected (`venumuthual blazurom`), while `thue` and `thae` on a verb do take a `bl-` word (`venumuthuel blalazun`, `venumuthael blerulal`). If this is taught, the verb should follow. A noun with reach takes none.

**Rating:** strong, because the learner has two taught neighbours that work the same way. It serves bias awareness: the exception to a label gets said out loud.

## The walking type

**Forms:** `zazozon gowurothal.`, `zazozon gowurothol.`, `zazozon gowurothul.`, `zazozon gowurothoel.`, `zazozon gowurothual.` (untaught)

**Today:** The parser prints *walk, type*. Two taught rules meet here and no page says what comes out. The solver is of two minds. From `zazozon gowurothal.` it says *unknown* for both *is walking* and *walks*. But it finds a clash between `zazozon gowurothal.` and `zazozon gowurol gul.` *Azozon isn't walking*.

**Parts:** An event root on `/ɡ/` says the noun is in the middle of it (`zazozon gowurol.` *Azozon is walking*). On a quality, `tha` says *that type* (`ganomuthal` *an anxious type*). On a verb, it says *someone who does that act* (`venumuthal`).

**Meanings considered:**

1. *Is the walking type*: the reach takes over, and nothing is said about now. A type claim covers many scenes, and *in the middle of it* belongs to one.
2. *Is the type who is always in the middle of a walk* (*always on the go*): both rules at full strength. It's a fair guess, and stronger than most speakers would mean.

**Best:** The reach vowel says which scenes, and only `thu` keeps *under way*. So `zazozon gowurothal.` is "Azozon is the walking type." `zazozon gozuyethol.` is "Azozon sings as a practice." `zazozon gozuyethoel.` is "Azozon is becoming a singer." `zazozon gowurothul.` is "Azozon is walking, this time." `zazozon gowurothual.` is "Azozon is the walking type, except this time." Today you say the first with a verb (`zazozon vowurothal.`) or a role word (`zazozon gwazowurol.`).

**Clashes:** `vowurothal` and `gwazowurol` come out almost the same, which is no harm. `gowurol` alone keeps *is walking*. The rule needs one sentence on the page, since the *under way* meaning drops out for four of the five vowels.

**Rating:** possible, because the second guess (*always on the go*) is close, and a learner has to be told that *type* wins over *under way*. It is worth settling, since the solver already answers for it both ways.

## The same way

**Forms:** `zalazun horem vezuyol.`, `zalazun horem blazozon vezuyol.`, `zalazun horem gugomam.` (untaught)

**Today:** The parser prints *same* as an adverb and ties a `bl-` word to it. The solver keeps it as a manner and doesn't carry the first manner over, so from *Azozon talks quietly* and *Alazun talks the same way* it can't tell that Alazun talks quietly.

**Parts:** `gorem` is *basically the same*, with a `bl-` word (*as Azozon*) or without one (*as the one already mentioned*: `danal gorem`). On `/h/` a word says how the action happens (`halozum` *quietly*). `gewem` and `hewem` are a live pair of just this shape: *like* on a noun, *like* on an action.

**Meanings considered:**

1. *The same way*: `gorem` moved to the action. With `bl-`, *the same way as Azozon*. Without, *the same way as was just said*.
2. *Likewise, too*: Alazun also talks, in any manner. It competes most before an adjective (`zalazun horem gugomam.` *is happy in the same way*, or *is happy too*).

**Best:** *in basically the same way*. Example: `zazozon vezuyol halozum. zalazun horem vezuyol.` "Azozon talks quietly. Alazun talks the same way." With a model: `zalazun horem blazozon vezuyol.` "Alazun talks the same way as Azozon." Today you say `zalazun hewem blazozon vezuyol.` *talks like Azozon*, which claims a likeness and not a match.

**Clashes:** `herom` *while*, *during* has the same letters with the two vowels swapped, and it takes a `bl-` word too: `zazozon herom blozulul vezuyol.` is *talks during the storm*, and `zazozon horem blozulul vezuyol.` would be *talks the same way as the storm*. The words around it usually tell, but a listener can mishear it. `hoem` (*equally when A and when B*) is also one letter short of it. `horel` parses as *coin* on an action and has no use as that. It could be *in exactly the same way*, but the special meaning of `gorel` is taught for `/ɡ/` only.

**Rating:** possible. The meaning itself is easy to guess, and the cost is how close it sounds to the very common `herom`.

## As herself, not as the guard

**Forms:** `zalazun gonumuthuol blagayul.`, `zalazun gonumuthol blagayul.`, `zalazun gonumuthul blerulal.` (untaught)

**Today:** The parser ties the `bl-` word to the label: *[angry, outside role, guard]*. The solver keeps the sentence and concludes nothing.

**Parts:** `thuo` is *as themselves, not in the role* (`vezuyothuol`), and `tho` is *as a practiced role*. Neither says which role. The `bl-` word after `the`, `thue` and `thae` names what the vowel points at.

**Meanings considered:**

1. *Not in that role* / *in that role*: the `bl-` word names the role the vowel speaks of. It is the same step as for `thua` above.
2. *Angry at the guard, off duty* / *angry at the guard, as a practice*: the `bl-` word as the person the anger is for. `gonumul blalazun` *angry at Alazun* is an open idea of its own in this audit, and it would pull this way.

**Best:** *outside the role of* and *in the role of*. Examples: `zalazun gonumuthuol blagayul.` "Alazun is angry as herself, not as the guard." `zalazun gonumuthol blagayul.` "Alazun is angry in the role of guard." Today the role can be named only when the word itself is a role word (`hwozeduyol` *as a teacher*).

**Clashes:** `gonumuthuel blagayul` is *an angry type, except with the guard*. It is one vowel away, and a guard fits both, so a slip gives another good sentence. That is worse than for `thua`, whose `bl-` word is an occasion and not a person. With `thu`, `gonumuthul blerulal` could be *angry this once, in the rain* or *angry about the rain, this once*, and neither wins. On a verb it is rejected (`vezuyothuol blebebul`), which is where people would want it most.

**Rating:** possible for `thuo` and `tho`, because a role noun also names a person, so *at the guard* stays a real guess. The `thu` form is weak. The idea serves fair judgment: it separates the person from the job.

## Azozon, off duty

**Forms:** `zazozothuon`, `bazozothuon`, `dazozothuon`, `zazozothun`, `zazozothan`, `zazozothen`, `zazozothoen` (untaught)

**Today:** The parser prints *Azozon, outside role*. A special pronoun is refused here (`zuwethuon`), but a name is let through, and the page says only that reach goes on a content root. The solver drops the reach: `zazozothuon gonumul.` clashes with a denial that Azozon is angry *as a practice*, `zazozothon gonumul gul.`, though one is about Azozon off duty and the other about Azozon in his role.

**Parts:** On a noun, the reach says how far the noun's label holds: `zodozethul` is *something acting as a dog, this time*. The ending `-n` names one person. `thuo` is *as themselves, not in the role*.

**Meanings considered:**

1. *That side of Azozon*: Azozon as himself, off duty. With `thu`, *Azozon as he is this time*.
2. *Whoever counts as Azozon*: `zazozothun` is *the one who is Azozon this time*, in a play. This follows `zodozethul` more exactly.

**Best:** *Azozon as himself, off duty* for `zazozothuon`. Example: `zazozothuon gugomam.` "Off duty, Azozon is happy." `zalazun bazozothuon vezuyol.` "Alazun talks to Azozon as a person, not to his role." Today you put the reach on what is said of him (`zazozon gugomathuom.` *is happy, outside the role*), and there is no way to put it on the one spoken to.

**Clashes:** For `zazozothun` the two guesses pull apart, and neither wins: *today's Azozon* is Azozon, and *Azozon in the play* is someone else. `gorethul` (above) says the second one clearly, so if both are taught, the name could keep the first. `zazozothol` with `-l` is an ordinary *swan* with a reach. The audit's idea for `zuwethuon` (*me as myself, off duty*) is the same meaning on a pronoun, and the two should be settled together.

**Rating:** possible: `zazozothuon` is easy to guess, since a name has no role of its own to leave and only the person is left. `zazozothun` has two equal guesses, and the other vowels are weak.

## Also tried

- **Degree word before `gorel`** (`waburom gorel blazozon`, `wuhuram gorel blazozon`): follows from the taught `welazem gorel blazozon` *the very same person*. *Partly the same*, *entirely the same*.
- **Restrictor before `gorel` or a label** (`wanurul wal gorel blazozon` *is Azozon only at night*, `wal gonumuthal`): follows from the taught rule for a restrictor on `/w/`.
- **`gorel blal`, `gorel blual`**: *the guard is no one*, *the guard is everyone*. Neither is something a person would say. *Nobody is a guard* is `zal gagayul`.
- **Two people and a bare `gorel`** (`zazozon zalazun zal gorel` *are one and the same*, `zodozel zogozel zal gorem` *are basically the same*): follows from the taught *the same one* for joined subjects.
- **`zalazun gorem.` alone**: *Alazun is basically the same as before*. It follows from *the one already mentioned*.
- **`dorem`, `zorem`**: *the same thing*, or *sameness*. Two guesses, and `danal gorem` names the thing.
- **`vorem`**: *matches Azozon*, or *makes Azozon the same*. Neither guess wins.
- **`worem gelazem`**: *just as big*. Natural, but it can't name the other one, since a `/w/` word takes no `bl-` word (`worem blalazun` is rejected). `wewem` does that job.
- **`yorem.`**: *Same!* `yewum.` is the better candidate for that.
- **`gorer`, `goren` with a `bl-` word**: closed as identity (D-33). They are the coin already mentioned, and the name Oren.
- **A quality with a plain receiver** (`zazozon gamahum buwen` *challenging for me*): rejected as a sentence (`shortReplyNoSentence`), so not an untaught form.
- **A quality after the verb** (`zodozel vuzuvem gelazem`): rejected (`predicateAfterVerb`, D-33).
- **`guzuvem`, `huzuvem`**: *is present*, *with presence*. They follow from the ordinary rules for `/ɡ/` and `/h/`.
- **Reach in a command** (`yol vowurothul` *walk, this once*; `yom vezuyothuol buwen` *please talk to me as yourself*; `yul gonumuthal zawan` *don't be the angry type*): useful, and it follows from the taught rules. No page shows one, so an example would help.
- **Commands to be in the middle of something, or to be someone** (`yol gowurol`, `yul gorel blazozon`): follow from *be careful!* (`yol guyulom`).
- **Choosing between reaches** (`yel zalazun gonumuthal gonumuthul gar` *is Alazun an angry type, or angry this time?*): follows from choice questions. It would make a very good example for the page.
- **Asking who a reach is about** (`yel zalazun gonumuthel blar` *angry with whom?*, `gonumuthuel blar`, `gonumuthael blar`): follows from the blanks.
- **Each other after pair reach** (`zalazun zazozon zal gonumuthel hewum`): follows from the taught *each other*.
- **`thao` and `thoe` with a `bl-` word** (`gwaozeduyol blalazun`, `gwoezeduyol blalazun`): the `bl-` word could be the aim, the person or the role. No guess wins.
- **Reach with the ending `-r`** (`gonumuthur`, `zodozethur`, `vowurothur`): *the one already mentioned, this time*. It follows from the two parts. The gloss leaves out the arrow that `gonumur` and `zodozer` get.
